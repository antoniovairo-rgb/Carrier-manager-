# Giro 579 — PO-663: le scivolate riportate su main

**Esito.** I due commit del ramo `sviluppo/giro381-scivolate` (fermo dal 26/11, 1.006 commit dietro main) sono stati riportati
su `origin/main` (7.999.248, `6a41b003e`) uno per uno con `cherry-pick -x`, sul ramo `sviluppo/giro579-scivolate`. La misura
è stata rifatta sul nuovo codice: **guardiano `scivolate-381` verde nel verde e nel rosso, a corpi accesi (GLB)**.

## Come sono stati riportati
1. `900289cff` (riparazione `_aTerra381` in src/12, condizione `__CPM_NO_G381B` nella fila, guardiano e sonde):
   src/12 e l'HTML si sono applicati senza conflitti. Conflitti solo in `tests/visual/package.json` e nella MAPPA di
   `ci-runner.mjs`: tenuta la versione di main e aggiunta a mano la sola voce `scivolate-381` (script npm + riga `src/12-|src/13-`).
   HTML ricomposto con `CPM_FORZA_BUILD=1 node tools/build-src.mjs` («byte identici»: il merge automatico era già giusto),
   `check-src` verde.
2. `65ba6d408` (rapporto del giro 381): applicato senza conflitti.

Su main esistevano già `_alza366` (col quarto argomento «corpo intero») e `_suola366`, di cui la riparazione ha bisogno.
Non tocca le zone dei giri 577 (esultanze) e 578 (velo e tacco): le righe cambiate sono `_aTerra381` dopo `_aTerra366`,
il ciclo `tackle`/`standTackle` dentro `_mkGestures` e la condizione della fila dei bambini (PO-227).

## Misura (main + riporto, GLB acceso, vista da PC)
| | verde | rosso (`__CPM_NO_G381A` + `__CPM_NO_G381B`) |
|---|---|---|
| clip `tackle`, corpo intero sopra la posa ferma (altezze-corpo) | prima 0,372 → dopo mediana 0,000 · max 0,100 · piede a metà 0,041 | non riparata, 0,372 |
| clip `slide-tackle` | prima 0,352 → dopo mediana 0,000 · max 0,141 · piede a metà 0,016 | non riparata, 0,352 |
| corpi disegnati in scivolata, punto più basso | 20 righe da 2 scivolate · mediana −0,088 u · p90 −0,065 | 27 righe da 3 · mediana **0,729 u** · p90 0,787 |
| fila dell'ingresso (45 corpi animati) | 0 con `jog` · 0 oltre 1,5 s · striscia max 0,82 s | 22 corpi oltre 3 s · max 12,1 s |

Numeri in linea con quelli del giro 381 (verde −0,090 / rosso 0,721 u).

## Altri controlli girati
- `volano-366` (usa le stesse funzioni `_alza366`/`_suola366`): verde + rosso.
- `mappa-unica`: verde col verde, rosso con la mappa vecchia.
- `test:logic`: verde (51 su 51).

## Non girati (dichiarato)
Catena completa (`ci`/`notte`), gate `validate-situations`, `difesa-343`, `partita-vera`: li fa il treno sul vagone. Il giro 381
aveva girato `difesa-343` verde + rosso sul suo commit; qui **non posso confermarlo** sul codice di oggi.

## Cosa resta aperto (dal rapporto 381, invariato)
- Le scivolate osservate in scena sono tutte di avversari (righe dell'eroe in `slide-tackle`: 0): l'eroe non è misurato in scena.
- Distanza piede-pallone in scena (mediana 8,4 u, minimo 2,7 nel verde): dipende da chi scivola, **non posso confermare** che il
  contatto col pallone sia migliorato. È materia di PO-758 (interventi difensivi).
- GAME_VERSION e docs/governo non toccati: il rilascio lo fa la madre.
