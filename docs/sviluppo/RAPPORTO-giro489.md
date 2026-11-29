# Rapporto giro 489 — il ritiro in 3D: foto di squadra e campo vivo (PO-708)

Ramo: `sviluppo/giro489-ritiro-3d` (partito da `sviluppo/giro481-ritiro-idee`, base `main` 7.999.220).
`GAME_VERSION`, `main`, `lavoro/**` e `docs/governo` **non toccati**.

Decisione del PO (29/11, ~09:35): «ok, ma l'aspetto deve essere quello delle figurine come nelle altre scene 3D». Strada consigliata dal
rapporto 481: prima la **foto di squadra** (idea 2) e il **campo vivo dietro le schede** (idea 8). La seduta di tiri resta per un giro successivo.
Sugli effetti il PO non ha risposto: ho applicato l'opzione consigliata (effetti piccoli). La foto lascia una **cartolina di solo testo** nel
diario, nessuna immagine nel salvataggio, nessun numero cambiato. **Da confermare col PO.**

Ogni affermazione dice da dove viene: **misurato** (con quale sonda), **letto nel codice**, oppure **non verificato**.

---

## 1. Le modifiche

### Aspetto dalle figurine (il punto chiesto dal PO)
Il codice è quello delle altre scene, riusato senza copiarlo:
- **Pelle e capelli**: `figurina240` (giro 240), la stessa funzione di parata e cerimonie. Ha in più un quinto argomento facoltativo,
  `tipo`, per il mister: senza quell'argomento il comportamento è identico. Il mister prende il volto della figurina «mister» del suo nome,
  lo stesso di `NpcFaceCoach` (`aspettoFigurina225(chiave, 'mister')`).
- **Statura e corporatura**: il calcolo del giro 412, che viveva dentro `ThreeMatchView` (`_fig412`), ora è la funzione di modulo
  `corpoFigurina489` (src/16). `_fig412` la chiama, con la stessa logica di prima, e la chiama anche il ritiro. L'eroe usa `corpoEroe431`, come la serata.
- **Maglie col motivo del club**: il blocco KIT061 della partita (motivo disegnato dal corpo, rifiniture, calzettoni, numero) era chiuso dentro
  `ThreeMatchView`. L'ho **spostato byte per byte** nella funzione di modulo `kitCG489` (src/12). La partita la chiama una volta per montaggio,
  con la cache per montaggio come prima; il ritiro la chiama per i suoi corpi. Kit: `buildKit` sul colore del club e `kitPatternFor` col
  secondo colore, come in partita. Portiere in tinta di contrasto, mister in tuta scura.
- **Nomi**: compagni e portiere sono quelli della rosa (`generateTeamRoster`, le chiavi della figurina usate in partita), l'eroe è
  `player.name`, il mister è `player.coach.name`.
- Le teste nuove PO-700 (`__CPM_TESTE470`) restano spente: non le ho toccate.
- **Compensazione delle luci** (`RESA240`), misurata con `misura-489.mjs` (`CPM_PELLE`), tre iterazioni sui 12 visi della foto, al telefono:
  `'ritiro-day': [3.16, 1.72, 1.90]` · `'ritiro-dusk': [2.62, 1.76, 1.83]`. I fattori sono alti perché la scena ha le luci di un prato,
  non quelle dei riflettori. Per non spingerli oltre ho aggiunto una luce frontale morbida, il «pannello del fotografo»: senza, i fattori arrivavano a ~3,5.

### Foto di squadra, da bozza a funzione
- Due file davanti alla porta, con rete e teloni sullo sfondo. Dietro: sei in piedi, col portiere. Davanti: cinque seduti sulla panca, l'eroe al centro col pallone ai piedi.
- **Il mister è dentro il quadro**, in fondo alla fila dietro.
- **Primo piano più pieno**: grana d'erba sul prato, palloni, una sacca a rete coi palloni e una cassa di borracce nei colori del club.
  La prima versione della grana disegnava una **striscia scura diagonale** nel primo piano. L'ho trovata lanciando un raggio dalla camera:
  colpiva la texture del campo, non un oggetto. Causa: il generatore `R(n)` su indici consecutivi mette i punti in fila. Ora la grana usa un generatore sequenziale.
