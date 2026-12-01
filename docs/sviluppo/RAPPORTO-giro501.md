# Rapporto giro 501 — `prestacco-422` instabile sul treno della 7.999.222

Base `lavoro/207` (3371464, treno 7.999.222). Ramo di consegna `sviluppo/giro501-prestacco`.
`GAME_VERSION`, `docs/governo` e `main` **non toccati**. Nessuna soglia abbassata, nessuna lista di noti allargata. GLB acceso.

## Risposta in una riga

Due rossi diversi, **entrambi dello strumento**, nessuno del gioco: (1) nel braccio LENTO la lentezza era armata anche
sull'apertura della partita, che ha un tetto d'orologio fisso di 30 s; (2) nel braccio VERDE lo «scatto della testa» misurava
anche il **salto dell'esultanza** dopo il colpo di testa, che parte a un istante di scena che dipende dall'orologio reale.
Il D2 del giro 452 (corpo che stacca prima del gesto) **non** è ricomparso: in tutti i rossi del treno il picco dello stacco
era dentro le soglie.

## 1. Le corse del treno lette (fonti)

Log dei job (`gh api …/actions/jobs/{id}/logs`) e artefatti `guardiani-parte-11` (`giro422/guardiano-*.json`, con `tScatto` per scena).

| Corsa | Braccio | Esito | Dettaglio misurato |
|---|---|---|---|
| 46511616657 tent. 1 (job 142176903839) | LENTO verde | ❌ 4/5 + 1 non giudicata | **7 ripetute** «testimone vuoto · fase ? · tempo di scena ?» su 12 scene; gi108 PROVA 3 volte su 3: `page.waitForFunction: Timeout 30000ms exceeded` |
| idem | verde, rossi 422/442 | ✅ | — |
| 46511616657 tent. 2 (job 142291614210) | verde | ❌ 6/7 | gi108 a0 TARDI: scatto **14,01** u/s a **+1,12 s** dal contatto (dCont 0,16 · scPicco 0,02 · scClip 0 · peso 1) |
| 46418540040 | tutti | ✅ (1819 s) | stesso codice di gioco |

