# Rapporto giro 744 · PO-891 — la cella dei rilievi del treno

Ramo `sviluppo/giro744-cella-rilievi`, da main `bb57546`. Niente `src/`, niente GAME_VERSION, niente docs/governo.

## Causa misurata

Nel treno la «coda» di un guardiano rosso erano le **ultime 3 righe** della sua uscita (`ci-treno-308.mjs`, `corri`), tagliate a
300 caratteri, poi a **160** nella tabella unica di `riunisci`; in `ci-runner.mjs` (banco) le stesse 3 righe a 240. Un guardiano a
più bracci stampa il verdetto del braccio verde **prima** dei bracci rossi: nella cella finivano i rilievi ATTESI dell'ultimo
braccio rosso. Riprodotto col vero `esegui` + `riunisci` su un guardiano finto con la forma di pulsante-477 (giro 687), codice di main:

> `✗ rosso490 G: hl_result pillola 168x44 acceso senza bordo/puntino oro / ✓ rosso (__CPM_NO_G490, telefono): riproduce: torna la pillola grande (4 rilievi di ingo`

Il rilievo che ha fatto cadere il guardiano (`✗ verde C: tel/pc: tornati al 2D …`) non c'è: è il caso del 05/12.

## Cosa cambia

- `tests/visual/lib/coda-744.mjs` (nuovo): legge l'uscita riga per riga mentre arriva. Braccio = riga a colonna 0 che comincia con
  ✓ ✗ ✅ ❌; rilievo = riga rientrata «✗ <braccio> …». La cella ora è:
  `esiti: ✗ verde · ✓ rosso (…PC) · ✓ rosso (…telefono)` ‖ verdetto dei bracci caduti (max 3) coi loro primi 3 rilievi ‖ ultima
  riga. Tetto 700 caratteri. Con più di 8 righe di braccio si tengono prima le ✗. Senza righe di braccio resta la coda di prima.
- `ci-treno-308.mjs`: `esegui` usa la nuova coda; nel markdown (riepilogo della parte e tabella unica) i pezzi vanno a capo con
  `<br>` e la tabella unica non taglia più a 160; i pezzi di highlight-95 si uniscono fino a 900 caratteri (erano 300).
- `ci-runner.mjs`: la coda di un rosso sul banco usa la stessa funzione (il log completo in `out/ci-rossi/` resta).
- Guardiano `npm run coda-744` (~1 s, statico) con lo script di prova `finto-744`, dichiarato in `PROVA_360` (tools/trenino-317.mjs)
  perché il treno non lo giochi mai. Riga nella MAPPA: quella della macchina del treno (con `coda-744` e `lib/coda-744`).
- Rosso `CPM_NO_G744=1`: coda, tagli e separatori di prima.

Cella dopo (stesso guardiano finto):

> `esiti: ✗ verde · ✓ rosso (__CPM_NO_G477, PC) · ✓ rosso (__CPM_NO_G490, telefono)<br>✗ verde: 1 rilievi<br>✗ verde C: tel/pc: tornati al 2D fase hl_move velo false campo false<br>PULSANTE-477 ROSSO`

## Cosa NON cambia

Esiti e classificazione dei rossi (nuovo/noto/non giudicato), `esito-treno.json`, rilascio automatico, piano e matrice: la coda è
solo testo. Nessun guardiano è stato modificato.

## Controlli

- `coda-744`: verde (A-F tutti ✓), braccio rosso riproduce; con `CPM_NO_G744=1` nell'ambiente esce **rosso** (4 rilievi), come deve.
- `mappa-unica` verde · `treno-330` verde · `deploy-326` verde · `treno-tempo-358` verde · `rilascio-312` verde · `via-poc-338` verde.
- `trenino-317`: **rosso, 2 controlli**, gli stessi 2 anche su main senza le mie modifiche (commit db4da95 non raggiungibile nel
  clone; braccio rosso 697 che vuole la storia dei rilasci). Il terzo rosso che avevo causato io (`finto-744` non dichiarato in
  PROVA_360) è stato corretto.
- Non girati: catena grafica/carriera e gate (non tocco gioco né carriera).

## Aperto

- La forma «riga di braccio a colonna 0» è la convenzione di 76+56 guardiani, non di tutti: chi non la usa tiene la coda di prima.
  Non posso confermare come la cella appaia nel riepilogo vero di GitHub finché non gira un treno con un rosso a più bracci (il
  `<br>` nelle celle è supportato dal markdown di GitHub, ma qui l'ho visto solo come testo).
