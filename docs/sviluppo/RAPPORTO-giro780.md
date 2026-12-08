# RAPPORTO giro 780 · PO-987 — le pagine del banco non spariscono per memoria (e se spariscono si dice e si riprova)

Ramo `sviluppo/giro780-target-closed`, da main 7.999.273. Toccati solo file dei controlli (`tests/visual`): il gioco non cambia. Modello: Sonnet.

## Cosa ho misurato (`tests/visual/misura-780.mjs`, legge /proc ogni 2 s; 4 CPU, 16 GB, nessun swap, /dev/shm 16 GB)

| apertura | memoria misurata |
|---|---|
| 1 partita aperta in un browser (20 s dopo l'avvio) | totale 2,06 GB: renderer 0,95 (era 0,58 a 6 s: cresce) + processo grafico software 0,53 + browser 0,19 |
| 3 partite nello stesso browser | picco 4,7 GB: renderer 0,94 / 0,96 / 1,07 + processo grafico 1,13 + browser 0,20 |
| 2 processi × 3 partite insieme | picchi 3,5 e 3,4 GB per processo, nessuna caduta, MemAvailable minima 10,4 GB |

Quindi ~1,9 GB per la prima pagina di un browser e ~1,2 GB per ogni pagina in più (il processo grafico è condiviso). Il carico del giro 737 (7-8 processi × 3 partite) fa 7 × ~4,7 ≈ **33 GB su una macchina da 16**: senza swap il kernel deve uccidere un processo, e la pagina «sparisce» in punti diversi dell'apertura (montaggio, caricamento, clic). Il picco di 14,1 GB visto al giro 737 è coerente con una macchina al limite.

**Cosa NON posso confermare:** quale processo ha scelto il kernel (non ho accesso ai log di sistema/dmesg) e che le cadute del 737 siano state davvero OOM: è la spiegazione coerente coi numeri, non una prova. Non ho spinto la sessione oltre ~10 GB per non rischiare di farla uccidere io.

## Cosa cambia (`tests/visual/lib/memoria-780.mjs`, `lib/harness.mjs`)

- **Tetto per memoria:** `openMatch` prima di aprire aspetta (`attesaMemoria780`) che `MemAvailable − prenotazioni degli altri processi ≥ 2600 MB (prenotazione) + 1500 MB (riserva)`, poi prenota. Le prenotazioni sono file in `/tmp/cpm-mem-780` (lucchetto per mkdir, scadenza 90 s, pid morti ripuliti), perché MemAvailable non conta ancora la memoria che una pagina appena nata sta per prendere. Attesa massima 10 min; dopo, procede e lo dichiara («SCADUTA»). Una attesa > 1,5 s è scritta su stderr. Costanti regolabili: `CPM_MEM_PAGINA_MB`, `CPM_MEM_RISERVA_MB`, `CPM_MEM_ATTESA_MS`.
- **Perdita dichiarata:** se la pagina sparisce durante `openMatch`, l'errore dice «perdita-780: la pagina è sparita durante l'apertura (memoria disponibile N MB, browser vivo/caduto…)» invece del solo «Target closed».
- **Ripresa dichiarata:** nuovo `apriPartita780(br, port, opts, {viewport, prepara})`: apre una pagina, monta la partita e, se la pagina sparisce, ne riapre UNA sola, scrivendo `[ripresa-780]` su stderr. Un errore che non è una perdita di pagina esce com'è.
- Rosso: `CPM_NO_G780=1` = come prima (nessuna attesa, errore grezzo).

## Cosa NON cambia

- Il gioco (`src/`, HTML ricomposto, GAME_VERSION): nessun byte.
- I chiamanti esistenti di `openMatch` (~20 file) non cambiano: ottengono l'attesa per memoria e il messaggio chiaro. **Non ho convertito nessuno ad `apriPartita780`** (la ripresa serve a chi crea la pagina, quindi va adottata file per file): resta aperto.
- Nessun tetto di pagine aperte per processo: i controlli tengono le pagine come vogliono, il tetto è sulla memoria vera della macchina.
- Nessuna soglia di altri guardiani.

## Controlli

| controllo | esito |
|---|---|
| `npm run memoria-780` (nuovo, ~1 min) | ✅ PASS. Verde: A attende con 5000 MB disponibili e 2600 prenotati da altri, e dichiara la scadenza; B uccide il renderer (kill per pid) durante l'apertura → «perdita-780» con i MB, 1 ripresa, partita montata. Rosso `CPM_NO_G780=1`: nessuna attesa, errore grezzo «Target crashed», nessuna ripresa. Una corsa completa verde+rosso |
| `npm run mappa-unica` | ✅ verde (riga nuova per `guardia-780`/`misura-780`/`memoria-780` → `memoria-780`) |
| 2 processi × 3 partite con le nuove aperture | ✅ 6 aperture su 6, nessuna caduta (macchina non sotto pressione: l'attesa non è scattata) |

Non girati: validate-situations, la catena completa e la mappa intera (prova pesante: la fa il trenino su GitHub Actions). `lib/harness.mjs` non ha una riga nella MAPPA, quindi il trenino farà il treno completo.

## Cosa resta aperto

- Voce nuova: adottare `apriPartita780` nei controlli che aprono più partite insieme (misura-737, i guardiani con 3 pagine) così la ripresa vale ovunque.
- Voce nuova: sul treno (18 macchine, una pagina alla volta) la memoria per pagina non è mai misurata: `misura-780.mjs` si può lanciare lì per vedere se il carico vero si avvicina al limite.
- Il gate qui non è stato provato sotto vera pressione di memoria (7-8 processi): la sua efficacia sul carico del 737 non la posso confermare; la logica di attesa è provata con numeri finti, la ripresa con un renderer ucciso davvero.
