# Rapporto giro 523 — PO-664, la clip di testa nella salita del compagno

Ramo `sviluppo/giro523-testa-compagno`, base `origin/main` c97fbde. GAME_VERSION, main e `docs/governo` non toccati.

## In breve

- **Il lavoro era già stato fatto dal giro 380** (ramo `sviluppo/giro380-testa`, backlog «CONSEGNATO giro 380 · attende treno»), ma quel
  ramo **non è mai arrivato su main**: `git merge-base --is-ancestor` lo conferma, e su main non c'è nessun `_g380On`/`_m380`.
- Questo giro **riporta su main la sola parte PO-664** del giro 380 (commit a34f715, src/12) e il suo guardiano `testa-380`.
  La parte PO-640 del giro 380 (correzione 2, consegna aerea `_gia252`, provocazione `__CPM_FORZA380`) **NON è riportata**: PO-640
  è stato chiuso dopo dal giro 422 su main (`prestacco-422`), con un'altra correzione; unire le due senza una misura apposta sarebbe
  stato un fix alla cieca.
- **Il difetto c'è ancora su main** (braccio rosso `__CPM_NO_G380` = logica di main, con i testimoni accesi in entrambi i bracci).

## Attribuzione (dal giro 380, non rimisurata qui)

La riga PO-664 parla di «sale fino a 1,5 u». Il giro 380 ha misurato che il corpo «in corsa a 1,5 u» del giro 366 era la **barriera
della punizione** (`_wallJumpT`, salto fisso 1,5 u, gi14), non il compagno sul cross: il compagno che incorna sale al massimo a
**0,35 u**. Il difetto vero sul compagno è lo stesso descritto (sale con la clip di corsa), a quota più bassa. La barriera NON è
toccata da questo giro: resta aperta (vedi in fondo).

## Misura (GLB acceso, teatro acceso, passo 1/60, pagina nuova per scena — `misura-380.mjs --guardiano`)

Soglie del giro 380, scritte prima della correzione: **0 fotogrammi in aria (sopra 0,05 u) senza la clip `header` a peso ≥ 0,5** e
**frustata della clip entro ±0,08 s dal contatto**. «Non giudicato» vale rosso.

| scena | main (`__CPM_NO_G380`) | questo ramo |
|---|---|---|
| gi46 a0 (rifinitore scena larga) | 11 fotogrammi in aria senza clip (0,33 u, corsa 0,58) · nessuna clip al contatto | 28 in aria, tutti con la clip · frustata −0,007 s |
| gi63 a2 (consegna) | 28 senza clip (0,35 u, corsa 1) · nessuna clip | tutti con la clip · −0,003 s |
| gi93 a2 | 33 senza clip (0,35 u, corsa 1) · nessuna clip | tutti con la clip · −0,003 s |
| gi96 a0 | 11 senza clip (0,33 u, corsa 0,58) · nessuna clip | tutti con la clip · −0,007 s |
| gi165 a1 | 28 senza clip (0,35 u, corsa 0,82) · nessuna clip | tutti con la clip · −0,003 s |
| gi176 a1 | 11 senza clip (0,33 u, corsa 0,58) · nessuna clip | tutti con la clip · −0,007 s |

Verde **6/6** (ogni scena giudicata alla prima pagina), rosso **6/6 bocciate su misura, 0 non giudicate**.

## Cosa cambia (src/12-three-match-view.jsx, tutto dietro `__CPM_NO_G380`)

1. interruttore `_g380On()` accanto a `_g342On`/`_g422On`;
2. post-arco `cross_goal`: sul colpo di testa il salto del ricevente (`_rcvT`) non parte più al primo fotogramma della consegna
   (il calcio basso del giro 364 resta com'era);
3. sospensione dell'incornata (`_cgHold`): all'armo si scrive `sr.current._m380` e si chiede `_mateFx` `header` per la sospensione
   + 0,55 s; il salto parte quando la clip di testa pesa ≥ 0,5 (tetto 0,15 s; senza corpi GLB dopo 0,05 s);
4. montaggio dei gesti GLB: per il compagno di `_m380` finestra del colpo di testa (`gwOf('header','clip')`) e fase
   `_TC342 − (sospensione residua + aDt) × scala`, la stessa regola del giro 342 per l'eroe;
5. uscita da `hl_result`: `_m380` azzerato con `_ccx460`;
6. testimoni solo-collaudo `__CPM_G380` / `__CPM_G380J` (accesi da `__CPM_G380_REC`, entrambi i bracci).

Deterministico: nessun numero casuale, le condizioni leggono posizioni, peso del gesto e tempo di scena.

## Cosa NON cambia

Pre-stacco e regola dell'eroe (342/422), consegna aerea `_gia252` (PO-640 del 380 non portato), barriera della punizione
(`_wallJumpT`), tiri fuori (223/367), calcio basso del 364, GAME_VERSION, `docs/governo`.

## Guardiano

`npm run testa-380` = `misura-380.mjs --guardiano` verde + `CPM_ROSSO=__CPM_NO_G380` (il rosso è valido solo se almeno 2 scene cadono
su misura). Ripetizione dichiarata fino a 3 pagine per scena (la messa in scena forzata non porta sempre il compagno sul pallone,
misurato dal giro 380). Il braccio PO-640 della sonda si riaccende con `CPM_640=1` solo se qualcuno riporta quella correzione.
Riga nella MAPPA: `src/12-|src/13-` di `ci-runner.mjs`. `npm run mappa-unica`: verde col verde, rosso con la mappa vecchia.

## Controlli

- `npm run testa-380`: verde **6/6** · rosso `__CPM_NO_G380` **6/6 bocciate**, valido.
- `node ci-runner.mjs giro testa-342 prestacco-422` (guardiani vicini + 17 sentinelle) su 7.999.228: **19/19 verdi** —
  testa-342 499 s · prestacco-422 1075 s · mappa-unica · test:logic · save-compat · replay · migrazione-194 · design-system ·
  tema-unico · griglia-mobile · render-3d-023 · tunnel-285 · home-298 · web-237 · career-critical · battito-264 · partita-vera ·
  gk-dive-sync · schermate-97. Nessun passo riprovato.
- Non eseguiti qui: la mappa intera e il gate `validate-situations` completo (li gira il treno, regola del 20/11); `testa-380` non
  e' rientrato nel giro del runner perche' l'avevo gia' girato a mano nei due bracci subito prima.
- `docs/governo/STABILITA.json`, scritto dal runner, e' stato riportato com'era (il giro non tocca `docs/governo`).

## Cosa resta aperto

- **Barriera della punizione** che salta a 1,5 u con la clip di corsa (`_wallJumpT`): è il corpo che il giro 366 aveva visto, non
  toccata (zona del giro 375). Se il PO vuole, è un giro a parte.
- La resa sul telefono non è stata guardata qui: non posso confermarla. Le misure sono sul banco a passo 1/60.
- PO-640: la correzione alternativa del giro 380 resta sul suo ramo; main ha quella del 422.
