# Giro 499 — la folla in corpi 3D (PO-716)

**Richiesta PO:** «le sagome dei tifosi è possibile averle più in 3D?» · **scelta PO 29/11:** tutta la folla in corpi 3D semplici,
prima la misura degli fps, ritirata alle sagome se scatta.

## Cosa è cambiato

- **`_folla499Geo` (src/11):** un corpo low-poly condiviso, generato dal codice (nessun asset): gambe, busto, testa a tre anelli
  esagonali (volto in pelle davanti, calotta e nuca nel colore dei capelli o del cappello), due braccia a due segmenti (braccio
  in maglia, avambraccio in pelle). Sciarpa, bandiera e ombrello sono una **seconda geometria** che disegna solo chi li porta.
  Corpo: **~70 triangoli**; media per tifoso con gli accessori **77,7**.
- **`buildFolla129` (src/11):** stessi posti, stessi attributi d'istanza (variante, fase, casa/ospiti, colori maglia/pelle/capelli/
  accessorio) e **stesse tre uniform** delle sagome (`uT`, `uEx`, `uGs`): il tifo (gol nostro/loro, ola, applauso, chi si alza e
  chi si siede, VIP fermi) è la stessa logica del giro 129, e le quattro pose dell'atlante diventano angoli delle braccia nel
  vertex shader. Nessuna texture: colore per vertice (regione) × per istanza. Firma di determinismo identica alle sagome.
- **A spicchi:** la folla 3D è divisa in **24 spicchi** d'angolo attorno al centro del campo, ognuno con la sua sfera, così three
  scarta quelli fuori dal quadro. Motivo misurato prima di scriverlo (`out/g499/vista.mjs`, 7 scene): in un highlight il quadro
  contiene il **3-8% dei tifosi sul telefono e il 13-27% sul PC**. Le mesh dei corpi si chiamano ancora `folla129` (una istanza
  per tifoso: i guardiani contano la folla sommandole); gli accessori `folla499-acc`; il gruppo `folla499`.
- **La scelta (`formaFolla499`, src/11), in quest'ordine:** rosso `__CPM_NO_G499` → sagome · banco `__CPM_FOLLA499` ·
  indirizzo **`?folla=3d|sagome|auto`** (si ricorda in `localStorage 'cpm-folla-forma'`; `auto` cancella anche il declassamento) ·
  automatica = **3D**, salvo che una partita l'abbia già declassata (`'cpm-folla-decl'='1'`). La densità resta su `'cpm-folla'`
  (`vera`/`oggi`, giro 129), indipendente.
- **Declassamento automatico (src/12):** si contano solo i fotogrammi 3D **disegnati** (la sospensione 7.917 del campo 2D esce prima;
  un buco oltre 0,6 s è una pausa). Finestre di 5 s: la prima si butta (compilazione degli shader), poi **due finestre di fila sotto
  22 fps** (`FPS_DECL499`) → le sagome prendono il posto dei corpi sugli stessi posti con le stesse uniform e la stessa tinta, la
  mesh 3D si smonta (geometrie e materiale), la scelta si ricorda. Armato solo con la forma automatica: `?folla=3d` scelto a mano
  non si declassa mai. Spento sul banco salvo `__CPM_FOLLA499_SOGLIA`; rosso `__CPM_NO_G499B` = non scatta. Zero allocazioni per
  fotogramma (un oggetto per partita su `sr.current`). Testimone `__CPM_FOLLA499_D`.
- **Contatore fps per il telefono vero:** `?fps=1` (`?fps=0` lo spegne) accende il riquadrino fps negli highlight, con la forma della
  folla accanto («23 fps · folla 3d»). In pubblico si vede **solo con gli strumenti del PO sbloccati** (7 tocchi su «Versione» in
  Opzioni, giro 471): il giocatore non lo vede mai (PO-249).
- **Serata (src/16):** anche lei a spicchi; la prova di disegno del giro 225 spegne e riaccende tutti gli spicchi, e la tinta
  `K_FOLLA225` si applica al materiale unico dei corpi (`res.mat`).
- **Guardiano `serata-314`:** conta i tifosi sommando tutte le mesh `folla129` (prima ne prendeva una: con gli spicchi avrebbe
  contato un ventiquattresimo). Stessa misura, stesse soglie.

## Numeri di costo (sonda `tests/visual/misura-499.mjs`, dati in `docs/sviluppo/giro499-misura.json`)

