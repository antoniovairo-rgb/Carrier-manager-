# RAPPORTO giro 925 — «Il risultato da convocato contro l'avversario vero» (PO-1120)

**Ramo** `sviluppo/giro925-avversario-vero` · **base** `sviluppo/giro919-classifica-salto` 99c18d4 · `GAME_VERSION`/`SAVE_VERSION`
non toccate, nessun campo nuovo nel salvataggio · `docs/governo` non toccato.

## 1. Misura PRIMA (base 99c18d4 = rosso `__CPM_NO_G925`)

Guardiano `classifica-919`, blocco nuovo [925], Lega A (ramo del mondo, giro 633), salto a gennaio dal club madre:

| Giornata da convocato | Avversario vero (calendario) | Avversario del mondo quella settimana |
|---|---|---|
| W10 · 5-1 | FC Zebre (`juve`) | `tor` |
| W11 · 0-4 | FC Scaligero (`ver`) | `sam` |

Col giro 919 il 5-1 e lo 0-4 finivano sulle righe di `tor` e `sam`; le righe di FC Zebre e FC Scaligero non contenevano la partita.
Il blocco [925] col rosso: **6 righe diverse dall'atteso** (FC Zebre, FC Nerazzurri, FC Capitale, FC Sampierdarena, FC Scaligero,
FC Granata), esce 1.

## 2. Cosa cambia (solo src/09)

- `calcWorldStandings`: se la traccia del giro 633 lo chiede (`sett925`), registra anche tutte le partite di ogni settimana. Nessun
  effetto sul risultato della funzione né sulle altre chiamate.
- `legaDopoTrasferimento212`, ramo del mondo: per ogni giornata giocata da convocato la settimana del mondo si **riaccoppia**: le partite
  club–W (W = avversario del mondo) e B–X (B = avversario vero, X = chi B aveva incontrato nel mondo) diventano **club–B col risultato
  vero** e **W–X**, dove W e X tengono i gol che avevano segnato. Così:
  - la riga dell'avversario vero contiene la partita giocata;
  - ogni squadra ha le **stesse partite giocate** di prima, nessun azzeramento (STAB-12);
  - la classifica resta in pari (gol fatti = gol subiti, vittorie = sconfitte).
  - Se W è già B: come il giro 919. Se B quella settimana riposava (lega dispari): riposa W al posto suo (il totale delle partite resta
    lo stesso; si scambiano chi aveva riposato). Se B non è nella lega: come il giro 919.
- Il ramo del motore (giro 310) non cambia: lì `updateStandings` usa già l'avversario del calendario (`opponentId`).

## 3. Misura DOPO

| Controllo | Esito |
|---|---|
| `npm run classifica-919` (verde) | ✅ 24/24 — [925] avversario del mondo diverso da quello vero in 2/2 giornate; ogni riga = lega senza convocazioni − partite del mondo sostituite + partita vera contro l'avversario del calendario (0 righe diverse); stesse partite giocate per tutti; righe cambiate 7 (club + 3 per giornata); classifica in pari (391/391); flusso vero di firma verde |
| `CPM_ROSSO925=1` (rosso `__CPM_NO_G925`) | ❌ atteso, esce 1 (1 ko: 6 righe diverse) |
| `CPM_ROSSO919=1` (rosso `__CPM_NO_G919`) | ❌ atteso, esce 1 (4 ko) |
| `career-invariants` · `career-sim-test` · `tripath-chokepoint-test` | ✅ verdi |
| `offerta-633` · `anteprima-212` | ✅ verdi (8/8 identici) |
| `build-src` + `check-src` | ✅ |
| Trenino su GitHub Actions | parte col push sul ramo se il workflow lo copre; non avviato a mano |

Il guardiano resta `classifica-919` (stessa riga MAPPA `src/05-|src/09-`), col secondo rosso annotato.

## 4. Cosa NON cambia

- Le giornate non giocate da convocato, il ramo del motore, la classifica delle altre leghe, il seme del mondo.
- La Classifica del mondo della lega (tab Classifica prima della firma) resta quella del mondo: il riaccoppiamento vale solo per la
  classifica che il club si porta dietro dopo il salto.

## 5. Scelte prudenti (da confermare)

1. **W–X**: la partita nuova fra avversario del mondo e l'ex avversario di B la costruisco con i gol che ciascuno aveva segnato,
   senza tirare a sorte un risultato nuovo: è deterministica e cambia il meno possibile (i gol fatti di W e X restano uguali; cambiano
   i gol subiti e quindi magari l'esito). L'alternativa (simulare W–X col motore) l'ho scartata: più pesante e meno prevedibile.
2. Le altre giornate del calendario del club continuano ad avere avversari diversi da quelli del mondo (voce aperta del giro 919, scelta
   del giro 633): qui ho corretto solo le giornate giocate da convocato.

## 6. Aperto

- **Voce nuova:** (dal giro 919, ancora vera) nel ramo del mondo le giornate passate **simulate** del calendario del club hanno
  avversari diversi da quelli con cui il mondo ha giocato; lo stesso riaccoppiamento si potrebbe estendere a tutte le giornate passate.
- Il caso «B riposava» (lega dispari) non è esercitato dal guardiano: la Lega A ha un numero pari di squadre. **Non posso confermarlo**
  con una misura.
- Nessuna foto della schermata Classifica dopo la firma: il guardiano legge `player.standings` salvato.
