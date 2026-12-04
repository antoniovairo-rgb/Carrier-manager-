# Rapporto del giro 543 — attese fisse prima di leggere il salvataggio (PO-532)

Base: `main` a `a28b61d` (7.999.238). Ramo: `sviluppo/giro543-attese-salvataggio`. Giro di **controlli**: il gioco non è
toccato (nessun file di `src/`, nessun `CARRIER-MANAGER-AV.html`, `GAME_VERSION` invariata, `docs/governo` non toccato,
`lib/harness.mjs` non toccato per non pestare il giro 541).

Voce PO-532 (dubbio 2 del giro 273), parole del PO: «controlli che leggono il salvataggio dopo un'attesa fissa (come
infortunio-263 e squalifica-222) → Sì, censire e riparare». Regola 4 di `docs/governo/PROCESSO.md`: si attende un evento,
mai un tempo fisso.

## 0. Il giro 395 e perché non è stato unito

Il giro 395 (ramo `sviluppo/giro395-attese`, ultimo commit `bc634c6`) aveva fatto lo stesso lavoro su `872aba4`, 308 commit
prima di main, e non è mai arrivato su main. Non l'ho unito: ho verificato che i sette controlli che toccava sono **identici**
fra `872aba4` e main (`git diff --stat` vuoto su tutti e sette), quindi le sue modifiche si applicano senza adattamenti; ho
controllato di nuovo su main le due premesse su cui si regge la sua funzione d'attesa (`storage.save` in src/08 scrive
`{...d, savedAt, saveVersion}` col giocatore così com'è; l'autosave di src/18 ha ancora il debounce di 600 ms) e ho riportato
solo quei sette file, la funzione e il guardiano, con i nomi rifatti `543`. Non ho riportato la sua riga di MAPPA né il suo
script npm (ci-runner e package.json su main sono cambiati: le righe le ho riscritte a mano) né la sua fotografia del prima
(rigenerata da main).

## 1. Censimento su main

Strumento: il rilevatore `censisciAttese543` di `tests/visual/lib/attese-543.mjs` (lo stesso del giro 395), lanciabile con
`CPM_CENSIMENTO=1 npm run attese-543`. Conta come attesa fissa prima di una lettura del salvataggio una riga che legge
`localStorage.getItem('cpm-v3')` (o chiama un aiutante del file che lo legge) con un `sleep(N)`/`waitForTimeout(N)` sulla
stessa riga o nelle due righe di codice precedenti, senza un ciclo, un `waitForFunction` o un'attesa dell'evento in mezzo.
È un'euristica a righe: trova i casi scritti come nei controlli del repo, non dimostra l'assenza di ogni attesa.

**Main `a28b61d`, tutto `tests/visual` (sottocartelle comprese): 140 attese in 75 file.**

- 64 attese in 36 file stanno in `tests/visual/archivio/` (sonde archiviate, fuori da ogni catena): non toccate.
- 76 attese in 39 file fuori dall'archivio. Di queste **20 in 10 file sono riparate** in questo giro (sezione 2).
- Dopo il giro: **120 attese in 65 file**, di cui 56 in 29 file fuori dall'archivio (sezione 6).

## 2. Controlli riparati (20 attese in 10 file)

