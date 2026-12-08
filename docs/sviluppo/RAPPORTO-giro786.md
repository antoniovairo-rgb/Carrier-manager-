# Giro 786 (PO-1014): caso A del calendario Nazionale spostato alla settimana 39

## Causa
Il guardiano `calendario-nazionale` (caso A) metteva l'amichevole fantasma e l'Europeo in gironi alla settimana 28.
Dal giro 723 (decisione PO 07/12 22:10) l'Europeo non si gioca piu' in mezzo alla stagione: la fase finale va
nella finestra estiva, settimana 39 (`estate723`). La settimana 28 e' ora una sosta della Nazionale (`SOSTE723` = 9·19·28·35).

## Cosa cambia
Solo `tests/visual/calendario-nazionale-test.mjs`: caso A `base(28,EM)` diventa `base(39,EM)`, `carica(...,39)`, commenti aggiornati.

## Cosa NON cambia
- Gioco (`CARRIER-MANAGER-AV.html`): nessuna modifica, nessun bump di `GAME_VERSION`.
- Caso B resta alla settimana 20.
- Bonifica (`week >= 24`, amichevoli non giocate con Europeo in gironi) invariata: copre anche la W.39.

## Controlli
- `node --check tests/visual/calendario-nazionale-test.mjs`: sintassi valida.
- Guardiano completo non eseguito qui (richiede `npm install` e browser): va sul treno su GitHub Actions. Nessun verde dichiarato.

## Aperto
- Matchday del finto amichevole alla W.39 = 1509, fuori dal commento storico 1475-1507 (vale per W<=37). Solo dato del test, nessuna collisione.
- Voce nuova: nessuna.
