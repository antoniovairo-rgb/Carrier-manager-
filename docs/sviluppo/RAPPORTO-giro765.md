# Giro 765 — applicare la patch del censimento dei salti (PO-946)

Ramo: `sviluppo/giro765-censimento-patch` (da `origin/main` 95b9dd4a1).
Modello: Haiku 5.5, per scelta del PO (risparmio crediti). Lavoro semplice, nessuna modifica al motore.

## Cosa è stato fatto

- Applicata `docs/sviluppo/giro711-censimento691.patch` a `tests/visual/ball-jump-census.mjs`.
- Il file della patch ha intestazioni `--- /tmp/census691.mjs` / `+++ census691-711.mjs`, quindi `git apply` rifiuta il percorso. Applicata con `patch -p0`: l'hunk è passato con contesto esatto e offset di 15 righe (righe 213 → 228 nel file attuale). Nessun fuzz.
- Diff: 7 righe aggiunte, 2 rimosse, solo `tests/visual/ball-jump-census.mjs`.
- `node --check` sul file: sintassi OK.

## Cosa cambia nella classificazione

- Nuovo insieme `continuo711`: oltre agli scrittori già nella lista (`CONTINUI691`), contano come moto a passi il vincitore del contrasto (`vincitore`, conduzione) e i post-arco d'esito (`esito:*`).
- L'arco viene riconosciuto anche quando non è la sorgente principale del fotogramma ma compare nella lista `tutti` (es. `scena+arco`): in quel caso il fotogramma è giudicato col passo dell'arco.
- Invariato: il bit di stacco (`vero-coperto`) e la regola «salto vero» oltre 1,5 × passo + 0,5 u.

## Verifica fatta

- Controllo sintetico della funzione `classe` patchata (node, nessun browser), 5 casi:
  - conduzione del vincitore a 2,2 u → `velocita` ✔
  - post-arco `esito:respinta` a 2,4 u → `velocita` ✔
  - arco nello stesso fotogramma di un altro scrittore, passo dell'arco 2 u/fotogramma → `velocita` ✔
  - salto vero di 25 u su scena senza stacco → `vero-scoperto` ✔
  - salto di 25 u dentro lo stacco → `vero-coperto` ✔
- Il primo tentativo di un caso (arco a 2 u/s) è fallito per un errore del mio test, non della patch: con quel passo un salto di 2 u è davvero oltre soglia. Corretto il caso (arco a 40 u/s) e rifatto. Nessun cambio al codice per questo.
- Il rosso `CPM_NO_G691` (lettura di prima) classifica la conduzione a 2,2 u come `vero-scoperto`, quindi la differenza esiste.

## Cosa NON è stato fatto (e perché)

- **Non ho lanciato il censimento vero** (partite giocate nel browser, 26 scene, da 18 a 30 minuti). Il coordinatore ha chiesto di lasciare le prove pesanti al trenino su GitHub Actions. Il vero «il censimento non conta più i casi» si misura lì, non in questa sessione.
- Non ho toccato `docs/governo`, `GAME_VERSION`, la mappa di `ci-runner.mjs` né `main`.
- Il guardiano non è stato aggiunto: la patch modifica solo la sonda, non il gioco. Nessun nuovo rosso da dichiarare.

## Cosa resta aperto

- Verifica sul censimento reale: serve una corsa di `ball-jump-census` con la patch (trenino / GitHub Actions, o a mano). Atteso: i salti attribuiti a `vincitore` e `esito:*` a passo di scena finiscono in `velocita`, non in `vero-scoperto`.
- Il file di patch in `docs/sviluppo/` ha ancora le intestazioni `/tmp/...`: si può rigenerarlo con i percorsi giusti se serve riapplicarlo altrove.

Voce nuova: nessuna.
