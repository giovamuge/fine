---
title: "Dashboard"
description: "fine's web dashboard, embedded in the executable: overview, transactions, budgets, insights, categories and accounts, on your computer or your phone."
---

```sh
fine serve   # http://127.0.0.1:7878
```

A mobile-first web app embedded in the executable, with no external requests: the month at a glance, transactions, budgets, insights, categories and accounts. `fine init` installs it as an always-on service. It follows the browser language (English or Italian) and the system theme.

## From your phone

Set a password and expose it on a private network such as [Tailscale](https://tailscale.com):

```sh
fine setup --dashboard-password '<at least 12 characters>'
fine serve --bind 0.0.0.0:7878
```

:::danger
`fine` refuses to listen beyond localhost without a password. Don't expose it directly to the Internet: put it behind a private network or TLS, as in [self-hosting](../self-hosting/#4-dashboard).
:::
