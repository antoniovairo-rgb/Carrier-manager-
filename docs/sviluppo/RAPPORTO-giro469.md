# Rapporto giro 469 — i piedi dei corpi lontani e la rotazione sul posto (PO-697)

**28/11/2026 · ramo `sviluppo/giro469-piedi-lontani` · base `sviluppo/giro455-fermo-non-corre` (4a7e5de) · nessun bump di
`GAME_VERSION`, `docs/governo` non toccato.**

File toccati:

- `src/12-three-match-view.jsx` (+ build `CARRIER-MANAGER-AV.html`): piedi piantati e passi (`_passi469`), ritmo del mixer sulla
  camera disegnata (`_vp469`), sonda `__CPM_J469`, voce `__CPM_CAUSA469` del testimone;
- `tests/visual/ferma-455.mjs`: terzo braccio (rosso `__CPM_NO_G469`) e tre controlli nuovi;
- `tests/visual/misura-469.mjs` (sonda dei salti), `tests/visual/foto-469.mjs` (foto);
- `docs/collaudo-po/469-lontano.png`, `docs/collaudo-po/469-portiere.png`, questo rapporto.

---

## 1. La causa dei salti dei corpi lontani (No Blind Fix)

**Strumento.** `misura-469.mjs` arma `window.__CPM_J469`. Per ogni piede che salta oltre 40 cm in un fotogramma con la radice ferma,
registra i 6 fotogrammi prima e i 3 dopo:

- piede in coordinate del bacino;
- azioni vive del mixer, con peso e tempo;
- ultimo aggiornamento del mixer e suo ritmo;
- dettaglio (lod);
- se il corpo è in quadro.

Scene gi0 e gi89, successo e fallimento, GLB acceso, notte.

**Le cinque piste del PO, verificate sui dati:**

| pista | esito |
|---|---|
| cambio di dettaglio CGTrader con scheletri diversi | **no**: nei salti la variante è la stessa prima e dopo, e il testimone del 455 riparte già da capo al cambio |
| clip che riparte | **no**: il tempo della clip di riposo scorre regolare attraverso il salto |
| mixer che si azzera | **no**: il tempo del mixer cresce regolare |
| frustum culling che salta l'aggiornamento | **no**: lo scheletro è aggiornato a ogni disegno |
| riposizionamento a scatti | **no**: la radice si sposta di 0-1,5 cm nel fotogramma del salto |

**La causa misurata: uno scambio di posa in UN fotogramma.** Nel fotogramma del salto i pesi passano, per esempio:

- da `jog 1` a `idle 1`;
- da `jog 1` a `mx-defend-ready 1` (la guardia).

Il corpo passa da «corsa congelata a metà falcata» a «riposo» in un colpo solo. Il piede che era avanti, o in aria, si trova di colpo
dove lo vuole la posa di riposo: 25-70 cm più in là.

**Chi lo fa: la correzione del giro 455 stesso.** A fermo confermato la miscela corsa/riposo scende a 20/s. Con il fotogramma tappato
a 0,05 s il passo vale 20 × 0,05 = **1**: la miscela arriva a zero in un fotogramma. Quando una squadra si ferma insieme (lettura
della scena), succede a tutti nello stesso istante: **18 corpi nello stesso fotogramma**, la scena descritta dal 455.

Confronto sulle stesse scene, con il LOD dell'animazione spento (salti oltre 40 cm, tutti i corpi):

| braccio | salti | eventi di squadra (più di 5 corpi insieme) |
|---|---|---|
| con la correzione 455 | 130 | 2 (18 corpi ciascuno) |
| senza la correzione 455 | 55 | 0 |

⚠️ **Il 455 aveva scritto «li misuro uguali con la correzione spenta e accesa»: non è così.** Con la stessa sonda la differenza è
130 contro 55. Non so dire da qui perché la misura del 455 non la vedesse: il suo registro `big` mescolava corpi in quadro e fuori, e i
gesti.

