---
title: "Dashboard"
description: "La dashboard web di fine, incorporata nell'eseguibile: panoramica, movimenti, budget, analisi, categorie e conti, sul computer o sul telefono."
---

```sh
fine serve   # http://127.0.0.1:7878
```

Un'app web pensata per il telefono, incorporata nell'eseguibile e senza richieste esterne: il mese a colpo d'occhio, movimenti, budget, analisi, categorie e conti. `fine init` la installa come servizio sempre attivo. Segue la lingua del browser (italiano o inglese) e il tema del sistema.

## Dal telefono

Imposta una password ed esponila su una rete privata come [Tailscale](https://tailscale.com):

```sh
fine setup --dashboard-password '<almeno 12 caratteri>'
fine serve --bind 0.0.0.0:7878
```

:::danger
`fine` si rifiuta di ascoltare oltre localhost senza password. Non esporla direttamente su Internet: mettila dietro una rete privata o TLS, come in [self-hosting](../self-hosting/#4-dashboard).
:::
