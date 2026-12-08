# Giro 738 — PO-886: il braccio rosso di tiri-367 cade sempre, il verde non viene più sporcato dalla scena precedente

Ramo `sviluppo/giro738-rigore-rosso-393`, creato da main (d898a09, 7.999.268). GAME_VERSION e docs/governo non toccati.

## Il difetto
PO-886 (dal giro 680): il rosso 393 di `tiri-367` è instabile — rigore fuori senza la correzione 393 a 0,01 · 1,20 · 0,50 m dal palo sotto
carico, servono 2 su 3 sotto 0,5. Il giro 715 aveva visto `tiri-367` fallire sui rigori e passare alla seconda prova.

## Misura (sonda del giro, un browser per tiro, rigore gi5 a 0,3 s di scena, testimoni `__CPM_RESP514` e uno temporaneo sull'armo del rigore)
1. **Riprodotto.** 15 rigori senza 393: 3 oltre 0,5 m (0,71 · 0,82 · 1,43), gli altri 0,05-0,32. Con 2 su 3 richiesti, ~1 corsa su 10 rossa.
2. **Prima causa: lo scarto dipende da due sorteggi.** Senza 393 il punto del rigore è `_rz*7` con `_rz = Math.random()-0,5` (non seminato),
   cioè dentro i pali. A fine volo il rigore fuori passa dal ramo della respinta 7.514, che dà al pallone la spazzata della mano del portiere
   (`oppDiveDir*4,2` u/s, spostamento fino a ~1,6 m). Se il pallone sta già vicino al palo e la spazzata va verso fuori, supera il palo prima
   che la scivolata 7.533 entri in gioco (solo con x > 47,1 e |z| < 3,66) e resta dove la spazzata l'ha lasciato: 0,71-1,43 m. Altrimenti
   la scivolata lo porta appena oltre il palo: 0,05-0,3 m. Misurato: i tre «oltre» hanno tutti spazzata verso il palo vicino (-8,3 · -10,3 u/s).
3. **Seconda causa, anche nel VERDE: il timer della scena precedente risolve la scena forzata.** Con la correzione 393 accesa, 2 rigori su 6 e
   poi 3 su 9 uscivano a 0,03-0,21 m: il registro mostra `ActionTimeout` subito dopo `HighlightForced` (0,5-98 ms). Il timer di scelta («il
   difensore anticipa», src/15) della scena naturale in corso scadeva nel varco fra `__CPM_FORCE_SIT` (che rimette a falso
   `_hlActionFiredRef`) e il commit di React che lo cancella, e risolveva la scena forzata con l'azione peggiore della scena VECCHIA: esito
   «intercepted», variante cucchiaio, quindi niente 393, e la scelta della sonda arrivava dopo. È il rosso sui rigori del giro 715.
4. **Terza causa, l'altra metà del rosso («spinti», 4 su 8):** in tre corse 3, 5, 5. La finta respinta c'è sempre (gi62 provocato: 3,6-5,2 u/s
   di lato in 6 corse su 6), ma la spinta si leggeva nel solo fotogramma d'arrivo (x ≥ 48,45), e l'arco si chiude a x 48,31-48,38: in quel
   fotogramma il pallone si era mosso di lato 0,00 m in 5 corse su 6. Il conteggio dipendeva da dove cade l'ultimo fotogramma dell'arco.

## Cosa cambia
- **src/15 (gioco):** il timer di scelta ricorda la forzatura per cui è armato (`_forceSeqRef`) e non risolve una scena forzata dopo.
  Solo `__CPM_FORCE_SIT` incrementa quel contatore: nel gioco vero non cambia nulla. Rosso `__CPM_NO_G738`.
- **src/12 (solo banco):** gancio `__CPM_RZ738` (letto solo con `_CPM_TEST`) che fissa la frazione `_rz` del punto del rigore, come
  `__CPM_PZ367` fa per i tiri. CARRIER-MANAGER-AV.html ricomposto, `check-src` identico byte per byte.
