# Rapporto giro 730 (PO-874) — il trenino non riparte sul secondo push dello stesso commit

Ramo: `sviluppo/giro730-trenino-secondo-push`. Tocco solo la macchina del treno (workflow + guardiano statico): nessun file di gioco.

## Causa misurata
Non e' la concorrenza (il gruppo e' per ramo, `trenino-giro-<ref>`) e non e' GitHub che «ricorda» un commit gia' giudicato.
E' il **filtro dei percorsi** (`paths-ignore`) del workflow: per un ramo NUOVO GitHub calcola i file cambiati dai commit spinti
(«two-dot diff against the parent of the ancestor of the deepest commit pushed»); se il commit esiste gia' nel repository i commit
spinti sono zero, la lista dei file e' vuota e la documentazione dice «If there are no files changed, the workflow will not run»
(docs.github.com, Workflow syntax → Git diff comparisons).

Prova su quattro rami di prova, stesso workflow svuotato (un solo `echo`), trigger e concorrenza identici a quelli veri:

| ramo | commit | filtro percorsi | corsa |
|---|---|---|---|
| sviluppo/prova730-a | 1b727e8f (nuovo) | si' | 47931953916 |
| sviluppo/prova730-b | 1b727e8f (gia' spinto) | si' | **nessuna** (attesa > 2 min) |
| sviluppo/prova730-c | c2027ccc (nuovo) | no | 47932134721 |
| sviluppo/prova730-d | c2027ccc (gia' spinto) | no | 47932217138 |
| sviluppo/prova730-b, avvio a mano | 1b727e8f | si' | 47932511213 (workflow_dispatch) |

Togliendo solo il filtro, il secondo ramo riparte: la causa e' quella.

## Decisione: comportamento voluto (dichiarato nel workflow)
L'esito del trenino sono gli **stati del commit** (sha), non del ramo: il secondo ramo vede gia' gli stati della prima corsa, e una
seconda corsa pagherebbe fino a 4 macchine per la stessa risposta. Togliere il filtro avrebbe anche un costo nascosto: ogni push di
soli rapporti (docs/, .md) aprirebbe una corsa che, con `cancel-in-progress`, annullerebbe quella del codice sullo stesso ramo.
Se il commit non ha stati (prima corsa annullata o mai partita) si rilancia a mano sul ramo:
`gh api -X POST repos/<repo>/actions/workflows/trenino-giro-671.yml/dispatches -f ref=<ramo>` (provato, corsa 47932511213).

## Cosa cambia
- `.github/workflows/trenino-giro-671.yml`: solo commento (causa, prova, comando di rilancio). Trigger, filtri e job invariati.
- Guardiano statico `npm run secondo-push-730` (riga della MAPPA del giro 671): filtro solo sui documenti · concorrenza per ramo ·
  esito sugli stati del commit · avvio a mano presente · nota col comando di rilancio. Rosso `CPM_NO_G730=1` (workflow alterato dal banco).

## Cosa NON cambia
Nessun file di gioco, nessun GAME_VERSION, niente docs/governo. `verifica-guardiani.yml` (lavoro/**, prova/**) ha lo stesso filtro e
quindi lo stesso comportamento: un ramo lavoro/ creato su un commit gia' spinto non fa partire il treno. Non l'ho toccato.

## Controlli
- `secondo-push-730`: verde (6/6) · rosso con `CPM_NO_G730=1` (4 caduti, esce 1).
- `giro-671` verde · `deploy-326` verde · `mappa-unica` verde.
- Rami di prova `sviluppo/prova730-a/b/c/d` NON cancellati: `git push origin --delete` rifiutato dal proxy della sessione
  («RPC failed; HTTP 403 curl 22 The requested URL returned error: 403»). Da cancellare (madre o `pulizia-rami.yml`).

## Aperto
- Voce nuova: un ramo `lavoro/` creato su un commit gia' spinto non fa partire il trenino del treno (stesso filtro). Oggi le unioni
  creano commit nuovi, quindi non l'ho visto accadere; da decidere se serve un avvio a mano automatico nel rilascio.
