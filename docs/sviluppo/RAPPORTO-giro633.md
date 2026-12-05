# Rapporto giro 633 — PO-806 «Qualcuno mente!» (situazione del club nell'offerta)

**Segnalazione (PO 05/12, due foto):** offerta di prestito di LGI (Liga Belga). Il riquadro «La situazione del club» diceva
1ª su 18, 38 punti, 19 giocate, 12-2-5, +18; la Classifica della Liga Belga nella stessa partita diceva LGI 10ª, 29 punti,
22 giocate, 8-5-9, +2.

## Causa misurata
Due motori diversi per la stessa lega:
1. **Il riquadro** (e la firma, PO-212) usano `legaDopoTrasferimento212` (src/09), che **rigiocava da capo** la lega del club
   nuovo con un calendario proprio e `simulateMatch`/`updateStandings`.
2. **La Classifica** delle altre leghe usa `calcWorldStandings` (src/09), un'altra simulazione, che in piu' giocava **una giornata
   ogni settimana, compresa quella in corso**: alla settimana 22 diceva 22 giocate mentre il calendario vero (soste dopo le
   giornate di indice `_CAL_BREAKS`) ne ha passate 19 — lo stesso 19 del riquadro e della lega dell'eroe.

Riprodotto con `misura-offerta-vera.mjs` sul salvataggio S12 portato alla settimana 22 (FC Zebre, Lega A, offerta a un eroe di
un'altra lega):

| | riquadro | Classifica della lega | dopo la firma |
|---|---|---|---|
| prima (main) | 6ª · 35 pt · 19 g | **1ª · 47 pt · 22 g** | 6ª · 35 pt |
| dopo | 2ª · 38 pt · 19 g | 2ª · 38 pt · 19 g | 2ª · 38 pt |

Alla settimana 38 (prima): riquadro 2ª/69 pt/33 g, Classifica 1ª/75 pt/34 g.

## Cosa cambia
- `calcWorldStandings` gioca col **ritmo del calendario**: giornate di lega con settimana < settimana corrente
  (`giornatePassate633`); oltre la 38 tutte. Le giornate giocate sono le stesse di prima (stesso seme per giornata): la
  classifica alla settimana *w* e' quella che prima si vedeva qualche settimana prima, mai una diversa.
- `legaDopoTrasferimento212`: se la lega del club nuovo e' **un'altra** e il club ci sta davvero (stesso insieme di club),
  la classifica e' quella del mondo, e le giornate passate del calendario del club portano i **suoi** gol giornata per giornata
  (somma = la sua riga). Anteprima e firma passano entrambe da qui: riquadro = Classifica = dopo la firma.
- I tre chiamanti di fine stagione (promozioni/retrocessioni in src/18, albo in src/17) passano 39 invece di 38 («tutte le
  giornate»): stesso risultato di prima.
- Rosso `__CPM_NO_G633` = tutto come prima.

## Cosa NON cambia
- La classifica della lega dell'eroe e il trasferimento nella **stessa** lega (residuo PO-661, giro 447) non sono toccati.
- Nel calendario del club nuovo gli **avversari** delle giornate passate restano quelli del calendario: il mondo accoppia le
  squadre in altro modo, quindi il risultato «contro X» non coincide con la partita che X ha giocato quella giornata. Punti,
  gol e V-N-P del club sono giusti. Non ho misurato se si nota: dichiarato.
- Nessun campo nuovo nel salvataggio, nessun bump SAVE, GAME_VERSION non toccata (rilascio automatico).

## Effetto visibile
- Riquadro dell'offerta = Classifica di quella lega = classifica dopo la firma.
- La Classifica delle **altre** leghe mostra le stesse giocate del calendario (19 alla settimana 22, non 22).

## Controlli
- `npm run offerta-633` (nuovo): verde riquadro 2ª/38/19 = Classifica 2ª/38/19 = firma 2ª/38 · rosso riquadro 6ª/35/19 contro
  Classifica 1ª/47/22 ✅
- `anteprima-212` ✅ (il suo rosso ora spegne anche il 633: senza, firma e mondo coincidono e il difetto di allora non si vede)
- `classifica-259` ✅ · `career-critical` ✅ · `save-compat` 15/0 ✅ · `test:logic` ✅ · `mappa-unica` ✅
- Non girati: catena carriera completa (`ci-runner notte`), `career-invariants`, `career-sim-test`, gate 14/14 — li fa il treno.

## Foto
Cartella di progetto `giro633/prima-dopo-situazione-club.png` (prima/dopo del riquadro, stessa partita, settimana 22).

## Voce nuova
Nessuna.