- **tiri-367:** i tre rigori del rosso 393 sono **provocati** (`__CPM_RZ738 = 0,02`, bersaglio a 0,12 m dal centro, un punto che il gioco
  sorteggia da solo); nel verde si aggiunge lo stesso rigore provocato (con 393 deve passare ad almeno 0,5 m). La «spinta» del rosso è
  `max(arrivo, dall'arrivo in poi)` della distanza dal bersaglio dell'arco (`misura-367`: campo nuovo `spinta`). Soglie e conteggi invariati:
  2 rigori su 3 sotto 0,5 m, 3 larghi oltre 4,35 m, 4 spinti oltre 0,35 m su 8.
- **Guardiano nuovo `npm run timer-738`** (riga src/15 della MAPPA): scena A (gi8) in scelta, funzione del suo timer catturata all'armo
  (setTimeout avvolto, sola lettura), poi in un compito forzatura di B (gi5) e chiamata di quella funzione, come farebbe il browser se il timer
  scadesse prima del commit. Verde: nessun `ActionTimeout` dopo la forzatura, B si risolve con la scelta della sonda. Rosso: il timer di A
  risolve B. Provata prima la provocazione con lo scheduler vero del browser (thread occupato oltre la scadenza, forzatura in un messaggio
  successivo): il varco si apriva 2 volte su 6, non è una prova del rosso.

## Cosa NON cambia
Il punto del rigore nel gioco (sorteggio, correzione 393), la respinta 7.514, la scivolata 7.533, le soglie di tiri-367, gli altri guardiani.

## Esiti
| Controllo | Condizioni | Esito |
|---|---|---|
| sonda rosso 393 col rigore provocato, dopo la correzione del timer | 12 corse, 2 processi a vuoto (5-14 fps) | 12/12 sotto 0,5 m (0,10-0,24) |
| sonda verde col rigore provocato | 6 + 9 corse | 0,76 m in tutte quelle armate come «wide» (prima della correzione del timer, 5 su 15 armate dal timer vecchio) |
| `timer-738` | 3 corse per braccio | ✓ verde 3/3 · ✓ rosso 3/3 |
| `tiri-367` completo | da solo | ✓ verde 19/19 · ✓ rosso: 393 0,13 · 0,10 · 0,23 · spinti 8 su 8 (minimo 0,53) |
| `tiri-367` completo | 2 processi a vuoto | ✓ verde 19/19 · ✓ rosso: 393 0,22 · 0,12 · 0,15 · spinti 8 su 8 (minimo 0,86) |
| `tiri-367` solo rosso, prima della misura della spinta | da solo, 2 corse | ✗ spinti 3 (393 già stabile 0,22-0,26) · ✓ spinti 5 |
| `mappa-unica` | | ✓ |
| catena del giro (`ci-runner giro timer-738 tiri-367` + 17 sentinelle) | | ✓ 19/19 verdi (timer-738 185 s · tiri-367 599 s · sentinelle tutte verdi, nessuna ripetizione) |

## Resta aperto
- Voce nuova: `tiri-367` verde, gi17 «a giro» provocato esce a **4,32 m** dal palo sotto carico contro il limite 4,35 (tetto 4,00 + 0,35;
  da solo 4,00). Non l'ho toccato: è il verde di un altro difetto, a 0,03 m dal rosso. Da misurare se il tetto del blocco 367 cede col carico.
- Voce nuova (gioco, da valutare): sul rigore fuori senza 393 la finta respinta 7.514 spinge il pallone di lato come se il portiere l'avesse
  toccato. Con la 393 accesa il ramo non si raggiunge (bersaglio oltre il palo, ramo 367), quindi oggi non si vede: non posso confermare che
  esista un caso del gioco vero che ci passi ancora (punizione fuori con bersaglio dentro i pali: «restano com'erano», commento del giro 367).
