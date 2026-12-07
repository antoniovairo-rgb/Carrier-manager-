# Giro 707 · PO-916 — avvio della partita della Nazionale come quello del club

Antonio, la tua frase (07/12 10:17): «l'avvio della partita della nazionale richiede di andare avanti in N schermate (troppe)
diversamente dalle partite di club. Standardizza l'esperienza utente».

## Causa misurata (sonda `npm run misura-707`, telefono 412×915, gioco vero sul banco)
La sonda parte dalla finestra della settimana (o dalla lobby dei tornei) e preme sempre il tasto «avanti» della partita intera
(mai «Salta»), annotando ogni schermata fino all'ingresso in campo.

| percorso | tocchi fino all'ingresso | schermate |
|---|---|---|
| club | **3** | finestra della settimana → pre-partita → formazioni |
| Nazionale, amichevole (prima) | **4** | finestra della settimana → **convocazione** → pre-partita → formazioni |
| Coppa delle Nazioni (lobby) | 3 | lobby → pre-partita → formazioni |
| Mondiale (lobby) | 3 | lobby → pre-partita → formazioni |

La schermata in più era la **convocazione** (`NationalCallupScreen`): bandiera, «Presenza n. X», avversario, bonus, e un solo
tasto «Gioca la partita». Le informazioni dell'avversario e della competizione stanno già nella pre-partita, che è la stessa del club.
Pre-partita, formazioni e ingresso sono già identici (stesse fasi, stessi tasti).

## Cosa cambia (src/18, `startMatch` e `startNationalMatch`)
- Il «Gioca la partita» della finestra della settimana, per l'amichevole della Nazionale, porta **dritto alla pre-partita**,
  come nel club e come già i tornei della Nazionale.
- La **prima convocazione** resta un traguardo: compare un avviso in alto («🌟 Prima convocazione in Nazionale …») e, a fine gara,
  diario e ricordi del debutto restano quelli di prima (i dati della chiamata restano valorizzati fino alla fine della partita).
- Se esci dalla pre-partita con «Torna alla home», la card «Convocazione» della scheda Nazionale ora ha «Gioca la partita» e porta
  alla pre-partita (prima portava alla schermata di convocazione).
- Rosso `window.__CPM_NO_G707` = com'era.

**Dopo** (stessa sonda): Nazionale amichevole **3 tocchi**, stesse fasi del club.

Foto: `docs/sviluppo/giro707/707-prima-dopo.jpg` (sopra prima, 4 schermate; sotto dopo, 3).
⚠️ Nella prima schermata della foto la finestra della settimana dice «vs FC Munchen · In trasferta»: è la finestra disegnata dal
gancio di prova `apriPartita` (sceglie un club di lega), non dal gioco; la partita poi giocata è Italia–Francia.

## Cosa NON cambia
- La schermata di convocazione esiste ancora (componente intatto, guardiano grafico `convocazione-235` non toccato): non è più
  sulla strada dell'avvio. Resta raggiungibile solo col rosso.
- La ripresa di una partita della Nazionale interrotta (giro 7.999.55) passa come prima.
- Pre-partita, formazioni, ingresso, tornei della Nazionale: invariati.

## Controlli
- `npm run avvio-707` (nuovo, riga MAPPA `src/18-|src/10-`): verde = Nazionale stessi tocchi (3) e stesse fasi del club, nessuna
  convocazione, nessun errore → **PASSA**; rosso `__CPM_NO_G707` = 4 tocchi con la convocazione → **CADE come deve**.
- `avviso-290`: il controllo «la convocazione ha la riga» pretendeva la convocazione. Ora: se la convocazione c'è (rosso 707) vale la
  regola di prima; se non c'è, pretende la pre-partita raggiunta dritta. Percorso Nazionale verde: PASSA (prima della modifica al
  guardiano: «NON GIUDICATO: convocazione mai vista», atteso). Nessuna soglia abbassata.
- `scelte-201` (completo): verde. La riga «Convocazione in Nazionale» resta «aperta e di nuovo a schermo dopo il ricaricamento».
- `test:logic` verde · `save-compat` 15/15 · `career-critical` PASS · `replay` PASS · `mappa-unica` verde.
- Non girati in questo giro: gate `validate-situations`, `partita-vera`, `design-system`, `bambini-236` (che sa già passare senza
  convocazione: la cerca e, se non c'è, prosegue), il resto della riga `src/18-`. Il motore non è toccato.

## Seconda parte — «Simula la partita» tolto dalla pre-partita della Nazionale (tua scelta 07/12 17:24: «Toglierla dalla Nazionale»)
La sonda aveva misurato che la pre-partita della Nazionale (amichevole, Coppa delle Nazioni, Europeo/Mondiale) aveva «Simula la
partita» e quella del club no. Ora non ce l'ha più (src/15, prop `onSimulate` della pre-partita): una volta entrato, la partita si
gioca, come nel club. Si può ancora simulare **prima**, dove si simula anche il club: «Simula e avanza la settimana» nella finestra
della settimana e «⏩ Simula» nelle lobby dei tornei. Rosso `__CPM_NO_G707B`.
Misura dopo: tasti della pre-partita della Nazionale = quelli del club (Gioca la partita · Gioca solo i momenti salienti · Analisi
dell'avversario · Salta formazioni e ingresso · Torna alla home). Il guardiano `avvio-707` ora controlla anche questo (verde: nessun
«Simula la partita» in pre-partita né per il club né per la Nazionale; rosso con `__CPM_NO_G707`+`__CPM_NO_G707B`: torna) → verde
PASSA, rosso CADE. La foto `707-prima-dopo.jpg` è rifatta con la pre-partita nuova.
I guardiani che cercano «Simula partita» (momento-165/165b/185, salta-163, rinnovo-238) lo cercano nella finestra della settimana,
non nella pre-partita: non toccati e non rigirati.

## Cosa resta aperto
- L'avviso della prima convocazione non l'ho fotografato (la foto della pre-partita è presa quasi un secondo dopo il tocco, a
  avviso già passato): non posso confermarlo a schermo.
- Il giro 703 (attesa all'avvio, ramo `sviluppo/giro703-avvio-partita`) tocca src/12 e src/15 e la riga MAPPA `src/15-`; questo giro
  tocca src/18 e la riga `src/18-`: nessun conflitto atteso all'unione, l'attesa del 703 vale anche per la Nazionale perché
  i tasti d'avvio delle formazioni sono gli stessi.
