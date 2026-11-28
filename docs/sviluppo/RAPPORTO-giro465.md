# Rapporto giro 465 — il mister dalla SUA figurina (PO-699)

**Voce del PO (28/11).** «Anche il mister ha la sua figurina!» e poi «e di conseguenza barba, capelli ecc. diversi». Dalla verifica
della madre sulle foto del 457: (a) il mister in 3D è identico a un giocatore giovane; (b) la «tuta» è una maglietta con i calzoncini
sopra una calzamaglia nera e le scarpe bianche da calcio; (c) la bozza «giacca e cravatta» non è presentabile.

**Base:** `sviluppo/giro457-mister` (+ unione del ramo del **giro 454**, vedi §1) · **ramo:** `sviluppo/giro465-mister-figurina` ·
GAME_VERSION e `docs/governo` non toccati. Temi dei giri 458 (maxischermo), 461 (capelli degli stempiati), 462 (rigori) e 464 (nomi dei club)
non toccati.

## 1. Una decisione di base: unito il ramo del 454

Il brief chiedeva di riusare «i meccanismi del 445/454 che trovi già nel codice». **Nella base del 457 non c'erano**: barba (432/440/454),
calotte di stempiati e lunghi (445) e attaccatura (454) vivono sui loro rami (`git merge-base --is-ancestor`: 454, 445 e 440 **fuori** dalla
base; 431 dentro). Il 454 è consegnato e in coda al treno 222, e il 461 lavora sopra di lui. Ho quindi **unito `sviluppo/giro454-somiglianza-figurina`**
(commit `105dff2`), con tre conflitti risolti a mano:

- `src/12` `_pelleFig240`: la carnagione (`fg.k`, giro 433) passa ancora a `_pelle225`, e in più la chiamata `_applica432` del 454;
- `src/16` shader della pelle: la tinta delle carnagioni scure (433, `uScura433`) e la ridipintura della testa (454, `uRip454`) **insieme**;
- `tests/visual/ci-runner.mjs`: righe MAPPA unite senza doppioni (`npm run mappa-unica` verde).

⚠️ Conseguenza per il treno: il vagone del 465 **porta con sé il 454**. Se il 454 sale prima, l'unione non ha conflitti nuovi (gli stessi
commit). Se il PO non vuole il 454 sul treno, il 465 non può salire da solo (vedi dubbio 4).

## 2. Misura (No Blind Fix)

Sonda nuova `tests/visual/misura-465.mjs` (corpi accesi, ora congelata `__CPM_TOD`, chiave del mister forzata dal banco con
`__CPM_MISTER465 = {casa, ospiti}`): per ogni pagina i **quattro** dello staff in panchina (mister e vice, casa e ospiti) con primo piano
frontale, e il mister di premiazione (largo, viso, sequenza della camminata). Testimoni: `__CPM_MISTER457` esteso (`fig465`, `g432`) e
`__CPM_MISTER465G` (statura misurata sui vertici visibili, direzione del corpo, stato dei calzoncini).

