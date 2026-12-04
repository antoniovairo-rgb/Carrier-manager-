# Rapporto giro 525 — PO-676: il portiere si butta prima del tiro (partite vere)

**Base:** `main` 7.999.228 (`c97fbde`) · **Ramo:** `sviluppo/giro525-parata-centrale`
**Parole del PO (26/11, sulla 7.999.216):** «fare attenzione ai tiri, soprattutto centrali, che in teoria sono parati dal portiere,
sembrano gol perché il portiere si butta prima».
**Rosso:** `window.__CPM_NO_G525` · **Guardiano:** `npm run portiere-525` (riga della MAPPA di `src/12-|src/13-`, accanto a `portiere-410`).
`GAME_VERSION`, `main`, `docs/governo`, `ROSSI-DICHIARATI` non toccati.

## 1. Prima misura: il difetto c'è ancora su main?

Il giro 410 aveva già corretto PO-676 sulle **scene forzate** e aveva dichiarato aperto un punto: le partite vere sul build finale non
erano state rigiocate. Ho misurato le due cose su main (7.999.228), corpi GLB accesi.

**Scene forzate** — `npm run portiere-410` (12 min 48 s): ✅ VERDE. Verde C 0 difetti su 15 · verde L 0 su 15 · rosso C 16 su 16 ·
rosso L 14 su 14 · 0 non giudicate. Sul banco la correzione del giro 410 tiene.

**Partite vere** — `misura-410-vere.mjs` (salvataggio S5, pilota automatico a 2x, `__CPM_PRESENT=1` + `__CPM_CINE=1` + `__CPM_REALWAIT`),
16 partite in quattro corse (semi 7, 2021, 31, 77, 5, 13 · 101, 202, 303, 404, 505, 606 · 2021, 13, 101, 404 · 13, 7, 31).
Nelle prime due corse (12 partite, 9 parate col contatto) nessun tuffo a terra al contatto e pallone a 0,02-0,37 u dal bacino visibile:
sembrava chiuso. Ma la stessa sonda, nella corsa successiva, ha trovato **due parate difettose** e una delle due si è ripetuta **tre
corse su tre** sulla stessa scena:

| corsa | seme 13, scena 4 (tiro parato, riflesso) |
|---|---|
| guardiano, braccio verde (prima stesura) | pallone a **1,37 u** dal bacino visibile, lato 0,9 |
| sonda con fotogrammi (`dump1`) | pallone a **1,72 u**, lato 1,4 |
| sonda col testimone delle clip (`dump2`) | pallone a **1,79 u**, lato 1,2 |

Un riflesso su un tiro centrale col pallone a 1,4-1,8 u dal corpo visibile è «il pallone entra dove il portiere non è»: il difetto del PO.
(Seconda parata difettosa della stessa corsa: seme 404 scena 4, punizione, riflesso, pallone a 2,42 u — vedi §3.)

## 2. Causa misurata (fotogramma per fotogramma, seme 13 scena 4)

Ho aggiunto al testimone `__CPM_GKTL` (solo `__CPM_REC`) la radice del corpo (`rz`, `ry`) e le clip vive del mixer col loro peso
(`mx525`), e alla sonda i 40 fotogrammi del portiere **prima** della reazione. Risultato:

- 25 fotogrammi prima del tiro, col pallone ancora nella **costruzione** dell'azione (x 28 → 34, in aria fino a 4,9), il portiere
  avversario monta `gkReady` e subito dopo **`dive` = `mx-goalkeeper-diving-save-2`, la clip del tuffo intera** (fino a 3,27 s).
  `oppActType` è nullo (nessuna reazione armata), `_gkWant` è nullo: il gesto arriva dal **lettore del brain**.
