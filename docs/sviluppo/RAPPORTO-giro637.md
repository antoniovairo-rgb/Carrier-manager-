# Giro 637 — PO-820: esultanze più lunghe e corali nei gol decisivi e nelle partite importanti

Richiesta del PO (05/12 13:50): «le esultanze ai gol, soprattutto in partite importanti e gol decisivi devono essere più lunghe e belle».
Si parte dal giro 577 (esultanze fatte da noi, compagni con un gesto).

Ramo `claude/project-thread-qekpwz` (creato da main 7.999.255; il treno aveva indicato `sviluppo/giro637-esultanze-decisive`, ma questa
sessione può spingere solo sul suo ramo). Toccati `src/11` (peso del gol), `src/12` (coro dei compagni, abbraccio dell'eroe), `src/15`
(durata e piano), più guardiano, sonda fotografica, mappa e una riga di `package.json`. `GAME_VERSION`, main e `docs/governo` non toccati.

## Questionario del PO (05/12, tre schede, tutte con la prima opzione consigliata)

1. Durata dell'esultanza sul gol decisivo in partita importante: **«Circa 7 secondi»** (consigliata).
2. Cosa fanno i compagni: **«Solo i 3-4 più vicini»** (non la consigliata, che era «tutti dal marcatore»).
3. Quali partite contano come importanti: **«Come l'ingresso in campo»** (consigliata) = `tipoIngresso206`: finale, Nazionale, derby,
   coppa europea, peso della gara >= 7 (lotta scudetto, salvezza, fine stagione, ex club, rivale).

Decisione minore presa da me con la regola «la consigliata»: il gol che pesa ma non decide (intensità 2) dura 5 s.

## Causa misurata (braccio rosso `__CPM_NO_G637` = main)

- **Il peso della partita non arrivava mai al gol**: `goalCelebRef.bigMatch` è scritto `false` fisso (commento del 7.371: «entrerà col
  prossimo giro») e il piano lo passava così a `goalContext`, che non ne faceva niente nel calcolo dell'intensità. Un gol del vantaggio al
  30' di un derby valeva come in una partita qualunque (intensità 1).
- **Durata massima 4,2 s** (tabella `[2,2 · 2,8 · 3,5 · 4,2]`), e due tetti a 4,6 s nell'avanzamento.
- **Nessun compagno arrivava accanto all'eroe** (giro 577: il più vicino a 12,6 u; qui, gol forzato sul posto, minimo 4,1 u, corsa
  sotto la curva 8,0 u): l'abbraccio non c'era mai.

## Cosa cambia

1. **Peso della partita** (`goalContext`, src/11): nuovo campo `peso` (il tipo dell'ingresso in campo, calcolato in `buildCelebPlan`
   con `tipoIngresso206`). In una partita importante ogni gol che cambia l'esito sale di un gradino: vantaggio/pareggio 1 → 2, gol
   decisivo 2 → 3. Gol che non cambiano l'esito (2-0, goleada) e autorete restano come prima.
