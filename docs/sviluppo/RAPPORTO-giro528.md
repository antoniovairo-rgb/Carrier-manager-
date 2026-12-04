# Rapporto giro 528 — PO-721: senza soldi i tasti di acquisto sono spenti

Ramo `sviluppo/giro528-acquisti-senza-soldi`, base `main` (e2317c5, 7.999.230). `GAME_VERSION`, `SAVE_VERSION`, `main` e
`docs/governo` **non** toccati. Toccati: `src/18-career-app.jsx` (Ufficio → «Acquisti e investimenti»), il ricomposto
`CARRIER-MANAGER-AV.html`, il guardiano nuovo `tests/visual/acquisti-528.mjs`, `package.json` (script) e la sua riga nella MAPPA
di `ci-runner.mjs`.

## Il difetto misurato sulla 7.999.230 (prima della correzione)

Foto del PO `docs/collaudo-po/223-acquisti-senza-soldi.webp`: COMPRA accesi per beni che il conto non copre. Riprodotto sulla
pagina vera col braccio rosso del guardiano (`__CPM_NO_G528` = comportamento di prima), conto €20 mila, telefono 412×915:

- i quattro **COMPRA** dei beni (casa 250k · auto 150k · barca 700k · fondazione 300k) e **FONDA** dell'accademia (150k) erano
  tutti accesi; toccati, il gioco mostrava solo il toast «Fondi insufficienti» (nessuna spesa: il controllo esisteva gia' dentro
  l'handler, mancava sul tasto);
- nessuna riga diceva quanto mancava.

Causa: i due tasti non avevano `disabled`. Lo staff privato («+») invece era gia' spento dal giro 356 con la riga «servono … in più
sul conto»: e' quella la riga della foto. Ho applicato lo stesso schema a beni e accademia.

## Cosa cambia

- **COMPRA** (ogni bene non posseduto) e **FONDA** (accademia non ancora fondata): `disabled` quando `bankBalance < prezzo`,
  bordo neutro, testo grigio, opacita' 0,45 (lo stesso aspetto del «+» spento dello staff).
- Sotto la descrizione, in ambra: **«Servono €X in più sul conto»** (X = prezzo − conto).
- Si **riaccendono da soli** appena il conto basta: la condizione si ricalcola a ogni render dal `player`, nessun ricaricamento.
- Il controllo dentro l'handler resta (doppia sicurezza).

Foto dopo la correzione, conto €200 mila: `docs/sviluppo/foto-giro528-conto-200mila.png` (auto e accademia accese, casa/barca/
fondazione spente col motivo). Nome del giocatore di prova fittizio («Sim Foto»).

## Cosa NON cambia

Prezzi, effetti dei beni, accademia, investimento (RITIRA e i tre profili restano come prima: l'investimento prende sempre un
quarto del conto, quindi non puo' superarlo), staff privato, salvataggi (nessun campo nuovo, nessun bump SAVE).

## Guardiano `npm run acquisti-528` (verde + rosso `__CPM_NO_G528`)

Ufficio vero, telefono 412×915:
- **A** conto 20k: 4 COMPRA + FONDA `disabled`, ognuno con «Servono … in più»; un clic forzato via `dispatchEvent` non spende nulla.
- **C** conto 200k: accesi solo i beni ≤ 200k (auto) e FONDA (150k), spenti gli altri, confronto riga per riga col prezzo.
- **B** conto 5 mln senza ricaricare: tutti riaccesi, nessuna riga «Servono»; COMPRA casa compra davvero (conto −250k, «✓ TUO»).
- Rosso: con `__CPM_NO_G528` cadono A e C. Misurato: **verde OK, rosso OK** (A: «COMPRA casa acceso con €20000 (costa 250000)»).

Riga nella MAPPA: aggiunto al gruppo `src/18-|src/10-`. `npm run mappa-unica` verde.

## Controlli eseguiti (sulla build del ramo)

| controllo | esito |
|---|---|
| `node ci-runner.mjs giro acquisti-528` (guardiano + 17 sentinelle: test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97, mappa-unica) | **18/18 verdi** |
| `npm run staff-356` (stessa schermata, verde + rosso) | verde |
| `npm run acquisti-281` (stessa schermata, 6/6 + i sei rossi) | verde |

Non girati: la catena `carriera` intera (la gira il trenino/treno sul vagone, come da regola del giro 308) e `validate-situations`
in isolamento (il motore non e' toccato). I file di `docs/collaudo-grafico` riscritti da `griglia-mobile` sono stati riportati
come su main (non sono parte del giro).

## Cosa resta aperto

Nulla sul compito. Non posso confermare l'aspetto sul telefono del PO: la foto e' del banco headless a 412 px.
