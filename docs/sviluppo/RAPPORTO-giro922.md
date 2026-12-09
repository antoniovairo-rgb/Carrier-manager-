# Rapporto giro 922 · PO-714, guida del primo giorno (pezzo 1)

Ramo `sviluppo/giro922-guida-primo-giorno`, base `origin/main` 6bc514d (7.999.278). GAME_VERSION non toccata.

## Cosa chiedevi
«Un wizard per i nuovi player che spiega un po' tutte le funzionalità, in particolare il gioca i momenti salienti e anche
l'avanzamento veloce, perché non è super intuitivo. Il nuovo player deve capire che cosa fare già dal primo giorno».

## Cosa c'era (misurato su main)
Il tutorial d'arrivo (`TUTORIAL_STEPS` + `TutorialOverlay`, src/17) aveva 6 schede: benvenuto, Home, «Gioca le partite»,
allenamento, fatica, mercato. Non nominava **mai** «Avvia Stagione», «Vivi la Settimana», «Avanza Settimana», «Gioca solo i
momenti salienti», «Simula» né «Vai al prossimo momento» (6 ko su 6 nel braccio rosso del guardiano), non diceva cosa si fa
in un momento saliente e non si poteva rivedere: una volta saltato, spariva per sempre.

## Cosa cambia
- **La guida del primo giorno è lo stesso tutorial, allargato a 8 schede** (src/17): benvenuto · la Home («il tasto grande
  in cima è sempre la tua prossima mossa») · la tua settimana (Avvia Stagione → Vivi la Settimana → partita → Avanza
  Settimana) · gioca le partite (partita intera col campo 2D oppure «Gioca solo i momenti salienti») · i momenti salienti
  (scena 3D, frecce per spostarsi, scelta della giocata coi tasti in basso, tasto sul campo per passare 2D ↔ salienti) ·
  avanzamento veloce («Simula» accanto al tasto in cima, «Vai al prossimo momento» che si ferma da solo sulle partite che
  contano ed è fermabile) · allenamento e fatica · mercato e offerte, con «la rivedi dall'ingranaggio ⚙️».
  Ogni tasto citato esiste col suo testo vero (controllato dal guardiano nel sorgente della pagina).
- **Si salta e si riapre**: «Salta» come prima; nelle Opzioni (ingranaggio in alto a destra), sezione Strumenti, c'è
  «📘 Rivedi la guida del primo giorno» (314x49 px a 412): chiude le Opzioni, torna in Home e riparte dalla scheda 1. Da
  riaperta l'ultimo tasto dice «Torna al gioco» invece di «Inizia la carriera!».
- **Mai sopra il wizard d'apertura stagione (regola 7.491)** né sopra un'altra finestra della fila (`_fila23`) o le
  Opzioni: la guida aspetta e torna quando si chiudono.
- Nessun campo nuovo nel salvataggio (usa `tutorialDone` che c'era; la riapertura è uno stato locale).

## Cosa NON cambia
Wizard d'apertura, tasti della Home, partita, avanzamento: nessun comportamento toccato. Il testo evita la parola «Opzioni»
perché `testi-190` la vieta nel tutorial (la regola nasce dalla scheda della barra che non esiste più): dice «ingranaggio ⚙️
in alto a destra». Strada prudente scelta da me, se preferisci «Opzioni» va cambiata anche quella regola.

## Guardiano
`npm run guida-922` (tests/visual/guida-922.mjs, riga della MAPPA `src/1[17]-`), telefono 412x915, carriera nuova:
- verde **29 ok · 0 ko**: 8 schede numerate, tutte dentro lo schermo, i 6 tasti nominati ed esistenti, ingranaggio citato;
  col wizard aperto la guida non c'è e torna dopo «Si parte!»; tasto «Rivedi» ≥44 px e libero al tocco, riapre dalla scheda 1,
  «Salta» chiude; zero errori di pagina.
- rosso `__CPM_NO_G922` (le 6 schede di prima, niente tasto, nessuna attesa): **15 ko**, il guardiano vede il difetto.

## Controlli (catena grafica + richiesti)
| controllo | esito |
|---|---|
| guida-922 verde / rosso | 29/0 · rosso 15 ko (atteso) |
| home-opening | verde (rosso: 4/4 card) |
| testi-190 | verde 15/0 |
| design-system | verde |
| test:logic | verde |
| save-compat | PASS |
| griglia-mobile | uscita 0, 14 schermate x 5 larghezze |
| career-critical | PASS (275 s) |
| flussi-115 | **interrotto** dal riavvio del container a metà del braccio verde: G184-25 (Salta/Avanti del tutorial) OK a 360 e 412; G184-02 «NO» su post-3 provini a 412 (schermata non toccata, non confrontato con main). Da rigiocare al trenino. |
| mappa-unica | verde |

Le foto della griglia-mobile rigenerate in docs/collaudo-grafico/g0 non sono committate (prodotto della sonda).

## Foto (412x915, docs/sviluppo/giro922/)
`prima-scheda-home.jpg`, `prima-scheda-partite.jpg` (main) · `dopo-scheda-1..8.jpg` · `dopo-impostazioni.jpg` ·
`dopo-riaperta.jpg`. Nessun nome del giocatore a schermo (il salvataggio di prova non ha club).

## Cosa resta aperto
- Pezzo 2 di PO-714 (non fatto qui): spiegazioni sul posto, la prima volta che si apre il pre-partita e il primo momento
  saliente (una nuvoletta sopra il tasto vero), invece di sole schede in Home.
- Le schede non hanno immagini dei tasti: sono testo. Non posso confermare che bastino a un giocatore nuovo senza la tua prova
  sul telefono.

Voce nuova: guida del primo giorno, pezzo 2 — spiegazioni sul posto al primo pre-partita e al primo momento saliente.
Voce nuova: `testi-190` vieta «Opzioni» nel tutorial ma la schermata dell'ingranaggio si chiama «⚙️ Opzioni»: decidere se
la regola va aggiornata.
