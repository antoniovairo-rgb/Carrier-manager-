# RAPPORTO giro 488 — i volti in partita da vicino (PO-700)

Giro del 29/11/2026. Base: `sviluppo/giro478-teste-ricci-selfie`. Ramo: `sviluppo/giro488-teste-volti-partita`.
Il gioco **non cambia**: tutto resta dietro `window.__CPM_TESTE470`, spento di default. `GAME_VERSION`, `main`, `lavoro/**` e
`docs/governo` non toccati. Nessun asset nuovo scaricato; nessuna foto di persone: solo figurine del repo.
Rosso del giro: `window.__CPM_NO_G488` (il volto torna quello del 478).

**In una riga.** I volti «incollati» non erano un problema di pittura ma di **punti sbagliati**: il catalogo 467, su cui il ritratto si
allineava, mette gli occhi sulle sopracciglia in un terzo delle figurine e a volte la bocca sui baffi. Ora il ritratto si allinea sui
punti veri (riletti e guardati su tutte le 1.000 figurine), a scala unica, e sono le **orbite della geometria** ad andare dove sono gli
occhi. In più: la pelle dei lati prosegue il ritratto (niente scalino guancia/orecchio), i livelli bassi usano le UV del lod0, il volto
ha più texel, il grigio del mister è sale e pepe.
**Non fatti**: striscia scura dietro nei ricci, dente alla tempia, tempie brizzolate (§7).

---

## 1. Le cause, misurate

| # | Difetto visto dal PO | Causa misurata | Numero |
|---|---|---|---|
| 1 | volti appiattiti o «incollati» | **il catalogo dei punti è sbagliato**: riga degli occhi sulle sopracciglia, «pupille» più strette delle iridi vere | occhi oltre 15 millesimi troppo in alto in **374 figurine su 1.000**, oltre 30 (≈ 10 mm sulla testa) in **314**; distanza delle iridi / «pupille» del catalogo: mediana **1,18** |
| 2 | bocca e mento deformati di profilo (corpo 2) | la **bocca del catalogo sta sui baffi**: le labbra finivano dipinte sul mento | bocca fuori di oltre 15 millesimi in **283** figurine, oltre 40 in **182**; sulla figurina 84 (il corpo 2): 576 contro 636 vero = **21,8 mm** sulla testa |
| 3 | idem, su tutti | il ritratto veniva **allargato** per portare le «pupille» a 60 mm, ma le orbite del modello stanno a **55,8 mm** e gli occhi veri dei ritratti a **64,8 mm** (mediana sulle 1.000; 59,4-71,2 fra il 2° e il 98° percentile) | iride resa a 6,0-19,5 mm dal centro dell'orbita (8 soggetti, braccio 478) |
| 4 | bordo della maschera fra guancia e orecchio | a 46°-60° il ritratto finiva e cominciava la pelle del pacchetto nella carnagione del catalogo, che **non è** la pelle del ritratto; in più il volto veniva riportato alla carnagione sui bordi | salto di colore fra fasce vicine della guancia: fino a **14,2** (CIE76) nel 478 |
| 5 | riga scura dal mento all'orecchio (non segnalata, vista da me) | la barba di lato era una **fascia a tinta piena** fra due linee: su una barba corta è un «sottogola» | provato togliendola: la riga sparisce |
| 6 | risoluzione bassa del viso | il volto aveva **1,00 mm per texel** (misurato sui triangoli del lod0) mentre la figurina porta **0,63 mm per pixel**: la cottura buttava via nitidezza. Sotto il mento il ritratto, proiettato di fronte su una superficie che guarda in giù, si stirava in striature | — |
| 7 | (scoperta) volto che «scivola» sui livelli bassi | lod1 e lod2 hanno **UV loro**, non coerenti col lod0 su cui si cuoce la trama | somiglianza davanti del lod2 inferiore a quella del lod0 di **0,034-0,066** |

