# Rapporto giro 918 · PO-1118 «rigori e serata nominano un compagno infortunato»

Ramo `sviluppo/giro918-infortunati-scene`, da `sviluppo/giro914-infortuni-compagni` (48b9963). Nessun tocco a GAME_VERSION, main, docs/governo, ROSSI-DICHIARATI.

## Causa
Le due scene pescavano i nomi dalla rosa intera (`generateTeamRoster`), senza passare dalla lista dei disponibili del giro 914.

## Cosa cambia
- **src/07** `ferito918(p,nome)`, `disponibili918(rosa,p)` (= `rosaInCampo914` senza nessun infortunato, anche fra le riserve), `nomiRigoristi918(rosa,p)` (i nove battitori di casa, unica sorgente). Stato letto: `statoRosa911` del giro 914. Rosso `__CPM_NO_G918`.
- **src/15** serie dei rigori: i battitori vengono da `nomiRigoristi918`. Serata sul walkout (testo dello speaker): rosa passata da `rosaInCampo914`, e chi è infortunato non viene chiamato.
- **src/18** `presBeats` (serata 3D e testi): `add()` salta gli infortunati.

## Misure
| misura | valore |
|---|---|
| battitori infortunati su 60 club con 3 infortunati a mano | 0 (rosso: 60/60 club) |
| serata vera, 2 chiamati messi fuori | non più chiamati, sostituiti da altri (rosso: chiamati) |
| infortuni-914 (1 stagione), tripath-chokepoint | verdi |

## Guardiano
`npm run scene-918` (verde + rosso `CPM_PROVA_ROSSO=1`, ~40 s). P puro sui battitori, S sulla serata vera, ST statico su LiveMatch. Nella MAPPA accanto a infortuni-914.

## Non girato
rigori-296, serata-261, gate 14/14, partita-vera, save-compat: non girati in sessione, al trenino su GitHub Actions. Il testo dello speaker sul walkout (src/15) è coperto solo dal controllo statico, non da una partita vera.

## Strada prudente
Scena della Rosa/ritiro (src/18, `_nomi489` della foto di squadra) fuori ambito: non era nella richiesta.

## Voce nuova
- La foto di squadra del ritiro (`_nomi489`) può ancora mostrare un compagno infortunato.
