# Rapporto giro 710 — PO-922 «gli assist vanno a buon fine ma il compagno non segna, la parata non è evidente»

Ramo `sviluppo/giro710-parate-assist`, creato da main (`064481f`). GAME_VERSION non toccata, docs/governo non toccato.

## Le parole di Antonio

«molto spesso gli assist vanno a buon fine ma il compagno non segna, il più delle volte la parata del portiere non è evidente» (07/12, 10:22).

## 1. Quanto spesso il compagno non segna (misura, nessuna correzione)

Sonda nuova `misura-710.mjs`: 6 partite vere dal salvataggio S12 (pilota automatico, politica «assist», semi 1234, 2021, 7, 99, 5, 42),
esito deciso dal motore (`giocaScena`, testimone `__CPM_RES218`). Stessi numeri su main e sul ramo (la correzione non tocca il motore):

| esito del motore sull'assist | scene |
|---|---|
| passaggio intercettato | 1 |
| **passaggio arrivato** | **24** |
| di cui: compagno a segno | 8 (**33,3%**) |
| di cui: tiro parato | 12 (50%) |
| di cui: tiro fuori | 2 |
| di cui: tiro murato | 2 |

Come funziona oggi (src/14, `giocaScena`, ramo `assist`): passato il passaggio, il compagno tira da 88-92 di avanzamento, quasi centrale,
con pressione 1, e la sua probabilità di segnare è portata a `0,28 + 0,8 × xG del punto`, con tetto 0,60 (decisione PO 7.999.2 / giro 93
PO-298), prima della gestione del vantaggio e del debito.

