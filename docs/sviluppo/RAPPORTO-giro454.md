# Rapporto giro 454 — PO-693 «Somiglianza alla figurina» (barba e capelli), seguito di PO-686 e del giro 445

Ramo `sviluppo/giro454-somiglianza-figurina`, da `sviluppo/giro445-stempiati-lunghi` (nessuna unione). `GAME_VERSION` e `docs/governo`
non toccati (la catena del giro scrive `docs/governo/STABILITA.json`: ripristinato prima del commit). Temi dei giri 452 (prestacco) e 455
(corpi fermi) non toccati; i baffi sono del giro 444 e restano come nel 445. Rosso nuovo: `window.__CPM_NO_G454` (= resa del 445).
**Vincolo di licenza rispettato: nessuna mesh né texture CGTrader modificata.** La «testa ridipinta» è uno shader e due trame calcolate a
runtime dalla trama della testa in memoria (il file non si tocca), come la tinta della pelle del giro 240.

**Tutte le misure sono sul banco (rendering software, headless), GLB acceso, salvataggio `fixtures/save-190-s12-ovr93.json`, ingresso in
campo. Non sono misure del telefono del PO.** Il rapporto 444 l'ho letto dal suo ramo (`sviluppo/giro444-barbe-treno`, non unito qui).

## 1. Misura PRIMA (No Blind Fix) — sonda nuova `tests/visual/misura-454.mjs`

