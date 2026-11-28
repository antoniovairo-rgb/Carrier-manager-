# RAPPORTO giro 474 — le teste, rifinitura: i cinque difetti del 470 alla radice (PO-700)

Giro del 28/11/2026. Base: `sviluppo/giro470-teste-definitive`. Ramo: `sviluppo/giro474-teste-rifinitura`.
Il gioco **non cambia**: tutto resta dietro `window.__CPM_TESTE470`, spento di default, come hai deciso («fammi vedere prima il risultato»).
`GAME_VERSION` e `docs/governo` non toccati. Nessun file CGTrader nuovo né modificato: i derivati di `assets/teste470/` sono gli stessi del 470.

**In una riga.** I cinque difetti del §5 del rapporto 470 sono chiusi alla radice e **misurati** (guardiano verde sul codice nuovo, rosso su
tutti e cinque col codice del 470). Guardando le foto una per una **non ho più trovato** macchie nella chioma, strisce accanto al naso, bordi
seghettati né volti accigliati di notte. Restano **limiti che dichiaro** (§6): i più importanti sono che il volto ora è **adattato in larghezza**
alla testa 3D (domanda 1), che la cottura di una testa costa **2-3 volte** il tempo del 470, e che i punti 6-7-8 non sono fatti.

---

## 1. Le cause di fondo che ho trovato misurando (tre correggono il rapporto 470)

| # | Cosa credevo nel 470 | Cosa ho misurato | Conseguenza |
|---|---|---|---|
| a | «la trama dà ai lati 2-3 mm per texel»: i bordi a gradini sono texel | **1,0-1,6 mm per texel** (volto 0,99 · tempia 1,13 · sommità 1,40 · nuca 1,57, mediane sui triangoli del lod0). I gradini di 8-15 mm erano **geometria**: la maschera del cuoio capelluto è scritta **per vertice** (un vertice ogni ~6 mm) e lo spessore della chioma saliva di colpo fra due vertici | la cottura a 768² **non era la cura**: l'ho provata (foto a confronto fatte, differenza quasi nulla) e resto a 512² |
| b | «il ritratto è allineato su occhi e bocca» | con **una sola scala** (occhi-bocca) gli occhi del ritratto cadevano sulla testa a **50-60 mm** l'uno dall'altro (mediana 54,5 su 1.000 figurine), mentre le orbite del modello stanno a **60 mm** (misurate sulle iridi del file originale: −26,3 e +29,5 mm). Il volto era dal 10 al 26 % **più stretto** della testa | occhi dipinti sul fianco del naso, volto «a maschera», e sulle guance il bordo in ombra del viso e la basetta di taglio: erano loro le chiazze scure fra occhio e orecchio |
| c | «le strisce chiare accanto al naso sono riflessi del ritratto» | il ritratto si applicava col peso sulla **normale**: sui fianchi del naso e nelle orbite il peso era **zero** e affiorava la pelle dei lati (mappa del peso fotografata). Correlazione fra resa e figurina sui fianchi del naso nel 470: **0,47-0,75** | non era la luce: era un buco nel ritratto |
| d | — | la **carnagione del catalogo** (giro 225, quella con cui si tinge il corpo) non è la pelle degli zigomi del ritratto: distanza di colore **1,9-14,8** sui dieci soggetti (oltre 12 su 4: raccolti, grigio alle tempie, i due mister). È più scura | il volto non può essere insieme «del colore della figurina» e «del colore del corpo»: vedi §2.5 e la **domanda 3** |

---

## 2. I cinque difetti, uno per uno

### 2.1 Mister grigio calvo in cima (figurina 773) — **chiuso**
- **Causa**: i capelli si riconoscevano per **luminosità** lungo la retta pelle → capelli; il grigio chiaro ha la luce della pelle. In più il
  colore «capelli» del catalogo per quella figurina era color pelle (`d3a384`).
