# Giro 610 — PO-652 registro delle offerte di mercato (riporto del giro 448)

Base: `main` 60b96a0 (dopo la 7.999.253). Ramo: `sviluppo/giro610-registro-offerte`. `GAME_VERSION` e `docs/governo` non toccati.

**Esito in una riga:** il lavoro del giro 448 (ramo `sviluppo/giro448-registro-offerte`, base 7.999.219) non era mai arrivato su
main. L'ho riportato sulla main di oggi (un solo conflitto, nella riga della MAPPA di `ci-runner.mjs`, risolto rimettendo
`offerte-448` nelle due righe di oggi) e l'ho rimisurato: **61 offerte su 10 carriere simulate, 0 violazioni delle regole del
giro 351**; il braccio rosso le vede, il braccio cieco prova che il guardiano legge davvero il registro.

## Cosa entra

- `src/06` `generateTransferOffer`: riga inerte `cpmEv("offerta",{…})` in `try/catch` prima del `return` (stesso oggetto
  restituito; il gioco non legge mai il registro). Rosso `__CPM_NO_G448` = registro spento. Nessun campo nel salvataggio.
- `tests/visual/offerte-448.mjs` + script npm `offerte-448`.
- MAPPA: `offerte-448` in testa alle righe `src/0[0-8]` e `src/18|src/10`. `mappa-unica` verde.
- `CARRIER-MANAGER-AV.html` ricomposto con `tools/build-src.mjs` (identico ai frammenti).

## Misura su main (`npm run offerte-448`, ~14 min)

| misura | giro 448 (7.999.219) | giro 610 (main di oggi) |
|---|---|---|
| offerte generate | 66 | **61** |
| giudicabili (pro sotto contratto) | 47 | **47** |
| carriere con almeno un'offerta | 10/10 | 10/10 |
| tipi | prestito 36% · definitivo 38% · opzione 18% · obbligo 8% | prestito 39% · definitivo 39% · opzione 15% · obbligo 7% |
| verso (più forte / pari / più debole) | 18 · 21 · 8 | 21 · 13 · 13 |
| finestre (estate / inverno / fuori) | 20 · 38 · 8 | 20 · 32 · 9 |
| stipendio offerto / di oggi, mediana | 2,19 | 2,24 (min 1,17 · max 8,09) |
| morale mediana / crescita mediana | +20 / +5 | +20 / +7 |
| club diversi | 49 su 66 | 48 su 61 |
| **A assurde · B senza guadagno · C incoerenti · E righe incomplete** | 0 · 0 · 0 · 0 | **0 · 0 · 0 · 0** |
| pageerror | 0 | 0 |
| ROSSO `__CPM_NO_G351` (4 carriere) | A 2 · B 3 · C 4 | A 2 · B 2 · C 5 su 15 |
| CIECO `__CPM_NO_G448` | 0 offerte viste | 0 offerte viste |

⚠️ Come nel 448: le carriere del banco rifiutano ogni offerta e non rinnovano mai il contratto, quindi lo stipendio di oggi resta
quello di partenza e il morale va spesso al tetto. Il guardiano giudica le offerte, non le scelte.

## Dubbi per il PO

Restano quelli del giro 448 (`docs/sviluppo/RAPPORTO-giro448.md` sul suo ramo), con la consigliata applicata = nessun cambio:
1. quasi solo prestiti a chi ha un contratto; 2. morale al tetto +20 in molte offerte (il banco non rinnova mai); 3. svincolati
con morale ancora a caso; 4. il banco non accetta né rinnova (si dichiara).

## Commit

⚠️ Il classificatore dell'ambiente ha bloccato `git commit` in questo thread (come per il giro 581). Le modifiche sono pronte
nell'indice del clone; serve che Antonio scriva nel thread «fai il commit e il push».

## Rituale: esito

`node ci-runner.mjs giro career-critical` (+ sentinelle) sul build 7.999.253 con le modifiche: **17/17 verdi**, nessun passo ripetuto
(career-critical 319 s · partita-vera 398 s · battito-264 359 s · griglia-mobile 197 s · tunnel-285 201 s · gk-dive-sync 209 s …).
`offerte-448` girato a parte (verde + rosso + cieco, PASS). `mappa-unica` verde. `docs/governo/STABILITA.json` scritto dal runner
non incluso (regola del giro).
