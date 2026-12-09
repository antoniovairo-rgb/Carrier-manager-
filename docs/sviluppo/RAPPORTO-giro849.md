# Giro 849 · PO-945 · Mondiale: avversari dei turni a eliminazione pesati per prestigio

## Causa misurata
Gli avversari di ottavi, quarti, semifinale e finale del Mondiale si sceglievano con `pick` (casuale, non seminato) fra le nazioni
non ancora incontrate (src/18, due punti: fine girone → ottavi; turno vinto → turno dopo). Misurato col sorteggio di prima su 600
tabelloni: prestigio medio dell'avversario **78,4 agli ottavi e 78,8 in finale** (media del pool 78,45), finale contro una grande
(prestigio ≥ 85) nel **21%** dei casi, e lo stesso salvataggio dava avversari diversi (93 su 2.400 sorteggi uguali).

## Cosa cambia
- `natKoOpp849` (src/18, accanto a `natOppPool`): sul **Mondiale** ogni nazione pesa `(prestigio − 60)^e`, con `e` che cresce col
  turno (ottavi 0,5 · quarti 1 · semifinale 1,5 · finale 2). Le grandi arrivano più spesso in fondo, una sorpresa resta possibile.
- Sorteggio **seminato**: stagione + nazione + nome + turno + avversari già incontrati. Stesso salvataggio, stesso tabellone.
- I due punti di sorteggio usano la funzione; esclusioni di prima (girone, già incontrate, propria nazione) invariate.
- Scelta notturna, la più sobria: esponenti moderati. Con un peso più forte la finale sarebbe quasi sempre contro le prime tre;
  qui la finale contro una grande sale dal 21% al 38%. Se vuoi un tabellone più «duro» basta alzare `KO_EXP849`.

## Cosa NON cambia
- Europeo e Coppa delle Nazioni: sorteggio di prima (la voce parla del Mondiale).
- Girone, qualificazioni, paese ospitante, risultati delle gare.
- Salvataggio: nessun campo nuovo; un avversario già sorteggiato e salvato resta quello.

## Controlli
| Controllo | Esito |
|---|---|
| `npm run mondiale-ko-849` (nuovo) | VERDE: prestigio medio ottavi 79,05 · quarti 79,8 · semi 80,76 · finale 81,82 (pool 78,45) · finale con una grande 38% · 2400/2400 sorteggi ripetibili · Europeo ancora casuale · ottavo simulato vinto → quarti col Marocco, previsto Marocco · 0 errori di pagina |
| `npm run mondiale-ko-849:rosso` (`__CPM_NO_G849`) | ROSSO su A (78,43 → 78,83, grande in finale 21%), B (93/2400) e D (Brasile, previsto Germania) |
| `career-invariants` | VERDE |
| `stab-nat-trigger` | VERDE |
| `calendario-nazionale` | VERDE (PASS) |
| `mondiale-713` | VERDE |
| `nazionale-ko-793` | VERDE: quarti, finale del Mondiale e finale della Coppa Nazioni giocati dal vivo, 0 errori di pagina (da solo ~20 min: due tentativi a 10 min sono scaduti per tempo, non rossi) |
| build-src + check-src | ricomposto, coerente |
| `mappa-unica` | VERDE (il guardiano ha la riga `src/01|11|17|18`, accanto a mondiale-713) |

## Aperto
- La catena completa e il treno vanno al trenino su GitHub (prove pesanti fuori dalla sessione).
