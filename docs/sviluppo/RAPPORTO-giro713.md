# Rapporto giro 713 · PO-943 — Il Mondiale a 32 nazioni

Scelta del PO sulla scheda (07/12 18:24 Roma): **«32, solo avversarie»**. Ramo `sviluppo/giro713-mondiale-32`, base main 7.999.265.

## Stato di partenza (misurato su main)
- Le nazionali erano 10 (`NAT_CLUB_DATA`/`NAT_DATA` in src/17): 8 europee + Brasile e Argentina.
- Il Mondiale pescava da `NAT_POOL_WORLD` (10 nazioni, src/18 `natOppPool`): 2 avversarie di qualificazione + 3 di girone + i turni KO
  (ottavi → quarti → semifinale → finale) sorteggiati fra le restanti. Con 10 nazioni gli «ottavi» si giocavano contro una delle 4 rimaste.
- La lista della creazione e' `NATIONS` (src/05), 10 nazioni.

## Cosa cambia
- **22 nazionali nuove**, solo avversarie, in `NAT_DATA` e `NAT_CLUB_DATA` (src/17): Uruguay, Croazia, Messico, Colombia, Svizzera,
  Danimarca, Marocco, Senegal, Giappone, Stati Uniti, Serbia, Polonia, Svezia, Turchia, Corea del Sud, Nigeria, Cile, Australia,
  Camerun, Egitto, Ghana, Canada. Prestigio 71-82 (sotto le 10 di sempre, tranne l'Uruguay a 82 come l'Italia), colori e bandiera.
  Ho usato **nomi di nazioni veri**, come le 10 che c'erano gia' (Italia, Brasile…): nessuno stemma ne' federazione, solo il nome del
  paese e la bandiera. Se le volevi inventate, dimmelo e cambio solo la tabella.
- **Il Mondiale pesca da 32** (`NAT_POOL_WORLD32`, src/18). Europeo, Coppa delle Nazioni e **paese ospitante** restano sulle 10
  (`natOppPool10`): gli stadi dell'ospitante e i tornei continentali non cambiano.
- **Rose con nomi del loro paese**: sei vivai nuovi (slavo, nordico, nordafricano, africa occidentale, giapponese, coreano) in
  `NOMI_NAZ713` (src/09), e le nazioni affini usano un vivaio che c'era gia' (Uruguay/Messico/Colombia/Cile → argentino,
  Stati Uniti/Canada/Australia → inglese, Svizzera → tedesco, Turchia → turco). Stanno **fuori** da `NAME_BY_NAT` apposta:
  `contro368` scorre quelle chiavi per i cognomi di riserva dei club, e un vivaio nuovo li' cambierebbe i nomi delle rose esistenti.
  Tolti a mano i cognomi che con un nome del vivaio formavano un calciatore vero (Forsberg, Kristensen, Hegazy, Hassan, Fathy, Sarr,
  Sow, Boateng, Ilić, Kane). L'audit del copyright scansiona anche i vivai nuovi.
- Hook di collaudo in `__CPM_CAREER` (solo `?cpmtest=1`): `simEM713`, `pool713`, `em713`.

## Cosa NON cambia
- La lista di creazione (`NATIONS`): le 22 non si possono scegliere come propria nazionale.
- Salvataggi: nessun campo nuovo, nessun bump di SAVE. Un Mondiale gia' in corso tiene avversari e ospite salvati; solo i turni KO
  non ancora sorteggiati pescano dalle 32.
- Formato del torneo (2 qualificazioni, girone da 4, ottavi-quarti-semi-finale), regole di qualificazione, Europeo, Coppa delle Nazioni.
- GAME_VERSION, main, docs/governo.

## Controlli
| Controllo | Esito |
|---|---|
| `npm run mondiale-713` verde | VERDE: pool 32 · Europeo 8 · lista creazione 10 (0 nuove) · 22/22 nuove sorteggiate su 300 Mondiali · ospiti tutti fra le 10 · Europeo e Coppa Nazioni senza nuove · rose 22/22 col loro vivaio · salvataggio vecchio identico · Mondiale con girone Ghana/Giappone/Croazia simulato fino alla vittoria, 0 errori di pagina |
| `CPM_ROSSO713=1` (`__CPM_NO_G713`) | ROSSO: pool 10, 0/22 sorteggiate, 21 rose col vivaio italiano |
| `node tools/audit-copyright.mjs` | OK, nessun riferimento al mondo reale |
| `node ci-runner.mjs giro mondiale-713 stab-nat-trigger career-nat-sim` | **20/20 verdi** (17 sentinelle: save-compat, replay, career-critical, partita-vera, griglia-mobile…) |
| build-src + check-src | ricomposto, coerente |

Il guardiano ha la sua riga nella MAPPA (riga `src/01|11|17|18`), `mappa-unica` verde.

## Aperto
- I turni KO restano sorteggiati a caso fra le nazioni non ancora incontrate (codice di prima, `pick`): con 32 squadre puo' capitare
  una finale contro una delle piu' deboli (nella prova: semifinale con la Svezia, finale con la Corea del Sud). Un tabellone pesato
  per forza sarebbe una voce nuova. **Voce nuova:** «Mondiale: avversari dei turni KO pesati per prestigio».
- Le altre 7 partite di girone del Mondiale non sono mostrate (come prima): esiste solo il tuo girone.
- Nomi veri o inventati delle nazioni: scelta mia per coerenza con le 10 esistenti, non posso confermare che fosse quella che volevi.
