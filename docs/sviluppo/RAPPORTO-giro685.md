# Rapporto giro 685 — PO-869 «sui pizzetti chiari o radi (45, 68, 113) il miglioramento del giro 667 si vede poco»

Ramo `sviluppo/giro685-pizzetti-chiari` da `main` (ee6e6ed, 7.999.264). Non toccati: `GAME_VERSION`, `main`, `docs/governo`, `ROSSI-DICHIARATI`.
Rosso del giro: `window.__CPM_NO_G685` (la testa torna quella del giro 667).

**Tutte le misure sono sul banco delle teste (`teste-470.html`: corpo CGTrader vero, lod0, blocco TESTE470 vero di src/16, cottura vera,
rendering software headless). Non sono misure del telefono.** Due luci:
- «piatta»: la luce del banco usata dai giri 589/667;
- «notte»: la luce di notte del banco + la compensazione della partita di notte `RESA240.partita.night` ([1,13 · 0,62 · 0,535]) messa
  sulla testa come la mette `_pelle225` in partita (`uResa240`). Non e' una partita vera: e' la stessa testa con la luce e la compensazione
  della notte. Lo sfondo resta verde solo per la misura.

## 1. Il difetto c'e' su main? Si'

Sonda nuova `tests/visual/misura-685.mjs` (usa `misura-589.mjs`, camera bassa come `pizzetto-667`). **Contrasto** = L* della guancia alta
(mediana, stessa zona del 589) − L* medio della zona, centro ±0,3 u (u = occhi→bocca):
- **F fondo del pizzetto**, la fascia sopra il contorno del mento: resa 1,36-1,48 u sotto gli occhi, figurina 1,55-1,75 (le zone del 667);
- **Z pizzetto intero**: resa 1,10-1,48, figurina 1,10-1,75.

Su main (= giro 667), luce piatta: fondo 45 **10,3** · 68 **11,7** · 113 **3,3** L*, contro 12,3 · 27,0 · 20,3 della figurina
(rapporto 0,84 · 0,43 · 0,16). Di notte 16,0 · 18,1 · 11,1 (rapporto 1,30 · 0,67 · 0,55).

Causa, misurata sul profilo verticale al centro del mento (L* medio a passi di 0,05 u): nelle figurine la fascia piu' scura e' proprio sopra il
contorno (68: 25-36 L*, 113: 34-46); sulla resa la stessa fascia arrivava a 48 (68) e 56 (113). Il giro 667 porta il fondo del pizzetto a
quota 1,519, **sotto** il punto in cui il ritratto si spegne (`S.MENTO` 1,5247, peso sulla normale del giro 488): la parte piu' scura cadeva
dove il ritratto non si vede piu' e li' usciva la pelle di base, chiara. Sui pizzetti fitti la parte alta basta a «fare pizzetto»; su quelli
chiari o radi la parte alta e' quasi pelle, quindi il pizzetto spariva.
Escluso come causa principale: l'accordo della luce sotto la bocca (giro 493). Spento (`__CPM_X493='G'`) il fondo sale di 1,5 L* al massimo.

## 2. Cosa cambia (src/16, solo chi ha il pizzetto nel catalogo: colonna 11 di `figurine.json`)

- `_leggi470` (blocco 667): **al centro** il fondo cade piu' in alto, sul davanti visibile del mento (`K.yC6` 1,530 invece di 1,519), e il
  fondo che ci va e' `K.d6` = 0,06 u piu' su dell'ultima riga di barba trovata (quella riga e' gia' il passaggio al collo, piu' chiara).
  Il fattore in piu' vale solo al centro (pieno fino a 1 cm, nullo a 2,8 cm): piu' in largo il bordo del pizzetto sale verso la mascella e,
  con lo stesso fattore, fra barba e contorno restava una striscia di pelle (vista sulle foto di 10, 58, 77 con 2,0-3,6 cm; sparita con
  1,0-2,8). Sotto quel fondo si legge il fondo, mai il collo del ritratto.
