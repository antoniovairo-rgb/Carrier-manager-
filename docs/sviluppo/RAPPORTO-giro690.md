# RAPPORTO giro 690 — PO-801: quattro controlli che la macchina lenta del treno non sapeva giudicare

Ramo `sviluppo/giro690-controlli-lenti`, creato dal ramo del giro 682 (che contiene il 679): scivolate-381 è toccato da entrambi e la
parte E del 682 serve qui. Ho unito anche il ramo del giro 671 (`trenino-giro-671.yml`): così il push di questo ramo fa partire il
trenino del giro e GitHub giudica i quattro guardiani sulla sua macchina lenta. GAME_VERSION, main, docs/governo e il gioco non sono toccati.

## Da dove parto (treno grande della notte del 6/12, corsa 47591569662, su a74e837)
| guardiano | sul treno | durata |
|---|---|---|
| respiro-534 | verde, catena massima 414 ms su soglia 450 (il 5/12 era rosso con 526) | 147 s |
| portiere-525 | verde (vivaio del giro 625): verde 4 parate su 8 semi, rosso 3 parate | 1918 s |
| lentezza-540 | rosso: PC «non giudicato, velo con 39 celle»; telefono verde **54 → 150 ms (×2,78)** con 1 sfocatura | 587 s |
| scivolate-381 | rosso: S «non giudicato» in entrambi i bracci (4 righe / 1 riga, servono 12); F «il rosso non riproduce» | 884 s |

Per simulare la macchina del treno sul banco ho usato la CPU rallentata dalla CDP (`CPM_CPU`, solo sonde).

## Cause misurate e cosa cambia (solo strumenti di prova)

### scivolate-381 — tre cause, tutte nello strumento
1. **Attese a tempo di parete** (`misura-381-scene.mjs`). Prima della scelta 0,9 + 1,5 s di parete, dopo 9 s. Misurato col tempo di scena
   del gioco (`__CPM_SCENET`): sul banco quelle finestre valgono 0,7-0,95 s di scena prima e 2,7-3,15 s dopo; a CPU ×4 solo 0,55-0,6 e
   1,75-2,1 s. Ora si aspetta che la scena viva 0,9 s e 3,0 s (tetti di parete 30 e 90 s, solo per non appendersi; se scattano il giro lo
   scrive «(tetto di parete)»). `CPM_PARETE690=1` = attese di prima.
2. **Il sorteggio delle clip** nella parte S. Dal giro 682 anche i difensori scivolano col sorteggio `slide-tackle` + tre varianti
   `mx-soccer-tackle*`, e S conta solo `tackle`/`slide-tackle`: a CPU ×4 S aveva 20 righe da **una** scivolata sola (servono 2) per il
   sorteggio, non per il gioco. Ora ogni giro di S impone la clip (`__CPM_VAR23_FORZA`, vale per chiunque scivoli), alternando `tackle` e
   `slide-tackle`. Le varianti le guarda la parte E del 682. `CPM_NO_G690=1` = sorteggio di prima.
3. **La fila (F) col morsetto del tempo di scena** (`misura-381-fila.mjs`). L'ingresso finisce coi tempi della pagina; a CPU ×4 la scena
   vive un terzo del reale e il braccio rosso vedeva **0 corpi oltre 3 s** (attesi ≥ 5), come sul treno. Ora la sonda arma `__CPM_DTREAL`
   (gancio di collaudo del banco 819: la scena avanza del tempo davvero trascorso, tetto 0,3 s; sul telefono a ~30 fps il morsetto non
   morde, quindi è il telefono). Misurato: rosso 22 corpi oltre 1,5 s / 12 oltre 3 s sul banco, 22 / 14 a CPU ×4; verde 0 / 0 su entrambi
   (striscia massima 0,3 s). `CPM_PARETE690=1` = senza gancio.

### lentezza-540 — due cause nello strumento
1. **Il fotogramma «del minuto» era la mediana degli ultimi 120 fotogrammi.** Sul banco (17 ms) sono ~2 s, sulla macchina lenta (50 ms) ~6 s,
   cioè molti minuti di gioco: dopo ogni highlight i fotogrammi 3D (lenti) sporcavano i campioni che seguono. Misurato a CPU ×3: il minuto
   dopo un highlight segna 52-54 ms contro 24-30 in gioco fluido. Ora `misura-540.mjs` dà anche `fmedMin` (solo i fotogrammi nati dopo il
   campione precedente) e il guardiano usa quello, senza i minuti con un highlight in mezzo. Soglia 1,5 invariata. `CPM_NO_G690=1` = prima.
