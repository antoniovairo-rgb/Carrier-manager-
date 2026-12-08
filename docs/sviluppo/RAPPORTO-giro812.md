# Giro 812 (PO-1048): D1 di assist-nome-98 al pavimento

**Sintomo.** Coi semi di default (1234, 2021, 7) il verde D1 aveva 3 assist con ricevente nominato contro il pavimento di 4: l'ultimo motivo per cui `assist-nome-98` restava fra i rossi dichiarati.

**Misura (prima).** Seme 1234 da solo: 3 assist nominati su 6 scene; il numero di passaggi che riescono lo decide il motore, quindi varia col seme.

**Correzione (solo sonda, il gioco non cambia).** Sotto la politica «assist» l'esito della scelta in `hl_choose` e' forzato a «riuscito» (`__CPM_FORCE_OUTCOME`), come fa il braccio d4 dal giro 787. Cast del ricevente, nome, accredito e gol del motore sono il percorso vero. Interruttore `__CPM_NO_G812` (torna al comportamento di prima). Il pavimento resta 4.

**Misura (dopo).** Semi 1234, 2021, 7: **8 assist con ricevente nominato** (9 totali), nome coerente 100%, gol del motore attribuito 8, 3D ricevente = cast 6/8.

**Effetto collaterale trovato e chiuso.** Con l'esito forzato anche sotto «assist», la prima prova ha contato 2 «seguiti con giocata d'assist» nel D4: falsi, perche' quel seguito non e' quello del gioco. Il D4 ora si giudica solo nel braccio d4 (`pol === 'd4'`), che non e' cambiato.

**Non girato in sessione.** La corsa intera (circa 38 min) e il braccio rosso: li gira il trenino su GitHub Actions. Un tentativo di rieseguire il solo braccio d4 (3 semi) e' sforato oltre 10 min ed e' stato interrotto: il d4 non va dichiarato riverificato da questa sessione. Se il trenino dovesse dare rosso sul D4, la causa va cercata nella modifica di conteggio sopra.

Voce nuova: se la corsa intera e' verde, togliere `assist-nome-98` da `docs/governo/ROSSI-DICHIARATI.json`.
