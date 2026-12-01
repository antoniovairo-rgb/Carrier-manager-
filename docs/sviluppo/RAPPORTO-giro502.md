# RAPPORTO giro 502 — teste pronte prima del fischio · capelli lisci «a casco» (PO-713)

Giro del 01/12/2026. Base: `sviluppo/giro496-teste-accese` (`968e250`). Ramo: `sviluppo/giro502-teste-prima`.
`GAME_VERSION`, `main` e `docs/governo` non toccati. Rosso del giro: `window.__CPM_NO_G502` (tutto il giro: torna il 496).

**In una riga.** Le teste PO-700 ora si cuociono **nella scheda del prepartita e nelle formazioni** e si **ricordano** (in memoria per la
sessione, su disco IndexedDB fra una sessione e l'altra). Sul banco, con ~29 s di prepartita, all'ingresso in campo sono pronte
**46-66 teste su 66 a 0 s e 66/66 a 5 s** (496: 0/66 e 1/66); dalla seconda sessione **66/66 a 0 s**, con le 21 teste lette dal disco in
~0,3-0,4 s. **Col telefono simulato (CPU ×4) non basta**: in 34-36 s di prepartita se ne cuociono 5-6 su 21; all'ingresso 15/66 pronte
(30/66 dalla seconda sessione) contro 0/66 del 496 (vedi §3). I capelli lisci castani
«a casco» (249, 439, 560, 631) passano, **nella fascia frontale**, da una grana 0,33-0,42 volte la figurina a 0,66-0,85, senza cambiare
ricci, rasati, calvi, biondi e brizzolati; **di lato e da dietro restano quelli del 496** (vedi §4: provato, faceva righe «tigrate»).

## 1. Cosa ho cambiato (src/16 dentro `TESTE470-INIZIO…FINE`; una chiamata in src/15)

| # | Cosa | Causa misurata | Rimedio |
|---|---|---|---|
| 1 | **pre-cottura** | le teste si cuocevano solo quando nascevano i corpi, all'ingresso in campo: tutte pronte ~80-95 s dopo | `preparaTeste502(nomi)`: all'apertura della partita (scheda del prepartita) e di nuovo all'ingresso in campo, src/15 mette in fila i 22 in campo + l'eroe (eroe e compagni prima). Lettura e cottura SENZA corpo, nella stessa fila del 496 (`_turno496`). Solo se i corpi CGTrader sono accesi (stessa condizione di `prepara233`): il gate e le partite a corpi spenti non cuociono nulla |
| 2 | **fila dei corpi** | misurato all'ingresso (testimone `__CPM_T502`): le 66 chiamate (22 corpi × 3 livelli) partono insieme, ma la fila ne eseguiva **una per fotogramma** (~300 ms l'una sul banco, 0-10 ms di lavoro): 18 s. A ×4 i corpi aspettavano in fila dietro alle pre-cotture ancora da fare (~5 s l'una): 0/66 anche con 7 teste già cotte | lavori consecutivi nello stesso compito finché restano sotto 8 ms; un corpo la cui testa è già cotta la indossa in un **compito suo, senza fila** (`_subito502`/`_indossa502`); se la sua testa è in pre-cottura la indossa appena è pronta |
| 3 | **clone del corpo vestito** | profilo CPU dell'ingresso (secondo giro, teste dal disco): l'80 % del tempo era `copy` di three.js chiamata da `_passoNaturale7` (src/12) → `SkeletonUtils.clone`. Il clone copia `userData` con JSON, e la testa è circolare (`R.mod.R`): con il corpo già vestito **ogni clone falliva**, la cadenza non si memorizzava e si riclonava a ogni fotogramma (fotogrammi da 0,2 a 1,5 s). È un difetto latente del 496: lì le teste arrivavano dopo la prima misura del passo | la testa non si serializza (`toJSON` → assente): il clone riesce e nasce senza testa |
| 4 | **lettura a fette** | `_leggi470` era il blocco più lungo rimasto (240-625 ms in un colpo, banco) | generatore eseguito a fette (`_fette502`): cessioni fra un passo e l'altro, dentro `_capelli474g` e nelle sfocature (`scatG`, stesse operazioni nello stesso ordine). **Trama identica bit per bit** (guardiano, I) |
| 5 | **cottura a fette più fini** | col telefono simulato i passi indivisibili arrivavano a 253-352 ms (coda della cottura, coperture, testimone 493, ciclo `dentro`; la consegna con `_veste470` dentro la fetta fino a 200 ms) | cessioni ogni 256 texel (prima 1.024) e fra i tratti pesanti, trovati con cessioni ETICHETTATE (`yield 'Lnnnn'`) e la durata massima per tratto (`__CPM_COTTURA496.tratti`); consegna in un compito suo. Trama identica |
| 6 | **memoria su disco** | compagni e campionato si ripetono: ogni sessione ricuoceva tutto | IndexedDB `cpm-teste502` (mai nel salvataggio): trama PNG + copertura e densità della chioma + posizioni della chioma sui tre livelli (gzip) + pochi numeri. Chiave = figurina + **firma del codice** (testo delle funzioni che fanno la testa + interruttori) + riga del catalogo + carnagione: cambiato il codice, la testa si ricuoce da sola. Tetto 120 teste, le meno usate di recente escono. Sul banco (`?cpmtest=1`) il disco è spento salvo `__CPM_DISCO502=1` |
| 7 | **capelli lisci «a casco»** | vedi §4 | fili sul colore finale della chioma piena, contrasto dalla grana del ritratto (`_k502`, `_grana502`) |

Interruttori solo banco: `window.__CPM_X502` (F lettura in un colpo · D niente disco · C capelli del 496), `window.__CPM_K502` (parametri dei
fili), `window.__CPM_NO_DISCO502`, `window.__CPM_NO_PRE502`. Testimoni: `__CPM_PRE502`, `__CPM_LETTURA502`, `__CPM_DISCO502S`, `__CPM_T502`,
`__CPM_COTTURA496.tratti/gap`.

## 2. Partita vera, banco (CPU ×1) — sonda `misura-502.mjs`

412×915, corpi accesi, notte, stesso salvataggio e stesso seme; il giocatore resta ~29 s nelle schermate prima del fischio (metà scheda,
metà formazioni). «Pronte» = corpi con la testa PO-700 indossata (22 giocatori × 3 livelli = 66). ⚠️ Banco headless con disegno software:
valgono i confronti fra bracci, non i valori assoluti.

| Misura | 496 (rosso) | 502, prima sessione | 502, sessione dopo (disco) |
|---|---|---|---|
| teste pronte a 0 s dall'ingresso | 0/66 | 46 · 61 · 63 · 66 · 66 /66 (cinque corse, l'ultima sul codice finale) · 0/66 in una corsa (pre-cottura durata 32 s, più del prepartita: variabilità del banco, non riprodotta) | **66/66** (tre corse) |
| a 5 s | 1/66 | **66/66** in tutte | 66/66 |
| pre-cottura delle 21 teste | — | 18-21 s (una corsa 32 s) | **0,32-0,43 s** (21/21 dal disco, 10-28 ms l'una) |
| battito più lungo nelle schermate d'attesa | 43-85 ms | 47-102 ms | 0-75 ms |
| compito più lungo nelle schermate d'attesa | 0-55 ms | 0-92 ms | 0-55 ms |
| compito più lungo nei primi 20 s d'ingresso | 254-267 ms | 191-222 ms (una corsa 574) | 179-212 ms |
| spazio su disco | — | ~460 KB per testa (9,6 MB per 21) | — |

## 3. Telefono simulato (CPU ×4, CDP) — onesto: non basta

| Misura | 496 (rosso) | 502, prima sessione | 502, sessione dopo |
|---|---|---|---|
| teste pronte a 0 s (codice finale) | 0/66 | **15/66** (5 giocatori) | **30/66** (10: 6 dal disco + 4 cotte) |
| a 5 s | 0/66 | 15/66 | 30/66 |
| teste cotte nel prepartita (34-36 s) | — | 6 su 21 (~6 s l'una) | 6 dal disco (19-52 ms l'una) + 6 cotte |
| battito più lungo nelle schermate d'attesa | 167 ms | 216 ms (prime corse 223-317) | 206 ms |
| compito più lungo nelle schermate d'attesa | 120 ms | 134 ms | 141 ms |
| compito più lungo nei primi 20 s d'ingresso | 859 ms | 290 ms | 317 ms |

Cosa vuol dire: a ×4 la cottura costa ~6 s per testa e in un prepartita normale non c'è il tempo per tutte. Le teste pronte sono indossate
all'ingresso; le altre arrivano dopo, come nel 496 (eroe e compagni prima). Il disco ne salva una parte a ogni sessione: dopo qualche
partita i compagni sono tutti sul disco, gli avversari dipendono da quante volte li hai già incontrati. **Il telefono vero non l'ho misurato**:
la simulazione ×4 rallenta la CPU ma non simula la scheda grafica né la memoria; i tempi veri possono essere migliori o peggiori.
Nelle schermate d'attesa a ×4 resta un battito fino a ~0,2 s (contro 0,17 senza pre-cottura; nelle prime stesure fino a 0,35 s, poi spezzati
i passi lunghi): il resto dei passi indivisibili sono sfocature su griglia (`sf`, ~65 ms a ×4) e raccolte della memoria.

