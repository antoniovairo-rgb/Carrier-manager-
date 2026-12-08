# Rapporto — partita chiave a verdetto già scritto

**Voce nuova:** «Ho già vinto il titolo, sono partite non chiave!» (Antonio, 08/12 19:42, con foto: Lega A, St. 5, Sett. 37/38, 1° posto,
titolo già matematico; la Home diceva «⚽ Partita chiave · 🏆 Corsa al titolo — ultime giornate» e la convocazione «Contro FC Sassolese si
decide molto: il mister conta su di te dal primo minuto»). Numero di giro e PO: li assegna il treno.

## Causa (misurata)
Due regole guardavano la posizione in classifica, mai se il verdetto era già deciso:
- `calcMatchWeight` (src/08): corsa al titolo +3 (W28+, prime 4, ≤9 punti dalla vetta) e finale di stagione +3 (W37+) → peso 7 →
  `calcCoachDecision` sceglie «Contro X si decide molto…», e il pre-partita la tratta da big match.
- `decisiva185` (src/08, usata da `posta165`): nelle ultime 3 giornate «🏆 Corsa al titolo — ultime giornate» senza guardare i punti;
  e `posta165` ricade comunque su «🏁 Finale di stagione» e su «Scontro al vertice / Sfida alla capolista».

Banco (braccio rosso, capolista +20 a W37 con 2 gare): il tasto «Vai al prossimo momento» si ferma per «partita chiave · 🏆 Corsa al
titolo — ultime giornate», peso 7, convocazione «Contro FC Sussex si decide molto». Stessa cosa per la retrocessione già certa
(«🆘 Lotta salvezza — ultime giornate», peso 6) e per la salvezza già certa da terzultimi-sopra.

## Correzione (solo src/08)
`verdettoDeciso(p, classifica, settimana)`: con R gare di lega non giocate (dal calendario, questa compresa) e 3R punti in palio:
titolo vinto · titolo perso · salvezza certa (almeno 3 squadre non possono più raggiungerti) · retrocessione certa (almeno n-3 squadre
già oltre il tuo massimo). Un verdetto scritto toglie il suo peso e la sua etichetta; a titolo vinto o retrocessione certa sparisce anche
il «finale di stagione» e la sfida al vertice. Restano invariati derby, ex club, rivale, coppe, Nazionale, traguardi personali.
Rosso `__CPM_NO_GVERD` = regole di prima.

## Guardiano
`npm run verdetto-deciso` (tests/visual/verdetto-deciso.mjs, ~1 min). Verde 11/11; rosso (`CPM_ROSSOVERD=1`) 7 ko, esce 1.
Casi: titolo vinto (anche contro una delle prime tre), retrocessione certa, titolo perso, salvezza certa; NON regressione: titolo aperto
(+1) resta «Corsa al titolo» con peso 7, salvezza aperta resta «Lotta salvezza»; corsa vera del tasto dalla Home (verde: va a fine
stagione simulando le 2 gare; rosso: si ferma sulla partita chiave). Da inserire nella MAPPA (riga di src/08) dal treno.

## Altri guardiani toccati
- `momento-185`: due casi costruiti erano già matematicamente decisi (capolista +20 con 6 gare = 20 > 18; penultima a −20 con 6 gare =
  retrocessione certa) e si aspettavano «si può vincere / si può retrocedere». Portati a +17 / −17 (decidibili ma non decisi): verde
  16/16 parte 1, parte 2 verde; rosso `CPM_ROSSO185=1` parte 1: 14 ko (esce 1). Nessuna soglia abbassata.
- `big-match-684`: partite giocate tutte verdi (scenari A peso 7 e B peso 9 a W37 con titolo aperto restano invariati); la corsa intera e' lunga e la chiude il trenino.

## Non girato qui
Catena completa (gate, save-compat, career-critical…): al trenino su GitHub Actions.

Foto: `prima-dopo-titolo-vinto.png` (cartella di progetto giro-verdetto).
