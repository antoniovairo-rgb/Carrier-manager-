# Rapporto del giro 611 — PO-786: giri consegnati il cui ramo non è mai arrivato su main

Data: 05/12/2026, notte. Sola lettura: nessuna modifica al gioco, a `docs/governo`, a `GAME_VERSION` o a main.

## Come ho misurato

- Clone reso completo (`git fetch --unshallow` + tutti i rami di origin), main a `60b96a0`
  («Treno grande: rilasci BLOCCATI», ultima versione pubblicata 7.999.253).
- `git branch -r --no-merged origin/main`: **259 rami** fuori da main, di cui **124 `sviluppo/`**.
  Gli altri (catena, collaudo, codex, prova, verifica, backup…) sono collaudi, prove del treno o
  rapporti senza codice di gioco: fuori ambito.
- Per ogni ramo `sviluppo/`: `merge-base` con main, commit avanti, `git cherry` (commit il cui
  contenuto NON è su main sotto altro hash), voci PO nei messaggi, stato della voce nel BACKLOG di
  main, rifacimenti trovati in `git log origin/main` e nella ROADMAP («porto del», «riporto del»,
  «rifatto sul giro»), e per i candidati da riprendere `git merge-tree` contro main per i conflitti.
- Un ramo con `cherry = 0` ha già tutto il contenuto su main (unito per altra strada).

## A. Da riprendere: lavoro consegnato e mai arrivato, voce ancora aperta

| Voce | Giro | Ramo | Su main? | Applicabile? | Consiglio |
|---|---|---|---|---|---|
| PO-661 firma: classifica come l'anteprima (stessa lega) | 447 | `sviluppo/giro447-firma-anteprima` | no (2 commit) | sì: si unisce **senza conflitti** (src/18 + anteprima-212 + misura-447) | **riprendere** (difetto vero di carriera; catena completa + ricomposizione) |
| PO-652 registro delle offerte `cpmEv("offerta")` | 448 | `sviluppo/giro448-registro-offerte` | no (2 commit) | sì: un solo conflitto in `tests/visual/ci-runner.mjs` (riga della MAPPA) | **riprendere** |
| PO-656 / PO-657 il rivale dice le stagioni vere | 378 | `sviluppo/giro378-rivale` (anche dentro `treno-pronto-217`) | no (2 commit) | sì: conflitto solo in `ci-runner.mjs` | **riprendere** (nel BACKLOG è ancora «IN CORSO, lanciato 26/11») |
| PO-674 una cornice sola per i ritratti | 408 | `sviluppo/giro408-cornice-agente` | no (1 commit) | sì: conflitto solo in `ci-runner.mjs` | **riprendere** (BACKLOG «IN LAVORO · giro 408»: il ramo ha il commit ma **non ha il rapporto**, va rimisurato) |
| tiri-367: il rigore fuori esce dai pali | 393 | `sviluppo/giro393-tiri` | no (2 commit) | sì: si unisce senza conflitti (src/12 + tiri-367) | **riprendere**: tiri-367 è ancora nei ROSSI-DICHIARATI (`solo_runner`) su main |
| testa-342 di nuovo affidabile | 387 | `sviluppo/giro387-riparazione` | no (2 commit) | in parte: la metà consegna-103 è già su main (giro 442); conflitto su `testa-342.mjs` | **riprendere solo testa-342** (ancora nei ROSSI-DICHIARATI) |
| PO-515 curva di difficoltà delle simulate | 383 | `sviluppo/giro383-difficolta` | no (2 commit) | sì: nessun conflitto | **in attesa della decisione di Antonio** (3 celle del voto contro PO-360): non riprendere finché non decide |

Nota: i conflitti in `ci-runner.mjs` sono le righe della MAPPA (si risolvono tenendo entrambe le
righe). Chi tocca `src/` deve ricomporre (`CPM_FORZA_BUILD=1 node tools/build-src.mjs`): il file
ricomposto del ramo è di una base vecchia.

## B. Già ripresi stanotte, non ancora su main (in attesa del treno)

Main è fermo da `BLOCCO-RILASCI.json` (attivo, rossi nuovi del treno grande), quindi questi rami
sono pronti ma non pubblicati. Hanno tutti il rapporto sul ramo.

| Voce | Giro originale → ripresa | Ramo da unire | Ramo vecchio |
|---|---|---|---|
| PO-628 gol dell'eroe voce per voce | 437 → **601** (+ 608 per PO-781) | `sviluppo/giro601-marcatori-scena` | `giro437-gol-eroe-coerenza`: archiviare dopo l'unione del 601 |
| PO-638 barriera nel flusso vero | 439 → **603** | `sviluppo/giro603-barriera-vera` | `giro439-barriera-vera`: archiviare |
| PO-643 ball-jump-census | 446 → **609** | `sviluppo/giro609-censimento-salti` | `giro446-censimento-salti`: archiviare |
| PO-632 resa della parata | 438 → 602 | **già su main** (7.999.253) | `giro438-resa-parata`: archiviare |

