/* ========================================================================
 * KORWARD ELITE — frammento n° 07  (dei 21, numerati da 00 a 20)
 * src/07-versione-save-interviste.jsx
 *
 * VERSIONE · SALVATAGGIO · EUROPEI · INTERVISTE
 *
 * GAME_VERSION e il diario di versione, SAVE_VERSION e la migrazione dei salvataggi,
 * l’ordine/etichette dei turni europei, EVENT_SCOPE, DONATION_URL, APP_ENV e la
 * tabella INTERVIEW_QS con i toni di risposta.
 *
 * ----------------------------------------------------------------------
 * RIGHE DELL'ORIGINALE: 4858-6380   ·   1523 righe di 41427
 * La prima riga dopo questa intestazione è la riga 4858 di CARRIER-MANAGER-AV.html.
 * CONVERSIONE: riga N di questo file  =  riga N + 4834 del file generato.
 *
 * NON si modifica CARRIER-MANAGER-AV.html: è GENERATO. Si modifica QUESTO file,
 * poi si esegue `node tools/build-src.mjs`. La prova che nulla è cambiato per
 * sbaglio è `node tools/check-src.mjs`: il ricomposto deve essere identico byte
 * per byte. La riga qui sotto chiude l'intestazione — la build taglia tutto fino
 * a essa compresa, ed è per questo che il risultato torna identico.
 * ========================================================================
 */
/* CMAV-SRC-HEADER-END */
/* [7.999.53 collaudo PO «nel diario c'e' solo l'ultima stagione»] Il diario teneva le ULTIME 80 voci: con decine di voci a stagione
   (strisce, serie in gol, verifiche) dopo pochi mesi le stagioni vecchie sparivano. Ora il tetto e' 400 e, quando lo si supera,
   si sfoltiscono PRIMA le voci minori delle stagioni vecchie (oltre la precedente); trofei, premi, record, esordi e addii restano. */
const DIARY_CAP=400;
/* [7.999.54 censimento riquadri] i ricordi della carriera (worldMemory) erano tagliati a 40: le prime stagioni sparivano. */
const WORLD_MEM_CAP=200;
const _DIARY_MINORI=new Set(["milestone","story","vita","cup","euro_group","euro","euro_mondiale","mvp_mese","int","pledge","persgoal","national","league"]);
function capDiary(a){try{if(!Array.isArray(a)||a.length<=DIARY_CAP)return a;
  const cur=a.reduce((m,e)=>Math.max(m,(e&&e.season)|0),0);
  let r=a.filter(e=>!e||((e.season|0)>=cur-1)||!_DIARY_MINORI.has(e.type));
  return r.length>DIARY_CAP?r.slice(-DIARY_CAP):r;}catch(_e){return Array.isArray(a)?a.slice(-DIARY_CAP):a;}}
const GAME_VERSION="7.999.303";/* [7.999.303] «I tuoi seguaci sui social» (giri 853+859, PO-956): contatore, post Umile/Carico/Polemico dopo le partite importanti, sponsor che guardano i seguaci; i due giri erano stati tolti dalla 281 con seguaci-853 rosso sul clic Polemico/Umile, ora verdi sulla base 301 (verde + rosso __CPM_NO_G853/__CPM_NO_G859). [7.999.301] tuta del mister: chiuse le due fessure sotto la vita ai lati del cavallo (Antonio 14/12 «Vedo ancora un buco sotto la vita»): fascia dei pantaloni fino a 0,78 e cavallo largo 0,09; tuta-876 braccio rosso __CPM_NO_G876B. *//* [7.999.300] conferenza stampa: niente domande di classifica a ultima giornata o titolo vinto (guardiano classifica-chiusa, rosso __CPM_NO_GCLC) */
/* [7.999.299] mister in tuta: fascia dei fianchi e cavallo nel colore dei pantaloni (era quasi nera, «si vedono le mutande», foto di Antonio 14/12) e mister fermo mentre parla a bordo campo e in ufficio (posa d'attesa 0,6 -> 0,02: mani 22 -> 0,2 cm in 3 s); guardiano tuta-876, rossi __CPM_NO_G876V/__CPM_NO_G876F. *//* [7.999.298] lista del CT: a inizio stagione, senza gare giocate, la riga dice «gol: stagione al via» invece di «0 gol» su tutti (foto di Antonio 10/12); ct-595 caso C, rosso __CPM_NO_G945. */ /* [7.999.297] serata di presentazione: nella prima battuta lo stemma del club (72 px) e il nome dello stadio (32 px, era 19) in grande, cosi' si riconosce lo stadio del club. Solo grafica. Rosso __CPM_NO_G_STAD. */
/* [7.999.298] lista del CT: a inizio stagione, senza gare giocate, la riga dice «gol: stagione al via» invece di «0 gol» su tutti (foto di Antonio 10/12); ct-595 caso C, rosso __CPM_NO_G945. */ /* [7.999.297] serata di presentazione: nella prima battuta lo stemma del club (72 px) e il nome dello stadio (32 px, era 19) in grande, cosi' si riconosce lo stadio del club. Solo grafica. Rosso __CPM_NO_G_STAD. */
/* [7.999.296] albo delle coppe europee: i vincitori derivati non fanno piu' strisce della stessa nazione (indice mescolato con _mix32; prima UEL stagioni 2-7 tutte francesi). Misura: serie max 5/7/6 -> 3/3/3 su 40 stagioni. Guardiano npm run albo-mix, rosso __CPM_NO_G_ALBOMIX. *//* [7.999.295] il filetto sotto GOOOOL!/ASSIST! prende il colore della squadra per cui gioca l'eroe (in Nazionale quello della nazionale, prima sempre quello del club, rosso nella foto di Antonio); sui colori molto scuri un bordo chiaro sottile. Solo grafica. *//* [7.999.294] «Vai al prossimo momento» da infortunato: con una gara della Nazionale da giocare il tasto era spento («prima la Nazionale») e l'eroe fuori gioco restava fermo; ora la corsa simula la gara (come il Simula della Home) e prosegue. Rosso __CPM_NO_GINFNAZ. */ /* [7.999.292] maglie dei giocatori a 256 invece di 512 (scelta di Antonio 13/12): tele alla 3a partita a regime 45,7 -> 35,3 Mpx, heap invariato; memoria-938/maglie-numero/strisce-corpo verdi su GitHub. Rosso __CPM_NO_KIT292. *//* [7.999.291] il «Simula» della Home con una gara della Nazionale da giocare la simula (era spento con «prima la Nazionale»): parola di Antonio 13/12 «Il pulsante simula e' bloccato». Guardiano simula-home-940, rosso __CPM_NO_GSIMHOME. */ /* [7.999.290] giro 939: il campo 2D si ridisegna a ~30 al secondo invece che a ogni fotogramma (CPU del disegno -43% sul banco: 10,8 -> 6,2 ms/s); stesso aspetto e stessa velocita' (dt accumulato). Guardiano campo2d-939, rosso __CPM_NO_G939. Non girati: memoria-938, gate, catena. *//* [7.999.289] «Simula» anche nelle gare della Nazionale (convocazione + pre-partita), come il club: parola di Antonio 13/12 («devono essere simulabili come le altre») che supera PO-916/giro 707. Guardiani avvio-707 e nazionale-ko-793, rosso __CPM_NO_GSIMNAZ. */ /* [7.999.288] spogliatoio e festa dopo la partita: il punteggio e' gia' dal lato dell'eroe (homeScore=miei gol), isHome non lo scambia piu': 5-1 in trasferta non apre piu' «SPOGLIATOIO · SCONFITTA 1-5»; guardiano punteggio-940, rosso __CPM_NO_G940. */
/* [7.999.287] esiti azione su una riga a 412 px: titoli degli assist non finalizzati accorciati («Assist perfetto · parato»), nome della giocata accodato solo se sta in una riga, assist non finalizzato in ARANCIONE (ok parziale). Guardiano assist-298. [7.999.286] teste 3D piu' rapide a volti identici bit per bit (celle dei ricci ricordate, sfocature per righe, margine della trama senza liste per texel e a fette piu' corte): cottura -11 %, lettura -5 % sul banco; rosso __CPM_NO_G937, sonda teste-rapide-misura.mjs (impronte), memoria-275 verde */ /* [7.999.285] /* [7.999.285] mister in tuta del club in tutte le scene (panchina, premiazione, spogliatoio, ufficio: decisione PO 09/12), mani nude fino al polso (zona della pelle dalle ossa della mano), niente mappe del busto a 1024 in partita (2a partita 319 -> 287 MB); guardiano mister-tuta, rossi __CPM_NO_GTUTA/__CPM_NO_GMANI. [7.999.284] giri 935 (PO-1132: file 3D dei corpi liberati dopo il caricamento, rumore delle teste preparato piu' in fretta) e 936 (PO-1133: tornando dal background nella stessa scheda il gioco resta sulla schermata e allo scorrimento di prima). [7.999.283] giro 934 (PO-1131): la cache delle maglie si svuota a fine partita e le figurine cotte non tengono piu' la foto letta; heap alla 3a partita 430 -> 365 MB, memoria-275 verde; cache teste resta a 48 (PO 12/12) · [7.999.282] giro 933 (PO-1130): la scena 3D della partita finita si libera (ascoltatori del contesto grafico tolti allo smontaggio), memoria-275 verde e rosso · [7.999.281] giri 837, 854-932 senza 853, 859 e 881 (spogliatoio, ufficio del mister, notte di mercato, saghe, gavettone, Primavera e prima squadra, calendario, punizioni) · [7.999.280] Partita: compagno in fila, reazioni ai beni, parate con folla, saluti e bandiere, corpo e allungo al contatto, inciampo al tocco, gol vissuta. Carriera: festa della convocazione, prestigio nei KO del Mondiale, la tua estate, figlio d'arte col padre in tribuna, popolarità misurata, forma del prossimo avversario. Controlli: censimenti, lettori morti, runner, stacco-807, bordo-752 (giri 824-860). */ /* [7.999.279] Carriera: un verdetto già scritto non è più «partita chiave» (819); Trofeo d'Oro coi trofei veri dei rivali e gol che pesano di più (821); l'ex compagno che telefona era davvero nel tuo spogliatoio (822); accademia dell'Ufficio a tre livelli (816); scheda Giovane dell'anno leggibile (820). Partita: deviazione decisa dal motore e visibile in campo (796, 804); stacchi che non si perdono e non si accorciano (807, 811); lati di piazzati e costruzione e punto del compagno seminati (802, 805, 810); 25 lettori sulle posizioni del motore (813); falli di squadra nel tabellino (818); mani e gomiti all'alzata del trofeo sul pullman (823). Controlli: 790, 803, 806, 808, 809, 812, 814, 815, 817. */ /* [7.999.278] La camera aspetta il nero vero dello stacco (792, 797: PO-1021, PO-1040); la scena del 29' parte dal pallone del motore (784, PO-1000); bersaglio del passaggio, punto del compagno e lato dei tiri seminati (795, 798, 801: PO-1037, 1042, 1043); controlli: Nazionale KO dal vivo (793), apriPartita780 in otto controlli (794), quick-gate sul rigore (799), pad-743 e tocco-213 (785), memoria del runner (800). */ /* [7.999.277] Nome corto in striscia senza lettere sovrapposte a 375 px (783, PO-1016); controlli: censimento dei salti con la patch 711 (765), agent-lifecycle riparato (774), calendario-nazionale caso A alla W.39 (786), D4 rosso di assist-nome-98 (787), audio-161 controllo 7 (788), tratto 3 di passaggio-476 (789), gesture-window passaggio corto (791). */ /* [7.999.276] giri 775-782: le punizioni si guadagnano come i rigori, nella Rosa «PU» e riquadro «Tiratori» (782, richiesta PO 08/12); impulsi di pioggia solo con pioggia vera e compagno che rientra dall'infortunio vero, annunciato dal vice-capitano (775, decisione PO 08/12); controlli: tuffo-719 rosso (779), piede-598 verde607 (781). */ /* [7.999.275] giri 768-780: il procuratore legge la scadenza vera del contratto (772) e le sue spinte usano «ultima stagione», un biennale appena firmato non e' piu' un motivo (773); controlli: Nazionale giocata in estate (768), tocco-670 rosso (771), teste-470 senza scipy (776), filtro del treno su lavoro/ (777), pass-forward (778), memoria delle pagine del banco (780). */ /* [7.999.274] giri 757-770: gli impulsi hanno una logica: il gioco ricorda per 12 settimane le tue scelte, il procuratore forza solo con un motivo, sosta e compleanno nelle settimane giuste (769, richiesta PO 08/12); sul fallo niente piu' scivolata tackle-3 sopra le gambe (763, decisione PO 07/12); deviazione-628 corretta (757); acquisti in Ufficio a 3 livelli piu' 5 beni nuovi, prezzi fissi a scalini, ultimo acquisto verso i 31-32 anni (759, decisioni PO 08/12); la scena si riposiziona solo a nero pieno (758); controlli: double-tap di career-critical stabile (762), passi per minuto indipendenti dall'ordine dei battiti (764), bracci rossi di npd-699 e angolo-653 (766, 767), fixture-727 nella MAPPA (770). */ /* [7.999.273] giri 731-760: sorteggi seminati di giornalista, indiscrezione e fatica (745); npd letto dalle posizioni del motore e di nuovo nel confronto dei guardiani (756); controlli: seconda corsa coi guardiani rimandati del trenino (731, decisione PO 08/12 07:44), portiere-525 nei tempi sul banco (754), calendario-nazionale riparato (760). */ /* [7.999.272] giri 746-755: sul rigore fuori il pallone non fa piu' la finta respinta (746); bordo del momentum non ridisegnato a ogni fotogramma (752, lentezza su PC); controlli: tiri-367 sotto carico (750), respiro-534 col minimo (755), trenino-317 senza ultimo rilascio e sui cloni corti (751, 753), consegne del varco 478 (748), sonde dei testi dei tasti (747). */ /* [7.999.271] sul tiro murato del compagno il portiere non finisce un tuffo partito prima (735); sul fuori niente tuffo e sul palo il tuffo verso il palo colpito (740); il pallone arriva davvero sul palo (741); via il codice del vecchio replay 3D, nessun replay per i giocatori (739, decisione PO 08/12); controlli più stabili: piede-598 (736), clic del provino (737), rigore fuori senza 393 (738), pad di tocco-213 (743), cella dei rilievi del treno (744) */ /* 7.999.270 */ /* [7.999.270] portiere piazzato sull'incornata da cross e controllo replay riparato sotto carico (715); risposta immediata al tocco su formazioni e «Ingresso in campo» (720); tiri del compagno fuori, sul palo o murati visibili in 3D (726); Coppa Nazionale fuori dalle soste, turno infrasettimanale (728); sonda del passaggio in avanti riparata (732); festa del big match giocata (733); scivolate-381 più corto (734) */ /* 7.999.269 */ /* [7.999.269] tornei della Nazionale in estate dopo il campionato, qualificazioni nelle soste, coppa saltata simulata (723); trofei vinti in prestito nel palmarès ma non al club (721); niente «campioni in carica» dopo un trofeo della sola Nazionale (724); posto europeo del club nuovo dopo un trasferimento d'estate e di gennaio (722, 725); tuffo dal lato giusto (719); salvataggio di prova ripulito (727); figurine rigenerabili senza scipy (729); trenino e secondo push (730) */ /* [7.999.268] parate più evidenti sugli assist (710), niente salti del pallone a fine arco (711), il tasto sulle formazioni risponde mentre si prepara la partita (714), la ripresa aspetta la scena successiva (716), Europa legata al club madre dopo il prestito (717), recupero della gara di coppa saltata (718) */ /* [7.999.267] l'eroe corre senza braccia alzate (704), il portiere si tuffa in tempo (702), parata del titolo con eroe e coppa sul tetto e tifosi veri (705), ritiro senza tifosi pupazzi né saltelli (701), attesa all'avvio più corta con le curiosità (703), Mondiale ogni 4 anni ed Europeo sfalsato, Coppa delle Nazioni negli anni dispari (706), Mondiale a 32 nazioni con 22 avversarie nuove (713), partita della Nazionale in 3 tocchi e senza «Simula» (707), matrimonio d'estate prima della prima di campionato (708), chi chiama l'eroe è qualcuno che conosci (709), la sorgente dell'arco vicino al pallone (700), controlli e sonde riparati (674, 675, 676, 677, 686, 698, 699, 712) */ /* 7.999.266 */ /* [7.999.266] l'eroe non scivola più a mezz'aria con le clip di scivolata (682), festa-537 gioca il big match dal salvataggio (684), banco con le posizioni ferme dopo la prima scena (683), tiri-367 stabile sotto carico (680), pulsante-477 col braccio verde riparato (687), pizzetti chiari più marcati (685), il portiere non si sposta più col tempo di lettura e «Rivedi» riparte dal centro porta (688), sonde senza attese fisse (689), quattro controlli giudicabili sulla macchina lenta (690), salti del pallone attribuiti (691), sonde di allargati-423/ingresso-294/ritiro riparate (692, 694, 693), via il ripiego 338 (695), nomi degli scrittori del pallone nel taccuino (696), base del trenino (697) */ /* 7.999.265 */ /* [7.999.265] controlli giudicati da GitHub al push (671), sonde in tempo di scena per angolo/fallo/deviazione/scatto (672), il procuratore riparte dal valore del giorno della firma (673), scivolata tackle-3 col tocco giusto (670), voci della partita in colonna (678), esiti «success» nelle sonde (679), teste chiare (681) */ /* 7.999.264 */ /* [7.999.264] l'eroe resta a terra dopo il fallo (664), su gi30 il difensore chiude (665), vincitore della coppa nel riquadro europeo (666), tiro che non passa dentro l'eroe addosso al tiratore (668), pizzetto fino al mento (667), piede-598 in tempo di scena (663), gara europea 23 verificata (669) */ /* 7.999.263 *//* [7.999.263] corpi separati nel fallo da dietro e nel velo (657), incongruenze della carriera (659), Vai al prossimo momento si ferma solo sulle cose importanti (660), Coppa Nazionale e posto in Coppa Europa (662) */ /* 7.999.262 *//* [7.999.262] interventi dell'eroe mai da tergo (650), angolo anche dopo Continua (653), l'eroe che cade si ferma (654), fine esultanza in dissolvenza e compagno mai davanti (656), pulsantini della barra centrati (658), posti europei a fine stagione per lega (661), scatto-638 riallineato (655) */ /* 7.999.261 *//* [7.999.261] deviazione in angolo (642), calendario coppe (647), recupero (645), allargati media (648), falli 631 e 652, inquadratura esultanza (651), predestinato (649) */ /* 7.999.260 *//* [7.999.260] giro 643 (PO-822): pelle-606 dentro pelle-240 · giro 640 (PO-807): dopo l'intercetto il pallone resta al difensore (piede-598 verde640/rosso640) · giro 646 (PO-811): obiettivo personale a ritmo solo col nuovo club (obiettivo-646) · giro 644 (PO-828): sul gol subito il tiro non passa dentro l'eroe (tiro-eroe-644) · giro 638 (PO-808): niente scatto indietro nella seconda scivolata (scatto-638) · pulizia del backlog */ /* 7.999.259 *//* [7.999.259] giro 628 (PO-777): la scivolata arriva sul tiro e puo' deviarlo (deviazione-628) · giro 629 (PO-791): sul gol subito l'eroe si allunga verso il pallone e lo manca (allungo-629) · giro 641 (PO-515): difficolta-156 ritarato su PO-360, gioco invariato · giro 639 (PO-823): numeri di maglia personalizzati per ogni rosa (maglie-639) · giro 632 (PO-785): ball-jump-census vede tutte e 26 le scene */ /* 7.999.258 *//* [7.999.258] giro 635 (PO-810): a mercato chiuso l'offerta scade (mercato-635) · giro 636 (PO-804): il fischio dopo l'ultimo highlight aspetta il debito delle scene (tempo-138 verde) · giro 630 (PO-782): pelle-240 confronta le teste cotte col ritratto · giro 637 (PO-820): esultanze lunghe e corali nei gol decisivi (esultanze-637) · giro 633 (PO-806): il riquadro dell'offerta e la firma dicono la classifica vera della lega (offerta-633) */ /* 7.999.257 *//* [7.999.257] Rilascio a mano (PO 04/12 «rilasci senza sosta»): con una scheda di scelta a schermo le righe di cronaca rifiutate aspettano la chiusura invece di perdersi (giro 618, PO-784, guardiano righe-cronaca-618); lo staff ha la sua statura, il mister non prende piu' quella da giocatore (giro 622, PO-796, guardiano mister-622). Solo controlli: cinque strumenti del treno riparati e i 25 rossi di stanotte spiegati (giro 612, PO-787). Sulle barbe piene la basetta e' meno scura, scarto da 24,6 a 17,6 punti (giro 620, PO-773, guardiano basetta-620); caschetti e capelli lunghi coprono l'orecchio e i volti femminili non sembrano maschili (giro 624, PO-776, guardiano teste-624).  · giro 625 (PO-800): 7 guardiani su 9 riallineati alle partite nuove col vivaio di nomi · giro 627 (PO-783): guance senza chiazze scure al tramonto (guance-627) · giro 623 (PO-798): tacco e rabona anche in partita normale per chi ha dribbling 78+ (gesti-motore-068) · giro 626 (PO-789): sul pallonetto l'intercetto si chiude sul piede del difensore (piede-598, rosso626) · giro 634 (bug ovunque): miglior livello, capolista, gradino delle ultime 5 e importi corretti (bug-ovunque) *//* [7.999.236] rilascio manuale (PO 04/12 «rilasci senza sosta»): nella rassegna di fine partita «Assist serviti a» e «Gol su assist di» stanno affiancate quando ci sono entrambe, la scheda 2 torna nel tetto (1,35 → 1,27 schermi a 375x667); finale-202 non e' piu' cieco (giro 536 = porto del giro 386, PO-516; rosso __CPM_NO_G386). *//* [7.999.235] rilascio manuale (PO 04/12 «rilasci senza sosta»): la zona Europa ha una regola sola (colori della classifica, ambizione e qualificazione vera: primi 2 nelle leghe senza serie B), dove la zona non esiste conta la distanza dall'obiettivo del club (decisione PO 04/12) e il confronto progetto/posizione parte dall'8a giornata (giro 530, PO-726 + PO-741; guardiano europa-530, rosso __CPM_NO_G530). *//* [7.999.234] rilascio manuale (PO 04/12 «rilasci senza sosta»): negli acquisti e investimenti i tasti COMPRA/FONDA sono spenti quando sul conto mancano i soldi (giro 528, PO-721; guardiano acquisti-528); la finestra del confronto col procuratore sta in una schermata del telefono e le figurine hanno un contorno che stacca (giro 531, PO-728; guardiano confronto-531); la cronaca in partita col testo grande non perde la fine della frase (giro 533, PO-732; guardiano cronaca-testo-533). *//* [7.999.233] rilascio manuale (PO 04/12 «rilasci senza sosta»): all'ingresso dal tunnel niente piu' parete nera dietro la bocca negli stadi senza copertura, il pannello LED col nome dello stadio non si disegna piu' sul lato del tunnel (giro 529, PO-722 b; guardiano tunnel-529, rosso __CPM_NO_G529). *//* [7.999.232] rilascio manuale (PO 04/12 «rilasci senza sosta»): la banda del trofeo non ripete piu' il titolo («CAMPIONI! · CAMPIONI!»), la promozione dice «PROMOSSI!» e una finale vinta ai rigori prende nome e tipo del trofeo in palio (giro 527, PO-704; guardiano titoli-527, rosso __CPM_NO_G527). *//* [7.999.231] rilascio manuale (PO 03/12 23:13): nelle scene il portiere avversario non si tuffa piu' prima del tiro, la parata la suona solo il canale di reazione (giro 525, PO-676; guardiano portiere-525, rosso __CPM_NO_G525); fascia bianca fra capelli e fronte misurata sulle teste nuove, non riprodotta (giro 526, PO-678, solo banco; guardiano capelli-526). *//* [7.999.230] rilascio manuale (PO 03/12 «unisci e rilascia i giri finiti»): il compagno che incorna il cross sale con la clip di testa, non con quella di corsa (giro 523 = porto della parte PO-664 del 380; guardiano testa-380); maxischermo delle curve misurato su tutte le 14 tipologie di stadio, difetto PO-593 non riprodotto (giro 521, solo banco; guardiano tabellone-521). *//* [7.999.229] rilascio manuale (PO 03/12 «non fermiamoci mai»): con «Simula» la presentazione al club nuovo apre la sala stampa prima di simulare (giro 522, PO-659; guardiano presentazione-522); il fallo cercato dall'eroe dà rigore in area e punizione fuori, per noi (giro 524 = porto del 389, PO-671; guardiano fallo-389). *//* [7.999.228] rilascio manuale su decisione del PO (03/12): difesa sui volti neri (giro 520: chiome con attributi propri, autodifesa su trame e tele perse, testimone TESTE520 nella nota del taccuino, interruttori da indirizzo ?no508= ?teste=0 ?no520=1; guardiano volti-difesa-520) + custode della notte che fissa la notte all'avvio (giro 519; guardiano notte-519). *//* [7.999.227] rilascio manuale su decisione del PO (03/12 «Rilascio a mano + giro sul custode», «514+516+517+518»): treno più veloce (giro 514: 18 macchine, parti da 35 min, completo 206→158 min); presentatori del galà di nuovo interi (giro 516: sviluppoColore178 sui GLB interfogliati del giro 403); testi delle card chiare leggibili (giro 517, contrasto ≥4,5:1); ritiro con una scena 3D diversa per pagina, cartelloni, spettatori, gazebo e niente scorrimento (giro 518); guardiano volti-neri-515. *//* [7.999.226] rilascio manuale su decisione del PO (02/12 «Rilascia subito»): vagone lavoro/209 — serata di presentazione (PO-715), torri e folla 3D (PO-716), tasti in partita (PO-717), giri 495-501/503/505; riparazioni del giro 508 (memoria delle teste, clone lento, registro GLB) unite alle teste 224/225 (giro 511); giro 513: l'eroe nel tiro caricato avanza dove guarda il corpo (niente piede che pattina). Trenino 46928740000: 399/448 verdi, rossi residui dichiarati dal PO. *//* [7.999.225] rilascio manuale su decisione del PO (01/12 «più deciso, poi rilascio»): prepartita (PO-724) — tasto «Gioca solo i momenti salienti» quasi pieno nel colore del club con bordo a riflesso, fulmine grande e lampo ogni 4,8 s (spento con riduci animazioni), testo chiaro/scuro scelto per contrasto ≥4,5:1 (giro 510); schermata compattata, «Torna alla home» nello schermo su 412x838/375x762/360x780 (giro 509). Guardiano prepartita-509, rossi __CPM_NO_G509/__CPM_NO_G510. *//* [7.999.224] rilascio manuale su decisione del PO (01/12 «rilascia così i volti»): teste pronte prima del fischio (giro 502: pre-cottura nel prepartita, memoria su disco, capelli lisci) + nasi meno sporgenti, attaccatura dei capelli come la figurina, ciuffo senza punte (giro 507). Guardiani volti-507, teste-502. *//* [7.999.223] rilascio manuale su decisione del PO (30/11 «Rilascio a mano senza treno»): teste nuove dei giocatori ACCESE di default (giri 488→491→493→496: volti dalla figurina, forma del volto, capelli corti, chiazze, cottura a fette senza blocchi; ritirata __CPM_NO_TESTE496 o localStorage cpm-teste496=0). */
/* [giro 63 PO-072 DT-01] Le note di versione 7.4xx-7.999.x che stavano qui (433 righe di soli commenti, 799 KB) sono in docs/archivio/note-versione-src07.md. */
const SAVE_VERSION=9;// v9 [7.6.0 FASE 2]: clubEvo (evoluzione pluriennale del club: fanbase/stadiumTier/budget/seasonsTop-Low) — migration retro-compatibile. v8 [5.81.0 BIL-3b]: bankBalance (stipendio accumulato, €) + perkTrainer/perkNutrition (staff personale) — migration retro-compatibile. v7: player.foot
/* [giro 545 PO-573, porto del giro 399] SALVATAGGIO DI UNA VERSIONE PIU' NUOVA. Prima veniva aperto e ritimbrato
   alla versione di questo gioco (migrazione, src/17) e l'autosalvataggio lo riscriveva: i campi che questa versione
   non conosce si perdevano. Ora si RIFIUTA (src/19: Continua, auto-ripresa, importazione, backup) e su disco non si
   tocca niente: chi torna alla versione nuova lo ritrova. La versione e' la piu' alta fra busta e giocatore.
   Rosso __CPM_NO_G399 = comportamento di prima. Guardiano npm run save-compat (caso 6, verde + rosso). */
const versioneSalvataggio399=d=>Math.max(+(d&&d.saveVersion)||0,+(d&&d.player&&d.player.saveVersion)||0);
const troppoNuovo399=d=>!(typeof window!=='undefined'&&window.__CPM_NO_G399)&&versioneSalvataggio399(d)>SAVE_VERSION;
// 5.67.0 — TABELLONE realistico del torneo per NAZIONALI (Europeo/Mondiale): dopo il girone la fase a
//   eliminazione segue Ottavi → Quarti → Semifinale → Finale (prima saltava dritta alla semifinale).
//   Ordine + etichette condivisi tra il gestore d'esito e la UI così round/label restano coerenti.
const EM_KO_ORDER=["r16","quarti","semi","final"];
const EM_KO_LABEL={r16:"Ottavi",quarti:"Quarti",semi:"Semifinale",final:"Finale"};
// 5.71.0 — COERENZA DATASET: mappa canonica evento(diary/worldMemory type)→CONTESTO. Sorgente unica di verità.
//   Ogni schermata SPECIFICA di un contesto (Nazionale, ecc.) filtra per scope invece di elencare i type a mano
//   → niente contaminazione (es. la Coppa Nazionale, evento di CLUB, non compare più tra i momenti in Nazionale)
//   e default sicuro: un nuovo type non mappato NON finisce mai in una schermata di contesto sbagliato.
//   Le viste "carriera intera" (diario completo, hall of fame) restano volutamente senza filtro.
const EVENT_SCOPE={
  // CLUB / LEGA / COPPA NAZIONALE / derby — dominio del CLUB (mai nella schermata Nazionale)
  first_goal:"club", hattrick:"club", milestone:"club", mvp_mese:"club", cup_trophy:"club",
  record_club:"club", derby_win:"club", ex_club:"club",
  league_top_scorer:"league", league_mvp:"league", team_of_year:"league", record:"league",
  pallone_oro:"award", scarpa_oro:"award",
  // NAZIONALE / INTERNAZIONALE — SOLO questi nella schermata Nazionale
  first_national:"national", first_national_goal:"national", national_debut:"national", national_goal:"national",
  euro_mondiale:"international", euro_mondiale_trophy:"international", nations_cup:"international",
  career_moment:"generic",
};
const _NATIONAL_SCOPES=new Set(["national","international"]);
function isNationalEvent(type){return _NATIONAL_SCOPES.has(EVENT_SCOPE[type]);}// true solo per eventi di NAZIONALE/torneo internazionale
// Roadmap Play Store 1.6b — DONAZIONE ESTERNA PURA: link a un provider esterno (Ko-fi/PayPal/Buy Me a Coffee),
//   aperto nel browser di sistema. NESSUNA ricompensa in-app → resta fuori da Google Play Billing (regola Play) e
//   il Data Safety resta "nessun dato". Imposta l'URL del tuo provider; se VUOTO il bottone NON appare (ship-safe).
const DONATION_URL="https://paypal.me/elevoraCPM";// link donazione esterna (PayPal); "" per nasconderlo
const PRIVACY_URL="https://antoniovairo-rgb.github.io/Carrier-manager-/privacy.html";/* [giro 118 PO-322] informativa privacy: Google la chiede raggiungibile anche DENTRO l'app (Opzioni). Si apre fuori dall'app, come la donazione. Rosso __CPM_NO_G118P */
const openPrivacy=()=>{try{window.open(PRIVACY_URL,"_blank","noopener,noreferrer");}catch(e){}};
/* [giro 134 PO-334 «Dentro l'app»] il testo dell'informativa per il pannello in Opzioni (Privacy134, src/19): NON si scrive a mano, si genera da privacy.html (fonte unica) con tools/privacy-testo.mjs; check-src.mjs blocca se diverge. La mail e' il segnaposto ["m"], ricomposto da _feedbackTo(). Rosso __CPM_NO_G134P: si torna al link fuori dall'app. */
/*PRIVACY134-INIZIO: generato da tools/privacy-testo.mjs da privacy.html — NON modificare a mano*/const PRIVACY134=[["h1","Informativa sulla privacy"],["data","Ultimo aggiornamento: 9 novembre 2026"],["tldr",["Versione breve: l'app non raccoglie, non invia e non condivide alcun dato personale. Tutto resta sul tuo dispositivo."]],["p",["Korward Elite (\"l'app\", \"il gioco\") è un simulatore di carriera calcistica gratuito. Questa informativa spiega quali dati l'app tratta."]],["h2","1. Dati raccolti"],["p",[["b","Nessuno."]," Korward Elite non raccoglie dati personali, non richiede registrazione né account, non usa identificatori pubblicitari e non include SDK di analisi o tracciamento di terze parti."]],["h2","2. Salvataggi di gioco"],["p",["I progressi della tua carriera (giocatore, statistiche, calendario, classifiche, diario) sono salvati ",["b","esclusivamente in locale"]," sul tuo dispositivo (archiviazione del dispositivo / ",["c","localStorage"]," della WebView). Questi dati:"]],["ul",[["non lasciano mai il dispositivo;"],["non sono accessibili a noi né a terzi;"],["possono essere esportati e reimportati da te tramite la funzione \"Esporta salvataggio\" (un file JSON che gestisci tu);"],["vengono rimossi disinstallando l'app o cancellando i dati dell'app dalle impostazioni di sistema."]]],["h2","3. Permessi"],["p",["L'app non richiede permessi sensibili (niente posizione, contatti, fotocamera, microfono, archiviazione esterna). Non usa l'Advertising ID."]],["h2","4. Donazioni (facoltative)"],["p",["Se l'app mostra un pulsante \"Sostieni lo sviluppo\", questo si limita ad ",["b","aprire un link esterno"]," (es. Ko-fi / PayPal / Buy Me a Coffee) nel browser di sistema. L'eventuale donazione avviene interamente sulla piattaforma del provider esterno, secondo la sua privacy policy: ",["b","l'app non gestisce e non riceve alcun dato di pagamento"]," e non concede alcuno sblocco o vantaggio in cambio."]],["h2","5. Funzione AI (disattivata nella versione store)"],["p",["Il codice del gioco include una funzione opzionale di analisi tattica basata su AI. ",["b","Nella versione pubblicata sullo store questa funzione è disattivata"],": non viene effettuata alcuna chiamata di rete verso servizi esterni. (Nella versione web del gioco la funzione è attivabile solo dall'utente inserendo una propria chiave API; in quel caso il testo della richiesta viene inviato al fornitore AI scelto dall'utente. Questo non riguarda l'app dello store.)"]],["h2","6. Minori"],["p",["L'app è adatta a tutte le età, non raccoglie dati e non contiene pubblicità. Non vengono trattati dati di minori perché non viene trattato alcun dato personale."]],["h2","7. Modifiche"],["p",["Eventuali aggiornamenti a questa informativa saranno pubblicati a questo stesso indirizzo, con la data di aggiornamento in alto."]],["h2","8. Contatti"],["p",["Per domande sulla privacy: ",["m"]]],["piede","Korward Elite — tutti i nomi di club, leghe, competizioni e giocatori sono di fantasia."]];/*PRIVACY134-FINE*/
const privacy134On=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G134P);
/* [giro 260 · decisione PO 17/11 B «Toglierlo nell'app store»] il «Sostieni il progetto» NON compare dentro l'app (TWA com.korward.elite) e
   resta sul sito. Criterio unico, quello del giro 120 in src/00-head.html: window.__CPM_APP_TWA, acceso se l'indirizzo porta ?app=twa
   (start_url del manifest TWA e urlAvvio del progetto Android) oppure il referrer comincia con android-app://com.korward.elite; il segno
   resta per la sessione della scheda (sessionStorage «cpm-app-twa»). display-mode standalone NON basta: e' vero anche per la PWA
   installata dal sito, che non passa dallo store. Rosso: window.__CPM_NO_G260 (il pulsante torna anche nell'app). */
