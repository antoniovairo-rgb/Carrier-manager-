# Rapporto del giro 560 — secondo gruppo di attese fisse prima di leggere il salvataggio (PO-749)

Base: `main` a `58662cf`. Ramo: `sviluppo/giro560-attese-2`. Giro di **controlli**: solo `tests/visual` (nessun file di `src/`,
nessun `CARRIER-MANAGER-AV.html`, `GAME_VERSION` invariata, `docs/governo` non toccato, `lib/harness.mjs` non toccato).

Voce PO-749, seguito di PO-532 dal giro 543: «restano 56 attese fisse in 29 file fuori archivio prima di leggere il salvataggio;
classifica-194 non rimisurato». Regola 4 di `docs/governo/PROCESSO.md`: si attende un evento, mai un tempo fisso.

## 1. Censimento su main (rilevatore di attese-543)

`CPM_CENSIMENTO=1 npm run attese-543` su `58662cf`: **55 attese in 28 file** in cima a `tests/visual` (il 29° file del rapporto 543
era `lib/banco-v2.mjs`, che il censimento non legge). Fra questi, **14 file sono guardiani con una riga nella MAPPA**; gli altri 14
sono sonde e test fuori dal treno (`misura-*`, `save-monotonic`, `double-tap`, …) più `ingresso-294`, che non ha riga.

**Tre falsi positivi del rilevatore.** La regola «aiutante che legge il salvataggio» guardava le 4 righe dopo una definizione e
attraversava la definizione successiva: `testoSchede` (rassegna-200), `ok` (rassegna-202) e `dismiss` (testata-209) «leggevano» il
salvataggio perché la riga sotto era `const storia = …` o `const pClub = …`. Corretto in `lib/attese-543.mjs`: il corpo di un
aiutante finisce alla definizione successiva scritta in colonna 0 (spento con `CPM_NO_G560=1`). Le 20 attese della fotografia del
giro 543 si ritrovano tutte (20/20). Dopo la correzione su main: **52 attese in 27 file**.

## 2. Controlli riparati: 23 attese in 12 file

Scelti i guardiani della MAPPA, escluso `assist-nome-98` (7 righe di MAPPA, ma ~2.960 s a corsa: la prova prima/dopo costava da sola
più di tutto il resto; resta aperto).

| controllo | attese su main | ora |
|---|---|---|
| `classifica-194` | r.41 `sleep(1500)` prima di leggere la giornata | salvataggio allineato e fermo |
| `calendario-nazionale-test` | r.30, r.34 `sleep(1500)` | salvataggio del calendario generato / della bonifica |
| `presentazione-214` | r.33 `sleep(2500)` | salvataggio di presentazione e partita |
| `presentazione-522` | r.24 `sleep(1500)` · r.30 `sleep(2000)` · r.38 `sleep(3500)` | patch: almeno una scrittura dopo (`dopo`); Simula: sala a schermo **o** scrittura dopo il clic, poi finestra voluta di 2 s (vedi sotto); fine: scrittura dopo le risposte se la sala c'era |
| `sequenza-483` | r.84 `sleep(900)` (passo del ciclo) prima della lettura finale | salvataggio allineato prima della lettura |
| `ritiro-489` | r.65 `sleep(1800)` · r.69 `sleep(900)` · r.73 `sleep(1800)` | salvataggio della scelta; «Testa bassa» atteso a schermo (`waitForFunction`) invece di 900 ms |
| `rassegna-200` | r.92 `sleep(400)` prima di contare le partite salvate | salvataggio allineato prima del conteggio |
| `rassegna-224` | r.126 `sleep(1200)` dopo la partita | salvataggio della partita chiusa |
| `anteprima-230` | r.33 `sleep(600)` · r.57 `sleep(1200)` | idem |
| `avviso3d-209` | r.79 `sleep(3000)` · r.108 `sleep(800)` · r.115 `sleep(8000)` · r.120 `sleep(4000)` | ricarica: radice montata + salvataggio; la lettura «subito dopo il tocco» ora guarda solo l'avviso a schermo (il salvataggio lì non serviva) |
| `simula-215` | r.102 `sleep(8000)` · r.121 `sleep(4000)` | ricarica: radice montata + salvataggio |
| `testata-209` | r.45 `sleep(1500)` · r.95 `sleep(1500)` | salvataggio della firma |

