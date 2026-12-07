# Rapporto giro 727 · PO-864 · salvataggio di prova ripulito dalla gara europea della W.23

Ramo `sviluppo/giro727-salvataggio-prova-pulito`, base main aeb32bf (7.999.267). GAME_VERSION, src/ e docs/governo non toccati.

## Cosa c'era (dal giro 669)
`tests/visual/fixtures/save-190-s12-ovr93.json` (S.12 W.38) portava gli ottavi della Coppa Europea della W.23 vs FC Paris
(`matchday 995`) con `played:false` e la Coppa ferma a `r16` (attiva, non eliminata): residuo del salto 21→28 (7.999.103). Oltre la
W.37 la rete 7.999.107 non rinvia, quindi il residuo restava per sempre. Misurato sul gioco (sonda in pagina, migrazione vera
`__CPM_MIGRATE` + caricamento): prima `euro r16 · W23:false` prima e dopo il caricamento. Il gioco non lo ripara da sé.

## Cosa cambia
- **Salvataggio** (solo i campi del residuo, nient'altro): la gara 995 è giocata e persa in casa 1-2 (`simulated:true`, stessa forma
  della strada «Simula» di src/18 r.4169); `euro` = `phase:"eliminated"`, `eliminated:true`, `koResults:[ottavi vs FC Paris 1-2]`,
  `koRound:1`, come la lascia una sconfitta agli ottavi (src/18 r.4191-4210); la giornata 995 entra in `playedMd` dopo la 21.
  Dopo il caricamento: `eliminated · W23:true`, 0 errori di pagina, la migrazione non tocca più nulla della Coppa.
  Scelta del risultato: una sconfitta chiude la Coppa senza inventare turni successivi (quarti/semifinale/finale) di cui il salvataggio
  non ha traccia. Non tocco `matchHistory`/`matches`: le 6 gare del girone europeo non vi compaiono già (convenzione del salvataggio).
- **Guardiano nuovo `npm run fixture-727`** (`tests/visual/fixture-pulita-727.mjs`, statico, ~0 s, su tutti i `fixtures/save-*.json`):
  A nessuna gara di coppa/europea passata e non giocata · B Coppa Europea a un turno KO viva ⇒ la sua gara da giocare esiste ·
  C ogni gara di coppa giocata è in `playedMd`. Rosso `CPM_NO_G727=1` (`npm run fixture-727:rosso`) rimette in memoria il residuo.
  Verde: 4/4 giudicati puliti (i due c177 non hanno calendario: dichiarati «non giudicati»). Rosso: save-190 ROSSO su A e B.
- **`panchina-127.mjs`** caso «casa»: usava proprio quella gara non giocata come partita in casa. Ora la costruisce lui (scena
  provocata): riapre gli ottavi in casa alla settimana corrente e la Coppa a `r16`. Stesso scopo, dichiarato.

## Controlli (tutti su questo ramo, salvataggio pulito)
- fixture-727 verde + rosso.
- Guardiani che usano il salvataggio e toccano coppe/calendario: calendario-647 verde+rosso (10 segni su 37 settimane, 7/7 seconde
  gare) · coppa-prestito-245 verde+rosso · panchina-127 verde+rosso (solo 412x915 caso casa: `CPM_P127_FORMATI=tel CPM_P127_CASI=casa`)
  · migrazione-194 verde + `:rosso` · carriera3-94 verde · recupero-645 verde+rosso.
- career-critical 11/11 verde (recovery-competition, save-monotonic, playing-mdref, double-tap, stale-matchday, playedmd-registry,
  career-invariants, pending-mr-durable, cup-final-replay, coppa-nazioni, coppa-intera) · save-compat 15/15.
- Non girati: gli altri ~130 script che caricano il salvataggio (scene 3D, interviste, volti, tunnel…): non leggono coppe né
  calendario passato (grep su euro/r16/FC Paris/type euro: solo panchina-127 dipendeva dal residuo). Trenino: un file nuovo senza
  riga nella MAPPA ⇒ il treno deciderà (vedi sotto).

## ⚠️ Giri 718 e 723: NON sono su main (verificato 07/12 ~22:40 con merge-base su origin/main)
- `sviluppo/giro718-recupero-coppa` (e `sviluppo/giro723-tornei-estate`, che lo contiene) hanno `recupero-coppa-718.mjs` il cui
  **caso C misura proprio il residuo di questo salvataggio**. Unito dopo il 727, il caso C non trova la gara (`fixMd` null) e il
  verde diventa ROSSO. Correzione pronta: `docs/sviluppo/giro727/patch-718.diff` (6 righe: ricostruisce il residuo in memoria,
  come il rosso di fixture-727). Provata su un worktree di 718 + salvataggio pulito: **verde** (A·B·C·D ok, 0 errori) e **rosso**
  (`CPM_RED=1`, «la gara resta in programma indietro»).
- Ordine consigliato al treno: se 718/723 entrano prima, applicare la patch nell'unione del 727; se entrano dopo, applicarla
  nell'unione loro.

## Voci nuove
- Voce nuova: `fixture-727` non ha una riga nella MAPPA (va con la riga dei fixture/salvataggi, se esiste; altrimenti treno completo).