/* [giro 370 · decisione PO 26/11 01:30 «Mostralo subito, come PLINTO»] la decisione del 17/11 e' ANNULLATA: il «Sostieni il progetto»
   torna anche dentro l'app (TWA), con la stessa disposizione del sito (filo a sinistra di «Idee e feedback»). Il criterio del giro 120
   (window.__CPM_APP_TWA) resta per le altre differenze sito/app, che non cambiano. __CPM_NO_G260 non ha piu' effetto. Rosso:
   window.__CPM_NO_G370 rinasconde il pulsante nell'app (comportamento del giro 260). */
const donazioneVisibile260=()=>!!DONATION_URL&&!(typeof window!=="undefined"&&window.__CPM_APP_TWA&&window.__CPM_NO_G370);
const openDonation=()=>{try{if(!donazioneVisibile260())return;window.open(DONATION_URL,"_blank","noopener,noreferrer");}catch(e){}};
// #6: indirizzo feedback OFFUSCATO (non in chiaro nel sorgente) — ricomposto a runtime dai char-code → niente scraping banale
const _feedbackTo=()=>String.fromCharCode(107,111,114,119,97,114,100,46,100,101,118,116,101,97,109,64,103,109,97,105,108,46,99,111,109);/* [21/09 · direttiva PO: «la mail delle idee non deve essere inviata piu' alla mia mail, ma a korward.devteam@gmail.com»] La casella personale del PO esce dal gioco. Resta l'offuscamento in codici di carattere: e' li' perche' un indirizzo scritto in chiaro dentro una pagina pubblica viene raccolto dai raccoglitori di spam, e la casella nuova merita la stessa protezione della vecchia. */
const openFeedback=()=>{try{const to=_feedbackTo();const s=encodeURIComponent("💡 Idee & Feedback — Korward Elite");
  const b=encodeURIComponent("Ciao! Ecco la mia idea / il mio feedback per Korward Elite:\n\n\n— (scrivi qui) —\n\nGrazie!");
  window.open("mailto:"+to+"?subject="+s+"&body="+b,"_blank");}catch(e){}};
// Sprint ENV — ambiente rilevato automaticamente dal runtime (non gestito manualmente).
// PRODUCTION = deploy GitHub Pages (*.github.io). Tutto il resto (staging githack, locale, localhost) = TEST.
const APP_ENV=(()=>{try{const h=(location.hostname||"").toLowerCase();if(h.endsWith("github.io"))return"PRODUCTION";return"TEST";}catch(e){return"TEST";}})();
// Sprint 15 — Interview system with consequences (200+ questions)
// [7.8.11 collaudo tester] UNICA sorgente per le etichette del tono di risposta: prima il BOTTONE (Sprint 120)
//   mappava umile→"🎯 Critico" mentre il FEEDBACK post-scelta mappava umile→"🙏 Umile" (stesso tono, due nomi
//   diversi → «scelgo "critico" ma mi scrive "umile"»). Un solo dizionario usato da entrambi i punti di render.
const IV_TONE_LBL={diplomatico:"🤝 Diplomatico",diretto:"🔥 Ambizioso",umile:"🙏 Umile"};
const IV_TONE_TINTA={diplomatico:"#60a5fa",diretto:"#e8b44a",umile:"#4ade80"};/* [PO-302 tappa 2b] i toni sul fondo notte (V2Intervista): blu, oro, verde della palette V2 */
/* [7.994.0 INTERVISTA «scarna» - scelte PO: contesto partita, conseguenze visibili, sala viva, domanda di rilancio]
   IL RILANCIO: il giornalista incalza sulla risposta appena data. Una sola domanda in piu', scelta dal TONO della
   prima risposta (incalza chi e' stato ambizioso, apre chi e' stato umile, stana chi e' stato diplomatico), in modo
   deterministico dal testo della prima domanda: stessa intervista, stesso rilancio. Effetti piu' piccoli della
   prima risposta (e' un seguito, non una seconda intervista). «No comment» esiste e costa: popolarita' -2, il
   giornalista se lo ricorda (fiducia -3), il mister apprezza la riservatezza (+1).
   LA PRIMA PAGINA: dopo la seconda risposta, il titolo di domani della testata del giornalista. Il titolo dipende
   dal tono della PRIMA risposta e dal risultato; gli effetti si mostrano solo ORA, a scelta fatta (direttiva PO
   6.5.4: l'esito non deve condizionare la risposta). */
IV_TONE_LBL.nocomment="🤐 No comment";
const IV_NOCOMMENT24={tone:"nocomment",txt:"Su questo preferisco non rispondere.",ef:{p:-2,t:1}};
const RILANCIO24={
  diretto:[
    {q:"Non hai paura di esporti. Il tuo allenatore apprezza questa franchezza?",a:[
      {tone:"diretto",txt:"Me l'ha chiesto lui: vuole giocatori che ci mettono la faccia.",ef:{m:2,p:2,t:-1}},
      {tone:"diplomatico",txt:"Ne parliamo spesso. Il rapporto è sincero, in tutte e due le direzioni.",ef:{m:1,p:1,t:2}},
      {tone:"umile",txt:"Spero di sì. Se esagero, sarà lui il primo a dirmelo.",ef:{m:1,p:0,t:2}}]},
    {fuori222:1,q:"Detto così sembra una sfida ai prossimi avversari. È un messaggio per loro?",a:[
      {tone:"diretto",txt:"È un messaggio per tutti: noi ci siamo.",ef:{m:2,p:3,t:-1}},
      {tone:"diplomatico",txt:"Nessun messaggio: rispetto per tutti, paura di nessuno.",ef:{m:1,p:1,t:1}},
      {tone:"umile",txt:"No, è un messaggio per me stesso. Devo alzare il livello.",ef:{m:1,p:1,t:1}}]},
    {q:"Se dovessi dare un voto alla tua partita di oggi, quale sarebbe?",a:[
      {tone:"diretto",txt:"Più alto di quello che mi darete voi, come sempre.",ef:{m:2,p:2,t:-1}},
      {tone:"diplomatico",txt:"Il voto lo lascio a voi. Io guardo cosa migliorare.",ef:{m:1,p:1,t:1}},
      {tone:"umile",txt:"Sufficiente, niente di più. Posso fare meglio.",ef:{m:1,p:0,t:2}}]},
    {q:"Parole forti. Se la prossima va male, te ne assumi la responsabilità?",a:[
      {tone:"diretto",txt:"Sì. Chi parla poi risponde in campo, e io ci sono.",ef:{m:2,p:3,t:-1}},
      {tone:"diplomatico",txt:"La responsabilità è del gruppo, e io ne faccio parte.",ef:{m:1,p:1,t:2}},
      {tone:"umile",txt:"Ho detto quello che penso. Ma adesso conta il lavoro, non le parole.",ef:{m:1,p:1,t:1}}]},
    {q:"Qualcuno nello spogliatoio potrebbe leggerla come una frecciata. Lo era?",a:[
      {tone:"diretto",txt:"Era uno stimolo. Chi vuole vincere lo prende così.",ef:{m:1,p:2,t:-2}},
      {tone:"diplomatico",txt:"No, parlavo di me prima che degli altri.",ef:{m:1,p:1,t:1}},
      {tone:"umile",txt:"Se qualcuno l'ha presa male, glielo chiarisco di persona.",ef:{m:1,p:1,t:2}}]}],
  umile:[
    {q:"Parli sempre del gruppo. Ma tu, singolarmente, dove vuoi arrivare?",a:[
      {tone:"diretto",txt:"In alto. Molto in alto. Ma un passo alla volta.",ef:{m:2,p:2,t:0}},
      {tone:"diplomatico",txt:"Dove mi porta il lavoro di ogni giorno.",ef:{m:1,p:1,t:1}},
      {tone:"umile",txt:"Voglio diventare un giocatore su cui i compagni possono contare sempre.",ef:{m:1,p:1,t:2}}]},
    {q:"I tifosi però ti considerano già un leader. Come vivi questa responsabilità?",a:[
      {tone:"diretto",txt:"Bene. Mi piace averla, e mi piace portarla.",ef:{m:2,p:2,t:0}},
      {tone:"diplomatico",txt:"Con serenità: la squadra ha tanti leader.",ef:{m:1,p:1,t:1}},
      {tone:"umile",txt:"Con gratitudine. E con la voglia di non deluderli.",ef:{m:1,p:1,t:1}}]},
    {q:"C'è un compagno che ti sta aiutando più degli altri in questo periodo?",a:[
      {tone:"diretto",txt:"Più di uno, ma i nomi li tengo per lo spogliatoio.",ef:{m:1,p:1,t:1}},
      {tone:"diplomatico",txt:"Tutti, davvero. Il gruppo è la nostra forza.",ef:{m:1,p:1,t:1}},
      {tone:"umile",txt:"I più esperti: ascoltarli mi fa crescere ogni settimana.",ef:{m:1,p:0,t:2}}]},
    {q:"Sei sempre molto misurato. C'è qualcosa che ti fa arrabbiare davvero?",a:[
      {tone:"diretto",txt:"Perdere. Lo odio, e si vede in allenamento.",ef:{m:2,p:2,t:0}},
      {tone:"diplomatico",txt:"Le cose che non dipendono da me le lascio fuori dal campo.",ef:{m:1,p:1,t:1}},
      {tone:"umile",txt:"Più che altro me la prendo con me stesso quando sbaglio.",ef:{m:1,p:1,t:1}}]},
    {q:"Tanta modestia: non temi che ti considerino poco ambizioso?",a:[
      {tone:"diretto",txt:"Le ambizioni le tengo per me, poi le faccio vedere.",ef:{m:2,p:2,t:0}},
      {tone:"diplomatico",txt:"Ambizione e rispetto possono stare insieme.",ef:{m:1,p:1,t:1}},
      {tone:"umile",txt:"Preferisco che parlino i fatti, anche se ci mettono di più.",ef:{m:1,p:0,t:2}}]}],
  diplomatico:[
    {q:"Sei molto prudente con le parole. Cosa ti ha insegnato questa prudenza?",a:[
      {tone:"diretto",txt:"Che i fatti fanno più rumore delle frasi fatte.",ef:{m:1,p:2,t:0}},
      {tone:"diplomatico",txt:"A pensare prima di parlare, come in campo prima di passare.",ef:{m:1,p:1,t:1}},
      {tone:"umile",txt:"Ad ascoltare. Chi ascolta impara più in fretta.",ef:{m:1,p:0,t:2}}]},
    {q:"Una risposta più personale: cosa ti è piaciuto di te oggi?",a:[
      {tone:"diretto",txt:"La personalità. Ho chiesto la palla anche nei momenti difficili.",ef:{m:2,p:2,t:0}},
      {tone:"diplomatico",txt:"La continuità: ho fatto le cose semplici per novanta minuti.",ef:{m:1,p:1,t:1}},
      {tone:"umile",txt:"L'impegno. Il resto va ancora migliorato.",ef:{m:1,p:0,t:2}}]},
    {q:"E la classifica? Ci pensi, o davvero guardi solo alla prossima partita?",a:[
      {tone:"diretto",txt:"Ci penso eccome: siamo qui per vincere qualcosa.",ef:{m:2,p:2,t:-1}},
      {tone:"diplomatico",txt:"La guardo, ma la classifica si fa una partita alla volta.",ef:{m:1,p:1,t:1}},
      {tone:"umile",txt:"Poco. Se penso troppo avanti, sbaglio la prossima.",ef:{m:1,p:0,t:2}}]},
    {q:"Risposta da manuale. Ma tu, personalmente, cosa ne pensi?",a:[
      {tone:"diretto",txt:"Personalmente? Che possiamo fare molto di più.",ef:{m:1,p:2,t:-1}},
      {tone:"diplomatico",txt:"Penso esattamente quello che ho detto.",ef:{m:0,p:0,t:1}},
      {tone:"umile",txt:"Che io per primo devo dare di più.",ef:{m:1,p:1,t:1}}]},
    {q:"Allora te lo chiedo diversamente: cosa cambieresti da domani?",a:[
      {tone:"diretto",txt:"L'intensità. Nelle ultime partite ce n'è stata poca.",ef:{m:1,p:2,t:-1}},
      {tone:"diplomatico",txt:"Poco: la strada è giusta, serve continuità.",ef:{m:1,p:0,t:1}},
      {tone:"umile",txt:"Il mio contributo in fase di non possesso.",ef:{m:1,p:1,t:2}}]}]};
function hashIv24(s){let h=0;s=String(s||"");for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h);}
/* [giro 222 · PO-479 — rosso __CPM_NO_G222] IL RILANCIO E' COERENTE COL RISULTATO. Misurato (interviste-211, casi del giro): dopo
   un'eliminazione europea il giornalista poteva rilanciare «E la classifica? Ci pensi?», perche' il rilancio sceglieva solo per tono.
   Ora, quando l'intervista porta l'esito del turno (esitoTurno211), il rilancio scarta le domande che non gli sono coerenti: fuori dal
   campionato niente punti e classifica (la stessa regola _LEGA211 delle domande del dopo-partita, su domanda e risposte) e, dopo
   un'eliminazione o una finale persa, niente domande che presuppongono un turno ancora da giocare (fuori222). Senza esito (intervista
   della settimana, prepartita) il rilancio e' quello di prima; se il filtro svuotasse la lista, resta la lista intera. */
function _no222iv(){return typeof window!=='undefined'&&!!window.__CPM_NO_G222;}
function _no239iv(){return typeof window!=='undefined'&&!!window.__CPM_NO_G239;}
function coerenteRil222(r,es){if(!es)return true;
  if(!es.lega&&_LEGA211.test(String(r.q||"")+" "+(r.a||[]).map(x=>x&&x.txt).join(" ")))return false;
  if(es.chiusa&&_CLCH8.test(String(r.q||"")))return false;/* [giro classifica-chiusa] */
  if(r.fuori222&&(es.turno==="eliminato"||es.turno==="finale_persa"))return false;
  return true;}
/* [giro 239 · PO-497] il rilancio dopo una sconfitta che qualifica: il giornalista incalza sul passaggio arrivato perdendo, non su un
   girone «ancora aperto» ne' sulla classifica. Uno per tono della prima risposta, come RILANCIO24. */
const RILANCIO239={
  diretto:[
    {q:"Hai parlato chiaro. Agli ottavi però una serata così non basterà: cosa deve cambiare?",a:[
      {tone:"diretto",txt:"L'atteggiamento. Agli ottavi si entra in campo per vincere, non per gestire.",ef:{m:2,p:2,t:-1}},
      {tone:"diplomatico",txt:"Poco, ma quel poco va fatto bene: attenzione per novanta minuti.",ef:{m:1,p:1,t:1}},
      {tone:"umile",txt:"Io per primo devo dare di più. Il passaggio non cancella gli errori.",ef:{m:1,p:0,t:2}}]},
    {q:"Passare perdendo: qualcuno dirà che siete stati fortunati. Cosa gli rispondi?",a:[
      {tone:"diretto",txt:"Che il passaggio ce lo siamo guadagnati nelle partite prima.",ef:{m:2,p:2,t:-1}},
      {tone:"diplomatico",txt:"Il girone si giudica intero, non da una sera.",ef:{m:1,p:1,t:1}},
      {tone:"umile",txt:"Che ha un po' ragione: stasera non abbiamo meritato. Rimedieremo.",ef:{m:1,p:0,t:2}}]}],
  umile:[
    {q:"Ti prendi le colpe, ma la squadra è passata. Che cosa vi dite nello spogliatoio?",a:[
      {tone:"diretto",txt:"Che siamo passati, ma che così il prossimo turno non si gioca.",ef:{m:2,p:2,t:0}},
      {tone:"diplomatico",txt:"Ci diciamo le cose in faccia, e poi pensiamo al sorteggio.",ef:{m:1,p:1,t:1}},
      {tone:"umile",txt:"Poche parole. Testa bassa e si lavora per la prossima.",ef:{m:1,p:0,t:2}}]},
    {q:"Il passaggio del girone ti basta per stasera, o resta l'amaro in bocca?",a:[
      {tone:"diretto",txt:"Resta l'amaro: perdere non mi va mai giù.",ef:{m:1,p:2,t:0}},
      {tone:"diplomatico",txt:"Tutte e due le cose: contenti del passaggio, arrabbiati per la partita.",ef:{m:1,p:1,t:1}},
      {tone:"umile",txt:"L'amaro. Ma è un amaro che serve per crescere.",ef:{m:1,p:0,t:2}}]}],
  diplomatico:[
    {q:"Risposta equilibrata. Ma stasera, onestamente, avete rischiato di non passare il turno?",a:[
      {tone:"diretto",txt:"No: il passaggio l'avevamo costruito nelle partite prima.",ef:{m:1,p:2,t:-1}},
      {tone:"diplomatico",txt:"Il calcio è fatto anche di serate storte. L'importante è esserci.",ef:{m:1,p:1,t:1}},
      {tone:"umile",txt:"Un po' sì. È un campanello d'allarme da ascoltare.",ef:{m:1,p:0,t:2}}]},
    {q:"Si passa, ma con una sconfitta. Che segnale arriva al prossimo avversario?",a:[
      {tone:"diretto",txt:"Che siamo ancora qui. E che la prossima sarà un'altra partita.",ef:{m:2,p:2,t:-1}},
      {tone:"diplomatico",txt:"Nessun segnale: agli ottavi si riparte da zero, per tutti.",ef:{m:1,p:1,t:1}},
      {tone:"umile",txt:"Forse che siamo battibili. Tocca a noi dimostrare il contrario.",ef:{m:1,p:0,t:2}}]}]};
function rilancio24(tone,seed,es){if(es&&es.turno==="qualificato"&&!_no239iv()){const Q=RILANCIO239[tone]||RILANCIO239.diplomatico;const x=Q[hashIv24(seed)%Q.length];return {q:x.q,a:[...x.a,IV_NOCOMMENT24]};}
  let L=RILANCIO24[tone]||RILANCIO24.diplomatico;if(es&&!_no222iv()){const F=L.filter(r=>coerenteRil222(r,es));if(F.length)L=F;}const r=L[hashIv24(seed)%L.length];return {q:r.q,a:[...r.a,IV_NOCOMMENT24]};}
const PRIMA24={
  win:{diretto:"{nome}: «Non ci fermiamo qui»",diplomatico:"{nome} divide i meriti: «Vittoria di tutti»",umile:"{nome} vola basso dopo il successo sul {opp}"},
  loss:{diretto:"{nome} non ci sta: «Serve di più da tutti»",diplomatico:"{nome}: «Si riparte insieme»",umile:"{nome} si prende le colpe del ko col {opp}"},
  draw:{diretto:"{nome}: «Un pari che non ci basta»",diplomatico:"{nome}: «Un punto da non buttare»",umile:"{nome}: «Dobbiamo crescere ancora»"},
  altro:{diretto:"{nome} alza la voce",diplomatico:"{nome} misura le parole",umile:"{nome}: «Testa bassa e lavorare»"},
  /* [7.999.135 PO-214] la prima pagina della presentazione al club nuovo */
  presentazione:{diretto:"{nome} si presenta: «Sono qui per vincere»",diplomatico:"{nome}: «Ripagherò la fiducia, un passo alla volta»",umile:"{nome} si presenta in punta di piedi"}};
/* [7.999.135 PO-214] il rilancio della presentazione: domande da primo giorno, non da dopo-partita */
const RIL_PRES214=[
  {q:"Il mister ti ha già detto dove ti vede in campo?",a:[
    {tone:"diretto",txt:"Dove serve, ma sono venuto per giocare titolare.",ef:{m:1,p:1,t:-1}},
    {tone:"diplomatico",txt:"Decide lui: io mi faccio trovare pronto.",ef:{m:1,p:0,t:1}},
    {tone:"umile",txt:"Ovunque: l'importante è dare una mano.",ef:{m:1,p:0,t:2}}]},
  {q:"Cosa dici ai tifosi che ti vedranno per la prima volta domenica?",a:[
    {tone:"diretto",txt:"Di venire allo stadio: ci divertiremo.",ef:{m:1,p:2,t:0}},
    {tone:"diplomatico",txt:"Di sostenerci anche nei momenti difficili.",ef:{m:1,p:1,t:1}},
    {tone:"umile",txt:"Che darò tutto, ogni minuto in campo.",ef:{m:1,p:1,t:1}}]}];
function rilPres214(tone,seed){const r=RIL_PRES214[hashIv24(seed)%RIL_PRES214.length];return {q:r.q,a:[...r.a,IV_NOCOMMENT24]};}
function primaPagina24(tone1,tone2,ctx,nome,opp){const G=PRIMA24[ctx]||PRIMA24.altro;const cog=String(nome||"").trim().split(/\s+/).pop()||"Il campione";
  const t=(G[tone1]||G.diplomatico).replace(/\{nome\}/g,cog).replace(/\{opp\}/g,opp||"l'avversario");
  const sotto=tone2==="nocomment"?"E sul resto, bocca cucita: «Preferisco non rispondere».":tone2==="diretto"?"Poi rilancia: nessun passo indietro.":tone2==="umile"?"E chiude con un messaggio allo spogliatoio.":"Parole pesate, nessuna polemica.";
  return {titolo:t,sotto};}

/* [7.999.77 collaudo PO «Assolutamente falso, non e' la prima vittoria casalinga» — 3-0 IN TRASFERTA]
   «Prima vittoria stagionale casalinga» (pack 3) non aveva condizione e usciva su qualunque vittoria;
   la gemella «Prima vittoria in casa stagionale» ce l'aveva ma leggeva matchHistory, che il luogo NON
   lo registra (nessuna delle sei scritture porta isHome) → «prima» sempre vera. Regola unica: partita
   in CASA e nessun'altra gara di questa stagione giocata in casa e vinta, letta dal CALENDARIO (che il
   luogo e il risultato li ha). Rosso: __CPM_NO_CASA77. */
const _primaCasa77=(p,i)=>{if(!(i&&i.isHome===true))return false;
  if(typeof window!=="undefined"&&window.__CPM_NO_CASA77)return true;
  try{const wk=p.week||1,sn=p.season||1;
    if((p.calendar||[]).some(m=>m&&m.played&&m.isHome&&m.result&&m.result.won&&(m.week||0)!==wk))return false;
    if((p.matchHistory||[]).some(m=>m&&m.isHome===true&&m.won&&(m.season||1)===sn&&(m.week||0)!==wk))return false;
    return true;}catch(e){return false;}};