- **Alberi meno coni**: abeti a tre palchi e latifoglie a chioma di tre masse, con la tinta che cambia da albero ad albero.
- **Giorno e sera**: l'ora la decide il seme del ritiro (club + stagione); `__CPM_TOD=day|dusk` la forza per il collaudo.
- «📸 Scatta» → lampo → cartolina (polaroid con località e stagione). La scheda si salta con «Avanti», come le altre.

### Campo vivo dietro le schede
- **Una sola tela 3D per tutto il racconto.** `RitiroStage481` resta montato con una chiave fissa e cambia solo il «modo»:
  - «vivo»: otto giocatori (con l'eroe) corricchiano a coppie lungo un anello attorno all'area, il portiere sta in guardia fra i pali,
    il mister e due compagni guardano da bordo campo, la camera gira lenta e segue il centro del gruppo;
  - «foto»: gli stessi 12 corpi in posa.
- **Misurato**: in 9 schede su 9 c'è un solo `<canvas>` ed è sempre lo stesso elemento.
- Sulla scheda della seduta di tiri (solo con `__CPM_RITIRO481`) la tela del campo si nasconde e smette di disegnare (`pausa`).

### Accensione
- Foto di squadra e campo vivo: **accesi di default**.
- Seduta di tiri: **spenta**, dietro `__CPM_RITIRO481` come prima.
- Rosso `__CPM_NO_G489`: il racconto del giro 481, cioè solo testo, oppure con `__CPM_RITIRO481` le bozze con i corpi dal seme e le maglie a tinta unita. Nessuna cartolina.

### Cartolina nel diario
In `doRitiro2`, solo se la foto è stata scattata e la bandiera è accesa: una voce `story` in più (`cartolina489: true`, «Cartolina dal ritiro
di …», con località, stagione, centro sportivo, nome del mister e sponsor). **Solo testo**, l'immagine non viene salvata. Nessun numero cambia.

### File toccati
- `src/12-three-match-view.jsx`: `kitCG489` (blocco KIT061 spostato), `_fig412` che chiama `corpoFigurina489`.
- `src/16-scene-3d-cerimonie.jsx`: `corpoFigurina489`, `_g489`, `RitiroStage481` riscritto per l'idea «campo». Il ramo «tiri» è invariato,
  tranne gli alberi in comune. Poi `aspettoFigurina225`/`figurina240` col `tipo`, `RESA240` del ritiro e `brizzolati` in `_CAP225`
  (solo per i volti dello staff: il corpo non ha una testa grigia e resta castano).
- `src/18-career-app.jsx`: il racconto (tela fissa, foto accesa, nomi, modo) e la cartolina in `doRitiro2`.
- `CARRIER-MANAGER-AV.html`: ricomposto (`node tools/check-src.mjs`: identico ai frammenti).
- `tests/visual/ritiro-489.mjs` (guardiano), `tests/visual/misura-489.mjs` (sonda), `package.json` (script `ritiro-489`),
  `ci-runner.mjs` (guardiano nelle righe MAPPA di src/16 e di src/01|11|17|18).
- `tests/visual/home-opening-test.mjs`: vedi §4.

---

## 2. Coerenza con le figurine (misurata)

Guardiano `ritiro-489`, braccio verde, giorno, telefono. Viso della figurina campionato sull'immagine (riquadro x 40-60% · y 36-50%, come
pelle-240) contro il viso 3D reso dal testimone `misuraPelle240`. Distanza CIE76, soglia 12 (quella del giro 225/240):

| corpo | figurina (capelli) | testa 3D | viso figurina | viso 3D | dE |
|---|---|---|---|---|---|
| Christian Silvestri | neri | black | 228,171,140 | 227,180,159 | 7,9 |
| Simone Rossi | castani | brown | 158,94,59 | 165,101,67 | 2,9 |
| Toni Romano | castani | brown | 205,137,102 | 204,140,108 | 2,9 |
| Enrico Mantovani | neri | black | 204,138,106 | 204,144,113 | 3,5 |
| Sergio Taddei | rossi | auburn | 229,169,146 | 218,166,144 | 3,9 |
| Cosimo Bianco | neri | black | 203,126,85 | 205,135,93 | 4,4 |
| Diego De Luca | neri | black | 224,155,114 | 202,135,102 | 8,3 |
| Eros Molinari | biondi | blond | 229,168,147 | 215,161,140 | 4,2 |
| Edoardo Antonelli | castani | brown | 237,176,143 | 222,167,142 | 6,2 |
| Ettore Mancini | castani | brown | 224,158,121 | 213,152,120 | 4,4 |
| Marco Ferrante (eroe) | neri | black | 207,148,115 | 205,148,119 | 2,5 |
| Aldo Benvenuti (mister) | castani | brown | 225,157,121 | 220,160,130 | 5,3 |

