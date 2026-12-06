# Rapporto del giro 689 — terzo gruppo di attese fisse prima di leggere il salvataggio (PO-749)

Base: `main` a `ee6e6ed0` (7.999.264). Ramo: `sviluppo/giro689-attese-fisse`. Giro di **controlli**: solo `tests/visual` (nessun file di
`src/`, nessun `CARRIER-MANAGER-AV.html`, `GAME_VERSION` invariata, `docs/governo` non toccato, `lib/harness.mjs` non toccato, quindi
nessun incrocio col giro 683).

Voce PO-749, seguito di PO-532 (giri 543 e 560): «restano 29 attese fisse in 15 file fuori archivio prima di leggere il salvataggio».
Regola 4 di `docs/governo/PROCESSO.md`: si attende un evento, mai un tempo fisso.

## 1. Misura su main

`CPM_CENSIMENTO=1 node attese-543.mjs` su `ee6e6ed0`: **30 attese in 16 file**, non 29 in 15. La trentesima è `misura-447.mjs`
(r.50 `sleep(3000)` prima di leggere la classifica), arrivata su main dopo il giro 560 con la ripresa del giro 447. Conseguenza:
**il guardiano `attese-543` era già rosso su main** (controllo F: 30 > tetto 29).

## 2. Cosa cambia: 30 attese in 16 file

