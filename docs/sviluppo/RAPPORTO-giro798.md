# Giro 798 (PO-1042): il punto del passaggio al compagno, fissato sul suo punto

**Esito: il compagno che al lancio sta ancora frenando verso il suo punto ora si serve sul punto. Con le scene in fila sulla stessa pagina, gi152 e gi27 (le due scene del giro 795) hanno lo stesso bersaglio in 3 corse su 3. Resta aperta gi38, dove a cambiare è il punto stesso del compagno.**

Ramo `sviluppo/giro798-passaggio-compagno-seme` = main (7.999.276) + `sviluppo/giro795-bersaglio-passaggio-seme`.

## Causa misurata
Sonda nuova `tests/visual/misura-798.mjs`. Al lancio il testimone `__CPM_PASS795` ora porta, per ogni compagno: posizione viva, bersaglio grezzo dell'AI off-ball, bersaglio commesso, punto logico e chi ha scritto la posizione per ultimo (`_w798`, solo banco).

- **Pagina nuova per scena, scena aperta come in partita (`__CPM_PRESENT=1`)**: bersaglio uguale su 9 scene su 9, in 5 coppie di corse, anche aspettando 4 s in più prima della scelta. Il compagno è esattamente sul suo bersaglio.
- **Scene in fila sulla stessa pagina** (come in partita: la scena prima lascia i corpi dove sono), 3 corse: il ricevente è scritto da `animOne` (corre, non è congelato) e al lancio gli mancano **0,22-0,61 u** per arrivare. Bersaglio grezzo e commesso coincidono: la strada non cambia, il corpo sta solo frenando. Esempi: gi152 `21,-4,30 · 21,-4,76 · 21,-4,34` col bersaglio a `21,-4,76`; gi27 `19,22,-9,61 · 19,-10,2 · 19,2,-9,65`; gi186 `21,61` contro `21`. Quanto manca dipende da quanti fotogrammi il corpo ha avuto per frenare (modello a velocità con inerzia), cioè dal ritmo dei fotogrammi. Non è un sorteggio, quindi il seme non lo copriva. È lo stesso «20,52 contro 21» del giro 795.
- Senza `__CPM_PRESENT` (come girava il guardiano 795) il compagno arriva ancora in corsa dalla scena prima: fino a 19 u dal suo bersaglio (gi121). È un effetto del banco (stacco di scena spento), non del gioco.

## Cosa cambia (`src/12-three-match-view.jsx`)
- In testa al ramo del passaggio riuscito: un compagno che sta entro **1,5 u** dal suo bersaglio grezzo (aggiornato nel fotogramma prima e uguale al bersaglio commesso) conta come già arrivato, solo per la scelta del ricevente e del punto. Il corpo non si sposta: le posizioni si rimettono a fine ramo (`_rst798`). Rosso `__CPM_NO_G798`.
- `animOne` salva il bersaglio grezzo e il numero del fotogramma (`_tx798/_tz798/_n798`, due numeri per corpo). Il contatore di fotogramma (`sr.current._n798`) sta in testa al giro di disegno.
- Gancio solo banco `__CPM_SPOSTA798`: mette a N u dal suo bersaglio ogni compagno già arrivato, per **provocare** il «gli manca l'ultimo passo». Sul banco il caso compare da solo solo a volte: in una corsa rossa a 4 scene non è comparso nessuna volta.
- Testimone `__CPM_PASS795` più ricco (`c798`), solo sotto `?cpmtest=1`.

## Cosa NON cambia
- La scelta del ricevente (punteggi, cancelli, cast del motore), la durata e l'origine sul pallone vivo.
- I passaggi falliti (intercettatore) e i compagni fermi nella lettura (attesa attiva 147/334): non passano da `animOne`, quindi la regola non li tocca.
- Nessuna soglia di altri guardiani.

## Controlli
- `passaggio-795` esteso col braccio **(C)** (pagina nuova, `__CPM_PRESENT=1`, gi121/152/27, seconda corsa con compagno a 0,5 u): verde uscita 0, (C) punto uguale 3 su 3 e (A)/(B) come prima (lato 4/4, ripiego uguale). Rosso `CPM_ROSSO=1` (anche `__CPM_NO_G798`) uscita 0 come prova del rosso, (C) punto diverso 3 su 3 (spostato di 0,5 come il corpo).
- Sonda a scene in fila, 3 corse, dopo la modifica: gi121, gi186, gi152, gi27, gi180 uguali 3 su 3; gi38 diverso (vedi sotto).
- `pass-forward` verde (col suo rosso). `gesture-window` verde (durate 0,39-1,55). `mappa-unica` verde. `check-src` verde, build ricomposta.
- Non girati qui: gate completo e catena completa (tocco src/12, quindi va la completa). Li lascio al trenino su GitHub Actions.

## Resta aperto
- Voce nuova: in gi38 («Dai e vai preciso»), con le scene forzate in fila sulla stessa pagina, cambia il **bersaglio stesso** del compagno (grezzo 7,33,4,34 · 13,53,3,80 · 7,85,9,95) e a volte il ricevente (#7 o #9). Succedeva già prima della modifica, mentre su pagina nuova è stabile in 5 coppie su 5. Sembra stato lasciato dalla scena prima (gi27) senza gioco fluido in mezzo. Non posso dire se in partita vera, dove fra due scene c'è il gioco fluido, succeda.
- Voce nuova: anche gi180 una volta su 3 ha cambiato bersaglio del compagno (23,86,9,1 contro 29,-0,68), prima della modifica. Dopo, 3 su 3 uguali, ma i campioni sono pochi.
- Il lato di tiri e contrasti (`_rz` della testa del dispatcher) resta un `Math.random` non seminato, come scritto nel giro 795.
