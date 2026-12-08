# Rapporto giro 796 — PO-1039: la deviazione del tiro la decide il motore

Ramo `sviluppo/giro796-deviazione-dal-motore`, da main 7.999.276 (b490d0dc) + `sviluppo/giro784-riproduci175` (79495b9d). L'unione ha avuto un solo conflitto, nella MAPPA di `tests/visual/ci-runner.mjs`: ho tenuto le righe di main e ho aggiunto `riproduci-784` in testa alla riga `src/15-`.

## In breve
Antonio, la deviazione del tiro dell'eroe (giro 628/642) la decideva il **corpo 3D** del difensore. Dal tocco nasceva una ripresa del motore: calcio d'angolo e lato di `riprendi`. Per questo una partita coi corpi accesi era diversa da quella coi corpi spenti. Ora la decide il **motore**, dalle sue posizioni e senza dado, quindi il flusso seedato non cambia. Il live la scrive in cronaca e nel riquadro, e se il tiro esce chiede l'angolo. Il 3D riceve la decisione e prova a mostrarla. `riproduci-175` braccio C («Collaudo Salienti» coi corpi accesi) torna verde.

**Resta aperto:** nelle partite misurate il 3D non è mai riuscito a mostrare la deviazione decisa dal motore. Nel 3D il difensore scelto stava lontano dalla linea del tiro. Vedi «Cosa resta aperto».

## Dove il 3D scriveva l'esito (misurato)
1. `src/12` `_arma628`, chiamata dalla reazione di reparto 519 al contatto del tiro. Sceglie chi devia guardando le **posizioni dei corpi 3D**: proiezione sulla corda e regola del piede del giro 757.
2. Nel fotogramma del tocco chiama `P.onDev642(...)`.
3. `src/15` `onDev642Ref` riempie `dev642Ref` con `ang` (tiro uscito). Al battito che chiude la scena, `_ang642` sceglie `chiedi.angolo` (src/14) invece della ripresa 202, e cambia il lato di `riprendi`.

È la traccia del giro 784 (`riprendi lato home` + `chiedi.angolo` coi corpi accesi, `riprendi lato away` coi corpi spenti).

## Cosa cambia
- **src/14 `tiroEroe` → `dev796`:** su un tiro dell'eroe rasoterra (niente testa, volée, pallonetto, rigore, punizione, scena difensiva, tiro murato), il motore cerca l'avversario di movimento più vicino alla linea eroe → punto nello specchio deciso dal motore. Deve stare fra l'8% e il 75% della corsa ed entro 1,6 m di lato (campo 105 × 68). Se c'è, l'evento `tiro` porta `dev:{chi,lat,s}`. Non usa `rnd()`: il flusso del motore resta identico. L'origine è l'eroe della scena (`d.eroe796` = `pPos`, lo stesso punto di `xgPunto`). Ho misurato che l'eroe fermo del motore restava fino a 15 unità indietro.
- **src/15:** alla risoluzione legge `dev` dall'evento `tiro` (`mot796Ref`) e chiama `onDev642Ref` con la decisione del motore (`mot796:1`). Da lì cronaca, riquadro e angolo vanno come nel giro 642. Il tocco del 3D viene ignorato, e il testimone lo conta come `ignorata3d`. Al 3D passa `hlDev796={ii,s,y,t}`. Le **scene forzate** del banco (`_forceSeqRef>0`, la stessa esclusione del giro 784) restano al 3D: lì si collauda il gesto, non la partita.
- **src/12:** con `hlDev796` presente, `_arma628` non devia se il motore non l'ha deciso (`no:'motore'`). Se l'ha deciso, prova con il difensore del motore (stessi indici). Se quello non arriva, prova con un altro che arriva (`altro796`). Il 3D non chiama più `onDev642`. La reazione 519 parte anche oltre i 9 u quando il motore ha deciso, ma il gesto parte solo se qualcuno devia davvero (niente gesto teletrasportato).
- **Rosso `__CPM_NO_G796`:** decide il 3D, come prima.
- **Testimoni (solo `?cpmtest`/`__CPM_REC`):** `__CPM_DEV796` registra la decisione del motore per ogni tiro dell'eroe e i tocchi 3D ignorati. `__CPM_ARM796` registra cosa sa il 3D all'armo dell'arco (eroe, bersaglio, posizione del difensore scelto).
- **`riproduci-175` A4:** la regex non riconosceva più il punto di nascita del giro 784 (`_mot784||(`) ed era rossa sul ramo del 784. L'ho allargata a quel prefisso. La regola delle scene incatenate controllata è la stessa.

## Cosa NON cambia
- Gli esiti del motore (gol, parata, palo, fuori) e il dado.
- Le scene forzate del banco, il gate (forza le scene) e le partite senza motore.
- Nessuna soglia di altri guardiani. Nessun cambio a GAME_VERSION, main, docs/governo o ROSSI-DICHIARATI.
- Le partite cambiano dove il motore ora decide una deviazione che prima non c'era, o non la decide dove prima la decideva il 3D. Esempio: «Collaudo Salienti» ha un calcio d'angolo al 16'.

