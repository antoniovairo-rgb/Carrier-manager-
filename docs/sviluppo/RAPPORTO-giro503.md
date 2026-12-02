# Giro 503 — cinque guardiani instabili, riparati alla causa

Ramo: `sviluppo/giro503-instabili`, partito da `main` (3d1c6e2). `main`, `lavoro/**`, `docs/governo` e `GAME_VERSION` non toccati.
Decisione PO 01/12 («Sì, adesso»), regola PO 13/10: un guardiano instabile due volte si ripara.

Fonti dei «prima»: log dei trenini 46418540040, 46511616657, 46576533230 (`gh api …/actions/jobs/<id>/logs`, parti che contengono i
cinque guardiani). Banco di questa sessione: 4 core, 16 GB, swiftshader. «Sotto carico» = tre pagine insieme e CPU della pagina
rallentata 4 volte (nuovo aggancio `CPM_CPU_LENTO=4` di `lib/harness.mjs`, vedi §6).

Esito per guardiano in una riga — dettagli nelle sezioni:

| guardiano | sul runner, prima | causa | dove si ripara |
|---|---|---|---|
| `partita2d-297` | rosso 3/3 corse, entrambi i formati | attesa a tempo fisso (2,2 s di parete) su un effetto che dura 1,6 s + un fotogramma | sonda |
| `ingresso-285` | rosso 1/3 (2,32 u/s, tetto 2,3) | **difetto del gioco**: nel tunnel la posizione stava un fotogramma indietro rispetto al tempo di scena | gioco (src/12) + sonda |
| `ricevente-424` | rosso 1/2 (quota 0,56, minimo 0,6) | lettura misurata in tempo di parete (2,5 s) invece che di scena | sonda |
| `volo-482` | rosso 3/3 corse | campioni non ancora disegnati giudicati come scena; corpi non pronti → scena giocata alla cieca; tetti fissi | sonda + harness |
| `passaggio-476` | rosso 3/3 corse (B, C, D, E) | quattro difetti della sonda (uno nato dal giro 490) + 25 s di parete per minuto sul banco | sonda + lib |

## 1. `partita2d-297` — il lampo del gol giudicato con una sleep

**Prima (runner):** 3 corse su 3 rosse, telefono e PC, sempre «A: lampo non spento dopo 2,2 s», con la lettura del lampo a `ms 0`.

**Causa misurata.** Il lampo degli spalti è un effetto a tempo reale del campo 2D (src/15: acceso finché `ora−G7.t < 1600` ms di
`performance.now`, spento al primo fotogramma DOPO). La sonda leggeva il lampo al primo fotogramma acceso, dormiva 2.200 ms di
parete e poi pretendeva `spento`. Ma «spento» arriva al primo fotogramma dopo 1,6 s, e sotto carico fra due fotogrammi passano
0,3–1,3 s. Misurato con un osservatore a fotogrammi (CPU ×6, tre pagine): lampo acceso **1.878–2.286 ms** di pagina dal primo
fotogramma acceso al primo spento, buco massimo fra fotogrammi **523–1.311 ms**. Una sleep di 2,2 s dal fotogramma acceso è sul filo
per costruzione; sul runner (lettura a `ms 0`, cioè proprio sul primo fotogramma) cadeva sempre.

**Correzione (sonda).** Un osservatore rAF nella pagina annota primo fotogramma acceso, primo spento e buco più lungo; la sonda
**aspetta l'evento** «spento» (tetto 15 s solo per non appendersi). Verde: acceso al massimo 2.000 ms di pagina + il buco più lungo
(un fotogramma lento non è un lampo lungo). La soglia dei 2 s del giro 92 resta; se l'evento non arriva: «non giudicato» con
fotogrammi e fasi visti.

## 2. `ingresso-285` — un difetto vero del gioco nel tunnel

**Prima (runner):** 1 corsa su 3 rossa: «un corpo in quadro va a 2,32 u/s (tetto 2,3) a 1,1 s di scena» (le altre: 2,20).

