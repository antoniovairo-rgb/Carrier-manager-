# Giro 783 · PO-1016 · sigla doppia «NRZ NRZ» nella striscia dei rigori

**Esito:** riparato nel gioco (non era il controllo). `rigori-296` B1/B2/B5/B7/B8 e parte A verdi sul banco; prove pesanti lasciate al trenino.

## Misura
- Riprodotto su main (7.999.275): B2, 375x667, striscia in serie e in cerimonia: «NRZ NRZ» in 6 letture su 12 (anche «BNC BNC» nelle corse col rosso).
- Causa: la casella del nome è larga 53,4 px; «NERAZZURRI» (nome corto di «FC Nerazzurri», 10 lettere) a 12 px (il minimo della scala) misura ~54,4 px, 1 px di troppo. La spaziatura fra lettere (0,5 px × 10 = 5 px) è l'eccesso. Quindi la scala cede alla sigla, uguale allo stemma.
- Il controllo è corretto: la sigla accanto allo stemma uguale è un difetto vero.

## Correzione
- `NomeSquadra182` (src/11): quando il nome corto si è stretto (`adatta`, `fs203>0`), la spaziatura delle lettere va a 0. «Nerazzurri» entra (~49 px). Rosso `__CPM_NO_G783` = comportamento di prima.
- Guardiano `rigori-296`: B7 ora usa `__CPM_NO_G500B,__CPM_NO_G783` (senza, il suo rosso non vede più il difetto perché «Nerazzurri» entra); nuovo B8 = B2 con `__CPM_NO_G783` (rosso visto: «NRZ NRZ» torna). `sonda-296.mjs`: `flag` accetta più interruttori separati da virgola.

## Misure dopo
- B1 telefono col tocco: «BNC|Celesti · NRZ|Nerazzurri» in serie e cerimonia, nessuna sigla doppia, nessun taglio.
- B2: idem. B5 (rosso 296) e B7/B8: sigla doppia visibile come previsto. Durate 17,9-18,0 s, le chiude il timer.

## Non girato
Gate completo, `design-system`, `griglia-mobile`, altri guardiani: restano al trenino. GAME_VERSION non toccato (rilascio automatico).

Voce nuova: nessuna.