**Causa secondaria, misurata: il ritmo ridotto del mixer.** Il LOD dell'animazione campiona i corpi lontani 1 fotogramma su 2, 3 o 4.
Fra un campione e l'altro i pesi cambiano ma le ossa no, e al campione dopo la posa salta di quanto è cambiata in 2-4 fotogrammi. Fra i
corpi **in quadro**: 76% a ritmo pieno, 22% a 1 su 2, 3% a 1 su 3-4.

Il ritmo decide «in quadro» con la camera a metà ciclo, prima del disegno. Nei campioni con salto la proiezione dei corpi arrivava a
x = −40, cioè fuori dallo schermo, anche per corpi che il testimone vedeva sullo schermo. Ora decide con la camera dell'ultimo
fotogramma disegnato (`_vp469`).

⚠️ Effetto misurato piccolo: in quadro i corpi a 1 su 3-4 passano da 50 a 22 su ~1.300-1.500. La parte principale è la prima causa.

## 2. La correzione, alla fonte

Rosso: `window.__CPM_NO_G469`.

**Piedi piantati e passi** (`_passi469`, src/12). Vale quando la radice è ferma (sotto 0,3 m/s, scala 1,80 m) e non c'è un gesto in
corso:

1. ogni piede resta **piantato nel mondo**: posizione e orientamento della caviglia, con IK a due ossa coscia-polpaccio nel piano del
   ginocchio della clip;
2. quando la posa chiede il piede a più di 5 cm, il piede fa un **passo**, un piede alla volta, in 0,2 s di animazione:
   - prima si alza;
   - poi si sposta;
   - poi scende;
   - al colmo la caviglia sta 13 cm più in alto.
3. se un gesto finito sta ancora sfumando, i piedi restano piantati e raggiungono il riposo a passi. Il portiere fa eccezione: il
   rientro dal tuffo sposta tutto il corpo di oltre un metro (vedi dubbio 3);
4. appena la radice si muove, o parte un gesto, la presa si scioglie in 0,15 s.

Idempotente come `_spalle146`: nei fotogrammi in cui il mixer non riscrive le ossa, si riparte dall'ingresso della clip. Nessuna
allocazione per fotogramma: i vettori stanno sul corpo.

**Rotazione sul posto di portiere ed eroe: ho scelto i passi.** Con i piedi piantati il corpo gira sopra i piedi e i piedi lo seguono a
passi. È la stessa regola: non c'è una soglia che ferma la rotazione. Eroe, portieri e compagni coi gesti passano dal ramo dei gesti del
ciclo e sono coperti anche lì.

**Alza 13 cm, misurato.** Con 9 cm il piede che passa, a metà passo, restava sotto i 6 cm di dita che il testimone conta come «a
terra»: 96% di scivolamento nei fotogrammi u 0,4-0,8 del passo (difesa). Con 13 cm i fotogrammi del passo scendono a 0-27%.

**La miscela del 455 resta a 20/s.** Ho provato 8/s: il controllo «appoggi con la corsa accesa» di `ferma-455` è uscito rosso (1
appoggio da 32-53 cm). Con i piedi piantati lo scambio in un fotogramma non sposta più i piedi, **ma il busto sì**: vedi dubbio 1.

## 3. Numeri prima/dopo (`ferma-455`, stesse scene, tiro · piazzati · difesa, 2 scene × 2 esiti)

| radice ferma | r469 (prima, `__CPM_NO_G469`) | verde (dopo) |
|---|---|---|
| appoggio mediano | **26,8 cm** (p90 188,5) | **0,7 cm** (p90 76,4) |
| scivolamento, gesti esclusi | 13,9% | **8,2%** |
| scivolamento, tutte le cause | 17,1% | 12,7% |
| corsa sul posto (455) | 0,0% | 0,0% |

Due misure precedenti, con stesure intermedie della correzione, vanno nella stessa direzione:

- appoggio mediano: prima 22,7-27,1 cm, dopo 2,1-3,6 cm;
- scivolamento senza gesti: prima 14,7-16,2%, dopo 11,1-12,9%.

