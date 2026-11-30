# Giro 492 — PO-715: porte e riflettori della serata di presentazione

**Nota del PO:** «serata presentazione, le porte non sono posizionate bene ed i riflettori si vedono male»
(foto `docs/collaudo-po/221-serata-porte-riflettori.webp`, 7.999.221, PC, «Augusta Stadion», stagione 3).

## Misura (sonda `tests/visual/misura-492.mjs`, FC Augsburg, stagione 3, notte congelata, corpi GLB accesi)

| | prima (rosso `__CPM_NO_G492`) | dopo |
|---|---|---|
| Linea di fondo dipinta sul prato della serata | x ±51 (laterali ±33) | x ±48,6 (laterali ±33,2), come la partita |
| Pali delle porte | x ±48,6 | x ±48,6 (invariati) |
| Scarto porta ↔ linea di fondo | **2,4 m dentro il campo**, 20-30 px a schermo (PC), 23-44 px (telefono) | **0 m · 0 px** |
| Rotazione della porta | 0° | 0° |
| Torre dei riflettori (stadio «legacy») | palo + braccio + 3 scatole bianche piatte | fusto rastremato + testata scura a volume con lampade tonde |
| Altezza apparente della testata (PC) | 0,015 del quadro | 0,041 del quadro |
| Aloni notturni | 0 | 4 (uno per torre) |

**Causa:** le porte di `buildStadium` stanno sulla linea di porta della partita (±48,6, `_GLX` in src/12, 7.8.14);
la serata dipinge un suo prato e metteva la linea di fondo a ±51. La porta non era ruotata (0°): la «stortura»
della foto è la porta fuori dalle righe, a metà dell'area piccola. I riflettori erano la torre «legacy» e la
serata non dichiarava la notte, quindi niente aloni.

## Cosa cambia
- `src/16` (serata): il prato usa le righe della partita (fondo ±48,6, laterali ±33,2, aree 16,5/5,5 m, dischetto a 11 m).
- `src/11` (`buildStadium`): con `stadCfg.fari492` (passato SOLO dalla serata) la torre è quella moderna del 23/09;
  la serata passa anche `notte206` (aloni). Le luci vere (Spot+Point) sono le stesse: nessun costo di luce in più
  sul telefono; due draw call in più per torre (testata + lampade istanziate). Partita invariata.
- Fuori ambito: le torri «legacy» della PARTITA restano quelle di prima (vedi domanda).

## Guardiano
`npm run serata-492` (PC, GLB acceso, notte): porte entro 0,05 m / 3 px dalla linea di fondo e ruotate ≤ 0,5°,
un alone per testata, testata ≥ 0,03 del quadro. Rosso `__CPM_NO_G492` deve cadere su porte (≥ 2 m) e aloni (0).
Esito: verde, rosso cade. Riga della MAPPA: `src/16`.

## Catena (grafica + guardiani della serata, nel turno)
mappa-unica · test:logic · save-compat · design-system · griglia-mobile · career-critical · serata-314 · serata-261 · pelle-240: tutte verdi.

## Foto
`docs/collaudo-po/492-serata-prima-pc.webp` / `492-serata-dopo-pc.webp` (stessa inquadratura della foto del PO)
`docs/collaudo-po/492-serata-prima-tel.webp` / `492-serata-dopo-tel.webp` (telefono 412×915: in apertura la camera
inquadra la fila a centrocampo, porte e torri non sono in quadro; nessuna differenza visibile, nessuna regressione).

## Domanda per il PO
Le torri «legacy» (palo + tre scatole) ci sono anche in PARTITA negli stadi di quel tipo: le porto anche lì alla torre moderna?
