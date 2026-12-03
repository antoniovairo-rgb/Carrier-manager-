# Rapporto giro 514 — PO-729 «trenini più veloci»

Ramo `sviluppo/giro514-treno-veloce`, da `main` a552ae9. Non toccati: GAME_VERSION, main, `docs/governo`, `lavoro/*`.
Tutti i numeri qui sotto vengono dall'API REST di GitHub (`gh api .../actions/runs/<id>/jobs` e artifact `riepilogo-totale`)
o da simulazioni dichiarate come tali. Script di misura e simulazione: in fondo.

## 1. Misura di partenza — corsa 46856538154 (lavoro/209, 02/12)

| voce | misura |
|---|---|
| tipo della corsa | **completo**, non trenino (`esito-treno.json`: 950 file toccati, 52 file non coperti dalla mappa, fra cui `assets/*.glb`) |
| guardiani | 449 voci (448 + i due pezzi di highlight-95), 409 verdi |
| parti | 36, stimate ~69 min ciascuna (4.123-4.126 s attesi) |
| macchine | 15 alla volta |
| parete | 09:59:17 → 13:29:08 = **3 h 30 min** (206 min dal primo job al Riepilogo) |
| somma dei guardiani | 113.018 s = **2.320 min** di macchina (le stime ne davano 125.360: rapporto 0,90) |
| durata vera delle parti | da **2.348 s (39 min)** a **5.861 s (98 min)**: rapporto vero/stimato da 0,57 a 1,42 |
| costo fisso a parte | job − passo guardiani: min 71 s · **mediana 101 s** · max 351 s. Le voci: checkout con `fetch-depth: 0` 43-227 s (mediana ~59) · npm 4-6 s · Chromium 15-239 s (mediana ~21) |
| attesa in coda | parti 1-15: 2-3 s. Parti 16-36: da 2.939 s a 7.705 s (cioè il tempo di aspettare che una macchina si liberasse) |
| **minuti spesi in riprove** | **0**. Nei 449 passi non c'è il campo `prove`, e `ci-treno-308.mjs esegui` dichiara «NON riprova i rossi» (riga 20) |

**Due premesse del compito non reggono, e lo dico prima di tutto:**

1. **Il treno su GitHub non riprova i rossi.** Le riprove «fino a 2 volte» esistono solo in `ci-runner.mjs`, sul banco delle sessioni
   (`CPM_CI_MAXPROVE`, default 3 prove), non nel treno di Actions. Le parti lunghe 80-100 min vengono dalla dispersione delle stime
   (p90 del rapporto vero/stimato 1,26; casi limite: `scena-motore-147` 2 s stimati contro 1.023 s veri, `rigori-296` 20 contro 901,
   `ingresso-206` 3.067 contro 3.974). **Punto 2 del compito NON eseguito:** introdurre «una riprova» nel trenino aggiungerebbe
   tempo (34 rossi in questa corsa = 16.290 s di macchina da rigiocare), cioè il contrario di quello che si cerca. La regola
   «verde alla riprova = instabile» e «rosso vero = 2 su 2» resta com'è dove esiste, cioè in `ci-runner.mjs`. Nel riepilogo del piano
   ora c'è una riga che lo dichiara: «riprove dei rossi: nessuna, in nessun tipo di treno». **Decisione da prendere dal PO** se vuole
   comunque le riprove nel treno: costano tempo.
2. **Quella corsa non era un trenino.** E non è un caso isolato: vedi sezione 5, che è la leva più grossa.

## 2. Cosa cambia