Quelle stesure avevano un passo più basso (9 cm).

Ripartizione del verde per causa (cm di scivolamento a radice ferma, ultima misura):

| causa | piede-fotogrammi | scivola |
|---|---|---|
| piedi piantati, nessun passo | 822 | 2,3% |
| piede che fa il passo, o l'altro mentre passa | 377 | 4,2% |
| rientro del portiere dal tuffo (gesto che sfuma) | 16 | 100% (1.217 cm, il 21% dei cm) |
| gesti in corso (`miss`, `dive`, `kick`) | ~130 | 60-77% |
| presa che si scioglie all'inizio di un gesto | 18 | 56% |
| eroe con la coda di un gesto ancora pesante (≥ 0,3) | 53 | 85% |

**Bersaglio del PO «~2-3% e appoggio < 5 cm».**

- **Appoggio mediano: raggiunto.** 0,7 cm contro meno di 5.
- **Scivolamento: non raggiunto.** 8,2% senza gesti, 12,7% con tutte le cause.

Dove i piedi sono piantati la quota è 2,3%, cioè nel bersaglio. Il resto sta nei passi, nei gesti e nel rientro dal tuffo.

## 4. Guardiano `npm run ferma-455`, esteso

Riga MAPPA esistente `src/12-|src/13-`. Tre bracci sulle stesse scene: verde, rosso 455 (`__CPM_NO_G455`), rosso 469 (`__CPM_NO_G469`).
GLB acceso, notte, ~9 min.

| controllo | condizione | misurato |
|---|---|---|
| (455) verde, corsa sul posto | ≤ 3% | 0,0% |
| (455) rosso 455, corsa sul posto | ≥ 5% | 9,4% |
| (455) verde, appoggi con la corsa accesa | nessuno, o mediana < 5 cm | nessuno |
| (455) verde non peggiora | scivolamento ≤ rosso 455 + 3 | 12,7% contro 12,8% |
| **(469) verde, appoggio mediano a radice ferma** | < 5 cm | **0,7 cm** |
| **(469) verde, scivolamento senza gesti** | ≤ 0,6 × r469 | **8,2% contro 0,6 × 13,9% = 8,3%** |
| **(469) r469, appoggio mediano** | ≥ 5 cm (il guardiano vede il difetto) | 26,8 cm |

Un braccio r469 senza fotogrammi a radice ferma esce 2 (non giudicato = rosso).

⚠️ **Il secondo controllo è stretto, lo dichiaro.** Nelle tre misure il verde è sceso da 0,79 a 0,59 volte il rosso, perché la
correzione è cambiata fra una misura e l'altra. Con la versione finale c'è **una sola misura**, a 0,59 contro il tetto di 0,6. Va
osservato nel treno: se oscilla sopra, è un guardiano instabile da riparare, non una soglia da abbassare. Le soglie del 455 non sono
state toccate.

`CPM_SOLO455=1` gira solo i due bracci del 455, per le misure veloci.

## 5. Foto (GUARDATE)

**`docs/collaudo-po/469-lontano.png`.** Corpo 14, avversario lontano (lod2), gi0. Dieci fotogrammi consecutivi da quando si ferma.

Cosa ho visto:

- in entrambi i bracci il corpo resta nella posa di guardia, gambe piegate;
- nel **prima** il piede destro cambia posto fra il 3° e il 6° fotogramma;
- nel **dopo** i piedi restano dove sono dal 4° fotogramma in poi.

**Onestamente la differenza è piccola a occhio** sulle miniature: sul banco il corpo lontano è grande pochi pixel.

**`docs/collaudo-po/469-portiere.png`.** Portiere (corpo 11), gi5, fermo da 0,7 s.

Cosa ho visto:

- la camera si sposta durante la striscia e il portiere **non ruota in modo visibile** in questi fotogrammi;
- la foto **non documenta la rotazione sul posto**. La rotazione è misurata solo nei numeri: la voce «idle-gk+gira libero» del 455 è
  sparita dal verde; resta solo il rientro dal tuffo.

