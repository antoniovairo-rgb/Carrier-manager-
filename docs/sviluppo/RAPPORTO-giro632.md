# Rapporto giro 632 — ball-jump-census vede tutte e 26 le scene (PO-785)

Ramo `sviluppo/giro632-ball-jump-26` da `main` (fb0cbbd, 7.999.257). Decisione PO 05/12, scelta B: «oltre 15 minuti, 26 scene».
Toccati solo `tests/visual/ball-jump-census.mjs` e il commento della sua riga nella MAPPA di `tests/visual/ci-runner.mjs`.
Gioco, `src/`, `GAME_VERSION`, `docs/governo/*`, soglie di altri guardiani: non toccati.

## 1. Da dove si partiva (misura dei giri 446 e 609)
Tetto 900 s, bersaglio 26, pavimento 13 (metà). Copertura misurata: 19, 23 (giro 446), 22 (giro 609). Quattro scene su ventisei
in media non le guardava nessuno, e il controllo era comunque verde.

## 2. Cosa cambia
- Tetto di tempo 900 s → **1800 s**. Il ciclo esce appena le 26 scene sono giocate: il tetto è un massimo, non una durata.
- Pavimento 13 → **26** (il bersaglio intero): sotto 26 scene il controllo esce 2 («copertura insufficiente»).
- La riga finale stampa i secondi usati e il tetto.
- Rosso `CPM_NO_G632=1`: tetto di prima (900 s) con lo stesso pavimento di 26.
- `CPM_BUDGET_MS` e `CPM_SCENES` restano le manopole esplicite.

## 3. Cosa NON cambia
Come si gioca la partita del censimento (GLB acceso, 2x, tasto 0 sui piazzati del giro 446), cosa misura il varco `__CPM_BJ478`,
il criterio «salto scoperto». Il controllo resta un censimento: non esce rosso per i salti, esce rosso se è cieco o non ha coperto.

## 4. Esiti (sessione cloud, 4 CPU, una corsa per braccio, in sequenza)
| Braccio | Copertura | Partite | Tempo | Tasto 0 | Attese 30 s | Salti attribuiti | Scoperti | Esito |
|---|---|---|---|---|---|---|---|---|
| verde (tetto 1800 s) | **26/26** | 5 | **1215 s** | 13 | 20 | 31 (17 scena · 9 consegna · 5 avvicinamento) | **0** | ✅ uscita 0 |
| rosso `CPM_NO_G632=1` (tetto 900 s) | **19/26** | 4 | 905 s | 10 | 15 | 23 | 0 | ❌ uscita 2 (copertura insufficiente) |

Nessun pageerror nel verde. `npm run mappa-unica`: verde (verde col verde, rosso con la mappa vecchia).

## 5. Cosa non ho girato
- `node ci-runner.mjs giro ball-jump-census` (17 sentinelle, ~50 min): il gioco non è toccato, cambia solo il controllo.
- Una sola corsa per braccio: la copertura varia fra corse. Con 1215 s per 26 scene il margine sul tetto è di ~10 minuti;
  su runner più lenti della sessione cloud non posso confermare che basti.

## 6. Aperto
- Voce nuova: aggiornare `docs/governo/DURATE-GUARDIANI.json` con `ball-jump-census` ≈ 1250 s (oggi non c'è, il piano del treno
  lo stima). È governo, lo lascio alla madre.
- Voce nuova: l'elenco «salti (>=6u in un fotogramma)» letto dall'anello conta 26 voci in-scena da 8 a 24 u in 83-403 ms: sono
  campioni dell'anello, che può essere velocità × intervallo (trappola del 7.360); non ho verificato se coincidono coi 31 del varco. Non giudicato qui, era così anche prima.
