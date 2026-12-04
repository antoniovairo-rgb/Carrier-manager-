# Rapporto giro 547 — risoluzione adattiva in partita sui telefoni lenti (PO-580, PO-581)

Ramo: `sviluppo/giro547-risoluzione-adattiva`, da `main` a0c382c (7.999.240). GAME_VERSION, `main`, `docs/governo` e
`ROSSI-DICHIARATI` non toccati.

## 0. Da dove parte

Il giro 404 (ramo `sviluppo/giro404-fluidita`, commit ea9b69f6c, rapporto `docs/sviluppo/RAPPORTO-giro404.md` su quel ramo) aveva
già fatto il lavoro, ma su una base vecchia (`lavoro/201`) e non è mai arrivato su `main` (`git merge-base --is-ancestor ea9b69f6c
main` → no). Non l'ho unito: ho preso **solo** le righe che servono, riapplicate con ancora univoca su `main` di oggi.

Riportato: la regola in `src/12` (due punti), la riga della parata in `src/16`, la sonda del guardiano.
Non riportato: il resto della storia di `lavoro/201` (i giri 374-377 su quel ramo hanno la loro strada) e il rapporto 404 (che resta
sul suo ramo e da cui questo rapporto riprende le misure e i dubbi).
Rinominato tutto col numero del giro, come chiede il mandato: testimone `__CPM_ADA547`, rosso `__CPM_NO_G547`, armamento sotto banco
`__CPM_ADATTA547`, tempo dichiarato solo collaudo `__CPM_FT547`, guardiano `npm run fluidita-547`. Nessuno su `main` usava i nomi 404.

## 1. Misura su main prima di toccare (il difetto c'è ancora)

Banco: telefono emulato 412×915 (isMobile, tocco, dpr 2 → pixelRatio di partenza 1,5), corpi 3D accesi, notte, partita vera dal
prompt della carriera; intervalli fra due `requestAnimationFrame` contati solo nelle fasi `hl_*` (in gioco fluido il campo è 2D e il
ciclo 3D è fermo, misurato dal giro 404). Freno CDP `Emulation.setCPUThrottlingRate`.

| main a0c382c, nessuna modifica | pixelRatio | intervalli | fotogramma mediano | p90 |
|---|---|---|---|---|
| CPU ×4 | 1,5 fisso | 158 | **250,0 ms** | 350,0 |
| CPU ×1 (il banco headless è già lento) | 1,5 fisso | 265 | 149,9 ms | 200,0 |

## 2. Cosa cambia

| File | Punto | Cosa |
|---|---|---|
| `src/12-three-match-view.jsx` | subito dopo `renderer.setPixelRatio(...)` della partita | stato `_a547` + funzione `_adatta547(now,raw)` |
| `src/12-three-match-view.jsx` | ciclo di disegno, accanto all'EMA `__CPM_FPS708` | una chiamata `_adatta547(now,_raw708)` a fotogramma |
| `src/16-scene-3d-cerimonie.jsx` | `ParataBus3D` | costruttore WebGL in `try/catch` (ritorno pulito senza WebGL) e tetto di nitidezza 1,6 (era 2), come le altre scene; col rosso il tetto torna 2 |
| `CARRIER-MANAGER-AV.html` | ricomposto (`CPM_FORZA_BUILD=1 node tools/build-src.mjs`, `check-src` verde) | — |
| `tests/visual/fluidita-547.mjs` | guardiano nuovo | — |
| `tests/visual/package.json` · `ci-runner.mjs` | script, righe della MAPPA che esistono già (`src/12-|src/13-` e `src/16-`), `LENTI` | — |

Regola (solo telefono, `!isDesktop`), identica a quella del giro 404:
- media mobile del tempo vero del fotogramma (α 0,1); **lento** se supera 1/24 s, **fluido** se sotto 1/45 s, in mezzo non si conta;
- 1,5 s di lento di fila → pixelRatio −0,25; 4 s di fluido di fila → +0,25; almeno 2 s fra due passi;
- **pavimento 1,0** (un pixel di disegno per pixel CSS), tetto = pixelRatio di partenza (1,5 sul telefono);
- se torna lento entro 10 s da una risalita, l'attesa della risalita dopo raddoppia (fino a 60 s): niente altalena;
- il passo è `renderer.setPixelRatio`: nessuna allocazione per fotogramma, nessun passo dentro un clic (invariante del giro 219 intatto);
- spenta sotto `?cpmtest=1` come ogni regola di presentazione: gate e golden non cambiano.