2. **Durata** (src/15): `[2,2 · 2,8 · 5,0 · 7,0]` s per intensità 0-3. I gol normali restano 2,2-2,8 s. Tetti dell'avanzamento
   alzati da 4,6 a 9 s (altrimenti la scena dopo richiamava l'eroe mentre esultava, il difetto del 7.384). «Continua» la salta sempre.
3. **Esultanza corale** dall'intensità 2 (piano `coro`):
   - l'eroe che corre (sotto la curva / alla bandierina) **all'arrivo fa un gesto nostro** (stemma, pugni o orecchie, scelta seedata);
   - i **4 compagni di movimento più vicini** (entro 40 u, scelti una volta per esultanza) partono quasi subito, lo raggiungono e fanno
     l'**abbraccio**; gli altri entro 40 u si fermano dove sono, girati verso di lui, e applaudono o alzano il braccio;
   - passata metà esultanza, con almeno due compagni accanto, **l'eroe chiude nell'abbraccio** (eccezione dichiarata alla regola
     «un gesto per scena» del 7.396, solo per questo caso).
4. Testimone solo collaudo `__CPM_G637W` (durata del piano, coro, compagni arrivati, tempo di scena). Rosso `__CPM_NO_G637`: tutto come
   prima (peso ignorato, durate di prima, niente coro, niente abbraccio dell'eroe).

## Cosa NON cambia

- La scelta delle voci (`CELEBRATIONS`), le clip del giro 577, la regola delle braccia ferme in corsa (giro 152), la corsa verso i propri
  tifosi (giro 420), l'esultanza col gol del compagno, la festa di fine partita e la premiazione.
- La regia della camera durante l'esultanza (vedi «Cosa resta aperto»).

## Misure (guardiano `esultanze-637`, corpi accesi, gol forzati con intensità imposta)

| | verde | rosso `__CPM_NO_G637` |
|---|---|---|
| intensità: derby 30' / normale 30' | 2 / 1 | 1 / 1 |
| intensità: finale 75' / normale 75' | 3 / 2 | 2 / 2 |
| goleada 88' nel derby = fuori dal derby | 1 = 1 | 1 = 1 |
| gol decisivo, corsa sotto la curva: piano · scena | 7 s · 6,7 s | 4,2 s · 3,9 s |
| gol decisivo, stemma sul posto: piano · scena | 7 s · 6,7 s | 4,2 s · 3,8 s |
| compagni arrivati accanto (entro 3,4 u) | 3 e 4 | 0 e 0 |
| fotogrammi dell'eroe nell'abbraccio | 53 e 54 | 0 e 0 |
| gesto nostro dell'eroe (anche in fondo alla corsa) | sì e sì | no (corsa) e sì (stemma) |
| gol normale (intensità 0) | 2,2 s, nessun coro | 2,2 s |
| errori di pagina | 0 | 0 |

## Controlli

- `npm run esultanze-637`: **verde + rosso come attesi** (tabella sopra).
- `node ci-runner.mjs giro esultanze-637` (guardiano + 17 sentinelle) su 7.999.255: **18/18 verdi** (esultanze-637, mappa-unica, test:logic,
  save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237,
  career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97). La catena ha riscritto foto in `docs/collaudo-grafico`:
  ripristinate, non committate.
- Altri guardiani dell'esultanza: `esultanze-577` verde + rosso · `celebration` OK · `esultanza-152` verde (19 esultanze, nessuna in
  volo) + rosso (6 in volo). La prima corsa di `esultanza-152` è caduta per il tetto di tempo (`timeout 580`, girava in parallelo con
  altre due): rifatta da sola, verde.
- Non girati: `celebration-visible`, `esultanza-braccia`, `esultanza-420`, la mappa intera (la gira il treno).
- `node tools/check-src.mjs`: ricomposto coerente coi frammenti.

## Foto

`docs/sviluppo/giro637/637-prima-dopo-sequenza.jpg` (e cartella del progetto `giro637/`): stesso gol decisivo forzato, un fotogramma
per secondo di scena d'esultanza, vista telefono, di giorno. Sopra il rosso (finisce a 3,5 s), sotto il verde fino a 6,5 s: i compagni
arrivano e si stringono attorno all'eroe. Il nome visibile è quello del giocatore di prova («Foto637»).

## Cosa resta aperto

- **La camera resta lontana**: nella sequenza l'abbraccio si legge a fatica perché la regia dell'esultanza non stringe sull'eroe.
  Voce nuova: «Regia dell'esultanza: inquadratura più stretta sull'eroe e sull'abbraccio nei gol decisivi».
- **Nessuna prova in partita vera** con un derby o una finale: il peso è provato su `goalContext` e i gol in partita con intensità
  imposta. Non posso confermare quanto spesso esca l'esultanza da 7 s in una stagione.
- Su un telefono lento il tempo di scena scorre più piano del reale: l'esultanza da 7 s può durare di più a orologio (il tetto
  dell'avanzamento è 9 s reali, poi la scena va avanti comunque).
- Collaudo sul telefono non fatto.
