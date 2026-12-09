# Rapporto giro 911 · PO-598 «infortuni dei compagni», pezzo 1 di 2

Ramo `sviluppo/giro911-stato-rosa-1`, da `origin/main` (6bc514d). Nessun tocco a GAME_VERSION, main, docs/governo, ROSSI-DICHIARATI.

## Causa misurata
`generateTeamRoster` (src/09) restituisce per ogni giocatore solo `name`, `role`, `ln` (linea del modulo) e `num` (maglia).
Nessun compagno ha condizione, fragilità o infortunio, e la rosa non è salvata: si ricalcola da club+stagione. Quindi il
rischio d'infortunio dell'eroe oggi non ha nessun altro a cui applicarsi.

## Cosa cambia
- **src/07** (in coda): `statoRosa911(club, stagione, statoPrecedente)`, `voceFisica911`, `allineaStatoRosa911(player)`.
  Il salvataggio porta il campo nuovo `player.statoRosa911 = {v:1, club, s, g:{<nome>:{c,r,i}}}`, una voce per ognuno dei
  **22 compagni** (lo slot 10 della rosa è l'eroe e resta fuori):
  - `c` condizione 0..100 (all'arrivo 84..100),
  - `r` fragilità 0,70..1,30 (il moltiplicatore che userà il pezzo 2),
  - `i` infortunio, sempre `null` per ora.
  I valori vengono da `hashStr(club+nome)`, mai da `Math.random`: lo stesso giocatore nello stesso club ha sempre gli stessi numeri.
- **Allineamento per nome:** chi resta tiene la sua voce (un infortunio lungo del pezzo 2 passerà l'estate), chi arriva prende
  la voce del seme, chi parte esce. Al cambio di club si riparte dalla rosa nuova. Una voce rotta si rifà dal seme.
- **src/17** `migratePlayer`: crea o ripara il campo al caricamento. Additivo e idempotente, **SAVE_VERSION resta 9**.
- **src/18** `CareerApp`: un `useEffect` su `[club.id, season]` lo riallinea quando cambiano club o stagione (trasferimento,
  prestito, rientro, passaggio pro, nuova stagione). Aggiornamento funzionale (`setPlayer(p=>…)`), non fa nulla se è già allineato.
- Peso nel salvataggio: **972 byte**.
- Rosso `window.__CPM_NO_G911`: il campo non viene scritto.

## Cosa NON cambia
- `generateTeamRoster` **non è toccata**: il giro 886 (stranieri, ramo non ancora su main) la modifica, e io lavoro solo sui nomi
  che restituisce. Così non ci sono conflitti e lo stato segue da solo i nomi degli stranieri.
- **Nessun effetto in gioco:** nessuno legge il campo. Partita, formazione, cronaca e pagelle sono identiche.
- Nessun nuovo campo obbligatorio, nessun salto di versione del salvataggio.

## Guardiano
`npm run stato-rosa-911` (verde e poi rosso con `CPM_PROVA_ROSSO=1`). È nella MAPPA nelle righe `src/0[0-8]`, `src/01|1[178]` e `src/18|10`.
- **S** su 288 club × 10 stagioni (2.880 stati): 22 voci, nomi uguali alla rosa senza lo slot 10, intervalli rispettati, `i` null,
  stato deterministico, **0 chiamate a Math.random**.
- **C** passaggio di stagione con una voce «ferita» a mano: chi resta la conserva identica, chi arriva ha la voce del seme, chi parte
  esce. Con un club diverso non eredita niente.
- **M** migrazione vera (`__CPM_MIGRATE`): campo creato, seconda passata identica, voce rotta riparata, voce con infortunio conservata.
  La regola aggiunge una sola chiave: il confronto si fa sulle chiavi, perché altre migrazioni già esistenti pescano a caso
  allenatore, rivale e giornalisti.
- **A** carriera vera: un salvataggio senza campo, una volta caricato, lo ha sul disco (22 voci, b04). Dopo un cambio di club
  (patch) lo stato segue il club nuovo (bay).
- Esiti: **verde VERDE**. **Rosso: cadono M (2) e A (2)**, come atteso.

## Catena (in locale, carriera)
| controllo | esito |
|---|---|
| stato-rosa-911 (verde + rosso) | ✅ |
| save-compat | ✅ |
| tripath-chokepoint | ✅ |
| test:logic | ✅ |
| career-critical (comprende career-invariants) | ✅ |
| career-sim (2 stagioni) | ✅ |
| stab-nat-trigger | ✅ |
| mappa-unica | ✅ |
| check-src | ✅ identico byte per byte |

**Prova d'unione col giro 886:** ho applicato questo giro sopra `origin/sviluppo/giro886-stranieri-rose` e **i sorgenti si
applicano senza conflitti**. Con la prima versione la MAPPA era in conflitto (riga adiacente a quella del 886): ho spostato la
voce in una riga non adiacente. Su quell'unione `stato-rosa-911` è VERDE, `stranieri-886` è VERDE e `mappa-unica` è VERDE.

**Non girati qui:** il gate 14/14, `partita-vera` e il resto della mappa intera. Non tocco motore, partita né 3D, e il campo non è
letto da nessuno; restano comunque al trenino. Il trenino parte sui push di `lavoro/**`, non su `sviluppo/**`: lo farà girare
il rilascio.

## Strada prudente (notte, nessuna domanda)
- Ho tenuto i numeri neutri: condizione all'arrivo alta (84-100) e fragilità centrata su 1. Le soglie vere (circa 6 infortuni di
  compagni a stagione) le tara il pezzo 2 con la misura.
- Lo stato vive nel salvataggio e non nella rosa, così resta separato dal giro 886.

## Resta aperto
- **Voce nuova:** PO-598 pezzo 2. Rischio d'infortunio dell'eroe applicato agli 11 titolari (circa 6 a stagione, `r` come
  moltiplicatore, `i` = {tipo, sett}), recupero settimanale della `c`, e formazione che schiera il sostituto (src/13
  `hRoster`, pagelle, cronaca). Il chokepoint del recupero settimanale deve entrare nei 3 percorsi della settimana: aggiungerlo
  a `tripath-chokepoint`.
- Il campo non è mostrato a schermo (Rosa): se lo vuoi visibile già prima del pezzo 2, è una voce a parte.
