# RAPPORTO giro 467 — teste, capelli e barbe: proposta indipendente (PO-700)

Giro di progetto, 28/11/2026. Base `main` 7.999.220. Ramo `sviluppo/giro467-teste-fable`.
Il gioco **non cambia**: tutto il prototipo sta dietro `window.__CPM_TESTE467`, spento di default.
`GAME_VERSION` e `docs/governo` non toccati. Nessuna mesh o texture CGTrader modificata (file identici).

**In una riga.** La strada degli strati non converge perché corregge, pezzo per pezzo, una testa che è *già* un'altra
persona (un solo volto fotografato, con capelli dipinti e scolpiti). La mia consigliata è cambiare la sorgente: **la testa si
disegna dalla figurina** — il ritratto proiettato sul volto, la sagoma della figurina sulla calotta — senza strati.
Il prototipo dimostra la somiglianza **di fronte** su 8 soggetti e in partita. **Di lato non è ancora pronto** (lo dico sotto,
con le foto): per questo la consigliata è un piano in due passi, non «unire subito».

---

## 1. Diagnosi: perché gli strati non convergono

Fonti: i rapporti dei giri 432, 440, 444, 445, 454, 457, 461 (sui rispettivi rami `origin/sviluppo/giro4xx-*`, **nessuno è in
`main`** né in `lavoro/205`: verificato con `git merge-base --is-ancestor`), le foto `440/445/454/457/461-*.png` che ho guardato,
e le misure fatte in questo giro sui GLB.

### 1.1 I numeri dei sei giri

| Giro | Cosa ha aggiunto | Verde dichiarato | Difetti lasciati (dal rapporto stesso) |
|---|---|---|---|
| 432 | gusci su rete 96×64 raggi, calotte, 4 barbe, tabella per tipo | taglio 20/20, barba 22/22, ΔE ≤ 7,4 | pizzetto squadrato, bordo netto, rasato «calotta», baffi invisibili su pelle scura; +42.728 triangoli sui 3 LOD, +36 chiamate, ~17 MB di trame |
| 440 | mappe di densità, peli disegnati, chignon | 19/19 | barba bocciata nel 432 pur verde; baffi piccoli, nuca a gradini (peso osso ≥ 0,9) |
| 444 | baffi nuovi, stempiati e lunghi **spenti** | 6/6 | baffi troppo folti, primo scatto a volte senza baffi («non spiegato») |
| 445 | guscio skinnato, 16.000 ciocche disegnate | 9/9 | **verdetto PO «non vanno»**: chiazze color pelle, nuca a gradini; ~13.500 triangoli per corpo, 8,2 MB di trame |
| 454 | testa ridipinta nello shader, attaccatura dalla figurina | rosso 8/9 | cucitura al centro della fronte, rettangoli chiari sulla nuca, cranio più alto dei ritratti; **strumento corretto 13 volte** |
| 461 | quota della fronte per 123 figurine | Δ ≤ 1,8° | pieghe e cucitura, puntino sopra la tempia, rilievo della fronte, ricci dritti di tre quarti |

Sei giri, sei guardiani verdi, e in mezzo due bocciature a vista del PO. Il verde non misurava quello che l'occhio vede.

### 1.2 Le quattro cause strutturali (misurate qui)

1. **La testa del pacchetto è il ritratto di UN uomo.** `HEAD` è una texture 2048² fotografica: un volto sui quarant'anni,
   accigliato, con capelli dipinti (l'ho aperta: `assets/hair-colors/webp/HEAD_hair_brown.webp`). Le quattro «varianti» cambiano
   solo il colore dei capelli. Ogni strato sopra copre barba e capelli, ma **occhi, naso, bocca ed età restano i suoi**: accanto
   alla figurina di un ventenne c'è sempre lui. Nessuno strato può dare «somiglianza alla figurina».
2. **I capelli sono anche scolpiti.** La mesh della testa (`Mesh.011`: 9.083 / 3.178 / 1.088 triangoli sui tre LOD) ha il ciuffo
   in rilievo: misurato, la fronte rientra a quota 1,688 e i capelli sporgono fino a +9 mm. Un rasato o uno stempiato dipinto
   sopra resta col ciuffo sotto («rilievo della fronte», giro 461).
3. **La texture è tagliata a metà sul naso.** Le isole UV sono due mezze facce: ogni colore calcolato in UV ha una cucitura
   sulla mezzeria (giri 454, 461), e i bordi d'isola danno i «rettangoli chiari».
4. **Gli strati vivono sulla griglia.** Reti a raggi con passo 2,8°-3,75° e il confine «peso dell'osso ≥ 0,9» (3.093 vertici su
   4.866 nel LOD0, e il confine cade a quota 1,523-1,503, cioè sotto il mento): da lì i gradini di nuca e attaccatura.