const INTERVIEW_QS=[
// === POST VITTORIA ===
{ctx:["win"],q:"Grande prestazione oggi! Come descrivi la tua partita?",a:[
  {tone:"diplomatico",txt:"Ho fatto il mio lavoro. Ma il merito è di tutto il gruppo, siamo stati perfetti.",ef:{m:5,p:4,t:6}},
  {tone:"diretto",txt:"Ero in serata di grazia. Quando sono così, la squadra ne beneficia. Sono in forma.",ef:{m:9,p:8,t:-4}},
  {tone:"umile",txt:"Potevo fare qualcosa di meglio in alcune fasi, ma il risultato è quello che conta.",ef:{m:3,p:3,t:8}},
]},
{ctx:["win"],q:"Tre punti importanti. Come ti senti adesso?",a:[
  {tone:"diplomatico",txt:"Felice per i compagni. Questo successo è di tutti, staff compreso.",ef:{m:6,p:3,t:5}},
  {tone:"diretto",txt:"Fantastico. Sono in un momento eccezionale e voglio continuare così.",ef:{m:10,p:8,t:-4}},
  {tone:"umile",txt:"Contento, ma già con la testa alla prossima partita. Non ci fermiamo.",ef:{m:4,p:4,t:9}},
]},
{ctx:["win"],cond:(p,v)=>!!(v&&v.matchResult&&(v.matchResult.goals||0)>=1),/* [7.161.0 super-test A1] mai «il suo gol» con 0 gol */q:"Il tuo gol è stato decisivo. Cosa hai pensato al momento del tiro?",a:[
  {tone:"diplomatico",txt:"Ho pensato solo alla squadra. Segnare è bello ma la vittoria è collettiva.",ef:{m:6,p:5,t:5}},
  {tone:"diretto",txt:"Sapevo di segnare. Ho scelto l'angolo e ho eseguito. Tecnica pura.",ef:{m:11,p:9,t:-5}},
  {tone:"umile",txt:"Istinto. Mi fido del lavoro settimanale in allenamento, poi arriva il gol.",ef:{m:4,p:4,t:8}},
]},
{ctx:["win"],q:"Avete dominato {opp}. È stata la vostra miglior prestazione stagionale?",a:[
  {tone:"diplomatico",txt:"Sì, ma preferisco non fasciarsi la testa. Ogni partita è una storia a sé.",ef:{m:5,p:4,t:6}},
  {tone:"diretto",txt:"Direi di sì. Siamo stati superiori in ogni zona del campo. Io in testa.",ef:{m:10,p:8,t:-4}},
  {tone:"umile",txt:"Non so, non mi piace fare classifiche. Abbiamo fatto bene oggi, basta.",ef:{m:4,p:3,t:8}},
]},
{ctx:["win"],q:"La vittoria con {opp} vi avvicina agli obiettivi stagionali?",a:[
  {tone:"diplomatico",txt:"Ogni vittoria conta. Dobbiamo continuare con questo spirito settimana dopo settimana.",ef:{m:5,p:3,t:5}},
  {tone:"diretto",txt:"Assolutamente sì. Con me in forma, i traguardi sono alla portata.",ef:{m:9,p:7,t:-5}},
  {tone:"umile",txt:"Un passo alla volta. Siamo sulla strada giusta, ma c'è ancora molto lavoro.",ef:{m:4,p:3,t:7}},
]},
{ctx:["win"],q:"Cosa diresti ai tifosi dopo questa vittoria?",a:[
  {tone:"diplomatico",txt:"Grazie per il vostro supporto costante. Daremo tutto per voi fino alla fine.",ef:{m:5,p:9,t:4}},
  {tone:"diretto",txt:"Sono qui per vincere e li accontenteremo. Continuate a sostenerci.",ef:{m:8,p:9,t:-2}},
  {tone:"umile",txt:"I tifosi meritano queste gioie. Lavoriamo per loro ogni singolo giorno.",ef:{m:4,p:8,t:5}},
]},
{ctx:["win"],cond:(p,i)=>!!(i&&i.isHome===false),q:"Tre punti in trasferta sono oro. Come avete gestito la pressione?",a:[
  {tone:"diplomatico",txt:"Compatti e concentrati. Il mister ci aveva preparati benissimo per questo.",ef:{m:5,p:4,t:8}},
  {tone:"diretto",txt:"Io non sento la pressione. Anzi, mi carica. Oggi si è visto chiaramente.",ef:{m:10,p:7,t:-3}},
  {tone:"umile",txt:"Abbiamo sofferto ma abbiamo tenuto duro. Ogni vittoria in trasferta è speciale.",ef:{m:4,p:4,t:7}},
]},
{ctx:["win"],q:"Il mister sembra molto soddisfatto di te. Cosa ti ha detto nello spogliatoio?",a:[
  {tone:"diplomatico",txt:"Ha lodato il collettivo. Siamo contenti di aver risposto alle sue aspettative.",ef:{m:5,p:3,t:10}},
  {tone:"diretto",txt:"Mi ha detto che ero il migliore. Ormai è una cosa che sento spesso ultimamente.",ef:{m:9,p:6,t:-6}},
  {tone:"umile",txt:"Ha detto che dobbiamo restare umili. Ha ragione, ovviamente. Seguiamo il mister.",ef:{m:4,p:3,t:10}},
]},
{ctx:["win"],q:"Stai attraversando un gran momento di forma. Come lo spieghi?",a:[/* [7.120.0 audit narrativa] era «terzo man of the match di fila» — striscia MOTM non tracciata → asserzione non garantita, genericizzata */
  {tone:"diplomatico",txt:"Mi sento bene fisicamente e mentalmente. E la squadra mi mette nelle condizioni.",ef:{m:7,p:6,t:5}},
  {tone:"diretto",txt:"Sono entrato in un tunnel di prestazioni. Sono il migliore della rosa, punto.",ef:{m:12,p:10,t:-7}},
  {tone:"umile",txt:"I numeri sono lusinghieri ma conta solo la squadra. È un lavoro di tutti.",ef:{m:5,p:5,t:9}},
]},
{ctx:["win"],q:"Come ti senti quando il pubblico canta il tuo nome?",a:[
  {tone:"diplomatico",txt:"È una sensazione meravigliosa. Ti dà energia pura. Lo dedico a tutto il gruppo.",ef:{m:7,p:9,t:3}},
  {tone:"diretto",txt:"Me lo aspettavo. Quando giochi così, la gente ti ama. È il frutto del lavoro.",ef:{m:10,p:8,t:-3}},
  {tone:"umile",txt:"Emozionante. Ma preferisco che cantino il nome della squadra, non il mio.",ef:{m:5,p:7,t:6}},
]},
{ctx:["win"],q:"Rimontare nel finale è diventata la vostra specialità. Segreto?",a:[
  {tone:"diplomatico",txt:"Carattere e lavoro. Il mister ci ha instillato questa mentalità vincente.",ef:{m:6,p:5,t:7}},
  {tone:"diretto",txt:"Non molliamo perché abbiamo la qualità per ribaltare ogni partita. Io in primis.",ef:{m:9,p:7,t:-4}},
  {tone:"umile",txt:"Non è un segreto, è passione vera. Ci crediamo fino all'ultimo respiro.",ef:{m:5,p:5,t:8}},
]},
{ctx:["win"],cond:(p,v)=>!!(v&&v.matchResult&&(v.matchResult.goals||0)>=2),/* [7.161.0 A1] */q:"Doppietta oggi. È il tuo momento migliore in questa maglia?",a:[
  {tone:"diplomatico",txt:"Ogni gol è speciale ma conta il risultato. Sono felice per come stiamo girando.",ef:{m:7,p:6,t:5}},
  {tone:"diretto",txt:"Sì, sono al top della forma. Quando mi trovano in area è quasi sempre gol.",ef:{m:12,p:10,t:-5}},
  {tone:"umile",txt:"Felice, certo. Ma preferisco parlare della squadra. Senza di loro non segno.",ef:{m:5,p:5,t:9}},
]},
{ctx:["win"],q:"Il tecnico ti ha schierato in una posizione diversa. Come ti sei trovato?",a:[
  {tone:"diplomatico",txt:"Il mister sa cosa fa. Mi ha chiesto di aiutare lì e l'ho fatto con piacere.",ef:{m:4,p:3,t:10}},
  {tone:"diretto",txt:"Sono adattabile ma il mio ruolo naturale è diverso. Preferisco giocare nel mio.",ef:{m:6,p:3,t:-6}},
  {tone:"umile",txt:"Devo migliorare in quella posizione. È una sfida utile per crescere.",ef:{m:3,p:3,t:8}},
]},
{ctx:["win"],cond:(p,v)=>!!(v&&v.matchResult&&(v.matchResult.awayScore||0)===0),/* [7.161.0 A1] clean sheet VERO (awayScore = gol subiti, lato eroe) */q:"Avete tenuto la porta inviolata. Come giudichi la fase difensiva di squadra?",a:[
  {tone:"diplomatico",txt:"Siamo stati compatti. Difendere tutti insieme è la nostra forza.",ef:{m:5,p:4,t:6}},
  {tone:"diretto",txt:"Ottima prova difensiva. Io ho contribuito anche in fase di non possesso.",ef:{m:8,p:6,t:-3}},
  {tone:"umile",txt:"Grande lavoro di tutta la squadra. Il portiere è stato straordinario.",ef:{m:4,p:4,t:8}},
]},
{ctx:["win"],cond:(p,i)=>_primaCasa77(p,i),/* [7.161.0 A1] «prima» solo se è davvero la PRIMA casalinga vinta */q:"Prima vittoria in casa stagionale. Cosa significa per il gruppo?",a:[
  {tone:"diplomatico",txt:"Significa tanto. Il nostro pubblico merita queste emozioni. Andiamo avanti.",ef:{m:6,p:7,t:5}},
  {tone:"diretto",txt:"Era dovuta. Qui dobbiamo vincere sempre. Il nostro campo è un fortino.",ef:{m:9,p:7,t:-3}},
  {tone:"umile",txt:"Un sollievo per tutti. Ci tenevamo molto. I tifosi ci hanno spinto loro.",ef:{m:5,p:6,t:6}},
]},
{ctx:["win"],q:"La squadra ha subito molte critiche questa settimana. È questa la risposta?",a:[
  {tone:"diplomatico",txt:"Rispondiamo sempre in campo. Le critiche fanno parte del calcio, le accettiamo.",ef:{m:6,p:5,t:6}},
  {tone:"diretto",txt:"Esatto. Chi ha parlato male di noi si ricreda. Il campo non mente mai.",ef:{m:10,p:8,t:-4}},
  {tone:"umile",txt:"Non leggo le critiche. Mi concentro sul lavoro. Oggi è andato bene.",ef:{m:5,p:4,t:7}},
]},
{ctx:["win"],cond:p=>{if(LEAGUE_PAIRS.some(([u,l])=>l===p.club?.lg))return false;/* [6.97.0] niente zona europea in 2ª divisione */try{const st=ordinaClassifica259(p.standings||[],(x,y)=>y.pts-x.pts||(y.gd||0)-(x.gd||0));const i=st.findIndex(t=>t.id===(p.club?.id)||t.n===(p.club?.n));return i>=0&&i<=8;}catch(e){return false;}}/* [7.161.0 M5] «vi porta in zona europea» solo se sei DAVVERO a ridosso (top 9 reale) */,q:"Vittoria che vi porta in zona europea. Ci credete davvero?",a:[
  {tone:"diplomatico",txt:"Ci lavoriamo ogni giorno. Sarebbe un risultato enorme per tutto il club.",ef:{m:7,p:5,t:6}},
  {tone:"diretto",txt:"Non ci poniamo limiti. Siamo forti e possiamo arrivare in Europa.",ef:{m:11,p:8,t:-4}},
  {tone:"umile",txt:"È prematuro parlarne. Pensiamo partita per partita. Prima la prossima.",ef:{m:4,p:4,t:8}},
]},
{ctx:["win"],cond:(p,v)=>!!(v&&v.matchResult&&(v.matchResult.assists||0)>=1),/* [7.161.0 A1] */q:"Il tuo assist è stato di altissima qualità. L'avevi preparato?",a:[
  {tone:"diplomatico",txt:"Lavoro molto sugli assist in allenamento. Sapevo che il compagno era lì.",ef:{m:5,p:5,t:6}},
  {tone:"diretto",txt:"Visione di gioco naturale. Vedo il campo diversamente dagli altri.",ef:{m:9,p:7,t:-4}},
  {tone:"umile",txt:"No, è stato istintivo. Il merito è del compagno che ha finalizzato benissimo.",ef:{m:3,p:4,t:8}},
]},
{ctx:["win"],cond:(p,v)=>{try{const mr=v&&v.matchResult;if(!mr)return false;const oc=CLUBS.find(c=>c.n===mr.opponent);return !!(oc&&typeof isDerby==="function"&&isDerby(p.club?.id,oc.id));}catch(e){return false;}},/* [7.161.0 A1] solo su derby REALE (pattern 7.8.5) */q:"Vittoria in derby! Cosa provi in questo momento?",a:[
  {tone:"diplomatico",txt:"Emozione unica. Il derby è sempre speciale per tutti, per i tifosi soprattutto.",ef:{m:8,p:10,t:5}},
  {tone:"diretto",txt:"È il risultato più bello. I derby li voglio vincere tutti, nessun rispetto per loro.",ef:{m:13,p:10,t:-5}},
  {tone:"umile",txt:"Orgoglioso. Ma già pensiamo alla prossima. Questo va dedicato ai tifosi.",ef:{m:7,p:9,t:6}},
]},
{ctx:["win"],q:"Il tuo percorso di crescita è evidente. Ti senti un giocatore diverso?",a:[
  {tone:"diplomatico",txt:"Lavoro ogni giorno per migliorare. Il club e il mister mi hanno fatto crescere.",ef:{m:6,p:5,t:7}},
  {tone:"diretto",txt:"Sì, sono più completo. Ho capito cosa serve per stare ad alto livello e ce la metto.",ef:{m:9,p:7,t:-3}},
  {tone:"umile",txt:"Spero di essere cresciuto. Ma c'è sempre molto da imparare da chi ha più esperienza.",ef:{m:4,p:4,t:9}},
]},
{ctx:["win"],cond:(p,v)=>!!(v&&v.matchResult&&(v.matchResult.goals||0)>=1),/* [7.161.0 A1] il rigore non è tracciato nel risultato → domanda riformulata senza asserire il fatto */q:"Nei momenti che pesano tu ci sei sempre. Come gestisci la pressione, anche dal dischetto?",a:[
  {tone:"diplomatico",txt:"Prendo il pallone, mi concentro e tiro. La squadra mi dà fiducia e io ricambio.",ef:{m:6,p:5,t:6}},
  {tone:"diretto",txt:"Non sento pressione sui rigori. Ho una tecnica solida e lo so. Segno quasi sempre.",ef:{m:10,p:8,t:-4}},
  {tone:"umile",txt:"Ho lavorato molto sui rigori in allenamento. Oggi ho avuto fortuna anche.",ef:{m:4,p:4,t:7}},
]},
{ctx:["win"],q:"Il capitano ha elogiato il tuo atteggiamento. Come accogli queste parole?",a:[
  {tone:"diplomatico",txt:"Mi fa molto piacere. Cerco di dare sempre l'esempio, dentro e fuori dal campo.",ef:{m:6,p:5,t:8}},
  {tone:"diretto",txt:"È la conferma che il mio livello è riconosciuto anche dai leader dello spogliatoio.",ef:{m:8,p:6,t:-3}},
  {tone:"umile",txt:"Mi rende orgoglioso. Il capitano è un esempio per tutti. Spero di meritarlo.",ef:{m:5,p:4,t:10}},
]},
{ctx:["win"],q:"Come ti prepari mentalmente per le partite importanti?",a:[
  {tone:"diplomatico",txt:"Visualizzo le situazioni di gioco. Arrivo concentrato e pronto con la squadra.",ef:{m:5,p:4,t:6}},
  {tone:"diretto",txt:"Non ho bisogno di preparativi speciali. Sono sempre pronto. Mentalmente sono forte.",ef:{m:8,p:6,t:-3}},
  {tone:"umile",txt:"Parlo con il mister, rivedo gli schemi, mi riposo bene. Il lavoro è la chiave.",ef:{m:4,p:4,t:8}},
]},
{ctx:["win"],q:"Vittoria convincente contro {opp}. Il morale nello spogliatoio è alle stelle?",a:[
  {tone:"diplomatico",txt:"C'è grande entusiasmo. Ma rimaniamo coi piedi per terra. Siamo concentrati.",ef:{m:7,p:5,t:6}},
  {tone:"diretto",txt:"Altissimo. Quando vinciamo così bene tutti capiscono il nostro potenziale.",ef:{m:11,p:8,t:-3}},
  {tone:"umile",txt:"Felici ma senza esagerare. Il mister ci chiede di restare focalizzati sul lavoro.",ef:{m:5,p:4,t:9}},
]},
{ctx:["win"],q:"Bella vittoria. Qual è stato il momento chiave della partita?",a:[
  {tone:"diplomatico",txt:"Il gol del vantaggio. Ha cambiato le dinamiche e ci ha dato fiducia collettiva.",ef:{m:5,p:4,t:5}},
  {tone:"diretto",txt:"Quando sono entrato in partita ho cambiato l'inerzia. Era evidente a tutti.",ef:{m:9,p:7,t:-5}},
  {tone:"umile",txt:"La difesa solida nel primo tempo ci ha dato la base per vincere. Merito dei difensori.",ef:{m:4,p:4,t:7}},
]},
// === POST SCONFITTA ===
{ctx:["loss"],q:"Sconfitta pesante oggi. Cosa è andato storto secondo te?",a:[
  {tone:"diplomatico",txt:"Non abbiamo giocato come sappiamo. Dobbiamo lavorare e tornare più forti.",ef:{m:-2,p:1,t:5}},
  {tone:"diretto",txt:"Qualcuno non era all'altezza oggi. Io ho fatto la mia parte, gli altri no.",ef:{m:3,p:-4,t:-9}},
  {tone:"umile",txt:"Ho sbagliato anch'io. È una sconfitta da cui dobbiamo imparare tutti quanti.",ef:{m:-3,p:2,t:7}},
]},
{ctx:["loss"],q:"Come tieni alta la testa dopo una sconfitta del genere?",a:[
  {tone:"diplomatico",txt:"Guardo avanti. Nel calcio si vince e si perde. L'importante è la reazione.",ef:{m:0,p:2,t:5}},
  {tone:"diretto",txt:"Non mi abbatto. Sono abituato a cadere e rialzarmi. Sono mentalmente forte.",ef:{m:4,p:3,t:-3}},
  {tone:"umile",txt:"È difficile. Ma il mister sa come tirarci su. Siamo un gruppo unito.",ef:{m:-1,p:2,t:7}},
]},
{ctx:["loss"],q:"Il mister è visibilmente deluso. Cosa ti aspetti di sentire nello spogliatoio?",a:[
  {tone:"diplomatico",txt:"Parole dirette e oneste. Ne abbiamo bisogno. Lo accetteremo e reagiremo.",ef:{m:-1,p:1,t:8}},
  {tone:"diretto",txt:"Che ci dica cosa non ha funzionato tatticamente. Non è tutta colpa nostra.",ef:{m:2,p:0,t:-7}},
  {tone:"umile",txt:"Meritava di meglio. Siamo dispiaciuti per lui e per i tifosi. Ci scusiamo.",ef:{m:-2,p:2,t:8}},
]},
{ctx:["loss"],q:"Avete sprecato troppe occasioni. Come te lo spieghi?",a:[
  {tone:"diplomatico",txt:"Mancanza di lucidità sotto porta. Ci lavoriamo in allenamento. Succede.",ef:{m:-1,p:1,t:4}},
  {tone:"diretto",txt:"Sì, ho sbagliato un gol facile. Mi dispiace. Ma era una giornata storta per tutti.",ef:{m:-2,p:0,t:3}},
  {tone:"umile",txt:"Dobbiamo essere più concreti. Il mister ci chiede efficacia. Non l'abbiamo avuta.",ef:{m:-2,p:1,t:6}},
]},
{ctx:["loss"],q:"Questa sconfitta complica i vostri piani stagionali?",a:[
  {tone:"diplomatico",txt:"È una battuta d'arresto. Ma la stagione è lunga e possiamo recuperare.",ef:{m:-1,p:1,t:4}},
  {tone:"diretto",txt:"No, non cambia i nostri obiettivi. Abbiamo le qualità per rimontare.",ef:{m:3,p:3,t:-3}},
  {tone:"umile",txt:"Forse sì. Dobbiamo essere onesti con noi stessi e correggere gli errori.",ef:{m:-2,p:1,t:6}},
]},
{ctx:["loss"],q:"Come rispondi a chi dice che la squadra ha un problema mentale?",a:[
  {tone:"diplomatico",txt:"Capisco la frustrazione. Ma siamo un gruppo serio e risponderemo sul campo.",ef:{m:-1,p:2,t:4}},
  {tone:"diretto",txt:"Nonsense. Abbiamo carattere. Chi dice così non conosce il nostro lavoro.",ef:{m:4,p:1,t:-5}},
  {tone:"umile",txt:"Forse c'è qualcosa da migliorare mentalmente. Lo riconosco e ci lavoreremo.",ef:{m:-2,p:2,t:7}},
]},
{ctx:["loss"],q:"Il pubblico ha fischiato. Come ti senti in questo momento?",a:[
  {tone:"diplomatico",txt:"Li capisco. Anche noi siamo delusi. Dobbiamo dare loro ragioni per sostenere.",ef:{m:-3,p:1,t:4}},
  {tone:"diretto",txt:"Fischiate pure. Vi daremo soddisfazione. Questo ci deve fare arrabbiare.",ef:{m:2,p:-3,t:-4}},
  {tone:"umile",txt:"Male. Ma è giusto che si facciano sentire. Dobbiamo meritarli meglio.",ef:{m:-3,p:0,t:5}},
]},
{ctx:["loss"],q:"Come spieghi il calo nel secondo tempo?",a:[
  {tone:"diplomatico",txt:"Abbiamo abbassato l'intensità. Non doveva succedere. Peccato.",ef:{m:-1,p:1,t:4}},
  {tone:"diretto",txt:"Fisicamente eravamo stanchi. Ma anche tatticamente potevamo fare meglio.",ef:{m:1,p:1,t:-2}},
  {tone:"umile",txt:"È un difetto su cui stiamo lavorando. Il mister ce lo dice in settimana.",ef:{m:-1,p:1,t:7}},
]},
{ctx:["loss"],q:"Sconfitta contro {opp}. Ti aspettavi un avversario così in forma?",a:[
  {tone:"diplomatico",txt:"Hanno giocato bene, dobbiamo riconoscerlo. Ma potevamo fare di più.",ef:{m:-1,p:2,t:4}},
  {tone:"diretto",txt:"Hanno avuto fortuna. Se giochiamo cento volte vinciamo noi ottanta.",ef:{m:3,p:-2,t:-5}},
  {tone:"umile",txt:"Erano superiori oggi. Meritavano la vittoria. Noi dobbiamo crescere.",ef:{m:-2,p:2,t:6}},
]},
{ctx:["loss"],cond:(p)=>{try{const h=(p.matchHistory||[]).slice(-2);return h.length>=2&&h.every(m=>m&&m.won===false&&!m.drew);}catch(e){return false;}},/* [7.161.0 A1] questa è la 3ª: le 2 precedenti devono essere sconfitte VERE */q:"Tre sconfitte consecutive. Siete in crisi?",a:[
  {tone:"diplomatico",txt:"Non parlerei di crisi. Striscia negativa sì, ma ci sono le qualità per uscirne.",ef:{m:-2,p:1,t:4}},
  {tone:"diretto",txt:"No, siamo in difficoltà. Ma ho visto squadre peggiori di noi uscirne. Usciremo.",ef:{m:2,p:2,t:-3}},
  {tone:"umile",txt:"È un momento difficile. Dobbiamo restare uniti e lavorare ancora di più.",ef:{m:-3,p:1,t:7}},
]},
{ctx:["loss"],q:"Il tuo errore ha influenzato il risultato. Come la vivi?",a:[
  {tone:"diplomatico",txt:"Sono il primo a fare autocritica. Rimedierò in settimana e nella prossima gara.",ef:{m:-4,p:0,t:7}},
  {tone:"diretto",txt:"Sì, ho sbagliato. Ma la squadra avrebbe potuto coprire. Non era solo colpa mia.",ef:{m:0,p:-2,t:-6}},
  {tone:"umile",txt:"Me ne assumo la responsabilità. Ho deluso i compagni e i tifosi. Mi dispiace.",ef:{m:-5,p:0,t:8}},
]},
{ctx:["loss"],cond:(p,i)=>!!(i&&i.isHome===true),q:"Sconfitta in casa. Come si perde davanti al proprio pubblico?",a:[
  {tone:"diplomatico",txt:"Con la testa bassa e la promessa di fare meglio. Non è accettabile subire così.",ef:{m:-3,p:1,t:5}},
  {tone:"diretto",txt:"Non doveva succedere. Siamo delusi quanto i tifosi. Reagiremo con i fatti.",ef:{m:-1,p:2,t:-2}},
  {tone:"umile",txt:"Male. Dobbiamo chiedere scusa ai tifosi. Loro meritano di più da noi.",ef:{m:-3,p:2,t:6}},
]},
{ctx:["loss"],cond:(p,i)=>!!(i&&i.isHome===false),q:"Sconfitta in trasferta. Cosa è mancato lontano da casa?",a:[/* [7.1.3] variante trasferta speculare (venue-aware) */
  {tone:"diplomatico",txt:"Un campo difficile. Ci è mancata un po' di lucidità nei momenti chiave.",ef:{m:-2,p:1,t:5}},
  {tone:"diretto",txt:"In trasferta serve più cinismo. Oggi non l'abbiamo avuto, punto.",ef:{m:-1,p:2,t:-2}},
  {tone:"umile",txt:"Fuori casa paghiamo ogni errore. Dobbiamo crescere in personalità.",ef:{m:-2,p:1,t:6}},
]},
{ctx:["loss"],q:"Come rialzarsi mentalmente per la prossima partita?",a:[
  {tone:"diplomatico",txt:"Analisi degli errori, lavoro in settimana e ripartire con la giusta mentalità.",ef:{m:1,p:1,t:5}},
  {tone:"diretto",txt:"Non ci vuole molto per me. Sono un professionista. Mi ricarico subito.",ef:{m:3,p:2,t:-2}},
  {tone:"umile",txt:"È difficile ma necessario. Il gruppo deve restare unito. Senza alibi.",ef:{m:0,p:2,t:7}},
]},
{ctx:["loss"],cond:(p,v)=>{try{const mr=v&&v.matchResult;if(!mr)return false;const oc=CLUBS.find(c=>c.n===mr.opponent);return !!(oc&&typeof isDerby==="function"&&isDerby(p.club?.id,oc.id));}catch(e){return false;}},/* [7.161.0 A1] */q:"Sconfitta in derby. Quanto fa male?",a:[
  {tone:"diplomatico",txt:"Moltissimo. Il derby è speciale e perderlo fa soffrire. Ma è calcio.",ef:{m:-5,p:1,t:4}},
  {tone:"diretto",txt:"Una vergogna. Non accettabile. Dobbiamo vendicarla la prossima volta.",ef:{m:-3,p:-2,t:-5}},
  {tone:"umile",txt:"Fa malissimo. I tifosi non meritavano questo. Ce ne assumiamo la responsabilità.",ef:{m:-5,p:1,t:7}},
]},
{ctx:["loss"],q:"Come giudichi la prestazione dei singoli in questa sconfitta?",a:[
  {tone:"diplomatico",txt:"Non è corretto fare nomi. Vinciamo e perdiamo insieme, sempre.",ef:{m:-1,p:2,t:7}},
  {tone:"diretto",txt:"Qualcuno sotto la sufficienza, è evidente. Io ho dato il massimo comunque.",ef:{m:2,p:-2,t:-8}},
  {tone:"umile",txt:"Siamo stati tutti insufficienti, io compreso. Nessuno può dirsi soddisfatto.",ef:{m:-2,p:1,t:7}},
]},
{ctx:["loss"],q:"Il mister ha difeso la squadra in conferenza. Ti senti supportato?",a:[
  {tone:"diplomatico",txt:"Il mister è fantastico. Sa quando difendere e quando criticare. Lo rispettiamo.",ef:{m:3,p:2,t:9}},
  {tone:"diretto",txt:"Fa parte del suo lavoro. Ma la squadra deve dimostrar sul campo, non con le parole.",ef:{m:2,p:2,t:-2}},
  {tone:"umile",txt:"È un gesto enorme. Non meritavamo questa difesa. Dobbiamo ripagarla.",ef:{m:2,p:3,t:9}},
]},
{ctx:["loss"],q:"Ti senti al sicuro nel posto in formazione dopo questa prestazione?",a:[
  {tone:"diplomatico",txt:"Spetta al mister decidere. Mi allenerò al massimo e aspetto le sue scelte.",ef:{m:-1,p:0,t:7}},
  {tone:"diretto",txt:"Sì, mi sento titolare. Una partita non cambia il valore che ho dimostrato.",ef:{m:3,p:2,t:-5}},
  {tone:"umile",txt:"Non lo so. Dipende da me. Devo lavorare più duramente per riconquistare la fiducia.",ef:{m:-2,p:1,t:8}},
]},
{ctx:["loss"],q:"Ci sono tensioni nello spogliatoio?",a:[
  {tone:"diplomatico",txt:"No, siamo un gruppo unito. Discussioni sane ci sono, ma è tutto normale.",ef:{m:1,p:1,t:5}},
  {tone:"diretto",txt:"Alcune cose non funzionano. Meglio risolverle internamente però.",ef:{m:2,p:-3,t:-6}},
  {tone:"umile",txt:"Quando si perde la frustrazione è normale. Ma restiamo uniti, siamo una squadra.",ef:{m:0,p:1,t:6}},
]},
{ctx:["loss"],q:"Il vostro reparto offensivo è stato poco incisivo. Cosa ne pensi?",a:[
  {tone:"diplomatico",txt:"Vero. Dobbiamo essere più efficaci. Ci lavoreremo in allenamento questa settimana.",ef:{m:-1,p:1,t:5}},
  {tone:"diretto",txt:"Non abbiamo avuto i palloni giusti. Il centrocampo ci ha serviti male oggi.",ef:{m:2,p:-2,t:-6}},
  {tone:"umile",txt:"Siamo stati imprecisi. Ho sbagliato anch'io. Dobbiamo fare meglio tutti.",ef:{m:-2,p:1,t:6}},
]},
{ctx:["loss"],q:"Come ti senti rispetto all'inizio della stagione?",a:[
  {tone:"diplomatico",txt:"Deluso rispetto alle aspettative, ma è normale avere momenti difficili. Reagiremo.",ef:{m:-1,p:1,t:4}},
  {tone:"diretto",txt:"Sto bene. Sono in forma. Il problema è altrove. Non è colpa mia se non vinciamo.",ef:{m:3,p:-3,t:-7}},
  {tone:"umile",txt:"Devo migliorare alcune cose. Sto lavorando per essere più utile alla squadra.",ef:{m:-1,p:1,t:7}},
]},
// === PAREGGIO ===
{ctx:["draw"],q:"Un punto guadagnato o due persi? Come vedi questo pareggio?",a:[
  {tone:"diplomatico",txt:"Dipende dall'ottica. Abbiamo lottato e un punto contro {opp} ha un suo valore.",ef:{m:2,p:2,t:4}},
  {tone:"diretto",txt:"Due punti persi, punto. Dovevamo vincere. Avevamo le occasioni per farlo.",ef:{m:3,p:2,t:-3}},
  {tone:"umile",txt:"Senza esagerare in un senso o nell'altro. Potevamo fare meglio nel finale.",ef:{m:1,p:2,t:5}},
]},
{ctx:["draw"],cond:(p,v)=>!!(v&&v.matchResult&&(v.matchResult.goals||0)>=1),/* [7.161.0 A1] «il gol del pari» = un TUO gol in un pareggio */q:"Il gol del pari nel finale ha cambiato l'umore. Come stai?",a:[
  {tone:"diplomatico",txt:"Sollievo misto a rammarico. Avremmo meritato di più ma il punto vale.",ef:{m:1,p:2,t:3}},
  {tone:"diretto",txt:"Male. Abbiamo perso due punti nell'ultimo minuto. Non è accettabile.",ef:{m:-1,p:1,t:-2}},
  {tone:"umile",txt:"Ci sta nel calcio. Dobbiamo migliorare la gestione del vantaggio.",ef:{m:0,p:1,t:5}},
]},
{ctx:["draw"],cond:(p,v)=>!!(v&&v.matchResult&&(v.matchResult.homeScore||0)===0&&(v.matchResult.awayScore||0)===0),/* [7.161.0 A1] solo su 0-0 REALE (non ogni pareggio) */q:"0-0 oggi. Come spieghi la mancanza di gol?",a:[
  {tone:"diplomatico",txt:"Loro hanno difeso benissimo. Noi abbiamo creato ma mancava precisione.",ef:{m:0,p:1,t:4}},
  {tone:"diretto",txt:"Siamo stati bloccati. Il loro schema difensivo era difficile da superare.",ef:{m:1,p:1,t:-1}},
  {tone:"umile",txt:"Dovevo essere più pericoloso. Occasioni le ho avute. Ho sbagliato la mira.",ef:{m:-1,p:1,t:6}},
]},
{ctx:["draw"],cond:(p,i)=>!!(i&&i.isHome===true),q:"Pareggio in casa contro {opp}. Risposta alla stampa che vi criticava?",a:[
  {tone:"diplomatico",txt:"Non rispondiamo alla stampa. Lavoriamo e i risultati arriveranno.",ef:{m:2,p:2,t:5}},
  {tone:"diretto",txt:"Non basta. Volevamo vincere. Le critiche si rispondono solo con tre punti.",ef:{m:3,p:2,t:-2}},
  {tone:"umile",txt:"Il punto è giusto forse. Dobbiamo essere più incisivi nelle prossime gare.",ef:{m:1,p:2,t:6}},
]},
{ctx:["draw"],cond:(p,i)=>!!(i&&i.isHome===false),q:"Un punto in trasferta contro {opp}. Lo tieni stretto?",a:[/* [7.1.3] variante trasferta speculare (venue-aware) */
  {tone:"diplomatico",txt:"Fuori casa un punto ha sempre il suo valore. Muoviamo la classifica.",ef:{m:2,p:2,t:5}},
  {tone:"diretto",txt:"Volevamo di più anche qui. Ma in trasferta non si torna mai a mani vuote per caso.",ef:{m:3,p:2,t:-2}},
  {tone:"umile",txt:"Un punto onesto su un campo tosto. Ci teniamo il pari e ripartiamo.",ef:{m:1,p:2,t:6}},
]},
{ctx:["draw"],cond:(p,v)=>!(v&&v.matchResult&&v.matchResult.context&&v.matchResult.context!=="career"),/* [7.164.0 deferito M5] domanda a tema CLASSIFICA: mai dopo una gara di coppa/Europa/nazionale */q:"Pareggio che permette di mantenere la posizione in classifica. Sei soddisfatto?",a:[
  {tone:"diplomatico",txt:"Relativamente sì. Punti preziosi. Ma dobbiamo mirare a vincere ogni gara.",ef:{m:2,p:2,t:4}},
  {tone:"diretto",txt:"No, non sono soddisfatto. Siamo forti per stare lassù con più distacco.",ef:{m:4,p:3,t:-3}},
  {tone:"umile",txt:"Un punto è un punto. Il campionato è lungo. Continuiamo a lavorare.",ef:{m:2,p:2,t:5}},
]},
{ctx:["draw"],cond:(p,v)=>!!(v&&v.matchResult&&(v.matchResult.goals||0)>=1),/* [7.161.0 A1] */q:"Hai segnato ma la squadra non ha vinto. Questo come ti condiziona?",a:[
  {tone:"diplomatico",txt:"Il gol personale conta poco se non vinciamo. Sono deluso per il risultato.",ef:{m:0,p:3,t:4}},
  {tone:"diretto",txt:"Ho fatto la mia parte. Almeno il mio contributo c'è stato. Gli altri dovevano chiuderla.",ef:{m:4,p:2,t:-7}},
  {tone:"umile",txt:"Amarezza. Il gol è niente senza la vittoria. Dobbiamo essere più coesi.",ef:{m:-1,p:2,t:6}},
]},
// === SETTIMANALE / GENERALE ===
{ctx:["weekly"],y:1,q:"Come stanno andando gli allenamenti questa settimana?",a:[
  {tone:"diplomatico",txt:"Molto bene. Il gruppo è motivato e il lavoro si vede sul campo.",ef:{m:3,p:2,t:5}},
  {tone:"diretto",txt:"Io mi sto allenando al massimo. Voglio essere pronto per la prossima gara.",ef:{m:5,p:3,t:-2}},
  {tone:"umile",txt:"Sempre con impegno. Non ho mai la sensazione di fare abbastanza.",ef:{m:2,p:2,t:7}},
]},
{ctx:["weekly"],y:1,q:"Come descrivi il tuo rapporto con i tifosi di {club}?",a:[
  {tone:"diplomatico",txt:"Straordinario. Il loro supporto è fondamentale. Li rispetto enormemente.",ef:{m:3,p:7,t:2}},
  {tone:"diretto",txt:"Ottimo quando gioco bene. E intendo continuare a giocare bene per loro.",ef:{m:5,p:6,t:-1}},
  {tone:"umile",txt:"Mi fanno sentire amato. Spero di non deluderli mai. Darò sempre il massimo.",ef:{m:3,p:8,t:3}},
]},
{ctx:["weekly"],y:1,q:"Qual è il tuo obiettivo personale per questa stagione?",a:[
  {tone:"diplomatico",txt:"Aiutare la squadra a raggiungere i suoi obiettivi. Il collettivo prima di tutto.",ef:{m:4,p:4,t:7}},
  {tone:"diretto",txt:"Raggiungere i miei massimi statistici. Gol, assist, prestazioni. Voglio eccellere.",ef:{m:7,p:6,t:-4}},
  {tone:"umile",txt:"Migliorare rispetto alla scorsa stagione. Ogni anno devo fare un passo avanti.",ef:{m:3,p:4,t:7}},
]},
{ctx:["weekly"],cond:_brandOk453/* [7.454.0] non ci sono voci di mercato su un ragazzo della Primavera */,q:"Ci sono voci di mercato sul tuo conto. Come rispondi?",a:[
  {tone:"diplomatico",txt:"Sono concentrato su {club}. Non mi interessano le voci. Il mercato è lontano.",ef:{m:2,p:3,t:6}},
  {tone:"diretto",txt:"L'interesse mi fa piacere. Significa che sto facendo bene. Ma ora penso a qui.",ef:{m:6,p:7,t:-5}},
  {tone:"umile",txt:"Non ne so nulla. Faccio il mio lavoro e lascio che siano gli altri a decidere.",ef:{m:2,p:3,t:5}},
]},
{ctx:["weekly"],cond:_statusOk453/* [7.454.0] la domanda da' per scontato uno status */,q:"Come gestisci la pressione di essere un giocatore importante?",a:[
  {tone:"diplomatico",txt:"Con preparazione e routine. Cerco di non pensare alla pressione ma al gioco.",ef:{m:4,p:3,t:5}},
  {tone:"diretto",txt:"La pressione mi piace. Mi dà energia. Sono fatto per i momenti importanti.",ef:{m:7,p:5,t:-3}},
  {tone:"umile",txt:"Non sempre è facile. Ma ho buone persone intorno a me che mi aiutano.",ef:{m:3,p:3,t:6}},
]},
{ctx:["weekly"],y:1,q:"Chi è stato il tuo idolo calcistico da bambino?",a:[
  {tone:"diplomatico",txt:"Molti campioni mi hanno ispirato. Ma ogni giocatore deve trovare la propria strada.",ef:{m:4,p:5,t:3}},
  {tone:"diretto",txt:"Non avevo idoli. Volevo essere meglio di tutti. Me stesso è il mio unico modello.",ef:{m:6,p:4,t:-4}},
  {tone:"umile",txt:"Ho amato i grandi campioni del passato. Mi ricordano quanto strada c'è ancora da fare.",ef:{m:3,p:5,t:4}},
]},
{ctx:["weekly"],cond:p=>(p.proStatus||"u18")==="pro"&&(p.nationalCaps||0)===0&&(p.ovr||60)>=72&&(p.age||20)<=30,/* [7.199.0 collaudo PO «ci ho già giocato e vinto in Nazionale, a 34 anni: domanda fuori luogo»] la 6.97.0 chiedeva un profilo CREDIBILE ma ammetteva esplicitamente chi ha già le presenze (caps>0): la domanda aspirazionale «è un suo obiettivo?» finiva così a un veterano che la Nazionale l'ha già vinta. È l'opposto: si fa solo a chi NON è ancora mai stato convocato, ha il profilo per esserlo ed è in età da esordio */q:"Pensi mai alla Nazionale? È un tuo obiettivo?",a:[
  {tone:"diplomatico",txt:"Ogni calciatore sogna la Nazionale. Ma ci si arriva solo con le prestazioni in club.",ef:{m:4,p:5,t:4}},
  {tone:"diretto",txt:"Sì, voglio la Nazionale. Ne ho le qualità. Serve solo continuità e visibilità.",ef:{m:7,p:6,t:-3}},
  {tone:"umile",txt:"Sarebbe un onore enorme. Non ci penso troppo: lavoro e vedo cosa arriva.",ef:{m:3,p:5,t:5}},
]},
{ctx:["weekly"],y:1,q:"Come mantieni il fisico durante la stagione?",a:[
  {tone:"diplomatico",txt:"Alimentazione, recupero e lavoro con lo staff medico. È un impegno quotidiano.",ef:{m:3,p:3,t:5}},
  {tone:"diretto",txt:"Sono disciplinato. Il corpo è il mio strumento. Lo curo meglio di qualsiasi cosa.",ef:{m:5,p:4,t:-2}},
  {tone:"umile",txt:"Cerco di ascoltare il corpo e seguire i consigli dello staff. Non sempre facile.",ef:{m:3,p:3,t:6}},
]},
{ctx:["weekly"],q:"Qual è la partita più bella che hai giocato in carriera finora?",a:[
  {tone:"diplomatico",txt:"Ogni partita ha la sua storia. Ma quelle con i compagni migliori sono le più belle.",ef:{m:5,p:5,t:4}},
  {tone:"diretto",txt:"Le ho avute diverse. Ma la mia carriera è ancora in costruzione. Il meglio viene.",ef:{m:6,p:5,t:-2}},
  {tone:"umile",txt:"Non so. Forse quella in cui ho capito di poter giocare ad alto livello. È stata speciale.",ef:{m:4,p:5,t:5}},
]},
{ctx:["weekly"],y:1,cond:p=>gradimentoOk409(p)/* [giro 409 PO-675] non a chi e' appena arrivato */,q:"Come ti trovi a {club}? Ti trovi bene ambientalmente?",a:[
  {tone:"diplomatico",txt:"Benissimo. Il club è organizzato, i compagni fantastici. Mi sento a casa.",ef:{m:6,p:6,t:7}},
  {tone:"diretto",txt:"Bene. Mi hanno dato fiducia e io li sto ripagando con le prestazioni.",ef:{m:7,p:5,t:-1}},
  {tone:"umile",txt:"Molto bene. Ogni giorno imparo qualcosa di nuovo. Sono grato di essere qui.",ef:{m:5,p:6,t:7}},
]},
{ctx:["weekly"],y:1,q:"Cosa fai per staccare mentalmente dal calcio?",a:[
  {tone:"diplomatico",txt:"Famiglia, musica, qualche hobby. È importante ricaricarsi per dare il massimo.",ef:{m:5,p:4,t:3}},
  {tone:"diretto",txt:"Il calcio è la mia vita. Non sento il bisogno di staccare. È la mia passione.",ef:{m:6,p:4,t:-2}},
  {tone:"umile",txt:"Leggo, mi rilasso con la famiglia. Il cervello deve riposare come il corpo.",ef:{m:4,p:4,t:4}},
]},
{ctx:["weekly"],q:"Quale campionato consideri il più difficile in Europa?",a:[
  {tone:"diplomatico",txt:"Ogni campionato ha la sua specificità. Quello in cui gioco è sempre il più difficile.",ef:{m:3,p:3,t:4}},
  {tone:"diretto",txt:"La Premier Division fisicamente, la Lega A tatticamente. Ma io posso giocare ovunque.",ef:{m:5,p:4,t:-2}},
  {tone:"umile",txt:"Tutti sono difficili ad alto livello. Non mi permetto di fare classifiche.",ef:{m:2,p:3,t:5}},
]},
{ctx:["weekly"],y:1,q:"Come descrivi il tuo stile di gioco ai tifosi che non ti conoscono?",a:[
  {tone:"diplomatico",txt:"Sono un giocatore di squadra che cerca di fare la differenza nei momenti che contano.",ef:{m:4,p:5,t:5}},
  {tone:"diretto",txt:"Tecnica, velocità, gol. Chi mi guarda una volta capisce cosa sono.",ef:{m:7,p:6,t:-3}},
  {tone:"umile",txt:"Un lavoratore. Non il più fantasioso, ma cerco di essere utile in ogni situazione.",ef:{m:3,p:4,t:7}},
]},
{ctx:["weekly"],q:"Cosa pensi delle critiche ricevute dalla stampa questa settimana?",a:[
  {tone:"diplomatico",txt:"Fanno parte del gioco. Prendo quelle costruttive e ignoro il resto. Avanti.",ef:{m:3,p:2,t:4}},
  {tone:"diretto",txt:"La stampa spesso non capisce il calcio. Guardo i risultati, non i giornali.",ef:{m:5,p:-2,t:-3}},
  {tone:"umile",txt:"Alcune critiche erano giuste. Me le porto in campo per migliorare.",ef:{m:1,p:2,t:6}},
]},
{ctx:["weekly"],y:1,q:"Come sta il gruppo dopo il periodo recente?",a:[
  {tone:"diplomatico",txt:"Bene. Siamo uniti e lavoriamo con determinazione. Il morale c'è.",ef:{m:5,p:4,t:6}},
  {tone:"diretto",txt:"Qualcuno è giù ma io sono carico. Provo a trascinare anche gli altri.",ef:{m:6,p:4,t:-2}},
  {tone:"umile",txt:"Ci sono alti e bassi normali. L'importante è non mollare mai come gruppo.",ef:{m:4,p:3,t:6}},
]},
{ctx:["weekly"],y:1,q:"Hai un rituale pre-partita? Ce lo racconti.",a:[
  {tone:"diplomatico",txt:"Preferisco tenerlo privato. Ogni rituale è personale. Mi aiuta a concentrarmi.",ef:{m:3,p:4,t:3}},
  {tone:"diretto",txt:"Mi carico con la musica e visualizzo i momenti chiave. Arrivo sempre pronto.",ef:{m:5,p:5,t:-1}},
  {tone:"umile",txt:"Prego e penso alla famiglia. Mi dà la pace giusta per entrare in campo.",ef:{m:4,p:5,t:4}},
]},
{ctx:["weekly"],q:"Qual è il giocatore avversario che ti ha impressionato di più quest'anno?",a:[
  {tone:"diplomatico",txt:"Ci sono tanti campioni in questa lega. Ogni settimana affronti qualità altissima.",ef:{m:3,p:3,t:4}},
  {tone:"diretto",txt:"Nessuno mi ha impressionato al punto da sentirmi inferiore. Sono competitivo.",ef:{m:6,p:3,t:-4}},
  {tone:"umile",txt:"Diversi. Mi piace imparare dagli avversari forti. Ogni sfida è una lezione.",ef:{m:3,p:4,t:5}},
]},
{ctx:["weekly"],q:"Come vedi la tua evoluzione tattica nell'ultimo anno?",a:[
  {tone:"diplomatico",txt:"Migliorata. Il mister e lo staff mi hanno aiutato a capire meglio il gioco.",ef:{m:4,p:3,t:7}},
  {tone:"diretto",txt:"Molto. Sono più completo e versatile. Posso giocare in più ruoli con efficacia.",ef:{m:7,p:5,t:-2}},
  {tone:"umile",txt:"Ci lavoro ogni giorno. C'è ancora molto da imparare ma sento i progressi.",ef:{m:3,p:3,t:8}},
]},
{ctx:["weekly"],q:"Sogni di vincere un trofeo importante con {club}?",a:[
  {tone:"diplomatico",txt:"Certo. Ogni giocatore vuole vincere. Lavoriamo per questo obiettivo insieme.",ef:{m:6,p:5,t:6}},
  {tone:"diretto",txt:"Non sogno, programmo. Darò tutto per portare un trofeo qui. Lo voglio.",ef:{m:8,p:6,t:-2}},
  {tone:"umile",txt:"Sarebbe bellissimo. Ma ci vuole il contributo di tutti, non solo il mio.",ef:{m:5,p:5,t:7}},
]},
{ctx:["weekly"],q:"Come gestisci le aspettative dei tifosi quando sono molto alte?",a:[
  {tone:"diplomatico",txt:"Con rispetto. Le loro aspettative mi motivano e cerco di non deluderle.",ef:{m:4,p:6,t:4}},
  {tone:"diretto",txt:"Le aspettative alte sono il mio pane. Sono un giocatore che ama le grandi sfide.",ef:{m:7,p:6,t:-3}},
  {tone:"umile",txt:"Cerco di non pensarci troppo. Me ne faccio una responsabilità sana, non un peso.",ef:{m:3,p:5,t:5}},
]},
{ctx:["weekly"],y:1,q:"Cosa significa per te indossare questa maglia?",a:[
  {tone:"diplomatico",txt:"È un onore e una responsabilità. Rappresento il club e i suoi tifosi ogni giorno.",ef:{m:5,p:7,t:6}},
  {tone:"diretto",txt:"Molto. E voglio che questa maglia significhi qualcosa di ancora più grande grazie a me.",ef:{m:7,p:7,t:-2}},
  {tone:"umile",txt:"È un privilegio. Non lo do mai per scontato. Ogni partita potrebbe essere l'ultima.",ef:{m:5,p:7,t:6}},
]},
{ctx:["weekly"],cond:_statusOk453/* [7.454.0] un punto di riferimento lo si diventa */,q:"Parliamo di leadership. Ti senti un punto di riferimento nello spogliatoio?",a:[
  {tone:"diplomatico",txt:"Cerco di esserlo. Con l'esempio prima di tutto. Le parole vengono dopo.",ef:{m:5,p:5,t:7}},
  {tone:"diretto",txt:"Sì. I compagni mi cercano nei momenti difficili. Questo mi inorgoglisce.",ef:{m:8,p:6,t:-3}},
  {tone:"umile",txt:"Non so. Cerco di fare il mio lavoro bene e sperare che sia d'ispirazione.",ef:{m:4,p:4,t:8}},
]},
{ctx:["weekly"],q:"Il calcio giovanile ti ha preparato bene per il professionismo?",a:[
  {tone:"diplomatico",txt:"Sì, tantissimo. I sacrifici fatti da giovane sono la base di tutto quello che sono.",ef:{m:4,p:4,t:5}},
  {tone:"diretto",txt:"In parte. Il salto è enorme. Ma avevo le qualità per farcela e ce l'ho fatta.",ef:{m:6,p:4,t:-2}},
  {tone:"umile",txt:"Mi ha dato le basi. Poi ogni giorno imparo qualcosa di nuovo dai professionisti.",ef:{m:3,p:4,t:7}},
]},
{ctx:["weekly"],y:1,q:"Come definiresti la tua stagione finora in una parola?",a:[
  {tone:"diplomatico",txt:"'Crescita'. Ogni settimana mi sento più parte di questo gruppo fantastico.",ef:{m:5,p:4,t:6}},
  {tone:"diretto",txt:"'Dominante'. Quando sono in campo faccio la differenza. I numeri lo provano.",ef:{m:9,p:7,t:-5}},
  {tone:"umile",txt:"'Lavoro'. Non mi accontento mai. C'è sempre un aspetto da migliorare.",ef:{m:3,p:3,t:9}},
]},
{ctx:["weekly"],y:1,q:"Qual è la più grande qualità del vostro allenatore?",a:[
  {tone:"diplomatico",txt:"Sa motivare il gruppo e ha una chiarezza tattica invidiabile. Lo rispettiamo molto.",ef:{m:4,p:3,t:10}},
  {tone:"diretto",txt:"Capisce i giocatori forti e li valorizza. Con me ha fatto un ottimo lavoro.",ef:{m:6,p:4,t:2}},
  {tone:"umile",txt:"La sua pazienza con noi. Sa aspettare i risultati del suo lavoro. È un maestro.",ef:{m:3,p:3,t:10}},
]},
{ctx:["weekly"],y:1,q:"C'è un compagno che ti ha sorpreso positivamente quest'anno?",a:[
  {tone:"diplomatico",txt:"Diversi. Il livello della rosa è più alto di quello che si dice dall'esterno.",ef:{m:4,p:3,t:5}},
  {tone:"diretto",txt:"Qualcuno si è avvicinato al mio livello. È una bella competizione interna.",ef:{m:6,p:3,t:-4}},
  {tone:"umile",txt:"Sì. Ho imparato molto da alcuni compagni. Il calcio è scambio continuo.",ef:{m:3,p:3,t:6}},
]},
{ctx:["weekly"],q:"Come descrivi il campionato in cui giochi quest'anno?",a:[
  {tone:"diplomatico",txt:"Molto competitivo. Non ci sono partite facili. Ogni gara richiede il massimo.",ef:{m:3,p:3,t:4}},
  {tone:"diretto",txt:"Di alto livello. E io sono tra i più forti. I risultati lo confermano.",ef:{m:7,p:5,t:-4}},
  {tone:"umile",txt:"Tosto. Mi ha costretto a crescere più velocemente. È stata una grande scuola.",ef:{m:3,p:3,t:6}},
]},
{ctx:["weekly"],q:"Hai un messaggio per i giovani che vogliono diventare calciatori professionisti?",a:[
  {tone:"diplomatico",txt:"Lavorate, siate pazienti e non mollate mai. Il talento da solo non basta.",ef:{m:5,p:7,t:4}},
  {tone:"diretto",txt:"Siate ambiziosi. Sognate in grande e lavorate come nessun altro. Io l'ho fatto.",ef:{m:7,p:8,t:-2}},
  {tone:"umile",txt:"Io ho ancora tanto da imparare: ascoltate chi vi allena e restate umili.",ef:{m:4,p:7,t:5}},
]},
{ctx:["weekly"],q:"Come ti prepari psicologicamente per i momenti ad alta pressione in partita?",a:[
  {tone:"diplomatico",txt:"Con la routine e la fiducia nel lavoro fatto. Quando arrivo lì sono pronto.",ef:{m:4,p:3,t:5}},
  {tone:"diretto",txt:"Non mi preparo: sono già pronto. La pressione mi esalta, non mi blocca.",ef:{m:8,p:5,t:-3}},
  {tone:"umile",txt:"Cerco la calma. Respiro, penso al gesto tecnico. Niente di più.",ef:{m:3,p:3,t:6}},
]},
{ctx:["weekly"],q:"Parliamo di social media. Come gestisci la tua presenza online?",a:[
  {tone:"diplomatico",txt:"Con cura. Voglio dare un'immagine professionale. Il campo rimane la mia priorità.",ef:{m:3,p:5,t:3}},
  {tone:"diretto",txt:"Sono diretto anche lì. Mi esprimo liberamente. I miei follower lo apprezzano.",ef:{m:5,p:7,t:-4}},
  {tone:"umile",txt:"Con parsimonia. Preferisco che parlino le mie prestazioni, non i miei post.",ef:{m:2,p:4,t:5}},
]},
// === CONTRATTO ===
{ctx:["contract"],q:"Il tuo contratto scade tra poco. Hai già parlato con il club?",a:[
  {tone:"diplomatico",txt:"Ci sono dialoghi in corso. Sono fiducioso che si troverà un accordo positivo.",ef:{m:3,p:3,t:5,v:0.10}},
  {tone:"diretto",txt:"Voglio restare ma a condizioni adeguate al mio valore. Sono realista.",ef:{m:5,p:4,t:-4,v:0.15}},
  {tone:"umile",txt:"Sono felice qui. Se il club vorrà ancora me, sarò orgoglioso di rinnovare.",ef:{m:3,p:4,t:7,v:0.05}},
]},
{ctx:["contract"],q:"Ci sono offerte da altri club. Come stai gestendo la situazione?",a:[
  {tone:"diplomatico",txt:"La mia priorità è {club}. Le trattative le lascio gestire al mio agente.",ef:{m:2,p:3,t:6,v:0.10}},
  {tone:"diretto",txt:"Le offerte ci sono e sono significative. Valuterò tutto prima di decidere.",ef:{m:5,p:5,t:-6,v:0.20}},
  {tone:"umile",txt:"Non mi distraggo. Penso solo al campo. Il futuro si vedrà a tempo debito.",ef:{m:2,p:3,t:5,v:0.05}},
]},
{ctx:["contract"],q:"Soldi o ambizione? Cosa pesa di più nella scelta del club?",a:[
  {tone:"diplomatico",txt:"L'equilibrio tra i due. Un progetto ambizioso in un ambiente sano. Conta tutto.",ef:{m:4,p:4,t:5,v:0.05}},
  {tone:"diretto",txt:"Voglio entrambi. Merito un ingaggio top E un club che vinca. Non devo scegliere.",ef:{m:6,p:5,t:-4,v:0.15}},
  {tone:"umile",txt:"Il progetto sportivo. I soldi vengono con le prestazioni. Prima la crescita.",ef:{m:4,p:5,t:7,v:0.05}},
]},
{ctx:["contract"],q:"Senti di dover guadagnare di più rispetto ad ora?",a:[
  {tone:"diplomatico",txt:"Il mercato parla da solo. Se le prestazioni lo giustificano, è legittimo.",ef:{m:3,p:2,t:2,v:0.10}},
  {tone:"diretto",txt:"Assolutamente sì. Il mio rendimento merita un contratto ai vertici della rosa.",ef:{m:5,p:3,t:-5,v:0.20}},
  {tone:"umile",txt:"Non è la mia priorità. Voglio solo giocare bene e vincere. Il resto viene da sé.",ef:{m:3,p:3,t:7}},
]},
{ctx:["contract"],q:"Resterai al club anche in caso di retrocessione o cambierai aria?",a:[
  {tone:"diplomatico",txt:"È uno scenario che non voglio considerare. L'obiettivo è restare in alto.",ef:{m:1,p:2,t:4}},
  {tone:"diretto",txt:"Dipende dal progetto. Non posso permettermi di giocare a certi livelli per il mio sviluppo.",ef:{m:3,p:1,t:-5,v:0.10}},
  {tone:"umile",txt:"Sono leale. Se il club crede in me, ci sarò anche nei momenti difficili.",ef:{m:2,p:4,t:9}},
]},
{ctx:["contract"],q:"La fedeltà al club conta ancora nel calcio moderno?",a:[
  {tone:"diplomatico",txt:"Conta eccome. I tifosi apprezzano chi resta nei momenti difficili. È un valore.",ef:{m:4,p:6,t:5}},
  {tone:"diretto",txt:"Il calcio è un lavoro. La fedeltà deve essere reciproca. Non solo del giocatore.",ef:{m:5,p:3,t:-3,v:0.10}},
  {tone:"umile",txt:"Per me conta molto. Ho un debito di riconoscenza con chi mi ha dato fiducia.",ef:{m:4,p:6,t:8}},
]},
// === INIZIO STAGIONE ===
{ctx:["season_start"],q:"Quali sono le tue ambizioni per questa nuova stagione?",a:[
  {tone:"diplomatico",txt:"Contribuire al massimo agli obiettivi della squadra. Ogni anno voglio fare meglio.",ef:{m:6,p:4,t:6,f:3}},
  {tone:"diretto",txt:"Più gol, più assist, più trofei. Ho una fame enorme. Questa sarà la mia stagione.",ef:{m:9,p:7,t:-3,f:4}},
  {tone:"umile",txt:"Crescere come giocatore e aiutare la squadra. Obiettivi ambiziosi ma realistici.",ef:{m:4,p:4,t:8,f:3}},
]},
{ctx:["season_start"],q:"Come ti sei trovato in preparazione? Ti senti pronto?",a:[
  {tone:"diplomatico",txt:"Preparazione intensa e produttiva. Il gruppo ha lavorato benissimo. Siamo pronti.",ef:{m:5,p:3,t:6,f:4}},
  {tone:"diretto",txt:"Fisicamente sono al top. Non vedo l'ora di iniziare. Ho una fame di gol impressionante.",ef:{m:8,p:5,t:-2,f:5}},
  {tone:"umile",txt:"Mi sono impegnato molto. Non so se sono pronto al 100%, ma darò tutto.",ef:{m:3,p:3,t:8,f:3}},
]},
{ctx:["season_start"],q:"Ci sono nuovi arrivi in rosa. Come li accogli?",a:[
  {tone:"diplomatico",txt:"Con grande apertura. Più qualità abbiamo, meglio è per tutti.",ef:{m:4,p:3,t:6}},
  {tone:"diretto",txt:"Concorrenza benvenuta. Sono sicuro di restare tra i migliori. Stimola.",ef:{m:6,p:4,t:-3}},
  {tone:"umile",txt:"Con piacere. Imparare dai nuovi arrivati è sempre un'opportunità.",ef:{m:3,p:3,t:7}},
]},
{ctx:["season_start"],q:"Quali obiettivi collettivi ha la squadra per questa stagione?",a:[
  {tone:"diplomatico",txt:"Il mister è chiaro: lottare per le prime posizioni. E ci crediamo davvero.",ef:{m:5,p:4,t:7}},
  {tone:"diretto",txt:"Vogliamo vincere qualcosa di importante. Abbiamo la rosa per farlo.",ef:{m:8,p:6,t:-2}},
  {tone:"umile",txt:"Migliorare rispetto all'anno scorso e lottare. Poi vedremo dove arriviamo.",ef:{m:4,p:4,t:7}},
]},
// === FINE STAGIONE ===
{ctx:["season_end"],q:"Come valuti la tua stagione in modo onesto?",a:[
  {tone:"diplomatico",txt:"Con luci e ombre come ogni stagione. Ma sono soddisfatto della crescita.",ef:{m:4,p:4,t:5}},
  {tone:"diretto",txt:"Ottima personalmente. I miei numeri parlano chiaro. Sono tra i migliori.",ef:{m:8,p:7,t:-4}},
  {tone:"umile",txt:"Ho dato il massimo. Potevo fare meglio in alcuni momenti. C'è ancora da lavorare.",ef:{m:3,p:3,t:8}},
]},
{ctx:["season_end"],q:"Cosa porterai con te di questa stagione?",a:[
  {tone:"diplomatico",txt:"L'esperienza e la crescita. Ogni stagione lascia qualcosa di prezioso.",ef:{m:5,p:4,t:5}},
  {tone:"diretto",txt:"I gol, gli assist e la conferma che sono tra i migliori a questo livello.",ef:{m:8,p:6,t:-3}},
  {tone:"umile",txt:"Le lezioni apprese. Ogni errore mi ha reso più forte. Non buttare via niente.",ef:{m:4,p:4,t:7}},
]},
{ctx:["season_end"],q:"Che obiettivo ti poni per la prossima stagione?",a:[
  {tone:"diplomatico",txt:"Alzare ulteriormente il livello. Personale e collettivo. Ogni anno +1.",ef:{m:6,p:4,t:6,f:3}},
  {tone:"diretto",txt:"Dominare. Voglio essere il migliore della lega. L'anno prossimo sarà il mio.",ef:{m:10,p:7,t:-4,f:4}},
  {tone:"umile",txt:"Lavorare sulle debolezze emerse quest'anno. Voglio essere più completo.",ef:{m:4,p:4,t:8,f:3}},
]},
{ctx:["season_end"],q:"La stagione finisce. Cosa dirai ai tifosi?",a:[
  {tone:"diplomatico",txt:"Grazie per ogni singolo momento. Senza di voi questo viaggio sarebbe vuoto.",ef:{m:5,p:9,t:5}},
  {tone:"diretto",txt:"Abbiamo dato tutto. La prossima stagione sarà ancora meglio. Restate con noi.",ef:{m:7,p:8,t:-1}},
  {tone:"umile",txt:"Scuse per i momenti negativi e grazie per quelli positivi. Vi siamo grati.",ef:{m:4,p:9,t:5}},
]},
// === GIOVANE ===
{ctx:["youth","u18"],q:"Sei giovane e già titolare. Come gestisci questa responsabilità?",a:[
  {tone:"diplomatico",txt:"Con umiltà e rispetto. Ascolto i più esperti e cerco di imparare ogni giorno.",ef:{m:4,p:5,t:8}},
  {tone:"diretto",txt:"La gestisco bene perché sono pronto. L'età non conta, contano le prestazioni.",ef:{m:7,p:6,t:-4}},
  {tone:"umile",txt:"Non è facile. Cerco di non sentire il peso e di giocare con la testa libera.",ef:{m:3,p:4,t:8}},
]},
{ctx:["youth","u18"],q:"Cosa ti distingue dai coetanei con cui hai giocato?",a:[
  {tone:"diplomatico",txt:"Forse la dedizione. Ho sempre sacrificato molto per il calcio.",ef:{m:4,p:4,t:6}},
  {tone:"diretto",txt:"La qualità tecnica e la mentalità vincente. Non mi accontento mai.",ef:{m:8,p:6,t:-4}},
  {tone:"umile",txt:"Non lo so. Forse la fortuna di avere le persone giuste intorno.",ef:{m:3,p:4,t:7}},
]},
{ctx:["youth"],q:"Sei una delle promesse più seguite del campionato. Come ti senti?",a:[
  {tone:"diplomatico",txt:"Onorato ma concentrato. Le etichette non mi interessano, mi interessa giocare bene.",ef:{m:5,p:6,t:5}},
  {tone:"diretto",txt:"È solo l'inizio. Diventerò uno dei migliori del mondo, non solo una promessa.",ef:{m:9,p:7,t:-4}},
  {tone:"umile",txt:"Cerco di non pensarci. Ogni settimana mi alleno come se dovessi guadagnarmi tutto.",ef:{m:4,p:5,t:8}},
]},
{ctx:["youth"],q:"I veterani della squadra ti hanno dato consigli preziosi?",a:[
  {tone:"diplomatico",txt:"Tantissimi. Ho molto da imparare da loro. È un privilegio giocare insieme.",ef:{m:4,p:4,t:8}},
  {tone:"diretto",txt:"Qualcuno sì. Ma ho anche qualcosa da insegnare io. Non sono solo un allievo.",ef:{m:6,p:4,t:-4}},
  {tone:"umile",txt:"Ogni giorno imparo da loro. Cerco di assorbire tutto come una spugna.",ef:{m:3,p:4,t:9}},
]},
// === VETERANO ===
{ctx:["veteran"],q:"Quanti anni ancora ti vedi giocare ad alto livello?",a:[
  {tone:"diplomatico",txt:"Non lo so. Finché il corpo regge e la testa vuole. Non mi pongo limiti.",ef:{m:5,p:5,t:4}},
  {tone:"diretto",txt:"Ancora molti. Mi curo benissimo. Sono più forte di molti giovani che conosco.",ef:{m:8,p:5,t:-3}},
  {tone:"umile",txt:"Anno dopo anno. Non programmo troppo. Ascolto il corpo e il cuore.",ef:{m:4,p:5,t:5}},
]},
{ctx:["veteran"],q:"Cosa diresti a te stesso di vent'anni fa?",a:[
  {tone:"diplomatico",txt:"Di godersi ogni momento. La carriera passa in fretta. Ogni partita è un dono.",ef:{m:6,p:6,t:4}},
  {tone:"diretto",txt:"Che avevo tutte le qualità per arrivare ancora più in alto. Forse ho fatto meno del potenziale.",ef:{m:4,p:4,t:-1}},
  {tone:"umile",txt:"Di essere ancora più umile e paziente. I frutti del lavoro arrivano sempre.",ef:{m:5,p:6,t:6}},
]},
{ctx:["veteran"],q:"Il calcio è cambiato da quando hai iniziato?",a:[
  {tone:"diplomatico",txt:"Molto. Più veloce, più fisico, più tattico. Ma i fondamentali restano gli stessi.",ef:{m:4,p:5,t:4}},
  {tone:"diretto",txt:"Sì, ma mi sono adattato. I migliori si adattano sempre. Io sono ancora qui.",ef:{m:7,p:5,t:-3}},
  {tone:"umile",txt:"Enormemente. Ogni generazione ha la sua mentalità. Cerco di capire e adattarmi.",ef:{m:4,p:5,t:5}},
]},
{ctx:["veteran"],q:"Come trasmetti la tua esperienza ai più giovani della rosa?",a:[
  {tone:"diplomatico",txt:"Con l'esempio prima di tutto. Le parole contano meno di ciò che fai in campo.",ef:{m:5,p:5,t:7}},
  {tone:"diretto",txt:"Dico loro cosa non fare. Ho fatto molti errori, meglio che non li ripetano.",ef:{m:6,p:5,t:2}},
  {tone:"umile",txt:"Condivido la mia esperienza con chi vuole ascoltare. Non impongo nulla.",ef:{m:4,p:5,t:8}},
]},
// === BUONA FORMA ===
{ctx:["good_form","win"],q:"Sei nel momento di forma migliore della stagione. Qual è il segreto?",a:[
  {tone:"diplomatico",txt:"Lavoro, riposo e un ambiente positivo. La squadra mi supporta alla grande.",ef:{m:6,p:5,t:6,f:3}},
  {tone:"diretto",txt:"Finalmente esprimo tutto il mio potenziale. Era solo questione di tempo.",ef:{m:10,p:8,t:-4,f:4}},
  {tone:"umile",txt:"Mi sento bene e cerco di trasformarlo in gioco. Non voglio sprecare questo momento.",ef:{m:5,p:5,t:7,f:3}},
]},
{ctx:["good_form"],q:"Come mantieni questa continuità di rendimento?",a:[
  {tone:"diplomatico",txt:"Routine, concentrazione e umiltà. Ogni partita come se fosse la prima.",ef:{m:5,p:4,t:6,f:2}},
  {tone:"diretto",txt:"Sono un professionista serio. La continuità è il frutto del mio lavoro costante.",ef:{m:8,p:6,t:-3,f:3}},
  {tone:"umile",txt:"Non so quanto durerà. Cerco di non pensarci e di godermi ogni momento.",ef:{m:4,p:4,t:7,f:2}},
]},
{ctx:["good_form"],q:"Con questo rendimento, ti senti pronto per un palcoscenico più grande?",a:[
  {tone:"diplomatico",txt:"Mi concentro su {club}. Se arriva qualcosa di importante, ci penserò a tempo debito.",ef:{m:5,p:5,t:5,v:0.10}},
  {tone:"diretto",txt:"Assolutamente. Sono pronto per qualsiasi sfida. Questo è il mio livello naturale.",ef:{m:9,p:8,t:-5,v:0.20}},
  {tone:"umile",txt:"Ogni giorno sono qui. Non so cosa mi riserva il futuro. Penso a oggi.",ef:{m:3,p:4,t:6,v:0.05}},
]},
// === FORMA BASSA ===
{ctx:["bad_form","loss"],q:"Stai attraversando un periodo di forma non brillante. Come spieghi il calo?",a:[
  {tone:"diplomatico",txt:"Ogni giocatore ha momenti difficili. Sto lavorando per ritrovare la condizione.",ef:{m:-1,p:1,t:5}},
  {tone:"diretto",txt:"Non è un calo di forma, è un momento. Tornerò ai miei livelli presto. Ne sono sicuro.",ef:{m:3,p:2,t:-4}},
  {tone:"umile",txt:"Non lo so esattamente. Analizzo insieme al mister. Sto lavorando per migliorare.",ef:{m:-1,p:1,t:7}},
]},
{ctx:["bad_form"],q:"Come stai lavorando per ritrovare il tuo miglior livello?",a:[
  {tone:"diplomatico",txt:"Con il mister e lo staff tecnico. Analizzo gli errori e lavoro sulle lacune.",ef:{m:1,p:2,t:7}},
  {tone:"diretto",txt:"Da solo, intensamente. Non ho bisogno che mi dicano cosa fare. Lo so.",ef:{m:3,p:2,t:-5}},
  {tone:"umile",txt:"Ascoltando il mister e facendo il doppio del lavoro. Non mi arrendere mai.",ef:{m:1,p:2,t:8}},
]},
{ctx:["bad_form"],q:"Le critiche dei media ti aiutano o ti disturbano in questo momento?",a:[
  {tone:"diplomatico",txt:"Cerco di prendere il costruttivo e ignorare il resto. Non è sempre facile.",ef:{m:0,p:1,t:4}},
  {tone:"diretto",txt:"Non leggo i giornali. Le critiche le sento solo dal mister. Gli altri non contano.",ef:{m:3,p:-1,t:-2}},
  {tone:"umile",txt:"Le accetto. Quando non rendo devo aspettarmi le critiche. Fa parte del lavoro.",ef:{m:-1,p:2,t:6}},
]},
// === MORALE BASSO ===
{ctx:["low_morale"],q:"Sembra un periodo difficile per te. Come stai mentalmente?",a:[
  {tone:"diplomatico",txt:"Ho momenti difficili come tutti. Ma il lavoro è la terapia migliore.",ef:{m:2,p:2,t:5}},
  {tone:"diretto",txt:"Non sono al massimo, ma questo mi fa arrabbiare nel senso buono. Reagisco.",ef:{m:4,p:2,t:-3}},
  {tone:"umile",txt:"Non è un periodo semplice. Ma so che passerà. Mi fido del processo.",ef:{m:2,p:2,t:6}},
]},
{ctx:["low_morale"],q:"Come trovi motivazione nei momenti difficili della carriera?",a:[
  {tone:"diplomatico",txt:"Penso alla famiglia, ai tifosi, ai compagni. Non si può mollare quando gli altri contano su di te.",ef:{m:3,p:4,t:5}},
  {tone:"diretto",txt:"La motivazione non mi manca mai. Sono un guerriero. I momenti difficili mi irrobustiscono.",ef:{m:5,p:3,t:-3}},
  {tone:"umile",txt:"Torno alle origini. Perché ho iniziato. Quella passione infantile non finisce mai.",ef:{m:4,p:4,t:6}},
]},
// === ALTA POPOLARITÀ ===
{ctx:["high_popularity"],q:"Sei diventato un idolo per i tifosi. Come vivi questa fama?",a:[
  {tone:"diplomatico",txt:"Con responsabilità. Essere amato dai tifosi è un privilegio, non un diritto.",ef:{m:5,p:8,t:4}},
  {tone:"diretto",txt:"È meritato. Lavoro duro per dare emozioni. Sono contento che lo riconoscano.",ef:{m:7,p:8,t:-3}},
  {tone:"umile",txt:"Mi imbarazza un po'. Cerco di essere degno di questa fiducia ogni partita.",ef:{m:4,p:9,t:5}},
]},
{ctx:["high_popularity"],q:"Ricevi molti messaggi dai tifosi. Cosa ti scrivono più spesso?",a:[
  {tone:"diplomatico",txt:"Parole di supporto e affetto. Mi danno energia straordinaria. Li ringrazierò sempre.",ef:{m:6,p:7,t:3}},
  {tone:"diretto",txt:"Mi ringraziano per le emozioni. È il motivo per cui gioco a calcio.",ef:{m:7,p:7,t:-1}},
  {tone:"umile",txt:"Messaggi bellissimi che mi commuovono. Sono loro l'energia di cui ho bisogno.",ef:{m:5,p:8,t:4}},
]},
// === FIDUCIA ALLENATORE ALTA ===
{ctx:["high_trust"],q:"Il mister si fida ciecamente di te. Come ricambi questa fiducia?",a:[
  {tone:"diplomatico",txt:"Con il lavoro, la dedizione e il rispetto per le sue scelte tattiche.",ef:{m:5,p:4,t:9}},
  {tone:"diretto",txt:"Con le prestazioni. È il miglior modo per ricambiare. E lo faccio ogni domenica.",ef:{m:8,p:5,t:2}},
  {tone:"umile",txt:"Non do mai per scontata la sua fiducia. Ogni giorno cerco di meritarla.",ef:{m:4,p:4,t:10}},
]},
// === FIDUCIA ALLENATORE BASSA ===
{ctx:["low_trust"],q:"Sembra che il mister ti preferisca altri. Come ti senti?",a:[
  {tone:"diplomatico",txt:"Rispetto le sue scelte. Quando gioco devo fare capire che merito il posto.",ef:{m:-2,p:1,t:4}},
  {tone:"diretto",txt:"Non sono d'accordo con le sue scelte. Ho le qualità per giocare titolare sempre.",ef:{m:2,p:-1,t:-8}},
  {tone:"umile",txt:"Devo meritare di più la sua fiducia. Lavoro per conquistarmela partita dopo partita.",ef:{m:-1,p:1,t:7}},
]},
{ctx:["low_trust"],q:"Come gestisci il fatto di non essere sempre titolare?",a:[
  {tone:"diplomatico",txt:"Con professionalità. Mi tengo pronto. Quando entro voglio fare la differenza.",ef:{m:-1,p:2,t:5}},
  {tone:"diretto",txt:"Male, sinceramente. Merito più spazio. Dirò al mister quello che penso.",ef:{m:2,p:-1,t:-7}},
  {tone:"umile",txt:"Con la testa bassa. Lavoro in silenzio e aspetto il mio momento. Arriverà.",ef:{m:-1,p:2,t:8}},
]},
// === TOP SCORER ===
{ctx:["top_scorer","win"],cond:(p,v)=>{try{if(v&&v.matchResult&&v.matchResult.context&&v.matchResult.context!=="career")return false;if(typeof generateLeagueScorers!=="function")return true;const sc=generateLeagueScorers(p);return !!(sc&&sc.length&&sc[0]&&sc[0].isPlayer);}catch(e){return false;}},/* [7.164.0 deferito M5] «capocannoniere AL MOMENTO» solo se sei DAVVERO 1° nella classifica marcatori di lega (e la gara era di campionato) */q:"Capocannoniere del campionato al momento. Ci punti davvero?",a:[
  {tone:"diplomatico",txt:"Non ci penso. Preferisco che la squadra vinca. I gol arrivano di conseguenza.",ef:{m:5,p:5,t:6}},
  {tone:"diretto",txt:"Certo. Voglio essere il migliore realizzatore. È un riconoscimento che merito.",ef:{m:9,p:8,t:-4}},
  {tone:"umile",txt:"Non è una priorità. Se arriva in modo naturale, ben venga. Prima il collettivo.",ef:{m:4,p:5,t:7}},
]},
// === PRO STATUS ===
{ctx:["pro"],q:"Come vivi la transizione dal calcio giovanile al professionismo?",a:[
  {tone:"diplomatico",txt:"È stata la sfida più bella. L'intensità è diversa ma mi sono adattato.",ef:{m:4,p:4,t:5}},
  {tone:"diretto",txt:"La aspettavo da sempre. Ero pronto. Il salto è grande ma io sono più grande.",ef:{m:8,p:6,t:-3}},
  {tone:"umile",txt:"Imparando ogni giorno. Il professionismo ti insegna molto in poco tempo.",ef:{m:3,p:4,t:8}},
]},
// === WIN - extra ===
{ctx:["win","good_form"],q:"Con questa forma smagliante, il mercato estivo si scalda. Ne sei consapevole?",a:[
  {tone:"diplomatico",txt:"Non ne so nulla. Sono concentrato su {club} e sulla stagione. Il resto non esiste.",ef:{m:4,p:5,t:6,v:0.10}},
  {tone:"diretto",txt:"L'interesse è logico quando giochi così. Ma ora sono qui e voglio vincere qualcosa.",ef:{m:7,p:7,t:-4,v:0.20}},
  {tone:"umile",txt:"Penso solo al prossimo allenamento. Il mercato è lontano. Ora c'è solo {club}.",ef:{m:3,p:4,t:7,v:0.05}},
]},
// === LOSS - extra ===
{ctx:["loss","bad_form"],q:"Sconfitta e forma calante. È il momento più difficile della tua stagione?",a:[
  {tone:"diplomatico",txt:"Sì, è un momento difficile. Ma sono professionista. Rialzo la testa e lavoro.",ef:{m:-2,p:1,t:5}},
  {tone:"diretto",txt:"Ho passato di peggio. Non si tratta di forma ma di un momento. Tornerò forte.",ef:{m:2,p:2,t:-3}},
  {tone:"umile",txt:"Forse sì. Ma nei momenti difficili si capisce il carattere. Non mi arrendo.",ef:{m:-1,p:2,t:7}},
]},
// === WEEKLY - extra ===
{ctx:["weekly"],y:1,q:"Preferisci giocare a casa o in trasferta?",a:[
  {tone:"diplomatico",txt:"A casa l'energia dei tifosi è speciale. Ma so vincere anche fuori. Dipende.",ef:{m:3,p:4,t:3}},
  {tone:"diretto",txt:"Mi esalto in trasferta. Il silenzio ostile mi motiva ancora di più.",ef:{m:6,p:4,t:-2}},
  {tone:"umile",txt:"Dove gioco, gioco al meglio. L'importante è essere utile in qualsiasi situazione.",ef:{m:3,p:3,t:5}},
]},
{ctx:["weekly"],q:"C'è qualcosa che cambieresti del calcio moderno?",a:[
  {tone:"diplomatico",txt:"Più rispetto per i valori originali del gioco. Ma il calcio evolve e dobbiamo stare al passo.",ef:{m:3,p:4,t:3}},
  {tone:"diretto",txt:"Meno teatranti e più giocatori veri. Il calcio deve tornare ad essere sport.",ef:{m:5,p:5,t:-2}},
  {tone:"umile",txt:"Non mi permetto di giudicare. Sono piccolo davanti alla storia del calcio.",ef:{m:2,p:3,t:5}},
]},
{ctx:["weekly"],q:"Cosa ti ha sorpreso di più del calcio professionistico rispetto al calcio giovanile?",a:[
  {tone:"diplomatico",txt:"La intensità mentale. Non è solo fisico. Ogni giorno è una sfida psicologica.",ef:{m:3,p:3,t:5}},
  {tone:"diretto",txt:"Quanto sia diverso in realtà. Molti non reggono il salto. Io l'ho fatto.",ef:{m:6,p:4,t:-3}},
  {tone:"umile",txt:"La professionalità di tutti. Anche il più piccolo dettaglio conta enormemente.",ef:{m:3,p:3,t:7}},
]},
{ctx:["weekly"],y:1,q:"Che musica ascolti per caricarti prima delle partite?",a:[
  {tone:"diplomatico",txt:"Dipende dall'umore. A volte ritmo, a volte calma. L'importante è entrare nel giusto stato.",ef:{m:4,p:5,t:3}},
  {tone:"diretto",txt:"Roba che pompa l'adrenalina. Entro in campo come una macchina da guerra.",ef:{m:6,p:5,t:-2}},
  {tone:"umile",txt:"Qualcosa che mi riporta alle origini. Mi ricorda perché amo questo sport.",ef:{m:4,p:5,t:4}},
]},
// === EXTRA WIN ===
{ctx:["win"],q:"Vittoria dopo una settimana di polemiche. Come ti senti ora?",a:[
  {tone:"diplomatico",txt:"Il campo è l'unica risposta vera. Felice di aver dimostrato il nostro valore.",ef:{m:7,p:6,t:5}},
  {tone:"diretto",txt:"Esatto. Chi ha detto che non siamo forti può ricredersi. Noi parliamo con i fatti.",ef:{m:10,p:7,t:-4}},
  {tone:"umile",txt:"Sono contento ma non mi sento in debito con nessuno. Si lavora e basta.",ef:{m:5,p:5,t:7}},
]},
{ctx:["win"],q:"Questa vittoria rafforza la tua posizione in squadra?",a:[
  {tone:"diplomatico",txt:"Non penso in questi termini. Lavoro per la squadra, non per me stesso.",ef:{m:4,p:3,t:8}},
  {tone:"diretto",txt:"Dimostro ogni partita chi sono. Chi aveva dubbi adesso ha le risposte.",ef:{m:9,p:6,t:-5}},
  {tone:"umile",txt:"Spero di aver contribuito. Il posto si guadagna ogni giorno, non con una sola gara.",ef:{m:4,p:4,t:9}},
]},
{ctx:["win"],q:"Il vostro mister ha esaltato la tua duttilità tattica. Ti sorprende?",a:[
  {tone:"diplomatico",txt:"Il mister sa esaltare le caratteristiche di ogni giocatore. Lo ringrazio.",ef:{m:5,p:4,t:10}},
  {tone:"diretto",txt:"Sono un giocatore completo. Posso fare più cose bene. Non mi sorprende.",ef:{m:8,p:5,t:-2}},
  {tone:"umile",txt:"Mi impegno a migliorare su tutto. Il mister mi vede lavorare ogni giorno.",ef:{m:4,p:4,t:9}},
]},
{ctx:["win"],cond:(p,v)=>!!(v&&v.matchResult&&(v.matchResult.assists||0)>=3),/* [7.161.0 A1] numero preciso ⇒ dev'essere vero */q:"Tre assist oggi, il massimo stagionale. È la tua partita migliore?",a:[
  {tone:"diplomatico",txt:"Una buona giornata. Ma ho ancora margini di miglioramento importanti.",ef:{m:6,p:6,t:6}},
  {tone:"diretto",txt:"Forse sì. Ero ovunque. Visione, tecnica, timing. Tutto è andato alla perfezione.",ef:{m:11,p:9,t:-4}},
  {tone:"umile",txt:"I compagni hanno finalizzato benissimo. Il merito è condiviso, non solo mio.",ef:{m:5,p:6,t:8}},
]},
{ctx:["win"],q:"Come descriveresti l'atmosfera nello spogliatoio dopo questa vittoria?",a:[
  {tone:"diplomatico",txt:"Gioiosa e unita. È bello vincere insieme. Questo gruppo ha un'anima forte.",ef:{m:7,p:6,t:6}},
  {tone:"diretto",txt:"Carica. Quando vinciamo così tutti capiscono che possiamo fare grandi cose.",ef:{m:10,p:7,t:-2}},
  {tone:"umile",txt:"Felice e tranquilla. Non esageriamo mai. Il mister ci tiene coi piedi per terra.",ef:{m:5,p:5,t:9}},
]},
{ctx:["win"],q:"Prima della partita eri nervoso o tranquillo?",a:[
  {tone:"diplomatico",txt:"Un po' teso come sempre prima di una partita importante. È normale.",ef:{m:4,p:3,t:4}},
  {tone:"diretto",txt:"Carico e concentrato. Il nervosismo non mi appartiene. Mi preparo e vado.",ef:{m:8,p:5,t:-2}},
  {tone:"umile",txt:"Nervoso sì. Mi aiuta a restare concentrato. Poi il fischio iniziale azzera tutto.",ef:{m:4,p:4,t:5}},
]},
// === EXTRA LOSS ===
{ctx:["loss"],q:"Sconfitta netta. Il tecnico ha detto che ci si aspettava di più. Come rispondi?",a:[
  {tone:"diplomatico",txt:"Ha ragione. Non siamo stati all'altezza. Dobbiamo fare meglio tutti.",ef:{m:-1,p:1,t:7}},
  {tone:"diretto",txt:"Ha ragione sul risultato, ma non sulle cause. Non è così semplice.",ef:{m:2,p:-1,t:-6}},
  {tone:"umile",txt:"Accetto la critica. Ripartirò da zero mentalmente e darò il massimo in settimana.",ef:{m:-2,p:1,t:8}},
]},
{ctx:["loss"],q:"L'avversario ha sfruttato una vostra debolezza nota. Come si risolve?",a:[
  {tone:"diplomatico",txt:"Ci lavoriamo in allenamento. Il mister ha già identificato le soluzioni.",ef:{m:0,p:1,t:7}},
  {tone:"diretto",txt:"Non è solo una debolezza nostra. L'avversario è stato bravo ma anche fortunato.",ef:{m:2,p:-1,t:-4}},
  {tone:"umile",txt:"Lo riconosco. Devo migliorare anch'io in quella fase. Lo chiedo al mister.",ef:{m:-1,p:1,t:8}},
]},
{ctx:["loss"],cond:(p,v)=>{if(!v||!v.matchResult)return false;const _d=((v.matchResult.homeScore||0)-(v.matchResult.awayScore||0))*((v.isHome===false&&typeof window!=='undefined'&&window.__CPM_NO_G940)?-1:1);return _d===-1;},/* [7.178.0 RC-9] «beffa nel recupero» ⇒ almeno sconfitta di MISURA (0-3 nel primo tempo non è una beffa al 93) */q:"Un gol subito nel recupero. Quanto fa male?",a:[
  {tone:"diplomatico",txt:"Moltissimo. Ma fa parte del calcio. Ci consoliamo col lavoro in settimana.",ef:{m:-4,p:1,t:4}},
  {tone:"diretto",txt:"Una beffa enorme. Avevamo meritato almeno il pareggio. Non è giusto.",ef:{m:-2,p:0,t:-3}},
  {tone:"umile",txt:"Fa malissimo. Ma dobbiamo imparare a gestire meglio la pressione finale.",ef:{m:-3,p:1,t:6}},
]},
{ctx:["loss"],cond:(p,v)=>{try{if(v&&v.matchResult&&v.matchResult.context&&v.matchResult.context!=="career")return false;const st=ordinaClassifica259(p.standings||[],(a,b)=>b.pts-a.pts||(b.gd||0)-(a.gd||0));const i=st.findIndex(t=>t.id===(p.club?.id)||t.n===(p.club?.n));return i>=0&&st.length>6&&i>=st.length-6;}catch(e){return false;}},/* [7.161.0 A1] solo se la classifica REALE è nella zona bassa (ultime 6) e la gara era di campionato */q:"La zona retrocessione si avvicina. Preoccupato?",a:[
  {tone:"diplomatico",txt:"Monitoriamo la classifica ma restiamo concentrati sul lavoro. Non siamo in panico.",ef:{m:-1,p:1,t:5}},
  {tone:"diretto",txt:"Non retrocederemo. Abbiamo la qualità per uscirne. Ho fiducia in questo gruppo.",ef:{m:3,p:2,t:-3}},
  {tone:"umile",txt:"È un campanello d'allarme. Dobbiamo prendere la situazione più seriamente.",ef:{m:-2,p:1,t:7}},
]},
{ctx:["loss"],cond:(p,v)=>!!(v&&v.matchResult&&(v.matchResult.redCard||v.matchResult.sentOff)),/* [7.161.0 A1] espulsione VERA (redCard/sentOff dal vivo) */q:"Espulsione in partita che ha complicato tutto. Come giudichi l'episodio?",a:[
  {tone:"diplomatico",txt:"Non ho niente da dire sul direttore di gara. Ci penserà il club nelle sedi opportune.",ef:{m:-1,p:1,t:4}},
  {tone:"diretto",txt:"Espulsione assurda. Non era fallo. Il risultato è falsato. Lo dico chiaramente.",ef:{m:2,p:-2,t:-6}},
  {tone:"umile",txt:"Prendo il cartellino e lo squadrone subisce. Devo essere più intelligente in campo.",ef:{m:-3,p:0,t:5}},
]},
{ctx:["loss"],cond:(p,v)=>!!(v&&v.isHome===false&&v.matchResult&&((v.matchResult.awayScore||0)-(v.matchResult.homeScore||0))>=2),/* [7.161.0 A1] trasferta VERA + scarto ≥2 (la classe del collaudo 7.1.3 sfuggita alla bonifica) */q:"Sconfitta pesante fuori casa. Si può parlare di resa?",a:[
  {tone:"diplomatico",txt:"No, mai. Abbiamo lottato fino alla fine. Non ci rassegniamo mai.",ef:{m:1,p:2,t:5}},
  {tone:"diretto",txt:"Assolutamente no. Ho dato tutto. Non può chiamarsi resa il mio atteggiamento.",ef:{m:3,p:2,t:-3}},
  {tone:"umile",txt:"È stata una giornata difficile. Ma non molliamo mai. Reazione immediata.",ef:{m:0,p:2,t:6}},
]},
// === EXTRA DRAW ===
{ctx:["draw"],q:"Pareggio utile o sprecato? Come ti senti?",a:[
  {tone:"diplomatico",txt:"Dipende dal contesto della stagione. Oggi direi utile, ma potevamo fare meglio.",ef:{m:2,p:2,t:4}},
  {tone:"diretto",txt:"Sprecato. Avevamo il vantaggio e lo abbiamo perso. Non è accettabile.",ef:{m:0,p:1,t:-3}},
  {tone:"umile",txt:"Sono deluso ma non abbattuto. Era una partita difficile e abbiamo tenuto.",ef:{m:1,p:2,t:5}},
]},
{ctx:["draw"],cond:(p,v)=>!(v&&v.matchResult&&v.matchResult.context&&v.matchResult.context!=="career"),/* [7.164.0 deferito M5] domanda a tema CLASSIFICA: mai dopo una gara di coppa/Europa/nazionale */q:"Il pareggio in questo momento è un risultato positivo per la classifica?",a:[
  {tone:"diplomatico",txt:"In questo momento della stagione può essere utile. Mantiene la posizione.",ef:{m:2,p:2,t:4}},
  {tone:"diretto",txt:"No. Vogliamo sempre vincere. Un punto non basta per i nostri obiettivi.",ef:{m:3,p:2,t:-3}},
  {tone:"umile",txt:"Un punto è comunque importante. Ma dobbiamo ambire a di più nel lungo periodo.",ef:{m:2,p:2,t:5}},
]},
// === EXTRA SETTIMANALE ===
{ctx:["weekly"],q:"Come gestisci le aspettative dei media sulla tua carriera?",a:[
  {tone:"diplomatico",txt:"Con distacco professionale. Leggo poco e lavoro molto. È la mia strategia.",ef:{m:3,p:2,t:4}},
  {tone:"diretto",txt:"Non me ne occupo. Sono io il giudice del mio lavoro, non i giornalisti.",ef:{m:5,p:-1,t:-3}},
  {tone:"umile",txt:"Cerco di prendere spunto dal feedback. Alcune osservazioni sono utili.",ef:{m:2,p:2,t:5}},
]},
{ctx:["weekly"],q:"Hai mai pensato di giocare in un altro campionato estero?",a:[
  {tone:"diplomatico",txt:"Ogni calciatore ci pensa. Ma ora sono concentrato qui e sto bene.",ef:{m:3,p:4,t:4,v:0.05}},
  {tone:"diretto",txt:"Ci penserei volentieri. Le mie qualità si adattano a qualsiasi campionato.",ef:{m:5,p:5,t:-4,v:0.15}},
  {tone:"umile",txt:"Non lo so. Prima devo dimostrare tutto qui. Il resto è futuro.",ef:{m:2,p:3,t:5}},
]},
{ctx:["weekly"],cond:p=>(p.nationalCaps||0)>0||(((p.ovr||60)>=76)&&!LEAGUE_PAIRS.some(([u,l])=>l===p.club?.lg)),/* [6.97.0] pertinente solo con caps o profilo da nazionale */q:"Cosa pensi del sistema delle convocazioni in Nazionale?",a:[
  {tone:"diplomatico",txt:"Il ct ha la sua visione e la rispetto. Lavoro per convincerlo con le prestazioni.",ef:{m:3,p:3,t:4}},
  {tone:"diretto",txt:"Merito più spazio. I miei numeri lo dimostrano. Spero vengano notati prima o poi.",ef:{m:5,p:4,t:-4}},
  {tone:"umile",txt:"Non mi permetto di commentare. Il ct sa cosa fa. Resto concentrato sul club.",ef:{m:2,p:3,t:6}},
]},
{ctx:["weekly"],y:1,q:"Qual è la vostra tattica favorita come squadra?",a:[
  {tone:"diplomatico",txt:"Quella che il mister decide. Siamo flessibili e ci adattiamo all'avversario.",ef:{m:3,p:2,t:7}},
  {tone:"diretto",txt:"Giocare in avanti, pressare alto. Quando attacchiamo siamo devastanti.",ef:{m:6,p:4,t:-3}},
  {tone:"umile",txt:"Quella che massimizza le qualità di tutti. Non esiste una tattica perfetta.",ef:{m:3,p:3,t:6}},
]},
{ctx:["weekly"],cond:p=>!p.isCaptain,/* [7.256.0 screenshot PO «il capitano è l'eroe stesso!»] la domanda presuppone un capitano TERZO: con la fascia al braccio (onore 7.5.0) non ha senso — pertinenza 6.97.0 */q:"Come ti rapporti con il capitano della squadra?",a:[
  {tone:"diplomatico",txt:"Ottimamente. È un punto di riferimento per tutti. Rispetto la sua esperienza.",ef:{m:4,p:3,t:7}},
  {tone:"diretto",txt:"Bene. Siamo due leader diversi ma complementari nello spogliatoio.",ef:{m:6,p:4,t:-2}},
  {tone:"umile",txt:"Con grande rispetto. Cerco di imparare da lui ogni giorno. È un esempio.",ef:{m:3,p:3,t:8}},
]},
{ctx:["weekly"],y:1,q:"Qual è stata la vostra settimana di allenamento più dura questa stagione?",a:[
  {tone:"diplomatico",txt:"Ce ne sono state diverse. Il mister alza sempre il livello per prepararci meglio.",ef:{m:3,p:2,t:6}},
  {tone:"diretto",txt:"Quella pre-stagione. Ma io amo i carichi pesanti. Mi forgia mentalmente.",ef:{m:5,p:3,t:-1}},
  {tone:"umile",txt:"Non saprei. Ogni settimana è dura. Cerco di dare il massimo in ogni seduta.",ef:{m:3,p:3,t:7}},
]},
{ctx:["weekly"],q:"Come mantieni l'equilibrio tra vita privata e calcio?",a:[
  {tone:"diplomatico",txt:"Con la famiglia e il riposo. Staccare è fondamentale per ritornare al 100%.",ef:{m:5,p:4,t:3}},
  {tone:"diretto",txt:"Il calcio è al primo posto. La vita privata si adatta. È la mia scelta.",ef:{m:6,p:3,t:-2}},
  {tone:"umile",txt:"Non è sempre facile. Ma ho persone accanto che mi aiutano a stare bene.",ef:{m:4,p:4,t:4}},
]},
{ctx:["weekly"],y:1,q:"Guardi il calcio anche da tifoso o per te è solo lavoro?",a:[
  {tone:"diplomatico",txt:"Sono sempre un tifoso. Amo il calcio come lo amavo da bambino. Non cambia.",ef:{m:5,p:6,t:3}},
  {tone:"diretto",txt:"Guardo soprattutto per studiare gli avversari. Ma l'amore per il calcio c'è.",ef:{m:5,p:4,t:-1}},
  {tone:"umile",txt:"Quando posso mi siedo e guardo come un tifoso vero. Mi ricorda perché gioco.",ef:{m:4,p:6,t:4}},
]},
{ctx:["weekly"],y:1,q:"C'è qualcosa che vorresti migliorare nel vostro gioco collettivo?",a:[
  {tone:"diplomatico",txt:"Sempre qualcosa. Il mister individua le aree e noi lavoriamo per migliorarle.",ef:{m:3,p:2,t:7}},
  {tone:"diretto",txt:"La concretezza sotto porta. Creiamo tanto ma convertiamo poco. Dobbiamo migliorare.",ef:{m:4,p:3,t:-2}},
  {tone:"umile",txt:"Molte cose. La perfezione non esiste nel calcio. Ogni giorno miglioriamo.",ef:{m:3,p:3,t:7}},
]},
{ctx:["weekly"],y:1,q:"Chi è il compagno più importante per il tuo gioco?",a:[
  {tone:"diplomatico",txt:"Tutti lo sono a modo loro. Ogni ruolo del campo è fondamentale per il collettivo.",ef:{m:4,p:4,t:6}},
  {tone:"diretto",txt:"Quelli che capiscono i miei movimenti. Non tutti lo fanno ma ci sono.",ef:{m:6,p:3,t:-4}},
  {tone:"umile",txt:"Chi mi crea gli spazi. Ma è un lavoro collettivo. Non un solo compagno.",ef:{m:3,p:4,t:6}},
]},
{ctx:["weekly"],y:1,q:"Parli spesso con il tecnico durante la settimana?",a:[
  {tone:"diplomatico",txt:"Sì, c'è dialogo costante. È fondamentale per capire cosa si aspetta da me.",ef:{m:4,p:3,t:9}},
  {tone:"diretto",txt:"Quando serve. Non ho bisogno di conferme continue. So cosa devo fare.",ef:{m:6,p:3,t:-3}},
  {tone:"umile",txt:"Cerco di farlo il più possibile. Il suo feedback è prezioso per migliorare.",ef:{m:3,p:3,t:10}},
]},
{ctx:["weekly"],y:1,q:"Cosa significa per te giocare davanti al tuo pubblico?",a:[
  {tone:"diplomatico",txt:"Un'emozione speciale ogni volta. L'energia del pubblico cambia tutto.",ef:{m:5,p:8,t:4}},
  {tone:"diretto",txt:"Mi responsabilizza. Davanti a loro devo dare sempre di più. E lo faccio.",ef:{m:7,p:7,t:-1}},
  {tone:"umile",txt:"Mi emoziono ancora ogni volta. È un privilegio enorme. Non lo do per scontato.",ef:{m:5,p:8,t:4}},
]},
// === EXTRA CONTRACT ===
{ctx:["contract"],q:"Come definiresti il rapporto con il club in questo momento?",a:[
  {tone:"diplomatico",txt:"Professionale e rispettoso. Ci confrontiamo e valutiamo il futuro insieme.",ef:{m:4,p:3,t:7,v:0.05}},
  {tone:"diretto",txt:"Ci sono cose da chiarire. Voglio le garanzie giuste per restare motivato.",ef:{m:4,p:2,t:-4,v:0.10}},
  {tone:"umile",txt:"Buono. Mi hanno dato fiducia. Spero di ripagarla al meglio fino alla fine.",ef:{m:3,p:3,t:8}},
]},
{ctx:["contract"],q:"Se arrivasse un'offerta importante all'estero, cosa faresti?",a:[
  {tone:"diplomatico",txt:"Valuterei insieme al mio entourage. Non si può escludere nulla a priori.",ef:{m:3,p:4,t:3,v:0.10}},
  {tone:"diretto",txt:"La prenderei in seria considerazione. Un giocatore deve pensare anche al proprio sviluppo.",ef:{m:5,p:5,t:-6,v:0.20}},
  {tone:"umile",txt:"Prima di tutto parlerei con il club. La lealtà è importante per me.",ef:{m:3,p:4,t:7,v:0.05}},
]},
// === EXTRA VETERAN ===
{ctx:["veteran"],q:"Hai mai pensato di allenare dopo il ritiro?",a:[
  {tone:"diplomatico",txt:"È un'idea che mi stuzzica. Ma prima finisco la carriera da giocatore. C'è ancora tanto.",ef:{m:4,p:4,t:3}},
  {tone:"diretto",txt:"Forse sì. Ma come allenatore voglio il massimo. Solo squadre top.",ef:{m:5,p:4,t:-2}},
  {tone:"umile",txt:"Non lo so ancora. Prima voglio godere di ogni momento che mi resta da giocatore.",ef:{m:4,p:5,t:4}},
]},
{ctx:["veteran"],q:"C'è un giovane della rosa che potrebbe diventare un grande campione?",a:[
  {tone:"diplomatico",txt:"Ho visto talenti enormi in allenamento. Preferisco non fare nomi per non caricarli.",ef:{m:4,p:5,t:5}},
  {tone:"diretto",txt:"Qualcuno sì. Ma il talento da solo non basta. Dipende da loro quanto ci credono.",ef:{m:5,p:4,t:-2}},
  {tone:"umile",txt:"Diversi. Mi piace vedere i giovani crescere. Cerco di aiutarli quando posso.",ef:{m:4,p:5,t:6}},
]},
// === EXTRA YOUTH ===
{ctx:["youth"],q:"Com'è gestire i social media quando sei così giovane e popolare?",a:[
  {tone:"diplomatico",txt:"Con attenzione e consapevolezza. I social sono una responsabilità importante.",ef:{m:3,p:6,t:3}},
  {tone:"diretto",txt:"Benissimo. Mi piace condividere il mio percorso. Ho tanti fan giovani.",ef:{m:5,p:8,t:-2}},
  {tone:"umile",txt:"Con parsimonia. Preferisco che il campo parli per me. Non sono un influencer.",ef:{m:2,p:5,t:5}},
]},
{ctx:["youth"],q:"Come gestisci la pressione di essere una giovane promessa?",a:[
  {tone:"diplomatico",txt:"Con la routine e il supporto delle persone care. Non mi lascio travolgere.",ef:{m:4,p:4,t:5}},
  {tone:"diretto",txt:"Non mi pesa. Sono abituato alle aspettative. Le trasformo in carburante.",ef:{m:7,p:5,t:-3}},
  {tone:"umile",txt:"Non è sempre facile. Ma so che il lavoro e la pazienza pagano sempre.",ef:{m:3,p:4,t:7}},
]},
// === EXTRA FORM/MORALE ===
{ctx:["high_morale","win"],q:"Il morale è alle stelle. In che modo si traduce in campo?",a:[
  {tone:"diplomatico",txt:"In sicurezza e coraggio nelle scelte. Il morale alto aiuta il gioco.",ef:{m:7,p:5,t:5,f:3}},
  {tone:"diretto",txt:"Quando sono felice e motivato sono inarrestabile. Lo si vede dai risultati.",ef:{m:10,p:7,t:-3,f:4}},
  {tone:"umile",txt:"Gioco più libero. La leggerezza mentale è sottovalutata nel calcio moderno.",ef:{m:6,p:5,t:6,f:3}},
]},
{ctx:["low_morale","loss"],q:"Il periodo è complicato anche a livello personale. Come stai?",a:[
  {tone:"diplomatico",txt:"Ho i miei momenti come tutti. Ma il lavoro mi tiene ancorato alla realtà.",ef:{m:1,p:1,t:5}},
  {tone:"diretto",txt:"Non mi vedrete mai cedere. Le difficoltà mi rendono più forte. Sempre.",ef:{m:3,p:2,t:-2}},
  {tone:"umile",txt:"Non è un periodo facile, lo ammetto. Ma ho un supporto straordinario intorno.",ef:{m:2,p:2,t:6}},
]},
{ctx:["bad_form","loss"],q:"Non stai rendendo al tuo solito livello. Hai parlato con il mister?",a:[
  {tone:"diplomatico",txt:"Sì, abbiamo un dialogo aperto. Stiamo lavorando insieme per trovare la soluzione.",ef:{m:1,p:1,t:8}},
  {tone:"diretto",txt:"Non ne ho bisogno. So io come recuperare. È solo una questione di tempo.",ef:{m:3,p:1,t:-6}},
  {tone:"umile",txt:"Sì, e sono grato della sua pazienza. Lo ripagherò con le prestazioni.",ef:{m:1,p:2,t:9}},
]},
// === EXTRA PRO / SEASON ===
{ctx:["pro","season_start"],q:"Nuova stagione, nuovi obiettivi. Cosa prometti ai tifosi?",a:[
  {tone:"diplomatico",txt:"Impegno totale, sacrificio e la migliore versione di me stesso in campo.",ef:{m:6,p:8,t:6,f:3}},
  {tone:"diretto",txt:"Prometto gol, vittorie e grandi prestazioni. Questa sarà la mia stagione.",ef:{m:9,p:9,t:-3,f:4}},
  {tone:"umile",txt:"Di dare tutto ogni domenica. Non prometto titoli ma garantisco il massimo impegno.",ef:{m:5,p:8,t:7,f:3}},
]},
{ctx:["season_end","pro"],q:"Stagione finita. Hai raggiunto il tuo massimo quest'anno?",a:[
  {tone:"diplomatico",txt:"Mi sono avvicinato. Ma credo di avere ancora margini di crescita importanti.",ef:{m:5,p:5,t:5}},
  {tone:"diretto",txt:"Tra i miei migliori anni, sì. I dati lo confermano. Sono cresciuto tantissimo.",ef:{m:9,p:7,t:-3}},
  {tone:"umile",txt:"Non lo so. Forse no. Mi piace pensare che il meglio deve ancora venire.",ef:{m:4,p:5,t:7}},
]},
{ctx:["weekly"],q:"Come descrivi il tuo percorso da quando sei arrivato in questo club?",a:[
  {tone:"diplomatico",txt:"Un percorso di crescita costante. Il club e i compagni mi hanno aiutato molto.",ef:{m:5,p:5,t:7}},
  {tone:"diretto",txt:"Ho dimostrato il mio valore passo dopo passo. Ora sono un punto di riferimento.",ef:{m:8,p:6,t:-3}},
  {tone:"umile",txt:"Un cammino bellissimo, non sempre facile. Ogni ostacolo mi ha reso più forte.",ef:{m:4,p:5,t:8}},
]},
{ctx:["weekly"],q:"Cosa ti manca ancora per raggiungere la perfezione calcistica?",a:[
  {tone:"diplomatico",txt:"Non esiste la perfezione. Ma lavoro ogni giorno per avvicinarmi il più possibile.",ef:{m:4,p:3,t:6}},
  {tone:"diretto",txt:"Poco. Sono già ad un livello molto alto. La continuità è l'ultimo passo.",ef:{m:9,p:6,t:-4}},
  {tone:"umile",txt:"Molte cose. La mentalità, la tecnica in certi dettagli. Il calcio non finisce mai di insegnare.",ef:{m:3,p:3,t:8}},
]},
{ctx:["win"],q:"Spesso calciatori giovani come te faticano a gestire i momenti di gloria. Come ci riesci?",a:[
  {tone:"diplomatico",txt:"Con il supporto dello staff e della famiglia. Non sono solo in questo percorso.",ef:{m:5,p:5,t:6}},
  {tone:"diretto",txt:"Non è un problema per me. Sono fatto per stare sotto i riflettori. Mi riesce naturale.",ef:{m:9,p:8,t:-4}},
  {tone:"umile",txt:"Cercando di restare me stesso. Quando smetti di lavorare sodo, perdi tutto.",ef:{m:4,p:5,t:8}},
]},
{ctx:["loss"],q:"Sconfitta che poteva essere evitata. Rimpianti?",a:[
  {tone:"diplomatico",txt:"Sempre qualcuno nei momenti difficili. Ma guardo avanti. Impariamo e andiamo.",ef:{m:-1,p:2,t:5}},
  {tone:"diretto",txt:"Sì, ho sbagliato una chance clamorosa. Me lo porterò dentro tutta la settimana.",ef:{m:-3,p:1,t:2}},
  {tone:"umile",txt:"Tanti. Ma i rimpianti non cambiano il risultato. Lavoriamo per non ripeterli.",ef:{m:-2,p:2,t:7}},
]},
{ctx:["weekly"],q:"Come si affronta il peso delle aspettative in un grande club?",a:[
  {tone:"diplomatico",txt:"Con serietà e umiltà. Le aspettative alte significano che ti considerano forte.",ef:{m:4,p:4,t:5}},
  {tone:"diretto",txt:"Bene. Adoro la pressione. Mi dà la spinta per dare il meglio ogni settimana.",ef:{m:7,p:5,t:-3}},
  {tone:"umile",txt:"Non sempre è facile. Ma il lavoro quotidiano è l'unica risposta alle aspettative.",ef:{m:3,p:4,t:7}},
]},
// === EXTRA PACK 3 (34 domande per raggiungere 200+) ===
{ctx:["win"],cond:(p,i)=>_primaCasa77(p,i),q:"Prima vittoria stagionale casalinga. Che sollievo?",a:[
  {tone:"diplomatico",txt:"Un grande sollievo per tutti. Sapevamo che sarebbe arrivata con il lavoro.",ef:{m:6,p:7,t:5}},
  {tone:"diretto",txt:"Ci aspettavamo solo questo. Siamo troppo forti per restare a lungo senza vincere.",ef:{m:9,p:7,t:-3}},
  {tone:"umile",txt:"Importantissima. Ci dà energia per la settimana. Ringrazio i tifosi per il supporto.",ef:{m:5,p:8,t:6}},
]},
{ctx:["win"],q:"Il vostro reparto avanzato è stato devastante oggi. Che feeling in campo?",a:[
  {tone:"diplomatico",txt:"Ci muovevamo in sincronia. Settimane di lavoro tattico che porta i frutti.",ef:{m:6,p:5,t:6}},
  {tone:"diretto",txt:"Inarrestabili. Quando siamo così in forma non ci ferma nessuno. Semplice.",ef:{m:10,p:8,t:-4}},
  {tone:"umile",txt:"Feeling ottimo. Ma dipende da tutto il collettivo, non solo dall'attacco.",ef:{m:5,p:5,t:8}},
]},
{ctx:["win"],q:"Come spieghi la vostra solidità difensiva quest'anno?",a:[
  {tone:"diplomatico",txt:"Lavoro collettivo e schemi ben appresi. Difendiamo tutti, attaccanti compresi.",ef:{m:5,p:4,t:7}},
  {tone:"diretto",txt:"Difensori forti più un pressing alto micidiale. Io contribuisco dalla cima.",ef:{m:7,p:5,t:-2}},
  {tone:"umile",txt:"Il mister ha costruito un sistema difensivo eccellente. I difensori fanno miracoli.",ef:{m:4,p:4,t:8}},
]},
{ctx:["loss"],q:"Avete perso punti pesanti in questa gara. Come te lo spieghi?",a:[/* [7.120.0 audit narrativa] era «seconda volta di fila in casa» — sede+striscia non garantite dal ctx:loss → genericizzata */
  {tone:"diplomatico",txt:"Dobbiamo analizzare bene cosa non va. Non si possono perdere punti così.",ef:{m:-2,p:0,t:5}},
  {tone:"diretto",txt:"Non è solo colpa mia. C'è qualcosa che non funziona nel sistema. Va affrontato.",ef:{m:1,p:-2,t:-6}},
  {tone:"umile",txt:"Errori individuali e collettivi. Ne prendiamo atto e lavoriamo per uscirne.",ef:{m:-2,p:1,t:7}},
]},
{ctx:["loss"],q:"Primo tempo orribile. Come si rientra in campo così diversi nel secondo?",a:[
  {tone:"diplomatico",txt:"Le parole del mister all'intervallo. Sa sempre cosa dire nei momenti difficili.",ef:{m:0,p:2,t:9}},
  {tone:"diretto",txt:"Sono stato io a caricare i compagni. Leader si diventa in questi momenti.",ef:{m:4,p:3,t:-3}},
  {tone:"umile",txt:"Ci siamo parlati onestamente. Il gruppo ha risposto. Purtroppo non è bastato.",ef:{m:-1,p:2,t:6}},
]},
{ctx:["draw"],q:"Il mister sembra deluso del pareggio. Condividi la sua delusione?",a:[
  {tone:"diplomatico",txt:"Lo capisco. Volevamo di più. Ma facciamo fronte comune e guardiamo avanti.",ef:{m:0,p:2,t:7}},
  {tone:"diretto",txt:"Un po' sì. Ma si è battuto contro un avversario ostico. Non era semplice.",ef:{m:2,p:2,t:-2}},
  {tone:"umile",txt:"Completamente. Non era il risultato che volevamo. Avremmo dovuto fare di più.",ef:{m:-1,p:2,t:8}},
]},
{ctx:["weekly"],y:1,q:"Qual è il consiglio più prezioso che ti ha dato il tuo allenatore?",a:[
  {tone:"diplomatico",txt:"Di non smettere mai di imparare, anche dai più giovani. Saggio.",ef:{m:4,p:4,t:8}},
  {tone:"diretto",txt:"Di credere in me stesso senza limiti. Ha visto qualcosa in me che valorizza.",ef:{m:7,p:5,t:2}},
  {tone:"umile",txt:"Di restare umile nei momenti di gloria. Non lo dimentico mai.",ef:{m:4,p:4,t:9}},
]},
{ctx:["weekly"],q:"Come descrivi il rapporto con i tifosi avversari quando giochi fuori casa?",a:[
  {tone:"diplomatico",txt:"Rispetto e concentrazione. Ogni stadio ha la sua atmosfera. Mi adatto.",ef:{m:3,p:3,t:4}},
  {tone:"diretto",txt:"Mi motivano. Più fischiano, più voglio fare gol. È la benzina migliore.",ef:{m:7,p:4,t:-2}},
  {tone:"umile",txt:"I tifosi fanno parte del gioco. Cerco solo di rispettare il loro stadio.",ef:{m:3,p:3,t:5}},
]},
{ctx:["weekly"],q:"Hai mai visto qualcuno del club come un mentore nella tua carriera?",a:[
  {tone:"diplomatico",txt:"Ho avuto la fortuna di incontrare persone meravigliose. Non le dimenticherò mai.",ef:{m:5,p:5,t:7}},
  {tone:"diretto",txt:"Mi sono costruito da solo. Ma qualcuno ha creduto in me quando era difficile.",ef:{m:6,p:4,t:-1}},
  {tone:"umile",txt:"Sì, diversi. Il calcio è fatto di relazioni. Sono grato a chi mi ha guidato.",ef:{m:4,p:5,t:7}},
]},
{ctx:["weekly"],q:"Come gestisci le critiche dei tifosi sui social dopo una brutta prestazione?",a:[
  {tone:"diplomatico",txt:"Cerco di non leggere. Ma quando lo faccio prendo il costruttivo con spirito aperto.",ef:{m:2,p:2,t:3}},
  {tone:"diretto",txt:"Non le guardo. Chi critica non capisce quanto sia difficile giocare ad alto livello.",ef:{m:4,p:-2,t:-3}},
  {tone:"umile",txt:"Alcune critiche fanno male ma sono utili. Mi ricordano che devo fare meglio.",ef:{m:1,p:1,t:5}},
]},
{ctx:["weekly"],y:1,q:"Qual è la cosa che nessuno sa di te come giocatore?",a:[
  {tone:"diplomatico",txt:"Quanto lavoro fuori dal campo. La gente vede i 90 minuti, non le ore dietro.",ef:{m:5,p:6,t:5}},
  {tone:"diretto",txt:"Quanto studio l'avversario prima di ogni partita. Sono molto più preparato di quanto sembri.",ef:{m:7,p:5,t:-2}},
  {tone:"umile",txt:"Quante volte mi sono sentito inadeguato. La facciata è solo una parte della storia.",ef:{m:4,p:6,t:5}},
]},
{ctx:["season_start"],q:"La rosa è stata rinnovata. Ti senti favorito per un posto da titolare?",a:[
  {tone:"diplomatico",txt:"Sarà il mister a decidere. Mi allenerò al massimo per convincerlo.",ef:{m:4,p:3,t:7}},
  {tone:"diretto",txt:"Assolutamente sì. Ho qualità che pochi altri hanno. Il posto è mio.",ef:{m:8,p:5,t:-5}},
  {tone:"umile",txt:"Non do nulla per scontato. La competizione è sana. Devo guadagnarmelo ogni giorno.",ef:{m:3,p:3,t:8}},
]},
{ctx:["season_start"],q:"Cosa hai imparato dalla stagione scorsa che applicherai quest'anno?",a:[
  {tone:"diplomatico",txt:"Gestire meglio le energie nei momenti chiave. Continuità è la parola d'ordine.",ef:{m:5,p:4,t:6,f:2}},
  {tone:"diretto",txt:"Che posso fare ancora meglio. Non mi sono ancora espresso al 100%. Ora voglio.",ef:{m:8,p:5,t:-2,f:3}},
  {tone:"umile",txt:"A chiedere più aiuto quando ne ho bisogno. La squadra è la mia forza.",ef:{m:4,p:4,t:8,f:2}},
]},
{ctx:["season_end"],q:"Uno sguardo all'indietro: il momento più bello della stagione?",a:[
  {tone:"diplomatico",txt:"Il momento in cui ho visto la squadra combattere unita. Più di qualsiasi gol.",ef:{m:6,p:6,t:6}},
  {tone:"diretto",txt:"Il mio gol migliore. Quello che ha cambiato la partita più importante. Indimenticabile.",ef:{m:9,p:8,t:-3}},
  {tone:"umile",txt:"Quando un compagno mi ha ringraziato per averlo aiutato. Piccolo ma significativo.",ef:{m:5,p:6,t:8}},
]},
{ctx:["season_end"],q:"Il momento più doloroso di questa stagione?",a:[
  {tone:"diplomatico",txt:"Preferirei dimenticarlo. Ma fa parte del percorso. Ogni esperienza insegna.",ef:{m:3,p:3,t:4}},
  {tone:"diretto",txt:"Una sconfitta pesante che ancora brucio. Ma mi ha reso più forte per il futuro.",ef:{m:4,p:4,t:-2}},
  {tone:"umile",txt:"Quando ho deluso la squadra in un momento cruciale. Non lo dimenticherò.",ef:{m:2,p:3,t:6}},
]},
{ctx:["high_trust","win"],q:"Il mister ti schiera sempre. Come mantieni alta la concentrazione?",a:[
  {tone:"diplomatico",txt:"Trattando ogni allenamento come una partita. Non abbassi mai il livello.",ef:{m:5,p:4,t:8}},
  {tone:"diretto",txt:"Sono un professionista serio. La concentrazione è una mia caratteristica base.",ef:{m:8,p:5,t:-2}},
  {tone:"umile",txt:"Non è facile. Ma la fiducia del mister è una responsabilità che prendo seriamente.",ef:{m:4,p:4,t:9}},
]},
{ctx:["low_trust","weekly"],q:"Il mister ha detto che si aspetta di più da te. Come rispondi?",a:[
  {tone:"diplomatico",txt:"Accetto la sfida. Lavoro per dargli quello che si aspetta e di più.",ef:{m:1,p:2,t:7}},
  {tone:"diretto",txt:"Ha torto. Sto facendo il massimo possibile con le opportunità che mi dà.",ef:{m:3,p:1,t:-9}},
  {tone:"umile",txt:"Ha ragione. Non sono ancora al mio livello massimo. Me ne assumo la responsabilità.",ef:{m:0,p:2,t:9}},
]},
{ctx:["weekly","pro"],q:"Com'è la vita del calciatore professionista lontana dai riflettori?",a:[
  {tone:"diplomatico",txt:"Fatta di routine, sacrifici e lavoro. Ma è ciò che amo. Non cambierei nulla.",ef:{m:4,p:5,t:4}},
  {tone:"diretto",txt:"Impegnativa ma gratificante. Chi vuole fare questo mestiere deve accettarlo.",ef:{m:5,p:4,t:-1}},
  {tone:"umile",txt:"Molti momenti solitari, di fatica. Ma la passione copre tutto il resto.",ef:{m:4,p:5,t:5}},
]},
{ctx:["win","top_scorer"],cond:(p,v)=>!!(v&&v.matchResult&&(v.matchResult.goals||0)>=1),/* [7.164.0 M5] «un altro gol» ⇒ hai segnato OGGI */q:"Un altro gol per te. Quanto è importante la testa in questi momenti?",a:[
  {tone:"diplomatico",txt:"Fondamentale. Il gol nasce nella mente prima che nei piedi. Ci lavoro.",ef:{m:6,p:6,t:5,f:2}},
  {tone:"diretto",txt:"Quando sono in zona gol non penso. Agisco d'istinto. È il mio superpotere.",ef:{m:10,p:8,t:-4,f:3}},
  {tone:"umile",txt:"La testa è tutto. Sto imparando a gestire la pressione sotto porta. Miglioro.",ef:{m:4,p:5,t:7,f:2}},
]},
{ctx:["weekly"],q:"Come definiresti il calcio italiano rispetto agli altri campionati?",a:[
  {tone:"diplomatico",txt:"Tattico, duro e appassionante. Ha caratteristiche uniche che lo rendono speciale.",ef:{m:3,p:4,t:3}},
  {tone:"diretto",txt:"Il più tattico del mondo. Chi sa giocare qui sa giocare ovunque. Sono pronto.",ef:{m:6,p:5,t:-2}},
  {tone:"umile",txt:"Un campionato che ti forma. Ogni dettaglio conta. Ho imparato moltissimo.",ef:{m:3,p:4,t:5}},
]},
{ctx:["weekly"],q:"Esiste una squadra con cui hai un conto in sospeso da sistemare?",a:[
  {tone:"diplomatico",txt:"Nel calcio ogni partita è una storia a sé. Non porto rancori da una stagione all'altra.",ef:{m:3,p:3,t:4}},
  {tone:"diretto",txt:"Qualcuna sì. Non faccio nomi ma so dove voglio fare bella figura la prossima volta.",ef:{m:6,p:5,t:-3}},
  {tone:"umile",txt:"Non credo nei conti in sospeso. Ogni partita è nuova. Guardo avanti.",ef:{m:3,p:3,t:5}},
]},
{ctx:["weekly"],y:1,q:"Quali aspetti della tua personalità ti aiutano di più in campo?",a:[
  {tone:"diplomatico",txt:"La determinazione e la capacità di adattarmi alle situazioni. Non mi arrendo.",ef:{m:5,p:4,t:5}},
  {tone:"diretto",txt:"Il sangue freddo e la sicurezza nei miei mezzi. Non mi faccio mai intimorire.",ef:{m:8,p:5,t:-3}},
  {tone:"umile",txt:"La pazienza e la voglia di imparare. Non ho mai pensato di sapere già tutto.",ef:{m:4,p:4,t:7}},
]},
{ctx:["win"],cond:(p,v)=>!!(v&&v.matchResult&&(v.matchResult.goals||0)>=1&&((v.matchResult.homeScore||0)-(v.matchResult.awayScore||0))*((v.isHome===false&&typeof window!=='undefined'&&window.__CPM_NO_G940)?-1:1)===1),/* [7.178.0 RC-7] «gol del 90» ⇒ hai segnato E vittoria di misura */q:"Hai appena segnato il gol decisivo nel finale. Come ti senti?",a:[
  {tone:"diplomatico",txt:"Incredibile emozione. Momenti come questi rendono tutti i sacrifici degni.",ef:{m:10,p:10,t:6,f:4}},
  {tone:"diretto",txt:"Sapevo che sarebbe venuto. Nei finali di partita sono il più freddo di tutti.",ef:{m:12,p:10,t:-4,f:5}},
  {tone:"umile",txt:"Che bello. È per i tifosi che non mollavano. Dedico questo gol a loro.",ef:{m:8,p:11,t:7,f:4}},
]},
{ctx:["loss"],cond:(p,v)=>!!(v&&v.matchResult&&(v.matchResult.redCard||v.matchResult.sentOff)),/* [7.178.0 RC-8] «in 10» ⇒ espulsione VERA */q:"Avete giocato in 10 per buona parte della partita. Morale comunque?",a:[
  {tone:"diplomatico",txt:"Alto. Abbiamo lottato con il coltello tra i denti. La reazione è stata grande.",ef:{m:2,p:3,t:5}},
  {tone:"diretto",txt:"In 10 non si può vincere contro certi avversari. Ma abbiamo dimostrato carattere.",ef:{m:3,p:3,t:-2}},
  {tone:"umile",txt:"Dobbiamo imparare a non metterci in situazioni così difficili. Disciplina.",ef:{m:0,p:2,t:6}},
]},
{ctx:["weekly"],y:1,q:"Se potessi rinascere, sceglieresti ancora il calcio?",a:[
  {tone:"diplomatico",txt:"Senza dubbio. È la mia vita, la mia passione. Non riesco a immaginarmi altrove.",ef:{m:6,p:6,t:4}},
  {tone:"diretto",txt:"Sì, ma avrei iniziato prima. Il tempo è la risorsa più preziosa per un atleta.",ef:{m:7,p:5,t:-1}},
  {tone:"umile",txt:"Credo di sì. Ma farei alcune scelte diversamente. Il senno di poi è facile.",ef:{m:5,p:5,t:4}},
]},
{ctx:["win"],q:"Cosa provi quando vedi i bambini con la tua maglia sugli spalti?",a:[
  {tone:"diplomatico",txt:"Enorme responsabilità e orgoglio. Sono esempi per loro. Non posso deludere.",ef:{m:6,p:9,t:5}},
  {tone:"diretto",txt:"Un'emozione pura. Significa che il mio lavoro arriva alla prossima generazione.",ef:{m:8,p:9,t:-1}},
  {tone:"umile",txt:"Mi commuove ogni volta. Ricordo quando ero io quel bambino. È un cerchio magico.",ef:{m:6,p:10,t:5}},
]},
{ctx:["loss"],q:"Come parleresti con un giovane compagno che è giù dopo questa sconfitta?",a:[
  {tone:"diplomatico",txt:"Gli direi che fa parte del percorso. Le sconfitte insegnano più delle vittorie.",ef:{m:1,p:3,t:6}},
  {tone:"diretto",txt:"Gli direi di arrabbiarsi, canalizzare quella rabbia e tornare più forte.",ef:{m:3,p:2,t:-1}},
  {tone:"umile",txt:"Che ci sono passato anch'io. E che il carattere si forma in questi momenti.",ef:{m:2,p:3,t:6}},
]},
{ctx:["weekly"],q:"Qual è la dote tecnica che ti distingue dagli altri nel tuo ruolo?",a:[
  {tone:"diplomatico",txt:"La lettura del gioco. Capire prima degli altri dove andrà il pallone.",ef:{m:5,p:5,t:5}},
  {tone:"diretto",txt:"La qualità in zona decisiva. Quando conta, sono affidabile. Sempre.",ef:{m:9,p:7,t:-4}},
  {tone:"umile",txt:"Non saprei. Forse la disponibilità a fare lavoro sporco quando serve.",ef:{m:3,p:4,t:8}},
]},
{ctx:["weekly"],q:"Come ti senti quando il club fa un grande acquisto nel tuo ruolo?",a:[
  {tone:"diplomatico",txt:"La concorrenza è sana. Ogni buon giocatore in rosa eleva il livello di tutti.",ef:{m:2,p:3,t:5}},
  {tone:"diretto",txt:"Mi stimola. Nessuno mi sposta. Sono io il titolare e lo dimostrerò.",ef:{m:7,p:4,t:-5}},
  {tone:"umile",txt:"Mi fa riflettere. Devo migliorare per restare competitivo. Accetto la sfida.",ef:{m:2,p:3,t:7}},
]},
{ctx:["high_popularity","win"],q:"Il pubblico impazzisce per te. È la tua stagione migliore?",a:[
  {tone:"diplomatico",txt:"Sto dando tutto. Se la gente è felice, sono felice anch'io. Grazie a loro.",ef:{m:7,p:10,t:5}},
  {tone:"diretto",txt:"Sì, è la mia stagione migliore. E posso fare ancora meglio. La vetta è vicina.",ef:{m:11,p:10,t:-4}},
  {tone:"umile",txt:"Spero di sì. Ma ci sono ancora molte partite. Non mi fermo finché c'è da lavorare.",ef:{m:6,p:10,t:6}},
]},
{ctx:["weekly"],y:1,q:"Qual è il ruolo del divertimento nel calcio ad alto livello?",a:[
  {tone:"diplomatico",txt:"Fondamentale. Se non ti diverti non esprimi il meglio. È la base di tutto.",ef:{m:5,p:5,t:4}},
  {tone:"diretto",txt:"Quando vinco mi diverto. La vittoria è il divertimento massimo per me.",ef:{m:7,p:5,t:-2}},
  {tone:"umile",txt:"Cerco di non perderlo mai. Quando il calcio smette di essere gioia, c'è qualcosa che non va.",ef:{m:5,p:5,t:5}},
]},
{ctx:["u18","youth"],q:"Come ti senti a giocare contro giocatori più grandi e fisici di te?",a:[
  {tone:"diplomatico",txt:"È una sfida che mi aiuta a crescere. Il fisico lo costruisco col tempo.",ef:{m:4,p:4,t:6}},
  {tone:"diretto",txt:"La tecnica batte la fisicità. Ho dimostrato che posso reggere con chiunque.",ef:{m:8,p:5,t:-3}},
  {tone:"umile",txt:"Non è sempre facile. Ma mi piace sfidare me stesso in situazioni scomode.",ef:{m:3,p:4,t:7}},
]},
{ctx:["weekly"],q:"C'è qualcosa che cambieresti nel modo in cui i media coprono il calcio?",a:[
  {tone:"diplomatico",txt:"Più rispetto per il lavoro quotidiano che non si vede. Non solo i risultati.",ef:{m:4,p:4,t:3}},
  {tone:"diretto",txt:"Meno gossip e più analisi tecnica. I giocatori non sono personaggi da reality.",ef:{m:5,p:3,t:-2}},
  {tone:"umile",txt:"Non mi permetto. I media fanno il loro lavoro. Spero solo in rispetto reciproco.",ef:{m:3,p:3,t:5}},
]},
{ctx:["win","season_end"],q:"Stagione straordinaria per te. Cosa ti rimane di questo percorso?",a:[
  {tone:"diplomatico",txt:"La crescita umana oltre che tecnica. Ho imparato tantissimo da ogni persona incontrata.",ef:{m:7,p:7,t:6}},
  {tone:"diretto",txt:"Numeri, prestazioni e la conferma che sono tra i migliori. È tangibile.",ef:{m:10,p:8,t:-4}},
  {tone:"umile",txt:"L'umiltà di sapere che il meglio deve ancora venire. Non mi accontento.",ef:{m:5,p:6,t:8}},
]},
{ctx:["weekly"],y:1,q:"Qual è la partita dei sogni che ti piacerebbe giocare un giorno?",a:[
  {tone:"diplomatico",txt:"Qualsiasi finale di coppa importante. Il calcio ai massimi livelli, con la squadra.",ef:{m:5,p:6,t:4}},
  {tone:"diretto",txt:"Una finale europea. Da protagonista assoluto. Con gol decisivo. È il mio sogno.",ef:{m:9,p:8,t:-3}},
  {tone:"umile",txt:"Non mi pongo limiti ma neanche aspettative eccessive. Il prossimo match è già il sogno.",ef:{m:4,p:5,t:6}},
]},
// === Sprint D3 — CONFERENZA STAMPA PRE-PARTITA (ctx:["prematch"]) ===
{ctx:["prematch"],q:"Questa è la partita più importante della stagione. Come vi presentate all'appuntamento?",a:[
  {tone:"diplomatico",txt:"Siamo pronti. Rispettiamo l'avversario ma crediamo nei nostri mezzi.",ef:{m:4,t:2,p:2}},
  {tone:"diretto",txt:"Veniamo per vincere. Non ho altro da aggiungere, il resto si fa in campo.",ef:{m:6,t:-2,p:5,f:1}},
  {tone:"umile",txt:"Sarà durissima, ma daremo tutto fino al fischio finale. Conta lo spirito.",ef:{m:3,t:3,p:1}},
]},
{ctx:["prematch"],q:"Il mister ti ha chiesto qualcosa di particolare in vista di questa sfida?",a:[
  {tone:"diplomatico",txt:"Mi ha chiesto equilibrio e concentrazione. Seguirò le sue indicazioni alla lettera.",ef:{m:3,t:4,p:1}},
  {tone:"diretto",txt:"Mi ha dato carta bianca. Sa che nelle partite vere faccio la differenza.",ef:{m:5,t:-3,p:4}},
  {tone:"umile",txt:"Mi ha solo ricordato di restare umile e lavorare per la squadra. Ha ragione.",ef:{m:2,t:5,p:1,f:1}},
]},
{ctx:["prematch"],q:"In che condizione di forma arrivi a questo big match?",a:[
  {tone:"diplomatico",txt:"Sto bene. Mi sento dentro la partita e pronto a dare il mio contributo.",ef:{m:3,t:2,f:2}},
  {tone:"diretto",txt:"Mai stato così in forma. Oggi gli avversari faranno fatica a starmi dietro.",ef:{m:6,t:-2,p:5,f:2}},
  {tone:"umile",txt:"Bene, ma la forma vera la dimostri in campo. Parlo dopo i novanta minuti.",ef:{m:2,t:3,f:1}},
]},
{ctx:["prematch"],q:"Avete studiato a fondo l'avversario? Cosa temete di più di loro?",a:[
  {tone:"diplomatico",txt:"È una squadra forte e organizzata. Li rispettiamo e li abbiamo preparati bene.",ef:{m:3,t:3,p:2}},
  {tone:"diretto",txt:"Non temiamo nessuno. Se giochiamo da squadra, non hanno scampo.",ef:{m:5,t:-2,p:4,f:1}},
  {tone:"umile",txt:"Hanno qualità in ogni reparto. Servirà la partita perfetta per batterli.",ef:{m:2,t:4,p:1}},
]},
{ctx:["prematch"],q:"I tifosi si aspettano molto da questa gara. Senti la loro pressione?",a:[
  {tone:"diplomatico",txt:"È un onore avere il loro sostegno. La pressione è uno stimolo, non un peso.",ef:{m:4,t:2,p:3}},
  {tone:"diretto",txt:"La pressione mi carica. Più ci credono, più mi esalto in campo.",ef:{m:6,t:-1,p:5,f:1}},
  {tone:"umile",txt:"I tifosi meritano rispetto e impegno. Cercheremo di renderli orgogliosi.",ef:{m:3,t:3,p:2}},
]},
{ctx:["prematch"],q:"Una vittoria oggi può cambiare la stagione. Quanto pesa nei vostri obiettivi?",a:[
  {tone:"diplomatico",txt:"Pesa tanto, ma resta una partita. Pensiamo a questi tre punti, poi al resto.",ef:{m:3,t:3,p:1}},
  {tone:"diretto",txt:"È uno snodo decisivo e lo vinceremo. I nostri obiettivi passano da qui.",ef:{m:6,t:-2,p:5,f:1}},
  {tone:"umile",txt:"Un passo importante, niente di più. La stagione è lunga, restiamo coi piedi a terra.",ef:{m:2,t:4,p:1}},
]},
{ctx:["prematch"],cond:(p,c)=>!!(c&&c.derby)&&(p.proStatus||"u18")==="pro"/* [7.999.113 PO-192] solo in un derby vero e tra i professionisti: «bolgia» e «serate» in Primavera non stanno in piedi */,q:"È una sfida sentitissima, quasi un derby. Che atmosfera vi aspettate?",a:[
  {tone:"diplomatico",txt:"Atmosfera da grande calcio. La vivremo con passione e massimo rispetto.",ef:{m:4,t:2,p:3}},
  {tone:"diretto",txt:"Sarà una bolgia e noi adoriamo queste serate. È qui che si diventa grandi.",ef:{m:7,t:-2,p:6,f:2}},
  {tone:"umile",txt:"Sfide così non si spiegano, si giocano. Servirà testa fredda e cuore caldo.",ef:{m:3,t:3,p:2}},
]},
{ctx:["prematch"],q:"Che ruolo ti aspetti di avere oggi nell'economia della partita?",a:[
  {tone:"diplomatico",txt:"Quello che mi chiede il mister. Mi metto al servizio del gruppo, sempre.",ef:{m:3,t:4,p:1}},
  {tone:"diretto",txt:"Da protagonista. In queste partite voglio la palla e voglio decidere io.",ef:{m:6,t:-3,p:5,f:1}},
  {tone:"umile",txt:"Quello dell'umile lavoratore. Se serve correre per i compagni, lo farò.",ef:{m:2,t:5,p:1,f:1}},
]},
];
// Sprint 15 — pick interview question based on player context
const _recentInterviewQs=[];
function pickInterviewByCtx(p,matchResult=null,escludi183=null){/* [giro 183] escludi183 = memoria della stagione (Set di hash): con la memoria non si ripete mai, a catalogo esaurito torna null */
  const ctx=new Set(["weekly"]);
  if(matchResult){ctx.add(matchResult.won?"win":matchResult.drew?"draw":"loss");}
  if((p.form||70)>=75)ctx.add("good_form");
  if((p.form||70)<50)ctx.add("bad_form");
  if((p.morale||70)>=80)ctx.add("high_morale");
  if((p.morale||70)<50)ctx.add("low_morale");
  if((p.contract?.weeksLeft||99)<=8)ctx.add("contract");
  if((p.week||1)<=5)ctx.add("season_start");
  if((p.week||1)>33)ctx.add("season_end");
  if((p.age||18)<21)ctx.add("youth");
  if((p.age||18)>29)ctx.add("veteran");
  if((p.proStatus||"u18")==="u18")ctx.add("u18");
  if((p.proStatus||"u18")==="pro")ctx.add("pro");
  if((p.coachTrust||60)>=80)ctx.add("high_trust");
  if((p.coachTrust||60)<40)ctx.add("low_trust");
  if((p.popularity||20)>=75)ctx.add("high_popularity");
  if(((typeof leagueGoalsOf==="function")?leagueGoalsOf(p):(p.goals||0))>=8)ctx.add("top_scorer");/* [7.161.0 M5] gol di LEGA (non tutte le competizioni) e soglia da vero bomber */
  // [7.1.3 collaudo PO «non era una partita in trasferta! tutto deve avere un senso ed una logica»] alcune domande
  //   presuppongono il LUOGO (casa/trasferta): vanno servite solo quando combacia col match reale. `isHome` arriva
  //   dal risultato (LiveMatch → onMatchEnd.isHome); null nelle interviste settimanali (nessuna partita → le domande
  //   venue-specific hanno ctx post-gara e restano comunque escluse). La cond riceve ora anche l'info di contesto.
  const _venueInfo={isHome:(matchResult&&typeof matchResult.isHome==="boolean")?matchResult.isHome:null,matchResult};
  /* [7.455.0 collaudo PO, quarta segnalazione «un po' presto e fuori luogo la domanda»] LA REGOLA E'
     INVERTITA: non si elenca piu' cosa VIETARE a un ragazzo, si dichiara cosa ha SENSO chiedergli.
     Filtrare domanda per domanda non ha funzionato due volte di fila — «voci di mercato» presa, «un
     mentore nella carriera» sfuggita — perche' delle 65 domande settimanali la maggioranza da' per
     scontato un passato professionistico («la partita piu' bella della sua CARRIERA finora», «cosa
     l'ha sorpresa del calcio professionistico rispetto al giovanile», «il peso delle aspettative in un
     GRANDE CLUB», «com'e' la vita del calciatore professionista»). Ogni setaccio nuovo ne lascia
     passare una. Ora le domande adatte al settore giovanile portano `y:1` e a un u18 si servono SOLO
     quelle: una domanda scritta domani e' esclusa PER DIFETTO finche' qualcuno non la dichiara adatta —
     il caso non previsto cade dalla parte sicura. */
  const _u18Q455=(p.proStatus||"u18")!=="pro";
  const pool=INTERVIEW_QS.filter(q=>q.ctx.some(c=>ctx.has(c))&&(!_u18Q455||q.y===1)&&(!q.cond||(function(){try{return q.cond(p,_venueInfo);}catch(e){return false;}})()));/* [6.97.0 collaudo PO «eviterei di parlare di Nazionale a un OVR basso in B — tutto deve avere una logica»] le domande possono dichiarare una cond di pertinenza */
  const fresh=pool.filter(q=>!_recentInterviewQs.includes(q.q));
  if(escludi183){const f2=pool.filter(q=>!escludi183.has(hIv183(q)));if(!f2.length)return null;const f3=f2.filter(q=>!_recentInterviewQs.includes(q.q));const ch=(f3.length?f3:f2)[Math.floor(Math.random()*(f3.length||f2.length))];_recentInterviewQs.push(ch.q);if(_recentInterviewQs.length>10)_recentInterviewQs.shift();return{q:ch,paper:NEWSPAPERS[Math.floor(Math.random()*NEWSPAPERS.length)]};}
  const chosen=(fresh.length?fresh:pool.length?pool:INTERVIEW_QS)[Math.floor(Math.random()*((fresh.length||pool.length)||INTERVIEW_QS.length))];
  _recentInterviewQs.push(chosen.q);
  if(_recentInterviewQs.length>10)_recentInterviewQs.shift();
  const paper=NEWSPAPERS[Math.floor(Math.random()*NEWSPAPERS.length)];
  return{q:chosen,paper};
}
/* [giro 183 · PO-375, decisione PO «Meno e più varie»] il PO: «le interviste non pensi che siano troppe? non vorrei che
   annoiassero il player, alla lunga sono sempre le stesse cose da dire». Misurato prima (tests/visual/interviste-183.mjs,
   una stagione di Primavera e una da professionista): intervista dopo OGNI partita, la stessa domanda tornava piu' volte
   nella stessa stagione (il ricordo era di 10 domande e spariva al ricaricamento), e la domanda poteva non parlare
   della partita giocata. Ora tre regole:
   1) l'intervista post partita esce solo dopo una partita CON POSTA (la regola posta165 di src/08: coppe, Nazionale,
      derby, ex club, rivale, classifica, traguardi, rientro…) o dopo una tripletta; le altre partite hanno un'intervista
      «a sorpresa» UNA SU OTTO, seedata su nome+stagione+settimana+avversario (nessun Math.random);
   2) la domanda parla dei FATTI veri: il tuo gol / doppietta / tripletta / assist / espulsione, il voto, la rimonta, il
      derby, il rivale, l'ex club, la classifica, il traguardo, il rientro. Prima si cerca fra le domande dei fatti della
      posta, poi fra quelle della tua partita, solo alla fine fra quelle del risultato;
   3) MAI la stessa domanda nella stessa stagione: la memoria vive nel salvataggio (player.ivMem183 {s:stagione,h:[hash]})
      e vale anche per le interviste della settimana e per la conferenza pre-partita. A catalogo esaurito non si
      ripete: l'intervista salta.
   Rosso __CPM_NO_G183 = il comportamento di prima (sempre, scelta col solo ricordo delle ultime 10). Guardiano
   tests/visual/interviste-183.mjs. Rigori sbagliati ed errori dell'eroe non sono nel risultato registrato della partita:
   non si possono chiedere senza toccare LiveMatch (fuori ambito, nel rapporto). */
