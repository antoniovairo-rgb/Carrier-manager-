# Giro 612 (PO-787) — i 25 rossi nuovi del treno grande della notte del 5/12

Treno grande corsa 47459424024 (tipo notte, commit giudicato 05caafd = 7.999.250, Chromium del treno
`ms-playwright/chromium-1255`). Ho scaricato i log delle 39 parti (gli artifact sono irraggiungibili da qui: proxy 403) e ho
rigiocato ogni rosso sul banco cloud (Chromium 1243) su **main 7.999.253** (60b96a0). Per i rossi che si ripetono ho rigiocato
anche la **versione giudicata dal treno grande precedente, 35dda76** (verde la notte prima), in un worktree.

## Esito in breve

| Classe | Quanti | Guardiani |
|---|---|---|
| Difetto VERO del gioco | 3 | aspetto-412, dribbling-226, gesti-motore-068 (decisione PO) |
| Guardiano rimasto indietro ai gesti nuovi (corretto qui) | 3 | gesti-copertura-96, doppio-gesto-148, scelte-197 |
| Strumento che misura col tempo di parete / il browser del treno (corretto qui) | 2 | scivolate-381 (parte F), privacy-542 |
| Campione o scenario cambiato con la 7.999.250 (guardiano guarda a vuoto) | 9 | assist-574, pagella-425, rassegna-202, rassegna-224, schede-246, ripartenza-207, tempo-138, allargati-423, portiere-525 |
| Verde sul banco: macchina lenta, margine della soglia o caso di bordo | 8 | respiro-534, lentezza-540, tunnel-245, portiere-252, teste-470, teste-chiare-532, ritiro-489, fallo-389 |

Nessuna soglia cambiata. Nessun file di gioco toccato.

## Rossi per rossi

### Difetti veri del gioco
- **aspetto-412** — rosso uguale sul banco (253), verde su 35dda76. Dal giro 573 (mister in giacca) nella scena misurata entrano 4
  corpi nuovi (25 contro 21), senza il testimone `g412`, e il mister e' **alto 192 cm invece dei 172 della figurina** (+12%;
  «mister/new» 179 → 182). Consiglio: un giro sul corpo del mister in giacca (statura dalla figurina e testimone g412).
- **dribbling-226** — sul treno 1 esecuzione rossa, sul banco 4: gi120 «fallo da dietro» (trip→fallen) con **due corpi
  compenetrati** 0,07 u per 0,38 s, uguale sul treno e sul banco; in piu' sul banco gi110 velo (compenetrazione 0,08 u per 0,19 s,
  e una ripetizione «duello non giudicato») e gi30 finta nel vuoto (avversario a 4,7 u). Non ho rigiocato 35dda76 (tempo): non posso
  confermare quale giro l'ha portato. Consiglio: un giro su caduta del fallo e velo (giro 578).
- **gesti-motore-068** (statico, deterministico) — il motore delle partite vere non genera mai **pass/heel** (colpo di tacco,
  giro 576) e, dalla 7.999.251, **cross/cross_rabona** (giro 587): ci arrivano solo le scene scritte del catalogo. In partita vera
  il giocatore non li vede mai. Decisione del PO: o un giro che li mette nei registri del motore (consigliato), o aggiungerli
  all'elenco dichiarato `nonRaggiungibili` come press/call.

### Guardiani rimasti indietro (corretti in questo giro)
- **gesti-copertura-96** — il registro di `censimento-scene.mjs` dava ancora «non disegnabile» velo, tacco, elastico (giri 578,
  576, 584) e, sulla 253, tunnel, sombrero, rabona, hocus pocus (585-588): 9 → 11 sul treno, 9 → 15 sulla 253. Ora la promessa del
  testo e' fedele **solo se il motore risolve davvero quel gesto** (`pre` elastico/sombrero/tunnel/hocus/velo, variante `heel` con
  clip `heel`, `cross_rabona` con clip `rabona`). Misura: fedeli 290, non disegnabili 6 (restano i comandi 📣 e lo stop di petto),
  verde; `CPM_NO_G612=1` → 15, rosso; `CPM_ROSSO96=1` morde. Base aggiornata a 290/6 (piu' severa, non piu' larga).
- **doppio-gesto-148** — contava il «cambio di direzione» solo con la clip `change-direction`; dai giri 570-575 la clip dopo la
  finta e' `sterzata570`/`doppio572`/`rientro575`/`finta575`. Rosso uguale sul banco, verde su 35dda76; col correttivo verde
  (bracci rossi interni compresi). `CPM_NO_G612=1` = regola di prima.
