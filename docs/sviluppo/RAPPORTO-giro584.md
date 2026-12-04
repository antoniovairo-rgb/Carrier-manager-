# Rapporto giro 584 — PO-759: l'elastico fatto da noi e la sua scena di nuovo in partita

Ramo `sviluppo/giro584-elastico`. Base: `sviluppo/giro578-velo-tacco` (contiene 570, 572, 575, 576, 578) più l'unione del
giro 577 (esultanze), perché 577 e 578 aggiungono codice nello stesso punto di `_mkGestures` (src/12). Il conflitto è stato
risolto tenendo entrambe le aggiunte (velo dentro la riga di `_mkGestures`, esultanze subito prima di `av.gestures=out`),
più le due righe di `ci-runner.mjs` e `package.json`. Il ramo della 7.999.250 non era sul remoto quando il giro è partito.
GAME_VERSION e docs/governo non toccati.

## Causa misurata
- Dal 01/10 (7.999.95, PO-087) nessuna scheda né azione nominava l'elastico: gi93 «Elastico in area!» era diventata
  «Finta a rientrare in area!» e «Elastico e tiro netto» era «Finta a rientrare e tiro netto». La parola era vietata da
  `etichette-95` e la regola `elastico` di `GESTI_PROMESSI` (src/04) avrebbe sospeso la scheda, perché non c'era una clip.
- Misurato sul ramo prima della modifica (braccio rosso del guardiano, stesso codice spento): `gestoCollegato('elastico')`
  falso, gi93 sospesa, `deriveHL` dava pre `dribble_feint` (finta generica), nessuna clip `elastico` sul corpo.

## Cosa cambia
- **src/12**: blocco `ELASTICO584-INIZIO..FINE` con la tabella `CHIAVI584` per `_sterzata570` (base = conduzione):
  l'esterno del destro spinge fuori (piede a destra, punta in fuori, busto che finta a destra), lo stesso piede torna dentro
  oltre il bacino, il bacino si apre a sinistra e il sinistro spinge l'uscita. Destro e specchiato per il mancino.
  Montato in `_mkGestures` (`out.elastico`, `av._gElasticoL584`), scelto in `_scegliGesto23` (`want==='elastico'`) e armato
  nel tratto «feint» della sequenza (`_fnt39.c='elastico'`), come il velo del giro 578.
- **src/11**: `hlPreDribble` riconosce `elastic|flip flap` → `'elastico'`.
- **src/04**: `GESTI_COLLEGATI.elastico='elastico584'`; gi93 torna «🌀 Elastico in area!» con «🌀 Elastico e tiro netto»
  (intento della scheda invariato: resta l'`it:"cross"` del 7.999.95).
- Rosso `__CPM_NO_G584`: niente clip, scheda di nuovo sospesa, pre torna `dribble_feint`.

## Cosa NON cambia
- Le altre azioni di gi93, la probabilità e gli esiti. gi21 («Finta e tiro», un tempo «Elastico e tiro») resta com'è: il
  mandato chiedeva la scena dell'elastico, non tutte le vecchie diciture. Tunnel, sombrero, rabona e hocus pocus restano per i
  prossimi giri (in `etichette-95` sono ancora parole vietate).
- Zone dei giri 581 (abito del mister) e 582 (difesa) non toccate.

## Misure (corpi accesi)
Provini sul corpo del gioco (`provini-584.mjs`, foto in `docs/sviluppo/giro584/`):

| clip | piede fuori (cm, u) | piede dentro (cm, u) | imbardata max | sotto il prato |
|---|---|---|---|---|
| conduzione destra | 14,0 @0,39 | -1,7 @0,51 | 10,2° | 0 |
| elastico584 | 51,3 @0,34 | 31,5 @0,48 | 15,4° | 0 |
| conduzione sinistra | 20,9 @0,48 | 0,9 @0,68 | 10,2° | 0 |
| elastico584~m | 51,1 @0,34 | 31,9 @0,65 | 31,3° | 0 |

Soglie del guardiano fissate DOPO questa prima misura (dichiarato): fuori e dentro almeno +20 cm sulla conduzione dello
stesso lato, prima fuori poi dentro, imbardata ≤ 60°, sotto il prato ≤ 2 cm.

## Controlli
- `npm run elastico-584` (nuovo, riga nella MAPPA accanto a velo-578): **verde** A (tabella: collegato, gi93 non sospesa,
  azione disegnabile, pre `elastico`) · B (provini) · C (gi93 in partita: destro monta `elastico584`, mancino
  `elastico584~m`, 2/2, 0 non giudicate); **rosso come atteso** con `__CPM_NO_G584` (A, B, C rosse). 115 s.
- `mappa-unica` ✅ · `etichette-95` VERDE (parole vietate: tunnel, hocus, rabona) · `scene-disegnabili` ✅ (sospese solo 138)
  · `gesto-vocabolario` ✅ · `velo-578` ✅ (verde, rosso e mira come attesi, 359 s).
- `validate-situations`: **14/14 ✅**, fingerprint 00001505, 0 failure (831 s).
- Catena completa e treno: non girati qui (li gira il treno sul vagone).

## Cosa resta aperto
- Il gesto si vede solo nel tratto di preparazione (0,55 s di `_fnt39`, come il velo): la clip dura 1,375 s, quindi in
  partita se ne vede la prima parte (fuori e rientro dentro) prima del tiro. Non misurato sul telefono: serve il collaudo.
- Le foto sono provini del corpo da fermo, vista da davanti: non sono il gioco.
