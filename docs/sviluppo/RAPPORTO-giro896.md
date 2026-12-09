# Giro 896 · PO-799 · statura e peso sulla figurina del mister

**Titolo:** Mostrare statura e peso sulla figurina del mister.
**Richiesta PO (riga 799 di BACKLOG):** «dal giro 622 (voce nuova, facoltativa): statura e peso sulla figurina del mister».

## Causa misurata
La figurina del mister (`Figurina tipo="mister"`) non stampa statura e peso. Il dato sta in `datiFigurina23` (src/01): il ramo
che calcola `cm` e `kg` vale solo per `giocatore` e `avversario`, quindi per il mister `cm` e `kg` restano `null` e la riga
«cm · kg» non compare.

Il corpo del mister in panchina, invece, ha già la sua statura: `staff553` (src/16) la ricava da
`hashStr('statura553/'+slug)` (1,70–1,86 m) e la corporatura da `appearanceFromSeed(hashStr('mister/'+slug)).girth`.
Il guardiano misura che, per sei nomi di prova, la statura della figurina e quella di `staff553` coincidono.

## Cosa cambia
- `src/01-bootstrap-tema-avatar.jsx`, dentro `datiFigurina23`: per `tipo==="mister"` calcola `cm = round(statura553 × 100)` e
  `kg = round(22,4 × h² × girth)`, con la stessa formula dei giocatori. Stessa chiave (`_slugVolto`), stessi semi, nessun campo salvato.
- `CARRIER-MANAGER-AV.html` ricomposto con `CPM_FORZA_BUILD=1 node tools/build-src.mjs` (identico a `check-src`).
- Nuovo guardiano `tests/visual/figurina-mister-896.mjs` (`npm run figurina-mister-896`), riga nella MAPPA di `ci-runner.mjs`
  (sotto `src/01-`), rosso `__CPM_NO_G896`.

## Cosa NON cambia
- Nessun campo di salvataggio, nessun bump di `SAVE_VERSION`, nessun bump di `GAME_VERSION` (lo fa la madre al rilascio).
- Statura e corporatura del corpo 3D non cambiano: la figurina ora legge gli stessi numeri.
- La figurina dei giocatori e dell'eroe non cambia (ramo `mister` separato, `datiFigurina23` per giocatori invariato).

## Esiti dei controlli
- `figurina-mister-896` **verde**: sei mister, figurina = formula attesa = `staff553` (174/174, 174/174, 181/181, 173/173, 173/173, 172/172).
- `figurina-mister-896` **rosso** (`__CPM_NO_G896`): cm e kg vuoti su tutti e sei, il braccio rosso si vede.
- `npm run mappa-unica`: verde col verde, rosso con la mappa vecchia (atteso).
- `npm run test:logic`: 51 pass, 0 fail.
- `npm run save-compat`: 15 pass, 0 fail.
- `npm run griglia-mobile`: uscita 0, misura completa 14 schermate × 5 larghezze.
- `npm run design-system`: «SISTEMA GRAFICO OK» (nessun corpo sotto 12 px, nessun raggio scritto a mano duplicato).
- Catena di rilascio completa (`career-critical`, `test:visual` ecc.) **non** girata qui: il giro tocca solo una riga di testo della
  figurina, non il motore né la carriera. Il trenino su GitHub Actions la coprirà al push.

## Foto prima/dopo a 412×915
Scattate in questo giro (viewport 412×915, deviceScaleFactor 2), con la figurina del mister «Mario Rossi» (nome di prova):
- prima (`__CPM_NO_G896`): `docs/sviluppo/giro896/prima-412x915-mister.png` — testo «KORWARD · Mario · ROSSI · ALLENATORE», nessuna riga di statura.
- dopo: `docs/sviluppo/giro896/dopo-412x915-mister.png` — stessa carta, con la riga «174 cm · 67 kg» sotto il ruolo, nello stile delle altre figurine.
La riga sta dentro la carta senza tagli né sovrapposizioni.

## Cosa resta aperto
- Il peso è una stima della formula già usata per i giocatori (BMI-like con la corporatura del corpo 3D), non una misura di un dato anagrafico.
- Voce nuova: nessuna.
