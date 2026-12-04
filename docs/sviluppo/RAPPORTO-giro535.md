# Giro 535 · PO-740 — «nella serata di presentazione sembrerebbe che un giocatore viene saltato»

Foto del collaudo: `docs/collaudo-po/228-serata-giocatore-saltato.webp` (7.999.227, telefono, stagione 3, ultimo passo «…e il vostro numero 44»).

## Misura (prima della correzione, main 256668e)
Sonda `tests/visual/misura-535.mjs`, percorso vero della serata (`__CPM_CAREER.apriPresentazione`, corpi CGTrader accesi), quattro salvataggi:
U18 stagione 1, pro stagione 2, pro stagione 3, fixture S12 (`save-190-s12-ovr93.json`).

| salvataggio | pallini | annunci (giocatori + eroe) | corpi in fila | corpi chiamati, in ordine | mai chiamati |
|---|---|---|---|---|---|
| tutti e quattro | 8 | 6 (5 + eroe) | **7** | 0,1,2,3,4,**6** | **#5** |

Il difetto c'è, 4 salvataggi su 4: la fila ha un corpo in più degli annunci, e l'annuncio salta dal quinto compagno all'eroe passando sopra il sesto corpo, che resta in fila senza essere mai chiamato.

## Causa
`PresentationStage3D` (src/16) costruiva la fila con `N = total - 1` corpi. I beat sono: 0 stadio, 1 squadra, 2…total-2 i compagni, total-1 l'eroe, quindi le persone annunciate sono `total - 2`. Il giro 144 aveva già notato che l'ultimo beat portava avanti il corpo N-2 al posto dell'eroe e l'aveva corretto mandando l'ultimo beat direttamente su `HERO = N-1`: il corpo N-2 è rimasto senza beat. Il giro 225 l'ha poi messo per iscritto nell'elenco dei nomi (`…, null, eroe`: «il posto che nessun battito chiama»).

## Cosa cambia
- src/16: la fila ha `N = total - 2` corpi, uno per annuncio (bandiera `_g535`).
- src/18: l'elenco `nomi` passato alla scena non ha più il posto vuoto `null` prima dell'eroe.
- Rosso `window.__CPM_NO_G535`: la fila di prima (un corpo in più, elenco col `null`).

## Cosa NON cambia
Testi e ordine degli annunci (`presBeats`), pallini, scena 2D con la targhetta, camera, saluto, aspetto dei corpi, salvataggio (nessun campo nuovo).

## Guardiano
`npm run serata-535` (riga `src/16-` della MAPPA in ci-runner.mjs; `mappa-unica` verde).
- Verde, 4 salvataggi: pallini 8 · corpi 6 = annunci 6 · chiamati 0,1,2,3,4,5 · nessun corpo saltato, nessun salto.
- Rosso `__CPM_NO_G535`, 2 salvataggi: corpi 7 · chiamati 0,1,2,3,4,6 · saltato #5 · salto «4→6».

## Controlli
- Guardiani della serata: `presentazione-142` verde (corpi 6, aspetti 6 su 6; all'ultimo beat avanza l'eroe #5) e rosso cade · `presentazione-225` verde e rosso si vede · `serata-261` verde, rosso cade su A, B e C · `serata-314` verde, rosso cade · `presentazione-522` verde e rosso si vede.
- Catena completa: `test:vision` ✅ · `test:logic` ✅ · `typing-shortcuts` ✅ · `save-compat` 12/12 ✅ · `replay` ✅ · `career-critical` ✅ · `design-system` ✅ · `validate-situations` 14/14 ✅ (fingerprint 00001505, 0 failure) · `partita-vera` ✅.
- Nota: `presentazione-225` e `career-critical` la prima volta sono stati interrotti dal mio tetto di tempo (non da un rosso); rilanciati da soli, verdi.

Nessun rosso nella catena.

## Cosa resta aperto
- Con la fila più corta l'eroe sta all'estremità destra come prima (era già `HERO = N-1`); la fila è più stretta di 4,6 u. Non ho fatto una foto sul telefono: la resa a schermo la giudica il PO.
