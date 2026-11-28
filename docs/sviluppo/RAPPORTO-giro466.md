# Rapporto giro 466 — PO-700 «non devono essere mostriciattoli, trova una soluzione definitiva»

Base: main 7.999.220 · Ramo: `sviluppo/giro466-teste-definitive`. Non ho toccato `GAME_VERSION` né `docs/governo`.
Durante il giro non esisteva ancora il ramo del 465 (`git fetch` del 28/11): l'ho cercato e non c'era. Il ramo del 461 l'ho letto, senza modificarlo.
Tutte le misure vengono dal banco: grafica software, headless, GLB acceso, ora congelata, salvataggio `fixtures/save-190-s12-ovr93.json`, ingresso in campo. **Non sono misure del telefono del PO.**

## In breve, per il PO

1. **La strada degli «strati» non converge per una ragione strutturale.** La testa CGTrader ha i capelli **dipinti nella trama** e il loro **volume nella maglia**, ed entrambi non si possono toccare. Ogni giro copre un difetto e ne scopre uno sotto. Il bordo della nuca è tornato in **5 giri su 6**, gli stempiati in 5 su 6.
2. **Ho costruito la prova della via alternativa più solida dal punto di vista della licenza**: una testa nostra dalla mesh base **MakeHuman (CC0, verificato)**, con capelli adattati e barba e attaccatura dipinte sulla nostra pelle. È dietro `window.__CPM_TESTE466`, spenta di default.
3. **L'ho guardata, e da vicino non passa la regola del PO.**
   - Nuca, cuciture e gusci spariscono per costruzione, e la coda dei lunghi è la più pulita mai vista.
   - Il **viso** però è un manichino: una faccia MakeHuman generica, occhi fissi, barba che sembra dipinta. Nel primo piano in partita è **peggio** del viso CGTrader di main, e i rami 454/461 somigliano alle figurine **più** del prototipo (`466-confronto-rami-*.png`).
   - Per la regola del PO («se sembra un mostriciattolo, la soluzione non è quella») **non la consiglio così com'è e non va accesa**.
4. La domanda al PO (§7) mette per prima la mossa che sblocca davvero la radice del problema: **la licenza**.

## 1. Diagnosi con i numeri: perché gli strati non convergono

Fonte: i sei rapporti (`RAPPORTO-giro{432,440,444,445,454,461}.md`, letti dai loro rami) e `git diff` di ogni ramo rispetto alla sua base su main.

| giro | cosa correggeva | difetti nuovi o residui dichiarati nel rapporto | righe aggiunte in `src/` (cumulative) | file di test | file in `assets/aspetto` | dubbi al PO |
|---|---|---|---|---|---|---|
| 432 | barba e calotte come strati | pizzetto, bordo della barba, baffi sottili, ricci, tagli non coperti | 137 | 11 | 9 | 5 |
| 440 | punti del viso sbagliati di 6-7°, maschera binaria, baffi | baffi piccoli, barba rada, **nuca a gradini** («difetto già del 432»), lunghi | 193 | 14 | 16 | 5 |
| 444 | PO: stempiati e lunghi **bocciati → spenti**; baffi | stempiati e lunghi da rifare | 206 | 17 | 17 | 4 |
| 445 | stempiato = calotta liscia, **nuca a gradini** (2.900-6.000 px), lunghi = caschetto | chiazze sull'attaccatura, 13.500 triangoli per corpo, nuca dei rasati | 315 | 17 | 16 | 6 |
| 454 | 7 cause: chiazze, bordo a celle, «M», **nuca**, somiglianza, barba corta, chignon | rettangoli sulla nuca, cranio CGTrader più alto, **cucitura della fronte** ora visibile | 388 | 20 | 18 | 6 |
| 461 | stempiati senza somiglianza (centro 9-21° più basso, tempie 13-22°) | pieghe e **cucitura della fronte** più visibili, puntino sulla tempia, ricci a taglio dritto, biondi | 440 | 23 | 18 | 6 |

**Difetti che tornano** (in quanti giri compaiono come difetto o residuo):
- nuca / bordo posteriore: **5** (432→461);
- stempiati: **5** (440, 444, 445, 454, 461);
- lunghi raccolti: **4** (440, 444, 445, 454);
- resa di barba e baffi: **4** (432, 440, 444, 454);
- cucitura e pieghe della fronte: **2** (454, 461). Sono nate *dopo* aver tolto i capelli dipinti: un difetto che ne scopre un altro.

