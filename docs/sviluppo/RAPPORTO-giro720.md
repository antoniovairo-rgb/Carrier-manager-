# Giro 720 · PO-950 — il tasto risponde anche mentre la partita si prepara sulle formazioni

Antonio, è il seguito del giro 714. Il ramo parte da `sviluppo/giro714-prepara-formazioni` (577e349, che contiene anche il 703):
unendo questo ramo entrano anche 703 e 714.

## Causa misurata (prima, banco, telefono 412×915, corpi accesi, percorso del gioco vero)
Con la scena preparata sulle formazioni (714) il filo principale restava occupato in **due compiti unici** (profilo CPU, `misura-714`
+ sonda di profilo):
- **3,5-4,3 s** corpi CGTrader dei 22 in campo (`_replaceIntroLineupWithHyper` 1,9 s) + panchina (`_replaceBenchWithCgtrader293` 1,7 s,
  di cui la giacca del mister 1,0 s: `_giaccaTex573` con la mappa del busto lisciata `_liscia581`);
- **4,3-4,9 s** `renderer.compile` + lettura dei programmi (1,1 s) e fotogramma di prova del 7.999.16 (3,4 s: quasi tutto attesa della
  scheda grafica dentro `readPixels`, la folla 3D è la parte più pesante).

Un tocco caduto lì dentro aspettava la fine del compito. Rosso (= solo 714), clic vero a vari istanti dall'arrivo sulle formazioni,
ritardo dal dito al clic gestito: **3,3 s · 1,7 s · 0,8 s · 2,7 s** a 1,2 · 2,5 · 4 · 6 s.

