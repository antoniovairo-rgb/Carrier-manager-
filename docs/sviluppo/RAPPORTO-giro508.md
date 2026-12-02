# Giro 508 — riparazione dei 17 rossi del trenino della 7.999.224 (PO-723)

Decisione PO 01/12: **«Giro riparazione, teste restano»**. Base: `lavoro/209` (treno 7.999.224, sopra main 7.999.223).
Ramo: `sviluppo/giro508-rossi-224`. Non toccati: `main`, `docs/governo`, `GAME_VERSION`, `lavoro/209`.
Trenino di partenza: corsa 46608948557 (riepilogo-totale scaricato, log delle parti 07 · 12 · 13 · 18 · 21 · 23 · 24 · 28 · 29 · 32 · 33 · 34).

## 1. Metodo

- **Tre alberi sullo stesso banco**: main 7.999.222 (`6b0dd09`), main 7.999.223 (`bc2806b`, teste accese), il mio ramo (lavoro/209 + correzioni).
  Ogni guardiano girato **in parallelo sui tre** (tre pagine insieme = sotto carico uguale per tutti), log in scratch.
- **Teste spente sul mio ramo** senza toccare i guardiani: un iniettore di bandiere per Playwright (`node --import flag508.mjs`, solo
  in scratch) che arma `window.__CPM_NO_TESTE496` (e, dove serve, `__CPM_NO_G499` per la folla 3D) su ogni pagina.
- Per le perdite di memoria: istantanea dell'heap (`memoria-275` con `CPM_SNAP275`) e `lib/heap-retainers.mjs` sulle scene
  (`prop:overrideMaterial,autoUpdate,background`, i nomi del bundle sono minificati).
- Per le scene lente: profilo CPU via CDP (`Profiler`), auto-attribuzione del tempo proprio e della catena dei chiamanti.
- Fra 222 e 223 cambia **solo** il codice delle teste (`git diff --stat 6b0dd09 origin/main -- src`: src/16 +893, tre righe in 07/12/15).

## 2. Cosa ho corretto