In sei giri il codice è triplicato (137 → 440 righe), i file di test sono raddoppiati (11 → 23), e i dubbi aperti a fine giro non sono scesi (5 → 6).

**Causa strutturale** (dai rapporti, non mia impressione):
1. **Capelli dipinti nella trama** della testa CGTrader. Ogni taglio diverso da «corti» deve *nasconderli*: guscio, ridipintura nello shader, maschere.
2. **Volume dei capelli nella maglia** («gradino geometrico: sulla fronte sale di 1-1,4 cm in 3°», 454 §1.4). Nessuno strato lo toglie.
3. Il guscio è legato al solo osso `head`, dove il peso è ≥ 0,9. Sulla nuca la pelle segue il collo (269 celle con peso < 0,9, 445 §1): da qui i gradini.
4. **Una sola faccia per tutti.** Forma ed età del viso non cambiano: nessuno strato può dare somiglianza.

Finché la testa è intoccabile, ogni correzione è un travestimento sopra qualcosa che resta.

## 2. Alternative studiate (fonti lette il 28/11/2026)

Rete di questa sessione:
- **raggiungibili**: raw.githubusercontent.com, static/files.makehumancommunity.org, extensions.blender.org, quaternius.com, vroid.com, reallusion.com, cgtrader.com;
- **bloccati** (403 o nome non risolto): github.com, kenney.nl, poly.pizza, opengameart.org, la FAQ Mixamo su helpx.adobe.com, readyplayer.me.

Le pagine marcate «(sottoagente)» le ha lette un sottoagente di ricerca. Le altre le ho lette io.

