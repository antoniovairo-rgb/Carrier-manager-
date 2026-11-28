# Rapporto giro 461 — PO-696 «gli stempiati hanno perso la somiglianza», nuca e ricci

Ramo `sviluppo/giro461-stempiati`, da `sviluppo/giro454-somiglianza-figurina` (giro 454, nessuna unione). `GAME_VERSION` e `docs/governo`
non toccati (la catena del giro scrive `docs/governo/STABILITA.json`: ripristinato prima del commit). Temi dei giri 457 (mister), 458
(maxischermo) e 460 (nomi dei club) non toccati. Rosso nuovo: `window.__CPM_NO_G461` (= resa del 454).
**Vincolo di licenza rispettato: nessuna mesh né texture CGTrader modificata.** Tutto è strato nostro, calcolato a runtime come nel 454
(campo d'alfa del guscio, pesi della ridipintura nello shader della testa).

**Tutte le misure sono sul banco (rendering software, headless), GLB acceso, salvataggio `fixtures/save-190-s12-ovr93.json`, ingresso in
campo. Non sono misure del telefono del PO.**

## 1. Misura PRIMA (No Blind Fix) — sonda nuova `tests/visual/misura-461.mjs`

### Perché una sonda nuova

La sonda del 454 dava le tempie di Noah Marshall «in soglia» (3D −0,08 contro figurina −0,06, in unità occhi-bocca a |X| 0,55-0,75)
mentre la madre, guardando le foto, vede attaccatura piena e bassa. Ho rifatto la misura in gradi (come chiesto) e ho trovato due cose:

1. **Il cranio della testa CGTrader è più alto di quello dei ritratti** (dubbio 3 del 454). La stessa altezza dell'attaccatura in
   occhi-bocca, sopra un cranio più alto, lascia coperta di capelli metà testa: la fronte sembra bassa anche se «misura giusto».
2. **La banda delle tempie del 454 prendeva le basette**: nelle figurine stempiate il vertice della «M» sta a |s| 0,6-0,75 del raggio del
   cranio, e subito fuori ci sono le basette (sul ritratto 990 la mediana della banda dava 8°).

### Come misura (stesso procedimento sulle due immagini)

Sagoma del cranio sopra le sopracciglia → cerchio ai minimi quadrati; sopracciglia cercate sull'immagine; per ogni colonna (s = −0,85..0,85
del raggio, passo 0,05) l'attaccatura salendo da 0,30 u sopra le sopracciglia. **I gradi sono le elevazioni vere della rete della testa 3D**
(quella del giro 432); la figurina entra con la sua **quota della fronte** f = (sopracciglia − attaccatura) / (sopracciglia − sommità della
colonna), riportata sulla stessa colonna del render. **Centro** = mediana di |s| ≤ 0,10; **tempia** = vertice della «M», l'attaccatura più
alta fra |s| 0,45 e 0,80, per ciascun lato.

**Soglie dichiarate prima di misurare** (testa di `misura-461.mjs`, mai cambiate): |Δ centro| ≤ 3°, |Δ tempia| ≤ 4° per lato.

**Correzioni dello strumento** (dichiarate nella testa della sonda, soglie invariate):
- (1) gradi sulla testa del gioco e tempia = vertice della «M» (sopra);
- (2) figurina: «capelli» anche 25 L* più scuri della pelle: il colore dei capelli della figurina 29 (`9b6b4f`) è più vicino alla tempia in
  ombra che alla pelle in luce, e la tempia sinistra si leggeva come capelli (22°). Vale per figurine con capelli più scuri della pelle,
  come le cinque scelte; i biondi stempiati restano fuori dalla misura (dichiarato);
- (3) **camera a 20 m** con l'apertura ristretta (stessa inquadratura). Sul primo DOPO il gioco metteva l'attaccatura esattamente dove la
  calcolava (Noah: bersaglio proiettato 118,7 px, misurato 119 px), ma a 1 m la prospettiva ingrandisce la fronte, più vicina all'obiettivo,
  rispetto alla sommità: la quota letta saliva di ~0,07. A 4 m restava un quarto dell'effetto (+2-3° su tutti), da qui i 20 m.
  `scatta454` ha ora un parametro `dist` (predefinito 1 m: la misura del 454 non cambia).

### Corpi

Stempiati con figurina propria: **Noah Marshall** (990) e **Keith Carr** (822) del salvataggio; **Rupert Hammond** (29, già nel 454),
**Jackson Burke** (37) e **Connor Quinn** (58) che ricevono dal banco taglio, colore e attaccatura di figurine stempiate del manifest
(`window.__CPM_FIG445`, solo `?cpmtest=1`). Le figurine 37 e 58 le ho scelte guardando dieci ritratti stempiati (stempiatura netta,
capelli scuri e chiari). I profili tracciati sulle cinque figurine li ho guardati disegnati sul ritratto: seguono l'attaccatura vera e la «M».

