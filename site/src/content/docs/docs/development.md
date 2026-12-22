---
title: "Development"
description: "Build and test fine from source: Rust workspace, the React dashboard in web/, this site in site/, and how releases are published."
---

```sh
cargo test && cargo clippy --all-targets -- -D warnings
```

The dashboard is a React + TypeScript app in `web/`; `build.rs` builds it with npm and embeds it. Without Node, build with `FINE_SKIP_WEB_BUILD=1`. For hot reload:

```sh
fine serve                             # API on http://127.0.0.1:7878
cd web && npm install && npm run dev   # Vite on http://localhost:5173
```

## This site

The landing page and these docs live in `site/` (Astro and Starlight) and are published to GitHub Pages on every push to `main` that touches them.

```sh
cd site && npm install && npm run dev
```

The screenshots come from a made-up database: `site/scripts/demo-db.py` explains how to make one.

## Releases

Run Actions → **Release** → *Run workflow* and type the version (e.g. `0.3.0`): it builds the binaries and creates the `vX.Y.Z` tag and release. Pushing a `vX.Y.Z` tag works too. Keep the version in `Cargo.toml` and `.claude-plugin/plugin.json` aligned.

Inspired by [BankMCP](https://github.com/noskillish/bankmcp) (MIT). License: [MIT](https://github.com/giovamuge/fine/blob/main/LICENSE).
