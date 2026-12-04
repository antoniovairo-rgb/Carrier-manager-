# Rapporto giro 574 — PO-756: assist dell'eroe contati male

Ramo `sviluppo/giro574-assist` da main (7.999.246). GAME_VERSION non toccata.

## Il difetto, misurato

Dal giro 563: nel braccio rosso di `gol-eroe-154` (regola del giro 154 spenta, `__CPM_NO_G154`) le partite k6 e k22 davano
«registrato 1 assist ≠ pagella 2». Rifatto sul main attuale, braccio rosso, semi k6, k22, k3 (`SOLO=rosso K=6,22,3 PAR=3`):

| partita | registro del motore `_golLog` (assist dell'eroe) | pagella | risultato registrato |
|---|---|---|---|
| k22 s12 | **2** (18' in scena, 41' in gioco fluido) | **2** | **1** |
| k6 s12 | 0 | 0 | 0 |
| k3 c177 | 2 (in scena) | 2 | 2 |

Oggi k6 non ha più l'assist fluido (le partite sono cambiate dal giro 563); il caso si riproduce su k22.

**Chi sbaglia: il risultato registrato** (`_buildEndResult` → `mStats.assists`, ciò che va in carriera, stampa e procuratore).
Registro del motore e pagella concordano. Causa: la pagella conta l'assist su ogni evento `gol` del motore
(src/14, `Q.assist++`), mentre il live porta in `mStats` solo gli assist delle scene (`handleAction`). Il giro 75 aveva
già fatto il ponte per il GOL dell'eroe in gioco fluido (`_eroe75`), non per l'assist.

## Cosa cambia

- `src/15-live-match.jsx`: la riga di cronaca del gol del motore porta `_ass574` (gol nostro, non di scena, assist
  dell'eroe, marcatore non eroe). Quando quel gol viene accreditato (`team_goal`), `mStats.assists +1` e `rb +3`
  (gli stessi punti dell'assist in scena). Rosso `window.__CPM_NO_G574`. Testimone `__CPM_ASS574` (solo con `__CPM_REC`).
- `CARRIER-MANAGER-AV.html` ricomposto (`build-src` + `check-src`).
- Guardiano nuovo `npm run assist-574` (`tests/visual/assist-574.mjs`), riga nella MAPPA su `src/15`, tra i passi lenti.

## Cosa NON cambia

- Con la regola del giro 154 accesa (il gioco vero) il motore non dà assist fluidi all'eroe (src/14 r.1270): **in partita
  oggi non cambia nessun numero**. La correzione tiene allineati pagella e risultato se quella regola viene spenta o se
  nasce un'altra strada per un assist fluido dell'eroe.
- Il voto registrato non cambia: dal 7.999.20 viene già dalla pagella.
- Niente salvataggio nuovo, nessun campo nuovo, nessuna migration.

## Controlli

| controllo | esito |
|---|---|
| `npm run assist-574` (verde, k22 + k3) | ✅ k22: registro 2 · pagella 2 · registrato 2 · ponte 574 = 1 · k3: 0/0/0 · ~290 s a partita |
| `CPM_NO_G574=1 npm run assist-574` (rosso) | ❌ atteso: «k22: assist registrati 1 ≠ pagella 2» |
| `npm run mappa-unica` | ✅ verde col verde, rosso con la mappa vecchia |
| `node tools/check-src.mjs` | ✅ |
| `node ci-runner.mjs giro assist-574 gol-eroe-154` (+ 17 sentinelle, fra cui save-compat, replay, career-critical, partita-vera, test:logic) | ✅ 19/19 verdi, nessun passo riprovato · gol-eroe-154 2.626 s, assist-574 273 s |

Il guardiano provoca l'assist fluido spegnendo la regola del giro 154 (come il braccio rosso di gol-eroe-154): il gioco
vero non lo produce. Se il campione non contiene assist fluidi dell'eroe il guardiano esce rosso («NON GIUDICATO»).

## Aperto

- In src/14 r.1857 una scena di passaggio/cross con esito `goal` scrive il gol al compagno con assist dell'eroe, mentre il
  live per `key==="goal"` conta un gol all'eroe. Non l'ho visto in nessuna partita misurata (verde di gol-eroe-154 sempre
  allineato): non posso confermare che capiti davvero. Lo segnalo, non l'ho toccato.