- Il portiere logico non si muove (`pz` −0,6 fisso), ma il **bacino visibile** va a −4,29 (4,3 u di lato) **a terra** (quota 0,18).
- Quando arriva il tiro vero parte il riflesso (`mx-goalkeeper-catch-2`) con la clip del tuffo ancora in miscela (peso 0,60): il bacino
  sta a −2,5 contro una radice a −0,6. `_rad410` (giro 410) prende lo scarto del **primo fotogramma** del gesto come riferimento e lo
  conserva: al contatto il corpo visibile sta 1,8 u di lato rispetto al portiere logico, su cui il pallone arriva.

Chi monta il tuffo: `src/12-three-match-view.jsx`, lettore del brain P1-b (7.999.142, «BRAIN_GESTI anche nelle scene»). Il motore del
possesso consegna gli eventi della scena — fra cui `parata`/`tuffo` del portiere — **all'inizio della scena**, e il lettore montava il gesto
sul corpo nell'istante in cui l'evento arrivava, non al tiro. Il canale di reazione (giri 223/295/410: armato al tiro, chiuso al contatto)
ha la precedenza solo quando è già armato; prima del tiro il brain era libero di far tuffare il portiere.

**Quanto spesso:** il contatore `__CPM_G525` (parate del brain trattenute dalla correzione) dice **20 in 4 partite**; nel braccio rosso del
guardiano il tuffo prima del tiro compare in **6 parate su 7**. Non era un caso raro: è il comportamento normale delle scene con parata,
che il banco forzato non vedeva perché forza la scena senza far passare gli eventi del brain.

## 3. Cosa cambia

Un solo punto, `src/12-three-match-view.jsx`, lettore del brain (subito prima di `m._brainG=…`):

> in una scena (`_p1b`: fase `hl_*`, evento di scena), sul **portiere avversario** (`awayGkMesh`), gli eventi `tuffo` / `parata` / `presa`
> non montano più il gesto. La parata la suona solo il canale di reazione. Rosso `__CPM_NO_G525`.

Più un testimone (solo `__CPM_REC`): `rz`, `ry`, `mx525` nel collettore `__CPM_GKTL`; contatore `__CPM_G525`.

**Cosa NON cambia:** il gioco vivo (`playing`: il brain monta i gesti come prima); gli altri eventi del brain (`pronto` → `gkReady`,
`rilancio`, eventi dei giocatori di movimento); il portiere di casa; esito, arco, bersaglio e scelta del gesto della parata (giri
223/295/410); `_rad410`; nessun sorteggio nuovo. Il gate gira coi corpi spenti e non legge questo canale.

**Dubbio per il PO (consigliata la prima, applicata):**
1. **Nelle scene il portiere avversario para solo al tiro (canale di reazione) — applicata.**
2. Il brain può far tuffare il portiere, ma solo dopo che il tiro è partito: due guide dello stesso gesto, da evitare (giro 295: una guida).
3. Come prima (il brain decide quando): è il difetto.

⚠️ **Effetto da sapere:** nelle scene in cui l'eroe **non** tira (es. tiro del compagno dopo un passaggio) e nessun canale proprio fa
tuffare il portiere, il portiere ora può restare fermo dove prima il brain lo faceva tuffare (in anticipo). I canali del tiro del compagno
(`gkSaveMesh`, tuffo «battuto» T5) restano; **non ho misurato** quante scene di questo tipo restano senza tuffo: non posso confermarlo.

⚠️ **Resta aperto (non toccato):** `_rad410` àncora lo scarto bacino-radice del primo fotogramma del gesto; se un'altra clip lascia il
corpo spostato quando parte la reazione, lo scarto viene conservato. Con la correzione non l'ho più visto (verde 0 su 7), ma la seconda
parata difettosa della prima corsa (seme 404 scena 4, punizione, riflesso, pallone a 2,42 u) **non l'ho ricostruita fotogramma per
fotogramma**: nelle corse successive la stessa scena è uscita come tuffo pulito (0,17-0,19 u) o col pallone a 1,49 u nel solo braccio rosso.
Probabilmente la stessa causa, ma non posso confermarlo.

