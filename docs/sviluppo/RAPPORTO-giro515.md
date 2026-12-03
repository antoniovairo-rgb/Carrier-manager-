# Giro 515 — volti neri da vicino all'ingresso (PO-736, 7.999.226)

Data: 02/12/2026. Ramo: `sviluppo/giro515-volti-neri` (da `main` 0558f2b, 7.999.226). Non toccati: `GAME_VERSION`, `main`,
`docs/governo`, **il codice di gioco** (`src/`, `CARRIER-MANAGER-AV.html`).

## 1. Esito in una riga

**Il difetto della foto `226-volti-neri-ingresso.webp` NON si riproduce sul banco** in nessuna delle configurazioni provate (sezione 3).
Per la regola *No Blind Fix* non ho cambiato il codice di gioco. Restano tre cose.
- Una sonda, che è anche guardiano: `volti-neri-515`, con il verde e il rosso.
- Le cause escluse, con i loro numeri.
- Un difetto latente vero del giro 508 (M2), dimostrato nel codice di three.js ma **non** dimostrato come causa della foto (sezione 4).

## 2. Cosa mostra la foto del PO (misurato sulla foto)

- Ingresso di notte, fila al cerchio di centrocampo. Le sagome nere sono **teste intere**, viso compreso, con un contorno irregolare
  «a riccioli». Si vede il collo, ma non la pelle del viso né le orecchie.
- Sono 6 giocatori arancioni in primo piano e 2 neri della seconda fila. I neri accanto, alla stessa distanza, hanno il viso normale.
- **Il braccio rosso della sonda dà esattamente quell'aspetto** (foglio `515-banco-ingresso-notte-volti-vicini.jpg`, ultima riga). In
  quel braccio la trama della testa (`U.tex`, figurina cotta) e quella dei ricci (`atl478`) sono rese nere. Sul telefono, quindi, la
  testa legge dalla sua trama un colore nero (albedo nera). Non è una luce che manca: anche la luce ambiente sparisce.

## 3. Riproduzione: cosa ho provato (sonda `misura-515.mjs`, percorso vero carriera → prepartita → ingresso, corpi accesi, `__CPM_PRESENT=1`)

Misura: primi piani di **ogni** maglia della testa di **ogni** livello di dettaglio, anche quelle nascoste in quel fotogramma, con ricci
e nodo inclusi. Per ciascuna si prende la luminanza media della sagoma (L 0-255); la testa è «nera» sotto L 10.

| # | Configurazione | Teste giudicate | Teste nere | Note |
|---|---|---|---|---|
| 1 | notte, 1ª partita, banco | 57-60 | 0 | L min 18 (pelle scura + capelli scuri), mediana 62-94 |
| 2 | notte, dettaglio «leggero» (`__CPM_DETT233=leggero`, come un telefono ≤ 500 px) | 60 | 0 | |
| 3 | notte, dettaglio «alto» (lod0 vero, 4943 vertici) | 57 | 0 | |
| 4 | 2 partite nella **stessa pagina** (lo smontaggio della 1ª chiama `rilascia470`: misurato, 44 risorse liberate) | 66 + 66 | 0 + 0 | notte e giorno |
| 5 | 2ª partita dopo ricarica, **memoria su disco 502 accesa** (`__CPM_DISCO502`: 18 teste lette dal disco) | 60 | 0 | |
| 6 | telefono simulato (CPU ×4, mobile, 412 px) | 54 | 0 | all'ingresso solo 3-4 teste su 22 sono già cotte. Le altre hanno la testa nativa, normale |
| 7 | telefono simulato + dettaglio alto | 66 | 0 | |
| 8 | `rilascia470()` chiamata a mano **con la scena viva** (sezione 4) | 57 | 0 | nessun cambiamento sul banco |
| 9 | coerenza geometria della chioma ↔ materiale della testa | 109 maglie | 0 chiome col materiale sbagliato | 12 maglie «materiale nuovo con geometria vecchia»: teste in attesa della chioma, colore normale |

