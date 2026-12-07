# Giro 703 · PO-907 — attesa all'avvio della partita

Antonio, la tua frase (06/12): «quando mostra le formazioni e premo uno dei pulsanti di avvio della partita ci mette molto a caricare.
Se non è risolvibile questa latenza troviamo un modo più carino per far aspettare il player (ad esempio con statistiche sempre
diverse, curiosità, ecc)». Ho fatto tutte e due le cose: prima ho tolto la parte del lavoro che si poteva togliere, poi ho messo
un'attesa con curiosità per la parte che resta (la scheda grafica deve comunque preparare lo stadio).

## Causa misurata (sonda `npm run misura-703`, profilo del filo principale)
Banco, telefono 412×915, corpi 3D accesi, percorso del gioco vero (`__CPM_COMEVERO703`). Clic su «Ingresso in campo»:
- la pagina resta **bloccata** per tutto il montaggio della scena 3D: nessun aggiornamento dello schermo, la schermata delle
  formazioni resta ferma col solo cerchietto del tasto. Il primo segno di vita arriva a **15,5 s**, la scena è pronta a **17,0-17,1 s**;
- di questi, **5,0-5,5 s** sono le due riparazioni «piedi a terra» delle clip (`_aTerra381` per le scivolate, `_aTerra366` per
  la posa di guardia), fatte a ogni avvio e **due volte ciascuna**: una misura «prima» (serve) e una «dopo» (serve solo ai
  testimoni dei guardiani `volano-366` e `scivolate-381`);
- in più, su un corpo senza le ossa del piede la stessa misura fallisce e viene **ritentata 20 volte** (un clone del corpo ogni volta);
- il resto: compilazione e prima immagine della scheda grafica (`_prova16`, ~3,4 s sul banco, grafica software), giacca del
  mister (~1,0-1,4 s), maglie (~0,6 s), primi fotogrammi.

## Cosa cambia
1. **src/12** (`_v703`): fuori dal banco la misura «dopo» non si fa più; la traccia riparata si conserva nel telefono
   (localStorage `cpm-t703-…`, chiave = impronta della traccia originale + maglie del corpo, in ordine) e dalla partita dopo
   si rilegge **identica bit per bit**; i tentativi a vuoto sullo stesso corpo si saltano dopo il primo.
2. **src/15** (`_avvia703`, `curiosita703`): i tre tasti d'avvio (Ingresso in campo, Salta l'ingresso, Salta formazioni e
   ingresso) prima **disegnano un'attesa** («Si entra in campo» / «Si comincia», «Lo sapevi?» + una riga) e solo dopo montano
   la scena. L'attesa si toglie quando la scena è compilata (o su errore del 3D, o dopo 45 s). Le righe sono **vere, prese dal
   salvataggio** (presenze/gol/assist della stagione, carriera, media gol, ultima sfida e gol contro quell'avversario, voto
   medio delle ultime partite, record in una partita, classifica, forma, casa/trasferta) più tre consigli di gioco; ogni partita
   ne mostra una diversa (contatore `cpm-curio703`), e quando la pagina è libera cambia ogni ~3,5 s.

## Misure prima/dopo (banco, tempi letti dentro la pagina)
| | clic → attesa disegnata | clic → scena pronta |
|---|---|---|
| prima (rosso `__CPM_NO_G703`), 2 caricamenti | mai (schermata ferma) | 17,1 s · 17,0 s |
| dopo, primo caricamento | 75 ms (sonda) · 22 ms (guardiano) | 12,1 s · 13,5 s |
| dopo, partita successiva (tracce rilette) | 84 ms · 19 ms | 12,5 s · 11,5 s |

Profilo dopo: le riparazioni «a terra» passano da 5,0-5,5 s a **0,3 s**. Il tempo che resta è quasi tutto scheda grafica.
⚠️ **Sul telefono non posso confermarlo**: il banco disegna in software, quindi la compilazione pesa molto di più che su un
telefono; la parte tolta invece è calcolo puro (processore), che pesa anche sul telefono. Le differenze fra caricamenti
(12,1 contro 12,5) sono rumore del banco: lì la memoria delle tracce non si vede, il guadagno grosso è la misura «dopo» tolta.

## Cosa NON cambia
- Le tracce riparate sono le stesse (il guardiano lo verifica bit per bit contro un calcolo da capo).
- Sul banco (`?cpmtest=1`) tutto resta com'era: la misura «dopo» si fa ancora, niente memoria e niente attesa (i guardiani
  366/381 e il gate misurano come prima), salvo `__CPM_COMEVERO703` (percorso vero) o `__CPM_ATT703` (solo l'attesa).
- Il tasto Invio da tastiera (PC) sulle formazioni passa ancora direttamente: non ha l'attesa.
- Le attese già esistenti («Si accendono i riflettori», «Verso il fischio d'inizio», avviso «3D non caricabile») restano.

## Guardiano
`npm run avvio-703` (riga della MAPPA `src/15-`): verde = attesa disegnata entro 400 ms con una riga, tolta a scena pronta;
tracce scritte senza misura «dopo»; rilette alla seconda partita e identiche a quelle calcolate da capo; tentativi a vuoto
saltati. Rosso `__CPM_NO_G703` = comportamento di prima (nessuna attesa, nessuna memoria): esce rosso. Esito: **VERDE**
(verde 22/19 ms, rosso «attesa mai disegnata»).

## Controlli
`node ci-runner.mjs giro avvio-703 volano-366 scivolate-381` (guardiano + i due guardiani delle clip toccate + 17 sentinelle)
sul build 7.999.265 + giro 703: **20/20 verdi** — avvio-703 69 s · volano-366 247 s · scivolate-381 741 s · mappa-unica ·
test:logic · save-compat · replay · migrazione-194 · design-system · tema-unico · griglia-mobile · render-3d-023 · tunnel-285 ·
home-298 · web-237 · career-critical · battito-264 · partita-vera · gk-dive-sync · schermate-97. Nessun rosso, nessuna ripetizione.
Non girato qui: il gate validate-situations completo e la mappa intera (li gira il treno). STABILITA.json e le foto
rigenerate di docs/collaudo-grafico riportate come su main (i giri non scrivono docs/governo).

Foto: `docs/sviluppo/giro703/attesa703.png` (412×915; per fotografarla l'attesa è stata copiata sopra la scena già pronta,
che si intravede dietro: nel gioco dietro c'è la schermata delle formazioni).

## Cosa resta aperto
- Voce nuova: la compilazione della scena 3D (~3 s sul banco) e la giacca del mister (~1 s) si potrebbero preparare mentre
  guardi le formazioni invece che dopo il clic; è un lavoro più grande (oggi la scena nasce solo al clic).
- Voce nuova: il tasto Invio sulle formazioni (PC) non mostra ancora l'attesa.
- Da collaudare sul tuo telefono: quanto dura ora l'attesa e se le righe «Lo sapevi?» ti piacciono.
