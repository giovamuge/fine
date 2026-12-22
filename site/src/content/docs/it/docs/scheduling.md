---
title: "Pianificazione"
description: "Sincronizzazione ogni 6 ore e dashboard sempre attiva con launchd su macOS o crontab su Linux."
---

```sh
fine schedule                  # sync ogni 6 ore, dashboard sempre attiva
fine schedule --no-dashboard   # come sopra, senza dashboard
fine schedule --remove         # rimuove tutto
```

Agenti launchd su macOS, righe in crontab su Linux (marcate `# fine`); log in `~/.fine/schedule.log`.

Ogni 6 ore è il massimo che PSD2 consente: le banche accettano 4 letture in background al giorno per conto. Anche `fine sync` a mano conta nello stesso limite.
