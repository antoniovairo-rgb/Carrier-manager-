# Giro 629 — PO-791: sul gol subito l'eroe si allunga verso il pallone, e lo manca

Ramo `sviluppo/giro629-allungo-gol-subito`, creato da main (7.999.255). GAME_VERSION e docs/governo non toccati.
Decisione del PO (questionario 05/12, scelta A): «sul gol subito l'eroe si allunga verso il pallone anche se lo manca».

## Misura su main (prima)
Sonda `misura-605` (corpi accesi, teatro acceso), esito forzato `fail`, le 21 scene difensive col gesto «allungo». I gol subiti
(`goal_against`, `toOwnGoal`) sono 6: gi33, gi44, gi45, gi132, gi133, gi157. Nel fotogramma in cui il tiro passa piu' vicino
all'eroe (in pianta):

| scena | tempo della clip | piede fuori dalla radice | piede-pallone |
|---|---|---|---|
| gi33 | 0,07 | 0,23 u | 0,45 u |
| gi44 | 0,07 | 0,19 u | 1,98 u |
| gi45 | 0,13 | 0,23 u | 0,86 u |
| gi132 | 0,11 | 0,20 u | 1,19 u |
| gi133 | 0,03 | 0,21 u | 1,43 u |
| gi157 | 0,07 | 0,18 u | 1,69 u |

