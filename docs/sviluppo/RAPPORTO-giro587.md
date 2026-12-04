# Rapporto giro 587 — PO-759: la rabona fatta da noi e la sua scena di nuovo in partita

Ramo `sviluppo/giro587-rabona`, base `sviluppo/giro584-elastico` (commit cf3c6db). GAME_VERSION e docs/governo non toccati.
Ordine dei gesti deciso il 04/12 («Valuta tu, per me ok»): elastico (584), tunnel (585), sombrero (586), **rabona (questo giro)**, hocus pocus.

## Causa misurata
- Dal 01/10 (7.999.95, PO-087) la scena gi42 «🦶 Fascia chiusa — cross difficile, angolo stretto!» offriva «🦶 Cross d'esterno» al
  posto di «🦶 Rabona cross» e la domanda non nominava più la rabona; dal 06/10 (7.999.145) la variante `cross_rabona` si risolveva sul
  cross normale (`GESTI_ALIAS.cross`). La parola era vietata da `etichette-95` e la regola `rabona` di `GESTI_PROMESSI` (src/04) avrebbe
  sospeso la scena: nessuna clip.
- Misurato col braccio rosso del guardiano (stesso codice, gesto spento = com'era prima): `gestoCollegato('rabona')` falso, gi42 con
  l'azione della rabona **sospesa**, variante `cross_near_post`, clip `cross`; in partita il corpo non monta nessuna rabona (0/2).

## Cosa cambia
- **src/12**: blocco `RABONA587-INIZIO..FINE` (subito dopo `PASSAGGI576-FINE`, lontano dai punti dell'elastico dove lavorano 585 e 586)
  con la tabella `CHIAVI587` per la funzione dei passaggi del giro 576 (`_passo576` = `_sterzata570` in fase sul contatto della base
  `pass`): la gamba che calcia carica dietro, passa **alle spalle della gamba d'appoggio** (coscia verso l'altro lato, polpaccio piegato),
  colpisce dall'altra parte del piede d'appoggio a gambe incrociate, poi si scioglie; busto un po' indietro, braccio opposto largo.
  Destro su `pass~m`, mancino specchiato su `pass`. Piede e contatto registrati in `_PIEDE_CLIP31`/`CONTATTO_CLIP` come le clip del 576.
  Montaggio in `_mkGestures` su una riga sua dopo quella del 576 (`out.rabona`, `av._gVar.rabona=[sinistro,destro]`: il piede dell'eroe
  sceglie). `GESTI.cross.cross_rabona = {clip:'rabona', prof:'campana'}` (col rosso torna l'alias al cross).
- **src/11**: `deriveHL` riconosce «rabona» nell'etichetta del cross → variante `cross_rabona` (il motore la tiene: `_tec045` lascia la
  tecnica nominata). La rincorsa del 144 già escludeva `cross_rabona`: la rabona si batte da ferma sulla base del passaggio.
- **src/04**: `GESTI_COLLEGATI.rabona='rabona587'`; gi42 torna «🦶 Cross di rabona» con la domanda «Tenti la rabona per sorprendere la
  difesa?». Probabilità, esiti, energia e le altre due azioni invariati.
- Rosso `__CPM_NO_G587`: niente clip, scena sospesa, variante di nuovo `cross_near_post`.

## Cosa NON cambia
- La traiettoria del cross (blocco dell'arco non toccato: `cross_rabona` vola come il cross sul primo palo) e la regia.
- Le zone dei giri 581, 582, 585 e 586 (nessuna riga dell'elastico toccata; aggiunte su righe nuove).
- La cronaca di sottofondo con la rabona (src/05) esisteva già e non cambia.

## Misure (corpi accesi, provini sul corpo del gioco, `provini-587.mjs`, vista da dietro)

| clip | piede oltre l'appoggio al contatto | passa dietro l'appoggio | ginocchio dietro al contatto | appoggio che sale | sotto il prato |
|---|---|---|---|---|---|
| pass~m (base) | -25,2 cm | 0 | -5,6 cm | 5,5 cm | 0 |
| cross576~m (cosa suonava la scena) | -24,4 cm | 0 | -17,7 cm | 5,3 cm | 0 |
| **rabona587~m** | **+13,0 cm** | **22,1 cm** | **+2,7 cm** | 8,3 cm | 0 |
| **rabona587** (mancino) | +13,0 cm | 22,1 cm | +2,7 cm | 8,3 cm | 0 |

Soglie del guardiano fissate DOPO queste misure (dichiarato): incrocio ≥ 8 cm (e il cross del 576 < 0), passa dietro ≥ 12 cm,
ginocchio non davanti all'altro al contatto (≥ 0), appoggio al massimo 4 cm sopra la base, sotto il prato ≤ 2 cm.
Il ginocchio sta appena dietro (2,7 cm): la tabella ha piegato un po' anche il ginocchio d'appoggio per arrivarci, e il piede d'appoggio
sale di 2,8 cm in più della base. Foto: `docs/sviluppo/giro587/` (dopo-rabona-destro/sinistro, prima-cross-destro).

## Controlli
- `npm run rabona-587` (nuovo, riga nella MAPPA accanto a elastico-584): **verde** A (collegato, gi42 non sospesa, azione disegnabile,
  variante `cross_rabona`, clip `rabona`) · B (provini) · C (gi42 in partita: destro monta `rabona587~m`, mancino `rabona587`, 2/2,
  0 non giudicate); **rosso come atteso** con `__CPM_NO_G587` (A, B, C rosse). 115 s.
- `mappa-unica` ✅ · `etichette-95` VERDE (parole vietate ora: tunnel, hocus) · `scene-disegnabili` ✅ (sospese solo 138) ·
  `gesto-vocabolario` ✅ · `passaggi-576` ✅ (verde e rosso come attesi, 379 s).
- `validate-situations`: **PASS ✅**, fingerprint 00001505, 0 failure.
- Catena completa e treno: non girati qui (li gira il treno sul vagone).

## Cosa resta aperto
- La clip della base `pass` dura 0,46 s con il contatto a u 0,96: la rabona si vede tutta prima del tocco, la parte dopo il contatto
  è brevissima. Non misurato sul telefono: serve il collaudo.
- Le foto sono provini del corpo da fermo: non sono il gioco.
- Unione con 585 (tunnel) e 586 (sombrero): toccano gli stessi file; qui le aggiunte sono su righe proprie, ma in `GESTI_COLLEGATI`,
  `gestoCollegato` e nella riga della MAPPA ci sarà da tenere entrambe le aggiunte.
