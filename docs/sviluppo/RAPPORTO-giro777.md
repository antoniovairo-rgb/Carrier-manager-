# Rapporto giro 777 (PO-972) — il filtro del secondo push vale anche sul treno di lavoro/: voluto, lo tengo fermo

Ramo: `sviluppo/giro777-filtro-treno-lavoro`. Tocco solo la macchina del treno (commento nel workflow, guardiano statico, riga della MAPPA).

## Verifica
`verifica-guardiani.yml` ha lo stesso `paths-ignore: ['docs/**','**/*.md']` del trenino del giro, quindi, per la regola di GitHub misurata dal
giro 730, un `lavoro/<n>` o `prova/<n>` creato su un commit gia' spinto non apre una corsa. Non l'ho riprovato su rami veri (ho riusato la
misura del 730: stesso meccanismo, stessa sintassi).
## Perche' lo giudico voluto li'
- I `lavoro/<n>` nascono dalla punta di main (nota in `tools/trenino-317.mjs`): un ramo appena nato non ha niente da giudicare.
- Le unioni «Unione sviluppo/… in lavoro/…» sono commit NUOVI, quindi il push parte; il rilascio chiede comunque almeno un'unione dopo main.
- Togliere il filtro farebbe girare il treno anche su push di soli docs/.md. Il caso d'uso reale non lo richiede.
- Se serve una corsa su un commit gia' spinto: avvio a mano (`workflow_dispatch`, tipo trenino o mappa).
Quindi NON ho limitato il filtro ai rami dei giri: il comportamento del treno su lavoro/ e' invariato.

## Cosa cambia
- `verifica-guardiani.yml`: solo commento (nota «giro 777»).
- `secondo-push-730.mjs`: nuova sezione sul treno di lavoro/ (filtro solo documenti · rami lavoro/prova · avvio a mano · concorrenza unica senza annullare · nota). Rosso `CPM_NO_G730=1` ora cade su 7 controlli.
- `ci-runner.mjs`: `secondo-push-730` entra anche nella riga della MAPPA di verifica-guardiani.

## Controlli
`secondo-push-730` verde e rosso · `deploy-326` verde · `trenino-317` verde. Prove pesanti: al trenino su GitHub Actions.

## Da decidere (Antonio)
Se in futuro un `lavoro/<n>` dovesse nascere su un commit gia' spinto e SENZA unioni nuove, il treno non parte da solo: oggi non succede.
Voce nuova: nessuna.