| # | Dove | Causa misurata | Correzione | Rosso |
|---|---|---|---|---|
| M1 | src/16 `_leggi470` | istantanea dell'heap: `TESTE470.rit[k].q` → chiusura in attesa → `av` (corpo della partita finita) → `parent` → scena. Dopo la lettura `R.q=q` teneva **per sempre** la coda delle attese sul ritratto in cache | la coda si svuota dopo l'uso (R nasce `ok:true`: chi arriva dopo e' servito subito) | — (correzione di un errore) |
| M2 | src/16 `rilascia470()` + una chiamata nel passo 2 dello smontaggio 219 (src/12) | seconda istantanea: `TESTE470.geo.lod1` → indice → `WebGLBuffer` del contesto vecchio → tela → suoi ascoltatori → scena. Stessa classe dei giri 53/276 | allo smontaggio (rimandato, mai nel clic) `dispose()` di geometrie delle teste in cache, trame cotte, maschera `mk496`, atlante dei ricci: si tolgono gli agganci, dati e immagini restano | `__CPM_NO_G508` |
| P1 | src/16 `_glb470` | i GLB delle teste non scrivevano nel registro dei GLB arrivati del giro 233 (`__CPM_FATTI233`) | una riga nel callback di caricamento | — |
| C1 | src/16 `_nasc508` | profilo CPU, gi86 in scelta: `_passoNaturale7` (src/12, un clone del corpo per ogni clip nuova) → `SkeletonUtils.clone` → `Object3D.copy` = **3,27 s su 4 s**; `copy` serializza `userData` con `JSON.stringify`, e con le teste `userData.testa470` porta la figurina letta e cotta e la maglia porta `geo0_470` (geometria intera). Fotogrammi ~400 ms invece di ~85 | `testa470` e `geo0_470` diventano proprieta' **non enumerabili** di `userData` (lette e scritte come prima, la copia JSON le salta) | `__CPM_NO_G508C` |
| C2 | src/16 `_lento508`/`_quando508` + src/15 (una riga) | la scena forzata subito dopo l'apertura gira mentre 22 teste cuociono; la lettura del ritratto e' un compito unico (~240 ms, rapporto 496) | in `hl_*`, `ceremony` e `shootout` la lettura aspetta il gioco fluido, la testa pronta si indossa dopo, la cottura usa la fetta minima (tetto d'attesa 12 s); src/15 azzera `__CPM_FASE496` allo smontaggio della partita (una fase vecchia rallenterebbe le teste delle altre scene) | `__CPM_NO_G508B` |
| W1 | `.github/workflows/verifica-guardiani.yml` | parte 13: `volto-478-prove.py` → `ModuleNotFoundError: No module named 'numpy'` sul runner | passo «Python con numpy e Pillow» prima di Chromium (solo se mancano) | — (`deploy-326` verde) |
| G1 | `tests/visual/sigle-203.mjs` | il giro 495 (vagone della 224) ha dato ai nomi la riga sotto lo stemma sotto i 600 px: il difetto del 203 non si forma piu' e la prova del rosso era cieca | il braccio rosso 203 arma anche `__CPM_NO_G495` (la barra in cui il difetto viveva) | (e' la prova del rosso) |

Tutte le correzioni in src/16 stanno dentro `TESTE470-INIZIO…FINE`; fuori dal blocco: una chiamata in src/12 (smontaggio) e una riga in
src/15 (azzeramento della fase). `GAME_VERSION` non toccato (rilascio automatico del vagone).

## 3. I 17 rossi

Legenda origine: **223** = nato dalle teste accese (fra 222 e 223 cambia solo quel codice) · **224/nnn** = nato da un vagone della 224 ·
**instabile** = non riprodotto sul banco su nessuno dei tre alberi (o rosso anche su 222). «Prima» = CI della corsa 46608948557; «dopo» =
mio ramo sul banco (il build finale salvo dove detto). Catena del giro sul build finale: **25/26 verdi** (sezione 5).

| Guardiano | Rosso in CI (prima) | Origine misurata | Correzione | Dopo (banco) |
|---|---|---|---|---|
| **memoria-275** | 2 scene · renderer 2→3 · heap dopo GC 388 MB | **223**: teste spente sul mio ramo → 1 scena; accese → 2 (istantanee: M1, M2) | M1 + M2 | ✅ 1 scena · renderer 2→2 · corpi 869→883 · heap 271 MB; rosso `__CPM_NO_G508` = 2 scene, 385 MB; catena ✅ |
| **impulsi-memoria-154** | «trasferimento vero avvenuto» ✗ (tasto «Accetta» non trovato in 10 s) + il seguito che ne dipende | **instabile**: sul banco verde (offerta generata, accettata, club cambiato) anche sotto carico | nessuna | ✅ (non toccato) |
| **tocco3d-219** | PC: compito lungo 826 ms (ingresso), 1438 ms (premiazione) | telefono-premiazione **223**: 222 ✓ (324/423 ms) · 223 ✗ (946/771) · mio ramo ✓ (510/572). PC: **non giudicabile sul mio banco** (G3 rosso anche su 222: fotogrammi del banco da ~450 ms, e il compito lungo e' il fotogramma in volo; teste e folla spente non cambiano) | M1/M2/C1/C2 (piu' leggera la memoria, niente clone da 3 s) | telefono 5/6 ✓ (un «nessuna rotellina» sulla festa, 1 su 2, mai visto su 222/223); PC ✗ G3 come su 222 → **lo giudica il treno** |
| **peso-403** | C: testa-lod0/1/2.glb «chiesti e mai caricati» | **223**: il caricatore delle teste non scriveva nel registro del giro 233 | P1 | ✅ 30/30 caricati · partita 15,74 MiB (tetto 16) · rosso vede; catena ✅ |
| **teste-470** (volto-478) | NON GIUDICATO in entrambi i bracci | **ambiente del treno**: `No module named 'numpy'` sul runner | W1 | ✅ sul banco (verde e rosso) su 223 e mio ramo; catena ✅. In CI da verificare al prossimo treno |
| **ritiro-489** | A: «Simone Rossi: viso 192,141,99 contro figurina 158,94,59 → 18,3» | **223**, ma e' il **riferimento** del guardiano rimasto indietro: il viso cotto e' fedele al ritratto (Rossi reso 196,143,100; ritratto: guancia 225,166,129 · fronte 207,134,94); il guardiano confronta con `p` della figurina = mediana del riquadro occhi-naso (158,94,59, ombre comprese). Col viso di prima, tinto uniforme a `p`, coincidevano per costruzione. A 3 s dalla foto le teste cotte sono 2 su 12 (Silvestri, Rossi): sono le due che cambiano dE | **nessuna** (cambiare il riferimento e' una decisione di misura) | ✗ come prima (solo Rossi fuori, 18,1). Da decidere: riferimento = ritratto nella stessa zona che il testimone misura in 3D |
| **cerimonie-192** | B rosso cieco (volo 1,24 < 1,5) · eroe capitano senza alzata | **223** (rosso B: 222 volo 2,9 · 223 e mio ramo 0-0,04 con 21-39 campioni; a teste spente 2,9 con 102) + **224/499** (alzata dell'eroe capitano: torna solo spegnendo anche la folla 3D) | C1 + C2 | ✅ A·B·C·D (B rosso 2,9 · alzata 0,446) con la folla 3D accesa; catena ✅ |
| **portiere-265** | verde: gi86 «fase di scelta finita prima dei 2,5 s» · rosso 1/3 | **223**: 222 ✓ (0/7, rosso 3/3) · 223 ✗ (rosso 2/3) · mio ramo a teste spente ✓. Causa: C1 (fotogrammi ~400 ms in 2 corse su 3 col profilo) | C1 + C2 | ✅ 0/7 · rosso 3/3 |
| **lotteria-191** | verde PC: 1 cambio non giudicato | **223** (peggiora a teste accese: 2 non giudicati per corsa contro 0-1 a teste spente; 222 pulito) | C1 + C2 (fase `shootout`) | ✅ verde telefono e PC, tre rossi visti |
| **prestacco-422** | braccio LENTO: 3 scene non giudicate («l'arco del colpo non e' mai partito») | non confrontato su 222/223; stessa classe «non giudicato per lentezza» delle teste | C1 + C2 | ✅ tutti i bracci (LENTO 5/5, rossi validi) |
| **esito-rete-301** | A: 1 scena non giudicata (attesa di 30 s scaduta) | non confrontato su 222/223; stessa classe | C1 + C2 | ✅ 32/32 giudicati, rosso valido |
| **sigle-203** | prova del rosso CIECA | **224/495**: 222 il rosso vede (5 ko); mio ramo cieco; con la barra di prima del 495 vede | G1 | ✅ rosso 5 ko; catena ✅ |
| **tasti-498** | D: molti stati «mai i due tasti insieme (non giudicato)», fasi gia' `ended` | **224/498** (guardiano del vagone) ma **lentezza**: sul banco verde (verde e rosso) prima delle correzioni | nessuna diretta; C1 toglie i blocchi da 3 s quando parte una clip nuova (sostituzioni, riscaldamento) — non provato in CI | ✅ sul banco |
| **testo-grande-400** | 1 difetto nuovo: partita · div@com661 · 375/200 | **instabile**: verde su 222, 223 e mio ramo (90/90 misure, 8 noti, 0 nuovi) | nessuna | ✅ (non toccato) |
| **rete-252** | verde: passo max 1,51 u (soglia 1,5) | **instabile**: misura passo-per-fotogramma (velocita' x intervallo). Verde 0,73-0,82 su tutti e tre; il rosso oscilla 2,11 · 4,46 · 6,20 a parita' di codice | nessuna (diagnosi) | verde ✅ · rosso cieco 1 volta su 3 (mio ramo 2,11 < 2,5) |
| **barriera-73** | rosso `__CPM_NO_G418` non visto (larga 4,4 u) | **instabile**: 223 e mio ramo verdi (rosso 14,1-14,5 u); su 222 rosso su un altro braccio | nessuna | ✅ |
| **tiro-caricato** | gi0: scivolamento del piede 2,54 u/s | **instabile**: 1,88 · 1,93 · 1,95 su 222 · 223 · mio ramo (verde); misura marginale | nessuna | ✅ |


## 4. Cosa NON e' verificato

- **Telefono vero**: niente. Tutte le misure sono sul banco (scheda grafica software, 4 core). Le correzioni C1/C2 tolgono lavoro dal filo
  principale in modo misurato sul banco; sul telefono **non e' misurato** quanto contino.
- **tocco3d-219 sul PC**: il mio banco non lo giudica (rosso anche su main 222). Lo deve giudicare il treno.
- **teste-470 in CI**: il passo Python e' nuovo; se il runner non avesse `pip` ne' `apt`, il passo fallisce visibilmente (non in silenzio).
- **C2 cambia quando arrivano le teste**: in highlight/cerimonia/rigori la lettura aspetta (tetto 12 s). teste-496 P resta verde
  (6/66 pronte a 60 s; prima del giro 8/66, il controllo chiede ≥ 1). Le teste arrivano un po' piu' tardi: e' il prezzo dichiarato.
- **C1**: un clone di un corpo non porta piu' i dati della testa. Prima li portava come copia JSON rotta (la trama diventava un oggetto
  vuoto): nessun chiamante risulta usarli (grep su `userData.testa470`/`geo0_470`), ma non ho provato ogni scena che clona corpi.
- **ritiro-489**: resta rosso; decisione di misura da prendere (sopra).
- **Rossi non riprodotti** (impulsi-memoria-154, testo-grande-400, rete-252, barriera-73, tiro-caricato): diagnosi, non riparazione.
- prestacco-422 ed esito-rete-301 non sono stati girati su 222/223: l'origine «teste» e' per analogia, non misurata.

## 5. Catena del giro (build finale)

`node ci-runner.mjs giro memoria-275 peso-403 teste-470 teste-496 visi-493 cerimonie-192 sigle-203 tocco3d-219 deploy-326` (+17 sentinelle):
**25/26 verdi**. Unico rosso: tocco3d-219, G3 sul PC (premiazione 513 ms, festa 378 ms), rosso anche su main 222 su questo banco.
Girati a parte sul build finale: portiere-265 ✅ · lotteria-191 ✅ · prestacco-422 ✅ · esito-rete-301 ✅.
I file riscritti dai rituali (`docs/governo/STABILITA.json`, `docs/collaudo-grafico/**`) sono stati riportati com'erano: il giro non tocca il governo.

