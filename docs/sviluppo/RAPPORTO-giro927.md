# RAPPORTO giro 927 — «Dopo il salto a gennaio, tutte le giornate contro l'avversario del calendario» (PO-1123)

**Ramo** `sviluppo/giro927-calendario-salto` · **base** `sviluppo/giro925-avversario-vero` 87be74b · `GAME_VERSION`/`SAVE_VERSION`
non toccate, nessun campo nuovo nel salvataggio · `docs/governo` non toccato.

## 1. Misura PRIMA (base 87be74b = rosso `__CPM_NO_G927`)

Guardiano `classifica-919`, salto dal club madre (FC Rossoneri) dopo due giornate da convocato:

| Lega | Giornate passate | Avversario del mondo diverso da quello del calendario | Righe diverse dall'atteso |
|---|---|---|---|
| Lega A (18, pari), settimana 20 | 17 | 17 (15 non giocate da convocato) | 12 righe (FC Zebre, FC Nerazzurri, FC Capitale, …) |
| Lega A a 17 (dispari, un club spostato in Lega B con `leagueOverrides`) | 17 | — | il ramo del mondo NON parte (il club nel mondo aveva riposato): ramo del motore, totale giocate 289 contro 272 del mondo |

Col giro 925 solo le 2 giornate da convocato stavano sulla riga dell'avversario vero; nelle altre 15 la classifica conteneva la partita
contro un altro avversario (quello del mondo). In lega dispari, appena il club aveva riposato in una settimana del mondo, si cadeva nel
ramo del motore (classifica rifatta, diversa dalla Classifica della lega).

## 2. Cosa cambia (solo src/09, `legaDopoTrasferimento212`, ramo del mondo)

- **Ogni giornata passata** si riaccoppia con lo schema del 925: club–W e B–X diventano **club–B** (risultato da convocato, altrimenti i
  gol del club nel mondo, cioe' quello che il calendario gia' mostrava) e **W–X** (W tiene i gol segnati al club, X quelli segnati a B).
  La classifica si ricostruisce da zero partita per partita (in pari per costruzione; STAB-12: si riconcilia, non si azzera).
- **Lega dispari**: se B riposava → riposa W (come il 925); se il **club** riposava (nuovo) → club–B col risultato del motore della
  giornata (giro 310, avversario del calendario) e riposa X. Cosi' il ramo del mondo vale anche quando il club nel mondo ha riposato.
- Riga del club = calendario (in lega pari la riga del club e' identica a prima: stessi suoi gol).
- Testimone `window.__CPM_G927` `{giornate, diverse, riposoB, riposoClub, convocato}`. Rosso `__CPM_NO_G927` (anche `__CPM_NO_G925`) = giro 925.
- Il ramo del motore (giro 310) non cambia.

## 3. Misura DOPO

| Controllo | Esito |
|---|---|
| `classifica-919` (verde) | ✅ 32/32. Pari: 17/17 giornate riaccoppiate, 0 righe diverse, calendario = classifica 17/17, giocate 306/306 e ogni squadra come il mondo. **Dispari** (17 squadre, settimana 32, 28 giornate): 27 riaccoppiate, B riposava 1, club riposava 1, 0 righe diverse, calendario 28/28, giocate 448/448 (mondo 448), club 28/28, ogni squadra come il mondo salvo i 4 riposi scambiati; scarto max-min giocate 3 = mondo 3 |
| `CPM_ROSSO927=1` | ❌ atteso, 6 ko, esce 1 |
| `CPM_ROSSO925=1` | ❌ atteso, 6 ko, esce 1 |
| `CPM_ROSSO919=1` | ❌ atteso, 8 ko, esce 1 |
| `career-invariants` · `career-sim-test` · `tripath-chokepoint-test` | ✅ verdi |
| `offerta-633` · `anteprima-212` | ✅ verdi (8/8 identici) |
| `build-src` + `check-src` | ✅ |
| Sonda su 14 leghe × settimane 10/20/30 | ramo del mondo sempre, classifica in pari, giocate = mondo; con leghe a 17 e 19 (override) scarto delle giocate uguale a quello del mondo ±1 |

Il guardiano resta `classifica-919` (stessa riga MAPPA `src/05-|src/09-`). Trenino: parte col push del ramo se il workflow lo copre; non
avviato a mano.

## 4. Partite giocate «pari»

- Lega pari: ogni squadra ha esattamente le partite giocate del mondo.
- Lega dispari: il mondo stesso non e' in pari (riposi a sorteggio: a fine stagione 29-32 giocate). Qui il totale resta quello del mondo,
  il club ha tutte le giornate del calendario e solo le due squadre di un riposo scambiato cambiano di ±1 (misurato: 4 su 17 alla settimana 32).
  Nel gioco attuale tutte le 14 leghe sono da 18: una lega dispari nasce solo da `leagueOverrides`.

## 5. Scelta prudente e dubbio da decidere (misurato)

**La classifica dopo il salto non e' piu' la Classifica del mondo della lega per gli ALTRI club.** Sonda su 252 salti (14 leghe × 6 club
× 3 settimane): punti del club sempre uguali al mondo, ma il **84% delle righe** degli altri club cambia gol/punti e la **posizione del
club** e' diversa dalla Classifica del mondo nel **55%** dei casi (es. Lega A W20: FC Nerazzurri 1º dopo la firma, 2º nella Classifica).
L'anteprima dell'offerta usa la stessa funzione, quindi anteprima = dopo la firma; ma la tab Classifica di quella lega (prima della
firma) dice altro. E' lo stesso conflitto del giro 633 («Qualcuno mente!») visto dall'altro lato. Opzioni:
1. **(consigliata) Tenere il riallineamento e fare coincidere la Classifica della lega di destinazione**: quando la tab Classifica mostra
   la lega di un'offerta aperta, usare la classifica riallineata per quel club (lavoro a parte).
2. Riallineare il **calendario** invece della classifica: le giornate passate del club mostrano gli avversari del mondo (classifica =
   mondo, ma andata/ritorno non piu' speculari).
3. Tornare al 925 (solo le giornate da convocato).

**Voce nuova:** coerenza fra la classifica dopo il salto (riallineata, giro 927) e la tab Classifica del mondo della lega di destinazione:
oggi la posizione del club differisce nel 55% dei salti misurati.
**Voce nuova:** nel mondo delle leghe dispari i riposi sono a sorteggio (scarto delle giocate fino a 3-4 fra le squadre a fine stagione).

## 6. Non fatto

- Nessuna foto della schermata Classifica: il guardiano legge `player.standings` e la funzione vera.
- Gate visivo e catena completa non girati (tocco solo carriera, src/09): girano col trenino.
