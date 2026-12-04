# Giro 538 — i quattro rossi nuovi del treno grande del 04/12

> Rinumerato dalla madre all'unione (7.999.237): il giro si era numerato 534, numero gia' preso dal giro PO-734 (pre-cottura teste). Il gancio di banco resta `__CPM_SPOSTA534` (nome nel codice, non rinominato per non toccare src/12).

Treno grande di notte, corsa 47240862075, commit giudicato 009671c31 (7.999.230). Rossi nuovi: `ritiro-518`, `barriera-73`,
`ferma-455`, `fila-206`. Ramo: `claude/project-thread-zn141q` (da main 7.999.231). Numero di giro: 527-531 e 533 erano già presi.

## Verdetto in una riga per guardiano

| Guardiano | Difetto del gioco? | Causa misurata | Cosa cambia |
|---|---|---|---|
| ritiro-518 | **No** | la sonda leggeva il testimone della pagina PRIMA | la sonda aspetta che il testimone dica la scena della pagina |
| fila-206 | **No** | la sonda smetteva a 90 s di orologio con la fila ancora in cammino | la sonda segue il walkout fino alla sua fine |
| barriera-73 | **No** (il verde è sempre stato verde) | il braccio di prova 418 aspettava un difetto che col banco lento non nasce | il braccio 418 provoca il difetto (gancio di banco) |
| ferma-455 | **Non posso confermarlo** | 1 appoggio su 192 in CI, mai riprodotto sul banco | nessuna correzione; il guardiano ora stampa il dettaglio |

## ritiro-518

**Log CI (verde):** pagine lette come `arrivo · arrivo · tifosi · tifosi · partitella · scatti · scatti · foto · foto` → «scene
ripetute», «scene viste 7/11».

**Causa.** `sceneRitiro518` (src/16) dà scene diverse per costruzione (insieme `usate`). Il testimone `__CPM_R518` si scrive ogni 12
fotogrammi (`fot%12`); la sonda (`misura-518.mjs`, `percorri`) leggeva dopo 2,6 s fissi di parete. Con pochi fotogrammi al secondo il
testimone era ancora quello della pagina precedente: p9 «La tua risposta» letta come `foto` (la scena di p8).

**Misura (banco, una CPU con due processi che la contendono):**
- sonda vecchia: ROSSO, p9 «La tua risposta» = `foto` (firma ripetuta `c|idle,sit-to-stand|12|`), come in CI;
- sonda nuova, stessa contesa: VERDE, 9 scene diverse (p9 = `riposo`), 0 difetti;
- braccio rosso `__CPM_NO_G518` con la sonda nuova: cade ancora su S, A e N(375x762).

**Correzione (solo sonda).** Dopo l'attesa, `percorri` aspetta (tetto 40 s) che `__CPM_R518.scena` sia la scena dichiarata dalla pagina
(`data-scena518`, o `data-modo` senza il giro 518) e poi una seconda scrittura fresca del testimone. Nessuna soglia cambiata.

## fila-206

**Log CI:** verde `fermi 182` (servono ≥ 200), quota calma 1,000; rosso 176, quota 0,403. Notti precedenti: 820 · 593 · 234 · 589.

**Causa.** Il ciclo leggeva per 90 s di **parete**. Sul treno la scena correva lenta: a 90 s i corpi erano ancora in cammino e le
letture «ferme in fila» erano poche. Riprodotto sul banco con la CPU contesa (testimone `__CPM_SCENET`):
- sonda vecchia: 73 letture, scena arrivata a **6,9 s** su ~16 di walkout, **97 letture ferme** (rosso);
- sonda nuova, stessa contesa: walkout seguito fino alla fine (scena 16,0 s, 145 s di parete), **851 letture ferme**, quota 1,000;
- banco scarico (vecchia sonda): 479 e 537 (anche con una sola CPU senza contesa) — verde.

**Correzione (solo sonda).** Tetto 90 s per vedere iniziare il walkout, poi fino a 480 s di parete per finirlo (la fine la decide il
gioco). Soglie invariate (≥ 200 letture, verde ≥ 95%, rosso ≤ 70%).

## barriera-73

**Log CI:** verde 4,4u (giusto); rosso `__CPM_NO_MURO72` 16,0u (giusto); **braccio `__CPM_NO_G418`: 4,4u in 3 aperture su 3** →
rosso del guardiano perché il braccio di prova non vede il difetto. **Era già così nella notte del 02/12** (corsa 46784891970), quindi
non nasce dai giri 523/525.

