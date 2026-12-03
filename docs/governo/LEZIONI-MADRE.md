# Buone pratiche e lezioni della sessione madre (fino al 03/12/2026)

Raccolte su richiesta del PO («Tutte le buone pratiche e lesson learned trasmettiamole al nuovo progetto», 03/12).
Ogni punto viene da un fatto successo; tra parentesi il caso. Vanno lette insieme a `CONSEGNE.md` e `CLAUDE.md`.

## Rapporto col PO
- Ogni risposta inizia con «**Lotto in corso:** … · **Voci toccate:** … · **Richieste nuove registrate:** …».
- Italiano, breve, «tu». Mai dichiarare «fatto» senza misura: «non posso confermarlo» dove manca. Le stime vanno dette come stime.
- Questionari con **almeno 3 opzioni**, la consigliata per prima e marcata. Una domanda sola per decisione vera; il resto si decide con la consigliata e si dice.
- **Nessuna domanda fra le 23 e le 7** (salvo che scriva lui): di notte si lavora e si lascia il riepilogo.
- Ogni richiesta del PO va **subito** nel BACKLOG con le sue parole tra virgolette. Se non è dichiarata prioritaria va **in coda** (regola 01/12: un giro lanciato «per zelo» è stato fermato).
- Le decisioni del PO vanno in `DECISIONI.md` con data, ora e parole esatte.
- Notifica sul telefono a ogni rilascio, con una riga su cosa cambia per lui.
- Rilasci descritti in modo **specifico** (cosa vede il giocatore), non coi numeri dei giri soli (PO 02/12: «Un po' più specifico sulle cose rilasciate»).

## Prima di dire «fatto»
- Leggi il **rapporto** del giro e **guarda le foto**. Un giro può dire «verde» su un banco che non riproduce il difetto (giro 515: volti neri 0/132 sul banco, ma il PO li vede sul telefono).
- Se un difetto non si riproduce, non si dichiara curato: si spedisce **difesa + testimone + interruttori** e si chiede la riprova al PO (giro 520, PO-736).
- Controlla che un lavoro «consegnato» sia davvero su main: `git merge-base --is-ancestor <commit> origin/main` (giro 389 «consegnato» a novembre, mai salito; ritrovato dal giro 524).
- Dopo il deploy verifica il **sito**, non il push: `curl -s ".../?nc=$(date +%s)" | grep -o '7\.999\.[0-9]*'`.
- Prima di rilasciare leggi `docs/governo/ULTIMO-RILASCIO.json`: la versione successiva si calcola da lì (il primo messaggio del progetto voleva «confermare» la 229 già uscita).

## Giri (sessioni figlie / thread)
- Mandato standard `MANDATO-GIRO.md`. Il giro **misura prima** se il difetto c'è ancora su main; tocca solo il suo ramo, mai GAME_VERSION, main o docs/governo.
- **Commit e push li fa il giro.** Funziona con: regole in `.claude/settings.json` (forme `:*` e spazio), permessi passati alla creazione, e **un comando git per chiamata** (niente `cd &&`, heredoc o `$(…)`: non combaciano con le regole). Provato il 03/12 con una sessione di prova e coi giri 522/524. Se un giro si blocca, chiedi il testo esatto del rifiuto prima di toccare le regole.
- **Unisci i giri appena finiscono** (vagoni piccoli). Lasciarne uno fuori la sera ha fatto giudicare al treno di notte un `lavoro/` senza il giro 508: 20 rossi e BLOCCO dei rilasci (02/12).
- Un giro finito si riconosce dal commit col rapporto sul suo ramo, non dallo stato della sessione.
- Archivia la sessione del giro solo dopo l'unione.
- Il giro non scrive `docs/governo/STABILITA.json` né le foto del runner: vanno ripristinate prima del commit.

## Rilascio manuale
- Worktree pulita da `origin/main`; `git merge --no-ff` per ogni ramo; i conflitti in `tests/visual/ci-runner.mjs` sono quasi sempre righe della MAPPA: si uniscono i nomi dei guardiani, poi `node --check` e `npm run mappa-unica`.
- Il link `tests/visual/node_modules` serve per far girare i guardiani nella worktree, ma va **tolto prima del commit** (`rm -f`).
- Guardiani: al massimo **2-3 in parallelo**. Sotto carico alcuni diventano rossi o vanno fuori tempo e da soli sono verdi (03/12: memoria-275, tabellino-228, rigorista-257). Un rosso si rifà da solo **una volta** prima di chiamarlo vero.
- Un rosso già in `ROSSI-DICHIARATI.json` non blocca, ma va **detto** nel rilascio (03/12: rigore-191 e piazzato-204, rossi dalla 7.999.200).
- `rilascio-312` non si giudica dentro una worktree (il remoto finto non trova gli oggetti git): esito «percorso B interrotto» = strumento, non codice.
- Dichiarare sempre ciò che **non** si è girato (es. «esiti-218 non girato»).
- Il deploy dei soli file di governo non parte da solo (`paths-ignore`): dopo il push del rilascio si avvia a mano (`workflow_dispatch`, workflow 302806550).
- `python3 tools/coda-backlog.py` stampa un muro di avvisi: mandarne l'uscita a `/dev/null`.
- Per modificare il BACKLOG da script: colonne separate da `' | '`; stato in colonna 5, esito in colonna 6; mai riscrivere il file a mano.
- Mancano i tag `v7.999.221…229` dei rilasci manuali (PO-720): il prossimo rilascio automatico li deve creare.

## Treno e CI
- Il treno **non riprova i rossi** (giro 514): non attribuire la sua durata alle riprove (errore mio del 02/12, corretto).
- Un trenino diventa treno completo quando un file toccato non ha riga nella MAPPA (asset, sonde): PO-731.
- Una parte del treno caduta per guasto del runner si rilancia con `gh api -X POST .../actions/jobs/<id>/rerun`. Annullare una corsa è stato negato dal sistema: non insistere.
- Il treno di notte: il custode fissa la notte all'avvio (giro 519). Se la mattina non c'è record in `TRENO-NOTTE.json`, non è partito: si rilascia a mano e si apre un giro sul custode.

## Strumenti della sessione (cosa ha funzionato e cosa no)
- Messaggi diretti alle sessioni figlie: bloccati. Per richiamarsi più tardi funziona il promemoria una tantum (`send_later`), da **rinnovare a ogni controllo**; un'attività oraria ricorrente è stata negata.
- Controlla periodicamente le **attività programmate** dell'account: ce n'era una del 10/09 che di notte provava a spingere un altro ramo su main (sospesa il 03/12 su richiesta del PO).
- Le foto del PO vanno ritagliate (nome, cognome, figurine) prima di qualsiasi commit; mai selfie o ritratti nel repo, mai descriverli.

## Sicurezza (repo pubblico)
Niente credenziali, account, chiavi, email personale del PO (contatto: korward.devteam@gmail.com), salvataggi del PO senza suo OK. Mai force push, mai `pkill -f`, mai `npx playwright install`. PLINTO e il sito utente GitHub non si toccano senza OK. Asset CGTrader mai pubblicati come file a sé né usati per addestrare IA. Mai usare `gh` per aggirare un divieto.
