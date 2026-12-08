# Rapporto giro 755 · PO-925 — respiro-534: la lentezza della macchina col minimo delle prove

Antonio, in breve: il riferimento che respiro-534 usa per «fare il telefono» ballava del 30% fra un lancio e l'altro sullo stesso banco.
Ora si misura col minimo di 10 prove e balla del 3-7% anche con la macchina disturbata. Le soglie di respiro-534 non cambiano.

## Causa misurata
`lib/macchina-690.mjs` misurava un lavoro fisso di JavaScript come **mediana di 5 prove** contro il riferimento del banco (25 ms).
Sonda nuova `sonda-755.mjs` (lanci separati del browser, prove grezze):
- banco, metodo 690, 8 lanci: **22,8–30,2 ms** (escursione 32,5%) — confermata la voce del giro 690 (23-30);
- il disturbo (altri processi, GC, frequenza della CPU) può solo **allungare** una prova: il minimo è la stima senza disturbo.

## Cosa cambia
- `lib/macchina-690.mjs`: 2 prove di riscaldamento + **10 misurate**, si usa il **minimo**; nuovo riferimento `RIF_MS = 22,4`
  (mediana dei minimi su 10 lanci del banco quieto: 22,0–22,6). Restituisce anche mediana, prove grezze e metodo.
  `CPM_NO_G755=1` = metodo di prima (mediana delle prime 5 contro 25, `RIF_MS_690`).
- `respiro-534.mjs`: solo la riga «macchina:» stampa metodo e prove grezze (serve a leggere il runner).
- Guardiano nuovo `npm run macchina-755` (+ `lib/disturbo-755.js`): 8 processi di disturbo a scatti (0-120 ms di calcolo, 0-80 di pausa),
  6 lanci per braccio, giudica l'escursione max/min. Verde (minimo) ≤ 10% · rosso (`CPM_NO_G755`) ≥ 12%. I processi si fermano per pid.
- MAPPA di `ci-runner.mjs`: riga per i file del 755; la riga di `lib/macchina-690.mjs` gioca anche `macchina-755`.

## Cosa NON cambia
Soglie di respiro-534 (`respiro-534-soglie.json`), il ×4 del «telefono», `cpuPerTelefono`, il caso «macchina più lenta del telefono» (= non giudicato).
Nessun file di gioco, niente GAME_VERSION, niente docs/governo.

## Esiti
| controllo | esito |
|---|---|
| sonda, banco quieto, minimo, 10 lanci | 22,0–22,6 ms (2,7%) |
| sonda, disturbo leggero (4 processi 0-40 ms) | minimo 3,1% · mediana di 5 da 3,6% a 23,2%: non separava, scartato |
| macchina-755 (disturbo forte), 3 corse | verde 7,0% · 7,2% · 5,9% — rosso 19,9%* · 29,5% · 74,2% → 2/2 ogni volta (*sonda a mano) |
| respiro-534 col nuovo riferimento | ✓ 2/2: macchina 22 ms contro 22,4 (×0,98) → CPU ×4,08; verde catena 172 ms (≤ 450), rosso 1599 ms (≥ 400) |
| mappa-unica | ✓ verde col verde, rosso con la mappa vecchia |

Catena: ho toccato solo strumenti di misura (tests/visual), nessun file di gioco; non ho girato la catena completa.

## Aperto
- Sul banco quieto il fattore passa da ~0,91 (mediana contro 25) a ~1,0 (minimo contro 22,4): sul banco la CPU torna ×4 come voleva il giro 690.
  Non posso confermare quanto cambi sul runner di GitHub: lo dirà la prima riga «macchina: …» del treno (ora con le prove grezze).
- Il rosso di macchina-755 dipende da un disturbo vero del sistema operativo: su una macchina molto più carica potrebbe uscire diverso.
  Ho tenuto la soglia rossa a 12% contro 19,9-74,2% misurati.
