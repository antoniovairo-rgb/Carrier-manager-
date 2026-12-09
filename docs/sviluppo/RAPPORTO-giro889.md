# Rapporto giro 889 · PO-1097 «Il nuovo arrivato al posto del senatore»

Ramo `sviluppo/giro889-nuovo-arrivato`, base `sviluppo/giro878-spogliatoio-diviso-2` (a7fd45e). GAME_VERSION e docs/governo non toccati.

## Il difetto (misurato sulla base)
Col giro 878 il senatore sconfitto viene ceduto a gennaio e il suo slot passa al titolare della generazione dopo: sulla base il
nuovo compare in rosa senza nessuna riga (diario: solo «La cessione»; coda degli avvisi: nessun messaggio). Il rosso del guardiano
(`__CPM_NO_G889`, comportamento della base) lo conferma: 0 pagine, 0 avvisi su due carriere.

## Cosa vede il giocatore
Quando sceglie come salutare il ceduto (card «🧳 La cessione»), oltre alla pagina della cessione:
- **avviso**: «🆕 Nuovo arrivo: Stuart Johnson (difensore) arriva da FC Madrid Este e prende il posto di Daniel Hunt.»
- **pagina di diario** «🆕 Il nuovo arrivato · Stuart Johnson»: «Al posto di Daniel Hunt il club ha preso Stuart Johnson, difensore,
  in arrivo da FC Madrid Este. Si presenta allo spogliatoio con una stretta di mano a tutti: da questa settimana è in rosa.»
(testi presi dalla sonda, carriera di prova su FC Merseyside, stagione 3)

## Come funziona
- `arrivo889(club,d)` (src/09): nome e ruolo sono **quelli che la rosa ha davvero** con la cessione registrata (chiama
  `generateTeamRoster` mettendo e togliendo la cessione nel registro `_PART878`, che resta com'era). Il club di provenienza è seminato
  su club+ceduto+stagione fra i club con prestigio da −15 a +5 del tuo, mai il tuo né quello dove va il ceduto. Niente Math.random.
- Nella saga (src/18) l'episodio finale può avere un `extra`: calcolato una volta fuori dall'updater, aggiunge la pagina di diario e
  chiama `notify`. Lo usa solo la cessione 878.
- Salvataggio: **nessun campo nuovo** (tutto si ricava dai dati della cessione già salvati), nessun bump di SAVE_VERSION.
- Rosso `window.__CPM_NO_G889`: niente pagina e niente avviso (la rosa cambia lo stesso, come col solo 878).

## Scelte notturne (strada prudente, da confermare se vuoi)
- **Arriva insieme alla cessione**, nella stessa settimana: è il momento in cui la rosa cambia davvero. Non ho messo una settimana di
  attesa né una card in più con una scelta.
- **Provenienza = un club del gioco** di prestigio pari o un po' più basso; mai «dalla Primavera». Il club di provenienza non perde
  il giocatore dalla sua rosa (come la destinazione del 878, è solo un nome nel testo).
- Il ruolo è quello dello slot nella rosa (es. «Difensore»), scritto minuscolo come nella card del 878.

## Controlli
| Controllo | Esito |
|---|---|
| `npm run arrivo-889` (nuovo) | ✅ verde passa · rosso `__CPM_NO_G889` bocciato (0 pagine, 0 avvisi) |
| — censimento 60 club × stagioni 2-10 | 540 cessioni: arrivo = nome e ruolo dello slot in rosa 540/540, 0 nulli, 178 club di provenienza diversi, due chiamate identiche, registro pulito |
| — due carriere (saluto · silenzio) | 1 pagina «Il nuovo arrivato» con nome/ruolo/provenienza/ceduto, 1 avviso con nome/ruolo/provenienza, nuovo in rosa, ceduto fuori, 0 errori di pagina |
| `npm run cessione-878` | ✅ |
| `npm run spogliatoio-871` | ✅ |
| `npm run mappa-unica` | ✅ (riga accanto a cessione-878 in src/05-09 e src/18) |
| `node tools/audit-copyright.mjs` | ✅ 0 riferimenti al mondo reale |
| `career-invariants` · `stab-nat-trigger-test` · `career-sim-test` · `tripath-chokepoint-test` | ✅ tutti |
| `save-compat` | ✅ 15 pass · 0 fail |
| `test:logic` · `career-critical` | ✅ |
| Catena completa (gate 14/14, partita-vera, replay, …) | **non girata qui**: al trenino su GitHub Actions, come da mandato |

## Cosa NON cambia
Motore di partita, passaggio di settimana, rosa (il cambio di slot è quello del 878), effetti della cessione, salvataggio, altre saghe
(il nuovo campo `extra` è opzionale e le altre non lo hanno).

## Aperto
- Non ho una foto dell'avviso a schermo: la misura è sulla coda degli avvisi (`__CPM_NOTIFQ223`) e sul diario salvato.
- I tre compagni con legame (`teammates`) non conoscono il nuovo arrivato fino al prossimo caricamento (eredità del 878).
- Voce nuova: far nascere un piccolo legame col nuovo arrivato (prima chiacchierata, intesa) se Antonio lo vuole.
