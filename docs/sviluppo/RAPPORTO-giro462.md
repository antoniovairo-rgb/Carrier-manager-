# Rapporto giro 462 — `rigori-296` rosso su lavoro/205

Base: `origin/lavoro/205` (6c2b120, gioco 7.999.220). Ramo: `sviluppo/giro462-rigori-296`. GAME_VERSION e docs/governo non toccati.

## 1. Rosso riprodotto
`CPM_PARTI=A,B CPM_CORSE296=B5 node rigori-296.mjs` sulla base, senza modifiche:
- `A verde: «Salernum» non e' nella scala ["FC Salernum 1919","Salernum 1919","SLR"]`
- `B5 rosso: il difetto non si vede (nessuna sigla doppia in cerimonia) []` — striscia in cerimonia: `CST|FC Costiera`.

## 2. Causa misurata
Difetto del GUARDIANO, non del gioco. Il giro 453 ha rinominato `sal` in «FC Costiera» (CST, nome corto «Costiera»).
- Parte A chiedeva la scala di un club scritto a mano («FC Salernum 1919»/SLR), che non esiste piu': la tabella dei nomi corti non lo conosce.
- Parte B: il salvataggio di `sonda-296` porta il club `sal`, migrato a «FC Costiera». «Costiera» sta nella striscia gia' senza nome
  corto, quindi col rosso `__CPM_NO_G296` la scala non scende piu' alla sigla: il rosso B5 non puo' vedere la sigla doppia.
  Nessuna sigla doppia vera nel gioco: la parte A verde (nomi corti non vuoti, <=10, unici, diversi dalla sigla, prima della sigla) passa.

## 3. Correzione (solo tests/visual)
- `rigori-296.mjs`: il club di prova si legge dai dati del gioco (`__CPM_CORTI296` + `CLUBS`): club di Lega A/B col nome senza sigla
  societaria piu' lungo (>10 caratteri, quindi con riga in `CLUB_CORTI_296`), ordine deterministico. Oggi: **FC Biancocelesti [BNC] → «Celesti»**.
  Parte A usa il suo nome e il suo nome corto; parte B lo mette come club dell'eroe. Nessuna soglia cambiata.
- `sonda-296.mjs`: opzione `club` in `salva296`/`apriLotteria296`; senza, il club di sempre (esultanza-420 e premiazione-434 invariati).

## 4. Misure dopo
- A verde: scala `FC Biancocelesti · Biancocelesti · Celesti · BNC`; A rosso: `FC Biancocelesti · Biancocelesti · BNC` (rosso visto).
- B5 (rosso `__CPM_NO_G296`): cerimonia `BNC|BNC DOPPIA` → rosso visto. B2 verde: cerimonia `BNC|Celesti`, 17.823 ms, chiusa dal timer.
- `node ci-runner.mjs giro rigori-296 nomi-453`: **19/19 verdi** su 7.999.220 (rigori-296 intero A+B+C 930 s, nomi-453 127 s, 17 sentinelle).
  STABILITA.json e le foto di collaudo rigenerate non sono state committate.
- `node tools/audit-copyright.mjs`: OK, 0 riferimenti.
