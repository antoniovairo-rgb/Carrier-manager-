# Rapporto giro 931 — PO-1128 «alzare la presa del secchio nel gavettone perché si veda la colonna d'acqua»

Ramo **`claude/project-thread-1frrmw`**, base `sviluppo/giro930-getto-inquadratura` (18ab231). GAME_VERSION e docs/governo non toccati. Codice solo in src/16 (festa dello spogliatoio, gavettone); CARRIER-MANAGER-AV.html ricomposto (`check-src` identico al ricomposto).

## Cosa c'era (misurato sulle ossa e dalla camera disegnata)
Sonda nuova `tests/visual/misura-931.mjs` (GLB acceso, 412x915, tempi di scena fermi, camera `D.cam` quella passata a `renderer.render`):
- col braccio tutto in alto le mani di chi porta il secchio arrivano a **1,97-1,98 m**; la cima del cranio del marcatore (CR930) sta a **1,98-2,00 m** (tu, 1,79) e 1,92 (compagno, 1,70). Il compagno che porta il secchio e' piu' basso (1,70) e il braccio e' gia' disteso: la presa del giro 895 non poteva salire di piu';
- versando (3,35-3,8 s), il **bordo basso della bocca stava 13-21 cm SOTTO la cima del cranio** e il centro della bocca solo 1-5 cm sopra;
- gocce fra bocca e cima della testa: **0** in ogni fotogramma; gocce sopra la testa 2-8, la piu' alta a ~1 raggio della testa sullo schermo.

In piedi il secchio non puo' stare sopra la testa: te l'ho chiesto con una scheda e hai scelto **«Punte dei piedi e acqua lanciata»** (09/12, 08:39).

## Cosa vedi adesso
- Chi porta il secchio **sale sulle punte** mentre lo alza (caviglia +7 cm, la suola resta a terra) e le mani arrivano a 2,05 m; quando riabbassa il secchio torna sui talloni.
- Versa con uno **slancio**: l'acqua esce dalla bocca, sale sopra la testa e ricade sulla cima del cranio. Sopra la testa ci sono **34-36 gocce in volo** per fotogramma (erano 2-10) e la colonna arriva a **~4 raggi della testa** sopra la cima sullo schermo (era ~1,2).

Foto dallo schermo vero, tu a 3,5 e 3,8 s e compagno a 3,8 s, prima/dopo: `docs/sviluppo/giro931/931-colonna-prima-dopo.jpg`.

## Come e' fatto (src/16)
- `P931D={lift:0.075,fi:0.37,ap:0.7}` (solo banco `window.__CPM_P931` per ritararli), interruttore `_g931()`.
- **Punte**: in `gav887Prima`, `u.punte931 = lift·alt/1,8` in rampa da `su0` (0,6 s) e giu' con `kg`; piede steso (`piega887` su foot_l/r di `fi`) e dita piatte (ball_l/r di −fi). `terra()` mette la caviglia a `suola + punte931` (vale solo per chi ha `punte931`). `fi` tarato sui vertici della suola: a riposo 0,008 m, sulle punte 0,005 (con 0,55 le dita entravano 2,4 cm nel pavimento).
- **Slancio**: apice del getto `hy+0,70` (era `hy+0,32`), mira invariata (cima del cranio, giro 930).
- **Urto sul cranio**: con lo slancio le gocce cadono a ~3 m/s, 15 cm per passo da 0,05 s, piu' del raggio del cranio (0,13): l'urto veniva trovato DENTRO la testa, spesso sotto il centro (CIMA di gavettone-930 scendeva a 0,49-0,52). Ora il punto d'urto torna all'ingresso sulla sfera lungo il passo (segmento-sfera) e lo spruzzo parte dalla superficie: CIMA 0,92-0,98. Prima di trovarlo ho provato a mirare avanti (la testa che si incassa): misurato, non cambiava niente (0,51-0,55), l'ho tolto.
- Rosso `window.__CPM_NO_G931` = il giro 930.

## Guardiano `npm run gavettone-931` (riga src/16 della MAPPA, prima di gavettone-930; ~40 s)
| controllo | verde tu · compagno | rosso tu · compagno |
|---|---|---|
| PUNTE (caviglia ≥ 0,05, suola fra −0,02 e 0,03) | 0,071 / 0,005 · 0,070 / 0,005 | 0 · 0 |
| COLONNA (≥ 20 gocce sopra la testa, ≥ 2 raggi sullo schermo) | 36,3 / 3,98 · 34,3 / 4,27 | 10,3 / 1,27 · 1,7 / 1,22 |
| ERRORI | 0 | 0 |

Esito: `PASS (verde VERDE su PUNTE/COLONNA · rosso ROSSO su PUNTE e COLONNA)`.

## Catena (solo src/16, festa)
check-src identico · mappa-unica verde · test:logic 51/0 · **gavettone-931 PASS** · **gavettone-930 PASS** (CIMA 0,97 · 0,94; DAVANTI 0,304 · 0,278) · **gavettone-895 PASS** · **gavettone-887 PASS** (ROVESCIA: bocca 0,58 sopra l'osso head; punte931 0,07) · **spalle-146 verde** (e i due rossi cadono).

**Non girati qui (al trenino su GitHub Actions)**: gocce-893, festa-882, spogliatoio-854/879, pelle-240, catena completa. Su questi non posso confermare l'esito finche' la corsa non torna.

## Scelte prudenti
1. Ho cambiato solo chi porta il secchio (piedi e altezza del corpo) e il volo dell'acqua; scena, camera, posizioni e tempi del 887/895/930 invariati.
2. Il secchio da solo sale di ~7 cm: il bordo basso della bocca resta comunque sotto la cima del cranio quando versa. La colonna che si vede e' quella dell'acqua lanciata, non un secchio sopra la testa (per quello serviva la panca, scartata nella scheda).

## Cosa resta aperto
- Non provato su telefono vero.
- Lo slancio e' lungo: l'acqua resta in aria fino a ~4,1 s, quando il secchio e' gia' stato riabbassato (a 4,0 s la colonna e' ancora sopra la testa). Se ti sembra troppo, `ap` 0,5 accorcia il volo (CIMA 0,65 misurato prima della correzione dell'urto).
- Voce nuova: «Gavettone: valutare un'altezza dello slancio piu' bassa (ap 0,5-0,6) dopo averlo visto sul telefono».
