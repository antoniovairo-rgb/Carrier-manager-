# Rapporto giro 457 — il mister (PO-648)

**Voce del PO.** «Il mister è davvero brutto, è possibile migliorarlo graficamente, è vestito da vecchio» e (26/11) «Il mister quando
compare nelle scene 3D sembra uno zombie, poi meglio vestito in tuta o vestito con giacca e cravatta!».

**Base:** main 7.999.220 · **ramo:** `sviluppo/giro457-mister` · GAME_VERSION e `docs/governo` non toccati.

## 1. Dove compare il mister in 3D (censimento)

| Scena | Corpo prima | Dove nel codice |
|---|---|---|
| Panchina in partita (mister e vice, casa e ospiti) | corpo del calciatore (pacchetto CGTrader, LOD leggero) con l'«abito scuro» a tinta unita del 7.904 (`_suit`: maglietta e calzoncini grigio-blu) e clip `idle` | `src/12` `_replaceBenchWithCgtrader293` |
| Premiazione / feste in campo (tutte le cerimonie: league, cup, int, promo, bigwin, fine partita leggera) | `actor-presenter.glb` (Rocketbox) **posato a ossa, senza clip** | `src/12` blocco «il MISTER: costruito pigro alla prima cerimonia» |

Le scene di `src/16` che usano `actor-presenter.glb` sono il presentatore del Gala e il giornalista dell'intervista, **non il mister**:
non toccate.

## 2. Misura (No Blind Fix)

Sonda `tests/visual/misura-457.mjs` (corpi accesi, ora congelata `__CPM_TOD` day/night, primo piano sul mister) + testimone di prova
`__CPM_MISTER457` in `src/12` (solo `?cpmtest=1`): testa a schermo, **sguardo** (pitch della testa rispetto alla sua posa di
riferimento), materiali, triangoli, clip e se avanza. Per le braccia e la camminata: `mister-77` e `cerimonie-192` (già esistenti).

| Misura | Panchina prima | Premiazione prima |
|---|---|---|
| Clip | `idle` del calciatore (avanza) | **nessuna** (`clip: null`): statua posata a ossa |
| Sguardo sotto l'orizzonte | **23-34°** (il calciatore di riferimento: 12-29°: è la clip `idle` del giocatore, che guarda a terra) | 0° fisso, testa immobile |
| Braccia | dalla clip | tese a 167-168° lungo i fianchi in ogni beat; nel beat «coach» posa «abbraccio» = **braccia orizzontali in avanti** mentre cammina |
| Abito | maglietta + calzoncini grigio-blu, ginocchia scoperte | maglione beige a V, pantaloni, scarpe marroni |
| Pelle | trama grezza | trama Rocketbox |
| Triangoli | 4.190 | 7.312 |

**Causa dell'effetto «zombie»** (da foto e numeri): (a) in premiazione un corpo che si sposta con il busto rigido, testa ferma e braccia
tese, senza nessuna animazione vera; (b) in panchina la testa china della clip del calciatore (sguardo a terra fino a 34°); (c) il viso
senza la tinta della pelle che i corpi con un nome ricevono dalla figurina (giro 240). ⚠️ La misura a pixel del viso della sonda è
**non affidabile** (il cerchio di campionamento cade in parte sul prato): il pallore lo dichiaro dalle foto, non da un numero.

## 3. Correzione alla fonte

