/* ========================================================================
 * KORWARD ELITE — frammento n° 14  (dei 21, numerati da 00 a 20)
 * src/14-motore-possesso.jsx
 *
 * IL MOTORE DEL POSSESSO — la simulazione del gioco ambientale
 *
 * Direttiva PO 10/09 («hai carta bianca, puoi anche ricominciare da zero ed
 * eseguire una vera ristrutturazione» · «l'obiettivo e' rilasciare un gioco
 * CREDIBILE, DIVERTENTE, IMMERSIVO, REALISTICO»).
 *
 * PRINCIPIO: prima la simulazione, poi le parole. Qui vive UNO STATO SOLO del
 * pallone e dei ventidue: chi ha la palla, dove va, in che fase. Il motore
 * decide (conduce, passa, tira, perde, fischia) ed EMETTE EVENTI con nomi e
 * luoghi veri; la telecronaca li racconta a valle. Nessun altro scrive la
 * posizione del pallone durante il gioco vivo.
 *
 * E' JavaScript puro, deterministico (seme), senza React e senza DOM: si
 * collauda in node (tests/visual/test/logic/motore-possesso.test.mjs).
 *
 * Coordinate: campo 0-100 x 0-100; la squadra di casa attacca verso x=100,
 * gli ospiti verso x=0. Porta fra y 45 e 55. Un tick = un tocco (~1,7 s).
 *
 * Indici: 0-9 casa (0 portiere), 10-20 ospiti (10 portiere), 21 l'eroe (casa).
 * ----------------------------------------------------------------------
 * Le frasi della cronaca NON stanno qui: qui ci sono solo fatti.
 * ======================================================================== */
/* CMAV-SRC-HEADER-END */
/* [7.999.5 TATTICHE NEL MOTORE — scelta PO: per entrambe le squadre; stile dell'avversario dalla sua persona NPC, stile della
   squadra dell'eroe dal suo mister. Rosso __CPM_NO_TATTICA]
   Cinque manopole in [-1,1], tutte a zero = il motore di prima (la taratura del banco resta valida per lo stile neutro):
   press = intensita' del pressing (piu' palle perse dall'avversario nella sua meta', inseguitore piu' rapido, blocco piu' alto)
   linea = altezza della linea difensiva · amp = ampiezza in possesso e uso delle fasce · ment = mentalita' (voglia di tirare,
   spinta in avanti) · diretto = gioco diretto (+: passaggio lungo e in verticale, piu' rischio) contro palleggio (-).
   I valori per stile sono una scelta mia di progetto, dichiarata: non vengono da una fonte. */
const TATTICHE_MOTORE={
  persona:{dominatore:{press:0.4,linea:0.5,amp:0.3,ment:0.5,diretto:-0.8},contropiede:{press:-0.6,linea:-0.7,amp:-0.2,ment:-0.2,diretto:0.9},
    pressing:{press:1,linea:0.6,amp:0,ment:0.2,diretto:0.2},fantasioso:{press:0,linea:0,amp:0.5,ment:0.4,diretto:-0.3}},
  mister:{Offensivo:{press:0.2,linea:0.3,amp:0.3,ment:0.6,diretto:0.2},Difensivo:{press:-0.3,linea:-0.6,amp:-0.3,ment:-0.6,diretto:0.3},
    Bilanciato:{press:0,linea:0,amp:0,ment:0,diretto:0},Pressing:{press:1,linea:0.6,amp:0,ment:0.2,diretto:0.2},
    Contropiede:{press:-0.6,linea:-0.7,amp:-0.2,ment:-0.2,diretto:0.9},"Possesso Palla":{press:0.3,linea:0.3,amp:0.3,ment:0.1,diretto:-0.8}}};
try{if(typeof globalThis!=='undefined')globalThis.TATTICHE_MOTORE=TATTICHE_MOTORE;}catch(_e){}
const GOL347_K=1.25;const GOL844_K=1.12;/* [giro 844 PO-644] fattore della partita VISSUTA: con 1,25 la vissuta passava da 2,28 a 3,08 gol su 40 partite (oltre la simulata 2,80) *//* [giro 347 PO-599] fattore dei tiri su azione nella sola simulazione rapida (vedi esitoTiroV2) */
const TAL202_K=1;/* [7.999.137 PO-202] il talento dell'eroe nel brain (vedi esitoTiroV2). Taratura 05/10 sulla VISSUTA (dove il giocatore tira a ogni occasione): K=3 dava 1,38 gol dell'eroe dalle scene, K=1 stimato ~0,8; nella simulazione rapida K=1 da' 0,48 */
/* [PO-226, decisione PO 12/10 «Sì, avvia il piano» — LE INTERAZIONI NASCONO DAI FATTI DEL MOTORE. Rosso __CPM_NO_INT226]
   Censimento (docs/sviluppo/RAPPORTO-giro10.md): in partita uscivano 4-5 schede a orologio (finestra 18'-88', sorteggio) e quattro
   ordini del mister a minuti fissi (28'/63'/75'/85') che il giocatore non poteva rifiutare. Qui vive la parte PURA del sistema nuovo,
   leggibile anche dal banco Node: (1) quali FATTI della partita aprono una scelta, in ordine di precedenza; (2) l'effetto della
   scelta sull'atteggiamento del motore (ATT: [seguo le indicazioni, faccio di testa mia, via di mezzo — PO-234], in [-1,1], moltiplica la voglia di tirare della
   squadra dell'eroe come la mentalita'); (3) il minuto d'ingresso dalla panchina, con seme. Tetto: tre scelte a partita, otto minuti
   fra l'una e l'altra (cinque per il vantaggio di misura all'85', che non puo' aspettare), ogni fatto una volta sola. I valori sono
   una scelta di progetto dichiarata, non vengono da una fonte. */
const INT226={
  TETTO:3,DIST:8,K:0.9,
  FATTI:[
    {id:'panca_sotto',panca:1,quando:c=>c.panchina&&c.diff<0&&c.mn>=20&&c.mn<=c.ingresso-4},
    {id:'panca_pari',panca:1,quando:c=>c.panchina&&c.diff===0&&c.mn>=46&&c.mn<=c.ingresso-4},
    {id:'misura_85',dist:5,ordine:'consolida',att:[-0.6,0.3,-0.2],quando:c=>!c.panchina&&c.mn>=85&&c.diff===1},
    {id:'sotto_70',ordine:'urgenza_75',att:[0.6,-0.2,0.2],quando:c=>!c.panchina&&c.mn>=70&&c.diff<0},
    {id:'pari_75',ordine:'urgenza_75',att:[0.45,-0.15,0.15],quando:c=>!c.panchina&&c.mn>=75&&c.diff===0},
    {id:'avanti_2',ordine:'blocca_ora',att:[-0.45,0.2,-0.12],quando:c=>!c.panchina&&c.mn>=60&&c.diff>=2},
    {id:'eroe_stanco',ordine:'intelligente',att:[-0.25,0.15,-0.05],quando:c=>!c.panchina&&c.mn>=55&&c.energia!=null&&c.energia<=55},
    {id:'eroe_marcato',ordine:null,att:[0.25,-0.1,0.08],quando:c=>!c.panchina&&c.mn>=25&&(c.duelliP|0)>=2}],
  attivo(){return !(typeof window!=='undefined'&&window&&window.__CPM_NO_INT226);},
  /* c = {mn, diff (eroe meno avversario), energia, duelliP, panchina, ingresso, fatte:[id], ultima} → id del fatto, o null */
  scegli(c){if(!c)return null;const F=c.fatte||[];if(F.length>=INT226.TETTO||c.mn>88)return null;
    const pancaFatta=F.some(id=>/^panca_/.test(id));
    for(const f of INT226.FATTI){if(F.indexOf(f.id)>=0)continue;if(f.panca&&pancaFatta)continue;
      if((c.mn-(c.ultima==null?-99:c.ultima))<(f.dist||INT226.DIST))continue;
      let ok=false;try{ok=!!f.quando(c);}catch(_e){ok=false;}if(ok)return f.id;}
    return null;},
  fatto(id){return INT226.FATTI.find(f=>f.id===id)||null;},
  /* l'effetto della scelta idx (0 = seguo le indicazioni, la neutra che scatta col timer · 1 = faccio di testa mia · 2 = la via di
     mezzo). [PO-234, 14/10 «Segui indicazioni, non ordine e dai almeno 3 opzioni!»] TRE opzioni, tre atteggiamenti diversi: la terza
     sta fra le prime due, valori di progetto dichiarati (non da una fonte), effetto misurato al banco (interazioni-226, parte A).
     Rosso __CPM_NO_234: la terza opzione torna senza effetto (come la neutra prima del PO-234: atteggiamento 0). */
  att(id,idx){const f=INT226.fatto(id);if(!f||!f.att)return 0;idx=Math.max(0,Math.min(f.att.length-1,idx|0));
    if(idx===2&&typeof window!=='undefined'&&window&&window.__CPM_NO_234)return 0;return +f.att[idx]||0;},
  /* panchina: idx 0 = resto concentrato (minuto deciso dal mister, invariato) · 1 = chiedo di entrare (prima, di 4-10' col seme,
     mai prima di due minuti da adesso) · 2 [PO-234] = mi scaldo da solo (prima, di 1-3' col seme: il mister mi vede pronto).
     Funzione pura di (base, scelta, seme, minuto). Rosso __CPM_NO_234: la terza opzione non sposta il minuto. */
  ingresso(base,idx,seme,mn){base=Math.round(+base||60);if(!idx)return base;let s=((seme>>>0)^0x226)>>>0;s=(Math.imul(s,1664525)+1013904223)>>>0;
    if(idx===2){if(typeof window!=='undefined'&&window&&window.__CPM_NO_234)return base;const d2=1+Math.floor((s/4294967296)*3);return Math.max(Math.round(+mn||0)+2,Math.min(base,base-d2));}
    const d=4+Math.floor((s/4294967296)*7);return Math.max(Math.round(+mn||0)+2,Math.min(base,base-d));},
  /* il riscaldamento parte 5-14' prima dell'ingresso, col seme (era Math.random) */
  riscaldamento(base,seme){let s=((seme>>>0)^0x2261)>>>0;s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.max(1,Math.round(+base||60)-(5+Math.floor((s/4294967296)*10)));}
};
try{if(typeof globalThis!=='undefined')globalThis.INT226=INT226;}catch(_e){}
/* [PO-259, decisione PO 15/10 «Poche ma decisive» — rosso __CPM_NO_SCHEDE259 = sistema PO-226/234 della 7.999.169]
   Misurato (docs/sviluppo/RAPPORTO-giro28.md): le schede uscivano anche sul 3-0 al 63' («gestiamo»), con tre scelte generiche e un
   effetto solo sulla voglia di tirare. Qui: (1) al massimo DUE schede a partita, dodici minuti fra l'una e l'altra, e solo dove c'e'
   posta (punteggio in bilico, |scarto| <= 1): sotto nel finale, pari dopo il 75', vantaggio di misura dopo l'82', un'espulsione, un
   rigore contro, il fiato corto dell'eroe, la panchina quando serve; (2) ogni opzione dichiara premio e rischio in parole di calcio;
   (3) l'effetto passa dalle leve che il motore gia' usa: voglia di tirare (att226), pressing, linea, gioco diretto (TAT della squadra
   dell'eroe, per un tempo dichiarato) e attesa della prossima occasione dell'eroe (gap di _occV2Pronta); (4) dopo cinque minuti il
   racconto nasce dalle differenze del tabellino del motore e del punteggio (racconta: funzione pura, verificata dal guardiano).
   I valori degli effetti sono una scelta di progetto dichiarata, non vengono da una fonte. */
const INT259={
  TETTO:2,DIST:12,ULTIMO:84,ATTESA:5,CALO:40,
  attivo(){return !(typeof window!=='undefined'&&window&&window.__CPM_NO_SCHEDE259);},
  /* [giro 52] il fatto del finale: c.finMin = minuto (>= FIN) dell'ultimo tiro pericoloso o occasione, c.finK = 'loro'|'noi' (letto dal
     tabellino del motore nel live, nessun sorteggio). Senza fatto la scheda aspetta la rete (RETE). Valori di progetto dichiarati. */
  FIN:75,RETE:81,
  finale(c){if(typeof window!=='undefined'&&window&&window.__CPM_NO_FIN252b)return true;
    return (c.finMin!=null&&c.finMin>=INT259.FIN&&INT259.recente(1,c.mn,c.finMin))||c.mn>=INT259.RETE;},
  recente(n,mn,m){return (n|0)>0&&m!=null&&(mn-m)>=0&&(mn-m)<=3;},
  /* [giro 79, collaudo 7.999.175-3d riga 2 — rosso __CPM_NO_RIG79] I RIGORI DATI AGLI AVVERSARI. Il tabellino del motore conta il rigore sul lato
     di chi ha commesso il fallo (ev 'rigore' con chi = difensore, r. ~338 e ~722): `away.rigori` sono i rigori CONCESSI dagli avversari, cioe' quelli
     A FAVORE della squadra dell'eroe. Il live leggeva away e apriva «Rigore per loro» dopo il rigore dell'eroe (k4 15', k12 8', k13 34'). Il rigore
     per loro e' quello che concede la squadra dell'eroe: home.rigori (nel live home = squadra dell'eroe, latiTabellino10). Guardiano rigore-79.mjs. */
  rigLoro(t){if(!t||!t.home||!t.away)return 0;if(typeof window!=='undefined'&&window&&window.__CPM_NO_RIG79)return t.away.rigori|0;return t.home.rigori|0;},
  FATTI:[
    {id:'rigore_contro',quando:c=>!c.panchina&&INT259.recente(c.rigContro,c.mn,c.rigControMin)&&Math.abs(c.diff)<=1},
    {id:'espulsione_noi',quando:c=>!c.panchina&&INT259.recente(c.espNoi,c.mn,c.espNoiMin)&&Math.abs(c.diff)<=1},
    {id:'espulsione_loro',quando:c=>!c.panchina&&INT259.recente(c.espLoro,c.mn,c.espLoroMin)&&Math.abs(c.diff)<=1},
    {id:'sotto_finale',quando:c=>!c.panchina&&c.mn>=70&&c.diff===-1},
    {id:'pari_finale',quando:c=>!c.panchina&&c.mn>=75&&c.diff===0&&INT259.finale(c)},/* [giro 52, decisione PO 16/10 «Fatto del finale + rete» — rosso __CPM_NO_FIN252b = nasce al primo minuto ammesso] misurato (RAPPORTO-giro44): al 75' in 6 partite su 8, un orologio. Ora nasce da un FATTO del finale (tiro in porta, legno o tiro pericoloso di una delle due squadre, o occasione dell'eroe, dal 75', recente) e, se il fatto non arriva, dalla rete di sicurezza all'81' */
    {id:'misura_finale',quando:c=>!c.panchina&&c.mn>=82&&c.diff===1},
    {id:'eroe_stanco',quando:c=>!c.panchina&&c.mn>=55&&INT259.recente(c.caloMin!=null?1:0,c.mn,c.caloMin)&&Math.abs(c.diff)<=1},/* [PO-259] il CALO, non il livello: col 226 usciva al 55' in 18 partite su 20 (energia <= 55 e' la norma), e con una soglia fissa usciva sempre al primo minuto ammesso (60' in 6 partite su 9, misura interrotta del giro 28). Ora la scheda nasce nel minuto in cui l'energia dell'eroe scende sotto 40 (caloMin, datato dal live), se la partita e' aperta */
    {id:'panca',panca:1,quando:c=>c.panchina&&c.mn>=50&&c.diff<=0&&c.diff>=-1&&c.mn<=(c.ingresso|0)-4},
    /* [giro 423 PO-642 — rosso __CPM_NO_G423] la scheda «il mister ti indica di allargarti» viveva solo nel sistema 226 (SCHEDE226), spento
       quando il 259 e' acceso: misurato (misura-423, 8 partite vere) nessuna scheda eroe_marcato. Ora e' un fatto del 259, l'ultimo per
       precedenza, nella prima ora (25'-65', cosi' le schede del finale restano possibili) e solo con la partita in bilico (|scarto| <= 1). */
    {id:'eroe_marcato',quando:c=>!INT259.no423()&&!c.panchina&&c.mn>=25&&c.mn<=65&&(c.duelliP|0)>=2&&(Math.abs(c.diff)<=1||!!(typeof window!=='undefined'&&window&&window.__CPM_NO_G692))}],/* [giro 692 PO-840] __CPM_NO_G692 = solo prova del rosso di allargati-423 (la scheda esce anche a partita chiusa: il guardiano deve vederlo) */
  no423(){return !!(typeof window!=='undefined'&&window&&window.__CPM_NO_G423);},
  /* c = {mn, diff (noi meno loro), energia, caloMin (minuto in cui l'energia e' scesa sotto CALO), panchina, ingresso, fatte:[id], ultima, espNoi/espNoiMin, espLoro/espLoroMin, rigContro/rigControMin} */
  scegli(c){if(!c||!INT259.attivo())return null;const F=c.fatte||[];if(F.length>=INT259.TETTO||c.mn>INT259.ULTIMO)return null;
    if(c.ultima!=null&&(c.mn-c.ultima)<INT259.DIST)return null;
    for(const f of INT259.FATTI){if(F.indexOf(f.id)>=0)continue;let ok=false;try{ok=!!f.quando(c);}catch(_e){ok=false;}if(ok)return f.id;}
    return null;},
  /* eff: att (voglia di tirare, come att226) · press/linea/diretto (somma alla tattica della squadra dell'eroe) · gap (minuti in piu'/in
     meno prima della prossima occasione dell'eroe) · dur (minuti di durata; senza = fino alla fine) · ingresso (panchina: come
     INT226.ingresso). tipo: spinta / prudenza / eroe — decide quale fatto il racconto mette davanti. */
  /* TRE PROFILI, misurati al banco (schede-259 parte B) prima di scrivere le parole: «spinta» (piu' tiri nostri, ma le loro occasioni
     diventano piu' pericolose: contropiede alle spalle della linea), «palla» (loro tirano meno, ma anche noi), «eroe» (la prossima
     occasione arriva all'eroe prima, ma la squadra cerca lui e tira meno). Premio e rischio dicono SOLO cio' che il banco ha visto. */
  SCHEDE:{
    rigore_contro:{txt:c=>"📢 Rigore per loro al "+c.mn+"': la squadra ha la testa bassa e il mister cerca la reazione.",sc:[
      {et:"Carico i compagni, reagiamo subito",premio:"più tiri verso la loro porta",rischio:"squadra alta: i loro contropiedi fanno più male",tipo:"spinta",eff:{att:0.45,press:0.5,linea:0.4,gap:-2,dur:15}},
      {et:"Calma, rimettiamo ordine col pallone",premio:"loro tirano di meno",rischio:"anche noi tiriamo di meno",tipo:"palla",eff:{att:-0.25,diretto:-0.7,gap:2,dur:15}},
      {et:"Voglio il pallone, ci penso io",premio:"la prossima palla buona arriva a te, prima",rischio:"tutto passa da te: i compagni tirano meno",tipo:"eroe",eff:{att:-0.2,gap:-8,dur:15}}]},
    espulsione_noi:{txt:c=>"🟥 Siamo rimasti in dieci al "+c.mn+"': il mister richiama tutti con le mani.",sc:[
      {et:"Giochiamo come se fossimo in undici",premio:"restiamo pericolosi: più tiri",rischio:"in dieci e alti, ogni contropiede è un'occasione per loro",tipo:"spinta",eff:{att:0.4,press:0.45,linea:0.35,gap:-2,dur:20}},
      {et:"Teniamo palla e facciamoli correre",premio:"loro tirano di meno",rischio:"anche noi tiriamo di meno",tipo:"palla",eff:{att:-0.3,diretto:-0.7,gap:2,dur:20}},
      {et:"Corro per due, datela a me",premio:"la prossima palla buona arriva a te, prima",rischio:"tutto passa da te: i compagni tirano meno",tipo:"eroe",eff:{att:-0.2,gap:-8,dur:20}}]},
    espulsione_loro:{txt:c=>"🟥 Loro in dieci al "+c.mn+"': il mister si sbraccia, «adesso tocca a noi».",sc:[
      {et:"Approfittiamone, tutti su",premio:"più tiri contro una squadra in dieci",rischio:"squadra alta: i loro contropiedi fanno più male",tipo:"spinta",eff:{att:0.5,press:0.45,linea:0.4,gap:-2,dur:20}},
      {et:"Palla a terra, li facciamo correre",premio:"loro tirano di meno",rischio:"anche noi tiriamo di meno",tipo:"palla",eff:{att:-0.2,diretto:-0.7,gap:2,dur:20}},
      {et:"Cerco l'uno contro uno",premio:"la prossima occasione è tua, prima",rischio:"tutto passa da te: i compagni tirano meno",tipo:"eroe",eff:{att:-0.15,gap:-8,dur:20}}]},
    sotto_finale:{txt:c=>"📢 Sotto di un gol al "+c.mn+"': il mister batte le mani, serve il pareggio.",sc:[
      {et:"Tutti avanti, pressing alto",premio:"tanti tiri per il pareggio",rischio:"dietro restano praterie per il contropiede",tipo:"spinta",eff:{att:0.6,press:0.6,linea:0.5,gap:-2}},
      {et:"Costruiamo col pallone, senza fretta",premio:"loro tirano di meno, la partita resta aperta",rischio:"il tempo scorre e anche noi tiriamo poco",tipo:"palla",eff:{att:-0.15,diretto:-0.6,gap:2}},
      {et:"Palla a me, la risolvo io",premio:"la prossima occasione arriva a te, prima",rischio:"tutto passa da te: i compagni tirano meno",tipo:"eroe",eff:{att:-0.15,gap:-8}}]},
    pari_finale:{txt:c=>"📢 Pari al "+c.mn+"': "+(c&&c.finK==='loro'?"ci hanno appena fatto tremare. Il mister ":c&&c.finK==='noi'?"quell'occasione ha acceso lo stadio. Il mister ":"il mister ")+"guarda la panchina, poi te. «Si può vincere».",sc:[
      {et:"Andiamo a vincerla",premio:"più tiri nel finale",rischio:"un contropiede può costare il punto",tipo:"spinta",eff:{att:0.5,press:0.45,linea:0.4,gap:-2}},
      {et:"Il punto va bene, teniamo palla",premio:"loro tirano di meno",rischio:"davanti si crea poco",tipo:"palla",eff:{att:-0.3,diretto:-0.7,gap:3}},
      {et:"Aspetto la palla giusta",premio:"la prossima palla buona è tua, prima",rischio:"tutto passa da te: i compagni tirano meno",tipo:"eroe",eff:{att:-0.15,gap:-8}}]},
    misura_finale:{txt:c=>"📢 Un gol di vantaggio all'"+c.mn+"': il mister si sgola, mancano pochi minuti.",sc:[
      {et:"Teniamo palla nella loro metà",premio:"loro tirano di meno, il tempo passa",rischio:"anche noi tiriamo poco: il gol della sicurezza non arriva",tipo:"palla",eff:{att:-0.35,diretto:-0.7,gap:3}},
      {et:"Cerchiamo il gol che la chiude",premio:"più tiri per chiuderla",rischio:"spazi alle spalle per il loro pareggio",tipo:"spinta",eff:{att:0.35,press:0.4,linea:0.35,gap:-2}},
      {et:"Una ripartenza e la chiudo io",premio:"la prossima occasione è tua, prima",rischio:"tutto passa da te: i compagni tirano meno",tipo:"eroe",eff:{att:-0.2,gap:-8}}]},
    eroe_stanco:{txt:c=>"📢 "+c.eroe+" ha il fiato corto al "+c.mn+"' e la partita è ancora aperta: il mister lo guarda.",sc:[
      {et:"Rifiato col pallone",premio:"la squadra tiene palla e loro tirano meno",rischio:"si tira meno anche noi",tipo:"palla",eff:{att:-0.2,diretto:-0.6,gap:3,dur:20}},
      {et:"Stringo i denti e pressing",premio:(typeof window!=='undefined'&&window&&window.__CPM_NO_PREMIO44)?"più tiri, palloni recuperati alti":"più tiri verso la porta",/* [giro 44 PO-226 — rosso __CPM_NO_PREMIO44] banco schede-259 (192 partite, stessi semi): col profilo «spinta» i palloni recuperati CALANO (23,9 contro 27,4 ogni 100'), quindi il premio «palloni recuperati» era una promessa falsa */rischio:"se il pressing salta, i loro contropiedi fanno male",tipo:"spinta",eff:{att:0.35,press:0.5,linea:0.35,gap:-2,dur:20}},
      {et:"Mi tengo per l'ultima palla buona",premio:"la prossima occasione è tua, prima",rischio:"tutto passa da te: i compagni tirano meno",tipo:"eroe",eff:{att:-0.15,gap:-8,dur:20}}]},
    panca:{txt:c=>"🪑 "+(c.diff<0?"Sotto di un gol":"Ancora pari")+" al "+c.mn+"': il mister si gira verso la panchina e incrocia lo sguardo di "+c.eroe+".",sc:[
      {et:"Studio il loro terzino",premio:"quando entri, la prima occasione arriva prima",rischio:"entri quando lo decide il mister",tipo:"eroe",eff:{ingresso:0,gap:-5}},
      {et:"Chiedo di entrare",premio:"entri prima, con più minuti per incidere",rischio:"entri a freddo: la prima occasione si fa aspettare",tipo:"eroe",eff:{ingresso:1,gap:3}},
      {et:"Mi scaldo da solo",premio:"il mister ti vede pronto e ti anticipa un po'",rischio:"guadagni pochi minuti",tipo:"eroe",eff:{ingresso:2,gap:-1}}]},
    /* [giro 423 PO-642] «largo»: per eff.largo minuti l'eroe tiene la corsia larga (chiedi.scelta259 → richieste.l423) e la prossima occasione
       che la partita chiede e' «fascia». Premio e rischio dicono cio' che ha visto il banco allargati-423 (400 partite per braccio su main, 10' dopo la scelta: tiri nostri seguo 1,29 · testa mia
       1,10 · mi abbasso 1,06 · prima del giro 1,05; loro 1,49 · 1,72 · 1,71 · 1,70; il giro 388 su 2.000 partite: 1,33 · 1,21 · 1,14 · 1,18). «Mi abbasso» NON promette meno tiri loro. */
    eroe_marcato:{txt:c=>"📢 "+c.eroe+((c.duelliP|0)>=2?" ha perso "+(c.duelliP|0)+" duelli col suo marcatore":" non si libera del suo marcatore")+": il mister gli indica di allargarsi e portarlo via.",sc:[
      {et:"Seguo le indicazioni",premio:"porti via il marcatore: in mezzo la squadra tira di più, la tua prossima occasione nasce sulla fascia",rischio:"per dieci minuti sei lontano dal centro dell'area",tipo:"largo",eff:{largo:10,dur:10}},
      {et:"Faccio di testa mia",premio:"resti in mezzo, vicino alla porta",rischio:"il marcatore resta addosso a te: la squadra non tira di più",tipo:"spinta",eff:{att:0.1,dur:10}},
      {et:"Mi abbasso a prendere palla",premio:"la squadra gioca palla a terra, meno lanci lunghi",rischio:"davanti si crea meno: si tira di meno",tipo:"palla",eff:{att:-0.1,diretto:-0.4,dur:10}}]}},
  opz(id,idx){const S=INT259.SCHEDE[id];if(!S)return null;return S.sc[Math.max(0,Math.min(S.sc.length-1,idx|0))]||null;},
  /* applica la scelta al motore. Restituisce {prima,dopo}: i dati del motore letti prima e dopo (il testimone li confronta) */
  leggi(M){try{const R=M._S.richieste;const T=M.tattica&&M.tattica.home;return{att226:+(R.att226.home||0),press:T?+T.press:null,linea:T?+T.linea:null,diretto:T?+T.diretto:null,gap:R.s259?(R.s259.gap|0):0,largo:R.l423?(R.l423.fino|0):0};}catch(_e){return null;}},/* [giro 423] largo: fino a che minuto l'eroe tiene la corsia larga (0 = no) */
  applica(M,id,idx,mn){const o=INT259.opz(id,idx);if(!o||!M||!M.chiedi)return null;const e=o.eff||{};const prima=INT259.leggi(M);
    if(e.ingresso==null&&M.chiedi.ordine226)M.chiedi.ordine226('home',e.att||0);
    if(M.chiedi.scelta259)M.chiedi.scelta259({press:e.press||0,linea:e.linea||0,diretto:e.diretto||0,gap:e.gap||0,fino:e.dur?(mn|0)+e.dur:999,att:e.ingresso==null?(e.att||0):null,cerca:o.tipo==='eroe'&&e.ingresso==null,largo:INT259.no423()?0:(e.largo|0)});
    return{prima,dopo:INT259.leggi(M)};},
  /* IL RACCONTO DAI FATTI. a/b = {home,away} (punteggio) e {th,ta} (tabellino del motore: tiri, contrasti+intercetti) prima e dopo la
     finestra; occ = minuto della prima occasione dell'eroe dopo la scelta (o null). Restituisce {k (fatto messo davanti), n, testo, breve}.
     Nessun sorteggio: lo stesso ingresso da' la stessa frase. */
  racconta(r){const o=INT259.opz(r.fatto,r.idx)||{tipo:'spinta',et:''};const d=(k)=>((r.dopo[k]|0)-(r.prima[k]|0));
    const gF=d('gNoi'),gS=d('gLoro'),tN=d('tiriNoi'),tL=d('tiriLoro'),rec=d('recNoi'),cp=d('contro'),min=Math.max(1,(r.m1|0)-(r.m0|0));
    const nm=r.eroe||"il nostro numero dieci";const quale="«"+o.et+"»";const tiri=(n)=>n===1?"un tiro":n+" tiri";
    if(r.panca){const ent=r.ingresso|0;return{k:'ingresso',n:ent,testo:"🪑 "+quale+": il mister ha deciso, "+nm+" entra al "+ent+"'.",breve:"entri al "+ent+"'"};}
    if(gF>0)return{k:'golNoi',n:gF,testo:"✅ "+quale+" ha pagato: "+(gF>1?gF+" gol":"gol")+" nei "+min+" minuti dopo la scelta.",breve:"ha pagato: "+(gF>1?gF+" gol":"gol")+" in "+min+"'"};
    if(gS>0)return{k:'golLoro',n:gS,testo:"❌ "+(o.tipo==='spinta'?"Ci siamo sbilanciati e ci hanno puniti":"Ci hanno puniti lo stesso")+": "+(gS>1?gS+" gol subiti":"gol subito")+" dopo "+quale+".",breve:"ci hanno puniti: "+(gS>1?gS+" gol subiti":"gol subito")};
    if(o.tipo==='spinta'&&cp>0)return{k:'contro',n:cp,testo:"⚠️ "+quale+": la squadra è alta e loro ripartono, "+(cp===1?"un contropiede":cp+" contropiedi")+" alle nostre spalle in "+min+" minuti.",breve:(cp===1?"un contropiede subito":cp+" contropiedi subiti")/* [giro 94 D16] accordo al singolare */};
    if(o.tipo==='eroe'&&r.occ!=null)return{k:'occEroe',n:r.occ|0,testo:"⭐ "+quale+": la palla buona è arrivata a "+nm+" al "+(r.occ|0)+"'.",breve:"occasione per te al "+(r.occ|0)+"'"};
    if(tL>=tN+2)return{k:'tiriLoro',n:tL,testo:"⚠️ Dopo "+quale+" abbiamo concesso "+tiri(tL)+" in "+min+" minuti"+(tN?" (noi "+tN+")":", noi nessuno")+".",breve:"concessi "+tiri(tL)};
    if(o.tipo==='spinta'&&rec>=2&&rec>=tN)return{k:'recNoi',n:rec,testo:"✅ Il pressing di "+quale+" morde: "+rec+" palloni recuperati in "+min+" minuti.",breve:rec+" palloni recuperati"};
    if(tN>=2)return{k:'tiriNoi',n:tN,testo:"✅ "+quale+": "+tiri(tN)+" verso la porta in "+min+" minuti"+(tL?" (loro "+tL+")":", loro nessuno")+".",breve:tiri(tN)+" nostri, "+tiri(tL)+" loro"};
    if(o.tipo==='palla'&&tL<=1)return{k:'tiriLoro',n:tL,testo:"✅ "+quale+" tiene: "+(tL?"un solo tiro":"nessun tiro")+" concesso in "+min+" minuti.",breve:(tL?"un solo tiro":"nessun tiro")+" concesso"};
    if(tN+tL===0)return{k:'tiriNoi',n:0,testo:"⏸️ "+quale+": "+min+" minuti bloccati, nessun tiro né per noi né per loro.",breve:"partita bloccata, nessun tiro"};
    return{k:'tiriNoi',n:tN,testo:"⏸️ "+quale+": "+min+" minuti in equilibrio, "+tiri(tN)+" per noi e "+tiri(tL)+" per loro.",breve:tiri(tN)+" per noi, "+tiri(tL)+" per loro"};},
  /* [PO-280 — rosso __CPM_NO_ESITO280] L'ESITO DEL RIEPILOGO SI SCRIVE SUI FATTI FINO AL FISCHIO. Collaudo PO (Stag. 13 G. 21, 1-1): «La tua scelta
     al 82' → nessun tiro concesso. Esito non vero, hanno pareggiato!». Il riepilogo riusava la riga breve del racconto detto 5' dopo la scelta
     (82'→87'): vera allora, smentita dal pareggio arrivato dopo. Qui lo stesso racconto (stessa regola, nessun sorteggio) sulla finestra
     scelta→fischio; se nella finestra hanno segnato entrambe, la riga li dice tutti e due (racconta mette davanti solo il primo). */
  attivo280(){return !(typeof window!=='undefined'&&window&&window.__CPM_NO_ESITO280);},
  /* [7.999.172] nome proprio: «finale» era gia' la regola delle schede del finale (giro 52, sopra) e la chiave doppia la cancellava (schede-259 A 6/7) */
  finaleEsito(r){const d=(k)=>((r.dopo[k]|0)-(r.prima[k]|0));const gF=d('gNoi'),gS=d('gLoro');
    if(!r.panca&&gF>0&&gS>0){const o=INT259.opz(r.fatto,r.idx)||{et:''};const g=(n)=>n===1?"un gol":n+" gol";
      return{k:'golEntrambi',n:gF+gS,testo:"⚖️ Dopo «"+o.et+"»: "+g(gF)+" nostr"+(gF===1?"o":"i")+" e "+g(gS)+" loro"+INT259.fino(r)+".",breve:g(gF)+" fatt"+(gF===1?"o":"i")+" e "+g(gS)+" subit"+(gS===1?"o":"i")+INT259.fino(r)};}
    const e=INT259.racconta(r);return Object.assign({},e,{breve:r.panca?e.breve:(String(e.breve).replace(/ in \d+'$/,"")+INT259.fino(r))});},
  /* [PO-280 bis — decisione PO 17/10 «La prima finisce alla seconda», rosso __CPM_NO_FIN280] con due scelte nella stessa partita la finestra di
     giudizio di una scelta va dal suo minuto al minuto della scelta successiva (fotogramma preso li', prima che la seconda tocchi il motore);
     l'ultima fino al fischio. Prima (giro 57, prima stesura) tutte arrivavano al fischio e lo stesso gol veniva raccontato da due scelte.
     L = elenco delle scelte (con .m0 .foto .occ .occ0), fF/mF = fotogramma e minuto del fischio. Restituisce per ogni scelta {m1,dopo,occ,fino}. */
  attivoFin280(){return !(typeof window!=='undefined'&&window&&window.__CPM_NO_FIN280);},
  fino(r){if(r.fino==null)return " fino al fischio";const m=r.fino|0;return (/^(1|8|11|8\d)$/.test(String(m))?" fino all'":" fino al ")+m+"'";},/* [giro 94 D16] «all'81'», «all'8'», «all'11'» */
  finestre(L,fF,mF){const on=INT259.attivoFin280();return L.map((r,i)=>{const nx=on?L.slice(i+1).find(q=>q&&q.foto&&(q.m0|0)>=(r.m0|0)):null;
    const dopo=nx?nx.foto:fF,m1=nx?(nx.m0|0):mF;const ok=(o)=>o!=null&&o>=(r.m0|0)&&o!==r.occ0&&(!nx||o<m1);
    return{m1,dopo,fino:nx?m1:null,occ:ok(r.occ)?r.occ:(dopo&&ok(dopo.occ)?dopo.occ:null)};});},
  /* il racconto smentisce i fatti della finestra scelta→fischio? (lo usa il guardiano esito-280) */
  smentito(r,esito){try{const d=(k)=>((r.dopo[k]|0)-(r.prima[k]|0));if(r.panca)return false;
    if((d('gNoi')>0||d('gLoro')>0)&&!/gol/i.test(String(esito.breve||'')))return true;
    if(d('gLoro')>0&&/^ha pagato/.test(String(esito.breve||'')))return true;
    if(esito.k==='golEntrambi')return false;return !INT259.verifica(r,esito);}catch(_e){return true;}},
  /* fotogramma dei fatti per il racconto: punteggio (sc, se il live lo passa; altrimenti i gol del motore) e tabellino del motore */
  foto(M,sc){try{const t=M.tabellino();return{gNoi:sc?(sc.home|0):(t.home.gol|0),gLoro:sc?(sc.away|0):(t.away.gol|0),tiriNoi:t.home.tiri|0,tiriLoro:t.away.tiri|0,
    recNoi:(t.home.contrasti|0)+(t.home.intercetti|0),contro:(M._S.conta.contro259|0),occ:(M._S._ultOccV2==null?null:M._S._ultOccV2|0)};}catch(_e){return null;}},
  /* il fatto dichiarato corrisponde ai dati? (lo usa il guardiano: ricalcola dai due fotogrammi e controlla il numero nel testo) */
  verifica(r,esito){try{const d=(k)=>((r.dopo[k]|0)-(r.prima[k]|0));const v={golNoi:d('gNoi'),golLoro:d('gLoro'),tiriNoi:d('tiriNoi'),tiriLoro:d('tiriLoro'),recNoi:d('recNoi'),contro:d('contro'),occEroe:r.occ,ingresso:r.ingresso};
    if(!esito||v[esito.k]==null||(v[esito.k]|0)!==(esito.n|0))return false;
    return (esito.n|0)<2||String(esito.testo).indexOf(String(esito.n|0))>=0;}catch(_e){return false;}}
};
try{if(typeof globalThis!=='undefined')globalThis.INT259=INT259;}catch(_e){}
/* [giro 257 PO-496 seguito, decisioni PO 17/11 — rosso window.__CPM_NO_G257]
   (A) «Sì, segnato nella Rosa»: il rigorista scelto dal gioco si VEDE. Una sola regola, qui, per Rosa, formazioni e motore: fra i dieci
   compagni titolari dell'undici del club (generateTeamRoster, gli stessi della partita: indice 0..9, l'eroe e' il 10) il rigorista e'
   l'attaccante con l'attitudine al dischetto piu' alta, attitudine fissa ricavata dal nome (giro 249). Nessun campo nel salvataggio.
   Con il premio del patto «il rigorista sei tu» (club in cui e' stato promesso) il rigorista e' l'eroe.
   (B) «In Nazionale tira l'eroe»: in Nazionale e nel provino i premi del patto non valgono e i rigori li tira l'eroe, come prima della 197. */
function no257(){return typeof window!=='undefined'&&!!window.__CPM_NO_G257;}
function attitudine257(nome){const s=String(nome||"");let h=5381;for(let k=0;k<s.length;k++){h=(((h<<5)+h)^s.charCodeAt(k))>>>0;}return (h%1000)/250;}
function rigoristaXI257(xi){let best=-1,bs=-1e9;(xi||[]).slice(0,10).forEach((p,i)=>{if(!p||!p.name)return;const r=String(p.role||"");if(/portiere|^(GK|POR)$/i.test(r))return;
  const at=/trequartista|ala|centravanti|attaccante|punta|^ATT?$/i.test(r)?10:0;const sc=at+attitudine257(p.name);if(sc>bs){bs=sc;best=i;}});return best;}
function rigoristaEroe257(context){return /^(national|nationsCup|euroMondiale|trial)/.test(String(context||""));}
/* -> {eroe:true} oppure {eroe:false,i,nome} (nome intero della rosa) oppure null (rosso o dati mancanti) */
function rigorista257(player,context,xi){if(no257()||!player)return null;
  if(rigoristaEroe257(context))return {eroe:true,nome:player.name||""};
  try{const pr=(typeof premiMotore238==="function")?premiMotore238(player,context):null;if(pr&&pr.rig)return {eroe:true,nome:player.name||""};}catch(_e){}
  const k=rigoristaXI257(xi);return k>=0?{eroe:false,i:k,nome:String(xi[k].name||"")}:null;}
if(typeof window!=='undefined')window.__CPM_RIG257={rigorista:rigorista257,xi:rigoristaXI257,att:attitudine257};
/* [giro PUN, richiesta PO 08/12 «anche calciare le punizioni deve essere guadagnato come per i rigori ed in rosa deve essere chiaro chi
   e' il tiratore» — rosso window.__CPM_NO_GPUN] IL PUNIZIONISTA, con la stessa regola del rigorista (giro 257). Prima l'eroe batteva SEMPRE
   le punizioni tirabili dal limite (_H27, 7.999.27), premio o no: il premio «i piazzati li batti tu» del patto non cambiava niente su quelle.
   Ora: in Nazionale e nel provino tira l'eroe (come i rigori); nel club tira l'eroe SOLO col premio «piaz» del patto; altrimenti il
   punizionista e' il compagno titolare (fuori portiere e difensori, se possibile) con l'attitudine alle punizioni piu' alta, fissa e
   ricavata dal nome (seme diverso da quello del dischetto: puo' essere un altro giocatore). Nessun campo nel salvataggio. */
function noPun(){return typeof window!=='undefined'&&!!window.__CPM_NO_GPUN;}
function attitudinePun(nome){return attitudine257(String(nome||"")+"|punizioni");}
function punizionistaXI(xi){let best=-1,bs=-1e9;(xi||[]).slice(0,10).forEach((p,i)=>{if(!p||!p.name)return;const r=String(p.role||"");if(/portiere|^(GK|POR)$/i.test(r))return;
  const sc=(/difensore|terzino|centrale|^DF$/i.test(r)?0:10)+attitudinePun(p.name);if(sc>bs){bs=sc;best=i;}});return best;}
/* -> {eroe:true} oppure {eroe:false,i,nome} oppure null (rosso o dati mancanti: torna la regola di prima, l'eroe dal limite) */
function punizionista(player,context,xi){if(noPun()||!player)return null;
  if(rigoristaEroe257(context))return {eroe:true,nome:player.name||""};
  try{const pr=(typeof premiMotore238==="function")?premiMotore238(player,context):null;if(pr&&pr.piaz)return {eroe:true,nome:player.name||""};}catch(_e){}
  const k=punizionistaXI(xi);return k>=0?{eroe:false,i:k,nome:String(xi[k].name||"")}:null;}
if(typeof window!=='undefined')window.__CPM_PUN={punizionista,xi:punizionistaXI,att:attitudinePun};
/* [giro 343 PO-611 — rosso __CPM_NO_G343] LA PUNIZIONE SI BATTE FUORI DALL'AREA. PO (foto 200-punizione-in-area): «punizione in area!».
   L'area DISEGNATA dal 3D (src/12: linea di porta 48,6, profondita' 16,5, mezza larghezza 20,16 di mondo) in unita' di gioco e'
   avanzamento >= 82,1 e |y-50| <= 29,65; la regola del rigore del motore (fallo()) e' piu' stretta: avanzamento >= 84 e |y-50| <= 20.
   Nella cornice fra le due il fallo era una punizione col pallone dentro l'area disegnata (banco 192 partite: 208 falli su 5.031).
   Qui il punto di battuta di una punizione che cadrebbe nell'area avversaria esce dal lato piu' vicino, 1,6 unita' fuori dalla linea
   (dal limite: avanzamento 80,5; di fianco: |y-50| 31,25). La regola del rigore NON cambia (decisione PO-190 sui rigori a partita).
   Funzione pura, senza sorteggi: stesso flusso del generatore nei due bracci. */
const AREA343={adv:82.1,hy:20.16/0.68,m:1.6,riga:0.3};/* riga: la linea fa parte dell'area (un pallone entro 0,3 dalla linea e' sulla linea) */
function fuoriArea343(adv,y){adv=+adv;y=+y;const dy=Math.abs(y-50);
  if(!(adv>=AREA343.adv-AREA343.riga&&dy<=AREA343.hy+AREA343.riga)||(typeof window!=='undefined'&&window&&window.__CPM_NO_G343))return{adv:adv,y:y,sp:0};
  const cx=adv-(AREA343.adv-AREA343.m),cy=(AREA343.hy+AREA343.m)-dy;
  if(cy<cx)return{adv:adv,y:50+(y>=50?1:-1)*(AREA343.hy+AREA343.m),sp:+cy.toFixed(2)};
  return{adv:AREA343.adv-AREA343.m,y:y,sp:+cx.toFixed(2)};}
if(typeof window!=='undefined'){try{window.__CPM_FUORI343=fuoriArea343;}catch(_e){}}
/* [giro 389 PO-671 «se il fallo avviene in area deve esserci un rigore, fuori area una punizione» — rosso window.__CPM_NO_G389] IL FALLO
   CERCATO DALL'EROE E' UN FALLO VERO. Misurato prima (misura-389, scena 150 forzata, esito riuscito): il motore scriveva solo una riga
   «fallo» ASSEGNATA AGLI AVVERSARI (per = squadra di chi difende) nel punto dell'eroe del motore (69,3/34,4 con l'eroe caduto a 88/50),
   poi `riprendi` ripartiva su azione: nessun rigore, nessuna punizione, sia dentro sia fuori area. Qui la regola del fischio: comanda
   l'AREA DISEGNATA, quella che il giocatore vede (AREA343, linea compresa) — dentro e' rigore; fuori e' punizione dal punto del fallo,
   che per costruzione e' gia' fuori dall'area disegnata. La regola dei falli del motore (fallo(): >= 84 e entro 20, un contatto su
   quattro, PO-190) NON cambia: vale per i falli che decide il motore, non per quello che la scena ha gia' deciso. Funzione pura. */
function falloCercato389(adv,y){adv=+adv;y=+y;const dy=Math.abs(y-50);
  const dentro=adv>=AREA343.adv-AREA343.riga&&dy<=AREA343.hy+AREA343.riga;
  return dentro?{kind:'pen',adv:adv,y:y}:{kind:'foul',adv:adv,y:y};}
if(typeof window!=='undefined'){try{window.__CPM_FALLO389=falloCercato389;}catch(_e){}}
function creaMotorePossesso(cfg){
  cfg=cfg||{};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const hyp=(ax,ay,bx,by)=>Math.hypot(ax-bx,ay-by);
  let _s=(((cfg.seed|0)>>>0)||7)>>>0;
  /* [22/09 testimone · sola lettura] QUANTI SORTEGGI CONSUMA IL MOTORE IN OGNI MINUTO. Il flusso e' CON
     STATO (LCG seedato alla costruzione): se in un giro un ramo consuma un sorteggio in piu', tutta la
     partita che segue e' un'altra partita. La sonda `prima-divergenza` accende `window.__CPM_RND14`. */
  const rnd=()=>{if(typeof window!=='undefined'&&window.__CPM_RND14){try{const _m=(S&&S.min)|0;window.__CPM_RND14[_m]=(window.__CPM_RND14[_m]|0)+1;}catch(_e14){}}_s=(Math.imul(_s,1664525)+1013904223)>>>0;return _s/4294967296;};
  const seme32=()=>(Math.floor(rnd()*4294967295)>>>0)||1;
  const decidi=(typeof cfg.decidi==='function')?cfg.decidi:((typeof decideExecution==='function')?decideExecution:null);
  const GOAL_Y0=45,GOAL_Y1=55;
  const HOME='home',AWAY='away';
  const altro=(l)=>l===HOME?AWAY:HOME;
  const dirDi=(l)=>l===HOME?1:-1;
  const advDi=(x,l)=>l===HOME?x:100-x;
  const xDa=(adv,l)=>l===HOME?adv:100-adv;
  const zonaDi=(adv,y)=>(adv>=84&&Math.abs(y-50)<=22)?"area":adv>=70?"limite":adv>=56?"trequarti":adv>=34?"centro":"dietro";

  /* ---------- i ventidue ---------- */
  const g=(cfg.giocatori||[]).map((p,i)=>({i,team:p.team===AWAY?AWAY:HOME,gk:!!p.gk,name:String(p.name||""),rl:String(p.rl||""),x:clamp(+p.x||50,2,98),y:clamp(+p.y||50,3,97),eroe:false}));
  while(g.length<21){const i=g.length;g.push({i,team:i<10?HOME:AWAY,gk:(i===0||i===10),name:"",rl:"",x:i<10?30:70,y:50,eroe:false});}
  /* [7.874] i ruoli dal campo: il live match passa i ventidue senza `rl` (matchPlayers non lo porta), e tutte le regole per ruolo (punte al limite, difensori che restano, battitore del rigore) erano lettera morta in browser. Se manca, il ruolo si legge dalla posizione di partenza: i quattro piu' arretrati DF, i tre seguenti MF, gli altri AT */
  for(const l of [HOME,AWAY]){const c=g.filter(q=>q.team===l&&!q.gk);if(c.some(q=>q.rl))continue;c.sort((a,b)=>advDi(a.x,l)-advDi(b.x,l));c.forEach((q,k)=>{q.rl=k<4?"DF":k<7?"MF":"AT";});}
  const HERO=21;
  g[HERO]={i:HERO,team:HOME,gk:false,name:String((cfg.eroe&&cfg.eroe.name)||"EROE"),rl:"AT",x:clamp(+(cfg.eroe&&cfg.eroe.x)||58,2,98),y:clamp(+(cfg.eroe&&cfg.eroe.y)||50,3,97),eroe:true};
  let eroeAttivo=!(cfg.eroe&&cfg.eroe.attivo===false);
  /* [7.999.6 L'EROE DAL GIOCO — scelta PO: «meno scene, tutte vere, almeno una a partita». Rosso __CPM_NO_EROEGIOCO]
     Prima, chiesta la scena, i compagni davano all'eroe +26 come ricevente, il suo corpo veniva portato su punti fissi e il motore
     aspettava fino a 8 occasioni del «tipo» chiesto: l'occasione era fabbricata. Ora i compagni lo cercano per la FIDUCIA del mister
     e la FORMA (senza questi dati il bonus resta 2, come prima) e un difensore avversario lo marca: le occasioni sono quelle che nascono. */
  const _EG=!!cfg.v2&&!(typeof window!=='undefined'&&window.__CPM_NO_EROEGIOCO);
  /* [giro 345 PO-376] la richiesta «fascia» della partita vissuta sposta l'eroe (vedi il passo dei giocatori). Rosso __CPM_NO_G345 */
  const _si345=()=>_EG&&!!cfg.brainLive&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_G345);
  /* [giro 423 PO-642 — rosso __CPM_NO_G423] l'eroe allargato dalla scheda del mister: fino al minuto l423.fino tiene la corsia larga (lo stesso
     passo della richiesta «fascia» del giro 345, sul lato fissato alla scelta). _lato423 = il lato della corsia che vale adesso. */
  const _no423=()=>!!(typeof window!=='undefined'&&window&&window.__CPM_NO_G423);
  const _l423=()=>{const L=S.richieste.l423;return !!(L&&!_no423()&&(S.min|0)<L.fino);};
  const _largo423=()=>_g345()||_l423();
  const _lato423=()=>_g345()?S.richieste.lato345:(S.richieste.l423?S.richieste.l423.lato:1);
  const _g345=()=>{if(!(_si345()&&S.richieste.scenaEroe&&S.richieste.scenaTipo==="fascia"&&((S.min|0)-(S._ultOccV2==null?-99:S._ultOccV2))>=11))return false;
    if(S.richieste.t345==null){S.richieste.t345=S.min|0;S.richieste.lato345=_l423()?S.richieste.l423.lato:(S.palla.y>=50?1:-1);}/* [giro 423] allargato dalla scheda: stesso lato *//* il lato e il minuto si fissano alla prima lettura: il lato del pallone in quel momento */
    return true;};
  /* finche' l'eroe non e' arrivato largo (22 dal centro) la richiesta «fascia» ASPETTA: niente premio da prima scelta sul passaggio e
     niente occasione se il pallone gli arriva lo stesso. Al massimo 8 minuti di gioco dal momento in cui si e' mosso (valore di
     progetto, dichiarato), poi vale la prima occasione che capita: un highlight non si perde. Nessun sorteggio. */
  const V345=11;/* la corsa dell'eroe verso la fascia, unita' al minuto: sotto il tetto di 12 del passo umano. Misurato al banco (1.000 partite): a 9 la quota «fascia» e' 7,6 %, a 11 e' 9,4 % */
  const _aspetta345=(q)=>_g345()&&S.richieste.t345!=null&&((S.min|0)-S.richieste.t345)<12&&Math.abs(q.y-50)<22;
  const _eroeNonTira14=(P)=>!!(P&&P.eroe&&cfg.v2&&_EG&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_TIRO14));/* [7.999.13] l'eroe tira solo nelle sue scene (vedi il ramo del tiro) */
  /* [giro 154, decisione PO PO-357 «i gol dell'eroe nascono solo negli highlight». Rosso __CPM_NO_G154] Nella partita vissuta (brainLive)
     l'eroe non segna e non serve assist in gioco fluido. I suoi piazzati restano scene (_piaz27); quando la scena non e' possibile
     (richiesta spenta, oltre l'89', tetto di quattro) il rigore e la punizione dal limite li batte un compagno, il gol decretato lo
     chiude un compagno, e il gol di un compagno servito dall'eroe in gioco fluido resta del compagno, senza assist. La simulazione
     rapida (senza brainLive) e' fuori: li' le occasioni dell'eroe SONO gioco fluido (eseguiOccV2). Guardiano gol-eroe-154. */
  const _g154=()=>!!cfg.brainLive&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_G154);
  /* [giro 238 PO-496, decisione PO «Collegarli nella 197»] I PREMI DEL PATTO COL MISTER NEL MOTORE. cfg.eroe.premi={rig,piaz} lo passa il
     live (src/15, premiMotore238: solo partite del club in cui il premio e' stato promesso). rig: l'eroe e' il battitore designato dei
     rigori qualunque sia il resto della squadra (misurato sonda-piazzati-238: lo era gia' per effetto del ruolo «AT» + 6, 4 rigori su 4
     in 30 partite — ora e' una regola). piaz: l'eroe e' il battitore designato delle punizioni della sua squadra dalla trequarti
     avversaria (avanzamento >= 70: limite e punizioni laterali vicino all'area; prima solo quelle tirabili, _H27). NON gli angoli e
     non le punizioni lontane: MISURATO, con l'eroe battitore di angoli e di tutte le punizioni la squadra calava da 103 a 57 angoli
     (30 partite), con le punizioni dalla meta' campo da 393 a 306 (120 partite): l'eroe era fuori dall'area. PO-065 vuole il numero
     di piazzati invariato; con
     la soglia 70 angoli 393 → 387 e piazzati 1826 → 1887. Si cambia SOLO chi batte: fermoSet non consuma sorteggi in piu'; scene,
     tetti (4 piazzati, 1 punizione diretta) e ripiego del giro 154 restano.
     Rosso window.__CPM_NO_G238. */
  /* [giro 249 PO-496 seguito, decisione PO 17/11 «Senza premio tira un compagno»] Il giro 238 ha misurato che l'eroe vinceva SEMPRE la
     scelta del rigorista (ruolo «AT» + 6): il premio «il rigorista sei tu» non cambiava nulla. Ora SENZA il premio il rigore lo batte il
     compagno piu' adatto (regola del motore per i compagni): il rigorista designato del club se esiste — nei dati del gioco NON esiste
     (la rosa porta solo nome e ruolo, nessun attributo: dichiarato nel rapporto) — altrimenti il miglior attaccante in campo, con
     un'attitudine al tiro dal dischetto FISSA per giocatore (dal nome, quindi la stessa partita dopo partita: un rigorista vero, non un
     sorteggio). L'eroe solo se nessun compagno puo' calciare. CON il premio tira l'eroe (+100, giro 238). Rosso window.__CPM_NO_G249. */
  const _g249=()=>!(typeof window!=='undefined'&&window&&window.__CPM_NO_G249);
  const _att249=(q)=>{const s=String(q.name||"");let h=5381;for(let k=0;k<s.length;k++){h=(((h<<5)+h)^s.charCodeAt(k))>>>0;}return (h%1000)/250;};/* attitudine 0..4 dal nome (stessa scala del vecchio sorteggio) */
  /* [giro 257] il rigorista dal live (rigorista257): {eroe:true} in Nazionale, nel provino e col premio -> la regola di prima della 197
     (l'eroe vince la scelta, ruolo «AT» + 6); {i,nome} -> quel compagno, se e' in campo con lo stesso nome (cambi ed espulsioni: torna la
     regola del 249). Rosso window.__CPM_NO_G257. */
  const _R257=(!no257()&&cfg.eroe&&cfg.eroe.rig257)?cfg.eroe.rig257:null;
  const _senzaEroe257=(l)=>_g249()&&!_pr238("rig")&&!(_R257&&_R257.eroe)&&l===HOME;/* il rigore di questa squadra NON e' dell'eroe */
  /* [giro PUN] il punizionista dal live (punizionista, sopra): {eroe:true} -> l'eroe dal limite come prima; {i,cog} -> quel compagno se e'
     in campo con lo stesso nome, altrimenti il compagno in campo con l'attitudine piu' alta. Solo la squadra dell'eroe, solo le punizioni
     vicino all'area (avanzamento >= 70, la zona del premio «piaz»: dal limite e laterali). Nessun sorteggio in piu'. */
  const _P_PUN=(!noPun()&&cfg.eroe&&cfg.eroe.pun)?cfg.eroe.pun:null;
  const _tirPun=(x,y,l)=>advDi(x,l)>=70;/* la stessa zona del premio «piaz» (giro 238): le punizioni vicino all'area, tirabili e laterali */
  const _battPun=(x,y,l)=>{if(!_P_PUN||_P_PUN.eroe||_pr238("piaz")||l!==HOME||!_tirPun(x,y,l))return null;
    let D=g.find(q=>q&&q.i===(_P_PUN.i|0)&&mio(q,l)&&!q.gk&&!q.eroe&&attivo(q)&&String(q.name||"")===String(_P_PUN.cog||""));
    if(!D){let bs=-1e9;for(const q of g){if(!q||!mio(q,l)||q.gk||q.eroe||!attivo(q))continue;const sc=(q.rl==="DF"?0:10)+attitudinePun(q.name);if(sc>bs){bs=sc;D=q;}}}
    return D||null;};
  const _des257=(q)=>!!(_R257&&!_R257.eroe&&q.i===(_R257.i|0)&&String(q.name||"")===String(_R257.cog||""));
  const _pr238=(k)=>!!(cfg.eroe&&cfg.eroe.premi&&cfg.eroe.premi[k])&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_G238);
  const BONUS_EROE=(()=>{const e=cfg.eroe||{};if(e.fiducia==null&&e.forma==null)return 2;const fi=clamp(+(e.fiducia!=null?e.fiducia:60),0,100),fo=clamp(+(e.forma!=null?e.forma:70),0,100);return clamp(2+5*(fi-50)/50+3*(fo-60)/40,-2,9);})();
  /* [7.999.130 PO-202, decisione PO 04/10 «alzare il tetto a 99»] Il tetto a 95 rendeva identici in campo tutti i club fra 95 e 99
     (la squadra dell'eroe a 96 valeva come la prima della lega a 98). Rosso __CPM_NO_TETTO202 (torna 95). */
  const _T202=(typeof window!=='undefined'&&window&&window.__CPM_NO_TETTO202)?95:99;
  const forza={home:clamp(+(cfg.forza&&cfg.forza.home)||68,40,_T202),away:clamp(+(cfg.forza&&cfg.forza.away)||68,40,_T202)};
  /* [giro 67 PO-098] LO STILE DELL'EROE NEL MOTORE (src/06 ARCHETYPES[].motore, via stileMotore). Tre leve deterministiche, nessun
     sorteggio in piu': zona (quanto i compagni lo cercano secondo dove si trova), scena (la scelta automatica nella sim rapida) e
     squadra (il Trascinatore in campo alza la forza della sua squadra). Rosso __CPM_NO_STILI: lo stile si ignora. */
  const STILE67=(cfg.eroe&&cfg.eroe.stile&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_STILI))?cfg.eroe.stile:null;
  const _fH67=forza.home;const _trasc67=(on)=>{if(STILE67&&(+STILE67.squadra||0))forza.home=on?clamp(_fH67+(+STILE67.squadra),40,_T202):_fH67;};_trasc67(eroeAttivo);/* segue l'eroe in campo/fuori (chiedi.eroe) */
  const _zonaStile67=(q)=>{if(!STILE67||!STILE67.zona)return 1;const a=advDi(q.x,q.team),zz=STILE67.zona;return a>=84&&Math.abs(q.y-50)<=22?(+zz.area||1):a>=70?(+zz.limite||1):a>=56?(+zz.trequarti||1):(+zz.meta||1);};
  const _bStile67=(q)=>STILE67?10*(_zonaStile67(q)-1):0;/* premio additivo: x1,7 in area vale +7 su un punteggio dove la marcatura ne toglie fino a 14 */
  const V2=!!cfg.v2;
  /* [v2] lo STADIO: nel motore «home» e' sempre la squadra dell'eroe (il verso del campo); qui si dice chi gioca davvero in casa */
  const STADIO=(cfg.stadio==='home'||cfg.stadio==='away')?cfg.stadio:null;
  const K2=Object.assign({/* taratura del banco da 1000 partite (fase 2): ogni valore e' misurato, non preso da una fonte */pTiro:0.3,pAtt:0.05,sete:2.0,xg0:-1.4,xgAng:1.0,xgDist:0.06,testa:0.55,pOn0:0.17,pOnXg:1.1,forzaTiro:0.012,forzaXg:0.006,perdita:0.03,forzaPerdita:0.004,perditaMax:0.2,forzaPass:0.02,campo:6,gestione:0.03,gestioneAdv:70,cornerParata:0.38,cornerMurato:0.45,cornerSpazzata:0.28,rossoDiretto:0.004,gialli:1.2},cfg.k2||{});
  const _TN0={press:0,linea:0,amp:0,ment:0,diretto:0};const _noTat=(typeof window!=='undefined'&&window.__CPM_NO_TATTICA);
  const TAT={home:Object.assign({},_TN0,(!_noTat&&cfg.tattica&&cfg.tattica.home)||{}),away:Object.assign({},_TN0,(!_noTat&&cfg.tattica&&cfg.tattica.away)||{})};
  const pressDi=(l)=>TAT[l].press*((S&&S.min>75)?0.2:(S&&S.min>55)?0.5:1);/* [7.999.5] il pressing costa: dopo il 55' la squadra ne ha la meta', dopo il 75' un quinto */
  const vantDi=(l)=>V2?((forza[l]-forza[l==='home'?'away':'home'])+(STADIO===l?K2.campo:STADIO&&STADIO!==l?-K2.campo:0)):0;
  const attrsDi=(p)=>{const f=p.eroe?clamp((+(cfg.eroe&&cfg.eroe.ovr)||forza.home),40,95):forza[p.team];const v=Math.round(f);return{tiro:v,tecnica:v,passaggio:v,dribbling:v,velocità:v,fisico:v,mentalità:v,posizionamento:v};};
  /* posti di modulo (per indice): casa 0-9 + eroe, ospiti 10-20 */
  /* [giro 112b PO-314] i posti di modulo arrivano dalla partita (cfg.slot, sagoma112: il modulo dei due club); senza, il 4-3-3 storico */
  const _sl112=(cfg.slot&&Array.isArray(cfg.slot.h)&&cfg.slot.h.length>=10&&Array.isArray(cfg.slot.a)&&cfg.slot.a.length>=11)?cfg.slot:null;
  const SLOT_H=_sl112?_sl112.h.slice(0,10).map(q=>({x:+q.x,y:+q.y})):[{x:5,y:50},{x:18,y:14},{x:18,y:38},{x:18,y:62},{x:18,y:86},{x:38,y:25},{x:38,y:50},{x:38,y:75},{x:56,y:22},{x:56,y:78}];
  const SLOT_A=_sl112?_sl112.a.slice(0,11).map(q=>({x:+q.x,y:+q.y})):[{x:95,y:50},{x:82,y:14},{x:82,y:38},{x:82,y:62},{x:82,y:86},{x:62,y:25},{x:62,y:50},{x:62,y:75},{x:44,y:20},{x:40,y:50},{x:44,y:80}];
  const SLOT_EROE={x:60,y:50};
  const slotDi=(p)=>p.eroe?SLOT_EROE:(p.team===HOME?SLOT_H[p.i]:SLOT_A[p.i-10]);
  const attivo=(p)=>!!p&&(!p.eroe||eroeAttivo)&&!(V2&&S&&S.cartellini&&S.cartellini[p.i]&&S.cartellini[p.i].r);
  const mio=(p,l)=>attivo(p)&&p.team===l;

  /* ---------- lo stato ---------- */
  const S={
    tick:0,min:0,
    palla:{x:50,y:50},
    poss:{stato:"kickoff",lato:(cfg.lato===AWAY?AWAY:HOME),padrone:null,ricevente:null,da:null,a:null,t:0,tipo:null,esito:null,icpt:null,icptA:0,ultimoPassatore:null},
    fermo:null,        /* {kind,lato,x,y,t,tot,rigore} */
    rete:null,         /* {lato,t} */
    kickoff:{lato:(cfg.lato===AWAY?AWAY:HOME),t:0},
    scena:false,
    richieste:{gol:null,turno:null,verso:null,att:{home:0,away:0},att226:{home:0,away:0}},
    eventi:[],
    arco:null,
    conta:{tenuta:0,volo:0,libero:0,fermo:0,rete:0,kickoff:0,scena:0,passaggi:0,tiri:0,gol:{home:0,away:0},falli:0,fuori:0,corner:0,contrasti:0,intercetti:0,conduzioni:0,ricezioniHero:0,golNegati:0,golForzati:0,rami:{}},
    quota:{home:0,away:0},
    inseguitore:null,
    /* [7.898 A2 v3] IL MINUTO HA UNA FASE. tick({min,dt}) con dt<1 e' un SOTTO-TICK: la decisione (chi
       passa, chi tira, chi conduce) si prende solo al primo sotto-tick del minuto (fase 0); i sotto-tick
       successivi muovono soltanto la fisica: il pallone in volo avanza di v·dt, i ventidue corrono v·dt,
       il portatore avanza sul suo piano di conduzione (cond: bersaglio e passo del minuto). Con dt=1 il
       motore e' IDENTICO a prima (un tick = un minuto = un tocco). */
    fase:0,dt:1,cond:null,
  };
  /* [7.912.0 — A9 v2, IL TEMPO DEL MONDO] Il pallone vola quattro volte piu' rapido. Misurato al banco il
     15/09 alle 21:58: portando il motore da 1 a 11 decisioni al minuto i passaggi salivano solo da 12,2 a 46,1
     (3,8 volte, non 11) perche' il pallone era IN VOLO nel 74,9 % delle chiamate — il motore trovava la palla in
     aria e non poteva decidere nulla. Col volo x4 le chiamate che producono un evento passano dal 31,4 al 55,3 %
     e il tabellino si avvicina al vero: tiri 3,5 -> 7,3 (vero 12,8), tiri in porta 2,2 -> 4,2 (vero 4,3), falli
     12,5 -> 16,4 (vero 13). Oltre il quadruplo i tiri non crescono piu' (7,30 -> 7,28 a x8), quindi quattro e'
     il punto. Un passaggio di 15 unita' smette di durare mezzo minuto di gioco. Rosso __CPM_NO912. */
  const _v912=()=>(typeof window!=='undefined'&&window&&window.__CPM_NO912)?1:4;
  /* [7.914.0 — IL TABELLINO LO TIENE IL MOTORE] Le statistiche di gara vivevano nel live e venivano da due
     sorgenti diverse (le righe di cronaca e le azioni dell'eroe): quattro voci, nessuna delle quali contava
     davvero cio' che succedeva in campo. Il PO, guardando il post-partita: «ci deve essere il tabellino delle
     statistiche completo altrimenti non riesco a capirne l'andamento». Qui il conto si tiene dove passano TUTTI
     gli eventi — una funzione sola, per entrambe le squadre — e chi vuole le statistiche le chiede al motore.
     Serve al post-partita e servira' alla partita 2D, che le mostrera' in sovrimpressione. */
  const _TAB0=()=>({tiri:0,inPorta:0,legni:0,murati:0,fuori:0,gol:0,xg:0,corner:0,falli:0,ammonizioni:0,espulsioni:0,rigori:0,parate:0,passaggi:0,passOk:0,cross:0,rimesse:0,contrasti:0,intercetti:0,spazzate:0,fuorigioco:0,assist:0,possesso:0,dribbling:0,dribblingOk:0,fascia:0});/* [23/09 POC] dribbling (tentati/riusciti) e azioni dalle fasce: richiesta PO sulle statistiche */
  S.tab={home:_TAB0(),away:_TAB0()};S._fascia23={home:false,away:false};
  /* [7.918.0 — F3 · LE PAGELLE NASCONO DAGLI EVENTI] Richiesta del PO (16/09): «le statistiche della partita,
     pagelle, ecc durante la partita 2D devono essere ben visibili». Una pagella inventata sarebbe una seconda
     verita': qui il voto si costruisce SOLO da cio' che il giocatore ha fatto, perche' ogni evento del motore
     porta gia' il suo autore (`e.chi.i`). Il conto e' incrementale — un tick, un evento, nessuna passata sui
     ventimila eventi della partita. */
  const _PAG0=()=>({g228:0,g228ok:0,r228:0,passaggi:0,passOk:0,ricezioni:0,tiri:0,inPorta:0,gol:0,assist:0,contrasti:0,intercetti:0,spazzate:0,parate:0,falli:0,amm:0,esp:0,subiti:0,tocchi:0,sprechi:0});
  S.pag={};
  const _pag=(i)=>{if(i==null||i<0||i>=g.length)return null;if(!S.pag[i])S.pag[i]=_PAG0();return S.pag[i];};
  const _XG914=(e)=>{const z=e.zona||'fuori';const b=z==='areaPiccola'?0.34:z==='area'?0.14:z==='limite'?0.06:0.03;const pr=typeof e.press==='number'?e.press:4;return Math.min(0.9,b*(pr<2?1.35:pr<4?1.0:0.72));};
  const _conta914=(e)=>{try{
    const l=(e.chi&&e.chi.team)||e.per||e.lato;const A=S.tab[l];if(!A)return;const B=S.tab[l==='home'?'away':'home'];
    if(V2&&((e.t==='ricezione'&&e.kind==='cross')||(e.t==='tiro'&&e.intent==='header')))A.passOk++;
    switch(e.t){
      case 'passaggio': A.passaggi++;if(!e.fuori)A.passOk++;break;
      case 'cross': A.passaggi++;if(!V2)A.passOk++;A.cross++;break;
      /* [23/09 POC] AZIONI DALLE FASCE: ogni volta che la squadra porta il pallone nel corridoio laterale dell'ultimo
         terzo (y<22 o y>78, avanzamento >= 66) partendo da fuori di li'. Solo lettura degli eventi: nessun sorteggio. */
      case 'ricezione': case 'conduzione': {const q=e.to||e.chi;if(q&&typeof q.x==='number'){const adv=l==='home'?q.x:100-q.x;const w=(q.y<22||q.y>78)&&adv>=66;if(w&&!S._fascia23[l])A.fascia++;S._fascia23[l]=w;}break;}
      case 'tiro': A.tiri++;A.xg=Math.round((A.xg+(typeof e.xg==='number'?e.xg:_XG914(e)))*1000)/1000;
        if(e.esito==='goal'||e.esito==='saved')A.inPorta++;else if(e.esito==='post')A.legni++;else if(e.esito==='blocked')A.murati++;else A.fuori++;break;
      case 'gol': if(S.fischio228)break;/* [7.999.161 PO-228 k4] dopo il fischio il motore non conta gol (lo accende il live match, rosso __CPM_NO_TAB228) */A.gol++;if(e.assist&&e.assist.team&&S.tab[e.assist.team])S.tab[e.assist.team].assist++;try{(S._golLog=S._golLog||[]).push({min:S.min,tick:S.tick,lato:e.lato||l||null,scena:!!e.scena,chi:e.chi?e.chi.i:null,as:e.assist?e.assist.i:null,int:(S.poss&&S.poss.kind)||null});}catch(_eG){}/* [giro 154] + chi ha servito l'assist e il tipo di conclusione (solo lettura, per gol-eroe-154) *//* [7.999.10] registro dei gol del motore, solo lettura: serve a confrontarlo col tabellone */break;
      case 'corner': A.corner++;break;
      case 'fallo': if(!e.daFuorigioco||(typeof window!=='undefined'&&window&&window.__CPM_NO_FALLOFG23))A.falli++;break;/* [24/09 POC] la punizione per fuorigioco non e' un fallo (1,55 a squadra al banco). Rosso __CPM_NO_FALLOFG23 */
      case 'rigore': A.rigori++;break;
      case 'rimessa': A.rimesse++;break;
      case 'fuorigioco': A.fuorigioco++;break;/* [7.932] la voce esiste anche nel tabellino a schermo, non solo al banco */
      case 'ammonizione': A.ammonizioni++;break;
      case 'espulsione': A.espulsioni++;break;
      case 'parata': if(B)B.parate++;break;
      case 'spazzata': A.spazzate++;break;
      case 'intercetto': A.intercetti++;
        /* [7.923] UN PASSAGGIO INTERCETTATO NON E UN PASSAGGIO RIUSCITO. Il conto contava riuscito ogni
           passaggio che non finiva FUORI dal campo: e da li che veniva la precisione al 95-98 per cento
           che il PO ha fotografato. Lintercetto toglie il punto a chi lo ha giocato, squadra e uomo. */
        if(e.da&&e.da.team&&S.tab[e.da.team])S.tab[e.da.team].passOk=Math.max(0,(S.tab[e.da.team].passOk|0)-1);
        if(e.da&&e.da.i!=null){const _Q=_pag(e.da.i);if(_Q){_Q.passOk=Math.max(0,(_Q.passOk|0)-1);if(e.circ228)_Q.g228ok=Math.max(0,(_Q.g228ok|0)-1);}}
        break;
      case 'contrasto': case 'recupero': A.contrasti++;break;
    }
    /* [7.922 — IL DIFETTO CHE RENDEVA PIATTE LE PAGELLE. Collaudo PO 16/09: «i voti sono assolutamente
       sballati, completamente sbilanciati».] MISURATO prima di toccare: su 22 giocatori, SEDICI avevano
       esattamente 6,0 e zero eventi intestati, mentre il tabellino di squadra contava 27 passaggi. La causa
       non era la formula del voto: era che l'evento `passaggio` (e `cross`) porta l'autore in `da`, non in
       `chi` — e questo contatore guardava solo `chi`. Quindi NESSUN passaggio finiva nella pagella di
       nessuno. Qui l'autore si legge da dove sta davvero, e chi riceve si prende la sua ricezione. */
    const _aut=(e.chi&&e.chi.i!=null)?e.chi.i:(((e.t==='passaggio'||e.t==='cross')&&e.da&&e.da.i!=null)?e.da.i:null);
    const P=_pag(_aut);
    if(P){P.tocchi++;
      switch(e.t){
        case 'passaggio': P.passaggi++;if(!e.fuori)P.passOk++;if(e.circ228){P.g228++;if(!e.fuori)P.g228ok++;}break;
        case 'cross': P.passaggi++;P.passOk++;break;
        case 'tiro': P.tiri++;if(e.esito==='goal'||e.esito==='saved')P.inPorta++;break;
        case 'gol': P.gol++;break;
        case 'fallo': P.falli++;break;
        case 'ammonizione': P.amm++;break;
        case 'espulsione': P.esp++;break;
        case 'spazzata': P.spazzate++;break;
        case 'intercetto': P.intercetti++;break;
        case 'contrasto': case 'recupero': P.contrasti++;break;
      }
    }
    if(e.t==='gol'){
      if(e.assist&&e.assist.i!=null){const Q=_pag(e.assist.i);if(Q)Q.assist++;}
      /* il portiere che lo subisce: e' l'unica voce che non nasce da un suo gesto */
      const _gkSub=_pag(l==='home'?10:0);if(_gkSub)_gkSub.subiti++;
    }
    if(e.t==='parata'){const K=_pag((e.gk&&e.gk.i!=null)?e.gk.i:((e.chi&&e.chi.i!=null)?e.chi.i:null));if(K)K.parate++;}
    if((e.t==='passaggio'||e.t==='cross')&&e.a&&e.a.i!=null){const R=_pag(e.a.i);if(R){R.ricezioni++;R.tocchi++;if(e.circ228)R.r228++;}}
  }catch(_e){}};
  /* [7.999.150 PO-030/PO-022 Passo 6, strato 5] LE MANOVRE VERE ENTRANO NELLA SCENA. Misurato su 48 partite S12 (306 occasioni dell'eroe):
     nessuna occasione nasce a centrocampo, ma il 91,8% arriva dopo almeno un passaggio della stessa squadra (media 2,7), lo uno-due c'e'
     nel 21% (37% fra le linee). Il motore ricorda gli ultimi 4 passaggi del possesso in corso e li consegna con l'occasione (preludio):
     la scena racconta la manovra che e' davvero successa. Sola lettura: nessun rnd(), il flusso dei sorteggi non si sposta. Rosso __CPM_NO_P6M. */
  const _prelOn149=!(typeof window!=='undefined'&&window&&window.__CPM_NO_P6M);let _prelBuf149=[];
  const _prel149=(e)=>{if(!_prelOn149)return;const t=e.t;
    if(t==='passaggio'){if(e.fuorigioco){_prelBuf149=[];return;}const tm=e.da&&e.da.team;if(_prelBuf149.length&&_prelBuf149[_prelBuf149.length-1].team!==tm)_prelBuf149=[];
      _prelBuf149.push({team:tm,kind:e.kind||null,da:e.da?{i:e.da.i,nome:e.da.nome,eroe:!!e.da.eroe}:null,a:e.a?{i:e.a.i,nome:e.a.nome,eroe:!!e.a.eroe}:null});if(_prelBuf149.length>4)_prelBuf149.shift();return;}
    if(t==='occasione_eroe'){const tm=e.chi&&e.chi.team;e.preludio=_prelBuf149.filter(q=>q.team===tm).map(q=>({kind:q.kind,da:q.da,a:q.a}));return;}
    if(/^(intercetto|contrasto|recupero|fallo|rimessa|corner|rinvio|tiro|gol|parata|presa|spazzata|murato)$/.test(t))_prelBuf149=[];};
  const ev=(t,o)=>{const e={t,tick:S.tick,min:S.min,lato:S.poss.lato};if(o)for(const k in o)e[k]=o[k];if(!o||o.lato==null){const w=e.chi||e.gk;if(w&&w.team&&/^(contrasto|intercetto|recupero|spazzata|parata|presa|murato)$/.test(t))e.lato=w.team;}_prel149(e);S.eventi.push(e);_conta914(e);if(t==='tiro'&&typeof window!=='undefined'&&window&&window.__CPM_TIRI202){try{const _T=window.__CPM_TIRI202;if(_T.length<4000)_T.push({min:S.min,lato:(e.chi&&e.chi.team)||e.lato,scena:!!e.scena,vivo:!cfg.occasioniV2,seed:cfg.seed>>>0});}catch(_e202){}}/* [7.999.130 PO-202 testimone] ogni tiro col suo minuto e lato, nella vissuta e nella simulata */return e;};
  const nome=(p)=>p?(p.eroe?"{P}":(p.name||(p.gk?"il portiere":"un giocatore"))):"";
  const chi=(p)=>p?{i:p.i,nome:nome(p),eroe:!!p.eroe,gk:!!p.gk,team:p.team,x:+p.x.toFixed(1),y:+p.y.toFixed(1)}:null;

  /* ---------- geometria ---------- */
  const pressioneSu=(p)=>{let d=99;for(const q of g){if(!attivo(q)||q.team===p.team||q.gk)continue;const dd=hyp(q.x,q.y,p.x,p.y);if(dd<d)d=dd;}return d;};
  const piuVicino=(x,y,l,opt)=>{opt=opt||{};let b=null,bd=1e9;for(const q of g){if(!attivo(q))continue;if(l&&q.team!==l)continue;if(opt.noGk&&q.gk)continue;if(opt.escl!=null&&q.i===opt.escl)continue;const d=hyp(q.x,q.y,x,y);if(d<bd){bd=d;b=q;}}return b?{p:b,d:bd}:null;};
  const corsiaLibera=(ax,ay,bx,by,l)=>{const L=hyp(ax,ay,bx,by)||1;let blk=0;for(const q of g){if(!attivo(q)||q.team===l||q.gk)continue;const t=clamp(((q.x-ax)*(bx-ax)+(q.y-ay)*(by-ay))/(L*L),0,1);if(t<0.15||t>0.9)continue;const px=ax+(bx-ax)*t,py=ay+(by-ay)*t;if(hyp(q.x,q.y,px,py)<2.6)blk++;}return blk;};
  const spazioAvanti=(p)=>{const d=dirDi(p.team);let s=12;for(const q of g){if(!attivo(q)||q.team===p.team||q.gk)continue;const fw=(q.x-p.x)*d;if(fw<-1||fw>12)continue;if(Math.abs(q.y-p.y)>4.5)continue;if(fw<s)s=fw;}return s;};
  const nomeLatoOpp=(l)=>altro(l);
  const portiereDi=(l)=>g[l===HOME?0:10];

  /* ---------- transizioni ---------- */
  const tenuta=(p,perche)=>{S.poss.stato="tenuta";S.cond=null;S.poss.lato=p.team;S.poss.padrone=p.i;S.poss.ricevente=null;S.poss.t=0;S.poss.tipo=null;S.poss.a=null;S.poss.da=null;S.poss.icpt=null;
    S.palla.x=clamp(p.x+dirDi(p.team)*0.5,0,100);S.palla.y=p.y;
    if(S.richieste.turno===p.team)S.richieste.turno=null;
    if(perche)ev(perche,{chi:chi(p)});};
  const libero=(x,y)=>{S.poss.stato="libero";S.cond=null;S.poss.padrone=null;S.poss.ricevente=null;S.poss.t=0;S.poss.tipo=null;S.palla.x=clamp(x,0,100);S.palla.y=clamp(y,0,100);};
  const volo=(o)=>{S.poss.stato="volo";S.cond=null;S.poss.tipo=o.tipo;S.poss.da={x:S.palla.x,y:S.palla.y};S.poss.a={x:o.x,y:o.y};S.poss.ricevente=o.ricevente!=null?o.ricevente:null;S.poss.esito=o.esito||null;
    /* [7.928 M1a — IL PALLONE ARRIVA DENTRO IL BATTITO]
       MISURATO (banco catene, 30 partite, 11 battiti al minuto): un passaggio di 23 metri restava in aria
       15,5 s di tempo di gioco, cioe' 1,5 m/s — piu' lento di un uomo che cammina, contro i 15-20 m/s di un
       passaggio rasoterra vero. E la palla faceva 7,9u per battito invece dei 18,2 nominali, perche' il
       bersaglio insegue il ricevente che si muove. Conseguenza: il motore stava in volo nel 50,3 % delle
       chiamate, e ogni battito speso a guardare il pallone fluttuare e' un battito NON speso in un
       contrasto, una spazzata, un altro passaggio — le voci che stanno a un centesimo del vero.
       Il vincolo vero non e' la velocita' nominale: e' che un battito VALE 5,45 s di partita, quindi un
       passaggio da un secondo non si puo' rappresentare in piu' di un battito senza rallentare il gioco.
       Qui si impone quello: la velocita' e' ALMENO quella che copre la distanza in un battito. */
    {const _dd=hyp(S.palla.x,S.palla.y,o.x,o.y),_dt=S.dt||1;
      const _min=(_dd/Math.max(1e-6,_dt))*1.04;/* 4 % di margine: la soglia d'arrivo e' un confronto, non un'uguaglianza */
      if(!(typeof window!=='undefined'&&window.__CPM_NO928)&&(o.tipo==="passaggio"||o.tipo==="cross"||o.tipo==="fuori"))o.v=Math.max(+o.v||22,_min);}
    S.poss.v=o.v||22;S.poss.t=0;S.poss.icpt=o.icpt!=null?o.icpt:null;S.poss.icptA=o.icptA||0;S.poss.tiratore=o.tiratore!=null?o.tiratore:null;S.poss.kind=o.kind||null;
    S.arco={type:o.arco||"pass",from:{x:+S.palla.x.toFixed(1),y:+S.palla.y.toFixed(1)},to:{x:+o.x.toFixed(1),y:+o.y.toFixed(1)},actor:o.actor||null,rcv:o.rcv||null,lato:S.poss.lato,dur:+(Math.ceil(hyp(S.palla.x,S.palla.y,o.x,o.y)/((o.v||22)*(S.dt||1))-1e-9)*(S.dt||1)).toFixed(3)};/* [7.898] dur: minuti di volo attesi */
    {const _le=S.eventi[S.eventi.length-1];if(_le&&/^(passaggio|cross|tiro)$/.test(_le.t)&&_le.dur==null)_le.dur=S.arco.dur;}/* [7.898] il fatto che ha lanciato il pallone porta la durata del volo: il renderer fa durare l'arco quanto il volo logico */
    S.poss.padrone=null;};
  /* [7.881] LA RIMESSA SI BATTE SUBITO. Scheda n° 12: le interruzioni della 7.878 hanno portato i minuti
     a gioco fermo a 19-21 contro un tetto di 15, in 3 partite su 4. Il rimedio non e' togliere le rimesse
     (il pallone DEVE uscire: e' calcio) ma accorciare la pausa: una rimessa laterale e un rinvio si
     battono in un tick, angolo e rigore restano a 3 perche' la squadra si deve schierare. */
  const no389=()=>typeof window!=='undefined'&&!!window&&!!window.__CPM_NO_G389;
  /* [giro 389] fischia il fallo cercato della scena: rigore (dischetto) se in area disegnata, altrimenti punizione dal punto. Il battitore
     lo chiede come il ponte verso una scena a palla ferma (eroe, con la regola del patto per il rigore: giro 249/257). Il fallo e' nuovo:
     il blocco «niente secondo piazzato dell'eroe» del giro 94 (noPiaz94) vale per lo STESSO piazzato gia' calciato, non per questo. */
  function _fischia389(){const P=S.pend389;S.pend389=null;if(!P||no389())return;S.noPiaz94=null;
    const pen=P.kind==='pen';S.richieste.verso=null;S.conta.f389=(S.conta.f389|0)+1;
    fermoSet(pen?'pen':'foul',P.lato,pen?xDa(89,P.lato):P.x,pen?50:P.y,{chi:P.chi,su:P.su,scena:1,f389:1});
    if(S.fermo)S.fermo.f389=1;/* [giro 652 PO-839] il fermo del fallo cercato si riconosce finche' non e' battuto: il fischio finale lo aspetta */
    if(S.fermo){S.fermo.tot=Math.max(S.fermo.tot|0,6);const _pz=pen&&_senzaEroe257(P.lato)&&!no257();if(!_pz&&mio(g[HERO],P.lato)&&eroeAttivo&&!g[HERO].gk&&(pen||advDi(S.fermo.x,P.lato)>=70))S.fermo.batt=HERO;}
    if(typeof window!=='undefined'&&window){try{const _w=(window.__CPM_F389=window.__CPM_F389||[]);if(_w.length<60)_w.push({fase:'fischiato',kind:S.fermo?S.fermo.kind:null,x:S.fermo?+S.fermo.x.toFixed(1):null,y:S.fermo?+S.fermo.y.toFixed(1):null,batt:S.fermo?S.fermo.batt:null,min:S.min|0});}catch(_eW){}}}
  const fermoSet=(kind,lato,x,y,opt)=>{opt=opt||{};
    if(kind==="foul"){const _f343=fuoriArea343(advDi(clamp(x,0,100),lato),clamp(y,0,100));if(_f343.sp>0){x=xDa(_f343.adv,lato);y=_f343.y;S.conta.fuori343=(S.conta.fuori343|0)+1;}}/* [giro 343 PO-611] la punizione si batte fuori dall'area avversaria */
    /* [7.881 v2] e anche la PUNIZIONE lontana dalla porta si batte in fretta: nel calcio vero si riparte
       subito, la barriera si forma solo vicino all'area. Misurato sulla scheda n° 12: a Vairo i 20 minuti
       di palla ferma non erano rimesse ma punizioni. Vicino all'area (avanzamento >= 70) restano due tick. */
    const _advF=(kind==="foul")?(lato===HOME?clamp(x,0,100):100-clamp(x,0,100)):0;
    const tot=kind==="corner"?3:kind==="pen"?3:(kind==="throw"||kind==="goal_kick")?1:(kind==="foul"&&_advF<70)?1:2;S.fermo={kind,lato,x:clamp(x,0,100),y:clamp(y,0,100),t:0,tot,batt:null};S.cond=null;
    {let B=null;if(kind==="goal_kick")B=portiereDi(lato);else if(kind==="pen"){let bs=-1e9;const _c249=_senzaEroe257(lato);/* solo la squadra dell'eroe: gli avversari scelgono come prima */for(const q of g){if(!mio(q,lato)||q.gk)continue;const _r=rnd()*4;/* [giro 249] il sorteggio si consuma comunque: stesso flusso di sorteggi in entrambi i bracci */const sc=_c249?((q.eroe?-1000:0)+(attivo(q)?0:-500)/* in campo: un espulso non calcia */+(q.rl==="AT"?10:0)+_att249(q)+(_des257(q)?50:0)/* [giro 257] il rigorista segnato nella Rosa */):(q.rl==="AT"?10:0)+(q.eroe?6+(_pr238("rig")?100:0):0)+_r;if(sc>bs){bs=sc;B=q;}}if(_c249&&B&&!B.eroe)S.conta.rig249=(S.conta.rig249|0)+1;}else{const T=piuVicino(S.fermo.x,S.fermo.y,lato,{noGk:true});B=T?T.p:null;
        if(kind==="foul"){const _dP=_battPun(S.fermo.x,S.fermo.y,lato);if(_dP)B=_dP;}/* [giro PUN] il punizionista va sul punto: il tempo per arrivarci lo da' il 7.938 qui sotto */
        if(kind==="foul"&&advDi(S.fermo.x,lato)>=70&&_pr238("piaz")&&mio(g[HERO],lato)&&eroeAttivo)B=g[HERO];}S.fermo.batt=B?B.i:null;/* [giro 238 PO-496] il battitore designato dal patto (nessun sorteggio in piu': il numero e il seme dei piazzati non cambiano) */
      /* [7.938] e se il battitore e' lontano, gli si da' il TEMPO di arrivarci invece di teletrasportarlo:
         un battito copre al massimo 11 unita'. Nel calcio vero e' cosi' — una punizione a meta' campo si
         batte piu' tardi di una sulla trequarti, perche' qualcuno ci deve andare. */
      if(B){const _dB=hyp(B.x,B.y,S.fermo.x,S.fermo.y);const _need=Math.ceil(_dB/11);if(_need>S.fermo.tot)S.fermo.tot=Math.min(12,_need);}}S.poss.stato="fermo";S.poss.lato=lato;S.poss.padrone=null;S.poss.ricevente=null;S.poss.t=0;S.palla.x=S.fermo.x;S.palla.y=S.fermo.y;
    if(S.richieste.turno===lato)S.richieste.turno=null;S.conta.fermo++;
    ev(kind==="foul"?"fallo":kind==="pen"?"rigore":kind==="corner"?"corner":kind==="throw"?"rimessa":"rinvio",Object.assign({x:+S.fermo.x.toFixed(1),y:+S.fermo.y.toFixed(1),per:lato},opt));};

  /* ---------- scelte ---------- */
  const scegliRicevente=(P,opt)=>{opt=opt||{};const l=P.team,d=dirDi(l);const golReq=opt.golReq;let best=null,bs=-1e9;
    let _pen943=null;/* la linea si calcola una volta sola per chiamata, e solo se serve */
    for(const q of g){if(!mio(q,l)||q.i===P.i)continue;if(q.gk&&!opt.conGk)continue;
      const dd=hyp(q.x,q.y,P.x,P.y);if(dd<5||dd>46)continue;
      const fw=(q.x-P.x)*d;const advQ=advDi(q.x,l);
      const mk=piuVicino(q.x,q.y,altro(l),{noGk:true});const marc=mk?mk.d:99;
      const blk=corsiaLibera(P.x,P.y,q.x,q.y,l);
      let sc=fw*(1.2+0.5*TAT[l].diretto)-Math.abs(dd-(24+8*TAT[l].diretto))*0.2-(marc<3?14:marc<5?6:0)*(1-0.3*Math.max(0,TAT[l].diretto))-blk*9+(rnd()-0.5)*6;/* [7.999.5] diretto: cerca la profondita' e il passaggio lungo; palleggio: l'appoggio vicino */
      if(TAT[l].diretto!==0){sc+=(dd>=26?10:dd<=14?-6:0)*TAT[l].diretto;}
      {const lo=TAT[altro(l)].linea;if(lo>0&&fw>10)sc+=7*lo;}/* [7.999.5] contro una linea alta si attacca lo spazio alle spalle */
      /* [7.878] LA FASCIA E' UNO SBOCCO VERO. Misurato: rimesse laterali 0,02 a partita contro le ~40 di
         una partita vera, perche' il pallone sta sulla fascia solo il 10 % del tempo e il premio all'uomo
         largo valeva 4 punti su un punteggio dove la marcatura ne toglie 14. Il premio ora conta davvero,
         vale su tutto il campo in avanti, e cresce quando chi ha la palla e' pressato: lo scarico sull'ala
         e' la giocata che il calcio fa quando il centro e' chiuso. */
      if(Math.abs(q.y-50)>=24&&fw>-4)sc+=(advDi(P.x,l)>=50?9:6)+(pressioneSu(P)<3?5:0)+5*TAT[l].amp;
      if(golReq){sc+=Math.max(0,advQ-advDi(P.x,l))*0.8+(advQ>=70?8:0);}
      if(q.eroe&&_EG){if(!_aspetta345(q))sc+=BONUS_EROE+_cerca44()+_bStile67(q);}/* [giro 67 PO-098] + lo stile *//* [7.999.6] l'eroe si cerca per fiducia e forma, non per decreto */
      else if(q.eroe){let _b879=(S.richieste.scenaEroe&&!cfg.brainLive&&!(typeof window!=='undefined'&&window&&window.__CPM_COLL_NOB879))?26:0;/* [collaudo PO-202, solo sonda] */
        /* [23/09 POC — punto 4] con un TIPO chiesto il bonus pieno scatta solo quando l'eroe e' gia' dove quel tipo nasce (entro 9u dal
           suo punto): prima gli arrivava il pallone ovunque fosse, e l'occasione nasceva sempre sulla soglia della trequarti.
           Rosso __CPM_NO_B7POS. */
        const _tq=S.richieste.scenaEroe&&S.richieste.scenaTipo;
        if(_tq&&!(typeof window!=='undefined'&&window.__CPM_NO_B7POS)){const l=q.team;const a=advDi(q.x,l);
          const pronto=_tq==="conclusione"?a>=80:_tq==="fascia"?(a>=62&&Math.abs(q.y-50)>=24):_tq==="spalle"?a>=74:_tq==="fra-le-linee"?(a>=60&&a<76):a<60;
          if(!pronto)_b879=2;}
        sc+=((cfg.eroe&&cfg.eroe.bonus)||2)+_b879+_cerca44();}/* [7.879] chiesta la scena, l'eroe diventa la prima scelta */
      if(fw<-12)sc-=6;
      /* [7.943 — CHI PASSA GUARDA LA LINEA. Rosso __CPM_NO943]
         La scelta del ricevente pesava avanzamento, marcatura e corsia, ma MAI il fuorigioco: il motore
         sceglieva il compagno oltre l'ultimo difensore e poi `passa()` lo puniva. Cioe' il fuorigioco era
         una lotteria a valle, mentre la direttiva del motore dice che gli eventi sono CONSEGUENZE.
         Un giocatore vero la linea la vede, e infatti nel calcio vero i fuorigioco sono 1,70: il residuo
         dei tempi sbagliati, non l'esito ordinario del passaggio in avanti.
         MISURATO che serviva: alzando la cadenza da 11 a 22 decisioni al minuto i passaggi fanno 1,93x
         ma il fuorigioco 5,08x — superlineare, perche' l'attaccante piu' avanti passa da 8 unita' dietro
         la linea a 1,9 e quindi vive sul filo. Prima avevo accusato la spinta anti-ammucchiata non scalata
         da dt: REVOCATA, non batteva la misura (5,08x -> 4,80x, cioe' il 5 % dell'effetto). */
      if(!(typeof window!=='undefined'&&window&&window.__CPM_NO943)&&!q.gk&&advQ>50){
        if(_pen943==null){const _av=[];for(const z of g){if(mio(z,l)||!attivo(z))continue;_av.push(advDi(z.x,l));}
          _av.sort((a,b)=>b-a);_pen943=_av.length>=2?_av[1]:999;}
        /* due casi diversi, e vanno trattati diversamente: chi e' NETTAMENTE oltre la linea non
           riceve il pallone (nessuno lo serve, e infatti nel calcio vero quel passaggio non parte),
           chi e' SUL FILO lo riceve ancora spesso — ed e' li' che il fuorigioco nasce davvero, dai
           tempi sbagliati. Un veto secco su tutt'e due porterebbe la voce a zero, che e' il difetto
           opposto e altrettanto falso. */
        if(advQ>_pen943+1.5)sc-=40; else if(advQ>_pen943)sc-=((typeof window!=='undefined'&&window&&window.__CPM_NO_FILO23)?18:28);/* [24/09 POC] con meno cross dalla fascia (7.980) i palloni in profondita' sul filo sono cresciuti: fuorigioco 3,4 contro 1,69 della Premier 2024-25 (StatMuse). Rosso __CPM_NO_FILO23 */
      }
      if(sc>bs){bs=sc;best=q;}}
    if(!best&&opt.conGk!==true){const gk=portiereDi(l);if(gk&&hyp(gk.x,gk.y,P.x,P.y)<=40&&!P.gk)best=gk;}
    return best;};
  const piuAvanzato=(l,escl)=>{let best=null,ba=-1;for(const q of g){if(!mio(q,l)||q.gk||q.i===escl||!attivo(q))continue;const a=advDi(q.x,l)+(q.eroe?2:0);if(a>ba){ba=a;best=q;}}return best;};
  const tipoPassaggio=(P,R)=>{const d=dirDi(P.team);const fw=(R.x-P.x)*d,dd=hyp(P.x,P.y,R.x,R.y);
    if(dd>30)return"lancio";if(fw<-4)return"appoggio";if(Math.abs(R.y-P.y)>24)return"cambio";if(fw>13&&advDi(R.x,P.team)>=68)return"filtrante";if(fw>6)return"verticale";return"corto";};
  const passa=(P,R,opt)=>{opt=opt||{};const l=P.team;const kind=opt.kind||tipoPassaggio(P,R);
    /* [7.923 - A12 v1: LA DIFESA DIFENDE. Collaudo PO 16/09: i difensori non toccano mai il pallone.]
       Il banco a 11 decisioni al minuto dice dove sta il buco, e non e il retropassaggio (quel rimedio e
       stato misurato e revocato): sono le TRE VOCI DIFENSIVE - spazzate 0,53 contro 17, intercetti 0,55
       contro 8,5, contrasti 2,52 contro 16,5. I difensori non toccano il pallone perche nel motore non
       esiste il gesto con cui un difensore entra in partita. Lintercetto aveva due cancelli in serie: una
       probabilita base di 0,04 sul passaggio corto, e poi la pretesa che luomo fosse gia entro 4,5 unita
       dal punto dintercetto quando la palla ci passa - ma nel frattempo tutti si sono mossi. Risultato:
       0,7 per cento dei passaggi contro il 10 per cento di una partita vera. Si allargano tutti e tre i
       numeri insieme, perche allargarne uno solo lascia laltro a fare da tappo. Rosso __CPM_NO923. */
    const _no923i=(typeof window!=='undefined'&&window.__CPM_NO923);
    const pIcpt=(_no923i?(kind==="lancio"?0.11:kind==="filtrante"?0.12:kind==="cambio"?0.07:0.04):(kind==="lancio"?0.22:kind==="filtrante"?0.24:kind==="cambio"?0.15:0.11))+(pressioneSu(P)<2?0.05:0)+corsiaLibera(P.x,P.y,R.x,R.y,l)*0.10;
    let icpt=null,icptA=0;const pIcpt2=(V2?Math.min(0.6,pIcpt*Math.exp(-K2.forzaPass*vantDi(l))):pIcpt)*(advDi(P.x,l)<50?(1+1.2*pressDi(altro(l))):Math.max(0.3,1-(pressDi(altro(l))<0?1.1:0.6)*pressDi(altro(l))));/* [7.999.5] chi pressa legge e intercetta nella meta' avversaria */
    if(!opt.sicuro&&rnd()<pIcpt2){const m=piuVicino((P.x+R.x)/2,(P.y+R.y)/2,altro(l),{noGk:true});if(m&&m.d<(_no923i?9:12)){icpt=m.p.i;icptA=0.45+rnd()*0.35;}}/* [7.923] il candidato si cerca piu largo: a 9 unita dal mezzo della linea di passaggio restava fuori mezzo reparto */
    /* [7.878] IL PALLONE PUO' USCIRE, e piu' spesso quanto piu' il bersaglio e' vicino alla linea: nel
       calcio vero la rimessa laterale e' l'interruzione piu' comune (~40 a partita), qui ne usciva 0,02
       perche' la probabilita' scattava solo oltre |y-50|>=34, dove il gioco non arriva quasi mai. */
    if(!opt.sicuro&&rnd()<Math.min(0.42,Math.max(0,(Math.abs(R.y-50)-14)/26)*((kind==="lancio"||kind==="cambio")?0.34:0.22))*(opt.circ228?_K228.fo:1)){S.poss.ultimoPassatore=P.i;S.conta.passaggi++;ev("passaggio",Object.assign({da:chi(P),a:chi(R),kind,from:{x:+P.x.toFixed(1),y:+P.y.toFixed(1)},to:{x:+R.x.toFixed(1),y:+R.y.toFixed(1)},fuori:true},opt.circ228?{circ228:1}:null));volo({tipo:"fuori",kind,x:clamp(R.x,2,98),y:R.y>=50?100:0,ricevente:null,v:20,arco:"pass",actor:nome(P),rcv:nome(R)});return;}
    /* [7.932 — IL FUORIGIOCO ESISTE. Direttiva REAL MATCH ENGINE: gli eventi sono CONSEGUENZE]
       La voce era a ZERO contro 1,70 vera, e non per una taratura: nel motore la parola «fuorigioco» non
       compariva affatto. Qui si guarda dove stanno davvero i ventidue NEL MOMENTO in cui parte il passaggio
       — che e' l'istante in cui la regola si applica — e si confronta il ricevente con il PENULTIMO
       avversario (il portiere conta come uno dei due). Vale solo oltre meta' campo e solo se il ricevente
       e' davanti al pallone: un passaggio all'indietro non e' mai fuorigioco. Rosso __CPM_NO932
       (il 931 non si riusa: e' il numero della corsa verso l'area, revocata poche righe piu' sotto). */
    if(!(typeof window!=='undefined'&&window&&window.__CPM_NO932)&&!opt.sicuro&&kind!=="appoggio"){
      const _aR=advDi(R.x,l),_aP=advDi(P.x,l);
      if(_aR>50&&_aR>_aP+1){
        const _av=[];for(const q of g){if(mio(q,l)||!attivo(q))continue;_av.push(advDi(q.x,l));}
        _av.sort((a,b)=>b-a);/* decrescente: [0] e' l'avversario piu' arretrato (di solito il portiere) */
        const _pen=_av.length>=2?_av[1]:null;/* il PENULTIMO: la linea che decide */
        if(_pen!=null&&_aR>_pen+0.6){
          S.conta.passaggi++;S.poss.ultimoPassatore=P.i;
          ev("passaggio",{da:chi(P),a:chi(R),kind,from:{x:+P.x.toFixed(1),y:+P.y.toFixed(1)},to:{x:+R.x.toFixed(1),y:+R.y.toFixed(1)},fuorigioco:true});
          ev("fuorigioco",{chi:chi(R),da:chi(P),x:+R.x.toFixed(1),y:+R.y.toFixed(1),lato:l});
          fermoSet("foul",altro(l),clamp(R.x,4,96),clamp(R.y,4,96),{daFuorigioco:true});/* punizione per chi difende, dal punto del fuorigioco */
          return;}}}
    const lead=Math.min(4,hyp(P.x,P.y,R.x,R.y)*0.12);const tx=clamp(R.x+dirDi(l)*lead*(kind==="appoggio"?0:1),2,98),ty=clamp(R.y,3,97);
    S.poss.ultimoPassatore=P.i;S.conta.passaggi++;
    ev("passaggio",Object.assign({da:chi(P),a:chi(R),kind,from:{x:+P.x.toFixed(1),y:+P.y.toFixed(1)},to:{x:+tx.toFixed(1),y:+ty.toFixed(1)}},opt.circ228?{circ228:1}:null));
    volo({tipo:"passaggio",kind,x:tx,y:ty,ricevente:R.i,v:(kind==="lancio"?48:kind==="cambio"?48:50)*_v912(),icpt,icptA,arco:"pass",actor:nome(P),rcv:nome(R)});};
  /* [7.999.26] IL BRAIN CERCA L'EROE COL CROSS QUANDO IL LIVE HA CHIESTO LA SUA SCENA. Misurato: 74 cross in 2 partite, 1 verso
     l'eroe (bonus +3/+4 contro uno scarto di 6), mai a scena chiesta. Stessa logica del +26 dei passaggi (7.879): a richiesta aperta
     l'eroe in posizione plausibile (avanzato, non troppo largo) diventa il bersaglio preferito. Nessun sorteggio in piu'. */
  const _puo26=()=>!S.scena&&(S.richieste.scenaEroe||(S.richieste.origini&&((S.min|0)-((S._ult26==null)?-99:S._ult26))>=(S.richieste.gap26||6)));
  const _bonusCross26=(q,l)=>(q.eroe&&!S.scena&&S.richieste.scenaEroe&&!cfg.brainLive&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_ORIG26)&&advDi(q.x,l)>=58&&Math.abs(q.y-50)<=32)?30:0;
  const cross=(P,R,opt)=>{opt=opt||{};const l=P.team;
    try{if(typeof window!=='undefined'&&window&&window.__CPM_CROSS26){const W=window.__CPM_CROSS26;W.tot++;if(P.eroe)W.daEroe++;if(R&&R.eroe){W.versoEroe++;if(S.richieste.scenaEroe)W.conRichiesta++;}if(opt.corner)W.angoli++;if(opt.corner&&R&&R.eroe)W.angoliEroe++;if(S.richieste.scenaEroe)W.aRichiesta=(W.aRichiesta|0)+1;const H=g.find(q=>q.eroe);if(H&&W.dove&&W.dove.length<40)W.dove.push([S.richieste.scenaEroe?1:0,H.team===l?1:0,Math.round(advDi(H.x,l)),Math.round(Math.abs(H.y-50))]);}}catch(_e){}/* [7.999.26 testimone, solo sonda] */
    /* [7.999.26 collaudo PO «tutto deve essere deciso dal brain, anche il render 3D degli highlights con l'eroe» · «poche azioni dalla
       fascia, da calci d'angolo, punizioni: se ne devono vedere di piu'»] IL CROSS PER L'EROE E' UN'OCCASIONE DEL BRAIN. Misurato su 6
       partite vere: 17 scene, 14 col pallone gia' ai piedi dell'eroe, zero da cross di un compagno, zero da punizione, 2 da angolo —
       perche' la scena si apriva solo con l'eroe in possesso. Ora, a richiesta di scena aperta, il cross (anche da angolo o punizione)
       destinato all'eroe si ferma sul piede del crossatore e diventa l'occasione, con la sua ORIGINE (chi crossa, da dove): il live
       apre la scena e il 3D fa partire il cross da li'. Nessun sorteggio in piu'. Rosso __CPM_NO_ORIG26. */
    if(R&&R.eroe&&_puo26()&&!opt.noScena&&!(_g345()&&!opt.corner&&!opt.punizione)/* [giro 345 PO-376] chiesta la fascia, il cross in gioco aperto verso l'eroe che si sta allargando non e' la sua scena: il pallone gli arriva e l'occasione nasce da li' (misurato: 85 richieste «fascia» su 237 chiuse da un cross verso l'eroe largo) */&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_ORIG26)){
      const _k26=opt.corner?"angolo":(opt.punizione?"punizione":"cross");S.conta.occEroe=(S.conta.occEroe|0)+1;S._ult26=S.min|0;
      const D=piuVicino(R.x,R.y,altro(l),{noGk:true});const K=g.find(q=>q.gk&&q.team===altro(l)&&attivo(q))||null;
      ev("occasione_eroe",{chi:chi(R),zona:zonaDi(advDi(R.x,l),R.y),press:+pressioneSu(R).toFixed(1),x:+R.x.toFixed(1),y:+R.y.toFixed(1),chiesto:S.richieste.scenaTipo||null,attese:S.richieste.scenaAttese|0,
        tipo:_k26==="angolo"?"angolo":"cross",origine:{kind:_k26,chi:chi(P),x:+P.x.toFixed(1),y:+P.y.toFixed(1)},finestra:!!S.richieste.scenaEroe,liberi:0,cast:{ricevente:chi(P),difensore:D?chi(D.p):null,portiere:chi(K),crossatore:chi(P)}});
      /* niente fermo: il cross parte come sarebbe partito. Misurato col fermo (tenuta del crossatore): tiri della squadra 8-11 -> 14-19 a partita, gol 2,25 -> 4,75 — il crossatore sul fondo, rimasto col pallone, al passo dopo tirava. */
      if(cfg.brainLive&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_FERMO138)){S.scena=true;S._scenaAuto138=S.min|0;S.richieste.verso=null;S.arco=null;}/* [7.999.138] modo brain: il motore si ferma subito (nessun passo dopo, quindi il crossatore non tira) e il cross lo gioca solo la scena; la ripresa ricolloca il pallone */}
    S.poss.ultimoPassatore=P.i;S.conta.passaggi++;
    let tx=clamp(xDa(88+rnd()*6,l),2,98),ty=clamp(50+(rnd()-0.5)*16,3,97);
    /* [24/09 POC — BRAIN] IL CROSS CERCA UN UOMO. Mirava a un punto a caso dell'area (88-94, y 42-58) qualunque fosse la
       posizione del compagno: al banco pochissimi cross trovavano qualcuno (6 colpi di testa in 10 partite su ~470 cross).
       Ora il punto e' dove il ricevente sta andando (davanti a lui, dentro l'area), con lo stesso scarto di prima; nessun
       sorteggio in piu'. Rosso __CPM_NO_CROSS23. */
    if(R&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_CROSS23)){const ra=clamp(advDi(R.x,l)+3,86,94);tx=clamp(xDa(ra,l),2,98);ty=clamp(R.y+(ty-50)*0.35,38,62);}
    ev("cross",{da:chi(P),a:chi(R),from:{x:+P.x.toFixed(1),y:+P.y.toFixed(1)},to:{x:+tx.toFixed(1),y:+ty.toFixed(1)},corner:!!opt.corner});
    volo({tipo:"cross",kind:"cross",x:tx,y:ty,ricevente:R?R.i:null,v:48*_v912(),arco:"cross",actor:nome(P),rcv:R?nome(R):null});};
  /* [v2] xG del tiro: logistica su angolo della porta e distanza in metri (campo 105 x 68). Coefficienti TARATI sulle bande
     (gol per tiro 11,1 % su 4.337 partite vere), non presi da una fonte. Rigore 0,76 e punizione 0,06: ipotesi dichiarate. */
  const xgV2=(P,intent,press)=>{const l=P.team;if(intent==='penalty')return 0.76;
    const adv=advDi(P.x,l);const mx=Math.max(0.5,(100-adv)*1.05),my=Math.abs(P.y-50)*0.68;const dist=Math.hypot(mx,my);
    const ang=Math.max(0.02,Math.atan2(7.32*mx,mx*mx+my*my-3.66*3.66<0?0.01:mx*mx+my*my-3.66*3.66));
    let x=1/(1+Math.exp(-(K2.xg0+K2.xgAng*ang-K2.xgDist*dist)));
    if(intent==='freekick')x=Math.min(x,0.06);if(intent==='header')x*=K2.testa;
    x*=(press<2?0.75:press<4?0.9:1);x*=Math.exp(K2.forzaXg*vantDi(l));return clamp(x,0.005,0.9);};
  const esitoTiroV2=(P,intent,ctx)=>{const pr=(ctx&&ctx.pressRaw!=null)?ctx.pressRaw:4;let xg=xgV2(P,intent,pr);
    /* [7.999.129 PO-202, decisione PO 04/10 «entrambe le leve, a meta'»] Nella partita VISSUTA (cfg.fin202) i tiri degli avversari sono
       un po' piu' pericolosi e quelli dei compagni dell'eroe un po' meno (i tiri dell'eroe passano dalle sue scene, non da qui). MISURATO
       prima (S12, stessa forza 95-95): nella vissuta gli avversari tirano 7,4 volte e segnano 0,6-0,8 gol a partita, nella simulata 13,4
       tiri e 1,2-1,3 gol. La simulazione rapida non lo usa. Rosso __CPM_NO_FIN202 (in src/15). */
    if(cfg.fin202&&intent!=='penalty')xg=clamp(xg*(P.team===HOME?(+cfg.fin202.home||1):(+cfg.fin202.away||1)),0.01,0.95);
    if(intent!=='penalty'&&P.team===AWAY&&S.richieste.s259)xg=clamp(xg*(1+K259.xg*_esp259(AWAY)),0.005,0.9);/* [PO-259] lo spazio alle spalle della linea alzata dalla scheda */
    /* [7.999.137 PO-202, decisione PO 05/10 «talento nel brain»] Il motore non guardava chi tirava: l'xG dipende dal punto, dalla
       pressione e dalla forza della squadra, e un eroe da 93 tirava come un compagno qualunque (misurato: 0,36 gol a partita contro
       l'obiettivo PO 0,6-0,9). Un solo parametro, qui, uguale in vissuta e simulata: i tiri dell'eroe valgono 1+K·(OVR-60)/40 volte
       (nessun effetto sotto 60). Rigore e punizione diretta restano il loro xG. Rosso __CPM_NO_TAL202; __CPM_TAL202_K solo per tarare. */
    if(P.eroe&&intent!=='penalty'&&intent!=='freekick'&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_TAL202)){
      const _k=(typeof window!=='undefined'&&window&&window.__CPM_TAL202_K!=null)?+window.__CPM_TAL202_K:TAL202_K;const _o=+((cfg.eroe&&cfg.eroe.ovr)||70);
      xg=clamp(xg*(1+_k*Math.max(0,_o-60)/40),0.005,0.9);}
    /* [giro 347 PO-599, PO 21/11 «Tarare i gol del motore». Rosso __CPM_NO_G347 = taratura di oggi] SOLO LA SIMULAZIONE RAPIDA
       (cfg.gol347, passato da simulaPartitaMotore). [giro 844 PO-644] Dal giro 844 anche la partita VISSUTA (src/15, rosso __CPM_NO_G844). MISURATO prima (17.136 partite, 14 leghe, percorso
       Simula): 2,33 gol a partita contro 3,22 della Bundesliga 2023/24; bersaglio PO 2,6-2,9. Un solo fattore, uguale per le due squadre,
       su ogni tiro su azione (rigore e punizione diretta restano il loro xG): il rapporto fra le pericolosita' delle due squadre non cambia,
       e nessun sorteggio in piu' (stessa sequenza di numeri a parita' di esiti). Gestione del vantaggio e debito dell'eroe restano a valle.
       Tabelle prima/dopo in docs/sviluppo/RAPPORTO-giro347.md. __CPM_GOL347_K solo per tarare. */
    if(cfg.gol347&&intent!=='penalty'&&intent!=='freekick'&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_G347)){
      const _k347=(typeof window!=='undefined'&&window&&window.__CPM_GOL347_K!=null)?+window.__CPM_GOL347_K:(typeof cfg.gol347==='number'?cfg.gol347:GOL347_K);xg=clamp(xg*_k347,0.005,0.9);}
    if(ctx&&ctx.res221&&ctx.res221!==1)xg=clamp(xg*ctx.res221,0.005,0.9);/* [7.999.156 PO-221] resa del tiro nelle SCENE dell'eroe (solo giocaScena, non la simulazione rapida) */
    /* [7.999.19 collaudo PO «risultato assurdo»: 10-0 al 86'] MISURATO (200 partite, squadra dell'eroe 95 contro 50): media 2,7 gol ma
       CODA di goleade — 7 o piu' gol nel 5% delle partite, scarto di 5+ nel 12,5%. Nel calcio chi vince largo gestisce: con 3 gol di
       vantaggio la pericolosita' dei tiri scende al 60%, con 5+ al 40%. Rosso __CPM_NO_GEST19. */
    if(!(typeof window!=='undefined'&&window&&window.__CPM_NO_GEST19)){const _o19=P.team===HOME?AWAY:HOME,_vn19=(S.conta.gol[P.team===HOME?'home':'away']|0)-(S.conta.gol[_o19===HOME?'home':'away']|0);/* [7.999.98 PO-179, decisione PO 01/10 «stesse soglie»] Collaudo Codex (700 partite) riprodotto su 600 per braccio: con
       l'eroe nella squadra DEBOLE lo scarto di 5+ arrivava al 15,5% (fuori casa) e il 7+ al 2,0%, contro 3,2-5,8% e 0,2-0,7%
       con l'eroe nella forte — la squadra forte senza eroe segna 2,6-2,9 gol, quella con l'eroe 2,2-2,4. La gestione del
       vantaggio diventa a tre gradini (3 gol 0,45 · 4 gol 0,30 · 5+ 0,20): caso peggiore 7,0% e 0,2%, la squadra forte
       dell'eroe segna ancora 2,1-2,3. __CPM_NO_G98 = vecchi gradini (0,6 / 0,4); __CPM_G19=[k3,k4,k5] solo per tarare. */
    const _K19=(typeof window!=='undefined'&&window&&window.__CPM_G19)||((typeof window!=='undefined'&&window&&window.__CPM_NO_G98)?[0.6,0.6,0.4]:[0.45,0.3,0.2]);if(_vn19>=5)xg*=_K19[2];else if(_vn19>=4)xg*=_K19[1];else if(_vn19>=3)xg*=_K19[0];}
    /* [7.999.36 — LE OCCASIONI DELL'EROE FANNO PARTE DELLA SQUADRA. Collaudo PO «risultato esagerato»: Europeo, Spagna-Francia 7-1.
       Rosso __CPM_NO_PUNT36.] MISURATO: al banco il motore segna quanto il suo xG (1,55 gol su 1,54 a partita, 90 contro 85); nella partita
       VISSUTA le scene dell'eroe (una grande occasione ciascuna) si SOMMAVANO alla produzione normale: 4 partite con l'eroe a 93,
       1,5 gol a partita dal motore + 1,25 dalle scene. Nella simulazione rapida le occasioni dell'eroe stanno invece dentro la produzione
       (1,73 in tutto). Qui ogni scena dell'eroe apre un DEBITO pari ai gol attesi della sua giocata, e i tiri successivi della squadra
       dell'eroe lo ripagano con il loro xG: in media la squadra segna quanto segnerebbe, e una parte di quei gol li fa l'eroe. */
    if(P.team===HOME&&S.debito36>0&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_PUNT36)){const a=Math.min(S.debito36,xg);S.debito36=Math.round((S.debito36-a)*1000)/1000;xg=Math.max(0,xg-a);S.conta.assorbito36=Math.round(((S.conta.assorbito36||0)+a)*1000)/1000;}
    S._xgV2=xg;
    if(rnd()<xg)return "goal";
    const pOn=clamp(K2.pOn0+xg*K2.pOnXg,0.12,0.8);if(rnd()<pOn)return "saved";
    const r=rnd();return r<0.06?"post":r<0.40?"blocked":"wide";};
  const esitoTiro=(P,intent,ctx)=>{if(V2)return esitoTiroV2(P,intent,ctx);const golReq=S.richieste.gol&&S.richieste.gol.lato===P.team?S.richieste.gol:null;
    let out=null;
    if(decidi){try{out=decidi(intent,Object.assign({attrs:attrsDi(P),seed:seme32(),x:advDi(P.x,P.team)},ctx||{})).outcome;}catch(_e){out=null;}}
    /* [7.929 — IL LEGNO E' UN TASSO SUI TIRI, e i tiri ora sono giusti] Il sorteggio base dava «post» all'8 %
       dei tiri. Nel calcio vero i legni sono 0,30 su 12,8 tiri, cioe' il 2,3 %. Il difetto c'era da sempre,
       ma con 7,9 tiri a partita restava mascherato (0,43 legni, 1,44x); portati i tiri a 12,6 con la 7.928
       e' venuto fuori intero: 0,97 contro 0,30, TRE VOLTE E MEZZO il vero. La soglia scende da 0,78 a
       0,7225 (2,25 % dei tiri); la quota tolta va a «wide», che e' dove finisce davvero un tiro sbagliato. */
    if(!out){const r=rnd();const _sPost=(typeof window!=='undefined'&&window&&window.__CPM_NO929B)?0.78:0.7225;
      out=r<0.28?"goal":r<0.58?"saved":r<0.70?"blocked":r<_sPost?"post":"wide";}
    if(out==="wall_blocked")out="blocked";
    /* [7.925 - LA MIRA DIPENDE DA DOVE SI TIRA. Direttiva REAL MATCH ENGINE §9.] MISURATO: 5,57 tiri in
       porta su 8,18, cioe il 68 per cento, contro il 34 per cento di una partita vera — il motore tira il
       doppio piu preciso di un professionista, e da fuori area come da dentro. Da qui anche i rinvii dal
       fondo a 1,35 contro 7: se non si tira mai fuori, il pallone non esce mai sul fondo, il portiere non
       rilancia e la difesa non tocca palla. Ora lo specchio si guadagna: dall area piccola si centra il 62
       per cento delle volte, dall area il 45, dal limite il 30, da fuori il 18 — e sotto pressione si
       sbaglia di piu. Non e un dado nuovo: e il dado di prima corretto dal CONTESTO, che e quello che la
       direttiva chiede. Rosso __CPM_NO925. */
    if(!(typeof window!=='undefined'&&window.__CPM_NO925)&&(out==='goal'||out==='saved')){
      const _advT=advDi(P.x,P.team);const _zT=zonaDi(_advT,P.y);const _prT=(ctx&&ctx.pressure)||2;
      let _pOn=(_zT==='areaPiccola')?0.70:(_zT==='area')?0.56:(_zT==='limite')?0.40:0.31;/* [7.925 taratura] la prima prova (0,62/0,45/0,30/0,18) portava i tiri fuori a 3,25 ma faceva crollare le PARATE da 3,93 a 0,73 contro 3,2 vere: il 34 per cento vero e la MEDIA su tutte le zone, e questo motore tira quasi solo da fuori, quindi il valore di fuori deve stare vicino a quella media. */
      _pOn*=(_prT===1?0.80:_prT===2?0.92:1);
      /* [7.987 — BRAIN «partita vera», risposta PO al questionario: «tiri e precisione»] La taratura 7.925 e' nata quando il motore
         tirava «quasi solo da fuori»; oggi il 66-70 % dei tiri parte dall'area e al banco il 23 % va in porta (8,6 fuori a squadra)
         contro il 35 % della Premier League 2024-25 (StatMuse: 4,55 in porta su 12,96). La mira sale x1,2 (tetto 0,88; x1,35 dava 5,58 in porta, troppi). Rosso __CPM_NO_MIRA24. */
      if(!(typeof window!=='undefined'&&window.__CPM_NO_MIRA24))_pOn=Math.min(0.88,_pOn*1.2);
      if(rnd()>_pOn)out=(rnd()<0.72)?'wide':'blocked';
    }
    if(golReq){if(golReq.t>=3||rnd()<0.62){out="goal";}else if(out==="saved"||out==="wide"||out==="goal"){out=rnd()<0.5?"post":"blocked";}}
    else if(out==="goal"){out="saved";S.conta.golNegati++;}
    return out;};
  const tira=(P,opt)=>{opt=opt||{};const l=P.team;const press=pressioneSu(P);const intent=opt.intent||"shot";
    const out=(opt.res158!=null)?esitoTiro(P,intent,{pressure:press<2?3:press<4?2:1,gkOut:false,pressRaw:(opt.press158!=null?opt.press158:press),res221:opt.res158}):esitoTiro(P,intent,{pressure:press<2?3:press<4?2:1,gkOut:false,pressRaw:press});/* [giro 158] res158/press158 li passa solo l'occasione dell'eroe nella simulazione rapida (eseguiOccV2): senza, la chiamata e' quella di prima */
    const gx=l===HOME?100.6:-0.6;let ty=50+(rnd()-0.5)*8,tx=gx;
    const adv=advDi(P.x,l);const zona=zonaDi(adv,P.y);
    if(out==="wide"){ty=rnd()<0.5?(GOAL_Y0-2-rnd()*6):(GOAL_Y1+2+rnd()*6);}
    else if(out==="post"){ty=rnd()<0.5?GOAL_Y0+0.4:GOAL_Y1-0.4;}
    else if(out==="blocked"){const m=piuVicino(P.x+dirDi(l)*3,P.y,altro(l),{noGk:true});if(m&&m.d<7){tx=m.p.x;ty=m.p.y;}else{tx=clamp(P.x+dirDi(l)*6,2,98);}}
    S.conta.tiri++;
    if(V2){S._ultTiroV2=S._ultTiroV2||{};S._ultTiroV2[l]=S.min;}ev("tiro",{chi:chi(P),zona,intent,xg:V2?+(S._xgV2||0).toFixed(3):undefined,from:{x:+P.x.toFixed(1),y:+P.y.toFixed(1)},to:{x:+tx.toFixed(1),y:+ty.toFixed(1)},esito:out,press:+press.toFixed(1)});S._ultTiro191={min:S.min|0,tick:S.tick|0,lato:l,eroe:!!P.eroe,intent,esito:out,nome:nome(P),to:{x:+tx.toFixed(1),y:+ty.toFixed(1)},from:{x:+P.x.toFixed(1),y:+P.y.toFixed(1)}};/* [giro 932] anche da dove: la punizione dell'eroe gia' calciata si rifa' dal suo punto *//* [giro 204] anche chi ha calciato e dove: la scena di sola visione rifa' QUEL calcio *//* [giro 191] l'ultimo tiro, letto dal live (piazzatoStato191) */
    volo({tipo:"tiro",kind:intent,x:tx,y:ty,ricevente:null,v:44*_v912(),esito:out,tiratore:P.i,arco:"shot",actor:nome(P)});};
  const conduci=(P,opt)=>{opt=opt||{};const d=dirDi(P.team);const _sp900=!!opt.spinta;const passo=(5+rnd()*3)+(_sp900?3:0);/* tetto 11u: il passo umano resta sotto i 12u del guardiano */const adv=advDi(P.x,P.team);/* [7.900 A4] spinta: al limite con la strada libera il portatore PUNTA LA PORTA (passo +4u, rientro deciso verso il centro) */
    /* [7.876] chi conduce sulla fascia non rientra per abitudine: punta il fondo e rientra solo in area */
    let ty=P.y+(50-P.y)*0.06+(rnd()-0.5)*2;if(_sp900)ty=P.y+(50-P.y)*0.5;else if(adv>=86&&Math.abs(P.y-50)>18)ty=P.y+(50-P.y)*0.35;
    else if(adv>=60&&Math.abs(P.y-50)>=20)ty=P.y+(P.y-50)*0.05+(rnd()-0.5)*2;
    let nx=clamp(P.x+d*passo,3,97),ny=clamp(ty,4,96);
    /* [7.891 v2] IL PASSO DELLA CONDUZIONE E' UMANO ANCHE QUANDO RIENTRA: il rientro in area del 7.876 sommava
       al passo in avanti (5-8u) fino a 16u di taglio verso il centro — misurato 13,0u in un tick (test «passi
       umani», seme 11, t43, i18: da 11,3/20,2 a 3,6/30,6). Il vettore intero resta entro il passo. */
    {const _ddx=nx-P.x,_ddy=ny-P.y,_dl=Math.hypot(_ddx,_ddy);if(_dl>passo){nx=clamp(P.x+_ddx/_dl*passo,3,97);ny=clamp(P.y+_ddy/_dl*passo,4,96);}}
    ev("conduzione",{chi:chi(P),from:{x:+P.x.toFixed(1),y:+P.y.toFixed(1)},to:{x:+nx.toFixed(1),y:+ny.toFixed(1)}});
    /* [7.898 A2 v3] il passo del minuto si compie in frazioni: qui la prima (passo·dt), il resto nei sotto-tick (avanzaCond). Con dt=1 il portatore arriva subito, come prima. */
    {const _dt=S.dt||1;const _cx=nx-P.x,_cy=ny-P.y,_cl=Math.hypot(_cx,_cy);const _st=Math.min(_cl,passo*_dt);if(_cl>1e-9){P.x=P.x+_cx/_cl*_st;P.y=P.y+_cy/_cl*_st;}S.cond=(_st<_cl-1e-6)?{tx:nx,ty:ny,v:passo}:null;}
    S.palla.x=clamp(P.x+d*0.5,0,100);S.palla.y=P.y;S.conta.conduzioni++;};
  const perdi=(P,come)=>{const l=P.team;const m=piuVicino(P.x,P.y,altro(l),{noGk:true});
    if(!m||m.d>4.5){ev("palla_persa",{chi:chi(P),x:+P.x.toFixed(1),y:+P.y.toFixed(1)});
      const T=(S.richieste.turno&&S.richieste.turno!==l)?piuVicino(P.x,P.y,altro(l),{noGk:true}):null;
      if(T&&T.d<=9){libero(clamp(P.x+(T.p.x-P.x)*0.7,2,98),clamp(P.y+(T.p.y-P.y)*0.7,3,97));return;}
      libero(clamp(P.x+dirDi(l)*(2+rnd()*4),2,98),clamp(P.y+(rnd()-0.5)*6,3,97));return;}
    const W=m.p;S.conta.contrasti++;
    /* [7.875] il contrasto vicino alla linea manda spesso il pallone fuori: la rimessa laterale e' l'interruzione piu' comune del calcio vero (~40 a partita), qui ne mancava quasi del tutto */
    if(Math.abs(P.y-50)>=30&&rnd()<(Math.abs(P.y-50)>=40?0.55:0.30)){ev("contrasto",{chi:chi(W),su:chi(P),x:+P.x.toFixed(1),y:+P.y.toFixed(1),fuori:true});fuoriCampo(P.x,P.y,rnd()<0.5?l:altro(l),"throw");return;}
    ev("contrasto",{chi:chi(W),su:chi(P),x:+P.x.toFixed(1),y:+P.y.toFixed(1)});
    W.x=clamp(P.x+dirDi(W.team)*0.8,2,98);W.y=P.y;tenuta(W,null);
    /* [PO-259] il prezzo della squadra alzata dalla scheda: chi ci ruba palla cerca subito il compagno piu' avanzato, alle spalle della linea */
    if(W.team===AWAY&&S.richieste.s259){const _e=_esp259(AWAY);if(_e>0&&advDi(W.x,AWAY)<70&&rnd()<K259.contro*_e){let R=null,bx=-1;
      for(const q of g){if(!q||q.gk||q.team!==AWAY||q===W||!attivo(q))continue;const a=advDi(q.x,AWAY);if(a>bx){bx=a;R=q;}}
      if(R&&bx>advDi(W.x,AWAY)+12){S.conta.contro259=(S.conta.contro259|0)+1;passa(W,R,{kind:"lancio"});}}}};
  /* [7.913.0 — A10] L'ARBITRO TIRA FUORI I CARTELLINI, E NON SOLO PER L'EROE. I gialli esistevano gia', ma
     vivevano nel live e SOLO per il protagonista (heroYellowsRef): gli altri ventuno potevano falciare per
     novanta minuti senza che l'arbitro battesse ciglio, e il tabellino del PO segnava «ammonizioni 0» dopo
     quindici falli subiti. Qui il cartellino nasce dove nasce il fallo, per chiunque lo commetta. Tarature dal
     calcio vero: 2,4 ammonizioni per squadra su ~13 falli, cioe' un giallo ogni 5-6 falli; il fallo che ferma
     un'azione promettente (avversario gia' avanzato) pesa di piu'; alla SECONDA ammonizione e' rosso, e i rossi
     veri sono 0,11 a squadra. Chi e' gia' espulso non puo' prendere altri cartellini. Rosso __CPM_NO913. */
  const _cart913=(W,P,adv)=>{try{
    if(typeof window!=='undefined'&&window&&window.__CPM_NO913)return;
    if(!W||W.gk)return;/* il portiere prende cartellini troppo di rado perche' valga la pena */
    S.cartellini=S.cartellini||{};const _k=W.i;let _st=S.cartellini[_k]||(S.cartellini[_k]={g:0,r:false});
    if(_st.r)return;
    /* La prima misura dava gialli 1,45 (vero 2,4) e rossi 0,38 (vero 0,11): troppi pochi cartellini e troppe
       espulsioni, perche' i falli si concentrano sugli stessi difensori e il secondo giallo arrivava subito.
       Nel calcio vero un ammonito gioca piu' attento e l'arbitro e' piu' tollerante. Il fattore e' stato TARATO in
       due passate: a 0,22 i gialli tornavano giusti (2,08 su 2,4) ma i rossi restavano al doppio del vero
       (0,25 su 0,11); a 0,09 rientrano entrambi. Il secondo giallo costa undici volte il primo. */
    const _p=(0.16+(adv>=60?0.05:0)+(adv>=78?0.05:0))*(_st.g>=1?0.09:1)*(V2?K2.gialli:1);/* NON si normalizza: si sorteggia una volta per FALLO, e i falli sono gia' normalizzati */
    /* [giro 115 G184-22] nel primo provino nessuna espulsione nei primi cfg.calmaRossi minuti (il collaudo l'ha vista come PRIMO
       evento della vita del giocatore, al 2'). I sorteggi restano gli stessi in numero e ordine: il rosso diretto esce come prima
       (return, senza il secondo rnd), solo senza cartellino; il secondo giallo resta un giallo. Rosso __CPM_NO_G115_22. */
    const _calma115=(cfg.calmaRossi|0)>0&&(S.min|0)<(cfg.calmaRossi|0);
    if(V2&&rnd()<K2.rossoDiretto){if(_calma115)return;_st.r=true;ev("espulsione",{chi:chi(W),su:chi(P),per:"rosso diretto",lato:W.team});return;}
    if(rnd()>=_p)return;
    /* [giro 310 · decisione PO 21/11, rosso __CPM_NO_G310E] L'EROE NON E' IL PARAFULMINE DELL'ARBITRO. Misurato al giro 309: l'eroe prendeva
       0,275 gialli a partita contro ~0,15 di un giocatore medio (2,07 a squadra su ~14), perche' il motore lo cerca e lo mette spesso nel
       duello. Ora il suo PRIMO giallo resta suo con probabilita' 0,413 (tarata: 0,15/0,275 = 0,545 dopo i passaggi che non trovano un compagno libero, misurati al 22%); altrimenti il cartellino va al compagno di
       movimento piu' vicino ancora senza ammonizioni (il fallo l'ha fatto il reparto). Il totale della squadra non cambia, e nessun
       sorteggio in piu': la scelta viene da un hash di seme e passo, non da rnd(). */
    if(W.eroe&&_st.g===0&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_G310E)){
      const _h310=(((cfg.seed>>>0)^Math.imul(((S.tick|0)+1)>>>0,2654435761))>>>0)%1000;
      if(_h310>=413){const T=piuVicino(W.x,W.y,W.team,{noGk:true,escl:W.i});
        if(T&&T.p){const _s2=S.cartellini[T.p.i]||(S.cartellini[T.p.i]={g:0,r:false});if(_s2.g===0&&!_s2.r){W=T.p;_st=_s2;}}}}
    _st.g++;
    if(_st.g>=2&&_calma115){_st.g=1;ev("ammonizione",{chi:chi(W),su:chi(P),lato:W.team});}
    else if(_st.g>=2){_st.r=true;ev("espulsione",{chi:chi(W),su:chi(P),per:"seconda ammonizione",lato:W.team});}
    else ev("ammonizione",{chi:chi(W),su:chi(P),lato:W.team});
  }catch(_e){}};
  /* [7.999.121 PO-190 «goleade» — decisione PO 03/10 «ridurre i gol dell'eroe»] MISURATO dal salvataggio S12 (testimone __CPM_SP3 col
     tipo di piazzato + tabellino del motore, 12 partite vissute): OGNI fallo subito in area diventava rigore, e la squadra dell'eroe
     ne riceveva 1,08 a partita (13 in 12); l'eroe li batte quasi tutti (0,67-0,92 scene di rigore a partita, p 0,89). Premier League
     2023/24: 0,29 rigori a partita IN TOTALE, 89,6% trasformati (The Analyst). In area il difensore rischia meno e l'arbitro fischia
     meno: solo un contatto su quattro e' rigore, gli altri sono un intervento pulito (il pallone passa al difensore). La conversione
     resta quella vera. Rosso __CPM_NO_RIG190; __CPM_RIG190_K solo in collaudo (cpmtest) per misurare la taratura. */
  const _kRig190=()=>{if(typeof window==='undefined'||!window)return 0.25;if(window.__CPM_NO_RIG190)return 1;
    if(window.__CPM_RIG190_K!=null&&(new URLSearchParams(window.location.search||'')).get('cpmtest')==='1')return +window.__CPM_RIG190_K;return 0.25;};
  const fallo=(P)=>{const l=P.team;const m=piuVicino(P.x,P.y,altro(l),{noGk:true});const adv=advDi(P.x,l);
    const rig=adv>=84&&Math.abs(P.y-50)<=20;
    if(rig){const _k=_kRig190();if(_k<1&&rnd()>=_k){S.conta.rigNo190=(S.conta.rigNo190|0)+1;perdi(P,"contrasto");return;}}
    S.conta.falli++;
    _cart913(m?m.p:null,P,adv);
    if(rig)fermoSet("pen",l,xDa(89,l),50,{chi:chi(m?m.p:null),su:chi(P)});
    else fermoSet("foul",l,P.x,P.y,{chi:chi(m?m.p:null),su:chi(P),adv:+adv.toFixed(0)});};
  const fuoriCampo=(x,y,lPer,kind)=>{S.conta.fuori++;
    if(kind==="corner"){S.conta.corner++;fermoSet("corner",lPer,xDa(99,lPer),y>=50?98:2);}
    else if(kind==="goal_kick")fermoSet("goal_kick",lPer,xDa(6,lPer),50);
    else fermoSet("throw",lPer,clamp(x,6,94),y>=50?99:1);};

  /* ---------- il tick ---------- */
  /* [7.936 — IL MOTORE NON DEVE DIPENDERE DA QUANTO SPESSO LO SI CHIAMA]
     MISURATO: portando il banco da 11 a 22 decisioni al minuto, tiri 12,1 → 27,5 e falli 14,3 → 28,8 —
     esattamente il doppio. Non e' un caso: fallo e tiro si sorteggiano UNA VOLTA PER DECISIONE, quindi il
     loro numero a partita dipende da quante volte il chiamante interroga il motore, non da cosa succede in
     campo. E' lo stesso difetto che stanotte ho trovato nel banco (`tabellino-vero` misurava a 1 decisione
     al minuto una partita che se ne gioca 11) e che ho gia' dovuto rattoppare a mano nella 7.929, quando
     M1a aveva cambiato la frequenza delle decisioni di tenuta e i falli erano saliti a 19,1.
     Un fallo non e' «il 15 per cento per decisione»: e' un tot al minuto. Qui si normalizza: le probabilita'
     per decisione si moltiplicano per il tempo che quella decisione rappresenta, preso a 11 battiti al
     minuto (la cadenza della produzione di oggi). A 11 battiti il fattore vale 1 e NIENTE cambia — la
     7.933.1 in produzione resta numero per numero; a 22 ogni decisione pesa meta'. Rosso __CPM_NO936. */
  const _cad936=()=>{if(typeof window!=='undefined'&&window&&window.__CPM_NO936)return 1;
    /* Il fattore non sale MAI sopra 1: normalizza chi chiama piu' spesso di 11 volte al minuto, non
       amplifica chi chiama di meno. Cosi' i due regimi gia' spediti — il banco di test/logic a una
       decisione al minuto e la produzione a undici — restano identici al numero, e un metro spedito non
       si tocca per far passare una modifica. Che il motore non sia invariante anche SOTTO gli 11 battiti
       resta vero ed e' dichiarato: non serve a nessuno oggi, perche' la produzione sta a 11. */
    const _dt=S.dt||1;return Math.min(1,clamp(_dt*11,0.25,4));};
  const ramo=(k)=>{S.conta.rami[k]=(S.conta.rami[k]|0)+1;};
  const _no228=()=>!V2||!!(typeof window!=='undefined'&&window&&window.__CPM_NO_PASS228);/* solo il motore v2 (produzione e simulazione rapida): il v1 dei test di meccanica resta com'era */
  /* [7.999.161 PO-228 ritaratura, decisione PO 12/10: passaggi verso il reale (850-900 a partita, Premier League 2024/25: 893),
     cross verso ~25; gol, tiri, xG, possesso e voti fermi] Le manopole, tarate al banco (tests/visual/statistiche-228.mjs):
     advC = fin dove si gioca di prima dopo una ricezione (67: oltre, le occasioni dell'eroe nascevano prima della trequarti e i
     suoi gol scendevano; a 70 passaggi 868 ma occasioni dell'eroe 3,8 contro 4,1) · adv = fin dove si appoggia invece di condurre,
     e fin dove sta il compagno che riceve il giro palla (l'eroe puo' riceverlo ovunque) · press = distanza minima dell'avversario
     piu' vicino per giocare di prima · fw/cfw = quanto il giro palla cerca anche la profondita' (a 0 il pallone resta dietro e
     tiri/xG calano del 10 %, a 0,3 i gol salgono del 12 %) · cross = quota di cross sulla fascia (era 0,40; il resto torna
     dietro di almeno «arretra» unita') · fo = il giro palla esce meno spesso in rimessa (a 1: rimesse 28,8 -> 47) · fd = fallo,
     contrasto e pressing sul primo tocco in proporzione (a 1 i falli salivano da 21,5 a 27, a 0 scendevano a 16) · hb = il
     compagno cerca l'eroe (bonus come in scegliRicevente) · eroeAdv = l'eroe gioca di prima solo sotto questo avanzamento ·
     vw = peso del giro palla nel voto (0,17 tiene la media dei 22 voti: 6,63 -> 6,62). */
  const _K228={advC:70,adv:70,press:2,fw:0.1,cfw:0.5,cross:0.20,arretra:4,fo:0.5,fd:0.55,hb:2,eroeAdv:60,vw:0.17};
  /* [giro 32 PO-228, decisione PO 15/10 «Ritara i passaggi a ~814»] LA PARTITA VISSUTA GIRA PALLA COME LA RAPIDA, I TIRI RESTANO.
     MISURATO (collaudo mirato 169, 20 partite vere): 739 passaggi contro gli 814 del banco. La causa e' il tempo: nel modo vissuto
     (brainLive) il motore si ferma sulle scene dell'eroe — al banco 153 battiti su 2.068 (7,4 %), dal vivo 84-203 — e passaggi e
     tiri scendono insieme (banco: 800 -> 751 passaggi, 23,3 -> 21,4 tiri). A tempo dato ogni passaggio in piu' toglie tempo
     all'attacco (al banco ~40 passaggi per tiro perso con fw, adv o advC): servono due manopole, solo nel modo vissuto —
     adv (il portatore libero appoggia invece di condurre fino ad avanzamento 76, e il compagno puo' riceverlo fino a li') e la
     propensione al tiro dell'ultimo terzo (pAtt x1,2) che restituisce i tiri spostati. advC (il passaggio di prima) e' stato
     scartato: a 71 tiri -8 % e xG -7 %. La simulazione rapida resta quella tarata dal giro 16 (bit per bit: guardiano passaggi-228).
     Rosso __CPM_NO_PASSVIVO228 = motore della 7.999.170. */
  const _K228V=Object.assign({},_K228,{adv:76}),_PATT228V=0.06/0.05;/* [giro 35] ritarata sulla misura dopo la restrizione della ripresa del giro 27: dal vivo 779,7 passaggi su 40 partite, al bersaglio ~814 manca il +4,4 %. Banco (N=1500): adv 76 + pAtt 0,06 (contro 0,05) = passaggi +4,4 %, tiri +0,2 %, xG +1,4 %, gol +0,1 %. Scartate: la variante +9 % del giro 32 (advC 72 · adv 80 · pAtt 0,08: dal vivo ~850, fuori tolleranza) e advC 71-72 (tiri -2,3 % a +7,4 %) */
  const _vivo228=()=>!!cfg.brainLive&&!_no228()&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_PASSVIVO228);
  const _KV228=()=>_vivo228()?_K228V:_K228;
  function decidiTenuta(){
    const P=g[S.poss.padrone];if(!P){libero(S.palla.x,S.palla.y);return;}
    const l=P.team,d=dirDi(l);S.poss.t++;S.conta.tenuta++;S.quota[l]++;
    const press=pressioneSu(P),adv=advDi(P.x,l),zona=zonaDi(adv,P.y);
    /* [7.999.152 PO-022 Passo 6, strato 7 — decisione PO 08/10: al massimo UNA scena difensiva a partita, in aggiunta] LA DIFESA DELL'EROE
       NASCE DAL MOTORE. Misurato: 0 scene difensive su 38 azioni dell'eroe in 4 partite vere, mentre il portatore avversario arriva entro
       4 u dall'eroe 5,2 volte a partita (pressing alto, quasi sempre nella meta' campo avversaria). La prima di queste, dal 5' in poi,
       diventa l'occasione dell'eroe di tipo «difesa»: cast dichiarato (il portatore e' l'avversario da fermare), il motore si ferma come
       per le altre scene. Nessun rnd(): una lettura della posizione. Solo nel modo brain (partita vissuta). Rosso __CPM_NO_P6D. */
    if(cfg.brainLive&&(!S._dif152||(typeof window!=='undefined'&&window&&window.__CPM_DIF220_OGNI>0&&(S.min|0)-(S._dif152m|0)>=window.__CPM_DIF220_OGNI))&&!P.eroe&&!P.gk&&(S.min|0)>=5&&!(typeof window!=='undefined'&&window&&(window.__CPM_NO_P6D||window.__CPM_NO_P6))){const H=g[HERO];
      if(H&&attivo(H)&&H.team!==l&&hyp(P.x,P.y,H.x,H.y)<=4){S._dif152=1;S._dif152m=S.min|0;/* [giro 16 PO-220] __CPM_DIF220_OGNI (solo sonde): una scena difensiva ogni N minuti invece di una a partita, per misurare la chiusura su piu' scene vere */S.conta.occEroe=(S.conta.occEroe|0)+1;const K=g.find(q=>q.gk&&q.team===l&&attivo(q))||null;
        ev("occasione_eroe",{chi:chi(H),zona:zonaDi(advDi(H.x,H.team),H.y),press:+press.toFixed(1),x:+H.x.toFixed(1),y:+H.y.toFixed(1),chiesto:null,attese:0,tipo:"difesa",finestra:false,liberi:0,
          cast:{ricevente:null,difensore:chi(P),portiere:chi(K),portatore:chi(P)}});
        if(!(typeof window!=='undefined'&&window&&window.__CPM_NO_FERMO138)){S.scena=true;S._scenaAuto138=S.min|0;S.richieste.verso=null;S.arco=null;}return;}}
    const golReq=(S.richieste.gol&&S.richieste.gol.lato===l)?S.richieste.gol:null;
    if(golReq)golReq.t++;
    const _f226=(lt)=>INT226.attivo()?Math.max(0.2,1+INT226.K*(S.richieste.att226[lt]||0)):1;/* [PO-226] fattore della scelta sull'ordine del mister (1 col rosso __CPM_NO_INT226) */
  const att=clamp((S.richieste.att[l]||0)+0.35*TAT[l].ment,-1,1);/* [7.999.5] la mentalita' dello stile si somma all'atteggiamento del risultato */
    /* [v2] L'OCCASIONE DELL'EROE: la scelta e' un INGRESSO del motore. Stessa condizione di occasione(), che e' pura, ed e' il PRIMO
       controllo del battito: annunciata l'occasione, si gioca subito. Misurato: col pressing prima, il pallone perso e ripreso quattro
       battiti dopo consumava la scelta fatta per l'occasione precedente, e sim rapida e partita guardata divergevano */
    /* [7.999.137 PO-202] nella vissuta in modo brain (cfg.brainLive) l'occasione e' la STESSA della simulazione rapida: il motore la
       riconosce con la sua regola (_occV2Pronta: pallone all'eroe oltre la trequarti, ritmo legato al punteggio) e, invece di sceglierla
       da solo, la dichiara: la vissuta apre la scena e il giocatore sceglie. */
    if(P.eroe&&S._seg158!=null){const _sg=S._seg158;S._seg158=null;/* [giro 158] il seguito del dribbling riuscito nell'occasione simulata (_o158) */if(_o158()&&S.tick-_sg<=1){const _z=zonaDi(advDi(P.x,l),P.y);if(_z==="area"||_z==="limite"){tira(P,{res158:_res158()});return;}}}
    let _nat137=false;if(V2&&P.eroe&&_occV2Pronta(P)){if(S.richieste.s259){S.richieste.s259.gap=0;S.richieste.s259.occ=S.min|0;S.richieste.s259.cerca=false;}/* [PO-259] l'occasione e' arrivata: il gap della scelta si consuma */if(!cfg.brainLive){eseguiOccV2(P);return;}S._nOccV2=(S._nOccV2|0)+1;S._ultOccV2=S.min;_nat137=true;}
    if(!_nat137&&V2&&!P.gk&&advDi(P.x,l)<K2.gestioneAdv){const vq=vantDi(l);if(vq>0&&pressioneSu(P)>=2.4&&rnd()<Math.min(0.45,K2.gestione*vq)){ramo("gestioneV2");ev("controllo",{chi:chi(P),press:+pressioneSu(P).toFixed(1),zona:zonaDi(advDi(P.x,l),P.y),gestione:true});return;}}
    if(!_nat137&&V2&&!P.gk&&TAT[l].diretto<0&&pressioneSu(P)>=2.4&&rnd()<0.5*(-TAT[l].diretto)){ramo("palleggio");ev("controllo",{chi:chi(P),press:+pressioneSu(P).toFixed(1),zona:zonaDi(advDi(P.x,l),P.y),gestione:true});return;}/* [7.999.5] il palleggio tiene il pallone invece di forzare */
    if(!_nat137&&V2&&!P.gk){const pP=clamp(K2.perdita-K2.forzaPerdita*vantDi(l),0.004,K2.perditaMax)*_cad936()*(advDi(P.x,l)<50?(1+0.6*pressDi(altro(l))):Math.max(0.3,1-(pressDi(altro(l))<0?1.1:0.6)*pressDi(altro(l))))*(1+0.6*TAT[l].diretto);/* [7.999.5] il pressing SPOSTA i recuperi: piu' alti nella meta' avversaria, meno nella propria (squadra lunga) */if(rnd()<pP){ramo("pressingV2");perdi(P,"contrasto");return;}}
    if(P.gk){ramo("gk");if(S.poss.t<2&&rnd()<0.5)return;const R=scegliRicevente(P,{});if(R)passa(P,R,{kind:hyp(R.x,R.y,P.x,P.y)>26?"lancio":"corto",sicuro:true});else{const R2=piuVicino(P.x,P.y,l,{noGk:true,escl:P.i});if(R2)passa(P,R2.p,{sicuro:true});}return;}
    if(!_nat137&&S.richieste.turno&&S.richieste.turno!==l&&!golReq&&S.poss.t>=1){ramo("turno");if(rnd()<0.6)perdi(P,"contrasto");else{const R=scegliRicevente(P,{});if(R){const m=piuVicino((P.x+R.x)/2,(P.y+R.y)/2,altro(l),{noGk:true});passa(P,R,{sicuro:true});if(m){S.poss.icpt=m.p.i;S.poss.icptA=0.5;}}else perdi(P,"contrasto");}return;}
    /* [7.879] l'eroe ha il pallone e la scena e' stata chiesta: si dichiara l'occasione e si TIENE il
       pallone per questo tick, cosi' il live match puo' aprire la scena sul fatto invece che sul minuto */
    /* [23/09 POC — punto 4: IL BRAIN COSTRUISCE L'OCCASIONE CHIESTA. Misurato: 13 occasioni su 14 «fra le linee», perche'
       l'occasione scattava appena l'eroe superava la soglia della trequarti. Se il live chiede un tipo, il brain aspetta che la
       situazione in campo sia davvero quella (fino a 8 occasioni utili), poi accetta la prima: la scena nasce sempre dal motore.
       Nessun sorteggio in piu' (la partita resta riproducibile). Rosso: il live non chiede tipi (__CPM_NO_B7TIPO). */
    const _tipoOcc=(zz,pp,yy)=>(zz==="area"||zz==="limite")?(pp<3?"conclusione":"spalle"):(zz==="trequarti"?(Math.abs(yy-50)>=22?"fascia":"fra-le-linee"):"costruzione");
    if(_nat137){}else if(cfg.brainLive){}else if(!_EG&&S.richieste.scenaEroe&&P.eroe&&adv>=52&&S.richieste.scenaTipo&&_tipoOcc(zona,press,P.y)!==S.richieste.scenaTipo&&(S.richieste.scenaAttese|0)<8){S.richieste.scenaAttese=(S.richieste.scenaAttese|0)+1;}
    if(_nat137||(!cfg.brainLive&&S.richieste.scenaEroe&&P.eroe&&adv>=52)){const _z=zona,_pr=+press.toFixed(1);/* [7.879] una scena si apre dove c'e' una storia: mai dalla propria meta' campo */S.conta.occEroe=(S.conta.occEroe|0)+1;
      ev("occasione_eroe",{chi:chi(P),zona:_z,press:_pr,x:+P.x.toFixed(1),y:+P.y.toFixed(1),chiesto:S.richieste.scenaTipo||null,attese:S.richieste.scenaAttese|0,
        tipo:(_si345()&&_z==="limite"&&Math.abs(P.y-50)>=22)?"fascia"/* [giro 345] oltre la trequarti e a 22 o piu' dal centro (fuori dalla larghezza dell'area, la stessa soglia di zonaDi) l'eroe e' sulla fascia, non al limite dell'area: prima usciva «conclusione» dalla linea laterale */:(_z==="area"||_z==="limite")?(press<3?"conclusione":"spalle"):(_z==="trequarti"?(Math.abs(P.y-50)>=22?"fascia":"fra-le-linee"):"costruzione"),
        liberi:g.filter(q=>mio(q,l)&&!q.gk&&q.i!==P.i&&advDi(q.x,l)>adv&&(piuVicino(q.x,q.y,altro(l),{noGk:true})||{d:99}).d>=4).length,
        /* [23/09 POC — B4: IL CAST DELLA SCENA LO DICHIARA IL MOTORE. Direttiva PO «il 3D parla solo col brain».] Chi riceve, chi
           difende, quale portiere: SOLO letture deterministiche (nessun rnd(): il flusso dei sorteggi non si sposta, la partita
           resta riproducibile). Ricevente = il compagno di movimento libero (avversario piu' vicino >= 4) col miglior
           avanzamento meno meta' della distanza dall'eroe; se nessuno e' libero, il compagno piu' vicino. */
        cast:(()=>{try{let R=null,rs=-1e9;for(const q of g){if(!mio(q,l)||q.gk||q.i===P.i)continue;const lib=(piuVicino(q.x,q.y,altro(l),{noGk:true})||{d:99}).d>=4;const sc=advDi(q.x,l)-0.5*hyp(q.x,q.y,P.x,P.y)+(lib?20:0);if(sc>rs){rs=sc;R=q;}}
          const D=piuVicino(P.x,P.y,altro(l),{noGk:true});const K=g.find(q=>q.gk&&q.team===altro(l)&&attivo(q))||null;
          return {ricevente:chi(R),difensore:D?chi(D.p):null,portiere:chi(K)};}catch(_eC){return null;}})()});
      ev("controllo",{chi:chi(P),press:_pr,zona:_z});if(cfg.brainLive&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_FERMO138)){S.scena=true;S._scenaAuto138=S.min|0;S.richieste.verso=null;S.arco=null;}/* [7.999.138 PO-202, decisione PO 05/10] dichiarata l'occasione il motore si ferma su quel fatto: l'azione la gioca solo la scena */return;}
    /* [7.894] IL PRIMO TOCCO NON E' SEMPRE UNA SOSTA. Il «controllo» al primo tick di ogni possesso (7.870) fermava
       il pallone ai piedi per un minuto intero in un possesso su due: banco 8 partite, rami.controllo 19 su 92
       tick, 21 passaggi e 2,9 tiri a partita, 0 azioni da tre passaggi — e sul telefono il PO vede «un pallone
       senza proprietario e nessuna azione». Nel calcio vero il primo tocco e il passaggio stanno nello stesso
       secondo: la sosta resta solo sotto pressione o quando non c'e' nessuno a cui dare la palla. Rosso __CPM_NO894. */
    const _sosta894=(typeof window!=='undefined'&&window&&window.__CPM_NO894)?true:(press>=2.6||rnd()<0.22||!scegliRicevente(P,{}));
    if(S.poss.t===1&&!golReq&&_sosta894&&!(press>=4&&adv>=56&&rnd()<0.6)){ramo("controllo");
      if(zona==="area"&&press>=2.2&&!_eroeNonTira14(P)&&rnd()<0.55){ramo("tiro1");tira(P);return;}
      if(press<1.8&&rnd()<0.12){ramo("persa1");perdi(P);return;}
      ev("controllo",{chi:chi(P),press:+press.toFixed(1),zona});return;/* controllo: il pallone sta ai piedi un tick */
    }
    /* [7.875 l'arbitro esiste] In una partita vera il gioco si ferma di continuo: ~25 falli, ~40 rimesse,
       ~10 angoli. Il motore ne faceva 3,5 a partita (un'interruzione ogni 24 minuti di gioco) e la banda
       del guardiano (>=3 per partita) usciva rossa o verde a caso. Il fischio ora c'e' anche mentre il
       gol e' decretato, a meta' probabilita' e solo finche' il tetto ha margine (t<=4): la punizione fa
       parte della costruzione, non la sospende. */
    /* [7.900.0 — A4: LA SQUADRA TIRA. Rosso __CPM_NO900] Diagnosi al banco (16 partite, dt=1/3, 57 decisioni di tenuta a partita):
       tiri 3,5 a partita (area 1,3, quasi tutti di testa su cross); il portatore decide in area l'1-2 % delle volte e al limite
       tira nel 3 % dei casi. Il FALLO e' il primo modo in cui muore un attacco: 17 % di tutte le decisioni (23 % al limite,
       21 % in trequarti, 9,5 a partita), perche' la 7.875 lo sorteggia PRIMA del tiro con 0,26 sotto pressione e 0,14 anche
       senza nessuno vicino. Qui: (a) il fallo pesa 0,18 sotto pressione (un avversario entro 3u) e 0,05 altrimenti;
       (b) al limite e in area il fallo si sorteggia DOPO il tiro; (c) al limite con la strada libera la conduzione punta la
       porta (passo +4u, rientro al centro). Metro al banco: tiri, tiri dall'area, falli, decisioni in area. */
    const _no900=(typeof window!=='undefined'&&window&&window.__CPM_NO900);
    const _dopo900=!_no900&&(zona==="limite"||zona==="area")&&!golReq;
    const _no903=(typeof window!=='undefined'&&window&&window.__CPM_NO903);/* [7.903] l'arbitro esiste: la 7.900 aveva portato la banda «arbitro-esiste» del ci sul filo (6 → 4-6 interruzioni in 2 partite); sotto pressione 0,18 → 0,22, libero 0,05 → 0,08 (decisione PO 15/09: costa 0,3 tiri a partita al banco) */
    /* [7.929 — IL CONTO DEI FALLI DOPO M1a] Il fallo si sorteggia a OGNI decisione di tenuta. La 7.928 ha
       portato le decisioni di tenuta dal 34,9 % al 50,1 % delle chiamate (×1,436) e i falli sono saliti da
       13,3 a 19,1 per squadra: 13,3 × 1,436 = 19,1, il conto torna alla virgola. Non e' cambiato niente
       nell'arbitro — sono cambiate le occasioni di fischiare. La probabilita' per singola decisione va
       quindi riportata indietro dello stesso fattore: 13,0 / 19,1 = 0,68. I rami dei rossi storici
       (__CPM_NO900, __CPM_NO903) restano com'erano, altrimenti non riprodurrebbero piu' il loro difetto. */
    const _k929=(typeof window!=='undefined'&&window&&window.__CPM_NO929)?1:0.68;
    const _fallo900=()=>{const r=rnd();const pFb=(_no900?((press<3?0.26:0.10)+(adv>=56?0.04:0)):(_no903?((press<3?0.18:0.05)+(adv>=56?0.03:0)):((press<3?0.22:0.08)+(adv>=56?0.03:0))*_k929))*_cad936()*(adv<50?(1+1.2*Math.max(0,pressDi(altro(l)))):1);/* [7.999.5] chi pressa ferma anche col fallo tattico nella meta' avversaria: azione difensiva senza regalare tiri */
      /* [24/09 POC — BRAIN «partita vera»] I FALLI VERI ERANO 16,2 A SQUADRA contro 11,04 della Premier League 2024-25 (StatMuse,
         media delle 20 squadre su 38 giornate): 5,45 sulla conduzione, 4,53 sul controllo, 3,48 sulla ricezione. Si riduce SOLO il
         fallo (x0,68); la fascia del contrasto pulito resta calcolata sulla probabilita' di prima, cosi' i contrasti vinti non
         scendono insieme ai falli. Rosso __CPM_NO_FALLI23. */
      const _k23f=(typeof window!=='undefined'&&window&&window.__CPM_NO_FALLI23)?1:0.68;
      const pF=golReq?((golReq.t|0)<=3?pFb*0.5*_k23f:0):pFb*_k23f;
      if(pF>0&&r<pF){ramo(golReq?"falloGol":"fallo");fallo(P);return true;}
      /* [7.933 — L'INTERVENTO PULITO ESISTE, non solo il fallo]
         MISURATO: contrasti vinti 1,38 contro 16,5 veri, mentre i falli stanno a 14,5 su 13. Il difensore
         interviene eccome — «fallo» e' il ramo difensivo piu' battuto della partita — ma l'esito e' quasi
         sempre il fischio: 9 % di interventi puliti contro il 56 % del calcio vero (16,5 contrasti vinti
         contro 13 falli). La fascia che porta al contrasto era larga 0,06 fisso e chiedeva un avversario
         entro 2,2 unita'; ora e' proporzionale a quella del fallo (x1,27, il rapporto vero fra le due voci)
         e usa la stessa soglia di pressione del fallo. Rosso __CPM_NO933. */
      const _no933=(typeof window!=='undefined'&&window&&window.__CPM_NO933);
      const _pT933=_no933?0.06:pFb*1.27;/* 1,27 e il rapporto vero fra contrasti vinti (16,5) e falli (13); provato anche 0,85, peggiore su tutti i fronti */
      if(!golReq&&press<(_no933?2.2:3)&&r<pF+_pT933){ramo("contrasto");perdi(P);return true;}return false;};
    if(!_dopo900&&_fallo900())return;
    const verso=S.richieste.verso;
    /* [7.950 — IL TIRO E' UNA DECISIONE, NON UN RIFLESSO. Rosso __CPM_NO950]
       In area si calciava l'85 % delle volte. Misurato alla cadenza spedita: 22,5 tiri contro 12,8 veri
       (1,76x) e 11,3 tiri FUORI contro 4,5 (2,51x), la voce peggiore rimasta — mentre i passaggi stanno
       ancora a 0,50x. Nel calcio vero da dentro l'area si passa eccome, e la direttiva del motore dice
       che gli eventi sono CONSEGUENZE di una scelta, non l'esito ordinario dell'essere in una zona.
       Le quote scendono e cio' che si toglie al tiro torna al passaggio, che e' la voce affamata. */
    const _t950=(typeof window!=='undefined'&&window&&window.__CPM_NO950);
    let pTiro=(zona==="area"?(_t950?0.85:((typeof window!=="undefined"&&window&&window.__CPM_NO_TIRI23)?0.55:0.30)):zona==="limite"?(_t950?0.45:0.30):zona==="trequarti"?(_t950?0.12:0.08):0)*_cad936();
    pTiro*=(1+0.35*att);pTiro*=_f226(l);pTiro*=1+K259.tiro*_esp259(l);/* [PO-226] la scelta dell'eroe sull'ordine del mister. Rosso __CPM_NO_INT226 */if(V2)pTiro*=K2.pTiro*Math.exp(K2.forzaTiro*vantDi(l));if(press<2.4)pTiro*=0.6;if(verso)pTiro*=0.3;
    /* [24/09 POC — BRAIN «PARTITA VERA», secondo difetto misurato] SI TIRA TROPPO DA FUORI. Banco 10 partite: tiri dal limite
       65 %, trequarti 18 %, area 16 % (anche contando l'area vera, 40 m di larghezza: 16 %) e 17,4 tiri a squadra. In Premier
       League 2024-25 i tiri da fuori sono il 31,7 % (8,3 a partita, Opta Analyst): la conclusione nasce in area. Qui il tiro
       al limite e dalla trequarti diventa un'eccezione (x0,40 e x0,30): chi arriva al limite passa o entra, e il tiro resta
       pieno in area. Rosso __CPM_NO_TIRI23. */
    if(!(typeof window!=='undefined'&&window&&window.__CPM_NO_TIRI23)&&!golReq){if(zona==="limite")pTiro*=0.40;else if(zona==="trequarti")pTiro*=0.30;}
    /* [7.884.0 — IL TIRO GUARDA L'ANGOLO. MISURATO al banco (48 partite, che cosa fa il portatore banda
       per banda): sotto 70 il portatore controlla, passa e conduce; appena supera 70 il 35 % delle sue
       decisioni e' un TIRO (tiroGol 20 % + tiro 15 %) e la conduzione crolla dal 16 al 10 %. Oltre
       avanzamento 90 ci arriva 11 volte in 48 partite. La squadra non e' che non sale: SMETTE DI SALIRE
       perche' tira. E la ragione e' nella formula qui sopra — pTiro e' un sorteggio piatto per zona
       (area 0,85 · limite 0,45 · trequarti 0,12) che non guarda DOVE si e': un esterno a y=20, con la
       porta di taglio, tira comunque 45 volte su 100. E' lo stesso difetto che il PO chiama «tiro da
       distanza enorme» e «6 conclusioni su 9 da fuori area».
       Qui non si abbassa una costante: si aggiunge la grandezza che mancava. Dal fondo non si tira —
       si mette in mezzo o si rientra — e piu' si e' larghi meno la porta e' un bersaglio. Dentro il
       corridoio centrale (|y-50| <= 12) nulla cambia. Rosso appaiato: __CPM_NO884. */
    {const _no884=(typeof window!=='undefined'&&window&&window.__CPM_NO884);
     if(!_no884&&zona!=="area"){const _lar=Math.abs(P.y-50);
       if(_lar>12)pTiro*=Math.max(0.12,1-(_lar-12)/26);}}
    /* [7.888.0 — DAL LIMITE SI TIRA QUANDO NON SI PUO' ENTRARE.
       MISURATO al banco (48 partite, 188 conclusioni): trequarti 22 % · **limite 61 %** · area 17 %.
       In una partita vera dall'area parte circa la meta' dei tiri; qui ne parte un sesto, ed e' la
       nota del PO «6 conclusioni su 9 partono da fuori area». La causa e' nell'ORDINE delle decisioni:
       `spazioAvanti` si calcola alla riga 251, ma il tiro si decide alla 236 — il portatore spara
       PRIMA di sapere se ha strada per entrare in area. Non si abbassa la probabilita' del limite:
       le si da' l'informazione che le mancava. Con la strada libera davanti si entra; murati, si
       calcia. Rosso appaiato: __CPM_NO888. */
    {const _no888=(typeof window!=='undefined'&&window&&window.__CPM_NO888);
     if(!_no888&&zona==="limite"&&!golReq){const _sp888=spazioAvanti(P);
       if(_sp888>=4)pTiro*=0.35;else if(_sp888>=2)pTiro*=0.6;}}
    /* [v2] L'IMPAZIENZA: piu' minuti senza tirare, piu' si cerca la conclusione. Misurato: gli 0-0 erano partite «morte» (16 tiri, xG 1,25
       contro 25 e 2,84), con lunghe siccita' di tiri. Nessun numero-obiettivo: si accorciano solo le siccita' */
    /* [7.999.13 collaudo PO «risultato assurdo 7-0», «gol dell'eroe non mostrato negli highlight», 17-20 tiri dell'eroe. Rosso __CPM_NO_TIRO14]
       Nel gioco fluido l'eroe era un giocatore come gli altri, ma il piu' forte e il piu' cercato (bonus fino a +9): al banco, 400 partite,
       nel 4% tirava 10 volte o piu', e quei tiri e quei gol non diventavano mai highlight. Ora l'eroe TIRA SOLO NELLE SUE SCENE: nel gioco
       fluido, dove avrebbe tirato, gioca il pallone; le sue conclusioni nascono dalle occasioni (la scena in partita, l'occasione
       automatica nella simulazione rapida). Cosi' ogni suo gol si vede. */
    const _noTiro14=_eroeNonTira14(P);
    if(_noTiro14){S.conta.tiroEroeNegato=(S.conta.tiroEroeNegato|0)+1;}
    else if(V2&&!golReq&&adv>=66){const _sec=S.min-((S._ultTiroV2&&S._ultTiroV2[l]!=null)?S._ultTiroV2[l]:0);const pS=K2.pAtt*(_vivo228()?_PATT228V:1)*Math.exp(K2.forzaTiro*vantDi(l))*_cad936()*(zona==="area"?1.6:zona==="limite"?1.0:0.45)*(Math.abs(P.y-50)>22?0.45:1)*(press<2?0.7:1)*(1+K2.sete*Math.max(0,_sec-5)/10);
      if(rnd()<pS*_f226(l)){ramo("tiroV2");tira(P);return;}}/* [PO-226] MISURATO: la conclusione v2 (questa, il ramo piu' battuto) non leggeva nessun atteggiamento — con la sola pTiro la scelta muoveva i tiri del 2% */
    if(golReq&&!_noTiro14){if(zona==="area"||zona==="limite"||(zona==="trequarti"&&golReq.t>=5)){ramo("tiroGol");tira(P);return;}
      /* [7.872] il gol decretato si COSTRUISCE fino all'area: mai un tiro da centrocampo o dalla propria meta' (banco 7.871: 68 tiri col decreto su 130 partivano da «dietro»). Chi ha la palla lancia il compagno piu' avanzato o porta palla; il tiro parte dal limite, dall'area, o dalla trequarti solo dopo cinque tick */
      const M=piuAvanzato(l,P.i);
      if(M&&advDi(M.x,l)>=adv+6&&hyp(M.x,M.y,P.x,P.y)>=5){ramo("lancioGol");passa(P,M,{kind:hyp(M.x,M.y,P.x,P.y)>26?"lancio":"verticale",sicuro:golReq.t>=2});return;}
      if(adv<86){ramo("conduciGol");conduci(P);return;}}
    else if(!_noTiro14&&rnd()<pTiro){ramo("tiro");tira(P);return;}
    if(_dopo900&&_fallo900())return;/* [7.900] il fallo, dopo il tiro */
    const spazio=spazioAvanti(P);
    const largo=Math.abs(P.y-50)>=22;
    /* [diag 7.930] il cross chiede TRE cose insieme: portatore avanzato (adv>=72), portatore largo
       (|y-50|>=22) e un compagno GIA' in area (adv>=78, |y-50|<=20). Al banco i cross sono 2,12 contro 15:
       questi tre contatori dicono quale delle tre manca, invece di farlo indovinare. */
    if(!golReq&&adv>=72)ramo("cross_avanti");
    if(!golReq&&adv>=72&&largo)ramo("cross_largo");
    if(!golReq&&adv>=72&&largo&&rnd()<((typeof window!=="undefined"&&window&&window.__CPM_NO_CROSS23)?0.55:0.40)){/* [24/09 POC] cross mirati: frequenza 0,55 -> 0,40 per non gonfiare tiri e colpi di testa */if(_ricicla228(P))return;let R=null,bs=-1e9;for(const q of g){if(!mio(q,l)||q.i===P.i||q.gk)continue;const aq=advDi(q.x,l);if(aq<(V2?66:78)||Math.abs(q.y-50)>(V2?28:20))continue;const sc=aq+(q.eroe?4:0)+_bonusCross26(q,l)+rnd()*6;if(sc>bs){bs=sc;R=q;}}if(R){ramo("cross");cross(P,R);return;}ramo("cross_senzaRicevente");}
    if(verso&&!golReq){const dv=hyp(P.x,P.y,verso.x,verso.y);if(dv>10){let R=null,bs=1e9;for(const q of g){if(!mio(q,l)||q.i===P.i||q.gk)continue;const dq=hyp(q.x,q.y,verso.x,verso.y);const dd=hyp(q.x,q.y,P.x,P.y);if(dd<5||dd>40)continue;if(dq<bs){bs=dq;R=q;}}if(R&&bs<dv-4){passa(P,R,{sicuro:true});return;}}}
    /* [7.888 v2 — CHI ARRIVA AL LIMITE CON LA STRADA LIBERA PUO' ENTRARE.
       MISURATO al banco (48 partite, 188 conclusioni): trequarti 22 % · limite 61 % · area 17 %, cioe'
       la nota del PO «6 conclusioni su 9 partono da fuori area». La v1 abbassava il tiro dal limite con
       la strada libera e ha FALLITO la sua stessa misura (limite 115→106 ma area 32→28): toglieva tiri
       senza che nessuno entrasse. La causa vera e' qui: `pCond` vale ZERO oltre il terzo tick di
       possesso e oltre avanzamento 86, quindi chi arriva al limite dopo tre tocchi non puo' condurre —
       puo' solo passare o calciare — e nell'area non ci entra mai nessuno palla al piede.
       Qui la conduzione resta come prima, MA chi e' al limite con la strada davvero libera (spazio >= 4)
       puo' portarla dentro anche oltre il terzo tick, fino ad avanzamento 90. Rosso: __CPM_NO888. */
    const _no888b=(typeof window!=='undefined'&&window&&window.__CPM_NO888);
    const _entra888=!_no888b&&zona==="limite"&&spazio>=4&&adv<90;
    const pCond=(_entra888||(S.poss.t<=3&&adv<86))?((spazio>=2?(S.poss.t===2?0.55:0.32):(S.poss.t===2?0.40:0.20))+(golReq?0.10:0)+(P.eroe?0.08:0)+(_entra888?0.30:0)):0;
    if(rnd()<pCond){if(_appoggio228(P,adv,press))return;const _T23=(press<3&&S.tab)?S.tab[P.team]:null;if(_T23)_T23.dribbling++;/* [23/09 POC] conduzione con l'avversario addosso = dribbling tentato */
      /* [24/09 POC — BRAIN «PARTITA VERA», primo difetto misurato] IL DRIBBLING NON RIESCE QUASI SEMPRE. Il dribbling
         falliva solo con spazio<2 e al 22 %: al banco (20 partite, tests/brain/pagella.mjs) 96 % di riusciti, contro il
         36,7 % di media della Premier League 2025-26 (Opta Analyst). Ora con l'avversario addosso la riuscita dipende
         dall'uomo contro uomo — dribbling di chi porta palla contro fisico/posizionamento di chi difende, piu' lo spazio
         che ha davanti — con base ~42 %. Chi perde il duello: fallo subito (30 %) o palla persa. Rosso __CPM_NO_DRIB23. */
      if(press<3&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_DRIB23)){
        let _D=null,_dd=99;for(const q of g){if(!attivo(q)||q.team===P.team||q.gk)continue;const d=hyp(q.x,q.y,P.x,P.y);if(d<_dd){_dd=d;_D=q;}}
        const _a=attrsDi(P),_b=_D?attrsDi(_D):_a;
        const _pOk=clamp(0.42+((_a.dribbling+_a.velocità)/2-(_b.fisico+_b.posizionamento)/2)*0.012+(spazio>=2?0.08:-0.06)+(P.eroe?0.04:0),0.18,0.72);
        if(rnd()>=_pOk){if(rnd()<0.30){ramo("dribblingFallo");fallo(P);return;}ramo("dribblingPerso");perdi(P);return;}}
      else if(press<3&&spazio<2&&rnd()<0.22){if(rnd()<0.35){if(_T23)_T23.dribblingOk++;ramo("dribblingFallo");fallo(P);return;}ramo("dribblingPerso");perdi(P);return;}
      if(Math.abs(P.y-50)>=38&&rnd()<0.42){ramo("conduzioneFuori");ev("fuori",{chi:chi(P),x:+P.x.toFixed(1),y:+P.y.toFixed(1)});fuoriCampo(P.x,P.y,altro(l),"throw");return;}
      if(_T23)_T23.dribblingOk++;ramo("conduci");conduci(P,{spinta:_entra888});return;}
    const R=scegliRicevente(P,{golReq});
    if(R){ramo("passa");passa(P,R);return;}
    if(spazio>=3&&adv<90){ramo("conduci2");conduci(P);return;}
    ramo("ripiego");const R2=piuVicino(P.x,P.y,l,{escl:P.i});if(R2)passa(P,R2.p,{sicuro:true});else perdi(P);
  }
  /* [v2] un'occasione ogni 5 minuti al massimo, quando l'eroe ha palla da avanzamento 64 in su. Funzione PURA (nessun sorteggio):
     il chiamante la puo' interrogare prima del battito per fermarsi e chiedere la scelta, e il motore la rivaluta identica. */
  function _occV2Pronta(P){if(!V2||(cfg.occasioniV2===false&&!cfg.brainLive)||!P||!P.eroe||!eroeAttivo)return false;/* nel gioco le occasioni dell'eroe sono gli highlight */if(S.poss.stato!=="tenuta"||S.poss.padrone!==HERO)return false;
    if(_aspetta345(P))return false;/* [giro 345 PO-376] chiesta la fascia, l'occasione aspetta che l'eroe ci sia arrivato */
    /* [7.999.13] come le scene della partita vera: almeno 12 minuti fra due occasioni e al massimo 6 a partita (prima 5 minuti e nessun tetto:
       fino a 13 occasioni, 13 tiri dell'eroe nella simulazione rapida). Rosso __CPM_NO_TIRO14 */
    const _v14=!(typeof window!=='undefined'&&window&&window.__CPM_NO_TIRO14);
    /* [7.999.15 PO «perche' un tetto predefinito? le occasioni dovrebbero seguire l'andamento reale»] MISURATO sul tetto fisso
       (300 partite per incrocio di forza): 0-6 occasioni, tetto toccato nell'8-16% delle gare. Via il 6: il ritmo segue il
       punteggio — 12' di base, 9' se la squadra dell'eroe e' sotto nella ripresa (spinge), 16' se conduce di 2+ (gestisce).
       Il limite resta la fisica della partita: palla all'eroe nell'ultimo terzo. Rosso __CPM_NO_DIN15 = tetto fisso 7.999.13 */
    const _din15=_v14&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_DIN15);
    const _g221=!!cfg.brainLive&&!(typeof window!=='undefined'&&window&&(window.__CPM_NO_221||window.__CPM_NO_GAP221));/* solo la partita vissuta: la simulazione rapida resta al suo passo (brain-202 A: il talento alzava i gol 1,19 volte invece di >=1,2 col passo nuovo anche in simulazione) *//* [7.999.156 PO-221, decisione PO 09/10] 16' fra due occasioni invece di 12' (sotto nella ripresa 13', avanti di 2+ 20'): le scene erano 9,2 a partita, obiettivo 5-7 */
    let _gap=_v14?(_g221?16:12):5;if(_din15){const _o=P.team==="home"?"away":"home",_df=(S.conta.gol[P.team]|0)-(S.conta.gol[_o]|0);
      if(_df<0&&S.min>=46)_gap=_g221?13:9;else if(_df>=2)_gap=_g221?20:16;}
    if(S.richieste.s259&&S.richieste.s259.gap)_gap=Math.max(5,_gap+S.richieste.s259.gap);/* [PO-259] la scelta avvicina o allontana la PROSSIMA occasione dell'eroe (si consuma quando arriva) */
    /* [giro 52 PO-226 — rosso __CPM_NO_PROM52] «la prossima palla buona arriva a te»: misurato (sonda-promessa52, base 171) dopo la scelta l'eroe
       la palla la riceve, ma sulla trequarti (x 57-61) e l'occasione nasceva solo dall'ultimo terzo (64): promessa vuota per 12' (p5, p2).
       Finche' la promessa e' aperta la palla buona e' quella ricevuta dalla trequarti (56). Valore di progetto dichiarato. */
    /* [7.999.172] SPENTA per decisione (DECISIONI 17/10, giri 50-57): il PO ha approvato le interazioni 2D col mister (PO-226 VERIFICATO)
       e il giro 52 non doveva cambiarle. Il codice resta; per riaccenderla in prova: window.__CPM_SI_PROM52=1. */
    const _soglia52=((typeof window!=='undefined'&&window&&window.__CPM_SI_PROM52)&&S.richieste.s259&&S.richieste.s259.cerca&&!(typeof window!=='undefined'&&window&&(window.__CPM_NO_PROM52||window.__CPM_NO_PROM44)))?56:64;
    return advDi(P.x,P.team)>=_soglia52&&(S.min-(S._ultOccV2==null?-99:S._ultOccV2))>=_gap&&(!_v14||_din15||(S._nOccV2|0)<6);}
  /* la scelta automatica: la giocata che il profilo dell'eroe rende piu' sensata in quel punto. Regola MIA, dichiarata */
  function sceltaAutoV2(P){const l=P.team,adv=advDi(P.x,l),zona=zonaDi(adv,P.y),press=pressioneSu(P),spazio=spazioAvanti(P);
    const pr=(cfg.eroe&&cfg.eroe.profilo)||{};const v=(k)=>(+pr[k]||+(cfg.eroe&&cfg.eroe.ovr)||70)/70;
    const s={tiro:(zona==="area"?1.0:zona==="limite"?0.45:0.12)*v("tiro")*(press<2?0.75:1),cross:(adv>=72&&Math.abs(P.y-50)>=22)?0.85*v("passaggio"):0,
      dribbling:(spazio>=3?0.62:0.30)*v("dribbling"),passaggio:0.55*v("passaggio")};
    if(STILE67&&STILE67.scena){const k=STILE67.scena;s.tiro*=(+k.goal||1);s.cross*=(+k.assist||1);s.passaggio*=(+k.assist||1);s.dribbling*=(+k.dribbling||1);}/* [giro 67 PO-098] */
    let best="passaggio",bs=-1;for(const k of ["tiro","cross","dribbling","passaggio"])if(s[k]>bs){bs=s[k];best=k;}return best;}
  function eseguiOccV2(P){const k=(S._nOccV2|0);S._nOccV2=k+1;S._ultOccV2=S.min;const auto=sceltaAutoV2(P);
    const sc=(cfg.scelte&&cfg.scelte[k])||auto;const l=P.team,adv=advDi(P.x,l);
    ev("occasione_eroe",{k,auto,scelta:sc,chi:chi(P),zona:zonaDi(adv,P.y),x:+P.x.toFixed(1),y:+P.y.toFixed(1)});
    {const _c67=(S.conta.scelte67=S.conta.scelte67||{});_c67[sc]=(_c67[sc]|0)+1;}/* [giro 67 PO-098] conteggio inerte delle scelte dell'eroe, per la sonda stili-098 */
    if(_o158()){/* [giro 158] l'occasione simulata si conclude come la scena vissuta: vedi _o158 */
      if(sc==="tiro"){tira(P,{res158:_res158()});return;}
      if(sc==="dribbling"){let D=null,dd=99;for(const q of g){if(!attivo(q)||q.team===P.team||q.gk)continue;const d=hyp(q.x,q.y,P.x,P.y);if(d<dd){dd=d;D=q;}}
        const a=attrsDi(P),b=D?attrsDi(D):a;const pOk=clamp(0.46+((a.dribbling+a.velocità)/2-(b.fisico+b.posizionamento)/2)*0.012,0.2,0.8);
        if(S.tab)S.tab[l].dribbling++;if(rnd()<pOk){if(S.tab)S.tab[l].dribblingOk++;ev("dribbling",{chi:chi(P),su:chi(D),ok:true});conduci(P,{spinta:true});S._seg158=S.tick;return;}
        ev("dribbling",{chi:chi(P),su:chi(D),ok:false});if(rnd()<0.3){fallo(P);return;}perdi(P,"contrasto");return;}
      if((sc==="passaggio"||sc==="cross")&&_assist158(P,sc==="cross"))return;}
    if(sc==="tiro"){tira(P);return;}
    if(sc==="cross"){let R=null,bs=-1e9;for(const q of g){if(!mio(q,l)||q.i===P.i||q.gk)continue;const aq=advDi(q.x,l);if(aq<74)continue;const s2=aq-Math.abs(q.y-50)*0.3+rnd()*6;if(s2>bs){bs=s2;R=q;}}
      if(R){cross(P,R);return;}const R2=scegliRicevente(P,{});if(R2)passa(P,R2);else conduci(P);return;}
    if(sc==="dribbling"){let D=null,dd=99;for(const q of g){if(!attivo(q)||q.team===P.team||q.gk)continue;const d=hyp(q.x,q.y,P.x,P.y);if(d<dd){dd=d;D=q;}}
      const a=attrsDi(P),b=D?attrsDi(D):a;const pOk=clamp(0.46+((a.dribbling+a.velocità)/2-(b.fisico+b.posizionamento)/2)*0.012,0.2,0.8);
      if(S.tab)S.tab[l].dribbling++;if(rnd()<pOk){if(S.tab)S.tab[l].dribblingOk++;ev("dribbling",{chi:chi(P),su:chi(D),ok:true});conduci(P,{spinta:true});return;}
      ev("dribbling",{chi:chi(P),su:chi(D),ok:false});if(rnd()<0.3){fallo(P);return;}perdi(P,"contrasto");return;}
    const R=scegliRicevente(P,{});if(R)passa(P,R);else conduci(P);}
  /* [giro 158 PO-360 difetto B, decisione PO 11/11 — rosso __CPM_NO_G158 (o il solo __CPM_NO_G158O)] L'OCCASIONE SIMULATA DELL'EROE E' UNA GIOCATA DA GOL.
     MISURATO (percorso della carriera, 70 contro 70, tattiche persona, 2.000 partite): la squadra dell'eroe simulata segnava 0,90 gol e ne
     subiva 1,19 (1,17 punti a partita contro 1,37 del fondo classifica; 2,09 gol in tutto, sotto la banda 2,3-3,5 di sim-motore). La causa
     non e' la difesa (10 contro 11, senza l'eroe, gli avversari segnano 1,11): nel gioco fluido l'eroe non tira (7.999.13: le sue conclusioni
     nascono dalle occasioni) e nella simulazione rapida le sue ~4,8 occasioni a partita erano 2,3 dribbling che, vinto il duello, non
     portavano a niente, 2,1 passaggi qualunque e 0,3 tiri con la resa di un tiro qualunque. Nella partita vissuta la stessa occasione e'
     una scena: tiro con la resa PO-221, assist con il compagno che ha una grande occasione PO-298 (giocaScena; misura PO-202 del 05/10:
     vissuta +0,3 gol sulla simulata, «sono le scene, dove il giocatore sceglie sempre una giocata da gol»).
     Qui, solo nella simulazione rapida, la scelta del profilo (sceltaAutoV2) non cambia e ogni famiglia si conclude come nella scena:
     (a) tiro: la resa della scena (la stessa costante di giocaScena); (b) passaggio o cross: se un compagno e' davvero in area (avanzamento
     >= 78, entro 20 dal centro: la soglia dei cross del motore) e' un assist — probabilita' del passaggio di giocaScena, e il compagno
     calcia di prima da dove si trova con la grande occasione PO-298; senza un compagno in area resta il passaggio di prima;
     (c) dribbling: vinto il duello, al battito dopo l'eroe tira se e' al limite o in area («conduci e tira»), altrimenti gioca come prima.
     Nessuna costante nuova. Varianti misurate e scartate (stesse 1.000 partite): ogni passaggio = assist con il compagno portato davanti
     alla porta 1,50-1,18 gol e 1,62 punti (sopra la banda del fondo classifica); assist dopo il dribbling invece che sul passaggio
     1,15-1,19 ma stili-098 rosso (l'Incursore faceva piu' assist del Regista); la marcatura dell'eroe solo col possesso della sua squadra
     (primo commit del giro) 1,02-1,06: alzava i punti togliendo gol agli avversari e i gol totali restavano 2,08.
     La partita vissuta (brainLive) non passa di qui. */
  const _x158=(k)=>!!(typeof window!=='undefined'&&window&&window[k]);
  const _o158=()=>!!cfg.occasioniV2&&!cfg.brainLive&&!_x158('__CPM_NO_G158')&&!_x158('__CPM_NO_G158O');
  const _res158=()=>(_x158('__CPM_NO_221')||_x158('__CPM_NO_RES221'))?1:((typeof window!=='undefined'&&window&&window.__CPM_RES221_K!=null)?+window.__CPM_RES221_K:1.8);
  function _assist158(P,alta){const l=P.team;let R=null,bs=-1e9;for(const q of g){if(!mio(q,l)||q.i===P.i||q.gk||!attivo(q))continue;const aq=advDi(q.x,l);if(aq<78||Math.abs(q.y-50)>20)continue;const dq=hyp(q.x,q.y,P.x,P.y);if(dq<3)continue;const s2=aq-Math.abs(q.y-50)*0.3-corsiaLibera(P.x,P.y,q.x,q.y,l)*6;if(s2>bs){bs=s2;R=q;}}
    if(!R)return false;/* nessun compagno gia' in area (avanzamento >= 78, entro 20 dal centro: la soglia dei cross del motore): resta il passaggio di prima */
    let D=null,dd=99;for(const q of g){if(!attivo(q)||q.team===l||q.gk)continue;const d=hyp(q.x,q.y,P.x,P.y);if(d<dd){dd=d;D=q;}}
    const a=attrsDi(P),b=D?attrsDi(D):{posizionamento:forza.away};const _i=_x158('__CPM_NO_221')?0:Math.max(0,a.passaggio-70)*0.006;const pas=clamp(0.80+(a.passaggio-b.posizionamento)*0.008+_i,0.5,_i>0?0.97:0.95);
    if(rnd()>=pas){const m=piuVicino((P.x+R.x)/2,(P.y+R.y)/2,altro(l),{noGk:true});passa(P,R,{sicuro:true});if(m){S.poss.icpt=m.p.i;S.poss.icptA=0.5;}return true;}/* intercettato: lo stesso gesto del ramo «turno» */
    S.conta.passaggi++;S.poss.ultimoPassatore=P.i;ev(alta?"cross":"passaggio",{da:chi(P),a:chi(R),kind:"corto",from:{x:+P.x.toFixed(1),y:+P.y.toFixed(1)},to:{x:+R.x.toFixed(1),y:+R.y.toFixed(1)}});
    const _in=alta?"header":"shot",x0=xgV2(R,_in,1);const r=_x158('__CPM_NO_ASSIST298')?1:clamp(clamp(0.28+0.8*x0,0.28,0.6)/Math.max(0.01,x0),1,12);
    S.poss.lato=l;S.poss.padrone=R.i;S.poss.stato="tenuta";S.palla.x=R.x;S.palla.y=R.y;/* il compagno conclude di prima, da dove si trova */
    tira(R,{intent:_in,res158:r,press158:1});return true;}
  function muoviVolo(){
    const p=S.poss;const _dt=S.dt||1;if(S.fase<=1e-9)S.conta.volo++;p.t+=_dt;/* [7.898] il volo avanza di v·dt per chiamata; t conta minuti */
    const R=p.ricevente!=null?g[p.ricevente]:null;
    if(p.tipo==="passaggio"&&R&&attivo(R)){const _k=Math.pow(0.5,_dt);p.a.x=clamp(R.x+(p.a.x-R.x)*_k,2,98);p.a.y=clamp(R.y+(p.a.y-R.y)*_k,3,97);}
    /* [24/09 POC — BRAIN] sul cross il ricevente ATTACCA il punto d'arrivo (nessun sorteggio). Rosso __CPM_NO_CROSS23. [7.984] corsa 40 -> 20 u/min: sommata al driver di formazione superava il tetto dei «passi umani» di test:logic (12,7u per battito contro 12) — difetto latente dalla 7.980, emerso quando meno falli hanno cambiato la partita di prova */
    if(p.tipo==="cross"&&R&&attivo(R)&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_CROSS23)){const dx=p.a.x-R.x,dy=p.a.y-R.y,dd=Math.hypot(dx,dy),st=Math.min(dd,20*_dt);if(dd>0.01){R.x+=dx/dd*st;R.y+=dy/dd*st;}
      /* e il difensore piu' vicino al punto d'arrivo lo va a contendere, alla stessa corsa */const _Dm=piuVicino(p.a.x,p.a.y,altro(p.lato),{noGk:true});if(_Dm&&_Dm.p){const Dq=_Dm.p,ex=p.a.x-Dq.x,ey=p.a.y-Dq.y,ed=Math.hypot(ex,ey),es=Math.min(ed,20*_dt);if(ed>0.01){Dq.x+=ex/ed*es;Dq.y+=ey/ed*es;}}}
    const dx=p.a.x-S.palla.x,dy=p.a.y-S.palla.y,dd=Math.hypot(dx,dy);
    const passo=Math.min(dd,p.v*_dt);
    let arrivato=false;
    if(p.icpt!=null){const tot=hyp(p.da.x,p.da.y,p.a.x,p.a.y)||1;const fatto=hyp(p.da.x,p.da.y,S.palla.x,S.palla.y);const frazDopo=(fatto+passo)/tot;
      if(frazDopo>=p.icptA){const W=g[p.icpt];const ix=p.da.x+(p.a.x-p.da.x)*p.icptA,iy=p.da.y+(p.a.y-p.da.y)*p.icptA;if(W&&attivo(W)&&hyp(W.x,W.y,ix,iy)<=((typeof window!=='undefined'&&window.__CPM_NO923)?4.5:7)){/* [7.923] da 4,5 a 7: il difensore ALLUNGA la gamba, non aspetta che il pallone gli arrivi addosso */W.x=clamp(ix,2,98);W.y=clamp(iy,3,97);S.conta.intercetti++;ev("intercetto",{chi:chi(W),da:chi(g[p.ultimoPassatore]),x:+ix.toFixed(1),y:+iy.toFixed(1)});tenuta(W,null);return;}}}
    if(dd<=p.v*_dt+0.01){S.palla.x=p.a.x;S.palla.y=p.a.y;arrivato=true;}
    else{S.palla.x+=dx/dd*passo;S.palla.y+=dy/dd*passo;}
    if(!arrivato){if(p.t>=4-1e-9){libero(S.palla.x,S.palla.y);}return;}
    /* arrivo */
    if(p.tipo==="tiro"){arrivoTiro();return;}
    if(p.tipo==="fuori"){ev("fuori",{x:+S.palla.x.toFixed(1),y:+S.palla.y.toFixed(1),da:chi(p.ultimoPassatore!=null?g[p.ultimoPassatore]:null)});fuoriCampo(S.palla.x,S.palla.y,altro(p.lato),"throw");return;}
    if(p.tipo==="cross"){arrivoCross();return;}
    if(R&&attivo(R)&&hyp(R.x,R.y,S.palla.x,S.palla.y)<=4.5){R.x=clamp(S.palla.x-dirDi(R.team)*0.4,2,98);R.y=S.palla.y;if(R.eroe)S.conta.ricezioniHero++;ev("ricezione",{chi:chi(R),kind:p.kind||null,da:chi(p.ultimoPassatore!=null?g[p.ultimoPassatore]:null),from:p.da?{x:+p.da.x.toFixed(1),y:+p.da.y.toFixed(1)}:null,to:{x:+S.palla.x.toFixed(1),y:+S.palla.y.toFixed(1)}});const _tp228=p.tipo;tenuta(R,null);if(_tp228==="passaggio")circola228(R);return;}
    libero(S.palla.x,S.palla.y);
  }
  /* [7.999.161 PO-228] TRE GESTI DEL GIRO PALLA, rosso __CPM_NO_PASS228 = motore di prima.
     MISURATO PRIMA (banco tests/visual/statistiche-228.mjs, 1.500 partite su tre serie di semi, le due squadre insieme):
     passaggi 429,5 · cross 42,8 · tiri 22,94 · gol 2,18 · xG 2,20 · possesso della squadra dell'eroe 49,4 %; partite vere 7.999.160
     (collaudatrice 2, 10 partite): passaggi 414,9 e cross 45,8, cioe' il banco e' lo stesso ordine di grandezza. Perche' cosi'
     pochi: 22 battiti al minuto e un passaggio ne costava due (il lancio, poi l'arrivo; la decisione al battito dopo), e meta'
     dei battiti di possesso finiva in conduzioni, primi controlli e palloni vaganti.
     (a) circola228: chi riceve un passaggio sotto avanzamento 67, senza un avversario entro 2 u, la gioca DI PRIMA a un compagno
         libero vicino (6-28 u, marcatore >= 3 u): il passaggio parte nello stesso battito dell'arrivo. Prima, l'avversario ha la
         sua occasione di fallo, contrasto o pressing come in decidiTenuta (_fallo900 e pressingV2, scalate da fd).
     (b) _appoggio228: dove il portatore libero (avversario >= 3 u) avrebbe CONDOTTO, sotto avanzamento 70, appoggia a un compagno.
     (c) _ricicla228: sulla fascia oltre avanzamento 72, dove il cross partiva 40 volte su 100, ne parte 20: le altre il pallone
         torna dietro a un compagno libero, come nel calcio vero quando il cross non c'e'.
     Il giro palla di (a)/(b) porta circ228 sull'evento: nel voto pesa vw di un passaggio deciso (a peso pieno i centrocampisti
     salivano di mezzo punto per il solo volume).
     MISURATO DOPO (stessi semi): passaggi 814,2 · cross 28,4 · tiri 22,43 (-2,2 %) · gol 2,12 (-2,5 %) · xG 2,11 (-4,2 %) ·
     possesso eroe 48,0 % (-2,7 %) · falli 21,5 (=) · precisione 84,5 -> 91,4 %. Voti medi per reparto: portieri -0,01,
     difensori -0,12 (meno spazzate: meno cross), centrocampisti +0,14, attaccanti -0,02, eroe -0,04. DICHIARATO: gol dell'eroe
     nella simulazione rapida 0,12 -> 0,09 a partita (occasioni 4,05 -> 3,93). */
  function _ricicla228(P){if(_no228()||rnd()<_K228.cross/0.40)return false;const l=P.team,adv=advDi(P.x,l);
    let Q=null,qs=-1e9;for(const q of g){if(!mio(q,l)||q.i===P.i||q.gk||!attivo(q))continue;const dd=hyp(q.x,q.y,P.x,P.y);if(dd<6||dd>30||advDi(q.x,l)>adv-_K228.arretra)continue;
      const mk=piuVicino(q.x,q.y,altro(l),{noGk:true});const marc=mk?mk.d:99;if(marc<3)continue;const sc=Math.min(marc,10)-Math.abs(dd-15)*0.2-corsiaLibera(P.x,P.y,q.x,q.y,l)*6;if(sc>qs){qs=sc;Q=q;}}
    if(!Q)return false;ramo("ricicla228");passa(P,Q);return true;}
  function _compagno228(R,fw){const l=R.team,d=dirDi(l);let Q=null,qs=-1e9;
    for(const q of g){if(!mio(q,l)||q.i===R.i||q.gk||!attivo(q))continue;const dd=hyp(q.x,q.y,R.x,R.y);if(dd<6||dd>28||(!q.eroe&&advDi(q.x,l)>=_KV228().adv))continue;
      const mk=piuVicino(q.x,q.y,altro(l),{noGk:true});const marc=mk?mk.d:99;if(marc<3)continue;
      const sc=(q.x-R.x)*d*fw+Math.min(marc,10)+(q.eroe?_K228.hb*(_EG?BONUS_EROE:((cfg.eroe&&cfg.eroe.bonus)||2))+_bStile67(q):0)-Math.abs(dd-15)*0.2-corsiaLibera(R.x,R.y,q.x,q.y,l)*6;if(sc>qs){qs=sc;Q=q;}}
    return Q;}
  /* [7.999.161 PO-228 v2, decisione PO «adotta e correggi i gol eroe»] SE L'EROE E' DAVANTI, NIENTE GIRO PALLA. MISURATO (400 partite,
     simulazione rapida): col giro palla i gol dell'eroe scendevano da 0,128 a 0,095 e i suoi tiri da 0,51 a 0,41 a partita. Le
     occasioni erano quasi le stesse (4,04 -> 3,88) ma nascevano prima: l'ultimo pallone all'eroe era un passaggio di giro palla 1,86
     volte a partita, mentre filtranti e verticali verso di lui crollavano da 0,63 a 0,06. Dalla trequarti in su (avanzamento >= 56),
     se l'eroe della stessa squadra non e' piu' di 3 u dietro al portatore ed e' a portata (5-46 u), il portatore DECIDE come prima
     (scegliRicevente lo cerca col suo bonus). Solo lettura delle posizioni, nessun sorteggio. Per non perdere passaggi il giro palla
     di prima sale da avanzamento 67 a 70 (mai oltre: a 71-72 tiri -6/-18 %, si entra nella zona del limite).
     MISURATO (3.000 partite per braccio, statistiche-228): gol dell'eroe 0,123 -> 0,126 (+2,7 %), suoi tiri 0,48 -> 0,47;
     senza questa regola 0,123 -> 0,121 / 0,134 -> 0,115 su due serie da 1.500 (fino a -14 %). */
  function _eroeDavanti228(P,adv){if(adv<56||(typeof window!=='undefined'&&window&&window.__CPM_NO_EROE228))return false;/* [giro 16] __CPM_NO_EROE228: rosso della sola regola eroe-davanti (prova che statistiche-228 morde sui tiri dell'eroe) */const H=g[HERO];if(!H||H===P||H.team!==P.team||!attivo(H)||advDi(H.x,P.team)<adv-3)return false;
    const d=hyp(H.x,H.y,P.x,P.y);return d>=5&&d<=46;}
  function _appoggio228(P,adv,press){if(_no228()||P.eroe||adv>=_KV228().adv||press<3||_eroeDavanti228(P,adv))return false;const Q=_compagno228(P,_K228.cfw);if(!Q)return false;
    ramo("appoggio228");passa(P,Q,{circ228:true});return true;}
  function circola228(R){if(_no228()||S.scena||S.fase>1e-9||!R||R.gk||S.richieste.gol||S.richieste.turno||S.richieste.verso)return;
    const l=R.team,adv=advDi(R.x,l),press=pressioneSu(R);if(adv>=_K228.advC||press<_K228.press||(R.eroe&&adv>=_K228.eroeAdv)||_eroeDavanti228(R,adv))return;
    const pFb=_K228.fd*((press<3?0.22:0.08)+(adv>=56?0.03:0))*0.68*_cad936()*(adv<50?(1+1.2*Math.max(0,pressDi(altro(l)))):1),pF=pFb*0.68,r=rnd();/* come _fallo900 (ramo senza decreto) */
    if(r<pF){ramo("circola228_fallo");fallo(R);return;}
    if(V2){const pP=_K228.fd*clamp(K2.perdita-K2.forzaPerdita*vantDi(l),0.004,K2.perditaMax)*_cad936()*(adv<50?(1+0.6*pressDi(altro(l))):Math.max(0.3,1-(pressDi(altro(l))<0?1.1:0.6)*pressDi(altro(l))))*(1+0.6*TAT[l].diretto);if(rnd()<pP){ramo("circola228_persa");perdi(R,"contrasto");return;}}/* come pressingV2 */
    if(press<3&&r<pF+pFb*1.27){ramo("circola228_contrasto");perdi(R);return;}
    const Q=_compagno228(R,_K228.fw);if(!Q)return;
    ramo("circola228");passa(R,Q,{circ228:true});}
  function arrivoTiro(){const p=S.poss;const P=g[p.tiratore];const l=p.lato,out=p.esito;const gk=portiereDi(altro(l));
    if(out==="goal"){S.rete={lato:l,t:0};S.poss.stato="rete";S.conta.gol[l]++;const gr=S.richieste.gol;if(gr&&gr.lato===l){if(gr.t>=5)S.conta.golForzati++;S.richieste.gol=null;}
      ev("gol",{chi:chi(P),assist:chi(p.ultimoPassatore!=null&&p.ultimoPassatore!==p.tiratore&&!(g[p.ultimoPassatore]&&g[p.ultimoPassatore].eroe&&_g154())?g[p.ultimoPassatore]:null)/* [giro 154] niente assist dell'eroe in gioco fluido */,lato:l,x:+S.palla.x.toFixed(1),y:+S.palla.y.toFixed(1)});return;}
    if(out==="saved"){const corner=rnd()<(V2?K2.cornerParata:0.35);ev("parata",{gk:chi(gk),chi:chi(P),corner});if(corner)fuoriCampo(S.palla.x,S.palla.y,l,"corner");else{gk.x=xDa(5,altro(l));gk.y=clamp(S.palla.y,42,58);tenuta(gk,null);S.poss.t=0;}return;}
    /* [7.913.0 — A8] I CORNER. Il tabellino del PO segnava «calci d'angolo 0» a fine partita, e il banco dava
       1,45 per squadra contro i 4,9 veri. Nel calcio vero il corner nasce quasi sempre da una deviazione: un
       tiro murato che sbatte sul difensore e finisce sul fondo, un palo che rimbalza fuori, una spazzata di
       testa in angolo. Qui il tiro MURATO e il PALO possono finire in angolo, come succede in campo. */
    const _no913c=(typeof window!=='undefined'&&window&&window.__CPM_NO913);
    if(out==="post"){ev("palo",{chi:chi(P)});if(!_no913c&&rnd()<0.34){fuoriCampo(S.palla.x,S.palla.y,l,"corner");return;}libero(xDa(93,l),clamp(S.palla.y+(rnd()-0.5)*14,30,70));return;}
    if(out==="blocked"){const m=piuVicino(S.palla.x,S.palla.y,altro(l),{noGk:true});ev("murato",{chi:chi(m?m.p:null),su:chi(P)});
      if(!_no913c&&rnd()<(V2?K2.cornerMurato:0.40)){fuoriCampo(S.palla.x,S.palla.y,l,"corner");return;}/* [7.913 A8] la deviazione in angolo */
      libero(clamp(S.palla.x-dirDi(l)*(3+rnd()*6),2,98),clamp(S.palla.y+(rnd()-0.5)*10,4,96));return;}
    ev("fuori",{chi:chi(P),x:+S.palla.x.toFixed(1),y:+S.palla.y.toFixed(1)});fuoriCampo(S.palla.x,S.palla.y,altro(l),"goal_kick");
  }
  function arrivoCross(){const p=S.poss;const l=p.lato;const R=p.ricevente!=null?g[p.ricevente]:null;
    const A=piuVicino(S.palla.x,S.palla.y,l,{noGk:true});const D=piuVicino(S.palla.x,S.palla.y,altro(l),{noGk:true});
    const att=(R&&attivo(R)&&hyp(R.x,R.y,S.palla.x,S.palla.y)<6)?R:(A&&A.d<6?A.p:null);
    const dif=(D&&D.d<4)?D.p:null;
    /* [diag] le spazzate stanno a 0,17 contro 17 vere, e l'unico punto che ne produce e' questo.
       Tre contatori per sapere QUALE dei tre pezzi manca, invece di tarare al buio: quante volte
       un cross arriva, quanto e' lontano il difensore piu' vicino, quante volte entra nel raggio. */
    ramo("spazz_arrivo");
    if(D){S.conta.spazzDist=(S.conta.spazzDist||0)+D.d;S.conta.spazzN=(S.conta.spazzN||0)+1;
      if(D.d<4)ramo("spazz_difVicino"); else if(D.d<8)ramo("spazz_dif4_8"); else ramo("spazz_difLontano");}
    else ramo("spazz_nessunDif");
    if(dif&&(!att||rnd()<0.5)){dif.x=S.palla.x;dif.y=S.palla.y;const corner=rnd()<(V2?K2.cornerSpazzata:0.30);const _lat=!corner&&rnd()<0.20;ev("spazzata",{chi:chi(dif),corner});if(corner)fuoriCampo(S.palla.x,S.palla.y,l,"corner");else if(_lat){/* [7.878] la spazzata finisce spesso in rimessa laterale */fuoriCampo(clamp(S.palla.x-dirDi(l)*(6+rnd()*10),6,94),S.palla.y,l,"throw");return;}else libero(clamp(S.palla.x-dirDi(l)*(14+rnd()*10),4,96),clamp(S.palla.y+(rnd()-0.5)*30,6,94));return;}
    if(att){att.x=S.palla.x;att.y=S.palla.y;if(!_eroeNonTira14(att)&&rnd()<((typeof window!=="undefined"&&window&&window.__CPM_NO_CROSS23)?0.62:((typeof window!=="undefined"&&window&&window.__CPM_NO_TESTA24)?0.24:0.16))){tira(att,{intent:"header"});return;}/* [7.987] 0,24 -> 0,16 insieme alla mira (sola, toglieva anche tiri in porta). Rosso __CPM_NO_TESTA24 *//* [24/09 POC] con cross mirati la conclusione di testa immediata scende 0,62 -> 0,38: spesso si controlla */tenuta(att,null);ev("ricezione",{chi:chi(att),kind:"cross"});return;}
    const gk=portiereDi(altro(l));if(hyp(gk.x,gk.y,S.palla.x,S.palla.y)<9){ev("presa",{gk:chi(gk)});gk.x=xDa(5,altro(l));gk.y=clamp(S.palla.y,42,58);tenuta(gk,null);return;}
    libero(S.palla.x,S.palla.y);
  }
  function tickLibero(sub){if(!sub){S.conta.libero++;S.poss.t++;}/* [7.898] sub: sotto-tick, solo la raccolta */
    const n=piuVicino(S.palla.x,S.palla.y,null,{noGk:true});const gk=piuVicino(S.palla.x,S.palla.y,null,{});
    let c=(gk&&gk.p.gk&&gk.d<4)?gk:n;
    if(S.richieste.turno){const w=piuVicino(S.palla.x,S.palla.y,S.richieste.turno,{noGk:true});if(w&&w.d<=5&&(!c||w.d<=c.d+2))c=w;}
    if(c&&c.d<=3.2){const P=c.p;if(P.team!==S.poss.lato){S.conta.contrasti++;ev("recupero",{chi:chi(P),x:+S.palla.x.toFixed(1),y:+S.palla.y.toFixed(1)});}P.x=S.palla.x-dirDi(P.team)*0.4;P.y=S.palla.y;tenuta(P,null);return;}
    if(!sub&&S.poss.t>=6&&c&&c.d<=4.5){c.p.x=S.palla.x;c.p.y=S.palla.y;tenuta(c.p,null);}
  }
  /* [7.999.27 scelta PO «rigore sempre, punizione se da tiro»] IL PIAZZATO DELL'EROE E' UNA SCENA. Il motore faceva calciare
     all'eroe rigori e punizioni senza scena (misurato: 0 rigori e 0 punizioni fra le scene di 6 partite). Ora, se il battitore e'
     l'eroe e il live lo chiede, il brain dichiara l'occasione con la sua origine e ASPETTA la scena col pallone sul punto (tetto 40
     passi: se la scena non si apre, calcia lui come prima). Il pallone fermo sul dischetto non genera tiri spuri. Rosso __CPM_NO_PIAZ27. */
  const _piaz27=(f,T,kind)=>{if(!T||!T.eroe||(!S.richieste.piazzati&&!(f&&f._o27&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_G139)))||S.scena||(typeof window!=='undefined'&&window&&window.__CPM_NO_PIAZ27))return false;
    if(!f._o27){f._o27=1;S.conta.occEroe=(S.conta.occEroe|0)+1;const l=T.team;const K=g.find(q=>q.gk&&q.team===altro(l)&&attivo(q))||null;
      ev("occasione_eroe",{chi:chi(T),zona:zonaDi(advDi(f.x,l),f.y),press:0,x:+f.x.toFixed(1),y:+f.y.toFixed(1),chiesto:null,attese:0,tipo:kind,origine:{kind,chi:chi(T),x:+f.x.toFixed(1),y:+f.y.toFixed(1)},finestra:false,liberi:0,cast:{ricevente:null,difensore:null,portiere:chi(K)}});return true;}
    if(f._o27<40||(f._acc94&&f._o27<400&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_C3D2))||(f._p191&&f._o27<f._p191&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_G191A))){f._o27++;return true;}return false;};/* [giro 191 PO-399] _p191: il PONTE — il live ha fatto suo il piazzato come fatto corrente ma non ha potuto inserirlo subito (tetto): il motore aspetta ancora fino al passo _p191 perche' la scena si apra al battito dopo *//* [giro 94 D2] _acc94: il live ha accettato la scena (inserita): il motore la aspetta, non calcia lui dopo 40 passi (tetto di sicurezza 400) */
  /* [giro 139] UN RIGORE GIA' OFFERTO ALLA SCENA NON LO CALCIA IL MOTORE PERCHE' LA RICHIESTA SI E' SPENTA. MISURATO (sonda-rigore-139,
     partita «k1d-11» seme 12, 2 su 2 identiche): rigore all'88', occasione d'eroe all'89'; il live spegne i piazzati dell'eroe dal 90'
     (origini(...,nx<=89)) e al battito del 90' inserisce la scena: ma nello stesso battito _piaz27 trovava la richiesta spenta e restituiva
     falso con 21 passi d'attesa su 40 → battuta+tiro dell'eroe nel motore (gol al 92') E poi la scena al 91' (gol): un rigore, due battute,
     due gol. La richiesta spenta vale per le offerte NUOVE; quella gia' fatta (_o27) segue la sua attesa (40 passi, 400 se la scena e'
     accettata). Rosso __CPM_NO_G139. */
  function _rig154(f,T,l){T.x=f.x-dirDi(l)*1.5;T.y=f.y;S.fermo=null;S.palla.x=f.x;S.palla.y=f.y;ev("battuta",{kind:"pen",chi:chi(T)});tira(T,{intent:"penalty"});}
  function tickFermo(){const f=S.fermo;S.poss.t++;f.t++;S.conta.fermo++;S.palla.x=f.x;S.palla.y=f.y;
    if(f.t<f.tot)return;
    const l=f.lato;S.poss.lato=l;
    const B0=f.batt!=null?g[f.batt]:null;if(B0&&attivo(B0)&&hyp(B0.x,B0.y,f.x,f.y)>5&&f.t<f.tot+3)return;/* il battitore sta ancora arrivando */
    if(f.kind==="throw"){const T=(B0&&attivo(B0))?{p:B0}:piuVicino(f.x,f.y,l,{noGk:true});if(!T){libero(f.x,f.y);return;}T.p.x=f.x;T.p.y=clamp(f.y,2,98);S.fermo=null;const R=scegliRicevente(T.p,{})||(piuVicino(f.x,f.y,l,{noGk:true,escl:T.p.i})||{}).p;ev("battuta",{kind:"throw",chi:chi(T.p)});if(R){S.palla.x=f.x;S.palla.y=f.y;passa(T.p,R,{sicuro:true,kind:"corto"});}else tenuta(T.p,null);return;}
    if(f.kind==="goal_kick"){const gk=portiereDi(l);gk.x=f.x;gk.y=f.y;S.fermo=null;ev("battuta",{kind:"goal_kick",chi:chi(gk)});S.palla.x=f.x;S.palla.y=f.y;const R=scegliRicevente(gk,{});if(R)passa(gk,R,{sicuro:true,kind:hyp(R.x,R.y,gk.x,gk.y)>26?"lancio":"corto"});else tenuta(gk,null);return;}
    if(f.kind==="corner"){const T=(B0&&attivo(B0))?{p:B0}:piuVicino(f.x,f.y,l,{noGk:true});if(!T){libero(f.x,f.y);return;}T.p.x=f.x;T.p.y=f.y;S.fermo=null;S.palla.x=f.x;S.palla.y=f.y;let R=null,bs=-1e9;for(const q of g){if(!mio(q,l)||q.i===T.p.i||q.gk)continue;const sc=advDi(q.x,l)-Math.abs(q.y-50)*0.5+(q.eroe?3:0)+_bonusCross26(q,l)+rnd()*5;if(sc>bs){bs=sc;R=q;}}ev("battuta",{kind:"corner",chi:chi(T.p)});cross(T.p,R,{corner:true});return;}
    if(f.kind==="pen"){const T=(B0&&attivo(B0))?B0:null;if(!T){libero(f.x,f.y);return;}if(T.eroe&&S.noPiaz94!=null&&(S.min|0)<S.noPiaz94&&!(typeof window!=="undefined"&&window&&window.__CPM_NO_C3D2)){S.fermo=null;const K94=portiereDi(altro(l));if(K94){S.palla.x=K94.x;S.palla.y=K94.y;tenuta(K94,null);}return;}/* [giro 94 D2] niente secondo rigore dell'eroe dopo quello giocato in scena */if(_piaz27(f,T,"rigore"))return;if(T.eroe&&_g154()){const _c154=piuVicino(f.x,f.y,l,{noGk:true,escl:T.i});if(_c154){S.conta.g154=(S.conta.g154|0)+1;return _rig154(f,_c154.p,l);}}/* [giro 154] fuori scena il rigore lo batte un compagno */T.x=f.x-dirDi(l)*1.5;T.y=f.y;S.fermo=null;S.palla.x=f.x;S.palla.y=f.y;ev("battuta",{kind:"pen",chi:chi(T)});tira(T,{intent:"penalty"});return;}
    /* punizione */
    const _tir27=advDi(f.x,l)>=78&&Math.abs(f.y-50)<=18;const _dPun=_battPun(f.x,f.y,l);if(_dPun)S.conta.pun=(S.conta.pun|0)+1;/* [giro PUN] senza il premio la punizione vicino all'area la batte il punizionista */const _H27=_tir27&&!_dPun&&S.richieste.piazzati&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_PIAZ27)?g.find(q=>q.eroe&&q.team===l&&attivo(q)):null;/* [7.999.27] dal limite, tirabile: la batte l'eroe */
    const T=(_dPun?{p:_dPun}:null)||(_H27?{p:_H27}:null)||((B0&&attivo(B0))?{p:B0}:piuVicino(f.x,f.y,l,{noGk:true}));if(!T){libero(f.x,f.y);return;}if(_tir27&&_piaz27(f,T.p,"punizione"))return;if(_tir27&&T.p.eroe&&_g154()){const _c154=piuVicino(f.x,f.y,l,{noGk:true,escl:T.p.i});if(_c154){S.conta.g154=(S.conta.g154|0)+1;T.p=_c154.p;}}/* [giro 154] fuori scena la punizione dal limite la batte un compagno */T.p.x=f.x-dirDi(l)*1.2;T.p.y=f.y;S.fermo=null;S.palla.x=f.x;S.palla.y=f.y;
    const adv=advDi(f.x,l);ev("battuta",{kind:"foul",chi:chi(T.p),adv:+adv.toFixed(0)});
    /* [24/09 POC — BRAIN] LA PUNIZIONE DAL LIMITE NON E' SEMPRE UN TIRO. Banco 10 partite: 87 tiri su 236 (37 %) erano punizioni
       dirette, perche' ogni fallo oltre 72 di avanzamento e centrale diventava tiro al 70 %. Ora il tiro diretto si prova solo da
       vicino e centrale (>= 78 e entro 18: 45 %), altrimenti la palla va in mezzo o si gioca corta. Rosso __CPM_NO_PUNIZ23. */
    const _p23=(typeof window!=='undefined'&&window&&window.__CPM_NO_PUNIZ23)?((adv>=72&&Math.abs(f.y-50)<=26)?0.7:0):((adv>=78&&Math.abs(f.y-50)<=18)?0.45:0);
    if(_p23>0&&rnd()<_p23){tira(T.p,{intent:"freekick"});return;}
    if(adv>=62&&rnd()<0.5){let R=null,bs=-1e9;for(const q of g){if(!mio(q,l)||q.i===T.p.i||q.gk)continue;const aq=advDi(q.x,l);if(aq<76&&!_bonusCross26(q,l))continue;const sc=aq+_bonusCross26(q,l)+rnd()*6;if(sc>bs){bs=sc;R=q;}}if(R){cross(T.p,R,{punizione:true});return;}}
    const R=scegliRicevente(T.p,{});if(R)passa(T.p,R,{sicuro:true});else tenuta(T.p,null);
  }
  function tickRete(){S.rete.t++;S.conta.rete++;S.poss.t++;if(S.rete.t>=2){const l=altro(S.rete.lato);S.rete=null;S.kickoff={lato:l,t:0};S.poss.stato="kickoff";S.poss.lato=l;S.poss.padrone=null;S.palla.x=50;S.palla.y=50;ev("centro",{lato:l});}}
  function tickKickoff(){const k=S.kickoff;k.t++;S.conta.kickoff++;S.poss.t++;S.palla.x=50;S.palla.y=50;S.poss.lato=k.lato;
    if(k.t<(k.hold||2))return;
    const l=k.lato;let A=null,B=null,da=1e9,db=1e9;for(const q of g){if(!mio(q,l)||q.gk)continue;const d=hyp(q.x,q.y,50,50);if(d<da){db=da;B=A;da=d;A=q;}else if(d<db){db=d;B=q;}}
    if(!A){libero(50,50);return;}
    if(hyp(A.x,A.y,50,50)>6&&k.t<5)return;
    if(cfg.brainLive&&typeof window!=='undefined'&&window&&window.__CPM_REC){try{const W=(window.__CPM_KO27=window.__CPM_KO27||[]);if(W.length<40)W.push({lato:k.lato,t:k.t,hold:k.hold||2,fuori:g.filter(q=>attivo(q)&&!q.gk&&(q.team===HOME?q.x>51:q.x<49)).length,eroe:[Math.round(g[HERO].x),Math.round(g[HERO].y)]});}catch(_e27){}}/* [giro 27] testimone alla BATTUTA, solo il motore della partita vera (il banco non passa brainLive): quanti di movimento nella meta' sbagliata */
    A.x=50-dirDi(l)*0.8;A.y=50;if(B&&hyp(B.x,B.y,50,50)<=8){B.x=50-dirDi(l)*3;B.y=53;}else B=null;
    S.poss.padrone=A.i;S.poss.stato="tenuta";ev("calcio_inizio",{chi:chi(A),lato:l});
    if(B)passa(A,B,{sicuro:true,kind:"appoggio"});else tenuta(A,null);
  }

  /* ---------- il movimento dei ventidue ---------- */
  function muoviTutti(){
    const _rj=()=>S._rjScena?S._rjScena():rnd();/* [23/09 POC B3] in scena le oscillazioni usano un generatore locale: il flusso della partita non dipende dal tempo di lettura */
    const st=S.poss.stato,l=S.poss.lato,d=dirDi(l);
    const bx=S.palla.x,by=S.palla.y;
    const padrone=S.poss.padrone!=null?g[S.poss.padrone]:null;
    const ric=S.poss.ricevente!=null?g[S.poss.ricevente]:null;
    /* inseguitore: il difendente piu' vicino alla palla; copertura: il secondo */
    let ins=null,cop=null,di=1e9,dc=1e9;
    if(st==="tenuta"||st==="volo"||st==="libero"){for(const q of g){if(!attivo(q)||q.gk)continue;if(st!=="libero"&&q.team===l)continue;if(st==="libero"&&S.richieste.turno&&q.team!==S.richieste.turno)continue;const dd=hyp(q.x,q.y,bx,by);if(dd<di){dc=di;cop=ins;di=dd;ins=q;}else if(dd<dc){dc=dd;cop=q;}}}
    S.inseguitore=ins?ins.i:null;
    /* appoggi: i due compagni piu' vicini al padrone, davanti a lui */
    /* [7.924 M1] IL SOSTEGNO SI FORMA MENTRE LA PALLA VIAGGIA, non dopo. Misurato: il sostegno esisteva solo con qualcuno che teneva il pallone (33 per cento del tempo) e il passaggio partiva subito dopo, quindi i compagni non facevano in tempo ad avvicinarsi — a 5 unita al minuto si spostano di mezza unita per battito. Ora il riferimento e il RICEVENTE quando la palla e in volo: i compagni si mettono a posto mentre arriva. */
    const _m924=!(typeof window!=='undefined'&&window.__CPM_NO924);
    const _rif924=padrone||((_m924&&st==="volo"&&S.poss.ricevente!=null)?g[S.poss.ricevente]:null);
    const app=[];if(_rif924&&(st==="tenuta"||(_m924&&st==="volo"))){const c=[];for(const q of g){if(!mio(q,l)||q.gk||q.i===_rif924.i)continue;if(q.eroe&&_l423())continue;/* [giro 423] l'eroe allargato dal mister non torna dentro a fare sostegno: misurato in partita vera (misura-423), con lui nel sostegno restava a 16-20 dal centro, senza a 26-28 */c.push({q,d:hyp(q.x,q.y,_rif924.x,_rif924.y)});}c.sort((a,b)=>a.d-b.d);for(let i=0;i<Math.min(_m924?3:2,c.length);i++)app.push(c[i].q);}
    const advB=advDi(bx,l);
    let marc6=null;if(_EG&&eroeAttivo&&g[HERO]&&attivo(g[HERO])){const H=g[HERO];let bd=1e9;for(const q of g){if(!attivo(q)||q.gk||q.team===H.team||(ins&&q.i===ins.i))continue;if(q.rl!=="DF"&&q.rl!=="MF")continue;const dd=hyp(q.x,q.y,H.x,H.y);if(dd<bd){bd=dd;marc6=q;}}}
    for(const p of g){if(!attivo(p))continue;
      if(p.i===S.poss.padrone&&st==="tenuta")continue;/* il padrone si muove solo con la conduzione */
      const sl=(!p.eroe&&p.rl==="AT"&&p.team===g[HERO].team&&_largo423()&&(slotDi(p).y-50)*_lato423()>=20)?SLOT_EROE:slotDi(p);/* [giro 345 PO-376] SCAMBIO DI POSIZIONE: mentre l'eroe si allarga, l'ala di quel lato taglia dentro al suo posto. Misurato senza scambio: gol della squadra -5,1 % su 1.000 partite (al centro non restava nessuno) */let tx,ty,v=4.5;
      const inPoss=(p.team===l)&&(st==="tenuta"||st==="volo"||st==="kickoff");
      const dp=dirDi(p.team);
      if(p.gk){tx=sl.x+dp*(inPoss?1.5:0);ty=50+(by-50)*0.18;v=2.5;}
      else{
        const _T5=TAT[p.team];
        const spinta=inPoss?clamp((advB-40)*(p.rl==="AT"?0.55:0.35)*(1+0.25*_T5.ment),-4,(p.rl==="AT"?26:14)):clamp((advDi(bx,p.team)-50)*0.30+(_T5.press<0?9:4)*_T5.press,-10+8*Math.min(0,_T5.press),4+5*Math.max(0,_T5.press));/* [7.999.5] chi pressa accorcia in avanti senza palla */
        tx=sl.x+dp*spinta+(bx-50)*0.35;
        /* [7.876 il campo e' largo quanto il campo] La squadra si SPOSTA verso il pallone mantenendo la
           forma, non COLLASSA sul pallone: con `sl.y+(by-sl.y)*0.22` ogni giocatore veniva tirato verso
           la y della palla, che parte da 50 e non esce mai — risultato misurato: pallone nel corridoio
           27-74 per il 95 % del tempo, rimesse laterali ZERO in 48 partite. Ora il blocco trasla
           (`(by-50)*0.30`) e le corsie restano: chi parte largo resta largo. */
        ty=50+(sl.y-50)*(inPoss?(1+0.25*_T5.amp):1)+(by-50)*0.30;/* [7.999.5] in possesso l'ampiezza allarga le corsie */
        if(!inPoss)tx+=dp*3.5*_T5.linea;/* [7.999.5] senza palla il blocco intero sale o scende con la linea (col pallone la posizione la decide l'azione) */
        if(p.rl==="DF"&&!inPoss){tx=sl.x+dp*Math.min(spinta,0)+(bx-50)*0.25+dp*8*_T5.linea;}
        /* [7.872] col gol decretato le punte di quel lato salgono al limite dell'area: il lancio ha un bersaglio */
        {const gr=S.richieste.gol;if(gr&&p.team===gr.lato&&p.rl==="AT"&&st!=="fermo"&&advDi(tx,p.team)<80){tx=xDa(80+(p.i%3)*2,p.team);ty=sl.y+(by-sl.y)*0.35;v=6;}}
        /* [23/09 POC — punto 4: IL BRAIN PORTA L'EROE DOVE NASCE L'OCCASIONE CHIESTA. Rosso __CPM_NO_B7POS] Misurato: senza questo,
           nessuna «conclusione» e nessuna «fascia» in 9 scene — l'eroe stava sempre al suo posto (x 60, y 50) e l'occasione nasceva
           sulla soglia della trequarti. Con la scena chiesta e la squadra in possesso, l'eroe senza palla va dove quel tipo nasce:
           in area (conclusione), largo sul suo lato (fascia), al limite (spalle), fra le linee o piu' indietro (costruzione). */
        {const tq=!_EG&&S.richieste.scenaEroe&&S.richieste.scenaTipo;
         if(tq&&p.eroe&&inPoss&&st!=="fermo"&&!(typeof window!=='undefined'&&window.__CPM_NO_B7POS)){
           if(tq==="conclusione"){tx=xDa(84,p.team);ty=50+(p.y>=50?6:-6);}
           else if(tq==="fascia"){tx=xDa(72,p.team);ty=p.y>=50?84:16;}
           else if(tq==="spalle"){tx=xDa(79,p.team);ty=50;}
           else if(tq==="fra-le-linee"){tx=xDa(68,p.team);ty=50+(p.y>=50?4:-4);}
           else if(tq==="costruzione"){tx=xDa(46,p.team);ty=p.y;}
           v=6;}}
        /* [giro 345 PO-376, decisione PO 22/11 «B: riaccendo lo spostamento». Rosso __CPM_NO_G345] MISURATO (giro 324: 1 scena di fascia su
           66 in 12 partite vere; banco fasce-345, 2.000 partite: 10 occasioni «fascia» su 10.049, 1 richiesta «fascia» esaudita su
           1.788): il blocco qui sopra e' spento da «l'eroe dal gioco» (_EG, 7.999.6) e l'eroe resta al suo posto (x 60, y 50), che dal
           centro si scosta al massimo di 15 contro i 22 che la scena «fascia» chiede. Riacceso per la SOLA richiesta «fascia» nella
           partita vissuta: con la squadra in possesso l'eroe senza palla si allarga sul lato deciso all'apertura della richiesta
           (il lato del pallone in quel momento: una lettura, nessun sorteggio, la partita resta riproducibile) e ci resta finche'
           la richiesta e' aperta. Parte 11' dopo l'ultima occasione (la prossima puo' arrivare dai 13'-16' di
           _occV2Pronta): prima starebbe largo a vuoto. Guardiano fasce-345. */
        if(_largo423()&&p.eroe&&st!=="fermo"){/* [giro 423] anche l'eroe allargato dalla scheda del mister */const _lt=_lato423();
          if(inPoss){tx=xDa(72,p.team);ty=_lt>0?84:16;v=V345;}
          else{ty=_lt>0?78:22;v=Math.max(v,V345-3);}}/* senza palla tiene la corsia larga alla sua altezza di sempre: da (60,50) alla fascia sono 36 unita', e tornando al centro a ogni palla persa non ci arrivava mai (misurato: 7 richieste esaudite su 1.828) */
        /* [7.883 v2 — L'AREA LA RIEMPIE CHI STA DAL LATO OPPOSTO AL PALLONE.
           MISURATO al banco (16 partite): cross in gioco aperto 0,38 a partita. La condizione che il
           motore richiede (portatore avanzato e largo) ricorre 2,81 volte a partita, ma in 27 casi su
           45 (60 %) non c'e' un compagno dentro il corridoio centrale a >= 78. La causa e' la
           traslazione della 7.876: con la palla larga il blocco SEGUE la fascia invece di attaccare i
           pali. Qui si muove SOLO chi parte dal lato opposto al pallone: il lato della palla resta
           intatto e l'area si riempie dal lato cieco, come nel calcio vero.
           ⚠️ LEZIONE DELLO STRUMENTO, prima delle cifre: la prima tornata di misure sorteggiava i gol
           decretati con Math.random(), e due corse DELLO STESSO codice davano 0,50 e 0,19 cross in
           gioco aperto. Su quel rumore avevo revocato la v1 (area riempita da entrambi i lati)
           attribuendole di svuotare la fascia: con la sonda resa ripetibile (seme fisso) e 48 partite
           la v1 NON svuota niente (la condizione resta 3,21 contro 3,15) e non peggiora i cross
           (0,35 contro 0,31). Quella revoca era sbagliata, e la sua spiegazione pure.
           MISURE APPAIATE, 48 partite, sonda ripetibile — cross in gioco aperto · condizione · occasioni
           senza ricevente:  rosso 0,31 · 3,15 · 58 %   |   v1 0,35 · 3,21 · 49 %   |   v2 0,48 · 3,19 · 43 %. */
        {const _no883=(typeof window!=='undefined'&&window&&window.__CPM_NO883);
         const _oppo=(by>50)?(sl.y<=50):(sl.y>=50);
         if(!_no883&&inPoss&&st!=="fermo"&&advB>=70&&Math.abs(by-50)>=20&&_oppo&&(p.rl==="AT"||p.rl==="MF")){
           const _po=(p.rl==="AT")?{a:85,y:(by>50?44:56)}:{a:80,y:50};
           /* [7.939 — CHI ATTACCA L'AREA CI ARRIVA PRIMA CHE FINISCA L'AZIONE. Sbloccata dal PO il 17/09]
              MISURATO: il portatore e' avanzato E largo 33,5 volte a partita, ma in 17,9 casi su 18,1 il cross
              muore perche' in area non c'e' nessuno; i cross riusciti sono 0,20 contro 15 veri. La regola
              della 7.883 manda gia' in area chi sta dal lato cieco, ma ci andava a `v=6`, cioe' 6 unita' al
              MINUTO: 0,55 per battito, e per le 25 unita' che separano un trequartista dal secondo palo
              servirebbero 45 battiti mentre un'azione ne dura due o tre.
              Era ferma dal 17/09 perche' accendeva il guardiano «un pallone, un padrone». Il guardiano aveva
              ragione, ma per un altro motivo: misurava a una decisione al minuto una partita che se ne gioca
              undici. Sistemato quello (7.938) e tolto il teletrasporto del battitore, il tetto vero e' 12
              unita' PER BATTITO — 2,2 m/s — e la corsa in area ci sta sotto: 11 u/battito, 2,0 m/s. */
           const _v939=(typeof window!=='undefined'&&window&&window.__CPM_NO939)?6:Math.min(60,12/(S.dt||1));/* [7.939 v2] META' della corsa massima: a 121 il pallone restava senza padrone il 57 % del tempo e la banda del guardiano ne chiede almeno il 60 — quella soglia non e' fra quelle che il PO ha autorizzato a toccare */
           if(advDi(tx,p.team)<_po.a-2){tx=xDa(_po.a,p.team);ty=_po.y;v=_v939;}}}
        /* [7.945 — SUL CROSS I DIFENSORI ATTACCANO IL PALLONE. Rosso __CPM_NO945]
           Le spazzate stavano a 0,17 contro 17 vere, e non per una taratura: l'unico punto che ne produce
           chiede un difensore entro 4 unita' dal pallone, e MISURATO (30 partite) su 12,40 cross che
           arrivano in 10,77 — l'87 % — il difensore piu' vicino sta oltre 8 unita'. Cioe' in area non
           difendeva nessuno: la 7.883 e la 7.939 mandano in area gli ATTACCANTI, la squadra che difende no.
           Nel calcio vero, quando il cross parte, i centrali attaccano il punto dove cade il pallone.
           Qui i DUE difensori piu' vicini al punto d'arrivo ci vanno, con lo stesso passo concesso alla
           corsa in area (meta' del tetto del guardiano «un pallone, un padrone»), e solo mentre un cross
           e' davvero in volo verso la nostra meta' campo. */
        if(!(typeof window!=='undefined'&&window&&window.__CPM_NO945)&&st==="volo"&&S.poss.tipo==="cross"
                &&p.team!==l&&!p.gk&&S.poss.a&&advDi(S.poss.a.x,p.team)<=30){
          const _bx=S.poss.a.x,_by=S.poss.a.y;
          let _rango=0;for(const q of g){if(q.team!==p.team||q.gk||!attivo(q)||q.i===p.i)continue;
            if(hyp(q.x,q.y,_bx,_by)<hyp(p.x,p.y,_bx,_by))_rango++;}
          if(_rango<2){const _v945=(typeof window!=='undefined'&&window&&window.__CPM_NO945)?4.5:Math.min(60,12/(S.dt||1));
            tx=_bx;ty=_by;v=_v945;}
        }
      }
      if(st==="fermo"&&S.fermo&&S.fermo.batt===p.i){const f=S.fermo;tx=f.x-dp*(f.kind==="pen"?1.5:0.8);ty=f.kind==="corner"?f.y:f.y;
        /* [7.938 — CHI VA A BATTERE CI VA COI PIEDI] MISURATO alla cadenza vera (5 partite, 11 battiti al
           minuto): 54 salti oltre 12 unita' per battito, il piu' lungo 53,8u — mezzo campo — e TUTTI nel
           battito in cui si batte un piazzato. La causa non e' il possesso: e' che il battitore designato si
           avvicinava alla palla a 8 unita' al MINUTO, cioe' 0,73 per battito, e con uno o tre battiti di
           attesa ne copriva due; il resto glielo faceva fare `T.p.x=f.x` alla battuta, di colpo. Nel campo
           2D il PO lo vede come un teletrasporto. Ora corre: il passo resta sotto le 12 unita' per battito
           in ogni regime (a dt=1, il banco di test/logic, vale esattamente 12), quindi il metro «i passi
           sono umani» non si tocca — si rispetta. */
        v=Math.min(121,12/(S.dt||1));}
      else if(st==="fermo"&&S.fermo){const f=S.fermo;
        if(f.kind==="corner"||f.kind==="pen"){const atk=(p.team===f.lato);const gx=xDa(f.kind==="pen"?89:92,f.lato);const k=p.i%11;
          if(f.kind==="pen"){if(p.gk){tx=xDa(3,altro(f.lato))===p.x?p.x:(p.team===f.lato?slotDi(p).x:xDa(2,altro(f.lato)));ty=50;}else{tx=xDa(80,f.lato)+(k%2)*dirDi(f.lato)*-2;ty=18+(k%10)*6.4;}}
          else if(!p.gk){if(atk){if(k<=5){tx=gx-dirDi(f.lato)*(2+(k%4)*2);ty=36+(k%4)*9;}else{tx=xDa(66,f.lato);ty=30+(k%4)*12;}}else{if(k<=6){tx=gx+dirDi(f.lato)*(1+(k%6)*1.2);ty=32+(k%6)*7;}else{tx=xDa(70,f.lato);ty=34+(k%3)*12;}}}
          v=6;}
        /* [7.891] LA PUNIZIONE VICINO ALLA PORTA HA IL SUO SCHIERAMENTO (prima solo corner e rigore): muro
           di quattro a 9,15u sulla linea palla-porta, linea difensiva davanti all'area, tre attaccanti al
           limite, i compagni del battitore dietro la palla. Deterministico (k = indice mod 11). */
        else if(f.kind==="foul"&&!p.gk&&advDi(f.x,f.lato)>=62){const atk=(p.team===f.lato);const gx=xDa(100,f.lato);
          const ddx=gx-f.x,ddy=50-f.y,dd=Math.hypot(ddx,ddy)||1,ux=ddx/dd,uy=ddy/dd;const k=p.i%11;const advF=advDi(f.x,f.lato);
          if(atk){if(k<=2){tx=f.x-dirDi(f.lato)*(3+k*2);ty=f.y+(k-1)*6;}
            else if(k<=6){tx=xDa(Math.min(advF+10,92),f.lato);ty=30+(k-3)*13;}
            else{tx=xDa(Math.max(advF-14,45),f.lato);ty=30+(k-7)*13;}}
          else{if(k<=3){const wx=f.x+ux*9.15,wy=f.y+uy*9.15,px=-uy,py=ux;tx=wx+px*(k-1.5)*1.6;ty=wy+py*(k-1.5)*1.6;}
            else if(k<=7){tx=xDa(Math.min(advF+14,94),f.lato);ty=34+(k-4)*8;}
            else{tx=xDa(Math.min(advF+6,90),f.lato);ty=25+(k-8)*25;}}
          tx=clamp(tx,2,98);ty=clamp(ty,3,97);v=6;}
      }
      /* [7.999.6] IL MARCATORE DELL'EROE: il difensore avversario piu' vicino si mette fra lui e la propria porta; stretto (2,5u)
         se l'eroe e' piu' forte della squadra avversaria di almeno 5, largo (5u) altrimenti */
      if(_EG&&marc6&&p.i===marc6.i&&p.i!==S.poss.padrone){const H=g[HERO];const dh=dirDi(H.team);const stretto=((+(cfg.eroe&&cfg.eroe.ovr)||forza.home)-forza[p.team])>=5;tx=H.x+dh*(stretto?2.5:5);ty=H.y+(50-H.y)*0.1;v=stretto?6:5;}
      if(st==="volo"&&ric&&p.i===ric.i){tx=S.poss.a.x-dp*0.4;ty=S.poss.a.y;v=6;}
      else if((st==="tenuta"||st==="libero")&&ins&&p.i===ins.i){if(st==="tenuta"){tx=bx-d*3;ty=by;}else{tx=bx;ty=by;}v=5.5*(1+0.25*TAT[p.team].press);}
      else if(st==="volo"&&S.poss.icpt!=null&&p.i===S.poss.icpt){tx=S.poss.da.x+(S.poss.a.x-S.poss.da.x)*S.poss.icptA;ty=S.poss.da.y+(S.poss.a.y-S.poss.da.y)*S.poss.icptA;v=6;}
      else if(st==="volo"&&ins&&p.i===ins.i&&S.poss.tipo!=="tiro"){tx=S.poss.a.x;ty=S.poss.a.y;v=5;}
      else if((st==="tenuta"||st==="volo")&&cop&&p.i===cop.i){const gx=xDa(6,p.team);tx=bx+(gx-bx)*0.35;ty=by+(50-by)*0.4;v=5;}
      else if(app.indexOf(p)>=0&&_rif924){const k=app.indexOf(p);const R=_rif924;/* [7.924 M1] tre uomini a sostegno invece di due, a 7-17 unita invece di 12-24, e con le GAMBE per arrivarci: 9 unita al minuto restano sotto il tetto di 12 del guardiano, con margine: a 11 il guardiano si accendeva a volte si e a volte no (14,3u), perche il passo dipende anche dal jitter e dalla sequenza dei dadi, e un guardiano che passa a seconda del seme non e un guardiano `un pallone, un padrone`, che a 22 si e acceso: il tetto e spedito, non lo si alza per far passare una modifica. */tx=R.x+d*(_m924?(7+k*5):(12+k*6));ty=R.y+(k===0?-1:1)*((_m924?7:12)+_rj()*(_m924?4:6))*(R.y>50?1:-1)*(k===0?-1:1);v=_m924?9:5;}
      if(st==="kickoff"){const k=S.kickoff;if(p.gk){tx=sl.x;ty=50;}else{const casa=p.team===HOME;tx=casa?Math.min(sl.x,46):Math.max(sl.x,54);ty=sl.y;if(p.team===k.lato){const c=[];for(const q of g){if(!mio(q,k.lato)||q.gk)continue;c.push({q,d:hyp(q.x,q.y,50,50)});}c.sort((a,b)=>a.d-b.d);if(c[0]&&c[0].q.i===p.i){tx=50-dp*0.8;ty=50;}else if(c[1]&&c[1].q.i===p.i){tx=50-dp*3;ty=53;}}}v=8;}
      if(st==="rete"){v=1.2;}
      tx=clamp(tx,2,98);ty=clamp(ty,3,97);
      if(p.gk){tx=clamp(tx,p.team===HOME?2:88,p.team===HOME?12:98);ty=clamp(ty,30,70);}
      const _dt898=S.dt||1;v*=_dt898;/* [7.898] la corsa del minuto si compie in frazioni */
      const dx=tx-p.x,dy=ty-p.y,dd=Math.hypot(dx,dy);
      const jx=(_rj()-0.5)*0.3*_dt898,jy=(_rj()-0.5)*0.3*_dt898;
      if(dd<=v){p.x=clamp(tx+jx,2,98);p.y=clamp(ty+jy,3,97);}
      else{p.x=clamp(p.x+dx/dd*v+jx,2,98);p.y=clamp(p.y+dy/dd*v+jy,3,97);}
    }
    /* anti-ammucchiata: due compagni mai a meno di 2,2u */
for(let a=0;a<g.length;a++){const p=g[a];if(!attivo(p)||p.gk)continue;for(let b=a+1;b<g.length;b++){const q=g[b];if(!attivo(q)||q.gk||q.team!==p.team)continue;const dd=hyp(p.x,p.y,q.x,q.y);if(dd<2.2&&dd>0.001){const push=(2.2-dd)/2;const ux=(q.x-p.x)/dd,uy=(q.y-p.y)/dd;if(q.i!==S.poss.padrone){q.x=clamp(q.x+ux*push,2,98);q.y=clamp(q.y+uy*push,3,97);}if(p.i!==S.poss.padrone){p.x=clamp(p.x-ux*push,2,98);p.y=clamp(p.y-uy*push,3,97);}}}}
    if(padrone&&st==="tenuta"){S.palla.x=clamp(padrone.x+d*0.5,0,100);S.palla.y=padrone.y;}
  }

  /* [7.898 A2 v3] il portatore compie il resto del passo di conduzione deciso al primo sotto-tick del minuto */
  function avanzaCond(){const c=S.cond;if(!c)return;const P=S.poss.padrone!=null?g[S.poss.padrone]:null;if(!P||S.poss.stato!=="tenuta"){S.cond=null;return;}
    const dx=c.tx-P.x,dy=c.ty-P.y,dl=Math.hypot(dx,dy);const st=Math.min(dl,c.v*(S.dt||1));if(dl>1e-9){P.x=clamp(P.x+dx/dl*st,3,97);P.y=clamp(P.y+dy/dl*st,4,96);}
    if(st>=dl-1e-6)S.cond=null;S.palla.x=clamp(P.x+dirDi(P.team)*0.5,0,100);S.palla.y=P.y;}

  /* ---------- API ---------- */
  function tick(ctx){ctx=ctx||{};const _dt=(ctx.dt>0&&ctx.dt<1)?+ctx.dt:1;S.dt=_dt;
    if(S.pend389&&!S.scena)_fischia389();/* [giro 389] il fallo cercato in scena si fischia alla ripresa del gioco */
    /* [7.914.0] il possesso e' tempo, non eventi: si accumula qui, dove si sa chi ha la palla */
    try{const _s=S.poss.stato;if((_s==='tenuta'||_s==='volo')&&S.tab[S.poss.lato])S.tab[S.poss.lato].possesso+=_dt;}catch(_e){}/* dec: il chiamante puo' dire quale chiamata decide (il live: il battito del minuto); senza, decide la fase */const _dec=(ctx.dec!=null)?!!ctx.dec:!(S.fase>1e-9);if(ctx.dec)S.fase=0;
    /* [7.987 — UN TETTO UNICO AL PASSO, a fine battito] test:logic «i passi sono umani» e' andato rosso due volte (12,7u nella 7.984,
       12,35u qui) perche' nello stesso battito un giocatore puo' essere mosso da piu' routine (pilota generale, corse programmate,
       posizionamenti del piazzato) e i tetti erano per routine, non per uomo. Ora, chiunque l'abbia mosso, nessuno si sposta piu' di
       11,5u per battito (1/11 di minuto; il tetto scala con dt). Rosso __CPM_NO_PASSO24. */
    const _cap24=!(typeof window!=='undefined'&&window&&window.__CPM_NO_PASSO24);const _p0x=_cap24?g.map(q=>q.x):null,_p0y=_cap24?g.map(q=>q.y):null;
    const _fine=()=>{if(_cap24){const _cap=11.5*11*_dt;for(let i=0;i<g.length;i++){const q=g[i];const ex=q.x-_p0x[i],ey=q.y-_p0y[i],ed=Math.hypot(ex,ey);if(ed>_cap){q.x=_p0x[i]+ex/ed*_cap;q.y=_p0y[i]+ey/ed*_cap;}}}
      S.fase+=_dt;if(S.fase>=1-1e-9)S.fase=0;const out=S.eventi;S.eventi=[];return out;};
    /* [7.898 A2 v3] SOTTO-TICK (fase>0): nessuna decisione, nessun contatore; solo la fisica del minuto in corso */
    if(!_dec){if(ctx.min!=null)S.min=ctx.min|0;S.arco=null;if(S.scena)return[];
      const st=S.poss.stato;
      if(st==="volo")muoviVolo();else if(st==="libero")tickLibero(true);else if(st==="tenuta")avanzaCond();else if(st==="fermo"&&S.fermo){S.palla.x=S.fermo.x;S.palla.y=S.fermo.y;}
      muoviTutti();
      if(S.poss.stato==="tenuta"&&S.poss.padrone!=null){const P=g[S.poss.padrone];S.palla.x=clamp(P.x+dirDi(P.team)*0.5,0,100);S.palla.y=P.y;}
      return _fine();}
    S.tick++;S.cond=null;if(ctx.min!=null)S.min=ctx.min|0;S.arco=null;if(S.richieste.s259&&S.min>=S.richieste.s259.fino)_fine259();/* [PO-259] l'effetto della scheda scade *//* [diag] quanti tick con una richiesta pendente: per leggere in browser cio' che il banco non vede */if(S.richieste.gol)S.conta.golReqTick=(S.conta.golReqTick|0)+1;if(S.richieste.turno)S.conta.turnoReqTick=(S.conta.turnoReqTick|0)+1;if(S.richieste.verso)S.conta.versoTick=(S.conta.versoTick|0)+1;if(S.scena)S.conta.scenaTick=(S.conta.scenaTick|0)+1;
    if(S.scena&&S._scenaAuto138!=null&&((S.min|0)-S._scenaAuto138)>=2){S.scena=false;S._scenaAuto138=null;}/* [7.999.138] rete: se la scena dichiarata non si apre, il motore riparte */
    if(S.scena){S.conta.scena++;return[];}
    if(S.richieste.gol&&S.richieste.gol.lato!==S.poss.lato){const gr=S.richieste.gol;gr.t=(gr.t|0)+1;if(!S.richieste.turno)S.richieste.turno=gr.lato;
      if(S.poss.stato==="tenuta"&&S.poss.padrone!=null&&S.poss.t>=1){const P=g[S.poss.padrone];if(P&&!P.gk){perdi(P);}}}
    /* tetto duro del decreto: al nono tick il gol entra da dove sta la palla (a fine partita non puo' restare appeso) */
    if(S.richieste.gol&&(S.richieste.gol.t|0)>=9&&S.poss.stato!=="rete"&&S.poss.stato!=="kickoff"&&!S.scena){const gr=S.richieste.gol;const W=piuVicino(S.palla.x,S.palla.y,gr.lato,{noGk:true,escl:_g154()?HERO:null});/* [giro 154] il gol decretato non lo chiude l'eroe fuori scena */if(W&&S.poss.stato!=="volo"){if(S.poss.padrone!==W.p.i){W.p.x=clamp(S.palla.x-dirDi(gr.lato)*0.4,2,98);W.p.y=S.palla.y;S.fermo=null;tenuta(W.p,null);}S.poss.t=2;gr.t=Math.max(gr.t,9);
      const zW=zonaDi(advDi(W.p.x,gr.lato),W.p.y);const M=(zW==="area"||zW==="limite"||zW==="trequarti")?null:piuAvanzato(gr.lato,W.p.i);
      if(M&&advDi(M.x,gr.lato)>=advDi(W.p.x,gr.lato)+6&&hyp(M.x,M.y,W.p.x,W.p.y)>=5){S.conta.rami.lancioTetto=(S.conta.rami.lancioTetto|0)+1;passa(W.p,M,{kind:"lancio",sicuro:true});}/* [7.872] anche al tetto: prima il lancio in avanti, il tiro al tick dopo da dove arriva */
      else tira(W.p);muoviTutti();return _fine();}}
    const st=S.poss.stato;
    if(st==="rete")tickRete();
    else if(st==="kickoff")tickKickoff();
    else if(st==="fermo")tickFermo();
    else if(st==="volo")muoviVolo();
    else if(st==="libero")tickLibero();
    else decidiTenuta();
    muoviTutti();
    if(S.poss.stato==="tenuta"&&S.poss.padrone!=null){const P=g[S.poss.padrone];S.palla.x=clamp(P.x+dirDi(P.team)*0.5,0,100);S.palla.y=P.y;}
    return _fine();}
  /* [PO-259] fine dell'effetto della scheda: la tattica torna quella di partenza, la voglia di tirare della scelta si azzera */
  /* [PO-259] IL RISCHIO DICHIARATO E' VERO. Misurato al banco prima di queste righe (prima stesura delle opzioni, contro la stessa partita senza
     scelta): «spingere» dava +22% di tiri e -14% di tiri SUBITI, cioe' una scelta senza prezzo (il pressing toglie il pallone all'avversario e basta). Quando la scheda alza la linea (o il pressing) della
     squadra dell'eroe, l'avversario che arriva alla conclusione trova lo spazio alle spalle: tira piu' volentieri e da posizioni migliori,
     in proporzione a quanto la scelta ha alzato la squadra. Solo mentre l'effetto della scheda e' vivo. Valori di progetto tarati al banco
     (schede-259 parte B, RAPPORTO-giro28), non da una fonte. */
  const K259={tiro:1.2,xg:1.2,press:0.33,contro:0.9,cerca:14};/* [giro 44 PO-226] cerca: quanto i compagni cercano l'eroe dopo «la risolvo io» */
  /* [giro 44 PO-226 — rosso __CPM_NO_PROM44] LA SQUADRA CERCA L'EROE. Misurato (misura-226, base 171): dopo una scelta «eroe» l'occasione dell'eroe nel
     motore e' arrivata 0 volte su 6 nei 5' del racconto e il prossimo highlight 1 su 6: la scelta accorciava solo l'ATTESA fra due occasioni (gap), ma
     l'occasione nasce quando l'eroe ha palla nell'ultimo terzo, e se i compagni non gliela danno l'attesa non conta (sonda: finestra aperta dal 60'
     al 92', zero palloni utili). Finche' l'occasione promessa non arriva, nel punteggio del passaggio l'eroe vale K259.cerca in piu': e' il prezzo
     dichiarato sulla scheda («tutto passa da te: i compagni tirano meno»). */
  const _cerca44=()=>(S.richieste.s259&&S.richieste.s259.cerca&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_PROM44))?K259.cerca:0;
  function _esp259(lt){const R=S.richieste.s259;if(!R||lt!==AWAY)return 0;const T=TAT[HOME];return Math.max(0,T.linea-R.base.linea)+K259.press*Math.max(0,T.press-R.base.press);}
  function _fine259(){const R=S.richieste.s259;if(!R)return;const T=TAT[HOME];T.press=R.base.press;T.linea=R.base.linea;T.diretto=R.base.diretto;if(R.att)S.richieste.att226[HOME]=0;S.richieste.s259=null;}
  const chiedi={
    origini(on,gap,piaz){S.richieste.origini=!!on;S.richieste.gap26=(gap|0)||6;S.richieste.piazzati=!!piaz;},/* [7.999.27] piaz: il live vuole la scena dei rigori e delle punizioni dal limite dell'eroe *//* [7.999.26] SOLO il live: il brain dichiara le occasioni dell'eroe con un'origine (cross, angolo, punizione in mezzo) anche fuori dalle finestre di scena */
    gol(lato){if(V2)return;S.richieste.gol={lato:lato===AWAY?AWAY:HOME,t:0};S.richieste.verso=null;},
    /* [7.879] LA SCENA DELL'EROE SI CHIEDE, NON SI IMPONE. Il live match dice «fra poco tocca a lui»:
       il motore porta il pallone all'eroe con le sue regole (il compagno lo sceglie come ricevente) e
       quando ce l'ha davvero emette `occasione_eroe`. La scena si apre SU QUEL FATTO, non su un minuto. */
    /* [23/09 POC — B3: IN SCENA I VENTIDUE LI MUOVE IL BRAIN. Direttiva PO «render 3D da motore unico». Rosso lato live __CPM_NO_B3MUOVI]
       Durante gli highlight il motore era fermo e i ventidue li muoveva uno scrittore del live (pressing a orologio). Qui il brain
       fa un passo del SUO posizionamento (`muoviTutti`) con la palla tenuta dall'eroe, partendo dalle posizioni attuali in campo
       (continuita'), con un generatore LOCALE a seme di scena (il flusso della partita non si sposta), e poi ripristina lo stato
       del possesso: la scena non cambia la partita, ne muove solo i corpi. */
    scenaMuovi(o){o=o||{};const salva={padrone:S.poss.padrone,stato:S.poss.stato,lato:S.poss.lato,ricevente:S.poss.ricevente,dt:S.dt,px:S.palla.x,py:S.palla.y,ins:S.inseguitore};
      /* [v2] MISURATO (match-sequence): anche ripristinando il possesso la partita divergeva dalla riga 19 — muoviTutti modifica i giocatori del motore, e quanti passi avvengono dipende dal tempo reale della scena. Ora l'intero stato dei giocatori si fotografa e si rimette com'era: la scena muove i CORPI, non la partita. */
      const _foto=g.map(q=>q?Object.assign({},q):q);
      try{let seme=((o.seme>>>0)||1)>>>0;S._rjScena=()=>{seme=(Math.imul(seme,1664525)+1013904223)>>>0;return seme/4294967296;};
        if(o.gioc&&o.gioc.length){for(let i=0;i<Math.min(21,o.gioc.length);i++){const q=o.gioc[i];if(q&&q.x!=null&&g[i]){g[i].x=clamp(+q.x,2,98);g[i].y=clamp(+q.y,3,97);}}}
        const H=g[HERO];if(o.eroe&&o.eroe.x!=null){H.x=clamp(+o.eroe.x,2,98);H.y=clamp(+o.eroe.y,3,97);}
        S.poss.padrone=HERO;S.poss.lato=H.team;S.poss.stato='tenuta';S.poss.ricevente=null;S.dt=Math.max(0.05,Math.min(1,+o.dt||0.3));
        S.palla.x=o.palla&&o.palla.x!=null?+o.palla.x:H.x;S.palla.y=o.palla&&o.palla.y!=null?+o.palla.y:H.y;
        const _np=Math.max(1,Math.min(12,(o.passi|0)||1));for(let k=0;k<_np;k++)muoviTutti();/* [v3] posizioni = funzione pura di (partenza, passi): la scena converge e non dipende dal tempo reale */
        return g.slice(0,21).map(q=>({x:+q.x.toFixed(2),y:+q.y.toFixed(2)}));
      }catch(_e){return null;}
      finally{for(let i=0;i<g.length;i++){if(g[i]&&_foto[i]){for(const k in g[i])if(!(k in _foto[i]))delete g[i][k];Object.assign(g[i],_foto[i]);}}S.poss.padrone=salva.padrone;S.poss.stato=salva.stato;S.poss.lato=salva.lato;S.poss.ricevente=salva.ricevente;S.dt=salva.dt;S.palla.x=salva.px;S.palla.y=salva.py;S.inseguitore=salva.ins;S._rjScena=null;}},
    scenaEroe(on,tipo){if(on&&typeof window!=='undefined'&&window&&window.__CPM_COLL_NOSCENA202)on=false;/* [7.999.131 collaudo PO-202, solo sonda] */if(on&&S.richieste.l423&&S.richieste.l423.fascia&&!_no423()){S.richieste.l423.fascia=false;if(S.w423&&!S.w423.richiesta)S.w423.richiesta={min:S.min|0,tipo:"fascia",chiesto:tipo||null};tipo="fascia";}/* [giro 423 PO-642] la prossima richiesta dopo «Seguo le indicazioni» e' «fascia» */S.richieste.scenaEroe=!!on;S.richieste.scenaTipo=on?(tipo||null):null;S.richieste.scenaAttese=0;S.richieste.lato345=null;S.richieste.t345=null;if(!on)S.conta.occEroe=0;},/* [23/09 POC] il live puo' chiedere un TIPO di occasione */
    urgenza(){if(S.richieste.gol)S.richieste.gol.t=Math.max(S.richieste.gol.t|0,9);},
    turno(lato){const l=lato===AWAY?AWAY:HOME;if(S.poss.lato!==l)S.richieste.turno=l;},
    verso(o){S.richieste.verso=o?{x:clamp(+o.x||50,2,98),y:clamp(+o.y||50,3,97)}:null;if(o&&o.lato)chiedi.turno(o.lato);},
    atteggiamento(lato,v){S.richieste.att[lato===AWAY?AWAY:HOME]=clamp(+v||0,-1,1);},
    ordine226(lato,v){S.richieste.att226[lato===AWAY?AWAY:HOME]=clamp(+v||0,-1,1);},/* [PO-226] separato da atteggiamento(): il live lo riscrive a ogni minuto dal punteggio */
    /* [PO-259 — rosso __CPM_NO_SCHEDE259, chi chiama e' solo il sistema nuovo] la scelta della scheda tocca la TATTICA della squadra dell'eroe
       (pressing, linea, gioco diretto) per un tempo dichiarato e l'attesa della prossima occasione dell'eroe; alla scadenza tutto torna com'era */
    scelta259(o){o=o||{};_fine259();const T=TAT[HOME];const base={press:T.press,linea:T.linea,diretto:T.diretto};
      T.press=clamp(T.press+(+o.press||0),-1,1);T.linea=clamp(T.linea+(+o.linea||0),-1,1);T.diretto=clamp(T.diretto+(+o.diretto||0),-1,1);
      S.richieste.s259={base,gap:(o.gap|0),fino:(o.fino|0)||999,att:(o.att!=null),cerca:!!o.cerca};
      /* [giro 423 PO-642 — rosso __CPM_NO_G423] «Seguo le indicazioni» della scheda eroe_marcato: l'eroe si allarga per o.largo minuti dal
         SUO lato (lettura della posizione, nessun sorteggio) e la richiesta d'occasione — quella aperta adesso, o la prossima — diventa
         «fascia». Ogni scelta nuova cancella la precedente. Testimone S.w423. */
      S.richieste.l423=null;
      if((o.largo|0)>0&&!_no423()){const H=g[HERO];const lato=H&&Math.abs(H.y-50)>=1?(H.y>=50?1:-1):(S.palla.y>=50?1:-1);
        S.richieste.l423={da:S.min|0,fino:(S.min|0)+(o.largo|0),lato,fascia:true};S.w423={scelta:S.min|0,fino:(S.min|0)+(o.largo|0),lato,richiesta:null};
        if(S.richieste.scenaEroe){S.richieste.scenaTipo="fascia";S.richieste.t345=null;S.richieste.l423.fascia=false;S.w423.richiesta={min:S.min|0,tipo:"fascia",aperta:true};}}},
    eroe(on){eroeAttivo=!!on;_trasc67(eroeAttivo);if(!eroeAttivo&&S.poss.padrone===HERO){libero(S.palla.x,S.palla.y);}if(!eroeAttivo&&S.poss.ricevente===HERO)S.poss.ricevente=null;},
    scena(){S.scena=true;S._scenaAuto138=null;S.richieste.verso=null;S.arco=null;},
    riprendi(o){o=o||{};S.scena=false;S._scenaAuto138=null;S.fermo=null;S.rete=null;S.richieste.verso=null;
      if(o.gioc&&o.gioc.length){for(let i=0;i<Math.min(21,o.gioc.length);i++){const q=o.gioc[i];if(q&&q.x!=null){g[i].x=clamp(+q.x,2,98);g[i].y=clamp(+q.y,3,97);}}}
      if(o.eroe&&o.eroe.x!=null){g[HERO].x=clamp(+o.eroe.x,2,98);g[HERO].y=clamp(+o.eroe.y,3,97);}
      const l=o.lato===AWAY?AWAY:HOME;const x=clamp(+o.x||50,2,98),y=clamp(+o.y||50,3,97);
      if(o.centro){S.kickoff={lato:l,t:0};S.poss.stato="kickoff";S.poss.lato=l;S.poss.padrone=null;S.palla.x=50;S.palla.y=50;
        /* [giro 27 PO-207 riaperta, taccuino PO 15/10 «Rigore — Tiro potente», gol: «dopo il gol non si riparte da centrocampo»] MISURATO
           (sonda ko-fine, S12, rigore chiesto al 9' con chiedi.piazzato): il pallone tornava a (50,50) ma la battuta partiva dopo 2 passi,
           in 270-470 ms reali, con 8-10 giocatori di movimento su 20 ancora nella meta' sbagliata e l'eroe sul dischetto avversario: in
           fotografia il pallone esce dal cerchio prima che il calcio d'inizio si veda. Qui la ripresa dopo un gol nato in SCENA o da
           piazzato (il campo era coperto dall'highlight: e' lo stacco di regia, come lo SNAP del 3D) schiera i ventidue con la stessa
           regola del calcio d'inizio (riga «st==="kickoff"» del passo) e tiene la palla ferma 11 passi. Rosso __CPM_NO_SCHIERA27. */
        if(o.schiera&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_SCHIERA27)){S.kickoff.hold=11;const c=[];
          for(const q of g){if(!attivo(q))continue;const sl=slotDi(q);if(q.gk){q.x=sl.x;q.y=50;continue;}q.x=clamp(q.team===HOME?Math.min(sl.x,46):Math.max(sl.x,54),2,98);q.y=clamp(sl.y,3,97);if(q.team===l)c.push(q);}
          c.sort((a,b)=>hyp(a.x,a.y,50,50)-hyp(b.x,b.y,50,50));if(c[0]){c[0].x=50-dirDi(l)*0.8;c[0].y=50;}if(c[1]){c[1].x=50-dirDi(l)*3;c[1].y=53;}}
        return;}
      const W=piuVicino(x,y,l,{noGk:true});if(W){W.p.x=x-dirDi(l)*0.4;W.p.y=y;S.palla.x=x;S.palla.y=y;tenuta(W.p,null);S.poss.t=1;}else libero(x,y);
      if(S.pend389)_fischia389();},/* [giro 389] il fallo cercato della scena appena chiusa: rigore o punizione, non gioco su azione */
    posiziona(x,y){S.palla.x=clamp(+x,0,100);S.palla.y=clamp(+y,0,100);},
    /* [giro 642 PO-825] il tiro dell'eroe deviato da un difensore ed uscito sul fondo: calcio d'angolo per chi ha tirato, dal lato dove e' uscito
       (la bandierina come in fuoriCampo). Lo chiede il live dopo riprendi, quando il 3D ha visto il tocco. */
    angolo(o){o=o||{};const l=o.lato===AWAY?AWAY:HOME;S.scena=false;S.conta.fuori++;S.conta.corner++;fermoSet("corner",l,xDa(99,l),(+o.y||50)>=50?98:2,{dev:1});},
    /* [7.891] IL CALCIO PIAZZATO DELLA SCENA LO SCHIERA IL MOTORE. Il live match, due minuti prima di una
       scena a palla ferma (rigore, corner, punizione dell'eroe), non chiede piu' «vai verso quel punto»
       ma «fischia un piazzato li', con questo battitore»: il motore ferma il pallone, nomina il battitore
       (l'eroe) e porta i ventidue nella formazione da palla ferma con le sue regole (tick dopo tick,
       corsa vera, niente teletrasporto). Tiene la palla ferma per `hold` tick (6): se la scena non si
       apre, il piazzato lo batte lui e il gioco continua. */
    /* [giro 94 D2 collaudo 177-3 «30' Tuo rigore · 31' Gol di Valdes» — rosso __CPM_NO_C3D2] IL PIAZZATO DELL'EROE SI CALCIA UNA VOLTA.
       Misurato (sonda-rigore-94, partita k13 del salvataggio 190): occasione_eroe del rigore al 34', gol della scena al 35', poi al 36'
       il motore — fermo ancora sul dischetto ad aspettare la scena (_piaz27, tetto 40 passi) — batte lui il rigore con l'eroe e segna di
       nuovo. Qui il live dichiara che la scena ha giocato il piazzato: il fermo dell'eroe sparisce e il pallone va al portiere di chi
       difendeva (la ripresa vera la decide poi il live, col calcio d'inizio dopo il gol o con riprendi).
       Seconda misura (stessa partita): al momento della scena il fermo era GIA' vuoto; il secondo calcio nasceva da un piazzato nuovo chiesto
       dal ponte verso l'highlight programmato (stesso rigore, scena gia' giocata). Quindi: per 4 minuti dopo il piazzato giocato in scena
       il motore non fa calciare all'eroe un altro piazzato (ne' da fermo pendente ne' da ponte); il pallone va al portiere di chi difende. */
    /* [giro 191 PO-399 — rosso __CPM_NO_G191A] IL PIAZZATO DELL'EROE CHE ARRIVA DALLA SCENA PROGRAMMATA. Misurato (sonda-rigore-139,
       r187d-11 seme 12, salvataggio 190, RIG190_K=1): rigore offerto al 58', il live ne fa il fatto corrente al 59' ma non lo inserisce
       (tetto delle scene) e nessuno chiama attendiPiazzato; il motore aspetta i suoi 40 passi e lo calcia fra il 59' e il 60'
       (in produzione un compagno, dal giro 154); al 60' la scena programmata si apre col rigore dell'eroe: due calci dello stesso
       rigore. ponte191(n): il live tiene il piazzato per n passi in piu' quando lo fa suo senza inserirlo; piazzatoStato191(): il live,
       aprendo la scena, chiede se il piazzato e' ancora sul dischetto o gia' calciato (con chi e con che esito). */
    ponte191(n){if(typeof window!=='undefined'&&window&&(window.__CPM_NO_G191A||window.__CPM_PROVA_GIACALCIATO204))return false;/* [giro 204] __CPM_PROVA_GIACALCIATO204: SOLO STRUMENTO DI PROVA — niente ponte, il motore calcia prima che la scena si apra: provoca il ramo «gia' calciato» (src/15) che il ponte nel gioco previene */const f=S.fermo;if(!f||!f._o27)return false;f._p191=Math.max(f._p191|0,(f._o27|0)+Math.max(1,n|0));S.conta.ponte191=(S.conta.ponte191|0)+1;return true;},
    piazzatoStato191(){const f=S.fermo;return{attesa:!!(f&&f._o27),kind:f?f.kind:null,min:S.min|0,ult:S._ultTiro191?{...S._ultTiro191}:null};},
    attendiPiazzato(){if(typeof window!=='undefined'&&window&&window.__CPM_NO_C3D2)return false;const f=S.fermo;if(!f||!f._o27)return false;f._acc94=1;return true;},/* [giro 94 D2] misura 3 (sonda-rigore-94 k13): la scena del rigore inserita al 34' si apriva al 35', quando il motore aveva gia' finito i 40 passi d'attesa e calciato nei sotto-passi: il suo gol arrivava al 36' come secondo gol dell'eroe */
    piazzatoGiocato(){if(typeof window!=='undefined'&&window&&window.__CPM_NO_C3D2)return false;S.noPiaz94=(S.min|0)+4;const f=S.fermo;if(!f||!f._o27)return false;
      S.conta.piaz94=(S.conta.piaz94|0)+1;S.fermo=null;const K=portiereDi(altro(f.lato));if(K){S.palla.x=K.x;S.palla.y=K.y;tenuta(K,null);}return true;},
    piazzato(o){o=o||{};if(S.noPiaz94!=null&&(S.min|0)<S.noPiaz94&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_C3D2)){S.conta.piazNo94=(S.conta.piazNo94|0)+1;return;}/* [giro 94 D2] il ponte non rifischia il piazzato appena giocato in scena */const l=o.lato===AWAY?AWAY:HOME;const kind=(o.kind==="pen"||o.kind==="corner")?o.kind:"foul";
      S.richieste.verso=null;fermoSet(kind,l,+o.x||50,+o.y||50,{scena:1});
      if(S.fermo){S.fermo.tot=Math.max(S.fermo.tot|0,o.hold?clamp(o.hold|0,1,12):6);
        /* [giro 257, dubbio 4 del 249 — rosso window.__CPM_NO_G257] IL PONTE NON NOMINA L'EROE SUL DISCHETTO SENZA PREMIO. Il ponte verso
           una scena programmata a palla ferma (src/15) chiede il rigore con batt: HERO; senza premio (e fuori da Nazionale/provino) resta
           il battitore scelto da fermoSet con la regola del 249: un compagno. */
        const _pz257=kind==="pen"&&o.batt===HERO&&_senzaEroe257(l)&&!no257();if(_pz257)S.conta.ponte257=(S.conta.ponte257|0)+1;
        if(!_pz257&&o.batt!=null&&g[o.batt]&&!g[o.batt].gk&&mio(g[o.batt],l)&&(o.batt!==HERO||eroeAttivo))S.fermo.batt=o.batt;}},
  };
  function stato(){const p=S.poss;const pad=p.padrone!=null?g[p.padrone]:null;
    return{tick:S.tick,palla:{x:+S.palla.x.toFixed(2),y:+S.palla.y.toFixed(2)},
      poss:{stato:p.stato,lato:p.lato,padrone:p.padrone,ricevente:p.ricevente,tipo:p.tipo,t:p.t,eroe:pad?!!pad.eroe:false,a:(p.stato==="volo"&&p.a)?{x:+p.a.x.toFixed(2),y:+p.a.y.toFixed(2)}:null},
      fermo:S.fermo?{kind:S.fermo.kind,lato:S.fermo.lato,x:S.fermo.x,y:S.fermo.y,t:S.fermo.t,tot:S.fermo.tot}:null,
      rete:S.rete?{lato:S.rete.lato,t:S.rete.t}:null,kickoff:p.stato==="kickoff"?{lato:S.kickoff.lato,t:S.kickoff.t}:null,
      scena:S.scena,fase:+S.fase.toFixed(3),dt:S.dt,cond:!!S.cond,gioc:g.slice(0,21).map(q=>({x:+q.x.toFixed(2),y:+q.y.toFixed(2),t:(q.team===AWAY?1:0),gk:q.gk?1:0,rl:q.rl||""}))/* [7.917.1] il campo dall'alto deve sapere DI CHI e' il pallino: fino a qui `stato()` dava solo x/y e la vista 2D leggeva `p.team`, che qui dentro non esiste — i ventidue uscivano tutti dello stesso colore (fotografato). Squadra, portiere e ruolo vengono dal motore, che e' l'unico a saperli. */,eroe:{x:+g[HERO].x.toFixed(2),y:+g[HERO].y.toFixed(2),attivo:eroeAttivo},
      arco:S.arco,inseguitore:S.inseguitore,richieste:{gol:S.richieste.gol?{lato:S.richieste.gol.lato,t:S.richieste.gol.t}:null,turno:S.richieste.turno,verso:S.richieste.verso},
      conta:JSON.parse(JSON.stringify(S.conta)),quota:{home:S.quota.home,away:S.quota.away}};}
  /* [7.914.0] il tabellino di gara, per entrambe le squadre. Il possesso si ricava dai minuti in cui ciascun
     lato ha avuto il pallone, non da una stima: e' l'unica voce che non nasce da un evento. */
  const tabellino=()=>{const h=S.tab.home,a=S.tab.away;
    const _pt=(h.possesso||0)+(a.possesso||0);
    const _p=(q)=>_pt>0?Math.round(100*q/_pt):50;
    /* [giro 94 D4 collaudo 177-3 «possesso 50-50 con passaggi 537 contro 289» — rosso __CPM_NO_C3D4] il possesso a tempo (minuti col
       pallone) e i passaggi contati evento per evento divergevano: banco 48 partite, scarto mediano 10 punti, massimo 21, 23 su 48 oltre 10.
       Il possesso che si legge nel tabellino e' quello delle statistiche vere (quota dei passaggi): una sola misura per due righe. */
    const _pp=(h.passaggi|0)+(a.passaggi|0);
    if(_pp>=40&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_C3D4)){const ph=Math.round(100*(h.passaggi|0)/_pp);return{home:Object.assign({},h,{possesso:ph,possessoTempo:_p(h.possesso||0)}),away:Object.assign({},a,{possesso:100-ph,possessoTempo:_p(a.possesso||0)})};}
    return{home:Object.assign({},h,{possesso:_p(h.possesso||0)}),away:Object.assign({},a,{possesso:_p(a.possesso||0)})};};
  /* [7.915.0 — IL TABELLINO VEDE ANCHE GLI HIGHLIGHT] Il PO ha fotografato una partita vinta 3-0 con il
     tabellino che dichiarava 4 tiri e 2 in porta per la sua squadra: i suoi tre gol non erano contati. Non era
     un errore di conteggio — era la seconda sorgente di verita' che la direttiva del motore unico vuole
     togliere: i gol e i tiri dell'eroe nascono negli HIGHLIGHT, che il motore non vede. Finche' B0 non fara'
     nascere l'highlight DAL motore, questo e' il ponte: il live dichiara al motore cosa e' successo nella
     scena, e il tabellino torna a essere uno solo. Un ponte dichiarato e' meglio di due verita' silenziose. */
  const registra=(tipo,lato,dati)=>{try{
    const A=S.tab[lato==='away'?'away':'home'];if(!A)return false;const B=S.tab[lato==='away'?'home':'away'];
    const d=dati||{};
    /* [7.918.0] IL PONTE PORTA ANCHE IL NOME. Le scene dell'highlight sono dell'EROE (il live chiama
       `registra` dal suo esito): senza questa riga i suoi gol finivano nel tabellino della squadra ma non
       nella sua pagella, e il PO avrebbe visto l'attaccante che segna tre gol con 6,0 in pagella. */
    const _P=_pag(d.chi!=null?d.chi:HERO);
    if(_P){switch(tipo){
      case 'tiro': _P.tiri++;if(d.esito==='gol'){_P.inPorta++;_P.gol++;}else if(d.esito==='parato')_P.inPorta++;break;
      case 'gol': _P.gol++;break;
      case 'assist': _P.assist++;break;
      case 'passaggio': _P.passaggi++;if(d.ok!==false)_P.passOk++;break;
      case 'fallo': _P.falli++;break;
      case 'ammonizione': _P.amm++;break;
      case 'parata': _P.parate++;break;
    }}
    switch(tipo){
      case 'tiro': A.tiri++;if(d.xg)A.xg=Math.round((A.xg+(+d.xg||0))*100)/100;
        if(d.esito==='gol'){A.inPorta++;A.gol++;}else if(d.esito==='parato'){A.inPorta++;if(B)B.parate++;}
        else if(d.esito==='legno')A.legni++;else if(d.esito==='murato')A.murati++;else A.fuori++;break;
      case 'gol': A.gol++;break;
      case 'assist': A.assist++;break;
      case 'passaggio': A.passaggi++;if(d.ok!==false)A.passOk++;break;
      case 'fallo': {/* [giro 818 PO-1062] qui l'evento si chiama `d`, non `e`: la riga del 24/09 copiata da `_conta914` leggeva
           `e.daFuorigioco`, `e` non esiste in questo ponte, il ReferenceError lo raccoglieva il try di `registra` e il fallo
           dell'eroe arrivava nella pagella ma MAI nel tabellino di squadra (`registra` rendeva false). Rosso __CPM_NO_G818. */
        const _no818=typeof window!=='undefined'&&window&&window.__CPM_NO_G818;if(_no818)return false;/* come prima del giro 818 */
        const _fg818=!!d.daFuorigioco&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_FALLOFG23);if(!_fg818)A.falli++;
        try{if(typeof window!=='undefined'&&window&&Array.isArray(window.__CPM_FALLI818))window.__CPM_FALLI818.push({lato,fg:!!d.daFuorigioco,contato:!_fg818,falli:A.falli});}catch(_e818){}/* testimone, solo sonda */
        break;}
      case 'falloSubito': if(B)B.falli++;break;
      case 'corner': A.corner++;break;
      case 'ammonizione': A.ammonizioni++;break;
      case 'parata': A.parate++;break;
      default: return false;
    }
    return true;
  }catch(_e){return false;}};
  /* [7.922 — IL VOTO HA UN REPARTO E UN RISULTATO] Collaudo del PO: «i voti sono assolutamente sballati,
     completamente sbilanciati». Misurato: 16 giocatori su 22 a 6,0 esatto. La prima causa era il difetto qui
     sopra (i passaggi non arrivavano a nessuno); la seconda e' che il voto guardava SOLO i gesti, e in una
     partita il centrale che non sbaglia niente non fa quasi gesti — sui giornali prende 6,5 lo stesso, perche'
     la sua squadra non ha subito gol. Quindi il voto nasce da tre cose che il motore sa davvero:
       · il RISULTATO della sua squadra (vinta, pari, persa);
       · il REPARTO, dedotto dallo schieramento iniziale (0 portiere · 1-4 difesa · 5-7 centrocampo · 8+ attacco),
         con la porta inviolata che pesa sul portiere e sulla difesa, e il digiuno che pesa sull'attacco;
       · i GESTI intestati a lui, che ora arrivano davvero.
     Nessun numero casuale: la stessa partita da' la stessa pagella. Cosa NON c'e' e va detto: i minuti giocati
     (il motore non li tiene), i duelli vinti e la distanza percorsa. */
  const _rep=(i)=>{const k=(i>=21)?8:(i<10?i:i-10);return k===0?'P':(k<=4?'D':(k<=7?'C':'A'));};
  const pagelle=()=>{const out=[];
    const _T={home:S.tab.home,away:S.tab.away};
    const _pt=(_T.home.possesso||0)+(_T.away.possesso||0);
    for(let i=0;i<g.length;i++){const p=g[i];if(!p)continue;const q=S.pag[i]||_PAG0();
      const mio=p.team===AWAY?'away':'home',suo=mio==='home'?'away':'home';
      const gf=_T[mio].gol|0,gs=_T[suo].gol|0;
      const poss=_pt>0?Math.round(100*(_T[mio].possesso||0)/_pt):50;
      const r=_rep(i);
      let v=6;
      /* il risultato della squadra */
      v+=gf>gs?0.25:(gf<gs?-0.25:0);
      /* il reparto */
      if(r==='P'){v+=gs===0?0.50:-0.30*gs;v+=0.15*q.parate;}
      else if(r==='D'){v+=gs===0?0.35:-0.18*gs;v+=0.10*(q.contrasti+q.intercetti+q.spazzate);}
      else if(r==='C'){v+=0.08*(q.contrasti+q.intercetti);v+=(poss>=56?0.15:(poss<=44?-0.15:0));}
      else{v+=(gf===0?-0.25:0);}
      /* i suoi gesti */
      /* [7.999.29 collaudo PO «voto sproporzionato: 9,5 con 2 gol su 4 tiri»; decisione PO: doppietta ~8, tripletta ~8,5-9, 10 quasi mai.
         Rosso __CPM_NO_VOTO29] MISURATO su 300 partite (tests/brain/voto-gol-census.mjs): attaccanti con 1 gol 8,18 di media, con 2 gol 9,24,
         con 3 gol 9,5 fissi (il tetto), e 16 voti >= 9 senza gol. Due cause: ogni gol valeva 0,95 pieno (il secondo quanto il primo) e al
         gol si sommava tutto il volume (passaggi, ricezioni, contrasti: fino a +1,5). Ora gol e assist valgono a scalare (0,75 · 0,55 · 0,55 ·
         0,30; assist 0,50 poi 0,35), il tiro in porta 0,05, e per l'attaccante il volume ha un tetto unico di +0,5. Il 10 resta solo per
         chi segna quattro gol. */
      const _v29=!(typeof window!=='undefined'&&window&&window.__CPM_NO_VOTO29);
      if(_v29){const _gs=[0.75,0.55,0.55];let _g29=0;for(let j=0;j<(q.gol|0);j++)_g29+=(j<3?_gs[j]:0.30);
        let _a29=0;for(let j=0;j<(q.assist|0);j++)_a29+=(j<1?0.50:0.35);
        v+=_g29+_a29+q.inPorta*0.05-Math.max(0,q.tiri-q.inPorta)*0.04;}
      else v+=q.gol*0.95+q.assist*0.65+q.inPorta*0.10-Math.max(0,q.tiri-q.inPorta)*0.04;
      /* [7.999.17 collaudo PO «voto assurdo»: 8,4 senza gol] MISURATO su 300 partite: il 7,6% delle gare senza gol dell'eroe finiva
         con voto >= 8 (massimo 8,5), e sempre per VOLUME: 55 passaggi riusciti valevano +1,65 e 78 palloni ricevuti +0,94 — oltre due
         punti e mezzo per aver toccato palla. Il volume ora ha un tetto (passaggi -0,8/+0,6, ricezioni +0,3, contrasti e intercetti
         +0,6): a decidere il voto restano gol, assist, errori e il risultato. Rosso __CPM_NO_VOTO16 = volume senza tetto. */
      const _vt16=!(typeof window!=='undefined'&&window&&window.__CPM_NO_VOTO16);
      const _c228=_no228()?0:(1-_K228.vw);const _pOk=q.passOk-_c228*q.g228ok,_pTot=q.passaggi-_c228*q.g228;const _pa16=_pOk*0.03-Math.max(0,_pTot-_pOk)*0.05,_ri16=(q.ricezioni-_c228*q.r228)*0.012,_di16=(q.contrasti+q.intercetti)*0.07;
      if(_v29&&r==='A'){v+=Math.max(-0.8,Math.min(0.5,Math.max(-0.8,Math.min(0.6,_pa16))+Math.min(0.3,_ri16)+Math.min(0.6,_di16)+q.spazzate*0.04));}/* [7.999.29] l'attaccante: un tetto unico al volume */
      else{
      v+=_vt16?Math.max(-0.8,Math.min(0.6,_pa16))+Math.min(0.3,_ri16):_pa16+_ri16;
      v+=(_vt16?Math.min(0.6,_di16):_di16)+q.spazzate*0.04;}
      v-=q.falli*0.08+q.amm*0.25+q.esp*1.40;if(_vt16)v-=(q.sprechi|0)*0.5;/* [7.999.17] «gol clamorosamente sprecato»: prima valeva quanto un tiro fuori (-0,04) */
      v=Math.max(4,Math.min((_v29&&(q.gol|0)>=4)?10:9.5,Math.round(v*10)/10));
      out.push({i:i,team:p.team,gk:!!p.gk,eroe:!!p.eroe,rl:p.rl||"",rep:r,nome:p.name||"",voto:v,
        gol:q.gol,assist:q.assist,tiri:q.tiri,inPorta:q.inPorta,passaggi:q.passaggi,passOk:q.passOk,
        ricezioni:q.ricezioni,contrasti:q.contrasti,intercetti:q.intercetti,spazzate:q.spazzate,parate:q.parate,
        falli:q.falli,amm:q.amm,esp:q.esp,subiti:q.subiti,tocchi:q.tocchi});}
    return out;};
  /* [23/09 POC — B2: IL BRAIN RISOLVE LA SCELTA DELL'EROE. Direttiva PO «il brain deve essere il motore unico» + carta bianca
     sulle situazioni.] Prima l'esito della scena lo tirava un dado a parte in LiveMatch (seme dal testo della scheda) e il motore
     riceveva solo un resoconto (`registra`). Ora:
       · `dado(p)` — il dado e' QUELLO DEL MOTORE (stesso flusso seedato della partita); la probabilita' la calcola ancora
         LiveMatch con la formula di sempre (succRate e modificatori), quindi la difficolta' non cambia;
       · `eventi(key,d)` — la scelta risolta diventa una CATENA DI EVENTI VERI del motore con gli attori del cast (eroe,
         ricevente, difensore, portiere): passano da `ev`, quindi tabellino e pagelle li conta il motore come ogni altro fatto.
     ⚠️ Il dado consuma il flusso del motore: da qui in poi la partita e' un'altra rispetto a prima del rimedio (sempre
     riproducibile a parita' di scelte). */
  const risolviEroe={
    /* [23/09 POC — punto 5] IL SEGUITO DELL'AZIONE LO DECIDE IL BRAIN: la catena (sponda, mischia, seconda palla, colpo di testa)
       si sceglie col dado seedato del motore, non piu' con un sorteggio libero, ed e' un fatto registrato (`seguito`). */
    seguito(opzioni){try{const a=(opzioni||[]).filter(Boolean);if(!a.length)return null;const k=Math.floor(rnd()*a.length)%a.length;
      const e=ev('seguito',{scena:true,tipo:(a[k]&&a[k]._id)||k});S.eventi.splice(S.eventi.indexOf(e),1);return a[k];}catch(_e){return null;}},
    dado(p){const r=rnd();return r<Math.max(0.02,Math.min(0.98,+p||0));},
    eventi(key,d){d=d||{};const out=[];const _n0=S.eventi.length;try{
      const H=g[HERO];if(!H)return out;const C=d.cast||{};const G=w=>(w&&w.i!=null&&g[w.i])?g[w.i]:null;
      const R0=G(C.ricevente),D=G(C.difensore),K=G(C.portiere);
      /* [7.999.10 collaudo PO: vinta 3-0 con un gol e due assist, tabellino «1 gol»] il gol del compagno su assist si scriveva solo se la
         scena aveva un ricevente dichiarato dal motore: senza (scena non nata da un'occasione del motore) il gol spariva dal tabellino.
         Ora, se manca, il ricevente e' il compagno di movimento piu' vicino all'eroe. Rosso __CPM_NO_TAB10. */
      /* [giro 437 PO-628 — UN GOL DELL'EROE, UNA VERSIONE. Rosso __CPM_NO_G437] Misurato su 16 partite vere (corpi accesi, misura-437.mjs):
         sul gol dell'eroe «su assist di Y» la riga e i momenti chiave nominavano Y e qui il gol si scriveva con assist:null (3 su 3: Y
         senza assist in pagella); sull'assist dell'eroe senza ricevente dal cast la riga nominava un compagno sorteggiato dalla rosa e qui
         segnava il piu' vicino (3 su 13 con un altro marcatore in pagella). Ora il gioco passa il nome che ha scelto (d.nome437): se quel
         compagno e' in campo e' lui; altrimenti resta il piu' vicino, e il gioco rilegge da qui chi ha segnato e chi ha servito. */
      const _g437=!(typeof window!=='undefined'&&window.__CPM_NO_G437);
      const _lc437=x=>String(x||'').trim().toLowerCase(),_ut437=x=>_lc437(x).split(/\s+/).pop();
      const perNome437=(nm)=>{if(!_g437||!nm)return null;const a=_lc437(nm),u=_ut437(nm);let f=null;for(const q of g){if(!q||q.eroe||q.gk||q.team!==H.team||!attivo(q))continue;const n=_lc437(q.name);if(n===a){f=q;break;}if(!f&&n&&_ut437(q.name)===u)f=q;}return f;};
      const vicino437=()=>{const w=piuVicino(H.x,H.y,H.team,{noGk:true,escl:HERO});return w&&w.p?w.p:null;};
      const R=R0||((key!=='assist'||(typeof window!=='undefined'&&window.__CPM_NO_TAB10))?null:(_g437&&perNome437(d.nome437))||(()=>{/* solo sull'ASSIST: su un «goal» da passaggio (dai e vai) il gol lo segna la catena, non il primo tocco — misurato, motore-unico 4-0 contro tabellone 3-0 */const w=piuVicino(H.x,H.y,H.team,{noGk:true,escl:HERO});return w&&w.p?w.p:null;})());
      const E=(t,o)=>{const e=ev(t,Object.assign({scena:true,fam:d.tipo||null,variante:d.variante||null},o));out.push(e);return e;};/* famiglia e variante della scena: il gesto che il giocatore ha scelto */
      const da=q=>({x:+q.x.toFixed(1),y:+q.y.toFixed(1)});const rew=d.rew||'';const ok=!!d.ok;
      /* [23/09 POC — punto 3] la FAMIGLIA del gesto della scena (scelta dal giocatore) entra negli eventi: il tiro porta la sua
         intenzione (testa/volee/rigore/punizione), il dribbling e' una conduzione, un passaggio riuscito ha la sua ricezione. */
      const fam=d.tipo||'',vr=d.variante||'';
      const _ok218=!(typeof window!=='undefined'&&window&&window.__CPM_NO_ESITI218)?(d.outKind||null):null;
      const _fam218=!_ok218?null:(_ok218==='saved'||_ok218==='save')?'saved':_ok218==='post'?'post':(_ok218==='blocked'||_ok218==='wall_blocked')?'blocked':(_ok218==='fouled'||_ok218==='win_freekick')?'foul':(/^(wide|out|overhit|missed|deflected_out|shielded_out|lost|stopped)$/.test(_ok218))?'fuori':null;
      if(!d.intent)d.intent=(fam==='header'||/header/.test(vr))?'header':fam==='penalty'?'penalty':fam==='freekick'?'freekick':/volley/.test(vr)?'volley':null;
      /* [23/09 POC — punto 3, v2] PRIMA IL GESTO SCELTO, POI LE CONSEGUENZE. Misurato (scena-gesti): l'eroe passava la palla in
         scena mentre il brain registrava un tiro, perche' gli eventi seguivano solo l'ESITO. Ora: 1) il gesto dell'eroe secondo la
         famiglia dell'opzione (passaggio/cross, conduzione, tiro, contrasto); 2) le conseguenze (ricezione, gol del compagno,
         intercetto o contrasto del difensore, tuffo del portiere su ogni tiro verso la porta, pressione del difensore). */
      /* il PUNTO NELLO SPECCHIO lo decide il motore (dado seedato): gol verso un angolo, parata vicino al centro, palo sul
         legno, fuori oltre il palo. y in coordinate di campo (0-100), pali a 50±4,9 (= |z| 3,35 del 3D, G2Z=(y-50)·0,68). */
      const porta=(es)=>{const s=rnd()<0.5?-1:1;const y=es==='goal'?50+s*(2.0+rnd()*2.4):es==='saved'?50+s*rnd()*2.4:es==='post'?50+s*4.9:es==='fuori'?50+s*(5.9+rnd()*6):50;return{x:100,y:+y.toFixed(2)};};
      const _x218=!(typeof window!=='undefined'&&window.__CPM_NO_CROSS218);const _fkx218=_x218&&!ok&&fam==='freekick'&&/cross/.test(vr)&&rew==='assist';/* [giro 11 PO-218 cross] il cross da punizione sbagliato e' un cross, non un tiro dell'eroe */
      /* [giro 60 PO-218 «esiti bugiardi», rosso __CPM_NO_DIF60] LA SCENA DIFENSIVA NON E' UN TIRO DELL'EROE. Misurato (censimento esiti-241 con
         CPM_DIF=1, scene difensive prima escluse): gi36/gi44 «Muro invalicabile — il tiro non passa» / «SALVATO!» riusciti -> il motore
         scriveva tiro:saved dell'EROE + parata + rammarico (la famiglia del gesto e' «header», non «tackle», e cadeva nel ramo del tiro);
         gi136 cross difensivo sbagliato -> «cross, fuori» dell'eroe. Ora la scena difensiva (sit.type def) di testa o di cross e' una
         spazzata dell'eroe se riesce, l'avversario che prosegue se fallisce (il gol subito resta del blocco goal_against qui sotto). */
      const famDefX=!!d.def&&(fam==='header'||fam==='cross')&&!(typeof window!=='undefined'&&window.__CPM_NO_DIF60);/* solo testa e cross: le scene difensive generate dal motore possono avere famiglia vuota e restano contrasti (misurato con difesa-220-giro31: con fam!=='tackle' il contrasto riuscito diventava spazzata, forti 29-36% contro 15% della base) */
      const famPass=!famDefX&&(fam==='pass'||fam==='cross'||(!fam&&rew==='assist')||_fkx218),famDrib=fam==='dribble',famDef=fam==='tackle';const _crx218=fam==='cross'||_fkx218;
      /* [23/09 POC — gesti evoluti] contrasto in piedi o in scivolata: deciso dalla situazione (distanza dalla porta propria di chi
         interviene, niente sorteggio). In scivolata quando si difende vicino alla propria area, in piedi altrove. */
      const modo=(q)=>{try{return (q&&advDi(q.x,q.team)<32)?'scivolata':'piedi';}catch(_e){return 'scivolata';}};
      const MIO_GK=g.find(q=>q&&q.gk&&q.team===H.team)||null;
      /* [giro 796 PO-1039 — LA DEVIAZIONE LA DECIDE IL MOTORE. Rosso __CPM_NO_G796] Misurato (giro 784, riproduci-175 braccio C, «Collaudo
         Salienti» al 65', 2 su 2): la deviazione del giro 628 la decideva il corpo 3D del difensore (chi arriva sulla linea del tiro, dalle
         posizioni di scena) e il live ne faceva una ripresa del motore (calcio d'angolo, lato di riprendi): coi corpi accesi la partita era
         un'altra. Ora la decide QUI, dalle posizioni del motore, senza dado (il flusso seedato non cambia): l'avversario di movimento piu'
         vicino alla linea del tiro dell'eroe, fra l'8% e il 75% della corsa, entro 1,6 m di lato (campo 105 x 68). Il 3D la mostra. */
      const dev796=(es,to)=>{try{if(typeof window!=='undefined'&&window.__CPM_NO_G796)return null;if(!to||es==='blocked'||d.def||d.intent||/volley|chip|lob|rovesc|bicycle|scorpion/.test(vr))return null;/* solo il tiro rasoterra: al volo e a pallonetto il pallone passa alto (come il 3D, ballArcY0 > 0,8) */
        const O=(d.eroe796&&isFinite(+d.eroe796.x)&&isFinite(+d.eroe796.y))?{x:+d.eroe796.x,y:+d.eroe796.y}:H;/* l'eroe della scena (misurato: quello del motore restava fino a 15 indietro) */
        const ax=(to.x-O.x)*1.05,ay=(to.y-O.y)*0.68,L2=ax*ax+ay*ay;if(L2<25)return null;let best=null;
        for(const q of g){if(!q||q.gk||q.team===H.team||!attivo(q))continue;const rx=(q.x-O.x)*1.05,ry=(q.y-O.y)*0.68,s=(rx*ax+ry*ay)/L2;if(s<0.08||s>0.75)continue;const lat=Math.abs(rx*ay-ry*ax)/Math.sqrt(L2);if(lat>((_CPM_TEST&&typeof window!=='undefined'&&+window.__CPM_DEV804_LARGO)?+window.__CPM_DEV804_LARGO:1.6))continue;/* [giro 804, solo collaudo] __CPM_DEV804_LARGO=m allarga la fascia per provocare piu' deviazioni del motore */if(!best||lat<best.lat)best={q,lat,s};}
        if(best&&typeof window!=='undefined'&&window.__CPM_MOT804!==undefined){try{if(window.__CPM_MOT804.length<80)window.__CPM_MOT804.push({o:[+O.x.toFixed(1),+O.y.toFixed(1)],q:[+best.q.x.toFixed(1),+best.q.y.toFixed(1)],to:[to.x,to.y],i:chi(best.q).i});}catch(_e){}}/* [giro 804] testimone solo-collaudo: le posizioni del motore dietro la decisione */
        return best?{chi:chi(best.q),lat:+best.lat.toFixed(2),s:+best.s.toFixed(2)}:null;}catch(_e796){return null;}};
      const tiroEroe=(es,extra)=>{const to=es==='blocked'?null:porta(es);if(K&&es!=='blocked'&&es!=='saved'&&to&&Math.abs(to.y-50)<=12)E('tuffo',{gk:chi(K)});/* il portiere reagisce se il pallone passa entro 12 unita' dal centro porta */const _d796=dev796(es,to);E('tiro',Object.assign({chi:chi(H),zona:d.zona||null,intent:d.intent||null,from:da(H),to,esito:es},_d796?{dev:_d796}:null,extra||{}));};
      /* [giro 93 PO-298 «un buon 90/95% degli assist dell'eroe falliscono!», rosso __CPM_NO_ASSIST298] IL PASSAGGIO ARRIVATO E IL TIRO
         SBAGLIATO DEL COMPAGNO SONO DUE FATTI. giocaScena decide il passaggio (intercettato o no) e poi il tiro del compagno; quando il
         passaggio arriva e il compagno non segna, il live mandava qui la chiave di fallimento dell'assist e il motore scriveva
         «intercetto» del difensore (misurato: 4 passaggi arrivati su 8 scene raccontati come intercetti). Ora: passaggio riuscito,
         tiro del compagno con l'esito deciso (parata, fuori, palo, murato), nessun rammarico dell'eroe. */
      const _sp298=(d.spreca298&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_ASSIST298))?String(d.spreca298):null;
      const Rs=_sp298?(R0||(()=>{const w=piuVicino(H.x,H.y,H.team,{noGk:true,escl:HERO});return w&&w.p?w.p:null;})()):null;
      if(_sp298&&Rs){
        E(_crx218?'cross':'passaggio',{da:chi(H),a:chi(Rs),kind:'corto',from:da(H),to:da(Rs),fuori:false});
        const es=_sp298==='wide'?'fuori':_sp298;const to=es==='blocked'?null:porta(es);
        if(K&&es!=='blocked'&&es!=='saved'&&to&&Math.abs(to.y-50)<=12)E('tuffo',{gk:chi(K)});
        E('tiro',{chi:chi(Rs),from:da(Rs),intent:_crx218?'header':null,to,esito:es});
        if(es==='saved'&&K)E('parata',{gk:chi(K),chi:chi(Rs),corner:false});else if(es==='post')E('palo',{chi:chi(Rs)});else if(es==='blocked'&&D)E('murato',{chi:chi(D),su:chi(Rs)});
      }
      else if(famPass&&ok&&key==='goal'&&!(typeof window!=='undefined'&&window.__CPM_NO_G601)){
        /* [giro 601 PO-628, caso aperto del giro 574 — LA SCENA DI CROSS O PASSAGGIO CHE VALE «TUO GOL». Rosso __CPM_NO_G601]
           Misurato (misura-601.mjs, scena provocata «Tiro cross teso», esito riuscito): il gioco dice «Tuo gol» (riquadro, momento
           chiave, tabellone) e qui il ramo del passaggio scriveva solo il cross: nessun gol nel motore, quindi niente gol in pagella
           ne' nel tabellino (con un ricevente nel cast il gol andava invece a lui, con l'assist all'eroe). Ora il gol e' dell'eroe:
           sul cross teso tira lui; sul «dai e vai» di catena il compagno gli ridà il pallone e l'assist e' suo. Nessun rnd() nuovo. */
        const _As601=(fam==='pass'&&R)?R:((_g437&&d.nome437)?(perNome437(d.nome437)||vicino437()):null);
        if(fam==='pass'&&R){E('passaggio',{da:chi(H),a:chi(R),kind:'corto',from:da(H),to:da(R)});E('passaggio',{da:chi(R),a:chi(H),kind:'corto',from:da(R),to:da(H)});}
        tiroEroe('goal');
        E('gol',{chi:chi(H),assist:chi(_As601),lato:H.team,x:+H.x.toFixed(1),y:+H.y.toFixed(1)});
      }
      else if(famPass){
        E(_crx218?'cross':'passaggio',{da:chi(H),a:chi(R),kind:'corto',from:da(H),to:R?da(R):null,fuori:!ok});
        /* [giro 11 PO-218 cross] IL CROSS SBAGLIATO HA IL SUO FATTO. Misurato (enumerazione su motore vero, cast con difensore e portiere):
           il cross bloccato dal portiere (riquadro «Il portiere esce e la prende», 3D presa) era registrato «intercetto» del difensore, e il
           cross fuori misura (riquadro «fuori», 3D oltre la linea) «spazzata» del difensore. Ora presa del portiere e pallone fuori. Rosso __CPM_NO_CROSS218 */
        if(!ok&&_x218&&_crx218&&(_ok218==='saved'||_ok218==='save')&&K)E('presa',{gk:chi(K)});
        else if(!ok&&_x218&&_crx218&&_fam218==='fuori')E('fuori',{da:chi(H),x:+H.x.toFixed(1),y:+H.y.toFixed(1)});
        else if(!ok&&key==='intercept'&&D&&_fam218!=='fuori')E('intercetto',{chi:chi(D),da:chi(H),x:+H.x.toFixed(1),y:+H.y.toFixed(1)});/* [7.999.154 PO-218] un passaggio fuori misura non e' un intercetto */
        else if(!ok&&_crx218&&D)E('spazzata',{chi:chi(D),corner:false});
        if(ok&&R){if(!(key==='assist'||key==='goal'))E('ricezione',{chi:chi(R),da:chi(H)});/* chi conclude di prima non controlla: niente ricezione */
          if(key==='assist'||key==='goal'){if(K)E('tuffo',{gk:chi(K)});E('tiro',{chi:chi(R),from:da(R),intent:fam==='cross'?'header':null,to:porta('goal'),esito:'goal'});E('gol',{chi:chi(R),assist:chi(H),lato:R.team,x:+R.x.toFixed(1),y:+R.y.toFixed(1)});}}
        if(fam==='cross'&&D)E('pressione',{chi:chi(D),su:chi(R||H)});
      }
      else if(famDefX){
        if(ok)E('spazzata',{chi:chi(H),corner:false});
        else if(D&&key!=='goal_against')E('conduzione',{chi:chi(D),from:da(D)});
      }
      else if(famDef){
        if(ok&&D)E('contrasto',{modo:modo(H),chi:chi(H),su:chi(D),x:+H.x.toFixed(1),y:+H.y.toFixed(1)});
        else if(D)E('conduzione',{chi:chi(D),from:da(D)});/* l'avversario la scampa e prosegue */
      }
      else{
        if(famDrib)E('conduzione',{chi:chi(H),from:da(H)});
        if(key==='goal'){tiroEroe('goal');const _A437=(_g437&&d.nome437)?(perNome437(d.nome437)||vicino437()):null;E('gol',{chi:chi(H),assist:chi(_A437),lato:H.team,x:+H.x.toFixed(1),y:+H.y.toFixed(1)});}
        else if(key==='assist'){E('passaggio',{da:chi(H),a:chi(R),kind:'corto',from:da(H),to:R?da(R):null});if(ok&&R){if(K)E('tuffo',{gk:chi(K)});E('tiro',{chi:chi(R),from:da(R),to:porta('goal'),esito:'goal'});E('gol',{chi:chi(R),assist:chi(H),lato:R.team,x:+R.x.toFixed(1),y:+R.y.toFixed(1)});}}
        /* [7.999.154 PO-218 «i pop di chiusura scena non rispecchiano la verita'»] UN SOLO TIPO D'ERRORE. Misurato (4 partite vere): il gioco
           decide il dettaglio dell'errore (outKind: parata, palo, murato, fuori, fallo subito) e da li' derivano 3D e riquadro, mentre qui il
           tiro sbagliato era SEMPRE «fuori» e il fallo subito un contrasto perso. Ora il motore riceve outKind e racconta lo stesso fatto.
           Rosso __CPM_NO_ESITI218. */
        if(!ok&&_fam218==='foul'&&(key==='intercept'||key==='through'||key==='miss')){E('fallo',{chi:D?chi(D):null,su:chi(H),per:H.team,x:+H.x.toFixed(1),y:+H.y.toFixed(1)});}/* il fallo subito e' un fallo, non un contrasto perso */
        else if(!ok&&key==='intercept'&&famDrib&&D)E('contrasto',{modo:modo(D),chi:chi(D),su:chi(H),x:+H.x.toFixed(1),y:+H.y.toFixed(1)});/* il dribbling fermato e' un contrasto */
        else if(!ok&&key==='intercept'&&famDrib&&!D&&!(typeof window!=='undefined'&&window&&(window.__CPM_NO_DRIB241||window.__CPM_NO_ESITI241)))E('contrasto',{modo:'piedi',chi:null,su:chi(H),x:+H.x.toFixed(1),y:+H.y.toFixed(1)});/* [giro 41 PO-218] senza difensore nel cast il dribbling fermato cadeva sul ramo del TIRO murato (censimento esiti-241, gi150: «conduzione, tiro:blocked» mentre il 3D mostra la scivolata sulla conduzione). Resta un contrasto. Rosso __CPM_NO_DRIB241 */
        else if(!ok&&key==='intercept'&&(_fam218==='saved'||_fam218==='post'||_fam218==='fuori')){const es=_fam218;tiroEroe(es);if(es==='saved'&&K)E('parata',{gk:chi(K),chi:chi(H),corner:false});else if(es==='post')E('palo',{chi:chi(H)});}
        else if(!ok&&key==='intercept'){tiroEroe('blocked');if(D)E('murato',{chi:chi(D),su:chi(H)});}
        else if(key==='save'||key==='miss'||key==='miss_easy'||key==='post'||(rew==='goal'&&!ok)){/* un'«occasione» riuscita (chance) NON e' un tiro */
          const es=key==='save'?'saved':key==='post'?'post':(_fam218==='saved'||_fam218==='post'||_fam218==='blocked')?_fam218:'fuori';if(es==='blocked'){tiroEroe('blocked');if(D)E('murato',{chi:chi(D),su:chi(H)});}else{tiroEroe(es);if(key==='miss_easy'){const _q17=_pag(HERO);if(_q17)_q17.sprechi=(_q17.sprechi|0)+1;}/* [7.999.17] il gol fatto sbagliato pesa in pagella */
          if(es==='saved'&&K)E('parata',{gk:chi(K),chi:chi(H),corner:false});else if(es==='post')E('palo',{chi:chi(H)});}}
        else if(ok&&(key==='recovery'||key==='intercept'||key==='tackle')&&D)E('contrasto',{modo:modo(H),chi:chi(H),su:chi(D),x:+H.x.toFixed(1),y:+H.y.toFixed(1)});
      }

      /* [7.999.3 PASSO 3 — IL GOL SUBITO IN SCENA ENTRA NEL TABELLINO. Rosso __CPM_NO_RISOLVI] Una scena difensiva fallita con
         esito goal_against alza il tabellone del live (away+1) ma qui non generava nulla: il motore contava un gol in meno
         dell'avversario. Ora il tiro e il gol si scrivono come fatti del motore. Marcatore: il duellante del cast se e'
         avversario, altrimenti l'avversario di movimento piu' vicino all'eroe. */
      if(key==='goal_against'&&!ok&&!(typeof window!=='undefined'&&window.__CPM_NO_RISOLVI)){const _lA=H.team===HOME?AWAY:HOME;
        let Sx=(D&&D.team===_lA)?D:null;if(!Sx){const w=piuVicino(H.x,H.y,_lA,{noGk:true});Sx=w&&w.p?w.p:null;}
        if(Sx){E('tiro',{chi:chi(Sx),from:da(Sx),esito:'goal'});E('gol',{chi:chi(Sx),assist:null,lato:Sx.team,x:+Sx.x.toFixed(1),y:+Sx.y.toFixed(1)});}}
      if(K&&out.some(e=>e.t==='tiro'))out.unshift((()=>{const e=ev('pronto',{scena:true,fam:d.tipo||null,gk:chi(K)});return e;})());/* il portiere si mette in posizione prima del tiro */
      if(!famDef&&(!ok||out.some(e=>e.t==='tiro'&&e.chi&&e.chi.i===HERO&&(e.esito==='fuori'||e.esito==='post'||e.esito==='saved'))))E('rammarico',{chi:chi(H)});/* l'eroe si prende la testa fra le mani quando la sua giocata non riesce */
      if(d.gkCall&&MIO_GK&&ok){E('presa',{gk:chi(MIO_GK)});E('rilancio',{gk:chi(MIO_GK)});}/* chiamato il portiere: presa e rilancio con le mani */
      if(D&&out.some(e=>e.t==='tiro'&&e.chi&&e.chi.i===HERO&&e.esito!=='blocked'))E('pressione',{chi:chi(D),su:chi(H)});/* il difensore del cast chiude sul tiro dell'eroe (il 3D lo mostra con la reazione del reparto) */
      /* [giro 389] col punto della scena (d.punto389, coordinate del live = motore) il fallo subito dall'eroe diventa un piazzato della SUA
         squadra, fischiato alla ripresa (_fischia389): niente riga «fallo» qui, la scrive il fermo (rigore o punizione) col nome di chi
         l'ha commesso. Senza il punto (o col rosso) resta il comportamento di prima. */
      const _p389=(key==='win_freekick'&&d.punto389&&d.punto389.x!=null&&!no389())?d.punto389:null;
      if(_p389){const _lA=altro(H.team);const _px=clamp(+_p389.x,0,100),_py=clamp(+_p389.y,0,100);
        const _F=(D&&D.team===_lA)?D:((piuVicino(_px,_py,_lA,{noGk:true})||{}).p||null);const _dec=falloCercato389(advDi(_px,H.team),_py);
        S.pend389={kind:_dec.kind,lato:H.team,x:_px,y:_py,chi:chi(_F),su:chi(H),min:S.min|0};
        if(typeof window!=='undefined'&&window){try{const _w=(window.__CPM_F389=window.__CPM_F389||[]);if(_w.length<60)_w.push({fase:'deciso',kind:_dec.kind,x:+_px.toFixed(1),y:+_py.toFixed(1),adv:+_dec.adv.toFixed(1),min:S.min|0});}catch(_eW){}}}
      if(key==='fouled'||key==='win_freekick'){if(!_p389)E('fallo',{per:H.team===HOME?AWAY:HOME,x:+H.x.toFixed(1),y:+H.y.toFixed(1)});
        /* [7.999.9 CARTELLINO — Passo 4. Rosso __CPM_NO_CARTA9] chi ferma l'eroe col fallo rischia il cartellino con la STESSA regola
           di ogni fallo della partita (_cart913: un giallo ogni 5-6 falli, di piu' se l'azione era avanzata). Prima il fallo
           subito in scena non passava mai dall'arbitro. Colpevole: il duellante del cast se avversario, altrimenti il piu' vicino. */
        if(!(typeof window!=='undefined'&&window.__CPM_NO_CARTA9)){const _lA=H.team===HOME?AWAY:HOME;let F=(D&&D.team===_lA)?D:null;if(!F){const w=piuVicino(H.x,H.y,_lA,{noGk:true});F=w&&w.p?w.p:null;}
          if(F){const _n9=S.eventi.length;const _fz=(typeof window!=='undefined'&&window.__CPM_FORZA_CARTA9)||null;/* solo collaudo: il cartellino a comando */
            if(_fz)ev(_fz==='red'?'espulsione':'ammonizione',{chi:chi(F),su:chi(H),lato:F.team});else _cart913(F,H,advDi(H.x,H.team));
            for(const e of S.eventi.slice(_n9)){e.scena=true;out.push(e);}}}}
      else if(key==='foul'){E('fallo',{chi:chi(H),x:+H.x.toFixed(1),y:+H.y.toFixed(1)});
        /* [7.999.9] il cartellino dell'eroe lo decide la partita (carriera: squalifica) e qui diventa un fatto del motore */
        if(d.carta&&!(typeof window!=='undefined'&&window.__CPM_NO_CARTA9))E(d.carta==='yellow'?'ammonizione':'espulsione',{chi:chi(H),lato:H.team});}
      if(d.corner)E('corner',{per:H.team,x:+H.x.toFixed(1),y:+H.y.toFixed(1)});
    }catch(_eR){}
    /* MISURATO (tabellino-coerenza, prima stesura): lasciati in S.eventi, questi fatti uscivano dal tick successivo, la cronaca
       li raccontava come un gol NUOVO e il tabellone contava due volte (6-2 contro 3-2 del motore). Sono gia' contati da `ev`
       e il chiamante li riceve qui: dalla coda del tick si tolgono. */
    S.eventi.splice(_n0);return out;}
  };
  const occasione=(min)=>{const P=g[HERO];const m0=S.min;if(min!=null)S.min=min|0;const ok=V2&&!S.scena&&_occV2Pronta(P);S.min=m0;
    return ok?{k:(S._nOccV2|0),auto:sceltaAutoV2(P),zona:zonaDi(advDi(P.x,P.team),P.y),x:+P.x.toFixed(1),y:+P.y.toFixed(1)}:null;};
  const espulsi=()=>Object.keys(S.cartellini||{}).filter(k=>S.cartellini[k].r).map(Number);
  /* [7.999.2] l'xG di un punto del campo per la squadra dell'eroe (verso di attacco = x crescente): lo usa l'highlight per decidere
     la sua giocata con lo STESSO modello che decide i tiri di tutti gli altri */
  const addebita=(x)=>{if((typeof window!=='undefined'&&window&&window.__CPM_NO_PUNT36))return;const v=+x*((typeof window!=='undefined'&&window&&window.__CPM_DEB36_K!=null&&(new URLSearchParams(window.location.search||'')).get('cpmtest')==='1')?+window.__CPM_DEB36_K:((typeof window!=='undefined'&&window&&window.__CPM_NO_DEB190)?1:0.25));/* [7.999.122 PO-190 seconda parte, decisione PO 03/10 «alleggerire il debito»] MISURATO dal salvataggio S12 dopo la 7.999.121 (stessi avversari e semi, ~21 partite per braccio): debito pieno 1,38 gol a partita (compagni 0,19, quota eroe 86%), 50% 1,65 (0,35, 79%), 25% 2,00 (0,67, 67%), nessuna partita da 6 gol. La scena dell'eroe toglie ai compagni un quarto dei suoi gol attesi. Rosso __CPM_NO_DEB190 *//* [7.999.120 PO-190] __CPM_DEB36_K: solo collaudo (cpmtest), scala del debito per misurare la taratura */if(v>0&&isFinite(v)){S.debito36=Math.round(((S.debito36||0)+v)*1000)/1000;S.conta.addebitato36=Math.round(((S.conta.addebitato36||0)+v)*1000)/1000;}};/* [7.999.36] gol attesi di una scena dell'eroe */
  const xgPunto=(x,y,intent,press)=>{try{if(!V2)return null;return xgV2({team:HOME,x:clamp(+x||50,0,100),y:clamp(+y||50,0,100)},intent||null,press==null?4:+press);}catch(_e){return null;}};
  /* [7.999.82 — BRAIN UNICO. Direttiva PO 30/09: «succRate deve essere calcolato da brain, deve essere l'unico cervello / motore del gioco»]
     La probabilita' della giocata dell'eroe nella scena non viene piu' da una formula della partita vissuta (succRate + moltiplicatore q
     fino a x2, che per un eroe forte RADDOPPIAVA l'occasione: meta' della coda di goleade misurata al banco): la calcola il MOTORE con gli
     stessi modelli con cui gioca i 22 —
       · tiro/testa/volee/piazzati: xG del punto (xgV2) reso «grande occasione» come da scelta PO 7.999.2 (0,28+0,8·xG, tetto 0,6; il
         rigore resta il suo xG), per il duello FINALIZZAZIONE: tiro dell'eroe contro posizionamento del difensore piu' vicino (±1%/punto);
       · assist: passaggio riuscito (passaggio dell'eroe contro chi legge la linea) x grande occasione del compagno qualche metro avanti;
       · dribbling: il duello uomo contro uomo del motore (pCond/eseguiOccV2: dribbling+velocita' contro fisico+posizionamento);
       · difesa: lo stesso duello a parti invertite; · il resto: conduzione (abilita' della giocata contro posizionamento).
     Il contesto della scena (marcatura, meteo, momento, forma, morale, fatica, mister, pubblico, fiducia) arriva come `mods` e i freni di
     partita (gestione del vantaggio, anti-farm) come `mult`: entrano QUI, non piu' sommati fuori. Rosso (nella partita): __CPM_NO_BRAIN82. */
  const probEroe=(o)=>{try{if(!V2)return null;o=o||{};const H=g[HERO];const st=o.stats||{};const A=(k)=>clamp(+st[k]||60,30,99);
    const x=clamp(+o.x||60,0,100),y=clamp(+o.y||50,0,100);
    let D=null,dd=99;if(H){for(const q of g){if(!attivo(q)||q.team===H.team||q.gk)continue;const d=hyp(q.x,q.y,H.x,H.y);if(d<dd){dd=d;D=q;}}}
    const _fo=(o.oppForza!=null)?clamp(+o.oppForza,40,95):null;/* solo per il banco: un avversario di forza data */
    const b=_fo!=null?{tiro:_fo,tecnica:_fo,passaggio:_fo,dribbling:_fo,velocità:_fo,fisico:_fo,mentalità:_fo,posizionamento:_fo}:D?attrsDi(D):{tiro:forza.away,tecnica:forza.away,passaggio:forza.away,dribbling:forza.away,velocità:forza.away,fisico:forza.away,mentalità:forza.away,posizionamento:forza.away};
    /* rigore e punizione diretta restano il loro xG (0,76 · al massimo 0,06: il calcio vero). DECISIONE PO 30/09 «realismo da serie A»:
       MISURATO sul flusso vero, l'eroe ha 4-5 scene a partita — trattarle tutte da «grande occasione» (0,28+0,8·xG, 7.999.2) dava a un
       eroe forte ~0,42 a scena, cioe' ~1,4 gol a partita (la coda di goleade: 6-0 con poker). In serie A anche un grande attaccante ha
       circa UNA grande occasione a partita: la scena e' una BUONA occasione, 0,10+0,8·xG fra 0,10 e 0,45 (media ~0,2); su palla alta
       0,08+0,6·xG fra 0,08 e 0,30. Bersaglio: eroe forte 0,6-0,9 gol a partita. */
    const grande=(xx,yy,intent,alta)=>{const xg=xgV2({team:HOME,x:clamp(xx,0,100),y:clamp(yy,0,100)},intent||null,3);if(intent==='penalty'||intent==='freekick')return xg;return alta?clamp(0.08+0.6*xg,0.08,0.30):clamp(0.10+0.8*xg,0.10,0.45);};
    const fam=o.fam||'altro';let p;const det={fam,opp:Math.round(b.posizionamento),intent:o.intent||null};
    if(fam==='tiro'){const gr=grande(x,y,o.intent,!!o.alta);const sk=clamp(((A('tiro')+A(o.stat||'tiro'))/2-b.posizionamento)*0.010,-0.35,0.35);p=gr*(1+sk);det.gr=+gr.toFixed(3);det.sk=+sk.toFixed(3);}
    else if(fam==='assist'){const _i221=!(typeof window!=='undefined'&&window&&(window.__CPM_NO_221||window.__CPM_NO_INT221))?Math.max(0,A(o.stat==='dribbling'?'dribbling':'passaggio')-70)*0.006:0;const pas=clamp(0.80+(A('passaggio')-b.posizionamento)*0.008+_i221,0.5,_i221>0?0.97:0.95);const gr=0.85*grande(Math.min(94,x+10),50,null,!!o.alta);p=pas*gr;det.pas=+pas.toFixed(3);det.gr=+gr.toFixed(3);}
    else if(fam==='dribbling')p=clamp(0.42+((A('dribbling')+A('velocità'))/2-(b.fisico+b.posizionamento)/2)*0.012,0.18,0.72);
    else if(fam==='difesa')p=clamp(0.46+((A('fisico')+A('posizionamento'))/2-(b.dribbling+b.velocità)/2)*0.012,0.2,0.75);
    else p=clamp(0.55+(A(o.stat||'tecnica')-b.posizionamento)*0.010,0.25,0.8);
    /* [7.999.127 PO-190 terza parte, decisione PO 03/10 «scene dell'eroe un po' meno decisive»] Dopo rigori (7.999.121) e debito
       (7.999.122) l'eroe segnava ancora il 67% dei gol della squadra (obiettivo PO ~50%). Le sue occasioni su azione (tiro e assist,
       NON rigore e punizione diretta, che restano il loro xG) valgono il 25% in meno. Rosso __CPM_NO_SCENE190. */
    det.base=+p.toFixed(3);p=(p+(+o.mods||0))*(o.mult==null?1:+o.mult);
    /* [prima stesura misurata: il taglio sulla BASE arrivava diluito dai modificatori di contesto, base -26% ma p finale -12%, gol
       dell'eroe invariati su 21 partite (1,33 -> 1,38). Il taglio va sulla probabilita' FINALE, dopo contesto e freni di partita.] */
    if((fam==='tiro'||fam==='assist')&&o.intent!=='penalty'&&o.intent!=='freekick'&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_SCENE190))p*=0.75;
    p=clamp(p,0.03,0.85);det.p=+p.toFixed(3);return{p,det};}catch(_e){return null;}};
  /* [7.999.137 PO-202, direttiva PO 05/10 «il brain deve decidere tutto durante la partita»] LA SCENA LA GIOCA IL MOTORE.
     Misurato (docs/governo/misure/2026-10-05-po202-brain-da-solo.md): con lo stesso numero di scene (6,6 contro 6,2) la scena rendeva
     2,4 volte l'occasione del motore, perche' probEroe la trattava da «buona occasione» (0,10+0,8·xG fino a 0,45). Qui il tiro della
     scena e' un tiro del motore: esitoTiroV2 dal punto della scena, con la pressione dei difensori veri, il talento dell'eroe
     (TAL202_K), la gestione del vantaggio — lo stesso modello che decide i tiri degli altri 21 e quelli dell'eroe nella simulazione.
     L'assist e' il passaggio (stessa formula del duello di probEroe) piu' il tiro del compagno qualche metro avanti, deciso da
     esitoTiroV2. Il motore DECIDE e restituisce l'esito; i fatti si registrano come prima (risolviEroe.eventi). */
  const giocaScena=(o)=>{try{if(!V2)return null;o=o||{};const H=g[HERO];if(!H)return null;const st=o.stats||{};const A=(k)=>clamp(+st[k]||60,30,99);
    /* [giro 346 PO-561, rosso __CPM_NO_G346B] I PASSI DELL'EROE CONTANO NELL'ESITO. MISURATO: dal 7.999.137 tiro e assist su azione li gioca
       questa funzione dal punto dove il motore ha visto l'occasione, con la pressione dei difensori del motore: ne' la posizione dopo i
       passi ne' la marcatura della scena (defDist) arrivavano qui — riuscita identica fermo o mosso, mentre la percentuale sul tasto
       (probEroe) si muoveva. Ora `o.mov` porta i passi: (1) il punto del tiro si sposta di quanto si e' spostato l'eroe (K346.pos), e
       con lui distanza, angolo verso la porta e pressione dei difensori veri del motore; (2) lo stacco dal marcatore (sm, da -2 a +2)
       vale ±K346.sp per unita' sui gol attesi del tiro, ±K346.pas sulla riuscita del passaggio (o del duello di protezione) e
       ±K346.ass sul tiro del compagno servito (il passaggio gia' buono era al tetto: staccarsi non dava niente, misurato +0,6%).
       Senza passi (mov nullo) il conto e' identico a prima, sorteggi compresi. __CPM_K346 solo per tarare. */
    const _mv346=(o.mov&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_G346B))?o.mov:null;
    const K346=(typeof window!=='undefined'&&window&&window.__CPM_K346)||{pos:1,sp:0.10,pas:0.03,ass:0.05};
    const _sm346=_mv346?clamp(+_mv346.sm||0,-2,2):0,_sp346=1+K346.sp*_sm346;
    const x=clamp((+o.x||60)+(_mv346?K346.pos*(+_mv346.dx||0):0),0,100),y=clamp((+o.y||50)+(_mv346?K346.pos*(+_mv346.dy||0):0),0,100);const x0=H.x,y0=H.y;H.x=x;H.y=y;
    try{const press=pressioneSu(H);const intent=o.intent||(o.fam==='tiro'?'shot':null);
      if(o.fam==='tiro'){const _r221=(!(typeof window!=='undefined'&&window&&(window.__CPM_NO_221||window.__CPM_NO_RES221))&&intent!=='penalty'&&intent!=='freekick')?((typeof window!=='undefined'&&window&&window.__CPM_RES221_K!=null)?+window.__CPM_RES221_K:1.8):1;/* [7.999.159] 1,4 → 1,8: col tetto di 7 scene i gol dell'eroe erano scesi a 0,50 su 60 partite (collaudatrice 2), sotto 0,6-0,9; misura su 16 partite: 0,62 → 0,75 *//* [7.999.156 PO-221, decisione PO 09/10 «se i gol restano sotto 0,6 alzo la resa»] MISURATO su 12 partite per braccio: con 16' fra le occasioni l'eroe passa da 8,0 a 7,0 scene e da 0,75 a 0,50 gol a partita (obiettivo 0,6-0,9). I tiri su azione delle scene valgono 1,4 volte; rigore e punizione diretta restano il loro xG. Rosso __CPM_NO_RES221, __CPM_RES221_K solo per tarare */const es=esitoTiroV2(H,intent,{pressRaw:press,res221:_r221*_sp346});return{ok:es==='goal',esito:es,xg:+(S._xgV2||0).toFixed(3),fam:'tiro',mov:_mv346?{x:+x.toFixed(1),y:+y.toFixed(1),sp:+_sp346.toFixed(3)}:null};}
      if(o.fam==='assist'){let D=null,dd=99;for(const q of g){if(!attivo(q)||q.team===H.team||q.gk)continue;const d=hyp(q.x,q.y,H.x,H.y);if(d<dd){dd=d;D=q;}}
        const b=D?attrsDi(D):{posizionamento:forza.away};const _i221=!(typeof window!=='undefined'&&window&&(window.__CPM_NO_221||window.__CPM_NO_INT221))?Math.max(0,A(o.stat==='dribbling'?'dribbling':'passaggio')-70)*0.006:0;/* [7.999.156 PO-221] uno-due, finta e filtrante intercettati meno se l'eroe ha passaggio/dribbling buoni */const pas=clamp(clamp(0.80+(A('passaggio')-b.posizionamento)*0.008+_i221,0.5,_i221>0?0.97:0.95)+K346.pas*_sm346,0.4,0.97);/* [giro 346] lo stacco apre (o chiude) la linea di passaggio */
        /* [giro 98 D3-bis, collaudo carriera 177 n.4: «Proteggi palla e scarica» giocata come un passaggio, 11 intercetti su 11] LA PROTEZIONE
           E' UN DUELLO FISICO COL MARCATORE: si perde (palla portata via, duello:true) secondo fisico dell'eroe contro fisico del marcatore,
           non secondo passaggio contro posizionamento; vinto il duello lo scarico corto arriva e il compagno conclude come in ogni assist.
           Rosso __CPM_NO_G98D3 */
        if(o.prot&&!(typeof window!=='undefined'&&window&&window.__CPM_NO_G98D3)){const _du98=clamp(clamp(0.82+(A('fisico')-b.fisico)*0.008,0.55,0.95)+K346.pas*_sm346,0.45,0.97);if(rnd()>=_du98)return{ok:false,esito:'intercettato',duello:true,fam:'assist'};}
        else if(rnd()>=pas)return{ok:false,esito:'intercettato',fam:'assist'};
        const _p221=!(typeof window!=='undefined'&&window&&(window.__CPM_NO_221||window.__CPM_NO_POS221));/* [7.999.157 PO-221, decisione PO 10/10 «compagno in posizione da gol»] il passaggio riuscito di un assist mette il compagno davanti alla porta: almeno 88 di avanzamento e quasi centrale (prima: 10 piu' avanti dell'eroe e solo un poco verso il centro, anche da fuori area larghi). Misurato su 7.999.156: compagno a segno 2 volte su 34 */const Rv={team:H.team,eroe:false,x:_p221?Math.min(92,Math.max(88,x+10)):Math.min(94,x+10),y:_p221?50+(y-50)*0.15:50+(y-50)*0.3,i:-1};const _a221=!(typeof window!=='undefined'&&window&&(window.__CPM_NO_221||window.__CPM_NO_ASS221));/* [7.999.156 PO-221, decisione PO 09/10] un assist vero mette il compagno davanti alla porta: dopo il passaggio riuscito tira con pressione 1 invece di 3 (misurato: passaggio arrivato 8 volte su 9, compagno a segno 1 volta su 8) *//* [giro 93 PO-298, rosso __CPM_NO_ASSIST298] IL COMPAGNO SERVITO DAVANTI ALLA PORTA HA UNA GRANDE OCCASIONE. Misurato (12 partite,
   politica «assist»): passaggio arrivato 42 volte su 44, compagno a segno 8 volte su 42 (19%) — il suo tiro era un tiro qualunque del
   motore (xG del punto, con la frenata dei compagni nella partita vissuta). Ora vale la «grande occasione» della decisione PO 7.999.2:
   0,28+0,8·xG del punto, tetto 0,6 (prima della gestione del vantaggio e del debito, che restano). */
const _pr298=_a221?1:3,_in298=o.intent==='header'?'header':'shot';let _r298=1;
if(!(typeof window!=='undefined'&&window&&window.__CPM_NO_ASSIST298)){const _x0=xgV2(Rv,_in298,_pr298);const _fi=(cfg.fin202&&+cfg.fin202.home)||1;_r298=clamp(clamp(0.28+0.8*_x0,0.28,0.6)/Math.max(0.01,_x0*_fi),1,12);}
let es=esitoTiroV2(Rv,_in298,{pressRaw:_pr298,res221:_r298*(1+(+K346.ass||0)*_sm346)});
/* [giro 349 · esiti-241] GANCIO DI COLLAUDO (solo sonde, spento in gioco): __CPM_COMPAGNO_SBAGLIA349 fa sbagliare il tiro del compagno
   DOPO averlo sorteggiato (stessi sorteggi consumati), cosi' la sonda provoca la scena che giudica — la consegna riuscita che resta in
   area («chance») — invece di sperare di trovarla: con la grande occasione del PO-298 il compagno segna spesso e tre pagine «assist» di
   fila davano un «non giudicato» (treno 45255159673). */
if(es==='goal'&&typeof window!=='undefined'&&window&&window.__CPM_COMPAGNO_SBAGLIA349)es='saved';
        return{ok:es==='goal',esito:es,xg:+(S._xgV2||0).toFixed(3),fam:'assist'};}
      return null;}finally{H.x=x0;H.y=y0;}}catch(_e){return null;}};
  /* [7.999.131 PO-202 strumento] REGISTRATORE della partita vissuta: con window.__CPM_REG202 acceso (solo sonde) ogni chiamata dall'esterno
     al motore viene annotata con i suoi argomenti, per rigiocarla fuori dal browser e attribuire la differenza vissuta/simulata. Le
     chiamate interne restano fuori (si avvolge una COPIA degli oggetti). Spento, non cambia nulla. */
  const _reg202=((!cfg.occasioniV2||cfg.brainLive)&&typeof window!=='undefined'&&window&&window.__CPM_REG202)?window.__CPM_REG202:null;
  if(_reg202){const _cl=(x)=>{try{const seen=new WeakSet();return JSON.parse(JSON.stringify(x,(k,v)=>{if(typeof v==='function')return undefined;if(v&&typeof v==='object'){if(v.isObject3D||seen.has(v))return undefined;seen.add(v);}return v;}));}catch(_e){return null;}};
    _reg202.cfg=_cl(cfg);_reg202.log=[];const L=_reg202.log;const W=(n,f)=>function(){if(L.length<60000)L.push([n,_cl(Array.prototype.slice.call(arguments))]);return f.apply(this,arguments);};
    const ch={};for(const k in chiedi)ch[k]=typeof chiedi[k]==='function'?W('chiedi.'+k,chiedi[k]):chiedi[k];
    const re={};for(const k in risolviEroe)re[k]=typeof risolviEroe[k]==='function'?W('risolviEroe.'+k,risolviEroe[k]):risolviEroe[k];
    return{tick:W('tick',tick),chiedi:ch,stato,tabellino,pagelle,registra:W('registra',registra),risolviEroe:re,HERO,_g:g,_S:S,occasione:W('occasione',occasione),espulsi,v2:V2,xgPunto,addebita:W('addebita',addebita),tattica:TAT,probEroe:W('probEroe',probEroe),giocaScena:W('giocaScena',giocaScena),_slot:{h:SLOT_H,a:SLOT_A},_cfg:cfg};}
  return{tick,chiedi,stato,tabellino,pagelle,registra,risolviEroe,HERO,_g:g,_S:S,occasione,espulsi,v2:V2,xgPunto,addebita,tattica:TAT,probEroe,giocaScena,_slot:{h:SLOT_H,a:SLOT_A},_cfg:cfg};/* [giro 215 PO-478] _cfg: la partita vissuta che prosegue simulata (avviso 3D a meta' gara) passa il motore alla simulazione rapida */
}
if(typeof window!=='undefined'){try{window.__CPM_MOTORE_CREA=creaMotorePossesso;}catch(_e){}}
/* [7.999.4 MOTORE UNICO passo 2 — LA SIMULAZIONE RAPIDA E' LO STESSO MOTORE, SENZA GRAFICA. Rosso __CPM_NO_SIMV2]
   Prima la partita simulata (settimana avanzata senza giocarla) era un Poisson a parte (simulateMatch, src/10): due modelli
   per la stessa partita. Qui il motore v2 gioca 90 minuti a 22 decisioni al minuto come nel live, con ripresa dal centro
   all'intervallo. Recupero fisso (1' nel primo tempo, 3' nel secondo): regola mia, dichiarata, non da fonte.
   «home» nel motore e' sempre la squadra dell'eroe; lo stadio dice chi gioca davvero in casa. */
function simulaPartitaMotore(o){o=o||{};
  const P=[[8,50,1],[18,12],[18,38],[18,62],[18,88],[38,25],[38,50],[38,75],[55,22],[55,78]];
  const Q=[[95,50,1],[82,12],[82,38],[82,62],[82,88],[62,25],[62,50],[62,75],[48,20],[48,50],[48,80]];
  const R=i=>i===0?'GK':i<=4?'DF':i<=7?'MF':'AT';/* [7.999.6] i ruoli del gioco: con POR/DIF/CEN/ATT il motore non riconosceva i reparti */
  const gio=P.map((p,i)=>({team:'home',gk:!!p[2],name:'H'+(i+1),rl:R(i),x:p[0],y:p[1]})).concat(Q.map((p,i)=>({team:'away',gk:!!p[2],name:'A'+(i+1),rl:R(i),x:p[0],y:p[1]})));
  /* [7.999.5] occasioni dell'eroe ACCESE: nella partita guardata sono gli highlight, qui le risolve il motore con la scelta piu' probabile dal profilo (scelta PO). Spente, la simulazione perdeva ~0,4 gol a partita e i gol dell'eroe. */
  /* [giro 157 PO-360, rosso __CPM_NO_G157] IL PAVIMENTO DEL MOTORE NON CANCELLA LE DIFFERENZE DI FORZA. creaMotorePossesso porta
     ogni forza sotto 40 a 40 (r.~257): in Primavera 2 (club da 20 a 38) tutte le squadre diventavano 40 contro 40 e la squadra
     dell'eroe, quinta del girone, simulava come contro chiunque (misurato: stesso seme contro un avversario da 30 o da 35 = stesso
     risultato). Il motore confronta le squadre solo per DIFFERENZA (vantDi): si alzano le due forze dello stesso tanto, quanto basta
     a portare la piu' debole a 40, e la differenza resta quella vera. Solo la simulazione rapida: il live non passa di qui. */
  let _fH157=+o.forzaH||65,_fA157=+o.forzaA||65;
  if(!(typeof window!=='undefined'&&window.__CPM_NO_G157)){const _lo157=Math.min(_fH157,_fA157);if(_lo157<40){_fH157+=40-_lo157;_fA157+=40-_lo157;}}
  const M=creaMotorePossesso({v2:true,occasioniV2:true,seed:(o.seed>>>0)||7,stadio:o.stadio==='away'?'away':'home',giocatori:gio,
    eroe:{name:'EROE',x:58,y:50,attivo:o.eroeAttivo!==false,ovr:+o.ovr||70,stile:o.stile||null},forza:{home:_fH157,away:_fA157},tattica:o.tattica||null,lato:'home',gol347:true/* [giro 347 PO-599] */});
  const B=22;
  for(let m=1;m<=46;m++)for(let b=0;b<B;b++)M.tick({min:Math.min(m,45),dt:1/B,dec:true});
  M.chiedi.riprendi({centro:true,lato:'away'});
  for(let m=46;m<=93;m++)for(let b=0;b<B;b++)M.tick({min:Math.min(m,90),dt:1/B,dec:true});
  const t=M.tabellino();if(o.dettaglio)return{home:t.home.gol|0,away:t.away.gol|0,tab:t,pag:M.pagelle(),scelte:(M._S.conta&&M._S.conta.scelte67)||{}};/* [giro 67 PO-098] solo per le sonde */return{home:t.home.gol|0,away:t.away.gol|0,tab:t};}
if(typeof window!=='undefined'){try{window.__CPM_SIM_MOTORE=simulaPartitaMotore;}catch(_e){}}
/* CMAV-MOTORE-END */
