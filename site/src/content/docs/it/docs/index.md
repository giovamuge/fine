---
title: "Cos'è fine"
description: "fine sincronizza i movimenti bancari in un database SQLite locale e fa rispondere la AI che usi già (Claude, ChatGPT, Ollama) su quanto puoi ancora spendere, tramite MCP."
---

**La tua AI sa quanto puoi ancora spendere.** `fine` scarica i movimenti bancari tramite [Enable Banking](https://enablebanking.com) (PSD2, oltre 2.700 banche europee), li salva in un database SQLite sul tuo disco e li espone a qualsiasi client [MCP](https://modelcontextprotocol.io): Claude Code, Claude Desktop, Codex, o un modello locale con Ollama.

Nessuna API a pagamento, nessun abbonamento, nessun terzo che conserva i tuoi dati. Un solo eseguibile in Rust, accesso ai conti in sola lettura.

> "Quanto posso spendere questa settimana?" · "Quali abbonamenti potrei disdire?" · "Ammortizza il portatile su 24 mesi." · "Budget di 300 € al mese per i ristoranti, esclusi i pranzi #lavoro."

## Come funziona

```
Il tuo assistente ──MCP──▶ fine ──▶ SQLite sul tuo disco
                            └──────▶ Enable Banking ──PSD2──▶ la tua banca   (4 volte al giorno)
```

- **La sincronizzazione** gira in background ogni 6 ore, entro il limite PSD2 di 4 letture al giorno. Le domande trovano risposta nel database locale: immediate e gratuite.
- **La categorizzazione** usa regole. Ciò che nessuna regola riconosce passa a `claude -p` o `codex exec`, che trasformano le risposte sicure in nuove regole.
- **Il disponibile** del mese, della settimana e del giorno tiene conto di entrate, spese fisse, spese annuali, budget e obiettivo di risparmio. Vedi [come si calcola](../left-to-spend/).
- **Una dashboard** incorporata nell'eseguibile mostra gli stessi numeri nel browser, sul computer o sul telefono.

## Da dove partire

1. [Installa](../install/) l'eseguibile (un comando, macOS e Linux).
2. [Collega la banca](../setup/) con un account Enable Banking gratuito: una decina di minuti.
3. [Collega la tua AI](../connect-ai/): `fine init` lo fa per Claude Code, Codex e Claude Desktop.
