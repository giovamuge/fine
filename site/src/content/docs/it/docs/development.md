---
title: "Sviluppo"
description: "Compila e testa fine dai sorgenti: il progetto Rust, la dashboard React in web/, questo sito in site/ e come si pubblicano le release."
---

```sh
cargo test && cargo clippy --all-targets -- -D warnings
```

La dashboard è un'app React + TypeScript in `web/`; `build.rs` la compila con npm e la incorpora. Senza Node, compila con `FINE_SKIP_WEB_BUILD=1`. Per la ricarica immediata:

```sh
fine serve                             # API su http://127.0.0.1:7878
cd web && npm install && npm run dev   # Vite su http://localhost:5173
```

## Questo sito

La landing e questa documentazione stanno in `site/` (Astro e Starlight) e vengono pubblicate su GitHub Pages a ogni push su `main` che le tocca.

```sh
cd site && npm install && npm run dev
```

Gli screenshot vengono da un database inventato: `site/scripts/demo-db.py` spiega come crearlo.

## Release

Lancia Actions → **Release** → *Run workflow* e scrivi la versione (es. `0.3.0`): compila i binari e crea tag e release `vX.Y.Z`. Funziona anche il push di un tag `vX.Y.Z`. Tieni allineata la versione in `Cargo.toml` e in `.claude-plugin/plugin.json`.

Ispirato a [BankMCP](https://github.com/noskillish/bankmcp) (MIT). Licenza: [MIT](https://github.com/giovamuge/fine/blob/main/LICENSE).
