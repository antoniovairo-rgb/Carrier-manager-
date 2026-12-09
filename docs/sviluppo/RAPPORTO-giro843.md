# Rapporto giro 843 · PO-1077 — bandiere della parata coi colori del club

Base: main (7.999.278) + `sviluppo/giro838-parata-saluti`. Ramo `sviluppo/giro843-parata-bandiere`.

## Causa misurata
In `ParataBus3D` (src/16, «IL MONDO CHE SCORRE») ogni bandiera sul palo era un piano 1,9 × 1,1 con `MeshLambertMaterial` a **un solo
colore** (`homeHex` o `awayHex` alternati): 40 bandiere sulla via, 40 tele a tinta unita (guardiano, braccio rosso: 0 tele a due colori;
a schermo lo 0–1% dei pixel della tela si scosta dal colore mediano). Da lontano sembravano cartelli vuoti.

## Cosa cambia
- `telaBandiera843(c1,c2,d)` (src/16): tela disegnata su canvas 128×74 coi **due colori del club**, in quattro disegni procedurali
  scelti in modo deterministico lungo la via (mezzi verticali · tre bande · diagonale · fascia orizzontale con bordo). Nessun asset,
  nessuno stemma, nessun marchio. Una texture per coppia di colori e disegno, condivisa (al massimo 4 texture in scena).
- `coppia843(c1,c2)`: se i due colori del club sono troppo vicini (scarto di luminanza < 0,22) il secondo diventa scuro (#1f2937) o
  crema (#f1e8d8), come la folla, cosi' la bandiera resta leggibile.
- Rosso `window.__CPM_NO_G843` = tinta unita di prima.

## Cosa NON cambia
Pali, posizioni, oscillazione delle bandiere, folla, fumogeni, pullman, regia del giro 838. Nessun altro file di gioco toccato.

## Guardiano `npm run parata-843` (corpi CGTrader accesi, 412×820)
| | verde | rosso (`__CPM_NO_G843`) |
|---|---|---|
| A · tele a due colori del club (ognuno >= 15% dei pixel) | 40/40, 4 disegni | 0/40 |
| B · a schermo, pixel lontani (> 70 RGB) dal colore mediano della tela, mediana su 6 fotogrammi | 0,495 | 0,01 |
| C · coppia di colori vicini (#1d4ed8/#1e40af) separata | 0,609 | — |

B si misura ridisegnando la scena dalla sonda con la camera della regia e leggendo i pixel nello stesso istante della proiezione
(la via scorre: proiezione e foto separate non coincidevano, primo tentativo «non giudicato»). Foto prima/dopo:
`docs/sviluppo/giro843/843-bandiere-prima-dopo.png` (sopra prima, sotto dopo; sonda `tests/visual/foto-parata-843.mjs`, neutra).
Riga nella MAPPA: src/16, accanto a `parata-838`.

## Catena (solo grafica, CLAUDE.md)
- `griglia-mobile`: uscita 0, 14 schermate × 5 larghezze (le foto riscritte in docs/collaudo-grafico non sono committate)
- `design-system`: verde · `test:logic`: 51 pass, 0 fail · `save-compat`: 15 pass, 0 fail · `career-critical`: PASS
- `mappa-unica`: verde

## Aperto
- La foto mostra alcune bandiere quasi di taglio: e' l'oscillazione che c'era gia' (rotazione attorno al palo), non toccata.
- Non posso confermare la resa sul telefono di Antonio: misurato solo in headless.