«fase ?» significa che `diag` non è stato scritto: l'eccezione è nata **prima** della scena, cioè in `openMatch`
(`lib/harness.mjs`, attesa di `__CPM_FORCE_SIT` con tetto 30 s, l'unica `waitForFunction` di quel percorso senza `.catch`).

## 2. Causa A — apertura sotto zavorra (tentativo 1)

`testa-342.mjs › scena()` armava CPU ×4 (CDP) e zavorra 60 ms/fotogramma (init script) **dal primo byte della pagina**:
il provino, il caricamento del 3D e delle clip giravano rallentati e l'apertura sforava il tetto di 30 s d'orologio.
Il braccio non misura l'apertura: misura il volo e il colpo di testa.

Misura sul banco (sonda `misura-501.mjs`, 3 pagine in parallelo, CPU ×4 + zavorra 60, tempo d'orologio di `openMatch`):

| | gi53 PROVA | gi48 PROVA | gi108 PROVA |
|---|---|---|---|
| prima (lentezza dall'apertura, `CPM_APERTURA501=1`) | 31,7 s | 40,6 s | **53,2 s** |
| dopo (lentezza armata dopo l'apertura) | 25,3 s | 26,2 s | 24,9 s |

Sul banco il tetto di 30 s vale solo per l'ultimo passo dell'apertura e non è scattato; sul runner (più lento) sì, sette volte.

**Correzione (strumento):** CPU e zavorra si armano in `lento501()` **dopo** l'apertura e il caricamento delle clip, subito
prima di forzare la scena (la zavorra resta nell'init script ma vale `window.__CPM_ZAV501`, 0 fino ad allora). La scena giudicata è
lenta come prima: il braccio continua a pretendere ≥ 0,25 s reali a fotogramma nel volo (misurato dopo: volo 5,7-8,7 s reali per
0,19-0,21 s di scena), altrimenti «non giudicato». `CPM_APERTURA501=1` rifà il comportamento di prima (solo misura).

## 3. Causa B — lo scatto misurava l'esultanza (tentativo 2)

`analizza()` prende lo scatto come massimo spostamento della testa fra due fotogrammi in **±1,2 s** dal contatto. Dopo un colpo
di testa riuscito l'eroe esulta: salto di 1,2 u in 0,5 s di scena (velocità verticale fino a 7,5 u/s) più la corsa verso i tifosi.
Il piano d'esultanza arriva in tempo **reale** (già misurato al giro 473), quindi l'esultanza cade dentro la finestra a un istante
di scena che cambia con la macchina.

- Treno: 14,01 a +1,12 s. Banco, stessa scena gi108 TARDI: 10,58 a +1,11 s, testa che scende di 0,124 u a fotogramma col corpo a
  quota 0,28 → 0,03, gesto di testa già finito (`g` nullo), corsa 5-7 u/s in pianta: è l'atterraggio del salto d'esultanza.
- Con il testimone nuovo (§4) i fotogrammi d'esultanza dentro la finestra sono 15-16 per scena e il loro massimo arriva a
  **12,14 u/s** sul banco (ultimo giro dei bracci verdi), contro 9,2-10,9 del colpo di testa vero.

È movimento continuo (salto + corsa), non un teletrasporto; e non è l'oggetto del guardiano, che giudica il colpo di testa.

**Correzione (strumento + testimone di sola lettura nel gioco):**
- `src/12`: il testimone `__CPM_G342W` ha una colonna 31 `cel` = l'esultanza muove il corpo in quel fotogramma (`_cel501`, scritto
  dove si calcola `_act` dell'esultanza, azzerato a ogni fotogramma). Acceso solo con `__CPM_G342_REC`: nessun effetto sul gioco.
  `CARRIER-MANAGER-AV.html` ricomposto con `tools/build-src.mjs`.
- `testa-342.mjs › analizza()`: lo scatto esclude **solo** i fotogrammi con tutte e tre le condizioni: dopo il contatto, dopo la fine
  del gesto di testa (`iEnd`, lo stesso taglio che il picco usa dal giro 342) e con l'esultanza attiva. Restano misurate l'esultanza che
  parte **prima** del gesto (giro 473) e quella che taglia un colpo di testa ancora vivo (giro 342). Il massimo escluso si dichiara
  (`scattoCel`, `nCel` nel JSON). Soglia 14 u/s invariata. Dump vecchi senza colonna 31: comportamento di prima.

## 4. Esiti dopo (banco, 4 core, uno alla volta, `out/giro501/bracci.sh`)

`free -m` prima: 14,6 GB liberi; disco 58 GB liberi.

| Braccio | 5 esecuzioni consecutive | Durata |
|---|---|---|
| VERDE (7 scene) | **5/5 verdi**, 7/7 ogni volta | 179-197 s |
| LENTO verde (CPU ×4 + zavorra 60, 5 scene) | **5/5 verdi**, 5/5 ogni volta, **0 ripetute** | 264-290 s (treno tent. 1: 1122 s con 7 ripetute) |
| ESULTANZA verde (3 scene) | **5/5 verdi**, 3/3 ogni volta | 78-88 s |

Rossi (una esecuzione ciascuno, tutti «ROSSO COL ROSSO, valido»):

| Rosso | Esito |
|---|---|
| `__CPM_NO_G422` | 3/3 PROVA bocciate (picco a 0,35 s) |
| `__CPM_NO_G442` | 2/2 TARDI bocciate (dCont 6) |
| `__CPM_NO_G452` (lento) | 4/5 bocciate col volo chiuso dal tetto (dCont 1,86-2,0); gi53 PROVA non giudicata (volo di 0,207 s di scena, tetto non raggiunto: non conta, regola del 452) |
| `__CPM_NO_G473` | 3/3 bocciate: picco −0,60/−0,92 s **e scatto 54,2-54,4 u/s** (esultanza prima del gesto: l'esclusione non la nasconde) |

`testa-342` (verde + rosso `__CPM_NO_G342`, usa la stessa `analizza`): verde **11/11**, rosso **11 bocciate** su misura, valido.

## 5. Cosa NON è verificato

- **Il runner GitHub.** Ho simulato la lentezza (CPU ×4 via CDP + zavorra) ma non posso confermare che sul runner l'apertura
  stia ora sotto i 30 s in ogni corsa: la ho tolta dal percorso rallentato, non dal carico della macchina. Se il runner è lento già
  nel braccio verde, il tetto di `openMatch` resta (non l'ho alzato: è condiviso da tutti i guardiani).
- **Il 14,01 del treno non è riprodotto al decimale**: il valore del banco (fino a 12,14 nei fotogrammi d'esultanza) dipende da
  quando arriva il piano. L'attribuzione si basa su `tScatto` +1,12 s del treno e sul fatto che lì, sul banco, c'è sempre e solo
  l'esultanza (16 fotogrammi su 16 col salto).
- **La resa dell'esultanza dopo un colpo di testa** (salto + corsa, testa fino a ~12-14 u/s) non è più giudicata da questo
  guardiano; non l'ho giudicata come difetto e non l'ho toccata.
- Rosso 452: la scena gi53 PROVA esce spesso non giudicata (volo corto); il braccio resta valido con 4/5, ma il margine sulla
  regola «almeno 3 su 5» è di una scena.

## 6. Corse finali

`cd tests/visual && node ci-runner.mjs giro prestacco-422` sul banco, dentro il turno: **18/18 verdi**, nessun passo instabile
(l'esecutore stampa «su 7.999.221»: è la `GAME_VERSION` del sorgente di `lavoro/207`, non toccata).
`prestacco-422` 1091 s (sette bracci) · mappa-unica · test:logic · save-compat · replay · migrazione-194 · design-system · tema-unico ·
griglia-mobile · render-3d-023 · tunnel-285 · home-298 · web-237 · career-critical · battito-264 · partita-vera · gk-dive-sync ·
schermate-97. `docs/governo/STABILITA.json`, scritto dall'esecutore, è stato rimesso com'era.

## 7. File toccati

- `src/12-three-match-view.jsx` (+ `CARRIER-MANAGER-AV.html` ricomposto): colonna `cel` del testimone `__CPM_G342W`, solo collaudo.
- `tests/visual/testa-342.mjs`: lentezza armata dopo l'apertura (`lento501`), scatto senza l'esultanza post-gesto, `CPM_APERTURA501`
  per rifare il comportamento di prima, `opt.W`/`opt.apertura` per la sonda.
- `tests/visual/misura-501.mjs`: sonda nuova (scatto per fotogramma, esultanza esclusa, tempo d'apertura).
- `docs/sviluppo/RAPPORTO-giro501.md`: questo rapporto.
