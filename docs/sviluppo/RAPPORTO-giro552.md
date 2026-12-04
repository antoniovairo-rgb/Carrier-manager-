# Rapporto giro 552 — PO-669: riportare su main la riparazione di `buildup-sync` (giro 450)

**Base:** main `a067ee9` (7.999.242) · **ramo:** `sviluppo/giro552-buildup-sync` · GAME_VERSION, `src/`,
`docs/governo` e `ROSSI-DICHIARATI.json` non toccati.

## In breve

Su main `buildup-sync` è ancora **rosso** (5 scene, tutte az0 al passaggio INGRESSO→carry). Ho riportato la
patch del giro 450 (`f709e40`, solo banco): con il teatro armato (`__CPM_PRESENT=1`, come CLAUDE.md prescrive
per ogni sonda che giudica le aperture di scena) il guardiano è **verde 3 su 3**, e il braccio rosso
(`CPM_NO_G450=1`, teatro spento) torna a vedere il salto ed esce **2**. Il gioco non cambia.

**Proposta per la madre:** `buildup-sync` si può togliere da `ROSSI-DICHIARATI.json` dopo l'unione di questo
ramo (non l'ho toccato io: lo vieta il mandato).

## 1. Misura su main, prima della patch

`npm run buildup-sync` su main pulito (GLB spento, teatro spento, il percorso storico): **uscita 2**.

| scena | salto d'ingresso | in |
|---|---|---|
| gi40/az0 | 17,5 u | 32 ms |
| gi79/az0 | 43,7 u | 33 ms |
| gi83/az0 | 27,9 u | 28 ms |
| gi91/az0 | 26,3 u | 29 ms |
| gi96/az0 | 22,5 u | 36 ms |

37 build-up osservati, salto mediano 0,8 u. Stesso quadro descritto dal giro 450 e dalla verifica del giro 549
(là 4 scene: gi40/79/84/96): sempre l'az0, cioè la prima scena dopo un'altra, e le scene cambiano da una
corsa all'altra.

## 2. Cosa cambia

Applicato con `git apply` il diff di `f709e40` limitato a:

- `tests/visual/buildup-sync-test.mjs`: arma `__CPM_PRESENT=1` (salvo rosso), GLB acceso di default
  (`CPM_GLB=0` per il percorso storico), rosso `window.__CPM_NO_G450` via `CPM_NO_G450=1`, braccio stampato
  per ultimo;
- `tests/visual/misura-450.mjs` e `misura-450-vere.mjs`: le sonde del giro 450 (neutre per il trenino: nessuno
  script npm le nomina);
- `docs/sviluppo/RAPPORTO-giro450.md`: la diagnosi originale, che su main mancava.

Nessuna riga nuova nella MAPPA: `buildup-sync` sta già nella riga di `src/12-|src/13-` di `ci-runner.mjs`.

**Cosa NON cambia:** il gioco (nessun file in `src/` né `CARRIER-MANAGER-AV.html`), le soglie del guardiano
(salto massimo e rapporto eroe/palla identici), gli altri guardiani.

## 3. Esiti

| controllo | esito |
|---|---|
| `buildup-sync` su main, prima | ❌ uscita 2 · 5 scene (max 43,7 u) |
| `buildup-sync` verde, corsa 1 | ✅ uscita 0 · 37 build-up · mediano 0,9 u · **max 1,4 u** |
| `buildup-sync` verde, corsa 2 | ✅ uscita 0 · max 1,3 u |
| `buildup-sync` verde, corsa 3 | ✅ uscita 0 · max 1,4 u |
| `CPM_NO_G450=1 npm run buildup-sync` (rosso) | ❌ uscita 2 · 4 scene (gi79 47,7 u · gi83 28,2 · gi84 26,4 · gi91 25,5) |
| `npm run mappa-unica` | ✅ verde col verde, rosso con la mappa vecchia |

Le corse verde 2 e rosso sono girate in parallelo; la verde 3 in parallelo con `mappa-unica`.

## 4. Cosa resta aperto

- Non ho rigirato le sonde `misura-450.mjs` e `misura-450-vere.mjs` su main: la conclusione «in partita vera 0
  ingressi oltre 3 u» resta la misura del giro 450 sulla 7.999.219. Su main attuale **non posso confermarlo**
  con una misura mia; il guardiano col teatro armato è l'unico numero nuovo.
- Catena: il giro tocca solo il banco di un guardiano, quindi non ho girato la catena completa; il trenino del
  ramo `lavoro/**` sceglierà `buildup-sync` dalla riga della MAPPA.
- Restano valide le osservazioni del 450 sul residuo dichiarato `buildup-volo+testa` (7.515) e sull'indagine
  aperta dello scatto di scena del 7.400: non sono oggetto di questo giro.
