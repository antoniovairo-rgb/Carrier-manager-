# Giro 767 — PO-958: braccio rosso di angolo-653

## Causa
Il braccio rosso giudicava due cose: `rinv` (la scena pronta ha aspettato: il vero testimone dell'interruttore `__CPM_NO_G653`) **e** «ripresa = corner:home». Senza la riparazione l'angolo può arrivare comunque per un'altra strada (scena pronta che non si apre, motore che riprende da sé): da 7.999.266 il rosso cadeva anche su main senza difetto (rapporto giro 716). Difetto del guardiano, non del gioco.

## Cosa cambia (solo tests/visual/angolo-653.mjs)
- Il rosso cade solo se `rinv` è vero (l'interruttore non spegne la riparazione). L'angolo arrivato per altra strada si stampa come nota, non si giudica. Nessuna soglia abbassata; il braccio verde è invariato (rinv + corner:home + riga di cronaca).
- Gancio solo-sonda `CPM_PROVA767=1`: il braccio rosso gira SENZA l'interruttore, per provare che il rosso cade col difetto.

## Misure (sul banco, su main 7.999.273)
- Rosso vecchio: 3 giri su 3 verdi qui (il rosso instabile non si è riprodotto in locale; ricorre in CI dopo molti giri forzati).
- Nuovo: `node angolo-653.mjs` completo ✅ verde+rosso. Prova del rosso `CPM_PROVA767=1`: ❌ «l'interruttore non spegne la riparazione» (2 su 2 rinv, con l'angolo arrivato lo stesso).
- Non girati: catena completa e sentinelle (le fa il trenino sul push). PO-1022 (tocco-670) non toccato: resta voce aperta.