**Causa misurata.** Sul banco ogni fotogramma ha dt 0,05 (tetto) e la sonda legge sempre 2,20 esatti. Con un dettaglio della finestra
peggiore aggiunto alla sonda (`vmaxDett`) il passo è risultato nel **tunnel** (x fermo, solo z). In `animWalk` (src/12) la colonna
nel tunnel si metteva a `_z411(mesh, walkT)` con `walkT` di PRIMA dell'incremento, mentre chi cammina fuori avanza `v·dt` nello
stesso fotogramma e il testimone registra `walkT` di DOPO: la posizione stava un fotogramma indietro. A dt costante l'errore si
annulla; quando un fotogramma breve segue uno lungo (runner conteso) il passo disegnato diventa 2,2 × (1 + Δdt/finestra):
**2,32** sul runner, **2,51** sul banco con dt reali (`__CPM_DTREAL`). Non è solo la sonda: è il passo che il giocatore vede a
schermo su un telefono che perde fotogrammi.

**Correzione (gioco, src/12 + ricomposto).** Nel tunnel la posizione è `_z411(mesh, walkT + dt)` (dove sarà a fine fotogramma, come
chi cammina fuori). Rosso `__CPM_NO_G503` = posizione di prima. Aggancio di sola prova `__CPM_DTALT503` (solo sotto `cpmtest`): dt di
scena alterno 1/60 · 0,1 a ogni fotogramma del gioco.
**Sonda:** due bracci nuovi `verde503` / `rosso503` con dt alterno; `rosso503` deve passare il tetto. Due tentativi scartati, dichiarati
nel commento: dt reale (sotto carico pesante tutti i fotogrammi oltre 0,3 s → dt costante → rosso invisibile, 2,2 in 1 corsa su 2) e
alternanza fatta da un osservatore rAF esterno (non garantita fotogramma per fotogramma: 2,2 in 2 corse su 3).
**Misura del rimedio:** dt alterno, stesso numero di fotogrammi (274): verde503 **2,20**, rosso503 **2,51**.

## 3. `ricevente-424` — la lettura misurata in tempo di parete

**Prima (runner):** rosso su una corsa, verde sull'altra: «gi3/2 ricevente nel quadro solo per 0,56 della lettura» (minimo 0,6), col
ricevente nel quadro a fine lettura.

**Causa misurata.** La sonda (via `gioca` di misura-364) leggeva per `sleep(2500)` di parete. Sul runner sono pochi fotogrammi di scena
(dt tappato a 0,05), e nei primi la camera si sta assestando: la quota dipendeva dalla velocità della macchina. Con la lettura in
tempo di scena, sotto carico, la stessa scena nella stessa posizione del runner (ricevente a 43; −2,1) dà **0,89 su 54 fotogrammi
(2,6 s di scena)**. Anche l'introduzione forzata durava 2.200 ms di parete (`setTimeout` del gioco): 46–47 fotogrammi dopo la
correzione, prima un numero che dipendeva dalla macchina.

**Correzione (sonda).** `gioca(…, { letturaScena: true })` (opzione nuova, gli altri chiamanti non cambiano): introduzione e lettura
durano 2,2 s e 2,5 s di **tempo di scena** (`ck` del testimone `__CPM_F364`); l'introduzione la chiude la sonda col tasto del gioco
(Invio) quando il testimone ha contato i suoi 2,2 s. Una lettura che non arriva a 2,5 s è «non giudicata».
**Braccio rosso:** con la lettura lunga il solo «fuori dal quadro a fine lettura» nel rosso scendeva a 3–5 scene su 10, sul filo della
soglia 3. Il rosso ora si dimostra con la **stessa regola del verde** (PROCESSO, regola 5): una scena è un difetto se viola uno
qualunque dei tre criteri del verde. Soglia (≥3 su ≥8) invariata. Sotto carico: 4 · 5 · 7 · 6 scene col difetto (fuori a fine lettura
3 · 4 · 6 · 5).

## 4. `volo-482` — campioni mai disegnati, corpi non pronti, tetti di parete

**Prima (runner):** 3 corse su 3 rosse nel verde: «l'eroe vola: quota 0,280 u» su 1–2 campioni per scelta (1–3% dell'azione), e in
ogni scelta rossa la quota «in volo» è **identica al millesimo a quella del tocco** (0,280/0,280 · 0,282/0,282 · 0,298/0,298 ·
0,279/0,279). Sul banco della madre: «braccio rosso: punta — non giudicato: la catena non ha proposto la scelta · pugno al picco non
raggiunto · risolta nessuna azione».

