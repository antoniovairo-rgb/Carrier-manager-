# Giro 817 (PO-1061) — __CPM_FORCE_KIND forza anche il tiro

## Causa misurata
Il gancio di collaudo `__CPM_FORCE_KIND` (7.349, solo `?cpmtest=1`) scriveva il tipo d'esito in `handleAction` (src/15) **dopo** che riquadro, cronaca (`hlOverlay`) e motore avevano già letto il tipo deciso dal gioco. Misura di partenza (kind=`wide`, gi22, corpi GLB accesi, scena forzata): il tiro usciva deviato ma la cronaca diceva «La difesa mura la conclusione» e la ripresa era `ang:false`. Con `saved` il tiro poteva uscire in angolo (misura del giro 814).

## Cosa cambia
- **src/15, `handleAction`**: subito dopo la regola del palo (giro 241), su un'azione fallita e solo con `_SIT_TEST||_CPM_TEST` e `window.__CPM_FORCE_KIND`, `_outKind` (e `_wood` per il palo) prendono il tipo forzato. Da lì in poi riquadro, cronaca, 3D e motore leggono lo stesso tipo. Rosso: `__CPM_NO_G817` (torna il comportamento di prima). Fuori da `?cpmtest=1` o senza il gancio: nessun cambio.
- **tests/visual/misura-642.mjs**: nuovo parametro `kind` (e `CPM_KIND` da riga di comando) che arma il gancio insieme all'esito.
- **tests/visual/angolo-642.mjs**: due passi per braccio. `wide` (il tiro esce, un tocco difensivo = angolo) fino a 2 deviati e usciti; `saved` (solo verde) fino a 1 deviato non uscito. La deviazione resta del gioco (dipende dai corpi), non è forzata.
- **Guardiano nuovo `npm run forza-kind-817`** (gi22, wide e saved, pagina nuova per tipo): riquadro `outKind` = tipo forzato e testo coerente. Riga nella MAPPA (src/15) di `ci-runner.mjs`, `mappa-unica` verde.

## Esiti
- Misura con il gancio (wide, scene 22,145,2,62): 3 scene su 4 deviate e uscite in angolo (`corner:home`, riga «🔀 Deviazione … calcio d'angolo»); la quarta «lontano» (nessun difensore sulla linea).
- **angolo-642: 3 giri su 3 ✅ (verde + rosso)**, nessun «non giudicato». Per giro, verde: 2 deviati e usciti + 1 deviato non uscito; rosso: 2 deviati e usciti.
- **forza-kind-817 ✅**: verde wide→«Occasione mancata», saved→«Tentativo respinto»; rosso `__CPM_NO_G817`: saved→«Il difensore si oppone» (testo che non dice la parata).
- `build-src` + `check-src` ok; `mappa-unica` ✅.

## Non girato
Catena completa e gate 14/14: non girati qui (prove lunghe lasciate al treno su GitHub Actions, come da regole del progetto). Il cambiamento è sotto `?cpmtest=1`, ma tocca src/15: **non posso confermare** l'assenza di regressioni sugli altri guardiani che usano `__CPM_FORCE_KIND` (portiere-223/265/295, misura-367, esiti-241, difesa-343, …) finché il trenino non li ha giudicati: ora il testo e il motore seguono il tipo forzato, prima no.

## Aperto
- La resa di angolo-642 dipende ancora dai corpi (circa 3 scene su 4 con `wide` deviate): il tetto di 36 scene lo copre, ma non posso garantire zero «non giudicato» in assoluto (3 giri su 3 misurati, nessun fallimento).

**Voce nuova:** nessuna.
