# Rapporto giro 545 — salvataggio di una versione più nuova (PO-573)

Ramo: `sviluppo/giro545-salvataggio-nuovo`, da `main` (b971b0d, 7.999.239). GAME_VERSION e `docs/governo` non
toccati. È il porto del giro 399 (`sviluppo/giro399-salvataggio-nuovo`, f818b0efc), che non era mai arrivato su
main: non ho unito il ramo, ho riportato a mano solo le righe della correzione e il caso di `save-compat`.

## Il difetto, misurato su main (prima)

Salvataggio sintetico «Futuro Prova» con `saveVersion` 10 (busta e giocatore) e un campo che questa versione non
conosce (`campoFuturo399`), messo a turno negli slot 1, 2 e 3. Misura col caso 6 di `save-compat` aggiunto PRIMA
della correzione, sul codice di main 7.999.239:

| caso | carriera aperta | messaggio | versione su disco dopo 6 s |
|---|---|---|---|
| slot 1 · Continua | sì | no | **9/9** (era 10/10) |
| slot 2 · Continua | sì | no | **9/9** |
| slot 3 · Continua | sì | no | **9/9** |
| slot 1 · auto-ripresa | sì | no | **9/9** |
| slot 3 · auto-ripresa | sì | no | **9/9** |

5 su 5: il salvataggio veniva aperto, `migratePlayer` (src/17) lo ritimbrava a 9 e l'autosalvataggio lo
riscriveva. Con «Continua» c'era solo l'avviso di 3,5 s del 6.74.0; con l'auto-ripresa nemmeno quello. La
migrazione chiamata da sola su un giocatore con `saveVersion` 99 restituiva 9. Esito su main: `save-compat`
14 pass · 11 fail.

## La correzione (dopo)

| caso | carriera aperta | messaggio | disco |
|---|---|---|---|
| slot 1/2/3 · Continua | no | sì | **identico byte per byte** (10/10) |
| slot 1/3 · auto-ripresa | no | sì | **identico byte per byte** (10/10) |
| slot 2 · v8 · Continua | sì | — | migrato 8 → 9, `migratedFrom` 8 (come prima) |
| slot 1 · v8 · auto-ripresa | sì | — | migrato 8 → 9, `migratedFrom` 8 (come prima) |

Braccio rosso (`window.__CPM_NO_G399` = comportamento di prima): 5 casi su 5 mostrano di nuovo il difetto (9/9,
carriera aperta, nessun messaggio); i vecchi migrano uguale. `save-compat`: **15 pass · 0 fail**.

Il nome dell'interruttore resta `__CPM_NO_G399` (e le etichette `verde399`/`rosso399` nel caso 6): è lo stesso
del giro 399, così il rapporto di quel giro resta leggibile contro questo codice.

## Perché non basta src/17

La voce dice «src/17». Ho misurato che correggere solo la migrazione non basta: il salvataggio verrebbe aperto
lo stesso, senza messaggio, e l'autosalvataggio lo riscriverebbe con la versione 10 ma con dentro solo ciò che
questa versione sa gestire. Il rifiuto vero sta all'ingresso (src/19). Quindi la correzione necessaria tocca tre
file, come nel giro 399, e niente altro.

## File e funzioni toccati

- `src/07-versione-save-interviste.jsx` — accanto a `SAVE_VERSION`: `versioneSalvataggio399(d)` (la più alta fra
  busta e giocatore) e `troppoNuovo399(d)` (con il rosso `__CPM_NO_G399`).
- `src/17-menu-creazione-pannelli.jsx` — `migratePlayer`: il timbro finale non porta mai la versione all'indietro.
- `src/19-app-root.jsx` — `App`: stato `nuovo399`; auto-ripresa (`cpm-active`), `loadSave` (Continua),
  importazione da file e ripristino da backup rifiutano senza aprire né scrivere; finestra `Modal`
  «Salvataggio di una versione più nuova» (token TH/FS/FW/SP, nessun colore a mano).
- `tests/visual/run-save-compat.mjs` — caso 6 (sette casi giudicati, verde + rosso) e controllo diretto della
  migrazione con versione 99.
- `tests/visual/ci-runner.mjs` — `save-compat` nelle righe della MAPPA di `src/1[17]` e `src/19`.
- `tests/visual/foto-545.mjs` — sonda delle foto (non guardiano).

## Cosa NON cambia

- `SAVE_VERSION` resta 9; nessun campo nuovo nel salvataggio, nessuna migrazione nuova.
- I salvataggi vecchi (v8 e precedenti) migrano esattamente come prima (stessi controlli dei casi 1-5).
- L'avviso del 6.74.0 dentro `loadSave` resta nel codice ma non si raggiunge più col verde (solo col rosso).
- La ripresa dei provini (`cpm-trial-prog`) non legge gli slot e non è toccata.

## Il messaggio sul telefono

Foto a 412×915 e 375×812 (`docs/sviluppo/giro545/messaggio-412.png`, `messaggio-375.png`): titolo su due righe,
testo intero, tasto «Ho capito» dentro lo schermo; il nome del giocatore non compare (la finestra copre la lista
degli slot), quindi non c'era niente da ritagliare.

## Controlli

- Misura su main senza correzione: `save-compat` 14 pass · **11 fail** (il caso 6 vede il difetto).
- `save-compat` con la correzione: **15 pass · 0 fail** (caso 6 verde 7/7 giudicati; rosso: difetto in 5 casi su 5).
- `node ci-runner.mjs giro save-compat` (save-compat + sentinelle: mappa-unica, test:logic, replay, migrazione-194,
  design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical,
  battito-264, partita-vera, gk-dive-sync, schermate-97): **17/17 verdi**, nessun passo instabile.
- `npm run validate-situations`: **14/14 PASS**, fingerprint 00001505, 0 failure.
- `npm run test:vision`: 43 pass · 0 fail. `npm run typing-shortcuts`: PASS.
- `CPM_FORZA_BUILD=1 node tools/build-src.mjs` + `node tools/check-src.mjs`: ricomposto, privacy coerente.
- Non girati: il treno grande (mappa intera) e le catene `carriera`/`completa` del runner (403 guardiani): li gioca
  il treno.

## Cosa resta aperto

- L'importazione da file e il ripristino da backup sono coperti dal codice ma non dal caso 6 (giudica Continua e
  auto-ripresa): non posso confermarli con una misura.
- Il ramo del giro 399 resta sul remoto: da cancellare quando questo giro è su main.