## Cosa cambia (solo src/12)
1. **Corpi e panchina a pezzi.** Le due funzioni sono diventate generatori (`_lineupGen720`, `_benchGen720`): un corpo per pezzo, e
   per il mister la mappa della giacca calcolata a parte in due pezzi (`_scalda720`, stesse cache: il vestito è identico). Un pezzo
   lavora al massimo 40 ms (salvo un corpo indivisibile), poi il filo si libera (MessageChannel; un fotogramma intero se c'è un dito
   giù o l'attesa da disegnare, come il 714). Il vecchio nome fa lo stesso lavoro in un colpo (braccio rosso).
2. **Compilazione a fette** (`_compA720`): `renderer.compile` visita una fetta di oggetti alla volta (le luci le legge intere, i
   programmi sono gli stessi). **Texture una alla volta** (`_texA720`).
3. **Fotogramma di prova a fette** (`_provaA720`): ogni fetta si isola col livello 31 della camera (niente giro di visibilità su tutta
   la scena), si disegna sul bersaglio 4×4 con l'ombra da rifare come il 7.999.16, e la scheda grafica si aspetta con una **barriera
   WebGL2** (`fenceSync`) interrogata fra un compito e l'altro, invece che con `readPixels`: il filo resta libero mentre il processo
   grafico disegna. Si disegna per intero un **rappresentante** per combinazione di materiale/ossa/istanze/ombra; gli altri oggetti
   passano dallo stesso disegno con `drawRange.count=0` (three carica geometrie e istanze ma non disegna triangoli). Senza WebGL2
   resta `readPixels` per fetta.
4. **Ordine come prima:** la precompilazione aspetta i corpi (al massimo 10 s), così li prova una volta sola; la seconda prova (dopo
   il mister) si mette in fila e disegna solo ciò che non è ancora stato disegnato.
5. **Dopo il clic niente più pezzi:** quando la scena va a schermo (fine di `pre714`) e l'attesa è disegnata, il resto si fa in un
   colpo come prima (fra un pezzo e l'altro il disegno vero costerebbe un fotogramma intero, misurato: scena pronta a 20 s invece
   di 12).
6. Se la scena viene smontata a metà (Indietro), la catena si ferma senza scrivere nulla.

## Misure (banco: grafica software, tempi del filo principale)
**Preparazione senza tocco** (guardiano, PREP):
| | rosso `__CPM_NO_G720` | verde |
|---|---|---|
| compito più lungo durante la preparazione | 4,3-4,8 s | **0,8-0,9 s** |
| preparazione finita (dall'arrivo sulle formazioni) | 9,0-9,8 s | 10,7-14 s |
| programmi compilati | 36 | 39 |

**Tocco su «Ingresso in campo» a vari istanti** (`misura-714`, una pagina per istante; dito→clic gestito · dito→scena pronta):
| istante | 1,2 s | 2,5 s | 4 s | 6 s | 9 s | 12 s | 15 s |
|---|---|---|---|---|---|---|---|
| rosso | 3,3 s · 12,1 s | 1,7 s · 9,8 s | 0,8 s · 10,1 s | 2,7 s · 5,7 s | 0,3 s · 2,7 s | 17 ms · 2,5 s | 10 ms · 2,7 s |
| verde | **0,5 s** · 12,6 s | **8 ms** · 11,6 s | **0,4 s** · 9,9 s | **0,3 s** · 9,1 s | **4 ms** · 4,9 s | **18 ms** · 3,0 s | **8 ms** · 3,1 s |

(6 s e 9 s misurati dopo la correzione del punto 5 sulla barriera in attesa; gli altri istanti non passano da quel ramo.)

Cioè: **il tasto non resta più muto** (al massimo 0,5 s contro 3,3 s), ma sul banco **la preparazione dura 2-4 s di più**, perché la
grafica software lavora a metà velocità quando il lavoro è a pezzi e le formazioni continuano a disegnarsi. Se tocchi fra ~5 e ~11 s
la scena arriva 2-3 s più tardi del 714; dopo ~12 s la differenza è 0,4-0,5 s (3,0 contro 2,5 s). **Sul telefono non posso
confermarlo**: lì la scheda grafica è vera (il disegno della folla costa poco) e la barriera lascia lavorare processo grafico e filo
principale insieme, quindi la differenza dovrebbe essere minore, ma non l'ho misurata.

Attesa del 703 disegnata: verde 34 ms-1,4 s (1,4 s solo a 1,2 s: lì cade il montaggio della scena, vedi sotto), rosso 26 ms-3,4 s.

## Cosa NON cambia
- Banco (`?cpmtest=1`) senza `__CPM_COMEVERO703`/`__CPM_PRE714`: tutto in un colpo come prima (gate e guardiani invariati).
- Stesse scene, stessi corpi, stessa giacca, stessi programmi compilati prima del fischio; l'ingresso, il salto dell'ingresso e
  l'attesa con curiosità sono quelli del 703/714.
- Rosso `__CPM_NO_G720` = comportamento del 714.

## Guardiano
`npm run tocco-720` (riga della MAPPA `src/12-|src/13-`), verde + rosso, pagine nuove:
PREP (compito più lungo fino a preparazione finita ≤ 1,8 s) · TOCCO (clic vero a 2,5 s: gestito ≤ 1 s, attesa disegnata ≤ 1,5 s,
scena pronta, ingresso che finisce da solo). Esito: **VERDE** (verde: 821 ms · clic 39 ms · attesa 153 ms · playing; rosso bocciato:
«PREP compito di 4834 ms · clic gestito dopo 1914 ms · attesa disegnata dopo 1969 ms»).
Testimone dei pezzi: `window.__CPM_W720={n:0,log:[],pz:[]}` (pezzi per catena, durate, fette della prova).

## Controlli
`node ci-runner.mjs giro tocco-720 avvio-714 avvio-703 tocco3d-219` (+ 17 sentinelle) su 7.999.265: **20/21 verdi**.

- Verdi: tocco-720, avvio-703, mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97.
- **avvio-714: verde alla 2ª prova (instabile).** Il primo rosso era solo «BACK scena non ripreparata al ritorno»: dopo «Indietro» la sonda aspetta 12 s sulle formazioni e la scena non era ancora pronta. Il motivo e' il costo dichiarato sopra (la preparazione a pezzi finisce 2-4 s piu' tardi) sommato al banco carico (il ci-runner fa girare i passi lenti a due a due). Rifatto da solo, a banco libero, 2 volte su 2 verde (pronto prima dei 12 s; tocco→pronto 3,3 s e 2,9 s); il braccio rosso `__CPM_NO_G714` resta rosso. Non ho alzato la sosta della sonda. Se torna rosso una seconda volta va riparato (preparazione piu' veloce), non ripetuto.
- **tocco3d-219: rosso noto**, G3 «compito lungo» su PC in premiazione (531 ms) e festa (366 ms): sono le cerimonie, scene che questo giro non tocca. Il rosso del braccio `__CPM_NO_G219` resta bocciato 6/6.
- Non girati: catena completa e mappa intera (li fa il treno).

## Cosa resta aperto
- **Decisione tua:** sul banco il tasto pronto costa 2-3 s di scena se tocchi fra ~5 e ~11 s. Da collaudare sul telefono: tocco subito
  sulle formazioni (deve rispondere) e tocco dopo 6-8 s (quanto aspetti la scena).
- Voce nuova: restano due blocchi indivisibili sul banco: il montaggio della scena (effetto di `ThreeMatchView`, 0,5-0,8 s: stadio,
  folla, campo) e il primo corpo della formazione (0,8-0,9 s: le clip si misurano al primo corpo, `_mkGestures`/`_aTerra381`).

## Seguito 720b: il tocco si vede subito anche quando arriva presto (PO-950)

Antonio, sulla 7.999.268 (che ha il 714 ma non il 720): «Quando premi il pulsante ingresso in campo ora non riesco a capire se ho premuto davvero».

**Riprodotto.** Guardiano `tocco-720`, braccio rosso (= comportamento della 268): tocco a 1,2 · 2,5 · 5 s dalle formazioni, attesa «Si entra in campo» a schermo dopo **2,7 · 1,6-2,0 · 2,7 s**. Il ramo 720 lo risolveva per il tocco a 2,5-5 s (attesa a schermo in 0,06-0,16 s), **non per il tocco presto**: a 1,2 s l'attesa arrivava dopo **1,0-1,3 s**.

**Causa misurata** (sonda con testimone dei pezzi e dei compiti lunghi): il clic era gestito in 0,14-0,25 s, poi partiva subito il primo pezzo della preparazione (il primo corpo della formazione, 0,6-0,8 s che non si spezza) prima del disegno dell'attesa. Il generatore a pezzi (`_drena720a`) faceva il primo giro senza passare dal controllo del 714 («un dito appena sceso o un'attesa da disegnare: prima il fotogramma»).

**Rimedio** (src/12, `_vuoi720b`): ogni giro del generatore, compreso il primo, cede il fotogramma se c'è un dito giù o un'attesa chiesta e non ancora a schermo (al massimo 40 fotogrammi di fila). Rosso `__CPM_NO_G720B` (solo questo) o `__CPM_NO_G720` (tutto il 720).

| Tocco a 1,2 s dalle formazioni | prima (720) | dopo (720b) |
|---|---|---|
| attesa a schermo dopo il dito | 1,02-1,56 s | **0,29-0,47 s** |
| scena pronta dopo il dito | 12,0-13,2 s | 12,0-12,2 s (uguale) |

**Guardiano.** `tocco-720` ha un terzo caso, PRESTO (tocco a 1,2 s, attesa a schermo entro 700 ms), e un terzo braccio, rosso B (`__CPM_NO_G720B`): verde 466 ms, rosso B 1558 ms (bocciato), rosso 720 sempre bocciato. Esito: TOCCO-720 VERDE.

**Controlli dopo il 720b:** tocco-720 verde · avvio-703 verde · mappa-unica verde · avvio-714 verde (al primo giro intero P3 rosso: l'ingresso è finito oltre i 110 s della sonda; rifatto ING da solo verde a 108,7 s. Sulla base 714 senza questo giro lo stesso caso finisce a 103,9 s: il margine di P3 sul banco è stretto già prima, la durata dell'ingresso non dipende da questo giro). Non rigirata la catena intera del ci-runner.

**Da collaudare sul telefono:** tocco su «Ingresso in campo» appena arrivato sulle formazioni: «Si entra in campo» deve comparire subito. Resta un piccolo ritardo (0,2-0,4 s) se il dito cade proprio durante il montaggio della scena, che non si spezza (voce nuova già scritta sopra).
