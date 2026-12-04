# Rapporto giro 534 · PO-734 — la pre-cottura delle teste non blocca il prepartita

Ramo `sviluppo/giro534-precottura-teste` da main 7.999.232 (256668e). Toccati: `src/16-scene-3d-cerimonie.jsx` (+ HTML ricomposto),
`tests/visual/` (sonda `misura-534.mjs`, guardiano `respiro-534.mjs` + soglie, `package.json`, riga della MAPPA in `ci-runner.mjs`).
Non toccati: GAME_VERSION, main, docs/governo, ROSSI-DICHIARATI, cottura/lettura/trame delle teste (firma del disco 502 invariata).

## Misura del difetto (prima di correggere)

**Runner** (log dei treni scaricati, riga P di teste-502, battito max nelle schermate d'attesa):

| corsa | braccio verde (pre-cottura) | braccio rosso (senza pre-cottura) |
|---|---|---|
| 46856538154 (02/12) | 574 ms ❌ | non girato (verde rosso) |
| 46928740000 (02/12) | 740 ms ❌ | non girato |
| 46963534908 (02/12) | 583 ms ❌ | non girato |
| 47240862075 (04/12, notte) | 174 ms ✅ | **0 ms** (nessun buco > 40 ms) |

Sul runner il buco viene dalle teste (senza teste: 0 ms) e varia molto fra una corsa e l'altra (174-740 ms).

**Banco** (`misura-534.mjs`: partita vera, save-190, notte, corpi accesi, disco acceso, 20 s fra scheda e formazioni; profilo della CPU
nelle schermate d'attesa + ogni compito delle teste cronometrato in `_MC496`):
- CPU x1: battito max 78-125 ms (non riprodotti i 574-740 del runner: **la causa precisa del picco sul runner non posso confermarla**).
- CPU x4 (telefono lento): battito 242-355 ms in ENTRAMBI i bracci — anche a teste spente (`__CPM_NO_PRE502`) 325 ms: a x4 il buco piu'
  lungo e' il disegno del cambio di schermata (scheda 276-325 ms, formazioni 226-255 ms), non le teste.
- Cio' che le teste fanno davvero: i loro compiti (lettura a fette, cottura, salvataggio: passano tutti da `_dopo496`) corrono **a catena**,
  uno dietro l'altro senza un attimo libero (≤ 4 ms fra due): catena massima **1.009 ms a x1, 1.237-2.523 ms a x4** (p95 ~1 s). Il filo
  principale resta occupato per secondi interi: e' quello che, su una macchina contesa come il runner o un telefono lento, si
  trasforma in un buco lungo. Le teste si sommano anche al disegno del cambio di schermata (formazioni a x4: 58 ms di teste dentro un
  buco di 226).

## Correzione (src/16, `_msg534` / `_attende534`, solo nelle fasi 'matchday' e 'formations')
1. **Respiro**: una raffica di compiti delle teste dura al massimo 50 ms, poi 12 ms liberi. L'ordine della fila non cambia (si rimandano i
   messaggi, i compiti restano in `_MCQ496`). Prima taratura 30/16: teste pronte all'ingresso a x1 scese a 54/66 → portata a 50/12.
2. **Cambio di schermata**: 400 ms di attesa dopo un cambio di fase.
3. **Tocco**: 250 ms di attesa dopo un pointerdown/keydown.
Fuori dalle schermate d'attesa niente cambia. Testimone `window.__CPM_RES534`. Rosso `window.__CPM_NO_G534`.

## Esiti dopo la correzione
- Catena massima delle teste: x1 **73 ms** (era 1.009) · x4 **111-129 ms** (era 1.237-2.523).
- Lavoro delle teste nelle schermate d'attesa: x1 15,7 s (rosso 15,3) · x4 14,6-15,0 s (rosso 17,7-18,2, quota 0,83).
- Teste pronte all'ingresso a x1: 63/66 a 0 s e 66/66 a 5 s (sonda); in teste-502 P 66/66 e 66/66. A x4 12/66 (rosso 15/66): sul telefono
  lento le teste arrivano un po' piu' tardi, ed era gia' cosi' (15/66 a x4 anche prima).
- Battito: a x1 47-84 ms (era 78-140). A x4 resta 242-429 perche' domina il cambio di schermata, che c'e' anche a teste spente.

## Controlli eseguiti (banco, CPM_CHROME=/opt/pw-browsers/chromium)
- `respiro-534` (nuovo): ✅ 2/2 — V catena 126 ms (≤ 300), lavoro 14.953 contro 17.992 ms del rosso; R catena 2.523 ms (≥ 600).
- `teste-502` verde ✅ 5/5 (P: 66/66 · 66/66 · battito 55 ms; D 21/21 dal disco) · rosso ✅ 3/3.
- `capelli-526` ✅ (verde, il rosso vede la fascia) · `volti-507` ✅ verde e rosso come atteso · `teste-470` (tutti i bracci + 488 + 478) ✅ ·
  `teste-496` ✅ verde e rosso · `test:logic` ✅ · `mappa-unica` ✅ · `check-src` ✅.
- Non girati: gate 14/14, catena completa, volti-neri-515 e il resto della riga src/16 (li gira il trenino).

## Cosa resta aperto
- Il picco del runner (574-740 ms) non si riproduce sul banco: che la correzione lo tolga **non posso confermarlo** finche' teste-502 non
  gira sul runner (trenino del vagone, oppure avvio a mano di verifica-guardiani con `elenco="teste-502 respiro-534"`). Solo dopo un verde
  sul runner ha senso togliere teste-502 da ROSSI-DICHIARATI (decisione della madre/PO).
- A CPU x4 il cambio di schermata (scheda del prepartita, formazioni) da solo fa buchi di 250-330 ms: non e' delle teste, e' l'interfaccia;
  da voce a parte se il PO lo vuole.
- I singoli passi piu' lunghi delle teste restano 20-25 ms a x1 (~90 ms a x4: un passo della lettura in `_capelli474g`, `_neutro474` sui
  livelli bassi): spezzarli cambierebbe la firma del disco 502 e non e' servito per il guardiano.
