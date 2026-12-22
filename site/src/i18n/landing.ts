// The landing page's words, in both languages. Every fact here comes from the README.
export type Lang = "en" | "it";

export const copy = {
  en: {
    title: "fine: personal finance on your bank data, with the AI you already use",
    description:
      "fine syncs your bank transactions to your disk and lets Claude, ChatGPT or a local model answer how much you can still spend. Read-only, self-hosted, open source.",
    nav: { docs: "Docs", install: "Install", other: "Italiano", otherHref: "it/" },
    hero: {
      head: "Your AI knows what’s left to spend",
      line: "Bank data on your disk, read by the AI you already use.",
      copy: "Copy",
      copied: "Copied",
      docs: "Read the docs",
    },
    chat: {
      label: "A conversation with Claude Code, with fine connected",
      q1: "How much can I spend this week?",
      a1: ["€453 left this week, ", "€75 a day", " until the 31st. You are on track: at this pace December ends with €401 to spare."],
      q2: "Which subscriptions could I cancel?",
      a2: "Three you pay every month and have not planned:",
      subs: [
        { name: "Netflix", amount: "€12.99" },
        { name: "Spotify", amount: "€10.99" },
        { name: "Gym", amount: "€39.00" },
      ],
    },
    runway: {
      head: "The month is a runway",
      lead: "One bar per day. fine knows your salary, rent and budgets, so it knows how much each day can take.",
      legend: { spent: "spent", over: "over the pace", left: "still yours" },
      today: "today",
      foot: "At this pace you reach the 31st with €401 to spare.",
      label: "Example: daily spending in December, with what is left for the remaining days",
    },
    ask: {
      head: "Ask in your own words",
      lead: "fine gives your assistant thirty tools. You just talk.",
      items: [
        { q: "Amortize the laptop over 24 months.", tool: "amortize" },
        { q: "Budget €300 a month for restaurants, without #work lunches.", tool: "upsert_budget" },
        { q: "Tag everything from the London trip.", tool: "tag_transactions" },
        { q: "How did I do compared with last month?", tool: "monthly_summary" },
      ],
    },
    how: {
      head: "Your bank, your disk, your AI",
      flow: [
        { name: "Your assistant", note: "Claude, Codex, Ollama" },
        { name: "fine", note: "over MCP" },
        { name: "SQLite on your disk", note: "every answer comes from here" },
      ],
      bank: "Enable Banking, PSD2, more than 2,700 European banks, 4 reads a day",
      facts: [
        { k: "Sync", v: "every 6 hours in the background, within the PSD2 limit." },
        { k: "Categories", v: "rules first; what they miss goes to your AI, which turns sure answers into new rules." },
        { k: "Left to spend", v: "income, fixed and annual expenses, budgets and your savings goal, per month, week and day." },
      ],
    },
    privacy: {
      head: "Nothing leaves without you",
      items: [
        { k: "Read-only", v: "fine cannot move money: PSD2 gives it read access only." },
        { k: "On your disk", v: "everything sits in ~/.fine with 0600 permissions. Delete the folder and it is gone." },
        { k: "Your AI, your choice", v: "a cloud AI sees what it reads; an Ollama model keeps it all on your machine." },
        { k: "No middleman", v: "no paid API, no account with us, no server of ours. One open source Rust executable." },
      ],
    },
    install: {
      head: "Ten minutes, three commands",
      lead: "macOS and Linux. You need a free Enable Banking account.",
      steps: [
        { cmd: "curl -fsSL https://raw.githubusercontent.com/giovamuge/fine/main/install.sh | sh", note: "Install" },
        { cmd: "fine init", note: "Connect your bank and your AI" },
        { cmd: "fine serve", note: "Open the dashboard" },
      ],
      guide: "Step-by-step setup",
    },
    footer: {
      tagline: "Personal finance on your own bank data, with your own AI.",
      links: { docs: "Docs", github: "GitHub", releases: "Releases", issues: "Report a problem", license: "MIT license" },
    },
  },
  it: {
    title: "fine: finanza personale sui tuoi dati bancari, con la AI che usi già",
    description:
      "fine sincronizza i movimenti bancari sul tuo disco e fa rispondere Claude, ChatGPT o un modello locale su quanto puoi ancora spendere. Sola lettura, self-hosted, open source.",
    nav: { docs: "Documentazione", install: "Installa", other: "English", otherHref: "" },
    hero: {
      head: "La tua AI sa quanto puoi spendere",
      line: "I movimenti sul tuo disco, letti dalla AI che usi già.",
      copy: "Copia",
      copied: "Copiato",
      docs: "Leggi la documentazione",
    },
    chat: {
      label: "Una conversazione con Claude Code, con fine collegato",
      q1: "Quanto posso spendere questa settimana?",
      a1: ["Ti restano 453 € questa settimana, ", "75 € al giorno", " fino al 31. Sei in linea: a questo ritmo chiudi dicembre con 401 € di margine."],
      q2: "Quali abbonamenti potrei disdire?",
      a2: "Tre che paghi ogni mese e non hai pianificato:",
      subs: [
        { name: "Netflix", amount: "12,99 €" },
        { name: "Spotify", amount: "10,99 €" },
        { name: "Palestra", amount: "39,00 €" },
      ],
    },
    runway: {
      head: "Il mese è una pista",
      lead: "Una barra per giorno. fine conosce stipendio, affitto e budget, quindi sa quanto può reggere ogni giorno.",
      legend: { spent: "speso", over: "oltre il ritmo", left: "ancora tuo" },
      today: "oggi",
      foot: "A questo ritmo arrivi al 31 con 401 € di margine.",
      label: "Esempio: spesa giornaliera di dicembre, con quanto resta per i giorni che mancano",
    },
    ask: {
      head: "Chiedi con parole tue",
      lead: "fine dà trenta strumenti al tuo assistente. Tu parli e basta.",
      items: [
        { q: "Ammortizza il portatile su 24 mesi.", tool: "amortize" },
        { q: "Budget di 300 € al mese per i ristoranti, senza i pranzi #lavoro.", tool: "upsert_budget" },
        { q: "Etichetta tutto il viaggio a Londra.", tool: "tag_transactions" },
        { q: "Com’è andata rispetto al mese scorso?", tool: "monthly_summary" },
      ],
    },
    how: {
      head: "La tua banca, il tuo disco, la tua AI",
      flow: [
        { name: "Il tuo assistente", note: "Claude, Codex, Ollama" },
        { name: "fine", note: "tramite MCP" },
        { name: "SQLite sul tuo disco", note: "ogni risposta arriva da qui" },
      ],
      bank: "Enable Banking, PSD2, oltre 2.700 banche europee, 4 letture al giorno",
      facts: [
        { k: "Sincronizzazione", v: "ogni 6 ore in background, entro il limite PSD2." },
        { k: "Categorie", v: "prima le regole; ciò che sfugge va alla tua AI, che trasforma le risposte sicure in nuove regole." },
        { k: "Disponibile", v: "entrate, spese fisse e annuali, budget e obiettivo di risparmio, per mese, settimana e giorno." },
      ],
    },
    privacy: {
      head: "Niente esce senza di te",
      items: [
        { k: "Sola lettura", v: "fine non può muovere denaro: PSD2 gli dà solo accesso in lettura." },
        { k: "Sul tuo disco", v: "tutto sta in ~/.fine con permessi 0600. Elimini la cartella e non resta nulla." },
        { k: "L’AI la scegli tu", v: "un’AI in cloud vede ciò che legge; un modello Ollama tiene tutto sul tuo computer." },
        { k: "Nessun intermediario", v: "nessuna API a pagamento, nessun account da noi, nessun nostro server. Un eseguibile Rust open source." },
      ],
    },
    install: {
      head: "Dieci minuti, tre comandi",
      lead: "macOS e Linux. Serve un account Enable Banking gratuito.",
      steps: [
        { cmd: "curl -fsSL https://raw.githubusercontent.com/giovamuge/fine/main/install.sh | sh", note: "Installa" },
        { cmd: "fine init", note: "Collega banca e AI" },
        { cmd: "fine serve", note: "Apri la dashboard" },
      ],
      guide: "Configurazione passo passo",
    },
    footer: {
      tagline: "Finanza personale sui tuoi dati bancari, con la tua AI.",
      links: { docs: "Documentazione", github: "GitHub", releases: "Release", issues: "Segnala un problema", license: "Licenza MIT" },
    },
  },
} as const;
