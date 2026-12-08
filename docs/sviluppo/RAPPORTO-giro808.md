# Giro 808 (PO-1045) — gli identificatori non definiti nei blocchi estratti si vedono subito

**Modello usato:** Sonnet 5.5 (controlli e script, non tocca il gioco).

## Il problema
Il modello analitico (`tests/situations-3d-validation.js`) estrae dal sorgente due blocchi di codice e li valuta con `eval` fuori dallo scope del gioco: l'insieme S/A/SITUATIONS/deriveIntent/hlBallState/deriveHL e il blocco-arco con `GESTI`/`gestoDi`. Un nome che nel gioco vive solo in cima al sorgente lancia «X is not defined» soltanto quando quel ramo gira, quindi si scopre tardi e a valle. È successo due volte: `gestoDi` (7.554, 218 combinazioni su 573) e `_CPM_TEST` (giro 799, rosso su gi5 e gi58 nel quick-gate e nel gate completo).

## Cosa c'è ora
- `tests/situations-3d-validation.js`: con `CPM_DUMP_ESTRATTI=<file>` scrive il testo dei due blocchi (stesso testo che valuta) e si ferma prima dei report. La costruzione del blocco-arco è stata spostata in `arcFnSrc()` senza cambiare una riga di testo; senza la variabile il comportamento è identico (ricontrollato: `guards: ALL OK`).
- `tests/visual/estratti-808.mjs` (`npm run estratti-808`, statico, ~2 s, senza browser): fa scrivere gli estratti al modello, li legge con il parser di `@babel/standalone` e segnala per nome ogni identificatore letto e mai dichiarato che non sia un globale di node. Non contano i nomi che il gioco interroga con `typeof` (`ball`, `sr`, `_G582`, `window`, `deriveReception`) né quelli che il blocco scrive con un assegnamento (`ballArcProf`, `passTargetMesh`). Limite dichiarato: una lettura prima della prima scrittura non si vede.
- Riga nella MAPPA (`ci-runner.mjs`): `estratti-808` sulle righe di `src/12-13`, `src/03`, `src/04`, `src/01-11/17/18` (dove vivono gli estratti) e una riga propria per `tests/situations-3d-validation.js` e per lo script. `npm run mappa-unica` verde, `deploy-326` verde, `mappa-stretta-328` senza segnalazioni.

## Misure
- Verde su main + ramo 799: nessun nome libero (combo 127.459 car., arco 30.627 car.).
- Rosso `CPM_NO_G808=1`: rimette il sandbox del giro 799 (`CPM_NO_G799=1`) e il guardiano vede `_CPM_TEST` e `_SIT_TEST`; in ogni caso prova l'analizzatore su un frammento con un nome inventato dentro una funzione mai chiamata, che deve uscire.
- Prima stesura bocciata da sé: segnalava 8 nomi che sono già protetti da `typeof` o scritti dal blocco; ora la regola li distingue, e il rosso resta visto.

## Non girato
Gate 14/14, `partita-vera` e catena completa: il gioco non è toccato (solo script di test e MAPPA); il treno giudica il push.

Voce nuova: estendere la stessa analisi ad altri estrattori con `eval`/`new Function` in `tests/visual/` (ne ho contati ~25 file) se un giorno ne scappa un altro.