**Cause misurate.**
1. Il testimone `__CPM_VOLA366` prende fase e scena dalle props React ma quota e ossa dall'ultimo fotogramma disegnato. Un campione
   preso dopo il cambio di scena e prima che il ciclo la disegni mescola la scena nuova col corpo del tocco: lo dicono i valori
   identici al tocco (nessun fotogramma in mezzo). Sul banco la finestra non si apre da sola (vedi «non verificato»); sotto carico
   compaiono invece 2–4 campioni per scelta presi sotto lo stacco nero o prima del disegno: nel verde nessuno ha il corpo alto, nel
   rosso 2–5.
2. La sonda aspettava i corpi (`__CPM_MXCLIP`) con un tetto di 90 s e poi **proseguiva alla cieca**: riprodotto sotto carico, braccio
   rosso «pallonetto» con **0 campioni** in 70 s e lo stesso messaggio del banco della madre.
3. Tetti di parete che decidevano: il ciclo durava sempre 70 s (la fine vera non veniva mai riconosciuta) e `openMatch` lanciava
   un'eccezione dopo 30 s di montaggio del provino («Timeout 30000ms exceeded» su scelte intere a carico pieno).

**Correzione (sonda + harness).** (1) un campione della scena nuova non ancora disegnata (`lsk` ≠ `sk`, stacco nero vivo, o contatore
dei fotogrammi del renderer fermo a quello del clic) non è della scena del tiro: si stampa a parte, non si giudica; un campione preso
nello stesso istante del clic entra sempre nella registrazione. (2) i corpi devono essere pronti (clip caricate E corpo dell'eroe nel
testimone) prima di forzare la scena; se non lo sono in 300 s, «non giudicato: corpi non pronti» esplicito. (3) la catena finisce
sull'**evento** che il giudizio legge (gesto visto e finito, o esultanza, o uscita dagli highlight; misurato ~22 s contro i 70 fissi),
tetto 300 s dichiarato; `openMatch` (harness) aspetta i ganci del provino fino a 120 s.

## 5. `passaggio-476` — rosso su tutte le corse: quattro difetti della sonda

Non era instabile: **3 corse su 3 rosse** sul runner con gli stessi quattro controlli, e oltre 25 minuti sul banco.

| controllo | sul runner | causa | correzione |
|---|---|---|---|
| B (velo e passo) | «1→salienti: velo -» | in salienti i minuti corrono a ~30 ms e la scena arriva 290 ms dopo il tocco; la sonda scartava i primi 300 ms → tratto vuoto | il tratto comincia dopo il campione del tocco (velo dal primo campione, +35 ms) |
| C («dopo la scena») | testo «» | dal **giro 490** nelle scene il tasto è solo icona: il testo sta nell'`aria-label` | si legge testo + `aria-label`, senza distinzione di maiuscole |
| D (minuto) | «indietro min 92→90» | al fischio il gioco scrive 90 di proposito (`cpmEv('fine',{min:90,minVero})` … `return 90`); in `ceremony`/`ended` il tabellone mostra FT/🏆 | il minuto si confronta solo dove è a schermo; il punteggio ovunque |
| E (sequenza) | «voce 0: attesaMs 990 · 1009» | `corpi232` è l'attesa dei corpi 3D in ms di **parete**, scritta solo se i corpi non erano pronti | `seq166` (lib/partita-166) toglie `corpi232` dalla sequenza |

