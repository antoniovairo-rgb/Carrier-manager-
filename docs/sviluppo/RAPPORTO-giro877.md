# Giro 877 · PO-1092 — Seme delle saghe «La fascia», «Il ragazzo», «Il contratto»

## Misura (sulla main di oggi, 252 club × 30 stagioni, solo il seme: niente condizioni su ovr/fiducia)
| Saga | Frequenza dichiarata | Frequenza vera | Club a zero in 30 stagioni |
|---|---|---|---|
| La fascia (capitano) | ~1 su 3 (34%) | **16,3%** | **116 / 252** |
| Il ragazzo (erede) | 30% | **13,8%** | **122 / 252** |
| Il contratto (rinnovo) | settimana 8-19 | settimane uniformi (620-640 per ciascuna) | 0 |

## Cause misurate (due, non una)
1. **`>>` con segno.** `hashStr` restituisce un intero a 32 bit senza segno; con il bit 31 acceso `h>>7` / `h>>6` è negativo, quindi la «settimana fissa» era negativa e non coincideva mai. Metà delle stagioni scelte non partiva mai (34,6% nominale → 16,3% reale).
2. **djb2 su stringhe che differiscono per l'ultima cifra** (`…|capinj|3`, `…|capinj|4`): le stagioni consecutive di un club sono correlate, quindi alcuni club restano a zero per decenni.
«Il contratto» non ha il problema: sceglie sempre una settimana e il vero filtro è la scadenza del contratto; non l'ho toccato.

## Cosa cambia (src/18-career-app.jsx)
- Nuovo `_seme877(club, etichetta, stagione)` = `_mix32(hashStr(...))` (stesso mixer già usato altrove), shift `>>>`.
- Soglia da `%100<34` / `%100<30` a `%1000<163` / `%1000<138`: **la frequenza media resta quella misurata prima** (non raddoppia). Scelta prudente di notte: non cambio il bilancio del gioco. Se vuoi la frequenza dichiarata nei commenti (1 su 3), basta alzare le due soglie: decisione tua.
- Settimane scelte, condizioni (pro, ovr≥74, fiducia≥58, capitano in rosa; età≥24, ragazzo in rosa) e testi: invariati. Nessun bump di SAVE.

## Dopo (stesse formule, estratte dal sorgente)
La fascia: 17,0% · **1 club a zero su 252** · 0 settimane fuori range. Il ragazzo: 13,9% · 7 club a zero su 252 (2,8%: è il caso puro, attesi ~4-7 con p=14% su 29 stagioni) · 0 fuori range. Club a zero 116→1 e 122→7.

## Guardiano
`npm run saghe-877` (node puro, ~1 s): compila il vero `_seme877` e le righe di scelta dal sorgente. Verde: frequenza ±2 punti dalla misurata, nessuna settimana fuori range, club a zero ≤3%. Rosso `CPM_NO_G877=1` (= `window.__CPM_NO_G877`, formula di prima): 34,6% e 29,8%, 1359+1199 settimane negative, 93 e 104 club a zero → esce 1. Riga nella MAPPA di `ci-runner.mjs` (src/18). `mappa-unica` verde.

## Controlli
- build-src + check-src: identico (il file ricomposto cambia come atteso).
- `saghe-877` verde/rosso, `mappa-unica` verde: eseguiti.
- **Non eseguiti qui** (pesanti, li gira il treno su GitHub Actions): gate 14/14, career-invariants, career-sim, replay, save-compat. Non posso confermarli.

## Resta aperto
- Il commento di `capitano`/`erede` diceva 1/3 e 30%: ora dichiara il misurato. La scelta se riportare la frequenza al dichiarato è del PO.
- Il censimento non include le condizioni di gioco (ovr, fiducia, capitano in rosa): la frequenza vista dal giocatore è più bassa di quella del seme.

Voce nuova: «Saghe: frequenza reale vs dichiarata» — decidere se alzare «La fascia» al 34% e «Il ragazzo» al 30% (soglie 163→340, 138→300 in `_seme877`).
