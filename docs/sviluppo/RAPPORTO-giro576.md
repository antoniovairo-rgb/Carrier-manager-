# Giro 576 — PO-756: passaggio corto, lancio, cross e tacco «fatti da noi»

Domanda del PO (04/12 17:17): «ci sono anche nuovi gesti da migliorare? ad esempio esultanze, finte, cross, passaggi, interventi
difensivi?». Voce del censimento PO-754: «Passaggio, corto, lancio, tacco e cross: una clip sola per tutti, cambia solo la parabola».

Ramo `sviluppo/giro576-passaggi-cross`, creato da main (7.999.247) con il giro 575 unito (porta con sé 570 e 572: serve la funzione
`_sterzata570` con la tabella delle chiavi come parametro). Toccato solo `src/12` (più il guardiano e due righe di controllo).

## Causa misurata

Letto nel codice e misurato coi provini (`tests/visual/provini-576.mjs`, corpo lod1, stessa sorgente di src/12):

- **Compagni, passaggio corto (`pass_ground`, `one_two`) e tacco** suonano `pass` (o `pass~m` per il destro): 0,46 s, contatto a u 0,96.
  È quasi un calcio da fermo: **caricamento 0 cm** (il piede che calcia non va mai dietro il bacino), busto dritto (0,4°), punta del
  piede dritta (0,5°). Corto, lancio, cross e tacco dei compagni erano lo stesso gesto.
- **Lancio (`pass_lofted`) e cross dell'eroe** non suonano `pass`, come diceva il censimento: dal 7.999.144 (decisione PO «rincorsa»)
  suonano il **tiro in corsa** `mx-strike-foward-jog` (contatto a u 0,33), cioè lo stesso gesto del tiro. Correzione al censimento.
- Il **tacco** non ha scene raggiungibili: le schede che lo promettono sono sospese (`GESTI_PROMESSI` in src/04, PO-759) e la tabella
  `GESTI` lo risolve sul passaggio base (alias `backheel`/`heel`).

## Cosa cambia (src/12)

1. **Quattro tabelle di chiavi** (`CHIAVI576C` corto, `CHIAVI576L` lancio, `CHIAVI576X` cross, `CHIAVI576T` tacco) per la funzione
   della sterzata, fra i marcatori `PASSAGGI576-INIZIO/FINE`. Le tabelle sono scritte in **fase** (f 0..1 fino al contatto della base,
   1..2 dopo; `_fasi576`), così la stessa tabella vale su `pass` e sul tiro in corsa e **il contatto non si sposta** (CONTATTO_CLIP,
   `_C34` invariati). `_passo576` copia anche i dati della rincorsa (`_root34`) sulla copia del tiro in corsa.
   - Corto: piatto, punta aperta (~47°), caricamento corto, busto sopra il pallone.
   - Lancio: caricamento lungo, busto indietro, braccio opposto alto, gamba che sale dopo il contatto.
   - Cross: busto inclinato lontano dal pallone, braccio opposto largo, bacino che si apre, gamba che accompagna incrociando.
   - Tacco: la gamba scavalca il pallone e torna indietro col tallone, ginocchio piegato.
2. **Montaggio** in `_mkGestures` (dopo il sorteggio delle varianti): `shortPass`, `longPass`, `cross`, `heel` diventano la coppia
   nostra sinistro/destro (sopra `pass`/`pass~m`) al posto della coppia `pass`/`pass~m`; il piede dell'eroe sceglie come prima
   (`_PIEDE_CLIP31`). Per l'eroe col tiro in corsa, cross e lancio hanno le loro copie sul tiro in corsa (`av._gCorsa576`), scelte
   nello stesso punto dove prima si sceglieva `_gStrike34` (il tiro `kick` resta `_gStrike34`).
3. `_PIEDE_CLIP31` e `CONTATTO_CLIP` ereditano piede e contatto dalla base per i nomi nuovi.
4. Testimone `__CPM_G576`: la clip che l'eroe suona davvero per ogni passaggio/cross, dopo lo scambio col tiro in corsa.
5. Rosso `__CPM_NO_G576`: nessuna clip nuova, tutto come prima.

## Cosa NON cambia