⚠️ **Headless = disegno software (SwiftShader, sulla CPU, senza scheda grafica).** I numeri ASSOLUTI non dicono nulla del telefono;
vale solo il confronto fra i due bracci, misurati sulla stessa macchina, GLB acceso, stadio moderno_it 50k all'85%, tifo acceso,
scena gi13. Il costo della **sola folla** è misurato dentro la stessa pagina accendendo e spegnendo la folla a turno
(acceso/spento/acceso/spento, 5 s l'uno): `costo = 1000/fps(accesa) − 1000/fps(spenta)`.

| | tifosi | triangoli folla (intera) | triangoli scena disegnati | draw call | memoria GPU folla | fps accesa / spenta | **costo folla per fotogramma** |
|---|---|---|---|---|---|---|---|
| partita telefono · sagome | 19.067 | 38.134 | 81.262 | 210 | 13,4 MB (atlante 2048×512 ×2) | 9,54 / 16,54 | **44,3 ms** |
| partita telefono · 3D | 19.067 | 1.481.478 | 301.574 | 217 | 2,8 MB (niente atlante) | 8,39 / 16,37 | **58,1 ms (×1,31)** |
| partita PC · sagome | 19.067 | 38.134 | 126.091 | 371 | 13,4 MB | 3,69 / 5,20 | **78,7 ms** |
| partita PC · 3D | 19.067 | 1.481.478 | 655.613 | 286 | 2,8 MB | 3,00 / 5,29 | **145,0 ms (×1,84)** |
| serata telefono · sagome | 7.946 | 15.892 | — | — | 11,8 MB | 13,36 / 16,87 | **15,6 ms** |
| serata telefono · 3D | 7.946 | 609.804 | — | — | 1,2 MB | 9,92 / 17,11 | **42,4 ms (×2,7)** |

- Tempo di costruzione della folla: 50-80 ms in entrambi i bracci (3D: niente atlante da disegnare).
- Le draw call variano fra le pagine per cose che non sono la folla (stesso braccio ha dato 270 e 371 in due corse): la folla 3D
  aggiunge al più 24 spicchi + gli accessori, contro 1 delle sagome.
- **Storia della misura** (perché gli spicchi): la prima versione, una mesh sola da 76 triangoli, costava sul telefono **267 ms** per
  fotogramma contro 50 delle sagome (×5,3); con gli spicchi è scesa a ×1,3. La serata a mesh sola costava ×7 (132 ms), a spicchi ×2,7.

## Scelta del default: corpi 3D (automatica), con il declassamento

Sul telefono, che è dove il PO gioca, la folla 3D a spicchi costa **1,3 volte** le sagome nel confronto headless (fotogramma intero
119 ms contro 105, −12% di fps); in cambio niente atlante (−10,6 MB di texture) e niente `alphaTest` (sulle schede grafiche dei
telefoni lo scarto di frammenti delle sagome costa, i triangoli opachi no — questo **non** è misurabile qui). È la scelta del PO
(«tutta la folla 3D») con la rete sotto: se sul telefono gli fps dei fotogrammi 3D restano sotto 22 per 10 s, la folla torna sagome
da sola e ci resta. Sul PC il costo relativo è più alto (×1,8) perché il quadro è più largo e vede più spicchi.

## Guardiano permanente `npm run folla-499` (riga della MAPPA `src/12-|src/13-`, con stadi e coreografie)

Verde: V1 la folla nasce 3D (24 spicchi, ≥40 triangoli per tifoso, nessun atlante) · V2 gli spicchi fuori dal quadro non si disegnano
(triangoli della scena 17,4% di quelli della folla nella corsa di prova) · V3 stessi tifosi delle sagome (19.067, stessa firma) · V4 con una soglia di
prova impossibile il declassamento scatta (forma sagome, nessuna istanza 3D in scena, 19.067 sagome) · `?folla=sagome` si ricorda ·
`?folla=3d` forzato non si declassa dopo 30 s. Rosso A `__CPM_NO_G499` → V1 fallisce; rosso B `__CPM_NO_G499B` → V4 fallisce.

## Catena

`node ci-runner.mjs giro folla-499 coreografie-244 coreografie-252 serata-314 tunnel-245 tunnel-285 stadi-064 stadi-071
render-3d-023 fps-249 brusio-238 cori-291 partita-vera presentazione-225` + 17 sentinelle: **28/28 verdi** (build 7.999.221, GAME_VERSION
non toccata). Coerenza con l'esistente: colori casa/ospiti dagli stessi attributi (serata senza ospiti, giro 314: verde); coreografie
244/252 verdi (striscioni e bandiere non sono la folla, restano); reazioni a gol/palo/parata = stesse uniform; notte/giorno = stesso
materiale Lambert sotto le stesse luci; tunnel 245/285 verdi (la folla sta sugli spalti, nulla di nuovo a bordo campo).

## Foto (`docs/collaudo-po/499-*`, GLB acceso)

`499-<sagome|3d>-<gioco|larga|tribuna|tribuna-gol>-<412x915|1366x768>-<day|night>.jpg` e `499-<sagome|3d>-serata-<vista>-night.jpg`.

**Cosa ho visto, onestamente:**
- Nel primo piano delle tribune i corpi hanno volume (spalle, testa tonda, ombra da un lato) e al gol le braccia si alzano davvero.
  Nell'inquadratura larga e in quella di gioco la differenza con le sagome è **piccola**: a quella distanza un tifoso è pochi pixel.
- **Volti senza tratti**: niente occhi, bocca, barba, occhiali, capelli lunghi — l'atlante delle sagome li aveva disegnati. Da vicino
  le teste sono ovali lisci.
- **Le braccia a riposo si fondono col busto** (stesso colore di maglia): si leggono solo quando si alzano.
- La prima stesura aveva la testa a bipiramide e si leggeva come una **punta scura**: rifatta dopo la foto (tre anelli esagonali).
- La folla 3D ha un aspetto un po' più uniforme e «a blocchi» delle sagome; i colori restano quelli del giro 129.

## Cosa NON è verificato

- **Il telefono vero.** Nessuna misura su una scheda grafica reale: gli fps headless sono disegno software. Il PO può misurarlo così:
  sbloccare gli strumenti (7 tocchi su «Versione» in Opzioni), aprire il gioco con **`?fps=1`**, giocare un highlight e leggere
  «N fps · folla 3d»; poi **`?folla=sagome`** e confrontare; **`?folla=auto`** torna all'automatico. Se il gioco si era già
  declassato, il riquadrino dice «folla sagome».
- La soglia di 22 fps è dichiarata, non tarata sul telefono: un telefono che sta sotto 22 per altre ragioni (corpi CH38, meteo)
  declassa la folla anche se la folla non è la causa.
- Un telefono sotto ~1,7 fps non declassa (fotogrammi oltre 0,6 s contati come pause).
- Il declassamento c'è solo in partita: la serata e le cerimonie usano la scelta memorizzata ma non misurano gli fps da sole.
