# Rapporto giro 887 — PO-1096 «Un'animazione vera del gavettone nella festa»

Ramo `sviluppo/giro887-gavettone`, base `sviluppo/giro882-festa-spogliatoio` (8d55444). GAME_VERSION e docs/governo non toccati.

## Cosa c'era (misurato sul 882)
Il compagno ballava, poi faceva la clip «mani in alto»; il secchio **compariva dal nulla** quando le sue mani erano già sopra la testa del marcatore, e ruotava da solo. Il marcatore continuava a esultare come se niente fosse. Con la camera del momento 1 chi portava il secchio stava esattamente dietro il marcatore: in foto si vedeva solo il manico.

## Cosa vedi adesso
- **0-2,0 s**: il compagno sta dietro e di lato al marcatore, fermo, col **secchio fra le mani** basso davanti alla pancia (gli altri ballano).
- **2,0-2,95 s**: lo **solleva** sopra la testa (la schiena va un poco all'indietro), sempre DIETRO la testa del marcatore.
- **2,98-3,5 s**: lo **rovescia in avanti** con slancio (la schiena va avanti): l'acqua esce dalla bocca, sale un poco e cade sulla testa del marcatore (170/170 gocce).
- **Il marcatore reagisce** quando l'acqua lo tocca: testa che si incassa (0,32 rad), brivido (9 scosse al secondo per mezzo secondo), poi **si gira a guardare chi è stato** (clip `look-over-shoulder` del pacchetto dei corpi) e da 4,35 s **ride e applaude** (`rohr-clapping-hands-up`).
- Se il marcatore è un compagno, **tu indichi e fai festa** (`rohr-pointing-up-cheering`).
- **3,75-4,35 s** il secchio vuoto torna giù al petto, a 4,85 s lo **posa a terra capovolto** e torna a ballare.
- Camera del momento 1 spostata (0,85·1,72·1,45 → fra le due teste): si vedono insieme marcatore e compagno col secchio.

Foto (banco, GLB acceso, tempo di scena fermato a 2,95 · 3,35 · 3,8 · 4,4 s, nomi di prova): `docs/sviluppo/giro887/887-sequenza-tu.jpg`, `887-sequenza-comp.jpg`.

## Come è fatto (src/16, solo dentro la festa: `F` e `_g887()`)
- Braccia del compagno: **IK a due ossa** scritto DOPO il mixer e PRIMA di `_spalle146` (che poi tiene le mani dove le mette la posa); gomiti in fuori e un po' in basso; il polso segue l'avambraccio.
- La presa si calcola dalla spalla del compagno e dalla testa del marcatore: in alto il braccio arriva **quanto può** (0,985 della portata), 0,50 m dietro la testa (0,46 mentre versa).
- Il **secchio si mette fra le mani VERE dopo spalle e suola**: non può staccarsi dalle mani. La presa scorre dal bordo (portato) verso il fondo (alzato), come si fa davvero.
- Gambe: la clip `idle` del pacchetto fa un passo (piede a 0,34 m da terra, misurato): il compagno usa `rohr-standing-clapping` a 0,55, gambe ferme (piedi a 0,12 in tutti i campioni), braccia dall'IK.
- «Pose passate da `_aTerra366`»: come nel 882, `_aTerra366` vive dentro ThreeMatchView (src/12) e non si raggiunge da qui; la stanza ha `terra()` (giro 854), che rimette la suola sul pavimento a ogni fotogramma. Misurato: 0 correzioni oltre 1,5 m/s (massima 0,13 m/s). Le spalle passano da `_spalle146` a ogni fotogramma (dopo IK e pieghe).
- Rosso `window.__CPM_NO_G887`: la festa del 882 com'era.

## Guardiano `npm run gavettone-887` (riga src/16 della MAPPA, prima di festa-882)
Tempo di scena vero (≈7 fotogrammi al secondo sul banco), due aperture per braccio.
| controllo | tu | compagno |
|---|---|---|
| PRESA (visibile da 0 s, polsi alla larghezza della presa ±0,10) | 0 s · 0,040 | 0 s · 0,046 |
| ALZA (≥ 0,6 m) | 1,16 → 2,09 | 1,15 → 2,07 |
| ROVESCIA (≥ 1,5 rad, bocca ≥ 0,15 sopra la testa, gocce ≥ 60%) | 2,65 · 0,34 · 170/170 | 2,65 · 0,38 · 170/170 |
| TESTA (secchio a ≥ 0,11 m dal centro della testa) | 0,135 | 0,162 |
| SCHIENA (indietro ≤ -0,08, avanti ≥ 0,06) | -0,12 · 0,10 | -0,12 · 0,10 |
| REAZIONE (incassa, brivido, si gira, ride; tu indichi) | 0,32 · 0,079 · sì · sì | 0,32 · 0,077 · sì · sì · indichi |
| POSA (a terra capovolto) | 0,16 m | 0,16 m |
| TERRA (scatti suola, spalle) | 0 · sì | 0 · sì |

Esito: `PASS (verde VERDE · rosso ROSSO su PRESA/ALZA/REAZIONE/POSA)`. Sonda `misura-887.mjs` (tempi di scena fermi, foto, `CPM_ROSSO=1`).

## Catena
check-src identico al ricomposto · mappa-unica verde · test:logic 51/0 · **festa-882 banco PASS** (con `CPM_NO_VERA=1`: SECCHIO verde, bocca 0,34, gocce 170/170). Nessuna modifica a UI, salvataggio o carriera.
**Non girati qui (al trenino su GitHub Actions)**: festa-882 con la partita vera, pelle-240, spogliatoio-854, spogliatoio-879, cerimonie, catena completa. Su questi non posso confermare l'esito finché la corsa non torna.

## Scelte notturne (la più prudente)
1. Nessuna clip nuova da scaricare: si usano solo clip già caricate dalla stanza (pacchetto dei corpi + rohr).
2. Reazione «si gira a guardare» invece di «mani in testa»: `missed-chance` (provata) piega il marcatore in avanti con le mani sulle ginocchia e la testa avanza di 0,3 m verso la camera, il volto sparisce.
3. Secchio un po' più piccolo (scala 1,1 invece di 1,6: raggio 0,19 m, come un secchio vero) perché le mani lo tengono ai fianchi.
4. L'acqua parte con un arco: con braccia vere il secchio non può stare sopra la testa di un marcatore alto 1,86 senza toccarla.

## Cosa resta aperto
- Le gocce sono piccole (0,075): nella foto a 412 px si vedono poco. Non le ho toccate (fuori ambito).
- La presa: i polsi stanno 2-5 cm dentro la larghezza del bordo (la regola delle spalle li sposta un poco); da vicino le mani toccano il secchio, non lo «afferrano» con le dita.
- Non provato su telefono vero; la scena gira a tempo d'orologio e sul banco a ~7 fps.
- Voce nuova: «Gocce del gavettone più grandi o a getto (si vedono poco sul telefono)».