## 4. Capelli lisci «a casco» — misura, attribuzione, rimedio

Misura (`misura-496-capelli.mjs`, già del 496): grana = energia fine / energia grossa nella fascia della chioma vista di fronte, in unità della
distanza fra le iridi; rapporto resa/figurina (1 = come la figurina).

- **Attribuzione.** Con contrasto dei fili cotti anche ±100 % la fascia non cambiava (439: 0,33 → 0,37). Spegnendo la proiezione del ritratto
  (`__CPM_X493='R'`) la stessa fascia risponde (0,35 → 1,10): **la fascia «a casco» è il ritratto proiettato**, che a 512 px su tutta la
  testa perde i fili della figurina.
- **Rimedio.** Sul colore finale dei texel di chioma piena **dove comanda il ritratto proiettato** (peso `wfr`), solo classi lisce S/D/W: fili
  lungo il verso dei capelli (70 e 140 cicli attorno alla rosa), contrasto 0,5 × (grana del ritratto / 1,4)^1,5 — misurata alla lettura con la
  stessa misura della sonda (`_grana502`): la figurina più granulosa ne riceve di più, la più liscia meno. Leggermente verso lo scuro (la
  chioma resa era già più chiara della figurina).
- **Provato e tolto, guardando le foto da vicino** (la misura guardava solo la fascia frontale e non se ne accorgeva): fili su TUTTA la chioma
  e più fini (110/230 cicli, contrasto 0,9, profilo netto) davano grana 0,78-1,03 ma su lati e nuca **righe ondulate a venature/tigrate** ben
  più dure della figurina (moiré: fili più fini del texel, sommati a quelli che il 496 ha già); fili morbidi ovunque a 40/80 cicli davano un
  pettinato credibile di lato ma non cambiavano la fronte (0,42-0,45); una via di mezzo (55/110, metà contrasto anche fuori dal ritratto)
  rimetteva le strisce. Ho scelto: fili solo nella zona del ritratto, lati e nuca del 496.
