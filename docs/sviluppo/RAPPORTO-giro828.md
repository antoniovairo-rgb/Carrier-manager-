# Giro 828 (PO-1070) — il gancio `__CPM_FORCE_KIND` forza l'esito, non solo il tipo

## Misura (sonda `tests/visual/misura-828.mjs`, GLB acceso, pagina nuova per tipo)
- **Esito fallito + tipo forzato** (dopo il giro 817): scene di tiro gi0, 10, 20 × wide/saved/post: riquadro, tipo del 3D (`__CPM_DISPATCH.kind`) e bersaglio dell'arco coerenti in **8 su 8 giudicate** (wide: |z| oltre i pali; saved: dentro; post: 3,7). Una scena (gi10 wide) non ha prodotto il dispatch: non giudicata.
- **Esito riuscito + tipo mancato forzato**: gi0 e gi61 con wide/saved → tipo del 3D = wide/saved ma **post-arco `in_net`** (l'arco andava in rete). Toccate **3 su 3 giudicate** con questa combinazione; non ho eseguito il censimento di tutte le 131 scene di tiro (stima: la combinazione è generale, perché dipende solo da `ok=true` + tipo mancato, non dalla scena).

## Correzione (src/15, `handleAction`, solo `_SIT_TEST||_CPM_TEST||_CPM_REVIEW`)
Con `__CPM_FORCE_KIND` di un tipo mancato (saved, blocked, wide, post, intercepted, out, corner, dispossessed, fouled, overhit, offside, missed, lost, stopped, deflected_out, shielded_out) e `ok` vero, l'azione diventa fallita. I tipi di riuscita (chance, win_freekick, goal) restano. Fuori da `?cpmtest=1` nulla cambia. Rosso: `__CPM_NO_G828`.

## Guardiano
`npm run forza-kind-828` (gi0, gi61 × wide, saved con FORCE_OUTCOME=success): verde = ok falso, tipo uguale nel riquadro e nel 3D, arco non in rete. Riga nella MAPPA (src/15) di `ci-runner.mjs`. Il guardiano 817 non è toccato.

## Non girato
Catena completa, gate 14/14 e gli altri guardiani che usano `__CPM_FORCE_KIND` con esito riuscito (banco-248, esiti-241, c178-graf-hl): al trenino su GitHub Actions. **Non posso confermare** che nessuno di loro passi riuscito + tipo mancato di proposito.

**Voce nuova:** nessuna.