**Attese che restano, dichiarate come durate volute** (non sono attese del salvataggio, sono ciò che il controllo giudica):
`avviso3d-209` 3 s («l'avviso RESTA») e 8 s («conta una volta anche dopo altri 8 s», intestazione) · `simula-215` 8 s (stessa
regola) · `presentazione-522` 2 s dopo Simula (il verde giudica che la settimana **non** avanzi a sala aperta: un non-evento si
osserva per una finestra). In tutti e quattro i casi la lettura del salvataggio che segue aspetta comunque l'evento.

**Un errore mio trovato dalla prova:** nella prima stesura di `presentazione-522` l'attesa dopo «Simula» tornava subito nel braccio
rosso (la simulazione parte un istante dopo il clic): «durante» leggeva settimana 38 contro 39 di main. L'esito finale era lo
stesso, ma la lettura no: corretto aspettando sala **o** scrittura, e rifatto (2 corse, «durante» 39 come main). In `avviso3d-209`
avevo tolto la lettura `via` credendola inutilizzata: è usata nel messaggio, il controllo si è rotto (`ReferenceError`, exit 1);
ripristinata come lettura del solo avviso e rifatto (verde 36/36).

## 3. Prova: stesso esito prima e dopo

Banco: sessione cloud, 4 core. Prima = worktree su `58662cf`, dopo = questo ramo; le due catene sono girate in parallelo.
**N = 1 corsa per controllo** (ogni controllo fa da sé verde e rosso, tranne classifica-194 col suo `CPM_RED=1`); presentazione-522
ha 2 corse in più dopo la correzione. Durate in secondi di parete.

| controllo | prima | dopo | esito |
|---|---|---|---|
| classifica-194 verde | 0 · 262 | 0 · 267 | `✅ classifica-194 verde` = |
| classifica-194 rosso | 0 · 253 | 0 · 254 | `✅ ROSSO come atteso` = |
| calendario-nazionale | **1** · 32 | **1** · 25 | FALLITO (3), stesse tre righe B = (rosso già dichiarato) |
| presentazione-214 | 0 · 30 | 0 · 25 | verde e rosso visibile = |
| presentazione-522 | 0 · 31 | 0 · 26 · 27 | verde e rosso visibile = (letture identiche dopo la correzione) |
| sequenza-483 | 0 · 159 | 0 · 159 | verde e rosso visibile = |
| ritiro-489 | 0 · 115 | 0 · 112 | verde e rosso visibile, 13/12 corpi = |
| avviso3d-209 | 0 · 203 | 0 · 208 | VERDE 36/36 + ROSSO bocciato = |
| anteprima-230 | 0 · 129 | 0 · 126 | VERDE 3/3 + rosso bocciato = |
| rassegna-224 | 0 · 257 | 0 · 256 | VERDE 12/12 + rosso bocciato = |
| simula-215 | 0 · 239 | 0 · 225 | VERDE 21/21 + rosso bocciato = |
| testata-209 | 0 · 589 | 0 · 583 | verde e rosso visibile = |
| rassegna-200 | 0 · 327 | 0 · 328 | VERDE 14/14 + rosso bocciato = |
| rassegna-202 (non toccato, solo il rilevatore) | **1** · 339 | **1** · 340 | `✗ rosso 472 bocciato a 360x640: 1,29 schermi` identico |

- **Esito identico in tutte le 14 coppie**; nessuna lettura «non giudicata» nelle corse del dopo.
- **Tempi delle attese** (`CPM_T543=1`): da 3-7 ms dove il salvataggio era già fermo (anteprima, rassegna-224/200, calendario) a
  ~1,3-1,4 s dove c'era una scrittura in corso (presentazione-522, ritiro, simula, ricariche); massimo **1.786 ms**
  (classifica-194, contro i 1.500 fissi di prima: lì la lettura a tempo fisso arrivava prima del salvataggio fermo). Le corse di
  sequenza-483 e testata-209 lanciano se stesse in un processo figlio e il riepilogo dei tempi non arriva al padre: non posso
  confermarne i tempi, solo l'esito.