## 4. Dopo — guardiano `portiere-525` (partite vere, semi 13 · 2021 · 101 · 404, GLB acceso, 20 min 50 s)

Difetto su una parata col contatto: clip di parata montata nella scena **prima** della reazione · tuffo già a terra al contatto (clip
≥ 1,25 s) · pallone lontano dal bacino visibile (> 1,0 u su centrale, > 1,6 u su laterale) · corpo steso sotto un pallone a mezz'altezza.

| braccio | esito |
|---|---|
| **VERDE** | **0 difetti su 7 parate** (tuffi in volo al contatto, clip 1,09-1,14; riflessi in piedi; pallone a 0,02-0,30 u dal bacino visibile); 20 parate del brain trattenute |
| **ROSSO** `__CPM_NO_G525` | **difetto in 7 su 7**: tuffo prima del tiro in 6, e in 1 (seme 404 scena 4, punizione) pallone a 1,49 u dal corpo |

Seme 13 scena 4 (il caso del §2) col verde: tuffo in volo al contatto, pallone a 0,30 u dal bacino.
Soglie: verde 0 difetti su almeno 3 parate; rosso almeno 3 parate e il tuffo anticipato visto in almeno una. Meno di 3 parate = non giudicato = rosso.

## 5. Catena del giro

`node ci-runner.mjs giro portiere-525 portiere-410 portiere-295 portiere-265 portiere-223 gk-dive-sync tiri-367` (+ 17 sentinelle):
**✅ 23/23 verdi** sul build del ramo (ricomposto) — `portiere-525` (1277 s) · `portiere-410` (985 s) · `portiere-295` (442 s) ·
`portiere-265` (227 s) · `portiere-223` (323 s) · `gk-dive-sync` (195 s) · `tiri-367` (259 s) · le 17 sentinelle (`mappa-unica`, `test:logic`,
`save-compat`, `replay`, `migrazione-194`, `design-system`, `tema-unico`, `griglia-mobile`, `render-3d-023`, `tunnel-285`, `home-298`,
`web-237`, `career-critical`, `battito-264`, `partita-vera`, `schermate-97`, …). Nessun passo rifatto, nessuna soglia cambiata.

`npm run mappa-unica`: ✅ verde (la riga nuova sta in quella che esiste già per `src/12-|src/13-`).
Ricomposizione: `CPM_FORZA_BUILD=1 node tools/build-src.mjs` + `node tools/check-src.mjs` puliti.

## 6. File toccati

- `src/12-three-match-view.jsx` (+ `CARRIER-MANAGER-AV.html` ricomposto): correzione nel lettore del brain; testimone `rz/ry/mx525`.
- `tests/visual/portiere-525.mjs` (guardiano), `tests/visual/misura-410-vere.mjs` (sonda: lato misurato sui corpi, fotogrammi prima
  della reazione, tuffo prima del tiro, `CPM_DUMP`, riga `JSON525`, seme in uscita).
- `tests/visual/package.json` (script `portiere-525`), `tests/visual/ci-runner.mjs` (riga MAPPA `src/12-|src/13-` e `LENTI`).
- `docs/sviluppo/RAPPORTO-giro525.md`.

Nessuna foto: le misure sono numeriche (bacino visibile, clip, pallone). Un fotogramma della scena 4 del seme 13 prima/dopo resta da fare
se il PO lo vuole vedere.

## 7. Nota sulla sonda

`misura-410-vere.mjs` non aggancia più la decisione del gioco (`deciso null`, `lato null` in tutte le righe): l'associazione per
chiave di scena e tempo fra `__CPM_GKACT` e i fotogrammi non trova corrispondenze su main. Non l'ho riparata: ho aggiunto il **lato
misurato sui corpi** (pallone al contatto contro posizione del portiere a inizio reazione), che il guardiano usa al suo posto.
