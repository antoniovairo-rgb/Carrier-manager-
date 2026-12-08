# Giro 761 — PO-934: le posizioni nel percorso forzato del banco

Ramo `sviluppo/giro761-posizioni-banco`, creato da main (01f8a4bb, 7.999.271). Nessun file del gioco, nessuna sonda, GAME_VERSION e
docs/governo non toccati: questo giro aggiunge solo il rapporto.

## Esito in una riga
**Su main il difetto non si riproduce: 34 pagine su 34 con le posizioni che seguono le scene.** PO-934 descrive lo stesso difetto di
PO-880 (stessa frase, dal giro 675), gia' corretto dal giro 683 e rilasciato nella 7.999.266. Non ho scritto nessuna correzione.

## Misura (main 7.999.271, macchina da 4 processori)
Sonda `misura-683.mjs` (pilota scene598, corpi accesi, teatro acceso, scene 2, 22, 62, 72, 145 con esito riuscito e fallito). «Ferma» =
spostamento medio sotto 6 u a scena (il difetto: 4,1-4,5 u e x media avversari 79-81).

| prova | pagine | ferme | x media avversari | spostamento per scena |
|---|---|---|---|---|
| `npm run banco-683` (verde · normale) | 2 | 0 | 88,4 · 87,9 | 13,4 · 13,6 u |
| `npm run banco-683` braccio rosso (`__CPM_NO_G683`) | 1 | **1** (atteso) | 77,3 | 4,5 u |
| 6 processi insieme, 2 pagine ciascuno (aperture 6-80 s) | 12 | 0 | 86,7-90,0 | 9,0-11,1 u |
| 4 processi con pagina resa lenta (4 s nel provino) + 2 deviazione-628 insieme | 8 | 0 | 87,0-90,2 | 8,8-10,5 u |
| deviazione-628, braccio verde, nella stessa ondata | 2 corse | — | — | 9 deviazioni su 9 toccate in entrambe, difensore a 0-3,6 u dal tiro |

In 4 delle 20 pagine sotto carico il blocco del giro 683 ha lavorato davvero (1-3 nascite del motore del possesso bloccate prima della
prima forzatura): sono proprio i casi che prima del giro 683 davano le pagine ferme. In tutte, il motore non era nato alla prima forzatura.

## Il giocatore puo' vederlo?
No. La causa misurata dal giro 683 (motore del possesso nato prima che il banco forzi la prima scena) esiste solo nel banco
(`?cpmtest=1` con `banco683=1`); il gioco vero non forza scene.

## Altri esiti
- `deviazione-628`: **rosso in entrambe le corse**, ma non sul tema di questo giro: verde e rosso628 corretti, il braccio `rosso675`
  esce «non giudicato: nessun piede alzato al tocco in due pagine» (sotto carico, 6 processi insieme). Il rosso del giro 675 non viene
  provocato: e' la famiglia di PO-929 (deviazione-628 sensibile al carico, in corsa al giro 757). Non posso dire se da solo sarebbe verde:
  non l'ho girato da solo.
- Non girati: gate 14/14 e catene (nessun file del gioco o dei controlli cambiato).

## Cosa resta aperto
- PO-934 si puo' chiudere come doppione di PO-880 (fatto nella 7.999.266), con i numeri qui sopra.
- Voce nuova: il braccio `rosso675` di deviazione-628 esce «non giudicato» sotto carico (2 corse su 2 con 6 processi insieme): da
  guardare insieme a PO-929.
