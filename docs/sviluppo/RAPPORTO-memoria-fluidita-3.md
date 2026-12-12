# Rapporto: memoria e fluidita', terzo passo (12/12/2026, sera)

Richiesta di Antonio (12/12 17:19): «Non si possono migliorare performance e gestione della memoria?».
Ramo `claude/memoria-fluidita-3`, sopra `claude/memoria-ottimizzazioni-2`. Modello: Opus. Numero di giro: da assegnare dal treno.

## 1. Mappe delle maglie a risoluzione piu' bassa: NON fatto, e non serve
Le mappe dei giocatori sono gia' a 512. Le due da 1024 (~25 MB, `_shirtGeoMap(...,1024)` + `_liscia581`) servono SOLO alla giacca del
mister (`_scalda720` / `_giaccaTex573` con `SS581=2`, giro 581). Abbassarle = tornare al disegno del 573 (gia' esiste: rosso
`__CPM_NO_G581`). La tua decisione del 9/12 «mister in tuta, niente abito» le toglie del tutto: con la tuta `SS581=1` e la mappa a 1024
non si calcola piu' se si toglie anche il preriscaldamento di `_scalda720` per la giacca. Va fatto nel giro della tuta.
Voce nuova: «nel giro del mister in tuta togliere anche `_scalda720` (mappa a 1024 della giacca): −25 MB».

## 2. Fluidita': cosa pesa davvero in partita (misurato)
Sonda nuova `npm run profilo-fluidita` (`profilo-partita-fluidita.mjs`): profilo CPU di 60 s di partita vera, telefono 412x915, corpi accesi.
Sul banco il 68 % e' il disegno software della scheda grafica (non giudicabile). Fra il codice del gioco:
| cosa | quota della CPU |
|---|---|
| **preparazione delle teste delle figurine** (`_cuoci470g`, `_h470`, `scatG`, `_ss470`, `_ciocche474`, `_capelli474g`...) | **~15 %** |
| campo 2D del gioco fluido (`disegna`, `drawImage`) | ~2 % |
| giri sulla scena (`traverse`, caricatore lento delle texture) | ~1 % |
| misure del nome squadra (`_ecc254`, getBoundingClientRect) | 0,3 % |
Le teste dell'avversario nuovo si cuociono a fette anche DURANTE la partita: e' il lavoro piu' grande del gioco.

## Cosa cambia
- src/16 `_n470` (rumore della cottura): gli 8 angoli di ogni cella si tengono in una tabella da 4096 celle invece di ricalcolare 8 seni a
  ogni chiamata. Stessa aritmetica, numeri identici bit per bit. Memoria: ~360 KB fissi. Rosso `__CPM_NO_N470C`.
- Guardiano statico nuovo `npm run rumore-n470` (~1 s, riga src/16 della MAPPA): 1.200.000 rumori sul percorso delle ottave della cottura,
  diversi 0, seni per rumore 0,13 (prima 8). `npm run rumore-n470:rosso`: stessi numeri, 8 seni → ROSSO come atteso. `mappa-unica` verde.

## Numeri (profilo di partita vera)
- `_h470` (era la prima funzione del gioco): 2,5 s → 1,05 s su 60 s.
- La cottura ha un budget di tempo fisso, quindi il guadagno e' in teste pronte: nello stesso tempo di cottura (7,0 s su 45 s di partita,
  due bracci in parallelo) **11 teste cotte contro 8** (+37 %). Una sola prova per braccio: il numero e' indicativo.

## Cosa resta (proposte, non fatte)
- `scatG` (sfocatura a scatola dei capelli, 1,6 s su 60) e il corpo di `_cuoci470g`: si possono velocizzare, ma toccano la resa delle
  teste e i guardiani teste-*: giro Opus dedicato.
- Campo 2D: ridisegna tutto lo sfondo a ogni fotogramma; si potrebbe disegnare a 30 fps o solo cio' che si muove. Cambia la resa: da vedere col telefono.
- Catena completa non girata in sessione: la fa il treno.
