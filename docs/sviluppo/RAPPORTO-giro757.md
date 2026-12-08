# Rapporto giro 757 — PO-929 + PO-1017: deviazione-628 rosso in parallelo con un altro guardiano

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

## Seconda voce: PO-1017 (braccio rosso675 «non giudicato» sotto carico, dal giro 761)
Stesso difetto che avevo trovato qui sopra, assegnato dal treno a questo giro.

**Causa misurata (sonda, non gioco).** Il braccio rosso675 aspetta un tocco col piede scelto alzato. Righe del banco per fotogramma (`misura-598`,
tempo di clip in frazione): nella scivolata `mx-soccer-tackle` un piede sale a 0,52-1,13 u fra il 25% e il 50% della clip (−3 uguale al 30-40%;
`-2` e `slide-tackle` non superano 0,47 u), ma il tocco naturale cade al 16-20%. Quindi il piede alzato al tocco arriva di rado: main da solo
1 su 17, con un altro guardiano accanto 0 su 36 e 0 su 29 (quattro corse su quattro «non giudicato»). Clip e pallone vanno sullo stesso
orologio di scena (`_updateAvatarMixerLod(_a,aDt,…)`, scala 1,75 della scivolata): non ho trovato un legame col carico; è una provocazione rara.

**Cosa cambia.**
- **src/12**, gancio di solo collaudo `__CPM_T1017` (solo sotto `cpmtest`): al momento del tocco la clip della scivolata salta una volta al 40%
  (solo `mx-soccer-tackle` e `-3`) e il tocco aspetta, al massimo fino al 97% dell'arco, che il piede più vicino in pianta stia sopra 0,75 u.
  Nel gioco vero non cambia niente.
- **deviazione-628**: il braccio rosso675 usa il gancio; braccio nuovo **verde675** (gancio + riparazione del giro 675 accesa): almeno un tocco
  col piede sopra 0,75 u e lì il pallone non passa sotto il piede (fy − cy ≤ 0,15, la soglia di sempre). Prima il braccio verde quasi mai vedeva un
  piede alzato, quindi quel controllo girava quasi sempre a vuoto. Soglie invariate. `CPM_NO_T1017=1` = bracci senza gancio.

**Misure col gancio.** Il verde675 giudica i tocchi con un piede alzato vicino in pianta (testimone nuovo `fy2` al tocco, il piede che avrebbe
scelto la regola di prima): li' il piede scelto deve stare non piu' di 0,15 u sopra il pallone.
- `deviazione-628` intero con `deviazione-757` accanto: **VERDE con tutti e quattro i bracci** (verde, rosso, verde675, rosso675). Il rosso675
  trova 4 tocchi alzati alla prima pagina (piede 0,82-0,93 u, pallone 0,45 u). Il verde675 trova 2 tocchi alla seconda pagina (piede 0,79-0,80 u,
  pallone 0,87-0,88 u: il pallone sale al piede); la prima pagina non ne aveva, e la ripetizione e' dichiarata nell'uscita.
- Due corse intere in contemporanea (prima del testimone `fy2`): una VERDE con tutti i bracci; l'altra con il rosso675 a 4 tocchi alzati e il
  verde675 «non giudicato». Il verde675 contava allora solo il piede scelto dalla regola nuova, che e' quasi sempre quello basso: per questo
  ho aggiunto `fy2`. Poi due corse del solo verde675 in contemporanea: verdi alla prima pagina (3 tocchi e 1 tocco).
- Non posso confermare che il verde675 trovi sempre un tocco entro due pagine: su 4 corse lo ha trovato 3 volte alla prima pagina e 1 alla seconda.

## Cosa resta aperto
Il rosso675 è stato preso come PO-1017 (sezione sopra).
