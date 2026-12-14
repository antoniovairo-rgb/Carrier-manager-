# Rapporto — la tuta del mister continua e il mister fermo mentre parla (numero di giro da assegnare dal treno)

**Voce del PO.** Antonio, 14/12 01:05 (foto, Centro sportivo · a bordo campo, mister Mancuso): «La tuta non è disegnatata bene,
si vedono le mutande e si muove mentre parla».
**Base:** main 68b5bd9 (7.999.298) · **ramo:** `claude/project-thread-9fmcsx` · Modello: Opus. Misure sul banco (Chromium headless,
grafica software, corpi accesi, 412x915), non sul telefono.

## Cause misurate
- **«Mutande».** Della maglietta dei calzoncini il vestito del mister tiene la fascia dei fianchi sotto l'orlo della giacca e il cavallo
  fra le gambe (giro 573). Nella tuta quella fascia aveva il colore `cintura` = pantaloni scuriti del 45 % (#1b0a0d contro #311217):
  una striscia quasi nera fra giacca e pantaloni, piu' un riquadro scuro fra le gambe. Riprodotto nella foto PRIMA.
- **«Si muove mentre parla».** La posa d'attesa `idle` girava a 0,6: in 3 s di scena mani 22 e 16 cm, testa 10 cm (testimone nuovo
  `__CPM_BC876W.mov`). Stessa posa e stessa velocita' nell'ufficio dei colloqui.

## Cosa cambia
- `coloriAbito573` (src/12): nella tuta la fascia e il cavallo sono il pantalone stesso (`cintura = pantaloni`): la tuta e' continua
  dall'orlo della giacca alle scarpe. Provato anche il colore della giacca: fra le gambe faceva uno «slip» rosso, scartato.
  Vale per ogni scena col mister in tuta (panchina, premiazione, spogliatoio, ufficio, ritiro, bordo campo). Rosso `__CPM_NO_G876V`.
- Bordo campo e ufficio (src/16): la posa d'attesa a 0,02 invece di 0,6 (la clip non va in pausa, invariante 261): mani e testa
  sotto 0,5 cm in 3 s. Rosso `__CPM_NO_G876F`.
- Testimoni solo-collaudo in `__CPM_BC876W`: `mov` (escursione di testa, bacino, mani) e `vita` (colori di fascia, pantaloni, giacca).

## Cosa NON cambia
- La giacca del padre e della serata di beneficenza (giro 581), la geometria dei calzoncini e dei pantaloni.
- Il mister dell'ufficio resta in piedi (la voce «al colloquio deve stare seduto» e' un'altra).

## Misure
- **Guardiano nuovo `npm run tuta-876`** (sonda `foto-tuta-876.mjs`): VERDE fascia #311217 = pantaloni #311217, escursione max 0,2 cm
  in 3 s → ✅; ROSSO (`__CPM_NO_G876V,__CPM_NO_G876F`) fascia #1b0a0d, escursione 21,9 cm → ✅ il guardiano lo vede. Riga della MAPPA
  src/12|src/13 (accanto a `mister-tuta`), `mappa-unica` verde.
- `mister-tuta` verde nei tre bracci · `test:logic` 51/51.
- ⚠️ `bordocampo-876` e' ROSSO anche PRIMA della modifica: col salvataggio S12 all'arrivo il compito non viene assegnato da solo
  (`compito876` null, la scena non si apre; i bracci rossi e il seme D restano corretti). Non dipende da questo lavoro (misurato col
  codice di main piu' il solo testimone). Voce nuova: «bordocampo-876: il salvataggio S12 non apre piu' la scena del big match».
- Non girati (ritmo a basso consumo): gate 14/14, catena grafica completa, career-critical, partita-vera.

## Foto
`docs/collaudo-po/tuta-bordocampo-prima-dopo.jpg` — a sinistra PRIMA (fascia nera, riquadro fra le gambe, posa con il ginocchio
piegato a meta' dondolo), a destra DOPO (tuta continua, posa ferma).

## Cosa resta aperto
- Fra le gambe il riquadro del cavallo resta un pezzo piatto: ora dello stesso colore, da vicino si intuisce appena.
- Voce nuova: «bordocampo-876 rosso col salvataggio S12 (compito del big match non assegnato all'arrivo)».

## Seconda tornata (14/12 07:07, Antonio «Vedo ancora in buco sotto la vita») — 7.999.301
- **Causa (foto ravvicinata del banco):** i calzoncini sono tagliati a 0,85 (quota del file) e ne resta solo un cavallo largo 0,055: ai due
  lati del cavallo, fra il bordo tagliato e l'attacco delle cosce, due fessure lasciavano vedere lo sfondo.
- **Correzione (src/12, solo tuta):** taglio a 0,78 e cavallo largo 0,09, tutto nel colore dei pantaloni. Provato anche 0,72/0,12: chiude
  uguale ma allarga i fianchi, scartato. Rosso `__CPM_NO_G876B`; `tuta-876` ha il terzo braccio (vita chiusa false → visto).
- Foto: `docs/collaudo-po/tuta-vita-prima-dopo.jpg`.
