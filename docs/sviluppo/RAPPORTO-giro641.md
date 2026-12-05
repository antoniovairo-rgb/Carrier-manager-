# Giro 641 — difficolta-156 ritarato su PO-360 (PO-515)

Ramo `sviluppo/giro641-difficolta-po360`, base main `fb0cbbd` (7.999.257). `GAME_VERSION`, `src/`, il file di gioco e `docs/governo`
non toccati.

**Scelta del PO** (questionario 5/12, 15:32 ora di Roma): «Tengo PO-360». Si tiene il voto delle simulate di PO-360 (pagella del
motore + «+0,3» sotto OVR 72) e si ritara il controllo `difficolta-156` su quei valori. Oggi il giocatore non deve vedere differenze.

## In breve

- **Il gioco non cambia.** Le tre modifiche al gioco del giro 383 (mister che ignora i voti simulati, soglia del bonus di forza 74,
  pendenza dei gol 0,03) **non sono portate qui**: avrebbero cambiato titolarità e minuti anche per chi gioca. Restano sul ramo
  `sviluppo/giro383-difficolta` (vedi «Voce nuova» in fondo).
- Il controllo giudica ora la curva del gioco con PO-360: **20/20 nel verde**, e ha un rosso nuovo che si accende se qualcuno spegne
  PO-360 (il voto torna severo): **5 celle fuori**.

## 1. Misura su main 7.999.257 (eroe neutro, stile unico, 2 stagioni per carriera)

| corsa | gavetta voto/gol/vitt/min/tit | affermazione | élite | declino | nei bersagli storici PO-156 |
|---|---|---|---|---|---|
| 20 semi (80 carriere) | 6,69 / 0,162 / 38,1 / 68,9 / 66,0 | 6,77 / 0,380 / 53,8 / 84,5 / 91,0 | 7,05 / 0,607 / 59,7 / 89,4 / 98,9 | 6,82 / 0,369 / 58,4 / 76,9 / 78,6 | 7/20 |
| 10 semi, corsa 1 | 6,69 / 0,146 / 37,8 / 70,4 / 67,8 | 6,79 / 0,398 / 55,2 / 82,3 / 87,9 | 7,00 / 0,583 / 56,9 / 88,5 / 97,6 | 6,73 / 0,299 / 56,1 / 68,9 / 66,3 | 10/20 |
| 10 semi, corsa 2 | 6,70 / 0,150 / 37,5 / 70,9 / 68,4 | 6,80 / 0,399 / 55,1 / 81,8 / 86,6 | 7,06 / 0,609 / 59,8 / 89,0 / 98,4 | 6,75 / 0,327 / 57,0 / 69,8 / 68,0 | — |

Le due corse a 10 semi (quelli del controllo) differiscono di ≤0,06 sul voto e ≤3 punti sul resto. Con 20 semi il **declino** sta a
77' e 79% titolare contro 69' e 67%: i semi 11-20 sono altre carriere (club diverso per seme pari/dispari). La prima stesura dei
bersagli, messa sui 20 semi, faceva uscire il declino col controllo a 10 semi (18/20): **i bersagli stanno sui 10 semi del controllo**,
cioè sullo strumento che giudica.

## 2. Cosa cambia

| file | modifica |
|---|---|
| `tests/visual/difficolta-156.mjs` | bersagli nuovi = media delle due corse a 10 semi: gavetta 6,7 / 0,15 / 38 / 70 / 68 · affermazione 6,8 / 0,40 / 55 / 82 / 87 · élite 7,0 / 0,60 / 58 / 89 / 98 · declino 6,75 / 0,31 / 57 / 69 / 67. **Tolleranze invariate** (±0,2 · ±0,08 · ±8 · ±8 · ±10). I bersagli del giro 69 restano nel file come `BERSAGLI_156` e il conto delle celle dentro quelli è stampato come informazione. Braccio nuovo `--rosso641` (o `CPM_NO_G641=1`): accende `__CPM_NO_G158` + `__CPM_NO_G310F`, cioè spegne PO-360 |
| `tests/visual/package.json` | `difficolta-156` = verde + `--rosso` + `--rosso641` |

**Cosa NON cambia:** il gioco (nessun file in `src/`, nessun ricomposto), il salvataggio, il criterio del verde (20/20) e del rosso (≥4
celle fuori), il numero di semi (10). La MAPPA non cambia: il controllo sta già nelle righe src/18|src/10, src/16 e src/0[0-8].

## 3. Esiti dei controlli (tutti su questo ramo)

| controllo | esito |
|---|---|
| `difficolta-156` verde | ✅ **20/20** (6,71/0,159/39,5/72,0/70,4 · 6,78/0,394/54,0/82,4/87,6 · 7,01/0,578/57,4/88,7/97,8 · 6,69/0,291/54,9/70,1/68,3), 0 carriere rotte, 0 pageerror, 147 s |
| `--rosso` (`__CPM_NO_156`, curva piatta) | ✅ rosso visto, **10/20** (fuori titolarità/minuti 100%/90', élite vitt 36,8 e gol 0,32…) |
| `--rosso641` (PO-360 spento) | ✅ rosso visto, **15/20**: fuori i voti di gavetta 5,98, affermazione 6,48, declino 6,47 e gavetta minuti 55,4 / titolare 44,6%. Con PO-360 spento la curva sta **20/20 nei bersagli storici** del giro 69: conferma che i bersagli vecchi erano la curva di prima di PO-360 |
| `npm run mappa-unica` | ✅ verde |

Non ho girato la catena completa né le sentinelle: il giro tocca solo il controllo e il suo script npm (regola del trenino: «file di un
guardiano → il suo script»).

## 4. Aperto

- `difficolta-156` in `docs/governo/ROSSI-DICHIARATI.json` («rosso identico alla base»): ora è verde, la riga si può togliere (lo fa
  la madre, il giro non scrive docs/governo).
- Margini a 10 semi: la cella più vicina al bordo nelle tre corse è declino titolare (66,3-68,3 contro 67 ±10), lontana dal bordo.
- Voce nuova: **doppi conteggi del giro 383** (bonus di forza dell'eroe del giro 69 che si somma all'occasione nel motore del giro
  158; mister che legge il voto delle simulate). Misurati nel giro 383, sono cambi del gioco: il PO oggi ha chiesto «nessuna differenza»,
  quindi restano sul ramo `sviluppo/giro383-difficolta`, da decidere se e quando portarli. Se un giorno entrano, i bersagli di questo
  controllo vanno rimisurati.
