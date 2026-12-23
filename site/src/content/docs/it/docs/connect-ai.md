---
title: "Collega la tua AI"
description: "Usa fine come server MCP in Claude Code, Claude Desktop, Codex CLI o qualsiasi client MCP, anche con modelli locali tramite Ollama."
---

`fine init` lo fa già per i client che trova. A mano:

## Claude Code

Come plugin (installa prima `fine`):

```sh
claude plugin marketplace add giovamuge/fine
claude plugin install fine@fine
```

Oppure come server MCP:

```sh
claude mcp add fine -- fine mcp
```

## Claude Desktop

In `claude_desktop_config.json`:

```json
{ "mcpServers": { "fine": { "command": "/percorso/di/fine", "args": ["mcp"] } } }
```

## Codex CLI

In `~/.codex/config.toml`:

```toml
[mcp_servers.fine]
command = "fine"
args = ["mcp"]
```

## Qualsiasi altro client

`fine mcp` parla MCP su stdio. Va bene qualsiasi client che avvia un comando locale, compresi quelli che usano un modello locale con [Ollama](https://ollama.com), così nessun movimento lascia il tuo computer.

Su un server, avvialo via SSH: vedi [self-hosting](../self-hosting/#5-il-tuo-assistente).

Poi: [cosa puoi chiedere](../tools/).
