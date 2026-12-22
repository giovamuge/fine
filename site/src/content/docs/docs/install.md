---
title: "Install"
description: "Install fine on macOS or Linux (Intel and ARM) with one command, or build it from source with Cargo."
---

```sh
curl -fsSL https://raw.githubusercontent.com/giovamuge/fine/main/install.sh | sh
```

The script downloads the release for your system (macOS and Linux, Intel and ARM), checks its checksum and installs it to `~/.local/bin`. Make sure that folder is in your `PATH`.

## From source

You need Rust and Node.js (the dashboard is built with npm and embedded in the executable):

```sh
cargo install --git https://github.com/giovamuge/fine
```

Without Node, set `FINE_SKIP_WEB_BUILD=1`: everything works except the dashboard, which shows a placeholder page.

## Check it

```sh
fine --version
```

Next: [connect your bank](../setup/).
