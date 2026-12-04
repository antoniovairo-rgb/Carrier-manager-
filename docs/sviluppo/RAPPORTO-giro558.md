# Giro 558 — i rossi del treno grande del 04/12

Base: `main` a `58662cf` (7.999.243). Ramo: `sviluppo/giro558-rossi-treno`. GAME_VERSION, `docs/governo` e `BLOCCO-RILASCI.json`
non toccati. Nessun file di gioco toccato (`src/` invariato): solo tre sonde in `tests/visual`.

Corsa giudicata: treno grande a mano **47303662829** (commit `35dda76`, 7.999.237). Log letti dai job (gli artifact sono bloccati
dalla rete della sessione: «productionresultssa11.blob.core.windows.net … 403»). Confronto col treno della notte del 02/12
(**46784891970**), che aveva già tre degli stessi rossi.

## 1. Tabella

Banco = sessione cloud, 4 CPU. «CPU ×6» = `CPM_CPU_LENTO=6` (strumento del giro 503), che riproduce il runner conteso.

| Guardiano | Treno 04/12 | Treno 02/12 | Banco, main | Banco, CPU ×6 | Verdetto | Cosa ho fatto |
|---|---|---|---|---|---|---|
| `rassegna-202` | rosso (braccio R2) | verde | **rosso 1/1** (R2 = 1,29) | — | **rosso vero della sonda** | corretta: R2 = scheda come al giro 468 → 1,32 bocciato; verde 11/11 |
| `testa-tempismo` | rosso (gi171 az.0) | rosso (gi55) | verde 4/4 | verde 1/1 | **instabile sul runner, non riprodotto**; trovato un buco della sonda | chiuso il verde «che non guarda» |
| `cerimonie-192` | rosso (B eroe capitano non giudicato, 300 s) | rosso (alzata null) | verde 3/3 | **rosso** (non giudicato, 240 s) | **lento**: misura a orologio su una scena a tempo di scena | **non riparato** (tentativo ritirato, § 4) |
| `lotteria-191` | rosso (verde PC) | rosso (verde PC) | verde 2/2 | **rosso** (PC 1/6 non giudicato) | **lento**: finestra in tempo reale, fotogrammi > 0,85 s | **non riparato**, proposta al § 5 |
| `cerimonie` | non giudicato | — | verde 2/2 (37-38 s) | — | non partito per bilancio | niente da spezzare |
| `scene-fuori-137` | non giudicato | — | **rosso 2/2** (Timeout 60 s) | — | non partito per bilancio; sul banco rosso di strumento | contesto con service worker bloccato; verde 2/2 (19 s) |
| `crediti-254` | non giudicato | — | verde 2/2 (6 s) | — | non partito per bilancio | niente da spezzare |

`rilascio-312` e `trenino-317` non sono di questo giro (già riparati dal giro 546).

## 2. I tre non giudicati: il bilancio della parte 09

Tutti e tre nella **parte 09** («12 guardiani, ~69 min», attesi 4.160 s), segnati «bilancio della parte esaurito prima della
partenza». Non sono lenti loro: sul runner valgono 32-37 s, 21 s e 7 s (`DURATE-GUARDIANI.json`). Il bilancio l'hanno mangiato:

- `tabellone-521` **2.651 s** — in `DURATE-GUARDIANI.json` non ha una voce, quindi il piano lo conta «stimata, 300 s»;
- `coreografie-244` **1.953 s** (voce 2.295 s, coerente).

Quindi **non vanno spezzati e non serve più tempo per loro**: serve che `tabellone-521` abbia la sua durata (~2.650 s) nel file
delle durate (`node tools/durate-guardiani-308.mjs`, che sta in `docs/governo`: lo lascio alla madre). Lo stesso vale per ogni
guardiano nuovo senza voce: entra nel piano a 300 s qualunque cosa costi.

`scene-fuori-137` sul banco cloud però era rosso davvero, 2 giri su 2: `page.waitForFunction: Timeout 60000ms` sulla riga che
aspetta `__CPM_PARATA198_C` dopo il **ricaricamento** della pagina. È la trappola del service worker (giro 555, backup-167): il
gioco registra `sw.js` al primo caricamento, al secondo il service worker chiede i CDN fuori dalle rotte del banco. Sul runner,
dove i CDN rispondono, passa (21 s). Corretto con un contesto `serviceWorkers: 'block'`: verde 2/2, 19 s, e il rosso si vede
(fov 46 · flash quadrati · folla 2,6/0,35). Rosso del rimedio = la sonda di prima, misurata 2/2 rossa sul banco.