Tre cose che ho misurato e che **correggono** i rapporti precedenti:
- le tavole del 478 erano «buone» perché **8 dei 10 soggetti del guardiano hanno il catalogo quasi giusto** (occhi entro 6,5 millesimi);
  i tre corpi della partita (858, 84, 129) no: 28 · 11,5 · 35 millesimi sugli occhi, 60 sulla bocca dell'84. Il campione del guardiano
  non era rappresentativo;
- la scala occhi-bocca è giusta nei due versi: coi punti veri, il cranio dei rasati del ritratto misura **144,4 mm** contro i **144,6**
  della testa 3D (mediana su 80 rasati). Il ritratto **non va allargato** e non c'è prospettiva da correggere;
- il naso del pacchetto sporge **26 mm** dalla base e 30 dalla radice (profilo di mezzeria del lod0): è lo stesso naso lungo su tutti.

## 2. Le correzioni

Tutte in `src/16` dentro `TESTE470-INIZIO…FINE`, dietro `_v488()`; file derivati rifatti con gli strumenti (riproducibili).

1. **Punti veri del volto** — `tools/volti-488.py` → `assets/teste470/volti-488.json` (30 KB): iridi e riga fra le labbra delle 1.000
   figurine con la lettura robusta del 478. 955 accettate; 41 rifiutate dai controlli pensati per i selfie (chiome lunghe, volti femminili
   dello staff) e **rilette coi margini larghi**; 4 che la lettura rifiuta comunque, **prese a mano** da me su un ingrandimento (30, 123,
   617, 699). Guardati: un campione di 45 accettate, **tutte** le 41 rilette, le 4 a mano (`488-punti-campione.png`, `488-punti-riletti.png`).
   Il catalogo 467 non è stato toccato: i bracci rossi lo usano ancora.
2. **Una scala sola, e le orbite vanno agli occhi** — il ritratto si allinea su occhi e bocca veri con la sola scala occhi-bocca; la
   differenza fra occhi del ritratto e orbite del modello la prende la **geometria**: le orbite si spostano di lato (`R.orb`, funzione
   continua, uguale sui tre livelli). Spostamento: mediana **4,5 mm**, 1,8-7,7 fra 2° e 98° percentile; il limite di 8 mm scatta su **15**
   figurine (lì il resto lo prende la scala orizzontale). La testa inclinata nel ritratto si raddrizza. L'asse del volto resta quello del
   catalogo quando sta entro 8 millesimi dal centro delle iridi (985 su 1.000).
3. **Cucitura** — la pelle dei lati prosegue ciò che il ritratto mostra sul suo bordo, quota per quota (lati) e colonna per colonna
   (sotto il mento); prosegue per intero solo lo **scuro** (ombra di barba, barba); un bordo più chiaro o più grigio è il riflesso di
   studio e non si porta (era una chiazza grigia sulla guancia: figurine 6 e 84, provato). Il ritratto finisce a 54° invece che a 60°.
   La **testa** ha la pelle media del ritratto; torna alla carnagione del corpo lungo il collo (quota 1,50 → 1,42).
4. **Barba di lato** — via la fascia a tinta piena. Chi ha la barba nel catalogo la porta fino alla basetta per continuazione, col bordo
   alto che sale di 28 mm verso l'orecchio ed è mosso di ±2,5 mm.
5. **Naso** — sporgenza accorciata del 18 % su tutti (scelta mia: vedi domanda 2).
6. **Nitidezza** — `tools/teste-470.py`, `impagina488`: seconda impaginazione delle UV (attributo `TEXCOORD_1`; la prima resta per i
   rossi). Il volto passa da **1,00 a 0,73 mm per texel** (mediana, stessa trama 512²); nuca 1,56 → 1,53, sommità 1,40 → 1,07,
   orecchio/tempia 1,74 → 1,33. I texel non sono più quadrati (fino a 1,45 : 1). Dove la pelle guarda in giù il ritratto non si proietta.
