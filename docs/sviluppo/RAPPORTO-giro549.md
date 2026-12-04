# Rapporto giro 549 — verifica su main dei giri del «treno 222»

Base: `main` 00627c1 (7.999.241). Ramo: `sviluppo/giro549-verifica-treno222`. Solo misura: nessuna modifica al gioco,
a `GAME_VERSION` o a `docs/governo`.

## Perché i rami «non sono antenati di main»

La storia di `main` riparte da un commit radice: **82c60f140 «Governo: 7.999.221 pubblicata»** (29/11, nessun genitore,
9.192 file aggiunti). Tutto ciò che era nella cartella al momento della 7.999.221 è su main come istantanea, senza i commit
dei giri; tutto ciò che è arrivato dopo sui rami `sviluppo/giro4xx-*` (base comune d0d4fdd4c del 27/11) non c'è.
Quindi «ramo non antenato» non dice niente da solo: ho confrontato il contenuto.

## Metodo

1. Per ogni giro, solo i SUOI commit (`Giro NNN …` sul ramo), non i commit di governo o di altri giri che il ramo trascina.
2. Righe aggiunte in `src/` e `tests/visual/*.mjs`: quante esistono identiche su main (`cov.py`, confronto riga per riga).
3. Simboli propri del giro cercati su main (`grep -w`), file di test nuovi presenti su main, script npm presenti.
4. Righe mancanti lette una a una: se sono versioni intermedie poi corrette dallo stesso giro, il lavoro è intero.
5. `git apply --check` dei commit dei giri assenti su main (dice se si possono riportare così come sono).
6. Per le voci intere: il loro guardiano girato su main.

## Tabella

| Voce | Giro | Su main | Prove | Guardiano su main |
|---|---|---|---|---|
| PO-669 | 450 | **No** | Il giro tocca solo il banco (`buildup-sync-test.mjs`, teatro armato `__CPM_PRESENT=1`, rosso `__CPM_NO_G450`); 0/77 righe su main, `misura-450*.mjs` assenti. La patch si applica pulita su main (`git apply --check` 0 errori). | `buildup-sync` su main: **ROSSO** 4 scene (gi40 17,4 u · gi79 44,8 u · gi84 24,5 u · gi96 21,6 u, tutte az0 al passaggio INGRESSO→carry), come dichiarato in ROSSI-DICHIARATI e come la diagnosi del 450 (scena forzata a teatro spento) |
| PO-693 | 454 | **No** | src 0/86 righe; simboli `chignon454`, `uRip454`, `r454` assenti; `somiglianza-454.mjs`, `misura-454.mjs` assenti. Dipende dai giri 432/440/445 (barba e capelli), anch'essi assenti (0/3 test nuovi ciascuno). Patch non applicabile così com'è (11 errori sul primo commit). | — |
| PO-665 | 455 | **Sì, intero** | src 21/26 righe; le 5 mancanti sono stesure intermedie poi sostituite dal giro stesso (`_fermo455`/`_ferC455`/`st455` presenti). `ferma-455` in package.json. Arrivato con l'istantanea 7.999.221. | `ferma-455` **VERDE**: corsa sul posto 0,0% (rosso 10,7%) |
| PO-667 | 456 | **Sì, intero** | src 21/21, test 127/128. Arrivato con la 7.999.221. | `prossima-456` **VERDE** (298 squadre ≥ 4,5:1, minimo 6,12:1) e **rosso atteso** (cade su 270 squadre, B 7/7) — vedi nota sul service worker |
| PO-648 | 457 | **No** | src 3/171; `_mkMister457`, `_m457`, `_sq457` assenti; `mister-457.mjs` assente. Patch non applicabile (2 errori). I simboli `__CPM_PA457`/`ARCFIRE457` su main sono della 7.457 (archi), non del giro. | — |
| PO-695 | 460 | **Sì, intero** | src 17/21; le 4 mancanti sono righe poi riscritte (`_DEF460`, `_RIT460`, `_CR_ECC460`, `_NO_G460` presenti). | `soprannomi-460` **VERDE** 31/31 e rosso `__CPM_NO_G460` 31/31. **Oggi è verde ma sta ancora in ROSSI-DICHIARATI** (riga 54) |
| PO-696 | 461 | **No** | src 0/66; `out461`, `_g461` assenti; `bordi-461.mjs`, `misura-461.mjs` assenti. Si appoggia al 454 (assente). I `_avanza461`/`_att461` su main sono della 7.461, non del giro. | — |
| PO-699 | 465 | **No** | src 0/71; `aspettoMisterFig465`, `fm465`, `_cm465` assenti; `misura-465.mjs` assente. Si appoggia a 457 e 454 (assenti). **Correzione:** il codice «465» in src/12 (`__CPM_NO465`, `_ext465`, `_arcSync465`) è della versione 7.465 (sincronia del tuffo, guardiano `gk-dive-sync`), non del giro 465. | — |
| PO-697 | 469 | **Sì, intero** | src 70/75; le mancanti sono la prima taratura (`alza:0.09`, poi 0,13 nel commit «passo alto 13 cm») e righe riscritte; `_PASSI469` presente. | coperto da `ferma-455` (terzo braccio r469): **VERDE**, appoggio mediano a radice ferma 2,2 cm (< 5), senza gesti 10,6% ≤ 0,6 × 19,1%; rosso `__CPM_NO_G469` 24,6 cm |
| PO-701 | 471 | **Sì, intero** (già FATTO 7.999.221) | src 42/42, test 149/150. | `collaudo-471` **VERDE 10/10** — vedi nota sul service worker |
| PO-705 | 475 | **Sì, intero** | src 42/43; la mancante è `.cpm-t475:focus-visible` scritta poi con `!important`. | `testata-475` **VERDE** (rosso `__CPM_NO_G475` riprodotto) |

