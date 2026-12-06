# Giro 680 — PO-792: tiri-367 sceglie a un numero fisso di giri del pressing di scena

Ramo `sviluppo/giro680-tiri-367-carico`, creato da `sviluppo/giro663-piede-598` (4bb5c57e). GAME_VERSION, src/ e docs/governo non toccati:
il giro cambia solo sonde e guardiano (tests/visual).

## Il difetto
PO-792 (dal giro 614): `tiri-367`, braccio verde, gi62 «di prima» provocato esce a 2,9-3,2 m dal palo sotto carico contro la soglia 2,47
(tetto 2,12 + 0,35); di norma 2,21.

## Misura (sonda nuova `sonda-680.mjs`, un browser per tiro, `CPM_CARICO=n` processi a vuoto)
1. **Riprodotto con le attese di prima** (300 ms di parete fra le etichette e la scelta): 24 tiri gi62 provocato, 2 «oltre» il tetto
   (2,45 · 3,20 m), il 3,20 **anche senza carico**. Alla scelta la scena era a 0,20-0,35 s (orologio di scena nella pagina, stessa regola
   di misura-598/663).
2. **Prima ipotesi (tempo di scena, come il giro 663): non basta.** Scelta a 1,5 s di scena: gi62 36/36 a 2,18-2,24 m, anche col carico.
   Ma nella corsa completa con 4 processi a vuoto è uscito rosso **gi86 (testa)**: 5,27 m contro 3,44. Sonda su gi86 a 1,5 s di scena:
   0,71-0,89 m da solo (12 tiri), col carico 5 «oltre» su 6 (5,2-8,2 m) in una serie e 0 su 4 in un'altra.