- Colore del fondo `R.c685`: media del ritratto nella fascia di 0,04 u sopra quel fondo, centro ±0,2 u (la riga che arriva al contorno; con
  0,10 u usciva piu' chiaro della fascia sopra, una riga beige sul 10).
- `_cuoci470g`: sotto il fondo il ritratto cede (in 5 mm) e sotto il contorno, al centro (pieno fino a 1,4 cm, nullo a 3,4), c'e' il colore del
  fondo con la grana della barba (stesso canale `bar` della barba sotto il mento), anche dove prima c'era la barba di lato (`bMento`).
  Dove il ritratto vale pieno non cambia niente.
- `_v685()` entra nella firma delle teste salvate (`_firma502`): le teste in cache si ricuociono una volta. Manopole solo banco:
  `__CPM_K667` (yC6, d6, f0, f1, x4-x7, b6, c6) e `__CPM_C685` (colore di prova per vedere la zona). Testimone `__CPM_T685` (n, k, colore).
- `misura-589.mjs`: opzioni nuove `luce`, `resa`, `grezzo`, `L`, `win` (e `CPM_WIN589` per le variabili di finestra). Senza opzioni misura
  come prima (il rosso 685 di `pizzetto-667` ridà esattamente i numeri del 667: 0,703 · 0,792).

Provati e scartati (foto guardate): yC6 1,532 con d6 0,08 (striscia di pelle ai lati del mento) · fondo senza `d6` (riga chiara sotto la fascia
scura: il collo del ritratto) · maschera larga 3-5,2 cm per il colore sotto il mento (riga scura sotto una striscia beige ai lati).

Cosa NON cambia: rasati, baffi, barbe corte e piene (P2 0,033 invariato; P3: nessuna testa senza pizzetto toccata), sopra la bocca e baffi
(P4 0,821 invariato), profilo, basetta, chioma, nuca, prestazioni (qualche lettura in piu' per testa in `_leggi470` e in cottura, niente per
fotogramma), corpi spenti.

## 3. Prima / dopo (contrasto del fondo, L*; rapporto resa/figurina)

| figurina | luce | figurina | resa prima → dopo | rapporto prima → dopo | Z figurina | Z resa prima → dopo |
|---|---|---|---|---|---|---|
| 45 | piatta | 12.3 | 10.3 → **19.1** | 0.837 → **1.553** | 5.1 | 9.8 → 11.9 |
| 68 | piatta | 27 | 11.7 → **27.5** | 0.433 → **1.019** | 10.6 | 9.3 → 14.1 |
| 113 | piatta | 20.3 | 3.3 → **16.1** | 0.163 → **0.793** | 10.3 | 5.3 → 8.7 |
| 45 | notte | 12.3 | 16 → **21.6** | 1.301 → **1.756** | 5.1 | 11.6 → 13.1 |
| 68 | notte | 27 | 18.1 → **27.7** | 0.67 → **1.026** | 10.6 | 12.1 → 15.2 |
| 113 | notte | 20.3 | 11.1 → **19.1** | 0.547 → **0.941** | 10.3 | 8.3 → 10.3 |
| 4 | piatta | 32.4 | 23 → **37.7** | 0.71 → **1.164** | 17.3 | 18.4 → 23.4 |
| 10 | piatta | 51.9 | 33.4 → **52** | 0.644 → **1.002** | 29.9 | 18.3 → 25.5 |
| 50 | piatta | 36.3 | 31.1 → **32.9** | 0.857 → **0.906** | 21.8 | 14.7 → 16.8 |
| 58 | piatta | 35.4 | 26.1 → **41.1** | 0.737 → **1.161** | 23.9 | 17.3 → 22.2 |
| 77 | piatta | 46.8 | 27.3 → **43.3** | 0.583 → **0.925** | 28.3 | 14.6 → 20.7 |
| 4 | notte | 32.4 | 24.6 → **33.5** | 0.759 → **1.034** | 17.3 | 18.3 → 21.4 |
| 10 | notte | 51.9 | 30.9 → **41.8** | 0.595 → **0.805** | 29.9 | 17.4 → 22 |
| 50 | notte | 36.3 | 26.2 → **27.7** | 0.722 → **0.763** | 21.8 | 13.2 → 14.9 |
| 58 | notte | 35.4 | 24.2 → **33.6** | 0.684 → **0.949** | 23.9 | 14.8 → 18 |
| 77 | notte | 46.8 | 25.8 → **35.2** | 0.551 → **0.752** | 28.3 | 14.2 → 18 |

Nessuno degli 8 pizzetti del campione peggiora. Foto: `docs/collaudo-po/685-pizzetti-chiari-prima-dopo.jpg` (45, 68, 113: figurina · prima e
dopo con la luce piatta · prima e dopo di notte) e `docs/collaudo-po/685-altri-pizzetti-prima-dopo.jpg` (4, 10, 50, 58, 77); anche in
`/mnt/project-files/giro685/`. Sono ritagli di bocca e mento, senza nomi.
Guardando le foto: 68 ha ora la fascia scura sul contorno come la figurina; 113 ha un pizzetto che si vede fino al contorno (prima quasi
niente); 45 e' piu' marcato della sua figurina (vedi «aperto»).

## 4. Guardiano `npm run pizzetto-667` (braccio rosso nuovo)

`pizzetto-667.mjs` aggiunge **P5**: su 45, 68, 113, luce piatta e notte, il MINIMO del rapporto «contrasto del fondo resa / figurina» >= 0,70
(soglia in `pizzetto-667-soglie.json`, fissata dopo aver visto i bracci). Testimone 685 vuoto nel verde = non giudicato (= rosso).
Tre bracci nello script npm:
- verde: P1 0,964/1 · P2 0,033 · P3 0 · P4 0,821 · **P5 piatta 0,793 · notte 0,941** → VERDE;
- rosso 667 (`CPM_NO667=1`, spegne anche il 685): P1 0,32/0,359 ✗ · P5 0,025 / 0,468 ✗, P2-P4 verdi → «ROSSO come atteso»;
- **rosso 685 (`CPM_NO685=1` → `__CPM_NO_G685`)**: P1-P4 verdi (0,703/0,792 = numeri del 667) · P5 0,163 / 0,547 ✗ → «ROSSO 685 come atteso».
~3 min 25 s per i tre bracci. Riga della MAPPA: e' gia' quella di `src/16` (pizzetto-667), `npm run mappa-unica` verde.

## 5. Catena

`node ci-runner.mjs giro pizzetto-667 barba-589 teste-502 volti-507 teste-chiare-532` (+ 17 sentinelle), sul codice finale (build ricomposto,
`check-src` ok), dentro il turno con attese in primo piano: **22/22 verdi, nessuno instabile**: pizzetto-667 188 s · barba-589 143 s ·
teste-502 200 s · volti-507 605 s · teste-chiare-532 295 s · mappa-unica · test:logic · save-compat 108 s · replay 49 s · migrazione-194 ·
design-system · tema-unico · griglia-mobile 184 s · render-3d-023 · tunnel-285 175 s · home-298 120 s · web-237 · career-critical 349 s ·
battito-264 354 s · partita-vera 406 s · gk-dive-sync 196 s · schermate-97 116 s.
Non girati in questo giro (li gira il treno): pelle-240, teste-568, stempiati-554, macchie-556, capelli-526 e il resto della riga di src/16.
I file che la catena riscrive da se' (`docs/collaudo-grafico/`, `docs/governo/STABILITA.json`) riportati com'erano.

## 6. Cosa resta aperto

- 45: il pizzetto della figurina e' quasi invisibile (contrasto del fondo 12,3, del pizzetto intero 5,1) e ora la resa e' piu' marcata della
  figurina (rapporto 1,55 di giorno, 1,76 di notte; prima 0,84 e 1,30). Non l'ho attenuato per una figurina sola: da guardare sul telefono.
- 113 resta il piu' debole (0,79 con la luce piatta): la parte alta del mento della figurina e' pelo radissimo chiaro, che a 512 px di trama
  si confonde con la pelle.
- Sotto il contorno, al centro, il mento ora ha il colore del pizzetto: visto molto dal basso e' una zona scura che prima era pelle. Le camere
  del gioco guardano quasi sempre da sopra; non l'ho misurato in partita.
- Non posso confermare l'effetto sul telefono ne' in una partita vera di notte: misure solo sul banco (luce di notte del banco + RESA240).
- Voce nuova: nessuna.
