# Giro 750 — PO-990 + PO-995: tiri-367 non cede più sotto carico

Ramo `sviluppo/giro750-tiri367-carico`, creato da `sviluppo/giro746-finta-respinta` (71721136). GAME_VERSION e docs/governo non toccati.

## Il difetto
Due voci aperte dai giri 738 e 746: nel braccio verde di `tiri-367`, sotto carico, gi17 «a giro» provocato usciva a **4,32 m** dal palo
contro il limite 4,35 (tetto 4,00 + 0,35; da solo 4,00), e gi62 «di prima» naturale arrivava sul fondo a **0,41 m** dal bersaglio
dell'arco contro il tetto 0,35. La domanda: il tetto del blocco 367 dipende dal carico, nel gioco o nella sonda?

## Misura (sonda nuova `misura-750.mjs`: per ogni tiro il testimone `__CPM_TIRI367` con tetto e punto scelti dal gioco, la traccia
del pallone attorno alla fine dell'arco, `__CPM_DEV628`; corpi accesi, un browser per tiro, scelta al 4° giro del pressing come tiri-367)
1. **Il tetto non cede.** gi17 provocato: in 4+5+4+6+6 corse, da solo e con 3 processi a vuoto (5,9-13,5 fps), il gioco sceglie
   **sempre** distanza 31,6 · tetto 4,00 · z 7,66 (`oltre: 0`). Nemmeno la sonda sbaglia il tetto (d 30,2-30,4 → 4,00).
2. **Lo scarto nasce dopo l'arco.** Le corse si dividono in due gruppi, ciascuno identico a se stesso:
   - tiro **deviato** (628: un difensore lo tocca, poi il pallone va al bersaglio): arco chiuso su 48,5 · 7,66 → uscita 4,00 m;
   - tiro **non deviato** (nessuna riga in `__CPM_DEV628`, partenza 32,43 · 25,78 invece di 32,53 · 25,62): l'arco si chiude col pallone
     a **48,44 · 7,80**, cioè all'u del fotogramma prima (il meccanismo del giro 123: il moto dell'arco si scrive prima che `ballArcT`
     avanzi). Il post-arco porta la x sulla linea (assestamento) prima che la z arrivi sul punto deciso (`_z367`): uscita a **4,07 m**.
   Con 3 processi a vuoto il tiro non deviato è uscito 3 volte su 6 (da solo 0 su 3): **quale tiro venga deviato cambia col carico**
   (il difensore arriva o no sulla linea), e su quei tiri lo scarto dipende dalla fase di `ballArcT` rispetto alla durata. A fotogrammi
   lunghi (passo di scena 0,05, cioè sempre sotto 20 fps) la chiusura cade fino a un passo prima: 0,13-0,71 m dal bersaglio.
3. Spegnendo la deviazione (`__CPM_NO_G628`) il difetto c'è su 6 tiri su 7 di 5 scene diverse (vedi rosso di `arrivo-750`).
4. gi62 naturale con 3 processi a vuoto, prima della correzione: arrivo 0,00-0,14 m dal bersaglio in 7 corse; lo 0,41 del giro 746 non
   l'ho riprodotto, ma il meccanismo è lo stesso (chiusura dell'arco prima del bersaglio, poi la z che converge mentre la x arriva).
   Dopo la correzione: 0,00 in tutte le corse (vedi sotto).

## Cosa cambia
- **src/12 (gioco):** sul tiro o colpo di testa con esito «wide» (eroe, azione fallita), se a fine arco il pallone non è sul bersaglio
  (più di 0,05) l'arco dura **un fotogramma in più**: la scrittura normale (u=1) ce lo porta con un passo dello stesso ordine dei
  precedenti. È la stessa regola e la stessa chiave del giro 123 (parata) e del 626 (intercetto), una volta per arco, nessun sorteggio.
  Rosso `__CPM_NO_G750`. CARRIER-MANAGER-AV.html ricomposto, `check-src` identico.
- **misura-367 (sonda):** opzioni `no628` (tiro mai deviato) e `no750` (rosso), `CPM_DEV750=1` restituisce `__CPM_DEV628`. Valori di
  default invariati: `tiri-367` gira come prima.
- **Guardiano nuovo `npm run arrivo-750`** (riga src/12 della MAPPA): 7 tiri (gi17 ±11, gi62 provocato e naturale, gi3 potenza, gi8 da
  fuori, gi86 testa) con la deviazione spenta, così l'arco semplice c'è sempre e il guardiano non dipende dal carico. Verde: arco chiuso e
  arrivo sul fondo a <= 0,05 m dal bersaglio. Rosso: almeno 4 su 7 chiudono oltre 0,05 m.

## Cosa NON cambia
Il punto scelto dal blocco 367 (tetto, lato, `_ok367`), le soglie di `tiri-367` (4,35 · 0,35 · conteggi del rosso), la deviazione 628,
la respinta 7.514, rigore e punizione, le chiusure dei giri 123 e 626.

## Esiti
| Controllo | Condizioni | Esito |
|---|---|---|
| misura-750 gi17 provocato, prima | da solo, 3 corse | 3/3 uscita 4,00 (tutte deviate) |
| misura-750 gi17 provocato, prima | 3 processi a vuoto, 5+4+6 corse | 7 su 15 non deviate → uscita 4,07, arco chiuso a 48,13-48,44 |
| misura-750 gi17 + gi62 (naturale e provocato), dopo | 3 processi a vuoto, 12 corse | 12/12 arrivo a 0,00 dal bersaglio; gi17 4,00 anche sul tiro non deviato (arco 1 fotogramma più lungo) |
| `arrivo-750` | da solo | ✓ verde 7/7 (chiusura 0,000) · ✓ rosso 6/7 oltre 0,05 (0,13-0,71) |
| `tiri-367` completo | 2 processi a vuoto | ✓ verde 19/19 (gi17 4,00 · gi62 provocato 0,03, naturale 0,00 dal bersaglio) · ✓ rosso (393: 0,27 · 0,11 · 0,07 · spinti 8 su 8) |
| `mappa-unica` | | ✓ |
| catena del giro (`ci-runner giro arrivo-750 tiri-367` + 17 sentinelle) | | ✓ 19/19 verdi, nessuna ripetizione (arrivo-750 179 s · tiri-367 412 s) |

## Resta aperto
- Non posso confermare da dove venisse il 4,32 del giro 738 (più del 4,07 che ho misurato): stesso meccanismo con una fase di
  `ballArcT` peggiore è la spiegazione più probabile, ma non l'ho riprodotto.
- `DURATE-GUARDIANI.json` (docs/governo) non ha la durata di `arrivo-750` (~3 min da solo): la scrive il treno.
