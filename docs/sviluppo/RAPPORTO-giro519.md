# Rapporto giro 519: la notte del 03/12 il treno grande non è partito

Ramo: `sviluppo/giro519-custode-notte` (da `main` bb398d0). Non ho toccato GAME_VERSION, main o docs/governo.

## Cosa è successo (misurato con `gh api` REST)

| Ora UTC | Corsa | Cosa ha fatto |
|---|---|---|
| 02/12 21:36 | 46976134652 (sveglia, `workflow_run`) | «sera: dormo fino alle 01:09» |
| 02/12 **22:38:27** | 46986993610 (custode, **`schedule`**) | è finita in 17 s |
| 03/12 **01:01:58** | 47008127846 (custode, **`schedule`**) | `veglia` → «⛔ NON accodato entro la scadenza — nessuna corsa in attesa: mi accodo»; registro → «niente da scrivere» |
| 03/12 01:09:04 | 46976134652 (sveglia, si sveglia) | «notte 2026-12-03 gia' coperta: custode 47008127846 (schedule, completed/success)» → **non avvia nulla** |
| 03/12 01:09:12 | 47002363042 (seconda sveglia) | stessa frase |

Elenco delle corse «schedule» del custode (API): 24/11 10:49 · 25/11 09:45 e 11:40 · 26/11 09:22 e 11:26 · … · 01/12 17:16 e 19:53 · 02/12 22:38 · 03/12 01:01.
Nessuna è arrivata alle 01:07 o alle 02:43: GitHub crea queste corse **ore dopo** l'orario del cron. Lo schedule era già
dichiarato inaffidabile al giro 359. Non so a quale dei due cron corrisponda la corsa delle 01:01:58, e non posso confermarlo.

## Le cause (tre, in catena)

1. **La notte sbagliata.** `notteDi()` (tools/notte-333.mjs) mette il confine alle 01:07: alle 01:01:58 del 03/12 restituisce
   `2026-12-02`. Così la scadenza assoluta diventava 02/12 05:47, già passata da 19 ore. Il custode ha deciso «accoda», ma il
   controllo della scadenza viene prima dell'accodamento e lo ha fermato senza alcun tentativo (log: `accoda: … mi accodo`
   seguito subito da «NON accodato»).
2. **Il registro della notte sbagliata.** L'esito «non_partito» era intestato al 02/12, che sul registro era già «partito».
   `registra()` lo ha scartato, giustamente per le sue regole, con il messaggio generico «niente da scrivere».
3. **La sveglia ingannata.** `sveglia-359` considera «coperta» la notte se c'è un custode creato dopo le 20:30. Lo erano sia la
   corsa delle 22:38 (una corsa di sera che non accoda nulla) sia quella delle 01:01:58. Quindi alle 01:09 non ha avviato il
   custode. Anche senza la corsa delle 01:01, quella delle 22:38 avrebbe bastato a bloccarla.

**Il trenino 46963534908 su lavoro/210 non c'entra.** Alle 01:02 la decisione era «nessuna corsa in attesa: mi accodo», quindi
il posto in attesa era libero. Nemmeno il tetto di 18 macchine c'entra: il custode non è mai arrivato ad accodarsi.

## La correzione

- `tools/notte-333.mjs` → **`notteCustode(t)`**: la notte di un custode si fissa all'avvio, con quattro stati:
  - `dentro`: dalle 01:07 alle 05:47 della notte n.
  - `tardi`: dalle 05:47 alle 20:30. Notte n: non accoda e scrive «non partito», a meno che la notte sia già «partito».
  - `presto`: dalle 20:30 fino a 01:07 − 20 min della notte dopo. Non è il custode di nessuna notte.
  - `anticipo`: gli ultimi 20 min prima delle 01:07. È già il custode della notte che comincia.

  `scadenza()` usa la notte data da `notteCustode`. Inoltre **`percheNo()`**: il registro dice sempre perché non scrive (notte
  già «partito», stesso esito, corsa fuori finestra, esito mancante). Il messaggio generico non c'è più.
