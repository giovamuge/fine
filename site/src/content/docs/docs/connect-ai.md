---
title: "Connect your AI"
description: "Use fine as an MCP server in Claude Code, Claude Desktop, Codex CLI or any MCP client, including local models through Ollama."
---

`fine init` already does this for the clients it finds. By hand:

## Claude Code

As a plugin (install `fine` first):

```sh
claude plugin marketplace add giovamuge/fine
claude plugin install fine@fine
```

Or as an MCP server:

```sh
claude mcp add fine -- fine mcp
```

## Claude Desktop

In `claude_desktop_config.json`:

```json
{ "mcpServers": { "fine": { "command": "/path/to/fine", "args": ["mcp"] } } }
```

## Codex CLI

In `~/.codex/config.toml`:

```toml
[mcp_servers.fine]
command = "fine"
args = ["mcp"]
```

## Any other client

`fine mcp` speaks MCP over stdio. Any client that runs a local command works, including clients that drive a local model through [Ollama](https://ollama.com), which keeps every transaction on your machine.

On a server, run it over SSH: see [self-hosting](../self-hosting/#5-your-assistant).

Next: [what you can ask](../tools/).
