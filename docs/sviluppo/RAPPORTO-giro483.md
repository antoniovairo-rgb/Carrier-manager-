# Rapporto giro 483b — PO-710 «sequenza sbagliata» dopo il trasferimento

Ramo: `sviluppo/giro483-sequenza-trasferimento` (da main `12eff48`). Main e `lavoro/**` non toccati. `GAME_VERSION` non toccata
(rilascio automatico acceso: la versione la scrive il vagone).

## La voce
PO (7.999.220): «È arrivata l'offerta, l'ho accettata e poi dopo ho fatto l'intervista con la vecchia squadra, sequenza sbagliata».

## Causa (misurata)
In `src/18-career-app.jsx` l'intervista nasce nel contesto del club di quel momento:
- **post partita**: `onMatchEnd` → `_intervistaPost231` la apre con `setTimeout`, testata congelata sul club della partita (giro 11, PO-209);
- **della settimana**: `liveCurrentWeek` la sorteggia (`intervistaSett183`) col giocatore di quel momento.

Se nello stesso passaggio arriva un'offerta (avanzamento di settimana, offerta del procuratore `attesa377`, saga di mercato, svincolo,
salto di gennaio — tutte passano da `transferOffer`), la regola «coda23» del rendering dell'intervista
(«l'intervista aspetta che il procuratore/l'offerta abbiano finito») la teneva **dietro** l'offerta. Si firmava, la schermata di
presentazione (ritorno anticipato del render) la nascondeva ancora, e al ritorno sulla Home compariva l'intervista del club lasciato.
Nessuno la annullava alla firma.

**Prova** — sonda `tests/visual/sequenza-483.mjs` sul codice di main (carriera di prova `fixtures/save-190-s12-ovr93.json`,
FC Merseyside, settimana 4; offerta di prestito secco a FC Alanya):

| scena | main (prima) | ramo (dopo) |
|---|---|---|
| P · intervista post partita in coda + offerta | offerta → firma → intervista | intervista (club vecchio) → offerta → firma |
| W · intervista della settimana in coda + offerta | offerta → firma → intervista | intervista (club vecchio) → offerta → firma |
| N · firma diretta con l'intervista ancora in coda | firma → intervista | firma, nessuna intervista |

Il caso con una **partita giocata davvero** (autoplay fino al fischio, poi offerta) è quello di `testata-209`: sul codice di prima
l'intervista della partita compariva dopo la firma (era il presupposto stesso di quel guardiano).

⚠️ Limite della riproduzione: l'offerta e l'intervista settimanale sono provocate dai ganci di collaudo (`setOffer`,
`forceInterview`) su una carriera vera, non ottenute dal sorteggio naturale di una settimana. Che il PO sia passato esattamente dalla
scena W o dalla P **non posso confermarlo**: entrambe producono la sequenza descritta e sono corrette tutte e due.

## Modifiche (solo `src/18-career-app.jsx` + HTML ricomposto)
1. `_g483` / `_ivPrimaOfferta483` (accanto a `clubIntervista94`): con un'intervista in coda, l'offerta aspetta.
2. Rendering dell'intervista: `transferOffer` non la blocca piu' se e' gia' in coda (le altre finestre della regola «coda23» restano).
3. Rendering dell'offerta: `transferOffer&&!_ivPrimaOfferta483(interviewModal)` — mai due finestre impilate, l'ordine e' invertito.
4. `acceptTransfer` (ramo trasferimento/prestito, non il rinnovo): alla firma `setInterviewModal` annulla ogni intervista in coda che
   non sia la presentazione al club nuovo (`matchCtx==="presentazione"` resta). Rete per i percorsi che firmano senza passare dalla
   finestra.
5. Rosso `window.__CPM_NO_G483` = ordine e comportamento di prima.

Fuori ambito, lasciato com'era: la card di presentazione in cima alla Home (PO-711, giro 484); i testi e la scelta delle domande.

