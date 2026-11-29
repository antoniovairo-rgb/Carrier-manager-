# Rapporto giro 479 — riparazione del treno 221 (seconda corsa)

Base `lavoro/205` (punta `a0dd5b9`). Ramo `sviluppo/giro479-riparazione-221b`.
Treno 221 rifatto, corsa 46185034874: due rossi nuovi, `intro-spalle-428` (parte 05) e `statura-eroe-431` (parte 17).
`GAME_VERSION` e `docs/governo` non sono stati toccati. Il codice del gioco (`src/`) non è stato toccato.

## Cosa è cambiato fra le due corse

Prima corsa 46152024045 sul commit `6c2b120`, seconda sul commit `a0dd5b9`. Fra i due, in `src/` (`git diff 6c2b120 a0dd5b9 -- src`):
nomi di stadi e club (464), il testimone e il tetto del volo del colpo di testa (452, src/12), lo spazio fra scena e finestra
dell'intervista su PC (468, src/16). Nessuna di queste righe tocca il video intro né l'ingresso in campo. La bisezione non serve:
gli stessi numeri escono sullo stesso codice (vedi sotto).

## Tabella

| Guardiano | Causa (misurata) | Vagone | Correzione | Esito |
|---|---|---|---|---|
| `intro-spalle-428` | Strumento. Cade un solo controllo: «corporatura non uniforme: faAj max/min 1,033 > 1,03» (app 1920x1080). Il corpo dell'eroe ha la scala della corporatura 0,97 su x e z e 1 su y. Nel mondo un osso rigido misura da 0,97 a 1 volta la sua lunghezza, secondo come è orientato: max/min arriva a 1/0,97 = 1,031, sopra la soglia. Il controllo misurava la posa, non il corpo. Già nella prima corsa (verde) `faAj` stava a 1,030 su sito 1920x1080. Sul banco, codice `a0dd5b9`: 1,030 su due formati. | nessuno | Le lunghezze per lo spread si misurano nel riferimento del corpo (inversa della matrice del corpo visibile). Lo spread nel mondo resta stampato (`spreadMondo`) ma non giudica. La scala del corpo la giudica già il controllo della corporatura (sx, sz contro il girth). Soglia 1,03 invariata. | Banco, quattro bracci verdi: spread nel corpo coscia e gamba 1,000, omero 1,006-1,010, avambraccio 1,012-1,013 (nel mondo 1,018-1,028). Il rosso `__CPM_NO_G428` resta rosso su spalle, portiere, corporatura e regola 146. |
| `statura-eroe-431` | Strumento. Cade «suola dell'eroe all'ingresso: verde -0,054 contro rosso -0,095 (tolleranza 2 cm)». La suola oscilla col passo dell'ingresso (giro 443: da -0,086 a +0,107). Il guardiano prendeva la più bassa di 12-40 letture fatte da fuori, una ogni ~0,15 s più il tempo della lettura di 22 corpi: l'appoggio del piede lo colgono solo a volte. Stesso codice, verde -0,091 nella prima corsa e -0,054 nella seconda. Sul banco con un altro processo accanto: -0,077 contro -0,098 (rosso riprodotto). Lo strumento vecchio da solo a processore ×4: -0,089, due volte. | nessuno | La suola dell'eroe si legge a ogni fotogramma del walkout, dentro la pagina (stessi vertici di `leggi()`, solo l'eroe). Vale la più bassa fra fotogrammi e letture. Servono almeno 40 fotogrammi, altrimenti non giudicato (= rosso). Tolleranza 2 cm invariata. Aggiunto `CPM_CPU442` (processore rallentato via CDP, solo misura). | Banco: verde -0,088 contro rosso -0,103 (79 fotogrammi); a processore ×4 verde -0,094 contro rosso -0,102 (81 fotogrammi). Il rosso `__CPM_NO_G431` si vede ancora: rapporto dell'eroe 1,08 della mediana. |

## Catena di chiusura

`node ci-runner.mjs giro intro-spalle-428 statura-eroe-431 aspetto-412 prestacco-422` + 17 sentinelle.

Sul commit `8b8c1d7`, banco del 29/11, 21 passi (4 guardiani + 17 sentinelle): **20/21 verdi**, nessun passo instabile.

- Verdi: `intro-spalle-428` 223 s · `statura-eroe-431` 164 s · `aspetto-412` 143 s · sentinelle 17/17 (mappa-unica, test:logic,
  save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237,
  career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97).
- Rosso: `prestacco-422`, rosso tutte e due le volte, solo nel braccio LENTO (processore ×4 + zavorra). Prima prova: gi108 TARDI non
  giudicata (testimone vuoto). Seconda: gi53 PROVA con stacco a -0,22 s dal contatto e scatto della testa 51,6 u/s. I bracci
  verde, rosso 422 e rosso 442 sono validi tutte e due le volte. Sono i due sintomi del dubbio D2 del giro 452 (rapporto 468, punto 2).
  Il rosso è già in `docs/governo/ROSSI-DICHIARATI.json` «SOLO per la 7.999.221». Questo giro non lo tocca (fuori ambito).
- `docs/governo/STABILITA.json` e le foto di collaudo scritte dall'esecutore sono state rimesse com'erano.

## Fuori ambito, da segnalare

- `prestacco-422`, braccio LENTO: resta il giro di misura D2 del 452. Il rosso dichiarato va tolto dopo il rilascio della 221.
