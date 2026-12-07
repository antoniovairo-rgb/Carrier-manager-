# Rapporto giro 700 (PO-899) — all'armo del tiro il pallone saltava di ~2 u verso il piede

Ramo `sviluppo/giro700-sorgente-arco`, da main 064481f. Tocca `src/12-three-match-view.jsx` (un blocco, ricomposto in
`CARRIER-MANAGER-AV.html`), un guardiano nuovo, una sonda, uno script npm e una riga della MAPPA. GAME_VERSION e docs/governo non
toccati.

## 1. La domanda
Il giro 691 ha lasciato la voce: «all'armo di un arco la sorgente dell'arco sta a ~2 u dal pallone (es. 2,1 u con aT −0,24)»,
un salto vero sotto la soglia di 6 u del censimento, non coperto dallo stacco.

## 2. Causa misurata
**Si riproduce, ma la sorgente dell'arco non c'entra: e' l'aggancio del pallone al piede durante il caricamento.**

- Censimento del giro 691 (sonda del suo ramo, non ancora su main) a tempo di scena reale (`CPM_DT691=1`, CPU 3x, soglia 2 u),
  8 scene, partite vere, corpi accesi, su main: una coppia da **2,4 u** in `hl_result` con l'arco armato e **aT −0,24 → −0,19**
  (primo fotogramma del caricamento), nessuno scrittore dichiarato oltre a `arco` (il fotogramma prima: nessuno scrittore).
- In quel tratto lo scrittore dell'arco non muove il pallone: con aT <= 0 la sorgente (`_arcSrcX/Z`) e' ricopiata dal pallone a
  ogni fotogramma e il moto e' a u = 0. Il pallone lo muove l'**aggancio del tiro** (`_cgKickContact`, src/12, blocco del
  23/09 «il pallone sta davanti all'eroe durante il caricamento»), che non si firma nel testimone F2: guadagno
  `min(aDt*24, 1)`, cioe' **un passo intero sotto i 24 fotogrammi al secondo** (aDt >= 0,042: banco, telefono lento). Il pallone
  veniva ricopiato sul punto d'attesa 0,78 u davanti all'eroe in un fotogramma.
- Sopra i 4 u esisteva gia' il volo del giro 274; fra 0 e 4 u il salto restava.
- Sulle scene forzate (misura-700, 6 scene di tiro, nessuna provocazione) il salto non compare: la scena forzata arma col pallone
  gia' al piede. Per questo il guardiano lo provoca.

## 3. Cosa cambia
- **src/12, aggancio del tiro**, fuori dalla finestra del contatto (dove il pallone segue l'osso del piede, invariata): il passo
  ha un tetto di velocita' di scena, `max(12 u/s, distanza / tempo d'arco che manca)`. Cosi' il pallone rotola al punto d'attesa
  e ci arriva entro il contatto. L'arco parte comunque da dove sta il pallone (la sorgente lo segue finche' aT <= 0).
- Rosso `__CPM_NO_G700` = guadagno di prima.
- Testimone `__CPM_K700` (solo banco / `__CPM_REC`), per scena: distanza di partenza, passo e velocita' massimi fuori dal
  contatto, residuo dal punto d'attesa all'ultimo fotogramma. Gancio di prova `__CPM_SPOSTA700` (solo `?cpmtest=1`): sposta il
  pallone di lato al primo fotogramma del caricamento.
- Guardiano `npm run piede-700` (`tests/visual/piede-700.mjs`, ~5 min a braccio): 4 scene (tre tiri e un passaggio), CPU 3x,
  provocazione 2,4 u. Verde: velocita' del pallone fuori dal contatto <= 20 u/s e residuo <= 0,7 u. Il braccio rosso deve fallire.
  Riga nella MAPPA su `src/12-|src/13-`.
- Sonda `tests/visual/misura-700.mjs` (scene forzate, varco `__CPM_BJ478` a soglia bassa).

## 4. Cosa NON cambia
La finestra del contatto (aggancio all'osso del piede), il volo del giro 274 sopra i 4 u, il dribbling, l'arco e la sua durata,
l'esito. Le soglie di altri guardiani. Nessuna nuova firma nel testimone F2 (una firma in piu' nello stesso fotogramma
dell'arco avrebbe contato come conflitto in `ball-owner`).

## 5. Esiti (sessione cloud)
| Controllo | Esito |
|---|---|
| `piede-700` verde | ✅ 4/4 scene, velocita' massima 12-12,6 u/s, residuo 0,11-0,29 u |
| `piede-700` rosso `CPM_NO_G700=1` | ❌ atteso: 42,7-81,9 u/s (passi 0,70-1,33 u a aDt 0,016) |
| censimento 691 a tempo reale, 8 scene, PRIMA (main) | 1 coppia nel caricamento: 2,4 u a aT −0,19 |
| censimento 691 a tempo reale, 8 scene, DOPO | 0 coppie nel caricamento |
| `tiro-caricato` | ✅ PASS (contatto piede-pallone invariato) |
| `salti-274` (verde + rosso) | ✅ PASS, rosso come atteso |
| `mappa-unica` | ✅ verde |
| `ci-runner giro piede-700` (+17 sentinelle) | ✅ 18/18 verdi, nessun passo instabile |

### 5b. Giro con le sentinelle
`node ci-runner.mjs giro piede-700` sulla 7.999.265 ricomposta: **18/18 verdi**, nessuna ripetizione (piede-700, mappa-unica, test:logic,
replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, web-237, career-critical, battito-264,
schermate-97 e le altre sentinelle). `docs/governo/STABILITA.json` scritto dal runner NON e' committato (regola del giro).

## 6. Cosa non ho girato / limiti
- Una corsa per braccio del censimento: le scene giocate cambiano fra corse, quindi «0 dopo contro 1 prima» non prova la
  frequenza; la prova del rimedio e' il guardiano provocato. Non posso confermare quanto spesso il salto capiti sul telefono.
- Catena completa del motore (gate 14/14 ecc.): ho girato il giro col guardiano e le sentinelle; il resto lo fa il treno.

## 7. Aperto
- Voce nuova: nel censimento a tempo reale restano salti veri scoperti da 2,3 u a fine arco, scrittori `vincitore` e
  `esito:deflect` (post-arco, primo fotogramma dopo l'arrivo): stessa famiglia (un passo intero sotto i 24 fps), altri blocchi.
- Voce nuova: con `CPM_DT691=1` lo scrittore `scena` in `hl_intro` fa un salto di 10 u fuori dallo stacco (dt di scena 0,3 s):
  da capire se la maschera dello stacco (in tempo di parete) e' troppo corta col tempo di scena reale o se e' un salto vero.
