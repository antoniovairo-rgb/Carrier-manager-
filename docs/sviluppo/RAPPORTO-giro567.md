# Rapporto giro 567 — il rigorista fermo e girato anche sul telefono lento (lotteria-191)

Ramo `sviluppo/giro567-rigori-tempo-scena` da main 7.999.244 (`afd8476`). GAME_VERSION non toccata.

## Causa misurata (main, prima della correzione)

La linea del tempo del rigore in src/12 corre sull'orologio da parete (`now - _soT0`, spostata di 0,6 s dallo stacco del giro 191).
La finestra «fermo e girato prima della rincorsa» dura 0,55 s. Con la CPU rallentata ×6 (CDP `Emulation.setCPUThrottlingRate`) la
vista da PC (1280x800) disegna fotogrammi da 0,7-0,9 s:

- sonda vecchia (ultimo fotogramma a ogni campione), PC CPU ×6: **0 cambi su 6 giudicati direttamente**; 5 passavano solo col ripiego
  «primo fotogramma dopo il nero» (che e' gia' nella rincorsa o nel tiro), 1 non giudicato. Esempio r1: nero a −0,18 s, ancora nero a
  0,59 s (lo stacco del DOM, 500 ms, arriva in ritardo sotto CPU rallentata), poi il primo fotogramma visibile e' a 1,57 s: pallone gia'
  partito.
- sonda nuova (ogni fotogramma disegnato), braccio rosso `__CPM_NO_G567` = comportamento di main: **fermo diretto 0/6**, sguardo non
  giudicato 5/6.
- telefono 375x812 con CPU ×6: verde anche su main (fotogrammi piu' leggeri). Il difetto e' della vista pesante.

## Cosa cambia

1. **src/12** — «il fotogramma fermo e' dovuto». Ogni rigore deve disegnare almeno un fotogramma con il tempo del rigore in [0; 0,55)
   fuori dal nero. Se l'orologio ha gia' superato la finestra senza averlo disegnato, quel fotogramma resta sul dischetto: a 0 finche'
   il nero e' in pagina, a 0,30 appena e' tolto. Il fotogramma dopo torna all'orologio: **nessun ritardo che si accumula**, quindi
   esito nel tabellino e pallone restano allineati come prima. A 60 fps la finestra da 0,55 s contiene sempre una trentina di
   fotogrammi e il nero (500 ms) e' tolto prima che la finestra cominci (600 ms): la regola non scatta mai e la resa e' identica.
   Rosso `__CPM_NO_G567`.
2. **src/15** — la scena 3D riceve `shootout.stacco567` (il nero dello stacco e' in pagina), cosi' sa se il fotogramma fermo e'
   coperto.
3. **Testimone `__CPM_SO191`** (solo collaudo): porta il tempo del rigore *disegnato* (non piu' quello da parete), il numero del
   fotogramma e il nero nello stesso commit del 3D.
4. **lotteria-191.mjs**: legge tutti i fotogrammi numerati (regola 3 di PROCESSO.md: un fotogramma lento puo' cadere fra due campioni
   a 50 ms), nuovo conteggio «fermo diretto», `CPM_CPU=6` per la sonda, e due bracci nuovi: **PC con CPU ×6 verde** e **rosso
   `__CPM_NO_G567`**.

Scelta: non ho portato tutta la linea del tempo sul tempo di scena (`aDt`, `dt` tappato a 0,05). Il tabellino ✓/✗ e il rigore
successivo li decide il DOM a tempo reale (1250 + 1950 + 600 ms); con il tempo di scena tappato, a fotogrammi da 0,85 s il tiro
durerebbe circa 33 s reali contro 3,2 s del tabellino. Ho allineato le finestre (seconda strada del mandato), che non tocca la resa a
60 fps.

## Cosa NON cambia

Durate dello stacco, tempi del DOM, posizioni, tuffo del portiere, esiti, cadenza dei rigori, rincorsa e tiro a fotogrammi normali.
Su un telefono lento la rincorsa (0,3 s) puo' ancora non avere un suo fotogramma: dal fermo si passa al tiro. Non era chiesto.

## Esiti

| Controllo | Esito |
|---|---|
| lotteria-191 (7 bracci) | ✅ verde telefono 6/6 · PC 6/6 · PC CPU ×6 fermo diretto 6/6, sguardo max 0° · rosso 567 fermo diretto 0/6 · rossi B, C, D visti |
| lotteria-191, prima stesura della sonda (ultimo campione) | ❌ PC normale 1 cambio non giudicato su 6 (non riprodotto in 2 corse isolate): per questo la sonda ora legge ogni fotogramma |
| mappa-unica | ✅ (lotteria-191 ha gia' le righe di src/12 e src/15) |
| rigori-296 | ❌ come su main: B1-B4, B6 e C verdi (cerimonia 17,8-18,8 s, ripartenza dopo il rigore del compagno); i bracci rossi B5 e B7 (sigla doppia nella striscia) non si vedono. Rigirati B5,B7 sul build di main 7.999.244: stesso rosso. E' il rosso gia' in `ROSSI-DICHIARATI.json` («ROSSO ANCHE su main»), sulla striscia dei nomi, che questo giro non tocca |
| catena del giro (`node ci-runner.mjs giro lotteria-191`) | ✅ 18/18: mappa-unica, test:logic, save-compat, replay, migrazione-194, design-system, tema-unico, griglia-mobile, render-3d-023, tunnel-285, home-298, web-237, lotteria-191, career-critical, battito-264, partita-vera, gk-dive-sync, schermate-97 |
| validate-situations e mappa intera | non girati qui: per la regola del 20/11 li gira il treno. Il gate forza le situazioni e non passa dalla lotteria |

## Cosa resta aperto

- Prova sul telefono vero del PO: non posso confermarla da qui; la CPU ×6 headless e' un'approssimazione.
- La rincorsa senza fotogramma proprio a fotogrammi oltre 0,3 s (vedi sopra).
