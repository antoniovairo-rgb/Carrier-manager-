# Giro 651 — PO-824: inquadratura più stretta sull'eroe e sull'abbraccio nelle esultanze dei gol decisivi

Voce nata dal giro 637 (esultanze lunghe e corali, PO-820): «la camera resta lontana, l'abbraccio si legge a fatica».
Ramo `sviluppo/giro651-inquadratura-esultanza`, creato da main 7.999.259. Toccati `src/12` (regia dell'esultanza corale + testimone),
guardiano `tests/visual/esultanza-651.mjs`, una riga in `package.json` e una nella MAPPA di `ci-runner.mjs`, foto in
`docs/sviluppo/giro651/`. `GAME_VERSION`, main e `docs/governo` non toccati.

## Causa misurata (braccio rosso `__CPM_NO_G651` = regia di main)

Sonda e guardiano `esultanza-651`: due gol decisivi forzati (intensità 3, piano corale del giro 637: corsa sotto la curva e stemma sul
posto), corpi accesi, vista telefono 412x600, di giorno. Testimone nuovo `__CPM_G651W` sulla camera **disegnata** (dopo la correzione
del fotogramma del giro 96a, regola del giro 241).

- Durante l'esultanza la regia restava quella dell'esito del gol: nessuna passata della camera conosceva l'esultanza (nessun ramo
  `celebT` nella regia). Eroe alto **0,13-0,21 del quadro** (mediana sulla seconda metà dell'esultanza, più corse).
- Peggio, nelle foto: **un compagno dell'abbraccio stava fra camera ed eroe** per gran parte dell'esultanza. Misurato (compagno del coro
  entro 0,6 u dalla linea camera-eroe, in pianta, dopo 1,2 s): **70-100% dei fotogrammi**. In foto l'eroe è la figurina in fondo e
  in primo piano c'è un compagno di spalle.

## Cosa cambia (src/12)

1. **L'esultanza corale si dichiara alla regia** (`sr.current._cel651`: chiave del piano, tempo di scena, i quattro compagni del coro),
   azzerata a ogni fotogramma. Vale solo per il piano `coro` del giro 637 (intensità ≥ 2: gol decisivo, o gol che cambia l'esito in
   una partita importante). Gol normali: nessun cambio.
2. **Posizione della camera** (prima del lerp di posizione, regola del giro 241): sull'eroe, a una distanza che lo porta a ~0,30 del
   quadro, allargata quanto serve per tenere di lato i compagni già nell'abbraccio (solo lo scarto laterale rispetto all'asse di vista),
   fra 6 e 7 u; altezza 1,6 + 0,24 × distanza (piano americano un po' dall'alto). Ci arriva in dissolvenza in 0,9 s di scena (mai un
   salto che l'arbitro d'inerzia scambi per uno stacco).
3. **Lato della camera senza compagni davanti**: parte dal lato da cui la camera già guarda; a ogni fotogramma prova i lati vicini
   (±0,75 rad) e scivola, al più a 1,2 rad al secondo di scena, verso quello con meno compagni in un corridoio di 1 u attorno alla linea
   camera-eroe, senza invertire il verso per poco e senza allontanarsi senza motivo dal lato di partenza.
4. **Sguardo** sul punto medio fra eroe e centro del gruppo, scritto prima dell'arbitro d'inerzia (regola 7.521).
5. **Correzione del fotogramma (giro 96a)**: nell'esultanza corale non insegue più il pallone in rete e tiene dentro eroe e compagni
   entro 3,4 u; l'ottica non si apre oltre 50 gradi (un compagno al bordo può restare tagliato).
6. Testimone solo collaudo `__CPM_G651W` (in entrambi i bracci). Rosso `__CPM_NO_G651`: regia di prima.

Stesure scartate, misurate: (a) adattare la distanza al raggio del gruppo → eroe più piccolo di prima (0,13-0,15); (b) scegliere il
lato migliore su tutto il giro → orbite di 1,5-2 rad passando per i lati coperti (compagno davanti 47-66%); (c) pesare anche chi sta
davanti all'eroe fuori dalla linea → peggio (29%).