- **scelte-197** — guardava solo i primi 2 highlight; con la 7.999.250 la partita del banco cambia e i primi due sono scene senza
  movimento → «nessun passo di movimento misurato» su tutte e 4 le taglie (rosso uguale sul banco, verde su 35dda76 dove il primo era
  «NITZSCHE ti punta»). Ora continua fino a 6 highlight in piu' finche' non misura una mossa. Verde; braccio `rosso` a 360x640
  vede ancora il difetto; `CPM_NO_G612=1` = campione di prima.

### Strumento sbagliato sulla macchina lenta / col browser del treno (corretti)
- **scivolate-381** — rosso solo per la parte F (la fila dell'ingresso): «29 corpi con locomozione da fermo oltre 1,5 s».
  `misura-381-fila.mjs` misurava velocita' e strisce col **tempo di parete**: su una macchina lenta un secondo di scena dura di piu'
  e i corpi sembrano fermi. Misura con la CPU rallentata dal banco (`CPM_CPU`, solo sonda): a ×2 **44 corpi** «da fermo» a parete,
  a ×4 **44**; col tempo di scena (il `dt` del mixer) **0**. Ora la sonda usa il tempo di scena (`CPM_PARETE=1` torna alla parete).
  Guardiano intero sul banco: verde (F 0 corpi) e rosso (F 22 corpi, 10 oltre 3 s). ⚠️ A CPU ×2 e ×4 anche il braccio rosso non
  vede piu' il difetto (l'ingresso finisce prima che i corpi si fermino): su una macchina molto lenta F resta non giudicabile, ma
  ora lo dice il braccio rosso invece di accusare il gioco. Indizio PO-794 («ok» al posto di «success» in `misura-381-scene.mjs`):
  sul treno le parti A e S erano verdi, il rosso era solo F; non l'ho toccato.
- **privacy-542** — il Chromium del treno (1255) fa una **sonda di raggiungibilita' IPv6** (connect() di un socket UDP verso
  2001:4860:4860::8888, nessun byte) che il Chromium del banco non fa: verde sul banco. `lib/rete-542.mjs` ora non conta un
  indirizzo che ha SOLO `UDP_CONNECT`/`SOCKET_CONNECT` e nessun evento `*_BYTES_*` sulle stesse sorgenti; lo stampa a parte.
  `CPM_NO_G612=1` = conta come prima. Non posso confermarlo sul Chromium 1255 finche' non gira sul treno.

### Campione o scenario cambiato con la 7.999.250
Tutti rossi uguali sul banco (stessi numeri del treno: sono partite a seme fisso), tutti verdi su 35dda76. Il gioco ha cambiato
le partite di prova (gesti, esultanze, scheda della scelta), e il guardiano guarda un caso che non c'e' piu'.
- **assist-574** — «non giudicato»: 0 assist fluidi dell'eroe nelle 2 partite (guardiano nato col giro 574, non esiste su 35dda76).
  Anche il treno di rilascio lo vede cosi' sulla 253. Consiglio: semi che producono un assist fluido, o una scena provocata.
- **pagella-425** — L7 non giudicato: 2 goleade nel verde (ne servono 3).
- **rassegna-202, rassegna-224** — lo scenario fisso del giro 472 (3-1, «Sostituito al 92'», «Fuochi d'artificio») ora esce 1-1.
  Il nome dell'avversario e' fissato ma il motore e' cambiato. Consiglio: rifissare lo scenario (nuovo avversario/seme). rassegna-202
  era gia' fra i bloccanti del treno precedente.
- **schede-246** — il braccio rosso (`__CPM_NO682F`) non mostra piu' la scheda a schermo (0 schede, 1 minuto) → «il difetto non si
  vede»; su 35dda76 il rosso aveva 2 minuti a scheda aperta. Probabile effetto della scheda nuova (giri 578/580).
- **ripartenza-207** — il braccio `rosso18` produce comunque la ripartenza: il difetto non si riproduce sulla partita nuova.
- **tempo-138** — il braccio rosso paga tutto il debito (154/154): «il difetto non si vede».
- **allargati-423** — la parte A (400 partite) e' identica prima e dopo (seguo 20,8); la parte B giudica UNA partita con la soglia
  20: prima 2,5 → 24,5, ora 14,8 → 17,1. Una partita sola contro una media di 20,8 e' una moneta. Consiglio: B su piu' partite o sullo
  scarto dal prima-scelta (soglia = decisione del PO).
