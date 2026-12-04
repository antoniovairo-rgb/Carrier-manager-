# Rapporto giro 588 — PO-759: l'hocus pocus fatto da noi e la sua scena di nuovo in partita

Ramo `sviluppo/giro588-hocus-pocus`. Base: `sviluppo/giro584-elastico` (cf3c6db), come chiesto. Il giro 587 (rabona) NON è
dentro questo ramo. GAME_VERSION e docs/governo non toccati.

## Causa misurata
- Dal 01/10 (7.999.95, PO-087) la scena «🔄 Hocus pocus sulla fascia!» era «🔄 Finta e cross dalla fascia!» e l'azione
  «Hocus pocus e cross» era «Finta e cross»: nessuna clip. La parola era vietata da `etichette-95` e la regola `hocus_pocus`
  di `GESTI_PROMESSI` (src/04) avrebbe sospeso la scena.
- Misurato col braccio rosso del guardiano (stesso codice, gesto spento): `gestoCollegato('hocus_pocus')` falso, scena
  sospesa, azione non disegnabile, `deriveHL` senza gesto di preparazione (pre nullo), nessuna clip `hocus` sul corpo.

## Cosa cambia
- **src/12**: blocco `HOCUS588-INIZIO..FINE` con la tabella `CHIAVI588` per `_sterzata570` (base = conduzione, come
  elastico 584 e velo 578): il sinistro si pianta, il bacino si gira a destra, la gamba destra passa DIETRO quella
  d'appoggio e tocca il pallone dall'altra parte per spostarlo di lato, poi il sinistro spinge l'uscita. È un dribbling,
  non un calcio. Destro e specchiato per il mancino. Montato in `_mkGestures` (`out.hocus`, `av._gHocusL588`), scelto in
  `_scegliGesto23` (`want==='hocus'`) e armato nel tratto «feint» della sequenza (`_fnt39.c='hocus'`).
- **src/11**: `hlPreDribble` riconosce `hocus|pocus` → `'hocus'` (prima del ramo generico della finta).
- **src/04**: `GESTI_COLLEGATI.hocus_pocus='hocus588'`; la scena torna «🔄 Hocus pocus sulla fascia!» con
  «🔄 Hocus pocus e cross» (resto della scena invariato, compreso l'`it:"cross"` del 7.999.95).
- **tests/visual**: guardiano `hocus-588` (+ `provini-588`), riga nella MAPPA accanto a `elastico-584`;
  `etichette-95` conta anche le voci aggiunte con `GESTI_COLLEGATI.<chiave>=` (e `hocus_pocus` ammette «hocus»).
- Rosso `__CPM_NO_G588`: niente clip, scena di nuovo sospesa, nessun gesto di preparazione.

### Per non collidere coi giri 585/586
Le righe che toccano anche tunnel e sombrero (`GESTI_COLLEGATI`, `gestoCollegato`, la catena di `_fnt39`, la riga
dell'elastico in `_mkGestures` e `_scegliGesto23`) NON sono modificate: ogni aggiunta di questo giro è una riga a parte,
almeno una riga invariata lontano da quelle. Conseguenza dichiarata: la voce `hocus_pocus` si aggiunge a `GESTI_COLLEGATI`
al caricamento, quindi il rosso `__CPM_NO_G588` va acceso prima del caricamento (il guardiano lo fa con `addInitScript`).
Unica riga in comune inevitabile: la riga della MAPPA in `ci-runner.mjs` (una sola riga per src/12): all'unione si tengono
entrambe le voci.

## Misure (corpi accesi)
Provini sul corpo del gioco (`provini-588.mjs`, foto in `docs/sviluppo/giro588/` e nella cartella del progetto `giro588/`).
«Incrocio» = nello stesso fotogramma il piede del tocco è oltre la linea del bacino verso l'altro lato E dietro il piede
d'appoggio (il minimo delle due distanze, in cm).

| clip | incrocio dietro (cm, u) | piede alto (cm) | imbardata max | sotto il prato |
|---|---|---|---|---|
| conduzione destra | -2,0 @0,53 | 33,2 | 10,2° | 0 |
| hocus588 | 28,2 @0,53 | 51,8 | 17,9° | 0 |
| conduzione sinistra | -4,5 @0,80 | 28,3 | 10,2° | 0 |
| hocus588~m | 26,1 @0,44 | 71,8 | 15,6° | 0 |

Prima stesura della tabella scartata dopo la foto: il piede saliva a 70/90 cm (sembrava un calcio all'indietro); ridotta
la piega di ginocchio e coscia (51,8/71,8 cm). Soglia del guardiano fissata DOPO la misura (dichiarato): incrocio almeno
+20 cm sulla conduzione dello stesso lato, imbardata ≤ 60°, sotto il prato ≤ 2 cm.

## Controlli
- `npm run hocus-588` (nuovo): **verde** A (collegato, scena gi100 non sospesa, azione disegnabile, pre `hocus`) · B
  (provini) · C (gi100 in partita: destro monta `hocus588`, mancino `hocus588~m`, 2/2, 0 non giudicate); **rosso come
  atteso** con `__CPM_NO_G588` (A, B, C rosse). 99 s.
- `mappa-unica` ✅ · `etichette-95` VERDE (parole vietate rimaste: tunnel, rabona) · `scene-disegnabili` ✅ (sospese solo
  138) · `gesto-vocabolario` ✅.
- `validate-situations`: **14/14 ✅**, fingerprint 00001505, 0 failure (rifatto sul build finale: il primo giro era sulla prima stesura della tabella, anch'esso 14/14). `hocus-588` rifatto sul build finale: verde e rosso come attesi, 105 s.
- `elastico-584` (stessa strada del tratto di preparazione): verde e rosso come attesi, 91 s.
- Catena completa e treno: non girati qui (li gira il treno sul vagone).

## Cosa resta aperto
- Il gesto si vede solo nel tratto di preparazione (0,55 s di `_fnt39`, come elastico e velo): la clip dura 1,375 s, in
  partita se ne vede la prima parte (appoggio e incrocio dietro) prima del cross. Non misurato sul telefono: serve il collaudo.
- La base è la conduzione: il corpo nelle foto è sollevato come nella conduzione stessa (vale anche per elastico e velo).
- Le foto sono provini del corpo, vista da davanti: non sono il gioco.
