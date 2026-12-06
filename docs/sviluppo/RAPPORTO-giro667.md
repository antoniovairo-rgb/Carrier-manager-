# Rapporto giro 667 — PO-774 «il pizzetto con poco pelo non si vede come nella figurina»

Ramo `sviluppo/giro667-pizzetto` da `main` (5d4368b, 7.999.261). Non toccati: `GAME_VERSION`, `main`, `docs/governo`, `ROSSI-DICHIARATI`.
Rosso del giro: `window.__CPM_NO_G667` (la testa torna quella di main).

**Tutte le misure sono sul banco delle teste (`teste-470.html`: corpo CGTrader vero, lod0, blocco TESTE470 vero di src/16, cottura vera,
luce piatta, rendering software headless). La luce del banco e' fissa (non dipende dall'ora del giorno). Non sono misure del telefono.**

## 1. Il difetto c'e' ancora su main? Si'

Campione: gli 8 pizzetti del campione deterministico del giro 589 (figurine 4, 10, 45, 50, 58, 68, 77, 113: un volto per taglio).
Sonda `misura-589.mjs` (stessa regola per figurina e resa: «pelo» = 16 L* piu' scuro della guancia alta o 16 di tinta lontano).

- Su main, mento davanti (zona 1,25-1,5 unita' occhi-bocca sotto gli occhi): figurina 0,374 · resa 0,205 (mediane), come nel rapporto 589.
- Guardando le foto ho trovato due cose:
  1. **la sonda del 589 tagliava il mento**: con la camera del banco il quadro della resa finisce a ~1,4 u sotto gli occhi, cioe' a meta' della
     zona «mento». Abbassando la camera di 4 cm (`window.__LAB_DY = -0.04`, gia' previsto dal banco) il mento 3D sta tutto nel quadro.
  2. **la causa vera**: la testa 3D ha il mento piu' corto della figurina. Di fronte il contorno del mento 3D sta a ~1,52 u sotto gli occhi,
     quello delle figurine a ~1,7-1,8 u (misurato sulle foto a 800 px: figura 10, mento 3D 1,52 u, fondo del pizzetto della figurina 1,71 u).
     Il ritratto si proietta con la scala del volto, quindi la parte bassa del pizzetto (la piu' scura, sul contorno del mento) cadeva sotto
     il mento 3D, dove il peso del ritratto si spegne (normale che guarda in giu', giro 488; nessun ritratto sotto `S.MENTO`). Restava solo la
     parte alta del pizzetto, la piu' rada: «poco pelo».
- Escluso come causa principale: l'accordo della luce sul mento (giro 493). Spegnendolo (`__CPM_X493='G'`) il mento sale da 0,18-0,23 a
  0,22-0,32: aiuta poco e non riporta il fondo del pizzetto, che sta fuori dalla testa.

## 2. Cosa cambia

- `assets/teste470/figurine.json`: colonna 11 nuova, **pizzetto 0/1** (156 figurine su 1.000), dal campo «barba» del catalogo con lo stesso
  criterio della colonna 10 (pizzetto e niente barba sulla mandibola). Le prime 11 colonne sono identiche byte per byte.
  `tools/teste-470-figurine.py` scrive la colonna. ⚠️ Lo strumento vuole `scipy` (tramite `tools/teste-470.py`), che qui non c'e': la colonna
  l'ho aggiunta con uno script che applica la stessa regola allo stesso catalogo; rigenerando con lo strumento esce la stessa colonna.
- `src/16` (`_leggi470`, una funzione nuova `_v667`/`_k667`): solo per chi ha il pizzetto nel catalogo, si legge dal ritratto il **fondo del
  pizzetto** (prima fascia scura continua al centro del mento, fra 0,40 e 0,85 u sotto la bocca, buchi fino a 0,04 u; se non c'e', 0,78 u, la
  mediana) e **sotto la bocca il ritratto si legge piu' in basso** di un fattore k perche' quel fondo cada sul contorno del mento 3D
  (`yC` 1,519, appena sotto il punto in cui il ritratto si spegne). k e' pieno al centro e nullo sui lati della mascella (30-52 mm dal centro),
  parte 3 mm sotto la bocca (labbra intatte). Misurato: k fra 1,15 e 1,36 (mediana 1,21).
- `_k667` e `_v667()` entrano nella firma delle teste salvate (`_firma502`): le teste in cache si ricuociono una volta.
- Testimoni (solo se la sonda li crea): `__CPM_T667` (n, k, fondo), `__CPM_P667` (profilo del centro del mento).

Provati e scartati (foto guardate): `yC` 1,531 / 1,526 / 1,523: sotto il pizzetto restava una fascia di pelle chiara col bordo netto (era il
collo del ritratto tirato sul fondo del mento); una «barba sotto il mento» in coda al pizzetto: nessuna differenza misurabile (mento 0,55
contro 0,55), tolta. Primo rilevatore del fondo (fascia dal labbro in giu'): si fermava sulla mosca o scendeva nell'ombra del collo, k al tetto.

Cosa NON cambia: rasati, baffi, barbe corte e piene (k=1: il testimone elenca solo pizzetti), sopra la bocca, baffi, profilo, basetta, chioma,
nuca, prestazioni (una lettura in piu' per testa in `_leggi470`, niente per fotogramma), corpi spenti, la sonda 589 senza `dy` (stessi numeri).

## 3. Prima / dopo

| pizzetti (8), mediana | main (`__CPM_NO_G667`) | giro 667 | figurina |
|---|---|---|---|
| fondo del mento della testa 3D (1,36-1,48 u) | 0,320 | **0,703** | — |
| fondo del mento della figurina (1,55-1,75 u) | — | — | 0,905 |
| resa / figurina, mediana dei rapporti | 0,359 | **0,792** | 1 |
| mento 589 (1,25-1,5 u, camera bassa) | 0,307 | 0,517 | 0,359 |
| baffi davanti | 0,821 | 0,821 | — |

Il «mento 589» ora supera la figurina: e' una zona fissa in unita' del volto, e sulla testa 3D il mento e' piu' corto, quindi la stessa zona
cade piu' vicino al contorno, dove il pizzetto e' piu' fitto. Per questo il guardiano confronta il fondo del mento di ciascuno.

Per figurina (fondo resa prima → dopo · figurina): 4: 0,43 → 0,70 · 0,88 — 10: 0,36 → 0,86 · 1,00 — 45: 0,24 → 0,34 · 0,51 — 50: 0,15 → 0,86 ·
0,95 — 58: 0,37 → 0,70 · 0,83 — 68: 0,10 → 0,31 · 0,91 — 77: 0,32 → 0,75 · 1,00 — 113: 0,01 → 0,09 · 0,64.

Foto: `docs/collaudo-po/667-pizzetto-prima-dopo.jpg` (e `/mnt/project-files/giro667/`): per ogni pizzetto, bocca e mento di figurina · prima ·
dopo. La colonna della figurina e' tagliata alla stessa altezza delle altre: il mento della figurina, piu' lungo, finisce sotto il bordo.
Guardando le foto: 4, 10, 50, 58, 77 hanno ora il pizzetto fino al contorno del mento come la figurina; 45 e 68 migliorano poco; 113 (pizzetto
chiaro e rado nella figurina) resta quasi invariato.

## 4. Guardiano `npm run pizzetto-667`

`pizzetto-667.mjs` (soglie in `pizzetto-667-soglie.json`, fissate dopo aver visto i due bracci), 40 teste del campione 589, camera bassa:
P1 pizzetti: fondo del mento resa >= 0,30 e resa/figurina >= 0,70 (cade col rosso) · P2 rasati e baffi: fondo del mento <= 0,15 ·
P3 nessuna testa senza pizzetto nel catalogo toccata (testimone) · P4 baffi dei pizzetti >= 0,5. «Non giudicato» = rosso.
Verde: 0,703 / 0,792 · 0,033 · 0 · 0,821 → VERDE. Rosso (`CPM_NO667=1`): 0,320 / 0,359 ✗ · 0,033 · 0 · 0,821 → «ROSSO come atteso».
~2 min a braccio. Riga della MAPPA di `src/16` in `ci-runner.mjs` (`npm run mappa-unica` verde).

## 5. Catena

`node ci-runner.mjs giro pizzetto-667 barba-589 pelle-240 teste-568 stempiati-554 macchie-556 volti-507 capelli-526 teste-chiare-532 teste-502`
(+ 17 sentinelle), sul codice finale (build ricomposto, `check-src` ok), dentro il turno con attese in primo piano:
**27/27 verdi, nessuno instabile**: pizzetto-667 134 s · barba-589 184 s · pelle-240 531 s · teste-568 56 s · stempiati-554 32 s ·
macchie-556 375 s · volti-507 769 s · capelli-526 389 s · teste-chiare-532 361 s · teste-502 224 s · mappa-unica · test:logic · save-compat ·
replay · migrazione-194 · design-system · tema-unico · griglia-mobile 196 s · render-3d-023 · tunnel-285 199 s · home-298 121 s · web-237 ·
career-critical 320 s · battito-264 355 s · partita-vera 407 s · gk-dive-sync 190 s · schermate-97 119 s.
I file che la catena riscrive da se' (`docs/collaudo-grafico/`, `docs/governo/STABILITA.json`) riportati com'erano.

## 6. Cosa resta aperto

- 45, 68, 113: pizzetti radi o chiari, il fondo resta sotto la figurina (0,09-0,34 contro 0,51-0,91). Il criterio «fascia scura continua» li
  vede poco; non li ho forzati.
- Il mento 3D e' piu' corto della figurina per TUTTI i volti (non solo i pizzetti): sulle barbe corte e piene il fondo lo copre gia' la barba di
  lato (589); sui rasati non serve. Non toccato.
- Voce nuova: rigenerare `figurine.json` con lo strumento richiede `scipy` (non installato nelle sessioni cloud): andrebbe installato o la
  dipendenza tolta dalla parte che scrive la tabella.
- Non posso confermare l'effetto sul telefono: misure solo sul banco.
