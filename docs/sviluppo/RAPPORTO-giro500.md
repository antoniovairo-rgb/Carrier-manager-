# Rapporto giro 500 — riparazione dei rossi di PO-718 (volano-366, pausa-417, rigori-296, maxischermo-458, statura-eroe-431, portiere-410)

**30/11–01/12/2026 · ramo `sviluppo/giro500-rossi-motore` · base `main` 7eb185b (7.999.221) · nessun bump di `GAME_VERSION`,
`docs/governo` non toccato.**

## Esito in una riga

Sei guardiani su sei verdi **due volte di fila sul build finale** (catena `node ci-runner.mjs giro …` 25/25 verdi, poi secondo
passaggio dei sei), ogni rosso che cade. Quattro erano difetti veri del gioco (pausa-417, rigori-296, volano-366, e l'audit delle scritte
in maxischermo-458), due erano instabilità della misura (portiere-410; statura-eroe-431, già riparato dal giro 486 ma giudicato dal
treno su un commit che non lo conteneva).

| guardiano | prima (main 7.999.221, banco) | dopo, corsa 1 (catena) | dopo, corsa 2 | rosso |
|---|---|---|---|---|
| volano-366 | verde 2/2 nella misura breve, ma verde rosso 4 su 7 nella sonda su tutte le 8 scene (massimi 0,086-0,144, tetto 0,06) | ✅ 165 s | ✅ massimo 0,029 | ✅ `__CPM_NO_G366` mediana 0,281 |
| pausa-417 | ❌ B (tasti non spenti) ed E (tasto di pausa non trovato) | ✅ 90 s | ✅ 98 s | ✅ `__CPM_NO_G417`: 1 scelta eseguita in pausa |
| rigori-296 | ❌ B2: sigla doppia «NRZ NRZ» 12 letture su 12 | ✅ 996 s | ✅ 975 s | ✅ B5 (`__CPM_NO_G296`) e B7 nuovo (`__CPM_NO_G500B`) |
| maxischermo-458 | ❌ audit scritte: 3197 voci | ✅ 1183 s | ✅ 859 s | ✅ `__CPM_NO_G458` (copertura 29%), 458B (anno), 500C (3197 voci) |
| statura-eroe-431 | verde sul banco | ✅ 159 s | ✅ 136 s | ✅ |
| portiere-410 | ❌ rosso L 7 su 7 giudicate (servono 8), riprodotto | ✅ 922 s (L 15 verde, 14 rosso) | ✅ (L 17 verde, 14 rosso) | ✅ |

Guardiani in più nella catena perché l'area è stata toccata: `sigle-203` (barra, regola del giro 203) ✅ 496 s, `ferma-455` (piedi
piantati del 469) ✅ 595 s, più le 17 sentinelle tutte verdi.

---

## 1. pausa-417 — in pausa i tasti delle scelte non sembravano spenti

**Difetto.** In pausa i tasti delle scelte avevano `aria-disabled="true"` ma opacità 1 e `pointer-events: auto` (braccio B, PC e
telefono). Il filtro di cattura e i rifiuti in `handleAction` funzionavano: 0 scelte eseguite su 17 tentativi. Il difetto era
nell'aspetto: il tasto sembrava ancora premibile.

**Giro colpevole: unione del giro 490 in lavoro/206 (`731265a`).** Verificato sui file a ogni commit: la riga CSS
`[data-pausa417] button[data-spento417]{opacity:.35;…;pointer-events:none}` c'era in `src/00-head.html` fino a `659f7f2` e manca da
`731265a` in poi. Il ramo del 490 portava la 475 (comandi della testata), che non aveva la riga del 417. Nell'unione il conflitto è
stato risolto tenendo il blocco della 475 e perdendo le due righe del 417.

**Correzione.** Le due righe sono rimesse in `src/00-head.html`.

**Braccio E.** Non giudicato: «tasto di pausa non trovato». La causa è un cambio voluto: dal giro 475 (PO-705) il tasto della testata
è un'icona con `data-cpm="pausa475"` e non contiene più il testo «▶». La sonda `misura-417.mjs` ora lo cerca per marcatore e tiene il
«▶» come ripiego.

**Esiti.** Prima ❌. Dopo verde 2/2: opacità in pausa 0,35, E giudicato e verde. Il rosso `__CPM_NO_G417` cade (1 scelta eseguita in
pausa).

