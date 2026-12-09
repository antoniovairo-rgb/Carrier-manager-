# Giro 900 — PO-1108 «una coda vera per i trenini dei giri»

## Causa
Tutte le corse di `verifica-guardiani.yml` stanno nel gruppo `treno-guardiani` (giro 326, senza annullare). GitHub tiene **una corsa in corso e una in attesa**: la terza sostituisce quella in attesa. Stanotte (9/12) risultano annullate in coda le corse «Treno — trenino…» avviate a mano sui rami dei giri 880, 882, 886 e 383 (elenco corse dell'API: `cancelled` con il treno già in corso).

## Cosa ho fatto
- **`tools/coda-900.mjs`**: la fila è `coda.json` sul ramo di servizio `servizio/coda-treno`, scritta con l'API dei contenuti (confronto-e-scambio sul `sha`: nessun blocco, nessuna richiesta persa). `accoda` mette una voce; `avanza` avvia la prima voce solo se nel gruppo non c'è già una corsa in attesa. L'avvio è scritto nella fila **prima** di partire (due `avanza` insieme non avviano due volte); se la corsa non compare entro 150 s la voce torna in testa. Stesso ramo + stesso tipo = una voce sola (la nuova sostituisce la vecchia dov'era).
- **`.github/workflows/coda-treno-900.yml`**: `accoda` a mano (ramo, tipo, elenco…) e `avanza` a ogni fine di una corsa del treno (`workflow_run`). Una macchina, <1 minuto, fuori dal gruppo; nessuna concorrenza (avrebbe lo stesso limite), nessun cron, nessun tag, nessun segreto.
- `verifica-guardiani.yml`: input `coda` + `run-name` «Coda 900 #<voce>: …» (vuoto = titolo di prima). Il gruppo unico `treno-guardiani` e il tetto 18 + 2 **non cambiano**.
- `custode-notte-330.mjs`: `eNotte` non conta come treno grande di notte le corse della coda (partono dal bot).
- `pulizia-rami.yml`: `servizio/*` protetto (il ramo della fila sarebbe stato cancellato dopo N giorni).
- Guardiano `npm run coda-900` (GitHub finto, ~5 s) e riga della mappa del treno (stessa riga del custode/notte-333).

## Misura
- Guardiano verde: col treno in corso, tre richieste (giri 880, 882, 886) → **3 corse avviate, 0 annullate**, nell'ordine, mai più di 1 in corso + 1 in attesa. Otto scritture nello stesso istante: 8 voci, id distinti (2 conflitti risolti). Due `avanza` insieme: 1 avvio. Avvio perso: riparte.
- Rosso `CPM_NO_G900=1` (comportamento di prima): esce 1, con «corse annullate in coda: 2».
- Girati e verdi in locale: `deploy-326`, `notte-333`, `treno-330`, `trenino-317`, `secondo-push-730` (nessun browser, niente gate: tocca solo workflow e tools).
- **Non provato su GitHub vero**: `workflow_run` e il `run-name` vuoto che torna al titolo di prima si vedono solo dopo l'unione su main (i workflow `workflow_run` partono solo dal ramo di default). Prima corsa vera da guardare: `Actions → Coda del treno → Run workflow (azione=accoda, ref=<ramo>)`.

## Strada prudente scelta (era notte, nessuna domanda)
La coda è **l'ingresso nuovo** per chi vuole una corsa del treno; **non ho tolto** il trigger `push` su `lavoro/**`/`prova/**` da `verifica-guardiani.yml` (lo leggono più guardiani e non li potevo rigirare tutti; quelle corse di push possono ancora annullarsi tra loro).

## Voce nuova
- **Voce nuova: far passare dalla coda anche i push su `lavoro/**`/`prova/**`** (togliere `push` da `verifica-guardiani.yml`, nuovo workflow su push che fa `accoda`, aggiornare `secondo-push-730`/`deploy-326`/`trenino-317`) — decisione di Antonio, tocca più guardiani.
- **Voce nuova: far avviare i trenini dei giri dal treno/dai giri con `coda-treno-900.yml`** (oggi chi li avvia a mano usa `verifica-guardiani.yml` direttamente: da dire nel mandato del giro).