const _g183=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G183);
const IV_FATTI183=[
/* --- la posta: derby --- */
{ctx:["f_derby"],r:["win"],y:1,q:"Il derby è vostro. Cosa significa vincere una partita così davanti alla vostra gente?",a:[
  {tone:"diplomatico",txt:"È la vittoria dei tifosi prima che nostra. Questa settimana la città è un po' più nostra.",ef:{m:6,p:6,t:4}},
  {tone:"diretto",txt:"Significa tutto. Queste sono le partite per cui ti alleni da bambino.",ef:{m:9,p:8,t:-2}},
  {tone:"umile",txt:"Una gioia enorme, ma domani si torna a lavorare. Il campionato è lungo.",ef:{m:4,p:3,t:7}},
]},
{ctx:["f_derby"],r:["loss"],y:1,q:"Il derby perso brucia più di ogni altra sconfitta. Cosa dici ai tifosi?",a:[
  {tone:"diplomatico",txt:"Chiediamo scusa. Sappiamo cosa vale per loro, e la prossima volta dovremo dare di più.",ef:{m:-2,p:4,t:5}},
  {tone:"diretto",txt:"Che non doveva succedere. Ci siamo fatti trovare molli e loro ne hanno approfittato.",ef:{m:-4,p:3,t:-3}},
  {tone:"umile",txt:"Che fa male anche a me. Me la porto dietro tutta la settimana, è giusto così.",ef:{m:-3,p:2,t:6}},
]},
{ctx:["f_derby"],r:["draw"],y:1,q:"Derby finito in parità: è un punto che vale qualcosa o un'occasione persa?",a:[
  {tone:"diplomatico",txt:"Nel derby non si perde mai niente se si lotta così. Lo prendiamo e andiamo avanti.",ef:{m:2,p:3,t:5}},
  {tone:"diretto",txt:"Un'occasione persa. Avevamo la partita in mano e non l'abbiamo chiusa.",ef:{m:-1,p:4,t:-2}},
  {tone:"umile",txt:"Un punto sudato. Il derby è sempre una partita a sé, rispettiamo l'avversario.",ef:{m:2,p:2,t:6}},
]},
/* --- la posta: rivale, ex club --- */
{ctx:["f_rivale"],y:1,r211:["win","draw"],q:"Di fronte c'era il tuo rivale di sempre. Quanto conta vincere anche il duello personale?",a:[
  {tone:"diplomatico",txt:"C'è rispetto. Lui spinge me e io spingo lui: è così che si cresce.",ef:{m:4,p:4,t:5}},
  {tone:"diretto",txt:"Conta, inutile negarlo. Oggi volevo dimostrare chi è il più forte.",ef:{m:8,p:7,t:-3}},
  {tone:"umile",txt:"Conta la squadra. I confronti personali li lascio ai giornali, con rispetto.",ef:{m:3,p:2,t:7}},
]},
{ctx:["f_rivale"],r:["loss"],y:1,q:"Il tuo rivale oggi ha avuto la meglio. Ti brucia?",a:[
  {tone:"diplomatico",txt:"Gli faccio i complimenti, oggi è stato più bravo. Ci rivedremo.",ef:{m:-1,p:4,t:5}},
  {tone:"diretto",txt:"Mi brucia, sì. E la prossima volta voglio essere io a sorridere.",ef:{m:-2,p:5,t:-2}},
  {tone:"umile",txt:"Mi insegna qualcosa. Guardo cosa ha fatto meglio e lavoro su quello.",ef:{m:1,p:2,t:7}},
]},
{ctx:["f_ex"],y:1,r211:["win","draw"],q:"Oggi hai ritrovato il tuo ex club. Che effetto fa giocare contro chi ti conosce così bene?",a:[
  {tone:"diplomatico",txt:"Un effetto strano. Ho ancora tanti amici lì, ma in campo ognuno fa il suo.",ef:{m:4,p:5,t:5}},
  {tone:"diretto",txt:"Volevo far vedere cosa si sono persi. E credo di esserci riuscito.",ef:{m:7,p:8,t:-3}},
  {tone:"umile",txt:"Solo gratitudine. Una parte di quello che sono la devo a loro.",ef:{m:3,p:4,t:6}},
]},
{ctx:["f_ex"],c:"f_gol",y:1,q:"Hai segnato al tuo ex club. Perché hai scelto di esultare così?",a:[
  {tone:"diplomatico",txt:"Per rispetto ho esultato poco. Lì sono cresciuto, non lo dimentico.",ef:{m:4,p:6,t:5}},
  {tone:"diretto",txt:"Il gol è gol. Oggi indosso questa maglia e la festeggio come voglio.",ef:{m:7,p:7,t:-3}},
  {tone:"umile",txt:"Mi è venuto così, senza pensarci. Un pensiero ai miei vecchi compagni c'è.",ef:{m:3,p:4,t:5}},
]},
/* --- la posta: classifica --- */
{ctx:["f_vertice"],r:["win"],q:"Vittoria contro una delle prime della classe. Adesso dove può arrivare questa squadra?",a:[
  {tone:"diplomatico",txt:"Partita dopo partita. Oggi abbiamo dimostrato di poter stare lassù.",ef:{m:6,p:5,t:5}},
  {tone:"diretto",txt:"Fino in fondo. Non ci nascondiamo più: vogliamo stare in alto.",ef:{m:9,p:8,t:-3}},
  {tone:"umile",txt:"Non facciamo voli. Tre punti pesanti, ma la classifica si guarda a maggio.",ef:{m:4,p:3,t:8}},
]},
{ctx:["f_vertice"],r:["loss","draw"],q:"Contro le big della classifica non è arrivata la vittoria. Cosa manca per fare il salto?",a:[
  {tone:"diplomatico",txt:"Poco. Siamo vicini, serve un pizzico di cattiveria in più negli ultimi metri.",ef:{m:1,p:3,t:5}},
  {tone:"diretto",txt:"Manca il coraggio di giocarcela fino in fondo. Oggi ci siamo accontentati.",ef:{m:-2,p:4,t:-3}},
  {tone:"umile",txt:"Esperienza. Queste partite ci insegnano dove dobbiamo migliorare.",ef:{m:1,p:2,t:7}},
]},
{ctx:["f_titolo"],q:"Siamo alla volata per il titolo. Si dorme la notte in queste settimane?",a:[
  {tone:"diplomatico",txt:"Si dorme, sì. Siamo concentrati e il gruppo è sereno: è la nostra forza.",ef:{m:5,p:4,t:6}},
  {tone:"diretto",txt:"Poco, ma va bene così. Questa è la parte della stagione che sogno da agosto.",ef:{m:8,p:7,t:-2}},
  {tone:"umile",txt:"Penso solo alla prossima partita. Guardare troppo avanti non serve a nessuno.",ef:{m:3,p:3,t:8}},
]},
{ctx:["f_salvezza"],r:["win"],y:1,q:"Tre punti pesantissimi nella lotta per non retrocedere. Liberazione?",a:[
  {tone:"diplomatico",txt:"Respiriamo un po', ma non è finita. Restiamo uniti fino all'ultima giornata.",ef:{m:6,p:4,t:6}},
  {tone:"diretto",txt:"Liberazione, sì. Questa squadra vale molto più della sua classifica.",ef:{m:8,p:6,t:-1}},
  {tone:"umile",txt:"Un passo. Ne servono altri, e ce li dobbiamo sudare tutti.",ef:{m:4,p:3,t:8}},
]},
{ctx:["f_salvezza"],r:["loss","draw"],y:1,q:"La zona calda si avvicina. Hai paura di retrocedere?",a:[
  {tone:"diplomatico",txt:"Paura no, responsabilità sì. Abbiamo le qualità per uscirne.",ef:{m:1,p:3,t:6}},
  {tone:"diretto",txt:"Chi dice di non avere paura mente. Ma la paura va trasformata in rabbia.",ef:{m:-1,p:5,t:-1}},
  {tone:"umile",txt:"Penso solo a lavorare di più. Le chiacchiere non ci tirano fuori.",ef:{m:1,p:2,t:8}},
]},
{ctx:["f_scontro"],y:1,q:"Era uno scontro diretto in classifica. Quanto pesa questo risultato?",a:[
  {tone:"diplomatico",txt:"Pesa, perché eravamo vicini. Ma la stagione si decide sulla lunga distanza.",ef:{m:3,p:3,t:6}},
  {tone:"diretto",txt:"Questi sono i punti che contano doppio. Lo sapevamo tutti nello spogliatoio.",ef:{m:5,p:5,t:-1}},
  {tone:"umile",txt:"Un risultato tra tanti. Domani si riparte con la stessa fame.",ef:{m:2,p:2,t:7}},
]},
{ctx:["f_finale"],y:1,q:"Ultime giornate della stagione. Che voto dai alla tua annata?",a:[
  {tone:"diplomatico",txt:"Un voto lo lascio a voi e al mister. Io so di aver dato tutto.",ef:{m:3,p:4,t:6}},
  {tone:"diretto",txt:"Un bel voto. Sono cresciuto tanto e si è visto in campo.",ef:{m:7,p:6,t:-2}},
  {tone:"umile",txt:"Sufficiente, ma posso fare molto di più. L'estate serve a questo.",ef:{m:2,p:2,t:8}},
]},
/* --- la posta: traguardi, rientro, contratto --- */
{ctx:["f_presenze"],y:1,q:"Oggi hai tagliato un traguardo di presenze in carriera. Ti ricordi la prima?",a:[
  {tone:"diplomatico",txt:"Come fosse ieri. Ringrazio chi mi ha dato fiducia lungo la strada.",ef:{m:5,p:5,t:6}},
  {tone:"diretto",txt:"Me la ricordo, e voglio arrivare a molte di più. Questo è solo un numero.",ef:{m:7,p:6,t:-1}},
  {tone:"umile",txt:"Mi ricordo le gambe che tremavano. Ogni partita è ancora un regalo.",ef:{m:4,p:4,t:7}},
]},
{ctx:["f_traguardo_gol"],y:1,q:"Con il gol di oggi hai raggiunto un traguardo tondo in carriera. A chi lo dedichi?",a:[
  {tone:"diplomatico",txt:"Alla mia famiglia e ai compagni che mi hanno messo il pallone giusto.",ef:{m:6,p:6,t:5}},
  {tone:"diretto",txt:"A me stesso, per una volta. Ci ho messo anni di sacrifici per arrivarci.",ef:{m:8,p:7,t:-3}},
  {tone:"umile",txt:"A chi mi ha allenato da ragazzo. Senza di loro non sarei qui.",ef:{m:4,p:5,t:7}},
]},
{ctx:["f_rientro"],y:1,q:"Era la tua prima partita dopo l'infortunio. Come ti sei sentito in campo?",a:[
  {tone:"diplomatico",txt:"Bene. Ringrazio lo staff medico, hanno fatto un lavoro enorme.",ef:{m:5,p:3,t:6,f:1}},
  {tone:"diretto",txt:"Come se non mi fossi mai fermato. Sono tornato e voglio recuperare il tempo perso.",ef:{m:7,p:5,t:-1}},
  {tone:"umile",txt:"Un po' di ruggine c'è, è normale. Serve qualche partita per tornare al cento per cento.",ef:{m:3,p:2,t:7}},
]},
{ctx:["f_contratto"],q:"Il tuo contratto è in scadenza e la fiducia del mister non è al massimo. Ti senti sotto esame?",a:[
  {tone:"diplomatico",txt:"Mi sento un giocatore di questa squadra. Del contratto parlano il club e il mio agente.",ef:{m:2,p:3,t:6}},
  {tone:"diretto",txt:"Sotto esame ci sono sempre. Rispondo in campo, non con le parole.",ef:{m:4,p:5,t:-2}},
  {tone:"umile",txt:"Penso solo ad allenarmi bene. Il resto arriverà se lo merito.",ef:{m:2,p:2,t:8}},
]},
/* --- la posta: coppe, Europa, Nazionale --- */
{ctx:["f_coppa"],r:["win"],r211:["win","draw"],e211:["passa"],y:1,q:"Avanti in coppa. Quanto ci tenete ad arrivare fino in fondo?",a:[
  {tone:"diplomatico",txt:"Tantissimo. La coppa è un'occasione per tutti, anche per chi gioca meno.",ef:{m:5,p:4,t:6}},
  {tone:"diretto",txt:"Vogliamo alzarla. Non giochiamo le coppe per fare esperienza.",ef:{m:8,p:7,t:-2}},
  {tone:"umile",txt:"Un turno alla volta. In coppa basta una serata storta per salutare.",ef:{m:3,p:3,t:8}},
]},
{ctx:["f_coppa"],r:["loss","draw"],e211:["eliminato"],y:1,q:"La coppa si è fatta in salita stasera. Cosa non ha funzionato?",a:[
  {tone:"diplomatico",txt:"Ci è mancata lucidità nei momenti chiave. Gli avversari hanno meritato.",ef:{m:-1,p:3,t:5}},
  {tone:"diretto",txt:"L'atteggiamento. In coppa non puoi aspettare che le cose succedano.",ef:{m:-2,p:4,t:-3}},
  {tone:"umile",txt:"Parlo per me: potevo fare di più. Ripartiamo dal campionato.",ef:{m:-1,p:2,t:7}},
]},
{ctx:["f_europa"],r211:["win","draw"],e211:["nessuno","passa","campione"],q:"Serata europea. Che sensazione dà giocare in questo palcoscenico?",a:[
  {tone:"diplomatico",txt:"Un onore per tutto il club. Queste notti ripagano i sacrifici di una stagione.",ef:{m:6,p:6,t:5}},
  {tone:"diretto",txt:"È qui che voglio stare. Sono le partite che fanno la differenza in una carriera.",ef:{m:9,p:8,t:-2}},
  {tone:"umile",txt:"Ti senti piccolo all'inizio, poi l'arbitro fischia ed è sempre calcio.",ef:{m:4,p:4,t:7}},
]},
{ctx:["f_nazionale"],q:"Con la maglia della Nazionale addosso cambia qualcosa nel modo di giocare?",a:[
  {tone:"diplomatico",txt:"Cambia la responsabilità. Rappresenti un intero paese, non solo un club.",ef:{m:6,p:7,t:4}},
  {tone:"diretto",txt:"Mi esalta. Con questa maglia voglio essere decisivo ogni volta.",ef:{m:9,p:9,t:-2}},
  {tone:"umile",txt:"Cambia l'emozione dell'inno. Poi provo solo a fare quello che faccio nel club.",ef:{m:4,p:5,t:6}},
]},
{ctx:["f_nazionale"],c:"f_gol",r211:["win","draw"],e211:["nessuno","passa","campione"],q:"Un gol con la Nazionale. Chi hai cercato con lo sguardo dopo aver segnato?",a:[
  {tone:"diplomatico",txt:"I compagni, e poi la mia famiglia in tribuna. È un gol di tutti.",ef:{m:7,p:8,t:4}},
  {tone:"diretto",txt:"Nessuno: ho solo urlato. Lo sognavo da quando ero bambino.",ef:{m:9,p:9,t:-1}},
  {tone:"umile",txt:"Il ct, per ringraziarlo della fiducia. Senza la sua chiamata non sarei qui.",ef:{m:5,p:6,t:6}},
]},
/* [giro 211 · PO-473] l'ESITO DEL TURNO: eliminazione, passaggio, rigori, finale vinta o persa (g211 = solo a gioco corretto) */
{ctx:["f_europa"],g211:1,r:["loss"],e211:["nessuno"],q:"Serata europea amara. Cosa vi portate a casa da questa sconfitta?",a:[
  {tone:"diplomatico",txt:"Che a questo livello ogni errore si paga. Il girone è ancora aperto, ripartiamo dalla prossima.",ef:{m:-1,p:3,t:5}},
  {tone:"diretto",txt:"Rabbia. Abbiamo fatto la partita a metà e in Europa non basta.",ef:{m:-2,p:4,t:-2}},
  {tone:"umile",txt:"Una lezione. Rivediamo gli errori e torniamo più pronti.",ef:{m:-1,p:2,t:7}},
]},
/* [giro 239 · PO-497] la sconfitta all'ultima giornata del girone che pero' qualifica */
{ctx:["f_europa","f_nazionale"],g211:1,r:["loss"],e211:["qualificato"],q:"Sconfitta, ma siete passati: sollievo o preoccupazione?",a:[
  {tone:"diplomatico",txt:"Tutte e due. Il passaggio l'abbiamo costruito nelle partite prima, stasera ci serve da lezione.",ef:{m:1,p:3,t:5}},
  {tone:"diretto",txt:"Preoccupazione. Al turno dopo una partita così ci manda a casa.",ef:{m:-1,p:4,t:-1}},
  {tone:"umile",txt:"Sollievo, lo ammetto. Ma adesso rivediamo gli errori: il prossimo turno non perdona.",ef:{m:0,p:2,t:6}},
]},
{ctx:["f_europa"],g211:1,e211:["eliminato"],q:"Fuori dall'Europa. Cosa è mancato per passare il turno?",a:[
  {tone:"diplomatico",txt:"Precisione nei momenti decisivi. Fa male, ma l'avversario ha meritato.",ef:{m:-3,p:3,t:5}},
  {tone:"diretto",txt:"La cattiveria. Un turno così non si può lasciare per strada.",ef:{m:-4,p:4,t:-3}},
  {tone:"umile",txt:"Parlo per me: potevo dare di più. Questa delusione deve diventare esperienza.",ef:{m:-2,p:2,t:7}},
]},
{ctx:["f_europa"],g211:1,e211:["eliminato"],q:"L'avventura europea finisce qui. Quanto è grande la delusione?",a:[
  {tone:"diplomatico",txt:"Grande, perché ci credevamo tutti. Chiediamo scusa ai tifosi che ci hanno seguito.",ef:{m:-3,p:4,t:5}},
  {tone:"diretto",txt:"Enorme. Eravamo all'altezza e usciamo per colpa nostra.",ef:{m:-4,p:4,t:-2}},
  {tone:"umile",txt:"Tanta. Adesso testa al campionato: è l'unico modo per rimediare.",ef:{m:-2,p:2,t:7}},
]},
{ctx:["f_europa"],g211:1,e211:["passa"],q:"Avanti in Europa. Fin dove può arrivare questa squadra?",a:[
  {tone:"diplomatico",txt:"Un turno alla volta. Stasera abbiamo dimostrato di poter stare a questo livello.",ef:{m:6,p:5,t:6}},
  {tone:"diretto",txt:"Fino in fondo. Non siamo qui per fare le comparse.",ef:{m:9,p:8,t:-2}},
  {tone:"umile",txt:"Non facciamo voli. Godiamoci la serata e pensiamo al prossimo avversario.",ef:{m:4,p:3,t:8}},
]},
{ctx:["f_europa"],g211:1,e211:["campione"],q:"La coppa europea è vostra. Cosa provi in questo momento?",a:[
  {tone:"diplomatico",txt:"Orgoglio per tutto il club. È la vittoria di chi ha lavorato per questa notte.",ef:{m:10,p:10,t:6}},
  {tone:"diretto",txt:"Che ce la siamo presa. Nessuno ci credeva a inizio stagione.",ef:{m:12,p:11,t:-1}},
  {tone:"umile",txt:"Non ho ancora capito bene. Lo realizzerò domani, con la medaglia al collo.",ef:{m:9,p:9,t:7}},
]},
{ctx:["f_europa"],g211:1,e211:["finale_persa"],q:"Finale europea persa. Cosa resta di questo percorso?",a:[
  {tone:"diplomatico",txt:"Resta un cammino di cui andare fieri. Stasera fa male, domani ci darà forza.",ef:{m:-2,p:5,t:6}},
  {tone:"diretto",txt:"Resta l'amaro. Le finali si vincono, il resto si dimentica.",ef:{m:-4,p:5,t:-2}},
  {tone:"umile",txt:"Resta tanto da imparare. Ci torneremo, più pronti.",ef:{m:-2,p:3,t:7}},
]},
{ctx:["f_coppa"],g211:1,y:1,e211:["campione"],q:"La coppa è vostra. A chi dedichi questo trofeo?",a:[
  {tone:"diplomatico",txt:"Ai tifosi e a tutto lo staff. Senza di loro non l'avremmo alzata.",ef:{m:9,p:8,t:6}},
  {tone:"diretto",txt:"A chi non ci credeva. Questa coppa ce la siamo presa con merito.",ef:{m:11,p:9,t:-2}},
  {tone:"umile",txt:"Alla mia famiglia. Ogni sacrificio stasera ha un senso.",ef:{m:8,p:7,t:7}},
]},
{ctx:["f_coppa"],g211:1,y:1,e211:["finale_persa"],q:"Finale di coppa persa. Cosa vi dite adesso nello spogliatoio?",a:[
  {tone:"diplomatico",txt:"Che arrivare fin qui non era scontato. Stasera ci è mancato l'ultimo passo.",ef:{m:-2,p:4,t:6}},
  {tone:"diretto",txt:"Poco. Una finale non si gioca così, e lo sappiamo tutti.",ef:{m:-4,p:4,t:-3}},
  {tone:"umile",txt:"Che questa sconfitta deve restarci dentro, per la prossima volta.",ef:{m:-2,p:2,t:7}},
]},
{ctx:["f_coppa","f_europa","f_nazionale"],g211:1,y:1,r:["draw"],e211:["passa"],q:"Decisi i rigori. Come si vivono quei momenti dal campo?",a:[
  {tone:"diplomatico",txt:"Con il cuore in gola. Bravi tutti, anche chi ha avuto il coraggio di presentarsi sul dischetto.",ef:{m:6,p:5,t:6}},
  {tone:"diretto",txt:"Sono la parte più bella. Lì si vede chi ha i nervi saldi.",ef:{m:8,p:7,t:-1}},
  {tone:"umile",txt:"Non riuscivo a guardare. È andata bene, ma dovevamo chiuderla prima.",ef:{m:4,p:3,t:7}},
]},
{ctx:["f_coppa","f_europa","f_nazionale"],g211:1,y:1,r:["draw"],e211:["eliminato","finale_persa"],q:"Fuori ai rigori. Cosa ti passa per la testa adesso?",a:[
  {tone:"diplomatico",txt:"Che ai rigori può succedere. Abbiamo dato tutto, non abbiamo niente da rimproverarci.",ef:{m:-2,p:4,t:6}},
  {tone:"diretto",txt:"Che dovevamo chiuderla prima. Ai rigori è una lotteria e stasera l'abbiamo persa.",ef:{m:-3,p:4,t:-2}},
  {tone:"umile",txt:"Tanta delusione. Ma chi ha sbagliato va abbracciato, non giudicato.",ef:{m:-2,p:3,t:8}},
]},
{ctx:["f_nazionale"],g211:1,e211:["eliminato"],q:"La Nazionale esce dal torneo. Cosa è mancato?",a:[
  {tone:"diplomatico",txt:"Qualcosa in ogni reparto. Chiediamo scusa a chi ci ha seguito da casa.",ef:{m:-3,p:4,t:5}},
  {tone:"diretto",txt:"La concretezza. Abbiamo creato tanto e raccolto poco.",ef:{m:-3,p:4,t:-2}},
  {tone:"umile",txt:"Parlo per me: dovevo incidere di più. Questa maglia merita di meglio.",ef:{m:-2,p:2,t:7}},
]},
{ctx:["f_nazionale"],g211:1,e211:["passa"],q:"La Nazionale passa il turno. Che aria si respira nel gruppo?",a:[
  {tone:"diplomatico",txt:"Aria serena. Siamo un gruppo unito e si vede in campo.",ef:{m:6,p:6,t:5}},
  {tone:"diretto",txt:"Aria di chi vuole arrivare in fondo. Non ci basta questo turno.",ef:{m:8,p:8,t:-2}},
  {tone:"umile",txt:"Contenti, ma con i piedi per terra. Il prossimo avversario sarà più duro.",ef:{m:4,p:4,t:7}},
]},
{ctx:["f_nazionale"],g211:1,e211:["campione"],q:"Campioni con la Nazionale. Cosa significa per te?",a:[
  {tone:"diplomatico",txt:"Significa aver reso felice un paese intero. Non c'è niente di più grande.",ef:{m:11,p:12,t:5}},
  {tone:"diretto",txt:"Il sogno di quando ero bambino. E l'abbiamo vinto da protagonisti.",ef:{m:12,p:12,t:-1}},
  {tone:"umile",txt:"Ancora non ci credo. Penso a chi mi ha portato fin qui.",ef:{m:9,p:10,t:7}},
]},
{ctx:["f_nazionale"],g211:1,e211:["finale_persa"],q:"Finale persa con la Nazionale. Come si riparte da una notte così?",a:[
  {tone:"diplomatico",txt:"Con orgoglio per il cammino fatto. Stasera è dura, ma questa squadra ha un futuro.",ef:{m:-2,p:5,t:6}},
  {tone:"diretto",txt:"Con la rabbia. Le finali non si giocano, si vincono, e noi l'abbiamo lasciata andare.",ef:{m:-4,p:5,t:-2}},
  {tone:"umile",txt:"Dal lavoro. Ci vorrà tempo per smaltirla.",ef:{m:-2,p:3,t:7}},
]},
/* --- la tua partita: gol, assist, voto, rimonta, espulsione --- */
{ctx:["f_tripletta"],y:1,r211:["win","draw"],festa211:1,q:"Tripletta! Il pallone te lo porti a casa: dove lo metterai?",a:[
  {tone:"diplomatico",txt:"In bacheca, con le firme dei compagni. Senza di loro non sarebbero arrivati tre gol.",ef:{m:8,p:8,t:5}},
  {tone:"diretto",txt:"In salotto, ben in vista. Serate così vanno ricordate.",ef:{m:11,p:10,t:-3}},
  {tone:"umile",txt:"Lo regalo a mio padre. È lui che mi portava agli allenamenti da piccolo.",ef:{m:6,p:7,t:6}},
]},
{ctx:["f_doppietta"],y:1,r211:["win"],q:"Doppietta oggi. Quale dei due gol ti è piaciuto di più?",a:[
  {tone:"diplomatico",txt:"Il secondo, perché è nato da un'azione corale. Era il gol della squadra.",ef:{m:6,p:6,t:5}},
  {tone:"diretto",txt:"Il primo. Ho deciso io dove metterla e l'ho messa lì.",ef:{m:9,p:8,t:-3}},
  {tone:"umile",txt:"Tutti e due, ma ne ho sbagliato un terzo che mi fa ancora arrabbiare.",ef:{m:4,p:5,t:7}},
]},
{ctx:["f_doppietta"],r:["loss","draw"],y:1,q:"Due gol tuoi non sono bastati per vincere. Rimane l'amaro in bocca?",a:[
  {tone:"diplomatico",txt:"I gol contano se arrivano i punti. Oggi non è bastato, ripartiamo insieme.",ef:{m:2,p:5,t:6}},
  {tone:"diretto",txt:"Sì. Io ho fatto la mia parte, dietro dobbiamo concedere meno.",ef:{m:4,p:6,t:-5}},
  {tone:"umile",txt:"Avrei scambiato i miei due gol con una vittoria senza pensarci.",ef:{m:2,p:4,t:8}},
]},
{ctx:["f_gol"],r:["win"],y:1,q:"Il tuo gol ha messo la partita sulla strada giusta. Raccontaci quell'azione.",a:[
  {tone:"diplomatico",txt:"Un'azione costruita bene da tutti, io ho solo messo l'ultimo tocco.",ef:{m:5,p:5,t:5}},
  {tone:"diretto",txt:"Ho visto lo spazio prima degli altri e non ho esitato. Istinto da attaccante.",ef:{m:8,p:7,t:-2}},
  {tone:"umile",txt:"Un po' di fortuna nel rimbalzo, lo ammetto. Ma in area bisogna esserci.",ef:{m:4,p:3,t:7}},
]},
{ctx:["f_gol"],r:["loss"],y:1,q:"Hai segnato, ma la squadra ha perso. Che sapore ha questo gol?",a:[
  {tone:"diplomatico",txt:"Nessun sapore. Il gol serve se porta punti, oggi purtroppo no.",ef:{m:1,p:4,t:6}},
  {tone:"diretto",txt:"Agrodolce. La mia parte l'ho fatta, ma da solo non si vince.",ef:{m:3,p:5,t:-4}},
  {tone:"umile",txt:"Lo dimentico subito. Conta solo rialzarsi la prossima settimana.",ef:{m:1,p:3,t:7}},
]},
{ctx:["f_gol"],r:["draw"],y:1,q:"Il tuo gol vale un punto. Lo prendi o speravi di più?",a:[
  {tone:"diplomatico",txt:"Lo prendiamo. Un punto in campionato non si butta mai.",ef:{m:3,p:4,t:6}},
  {tone:"diretto",txt:"Speravo di più. Con un po' di cattiveria ne facevamo un altro.",ef:{m:4,p:5,t:-2}},
  {tone:"umile",txt:"Contento di aver aiutato. La prossima proverò a fare quel passo in più.",ef:{m:3,p:3,t:7}},
]},
{ctx:["f_assist"],y:1,q:"Oggi l'assist l'hai fatto tu. Ti piace di più servire o segnare?",a:[
  {tone:"diplomatico",txt:"Servire. Vedere un compagno esultare grazie a te è una gioia pulita.",ef:{m:5,p:4,t:7}},
  {tone:"diretto",txt:"Segnare, sempre. Ma quando il compagno è messo meglio la passo.",ef:{m:6,p:6,t:-1}},
  {tone:"umile",txt:"Non fa differenza. Basta che il pallone finisca in rete.",ef:{m:4,p:3,t:7}},
]},
{ctx:["f_assist"],r:["loss","draw"],y:1,q:"Il tuo assist non è bastato. Cosa è mancato alla squadra?",a:[
  {tone:"diplomatico",txt:"Un po' di concretezza. Le occasioni le abbiamo create, dobbiamo chiuderle.",ef:{m:1,p:3,t:6}},
  {tone:"diretto",txt:"Attenzione dietro. Davanti abbiamo fatto il nostro, dietro abbiamo regalato.",ef:{m:2,p:4,t:-4}},
  {tone:"umile",txt:"È mancato qualcosa anche da me. Potevo inventare di più nel finale.",ef:{m:1,p:2,t:7}},
]},
{ctx:["f_voto_alto"],y:1,r211:["win"],q:"I giornali ti daranno un voto altissimo domani. Ti sei sentito il migliore in campo?",a:[
  {tone:"diplomatico",txt:"Il migliore è stato il gruppo. Io mi sono trovato nelle condizioni giuste.",ef:{m:6,p:5,t:6}},
  {tone:"diretto",txt:"Sì. Oggi mi riusciva tutto e l'ho sentito dal primo minuto.",ef:{m:9,p:8,t:-3}},
  {tone:"umile",txt:"I voti non li leggo. Domani in allenamento si riparte da zero.",ef:{m:4,p:3,t:7}},
]},
{ctx:["f_voto_alto"],r:["loss","draw"],y:1,q:"La tua partita è stata ottima, il risultato no. Come convivi con questa contraddizione?",a:[
  {tone:"diplomatico",txt:"Il calcio è di squadra: se non vinciamo, la mia prestazione conta poco.",ef:{m:2,p:4,t:6}},
  {tone:"diretto",txt:"Male. Ho dato tutto e torno a casa senza i tre punti.",ef:{m:3,p:5,t:-3}},
  {tone:"umile",txt:"Mi tengo le cose buone e lavoro su quello che è mancato a tutti.",ef:{m:2,p:3,t:7}},
]},
{ctx:["f_voto_basso"],y:1,q:"Non è stata la tua giornata migliore. Cosa non ha funzionato?",a:[
  {tone:"diplomatico",txt:"Non sono riuscito a entrare in partita. Me ne assumo la responsabilità.",ef:{m:-2,p:2,t:6}},
  {tone:"diretto",txt:"Mi arrivavano pochi palloni giocabili. Così è difficile incidere.",ef:{m:1,p:3,t:-5}},
  {tone:"umile",txt:"Tutto, sinceramente. Torno a casa, rivedo la partita e lavoro sugli errori.",ef:{m:-1,p:2,t:8}},
]},
{ctx:["f_voto_basso"],r:["win"],y:1,q:"La squadra ha vinto, ma tu sei sembrato fuori dal gioco. Ti preoccupa?",a:[
  {tone:"diplomatico",txt:"No, l'importante era vincere. Ci sono giorni in cui aiuti in altri modi.",ef:{m:1,p:2,t:7}},
  {tone:"diretto",txt:"Un po' sì. Non mi piace vincere senza lasciare il segno.",ef:{m:2,p:3,t:-1}},
  {tone:"umile",txt:"Mi serve da lezione. Per fortuna i compagni oggi hanno fatto la differenza.",ef:{m:1,p:2,t:8}},
]},
{ctx:["f_rimonta"],y:1,q:"Eravate sotto e l'avete ribaltata. Cosa vi siete detti nello spogliatoio?",a:[
  {tone:"diplomatico",txt:"Che dovevamo crederci tutti insieme. Questo gruppo non molla mai.",ef:{m:7,p:5,t:6}},
  {tone:"diretto",txt:"Qualche parola forte, e ha funzionato. Ci voleva una scossa.",ef:{m:8,p:6,t:-1}},
  {tone:"umile",txt:"Poche parole, tanta rabbia. Il merito è del mister che ci ha dato la scossa.",ef:{m:5,p:4,t:8}},
]},
{ctx:["f_espulso"],y:1,q:"Il cartellino rosso ha cambiato la partita. Ti senti in colpa con i compagni?",a:[
  {tone:"diplomatico",txt:"Sì, e chiedo scusa a tutti. Ho lasciato la squadra in dieci, non deve succedere.",ef:{m:-3,p:2,t:6}},
  {tone:"diretto",txt:"L'arbitro è stato severo. Era un intervento di gioco, nient'altro.",ef:{m:-1,p:3,t:-5}},
  {tone:"umile",txt:"Ho sbagliato e pagherò. La lezione l'ho capita.",ef:{m:-2,p:2,t:8}},
]},
];
/* i fatti veri della partita: dalla posta (etichetta di posta165) e dal risultato registrato */
function fatti183(p,r,posta){
  const f=new Set();if(!r)return f;
  const g=r.goals|0,a=r.assists|0,c=String(r.context||"");
  if(g>=3)f.add("f_tripletta");else if(g===2)f.add("f_doppietta");else if(g===1)f.add("f_gol");
  if(a>=1)f.add("f_assist");
  if(typeof r.rating==="number"){if(r.rating>=7.8)f.add("f_voto_alto");else if(r.rating>0&&r.rating<=5.5)f.add("f_voto_basso");}
  if(r.wasBehind&&r.won)f.add("f_rimonta");
  if(r.sentOff||r.matchStatus==="sent_off")f.add("f_espulso");
  if(/^(national|nationsCup|euroMondiale)/.test(c))f.add("f_nazionale");else if(/^euro/.test(c))f.add("f_europa");else if(c==="cup")f.add("f_coppa");
  const L=String(posta||"");
  if(/Derby|🔥/.test(L))f.add("f_derby");
  if(/Ex club/.test(L))f.add("f_ex");
  if(/rivale/i.test(L))f.add("f_rivale");
  if(/vertice|capolista/.test(L))f.add("f_vertice");
  if(/Corsa al titolo/.test(L))f.add("f_titolo");
  if(/salvezza/i.test(L))f.add("f_salvezza");
  if(/Scontro diretto/.test(L))f.add("f_scontro");
  if(/Finale di stagione/.test(L))f.add("f_finale");
  if(/presenza in carriera/.test(L))f.add("f_presenze");
  if(/gol dai/.test(L)&&g>=1)f.add("f_traguardo_gol");
  if(/infortunio/.test(L))f.add("f_rientro");
  if(/Contratto/.test(L))f.add("f_contratto");
  if(/Coppa europea/.test(L))f.add("f_europa");else if(/Coppa/.test(L)&&!f.has("f_nazionale")&&!f.has("f_europa"))f.add("f_coppa");
  if(/Nazionale/.test(L))f.add("f_nazionale");
  return f;
}
const _POSTA183=["f_derby","f_ex","f_rivale","f_vertice","f_titolo","f_salvezza","f_scontro","f_finale","f_presenze","f_traguardo_gol","f_rientro","f_contratto","f_coppa","f_europa","f_nazionale"];
/* memoria della stagione nel salvataggio: hash delle domande gia' fatte */
/* [giro 378 · PO-656, stessa regola della «Tua storia» (giro 362, decisione PO «Sempre il numero»)] «il tuo rivale di sempre»
   usciva anche alla prima stagione. Le stagioni vere della rivalita' sono le stesse di storyChapter (src/18, _anni355): il minore fra
   stagioni da professionista (season-proSeason+1) e stagioni del rivale (rival.seasons). Dalla terza «da N stagioni», in seconda
   «dalla scorsa stagione», in prima nessuna frase sugli anni. Il testo cambia solo all'uscita (testoRivale378): la memoria della
   stagione (hIv183) resta sul testo del catalogo (_q378), cosi' la domanda non si ripete. Rosso: window.__CPM_NO_G378 = testo di prima. */