## 2. rigori-296 — sigla doppia nella barra in alto ai rigori

**Difetto.** Corsa B2: telefono 375×667 col mouse, in trasferta. Sia nella serie sia in cerimonia la barra mostrava «NRZ» accanto
allo stemma «NRZ» e «BNC» accanto a «BNC». Foto: `docs/collaudo-po/500-rigori-barra-prima.png` e `500-rigori-barra-dopo.png`.

**Giro colpevole: unione del giro 490 in lavoro/206**, che porta dentro i comandi della testata del giro 475. Bisezione con la sola
B2:
- `a0dd5b9` (lavoro/205): verde, «FC Nerazzurri · Biancocelesti».
- `659f7f2` (lavoro/206 prima del 490): verde.
- main: rosso.

**Causa misurata** (sonda della barra, 375 px col mouse, nella serie):

| | centro della barra | casella del nome |
|---|---|---|
| prima della 475 | 74 px | 78 px |
| dopo la 475 | 162 px | 20 px |

Con 20 px resta solo la sigla. Il centro dopo la 475 è fatto così: gruppo sinistro vuoto, punteggio 62 px, gruppo destro con due
segnaposto da 28 px più lo spazio fra loro.

La regola del giro 203 (sotto i 389/419 px il nome va sotto lo stemma) valeva solo col tocco (`pointer:coarse`). Il suo commento la
motivava così: «col puntatore fine il centro è largo ~126 px». Dal 475 i comandi hanno l'area da 44 px con ogni puntatore, quindi
quella premessa non vale più.

**Correzione** (`src/15-live-match.jsx`). Coi comandi 475 accesi, le due media query del 203 valgono per ogni puntatore. Rosso
`__CPM_NO_G500B`: la regola torna solo per il tocco.

**Guardiano.** Nuova corsa B7, che è la B2 col rosso `__CPM_NO_G500B`: deve tornare la sigla doppia. `sonda-296.mjs` accetta un
interruttore in più (`flag`).

**Esiti.**
- Prima ❌.
- Dopo verde 2/2: B2 mostra «Nerazzurri · Celesti».
- B5 rosso cade (BNC doppia).
- B7 rosso cade («NRZ NRZ · BNC BNC»).
- sigle-203 verde.

## 3. maxischermo-458 — audit delle scritte dello stadio

**Difetto.** Tutte le misure visive erano verdi: copertura 0%, ostacoli 0%, cifre leggibili, pioggia a strisce. Il rosso veniva da
«verde audit scritte dello stadio: 3197 voci», tutte del blocco STADIO-458. Elenco completo in sonda: sono **solo** parole del nome
dei 26 club ripristinati dai giri 460 (14 soprannomi) e 464 (12 nomi), negli striscioni e nei cori **del proprio club**, per esempio
«FEDELISSIMI STAMFORD» per FC Stamford.

**Giri colpevoli: 458 + 460/464.** Il blocco STADIO-458 (`a794856`) è stato scritto quando quei nomi erano rinominati dal 453. I giri
460 e 464 (decisioni PO del 28/11: «I soprannomi vanno bene», «Tutti i 14», «Solo la Championship») li hanno ripristinati e hanno
dichiarato un'eccezione nell'audit principale (`_CR_ECC460`/`_CR_ECC464`), ma non nel blocco 458.

**Correzione** (`src/09-audio-scout-anagrafiche.jsx`, solo audit). Nel blocco 458 la parola di un club ripristinato si ammette solo
nei testi del club che la porta nel nome. Nel suo stadio si ammette solo con la regola 464, come nell'audit principale. Rosso
`__CPM_NO_G500C`: le 3197 voci tornano.

