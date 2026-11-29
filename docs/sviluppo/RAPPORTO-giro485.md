# RAPPORTO — giro 485b (PO-712): bandiere e sciarpe dentro il tunnel

Ramo `sviluppo/giro485-tunnel-bandiere` (da `main` 9c72713). Il giro 485 si era fermato per il limite d'uso senza spingere
nulla (sul remoto non c'era nessun ramo `sviluppo/giro485*`): questo giro è ripartito da zero.
`GAME_VERSION` non è stata toccata: il rilascio automatico è acceso (`RILASCIO-AUTO.json` `"attivo": true`), quindi la nota
di versione sarà il titolo dell'unione.

## La segnalazione
Foto del PO `docs/collaudo-po/220-tunnel-bandiere.jpg` (7.999.220, ingresso FC Alanya–FC Adana, telefono, camera bassa sul
prato): «All'ingresso dal tunnel, le bandiere e sciarpe entrano nel tunnel».

## Causa (misurata)
In `src/12-three-match-view.jsx`, le **bandiere** e le **due sciarpate** della tribuna Ovest (cioè il lato del tunnel e delle
panchine) prendevano la profondità `z` da `_fez`. `_fez` dipende dal **prestigio del club di casa** (38/42/46/50) e non dalla
tribuna vera:
- bandiere a `z = -(_fez-2)`, su aste che partono da terra (y 0);
- sciarpate larghe 26 u, centrate a x −13 e +13 (quindi arrivano fino a x 0), a `z = -(_fez-2,5)` e a y 3,2 e 4,4.

Con FC Alanya (prestigio 62 → `_fez` 42) bandiere e sciarpe finivano a z −40 e −39,5. È la striscia fra i cartelloni e la faccia
della tribuna (che nello stadio comunale sta a z −42,5), dove si trovano il tubo del tunnel (x ±3,3, da z −42,5 a −35,9, alto
3,0 + tetto) e le due panchine (x ±7,25…±20,75, z −37,05…−39,95, tetto a 3,11). La sciarpata passava dentro il tubo, e le
bandiere dentro pensiline e pareti delle panchine. Con prestigio 96 (`_fez` 50) gli stessi pezzi stavano a z −47,5/−48,
cioè dentro il corridoio scavato nel basamento (giro 411).

Prova, con la sonda `misura-485` sul codice di prima (rosso `__CPM_NO_G485`):

| Scenario (stadio · ingresso · prestigio del club di casa) | pezzi×momenti nel volume del tunnel | contatti con oggetti a bordo campo |
|---|---|---|
| comunale · normale · 62 (il caso del PO) | 12 (prima misura: 18) | 13 (prima misura: 20) |
| storico_it · derby · 96 | 12 | 0 |
| borgo · derby · 62 | 12 | 6 |
| arena · finale · 80 | 11 | 5 |

I numeri sono la somma sui tre momenti misurati (1, 3 e 8 s dell'ingresso). Il «12» del comunale è la misura del braccio
rosso. Il primo giro di misura sullo stesso scenario dava 18 e 20: le stoffe ondeggiano, quindi i contatti cambiano un po' da
un giro all'altro. Le foto lo mostrano senza ambiguità: `485-prima-comunale-normale-p62-tel-fronte.png` (sciarpe appese
**dentro** il tubo) e `485-prima-…-tel-po.png` (una sciarpa obliqua sul tetto del tunnel, come nella foto del PO).

## Modifiche (solo `src/12-three-match-view.jsx` + build)
Rosso: `window.__CPM_NO_G485`, che riporta il codice di prima.
1. **Profondità dalla tribuna vera.** Bandiere e sciarpate della tribuna Ovest prendono la `z` dalla faccia reale della
   tribuna, cioè da `sr.current._curveGeo` con la stessa formula della bocca del tunnel: bandiere a faccia + 1,2 (dentro le
   file), sciarpe a faccia + 0,6. La quota è sopra il muretto degli striscioni (4,2).
2. **Colonna del tunnel libera.** Nessuna bandiera ha l'asta a meno di 3,35 + 2,9 dalla bocca: è la fascia esterna del tunnel
   più l'ampiezza della stoffa che gira. Lo slot centrale (che il giro 411 aveva spostato a x 3,3) non si costruisce più.
   Le due sciarpate si fermano a x ±3,75.
3. **Stadi in cui muretto e panchina si incrociano.** In alcuni stadi la faccia della tribuna Ovest sta oltre z −40,25
   (mattoni −38,9; provincia −36,88), e lì la pensilina della panchina attraversa il muretto. In quegli stadi i drappi del muro
   (giro 411) salgono a 3,25–6,65, mentre sciarpe e bandiere partono da 6,73. Questo caso l'ha trovato il guardiano al primo
   giro verde: 3 contatti, di cui 2 dei drappi del muro, che erano **già presenti prima** di questo giro.
4. L'animazione delle bandiere (`fg.position.y`) parte ora dalla base della bandiera (`_y485`, che vale 0 per tutte le altre
   bandiere), così non la riporta a terra.
5. Etichetta inerte `userData.tifo485` su bandiere, sciarpe, striscioni e teli, per il censimento della sonda.

La tribuna Est, le curve e le coreografie (giri 206/244/252) non cambiano.

## Misure dopo
`misura-485`, verde finale, 10 scenari al telefono, corpi 3D accesi, di notte:

