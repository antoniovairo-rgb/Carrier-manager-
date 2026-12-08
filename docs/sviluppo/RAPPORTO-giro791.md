# Giro 791 (PO-1015): il rosso di `gesture-window` sul passaggio corto

**Esito: era la sonda, non il gioco. Riparata. `src/` non toccato.**

## Misure
- Scansione di tutte le 191 scene sul banco (GLB spento): il gioco scala la durata del passaggio con la distanza. Da 0,24 s (clamp basso, bersaglio a 5-7 u) a 1,55 s (clamp alto, oltre ~26 u). Esempi: gi121 0,24 · gi152 0,24 · gi186 0,29-0,43 · gi111 0,41-0,62 · gi174/gi18/gi24 1,55.
- Il bersaglio del passaggio cambia da corsa a corsa (ricevente scelto a sorteggio): lo stesso gi121 è durato 0,24 · 0,27 · 0,32 · 0,39 · 0,73 · 0,93 in corse diverse. gi111, usato come «corto», sta a ~9 u: 0,41-0,62, mai sotto la soglia 0,40 in modo stabile.
- Le scene corte dell'asserzione (`min < 0,40`) giudicavano quindi il sorteggio. In più le corte NON discriminano verde da rosso: 0,39-0,42 in verde, 0,38-0,40 in rosso (`__CPM_NO512`). Discriminano solo le lunghe: verde 1,06-1,55, rosso 0,79-0,98.
- Dopo 2,6 s `__CPM_ARC` è già un altro arco: serve leggere il primo arco armato dopo la scelta.

## Cosa cambia (solo `tests/visual/gesture-window-test.mjs`)
- Lettura del primo arco `pass/build` subito dopo la risoluzione (sondaggio a 100 ms).
- 8 scene (6 corte + 2 lunghe: 121, 186, 152, 27, 38, 180, 174, 18) invece di 2.
- Verde: max ≥ 1,20 e max/min ≥ 3. Rosso (`CPM_ROSSO=1`): max ≤ 1,10 (era `min ≥ 0,5`, che col sorteggio non teneva: 0,40).
- Non cambiano le altre tre misure (vita header, caricamento, respinta) né il gioco.

## Controlli
- Verde 3 corse su 3 (min 0,39/0,39/0,24 · max 1,55). Rosso 2 su 2 (max 0,95-0,98). `npm run mappa-unica` verde.
- Prima della riparazione su main 7.999.271: rosso (min 0,41). Non girati qui: gate completo e catena (non tocco gioco).

## Resta aperto
- Voce nuova: il bersaglio del passaggio non è seedato per scena (cambia a ogni corsa) — non è un difetto provato, solo un fatto che rende instabili le sonde sul passaggio. Non posso dire se sia voluto.
