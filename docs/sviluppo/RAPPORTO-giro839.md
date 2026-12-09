# Rapporto giro 839 (PO-644): gol della partita vissuta su 40 gare

**Esito: la media resta sotto 2,6 → ci si ferma qui. L'estensione del fattore 1,25 è un giro a parte.**

Misura: GitHub Actions, workflow `misura-gol-839.yml` (run 48173061981, ramo sviluppo/giro839-gol-vissuta-40, tutti gli otto pezzi verdi),
8 pezzi × 5 partite vere con `partita-vera-guardian.mjs` (autoplay seedato, partita giocata fino a `ended`, punteggio letto da `__CPM_SCORE`).

| | partite | gol | media a partita |
|---|---|---|---|
| tutte le righe | 40 | 91 | **2,275** |
| senza i duplicati (vedi sotto) | 35 | 82 | **2,34** |

Casa 80 · ospite 11 (il gol dell'eroe e della sua squadra sono quasi tutti «casa»).
Riferimento del giro 347: simulazione rapida 2,80, vissuta ~2,4 → la vissuta resta 0,3-0,5 gol sotto la rapida e sotto la soglia 2,6.

Limiti dichiarati:
- I pezzi 2 e 3 hanno prodotto gli stessi cinque punteggi (1-1,2-0,1-0,2-0,1-1): i semi `7300+g*911+SEED0` non bastano a distinguerli
  (probabile dipendenza da altro seme, es. nome/avversario). Le partite davvero distinte sono quindi 35; non ho indagato la causa.
- Campione piccolo: errore standard della media ~0,2 gol (sd per partita ~1,2 / radice di 35). Il «sotto 2,6» regge, un valore preciso no.
- Il guardiano non giudica qui (`continue-on-error`): conta solo la riga `G839`.

Cosa resta nel repo: la riga `G839` e il seme `CPM_PV_SEED0` (default 0, nessun effetto sul guardiano) in `tests/visual/partita-vera-guardian.mjs`, più il workflow di misura.
Il workflow parte solo dal push del ramo del giro o a mano (a mano richiede il file su main). Nessun cambio al gioco, nessun bump di versione.

Voce nuova: PO-644 misurata (2,28-2,34 < 2,6); giro dedicato per estendere il fattore 1,25 alla partita vissuta; indagare perché due semi diversi danno la stessa serie di partite.