- **Esclusi, perché misurati**: ritratto liscio (grana < ~1: 29); capelli vicini alla pelle (distanza RGB < 120-160: il biondo 32 e il
  brizzolato 773 facevano il bordo seghettato, `teste-470` D2 da 0,11 a 2,76 mm e da 0,35 a 2,02 mm); bordo della chioma (copertura media
  su 12 mm). Tutto sopra la catena 474→496 (il rosso di `teste-488` E6, «sale e pepe», era diventato verde coi fili scuri sul grigio).

| Figurina | figurina | 496 | 502 giorno | 502 notte | luce chioma resa/figurina, giorno 496 → 502 |
|---|---|---|---|---|---|
| 249 (S) | 1,34 | 0,41 | 0,66 | 0,70 | 1,33 → 1,30 (notte 1,05) |
| 439 (S) | 1,46 | 0,33 | 0,82 | 0,85 | 1,44 → 1,48 (notte 1,23) |
| 560 (D) | 1,68 | 0,34 | 0,79 | 0,81 | 1,31 → 1,22 (notte 0,93) |
| 631 (W) | 2,04 | 0,40 | 0,82 | 0,83 | 1,25 → 1,09 (notte 0,78) |
| controlli: 575 riccio · 9 rasato · 29 · 821 calvo · 32 biondo · 773 brizzolato | 0,58 · 1,03 · 0,76 · 1,11 · — · — | 3,10 · 0,53 · 0,47 · 0,30 · — · — | invariati (575 e 9 nel guardiano; 29, 821, 32, 773 hanno contrasto zero: trama come il 496) | invariati | invariati |