| controllo | attese su main | che cosa aspettava | ora |
|---|---|---|---|
| `infortunio-263.mjs` | r.100 `sleep(500)` (+ il ciclo a 4 campi del giro 270 e `sleep(900)`) | settimana vissuta / simulazione salvata | evento, giro 395 |
| `investimento-223.mjs` | r.72 `sleep(900)` · r.80 `sleep(250)` · r.87 `sleep(1500)` · r.109 `sleep(250)` · r.111 `sleep(5000)` | puntata, fine stagione, rollover | evento, giro 395 |
| `meta-conto-265.mjs` | r.57 `sleep(900)` | puntata di metà conto | evento, giro 395 |
| `svincolato-264.mjs` | r.82 `sleep(600)` · r.91 `sleep(900)` | gara iniettata, settimana simulata | evento, giro 395 |
| `simulata-272.mjs` | r.39 `sleep(1500)`+`sleep(900)` | settimana simulata, dashboard | evento, giro 395 |
| `rinnovo-270.mjs` | r.43/67 `sleep(800)` · r.45/69 `sleep(1500)` | firma, stagione nuova | evento, giro 395 |
| `euro-attesa-181-test.mjs` | r.30 `sleep(700)` | passo di carriera | evento, giro 395 |
| `stat-279.mjs` | r.42 `sleep(1200)` · r.79 `sleep(900)` · r.82 `sleep(800)` | carriera aperta, stagione nuova, passo (il commento diceva «l'autosave è differito di 600 ms») | **nuovo** in questo giro |
| `spogliatoio-182.mjs` | r.39 `sleep(1500)` | caricamento migrato salvato | **nuovo** |
| `salienti-229.mjs` | r.94 `sleep(1500)` | partita chiusa e salvata | **nuovo** |

`squalifica-222` (l'altro esempio del PO) era già stato riparato nel giro 273 (ciclo sull'allineamento) e il rilevatore non lo
segnala: non toccato.

**La funzione** (`tests/visual/lib/attese-543.mjs`, scritta nel giro 395): aspetta che il giocatore in `cpm-v3` sia
**identico** (JSON intero) alla copia viva `__CPM_CAREER.snapshot()`; con l'opzione `dopo`, che ci sia stata almeno una
scrittura di `cpm-v3` dopo l'azione (contata avvolgendo `Storage.prototype.setItem` nella pagina, il gioco non è toccato);
che nessuna scrittura arrivi da 700 ms (debounce 600 + margine). Tetto 15 s solo per non appendersi: se scade la lettura è
«non giudicata», stampata per ultima, codice 1. `dopo` si usa solo quando l'azione cambia di sicuro il giocatore (nel giro
395 pretenderlo sull'ultimo passo della stagione dava 2 corse su 3 «non giudicate»). Nei tre controlli nuovi: `dopo` sul
passo e sul rollover di stat-279 (cambiano sempre settimana o stagione); niente `dopo` in spogliatoio-182 (nel rosso la
migrazione può non cambiare nulla) e in salienti-229 (la scrittura della partita può essere già avvenuta durante la chiusura).

## 3. Prova: stesso esito prima e dopo

Banco: sessione cloud, 4 core. Il prima gira su un worktree a `a28b61d`, il dopo su questo ramo; i due bracci girano in
parallelo sullo stesso controllo (stesso carico). N = 2 corse per braccio verde, 1 corsa per braccio rosso. Durate in secondi
di parete.

| controllo | prima (verde) | dopo (verde) | esito verde | rosso prima | rosso dopo |
|---|---|---|---|---|---|
| infortunio-263 | 91,4 · 107,0 | 115,5 · 113,2 | 2/2 = 2/2 | 11 falliti | 11 falliti |
| investimento-223 | 140,4 · 134,4 | 156,8 · 152,4 | 2/2 = 2/2 | 13 falliti | 13 falliti |
| meta-conto-265 | 26,1 · 25,6 | 28,4 · 29,0 | 2/2 = 2/2 | 7 falliti | 7 falliti |
| svincolato-264 | 61,6 · 62,8 | 67,4 · 66,8 | 2/2 = 2/2 | 3 falliti | 3 falliti |
| simulata-272 | 8,2 · 8,0 | 11,9 · 12,1 | 2/2 = 2/2 | rosso | rosso |
| rinnovo-270 | 31,1 · 31,1 | 33,4 · 33,2 | 2/2 = 2/2 | rosso (`=1` e `=b`) | rosso (`=1` e `=b`) |
| euro-attesa-181 | 8,8 · 8,7 | 17,0 · 13,0 | 2/2 = 2/2 | «ROSSO come atteso» | «ROSSO come atteso» |
| stat-279 | 41,2 · 41,3 | 69,9 · 70,3 | 2/2 = 2/2 | FAIL varietà 2/20 | FAIL varietà 2/20 |
| spogliatoio-182 | 13,7 · 13,8 | 13,5 · 13,3 | 2/2 = 2/2 | 13 ok · 2 ko | 13 ok · 2 ko |
| salienti-229 (fa verde e rosso insieme) | 159,4 · 159,0 | 153,4 · 157,3 | VERDE PASSA + ROSSO CADE, 2/2 | — | — |

- **Esito**: identico in tutte le 40 corse verdi e le 22 rosse (stesso codice d'uscita, stessa riga di verdetto, stesso
  numero di controlli falliti nei rossi). Nessuna lettura «non giudicata» in nessuna corsa del dopo, rossi compresi: la
  funzione non ha nascosto né cambiato un rosso vero.
- **Durata**: da +0 a +29 s per corsa. Il costo maggiore è stat-279 (+29 s: 46 attese, una per passo, mediana 1448 ms
  contro gli 800 ms fissi di prima). salienti-229 e spogliatoio-182 non costano nulla (lì il salvataggio era già fermo:
  attese di 4-7 ms in salienti).
- **Tempi delle attese riuscite** (`CPM_T543=1`, prima corsa del dopo): infortunio 22 attese, mediana 1448 ms, massimo 1771 ·
  investimento 33, 1153/1494 · rinnovo 10, 1364/1868 · euro-attesa 5, 2639/3193 · stat-279 46, 1448/1838 · svincolato 16,
  836/1360 · simulata 2, 1350 · spogliatoio 3, 1346 · meta-conto 12, 13/1360 · salienti 2, 4/7. **Otto attese su 151
  superano 1,5 s** e in euro-attesa-181 il massimo è 3,2 s contro i 700 ms fissi di prima: lì la lettura a tempo fisso
  arrivava prima che il salvataggio fosse fermo.
- **Onestà**: due corse non dimostrano che i controlli siano diventati più stabili (il difetto che PO-532 cerca usciva circa
  3 volte su 10 in infortunio-263, giro 270). Dimostrano che l'esito non cambia e che la lettura ora dipende dall'evento.

## 4. Guardiano `npm run attese-543` (statico, meno di 1 s)

Nella riga della MAPPA `src/18-|src/10-` (la stessa di infortunio-263 e squalifica-222; il guardiano legge il debounce da
src/18). Lo script npm nomina anche la lib e la fotografia, così il trenino li assegna a lui. Misurato con
`node tools/trenino-317.mjs scegli` sul commit del giro: **trenino di 29 guardiani, nessun file scoperto**.
`npm run mappa-unica`: verde col verde, rosso con la mappa vecchia.

- **Verde** (exit 0): A nessuna attesa fissa prima di una lettura nei 10 controlli · B ognuno importa la lib e chiama
  `attendiSalvataggio543` · C la lib forza il codice 1 con «non giudicato» per ultimo, e la quiete (700) supera il debounce
  letto da src/18 (600) · D il rilevatore non è cieco: sulla fotografia di main ritrova 20 attese su 20.
- **Rosso** `CPM_NO_G543=1`: A si giudica sulla fotografia di main (`fixtures/attese-543-prima.json`, solo gli intorni):
  **exit 1, 10 difetti**, motivo stampato per ultimo.

## 5. File toccati

- nuovi: `tests/visual/lib/attese-543.mjs`, `tests/visual/attese-543.mjs`, `tests/visual/fixtures/attese-543-prima.json`;
- `tests/visual/package.json` (script `attese-543`), `tests/visual/ci-runner.mjs` (`'attese-543'` nella riga `src/18-|src/10-`);
- i dieci controlli: solo le attese prima delle letture e l'import;
- questo rapporto.

Non toccati: gioco, `GAME_VERSION`, `docs/governo`, `lib/harness.mjs` (giro 541), i controlli della parata (giro 544).

## 6. Cosa resta aperto

Fuori dall'archivio restano **56 attese in 29 file**, non riparate in questo giro. Le divido per motivo, senza averle
misurate una per una:

- **guardiani lunghi** (costo della prova prima/dopo): `assist-nome-98` (~50 min a corsa), `simula-215`, `avviso3d-209`,
  `anteprima-230`, `rassegna-200/202/224`, `presentazione-214/522`, `testata-209`, `ritiro-489`, `sequenza-483`,
  `calendario-nazionale`, `ingresso-294`. In gran parte leggono il salvataggio dopo una attesa di **scena** (partita,
  cerimonia, racconto), non dopo un'azione di carriera: lì l'evento giusto è la fine della scena, non (solo) il salvataggio
  allineato, e va scelto caso per caso.
- **`classifica-194`**: nel giro 395 era rosso anche sulla base (0/3, ~500 s a corsa); non l'ho rimisurato su main.
  Non posso confermare se oggi è verde.
- **sonde e test fuori dal treno** (`misura-*`, `probe-squalifica-273`, `c140-ricarica`, `lib/banco-v2.mjs`, `double-tap`,
  `home-colori-106`, `pending-mr-durable`, `playing-mdref`, `recovery-competition`, `retire-announce`, `save-monotonic`):
  non giudicano rilasci. `save-monotonic-test` misura proprio l'ordine delle scritture e alcune sue attese sono volute.
- L'elenco aggiornato dei file in cima a `tests/visual` lo stampa `CPM_CENSIMENTO=1 npm run attese-543` (non scende in
  `archivio/` né in `lib/`).

Proposta per il PO: un giro successivo sui guardiani di scena del treno (il primo gruppo), con un'attesa sulla fine della scena
oltre al salvataggio.
