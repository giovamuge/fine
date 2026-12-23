// The landing page's words, in both languages. Every fact here comes from the README.
export type Lang = "en" | "it";

export const copy = {
  en: {
    title: "fine: personal finance on your bank data, with the AI you already use",
    description:
      "fine syncs your bank transactions to your disk and lets Claude, ChatGPT or a local model answer how much you can still spend. Read-only, self-hosted, open source.",
    nav: { examples: "Examples", how: "How it works", privacy: "Privacy", docs: "Docs", menu: "Menu", install: "Install", other: "Italiano", otherHref: "it/" },
    hero: {
      head: "Your AI knows what’s left to spend",
      line: "Your bank through Enable Banking, the transactions on your disk, the answers from your AI.",
      copy: "Copy",
      copied: "Copied",
      docs: "Read the docs",
    },
    connect: {
      head: "Add it to your AI",
      tabs: [
        { id: "app", name: "Claude", cmds: ["fine init"], note: "Adds fine to the Claude desktop app, along with the bank and the automatic sync." },
        { id: "claude", name: "Claude Code", cmds: ["claude plugin marketplace add giovamuge/fine", "claude plugin install fine@fine"], note: "As a plugin." },
        { id: "codex", name: "Codex", cmds: ["codex mcp add fine -- fine mcp"], note: "With your ChatGPT subscription." },
        { id: "other", name: "Other MCP clients", cmds: ["fine mcp"], note: "Ollama and any MCP client: run this command over stdio." },
      ],
      needs: "It needs fine on your computer and a bank connected:",
      needsLink: "install in three commands",
    },
    chat: {
      label: "Example: a conversation with Claude and fine, from connecting the bank to the first answer",
      q1: "Connect my bank account",
      a1: "I’m opening your bank’s page through Enable Banking. Approve access there:",
      consent: {
        head: "Consent through Enable Banking (PSD2)",
        rows: [
          ["Access", "Read only"],
          ["Lasts", "180 days"],
          ["Accounts", "Current account, card"],
        ],
        approve: "Approve",
        approved: "Approved",
      },
      a2: ["Connected. I downloaded ", "1,248 transactions", " from 2 accounts."],
      a3: "1,231 are already in their categories; the other 17 we can sort out together.",
      q2: "How much can I spend this week?",
      a4: ["€453 left this week, ", "€75 a day", " until the 31st. At this pace December ends with €401 to spare."],
      q3: "How much did I spend on restaurants this month?",
      a5: ["", "€186", " over 7 meals, €42 more than November. The priciest was €48, last Saturday."],
      q4: "Set me a €150 a month budget for restaurants",
      a6: "Done: Restaurants, €150 a month. I’ll warn you at 80%.",
      q5: "Which subscriptions could I cancel?",
      a7: "Three you pay every month and have not planned:",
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
      dash: {
        head: "Rather look?",
        text: "A dashboard comes inside the executable, phone included: overview, transactions, budgets, categories, and the bank accounts to connect or renew. Anything it does, you can still ask your AI.",
        cmd: "fine serve",
      },
      items: [
        { q: "Amortize the laptop over 24 months", tool: "amortize" },
        { q: "Budget €300 a month for restaurants, without #work lunches", tool: "upsert_budget" },
        { q: "Tag everything from the London trip", tool: "tag_transactions" },
        { q: "How did I do compared with last month?", tool: "monthly_summary" },
      ],
    },
    how: {
      head: "From your bank to your AI",
      eb: {
        head: "You need an Enable Banking account",
        text: "fine does not talk to banks itself. Enable Banking is the open banking service, built on PSD2, that reads your accounts for it: without an account fine has nothing to sync.",
        points: [
          { k: "Free for your own accounts", v: "Create an application and activate it in restricted mode by linking your accounts. It covers personal, non-commercial use only." },
          { k: "You consent at your bank", v: "You sign in to your bank and approve read access. It lasts up to 180 days; fine warns you two weeks before it ends." },
          { k: "Ten minutes, once", v: "You keep one .pem key on your disk, and fine init does the rest." },
        ],
        link: "Step-by-step bank setup",
      },
      flow: [
        { name: "Your bank", note: "one of 2,700+ in Europe" },
        { name: "Enable Banking", note: "PSD2, read-only, 4 reads a day" },
        { name: "fine", note: "SQLite on your disk" },
        { name: "Your AI", note: "Claude, Codex, Ollama, over MCP" },
      ],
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
      lead: "macOS and Linux. You need a free Enable Banking account, for personal use.",
      steps: [
        { cmd: "curl -fsSL https://raw.githubusercontent.com/giovamuge/fine/main/install.sh | sh", note: "Install fine" },
        { cmd: "fine init", note: "Connect your bank through Enable Banking, and your AI" },
        { cmd: "fine serve", note: "Open the dashboard, if you want one" },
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
    nav: { examples: "Esempi", how: "Come funziona", privacy: "Privacy", docs: "Documentazione", menu: "Menu", install: "Installa", other: "English", otherHref: "" },
    hero: {
      head: "La tua AI sa quanto puoi spendere",
      line: "La tua banca tramite Enable Banking, i movimenti sul tuo disco, le risposte dalla tua AI.",
      copy: "Copia",
      copied: "Copiato",
      docs: "Leggi la documentazione",
    },
    connect: {
      head: "Aggiungilo alla tua AI",
      tabs: [
        { id: "app", name: "Claude", cmds: ["fine init"], note: "Aggiunge fine all’app Claude per desktop, insieme alla banca e alla sincronizzazione automatica." },
        { id: "claude", name: "Claude Code", cmds: ["claude plugin marketplace add giovamuge/fine", "claude plugin install fine@fine"], note: "Come plugin." },
        { id: "codex", name: "Codex", cmds: ["codex mcp add fine -- fine mcp"], note: "Con il tuo abbonamento ChatGPT." },
        { id: "other", name: "Altri client MCP", cmds: ["fine mcp"], note: "Ollama e qualsiasi client MCP: esegui questo comando via stdio." },
      ],
      needs: "Serve fine sul computer e una banca collegata:",
      needsLink: "installa in tre comandi",
    },
    chat: {
      label: "Esempio: una conversazione con Claude e fine, dal collegamento della banca alla prima risposta",
      q1: "Collega il mio conto in banca",
      a1: "Ti apro la pagina della tua banca tramite Enable Banking. Approva lì l’accesso:",
      consent: {
        head: "Consenso tramite Enable Banking (PSD2)",
        rows: [
          ["Accesso", "Sola lettura"],
          ["Durata", "180 giorni"],
          ["Conti", "Conto corrente, carta"],
        ],
        approve: "Approva",
        approved: "Approvato",
      },
      a2: ["Collegato. Ho scaricato ", "1.248 movimenti", " da 2 conti."],
      a3: "1.231 sono già nelle loro categorie; gli altri 17 li sistemiamo insieme.",
      q2: "Quanto posso spendere questa settimana?",
      a4: ["Ti restano 453 € questa settimana, ", "75 € al giorno", " fino al 31. A questo ritmo chiudi dicembre con 401 € di margine."],
      q3: "Quanto ho speso al ristorante questo mese?",
      a5: ["", "186 €", " in 7 volte, 42 € più di novembre. La più cara: 48 €, sabato scorso."],
      q4: "Mettimi un budget di 150 € al mese per i ristoranti",
      a6: "Fatto: Ristoranti, 150 € al mese. Ti avviso quando arrivi all’80%.",
      q5: "Quali abbonamenti potrei disdire?",
      a7: "Tre che paghi ogni mese e non hai pianificato:",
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
      dash: {
        head: "Preferisci guardare?",
        text: "Nell’eseguibile c’è una dashboard, anche per il telefono: panoramica, movimenti, budget, categorie e i conti da collegare o rinnovare. Qualsiasi cosa faccia, puoi sempre chiederla alla tua AI.",
        cmd: "fine serve",
      },
      items: [
        { q: "Ammortizza il portatile su 24 mesi", tool: "amortize" },
        { q: "Budget di 300 € al mese per i ristoranti, senza i pranzi #lavoro", tool: "upsert_budget" },
        { q: "Etichetta tutto il viaggio a Londra", tool: "tag_transactions" },
        { q: "Com’è andata rispetto al mese scorso?", tool: "monthly_summary" },
      ],
    },
    how: {
      head: "Dalla tua banca alla tua AI",
      eb: {
        head: "Serve un account Enable Banking",
        text: "fine non parla direttamente con le banche. Enable Banking è il servizio di open banking, basato su PSD2, che legge i conti al posto suo: senza un account fine non ha nulla da sincronizzare.",
        points: [
          { k: "Gratis per i tuoi conti", v: "Crei un’applicazione e la attivi in restricted mode collegando i tuoi conti. Vale solo per uso personale, non commerciale." },
          { k: "Il consenso lo dai alla banca", v: "Accedi alla tua banca e approvi l’accesso in lettura. Dura fino a 180 giorni; fine ti avvisa due settimane prima." },
          { k: "Dieci minuti, una volta", v: "Tieni una chiave .pem sul tuo disco, e fine init fa il resto." },
        ],
        link: "Guida per collegare la banca",
      },
      flow: [
        { name: "La tua banca", note: "una delle oltre 2.700 in Europa" },
        { name: "Enable Banking", note: "PSD2, sola lettura, 4 letture al giorno" },
        { name: "fine", note: "SQLite sul tuo disco" },
        { name: "La tua AI", note: "Claude, Codex, Ollama, via MCP" },
      ],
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
      lead: "macOS e Linux. Serve un account Enable Banking, gratuito per uso personale.",
      steps: [
        { cmd: "curl -fsSL https://raw.githubusercontent.com/giovamuge/fine/main/install.sh | sh", note: "Installa fine" },
        { cmd: "fine init", note: "Collega la banca tramite Enable Banking, e la tua AI" },
        { cmd: "fine serve", note: "Apri la dashboard, se ti serve" },
      ],
      guide: "Configurazione passo passo",
    },
    footer: {
      tagline: "Finanza personale sui tuoi dati bancari, con la tua AI.",
      links: { docs: "Documentazione", github: "GitHub", releases: "Release", issues: "Segnala un problema", license: "Licenza MIT" },
    },
  },
} as const;