Strumento per rifarle: `node foto-469.mjs` (`CPM_GI_L`, `CPM_GI_P`).

## 6. Catena del giro

`node ci-runner.mjs giro ferma-455 piedi-252 spalle-146 tunnel-245 portiere-265` + 17 sentinelle. `prestacco-422` non esiste su
questa base (vive sui rami 422/452, come già scritto nel 455): **non l'ho eseguito**.

Esito: vedi §8, scritto a catena finita.

## 7. Dubbi per il PO

**1. Il busto all'arresto cambia posa in un fotogramma** (miscela del 455 a 20/s). I piedi ora fanno i passi; il busto passa ancora
da «corsa congelata» a «riposo» di colpo.

| opzione | stato |
|---|---|
| **lasciare 20/s: i piedi sono piantati, il busto scatta una volta** | **applicata** (ferma-455 verde) |
| 8/s | provata: `ferma-455` rosso (1 appoggio con la corsa accesa, 32-53 cm) |
| scendere a 20/s solo per la miscela delle gambe e più lenti per il busto (maschera di ossa sulle due clip) | giro a parte |

**2. Il ritmo ridotto del mixer sui corpi lontani.**

| opzione | stato |
|---|---|
| **decidere «in quadro» con la camera disegnata** | **applicata**: in quadro, i corpi a 1 su 3-4 passano da 50 a 22 |
| anche il **LOD CGTrader** (`_updateCgtraderLod`) usa la stessa prova a metà ciclo: corpi sullo schermo possono restare lod2 | non applicata: cambia dettaglio e triangoli sul telefono, è una scelta di prestazioni |
| ritmo pieno per tutti i corpi in quadro | non applicata: costo sul telefono da misurare |

**3. Il rientro del portiere dal tuffo** è il 21% dei cm di scivolamento a radice ferma rimasti. La clip del tuffo lascia il corpo oltre
un metro dalla radice e la sfumatura lo trascina indietro sul prato.

| opzione | stato |
|---|---|
| **un giro dedicato: a fine tuffo la radice va dove sta il corpo** (il portiere si rialza dove è caduto) | consigliata, non applicata: tocca la guida del portiere (giri 265/295) |
| piedi piantati anche nel rientro | provata a ragionamento, non applicata: il bacino si sposta di oltre un metro e i piedi resterebbero fuori portata |
| lasciarlo | il bersaglio 2-3% non si raggiunge |

**4. I gesti** (calcio, tuffo, `miss`) restano fuori dalla presa: un gesto muove i piedi per costruzione.

| opzione | stato |
|---|---|
| **escluderli dal bersaglio 2-3% e dichiararli a parte** (il guardiano già lo fa) | consigliata |
| piede d'appoggio piantato anche durante i gesti | giro grande, tocca il contatto col pallone |
| non escluderli | il bersaglio non è raggiungibile senza la riga sopra |

## 8. Esito della catena

`node ci-runner.mjs giro ferma-455 piedi-252 spalle-146 tunnel-245 portiere-265` + 17 sentinelle, build del commit aa6b666 (la catena
dice «7.999.219», il `GAME_VERSION` della base, non toccato).

**22/22 verdi**, nessun passo instabile (nessun rosso rifatto dal runner).

| passo | durata |
|---|---|
| `ferma-455` (tre bracci) | 535 s |
| `piedi-252` | 168 s |
| `spalle-146` | 339 s (al giro 455 era instabile: qui verde alla prima) |
| `portiere-265` | 233 s |
| `tunnel-245` | 1.274 s: verde, ma molto più lento del solito, causa non verificata |
| `battito-264` | 372 s, verde (al giro 455 era rosso 3 su 3 nella catena) |
| le altre 16 sentinelle | verdi |

Il runner scrive `docs/governo/STABILITA.json`, e `griglia-mobile` riscrive le foto in `docs/collaudo-grafico/`: **ho riportato
entrambi com'erano**. La regola del giro vieta di toccare `docs/governo`, e quelle foto non sono di questo giro.
