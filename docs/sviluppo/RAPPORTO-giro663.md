# Giro 663 — PO-827 e PO-850: il guardiano piede-598 misura in tempo di scena

Ramo `sviluppo/giro663-piede-598`, creato da main (5d4368bd, 7.999.261). GAME_VERSION, src/ e docs/governo non toccati: il giro
cambia solo le sonde e il guardiano (tests/visual).

## Il difetto (le due voci)
- PO-827: piede-598 rosso dentro la catena a due passi per volta, verde da solo, e ogni volta su un braccio diverso
  (rosso626 a 0,39 contro 0,40, verde con l'intercetto di gi158 a 0,78-1,37 u, scivolate degli avversari).
- PO-850: il braccio rosso607 non riproduce più il difetto del giro 607 (peggiore 0,38-0,51 u contro >= 0,7).

## Misura prima (main pulito, 5d4368bd)
Sonda nuova `misura-663.mjs`: gira un braccio di piede-598 e stampa, oltre ai numeri giudicati, il passo di scena dei fotogrammi
(aDt del testimone `__CPM_P598`), gli fps e, per ogni arco del taglio, dove sta il piede all'arrivo del pallone. `CPM_CARICO=n`
accende n processi che girano a vuoto, per fare il carico della catena.

1. **Il gioco sul banco gira sempre sotto i 20 fps** (4,5-7,4 fps misurati): ogni fotogramma vale 0,05 s di scena (tetto del dt) e la
   scena rallenta quando la macchina è carica. La sonda invece aspettava in **parete**: 900 + 1500 ms dalla forzatura alla scelta e
   9 s di esito. Sotto forzatura `hl_result` non si chiude da sola (14 s di scena senza uscita, misurato), quindi la finestra
   d'esito era sempre i 9 s di parete: **3,2 s di scena da sola (7 fps), 2,1 s col carico (4,6 fps)**. Sotto carico l'intervento
   veniva tagliato prima che il piede arrivasse.
   - gi158 con tackle-3 imposta, braccio verde607, sonda vecchia con 4 processi a vuoto: **0,11 · 4,11 u** (soglia 0,5: rosso).
   - Stessa cosa, braccio rosso607: 0,44/0,23 u da solo, **2,47/4,12 u** col carico. Il rosso «riproduceva» solo per il taglio.
2. **rosso607 è mascherato dal giro 640.** Il braccio misurava il minimo piede-pallone su tutto l'intervento. Dal giro 640, dopo
   l'intercetto il pallone resta al difensore e gli finisce comunque vicino al piede: in tempo di scena rosso607 0,71/0,25 u contro
   verde 0,11/0,06. All'**arrivo** del pallone (ultimo fotogramma dell'arco del taglio, testimone `__CPM_P598`) invece il piede
   sta a **2,44/1,13 u** col rosso e a **0,23/0,32 u** col verde. Il difetto c'è ancora; era la misura a non vederlo più.
