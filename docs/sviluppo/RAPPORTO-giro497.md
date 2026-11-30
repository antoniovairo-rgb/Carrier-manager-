# Giro 497 — PO-715 seguito: la torre moderna anche in PARTITA

**Domanda del giro 492:** «Le torri "legacy" (palo + tre scatole) ci sono anche in PARTITA negli stadi di quel tipo: le porto
anche lì alla torre moderna?» — **Risposta PO 30/11: «Sì, portale anche alla torre moderna».**

## Quali stadi (misurato, non supposto)
In partita lo stadio arriva sempre con un template (`stadiumConfigFor`). Il ramo «palo + braccio + tre scatole» di `buildStadium`
(src/11) lo prendono solo le torri **`perimetrali`**: template **comunale** e **spagnolo** (6 pali: 4 d'angolo + 2 centrali
dietro le tribune dei lati lunghi). `legacy` senza template c'era solo nella serata (già moderna dal giro 492); i template `tetto`
hanno sempre il tetto, quindi non ricadono sui pali.

## Misura (sonda `tests/visual/misura-497.mjs`, partita vera, corpi GLB accesi, ora congelata, stadio forzato `__CPM_STADIUM_TPL_FORCE`)

Comunale, notte, telefono 412×915, due giri per braccio (camera TV fissa `__CPM_CAM904`):

| | prima (rosso `__CPM_NO_G497`) | dopo |
|---|---|---|
| Testate | 18 scatole bianche piatte su 6 pali | 6 testate a volume con 10 lampade tonde |
| Altezza apparente della testata (camera di misura) | 0,0104 tel · 0,0128 PC | 0,0297-0,0303 tel · 0,0372 PC |
| Aloni di notte | 6 | 6 |
| Draw call | 231 · 231 | 234 · 234 |
| Triangoli | 98.316 | 99.136 (+820) |
| fps headless (solo confronto) | 17 · 16 | 17 · 17 |
| Heap JS | 238 · 206 MB | 207 · 199 MB (rumore fra giri, nessuna crescita) |

Spagnolo, notte, telefono: draw call 262 → 264, triangoli 100.062 → 100.870 (+808), fps 16-18 → 17-17.
Texture invariate (932): l'alone usa la stessa trama per tutte le torri. Nessuna allocazione per fotogramma: tutto nasce una volta
in `buildStadium`.

## Cosa cambia
- `src/11` (`buildStadium`): ogni torre su palo usa la torre moderna del 23/09 (fusto rastremato, testata scura a volume, lampade
  tonde istanziate, alone). Posizioni, altezze e **luci vere (Spot+Point) invariate**.
- Geometrie e materiali della torre moderna **condivisi** fra le torri dello stesso stadio (prima: una copia per torre, anche nella
  serata e negli stadi `traliccio`/`angolari_alte`). Il buio notturno degli spalti (giro 206, src/12) passa da un `Set` di
  materiali, quindi un materiale condiviso si scurisce una volta sola.
