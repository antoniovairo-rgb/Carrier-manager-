# Giro 527 · PO-704 — «CAMPIONI!» doppio nella banda del trofeo

Ramo `sviluppo/giro527-titolo-doppio` da main (e2317c5). Catena: grafica (+ un ritocco di dati della cerimonia, vedi sotto).

## Causa misurata
La banda della festa (rassegna di fine partita, `data-cpm="festa-v2"`, due forme in src/15, più la testata della premiazione 3D)
scrive il **titolo dal tipo di trofeo** (`league`→«CAMPIONI!», `int`→«TRIONFO!», altro→«TITOLO VINTO!») e il **sottotitolo dal nome
della cerimonia**, senza confrontarli. Quando il nome dice la stessa cosa del titolo la riga si ripete.

Dove nasce un nome uguale al titolo (misurato col braccio rosso del guardiano, comportamento di prima):
- `league` + «CAMPIONI!» → `CAMPIONI! | CAMPIONI!` (è il caso della foto 472: la sonda `misura-202.mjs` forza proprio questo nome);
- `int` + «TRIONFO!» → `TRIONFO! | TRIONFO!`;
- **nel gioco vero**: la finale vinta **ai rigori** (src/15, fine della serie) buttava via il trofeo in palio e scriveva
  `{name:"CAMPIONI!",kind:"euro"}` per coppe europee e Europeo/Mondiale → `TITOLO VINTO! | CAMPIONI!` invece di
  `TRIONFO! | KORWARD CHAMPIONS CUP`.
- Il campionato vinto sul campo NON si ripete nel gioco vero: il nome è la lega (`CAMPIONI! | DEUTSCHE LIGA`).
- Promozione: `TITOLO VINTO! | PROMOZIONE IN …` — non è un doppione, ma la promozione non è un titolo vinto.

## Cosa cambia (solo src/15)
- `testiFesta527(ceremony)`: titolo e sottotitolo da un posto solo; il sottotitolo si toglie quando ripete il titolo
  (confronto su lettere e cifre maiuscole, più «CAMPIONI/TITOLO/TRIONFO/PROMOSSI» da soli); promozione → «PROMOSSI!».
  Usata dalle due forme della banda e dalla testata della premiazione 3D.
- Finale vinta ai rigori: se c'è un trofeo in palio (`titleStakes`) la cerimonia ne prende nome e tipo; senza, resta il ripiego di prima.
- Rosso: `__CPM_NO_G527` (titoli e rigori come prima).

## Cosa NON cambia
Logica di carriera, punteggi, tempi della cerimonia, scena 3D (il nome sul cartellone 3D era già una riga sola),
la cerimonia 2D di riserva (`Riserva2D205`, già una riga), gli avvisi del diario. Nessun GAME_VERSION, nessun docs/governo.

## Prima / dopo (foto della sola banda, 360x640, `docs/collaudo-po/527-*.png`)
| caso | prima | dopo |
|---|---|---|
| campionato «CAMPIONI!» | CAMPIONI! · CAMPIONI! | CAMPIONI! |
| campionato «Deutsche Liga» | CAMPIONI! · DEUTSCHE LIGA | uguale |
| promozione | TITOLO VINTO! · PROMOZIONE IN DEUTSCHE LIGA | PROMOSSI! · PROMOZIONE IN DEUTSCHE LIGA |
| coppa nazionale | TITOLO VINTO! · COPPA NAZIONALE | uguale |
| internazionale «Korward Champions Cup» | TRIONFO! · KORWARD CHAMPIONS CUP | uguale |
| internazionale «TRIONFO!» | TRIONFO! · TRIONFO! | TRIONFO! |
| ripiego rigori «CAMPIONI!» (euro) | TITOLO VINTO! · CAMPIONI! | TITOLO VINTO! |

## Guardiano
`npm run titoli-527` (tests/visual/titoli-527.mjs): partita di prova delle rassegne (scenario 472, seme 7304), poi festa forzata coi 7 casi
sopra, righe lette dal DOM vero. Più un controllo statico sul ramo dei rigori. Riga nella MAPPA su src/15 (`mappa-unica` verde).
- verde: 7/7 ok, uscita 0 (due corse);
- rosso `CPM_BRACCIO=rosso` (arma `__CPM_NO_G527`): 3 problemi (CAMPIONI! ripetuto, TRIONFO! ripetuto, promozione «TITOLO VINTO!»),
  prova del rosso riuscita, uscita 0 (due corse). ~1,5 min per braccio.
- Foto: `CPM_FOTO527=1` fotografa la sola banda (niente nome del giocatore).

## Esiti dei controlli
- design-system ✅ · test:logic ✅ · save-compat ✅ 12/12 · griglia-mobile ✅ (14 schermate x 5 larghezze) · career-critical ✅
- `build-src` + `check-src` ✅ (ricomposto, privacy coerente).
- rigori-296: **non completato**. Ho tolto il tetto della mia chiamata (590 s) dopo 5 bracci, tutti con cerimonia della coppa 17,8-19,0 s
  chiusa dal timer e striscia corretta; i bracci seguenti non li ho visti. Il ramo dei rigori tocca solo il nome della cerimonia quando
  c'è `titleStakes`: nel suo scenario (coppa) il nome resta «Coppa Nazionale», ma non posso confermare il verdetto finale del guardiano:
  lo giudica il trenino (rigori-296 è nella riga di src/15).
- Le foto di `docs/collaudo-grafico/` riscritte da griglia-mobile non sono committate.

## Aperto
- Una finale europea **vinta ai rigori** non l'ho provocata in partita vera (dal banco non c'è un modo diretto, come già detto nel giro 472):
  la correzione è verificata dal controllo statico e dai casi forzati, non da una finale giocata.
- Il cartellone 3D della premiazione (src/12) usa ancora `ceremony.name` maiuscolo: è una riga sola, nessun doppione.
