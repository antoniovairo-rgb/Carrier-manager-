# Rapporto giro 559 — il rilascio automatico non recupera piu' i tag dei rilasci manuali

**Decisione PO, 04/12/2026 12:32 UTC (scheda):** «No: un giro toglie il recupero».
Contesto: ogni tag `v*` fa partire `android-build`, che pubblica su Play (giro 546, decisione PO 04/12 11:06). Il recupero del
giro 505 (PO-720), al primo rilascio automatico, avrebbe creato in un colpo solo i tag di tutte le versioni pubblicate a mano.

## Causa misurata

Sul repository vero (origin/main 7.999.243, ultimo tag sul remoto `v7.999.220`, misurato con `git ls-remote --tags`), la regola
del 505 applicata al prossimo rilascio elencava **23 tag da creare: 7.999.221 → 7.999.243**, tutti nello stesso push atomico del
vagone (misura: braccio rosso di `rilasci-546`, sezione D, sotto). Cioe' 23 tag `v*` in piu' che potevano far partire la
pubblicazione su Play.

## Cosa cambia

- `tools/rilascio-vagone-312.mjs`: «decidi» non calcola piu' `tag_mancanti` (sempre `[]`) e lo dichiara nelle note della decisione
  («[giro 559] tag dei rilasci manuali non recuperati: si tagga solo questa versione (decisione PO 04/12)»). Il rilascio automatico
  tagga **solo la propria versione**. Nuova funzione esportata `tagManualiDaCreare` = `[]`, oppure la regola del 505 col rosso.
- Rosso: `CPM_NO_G559=1` = recupero del giro 505 com'era (i tag mancanti tornano nel push). `CPM_NO_G505` non ha piu' effetto.
- **Le versioni pubblicate a mano senza tag (7.999.221-243 e le prossime) restano senza tag: e' voluto (decisione PO 04/12).**

## Cosa NON cambia

- La regola pura `tagMancanti` e `storiaDopoUltimoTag` restano nel file (servono al braccio rosso e alla sezione A di rilascio-312).
- `prepara`/`pubblica` invariati: con `tag_mancanti` vuoto il ciclo dei tag manuali e il loro pezzo di push non fanno niente.
- GAME_VERSION, `RILASCIO-AUTO.json`, docs/governo, main: non toccati. **Nessun tag `v*` creato o pushato** su origin (i tag delle
  prove nascono solo nei remoti finti temporanei dei guardiani).
- La base del trenino (giro 546, `ULTIMO-RILASCIO.json`) non cambia.

## Guardiani (tests/visual)

| Controllo | Esito |
|---|---|
| `node rilascio-312.mjs` (B4 rovesciato: due versioni manuali senza tag → rilascia T+3, nessun tag manuale deciso, sul remoto finto T+1/T+2 senza tag, tag esistente intatto, un solo tag nel push) | ✅ VERDE (~60 s) |
| `CPM_NO_G559=1 node rilascio-312.mjs` | ❌ ROSSO atteso, uscita 1: 3 controlli B4 cadono (tag v+1/v+2 decisi, presenti sul remoto, tre tag nel push) |
| `npm run rilascio-312` (verde + rosso, script aggiornato) | ✅ uscita 0 |
| `node rilasci-546.mjs` (nuova sezione D: storia di prova e repository vero → nessun tag da creare) | ✅ VERDE |
| `CPM_NO_G559=1 node rilasci-546.mjs` | ❌ ROSSO atteso: D cade, sul repo vero elencherebbe 7.999.221-243 |
| `npm run rilasci-546` (verde + rosso 546 + rosso 559) | ✅ uscita 0 |
| `node via-poc-338.mjs` · `node trenino-317.mjs` (usano lo stesso strumento) | ✅ VERDE · ✅ VERDE |
| `npm run mappa-unica` (i due guardiani hanno gia' la riga di `tools/rilascio-vagone-312.mjs`) | ✅ verde col verde, rosso con la mappa vecchia |

Catena: il giro tocca solo strumenti del rilascio (niente src/, niente gioco), quindi niente gate di partita ne' catena grafica.

## Cosa resta aperto

- Se un giorno si volessero i tag storici senza pubblicare su Play, servirebbe prima un filtro in `android-build` (non fatto: fuori
  ambito, e la decisione del PO e' di lasciarle senza tag).
- Il treno su GitHub non e' stato fatto girare da qui: i due guardiani girano nel trenino della riga del rilascio.
