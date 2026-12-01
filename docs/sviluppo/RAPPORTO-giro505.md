# Giro 505 · PO-720 — il rilascio automatico crea i tag mancanti dei rilasci manuali

Richiesta PO (01/12): «Al prossimo trenino aggiorni il tag». Le 7.999.221, 222 e 223 sono andate su main a mano, dalle
sessioni cloud, dove il push dei tag è rifiutato: per questo non hanno tag. Su origin l'ultimo tag è `v7.999.220`.

Ramo: `sviluppo/giro505-tag-mancanti` (partito da main `2a807ec`). Non ho toccato main, `docs/governo` né GAME_VERSION.

## Cosa cambia nel rilascio (`tools/rilascio-vagone-312.mjs`)

- **decidi**: calcola `tag_mancanti` e lo scrive nella decisione. Le note del riepilogo elencano ogni tag col suo commit.
  - Il calcolo riguarda le versioni presenti su main fra l'ultimo tag `v*` (escluso) e quella che si rilascia (esclusa), che non hanno ancora un tag.
  - Se il calcolo va in errore, l'errore compare nelle note e il rilascio prosegue senza i tag: le ragioni per fermarsi restano quelle di prima.
- **prepara**: crea un tag annotato per ogni voce della lista.
  - Prima controlla che il commit stia nella storia del main nuovo. Se non c'è, si ferma.
  - Messaggio del tag: «`<X>` — rilascio manuale, tag creato dal rilascio automatico del `<versione>`», poi il commit, il suo titolo e la regola usata.
- **pubblica**: questi tag entrano nello **stesso `git push --atomic`** di lavoro, main e tag del vagone. Mai force.
- **Modo prova**: i nomi diventano `prova-v<X>-<corsa>`, come il tag del vagone.
- **Tag esistenti**: un tag che esiste già non si tocca, perché viene escluso. Se non esiste nessun tag `v*`, non si recupera niente: manca un punto di partenza.
- **Rosso**: `CPM_NO_G505=1` riproduce il comportamento di prima, cioè nessun tag aggiunto.
- **Workflow** `verifica-guardiani.yml`: **nessuna modifica necessaria**. Il checkout ha già `fetch-depth: 0`, `decidi` scarica già `--tags` e il job ha già `contents: write`.

### Regola del commit (funzione pura `tagMancanti`, deterministica)

1. Si prende la storia di main in `--first-parent` dopo il commit dell'ultimo tag. Per ogni commit si legge il GAME_VERSION di `src/07-versione-save-interviste.jsx` in quel commit.
2. Per la versione X vince l'**ultimo** commit che ha il titolo che comincia con «`X:`» e porta GAME_VERSION X.
3. Se nessun commit ha un titolo così, vince il **primo** commit che porta X.

I commit di governo successivi («Governo: X pubblicata a mano») non vincono mai, perché il loro titolo non comincia con «X:».

Uso «ultimo» e non «primo» per via della 7.999.221: dopo l'unione `e79c30a` c'è la riparazione `9e2a990` «7.999.221: risolti i segni di conflitto…», ed è quella il commit da taggare.

**Verifica sulla storia vera di origin/main** (simulando un rilascio della 7.999.224):

| versione | commit scelto | regola |
|---|---|---|
| 7.999.221 | `9e2a9905` | ultimo «7.999.221: …» |
| 7.999.222 | `6b0dd09a` | ultimo «7.999.222: …» |
| 7.999.223 | `4d1dd31d` | ultimo «7.999.223: …» |

Coincidono con i tre commit indicati dal PO.

## Guardiano `npm run rilascio-312`

- **A**: due controlli sulla regola pura.
  - Sceglie la riparazione «X: …» e non l'unione; senza titolo usa il primo commit con la versione; esclude il tag esistente e la versione in rilascio.
  - Senza nessun tag non restituisce niente.
- **B4, «due versioni manuali senza tag»**: un secondo remoto finto.
  - Su main: tag `v<T>`, poi «T+1: unione…», una riparazione «T+1: risolti…», un commit di governo, «T+2: unione…», un altro commit di governo.
  - Un lavoro con un'unione rilascia T+3.
  - Si controlla sul remoto:
    - `v<T+1>` sta sulla riparazione e `v<T+2>` sulla sua unione;
    - i tag sono annotati e hanno il messaggio leggibile;
    - `v<T>` non è stato toccato;
    - i tre tag stanno nell'output dello stesso push atomico.

| braccio | esito |
|---|---|
| verde (`npm run rilascio-312`) | ✅ VERDE, uscita 0 (B4: v7.999.224 e v7.999.225 sui commit attesi, rilascio 7.999.226) |
| rosso (`CPM_NO_G505=1`) | ❌ uscita 1: cadono esattamente i 4 controlli B4 sui tag (lista vuota, tag assenti sul remoto, messaggio, push) |

Altri guardiani lanciati da soli: `trenino-317`, `via-poc-338`, `deploy-326` e `notte-333` sono tutti ✅.

Catena `node ci-runner.mjs giro rilascio-312 trenino-317 via-poc-338 deploy-326 notte-333` (17 sentinelle comprese): **22/22 verdi su 7.999.223**, nessun passo instabile, eseguita dentro il turno.

Il runner riscrive `docs/governo/STABILITA.json` e i provini di `docs/collaudo-grafico/g0`: li ho riportati alla versione del ramo e non sono nel commit.

## Cosa NON è verificato

- **Il push dei tag col `GITHUB_TOKEN` del runner su commit che non sono la punta.** Il remoto finto non ha regole di protezione, quindi accetta tutto.
  - A favore: il tag `v7.999.220` è stato creato da `github-actions[bot]` («rilascio automatico del vagone»), quindi il token può pushare un tag `v*`. Quel tag però stava sulla punta del main nuovo: su un commit più vecchio non è mai stato provato.
  - Non conosco eventuali regole di protezione dei tag (`v*`) sul repository. Non le ho potute leggere da qui.
  - Se il server rifiutasse un tag, il push atomico rifiuterebbe **tutto**, vagone compreso. Il rilascio si fermerebbe pulito senza pubblicare niente, ma si fermerebbe.
  - Rimedio pronto in quel caso: `CPM_NO_G505=1` nell'ambiente del job per ripartire come prima.
- **La corsa vera sul prossimo trenino.** La prova reale avverrà solo lì. Il riepilogo della decisione elencherà i tag nelle note; si potranno controllare con `git ls-remote --tags origin 'v7.999.22*'`.
- **Commit che portano «X:» nel titolo con un GAME_VERSION diverso** (per esempio un commit sul lavoro che anticipa la versione). Sono esclusi per costruzione dal controllo sulla versione, ma su main non ne ho trovati, quindi questo caso non è stato misurato su dati veri.