- **Cura** (`_capelli474`): un **modello della pelle del ritratto stesso** (zigomi e naso) fatto di tre cose: **tinta** (cromaticità r,g, con mediana
  e scarto robusti), **luce**, **tessitura** (contrasto fine a 1-2 pixel: la pelle è liscia, i capelli no). Poi due allagamenti: è **pelle** ciò che è
  collegato al volto; sono **capelli** ciò che è collegato alla sagoma alta della testa passando per pixel non-pelle. Un riflesso sulla fronte
  (chiaro e slavato, ma liscio) resta pelle; un capello grigio (luce della pelle, altra tinta, grana dei fili) no.
- **Misura** (D1, vista dall'alto, frazione dei punti in cima più vicini ai capelli che alla pelle): **1,00** contro **0,016** del 470.

### 2.2 Attaccatura a chiazze (baffi 15, barba folta 12) — **chiuso**
- **Cause**, tre: (1) i riflessi dei capelli neri letti come pelle (stessa radice di 2.1: ora un riflesso chiuso dentro la chioma non è collegato al
  volto, quindi è capelli **per costruzione**); (2) la maschera per vertice (riga a del §1); (3) fra dove il ritratto smette di vedere e la linea
  anatomica restava un buco.
- **Cura**: la copertura dei capelli non usa più maschere per vertice; la linea dei lati è quella anatomica **spostata di quanto il ritratto mostra
  alla tempia di quel lato** (misurata fra 48° e 60°, per lato, e spenta prima della basetta); lo spessore della chioma sale in ~12 mm dal bordo verso
  l'interno ed è uguale sui vertici doppi della mezzeria.
- **Misure** (D2): chiazze color pelle chiuse nella chioma **1,16 % → era 2,57** (baffi), **1,23 → era 2,19** (barba folta); gradini dell'attaccatura
  0,05-1,18 mm (470: fino a 3,72).

### 2.3 Ricci a macchie — **chiuso a distanza di gioco, con un limite da vicino**
- **Cura**: i ricci sono **ciocche** (celle di Worley nello spazio della testa, 8-14 mm secondo la classe, deformate perché non siano poligoni): chiare
  al colmo, scure nel solco, con la luce dall'alto e una tinta appena diversa per ciocca. La **stessa funzione** sposta i vertici del cuoio capelluto:
  il solco dipinto e quello della maglia coincidono (rilievo vero sul lod0, per quanto lo permette un vertice ogni 6 mm).
  I capelli lisci non sono più una riga regolare («maglia di lana»): fili a tre scale che scendono da una **rosa** dietro la sommità, col contrasto
  preso dal ritratto, senza cucitura sulla nuca.
- **Misura** (D3, da dietro, da vicino): la parte di chioma che è «scuro largo più di 3 mm» (la toppa della mimetica) scende da **29,9-32,2 %** a
  **20,3-23,5 %**.
- **Limite che vedo**: in un primo piano molto stretto le ciocche sembrano ancora **ciottoli**, non riccioli disegnati. Con 1,4 mm per texel sulla
  sommità un ricciolo (anello di 4 mm) non si disegna. Alla distanza delle tavole e della partita leggo ricci.

### 2.4 Bordo della barba di lato — **chiuso** (bordo morbido a 512²; memoria dichiarata)
- **Cura**: il bordo alto non è più una retta fra due punti: è una **curva** (bassa sulla guancia, sale alla basetta); la densità scende in 5 mm (barba
  piena) o 9 mm (barba corta); la quota del bordo è mossa di ±2,5 mm con onda di 7 mm; sotto la mandibola sfuma in 2 cm e finisce prima dell'orecchio.
  Il colore della barba di lato è quello che **il ritratto mostra dove finisce** (non più quello del mento).
- **Misura** (D4): scarto del bordo alto dalla retta **1,33-7,71 mm**; nel 470 **0,39-0,91 mm**, cioè tirato col righello.
- **Scelta fra bordo morbido e 768²**: **bordo morbido a 512²**. Memoria grafica per 22 teste: **≈ 31 MB a 512²** contro **≈ 69 MB a 768²**
  (1,40 e 3,15 MB per testa con le mipmap). Sono valori **calcolati**: WebGL non permette di leggere i byte della scheda. A 768² la cottura è durata
  1,0-1,7 s per testa contro 0,6-1,1 s (misurata con la catena in corso: vale come rapporto, non come valore).
- **Lo dico chiaro**: due misure che avevo scritto per provare «morbido» **non lo provano** (larghezza della sfumatura 2-5,5 mm contro 2,5-4,5 del 470;
  salto fra caselle vicine 0,20-0,39 contro 0,21-0,26): il bordo del 470 era dritto, non netto. Le ho lasciate nel guardiano come numeri, **non
  giudicate**.

### 2.5 Luce e rilievo del viso — **chiuso**, con una scelta che ti chiedo di confermare
- **Strisce accanto al naso**: sul volto il peso del ritratto segue l'**angolo orizzontale** (pieno fino a 46°, zero a 60°), non la normale.
  Correlazione sui fianchi del naso (D5): **0,93-0,98**, era 0,47-0,75.
- **Luce di studio**: la componente larga (oltre ~3 cm) della pelle del ritratto si accorda, canale per canale, a quella della pelle dei lati.
  Al **centro** del volto resta la tinta del ritratto (la figurina), ai **bordi**, sul mento e in cima diventa la carnagione del corpo: è una sfumatura
  larga, non uno scalino. Pelle di lato rispetto alla carnagione: 0,9-1,9 (era 0,9-4,6).
- **Accigliato di notte**: la testa ripulita conservava l'espressione del modello (arcata a spigolo inclinata verso il naso, resti di ciocche sulla
  fronte). Ora il rilievo si **neutralizza nella geometria** (lisciatura di Laplace a maschera su fronte, arcata e bocca, sui vertici saldati),
  calcolata sul lod0 e **riportata** su lod1 e lod2. Scarto dell'ombra notturna sulla fronte (D5): **5,66-5,71 %**, era 6,54-6,59.
  Nelle foto di notte rasato e mister 2 hanno un viso neutro; nel 470 avevano una «V» fra le sopracciglia e un bozzo in fronte.
