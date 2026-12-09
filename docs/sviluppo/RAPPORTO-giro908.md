# Rapporto giro 908 · PO-526 «Serata: scatto del braccio sinistro del chiamato»

Ramo `sviluppo/giro908-braccio-serata`, base `origin/main` 6bc514d. Giro notturno: nessuna domanda ad Antonio, strada prudente scritta qui.

## 1. Il difetto c'è ancora su main

Sonda `misura-261.mjs C` (saluto al rallentatore, `__CPM_LENTO256` = 0,125, GLB acceso, stesso salvataggio e chiamato del giro 261),
clip «clap twice hand up»: **13,44°** di eccesso sui vicini, avambraccio sinistro, a **0,26 s** del saluto (limite del giro 256: 15°).
Il passo isolato è di 15,5° per l'omero e 17,3° per l'avambraccio, con i vicini a 2-4°.

## 2. Causa misurata

Per esclusione, un pezzo spento alla volta (stessa sonda):

| braccio | scatto massimo |
|---|---|
| main | 13,44° a 0,26 s |
| `__CPM_NO_G146` (regola delle spalle spenta) | 2,30° |
| `__CPM_NO_G146B` (regola del giro 146 com'era) | 2,26° |
| `__CPM_NO_G256` (senza la risoluzione del gomito) | 4,39° |

Poi dentro la catena, fotogramma per fotogramma:

- **La rampa del giro 261 non c'entra**: a 0,26 s il suo peso è già 1 da 0,195 s.
- **Il mixer di three.js non c'entra**: un testimone ha verificato che a ogni fotogramma riscrive tutte le ossa del braccio.
- **La risoluzione del gomito (256) riceve un braccio che è già saltato**: il suo angolo d'ingresso passa da −107,7° a −121,7° in un fotogramma.
- **La regola delle spalle riceve un braccio liscio (1-2° a fotogramma) e restituisce l'avambraccio con un salto di 9,1°.**
  Il salto nasce nel passo (3) della regola, la IK a due ossa che rimette la mano dove l'ha messa la clip. La lunghezza dell'omero vista dalla
  IK passa da **0,2349 a 0,2400** in un fotogramma (+2,2%), e quella dell'avambraccio da 0,2864 a 0,2912. Il bersaglio della mano non si
  muove, quindi il gomito si ripiega di colpo.

Perché la lunghezza salta: i corpi CGTrader hanno ossa con **scala non uniforme** (la corporatura: clavicola 0,0120/0,0120/0,0115 nella serata),
quindi la matrice di mondo di un osso figlio non è "rotazione × scala" ma porta un taglio. `getWorldQuaternion` la scompone e passa le colonne
a `setFromRotationMatrix`, che sceglie fra quattro formule a seconda della diagonale. Su una rotazione vera le quattro formule danno lo stesso
risultato. Su una matrice tagliata no: quando il ramo cambia, il quaternione salta, e la regola riscrive le ossa locali con quel quaternione.
È la stessa famiglia della lezione del giro 256 («un quaternione di mondo letto da un osso con scala non uniforme non è unitario»).

Non posso confermare quale dei dieci `getWorldQuaternion` della regola abbia cambiato ramo in quel fotogramma: non l'ho isolato uno per uno.
La prova è la correzione stessa, con verde e rosso sulla stessa sonda (punto 4).

## 3. Cosa cambia

- `src/12-three-match-view.jsx`: nuova `_qW908(o,out)` (subito sopra `_spalle146`). Legge l'orientamento di mondo dalla **rotazione più
  vicina** alla parte 3x3 della matrice (decomposizione polare: colonne normalizzate, poi tre passi di Newton X=(X+X⁻ᵀ)/2), che è continua.
  Per una rotazione esatta il risultato è identico a prima. Dentro `_spalle146` (regola 146b) i dieci `getWorldQuaternion` passano da lì.
  Rosso `__CPM_NO_G908` = `getWorldQuaternion` come prima.
- `CARRIER-MANAGER-AV.html` ricomposto (`build-src`, `check-src` verde).
- Guardiano nuovo `tests/visual/braccio-908.mjs` (`npm run braccio-908`), con la sua riga nella MAPPA: prima voce della riga `src/12|src/13`.
- `serata-261.mjs`: il suo braccio rosso spegne anche `__CPM_NO_G908`. La correzione migliora anche quel braccio: la sua misura C cadeva solo
  di poco (5,4° contro il limite di 5). Così il rosso resta "la serata com'era". Nessuna soglia è cambiata.

## 4. Cosa NON cambia

- La rampa `_spalleRampa261` non l'ho toccata: entra già in rampa, e lo scatto cadeva dopo la sua fine. Ho fatto la correzione nel punto
  in cui il salto nasce.
- Non ho toccato `_spalle146a` (rosso 146b), la risoluzione del gomito 256, le clip, le soglie, `GAME_VERSION` e `docs/governo`.
- La regola delle spalle vale in tutte le scene, partita compresa: su ossa senza taglio il risultato è lo stesso di prima, su ossa con taglio
  cambia di quanto vale il taglio. spalle-146 è verde in tutte e cinque le sue scene (punto 5). Il resto della riga `src/12` lo lascio al treno.

## 5. Controlli (questa sessione)

| controllo | esito | numeri |
|---|---|---|
| sonda C «clap twice hand up» | verde ×2 | 3,66° · 3,49° (main 13,44°) |
| sonda C «clapping hands up» | verde | 2,55° (giro 261: 3,7-6,0°) |
| sonda C rosso `__CPM_NO_G908` | cade | 10,49° a 0,26 s |
| `braccio-908` (nuovo) | **verde**, il rosso cade | verde 2,80° / 2,52°, prova del metro 29,3° / 29,9° · rosso 13,49° a 0,26 s |
| `spalle-146` | **verde**, i rossi 146 e 146b cadono | spalle/anche dell'eroe 2,34-2,41, coerenza 1,03 |
| `serata-261` | **verde**, il rosso cade su A, B e C | — |
| `serata-261` solo rosso (con `__CPM_NO_G908`) | cade su A, B e C | C: primo fotogramma 6,9° / 8,9°, salti 10,87° |
| `presentazione-225` | **verde**, il rosso si vede | rallentatore 3,01° e 3,67° (giro 261: 10,7-13,6°) |
| `cerimonie-192` | **verde**, ogni rosso si vede | — |
| `test:logic` | verde | 51/51 |
| `mappa-unica` | verde | — |
| `check-src` | verde | — |

Non li ho eseguiti qui: il resto della riga della MAPPA di `src/12` (catena completa) e il gate. Li lascio al trenino su GitHub Actions,
come da consegna. Il cambio tocca solo pose del braccio in scene 3D, ma `_spalle146` gira anche in partita: va guardato l'esito del trenino.

## 6. Cosa resta aperto

- Nel giro 261 lo stesso gradino, più piccolo, c'era anche a 2,62 s con «clapping hands up». Con questa correzione il massimo su tutto il
  saluto è 2,5°, quindi credo sia la stessa causa, ma non ho misurato quel punto da solo.
- `presentazione-225` stampa ancora, nel suo braccio rosso, «scatto del braccio 493 gradi/s»: è il rosso del giro 225 e deve cadere.

Voce nuova: nessuna.
