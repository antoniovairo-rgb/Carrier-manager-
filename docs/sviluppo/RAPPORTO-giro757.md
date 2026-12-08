# Rapporto giro 757 — PO-929: deviazione-628 rosso in parallelo con un altro guardiano

Ramo `sviluppo/giro757-deviazione628-carico`, da main (b0ef832e).

## Riprodotto
- `deviazione-628` (braccio verde) **da solo**: verde, 9 tocchi, piede-pallone max 0,27 u, 6 fps.
- Con `piede-598` accanto: **rosso**, gi2/fail piede-pallone **1,11 u** (soglia 0,60); al tocco il piede del difensore stava a **2,3 u**
  dal punto di deviazione; due tiri senza deviazione («lontano»). Stessi fps (6,1).

## Gioco o sonda? Il gioco (più una parte della sonda, vedi sotto)
- Le attese della sonda in secondi di scena **non cambiano col carico**: misurato 0,15-0,25 s di scena fra la fine di una scena e la
  forzatura della successiva, 1,40-1,45 s dalla forzatura alla scelta, uguali da solo e con un altro guardiano accanto. Il giro 663/672
  aveva già tolto la dipendenza dalle attese di parete.
- Quello che cambia da una corsa all'altra è **da dove parte il difensore** (la scena forzata eredita i corpi lasciati dalla
  precedente): su gi2/fail lo stesso difensore è stato misurato a 0,3 · 0,8 · 3,9 u dal punto. Carico o non carico, è un sorteggio.
- Il difetto è nella scelta del difensore (`_arma628`, src/12): la regola guardava la **radice** (2,2 u di gamba + 10 u/s nel tempo
  del pallone), mentre la corsa del giro 628 porta il **piede** sul punto a 15 u/s al massimo. Traccia fotogramma per fotogramma
  (provocata con `__CPM_DEV642_LARGO`, difensore a 7,1 u, 0,24 s): corre a 14,4 u/s, al tocco il piede è ancora a 2,94 u e il
  pallone si ferma a 1,2 u da lui (spostamento massimo verso il piede). Nel caso naturale (3,9 u in 0,19 s) idem: 2,3 u al tocco.
  Il caso naturale è raro (circa un tiro su 40 nelle mie corse): per questo da solo «passava» e in parallelo, con un sorteggio diverso, no.

## Cosa cambia
- **src/12** (`valuta` dentro `_arma628`): chi devia deve avere anche il **piede** entro 1,2 u + 13,5 u/s × tempo del pallone dal
  punto (15 u/s meno un fotogramma di margine). La regola si aggiunge a quella della radice: nessun difensore in più, solo meno; se il
  primo non arriva si cerca come prima un altro avversario che arriva, altrimenti scivola e manca (comportamento del giro 628).
  Il record del testimone `__CPM_DEV628` porta `pd757` (piede-punto all'armo). Rosso `__CPM_NO_G757`.
- Guardiano nuovo **`npm run deviazione-757`** (riga src/12|src/13 della MAPPA, `mappa-unica` verde). Provoca difensori fuori
  portata con `__CPM_DEV642_LARGO`. Verde: ≥4 deviazioni toccate, nessun difensore scelto fuori portata, piede al tocco ≤1,8 u dal
  punto e piede-pallone ≤0,60 u, almeno uno scartato. Rosso: almeno un difensore scelto fuori portata.
- `deviazione-628.mjs`: la riga per tiro stampa anche il piede-punto al tocco (`dd`). Soglie invariate.

## Cosa NON cambia
Soglie di `deviazione-628` (0,30/0,60/8°/0,30) e di ogni altro guardiano. La corsa del difensore, il punto di deviazione, il volo
del pallone dopo il tocco, l'esito del motore. Nessun ritocco alla sonda `misura-598`.

## Esiti
- `deviazione-757`: verde (8 tocchi, 0 fuori portata, 1 scartato a 4,9 u) e rosso (2 scelti fuori portata, uno con il piede a 3,51 u
  al tocco), girati **in parallelo fra loro**.
- `deviazione-628` girato due volte **contemporaneamente** + `angolo-642` accanto: verde ✓ (9 tocchi, max 0,22 e 0,24 u) e rosso ✓ in
  entrambe; `angolo-642` ✅.
- ⚠️ `deviazione-628` complessivo resta **rosso in parallelo** per il braccio **rosso675**: «non giudicato: nessun piede alzato al
  tocco in due pagine». Non dipende da questa modifica: **su main** (HTML di main, stessa sonda) è uguale, 2 corse in parallelo su 2
  «non giudicato»; main da solo: verde con un solo piede alzato su 17 tocchi, alla seconda pagina. Ho provato a provocarlo giocando
  gi22 (la scena dove esce) tre volte in più: 1 corsa verde su 2 (0 alzati su 29 tocchi nell'altra). Non basta, quindi l'ho tolto.
  Ho verificato che la clip e il pallone vanno sullo stesso orologio di scena (`aDt`, mixer con `_updateAvatarMixerLod(_a,aDt,…)`),
  quindi non ho trovato un legame col carico: è una provocazione troppo rara. Non posso confermare che in parallelo sia più raro.
- Giro `node ci-runner.mjs giro deviazione-757` (guardiano + 17 sentinelle, tra cui test:logic, save-compat, replay, career-critical,
  partita-vera, gk-dive-sync): **18/18 verdi**. Gate 14/14 completo non girato (lo sceglierà il trenino dalla riga src/12).

## Cosa resta aperto
Voce nuova: il braccio `rosso675` di `deviazione-628` aspetta un tocco col piede alzato che il banco produce circa una volta ogni
17-60 tocchi (main da solo: 1 su 17; in parallelo: 0 su 36, 0 su 29): esce spesso «non giudicato» e fa rosso il guardiano. Va
provocato (per esempio un gancio di collaudo che faccia cadere il tocco nella fase della scivolata con la gamba alzata), non aspettato.