- `tools/custode-notte-330.mjs`:
  - La notte si fissa all'avvio con `notteCustode` e `dal` = la mezzanotte di quella notte.
  - Una corsa «presto» non accoda: un treno grande alle 22:38 perderebbe le unioni della sera. Scrive l'esito `fuori_finestra` ed esce.
  - Nuovo orologio finto `--adesso`/`--scala`, usato solo dai guardiani.
- `tools/sveglia-359.mjs`: copre la notte solo un custode nato nella sua finestra (da 01:07 − 20 min), non dalla sera.
- `.github/workflows/treno-notte-330.yml`: il ripiego dell'esito usa `notteCustode`, e il riepilogo riporta la riga del
  registro con il motivo.

Con la correzione, la notte del 03/12 sarebbe andata così:
- 22:38: fuori finestra, nessuna azione.
- 01:01:58: si accoda (`tipo=notte` su main) e registra «2026-12-03 partito».

Se la corsa delle 01:01 non ci fosse stata, alle 01:09 la sveglia avrebbe avviato il custode.

Rosso: **`CPM_NO_G519=1`** riporta il comportamento dei giri 333/359 (`notteDi` e basta, sveglia che conta dalla sera).

## Guardiano `npm run notte-519` (~12 s, GitHub finto + orologio finto)

Bracci:
- **A**: tabella di `notteCustode` e scadenza della corsa delle 01:01:58.
- **B**: il custode vero all'orario esatto delle 01:01:58 si accoda e registra il 03/12 sul `TRENO-NOTTE.json` com'era.
- **C**: la corsa delle 22:38 non accoda e il registro ne dà il motivo.
- **D**: la sveglia delle 01:09 non conta la corsa della sera.
- **E**: se non riesce scrive «non partito» con il motivo.
- **F**: workflow.
- **G**: riga della MAPPA.

Esiti:
- Verde: 0 controlli falliti.
- Rosso (`CPM_NO_G519=1`): 16 controlli falliti. Rigioca fedelmente la notte: avvii 0, esito «2026-12-02 non_partito», registro
  «notte 2026-12-02 gia' registrata «partito»», sveglia «gia' coperta: custode 46986993610».

Riga della MAPPA: `tests/visual/notte-519.mjs` entra nella riga della macchina del treno (ci-runner.mjs), insieme a `notte-519`.
Nel braccio F di `notte-333` ho fissato l'orologio (`--adesso`): prima dipendeva dall'ora reale e fra le 20:30 e le 00:47 UTC
avrebbe trovato una corsa «presto».

## Catena eseguita dentro il turno

| Guardiano | Esito |
|---|---|
| notte-519 | verde (rosso con `CPM_NO_G519=1`: 16 controlli falliti) |
| notte-333 | verde |
| notte-359 | verde |
| trenino-317 | verde |
| rilascio-312 | vedi sotto |
| deploy-326 | verde |
| treno-330 | verde |
| mappa-unica | verde |
| via-poc-338 | verde |

`rilascio-312`: prima del commit era rosso (6 controlli falliti, B2 «nessuna unione»), e identico anche su main senza modifiche,
pure dopo aver recuperato storia e tag. Il guardiano unisce `HEAD` in un `lavoro` finto: con `HEAD` uguale a main l'unione è
vuota. L'esito dopo il commit è nel messaggio finale del giro.

## Cosa resta aperto

- Le corse «schedule» di questo repository arrivano con ore di ritardo. La rete vera è la sveglia (giro 359), che ora non si fa
  più ingannare dalle corse della sera. Se una notte non ci sono fini di treni o deploy dopo le 20:30, la notte dipende ancora
  dallo schedule.
- Il treno grande di stanotte (03/12) non è stato recuperato da questo giro: non ho avviato corse e non ho toccato main.
