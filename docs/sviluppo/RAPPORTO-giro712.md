# Rapporto giro 712 — PO-935: un passo fuori ordine sposta le estrazioni del motore

Ramo `sviluppo/giro712-scena-cross-dichiarata`, nato da main (064481f). Voce nata dal rapporto del giro 677.

## La domanda
Il giro 677 aveva visto che nel braccio rosso di `battito-264` (`__CPM_NO_G264`, battito del minuto senza flushSync) il passo in più
del motore sposta le estrazioni sulla scena del cross aperta da `brain-origine`, e chiedeva se dichiarare prima al motore anche quelle
scene.

## Causa misurata (sonda nuova `tests/visual/sonda-712.mjs`, passo per passo)
La sonda avvolge `tick` del motore e registra ogni passo: numero di tick, minuto, scena dichiarata prima e dopo, estrazioni consumate,
se è una battuta doppia provocata. «Collaudo Salienti», seme 7300, partita intera fino al 30', battute doppie come in `battito-264`.
Si confrontano i passi per numero di tick col gioco com'è (flushSync acceso).

Due casi, non uno:
1. **Apertura della scena (10').** Il battito del minuto che apre la scena chiede `hl_intro` e non fa passi; `phaseRef` però si
   aggiorna solo in un effetto. Il sotto-passo che arriva prima del rendering trova il motore **senza** scena dichiarata (la
   dichiarazione si consuma al battito del minuto dopo, A14 7.962): **51 estrazioni e un tick in più** (tick 228: rosso «gioco/51»,
   riferimento «scena/0»).
2. **Uscita da una scena che il motore si era dichiarato da solo (14', cross dell'eroe, 7.999.138).** Qui la scena era già dichiarata,
   eppure il passo fuori ordine sposta lo stesso: il lavoro del battito del minuto (passo del minuto, `riprendi`) sta in un
   aggiornamento di React, e senza flushSync il sotto-passo doppio gira **prima** di lui. Risultato: un passo a vuoto dentro la scena
   (tick 340: rosso «scena/0», riferimento «gioco/46»). Anche quando il passo torna `[]` senza estrarre, fa `S.tick++`, e il tick
   entra nell'hash del tiro (`_h310`): le estrazioni si separano qualche minuto dopo. È quello che il giro 677 vedeva al 12' («rnd
   1581/1534» dopo un passo «assorbito» al 10').

Quindi **dichiarare prima la scena al motore non basta**: nel caso 2 la scena era già dichiarata. Il punto giusto è che il passo non
arrivi al motore prima che React abbia applicato il battito precedente.

## Correzione (solo `src/15-live-match.jsx`, rosso `__CPM_NO_G712`)
`fuori712Ref`: si alza quando si chiede il battito del minuto (prima di `setClock`) e quando il battito apre la scena (prima di
`setPhase("hl_intro")`); si abbassa quando React applica il battito (prima riga dell'aggiornamento di `setClock`) o rende la fase
della scena (effetto di `phaseRef`). Finché è alzato, `_batt166` ritorna subito: il battito non è perso, `k898` non avanza e lo rifà
il giro dopo. Rete: dopo 25 battiti fatti aspettare la guardia si apre da sola (si gioca come prima) e lo scrive nel libro mastro
(`fuori712`). Testimone `__CPM_FUORI712` (solo banco).

Col verde (flushSync acceso) il battito del minuto è applicato subito: la guardia non entra mai (testimone `null`) e i passi sono
identici a prima.

`battito-264`: il suo braccio rosso ora spegne anche questa guardia (`__CPM_NO_G264` + `__CPM_NO_G712`), altrimenti non vedrebbe più
il difetto che deve provocare.

## Misure (banco, stesso seme, passi confrontati per numero di tick)
| corsa | passi confrontati | diversi (scena/estrazioni) | tick finale | battiti fatti aspettare |
|---|---|---|---|---|
| prima: rosso 264 (codice di partenza), corsa 1 | 713 | 447 (primo al tick 228, 10') | 736 / 743 | — |
| prima: rosso 264 con la sola guardia d'apertura, corsa 2 | 720 | 238 (primo al tick 340, 14') | 746 / 743 | — |
| **dopo: rosso 264 + guardia** | 720 | **0** | 743 / 743 | 4 (tutti sul battito del minuto) |
| dopo: verde (gioco com'è) contro il verde di prima | 720 | 0 | 743 / 743 | 0 |
| dopo: rosso 264 + `__CPM_NO_G712` | 714 | 404 (primo al tick 228) | 737 / 743 | 0 |

`sonda-677` (partita intera rossa contro soli highlight) dopo la correzione: estrazioni per minuto uguali fino al 29' (al 30' 281/284,
la partita si ferma a metà minuto); prima erano diverse dal 12'. I passi per minuto mostrano ancora 1/0 al 10' e al 16' e 21/22
al 12' e al 18': è l'etichetta del minuto su un passo che cade al confine, il passo è lo stesso (stesse estrazioni).

## Guardiani
- **Nuovo `npm run fuori-712`** (riga nella MAPPA, gruppo src/15): tre corse in parallelo della sonda — riferimento, verde
  (`__CPM_NO_G264` + guardia), rosso (`__CPM_NO_G264` + `__CPM_NO_G712`). Verde = 0 passi diversi e stesso tick finale, con la guardia
  entrata almeno una volta; rosso = deve divergere. Non giudicato (= rosso) sotto 600 passi, 100 battute doppie o guardia mai entrata.
  Esito: **VERDE PASSA** (720 passi, 0 diversi, 4 battiti fatti aspettare) · **ROSSO CADE** (274 diversi, primo al tick 340) · 55 s.
- `npm run battito-264`: **VERDE PASSA** (3 coppie identiche, 297 battute doppie) · **ROSSO CADE** (prima coppia, voce 23 all'11').
- `npm run mappa-unica`: verde.
- Catena del giro (`node ci-runner.mjs giro fuori-712` = guardiano + 17 sentinelle) su 7.999.265 + questa modifica: **18/18 verdi**, nessun passo rifatto (fra gli altri battito-264 357 s, partita-vera 406 s, career-critical 350 s, gk-dive-sync, griglia-mobile, design-system).

## Cosa NON cambia
Il motore (src/14) non è toccato: nessun sorteggio, nessuna regola di scena. Il gioco com'è (flushSync acceso) gioca gli stessi passi
di prima (0 differenze su 720). Non tocco GAME_VERSION, main, docs/governo.

## Cosa resta aperto
- Una corsa sola per braccio sul banco; sul runner di GitHub non l'ho girata (lo fa il treno). Quante volte la guardia entra dipende
  dai tempi: qui 4 battiti su ~300 battute doppie.
- La guardia copre il battito del minuto e l'apertura della scena da gioco fluido. Gli altri cambi di fase decisi dentro il battito
  (fischio finale, cerimonie) non li ho misurati.
- Voce nuova: le etichette del minuto dei passi (`__CPM_PASSI959`, usate anche dal confronto c. del giro 677) dipendono dall'ordine dei
  battiti al confine del minuto: un passo identico può essere contato al minuto prima o dopo. Un confronto per minuto può segnalare
  differenze che non ci sono; il confronto per numero di tick no.