Capelli giusti 12 su 12, visi entro soglia 12 su 12 (massimo 8,3). Nel **rosso**, con l'aspetto della bozza, i capelli sbagliati sono 8 e i visi vanno da 7,5 a 38,3.

**Maglie**: sulla texture della maglia di ogni corpo di movimento ci sono il motivo atteso (`stripes`, club di prova a strisce) e i due colori
del club, al 62% e al 34% dei pixel letti. Nel rosso nessuna maglia ha la texture.

---

## 3. Peso sul telefono

**Non posso confermarlo su un telefono vero**: non l'ho provato su un dispositivo, e i fotogrammi al secondo in headless non dicono niente.
Ecco cosa ho misurato (`renderer.info` sulla scheda della foto, headless, 390×844):
- 142 chiamate di disegno, 168.408 triangoli, 42 geometrie, 109 texture, 14 programmi;
- 12 corpi CGTrader, tutti dallo stesso file lod1 della serata di presentazione (7,3 MB, già in cache se la serata è passata). La serata ha 9 corpi più lo stadio e la folla;
- una sola tela WebGL per tutto il racconto (misurato), rapporto di pixel limitato a 1,6, nessuna ombra calcolata (le ombre sono dischi);
- heap JS della pagina intera: 94-142 MB. È tutto il gioco, non la sola scena, quindi non è un numero del ritiro.

Il confronto diretto con la serata (stessa misura) **non l'ho fatto**.

---

## 4. Guardiano e catena

**`npm run ritiro-489`** (`tests/visual/ritiro-489.mjs`): verde e rosso nello stesso comando, ~110 s.
- **A** pelle e capelli di ogni corpo = figurina: almeno 12 corpi, capelli giusti, viso entro 12 su ogni corpo (la scena è ferma);
- **B** motivo della maglia: texture presente, motivo = `kitPatternFor(club)`, entrambi i colori sopra il 15% dei pixel;
- **C** cartolina mostrata dopo «Scatta» e presente nel diario, senza immagini;
- **D** il racconto si salta senza errori: racconto intero, «Vai al finale» e «Salta il racconto» chiudono il ritiro (`campDone`), zero errori di pagina;
- **E** effetti invariati: forma, morale, fatica, fiducia e chimica sono identici fra il verde (col 3D e la foto scattata) e il rosso (giro 481),
  nei tre percorsi. Misurato: racconto [78,70,17,84,65] · finale [78,70,17,84,65] · salta [76,70,13,82,65] in **tutti e due** i bracci;
- **rosso** `__CPM_NO_G489` + `__CPM_RITIRO481`: il guardiano deve vedere il difetto su A, B e C. Lo vede (vedi §2).

**Catena di chiusura**: `node ci-runner.mjs giro ritiro-489 home-opening` (+ 17 sentinelle), 29/11, sul ramo di questo giro.
Risultato: **18 verdi su 19**. Verdi: ritiro-489, mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico,
griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97.
**Rosso: `home-opening`**, lo stesso del giro 481 («Vivi la Settimana non apre il wizard»).
- **Causa misurata** in questo giro, mentre la sonda cadeva nello stesso tranello: il guardiano clicca l'**ultimo** elemento che contiene
  «Vivi la Settimana|Avvia Stagione», cioè il tasto «Simula — prima vivi la settimana», che sta sotto la CTA e non apre il wizard.
- **Correzione**: solo il guardiano (`home-opening-test.mjs`), che ora esclude quel tasto. Nessuna soglia cambiata, nessun codice di gioco toccato.
- **Rilanciato da solo dopo la correzione: verde**, compresa la prova del rosso (riaccendendo le card se ne vedono 4 su 4).
- **Dichiarato**: la catena intera **non** l'ho rifatta dopo la correzione del guardiano. Il gioco non è cambiato fra la catena e il rilancio.
- La catena riscrive `docs/governo/STABILITA.json` e le foto di `docs/collaudo-grafico`: li ho riportati com'erano, perché questo giro non tocca `docs/governo`.

