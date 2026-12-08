# Rapporto giro 772 — PO-1026: il procuratore vede il contratto in scadenza

Ramo `sviluppo/giro772-procuratore-scadenza`, partito dalla punta del giro 769 (`sviluppo/giro769-impulsi-logica`, stessa zona di src/06).
GAME_VERSION e docs/governo non toccati.

## Causa misurata
Il giro 769 aveva segnalato che il procuratore legge `contract.years`. Nel gioco nessun contratto ha quel campo: tutti i
contratti scritti (creazione, passaggio pro, rinnovi, trasferimenti, prestiti) sono `{duration, wage, expiresAtSeason}`.
Tre lettori in `src/06-archetipi-agenti-sponsor.jsx` usavano `years`:

| lettore | cosa doveva fare | prima |
|---|---|---|
| `agentHintCheck` | promemoria «prendi un procuratore» per il rinnovo | mai |
| `agentInitiative` | il procuratore bussa: «Il tuo contratto si avvicina alla scadenza…» | mai |
| `agentAdvice` | scheda Procuratore: «il contratto si avvicina alla scadenza» + compito «rinnovo» | mai |

Misura prima della correzione (salvataggio pro, stagione 3, settimana 10, contratto `expiresAtSeason: 3` cioè ultima stagione):
scheda Procuratore vera senza la frase · iniziativa `sponsor/immagine` invece di `contratto/scadenza` · promemoria `null` ·
temi del consiglio `["sponsor"]`. Il guardiano `agent-relation` restava verde perché i suoi salvataggi sintetici scrivono
proprio `years`, il campo che il gioco non usa.

Altri lettori di `years`: solo `anni769` (src/03), che legge già `expiresAtSeason` e usa `years` come ripiego. Nessun altro.

## Cosa cambia
- Nuova funzione `contrattoInScadenza772(p)` in src/06: in scadenza = è l'ultima stagione del contratto
  (`expiresAtSeason` uguale alla stagione in corso, la stessa cosa che la scheda Contratto chiama «è l'ultima stagione») e il
  contratto non è già scaduto. Se manca `expiresAtSeason` legge ancora `years` (salvataggi sintetici dei guardiani di prima).
- I tre lettori passano da lì. Rosso `__CPM_NO_G772` = lettura di prima.

## Coerenza col 769
- L'impulso che forza (`wi_procuratore_push`) con il contratto in scadenza c'è; una settimana dopo «Sto benissimo qui.» no
  (misurato nel guardiano, G4). La correzione non tocca quella condizione.
- L'iniziativa «parliamo del rinnovo» resta anche dopo «resto»: rinnovare è restare, non è una spinta a partire.

## Cosa NON cambia
- `anni769` / `spinta769` (src/03): lì «scadenza» vale ancora con una stagione in più (`expiresAtSeason - stagione <= 1`),
  quindi un biennale appena firmato è già «motivo per forzare». Non l'ho toccato: è la scelta del giro 769 (vedi voce nuova).
- Testi, priorità delle iniziative, cadenze (6 settimane, 10 settimane, max 4 promemoria) invariati.

## Controlli
| controllo | esito |
|---|---|
| `npm run procuratore-772` (nuovo) | verde 5/5 (G1 scheda, G2 iniziativa, G3 promemoria, G4 resto, G5 vecchio `years`); rosso cadono G1-G4 (4/4) |
| `npm run impulsi-769` | verde, rosso 4/4 |
| `npm run agent-relation` | verde |
| `npm run test:logic` | verde |
| `npm run save-compat` | 15 pass · 0 fail |
| `npm run mappa-unica` | verde (riga `src/0[0-8]`) |
| `npm run agent-lifecycle` | **rosso, identico su HEAD prima della correzione** (6 problemi: ingaggio dall'interfaccia, confronto e iniziativa mai arrivati). Non è in nessuna riga della MAPPA. Vedi voce nuova |

Catena completa e prove pesanti: al trenino su GitHub Actions (riga `src/0[0-8]` toccata).

## Voci nuove
- Voce nuova: `spinta769` considera «in scadenza» anche il contratto con una stagione dopo quella in corso (biennale appena
  firmato = motivo per forzare); il procuratore ora usa «ultima stagione». Decidere se allineare i due (consigliato: ultima stagione).
- Voce nuova: il guardiano `agent-lifecycle` è rosso già sulla base (ingaggio del procuratore dall'interfaccia non trovato, confronto
  e iniziativa mai osservati in due stagioni) e non sta nella MAPPA, quindi nessuno lo gira: va riparato o ritirato.

## Aperto
Non ho fotografato la scheda (il guardiano legge il testo della scheda vera). Non posso confermare quante carriere vere
abbiano oggi il contratto all'ultima stagione: dipende dalla durata firmata.
