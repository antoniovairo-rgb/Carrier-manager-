# Rapporto giro 797 (PO-1040) — lo scatto «sotto il nero vivo» guarda il nero vero

Ramo `sviluppo/giro797-scatto-nero-vero`, da main b490d0dc (7.999.276) + il ramo `sviluppo/giro792-camera-attesa-opacita`
(unione 5933a377: un solo conflitto, la riga della MAPPA in `ci-runner.mjs`, risolto tenendo `punizioni-pun` di main e
`camera-nero-792` del giro 792). Tocca `src/12-three-match-view.jsx` (ricomposto), `tests/visual/camera-cut-mask-test.mjs`,
lo script npm `camera-cut-mask` e una riga della MAPPA. GAME_VERSION, main e docs/governo non toccati.

## 1. La domanda (voce del giro 792)
Lo scatto IMMEDIATO della camera (ramo finale del blocco 7.471) partiva quando la maschera di parete diceva «c'e' un nero vivo»:
`max(300, durata)` ms dal timbro dello stacco o della richiesta. Quella maschera conta come coperti anche i ms prima che
l'animazione CSS parta, la salita (0-18%) e la dissolvenza d'uscita (52-100%). `camera-cut-mask` giudicava con la stessa maschera.

## 2. Misura (opacita' vera nel fotogramma dello scatto)
Il testimone `__CPM_CAM471` ora porta anche l'opacita' VERA dello stacco (`getComputedStyle` su `data-cut758`), il tempo
dell'animazione e la durata del fotogramma. Partite vere, corpi spenti, CPU 4x, `__CPM_PRESENT=1`.
- **Gioco com'e' (codice di main, braccio `CPM_NO_G797=1`, nessuna provocazione), 3 corse, 23 scene:** 15 scatti immediati
  oltre 6 u, **2 scoperti** (43,1 u e 43,7 u, in `hl_intro`, nero 0, animazione a 0 ms su 340: lo stacco montato ma non ancora
  partito). Tutti e due erano «coperti» per la maschera di parete. Il rosso naturale esce solo in 2 corse su 3: per un guardiano
  non basta.
- Gli altri scatti oltre soglia (8-14 per corsa) sono aperture nascoste del giro 261 (scena di partenza mai a schermo): esenti
  come prima.
- A CPU 1x quasi ogni apertura e' nascosta (0-1 scatti immediati in 13 scene): il guardiano gira a CPU 4x.

## 3. Cosa cambia
- **src/12, blocco dello scatto:** sotto la maschera di parete, un salto oltre 6 u scatta subito SOLO se il nero vero e' opaco fino
  al dipinto di quel fotogramma (tempo dell'animazione fra il 18% e il 52% della durata, meno un fotogramma: la regola del giro
  792). Altrimenti entra nell'attesa del giro 792 **senza chiedere un altro stacco** (quello vivo sta arrivando); se lo trova gia'
  in uscita, o se la richiesta non arriva a schermo, lo richiede la macchina del 792 (al piu' 2 volte, tetto 2,5 s). Durante
  l'attesa la camera resta ferma, come nel 792. Sotto i 6 u nulla cambia.
- `_an792` toglie dal tempo dell'animazione il ritardo d'avvio (`delay`): nel gioco e' 0, quindi non cambia nulla; serve perche'
  la provocazione della sonda (sotto) sia letta giusta.
- Rosso `__CPM_NO_G797` = scatto immediato sotto la maschera di parete (7.471).
- **camera-cut-mask** giudica col nero vero: scatto immediato oltre 6 u coperto solo se opacita' >= 0,9 nel suo fotogramma;
  scatto dopo un'attesa (792 o 797) giudicato dalla riga di `__CPM_CAM792`. Sotto 3 salti giudicati esce 2 (cieco). Fase letta
  da `__CPM_PHASE` (era `__CPM_STATE`, lezione 7.494). CPU 4x (`CPM_CPU`), tetto 7,5 min per braccio (`CPM_BUDGET_MS`).
- **Provocazione** (`CPM_RITARDO`, default 200 ms, `0` = gioco com'e'): la sonda fa partire l'animazione dello stacco 200 ms dopo
  il montaggio, con opacita' 0 nell'attesa: e' il caso del telefono lento (giro 758: 100-250 ms fra commit e avvio CSS).
- `npm run camera-cut-mask` = verde + rosso (`CPM_NO_G797=1` deve uscire 1). Riga nella MAPPA (src/12 e src/13).

## 4. Cosa NON cambia
Lo scatto con attesa del giro 792 fuori dalla maschera, l'apertura nascosta del giro 261, il ri-taglio di staging del giro 758,
lo stacco d'esito corto sotto 6 u (giro 42), gli scatti sotto 6 u, le soglie degli altri guardiani.

## 5. Esiti (sessione cloud)
| Controllo | Esito |
|---|---|
| `camera-cut-mask` rosso naturale (`CPM_NO_G797=1`, `CPM_RITARDO=0`), 3 corse | ❌ 1 · ✅ 0 · ❌ 1 — 2 scoperti su 15 immediati |
| `camera-cut-mask` verde naturale, 8 scene (prima della correzione di `delay`) | ✅ 3 immediati a nero 1 + 1 attesa sotto maschera a nero 1 |
| `camera-cut-mask` **rosso provocato** (200 ms, CPU 4x), 7 scene | ❌ atteso: **6 scoperti su 6** (nero 0,01-0,7) |
| `camera-cut-mask` **verde provocato** (200 ms, CPU 4x), 7 scene | ✅ 0 immediati, **5 attese sotto maschera, 5 a nero 1**, attese 113-319 ms, 1 richiesta ciascuna |
| `test:logic` | ✅ 51/51 |
| `mappa-unica` | ✅ verde (col rosso con la mappa vecchia) |
| `quick-gate` | ❌ rigore gi5/gi58: «computeArc ha lanciato: _CPM_TEST is not defined». **Identico su main b490d0dc** (provato): non nasce qui |
| gate 14/14, catena completa, `camera-nero-792` | ⏳ non girati qui: li fa il trenino su GitHub Actions |

Uscite delle corse: `docs/sviluppo/foto-giro797/` (`naturale-*`, `provocato-*`).

## 6. Limiti
- Il caso naturale sul banco e' raro (2 su 15); il guardiano lo provoca. Sul telefono a 60 fps l'avvio CSS dura uno o due
  fotogrammi: quanto spesso capiti li' non l'ho misurato, non posso confermarlo.
- Lo scatto ora puo' aspettare 100-300 ms (sul banco) in piu' sotto uno stacco gia' vivo: la camera resta ferma in quel tempo.
  Visibile? Va guardato sul telefono.
- La sola corsa verde provocata ha 7 scene: non ho ripetuto il verde (tempo di sessione); lo ripete il trenino.

## 7. Aperto
- Voce nuova: `quick-gate` rosso su main (rigore gi5/gi58, `computeArc ha lanciato: _CPM_TEST is not defined`): l'estrazione
  analitica dell'arco vede un `_CPM_TEST` che nel suo contesto non esiste. Va guardato se lo vede anche `data-coherence` del gate.
- Resta la voce del giro 792 sulla richiesta di stacco che non arriva a schermo (non vista in questo giro).