### 1.3 Perché non converge

Ogni giro aggiunge **un altro strato e un'altra tabella** (per taglio, per barba, per attaccatura, per quota della fronte) sopra
una base sbagliata. Le combinazioni sono 8 tagli × 5 barbe × 4 colori × 4 carnagioni; le figurine sono 1.000 e ognuna è diversa.
La distanza dalla figurina non scende, si sposta. E la sorgente della verità (il ritratto) è usata solo per **classificare**
(«stempiato», «baffi sottili»), mai per **disegnare**.

### 1.4 Una premessa da correggere: la licenza

`BACKLOG.md:178` scrive «licenza: non modificabile». Nel repo **non esiste nessuna fonte** di questo divieto: la catena è
«non verificabile» (giri 412 e 432) → per prudenza nessun asset toccato → riassunto come «non modificabile».
Testo letto oggi (28/11/2026) su <https://www.cgtrader.com/pages/terms-and-conditions>:

- §21A.4: il venditore concede a chi usa il prodotto «solely as Incorporated Product» la licenza di «reproduce, post, promote,
  license, sell, **modify, create derivative works of**, publicly perform, publicly display…»;
- §21A.2: uso in un gioco ammesso «if the Product is contained inside a proprietary format and displays inside the game during play»;
- §21A.3: «you must take all commercially reasonable measures to prevent the end user from gaining access to the Product».

