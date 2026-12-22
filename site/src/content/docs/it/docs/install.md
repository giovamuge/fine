---
title: "Installazione"
description: "Installa fine su macOS o Linux (Intel e ARM) con un comando, oppure compilalo dai sorgenti con Cargo."
---

```sh
curl -fsSL https://raw.githubusercontent.com/giovamuge/fine/main/install.sh | sh
```

Lo script scarica la release per il tuo sistema (macOS e Linux, Intel e ARM), ne verifica il checksum e la installa in `~/.local/bin`. Assicurati che la cartella sia nel `PATH`.

## Dai sorgenti

Servono Rust e Node.js (la dashboard si compila con npm e viene incorporata nell'eseguibile):

```sh
cargo install --git https://github.com/giovamuge/fine
```

Senza Node, imposta `FINE_SKIP_WEB_BUILD=1`: funziona tutto tranne la dashboard, che mostra una pagina segnaposto.

## Verifica

```sh
fine --version
```

Poi: [collega la banca](../setup/).
