# Giro 504 — PO-715 seguito: la torre perimetrale si alza sopra la tribuna

**Domanda del giro 497:** «La torre "perimetrale" è bassa (0,7 dell'altezza standard): la testata moderna sta subito sopra il tetto
della tribuna e la torre centrale sembra appoggiata sul tetto. Se serve, è un ritocco di una riga.» — **Decisione PO 01/12: «Sì, alzala».**

## Cosa ho misurato prima di toccare (sonda nuova `tests/visual/misura-504.mjs`)
Partita vera (`openMatch`), corpi GLB accesi, ora congelata (`__CPM_TOD`), stadio forzato. Testimone di sola prova
`__CPM_TORRI504(camera)` (src/12, solo `?cpmtest=1`): per ogni testata, il **colmo** di ciò che le sta davanti verso il campo
(raggi verticali dall'alto su 13 punti fra il palo e 18 u verso il centro, esclusi torre, aloni e sprite), la **quota** del fondo
della testata sopra quel colmo in metri di scena e la stessa quota in **frazione del quadro** (fondo testata contro il punto più
alto del colmo sullo schermo: > 0 = la testata si stacca dal tetto). Tre camere: TV di misura (`CAM497`), bassa da bordo campo
(`CAM504B`, 9 m d'altezza, guarda il lato lungo lontano) e quella disegnata dal gioco.

Le torri d'angolo stanno su angoli aperti (colmo 0,5-3 m): erano già libere. Il difetto è delle **due centrali**, dietro le tribune
dei lati lunghi:

| Torri centrali | colmo davanti | prima (497): quota | dopo: quota | quadro TV prima → dopo | camera bassa prima → dopo |
|---|---|---|---|---|---|
| comunale, telefono e PC | 14,1 m | **+2,5 m** | **+8,3 m** | 0,025-0,032 → 0,079 (PC) / 0,099 (tel) | 0,020-0,025 → 0,079-0,099 |
| spagnolo, telefono (2 anelli) | 20,5 m | **−3,8 m (nascosta)** | **+8,3 m** | −0,043/−0,054 → 0,075-0,093 | −0,059/−0,074 → 0,068-0,085 |
| spagnolo, PC (3 anelli) | 27,0 m | **−10,3 m (nascosta)** | **+8,3 m** | −0,111 → 0,071 | −0,129 → 0,065 |

La seconda centrale del comunale ha davanti una tribuna più bassa (12,0 m): +4,6 m prima, +10,3 m dopo.
Nello spagnolo la torre del 497 non era «appoggiata»: era **sotto** il tetto, quindi da quei lati non si vedeva affatto.

## Cosa cambia (src/11 `buildStadium`, solo torri `perimetrali`)
- Un fattore fisso non basta: il colmo va da 14 a 27 m secondo lo stadio **e il dispositivo** (lo spagnolo ha 2 anelli al telefono,
  3 da PC). L'altezza della torre si misura alla **costruzione** sul colmo vero delle tribune già costruite davanti a ogni palo
  (78 raggi una volta sola; 8-104 ms misurati sul banco software, una volta per partita; **nessun lavoro per fotogramma**):
  fondo della testata ≥ colmo + 0,35 dell'altezza standard (8,4 m), mai più basso di prima, mai oltre 1,5 volte lo standard.
  Comunale 16,8 → 22,5 m · spagnolo telefono 16,8 → 28,9 m · spagnolo PC 16,8 → 35,4 m.
- Si allunga solo il fusto (stessa `CylinderGeometry`, altezza diversa): **oggetti e triangoli delle torri identici** (30 oggetti,
  1.284 triangoli, misurati col costo strutturale del 497 in entrambi i bracci). Posizioni dei pali identiche (`__CPM_PALI69`).
- **Luci vere (Spot+Point) e alone salgono con la torre** (seguono `floodH2` come prima). Più in alto la luce cade meno di sbieco
  sul prato e il prato si schiarirebbe (Lambert): l'intensità di ogni luce è **compensata** (`_k504`) perché al centro del campo
  l'irradianza resti quella del 497, con la formula di three r128 senza luce fisica (coseno d'incidenza × (1−d/distanza)^decadimento).
  Fattori: comunale Spot 0,83 / Point 0,81 · spagnolo telefono 0,72 / 0,69 · spagnolo PC 0,66 / 0,61. Testimone `__CPM_LUCI504`.
- Rosso `window.__CPM_NO_G504`: l'altezza e le intensità del giro 497.
- Fuori ambito, non toccati: torri `traliccio`, `angolari_alte`, `tetto`, `legacy`; la serata (src/16); la geometria della testata.

## Illuminazione del campo (misurata e dichiarata)
Luminanza media del prato nelle foto TV del comunale (stessa camera, tre zone del prato lontane dai giocatori), prima → dopo:
**notte −1,3 % · −2,4 % · +0,1 %**, **giorno −0,1 % · 0,0 % · −0,2 %**. La compensazione tiene il centro; ai bordi del campo la luce
più alta e più debole lascia un'ombra di 1-2 % di notte. Lo spagnolo non l'ho fotografato per la luminanza: i fattori sono più
forti (0,61-0,72), lo dichiaro come non misurato a pixel.

Guardiani di luce/colore a ora congelata (sul build del commit): `colori` · `colori-286` · `notte-206` · `notte-359` · `stadi-064`:
**verdi**. `stadi-071`: rosso alla prima prova («arena: 300 draw call oltre il tetto 299», mediane di 40 fotogrammi con forbice
275-329), **verde alla seconda** (arena 273, tetto 328): instabile, e l'arena ha le torri `tetto`, ramo che il giro non tocca.
Lo segnalo, non l'ho riparato.

## Invariante tunnel (245/285)
I pali non si spostano (stesse posizioni nei due bracci, giudicato dal guardiano); le due centrali stanno a x 0 ma **dietro** le
tribune (z ±59,5…±61,5), fuori dal bordo campo. `tunnel-245`: **verde** e i due rossi cadono. `tunnel-285` e `render-3d-023`:
nella catena (sotto).

## Guardiano `npm run torri-504`
Partita vera, GLB acceso: comunale di NOTTE da PC e spagnolo di GIORNO da telefono 412×915. Verde: le due centrali ≥ 6 m sopra il
colmo; testata centrale in quadro staccata dal tetto ≥ 0,05 del quadro (camera TV) e ≥ 0,04 (camera bassa); luci compensate
(0 < k < 1); pali, oggetti e triangoli delle torri identici al rosso. Il rosso `__CPM_NO_G504` deve cadere (quota < 6 m).
«Non giudicato» = rosso. Esito: verde, il rosso cade (comunale 2,53/4,61 m, spagnolo −3,84 m). Riga della MAPPA: quella di
`torri-497` (`src/01|src/1[178]`). `torri-497` resta valido (non giudica l'altezza).

## Catena
`node ci-runner.mjs giro torri-504` (guardiano + 17 sentinelle) dentro il turno, sul build del commit (GAME_VERSION non toccata,
7.999.221): **18/18 verdi**, nessuno instabile — `torri-504` · `mappa-unica` · `test:logic` · `save-compat` · `replay` ·
`migrazione-194` · `design-system` · `tema-unico` · `griglia-mobile` · `render-3d-023` · `tunnel-285` · `home-298` · `web-237` ·
`career-critical` · `battito-264` · `partita-vera` · `gk-dive-sync` · `schermate-97`.
Nota: a metà lavoro il contenitore è stato riavviato (uptime 0); il lavoro era su disco, l'ho messo subito in un commit e ho rifatto
dall'inizio i guardiani interrotti (`stadi-071`, `tunnel-245`). La catena è partita dopo il riavvio ed è arrivata in fondo.

## Foto (`docs/collaudo-po/504-*`, comunale, partita vera)
- `504-{prima,dopo}-{notte,giorno}-pc.webp`: camera TV di misura, inquadratura disegnata dal gioco (quadro dell'eroe acceso).
- `504-{prima,dopo}-{notte,giorno}-tel.webp`: la stessa scena al telefono 412×915.
- `504-{prima,dopo}-{notte,giorno}-tel-torri.webp`: telefono col quadro dell'eroe spento (`__CPM_NO_G96D2`, solo per la foto) per
  inquadrare la torre centrale del lato lontano, come nel 497.

## Cosa si vede ancora male (onesto, guardando le foto)
1. **Al telefono, nell'inquadratura che il gioco disegna davvero, le torri restano fuori quadro**: il quadro dell'eroe ruota la scena
   verso il giocatore e la tribuna riempie lo schermo stretto. Il miglioramento si vede da PC e, al telefono, solo con la vista
   delle torri (foto `-tel-torri`): lì il fusto ora si legge per intero sopra la scritta dello stadio, prima spuntava appena.
2. **Le torri d'angolo, alte quanto le centrali, da PC arrivano a ridosso del bordo alto del quadro** nella camera TV di misura:
   la testata è intera ma sopra non resta cielo. Ho tenuto una sola altezza per stadio (geometrie condivise del 497, nessuna geometria nuova); se il PO le vuole
   più basse degli angoli servirebbe un secondo fusto.
3. **Nello spagnolo da PC la torre arriva a 35 m** (2,1 volte il 497) per superare tre anelli: è giusta per la proporzione col tetto,
   ma è la torre più alta del gioco dopo le `angolari_alte`; le luci sono compensate al centro, ai bordi il prato può essere 1-3 %
   più scuro (non misurato a pixel in quello stadio).
4. **Camera di gioco**: la sonda la legge 2,5 s dopo l'apertura e capita a volte in gioco fluido (campo 2D) e a volte in un
   highlight: quel numero non è confrontabile fra bracci e il guardiano non lo giudica; le foto «di gioco» non le ho tenute per lo
   stesso motivo. Le misure in quadro sono della camera TV e della camera bassa.
5. Di giorno resta l'alone sulla testata (già segnalato nel 497): con la torre più alta si nota un po' di più contro il cielo.
