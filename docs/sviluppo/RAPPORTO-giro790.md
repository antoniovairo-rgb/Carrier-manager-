# Giro 790 (PO-1036) — audio-161 arriva in fondo

Ramo: `sviluppo/giro790-audio161-riga136`, da `sviluppo/giro788-audio161-brano`.
Modello: Haiku 5.5 (lavoro di script, nessuna modifica a src/).

## Causa misurata
Riga 136 di `tests/visual/audio-161.mjs`, la composizione di `seqInfo` (controllo 9).
Quando la sequenza rossa è più corta della verde nel punto della prima differenza,
`JSON.stringify(rossoP.seq[div])` vale `undefined`, e `.slice(0, 120)` lancia
`TypeError: Cannot read properties of undefined (reading 'slice')`. Riprodotto con un
frammento Node isolato (`seq[5]` su array di 2 elementi). Il guardiano moriva prima di
stampare i passi, quindi nessun esito arrivava in fondo.

## Cosa cambia
Solo `tests/visual/audio-161.mjs`, riga 136: `String(JSON.stringify(...))` attorno ai due
valori. `String(undefined)` è la stringa `"undefined"`, quindi la riga non lancia più e il
controllo 9 riporta la differenza invece di morire.

## Cosa NON cambia
- nessuna modifica a `src/` né a `CARRIER-MANAGER-AV.html`;
- nessuna soglia abbassata; la logica di `uguale`, `rossoCade` e del verdetto è invariata;
- `GAME_VERSION`, `main`, `docs/governo`, `ROSSI-DICHIARATI` non toccati.

## Esiti (guardiano intero, `npm run audio-161`, 6 min 53 s, exit 0)
- A. statico: 3/3 ✓
- Braccio VERDE: 4 ✓ · 5 ✓ · 6 ✓ · 7 ✓ · 8 ✓ (1 gol subito, 1 emissione) · 9 ✓ (262 voci vs 262, risultato 2-1 identico) · errori di pagina ✓ → **PASSA**
- Braccio ROSSO (`__CPM_NO_G161`): 4 ✗ · 5 ✗ · 6 ✗ · 7 ✗ · 8 ✗ · 9 ✓ (la sequenza resta identica, come deve) → **CADE su 4-8**, come atteso.

## Controllo 7 del giro 788
Verde: `home→home`, `carriera→null`, `premiazioni→cer:premiazioni`, `finestagione→cer:finestagione`,
`presentazione→cer:presentazione`, uscite a `null`: **✓**. Rosso: nessuna musica di cerimonia
(`premiazioni:0`, `cerimonia:0`): **✗**, come deve. Il controllo 7 con il brano della home
del giro 788 è quindi verde sul braccio buono e rosso su quello spento.

## Cosa resta aperto
- Il `TypeError` era un difetto del solo guardiano, non del gioco: il gioco non è toccato.
- Il guardiano impiega circa 7 minuti in locale; per i giri lunghi conviene la catena su GitHub Actions.
