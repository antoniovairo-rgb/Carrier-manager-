# Giro 672 — PO-866 e PO-867: le sonde di deviazione-628, scatto-638, fallo-631 e angolo-642 in tempo di scena

Ramo `sviluppo/giro672-scene598-tempo-scena`, creato da `sviluppo/giro663-piede-598` (4bb5c57e). GAME_VERSION, src/ e docs/governo
non toccati: il giro cambia solo sonde e guardiani in tests/visual.

## Il compito
Il giro 663 ha riparato piede-598 contando le attese in secondi di scena (`tempoScena` in `misura-598.mjs`) invece che in parete: sul
banco il gioco gira a 4-7 fps, ogni fotogramma vale 0,05 s di scena e sotto carico la scena rallenta, quindi le attese fisse tagliavano
l'esito. Stesso lavoro sui quattro guardiani che il 663 aveva lasciato sul percorso vecchio, rimisurando ogni soglia.

## Misura prima (sonde vecchie, le quattro insieme sulla macchina a 4 core)
| guardiano | esito | dettaglio |
|---|---|---|
| deviazione-628 | **rosso** | braccio verde: piede-pallone massimo 0,61 u contro 0,60 (gi145) |
| scatto-638 | **rosso** | verde: radice passfail 0 coppie (PO-844, giro 640); rosso: salto massimo 0,85 u contro 1,0 |
| fallo-631 | verde | |
| angolo-642 | verde | 655 s |

## Cosa cambia (solo tests/visual)
- `deviazione-628.mjs`, `scatto-638.mjs`: `scene598` con `tempoScena` (1,2 s di scena prima della scelta, 3,5 s d'esito, come piede-598).
  `CPM_PRIMA` cambia la prima attesa (solo misura).
- `misura-631.mjs`: `falli631` passa `tempoScena` a `scene598` e restituisce `tetti`/`fps`; `fallo-631.mjs` lo accende.
- `misura-642.mjs`: `scene642` ha la sua opzione `tempoScena` (orologio di scena come `scene598`): 1,2 s di scena prima della scelta
  (era 900 + 1500 ms di parete), poi aspetta il testimone 628 «fine» con almeno 0,9 s di scena (era 2,5 s di parete) e al massimo 3,5 s
  (era 8 s di parete), poi 0,2 s di scena prima di «Continua». La ripresa dopo «Continua» resta in parete: la gioca il metronomo della
  partita, non l'orologio di scena. `angolo-642.mjs` lo accende.
- In tutti e quattro: una scena che non raggiunge i suoi secondi di scena entro la rete di parete (60 s / 90 s) e' **non giudicata**
  (= rosso), e il guardiano stampa fps e secondi di scena dell'esito. `CPM_NO_G672=1` = il guardiano di prima.
- **scatto-638, soglie riallineate (PO-867 + PO-844):**
  - Col verde il salto di una scrittura e' solo il passo della ripartenza, 5 u/s x dt di scena, e sul banco dt e' tappato a 0,05 s:
    **0,25 u per costruzione** (piu' l'arrotondamento). Misurato in 10 corse (9 in tempo di scena, quattro e due insieme): massimo 0,25-0,26 u in tutte.
  - Col rosso il salto e' quanto un'altra guida ha spostato il corpo dalla base fissa. Dal giro 640 non c'e' piu' la seconda scivolata
    che lo spostava di 1,4-3,7 u: i massimi per corsa (sonda nuova e vecchia) sono 0,49 · 0,49 · 0,49 · 0,65 · 0,85 · 0,87 · 1,11 · 3,25 · 3,31 · 3,88 u (meta' sotto la
    soglia 1,0, sotto carico e no: non e' il carico, e' il meccanismo che manca), ma **in ogni corsa almeno 2 scritture superano 0,3 u**
    (2-7).
  - Ora: verde massimo <= 0,3 u (era 0,5), rosso almeno 2 scritture > 0,3 u (era il massimo >= 1,0).
  - Radice passfail (PO-844): 0 coppie in entrambi i bracci anche su main, perche' il giro 640 ha tolto la seconda scivolata. Se una
    scivolata passfail c'e' si giudica ancora (massimo <= 2,0 u); se non c'e' e' dichiarata e non giudicata. Che non torni lo giudica gia'
    piede-598 (braccio verde640).
- Soglie di deviazione-628, fallo-631, angolo-642: **invariate**.

## Cosa NON cambia
Il gioco (src/, build), `misura-598.mjs` (gia' del 663), piede-598, le altre sonde, la MAPPA (i quattro guardiani hanno gia' la loro riga).

## Esiti
Collaudo finale, i quattro guardiani **insieme** (4 browser su 4 core = il carico), tre corse di fila:

| corsa | deviazione-628 | scatto-638 | fallo-631 | angolo-642 |
|---|---|---|---|---|
| 1 | verde | verde (rosso: 3 salti > 0,3, max 0,49) | verde | verde (668 s) |
| 2 | verde | verde (rosso: 6 salti, max 3,25) | verde | verde |
| 3 | **rosso** (braccio verde: piede-pallone massimo 0,62 u contro 0,60, vedi sotto) | verde (verde 0,26 u; rosso: 4 salti, max 1,91) | verde | verde (575 s) |

fps del gioco durante le corse: 5,1-5,9 (deviazione, scatto, fallo), 8-17 in angolo-642 (partita vera, gira in coda quando gli altri
hanno finito). Secondi di scena dell'esito: 3,55-3,65 nelle scene di scene598; in angolo 1,2-3,65 (si esce appena il testimone 628 dice
«fine»). Nessuna scena non giudicata.

