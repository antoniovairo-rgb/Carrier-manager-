# Rapporto giro 715 — PO-942: sull'incornata da cross il portiere è ancora in piedi al contatto

**Base:** `main` 7.999.266 (`2f09fd6`) **+ il ramo del giro 702** (`sviluppo/giro702-tuffi-portiere`, `5c8054f`, non ancora su main:
il giro 715 lavora sopra la sua guardia dei gol). Conflitto d'unione solo nella riga della MAPPA di `ci-runner.mjs`, risolto tenendo
le due voci. · **Ramo:** `sviluppo/giro715-portiere-incornata`
**Voce (dal giro 702):** «sull'incornata del compagno da cross che finisce in gol il portiere avversario parte col colpo di testa ed è
ancora in piedi al contatto (clip a 0,02-0,15 s); serve un portiere che si sposti già durante il volo del cross (piazzamento sul secondo
palo) per un tuffo visibile».
**Rosso:** `window.__CPM_NO_G715` · **Guardiano:** `npm run portiere-715` (riga della MAPPA di `src/12-|src/13-`, accanto a `portiere-702`).
`GAME_VERSION`, `main`, `docs/governo`, `ROSSI-DICHIARATI` non toccati.

## 1. Prima misura

Sonda nuova `misura-715.mjs`: scene di cross forzate a gol (`__CPM_FORCE_OUTCOME='success'`), corpi GLB accesi, teatro armato
(`__CPM_PRESENT=1` + `__CPM_CINE=1`), testimone del portiere `__CPM_GKTL` fotogramma per fotogramma. Il contatto è il primo fotogramma
col pallone sul piano del portiere (entro 0,3 u).

| scena | portiere durante il volo del cross | al contatto: clip del tuffo | bacino visibile |
|---|---|---|---|
| gi63:2 «Cross basso sul secondo palo» | da z −1,7 a −1,6 (incornata a z 5,3: **fermo**) | **0,36 s** | quota 1,05 (in piedi) |
| gi72:2 «Cross sul secondo palo» | da z −1,8 a −1,7 (**fermo**) | **0,36 s** | 1,05 |
| gi46:0 «Cross al centro» | da z −2,0 a −2,1 | **0,36 s** | 0,93 |

Nelle partite vere il giro 702 aveva misurato clip a 0,02-0,15 s al contatto (semi 404 e 13, `misura-410-vere.mjs`).

## 2. Causa misurata

- **Il portiere non segue il cross.** Nel volo del cross la sua guida (ciclo dei portieri in `src/12`, giro 265/295) ha un bersaglio
  logico che non guarda il pallone: il pallone attraversa l'area da z −20 a +5,3 e il portiere si sposta di 0,1-0,3 u.
- **Il tuffo dell'incornata non ha un orologio di volo.** Il tuffo si arma al secondo tocco (sito T3, 6.74 3D-3); da lì il pallone va in rete
  col post-arco `in_net`, senza arco. La distesa (7.465) è il progresso dell'arco solo quando c'è un arco; qui ripiegava sull'orologio
  proprio (`u/0,72` sulla durata del tuffo), che al contatto valeva circa 0,3: la clip veniva portata a 1,1 × 0,3 ≈ 0,36 s, mentre lo stacco
  della clip `dive` è a 0,8 s (giro 410/7.855). Il portiere era nella fase «in piedi» della clip.

## 3. Cosa cambia (solo `src/12-three-match-view.jsx` + ricomposto)

