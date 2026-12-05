# Giro 644 — PO-828: sul gol subito il tiro passa dentro l'eroe (gi33)

Ramo `sviluppo/giro644-gi33-tiro-eroe`, creato da `sviluppo/giro629-allungo-gol-subito` (fb6787d8: al momento del giro main era a
7.999.258 e il 629 non risultava ancora unito). GAME_VERSION e docs/governo non toccati.

## Misura (prima)
Sonda `misura-605` / guardiano `allungo-629` (corpi accesi, teatro acceso, esito forzato `fail`). Su gi33 («Muro in area! Blocca il
tiro») il gol subito nasce SENZA consegna in volo (`inbound` null) e la corda sorgente→nostra rete passa a **0,20-0,27 u dalla radice
dell'eroe** (tre corse: 0,20 · 0,27 · 0,33): il pallone attraversa le gambe. Lo scarto laterale del 7.248 (3 u di lato) vive solo nel
segmento `inbound` (src/12, `_ogF48`), quindi qui non scatta. Fra i 6 gol subiti col gesto «allungo» solo gi33 e gi133 non hanno
consegna; gi133 nasce gia' a 1,4-1,5 u dalla corda.

## Cosa cambia (solo src/12 + strumenti)
Blocco «giro 644» nel moto orizzontale dell'arco (accanto alla pancia del tiro a giro 7.231). Sul gol subito senza consegna, coi corpi
accesi e fuori dal banco del gate (`_cineTest`), quando l'arco PARTE (sorgente fissa) si misura la distanza della corda dalla radice
dell'eroe: sotto 1,5 u il volo prende una pancia laterale B·sin(u·π) dal lato opposto all'eroe, quanto basta perche' nel punto di
passaggio il pallone stia a 1,5 u (tetto 4 u; niente se l'eroe e' a ridosso della sorgente, f<0,08, o della porta, f>0,94). La pancia
vale 0 agli estremi: partenza, bersaglio in porta, ingresso in rete e gol non cambiano. Il blocco del giro 629 punta la gamba sul punto
di passaggio CURVATO (`sr.current._g644`). Testimone `_g644` letto da `__CPM_SCIV381` (B, f, d0). Rosso `__CPM_NO_G644`.

## Cosa NON cambia
L'eroe non viene spostato; nessun tocco del pallone (decisione 7.248); esiti con consegna (gi44 45 132 157), esiti riusciti, gate.

## Misure (dopo)
Guardiano nuovo `npm run tiro-eroe-644` (gol subiti senza consegna, corpi accesi). Buona = pallone-radice minimo >= 1,0 u e minimo 3D
piede-pallone >= 0,30 u. Verde: tutte buone. Rosso: almeno una col tiro dentro.

| scena | verde: pallone-radice · pancia B · minimo 3D piede-pallone | rosso `__CPM_NO_G644` |
|---|---|---|
| gi33 | 1,13 u · −3,52 (f 0,12, d0 0,17) · 0,66 | 0,27 u (DENTRO) · 0,52 |
| gi133 | 1,49 u · 0 (nessuna pancia) · 0,71 | 1,49 u · 0,75 |

La prima taratura (soglia 1,3 u, tetto 3,5) dava 1,05 u su gi33 e angolo gamba 41° (sopra i 40° di allungo-629): portata a 1,5/4.
Con la taratura finale allungo-629 resta 6/6 buone (gi33: u 0,55 · 23° · piede fuori 0,84 · radice-pallone 1,16 · 0 tocchi).
Il minimo resta sotto l'1,5 voluto perche' su gi33 l'eroe sta vicino alla sorgente (f 0,12) e il punto piu' vicino della curva cade
prima di f.

Foto: `docs/sviluppo/giro644/644-gi33-prima-dopo.jpg` (sonda `foto-644.mjs`, fotogramma subito dopo il passaggio): prima il pallone
esce da sotto il corpo dell'eroe, dopo passa di fianco. Camera di gioco quasi dall'alto; non posso confermare come si legge in
movimento sul telefono.

## Controlli girati
`node ci-runner.mjs giro tiro-eroe-644 allungo-629 allungo-605 validate-situations goal-postarc` sul codice finale: **22/22 verdi,
nessun passo ripetuto**. validate-situations **14/14, impronta 00001505** · goal-postarc · allungo-605 · le 17 sentinelle (mappa-unica,
test:logic, save-compat, replay, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97, web-237 e le altre).
`check-src` allineato. Riga nella MAPPA: aggiunto a quella di allungo-629 (`src/12-|src/13-`); `mappa-unica` verde.
Non girati: piede-598, catena `notte` e mappa intera (le fa il treno). STABILITA.json e foto del collaudo grafico riscritte dalla
catena non committate.

## Cosa resta aperto
- Voce nuova: su un gol subito senza consegna con l'eroe a ridosso del tiratore (f < 0,08) la pancia non si applica; oggi nessuna
  scena misurata ci cade (gi133 nasce gia' a 1,4 u), ma se capita il tiro puo' ancora sfiorare il corpo.