**Banco:** con `deviceScaleFactor` 2 il gioco fluido 2D costava **~25 s di parete per minuto di gioco** (profilo CPU: 99% «(program)»,
cioè rasterizzazione e composizione native delle due tele grandi in software; JavaScript, DOM e animazioni stabili); con
`deviceScaleFactor` 1, stessa partita, **~2,5 s per minuto**. Il guardiano non giudica pixel (l'area del tasto è in px CSS): ora
`dsf 1` (tocco e `isMobile` restano), le foto restano a densità 2. Corsa completa sul banco: **607 s** (prima: oltre 25 minuti).
Sugli stessi dati della corsa: B salienti velo 8/8 e 6/6, ~30 ms/min; 2D velo 0%, campo 100%, 2.038 e 2.495 ms/min.

## 6. Strumento: `CPM_CPU_LENTO` (lib/harness.mjs)

`CPM_CPU_LENTO=<n>`: ogni pagina aperta dal browser di `launchBrowser` gira con la CPU rallentata n volte (CDP
`Emulation.setCPUThrottlingRate`). Senza la variabile niente cambia. Serve a riprodurre sul banco il runner conteso.

## 7. Prove sul build finale (impronta del file di gioco `20db46af597f…`, commit c1f1e5a e successivi: questi toccano solo sonde)

Condizioni: CPU della pagina ×4 per volo/ricevente/ingresso/partita2d; quattro-cinque pagine insieme (oltre le tre richieste: load
medio 9–14 su 4 core). `passaggio-476` gira tre partite intere: senza rallentamento artificiale ma sulla stessa macchina contesa.
Ogni corsa = guardiano intero, verde **e** rosso.

| guardiano | esito delle 5 corse consecutive | durata per corsa | rosso |
|---|---|---|---|
| `partita2d-297` | 5/5 verdi | 252–280 s | A, B e C cadono 5/5 |
| `ingresso-285` | 5/5 verdi | 917–1.110 s | rosso (durata) 5/5; rosso503 nel tunnel **2,51** in 5/5, verde503 **2,20** in 5/5 |
| `volo-482` | 5/5 verdi (sonda definitiva, commit dfe9821) | 724–833 s | 5/5; nei 25 esiti del verde 0 campioni scartati col corpo alto; catena 19–96 s |
| `passaggio-476` | 5/5 verdi | 1.159–1.249 s | A e B cadono 5/5 |
| `ricevente-424` | prima serie: 4 verdi + 1 «non giudicato» (vedi sotto); seconda serie, CPU ×4 accanto alla catena del giro: **5/5 verdi** | 820–1.455 s | difetto in 4–7 scene su 9–10, 10/10 corse |

**`ricevente-424`, quinta corsa.** gi37/2, prima scena della prima pagina: «lettura di 2,3 s di scena (servono 2,5)». Il gioco chiude la
scelta con il timer del difensore (src/15, `durataEsitazione221`: 9/12/16 s **di parete**, scelta PO 7.916: «il difensore arriva
dopo che hai letto»); con 5 pagine e CPU ×4 la prima scena di una pagina nuova (compilazione degli shader) ha impiegato più di 9 s per
2,5 s di scena. La sonda lo dichiara «non giudicato» (regola 7) invece di giudicare una lettura più corta. Il timer non l'ho toccato
(è del gioco, deciso dal PO). Sul telefono 2,5 s di scena ≈ 2,5 s reali. Seconda serie di 5 (CPU ×4, accanto alla catena del giro e a
volo-482): 5/5 verdi.

**`volo-482`, ultima causa trovata durante le prove.** Nella catena del giro un braccio rosso è uscito «non giudicato» con la traccia
nuova `D:hl_result:miss`: il dribbling era stato risolto **fallito**. La sonda forzava la scena, dormiva 1.200 ms fissi e chiamava
`__CPM_RESOLVE`; con la scena non ancora in `hl_choose` il gioco ignora la risoluzione e dopo 9 s di parete il timer del difensore
risolve la giocata peggiore (reazione «miss», mai il pugno). Ora si risolve sull'evento `hl_choose` e si verifica nel registro
`__CPM_TIMELINE` che la risoluzione ci sia stata e sia riuscita; altrimenti «non giudicato» col motivo.

**Corse precedenti** (build intermedi, tenute come supporto): `partita2d-297` 5/5 + 3/3 a CPU ×6; `ricevente-424` 4/5 col codice
prima della lettura-introduzione in scena (rosso su gi69/1, vedi «non verificato»); `volo-482` 3/3 prima di scoprire i tetti di parete.

## 8. Catena del giro (`node ci-runner.mjs giro <i cinque>`, dentro il turno, build 7.999.221 del ramo)

Prima catena (sonde fino a c1f1e5a+88077d2, senza rallentamento artificiale, macchina contesa dalle campagne): **21/22 verdi**. Unico
rosso: `volo-482`, braccio rosso «piazzato» non giudicato — la causa del §7 (risoluzione a tempo fisso), corretta in dfe9821. Verdi:
ricevente-424 566 s · passaggio-476 982 s · ingresso-285 523 s · partita2d-297 259 s, e le 17 sentinelle (mappa-unica, test:logic,
save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237,
career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97).

Catena di conferma `node ci-runner.mjs giro volo-482` sulla sonda definitiva (dfe9821): **18/18 verdi** — volo-482 323 s, e le 17
sentinelle. Nota: la sentinella `battito-264` (non toccata da questo giro) è uscita **instabile** — rossa alla prima prova («divergenti
1 su 3 coppie»), verde alla seconda; nella prima catena era verde al primo colpo (581 s). Va censita da chi la possiede.

## 9. Cosa NON è verificato

- **Nessuna corsa su GitHub.** Tutte le prove sono sul banco di questa sessione; «sotto carico» è CPU ×4 emulata via CDP più pagine
  in parallelo, non il runner. Il treno dirà se basta.
- **`volo-482`, la finestra del runner non l'ho riprodotta.** I valori identici al tocco dicono «nessun fotogramma fra il tocco e il
  campione», ma sul banco (anche a CPU ×10) il cambio di scena viene applicato dentro il ciclo di disegno e un campione «scena nuova /
  corpo vecchio» non si è mai prodotto. Il filtro copre i tre modi possibili (chiave non ancora disegnata, stacco nero vivo, contatore
  dei fotogrammi fermo al clic); che sia QUELLO del runner è un'inferenza dai valori, non una misura.
- **`ricevente-424` gi69/1:** in una corsa intermedia (prima della correzione dell'introduzione) il ricevente stava a (43; −5,13), nel
  quadro per il 70% della lettura e fuori alla fine. La posizione del ricevente in gi69/1 varia anche su pagine nuove con introduzione
  e lettura identiche in tempo di scena (z 0,57 · −6,48 · −1,63): la variabilità è del gioco (allestimento della scena), non dei tempi
  della sonda. Nelle 10 corse successive gi69/1 è sempre verde. Se sia un difetto raro del gioco (ricevente del motore fuori campo
  inquadrato) non posso confermarlo.
- **`ricevente-424` al limite del carico:** con 5 pagine a CPU ×4 la prima scena di una pagina nuova può superare il timer di parete
  della scelta (9 s) → «non giudicato». È il comportamento giusto della sonda, ma su un runner più lento di questo banco può ricapitare.
- **`passaggio-476`:** la soglia B dei salienti è ora relativa al passo 2D misurato nella corsa; su una macchina scarica coincide con
  quella di prima (400 ms/min). Che il fischio finale scriva 90 è un comportamento del gioco documentato nel codice (7.999.132), non
  l'ho cambiato. Il costo di ~25 s per minuto a densità 2 sul banco è dell'ambiente (rasterizzazione software): sul telefono non l'ho
  misurato.
- **`ingresso-285`:** la correzione del gioco è nel solo tratto del tunnel; il passo all'arrivo (scatto a 0,15 u, PO-197) non l'ho
  toccato. Non c'è prova sul dispositivo.
- **`CARRIER-MANAGER-AV.html` ricomposto** (src/12: correzione del tunnel + aggancio `__CPM_DTALT503`); `GAME_VERSION` non toccata
  (rilascio automatico del vagone). Il gate 14/14 (`validate-situations`) non l'ho eseguito: la catena scelta dal giro è quella del
  `ci-runner giro`.

## 10. File toccati

`src/12-three-match-view.jsx` (+ ricomposto) · `tests/visual/{partita2d-297,ingresso-285,ricevente-424,volo-482,passaggio-476,misura-364,misura-482}.mjs` ·
`tests/visual/lib/{harness,partita-166}.mjs` · questo rapporto. Le foto in `docs/collaudo-grafico` e `docs/governo/STABILITA.json`
riscritte dalla catena sono state ripristinate (non fanno parte del lavoro).