**Limiti della scheda grafica esclusi** (`misura-515-gpu.mjs`, ingresso di notte, 7.999.226 contro 7.999.225 `4fdd468b`).
- Il programma della testa usa **5 unità di trama** (boneTexture, uMk496, uMasc240, map, ombra) e **117 vettori uniform**.
- Un telefono ne garantisce 16 e ≥ 224.
- Luci (3 ambiente, 1 direzionale con ombra, 1 emisferica, 5 puntiformi, 4 faretti) e programmi (38) sono **identici fra 225 e 226**.

**Ipotesi del mandato, una per una.**
- *M2 (`rilascia470`) e riuso delle risorse dismesse*: braccio 4 e braccio 8, nessuna testa nera sul banco. Il rilascio è stato
  misurato fra le due partite (44 risorse).
- *La testa vicina usa trama o materiale diversi*: no. Tutte le teste nuove usano un solo programma (`pelle225SMDG|t470|s496`, #34). Ogni
  corpo ha la stessa trama per i tre livelli. Cambiano solo geometria, ricci (anche sul lod2) e nodo (solo lod0/lod1).
- *`_nasc508` e la trama persa nel clone*: i corpi in campo non nascono da cloni di corpi vestiti. Le varianti di livello nascono dal
  pacchetto (`_cloneHyperVisual`) e si vestono ciascuna con la sua `testa470`. Nessuna chioma con il materiale sbagliato (braccio 9).
- *`_lento508` che lascia la testa indossata prima della cottura*: l'ingresso (`walkout`) non è una fase lenta, quindi `_lento508()` è
  falso.

**Bracci `__CPM_NO_G508/B/C`, `__CPM_NO_TESTE496` e confronto con il commit 4fdd468b: NON eseguiti come attribuzione.** Senza un difetto
che si vede sul banco, tutti i bracci darebbero «0 teste nere» e non attribuirebbero niente. Ho confrontato con la 225 solo dove c'era
qualcosa da misurare: luci e programmi della scheda grafica (identici).

## 4. Il difetto latente trovato nel codice (vero, ma non dimostrato come causa)

La geometria della chioma di ogni corpo (`_chioma470`) **condivide** con la geometria sorgente in cache (`TESTE470.geo[lod]`) quattro
attributi: l'indice, gli `uv`, lo `skinIndex` e lo `skinWeight` (`g.setIndex(geo.index)`, `g.setAttribute('uv', geo.attributes.uv)`, …).
`rilascia470()` (giro 508, M2) fa `dispose()` di `TESTE470.geo[lod]`. In three.js r128 `onGeometryDispose` chiama
`attributes.remove()` su **tutti** gli attributi di quella geometria, quindi cancella i buffer WebGL anche degli attributi condivisi con
le chiome. Il VAO delle chiome non viene ricostruito, perché `needsUpdate` di `WebGLBindingStates` confronta gli oggetti attributo e non i
buffer. Dunque: **se `rilascia470` gira mentre un renderer vivo sta disegnando chiome**, quelle chiome restano legate a buffer cancellati.

Perché non lo dichiaro causa:
- sul banco, chiamarla con la scena viva non cambia nulla. SwiftShader tiene vivo un buffer cancellato finché un VAO lo usa, come chiede
  la specifica WebGL 2;
- nel percorso misurato `rilascia470` gira solo allo smontaggio della partita, con un solo renderer vivo (montaggi della scena: 1 per
  partita);
- un indice o pesi persi darebbero corpi deformati o invisibili, non una testa nera intatta.

Correzione possibile, se il PO la vuole come difesa e non come cura: in `rilascia470` liberare solo i buffer **non** condivisi, oppure
dare alle chiome copie proprie degli attributi (costo: memoria per corpo). Non l'ho fatta: sarebbe una correzione alla cieca.

## 5. Cosa serve per chiudere (il banco non basta)

Il difetto vive in qualcosa che il banco software non ha: la scheda grafica del telefono, le tele 2D accelerate di Android
(la figurina cotta e l'atlante dei ricci sono tele 2D caricate come trama) o la memoria. Servono dati dal dispositivo:
1. **Modello del telefono** e se succede **anche alla prima partita** dopo aver aperto il gioco (con la pagina appena caricata `rilascia470`
   non è mai stato chiamato).
2. **Chi** ha la testa nera: se sono solo giocatori con i **ricci** (il contorno della foto è a riccioli: atlante `atl478`, tela 256²) o
   anche teste lisce.
3. Proposta (decisione del PO): un **testimone sul dispositivo** nel taccuino del PO. Alla nota, per le teste in quadro scrive:
   - lo stato della trama nel renderer (`__webglTexture`, versione);
   - le dimensioni e un pixel della tela sorgente;
   - `gl.getError()` e `UNMASKED_RENDERER_WEBGL`.
   È il solo modo di attribuire la causa sul telefono. Fuori ambito di questo giro: tocca il codice di gioco.
4. Interruttori da URL per i bracci del 508 (`?no508=M2`…), perché il PO possa fare l'attribuzione sul telefono. Anche questo è codice di
   gioco: decisione del PO.

## 6. Guardiano lasciato: `npm run volti-neri-515`

- Verde: notte, poi giorno. Salvataggio `save-c177-s5w20`, **due partite nella stessa pagina**, primi piani a ingresso +15 s.
  Nessuna testa con L < 10 e almeno 20 teste giudicate per momento, altrimenti NON GIUDICATO (= rosso).
- Rosso: `CPM_ROSSO515=1`. La sonda annerisce le trame delle teste (l'aspetto della foto del PO) e il guardiano deve vederle.
  ⚠️ Non c'è un `__CPM_NO_G515`: senza correzione nel gioco non esiste un interruttore che riporti il difetto. Il rosso si provoca dalla
  sonda, come vuole la regola «ciò che il gioco non produce si provoca dalla sonda» (PROCESSO).
- ⚠️ **Il verde di oggi non dice che il telefono è a posto**: sul banco il difetto non esiste. Il guardiano tiene sotto misura il percorso
  (2 partite, `rilascia470` fra le due) e diventa utile quando la causa sarà riprodotta.
- Riga della MAPPA: `src/16-` in `tests/visual/ci-runner.mjs` (`npm run mappa-unica` ✅).

## 7. Catena del giro

| Passo | Esito |
|---|---|
| `volti-neri-515` verde notte (2 partite) | ✅ 132 teste giudicate, 0 nere |
| `volti-neri-515` verde giorno (2 partite) | ✅ 132 teste giudicate, 0 nere |
| `volti-neri-515` rosso | ✅ visto: 54 teste nere su 66 |
| `mappa-unica` | ✅ |
| `test:logic` | ✅ 51/51 |
| `save-compat` | ✅ 12/12 |
| `memoria-275`, `teste-470`, `teste-502`, `volti-507`, `peso-403`, `cerimonie-192`, `serata-261`, `pelle-240` | **non eseguiti**: il codice di gioco è quello di `main` (nessuna riga di `src/` cambiata) e darebbero l'esito di main. Vanno girati quando arriva la correzione |

## 8. Foto (banco, mai il nome del PO)

- `docs/collaudo-po/515-banco-ingresso-notte-volti-vicini.jpg`: livello vicino, notte, ingresso +15 s. Riga 1: 1ª partita. Riga 2: 2ª
  partita nella stessa pagina, dopo `rilascia470`. Riga 3: braccio rosso, che ha lo stesso aspetto della foto del PO.
- `docs/collaudo-po/515-banco-ingresso-notte-p2-fotogramma.png`: fotogramma della 2ª partita all'ingresso. Sul banco la camera
  dell'ingresso non arriva vicino alla fila del cerchio, come nella foto del PO (tempo di scena headless): per questo i volti si misurano
  sui primi piani.
- Non c'è una foto «dopo»: non c'è una correzione.