- **Limite**: sulla **bocca** la lisciatura non cambia la misura (ombra 1,38 contro 1,40). A occhio la bocca non è più piegata in giù, ma non ho un
  numero che lo provi.

---

## 3. Le foto, guardate una per una

`docs/collaudo-po/474-{giorno,notte}-<soggetto>.png`: **riga alta = 470, riga bassa = 474**; colonne figurina · davanti · lato · tre quarti · dietro.
Anche `-lod2` (stempiato, raccolti, barba folta) e `-lod1` (ricci, grigio alle tempie): 30 tavole.
In partita (ingresso in campo, corpi accesi): `474-partita-{giorno,notte}-primi-piani.png` (figurina · 470 davanti/lato/dietro · 474 davanti/lato/dietro)
e i fotogrammi `474-partita-*-{470,474}.png`.

| Soggetto (figurina) | Cosa vedo nel 474 | Cosa resta |
|---|---|---|
| mister 1 (773) | capelli grigi su tutta la testa, barba grigia continua e morbida | il grigio esce **più caldo** (beige) della figurina; un piccolo dente sull'attaccatura alla tempia |
| baffi (15) | frangia piena, nessuna chiazza, volto largo quanto la testa | un piccolo dente sull'attaccatura alla tempia |
| ricci (5) | ciocche, sagoma mossa | da molto vicino sembrano ciottoli (§2.3) |
| barba folta (12) | barba che gira sulla mandibola con bordo curvo; nessuna striscia sul viso | idem per i ricci |
| biondo (32) | barba corta sfumata, niente linea dritta | — |
| grigio alle tempie (6) | bordo della barba morbido, niente frastaglio | le **tempie brizzolate** si perdono ancora (punto 7, non fatto) |
| rasato (9) | viso neutro di notte | il bordo dell'ombra dei capelli alla tempia è ancora una linea, più morbida di prima |
| mister 2 (273) | viso neutro di notte | — |
| stempiato (29) | dietro la sommità la chioma è piena (nel 470 due strisce chiare fino alla nuca) | di lato la chioma comincia con una linea quasi verticale |
| lunghi raccolti (3) | attaccatura continua | il **nodo** è quello del 470 (da dietro è un disco scuro) |

