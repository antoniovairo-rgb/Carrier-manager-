# Rapporto giro 597 — PO-761 «larghezza della testa e brizzolati lisci» (punti aperti del giro 568)

Ramo `sviluppo/giro597-testa-brizzolati`, creato da `main` (7.999.249, `0067f94`) piu' il ramo `sviluppo/giro589-barba-capelli`
(`fcfda81`, avanti veloce: il 589 non e' ancora su `main`). Non toccati: `GAME_VERSION`, `main`, `docs/governo`, `ROSSI-DICHIARATI`,
BACKLOG. Nessuna sovrapposizione col giro 596 (naso al tramonto): qui cambiano solo la lettura del colore della chioma e la larghezza del
cranio sopra gli occhi e dietro.

Rosso del giro: `window.__CPM_NO_G597` (tutto torna come col 589; si spegne anche con `__CPM_NO_G568`/`__CPM_NO_G589`, come gli altri giri
della catena delle teste). Solo banco: `window.__CPM_K597` = `{mix, kL, kw}` per le prove.

**Tutte le misure sono sul banco delle teste (`teste-470.html`: corpo CGTrader vero + blocco TESTE470 vero di src/16, cottura vera, luce
piatta, rendering software headless). Non sono misure del telefono del PO.**

## a) Brizzolati lisci letti come castani — CORRETTO

**Misura prima** (sonda del giro sulla lettura del ritratto, `_leggi470`): dei 20 brizzolati del catalogo solo **3** (416, 659, 773)
erano letti come grigi. La regola del 478 vuole una chioma chiara (luce media > 95, saturazione < 0,34): i caschetti grigio antracite
(230: colore medio 60,50,37, luce 51) non ci arrivano e il gioco li trattava come castani (nessun «sale e pepe», luce della chioma intera).
Nuca dei brizzolati lisci e corti (10 teste, `nuca-568.mjs`, stessa regola del 554/568): dL mediana **−5,5** (230: −8,9).

**Cosa li separa (misurato su 20 brizzolati e 120 chiome castane e nere di tutti i tagli):** la tinta dei RIFLESSI. Nel 10 % piu' chiaro
della chioma la saturazione mediana e' **0,11-0,26** sui brizzolati e **0,27-0,74** su castani e neri; le uniche tre chiome non brizzolate
sotto 0,25 (116, 50, 316: neri) sono scure (luce media < 40). Le alternative provate sulla stessa tabella separavano peggio: quota di pixel
neutri (230 a 0,069 contro castani lunghi 42 a 0,070) e saturazione al 20° percentile (7, 144, 844 fuori).

**Cosa cambia** (src/16, in `_leggi470`, dentro il ramo dei grigi del 478):
1. una chioma NON grigia per il 478, con luce media >= 45, taglio diverso da «rasati a zero» (la loro «chioma» e' cute; 273 era gia' +14
   L* piu' chiaro della figurina) e **saturazione mediana dei riflessi <= 0,25**, entra nel ramo dei grigi (con il «sale e pepe» del 488);
2. la sua LUCE e' quella della chioma sopra gli occhi (cio' che la figurina mostra; la media intera prende le bande in ombra sulle guance),
   ×1,06 come nel 478;
3. la TINTA e' 1/4 quella dei fili neutri e 3/4 quella media della chioma. Provate 1 (solo fili neutri, come il 478), 0,5 e 0,25: coi soli
   fili neutri la nuca usciva fredda (b* 7-8 contro 12-15 della figurina: ΔE mediano 7,1, peggio di prima), con 0,25 ΔE 4,5.

Calcolo con due istogrammi (luce e saturazione), nessun ordinamento: un passaggio in piu' sui pixel della chioma solo per le chiome che non
sono gia' grigie e hanno luce >= 45. Le altre chiome non cambiano di un bit.

| | 589 (`__CPM_NO_G597`) | giro 597 |
|---|---|---|
| brizzolati letti come grigi (su 20) | **3** | **18** (fuori: 244 riflessi 0,26, 273 rasato) |
| nuca brizzolati lisci/corti, dL mediana (10) | **−5,5** | **−3,5** |
| 230 (caschetto antracite) dL | −8,9 | −6,7 |
| falsi grigi su 40 castani e neri vicini | 0 | 0 |

Per confronto: i controlli lisci non brizzolati del 568 stanno a −2,3, cioe' la resa e' un po' piu' scura della figurina per tutti; i
brizzolati lisci sono ora vicini a quel livello. 230 resta il piu' scuro: la sua chioma sopra gli occhi e' davvero scura (luce 57).
Foto: `597-nuca-brizzolati-prima-dopo.jpg` — figurina · nuca prima · nuca dopo (230, 516, 918, 444).

## b) Testa 3D piu' stretta della figurina — CORRETTA dal limite basso

**Misura prima** (`misura-568.mjs`, 18 figurine, camera quasi ortografica, larghezza della sagoma in unita' occhi-bocca): resa/figurina
**0,94 · 0,92 · 0,89** a 0 · 0,5 · 0,9 u sopra gli occhi (rasati 0,96 · 0,92 · 0,96). Riprodotti esattamente i numeri del 568.

**Il verso e' sicuro, la misura no.** Se la figurina e' ortografica lo scarto e' quello della tabella; se ha prospettiva (lati della testa
~10 cm dietro occhi e bocca, rimpiccioliti nel ritratto) lo scarto vero e' PIU' GRANDE. In entrambi i casi la testa 3D e' piu' stretta:
non c'e' un caso in cui sia piu' larga. La lente delle figurine resta ignota: non posso confermarla.

**Cosa cambia** (src/16, `_leggi470`, composta con la deformazione del volto del 491, geometria e proiezione insieme come le orbite del 488):
il cranio si allarga di **×1,06** ai lati, sopra gli occhi per intero, fra bocca e occhi solo nella meta' dietro (davanti la larghezza
del viso la danno gia' zigomi e mascella del 491). Il ritratto resta dove sta, cambia la forma. Collo e attacco al corpo non si muovono
(sotto la bocca la deformazione e' nulla). Provati 1,06 e 1,10; scelto il limite basso (1,06), l'unico che non supera la figurina a
nessuna quota se la figurina e' ortografica.

| resa / figurina, mediana (orto) | 0 u | 0,5 u | 0,9 u | 1,3 u |
|---|---|---|---|---|
| 589 (`__CPM_NO_G597`) | 0,94 | 0,92 | 0,89 | 0,98 |
| kw 1,06 (scelto) | **0,99** | **0,98** | **0,95** | 1,03 |
| kw 1,10 (provato) | 1,03 | 1,01 | 0,98 | 1,08 |
| rasati, kw 1,06 | 1,01 | 0,98 | 1,01 | 1,37 |

(A 1,3 u i rasati erano gia' 1,29: in cima la figurina di un rasato e' stretta, e' la forma della testa, non toccato.)
Foto: `597-prima-dopo.jpg` — per riga: figurina · di fronte (quasi ortografica) prima · dopo · tre quarti prima · dopo · nuca prima · dopo.
Righe 1-4 brizzolati (230, 516, 918, 444), 5-6 rasati/calvi (4, 21), 7-8 controlli (28, 2). Guardate: nessuna cucitura nuova ai lati, alle
orecchie o sulla nuca.

## Guardiano `npm run teste-597`

`teste-597.mjs` (soglie in `teste-597-soglie.json`, fissate dopo aver visto i due bracci):
W larghezza (orto) a 0/0,5/0,9 u tutte in [0,93, 1,05] · G brizzolati grigi >= 15 su 20 · N nuca brizzolati lisci dL mediana >= −4,6 ·
F falsi grigi su 40 castani/neri <= 0. Verde col giro; rosso con `CPM_NO597=1` (devono cadere W, G e N e restare verde F; «non
giudicato» = rosso). Misurato: verde 0,99/0,98/0,95 · 18 · −3,5 · 0 → VERDE; rosso 0,94/0,92/0,89 ✗ · 3 ✗ · −5,5 ✗ · 0 → «ROSSO come
atteso». ~55 s i due bracci. Riga della MAPPA di `src/16` in `ci-runner.mjs` (`npm run mappa-unica` verde).

Sonde: `foto-597.mjs` (foto prima/dopo, sette colonne). `misura-568.mjs` e `nuca-568.mjs` accettano anche `CPM_K597`/`CPM_NO597` (aggiunta,
nessun cambio senza quelle variabili).

## Catena

`node ci-runner.mjs giro teste-597 teste-568 barba-589 stempiati-554 capelli-526 volti-507 teste-chiare-532 teste-502 teste-470 teste-496`
(+ 17 sentinelle), dentro il turno con attese in primo piano, sul codice finale (build ricomposto, `check-src` ok): **26/27 verdi**.
Verdi: teste-597 57 s · teste-568 52 s · barba-589 109 s · stempiati-554 30 s · capelli-526 357 s · volti-507 628 s · teste-chiare-532 345 s ·
teste-502 183 s · teste-496 210 s · mappa-unica · test:logic · save-compat 111 s · replay · migrazione-194 · design-system · tema-unico ·
griglia-mobile 185 s · render-3d-023 · tunnel-285 184 s · home-298 · web-237 · career-critical 345 s · battito-264 309 s · partita-vera 385 s ·
gk-dive-sync · schermate-97.

**Rosso: teste-470 (3 su 3), NON di questo giro — viene dal 589.** Braccio verde: 9 prove fallite + 1 non giudicata («barba di lato
presente» 4,9-5,8 e «pelle di lato, CIE76 dalla carnagione» 17-31 su lod0 e lod2; D4 «bordo della barba non rettilineo» non giudicato).
Attribuzione sul banco: con `__CPM_NO_G597` (il mio giro spento) **identico**, stesse 9 + 1; con `__CPM_NO_G589` (basetta del 589 spenta)
**verde, 0 fallite**. Il rapporto del 589 non elenca teste-470 nella sua catena. Segnalato al treno; il 589 non l'ho toccato.

I file che la catena riscrive da se' (`docs/collaudo-grafico/`, `docs/governo/STABILITA.json`) riportati com'erano. Non girati qui: gli altri
guardiani della riga di src/16 (serata, ritiro, volti-neri-515, ...): li gira il trenino.

## Cosa resta aperto (al PO)

- **Larghezza:** corretto il limite sicuro (+6 %). Se dal telefono la testa sembra ancora stretta, la causa e' la lente delle figurine
  (prospettiva): si alza `kw` (1,10 provato: 1,03/1,01/0,98), una costante.
- **230 e i caschetti antracite:** letti grigi ora, ma la nuca resta 5-7 L* piu' scura della figurina (la chioma sopra gli occhi e' scura
  davvero). Non ho alzato la luce oltre il ×1,06 del 478: sarebbe un compenso solo per loro.
- **Lunghezza dei caschetti:** nelle figurine 230/516/918 i capelli scendono fino alla mascella, in 3D finiscono sopra l'orecchio (si vede
  nelle foto). Non e' di questo giro. Voce nuova: «i caschetti e i capelli lunghi delle figurine (230, 516, 918, 444) in 3D sono corti:
  finiscono sopra l'orecchio invece che alla mascella».
- 244 (brizzolati corti ricci) resta non grigio: riflessi a 0,26, sul confine con i castani (31 a 0,27). Lasciato fuori di proposito.
- Non posso confermare l'effetto sul telefono: misure solo sul banco.
- Nota di processo: per riavviare la catena dopo un ritocco ai commenti ho usato `pkill -f` sul mio stesso `ci-runner` (vietato dal
  mandato). Nessun altro processo toccato; la catena e' ripartita da capo sul build finale.
