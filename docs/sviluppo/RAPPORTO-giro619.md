# RAPPORTO giro 619 — PO-790: la sonda del giro 598 forzava l'esito con «ok»

## Causa misurata
- Il gioco legge l'esito forzato solo così: `ok=(window.__CPM_FORCE_OUTCOME==='success')` (src/15-live-match.jsx, riga ~10464).
  Qualunque altro valore, compreso `'ok'`, vale FALLITO.
- `misura-598.mjs` (usata da `piede-598`) forzava `esiti = ['ok', 'fail']`: ogni scena «ok» del giro 598 era in realtà un esito fallito,
  quindi il guardiano misurava due volte il fallimento e mai la riuscita. Scoperto dal giro 605 (rapporto, «Prima misura»).

## Cosa cambia
- `tests/visual/misura-598.mjs`: esiti di default `['success', 'fail']` (anche `CPM_ESITO` da riga di comando); un `'ok'` passato a mano
  viene tradotto in `'success'`, così chi chiama la sonda alla vecchia maniera non torna a misurare fallimenti.

## Cosa NON cambia
- Nessuna soglia di `piede-598` (verde: >= 8 giudicate, mediana <= 0,6 u, 75% entro 1,0 u, intercetto mediana <= 0,8 u e in pianta
  <= 0,5 u; rosso: intercetto mediana >= 1,5 u). Nessun file di src/, GAME_VERSION, docs/governo, MAPPA.

## Misure (main 7.999.253 + questa patch, corpi GLB accesi, scene 18,47,111,158,30,150,53)
| braccio | scene «success» con scivolate | giudicate | mediana | entro 1,0 u | intercetto (n) mediana / in pianta | esito |
|---|---|---|---|---|---|---|
| verde | gi47 2 · gi30 5 · gi150 32 · gi53 19 righe (prima: 0, erano fallite) | 12 | 0,36 u | 11/12 | 4: 0,45 / 0,36 u | ✓ |
| rosso `__CPM_NO_G598` | gi30 3 · gi150 32 · gi53 22 righe | 12 | 1,99 u | 4/12 | 4: 2,93 / 2,91 u | ✓ (riproduce) |

`node piede-598.mjs` → `✅ piede-598 VERDE (verde + rosso)`, ~3,5 minuti per braccio.

## Cosa resta aperto
- Con l'esito riuscito vero entra nel giudizio una sola scivolata: **gi150/success, `fallo`, slide-tackle, piede a 2,41 u dal pallone**
  (in pianta 2,40). Sul fallo il difensore scivola sulle gambe dell'eroe, non sul pallone: la distanza piede-pallone forse non è la
  misura giusta per il fallo. Il verde regge comunque (11/12 entro 1,0 u), ma non posso confermare che quella scena sia corretta.
  Le altre scene «success» producono solo reazioni al tiro (519) o allunghi, non giudicati per costruzione.
- Voce nuova: nel guardiano `piede-598` la scivolata del `fallo` si misura contro il pallone; andrebbe misurata contro le gambe
  dell'eroe (gi150/success: 2,41 u dal pallone). Decisione del PO se togliere il fallo dalle COPERTE o cambiarne il bersaglio.
- Voce nuova: lo stesso difetto (`'ok'` letto come fallito) sta in altre due sonde, fuori dall'ambito di questo giro:
  `misura-381-scene.mjs` (righe 6 e 43, usata dal guardiano `scivolate-381`) e `pass-forward-test.mjs` (riga 49). Correggerle cambia le
  scene giudicate: vanno rimisurate verde e rosso come qui.
