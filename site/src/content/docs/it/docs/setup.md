---
title: "Collega la banca"
description: "Registra un'applicazione Enable Banking gratuita in restricted mode, collega i tuoi conti e avvia fine init. Una decina di minuti, nessun certificato da installare."
---

Servono un account Enable Banking gratuito e una decina di minuti.

## 1. Registra un'applicazione Enable Banking

Su [enablebanking.com/cp/applications](https://enablebanking.com/cp/applications) crea un'applicazione:

- ambiente **Production** (i tuoi conti reali);
- redirect URL `https://localhost/fine`;
- lascia selezionato *generate private key* e salva.

Viene scaricato una sola volta un file `.pem`: è la chiave privata, e prende il nome dall'application id (`<app-id>.pem`). Non rinominarlo e mettilo dove resterà, per esempio in `~/.fine/`. `fine` lo legge da lì a ogni sincronizzazione e non lo copia.

## 2. Attivala con i tuoi conti

L'ambiente Production richiede di norma un contratto, ma Enable Banking prevede un **restricted mode** per i propri conti, consentito per uso personale non commerciale:

1. Sull'applicazione (Inactive) clicca **Activate by linking accounts**.
2. Accedi alla tua banca e approva. Ripeti per ogni banca che vuoi.
3. L'applicazione diventa attiva e l'API restituisce solo i conti collegati.

:::caution
Leggi la sezione *Restriction of Use* dei [Terms of Service](https://enablebanking.com/terms-of-service/) di Enable Banking: il restricted mode vale per i tuoi conti, non per offrire un servizio ad altri.
:::

## 3. Avvia la configurazione guidata

```sh
fine init
```

Chiede il file `.pem`, lo verifica con Enable Banking, ti fa scegliere la banca e ne apre la pagina nel browser. Dopo l'approvazione la banca ti porta su `https://localhost/fine?code=...`: la pagina non si carica, ed è normale. Copia l'indirizzo completo dalla barra del browser e incollalo nel terminale.

Nessun certificato da installare: il redirect URL deve essere `https`, ma non serve che risponda nulla, quindi `fine` non avvia un server https locale e non tocca i certificati attendibili del sistema.

Poi `fine init` scarica i movimenti, registra `fine` in Claude Code, Codex e Claude Desktop e [pianifica](../scheduling/) sincronizzazione e dashboard.

## Rinnovo del consenso

Il consenso dura al massimo 180 giorni, a seconda della banca. `fine` ti avvisa due settimane prima della scadenza; si rinnova con `fine connect` o dalla dashboard. Lo storico resta, senza duplicati.
