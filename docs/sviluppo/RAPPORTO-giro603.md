# Rapporto giro 603 — PO-638 «sistemare la sonda della barriera»

Ramo `sviluppo/giro603-barriera-vera`, base `main` 7.999.252. Solo strumenti di prova: nessun tocco a `src/`, `GAME_VERSION`,
`SAVE_VERSION`, `docs/governo`, `ROSSI-DICHIARATI`.

## 1. Cosa ho trovato

PO-638 risulta nel backlog «CONSEGNATO SUL RAMO — giro 439, attende treno». Il ramo `sviluppo/giro439-barriera-vera` (commit
`5e50aa0`, base 7.999.218) **non è mai arrivato su main** (`git merge-base --is-ancestor` negativo). Il giro 603 lo riprende:
cherry-pick su main 7.999.252, conflitto in `ci-runner.mjs` risolto tenendo la riga di main e aggiungendo `barriera-vera-439`
accanto a `barriera-73` (stessa riga MAPPA `src/12-|src/13-` del giro 439). Il rapporto del 439 (`RAPPORTO-giro439.md`) viaggia
con lui, invariato.

## 2. Il difetto della sonda, misurato

Guardiano del 439 eseguito così com'era su main 7.999.252:

| Partita | Esito |
|---|---|
| c439-5 | 1 punizione al 61', barriera giusta (4 uomini, 9,17 m, 0,01 m dalla linea, altri a 13,78 m) |
| c439-0, b439-0, c439-3, b439-1 | partita intera, **nessuna punizione dell'eroe** |

1 punizione su 5 partite, contro le 3 richieste: il guardiano sarebbe uscito **rosso «verde cieco»** (la corsa è stata fermata dal
tetto di 590 s della chiamata durante il braccio rosso, ma il verde era già fallito). Causa: i cinque nomi erano stati scelti sul
7.999.218 perché davano una punizione presto; il seme di partita (avversario + stagione + settimana + nome) passa per il motore, e
fra la 218 e la 252 il motore è cambiato, quindi gli stessi nomi danno partite diverse. Il gioco non c'entra: dove la punizione
c'è, la barriera è giusta.

## 3. Correzione (solo strumento)

- `sonda-barriera-439.mjs`: nuova opzione `obiettivo` di `partite439()`. Con un vivaio di nomi la sonda smette di aprire partite
  appena ha `obiettivo` punizioni con almeno un campione, e chiude quelle in corso **senza** punizione in corso (una punizione in
  lettura non viene mai tagliata). Senza `obiettivo` il comportamento è quello di prima.
- `barriera-vera-439.mjs`: vivaio di 24 nomi (`c439-5` + `v603-0..22`) al posto dei cinque fissi, 4 partite in parallelo
  (`CPM_PAR`, macchina a 4 core). Il rosso rigioca **prima** i nomi che nel verde hanno dato la punizione (fino a quel minuto la
  barriera non tocca il motore), poi il resto del vivaio. Soglie invariate (giri 375 e 418): verde ≥ 3 punizioni giudicate tutte
  giuste, rosso ≥ 2 giudicate tutte storte; meno = «non giudicato» = rosso.

Scelta fatta di notte con l'opzione consigliata: **vivaio + obiettivo** invece di (b) cercare cinque nomi nuovi buoni sulla 252
(si rompono alla prossima release del motore) o (c) provocare la punizione dalla sonda (la domanda del PO era il flusso **non**
provocato).

## 4. Misura dopo (main 7.999.252, corpi accesi, teatro acceso)

`node barriera-vera-439.mjs` — **verde, 543 s**:
- verde: 3 punizioni in 7 partite (v603-2 19', v603-1 37', c439-5 46'); in ogni campione 4 uomini, centro 9,14-9,15 m, scarto
  0,00-0,02 m, uomo più vicino 9,16 m, avversari fuori barriera 12,24-13,46 m; nessuna scena «punizione» senza testimone.
  Il primo fotogramma senza uomini nel testimone (dubbio D2 del 439) c'è ancora: 2 punizioni su 3, riconosciute dai corpi e dichiarate.
- rosso (`__CPM_NO_G375` + `__CPM_NO_G418`): 2/2 storte (v603-2: 1 in barriera, 4,18 m fuori linea, avversario a 8,00 m ·
  v603-1: centro a 10,26 m, 2,22 m fuori linea, avversario a 8,52 m).

## 5. Controlli

- `npm run mappa-unica`: verde.
- `node ci-runner.mjs giro barriera-vera-439 barriera-73` su 7.999.252: **19/19 verdi** (sezione 7).

## 6. Cosa resta aperto

- I dubbi D1-D4 del giro 439 restano com'erano (decisi con le consigliate). D3 (seme di partita non identico fra due esecuzioni)
  si è rivisto: nel rosso `c439-5` non ha dato la punizione prima che l'obiettivo fosse raggiunto (chiusa a 205 s), ma il
  vivaio rende il guardiano indifferente a questo.
- Durata: 9 minuti misurati, contro i ~10 dichiarati dal 439. Se il motore rende le punizioni dell'eroe più rare la durata cresce
  (tetto: 24 partite); non posso stimare di quanto senza misura.

## 7. Rituale del giro

`node ci-runner.mjs giro barriera-vera-439 barriera-73` su 7.999.252: **19/19 verdi, nessun passo riprovato**. barriera-vera-439
549 s, barriera-73 131 s; sentinelle tutte verdi, fra cui partita-vera (399 s), career-critical (355 s), save-compat (111 s),
replay (54 s), web-237 (55 s), griglia-mobile (193 s). `docs/governo/STABILITA.json` scritto dal runner **non** è stato
committato (il giro non tocca docs/governo). Nessun bump di `GAME_VERSION`.