- Il giro 532 (teste cotte piu' scure) lavora su src/16: questo giro tocca solo il pianificatore `_dopo496` e un blocco nuovo prima di
  `_neutro474`, niente nella cottura.

---

## Ripresa dopo lo stop del rilascio (04/12 mattina)

**Cosa ha fermato il rilascio** (banco della madre): teste-502 P rosso 2 volte su 2 sul ramo (pronte a 5 s 51/66 e 54/66, cotte 18/21;
disco della seconda sessione 17-18/21) contro main verde 5/5 (66/66, 21/21, battito 83 ms). La prima taratura (raffica 50 ms + 12 ms
VUOTI, pausa 400 ms) toglieva tempo alla cottura: la pre-cottura non finiva piu' entro il prepartita.

**Riprodotto sul mio banco nella stessa corsa** (`misura-534.mjs`, braccio main = `__CPM_NO_G534`, che e' esattamente il percorso di main):
a CPU x2 teste cotte all'ingresso 7 contro 10 di main, pronte 21/66 contro 30/66; a CPU x1 la cottura finiva in 18,4 s contro 16,6 s.

**Tarature provate** (teste cotte all'ingresso, CPU x1.25, ramo contro main nella stessa corsa; rumore fra due corse ±2):

| taratura | ramo | main |
|---|---|---|
| 50 ms + 12 ms vuoti, pausa 400 | x2: 7 · pronte 21/66 | x2: 10 · 30/66 |
| 80 ms + 4 ms vuoti | x2: 8 · 27/66 | x2: 9 · 30/66 |
| 100 ms + 4 ms vuoti, pausa 250 | 16 · 17 | 17 · 19 |
| respiro condizionato ai timer fermi | 15 · 17 | 18 · 18 (scartato: il rosso non si separava piu', catena verde 427 ms) |
| solo pause / solo respiro | 18 · 17 / 17 · 17 | — |
| **finale: 100 ms poi la fila dei timer (0 ms vuoti), pausa 150, fette 16 ms** | **17 · 16 · 16** | **16 · 17 · 16** |

Con la taratura finale: CPU x1 21/21 cotte, 66/66 a 0 s e a 5 s, cottura in 18,0-18,1 s contro 18,8 s di main nella stessa serie.

**Controlli dopo la ritaratura:**
- `respiro-534` ✅ 2/2. Il criterio principale ora e' la QUOTA del lavoro delle teste in catene oltre 250 ms (a CPU x4): verde 0-0,015,
  rosso 0,439-0,484 (soglie ≤ 0,10 e ≥ 0,20); catena massima verde 151-281 ms (≤ 450), rosso 526-2.523 (≥ 400). La catena massima da sola
  non bastava: nel rosso una corsa e' scesa a 526 ms. Nelle coppie a x1.25 la quota e' 0 sul ramo e 0,82-0,88 su main.
- `teste-502` verde ✅ 5/5 (P 66/66 · 66/66 · battito 68 ms · 21/21; D 21/21 dal disco) · rosso ✅ 3/3.
- `teste-496` ✅ · `test:logic` ✅ · `mappa-unica` ✅ · `check-src` ✅.
- Non rigirati dopo la ritaratura: `volti-507`, `capelli-526`, `teste-470` (verdi sulla prima taratura; la ritaratura cambia solo i tempi
  del pianificatore nelle schermate d'attesa, non cio' che si cuoce: la firma del disco 502 non cambia).

**Resta aperto:** il banco della madre e' piu' lento del mio: che teste-502 P resti ≥ 60/66 la' non posso confermarlo senza rigirarlo.
Sul mio banco al limite (x1.25) ramo e main sono alla pari nella stessa corsa.