**Macchie, strisce, bordi seghettati, visi da manichino: nelle 30 tavole e nelle 2 di partita non ne ho visti.** I denti alla tempia si vedono solo
ingrandendo oltre la scala delle tavole. Nelle tavole di partita alcune caselle «lato» e «dietro» sono inquadrate male (un corpo davanti, la
camera dentro un altro corpo): è il limite della sonda già dichiarato nel 470, uguale nei due bracci.

---

## 4. Guardiani

**`npm run teste-470`** ora ha **tre bracci**: verde (codice 474) · rosso (interruttore spento, testa di main) · **rosso 474**
(`window.__CPM_NO_G474`: riporta la testa al codice del giro 470, che deve uscire rosso su tutti e cinque i difetti e restare verde sulle prove vecchie).

Le prove del 470 **non sono state toccate** (stesse soglie). Sul codice nuovo:

| Prova del 470 (soglia) | 474 lod0 | 474 lod2 | 470 (misurato oggi col braccio rosso 474) |
|---|---|---|---|
| Somiglianza davanti, correlazione con la figurina (≥ 0,75) | 0,82-0,89 | **0,76-0,84** | 0,93-0,97 · 0,86-0,94 |
| Colore davanti, CIE76 (≤ 12) | 6,2-10,7 | **6,9-11,9** | 3,4-6,6 · 4,5-7,9 |
| Pelle di lato (≤ 8) | 0,9-1,9 | 0,9-2,4 | 0,7-3,4 |
| Barba di lato, chi ce l'ha (≥ 8) | 9,1-45,6 | 9,3-45,5 | 12,3-25,3 |
| Capelli della nuca (≤ 10) | 2,1-5,3 | 2,2-5,3 | 1,3-2,9 |
| Riquadri sulla guancia (≤ 50) | 11-16,8 | 11,1-17,9 | — |
| Cucitura (≤ 14) · gradini della nuca (≤ 2,6) | 0,7-3,3 · 0,5-1,25 | 1,3-6,5 · 0,75-1,5 | — |

⚠️ **Somiglianza e colore davanti sono scesi**, e sul lod2 stanno **a ridosso della soglia** (0,757 e 11,9). Non è un caso: quella prova confronta la
resa con la figurina **com'è**, luce di studio compresa; io la luce di studio la tolgo e allargo il volto. È il prezzo delle correzioni 2.5 e §1-b,
e lo dichiaro: se a te il volto sembra meno somigliante, vale la tua vista e non il mio verde (**domanda 1**).

Le prove nuove (solo lod0, il livello dei primi piani), con le soglie fissate **dopo** la misura dei due bracci, a metà strada:

| Difetto | Prova | Verde (474) | Rosso (codice 470) | Soglia |
|---|---|---|---|---|
| D1 | sommità coi capelli, chi li ha in cima nella figurina | 0,85-1,00 | 0,016 (mister 1) | ≥ 0,5 |
| D2 | chiazze color pelle dentro la chioma (%) | 0,35-1,62 | 2,19-2,57 (barba folta, baffi) | ≤ 1,9 |
| D2 | gradini dell'attaccatura (mm) | 0,05-1,18 | 1,59 e 3,72 (i due mister) | ≤ 1,4 |
| D3 | ricci: scuro a toppe (%) | 20,3-23,5 | 29,9-32,2 | ≤ 26,7 |
| D4 | bordo alto della barba: scarto dalla retta (mm) | 1,33-7,71 | 0,39-0,91 | ≥ 1,1 |
| D5 | fianchi del naso (correlazione) | 0,93-0,98 | 0,47-0,75 | ≥ 0,84 |
| D5 | rilievo della fronte di notte (%), rasati e stempiati | 5,66-5,71 | 6,54-6,59 | ≤ 6,1 |

Esito: **verde 0 fallite, 0 non giudicate · rosso (main) 124 fallite · rosso 474: rossi D1 D2 D3 D4 D5, prove del 470 fallite 0.**