| file | cambio |
|---|---|
| `tests/visual/ci-treno-308.mjs` | `TETTO_GRANDE = 18, TETTO_TRENINO = 18` (erano 15/15). Obiettivo di una parte = `OBIETTIVO_514` (2.100 s, era 4.200). Riga nel riepilogo del piano: niente riprove |
| `tools/trenino-317.mjs` | `TETTI_328 = {trenino: 18, grande: 18}`; nuovo `export const OBIETTIVO_514 = 2100`, **unica sorgente** dell'obiettivo (prima 4200 era scritto in tre file) |
| `tools/mappa-stretta-328.mjs` | usa `T.OBIETTIVO_514` invece di 4200 scritto a mano |
| `.github/workflows/verifica-guardiani.yml` | ripiego di `max-parallel` 15 → 18 (il valore vero arriva dal piano) |
| `tests/visual/deploy-326.mjs` | sezione C: regola nuova `tetto ≤ 20 − 2`, braccio rosso interno sempre giocato (tetto 19 → cade), tetti dichiarati 18/18 |
| `tests/visual/trenino-317.mjs`, `tests/visual/treno-330.mjs` | i controlli che pretendevano `=== 15` ora pretendono 18; il conto delle macchine di treno-330 non riserva più 2 posti a Validate Situations (vedi sotto) |
| `CLAUDE.md` | riga dell'invariante del deploy: 15 → 18, parti da ~35 min, «il treno NON riprova i rossi» |

**Cosa resta fuori:** nessuna cache aggiunta (sezione 4), nessun cambio al treno grande di notte oltre al tetto e alla lunghezza delle
parti (tetto e obiettivo sono comuni a tutti i tipi, come chiesto al punto 1), nessun cambio a bilancio (6.600 s) e timeout del job
(120 min), nessun cambio alla mappa.

### Il deploy non aspetta il treno (punto 1)

- **Misurato con il tetto 15:** 28 deploy dal 24/11 al 01/12, attesa in coda del job **4-7 s** in tutti.
- **Conto con il tetto 18.** Una corsa del treno alla volta (concurrency `treno-guardiani`, senza annullare), quindi al massimo 18
  macchine. Restano 2 macchine fuori dal treno. Ho trovato due job lunghi che convivono col treno, entrambi in
  `treno-notte-330.yml`, timeout 300 min:
  - la **sveglia**, che dorme dalle 20:30 alle 01:09 UTC;
  - il **custode** della notte.

  Caso peggiore: treno 18 + custode o sveglia 1 + deploy 1 = **20 su 20**. Il deploy trova posto, ma non c'è margine. Sveglia e custode
  convivono per circa 2 minuti dopo le 01:07: se in quel momento girasse anche un trenino da 18, il deploy aspetterebbe fino a 2 minuti.
  È un caso stretto, e lo dichiaro.
- **Cosa perde il tetto 18:** «Validate Situations» avviato a mano (2 job) non ha più posti riservati. Se lo si lancia col treno
  pieno, aspetta in coda. Prima `treno-330` lo contava nel caso peggiore (15 + 1 + 1 + 2 = 19). Ora il conto è treno + custode +
  deploy = 20, e la coda di Validate Situations è dichiarata nel controllo.
- **Guardiano.** `deploy-326`, sezione C, controlla:
  - `tetto ≤ 20 − 2`;
  - il braccio rosso interno: con tetto 19 la regola deve cadere;
  - la simulazione della coda sul piano vero della mappa: attesa 0 s.

## 3. Lunghezza delle parti: deciso sui numeri

**Modello.** Le parti sono quelle del piano vero: stesso taglio di `piano()`, con le durate di `DURATE-GUARDIANI.json`. Ogni parte
costa 101 s fissi più la somma delle durate dei suoi guardiani. Le macchine prendono le parti in ordine di matrice appena si liberano
(`max-parallel`). Ai tempi si aggiungono piano (61 s), riepilogo e rilascio (104 s).

**Taratura.** Rigiocata con le durate vere di ogni guardiano, la simulazione restituisce:

| corsa | simulata | vera |
|---|---|---|
| 46856538154 | 210 min | 206 min |
| 46082124679 | 172 min | 172 min |
| 45887855081 | 88 min | 89 min |