2. **La copertura del velo (≥ 40 celle) dipende dalla partita**, e la partita cambia con la velocità della macchina (il velo si azzera a ogni
   highlight, le scelte del pilota vanno coi tempi della pagina). A CPU ×3 col seme 1941: PC 38 celle, telefono 39 e 40 in due corse, a
   partita finita (non tetto). Ora un braccio verde che resta sotto le 40 celle **a partita finita** si rigioca col seme dopo del vivaio
   (1941, 2027, 77); la soglia di copertura resta 40. Il tetto di parete passa da 420 a 900 s (serve solo a non appendersi).

### respiro-534 — il telefono simulato era più lento sul treno
Il guardiano rallenta la CPU ×4 «per fare il telefono»; sul treno la macchina è già più lenta del banco e i due rallentamenti si sommano
(catena massima 526 ms il 5/12, 414 il 6/12, contro 220 sul banco). Nuovo `lib/macchina-690.mjs`: un lavoro fisso di JavaScript in una pagina
vuota, contro la mediana del banco (25 ms; con la CDP ×2 52 ms e ×4 113 ms, quindi misura la stessa cosa del rallentamento). Il guardiano
chiede alla CDP il rallentamento che porta QUESTA macchina al banco ×4 (sul banco resta ×4). Una macchina più lenta del telefono di
riferimento (fattore > 4) non si può accelerare: il guardiano lo scrive e non giudica (= rosso). `CPM_NO_G690=1` = ×4 fisso. Soglie invariate.
Riga nuova nella MAPPA per `lib/macchina-690.mjs` → respiro-534.

### portiere-525 — già giudicabile, ora dice perché quando non lo è
Sul treno di stanotte è verde e il rosso cade (vivaio del giro 625). L'unico legame con la macchina che resta è il tetto di parete di 540 s
per partita in `misura-410-vere.mjs`: ora la sonda riporta come è finita ogni partita e il guardiano stampa quante ne ha fermate il tetto
prima del fischio. Nient'altro cambia.

## Esiti dei controlli (sessione cloud, CPM_CHROME=/opt/pw-browsers/chromium)
| controllo | esito |
|---|---|
| scivolate-381 a CPU ×4 | ✓ verde + rosso. Verde: S 52 righe da 4 scivolate p90 −0,075 u; E 20-27 righe per clip, p90 ≤ 0,012; F 0 corpi. Rosso: S mediana 0,732; E slide-tackle mediana 0,686, mx-soccer-tackle p90 0,357; F 12 corpi oltre 3 s |
| scivolate-381 a CPU ×4, solo rosso, prima della clip imposta | ✗ S 20 righe da 1 scivolata (il sorteggio): da qui la causa 2 |
| lentezza-540 a CPU ×3, prima del vivaio | ✗ PC «velo con 38 celle»; telefono verde ×1,17; rosso cade ×3,1 |
| lentezza-540 a CPU ×3 | ✓ PC ×1,04 (seme 2027) · telefono ×1,00 (seme 2027) · rosso ×6,01, 32 sfocature |
| BANCO_SCIV | |
| BANCO_RESP | |
| BANCO_LENT | |
| BANCO_PORT | |
| mappa-unica | ✓ |
| giro-671, deploy-326 (dopo l'unione del 671) | ✓ |
| TRENINO | |

## Cosa NON cambia
Il gioco, le soglie di tutti e quattro i guardiani, le altre parti dei guardiani, gli altri guardiani. Nessuno è dichiarato «solo banco»:
tutti e quattro si possono giudicare sulla macchina lenta con gli strumenti nuovi (la prova vera è il trenino del push, sotto).

## Resta aperto
- respiro-534: il riferimento del banco (25 ms) è di questa sessione; sul runner il fattore lo vedremo dalla prima riga «macchina: …».
  Non posso confermare che il lavoro di JavaScript rappresenti bene la lentezza della macchina del treno nel disegno: è un'ipotesi.
- portiere-525 dura ~32 min sul treno: se il tetto taglia partite, il rimedio è il tetto in tempo di gioco (non fatto, non misurato).
- Voce nuova: scivolate-381 parte S — gi18/gi19 con esito riuscito danno sempre 0 righe (già scritta dal giro 682).
