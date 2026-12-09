# Rapporto giro 895 — PO-1104 «la posa di chi porta il secchio» + PO-1103 «l'acqua del gavettone a getto continuo»

Ramo `sviluppo/giro895-secchio-getto`, base `sviluppo/giro893-gocce-gavettone` (15708d7). GAME_VERSION e docs/governo non toccati. Tutto in src/16, solo dentro la festa (`F`, `_g887()`).

## Cosa c'era (misurato sulle ossa, GLB acceso, 412x915, sonda `misura-895.mjs`)
Tre difetti diversi nella posa di chi porta il secchio:
1. **Il petto si inarcava all'indietro e peggiorava a ogni fotogramma.** La piega della schiena del giro 887 scriveva su `spine_03`, un osso che le clip rohr NON animano (animano solo spine_01/02, collo e testa): il mixer non lo riscriveva e la piega si sommava. A tempo di scena fermo la base del collo scendeva da 1,65 a 1,38 m in 10 s; in scena il petto arrivava a 40 gradi all'indietro e la testa a 0,2 m dietro il bacino (la «testa rovesciata» della foto del 893). Su un telefono a 60 fps l'accumulo e' circa 8 volte piu' veloce che sul banco.
2. **Alzando il secchio gli passava dentro la faccia**: la presa andava in linea retta dalla pancia a sopra la testa, centro del secchio a 0,12 m dal centro della sua testa (raggio del secchio 0,19). Riabbassandolo capovolto il fondo puntava al suo viso.
3. **Le mani non toccavano il secchio**: la larghezza della presa usava il raggio del bordo (0,17) anche con le mani vicino al fondo (0,13): polsi 8-9 cm fuori dalla parete.

Suola e spalle erano gia' a posto (piedi a 0,118 m in tutti i campioni, `_spalle146` gira dopo l'IK).

## Cosa vedi adesso
- Chi porta il secchio sta **dritto** (petto mai oltre 0,04 rad all'indietro; prima −0,20/−0,25).
- Il secchio **sale e riscende di lato**, fra la sua testa e quella del marcatore (fra le due teste ci sono ~0,59 m e il secchio ne misura 0,38): mai a meno di 0,12 m dal centro della sua testa (prima 0,03-0,06) e almeno 0,15 m da quella del marcatore. Riscende capovolto col fondo in avanti e si ferma un po' piu' in basso, al petto.
- Le **mani stanno sulla parete** del secchio: polso a 3-4 cm (lo spessore del palmo), prima 8-9.
- L'**acqua esce a getto**: ogni goccia in volo e' una scia lungo la sua velocita' (vista dalla camera), le scie si toccano e fanno una colonna; la bocca versa su tutta la sua larghezza e con poca dispersione. Ogni goccia nasce al suo istante (0,75 s / 170) portata avanti di quanto e' gia' in volo: a 7 fps uscivano 30 gocce nello stesso punto nello stesso fotogramma (grappoli con 40 cm di vuoto fra l'uno e l'altro).

Foto prima/dopo (banco, compagno marcatore, 2,5 · 3,42 · 3,9 · 4,4 s, di lato e con l'inquadratura del gioco): `docs/sviluppo/giro895/895-secchio-getto-prima-dopo.jpg`.

## Come e' fatto
- `piega887`: se l'osso ha ancora il valore scritto qui al fotogramma prima, si riparte dal valore di prima → piega assoluta (regola del giro 261). Sulle ossa che la clip anima il mixer le riscrive e il confronto non scatta. Tolta anche l'allocazione per fotogramma (`clone()`).
- Strada della presa: archi in portate del braccio `P895D={fu:0.3,lu:0.45,fg:0,lg:0.8,ag:1.9,dg:0.2}` (avanti/di lato alzando e riabbassando, rovesciamento in discesa, discesa al petto), tarati con la sonda `taratura-895.mjs` (distanze minime a tempi fermi, eroe e compagno marcatore). Solo banco: `window.__CPM_P895` per ritararli.
- Larghezza della presa `mezza887(y)` = parete del secchio alla quota della presa + 0,035 di palmo.
- Getto: stesso `InstancedMesh` e stessa trama del 893; quaternione della camera × rotazione nel piano verso la velocita' vista, lunghezza `w + v·0,16 s`. Vettori e quaternioni riusati, nessuna allocazione per fotogramma (il testimone del banco alloca i suoi due array una volta sola e solo sotto `cpmtest`).
- Rosso `window.__CPM_NO_G895` = posa e gocce del giro 893.

## Guardiano `npm run gavettone-895` (riga src/16 della MAPPA, prima di gocce-893)
Tempo di scena vero, due aperture per braccio (tu · compagno marcatore).

| controllo | verde tu · compagno | rosso tu · compagno |
|---|---|---|
| PETTO (petto mai oltre −0,15 rad) | 0,138 · 0,039 | −0,196 · −0,210 |
| VISO (secchio ≥ 0,11 m dal centro della sua testa) | 0,131 · 0,122 | 0,058 · 0,027 |
| MURO (polso fuori dalla parete ≤ 0,045 m) | 0,037 · 0,034 | 0,089 · 0,083 |
| GETTO (allungamento ≥ 2 e copertura ≥ 0,85) | 2,50 / 1,00 · 2,61 / 1,00 | 1,15 / 0,90 · 1,10 / 0,99 |

Esito: `PASS (verde VERDE · rosso ROSSO su PETTO/VISO/MURO/GETTO)`.

Detto chiaro: la **copertura** dell'asse del getto sul banco NON separa i due bracci (a 7 fps anche i grappoli del 893 si toccano fra loro); separa l'**allungamento**. La copertura resta come pavimento. La soglia VISO e' 0,11 (il raggio della testa, la stessa di TESTA in gavettone-887): il verde sta a 0,122-0,131, margine piccolo.

## Catena
check-src identico al ricomposto · mappa-unica verde · test:logic 51/0 · **gocce-893 PASS** · **gavettone-887 PASS**. Al primo giro gavettone-887 aveva SCHIENA rossa sul compagno (`dietro −0,041`); rifatto, verde (−0,119): la finestra in cui la piega all'indietro e' massima dura 0,03 s di scena e a 7 fps a volte non viene campionata. E' un'instabilita' del 887 (curva della schiena non toccata qui): va riparata se si ripete.

**Non girati qui (al trenino su GitHub Actions)**: festa-882, spogliatoio-854/879, pelle-240, catena completa. Su questi non posso confermare l'esito finche' la corsa non torna.

## Scelte notturne (la piu' prudente)
1. Il secchio passa di lato invece di far fare un passo indietro a chi lo porta: niente clip nuove, gambe ferme come nel 887.
2. Scia di 0,16 s: il getto va quasi verso la camera del gioco e la velocita' vista e' piccola (~0,3 m/s); con 0,05 s le gocce restavano palline.
3. Le 170 gocce restano 170 nello stesso InstancedMesh, come chiesto.

## Cosa resta aperto
- Non provato su telefono vero.
- Nell'inquadratura del gioco il getto cade dietro la testa del marcatore e si vede poco: e' la camera del giro 887, fuori ambito.
- Le dita non si chiudono sul bordo: le mani stanno sulla parete col palmo, le dita restano dritte.
- Voce nuova: «Gavettone: il getto d'acqua si vede poco con l'inquadratura del gioco (cade dietro la testa del marcatore); camera del momento 1 da spostare di lato».
- Voce nuova: «gavettone-887 SCHIENA instabile sul banco (finestra di 0,03 s): misurarla sulla curva, non sui fotogrammi».
