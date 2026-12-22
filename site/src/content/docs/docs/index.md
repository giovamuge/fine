---
title: "What fine is"
description: "fine syncs your bank transactions to a local SQLite database and lets the AI you already use (Claude, ChatGPT, Ollama) answer how much you can still spend, through MCP."
---

**Your AI knows how much you can still spend.** `fine` downloads your bank transactions through [Enable Banking](https://enablebanking.com) (PSD2, more than 2,700 European banks), stores them in a SQLite database on your disk and exposes them to any [MCP](https://modelcontextprotocol.io) client: Claude Code, Claude Desktop, Codex, or a local model through Ollama.

No paid API, no subscription, no third party holding your data. One Rust executable, read-only access to your accounts.

> "How much can I spend this week?" · "Which subscriptions could I cancel?" · "Amortize the laptop over 24 months." · "Budget 300 € a month for restaurants, excluding #work lunches."

## How it works

```
Your assistant ──MCP──▶ fine ──▶ SQLite on your disk
                         └──────▶ Enable Banking ──PSD2──▶ your bank   (4 times a day)
```

- **Sync** runs in the background every 6 hours, within the PSD2 limit of 4 reads a day. Questions are answered from the local database, so they are instant and free.
- **Categorization** uses rules. What no rule recognizes goes to `claude -p` or `codex exec`, which turn confident answers into new rules.
- **Left to spend** for the month, week and day accounts for income, fixed expenses, annual expenses, budgets and your savings goal. See [how it is computed](../left-to-spend/).
- **A dashboard** embedded in the executable shows the same numbers in the browser, on your computer or your phone.

## Where to start

1. [Install](../install/) the executable (one command, macOS and Linux).
2. [Connect your bank](../setup/) with a free Enable Banking account: about ten minutes.
3. [Connect your AI](../connect-ai/): `fine init` does it for Claude Code, Codex and Claude Desktop.
