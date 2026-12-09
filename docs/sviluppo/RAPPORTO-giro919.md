# RAPPORTO giro 919 — «Classifica allineata dopo il salto di gennaio» (PO-1115)

**Ramo** `sviluppo/giro919-classifica-salto` · **base** `sviluppo/giro912-esordio-prima-squadra` 3757248 · `GAME_VERSION` e
`SAVE_VERSION` non toccate, nessun campo nuovo nel salvataggio · `docs/governo` non toccato.

Fonte: voce aperta del giro 912 («la classifica della prima squadra dopo un salto a gennaio non usa i risultati veri delle partite
giocate da convocato»), PO-1115 assegnato dalla madre.

## 1. Misura PRIMA (base 3757248, braccio rosso `__CPM_NO_G919`)

Guardiano `classifica-919` sul gioco vero:

| Caso | Giocata da convocato | Dopo il salto il calendario diceva |
|---|---|---|
| Funzione pura, lega del mondo (Lega A, ramo del giro 633) | W10 FC Rossoneri 5-1 FC Zebre · W11 0-4 FC Scaligero | **3-1** · **7-1** |
| Funzione pura, ramo del motore (giro 310) | stesse | **1-1** · **1-2** |
| Flusso vero: offerta di gennaio (promozione) firmata con `acceptTransfer` | W10 6-2 | **3-1** nel calendario salvato, e la riga in classifica contava il 3-1 |

Causa: `legaDopoTrasferimento212` (src/09) costruisce le giornate passate del club madre dal mondo (`calcWorldStandings`) o dal
motore (`simulateMatch`) e non legge `p.ps153.partite`, dove il giro 912 scrive le partite dei grandi. Dalla Primavera la lega del
club madre è sempre un'altra, quindi in gioco passa dal ramo del mondo.

## 2. Cosa cambia (solo src/09)

| Dove | Cosa |
|---|---|
| `partiteConvocato919(p,club,cal,wk)` nuova, pura | le partite di `p.ps153` della stagione, se l'eroe è ancora in Primavera di quel club, la settimana è passata e nel calendario della prima squadra quella giornata è proprio quella partita (settimana, giornata, avversario). Rosso `__CPM_NO_G919` = nessuna. |
| `legaDopoTrasferimento212`, ramo del mondo (633) | per ogni giornata giocata da convocato si toglie il risultato del mondo e si mette quello vero, sulla riga del club **e** su quella dell'avversario che il mondo aveva quella giornata: la classifica resta in pari e ogni squadra ha le stesse partite giocate di prima (STAB-12: si riconcilia, niente azzeramento). |
| `legaDopoTrasferimento212`, ramo del motore (310) | la giornata giocata sostituisce il risultato simulato prima che la classifica si costruisca. |

Anteprima dell'offerta e firma passano entrambe da questa funzione (PO-212): restano uguali fra loro.

## 3. Misura DOPO

| Controllo | Esito |
|---|---|
| `npm run classifica-919` (verde) | ✅ 21/21 — mondo: 5-1 e 0-4 nel calendario, riga = somma del calendario (17/10/3/4/29/17/33), classifica in pari, altre giornate invariate, 3 righe cambiate (club + i due avversari del mondo) · motore: idem · partite di un'altra stagione, di settimane non passate o salto in un altro club: nulla cambia · deterministica, non modifica il salvataggio · flusso vero: dopo la firma la W10 dice 6-2 e la riga torna col calendario |
| `CPM_ROSSO919=1 npm run classifica-919` (rosso `__CPM_NO_G919`) | ❌ atteso, esce 1 (3 ko: i risultati di prima) |
| `career-invariants` · `career-sim-test` · `tripath-chokepoint-test` | ✅ verdi |
| `save-compat` | ✅ 15/15 |
| `salto-323` · `esordio-912` · `anteprima-212` · `offerta-633` | ✅ 23/23 · 35/35 · 8/8 · verde |
| `build-src` + `check-src` · `mappa-unica` | ✅ |
| Trenino su GitHub Actions | vedi messaggio del giro |

Guardiano nella riga MAPPA di `src/05-|src/09-` in `ci-runner.mjs`.

## 4. Cosa NON cambia

- Le giornate non giocate da convocato, il seme e la memoria del giro 310, la classifica del mondo delle altre leghe.
- Il salto in un club diverso dal club madre (offerta esterna): lì le partite dei grandi non c'entrano.
- La regola del giro 447 (stessa lega): dalla Primavera non scatta mai.

## 5. Scelte prudenti (da confermare)

1. **Ramo del mondo, avversario:** il mondo accoppia le squadre a sorteggio per settimana, il calendario del club ne ha un altro
   (scelta del giro 633: «gli avversari del calendario restano quelli del calendario»). Il risultato vero l'ho messo sulla riga
   dell'avversario **del mondo** di quella giornata, non su quella dell'avversario contro cui hai giocato: è l'unico modo per lasciare
   tutte le squadre con le stesse partite giocate. Quindi la riga di FC Zebre non contiene il 5-1; quella del club sì, ed è la cosa
   che vedi.
2. **Ramo del motore:** cambiare il risultato del club cambia l'ordine della classifica, e `updateStandings` rimescola gli
   accoppiamenti degli altri su quell'ordine: lì anche altre righe cambiano (misurato 18 su 18), come in una giornata giocata
   davvero. Dalla Primavera questo ramo non si usa (la Lega A è nel mondo); il guardiano lo dichiara senza giudicarlo.
3. Contano anche le partite dei grandi **simulate** (Simula/Avanza nella settimana della chiamata): sono il risultato che il diario e
   il registro hanno già raccontato.

## 6. Aperto

- **Voce nuova:** nel ramo del mondo (giro 633) le giornate passate del calendario del club hanno avversari diversi da quelli con cui
  il mondo ha giocato: la riga dell'avversario nominato in calendario non contiene quella partita. Vale per ogni salto in un'altra
  lega, non solo per l'esordio.
- Non ho controllato a schermo la tabella dopo la firma con una foto: il guardiano legge calendario e classifica salvati.
  Che la schermata Classifica mostri esattamente quei numeri **non posso confermarlo** con una foto, ma legge `player.standings`.