7. **Stesso volto sui tre livelli** — i vertici di lod1 e lod2 prendono la UV del punto più vicino sulla superficie del lod0 (1.319 e
   469 vertici; spostamento mediano 0,43 e 0,91 texel, 90° percentile 2,45 e 4,28).
8. **Sale e pepe** — sui grigi si misura nel ritratto la quota di pixel della chioma più scuri di 0,80 volte la sua luce media e il loro
   colore; la cottura li rimette come fili sottili lungo il verso dei capelli. La tinta dei fili è per due terzi quella del grigio
   (coi soli pixel scuri uscivano marroni: provato e guardato).

## 3. Misure prima / dopo

Guardiano nuovo `tests/visual/teste-488-volti.mjs` (banco, blocco vero di `src/16`; soggetti 84, 858, 129, 12, 15, 5, 9, 773).

| Misura | 478 (`__CPM_NO_G488`) | 488 | Soglia |
|---|---|---|---|
| E1 occhi nelle orbite (mm, occhio peggiore) | 6,0 – 19,5 | 0,5 – 2,2 | ≤ 4,1 |
| E1 bocca sulla bocca (mm) | 0,2 – 21,8 (84: 21,8 · 858: 3,6) | 0 – 0,2 | ≤ 1,9 |
| E2 cucitura guancia → orecchio (CIE76, salto più grande fra fasce di 8°) | 1,3 – 14,2 (858: 12,2 · 12: 14,2 · 773: 10,3) | 1,8 – 6,9 | ≤ 8,6 |
| E4 mm per texel sul volto (dalla geometria montata, non dalla resa) | 0,98 | 0,71 | ≤ 0,85 |
| E5 somiglianza davanti lod0 − lod2 | 0,034 – 0,066 | −0,005 – +0,004 | ≤ 0,019 |
| E6 sale e pepe, mister 1 (% di pixel della chioma sotto 0,85 × mediana) | 0 | 11,5 | ≥ 5,8 |

Soglie fissate **dopo** la misura dei due bracci, a metà strada (`tests/visual/teste-488-soglie.json`, con le misure nella nota).

Cose che i numeri **non** dicono a favore del 488, dette chiare:
- **E2 su 84 e 129 il verde è peggiore del rosso** (6,0 contro 3,0 e 6,9 contro 5,2): l'ombra di barba che prosegue fa più gradino
  di una pelle a tinta unita. La soglia separa i bracci solo perché tre soggetti del 478 stanno oltre 10;
