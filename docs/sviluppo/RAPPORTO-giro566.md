# Rapporto giro 566 — il rosso di `testa-tempismo` torna a bocciare

Ramo `sviluppo/giro566-testa-tempismo-rosso`, da `main` (afd8476, 7.999.244) con dentro il ramo del giro 558
(`sviluppo/giro558-rossi-treno`, unito senza conflitti: la sua correzione della sonda — incontro cercato solo nei
fotogrammi col gesto `header` — è il punto di partenza). Toccato **solo** `tests/visual/testa-tempismo-test.mjs`.
Niente `src/`, niente `GAME_VERSION`, niente `docs/governo`.

## 1. Cosa spengono oggi i due interruttori (misurato su main)

`CPM_RED=1` accende `__CPM_NO_TESTA33` e `__CPM_NO_TUFFO109` (src/12, blocco del pre-stacco, r. ~9472-9500):
spengono lo **stacco anticipato** dell'eroe nell'ultimo tratto del cross. Il difetto che riportano c'è ancora, ma ha
cambiato forma. Testimone `__CPM_TESTA33`, scena gi55, banco (dump fotogramma per fotogramma):

| | 1,62 s | 1,66 s | 1,71 s | 1,72 s |
|---|---|---|---|---|
| **rosso** quota testa / distanza pallone | 1,53 / 0,61 u | 1,53 / 0,44 u | 1,53 / 0,43 u, gesto montato u=0,05 | **1,81** / 0,23 u, u=0,59 |
| **verde** quota testa / distanza pallone | 1,91 / 0,43 u | 1,95 / 0,28 u | 1,97 / 0,23 u | — |

Col rosso l'eroe è **a terra mentre il pallone arriva alla testa** (0-2% del salto a 1 u dal contatto, su 6 scene
su 6), poi la clip di testa si monta già a metà (u da 0,05 a 0,59 in un fotogramma) e lo porta su di 0,28 u **in un
solo fotogramma** (17-19 u/s contro 2,4-2,8 del verde). Quel salto in un fotogramma rimette il picco sul contatto:
per questo lo scarto picco-incontro resta 0 e il controllo storico passava. Il «+0,5 s» promesso dal commento
apparteneva al 7.999.33; dai giri 342/426 la clip si monta sul contatto e quel ritardo non esiste più.

## 2. Cosa cambia

Nuovo controllo nella sonda: **lo stacco comincia prima che arrivi il pallone**. Per ogni scena si misura
`anticipoStacco` = istante dell'incontro − istante in cui la testa ha superato il 20% del salto (risalendo dal picco
lungo i fotogrammi contigui). Soglia **0,10 s**, a metà fra il rosso (massimo 0,05) e il verde (minimo 0,15).
È un controllo in più: le tre soglie esistenti (scarto 0,15 s · pallone a 0,4 u · salto 1,0 u) sono intatte.

Rosso del rimedio: `CPM_NO_G566=1` spegne il controllo nuovo (sonda com'era).

## 3. Esiti (banco, 7 scene per giro, ~6m45s a giro)

| braccio | esito | anticipo dello stacco (s) |
|---|---|---|
| verde, sonda di main+558 (prima della modifica) | **rosso**: gi171 az.1 scarto 0,16 s | — |
| verde 1 | **PASS** | 0,26 · 0,25 · 0,28 · 0,24 · 0,29 · 0,17 · 0,23 |
| verde 2 | **PASS** | 0,25 · 0,28 · 0,28 · 0,23 · 0,26 · 0,17 · 0,19 |
| `CPM_RED=1` giro 1 | **FALLITO** (8 NO: 7 stacchi + gi171 pallone a 0,437 u) | 0,05 · 0 · 0 · 0 · 0 · −0,02 · 0 |
| `CPM_RED=1` giro 2 | **FALLITO** (7 NO, tutti stacchi) | 0,03 · 0 · 0 · 0 · 0 · −0,01 · 0 |
| `CPM_RED=1 CPM_NO_G566=1` (rosso del rimedio) | FALLITO solo per gi171 pallone a 0,445 u; **tutte le 7 scene passano il tempismo** | 0,04 · 0 · 0 · 0,03 · 0 · −0,01 · 0 |
| `CPM_RED=1`, sonda di main+558 (misura iniziale) | FALLITO solo per gi171 pallone a 0,401 u; tempismo PASS (scarto −0,03…+0,02) | — |

Nota: il giro 558 aveva visto il rosso **PASS** pieno; qui in tre giri su tre il rosso inciampa sul margine di
gi171 (pallone a 0,40-0,45 u contro 0,4), cioè per caso e non sul tempismo. Col controllo nuovo boccia su 7 scene su 7.

`npm run mappa-unica`: verde (non ho aggiunto guardiani né toccato `ci-runner.mjs`; `testa-tempismo` ha già la sua riga).
Catena completa non girata: cambia solo il giudizio di una sonda.

## 4. Cosa NON cambia

Il gioco. Le soglie esistenti. La definizione dell'incontro del giro 558.

## 5. Cosa resta aperto

- **Il verde è intermittente su gi171 azione 1** (lo stesso rosso del runner): al primo giro su main+558 scarto 0,16 s.
  Dump: il pallone arriva alla testa a 1,56 s (0,18 u) con l'eroe ancora in salita, poi **resta sulla testa 0,16 s**
  (0,18-0,30 u) fino a quando parte l'arco a 1,73 s, che è anche il picco. L'incontro scelto dal minimo della distanza
  cade su uno dei fotogrammi quasi uguali, a volte il primo: è il beat «control» dopo il cross che sui colpi di testa da
  in piedi il giro 426 ha lasciato com'era. È un difetto vero del gioco (pallone fermo sulla testa), non della sonda:
  non l'ho mascherato cambiando la definizione dell'incontro. Va un giro sul motore (src/12), fuori da questo mandato.
- Le soglie del controllo nuovo vengono da 4 giri sul banco; sul runner non posso confermarle finché non gira il treno.
