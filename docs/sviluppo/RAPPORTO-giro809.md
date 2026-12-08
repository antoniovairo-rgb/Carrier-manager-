# Giro 809 (PO-1053) — estratti-808 esteso a tutte le sonde che valutano codice

**Modello usato:** Sonnet 5.5 (controlli e script; non tocca `src/`).

## Il problema
Il giro 808 ha guardato i due blocchi che il modello analitico estrae e valuta con `eval`. La stessa classe di difetto (un nome che nel gioco vive in cima al sorgente, assente nel sandbox della sonda → «X is not defined» solo quando quel ramo gira, o `null` in silenzio se c'è un `try/catch`) può stare in ogni sonda di `tests/visual` che valuta codice.

## Censimento (43 file, non 25)
Ricerca ricorsiva di `eval(` · `new Function(` · `vm.runIn…/Script` in `tests/visual` (esclusi `node_modules`, `out`, e le chiamate Playwright `$eval`/`$$eval`, che sono selettori e non valutano codice; `albo-122`, `foto-320`, `scorri-113` sono lì per quello). 29 file attivi + 14 in `archivio/` + 1 test in `test/logic/`.

| Esito | File |
|---|---|
| **pulito**, testo ricostruito e letto (nessun nome libero) | bassi-155, seguiti-159, europa-661, europa-765, coppa-666, finestra-230, gioca-188, momento-185, nomi-salvati-190, scelte-197, rincorsa-144, testa-motore-143, provino-schermate, parata-legibility-test (su `about:blank`: nessun nome del gioco), npd-756, impulsi-contesto-test, ci-treno-308, mappa-unica-308, controlli-lunghi-541/557 (vm), lib/macchina-690, lib/tocco-213 e lib/banco-v2 (i testi che passano i chiamanti), archivio/ledger-club, sim-hero-stats, kit-diversity |
| **sporco → corretto nella sonda** | `conferenza-192` (le `cond` in riga leggono `CLUBS`, `LEAGUE_PAIRS`, `_primaCasa77`, `gradimentoOk409`, `ordinaClassifica259`; il filtro non le chiama, quindi nessuno se ne accorgeva) · `test/logic/indice-primavera-163` (`_ovrToWageWeekly133`, `hashStr`, `seededRng`) · `archivio/club-project-variety` (`confronto530`, `ordinaClassifica259`, dentro un `try/catch` che dava `null` in silenzio) · `archivio/serial-pacing` (`titoloAllievo359`, stesso schema). Ora i nomi esistono (stub dichiarati con la ragione) |
| **difetto vero nel sorgente, fuori ambito** | `src/14-motore-possesso.jsx` r.1747: `case 'fallo': if(!e.daFuorigioco…` legge `e`, che lì non esiste (il parametro è `d`). Lo vede `catene-possesso` (che valuta l'intero file). `registra()` ha `try/catch → return false`, quindi dal codice letto il conteggio dei falli di **squadra** nel tabellino non avanza (non misurato in partita). Il guardiano lo dichiara in `NOTI` e diventa rosso quando viene corretto (per ricordare di toglierlo) |
| **già rotta di suo** (archivio, non corretta) | `archivio/rivale-patto-variety`: cerca `const _ang=[],_myS=p.goals\|\|0,…` ma il gioco ora scrive `…=(typeof leagueGoalsOf==="function")?…` (src/18 r.4130); la sonda esce «blocco angoli non trovato» prima di valutare |
| **pulito per costruzione** | 10 sonde `archivio/*-sonda` + `_festa47-foto`/`_gala-foto` (`new Function(process.env.CPM_INIT)`: il testo lo scrive chi lancia) · `clip-180` (GLTFLoader di `node_modules`, terzi) |
| fuori ambito | `tools/gen-pwa-icons.mjs`, `tools/trenino-317.mjs`, `tools/durate-guardiani-308.mjs`, `tools/rohr-180/scarto-203.mjs`: usano `eval`/`new Function`/`vm` ma stanno in `tools/`, non in `tests/visual` (non letti) |

## Cosa c'è ora
- `tests/visual/estratti-809.mjs` (`npm run estratti-809`): statico, ~5 s, senza browser. (1) **Censimento**: un file nuovo che valuta codice senza voce è rosso; una voce senza più il suo `eval` è rossa. (2) Per ogni voce ricostruisce il testo che la sonda valuta (stessa fetta, stesse sostituzioni) e legge i nomi liberi con Babel; le **ancore** della voce devono stare ancora nella sonda, altrimenti la voce è scaduta (= rosso). (3) Confronta con ciò che il sandbox offre: parametri della Function, globali di node, globali del browser, nomi in cima ai sorgenti `src/*.jsx` se il testo gira nella pagina del gioco (1.699 nomi), solo i builtin di JS se gira in un contesto vm, `about:blank` senza i nomi del gioco per `parata-legibility`.
- Rosso: `CPM_NO_G809=1` (4 voci diventano rosse senza i nomi che la sonda mette nello scope) più prova dell'analizzatore su un nome inventato. Provato a mano anche togliendo uno stub dalla sonda corretta: la voce esce rossa.
- Riga nella MAPPA (`ci-runner.mjs`): `src/NN-` · le sonde censite · il guardiano → `estratti-809`.

## Misure
`estratti-809` verde 5,5 s · rosso visto · `npm run test:logic` 51/51 · `conferenza-192` verde · `mappa-unica` verde · `deploy-326` verde. `mappa-stretta-328` non giudicabile: clone shallow (la prova B è incompleta, lo dice lui).

## Non girato
Gate 14/14, `partita-vera` e catena completa: il gioco non è toccato (script di test, un guardiano e la MAPPA); il treno giudica il push. Limite dichiarato: il guardiano ricostruisce il testo **replicando** la fetta di ogni sonda; se una sonda cambia il modo di tagliare ma conserva le ancore, la voce resta verde su un testo diverso (le ancore sono scelte sulle righe del `new Function`/`eval` per ridurre il rischio).

Voce nuova: correggere `src/14-motore-possesso.jsx` r.1747 (`e.daFuorigioco` → `d.daFuorigioco`) e misurare in partita se i falli di squadra del tabellino avanzano; poi togliere `NOTI['catene-possesso.mjs']` da `estratti-809`.
Voce nuova: valutare se le sonde che passano testi a `page.evaluate` come funzioni (centinaia, senza `eval`) meritano la stessa lettura dei nomi liberi contro i nomi del gioco.