## Guardiano `npm run deviazione-796` (~5 min, 4 partite in parallelo)
- **A, statico:** il motore decide in `tiroEroe` senza `rnd()` e con l'eroe della scena. Il live prende `dev`, ignora il tocco 3D e passa `hlDev796`. Il 3D non chiama `onDev642` quando decide il motore.
- **B, partite:** «Collaudo Salienti», 2×, pilota 7300, fino al 70', corpi **spenti** e **accesi**. Il 3D è provocato a deviare in entrambi i bracci (`__CPM_DEV642_LARGO` + `__CPM_NO_G757`).
  - **VERDE:** libro mastro identico fino al 68' (223 voci). Il motore devia al 16' (fuori, SCHNEIDER), uguale nei due. Il gioco dichiara `16' fuori SCHNEIDER angolo` nei due.
  - **ROSSO (`__CPM_NO_G796`):** corpi spenti `[]`, corpi accesi `54' post <difensore>`. La deviazione dipende dal 3D, quindi il rosso cade. In quel braccio il libro mastro resta identico fino al 68' perché la deviazione sul palo non cambia la ripresa. Per questo il rosso giudica anche le deviazioni dichiarate, non solo il libro mastro.
  - Senza i due ganci, il rosso non provocava nessun tocco 3D entro il 70' (2 tentativi «lontano»).
- **MAPPA:** riga sua per `tests/visual/deviazione-796.mjs`, e il guardiano è in testa alle righe `src/12-|src/13-`, `src/14-`, `src/15-`. `npm run mappa-unica` è verde.

## Esiti dei controlli
| Controllo | Esito | Note |
|---|---|---|
| `deviazione-796` | **verde / rosso cade** | vedi sopra |
| `mappa-unica` | verde | |
| `riproduci-175` | **verde / rosso cade** | A 5/5 (A4 aggiornato). B 5 nomi su 5 identici a 1×, 1,5× e 2×. **C «Collaudo Salienti» coi corpi accesi = corpi spenti** (3-1, 296 voci), era rosso nel giro 784. Rosso: 2 nomi su 2 separati |
| `deviazione-628` | **verde** (verde, rosso, verde675, rosso675) | scene forzate: il 3D decide ancora, come voluto |
| `angolo-642` | **verde al secondo giro** | il primo giro: verde «non giudicato», 1 tiro deviato e uscito su 20 (ne servono 2), rosso ok. Rifatto solo il verde: 2 su 16, verde. La causa è la provocazione a sorteggio di scene, non questo giro: le scene forzate restano al 3D. Non posso confermarlo senza un confronto su main |
| `riproduci-784` | **verde / rosso cade** | scena del 29' sul pallone del motore (65,25/43,69). Rosso separato alla voce 105 |
| catena completa | **non girata qui** | la gioca il trenino su GitHub al push (righe `src/12-`, `src/14-`, `src/15-` + sentinelle) |

## Misura della resa nel 3D (corpi accesi, partite vere, 2×)
- **Quante deviazioni decide il motore:** 1 tiro dell'eroe su 18 in 5 partite («Collaudo Salienti» fino al 70', le altre quattro intere: Tobia Ferrante, Marco Bellandi, Ettore Malvasi, Livio Corradini).
- **Quante ne mostra il 3D: 0 su 1.** Al 16' di «Collaudo Salienti» il motore mette SCHNEIDER a s 0,65, a 1,07 m dalla linea. Nel 3D, all'armo dell'arco, lo stesso corpo sta 4-8 u **dietro** l'eroe (eroe 23,5/0,3, difensore 16,2/1,8), quindi la scivolata è «lontano». La decisione arriva al 3D nello stesso fotogramma dell'armo (misurato), quindi non c'è tempo per portarlo sulla linea. Ho provato a farlo correre lì, misurato che non serviva e tolto la prova.
- Ne segue che **quando il motore devia, la cronaca e il riquadro lo dicono, ma il 3D di solito mostra un tiro pulito**. Prima, coi corpi accesi, la deviazione esisteva solo quando si vedeva, ma decideva il 3D.

## Cosa resta aperto
- **Il 3D non riesce a mostrare la deviazione del motore** (0 su 1 nelle partite misurate). La causa misurata è che nelle scene i corpi 3D dei difensori non stanno dove li mette il motore: stimo circa 24 u fra la posizione di SCHNEIDER nel motore e quella del suo corpo 3D (stima dal punto s 0,65 sulla linea, non misurata direttamente). Serve che la scena metta i difensori dove sono nel motore, oppure che il motore mandi la decisione prima dell'armo, così che il difensore possa correre sulla linea.
- **`angolo-642` verde:** a volte «non giudicato» (provocazione a sorteggio), vedi tabella.

Voce nuova: nelle scene del gioco vero i corpi 3D dei difensori non stanno dove li mette il motore (misurato al 16' di «Collaudo Salienti»: il difensore che il motore mette sulla linea del tiro sta nel 3D 4-8 u dietro l'eroe), quindi la deviazione decisa dal motore (giro 796) dice «deviato» in cronaca ma nel 3D il tiro passa pulito. Serve che il 3D la possa mostrare: difensori della scena sulle posizioni del motore, oppure la decisione al 3D prima dell'armo dell'arco.
Voce nuova: `angolo-642` a volte esce «non giudicato» nel verde (1 tiro deviato e uscito su 20 contro i 2 richiesti; al secondo giro 2 su 16). Va reso stabile provocando la deviazione invece di aspettarla dal sorteggio delle scene.
