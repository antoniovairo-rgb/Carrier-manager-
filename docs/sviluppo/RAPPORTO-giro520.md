# Giro 520 — difesa delle teste + testimone sul dispositivo (PO-736, 7.999.226)

Data: 03/12/2026. Ramo: `sviluppo/giro520-volti-difesa` (da `sviluppo/giro515-volti-neri`). Non toccati: `GAME_VERSION`, `main`,
`docs/governo`. Decisione del PO (03/12): «Difesa nel codice + testimone».

## 1. Esito in una riga

Questa è una **difesa**, non una cura dimostrata: il volto nero della foto 226 sul banco continua a non riprodursi (rapporto 515). Il giro fa
quattro cose:
- toglie la condivisione dei buffer delle chiome;
- aggiunge un'autodifesa contro trame e tele perse;
- aggiunge un testimone che entra nella nota del taccuino;
- aggiunge gli interruttori da indirizzo per il telefono.

Ogni pezzo ha il suo guardiano: `volti-difesa-520`, verde più due rossi.

## 2. Una correzione al rapporto 515 (misurata)

Il rapporto 515, sezione 4, diceva che `rilascia470()` cancella i buffer condivisi con le chiome. **Misurato: non lo fa.** La geometria
sorgente `TESTE470.geo[lod]` non viene mai disegnata, e i suoi ascoltatori `dispose` sono **0 su tre livelli**. Senza ascoltatori,
`dispose()` non tocca la scheda grafica.

Il rischio vero è un altro. Tutte le chiome dello stesso livello disegnavano dagli **stessi oggetti attributo** (indice, `uv`,
`skinIndex`, `skinWeight`), quindi dagli stessi buffer WebGL. Il `dispose` di **una qualunque chioma** a scena viva cancellava i buffer
di tutte le altre (`onGeometryDispose` → `attributes.remove`), mentre i loro VAO restavano legati ai buffer cancellati.
Sul banco SwiftShader tiene vivo un buffer cancellato finché un VAO lo usa, come chiede la specifica. Un driver che riusa davvero quella
memoria lascerebbe le teste senza vertici validi.

## 3. Cosa cambia nel gioco

| Pezzo | Dove | Cosa | Rosso |
|---|---|---|---|
| Attributi propri | src/16 `_chioma470` | Ogni chioma ha **oggetti attributo suoi**, che puntano allo **stesso array** della sorgente. Strada (a) del mandato, motivata sotto | `__CPM_NO_G520` |
| Autodifesa | src/16 `difesa520`, chiamata da src/12 (ciclo della partita, ogni ~1,5 s) | Vedi elenco sotto | `__CPM_NO_G520` |
| Testimone | src/16 `testimone520`, src/15 `_bugSave`/`_bugFmt` | Alla nota del taccuino si aggiunge `teste520`, stampato nella nota come riga `TESTE520: {…}` | — (solo lettura) |
| Interruttori da indirizzo | src/16, al caricamento | Sezione 6 | — |

Cosa fa l'autodifesa:
- **Trama persa.** Una testa la cui tela sorgente è a 0×0, ha il contesto 2D perso o è **vuota** passa alla testa nativa (mai nera). La
  sua figurina si ricuoce: la cache si butta e la rifanno la memoria su disco 502 o la cottura. Il controllo «vuota» è un campione 8×8,
  su 3 trame per giro a rotazione.
- **Trama non riconosciuta dalla scheda grafica** (`gl.isTexture` falso): si ricarica.
- **Atlante dei ricci perso:** si ridisegna.
- **Limite:** al massimo 2 ricotture per figurina, poi resta la nativa.

**Perché la strada (a) e non la (b).** La (b), «in `rilascia470` liberare solo ciò che non è condiviso», non protegge da niente: quel
`dispose` già oggi non tocca la scheda grafica (sezione 2). Il rischio sta nel `dispose` di una chioma, e lo toglie solo il fatto che le
chiome non condividano gli oggetti attributo.

**Costo misurato:**
- memoria JS **zero in più**, perché gli array sono condivisi;
- scheda grafica: un buffer per corpo invece di uno per livello, **2,97 MB** per 54 chiome all'ingresso (3,47 MB con 63);
- il dispose della sorgente in `rilascia470` resta com'era, ed è innocuo.

## 4. Guardiano `npm run volti-difesa-520`

Percorso vero: carriera → prepartita → ingresso, notte, corpi accesi. La sonda fa un primo piano di ogni maglia della testa, con la
stessa misura di `misura-515`. Una maglia «cade» se nel riferimento era giudicata e dopo il braccio ha la sagoma ≤ 50 px o L < 10.

| Braccio | Cosa simula la sonda | Verde (difesa) | Rosso (`__CPM_NO_G520`) |
|---|---|---|---|
| struttura | — | 54 chiome · 54 proprie · 0 condivise | 54 condivise |
| M (buffer) | `deleteBuffer` **azzera** il buffer prima di cancellarlo (un driver che riusa la memoria); `dispose` della chioma di un corpo per livello, a scena viva | 66 di riferimento · **0 cadute** | **40 cadute**: le teste **spariscono** (sagoma 0 px), non diventano nere. Con indice, uv e pesi a zero i vertici collassano |
| T (trama) | Svuota le 17 tele cotte delle teste e l'atlante dei ricci (una tela 2D persa), poi chiede il ricaricamento | **0 cadute**; difesa: 54 corpi tornati nativi, 54 ricotti, 0 rinunce, atlante ridisegnato | **54 cadute, L 0**: l'aspetto della foto del PO |
| testimone | — | 22 teste in quadro, 8 righe con livello, trama, pixel e buffer; JSON di ~2 KB | — |
| interruttori | `?no508=M2,C1,C2&teste=0&no520=1` | 5 bandiere accese, 0 chiavi in `localStorage` | — |

