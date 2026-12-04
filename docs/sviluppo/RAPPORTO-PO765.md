# Rapporto PO-765 — qualificazioni sbagliate nel post partita

**Richiesta (04/12 22:35, foto rassegna di fine partita, Liga Anatolica):** «Le indicazioni sulle qualificazioni, nel post partita, sono sbagliate».

## Causa misurata
La regola nuova (PO-763, 7.999.249) era letta da Classifica e rollover, ma due schermate avevano una tabella propria, uguale per ogni lega di prima divisione (1-4 CL · 5-6 EL · 7 Conf):
- rassegna di fine partita, scheda «Classifica» (src/15, `_z`/`_leg`): nella foto 2ª-4ª in CL, 5ª EL, 7ª Conf; non leggeva nemmeno i posti della lega (postiEuropa530);
- schermata di fine stagione (src/16, `SeasonEndScreen`): «COPPA CAMPIONI» alla 2ª-4ª, «COPPA EUROPA» alla 5ª-6ª, «COPPA CONFERENCE» alla 7ª, e «A un soffio dall'Europa · 8° posto, la zona Conference chiude al 7°» anche dove i posti erano 2 (oggi 4).
Il rosso del guardiano riproduce esattamente la foto (3ª e 4ª blu, 5ª arancio, 7ª verde).

## Cosa cambia
Entrambe leggono `postiEuropa530` + `coppaPerPosto763`. Rassegna: barre 1ª campione · 2ª CL · 3ª EL · 4ª Conf, legenda «CL (1-2) · EL (3) · Conf. (4)» (nelle leghe con serie B «CL (1-4) · EL (5-6) · Conf. (7)»). Fine stagione: la scritta della coppa è quella che il rollover assegna; «a un soffio» al primo posto fuori dall'Europa, col numero giusto.

## Cosa NON cambia
Rollover, Classifica (già giuste dal PO-763), seconde divisioni, Primavera, retrocessione. Altre schermate cercate (`"cl"`, `ZONE_COLORS`, `_epos<=`, posizioni europee scritte a mano): non ne restano.

## Controlli
- `npm run europa-765` (nuovo, partita vera + fine stagione): verde · rosso `__CPM_NO_G765` riproduce A (rassegna) e B (fine stagione).
- `test:logic` 51/51 · `save-compat` verde · `mappa-unica` verde (riga src/09, src/15, src/16).
- NON eseguiti: gate 14/14, partita-vera, career-critical (la modifica tocca solo la presentazione delle due schermate, non il motore né lo stato salvato).

## Foto
`foto-po765/prima-dopo-rassegna.png` (rosso a sinistra, nuovo a destra; punti della classifica sintetici del banco).
