---
title: "Strumenti e prompt"
description: "Gli strumenti MCP, i prompt e gli avvisi che fine dà alla tua AI: disponibile, ricerca, regole di categorizzazione, tag, budget, spese pianificate, ammortamento."
---

Tu parli con la tua AI; lei usa questi strumenti.

| Strumento | Cosa fa |
|---|---|
| `status` | disponibile del mese, della settimana e del giorno, con gli avvisi |
| `list_accounts`, `sync`, `balance_history` | conti, sincronizzazione manuale, saldo nel tempo |
| `search_transactions`, `monthly_summary`, `trend`, `recurring` | movimenti, totali mensili, andamento a 12 mesi, abbonamenti |
| `list_uncategorized`, `categorize`, `list_rules`, `delete_rule` | categorizzazione con regole che imparano |
| `list_categories`, `upsert_category`, `update_category`, `delete_category` | categorie personalizzabili |
| `tag_transactions`, `untag_transactions`, `list_tags`, `delete_tag` | tag liberi, più di uno per movimento |
| `upsert_budget`, `preview_budget`, `delete_budget`, `budget_status` | [budget](../budgets/) e obiettivi con regole |
| `upsert_planned`, `delete_planned`, `list_planned`, `sinking_funds`, `set_savings_goal` | stipendio, spese fisse e annuali, obiettivo di risparmio |
| `amortize` | spalma una spesa grande su N mesi |

## Prompt

`weekly-review`, `categorize-pending`, `monthly-plan`: conversazioni pronte che il client mostra come comandi.

## Avvisi

Budget sforati o spesi troppo in fretta, spese annuali in arrivo, nuovi abbonamenti, spese insolite, consenso in scadenza, sincronizzazione fallita. Li restituisce `status`; con [ntfy](https://ntfy.sh) configurato, i più importanti arrivano come notifica giornaliera.

## Lingua

I messaggi (CLI, notifiche, MCP) sono in inglese. Per l'italiano imposta `language = "it"` in `~/.fine/config.toml` oppure `FINE_LANG=it`. La dashboard segue la lingua del browser. Le categorie predefinite sono in italiano; la tua AI risponde nella tua lingua.