**Confronto col reale.** L'unico dato verificabile che ho trovato è la conversione delle «big chances» (Opta: «situazione in cui ci si
aspetta ragionevolmente che la squadra segni») per club in Premier League 2022/23, al 17/11/2022: dal 27,8% (Wolverhampton) al 58,8%
(Bournemouth) — fonte: [premierleague.com, «Which Premier League team are best at converting big chances?»](https://www.premierleague.com/en/news/2910303).
Una media di lega da fonte primaria non l'ho trovata: **non posso confermarla**. Il nostro 33% sta dentro quella forbice, nella parte
bassa. Con 24 tiri il margine statistico è largo (circa ±19 punti al 95%): «molto spesso non segna» corrisponde a 2 tiri su 3 sbagliati,
che è vicino alla parte bassa del calcio vero, non fuori. **La frequenza è una scelta di taratura per te**: non l'ho cambiata.

Il dato che spiega meglio la sensazione è un altro: **metà degli assist riusciti finisce con una parata** (12 su 24) e, come sotto, quella
parata in scena non si vedeva.

## 2. La parata non si vedeva (causa misurata)

Testimone nuovo `__CPM_REC710` (src/12, solo sonde): sul fotogramma DISEGNATO, dall'istante in cui parte il tiro del compagno, annota
post-arco, gesto del portiere, distanza pallone-portiere, portiere nel quadro e sua altezza apparente.

Su main (16 tiri del compagno parati, stesse 6 partite):

- **il portiere si sposta di 0,03 u (mediana)**: il tiro del compagno convergeva SULLA posizione del portiere (src/12, ramo `assist_shot`,
  giro 95 D3: «il tiro va sul portiere»), e il tuffo partiva a u 0,72 del volo verso il 55% della distanza dal pallone, cioè verso se
  stesso. Una parata da fermo, a palla addosso;
- tuffo armato prima del contatto solo 5 volte su 16 (nelle altre c'era un gesto residuo o il contatto arrivava prima);
- a corpi accesi (foto sotto, «prima») la clip del tuffo parte lo stesso, ma **dal lato sbagliato**: nella parata 3 il portiere è a terra
  sul palo destro e il pallone respinto sta a sinistra.
- portiere nel quadro 100%, altezza apparente 0,06 dell'immagine (vedi «resta aperto»).

## 3. Cosa cambia (src/12, ramo `assist_shot` parato, un solo punto)

- il tiro parato del compagno va **a lato del portiere**: 2,4 u dalla parte del pallone se il punto è dentro i pali (|z| ≤ 2,9),
  altrimenti dall'altra parte (tiro sul palo lontano); se il portiere è fuori dai pali, il lato più vicino al centro;
- il portiere **parte quando il pallone lascia il piede** (u 0,25, la reazione) verso quel punto, con durata 0,80 s sul volo di 0,80 s:
  arriva disteso al contatto; il filtro anti-raffica 7.603 non cancella questo tuffo (un gesto rimasto dalla consegna non è un tuffo vero);
- il contatto è alle mani (pallone entro 1,2 u dal corpo in tuffo, prima 2,5 u dal punto di partenza) e la **respinta va verso l'esterno**
  (lato del tuffo, 5-8 u/s, seminata sulla scena invece di `Math.random`).

Rosso: `__CPM_NO_G710` (torna esattamente il percorso di prima). Sotto `__CPM_G145GEO` (geometria di prova del giro 145, solo sonde) vale il
percorso di prima, perché è quello che il braccio rosso di contatto-103 giudica.

## Cosa NON cambia

Esiti del motore, chiavi, riquadro, cronaca, tabellino, conversione del compagno; tiro fuori / palo / murato del compagno (ramo `_m298`);
gol del compagno; parate dei tiri dell'eroe; camera.

## 4. Misure dopo

Stesse 6 partite (corpi spenti, esiti del motore identici: 8 gol, 12 parati su 24):

| | main | giro 710 |
|---|---|---|
| spostamento del portiere (mediana, tutte le 16 parate) | 0,03 u | **1,56 u** |
| distanza minima pallone-portiere (mediana) | 1,78 | 1,46 |

Guardiano `npm run parata-710` (parate provocate come highlight-95 `CPM_G138PARATA`, semi 1234 e 99, corpi spenti):

| braccio | parate col contatto | tuffo prima del contatto | spostamento al contatto |
|---|---|---|---|
| verde | 7 | 7 | 2,11 · 2,10 · 2,10 · 2,40 · 2,18 · 2,39 · 2,38 → **mediana 2,18** |
| rosso `__CPM_NO_G710` | 7 | 7 | 0,03 · 0,06 · 0,03 · 0,61 · 0,02 · 0,47 · 1,83 → **mediana 0,06** |

Soglie: verde ≥ 3 parate col contatto, tuffo prima del contatto in tutte, mediana ≥ 1,5 u; rosso mediana < 0,6 u.

A corpi accesi (seme 1234, 3 parate provocate): spostamento al contatto 1,15 · 1,32 · 1,46 (prima 0,02 · 0,36 · 0,99).

Foto (corpi accesi, fotogramma del contatto, schermo 412×915, ritagliate sulla porta):
`docs/sviluppo/giro710/710-parata-prima-dopo.jpg` — parata 1 e parata 3, prima e dopo. Prima: portiere tuffato verso il palo, pallone
dall'altra parte (parata 3). Dopo: il pallone arriva alle mani del portiere disteso e la scia della respinta parte da lì.

## Controlli

Catena del giro `node ci-runner.mjs giro parata-710` sul build finale: **18/18 verdi** (mappa-unica, test:logic, save-compat, replay,
migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, **parata-710** 609 s,
career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97). `mappa-unica` verde con la riga nuova (parata-710 nella riga
src/12|src/13 e fra i LENTI).

⚠️ Onestà sulla sequenza: la tabella delle 6 partite, quella del guardiano e le foto sono state misurate con la prima stesura della regola
del punto (punto «stretto» ai pali con `clamp`). Dopo ho cambiato solo il caso del portiere vicino a un palo o fuori dai pali (si sceglie
l'altro lato senza stringere il punto) ed escluso la geometria di prova del giro 145; la catena 18/18, con parata-710 verde e rosso, è
sul build finale, ma i numeri di quella corsa non li ho conservati.

Non girati da me (li gira il treno): contatto-103, highlight-95, parata-100, che giudicano lo stesso ramo `assist_shot` parato
(pallone entro 6 u dal portiere: con questo giro il pallone arriva alle sue mani, quindi mi aspetto verde, ma non posso confermarlo).

## Sovrapposizione col giro 702

Il giro 702 (tuffi del portiere sui gol, PO-906) tocca `src/12` in altri due punti (driver del tuffo sul gol dell'eroe, ~r. 8557, e guardia
del gol del compagno, ~r. 11044). Questo giro tocca il ramo `assist_shot` **parato** (~r. 7121-7140) e aggiunge un testimone dopo il
disegno (~r. 16340): righe diverse, nessun conflitto atteso all'unione. Entrambi toccano `ci-runner.mjs` e `package.json` (righe diverse).

## Resta aperto

- **Frequenza dei gol del compagno**: decisione tua (sotto).
- **Il portiere è piccolo nel quadro**: altezza apparente 0,06 dell'immagine sulla parata (eroe in mediana 0,14). La camera non l'ho
  toccata. Voce nuova: «sulla parata del portiere, inquadratura più vicina alla porta per qualche istante».
- A corpi accesi lo spostamento è minore (1,2-1,5 u contro 2,1-2,4): la traslazione col GLB è più lenta. Il pallone arriva comunque alle
  mani (foto); non posso confermare la resa sul telefono senza il tuo collaudo.
- Voce nuova: «la clip del tuffo del portiere parte anche quando la posizione non si sposta (dal lato sbagliato rispetto al pallone) su
  altri rami che armano il tuffo» — visto qui solo sul ramo assist, non misurato altrove.
