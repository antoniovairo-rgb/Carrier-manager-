# Rapporto giro 614 — il rigore fuori esce fuori dai pali (ripresa del giro 393 sopra main)

Base: `main` @ 60b96a01. Ramo: `sviluppo/giro614-rigore-fuori`. Non tocca GAME_VERSION né `docs/governo`.
Origine: il ramo `sviluppo/giro393-tiri` (2 commit, base `lavoro/201` @ 29d758c8) non era mai arrivato su main
(trovato dal giro 611, `docs/sviluppo/RAPPORTO-giro611.md` sul ramo `sviluppo/giro611-rami-fuori-main`).
`tiri-367` è ancora in `ROSSI-DICHIARATI.json` per «gi5 rigore: all'uscita il pallone e' nello specchio».

## Cosa ho fatto
- Cherry-pick del commit di codice del giro 393 (b38bea03) sopra main: **nessun conflitto**. Il ramo del rigore
  in `src/12-three-match-view.jsx` su main è identico a quello su cui lavorò il 393 (bersaglio `_rz*7` scalato
  per q, |z| ≤ 3,5, dentro i pali). Porta con sé anche `docs/sviluppo/RAPPORTO-giro393.md` (causa e numeri originali).
- `CARRIER-MANAGER-AV.html` ricomposto: `node tools/check-src.mjs` → «IDENTICO BYTE PER BYTE».
- Nessuna riga nuova: correzione, interruttore `__CPM_NO_G393` e criteri del guardiano sono quelli del 393.

## Cosa cambia (dal 393)
- Rigore con esito `wide`/`out`: il bersaglio va 0,6-1,2 m oltre il palo dal suo lato (q alta = più vicino) e
  l'arco arriva sulla linea. Rosso `window.__CPM_NO_G393`.
- `tiri-367`: nel verde anche il rigore deve uscire ad almeno 0,5 m dal palo; nel rosso tre rigori con
  `__CPM_NO_G393`, almeno due sotto 0,5 m o nello specchio. Nessuna soglia abbassata.

## Cosa NON cambia
Punizione (stesso bersaglio `_rz*7` e stessa scivolata `wide_slide`, verde nel guardiano), tiri e teste
(blocco del giro 367), rigori a segno o parati (stile 79), motore dell'esito.

## Misure (su questo ramo, sopra main)
| | rigore gi5 fuori: distanza dal palo all'uscita |
|---|---|
| prima (rosso `__CPM_NO_G393`, 3 corse) | 0,23 · 0,06 · 0,11 m (tutte sotto 0,5) |
| dopo (verde, 2 corse) | 0,76 · 0,76 m, a 0,00 m dal bersaglio dell'arco |

### tiri-367
- **1ª corsa completa (verde + rosso): ROSSA** per un solo tiro, non il rigore:
  `✗ braccio verde: gi62 di-prima provocato: (3) esce a 2.95 m dal palo da 11 m (tetto 2.12 + 0,35)`.
  Braccio rosso giusto (provocati fino a 12,16 m, rosso 393 riproduce 3/3).
- **2ª corsa (solo verde, rifatta una volta come da regola): VERDE**, 18/18, gi62 provocato a 2,21 m, rigore 0,76 m.
- **3ª prova, dentro le sentinelle (`ci-runner`, passi lenti a due a due): ROSSA vera** dopo i tentativi del
  runner, sempre e solo gi62 provocato: 2,94 m e 3,20 m (log salvati in `tests/visual/out/ci-rossi/`, non
  committati). Il rigore in quelle corse: 0,76 · 0,76 m (verde); il rosso 393 riproduce (0,24 · 1,90 · 0,25 e
  0,08 · 0,08 · 0,57: almeno due sotto 0,5 ogni volta).
- Esito: **il rosso dichiarato (gi5 rigore nello specchio) è corretto in tutte le corse**; `tiri-367` però **non
  torna verde**: resta rosso su gi62 «di prima» provocato, più spesso sotto carico (runner) che da solo.

### gi62 «di prima» provocato: non dipende dal 393 (misurato)
Sonda `sonda-614.mjs` (non committata in MAPPA, neutra): gi62 con bersaglio provocato a +11, 5 corse con la
correzione e 5 con `__CPM_NO_G393`, un browser per corsa:
- con 393: 2,22 · 2,21 · 2,73 · 2,21 · 2,21 m
- senza 393: 2,24 · 2,45 · 2,21 · 2,21 · 2,21 m

Soglia del giudizio 2,47 m. La distribuzione è la stessa nei due bracci (la correzione tocca solo il ramo
`t==="penalty"`): gi62 sta di norma a 2,21, sopra il tetto stampato (2,12) ma dentro la tolleranza, e ogni
tanto esce a 2,7-2,95. Da solo (sonda e guardiano a sé): 2 uscite oltre soglia su 12 campioni; sotto il runner 2 su 2 (2,94 · 3,20). Il 393
aveva già annotato gi62 a 2,22 contro 2,07. **Non posso confermare** se sia un difetto del gioco (il blocco
del giro 367 che a volte sceglie il lato lontano) o del campionamento: non l'ho indagato, è fuori ambito.

Voce nuova: tiri-367 instabile su gi62 «di prima» provocato — esce a 2,2 m dal palo di norma e a 2,7-2,95 m
spesso sotto carico (soglia 2,47), indipendente dal rigore; c'è anche su main per costruzione (la correzione tocca solo
il ramo del rigore); va misurato il blocco di lato del giro 367 su gi62 (perché supera già il tetto 2,12 a 2,21 di norma).

### Sentinelle (`node ci-runner.mjs giro tiri-367`, su GAME_VERSION 7.999.253 di main)
`❌ catena giro: 17/18 verdi` — unico rosso `tiri-367` (gi62, sopra). Verdi: test:logic · save-compat 114 s ·
replay 58 s · migrazione-194 · design-system · tema-unico · griglia-mobile 203 s · render-3d-023 · tunnel-285 206 s ·
home-298 · web-237 · career-critical 326 s · battito-264 360 s · partita-vera 400 s · gk-dive-sync 194 s ·
schermate-97 118 s · mappa-unica (anche a mano: verde). Provini di `docs/collaudo-grafico` e `docs/governo`
riscritti dal runner riportati allo stato del commit.

## Cosa resta aperto
- `tiri-367` NON può uscire dai ROSSI-DICHIARATI con questo solo ramo: la causa dichiarata (gi5) è corretta, ma il
  guardiano resta rosso su gi62. Serve il giro della voce nuova sopra; il testo della dichiarazione andrebbe
  aggiornato (gi62 al posto di gi5) — decisione della madre/del PO.
- Dubbi del 393 ancora validi: rigore «alto» sopra la traversa; togliere `wide_slide` anche per la punizione.
