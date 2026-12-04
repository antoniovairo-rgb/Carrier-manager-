# Rapporto giro 568 — PO-753 «punti aperti del giro 554: teste fedeli alla figurina»

Ramo `sviluppo/giro568-teste-figurina`, creato dalla punta del ramo del 554 (`ff0ffe6`), che **non e' ancora su `main`** (verificato con
`git merge-base --is-ancestor`): il giro contiene quindi anche il lavoro del 554. Non toccati: `GAME_VERSION`, `main`, `docs/governo`,
`ROSSI-DICHIARATI`. Rosso del giro: `window.__CPM_NO_G568` (tutto torna com'era col 554). Solo banco: `window.__CPM_X568` ('S' stempiati ·
'N' nuca) per l'attribuzione, `window.__CPM_K568` per i parametri.

**Tutte le misure sono sul banco delle teste (`teste-470.html`: corpo CGTrader vero + blocco TESTE470 vero di src/16, cottura vera, luce
piatta, rendering software headless). Non sono misure del telefono del PO.** Zone separate dai giri in parallelo: il 564 (mister in panchina)
e il 556 (macchie dei volti) non toccano le righe cambiate qui (linea dei capelli ai lati, luce del fondo dei riccioli).

## a) Scalino degli stempiati — CORRETTO

**Misura prima** (`linea-554.mjs`, modello del gioco, 10 stempiate del guardiano 554, lati con tempia scoperta > 8 mm): gradino medio
**38,1 mm in 8°** (capelli pieni: mediana 27,5). Curve per grado: lo scalino stava fra 52° e 64° dal davanti.

**Causa misurata:** la linea dei capelli ai lati e' la linea anatomica del pacchetto (che fra 56° e 72° scende di ~60 mm per tutti: e'
la basetta davanti all'orecchio) **piu'** lo spostamento della tempia letto sul ritratto, che si spegne fra 50° e 100° (554). Per gli
stempiati i due cali cadono nello stesso tratto e si sommano.

**Cosa cambia** (src/16, `_dT568`, una sostituzione nel calcolo della copertura): solo per chi ha la tempia scoperta (spostamento > 0)
la linea risultante non scende piu' ripida di **2,5 mm per grado** a partire da 50°; dove scenderebbe di piu', resta piu' alta (la tempia
scoperta prosegue in diagonale verso l'orecchio). Tabella per grado calcolata una volta per testa. Provati 3,4 · 3,0 · 2,5 mm/° (gradino
su 22 lati: 38,3 · 34,2 · 29,6); scelto 2,5, l'unico che porta gli stempiati al livello dei capelli pieni.

| | 554 (`__CPM_NO_G568`) | giro 568 |
|---|---|---|
| S1 gradino stempiati, media su 19 lati (mm) | **38,1** | **26,0** |
| S2 gradino capelli pieni, mediana (mm) | 27,5 | 27,2 |
| F1 foto di fronte, attaccatura al centro \|resa − figurina\| (u) | 0,072 | 0,072 |
| F2 foto di fronte, stempiatura resa − figurina (u) | −0,045 | −0,045 |

Restano fuori dalla misura due teste quasi calve in cima (31 e 24 nel catalogo: ferro di cavallo), dove la «linea» salta dalla cima ai
lati per forma della testa e il gradino resta 42-80 mm: e' il ferro di cavallo della figurina, non lo scalino.
Foto: `docs/collaudo-po/568-stempiati-prima-dopo.jpg` — per riga: figurina · tre quarti dx prima · dopo · tre quarti sx prima · dopo.

## b) Testa 3D piu' stretta della figurina — CAUSA PRINCIPALE NELLO STRUMENTO, cranio NON toccato

**Misura** (`misura-568.mjs`, 18 figurine di tutti i tagli, larghezza della sagoma a 0 · 0,5 · 0,9 · 1,3 u sopra gli occhi, u = occhi→bocca).
La stessa resa fotografata con due camere: quella del banco usata dal 554 (fov 20°, 0,72 m) e una quasi ortografica (fov 4°, stessa
inquadratura).

| resa / figurina (mediana) | 0 u | 0,5 u | 0,9 u | 1,3 u |
|---|---|---|---|---|
| camera del banco (come il 554) | 0,80 | 0,81 | **0,76** | 0,61 |
| camera quasi ortografica | 0,94 | 0,92 | **0,89** | 0,98 |
| solo rasati, ortografica (5) | 0,96 | 0,92 | 0,96 | 1,29 |

**Causa misurata:** a 0,72 m i lati della testa (~10 cm dietro il piano di occhi e bocca, che fanno l'unita') escono rimpiccioliti dalla
prospettiva: **circa 13 dei 24 punti** di «strettezza» del 554 sono la camera di misura, non la testa. Resta uno scarto del 4-11 %. Non
l'ho corretto: non posso confermare con che lente e' fatta la figurina (se anche il ritratto ha prospettiva, lo scarto vero e' piu' grande;
se e' ortografico, e' quello della tabella), e allargare il cranio cambierebbe tutte le teste, compresi volto, cappelli e capelli dei giri
502-532, senza una misura che lo giustifichi. Una cosa misurata in piu': fra le iridi la resa e' piu' larga della figurina (IOD/u 0,82-0,83
contro mediana 0,77), quindi in unita' di iridi la testa 3D risulta ancora piu' stretta (~0,90).
Foto: `docs/collaudo-po/568-larghezza-banco-orto.jpg` — figurina · camera del banco · camera ortografica.

