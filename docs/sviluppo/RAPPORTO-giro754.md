# Rapporto giro 754 (PO-924) — portiere-525 nei tempi sul runner

Ramo `sviluppo/giro754-portiere525-tempi`, da main 2b863b37 (7.999.270). GAME_VERSION e docs/governo non toccati.

## Il difetto, misurato
Sul trenino del giro 690 (corsa 47619203250, log del job letto con `gh api`) portiere-525 ha giocato 12 partite (8 verde + 4 rosso):
**12 su 12 fermate dal tetto di parete di 540 s, in `hl_result`**, prima del fischio. Il guardiano e' passato lo stesso (4 parate,
3 bastano), ma la sonda giocava mezze partite e il guardiano durava 1917 s.

## La causa (banco, 4 partite in parallelo come sul runner, corpi GLB accesi)
Nuova cronologia nella sonda `misura-410-vere.mjs`: secondi di parete per fase, minuto raggiunto, e per ogni `hl_result` cosa la scena
dichiara di avere ancora da mostrare (gancio nuovo di sola lettura `__CPM_CB754` = `cineBusyRef`: costruzione T, arco A, post-arco P).

| semi 13, 2021, 101, 404 (prima) | parete | playing | hl_result |
|---|---|---|---|
| partita intera | 421-506 s | 118-130 s | **259-341 s (63-67%)** |

- In `hl_result` la scena corre a ~1/10 del reale (4,5 s di scena in ~45 s di parete): quattro pagine GLB sul software della macchina.
- Ogni scena: costruzione ~0,7-2 s di scena → arco ~1-1,5 s → **post-arco ~2,5 s di scena (20-30 s di parete)** → a volte la finestra
  di lettura vuota (fino a 38 s di parete a scena gia' ferma).
- Il **contatto col portiere** (cio' che portiere-525 misura) cade sempre a fine arco / inizio post-arco: al massimo 0,25 s di scena
  dopo l'inizio del post-arco, in 28 scene su 28.
- Quindi quasi meta' di `hl_result` e' post-arco DOPO la misura: col runner piu' lento la partita arriva al tetto.

## Cosa cambia (solo sonda + un gancio di lettura)
- `misura-410-vere.mjs`: la sonda tocca **«Continua»** (lo skip manuale, `data-cpm="continua-hl-v2"`, libero nel gioco) quando
  (a) il post-arco e' cominciato da 0,6 s di scena, il contatto col portiere e' gia' registrato se c'era una reazione, e la clip di parata
  del portiere e' finita; oppure (b) la scena ha dichiarato qualcosa e poi ha smesso da 0,5 s di scena. Una scena che non dichiara mai
  nulla aspetta come prima. `CPM_SALTA754=0` = sonda di prima.
- `portiere-525.mjs`: stampa parete in hl_result e minuto raggiunto; `__CPM_NO_G754=1` = sonda di prima (braccio rosso).
- `src/15-live-match.jsx`: `window.__CPM_CB754` (lettura di `cineBusyRef`, accanto a `__CPM_SCORE`). Il gioco non cambia.
- Il tetto (540 s) e le soglie del guardiano NON cambiano.

Prima stesura scartata, misurata: chiudere appena il post-arco e' cominciato lasciava la coda della clip di parata nella scena dopo
(1 fotogramma di «tuffo prima del tiro» nel VERDE, semi 13 e 404 scena 3). Da qui la condizione «clip di parata finita»: dopo, 0.

## Esiti (banco, CPM_CHROME=/opt/pw-browsers/chromium)
| controllo | esito |
|---|---|
| 4 semi, con la chiusura | 363-398 s, tutte al 90', hl_result 206-237 s (era 421-506 / 259-341) |
| **stesso carico, 4×seme 101, SENZA (rosso 754)** | **4 su 4 fermate dal tetto a 541 s, al minuto 55-65** (hl_result 393-403 s): il sintomo del runner, riprodotto |
| **stesso carico, 4×seme 101, CON** | **4 su 4 al 90' in 442-460 s** (hl_result 284-302 s) |
| `portiere-525` intero | ✅ ~17 min. Verde: 4 partite, 0 fermate, mediana 397 s, 0 difetti su 3 parate. Rosso (`__CPM_NO_G525`): 0 fermate, mediana 423 s, tuffo prima del tiro in 3 su 3 |
| `mappa-unica` | ✅ |
| build-src + check-src | ✅ |
| trenino del giro su GitHub (corsa 47988866184) | **non giocato**: 0 posti, 18 macchine su 18 al treno di notte. Ritentato col push del rapporto (vedi sotto) |
| **trenino del giro su GitHub (corsa 47991424222, rilanciata a mano, commit 1a5fc2a1)** | portiere-525 ✅ 1925 s, ma **le partite restano TUTTE fermate dal tetto**: verde 8 su 8 (minuto mediano 38, hl_result mediana 386 s), rosso 4 su 4 (minuto 40, 401 s). Verde 0 difetti su 3 parate, rosso tuffo prima del tiro in 1 |

## Esito sul runner: NON basta
Sul banco la chiusura porta la partita al 90' in ~400-460 s; sul runner, con la stessa chiusura accesa, in 540 s si arriva al minuto
**38-40**. Il runner gioca circa 4-5 volte piu' piano del banco (anche il gioco fluido: una partita intera sul banco tiene ~120 s di
`playing`). La parte d'attesa che ho tolto e' reale ma piccola rispetto a questo divario: il difetto vero e' la velocita' della scena
sul runner con quattro pagine GLB accese, la stessa famiglia del giro 752 (braccio PC di lentezza-540 ×2,64 su GitHub).
Il guardiano resta giudicabile (3 parate nel verde, rosso visto), ma gioca un terzo di partita.

Strade per il giro dopo (non provate, stime): (1) sul runner `CPM_PAR=2` (due pagine per macchina): se il collo e' il disegno senza
scheda grafica le partite si allungano meno, ma il guardiano raddoppia i gruppi; (2) aspettare l'esito del 752 sulla causa comune;
(3) dichiarare il tetto in minuti di gioco invece che in secondi (decisione tua: alzerebbe la durata del guardiano sul treno).

## Cosa NON posso confermare
- Che sul runner tutte le partite stiano sotto 540 s: il banco con lo stesso carico dice si' (460 s contro un taglio a 541), ma il runner
  e' piu' lento del banco e non l'ho visto girare. La prova vera e' il prossimo trenino/treno: riga
  «giro 754: … fermate dal tetto di parete prima del fischio: 0».
- Non ho girato la catena completa per il gancio in src/15 (solo lettura, nessun effetto sul gioco): la giudica il trenino.

## Resta aperto
- Voce nuova: seme 101 scena 5 (tiro su palla bassa, ~0,22): a volte il pallone passa a 1,2-2,2 u dal bacino visibile (1 su 4 senza la
  chiusura, 2 corse su 4 con). Variabilita' del gioco a pochi fotogrammi, gia' presente prima di questo giro: oggi il guardiano non la
  vede quasi mai, ma puo' diventare un rosso del verde.
- Voce nuova: toccando «Continua» durante il post-arco di una parata, la clip del portiere passa per un fotogramma nella scena dopo
  (misurato con la prima stesura). Lo puo' vedere anche un giocatore che salta in fretta.
