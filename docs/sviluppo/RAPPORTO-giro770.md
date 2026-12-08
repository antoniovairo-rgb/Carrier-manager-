# Giro 770 (PO-970): fixture-727 nella MAPPA

**Voce nuova:** nessuna. Compito assegnato dal treno: il guardiano `fixture-727` non aveva una riga nella MAPPA di `tests/visual/ci-runner.mjs`.

## Causa misurata
- `grep` su `tests/visual/ci-runner.mjs` non trova alcun riferimento a `fixture-727` / `fixture-pulita-727`: il guardiano esiste (`npm run fixture-727`, script in `tests/visual/package.json`) ma nessuna riga della MAPPA lo contiene.
- Il guardiano legge solo `tests/visual/fixtures/save-*.json`: è un controllo sui salvataggi di prova, quindi il gruppo di file che già lo riguarda è quello del salvataggio, cioè la riga `save-compat` (`src/19-`, migrazione in `src/17` e caricamento).

## Cosa cambia
- `tests/visual/ci-runner.mjs`: una sola voce aggiunta, `'fixture-727'`, nella riga `save-compat` della MAPPA, subito dopo `save-compat`, con commento `[giro 727 PO-864]` e il nome del rosso (`CPM_NO_G727=1`).
- Nessuna riga nuova della MAPPA, nessuna modifica al guardiano, nessuna soglia toccata.

## Cosa NON cambia
- `GAME_VERSION`, `main`, `docs/governo`, `ROSSI-DICHIARATI.json`, `package.json`: invariati.
- Il guardiano `fixture-727` in sé: invariato.

## Esiti dei controlli (misurati su questo ramo)
- `node mappa-unica-308.mjs` → ✅ verde col verde, rosso con la mappa vecchia (atteso).
- `node fixture-pulita-727.mjs` (braccio verde) → exit 0, `FIXTURE-727 VERDE`, giudicati 4/6.
- `CPM_NO_G727=1 node fixture-pulita-727.mjs` (braccio rosso) → exit 1, `FIXTURE-727 ROSSO: save-190-s12-ovr93.json`. Il rosso cade come previsto.

## Dichiarato, non giudicato
- Il guardiano giudica 4 salvataggi su 6: due risultano non giudicati; nel log del braccio verde ne compare uno, `save-c177-s5w20.json` («senza calendario, non giudicato»), e non ho verificato il secondo. È il comportamento già presente nel guardiano, non è una novità di questo giro e non lo cambio.

## Cosa resta aperto
- Nulla per questo giro. Se il PO vuole che i due salvataggi «non giudicati» diventino giudicati, è un lavoro a parte sui fixture, non nel perimetro di PO-970.
