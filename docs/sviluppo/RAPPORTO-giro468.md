# Rapporto giro 468 — riparazione del treno 221

Base `sviluppo/base221-con462` (lavoro/205 + giro 462). Ramo `sviluppo/giro468-riparazione-221`.
Treno 221, corsa 46152024045. Commit giudicato dal treno: `6c2b120`, PRIMA dell'unione del 462.
Nove rossi nuovi. Letti dai log delle parti 02, 08, 12, 18, 19, 21, 22, 28 e 32.
`GAME_VERSION` e `docs/governo` non sono stati toccati.

Unito in questo ramo: `origin/sviluppo/giro452-prestacco-lento`. L'unione è pulita: src/12 (tetto del volo 274 in tempo di
scena), il braccio lento di prestacco-422 e testa-342. `check-src` è allineato.

## Tabella dei 9

| Guardiano | Causa (misurata) | Vagone | Correzione | Esito |
|---|---|---|---|---|
| `rigori-296` | Il 453 ha rinominato «FC Salernum 1919» in «FC Costiera»; il guardiano aveva il nome scritto fisso. | 453 (guardiano indietro) | Già riparato dal giro 462 (nella base): il club di prova si legge dai dati del gioco. Il treno aveva giudicato `6c2b120`, che non contiene il 462. | ✅ 928 s |
| `scelte-201` | La parte B cerca «FC Stamford» nella scheda Agente. Il 453 ha rinominato l'id `che` in «FC Kingsreach» (`CLUB_NOMI_453`) e la scheda mostra il nome del gioco. | 453 (guardiano indietro) | Il nome atteso si legge da `CLUBS` per id. | ✅ 632 s |
| `spazio-296` | PC, intervista: 16 px fra la scena e la finestra della domanda. Il 416 le affianca con `gap=SP.lg` (16). La regola PO-296 vuole fra 6 e 10 px fra riquadri fratelli (`SP.box`=7). | **416 (difetto vero del gioco)** | src/16 `Intervista416`: `gap=SP.box`. Rimisurato: PC intervista mediana 7,8, max 9 → spazio-296 verde. `intervista-pc-416` resta verde (la sua soglia S5 è ≤32 px) e il suo rosso cade su ogni formato PC. | ✅ 478 s |
| `difetti-373` | Il braccio ROSSO non vedeva più il difetto in A pc / pc-browser / pc-720 / tablet-orizz. Tutti e quattro i formati (larghezza ≥1100 e ≥1,25×altezza) ora usano l'impaginazione da PC del 416, che tiene la finestra nello schermo anche col 373 spento. | 416 (guardiano indietro dopo un cambio voluto) | Su PC il rosso spegne `__CPM_NO_G373A` **e** `__CPM_NO_G416`. Il verde ora misura due volte: il gioco com'è e il 373 da solo (416 spento), così la correzione del 373 resta provata anche senza il 416. Soglie invariate. | ✅ 1635 s (vedi nota sulla durata) |
| `pausa-417` | In CI, su PC, i tasti in pausa avevano `aria-disabled` e `pointer-events:none` giusti ma opacità 1; dopo la ripresa l'opacità era <0,9. I tasti da PC hanno `transition: 0.1s` (tutte le proprietà): la sonda leggeva la transizione ancora al valore di partenza. **Riprodotto** fermando il tempo delle animazioni via CDP (`CPM_FERMA417=1`): opacità 1 su tutti e tre i tasti, identico al CI. Non riprodotto con CPU ×6 né con una zavorra di 0,6 s o 1,5 s per fotogramma: sul banco qualcosa fa comunque avanzare il tempo delle animazioni. Il meccanismo esatto sul runner **non è confermato**. | 417 (instabile sul runner: strumento) | La sonda porta alla fine le transizioni CSS del tasto e dei suoi contenitori prima di leggere. Si giudica il valore che il gioco imposta (0,35 dalla regola `[data-pausa417] button[data-spento417]`). Se la regola sparisse, il valore finale sarebbe 1 e il guardiano cadrebbe ancora. Verde con `CPM_FERMA417=1`; il rosso riproduce ancora la scelta eseguita in pausa. | ✅ 104 s |
| `aspetto-412` | La suola dei 21 corpi era letta in un solo istante per braccio, e oscilla col passo della fila (verde −0,079…0,108 contro rosso −0,069…0,041 in CI). È lo stesso difetto di misura che il giro 443 ha chiuso su `statura-eroe-431`, e la stessa instabilità dichiarata dal giro 445. | nessuno (strumento) | Fino a 40 letture ravvicinate del walkout (almeno 12, altrimenti non giudicato). Per ogni corpo la statura è la più alta e la suola la più bassa. Stesso metodo nei due bracci, tolleranza 2 cm invariata. Sul banco: verde −0,098…−0,078 contro rosso −0,095…−0,082, Spearman 1 contro 0,316. | ✅ 151 s |
| `prestacco-422` | dCont 1,88-1,99 sulle scene PROVA/TARDI: è il sintomo del runner lento riparato dal giro 452 (tetto del volo 274 in tempo di scena). | 442 (preesistente, chiuso dal 452) | Unito `origin/sviluppo/giro452-prestacco-lento`. Con il 452 il difetto del CI è chiuso: verde normale **7/7** (dCont 0,04-0,16), rosso 422 3/3 e rosso 442 2/2 validi. **Cade il braccio LENTO aggiunto dal 452** (CPU ×4 + zavorra 60 ms): nella corsa finale 3/5 (gi48 e gi53 PROVA: scatto della testa 15,4 e 48,8 u/s, picco dello stacco a −0,22 s), cioè il **D2 del rapporto 452** («stacco del corpo prima del gesto», visto lì a 90 ms e lasciato aperto). Rilanciato da solo, senza un altro passo in parallelo: quelle due passano, ma gi108 TARDI esce «non giudicata» (testimone vuoto, già incontrato dal 452) → 4/5. Il braccio lento dipende dal carico della macchina. | **ROSSO dichiarato** — serve il giro di misura D2 (rapporto 452, opzione 1) |
| `rassegna-202` | 360×640: scheda 1 = 1,32 schermi (tetto 1,3). Sul banco è deterministico (1,32 tre volte). **Bisezione**: base 7.999.220 (`437f279`) = 1,25; dopo l'unione del 453 (`3131dd8`) = 1,32; dopo il 417 = 1,32. Il codice dell'impaginazione è lo stesso. Cambia la **partita di prova**: il seme della partita contiene il nome dell'avversario, e il 453 ha rinominato «FC Koln» in «FC Rheinbogen». Col seme 7304 prima usciva 1-1 senza righe in più; ora esce 3-1, con le righe «⏱ Sostituito al 92'» e «🏆 Fuochi d'artificio…» nel riquadro del risultato (+45 px). | 453 (ha cambiato la partita; l'impaginazione non c'entra) | **Non corretto, dichiarato.** Con questi eventi la scheda 1 a 360×640 supera il tetto di circa 13 px. È un caso vero che prima la partita di prova non produceva. Tornare alla partita vecchia nasconderebbe il caso; accorciare la scheda 1 è una scelta grafica (quale riga togliere o unire) da fare col PO. | **ROSSO dichiarato** — giro a parte |
| `rassegna-224` | Stessa causa e stessa misura di rassegna-202 (scheda 1 = 1,32 a 360×640, partita 3-1). | 453 (come sopra) | Come sopra. | **ROSSO dichiarato** — giro a parte |

