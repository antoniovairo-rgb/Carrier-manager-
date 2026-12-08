# Giro 753 (PO-997) — trenino-317: fetch mirato di db4da95 sui cloni corti

Base: `sviluppo/giro751-sonda-d-senza-ultimo` (47b2b6c3). Ramo: `sviluppo/giro753-fetch-db4da95`.

## Causa
Il controllo H (giro 360) legge `tests/visual/package.json` da `db4da95` e dal suo primo genitore. Su un clone corto
(shallow, come nei thread) quei commit non ci sono: «commit db4da95 non raggiungibile» → rosso, senza giudicare nulla.

## Cosa cambia (solo `tests/visual/trenino-317.mjs`, sezione H)
- Se i due commit mancano: `git fetch --depth=2 --no-tags --no-write-fetch-head origin <SHA intero di db4da95>`, poi il controllo.
- Se il fetch non riesce e il banco e' corto: riga «⚪ NON GIUDICABILE SU CLONE CORTO», non conta come rosso.
- Su un clone con storia intera senza il commit resta rosso come prima.
- Rosso del giro: `CPM_NO_G753=1` (niente fetch, comportamento di prima).
- `git show` del controllo non stampa piu' «fatal: invalid object name» sul terminale.

## Cosa NON cambia
`tools/trenino-317.mjs`, gli altri controlli, src/, GAME_VERSION, docs/governo, MAPPA (trenino-317 copre gia' il suo file).

## Esiti (cloni corti nuovi, `--depth 5`, senza db4da95)
| Braccio | Controllo db4da95 | Guardiano |
|---|---|---|
| verde (origin GitHub) | fetch riuscito, caso giudicato ✅ | ✅ VERDE |
| rosso `CPM_NO_G753=1` | ❌ non raggiungibile | ❌ 1 rosso |
| origin irraggiungibile (fetch fallito) | ⚪ non giudicabile su clone corto | 1 rosso, ma e' «piano di ci-treno-308: tipo ?», che con l'origin finto non trova main: non e' di questo giro |
Banco di lavoro (clone corto del thread): ✅ VERDE, ~45 s.

## Non girati
Sentinelle del trenino, `rilascio-312`, `rilasci-546`, `mappa-unica` (cambio al solo file della sonda, nessuna riga di mappa toccata).
