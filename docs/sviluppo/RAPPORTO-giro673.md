# Rapporto giro 673 — PO-819: l'obiettivo del procuratore resta a +€0

Ramo `sviluppo/giro673-obiettivo-procuratore`, base main 7.999.262. GAME_VERSION e docs/governo non toccati.

## Si riproduce in una carriera vera? Sì

Salvataggio S12 (`fixtures/save-190-s12-ovr93.json`, carriera giocata, pro, stagione 12), scheda vera del procuratore,
nessuna iniezione di stato sul piano. Clic veri: «Cambia procuratore» → «Chiudo il rapporto» → «Scelgo lui».

| momento | riga della scheda (main) |
|---|---|
| prima del cambio | «Ti porto da €157,5 mln a €170,1 mln» · −€40,5 mln su +€12,6 mln |
| subito dopo il cambio | «Ti porto da €117 mln a €126,3 mln» · **+€0** su +€9,4 mln |
| dopo che il valore cambia | la base si sposta col valore · **+€0** di nuovo |

Il percorso che ci porta in una carriera normale è il **cambio di procuratore da professionista** (catalogo e ingaggio).
Una carriera che passa da U18 a pro senza cambiare procuratore **non** ci cade: il passaggio pro e il cambio di
stagione scrivono il piano con la funzione giusta. La carriera creata a metà stagione dal banco ci cade per
l'altro percorso (procuratore di default dato da `useEffect` dopo la migration).

## Causa misurata

`agentHirePatch` (src/06, funzione globale) scriveva `agentPlan:(typeof agentPlanFor==="function")?…:null`, ma
`agentPlanFor` è una `const` **dentro** `CareerApp` (src/18): da src/06 non è mai visibile, quindi ogni ingaggio
scriveva `agentPlan:null`. La scheda, trovando il piano vuoto, lo ricalcolava a ogni disegno dal valore di oggi
(base = valore attuale → guadagno sempre 0). La migration lo riparava solo al caricamento successivo.

## Cosa cambia

- src/06: formula unica `calcPianoAgente673` + `pianoAgente673` (solo pro, come la migration); `agentHirePatch` la usa.
- src/18: `agentPlanFor` delega alla formula unica (stessa formula di prima, nessun numero cambia); rete di sicurezza
  `useEffect`: un pro con procuratore e senza piano della stagione lo riceve **una volta**, sul valore di quel momento.
- Rosso `__CPM_NO_G673` = comportamento di prima (piano nullo, niente rete).

## Cosa NON cambia

- Formula del piano (moltiplicatori per età), verdetto di fine stagione, passaggio pro e cambio stagione.
- U18: nessun piano scritto all'ingaggio (com'era); il cambio stagione U18 continua a scriverlo come prima.
- La scheda tiene il suo ripiego di calcolo per sicurezza.

## Guardiano `npm run procuratore-673` (riga `src/0[0-8]-` della MAPPA)

Stesso salvataggio, clic veri sul cambio, poi valore +2 mln, poi piano tolto.
- verde: piano scritto alla firma (base 116,95 · obiettivo 126,31), base ferma dopo la salita, riga «+€2 mln su +€9,4 mln»; rete: piano riscritto per la stagione 12.
- rosso (`__CPM_NO_G673`): piano nullo in tutti e tre i momenti, riga «+€0 su +€9,5 mln».
Esito: ✅ verde + rosso.

## Controlli

`node ci-runner.mjs giro procuratore-673 procuratore-253 agent-relation career-invariants career-sim stab-nat-trigger tripath-chokepoint`
→ **24/24 verdi** su 7.999.262 (con le 17 sentinelle: mappa-unica, test:logic, save-compat, replay, migrazione-194,
design-system, tema-unico, griglia-mobile, career-critical, battito-264, partita-vera, render-3d-023, tunnel-285,
home-298, web-237, gk-dive-sync, schermate-97). `build-src` + `check-src` verdi.

Non girata: la catena `carriera` intera (217 guardiani, ore di banco). La mappa intera la gira il treno.

## Aperto

- Dopo un cambio di procuratore a metà stagione la base del piano è il valore al momento della firma (scelta mia:
  il nuovo procuratore parte da dove ti trova). Non posso confermare che sia l'intenzione del PO.
- Voce nuova: il ramo «Sprint 26B» (src/18, `hasAgent:true` col 10% a settimana) oggi non scatta più perché il
  procuratore c'è dal primo giorno; è codice morto, da togliere o da dichiarare.