**Causa misurata del «sembra un giocatore giovane»:** il corpo 3D del 457 prendeva `aspettoFigurina225('mister457H')`, cioè la figurina di
un **giocatore** (pool `giocatore`, 18-23 anni) con una chiave **fissa**: lo stesso ventenne per ogni club. La figurina del mister
(`Figurina tipo="mister"`, chiave = nome dell'allenatore, `NpcFaceCoach`) pesca invece fra i **19** volti di uomini di **52-58 anni**
(`voltoId23`, `_STAFF_M23`). Il manifest dei ritratti aveva per lo staff solo pelle e classe dei capelli: niente colore misurato dei
capelli (`hc`), niente colore della barba (`bn/bp`), niente attaccatura (`ha`). Statura e peso la figurina del mister **non li stampa**
(solo `giocatore`/`avversario` hanno cm/kg).

### Soglie dichiarate PRIMA (le stesse del guardiano)

| Grandezza | Soglia |
|---|---|
| Volto | figurina del **mister** su tutti e cinque (4 in panchina + premiazione), età del volto ≥ 52; quattro volti diversi in panchina; in premiazione lo stesso volto del mister di casa |
| Capelli (taglio) | taglio applicato = taglio della figurina (tabella `assets/aspetto/aspetto-432.json`), 100% |
| Barba | barba applicata = barba della figurina (stessa tabella; «rasato» = nessuna), 100% |
| Statura | proporzionale alla statura assegnata: rapporto altezza misurata / cm fra i corpi, max/min ≤ 1,02 |
| Abito | calzoncini non più sopra i pantaloni (contatore `calzoncini465` ≥ 1), scarpe scure |
| Pelle | `pelle-240` verde (la via del 240 è la stessa del 457) |

### Misure — 12 mister diversi (6 club), notte; la prima coppia anche di giorno

| Club (chiave) | Chi | Figurina | Età | Capelli → applicato | Barba → applicata | Viso | cm | alto misurato | alto/cm |
|---|---|---|---|---|---|---|---|---|---|
| Renato Ferrandi | mister | 259 | 53 | castani corti lisci → corto | baffi sottili → baffi | largo | 182 | 1,930 | 1,0604 |
| Renato Ferrandi | vice | 773 | 55 | **brizzolati** stempiati e corti → stempiato | barba piena → piena | quadrato | 184 | 1,951 | 1,0603 |
| Club Ospite Uno | mister | 559 | 52 | castani ricci corti → ricci | barba piena → piena | quadrato | 175 | 1,868 | 1,0674 |
| Club Ospite Uno | vice | 573 | 52 | neri ricci corti → ricci | barba piena → piena | ovale | 177 | 1,883 | 1,0638 |
| Bruno Castellani | mister | 587 | 53 | neri corti lisci → corto | rasato → nessuna | allungato | 186 | 1,977 | 1,0629 |
| Bruno Castellani | vice | 859 | 53 | castani stempiati e corti → stempiato | pizzetto → pizzetto | triangolare | 171 | 1,810 | 1,0585 |
| Club Ospite Due | mister | 801 | 57 | castani ricci medi → ricci-medi | baffi sottili → baffi | quadrato | 171 | 1,826 | 1,0678 |
| Club Ospite Due | vice | 991 | 57 | castani corti lisci → corto | rasato → nessuna | quadrato | 175 | 1,865 | 1,0657 |
| Marco Valdini | mister | 687 | 54 | biondi (scuri) stempiati e corti → **nessuno** (*) | rasato → nessuna | quadrato | 172 | 1,829 | 1,0634 |
| Marco Valdini | vice | 973 | 53 | castani rasati a zero → rasato | barba piena → piena | ovale | 171 | 1,813 | 1,0602 |
| Club Ospite Tre | mister | 301 | 52 | castani afro corti → afro | barba corta → corta | rotondo | 184 | 1,965 | 1,0679 |
| Club Ospite Tre | vice | 87 | 52 | biondi (scuri) rasati a zero → **nessuno** (*) | barba corta → corta | rotondo | 180 | 1,915 | 1,0639 |

Statura: alto/cm max/min = **1,012** (soglia 1,02). L'altezza misurata include capelli e la scala dei corpi (`_scalaCorpo21`), per questo
il rapporto vale ~1,06 per tutti. Giorno e notte danno gli stessi tagli, barbe e stature (sono dati, non luce).

(*) **Difetto trovato e corretto per il mister:** per «biondi scuri rasati a zero» l'indice prende la prima parola come colore e lascia
«scuri rasati a zero» come taglio, che la tabella 432 non conosce: nessun taglio applicato (2 mister su 19). `aspettoMisterFig465` toglie
«scuri/chiari» davanti al taglio. Verificato: **nessun giocatore** ha un taglio che comincia con «scuri» (Counter vuoto sull'indice),
quindi la correzione non serve ai giocatori e non tocca il tema del 461. Le due righe (*) sono misurate **prima** della correzione.

**Misura a pixel (colore dei capelli e del mento contro la figurina, CIE76): NON affidabile, non usata come soglia.** Il punto di
campionamento si proietta con la camera della regia, ma il fotogramma disegnato è corretto all'ultimo (la lezione del giro 241): lo stesso
corpo dà 10,7 di giorno e 57,9 di notte sullo stesso punto. Lo dichiaro e lascio i numeri nel JSON della sonda; le foto sono il giudizio.

## 3. Correzione alla fonte

1. **Figurina del mister** (`src/16` `aspettoMisterFig465(chiave, salto)`): legge il volto con `voltoId23('mister', …)` e restituisce gli
   stessi campi dei giocatori (`p`, `h`, `hc`, `t`, `b`, `bn/bp`, `ha`), più:
   - **statura** 168-188 cm dallo stesso seme della chiave (un uomo comune, non un atleta: i giocatori stanno fra 165 e 195);
   - **corporatura** dalla forma del viso del ritratto (campo `viso` del manifest: largo/rotondo/tondo 1,07 · quadrato 1,05 ·
     rettangolare 1,03 · ovale 1,01 · triangolare 0,98 · allungato 0,97, nel limite 0,90-1,08 di `cgCorporatura`);
   - **grigio** `#8e8a84` per «brizzolati» (`_CAP225` non ha una tinta per quella classe).
2. **Chi è chi** (`src/12` `_misterFig465`): mister di casa = **nome dell'allenatore della carriera** (prop nuova `misterNome` da `src/15`,
   la stessa chiave di `NpcFaceCoach`), vice di casa = «vice/» + quella chiave; ospiti = chiave del club avversario (un nome non ce l'ha).
   Una persona, una faccia: chi trova il volto già preso passa al successivo del gruppo (salto di `voltoId23`). Il mister di
   premiazione è lo stesso volto del mister di casa.
3. **Capelli, barba, pelle**: passano dalla strada dei giocatori (`_applyCgtraderNativeHair` → pelle 240 → `_applica432`: calotte 432/445,
   barba 440/454) con la figurina del mister in `_fig240`. **Dati dei mister calcolati con gli stessi strumenti**:
   `tools/ritratti/capelli-445.py`, `barba-440.py`, `attaccatura-454.py` col filtro esteso allo staff (`indice.json`: i 930 giocatori
   **identici byte per byte** nei campi, 70 staff con `hc`, `bn/bp`, `ha` dove misurabili, e `v` = viso).
4. **Tuta vera** (`vestiTuta457`): dei calzoncini resta solo la **fascia della vita** (sopra 0,85 m nella posa del file, tagliata nello
   shader con `discard`: la maglia CGTrader resta intatta nel file e in memoria), le gambe sono pantaloni lunghi dall'anca alla
   caviglia, le scarpe bianche da calcio diventano **scarpe scure** (copia su tela della trama, come il 457). Giacca nel colore del
   club scurito e maniche lunghe come nel 457.

   Provati e **scartati** (misurati con la sequenza della camminata in premiazione):
   - calzoncini nascosti del tutto: pantaloni lunghi, ma quando la gamba si piega **si apre un buco all'anca** (prato visibile fra giacca e coscia);
   - rientro dei calzoncini lungo la normale: le normali di questa maglia non sono coerenti, il calzoncino **si allarga** in entrambi i versi (a 3 unità diventa una gonna);
   - calzoncini spinti indietro in profondità (4 e 7 cm lungo il raggio della camera): il calzoncino è più largo della coscia, **la sagoma resta**.

Rosso unico: `window.__CPM_NO_G465` (= il mister del 457 su questa base: figurina di un giocatore con chiave fissa, calzoncini, scarpe bianche).

## 4. Foto (guardate prima della consegna)

- `docs/collaudo-po/465-panchina-notte.png`, `465-panchina-giorno.png` — per ciascuno dei quattro dello staff: **figurina | PRIMA (457) | DOPO (465)**, primo piano
- `docs/collaudo-po/465-premiazione-notte.png`, `465-premiazione-giorno.png` — figurina | PRIMA | DOPO, a figura intera e in primo piano
- strumento: `tools/foto-465.py` (dai fotogrammi di `misura-465`, tag `prima`/`dopo`)

Il mio giudizio sulle foto:
- **panchina**: ora sono quattro persone diverse e riconoscibili dalla figurina: baffi (259), **brizzolato con barba grigia** (773),
  barba piena castana (559), barba piena nera (573). Prima erano ventenni con barbe di giocatori a caso;
- **premiazione**: pantaloni lunghi senza calzoncini, scarpe scure, maniche lunghe; il mister ha i baffi e i capelli della sua figurina;
- **limite visibile, non risolto**: il VISO resta quello della maglia del calciatore (giovane, senza rughe: la maglia CGTrader non si
  tocca). Con un mister senza barba né grigio (259 ha solo baffi, 587 e 991 sono rasati con capelli scuri) **sembra ancora più giovane
  della sua figurina**. Colore dei capelli del taglio «corto»: viene dalle 4 varianti fisse della testa (`cgVarianteCapelli`), il castano
  è più rossiccio della figurina (dato dei giocatori, tema del 461: non toccato);
- la tuta resta aderente: i pantaloni sono la gamba del calciatore tinta, quindi da vicino ricordano ancora una calzamaglia scura;
  i calzoncini sopra non ci sono più.

## 5. Abito: valutato il corpo Rocketbox

`assets/actor-presenter.glb` (Microsoft Rocketbox, **licenza MIT** secondo `docs/archivio/EXTRA-FIELD-MODELS.md` e il rapporto del
giro 25; il testo esatto dell'avviso di copyright: **non posso confermarlo**, il file LICENSE non è nel repo) è un uomo adulto vestito,
ma: scheletro **«Bip01»** (84 nodi; il pacchetto dei calciatori ha `spine_03`, `neck_01`, `ball_l`…), **0 animazioni** nel file, **una sola
maglia** con testa e corpo insieme. Per le clip servirebbe un retarget da scheletro a scheletro (lavoro nuovo, nessuna clip con quella
gerarchia nel repo) e la testa non può prendere la figurina (né taglio, né barba, né pelle). Non adottato: dubbio 1, opzione 3.

## 6. Guardiano

`npm run mister-457` esteso col **braccio di somiglianza del 465** (sonda `misura-465`, notte, coppia «Renato Ferrandi | Club Ospite Uno»):
verde e rosso con le soglie del §2. «Non giudicato» = rosso. `CPM_SOLO457=1` gira solo i bracci del 457. Esito: vedi §7.

## 7. Catena del giro

`node ci-runner.mjs giro mister-457 pelle-240 panchina-293 cerimonie` (+ 17 sentinelle), sul commit `6da0f3c` (build finale): **20/21 verdi**. Verdi: **mister-457** (305 s, bracci 457 e 465, verde e rossi visti), **pelle-240**, **cerimonie**,
mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285,
home-298, web-237, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97.

Una prima corsa sul commit `b2c4635` era rossa su **mister-457**: «premiazione 20.194 triangoli > 20.000» (tetto del 457). Causa
misurata: barba e calotta della figurina costruite sulla testa del corpo medio (12.244 → 20.194; sul corpo leggero della panchina
4.226 → 6.232). Correzione: il mister di premiazione usa il corpo leggero (commit `6da0f3c`); il tetto non è stato toccato. La corsa
è stata fermata e rifatta da capo sul build nuovo.

**panchina-293: rosso, preesistente (già sulla base del 457).** Motivo: «verde appoggio: piedi dal suolo 0,164 > 0,15». Misurato con
la stessa camera e lo stesso testimone del guardiano (`__CPM_PANCHINA904().appoggio`), separando chi sta in piedi da chi è seduto:

| Build | Seduti (max) | Mister e vice in piedi (max) |
|---|---|---|
| base del 457 (`origin/sviluppo/giro457-mister`), corsa 1 | 0,118 | **0,152** |
| base del 457, corsa 2 | 0,118 | **0,161** |
| questo ramo, corse 1-3 | 0,118 | 0,075 · 0,126 · **0,155** |

I seduti sono sempre sotto soglia; il valore oltre 0,15 viene dalle punte dei piedi della clip `idle` dei mister in piedi, e c'è già
sulla base del 457 (il rapporto del 457 lo misurava anche su 7.999.220: 0,168, **questo non l'ho rifatto io**). Non ho abbassato la
soglia e non ho dichiarato nulla in `docs/governo`. Tema vicino al giro 455 («piedi dei corpi fermi»): da decidere dal PO.

## 8. Peso

- Nessun file nuovo da scaricare; `indice.json` 148.586 byte (+ i campi dello staff).
- Per corpo dello staff: gli strati della barba e delle calotte del 432-454 (quelli dei giocatori, da cache), la fascia della vita dei
  calzoncini (stessa maglia) e una tela 512×512 in più per le gambe con le scarpe scure (stessa misura delle tele del 457).
- NON VERIFICATO sul telefono vero.

## 9. Dubbi per il PO (la prima opzione è quella applicata)

**1. Abito del mister**
1. **Tuta sul corpo del calciatore: giacca del club scurita a maniche lunghe, pantaloni lunghi (dei calzoncini solo la fascia della vita), scarpe scure** — *applicata*. Zero download, nessun marchio. Contro: pantaloni aderenti.
2. Come la 1 ma con **pantaloni più larghi**, allargando le ossa della coscia (scala delle ossa, non la maglia): da misurare contro le clip e il guardiano dei piedi a terra (`panchina-293`).
3. **Corpo nuovo «allenatore»** (asset con licenza verificata, CC0 o acquistato): unico modo per un abito vero (giacca, pantaloni con la piega) e un viso adulto; serve anche un retarget delle clip. Rocketbox oggi non va: scheletro diverso, nessuna clip, testa fissa (§5).
4. Giacca e cravatta sul corpo del calciatore: scartata (bozza del 457 non presentabile, la sagoma resta una maglietta).

**2. Il viso resta giovane**
1. **Età data da capelli, grigio, barba e corporatura della figurina** — *applicato*. Funziona dove la figurina ha barba o grigio.
2. **Rughe e segni d'età** dipinti su una copia della trama del viso (come la tuta: copia su tela, file intatti), solo per i mister: da misurare contro le figurine.
3. Lasciare com'è.

**3. Statura del mister**
1. **168-188 cm dal seme del nome** (la figurina del mister non stampa cm/kg) — *applicato*.
2. Stampare cm/kg anche sulla figurina del mister (stesso seme: 3D e figurina direbbero lo stesso numero) — cambia la scheda.
3. Statura fissa (1,82 / 1,76 come nel 457).

**4. Il 454 dentro il vagone del 465**
1. **Il 465 contiene il ramo del 454** (unione `105dff2`) — *applicato*: barba e capelli del mister usano le stesse strade dei giocatori.
2. Il 465 senza il 454: il mister avrebbe pelle, statura, corporatura, abito e colore dei capelli della figurina, ma **niente barba e niente calotte** (sulla base del 457 non esistono).
3. Aspettare il treno con il 454 e poi ribasare il 465.

**5. Colore dei capelli del taglio «corto»** (anche dei giocatori, tema del 461): il castano della variante fissa è più rossiccio della figurina. Da aprire come voce a parte se il PO lo vede.
