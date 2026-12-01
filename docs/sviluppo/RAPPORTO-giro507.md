# RAPPORTO giro 507 — nasi pronunciati, fronte troppo alta, ciuffo a punte (PO-713)

Giro del 01/12/2026. Base: `sviluppo/giro502-teste-prima` (`c693f4a`). Ramo: `sviluppo/giro507-nasi-fronte`.
`GAME_VERSION`, `main` e `docs/governo` non toccati. Rosso del giro: `window.__CPM_NO_G507` (tutto il giro: torna la testa del 502).
Solo banco: `window.__CPM_X507` (`N` naso · `A` attaccatura · `F` fili spenti, per attribuire) e `window.__CPM_K507` (parametri).

**Nota del PO 01/12** (teste online dalla 7.999.223): «per i volti occhio ai nasi pronunciati ed alla fronte troppo alta».

**In una riga.** Naso dalla radice **20,2 → 14,9 mm** (mediana su 1.000 figurine) con la punta meno a spigolo (angolo di profilo
**148° → 162°**); attaccatura 3D sopra quella della figurina **+5,1 → 0 mm** (mediana su 974 figurine leggibili), fotografata
**+0,045 → −0,005** occhi-bocca; fili frontali del 502 al 25 % e irregolari: «punte» del ciuffo resa/figurina **2,0 → 1,3**.
Gli stempiati marcati e i ricci corti stretti del 496 restano **per scelta** con la fronte del 502 (sotto, §3).

## 1. Le cause, misurate

| Difetto | Causa misurata | Numero (502) |
|---|---|---|
| naso pronunciato | dopo il −18 % del 488 e il −14 % del 493 la sporgenza della punta dalla radice resta ~20 mm per tutti; la parte davanti al piano z 0,098 e' un cuneo con la punta a spigolo (angolo fra dorso e columella a 5 mm dalla punta) | sporgenza mediana **20,2 mm** (p10-p90 18,8-21,7) · angolo **147,9°** (p10-p90 145-151) |
| fronte alta | la scala verticale sopra le sopracciglia (`R.syS`) e' fissata perche' la CIMA della figurina vada sulla cima del cranio + lo spessore tipico della classe: quando e' piu' piccola della scala del volto (`syS/sy` 0,86-0,94 sulle figurine del PO) stira tutta la fronte e l'attaccatura sale | attaccatura 3D sopra la figurina (scala occhi-bocca): mediana **+5,1 mm**, p90 **+10,5**; per classe A 7,0 · S 7,0 · R 6,8 · L 6,3 · D 6,2 · M 5,9 · F 5,7 · K 3,9 · W 3,3 · C 2,1; 821 +12,5 · 560 +8,2 · 84 +7,7 · 631 +5,0 · 439 +3,3 |
| ciuffo a punte | i fili del 502 (contrasto 0,5 × grana, verso lo scuro) nella fascia della fronte | p95 del passa-alto verso lo scuro nella fascia 0-10 mm sopra l'attaccatura, resa/figurina, mediana sulle lisce **2,0** (439 0,30 contro 0,11 della figurina) |

⚠️ **Due trappole trovate per strada** (costavano un rapporto sbagliato):
- l'«attaccatura» del catalogo 467 (`riga[3]`) parte dalle sopracciglia e in 6 figurine su 10 si ferma li' (0,4 occhi-bocca sopra gli
  occhi): non e' usabile. Ho scritto `_att507` (colonna centrale del ritratto, dalla cima in giu', sulla chioma che il gioco gia' calcola);
- nel catalogo 467 anche **occhi e bocca** sono sbagliati su alcune figurine (782: occhi a 330 invece di 371 millesimi; 483: la «bocca» e'
  la base del naso, 559 invece di 636). La prima versione della sonda fotografica li usava e dava 782 «fronte +0,34 troppo alta» e 483,
  590, 857 «troppo bassa»: erano errori dello strumento. Corretta con occhi e bocca letti dal gioco; ora la lettura della figurina della
  sonda (regola fotografica) e quella del gioco (`_att507`) coincidono entro 0,05 su 22 figurine su 25.

