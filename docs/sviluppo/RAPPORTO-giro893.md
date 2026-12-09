# Rapporto giro 893 — PO-1102 «Nel gavettone le gocce d'acqua sono troppo piccole sul telefono»

Ramo `sviluppo/giro893-gocce-gavettone`, base `sviluppo/giro887-gavettone` (bb58ea6). GAME_VERSION e docs/governo non toccati.

## Cosa c'era (misurato a 412x915, GLB acceso, tempo di scena vero)
Le gocce erano punti (`T.Points`, 0,075 m con attenuazione) con una trama che sfuma dal centro: il **nucleo pieno** (alfa ≥ 0,5) di una goccia in quadro misurava **7,5-8,7 px** di schermo, e il colore quasi bianco spariva sulle maglie a righe bianche.

## Cosa vedi adesso
Ogni goccia è un quadratino rivolto alla camera largo **16 px di schermo a qualunque distanza**: nucleo pieno **13,6 px** (tutte le 170 gocce, misurato), centro chiaro e **bordo azzurro** che si legge anche sul bianco. In volo la goccia si allunga un poco con la velocità, a terra si schiaccia.
Foto prima/dopo (stesso istante, 3,42 s di scena): `docs/sviluppo/giro893/893-gocce-prima-dopo.jpg`.

## Come è fatto (src/16, solo dentro la festa)
- Le 170 gocce sono **un solo `InstancedMesh`** (una chiamata di disegno); la fisica del giro 882/887 (posizioni, velocità, gocce sulla testa, pozza) è invariata.
- `gocce893()` gira dopo la camera e prima del disegno: lato in metri = `PX893 × 2·tan(fov/2) × profondità / altezza della tela`. Vettori e matrice riusati: **nessuna allocazione per fotogramma** (geometrie del renderer 82 → 82 fra due istanti).
- Rosso `window.__CPM_NO_G893`: i punti del giro 882.

## Guardiano `npm run gocce-893` (riga src/16 della MAPPA, prima di gavettone-887)
| controllo | verde | rosso |
|---|---|---|
| NUCLEO (goccia più piccola in quadro ≥ 12 px) | 13,6 | 7,5 |
| QUADRO (≥ 30 gocce in quadro) | 170 | 170 |
| ISTANZE (InstancedMesh, geometrie ferme) | sì · 82=82 | no |
Esito: `PASS (verde VERDE · rosso ROSSO su NUCLEO/ISTANZE)`.

## Catena
check-src identico al ricomposto · mappa-unica verde · test:logic 51/0 · gavettone-887 verde (tu e compagno: 170/170 gocce sulla testa).
**Non girati qui (al trenino su GitHub Actions)**: festa-882, spogliatoio-854/879, pelle-240, catena completa. Su questi non posso confermare l'esito finché la corsa non torna.

## Scelta notturna
16 px di lato (nucleo ~14 px): visibili senza coprire i volti. Se ad Antonio sembrano ancora piccole o troppo «palline», si cambia una costante (`PX893`).

## Cosa resta aperto
- Non provato su telefono vero.
- Nella foto a 3,42 s chi porta il secchio ha una posa strana (secchio davanti al viso del compagno 8): è del giro 887, fuori ambito.
- Voce nuova: «Acqua del gavettone a getto continuo (gocce che si fondono in una colonna) invece di palline separate».
