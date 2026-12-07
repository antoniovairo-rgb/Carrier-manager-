# Giro 722 · PO-952 — L'Europa nel trasferimento definitivo di inizio stagione

Ramo `sviluppo/giro722-europa-trasferimento`, creato dal giro 717 (`sviluppo/giro717-europa-rientro-prestito`, non ancora su
main). GAME_VERSION e docs/governo non toccati.
Regola applicata: quella della decisione di Antonio del 06/12 09:35 sul rientro dal prestito («Decide il piazzamento del club
madre»), letta come «conta il piazzamento del club dove giochi».

## Prima misura: i percorsi esistono?

Sonda `tests/visual/misura-722.mjs`, salvataggio `save-c177-s5w20`, codice di prima.

**A · prestito con opzione o obbligo che scatta al cambio di stagione** (il gioco lo chiama «trasferimento definitivo»):
l'eroe resta al club del prestito e la coppa è quella del posto di quel club. **Nessun difetto.**

| caso | posto del club | coppa |
|---|---|---|
| opzione esercitata, 2° in Liga Anatolica | Coppa dei Campioni | Coppa dei Campioni, girone di 6 gare |
| obbligo scattato, 2° | Coppa dei Campioni | Coppa dei Campioni, 6 gare |
| obbligo scattato, 13° | nessuna | nessuna |

**B · mercato estivo (settimane 1-5, subito dopo il cambio di stagione).** Un vero trasferimento al cambio di stagione non
esiste: si firma nel mercato estivo. Qui c'era il difetto:

- la campagna europea vinta col club vecchio si chiudeva **sempre** («avventura europea chiusa dal trasferimento», 4 casi su 4),
  perché le gare cercavano settimane libere nel calendario del club nuovo e non ne trovavano;
- il club nuovo veniva giudicato dal **prestigio** e non dal posto in classifica: FC Rennese 4° in Ligue Nationale (posto da
  Coppa dei Campioni) restava fuori, FC Wolfstadt 4° in Deutsche Liga finiva in Conference, FC Pendik 1° in Liga Anatolica
  restava fuori.

## Cosa cambia

- Al cambio di stagione il salvataggio tiene la classifica vera appena chiusa (ordine dei club) e le leghe della stagione
  finita (`posti722`, campo nuovo facoltativo: niente bump SAVE).
- Nel mercato estivo, **prima del girone** (settimane 1-4), la coppa del club nuovo è quella del suo piazzamento: classifica vera
  se era la tua lega, altrimenti `calcWorldStandings` (la stessa del tab Classifica); seconda divisione = niente Europa.
- Se il club nuovo si è qualificato giochi un girone nuovo di 6 gare con la sua coppa (lo stesso ramo d'ingresso del 7.287); se
  no, la campagna del club vecchio si chiude con la notizia «il tuo nuovo club non gioca le coppe».

## Cosa NON cambia

- Prestito che diventa definitivo al cambio di stagione: già giusto, invariato.
- Rientro dal prestito: regola del giro 717, invariata.
- Mercato invernale e firme a girone cominciato (dalla settimana 5): regola del prestigio del 7.287, invariata.
- Salvataggi di prima (senza `posti722`): nella prima stagione resta il prestigio.

## Controlli

- `npm run europa-722` (nuovo): verde 5/5 (A, G1-G4) · rosso `__CPM_NO_G722` riproduce G1, G3, G4. G2 (club col prestigio da
  coppa ma fuori dalla zona Europa) esce senza coppa anche col codice di prima, per caso: lo giudica solo il verde.
  Riga nella MAPPA (src/18), `npm run mappa-unica` verde.
- `npm run europa-717` verde + rosso · `npm run europa-763` come atteso (terzo braccio rosso voluto) · `npm run coppa-662` verde
  + rosso.
- `npm run test:logic` 51/51 · `npm run save-compat` 15/15 · `npm run career-critical` verde · `node career-invariants.mjs`
  verde · `node carriera3-94.mjs` verde.
- Non girati qui: gate 14/14 e guardiani di partita (motore e partita non toccati); li giudica il trenino.

## Resta aperto

- Voce nuova: nel mercato invernale la campagna europea che segue l'eroe si chiude spesso per mancanza di settimane libere
  (lo stesso meccanismo misurato qui in estate); non l'ho misurato a gennaio, non posso confermarlo.
- Voce nuova: Coppa Nazionale e titolo europeo vinti col club vecchio non portano l'Europa al club nuovo dopo una firma estiva
  (coerente con la regola del 717; se vuoi che la coppa vinta segua l'eroe è una tua scelta).