## Cosa NON cambia

- Scelta e durata delle esultanze, coro e abbraccio del giro 637, clip del giro 577, braccia in corsa (giro 152), corsa verso i propri
  tifosi (giro 420), esultanza col gol del compagno, gol normali (intensità 0-1), festa di fine partita, cerimonie, rigori, replay.
- La regia di tutte le altre scene.

## Misure (guardiano `npm run esultanza-651`)

| | rosso `__CPM_NO_G651` (main) | verde |
|---|---|---|
| eroe, mediana 2ª metà (corsa · stemma) | 0,18-0,21 · 0,13-0,18 | 0,25-0,27 · 0,25-0,27 |
| compagno sulla linea camera-eroe (dopo 1,2 s) | 70-78% · 87-100% | 0-12% · 0-23% |
| eroe intero nel quadro | 100% | 99-100% |
| compagni dell'abbraccio interi nel quadro | 53-100% | 71-100% |
| errori di pagina | 0 | 0 |

Soglie del guardiano: verde mediana ≥ 0,24, compagno davanti ≤ 30%, abbraccio dentro ≥ 65%, eroe dentro ≥ 90%; rosso cade se mediana
< 0,22 o compagno davanti > 50%. Corsa finale: **verde e rosso come attesi** (verde 0,270/0,271, compagno davanti 0,116/0; rosso
0,180/0,180, compagno davanti 0,70/1).

## Foto

`docs/sviluppo/giro651/651-prima-dopo-badge_tap.jpg` e `651-prima-dopo-run_to_crowd.jpg`: stesso gol decisivo forzato, un fotogramma per
secondo di scena (1,5-6,5 s), vista telefono ritagliata sul campo. Sopra main, sotto il giro. Il nome visibile è quello del giocatore di
prova («Esulta651», n. 10).

## Controlli

- `npm run esultanza-651`: **verde e rosso come attesi** (tabella sopra; più corse di taratura, la corsa finale riportata).
- `node ci-runner.mjs giro esultanza-651` su 7.999.259: **18/18 verdi** (esultanza-651, mappa-unica, test:logic, save-compat, replay,
  migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264,
  partita-vera, gk-dive-sync, schermate-97). La catena ha riscritto foto in `docs/collaudo-grafico`: ripristinate, non committate.
- `esultanze-637` verde + rosso · `esultanze-577` verde + rosso.
- `npm run mappa-unica` verde (riga nella MAPPA di src/12 accanto a esultanze-637).
- `node tools/check-src.mjs`: ricomposto coerente coi frammenti.
- Non girati: `esultanza-152`, `esultanza-420`, `celebration-visible`, `camera-241`, `framing-guard`, la mappa intera (la gira il treno).
  La passata nuova vale solo con l'esultanza corale attiva in `hl_result`, che le altre scene non hanno.

## Cosa resta aperto

- **Esultanze affollate**: con quattro compagni attorno all'eroe a 2,6 u non sempre esiste un lato libero vicino; in una corsa su
  quattro dello stemma il compagno davanti è rimasto al 22-23% dei fotogrammi (prima 87-100%). I compagni in primo piano restano più
  grandi dell'eroe: è la composizione di un abbraccio visto da vicino.
- **Fine dell'esultanza**: l'ultimo fotogramma (6,5 s) mostra la camera che torna alla regia dell'esito; non c'è una dissolvenza in uscita.
- Il gate e la sonda forzano il gol: **nessuna prova in partita vera** con un derby o una finale. Il percorso è lo stesso (piano `coro`),
  ma non posso confermare l'effetto in una stagione giocata.
- Su quadro largo (PC, tablet) la distanza usa lo stesso calcolo con l'aspetto vero (fino a 1,6): non misurato.
- **Collaudo sul telefono non fatto.**
