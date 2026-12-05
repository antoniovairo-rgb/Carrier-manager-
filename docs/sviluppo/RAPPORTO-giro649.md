# Rapporto — giro 649 (PO-813): «Il Predestinato» solo quando merita

Ramo `sviluppo/giro649-predestinato`, base main 3ec03a5 (7.999.259). GAME_VERSION, main e docs/governo non toccati.

## Il difetto (misurato)
Dal giro «bug ovunque» (634): il momento epico «Il Predestinato» («Prime pagine: È LUI il predestinato») è scattato con
popolarità 29/100, in rotazione, squadra al 9° posto. Causa nel codice (`src/03-eventi-narrativi.jsx`, `CAREER_MOMENTS`):
il trigger guardava solo pro + fase astro + OVR ≥ 72 + stagione ≥ 2. Popolarità e rendimento non c'erano.
Si riproduce su main: il caso del giro 634 ricostruito (OVR 73, pop 29, rotazione, voti 6,3) è idoneo con la regola di prima.

## Cosa cambia
Scelta di Antonio (questionario 05/12, 18:46, «Più requisiti»): OVR ≥ 72, fase astro, popolarità almeno «Conosciuto bene»,
rendimento da titolare. Nuova funzione `predestinato649(p)` sopra `careerPhase`, usata dal trigger del momento:
- restano: pro, fase astro (≤ 21 anni, non in lotta), OVR ≥ 72, dalla seconda stagione;
- **popolarità ≥ 40**. Nel gioco non esiste un gradino «Conosciuto bene»: i gradini della popolarità (Home, `GRADINI235`) sono
  Poco conosciuto · Conosciuto (20-39) · Apprezzato (40-59) · Popolare · Idolo. Ho letto «Conosciuto bene» come il gradino
  sopra «Conosciuto», cioè 40. Se Antonio intendeva altro (per esempio 30, metà di «Conosciuto»), è una costante sola: `POP_PRED649`;
- **rendimento da titolare = media voto ≥ 6,8 nelle ultime 5 partite della stagione, con almeno 5 partite**. 6,8 è la soglia
  del «titolare» nel calcolo del ruolo (`calcSquadRole`). Non uso il ruolo stesso perché «titolare» chiede anche OVR ≥ 78.
- Rosso `__CPM_NO_G649` = regola di prima. Gancio di collaudo `__CPM_PRED649` (solo `?cpmtest=1`).

## Cosa NON cambia
Testo, effetti, probabilità per settimana (9%) e rarità del momento; `careerPhase`; gli altri momenti; salvataggi (nessun campo nuovo).

## Misura prima/dopo — carriere tipo (sonda `tests/visual/misura-649.mjs`)
Quattro carriere da pro a 18 anni (FC Werkstadt), 3 stagioni ciascuna sugli handler veri (`__CPM_CAREER.step`); a ogni settimana
le due regole valutate sullo stesso eroe. Due giri (la carriera simulata cambia col sorteggio):

| carriera tipo | settimane idonee prima | dopo | prima settimana idonea prima → dopo |
|---|---|---|---|
| A Gregario (OVR 63) | 0 · 28 | 0 · 2 | — · S4W11 pop 66 → S4W11 pop 66 |
| B Promessa in rotazione (68) | 110 · 111 | 23 · 11 | S2W8 pop 22 → S3W7 pop 55 · S2W8 pop 20 → S3W14 pop 68 |
| C Talento (72) | 112 · 116 | 18 · 41 | S2W1 pop 25 → S2W37 pop 43 (entrambi i giri) |
| D Fenomeno (76) | 116 · 116 | 37 · 34 | S2W1 pop 35 → S2W32/36 pop 41-47 |

Carriere con almeno una settimana idonea: prima 3/4 e 4/4, dopo 3/4 e 4/4. Settimane idonee: −68% / −90% a seconda della carriera.
Lettura onesta: **quante carriere lo ottengono quasi non cambia** (in 3 stagioni chi cresce arriva comunque ai requisiti);
cambia **quando**: prima scattava dalla prima settimana della seconda stagione con popolarità 20-35 e senza rendimento, ora
solo dopo una striscia da titolare e con popolarità ≥ 40. Probabilità che scatti almeno una volta (1−0,91^settimane): prima
93-100%, dopo 0-98% (B 65-89%). ⚠️ Nella simulazione la popolarità sale in fretta (fino a 100 in tre stagioni): non posso
confermare che il ritmo sia lo stesso del gioco giocato a mano.

## Controlli
- `npm run predestinato-649` (nuovo, ~2 s): 10 casi verdi (caso 634, pop 39, voti 6,7, 4 partite, OVR 71, 23 anni, prima
  stagione, U18 → no; meritato e meritato al limite 72/40/6,8 → sì); braccio rosso `__CPM_NO_G649`: il caso 634 torna idoneo e il
  guardiano lo vede. Riga nella MAPPA (`src/03-`); `npm run mappa-unica` verde.
- Catena: `node ci-runner.mjs giro predestinato-649 eta-352 impulsi-377 momento-165 momento-173 momento-185 momento-194 career-critical`
  (sentinelle comprese) — esito sotto.

**Esito: 24/24 verdi** (predestinato-649, eta-352, impulsi-377, momento-165/173/185/194, career-critical + le 17 sentinelle: mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, battito-264, partita-vera, render-3d-023, tunnel-285, gk-dive-sync, home-298, schermate-97, web-237). Nessun passo ripetuto. Non girato: la mappa intera (la gira il treno).

## Resta aperto
- Conferma di Antonio sulla lettura di «Conosciuto bene» = 40.
- Voce nuova: nella carriera simulata la popolarità arriva a 100 in tre stagioni per promessa, talento e fenomeno (il gregario si ferma a 54-79): da misurare se è lo stesso nel gioco vero.
