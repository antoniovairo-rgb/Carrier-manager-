# Rapporto giro 888 · PO-1098 · quando salta la cessione del senatore

Ramo `sviluppo/giro888-cessione-misura`, base `sviluppo/giro878-spogliatoio-diviso-2` (a7fd45e). **Il giro misura e non cambia il gioco**: nessun file di `src/` né `CARRIER-MANAGER-AV.html` toccato, GAME_VERSION e docs/governo intatti. Unico file nuovo di codice: la sonda `tests/visual/misura-888.mjs` (neutra, non è un guardiano).

## Esito in una riga
Nelle carriere giocate con gli handler veri, **la cessione non è mai saltata: 14 volte su 14** (carriere con lo scontro dello spogliatoio chiuso) il riquadro «🧳 La cessione» è comparso in W19-23 e, con un giocatore che risponde subito, è stato risolto. **Il campione è piccolo** e la politica del giocatore simulato è la più favorevole alla cessione: lo dico qui sotto, non è una prova che non salti mai.

## Come ho misurato
- Sonda `misura-888.mjs`: parte da un professionista (ovr 78, 24 anni, contratto lungo, `sagas:{}`) in club diversi del pool `CLUBS`, e lo fa giocare con `__CPM_CAREER.step()` (liveCurrentWeek → simulateAndAdvance/doAdvanceWeek → nuova stagione, tornei simulati con `__CPM_SIM_NAT`). Ogni settimana legge `sagaView` (la stessa funzione che disegna il riquadro), lo stato `sagas.spogliatoio` / `sagas.senatore878`, e se una saga è a schermo la risolve col primo tasto (la card è una fisarmonica: prima si apre l'intestazione).
- Per ogni stagione con scontro chiuso classifica: cessione vista in W19-23 oppure saltata, e il motivo (altra saga a schermo · scontro chiuso dopo W23 · club cambiato/prestito · perdente non in rosa · settimane non passate dalla Home).
- Giro locale in sessione, non su GitHub Actions: costa circa 15 s per stagione, tre processi in parallelo da meno di 10 minuti. Su Actions si può allargare il campione con `node misura-888.mjs <nClub> <nStagioni>` e `CPM_CLUBS_DA` per club diversi.

## Numeri
| Passata | Carriere × stagioni | Scontro chiuso | Cessione vista W19-23 | Saltata |
|---|---|---|---|---|
| unica valida (dopo la correzione del conteggio) | 18 × 5 | 14 | **14** | **0** |

Per attribuzione: nessun salto, quindi nessun motivo da elencare. Nelle stesse carriere, saghe diverse viste a schermo in qualche settimana (capitano, erede) non hanno impedito la cessione.
Una prima passata (12 carriere) l'ho scartata: contava come «scontro» anche le stagioni successive, perché lo stato di una saga **non si azzera mai al cambio stagione** (vedi sotto). Non cito i suoi numeri.

## Cose misurate o lette nel codice che contano
1. **Ogni saga si vive una sola volta per carriera.** `p.sagas[id]` non viene mai cancellato (`grep sagas` in src: solo scritto) e la seconda passata di `sagaView` salta chi ha già uno stato («già vissuta»). Quindi lo spogliatoio e la cessione capitano **al massimo una volta in tutta la carriera**; è il comportamento del giro 871/878, non l'ho cambiato. Se il PO li vuole ricorrenti è una scelta sua.
2. **Priorità delle saghe**: `sagaView` mostra una saga alla volta; prima quelle già in corso con l'episodio maturo, poi la prima che si accende dai fatti, nell'ordine dell'array (la cessione è l'ultima). In W19-23 possono precederla: capitano (trigger fino a W23), erede (fino a W19), rinnovo (fino a W19). Ognuna dura 1-3 episodi: la cessione scivola di qualche settimana, e poiché il suo trigger vale 5 settimane di fila non serve che una saga resti a schermo tutte e cinque per farla saltare. Nelle 14 carriere non è successo. Non posso dire quanto spesso capiti con campioni più grandi.
3. **Il caso che non so misurare**: la cessione parte solo se il giocatore **apre il riquadro** (e sceglie) entro W23; lo stato non si scrive finché non scegli. La sonda risponde sempre subito. Un giocatore che avanza le settimane senza guardare la Home la perde: non posso confermare quanto spesso, non c'è telemetria su questo.
4. **Limite della sonda**: tutte le carriere si fermano a S4 W39 (la sonda non gestisce la schermata di fine stagione di quel giro e interrompe); per questo le stagioni misurate sono meno delle 90 teoriche. Non ho indagato se W39 sia un difetto del gioco o solo del mio ciclo: da guardare in un giro a parte.

## Proposta (solo se vuoi, è una scelta di Antonio)
I dati **non mostrano** che la cessione salti spesso per colpa di altre saghe. Il rischio vero è il punto 3 (giocatore distratto). Se Antonio vuole azzerarlo, le due strade sono: farla passare dal passaggio di settimana (tocca i tre percorsi, area delicata) oppure aggiungere un avviso in W22. **Mi fermo qui: non ho proposto né toccato niente.**

## Cosa NON cambia
Gioco, salvataggi, guardiani, MAPPA, docs/governo. La sonda non ha riga nella MAPPA perché non è nominata da nessuno script npm (neutra per la regola del giro 328).

## Controlli
| Controllo | Esito |
|---|---|
| `node misura-888.mjs` (3 processi, 6 club × 5 stagioni) | ✅ girato, 14/14 |
| Catena gate/guardiani | **non girata**: nessun file del gioco è cambiato |

## Voce nuova
Voce nuova: «Le saghe di carriera (spogliatoio, cessione, …) capitano una volta sola per carriera: lo stato non si azzera al cambio stagione. Decidere se devono ripetersi.»
Voce nuova: «La sonda di carriera si ferma a S4 W39 con `step()`: capire se è un difetto del gioco.»