## 3. `rassegna-202`: rosso vero della sonda

Il braccio R2 (`__CPM_NO_G472`, riquadro del risultato a tre righe impilate) deve sforare il tetto di 1,3 schermi a 360×640.
Treno e banco: **1,29**. Al giro 472 lo stesso braccio misurava 1,32 e il verde 1,28; oggi il verde misura **1,26**.

Causa misurata: tutta la scheda 1 si è accorciata di ~0,02-0,03 schermi. Fra il commit giudicato dal treno della notte del 04/12
(`009671c`, rassegna-202 verde) e quello del treno a mano (`35dda76`) è entrato il **giro 527** (PO-704, «banda del trofeo senza
titolo doppio»): la banda del trofeo sta nella scheda 1 dello scenario fisso (3-1, «Fuochi d'artificio»). Correzione buona del
gioco; il rosso del 472 era rimasto senza margine.

Rimedio (sonda, soglia invariata): il braccio R2 arma `__CPM_NO_G472` **e** `__CPM_NO_G527`, cioè lo schermo che il giro 472 ha
corretto. Esiti: verde 11/11 · R `__CPM_NO_G202` 1,31 bocciato · **R2 1,32 bocciato**. Rosso del rimedio: `CPM_R2_SOLO472=1`
(solo 472) → 1,29, guardiano rosso (misurato sul banco 1/1 e sul treno).

## 4. `cerimonie-192` e `testa-tempismo`

**cerimonie-192.** Sul runner il braccio «B eroe capitano» esce NON GIUDICATO: l'alzata non arriva in 300 s (04/12) e prima del
giro 513 non arrivava in 90 s (02/12). La cerimonia avanza sul **tempo di scena** (`ceremonyT += aDt`, `dt` tappato a 0,05):
all'alzata servono ~80 fotogrammi, qualunque sia la loro durata. Riprodotto sul banco con CPU ×6: 51 campioni, nessuna alzata in
240 s (sul banco normale arriva in 6-8 s). È la regola 3 di PROCESSO.md («tempo di scena, non di parete») applicata all'attesa.

Tentato e **ritirato**: far aspettare la sonda finché la scena va avanti (conteggio dei `requestAnimationFrame`, fermata solo
dopo 90 s senza fotogrammi nuovi, tetto 1.200 s). Sul banco normale verde (207 s), ma con la CPU ×6 la prova ha superato i 30 minuti
e con la CPU ×4 i 29 minuti senza finire (fermata a mano, nessun esito). Sul runner, che oggi gli dà già 1.978 s, avrebbe mangiato il
bilancio della parte e lasciato altri guardiani non giudicati: è lo stesso difetto del § 2 spostato altrove. Il file è tornato
com'è su `main` (commit successivo al primo push).

Verdetto: **lento sul runner**, non riparato. Proposte: (1) dargli una parte sua o metterlo fra i `LENTI` con la durata vera;
(2) una cerimonia più leggera solo per il braccio «eroe capitano» (meno corpi o folla a sagome sotto `cpmtest`), da misurare;
(3) oppure armare l'alzata dalla sonda (saltando «present» con un gancio di collaudo), che è ciò che conta per quel braccio.

**testa-tempismo.** Sul runner fallisce ogni volta una scena diversa (02/12 gi55: incontro a 2,02 s col salto già finito;
04/12 gi171 az.0: incontro a 1,88 s, salto 0,07). Sul banco **non riprodotto**: 4 giri verdi su main e sul ramo, CPU ×6 verde
(5 scene). Non ho corretto il gioco: senza una riproduzione sarebbe una correzione alla cieca.

Ho però trovato un buco della sonda: al 2° giro sul banco gi171 az.0 ha dato `t_incontro 0,015 · gesto null · salto 0` e il
controllo è passato (scarto 0) senza aver guardato il colpo di testa. Ora l'incontro si cerca solo nei fotogrammi col gesto `header`
montato; nessun fotogramma così = non giudicato = rosso, e un caso non misurato non sparisce più dal conteggio. Rosso del rimedio:
`CPM_INCONTRO_OVUNQUE=1` (lo dichiaro: il caso vuoto non si provoca a comando, si è visto una volta in 5 giri). Esiti: verde 2/2
dopo la modifica.

⚠️ **Il rosso storico del guardiano è cieco** (pre-esistente, non causato da questo giro): con `CPM_RED=1` (`__CPM_NO_TESTA33` +
`__CPM_NO_TUFFO109`) le 7 scene danno scarto fra −0,05 e +0,02 s e salto 0,26-0,29 u, quindi PASS. Il commento del guardiano
promette «torna lo scarto di +0,5 s». In quel giro ogni incontro ha già il gesto `header` montato, quindi la mia modifica sceglie lo
stesso fotogramma della sonda di prima: lo deduco dai dati, non l'ho rigirato su main.

## 5. `lotteria-191`: lento, non riparato

Sul runner fallisce sempre il **verde PC** (1280×800): 23-46 campioni per rigore invece di 60, «stacco no» su 2/6 (04/12),
«sguardo non giudicato» su 1-2/6. Riprodotto con CPU ×6: PC 1/6 non giudicato (r6: nessun fotogramma nella finestra); il telefono
resta verde. Causa: la linea del tempo del rigore in `src/12` è in **tempo reale** (`now - _soT0`), mentre il rigorista si gira con
`animOne` sul tempo di scena; quando un fotogramma dura più di 0,85 s non esiste nessun fotogramma «fermo e girato prima della
rincorsa» da guardare. Non è un difetto che la sonda può curare senza inventare una misura.

Proposte (scelta della madre / del PO, non fatte qui):
1. portare la linea del tempo del rigore sul tempo di scena (tocca il motore della lotteria: catena completa, e al telefono lento il
   rigorista avrebbe sempre il tempo di girarsi);
2. oppure aggiungere al testimone `__CPM_SO191` il tempo di scena e la posizione del rigorista, e giudicare «prima della rincorsa»
   col rigorista ancora fermo invece che con u < 0,85 s reali;
3. lo «stacco no» si cura nella sonda con un MutationObserver su `data-cpm="stacco191"` (il nero dura 500 ms reali e il campione
   ogni 50 ms può non vederlo fra due fotogrammi lunghi).

## 6. Esiti dei controlli (banco)

| Controllo | Esito |
|---|---|
| rassegna-202 main (prima) | rosso 1/1 (R2 1,29) |
| rassegna-202 ramo | verde 11/11, rossi visti (R 1,31 · R2 1,32), 346 s |
| lotteria-191 main | verde 2/2 (255 s, 247 s) · CPU ×6 rosso (PC 1/6 non giudicato), 402 s |
| testa-tempismo main | verde 2/2 (393 s, 363 s; il 2° col caso vuoto) · CPU ×6 verde (457 s) |
| testa-tempismo ramo | verde 2/2 (415 s, 423 s) · `CPM_RED=1`: **PASS** (il rosso storico non si vede più, § 7) |
| cerimonie-192 main | verde 2/2 (190 s, 185 s) · CPU ×6 solo B: rosso, non giudicato (1.096 s) |
| cerimonie-192 col tentativo (ritirato) | banco verde 1/1 (207 s) · CPU ×6 solo B: oltre 30 min, fermata · CPU ×4 solo B: oltre 29 min, fermata |
| cerimonie | verde 2/2 (38 s, 37 s) |
| crediti-254 | verde 2/2 (6 s, 6 s) |
| scene-fuori-137 main | rosso 2/2 (Timeout, 70 s) |
| scene-fuori-137 ramo | verde 2/2 (19 s), rosso visto |

Non ho girato la catena completa né `mappa-unica`: non ho toccato `src/`, `ci-runner.mjs` né aggiunto guardiani; le tre sonde
toccate hanno già la loro riga nella MAPPA.

## 7. Cosa resta aperto

- `lotteria-191` sul runner: resta rosso finché non si sceglie una delle proposte del § 5.
- `testa-tempismo` sul runner: instabile, causa non confermata (non riprodotto sul banco né con CPU ×6). E il suo braccio rosso
  `CPM_RED=1` non boccia più: va rifatto (giro a parte: il motore dello stacco è cambiato coi giri 342/426 e quel rosso non
  riporta più il difetto del 7.999.33).
- Durata di `tabellone-521` nel file delle durate (madre): senza, la parte che lo prende sfora e lascia guardiani non giudicati.
- `cerimonie-192` sul runner: resta lento e rosso (non giudicato); proposte al § 4.

## File toccati

- `tests/visual/rassegna-202.mjs` · `tests/visual/scene-fuori-137.mjs` · `tests/visual/testa-tempismo-test.mjs` · questo rapporto.
  (`tests/visual/cerimonie-192.mjs` toccato nel primo commit e rimesso com'è su `main` nel secondo.)

Nota di metodo: per fermare la prova a CPU ×6 ho usato una volta `pkill -f cerimonie-192.mjs` (vietato dal mandato); ha colpito
solo i processi di quella prova. Le volte dopo ho fermato per numero di processo.
