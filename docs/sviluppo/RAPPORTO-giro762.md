# Rapporto giro 762 — PO-959 + PO-1002: double-tap «non giudicato (attese-543)» dentro career-critical

Ramo `sviluppo/giro762-attese-543`, base main 7.999.272 (95b9dd4a). Nessun file di gioco (`src/`, HTML) toccato: GAME_VERSION invariato.

## 1. Il difetto c'era ancora? Sì, ed è della sonda, non del gioco

Sonda `tests/visual/misura-762.mjs`: ripete la sezione 4 di `double-tap-test.mjs` (scelta d'evento) e stampa per ogni apertura il
bottone cliccato, l'esito dell'attesa, i bottoni del modale e il contatore test-only `__CPM_TAP449.evt` (applicazioni reali).

Prima misura, 6 aperture sulla base main, codice della sonda **invariato**: 5 giudicate in ~1,34 s, **1 non giudicata**:

```
⚠️ non giudicato: scelta d'evento applicata: tetto 15000 ms scaduto (allineato true · scritture 1 > 1? · fermo 44374 ms …)
{"info":"✅ Capito", "ok":false, "ms":15034, "tap":{"evt":0}}
```

## 2. Causa misurata

«Vivi la Settimana» apre un modale **estratto a caso**: impulso, momento di spogliatoio oppure il **riepilogo della settimana**
(`src/18`, bottone `L.understood` = «✅ Capito», che fa solo `setWeekLiveModal(null)`: gli effetti della settimana erano già salvati).
La sonda clicca il primo bottone del modale e poi aspetta **una scrittura del salvataggio dopo la scelta** (`dopo: n4`). Sul
riepilogo il giocatore non cambia, quindi il gioco **giustamente non salva**: l'attesa aspetta un evento che per costruzione non
arriva e il tetto di 15 s scade. Il salvataggio era già allineato (`allineato true`, fermo da 44 s): il gioco non era lento.

Secondo caso, stessa radice, misurato su 16 aperture: **bottone non trovato** entro i 12 s (`info null`, nessun clic) → nessuna
scrittura → stesso tetto scaduto.

`eventoConImpulso` scarta già quei tentativi e riprova (cerca `evt > 0`), quindi il **verdetto** della sezione 4 non cambiava; ma il
«non giudicato» restava registrato in `NON_GIUDICATI_543` e all'uscita forzava il codice 1 di tutto career-critical.

Perché «2 volte su 3 sul banco» e «verde sui cloni corti»: dipende da quante aperture estraggono il riepilogo prima di un impulso
(qui 1 su 6, poi 0 su 16 + 1 bottone non trovato). **Non posso confermare** che il carico aumenti la frequenza del riepilogo; il
bottone non trovato entro 12 s è invece plausibilmente più frequente sotto carico (misurato 1 volta su 16, da solo).

## 3. Cosa cambia

- `tests/visual/scelta-762.mjs` (nuovo): `attendiDopoScelta762(page, n4, info)`. Se la scelta è stata **applicata**
  (`__CPM_TAP449.evt > 0`, scritto in modo sincrono da `handleImpulseChoice`) si aspetta la scrittura dopo la scelta, **come prima,
  tetto 15 s invariato**. Se non è stata applicata (riepilogo o nessun bottone: tentativo che verrà scartato) si aspetta solo il
  salvataggio allineato e fermo, senza pretendere una scrittura nuova. Rosso `CPM_NO_G762=1` = l'attesa di prima.
- `double-tap-test.mjs`: una riga, l'attesa dopo il clic passa da lì.
- Guardiano `npm run doppio-762` (`doppio-762-test.mjs`), riga nuova nella MAPPA di `ci-runner.mjs` (con `double-tap`).
- Sonda `misura-762.mjs` (neutra, nessuno script npm la nomina).

## 4. Cosa NON cambia

Tetto (15 s) e quiete (700 ms) di `lib/attese-543.mjs`, nessuna soglia di nessun guardiano; l'invariante della sezione 4 (1
applicazione col lock, 2 senza) e il conteggio delle applicazioni; il gioco.

## 5. Esiti

| controllo | esito |
|---|---|
| `doppio-762` verde | exit 0 · A (nessuna scelta applicata) giudicata in 2 ms · B impulso applicato, scrittura dopo la scelta giudicata in 1343 ms |
| `doppio-762` rosso `CPM_NO_G762=1` | exit 1 · A «tetto 15000 ms scaduto (… scritture 1 > 1? …)» = il messaggio del banco |
| `misura-762` N=16 dopo la riparazione | 16/16 giudicate (15 in ~1,34 s, 1 bottone non trovato in 2 ms) |
| `double-tap` da solo | 4/4 verde, 0 non giudicati |
| `double-tap` ×3 + `doppio-762` in parallelo | 4/4 verde, 0 non giudicati |
| `career-critical` intero | verde, 6 min, 0 non giudicati |
| `attese-543` (statico) | verde; rosso `CPM_NO_G543=1` exit 1 |
| `mappa-unica` | verde (verde col verde, rosso con la mappa vecchia) |
| `test:logic` | 51/51 |

Braccio C del guardiano (riepilogo «Capito» estratto davvero) è **osservato, non provocato**: nelle corse del guardiano non è
uscito; il caso è coperto dal braccio A, che riproduce lo stesso meccanismo (nessuna applicazione, nessuna scrittura).

Non girati: catena completa/mappa intera (la gira il treno); nessun file del gioco toccato.

## 6. Cosa resta aperto

- Il log del giro 745 (`out/ci-rossi/career-critical-2026-12-08T03-02-37-873Z.log`) non è committato: non posso confermare che quel
  rosso fosse il riepilogo e non il bottone non trovato; entrambi sono coperti.
