# Rapporto giro 589 — PO-686 «barba e tagli di capelli dei corpi 3D dalla figurina»

Ramo `sviluppo/giro589-barba-capelli` da `main` (0067f94, 7.999.249). Non toccati: `GAME_VERSION`, `main`, `docs/governo`,
`ROSSI-DICHIARATI`, la zona dell'abito del mister (giro 581). Rosso del giro: `window.__CPM_NO_G589` (la barba di lato torna quella di main).

**Tutte le misure sono sul banco delle teste (`teste-470.html`: corpo CGTrader vero + blocco TESTE470 vero di src/16, cottura vera, luce
piatta, rendering software headless). Non sono misure del telefono del PO.**

## 0. Cosa chiedeva la voce e cosa c'e' gia' su main

La voce (27/11) proponeva barba a STRATO con 4 tipi e CALOTTE di capelli per 6 tagli su 8, scelti da una tabella figurina→aspetto. Dopo
quella data la strada e' cambiata (PO-700, giri 467/470, teste accese di default dal 496): il volto, l'attaccatura, la barba e i baffi
sono il RITRATTO della figurina proiettato sulla testa; i lati e la nuca seguono cio' che il ritratto mostra; la chioma e' geometria
portata alla sagoma della figurina. La «tabella unica figurina→aspetto» esiste: `assets/teste470/figurine.json` (1.000 righe, generata da
`tools/teste-470-figurine.py` dal manifest dei ritratti): classe del taglio (R rasati · S stempiati · D corti lisci · W mossi · C ricci
corti · M ricci medi · A afro · L raccolti · F lunghi) e barba sulla mandibola si/no (barba corta e piena si'; rasato, baffi, pizzetto no).
Un taglio o una barba nuovi si aggiungono rigenerando quella tabella, senza toccare il codice. Non ho rifatto strati ne' calotte: la
domanda del giro e' quindi «la testa 3D corrisponde alla sua figurina, per tipo di barba e per taglio?».
Licenza CGTrader: verificata dal PO il 28/11 (PO-700, Royalty Free, modifiche permesse). Questo giro non tocca file del pacchetto.

## 1. Misura su main — sonda nuova `tests/visual/misura-589.mjs`

Campione deterministico: per ogni coppia (tipo di barba del manifest × classe del taglio) il primo volto del manifest → **40 teste**
(5 tipi × 8 classi; F non ha coppie libere). Regola indipendente dal gioco, uguale su figurina e resa: «pelo» = 16 L* piu' scuro della
pelle di riferimento o 16 di tinta lontano. Davanti come `misura-554` (stessa scala, occhi e bocca); di profilo (±90°) zone nello spazio
della testa proiettate dall'osso, pelle di riferimento sullo zigomo.

| quota di pelo, mediana (main) | rasato (8) | baffi (8) | pizzetto (8) | barba corta (8) | barba piena (8) |
|---|---|---|---|---|---|
| davanti, baffi — figurina / resa | 0,22 / 0,01 | 0,72 / 0,82 | 0,80 / 0,84 | 0,80 / 0,82 | 0,95 / 0,98 |
| davanti, mento — figurina / resa | 0,07 / 0,06 | 0,13 / 0,12 | 0,37 / 0,20 | 0,36 / 0,32 | 0,66 / 0,66 |
| davanti, guance — figurina / resa | 0,28 / 0,00 | 0,22 / 0,03 | 0,26 / 0,04 | 0,29 / 0,33 | 0,42 / 0,42 |
| profilo, mandibola | 0,01 | 0,01 | 0,03 | **0,94** | **1,00** |
| profilo, **basetta** (davanti all'orecchio, fra occhi e −3 cm) | 0 | 0 | 0 | **0** | **0** |

Taglio, cima della sagoma di profilo sopra il cranio liscio (mm, mediana): R −0,7 · S 2,8 · L 2,8 · C 3,7 · A 4,7 · D 6,6 · W 9,4 · M 20,2.
Foto di tutte e 40 (figurina · davanti · profilo dx · profilo sx): `/mnt/project-files/giro589/589-catalogo-40-main.jpg`.

Lettura, numeri e foto insieme:
- **davanti** la barba corrisponde per tipo (baffi, pizzetto, corta, piena), come gia' misurato dal 554. Le «guance» 0,2-0,3 delle figurine
  rasate sono lo strumento (ombra ai bordi del viso, gia' nel rapporto 554). Il **pizzetto** esce con meno mento della figurina (0,20 contro
  0,37 di mediana): non corretto qui, lo lascio aperto (§5).
- **i tagli** seguono la classe della figurina (rasati sul cranio, ricci medi i piu' alti, raccolti col nodo), nelle foto riconoscibili.
- **difetto trovato:** di profilo, sui 16 barbuti, la barba di lato si fermava a ~3,8 cm sotto gli occhi e la chioma cominciava sopra
  l'orecchio: **una striscia di pelle di 2-4 cm fra capelli e barba davanti all'orecchio, basetta 0 su 16 teste**, mentre le figurine con
  barba corta o piena mostrano la barba che sale lungo il bordo del viso fino ai capelli.

## 2. Causa misurata

La barba di lato (dal 488) e' la «cucitura» in `_cuoci470g` (src/16): il rapporto fra il colore del bordo del ritratto e la pelle prosegue
verso l'orecchio. Per i barbuti il punto di campionamento scende fino a 28 mm all'orecchio, ma la forza della barba (`kb`) ha una porta in
quota fissa: spenta sopra `S.EY − 0,024` (≈ 1,615, 2,4 cm sotto gli occhi) a qualunque angolo. La linea dei capelli davanti all'orecchio
(`_att568`, 70-84°) sta a 1,62-1,64. Fra le due quote nessuno dipingeva niente. Testimone `window.__CPM_T589` (bordo alto della barba sul
ritratto per lato): il bordo del ritratto a 42-57° vede la barba solo fino a ~1,54 (anche sulle barbe piene), quindi la porta non poteva
venire da li'.

## 3. Cosa cambia (src/16, una funzione nuova e tre sostituzioni nella cucitura)

Solo per chi ha la barba sulla mandibola (catalogo) e solo nella fascia davanti all'orecchio:
- fra 42° e 70° il colore si prende dal bordo del ritratto **alla quota della bocca** (`S.MY`), non dalla guancia sopra la barba: se li' il
  ritratto non e' scuro, `kb` resta basso e la basetta non nasce (si regola da sola sulla figurina);
- la porta in quota sale **in diagonale** da `S.EY − 0,024` (54°) fino alla linea dei capelli + 8 mm (86°), poi si spegne prima
  dell'orecchio (86-94°).
- `_v589()` entra nella firma delle teste salvate (`_firma502`): le teste in cache si ricuociono una volta.

Provati e scartati (foto guardate): rampa 56-72° (colonna con lo spigolo verticale davanti), porta solo sopra la vecchia quota (macchia
isolata davanti all'orecchio, staccata dalla barba della mandibola). Scelto: rampa 42-70° col colore e porta in diagonale 54-86°.

Cosa NON cambia: davanti (ritratto proiettato), baffi, pizzetto, rasati (nessuna basetta inventata: 0 su 24), chioma e tagli, colore dei
capelli, nuca, stempiati (554/568), prestazioni (stesso conto per texel durante la cottura, niente per fotogramma), corpi spenti.

## 4. Prima / dopo

| | main (`__CPM_NO_G589`) | giro 589 |
|---|---|---|
| B1 basetta di profilo, barbuti (16), mediana | **0** | **0,56** (corta 0,77 sul campione di 8 · piena 1,0) |
| B2 basetta, rasati/baffi/pizzetto (24) | 0 | 0 |
| B3 mandibola di profilo, barbuti / altri | 1,00 / 0,02 | 1,00 / 0,02 |
| B4 baffi davanti, chi li ha / rasati | 0,82 / 0,01 | 0,82 / 0,01 |
| davanti guance/mento/baffi, tutti i tipi | — | identici a main (stessa tabella del §1) |

Foto: `/mnt/project-files/giro589/589-basetta-prima-dopo.jpg` e `docs/collaudo-po/589-basetta-prima-dopo.jpg` — i 16 barbuti, per riga:
figurina · profilo destro prima · dopo · profilo sinistro prima · dopo. ⚠️ L'effetto si vede ma e' contenuto: la basetta nuova ha la grana
della barba ma una tinta abbastanza uniforme; su alcune barbe scure (75) e' piu' scura della barba sotto.

## 5. Guardiano `npm run barba-589`

`barba-589.mjs` (soglie in `barba-589-soglie.json`, fissate dopo aver visto i due bracci): B1 ≥ 0,35 · B2 ≤ 0,10 · B3 barbuti ≥ 0,6 e
altri ≤ 0,15 · B4 baffi ≥ 0,5 e rasati ≤ 0,2; teste ≥ 36 (16 barbute, 24 altre), «non giudicato» = rosso. Verde col giro; rosso con
`CPM_NO589=1` (deve cadere B1 e restare verdi B2-B4). Misurato: verde 0,564 / 0 / 1 · 0,02 / 0,818 · 0,009 → VERDE; rosso 0 ✗ / 0 / 1 ·
0,02 / 0,818 · 0,009 → «ROSSO come atteso». ~45 s a braccio. Riga della MAPPA di `src/16` in `ci-runner.mjs` (`npm run mappa-unica` verde).

## 6. Catena

`node ci-runner.mjs giro barba-589 teste-568 stempiati-554 macchie-556 volti-507 capelli-526 teste-chiare-532 teste-502` (+ 17 sentinelle),
sul codice finale (build ricomposto, `check-src` ok), dentro il turno con attese in primo piano:
(catena in corsa al primo commit: esito nel commit successivo)

## 7. Cosa resta aperto (al PO)

- Pizzetto: davanti il mento esce con meno pelo della figurina (mediana 0,20 contro 0,37; 10, 50, 58, 77). Non corretto.
- La basetta nuova e' a tinta quasi uniforme; se dal telefono sembra una «fascia», il passo dopo e' prenderne il colore dalla barba della
  mandibola invece che dal bordo alla quota della bocca.
- I punti aperti del 568 restano (larghezza della testa, brizzolati lisci: PO-761).
- Non posso confermare l'effetto sul telefono: misure solo sul banco.