| file | attese su main | ora si aspetta |
|---|---|---|
| `assist-nome-98` (MAPPA) | r.147 `sleep(900)` dopo «Accetta l'offerta» | scrittura dopo il clic, salvataggio allineato e fermo |
| `c140-ricarica` | r.22 `sleep(1800)` dopo le settimane | salvataggio allineato (contatore armato prima delle settimane) |
| `double-tap-test` | r.127 `sleep(1200)` · r.137 `sleep(2500)` | salvataggio fermo prima della scelta · scrittura dopo il doppio tocco |
| `home-colori-106` (npm) | r.113 `sleep(800)` | schermata d'avvio, nessuna carriera: script (`CLUBS`, `generateSeasonCalendar`) e salvataggio di prova presenti |
| `ingresso-294` | r.93 · r.98 · r.103 `sleep(900)` (tre letture dell'impronta) | tasto «Indietro» a schermo (o tetto: è il difetto che si giudica) + salvataggio fermo |
| `misura-205` | r.67 `sleep(2500)` · r.76 `sleep(2500)` (due letture) · r.80 `sleep(2000)` | carriera montata senza rassegna + salvataggio fermo · cerimonia in scena (`__CPM_PHASE()==='ceremony'`); la durata della cerimonia ora si misura dal comando invece di «+2,5 s» fissi |
| `misura-229` | r.44 `sleep(1500)` | scrittura dopo la chiusura della partita, salvataggio fermo |
| `misura-447` | r.50 `sleep(3000)` | scrittura dopo «Accetta» |
| `misura-481` · `misura-489` | r.55 · r.62 `sleep(1500)` | scrittura dopo «Testa bassa» |
| `pending-mr-durable-test` | r.103 `sleep(5000)` | giornata recuperata **nel salvataggio**, allineato e fermo (in più il passo 0, `sleep(2500)` non visto dal rilevatore: calendario salvato) |
| `playing-mdref-test` | r.129 `sleep(3500)` | scrittura dopo la settimana se simulata, salvataggio fermo |
| `probe-squalifica-273` | r.81 `sleep(600)` | scrittura dopo la coppa iniettata; salvataggio fermo anche sugli altri bracci prima di `prima` |
| `recovery-competition-test` | r.182 `sleep(6000)` · r.273 `sleep(3000)` | coppa committata dal recovery nel salvataggio · scrittura dopo il ritocco del morale |
| `retire-announce-test` | r.74 `sleep(1500)` · r.129 `sleep(2500)` | scrittura dopo il tocco (solo se il tasto c'era) |
| `save-monotonic-test` | r.83 · r.98 `sleep(4500)` · r.118 `sleep(6000)` · r.129 · r.140 `sleep(2500)` · r.162 · r.166 (fine del montaggio, F) | ramo nativo finto: nessuna scrittura in volo, l'ultima avviata porta lo stato vivo, ferme da 700 ms (il «lento» di A/E e del rosso finisce davvero prima della lettura); ramo browser (D, F): salvataggio allineato |

**Lib** (`lib/attese-543.mjs`): nuova `attendiEvento543(page, cond, {arg, tetto, motivo})` per le letture che non sono quelle di una
carriera montata (schermata d'avvio, cerimonia, bridge nativo finto): stesse regole di `attendiSalvataggio543` (tetto = «non giudicato»
stampato per ultimo, codice 1). Il rilevatore conta anche `attendiEvento543` come attesa dell'evento.

**Attese che restano, dichiarate:** le pause fra le patch di `save-monotonic` B (800 ms: costruiscono l'ordine delle latenze, non
precedono una lettura) e le attese dentro i cicli di sonda (passo del ciclo, non decidono). Non sono nel censimento.

**Un errore mio trovato dalla prova.** Nella prima stesura `misura-229` (e allo stesso modo `misura-205`, `c140-ricarica`,
`ingresso-294`, `double-tap-test`) chiamava l'attesa senza aver armato prima il contatore delle scritture: il salvataggio risultava
«fermo da sempre» e la lettura passava dopo 4 ms. Misurato con una sonda a 150 ms sul gioco vero: dopo la rassegna il giocatore cambia
ancora a **~0,3 s** (`scelte201`, la copia delle finestre) e si riscrive a **~0,9 s**. Corretto armando il contatore prima dell'azione;
`misura-229` ora aspetta 1.565 ms e legge dopo quella scrittura. I cinque file sono stati rifatti.

## 3. Prova: stesso esito prima e dopo

Banco: sessione cloud, 4 core. Prima = worktree su `ee6e6ed0`, dopo = questo ramo, in parallelo. **N = 1 corsa per lato** (tranne dove
detto). Durate in secondi di parete.

| controllo | prima | dopo | esito |
|---|---|---|---|
| save-monotonic-test | 0 · 85 | 0 · 74 | ✅ uguale riga per riga (rosso riprodotto 1111, A/E 2222, B 333, C, D, F) |
| double-tap-test | 0 · 55 | 0 · 53 | ✅ uguale (rifatto dopo la correzione) |
| playing-mdref-test | 0 · 47 | 0 · 46 | ✅ uguale |
| recovery-competition-test | 0 · 66 | 0 · 58 | ✅ uguale |
| pending-mr-durable-test | 0 · 29 | 0 · 24 | ✅ uguale |
| probe-squalifica-273 | 0 · 67 | 0 · 75 | `✅ VERDE squalifica-222` uguale; una riga diversa: voto della coppa simulata 6,3 contro 6,2 (partita simulata, non lettura del salvataggio) |
| c140-ricarica | 0 · 34 | 0 · 33 | uguale (vivo≠salvato 0, vivo≠ricaricato 1 su entrambi; rifatto dopo la correzione) |
| misura-447 | 0 · 79 | 0 · 66 | uguale |
| misura-481 · misura-489 | 0 · 32 · 61 | 0 · 32 · 62 | uguali (489: solo `heapMB` diverso) |
| home-colori-106 (verde) | 0 · 49 | 0 · 43 | uguale |
| misura-205 (telefono) | 0 · 209 | 0 · 201 | uguale (coppa vinta ai rigori, rassegna, carriera; cerimonie 18,0/23,6/9,8 s prima con «+2,5» fissi, 17,6/23,6/9,9 s dopo misurate dal comando) |
| misura-229 cup | 0 · 223 | 0 · 220 | partita identica; «differenze nello stato salvato» 0 prima, 8 e poi 6 dopo — **ma su main, rifatto due volte, 11 e 12**: sono sorteggi del gioco (giornalista, indiscrezione di mercato, fatica) fra due sessioni, non l'attesa |
| ingresso-294 | **1** · 325 | **1** · 317 · rifatto **1** | rosso su main e sul ramo per due difetti del braccio B verde in tutte e tre le corse («l'icona nell'ingresso non dice muto (null)», «in partita lo stato non e' lo stesso»); il braccio C verde «la partita dopo il rientro NON e' identica» è rosso nella corsa di main e nella prima del ramo, verde nella seconda: instabile, non dipende dalle letture del salvataggio. Impronte del salvataggio (`uguali.salvato`) vere in tutte le corse |
| retire-announce-test | **2** · 90 | **2** · 90 | rosso uguale su main: «(A) a 35 anni il wizard non propone la card del ritiro» e (H) sonda cieca; le due attese toccate qui non vengono raggiunte |
| assist-nome-98 | — | — | **non girato** (~50 min a corsa, come nel giro 560): non posso confermarne l'esito, solo il controllo statico |

- **Tempi delle attese** (`CPM_T543=1`): da 4-22 ms dove il salvataggio era già fermo a ~1,0-1,9 s dove c'era una scrittura in corso;
  massimo **3,46 s** (recovery H: il recovery committa a montaggio + 1,2 s, prima erano 6 s fissi) e **2,8 s** (rosso di save-monotonic,
  il lento da 2,5 s: prima 4,5 s fissi). Nessuna lettura «non giudicata» nelle corse del dopo.
- **Onestà:** una corsa per lato non dimostra che i controlli siano più stabili; dimostra che l'esito non cambia e che la lettura ora
  dipende dall'evento.

## 4. classifica-194 rimisurato (questo ramo)

- verde: `✅ classifica-194 verde` (lega GF−GS 0 → 0, nessun avviso), 275 s, attesa del salvataggio 1.800 ms;
- rosso `CPM_RED=1`: `✅ ROSSO come atteso` (avversario non trovato, GF−GS 0 → 1, 1 avviso), 274 s.

## 5. Guardiano `npm run attese-543` (statico, meno di 1 s)

Stessa riga di MAPPA (`src/18-|src/10-`); lo script npm nomina anche `fixtures/attese-689-prima.json`. `npm run mappa-unica` verde.

- **Verde** (exit 0): A e B ora su **38** controlli (B accetta `attendiEvento543` per i sedici) · **G** sulla fotografia di main
  `ee6e6ed0` il rilevatore ritrova **30/30** · **H** `attendiEvento543` registra «non giudicato» e chiude la ricerca del rilevatore ·
  **F** tetto del censimento sceso da 29 a **0** (oggi 0 in 0 file).
- **Rosso** `CPM_NO_G689=1`: i sedici file come su main → exit 1, 17 difetti (16 file + F 30 > 0).
- Rossi di prima invariati: `CPM_NO_G543=1` exit 1 (38 difetti), `CPM_NO_G560=1` exit 1 (5 difetti).

## 6. File toccati

`tests/visual/lib/attese-543.mjs`, `tests/visual/attese-543.mjs`, nuovo `tests/visual/fixtures/attese-689-prima.json`,
`tests/visual/package.json` (argomenti dello script), i sedici file della tabella, questo rapporto.

## 7. Cosa resta aperto

- `assist-nome-98`: modifica non provata dal vivo (costo della corsa).
- Il rilevatore è un'euristica a righe: in `pending-mr-durable-test` ha mancato due attese (passo 0, ora riparato; A1 `sleep(4500)` con
  salvataggio rotto, lasciato: lì il salvataggio non arriva mai per costruzione, l'evento giusto è il commit in memoria).
- Tetto F a 0: ogni giro che aggiunge un'attesa fissa prima di una lettura del salvataggio in `tests/visual` fa rosso `attese-543`. È voluto.

Voce nuova: `ingresso-294` è rosso su main: braccio B verde sempre («icona nell'ingresso non dice muto», stato audio diverso in
partita) e braccio C verde instabile («la partita dopo il rientro NON e' identica», 39 eventi contro 39 ma sequenza diversa, 2 rossi su
3 corse); non ha riga di MAPPA. Da dichiarare o riparare in un giro suo.

Voce nuova: `retire-announce-test` è rosso su main (exit 2: «a 35 anni il wizard non propone la card del ritiro», manca «Il giorno
dell'addio», battute del presidente non lette). Da riparare in un giro suo.

Voce nuova: `misura-229` confronta lo stato salvato di due sessioni diverse e trova 6-12 differenze anche su main (sorteggi non seminati:
giornalista dell'intervista, indiscrezione di mercato, fatica). Il confronto «intera vs solo salienti» del salvataggio non è giudicabile
così: serve un seme comune o l'esclusione dei campi sorteggiati.