Altri giri di stanotte consegnati e non ancora su main (normale coda del treno): 597 (PO-761),
599 (PO-686), 604 (PO-775), 605 (PO-778), 606 (PO-780), 608 (PO-781).

## C. Superati: archiviare il ramo (contenuto già su main per altra strada, o voce chiusa)

- **Rifatti da un giro successivo già su main**: 379 (→ 425, 522), 380 (→ 422/523), 381 (→ 579,
  diff portato intero), 384 (→ 540), 385 (→ 537), 386 (→ 536), 388 (→ 423), 389 (→ 524),
  390 (→ 424), 391 (→ 539), 392 (→ 541), 394 (→ 542), 395 (→ 543), 396 (→ 563), 397 (→ 544),
  399 (→ 545), 404 (→ 547), 405 (→ 548), 407 (→ 484), 436 (→ 600), 450 (→ 552), 438 (→ 602).
- **Contenuto già su main (`cherry = 0`)**: 400, 402, 403, 409, 421, 441, 481, 489,
  `treno-pronto-217-sei`.
- **Teste, barbe e mister superati dai giri successivi**: 432, 440, 444, 445, 454, 461
  (PO-612/678/686 → 526, 554, 568, 589…), 457 e 465 (PO-648/699 → 553, 573), 466 (prototipo
  teste MakeHuman spento, PO-700 poi lavorato dal 488, su main).
- **Solo rapporti o proposte, voce già decisa**: 247, 250 (nomi club, FATTO 7.999.197), 297
  (valutazione skill), 313 (pulizia backlog), 315 (musica, PO-602 FATTO), 322 (proposta Primavera;
  la parte B è uscita col 323), 449 (quote reali: PO-645 FATTO come verifica, la sonda `quote-449`
  non è su main, utile solo se si riapre il bilanciamento), 561 (verifica PO-679, FATTO),
  413, 551, 579, 582, 324, 358, 363, 60 (rapporto già su main).
- **Ottobre e collaudi di novembre**: classifica-194, finestra-230, glb-232, portiere-229,
  ritaratura-228, seme-a, banco-highlight-248, haiku-l7-pulizia-l8, giro117, giro176, e i 41
  rami `verifica197-*`, `verifica198-*`, `verifica201/207-rossi` (solo rapporti di verifica, nessun
  codice). Voci tutte chiuse o superate nel BACKLOG.
- `treno-pronto-217`: il suo contenuto unico è solo 378 e 383 (vedi sezione A); il resto è su main.

### Da guardare a parte (non posso confermarlo)

- **512** (`giro512-ritiro-riferimento`): il BACKLOG dice che la decisione PO «Cambia riferimento»
  di ritiro-489 è uscita con la 7.999.226/227, ma il cambio del riferimento **non è su main**
  (`ritiro-489.mjs` di main non contiene il codice del 512). ritiro-489 è comunque verde dalla
  7.999.239 (giro 532) col riferimento vecchio. Consiglio: archiviare, salvo che Antonio voglia
  davvero il riferimento nuovo.

## D. Stati del BACKLOG da allineare (al contrario: ramo su main, voce ancora «in lavoro»)

Il treno può correggerli alla prossima scrittura del BACKLOG:

- PO-612 «IN LAVORO · giro 412»: `giro412-aspetto-3d` è **su main**.
- PO-700 «IN LAVORO — giro 488»: `giro488-teste-volti-partita` è **su main**.
- PO-713 «giro 502»: `giro502-teste-prima` è **su main**.
- PO-766 «IN CORSA · giro 581» (`giro574-mister-abito`): è **su main**.
- PO-660 «IN CORSO — giro 381 consegnato»: il diff del 381 è su main col giro 579 (7.999.250).
- PO-628 / 638 / 643 / 661 / 652 «CONSEGNATO SUL RAMO … attende treno»: vedi sezioni A e B.
- gol-eroe-154 è ancora nei ROSSI-DICHIARATI ma la sua riparazione (giro 563, porto del 396) è su main:
  da togliere dopo un treno grande verde.

## Cosa non ho fatto

Nessuna unione, nessun ramo cancellato, nessun guardiano girato (giro di sola lettura sui rami).
L'«applicabile» della sezione A è una prova di unione testuale (`git merge-tree`), non una misura:
ogni ripresa va rimisurata sulla main di oggi col suo guardiano.

## Voce nuova

Voce nuova: archiviare (cancellare da origin) i rami `sviluppo/` della sezione C, dopo conferma
del treno, per tenere l'elenco dei rami leggibile.