| # | alternativa | licenza (testo e link) | peso per 22 + mister | qualità attesa | lavoro | rischio | figurine e somiglianza |
|---|---|---|---|---|---|---|---|
| A | **Testa nostra MakeHuman CC0** (prototipo di questo giro) | CC0 1.0: «These assets have been released under CC0 1.0 Universal» (`LICENSE.md` di github.com/makehumancommunity/makehuman, letto via raw); pacchetti `*_cc0.zip` su static.makehumancommunity.org/assets/assetpacks | **misurato**: +221.791 triangoli (+68%), 4,8 MB in più da scaricare, 12 trame in più (§5) | capelli puliti (corti, coda, rasato); **viso da manichino nel primo piano** | 3-5 giri per il viso, con esito incerto | il realismo del viso potrebbe non arrivare al livello CGTrader | età, forma del viso, origine, taglio e barba **dalla figurina**. Il viso resta generico |
| B | **Capigliature MakeHuman (hair cards) sul viso CGTrader** (ibrido) | come A | ~+40-70k triangoli (solo i capelli) | **provato: peggio**. Il cranio MakeHuman non coincide con quello CGTrader, ne escono capelli a fungo e attaccatura bassa (`466-ibrido-scartato.png`) | adattare ogni capigliatura al cranio CGTrader: lo stesso problema degli strati | alto | il viso resta quello CGTrader |
| C | **Volti parametrici** (target MakeHuman: età, forma, origine) | CC0 (intestazione dei `.target`: «explicitly released as CC0 in september 2020») | +~0,5 MB di morph per testa base | variazione reale fra giocatori. Sul banco la differenza fra i 22 è **sottile** | già dentro A | — | età e carnagione dalla figurina: sì. Forma del viso: oggi da un seme, non misurata sul ritratto |
| D | **Via stilizzata coerente** (corpo e testa) | dipende dall'asset: Kenney «all game assets … public domain licensed (CC0)» (kenney.nl/support, sottoagente, dalla mia rete 403); Quaternius «Universal Base Characters»: pagina CC0, ma la «Quaternius Asset License v1.0» del 28/08/2026 è diversa (sottoagente) → **Non posso confermarlo** | ~13k triangoli medi per corpo Quaternius (pagina del pacchetto, sottoagente) | pulita e uniforme, niente artefatti, ma **cambia l'identità visiva di tutto il gioco** | molti giri: corpi, clip e kit | alto (riallineare animazioni, kit, cerimonie) | la somiglianza alle figurine fotografiche cala per scelta di stile |
| E | **Licenza CGTrader: verificare se si può modificare** | Termini CGTrader 21A.4: si può «modify, create derivative works of» solo come «Incorporated Product» (non estraibile senza reverse engineering). 21A.3: «all commercially reasonable measures to prevent the end user from gaining access». Una licenza «Custom» sulla pagina del prodotto può cambiarlo (cgtrader.com/pages/terms-and-conditions, sottoagente e rapporto 432 §0). Pagina del prodotto: **Non posso confermarlo** (432: HTTP 202 vuota) | trame per taglio, come il 412 (fino a +147 MB per tutte le varianti; con poche varianti molto meno) | **la migliore**: il viso CGTrader con capelli e barba dipinti nella sua trama, nessuno strato | 1 giro di governo (lettura dell'ordine) + 2-3 giri | **legale**: i GLB stanno in chiaro su Pages, e 21A.3 potrebbe non essere soddisfatto | come oggi, più barba e taglio veri |
| F | **Pacchetto a pagamento con diritti di modifica** (es. Reallusion Character Creator) | reallusion.com/license/content.html: «freely export content to … engines», ma la pagina dice anche «one Standard License only grants outputs for one single character» per i giochi commerciali (sottoagente) → **Non posso confermarlo** senza la EULA | da misurare | alta | 2-4 giri + acquisto | costo e licenza | da costruire |
| G | **VRoid** | «You can edit and use the model data exported» (vroid.com/en/studio/guidelines, sottoagente). Divieto di app che «generate or output 3D models» senza licenza pixiv | — | stile anime: fuori tono | — | stile e licenza | — |
| H | Mixamo / Ready Player Me | Mixamo: FAQ Adobe non raggiungibile (403). Ready Player Me: chiusura dei servizi il 31/01/2026 secondo TechCrunch (19/12/2025, sottoagente) → **Non posso confermarlo** oltre quella data | — | — | — | servizio chiuso o modifica non verificabile | — |

## 3. La prova: testa nostra MakeHuman CC0, dietro `window.__CPM_TESTE466`

**Come è fatta** (`tools/teste-466.py` offline, `src/16` `teste466()` a runtime, aggancio in `src/12` `_applyCgtraderNativeHair`):
- **Testa base.** La testa e il collo della mesh `hm08` sono resi «maschio giovane» con i target CC0, scalati e portati nello spazio di posa CGTrader.
  - La scala e la posizione vengono dalla quota della calotta sopra l'osso `head`.
  - I **pesi** sono copiati, per vicinanza, dalla testa CGTrader in sola lettura: nessun suo vertice o pixel finisce in un nostro file.
  - Ha 15 **morph**: età, origine africana e asiatica, cinque forme del viso, grasso e magro, mento, mascella, naso, zigomi.
- **Capelli con volume.** `short02` (corti), `afro01` accorciato al 45% (ricci) e `ponytail01` (lunghi raccolti) sono adattati con il loro `.mhclo` alla *stessa* testa, quindi seguono anche i morph.
- **Rasati, stempiati e tutte le barbe sono DIPINTI** sulla nostra pelle, con tre maschere RGB calcolate sulla geometria e una trama di «fili». È esattamente ciò che sulla testa CGTrader era vietato.
- **A runtime:**
  - la testa CGTrader **non è modificata né cancellata**: va sul livello 31, che la camera non disegna;
  - la testa nostra si lega alle stesse ossa con la stessa `bindMatrix`;
  - taglio, barba, età, carnagione e colori vengono dalla figurina (manifest del 461: `t`, `b`, `hc`, `bn`, `e`).
- **Spento** = nessuna richiesta di rete, nessun oggetto creato. Verificato sul braccio «main» delle sonde: 0 file di `teste466` scaricati, 0 errori di pagina.
- Il punto d'aggancio in `src/12` è uno solo, più un gancio di sola prova per trovare i mister (`__CPM_COACH466`, attivo solo con l'interruttore o sotto `?cpmtest=1`).

**Foto** (`docs/collaudo-po/466-*.png`). Ogni tavola mostra la figurina, e poi davanti, di lato, tre quarti da dietro e da dietro. **Sopra** c'è main 7.999.220, **sotto** il prototipo.

