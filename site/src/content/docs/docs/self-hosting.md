---
title: "Self-hosting on a server"
description: "Run fine on a small Linux server (VPS, Raspberry Pi) that keeps syncing while your computer is off, with the dashboard behind TLS and MCP over SSH."
---

A small Linux box (a VPS, a Raspberry Pi) keeps syncing while your computer is off. Everything is done over SSH.

## 1. Install and set up

[Install](../install/) with the script, copy the key and run the setup:

```sh
ssh you@server mkdir -p .fine
scp <app-id>.pem you@server:.fine/
ssh you@server
fine init
```

The server has no browser: `fine init` prints the bank link. Open it on your computer, approve, and paste the final `https://localhost/fine?code=...` address back into the SSH session.

## 2. Scheduling

`fine init` adds crontab lines for the sync every 6 hours and the dashboard at boot (`crontab -l` shows them, marked `# fine`). Times follow the server's time zone.

## 3. AI categorization

Background categorization needs Claude Code or Codex installed and signed in on the server. Without them only rules apply, and your assistant categorizes the rest when you ask.

## 4. Dashboard

It speaks plain HTTP with a password (HTTP Basic), so keep it on `127.0.0.1` and put TLS in front:

```sh
fine setup --dashboard-password '<at least 12 characters>'
```

- [Caddy](https://caddyserver.com), two lines: `YOUR-HOST { reverse_proxy localhost:7878 }`;
- or [Tailscale](https://tailscale.com): `tailscale serve 7878`, reachable only from your devices.

Once set, the password is required on localhost too, because a proxy or tunnel connects from there. Never publish port 7878 itself.

## 5. Your assistant

The MCP server speaks stdio, so run it over SSH from your computer (key-based login, full path to the executable):

```sh
claude mcp add fine -- ssh you@server .local/bin/fine mcp
```

```json
{ "mcpServers": { "fine": { "command": "ssh", "args": ["you@server", ".local/bin/fine", "mcp"] } } }
```

There is no remote (HTTP) MCP endpoint yet, so claude.ai on the web and phone apps cannot connect to it.

## 6. Backup

Everything is in `~/.fine/`: database, configuration and key. Back it up to avoid re-consenting; delete it to forget everything.
