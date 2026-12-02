# Giro 513 — i 6 rossi del trenino della 7.999.226 (corsa 46856538154, `lavoro/209` c8e2a06)

Data: 02/12/2026. Ramo: `lavoro/209`. Non toccati: `GAME_VERSION`, `main`, `ritiro-489` (rosso noto dichiarato dal PO).
`docs/governo/ROSSI-DICHIARATI.json` copiato da main (a552ae9).

Fonti: artifact `riepilogo-totale` e `guardiani-parte-{7,18,23,24,31,33}` della corsa 46856538154 (scaricati con `gh api`),
banco di questa sessione (Chromium 1243, 4 core). Ogni numero qui sotto viene da un log di quelle fonti o da una corsa sul banco.

⚠️ Contesto: **5 dei 6** (tiro-caricato, cerimonie-192, testo-grande-400, tasti-498, tocco3d-219) erano già rossi nel treno grande di
stanotte (corsa 46784891970, `BLOCCO-RILASCI.json` su main), che giudicava `lavoro/209` **prima** dell'unione 511. Nessuno nasce
dall'unione 511. Solo teste-502 è nuovo (il guardiano è arrivato con main 224).

## 1. Sintesi

| Guardiano | Runner | Banco (questo ramo) | Causa | Correzione | Esito dopo |
|---|---|---|---|---|---|
| **tiro-caricato** | gi0 scivolamento 2,56 (> 2,5) | 2,19 (main 2,27); **CPU ×3: 2,36 · 2,61 · 2,63** | **difetto vero del gioco**: durante il calcio l'eroe avanza lungo la mira, il corpo guarda altrove (scarto fermo 11-22°) | src/12: avanza dove guarda il corpo (rosso `__CPM_NO_G513T`) | ✅ gi0 1,46 (CPU ×3: 1,60 · 1,61) |
| **cerimonie-192** | B «eroe capitano»: `alzataMani` null | verde (alzata in 6 s; CPU ×4: 12 s) | non riprodotta (§3) | sonda: attesa dell'evento col suo tempo + «non giudicato» dichiarato | ✅ A·B·C·D |
| **teste-502** | P: battito d'attesa 574 ms (verde ≤ 250) | verde 61 ms; CPU ×4: 182 ms | non riprodotto (vedi §4) | nessuna | instabile, 1ª volta |
| **testo-grande-400** | difetto «nuovo» `com661` tagliato a 375 px / 200 % | verde (2 corse) | difetto vero ma **a lotteria**: dipende dalla riga di cronaca presente al momento della foto | nessuna (proposta al PO, §5) | — |
| **tasti-498** | D «non giudicato» in 12 stati (fasi `ended`) | verde | **sonda dipendente dalla CPU**: nei salienti la cronaca veloce corre al fischio | src/15 aggancio solo-collaudo `__CPM_LOTTO513` + sonda | verde + rosso ✅ |
| **tocco3d-219** | PC G3 327/656 ms; tel G3 606 > 600, G6 | PC G3 rosso anche a teste spente | **classe del banco/runner**: il compito lungo è il disegno software del fotogramma, non JavaScript, non le teste | nessuna (proposta al PO, §6) | — |


## 2. tiro-caricato — difetto vero, corretto nel gioco

**Runner:** `NO gi0: il piede d'appoggio non scivola (2.56 u/s su 12 campioni)`; nel giro 508 era già uscito 2,54 e dichiarato instabile.
Seconda volta → si ripara (regola PO 13/10).

**Banco, prima della correzione:** gi0 2,19 sul ramo, 2,27 su main 225 (verde, CPU piena). Con la CPU rallentata (`CPM_CPU_LENTO=3`,
aggancio del giro 503): **2,36 · 2,61 · 2,63** (2 rossi su 3). Con la macchina carica (5 sonde insieme): 1,74 · 2,44 · 2,07 · 2,44.
Quindi il runner non vede un'altra cosa: vede lo stesso scivolamento, appena sopra la soglia.

