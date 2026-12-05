# Giro 628 — PO-777: la scivolata sul tiro arriva sul pallone e lo devia

Ramo `sviluppo/giro628-scivolata-tiro`, creato da main (7.999.255, fac5c7e). GAME_VERSION e docs/governo non toccati.
Decisione del PO (questionario 05/12, scelta A, riportata dalla madre): «sulla scivolata sul tiro avversario il difensore arriva sul
pallone e può deviare il tiro». Punto aperto dal giro 598: nella reazione al tiro (giro 519) il difensore scivola dove sta.

## Causa misurata (prima, main)
Sonda `misura-598` (17 scene, 5 per tipo, corpi accesi, teatro acceso, esito ok e fallito), riga `src=519`: il piede del difensore che
scivola sul tiro resta a **0,88 · 1,62 · 2,92 · 3,06 · 2,99 · 10,70 · 4,95 · 14,41 · 3,21 · 7,48 u** dal pallone (due casi a 0,35-0,46
u: pallone vicino solo al primo fotogramma). Il codice (src/12, reazione 519 + coda del giro 343) dà al difensore più vicino all'eroe
(entro 9 u) la clip della scivolata nel fotogramma del contatto, **dove sta**: nessuno lo porta sulla linea del tiro, e il pallone non
lo incontra. In più, misurato al contatto: il difensore più vicino all'eroe sta spesso **alle spalle** di chi tira (proiezione sulla
corda -0,11 / -0,27 su gi72), dove nessuna scivolata può arrivare al pallone.

## Cosa cambia (solo src/12 + strumenti)
Blocco «giro 628» (`_arma628`, `_piede628` e due blocchi per fotogramma), solo sul **tiro** (`hlType` shot: non rigore, non punizione,
non colpo di testa), non sul «murato» (ha già il suo uomo, giro 241), solo **coi corpi accesi** (a corpi spenti, il banco del gate, non
fa niente):
1. Al contatto (stessa coda del giro 343, quindi mai prima del tiro) si guarda se il difensore della reazione 519 può arrivare sulla
   linea del tiro: proiezione sulla corda fra 5% e 75%, distanza dal punto ≤ 2,2 u di gamba + 10 u/s per il tempo che serve al pallone.
   Se lui non ci arriva, si prende l'avversario di movimento che ci arriva più facilmente. Se nessuno ci arriva: scivola e lo manca,
   come prima («può» deviare).
2. Il punto della deviazione sta sulla corda, 0,8 u fuori dal lato del difensore (con `min(0,8, distanza)` la piega misurata era di
   4 gradi, invisibile), a non meno di 0,26 s di volo.
3. Il difensore porta il **piede** sul punto (bersaglio = punto − (piede − radice), come il giro 598), passo 6-15 u/s, guardando il tiro.
4. Il pallone va **rasoterra al piede vero** (le ossa del piede, entro 1,2 u dal punto deciso), e da lì riparte verso il **bersaglio
   deciso dal motore** con un rimbalzo a campana (altezza 0,6 × quella del tiro, fra 0,5 e 1,6 u) e la stessa quota d'arrivo:
   **l'esito resta quello del motore** (gol, parata, palo, fuori), cambia la strada.
5. Testimone `__CPM_DEV628` (solo sonde): perché non c'è deviazione, oppure piede-pallone al tocco, angolo della piega, distanza
   d'arrivo dal bersaglio. Rosso `__CPM_NO_G628`: tutto come prima.

## Cosa NON cambia
- Gli esiti e le loro probabilità (`decideExecution`), i testi, il punteggio: la deviazione è il modo in cui il 3D arriva all'esito già
  deciso. Nessun salvataggio toccato.
- Rigore, punizione, colpo di testa (reazione 519 di testa), cross, il «murato» (giro 241), l'intercetto e gli altri casi del giro 598.
- Il banco del gate (corpi spenti): nessuna deviazione, firma golden invariata.

## Misure (dopo)
Guardiano nuovo `npm run deviazione-628` (scene di tiro 2, 22, 62, 72, 145, esito riuscito e fallito, corpi accesi):

| braccio | deviazioni toccate | piede-pallone al tocco | angolo | arrivo sul bersaglio del motore | reazione 519, piede-pallone |
|---|---|---|---|---|---|
| verde | **9/9** | mediana **0,15 u** (max 0,22) | mediana **12°** (3-19) | 0,00 u (8 su 8 misurate) | 0,16-0,58 u (un caso 3,13: corsa senza deviazione) |
| rosso `__CPM_NO_G628` | 0 | — | — | — | 0,80 · 1,73 · 2,24 · 2,29 · 3,07 · 3,44 · 3,91 · 4,03 · 5,31 u |

Esiti coinvolti nel verde: 4 gol, 3 parate, 2 fuori (gol deviati compresi: il pallone entra lo stesso).
Casi senza deviazione, per scelta: tiri cortissimi (corda 1,3-3 u, eroe dentro l'area piccola) e tiri al volo (pallone a 3,2 u al
contatto); difensore che non arriva in tempo.

## Controlli girati
Catena `node ci-runner.mjs giro deviazione-628 piede-598 difesa-343 scivolate-381 reazione-252 squad-react validate-situations` sul
codice finale (commit 7e566a8): **24/24 verdi**, nessun passo instabile: deviazione-628 303 s · piede-598 512 s · difesa-343 287 s ·
scivolate-381 849 s · reazione-252 462 s · squad-react · validate-situations **14/14, impronta 00001505** (909 s) · le 17 sentinelle
(mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285,
home-298, web-237, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97). `check-src` verde, `mappa-unica` verde.
Prima stesura scartata (dichiarata): il testimone non registrava nulla perché anche l'arco del tiro in highlight porta `ballArcIsBG`
acceso; tolta quella condizione. File rigenerati dai controlli (collaudo-grafico, STABILITA.json) rimessi com'erano, non nel giro.
Non girati: catena `notte` e mappa intera (le fa il treno); goal-postarc e outcome-not-goal (toccano l'arco del tiro: consigliati al treno).

## Foto
`docs/sviluppo/giro628/628-prima-dopo-deviazione.jpg` (anche in /mnt/project-files/giro628/), sonda `tests/visual/foto-628.mjs`:
a sinistra il rosso (gi72: il difensore scivola accanto all'eroe, il tiro va via), a destra il verde (gi2: la scia del pallone piega
sul piede del difensore in scivolata e va verso la porta). La foto del verde è scattata appena il testimone segna il tocco, quindi il
pallone è già oltre il piede di qualche passo: la piega si vede nella scia. Le due foto sono di scene diverse (la raffica del rosso
tiene la scivolata più vicina fra quattro scene). Nomi in scena: solo il nome di prova «FOTO628» e nomi inventati.

## Resta aperto
- Voce nuova: un tiro deviato che finisce fuori dovrebbe dare **calcio d'angolo**, non rimessa dal fondo; oggi l'esito «fuori» resta
  quello del motore e la ripresa non sa della deviazione (non misurato cosa mostra la ripresa).
- Voce nuova: la cronaca e il riquadro non dicono «deviato»: il testo dell'esito è quello del motore.
- Su alcune corse del banco la scena si chiude prima del tocco (2 su 8 nella sonda delle foto, che rallenta la pagina con gli scatti):
  è il limite noto della finestra d'esito a pochi fotogrammi (CLAUDE.md 7.460); non posso confermare cosa succede su un telefono lento.
- Non collaudato sul telefono del PO.
