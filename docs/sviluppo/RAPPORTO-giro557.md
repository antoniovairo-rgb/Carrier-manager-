# Giro 557 — controlli lunghi a 2×, secondo gruppo (PO-748, seguito del giro 541)

Base `main` @ `0554b4e` (7.999.242). Ramo `sviluppo/giro557-controlli-2x`. Giro di CONTROLLI: il gioco non cambia
(nessun file in `src/`, nessun `GAME_VERSION`, nessun file in `docs/governo`). Tutto in `tests/visual`.

Parole del PO (BACKLOG PO-748, 04/12 11:45): «altri 59 script chiedono ancora la velocità «4» (che il banco riporta a 1×);
vanno passati a 2× a gruppi, provando ciascuno verde e rosso».

## 1. Misura su main (prima di toccare)

- La premessa del giro 541 vale ancora: `src/15` `MATCH_SPEEDS=[1,1.5,2]`, `readMatchSpeed('4')` → 1, `('2')` → 2 (eseguito
  sul codice vero dal guardiano, vedi §4).
- Script che scrivono `'4'` su main: **58** (il 541 ne contava 59; il conteggio di oggi è sul file, una scrittura per script).
- Scelta dei più lunghi: `docs/governo/DURATE-GUARDIANI.json` (voci `s`, del 21/11). Dei 24 più lunghi che scrivono `'4'` ho
  preso **18** e ne ho lasciati fuori **6**, dichiarati (§3).

**A/B sulla stessa partita** (sonda nuova `misura-557.mjs`: salvataggio `save-194-primavera-w38`, autoplay seme 2800, le
stesse variabili di esito-280/schede-259; due pagine in parallelo, una a `'4'` e una a `'2'`, stesso banco carico):

