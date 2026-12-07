# Rapporto giro 695 (PO-832) — togliere il «ripiego 338»

Ramo `sviluppo/giro695-via-ripiego-338`, da main 5b8061b8. Nessun file di gioco toccato, nessun GAME_VERSION, nessun docs/governo.

## Causa misurata
- Il vecchio ramo di appoggio non esiste più: `git ls-remote origin 'refs/heads/poc/*'` restituisce zero righe (06/12, 06:10 UTC).
- Il ripiego (decisione PO 23/11, giro 338) leggeva un file di governo dal vecchio ramo quando main non lo aveva. A ramo cancellato
  faceva solo un `fetch` destinato a fallire a ogni `decidi`. CLAUDE.md prescriveva di toglierlo dopo la cancellazione.

## Cosa cambia
- `tools/rilascio-vagone-312.mjs`: tolti `refAppoggio338`, `leggiConRipiego338` (esportata), `refRip`, `noteRip` e la nota in testa.
  `daGoverno` ora legge solo dalla base (`jsonDa(cwd, ref, file)`). Comportamento identico a quello che c'era a ramo cancellato:
  file assente su main = valore assente. 27 righe in meno, 5 in più (commenti marcati «695»).
- `CLAUDE.md`: tolta la frase sull'«unica eccezione dichiarata» del ripiego, al suo posto un rinvio al giro 695.
- `tests/visual/rilascio-312.mjs`: la prova pura del ripiego diventa «leggiConRipiego338 non esiste più».
- `tests/visual/via-poc-338.mjs`: i due controlli che PRETENDEVANO il ripiego ora pretendono che non ci sia (nessun
  `refAppoggio338`/`leggiConRipiego338`/`noteRip`, governo letto solo dalla base). Nuovo rosso `CPM_NO_G695=1`: file letti da 5b8061b8.

## Cosa NON cambia
- Il braccio rosso `CPM_NO_G338=1` (percorso di prima con tre rami) resta: è ciò che fa uscire rossi rilascio-312 e trenino-317
  sul remoto finto. Il rapporto del giro 338 (punto 6) proponeva di togliere anche quello: non l'ho fatto, il compito era il solo
  ripiego e senza quel rosso due guardiani perderebbero il braccio rosso.
- Workflow, piano del treno, runner, MAPPA: nessuna modifica.

## Controlli
| Controllo | Verde | Rosso |
|---|---|---|
| `via-poc-338` | VERDE, 0 falliti (0 riferimenti non dichiarati, 11 dichiarati «338») | `CPM_NO_G695=1`: ROSSO 2 (i due nuovi) · `CPM_NO_G338=1`: ROSSO 8 |
| `rilascio-312` | VERDE (exit 0) | `CPM_NO_G312=1`: ROSSO 4 · `CPM_NO_G338=1`: ROSSO 1 · tool di main + test nuovo: ROSSO 1 (il controllo 695) |
| `trenino-317` | ROSSO 1, **identico su main senza le mie modifiche** (vedi sotto) | `CPM_NO_G317=1`: ROSSO 12 · `CPM_NO_G338=1`: ROSSO 2 (percorso D interrotto) |
| `mappa-unica` | VERDE | — |

### Il rosso di trenino-317 è preesistente
Su un clone completo (`git fetch --unshallow`) il controllo «D scelta» fallisce sia col mio ramo sia con main intatto (stash):
la scelta trova come base dell'ultimo rilascio il commit «7.999.265 — …» (01502051), non la punta di main (5b8061b8 «Treno grande:
rilasci BLOCCATI»), quindi nei toccati entra anche `docs/governo/BLOCCO-RILASCI.json` e il confronto esatto
`CARRIER-MANAGER-AV.html,src/16-…` fallisce. Succede ogni volta che la punta di main non è il commit di rilascio. Sul clone
shallow invece fallisce un altro controllo (db4da95 non raggiungibile). Non dipende dal ripiego.

Voce nuova: trenino-317, controllo «D scelta» rosso su main quando la punta di main non è il commit del rilascio (lo scenario finto
prende la base da ULTIMO-RILASCIO.json sul repository vero invece che dal remoto finto).

## Cosa resta aperto
- Il rosso preesistente di trenino-317 qui sopra.
- Se vuoi, un giro successivo può togliere anche il rosso 338 dando a rilascio-312 e trenino-317 un altro braccio rosso.
