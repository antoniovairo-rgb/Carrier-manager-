# Giro 551 · PO-746 · perché festa-3d era rossa

Ramo `sviluppo/giro551-festa-3d` da main 7.999.241 (00627c1). GAME_VERSION non toccata.

## Esito in una riga

Il difetto era **del gioco, non della sonda né della festa**: la festa parte (3-0, cerimonia, fascia, coro), ma la
partita del provino sul banco non arrivava al fischio nei 420 s che la sonda concede, perché la **heat map del campo 2D**
rallentava la pagina minuto dopo minuto. Corretta la heat map; festa-3d torna verde in ~2 minuti.

## Misure (banco, Chromium headless, provino «Festa3», autoplay seme 4545, velocità 2×)

1. **Riprodotto su main**: festa-3d rossa dopo 7 min 17 s, partita ancora a 1-0 in `hl_result`, nessuna fascia.
2. **La festa funziona**: lasciando correre la stessa partita oltre il tetto della sonda, il fischio arriva a **513 s**
   (3-0) e la fase diventa `ceremony`. Il percorso della sonda e gli hook (`__CPM_PHASE`, `__CPM_SCORE`,
   `data-cpm="festa47"`) sono quelli giusti.
3. **Dove va il tempo**: 473 s su 513 in `playing`. Il minuto di gioco passa da ~1 s (inizio) a ~12-15 s (dopo il 40').
4. **Fotogrammi** al minuto di gioco: 34 al 10' · 23,6 al 20' · 7,4 al 30' · 2,4 al 50'. Thread principale occupato al
   ~100% (long task), ma JavaScript ~1% e layout/stile ~0% (profilo CPU e `Performance.getMetrics`): è disegno.
   Scena 3D invariata (draw call, geometrie, texture costanti), memoria stabile.
5. **Quale tela**: al 35', nascondendo la tela 2D del campo i fotogrammi salgono da 4,8 a **27,8**; nascondendo quella 3D
   restano 4,4.
6. **Quale disegno**: operazioni sulla tela 2D per fotogramma, al 12'/25'/35': tutte costanti tranne `fillRect`
   **13 → 29 → 53**, con il filtro `blur(12px)` acceso. È la heat map del 23/09 (src/15, `Campo2D`): accende il filtro
   blur sul campo e disegna TUTTE le celle sotto il filtro, a ogni fotogramma. Ogni cella è una sfocatura separata, e le
   celle crescono col minuto (la griglia 21×14 si riempie dove passa il pallone).

## Cosa cambia

`src/15-live-match.jsx`, solo il blocco di disegno della heat map (ricomposto con `build-src`, `check-src` verde):
le celle si disegnano **nitide** in una tela a parte e si sfocano con **una sola copia** in una seconda tela, due volte
al secondo o quando cambia la geometria del campo (dimensioni, scala, angoli del campo proiettati). A ogni fotogramma il
campo copia il velo già pronto con una `drawImage`. Stesso colore, stessa alfa (0,13·√v), stessa soglia (0,08), stesso
raggio (`blur(round(s·2,2)px)` sotto la stessa trasformazione dpr). Accumulo della griglia invariato (a ogni fotogramma).
Testimone nuovo `__CPM_HEAT551.rifatti`; `__CPM_HEAT23` invariato. Rosso `__CPM_NO_G551` = il disegno di prima.

Effetto misurato, stessa partita: fischio a **117 s** invece di 556 s, **60 fotogrammi al secondo** in gioco fluido dal 15'
al 90' (cali a 27-38 solo attorno agli highlight, come all'inizio).

Differenza visiva attesa, non fotografata: la sfocatura di un'unione di celle traslucide contro l'unione delle celle
sfocate una per una differisce al più del prodotto delle alfe (≤ 0,13² ≈ 0,017); il velo si aggiorna ogni 0,5 s invece di
ogni fotogramma (la heat map è tempo accumulato, cambia lentamente). Non posso confermare a occhio sul telefono che sia
indistinguibile: non ho fatto il confronto fotografico.

## Cosa NON cambia

Motore, esiti, festa, cerimonia, fascia, coro, regole della festa, la sonda festa-3d (stesso tetto di 420 s, stessi criteri),
festa-537. Nessun salvataggio toccato.

## Controlli

| Controllo | Esito |
|---|---|
| `festa-3d` verde | ✅ fase `ceremony`, fascia «FISCHIO FINALE · DOPPIETTA 3 – 0 … 2 gol 1 assist 8,5 voto», coro col nome, scudo di casa a x 5, «Salta» → `ended`, 0 errori, 2 min 5 s (era ❌ a 7 min 17 s) |
| `festa-3d --rosso` (`__CPM_NO_FESTA3D47`) | ✅ difetto riprodotto (torna il riquadro di prima) |
| `festa-3d --rosso48` | ✅ difetto riprodotto (niente coro, scudo a x 287) |
| `heat-551` verde | ✅ al 30': 0,03 sfocature per fotogramma (8 su 240), 60 fps, 54 celle, velo rifatto 30 volte |
| `heat-551` rosso (`__CPM_NO_G551`) | ✅ al 30': 43,8 sfocature per fotogramma, 5,8 fps |
| `mappa-unica` | ✅ verde col verde, rosso con la mappa vecchia |
| `node ci-runner.mjs giro heat-551 festa-3d` | ✅ 19/19 verdi su 7.999.241 (heat-551, festa-3d + 17 sentinelle: mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97) |

`npm run festa-3d` ora esegue verde + i due rossi (~6 min). `heat-551` e `festa-3d` stanno nella riga `src/15-` della MAPPA.

## Cosa resta aperto

- **Telefono**: il banco gira il disegno 2D in software; quanto pesasse la heat map sul telefono del PO non l'ho misurato.
  La crescita (una sfocatura per cella per fotogramma) c'era comunque, dappertutto.
- **Perché festa-3d non era in nessuna catena**: ora ha la sua riga; la durata (~6 min con i rossi) non è ancora in
  `DURATE-GUARDIANI.json` (docs/governo, che il giro non tocca).
- festa-537 non è stato rigiocato (non tocca il disegno; lo gioca il trenino sulla riga di src/15).
