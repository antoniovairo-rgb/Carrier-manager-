# Giro 873 · PO-1006 «Le promesse del presidente» — pezzo 1 di 2

Ramo `sviluppo/giro873-promesse-presidente-1`, base `origin/main` bd7f6fd. GAME_VERSION non toccata.

## Cosa c'era (misurato su main)
Le promesse del presidente nel gioco sono due eventi settimanali (src/03): «🍽️ Cena col presidente. Ti promette un futuro da
titolare» e «🏆 Il presidente promette un mercato di gennaio ambizioso». Davano morale/fiducia subito e poi sparivano: nessun
campo le ricordava, nessun punto le verificava (grep di `pres|promett` in src/03, src/17, src/18: nessun seguito).
Nota: gli eventi settimanali escono solo nelle settimane-intervista (15% dei professionisti, poi 78%): sono rari per costruzione,
non l'ho cambiato.

## Cosa cambia
- **Impegno con scadenza** (campo additivo `promPres873`, assente = nessuna promessa, niente bump di SAVE_VERSION): quando esce uno
  dei due eventi, in carriera da professionista, nasce l'impegno e una riga di diario «Impegno del presidente: … entro la settimana N».
  La stessa promessa ancora aperta nella stagione non si raddoppia.
  - titolare: scadenza settimana + 8 (al massimo la 37);
  - mercato: scadenza settimana 26.
- **Verifica a scadenza** (un solo punto, effetto all'arrivo di ogni settimana, qualunque percorso; idempotente):
  - titolare mantenuta se il ruolo (`calcSquadRole`, la regola settimanale del gioco) è titolare o leader, o sei capitano;
  - mercato: il gioco non simula gli acquisti di gennaio del club, quindi si giudica dal campo: alla settimana 26 la squadra è
    nella zona del suo obiettivo (`ambizione337`, la stessa regola del riquadro).
  - Mantenuta: morale +5, fiducia del mister +4. Mancata: morale −4 (la scelta cessione / conferenza / restare è il pezzo 2).
- **Riquadro «La stagione»** della scheda Club: sezione «Le promesse del presidente» con le righe aperte («entro sett. N») e
  verificate («Mantenuta» verde / «Mancata» rosso). Mai sulla Home (regola del 7.491).
- Solo collaudo: `window.__CPM_EV873` (sotto `?cpmtest=1`) forza l'evento del presidente nella settimana vissuta.
- Rosso `window.__CPM_NO_G873` = comportamento di prima.

## Scelte sobrie della notte (da rivedere se vuoi)
1. «Fiducia» = fiducia del mister (`coachTrust`): non mi appoggio al rapporto col presidente del giro 870 (non su main, PO-1091).
2. Mercato giudicato dalla classifica alla settimana 26, perché gli acquisti di gennaio del club non esistono nel gioco.
3. Promesse solo per i professionisti: il riquadro «La stagione» esiste solo lì.
4. Le frasi di fine stagione del presidente («per te ho già pronto qualcosa di speciale», «voglio che tu sia il punto di
   riferimento») restano frasi: non le ho trasformate in impegni (sarebbero impegni a cavallo di stagione).

## Cosa NON cambia
Effetti immediati degli eventi, probabilità degli eventi, promesse del mister (COACH_PROMISES), Home, salvataggi esistenti.

## Controlli (banco locale)
| controllo | esito |
|---|---|
| `promesse-873` verde | ✅ A 2 · B 2 · C 1 · D 1 (titolare scad. 28, mercato 26; ok +5/+4, no −4/0) |
| `promesse-873` rosso (`__CPM_NO_G873`) | ✅ riproduce A, B e C |
| save-compat | ✅ 15 pass · 0 fail |
| home-opening | ✅ |
| career-critical | ✅ |
| test:logic | ✅ 51 pass · 0 fail |
| career-invariants · stab-nat-trigger · career-sim · tripath | ✅ tutti verdi |
| club-337 (verde + rosso) | ✅ |
| design-system | ✅ |
| mappa-unica | ✅ (riga in `src/18-|src/10-` e `src/03-`) |
| check-src | ✅ |

La catena completa la gira il trenino su GitHub Actions al push: qui non l'ho eseguita.

## Foto (412 px)
`docs/sviluppo/giro873/stagione-prima-412.png` (rosso) · `stagione-dopo-412.png` (verde).

## Resta aperto
- Pezzo 2 (voce nuova): quando una promessa salta, scelta fra chiedere la cessione, parlarne in conferenza (rischio multa) o restare.
- Collegamento col rapporto col presidente del giro 870 → PO-1091.