**Il rosso 458B era diventato vuoto.** Misurato: i 14 club ancora rinominati non hanno un anno vero in `CLUB_FOUNDED` (14 su 14
`null`). Quindi `__CPM_NO_G458B` non poteva più produrre il suo difetto (l'anno di fondazione del club vero sugli striscioni). Sulla
7.999.221 risultava «caduto» solo grazie alle 3197 voci estranee, che però rendevano rosso anche il verde.

Il guardiano ora fa due cose:
1. Inietta un anno in `CLUB_FOUNDED` per il primo club ancora rinominato. È un anno della sonda, non un dato. Col rosso 458B deve
   trovare proprio la voce «anno di fondazione»; senza rosso, con la stessa iniezione, deve restare a 0 voci.
2. Aggiunge il rosso `__CPM_NO_G500C`.

**Esiti.** Prima ❌. Dopo verde 2/2. Rossi che cadono: 458 (copertura 29,23%), pioggia (quadrato pieno), 458B (anno), 500C (3197 voci).

## 4. volano-366 — corpi in guardia sospesi sopra il prato

**Difetto.** Nel trenino 46418540040 il braccio verde dava «un corpo in guardia sta 0,094 u sopra i corpi fermi (tetto 0,06)».

Sul banco il guardiano usciva verde 2/2, ma è instabile. La sua copia diagnostica, che fa girare tutte le 8 scene invece di
fermarsi a 48 letture e stampa le letture più alte coi pesi delle clip, su main dava:
- massimo oltre 0,06 in 4 corse su 7 (0,086 · 0,087 · 0,108 · 0,136 · 0,144);
- 1-6 letture oltre 0,04 per corsa.

Le letture alte hanno la sola clip di guardia a peso 1 e restano sullo stesso corpo per tutta la scena: il problema dipende dal
corpo, non dal momento della clip. La scala è 1 per tutti. Il livello di dettaglio è lod2 per tutti.

**Giro colpevole: 469 (piedi piantati, PO-697).** Bisezione con la stessa sonda:

| commit | massimo | letture oltre 0,04 |
|---|---|---|
| `a0dd5b9` (lavoro/205) | 0,031 · 0,019 | 0 |
| `15d19ee` (unione 455) | 0,031 | 0 |
| `c2eba43` (unione 469) | 0,126 | 3 |

**Causa** (`_passi469`, `src/12`). Quando la radice si ferma, il piede viene piantato dove si trova in quel momento, anche a
mezz'aria (commento originale: «anche il piede in aria»). La presa bloccava anche la quota, e il passo partiva solo per lo scarto
orizzontale. Così un piede piantato in aria sopra il punto giusto non scendeva più; se succedeva a tutti e due i piedi, il corpo
restava sospeso.

**Correzione** (`src/12-three-match-view.jsx`, solo dentro `_passi469`). La presa tiene il piede fermo **in pianta**: è lo scopo
del 469, cioè niente scivolamento. Il resto cambia così:
- la **quota** la decide la posa, più l'alzata del passo;
- l'**orientamento** prende dalla presa solo l'imbardata (il piede non gira sul prato), mentre beccheggio e rollio vengono dalla
  posa;
- il passo parte solo se l'altro piede, nella posa, è quello d'appoggio (non più alto di 2 cm).

Rosso `__CPM_NO_G500D`: il comportamento del 469 com'era.

Ho misurato ogni passo della correzione con la sonda su 8 scene:

| versione | massimo | minimo | note |
|---|---|---|---|
| main | 0,086-0,144 | | |
| solo passo con scarto anche in quota | 0,049 · 0,070 | | non basta |
| quota dalla posa, orientamento dalla presa | 0,059 · 0,052 | −0,128 | piedi nel prato: punta in giù di un piede piantato in aria |
| quota e orientamento dalla posa | 0,051 · 0,055 | −0,027 · −0,018 | |
| versione finale (imbardata dalla presa + passo con l'altro piede in appoggio) | 0,053 · 0,055 | −0,008 · −0,013 | |

In 6 corse su 6 della sonda lunga il massimo resta sotto il tetto; sul guardiano vero il massimo è 0,029.

**ferma-455** (custode dei piedi piantati del 469) resta verde:
- scivola a radice ferma 15,0% contro 17,9% del rosso;
- appoggio mediano 2,9 cm, sotto il bersaglio del PO di 5 cm;
- senza gesti 11,5% contro 19,2% del rosso 469;
- il rosso 469 cade (26,1 cm).

**Esiti.** Verde 2/2 sul build finale, rosso 366 che cade.

## 5. portiere-410 — il braccio laterale non arrivava a 8 scene

**Difetto.** Treno 46218203425: «ROSSO braccio L: difetto rivisto in 7 scene su 7 giudicate (attese almeno 6 su almeno 8)».
Riprodotto sul banco: rosso L 7 su 7. Nella stessa misura il verde L ne aveva esattamente 8.

**Causa (instabilità, non il gioco).** La pagina entra nel braccio secondo il lato misurato. Misurato in entrambi i colori: con
scarto negativo (`dz` < 0) il lato esce sempre sotto 2,0, quindi tutte quelle pagine finiscono nel braccio C. Il braccio L viveva
su 6-7 pagine. Il giro colpevole è lo stesso 410, che ha scritto l'elenco delle pagine; non è una regressione di un altro giro.

**Correzione** (solo guardiano). Aggiunte 6 pagine laterali a scarto positivo (`3,4` e `2,8` su gi165/gi9/gi7). Le soglie sono
invariate.

**Esiti.**

| | verde | rosso |
|---|---|---|
| corsa 1 | L 15 giudicate, 0 difetti | L 14 su 14 |
| corsa 2 | L 17 giudicate, 0 difetti | L 14 su 14 |

Il braccio C resta 15-16 giudicate.

**Non verificato.** Non ho indagato perché uno scarto negativo produca sempre un lato misurato piccolo: geometria del palo vicino o
gancio `__CPM_SVZ410`. Non posso confermare se sia un comportamento voluto.

## 6. statura-eroe-431 — «non giudicato» all'ingresso

**Difetto del treno 46218203425.** «suola dell'eroe letta su 10 fotogrammi (servono 40)», verde 10 e rosso 12.

**Causa.** Quel treno ha giudicato `c8ac7df` (lavoro/205). Verificato con `git merge-base`: quel commit **non** contiene il giro 486
(`d59cb0b`), che sposta le letture dentro la pagina dal primo fotogramma del walkout. Contiene il 479. Su main il 486 c'è.

**Correzione.** Nessuna in questo giro.

**Esiti.** Verde 2/2 sul build finale (fotogrammi letti: 82 su 82 nelle due corse).

**Non verificato.** Non è ancora stato confermato su un runner di GitHub: va riletto al prossimo treno.

---

## Cosa NON è verificato

- **Runner di GitHub.** Tutte le corse sono sul banco della sessione cloud; nessun treno ha ancora girato questo ramo.
- **Volano-366 al telefono.** La correzione è misurata sui vertici disegnati, GLB acceso, di giorno. Non ho fatto un collaudo a occhio
  sul dispositivo. Il cambio d'orientamento (solo imbardata dalla presa) potrebbe cambiare leggermente l'aspetto del piede nelle
  rotazioni sul posto. ferma-455 non peggiora, ma il suo bersaglio dichiarato «~2-3%» resta non giudicato com'era (verde 15,0%).
- **Foto prima/dopo dei corpi in guardia.** Non le ho fatte: le foto del 366 hanno nomi fissi e le avrei sovrascritte. Le foto di
  questo giro sono quelle della barra dei rigori.
- **Punteggio fuori centro nella barra.** Coi comandi della testata 475, nelle fasi senza tasti a sinistra (rigori, cerimonia) il
  punteggio non è centrato: il gruppo destro ha due segnaposto da 28 px. Si vede nella foto «dopo». È un aspetto del 475 fuori
  ambito: non l'ho toccato.
- **Guardiani vicini.** `nomi-453` e `soprannomi-460` sono dichiarati rossi e non li ho rilanciati. Toccano lo stesso audit; il blocco
  STADIO-458 ora è a 0 voci, ma non posso confermare che diventino verdi senza farli girare.
- **Scelta della correzione di rigori-296.** È una decisione di aspetto: col mouse a finestra stretta il nome va sotto lo stemma,
  come al telefono, invece di togliere i segnaposto della 475. Il PO può preferire l'altra strada.

## File toccati

- `src/00-head.html`: riga CSS del 417 rimessa.
- `src/09-audio-scout-anagrafiche.jsx`: eccezione 460/464 nel blocco STADIO-458 (`__CPM_NO_G500C`).
- `src/12-three-match-view.jsx`: `_passi469` (quota, imbardata, passo con appoggio; `__CPM_NO_G500D`).
- `src/15-live-match.jsx`: regola del 203 per ogni puntatore coi comandi 475 (`__CPM_NO_G500B`).
- `CARRIER-MANAGER-AV.html`: ricomposto con `tools/build-src.mjs`; `check-src` OK.
- Guardiani e sonde: `tests/visual/misura-417.mjs`, `rigori-296.mjs`, `sonda-296.mjs`, `maxischermo-458.mjs`, `portiere-410.mjs`.
- Foto: `docs/collaudo-po/500-rigori-barra-prima.png` e `500-rigori-barra-dopo.png`.