const _no378=()=>{try{return typeof window!=="undefined"&&!!window.__CPM_NO_G378;}catch(_e){return false;}};
function anniRivale378(p){try{const r=p&&p.rival,sn=(p&&p.season)||1;const aR=Math.max(1,(r&&r.seasons)||1);
  const aP=(p&&typeof p.proSeason==="number")?Math.max(1,sn-p.proSeason+1):aR;return Math.min(aR,aP);}catch(_e){return 1;}}
function testoRivale378(p,q){try{
  if(!q||_no378()||String(q.q||"").indexOf("il tuo rivale di sempre")<0)return q;
  const n=anniRivale378(p);
  const chi=n>=3?`il tuo rivale da ${n} stagioni`:n===2?"il tuo rivale dalla scorsa stagione":"il tuo rivale";
  return{...q,q:String(q.q).replace("il tuo rivale di sempre",chi),_q378:q._q378||q.q};
}catch(_e){return q;}}
const hIv183=q=>hashStr(String((q&&(q._q378||q.q))||q||""));
function memSetIv183(p){const m=p&&p.ivMem183;return new Set((m&&m.s===(p.season||1)&&Array.isArray(m.h))?m.h:[]);}
function memIv183(p,q){const sn=(p&&p.season)||1;const m=p&&p.ivMem183;const h=(m&&m.s===sn&&Array.isArray(m.h))?m.h:[];const k=hIv183(q);
  return{...p,ivMem183:{s:sn,h:h.indexOf(k)>=0?h:[...h,k].slice(-400)}};}
