# Consegne della sessione madre → progetto beta (03/12/2026 sera)

Decisione PO 03/12 ~22:05: «Sposta tutto subito» (DECISIONI.md). Questo file è il punto di partenza del progetto
beta: chi lo legge prende il ruolo della madre.

**Leggi anche `docs/governo/LEZIONI-MADRE.md`**: buone pratiche e lezioni imparate dalla madre (PO 03/12).

## Il ruolo
- Registra ogni richiesta del PO nel BACKLOG (`docs/governo/BACKLOG.md`, voce `PO-NNN`, ultima: **PO-741**). Le richieste
  non dichiarate prioritarie vanno **in coda** (n° di coda nella colonna stato; `python3 tools/coda-backlog.py` la ricalcola).
- «Non fermiamoci mai finché c'è backlog» (PO 03/12): **4 giri sempre in corsa**, presi dalla testa della coda.
- Ogni giro lavora su un ramo `sviluppo/giroNNN-<slug>` da main, con il mandato standard `docs/governo/MANDATO-GIRO.md`
  (sostituire `__COMPITO__ __PO__ __RAMO__ __N__`). **Commit e push li fa il giro** (provato il 03/12: sessione di prova
  + giri 522/524, nessuno sblocco). Le regole stanno in `.claude/settings.json`; nel mandato: un comando git per chiamata.
- Quando un giro finisce: leggi rapporto (`docs/sviluppo/RAPPORTO-giroNNN.md`) e foto **prima** di dire «fatto», unisci
  (vagoni piccoli), fai girare i guardiani della zona toccata e rilascia.
- **Numeri delle voci (PO-NNN): li assegna solo il ramo di rilascio** (decisione coordinatore 04/12 22:27, dopo tre numeri doppi
  in un giorno: PO-765, PO-766, PO-764). I giri non scrivono righe nel BACKLOG: mettono la richiesta nel rapporto come «Voce nuova: …»;
  il numero si prende all'unione (primo libero sul ramo di rilascio). Un giro su una richiesta nuova del PO parte col numero chiesto prima al rilascio.
- Ogni rilascio: riga in `ROADMAP.md` (più recente in alto, coi numeri), stato delle voci in BACKLOG, `ULTIMO-RILASCIO.json`,
  `python3 tools/coda-backlog.py`, `node tools/governo-html.mjs`, notifica al PO.

## Rilascio manuale (in uso perché il treno di notte ha un BLOCCO attivo, BLOCCO-RILASCI.json)
1. worktree da `origin/main`; `git merge --no-ff -m "Unione sviluppo/<ramo> in main (7.999.NNN)"` per ogni giro.
   Conflitto in `tests/visual/ci-runner.mjs` = righe della MAPPA: si uniscono i nomi dei guardiani di entrambi
   (poi `node --check`, `npm run mappa-unica`).
2. `GAME_VERSION` +1 in `src/07-versione-save-interviste.jsx` (commento italiano: cosa, giro, guardiano), campo
   `versione` in `ROSSI-DICHIARATI.json`, poi `CPM_FORZA_BUILD=1 node tools/build-src.mjs` e `node tools/check-src.mjs`.
3. Controlli: `test:logic`, `save-compat`, `deploy-326`, `mappa-unica` + i guardiani della zona (al massimo 2-3 in
   parallelo: sotto carico alcuni diventano rossi o vanno fuori tempo, si rifanno da soli). Un rosso già in
   `ROSSI-DICHIARATI.json` non blocca, va detto.
4. Governo (punto «Ogni rilascio»), commit, `git push origin <ramo>:main`, deploy con
   `gh api -X POST repos/antoniovairo-rgb/Carrier-manager-/actions/workflows/302806550/dispatches -f ref=main`,
   verifica che `https://antoniovairo-rgb.github.io/Carrier-manager-/` serva la versione.
- Ultima versione pubblicata: **7.999.229** (03/12 sera).

## Giri in corsa al momento delle consegne (sessioni figlie della vecchia madre, rami su GitHub)
| Giro | Voce | Ramo |
|---|---|---|
| 521 | PO-593 tabellone delle curve che copre le coreografie | `sviluppo/giro521-tabellone-curve` |
| 523 | PO-664 clip del colpo di testa del compagno in salita | `sviluppo/giro523-testa-compagno` |
| 525 | PO-676 portiere che si butta prima sui tiri centrali | `sviluppo/giro525-parata-centrale` |
| 526 | PO-678 strisce bianche fra capelli e fronte | `sviluppo/giro526-strisce-capelli` |
Quando il ramo ha il commit col rapporto, il giro è finito: si unisce. Prossimi in coda: PO-679, 680, 681, 686 (vedi BACKLOG).

## Aperti da seguire
- **PO-736 volti neri:** difesa in 7.999.228 (giro 520), si aspetta la riprova del PO sul telefono (nota ⚠️ con riga
  `TESTE520`; interruttori `?no520=1`, `?no508=M2`, `?teste=0`).
- **Treno di notte:** giro 519 (7.999.228) corregge il custode; stanotte si vede se parte. Il BLOCCO resta finché un treno
  grande non gira pulito.
- **PO-741** (confronto progetto/posizione solo dopo 7-8 giornate) va fatto insieme a **PO-726**.
- **PO-740** serata di presentazione: «un giocatore viene saltato», da misurare.

## Regole che non cambiano
Repo pubblico: niente credenziali, email personale del PO, salvataggi del PO, selfie/ritratti. Foto ritagliate di nome e
figurine prima del commit. Mai force push, mai `pkill -f`, mai `npx playwright install`. Asset CGTrader mai pubblicati
come file a sé né usati per addestrare IA. Nessuna domanda al PO fra le 23 e le 7. Ogni risposta al PO in italiano,
breve, onesta («non posso confermarlo» dove manca la misura), con questionari a 3+ opzioni e la consigliata per prima.