**Causa (testimone `__CPM_TIRO34`, fotogramma per fotogramma, `CPM_DUMP`):** nel gesto pieno il piede sinistro è a terra (quota 0,07)
e si muove a 2,0-2,7 u/s. Durante il gesto la velocità dell'eroe la detta il bacino della clip (7.999.34) lungo un angolo `yaw`
preso dalla **mira** (`_a._tgt517`); il corpo invece è girato verso il bersaglio fissato al montaggio (`_aim517`). Misurato:
direzione del moto 158-167° contro rotazione del corpo 140-141° (corsa c1), 142-150° contro 134-135° (corsa c3) — **scarto fermo per
tutto il gesto, 11-22°**. Il bacino della clip va avanti nel verso del corpo; spostare l'eroe di lato rispetto a quel verso fa
pattinare il piede d'appoggio (5 u/s × sin 22° ≈ 1,9 u/s).

**Correzione (src/12, una riga, `[giro 513]`):** durante il tiro caricato l'eroe avanza lungo `_a.root.rotation.y` (il verso del corpo,
stessa convenzione di src/12:1248 `fw=(sin ry, 0, cos ry)`); la mira resta quella di prima per tutto il resto. Rosso `__CPM_NO_G513T`
(sonda: `CPM_NO_G513T=1`).

| | gi0 | gi2 | gi12 | gi0/L | contatto |
|---|---|---|---|---|---|
| verde, CPU piena | **1,46** | 0,74 | 1,21 | 1,14 | 0,17-0,32 |
| verde, CPU ×3 | **1,60 · 1,61** | — | 1,58 | 1,22 | 0,25-0,30 |
| rosso `__CPM_NO_G513T`, CPU ×3 (macchina carica) | 2,39 · 2,02 · 2,26 | — | 1,86 | — | — |
| rosso storico `CPM_RED=1` (`kick` da fermo) | 6,53 | 2,18 | 9,42 | 6,46 | cade su accompagnamento e scivolamento ✅ |

La soglia (2,5) e il guardiano non cambiano. ⚠️ Il rosso del giro sta fra 1,86 e 2,63: con la soglia del guardiano lo separa solo
a volte; il confronto fra i bracci, nelle stesse condizioni, è netto (verde ≤ 1,61, rosso ≥ 1,86).

## 3. cerimonie-192 — punto B «eroe capitano»

**Runner:** `B eroe capitano: {"campioni":61,…,"alzataMani":null}`: nessun fotogramma «lift» con le mani dell'eroe. La sonda aspettava
l'alzata con `waitForFunction(…, {timeout: 90000}).catch(()=>{})` e poi misurava comunque: un'attesa scaduta diventava un `null`
muto.

**Banco:** verde; l'alzata arriva in **6 s** (CPU piena) e in **12 s** (CPU ×4). **Non ho riprodotto il rosso del runner.** A CPU ×4 è
uscito un altro fatto: la consegna al capitano (punti B verde e rosso) non arriva in 300 s, perché la cerimonia scorre in tempo di
scena (`ceremonyT += aDt`, passo tappato a 0,05 s) e il banco a ×4 gira a pochi fotogrammi al secondo. Non è un blocco del gioco.

**Correzione della sonda** (regole «Controlli instabili»: si attende un evento, «non giudicato» = rosso dichiarato):
- l'attesa resta l'evento, con un tetto d'attesa di 300 s (`CPM_ATTESA192` per cambiarlo); non è una soglia di giudizio;
- la misura porta `giunto` e `attesaS`; se l'alzata non arriva, il guasto dice `NON GIUDICATO: l'alzata non e' arrivata in N s`.

Esito sul banco: ✅ A·B·C·D, ogni rosso si vede (B eroe capitano `giunto:true`, 6 s, alzataMani 0,422).
⚠️ Se il treno lo dà ancora rosso, il riepilogo dirà ora se è «non arrivata» (tempo) o una misura vera.

## 4. teste-502 — punto P, battito nelle schermate d'attesa

**Runner:** un solo compito lungo, **571 ms a 16.056 ms**, fase `formations`, mentre la pre-cottura delle 21 teste era in corso (finita a
~19,8 s); battito 574 ms (verde ≤ 250). Alla seconda sessione (teste dal disco) 45 ms.

**Banco:** verde 61 ms e 68 ms (due corse); con CPU ×4 (`CPM_CPU=4` di misura-502): 182 ms, 20 compiti lunghi in attesa con massimo
169 ms. **Non riprodotto.** Il clic su «Vedi le formazioni» fa sul banco un compito di 56 ms (×1) / 179 ms (×4); sul runner, nello
stesso istante, 571 ms. Il guardiano è verde 5/5 e rosso 3/3 sul banco.