const _okIv183=(q,p,v)=>{if((p.proStatus||"u18")!=="pro"&&q.y!==1)return false;if(!q.cond)return true;try{return !!q.cond(p,v);}catch(e){return false;}};
function _pickSeed183(pool,seed){return pool.length?pool[hashStr(seed)%pool.length]:null;}
/* [giro 211 · PO-473] il PO dal telefono, dopo una SCONFITTA con ELIMINAZIONE agli ottavi di coppa europea: «Serata europea.
   Che sensazione dà giocare in questo palcoscenico?» con tre risposte celebrative. La domanda non guardava il risultato e
   nessuna domanda conosceva l'ESITO DEL TURNO (un pareggio a eliminazione diretta si decide ai rigori). Ora:
   - esitoTurno211: dal salvataggio e dal risultato, con gli STESSI semi dei rigori della risoluzione (euroko/cupko/natko/natcup,
     come _koPen85 in src/18) → nessuno (partita senza eliminazione) · passa · eliminato · campione · finale_persa;
   - coerente211: una domanda dichiara il risultato (r, e r211 a gioco corretto) e l'esito (e211) che presuppone; quelle che non lo
     dichiarano non parlano di punti e classifica fuori dal campionato e, in un pareggio a eliminazione diretta, non presuppongono
     il pareggio (il «punto» non esiste: decidono i rigori);
   - fra i fatti della posta, prima le domande che parlano dell'esito del turno; ogni esito ha le sue domande.
   Rosso __CPM_NO_G211 = la scelta di prima (niente esito, niente domande nuove). Guardiano tests/visual/interviste-211.mjs. */
