# Rapporto giro 517 — PO-738 «Testo illeggibile» (card «Giovane promessa» a fine stagione)

Ramo `sviluppo/giro517-contrasto-card`, base `main` 7.999.226. GAME_VERSION, `main` e `docs/governo` non toccati; niente 3D né teste.

## Difetto e causa misurata
Foto `docs/collaudo-po/226-fine-stagione-testo-illeggibile.webp`. La card della fase d'età (`getCareerPhase`, src/16) aveva
fondo e bordo **chiari scritti a mano** (`#f0fdf4`, `#eff6ff`, `#fff7ed`, `#f5f3ff`, `#f8fafc`), rimasti dal vecchio tema
chiaro, sotto testi che vengono dal tema unico scuro. Misurato dal DOM (412×915), braccio rosso `__CPM_NO_G517`:

| età | fase | titolo | sottotitolo (TH.muted) | citazione in corsivo (TH.text) |
|---|---|---|---|---|
| 18 | Giovane promessa | 3,15 | 2,43 | **1,08** |
| 24 | Anni della maturità | 4,75 | 2,34 | **1,04** |
| 28 | Nel pieno della carriera | 3,00 | 2,40 | **1,06** |
| 32 | Veterano | 5,20 | 2,32 | **1,03** |
| 36 | Fine carriera | 4,55 | 2,43 | **1,08** |

## Correzione (solo token di TH, src/01 invariato)
- `getCareerPhase` passa da `_tinta517`: fondo/bordo/tinta del titolo = varianti semantiche scure del tema
  (`bgGreen/bdGreen/txGreen`, `…Blue`, `…Amber`, `…Purple`; «Fine carriera» = `surface2/border/muted`). `col` resta il colore del
  dato (la Home lo usa già con `semTesto945`). Corsivo e carattere della citazione invariati.
- Dopo (verde): minimo per età **5,96 · 6,17 · 6,35 · 6,75 · 7,24 :1**; citazione 13,4–16,3:1.
- Stesso schema (fondo chiaro scritto a mano, sotto 4,5:1), corretti coi token e lo stesso interruttore:
  - fine stagione, card «miglior marcatore di sempre» (src/16): riga TH.muted 2,37 → 6,75; titolo 5,31 → 9,30;
  - fine stagione, striscia «Campione …» europea (src/16): TH.txAmber su `#fef08a` 1,24 → 11,21;
  - Home, «Squalificato» (src/18): 4,41 → token rosso; pillole qualificazioni/gironi Euro-Mondiale (src/18, 3 punti): 3,21 → token blu.
- Censite e **lasciate** (fondo chiaro ma testo scuro scritto a mano, già ≥ 4,5): bacheca premi src/17 (MVP 7,07/8,88 ·
  Giovane dell'anno 7,57/9,23), cartolina 489 (src/18), fondo avatar (src/01). Non sono «testo tenue»: fuori ambito.

## Guardiano
`npm run contrasto-517` (`tests/visual/contrasto-517.mjs`): salvataggio sintetico del banco G0 (giocatore inventato
«Grafica Probe»), telefono 412×915, cinque età → `apriFine302('stagione')`, ogni nodo di testo dentro `[data-cpm="fase517"]`:
colore calcolato e fondo effettivo (antenati, alfa composta) → WCAG. Soglia fissa 4,5:1, la citazione in corsivo deve esserci.
Verde 5/5 · rosso `__CPM_NO_G517` cade 5/5 (non giudicato = rosso). Messo nella riga `src/16-` della MAPPA in `ci-runner.mjs`
(`mappa-unica` verde). ⚠️ Il guardiano giudica la card della fase d'età; le altre quattro correzioni hanno l'interruttore ma
non una prova DOM propria (stati rari: record storico battuto, titolo europeo, squalifica, Euro in qualificazione).

## Foto (412×915, nessun nome reale)
`docs/collaudo-po/517-prima-{18,24,28,32,36}anni.webp` e `517-dopo-*.webp` (scattate dal guardiano con `CPM_FOTO=`).

## Catena grafica (sul build finale, dentro il turno)
| passo | esito |
|---|---|
| contrasto-517 | ✅ verde 5/5, rosso cade 5/5 |
| griglia-mobile | ✅ uscita 0, 14 schermate × 5 larghezze |
| design-system | ✅ SISTEMA GRAFICO OK |
| career-critical | ✅ rc 0, 0 rossi |
| test:logic | ✅ 51/51 |
| save-compat | ✅ 12/0 |
| mappa-unica | ✅ |

Nota di metodo: `griglia-mobile` riscrive gli scatti in `docs/collaudo-grafico/g0/`; li ho ripristinati (non sono di questo giro).
Una prima corsa di `career-critical` è stata fermata a metà perché il build è cambiato (correzioni di src/18): rifatta da capo.
