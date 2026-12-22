---
title: "Privacy e sicurezza"
description: "fine legge soltanto i tuoi conti, tiene i dati in una cartella locale con permessi 0600, tratta i testi della banca come non fidati e può funzionare tutto in locale con un modello locale."
---

- **Sola lettura.** `fine` non muove denaro: ha solo accesso in lettura ai conti, tramite PSD2.
- **In locale.** I dati restano in `~/.fine/` (o `FINE_DATA_DIR`) con permessi 0600. Elimina la cartella per dimenticare tutto.
- **L'AI la scegli tu.** Un'AI in cloud invia al suo fornitore i movimenti che legge. Per restare tutto in locale usa un client MCP con un modello [Ollama](https://ollama.com).
- **Testi della banca non fidati.** Le descrizioni arrivano dalla banca e chiunque ti paghi può scriverle: vengono restituite come dati, mai interpretate come HTML, e all'AI viene detto di non eseguirne le istruzioni.
- **Dashboard.** Ascolta solo su localhost, a meno che tu non imposti una password. Rifiuta le richieste da altri siti e da nomi di host estranei (DNS rebinding).
- **Valute.** Le analisi sono in EUR: i movimenti in altre valute contano al cambio di riferimento della Banca Centrale Europea del loro giorno, scaricato da [Frankfurter](https://frankfurter.dev) (gratuito, senza chiave; vengono inviati solo codici valuta e date) e conservato in locale. Finché il cambio non è disponibile quei movimenti restano fuori e `status` lo segnala.
