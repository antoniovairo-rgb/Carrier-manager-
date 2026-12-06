# Rapporto giro 687 · PO-735 — pulsante-477 rosso sul runner

Ramo `sviluppo/giro687-pulsante-rosso`, da main `ee6e6ed0` (7.999.264). Toccati SOLO due file di prova
(`tests/visual/misura-477.mjs`, `tests/visual/pulsante-477.mjs`); niente `src/`, niente GAME_VERSION, niente docs/governo.

## Causa misurata

La riga di backlog diceva «braccio rosso interno (rosso490 G) instabile». Il log del treno grande del 05/12
(corsa 47459424024, parte 37) dice un'altra cosa:

- le righe `✗ rosso490 G: … acceso senza bordo/puntino oro` sono i rilievi **attesi** del braccio rosso490, che infatti chiude
  `✓ rosso (__CPM_NO_G490, telefono): riproduce`;
- a far uscire rosso il guardiano era il **braccio VERDE**, punto C: `tel/pc: tornati al 2D fase hl_move velo false campo false`.
  Il riepilogo del treno tronca la cella e mostra solo le prime righe, per questo sembrava il braccio rosso.

Sul banco (main, nessun carico) lo stesso rosso esce **identico**: non è instabilità, è deterministico. Diagnosi (campioni ogni
1,5 s per 30 s dopo il secondo tocco): la scena raggiunta col primo tocco (seme «Collaudo», 6') è un piazzato senza barra di
pressione; in `hl_move` resta ferma finché una persona non preme «Scegli» (telefono, `data-cpm="scegli"`) o «Pronto» (pannello PC).
La sonda invece aspettava 60 s a orologio che la fase tornasse `playing`: non succede mai.

Seconda fragilità vista nel lavoro: misurando subito dopo un tocco, il tasto è ancora premuto (scale .96 dello strato tocco213) e
l'area di tocco esce 43x44 (rilievo A, visto anche nel log del treno sul braccio rosso).

## Cosa cambia (solo la sonda)

- `giocaScena`: la scena si gioca come una persona — `hl_move` → tocco vero su «Scegli»/«Pronto»; `hl_choose` → prima giocata
  con `__CPM_RESOLVE(0)` (lo stesso gestore del tasto); poi si aspetta l'**evento** fase `playing`, tetto 120 s. I passi fatti
  sono stampati nel riepilogo (`scena giocata {passi, ms}`).
- `aspettaModo`: dopo ogni tocco del pulsante si aspetta l'evento `data-modo` cambiato **e** tasto rilasciato
  (`data-premuto213` assente), al posto di 250-300 ms fissi.
- Interruttore della prova: `CPM_NO_G687=1` rimette l'attesa a orologio di prima.

## Cosa NON cambia

Il gioco, le soglie e i criteri A-G, i bracci `__CPM_NO_G477` e `__CPM_NO_G490`.

## Esiti

| Prova | Esito |
|---|---|
| prima, main, banco | ROSSO: verde C tel+pc «tornati al 2D fase hl_move» (uguale al treno) |
| dopo, banco | VERDE: verde ✓ · rosso 477 ✓ · rosso 490 ✓ (scena giocata tel `scegli,giocata,playing` 3,9 s · pc `pronto,giocata,playing`) |
| dopo, sotto carico (4 processi che occupano i 4 core) | VERDE, tutti e tre i bracci |
| dopo, sotto carico (6 processi) | VERDE, tutti e tre i bracci, 205 s |
| rosso del giro `CPM_NO_G687=1 CPM_SOLO=verde` | ROSSO come atteso: verde C tel+pc «tornati al 2D fase hl_move» |
| `npm run mappa-unica` | verde (pulsante-477 ha già la sua riga, src/15) |

Catena: toccate solo sonde, nessun file di gioco; non ho girato la catena grafica né la completa. Non posso confermare l'esito sul
runner di GitHub finché non passa un treno: sul banco sotto carico è verde 2 su 2.

## Resta aperto

- Togliere `pulsante-477` da `ROSSI-DICHIARATI.json` dopo un treno verde (lo fa il treno, non il giro).
- Voce nuova: il riepilogo del treno tronca la cella dei rilievi alle prime righe; un rosso del braccio verde può apparire come
  «braccio rosso» (è successo qui). Proposta: stampare per primo l'esito per braccio (`✓/✗ verde · rosso · rosso490`).