`teste-470` (10 figurine): D2 identico al 496 su tutte (29 1,19 · 32 0,11 · 773 0,35 mm).

## 5. Guardiano `npm run teste-502` (verde + rosso `__CPM_NO_G502`) — riga della MAPPA di src/16

| Prova | Verde | Rosso | Soglia |
|---|---|---|---|
| P partita vera, ~28 s di prepartita | 66/66 a 0 s · 66/66 a 5 s · battito d'attesa 47 ms | 0/66 · 1/66 · 45 ms | verde ≥ 30 e ≥ 60, battito ≤ 250; rosso a 5 s ≤ 5 |
| D seconda sessione | 21/21 dal disco in 324 ms, 66/66 a 0 s | (niente disco) | ≥ 18 dal disco, ≥ 60 a 0 s |
| I identità | lettura a fette = in un colpo 3/3 · testa dal disco = testa cotta (trama + chioma sui 3 livelli) 3/3 | — | 3/3 |
| J clone | corpo vestito serializzabile 3/3 | non serializzabile, niente disco | — |
| C capelli lisci | 249·439·560·631 giorno 0,66·0,82·0,79·0,82 (mediana 0,79), notte 0,81; 575 3,10 · 9 0,53 | 0,41·0,33·0,34·0,40 (0,34), notte 0,36; 575 3,10 · 9 0,53 | ≥ 0,65 · controlli ±0,06 |

Soglie in `tests/visual/teste-502-soglie.json`, fissate dopo la misura dei due bracci.

## 6. Le foto (in `docs/collaudo-po/`) — guardate prima di scrivere

- **(a) `502-partita-ingresso-0s-5s-prima-dopo.jpg`** — partita VERA, banco, notte, ~20 s di prepartita, codice finale. Per riga: fotogramma del
  gioco (412×915) + primi piani di fronte di 6 corpi con figurina (gli stessi nei due bracci). Righe: 496 a +0 s (0/66) · 496 a +5 s (1/66) ·
  502 a +0 s (**66/66**) · 502 a +5 s (66/66). Nel 496 all'ingresso tutti hanno la testa di prima (stesso volto, capelli del pacchetto); nel
  502 ognuno ha già il volto della sua figurina.
- **(b) `502-vicino-{giorno,notte}-{249,439,560,631,575,9,821}.jpg`** — banco delle teste, corpi accesi; per foglio: riga alta 496, riga bassa
  502; figurina · davanti · 45° · profilo. 575 (riccio), 9 (rasato), 821 (calvo) sono i controlli.

**Cosa si vede meglio**: all'ingresso in campo (banco, prima sessione) le teste sono già quelle delle figurine; 249, 439, 560, 631 di fronte
hanno nella fascia alta della fronte dei fili invece della chioma liscia; 575, 9 e 821 sono identici al 496 (la correzione non li tocca).

**Cosa si vede ancora male** (detto onestamente):
- **I capelli lisci di lato e da dietro sono ancora «a casco»**, come nel 496: li ho lasciati così perché ogni prova di aggiungere fili lì dava
  righe a venature/tigrate peggiori (§4). È il limite della trama a 512 px per tutta la testa: il passo successivo sarebbe una geometria o una
  trama dedicata alla chioma, non un ritocco di colore.
- Nella fascia frontale i fili di **560 e 631** si leggono come un **ciuffo a punte scuro**, più marcato della figurina (che ha capelli corti e
  uniformi); su 249 e 439 sono più credibili. La misura dice 0,66-0,82 della grana della figurina, ma l'occhio dice che il disegno dei fili non
  è quello: sono più grossi e più regolari.
- **Telefono**: sul telefono simulato in un prepartita normale le teste pronte all'ingresso sono 5 su 22 (10 dalla seconda sessione); le altre
  arrivano durante la partita come nel 496. Il telefono vero non l'ho misurato.
- Nei primi piani della partita restano i difetti già dichiarati nel 496 e non toccati qui: palpebre pesanti/ombra sugli occhi, il calvo con la
  barba rossa (4° primo piano) ha cranio chiaro e liscio e naso arrossato, 821 ha una calotta scura in cima che la figurina non ha.
