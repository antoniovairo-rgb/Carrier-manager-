# Giro 793 — la Nazionale si gioca dal vivo anche nei turni a eliminazione (PO-1029)

Solo controlli: nessuna modifica a `CARRIER-MANAGER-AV.html` né a `src/`. Modello: Sonnet 5.5.

## Cosa c'è
`tests/visual/nazionale-ko-793.mjs` (`npm run nazionale-ko-793`, rosso `nazionale-ko-793:rosso`). Salvataggio sintetico già al KO,
stagione 4, settimana 39 (estate), campionato tutto giocato. Tre bracci, gara giocata in autoplay come nel 768:
- **K** Mondiale, Quarti vs Germania: `koResults` +1 (phase quarti, punteggio = tabellone); vinta → Semifinale con nuovo avversario, persa → eliminato.
- **F** Mondiale, Finale: `koResults` 4, `champion` = vittoria (anche ai rigori), torneo chiuso, memoria del mondo scritta.
- **N** Coppa delle Nazioni, FINALE (4ª gara, `isFinal`): `matches` 4 col punteggio del tabellone, coda chiusa.
In tutti: `step()` risponde `blocked:…` (nessuna simulazione), la pre-partita **non offre «Simula»**, fischio finale raggiunto, settimana resta 39, nessuna gara di club giocata o aggiunta, ritorno alla Home, zero errori di pagina. `CPM_ARMS=K|F|N|KFN` sceglie i bracci.

## Misure (banco, un braccio per volta)
- Verde: K 1-0 → semifinale vs Messico; F 3-3 ai rigori → campione, torneo chiuso, memoria scritta; N 1-0, coda chiusa. Errori pagina 0.
- Rosso (`__CPM_NO_G707B`, rimette «Simula la partita» in pre-partita): K e N cadono (`simula`=1). F non rigirato in rosso: cade per la stessa condizione, non misurato.
- Tempo: la finale dura ~4-5 min (rigori + cerimonia), K/N ~2-3 min. La corsa intera dei tre bracci sfora i 10 min di una chiamata: da girare al trenino.

## Non fatto / da dire
- La sonda non è nella riga della MAPPA di `ci-runner.mjs` (come il 768 non risulta nominato lì): finché nessuno gliela dà, vale la regola «guardiano senza riga». Non ho toccato ci-runner.
- Non girata la catena completa né il treno: è un controllo nuovo, nessun file di gioco toccato.

Voce nuova: dare al 768 e al 793 una riga nella MAPPA (src/18) così girano nel trenino.
