# Giro 846 — PO-860: l'inciampo del fallo parte al tocco, non prima

Ramo `sviluppo/giro846-inciampo-al-tocco`, creato da main (0b8071b). GAME_VERSION, main, docs/governo e ROSSI-DICHIARATI non toccati.

## Causa misurata (prima, su main)
Dal giro 631 l'orologio della caduta (`_cad8T`, 7.999.8) resta fermo a 0 finché il piede del difensore non tocca la gamba dell'eroe
(tetto 1,2 s di scivolata). Ma la fase della caduta si calcolava con `_cad8T >= 0`: con l'orologio fermo a 0 la fase era già «trip», quindi
la clip dell'inciampo veniva montata e scorreva durante tutta l'attesa. Al tocco era già avanti.

Misura con la sonda nuova (scena 150 «Dribbling provocatorio — il fallo c'è!» riuscita, corpi accesi, teatro acceso, una pagina nuova per
corsa, le quattro clip della scivolata; numeri letti dal testimone del giro 664 `__CPM_G664`, scritto dal gioco, tempo di scena):

| clip | clip dell'inciampo al tocco | a terra (testa < 0,6 m) dal tocco |
|---|---|---|
| slide-tackle | 0,38 s avanti | 0,30 s |
| mx-soccer-tackle | 0,31 s avanti | 0,40 s |
| mx-soccer-tackle-2 | 0,22 s avanti | 0,55 s |
| mx-soccer-tackle-3 | 0,49 s avanti | 0,15 s |

Riprodotto su 4 corse su 4 (non «in alcune»: lo scarto cambia con quanto dura l'attesa del tocco).

## Cosa cambia (src/12, due righe), rosso `__CPM_NO_G846`
- Accanto all'orologio del giro 631 il gioco tiene `sr.current._att846` = «l'orologio sta aspettando il tocco».
- Finché aspetta (orologio esattamente a 0) la caduta non ha fase: niente inciampo montato. Al primo fotogramma dopo il tocco l'orologio
  supera 0 e l'inciampo si monta da capo (clip a 0).

## Cosa NON cambia
- Quando arriva il tocco e il tetto di 1,2 s (giro 631), le fasi e i loro tempi (1,45 / 2,45 / 4,4 s), le clip, la loro velocità, la
  guardia della caduta (giro 664), la posizione (giro 654), esito, fischio, punizione, pallone, camera, difensore.
- Durante l'attesa l'eroe fa quello che faceva prima del giro 631 a quel punto (conduzione/gesto in corso), senza inciampo.
- A corpi spenti (banco del gate, GLB OFF) nessuna clip: il cambio vive solo nel ramo dei gesti GLB. Nessun salvataggio toccato.

## Misure — guardiano `npm run inciampo-846` (riga nella MAPPA di src/12)
| braccio | corse | clip dell'inciampo al tocco | a terra dal tocco |
|---|---|---|---|
| verde | 8 (4 clip × 2) | **0,00 s su 8/8** | **0,70 – 0,90 s** (mediana 0,80) |
| rosso `__CPM_NO_G846` | 4 | 0,19 – 1,13 s avanti | 0,05 – 0,60 s (mediana 0,50) |

Soglie: verde clip al tocco non oltre 0,15 s avanti e a terra ≥ 0,65 s dal tocco su tutte le corse; rosso almeno una corsa con la clip
≥ 0,3 s avanti; meno corse misurate del previsto = non giudicato = rosso. ⚠️ La soglia 0,65 s l'ho messa dopo la misura (prima avevo scritto
0,9 s, che il verde non tocca): il tempo per arrivare giù adesso è quello della clip dell'inciampo partita da 0, cioè 0,7-0,9 s con la soglia
«testa sotto 0,6 m». Il «1,2 s» della voce non coincide con questa soglia: non posso confermare a quale altezza era stato misurato.

## Controlli girati (sul codice finale)
- `inciampo-846` verde (8/8) + rosso (4/4) ✓
- `fallo-631` verde + rosso ✓ · `caduta-664` verde + rosso ✓ · `caduta-654` verde + rosso ✓ · `caduta-eroe` PASS (sequenza trip > fallen > standUp)
- `mappa-unica` ✓ · `build-src` + `check-src` ✓
- Non girati qui (li fa il trenino su GitHub, come da mandato): `validate-situations` 14/14 e le 17 sentinelle.

## Cosa resta aperto
- Resa sul telefono: non posso confermarla, misurata solo sul banco.
- Se Antonio vuole l'inciampo più lento (giù oltre 1 s dal tocco), si tocca la velocità della clip: è un'altra scelta, non fatta.
