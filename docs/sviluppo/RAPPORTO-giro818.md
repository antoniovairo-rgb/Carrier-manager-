# Rapporto giro 818 — PO-1062 · i falli dell'eroe nel tabellino di squadra

Ramo `sviluppo/giro818-falli-tabellino`, base main 0b8071bb (7.999.278). GAME_VERSION non toccata (la mette il treno).

## Cosa c'era
In `src/14-motore-possesso.jsx`, funzione `registra` (il ponte con cui il live dichiara al motore l'esito di un highlight),
il caso `'fallo'` leggeva `e.daFuorigioco`: la riga era stata copiata il 24/09 da `_conta914`, dove l'evento si chiama `e`;
in `registra` si chiama `d`.

## Misura prima della correzione
- **Motore in node** (`tests/brain/_carica.mjs`): `registra('fallo','home',{})` rende **false** e i falli di squadra
  restano **0 → 0**. L'errore e' un ReferenceError (`e` non esiste in quello scope) e lo **raccoglie il try di `registra`
  stesso** (`catch(_e){return false;}`): nessun errore in pagina, nessun log. Il fallo pero' era gia' stato contato nella
  **pagella** dell'eroe (lo `switch` della pagella sta prima): pagella +1, tabellino +0. `falloSubito` funzionava.
- **3 partite vere** (sonda `tests/visual/misura-818.mjs`, autoplay fino al fischio, registro `__CPM_REG202`):
  il ponte `registra` riceve **0 chiamate** in tutte e tre (2.510-2.652 chiamate al motore per partita). Il live usa
  `registra` solo nel ramo col dado B2 spento (`__CPM_NO_B2`/`__CPM_NO870`); col B2 acceso (il gioco di oggi) l'esito
  dell'highlight diventa eventi veri del motore (`risolviEroe`), contati da `_conta914`, dove la regola del 24/09 e' giusta.
- **3 partite vere col B2 spento**: 6 chiamate a `registra` per partita, solo `tiro` e `passaggio`, **nessun fallo**.
- **Tabellino dalle partite del motore** (3 semi, `falli-818`): falli di squadra = eventi `fallo` − quelli da fuorigioco
  (26−2=24, 23−4=19, 31−3=28), anche prima della correzione.

**Conclusione onesta:** il difetto e' vero ma **dormiente** nel gioco di oggi: nessun fallo di squadra si perde nelle
partite vere col B2 acceso. Si perde solo nel ramo di ritirata (B2 spento) quando l'eroe commette un fallo in highlight.

## Correzione
`case 'fallo'` legge `d.daFuorigioco`: il fallo conta, il fallo da fuorigioco no (rosso del 24/09 `__CPM_NO_FALLOFG23`
lo rimette a contare). Testimone `window.__CPM_FALLI818` (solo se la sonda lo arma come array: lato, fg, contato, falli).
Rosso **`__CPM_NO_G818`** = comportamento di prima (`return false` senza contare, la pagella resta +1 come prima).

## Misura dopo
- `npm run falli-818` (node, ~5 s, nuovo guardiano, riga `src/14` della MAPPA in `ci-runner.mjs`):
  verde 11/11 (registra fallo → true e +1; fuorigioco +0; fuorigioco col rosso FALLOFG23 +1; falloSubito +1 agli
  avversari; 3 partite col tabellino = eventi − fuorigioco, e = eventi col rosso FALLOFG23). Rosso `__CPM_NO_G818`:
  3 controlli rossi (registra → false, 0 → 0) → il guardiano esce rosso come deve.
- **Guardiano del 24/09** (`node tests/brain/pagella.mjs 20`, che porta `__CPM_NO_FALLOFG23`): falli **11,6** a squadra,
  col rosso **13,4**; identico su main e sul ramo (il motore non cambia).
- `npm run mappa-unica` verde; `build-src` + `check-src` (HTML ricomposto, 9.282.641 byte).

## Non girato qui
Catena completa e gate 14/14: li gira il trenino su GitHub Actions (riga src/14). Modifica di 8 righe nel ponte, fuori
dal percorso del B2 acceso.

## Voce nuova
- Voce nuova: `prototipo/partita-vera/motore-v2.js` riga 1104 ha la stessa riga (`e.daFuorigioco` in `registra`):
  prototipo fuori dal gioco, non toccato. Da correggere solo se il prototipo torna in uso.