Quindi la licenza «Royalty Free» **permette** la modifica dentro il gioco. Tre cautele oneste:
che il prodotto acquistato sia «Royalty Free» e non «Editorial» o «Custom» lo dichiara il PO (`DECISIONI.md:320`), io **non posso
confermarlo**; se un GLB servito in chiaro dal sito rispetti §21A.3 è una valutazione legale, **non posso confermarlo** (rischio
già registrato in `tests/character-lab/CLIP_REGISTRY.md`, decisione PO «Lascia com'è»); e in questo giro ho comunque rispettato
la regola fissa: **nessun file CGTrader modificato**.

---

## 2. Alternative

Peso per 22 giocatori + mister. Le misure «qui» sono di questo giro; quelle con file:riga vengono dal repo; il resto è dalla
pagina citata. I «giri» sono **una mia stima**, non un dato.

| # | Strada | Licenza (fonte) | Peso | Qualità / somiglianza | Lavoro | Rischio |
|---|---|---|---|---|---|---|
| **A** | **Testa dalla figurina** (consigliata, prototipo qui): ritratto proiettato + sagoma della figurina, sulla mesh esistente | Nessun asset di terzi nuovo. Ritratti e dati sono nostri | **0 triangoli, 0 MB da scaricare in più**; 154 KB di dati; 22 texture 256² ≈ 7,7 MB di memoria grafica (calcolato) | Di fronte: riconoscibile su 8/8 (foto). Di lato: non ancora | 3-4 giri | Medio: il lato va rifatto bene (§4) |
| B | Continuare con gli strati | come oggi | +6.900-15.000 triangoli per corpo, 8-17 MB di trame (rapporti 432-454) | Non somiglia: il volto resta uno | senza fine (6 giri finora) | Alto: è la strada che non converge |
| C | Modificare offline mesh e texture CGTrader (togliere ciuffo e capelli dipinti, più teste) | Permessa come «Incorporated Product» (§21A.4, sopra); tipo di licenza del prodotto **non confermato** | uguale a oggi, o +1 texture per testa (una 2048² ≈ 21 MB in memoria: `RAPPORTO-giro412.md:125`) | Buona base pulita; il volto resta uno salvo unirla ad A | 2-3 giri + Blender | Medio: serve la conferma del PO sulla licenza |
| D | Testa nostra da MakeHuman/MPFB (parametrica: età, forma del viso) al posto di quella del pacchetto | Asset di base **CC0**: «All core assets are shared under Creative Commons, CC0» (<https://static.makehumancommunity.org/about/license.html>) | Testa ~1.000-3.000 triangoli dopo riduzione (stima mia, **non misurata**) | Forma del viso per giocatore; capelli MakeHuman già provati e **rifiutati** (25 tagli CC0, da 576 a 91.392 triangoli: `POC_STORICO.md:1175`) | 5-7 giri | Alto: attacco al collo, pesi, 3 LOD, e il gate capelli già fallito |
| E | Modello parametrico del volto (ICT-FaceKit) | **MIT** (<https://github.com/ICT-VGL/ICT-FaceKit>); FLAME e Basel sono **non commerciali** (<https://flame.is.tue.mpg.de/modellicense.html>, <https://faces.dmi.unibas.ch/bfm/bfm2019.html>) | 26.719 vertici per testa prima della riduzione | Altissima in teoria; serve adattare i parametri a ogni ritratto (strumento che qui non ho potuto installare) | 8+ giri | Alto |
| F | Cambiare corpo: Rocketbox (MIT, 115 avatar) o VALID (MIT, 210) | MIT (<https://github.com/microsoft/Microsoft-Rocketbox>, repo VALID) | Rocketbox 6.732 triangoli; VALID 58.724 (`POC_STORICO.md:1332, 1338`) | Volti diversi ma 115-210 preset, non 1.000 figurine | 10+ giri | Già provati: dribbling che collassa (Rocketbox), nessuna animazione (VALID) |
| G | Via stilizzata (Quaternius: 20 tagli intercambiabili, ~13k triangoli) | CC0 sulla pagina del pacchetto, **ma** la pagina licenza del sito riporta ora «QAL v1.0» (28/08/2026): quale valga oggi **non posso confermarlo** | ~13k triangoli per corpo | Pulita, ma rompe lo stile realistico e le figurine fotografiche | 10+ giri | Vietata per scelta nel repo (`FIGURINE_MERGE_HANDOFF.md:31`) |
| H | Ready Player Me | servizio di creazione avatar offline dal 31/01/2026 (<https://roadtovr.com/netflix-acquires-xr-avatar-startup-ready-player-me/>); sito non raggiungibile da qui (502) | — | — | — | Non disponibile |

Capelli come mesh o «hair cards» esterne: il repo ne ha già provate **oltre 60** (MakeHuman, Vincent, WojackOWL, OpenGameArt) e
le ha rifiutate tutte per frange sugli occhi, caschi o compenetrazioni (`CGTRADER_EXTERNAL_HAIR_FIT_GATE.md`,
`POC_STORICO.md:1173-1210`). Non le ripropongo come strada principale.

Siti bloccati dalla rete di questa sessione: `makehumancommunity.org/content/license_explanation.html` (404/anti-bot),
`readyplayer.me` (502), TechCrunch (403). L'installazione di un rilevatore di volti (pip) è stata negata dalla sessione.

---

## 3. La consigliata: la testa si disegna dalla figurina

### 3.1 Come funziona

Un solo materiale sulla testa esistente, nessuno strato:

1. **Lettura del ritratto** (`tools/teste-467.py`, numpy + PIL, nessuna rete neurale): occhi, bocca, cima, sagoma della testa
   ogni 10°, larghezza della mandibola, colore dei capelli. Controllo a vista su 16 ritratti: **occhi 16/16, bocca 16/16**
   (dopo una correzione: alla prima passata la bocca cadeva sulla base del naso in 6 barbuti su 16).
   Tutte le 1.000 figurine lette: `assets/aspetto/teste-467.json`, 154 KB.
2. **Volto**: il ritratto è proiettato di fronte nello spazio della mesh, allineato su occhi e bocca. Niente UV, quindi
   **nessuna cucitura e nessuna isola**. Attaccatura, stempiatura, barba, baffi, pizzetto, pelle ed età arrivano tutti insieme
   dalla stessa immagine: **nessuna tabella per tipo**.
3. **Calotta**: nel disegno (vertex shader) il cuoio capelluto va su un ellissoide liscio, allargato angolo per angolo fino
   alla sagoma del ritratto. Il ciuffo scolpito sparisce per i rasati; ricci e afro prendono il loro volume.
   I file del pacchetto restano identici: è una deformazione a tempo di disegno, come un'animazione.
   **Punto da far confermare al PO**: se la regola «non modificare la mesh» vieta anche questo, la calotta resta quella del pacchetto.
4. **Lati e nuca**: oggi sono il bordo del ritratto prolungato all'indietro. È la parte debole (§3.3).
5. **Collo e orecchie** restano del corpo, con la tinta del giro 225; i capelli dipinti del pacchetto non si vedono più.

Aggancio nel gioco: una riga in `_pelleFig240` (`src/12`), il blocco fra `TESTE467-INIZIO` e `TESTE467-FINE` in `src/16`.

### 3.2 Misure

| Misura | main | 467 |
|---|---|---|
| Triangoli in scena, ingresso in campo, notte | 300.465 | 301.307 (la differenza è l'istante: il prototipo non aggiunge geometria) |
| Triangoli di un corpo LOD0 sul banco | 34.995 | 34.995 |
| Chiamate di disegno | 618-739 | 709-738 (oscillano con l'istante in entrambi i bracci: non attribuibili) |
| Texture in memoria | 930-931 | 951-952 (+21: i ritratti dei 22) |
| Programmi shader | 34-35 | 36-37 |
| Fotogrammi al secondo, banco CPU ×4, notte | 2,5 | 2,3 |
| Fotogrammi al secondo, banco CPU ×4, giorno | 2,5 | 2,4 |
| Teste vestite | — | 66 su 66 (22 corpi × 3 LOD), 0 errori di pagina |
| Da scaricare in più | — | 154 KB (i ritratti sono già nel gioco) |

Il banco disegna via software: i fotogrammi al secondo valgono come confronto fra i due bracci, non come numero del telefono.
Lo shader fa 7 letture di texture per pixel della testa: il costo sul telefono **non l'ho misurato**.
**Non eseguiti**: gate 14/14, guardiani di carriera, catena `giro`. È un prototipo spento di default, non una versione.
Eseguito: `build-src` + `check-src` (file ricomposto coerente).

### 3.3 Le foto, guardate una per una

Banco (`467-{giorno,notte}-<soggetto>.png`): riga alta = main, riga bassa = prototipo; colonne figurina · davanti · lato ·
tre quarti da dietro · dietro. Soggetti: stempiato (29), lunghi raccolti + baffi (3), ricci (5), rasato (9), barba folta (12),
baffi (15), mister (773, 273). Due anche al LOD lontano (`-lod2`).
Partita (`467-partita-{giorno,notte}-primi-piani.png`): tre giocatori dell'ingresso in campo, main (3 colonne) e 467 (3 colonne).

| Vista | Giudizio |
|---|---|
| **Davanti, giorno** | **Buono su 8/8.** Ognuno è riconoscibile accanto alla sua figurina: stempiatura, pizzetto, baffi, barba brizzolata del mister, età. In main sono otto volte lo stesso uomo |
| **Davanti, in partita** | **Buono.** Tre giocatori, tre volti diversi (rasato, baffi, barba corta) anche ai LOD bassi; in main tre volte lo stesso |
| **Dietro** | Accettabile sui capelli scuri e sui calvi (anello dello stempiato corretto, nuca senza gradini). Sui grigi resta una calotta piatta con linee di livello (mister-1) |
| **Lato** | **Non pronto.** Sulla guancia c'è un riquadro chiaro e piatto, la barba si interrompe fra mento e orecchio (barba-folta), in partita l'orecchio dei LOD bassi esce scuro. Questo è un difetto che si vede: con la regola del PO («se mostra una pezza, non è quella») **così com'è non va spedito** |
| **Davanti, notte** | Sotto luce radente affiora il rilievo della bocca accigliata del pacchetto sotto il sorriso del ritratto (stempiato, ricci) |
| Chignon | Una pallina: regge di profilo, da dietro è un disco. Da rifare |
| Capelli biondi e grigi | Senza trama (la riconosco solo sui capelli più scuri della pelle) |

Altri limiti dichiarati: il mister in partita sta su un corpo diverso (panchina), quindi il prototipo lo mostra solo sul banco;
capelli lunghi sciolti dello staff non coperti; serata, premiazione e parata non agganciate; nessuna prova sul telefono.

### 3.4 Perché la consiglio lo stesso

La parte che sei giri non hanno risolto — **«somiglia alla figurina»** — qui è risolta alla radice e senza tabelle, con zero
triangoli. I difetti rimasti stanno tutti in una zona (i lati) e hanno una causa sola: sto inventando il profilo da una foto
di fronte. Si chiude togliendo l'invenzione, non aggiungendo strati.

---

## 4. Piano in giri (stima mia)

1. **Lati senza pixel prolungati.** Guance e tempie da colori misurati (pelle, barba sì/no lungo la mandibola, basetta), non
   dal bordo del ritratto. Guardiano a vista: profilo di 8 soggetti, giorno e notte. *Uscita: nessun riquadro sulla guancia.*
2. **Una texture per testa, cotta al caricamento** (256²) al posto delle 7 letture per pixel; orecchio e collo nel colore giusto
   ai tre LOD; trama anche per biondi e grigi. Misura su telefono vero.
3. **Rilievo neutro**: bocca e sopracciglia del pacchetto spianate nel disegno; chignon vero; capelli lunghi dello staff.
4. **Tutte le scene + mister**: serata, premiazione, parata, panchina (dipende dal corpo del mister del giro 457).
   Guardiano con misura: errore di occhi/bocca e distanza di colore volto-figurina, verde + rosso (`__CPM_TESTE467` spento).

Alternativa per il passo 1, più costosa ma definitiva anche di profilo: generare per ogni figurina un ritratto **di lato** con
lo stesso strumento dei ritratti. Costo e tempi: **non posso confermarli** (non conosco il prezzo del generatore usato).

---

## 5. Asset nuovi e licenze

| File | Origine | Licenza |
|---|---|---|
| `assets/aspetto/teste-467.json` | misure calcolate dai nostri ritratti (`assets/portraits/ai/`) con `tools/teste-467.py` | nostro; nessun contenuto di terzi |
| `tools/teste-467.py`, `tests/visual/teste-467.html`, `teste-467.mjs`, `teste-467-partita.mjs` | scritti in questo giro | nostri |

Nessun modello, texture o libreria di terzi aggiunti. Registro anche in `assets/aspetto/LICENZE-467.md`.

---

## 6. Confronto col giro 466

Scritta la consigliata, ho cercato `origin/sviluppo/giro466-teste-definitive`: **il ramo non esiste sul remoto**
(`git ls-remote --heads origin`, 28/11/2026). Non c'è nulla da confrontare; non ho letto altro del giro 466.

---

## 7. Domanda al PO

**Quale strada per le teste?**

1. **Testa dalla figurina, in due passi (consigliata).** Prima il passo 1 del piano (lati puliti), nuove foto; solo se il
   profilo regge si prosegue con 2-4. Il gioco resta com'è finché non approvi le foto.
2. **Testa dalla figurina + base pulita.** Come la 1, ma in più modifico offline la testa del pacchetto (via ciuffo e capelli
   dipinti). La licenza letta lo permette; serve la tua conferma che l'acquisto è «Royalty Free».
3. **Testa nostra CC0 (MakeHuman).** Più libertà sulla forma del viso, ma 5-7 giri e i capelli MakeHuman sono già stati rifiutati.
4. **Fermarsi a main.** Teste del pacchetto com'erano (un volto, quattro colori di capelli), senza strati: pulite ma tutte uguali.

E una conferma a parte: **la calotta deformata a tempo di disegno** (file del pacchetto intatti) per te rientra nel «non
modificare la mesh», oppure è ammessa?