## Bracci rossi

Nessuna soglia abbassata.
- `spazio-296`: rosso invariato (`CPM_PROVA_ROSSO=1`, `=174`).
- `scelte-201`: rosso invariato (`__CPM_NO_G201`: niente riquadro in Agente).
- `difetti-373`: il rosso ora è «prima di 373 e 416». Le parti B restano col solo `__CPM_NO_G373B`.
- `pausa-417`: rosso invariato (`__CPM_NO_G417`, scelta eseguita in pausa).
- `aspetto-412`: rosso invariato (Spearman < 0,5 o un corpo fuori ±3%).
- `prestacco-422`: rossi `__CPM_NO_G422`, `__CPM_NO_G442` e, dal 452, `__CPM_NO_G452` in braccio lento.

## Sonde aggiunte (solo misura)

`misura-417.mjs`:
- `CPM_CPU417=N`: CPU ×N via CDP.
- `CPM_ZAVORRA417=ms`: fotogrammi lunghi.
- `CPM_FERMA417=1`: tempo delle animazioni CSS fermo. È la riproduzione del rosso CI.
- Ogni tasto riporta `tr` (transizione), `anim` e `fin` (transizioni portate alla fine).

## Per la madre / il PO

1. **rassegna-202 e rassegna-224 restano rossi.** Serve un giro a parte con una decisione grafica sulla scheda 1 a 360×640, quando nel riquadro del risultato compaiono insieme «Sostituito al …» e «Fuochi d'artificio». Il treno resta fermo su questi due, a meno che il PO li metta in `ROSSI-DICHIARATI` con questo motivo.
2. Un nome di squadra cambiato cambia la partita del seme: il seme include il nome. Ogni guardiano che fissa una partita con un seme (rassegna-202/224 e simili) può cambiare scenario a ogni rinomina. Va tenuto presente per i prossimi giri sui nomi.
3. In pausa-417 il meccanismo sul runner non è confermato: in nessuna prova sul banco la transizione è rimasta ferma da sola. La correzione rende la misura indipendente dal tempo delle animazioni.

## Corsa finale

`node ci-runner.mjs giro difetti-373 pausa-417 rassegna-202 scelte-201 spazio-296 rassegna-224 prestacco-422 rigori-296 aspetto-412`
(26 passi = 9 + 17 sentinelle), sul commit `efd998a` (build ricomposto, `check-src` allineato), banco del 28/11:

**23/26 verdi.**
- Rossi: `prestacco-422` (braccio LENTO, D2), `rassegna-202`, `rassegna-224`. Tutti e tre dichiarati sopra.
- Verdi i 6 riparati: `pausa-417` 104 s · `rigori-296` 928 s · `aspetto-412` 151 s · `difetti-373` 1635 s · `scelte-201` 632 s · `spazio-296` 478 s.
- Sentinelle 17/17 verdi. `battito-264` è passata **instabile**: rossa alla prima prova («divergenti 1 su 3 coppie»), verde alla seconda. Non è toccata da questo giro, ma va segnalata.
- `docs/governo/STABILITA.json` e le foto di collaudo scritte dall'esecutore sono state rimesse com'erano.

Nota sulla durata di `difetti-373`: 1635 s contro 384 s in CI. Il verde ora misura due volte i quattro formati PC (+4 pagine), ma questo non basta a spiegare la differenza. Il passo girava in parallelo con rassegna-202 e la finale di coppa (parte B2) è lunga. Non l'ho misurato a parte: è da controllare in `DURATE-GUARDIANI.json` al prossimo giro di governo.

## Cosa resta per sbloccare il treno

1. `rassegna-202` e `rassegna-224`: decisione grafica (vedi sopra), giro a parte.
2. `prestacco-422`: giro di misura D2 del 452 (chi alza il corpo nella costruzione dentro `hl_result` a pochi fotogrammi al secondo) e testimone vuoto di gi108 TARDI. Oppure, scelta del PO, l'opzione D4.2 del 452: i bracci lenti solo nel treno grande notturno.
