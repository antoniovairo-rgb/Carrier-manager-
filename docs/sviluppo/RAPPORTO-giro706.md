# Rapporto giro 706 — PO-915: il Mondiale ogni 4 anni

Ramo `sviluppo/giro706-mondiale-4-anni` da main (064481f). Messaggio di Antonio (07/12 10:14): «il mondiale va giocato ogni 4 anni come nella realtà».

## Causa misurata

Il trigger dei tornei di nazionale (`natTournamentPatch`, src/18, chiamato dai tre percorsi settimana) apriva **un solo torneo grande
ogni 4 stagioni** (`season%4===0`) e lo alternava: `season%8===0` Mondiale, altrimenti Europeo. La Coppa delle Nazioni stava nelle
stagioni pari non multiple di 4. Il calendario della Nazionale (tab Nazionale) ripeteva la stessa regola a mano.

Misura con la sonda nuova `mondiale-706-test.mjs` (trigger vero, W20, stagioni 1-40, braccio con `__CPM_NO_G706` = regola di prima):

| | prima | dopo |
|---|---|---|
| Italia (europea): Mondiali in 40 stagioni | **5**, intervallo **8** | 10, intervallo 4 |
| Italia: Europei in 40 stagioni | 5, intervallo 8 | 10, intervallo 4, sfalsato di 2 dal Mondiale |
| Italia: Coppa delle Nazioni | stagioni 2, 6, 10… (10) | stagioni dispari (20) |
| Brasile (extra-europea): Mondiali | 10, intervallo 4 (già giusto) | 10, intervallo 4 (invariato) |
| Brasile: Coppa delle Nazioni | stagioni 2, 6, 10… | invariata |

Sequenza Italia dopo: `1:C 2:E 3:C 4:M 5:C 6:E 7:C 8:M …` (C = Coppa delle Nazioni, E = Europeo, M = Mondiale) — come la realtà
(Europeo 2024/2028, Mondiale 2026/2030, finali di Nations League negli anni dispari).

## Cosa cambia

- `src/18-career-app.jsx`: nuova regola unica `natTorneo706(stagione, nazione)` in testa al file: Mondiale `%4===0` per tutti; Europeo
  `%4===2` per le europee; Coppa delle Nazioni nelle stagioni dispari per le europee e nello slot `%4===2` per le extra-europee
  (che l'Europeo non lo giocano, come prima). La leggono il trigger e il calendario della Nazionale (prima avevano due copie della regola).
  Esposta al banco come `__CPM_CAREER.natTorneo706`. Rosso `window.__CPM_NO_G706` = regola di prima.
- Salvataggi: nessun campo nuovo, nessun bump SAVE. Guardie aggiunte: la Coppa delle Nazioni non parte con un Europeo/Mondiale in corso
  e viceversa (prima l'esclusione era garantita dalla parità della stagione, ora le dispari sono vicine alle pari). Un salvataggio vecchio
  passa alla regola nuova dalla prossima settimana 20: può capitare di giocare un Europeo due stagioni dopo il precedente (una volta sola).
- Guardiani aggiornati alla regola nuova (le attese codificavano la cadenza vecchia, non una soglia): `stab-nat-trigger` (stagione 4 =
  Mondiale, 6 = Europeo, 3 = Coppa delle Nazioni) e `career-invariants` (INV-NAT).
- Guardiano nuovo `npm run mondiale-706` (verde + rosso `CPM_ROSSO=1` → `__CPM_NO_G706`), riga nella MAPPA (src/18|src/10).

## Cosa NON cambia

Formato dei tornei (qualificazioni, girone, fase finale), avversari, paese ospitante, CT per ciclo di 4 stagioni (src/08), economia,
calendario del club. Settimana 20 resta la finestra di avvio.

## Scelta di Antonio (questionario del thread, 07/12 17:21: «Negli anni dispari»)

Dove va la Coppa delle Nazioni: «negli anni dispari» (come la Nations League), scelta da Antonio. Così per una nazione europea
c'è un torneo di nazionale **ogni stagione** (prima uno ogni due). Alternative proposte: toglierla per le europee, o una volta ogni 4 anni.
Una scelta diversa in futuro tocca solo `natTorneo706`.

## Controlli

| controllo | esito |
|---|---|
| `mondiale-706` verde | ✅ |
| `mondiale-706` rosso (`__CPM_NO_G706`) | ✅ respinto (3 violazioni: Mondiale ogni 8, Europeo ogni 8, non sfalsato) |
| `stab-nat-trigger` | ✅ |
| `career-invariants` | ✅ |
| `career-nat-sim` (S4 W20 → S5 senza blocchi, ora con un Mondiale) | ✅ |
| `tripath-chokepoint` | ✅ |
| `mappa-unica` | ✅ |
| `build-src` + `check-src` | ✅ IDENTICO |
| `calendario-nazionale` | ❌ rosso **anche su main** (provato col file di main: stesse 3 violazioni sul caso B), già in ROSSI-DICHIARATI dal 22/11 |
| `ci-runner giro mondiale-706` (guardiano + 17 sentinelle) | ✅ 18/18 verdi su 7.999.265 (career-critical 385 s, partita-vera 405 s) |

## Resta aperto

- Da registrare in DECISIONI.md (lo fa la madre): Coppa delle Nazioni negli anni dispari, Antonio 07/12 17:21.
- Voce nuova: `calendario-nazionale` rosso dichiarato dal 22/11 («da verificare lunedì 23/11»), ancora rosso su main al 07/12 (caso B, amichevole a W20).