Riga della MAPPA: `src/16-` (`npm run mappa-unica` ✅).

⚠️ Il rosso M è stato provato prima dello spostamento del controllo del testimone in testa al verde. Quel controllo non gira nel rosso:
la logica del rosso è la stessa.

## 5. Catena del giro

| Passo | Esito |
|---|---|
| `volti-difesa-520` verde M+T | ✅ 0 cadute / 0 cadute, testimone ok, interruttori ok |
| `volti-difesa-520` rosso M / rosso T | ✅ visto: 40 cadute / 54 cadute |
| `volti-neri-515` notte · giorno · rosso | ✅ 132 teste, 0 nere · ✅ 132, 0 nere · ✅ rosso 60 nere su 66 |
| `memoria-275` | ✅ scene 1 · renderer 2→2 · corpi 869→883 · heap dopo GC 287 MB |
| `teste-470` | ✅ tutti i bracci (verde, rossi 474/478/488, volti 488, volto-478) |
| `teste-502` | ✅ C · P (66/66 a 0 s) · D (disco 21/21) · J; rossi come atteso |
| `volti-507` | ✅ verde 0 fallite. Il rosso `CPM_NO507` è stato rigirato a parte perché la catena npm ha superato i 10 minuti: ✅ rosso su tutti i gruppi |
| `peso-403` | ✅ pacchetto 52,74 MiB · partita 15,61 MiB · 29 GLB; rosso visto |
| `tocco3d-219` (`CPM_DOVE=tel`) | ✅ verde 6/6 · rosso bocciato 3/3 |
| `pelle-240` | ✅ verde e rosso |
| `test:logic` | ✅ 51/51 |
| `save-compat` | ✅ 12/12 |

## 6. Istruzioni per il PO (telefono)

**Interruttori da indirizzo.** Valgono solo per quella apertura della pagina e non si salvano: basta riaprire senza parametri. Si
aggiungono all'indirizzo del gioco, per esempio `…/CARRIER-MANAGER-AV.html?no508=M2`. Si possono combinare con `&` o con le virgole,
per esempio `?no508=M2,C2&teste=0`.

| Parametro | Spegne |
|---|---|
| `?no508=M2` | Il rilascio delle cache delle teste allo smontaggio della partita (giro 508). Torna la memoria di prima |
| `?no508=C1` | La testa «non enumerabile» nei cloni dei corpi (giro 508) |
| `?no508=C2` | L'attesa delle teste nelle fasi lente: highlight, cerimonie, rigori (giro 508) |
| `?teste=0` | Le teste nuove: tutti con la testa nativa del pacchetto |
| `?no520=1` | Questa difesa: attributi di nuovo condivisi, nessuna autodifesa |

**Come fare l'attribuzione.** Si apre la stessa partita con un interruttore alla volta.
- Se le teste nere spariscono con `?no520=1` → il colpevole è questa difesa (inatteso).
- Se spariscono con `?no508=M2` → il colpevole è il rilascio.
- Se non spariscono con nessuno ma con `?teste=0` sì → il difetto è nelle teste nuove (trama o tela), non nel 508.

**Il testimone.** Quando si vedono le teste nere, si preme ⚠️ e si salva la nota, con o senza copia.
- La nota porta la riga **`TESTE520: {…}`**: versione, scheda grafica (`gpu`), `glErr` (`gl.getError()`), contesto perso (`glPerso`),
  interruttori attivi (`int`), contatori della difesa (`dif`: perse / ricotte / rinunce / motivi).
- Per ogni testa in quadro (fino a 8, le più vicine), la nota riporta:
  - `n`: numero di figurina, non il nome;
  - `lod`: livello di dettaglio;
  - `tr`: dimensioni della tela, stato della tela (`tela`: null = sana, «persa», «0x0»), presenza della trama nel renderer (`gl`),
    riconoscimento da parte della scheda grafica (`vivo`), versione e versione caricata (`ver`/`pv`), pixel centrale e somma dell'alfa del
    campione;
  - `buf`: chioma, attributi propri, condivisi, quante volte la geometria è stata liberata.
- La nota non contiene dati personali.
- Lettura rapida: `tr.px` a [0,0,0,0] o `tela` non nulla → **tela persa**; `vivo:false` → **trama persa nella scheda grafica**;
  `dif.perse>0` → la difesa è già intervenuta.

## 7. Cosa NON dice questo giro

- Non dice che la foto 226 sia risolta: sul banco non si riproduce. I due rossi **simulano** due cause plausibili, perché il banco da
  solo non le produce. Se la causa è un'altra, la dirà il testimone.
- La rotazione del campione è di 3 trame per giro, ~1,5 s. Una tela svuotata si scopre in ~10-15 s con ~20 teste. Una tela 2D col
  contesto perso dichiarato dal browser (`isContextLost`) si scopre al primo giro.
- La difesa gira solo nella scena della partita (`ThreeMatchView`), non nelle cerimonie di src/16 con renderer proprio.
