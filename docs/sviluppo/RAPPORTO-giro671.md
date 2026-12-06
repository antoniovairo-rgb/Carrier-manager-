# RAPPORTO giro 671 — PO-865: il giro pusha, GitHub giudica

Decisione PO 6/12 00:35 (scheda della valutazione «GitHub Actions e token», opzione 1).

## Cosa cambia
- **Nuovo workflow `.github/workflows/trenino-giro-671.yml`** (il treno `verifica-guardiani.yml` NON è toccato): parte al push di
  `sviluppo/**` e `claude/**` (esclusi push di soli `docs/**` e `*.md`), e a mano.
  - Concorrenza **per ramo** (`trenino-giro-${{ github.ref }}`, annulla la corsa vecchia dello stesso giro), separata dal gruppo del treno.
  - Guardiani: scelta del giro 317 (`tools/trenino-317.mjs`) con base = antenato comune con `origin/main`: righe della MAPPA toccate + 17 sentinelle.
    Un file senza riga NON fa partire la mappa intera: si giocano righe toccate + sentinelle e il file è dichiarato «non giudicato».
  - **Posti**: al massimo 4 macchine; il piano conta le macchine delle altre corse attive (treno = 18 appena è in corsa, un altro
    giro = 4, il resto = job vivi) e prende `min(4, 20 − 2 − occupate)`. Zero posti = non gira niente e lo dichiara (rilancio a mano).
  - **Capacità**: misurato sulla mappa vera, un giro su src/12 sceglie 175-177 guardiani (~1.315 min di banco, ~9 ore su 4 macchine);
    src/19 199. Il trenino gioca al massimo 60 min di banco per macchina: prima i guardiani del giro, poi le sentinelle, poi gli altri
    dal più corto; il resto è **rimandato al treno grande** e dichiarato «non giudicato» (= rosso). Esempio src/12: 77 giocati, 100 rimandati.
  - **Esito in una chiamata**: `gh api repos/antoniovairo-rgb/Carrier-manager-/commits/<sha>/statuses` → un contesto `giro/<guardiano>`
    per guardiano (verde = success · rosso nuovo = failure · rosso noto da `ROSSI-DICHIARATI.json` **di main** = success «rosso noto» ·
    non giudicato = failure), `giro/file-non-coperti`, `giro/rimandati-al-treno-grande` e il riassunto `trenino-giro`
    (success solo senza rossi nuovi, non giudicati, file scoperti o rimandati). Artifact `esito-giro` con scelta e riepilogo completo.
  - La corsa non fallisce per un rosso (niente mail «Run failed»). Nessun tag, nessun commit, `contents: read`.
- `tools/giro-671.mjs` (logica pura: posti, capacità, stati) · guardiano `npm run giro-671` (riga nuova nella MAPPA) ·
  `deploy-326` sezione F (il trenino del giro resta fuori dai 2 posti riservati).

## Cosa NON cambia
Treno, trenino di `lavoro/**`, treno grande, rilascio automatico, blocco, docs/governo, GAME_VERSION, gioco.

## Controlli
- `npm run giro-671` VERDE (36 controlli) · `CPM_NO_G671=1` ROSSO (22 falliti) · braccio rosso interno sempre giocato
  (contando i soli job vivi, treno nel piano + giro = 22 macchine > 18).
- `npm run deploy-326` VERDE. Il suo braccio rosso (`CPM_NO_G326=1`) in questo clone corto muore su `git show c0dd9cf` (commit
  assente): esce comunque ≠0, ma non è una prova pulita.
- `npm run mappa-unica` VERDE.
- `npm run trenino-317` ROSSO 1 («commit db4da95 non raggiungibile»): identico su main senza le mie modifiche (clone corto).
- Catena del giro: tocco solo macchina del treno (nessun file di gioco), quindi guardiani statici.

## Prova su un push vero
Corsa 47590158295 (push di `claude/project-thread-qyylve`, commit del giro): **18 min 19 s** dal push alla fine (00:53:16 → 01:11:35 UTC).
Piano 1 min 12 s; 19 guardiani in 5 parti, 4 macchine insieme (la quinta è partita alle 01:00:37, quando si è liberata la prima); corsa «success»
(nessuna mail «Run failed»). Stati del commit letti con una chiamata `gh api …/commits/<sha>/statuses`: 20 contesti.
Esito: **17 verdi · 1 rosso nuovo · 1 rosso noto · 0 non giudicati** → `trenino-giro` failure.
- rosso noto: `render-3d-023` (in `solo_runner` di ROSSI-DICHIARATI di main) → riconosciuto come noto.
- rosso nuovo: `battito-264` (437 s): «verde: PASSA / ROSSO: NON CADE — il guardiano e' cieco» sul runner. Il giro non tocca il gioco:
  è un difetto del guardiano sul runner, non di questo giro; non è in ROSSI-DICHIARATI ne' in BLOCCO-RILASCI. Voce nuova: battito-264 cieco sul runner.
Il push dello stesso commit su `sviluppo/giro671-trenino-al-push` non ha aperto una seconda corsa (stesso commit già giudicato; causa non verificata).

## Aperto
- `battito-264` rosso sul runner (braccio rosso che non cade): da dare a un giro.
- Il giro usa `claude/project-thread-qyylve` (ramo assegnato alla sessione); il workflow copre anche `sviluppo/**`.
- Residuo dichiarato: due giri che pianificano nello stesso istante si vedono a vicenda come 4 (prudente); il conto può sbagliare
  solo se un'altra corsa parte fra il piano e l'avvio delle parti.
- Il passo del rilascio (DECISIONI, ROADMAP) lo scrive il treno.