Limiti dichiarati dello strumento:
- **margini stretti**: «gradini dell'attaccatura» sullo stempiato sta a 1,18 con soglia 1,4, e la prova è sensibile. Mi ha fermato una volta in questo
  giro: un ritocco al colore dei capelli (pesare la media sui pixel non-pelle, per raffreddare il grigio del mister) la portava a 1,57. Il ritocco non
  dava un vantaggio che si vedesse: l'ho **ritirato** invece di toccare la soglia. «Rilievo della fronte» separa i bracci di poco (5,71 contro 6,54);
- **non giudicate, solo stampate** (non separano i bracci o vanno al contrario): larghezza della sfumatura della barba, dente di sega del bordo, salto
  fra caselle, ombra sotto l'arcata (va al contrario: 1,30-1,41 nel 474 contro 1,20-1,25), ombra della bocca, ciocche per 10 cm²;
- D3 e D4 poggiano su 2 e 4 soggetti: pochi. Le chiazze (D2) valgono solo dove capelli e pelle hanno contrasto ≥ 30 (6 soggetti su 10).

**Catena del giro** (`node ci-runner.mjs giro teste-470 pelle-240 aspetto-412 tunnel-245`): vedi l'esito in fondo (§9).
`spalle-146` **non eseguito**: è rosso anche su main (misurato nel giro 470), come da consegna lo dichiaro e non lo indago.
`build-src` e `check-src` allineati. **Non eseguiti**: gate 14/14 completo, guardiani di carriera, prova sul telefono. L'interruttore è spento.

---

## 5. Peso