## Guardiani
- **`npm run sequenza-483`** (nuovo, nella riga `src/18-|src/10-` della MAPPA): verde 3/3 scene + rosso visibile 3/3 (codice di prima).
- `testata-209` **adeguato**: nel braccio verde l'intervista si legge e si chiude PRIMA della firma (ora arriva li'); il braccio rosso
  accende anche `__CPM_NO_G483`, perche' il difetto 209 (testata del club nuovo) esiste solo con l'ordine di prima. Esito: verde
  «LAG 3-1 FC SICANIA» (tabellino FC Laguna, scena FC Laguna) · rosso «MRA 3-1 FC SICANIA». I due bracci sono stati eseguiti in due
  chiamate separate (~6 min ciascuno; il guardiano intero supera i 10 minuti di una chiamata).
- `anteprima-212` ✅ · `procuratore-253` ✅ · `carriera3-94` VERDE · `check-src` ✅ (HTML ricomposto identico ai frammenti) ·
  `mappa-unica` ✅.
- `intervista-231`: vedi la sezione «Esito di intervista-231» in fondo.

## Foto (carriera di prova, telefono 412×915)
- `docs/collaudo-po/483-prima-W1-offerta.png`, `483-prima-W2-intervista.png` (intervista «Settimanale» con FC Alanya gia' in testata
  e la card «Presentazione · FC Alanya» sotto: il difetto), `483-prima-P1/P2`.
- `docs/collaudo-po/483-dopo-W1-intervista.png` (intervista con FC Merseyside, prima della firma), `483-dopo-W2-offerta.png`
  (l'offerta di FC Alanya dopo l'intervista), `483-dopo-P1/P2`.
Guardate da me: prima = intervista dopo la firma, dopo = intervista col club vecchio e poi l'offerta.

## Residui
- **PO-675** (nessuna domanda sul gradimento del club appena trasferiti): non e' su main. Il ramo `sviluppo/giro409-dopo-trasferimento`
  non ha antenati comuni con main (`git diff main...` lo rifiuta): se sia ancora da unire **non posso confermarlo**. Questo giro
  garantisce solo che dopo la firma non resti un'intervista del club vecchio; un'intervista NUOVA sorteggiata nelle settimane
  successive puo' ancora chiedere «voci di mercato» / gradimento del club: e' il cantiere di PO-675.
- Conflitti attesi all'unione col giro 484 (solo testo, entrambe le parti aggiungono): la riga `src/18-|src/10-` della MAPPA in
  `ci-runner.mjs` (una riga sola, si tengono entrambi i guardiani) e le righe adiacenti PO-710/PO-711 di `BACKLOG.md` e la riga del
  29/11 in `ROADMAP.md`. `src/18` si unisce senza conflitti (`git merge-tree`).
- Con «Vai al prossimo momento» la corsa si ferma con motivo «mercato» anche quando la prima finestra mostrata e' l'intervista
  (poi l'offerta): ordine giusto, etichetta del motivo imprecisa.
- Nella foto `483-dopo-W1` la domanda settimanale e' «Stagione finita…» alla settimana 4: viene dal gancio `forceInterview`
  (sorteggio senza la memoria del giro 183); se capiti anche nel sorteggio vero **non posso confermarlo**, fuori ambito.
- Non eseguita la catena completa (`npm run ci` / treno): la giudica il trenino del vagone.

## Esito di intervista-231
Eseguito da solo sul ramo (≈ 32 min): **non giudicato**. In tutti e quattro i bracci, rosso compreso, la partita si ferma fra l'82'
e l'84' al tetto di 400 s della sonda, quindi l'intervista non puo' comparire. E' il rosso gia' dichiarato in
`docs/governo/ROSSI-DICHIARATI.json` (giro 344: «sul banco NON GIUDICATO identico… le quattro partite si fermano fra 65' e 86' al
tetto di 400 s»). Che la modifica di questo giro sia neutra per quel guardiano lo ricavo dal codice (tocca solo l'ordine
offerta/intervista e la firma; senza offerta il rendering dell'intervista e' identico), non da una misura: **non posso confermarlo**
sul banco. Lo giudica il runner del treno.
