# Rapporto giro 804 — PO-1050: la deviazione decisa dal motore si vede in campo

Ramo `sviluppo/giro804-deviazione-visibile`, da `sviluppo/giro796-deviazione-dal-motore` (7be3fd20) + main (5d161710). L'unione ha avuto un solo conflitto, nella MAPPA di `tests/visual/ci-runner.mjs`: ho tenuto la riga di main (con `agent-lifecycle`) e le due righe del 796 (`riproduci-784`, `deviazione-796`).

## In breve
Antonio, dopo il giro 796 la deviazione la decide il motore, ma in campo non sempre si vedeva. Ho misurato perché e l'ho corretto: **ora le deviazioni del motore misurate si vedono tutte (4 su 4, piede del difensore a 0,08-0,24 u dal pallone)**. Senza la correzione se ne vedono 2 su 4.

## Causa misurata
1. **Prima di tutto lo strumento.** Il «difensore 4-8 m dietro l'eroe» del giro 796 è stato misurato col banco (`?cpmtest=1`) **senza** `__CPM_PRESENT` e `__CPM_CINE`. Così erano spenti il teatro d'apertura (i corpi messi dove li mette la scena) e la precedenza della scena (7.461), che il gioco vero ha accesi. Al 16' di «Collaudo Salienti» la posizione logica di SCHNEIDER era 90,4/41,4, uguale a quella del motore, ma il suo corpo era a 68-70. Col banco messo come il gioco, lo stesso 16' **si vede** (piede-pallone 0,08 u).
2. **Il difetto vero.** Sonda `misura-804`, 12 partite col banco come il gioco (corpi accesi, 2×, pilota 7300), deviazioni del motore provocate allargando la fascia (`__CPM_DEV804_LARGO`, solo collaudo). Risultato: **5 deviazioni mostrate e 3 no**. Le 3 invisibili (Paolo Riva 20', Aldo Conti 70', Collaudo Salienti 54') hanno lo stesso schema. Il motore mette il difensore appena davanti all'eroe (s 0,08-0,30 della corsa del tiro). Nel 3D, durante la costruzione dell'azione, l'eroe avanza di 7-10 u e lo supera. Al tiro il corpo sta **alle spalle** di chi tira (s -0,31 / -0,55, a 5,4-8,6 u dal punto), quindi nessuno arriva sulla linea.
3. **Tempo disponibile.** La decisione del motore arriva al 3D dal primo fotogramma di `hl_result`, insieme all'esito, e non all'armo dell'arco. Quindi c'è tutta la costruzione per correre. La misura «stesso fotogramma dell'armo» del giro 796 era senza costruzione (banco senza `__CPM_CINE`).

## Cosa cambia (solo 3D, src/12)
- **`_g804`:** da `hl_result` fino alla partenza del tiro, il difensore scelto dal motore (`hlDev796.ii`) corre verso un punto della linea eroe → porta. Il punto è a una frazione fra 0,45 e 0,6 (quella del motore, stretta), 1 u di lato dalla parte dove già sta. L'origine è **dove l'eroe tirerà**, cioè la fine del copione della costruzione: inseguire l'eroe che avanza lasciava il difensore a 4 u (misurato). Usa il canale di corsa del giro 42 (`_rea42` → `animOne`): corsa vera, niente teletrasporto.
- **`_arma628` col motore che ha deciso:**
  - (a) se il punto solito (almeno 0,26 s di volo) è fuori portata, cerca lungo la corda il primo punto dove il suo uomo arriva. Valgono le stesse regole di portata di radice e di piede (628/757). Misurato al 54': il difensore era a fianco di chi tira, a 6,6 u dal punto solito, e la costruzione era troppo corta.
  - (b) decide la portata, non la proiezione (0,05-0,75).
  - (c) si può deviare anche il tiro corto (2,5-5 u). Misurato al 70': tiro da 4,9 u, difensore a 1,3 u dal pallone, scartato dalla regola «corda < 5».
- **Testimoni (solo collaudo):**
  - `__CPM_VIS804`: per ogni deviazione del motore, distanza difensore-pallone lungo il volo (`dmin`), piede-pallone al tocco (`fd`), tocco avvenuto (`vista`), chi la mostra, corsa fatta (`corsa`, `d0`, `dArm`).
  - `__CPM_MOT804`: le posizioni del motore dietro la decisione.
  - `__CPM_ARM796` ha in più `lg`, la posizione logica del difensore.
- **Gancio di collaudo in src/14:** `__CPM_DEV804_LARGO=m` (solo `?cpmtest=1`) allarga la fascia di 1,6 m di `dev796` per provocare deviazioni. Fuori dal banco il motore non cambia.
- **Rosso `__CPM_NO_G804`:** niente corsa, niente ricerca del punto, corda minima 5 come prima.

## Cosa NON cambia
- Il motore: decisioni, esiti, dado, libro mastro (`deviazione-796` verde: libro mastro identico corpi spenti/accesi fino al 68').
- Le scene forzate del banco e il gate: lì `hlDev796` è nullo (esclusione del giro 784/796), quindi nessuna delle nuove strade si accende.
- Nessuna soglia di altri guardiani. Nessun cambio a GAME_VERSION, main, docs/governo, ROSSI-DICHIARATI.

## Guardiano `npm run deviazione-804` (~13 min, 2 partite per volta)
- **A, statico:** corsa `_g804` col punto di fine copione e la frazione 0,45-0,6, canale del giro 42, ricerca del punto lungo la corda e tiro corto.
- **B, partite** (corpi accesi, `__CPM_PRESENT` + `__CPM_CINE`, deviazioni provocate): «Paolo Riva» (fascia 3, 20'), «Aldo Conti» (3, 70'), «Collaudo Salienti» (6, 16' e 54').
  - **VERDE:** 4 su 4 mostrate (piede-pallone 0,22 · 0,24 · 0,08 · 0,23 u).
  - **ROSSO** (`__CPM_NO_G804`): 2 su 4 (70' e 54' non mostrate). **Cade come deve.**
- «Non giudicato» (meno di 4 deviazioni, minuto non raggiunto, errori) = rosso.
- MAPPA: riga sua per `(deviazione|misura|foto)-804.mjs` e il guardiano in testa alle righe `src/12-|src/13-` e `src/14-`. `npm run mappa-unica` è verde.

## Foto
`docs/sviluppo/giro804-deviazione-prima-dopo.jpg` (sonda `foto-804.mjs`, ritagliata senza il nome dell'eroe). Al 70' di «Aldo Conti»:
- **prima:** tiro pulito, SCHNEIDER alle spalle di chi tira, pallone a 4,1 u da lui.
- **dopo:** SCHNEIDER in scivolata sulla linea devia il tiro (piede-pallone al tocco 0,24 u).

## Esiti dei controlli
| Controllo | Esito | Note |
|---|---|---|
| `deviazione-804` | **verde / rosso cade** | 4/4 contro 2/4 |
| `deviazione-796` | **verde / rosso cade** | libro mastro identico 223 voci, deviazione del motore 16' uguale corpi spenti/accesi |
| `deviazione-628` | **verde** | verde, rosso, verde675, rosso675 |
| `deviazione-757` | **verde** | verde + rosso |
| `mappa-unica` | verde | |
| `angolo-642` | **instabile** | 1° giro: verde «non giudicato» (0 tiri deviati e usciti su 20, il caso già segnalato dal giro 796). 2° giro (solo verde): **rosso**, gi145 deviato e uscito senza angolo. 3° giro (solo verde): **verde**. Sul ramo del 796 senza le mie modifiche: verde (1 giro). Usa scene forzate, dove `hlDev796` è nullo e nessuna strada del giro 804 si accende. Per costruzione il rosso non viene da qui, ma con una sola corsa sulla base **non posso confermarlo** |
| catena completa | **non girata qui** | la gioca il trenino su GitHub al push (righe `src/12-`, `src/14-` + sentinelle) |

## Cosa resta aperto
- Le deviazioni **naturali** (fascia 1,6 m) sono rare: 1 su ~19 tiri nelle 5 partite del giro 796. Le ho misurate provocate (fascia 3-6 m), con la stessa geometria e più casi. Nelle partite naturali misurate (Collaudo Salienti 16') il 3D la mostra.
- In headless il tempo di scena scorre più piano di quello reale. Le misure valgono col banco come il gioco (`__CPM_PRESENT` + `__CPM_CINE`), non sul telefono. Il giudizio finale resta il collaudo dal vivo.
- Sul punto vicino a chi tira (54') l'angolo della deviazione è più largo (23-31°) che a metà corsa (8-14°): è un tocco a un passo dal piede.

Voce nuova: `angolo-642` resta instabile anche nel verde (giro 804: «non giudicato», poi rosso su gi145 «deviato e uscito senza angolo», poi verde, su tre corse). Va reso stabile e va capito il rosso su gi145, che usa scene forzate (non toccate dal giro 804).
Voce nuova: le sonde che giudicano una scena del gioco vero vanno girate con `__CPM_PRESENT=1` e `__CPM_CINE=1`. Senza, il «difensore 4-8 m dietro l'eroe» del giro 796 era del banco (teatro e costruzione spenti), non del gioco. Conviene che `lib/partita-166.mjs` lo dica, o lo accenda con un'opzione.
