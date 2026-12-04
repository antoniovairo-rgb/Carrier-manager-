# Giro 582 — PO-758: gli interventi difensivi «fatti da noi»

Domanda del PO (04/12 17:17): «ci sono anche nuovi gesti da migliorare? ad esempio esultanze, finte, cross, passaggi, interventi
difensivi?». Voce del censimento PO-754 → PO-758.

Ramo `sviluppo/giro582-difesa`, creato da `sviluppo/giro579-scivolate` (main 7.999.248 + scivolate del giro 381). Per avere la funzione
`_sterzata570` (con la tabella delle chiavi come parametro) il ramo **contiene l'unione di `sviluppo/giro578-velo-tacco`** (giri 570, 572,
575, 576, 578): primo commit «unione del giro 578 (con 570-576) sulla base del giro 579». Conflitti solo nella MAPPA di `ci-runner.mjs` e
in src/12 sulla riga di `_mkGestures`: risolti tenendo il 578 e riapplicando a mano le tre modifiche del 579 (build «ricomposto», check-src
verde). **Da unire dopo il 578.** Il giro 577 (esultanze) non è dentro.

## Causa misurata (prima)
Nel codice (tabella `GESTI`, mappe di `_mkGestures`) e coi provini sul corpo del gioco (`provini-582.mjs`, misure in cm):

| gesto | clip prima | cosa si vedeva |
|---|---|---|
| contrasto in piedi (`standTackle`, chiesto dal motore del possesso per il duello «in piedi» e per la pressione) | `tackle` | una scivolata: busto inclinato 62° in media, piede d'appoggio fino a 160 cm da terra (il corpo si ribalta) |
| intervento in allungo (`lunge`: intercetta, anticipo, deviazione, tackle in corsa — 29 azioni) | `kick` (il TIRO) | piede che calcia a 46 cm da terra, busto all'indietro (-15°), clip di 0,46 s |
| pressing (`press`, 43 azioni) e chiamata (`call`, 8 azioni) | nessuna | solo corsa |

## Cosa cambia (solo src/12 + strumenti)
1. **Blocco `DIFESA582-INIZIO/FINE`** (dopo il velo 578): tabelle `CHIAVI582` per la funzione della sterzata, `_fermo582` (prima posa di
   `idle` tenuta ferma), `_ripeti582` (corsetta `jog` due volte), `_terra582` (il bacino scende di quanto il piede più basso sta sopra la
   stessa misura nella base allo stesso istante: le gambe piegate non alzano i piedi, invariante del giro 366), `_difesa582` (le quattro
   clip, destra e specchiata).
   - `contrasto582` (posa ferma, 1,5 s): carica, la destra entra davanti e di traverso col piatto (punta in fuori), busto basso, braccia larghe.
   - `allungo582` (posa ferma, 1,5 s): l'appoggio si piega fino in fondo, la destra si allunga in avanti raso terra, busto proteso.
   - `pressing582` (corsetta, 1,42 s): la corsa resta; busto basso, ginocchia più piegate, braccia larghe.
   - `chiamata582` (corsetta, 1,42 s): la corsa resta; braccio alzato in avanti a indicare.
2. `_mkGestures`: le tre mappe passano `_b582:[idle, jog]`; le clip diventano i gesti `contrasto/allungo/pressing/chiamata` (specchi in
   `av._gDifL582`). `_scegliGesto23`: chi chiede `standTackle` riceve `contrasto`; il mancino (eroe) usa lo specchio. La vecchia azione
   `tackle` resta in `out.standTackle` così la riparazione del giro 381 la vede ancora (alla prima stesura non la vedeva più e
   `scivolate-381` diceva «testimone assente»: corretto).
3. Tabella `GESTI.tackle`: `lunge → allungo`, `press → pressing`, `call → chiamata`. Scivolata (`slide`, base) invariata.
4. Testimone `__CPM_SCIV381` (giro 381): conta anche le clip `…582` (sola lettura). Nuovo testimone `__CPM_G582S` (solo `__CPM_REC`).
5. Rosso `__CPM_NO_G582`: tutto torna com'era (standTackle = scivolata, lunge = tiro, press/call senza gesto).

## Misure (dopo)
Provini (verde, destro / specchiato): contrasto piede davanti 54 / 54 cm, di traverso 19,5 / 15,7, punta in fuori 40° / 33°, piede a
14,5 / 9,4 cm da terra al massimo dell'avanti · allungo piede davanti 78,5 / 78 cm a 4 / −3 cm da terra, bacino giù 42 / 47 cm, busto
in avanti 17° · pressing busto 9,3° (corsetta −3,6°), distanza fra le mani 89 cm (corsetta 44) · chiamata mano 7 / 14 cm sopra la testa
(corsetta −31). Nessun vertice sotto il prato oltre 1,8 cm. Foto prima/dopo: `docs/sviluppo/giro582/prima-dopo-*.jpg`.

Partita (corpi accesi, teatro acceso, gi31/gi33, esito ok e fallito): 6/6 azioni montano il gesto nuovo (intercetta di piede → allungo582,
copri la linea → pressing582, chiama il portiere → chiamata582); nel rosso 0/6.

**Piede sul pallone in scivolata (punto lasciato aperto dal 579).** Eroe, «Scivolata netta» gi31: distanza minima fra le ossa del piede e
il centro del pallone 0,28-0,35 u in quattro esecuzioni (raggio del pallone 0,20; l'osso del piede sta dentro la scarpa): il piede arriva
**a contatto o a pochi centimetri**. Non posso confermare il contatto esatto (si misura l'osso, non la suola). Avversari in scivolata
(scene di `scivolate-381`): minimo 2,6-2,9 u, mediana 6-7 u: **le loro scivolate non arrivano al pallone**. Allungo dell'eroe: minimo
0,58-0,92 u, cioè il piede allungato passa a 0,4-0,7 u dal pallone. Questi ultimi due dipendono da dove il motore mette pallone e corpo,
non dalla clip: restano aperti.

## Controlli girati
- `difesa-582` (nuovo, in MAPPA riga src/12|src/13): **verde** (A, B, C) e **rosso** (A, B, C rossi, 0 non giudicate). 315 s.
- `scivolate-381`: verde + rosso (dopo la correzione del punto 2).
- `gesto-vocabolario`: verde (attese aggiornate: lunge → allungo, press → pressing, call → chiamata).
- `test:logic`: verde. `mappa-unica`: verde col verde, rosso con la mappa vecchia. `check-src`: verde.

## Non girati (dichiarato)
Gate `validate-situations`, catena completa, `difesa-343`, `volano-366`, `velo-578`, `sterzata-570`, `partita-vera`: li fa il treno.
Gli avversari che chiedono `standTackle` passano dallo stesso `_scegliGesto23`, ma in scena non ne ho osservato uno: per loro la
verifica è solo sul testimone (`__CPM_G582S`), **non posso confermarlo** a schermo.

## Cosa resta aperto
- Allungo e scivolate degli avversari: il piede non arriva al pallone (numeri sopra) → posizione del corpo rispetto al pallone, materia
  del motore.
- `rohr-defending-01` non usata (scelta: gesti fatti da noi, come chiesto).
- Le pose sono a giudizio del PO sulle foto: ogni gesto è una riga in `CHIAVI582`, si ritocca senza altro codice.
- GAME_VERSION e docs/governo non toccati.