- **Rossi trovati, non miei:** `calendario-nazionale` è rosso su main (card «prossima partita» non trovata; già in
  `ROSSI-DICHIARATI`). `rassegna-202` è rosso su main e sul ramo allo stesso modo (braccio rosso 472: 1,29 schermi contro tetto 1,3,
  quindi il rosso non viene bocciato) e **non** è in `ROSSI-DICHIARATI`: lo segnalo alla madre.
- **Onestà:** una corsa per braccio non dimostra che i controlli siano diventati più stabili; dimostra che l'esito non cambia e che
  la lettura ora dipende dall'evento.

## 4. classifica-194 rimisurato

Su main `58662cf`: **verde** (eroe e avversario uguali alla ricostruzione, GF−GS di lega 0 → 0, nessun avviso) e **rosso
riconosciuto** (`__CPM_NO_CL194`: avversario non trovato, GF−GS 0 → −4). Stesso esito sul ramo. Il «0/3 rosso» del giro 395 non
si riproduce oggi. Nota: fra le due corse verdi il punteggio della giornata è diverso (avversario 55-47 contro 54-45): la partita
dal vivo non dà lo stesso risultato a ogni corsa, il controllo lo ricostruisce ogni volta e resta verde.

## 5. Guardiano `npm run attese-543` (statico, meno di 1 s)

Stessa riga di MAPPA (`src/18-|src/10-`), script npm che nomina anche `fixtures/attese-560-prima.json`. `npm run mappa-unica` verde.

- **Verde** (exit 0): A nessuna attesa fissa prima di una lettura nei **22** controlli · B ognuno importa la lib e la chiama · C lib
  (non giudicato = codice 1; quiete 700 > debounce 600 di src/18) · D fotografie: 20/20 (giro 543) e **23/23** (giro 560, main
  `58662cf`) · **E** nuovo: su un esempio scritto nel guardiano la lettura di `storia` non passa a `testoSchede` · **F** nuovo:
  censimento fuori dai 22 controlli **≤ 29** (oggi 29 in 15 file): un'attesa fissa nuova prima di una lettura fa rosso.
- **Rosso** `CPM_NO_G543=1`: A si giudica sulle due fotografie → exit 1, 22 difetti (uno per controllo).
- **Rosso** `CPM_NO_G560=1`: rilevatore di prima → exit 1 (rassegna-200 r.68 e testata-209 r.53 tornano «attese», E trova 2 letture,
  F 30 > 29).

## 6. File toccati

- `tests/visual/lib/attese-543.mjs` (limite del corpo di un aiutante), `tests/visual/attese-543.mjs` (22 controlli, D/E/F),
  nuovo `tests/visual/fixtures/attese-560-prima.json`, `tests/visual/package.json` (argomenti dello script `attese-543`);
- i dodici controlli: solo le attese prima delle letture e l'import;
- questo rapporto.

Non toccati: gioco, `GAME_VERSION`, `docs/governo`, `ci-runner.mjs`, `lib/harness.mjs`.

## 7. Cosa resta aperto

- **29 attese in 15 file** fuori dai controlli riparati: `assist-nome-98` (guardiano della MAPPA, 1 attesa, ~50 min a corsa),
  `ingresso-294` (3, senza riga di MAPPA), e le sonde/test fuori dal treno (`save-monotonic` 7, `misura-205` 4, `recovery-competition`
  2, `retire-announce` 2, `double-tap` 2, `c140-ricarica`, `home-colori-106`, `misura-229/481/489`, `pending-mr-durable`,
  `playing-mdref`, `probe-squalifica-273`). Le attese di `save-monotonic` misurano l'ordine delle scritture e alcune sono volute.
- `rassegna-202` rosso identico su main (sopra): da dichiarare o riparare in un giro suo.
- Il tetto F (29) fa rosso se un altro giro aggiunge un'attesa fissa prima di una lettura del salvataggio in qualunque script di
  `tests/visual`: è voluto, ma un giro in parallelo (557, 558) potrebbe incontrarlo.