In breve: **intere su main 6** (455, 456, 460, 469, 471, 475), **assenti 5** (450, 454, 457, 461, 465), **in parte 0**.
Le assenti sono tutte quelle consegnate dopo l'istantanea della 7.999.221, più i loro prerequisiti 432/440/445.

## Nota sul banco: il service worker del gioco e i CDN chiusi

`prossima-456` e `collaudo-471` alla prima corsa sono finiti in `Timeout` al **ricaricamento** della pagina (root vuota,
`Cannot destructure property 'useState' of 'React'`, 8× `net::ERR_FAILED`). Causa misurata con una sonda: dopo il primo
caricamento il gioco registra `sw.js`; al ricaricamento la pagina è controllata dal service worker, le richieste ai CDN
passano da lui e **non dalle rotte di Playwright** (`installCdnRoutes`), e in questa sessione `cdn.jsdelivr.net` e
`cdnjs.cloudflare.com` sono chiusi dal proxy (403). Stessa sonda con `serviceWorkers: 'block'` nel contesto: ricarica in
263 ms. Escluso il giro 542: con `CPM_NO_G542=1` il guasto resta.
Le due corse verdi della tabella sono le stesse sonde con il solo `serviceWorkers: 'block'` aggiunto al contesto (copie
temporanee, cancellate; nessun file del repo cambiato). Non è un difetto del gioco; è un difetto del banco in ogni
sessione senza CDN: ogni guardiano che ricarica la pagina dopo la registrazione del service worker cade così.

## Cosa non ho fatto (fuori mandato)

- Non ho riportato su main i giri assenti né toccato il BACKLOG o `ROSSI-DICHIARATI.json`.
- Non ho girato i guardiani dei giri assenti (su main non esistono).

## Dubbi e proposte per la madre / il PO

1. **soprannomi-460** è verde in entrambi i bracci su main: si può togliere da `ROSSI-DICHIARATI.json`.
2. **Giro 450** (PO-669): la sua patch è solo banco e si applica pulita su main; riportarla chiuderebbe il rosso
   dichiarato di `buildup-sync` se la misura del 450 (teatro armato: ingressi 0,2-1,0 u) si conferma su main.
3. **Giri 454/461/465/457** (+ 432/440/445): non si applicano così come sono. Nel frattempo main ha avuto altri giri sui
   volti (teste 496/502, volti 507/515/520, capelli 526, teste chiare 532): prima di riportarli va deciso se PO-693/696/699
   e PO-648 vanno rifatti sopra il lavoro attuale. Consiglio: un giro per il mister (457+465, PO-648/699) e uno per
   barba/capelli/stempiati (432→440→445→454→461), ciascuno che rimisura su main prima di riportare.
4. **Banco**: aggiungere `serviceWorkers: 'block'` ai contesti del banco (o in `installCdnRoutes`) farebbe passare in
   sessione cloud i guardiani che ricaricano la pagina. Da registrare come voce, se il PO è d'accordo.

## Comandi

```bash
cd tests/visual; export CPM_CHROME=/opt/pw-browsers/chromium PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers
npm run ferma-455; npm run soprannomi-460; npm run testata-475; npm run buildup-sync
# prossima-456 e collaudo-471: con serviceWorkers:'block' nel newContext (vedi nota)
```
