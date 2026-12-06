# Giro 683 — PO-880: una corsa del banco su sette parte con le posizioni logiche ferme

Ramo `sviluppo/giro683-banco-posizioni-ferme`, creato da main (f0fd7d21, 7.999.263). GAME_VERSION e docs/governo non toccati.
Tocca il gioco solo sul percorso del banco (src/15, ricomposto con build-src) e l'harness (`lib/harness.mjs`).

## Il compito
Il giro 675 ha visto che nelle scene forzate del banco (pilota `scene598`), in circa una corsa su sette, i difensori partivano 15-20 u piu'
indietro e nessuno arrivava sul tiro (4 deviazioni invece di 7-8). Misurare quando succede e cosa decide la modalita', poi correggere sonda o
harness con prova prima/dopo.

## Misura (sonda nuova `misura-683.mjs`)
Stesso pilota di scene598 (corpi accesi, teatro acceso, scene 2, 22, 62, 72, 145 con esito riuscito e fallito). Prima di ogni risoluzione legge
lo stato LOGICO (`__CPM_MP`): x media degli avversari di movimento e spostamento medio dei ventidue rispetto alla scena prima. Per ogni pagina
dichiara le candidate della modalita': motore del possesso gia' nato alla prima forzatura, cronometro, scritture del pressing.

| prova (main, prima della correzione) | pagine | ferme |
|---|---|---|
| 2 pagine da sola + 12 a quattro processi insieme | 14 | 0 |
| deviazione-628 braccio verde, 4 insieme | 4 | 0 (7-9 deviazioni) |
| **7 processi insieme** (carico forte, aperture 83-118 s) | 14 | **4** |

Le 4 pagine ferme: x media avversari 79,4 · 80,3 · 81,0 · 80,1 e 4,1-4,5 u a scena; le altre 10: x 86,8-91,0 e 9,3-11,9 u a scena.
**Il separatore e' netto: in tutte e 4 le pagine ferme, e in nessuna delle altre 10, il motore del possesso era gia' nato alla prima
forzatura.** Le scritture del pressing sono uguali nei due gruppi (2-7 per scena): non e' il pressing che salta i battiti.

## Causa
- Il motore del possesso nasce al primo battito di `playing` (src/15, blocco «7.870»). Sul banco il provino resta in `playing` finche'
  l'harness non chiama `__CPM_LOAD_ALL`: se la pagina e' lenta, un battito arriva prima e il motore nasce.
- Col motore nato, nelle scene offensive i ventidue li muove `scenaMuovi` (B3, src/15 «23/09 POC») partendo dalle posizioni ereditate,
  senza il ponte che nel gioco vero li ha gia' portati dove nasce la scena: i difensori restano dove li ha lasciati la scena prima.
- Senza motore li muove lo scrittore di scena (3DV-MOV), che porta i difensori fra l'eroe e la porta.
- Quindi il banco aveva due modalita' secondo il carico della macchina. La pagina lenta si provoca a comando: 4 s in `playing` prima di
  LOAD_ALL fanno nascere il motore ogni volta (x 76,0, 4,4 u a scena).

## Cosa cambia
1. `lib/harness.mjs`: `openMatch` aggiunge `banco683=1` all'indirizzo quando carica tutte le scene (non con `skipLoadAll`). Nuova opzione
   `attesaProvino` (solo per il guardiano: una pagina lenta deterministica).
2. src/15: con `banco683=1` (e solo sotto `?cpmtest=1`) il motore del possesso **non nasce** finche' il banco non ha forzato una scena,
   iniettato cronaca (`__CPM_BG_INJECT`) o avviato l'autoplay (`__CPM_FORCED_MODE===false`). Dopo, nulla cambia. Testimone `__CPM_B683`
   (nascite bloccate). Rosso `__CPM_NO_G683`.
   - Prima versione: sblocco a LOAD_ALL. **Non bastava**: sotto lo stesso carico 2 pagine su 14 ancora ferme (una con una nascita bloccata
     e il motore nato lo stesso): fra la chiamata a LOAD_ALL e il cambio di fase un battito vede ancora `playing`. Da qui lo sblocco alla
     prima forzatura.