3. **rosso626 è a caso per costruzione.** Senza la riparazione l'arco finisce col pallone scritto all'u del fotogramma prima, quindi
   lo scarto è la parte di passo che manca a u=1: un numero fra 0 e un passo intero (~1,2 u) che dipende da dove cade l'ultimo
   fotogramma. Su 4 corse di main (21 archi) 9 scarti su 21 stanno sotto 0,4 u; le mediane per corsa sono 0,26 · 0,42 · 0,17 · 0,79
   contro la soglia 0,4 (il «0,39» delle catene), i massimi 0,63 · 1,25 · 1,16 · 1,10. Due corse con le stesse attese
   (1,2 s di scena) hanno dato 0,13 0,09 0,63 0,41 0,26 e 1,16 0,17 0,07 0,17 0,42: non è il carico, è il meccanismo. Col verde lo
   scarto è <= 0,3 per costruzione (sopra 0,3 l'arco dura un fotogramma in più, giro 626).

## Cosa cambia (solo tests/visual)
- `misura-598.mjs`: opzione `tempoScena` (le altre sonde non la passano e restano come prima). Orologio di scena nella pagina, con la
  stessa regola del gioco: ogni fotogramma vale min(dt reale, 0,05) s, zero da congelato. 1,2 s di scena dalla forzatura alla
  scelta, poi 3,5 s di scena d'esito (`prima`, `dopo`). Rete di 60 s / 90 s di parete: una scena che non raggiunge i suoi secondi
  di scena finisce in `tetti` e chi giudica la conta come **non giudicata** (= rosso).
- `misura-607.mjs`: `arrivi663` (piede-bersaglio nell'ultimo fotogramma dell'arco del taglio); `intercetti607` passa le opzioni.
- `misura-640.mjs`: `sequenza640` passa le opzioni.
- `piede-598.mjs`: tutti e sette i bracci in tempo di scena; scene senza i loro secondi = non giudicato.
  - **rosso607** giudica l'arrivo: il peggiore >= 0,7 u (soglia invariata, cambia la grandezza per la misura del punto 2).
  - **rosso626** gira la sequenza due volte (~10 archi invece di 5) e giudica il **massimo** >= 0,4 u (soglia invariata): un arco
    sopra 0,3 è già il difetto. Con 9/21 sotto soglia, 10 archi tutti sotto capitano circa 2 volte su 10.000; con 5 archi e la
    mediana circa una volta su due.
  - `CPM_NO_G663=1` = il guardiano di prima (attese di parete, misura del giro 607, sequenza singola, mediana).
- Nessuna altra soglia toccata. Durata: ~18 min contro ~13,5 (attese di esito un po' più lunghe e 7 scene in più su rosso626).

## Cosa NON cambia
Il gioco (src/, build), le soglie dei bracci verde, rosso, verde607, verde640, rosso640, le sonde degli altri guardiani che usano
`scene598` (deviazione-628, scatto-638, fallo-631, angolo-642: senza `tempoScena` il percorso è quello di prima).

## Esiti
`node piede-598.mjs` sul ramo (main + sonde nuove):

| corsa | condizione | esito | rosso626 massimo / mediana | rosso607 all'arrivo | durata |
|---|---|---|---|---|---|
| 1 | da solo, prima della modifica a rosso626 | 6/7 (rosso626 non riproduce, mediana 0,26) | 0,63 / 0,26 | 2,44 · 1,24 | 16 min |
| 2 | in parallelo a un'altra corsa | **7/7 verde** | 1,05 / 0,62 | 2,52 · 1,17 | 18,8 min |
| 3 | in parallelo a un'altra corsa | **7/7 verde** | 1,22 / 0,30 | 2,53 · 0,34 | ~19 min |
| 4 | in parallelo al guardiano vecchio | **7/7 verde** | 0,93 / 0,42 | 2,45 · 1,11 | 18,4 min |

Nella corsa 3 la mediana di rosso626 (0,30) col criterio vecchio sarebbe stata rossa. Verde607 con 4 processi a vuoto, sonda nuova:
0,11/0,13 u (verde), contro 0,11/4,11 u della vecchia.

Guardiano vecchio (`CPM_NO_G663=1`) in parallelo alla corsa 4: 7/7 verde. Il carico di due corse insieme non basta a farlo cadere
sulla macchina di questo giro; ci vogliono 4 processi a vuoto (sopra). Non posso confermare quale carico avessero le catene dei
rossi di PO-827.

Altri guardiani che importano `misura-598.mjs` (girati 4 in parallelo, carico più pesante della catena): vedi sotto.

- deviazione-628 verde (verde + rosso) · fallo-631 verde (verde + rosso) · angolo-642 verde (verde + rosso).
- scatto-638 **rosso**: braccio verde «radice passfail 0 coppie» = non giudicato. È rosso **anche su main pulito** (rigirato da solo su
  5d4368bd: stesso «0 coppie», rosso a 1,34 u): è PO-844 (il giro 640 ha tolto la seconda scivolata che quel braccio giudica), non
  questo giro. In più, nei 4 in parallelo il suo braccio rosso è sceso a 0,74 u contro la soglia 1,0 (1,34 u da solo su main): anche
  scatto-638 è sensibile al carico (voce nuova sotto).

`npm run mappa-unica` verde (verde col verde, rosso con la mappa vecchia). `misura-663.mjs` non è nominata da script né importata: sonda neutra per il trenino.

Non girati: la catena con le 17 sentinelle e validate-situations (non toccato il gioco: le fa il treno), la mappa intera.

## Cosa resta aperto
- Voce nuova: le sonde degli altri guardiani costruiti su `scene598` (deviazione-628, scatto-638, fallo-631, angolo-642) aspettano
  ancora in parete (9 s d'esito): sono esposte allo stesso taglio sotto carico. Passarle a `tempoScena` è una riga per sonda, ma va
  rimisurata ogni soglia.
- Voce nuova: scatto-638, braccio rosso, salto della ripartenza 0,74 u con 4 guardiani in parallelo contro 1,34 u da solo (soglia
  1,0): stessa famiglia (attese di parete in `scene598`); da riallineare insieme a PO-844.
- Voce nuova: sul banco, sotto forzatura, `hl_result` non si chiude da sola (14 s di scena senza uscita col `__CPM_CINE`): le sonde che
  aspettano «l'uscita da hl_result» in realtà aspettano sempre il loro tetto.
- Il difensore su gi158 ripetuta parte già vicino (fd 0,9-8,4 u invece di 13-14 u), perché i corpi arrivano in viaggio dalla scena
  prima: la seconda ripetizione di rosso607 vale da 0,34 a 1,24 u all'arrivo. Il braccio regge sul peggiore (la prima, pagina nuova,
  2,44-2,53 u in tutte le corse); non l'ho cambiato.