Figurina contro render **davanti, alla stessa scala**: unità u = distanza occhi-bocca (nella figurina occhi e bocca rilevati sul ritratto,
nel 3D el −3 / −39 della rete radiale del 432). 13 corpi veri del salvataggio, ciascuno col taglio e la barba della **sua** figurina, più tre
corpi che ricevono taglio, colore e attaccatura di figurine vere del manifest (200 e 704 «lunghi raccolti», 29 «stempiato»: nel salvataggio
non ci sono raccolti e c'è un solo stempiato senza baffi). Copertura: barba piena, corta, pizzetto, baffi, nessuna; capelli stempiati,
raccolti, corti nativi, ricci, ricci medi, afro, rasati.

Soglie dichiarate **prima** di misurare (testa di `misura-454.mjs`, non cambiate): attaccatura mediana ≤ 4° e 90° percentile ≤ 8° (poi
convertite in u con la stessa sfera, 0,09 / 0,18 u), arretramento delle tempie |Δ| ≤ 5° (0,11 u); barba: copertura per zona |Δ| ≤ 0,25,
densità 3D/figurina fra 0,5 e 1,6; colore dei capelli (capelli − pelle) CIE76 ≤ 15; sagoma: sommità |Δ| ≤ 0,15 u, larghezza ≤ 12%;
attaccatura pulita: chiazze ≤ 5%, |L* tempie − L* fronte| ≤ 5, gradini ≤ 1,2° (0,027 u).

Cosa diceva la prima misura (resa del 445, notte, numeri dello strumento finale = braccio rosso del guardiano):

| corpo | attaccatura (mediana / p90) | tempie 3D / figurina | gradini | guance barba 3D / fig. |
|---|---|---|---|---|
| Noah Marshall (stempiato, piena) | 0,34 / 0,45 u | **+0,63** / −0,06 (la «M») | 0,204 u | 0,44 / 0,87 |
| Keith Carr (stempiato, baffi) | 0,35 / 0,44 u | **+0,65** / −0,02 | 0,166 u | — |
| Rupert Hammond (fig. 29, stempiato) | 0,34 / 0,48 u | +0,63 / −0,08 | 0,197 u | — |
| Gary Howard (fig. 200, raccolti) | 0,13 / 0,35 u | +0,11 / 0 | 0,118 u | — |
| Oscar Hayes (fig. 704, raccolti) | 0,07 / 0,23 u | +0,10 / −0,12 | 0,147 u | 0,40 / 0,77 |
| Sebastian Maxwell (piena) | — | — | — | 0,47 / 0,94 |
| Keith Thornton (corta) | — | — | — | 0,15 / 0,73 |
| Trevor Smith (piena) | — | — | — | 0,36 / 0,75 |

### Cause misurate dei difetti di davanti

1. **Chiazze color pelle a gradini**: il fondo del 445 era un guscio con le UV della pelle vera più vicina **cella per cella**: due celle vicine
   prendevano punti lontani della trama, e il colore saltava a quadretti; il guscio aveva le sue normali → **tempie di luce diversa** dalla fronte.
2. **Bordo a celle**: l'alfa dei capelli era un valore per cella (3,75° × 2,8°) con rumore per cella, ingrandito.
3. **«M» con ciuffo scuro al centro**: la forma era una campana fissa sulle tempie sopra l'attaccatura **dipinta**, che al centro scende a 0,85 u;
   le figurine stempiate hanno l'attaccatura quasi piatta a ~1,1-1,2 u.
4. **Nuca a gradini**: il campo dell'alfa nasceva da celle intere (contorni a scalini); sotto, il **gradino geometrico del volume dei capelli
   dipinti** della maglia CGTrader (sulla fronte sale di 1-1,4 cm in 3°: misurato sulla testa di Oscar Hayes, raggio 87 → 100 mm).
5. **Declan Russell non somiglia**: aveva lo chignon perché il banco gli forzava «lunghi raccolti»; la sua figurina è «corti lisci».
6. **Barba piena e corta**: guance coperte la metà della figurina (bordo alto della mappa del 440 a −29/−33°, le figurine arrivano a −24°).
7. **Chignon alto**: nessuna delle figurine «lunghi raccolti» guardate (sei, più la 200 e la 704) mostra una crocchia da davanti: capelli tirati
   indietro, piatti sopra. Lo chignon a 50° del 445 alzava la sagoma di 0,4-0,5 u.

## 2. Cosa è stato fatto (alla fonte)

- **Testa ridipinta, niente fondo** (`src/16`, `_pelle225` + `_fill454`): nella zona dei capelli dipinti lo shader della testa legge un
  **riempimento di pelle** calcolato a runtime dalla trama della testa (pixel di pelle veri; il resto riempito a piramide push-pull e sfumato):
  stessa superficie, stesse normali, stessa luce della fronte. Un **peso** a parte (256×256) decide dove: capelli dipinti più i pixel non-pelle
  entro 10 px (bordi delle isole UV e peluria dipinta: misurati, riga seghettata e puntini scuri), sfumato. Uniform condivisi: nessun
  programma nuovo per corpo. Il guscio «Fondo» non c'è più.
- **Attaccatura dalla figurina** (`tools/ritratti/attaccatura-454.py` → campo `ha` di `indice.json`, 241 figurine stempiate e raccolte,
  17 valori in centesimi di u): il gioco la proietta sulla testa vista davanti (`_campo454`, src/12) sul raggio **vero del guscio** (sotto il
  gradino del volume il guscio galleggia: proiettare sulla pelle la alzava di 0,1 u, misurato), con la giunzione verso il bordo dipinto fra
  0,75 e 1,05 u. Ripiego per chi non ha `ha`: la mediana del taglio (`ha454` in tabella).
- **Alfa per pixel** (`_alfaMap454`): campo a distanza con segno per cella, arrotondato (due medie 3×3) e interpolato **per pixel** in una trama
  d'alfa per giocatore 384×256 (`alphaMap`); rampa di 9° centrata sul bordo, rumore lieve a 6 pixel. I tratti dei capelli restano una trama per
  tipo e per testa (come nel 445).
- **Nuca**: i capelli scendono di una cella e mezza sul gradino del volume dipinto, **solo** dove la pelle segue la testa (peso ≥ 0,45, sopra
  −35°): più in basso la pelle segue il collo e in posa bucava il guscio (prova misurata: 27 vertici fuori, el −29…−52).
- **Taglio dalla figurina**: nessun taglio forzato nelle foto e nel guardiano nuovo; Declan Russell resta coi suoi «corti lisci».
- **Crocchia dei raccolti dietro e in basso** (`chignon454`, el 24): da davanti non si vede, come nelle figurine; volume e tratti tirati verso di lei.
- **Barba piena e corta**: mappe nuove `assets/aspetto/barba454-{piena,corta}.png` (bordo alto delle guance alzato di ~5°, sfumatura 7°, corta
  all'80%), da `tools/aspetto-440.py`; baffi, labbra e resto invariati (le mappe 440 restano il rosso).
- Rosso `window.__CPM_NO_G454`: tutto torna alla resa del 445.

## 3. Correzioni dello STRUMENTO (dichiarate, nessuna soglia cambiata)

Elencate per esteso nella testa di `misura-454.mjs`; in breve: (1) la scansione dell'attaccatura partiva sulle sopracciglia; (2) i corpi con
figurina data dal banco venivano confrontati con la loro figurina vera; (3) barba simmetrica (scurimento dalla pelle delle guance alte anche
nel 3D); (4) «chiazze» = discontinuità locale, non ombreggiatura della cupola; (5) attaccatura in spazio immagine alla stessa scala: la mappa
del 440 è tarata sotto gli occhi e sulla fronte è troppo stretta, e «a più di 14 dalla pelle» leggeva l'ombra alta della fronte (verificato
disegnando i profili sui ritratti); (6) filtro dei salti ai lati; (7) finestra dei gradini; (8) **bocca della figurina = riga più rossa**, la più
scura prendeva i baffi (Noah: 282 invece di 312) — **lo stesso errore era nello strumento del gioco, corretto insieme**; una prova di occhi e
bocca «più scuri» anche nel 3D è stata scartata (nel 3D la riga più scura è la barba); (10) sagoma con occhi e bocca rilevati; (11) gradini
nell'immagine (in gradi la parallasse fra pelle e guscio faceva saltare la stessa attaccatura fra 39 e 45°); (12) colore sui capelli ad
almeno 3° dal bordo; (13) **occhi della figurina = riga di massimo contrasto** (la più scura prendeva il sopracciglio su 4 ritratti su 8:
figurina 704, 172 invece di 198) — corretto anche nello strumento del gioco. Una correzione provata e ritirata: camera ortografica (nessun
miglioramento; lo scarto vero era il raggio del guscio, sopra).

Lo dico chiaro: lo strumento è stato corretto **tredici volte** dopo aver visto i numeri. Ogni correzione ha la sua causa scritta e verificata
(sui ritratti o sul render), le soglie non sono mai cambiate, e il rosso (resa del 445) resta rosso con lo strumento finale.

## 4. Misure (DOPO) — guardiano `somiglianza-454`, catena del giro sul build finale

Ambito del giudizio, dichiarato: **A/C/E** (attaccatura, colore, attaccatura pulita) sulle calotte del 445 (stempiati e raccolti); **B** (guance)
sulle barbe piene e corte; mento e baffi misurati ma non giudicati (mento: ombra sotto il mento che il ritratto a luce frontale non ha — Jackson
Burke, senza barba, 3D 0,62 contro 0,06; baffi: giro 444); **D** (sagoma) solo misura (vedi dubbio 3); gli altri tagli solo misura.

Notte (il giorno dà gli stessi esiti, 9/9):

| corpo | giudizio | attaccatura med / p90 | tempie 3D / fig. | chiazze | L* tempie−fronte | gradini | guance | ΔE capelli | triangoli strati (445 → 454) |
|---|---|---|---|---|---|---|---|---|---|
| Noah Marshall | A C E B | 0,02 / 0,07 u | −0,08 / −0,06 | 2,2% | 4,3 | 0,007 u | 0,76 / 0,87 | 13,3 | 14.262 → **7.406** |
| Keith Carr | A C E | 0,02 / 0,03 | −0,04 / −0,02 | 1,4% | 4,4 | 0,007 | — | 11,2 | 13.782 → **6.904** |
| Gary Howard (fig. 200) | A C E | 0,02 / 0,04 | −0,04 / 0,00 | 1,1% | 2,0 | 0,009 | — | 14,7 | 14.650 → **7.772** |
| Rupert Hammond (fig. 29) | A C E | 0,02 / 0,03 | −0,07 / −0,08 | 0,4% | 1,3 | 0,006 | — | 6,6 | 14.262 → **7.406** |
| Oscar Hayes (fig. 704) | A C E | 0,02 / 0,07 | −0,18 / −0,12 | 1,9% | 1,1 | 0,015 | — | 13,4 | 15.130 → **8.274** |
| Sebastian Maxwell | B | — | — | — | — | — | 0,79 / 0,94 | — | 2.020 → 2.042 |
| Keith Thornton | B | — | — | — | — | — | 0,55 / 0,73 | — | 508 → 532 |
| Norman Bailey | B | — | — | — | — | — | 0,63 / 0,56 | — | 2.020 → 2.042 |
| Trevor Smith | B | — | — | — | — | — | 0,69 / 0,75 | — | 3.524 → 3.546 |

Rosso `__CPM_NO_G454` (resa del 445): cade su **8/9** corpi giudicati (Bailey no: la sua guancia 445 era già entro 0,25).

**Solo misura, fuori ambito** (stessi numeri prima e dopo: il 454 non tocca questi tagli): attaccatura dei corti nativi, ricci, afro e rasati
0,11-0,32 u di mediana (Declan 0,20 / 0,33, Connor Quinn 0,32 / 0,44, Trevor 0,26 / 0,69); colore dei capelli fuori soglia su Norman Bailey
(31,3: ricci medi rossi con la tinta della classe), Jackson Burke (22,3) e Declan Russell (19,3) (teste native); gradini 0,20-0,22 u sui rasati
(stoppia del 432 a celle). Vedi dubbi.

**Margini dichiarati**: L* delle tempie degli stempiati 4,3-4,4 contro soglia 5 (ombreggiatura naturale delle tempie: le teste native stanno a
0,8-2,7); colore di Gary Howard 14,7 contro 15.

Altri guardiani dell'area e 17 sentinelle: § 7.

`capelli-445` (esteso, dichiarato): col 454 acceso **non giudica più** «tempie scoperte / centro coperto» (la «M» fissa) né la «coda davanti»
(chignon alto): la forma la giudica `somiglianza-454` contro la figurina. Copertura (0 pixel di capelli dipinti visibili in 5 viste), capelli
da dietro, sfumatura 3-12°, colore, coda di lato/tre quarti/dietro e compenetrazione restano. `CPM_445_SENZA_454=1` rifà il 445 puro. La sua
sonda legge ora l'alfa dalla trama d'alfa per giocatore, e la testa ridipinta conta come pelle. Fuori catena, sullo stesso build: verde notte
9/9, giorno 9/9, rosso del 440 su 9/9, **movimento 0 vertici fuori su 39.964** (ingresso + 5 pose di sforzo + 18 campioni in 6 scene hl_*),
0 vertici del corpo nello chignon su 274.184.

## 5. Peso (banco)

| voce | 445 | 454 |
|---|---|---|
| triangoli degli strati per corpo stempiato/raccolto | 13.782-15.130 | **6.904-8.274** (−45/−49%: niente guscio di fondo) |
| trame | 5 (capelli per tipo e testa + chignon), 8,2 MB con le mipmap | le stesse 4 di tratti (ora opache) + chignon; **+1 trama d'alfa per giocatore** 384×256 (~0,5 MB con le mipmap, calcolato) **+ riempimento e peso** 256×256 per immagine di testa (~0,35 MB l'una, calcolato) |
| dati | — | `indice.json` 126,6 → **144,0 KB** (campo `ha`); 2 mappe barba da 6 KB |

