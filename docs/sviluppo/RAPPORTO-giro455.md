# Rapporto giro 455 — niente corsa sul posto (PO-665, opzione A del giro 451)

**28/11/2026 · ramo `sviluppo/giro455-fermo-non-corre` · base `sviluppo/giro451-pattinamento` (814deb8) · nessun bump di
`GAME_VERSION`, `docs/governo` non toccato.** Toccati: `src/12-three-match-view.jsx` (+ build `CARRIER-MANAGER-AV.html`),
`tests/visual/ferma-455.mjs` (guardiano nuovo), `tests/visual/foto-455.mjs` (foto), `tests/visual/pattinamento-451.mjs` (due
variabili d'ambiente per il guardiano: `CPM_NO_G455`, `CPM_TAG`), `tests/visual/package.json`, `tests/visual/ci-runner.mjs`
(riga MAPPA `src/12-|src/13-`), `docs/collaudo-po/455-confronto.png`, questo rapporto.

Opzione applicata: **A «Niente corsa sul posto»** (la consigliata del giro 451). Sui dubbi 2 e 3 del 451 ho seguito le
indicazioni provvisorie: bersaglio = arbitro fermo (~2-3%) **e** appoggio mediano sotto 5 cm; scivolate escluse per nome della clip.

---

## 1. Misura della base (No Blind Fix)

`ferma-455` (= sonda 451, riga «ferma», famiglie tiro · piazzati · difesa, 2 scene × 2 esiti, GLB acceso, notte). Al testimone
451 ho aggiunto un registro `f455`, solo con `__CPM_PIEDI451` acceso: nei fotogrammi a **radice ferma** (sotto 0,3 m/s) quanto
pesa la locomozione, con che velocità stimata, da quanto il corpo è fermo, e la ripartizione per causa (gesto · clip · dettaglio
lod · rotazione sul posto).

Base (= rosso `__CPM_NO_G455`, cinque misure): **corsa accesa (peso > 0,3 e cadenza > 0) nell'8,7-9,9% dei corpi-fotogrammi a
radice ferma** (14,6% sulla sola famiglia tiro), con:

- velocità stimata (`_spS`) mediana 0,63 u/s, mentre il corpo è fermo;
- corpo fermo da 0,1 s in mediana (p90 0,35 s);
- cadenza della corsa al minimo (0,5).

## 2. La causa, alla fonte

Si trova in `src/12`, nel blocco «Step D» della locomozione dei corpi GLB. Il peso della corsa viene da due medie esponenziali:

- la stima della velocità `_spS`, a 6/s;
- la miscela corsa/riposo `_locB`, a 5/s.

Quando il corpo si ferma, le due medie scendono in ritardo: per 0,1-0,4 s la corsa resta a peso pieno. La cadenza (`timeScale` =
velocità/velocità naturale) si ferma al tetto minimo di 0,5. Così la clip continua a girare, e il piede d'appoggio viene
trascinato indietro dalla clip anche se il corpo è fermo. È la «corsa sul posto».

Il miscelatore, la scelta della clip e la cadenza del 7.999.7 sono giusti quando il corpo si muove. Il ritardo c'è solo
all'arresto.

## 3. La correzione

Rosso: `window.__CPM_NO_G455`.

Ogni fotogramma si calcola lo spostamento vero del corpo (`_spd`). La scala è quella del testimone: altezza del corpo `_h7` =
1,80 m. Se lo spostamento è sotto 0,3 m/s:

1. **subito** il ciclo della corsa si congela (`timeScale` 0, anche lo scatto dell'eroe). La gamba resta dov'è e non gira più;
2. dopo **0,1 s di fermo confermato**:
   - la miscela punta al riposo (`_bt` = 0);
   - stima e miscela scendono a 20/s.

   In un fotogramma da 0,05 s il peso arriva a zero; a 60 fps ci mette circa 0,15 s.

Appena il corpo si muove torna la regola di prima, quindi gli avvii di corsa non cambiano.

**Perché la conferma di 0,1 s (misurato, non scelto a occhio).** La prima stesura spegneva la corsa già al primo fotogramma
fermo. Ho applicato la patch su una copia del ramo `sviluppo/giro452-prestacco-lento` e lanciato `prestacco-422` braccio LENTO:

| `scivolo` nel colpo di testa (soglia 0,60 u) | valori misurati |
|---|---|
| base 452 senza patch | 0,08-0,13 |
| prima stesura | 0,16-0,61 (gi108 0,61: rosso) |

Su una macchina lenta il corpo ha fotogrammi fermi isolati in mezzo al moto. Spegnere la corsa lì lo faceva ripartire con la corsa
a zero, e il piede scivolava. Con la conferma di 0,1 s lo `scivolo` torna a 0,02-0,22 e il braccio lento passa 5/5.

## 4. Numeri prima/dopo (`ferma-455`, ultima corsa, stessa scena, stesse famiglie)

| radice ferma | rosso (prima) | verde (dopo) |
|---|---|---|
| corsa sul posto (peso > 0,3 e cadenza > 0) | **9,8%** | **0,0%** |
| appoggi a radice ferma iniziati con la corsa accesa | 28, mediana 58,0 cm | **0** |
| scivolamento dei piedi a radice ferma (tutte le cause) | 24,1% | 19,6% |
| appoggio mediano a radice ferma (tutte le cause) | 31,8 cm | 24,2 cm |

Tre misure precedenti, con versioni intermedie della correzione, vanno nella stessa direzione:

- scivolamento: rosso 24,2-24,5%, verde 18,9-21,8%;
- appoggio mediano: misure rumorose, 24-35 cm.

**Il bersaglio del PO non è raggiunto**: «~2-3% e appoggio mediano < 5 cm» chiede molto più di 19,6% e 24,2 cm. La corsa sul
posto era una sola delle cause. Le altre, ripartite per causa (verde, cm di scivolamento a radice ferma):

| causa | quota |
|---|---|
| clip di riposo su corpi lontani (lod2), con piedi che saltano **1-1,4 m in un fotogramma** | 44% |
| portiere che ruota sul posto per guardare il pallone (lod2) | 15% |
| clip di riposo vicino (lod0) | 12% |
| eroe che ruota sul posto | 7% |
| gesti (`miss`, `dive`, `kick`) | ~11% |

I salti dei corpi lontani sono una scoperta di questo giro: avvengono su più avversari **nello stesso istante**, con il bacino
che si sposta di 2-13 cm. Li misuro uguali con la correzione spenta e con quella accesa, e anche spegnendo il LOD dell'animazione
(`__CPM_ANIM_LOD=false`). Quindi **non nascono dalla corsa sul posto**. La causa **non posso confermarla**: è il dubbio 2 qui sotto.

## 5. Strumento: tre riparazioni del testimone

Valgono solo col registro 451 (`__CPM_PIEDI451`): `piedi-252` legge gli stessi campi e resta com'era.

1. **Cambio di dettaglio (CGTrader LOD).** Il testimone leggeva le ossa una volta sola, alla nascita del corpo. Dopo un cambio
   lod0/1/2 misurava lo scheletro di una variante nascosta. Ora le ossa si rileggono dalla variante visibile, e la misura
   riparte da capo. Contatore: `lod455`.
2. **Corpi nascosti dal gioco.** I corpi con `root.visible === false` non sono sullo schermo e non si contano più. Valevano un
   terzo dei cm di scivolamento a radice ferma nella prima misura.
3. **Rotazione sul posto.** Si misura per ogni corpo (`prevY`) e entra nella ripartizione per causa.

Rosso dello strumento: `__CPM_NO_VR455`.

## 6. Guardiano `npm run ferma-455`

Riga MAPPA esistente `src/12-|src/13-`. Due bracci sulle stesse scene: verde (gioco) e rosso `__CPM_NO_G455`. GLB acceso, notte.

| controllo | condizione | misurato |
|---|---|---|
| verde, corsa sul posto | ≤ 3% | 0,0% |
| rosso, corsa sul posto | ≥ 5% | 9,8% |
| verde, appoggi a radice ferma con la corsa accesa (peso > 0,5, cadenza > 0) | mediana < 5 cm, oppure nessuno | nessuno |
| verde, scivolamento a radice ferma | ≤ rosso + 3 punti | 19,6% contro 24,1% |

Note:

- La soglia del rosso è 5%: nelle cinque misure il rosso è stato fra 8,7% e 9,9%. La soglia è nuova, non ne ho abbassata nessuna.
- Il bersaglio del PO per tutte le cause è **stampato e non giudicato**: oggi lo renderebbe rosso per cause che non sono della A.
- Scivolate escluse per nome della clip (`tackle|slide|scivol`).
- Un braccio senza fotogrammi a radice ferma esce 2: non giudicato = rosso.
- Durata: ~5,5 min.

## 7. Cosa non si è rotto

| caso | come l'ho verificato | esito |
|---|---|---|
| prestacco del colpo di testa (giri 422 e 452) | patch applicata su una copia del ramo 452: `prestacco-422` verde e braccio LENTO | 7/7 e 5/5 |
| guardia del portiere | il portiere fermo esce dal ramo con la conferma di 0,1 s; la posa di guardia pesa `(1 - _lb)`, quindi con la corsa spenta prima la guardia arriva prima | ragionamento sul codice |
| esultanze | il gesto pesa sopra la locomozione (`1 - _gTot`): la correzione tocca solo la parte della locomozione | ragionamento sul codice |
| walkout | la discesa veloce del giro 197 resta; la camminata a corpo fermo si congela come la corsa | `tunnel-245` nella catena |

⚠️ `prestacco-422` **non esiste su questa base**: vive solo sui rami 422/452. Nella catena del giro non c'è. L'ho eseguito sulla
copia di quel ramo, con la mia modifica sopra. Sulla **base 452 senza patch** il braccio lento è uscito una volta 4/5, con una
scena «non giudicata»: è un'instabilità che quel guardiano ha già da solo.

Catena del giro: `node ci-runner.mjs giro ferma-455 piedi-252 spalle-146 tunnel-245` + 17 sentinelle. Esito in §9.

## 8. Foto

`docs/collaudo-po/455-confronto.png`: eroe in gi64, notte, GLB acceso. Dieci fotogrammi **consecutivi** catturati dentro la
pagina subito dopo il disegno, fino a 0,5 s di arresto.

| braccio | cosa si vede |
|---|---|
| prima | per 0,4 s dopo l'arresto la corsa pesa ancora 0,71 → 0,04 a cadenza 0,5, e il piede sinistro rientra camminando |
| dopo | corsa a 0 dal secondo fotogramma; resta solo l'assestamento della posa |

**Onestamente, sul fermo-immagine la differenza è piccola**: la corsa sul posto si vede soprattutto nel movimento, e dura meno di
mezzo secondo per arresto. Lo strumento per rifarle è `node foto-455.mjs` (`CPM_GI=64`).

## 9. Esito della catena del giro

`node ci-runner.mjs giro ferma-455 piedi-252 spalle-146 tunnel-245` + 17 sentinelle (build del commit b97fe8c): **20/21 verdi,
quindi la catena NON è verde.**

| passo | nella catena | rifatto da solo |
|---|---|---|
| `ferma-455` | verde (323 s) | — |
| `piedi-252` | verde | — |
| `tunnel-245` | verde | — |
| le altre 15 sentinelle | verdi | — |
| `spalle-146` | ⚠️ instabile: rosso alla prima prova, verde alla seconda | verde 2 volte su 2 (base 451: verde 1 su 1) |
| `battito-264` | ❌ rosso in 3 prove su 3, «divergenti 1 su 3 coppie» | verde: 0 divergenze su 3 coppie, il rosso `__CPM_NO_G264` cade |

**`spalle-146`.** Il rosso della catena è un solo campione della premiazione (eroe), con tutte le proporzioni fuori del 5%
insieme (spalle/statura 0,293). Sul mio ramo fa **3 verdi su 4 prove**; l'unico rosso è dentro la catena, con due passi lenti in
parallelo. **Non posso escludere** che la correzione c'entri: nella premiazione l'eroe cammina e si ferma. Dichiaro l'instabilità
con questi numeri.

**`battito-264`.** È la gara a tempo reale che il guardiano stesso dichiara: «a tempo reale la gara esce in ~1 corsa su 5-10».
Nella catena è uscita con i passi lenti a due a due. La correzione tocca solo i pesi delle animazioni nel ciclo di disegno, non il
motore né il metronomo.

Regola del giro: un rosso del runner si rifà sul banco, che resta il giudice. Lo segnalo comunque al treno.

`prestacco-422` non è nella catena perché non esiste su questa base: vedi §7.

## 10. Dubbi per il PO

**1. Durata del passaggio «corsa → riposo» all'arresto.** Ho applicato la prima opzione.

| opzione | cosa fa | stato |
|---|---|---|
| **20/s dopo 0,1 s di fermo confermato, ciclo congelato subito** | misurata: 0,0% di corsa sul posto, prestacco intatto | **applicata** |
| 8/s (più morbida) | misurata: stesso 0,0% (il ciclo è congelato); a 14 fps la posa scivola su più fotogrammi | non applicata |
| dissolvenza con **piede bloccato** (IK sul piede d'appoggio) durante l'arresto | toglierebbe anche lo spostamento residuo della posa | giro grande, da decidere |

**2. I salti di 1-1,4 m dei piedi sui corpi lontani (lod2).** Sono il 44% del residuo.

| opzione | stato |
|---|---|
| **un giro di sola misura su quel salto**: in quale istante, quale clip o posa, se si vede sul telefono | consigliata (non applicata: è un tema nuovo) |
| escluderli dalla misura perché lontani (oltre 46 u dalla camera) | non applicata: sarebbe nascondere un dato |
| sostituire la clip di riposo del lod2 | non applicata: prima serve la causa |

**3. Il bersaglio «~2-3% e < 5 cm» per tutte le cause.** Va dato, oltre alla A, ad altre due voci: rotazione sul posto (portiere
ed eroe) e salti lod2.

| opzione | stato |
|---|---|
| **tenerlo come bersaglio dichiarato** (stampato da `ferma-455`) e assegnare un giro alla **rotazione sul posto** (passo di girata dei piedi quando il corpo ruota fermo, 22% del residuo) | consigliata |
| giudicarlo subito nel guardiano | guardiano rosso finché non si chiudono le altre cause |
| abbassarlo | contro la regola «mai abbassare le soglie» |

**4. Le scivolate escluse per nome della clip** (dubbio 3 del 451). L'ho fatto così; resta da confermare:

| opzione | stato |
|---|---|
| per nome della clip (`tackle/slide`) | applicata |
| per gesto in corso (`_gName`) | alternativa |
| non escluderle | alternativa |
