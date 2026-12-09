# Rapporto — giro 915 — PO-467 (parti c e d di G189-06)

Ramo `sviluppo/giro915-promesse-provini`, partito da `sviluppo/giro912-esordio-prima-squadra` (3757248). `GAME_VERSION` e
`SAVE_VERSION` non toccati, `docs/governo` non toccato. Codice: `src/17-menu-creazione-pannelli.jsx` (offerte e titolo del provino),
`src/19-app-root.jsx` (la scelta dell'offerta). HTML ricomposto, `check-src` = IDENTICO BYTE PER BYTE.
Rosso unico `window.__CPM_NO_G915` = gioco di prima. Guardiano nuovo `npm run provini-915` (riga della MAPPA `src/01|17|18|19`).
Foto 412x915 in `docs/sviluppo/giro915/` (nessun nome del giocatore a schermo).

## (d) Il titolo dopo il provino

**Misura prima.** Il titolo dipendeva solo dal voto dell'ultimo provino (`>= 7,5` → «Prestazione da predestinato!»), le offerte dal
punteggio dei tre (gol ×2 + voto medio ×5, soglia 50). Provato sul braccio rosso, caso «voti alti, pochi gol» (voti 7,8 · 7,7 · 7,9 e
un gol): titolo **«Prestazione da predestinato!»** e poi **due offerte della fascia bassa** (41 punti). Foto `prima-titolo-alti-pochi-gol-412.png`.

**Cosa cambia.** Il titolo usa la stessa misura delle offerte. Dopo il provino k i gol si proiettano al passo tenuto finora
(gol × 3/k × 2 + voto medio × 5); dopo il terzo la proiezione è esattamente il punteggio delle offerte. Fasce: oltre 50 «Prestazione
da predestinato!», oltre 42 «Bella prova…», oltre 34 «Prova sufficiente», sotto «Provino in salita» (stessi quattro titoli e frasi di
prima; cambia solo cosa li decide). Sotto il titolo una riga dice i numeri: «Totale: 1 gol e voto medio 7,8, cioè 41 punti per gli
osservatori (gol ×2 + voto ×5). Sotto la soglia di 50: ti cercano due club della fascia più bassa.» Ai provini 1 e 2: «Finora … Se
continui così arrivi a N punti…». Dopo il terzo provino la frase dello scout non parla più di «prossimi provini» (era già così prima).

**Misura dopo (provini-915).** «Voti alti, pochi gol»: «Prova sufficiente», 2 offerte. «Sopra» (8 gol, 8,5): «Prestazione da
predestinato!», 3 offerte. Funzione del titolo ai provini 1/2/3: 39/42/41 contro 41 delle offerte; 61/60,5/58,5 contro 58,5.

## (c) Cosa promette ogni offerta

**Misura prima.** L'offerta mostrava solo nome, lega e prestigio. Il mister della Primavera non era quello del club: lo estraeva a
caso la migrazione della carriera (`'coach' in newP` → `pick(COACH_NAMES)`); nessuna crescita legata alla scelta.

**Cosa cambia.** Sotto ogni offerta quattro righe, tutte calcolate con le funzioni che il gioco usa davvero:
- **Ruolo**: «Titolare dalla prima» o «Parti dalla panchina», da `calcCoachDecision` con i valori di partenza della carriera
  (fiducia 60, forma 70, fatica 0, ruolo primavera) — conta il tuo livello contro quello della rosa (mostrati).
- **Mister**: `coachDiClub23` (lo stesso che si usa per i trasferimenti dei professionisti). La scelta lo **scrive** in `player.coach`.
  Due offerte della stessa schermata non promettono lo stesso mister (16 cognomi: misurato Ferrari due volte su tre offerte).
- **Dove giochi**: `stadiumConfigFor` — nome, posti, tipologia se c'è.
- **Crescita**: +3% in allenamento, +2 da titolare, +2 se il club ha prestigio ≥ 70, per la prima stagione. La scelta scrive
  `growthBoost {pct, until: stagione}`, lo stesso meccanismo delle offerte dei professionisti (`offerGrowthMult`, 7.999.50).

**Misura dopo.** Su 5 offerte (due casi) le quattro righe coincidono con le funzioni del gioco; scelta la prima, nel salvataggio
mister e crescita sono quelli promessi (Tarantola/5, Ferrari/5). Rosso: nessuna promessa, mister e crescita assenti al salvataggio.

## Scelte prudenti (decise da me, da confermare se vuoi)
1. **La crescita è una regola nuova**: prima la scelta della Primavera non dava nessun bonus. Per non promettere una cosa falsa l'ho
   resa vera, piccola (3–7%, solo la prima stagione) e con lo stesso meccanismo già in uso. Alternativa: togliere la riga «Crescita».
2. Il **ruolo** è quello di partenza: il ritiro e le prime partite cambiano fiducia e forma, quindi dopo può cambiare (la nota lo dice
   coi due livelli). Non ho misurato la prima giornata vera dopo la scelta.
3. Hook solo di collaudo `__CPM_RIEPILOGO915`: riapre sul riepilogo del terzo provino (il gioco con tre risultati salvati va dritto alle
   offerte). Collaudo anche `__CPM_PROM915`, `__CPM_PROMS915`, `__CPM_MIS915`.
4. Con tre offerte la schermata a 412x915 ora scorre (la terza offerta è sotto la piega). Prima stava tutta.

## Controlli
| Controllo | Esito |
|---|---|
| `provini-915` | verde (7/7), rosso bocciato |
| `provini-201` | verde, rosso bocciato |
| `test:logic` | verde |
| `save-compat` | 15 pass · 0 fail |
| `design-system` | OK |
| `career-critical` | PASS (tutta la catena) |
| `mappa-unica` | verde col verde, rosso con la mappa vecchia |
| `check-src` | IDENTICO BYTE PER BYTE |
| trenino su GitHub Actions | **non giudicato**: corse 48244140815 + rimandati 48244490917 su a34a2c8 senza macchine libere (treno grande in corsa): 0 verdi · 0 rossi · 21 non giudicati. Ricontrollato alle 08:32 e 10:03 UTC: sempre un treno in corsa (48255315997, 48275251438). Da rilanciare a mano: `gh api -X POST repos/antoniovairo-rgb/Carrier-manager-/actions/workflows/trenino-giro-671.yml/dispatches -f ref=sviluppo/giro915-promesse-provini` |

Non girati qui: gate 14/14 e `partita-vera` (non tocco motore né partita), `griglia-mobile`.

## Cosa resta aperto
- Voce nuova: la Primavera ha la stessa crescita da allenamento in tutti i club prima di questo giro; se vuoi strutture diverse per
  club oltre la prima stagione serve una decisione.
- Voce nuova: offerte da 3 a 412x915 non stanno più in una schermata; se serve compattarle (righe su due colonne) è un giro di grafica.