function _no211iv(){return typeof window!=='undefined'&&!!window.__CPM_NO_G211;}
function esitoTurno211(p,r){try{
  if(!p||!r)return null;const c=String(r.context||""),sn=(p.season||1);let seme=null,fin=false;
  if(c==="euro_ko"){const md=(p.calendar||[]).find(m=>m&&m.week===(p.week||1)&&m.type==="euro"&&!m.played);const ph=(md&&md.euroPhase)||(p.euro&&p.euro.phase)||"r16";seme="euroko|"+sn+"|"+ph;fin=ph==="final";}
  else if(c==="cup"&&p.cup&&p.cup.active&&!p.cup.eliminated){const rd=p.cup.round||1;seme="cupko|"+sn+"|"+rd;fin=rd>=4;}
  else if(c==="euroMondiale_ko"){const ph=(p.euroMondiale&&p.euroMondiale.koPhase)||"r16";seme="natko|"+sn+"|"+ph;fin=ph==="final";}
  else if(c==="nationsCup"&&p.nationsCupQueue&&p.nationsCupQueue.isFinal&&(p.nationsCupQueue.matchIdx||0)>=((p.nationsCupQueue.opponents||[]).length-1)){seme="natcup|"+sn+"|final";fin=true;}
  const lega=!c||c==="career"||c==="league";
  /* [giro 222 · PO-479 — rosso __CPM_NO_G222] L'ULTIMA GIORNATA DEL GIRONE CHE ELIMINA E' UN'ELIMINAZIONE. Prima l'esito usciva
     «nessuno» (l'eliminazione nasce dalla classifica del girone, calcolata dopo l'intervista) e una sconfitta che chiudeva il girone
     fuori riceveva «Serata europea amara… il girone è ancora aperto». Ora si calcola qui con la STESSA regola della risoluzione:
     coppa europea → euroGroupKOPatch (src/17) sul salvataggio con questa partita aggiunta, come fa onMatchEnd; Europeo/Mondiale →
     ultima partita del girone e meno di 4 punti, come _emGroupOut in src/18. Solo l'eliminazione cambia (decisione PO): chi si
     qualifica resta «nessuno» come prima. */
  /* [giro 239 · PO-497 — rosso __CPM_NO_G239] LA SCONFITTA CHE QUALIFICA. Prima una sconfitta all'ultima giornata del girone che
     pero' qualificava restava «nessuno» e riceveva «Serata europea amara… il girone è ancora aperto» (girone chiuso). Ora, con la
     stessa regola che decide l'eliminazione (euroGroupKOPatch per la coppa europea, 4 punti per Europeo/Mondiale), la sconfitta che
     passa il girone e' l'esito «qualificato»: domanda dedicata (e211 qualificato) e rilancio dedicato (RILANCIO239). Vittorie e
     pareggi che qualificano restano «nessuno» (decisione PO del giro 222: cambia solo questo caso). */
  if(!seme&&!_no222iv()){
    if(c==="euro_group"&&p.euro&&p.euro.phase==="group"&&typeof euroGroupKOPatch==="function"){
      const md=(p.calendar||[]).find(m=>m&&m.week===(p.week||1)&&(m.type==="euro_group"||m.type==="euro")&&!m.played);
      const gr=[...(p.euro.groupResults||[]),{opp:r.opponent,oppCol:r.oppCol,home:md?md.isHome:undefined,won:r.won,drew:r.drew,hs:r.homeScore,as:r.awayScore}];
      const cal=(p.calendar||[]).map(m=>(md&&m.matchday===md.matchday)?{...m,played:true}:m);
      const k=euroGroupKOPatch({...p,calendar:cal,euro:{...p.euro,groupResults:gr,pts:(p.euro.pts||0)+(r.won?3:r.drew?1:0)}});
      if(k&&k.euro&&k.euro.eliminated)return{ko:false,girone:true,turno:"eliminato",lega:false,rigori:false};
      if(k&&k.euro&&k.euro.qualified&&!r.won&&!r.drew&&!_no239iv())return{ko:false,girone:true,turno:"qualificato",lega:false,rigori:false};/* [giro 239 · PO-497] */
    }
    if(c==="euroMondiale_group"&&p.euroMondiale){const em=p.euroMondiale,n=(em.groupOpponents||[]).length;
      if(n&&((em.groupMatchIdx||0)+1)>=n&&((em.groupPts||0)+(r.won?3:r.drew?1:0))<4)return{ko:false,girone:true,turno:"eliminato",lega:false,rigori:false};
      if(n&&((em.groupMatchIdx||0)+1)>=n&&!r.won&&!r.drew&&!_no239iv())return{ko:false,girone:true,turno:"qualificato",lega:false,rigori:false};/* [giro 239 · PO-497] */}
  }
  if(!seme)return{ko:false,turno:"nessuno",lega,rigori:false,chiusa:lega&&classificaChiusa8(p)};
  const passa=!!r.won||(!!r.drew&&typeof koShootoutWin==="function"&&!!koShootoutWin(p,seme));
  return{ko:true,turno:passa?(fin?"campione":"passa"):(fin?"finale_persa":"eliminato"),lega:false,rigori:!!r.drew};
}catch(e){return null;}}
/* [giro classifica-chiusa · Antonio 10/12 e 14/12: «Era l'ultima partita!» · rosso __CPM_NO_GCLC] LA CLASSIFICA NON SI CHIEDE QUANDO E' CHIUSA.
   Foto: all'ultima giornata (e con titolo gia' vinto) il giornalista rilanciava «E la classifica? Ci pensi, o davvero guardi solo alla
   prossima partita?». Causa: il filtro dei temi di classifica (_LEGA211) valeva solo fuori dal campionato. Ora un'intervista di
   campionato porta es.chiusa quando e' l'ultima giornata di lega (nessuna gara di lega non giocata dopo questa settimana) o il
   verdetto e' scritto (titolo vinto, retrocessione certa): domande e rilanci che parlano di classifica,
   punti o prossima partita da inseguire sono scartati. Se il filtro svuotasse la lista, resta la lista intera (come il giro 222). */
