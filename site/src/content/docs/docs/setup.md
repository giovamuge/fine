---
title: "Connect your bank"
description: "Register a free Enable Banking application in restricted mode, link your own accounts and run fine init. About ten minutes, no certificate to install."
---

You need a free Enable Banking account and about ten minutes.

## 1. Register an Enable Banking application

At [enablebanking.com/cp/applications](https://enablebanking.com/cp/applications) create an application:

- environment **Production** (your real accounts);
- redirect URL `https://localhost/fine`;
- keep *generate private key* selected, and save.

A `.pem` file downloads once: that is the private key, named after the application id (`<app-id>.pem`). Keep the name and put the file where it will stay, for example `~/.fine/`. `fine` reads it from there on every sync and does not copy it.

## 2. Activate it with your own accounts

Production normally requires a contract, but Enable Banking has a **restricted mode** for your own accounts, allowed for individual non-commercial use:

1. On the (Inactive) application click **Activate by linking accounts**.
2. Log in at your bank and approve. Repeat for each bank you want.
3. The application becomes active and the API returns only the accounts you linked.

:::caution
Read the *Restriction of Use* section of Enable Banking's [Terms of Service](https://enablebanking.com/terms-of-service/): restricted mode is for your own accounts, not for offering a service to others.
:::

## 3. Run the guided setup

```sh
fine init
```

It asks for the `.pem` file, checks it against Enable Banking, lets you pick your bank and opens the bank's page in the browser. After you approve, the bank sends you to `https://localhost/fine?code=...`: the page fails to load, which is expected. Copy the full address from the address bar and paste it in the terminal.

No certificate to install: the redirect URL must be `https`, but nothing has to answer on it, so `fine` runs no local https server and never touches your system's trust store.

`fine init` then downloads your transactions, registers `fine` in Claude Code, Codex and Claude Desktop, and [schedules](../scheduling/) sync and dashboard.

## Renewing consent

Consent lasts up to 180 days, depending on the bank. `fine` warns you two weeks before it expires; renew it with `fine connect` or from the dashboard. History is kept, without duplicates.