- E1 è una misura sulla **corrispondenza** (dove la cottura mette l'iride vera), non sui pixel. L'ispezione sui pixel («il punto più
  scuro entro 3 mm dal centro dell'orbita, diviso la guancia») la stampo ma **non la giudico**: 0-0,10 nel 488, 0,07-0,22 nel 478; non
  separa abbastanza, perché anche ciglia e sopracciglia sono scure;
- la somiglianza davanti del lod0 **non migliora** in media (0,76-0,91 contro 0,78-0,91) e sull'84 scende (0,763 contro 0,859): nel 478
  quella misura confronta la resa col ritratto letto coi punti del catalogo, cioè col proprio errore. Non è una prova che l'84 somigli
  meno; non ho una misura di somiglianza indipendente dal braccio, e lo dichiaro;
- le soglie poggiano su **8 soggetti**.

Batteria dei giri 470-478 (`teste-470-guardiano.mjs`): nel 488 le corrispondenze figurina ↔ testa sono quelle della testa resa (lettura
del gioco, orbite spostate) e la pelle di riferimento dei lati è quella del ritratto, non la carnagione del catalogo. **Nessuna soglia
abbassata.** Prima di queste due correzioni il verde aveva 36 prove rosse; le ho chiuse correggendo il codice (barba, cucitura, UV dei
livelli) e non la misura, tranne le due cose dette. Esiti in §5.

## 4. Peso

| Misura | 478 | 488 | Nota |
|---|---|---|---|
| `testa-lod0/1/2.glb` | 333 · 128 · 50 KB | 373 · 143 · 56 KB | +61 KB in tutto (la seconda impaginazione) |
| `volti-488.json` | — | 30 KB | si scarica solo a interruttore acceso |
| File di gioco | 8.312.766 byte | 8.329.495 byte | +16,7 KB (spento) |
| Trama per testa | 512² | 512² | invariata: **nessuna memoria grafica in più** (calcolato, non letto dalla scheda) |
| Triangoli, ingresso in campo (22 corpi) | 315.222 – 315.320 | 315.074 – 315.168 | sette giri per braccio |
| Chiamate di disegno | 776 – 787 | 776 – 785 | |
| Fotogrammi al secondo (banco software) | 4,3 – 4,7 | 4,2 – 5,0 | misura rumorosa: **non posso confermare** né un calo né un guadagno. Sul telefono **non misurato** |
| Cottura di una testa (banco) | 621 – 1.028 ms | 527 – 1.181 ms | letture sparse, non una misura dedicata: **non posso confermare** il confronto |
| `pelle.webp` | letta a 512² | letta a 1024² e riportata nella nuova impaginazione | 4 MB in più **durante il caricamento**, poi liberati (calcolato) |

## 5. Guardiano

`npm run teste-470` ora esegue, in ordine: verde · rosso (interruttore spento) · rosso 474 · rosso 478 · **verde senza 488** (la batteria
vecchia sul volto del 478: deve restare verde) · **`teste-488-volti` verde** · **`teste-488-volti` rosso** (`CPM_NO488=1` →
`window.__CPM_NO_G488`: deve uscire rosso su E1, E2, E4, E5, E6) · `volto-478`.

Esiti eseguiti da me a mano sul codice finale, uno per uno: verde **0 fallite, 0 non giudicate** · rosso (main) 129 fallite · rosso 474:
D1-D5 · rosso 478: D6 e D7, altre 0 · verde senza 488: 0 fallite · volti 488 verde: 0 fallite · volti 488 rosso: rossi E1 E2 E4 E5 E6.

**Catena di chiusura** (`node ci-runner.mjs giro teste-470 pelle-240 aspetto-412 tunnel-245`): vedi §9, scritto a catena finita.

Limiti dello strumento: il guardiano gira sul **banco**, non in partita (in partita ci sono le foto, non misure); «giorno e notte» e
«tre quarti» sono coperti dalle foto, non da misure; la sonda `vicino-488.mjs` è uno strumento di collaudo, non un guardiano.

## 6. Le foto, guardate una per una

In `docs/collaudo-po/`. Riga alta = 478, riga bassa = 488 (le righe «478» sono rifatte ora col codice del 478, `__CPM_NO_G488`).

**`488-partita-giorno-primi-piani.png`, `488-partita-notte-primi-piani.png`** — figurina · 478 davanti / tre quarti / profilo · 488
davanti / tre quarti / profilo, sui **tre corpi della foto bocciata** (858, 84, 129), ingresso in campo. La sonda ora inquadra giusto:
nelle foto del 478 il volto di lato usciva dal quadro perché il centro era preso dall'osso e non dai vertici resi (corretto).
- 478: i tre «mostriciattoli» si vedono bene: volto schiacciato e largo, occhi bassi; sull'84 le labbra sul mento e, di profilo, un
  becco; baffi stirati fin sulla guancia;
- 488: tre volti umani e riconoscibili davanti, di tre quarti e di profilo; occhi nelle orbite, bocca al suo posto, naso meno lungo.
- **Difetti che vedo nel 488**: sull'84 la guancia verso l'orecchio ha **chiazze** (una più scura sulla mandibola, una più grigia sopra)
  e orecchio e collo sono un po' più chiari del viso; sull'858 la **fronte è alta** (l'attaccatura sta più su che nella figurina: c'era
  già nel 478, non l'ho corretta); i capelli dell'858 restano ricci a cespuglio mentre la figurina ha un taglio corto sfumato (classe
  del catalogo, non di questo giro); di notte le foto sono quasi uguali a quelle di giorno (nel tunnel la luce è la stessa);
- il viso da vicino è più leggibile ma **non è nitido come la figurina**: la sorgente è un ritratto di 512 pixel.

**Tavole `488-{giorno,notte}-*.png`** (13 soggetti × 2 ore: i dieci del guardiano più 84, 858, 129; `-lod1`, `-lod2` per ricci e 84).
- stempiato (29), rasato (9), mister 2 (273), lunghi raccolti (3), biondo (32): quasi uguali al 478 (avevano il catalogo giusto), col
  volto appena più stretto e il naso più corto. Sui lunghi raccolti resta una **macchia scura sulla guancia** vicino all'orecchio (c'era
  anche nel 478, più piccola);
- ricci (5): volto meno largo; chioma invariata;
- barba folta (12): il viso non è più schiacciato, il collo ha il colore del viso (nel 478 era più arancione); la barba di lato arriva
  alla basetta ma **sfuma**, mentre nella figurina è piena;
- baffi (15): occhi e sopracciglia tornano al loro posto (nel 478 le sopracciglia erano sugli occhi);
- grigio alle tempie (6): **qui il 478 era migliore di lato**: barba nera piena e netta fino alla basetta, come nella figurina; nel 488
  la barba di lato è più rada e sfumata;
- mister 1 (773): capelli sale e pepe con fili scuri; da dietro il disegno dei fili è **regolare, un po' «a venature di legno»**; la
  barba grigia di lato è più debole che nel 478; il collo ora ha il colore del viso;
- 84, 858, 129: da mostriciattolo a volto; restano le chiazze sulla guancia dell'84 dette sopra;
- lod1 e lod2: il volto resta al suo posto (nel 478 sul lod2 le labbra dell'84 erano un becco); sul lod2 dell'84 si vede una **riga
  verticale sul mento** (la mezzeria) e sul lod2 dei ricci un punto scuro all'orecchio (c'era già).

**`488-vicino-{giorno,notte}-{84,858,12}.png`** — più vicino delle tavole: davanti · 45° · 75° · profilo, 478 sopra e 488 sotto.

**`488-punti-campione.png`, `488-punti-riletti.png`** — i punti letti (cerchi verdi sulle iridi, riga sulla bocca).

## 7. Residui

**Non fatti in questo giro** (i tre residui del 478 che il mandato chiedeva «se possibile»):
- **striscia scura al centro dietro nei ricci**: non toccata;
- **dente alla tempia**: non toccato. La misura dei gradini dell'attaccatura sullo stempiato è passata da 1,18 a **1,19 mm** (soglia
  1,4), cioè non è peggiorata, ma il dente si vede ancora nelle tavole di mister 1 e del biondo;
- **tempie brizzolate**: non fatte.

**Difetti che restano, visti nelle foto**: chiazze sulla guancia dei volti scuri con ombra di barba (84); barba piena di lato più rada
della figurina (6, 12, 773); attaccatura alta sull'858; venature regolari nel grigio da dietro; riga della mezzeria sul mento nel lod2;
bocca senza rilievo di labbra nella geometria (di profilo le labbra sono dipinte su una superficie quasi piatta: misurato sul profilo di
mezzeria, non corretto); il naso è lo stesso per tutti; la larghezza della testa è la stessa per tutti.

**Non verificato**: mister in partita, premiazione, gala; esultanza e highlight (ho fotografato solo l'ingresso in campo); telefono;
le 1.000 figurine a vista (ho guardato 13 teste 3D e i punti di 90 figurine).

## 8. Domande al PO

Ho applicato l'opzione consigliata in tutte; rispondi solo se vuoi cambiare.

**1 — I punti del volto.**
1. **Punti riletti per tutte le 1.000 figurine, usati solo dalla testa 3D (consigliata, già applicata).**
2. Rifare anche il catalogo 467 con questi punti (cambia i file derivati e tutto ciò che legge il catalogo): giro dedicato.
3. Tornare al catalogo: sconsigliata (è la causa dei mostriciattoli).

**2 — Il naso.**
1. **Sporgenza accorciata del 18 % su tutti (consigliata, già applicata).**
2. Naso del pacchetto com'era.
3. Naso diverso per giocatore: di fronte la sporgenza non si legge; servirebbe un'altra fonte.

**3 — La barba piena di lato.**
1. **Per continuazione dal ritratto, sfumata verso la basetta (consigliata, già applicata):** nessun «sottogola» sulle barbe corte;
   le barbe piene sono più rade della figurina.
2. Barba piena dipinta a tinta piena solo per chi ha «barba piena» nel catalogo, continuazione per gli altri: più fedele su 6 e 12,
   da provare che non torni la riga scura. Un giro.

**4 — Accendo?**
1. **No: prima guardi queste foto (consigliata, già applicata: interruttore spento).**
2. Un altro giro prima, su chiazze della guancia, barba piena e residui del §7.
3. Accensione solo nelle cerimonie.

## 9. File, ramo ed esito della catena

| Toccati | |
|---|---|
| `src/16-scene-3d-cerimonie.jsx` | solo dentro `TESTE470-INIZIO…FINE`, dietro `_v488()` |
| `CARRIER-MANAGER-AV.html` | ricomposto (`build-src`; `check-src` allineato) |
| `tools/teste-470.py` · `assets/teste470/testa-lod{0,1,2}.glb` · `derivazione.json` | seconda impaginazione e UV dei livelli riportate dal lod0; `--controlla`: 0 differenze |
| `tools/volti-488.py` · `assets/teste470/volti-488.json` | nuovi |
| `tests/visual/teste-488-volti.mjs` · `teste-488-soglie.json` · `vicino-488.mjs` | nuovi (guardiano, soglie, sonda) |
| `tests/visual/teste-470-guardiano.mjs` · `teste-470.mjs` · `teste-470-partita.mjs` · `package.json` | corrispondenze della testa resa, braccio «senza 488», braccio 478 nelle sonde, inquadratura della sonda di partita |
| `docs/collaudo-po/488-*.png` · questo rapporto | nuovi |

**Catena di chiusura** (`node ci-runner.mjs giro teste-470 pelle-240 aspetto-412 tunnel-245`, 29/11, sul codice del commit `a712ea5`;
dopo quel commit sono cambiati solo questo rapporto e nessun file di gioco): **21 verdi su 21**, nessun passo ripetuto.
Verdi: `teste-470` (tutti i bracci, compresi «senza 488», `teste-488-volti` verde e rosso, `volto-478`; 346 s), `pelle-240`,
`aspetto-412`, `tunnel-245` e le 17 sentinelle (`mappa-unica`, `test:logic`, `save-compat`, `replay`, `migrazione-194`,
`design-system`, `tema-unico`, `griglia-mobile`, `render-3d-023`, `tunnel-285`, `home-298`, `web-237`, `career-critical`,
`battito-264`, `partita-vera`, `gk-dive-sync`, `schermate-97`).
I file che la catena riscrive da sé (`docs/governo/STABILITA.json`, le schermate di `docs/collaudo-grafico/`) li ho riportati com'erano.

**Non eseguiti**: gate 14/14 completo, guardiani di carriera, `spalle-146` (dichiarato rosso su main nel 470), prova sul telefono,
treno su GitHub (il ramo è `sviluppo/**`, non `lavoro/**`).

**Ramo**: `sviluppo/giro488-teste-volti-partita`. **Ultimo commit**: quello che porta questo paragrafo (vedi `git log -1`); il codice
di gioco è fermo al commit `a712ea5`.
