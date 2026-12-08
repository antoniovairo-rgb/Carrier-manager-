# Rapporto giro 773 — PO-1027: le spinte del procuratore guardano l'ultima stagione

Ramo `sviluppo/giro773-spinte-scadenza`, partito dalla punta del giro 772 (`40f21a0d`, che parte dal 769; nessuno dei due è su main).
GAME_VERSION e docs/governo non toccati.

## Causa misurata
`spinta769` (src/03) dava «in scadenza» con `anni769(p) <= 1`, cioè `expiresAtSeason - stagione <= 1`: anche un contratto
biennale appena firmato (stagione 3, scade alla 4) era una ragione per forzare. Il procuratore del giro 772 invece usa
«ultima stagione» (`expiresAtSeason == stagione`).

Misura prima della correzione (salvataggio pro, stagione 3, settimana 10, nuovo guardiano `spinte-773`):
biennale appena firmato → `spinta769` **vero**, impulso `wi_procuratore_push` **presente**, procuratore 772 «non in scadenza».
Le due letture si contraddicevano.

## Cosa cambia
- Nuova funzione `scad773(p)` in src/03, usata da `spinta769` al posto di `anni769(p) <= 1`:
  con `expiresAtSeason` → ultima stagione o già scaduto (`anni769 <= 0`); col solo `years` (salvataggi sintetici dei guardiani) → `years <= 1`, come prima.
- Rosso `__CPM_NO_G773` = soglia di prima.

## Cosa NON cambia
- Contratto all'ultima stagione: la spinta resta (S2). Contratto già scaduto: la spinta resta (S4, scelta mia: uno svincolato è
  ancora un motivo per muoversi; `contrattoInScadenza772` invece lo esclude, perché lì il tema è il rinnovo).
- Le altre ragioni per forzare (volontà dichiarata, lista trasferimenti, sottopagato) e tutto il resto di src/03 e src/06.

## Controlli
| controllo | esito |
|---|---|
| `npm run spinte-773` (nuovo) | verde 6/6 (S1 biennale, S2 ultima, S3 lungo, S4 scaduto, S5 vecchio `years`, S6 accordo col 772); rosso cadono S1 e S6 (2/2) |
| `npm run impulsi-769` | verde, rosso 4/4 |
| `npm run procuratore-772` | verde, rosso 4/4 |
| `npm run test:logic` | verde |
| `npm run save-compat` | 15 pass · 0 fail |
| `npm run mappa-unica` | verde (nuovo guardiano nella riga `src/03-`) |

Catena completa (carriera) e prove pesanti: al trenino su GitHub Actions (riga `src/03-` toccata).

## Aperto
Non posso confermare quante carriere vere abbiano oggi un biennale: dipende dalle durate firmate. Nessuna foto: il cambiamento
è una condizione, il guardiano la misura sulle funzioni vere del gioco caricato.