- Nel gioco vero i volti restano piccoli (testa ~15 px nell'highlight a 412×915): i miglioramenti si vedono solo nei primi piani.

## 7. Catena e guardiani

Catena `node ci-runner.mjs giro teste-502 teste-496 teste-488 teste-470 visi-491 visi-493 pelle-240 corpi-073 render-3d-023 presentazione-225
serata-261 spalle-146` (+ 17 sentinelle), eseguita dentro il turno con attese in primo piano sul registro, sul commit finale `f7bfee9`:
**28/28 verdi, nessun instabile**. Due catene precedenti, sugli stessi passi, hanno trovato e fatto correggere due difetti miei:
- **`teste-470` rosso** (D2 «gradini dell'attaccatura» 2,6-2,8 mm su 29, 32, 773): i fili arrivavano fino all'attaccatura delle chiome chiare
  e rasate. Attribuito spegnendo solo la correzione (`CPM_X502=C`: 0,11-1,19 come il 496). Corretto escludendo ritratti lisci, capelli vicini
  alla pelle e bordo della chioma: D2 identico al 496 su tutte e 10.
- **`teste-488` rosso nel braccio ROSSO** (E6 «sale e pepe» non più rosso): i fili scuri sul grigio da dietro passavano per «pepe» anche col
  volto del 478. Corretto mettendo la correzione sopra la catena 474→496 (`_v493()`), come fanno gli altri giri.
- Una catena l'ho fermata a metà (per PID, non con `pkill -f`) perché stavo correggendo il codice che verificava; rifatta da capo sul build esatto.

I file che la catena riscrive da sé (`docs/governo/STABILITA.json`, schermate di `docs/collaudo-grafico/`) riportati com'erano.

**Non eseguiti / non verificati**: telefono vero; gate 14/14 completo (non tocca il motore; i guardiani del motore in catena sono verdi:
`partita-vera`, `corpi-073`, `gk-dive-sync`, `battito-264`); guardiani di carriera oltre a `career-critical`; la mappa intera della riga src/16
e la riga di src/15 (le gira il treno); l'altezza della memoria su disco nel tempo (tetto 120 teste ≈ 55 MB, misurato 460 KB per testa,
non misurata la quota concessa dal browser del telefono); il mister (porta la sua figurina, non è nella pre-cottura: la sua testa si cuoce
come nel 496); le cerimonie (verdi in catena, non fotografate da vicino).

## 8. File

| Toccati | |
|---|---|
| `src/16-scene-3d-cerimonie.jsx` + `CARRIER-MANAGER-AV.html` ricomposto | dentro `TESTE470-INIZIO…FINE`: `preparaTeste502`, `_subito502`/`_indossa502`, `_disco502`/`_salva502`/`_firma502`/`_chiave502` (IndexedDB), `_fette502`, `_capelli474g` + `scatG`, cessioni etichettate nella cottura, `_pos502`/`_pos502x` (posizioni della chioma per livello), `_tex502`, `toJSON` della testa, fila `_turno496` con priorità e catena entro 8 ms, `_grana502`/`_k502`/`_v502c` (capelli lisci) |
| `src/15-live-match.jsx` | un `useEffect` accanto a `prepara233('partita')`: `preparaTeste502` con l'eroe e i 22 nomi in campo |
| `tests/visual/teste-502.mjs` · `teste-502-soglie.json` · `misura-502.mjs` · `foto-502-partita.mjs` · `vicino-502.mjs` | nuovi |
| `tests/visual/misura-496-capelli.mjs` · `teste-470-guardiano.mjs` · `package.json` · `ci-runner.mjs` | agganci `CPM_X502`/`CPM_K502`/`CPM_X493`/`CPM_OUT`, grana del ritratto nel JSON · script `teste-502` · riga della MAPPA di src/16 |

## 9. Domande al PO

1. **Il telefono**: col telefono simulato il prepartita non basta a cuocere tutte le 22 teste (≈6 s l'una). Vuoi che la pre-cottura parta
   **prima ancora**, dalla schermata della carriera quando la prossima partita è nota (il gioco è fermo anche lì), o preferisci restare alle
   schermate del prepartita? In alternativa si può ridurre il costo della cottura (es. trama più piccola per i livelli lontani): è un giro a sé.
2. **Capelli lisci di lato e da dietro**: ritocchi di colore non bastano senza fare strisce. Procedo con una soluzione di geometria (ciocche
   lisce di geometria come i riccioli del 478) o accetti il «casco» di lato e il miglioramento solo frontale?
3. **Il «ciuffo a punte» di 560 e 631**: preferisci fili più tenui (meno grana, più vicino al 496) o così?