| tipo chiesto | giocatore (figurina) | tavole |
|---|---|---|
| stempiato | Noah Marshall (990), Keith Carr (822, anche baffi) | `466-{notte,giorno}-1-noah-marshall.png`, `-2-keith-carr.png` |
| lunghi | Gary Howard (figurina **200** data dal banco: nel salvataggio non ci sono lunghi) | `-3-gary-howard.png` |
| ricci | Donald Wright (129) | `-4-donald-wright.png` |
| rasato | Trevor Smith (697) | `-5-trevor-smith.png` |
| barba folta | Sebastian Maxwell (93) | `-6-sebastian-maxwell.png` |
| baffi | Declan Russell (826) | `-7-declan-russell.png` |
| mister | figurine 87 e 7 (staff), seduti in panchina | `-8-mister1.png`, `-9-mister2.png`, `466-mister-{notte,giorno}.png` (con la panchina del ramo 457) |
| confronto coi rami | main · 454/461 «dopo» · 466 | `466-confronto-rami-{notte,giorno}.png` |
| primo piano in partita | Noah Marshall, Gary Howard, fase `playing` | `466-partita-notte-*.png` |
| variante scartata | ibrido B | `466-ibrido-scartato.png` |

Nota sulle tavole: nella riga «main» il taglio e il colore di Gary Howard sono quelli della sua figurina (271), non della 200, perché in main il banco non ha il gancio per forzarla. Il volto dei mister di main è del corpo di panchina con un seme, non da figurina.

**Cosa ho visto** (le ho guardate tutte, notte e giorno):
- **Buoni**:
  - corti (Declan Russell): capelli veri, nessun bordo;
  - lunghi raccolti (Gary Howard): la coda da dietro e di lato è la resa più pulita di tutta la serie dal 432;
  - rasato (Trevor Smith): cuoio con ricrescita, nuca pulita.
  - Su **tutti** i corpi: zero gradini sulla nuca, zero rettangoli, zero cuciture sulla fronte, zero gusci staccati. Era il difetto ricorrente dei sei giri.
- **Accettabili da lontano, deboli da vicino**:
  - stempiati: si legge la stempiatura, ma l'attaccatura è disegnata e non somiglia alla figurina quanto il 461;
  - barbe dipinte: si leggono, ma sono piatte;
  - baffi: una macchia.
- **Insufficienti**:
  - ricci: un casco scuro, non riccioli;
  - **il viso**: la stessa faccia MakeHuman per tutti (i morph cambiano poco), occhi piccoli e fissi, pelle liscia di plastica.
  - Nel **primo piano in partita** (`466-partita-notte-noah-marshall.png`) Noah sembra un manichino con la barba disegnata. Il viso CGTrader di main, senza barba, è più credibile.
- **Tentativi falliti e tolti**:
  - barbe come maglie MakeHuman (`scruffy_beard`): pendono ai lati;
  - ciglia (`eyelashes01`): raggiere scure, e un punto rosso sul naso di un corpo;
  - variante ibrida B: capelli a fungo.

**Verdetto: oggi è un mostriciattolo nel primo piano. La soluzione, così, non è questa.** La prova però dimostra due cose che i sei giri non avevano:
- (1) con una testa nostra i difetti strutturali spariscono per costruzione;
- (2) capelli adattati e barbe dipinte sono possibili solo su una testa di cui abbiamo i diritti.

Il collo di bottiglia si è spostato dalla «testa intoccabile» alla «qualità del viso».

## 4. Peso (banco, notte, 22 corpi + panchina; `tests/visual/peso-466.mjs`, `out/g466/peso.json`)

| misura | main | prototipo 466 | differenza |
|---|---|---|---|
| triangoli disegnati, ingresso | 324.066 | 545.857 | **+221.791 (+68%)** |
| triangoli disegnati, in gioco | 326.160 | 548.239 | +222.079 |
| chiamate di disegno, in gioco | 802 | 867 | +65 |
| trame in memoria grafica | 962 | 974 | +12 |
| heap JS in gioco | 231,7 MB | 243,4 MB | +11,7 MB |
| fps a CPU ×4, ingresso | 2,86 | 2,36 | −17% |
| fps a CPU ×4, in gioco | 9,85 | 9,57 | −3% |
| scaricato in più | 0 | 4.909 KB (18 file) | |

Per corpo: testa 9.076 triangoli + occhi 172 + sopracciglia 192, più i capelli: corti 3.344, ricci 2.192, lunghi 5.352. Su un corpo LOD2 la testa CGTrader ha 680 vertici.

**Costo da ridurre prima di qualunque accensione**: un livello leggero della testa con la `proxymesh` MakeHuman, anche lei CC0. Non l'ho fatto in questo giro.

