# Rapporto giro 897 · PO-1107 · blocco a S4 W39 nella sonda misura-888

**Esito: difetto della SONDA, non del gioco.** Nessuna modifica a `CARRIER-MANAGER-AV.html` (nessun bump di versione).

## Misura
- Base `0dc4d24`. `misura-888.mjs 4 8` (club 0-3): 3 carriere su 4 arrivano a 5 stagioni, il club `stu` si ferma a S4 W39 («blocco», 9 passi uguali). Non riproducibile da solo né con `CPM_ID`: il seme del nome (`Misura Ottantotto<k>`) e il pallone random cambiano la carriera. Rate osservato: 2 carriere su ~40 che arrivano a S4 W39 (club `stu`, `val`).
- Catturato con un registro per passo (schermata prima/dopo, esito, contatore dei tocchi) su una carriera che ha ripetuto il difetto (club `wba`): a S4 W39 si vedono **7 passi `nat:euroMondiale`**, poi `lived`, poi `advanced`: 9 passi sulla stessa settimana. Cinque secondi dopo, lo stesso `step()` risponde `seasonEnd` con schermata `seasonAwards`: il gioco chiude la stagione.
- Causa: il giro 723 porta la fase finale dell'Europeo/Mondiale a W39; con `__CPM_SIM_NAT=1` la sonda la gioca una gara per passo. Il conto «stessa settimana più di 8 volte = bloccato» (stesso criterio del 888) contava quelle gare come mancato avanzamento. Capita solo nelle stagioni in cui l'eroe è qualificato (S4 qui), da cui il «S4 W39».
- Esclusi: `doAdvanceWeek` ignorato dal filtro anti doppio tocco (`_tapAdv449`): nel registro l'`advanced` viene eseguito e il galà compare dopo ~1 s; `career-sim-test.mjs` non è toccato (non usa `__CPM_SIM_NAT`: i tornei li chiude con `clearTournaments`, e la sua soglia vale 2 stagioni).

## Correzione (solo `tests/visual/misura-888.mjs`)
1. un passo `nat:` azzera il conto dei passi fermi (è avanzamento);
2. prima di dichiarare un blocco la sonda aspetta fino a 6 s e richiede `step()`: se risponde `seasonEnd` chiude la stagione e prosegue (un falso blocco non ferma più la misura; un blocco vero resta dichiarato).

## Verifica
Dopo la correzione: 4 processi × 7 carriere × 3 stagioni (28 carriere), nessun «blocco». Limite onesto: il caso S4 con torneo non è provocabile a comando, quindi la prova è «nessun falso blocco su 28 carriere», non una prova del rosso; il registro sopra è la prova della causa. `career-invariants` non rilanciato: non cambia codice di gioco.

## Per il treno
Voce nuova: le altre sonde con `__CPM_SIM_NAT` e un conto «passi uguali = bloccato» (elenco con `grep -ln __CPM_SIM_NAT tests/visual/*.mjs`, 20 file) possono avere lo stesso falso blocco a W39 nelle stagioni con torneo; da controllare se arrivano a quella stagione.
