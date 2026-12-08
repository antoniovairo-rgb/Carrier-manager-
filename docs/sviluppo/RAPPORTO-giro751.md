# Giro 751 (PO-901) — sonda D di trenino-317 libera da ULTIMO-RILASCIO.json

Antonio, ecco cosa ho trovato e cosa ho cambiato.

## Causa misurata
- Lo scenario D (`tests/visual/trenino-317.mjs`) prendeva la versione V del rilascio finto da `docs/governo/ULTIMO-RILASCIO.json`
  del banco (`git show HEAD:…`). Senza il file V era `null`: nessun commit «V: rilascio finto», quindi «D scelta» (che pretende `!!V697`)
  e il braccio rosso 697 erano rossi.
- Misurato simulando il banco senza file (`CPM_SENZA_ULTIMO_751=1` col comportamento di prima, `CPM_NO_G751=1`): **3 rossi** —
  «D scelta» (base = punta di main), braccio rosso 697, più il rosso di storia `db4da95`.
  ⚠️ Non ho potuto togliere davvero il file con un commit di prova (il comando è stato rifiutato dal classificatore): la misura è
  sull'interruttore, che toglie il file sia dalla lettura di V sia dal main finto.
- Seconda causa dello stesso braccio, trovata misurando: col clone corto (shallow, come nei thread) il main finto non conosce il
  confine della storia, `git log` di `ultimoRilascio()` fallisce sui genitori mancanti e il commit «V: …» non si trova
  («ULTIMO-RILASCIO dice 7.999.270 ma nessun commit di main la porta»). Era uno dei 2 rossi «da storia mancante» visti anche su main.

## Cosa cambia (solo `tests/visual/trenino-317.mjs`)
- V = la versione del gioco da cui il guardiano calcola già V1 (la più alta fra ramo e origin/main, `_vBase`: sempre presente).
- Lo scenario scrive il SUO `ULTIMO-RILASCIO.json` (versione V) nel commit di governo del main finto, come già fa col blocco (giro 435):
  il risultato non dipende più dal file del banco.
- Se il banco è shallow, il clone dello scenario eredita `.git/shallow`: `git log` si ferma al confine invece di fallire.
- Rosso del giro: `CPM_NO_G751=1` (comportamento di prima); misura del banco senza file: `CPM_SENZA_ULTIMO_751=1`.

## Cosa NON cambia
- `tools/trenino-317.mjs` (`ultimoRilascio`, `avanzaGoverno697`, scelta dei guardiani), `rilascio-vagone-312`, src/, GAME_VERSION,
  main, docs/governo, ROSSI-DICHIARATI. Nessuna riga nuova nella MAPPA: `trenino-317` copre già il suo file.

## Esiti (clone corto, ramo di sviluppo)
| Braccio | D scelta | Braccio rosso 697 | Totale rossi |
|---|---|---|---|
| verde, col file | ✅ | ✅ | 1 (db4da95) |
| verde, `CPM_SENZA_ULTIMO_751=1` | ✅ | ✅ | 1 (db4da95) |
| rosso `CPM_NO_G751=1` + senza file | ❌ | ❌ | 3 |
| `CPM_NO_G751=1` col file (= prima) | ✅ | ❌ (shallow) | 2 |
- `mappa-unica`: verde (verde col verde, rosso con la mappa vecchia).
- Resta 1 rosso NON di D: «commit db4da95 non raggiungibile … serve la storia di lavoro/201» (caso del treno vero, vuole la storia
  intera). Su un clone con storia intera non l'ho misurato: non posso confermare che lì il guardiano sia verde, ma questo giro non
  tocca quel controllo.
- NON girati: le sentinelle del trenino (non toccate da un cambio al solo file della sonda), `rilascio-312`, `rilasci-546`.

## Resta aperto
- Voce nuova: il controllo «commit db4da95 non raggiungibile» di trenino-317 resta rosso sui cloni corti (serve la storia di lavoro/201);
  si potrebbe dichiararlo «non giudicabile su clone corto» o fargli fare un fetch mirato. Decisione tua.