**Rumore.** Una sola corsa è un solo campione. Per questo ripeto 300 estrazioni: la durata di ogni guardiano è la sua stima per un
rapporto vero/stimato estratto fra i 316 osservati.

**Mappa intera** (449 guardiani, 2.320 min di macchina; pavimento teorico 2.320 / 18 ≈ 129 min):

| macchine × obiettivo | parti | mediana | p90 |
|---|---|---|---|
| 15 × 70 min (oggi) | 36 | 191 | 208 |
| 18 × 70 min | 36 | 162 | 180 |
| 18 × 60 | 42 | 162 | 179 |
| 18 × 45 (ipotesi del PO) | 55 | 154 | 166 |
| **18 × 35 (scelta)** | **71** | **149** | **160** |
| 18 × 30 | 83 | 149 | 161 |
| 18 × 25 | 99 | 146 | 155 |
| 18 × 20 | 124 | 146 | 154 |

**Scelta: 35 min (2.100 s).**
- Rispetto a 45 min guadagna altri ~5 min in mediana.
- Sotto i 35 il guadagno è di 3 minuti, con 28-53 job in più: ogni job in più costa 101 s di macchina e un artifact.
- Non ci sono più parti che guardiani: la regola del giro 326 resta.
- Il piano vero della mappa intera, rifatto ora, dà 444 guardiani in **70 parti**, la più lunga 3.600 s (`gol-eroe-154`, da solo).

⚠️ **Limite.** Accorciare le parti accorcia la coda, ma non ripara le stime sbagliate. La parte più lunga resta quella col guardiano
singolo più lungo: `ingresso-206` ha girato 66 min. La leva successiva è rigenerare `DURATE-GUARDIANI.json` con le durate vere del
runner (449 misure in questa sola corsa). È un file di `docs/governo`, quindi non l'ho toccato.

## 4. Costo fisso e cache

Costo fisso mediano: 101 s per parte. Con 71 parti fanno 2.441 min di macchina contro 2.381 con 36 parti (+2,5%). A parete
pesa circa 1,7 min (101 s per ondata, quattro ondate). Le voci:

- **checkout** ~59 s mediana. È `fetch-depth: 0`, che serve ai bracci rossi che leggono commit vecchi.
- **Chromium** ~21 s.
- **npm** ~5 s.

**Nessuna cache aggiunta.** npm è già a 5 s. Una cache dei browser di Playwright salverebbe al massimo ~15-20 s a parte, e
`--with-deps` installa comunque i pacchetti di sistema. Il checkout non si accorcia senza rompere i bracci rossi. Il guadagno a parete
sarebbe sotto il minuto: non vale un passo in più da mantenere.

## 5. La leva più grossa: i «trenini» che diventano treno completo

Ho controllato le 12 corse più recenti su `lavoro/**` (esito da `esito-treno.json`): **9 sono `completo` e 3 `trenino`.** Motivi del
completo:

- **5 corse (lavoro/207, lavoro/209):** `assets/actor-*.glb`, `assets/cgtrader-*.glb`, `assets/aspetto/…`, `assets/teste470/…`, cioè da
  18 a 52 file non coperti. La base del confronto è l'ultimo rilascio (`v7.999.220`) e i rilasci sono fermi, quindi **gli stessi asset
  tornano in ogni vagone** e ogni trenino diventa la mappa intera finché non si rilascia.
- **4 corse:** una sonda o una fixture non coperta (`misura-417.mjs`, `misura-377.mjs`, `misura-368.mjs` con `avvio-treno-216.txt`,
  `fixtures/testi-esultanza-420-…txt`).

Dalle 21 corse su `lavoro/**` dal 26/11, 19 hanno 32-36 parti. **Finché questo non cambia, quasi ogni trenino costa una mappa
intera.** Le due strade:

- una riga della MAPPA per `assets/` (quali guardiani giudicano un GLB);
- regole di neutralità per le sonde e le fixture non nominate.

