# Rapporto del giro 745 — misura-229 stabile fra due sessioni (PO-896)

Base: `main` a `bb57546` (7.999.269). Ramo: `sviluppo/giro745-misura229-stabile`. `GAME_VERSION` invariata, `docs/governo` non toccato.

Voce PO-896 (dal giro 689): «misura-229 confronta lo stato salvato di due sessioni e trova 6-12 differenze anche su main (sorteggi
non seminati: giornalista dell'intervista, indiscrezione di mercato, fatica): serve un seme comune o l'esclusione dei campi sorteggiati».

## 1. Misura su main (il difetto c'è)

`CPM_M229_CONTROLLO=1 node misura-229.mjs cup` (due partite INTERE, stesso salvataggio, stesso pilota): tre corse, partita sempre
identica (libro mastro 279 = 279, prima differenza −1, 0-3, schermata finale uguale), stato salvato:

| corsa | differenze | campi |
|---|---|---|
| 1 | 0 | — |
| 2 | 6 | `fatigue` 24/21 · `scelte201.m.intervista.paper.*` e `journalistId` (Zona Mista / Sofia Esposito) |
| 3 | 12 | `fatigue` 23/19 · `transferSaga` + `log.0..4` («Radio mercato: FC Croydon…» solo in una) · giornalista (Esposito / Ricci) |

## 2. Causa

Tre sorteggi del dopo-partita in `src/18`:

- **fatica**: `rng(6,12)` in `onMatchEnd`. Sul banco `rng` usa il flusso di prova seminato (`_cpmTestRand`, src/05), ma il flusso è
  CONDIVISO e i fotogrammi della partita lo consumano in quantità diversa fra due sessioni: al fischio finale il flusso è in un punto
  diverso. La partita non se ne accorge (gli highlight riseminano da sé), il dopo-partita sì.
- **giornalista dell'intervista**: `Math.random()<0.55` nudo (poi `pick`).
- **indiscrezione di mercato**: `Math.random()<offerProb` nudo, nei due punti dell'offerta spontanea.

## 3. Cosa cambia

- `src/05`: `_semina745On()` e `_rnd745()`. Vero SOLO con `?cpmtest=1` (flusso di prova esistente) E `window.__CPM_SEMINA745` acceso
  dalla sonda, e non `__CPM_NO_G745`. Altrimenti `_rnd745` è `Math.random`.
- `src/18`, in testa a `onMatchEnd`: se acceso, il flusso si risemina con `hashStr("745|stagione|settimana|avversario|contesto")`
  (testimone `__CPM_SEMINA745N`). Giornalista e due offerte spontanee usano `_rnd745()`; la fatica usa già `rng`, ora riseminato.
- `misura-229.mjs`: accende il seme di default (`CPM_M229_SEMINA=0` lo spegne, `CPM_M229_ROSSO=1` accende il rosso del gioco),
  stampa il testimone, e `CPM_M229_PERTURBA=<n>` risemina il flusso nella SECONDA sessione a partita finita (prima del dopo-partita)
  per simulare i fotogrammi in più.
- Guardiano nuovo `npm run sessioni-745` (riga `src/18|src/10` della MAPPA, fra i LENTI, ~6 min, due bracci in parallelo).

## 4. Cosa NON cambia

- Produzione e sito: `_cpmTestRand` è null fuori dal banco, quindi `_rnd745()` è `Math.random()` e il seme non parte mai. Il gioco
  vero non cambia di un sorteggio.
- Sul banco senza `__CPM_SEMINA745` (tutti gli altri guardiani): stesso comportamento di prima (scelta voluta, per non spostare i
  sorteggi del dopo-partita sotto altri guardiani).
- Gli altri `Math.random` del dopo-partita e della settimana (62 in src/18) non sono toccati: su questa partita di coppa non
  compaiono fra le differenze misurate. Una competizione diversa potrebbe farne uscire altri: non posso confermarlo senza misura.

## 5. Esiti

| controllo | esito |
|---|---|
| misura-229 cup, controllo, dopo la correzione | 3 corse su 3: **0 differenze**, seme applicato 1,1 |
| `sessioni-745` braccio verde (seconda sessione perturbata) | 0 differenze, libro mastro identico, seme 1,1 |
| `sessioni-745` braccio rosso (`__CPM_NO_G745`) | **12 differenze** (fatica 23/20, indiscrezione «FC Fatih» in una sola) — morde |
| `mappa-unica` | verde |
| build-src + check-src | ricomposto, coerente |
| `node ci-runner.mjs giro sessioni-745` (guardiano + 17 sentinelle) | **18/18 verdi** |

## 6. Catena

`node ci-runner.mjs giro sessioni-745` su 7.999.269 (ramo): **18/18 verdi** — mappa-unica, test:logic, save-compat, replay,
migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, sessioni-745 (361 s),
career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97.
⚠️ `career-critical` **instabile**: rosso alla prima prova come «non giudicato (attese-543): 1 lettura del salvataggio senza evento —
scelta d'evento applicata: tetto 15000 ms scaduto», verde alla seconda. Parte di `double-tap`/attese, non toccata da questo giro;
non posso dire se sia nuova (log `out/ci-rossi/career-critical-2026-12-08T03-02-37-873Z.log`, non committato).

Non girata qui la mappa intera (la gira il treno).

## 7. Cosa resta aperto

- Il caso «intera contro solo salienti» (lo scopo originale di misura-229) ora è giudicabile: non l'ho rigirato in questo giro.
- Il braccio rosso dipende in parte da `Math.random` (giornalista, indiscrezione): la fatica perturbata lo rende rosso in pratica
  sempre (rng(6,12) uguale con probabilità ~1/7), ma non per costruzione.

Voce nuova: `career-critical` instabile sul controllo attese-543 «scelta d'evento applicata: tetto 15000 ms scaduto» (rosso alla prima prova, verde alla seconda, giro 745).