3. `misura-598.mjs` (scene598) restituisce `pos683` (x media avversari e posizioni logiche alla scelta, per scena); `deviazione-628`
   lo stampa con `CPM_POS683=1`. Solo lettura.

La modalita' scelta e' quella in cui il banco stava 6 volte su 7 (motore non nato): e' quella su cui sono tarati i guardiani che usano le scene
forzate. Il gioco vero non ha `banco683`: nessun effetto.

## Cosa NON cambia
Il gioco vero, l'autoplay, le pagine aperte con `skipLoadAll`, le soglie di qualunque guardiano, `scenaMuovi`, lo scrittore di scena,
GAME_VERSION, docs/governo.

## Esiti
| controllo | esito |
|---|---|
| prova dopo, **7 processi insieme** (stesso carico della prova prima), corpi accesi | **17 pagine su 17** con le posizioni che seguono le scene (x 85,2-90,5 · 9,4-11,6 u a scena), motore mai nato alla prima forzatura; nascite bloccate in 7 pagine |
| (prova intermedia, sblocco a LOAD_ALL) | 12 su 14, 2 ancora ferme → corretto come sopra |
| `npm run banco-683` (nuovo) | ✅ verde: pagina lenta (5 nascite bloccate, x 87,0, 14,9 u) + pagina normale (x 85,9, 15,4 u) + rosso `__CPM_NO_G683` (motore nato, x 77,5, 4,9 u). Due corse verdi |
| deviazione-628 braccio verde, 2 insieme | 8 e 8 deviazioni toccate; una corsa verde, una rossa per «piede-pallone 0,73 > 0,60»: e' il difetto del giro 675 (non ancora su main), che c'era identico prima di questo giro (2 rossi su 4 nella prova prima) |
| validate-situations | ✅ 14/14, fingerprint 00001505, 0 failure |
| `node tools/check-src.mjs` | identico byte per byte |
| `npm run mappa-unica` | verde (banco-683 nella riga di src/15) |

Due processi della prova dopo (su 7) sono usciti all'apertura: timeout del clic su «Inizia il provino» col carico a sette browser, prima
che la partita partisse (il codice cambiato non era ancora in gioco). Le 4 pagine mancanti le ho rigiocate con altri 7 processi insieme
(7 su 7 sane). Non posso dire se quel timeout succedeva anche prima: nelle prove prima non e' capitato.

Non girati: la catena completa e la mappa intera (le fa il treno; avendo toccato `lib/harness.mjs`, file condiviso, il trenino potrebbe
scegliere il treno completo), i guardiani che usano scene598 oltre a deviazione-628. Nessun collaudo sul telefono: il gioco vero non cambia.

## Cosa resta aperto
- Voce nuova: sul banco forzato le scene si giocano con lo scrittore di scena (3DV-MOV), mentre nel gioco vero i ventidue li muove
  `scenaMuovi` dopo il ponte del motore. Il banco ora e' stabile, ma misura sempre la modalita' «senza motore»: un banco fedele al gioco vero
  farebbe nascere il motore e il ponte verso la scena prima di ogni forzatura. Lavoro grande, tocca tutti i guardiani tarati sul banco.
- Voce nuova: il clic su «Inizia il provino» puo' andare in timeout con sette browser insieme (harness `clickByText`, 2 aperture su 21 in
  questa prova). Da misurare se capita anche coi carichi del treno.
- Il giro 675 aveva aggiunto a deviazione-628 una «ripetizione dichiarata» per questo caso: con questa correzione non dovrebbe piu' servire,
  ma il giro 675 non e' su main e non ho potuto provarlo insieme.
