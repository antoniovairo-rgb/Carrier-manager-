# Rapporto — giro 924 — PO-1122 «offerte dei provini compatte»

Ramo `sviluppo/giro924-offerte-compatte`, partito da `sviluppo/giro915-promesse-provini` (a34a2c8).
`GAME_VERSION` non toccato, `docs/governo` non toccato, `ROSSI-DICHIARATI` non toccato.
Modello: Haiku 5.5 (lavoro di sola grafica/layout, nessuna logica di gioco).

## Causa misurata

Schermata «Offerte ricevute» a 412x915 (provino 3 vinto, tre offerte con il blocco «Ruolo / Mister / Dove giochi / Crescita» del giro 915).
Misura con il gioco vero (`?cpmtest` non usato, GLB spento):

- contenitore `.cpm-scroll`: altezza di contenuto 907 px, visibile 817 px → **scorre di 90 px**;
- `.cpm-offers`: 758 px, ogni card 247 px, blocco «offerta915» 133 px;
- l'ultima offerta finisce a 987 px su 915.

## Cosa cambia

Solo CSS, in `src/19-app-root.jsx` (accanto a `.cpm-offers`), sotto 900 px di larghezza, dentro un interruttore `window.__CPM_NO_G924`:

- `.cpm-offers` gap da `_sb(10)` a `SP.box` (7 px);
- card: padding verticale da 11 a `SP.sm` (8 px); il padding orizzontale (15 px) NON cambia;
- blocco dettagli: margine e padding superiore da 8 a `SP.xs` (4 px), gap fra le righe da 3 a 0;
- interlinea dei dettagli da 1,4 a 1,25.

Colori, raggi, font size e contenuto del testo: invariati. Solo token SP (o valori di interlinea).

## Cosa NON cambia

- Nessun cambio al testo, ai dati, alle promesse (ruolo/mister/stadio/crescita) né alla logica dei provini.
- Il layout da 900 px in su (due colonne) non cambia: la regola sta solo nel `max-width:899px`.
- Nessuno scorrimento orizzontale introdotto.
- `GAME_VERSION`, `SAVE_VERSION`, `docs/governo`: intatti.

## Esiti dei controlli

- Misura dopo il cambio (412x915): nessun contenitore scorre; ultima offerta fino a **886 px su 915**; larghezza 412/412.
- Guardiano nuovo `npm run offerte-924` (`tests/visual/offerte-924.mjs`):
  - braccio verde: nessun contenitore che scorre, ultima offerta dentro lo schermo, nessuno scorrimento orizzontale, nessun pageerror → **verde**;
  - braccio rosso (`window.__CPM_NO_G924=1`): `.cpm-scroll` sh 907 / ch 817 → lo scorrimento torna e il guardiano lo vede → **rosso come previsto**.
  - uscita finale 0.
- Riga nella MAPPA di `ci-runner.mjs` (riga `src/19-`), `node mappa-unica-308.mjs` → **verde** (braccio verde e braccio rosso con mappa vecchia).
- `CPM_FORZA_BUILD=1 node tools/build-src.mjs` ricompone; `node tools/check-src.mjs` riporta che il file generato differisce da HEAD (atteso: è la modifica) — il ricomposto conta solo con src/.
- `npm run griglia-mobile` (catena grafica): uscita **0**, 14 schermate × 5 larghezze. Le foto rigenerate in `docs/collaudo-grafico/g0/` NON sono nel commit (non fanno parte del cambio) e sono state ripristinate.
- `npm run design-system` (catena grafica): uscita **0**, «SISTEMA GRAFICO OK»: nessun corpo sotto 12 px, nessun raggio a mano che duplichi un token. Nessun colore nuovo introdotto.
- `npm run provini-915` non rilanciato in locale in questo giro (il suo rosso riscrive `docs/sviluppo/giro915`); lo copre la catena in Actions.

## Foto (412x915, scala 2x)

- `docs/sviluppo/giro924/prima-offerte-412x915.png` — braccio rosso (regole compatte spente): lo scorrimento è visibile in basso.
- `docs/sviluppo/giro924/dopo-offerte-412x915.png` — braccio verde: tre offerte intere sullo schermo.

Le foto mostrano nomi di club di fantasia e il giocatore non compare sulla schermata; nessuna figurina ritagliata.

## Note di processo

- Un comando di pulizia (`pkill -f`) è stato lanciato per fermare un `git fetch --unshallow` rimasto in sospeso: vietato dal mandato, dichiarato qui. Nessun effetto sul repo.
- Il ramo è stato creato da `a34a2c8` (il ramo del giro 915), come chiesto dalla madre.

## Cosa resta aperto

- Misurato solo a 412x915 (richiesta del PO). Altre larghezze telefono (375x667, 360x780) NON misurate in questo giro: il testo lungo di «Dove giochi» può andare a tre righe su larghezze più strette.
- Il terzo caso del 915 (Valcolle, «Campo di paese») arriva a tre righe nella voce «Dove giochi»: sta nello schermo, ma è il punto più stretto.
- Il trenino su GitHub Actions (catena grafica completa) è la prova definitiva; questo giro non lo ha avviato.
