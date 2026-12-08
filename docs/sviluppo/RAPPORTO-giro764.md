# Rapporto giro 764 — PO-944: l'etichetta del minuto di un passo non dipende piu' dall'ordine dei battiti

Ramo `sviluppo/giro764-passi-per-minuto`, nato da main (95b9dd4a, 7.999.272). Voce nata dal rapporto del giro 712.

## La domanda
Il giro 712 aveva notato che i passi per minuto del testimone `__CPM_PASSI959` (usati da `battito-264` c. e da `sonda-677`)
mostravano differenze al 10'/12' e al 16'/18' anche quando i passi erano gli stessi: un passo identico finiva al minuto prima o dopo.

## Riproduzione su main (prima di toccare)
- `sonda-677` (rosso 264 + guardia 712, intera provocata contro soli highlight, fino al 30'): estrazioni rnd uguali in ogni minuto,
  passi per minuto **diversi in 4 minuti**: 10' 1/0, 12' 21/22, 24' 1/0, 26' 21/22.
- Sonda nuova `sonda-764.mjs`: registra in ordine ogni etichetta scritta in `__CPM_PASSI959` e ogni passo del motore (minuto passato
  al motore, tick, scena, estrazioni). Passi confrontati per numero di tick: **721 passi, minuto passato al motore uguale in tutti,
  etichetta diversa in 4** (tick 228, 258, 370, 400: etichetta 10/11 e 11/12, 16/17 e 17/18 con minuto passato 11, 12, 17, 18).

## Causa misurata
Quattro punti contano i passi. Tre (battito del minuto, debito 161, debito 967) etichettano col minuto che passano al motore. Il
sotto-passo invece etichettava con `clockRef`, che si aggiorna solo quando React rende il battito del minuto, mentre al motore passa
`_mSub187`, il minuto dell'ultimo battito (7.999.161). Se il sotto-passo arriva prima del render, l'etichetta resta al minuto chiuso:
dipende dai tempi, non dal passo.

## Correzione (solo `src/15-live-match.jsx`, testimone di banco, rosso `__CPM_NO_G764`)
Il sotto-passo conta `_mSub187`, cioe' il minuto che riceve davvero il motore; il conteggio e' spostato subito prima di `_M.tick`.
Col rosso conta `clockRef` come prima (nello stesso punto, dopo la finestra provocata del giro 187, cosi' il banco la rende certa).
Ora tutti e quattro i punti etichettano col minuto passato al motore: l'etichetta e' una proprieta' del passo.

## Misure dopo
- `sonda-764`: 721 passi comuni, **etichetta diversa 0**, minuto passato diverso 0.
- `sonda-677`: passi per minuto **uguali in tutti i minuti** 0'-31' (prima 4 diversi); estrazioni invariate.

## Guardiano nuovo: `npm run passi-764` (riga nella MAPPA, gruppo src/15)
Tre partite in parallelo («Collaudo Salienti», seme 7300, fino al 30'): riferimento a soli highlight; verde = intera con battute
doppie provocate + `__CPM_FINESTRA187=2` (i primi 2 sotto-passi di ogni minuto vedono `clockRef` ancora indietro: il ritardo del
render reso certo); rosso = come il verde + `__CPM_NO_G764`. Giudica solo se le estrazioni per minuto sono uguali al riferimento
(prova che i passi sono gli stessi), la finestra e' entrata almeno 20 volte e ci sono almeno 100 battute doppie e 550 passi.
- **VERDE PASSA**: 593 passi fino al 30', finestra 54, battute doppie 297, rnd e passi per minuto uguali.
- **ROSSO CADE**: passi per minuto diversi in 7 minuti (0' 23/21, 9' 20/22, 10' 2/0, 15' 20/22, 16' 2/0, 23' 20/22, …).
- Durata ~60 s. Prima stesura: il rosso non cadeva, perche' il vecchio conteggio stava prima della finestra provocata; spostato.

## Catena del giro
`node ci-runner.mjs giro passi-764` su 7.999.272 + questa modifica: **18/18 verdi**, nessun passo rifatto (fra gli altri
passi-764 52 s, battito-264 358 s, partita-vera 405 s, career-critical 283 s, gk-dive-sync, griglia-mobile, replay, save-compat).
`npm run mappa-unica` verde. Le foto di `docs/collaudo-grafico` e `docs/governo/STABILITA.json` riscritte dal runner le ho
rimesse com'erano (non sono di questo giro).

## Cosa NON cambia
Il motore non e' toccato: stesso minuto passato a `_M.tick`, stesse estrazioni, nessun sorteggio. Il testimone esiste solo quando
una sonda crea `window.__CPM_PASSI959`: nel gioco vero non succede niente. Non tocco GAME_VERSION, main, docs/governo.

## Cosa resta aperto
- Una corsa per braccio sul banco; sul runner di GitHub non l'ho girata (lo fa il treno).
- `battito-264` c. confronta ancora i passi per minuto: ora regge, ma il confronto per numero di tick resta il piu' fine.
- Non ho una misura del caso in cui due corse passano al motore un minuto diverso per lo stesso passo: in 721 passi non e' successo.
