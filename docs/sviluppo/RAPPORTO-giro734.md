# Rapporto giro 734 (PO-882) — scivolate-381 più corto

Ramo `sviluppo/giro734-scivolate-corte`, da main 7.999.268 (d898a09). Tocca solo il banco di prova: nessun file di gioco, nessun `src/`.

## Causa (misurata)
Dal RAPPORTO-giro682: nella parte S del guardiano `scivolate-381` le scene gi18/gi19 (dribbling, «Terzino sul lato sinistro/destro»)
con esito **riuscito** danno sempre 0 righe di scivolata. Verificato prima di togliere:
- sonda nuova `tests/visual/misura-734.mjs`: gi18 e gi19 riuscite, 3 ripetizioni × clip imposta `tackle` / `slide-tackle` / sorteggio
  del gioco = 18 giri a braccio, corpi accesi, teatro acceso. **Verde 0 righe su 18 · rosso (`__CPM_NO_G381A,__CPM_NO_G682`) 0 su 18.**
  Ogni scena ha vissuto per intero (uscita «scena», 3,05-3,2 s di gioco dopo la scelta, nessun tetto di parete). Costo ~13 s di parete a giro.
- nelle 4 corse del guardiano (2 col piano di prima per braccio) gi18/gi19 riuscite: 0 righe ogni volta.
- Totale: **0 righe su 40 giri**. Le stesse scene **fallite** invece danno 24-35 righe (scivola l'avversario): restano.

## Cosa cambia
`tests/visual/scivolate-381.mjs`: il piano della parte S (`piano690`) salta `18/success` e `19/success` (`VUOTI734`). Gli altri giri
tengono la stessa clip di prima (la formula dell'alternanza non cambia, si filtra dopo). `CPM_NO_G734=1` = piano di prima.

## Cosa NON cambia
Parti A, E, F; soglie; scene gi31/gi168 (entrambi gli esiti) e gi18/gi19 fallite; il percorso `CPM_NO_G690`; nessun file di gioco.
Nessun interruttore `__CPM_NO_G734` nel gioco: il giro non tocca il gioco, il braccio rosso resta quello del 381/682.

## Esiti
| corsa | verde | rosso |
|---|---|---|
| prima, corsa 1 (main) | ✓ 432 s · S 53 righe da 4 scivolate | ✓ 429 s · S 51 righe |
| prima, corsa 2 (`CPM_NO_G734=1`) | ✓ 407 s | ✓ 407 s |
| dopo, corsa 1 | ✓ 387 s · S 69 righe da 5 scivolate, p90 −0,071 u | ✓ 389 s · S 66 righe, mediana 0,700 u |
| dopo, corsa 2 | ✓ 376 s · S 66 righe, p90 −0,061 u | ✓ 377 s · S 68 righe, mediana 0,700 u |

Bracci girati in parallelo (due processi), 4 CPU. Media prima ~419 s, dopo ~382 s: **~37 s in meno a braccio (~9%)**, non il minuto
stimato dal giro 682. La parte S resta sopra le soglie di giudizio (12 righe · 2 scivolate) con margine largo, senza secondo giro.

`npm run mappa-unica`: verde. La sonda `misura-734.mjs` non è importata da nessun guardiano (neutra, regola del giro 328).

## Resta aperto
- Non misurato sul treno (macchine più lente): il risparmio là dovrebbe essere in proporzione, ma non posso confermarlo.
- La catena (grafica/completa) non l'ho girata: il giro tocca solo il guardiano e una sonda.