### PRIMA (resa del 454, notte, gradi sopra le sopracciglia: 3D contro figurina)

| corpo | centro | tempia sinistra | tempia destra |
|---|---|---|---|
| Noah Marshall | 37,0° / 47,3° | 40,0° / 55,9° | 37,8° / 54,0° |
| Keith Carr | 36,5° / 50,7° | 39,6° / 60,2° | 41,5° / 59,0° |
| Rupert Hammond (29) | 37,0° / 58,0° | 39,7° / 60,0° | 38,0° / 60,2° |
| Jackson Burke (37) | 37,5° / 48,2° | 43,0° / 61,5° | 39,0° / 59,0° |
| Connor Quinn (58) | 39,0° / 54,8° | 46,0° / 62,0° | 41,0° / 60,2° |

Centro 9-21° più basso, tempie 13-22° più basse: è il difetto che la madre ha visto.

## 2. Cosa è stato fatto (alla fonte)

**Tempie e fronte** (`src/12`, ramo `out461` dentro `_campo454`):
- dato nuovo `hq` in `indice.json` (35 valori, quota della fronte ×100) misurato su **123 figurine stempiate** da
  `tools/ritratti/attaccatura-461.py` (stesso procedimento della sonda; 4 escluse, capelli non più scuri della pelle). `indice.json` cambia
  solo per il campo `hq` (verificato: identico togliendolo). Passa per `aspettoFigurina225` (src/16) e per il banco (src/12);
- il gioco riporta la quota sulla **sua** testa: sagoma del cranio vista davanti (pelle + guscio dei capelli), cerchio ai minimi quadrati,
  sommità per colonna, sopracciglia a el +5 (misurato sul render: stessa riga sui cinque corpi);
- il campo dell'alfa è la **distanza dalla linea dell'attaccatura nel piano della vista davanti**, non lo scarto verticale: l'angolo della
  «M» ha un tratto quasi verticale e lo scarto verticale lì faceva il gradino. Rampa e sfumatura sono quelle del 454 (9°), la pelle scoperta
  è la **testa ridipinta del 454**: stessa superficie e stessa luce della fronte;
- per gli stempiati senza `hq` (biondi) resta la resa del 454.

**Nuca senza rettangoli chiari** (`_finoAlBordo461`, src/12). Ho scomposto la nuca a strati (con e senza guscio, con e senza ridipintura,
render d'identità): i rettangoli chiari sono la pelle **dove il guscio finisce** (le sue celle seguono la geometria, a scalini) mentre
l'alfa dei capelli non è ancora a zero: sopra il bordo la pelle è velata dai capelli, sotto no. Il guscio non si allunga (il 454 ha misurato
che sul collo buca in movimento): si **accorcia l'alfa**, limitando il campo con la distanza dal bordo del guscio, così sul bordo l'alfa vale
0 anche col rumore. Il polo della griglia non conta come bordo: la prima versione lo contava e la sommità perdeva i capelli (sagoma −3 px,
misurato e corretto).

**Bordo basso dei ricci sfumato** (src/16 e src/12). Scomposto a strati, lo scalino **non è il nostro strato** (finisce più in alto) ma il
bordo dei **capelli dipinti** nella trama della testa. La ridipintura del 454 ha ora un secondo modo (`uRip454 = 2`, solo per le calotte
«ricci» e «ricci-medi»): un peso che ridipinge di pelle solo una fascia di 6 px sul bordo dei capelli dipinti e il contorno della trama
dipinta entro 10 px (pixel non-pelle o pelle **scura**: i pixel marroni del contorno che il criterio della pelle del 454 lascia passare
facevano una riga scura frastagliata, misurato); la tinta della pelle vale solo sulla parte ridipinta. In più lo strato dei ricci sotto
+15° ha l'alfa a rampa dal suo bordo (le celle intere non fanno più spigolo). Sopra +15° (fronte e tempie dei ricci) nulla cambia.

## 3. Misure DOPO

### Tempie — `misura-461.mjs` e guardiano `somiglianza-454` esteso (notte; il giorno dà gli stessi numeri)

