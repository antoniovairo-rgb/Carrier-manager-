# Giro 536 — i rossi della 197 riportati su main (PO-516)

Base: `main` @ 45b2943 (7.999.233). Ramo: `sviluppo/giro536-rossi-197`. GAME_VERSION, `docs/governo` e ROSSI-DICHIARATI non toccati.
Origine: giro 386 (ramo `sviluppo/giro386-rossi-197`, commit 8f3ead8 + rapporto ed1cc3e), mai salito su main. Il ramo vecchio
**non e' stato unito**: ho misurato su main e riportato solo cio' che serve ancora.

## 1. Misura su main, prima di toccare

| guardiano | su main 7.999.233 | serve il rimedio del 386? |
|---|---|---|
| finale-202 | ❌ «ancora della simulazione non trovata» (esce alla prima riga, non misura niente: **cieco**) | si' |
| rassegna-200, braccio A | ❌ scheda 2 «Voto e giocate» a **1,35** schermi su 375×667 (tetto 1,3) | si' |
| stadi-071 | ✅ verde (riferimenti e stadi nuovi a mediana di 40 fotogrammi, rosso `__CPM_NO_STADI246` visto) | **no**: lo ha gia' riparato il giro 406 con la mediana di 40 campioni; la lettura a picco del 386 non serve e non l'ho portata |

`finale-202.mjs` e `rassegna-200.mjs` su main sono identici alla base del giro 386; il blocco «Le connessioni» di
`src/15-live-match.jsx` pure (spostato di 143 righe). Le ancore del 386 (`forza:{home:_fH157,away:_fA157},` e
`lato:'home',gol347:true`) esistono su main una volta sola.

## 2. Cosa cambia

- `tests/visual/finale-202.mjs` — come il giro 386: ancora nuova delle forze (giro 157), leva misurata nel contesto della partita
  vissuta (`gol347:false`, il fattore del giro 347 vale solo per la simulazione rapida), «non giudicato» se l'ancora sparisce,
  braccio rosso `CPM_ROSSO=1` / `CPM_NO_G386=1`.
- `src/15-live-match.jsx` (+ `CARRIER-MANAGER-AV.html` ricomposto, `check-src` allineato) — nella rassegna di fine partita, quando ci
  sono **entrambe** le connessioni («Assist serviti a» e «Gol su assist di») le due righe stanno affiancate in due colonne; l'icona
  passa sulla riga dei nomi. Con una sola connessione tutto com'era. Rosso `__CPM_NO_G386` = impilate.
- `tests/visual/rassegna-200.mjs` — braccio rosso del giro `CPM_NO_G386=1` (solo il braccio A).

## 3. Cosa NON cambia

stadi-071 (gia' verde su main), motore, partita, carriera, salvataggi, testi della rassegna (stesso contenuto, stesso ordine).
Nessuna riga nuova nella MAPPA: finale-202 e rassegna-200 stanno gia' nella riga di `src/15-`.

## 4. Esiti (banco di questo giro)

| controllo | esito |
|---|---|
| finale-202 verde | ✅ senza leva gf 1,40 · ga 1,35 → con leva gf 1,05 · ga 1,733 (+28%, soglia +12%) |
| finale-202 rosso `CPM_NO_G386=1` | ✅ bocciato (bracci identici 1,40/1,35) |
| rassegna-200 A (soli highlight) | ✅ 10/10 · schede 1,09 / **1,27** / 1,02 / 1,10 · contenuto 105/105 righe · zero errori |
| rassegna-200 rosso del giro `CPM_NO_G386=1` | ✅ bocciato (scheda 2 di nuovo 1,35) |
| rassegna-200 rosso `__CPM_NO_G200` | ✅ bocciato |
| rassegna-200 B (partita intera a velocita' 2) | ❌ sfora il tetto di parete di 420 s (1–1 al momento del taglio) — **identico su main senza la mia modifica** e identico a quanto dichiarato dal giro 386: la partita intera sul banco va troppo lenta. B guarda la rassegna dopo una partita intera e non dipende dalle connessioni; il verdetto lo da' il treno. Verdetto complessivo sul banco quindi 11/14 |
| rassegna-200 C (Simula dal prompt) | ✅ |
| stadi-071 (main, non toccato) | ✅ verde, rosso visto |
| mappa-unica | ✅ verde col verde, rosso con la mappa vecchia |
| test:logic · save-compat · design-system · griglia-mobile · career-critical | ✅ tutti verdi (catena grafica, la modifica al gioco e' solo impaginazione) |

Foto: non allegate. Le foto che rassegna-200 scrive in `docs/sviluppo/giro200/` sono state riportate com'erano (due bracci in
parallelo le sovrascrivono, non si puo' dire quale braccio ha scritto l'ultima).

## 5. Cosa resta aperto

- **rassegna-200 B** lento sul banco (gia' D3 del giro 386): portare il tetto di B sul tempo di scena invece che sulla parete tocca
  `lib/partita-166.mjs`, usato da molti guardiani → giro dedicato. Non posso confermare dal banco che B passi: lo dira' il treno.
- `ROSSI-DICHIARATI.json` cita ancora finale-202 e rassegna-200: toglierli e' compito della madre dopo il treno.
- D1 del giro 386 (finale-202 protegge la leva `fin202`, che vive solo col rosso `__CPM_NO_BRAIN137`) resta valida e non decisa.