Non misurato sul telefono.

## 6. Foto (`docs/collaudo-po/454-*.png`, build finale)

`454-{notte,giorno}-N-nome.png`: PRIMA (resa del 445) sopra, DOPO sotto; figurina | davanti | di lato | tre quarti da dietro | da dietro.
N: 1 Noah Marshall, 2 Keith Carr (stempiati veri), 3 Rupert Hammond (figurina 29, stempiato), 4 Gary Howard (figurina 200, raccolti),
5 Oscar Hayes (figurina 704, raccolti), 6 Declan Russell (il suo taglio, «corti lisci»), 7 Sebastian Maxwell (piena), 8 Keith Thornton (corta).
`454-{notte,giorno}-partita.png`: primo piano in **partita vera** (fase `playing` raggiunta coi tasti del gioco) di Noah Marshall e Keith Carr.

Le ho guardate. Cosa si vede, onestamente:
- **davanti**: attaccatura alta e regolare come nelle figurine, bordo liscio, nessuna chiazza a quadretti, tempie della stessa luce della fronte,
  niente «M» né ciuffo al centro; raccolti senza crocchia che sporge, come le figurine;
- **resta al centro della fronte una sottile piega/cucitura scura**: è una **cucitura della maglia CGTrader** (si vede nel render d'identità e sulla
  testa nativa di Declan); prima stava sotto i capelli dipinti. Non è modificabile (licenza). Su Noah, 3-4 puntini su una cucitura diagonale
  vicino all'attaccatura (bordo d'isola UV) restano a distanza ravvicinata;