| corpo | centro | tempia sinistra | tempia destra |
|---|---|---|---|
| Noah Marshall | 49° / 47,3° (Δ 1,7) | 56° / 55,9° (Δ 0,1) | 56° / 54,3° (Δ 1,7) |
| Keith Carr | 52° / 50,7° (Δ 1,3) | 60° / 60,0° (Δ 0) | 59,5° / 59,0° (Δ 0,5) |
| Rupert Hammond (29) | 58° / 58,0° (Δ 0) | 61° / 60,0° (Δ 1) | 62° / 60,2° (Δ 1,8) |
| Jackson Burke (37) | 50° / 48,2° (Δ 1,8) | 62° / 61,5° (Δ 0,5) | 60° / 58,1° (Δ 1,9) |
| Connor Quinn (58) | 56° / 54,8° (Δ 1,2) | 63° / 61,8° (Δ 1,2) | 61° / 59,7° (Δ 1,3) |

Tutti entro le soglie (massimo 1,8° al centro contro 3, 2,2° sulle tempie contro 4). Lo scarto residuo è sempre positivo (il 3D appena più
calvo della figurina, 0-2°): lo dichiaro, è il resto della prospettiva e del passo della rete (2,8°).

### Nuca e ricci — guardiano nuovo `bordi-461`

Soglie dichiarate prima di misurare: alfa dei capelli sulle celle di bordo del guscio ≤ 0,02; transizione capelli→pelle dei ricci ≥ 3 px;
salto di L* sulla nuca ≤ 6; scalini del bordo ≤ 1 px.

| | verde (461) | rosso (resa 454) |
|---|---|---|
| alfa sul bordo del guscio, Noah / Keith / Rupert | **0,000** (184 celle) | 0,645 |
| bordo basso dei ricci (Sebastian Maxwell), transizione | **18 px** | 6 px |
| sfumatura del bordo dipinto | sì | no |

**Correzioni dichiarate** (nella testa del guardiano): (1-2) la transizione si cerca attorno al salto più forte di ogni colonna e attorno
alla mediana delle colonne (prima prendeva la luce del collo, le orecchie e la cucitura verticale della nuca); (3) **con 3 px il rosso
passava** (5-6 px): la soglia sale a 10 px, più severa; (4) **salto di L* e scalini restano solo misura**: a questa risoluzione non separano
i bracci (salto di L* verde 3,2-4,7, rosso 2,8-3,6; scalini verde 1,2-36, rosso 1,6-6,2), cioè non vedono il difetto. Lo dico chiaro: per
la nuca è giudicata la **causa** (alfa sul bordo), non l'aspetto dell'immagine.

### Il criterio A del 454 per gli stempiati

Col 461 acceso, l'attaccatura degli stempiati sta 0,29-0,39 u (occhi-bocca) sopra il valore della figurina **in unità assolute**: è proprio
la misura che la madre ha smentito (il cranio più alto). In `somiglianza-454` per questi corpi il criterio A non è più giudicato, è stampato
e sostituito dalle tempie 461. C ed E (colore, chiazze, luce delle tempie, gradini) restano giudicati e sono verdi. Per i raccolti (Gary
Howard, Oscar Hayes) A resta com'era.

## 4. Foto (`docs/collaudo-po/461-*.png`)

`461-{notte,giorno}-N-nome.png`: PRIMA (resa del 454) sopra, DOPO sotto; figurina | davanti | di lato | tre quarti da dietro | da dietro.
N: 1 Noah Marshall, 2 Keith Carr, 3 Rupert Hammond (figurina 29), 4 Jackson Burke (37), 5 Connor Quinn (58), 6 Sebastian Maxwell (ricci).
`461-{notte,giorno}-partita.png`: primo piano in **partita vera** (fase `playing` raggiunta coi tasti del gioco) di Noah Marshall e Keith Carr.

Le ho guardate. Cosa si vede, onestamente:
- **davanti**: tutti e cinque gli stempiati hanno ora la fronte alta e le tempie scoperte a «M» come nelle figurine; il bordo è sfumato,
  niente chiazze né gradini (C ed E del 454 verdi); in partita, primo piano di Noah e Keith: stessa cosa;
- **nuca**: i rettangoli chiari non ci sono più, i capelli finiscono con una sfumatura;
- **ricci**: da dietro il bordo basso è sfumato, non più a scalini; di tre quarti il taglio resta un po' dritto (è la forma dei capelli
  dipinti, non uno scalino);
- **residui nuovi, visibili perché ora c'è più fronte scoperta**: (a) le **pieghe e la cucitura della maglia CGTrader** sulla fronte (la
  stessa cucitura centrale del dubbio 5 del 454, più qualche piega diagonale), su Connor Quinn e Rupert Hammond le più evidenti; (b) di
  lato, sopra la tempia, un **piccolo puntino scuro** su Noah, Keith, Jackson e Connor, che prima stava sotto i capelli: non l'ho misurato,
  sospetto un granello o un bordo d'isola UV della trama della testa (vedi dubbio 3); (c) **di lato il profilo della fronte ha un
  piccolo rilievo** vicino alla nuova attaccatura: è il gradino geometrico del volume dei capelli dipinti della maglia (misurato dal 454:
  1-1,4 cm), che prima stava sotto i capelli. È geometria CGTrader: non l'ho toccata (vedi dubbio 2);
