---
title: "Self-hosting su un server"
description: "Usa fine su un piccolo server Linux (VPS, Raspberry Pi) che sincronizza anche a computer spento, con la dashboard dietro TLS e MCP via SSH."
---

Una piccola macchina Linux (un VPS, un Raspberry Pi) continua a sincronizzare anche a computer spento. Si fa tutto via SSH.

## 1. Installa e configura

[Installa](../install/) con lo script, copia la chiave e avvia la configurazione:

```sh
ssh tu@server mkdir -p .fine
scp <app-id>.pem tu@server:.fine/
ssh tu@server
fine init
```

Il server non ha un browser: `fine init` stampa il link della banca. Aprilo sul tuo computer, approva e incolla nella sessione SSH l'indirizzo finale `https://localhost/fine?code=...`.

## 2. Pianificazione

`fine init` aggiunge al crontab la sincronizzazione ogni 6 ore e la dashboard all'avvio (le vedi con `crontab -l`, marcate `# fine`). Gli orari seguono il fuso orario del server.

## 3. Categorizzazione AI

Quella in background richiede Claude Code o Codex installati e con l'accesso fatto sul server. Senza, valgono solo le regole e il resto lo categorizza il tuo assistente quando glielo chiedi.

## 4. Dashboard

Parla HTTP in chiaro con una password (HTTP Basic): lasciala su `127.0.0.1` e mettile davanti TLS:

```sh
fine setup --dashboard-password '<almeno 12 caratteri>'
```

- [Caddy](https://caddyserver.com), due righe: `TUO-HOST { reverse_proxy localhost:7878 }`;
- oppure [Tailscale](https://tailscale.com): `tailscale serve 7878`, raggiungibile solo dai tuoi dispositivi.

Una volta impostata, la password è richiesta anche su localhost, perché un proxy o un tunnel si collega da lì. Non pubblicare mai direttamente la porta 7878.

## 5. Il tuo assistente

Il server MCP parla stdio, quindi avvialo via SSH dal tuo computer (accesso con chiave, percorso completo dell'eseguibile):

```sh
claude mcp add fine -- ssh tu@server .local/bin/fine mcp
```

```json
{ "mcpServers": { "fine": { "command": "ssh", "args": ["tu@server", ".local/bin/fine", "mcp"] } } }
```

Non esiste ancora un endpoint MCP remoto (HTTP), quindi claude.ai sul web e le app per telefono non possono collegarsi.

## 6. Backup

È tutto in `~/.fine/`: database, configurazione e chiave. Fanne un backup per non rifare il consenso; elimina la cartella per dimenticare tutto.