---

## 5. Le foto (guardate una per una)

Telefono 390×844 @2 e PC 1280×800, corpi accesi, club di prova a strisce.

| | giorno | sera |
|---|---|---|
| campo vivo (prima scheda), telefono | `489-vivo-day-telefono.png` | `489-vivo-dusk-telefono.png` |
| campo vivo, PC | `489-vivo-day-pc.png` | `489-vivo-dusk-pc.png` |
| foto di squadra, telefono | `489-foto-day-telefono.png` | `489-foto-dusk-telefono.png` |
| foto di squadra, PC | `489-foto-day-pc.png` | `489-foto-dusk-pc.png` |
| cartolina, telefono | `489-cartolina-day-telefono.png` | `489-cartolina-dusk-telefono.png` |
| cartolina, PC | `489-cartolina-day-pc.png` | `489-cartolina-dusk-pc.png` |
| confronto figurina ↔ viso 3D | `489-confronto-figurine-day.png` | `489-confronto-figurine-dusk.png` |

![foto giorno](../collaudo-po/489-foto-day-telefono.png)
![vivo sera](../collaudo-po/489-vivo-dusk-telefono.png)
![cartolina sera PC](../collaudo-po/489-cartolina-dusk-pc.png)
![confronto](../collaudo-po/489-confronto-figurine-day.png)

**Il mio giudizio.**
- **Foto di squadra**: è cresciuta da bozza a scena vera. Maglie a strisce come in partita, carnagioni diverse da un giocatore all'altro,
  mister dentro il quadro, primo piano pieno. Di sera la luce calda dà la foto più bella delle due.
- La posa da seduti (mani sulle ginocchia, presa dalla clip `sit-to-stand` ferma all'inizio) è credibile ma un po' rigida.
- Al PC il gruppo occupa il centro e ai lati resta prato e telone: va bene, ma l'inquadratura è pensata per il telefono.
- **Campo vivo**: al telefono riempie bene la metà che era vuota. A volte i corridori in primo piano sono grandi e tagliati: la camera segue il gruppo da vicino.
- **Confronto con la figurina**: pelle e capelli seguono la figurina (vedi §2). Le differenze sono quelle del corpo, che sono le stesse in
  partita e nelle cerimonie: il volto è uguale per tutti, non c'è la barba, non c'è il calvo.
- Nel confronto alcuni primi piani dei seduti sono presi dal basso: è la geometria del testimone, che inquadra lungo il collo, non la scena.

---

## 6. Ramo e ultimo commit

- Ramo: `sviluppo/giro489-ritiro-3d`.
- Ultimo commit prima di questo rapporto: `93be24a` (correzione di home-opening). Il commit del rapporto è quello che segue.

---

## 7. Residui

1. **Barba e calvizie**: il corpo CGTrader non ha barba né testa calva. Una figurina con la barba o calva si vede coi capelli della sua
   classe. Vale per tutte le scene, non solo per il ritiro.
2. **Mister brizzolato**: le figurine dello staff hanno la classe «brizzolati». Il corpo non ha una testa grigia, quindi resta castano. Il mister non ha cm/kg nella figurina: statura 1,8 e corporatura dal seme del suo nome.
3. **Scivolamento dei piedi** dei corridori (clip `jog` a velocità 2,4 m/s): **non misurato**.
4. **Telefono vero**: fotogrammi al secondo e memoria non misurati su un dispositivo (vedi §3). Anche l'impostazione «riduci movimento» non è gestita
   (la camera del campo vivo gira sempre).
5. **Effetti**: ho applicato l'opzione consigliata (solo la cartolina, nessun numero). **Da confermare col PO.**
6. **Seduta di tiri**: resta la bozza del giro 481, spenta. Il rapporto 481 ne elenca i difetti; è il prossimo giro.
7. **Catena**: dopo la correzione di `home-opening` ho rilanciato da solo quel guardiano, non la catena intera (vedi §4).
8. **Stesso tranello in altre sonde**: chi cerca la CTA con «Vivi la Settimana» rischia di prendere il tasto «Simula». Altre sonde con lo stesso
   filtro non le ho cercate.
9. Il ramo «foto» della vecchia bozza (`idea==="foto"`) è rimasto nel codice ma non è più raggiungibile dal racconto: si può togliere al giro della seduta di tiri.