1. **Un solo corpo per il mister**, quello animato della panchina: in premiazione il mister è ora il corpo del pacchetto dei giocatori
   con le clip vere `idle` e `walk` (non più l'attore posato a ossa). Camminata: tempo della clip tarato sulla velocità nominale del
   passo (1,45 u/s) e **piede d'appoggio agganciato** (il corpo avanza di quanto la clip fa arretrare il piede più basso: la clip
   `walk` ha uno slittamento proprio di 0,10 a passo costante). Le pose a mano restano solo per abbraccio (vicino all'eroe) e applauso,
   costruite nel riferimento delle **spalle** (la clip ruota il busto fino a 15° rispetto al gruppo).
2. **Sguardo al campo**: dopo la clip, collo (40%) e testa (60%) riportano lo sguardo a 4° sotto l'orizzonte, solo per mister e vice
   (`alzaTesta457`, a retroazione: nessun accumulo).
3. **Tuta del club** (`vestiTuta457`): giacca nel colore del club **scurito del 40%** (con la maglia identica a quella dei giocatori il
   mister sembrava uno di loro), **maniche lunghe** e **pantaloni lunghi** scuri, scarpe bianche della trama originale. Le trame
   CGTrader non si toccano: come i calzettoni del giro 61 si ricolora a runtime una **copia su tela** (file e originali intatti).
   Nessun marchio, nessun asset nuovo.
4. **Pelle e capelli dalla figurina** (stessa via del giro 240), con un seme fisso per persona: **lo stesso mister** in panchina di casa
   e in premiazione.
5. In premiazione `actor-presenter.glb` non viene più precaricato (resta la ritirata pigra se il pacchetto non è pronto).

Rosso unico: `window.__CPM_NO_G457` (comportamento di prima: attore senza clip, abito grigio, sguardo a terra).

## 4. Dopo (numeri)

| Misura | Panchina | Premiazione |
|---|---|---|
| Clip | `idle` (avanza) | `idle` / `walk` (avanza) |
| Sguardo | **3-7°** | **4°** |
| Camminata (`cerimonie-192` A) | — | velocità 1,47 u/s · slittamento **0,049** (soglia 0,08) · verso 0,3° |
| Braccia (`mister-77`, league/cup/int) | — | 0 fuori dai limiti; applauso al petto, mani a 12 cm nel punto più vicino |

## 5. Peso sul telefono (misurato sul banco)

| Voce | Prima | Dopo |
|---|---|---|
| Download in partita | `actor-presenter.glb` **3,47 MB** precaricato | **0** (non più scaricato; resta solo come ritirata) |
| Triangoli mister premiazione | 7.312 | **12.244** (+4.932: corpo LOD alto del pacchetto già in memoria per i giocatori) |
| Triangoli mister/vice panchina | 4.190 | 4.190 (invariati) |
| Trame nuove | — | **6** tele 512×512 (gambe + braccia: panchina casa, panchina ospiti, premiazione) ≈ 6 MiB di memoria grafica (≈ 8 con le mipmap) |

NON VERIFICATO sul telefono vero: Chromium headless con grafica software non è l'Android del PO.

## 6. Foto (guardate prima della consegna)

- `docs/collaudo-po/457-panchina-giorno.png`, `457-panchina-notte.png` — PRIMA | DOPO in panchina
- `docs/collaudo-po/457-premiazione-giorno.png`, `457-premiazione-notte.png` — PRIMA | DOPO in premiazione, mister fermo
- `docs/collaudo-po/457-premiazione-gesti.png` — PRIMA | DOPO mentre cammina e durante la festa (applauso)
- `docs/collaudo-po/457-pannello-tuta-giacca.png` — **A tuta (applicata)** contro **B giacca e cravatta (bozza)**

Il mio giudizio sulle foto: l'effetto «zombie» non c'è più (testa alta, pelle viva, cammina con le gambe, applaude all'altezza del
petto). **Limite visibile**: la tuta è costruita sul corpo del calciatore, quindi i calzoncini restano una sagoma sopra i pantaloni
lunghi (scuro su scuro: si legge come «calzoncini sopra la calzamaglia» da vicino). La bozza «giacca e cravatta» ha camicia e cravatta
come geometria nostra sul petto, ma la sagoma resta quella di una maglietta: è una bozza per scegliere, non un abito finito.

## 7. Guardiano

`npm run mister-457` (`tests/visual/mister-457.mjs`, ~5 min, di notte, corpi accesi): fa girare la sonda nei due bracci.
**Verde**: panchina — mister e vice in tuta, sguardo ≤ 10°, clip che avanza; premiazione — corpo animato (clip che avanza), in tuta,
sguardo ≤ 10°, triangoli ≤ 20.000; 0 errori. **Rosso** `__CPM_NO_G457`: deve vedere premiazione senza clip, panchina senza tuta e
sguardo > 15°. «Non giudicato» = rosso. Esito misurato: verde (sguardo 3,7° / 4,5° / 4°, tri 12.244) e rosso visto (sguardo 23,2°,
nessuna clip, nessuna tuta). Riga MAPPA: la prima di `src/12-|src/13-`.

**Strumento corretto (`mister-77`)**: il riquadro del busto ora segue la linea delle spalle (prima: bacino→punte dei piedi). Col corpo
animato la clip `idle` appoggia i piedi asimmetrici (20-50° dal busto, misurato) e il riquadro ruotato contava «dentro il busto»
avambracci che stanno davanti al petto. Soglie invariate; `CPM_AVANTI77=piedi` torna al metodo di prima; il mister di prima
(`CPM_NO_G457=1`) resta verde anche col metodo nuovo.

## 8. Catena del giro

`node ci-runner.mjs giro mister-457 pelle-240 panchina-293 cerimonie cerimonie-192 mister-77` (+ 17 sentinelle), sul commit
307f446: **22/23 verdi**. Verdi fra gli altri: mister-457 (88 s), pelle-240, cerimonie, cerimonie-192, mister-77, partita-vera,
career-critical, test:logic, save-compat, replay, web-237, tunnel-285, griglia-mobile, design-system, tema-unico, gk-dive-sync.

**Unico rosso: `panchina-293`**, braccio verde «piedi dal suolo 0,157 > 0,15» (e 0,165 al primo tentativo). **Preesistente, non del
giro 457**: rigiocato sulla base 7.999.220 (cartella a parte, stesso banco) il braccio verde è rosso allo stesso modo (**0,168 > 0,15**);
e col mister di prima (`__CPM_NO_G457`) le punte dei piedi in piedi arrivano a 0,154. Sono le punte della clip `idle` del calciatore
che si sollevano (misura sulle ossa `ball_*`); il guardiano è già fra i `ROSSI-DICHIARATI` per gli fps. Non ho abbassato la soglia e
non l'ho dichiarato io (`docs/governo` non si tocca): **da decidere dal PO** se aggiungere il motivo «piedi» alla dichiarazione o
aprire un giro sul piede della clip `idle` in panchina (tema vicino al giro 455 «piedi dei corpi fermi»: non toccato qui).

I file riscritti dai guardiani durante la catena (foto di `docs/collaudo-grafico/g0`, `docs/governo/STABILITA.json`) sono stati
ripristinati e non sono nel commit.

## 9. Dubbi per il PO (la prima opzione è quella applicata)

**Abito del mister**
1. **Tuta del club, giacca nel colore del club scurito, pantaloni lunghi scuri** — *applicata*. Pro: moderna, si vede il club, zero
   download, nessun marchio. Contro: sagoma dei calzoncini sopra i pantaloni (il corpo è quello del calciatore).
2. **Giacca e cravatta** (pannello, bozza B): giacca e pantaloni antracite, camicia bianca e cravatta nel colore del club. Da finire
   (oggi la sagoma resta una maglietta).
3. **Tuta con un corpo dedicato «allenatore»** (pantaloni lunghi veri, giacca con zip): serve un asset nuovo con licenza verificata
   (CC0 o acquistato), da registrare nei crediti; ~2-4 MB in più da scaricare.
4. **Tuta come oggi ma con giacca nel colore pieno del club** (come le maglie): più riconoscibile, ma il mister si confonde coi giocatori.

**Pallore e viso**
1. **Pelle e capelli dalla figurina con un seme fisso per club** — *applicato*.
2. Pelle e capelli dalla figurina **del mister vero** (nome dell'allenatore della carriera): serve passare il nome al motore 3D.
3. Lasciare la trama grezza (come prima): sconsigliato, è parte dell'effetto «zombie».

**Peso**
1. **Tele della tuta a 512×512** (~6-8 MiB di memoria grafica) — *applicato*.
2. Tele a 256×256: ~1,5-2 MiB, appena più sfocate da vicino.
3. Tuta solo in tinta unita senza tele (niente maniche/pantaloni lunghi): 0 MiB, ma torna la maglietta a maniche corte.
