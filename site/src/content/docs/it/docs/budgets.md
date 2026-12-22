---
title: "Budget"
description: "Budget con regole in fine: limiti di spesa, obiettivi di risparmio e di entrata su qualsiasi periodo, combinando categorie, tag, esercenti, conti e date."
---

Un budget è un obiettivo (`max_spend`, `min_save`, `min_income`), un importo, un periodo (`week`, `month`, `quarter`, `year`, `rolling`, `custom`) e una regola che combina categorie, tag, testo, conti, importi e date con `all`, `any`, `not`. Facoltativi: riporto, soglie di avviso e `reserve`.

```json
{ "name": "Svago", "amount": 300, "period": { "type": "month", "start_day": 27 }, "rollover": "surplus",
  "rule": { "all": [ { "category": ["Ristoranti e bar", "Svago"] }, { "not": { "tag": ["lavoro"] } } ] } }
```

Si creano chiedendolo alla tua AI («budget di 300 € al mese per i ristoranti, esclusi i pranzi #lavoro») o dall'editor visuale della dashboard. Prima di salvare, la tua AI verifica la regola con `preview_budget`, che elenca i movimenti che conterebbero.

## Esempi

- **Un viaggio**: 800 € tra due date, contando tutto ciò che ha il tag `#londra`, per cassa, riservato così esce dal disponibile del mese.
- **Amazon**: 50 € al mese, con il testo `amazon`.
- **Risparmio**: almeno 200 € al mese verso le categorie di risparmio.
