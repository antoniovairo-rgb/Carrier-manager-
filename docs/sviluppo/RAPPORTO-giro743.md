# Rapporto giro 743 (PO-989) — «tel pad (freccia)» tutto nullo in tocco-213

- **Ramo:** `sviluppo/giro743-pad-tocco-213`, da `main` bb57546 (7.999.269). `GAME_VERSION`, `src/`, `docs/governo` non toccati.
- **Toccati solo strumenti di prova:** `tests/visual/lib/tocco-213.mjs` (sonda comune), `tests/visual/pad-743.mjs` (guardiano nuovo),
  `tests/visual/package.json` (script `pad-743`), `tests/visual/ci-runner.mjs` (riga della MAPPA).

## Il gioco o la sonda? La sonda.

Riprodotto su main con `misura-213` (telefono 375x667, gruppo «partita»): riga del pad con `riscontro/effetto/fotogrammi` nulli,
`giu 0`, `click 0`. Con un testimone provvisorio sul `pointerdown` (tolto prima del commit):

| misura | valore |
|---|---|
| fase all'armo della misura | `hl_move` |
| pad staccato dalla pagina | **14 ms dopo l'armo**, ancora in `hl_move` |
| fase al tocco vero (738 ms dopo l'armo) | `hl_choose` |
| bersaglio del tocco vero | un `DIV` dentro `[data-cpm="scelte-righe"]` (le righe delle scelte), non il pad |

**Causa.** Prima del tocco, `ARMA` fa una «prova d'area sintetica (non clicca)»: un `pointerdown` finto sul tasto. Per quasi tutti i
tasti è innocuo (l'azione sta su `onClick`), ma il pad del movimento agisce su **`onPointerDown`** (`DPad`, src/13): il tocco finto
consumava la mossa (`handleDPad` → `movesLeft` a 0 → pad smontato → dopo 200 ms `hl_choose`), e il tocco vero cadeva sulle scelte.
Il tasto del gioco risponde: era la sonda a premerlo prima del tempo.

## Correzione

Durante la prova sintetica un ascoltatore sul tasto ferma la risalita dell'evento (`stopPropagation` nella fase del bersaglio): lo
strato `tocco213` (cattura sul documento) vede ancora la pressione e mette `data-premuto213`, React (che risponde dalla radice in
risalita) no. L'ascoltatore si toglie subito dopo la prova. Rosso: `CPM_NO_G743=1` (o `window.__CPM_NO_G743`) = prova di prima.

## Esiti

| controllo | esito |
|---|---|
| `npm run pad-743` verde | ✓ tocco sul pad `giu 1`, effetto a 331 ms nel **primo fotogramma** |
| `npm run pad-743` rosso `CPM_NO_G743=1` | ✓ bocciato come deve: `giu 0`, tutto nullo (lo stesso rosso di main) |
| `npm run tocco-213` completo (tel, pc, moto ridotto + rosso `__CPM_NO_G213`) | ✓ **VERDE**: 27/27 righe verdi promosse, 9/9 righe rosse bocciate; pad `effetto 140` |
| `npm run mappa-unica` | ✓ verde col verde, rosso con la mappa vecchia |

Catena: non lanciata, perché il giro non tocca il gioco (`src/`, HTML ricomposto) ma solo la sonda e il suo guardiano.

## Cosa resta aperto

- Nella scena che la sonda incontra l'eroe ha **una sola mossa**: il tocco vero la consuma e il pad sparisce nel primo fotogramma.
  Il pad passa quindi per «effetto dell'azione nel primo fotogramma», non per la luce del tasto (`prem94`), che in questa scena non
  si vede mai: la luce del pad premuto non è misurata da tocco-213. Non posso confermare che arrivi entro 50 ms sul pad.
- La riga di `ROSSI-DICHIARATI.json` su tocco-213 (giro 206, «pc offerta» lenta sul runner) non è toccata: la decide il treno.

Voce nuova: tocco-213 non misura la luce del pad del movimento (la scena trovata ha una mossa sola): far misurare alla sonda un pad
con almeno due mosse, così il primo tocco lascia il pad a schermo.
