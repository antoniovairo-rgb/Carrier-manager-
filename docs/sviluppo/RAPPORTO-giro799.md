# Giro 799 (PO-1044) — il rosso del quick-gate sul rigore

**Esito: la colpa è del controllo, non del gioco. Riparato.**

## Misura
- Quick-gate su main (7.999.276), riprodotto: 27 check verdi, `data-coherence` rosso con 10 issue, tutte `computeArc ha lanciato: _CPM_TEST is not defined` su gi5 (3 varianti) e gi58 («RIGORE!», rigore).
- Non è il campione ridotto: `data-coherence` è lo stesso file (`checks/data-coherence.mjs` → `tests/situations-3d-validation.js`) nel quick-gate e nel gate completo. Quindi **anche il gate completo è rosso su questo check** sullo stesso main: non cambia solo il quick-gate. Non ho girato il gate completo intero (prove pesanti al trenino); ho rilanciato il check isolato.

## Causa
Il giro 738 (PO-886) ha messo nel ramo rigore del blocco-arco il gancio del banco `__CPM_RZ738`, condizionato a `_CPM_TEST`. Il gioco definisce `_CPM_TEST` in cima al sorgente; il sandbox della suite analitica (`computeArc`, estratto dal sorgente) no → ReferenceError. Il gioco è corretto.

## Cosa cambia
`tests/situations-3d-validation.js`: nello scope del sandbox `var _CPM_TEST=false,_SIT_TEST=false;` (banco spento: il modello valuta il percorso di gioco vero con `_rz`). Interruttore rosso `CPM_NO_G799=1` toglie la definizione.
Misurato col check isolato: rosso (`CPM_NO_G799=1`) 10 issue → verde 0 issue.

## Cosa NON cambia
`src/`, `CARRIER-MANAGER-AV.html`, GAME_VERSION, soglie, docs/governo. Nessun nuovo script npm: il guardiano è `data-coherence` stesso (gate e quick-gate), col braccio rosso sopra, quindi nessuna riga nuova nella MAPPA.

## Resta aperto
- Voce nuova: i check che estraggono blocchi dal sorgente dovrebbero fallire a priori se il blocco legge un identificatore non definito nel sandbox (oggi lo scopre solo a runtime, già due volte: 7.554 `gestoDi`, 7.999 `_CPM_TEST`). Un controllo sugli identificatori liberi dell'arcBlock lo chiuderebbe.
- Non posso confermare quando sia diventato rosso il gate completo in CI: non ho letto gli esiti dei treni.