## c) Nuca piu' scura della figurina — CORRETTA per i ricci, aperta per le chiome lisce brizzolate

**Misura prima** (`nuca-568.mjs`, stessa regola del 554: testa vista da dietro contro il pelo della figurina; tutti i 20 brizzolati con
figurina + 12 ricci medi + 7 controlli): controlli dL mediana **−2,3**; ricci medi e corti (C, M) chiari e medi **−8…−13**; brizzolati
lisci (F, L) **−5…−9**.

**Cause misurate:**
1. **Ricci (C, M).** Sotto i riccioli di geometria il fondo del 478 ha luce media **0,74** (in sRGB: circa meta' della luce in lineare) e i
   riccioli coprono solo in parte. Togliendo i riccioli la nuca e' ancora 1-5 L* piu' scura: e' il fondo. Sulle chiome scure lo scarto in
   L* e' piccolo (−2…−3), sulle chiare e sui grigi grande.
2. **Brizzolati lisci (F, L: 230, 844, 516, 416...).** Il gioco non li riconosce come grigi (la regola del 478 vuole luce > 95 e saturazione
   < 0,34; 230 ha colore medio 60,50,37) e il colore della chioma e' la media dell'interno della chioma, piu' scuro del grigio che la
   figurina mostra davanti. La resa segue fedelmente quel colore (resa 19,9 L* contro colore del gioco ~21): **la causa e' nella lettura del
   colore dal ritratto, non nella nuca**. Provato e TOLTO un compenso esatto del «sale e pepe» del 488: non cambiava questi volti (non hanno
   il pepe) e schiariva oltre la figurina l'unico che ce l'ha (659: −0,6 → +1,4).

**Cosa cambia** (src/16, una costante nella cottura): sotto i riccioli il fondo tiene luce media **0,95** invece di 0,74, con lo **stesso
contrasto** (0,42: i «ciottoli» corretti dal 478 erano il contrasto, non la luce). Provati 0,86 e 0,95. Gli altri tagli: identici.

| nuca, resa − figurina, dL mediana | 554 (`__CPM_NO_G568`) | giro 568 |
|---|---|---|
| N1 ricci C/M (10: brizzolati, rossi, biondi, castani) | **−10,0** | **−4,4** |
| N2 controlli lisci e ricci corti (5) | −2,3 | −2,3 |
| brizzolati lisci F/L (non toccati) | −5…−9 | −5…−9 |

Foto: `docs/collaudo-po/568-nuca-prima-dopo.jpg` — figurina · nuca prima · nuca dopo (luce piatta).

## Guardiano `npm run teste-568`

`teste-568.mjs` (soglie in `teste-568-soglie.json`, fissate dopo aver visto i due bracci): S1 media ≤ 32 mm · S2 mediana ≤ 40 mm · N1 dL
mediana ≥ −7 · N2 dL mediana in [−4, 0]. Verde col giro; rosso con `CPM_NO568=1` (devono cadere S1 e N1 e restare verdi S2 e N2; «non
giudicato» = rosso). Misurato: verde 26,0 / 27,2 / −4,4 / −2,3 → VERDE; rosso 38,1 ✗ / 27,5 / −10,0 ✗ / −2,3 → «ROSSO come atteso». ~35 s a
braccio. Riga della MAPPA di `src/16` in `ci-runner.mjs` (`npm run mappa-unica` verde).

Sonde nuove: `misura-568.mjs` (larghezza, due camere), `nuca-568.mjs` (nuca), `foto-568.mjs` (foto della nuca). `linea-554.mjs` e
`misura-554.mjs` accettano anche `CPM_K568`/`CPM_X568`/`CPM_NO568` (aggiunta, nessun cambio di comportamento senza quelle variabili).

## Catena

`node ci-runner.mjs giro teste-568 stempiati-554 capelli-526 volti-507 teste-chiare-532 teste-502` (+ 17 sentinelle), dentro il turno
con attese in primo piano, sul codice finale (build ricomposto, `check-src` ok): **23/23 verdi al primo giro, nessun passo ripetuto**.
teste-568 58 s · stempiati-554 37 s · capelli-526 421 s · volti-507 810 s · teste-chiare-532 447 s · teste-502 215 s · mappa-unica ·
test:logic · save-compat · replay · migrazione-194 · design-system · tema-unico · griglia-mobile · render-3d-023 · tunnel-285 · home-298 ·
web-237 · career-critical 414 s · battito-264 421 s · partita-vera 747 s · gk-dive-sync · schermate-97.
I file che la catena riscrive da se' (`docs/collaudo-grafico/`, `docs/governo/STABILITA.json`) riportati com'erano. Non girati qui: gli altri
guardiani della riga di src/16 (serata, ritiro, volti-neri-515, teste-496, teste-470, ...): li gira il trenino.

## Cosa resta aperto (al PO)

- **Larghezza:** il grosso era la camera di misura; resta 4-11 % che non posso attribuire senza sapere la lente delle figurine. Se dal
  telefono la testa sembra ancora stretta, serve un giro dedicato al cranio (tocca tutte le teste).
- **Brizzolati lisci (F, L):** nuca e chioma piu' scure della figurina perche' il gioco non li legge come grigi. Correggerlo vuol dire
  cambiare la lettura del colore della chioma dal ritratto (regola del 478): giro a parte.
- **Ferri di cavallo (calvi in cima):** il lato della chioma comincia con un bordo netto; e' la forma della figurina, non toccato.
- Non posso confermare l'effetto sul telefono: misure solo sul banco.