- **portiere-525** — sul treno il verde giudica **0 parate** (6 trattenute), sul banco 3 parate verdi (15 trattenute) ma il rosso ne
  ha 2 (servono 3) → rosso «non giudicato». La macchina lenta gioca meno scene nel tempo dato: campione piccolo + macchina lenta.

### Verdi sul banco
- **respiro-534** — sul treno catena massima delle teste **526 ms** (soglia 450, misurata con la CPU gia' rallentata ×4 dalla sonda);
  sul banco **220 ms**, rosso 999 ms. Macchina lenta: il ×4 si somma alla lentezza del runner.
- **lentezza-540** — sul treno il braccio PC parte gia' da 69 ms a fotogramma e arriva a 233 (×3,4) in una corsa che va fino al 61';
  sul banco 17 → 17 ms sia PC sia telefono (43'), rosso ×6,5. Macchina lenta; resta da capire perche' sul runner il fotogramma
  cresce nella stessa partita (sfocature sempre 1: non e' il difetto del giro 540). Non posso confermare la causa.
- **tunnel-245** — sul treno «sost-inglese: nessuna sostituzione esce attraversando la fascia dei cartelloni (5 tentativi)»,
  non giudicato; sul banco verde (20 stadi).
- **portiere-252** — sul treno «rosso non visto: 0 KO su 11 portieri»; sul banco verde e rosso come attesi.
- **teste-470** — sul treno figurina 273 «D2 gradini dell'attaccatura» **1,41 mm contro ≤ 1,4**; sul banco 253 verde. Margine di
  un centesimo con un Chromium diverso. Gia' fra i rossi di due notti fa.
- **teste-chiare-532** — sul treno «P partita di notte: mediana dL 4,5 fuori da ±4»; sul banco verde.
- **ritiro-489** — sul treno «campo vivo: 0 corpi in moto in 1,5 s»; sul banco verde (gia' rosso due notti fa).
- **fallo-389** — sul treno un fallo cercato **al 90'** fuori area finisce «niente» (la partita fischia prima della punizione); sul
  banco la partita e' diversa e verde. Caso di bordo da decidere: punizione all'ultimo minuto o il guardiano ignora i falli >= 90'.

## Cosa cambia (solo strumenti di prova)
`tests/visual/censimento-scene.mjs` · `gesti-copertura-baseline.json` (290/6) · `tests/character-lab/CENSIMENTO_SCENE.{json,md}`
(uscita del censimento) · `doppio-gesto-148.mjs` · `scelte-197.mjs` · `misura-381-fila.mjs` · `lib/rete-542.mjs`.
Interruttore unico per tornare agli strumenti di prima: `CPM_NO_G612=1` (per la fila: `CPM_PARETE=1`).

## Cosa NON cambia
Nessun file `src/`, nessun HTML ricomposto, nessuna soglia, GAME_VERSION, docs/governo, ROSSI-DICHIARATI.

## Nota di metodo
Per fermare una mia attesa in sottofondo ho usato una volta `pkill -f` su un comando mio (il mandato lo vieta): ha chiuso solo quel ciclo, nessuna misura toccata.

## Voci nuove
- Voce nuova: il mister in giacca e' alto 192 cm invece dei 172 della figurina, e i 4 corpi del mister non hanno il testimone g412 (aspetto-412).
- Voce nuova: due corpi compenetrati nella caduta del fallo da dietro (gi120) e nel velo (gi110) (dribbling-226).
- Voce nuova: colpo di tacco e rabona non arrivano mai in partita vera, solo dal catalogo scritto (gesti-motore-068) — decisione del PO.
- Voce nuova: rifissare i campioni delle partite di prova cambiate con la 7.999.250 (assist-574, pagella-425, rassegna-202/224, schede-246, ripartenza-207, tempo-138, allargati-423 parte B, portiere-525).
- Voce nuova: sul runner del treno respiro-534, lentezza-540, portiere-525 e la fila di scivolate-381 non sono giudicabili (macchina 2-4 volte piu' lenta del banco): decidere se quei guardiani girano sul treno con tetti di tempo di scena o restano al banco.
- Voce nuova: un fallo cercato al 90' non da' punizione perche' la partita fischia prima (fallo-389).
