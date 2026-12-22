---
title: "Privacy and security"
description: "fine only reads your accounts, keeps data in a local folder with 0600 permissions, treats bank text as untrusted and can run fully offline with a local model."
---

- **Read-only.** `fine` never moves money: it only has read access to your accounts, through PSD2.
- **Local.** Data stays in `~/.fine/` (or `FINE_DATA_DIR`) with 0600 permissions. Delete the folder to forget everything.
- **Your choice of AI.** A cloud AI sends the transactions it reads to its provider. To keep everything local, use an MCP client with an [Ollama](https://ollama.com) model.
- **Untrusted bank text.** Descriptions come from the bank and anyone who pays you can write them: they are returned as data, never interpreted as HTML, and the AI is told not to follow instructions in them.
- **Dashboard.** Listens on localhost only, unless you set a password. It refuses requests from other sites and from foreign host names (DNS rebinding).
- **Currencies.** Analyses are in EUR: transactions in other currencies count at the European Central Bank rate of their day, fetched from [Frankfurter](https://frankfurter.dev) (free, no key; only currency codes and dates are sent) and kept locally. Until a rate is available, those transactions are left out and `status` says so.
