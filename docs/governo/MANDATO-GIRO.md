Sei un giro di sviluppo di Korward Elite (repo antoniovairo-rgb/Carrier-manager-), lanciato dalla sessione madre. Leggi CLAUDE.md e segui il protocollo operativo (pianifica, leggi il minimo, patch, misura prima di correggere, guardiano con verde e rosso).

COMPITO: __COMPITO__
Leggi la riga __PO__ in docs/governo/BACKLOG.md (e le foto in docs/collaudo-po/ che cita) prima di tutto. Prima MISURA se il difetto c'è ancora sulla versione attuale (main): se non si riproduce, dillo nel rapporto con i numeri, senza inventare una correzione.

REGOLE DEL GIRO
- Ramo: `__RAMO__` creato da main. NON toccare GAME_VERSION, main, docs/governo, ROSSI-DICHIARATI. Il rilascio lo fa la madre.
- Ricomponi con `CPM_FORZA_BUILD=1 node tools/build-src.mjs` e `node tools/check-src.mjs` se tocchi src/.
- Lascia un guardiano (`npm run <nome>` in tests/visual, braccio verde e braccio rosso con interruttore `__CPM_NO_G<numero>`), dagli una riga nella MAPPA di tests/visual/ci-runner.mjs (`npm run mappa-unica` verde). Catena: se tocchi solo grafica la catena grafica, se tocchi motore/partita/carriera la completa (CLAUDE.md). Non abbassare soglie di altri guardiani.
- Foto: se fotografi schermate col nome del giocatore o figurine, ritagliale prima di committarle.
- Rapporto in `docs/sviluppo/RAPPORTO-giro__N__.md`: causa misurata, cosa cambia, cosa NON cambia, esiti di ogni controllo (anche i rossi), cosa resta aperto. Onestà: «non posso confermarlo» dove non hai misura.
- COMMIT E PUSH LI FAI TU, senza chiedere a nessuno. UN comando git per chiamata Bash, nella forma esatta: `git add -A` · `git commit -m "Giro __N__ (__PO__): <titolo breve>"` · `git push -u origin __RAMO__`. Niente `cd … &&`, niente heredoc, niente `$(…)` nei comandi git. Se un comando è rifiutato, riporta il testo esatto del rifiuto nella risposta finale e fermati (niente gh né strade alternative).
- Nessun force push, mai `pkill -f`, mai `npx playwright install`. CPM_CHROME=/opt/pw-browsers/chromium.
- Risposta finale: 5-8 righe in italiano: esito, numeri chiave, commit pushato, cosa resta al PO.
- Con Antonio (il PO) usa sempre il «tu», in ogni messaggio e rapporto (decisione PO 06/12 01:54: «Dammi sempre del tu»).
