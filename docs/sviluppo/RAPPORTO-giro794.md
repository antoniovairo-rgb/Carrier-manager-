# Giro 794 (PO-1031) — apriPartita780 in tutti i controlli multipagina

Solo controlli (tests/visual). Nessun file di gioco, nessun GAME_VERSION.

## Cosa cambia
- `lib/harness.mjs`: `apriPartita780` accetta anche `pagina` (opzioni complete di `newPage`, es. `deviceScaleFactor`); senza, come prima (`viewport`).
- Adottano `apriPartita780` (pagina sparita all'apertura = riapertura dichiarata, una volta) i controlli che aprono 3 pagine insieme:
  `misura-737` (ramo M737_VERA), `misura-301`, `misura-346`, `misura-367`, `scossa-548`, `righe-cronaca-618`, `festa-537` (solo il percorso provino; la carriera apre una pagina sua), `testa-342`.
- In ognuno il listener `pageerror` e gli `addInitScript` stanno in `prepara` (girano su ogni pagina nuova, anche sulla riapertura); `page` e` ctx` si leggono dall'esito di `apriPartita780`; le chiusure sono protette se l'apertura fallisce.

## Misure (in sessione)
- `node --check` verde su tutti e 8 + harness.
- `misura-737` (M737_VERA=1, 1 apertura): ok, 191 situazioni, 1 clic, 0 riprese.
- `npm run memoria-780`: PASS (verde passa, rosso CPM_NO_G780=1 fallisce).
- `righe-cronaca-618` con 1 partita: apre e gioca fino al fischio (78 s); il «NON GIUDICATO» e' atteso con meno di 3 partite.

## Non girato in sessione
I guardiani completi (festa-537, scossa-548, testa-342, righe-cronaca-618, misura-346) e le sonde misura-301/367: prove pesanti, al trenino su GitHub Actions al push del ramo.

Voce nuova: nessuna.
