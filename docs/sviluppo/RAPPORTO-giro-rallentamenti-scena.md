# Rapporto: liberare la scena 3D tra una partita e l'altra (10/12/2026)

Voce nuova: «Dopo diverse partite tende molto a rallentare e a bloccare il cellulare» (Antonio, 10/12 18:13) — parte A del rapporto
`giri/rallentamenti/RAPPORTO-rallentamenti.md`: la scena della partita finita non veniva liberata. Ramo `claude/project-thread-61poin`, base main 593bf15 (7.999.281). Modello: Opus.

## Causa (MISURATA)
Sonda `memoria-275` + snapshot dell'heap all'avvio della 2ª partita, tolti gli agganci di collaudo, letto con `lib/heap-retainers.mjs`
(bersaglio `prop:overrideMaterial,autoUpdate,fog` = le scene). Catena della scena vecchia:

`_GEO581` (WeakMap dei pantaloni, src/12) → geometria derivata → buffer WebGL → contesto WebGL → tela della partita finita →
ascoltatore `webglcontextlost` (giro 7.535, src/12) → ambito dell'effetto di `ThreeMatchView` → `scene` (con renderer, corpi, mixer).

I due ascoltatori del contesto grafico aggiunti dal 7.535 non venivano mai tolti allo smontaggio; essendo funzioni scritte dentro
l'effetto, trattenevano tutto il suo ambito. Bastava che qualunque risorsa in cache tenesse in vita la tela (qui `_GEO581`).

## Cosa cambia
- src/12: i due ascoltatori hanno un nome e si tolgono nello smontaggio, PRIMA della perdita forzata del contesto
  (in piu': la perdita forzata non chiede piu' un ripristino a una vista smontata). Rosso `__CPM_NO_GLOFF` (comportamento di prima).
- `tests/visual/memoria-275.mjs`: con `CPM_PARTITE275=3` la sonda moriva alla 2ª partita (tolti gli agganci, niente autoplay); ora
  toglie gli agganci all'avvio dell'ULTIMA partita e giudica quella. Con 2 partite (guardiano) il comportamento non cambia.
- `lib/heap-retainers.mjs`: legge snapshot da 1 GB (prima: «Invalid array length»).
- `package.json`: `memoria-275:rossogl` (braccio rosso).

## Cosa NON cambia
Aspetto del gioco, cache delle maglie (`_kitTexCache`, altro giro), ripresa dal background (altro giro), GAME_VERSION, docs/governo.

## Numeri (Chromium headless, GC forzato, tappa «senza agganci __CPM»)
| tappa | heap dopo GC | Object3D | Scene | Renderer | Corpi animati |
|---|---|---|---|---|---|
| avvio 1ª | 298-313 MB | 13.297 | 1 | 2 | 869 |
| avvio 2ª, PRIMA | 581 MB | 26.645 | 2 | 3 | 1.846 |
| avvio 2ª, DOPO | 380-398 MB | 13.501 | 1 | 2 | 883 |
| avvio 3ª, DOPO | 422 MB | 13.481 | 1 | 2 | 883 |

- `npm run memoria-275`: ✅ PASS (scene 1 · renderer 2→2 · corpi 869→883 · 380 MB).
- Braccio rosso `npm run memoria-275:rossogl` (`__CPM_NO_GLOFF`): ✅ ROSSO come atteso (scene 2 · renderer 2→3 · corpi 869→1846 · 590 MB).
- La 3ª partita non cresce piu' di una scena intera (+13.000 oggetti, +215 MB prima): oggetti 3D come la 1ª.

## Cosa resta aperto
- Heap ancora +80/+120 MB fra 1ª e 2ª/3ª partita, con le tele (canvas) 178 → 243: e' coerente con `_kitTexCache` (parte B del
  rapporto, altro giro), non misurato qui.
- Le tappe CON gli agganci di collaudo restano a 2 scene: sono gli agganci `window.__CPM*` (solo `?cpmtest=1`), come da giro 53.
- Catena completa e trenino NON girati in sessione (pausa crediti): li fa il treno su GitHub Actions. Girati: build-src, check-src, memoria-275 verde e rosso.
- Sul telefono non posso confermarlo: la misura e' su Chromium headless; il confronto fra tappe regge, i MB assoluti no.
- Il «tiro alla fune» del ripristino del contesto sul telefono (7.535) e' intatto finche' la vista e' montata.
