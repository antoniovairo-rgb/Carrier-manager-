# RAPPORTO giro 496 — teste accese (PO-713)

Giro del 30/11-01/12/2026. Base: `sviluppo/giro493-visi`. Ramo: `sviluppo/giro496-teste-accese`.
`GAME_VERSION`, `main` e `docs/governo` non toccati. Rosso del giro: `window.__CPM_NO_G496`.

**In una riga.** Le teste PO-700 sono **accese di default** (partita, cerimonie, mister: ovunque prima le accendeva l'interruttore).
Accenderle così com'erano bloccava il gioco fino a 1,2-3,4 s alla volta mentre si costruivano: ora si cuociono a fette, una per volta, senza
cambiare un pixel. In più ho corretto due dei difetti rimasti (capelli scuri resi «marroni», ricci corti troppo grossi). Il resto della lista
del PO **non l'ho corretto** (vedi §5).

## 1. L'accensione e la ritirata

- `_g470()` (src/16) ora vale `true` di default. **Ritirata dichiarata**, torna alle teste di prima: `window.__CPM_NO_TESTE496` ·
  `localStorage 'cpm-teste496' = '0'` · `window.__CPM_TESTE470 = 0` (il vecchio interruttore ora serve solo a spegnere).
- Si legge una volta per corpo al montaggio (tre chiamanti: `_pelleFig240` in src/12, `figurina240` e la serata in src/16): zero costo per fotogramma.
- Le sonde che avevano un braccio «main» a interruttore spento (`teste-470-partita.mjs`) ora lo spengono con la ritirata.

## 2. Il costo dell'accensione, misurato

Sonda `tests/visual/misura-496-costo.mjs`: partita vera, 412×915, corpi accesi, notte, stesso salvataggio e stesso seme, bracci «accese» e
«spente» (ritirata). ⚠️ È il banco headless con **disegno software**: valgono i confronti fra bracci, non i valori assoluti. **Il telefono non
l'ho misurato.**

| Misura | Spente | Accese, cottura del 493 (in un colpo) | Accese, giro 496 |
|---|---|---|---|
| Asset scaricati | 0 | 861 KB, 8 file, solo all'apertura della partita (0 all'avvio del gioco) | uguale |
| Blocco più lungo del filo principale dopo l'ingresso | 237-268 ms (il disegno) | **2.490-3.450 ms** | **454 ms** |
| Cottura delle teste | — | 21 chiamate, 15,8 s, fino a **1,22 s per chiamata** | fette da 8-40 ms, la più lunga 76 ms |
| Tutte le 66 teste pronte (22 giocatori × 3 livelli) | — | 26 s dopo l'ingresso | **81-84 s** dopo l'ingresso |
| fps ingresso / gioco fluido / scelta dell'highlight (mediane) | 5,6 / 8,6 / 8,8 | 5,3 / — / — | 4,6 / 9,4 / 8,0 |
| Heap dopo la raccolta, a fine misura | 120 MB | — | 126 MB |
| Memoria trattenuta in 20 s di gioco (render-3d-023, dopo raccolta) | +1,3 MB | — | +17,8 MB (9 teste arrivate, ~2 MB l'una) |

Cosa vuol dire, detto onestamente:
- **Niente più scatti da secondi**: prima ogni testa fermava il gioco fino a 1,2 s (sul banco; su un telefono plausibilmente 3-4 volte tanto,
  non misurato). Ora il blocco più lungo è la **lettura del ritratto** (~240 ms in un colpo, `_leggi470`), che non ho spezzato.
- **Il prezzo**: le teste arrivano più tardi. Sul banco le prime si vedono subito, tutte dopo ~80 s (prima 26 s); nel frattempo i giocatori
  hanno la testa di prima. All'ingresso in campo sul banco erano pronte 1/66 a 5 s e 8/66 a 40 s (foto §4). Su un telefono con la scheda
  grafica vera la cottura ha più tempo libero fra un fotogramma e l'altro: è atteso che sia più veloce, **ma non è verificato**.
- fps sul banco: ingresso −18 % (4,6 contro 5,6), highlight −9 %, gioco fluido pari.
- Memoria: senza raccolta la cottura produce ~50 MB di spazzatura per figurina (raccolta quando serve); trattenuti restano ~2 MB per testa.
  Tetto alla cache delle figurine cotte: 48 (prima nessun tetto: una sessione lunga ne accumulava una per ogni giocatore incontrato).

## 3. Le correzioni (src/16, dentro `TESTE470-INIZIO…FINE`; una riga in src/15)

| # | Cosa | Causa misurata | Rimedio |
|---|---|---|---|
| F | blocchi da 1-3 s | `_cuoci470` sincrona, 0,7-1,2 s per testa | `_cuoci470g` generatore che cede ogni 1.024 texel, eseguito da `_cotto496` a fette adattive (30 % del tempo fra due fette, 8-40 ms; **8 ms fissi negli highlight**, letto da `window.__CPM_FASE496` scritto dove nasce la fase, src/15). Trama e geometria **identiche bit per bit** (`identita-496.mjs`: 8/8 trame, 4/4 trame+geometria). Memoria degli interruttori `_v474…_v493` durante la fetta, cache dei 27 punti di cella in `_ciocche474` (stessi numeri, stesso ordine). |
| — | heap 350 MB | con la cottura in coda le 22 letture dei ritratti restavano vive insieme | `_turno496`: lettura+cottura una figurina alla volta (heap 165 MB nello stesso istante) |
| C | capelli scuri «marroni», più chiari della figurina (858, 84) | `misura-496-capelli.mjs` (16 figurine, vista di fronte, fascia della chioma): resa/figurina **×1,44** di giorno (84 ×2,06, 405 ×1,90) con lo stesso calore. A luce piatta l'albedo è già **più scuro** della figurina (×0,76): sotto le luci si aggiunge un velo di +16-20 di luminanza = la **speculare** del materiale della pelle, che sul capello scuro domina | dove la cottura dice chioma (`cov8`, una trama 512² L8 in più per figurina) la speculare cala dell'85 % |
| R | 575, 846, 483 ricci troppo grossi | lo spessore ai lati è giusto (altezza della chioma resa/figurina 575 ×1,03, 846 ×1,02): è la **grana**. Misura nuova = energia fine/grossa nella fascia della chioma, in unità della distanza fra le iridi: resa 575 2,20 contro figurina 0,58 · 846 1,88 contro 1,01 · 483 2,18 contro 1,30 | fra 7 e 13 mm ai lati il riccio non si spegne ma rimpicciolisce in modo continuo verso K (ciocca, rilievo, spessore massimo, riccioli di geometria più piccoli **a numero invariato**: nessun triangolo in più). 664 (19 mm) non entra |

Provata e **tolta**: la luce della chioma dalla mediana invece che dalla media. Dava poco (×1,27 → ×1,23) e scuriva le chiome rade dei rasati
fino a far uscire rosso `teste-470` (figurina 29, gradini dell'attaccatura 1,52 mm: attribuito spegnendo solo quella correzione).

## 4. Misure prima/dopo — guardiano `npm run teste-496` (verde + rosso `__CPM_NO_G496`)

| Misura | 493 (rosso) | 496 (verde) | Soglia |
|---|---|---|---|
| A buco più lungo del filo principale mentre si costruisce una testa (banco, 3 figurine) | 1.303-1.741 ms | 229-323 ms | ≤ 700 |
| B trama a fette = trama cotta in un colpo (`__CPM_X496='F'`) | — | 3/3 | 3/3 |
| C capelli resa/figurina, mediana giorno · notte · peggiore | ×1,45 · ×1,26 · ×2,03 | ×1,17 · ×0,92 · ×1,36 | ≤ 1,33 · 1,14 · 1,70 |
| R grana resa/figurina ricci corti (575·846·483), mediana | 2,26 (4,56·2,26·1,86) | 1,38 (3,10·1,38·1,08) | ≤ 1,60; 664 senza transizione |
| P partita vera: teste accese senza interruttore, ritirata | — | pronte 8/66 a 60 s · ritirata 0/0 · 0 errori | ≥ 1 pronta · 0 con ritirata |

Soglie in `tests/visual/teste-496-soglie.json`, fissate dopo la misura dei due bracci. Riga della MAPPA: `src/16` in `ci-runner.mjs`.
Il gioco per la scelta dell'attribuzione: `window.__CPM_X496` (solo banco: C speculare · R ricci corti · F fette).

## 5. Le foto (in `docs/collaudo-po/`) — guardate prima di scrivere

- `496-vicino-{giorno,notte}-{858,84,129,773,575,846}.jpg` — banco, corpi accesi: per riga figurina · davanti · 45° · profilo; **riga alta 493,
  riga bassa 496**.
- `496-foglio-16-volti-{giorno,notte}.jpg` — seme 491: per riga figurina · 493 ×3 · 496 ×3.
- `496-partita-notte-primi-piani.jpg` — **partita vera**, ingresso, l'eroe (figurina 9, rasato): figurina · teste di prima (ritirata) · 496.
- `496-gioco-notte-ingresso-5s-40s-highlight.jpg` e `496-gioco-notte-highlight-eroe.jpg` — fotogrammi del gioco vero a 412×915.

**Cosa si vede meglio**: capelli scuri più neri e senza il velo grigio-marrone (858, 84, 405; di notte anche i grigi di 773 hanno meno
riflesso); 575, 846 e 483 hanno riccioli più piccoli e una sagoma meno sfrangiata; in partita l'eroe rasato ha la rasatura della figurina invece
del casco nero della testa di prima.

**Cosa si vede ancora male** (detto onestamente):
- **Nel gioco vero i volti non si leggono**: nel fotogramma dell'highlight la testa è alta ~15 px (a 412×915). I miglioramenti si vedono solo nei
  primi piani (ingresso, cerimonie). E all'ingresso, sul banco, quasi tutte le teste erano ancora quelle di prima (1/66 a 5 s, 8/66 a 40 s).
- **782** resta riccio (la figurina ha capelli lisci corti): rimpicciolito, non risolto. Lo spessore e la grana non bastano a dire «liscio».
- capelli lisci castani **«a casco»** (249, 439, 560, 631): misurato e **non corretto** — la grana resa è troppo liscia (439: 0,51 contro 1,46
  della figurina; 560: 0,58 contro 1,68; 249: 0,56 contro 1,34). È il prossimo intervento naturale.
- **naso appuntito di profilo** (773, 858): non toccato in questo giro.
- **volto più stretto** della figurina (773 lo si vede bene): non misurato né toccato.
- **alone chiaro guancia/lato di 84** e striscia chiara sulla tempia di notte: ancora visibili; non misurati. La riduzione della speculare vale
  solo sulla chioma, non sulla pelle.
- 590 e 857 (lunghi raccolti) e il calvo 821 invariati.

## 6. Guardiani: chi ha cambiato esito con le teste accese, e perché

Catena `node ci-runner.mjs giro teste-496 teste-470 visi-491 visi-493 pelle-240 spalle-146 serata-261 presentazione-225 corpi-073`
(+ 17 sentinelle), eseguita dentro il turno con attese in primo piano, sul commit `3d6337e`: **25/26 verdi**.

- `teste-496`, `teste-470`, `visi-491`, `visi-493`, `pelle-240`, `serata-261`, `presentazione-225` e le sentinelle (`mappa-unica`, `test:logic`,
  `save-compat`, `replay`, `migrazione-194`, `design-system`, `tema-unico`, `griglia-mobile`, `tunnel-285`, `home-298`, `web-237`,
  `career-critical`, `battito-264`, **`partita-vera`**, `gk-dive-sync`, `schermate-97`): verdi.
- **`render-3d-023`** rosso: «heap cresciuto di 143 MB in 20 s». Misurato: è spazzatura temporanea della cottura (con la raccolta +19,7 MB, a
  teste spente +1,3). Ho corretto la **misura** (raccolta prima di ogni lettura dell'heap), non la soglia (100 MB): rifatto da solo, verde (+17,8 MB).
- **`visi-491`** B («corpi misurati 1/5», poi deformazione 7-9 %): con le fette le teste sono pronte dopo l'ingresso, a corpi nascosti e in pose di
  gioco. La geometria non dipende dalle fette, quindi `misura-491-partita.mjs` ora la misura con la cottura in un colpo (`__CPM_X496='F'`):
  22 corpi, 0,25 % massimo; rosso del 491 ancora rosso su A1-A4 e B.
- **`teste-470`** rosso (figurina 29) causato dalla luce mediana: correzione tolta (§3).
- **`corpi-073`** prima rosso (scena 282 con 0 fotogrammi d'esito): la cottura rubava tempo agli highlight. Da qui gli 8 ms fissi negli highlight
  (fotogrammi d'esito 147-156; teste spente 161-178; prima del rimedio 128-135 e una scena a 0). In catena ora è **instabile** (verde alla prova 2)
  sulla scena 284f seme 29 — la **stessa firma era già instabile il 20/10, 21/10 e 12/11** (`STABILITA.json`).
- **`spalle-146` instabile** (verde alla prova 2, due catene su due): un compagno (m0) in highlight sta a ridosso della soglia −0,43 (−0,429/−0,430).
  Con e senza teste lo stesso compagno misura −0,431/−0,441 contro −0,444; la misura usa l'osso del collo, che la testa non tocca. **Non
  attribuito alle teste**; per la regola del 13/10 va riparato (è instabile due volte), non in questo giro.

**Non eseguiti / non verificati**: telefono (costo e tempi di arrivo delle teste); gate 14/14 completo; guardiani di carriera oltre a
`career-critical`; la mappa intera della riga src/16 (la gira il treno); cerimonie e mister fotografati da vicino in partita; le 1.000 a vista
(22 guardate). I file che la catena riscrive da sé (`docs/governo/STABILITA.json`, schermate di `docs/collaudo-grafico/`) riportati com'erano.

## 7. File

| Toccati | |
|---|---|
| `src/16-scene-3d-cerimonie.jsx` + `CARRIER-MANAGER-AV.html` ricomposto | `_g470` acceso, `_cuoci470g`/`_cotto496`/`_turno496`/`_lru496`/`_dopo496`, `_v496`/`_v496x`/`_x496`, memoria `_VM496`, cache `_cc496`, speculare in `_materiale470`, ricci corti in `_modello470` e `_ricci478` |
| `src/15-live-match.jsx` | una riga: `window.__CPM_FASE496` dove nasce la fase |
| `tests/visual/teste-496.mjs` · `teste-496-soglie.json` · `misura-496-costo.mjs` · `misura-496-capelli.mjs` · `identita-496.mjs` · `vicino-496.mjs` · `foto-496-partita.mjs` | nuovi |
| `tests/visual/misura-491-partita.mjs` · `render-3d-023.mjs` · `teste-470-partita.mjs` · `teste-470-guardiano.mjs` · `package.json` · `ci-runner.mjs` | cottura in un colpo per la misura della geometria · raccolta prima dell'heap · braccio «main» con la ritirata · aggancio `CPM_X496` · script e riga della MAPPA |

## 8. Domande al PO

1. **Il ritardo delle teste**: sul banco arrivano tutte in ~80 s (le prime subito). Va bene così, o preferisci che la cottura parta già nelle
   schermate prima della partita (formazioni), dove il gioco è fermo? È il prossimo passo che consiglio, insieme a una cache su disco delle teste
   già cotte (giocatori della tua squadra e del campionato si ripetono).
2. **Capelli lisci «a casco»**: ora c'è il numero (grana resa 0,5-0,8 contro 1,3-2,0 della figurina). Procedo su quelli?