- Tiro, pallonetto, volée (`kick` e il tiro in corsa originale), rigore, punizione, colpi di testa, dribbling (570/572/575): nessuna riga.
- Passaggio «base» (`pass`, usato da cutback, calcio d'inizio e righe di cronaca generiche): resta la clip del pacchetto.
- Tabella `GESTI`, alias, parabole (`prof`), tempi del gesto (`GESTURE_WIN`), contatto, pallone, esiti, camera: nessuna riga.
- Il tacco **non** si sblocca in partita: serve `GESTI_COLLEGATI.tacco` in src/04 e una variante in `GESTI` (fuori ambito, PO-759).
- `GAME_VERSION`, main, docs/governo: non toccati.

## Misure (provini-576, al contatto, piede che calcia; ogni clip destra e specchiata, specchio identico entro 0,5)

| clip | punta aperta | caricamento | busto indietro | busto lontano | piede dopo il contatto (incrocio / quota) | piede al contatto lungo l'avanti |
|---|---|---|---|---|---|---|
| `pass` (prima) | 0,5° | 0 cm | 0,4° | −0,6° | −15 / −79,6 cm | 35,7 cm |
| tiro in corsa (prima, eroe) | — | 57,1 cm | 25,4° | 8,9° | 2,9 / 18,2 cm | 31,1 cm |
| **corto576** | **47,6°** | 7,4 cm | −2,5° | −0,6° | −35,4 / −72,5 cm | 35,9 cm |
| **lancio576** | 0,5° | **26,1 cm** | **7,7°** | −0,6° | −15 / **−57,1** cm | 65,2 cm |
| **lancio576-corsa** | — | 69,5 cm | **32,9°** | 9,4° | 2,9 / **63,3** cm | 45,1 cm |
| **cross576** | −0,3° | **30,5 cm** | 2,7° | **9,2°** | **10,6** / −65,8 cm | 61,5 cm |
| **cross576-corsa** | — | 77,8 cm | 30,9° | **18,4°** | **33,4** / 51,3 cm | 40,7 cm |
| **tacco576** | (punta indietro) | 40,7 cm | −5,2° | −0,6° | −15 / −39,5 cm | **−39,5 cm** |

Nessun vertice sotto il prato (0 cm su tutte). Piede d'appoggio fino al contatto: come la base (5,5 / 3,8 cm). La prima stesura
piegava anche il ginocchio d'appoggio: col bacino inchiodato della base il piede d'appoggio si alzava (stessa trappola del giro 366),
tolto prima di fissare le soglie. Due ritocchi dopo la prima misura (dichiarati): caricamento del lancio rinforzato, rotazione del
bacino nel cross ridotta (sul tiro in corsa alzava il piede d'appoggio di 2,4 cm oltre la base).

«Punta aperta» sul tiro in corsa non si confronta: il piede è in punta verso il basso e l'angolo in pianta non è significativo.

Foto (12 fotogrammi, vista di 3/4 dal lato del piede che calcia, fotogramma del contatto in rosso; nessun nome di giocatore) in
`docs/sviluppo/giro576/` e nella cartella del progetto `giro576/`: `prima-pass-destro.jpg`, `prima-tiro-in-corsa.jpg`,
`dopo-corto-destro.jpg`, `dopo-lancio-corsa-destro.jpg`, `dopo-cross-corsa-destro.jpg`, `dopo-tacco-destro.jpg`,
`dopo-cross-compagni-destro.jpg`, `dopo-lancio-compagni-destro.jpg`.

## Guardiano `npm run passaggi-576` (corpi accesi)

- A. tabella: `pass_ground → shortPass`, `pass_lofted → longPass`, `cross → cross`.
- B. provini, ogni clip contro la SUA base: corto punta aperta ≥ +30°; lancio (caricamento oppure gamba che sale dopo il contatto)
  ≥ +15 cm e busto indietro ≥ +5°; cross busto lontano ≥ +5° e incrocio ≥ +15 cm; tacco piede ≥ 20 cm dietro il bacino al contatto;
  tutte ≤ 2 cm sotto il prato e piede d'appoggio non più alto della base +1 cm; specchio uguale entro 0,5. **Soglie fissate dopo la
  prima misura** (dichiarato).
- C. partita: 9 scene provocate (corto gi20 «Dai e vai», gi111; lancio gi29 «Lancia il contropiede», gi124; cross gi16 «Cross teso»,
  gi93 «Cross dopo dribbling»; destro, più gi20/gi29/gi16 col mancino forzato): l'eroe deve suonare solo clip nostre del piede giusto.
- Rosso `__CPM_NO_G576` (`CPM_ROSSO576=1` per i provini).

## Controlli

| controllo | esito |
|---|---|
| `passaggi-576` | **verde** (A verde, B 12/12 clip, C 9/9) · **rosso** come atteso (B senza clip, C 0/9: `pass`/`pass~m` e tiro in corsa) · 320 s |
| `rincorsa-144` | verde e rosso visibile. **Modificato**: ora riconosce `cross576-corsa`/`lancio576-corsa` come rincorsa (sono il tiro in corsa coi gesti sopra: stessa base, stessi passi). Prima della modifica era rosso solo per il nome della clip. Nessuna soglia toccata. |
| `piede-cross-p1b2` | verde (contatto del cross col piede a 0,44-0,53 u, rosso 4,3-4,8) |
| `tiro-caricato` | PASS |
| `gesto-vocabolario` | verde |
| `mappa-unica` | verde (riga del giro nella riga di src/12, accanto a 570/572/575) |
| `test:logic` | 51/51 |
| `validate-situations` (gate) | **14/14 PASS**, fingerprint 00001505, 0 failure (2 warn non bloccanti: motion, bg-coherence) |
| build-src + check-src | IDENTICO byte per byte |

Non girati qui (dichiarato): il resto della catena completa (`save-compat`, `replay`, `career-critical`, `partita-vera`,
`design-system`, `typing-shortcuts`, `test:vision`) e i guardiani di src/12 non legati ai gesti. Il treno li gira sul vagone.

## Cosa resta aperto

- **Giudizio a occhio del PO**: le pose sono mie, misurate ma non confrontate con un calciatore vero. `pass` è un gesto molto
  piccolo (0,46 s): il corto resta un gesto breve; se al telefono non «si legge», si allunga la tabella o la durata.
- Sul tiro in corsa (cross e lancio dell'eroe) il gesto è sovrapposto alla rincorsa: le differenze dal tiro sono busto, braccia,
  bacino e accompagnamento, non la corsa. Il tiro resta quello di prima.
- In headless il tempo di scena scorre lento: il guardiano giudica QUALE clip suona l'eroe e le pose nei provini, non il tempismo a
  schermo. I compagni (sorteggio destro/sinistro) non sono provocati dal guardiano: la loro clip viene dalla stessa coppia
  `_gVar`, non posso confermarlo con una partita vera.
- Il tacco esiste come clip (`heel`) ma nessuna scena lo raggiunge: per sbloccarlo serve una riga in src/04 (`GESTI_COLLEGATI`) e una
  variante in `GESTI` → PO-759.
- Il ramo porta con sé 570, 572 e 575: va unito dopo di loro (o al loro posto).