- di lato, la tempia scoperta finisce con una striscia di capelli davanti all'orecchio: è quello che fanno le figurine.

## 5. Catena del giro

`node ci-runner.mjs giro somiglianza-454 bordi-461 capelli-445 pelle-240 barba-capelli-432 attaccatura-414` (6 guardiani + 17 sentinelle):
vedi § 5bis, riempito a catena finita.

## 6. File toccati

`src/12-three-match-view.jsx` (`_g461`, ramo `out461` in `_campo454`, `_finoAlBordo461`, `_sfuma461`, ricci in modo 2, `hq` dal banco),
`src/16-scene-3d-cerimonie.jsx` (peso B del bordo dipinto in `_fill454`, modo 2 nello shader di `_pelle225`, `hq` in `aspettoFigurina225`),
`CARRIER-MANAGER-AV.html` ricomposto; `assets/portraits/ai/indice.json` (campo `hq`); `tools/ritratti/attaccatura-461.py` (+ `.json`),
`tools/ritratti/indice-volti.mjs`, `tools/foto-461.py`; `tests/visual/misura-461.mjs` (sonda), `bordi-461.mjs` (guardiano nuovo),
`somiglianza-454.mjs` (esteso), `misura-454.mjs` (`scatta454` con `dist`, predefinito invariato), `foto-461.mjs`, `package.json`,
`ci-runner.mjs` (riga MAPPA `src/12-|src/13-`, quella che esiste già); foto `docs/collaudo-po/461-*.png`.

## 7. Dubbi per il PO (la consigliata per prima, già applicata dove dice «applicata»)

**1. Quanto scoprire le tempie.**
- **(consigliata, applicata)** Quanto nella figurina, misurato in quota della fronte e riportato sulla testa del gioco (scarto 0-2°,
  sempre un filo più calvo).
- Un filo meno (−2°/−3°), per compensare lo scarto residuo e le pieghe della fronte che ora si vedono di più.
- Tenere la resa del 454 (attaccatura in altezza assoluta): somiglia meno, ma copre più fronte.

**2. Le pieghe, la cucitura e il rilievo della fronte (maglia CGTrader), ora più visibili.**
- **(consigliata)** Un giro dedicato che sfumi nello shader della testa la sola zona ridipinta (la ridipintura del 454 viene dalla trama,
  che porta pieghe e cucitura), misurato con la sonda delle chiazze del 454 allargata alla fronte nuova.
  Per il rilievo, un'ombra di correzione nello stesso shader (nessuna maglia toccata), misurata sul profilo di lato.
- Lasciare così: è la pelle vera della testa, le pieghe ci sono anche sui corpi senza strati.
- Abbassare un po' l'attaccatura (dubbio 1, seconda opzione): copre parte del rilievo, somiglia meno.

**3. Il puntino scuro sopra la tempia, di lato.**
- **(consigliata)** Misurarlo in un giro breve: trovare il texel (isola UV) e allargare il peso della ridipintura a quell'isola, come il
  454 ha fatto coi «puntini scuri sulla cucitura diagonale».
- Lasciare così (si vede solo di lato e da vicino).
- Coprirlo con un ciuffo (inventato, non è nella figurina).

**4. Ricci: il taglio dritto visto di tre quarti.**
- **(consigliata)** Applicare il metodo del 454 anche ai ricci (testa ridipinta e alfa per pixel su tutto lo strato), con la stessa
  misura di somiglianza contro la figurina: è un giro intero.
- Lasciare così (bordo sfumato, scalini spariti).
- Allargare la sfumatura del bordo dipinto (più morbido, ma i ricci arretrano sulla nuca).

**5. Misura della nuca sull'immagine.**
- **(consigliata)** Lasciare giudicata la causa (alfa sul bordo del guscio) e rifare la misura sull'immagine con un primo piano della nuca
  a risoluzione più alta, quando servirà.
- Giudicare anche il salto di L* con soglia più bassa (oggi non separa i bracci: sarebbe una soglia cieca).

**6. Biondi stempiati (4 figurine senza `hq`).**
- **(consigliata)** Misurarli con un criterio di colore diverso (i capelli non sono più scuri della pelle) in un giro dedicato.
- Lasciare la resa del 454 per loro (oggi è così).
