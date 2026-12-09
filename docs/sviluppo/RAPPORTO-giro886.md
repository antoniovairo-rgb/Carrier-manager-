# Rapporto giro 886 · PO-913 — stranieri in ogni rosa

Antonio, 07/12 09:13: «in ogni rosa ci devono essere almeno 2/3 stranieri, max 5!»

## Misura prima di toccare
`CPM_MISURA=1 node tests/visual/stranieri-886.mjs` su main (bd7f6fd): **288 rose di club su 288 con 0 stranieri**
(stagione 1, letti dal nome: nessun cognome fuori dal vivaio della bandiera del club). Causa: `generateTeamRoster`
(src/09) pescava i 23 nomi solo da `nomiNazione713(club.nat)`.

## Cosa cambia
- `generateTeamRoster` (src/09): ogni rosa di club ha **da 2 a 5 stranieri**. Il numero è fisso per club (hash del club:
  2/3/4/5 alla pari), sugli stessi slot del club. Chi occupa lo slot cambia col mercato come tutti (generazione `_gen`, ogni
  ~7 stagioni) e il nuovo arrivato è di nuovo straniero, con una nazione sua.
- Nazioni pescate (pesate): Brasile 3, Argentina 3, Francia/Spagna/Portogallo/Senegal/Croazia 2, Olanda, Belgio, Germania,
  Inghilterra, Italia, Turchia, Danimarca, Marocco, Giappone, Corea 1. Mai la bandiera del club né un vivaio uguale al suo.
  Nomi e cognomi solo dai vivai che l'audit già scansiona (`NAME_BY_NAT` + `NOMI_NAZ713` via `nomiNazione713`).
- Lo straniero ha il campo `naz` (bandiera) nella voce di rosa; i giocatori locali non hanno campi nuovi.
- **Nazionali escluse** (id che finisce in «-nt»: tutte le voci di `NAT_CLUB_DATA` e i ripieghi «xx-nt»).
- Rosso `window.__CPM_NO_G886`: rose come prima.

## Rose dei salvataggi (strada prudente, di notte senza domande)
La rosa **non è salvata**: è derivata da club + stagione. Quindi nessun salto di SAVE e nessuna migrazione: un salvataggio
vecchio vede le rose nuove al primo caricamento. Per non cambiare chi c'è già dove si nota:
- gli stranieri non vanno mai sullo **slot 10** (eroe / rivale) né sui **3 slot dei compagni dello spogliatoio**
  (stessa permutazione di `generateTeammates`/`syncTeammateNames`): capitano, mentore, amico, rivale restano gli stessi;
- il nome locale dello slot resta fra gli «usati», così nessun altro slot scala a un nome diverso.
Misurato: in 4.320 rose (288 club × 15 stagioni) **ogni slot non straniero ha lo stesso nome di prima** e lo spogliatoio è
identico. Cambiano i nomi dei 2-5 slot stranieri (e quindi il loro numero di maglia, giro 639).
⚠️ Nei salvataggi, le righe già scritte (marcatori nello storico, diario) possono citare il vecchio nome locale di uno di
quegli slot: restano come testo del passato, non le ho riscritte.

## Controlli
| Controllo | Esito |
|---|---|
| `npm run stranieri-886` verde (15 stagioni) | VERDE — 4.320 rose, 14.655 stranieri, rose con 2/3/4/5: 1170/1125/1185/840 |
| `stranieri-886` rosso (`__CPM_NO_G886`) | ROSSO ATTESO — 864 rose su 864 con 0 stranieri |
| `node tools/audit-copyright.mjs` | VERDE — 0 riferimenti |
| `npm run save-compat` | VERDE 15/15 |
| `npm run test:logic` | VERDE |
| `npm run career-critical` | VERDE |
| `npm run mappa-unica` | VERDE (riga `src/05-|src/09-`) |
| Trenino su GitHub Actions (`verifica-guardiani.yml`, tipo trenino, rilascio=no) | avviato sul ramo dopo il push: esito nella risposta del giro |

Non girati in sessione (lasciati al trenino, regola dei crediti): gate 14/14, replay, partita-vera, i guardiani dei nomi
(nomi-*, maglie-639, spogliatoio-182).

## Cosa NON cambia
Ruoli, moduli, numero di giocatori (23), nomi degli slot locali, spogliatoio, rivale, nazionali, SAVE_VERSION, GAME_VERSION.

## Aperto
- Voce nuova: mostrare la bandiera accanto al nome degli stranieri nella Rosa del Club (il campo `naz` c'è già; non l'ho
  messo a schermo per non toccare la grafica di notte).
- Voce nuova: la «Primavera» (club U18) segue la stessa regola (2-5 stranieri): se Antonio vuole le giovanili tutte locali,
  basta escludere i club `isU18` in `slotStranieri886`.
