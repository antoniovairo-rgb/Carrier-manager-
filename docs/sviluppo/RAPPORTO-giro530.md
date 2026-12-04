# Giro 530 — PO-726 + PO-741: la zona Europa ha una regola sola, e il confronto col progetto parte dall'8ª giornata

Ramo `sviluppo/giro530-zona-europa` da main (7.999.230). GAME_VERSION non toccata (il rilascio lo fa la madre).

## Causa misurata

**PO-726 («Perché dice −10 dalla zona Europa?», foto `docs/collaudo-po/225-classifica-zona-europa.webp`).**
Nel codice di main convivevano due regole diverse per la stessa zona:

| Dove | Regola |
|---|---|
| Rollover di fine stagione (src/18, `_willEuroPre` e girone europeo `newEuro`) — chi va DAVVERO in coppa | prima divisione con serie B → primi 7 · prima divisione **senza** serie B (Lusitana, Oranje, Belga, Anatolica) → **primi 2** · seconde divisioni → nessuno |
| `ambizione337` / riga della testata | la stessa del rollover (primi 2 in Anatolica) |
| Colori e legenda della tabella | **7 posti in ogni prima divisione** (1 campione, 2-4 CL, 5-6 EL, 7 Conf) |

Quindi la tabella prometteva l'Europa a 5 squadre di troppo in 4 leghe. In più, nel caso della foto, FC Alanya (prestigio 62)
ha come obiettivo del presidente **«Finisci nei primi 9»**, ma `ambizione337` — in una lega senza retrocessioni — saliva da
«metà classifica» a «Qualificarsi in Europa» e misurava la distanza dai primi 2: da qui «−10 dalla zona Europa» a un 7° posto che
centrava l'obiettivo. Il braccio rosso del guardiano riproduce esattamente il testo della foto («−10 dalla zona Europa»,
ambizione «🌍 Qualificarsi in Europa», 7 righe colorate).

**PO-741 («dopo solo una giornata… aspetta almeno 7-8 giornate»).** Il confronto progetto/posizione compariva dalla 1ª giornata in:
riga della testata della Classifica, «Adesso: N° · in linea / sotto l'obiettivo» (scheda Club, riquadro «La stagione»),
«in linea / sotto» dell'obiettivo di classifica (Home e rassegna di fine partita), e la card «Il progetto del club» (il testo
«Progetto solido» citava «Il N° posto è esattamente dove i piani dicevano di essere» senza nessuna soglia; altri stati usano la
settimana, non le giornate). Misurato col rosso: a 1 e 7 giornate testata «−1/−4 dalla zona Europa», «Adesso» giudicato, Home «in_linea»,
a 7 giornate il progetto cita il posto.

## Cosa cambia (interruttore unico `__CPM_NO_G530`)

1. `postiEuropa530(lega)` (src/09): la regola del rollover in una funzione. La leggono il rollover (stessi numeri di prima: nessun
   cambio di chi va in coppa), `ambizione337`, colori e legenda della tabella. In Lusitana/Oranje/Belga/Anatolica la tabella
   colora 1° (campione) e 2° (CL), la legenda dice «CL (1-2)» senza EL/Conf.
2. **Decisione PO 04/12 (card nel thread, opzione «Distanza dall'obiettivo del club»):** dove la zona dell'obiettivo non esiste
   (nessuna retrocessione) o è più stretta dell'obiettivo (Europa ai primi 2, obiettivo primi 6/9/12), l'ambizione è l'obiettivo
   stesso: «🎯 Finire nei primi N», e la testata dice «+N sull'obiettivo» / «−N dall'obiettivo» (distanza dal N° posto).
   Caso della foto: «+3 sull'obiettivo» (25 punti contro i 22 del 10°). Vale anche per le seconde divisioni con obiettivo oltre la
   promozione (primi 6/9: prima «zona promozione», ora l'obiettivo). Le prime divisioni con serie B non cambiano.
3. Confronto dall'8ª giornata giocata dal club (`confronto530`, `GIORNATE_CONFRONTO_530=8`, la soglia alta di «7-8»): prima, la testata
   mostra la distanza dalla vetta, «Adesso» dice «N° · il confronto dopo l'8ª giornata» in grigio, l'obiettivo di classifica non dice
   «in linea/sotto» (stato `presto`), la card del progetto non usa la posizione (gli stati pluriennali restano).

## Cosa NON cambia

- Chi si qualifica in Europa e in quale coppa (rollover identico; il guardiano lo controlla anche staticamente).
- Seconde divisioni e Primavera: zone della tabella invariate. Prime divisioni con serie B: tabella, testata e ambizione invariate.
- Obiettivi del presidente nel salvataggio (`generateSeasonObjectives`), nessun campo nuovo, nessun bump di SAVE.
- La card del progetto: nessun testo cambiato, solo quando può citare la posizione.

## Controlli (build ricomposta, `check-src` ok)

| Controllo | Esito |
|---|---|
| `npm run europa-530` (nuovo) verde | ✅ 9 prime divisioni colorate come il rollover · caso foto «+3 sull'obiettivo», ambizione «Finire nei primi 9» su Club e Home · 1 e 7 giornate senza confronto, 8 con confronto |
| `npm run europa-530` rosso `__CPM_NO_G530` | ✅ tornano A, B, C (8 rilievi, «−10 dalla zona Europa» come nella foto) |
| `home-298` | prima ❌ (12 righe D su Championship e Liga Lusitana con obiettivo «primi 9»: la sua copia della regola era quella vecchia). Aggiornata la copia della regola alla decisione PO del 04/12 (nessuna soglia toccata) → verde 21/21 e rosso come atteso |
| `club-337`, `obiettivo-374`, `classifica-480`, `classifica-102`, `prima-giornata-371`, `giudizi-372` | ✅ |
| `test:logic`, `save-compat` | ✅ |
| `mappa-unica` (riga MAPPA src/18) | ✅ |
| `node ci-runner.mjs giro europa-530` (guardiano + 17 sentinelle: mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97) | ✅ 18/18 verdi al primo giro, nessun instabile |

**Leghe misurate** (guardiano europa-530, A, tabella di ogni prima divisione dalla tendina): senza serie B → Liga Lusitana, Liga Oranje, Liga Belga, Liga Anatolica: 2/18 righe europee (prima 7/18); con serie B → Lega A, Premier Division, Liga Ibérica, Deutsche Liga, Ligue Nationale: 7/18 (invariate). Obiettivo «primi 9» in lega senza serie B misurato su Liga Anatolica (europa-530 B) e Liga Lusitana (home-298 D).

## Resta aperto

- Altri testi che parlano di «zona Europa» senza usare la regola: la card del progetto «A un passo da qualcosa» calcola la
  zona europea come ~22% della lega (`euroIx`), non con `postiEuropa530`. Non toccata (non citata dal PO); da allineare se serve.
- I messaggi del presidente durante la stagione: ho controllato solo la riga «Ambizione» (che ora segue la regola); altri giudizi
  settimanali sulla posizione non li ho misurati — non posso confermare che rispettino la soglia delle 8 giornate.
- Il confronto prima dell'8ª giornata usa le giornate giocate dal club in classifica; dopo un trasferimento a metà stagione conta
  quelle del club nuovo (che sono quelle della classifica): non misurato con un salvataggio di trasferimento.
