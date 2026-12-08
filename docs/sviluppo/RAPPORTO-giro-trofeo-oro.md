# Rapporto — Trofeo d'Oro: bacheca vera dei rivali e gol che pesano di più

Voce nuova: «Trofeo d'Oro troppo facile: i rivali hanno trofei inventati a caso e il titolo vale ~16 gol» — scelta PO 08/12 21:27 «1»
(«ai rivali contano solo i trofei vinti davvero dal loro club, e i gol pesano di più»). Numero di giro e PO: da assegnare dal treno.
Ramo: `sviluppo/trofeo-oro-veri`. GAME_VERSION non toccata.

## Causa misurata (main 7.999.278)
`generateSeasonAwards` (src/09): ogni rivale pescava a sorte una bacheca (0/0/+8 coppa/+18 campione/+26 doppietta), senza legame
coi trofei della stagione. Sonda `trofeo-oro.mjs`, 1.500 stagioni sintetiche (seme fisso), braccio rosso = codice di prima:
- **2.503 bacheche false su 3.228** rivali «campioni» del podio (es. S.11 FC Partenope «doppietta», campione vero l'Inter;
  rivali della TUA lega «campioni» anche quando il campione eri tu).
- Vittorie dell'eroe contro un rivale con 8+ gol in più e almeno tanti gol+assist: **19,2%** (38 su 198).

## Cosa cambia
- Bacheca dei rivali letta dalle stesse sorgenti dell'Albo d'oro: titolo = primo della classifica vera (la tua per la tua lega,
  `calcWorldStandings` a fine stagione per le altre); coppa nazionale = tabellone vero (`cup.winnerId`, solo nella tua lega: per le
  altre il gioco non ha il dato, quindi niente bonus); Europa = vincitore dell'Albo (`vincitoreEuro340`). Stessi bonus dell'eroe (18/8/10).
- Un gol pesa **3** invece di 1,1 (eroe e rivali): il titolo vale 6 gol invece di ~16. Assist (0,75) e OVR (0,38) invariati.
- Rosso `__CPM_NO_GORO` = bacheca a sorte e gol a 1,1.

## Perché 3 e non meno (misure, 1.500 stagioni)
| peso gol | vittorie contro rivale +8 gol e più gol+assist | vittorie totali | da campione |
|---|---|---|---|
| prima (1,1 + bacheca a sorte) | 19,2% | 13,2% | 23,9% |
| 1,6 | 30,7% | 19,7% | 35,7% |
| 2,0 | 22,2% | 16,5% | 29,9% |
| 2,5 | 11,1% | 13,8% | 25,0% |
| **3,0** | **5,6%** | **11,9%** | **21,6%** |

Con la bacheca vera i rivali della tua lega non risultano più campioni quando il campione sei tu: da solo questo rendeva il premio
PIÙ facile (a 1,6 si vinceva il 19,7%). Serve un peso del gol alto per compensare.

## Cosa NON cambia
Requisiti del premio (OVR ≥ 85, squadra campione, 22 gol o 18+10), OVR e assist dei rivali (restano stimati), Re dei Bomber,
premi di lega, salvataggi (nessun campo nuovo; un premio già calcolato e salvato in `lastAwards` resta com'era).

## Controlli
- `npm run trofeo-oro`: VERDE (A 0 false su 1.597 · B 5,6% ≤ 8%); `CPM_ROSSO=1`: rosso atteso (A 2.503 · B 19,2%).
- `mappa-unica` verde (riga src/05|src/09). `primavera-awards-test`, `europei-test`, `podio-260` verdi.
- `save-compat` 15 pass · 0 fail. `test:logic` 51 pass · 0 fail. `check-src` IDENTICO dopo la build.
- Catena completa (gate, career-critical, partita-vera…): **non girata qui**, la lascio al trenino su GitHub Actions.

## Resta aperto
- Misura (C) «vinci con un rivale che ha segnato più di te (anche di 1 gol)»: 49,0% prima → 62,0% dopo. Sale perché spariscono i
  falsi campioni della tua lega; contano anche assist e trofei. Il caso grave (rivale +8 gol) scende da 19,2% a 5,6%.
- Assist e OVR dei rivali sono ancora inventati (fuori dalla scelta di oggi). Non posso confermare quanto il gioco reale si avvicini
  alla simulazione: gol/assist dell'eroe nella sonda sono sintetici.
