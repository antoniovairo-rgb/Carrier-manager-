# Rapporto giro 826 (PO-1020) — il censimento dei salti giudica col nero vero

Ramo `sviluppo/giro826-censimento-opacita`, da main 0b8071b. Tocca `src/12-three-match-view.jsx` (ricomposto), `tests/visual/ball-jump-census.mjs`,
nuovi `tests/visual/lib/copertura-826.mjs` e `tests/visual/censimento-opacita-826.mjs`, uno script npm, una voce nella riga src/12-13 della MAPPA.
GAME_VERSION, main e docs/governo non toccati.

## Causa
Il varco `__CPM_BJ478` e il censimento chiamavano «coperto» un salto del pallone se cadeva in `max(300, durata)` ms dal timbro dello stacco
(maschera di parete, e bit 16 dell'anello). Quella finestra conta come coperti anche i ms prima che l'animazione CSS parta, la salita (0-18%) e la
dissolvenza d'uscita (52-100%): lo stesso difetto che i giri 792 e 797 hanno tolto alla camera.

## Cosa cambia
- Il varco scrive anche `op`: opacita' calcolata di `[data-cut758]` nel fotogramma del salto (0 se lo stacco non c'e'). Solo sotto il varco di prova (`__CPM_REC`/banco), mai nel gioco normale.
- `lib/copertura-826.mjs`: coperto = `nascosto` (giro 40) oppure `op >= 0,9`; un varco senza `op` ricade sulla maschera. Il censimento la usa nella classificazione e nell'elenco «SCOPERTO».
- Il censimento stampa «nero vero misurato su N/M salti · dentro la maschera ma a nero < 0,9: K».
- Rosso `CPM_NO_G826=1` = maschera di prima.

## Misura (GLB acceso, `CPM_SCENES=6`, una corsa, CPU senza rallentamento)
- 10 salti attribuiti, nero misurato su 10/10; **2 su 10 erano «coperti» solo dalla maschera e a nero < 0,9**: ora scoperti. Prima: 0 scoperti.
- Corsa unica: non posso dire la frequenza vera, ne' se i 2 casi siano salti realmente visibili (dipende dalla fase dell'animazione); il censimento e' piu' severo, come previsto dal giro 758.

## Controlli
| Controllo | Esito |
|---|---|
| `censimento-opacita-826`, verde (A statico, B 7 casi, C varco in pagina 11/11 con `op` numerico) | ✅ |
| stesso, `CPM_NO_G826=1` | ✅ rosso: 2 casi di B falliscono (nero 0 e 0,3 dentro la maschera tornano coperti) |
| `ball-jump-census` `CPM_SCENES=6` | uscita informativa sopra (non guardiano di gate) |
| `mappa-unica` | ✅ |
| check-src / build-src | ✅ ricomposto |
Non girati qui (al trenino su GitHub): catena completa, `camera-cut-mask`, `salti-691`, `aperture-748`.

## Cosa NON cambia
Gioco normale, camera, soglie di altri guardiani, bit 16 dell'anello (resta, altri lo leggono; il censimento non lo usa piu' quando `op` esiste).

## Resta aperto
- Nel gate C il nero e' 0 su tutte le 11 voci: prova che il varco scrive `op`, non che sappia vedere un nero a 1. Il caso nero 1 e' coperto dal solo test B (logica).
- Il bit 16 dell'anello resta una maschera di parete per le coppie senza varco (esse sono gia' «non giudicate»).