function _noGclc(){return typeof window!=='undefined'&&!!window.__CPM_NO_GCLC;}
function classificaChiusa8(p){try{if(_noGclc()||!p)return false;
  const wk=p.week||1,lg=(p.calendar||[]).filter(m=>m&&(!m.type||m.type==="league"));
  if(lg.length&&!lg.some(m=>!m.played&&(m.week||0)>wk))return true;
  const v=typeof verdettoDeciso==="function"?verdettoDeciso(p,p.standings,wk):null;
  return !!(v&&(v.titoloVinto||v.retroCerta));}catch(e){return false;}}
const _CLCH8=/(?:classifica|prossima partita|zona europea|zona calda|retroced|punti)/i;
const _LEGA211=/(?:tre punti|un punto|i punti|punti pesant|classifica|retroced|zona calda|zona europea|in campionato)/i;
function coerente211(q,res,es){
  const rr=q.r211||q.r;if(rr&&rr.indexOf(res)<0)return false;
  if(!es)return true;
  if(!es.rigori&&es.girone&&!_no222iv()&&/rigori/i.test(String(q.q||"")))return false;/* [giro 222] un girone non va ai rigori: «Fuori ai rigori» dopo un pareggio che chiude il girone fuori sarebbe falso */
  if(q.e211)return q.e211.indexOf(es.turno)>=0;
  if(q.festa211&&(es.turno==="eliminato"||es.turno==="finale_persa"))return false;/* risposte di festa: mai dopo un'eliminazione */
  if(!es.lega&&_LEGA211.test(String(q.q||"")+" "+(q.a||[]).map(x=>x&&x.txt).join(" ")))return false;
  if(es.chiusa&&_CLCH8.test(String(q.q||"")))return false;/* [giro classifica-chiusa] */
  if(es.ko&&res==="draw"&&((q.ctx||[]).indexOf("draw")>=0||(q.r&&q.r.indexOf("draw")>=0)))return false;
  return true;
}
/* la domanda post partita: fatti della posta → fatti della tua partita → risultato; mai una gia' fatta in stagione */
function poolPost183(p,r,posta){
  const mem=memSetIv183(p),F=fatti183(p,r,posta),res=r.won?"win":r.drew?"draw":"loss";
  const v={isHome:typeof r.isHome==="boolean"?r.isHome:null,matchResult:r};
  const g211=!_no211iv();const es=g211?esitoTurno211(p,r):null;
  const okF=q=>q.ctx.some(c=>F.has(c))&&(g211/* il risultato lo giudica coerente211 (r211 prima di r) */||!q.r||q.r.indexOf(res)>=0)&&(!q.c||F.has(q.c))&&!mem.has(hIv183(q))&&_okIv183(q,p,v)&&(g211?coerente211(q,res,es):!q.g211);
  const tierA=IV_FATTI183.filter(q=>okF(q)&&q.ctx.some(c=>_POSTA183.indexOf(c)>=0));
  const tierB=IV_FATTI183.filter(q=>okF(q)&&!q.ctx.some(c=>_POSTA183.indexOf(c)>=0));
  const tierC=INTERVIEW_QS.filter(q=>q.ctx.indexOf(res)>=0&&!mem.has(hIv183(q))&&_okIv183(q,p,v)&&(!g211||coerente211(q,res,es)));
  /* fra i fatti, prima quelli scritti con una condizione sulla partita (il tuo gol, il voto…), che sono i piu' specifici */
  const tierC1=tierC.filter(q=>q.cond&&/matchResult|isHome/.test(String(q.cond)));
  /* [giro 211] a eliminazione diretta, fra i fatti della posta prima quelli che parlano dell'esito del turno */
  const tierA0=(es&&(es.ko||(es.girone&&!_no222iv())))?tierA.filter(q=>!!q.e211&&q.e211.indexOf("nessuno")<0):[];
  const pool=tierA0.length?tierA0:tierA.length?tierA:tierB.length?tierB:tierC1.length?tierC1:tierC;
  return{pool,tierA,tierB,tierC,esito:es,res};
}
function scegliPost183(p,r,posta){
  const seed=(p.name||"")+"|"+(p.season||1)+"|"+(p.week||1)+"|"+(r.opponent||"")+"|post183";
  return _pickSeed183(poolPost183(p,r,posta).pool,seed);
}
/* LA DECISIONE: c'e' l'intervista dopo questa partita, e con quale domanda? Funzione pura (legge il salvataggio, la voce
   di calendario e il risultato registrato; nessun sorteggio libero). */
function intervista183(p,md,r){try{
  if(!p||!r)return{si:false,motivo:"nessuna partita"};
  if(!_g183()){const iw=pickInterviewByCtx(p,r);return{si:true,q:iw.q,paper:iw.paper,motivo:"sempre (rosso 183)"};}
  const c=String(r.context||"");
  let posta=null;
  if(/^(national|nationsCup|euroMondiale)/.test(c))posta="🏳️ Nazionale";
  else if(/^euro/.test(c))posta="🌍 Coppa europea";
  else{try{posta=(typeof posta165==="function")?posta165(p,md||{type:c==="cup"?"cup":"league",opponentName:r.opponent}):null;}catch(e){posta=null;}}
  if(!posta&&(r.goals|0)>=3)posta="🎩 Tripletta";
  /* [giro 259] il seme della sorpresa usa l'ID del club avversario, stabile ai rinomini (col nome, il rinomino 248/251 di «kol»
     accendeva e spegneva la sorpresa sulla stessa partita); fuori campionato (nessuna voce di calendario) resta il nome. Rosso
     __CPM_NO_G259 = il nome, come prima. */
  const _avv259=(!_no259()&&md&&md.opponentId)?md.opponentId:(r.opponent||"");
  const sorpresa=!posta&&(hashStr((p.name||"")+"|"+(p.season||1)+"|"+(p.week||1)+"|"+_avv259+"|sorpresa183")%8===0);
  if(!posta&&!sorpresa)return{si:false,motivo:"nessuna posta"};
  const q=testoRivale378(p,scegliPost183(p,r,posta));/* [giro 378] */
  if(!q)return{si:false,motivo:"catalogo della stagione esaurito"};
  return{si:true,q,paper:NEWSPAPERS[hashStr((p.name||"")+"|"+(p.week||1)+"|carta183")%NEWSPAPERS.length],motivo:posta||"🎲 Sorpresa"};
}catch(e){return{si:false,motivo:"errore "+(e&&e.message)};}}
/* l'intervista della settimana: le stesse domande di prima, ma mai una gia' fatta in stagione */
function intervistaSett183(p){try{
  if(!_g183()){const iw=pickInterviewByCtx(p);return{q:iw.q,paper:iw.paper};}
  const iw=pickInterviewByCtx(p,null,memSetIv183(p));
  return iw?{q:iw.q,paper:iw.paper}:null;
}catch(e){return null;}}
/* [giro 911 · PO-598 pezzo 1 di 2 — Antonio 21/11 «Sì, in un vagone dopo»: infortuni dei compagni] STATO FISICO DELLA ROSA.
   MISURATO: la rosa (generateTeamRoster, src/09) porta solo nome, ruolo, linea e numero; nessun compagno ha una condizione, una
   fragilita' o un infortunio, quindi il rischio dell'eroe non si puo' applicare a nessun altro. ORA il salvataggio porta
   `player.statoRosa911` = {v:1, club:<id del club>, s:<stagione>, g:{<nome>:{c,r,i}}} con UNA voce per ognuno dei 22 compagni
   (lo slot 10 della rosa e' l'eroe e resta fuori):
     c  condizione 0..100 (all'arrivo 84..100, dal seme club+nome)
     r  fragilita' 0,70..1,30 (moltiplicatore del rischio che usera' il pezzo 2; fissa per giocatore, dal seme club+nome)
     i  infortunio: null (il pezzo 2 lo riempira' con {tipo,sett})
   DETERMINISTICO (solo hashStr, mai Math.random) e SENZA EFFETTI: nessuno lo legge, ne' la partita ne' la formazione.
   La rosa non si tocca (il giro 886 la cambia per gli stranieri): lo stato si allinea per NOME, quindi chi arriva prende una voce
   nuova, chi resta tiene la sua (un infortunio lungo del pezzo 2 passera' l'estate), chi parte esce, e al cambio di club si
   riparte dalla rosa nuova. Campo ADDITIVO, nessun salto di SAVE_VERSION: migratePlayer lo crea o lo ripara al caricamento, e
   CareerApp lo riallinea quando cambiano club o stagione. Rosso window.__CPM_NO_G911: nessuno stato, nessun campo scritto. */
function _no911(){try{return typeof window!=='undefined'&&!!window.__CPM_NO_G911;}catch(_e){return false;}}
function _mix911(h){h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;return (h^(h>>>16))>>>0;}
function voceFisica911(clubId,nome){const h=_mix911(hashStr("fisico911|"+String(clubId||"x")+"|"+String(nome||"")));
  return {c:84+(h%17),r:Math.round((0.70+((_mix911(h^0x9e3779b9)%61)/100))*100)/100,i:null};}
/* la voce e' sana se ha i tre campi nei loro intervalli: una voce rotta si rifa' dal seme (stesso valore dell'arrivo) */
function _voceOk911(v){return !!v&&typeof v==="object"&&typeof v.c==="number"&&v.c>=0&&v.c<=100&&typeof v.r==="number"&&v.r>=0.5&&v.r<=1.5&&(v.i===null||typeof v.i==="object");}
function statoRosa911(club,season,prev){if(!club)return null;
  const id=String(club.id||club.n||"x"),s=Math.max(1,season||1);let ros=[];try{ros=generateTeamRoster(club,s)||[];}catch(_e){ros=[];}
  const vec=(prev&&prev.v===1&&prev.club===id&&prev.g&&typeof prev.g==="object")?prev.g:{};const g={};
  ros.forEach((q,k)=>{if(k===10||!q||!q.name)return;g[q.name]=_voceOk911(vec[q.name])?vec[q.name]:voceFisica911(id,q.name);});
  /* [giro 914] il segnalibro della settimana (`t`, vedi passoRosa914) resta finche' restano club e stagione */
  const t=(prev&&prev.v===1&&prev.club===id&&prev.s===s&&prev.t&&typeof prev.t==="object")?prev.t:null;
  return t?{v:1,club:id,s,g,t}:{v:1,club:id,s,g};}
/* null = gia' allineato (o rosso, o niente club); altrimenti il player col campo nuovo. Puro. */
function allineaStatoRosa911(p){if(_no911()||!p||!p.club)return null;
  const cur=p.statoRosa911,nx=statoRosa911(p.club,p.season||1,cur);if(!nx)return null;
  if(cur&&JSON.stringify(cur)===JSON.stringify(nx))return null;return {...p,statoRosa911:nx};}
if(typeof window!=='undefined'){window.__CPM_STATO911=statoRosa911;window.__CPM_ALLINEA911=allineaStatoRosa911;}
/* [giro 914 · PO-598 pezzo 2 di 2 — Antonio 21/11 «Sì, in un vagone dopo»: «stesso rischio dell'eroe sugli 11 titolari (~6 infortuni
   di compagni a stagione) e formazione che cambia»] GLI INFORTUNI DEI COMPAGNI.
   MISURATO prima: lo stato del giro 911 (c condizione, r fragilita', i infortunio) c'era ma nessuno lo leggeva: 0 infortuni di compagni
   in qualunque carriera, e l'undici in campo era sempre lo slot 0..9 di generateTeamRoster.
   ORA:
   (1) passoRosa914(p, rischio): per OGNI settimana passata (segnalibro statoRosa911.t = {s,w}, l'ultima settimana gia' contata), se
       in quella settimana il club aveva una partita in calendario, i 10 compagni titolari IN CAMPO (rosaInCampo914, slot 0..9: l'eroe
       e' lo slot 10 e ha il suo sistema) tirano l'infortunio con LA STESSA FUNZIONE DELL'EROE (rischio310 di CareerApp, passata qui:
       se cambia quella dell'eroe cambia anche questa) sulla fatica di partita = 100 - condizione + 12..22 (il carico virtuale di
       simInjuryRoll), per la quota di minuti di un titolare (QUOTA914, tarata sul «circa 6») e per la fragilita' r del giocatore.
       Gravita' e durate: le stesse bande di simInjuryRoll (lieve 1-2 sett., medio 3-5, grave 6-12 solo con fatica oltre 82).
       Poi ogni settimana: un infortunato scala di una settimana (a 0 torna disponibile), i sani recuperano 16 di condizione,
       i titolari pagano il carico della partita.
       Il passo NON dipende da come e' stata vissuta la settimana (Simula, Avanza, partita dal vivo): lo fa CareerApp una volta sola
       quando la settimana cambia, quindi i tre percorsi danno lo stesso esito per costruzione. Seme: club+stagione+settimana
       (solo seededRng/hashStr, mai Math.random).
       Cambio di stagione: l'estate vale 8 settimane di recupero (condizione piena, infortuni scalati di 8).
   (2) rosaInCampo914(rosa, p): nella rosa del club dell'eroe, un titolare infortunato (slot 0..9) cede il posto alla prima riserva
       sana dello stesso ruolo, poi dello stesso reparto, poi jolly/under-21 (mai un portiere fuori dalla porta, mai il portiere
       di riserva fuori dalla porta: se anche lui e' fuori, il titolare stringe i denti e resta). Il sostituto prende ruolo e linea dello slot e porta il SUO nome e il SUO numero (o914 = slot
       d'origine, letto da rosaConEroe600); l'infortunato va al posto della riserva. Formazioni, cronaca, highlight, pagelle e
       rigorista della partita leggono tutti la rosa di LiveMatch, che passa da qui.
   (3) Diario: una voce per ogni infortunio («🚑 Infortunio in squadra») e una per il rientro dopo 3 settimane o piu'.
   Rosso window.__CPM_NO_G914: nessun infortunio, nessuno scambio, l'undici di sempre. */
/* quota di minuti del titolare: l'UNICA manopola della taratura. Con 0,8 (tre cambi a partita) la misura dava 7,3 infortuni a
   stagione (1.008 stagioni, tutti i club); il PO ha chiesto «circa 6»: 0,65. */
const QUOTA914=0.65;
function _no914(){try{return typeof window!=='undefined'&&!!window.__CPM_NO_G914;}catch(_e){return false;}}
const _REP914=r=>{const s=String(r||"").toLowerCase();if(/portiere|^gk$|^por$/.test(s))return "P";if(/difensore|terzino|centrale|libero/.test(s))return "D";
  if(/mediano|centrocampista|mezzala|trequartista|regista/.test(s))return "C";if(/ala|centravanti|attaccante|punta/.test(s))return "A";return "J";};
function _ferito914(st,nome){const v=st&&st.g&&st.g[nome];return !!(v&&v.i&&typeof v.i==="object"&&(v.i.sett|0)>0);}
/* la rosa INTERA (23) del club dell'eroe con gli infortunati fuori dall'undici; un'altra rosa torna identica */
function rosaInCampo914(rosa,p){try{
  if(_no914()||!Array.isArray(rosa)||rosa.length<12||!p||!p.club)return rosa;const st=p.statoRosa911;
  if(!st||st.v!==1||st.club!==String(p.club.id||p.club.n||"x"))return rosa;
  if(!rosa.slice(0,10).some(q=>q&&_ferito914(st,q.name)))return rosa;
  const out=rosa.slice(),usati=new Set();
  for(let i=0;i<10;i++){const q=out[i];if(!q||!_ferito914(st,q.name))continue;
    const rep=_REP914(q.role),cand=[];
    for(let j=11;j<out.length;j++){const b=out[j];if(!b||usati.has(j)||_ferito914(st,b.name))continue;const rb=_REP914(b.role);
      if(rep==="P"?rb!=="P":rb==="P")continue;/* il portiere solo fra i pali */
      const sc=(b.role===q.role?0:rb===rep?1:rb==="J"?2:3);cand.push([sc,j]);}
    if(!cand.length)continue;cand.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const j=cand[0][1];usati.add(j);const b=out[j];
    const tit={...b,role:q.role,o914:j,sost914:q.name};if(q.ln!=null)tit.ln=q.ln;else delete tit.ln;
    const fuori={...q,role:b.role,o914:i,inf914:true};delete fuori.ln;
    out[i]=tit;out[j]=fuori;}
  return out;}catch(_e){return rosa;}}
/* un passo di settimana: null se non c'e' niente da fare, altrimenti {statoRosa911, diario:[...], nuovi:[...]} */
function passoRosa914(p,rischio){try{
  if(_no914()||!p||!p.club)return null;const al=allineaStatoRosa911(p),q=al||p;const st=q.statoRosa911;if(!st||st.v!==1||!st.g)return al?{statoRosa911:st,diario:[],nuovi:[]}:null;
  const s=q.season||1,w=q.week||1;let g={};Object.keys(st.g).forEach(k=>{const v=st.g[k];g[k]={...v,i:v.i?{...v.i}:null};});
  const diario=[],nuovi=[];
  const t=st.t;
  if(!t||t.s!==s){/* primo passo della stagione (o di un club nuovo): l'estate e' recupero, segnalibro alla settimana corrente */
    if(t&&t.s<s)Object.keys(g).forEach(k=>{const v=g[k];v.c=100;if(v.i){v.i.sett=Math.max(0,(v.i.sett|0)-8);if(!v.i.sett)v.i=null;}});
    return {statoRosa911:{...st,g,t:{s,w}},diario,nuovi};}
  if(w<=t.w)return al?{statoRosa911:st,diario,nuovi}:null;
  const ris=typeof rischio==="function"?rischio:((mf,fx,qq)=>(0.025+0.0004*Math.max(0,mf-40)+(mf>82?0.03:0))*fx*qq);
  const cid=String(st.club),ros=(()=>{try{return generateTeamRoster(q.club,s)||[];}catch(_e){return[];}})();
  const ruolo={};ros.forEach(x=>{if(x&&x.name)ruolo[x.name]=x.role;});
  for(let wk=t.w;wk<w&&wk<t.w+40;wk++){
    const gioca=(q.calendar||[]).some(m=>m&&m.week===wk&&!m.rinviata107);
    if(gioca){
    /* (a) la partita della settimana: i dieci compagni in campo */
    const xi=rosaInCampo914(ros,{...q,statoRosa911:{...st,g}}).slice(0,10);
    const r=seededRng(hashStr("inf914|"+cid+"|"+s+"|"+wk)^0x5bd1e995);
    xi.forEach(x=>{if(!x||!x.name||!g[x.name])return;const v=g[x.name];if(v.i)return;
      const carico=12+Math.round(r()*10),mf=Math.max(0,Math.min(100,(100-(v.c|0))+carico)),roll=r(),sev=r(),dur=r();
      v.c=Math.max(0,(v.c|0)-carico);
      if(!(roll<ris(mf,1,QUOTA914)*(+v.r||1)))return;
      let sett,tipo;if(mf>82&&sev<0.07){sett=6+Math.round(dur*6);tipo=sev<0.035?"frattura":"distorsione";}
      else if(sev<0.40){sett=3+Math.round(dur*2);tipo="stiramento";}else{sett=1+Math.round(dur);tipo="contusione";}
      v.i={tipo,sett,tot:sett,s,w:wk};nuovi.push({nome:x.name,ruolo:x.role,tipo,sett,s,w:wk});
      diario.push({season:s,week:wk,type:"story",e:"🚑",headline:`Infortunio in squadra: ${x.name}`,body:`${x.name} (${x.role}) si è fermato per ${tipo==="contusione"?"una contusione":tipo==="stiramento"?"uno stiramento":tipo==="frattura"?"una frattura":"una distorsione"}: fuori ${sett===1?"una settimana":sett+" settimane"}. Il mister schiera una riserva.`,color:"#dc2626"});});}
    /* (b) a fine settimana chi era fuori scala di una (non chi si e' fatto male in questa), i sani recuperano */
    Object.keys(g).forEach(k=>{const v=g[k];if(v.i&&!(v.i.s===s&&v.i.w===wk)){const tot=v.i.tot|0;v.i.sett=Math.max(0,(v.i.sett|0)-1);
      if(!v.i.sett){v.i=null;if(tot>=3)diario.push({season:s,week:wk+1,type:"story",e:"💪",headline:`${k} torna disponibile`,body:`Dopo ${tot} settimane fuori, il compagno (${ruolo[k]||"compagno"}) rientra in gruppo.`,color:"#16a34a"});}}
      else if(!v.i)v.c=Math.min(100,(v.c|0)+16);});
  }
  try{if(typeof window!=='undefined'&&(window.__CPM_INF914||(typeof _CPM_TEST!=="undefined"&&_CPM_TEST)))(window.__CPM_INF914=window.__CPM_INF914||[]).push(...nuovi);}catch(_e){}
  return {statoRosa911:{...st,g,t:{s,w}},diario,nuovi};}catch(_e){return null;}}
if(typeof window!=='undefined'){window.__CPM_ROSA914={campo:rosaInCampo914,passo:passoRosa914};}
/* [giro 918 · PO-1118] LA SERIE DEI RIGORI E LA SERATA DI PRESENTAZIONE NON NOMINANO UN COMPAGNO INFORTUNATO. Le due scene prendevano i nomi dalla rosa
   intera, senza passare dalla lista dei disponibili del giro 914. Ora: ferito918(p,nome) dice se il compagno e' fuori (stesso stato statoRosa911 di
   rosaInCampo914); disponibili918(rosa,p) = la rosa di rosaInCampo914 senza nessun infortunato (anche fra le riserve). Un'altra rosa torna identica.
   Rosso window.__CPM_NO_G918: le scene tornano alla rosa di prima (anche i guardiani, che provano l'esito rosso). */
function _no918(){try{return typeof window!=='undefined'&&!!window.__CPM_NO_G918;}catch(_e){return false;}}
function ferito918(p,nome){try{if(_no918()||_no914()||!p||!p.club||!nome)return false;const st=p.statoRosa911;
  if(!st||st.v!==1||st.club!==String(p.club.id||p.club.n||"x"))return false;return _ferito914(st,nome);}catch(_e){return false;}}
function disponibili918(rosa,p){try{if(_no918()||!Array.isArray(rosa))return rosa;return rosaInCampo914(rosa,p).filter(q=>q&&!ferito918(p,q.name));}catch(_e){return rosa;}}
/* i nove battitori della serie dei rigori di casa (gli ultimi nove dopo il portiere), fra chi e' disponibile: l'UNICA sorgente, la usano LiveMatch e il guardiano */
function nomiRigoristi918(rosa,p){const r=disponibili918(rosa||[],p)||[];return r.slice(1).map(x=>x&&x.name).filter(Boolean).slice(-9);}
if(typeof window!=='undefined'){window.__CPM_DISP918={ferito:ferito918,disponibili:disponibili918,rigoristi:nomiRigoristi918};}
/* [giro 853 · PO-956 «I tuoi seguaci sui social», pezzo 1 di 2 — idea accettata da Antonio 07/12 21:10 «Sì, in coda»]
   UN CONTATORE DI SEGUACI legato a partite, eventi e trasferimenti, e UN POST dopo le partite importanti col tono che scegli.
   Un solo punto d'ingresso, `allinea853(p)`: si deriva dallo stato (partite nuove in matchHistory, popolarita' cambiata, club
   cambiato) invece di toccare i tre percorsi della settimana, quindi vale per partita giocata, simulata e avanzata allo stesso
   modo. E' idempotente: chiamata due volte sullo stesso stato restituisce lo stesso oggetto. Tutto seedato (hashStr), niente
   Math.random. Campo nuovo `player.social` riempito da solo al primo passaggio: nessun bump di SAVE_VERSION.
   Nessun social reale: si parla di «post», «seguaci», «commenti»; i nomi dei tifosi sono inventati.
   Rosso __CPM_NO_G853 = niente contatore, niente post (il gioco di prima). */
function _g853(){return !(typeof window!=='undefined'&&window.__CPM_NO_G853);}
function seguaciIniziali853(p){const pop=clamp(+(p&&p.popularity)||20,0,100);return Math.round(300+pop*pop*30);}
function seguaci853(p){return(p&&p.social&&p.social.n>0)?p.social.n:seguaciIniziali853(p);}
function fmtSeguaci853(n){n=Math.max(0,Math.round(+n||0));
  if(n<1000)return String(n);
  if(n<1e6){const k=n/1000;return(k<100?k.toFixed(1):String(Math.round(k))).replace(".",",").replace(/,0$/,"")+" mila";}
  const m=n/1e6;return(m<10?m.toFixed(1):String(Math.round(m))).replace(".",",").replace(/,0$/,"")+" mln";}
function importante853(m){return !!(m&&m.rating!=null&&!m.injured&&!m.svincolato&&!m.squalificato&&(m.cup||m.euro||(m.goals|0)>=2||(+m.rating||0)>=8));}
/* il tetto morbido: piu' sei famoso piu' in alto puoi arrivare (popolarita' 20 ≈ 2,6 mln, 100 ≈ 60 mln) */
function _sat853(n,pop){const cap=2e5+pop*pop*6000;return Math.max(0.25,1-n/cap);}
function deltaPartita853(n,m,pop){
  if(!m||m.rating==null||m.injured||m.svincolato||m.squalificato)return 0;
  const r=+m.rating||6;
  let pct=0.002+(m.goals|0)*0.012+(m.assists|0)*0.006+Math.max(0,r-6.5)*0.006+(m.won?0.003:0)-(r<5.5?0.004:0);
  if(importante853(m))pct*=1.6;
  if(m.simulated)pct*=0.6;
  if(pct>0)pct*=_sat853(n,pop);
  return Math.round(n*pct+(m.goals|0)*40);}
function _clubId853(p){const c=p&&p.club;return c?String(c.id||c.n||c.name||""):"";}
function allinea853(p){try{
  if(!_g853()||!p)return p;
  const s=p.social||{},sn=p.season||1,mh=p.matchHistory||[],pop=clamp(+p.popularity||20,0,100),cid=_clubId853(p),cP=+(p.club&&p.club.p)||0;
  let n=s.n>0?s.n:seguaciIniziali853(p),visti=!p.social?mh.length/* primo passaggio (salvataggio vecchio): il punto di partenza viene dalla popolarita', le partite gia' giocate non si ricontano */:(s.sn===sn)?(s.visti|0):0;if(visti>mh.length)visti=mh.length;
  let pend=s.pend||null;const ult=[];
  mh.slice(visti).forEach(m=>{const d=deltaPartita853(n,m,pop);n+=d;
    if(d)ult.push({sn,wk:m.week||p.week||1,d,t:(m.won?"Vittoria":m.drew?"Pareggio":"Sconfitta")+" con "+(m.opponent||"l'avversario")+((m.goals|0)>0?` · ${m.goals} gol`:"")});
    if(importante853(m))pend={sn,wk:m.week||p.week||1,opp:m.opponent||"",hs:m.homeScore,as:m.awayScore,g:m.goals|0,a:m.assists|0,r:+m.rating||6,won:!!m.won,drew:!!m.drew,cup:!!m.cup,euro:!!m.euro};});
  if(s.pop!=null&&pop!==s.pop){const d=Math.round(n*(pop-s.pop)*0.004*(pop>s.pop?_sat853(n,pop):1));n+=d;if(d)ult.push({sn,wk:p.week||1,d,t:pop>s.pop?"Se ne parla: la tua popolarita' sale":"Periodo opaco: la popolarita' cala"});}
  if(s.club&&cid&&s.club!==cid){const d=Math.round(n*(0.04+Math.max(0,cP-(+s.clubP||0))/250)*_sat853(n,pop));n+=d;ult.push({sn,wk:p.week||1,d,t:"Trasferimento a "+((p.club&&(p.club.n||p.club.name))||"un club nuovo")});}
  n=Math.max(100,Math.round(n));
  if(p.social&&s.n===n&&s.sn===sn&&(s.visti|0)===mh.length&&s.pop===pop&&s.club===cid&&s.pend===pend)return p;
  return{...p,social:{...s,n,sn,visti:mh.length,pop,club:cid,clubP:cP,pend,ult:[...ult.reverse(),...(s.ult||[])].slice(0,5),post:s.post||[]}};
}catch(e){return p;}}
/* il post da scrivere: solo per la partita importante piu' recente, e solo per tre settimane */
function postAperto853(p){const s=p&&p.social,q=s&&s.pend;if(!_g853()||!q)return null;if(q.sn!==(p.season||1)||(p.week||1)-q.wk>3)return null;return q;}
const TONI853={
  umile:{l:"Umile",e:"🙏",dsc:"Grazie alla squadra, testa bassa e lavoro",mult:0.7},
  carico:{l:"Carico",e:"🔥",dsc:"Entusiasmo e voglia di spaccare il mondo",mult:1.3},
  polemico:{l:"Polemico",e:"😤",dsc:"Ti togli qualche sassolino dalla scarpa",mult:2.2}};
const TESTI853={
  umile:{bene:["Tre punti che valgono doppio. Il merito è di tutto il gruppo, io ho solo fatto il mio. Avanti così 🙏","Felice per il gol, ma conta la squadra. Grazie ai compagni e a chi ci ha sostenuto fino alla fine.","Serata da ricordare. Testa bassa e si torna a lavorare da domani."],
         male:["Non è andata come volevamo. Ci rialziamo insieme, come sempre. Grazie a chi c'era.","Oggi abbiamo sbagliato tutti, io per primo. Si riparte dal lavoro."]},
  carico:{bene:["CHE SERATA! 🔥 Questo è solo l'inizio, non ci ferma nessuno!","Ve l'avevo detto: quando entro in campo è per vincere. Prossima! 💪","Gol, vittoria, brividi. Questa maglia mi dà energia infinita ⚡"],
          male:["Fa male, ma ci torniamo più forti. Prossima partita voglio spaccare tutto 🔥","Una sconfitta non ci definisce. Ci rivediamo sul campo, carichi come non mai."]},
  polemico:{bene:["Qualcuno diceva che non ero all'altezza. Stasera ho risposto io. 🤫","Gol e vittoria. Chi doveva capire, ha capito. Il resto sono chiacchiere.","Mi tenevano in panchina, eh? I numeri parlano da soli."],
            male:["Non è colpa mia se certe scelte non funzionano. Io ho dato tutto, altri meno.","Si perde quando qualcuno non si prende le sue responsabilità. Io le mie me le prendo."]}};
const COMMENTI853={
  umile:["Ragazzo d'oro, così si fa 👏","Umile e forte, il giocatore che vogliamo","Applausi, la curva è con te","Che bella persona, oltre al campione","Si vede che è uno di noi ❤️","Questo è lo spirito giusto"],
  carico:["SEI UN FENOMENO 🔥🔥","Dai che quest'anno si vince tutto!","Mi hai fatto saltare dal divano 😂","Carica a mille, ci piace!","Un po' esagerato, ma ti vogliamo così","Guarda che la stagione è lunga, calma 😅"],
  polemico:["Ben detto, qualcuno doveva dirlo! 💯","Ma che toni sono? Rispetta i compagni","Il mister non sarà contento di leggere questo...","Hai ragione tu, fuori i nomi!","Un po' di umiltà non guasterebbe","Popcorn pronti 🍿 domani si legge tutto sui giornali"]};
const UTENTI853=["curva_sud_88","sciarpa_al_collo","nonna_tifosa","bomber_da_divano","mister_del_bar","ragazza_in_tribuna","abbonato_dal_92","ultimo_minuto","cuore_di_gradinata","fischietto_rotto","papà_allo_stadio","pallone_di_cuoio"];
function scriviPost853(p,q,tono){
  const seed=(p.name||"")+"|"+(q.sn||1)+"|"+(q.wk||1)+"|"+tono+"|post853";
  const bene=!!(q.won||(q.g|0)>0||q.r>=7.5);
  const tt=TESTI853[tono]||TESTI853.umile,lista=tt[bene?"bene":"male"];
  const txt=lista[hashStr(seed)%lista.length];
  const pool=COMMENTI853[tono]||COMMENTI853.umile,comm=[],usati={};
  for(let i=0;comm.length<3&&i<20;i++){const k=hashStr(seed+"|c"+i)%pool.length;if(usati[k])continue;usati[k]=1;comm.push({u:UTENTI853[hashStr(seed+"|u"+i)%UTENTI853.length],t:pool[k]});}
  return{txt,comm,bene};}
/* gli effetti si applicano alla pubblicazione e si mostrano solo dopo la scelta (direttiva 6.5.4) */
function pubblica853(p,tono){try{
  if(!_g853()||!p)return p;const q=postAperto853(p);const T=TONI853[tono];if(!q||!T)return p;
  const s=p.social||{},n=seguaci853(p),pop=clamp(+p.popularity||20,0,100);
  const base=n*(0.006+(q.g|0)*0.003)*(q.won?1.2:1);
  const d=Math.max(10,Math.round(base*T.mult*_sat853(n,pop)));
  const fx=tono==="polemico"?{coachTrust:-4,teamChemistry:-4}:tono==="umile"?{value:0.05,teamChemistry:1}:{morale:3};
  const w=scriviPost853(p,q,tono);
  const post={sn:q.sn,wk:q.wk,opp:q.opp,hs:q.hs,as:q.as,tono,txt:w.txt,comm:w.comm,d,fx};
  const logT=tono==="polemico"?"Il mister e lo spogliatoio non hanno gradito il tuo post.":tono==="umile"?"La società apprezza il tuo post: è l'immagine che vuole dare.":"Il tuo post carica l'ambiente.";
  return{...p,
    coachTrust:clamp((p.coachTrust||60)+(fx.coachTrust||0),0,100),
    teamChemistry:clamp((p.teamChemistry||60)+(fx.teamChemistry||0),0,100),
    morale:clamp((p.morale||70)+(fx.morale||0),0,100),
    value:Math.max(0.5,(p.value||0.8)+(fx.value||0)),
    social:{...s,n:n+d,pend:null,post:[post,...(s.post||[])].slice(0,5),ult:[{sn:q.sn,wk:p.week||1,d,t:"Post «"+T.l+"» dopo "+(q.opp||"la partita")},...(s.ult||[])].slice(0,5)},
    log:[`📱 Post ${T.l.toLowerCase()}: +${fmtSeguaci853(d)} seguaci. ${logT}`,...(p.log||[])].slice(0,60)};
}catch(e){return p;}}
function saltaPost853(p){if(!p||!p.social||!p.social.pend)return p;return{...p,social:{...p.social,pend:null}};}
