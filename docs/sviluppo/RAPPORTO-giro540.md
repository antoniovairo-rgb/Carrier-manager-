# Giro 540 · PO-524 · la partita del banco rallentava dentro la stessa partita

Ramo `sviluppo/giro540-partita-lenta`, da main 7.999.236 (56bd22d). Porto del giro 384 (ramo `sviluppo/giro384-lentezza`, commit
b07f1eb, mai salito su main): **riportato a mano solo ciò che serve**, il ramo vecchio non è stato unito.

## 1. Misura su main (prima di correggere)

Sonda `tests/visual/misura-540.mjs` (la sonda del 384, cambiati solo nome e interruttore del rosso): salvataggio save-194, partita vera
col pilota seedato, un campione per minuto di gioco, PC 1280×900.

| minuto | 1 | 8 | 15 | 21 | 27 | 30 |
|---|---|---|---|---|---|---|
| fotogramma mediano (ms) | 17 | 22 | 102 | 229 | 313 | 433 |
| celle del velo caldo | – | 7 | 20 | 38 | 51 | 58 |

Piatti per tutta la corsa: nodi DOM (628-735), ascoltatori (335-339), heap JS (26-44 MB), geometrie (813), texture (72), intervalli (6),
richieste di fotogramma per fotogramma (5). **30' di gioco in 225 s di parete.**

Braccio di controllo con `__CPM_NO_HEAT23` (velo spento): fotogramma **17 ms dal 1' al 30'**, 30' in **60 s**. La causa è la stessa
che aveva trovato il 384: il velo caldo del campo 2D (`Campo2D`, src/15) faceva una sfocatura canvas **per ogni cella accesa a ogni
fotogramma**, e le celle crescono col tempo di gioco.

## 2. Cosa cambia

- `src/15-live-match.jsx`, solo il blocco del velo caldo: le celle si disegnano senza filtro su una tela fuori schermo e la sfocatura
  si applica **una volta** per fotogramma, con lo stesso trasformato e lo stesso raggio. Stesse celle, stessi colori (le celle non si
  sovrappongono). Rosso `__CPM_NO_G540` (una sfocatura per cella, come prima). Testimone inerte `__CPM_SFOC384` (nome della sonda
  del 384, letto solo se la sonda lo arma).
- `CARRIER-MANAGER-AV.html` ricomposto (`build-src` + `check-src`).
- Guardiano `npm run lentezza-540` (`tests/visual/lentezza-540.mjs`), soglie del 384 invariate e scritte prima della misura; riga
  `src/15` della MAPPA (`mappa-unica` verde).

## 3. Cosa NON cambia

Il velo resta (stessa griglia 21×14, stessa alfa 0,13, stesso raggio). Nessun altro disegno del campo 2D, nessun motore, nessun
salvataggio, nessuna soglia di altri guardiani. GAME_VERSION, main e docs/governo non toccati.

## 4. Esiti

- `lentezza-540`: **VERDE**
  - PC: fotogramma 17 → 17 ms (×1,00) · secondi di parete per minuto 1458 → 1476 ms (×1,01) · 1 sfocatura per fotogramma · 58 celle · 30'
  - telefono 412×915: 17 → 17 ms (×1,00) · 1417 → 1456 ms (×1,03) · 1 sfocatura · 58 celle · 30'
  - rosso `__CPM_NO_G540`: cade, fotogramma ×2,07 · s/minuto ×2,53 · fino a 37 sfocature per fotogramma
- `rassegna-200`: **VERDE 14/14** + rosso `__CPM_NO_G200` bocciato. Il braccio **B** (partita intera a velocità 2) **finisce in
  140 s** contro il tetto di 420 s di parete. Non serve spostare il tetto sul tempo di scena in `lib/partita-166.mjs`.
  ⚠️ Il rosso di B su main non l'ho rimisurato in questo giro: lo dichiara `ROSSI-DICHIARATI.json` («oltre il tetto di 420 s»,
  identico su main). Il legame causa-effetto è dato dalla misura del punto 1 (30' in 225 s con il velo, 60 s senza).
- Giro `node ci-runner.mjs giro lentezza-540` (guardiano + 17 sentinelle): vedi sezione 5.

## 5. Giro del guardiano + sentinelle

`node ci-runner.mjs giro lentezza-540` su 7.999.236 + correzione: **18/18 verdi**, ma `lentezza-540` **instabile** (verde alla
seconda prova). Primo rosso: braccio PC «non giudicato — velo con 29 celle» (il velo si azzera a ogni highlight; sulla pagina contesa
il 30' è arrivato con poche celle). Sentinelle tutte verdi alla prima: mappa-unica, test:logic, save-compat, replay, migrazione-194,
design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264, partita-vera,
gk-dive-sync, schermate-97.

**Riparazione del guardiano** (regola PO 13/10: un instabile si ripara, non si ripete), soglie invariate:
1. i bracci verdi proseguono oltre il 30' finché il velo non ha 40 celle (la copertura resta 40);
2. una seconda debolezza misurata dopo: i secondi di parete per minuto saltavano fra due gradini (1416 o 2117 ms al telefono, con
   fotogramma fermo a 17 ms) perché la sonda campionava ogni 700 ms e un minuto dura ~1,4 s; con la mediana di 8 coppie il rapporto
   era uscito ×1,49 col gioco sano. Ora campionamento ogni 250 ms e **media** delle 8 coppie al posto della mediana.

Dopo la riparazione, due corse di fila: **verdi entrambe**.
- corsa 1: PC ×1,00 / ×1,08 · telefono ×1,00 / ×0,98 · rosso cade (39 sfocature per fotogramma, s/minuto ×1,59)
- corsa 2: PC ×1,12 / ×1,07 · telefono ×1,00 / ×1,10 (prolungata fino al 50' per arrivare a 42 celle) · rosso cade (fotogramma ×4,48,
  s/minuto ×7,63, 58 sfocature)

Non rifatto dopo la riparazione: il giro intero (le 17 sentinelle non dipendono dai file della sonda e del guardiano). Il treno
completo lo fa il treno.

## 6. Cosa resta aperto

- Alla madre: togliere `rassegna-200` da `ROSSI-DICHIARATI.json` dopo il treno, se il treno lo conferma verde.
- La riga PO-524 del BACKLOG va chiusa dalla madre al rilascio.