- **nuca**: niente più scalini dell'alfa; restano **piccoli rettangoli chiari** in basso, più deboli del 445: sono il bordo del volume dipinto
  della maglia, in celle che seguono il collo; coprirli del tutto fa bucare il guscio in movimento (misurato) → dubbio 2;
- **barba**: guance piene come nelle figurine; il colore dei peli è quello del 440;
- di lato e tre quarti: la tacca sopra l'orecchio è sparita (campo arrotondato); su Keith Carr l'angolo basso della basetta resta un po'
  squadrato;
- fuori ambito, uguale prima e dopo: il bordo basso della calotta «ricci» (Sebastian Maxwell) è a scalini come la nuca del 445 (dubbio 4).

## 7. Catena del giro

`node ci-runner.mjs giro somiglianza-454 capelli-445 pelle-240 barba-capelli-432 resa-barba-440 attaccatura-414 aspetto-412` (7 guardiani
+ 17 sentinelle, 24 passi, build finale): **21/24 verdi**. I tre rossi, uno per uno:

| passo | esito nella catena | causa | dopo |
|---|---|---|---|
| `barba-capelli-432` | instabile (rosso alla prova 1, verde alla 2): regola 414 «eccesso di pixel chiari all'attaccatura» 9,59 su Keith Carr | **strumento**: la sonda etichettava gli strati con l'alfa della `map`, che nel 454 è opaca (l'alfa sta in `alphaMap`), e la testa ridipinta come «capelli dipinti»: il confine giudicato non era quello visibile | sonda corretta (`misura-432.mjs`: `alphaMap`, testa ridipinta = pelle) → **verde**, eccesso massimo **0,8** punti |
| `resa-barba-440` | rosso: (a) «stempiati con le tempie scoperte: 0 celle»; (b) Connor Quinn, varianza dei baffi 5,98 < 6 | (a) è il criterio della «M» fissa del 440, superato dalla somiglianza: adeguato come `capelli-445` (col 454 controlla calotta con l'attaccatura della **figurina** e nessun fondo); (b) **preesistente**: il rapporto 445 lo misurò prima del 445 (5,99 notte / 3,93 giorno), area baffi del giro 444 | rifatto fuori catena: tutto verde tranne **(b)**: 5,97 notte / 3,9 giorno, invariato |
| `aspetto-412` | rosso due volte sulla **suola dei piedi** (−0,072 / −0,076 m contro 2 cm); Spearman 1, 0 fuori ±3%, 0 compenetrazioni | instabilità già dichiarata nel rapporto 445 (lettura della suola col piede alzato nella fila); il 454 non tocca piedi né corpi | non riparato qui (tema corpi, giro 455): **da riparare** per la regola PO 13/10 |
| `render-3d-023` (sentinella) | rosso: fps medi 3,9 < 4 (banco) | misurato contro la base 445 in un worktree, stesso banco, alternati: **base 3,3 e 3,7, 454 3,9 e 3,8** | preesistente sul banco, il 454 non lo peggiora |

Rossi residui dichiarati: Connor Quinn (baffi, preesistente), suola di `aspetto-412` (instabile, preesistente), fps di `render-3d-023` (preesistente
sul banco). Il gate `validate-situations` non è stato eseguito (gira coi corpi spenti, dove gli strati non entrano).

## 8. File toccati

`src/12-three-match-view.jsx` (blocco «giro 454» prima della calotta 445; `_calotta445` chiama `_calotta454`; volume verso la crocchia nuova;
mappe barba 454), `src/16-scene-3d-cerimonie.jsx` (`_fill454`, ridipintura nello shader di `_pelle225`, `ha` in `aspettoFigurina225`),
`CARRIER-MANAGER-AV.html` ricomposto; `assets/aspetto/aspetto-432.json` (`ha454`, `chignon454`, `densita454`, `nota_454`),
`assets/aspetto/barba454-{piena,corta}.png`, `assets/portraits/ai/indice.json` (`ha`); `tools/ritratti/attaccatura-454.py` (+ `.json`),
`tools/ritratti/indice-volti.mjs`, `tools/aspetto-440.py` (coda 454), `tools/foto-454.py`; `tests/visual/misura-454.mjs`,
`somiglianza-454.mjs` (guardiano), `foto-454.mjs`, `capelli-445.mjs` e `misura-445.mjs` (estesi, sopra), `misura-432.mjs` e
`resa-barba-440.mjs` (adeguati, § 7), `package.json`, `ci-runner.mjs`
(riga MAPPA `src/12-|src/13-`, quella che esiste già); foto `docs/collaudo-po/454-*.png`.

## 9. Dubbi per il PO (la consigliata per prima, già applicata dove dice «applicata»)

**1. Crocchia dei lunghi raccolti.**
- **(consigliata, applicata)** Dietro e in basso, come in tutte le figurine «lunghi raccolti» guardate: da davanti non si vede, di lato e da
  dietro sì.
- Alta come nel 445 (si vede da davanti, ma nessuna figurina è così).
- Coda bassa che scende sulla nuca (andrebbe animata; tocca il collo nei colpi di testa).

**2. Il bordo della nuca (rettangoli chiari residui).**
- **(consigliata)** Un giro dedicato: guscio della nuca con pesi propri presi dal collo (non dalla testa) per coprire il gradino del volume dipinto
  anche dove la pelle segue il collo, con la prova di compenetrazione in movimento come giudice.
- Lasciare così (residuo piccolo, visibile solo nel primo piano da dietro).
- Scurire il riempimento di pelle sul bordo (nasconde, non risolve).

**3. Il cranio della testa CGTrader è più alto di quello dei ritratti** (sagoma davanti, solo misura: sommità 1,67-1,90 u contro 1,41-1,83 u,
6 corpi su 13 oltre 0,15).
- **(consigliata)** Misurare in un giro dedicato una scala verticale **dell'osso della testa** a runtime (nessuna maglia toccata), con i guardiani
  della testa (`testa-419`, `aspetto-412`) come giudici.
- Lasciare così (riguarda tutti i corpi, nativi compresi; i capelli non possono abbassarlo).
- Valutare un pacchetto di teste con licenza verificata.

**4. Somiglianza degli altri tagli** (corti nativi, ricci, afro, rasati: attaccatura 0,11-0,32 u; colore 19-31 su tre teste).
- **(consigliata)** Stesso metodo del 454 sulle teste native: attaccatura `ha` misurata anche per «corti» e ricci (strumento già pronto, oggi
  limitato a stempiati e raccolti) e colore `hc` sui capelli dipinti nello shader della testa (la maschera del 240 c'è già).
- Solo il colore (più piccolo, toglie i 19-31 di ΔE).
- Lasciare così.

**5. La cucitura al centro della fronte** (maglia CGTrader, prima coperta dai capelli dipinti).
- **(consigliata)** Lasciare così: è sottile e non si può correggere senza toccare la maglia.
- Disegnare una piccola ombra di «ruga» sopra nello shader (nasconde la cucitura, ma è un dettaglio inventato).

**6. Peso** (−45/−49% di triangoli sui corpi stempiati e raccolti; una trama d'alfa da ~0,5 MB per giocatore con questi tagli).
- **(consigliata)** Profilo sul telefono in una partita vera prima di altro.
- Trama d'alfa a 192×128 (un quarto della memoria, bordo meno fine).
- Lasciare così.