| Scenario | bocca | nel volume | bordo campo | punti della bocca coperti |
|---|---|---|---|---|
| comunale · normale · 62 | telescopico | 0 | 0 | 0/135 |
| inglese · big · 49 | cemento | 0 | 0 | 0/135 |
| borgo · derby · 62 | pensilina | 0 | 0 | 0/135 |
| arena · finale · 96 | vetro | 0 | 0 | 0/135 |
| tedesco · europea · 80 | telescopico | 0 | 0 | 0/135 |
| catino · nazionale · 49 | telescopico | 0 | 0 | 0/135 |
| mattoni · big · 96 | telescopico | 0 | 0 | 0/135 |
| provincia · normale · 80 | telescopico | 0 | 0 | 0/135 |
| storico_it · derby · 96 | telescopico | 0 | 0 | 0/135 |
| spagnolo · finale · 62 | telescopico | 0 | 0 | 0/135 |

Foto da PC (1280×720) del caso del PO: prima 12 pezzi×momenti nel volume e 11 contatti; dopo 0 e 0.

⚠️ **Il controllo «dalla camera» non separa i due bracci.** Dà 0/135 anche nel rosso, perché la camera dell'ingresso non
guarda mai la bocca attraverso il tifo. Il difetto lo separano il **volume** (4/4 rossi visti) e i **contatti a bordo campo**.
Il terzo controllo resta, ma non va letto come prova.

## Guardiano
`npm run tunnel-485` = `misura-485.mjs` verde (10 scenari: 10 tipologie di stadio, i 6 tipi d'ingresso, 4 prestigi) e poi
braccio rosso su 4 scenari (`__CPM_NO_G485`).
- Verde: 10/10, 0 guasti.
- Rosso: tifo nel volume del tunnel visto in 4/4 scenari, 0 non giudicati.

«Non giudicato» conta come rosso: ingresso non visto, scena non catturata, meno di tre momenti, nessun pezzo del tifo censito,
meno di 40 punti della bocca in quadro. Il guardiano è nella riga della MAPPA di src/12/src/13 (`ci-runner.mjs`, accanto a
`tunnel-411`) e in `LENTI`. `mappa-unica` è verde col verde e rossa con la mappa vecchia.

## Non-regressione (guardiani dell'ingresso)
`check-src` è allineato (`build-src` → `CARRIER-MANAGER-AV.html` uguale a HEAD). Tutti i guardiani sono stati girati sul codice
finale (commit feb3014), uno alla volta, ciascuno col suo braccio verde e il suo braccio rosso:

| Guardiano | Esito | Durata |
|---|---|---|
| `tunnel-485` (nuovo) | verde 10/10 · rosso 4/4 | ~20 + ~8 min |
| `tunnel-285` | verde · rosso visto in 5/5 stadi | 183 s |
| `tunnel-245` | verde 20 stadi · rosso 245 visto 3/3 · rosso 255 visto | 1119 s |
| `tunnel-304` | verde (uscita 0) | 572 s |
| `tunnel-411` | verde · rosso visto 3/3 | 291 s |
| `ingresso-206` | verde e rosso visto | 1292 s |
| `coreografie-252` | verde 18/20 normali con coreografia · rosso 6 senza | 908 s |
| `coreografie-244` (PO-412) | verde: 12 coreografie distinte su 30 partite, mai la stessa di fila, 4 che si muovono · rosso visto | 1275 s |

Una prima corsa di `tunnel-304` era stata interrotta a metà dal tetto di 30 minuti del sottofondo: non conta, ed è stata
rifatta da capo (quella in tabella).

## Foto (guardate)
`docs/collaudo-po/`:
- `485-prima|dopo-comunale-normale-p62-tel-po.png`: telefono, camera bassa sul prato di tre quarti, come la foto del PO;
- `485-prima|dopo-comunale-normale-p62-tel-fronte.png`: telefono, di fronte alla bocca;
- `485-prima|dopo-comunale-normale-p62-pc-po.png` e `…-pc-fronte.png`: PC;
- `485-dopo-mattoni-big-p96-tel-po.png`: lo stadio in cui muretto e panchina si incrociano, coi drappi rialzati.

Le foto sono scatti del banco, non del telefono del PO: stesso club (FC Alanya) e stessa ora (notte), ma non posso confermare
che l'inquadratura sia identica a quella della foto.

## Residui
- **Panchine dentro la tribuna** (pre-esistente, non toccato): le panchine stanno sempre a z −38,5, qualunque sia la faccia
  della tribuna. Negli stadi con la faccia oltre z −40 (mattoni, provincia, inglese, borgo, catino) il loro fondo sta dentro il
  muretto. Qui ho tenuto fuori solo il tifo. Spostare le panchine è un altro lavoro.
- **Bandiere grandi delle curve a terra** (pre-esistente, non toccato): `_mkBigFlag` riceve la quota della fila (`yv`), ma il
  ciclo di animazione riscrive `fg.position.y` con la sola ola, quindi a ogni fotogramma le riporta a terra. Le curve sono
  lontane dal tunnel, quindi questo non c'entra con PO-712. Lo segnalo perché nessuno l'aveva notato. Non posso confermare se
  sia voluto.
- Negli stadi del punto 3 i drappi del muro rialzati coprono le prime file del pubblico (vedi la foto di mattoni): è la scelta
  che tiene il drappo lontano dalla pensilina.
- Nello scenario «finale» la partita è una gara di coppa in casa forzata col salvataggio: il campo neutro vero della finale
  non è stato provato a parte.
- Riga di roadmap e stato di PO-712 nel BACKLOG: non li ho scritti, perché vivono su `main` (governo) e questo giro non tocca
  `main`. Riga proposta: «Giro 485 (PO-712): bandiere e sciarpe della tribuna Ovest in tribuna, fuori da tunnel e panchine.
  `tunnel-485` verde 10/10, rosso 4/4.»
