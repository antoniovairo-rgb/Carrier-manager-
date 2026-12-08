# Giro 785 · PO-992 — tocco-213 misura il pad con due mosse

**Causa:** la sonda `misura-213.mjs` (gruppo «partita») misurava il pad alla PRIMA scena `hl_move` in cui compariva, anche con una sola mossa: il primo tocco consuma l'ultima mossa, il pad si smonta e la luce del tocco vero non si misura.

**Correzione (solo sonda/guardiano, nessun file di gioco, nessun bump):**
- `tests/visual/misura-213.mjs`: il pad si misura solo quando `window.__CPM_MOVES >= 2` (gancio già esistente sotto `?cpmtest=1`); le scene a una mossa scorrono; la riga porta `mosse`.
- `tests/visual/tocco-213.mjs`: nuova regola R6: la riga «pad (freccia)» senza almeno 2 mosse = non giudicato = rosso.

**Verifica:** `node --check` verde sui due file. Prova completa NON girata in sessione (nessun node_modules, prove pesanti al trenino GitHub Actions): da giudicare `npm run tocco-213` e `pad-743` sul trenino.

Voce nuova: nessuna.

## Seguito (treno: pad-743 rosso non boccia più)
Causa: con due mosse il tocco vero arriva sul pad anche col rosso (la prova d'area ne consuma una sola), quindi il vecchio giudizio «giu 0» non vedeva più il difetto.
Correzione: `lib/tocco-213.mjs` registra se il pointerdown finto RISALE al documento (cioè a React): `areaSint.risale`. `pad-743` giudica: verde = ≥2 mosse + `risale false` + giu ≥1 + riscontro; rosso (`CPM_NO_G743`) = `risale true`.
Misurato in sessione: `pad-743` verde (mosse 2, risale false, giu 1) e rosso bocciato come deve (risale true) → «✓ pad-743 VERDE». tocco-213 intero non rigirato qui (trenino).
