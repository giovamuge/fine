"""Fills a fresh fine database with made-up data, for the site's screenshots.

    FINE_DATA_DIR=/tmp/fine-demo fine status    # creates the empty database
    python3 site/scripts/demo-db.py /tmp/fine-demo/fine.db 2026-12-22
    FINE_DATA_DIR=/tmp/fine-demo fine serve

Every name, amount and IBAN here is invented.
"""
import json, random, sqlite3, sys
from datetime import date, timedelta

db = sqlite3.connect(sys.argv[1])
today = date.fromisoformat(sys.argv[2]) if len(sys.argv) > 2 else date.today()
rnd = random.Random(7)
cat = {n.lower(): i for i, n in db.execute("SELECT id, name FROM categories")}

ACC = "demo-account-1"
db.execute(
    "INSERT OR REPLACE INTO accounts (uid, iban, name, currency, label, aspsp, valid_until, balance_cents, balance_at, balance_currency, country)"
    " VALUES (?, 'IT60X0542811101000000123456', 'Alex Rossi', 'EUR', 'Conto corrente', 'Demo Bank', ?, 0, ?, 'EUR', 'IT')",
    (ACC, (today + timedelta(days=120)).isoformat(), today.isoformat()),
)

rows = []
def tx(d, amount, merchant, category, description=None):
    if d > today:
        return
    rows.append((d, round(amount * 100), merchant, category, description or merchant.upper()))

start = date(today.year, today.month, 1)
months = [(start.replace(day=1) - timedelta(days=31 * k)).replace(day=1) for k in range(3, -1, -1)]
for m in months:
    def day(n):
        return m.replace(day=min(n, 28))
    tx(day(1), -780, "immobiliare verdi", "Affitto e mutuo", "BONIFICO AFFITTO IMMOBILIARE VERDI")
    tx(day(27) - timedelta(days=31) if False else day(27), 2450, "acme srl", "Stipendio", "STIPENDIO ACME SRL")
    tx(day(3), -12.99, "netflix", "Abbonamenti")
    tx(day(5), -10.99, "spotify", "Abbonamenti")
    tx(day(9), -9.99, "iliad", "Telefono e internet")
    tx(day(14), -rnd.uniform(58, 74), "enel energia", "Utenze", "ADDEBITO SDD ENEL ENERGIA")
    for d in range(1, 29):
        when = day(d)
        r = rnd.random()
        if d % 4 == 1:
            tx(when, -rnd.uniform(18, 62), rnd.choice(["esselunga", "coop", "lidl", "conad"]), "Spesa alimentare")
        if r < 0.22:
            tx(when, -rnd.uniform(6, 38), rnd.choice(["bar centrale", "trattoria da mario", "sushi ko", "pizzeria napoli"]), "Ristoranti e bar")
        if d in (8, 22):
            tx(when, -rnd.uniform(45, 62), rnd.choice(["q8", "enilive"]), "Carburante")
        if r > 0.93:
            tx(when, -rnd.uniform(15, 70), rnd.choice(["amazon", "decathlon", "feltrinelli"]), rnd.choice(["Shopping", "Sport e benessere", "Svago"]))
        if d == 18:
            tx(when, -rnd.uniform(20, 45), "cinema odeon", "Svago")
        if d == 12:
            tx(when, -rnd.uniform(25, 40), "trenitalia", "Trasporti")
# A few left for the AI (or you) to sort out, and one big purchase worth amortizing.
tx(today - timedelta(days=1), -23.40, "mercato rionale", None, "POS MERCATO RIONALE")
tx(today - timedelta(days=2), -64.00, "studio dentistico bianchi", None, "POS STUDIO DENTISTICO BIANCHI")
tx(today - timedelta(days=6), -1199.00, "apple store", "Elettronica", "APPLE STORE MILANO")

balance = 6200.0
for i, (d, cents, merchant, category, description) in enumerate(sorted(rows)):
    balance += cents / 100
    db.execute(
        "INSERT INTO transactions (account_uid, booking_date, amount_cents, currency, counterparty, description, merchant, dedup_key, category_id, categorized_by)"
        " VALUES (?, ?, ?, 'EUR', ?, ?, ?, ?, ?, ?)",
        (ACC, d.isoformat(), cents, merchant.title(), description, merchant, f"demo-{i}",
         cat.get(category.lower()) if category else None, "rule" if category else None),
    )
db.execute("UPDATE accounts SET balance_cents = ? WHERE uid = ?", (round(balance * 100), ACC))

laptop = db.execute("SELECT id FROM transactions WHERE merchant = 'apple store'").fetchone()[0]
db.execute("INSERT OR REPLACE INTO amortizations (transaction_id, months) VALUES (?, 24)", (laptop,))

nxt = lambda d: (d.replace(day=28) + timedelta(days=4)).replace(day=1)
for name, kind, amount, cadence, due, category, pattern in [
    ("Stipendio", "income", 2450, "month", today.replace(day=27), "Stipendio", "acme"),
    ("Affitto", "expense", 780, "month", nxt(today), "Affitto e mutuo", "immobiliare verdi"),
    ("RC auto", "expense", 540, "year", date(today.year + 1, 3, 15), "Assicurazioni", None),
]:
    db.execute(
        "INSERT OR REPLACE INTO planned (name, kind, amount_cents, cadence, next_due, category_id, pattern) VALUES (?, ?, ?, ?, ?, ?, ?)",
        (name, kind, amount * 100, cadence, due.isoformat(), cat[category.lower()], pattern),
    )

for name, amount, cats in [("Spesa", 420, ["Spesa alimentare"]), ("Ristoranti", 220, ["Ristoranti e bar"]),
                           ("Svago", 120, ["Svago", "Shopping"]), ("Carburante", 120, ["Carburante"])]:
    b = {"name": name, "goal": "max_spend", "rule": {"category": cats}, "period": {"type": "month"}, "amount": amount}
    db.execute("INSERT OR REPLACE INTO budgets (name, definition) VALUES (?, ?)", (name, json.dumps(b)))

db.execute("INSERT INTO sync_log (account_uid, at, ok, message) VALUES (?, ?, 1, NULL)", (ACC, f"{today.isoformat()}T08:00:00Z"))
db.commit()
print(f"{len(rows)} transactions, balance {balance:.2f}")
