# Giro 814 (PO-1051) — angolo-642: più casi, meno «non giudicato»

**Solo controlli.** Cambiato `tests/visual/angolo-642.mjs` (2 righe). Gioco, soglie e `misura-642.mjs` invariati.

## Misura di partenza
Verde da solo sul codice di main: 2 tiri deviati e usciti su 8 scene (5 min a ~11 fps). Il resto delle scene finisce «non deviato»: `caso` (arco non armato) o `lontano` (nessun difensore arriva sulla linea del tiro).

## Cosa ho provato
1. **Forzare il tipo d'esito** (`__CPM_FORCE_KIND`, prima della scena e poi subito prima di «risolvi»): **scartato**. L'etichetta del tiro cambia ma il pallone no (kind «saved» che esce in angolo, «wide» che finisce sul portiere), quindi il guardiano giudicherebbe un'etichetta in disaccordo col tiro: due giri verdi falsamente rossi.
2. **Scene che il 628 raggiunge per prime**: lista `22,145,22,145,62,2` (gi22 e gi145 deviano più spesso; gi2 e gi62 finiscono spesso «lontano»). Giri massimi 5 → 6 (36 scene). Il guardiano si ferma appena ha i casi, quindi il tetto non costa tempo quando i casi arrivano.

## Esiti (nessuna soglia toccata, nessun caso scartato a mano)
- Verde: 3/3 ✅ (usciti 2, 4, 2; scene giocate 9, 12, 19).
- Rosso (`__CPM_NO_G642`): 3/3 ✅ (usciti 2, 2, 2; scene 6, 3, 4).
- mappa-unica ✅ (verde col verde, rosso con la mappa vecchia).

## Cosa resta aperto
- **Non posso confermare** che il «non giudicato» non si ripresenti: la resa per scena è bassa (~15-25%) e varia col carico; il tetto di 36 scene lo rende improbabile (stima mia, non misura), non impossibile. Se ricapita, il passo dopo è provocare la deviazione nel gioco (l'esito «fuori» scelto dal motore, non dall'etichetta), cioè toccare il codice.
- Non girati: catena completa, mappa intera (nessun file di codice toccato).

**Voce nuova:** con `__CPM_FORCE_KIND` il tipo del tiro (`hlOutcomeKind`) non coincide col bersaglio dell'arco in una scena forzata: da guardare se serve forzare l'esito nelle sonde.
