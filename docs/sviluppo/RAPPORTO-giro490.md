# Giro 490 — PO-706, ritocco: tasto dei salienti «troppo invasivo nella scena 3D»

Ramo: `sviluppo/giro490-salienti-discreto`, partito da `sviluppo/giro477-2d-salienti`. `main`, `lavoro/**`, GAME_VERSION
(resta 7.999.220) e `docs/governo` non toccati.

Richiesta del PO (29/11, foto `477-tel-salienti.png`): nelle scene 3D la pillola gialla «⏩ Dopo la scena · Salienti» copriva la scena
e il tabellone. Il tasto della partita 2D è stato approvato («Ok» su `477-tel-2d.png`) e **non è cambiato**.

## 1. Modifiche

- `src/15-live-match.jsx` (+ `CARRIER-MANAGER-AV.html` ricomposto con `tools/build-src.mjs`, `check-src` identico):
  nelle fasi `hl_*` il tasto `data-cpm="salienti476"` è ora un quadrato **44×44** (tutto area di tocco, senza trucchi), raggio
  `RAD.xs` e carattere `FONT_TV` come la testata del 475, **fondo scuro semitrasparente** `rgba(13,15,20,0.75)` (TINTE.bg al 75%),
  bordo sottile chiaro a riposo, **solo icona** (il modo che arriverà dopo la scena: campo 2D oppure ⏩). Nessuna scritta.
  - Stato acceso (dopo la scena i salienti): **bordo oro 2 px, icona oro e puntino oro** in alto a destra; mai il fondo oro pieno.
  - Invariati: posizione (in alto a destra nelle scene), `aria-label` parlante, `aria-pressed`, `title` con «(H)», tasto **H** al PC,
    contorno oro al fuoco da tastiera (`cpm-t477`), logica del passaggio.
  - Rosso `window.__CPM_NO_G490`: torna la pillola grande di prima.
- `tests/visual/misura-477.mjs`: nuova misura `g490` (area del disegno, fondo e alfa, bordo, puntino, contrasto nel caso peggiore con il
  fondo composto sopra bianco e sopra nero, sovrapposizione con il centro della scena = metà centrale del contenitore); passo nuovo
  `scena-accesa` (tocco dentro una scena forzata, così lo stato acceso in scena è sempre misurato); prefisso e filtro delle foto
  (`CPM_FOTO_PREFISSO`, `CPM_FOTO_SOLO`), rosso `CPM_ROSSO490=1`.
- `tests/visual/pulsante-477.mjs`: categoria **G** (solo scene): area ≤ 2304 px² (48×48), fondo semitrasparente e non oro, nessuna
  scritta, fuori dal centro della scena, contrasto peggiore ≥ 4,5, acceso con bordo e puntino oro; la non sovrapposizione con la
  testata (tabellone del punteggio compreso) resta in D. Nel 2D la categoria B resta quella del 477. Terzo braccio: rosso
  `__CPM_NO_G490` al telefono, deve far cadere G. «Stato acceso mai misurato in una scena» = non giudicato = rosso.

## 2. Misure prima/dopo (scene, telefono 390×844 e PC 1280×800, stessi numeri sulle due viste)

| | Prima (`__CPM_NO_G490`) | Dopo |
|---|---|---|
| Disegno | 108,5×44 = **4773 px²** | 44×44 = **1936 px²** (−59%) |
| Fondo | oro pieno (acceso) / `#262b37` pieno | `rgba(13,15,20,0.75)` |
| Scritta | «Dopo la scena · Salienti» su due righe | nessuna (solo icona) |
| Acceso | fondo oro | bordo 2 px oro + puntino oro, icona oro |
| Contrasto icona | 10,1 / 17,0 (su fondo pieno) | 10,1 acceso / 17,0 riposo; caso peggiore 4,6 acceso / 7,7 riposo |
| Area di tocco | 109×44 | 44×44 |
| Sopra il centro della scena | no | no |
| Sopra la testata | no | no |

Il contrasto «caso peggiore» dell'acceso (4,6) è appena sopra 4,5: un fondo più trasparente lo farebbe cadere.

## 3. Guardiano `npm run pulsante-477`

- verde: **passa** (A·B·C·D·E·F·G) su telefono e PC, compreso il tasto H al PC (`salienti → 2d → salienti`) e il fuoco oro;
- rosso `__CPM_NO_G477` (PC): **cade come deve** (H non fa niente, fuoco bordeaux);
- rosso `__CPM_NO_G490` (telefono): **cade come deve**, 18 rilievi G (area 4773 px², fondo pieno, scritta, acceso senza bordo/puntino).

## 4. Catena di chiusura

`node ci-runner.mjs giro pulsante-477 testata-475 salienti-243` + sentinelle: **20/20 verdi** su 7.999.220, nessun passo instabile
(pulsante-477 221 s · testata-475 · mappa-unica · test:logic · save-compat · replay · migrazione-194 · design-system · tema-unico ·
griglia-mobile · render-3d-023 · tunnel-285 · home-298 · web-237 · salienti-243 · career-critical · battito-264 · partita-vera ·
gk-dive-sync · schermate-97). `docs/governo/STABILITA.json` scritto dal runner non è stato committato.

## 5. Foto (`docs/collaudo-po/490-*.png`, deviceScaleFactor 2) — guardate

`490-prima-*` (rosso 490) e `490-dopo-*`, per `tel` e `pc`: `salienti-scena` (acceso, scena raggiunta dai salienti), `scena`
(a riposo, scena forzata col modo 2D), `scena-accesa` (acceso dopo un tocco nella scena). Al telefono la pillola gialla copriva un
quinto della larghezza sotto la testata; ora resta un quadratino scuro nell'angolo, col bordo e il puntino oro quando è acceso.

## 6. Residui e dubbi

1. **Tabellone dello stadio (3D)**: il quadratino può ancora sovrapporsi in parte al tabellone *dentro* lo stadio (dipende dalla camera;
   si vede in `490-dopo-tel-salienti-scena.png`). Il guardiano misura la testata del gioco e il centro della scena, non il tabellone 3D
   che si muove con l'inquadratura. Opzioni: (a, *applicata*) angolo in alto a destra, piccolo; (b) spostarlo in basso a sinistra sopra
   il pannello della giocata; (c) nasconderlo durante la scelta.
2. Le sonde girano a corpi spenti (GLB off): la resa con i corpi accesi non l'ho fotografata. Non posso confermarla.
3. `passaggio-476` non è stato rigiocato (non è nella catena richiesta): la logica del passaggio non è cambiata.

## Ramo e ultimo commit

`sviluppo/giro490-salienti-discreto` — ultimo commit: questo rapporto («Giro 490: rapporto con la catena 20/20 verde»).
