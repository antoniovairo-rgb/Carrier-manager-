# Rapporto giro 913 · PO-466 «terza strada dello svincolato: fermati un anno»

Ramo `sviluppo/giro913-fermati-un-anno` da `origin/main` (6bc514d). Nessuna domanda ad Antonio: dove la richiesta lasciava una
scelta ho preso la strada prudente, scritta sotto («Scelte prese da me»).

## 1. Cosa c'era prima (misurato)
- Dalla schermata «Sei svincolato» (giro 198) le strade erano due: tornare a trattare col club vecchio o cercare una squadra.
  La terza della proposta G193-01 non esisteva (rapporto del giro 198, riga 85: «non l'ho fatta, sarebbe una regola nuova»).
- Guardiano nuovo, braccio rosso (`__CPM_NO_G913` = gioco di prima): nessun tasto; scrivendo a mano la pausa nel salvataggio
  40 offerte su 40 tentativi, crescita uguale a chi non si ferma (rapporto 0,99), forma ferma (74 → 74 in 3 settimane).

## 2. Cosa cambia
- **La scelta.** Da svincolato, nelle settimane 1-5 della stagione, la schermata «Sei svincolato» e il riquadro in cima alla Home
  hanno il tasto «⏸ Fermati un anno», con la frase «Un anno senza squadra: niente partite, ti alleni da solo (crescita e forma
  rallentano). Nella stagione N+1 si riparte, con offerte più basse.» Il tocco scrive `player.pausa913 = {s, w}` (campo additivo,
  nessun bump di SAVE_VERSION) e una riga nel registro.
- **L'anno fermo** (stessa stagione, ancora senza contratto). Tutto passa dai chokepoint esistenti, non da un percorso nuovo:
  - `generateTransferOffer` (src/06, chokepoint unico delle offerte: estate, inverno, lista, saga, agente) restituisce `null`,
    come già fa per prestito e ritiro annunciato;
  - `weeklyGrowthFields` (chokepoint di crescita dei tre path della settimana, tripath): probabilità di crescita dell'allenamento
    × 0,5 e campo `form913` = forma che scivola verso 55 del 15% a settimana; i path Simula (lega e coppa) e Avanza scrivono
    `form913` al posto del loro drift di forma quando c'è. Il path della partita dal vivo non lo legge: da svincolato non si gioca;
  - la corsa «Vai al prossimo momento» non si ferma più su «prima trova una squadra» (la stagione deve scorrere);
  - «Negozia rinnovo» e «Fai girare il nome» dicono «Anno fermo: si riparte nella stagione N+1» invece di aprire;
  - la Home dice «⏸ Anno fermo: niente squadra fino alla stagione N+1…» senza i due tasti.
  - Partite: nessuna presenza, come per ogni svincolato (il club gioca senza di te, regola 5.98 EC-1 già esistente).
- **Dopo l'anno** (stagione successiva, finché non firmi). Alla schermata «Sei svincolato» della stagione nuova: «L'anno fermo è
  finito: si riparte. … stipendio −25% e club di un gradino più in basso, finché non firmi» e il tasto «📩 Vedi l'offerta di X»
  con la prima offerta, già generata da `generateTransferOffer`. Ogni offerta di quel periodo esce dallo stesso chokepoint con il
  **taglio dichiarato** `PAUSA913` (src/06): stipendio × 0,75 e fascia di prestigio dei club candidati 8 punti più in basso;
  l'offerta porta `taglio913` e la schermata dell'offerta lo dice in un riquadro giallo in cima. Firmare chiude tutto
  (`contractExpired` false → `statoPausa913` null).

## 3. Cosa NON cambia
- Nazionale: chi è fermo può ancora essere convocato (la regola dello svincolato era già così); la crescita della settimana di
  Nazionale passa dallo stesso chokepoint e quindi è dimezzata anche lì, la forma no.
- Il rinnovo col club vecchio dopo l'anno resta alle condizioni di oggi (soglia di fiducia del giro 94/198), senza taglio.
- Economia (PO-157): nessuno stipendio durante l'anno, come per ogni svincolato; nessuna regola nuova sul conto.
- Il riferimento del taglio è il mercato, non il contratto vecchio: nel salvataggio di prova (stipendio vecchio 9.000/sett. a
  OVR 74) l'offerta tagliata da 2,2 mln/anno resta più alta dei 468 mila di prima, perché il vecchio stipendio del banco era basso.
  Il taglio si misura contro le offerte senza pausa dello stesso giocatore.
- Nessun tocco a motore, partita, 3D, GAME_VERSION, docs/governo.

## 4. Misure (guardiano `npm run svincolato-913`, pagina vera, handler veri)
| | verde | rosso `__CPM_NO_G913` |
|---|---|---|
| tasto «Fermati un anno» nella schermata | sì | no |
| offerte nell'anno fermo (40 tentativi) | 0 | 40 |
| crescita su 600 chiamate del chokepoint, con / senza pausa | 156 / 343 punti (0,45; seconda corsa 184/337 = 0,55) | 353 / 355 (0,99) |
| forma in 3 settimane (step veri), presenze | 74 → 67, 61 → 61 | 74 → 74, 61 → 61 |
| rientro alla stagione nuova: frase + tasto offerta + riquadro del taglio | sì | no |
| 200 offerte dopo l'anno, stipendio medio con / senza pausa | 41.366 / 60.828 (0,68) | 61.488 / 60.797 (1,01) |
| prestigio medio dei club con / senza pausa | 67,4 / 73,1 | 73,1 / 73,1 |
| offerte con `taglio913` | 200/200 | 0/200 |
Il rapporto degli stipendi è 0,68 e non 0,75 perché anche la fascia dei club scende (club più piccoli pagano meno).
Foto (375×667, giocatore di prova): `docs/sviluppo/giro913/dopo-scelta-375.png`, `dopo-home-anno-fermo-375.png`,
`dopo-rientro-375.png`, `dopo-offerta-taglio-375.png`.

## 5. Catena
- `svincolato-913`: verde, rossi bocciati (A e B).
- `tripath-chokepoint`: ✅ i 3 path delegano a ogni chokepoint.
- `save-compat`: 15 pass · 0 fail. `test:logic`: 51 pass · 0 fail.
- `svincolato-198` (stessa schermata): verde, rossi bocciati. `career-invariants`: tutti gli invarianti tengono.
- `mappa-unica`: verde (riga `src/18-|src/10-` con `svincolato-913`). `check-src`: identico byte per byte.
- **Non girati qui**: `offerte-448` (oltre 9 minuti, fermato da me: non giudicato), `career-critical` completo e il resto della
  catena completa. Li gioca il trenino del giro su GitHub Actions al push (src/06 non ha una riga nella MAPPA: per la regola del
  giro 317 il trenino può diventare treno completo).

## 6. Scelte prese da me (strada prudente, da confermare)
1. La scelta si fa solo nelle **settimane 1-5** (mercato estivo), così «un anno» è davvero una stagione; dopo la 5 il tasto non c'è.
2. **Una volta per carriera.**
3. Numeri del taglio: **stipendio −25%, club 8 punti di prestigio più in basso**; crescita **× 0,5**, forma verso **55**.
4. Durante l'anno non si può interrompere la pausa (rinnovo e ricerca chiusi); una saga di mercato già partita prima della scelta
   può ancora consegnare la sua offerta, e firmando la pausa finisce.
5. La Nazionale resta aperta.

Voce nuova: Antonio decide i numeri e le regole della pausa dello svincolato (finestra settimane 1-5, una volta per carriera,
stipendio −25%, club −8 di prestigio, crescita × 0,5, forma verso 55, Nazionale aperta, rinnovo col club vecchio senza taglio).

## 7. Aperto
- Esito del trenino su GitHub (stati del commit «giro/…»), in particolare `offerte-448` e `career-critical`.