| Misura | 470 | 474 | Nota |
|---|---|---|---|
| Triangoli in scena, ingresso in campo | 303.890-303.930 | 303.816-303.820 | uguali (oscillano con l'istante) |
| Chiamate di disegno · texture · programmi | 775-779 · 951-952 · 36-37 | 766-768 · 951-952 · 36-37 | uguali |
| Memoria grafica in più per 22 teste | ≈ 31 MB | ≈ 31 MB | **calcolata** (512² con mipmap); 768² sarebbe ≈ 69 MB |
| **Tempo di cottura per testa, banco** | 190-330 ms | **520-1.010 ms** | una volta per figurina, al caricamento. **È il costo nuovo di questo giro**: segmentazione, accordo della luce, ciocche. Per 22 teste sono 11-22 s di calcolo sul banco, da spalmare o spostare. **Sul telefono non misurato** |
| Fotogrammi al secondo (banco software) | 3,8-4,2 | 3,8-3,9 | vale solo come confronto: nessun calo misurabile a regime |
| Dimensione del file di gioco | 8.272.002 byte | 8.299.476 byte | +27 KB di codice (spento) |
| Da scaricare per le teste | 739 KB | 739 KB | nessun file nuovo |

Un fatto in più, misurato: la testa usa il **44 %** della sua trama (il resto è vuoto). Reimpaginare darebbe ~1,5 volte i texel a parità di memoria:
non l'ho fatto (cambierebbe i file derivati), lo segnalo.

---

## 6. Cosa resta

**Limiti di ciò che ho fatto** (si vedono o si misurano):
1. il **volto è adattato in larghezza** alla testa 3D (da 0 a +20 %, secondo la figurina): occhi nelle orbite, niente maschera, ma le proporzioni
   del viso non sono più esattamente quelle del ritratto. La maglia del viso resta una per tutti;
2. **tempo di cottura** 2-3 volte il 470 (§5);
3. il grigio del mister 1 più caldo della figurina; i denti alla tempia; i ricci «a ciottoli» da molto vicino; il nodo dei raccolti; la linea
   verticale della chioma dello stempiato;
4. le **sfumature** ai lati (taglio rasato alle tempie) si leggono come pelle: provato su un ritratto fuori dai dieci (figurina 412 usata come
   «esterna»), le tempie escono più stempiate del ritratto;
5. la bocca: neutralizzata a occhio, non a misura.

**Non fatti in questo giro**:
- **(6) mister in partita**: ho provato l'unione di `origin/sviluppo/giro465-mister-figurina` in una copia a parte: **non è pulita** — 3 file in
  conflitto (`src/12-three-match-view.jsx`, `tests/visual/ci-runner.mjs`, `CARRIER-MANAGER-AV.html`), 142 file toccati. Come da consegna non l'ho
  integrata. **Non posso confermare** che il mister si vesta da solo una volta uniti i rami: non l'ho potuto provare;
- **(7) tempie brizzolate**: non fatte;
- **(8) premiazione e gala**: non agganciate;
- misura sul telefono; rimozione delle quattro trame HEAD del pacchetto; capelli lunghi sciolti e caschetto (12 figurine su 1.000).

**Stima mia, non un dato**: 1 giro per tempo di cottura + tempie brizzolate + ricci da vicino; 1 giro per mister in partita, cerimonie e telefono.

---

## 7. Lo strumento per la madre: `tools/volto-474.mjs`

Dato **un ritratto qualunque fuori dal repo**, produce le tavole 3D di quel volto col codice vero del gioco.

```bash
cd tests/visual && npm install          # una volta (come per i guardiani)
export CPM_CHROME=/opt/pw-browsers/chromium PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers
node tools/volto-474.mjs /percorso/ritratto.png
node tools/volto-474.mjs /percorso/ritratto.jpg --capelli "ricci medi" --barba --fuori /tmp/prova --con-ritratto --misure
```

- Scrive `volto-474-giorno.png` e `volto-474-notte.png` (davanti · tre quarti · lato · dietro) in una **cartella temporanea nuova**, o in `--fuori`.
- **Nel repo non scrive nulla**: il ritratto è letto dal suo percorso e servito al banco in memoria, mai copiato; le misure restano in memoria
  (`--misure` le stampa); lo strumento **si rifiuta** se il ritratto o la cartella d'uscita stanno dentro il repo. Verificato: `git status` uguale
  prima e dopo (alla prima prova Python aveva lasciato una cache in `tools/`: ora parte con `-B`).
- `--capelli "<testo>"` come nel catalogo (rasati · stempiati · corti · mossi · ricci · ricci medi · afro · lunghi raccolti · caschetto): decide solo il
  volume. `--barba` se la barba copre la mandibola. `--pelle rrggbb` per la carnagione (senza: misurata come nel giro 225). `--lod`, `--lato`, `--ore`.
  `--470` rende lo stesso ritratto col codice del 470, per confronto.
- Serve `python3` con `numpy` e `Pillow` (la misura del ritratto è `tools/teste-467.py`, la stessa del catalogo).
- **Limite**: il ritratto dev'essere un mezzo busto di fronte, **quadrato**, su fondo chiaro, come le figurine. Su altro la misura può fallire o
  sbagliare occhi e bocca: lo strumento avvisa se l'immagine non è quadrata, ma **non verifica** che le misure siano giuste (`--misure` e l'occhio).

---

## 8. Domande al PO

**1 — La larghezza del volto.**
1. **Occhi nelle orbite: il volto si allarga fino a riempire la testa (consigliata, già applicata).** Niente maschera, niente ombre del bordo del
   viso sulle guance, occhi dove la geometria ha gli occhi. Prezzo: visi fino al 20 % più larghi del ritratto, e la misura di somiglianza scende
   (0,82-0,89 contro 0,93-0,97).
2. **Proporzioni del ritratto intatte** (scala unica, come nel 470): il viso resta quello della figurina ma più stretto della testa; tornano il volto
   «a maschera» e le chiazze fra occhio e orecchio, da nascondere in altro modo.
3. **Via di mezzo**: allargare solo fino a metà strada. Meno deformazione, ma occhi ancora 2-5 mm fuori dalle orbite.
4. **Geometria per forma del viso** (largo, medio, stretto: tre teste invece di una): la soluzione vera, ma sono file derivati nuovi e un giro intero.

**2 — Accendo?**
1. **No: prima mi fai vedere queste foto (consigliata, già applicata: interruttore spento).** Se le approvi, il passo dopo è tempo di cottura e telefono.
2. **Accensione solo nelle cerimonie** (presentazione), dove le teste sono poche e il tempo di cottura non pesa: la partita resta com'è.
3. **Accensione ovunque subito**: sconsigliata finché la cottura di 22 teste non è misurata sul telefono.