## 2. Le correzioni (tutte in `src/16`, dentro `TESTE470-INIZIO…FINE`, dietro `_v507()`)

1. **Naso** (`_naso507`, applicato in `_pos502x` dopo il 488): sulla sola parte davanti al piano z 0,098 (stessa maschera del 488:
   funzione della posizione, uguale sui tre livelli; il volto dipinto e' proiettato di fronte e non si sposta) un altro 10 % lineare e
   una saturazione morbida `u → D·tanh(u/D)`, D = 22 mm: toglie di piu' dove il naso sporge di piu', la punta si arrotonda e radice e ali
   basse quasi non cambiano. Larghezza delle ali dalla figurina (493) intatta: p90/p10 1,177 in entrambi i bracci. La sporgenza non si
   legge dalla figurina (e' di fronte): **il valore e' una taratura sulle foto a 45° e di profilo, non una misura** — scelto guardando che il
   naso non diventi piatto ne' «a patata» (foto §5).
2. **Fronte** (`_modello470`): se `syS < sy`, la fronte del ritratto (dalle sopracciglia all'attaccatura della figurina, `_att507`) va
   nella scala del volto e la chioma (dall'attaccatura alla cima) nella scala che serve per arrivare ancora alla cima del cranio + lo
   spessore della classe (tetto 2,2 volte; oltre, la fronte si riprende quanto basta). Proiezione (`R.px`) e inversa (`R.inv`) hanno un
   terzo tratto. Mai piu' in basso di prima. La **classe dei capelli** (giro 493, spessore ai lati) si decide ancora con la scala di prima
   (`_lati507`): senza, 22 figurine passavano da ricci a corti crespi.
3. **Fili** (`_cuoci470g`, sopra i fili del 502): ampiezza al 25 % e modulata da un rumore largo (9 cicli) → niente punte regolari, resta
   un po' di fibra. A zero si tornava al «casco» liscio del 496 (provato, foto guardate).

**Esclusi per scelta (fronte del 502):**
- figurine con fronte alta (occhi→attaccatura oltre **1,2** volte occhi-bocca: stempiati marcati come 29, rasati come 9): col ciuffo centrale
  abbassato su 29 nascevano isole di pelle nella chioma (`teste-470` D2 2,12 % contro ≤ 1,9, attribuito con `__CPM_X507='A'`). «Lo
  stempiato resta stempiato»;
- i **ricci corti stretti** del 496 (A/C/M con 7-13 mm ai lati: 575, 846, 483, 782…): con l'attaccatura piu' bassa entravano piu' riccioli
  nella fascia della fronte e la grana di 483 saliva da 1,14 a 1,70 della figurina (`teste-496` R rosso, attribuito con `A`).

## 3. Misure prima / dopo — guardiano `npm run volti-507`

| Prova | 502 (`__CPM_NO_G507`) | 507 | Soglia |
|---|---|---|---|
| N1 sporgenza della punta dalla radice, mediana (1.000) | 20,17 mm | **14,92** (p10-p90 14,2-15,6) | ≤ 17 |
| N2 angolo di profilo alla punta (5 mm), mediana | 147,9° | **162,5°** | ≥ 155 |
| N3 larghezza delle ali dalla figurina p90/p10 (non peggiorare) | 1,177 | 1,177 | ≥ 1,09 |
| A1 attaccatura 3D sopra la figurina, mediana (974) | 5,14 mm | **0** | ≤ 1,5 |
| A2 idem, p90 | 10,46 mm | **4,37** (restano le escluse §2) | ≤ 5,5 |
| A3 attaccature piu' in basso della figurina di oltre 1 mm (non peggiorare) | 19 | 19 | ≤ 25 |
| F1 attaccatura **fotografata** (cottura vera, luce piatta, di fronte; regola indipendente dal gioco), resa − figurina, mediana su 25 | +0,045 | **−0,005** | ≤ 0,02 |
| F2 idem, il peggiore | +0,208 (590) | +0,13 (590) | ≤ 0,17 |
| F3 stempiati/rasati, min resa − figurina (non accorciare) | −0,014 | −0,042 | ≥ −0,08 |
| P punte del ciuffo resa/figurina, mediana sulle lisce | 2,00 | **1,32** | ≤ 1,6 |

Il rosso cade su N1 N2 A1 A2 F1 F2 P; N3 A3 F3 sono di non peggioramento e restano verdi nei due bracci. «Non giudicato» = rosso.
Soglie in `tests/visual/volti-507-soglie.json`, fissate sulla misura finale dei due bracci. Riga della MAPPA di `src/16` in `ci-runner.mjs`.
⚠️ A1/A2 usano la stessa lettura dell'attaccatura che usa il gioco (`_att507`): da sole sarebbero circolari. Il giudice indipendente e' F
(fotografie della resa, regola che non usa codice del gioco), e F e A dicono la stessa cosa.

Attaccatura fotografata per figurina (quota occhi→attaccatura / occhi→bocca; figurina · 502 · 507): 439 1,01 · 1,01 · 0,97 · 858 0,89 ·
0,90 · 0,88 · 773 1,21 · 1,19 · 1,19 · 84 0,88 · 0,99 · 0,92 · 560 0,93 · 0,99 · 0,92 · 631 0,86 · 0,92 · 0,87 · 821 1,13 · 1,27 · 1,11 ·
249 1,05 · 1,13 · 1,03 · 590 0,91 · 1,11 · 1,04 · 857 1,06 · 1,12 · 1,03 · 29 1,23 · 1,28 · 1,28 (escluso) · 483 1,11 · 1,18 · 1,18 (escluso)
· 782 1,09 · 1,20 · 1,20 (escluso).

## 4. Catena e guardiani

Catena `node ci-runner.mjs giro volti-507 teste-502 teste-496 teste-488 teste-470 visi-491 visi-493 pelle-240 spalle-146 corpi-073 partita-vera`
(+ sentinelle), dentro il turno con attese in primo piano sul registro, sul codice finale: **26/27 verdi**.
- **`spalle-146` rosso: preesistente, non del 507.** Rilievo «spalle ALTE da fermi» su un solo campione (highlight m0 −0,419 contro −0,43).
  Rifatto sulla **base del 502 pulita** (worktree di `c693f4a`): stesso rilievo, −0,427. Il 507 tocca solo la testa. Nel 502 la stessa
  catena era verde: e' un controllo al margine, da riparare (regola «instabile due volte si ripara») — fuori ambito qui.
- Una prima catena l'ho fermata a meta' (per PID, non con `pkill -f`) dopo tre rossi, tutti attribuiti e corretti:
  `teste-470` (29, sopra) · `teste-496` R (483, sopra) · `teste-502` **cadeva per un difetto suo**: su un clone nuovo `out/g502` non
  esiste (la creava solo la prova P, che gira dopo) → ora la crea.
- **`teste-502` C cambiato, dichiaro:** la prova misura la grana dei fili del 502 con `__CPM_X507='AF'` (attaccatura e fili del 507 spenti),
  cioe' controlla che il meccanismo del 502 sia intatto. Col 507 acceso la grana frontale dei lisci scende **per scelta** (fili piu' deboli
  e attaccatura piu' bassa che sposta la fascia misurata): 249 0,60 · 439 0,56 · 560 0,78 · 631 0,57 della figurina (502: 0,66-0,82). La
  soglia ≥ 0,65 del 502 non l'ho abbassata: le punte le giudica ora `volti-507` P.
- I file che la catena riscrive da se' (`docs/collaudo-grafico/`) riportati com'erano.

## 5. Le foto (in `docs/collaudo-po/`) — guardate prima di scrivere

- `507-vicino-{giorno,notte}-{439,858,773,84,560,631,29,273}.jpg` — banco delle teste, corpi accesi; riga alta 502, riga bassa 507;
  figurina · davanti · 45° · profilo. 29 e' lo stempiato di controllo, 273 il calvo (rasato a zero). Per 9 e 821 vedi il foglio.
- `507-foglio-16-volti-{giorno,notte}.jpg` — seme 491 (164 249 344 405 439 483 508 560 575 590 631 664 782 821 846 857): per riga
  figurina · 502 ×3 · 507 ×3.
- `507-partita-ingresso-5s-502-507.jpg` — partita VERA (412×915, notte, corpi accesi, stesso salvataggio), ingresso in campo +5 s, teste
  pronte 66/66 nei due bracci; 6 corpi di fronte, a 45° e di profilo. `507-partita-ingresso-fotogramma-502-507.jpg` i due fotogrammi interi.
- La foto del PO `223-ingresso-volti-nero.webp` sta solo su `main` (non sul ramo di partenza): l'ho guardata da li'. Nei primi piani
  dell'ingresso si vedono i nasi lunghi di profilo e le fronti alte di cui parla la nota.

**Cosa si vede meglio**: di profilo e a 45° il naso non domina piu' il volto e la punta non e' piu' un becco (773, 858, 439, 631 e in
tutto il foglio), senza diventare piatto; l'attaccatura di 439, 560, 631, 821, 249 e' scesa dov'e' nella figurina; il ciuffo di 439 e 560
non ha piu' le punte scure; 29 resta stempiato, 273 resta calvo; in partita i nasi di profilo sono piu' corti.

**Cosa si vede ancora male** (detto onestamente):
- **773 di tre quarti**: il naso e' piu' corto ma il dorso resta lungo e dritto; con la luce di giorno la punta si legge ancora un po'
  appuntita. La forma del naso e' ancora una sola per tutti (cambiano lunghezza, larghezza e sporgenza, non il profilo del dorso).
- **Ricci corti stretti** (782, 483, 846, 575): fronte del 502, quindi 782 ha ancora l'attaccatura piu' alta della figurina (+0,11
  occhi-bocca) e soprattutto **riccioli che la figurina non ha** (782 e 483 hanno capelli corti mossi): e' la classe del catalogo («afro»,
  «ricci medi») che il 493/496 corregge solo in parte. Non toccato qui.
- **Lisci di lato e da dietro**: restano «a casco» come nel 502 (e con fili piu' deboli la fascia frontale e' un po' meno fibrosa del 502:
  grana 0,56-0,78 della figurina invece di 0,66-0,82). Ho preferito meno fibra a punte che il PO ha bocciato.
- **84**: la resa ha l'attaccatura un po' piu' bassa della figurina (0,92 contro 0,88… la lettura del gioco dice 0,95): entro l'errore delle
  due letture, ma da tenere d'occhio.
- **590** (raccolti): resta 0,13 piu' alta della figurina; la lettura del gioco (1,07) e quella fotografica (0,91) qui non sono d'accordo
  (capelli tirati indietro, attaccatura poco netta).
- **273/calvo**: la calotta piu' scura sui lati/dietro che la figurina non ha (gia' dichiarata nei giri 496/502) c'e' ancora.
- In partita i volti restano piccoli (testa ~15 px nell'highlight): i miglioramenti si vedono nei primi piani e nelle cerimonie.

**Non eseguiti / non verificati**: telefono vero; gate 14/14 completo (il giro non tocca il motore: in catena `partita-vera`, `corpi-073`,
`gk-dive-sync`, `battito-264`, `render-3d-023` verdi); guardiani di carriera oltre a `career-critical`; la mappa intera della riga src/16
(la gira il treno); cerimonie fotografate da vicino; la memoria su disco (le teste del 502 si ricuociono da sole: la firma del codice e'
cambiata e include gli interruttori 507).

## 6. Commit e push

Il sistema dei permessi di questa sessione ha **bloccato `git commit`** (due tentativi). Il lavoro e' tutto nella copia di lavoro del ramo
`sviluppo/giro507-nasi-fronte`, gia' in `git add`; la patch completa (rispetto a `origin/sviluppo/giro502-teste-prima`) e' nel file
`giro507.patch` alla radice della copia di lavoro, fuori dal repository (vedi la risposta della sessione per i comandi).