3. **Causa (misurata).** Nelle scene il portiere avversario logico (da cui il 3D prende il bersaglio del portiere, `__CPM_GKT705`, e il
   blocco del giro 367 sceglie il lato libero del tiro fuori) lo muove il **ciclo del pressing di scena** (src/15, «Continuous AI pressing
   during all HL phases»): gira a **orologio di parete** (550 ms nelle scene d'area, 650-700 altrove) e a ogni giro sposta il portiere
   dell'8% verso la y dell'eroe, **senza tetto di giri**. Su gi86 il bersaglio del portiere passa da y 60 a 67,5 (z 12 in scena) fra 4 e 8 giri;
   col portiere a z 11-13 al colpo di testa il blocco 367 non trova un punto libero sotto il tetto (testimone `oltre: 1`). Il numero di giri
   fatti alla scelta dipendeva dall'attesa: 0-1 con 300 ms di parete, ~4 a 1,5 s di scena da soli, ~8 a 1,5 s di scena col carico. Nessuna
   attesa fissa, né di parete né di scena, lo tiene fermo: la scena va coi fotogrammi, il ciclo coi millisecondi.
   (Provata e scartata anche l'attesa «finché il bersaglio del portiere è fermo»: arriva a 5-8 s di scena e gi62 cambia scena, eroe a 16 m,
   pallone che non arriva alla linea.)

## Cosa cambia (solo tests/visual)
- `misura-367.mjs`, `tiro()`: orologio di scena nella pagina sempre acceso (sola lettura) e due opzioni nuove, `tempoScena` + `giri`: la
  **pagina stessa** fa la scelta nel primo fotogramma dopo il giro `giri` del ciclo del pressing (contatore `__CPM_PRESS959`, testimone del
  giro 959 in sola lettura, azzerato alla forzatura) e mai prima di `prima` s di scena. Ritorna `sc680 {s, fps, giri, gk}`. Senza opzioni il
  percorso è quello di prima (lo usano `partite-367.mjs` e `sonda-614.mjs`).
- `tiri-367.mjs`: tutte le scene scelte al **4° giro** (≥ 0,3 s di scena); una scena scelta a un numero di giri diverso è **non giudicata**
  (= rosso). Il rosso 393 (rigore: portiere fisso sul bersaglio 98;50, il ciclo non lo muove) sceglie a 0,3 s di scena.
  - Braccio rosso: le otto provocate si girano **due volte** e per ogni scena vale la ripetizione peggiore; soglie e conteggi invariati
    (3 larghi oltre 4,35 m, 4 spinti oltre 0,35 m su 8 scene). Motivo: la spinta della finta respinta c'è solo quando il portiere si tuffa,
    e sulla stessa scena capita una volta sì e una no (gi62 rosso: 1,39 · 1,44 · 0 · 0 · 0 · 0 m). Con una ripetizione sola al 4° giro: 3 spinti
    su 8 (rosso che non riproduce).
  - `CPM_NO_G680=1` = attese di parete di prima → tutte le scene non giudicate → rosso.
- `sonda-680.mjs` (nuova, neutra per il trenino: nessuno script npm la nomina, nessuno la importa): `CPM_GI/AI/PZ(nat)`, `CPM_TS`, `CPM_PRIMA`,
  `CPM_GIRI`, `CPM_CARICO`, `CPM_TRACCIA` (portiere, guide, bersaglio fotogramma per fotogramma).
- Nessuna soglia toccata. Durata: ~9 min contro ~7 (attesa dei 4 giri, ~2,2 s di parete per tiro, e 8 tiri in più nel rosso).

## Cosa NON cambia
Il gioco (src/, build): il ciclo del pressing a orologio di parete resta com'è (voce nuova sotto). Le soglie dei bracci. `partite-367`.

## Esiti
| corsa | condizione | verde | rosso |
|---|---|---|---|
| sonda gi62 provocato, 4° giro | da sola · 4 processi a vuoto | 6/6 a 2,18-2,21 · 6/6 a 2,20-2,21 m | — |
| sonda gi86 naturale, 4° giro | da sola · 4 processi a vuoto | 4/4 a 0,70-0,85 · 4/4 a 0,75-1,99 m (tetto 3,44) | — |
| tiri-367 completo, 4° giro, 1 ripetizione rossa | da solo | **18/18 verde** (gi62 2,21) | 3 spinti su 8: non riproduce |
| tiri-367 solo rosso, 2 ripetizioni | da solo, 2 corse | — | ✓ (spinti 5) · ✗ rosso 393 (1,07 · 0,26 · 0,51 al 4° giro) |
| tiri-367 completo, versione finale | **4 processi a vuoto** | **18/18 verde** (gi62 2,18 · gi86 0,73/1,38) | 367 ✓ (6 spinti, 4 larghi) · **✗ rosso 393: 0,01 · 1,20 · 0,50** (serve < 0,5 su 2 di 3) |
| `CPM_NO_G680=1 CPM_SOLO=verde` | da solo | ✗ 18 non giudicati (atteso) | — |

`npm run mappa-unica` verde. Non girati: le 17 sentinelle e validate-situations (gioco non toccato: li fa il treno).

**Esito onesto:** il verde (il compito di PO-792) è stabile nelle corse fatte, anche col carico. L'ultima corsa sotto carico è uscita
**rossa sul rosso 393**, per un rigore a 0,50 m contro la soglia «sotto 0,5». Non l'ho sistemato: è un altro braccio con la sua variabilità
(già nel giro 614: 0,24 · 1,90 · 0,25 e 0,08 · 0,08 · 0,57), e non abbasso soglie. Quindi `tiri-367` **non posso confermarlo stabile in tutti
e due i bracci** sotto carico.

## Cosa resta aperto
- Voce nuova: rosso 393 di `tiri-367` instabile (rigore fuori senza la correzione 393 a 0,01 · 1,20 · 0,50 m sotto carico, 1,07 · 0,26 · 0,51
  al 4° giro da solo; servono 2 su 3 sotto 0,5). Da misurare da cosa dipende lo scarto del rigore senza 393.
- Voce nuova (gioco): nelle scene il ciclo del pressing (src/15) gira a orologio di parete senza tetto di giri e porta il portiere logico verso la
  y dell'eroe; sul telefono il lato del tiro fuori dipende quindi da **quanto il giocatore legge** prima di scegliere. Su gi86 dopo ~8 giri il
  portiere va a z 11-13 (7-9 m fuori dal palo) e il colpo di testa fuori esce a 5-8 m dal palo, oltre il tetto del giro 367. Il motore B3
  (`scenaMuovi`) ha già il tetto di 8 passi «funzione pura della scena»; questo ciclo no.
- Voce nuova (strumenti): ogni sonda che forza una scena e sceglie dopo un tempo fisso misura un portiere logico che dipende dal carico; le
  sonde costruite su `scene598` (giro 663) aspettano in tempo di scena ma non contano i giri del pressing.