Le trame del prototipo pesano circa 15 MB in memoria grafica, **calcolati e non misurati**: pelle 1024² × 3 toni, maschere 512² × 3, capelli 512² × 3, fili 512², con le mipmap. Gli fps a CPU ×4 su grafica software valgono **solo come confronto fra i due bracci**: non sono gli fps del telefono.

## 5. Verifiche

- `node tools/build-src.mjs --check`: allineato.
- `npm run test:logic`: 51 su 51.
- Sonde del giro, non guardiani: `foto-466.mjs` e `peso-466.mjs`. Nel braccio main, 0 errori di pagina e 0 richieste a `teste466`.
- **Non ho eseguito il gate 14/14 né la catena del treno**. Il prototipo è spento di default e cambia il gioco solo con l'interruttore, ma il gate resta da far girare prima di qualunque unione: lo dichiaro.
- Non c'è un guardiano permanente: il prototipo non è da spedire acceso. Se il PO sceglie A, il primo giro scrive il guardiano (primo piano misurato contro la figurina, nuca, compenetrazione in movimento).

## 6. Piano in giri

**Se si sceglie E** (licenza):
- E0: il PO legge l'ordine #17876008 sulla pagina del prodotto: Royalty Free standard o «Custom»? Va deciso anche se i GLB in chiaro su Pages soddisfano la 21A.3.
- Se la risposta è sì: E1, varianti della trama della testa per taglio (capelli dipinti tolti o sostituiti) e barba nella trama, offline, con la sonda di somiglianza del 454/461; E2, la maglia dei capelli dipinti per i rasati; E3, peso (atlante delle varianti) e cerimonie.

**Se si sceglie A** (testa nostra), con un **criterio d'uscita** fissato prima: dopo A3, primo piano in partita giudicato dal PO *alla cieca* contro main. Se non vince, si abbandona A.
- A1: viso. Trama 2048 della sola isola del viso, mappa delle normali, occhi (iride e sclera, palpebre), ciglia fatte bene, forma del viso **misurata sul ritratto** e non da un seme.
- A2: barbe folte come maglie corte adattate (non dipinte), baffi veri, ricci da hair cards più piccole.
- A3: livello leggero (proxymesh) e peso sul telefono.
- A4: cerimonie, serata, mister.
- A5: guardiani e accensione.

## 7. Domanda al PO

**Come chiudiamo barba e capelli?**
1. **(consigliata) Prima la licenza: un solo giro di governo.** Si legge l'ordine CGTrader: i Termini 21A.4 permetterebbero di modificare se il modello è incorporato nell'app, ma una licenza «Custom» del prodotto può vietarlo, e 21A.3 chiede di impedire l'estrazione, cosa che i GLB in chiaro su Pages forse non fanno. Se è permesso, capelli e barba vanno **dentro la testa CGTrader** (E1-E3): il viso migliore che abbiamo, senza strati. È l'unica via che toglie la radice tenendo la qualità del viso. Se non è permesso, si passa alla 2.
2. **Testa nostra CC0 (prototipo 466) con 3 giri sul viso e criterio d'uscita.** Licenza già verificata (CC0), difetti strutturali spariti, ma oggi nel primo piano è un manichino: il risultato non è garantito.
3. **Consolidare gli strati al livello del 461 e fermare i giri**, accettando i residui dichiarati (nuca da vicino, fronte, ricci). Dalle tavole di confronto è oggi la resa più somigliante alle figurine.
4. **Comprare un pacchetto con diritti di modifica certi** (licenza da leggere prima, voce per voce).
5. **Via stilizzata** per tutto il gioco: niente artefatti, ma cambia l'aspetto dell'intero prodotto.

## 8. File toccati

- `src/16-scene-3d-cerimonie.jsx`: blocco «giro 466» (`teste466`, `scheda466`, `_pelleDipinta466`), attivo solo con l'interruttore.
- `src/12-three-match-view.jsx`: un aggancio in `_applyCgtraderNativeHair`, più il gancio di prova `__CPM_COACH466`.
- `CARRIER-MANAGER-AV.html`: ricomposto con `build-src`.
- `tools/teste-466.py`: costruisce `assets/teste466/` dagli zip CC0.
- `assets/teste466/`: 18 file, 4,9 MB, più `LICENZE.json`.
- `tests/visual/foto-466.mjs`, `tests/visual/peso-466.mjs`: sonde, non guardiani.
- `docs/sviluppo/LICENZE-teste-466.md` e questo rapporto.
- `docs/collaudo-po/466-*.png`: 25 tavole, 21 MB.