- `src/12`: testimone di sola prova `__CPM_TORRI497(camera)` (solo `?cpmtest=1`): pali, testate moderne/legacy, aloni, altezza
  apparente con una camera di MISURA (negli highlight il fotogramma disegnato è ruotato dal quadro dell'eroe, giro 241).
- Rosso `window.__CPM_NO_G497`: torre legacy e una copia di geometrie per torre, come prima.

## Invariante tunnel (245/285)
Le torri non si spostano: le due centrali stanno a x 0 ma **dietro** le tribune (z ±61,5 nel comunale), fuori dal bordo campo.
`tunnel-245` e `tunnel-285` rilanciati: vedi catena.

## Guardiano
`npm run torri-497` (partita vera, GLB acceso): comunale di notte da PC e spagnolo di giorno da telefono. Verde: nessuna testata
legacy, una testata moderna per palo, un alone per testata, testata ≥ 0,02 del quadro, costo ≤ +6 draw call e ≤ +1500 triangoli
contro il rosso. Il rosso `__CPM_NO_G497` deve cadere (3 scatole per palo, nessuna testata moderna). Esito: verde, rosso cade.
Riga della MAPPA: `src/01|src/1[178]` (quella di src/11). Due esecuzioni consecutive con lo stesso esito.

## Catena
`node ci-runner.mjs giro torri-497` (guardiano + 17 sentinelle) nel turno, due volte:
- sul primo build: 18/18 verdi;
- sul build finale (dopo la correzione qui sotto): **18/18 verdi**. `battito-264` è uscito «instabile» (rosso alla prima prova,
  verde alla seconda); era verde alla prima prova nella corsa precedente e il giro non tocca il motore: lo segnalo, non l'ho riparato.

Guardiani di luce, colore, stadi, tunnel e serata sul build finale, a ora congelata dove il guardiano la prevede:
`tunnel-245` · `tunnel-285` (nella catena) · `render-3d-023` (nella catena) · `colori` · `colori-286` · `notte-206` · `notte-359` ·
`stadi-064` · `stadi-071` · `serata-492` · `serata-314` · `serata-261`: **tutti verdi**. (`notte-333` è il custode del treno notturno
su un GitHub finto, non riguarda la luce: non rilanciato.)

**Due cose trovate e corrette strada facendo:**
1. La prima stesura di `torri-497` giudicava il costo su `renderer.info` del fotogramma intero ed è uscita instabile nella catena
   (spagnolo: 260 → 276 draw call, +9.188 triangoli fra due pagine — giocatori e folla, non le torri). Ora giudica il costo
   **strutturale** delle sole torri (oggetti etichettati `torre497` + aloni): deterministico, due giri con numeri identici.
   Comunale notte: 36 → 30 oggetti, 492 → 1.284 triangoli. Spagnolo giorno: 30 → 30 oggetti, 480 → 1.284 triangoli.
2. `serata-492`: il suo rosso non cadeva più, perché con il solo `__CPM_NO_G492` la serata (stadio senza template) prendeva la torre
   moderna dal ramo nuovo. La torre del 497 ora vale solo per gli stadi con template (cioè la partita); la serata resta governata da
   `fari492`. `serata-492` verde e il rosso torna a cadere.

## Foto (`docs/collaudo-po/497-*`, comunale, partita vera)
- `497-{prima,dopo}-{notte,giorno}-pc.webp`: inquadratura disegnata dal gioco (camera TV forzata, quadro dell'eroe acceso).
- `497-{prima,dopo}-{notte,giorno}-tel.webp`: stessa scena al telefono. **Le torri NON sono in quadro**: il quadro dell'eroe
  ruota il fotogramma verso il giocatore e la tribuna riempie lo schermo stretto.
- `497-{prima,dopo}-{notte,giorno}-tel-torri.webp`: telefono con il quadro dell'eroe spento (`__CPM_NO_G96D2`, solo per la foto)
  per inquadrare la torre centrale del lato lontano.

## Cosa si vede ancora male (onesto)
1. **La torre «perimetrale» è bassa** (0,7 dell'altezza standard): la testata moderna sta subito sopra il tetto della tribuna e il
   fusto resta quasi tutto nascosto, quindi la torre centrale sembra «appoggiata» sul tetto. La vecchia aveva le scatole 2,5 più in
   alto su un braccio. Non ho cambiato l'altezza (fuori ambito, sposterebbe anche le luci vere): se serve, è un ritocco di una riga.
2. **Di giorno** la torre moderna porta l'alone (opacità 0,55, come negli stadi `traliccio` dal 23/09): da PC si legge come una
   testata accesa anche col sole. Era già così negli altri stadi; qui diventa visibile anche in comunale e spagnolo.
3. Nelle inquadrature normali di gioco al **telefono** le torri si vedono raramente: la differenza si nota soprattutto da PC.
4. L'fps headless è disegnato in software: vale il confronto fra bracci (uguale), non il valore sul telefono vero.