Ipotesi **non confermata**: un raccoglitore di memoria grande o un tratto di cottura allungato dalla contesa della macchina (sul banco
carico ho visto tratti della cottura fino a 360 ms, «dopo L1798d»). Prima occorrenza: lo dichiaro **instabile** e non tocco il gioco.

## 5. testo-grande-400 — `com661` tagliato a 375 px / 200 %

**Runner:** `NUOVO partita · tagliato · tagliato|div@com661 · line-clamp · 375/200`. **Banco:** verde in due corse (90 misure, 8 noti,
nessun nuovo).

**Causa:** il sottopancia della cronaca (`data-cpm="com661"`, src/15) ha `WebkitLineClamp:3`. A 200 % (13 px → 26 px) tre righe da
345 px contengono, a stima (non misurata), circa 70 caratteri: una riga di cronaca più lunga viene troncata. Sulla partita la chiave del difetto non porta il
testo (cambia a ogni minuto), quindi l'esito dipende da **quale riga** c'è nell'istante della foto: è un difetto **vero** del testo
ingrandito, ma il guardiano lo vede a lotteria.

Non l'ho corretto: allungare il taglio a 200 % rischia (non verificato) di portare il riquadro sopra la colonna delle voci (hud-voci,
PO 7.536), e non ho una sonda che forzi la riga più lunga per verificarlo. **Proposta al PO (decide lui):** (a) dichiararlo per la 226; (b) un giro che dia alla sonda
la riga di cronaca più lunga (deterministico) e al gioco un taglio che a testo ingrandito non perda la fine della riga.

## 6. tasti-498 — stati di panchina «non giudicati»

**Runner:** D non giudicato in 12 stati (riscaldamento/sostituito), campioni con fasi `ended`: la partita era finita.

**Causa (misurata):** in modo «salienti» con il protagonista fuori dal campo la cronaca veloce (`_lotto166`, src/15: fino a 66
battiti ogni 16 ms, 12 ms di lavoro) corre verso il fischio a una velocità che dipende dalla CPU. Sul banco, senza aggancio e a CPU ×3,
nello stato `panchina-salienti` il minuto passa da 8 a 19 (tel390) e da 8 a 14 (pc) in ~2,5 s; su una macchina più veloce la partita
finisce prima che la sonda arrivi agli stati successivi. Il guardiano giudica la GEOMETRIA dei tasti, non il ritmo.

**Correzione:**
- src/15: aggancio **solo collaudo** `window.__CPM_LOTTO513` (letto solo con `?cpmtest=1`): tetto dei battiti per lotto; senza, 66 come
  prima. Il gioco pubblicato non cambia.
- tasti-498: `__CPM_LOTTO513 = 0` (minuto fermo nei salienti) e il minuto stampato per ogni stato (`minuti a-b (ingresso X)`).

Esito: ✅ verde (4 viste, tutti gli stati giudicati, minuti 5-10) e rosso `__CPM_NO_G498` cade (intersezione 3.063 px², 6 stati).

## 7. tocco3d-219 — G3 «compito lungo» su PC

**Runner:** verde PC ingresso G3 327 ms, festa G3 656 ms (soglia PC 250); telefono festa #2 G3 606 (> 600) e ingresso #2 G6 562
disegni. **Banco:** telefono 6/6 verde; PC G3 rosso 3/3.

**Attribuzione (sonda: `CPM_INIT219` per bandiere in più, `CPM_PROF219=1` per il profilo della CPU dal tocco alla fine):**

| PC, macchina scarica | ingresso | premiazione | festa |
|---|---|---|---|
| teste accese, corsa 1 | 369 | 380 | 276 |
| teste **spente** (`__CPM_NO_TESTE496`), corsa 1 | 410 | 370 | 392 |
| teste accese, corsa 2 | 537 | 587 | 285 |
| teste **spente**, corsa 2 | 409 | 397 | 321 |
| braccio **rosso** `__CPM_NO_G219` (catena) | 465 | 359 | 325 |
| verde (catena) | 404 | 375 | 297 |

