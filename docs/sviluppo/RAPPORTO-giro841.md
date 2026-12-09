# Rapporto giro 841 (PO-841) — quanto in fretta sale la popolarità

**Esito:** misurato, non cambiato niente in `src/`. Nella carriera simulata la popolarità arriva a 100 in **4-5 stagioni per il giocatore forte, 4-7 per il medio, 5-8 per lo scarso**. Il «tre stagioni» del PO è la coda veloce di questa distribuzione (forte/medio fortunati: 85-94 a fine S.3), non la regola.

## Come ho misurato
Sonda nuova `tests/visual/misura-popolarita-841.mjs` (non guardiano): gioca 7 stagioni sugli handler veri (`__CPM_CAREER`, stesso percorso di `career-sim-test`, partite **simulate** e non giocate a mano) partendo da pro S.1, 19 anni, popolarità 20 (default), tre profili: scarso (OVR 58, club prestigio 52), medio (70, 74), forte (82, 90). Due giri per profilo, 0 errori di pagina. Il motore non è seedato, quindi i due giri differiscono: per questo la forbice.

Popolarità a fine stagione (giro 1 / giro 2):

| Stagione | scarso | medio | forte |
|---|---|---|---|
| S.1 | 24 / 26 | 39 / 35 | 43 / 35 |
| S.2 | 28 / 65 | 66 / 61 | 67 / 74 |
| S.3 | 57 / 86 | 77 / 94 | 85 / 86 |
| S.4 | 72 / 90 | 84 / **100** | 87 / **100** |
| S.5 | 83 / **100** | 84 / 100 | **100** / 100 |
| S.6 | 89 / 100 | 93 / 100 | 100 / 100 |
| S.7 | 95 / 100 | **100** / 100 | 100 / 100 |

Salti ≥5 punti in una settimana: 3-7 per giro (es. «il CT non ti convoca» a S.3 W.39 +14, voci di mercato dell'agente +5).

## Cosa guida la salita (dal codice, non tutto misurato)
- `popGain` (src/05) attenua i guadagni: freno d'inizio carriera `0,40 + partite/130 + (stagione−1)·0,09` (tetto 1) e rendimenti decrescenti ×1 sotto 50, ×0,68 sotto 65, ×0,42 sotto 80, ×0,24 sotto 90, ×0,12 oltre. Arrivati a 80 il freno è già a pieno regime, ma **non esiste un calo naturale**: nei punti che ho cercato in `src/` la popolarità scende solo per eventi negativi (−1…−8), mai per il passare del tempo.
- Le fonti sono decine di eventi settimanali da +4…+15 (`WEEKLY_EVENTS`, `ef.popularity`) più premi/cerimonie. Alcuni punti **aggirano `popGain`** e scrivono il valore pieno: +4 amichevole nazionale (src/18 ~4273), +8 Coppa delle Nazioni (~4720), +15 (~4992), +6 per ogni vittoria nei KO europei live (~4814).
- Non ho attribuito la salita fonte per fonte: serve una sonda col registro dei delta (prossimo passo se vuoi la taratura fine).

## Taratura proposta (stime, NON misurate né applicate)
La curva la decidi tu. Le tre opzioni, consigliata prima:

1. **Più freno in cima (consigliata).** Cambiare solo i gradini oltre 65: ×0,68→0,60, ×0,42→0,30, ×0,24→0,15, ×0,12→0,06. L'inizio carriera non cambia; arrivare a 100 diventa raro e lento (stima: 100 non prima della S.8-10 per un forte, molti profili medi si fermano sui 90). Pro: gli «idoli» restano pochi. Contro: i numeri alti diventano quasi irraggiungibili per lo scarso.
2. **Tutto più lento.** Moltiplicare il guadagno di `popGain` per 0,6 a ogni stadio. Stima: forte a 100 verso S.7-8, medio S.9-12. Pro: una sola costante. Contro: rallenta anche l'inizio, dove ora 20→40 in una stagione ha già un freno.
3. **Calo naturale.** −1 a settimana (o −3 a stagione) sopra 70 se non giochi/segni, e far passare da `popGain` i quattro punti che lo aggirano. Pro: il mantenere la fama costa; Contro: tocca più punti e il salvataggio (nessun campo nuovo, ma cambia la media delle carriere esistenti).

Qualunque scelta tocca src/05 (e opzione 3 anche src/18): serve la catena completa + `career-critical` + `save-compat`; la misura finale si rifà con questa stessa sonda (`PROFILO=forte STAGIONI=8 node misura-popolarita-841.mjs`).

Limiti: partite simulate (a mano si segna/vince diversamente), un solo paese/lega, stagione 1 da pro senza il periodo U18.
