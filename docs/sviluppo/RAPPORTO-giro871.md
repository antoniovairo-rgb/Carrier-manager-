# Rapporto giro 871 · PO-1004 «Lo spogliatoio diviso», pezzo 1 di 2

Ramo `sviluppo/giro871-spogliatoio-diviso-1`, base `origin/main` (bd7f6fd, 7.999.278). GAME_VERSION non toccata.

## Cosa vede il giocatore
Una nuova storia a episodi sulla Home (stesso riquadro delle saghe «La fascia», «Il ragazzo», «Il contratto»):
**⚔️ Lo spogliatoio**, quattro episodi a una settimana l'uno dall'altro.

1. **«A contro B»** — due senatori della rosa, con nome, ruolo e anni nel club («Sam Hall, attaccante, qui da 7 stagioni»),
   si scontrano su **rigori**, **fascia quando il capitano non gioca** o **punizioni**. Scegli: stai con A · stai con B · fai da mediatore.
2. **«Due tavoli a pranzo»** — il gruppo si spacca (testo diverso se hai preso posizione o mediato). Tieni la linea · inviti tutti a cena.
3. **«Il mister decide»** — il mister ti chiama: parli chiaro davanti a tutti · «Decida lei, mister».
4. **«Dopo la tempesta»** — chi ha vinto e chi ha perso; chiudi il capitolo. Una pagina di diario per episodio.

Foto a 412 px: `docs/sviluppo/giro871/card-412-episodio1.png` (solo nomi inventati della rosa, nessun nome del giocatore).

## Come funziona (dati, non pool casuali)
- **Senatori** (`senatori871`, src/09): i due titolari di movimento con più anni nel club, almeno 3 a testa. Gli anni vengono
  dalla regola della rosa stessa (`generateTeamRoster`: lo slot cambia titolare ogni «generazione» di 7 stagioni), quindi un
  senatore la stagione dopo ha un anno in più, e chi arriva dal mercato riparte da 1.
- **Tema**: seminato su club+stagione, mai qualcosa che hai già (capitano → mai la fascia; rigori o punizioni già tuoi → mai quelli).
- **Partenza**: da professionista, non in prestito, circa una stagione su tre, in una settimana fissa fra la 5ª e la 13ª
  (la storia finisce entro la 16ª: il mercato di gennaio resta al pezzo 2).
- **Salvataggio**: solo `p.sagas.spogliatoio = {s,st,w,ch,d}` come le altre saghe (campo pigro, nessun bump di SAVE_VERSION).
- **Per il pezzo 2**: `perdente871(d, ch)` dice chi ha perso, derivato solo da dati salvati. Regola: hai preso posizione E hai
  parlato davanti a tutti → vince chi hai sostenuto; altrimenti il mister decide per anzianità.

## Effetti (somme misurate dal guardiano)
| Percorso | Intesa | Fiducia mister | Morale |
|---|---|---|---|
| Stai con A · linea · parlo · fine (A vince) | −4 | +4 | +4 |
| Mediatore · cena · taccio · fine | +6 | +3 | +2 |

Prendere posizione costa intesa subito (−4 al primo episodio, −2 se tieni la linea) e la fa rientrare in parte all'ultimo
(+3): l'effetto dura le settimane della storia. Parlare davanti al mister dà +3 di fiducia. Se hai sostenuto chi perde, −2 di morale.

## Scelte notturne (la più sobria, da confermare se vuoi)
- **Effetti «per qualche settimana»**: distribuiti sui quattro episodi settimanali, con rientro parziale all'ultimo. NON ho
  aggiunto un effetto che scorre da solo nel passaggio di settimana (avrebbe toccato i tre percorsi della settimana, area delicata).
- **Il tema è solo racconto**: chi vince i rigori nella storia NON diventa il rigorista vero delle partite (`rigorista257`,
  giro 257). Collegarlo è una decisione tua.
- **Seme rimescolato**: il seme di stagione usa un rimescolatore. Con `hashStr` diretto (come le altre saghe) il valore restava
  nella stessa decina per tutte le stagioni di un club: misurato FC Merseyside 38-63 dalla 2ª alla 14ª stagione, la storia non
  sarebbe mai partita lì. Le altre tre saghe hanno lo stesso difetto: **non toccate** (voce nuova sotto).

## Controlli
| Controllo | Esito |
|---|---|
| `npm run spogliatoio-871` (nuovo) | ✅ verde passa · rosso `__CPM_NO_G871` bocciato |
| — censimento 60 club × 12 stagioni | storia accesa 247/720 (34%), tutti i 60 club almeno una volta; senatori in 720/720; 752 anni uguali alla striscia della rosa, 0 diversi; temi vietati 0 |
| — interfaccia, due carriere | effetti esatti (tabella), 4 pagine di diario, saga chiusa, perdente atteso, 0 errori di pagina |
| — partenza naturale | stagione 2 settimana 12 il gioco la propone da solo; la settimana dopo no |
| `npm run mappa-unica` | ✅ (riga aggiunta in src/18 e src/05-09) |
| `save-compat` | ✅ 15 pass · 0 fail |
| `career-critical` | ✅ |
| `test:logic` | ✅ |
| `career-invariants` · `stab-nat-trigger-test` · `career-sim-test` · `tripath-chokepoint-test` | ✅ tutti |
| Catena completa (gate 14/14, partita-vera, …) | **non girata qui**: la lascio al trenino su GitHub, come da mandato |

## Cosa NON cambia
Motore di partita, rigorista vero, passaggio di settimana, altre saghe, salvataggio (nessun campo nuovo obbligatorio).

## Aperto
- **Pezzo 2** (voce nuova): a gennaio il perdente (`perdente871`) chiede la cessione.
- **Voce nuova**: le saghe «La fascia», «Il ragazzo», «Il contratto» usano `hashStr(...)%100` per la stagione e per alcuni club
  non partono mai (o quasi sempre). Da misurare e, se confermato, rimescolare come qui.
- Il riquadro è una fisarmonica chiusa (come le altre saghe): la storia si legge toccando «⚔️ Lo spogliatoio».