Entrambe sono decisioni di copertura, cioè su cosa si rischia di non vedere. Non le ho prese io: le propongo come **giro successivo**.
Sono il complemento naturale dei «vagoni piccoli».

## 6. Simulazione prima / dopo

Simulato, non misurato. La prova vera è il primo trenino dopo l'unione.

| caso | prima (15 × 70) | dopo (18 × 35) |
|---|---|---|
| (a) corsa di stamattina, 449 guardiani, 36 parti (era un completo) | durate vere: **210 min** (misurati 206) · rimescolato: mediana 199, p90 218 | durate vere: **163 min** · rimescolato: mediana **159**, p90 172 (71 parti) |
| (a') stesso piano senza rimescolare il piano esistente, solo tetto 18 | — | 166 min |
| (b1) trenino vero da un giro, 69 guardiani (corsa 45887855081, parete misurata 89 min) | durate vere: **88 min** · rimescolato: mediana 65 | durate vere: **58 min** · rimescolato: mediana **38**, p90 39 (6 parti) |
| (b2) trenino vero, 281 guardiani (corsa 46082124679, parete misurata 172 min) | durate vere: **172 min** · rimescolato: mediana 170 | durate vere: **153 min** · rimescolato: mediana **137**, p90 163 (56 parti) |

**Lettura.**
- Sulla mappa intera si passa da circa 3 h 30 a circa 2 h 40.
- Un trenino da un giro solo passa da circa 1 h 30 a circa 1 h, perché lì la lunghezza delle parti conta più del tetto: 3 parti da
  70 min diventano 6 da 35.
- Il guadagno grande, cioè un trenino vero invece di una mappa intera, viene dalla sezione 5, non da questo giro.

## 7. Guardiani giocati in questo turno

| guardiano | verde | rosso |
|---|---|---|
| `deploy-326` | ✅ 0 falliti; nuove righe 514 verdi | ✅ `CPM_NO_G326=1`: ROSSO, 15 falliti, compresa «tetto del treno 20 ≤ 20 − 2» |
| `trenino-317` | ✅ | ✅ `CPM_NO_G317=1`: ROSSO, 11 falliti |
| `mappa-unica` | ✅ (rosso con la mappa vecchia, come deve) | incluso nello stesso giro |
| `via-poc-338` | ✅ | ✅ `CPM_NO_G338=1`: ROSSO, 9 falliti |
| `notte-333` | ✅ | — |
| `treno-330` | ✅ | — |
| `treno-tempo-358` | ✅ (tetto di sicurezza delle parti a 4.200 s invariato: con obiettivo 2.100 ogni parte resta sotto) | — |
| `rilascio-312` | ✅ (dopo il commit 68e3484e) | ✅ `CPM_NO_G312=1`: ROSSO, 4 falliti |

Nota di metodo: il braccio rosso di `deploy-326` legge i workflow dal commit `c0dd9cf`. Nel clone parziale della sessione quel commit
non c'era e il braccio si fermava con un'eccezione invece di giudicare. Ho risolto con `git fetch --shallow-since=2026-11-15 origin main`.
`rilascio-312` invece pretende che HEAD abbia almeno un commit sopra main: sulla base pulita e sul lavoro non ancora committato esce
rosso per costruzione («nessuna unione dal rilascio precedente»). Va giocato dopo il commit.

## Strumenti

Gli script di misura e di simulazione stanno nello scratchpad della sessione (non nel repo):
- `an.mjs`: rapporto vero/stimato;
- `sim2.mjs`: mappa intera, 300 estrazioni;
- `sim3.mjs`: una corsa qualunque, prima/dopo.

Si rifanno in un minuto da:
- `gh api repos/<repo>/actions/runs/<id>/jobs`;
- l'artifact `riepilogo-totale`;
- `docs/governo/DURATE-GUARDIANI.json`.
