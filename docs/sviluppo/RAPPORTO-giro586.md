# Rapporto giro 586 — PO-759: il sombrero fatto da noi, col pallone sopra il difensore

Ramo `sviluppo/giro586-sombrero`, base `sviluppo/giro584-elastico` (cf3c6db). GAME_VERSION e docs/governo non toccati.
Il giro 585 (tunnel) lavora in parallelo sugli stessi punti: vedi «Unione col 585» in fondo.

## Causa misurata
- Il sombrero non ha mai avuto né clip né scena: nella storia recuperata (dal 25/09) nessuna scheda né azione lo nominava
  (anche il rapporto del giro 226 lo dice: «nel catalogo non esistono azioni di tunnel, elastico o sombrero»). Le parole erano
  riconosciute solo dalle regole (`GESTI_PROMESSI`, `deriveHL`, `hlPreDribble` → finta generica `dribble_feint`).
- Quindi «riportare la scena» qui vuol dire **dargliela**: nessun titolo di prima da ripristinare.

## Cosa cambia
- **src/12**: blocco `SOMBRERO586-INIZIO..FINE` con `CHIAVI586` per `_sterzata570` (base = conduzione): il destro va sotto il
  pallone (coscia avanti, ginocchio quasi teso), il busto va indietro e la gamba sale di scatto; poi il corpo torna avanti.
  Lo specchio ha la sua tabella `CHIAVI586M`: con gli stessi angoli il sinistro saliva 42 cm contro 71 del destro (la base non è
  specchiata e a quel punto la gamba sinistra è indietro nel passo); con la tabella sua sale 59 cm.
  Montato in `_mkGestures` (`out.sombrero`, `av._gSombreroL586`, riga a parte dopo i gesti della caduta), scelto in
  `_scegliGesto23` (`want==='sombrero'`), armato nel tratto «feint» con una riga a parte (`_fnt39.c='sombrero'`, durata 0,7 s).
- **Il pallone sopra il difensore (src/12)**: nel tratto «feint» del sombrero il pallone fa una parabola alta 2,9 u sopra il suo
  centro a terra, su una curva di Bezier che a metà volo (il picco) passa sopra il difensore del duello e finisce al piede
  dell'eroe che corre. Il difensore del duello (giro 226) si pianta davanti all'eroe (almeno 2,6 avanti, un passo dal lato opposto
  a quello da cui l'eroe lo aggira) e resta lì invece di restargli 2,3 u davanti mentre corre. Testimone `__CPM_SOMB586` (solo banco).
- **src/11**: `hlPreDribble` riconosce `sombrero`; in `DRIBBLE_SHOT` col sombrero il tratto «feint» dura 0,7 s e porta l'eroe
  oltre il difensore (sx+11), poi scatto e tiro.
- **src/04**: `GESTI_COLLEGATI.sombrero='sombrero586'` (riga a parte); in gi92 «🔄 Roulette sul difensore!» la seconda azione
  «⚡ Finta, scatto e tiro» diventa **«🎩 Sombrero sul difensore e tiro»** (stesse stat, peso ed esiti). Scelta mia: scena con un
  difensore davanti, e non tocca le schede «Dribbling stretto» che erano il tunnel (giro 585).
- Rosso `__CPM_NO_G586`: niente clip, azione non disegnabile (sparisce dalle opzioni), pre `dribble_feint`, pallone a terra.

## Cosa NON cambia
- Titolo di gi92, le altre due azioni, probabilità ed esiti. Numero delle schede (191) e firme golden.
- Zone dei giri 581 (abito del mister) e 582 (difesa) non toccate.

## Misure (corpi accesi)
Provini sul corpo del gioco (`provini-586.mjs`):

| clip | piede su (cm) @u | piede avanti al picco (cm) | busto indietro (°) | sotto il prato |
|---|---|---|---|---|
| conduzione destra | 33,2 @0,73 | -20,4 | 9,7 | 0 |
| sombrero586 | 70,9 @0,44 | 78,7 | 24,3 | 0 |
| conduzione sinistra | 28,3 @0,51 | -4,9 | 9,7 | 0 |
| sombrero586~m | 59,4 @0,44 | 83,0 | 24,3 | 0 |

In partita (gi92, azione 1, esito riuscito, destro e mancino): testa del difensore a 1,69 u, picco del pallone 3,12 u, nei
fotogrammi col pallone entro 1 u dal difensore in pianta il pallone sta almeno **1,08 u sopra la sua testa**; a fine tratto il
pallone è a 0,05-0,09 u dal piede dell'eroe (nessun salto verso lo scatto). Prima della rifinitura (linea retta, difensore del
duello) il pallone gli passava di fianco a 1,25 u: misurato e corretto.

Soglie del guardiano fissate DOPO queste misure (dichiarato): piede +20 cm sulla conduzione dello stesso lato, avanti ≥ 40 cm,
busto ≥ 10°, sotto il prato ≤ 2 cm; pallone ≥ testa + 0,3 u, fine ≤ 1,2 u dal piede.

## Controlli
- `npm run sombrero-586` (nuovo, riga nella MAPPA src/12-13): **verde** A · B · C (2/2, 0 non giudicate); **rosso come atteso**
  con `__CPM_NO_G586` (A, B, C rosse). 100 s.
- `validate-situations`: **14/14 ✅**, fingerprint 00001505, 0 failure (777 s).
- `etichette-95` VERDE · `scene-disegnabili` ✅ (sospese solo 138) · `gesto-vocabolario` ✅ · `mappa-unica` ✅ ·
  `elastico-584` ✅ (verde e rosso) · `velo-578` ✅ (verde, rosso, mira).
- Catena completa e treno: non girati qui (li gira il treno sul vagone).

## Foto
`docs/sviluppo/giro586/` e `/mnt/project-files/giro586/`: `586-prima-dopo-partita.jpg` (gioco vero a 412x915, tratto di finta a
p 0,3/0,6/0,9, sopra il rosso col pallone a terra, sotto il sombrero; il difensore è quello giallo), provini destro e sinistro,
conduzione di confronto. Scattate con `foto-586.mjs` (tempo congelato sul fotogramma, proiezione registrata dal testimone).

## Cosa resta aperto
- Con la camera della scena (dietro e di lato) il pallone alto si legge come un punto bianco sopra il difensore: la parabola si
  vede, ma non è un primo piano. Da guardare sul telefono.
- In headless il tratto dura pochi fotogrammi (14): la fluidità del volo si giudica sul telefono.
- Il sombrero c'è solo in gi92. Su azioni di tipo cross/passaggio con «sombrero» il tratto inserito resta la finta generica col
  pallone al piede (nessuna azione lo usa oggi).

## Unione col 585
Il 585 aggiunge il tunnel negli stessi punti. Per non collidere: `_mkGestures` riga a parte dopo la caduta; `_scegliGesto23` riga
dopo il velo; tratto «feint» con riga a parte (non tocca la catena `c:` di 584/585); `GESTI_COLLEGATI` riga a parte;
`gestoCollegato` e la riga della MAPPA in `ci-runner.mjs` sono righe uniche condivise: lì il conflitto è probabile e va risolto
tenendo entrambe le aggiunte.