**Cosa NON cambia:** PC e tablet in modalità PC (il tetto 2 resta), le cerimonie diverse dalla parata, ombre, LOD, folla (il
declassamento della folla sotto 22 fps del giro 499 resta com'è e non è toccato), il motore, la carriera, i salvataggi.

## 3. Guardiano `npm run fluidita-547`

Bracci: `lento` (CPU ×4, regola accesa) · `lento-rosso` (CPU ×4, `__CPM_NO_G547`) · `fluido` (tempo del fotogramma dichiarato 1/60,
il telefono fluido che il banco non ha) · `ritorno` (0,1 s per 12 s, poi 1/60 per 30 s). Criteri (non si abbassano): V1 il lento
scende e mai sotto il pavimento · V2 mediano lento ≤ 90% del rosso · V3 il fluido non si muove · V4 il rosso non si muove · V5 il
ritorno arriva al pavimento e risale alla partenza · V6 (PO-581, statico sul ricomposto) parata con try/catch e tetto 1,6 · nessun
errore di pagina · braccio non misurato = rosso.

**Verde** (ramo):

| Braccio | pixelRatio | passi giù/su | intervalli | mediano | p90 |
|---|---|---|---|---|---|
| lento (CPU ×4) | 1,5 → **1,0** | 2 / 0 | 201 | **183,4 ms** | 283,3 |
| lento-rosso (CPU ×4) | 1,5 fisso | 0 / 0 | 160 | 233,4 ms | 316,7 |
| fluido (1/60 dichiarato) | 1,5 fisso | 0 / 0 | 278 | 150,0 ms* | 183,3 |
| ritorno | 1,5 → 1,0 → **1,5** | 2 / 2 | — | — | — |

\* il braccio «fluido» gira sul banco vero (lento): si giudica solo che il pixelRatio non si muova.
Serie del ritorno tornato fluido: 1,0 ×6 · 1,25 ×4 · 1,5 da lì in poi (nessuna altalena). ✅ FLUIDITA-547 VERDE.

Con CPU ×4 il fotogramma mediano scende del **21%** contro il rosso della stessa corsa (183,4 contro 233,4 ms) e del 27% contro la
misura su main del §1 (250 ms). Il giro 404 aveva misurato −31% (150 contro 216,7): il banco oscilla di 15-35 ms fra una corsa e
l'altra, il verso e l'ordine di grandezza tengono.

**Rosso** (`CPM_ROSSO=1`, bracci adattivi col rosso acceso): ✅ ROSSO ATTESO — boccia su V1 (pixelRatio fermo 1,5), V2 (266,6 contro
233,4 ms) e V5 (non scende, non risale). V6 è statico e il rosso non lo può spegnere: è dichiarato, la sua prova del rosso è la
lettura del sorgente di `main` (tetto 2, nessun try/catch), dove V6 boccerebbe.

## 4. Catena del giro

`node ci-runner.mjs giro fluidita-547` (guardiano + 17 sentinelle) sul ricomposto del ramo (base 7.999.240): **18/18 verdi**, nessun passo rilanciato — mappa-unica 0 s · test:logic 3 s · save-compat 1 s · replay 48 s · migrazione-194 26 s · design-system 0 s · tema-unico 14 s · griglia-mobile 186 s · render-3d-023 39 s · tunnel-285 190 s · home-298 120 s · web-237 57 s · **fluidita-547 246 s** · career-critical 352 s · battito-264 415 s · partita-vera 745 s · gk-dive-sync 207 s · schermate-97 118 s. Prova del rosso a parte (§3). `docs/governo/STABILITA.json` e le foto di `docs/collaudo-grafico/g0` riscritte dal runner sono state riportate com'erano (regola del giro). Il gate `validate-situations` non cambia comportamento: la regola è spenta sotto `?cpmtest=1`; non l'ho girato a parte oltre a ciò che la catena del giro contiene.

## 5. Cosa può giudicare solo il telefono del PO

Il banco headless negli highlight gira a 6-13 fps anche senza freno: non ha un telefono fluido né un telefono «vero». Quindi:
1. **Se la partita è più fluida a occhio** sul telefono di Antonio: non posso confermarlo dal banco. Il numero da guardare è
   `__CPM_FPS708` (già nel contesto delle note del taccuino) prima e dopo, sullo stesso telefono, in un highlight.
2. **Se la nitidezza a 1,0 si nota** (numeri di maglia, nomi in 3D): giudizio a occhio, solo sul dispositivo.
3. **Se la regola scatta davvero** sul suo telefono: il testimone `window.__CPM_ADA547` (`pr`, `giu`, `su`) lo dice; non è ancora
   nella bozza della nota del taccuino (aggiungerlo è un giro piccolo, se il PO lo vuole).
4. **La parata a tetto 1,6**: la differenza di nitidezza rispetto a 2 si vede solo su uno schermo con dpr ≥ 2, a occhio.

## 6. Dubbi per il PO (consigliata la prima, GIÀ APPLICATA, ripresi dal giro 404)

- **D1 pavimento:** 1. **1,0** · 2. 0,75 (più fluido, maglie sgranate) · 3. per dispositivo (0,75 con `deviceMemory` ≤ 2).
- **D2 dove vale:** 1. **solo partita sul telefono** · 2. anche le cerimonie (durano poco, la regola vuole 1,5 s per il primo passo) ·
  3. anche PC (escluso: lì il fotogramma non è il collo di bottiglia misurato).
- **D3 soglie lento/fluido:** 1. **24/45 fps** · 2. 30/50 (più aggressiva) · 3. una soglia sola con la sola attesa come isteresi.

## 7. Resta aperto

- Collaudo sul telefono del PO (§5). Il ramo 404 resta da archiviare dopo l'unione di questo giro.
- Possibile tocco con il giro 534 (pre-cottura teste in src/16): questo giro cambia in src/16 una sola riga, dentro `ParataBus3D`.