- **Non sono le teste**: a teste spente il compito lungo è lo stesso.
- In ogni misura `attesa del tocco ≈ compito lungo` (es. 402/404, 373/375, 292/297): il tocco arriva mentre è in corso un fotogramma.
- Nel profilo, dentro il blocco di JavaScript contiguo più lungo ci sono **22-60 ms** (rendering three.js, raccoglitore 59 ms); il resto
  dei 270-590 ms è fuori dal JavaScript: il disegno software (SwiftShader) di un fotogramma 1366×768.
- Sul banco il G3 PC **non separa i bracci** (verde 297-404, rosso 325-465): i separatori veri restano G4 e G6, come scrive il guardiano.
- Sotto carico (5 sonde insieme) il profilo mostra tratti della cottura delle teste fino a 360 ms: preemption del processo, non lavoro.

Conclusione: G3 su PC misura il costo del disegno software del banco e del runner, non un difetto del gioco dimostrato.
**Proposta al PO (decide lui, ROSSI-DICHIARATI non toccato):** dichiarare `tocco3d-219` per la 226 come classe del banco
(«G3 PC = fotogramma di disegno software»), e in un giro successivo far giudicare a G3 il solo tempo di JavaScript del compito
(profilo o attribuzione), non la sua durata totale. I rossi telefono del runner (G3 606 > 600, G6 562) sono singoli: sul banco
telefono 6/6 verde in due catene.

## 8. Catena del giro (banco di questa sessione, sul codice con le correzioni)

| Guardiano | Esito |
|---|---|
| tiro-caricato | ✅ verde (gi0 1,46 · gi2 0,74 · gi12 1,21 · gi0/L 1,14); CPU ×3 ✅; rosso storico `CPM_RED=1` cade (7 controlli); rosso del giro vedi §2 |
| cerimonie-192 | ✅ A·B·C·D, ogni rosso si vede |
| teste-502 | ✅ verde 5/5 (battito 68 ms) · rosso 3/3 |
| testo-grande-400 | ✅ verde (90 misure, 8 noti, nessun nuovo) · rosso `CPM_ROSSO400=fix` cade (13 nuovi) |
| tasti-498 | ✅ verde (4 viste, stati giudicati) · rosso cade (3.063 px²) |
| tocco3d-219 | ❌ come atteso: telefono 6/6 ✅, PC G3 0/3 (404·375·297 ms), rosso bocciato 6/6 — vedi §7 |
| memoria-275 | ✅ scene 1 · renderer 2→2 · corpi 869→883 · heap dopo GC 288 MB |
| teste-470 | ✅ (verde, rossi 474/478/488, volto-478: uscita 0) |
| volti-507 | ✅ verde 0/0 · rosso cade su N1 N2 A1 A2 F1 F2 P |
| test:logic | ✅ 51/51 |
| save-compat | ✅ 12 pass |

`node tools/build-src.mjs` → `node tools/check-src.mjs`: HTML ricomposto dai frammenti (src/12 e src/15 cambiati).
Non girati: il gate `validate-situations` (la riga di src/12 agisce solo coi corpi GLB, che il gate tiene spenti; lo giudica il treno)
e il resto della mappa di src/12/src/15: lo gira il trenino.

## 9. Cosa NON è verificato

- Nessuna misura sul telefono vero.
- tiro-caricato: la correzione cambia anche la direzione d'avanzamento dell'eroe nei tiri con mira diversa dal verso del corpo; ho
  misurato i 4 casi del guardiano (contatto 0,17-0,32 u), non le altre scene di tiro. Le altre righe della mappa di src/12 le giudica il treno.
- cerimonie-192 e teste-502: i rossi del runner non sono riprodotti sul banco; le cause scritte sopra per il runner sono ipotesi.
- tasti-498: che sul runner la partita sia finita per la cronaca veloce è dedotto dalle fasi `ended` del log e dalla misura sul banco
  (minuto che corre nei salienti), non osservato sul runner (il log del runner non stampava il minuto: ora lo stampa).

## 10. Proposte al PO (le decide lui; `ROSSI-DICHIARATI.json` non toccato, solo copiato da main)

1. **tocco3d-219** — dichiarare per la 226 come classe del banco: G3 PC misura il disegno software del fotogramma (§7).
2. **testo-grande-400** — dichiarare per la 226 o aprire il giro del taglio della cronaca a testo ingrandito (§5).
3. **teste-502** — instabile alla prima occorrenza (§4): se ricade nel treno, dichiararlo o farmi misurare il runner (un giro col
   profilo della CPU acceso nella parte del treno).
