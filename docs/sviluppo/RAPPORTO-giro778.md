# RAPPORTO giro 778 — PO-982: la sonda pass-forward giudica solo le scene che controlla

## Esito in una riga
La sonda `pass-forward` ora giudica una riga solo se la scena è sotto il suo controllo; le altre le stampa come «fuori controllo» con la causa. Nessuna soglia cambiata, nessun codice di gioco toccato.

## Causa (dal rapporto 732, riletta nel codice)
Dopo il giro 732 la sonda giudicava il volo vero (`fd`), ma contava come giudicata ogni riga con un volo, anche quando il pallone non nasceva dall'eroe (ancora in viaggio dalla scena prima, caso gi179) o quando nessun uomo era stato trovato a cui mirare. Il numero informativo «ricevente alle spalle entro 3 u» era calcolato su tutte le righe, quindi includeva scene non controllate.

## Cosa cambia
Solo `tests/visual/pass-forward-test.mjs`. Una riga è giudicata se ha il volo (`fx`), il pallone nasce dall'eroe (|origine − eroe| ≤ 1,5 u) e un uomo è stato trovato. Le altre sono «fuori controllo», stampate con la causa (pallone non all'eroe / senza uomo). Il conteggio informativo del ricevente alle spalle vale ora solo sulle righe giudicate. Il pavimento di copertura (metà delle scene riuscite) resta, quindi una sonda cieca esce 2.

## Cosa NON cambia
`fd <= 0` resta rosso, il −3 u del ciclo del ricevente nel gioco resta, `src/`, `package.json`, MAPPA, GAME_VERSION, docs/governo non toccati.

## Misure (cloud, CPM_CHROME=/opt/pw-browsers/chromium)
- verde (scene aperte come in partita): 0/28 voli all'indietro, 28 giudicate, 0 fuori controllo, 14/14 scene riuscite. Exit 0.
- rosso `CPM_NO_G732=1`: tutti i passaggi provocati −3 u visti, exit 1 (visibile `da x=-27 a x=-30 (-3)`).
- banco di prima `CPM_PRESENT=0`: 0/24 all'indietro, 4 righe «fuori controllo» (pallone non all'eroe), 10/14 scene riuscite giudicate, exit 0: le righe non controllate non fanno più parte del giudizio.

## Controlli non girati
Catena del giro (`ci-runner.mjs giro pass-forward`) non girata nella sessione: tocca solo una sonda, la lascio al trenino su GitHub Actions come da istruzioni. `npm run mappa-unica` non rigirato (nessun file nuovo, MAPPA invariata).

## Resta aperto
Non posso confermare che la soglia di 1,5 u sia la migliore: l'ho scelta perché in scene aperte come in partita l'origine coincide con l'eroe (rapporto 732) e sul banco di prima le righe non controllate stavano molto oltre. Nessuna voce nuova di gioco trovata.