**Causa.** Il difetto del giro 418 (un difensore congelato a ~8,7 m, dentro i 9,15) dipende da dove la scena forzata trova i corpi
quando parte la lettura. Misurato con `misura-418` e `__CPM_NO_G418`:
- CPU ×1: difensori 16 e 17 oscillano a 8,1–10,2 m → fascia 13–15u (difetto visibile);
- CPU ×6: la lettura parte col pallone ancora a (63,27) e i difensori liberi altrove → 4,4u sempre, nessun difetto da vedere.
Sotto contesa la sonda vecchia ha avuto bisogno di 3 aperture su 3; passare le attese a tempo di scena **non bastava** (provato:
4,4u in 3 aperture su 3).

**Correzione.** Regola PROCESSO «ciò che il gioco non produce si provoca dalla sonda»:
- src/12, gancio solo banco `window.__CPM_SPOSTA534 = {i, x, y}` (letto solo con `?cpmtest=1`): la base dell'attesa (`_frz685`) di UN
  corpo va sul punto logico chiesto; attesa attiva e regola 418 restano quelle del gioco. Fuori dal banco non cambia nulla.
- barriera-73: il difensore libero più vicino al pallone (fuori da `__CPM_MUR72`) va a ~8,6u dal pallone, 10 righe di lato.
  Nuovo braccio **VERDE PROVOCATO** (deve restare ≤ 6u: la regola 418 lo porta a 10,15u) e braccio 418 provocato (deve superare 6u).
  Attese in tempo di scena (`__CPM_SCENET`), ogni momento fuori da `hl_choose` non conta.
- Misura sotto contesa: verde 4,4u · rosso MURO72 11,6u · **verde provocato 4,4u** (base spostata 209 fotogrammi) · **418 14,6u
  alla prima apertura** (211 fotogrammi).

## ferma-455

**Log CI (verde):** «appoggi a radice ferma con la corsa accesa **1**, mediana 55,0 cm» (serve < 5 cm o nessuno). Tutto il resto verde.

**Misura.** Nelle 4 corse CI precedenti: 0 appoggi di quel tipo nel verde. Banco: guardiano intero 0 su 236 appoggi; famiglia tiro con
6 scene, CPU ×4: 0 su 189; CPU ×6: 0 su 210. **Non riprodotto: non posso confermare se sia un difetto del gioco o un caso raro del
banco lento.** Non ho cambiato soglie né il giudizio.

**Cosa cambia.** Il guardiano ora stampa, per ogni appoggio del verde con la corsa accesa, famiglia, scena (gi), esito, clip, fase,
gesto, dettaglio, peso della corsa e cadenza: se ricapita nel treno si sa dove riprodurlo (prima la sonda cancellava il JSON).

## Cosa NON cambia
- Nessuna soglia di nessun guardiano; nessun comportamento del gioco (l'unica riga in src/12 è un gancio letto solo sotto `?cpmtest=1`).
- GAME_VERSION, main, docs/governo, ROSSI-DICHIARATI non toccati.

## Controlli eseguiti (banco)
- ritiro-518: verde sotto contesa (0 difetti), rosso visto (S, A, N).
- fila-206: sonda nuova sotto contesa 851 letture ferme, quota 1,000.
- fila-206 completo, sonda nuova, banco scarico: verde 559 letture ferme, quota 1,000 · rosso 538, quota 0,242 → VERDE.
- barriera-73 a banco scarico: verde 4,4u · MURO72 15,2u · verde provocato 4,4u (212 fotogrammi) · 418 14,5u alla prima apertura → VERDE.
  (Una corsa lanciata durante la rinomina del gancio 531→534 è uscita ROSSA con «base spostata 0 fotogrammi»: il controllo contro il
  gancio che non aggancia funziona.)
- ferma-455: verde intero (sonda prima della sola aggiunta di stampa; la stampa non cambia il giudizio).
- test:logic 51/51.
- gate validate-situations 14/14 PASS, fingerprint 00001505, 0 failure (girato sul build prima della rinomina del gancio, che il gate
  non usa).
- **Non eseguiti:** catena completa e mappa intera; dei guardiani della riga src/12 solo barriera-73 e ferma-455 (il resto lo gira il
  trenino al push).

## Cosa resta aperto
- ferma-455: aspettare il prossimo treno; se l'appoggio con la corsa accesa ricompare, il log ora dice dove.
- `rilascio-312` e i «non giudicati» del treno del 04/12 non erano in questo mandato.