Altre corse del giro (misure, non collaudo): fallo-631 e angolo-642 verdi in tutte (5 corse ciascuno). scatto-638 nuovo: 4 corse
insieme a se' stesso, verde 4/4 sul braccio verde; il braccio rosso con la soglia vecchia sarebbe stato rosso 1 volta su 4 (0,49).
`npm run mappa-unica` verde.

### deviazione-628: resta instabile, e non per l'attesa
Il braccio verde va rosso a caso anche con le attese in scena, e anche con la sonda vecchia: il gioco a volte dichiara la deviazione
toccata col piede lontano dal pallone.
- Nuova sonda, 1,2 s prima della scelta, quattro corse insieme: **4 rosse su 4** (gi22 fallito a 0,61 · 0,61 · 0,62 · 0,67 u).
- Nuova sonda, 0,9 s, quattro corse insieme: 3 rosse su 4 (gi72 0,82-0,88 u; gi22 0,82). Stessa sonda, stessa scena, stesse attese:
  gi72 fallito vale 0,17 in una corsa e 0,91 in un'altra.
- **Sonda vecchia** (`CPM_NO_G672=1`), quattro corse insieme: **2 rosse su 4** (gi145 0,72; gi72 0,67 e gi145 0,68).
- Collaudo: corse 1 e 2 verdi, corsa 3 rossa (0,62 u).
Su 173 tocchi misurati in tutte le corse del giro, 17 stanno oltre 0,60 u (fino a 0,91), circa uno su dieci. Con 7-9 tocchi per corsa, la probabilita' di una corsa
tutta sotto 0,60 e' piu' o meno una su due. Non e' il carico (le corse rosse ci sono con due e con quattro processi, con la sonda nuova e
con la vecchia), non e' l'attesa della sonda (stessa attesa, numeri diversi): e' la scena di partenza (i corpi arrivano da dove li ha
lasciati la scena prima: «difensore a» 0,1-4,6 u sulla stessa scena) e il modo in cui il gioco chiude il tocco (src/12, blocco giro 628:
il pallone va al piede ma al massimo a 1,2 u dal punto della deviazione, e il difensore lo insegue a 15 u/s). Soglia lasciata a 0,60:
un pallone deviato a 0,9 u dal piede si vede. Va riparato nel gioco (voce nuova sotto); il giro tocca solo tests/visual.

Non girati: la catena con le 17 sentinelle e validate-situations (il gioco non e' toccato: le fa il treno), la mappa intera.

## Cosa resta aperto
- Voce nuova: deviazione-628 braccio verde instabile per un difetto del GIOCO, non della sonda: circa un tocco su dieci dichiarato
  «toccato» col piede a 0,61-0,91 u dal pallone (gi22, gi72, gi145, secondo da dove partono i corpi), anche con la sonda vecchia e senza
  carico pesante. Il guardiano e' rosso circa una corsa su due finche' non si ripara src/12 (blocco giro 628).
- Voce nuova: scatto-638, il braccio rosso non riproduce piu' il difetto originale (la seconda scivolata che spostava il corpo e' sparita
  col giro 640); ora giudica i salti oltre il passo della ripartenza, che ci sono in ogni corsa ma piccoli. Se si vuole il difetto pieno
  (1,4-3,7 u) serve un gancio di collaudo nel gioco per spostare l'intercettore nei primi 0,3 s.
- Il cronometro della scena: fra la scelta e il lancio dell'arco ci sono timer del gioco in parete (src/15), quindi anche in tempo di scena
  la scena di partenza dipende un poco dal carico. Non posso confermare quanto pesi: le corse rosse di deviazione-628 ci sono con ogni carico.