| velocità scritta | letta in `playing` | dopo 420 s di parete |
|---|---|---|
| `'4'` | `1` | **77'**, partita non finita |
| `'2'` | `2` | **fischio a 413 s** (90') |

Cioè a 2× la stessa partita arriva al fischio prima del tetto, a 1× no.

## 2. Cosa cambia

Una riga per ciascuno dei 18 controlli: `localStorage.setItem('cpm-match-speed', '4')` → `'2'` con commento `[giro 557 PO-748]`
(patch con `assert count==1`). Più:
- `tests/visual/controlli-lunghi-557.mjs` + script npm `controlli-lunghi-557` (guardiano statico, §4);
- riga della MAPPA di `ci-runner.mjs` di `src/15-` (accanto a `controlli-lunghi-541`);
- `tests/visual/misura-557.mjs` (sonda A/B, non guardiano).

**Non cambia:** nessuna soglia, nessun tetto, nessun numero di partite/semi nei controlli; `gol-eroe-154` e i 41 script
restanti scrivono ancora `'4'`.

## 3. Esito di ogni controllo a 2× (banco, verde e rosso nella stessa esecuzione)

`prima` = durata in `DURATE-GUARDIANI.json` (runner o rapporti, a 1×, 21/11). `dopo` = durata sul banco a 2× di questo giro.
⚠️ Le due colonne NON sono confrontabili fra loro: macchine diverse, e il primo giro del banco aveva **due controlli in parallelo**
su 4 core. Il risparmio vero si legge dall'A/B del §1 e da quello del giro 541 (−15/−24% sulla stessa partita).

| controllo | prima (s, 1×) | dopo (s, 2×, banco) | esito a 2× |
|---|---|---|---|
| chiusura-99 | 2.081 | 1.791 | ✅ verde, rossi D9 e RIC visti |
| scene-221 | 1.556 | 2.193 | ✅ verde (rosso dell'enumerazione visto) |
| colori-286 | 882 | 779 | ✅ verde e rosso visto |
| schede-234 | 833 | 1.485 | ✅ verde, prova del rosso riconosciuta |
| patto-238 | 829 | 845 | ✅ verde e rosso visto |
| tempo-138 | 814 | 779 | ✅ verde e rosso visto |
| intercetto-291 | 717 | 915 | ✅ verde 10/10, rosso 10/10 nella direzione sbagliata |
| recupero-202 | 710 | 703 | ✅ verde e rosso visto |
| piedi-203 | 622 | 744 | ✅ verde e rosso visto |
| gesti-scena-p1b | 613 | 701 | ✅ verde e rosso visto |
| ripresa-202 | 599 | 1.014 | ✅ verde e rosso visto |
| testata-209 | 529 | 794 | ✅ verde e rosso visto |
| tabellino-216 | 492 | 872 | ✅ verde e rosso visto |
| post-210 | 491 | 808 | ✅ verde e rosso visto |
| catalogo-022 | 489 | 489 + 468 (rosso) | ✅ verde 12/12 dal motore; rosso a parte (`CPM_ROSSO022=1`) visibile, 2 scene dalla catena scritta |
| esito-280 | 540 | 530 / 525 (rosso) · **986 col tetto a 900 s** | vedi sotto: ✅ col tetto alzato |
| schede-259 | 736 | 1.121 (rosso) · **~2.010 col tetto a 900 s e `PAR=2`** | vedi sotto: ✅ col tetto alzato |
| esiti-218 | 2.340 | 2.359 / 2.347 (rosso) | vedi sotto: rosso sul banco anche a 1× |

**I tre rossi del banco sono il tetto di parete (420 s per partita), non il 2×:**
- **esito-280** — due prove (in coppia e da solo, `PAR=2`): partite «NON FINITA» al tetto in entrambi i bracci. Con
  `CPM_PAR=1 CPM_TETTO_MS=900000` (variabili già previste dal controllo): **✅ VERDE**, 2/2 partite finite per braccio, riepilogo
  2/2, tabellino 2/2, prova del rosso riconosciuta. A 1× la stessa partita è più lenta (§1): sul banco non finirebbe neppure lì.
- **schede-259** — primo giro: 0/4 partite finite per braccio al tetto (4 pagine insieme). Con `CPM_PAR=2 CPM_TETTO_MS=900000`:
  **✅ VERDE**: verde 4/4 finite, 3 schede (0,75 a partita), scelta che cambia il motore 3/3, racconti coerenti
  3/3, riepilogo 2/2, errori 0; rosso 4/4 finite, 9 schede, 4 senza posta, riepilogo 0/4 → prova del rosso riconosciuta.
- **esiti-218** — due prove a 2×: verde 21 scene, **0 contraddizioni**; rosso 17 scene, **5 contraddizioni** (identiche nelle due
  prove); rosso perché la partita del braccio rosso seme 2021 non arriva al fischio in 420 s. **Lo stesso controllo a 1×** (file
  di main, stesso banco, fermato dopo il braccio verde): già la partita del **verde** seme 777 resta in `playing` al tetto → rosso
  anche a 1×. Stesso esito sul banco, e il 2× arriva più avanti. Il tetto è scritto nel file (nessuna variabile): non l'ho toccato.

Sul runner del treno questi tre sono verdi a 1× (non stanno in `ROSSI-DICHIARATI`); a 2× la partita è più veloce, quindi
non mi aspetto rossi nuovi da lì. **Non posso confermarlo** finché il treno non li gira: lo dico come stima.

**Lasciati fuori, dichiarati** (in `FUORI_557` del guardiano, col motivo stampato nel censimento):
- `gol-eroe-154` (3.600 s) — il giro 392 (D2) lo ha lasciato a 1× (k7 non valido sul banco anche a 1×); rosso noto del runner.
- `difesa-220-misura` (1.604 s) — lo stesso file serve `difesa-220-scena`, rosso noto sul banco: «stesso esito» non si prova.
- `schede-260`, `pagella-75`, `giornale-244`, `possesso-209` — rossi noti sul banco (`ROSSI-DICHIARATI`): il 2× non si può
  provare contro un verde senza rigiocarli anche a 1×.

## 4. Guardiano `npm run controlli-lunghi-557` (statico, ~1 s)

- **Verde:** premessa sul `readMatchSpeed` vero (`'4'`→1, `'2'`→2); i 18 controlli di `ELENCO_557` scrivono solo velocità che il
  gioco tiene, e almeno una volta `'2'`. Esito: ✅.
- **Rosso** (`CPM_NO_G557=1` o `__CPM_NO_G557=1`, controlli letti da `0554b4e`): esce 1, «scrive cpm-match-speed = 4, che il
  gioco riscrive a 1» per **18/18**. Il guardiano fa la prova del rosso da sé a ogni esecuzione. Esito: ✅ visto.
- Censimento informativo: **41** script scrivono ancora una velocità fuori lista: 40 a `'4'` (compresi i 6 fuori, stampati col
  motivo) più `match-speed-test.mjs` a `1.25`, che è voluto (prova la migrazione della vecchia preferenza).
- `npm run mappa-unica`: ✅ verde col verde, rosso con la mappa vecchia.
- `controlli-lunghi-541` non è cambiato (resta il guardiano del primo gruppo).

**Rituale** `node ci-runner.mjs giro controlli-lunghi-557` sul banco (04/12, 7.999.242 + ramo): **18/18 verdi** —
controlli-lunghi-557, mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile,
render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264, partita-vera (620 s), gk-dive-sync, schermate-97.
Le foto di `docs/collaudo-grafico` e `STABILITA.json` scritte dal runner sono state ripristinate (fuori ambito del giro).
La catena completa non serve: il giro non tocca `src/` (solo righe di velocità nei controlli).

## 5. Cosa resta aperto

- **40 script ancora a `'4'`** (6 fuori dichiarati + 34 fra controlli brevi e sonde senza script npm; elenco nel censimento
  del guardiano): prossimo lotto.
- I 6 fuori dichiarati: servono un confronto a 1× sul banco (o il giudizio del treno) prima di passarli.
- Sul banco, controlli con più partite in parallelo (esito-280, schede-259, esiti-218) superano il tetto di 420 s a qualunque
  velocità: il giudice resta il runner. Alzare i tetti non è di questo giro.
- `DURATE-GUARDIANI.json` andrebbe riletto dal treno dopo questo giro per avere il «dopo» sulla stessa macchina del «prima».