1. **Piazzamento nel volo del cross** (cross riuscito, non difensivo): quando parte l'arco del cross si registra la posizione del portiere
   (`sr.current._x715`). Finché il volo dura, la guida del portiere avversario va verso il lato di **chi attacca il pallone** (il rifinitore,
   `crossRcvMesh`, cioè dove avverrà l'incornata): bersaglio 0,55 × la sua z, dentro i pali (fra −2,5 e 2,5), pesato sul progresso del volo
   (smoothstep). Velocità e accelerazione restano quelle di `animOne`. Sul cross al secondo palo il portiere scivola verso il secondo palo.
   (Due stesure scartate con misura: il bersaglio dell'arco registrato al lancio sbagliava dove il rifinitore incorna — gi46: arco a z −1,1,
   incornata a −4,9; la z del pallone in volo faceva partire il portiere verso il primo palo e lo lasciava a metà, guadagno 0,8-0,9 u su 4,2.)
2. **La distesa dell'incornata segue il pallone**: al tuffo T3 si annota la distanza in x fra pallone e portiere (`oppMesh._x715d`); senza
   arco, la distesa è almeno la strada fatta dal pallone verso il suo piano. Al contatto il portiere è in volo (clip 1,1-1,25 s), come sulle
   conclusioni con l'arco (7.465, giro 410). L'estensione resta monotona (latch del 7.465), lo scrub e l'arrivo del 7.855 sono quelli di prima.
3. Testimone `__CPM_G715` (solo `?cpmtest=1`): z di partenza, bersaglio, bersaglio dell'arco del cross.

**Cosa NON cambia:** esito, arco, bersaglio e durata del cross e dell'incornata; chi incorna; il cross parato (presa, 5.83 IA-3); il tuffo
su tiro/testa/punizione dell'eroe; la guardia del giro 702 (accorciato/spiazzato) che decide ancora il lato; il portiere di casa; il rigore;
nessun sorteggio nuovo. Il gate gira coi corpi spenti e forza le scene senza l'esito: non vede questo difetto.

## 4. Dopo — misure

**Guardiano `portiere-715`** (scene forzate gi63:2, gi72:2, gi46:0, gi165:1, gi173:2; difetto = clip < 0,8 s o bacino sopra 0,85 al
contatto · portiere fermo nel volo quando era ad almeno 3 u dall'incornata e poteva guadagnare almeno 1 u dentro i pali · pallone a meno
di 0,5 u dal bacino visibile):

| braccio | esito |
|---|---|
| **VERDE** | **0 difetti su 3 scene** — gi63 clip 1,25 s, bacino 0,67, portiere da z −1,7 a 1,6 (guadagno 3,3 u), pallone a 1,39 u · gi72 1,25 s, da −2,0 a 1,6 (3,6 u), 1,38 u · gi46 1,25 s, bacino 0,64, pallone a 1,38 u |
| **ROSSO** `__CPM_NO_G715` | **3 difetti su 3** — clip 0,36 s e bacino 1,05/0,93 in tutte; gi63/gi72 portiere fermo (guadagno 0,1 u su 7 u) |

Nella prima corsa gi16:0 (cross teso) non ha dato un contatto col tuffo: per avere margine sopra il minimo di 3 scene il guardiano ora gioca
anche gi165:1 e gi173:2. Nella catena è uscito verde, ma `ci-runner` non conserva la stampa dei guardiani: non posso dire quante delle 5 scene
abbiano dato un contatto in quella corsa (almeno 3 per costruzione del verde).

**Partita vera** (`misura-410-vere.mjs`, semi 404 e 13, corpi accesi, build del ramo): seme 404 scena 5, cross con incornata in gol →
clip al contatto **1,15 s**, bacino a quota 0,91, pallone a 1,75 u dal bacino (il giro 702 su main: 0,02-0,15 s). Gli altri 2 gol giudicati
(tiri) a 1,57-2,57 u, `RIEPILOGO702` 0 gol col pallone entro 0,9 u. Un solo cross-gol nelle due partite: sulle partite vere ho una misura sola.

Foto: `docs/sviluppo/giro715/715-incornata-portiere-prima-dopo.jpg` — stessa scena (gi63:2) congelata al contatto: prima il portiere è in
piedi vicino al primo palo, dopo è sul secondo palo disteso in volo.

## 5. Catena del giro

`node ci-runner.mjs giro portiere-715 portiere-702 portiere-525 portiere-410 portiere-295 portiere-265 portiere-223 gk-dive-sync tiri-367 fasce-364`
(+ 17 sentinelle) sul build del ramo: **✅ 26/26 verdi**, nessuna soglia cambiata — `portiere-525` (1883 s) · `portiere-410` (1430 s) ·
`tiri-367` (1153 s) · `portiere-702` (886 s) · `portiere-295` (642 s) · `fasce-364` (589 s) · `partita-vera` (406 s) · `portiere-265` (361 s) ·
`battito-264` (353 s) · `portiere-223` (339 s) · `portiere-715` (309 s) · `career-critical` (285 s) · `griglia-mobile` · `gk-dive-sync` · `tunnel-285` ·
`home-298` · `schermate-97` · `save-compat` · `web-237` · `replay` · `render-3d-023` · `migrazione-194` · `tema-unico` · `test:logic` · `mappa-unica` · `design-system`.
⚠️ **`tiri-367` instabile:** rosso alla prima prova sul suo braccio ROSSO dei rigori («il rosso 393 non riproduce: 1 rigori fuori su 3 a meno
di 0,5 m dal palo», ne servono 2), verde alla seconda. Riguarda il rigore, che questo giro non tocca; lo segnalo perché la regola dice che un
guardiano instabile due volte si ripara. Il registro `docs/governo/STABILITA.json` e le schermate riscritte dalla catena non sono committati (mandato).

`npm run mappa-unica`: ✅ verde. Ricomposizione `CPM_FORZA_BUILD=1 node tools/build-src.mjs` + `node tools/check-src.mjs`: identico byte per byte.

## 6. Cosa resta aperto

- Il piazzamento vale solo sul cross **riuscito** (gol o occasione). Sul cross sbagliato/parato il portiere fa quello che faceva (presa sul
  cross parato). Non ho misurato se servirebbe anche lì: non posso confermarlo.
- Sul cross tagliato verso il primo palo (gi46) il posto del portiere dentro i pali è a meno di 1 u da dove sta: lì il guardiano giudica
  solo il tuffo (A) e il pallone (C), non il piazzamento.
- La velocità con cui il portiere scivola è quella di `animOne` (fino a 3,6 u in circa un secondo di volo): sul telefono va guardata dal vivo.

## 7. File toccati

- `src/12-three-match-view.jsx` (+ `CARRIER-MANAGER-AV.html` ricomposto).
- `tests/visual/portiere-715.mjs` (guardiano), `tests/visual/misura-715.mjs` (sonda e foto, `CPM_FOTO=<cartella>`),
  `tests/visual/package.json`, `tests/visual/ci-runner.mjs` (MAPPA e `LENTI`).
- `docs/sviluppo/RAPPORTO-giro715.md`, `docs/sviluppo/giro715/715-incornata-portiere-prima-dopo.jpg`.

## 8. Riparazione dopo il treno (08/12): replay rosso su gi0

Il treno aveva tolto il 715 dalla 7.999.269: `replay` rosso 8 su 8 su gi0 («esito non registrato»), main verde 4 su 5.
- **Misura:** da solo `replay` è verde 3 su 3 sia sul ramo sia sul ramo unito a main 7.999.268. Con 4 corse in parallelo (carico come sul
  treno) **main 7.999.268 è rosso 4 su 4**, il ramo 715 2 su 4: il rosso non nasce dal 715.
- **Causa:** sotto carico la prima scena (gi0) ferma la pagina circa 10 s e la scelta a tempo del gioco (9-16 s) scade prima del
  `__CPM_RESOLVE` del controllo: nel registro «HighlightForced + ActionTimeout», nessun ActionResolved.
- **Riparazione (solo lo strumento, `lib/replay.mjs` + riga in `run-replay.mjs`):** se la scena finisce con la scelta scaduta, si registra una
  seconda volta (pagina calda) e lo si dichiara fra gli avvisi. Senza ActionResolved anche alla seconda resta rosso. Sotto carico: **4 su 4 verde**
  (3 con la seconda registrazione dichiarata).
- **Ripasso sul ramo unito a main:** `portiere-715` ✅ (verde 0 difetti su 5 scene, rosso 5 su 5) · `parata-710` ✅ (spostamento al contatto
  mediana 2,12 contro 0,06) · `portiere-702` ✅ (verde 0 su 4 gol, rosso 2 su 4) · `tuffo-719` (il 719 non è su main, provato sull'unione
  715+719): verde ✅; il rosso è cieco quando la macchina è carica, **anche sul ramo 719 da solo**, e torna a vedere il difetto a macchina
  scarica (da solo 44 fotogrammi opposti, unione 40). Instabilità del 719 sotto carico, non del 715.
