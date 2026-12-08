# Rapporto giro 747 (PO-897) — sonde che cercano testi vecchi dei tasti

Antonio, in breve: delle 4 sonde indicate dal giro 693, due trovano ancora i loro tasti e non avevano niente da
sistemare. Le rotte vere erano altre: **parata**, **parata-legibility**, la parte D7 di **assist-nome-98** e due
tasti di **c178-graf-schermate2**. Le ho riparate tutte, e ho aggiunto un guardiano statico (`tasti-747`) che
controlla i tasti usati dalle sonde. Il gioco non l'ho toccato.

## Censimento (main bb57546, 7.999.270)
Punto di partenza: `grep -rln "Vivi la Settimana'\|Salta il gala/" tests/visual/*.mjs` (giro 693) → 4 sonde oltre a
retire-announce. Allargato a «Salta il gala» scritto come stringa e a «Continua alla Fine Stagione» (che **nel gioco non
esiste piu'**, `grep` su src/ = 0).

| Sonda | Cosa cerca | Misura su main | Esito |
|---|---|---|---|
| misura-213 | «Vivi la Settimana» | e' solo un'etichetta: il tasto si trova col selettore `[data-cpm="avanza23"]`; misurato tel: riscontro 22 ms, effetto 122 ms, testo «⚡ Vivi la Settimana» | sana, nessuna modifica |
| tocco-213 | «Vivi la Settimana» | stesse etichette di misura-213 (la lancia lei) | sana; la corsa intera **non l'ho girata** (lunga): giudicata da misura-213 |
| c178-graf-schermate2 | «Vivi la Settimana» | salvataggio a W.11, il tasto c'e' e si clicca (tel e tablet) | quel testo e' sano; **mancavano altri due tasti**: «Contratto:» (scheda Club) e «Salva ·» |
| assist-nome-98 | «Vivi la Settimana» (D7, W.39) | il testo c'e', ma la D7 era cieca: `verde B: «Chiudi la stagione» non raggiunto` + `fine stagione non raggiunta`, e `rosso D7: il difetto non si vede` | rotta (non per il testo: vedi sotto) |
| parata-test | «Salta il gala», «Continua alla Fine Stagione» | ❌ exit 2, 3 guasti: parata mai aperta. Tasti a schermo: «Salta il galà», «Vai al bilancio della stagione →» | rotta, come retire-announce |
| parata-legibility-test | gli stessi + un pezzo di codice preso da src | crash `SyntaxError: Unexpected token 'catch'` al primo controllo | rotta due volte |

parata e parata-legibility **non avevano una riga nella MAPPA**: nessun treno le girava, per questo nessuno l'aveva visto.

## Cause misurate e cosa cambia
1. **parata-test** — il gala si salta con «Salta il galà» (accento, giro 551) e dopo c'e' «Vai al bilancio della stagione →».
   Traversata rifatta coi testi di oggi; si ferma appena «LA PARATA» e' a schermo. Il braccio (B, non campione) ora
   pretende di arrivare a «Inizia Stagione», altrimenti «sonda cieca» (prima passava a vuoto). Rosso dello strumento
   `CPM_NO_G747=1` = testi vecchi.
2. **parata-legibility-test** — stessa traversata. In piu' la parte (1) prendeva il codice della scritta sul pullman cercando
   `try{const cv=document.createElement('canvas');cv.width=`: dal giro 470 la stessa apertura compare prima (`_img470`, teste),
   la fetta era sbagliata. Ancora resa unica (`cv.width=1024;cv.height=192;`). Rosso `CPM_NO_G747=1` = ancora e testi vecchi.
3. **assist-nome-98 (D7)** — il salvataggio di prova ha il contratto in scadenza: il gioco di oggi mette davanti «ULTIMO
   RICHIAMO» del presidente e «Prima rispondi al rinnovo», e «Chiudi la stagione» non compare. La D7 giudica la
   retrocessione, non il rinnovo: nel salvataggio della D7 contratto lungo (scadenza stagione 6). Rosso `CPM_NO_G747=1`.
4. **c178-graf-schermate2** — «Salva · ora» e' diventato un'icona con aria-label «Salva carriera»: `premi` (in
   `c178-graf-lib.mjs`) ora guarda anche l'aria-label e la voce cerca `^Salva carriera`. La riga «Contratto:» della scheda Club
   non esiste piu' (giro 337: il contratto vive in Agente): voce tolta, resta quella del Profilo.
5. **Guardiano nuovo `npm run tasti-747`** (statico, < 1 s): (a) i 7 tasti delle traversate riparate esistono in src/;
   (b) censimento di tutti i `getByText('…')` letterali delle sonde: 516 trovati, 0 con testo assente dal gioco.
   Rosso `CPM_NO_G747=1` (aggiunge «Continua alla Fine Stagione») → esce 2. Limite dichiarato: un testo che esiste ancora
   ma su un'altra schermata (il caso «Avvia Stagione»/«Vivi la Settimana» a W.1) non lo vede; lo vede solo la sonda vera.
6. **MAPPA** (`ci-runner.mjs`, riga `src/16-`): `tasti-747` e `parata`. package.json: script `tasti-747`.

## Cosa NON cambia
Nessun file del gioco (src/, HTML), nessun GAME_VERSION, niente docs/governo, nessuna soglia. parata-legibility **non**
entra nella MAPPA: oggi e' rossa (sotto) e porterebbe un rosso nuovo nel treno.

## Controlli
- `npm run parata` → ✅ PASS (campione: parata aperta, 8 uomini sul tetto, chiusa e resoconto; non campione: assente, in fondo).
  `CPM_NO_G747=1` → ❌ exit 2, 3 guasti (come su main).
- `npm run parata-legibility` → parte (1) verde (4 scritte, contrasto 13,1-18,3:1, nessun bordo toccato); parte (2) **rossa**:
  luminosita' 59,7 · 59,3 · 60,0 su tre passate contro soglia 64 (quasi neri 6,1-6,9%, soglia 12%: verde).
  `CPM_NO_G747=1` → crash come su main.
- `assist-nome-98`, parte B: verde ✅ (D7 fine stagione raggiunta, nessuna retrocessione, D8 ok); rosso ✅ (D7 retro true,
  «Retrocesse» true, D8 listed). `CPM_NO_G747=1` → verde B rosso «Chiudi la stagione non raggiunto», come su main.
  Parte A non toccata: dalla corsa intera su main (37 min) verde A ok (D1 16/16 nome coerente 100%, D3 0, D4 0), **rosso D4
  «il difetto non si vede (4 seguiti)»** — non e' un testo vecchio, resta aperto.
- `c178-graf-schermate2` (tel) → mancanti da 3 a 1 (`fin-nazionale-torneo → "no-em"`: e' un hook, non un tasto; non toccato).
- `npm run tasti-747` → ✅ verde + rosso. `npm run mappa-unica` → ✅.
- `npm run trenino-317`: prima del commit 3 rossi — due uguali su main (storia di lavoro/201 assente nel clone, braccio 697),
  il terzo («D … riga di src/16») perche' la prova legge la MAPPA del commit e non quella sul disco. **Dopo il commit:
  restano solo i 2 rossi uguali a main** (stessi testi con o senza le mie modifiche).
- Guardiani carriera e catena completa: **non girati**, il gioco non e' toccato.

## Note
- Ramo: `claude/project-thread-rsrjep` (quello che questa sessione puo' spingere), non `sviluppo/giro747-…`.
- Ho fermato la mia corsa di c178 (era a meta' e mi bastavano telefono e tablet) con `pkill -x -f` sul nome esatto del suo
  processo: il mandato vieta `pkill -f`, lo dichiaro.

## Voci nuove
- Voce nuova: la parata del titolo misura luminosita' 59,7/255 contro la soglia 64 di parata-legibility (la scena di cui il PO
  si lamentava misurava 52,5, il «dopo» del fix 76,9). Da guardare dal PO: scena ridisegnata dopo il guardiano (7.999.123, giro 705)
  o banco senza corpi (`__CPM_GLB=false`). Finche' non si decide resta fuori dalla MAPPA.
- Voce nuova: assist-nome-98, il braccio rosso D4 (`__CPM_NO_G98D4`) non riproduce piu' il difetto (4 seguiti, nessuno con
  giocata d'assist): e' l'ultimo rosso della sonda dopo questo giro (in `ROSSI-DICHIARATI` dal 22/11). La D7 ora e' verde.
