# Giro 833 · PO-533 — la folla della partita nella parata

Antonio: «Le sagome dei tifosi sono terribili e non standard come quelli della partita o presentazione»
(foto `docs/collaudo-po/196-parata-tifosi-dipinti.jpg`, 18/11).

## Misura su main (7.999.278) prima di toccare

Sonda `tests/visual/misura-833.mjs` (412x915, corpi accesi, parata montata come nella Fine Stagione):

- i **pannelli dipinti della foto non si vedono più**: il giro 705 (PO-909, nella 7.999.267) li nasconde quando
  arrivano i 72 corpi CGTrader (`tifoso705`). Misurato: 72 corpi, 0 pannelli visibili, 0 mesh `folla129`.
- resta però la **via quasi vuota**: 36 corpi per lato su 96 u di strada (uno ogni 2,7 u), due file, e dietro
  di loro niente fino ai palazzi. Nessuna traccia della folla della partita.

Quindi il difetto della foto (le sagome dipinte) era già curato; quello che il mandato chiede ancora (la folla
standard della partita ai lati del viale) mancava davvero.

## Cosa cambia (solo `src/16-scene-3d-cerimonie.jsx`, ricomposto)

- **La folla della partita ai lati del viale**: `makeCrowdTex` (soli tifosi di casa come la serata, giro 314,
  tutti in piedi, sciarpe e bandiere) + `buildFolla129`, nella forma che sceglie `formaFolla499` (corpi 3D o
  sagome, la stessa regola della partita, declassamento incluso se il telefono l'ha già declassata).
  Una banchina scura leggermente in salita per lato, dentro `worldGrp`, quindi scorre con la via:
  destra x 14,4 → 19,4 (sei file), sinistra x 18,4 → 21 (tre file). **1.868 tifosi** in tutto.
- **La sinistra sta dietro la camera dal marciapiede** del giro 705 (x −17,5): con la folla a x 14,2 su
  entrambi i lati quella camera aveva corpi low-poly alti mezzo quadro (provato e fotografato, scartato).
- **Nessun tifoso attaccato all'obiettivo**: chi passa a meno di 5,5 u dalla camera si rimpicciolisce, sotto
  3,5 u sparisce (shader, `R833`). La posizione della camera si ricava da `viewMatrix`: three r128 non passa
  `cameraPosition` ai materiali Lambert (prima prova: la regola non agiva, misurato).
  Provati e scartati raggi 9-14 e 22-30: lasciavano «nani» a metà strada o la via di nuovo vuota.
- **Colori**: i colori della folla sono byte sRGB che lo shader usa come lineari; sotto le luci x4 della
  parata (LUCE178.parata) il rosso del club usciva salmone. Riportati in lineare (pow 2,2) nel frammento
  (`K_FOLLA833` = 1,0). Foto: rosso pieno come le maglie dei 72 corpi.
- Tifo acceso: `uGs` +1, eccitazione che ondeggia 0,4-0,8 (saltano e alzano le braccia).
- I pannelli dipinti non tornano più come ripiego quando c'è la folla.
- Rosso `window.__CPM_NO_G833` = la via di prima. Testimone `__CPM_PARATA.g833`.

## Cosa NON cambia

I 72 corpi CGTrader del giro 705, pullman, squadra sul tetto, coppa, regia (camere invariate), luci.
Nessun tocco a motore, partita, carriera, salvataggi. Il giro 823 (alzata del trofeo sul pullman) tocca
eroe e coppa, non la folla: non dovrebbero esserci conflitti, ma non l'ho verificato sul suo ramo.

## Controlli

| controllo | esito |
|---|---|
| `npm run parata-833` (nuovo) | ✅ verde: 1.868 tifosi della partita (forma 3d), fino a 471 nel quadro, 72 corpi CGTrader davanti · rosso: 0 mesh, 0 nel quadro |
| `npm run parata-705` | ✅ verde (72 tifosi, 0 pannelli) · rosso visto |
| forma a sagome (`__CPM_FOLLA499='sagome'`, sonda) | ✅ 1.868 sagome, nessun errore, foto controllata |
| `npm run mappa-unica` | ✅ (riga src/16, accanto a parata-705) |
| catena grafica: `test:logic`, `design-system`, `save-compat`, `griglia-mobile` | ✅ tutti verdi |
| `career-critical` | **non girato qui**: lo lascio al trenino (prova lunga) |
| `check-src` | ✅ |

## Foto

`docs/sviluppo/giro833/833-parata-folla-prima-dopo.jpg` — 412x915, stessa camera nei due bracci
(posizioni della camera confrontate: scarto < 0,3 u): a sinistra la camera dal marciapiede, a destra la
tre-quarti frontale. Nessun nome di giocatore nell'immagine.

## Resta aperto (per te, Antonio)

- **Quanto si vede**: la regia della parata inquadra soprattutto il pullman; la folla nuova si vede **sul
  fondo**, oltre il pullman e lungo la via (fino a 471 tifosi nel quadro), non in primo piano. In primo piano
  restano i 72 corpi CGTrader, che sono più belli della folla da stadio vista da vicino. Se la vuoi più
  presente serve toccare le camere: dimmelo e si fa un giro a parte.
- Fluidità sul telefono: 1.868 corpi in più (una draw call per spicchio, come in partita). Non posso
  confermarla senza il tuo telefono; se scende sotto i 22 fps la regola di declassamento della partita
  (a sagome) vale solo in partita, non qui.
