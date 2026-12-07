# Rapporto giro 699 (PO-903) — il campo `npd` uguale su due pagine nuove

Antonio, ecco cosa ho trovato e cosa ho cambiato.

## Causa misurata
- `npd` (registro della cronaca, 7.624) è la distanza dal pallone del più vicino uomo del lato in possesso. La leggeva da `matchPlayersRef`.
- Quello specchio lo scrivono in due modi: l'effetto dopo il disegno (posizioni **confermate**) e tre aggiornamenti che se lo scrivono **dentro la loro funzione** (motore 870 `_stM870.gioc`, scena 23 `scenaMuovi`, palla 84). React quella funzione la esegue **subito** se il componente non ha aggiornamenti in sospeso, altrimenti **al disegno dopo**: in quale caso si cade dipende dalla storia dei disegni della pagina, non dalla partita.
- **Non è un sorteggio senza seme**: è l'istante di lettura. Nessun `Math.random` coinvolto.
- Misura (`sonda-npd-699.mjs`, nuova): stessa partita su due pagine nuove fino al 25', 15 righe. Una riga diversa: 5', `npd` 2,0 contro 0,6. Le posizioni **confermate** (impronta `hC`) erano identiche su tutte le righe, e il loro `npd` (`npdC`) pure. Sulla riga diversa una pagina aveva lo specchio avanti di un aggiornamento (`same:0`), l'altra no. Al 9' lo specchio era avanti su **entrambe** le pagine (0,5 contro 5,3 confermato): stesso valore sbagliato su tutte e due, quindi non si vedeva.

## Cosa cambia
- `src/15-live-match.jsx`: nuovo `_mpC699`, scritto **solo** dall'effetto dopo il disegno; `npd` legge da lì. Rosso `__CPM_NO_G699` = lo specchio di prima.
- Sotto `__CPM_NPD699` (solo sonde) la riga porta anche `npdC`, `same`, `hR`, `hC`: senza bandiera il registro ha gli stessi campi di prima (gli altri guardiani confrontano il registro voce per voce).
- Guardiano `npm run npd-699` (~110 s): due pagine nuove in parallelo per braccio, fino al 20'.
  - VERDE: stessa cronaca, `npd` identico riga per riga e sempre uguale al valore delle posizioni confermate; almeno 10 righe, se no «non giudicato» (= rosso).
  - ROSSO (`__CPM_NO_G699`): almeno una riga con `npd` diverso dalle posizioni confermate.
- MAPPA: `npd-699` nella riga `src/15-`. `npm run mappa-unica` verde.

## Cosa NON cambia
- Nessuna posizione, nessun sorteggio, nessun disegno: `cpmEv` è inerte, cambia solo il numero scritto nel registro.
- `matchPlayersRef` resta com'è per tutti gli altri lettori (vedi «Aperto»).

## Esiti
- `npm run npd-699`: **3 verdi su 3**. Ogni volta 13 righe, `npd` identico, 0 righe fuori dal confermato (specchio avanti su 2 righe, ignorato); rosso 2 righe lette dallo specchio avanti, visto 3 volte su 3.
- `npm run mappa-unica`: verde.
- Giro `node ci-runner.mjs giro npd-699` (guardiano + 17 sentinelle) su 7.999.265: **18/18 verdi** (fra cui replay, save-compat, career-critical, battito-264, partita-vera, gk-dive-sync).

## Censimento dei guardiani che toccano `npd`
| Guardiano / sonda | Come usa `npd` |
|---|---|
| `ingresso-294` (main) | confronta il registro intero fra due pagine, `npd` compreso: era il rosso a caso del giro 694. Con questo giro diventa stabile; il ramo del giro 694 lo esclude già (`CAMPI_TESTIMONE_694`). |
| `audio-161`, `solo-highlight-166`, `riproduci-175`, `riproduci-187`, `passaggio-476`, `battito-264`, `lib/partita-166.mjs` (`seq166`) | lo **escludono** dal confronto (insieme a `ts`/`t`). |
| `partita-vera-guardian` | usa `__CPM_NPD`, un'altra misura per tick: non toccata. |
| sonde senza script npm (`sonda-seme-traccia`, `sonda-divergenza-262`, `_diag175`, archivio) | scrivono il registro su file; nessun verdetto su `npd`. |

Nessun altro guardiano confronta `npd` al decimale.

## Aperto
- Voce nuova: `matchPlayersRef` ha 44 letture in `src/15-live-match.jsx`, anche nella logica del tick (per esempio la decadenza del portatore a 12 u, la base della scena 23). Hanno lo stesso difetto d'istante: a volte leggono le posizioni avanti di un aggiornamento. Oggi il registro (cronaca, pallone, punteggio) resta identico fra pagine, quindi non vedo effetti sulla partita, ma non posso confermarlo per ogni lettore. Rimedio possibile: farle leggere tutte da `_mpC699` o scrivere lo specchio fuori dalla funzione d'aggiornamento; va misurato lettore per lettore.
- Voce nuova: tolto il rosso a caso, l'esclusione di `npd` in `seq166` e nei guardiani dei giri 161/166/175/187/264/476 potrebbe tornare a confronto pieno. Non l'ho fatto (fuori ambito).
- DURATE-GUARDIANI.json: `npd-699` ~110 s (lo scrive il treno).