**3 — La carnagione: quella del catalogo o quella del ritratto?** (riga d del §1)
1. **Centro del volto col colore della figurina, bordi e collo con la carnagione del corpo (consigliata, già applicata).** Nessuno scalino, ma su 4
   soggetti su 10 il viso è un po' più chiaro del collo.
2. **Tutto alla carnagione del corpo**: testa e corpo identici; il viso esce più scuro della figurina (provato: «colore davanti» 12,1-15, oltre la soglia).
3. **Rimisurare la carnagione del catalogo sugli zigomi** (`tools/ritratti/pelle-225.py`): corpo e viso direbbero la stessa cosa. Tocca il corpo di
   tutti i giocatori e il guardiano `pelle-240`: è un giro a sé, non di questo ramo.

**4 — Il mister in partita.**
1. **La madre unisce il ramo 465 su main, poi io aggancio la testa in un giro dedicato (consigliata).** L'unione oggi ha 3 conflitti.
2. Risolvo io i conflitti su un ramo di prova che parte dal 465.
3. Il mister resta com'è finché le teste non sono accese per i giocatori.

**5 — I ricci da vicino.**
1. **Restano ciocche cotte nella trama (consigliata, già applicata)**: zero triangoli e zero letture di trama in più.
2. **Rilievo per pixel** (mappa di rilievo dalla stessa trama): riccioli che prendono luce; 3 letture di trama in più per pixel sulla testa.
3. **Reimpaginare la trama** (oggi usata al 44 %): ~1,5 volte i texel sulla chioma a parità di memoria; rifà i file derivati.

---

## 9. File ed esito della catena

| Toccati | |
|---|---|
| `src/16-scene-3d-cerimonie.jsx` | solo dentro `TESTE470-INIZIO…FINE`: `_v474`, `_capelli474`, `_zona474`, `_ciocche474`, `_flusso474`, `_fili474`, `_neutro474` e i rami `R.lim` (= codice 474) in lettura, modello, cottura e chioma. Il codice del 470 resta, dietro `__CPM_NO_G474`: quando deciderai di accendere si può togliere |
| `CARRIER-MANAGER-AV.html` | ricomposto |
| `tests/visual/teste-470-guardiano.mjs`, `package.json` | misure D1-D5, braccio rosso 474 |
| `tests/visual/teste-470.mjs`, `teste-470-partita.mjs` | `CPM_SOPRA=470`, `CPM_PRIMA=470`, `CPM_PREF` per le tavole a confronto |
| **Nuovi** | `tools/volto-474.mjs` · `tests/visual/lab-474.mjs` (sonda di lavoro, non è un guardiano) · `docs/collaudo-po/474-*.png` (36) · questo rapporto |

**Catena del giro** (`node ci-runner.mjs giro teste-470 pelle-240 aspetto-412 tunnel-245`, sul build finale, 28/11): **21 verdi su 21**, nessun
passo ripetuto. Verdi: `teste-470` (tre bracci), `pelle-240`, `aspetto-412`, `tunnel-245` e le 17 sentinelle (`mappa-unica`, `test:logic`,
`save-compat`, `replay`, `migrazione-194`, `design-system`, `tema-unico`, `griglia-mobile`, `render-3d-023`, `tunnel-285`, `home-298`, `web-237`,
`career-critical`, `battito-264`, `partita-vera`, `gk-dive-sync`, `schermate-97`).
Una prima corsa l'ho **fermata io** al secondo passo: `teste-470` era uscito rosso (D2 sullo stempiato, 1,57 contro 1,4) per il ritocco al colore dei
capelli raccontato al §4; ritirato il ritocco, ricomposto il file e rifatte le foto, la catena è ripartita **da capo** ed è questa.
I file che la catena riscrive da sé (`docs/governo/STABILITA.json`, le schermate di `docs/collaudo-grafico/`) li ho riportati com'erano: non fanno
parte di questa consegna. `spalle-146` non è nella catena (rosso anche su main, dichiarato).
