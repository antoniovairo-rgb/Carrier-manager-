# Giro 724 · PO-960 — «Da campioni in carica» solo per i trofei del club

Ramo `sviluppo/giro724-campioni-in-carica`, creato dal ramo del giro 721 (`sviluppo/giro721-trofei-prestito`, a1bd6e5),
che non è ancora su main. GAME_VERSION e docs/governo non toccati.

## Cosa ho misurato (prima)

Salvataggio `save-c177-s5w20` (stagione 5, FC Frankfurt, nessun trofeo di club). Aggiunto un trofeo vinto SOLO con la
Nazionale nella stagione prima, nelle due forme che il gioco scrive davvero (src/18): Europeo/Mondiale `{isNational, type:"int"}`
e Coppa delle Nazioni `{isNational}` senza `type`. Frase d'apertura del presidente chiesta per 300 nomi.

| caso | prima (codice del giro 721) | dopo |
|---|---|---|
| Europeo vinto con la Nazionale | **2 frasi da campione su 8** («Da campioni in carica…», «Difendere il titolo…») | 0 su 6 |
| Coppa delle Nazioni vinta | **2 su 8** | 0 su 6 |
| controllo: campionato vinto col club attuale | 2 su 8 | 2 su 8 |

Causa: `getPresidentOpeningQuote` (src/03) contava come «campioni» ogni trofeo con `isNational`.

## Cosa cambia

- src/03 `getPresidentOpeningQuote`: un trofeo della Nazionale (`isNational` o `type:"int"`) non conta più; conta solo un trofeo
  di club vinto col club di adesso (regola del giro 721). Rosso `__CPM_NO_G724` = com'era dopo il giro 721.

## Cosa NON cambia

- Bacheca, storico, record, albo: identici. Le altre frasi del presidente: identiche. Nessun campo nuovo nel salvataggio.

## Controlli

- `npm run presidente-724` (nuovo): verde (0 frasi da campione con le due forme, controllo 2 su 8 quindi non cieco) · rosso
  `__CPM_NO_G724`: 2 frasi su 8 con entrambe le forme. Riga nella MAPPA (src/03).
- `npm run trofei-721`: verde + rosso. `npm run mappa-unica`: verde (e rosso con la mappa vecchia).
- `npm run test:logic` (51 pass), `npm run save-compat` (15 pass), `npm run career-critical`: verdi.
- Non girati qui: gate 14/14 e guardiani di partita (non ho toccato motore né partita); li giudica il trenino al push.

## Resta aperto

- Niente. Il ramo dipende dal giro 721: va unito dopo (o insieme a) quello.