Due cause:
1. **Tempo.** Il tiro passa accanto all'eroe a u 0,03-0,13 di `allungo582`, cioe' mentre carica. La gamba si distende (u 0,40-0,62)
   quando il pallone e' gia' 4-5 u oltre (dump di gi45: a u 0,42 il pallone e' a 4,6 u). L'arco del gol subito parte senza attesa:
   la consegna del giro 7.244/7.248 arriva gia' in corsa accanto all'eroe.
2. **Direzione.** La mira del gesto (7.517/7.636) si latcha sul bersaglio dell'arco, che sul gol subito e' la nostra rete: la gamba
   va verso la porta, non verso il pallone.

## Cosa cambia (solo src/12 + strumenti)
Blocco «giro 629» subito dopo il blocco del giro 605, prima dell'avanzamento dell'arco. Vale solo coi corpi accesi e fuori dal banco
del gate (`_cineTest`): il gate resta bit-identico.
Quando l'esito e' un gol subito (`toOwnGoal`, non riuscito) e l'eroe suona `allungo582`, finche' il pallone non gli e' passato:
1. si calcola il punto della traiettoria piu' vicino alla radice dell'eroe e quanto manca perche' il pallone ci arrivi;
2. il tempo della clip si porta avanti perche' la gamba sia distesa (u 0,50) in quell'istante: salto diretto finche' la clip sta
   ancora entrando (peso sotto 0,6, la dissolvenza lo copre), poi al massimo 3 volte la velocita';
3. la mira del gesto punta quel punto, corretta con la direzione vera del piede che si allunga (col mancino e lo specchio non e'
   sempre l'avanti);
4. solo quando il tiro nasce accanto all'eroe senza consegna in volo (gi133: 1,5 u, passa al primo fotogramma) l'arco aspetta che la
   gamba sia fuori, tetto 0,45 s. Con la consegna in volo il pallone non si ferma mai.

Testimoni: `sr.current._g629` (letto da `__CPM_SCIV381`, che ora porta anche il piede che si allunga `epx/epz/epy`), `__CPM_G629`
(solo con `__CPM_REC`). Rosso `__CPM_NO_G629`.

## Cosa NON cambia
- Il pallone, l'arco, il suo bersaglio e la sua durata; il mancato tocco (decisione 7.248): l'eroe non viene spostato sulla
  traiettoria e nessun gol subito e' toccato (minimo piede-pallone 3D 0,58-1,38 u).
- Esiti riusciti e respinte (blocco del giro 605), clip `allungo582`, tabella GESTI, punteggi, salvataggi.

## Misure (dopo)
Guardiano nuovo `npm run allungo-629` (6 gol subiti, corpi accesi). Una scena e' buona se al passaggio del tiro u e' fra 0,30 e 0,72,
l'angolo fra radice→piede che si allunga e radice→pallone e' al massimo 40°, il piede e' fuori almeno 0,55 u, e il pallone non e'
toccato (minimo 3D >= 0,30 u).

| scena | verde: u · angolo · piede fuori · piede-pallone | rosso `__CPM_NO_G629`: u · piede fuori |
|---|---|---|
| gi33 | 0,55 · 34° · 0,84 · 0,59 | 0,07 · 0,23 |
| gi44 | 0,51 · 9° · 0,81 · 1,37 | 0,07 · 0,19 |
| gi45 | 0,51 · 7° · 0,85 · 0,63 | 0,13 · 0,23 |
| gi132 | 0,52 · 9° · 0,84 · 0,72 | 0,11 · 0,20 |
| gi133 | 0,56 · 15° · 0,83 · 0,76 | 0,03 · 0,21 |
| gi157 | 0,51 · 29° · 0,64 · 1,34 | 0,07 · 0,18 |

Verde 6/6 buone, 0 toccate · rosso 0/6. ⚠️ La prima stesura (giro del corpo a dt*8) era instabile: gi133 e gi157 oscillavano fra
15-23° e 35-50° fra due corse (4/6 una volta). Riparata, non ripetuta: giro del corpo a dt*14 e, solo nell'attesa senza consegna,
l'arco aspetta anche il verso (entro 15°). Dopo la riparazione: 6/6 a mano e verde alla prima prova nella catena. Soglie: verde >= 80% buone e nessun tocco; rosso <= un terzo.
Riga nella MAPPA (`src/12-|src/13-`, prima di allungo-605); `mappa-unica` verde col verde e rosso con la mappa vecchia.

Foto: `docs/sviluppo/giro629/629-allungo-gol-subito-prima-dopo.jpg` (gi45 e gi132, fotogramma subito dopo il passaggio del tiro;
sonda `foto-629.mjs`). La camera di gioco e' quasi dall'alto: la gamba distesa si legge, la profondita' meno. Non posso confermare
come si legge in movimento sul telefono.

## Controlli girati
Catena `node ci-runner.mjs giro allungo-629 allungo-605 validate-situations piede-598 difesa-582 difesa-343 scivolate-381
gk-dive-sync goal-postarc` sul codice finale: **24/25 verdi**, nessun passo ripetuto tranne piede-598. allungo-629 198 s ·
allungo-605 · validate-situations **14/14, impronta 00001505** · difesa-582 · difesa-343 · scivolate-381 · gk-dive-sync ·
goal-postarc · le 17 sentinelle (mappa-unica, test:logic, save-compat, replay, career-critical, battito-264, partita-vera,
schermate-97, web-237 e le altre). `check-src` verde, `mappa-unica` verde.
**piede-598 rosso 3 su 3 nella catena** (intercetto gi158 a 0,78 e 1,37 u, una volta mediana 1,17 u), con la catena che fa girare i
passi lenti a due a due. Rigirato DA SOLO: main 7.999.255 verde (mediana 0,29 u, gi158 0,11/0,16 u) e questo ramo verde (mediana
0,31 u, gi158 0,18/0,12 u). Il blocco 629 non tocca intercetti ne' scivolate (solo gol subito con `allungo582`). Lo leggo come
guardiano sensibile al carico, non come regressione; non posso confermarlo oltre queste due corse.
Non girati: catena `notte` e mappa intera (le fa il treno). I file che la catena riscrive (STABILITA.json, foto del collaudo
grafico) non sono committati.

## Cosa resta aperto
- gi33 («Muro in area! Blocca il tiro»): il tiro passa a 0,19-0,27 u dalla radice dell'eroe, cioe' DENTRO il corpo (in una corsa
  misurato a 1,77 u: la posizione dell'eroe varia fra le corse). Il piede si allunga verso il pallone e non lo tocca (0,59 u), ma il
  pallone attraversa le gambe: e' il caso «sembra un autogol» del 7.248, senza l'offset di 3 u laterali perche' manca la consegna in volo.
- Voce nuova: piede-598 rosso 3/3 dentro la catena a due passi per volta, verde da solo su main e sul ramo: guardiano sensibile al carico.
- Voce nuova: su gi33 (gol subito senza consegna in volo) il tiro passa attraverso il corpo dell'eroe; serve lo scarto laterale del
  7.248 anche quando il tiro non ha la consegna `inbound`.
- Voce nuova: l'eroe resta dov'e' (0,86-1,80 u dalla traiettoria): con la gamba distesa il piede arriva a 0,6-1,4 u dal pallone.
  Se il PO vuole un «quasi» piu' stretto, l'eroe andrebbe avvicinato alla traiettoria durante la consegna (con il rischio di tocco
  da tenere sotto controllo).
