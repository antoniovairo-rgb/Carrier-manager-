/* ========================================================================
 * KORWARD ELITE — frammento n° 09  (dei 21, numerati da 00 a 20)
 * src/09-audio-scout-anagrafiche.jsx
 *
 * AUDIO · SCOUTING · ANAGRAFICHE · CALENDARIO
 *
 * Il comparto audio completo (AudioMgr: musica, sfx, ambiente, impostazioni, cache,
 * dispatcher — sorgenti procedurali, zero asset binari), i report di scouting, i
 * serbatoi di nomi e cognomi per nazionalità, i marchi/nomi da evitare per copyright e
 * la costruzione del calendario e delle classifiche.
 *
 * ----------------------------------------------------------------------
 * RIGHE DELL'ORIGINALE: 6976-8432   ·   1457 righe di 41427
 * La prima riga dopo questa intestazione è la riga 6976 di CARRIER-MANAGER-AV.html.
 * CONVERSIONE: riga N di questo file  =  riga N + 6951 del file generato.
 *
 * NON si modifica CARRIER-MANAGER-AV.html: è GENERATO. Si modifica QUESTO file,
 * poi si esegue `node tools/build-src.mjs`. La prova che nulla è cambiato per
 * sbaglio è `node tools/check-src.mjs`: il ricomposto deve essere identico byte
 * per byte. La riga qui sotto chiude l'intestazione — la build taglia tutto fino
 * a essa compresa, ed è per questo che il risultato torna identico.
 * ========================================================================
 */
/* CMAV-SRC-HEADER-END */
/* ============================================================================
   COMPARTO AUDIO — AudioManager centralizzato (7.62.0)
   ---------------------------------------------------------------------------
   Web Audio API, sorgenti PROCEDURALI (sintetizzate): zero asset binari →
   offline/PWA/Capacitor-safe, 0 peso store, 0 rischio copyright (come stadio/folla).
   REGOLA: nessun componente suona direttamente — tutto passa da AudioMgr.
   Sotto-sistemi: Music · Sfx · Ambient(folla) · Settings · Cache/Preload · Dispatcher.
   Catalogo ESTENDIBILE: ogni voce {synth} può diventare {url:'assets/audio/…'} senza
   toccare il codice (basta registrare l'URL e associarla all'evento) → asset reali
   sostituibili in futuro senza modifiche strutturali.
   GATE-SAFE: no-op silenzioso sotto _CPM_TEST/_SIT_TEST (headless, determinismo); tutto
   in try/catch; AudioContext creato/resumed SOLO al primo gesto utente (autoplay policy).
   ============================================================================ */
/* [giro 921 · PO-578] CURSORI DEL VOLUME NATURALI: l'orecchio sente il volume in modo logaritmico, un cursore lineare «fa tutto» nel primo quarto.
   Il valore SALVATO resta il guadagno lineare (cfg.vol, 0..1: 'cpm-audio' non cambia formato, nessuna migrazione da fare e nessun doppio
   passaggio possibile); cambia solo la posizione del cursore: guadagno = posizione² (posizione 0..100). Chi aggiorna trova il cursore alla
   posizione sqrt(guadagno), quindi il volume effettivo e' IDENTICO a prima. Rosso: window.__CPM_NO_G921 → cursore lineare (posizione = guadagno). */
const _g921On=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G921);
const volPos921=g=>Math.round((_g921On()?Math.sqrt(Math.max(0,g||0)):Math.max(0,g||0))*100);
const posVol921=p=>{const x=Math.max(0,Math.min(100,+p||0))/100;return _g921On()?x*x:x;};
const AudioMgr=(function(){
  /* [giro 402 · PO-577] MISURA DELLA SONORITA' DELLA PARTITA. Solo collaudo: sotto ?cpmtest=1 E con window.__CPM_AUDIO402 l'AudioMgr
     NON e' muto e un ScriptProcessor sull'uscita del master copia i campioni PCM veri (window.__CPM_CAP402_PULL li consegna alla sonda,
     che calcola LUFS integrati / a breve termine / picco vero ITU-R BS.1770). Fuori da quella coppia di condizioni non nasce nulla.
     GUADAGNI DI BUS DICHIARATI _P402 (folla · effetti di gioco · arbitro, SOLO in partita) + limitatore d'uscita (misure prima/dopo in
     docs/sviluppo/RAPPORTO-giro402.md); rosso window.__CPM_NO_G402 = guadagni 1 e nessun limitatore (comportamento di prima). Vale in gioco. */
  const _A402=()=>{try{return typeof window!=='undefined'&&!!window.__CPM_AUDIO402&&/[?&]cpmtest=1/.test(window.location.search||'');}catch(_e){return false;}};
  const _no402=()=>{try{return typeof window!=='undefined'&&!!window.__CPM_NO_G402;}catch(_e){return false;}};
  /* guadagni di bus della partita + limitatore d'uscita (un guadagno puro non basta: il rapporto picco/sonorita' misurato e' 26 dB,
     l'obiettivo ne lascia 17). Per bus e non sul master perche' il giro 172 vuole il letto >= 6 dB sotto gli effetti e i menu bassi:
     i guadagni valgono SOLO in partita (inMatch: enterMatch → exitMatch) e mai sui bus sfx (menu) e music.
     Il limitatore e' sempre in uscita ma e' trasparente sotto soglia: il DynamicsCompressor di Chromium/WebKit aggiunge da se' un guadagno
     di compensazione = 0,6 × la riduzione della curva a 0 dBFS (ginocchio 0: |soglia|×(1−1/rapporto)); un guadagno dopo di lui lo toglie.
     __CPM_T402 {db,thr,knee,ratio,att,rel} = manopola di taratura, letta SOLO sotto il collaudo 402. */
  /* taratura (misura-402.mjs, partita seme 402 registrata senza correzione: −30,2 LUFS, −3,8 dBTP; effetti isolati per il margine del
     giro 172): folla +13 · effetti di gioco +20 · arbitro +12, limitatore RAPIDO a −3 dB (rilascio 10 ms: taglia il colpo senza abbassarne
     la coda, cosi' gli effetti restano >= 6 dB sopra il letto) e limitatore di SICUREZZA a −2,5 dB (rilascio 200 ms: il rapido da solo
     sfora a +2,4 dBTP) → −18,4 LUFS, −1,6 dBTP, margine ~7,2 dB. Il guadagno unico +15 sul master dava −18,3 ma margine 0,8 dB. */
  const _P402={crowd:13,match:20,referee:12,thr:-3,knee:0,ratio:20,att:0.0005,rel:0.01,thr2:-2.5,att2:0.001,rel2:0.2};
  const _p402=()=>{const o={..._P402};try{if(_A402()&&window.__CPM_T402)Object.assign(o,window.__CPM_T402);}catch(_e){}return o;};
  const _bg402=c=>{if(_no402()||!inMatch)return 1;const d=_p402()[c];return d?Math.pow(10,d/20):1;};
  const _comp402=P=>Math.pow(10,-0.6*Math.abs(P.thr)*(1-1/P.ratio)/20);
  const SILENT=()=>((typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&!_A402())||(typeof _SIT_TEST!=='undefined'&&_SIT_TEST&&!_A402())||(typeof window!=='undefined'&&!!window.__CPM_REVIEW))&&!(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&typeof window!=='undefined'&&window.__CPM_AUDIO430&&!window.__CPM_REVIEW);/* [7.243.0 direttiva PO «Elimina audio ed effetti sonori dal wizard!»] FUNZIONE, non costante: il flag __CPM_REVIEW nasce quando si ENTRA in revisione (non al boot) → va letto a ogni chiamata; copre musica, sfx, folla, fischietto e campioni *//* [giro 430] gancio SOLO di collaudo (?cpmtest=1 + window.__CPM_AUDIO430): l'audio non e' muto per costruzione, cosi' il guardiano misura i nodi veri (anche col muto delle Opzioni, che azzera il guadagno ma non impedisce i nodi) *//* [7.243.0 direttiva PO «Elimina audio ed effetti sonori dal wizard!»] FUNZIONE, non costante: il flag __CPM_REVIEW nasce quando si ENTRA in revisione (non al boot) → va letto a ogni chiamata; copre musica, sfx, folla, fischietto e campioni *//* [unione lavoro/207] valgono insieme il gancio 430 (main) e il gancio 402 */
  const LSK='cpm-audio';
  const CATS=['music','match','sfx','crowd','referee'];// bus reali; tel/vibr = predisposti (nessun bus)
  const DEF={master:0.85,
    vol:{music:0.3,match:0.85,sfx:0.75,crowd:0.85,referee:0.7},/* [7.64.0] musica menu più bassa di default (era troppo presente) */
    on:{music:true,match:true,sfx:true,crowd:true,referee:true,tel:false,vibr:false},
    mute:false};
  let cfg;
  try{const j=JSON.parse((typeof safeLS!=='undefined'?safeLS.get(LSK):null)||'null');
    cfg=j?{...DEF,...j,vol:{...DEF.vol,...(j.vol||{})},on:{...DEF.on,...(j.on||{})}}:{...DEF};}catch(_e){cfg={...DEF};}
  cfg.master=1;// [7.97.0 collaudo PO «il volume generale è già gestito dal dispositivo, è ridondante»] slider master RIMOSSO: il master resta SEMPRE a pieno (le voci per-categoria sono il controllo, il volume complessivo lo dà il device). Ripara anche i save con master basso.
  const persist=()=>{try{if(typeof safeLS!=='undefined')safeLS.set(LSK,JSON.stringify(cfg));}catch(_e){}};

  let ctx=null,master=null,bus={},ready=false,unlocked=false,noiseBuf=null;
  let inMatch=false,_pendingScene=null,_curPhase=null;
  // [7.70.0] DROP-IN CAMPIONI REALI: mappa evento→URL. Se un file esiste in assets/audio/, viene DECODIFICATO e sostituisce
  //   il synth (crowdRoar lo preferisce). Registrare qui l'URL è l'UNICO passo per usare un campione royalty-free reale.
  // [7.71.1] PRE-REGISTRATO e attivo-al-drop: appena un file `goal-roar.(ogg|mp3|wav)` compare in assets/audio/sfx/crowd/
  //   il boato del gol suona il campione REALE (crowdRoar lo preferisce). Finché il file NON c'è, il fetch fallisce e si
  //   ricade sul synth (comportamento attuale). Nessun altro passo di codice: basta caricare il file nel repo.
  // [7.72.1] campioni REALI forniti dal PO — priorità sui fallback generati: crowd.roar = boato di gioia allo stadio
  //   (file tolto nel giro 161b) · crowd.bed = brusio di folla da calcio.
  // [giro 20 — PO-238, decisione PO 14/10 «Sostituiscilo»] il brusio mp3 del 7.72.1 (fonte e licenza non
  //   verificabili) e' USCITO dal gioco: crowd.bed e' ora generato da noi (tools/gen-crowd-bed.mjs: rumore modellato +
  //   grani vocali sintetici, seme fisso, nessun campione di terzi). Misura (tools/misura-brusio.mjs): il vecchio aveva
  //   43,8 ms di silenzio in testa (ritardo dell'encoder mp3) → al giunto del loop -46,8 dB per 20 ms ogni 39 s; il nuovo
  //   e' periodico per costruzione (giunto +1,0/-0,8 dB). Rosso: window.__CPM_NO_BRUSIO238 → niente file, synth di riserva.
  const _brusio238On=()=>!(typeof window!=='undefined'&&window.__CPM_NO_BRUSIO238);
  const URL_SFX={
    /* [giro 161b PO-351, decisione PO 11/11 «Togliere il file»] il boato di terzi (licenza propria, non CC0) e' uscito dal repo: col rosso
       __CPM_NO_G149 il boato torna la SINTESI a formanti di crowdRoar (i goal-roar.* restano il vecchio aggancio «basta caricare il file»). */
    'crowd.roar':['assets/audio/sfx/crowd/goal-roar.ogg','assets/audio/sfx/crowd/goal-roar.mp3','assets/audio/sfx/crowd/goal-roar.wav'],
    'crowd.bed':['assets/audio/sfx/crowd/brusio-folla-korward.wav']
  };
  const _bedUrls238=()=>_brusio238On()?URL_SFX['crowd.bed']:[];
  // [giro 149 — PO-351 «effetti e musica piu' belli ed efficaci», fonti SOLO CC0] FILE REALI per gli eventi di partita, interfaccia,
  //   carriera e musica. Ogni file ha la sua riga di licenza in assets/audio/LICENZE.json (generato, con la tabella qui sotto, da
  //   tools/audio-149/prepara-audio.py: stessa sorgente, non possono divergere). Ogg/Opus prima, MP3 di riserva (stesso meccanismo
  //   _tryFetchDecode: un file che non carica o non si decodifica passa al successivo, e se mancano tutti resta la SINTESI di oggi).
  //   Varianti scelte in modo DETERMINISTICO (hash di chiave + seme di partita + contatore, mai la stessa due volte di fila):
  //   nessun Math.random nuovo. Rosso: window.__CPM_NO_G149 → l'audio di prima, identico.
  const _g149On=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G149);
  const A149='assets/audio/';
  const F149={'ball.kick':{g:0.65,f:['sfx/ball/calcio-1','sfx/ball/calcio-2','sfx/ball/calcio-3','sfx/ball/calcio-4']},'ball.pass':{g:0.45,f:['sfx/ball/passaggio-1','sfx/ball/passaggio-2','sfx/ball/passaggio-3']},'ball.header':{g:0.65,f:['sfx/ball/testa-1','sfx/ball/testa-2']},'ball.post':{g:0.55,f:['sfx/ball/palo-1','sfx/ball/palo-2']},'ball.net':{g:0.45,f:['sfx/ball/rete-1']},'ball.bounce':{g:0.55,f:['sfx/ball/contrasto-1','sfx/ball/contrasto-2']},'gk.save':{g:0.7,f:['sfx/ball/parata-1','sfx/ball/parata-2']},'ref.whistle':{g:1.2,f:['sfx/referee/fischio-1','sfx/referee/fischio-2']},'ref.whistle2':{g:1.2,f:['sfx/referee/fischio-doppio']},'ref.whistle_final':{g:1.3,f:['sfx/referee/fischio-finale']},'crowd.roar':{g:0.95,f:['sfx/crowd/boato-1','sfx/crowd/boato-2']},'crowd.applause':{g:0.6,f:['sfx/crowd/applausi-1','sfx/crowd/applausi-2']},'crowd.cheer':{g:0.7,f:['sfx/crowd/esulta-1','sfx/crowd/esulta-2']},'crowd.boo':{g:0.3,f:['sfx/crowd/fischi-1','sfx/crowd/fischi-2']},'crowd.ohh':{g:0.7,f:['sfx/crowd/ohh-1','sfx/crowd/ohh-2']},'ui.click':{g:0.25,f:['sfx/ui/click-1','sfx/ui/click-2','sfx/ui/click-3']},'ui.nav':{g:0.35,f:['sfx/ui/nav-1']},'ui.back':{g:0.35,f:['sfx/ui/indietro-1']},'ui.confirm':{g:0.4,f:['sfx/ui/conferma-1']},'ui.error':{g:0.4,f:['sfx/ui/errore-1']},'ui.popup':{g:0.35,f:['sfx/ui/popup-1']},'ui.close':{g:0.35,f:['sfx/ui/chiudi-1']},'notify.pos':{g:0.4,f:['sfx/notifications/positiva-1']},'notify.neg':{g:0.4,f:['sfx/notifications/negativa-1']},'notify.info':{g:0.35,f:['sfx/notifications/info-1']},'week.advance':{g:0.35,f:['sfx/ui/settimana-1']},'gala.envelope':{g:0.4,f:['sfx/career/busta-1']},'career.contract':{g:0.45,f:['sfx/career/contratto-1']},'career.renew':{g:0.45,f:['sfx/career/rinnovo-1']},'career.record':{g:0.45,f:['sfx/career/record-1']},'career.callup':{g:0.45,f:['sfx/career/convocazione-1']},'career.milestone':{g:0.45,f:['sfx/career/traguardo-1']},'career.levelup':{g:0.45,f:['sfx/career/livello-1']},'season.relegation':{g:0.45,f:['sfx/career/retrocessione-1']},'gala.reveal':{g:0.45,f:['sfx/career/rivelazione-1']},'career.trophy':{g:0.45,f:['music/awards/fanfara-1']},'music.home':{g:0.55,f:['music/menu/spiaggia-loop']},'music.career':{g:0.55,f:['music/career/avventura-loop']},'music.premiazioni':{g:0.55,f:['music/awards/trionfo']},'music.cerimonia':{g:0.55,f:['music/ceremony/il-mondo-e-nostro']},'music.presentazione':{g:0.55,f:['music/ceremony/cacciatori-di-tempeste']},'crowd.bed':{g:0.5,f:['sfx/crowd/letto-1','sfx/crowd/letto-2']},'crowd.swell':{g:0.5,f:['sfx/crowd/caldo-1','sfx/crowd/caldo-2']},'ui.confirm172':{g:0.2,f:['sfx/ui/conferma-morbida']},'ui.popup172':{g:0.16,f:['sfx/ui/apri-morbida']},'notify.pos172':{g:0.18,f:['sfx/notifications/positiva-morbida']},'notify.neg172':{g:0.18,f:['sfx/notifications/negativa-morbida']},'notify.info172':{g:0.14,f:['sfx/notifications/info-morbida']},'week.advance172':{g:0.16,f:['sfx/ui/settimana-morbida']}};
  // [giro 161 — decisioni PO 11/11] tre voci nuove nella stessa tabella (stesso registro, stessa pipeline): l'«ohh» dello stadio
  //   (registrazione CC0 di Commons al posto della sintesi) e i due brani delle CERIMONIE, l'unico posto fuori dalla partita dove
  //   suona la musica (premiazioni · presentazione · fine stagione). Rosso: window.__CPM_NO_G161 → l'audio del giro 149, identico
  //   (ohh sintetico, nessuna musica nelle cerimonie, gol subito muto: l'evento non viene emesso).
  const _g161On=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G161);
  const K161={'crowd.ohh':1,'music.premiazioni':1,'music.cerimonia':1,'music.presentazione':1};
  const CER161={premiazioni:'music.premiazioni',presentazione:'music.cerimonia',finestagione:'music.cerimonia'};
  // [giro 316 — PO-602, scelta del PO dalla pagina d'ascolto del giro 315: candidato C] la SERATA DI PRESENTAZIONE ha il suo brano
  //   («The Storm Chasers», Eldritch Grim, CC0: music.presentazione); la fine stagione tiene music.cerimonia. Stessa accensione e stessa
  //   dissolvenza all'uscita del giro 161 (musicStart/musicStop). Rosso: window.__CPM_NO_G316 → il brano della 7.999.200 anche nella serata.
  const _g316On=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G316);
  // [giro 429 — PO-692] tre candidati CC0 (tools/audio-429/prepara-429.py, righe in LICENZE.json «altri»); B e C restano nei file ma non si usano.
  // [giro 430 — decisione PO 27/11, dopo l'ascolto: brano A «Determined Pursuit (Epic Orchestra Loop)», Emma_MA, CC0; «dove senti la musica
  //   che non ti piace?» → «Schermata iniziale e Video intro»] MISURATO prima (tests/visual/misura-430.mjs, sito 7.999.217, telefono e PC,
  //   primo avvio e successivi): in home e nell'intro NESSUN file di musica partiva (music.home e' spenta dal POC 23/09); suonavano solo il
  //   brusio sintetico di ambienceStart (rumore 2 s in loop, guadagno 0,042, con applausi/«ohh» sintetici ogni 18-36 s) e, nell'intro, i
  //   cinque effetti di _S13. Ora: home · offerte · creazione · provino (fuori dalla partita) e video intro suonano A in loop, con la
  //   dissolvenza del giro 161 (musicStart/musicStop), SENZA il brusio sotto; la musica continua senza ripartire passando da una di queste
  //   schermate all'altra (una sola scena 'home'); si ferma entrando in carriera o in partita. Rosso: window.__CPM_NO_G430 → la 7.999.217.
  const _g430On=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G430);
  const MENU430='music/menu/429-a-orchestra';
  const _MENU430=/^(home|offers|create|trial|cinematic)$/;
  let _intro430=false;
  let _suona429=null;
  const _cerMk316=(c)=>(c==='presentazione'&&_g316On())?'music.presentazione':CER161[c];
  let _cer161=null,_ga161=0;
  // [giro 172 — PO-369 «l'audio del pubblico e' terribile» (finto/sporco · troppo forte · sempre uguale) e PO-370 «effetti nel menu»
  //   («piu' discreti e brevi»)] MISURATO prima (tools/audio-172/misura-file.py, tests/visual/misura-172.mjs): il letto era un file
  //   SINTETICO di 23,8 s in loop fisso (25 ripetizioni identiche in 10 minuti, salto al giunto 1,6 volte il passo tipico), a -29,0
  //   LUFS momentanei contro -27,9 degli effetti di gioco (margine 1,1 dB); un suono di menu a OGNI tocco (100 su 100 tocchi); suoni
  //   d'interfaccia lunghi 0,29-0,61 s. Ora: letto = registrazione CC0 vera dello stadio (due strati) suonata a GRANI seedati (7-11 s,
  //   dissolvenza a potenza costante di 2,5 s, mai la stessa porzione due volte di fila), ~8 dB sotto gli effetti; strati «caldi» sulle
  //   occasioni, calo nei momenti morti; varianti nuove di esultanza/fischi/«ohh»; menu = suoni nuovi < 150 ms, solo su conferme
  //   importanti e notifiche. Nessun Math.random: scelte da hashStr(seme di partita | contatore). Rosso: window.__CPM_NO_G172 → come prima.
  const _g172On=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G172);
  const K172={'crowd.bed':1,'crowd.swell':1,'ui.confirm172':1,'ui.popup172':1,'notify.pos172':1,'notify.neg172':1,'notify.info172':1,'week.advance172':1};
  const N172={'sfx/crowd/esulta-2':1,'sfx/crowd/fischi-2':1,'sfx/crowd/ohh-2':1};/* varianti nuove di eventi gia' esistenti: col rosso non si scelgono */
  const ALIAS172={'ui.confirm':'ui.confirm172','ui.popup':'ui.popup172','notify.pos':'notify.pos172','notify.neg':'notify.neg172','notify.info':'notify.info172','week.advance':'week.advance172'};
  const BED172={xf:2.5,dMin:7,dMax:11,riposo:0.16,tau:8,vicino:4};
  const _log172=[],_logBed172=[];let _bedN172=0,_ui172=0;
  /* il piano dei grani e' una funzione PURA (seme, contatore, grano precedente, durate degli strati): il guardiano la percorre per 10 minuti */
  function _bedPlan172(seed,c,prev,lens){
    const h=hashStr('bed172|'+seed+'|'+c)>>>0,h2=hashStr('bed172o|'+seed+'|'+c)>>>0;
    const li=h%lens.length,len=lens[li],d=BED172.dMin+(h2%1000)/1000*(BED172.dMax-BED172.dMin);
    let o=((h2>>>10)%1000)/1000*len;
    if(prev&&prev.li===li){const dd=Math.abs(o-prev.o),dc=Math.min(dd,len-dd);if(dc<BED172.vicino)o=(o+len/2)%len;}
    return {li,o:+o.toFixed(3),d:+d.toFixed(3)};
  }
  const _ALIAS149={};/* le fanfare (trofeo/promozione/gala) passano da fanfare(): file della fanfara + applausi veri */
  const _cat149=k=>/^(ball|gk)\./.test(k)?'match':/^ref\./.test(k)?'referee':/^crowd\./.test(k)?'crowd':/^music\./.test(k)?'music':'sfx';
  const _buf149={};let _seed149=0;const _cnt149={},_last149={},_plays149={};
  function _pick149(k,n){const c=_cnt149[k]=(_cnt149[k]|0)+1;let i=(hashStr(k+'|'+_seed149+'|'+c)>>>0)%n;if(n>1&&i===_last149[k])i=(i+1)%n;_last149[k]=i;return i;}
  function _load149(){if(_g430On())F149['music.home'].f=[MENU430];/* [giro 430] brano A */Object.keys(F149).forEach(k=>{if(K161[k]&&!_g161On())return;if(k==='music.presentazione'&&!_g316On())return;if(K172[k]&&!_g172On())return;F149[k].f.forEach((n,i)=>{if(N172[n]&&!_g172On())return;_tryFetchDecode([A149+n+'.ogg',A149+n+'.mp3'],0,buf=>{(_buf149[k]||(_buf149[k]=[]))[i]=buf;if(_cer161&&CER161[_cer161]===k&&!mus)_cerStart161();
      if(k==='music.home'&&_g430On()&&!inMatch&&!_cer161&&(_intro430||_MENU430.test(String(_curPhase))))musicStart('home');/* [giro 430] il file arriva dopo lo sblocco: parte appena decodificato */
      if(k==='crowd.bed'&&inMatch&&bed&&!bed.g172&&!_matchHushed)_swapBed172();/* [giro 172] il letto vero arriva dopo l'avvio: passa ai grani in dissolvenza */});});});}
  function _play149(name,mul,catOver){
    if(!_g149On()||!ready)return false;
    const k=(_g172On()&&ALIAS172[name])||_ALIAS149[name]||name,E=F149[k],L=_buf149[k];if(!E||!L)return false;if(K161[k]&&!_g161On())return false;if(K172[k]&&!_g172On())return false;
    const n=E.f.length;let i,t=0;
    if(_g172On()||!E.f.some(f=>N172[f])){i=_pick149(k,n);while(!L[i]&&t<n){i=(i+1)%n;t++;}}
    else{const ok=E.f.map((f,j)=>j).filter(j=>!N172[E.f[j]]);i=ok[_pick149(k,ok.length)];}/* [giro 172] col rosso le varianti nuove non esistono: stessa scelta di prima */
    if(!L[i])return false;
    if(/^crowd\./.test(k)){_log172.push(k+':'+i);if(_log172.length>4000)_log172.shift();}/* [giro 172] testimone: quale campione e' partito */
    try{const s=ctx.createBufferSource();s.buffer=L[i];const g=ctx.createGain();g.gain.value=E.g*(mul==null?1:mul);
      s.connect(g);g.connect(dest(catOver||_cat149(k)));s.start();
      s.onended=()=>{try{s.disconnect();g.disconnect();}catch(_e){}};
      _plays149[k]=(_plays149[k]|0)+1;if(k!==name)_plays149[name]=(_plays149[name]|0)+1;return true;}catch(_e){return false;}
  }
  const _urlBufs={};let _samplesTried=false;
  function _tryFetchDecode(urls,i,onOk){
    if(!ctx||i>=urls.length)return;
    fetch(urls[i]).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(ab=>ctx.decodeAudioData(ab)).then(buf=>onOk(buf)).catch(()=>_tryFetchDecode(urls,i+1,onOk));
  }
  function loadSamples(){
    if(_samplesTried||SILENT()||!ready)return;_samplesTried=true;
    if(_g149On())try{_load149();}catch(_e){}
    try{Object.keys(URL_SFX).forEach(k=>{if(k==='crowd.roar'&&_g149On())return;const v=k==='crowd.bed'?_bedUrls238():URL_SFX[k];_tryFetchDecode(Array.isArray(v)?v:[v],0,buf=>{_urlBufs[k]=buf;if(k==='crowd.bed'&&inMatch&&bed&&!bed.real)_swapBedToReal();});});}catch(_e){}
  }
  function playSample(key,peak,cat,dur){
    if(!ready||!_urlBufs[key])return false;
    try{const s=ctx.createBufferSource();s.buffer=_urlBufs[key];const g=ctx.createGain();const pk=peak==null?0.85:peak;g.gain.value=pk;
      s.connect(g);g.connect(dest(cat||'crowd'));
      const bd=_urlBufs[key].duration;
      if(dur&&dur>0.25&&dur<bd){const t=now();g.gain.setValueAtTime(pk,t+dur-0.5);g.gain.linearRampToValueAtTime(0.0001,t+dur);s.start(t);s.stop(t+dur+0.05);}/* [7.72.1] campione lungo → suona solo i primi `dur`s con fade */
      else s.start();
      s.onended=()=>{try{s.disconnect();g.disconnect();}catch(_e){}};return true;}catch(_e){return false;}
  }
  const _last={};                 // anti-ripetizione varianti
  let _played=0;                  // debug: sfx totali suonati
  const now=()=>ctx?ctx.currentTime:0;

  // ---- INIT (lazy, al primo gesto) --------------------------------------
  function mkNoise(sec){
    const len=Math.floor(ctx.sampleRate*sec),b=ctx.createBuffer(1,len,ctx.sampleRate),d=b.getChannelData(0);
    let last=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;last=(last+0.02*w)/1.02;d[i]=last*3.0;}// rumore brownish
    return b;
  }
  function ensureCtx(){
    if(ready||SILENT())return ready;
    try{
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
      ctx=new AC();
      master=ctx.createGain();master.gain.value=cfg.mute?0:cfg.master;
      let _out402=master;/* [giro 402] ultimo nodo prima dell'uscita: il limitatore, o il master nel rosso */
      if(!_no402()){try{const P=_p402();const lim=(src,thr,att,rel)=>{const L=ctx.createDynamicsCompressor();L.threshold.value=thr;L.knee.value=P.knee;L.ratio.value=P.ratio;L.attack.value=att;L.release.value=rel;const C=ctx.createGain();C.gain.value=_comp402({thr,ratio:P.ratio});src.connect(L);L.connect(C);return C;};
        _out402=lim(lim(master,P.thr,P.att,P.rel),P.thr2,P.att2,P.rel2);}catch(_e){_out402=master;}}/* rapido poi sicurezza, ciascuno con la sua compensazione */
      _out402.connect(ctx.destination);
      CATS.forEach(c=>{const g=ctx.createGain();g.gain.value=cfg.on[c]?cfg.vol[c]*_bg402(c):0;g.connect(master);bus[c]=g;});
      if(_A402()){try{/* [giro 402] cattura a 4 canali allineati: 0-1 uscita, 2-3 bus della folla (per tarare i guadagni per bus offline) */
        const sp=ctx.createScriptProcessor(4096,4,1);const mg=ctx.createChannelMerger(4),s1=ctx.createChannelSplitter(2),s2=ctx.createChannelSplitter(2);
        const st2=()=>{const g=ctx.createGain();g.channelCount=2;g.channelCountMode='explicit';g.channelInterpretation='speakers';return g;};/* il mono va ai due canali come sull'altoparlante: lo splitter e' «discreto» e lascerebbe il destro a zero (−3 dB misurati) */
        const u1=st2(),u2=st2();_out402.connect(u1);u1.connect(s1);bus.crowd.connect(u2);u2.connect(s2);s1.connect(mg,0,0);s1.connect(mg,1,1);s2.connect(mg,0,2);s2.connect(mg,1,3);mg.connect(sp);
        const Q=[];let n=0;sp.onaudioprocess=e=>{const b=e.inputBuffer;Q.push([0,1,2,3].map(k=>new Float32Array(b.getChannelData(Math.min(k,b.numberOfChannels-1)))));n+=b.length;};
        sp.connect(ctx.destination);window.__CPM_SP402=sp;/* l'uscita del processore resta a zero: serve solo perche' il grafo lo tiri */
        const b64=a=>{const u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);};
        window.__CPM_CAP402_PULL=()=>{const L=Q.splice(0,Q.length);let t=0;L.forEach(c=>t+=c[0].length);const o=new Float32Array(t*2),f=new Float32Array(t*2);let k=0;
          L.forEach(c=>{for(let i=0;i<c[0].length;i++){o[k]=c[0][i];f[k++]=c[2][i];o[k]=c[1][i];f[k++]=c[3][i];}});
          return {sr:ctx.sampleRate,frames:t,tot:n,state:ctx.state,trim:{crowd:_bg402('crowd'),match:_bg402('match'),referee:_bg402('referee')},b64:b64(o),b64f:b64(f)};};}catch(_e402){}}
      noiseBuf=mkNoise(2.0);
      ready=true;
    }catch(_e){ready=false;}
    return ready;
  }
  function applyBus(){
    if(!ready)return;
    try{master.gain.setTargetAtTime(cfg.mute?0:cfg.master,now(),0.05);
      CATS.forEach(c=>bus[c].gain.setTargetAtTime(cfg.on[c]?cfg.vol[c]*_bg402(c):0,now(),0.06));/* [giro 402] guadagno di bus della partita */}catch(_e){}
  }
  const dest=c=>bus[c]||master;

  // ---- PRIMITIVE SINTESI -------------------------------------------------
  function osc(c,{type='sine',f0=440,f1=null,dur=0.2,peak=0.5,a=0.005,pan=0}={}){
    if(!ready)return;
    try{
      const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,now());
      if(f1!=null)o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),now()+dur);
      const g=ctx.createGain();g.gain.setValueAtTime(0.0001,now());
      g.gain.exponentialRampToValueAtTime(peak,now()+a);
      g.gain.exponentialRampToValueAtTime(0.0001,now()+dur);
      let node=g;
      if(pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;g.connect(p);node=p;}
      o.connect(g);node.connect(dest(c));o.start(now());o.stop(now()+dur+0.03);
      o.onended=()=>{try{o.disconnect();g.disconnect();}catch(_e){}};
    }catch(_e){}
  }
  function noise(c,{dur=0.2,peak=0.5,a=0.004,type='bandpass',f=1200,q=1,pan=0}={}){
    if(!ready)return;
    try{
      const s=ctx.createBufferSource();s.buffer=noiseBuf;s.loop=true;
      const flt=ctx.createBiquadFilter();flt.type=type;flt.frequency.value=f;flt.Q.value=q;
      const g=ctx.createGain();g.gain.setValueAtTime(0.0001,now());
      g.gain.exponentialRampToValueAtTime(peak,now()+a);
      g.gain.exponentialRampToValueAtTime(0.0001,now()+dur);
      let node=g;
      if(pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;g.connect(p);node=p;}
      s.connect(flt);flt.connect(g);node.connect(dest(c));s.start(now());s.stop(now()+dur+0.03);
      s.onended=()=>{try{s.disconnect();flt.disconnect();g.disconnect();}catch(_e){}};
    }catch(_e){}
  }
  const pickVar=(k,n)=>{let i=Math.floor(Math.random()*n);if(n>1&&i===_last[k])i=(i+1)%n;_last[k]=i;return i;};
  const NOTE={C:523.25,D:587.33,E:659.25,F:698.46,G:783.99,A:880,B:987.77,C2:1046.5,D2:1174.7,E2:1318.5,F2:1396.9,G2:1568};
  function arp(names,c,step,peak){if(!ready)return;names.forEach((n,i)=>setTimeout(()=>osc(c,{type:'triangle',f0:NOTE[n]||440,dur:0.28,peak:peak||0.16,a:0.005}),i*step*1000));}
  function fanfare(big){
    if(!ready)return;
    if(_play149('career.trophy')){if(big)_play149('crowd.applause',0.7);return;}
    const seq=[['C',0],['E',0.11],['G',0.22],['C2',0.33],['G',0.46],['C2',0.58]];
    seq.forEach(([n,t])=>setTimeout(()=>{osc('sfx',{type:'sawtooth',f0:NOTE[n],dur:0.55,peak:big?0.2:0.16,a:0.01});osc('sfx',{type:'triangle',f0:NOTE[n]/2,dur:0.55,peak:0.1});},t*1000));
    if(big)crowdApplause(2.2,0.5);
  }
  // fischietto arbitro: bandpass noise + FM warble (kind 1=corto,2=doppio,3=lungo finale)
  function refWhistle(kind){
    if(!ready)return;
    if(_play149(kind===2?'ref.whistle2':kind===3?'ref.whistle_final':'ref.whistle'))return;
    const blow=(t0,dur)=>{try{
      const base=2100,o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(base,now()+t0);
      const lfo=ctx.createOscillator();lfo.type='sine';lfo.frequency.value=17;const lg=ctx.createGain();lg.gain.value=55;lfo.connect(lg);lg.connect(o.frequency);
      const n=ctx.createBufferSource();n.buffer=noiseBuf;n.loop=true;const nf=ctx.createBiquadFilter();nf.type='bandpass';nf.frequency.value=base;nf.Q.value=9;
      const g=ctx.createGain();g.gain.setValueAtTime(0.0001,now()+t0);g.gain.exponentialRampToValueAtTime(0.32,now()+t0+0.02);
      g.gain.setValueAtTime(0.32,now()+t0+Math.max(0.03,dur-0.05));g.gain.exponentialRampToValueAtTime(0.0001,now()+t0+dur);
      o.connect(g);n.connect(nf);nf.connect(g);g.connect(dest('referee'));
      o.start(now()+t0);o.stop(now()+t0+dur+0.03);lfo.start(now()+t0);lfo.stop(now()+t0+dur+0.03);n.start(now()+t0);n.stop(now()+t0+dur+0.03);
      o.onended=()=>{try{o.disconnect();g.disconnect();n.disconnect();nf.disconnect();lfo.disconnect();lg.disconnect();}catch(_e){}};
    }catch(_e){}};
    if(kind===2){blow(0,0.15);blow(0.2,0.15);}
    else if(kind===3){blow(0,0.5);blow(0.55,0.5);blow(1.12,0.75);}
    else blow(0,0.22);
  }

  // ---- FOLLA (letto continuo + reazioni) --------------------------------
  let bed=null,_matchHushed=false;/* [7.104.0] a partita finita (schermata GIORNALE) il letto-folla resta SPENTO anche se l'utente tocca lo schermo (unlock non lo riavvia) */
  const _bedGain=t=>(1.6+t*2.4)*0.138;// [7.72.1] boost del vecchio brusio registrato quieto · [giro 20] ×0,138 = 10^(-17,2/20): il nuovo file e' a -16,9 LUFS contro -34,1 del vecchio → stessa sonorita' in partita; picco in uscita a t=1: 0,52×0,55=0,29 (era 0,55)
  function _startRealBed(base){// letto = brusio di folla in loop (dal giro 20 generato da noi, tools/gen-crowd-bed.mjs)
    const src=ctx.createBufferSource();src.buffer=_urlBufs['crowd.bed'];src.loop=true;
    const g=ctx.createGain();g.gain.value=0.0001;
    src.connect(g);g.connect(dest('crowd'));src.start();
    bed={src,lp:null,g,level:base||0.28,real:true};
    g.gain.setTargetAtTime(_bedGain(base||0.28),now(),1.2);
  }
  function _swapBedToReal(){// il file del letto arriva DOPO l'avvio partita → crossfade synth→reale
    try{const old=bed;bed=null;_startRealBed(old?old.level:0.28);
      if(old){old.g.gain.setTargetAtTime(0.0001,now(),0.8);setTimeout(()=>{try{old.src.stop();old.src.disconnect();old.g.disconnect();if(old.lp)old.lp.disconnect();}catch(_e){}},1600);}
    }catch(_e){}
  }
  // ---- [giro 172] LETTO A GRANI: porzioni di 7-11 s scelte dal piano seedato, sovrapposte con dissolvenza a potenza costante ----
  const _bedGain172=t=>0.125*(0.55+1.5*t);/* a 0,30 (avvio) il letto esce ~8 dB sotto gli effetti (misura nel guardiano audio-172) */
  let _cvIn172=null,_cvOut172=null;
  function _curve172(){if(_cvIn172)return;const N=64;_cvIn172=new Float32Array(N);_cvOut172=new Float32Array(N);for(let j=0;j<N;j++){const a=j/(N-1)*Math.PI/2;_cvIn172[j]=Math.max(0.0001,Math.sin(a));_cvOut172[j]=Math.max(0.0001,Math.cos(a));}}
  function _bedGrain172(){
    if(!bed||!bed.g172||!ready)return;
    try{const L=_buf149['crowd.bed'];const c=++_bedN172;const p=_bedPlan172(_seed149,c,bed.prev,[L[0].duration,L[1].duration]);bed.prev=p;
      _logBed172.push(p.li+':'+p.o);if(_logBed172.length>400)_logBed172.shift();
      _curve172();const buf=L[p.li],X=BED172.xf,t0=Math.max(now()+0.05,bed.next||0);
      const s=ctx.createBufferSource();s.buffer=buf;s.loop=true;const g=ctx.createGain();g.gain.value=0.0001;
      g.gain.setValueCurveAtTime(_cvIn172,t0,X);g.gain.setValueAtTime(1,t0+p.d);g.gain.setValueCurveAtTime(_cvOut172,t0+p.d,X);
      s.connect(g);g.connect(bed.g);s.start(t0,p.o%buf.duration);s.stop(t0+p.d+X+0.05);
      s.onended=()=>{try{s.disconnect();g.disconnect();}catch(_e){}};
      bed.srcs.push(s);if(bed.srcs.length>4)bed.srcs.shift();
      bed.next=t0+p.d;bed.timer=setTimeout(_bedGrain172,Math.max(200,(bed.next-now()-1.0)*1000));}catch(_e){}
  }
  function _relax172(){/* calo nei momenti morti: senza eventi il letto torna verso il riposo (tau 8 s) */
    if(!bed||!bed.g172)return;crowdLevel(bed.level+(BED172.riposo-bed.level)*(1-Math.exp(-1/BED172.tau)));}
  function _bedStart172(base){
    const L=_buf149['crowd.bed'];if(!_g172On()||!ready||!L||!L[0]||!L[1])return false;
    try{const g=ctx.createGain();g.gain.value=0.0001;g.connect(dest('crowd'));
      bed={g,lp:null,src:null,level:base||0.30,real:true,g172:true,srcs:[],prev:null,next:0,timer:null,relax:null};
      g.gain.setTargetAtTime(_bedGain172(bed.level),now(),1.2);_bedGrain172();bed.relax=setInterval(_relax172,1000);return true;}catch(_e){return false;}
  }
  function _bedKill172(b,fade){try{if(b.timer)clearTimeout(b.timer);if(b.relax)clearInterval(b.relax);b.g.gain.setTargetAtTime(0.0001,now(),fade);
    setTimeout(()=>{try{b.srcs.forEach(x=>{try{x.stop();}catch(_e){}});b.g.disconnect();}catch(_e){}},fade*2500);}catch(_e){}}
  function _swapBed172(){try{const old=bed;bed=null;if(!_bedStart172(old?old.level:0.30)){bed=old;return;}
      if(old){old.g.gain.setTargetAtTime(0.0001,now(),0.8);setTimeout(()=>{try{if(old.src){old.src.stop();old.src.disconnect();}old.g.disconnect();if(old.lp)old.lp.disconnect();}catch(_e){}},1600);}}catch(_e){}}
  function crowdStart(base){
    if(!ready||bed)return;
    _matchHushed=false;
    if(_g172On()&&_bedStart172(base))return;
    try{
      if(_urlBufs['crowd.bed']){_startRealBed(base);return;}
      // fallback SYNTH (finché il file reale non è caricato/assente): rumore filtrato
      const src=ctx.createBufferSource();src.buffer=noiseBuf;src.loop=true;
      const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=120;
      const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=760;lp.Q.value=0.3;
      const g=ctx.createGain();g.gain.value=0.0001;
      src.connect(hp);hp.connect(lp);lp.connect(g);g.connect(dest('crowd'));src.start();
      bed={src,lp,g,level:base||0.28,real:false};
      g.gain.setTargetAtTime(0.10+(base||0.28)*0.4,now(),1.0);
    }catch(_e){}
  }
  function crowdLevel(v){
    if(!bed)return;try{const t=Math.max(0.03,Math.min(1,v));bed.level=t;
      if(bed.g172){bed.g.gain.setTargetAtTime(_bedGain172(t),now(),0.5);}
      else if(bed.real){bed.g.gain.setTargetAtTime(_bedGain(t),now(),0.5);}
      else{bed.g.gain.setTargetAtTime(0.09+t*0.45,now(),0.5);if(bed.lp)bed.lp.frequency.setTargetAtTime(560+t*1700,now(),0.6);}}catch(_e){}
  }
  // [7.64.0 collaudo PO «il gol sembra la musichetta di wonder woman»] la vecchia crowdSwell usava un BANDPASS a
  //   frequenza fissa mid-high → rumore filtrato tonale = "whoosh" ansiogeno/magico. Ora la reazione folla è
  //   BROADBAND (highpass+lowpass larghi, nessuna colorazione tonale) con modulazione d'ampiezza «a voci».
  function crowdSwell(dur,peak,bright){
    if(!ready)return;try{
      const src=ctx.createBufferSource();src.buffer=noiseBuf;src.loop=true;
      const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=180;
      const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=bright||1400;lp.Q.value=0.4;
      const g=ctx.createGain();g.gain.setValueAtTime(0.0001,now());
      g.gain.linearRampToValueAtTime(peak||0.5,now()+dur*0.3);g.gain.exponentialRampToValueAtTime(0.0001,now()+dur);
      src.connect(hp);hp.connect(lp);lp.connect(g);g.connect(dest('crowd'));src.start();src.stop(now()+dur+0.06);
      src.onended=()=>{try{src.disconnect();hp.disconnect();lp.disconnect();g.disconnect();}catch(_e){}};
    }catch(_e){}
  }
  function crowdApplause(dur,peak){
    if(!ready)return;try{
      const src=ctx.createBufferSource();src.buffer=noiseBuf;src.loop=true;
      const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=1600;
      const g=ctx.createGain();g.gain.setValueAtTime(0.0001,now());
      g.gain.linearRampToValueAtTime(peak||0.4,now()+0.12);g.gain.setTargetAtTime(0.0001,now()+dur*0.5,dur*0.35);
      // flicker "battito di mani" via LFO (triangle morbido) — rate variato 9-12Hz e profondità ridotta: naturale, non "motore"
      const lfo=ctx.createOscillator();lfo.type='triangle';lfo.frequency.value=9+Math.random()*3;const lg=ctx.createGain();lg.gain.value=(peak||0.4)*0.38;lfo.connect(lg);lg.connect(g.gain);
      src.connect(hp);hp.connect(g);g.connect(dest('crowd'));src.start();src.stop(now()+dur+0.1);lfo.start();lfo.stop(now()+dur+0.1);
      src.onended=()=>{try{src.disconnect();hp.disconnect();g.disconnect();lfo.disconnect();lg.disconnect();}catch(_e){}};
    }catch(_e){}
  }
  // [7.70.0 collaudo PO «gli effetti del gol non sono all'altezza, trova ALTRE STRADE» — 4ª segnalazione] CAMBIO DI TECNICA.
  //   Le 3 versioni precedenti erano rumore filtrato: gli mancava il CARATTERE UMANO (un boato è migliaia di GOLE che fanno
  //   «AAAH» → ha FORMANTI VOCALI). Il bandpass singolo suonava tonale («wonder woman»); il rumore puro suonava sintetico.
  //   Nuova strada: SINTESI A FORMANTI — N voci (oscillatori) a pitch RANDOM su ampio range, con DRIFT lento per voce
  //   (glissando → nessuna nota stabile = boato, non accordo), passate per 2 FORMANTI vocali «ah» (F1~750 · F2~1200, Q basso
  //   = larghi, che SALGONO un filo = bocche che si aprono). Le voci sono il COLORE UMANO, tenute SOTTO un corpo broadband
  //   DOMINANTE (che maschera ogni residuo tonale) + applausi in cima. Preferisce un campione reale se registrato ({url}).
  function crowdRoar(){
    if(!ready)return;
    // strada 1 (preferita): campione REALE di boato (file del giro 149; col rosso un goal-roar.* se mai caricato, ne suono i
    //   primi ~4.2s con fade). Niente synth sopra: la registrazione è completa.
    if(_play149('crowd.roar')){vibrate(60);return;}
    if(_urlBufs['crowd.roar']){try{playSample('crowd.roar',0.95,'crowd',4.2);vibrate(60);return;}catch(_e){}}
    try{
      const t0=now(),T=3.4;
      // --- CORPO broadband (dominante, nessun tono): 3 bande, «AH» che si apre (attacco scalato) + fluttuazione a voci ---
      [[70,420,0.44,0.09],[300,1500,0.50,0.14],[1300,4200,0.28,0.20]].forEach(([hpf,lpf,pk,at])=>{
        const s=ctx.createBufferSource();s.buffer=noiseBuf;s.loop=true;s.playbackRate.value=0.7+Math.random()*0.6;
        const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=hpf;hp.Q.value=0.25;
        const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=lpf;lp.Q.value=0.25;
        const g=ctx.createGain();g.gain.setValueAtTime(0.0001,t0);
        g.gain.linearRampToValueAtTime(pk,t0+at);g.gain.setValueAtTime(pk,t0+1.1);g.gain.exponentialRampToValueAtTime(0.0001,t0+T);
        const mS=ctx.createBufferSource();mS.buffer=noiseBuf;mS.loop=true;const mLp=ctx.createBiquadFilter();mLp.type='lowpass';mLp.frequency.value=6;const mG=ctx.createGain();mG.gain.value=pk*0.26;mS.connect(mLp);mLp.connect(mG);mG.connect(g.gain);
        s.connect(hp);hp.connect(lp);lp.connect(g);g.connect(dest('crowd'));
        s.start(t0);s.stop(t0+T+0.1);mS.start(t0);mS.stop(t0+T+0.1);
        s.onended=()=>{try{s.disconnect();hp.disconnect();lp.disconnect();g.disconnect();mS.disconnect();mLp.disconnect();mG.disconnect();}catch(_e){}};
      });
      // --- VOCI a FORMANTI (carattere umano): pitch random + drift → boato, sotto il corpo (mascherato) ---
      const vBus=ctx.createGain();vBus.gain.setValueAtTime(0.0001,t0);
      vBus.gain.linearRampToValueAtTime(0.15,t0+0.24);vBus.gain.setValueAtTime(0.15,t0+1.0);vBus.gain.exponentialRampToValueAtTime(0.0001,t0+T*0.9);
      const f1=ctx.createBiquadFilter();f1.type='bandpass';f1.frequency.setValueAtTime(640,t0);f1.frequency.linearRampToValueAtTime(820,t0+0.55);f1.Q.value=1.3;
      const f2=ctx.createBiquadFilter();f2.type='bandpass';f2.frequency.setValueAtTime(1040,t0);f2.frequency.linearRampToValueAtTime(1320,t0+0.55);f2.Q.value=1.5;
      const fMix=ctx.createGain();f1.connect(fMix);f2.connect(fMix);fMix.connect(vBus);vBus.connect(dest('crowd'));
      const voices=[];
      for(let i=0;i<12;i++){const o=ctx.createOscillator();o.type=i%3?'sawtooth':'triangle';
        const base=95+Math.random()*155;o.frequency.setValueAtTime(base,t0);
        o.frequency.linearRampToValueAtTime(base*(0.88+Math.random()*0.34),t0+T);/* drift lento random → nessuna nota stabile */
        const og=ctx.createGain();og.gain.value=0.08+Math.random()*0.05;o.connect(og);og.connect(f1);og.connect(f2);
        o.start(t0);o.stop(t0+T+0.05);voices.push({o,og});}
      setTimeout(()=>{try{voices.forEach(v=>{v.o.disconnect();v.og.disconnect();});f1.disconnect();f2.disconnect();fMix.disconnect();vBus.disconnect();}catch(_e){}},(T+0.35)*1000);
      // --- APPLAUSI (grana umana in cima), due strati desincronizzati ---
      crowdApplause(2.6,0.34);
      setTimeout(()=>{try{crowdApplause(2.1,0.26);}catch(_e){}},300);
    }catch(_e){}
    vibrate(60);
  }
  function crowdStop(){
    if(!bed)return;if(bed.g172){const b=bed;bed=null;_bedKill172(b,0.6);return;}try{const b=bed;bed=null;b.g.gain.setTargetAtTime(0.0001,now(),0.6);
      setTimeout(()=>{try{b.src.stop();b.src.disconnect();if(b.lp)b.lp.disconnect();b.g.disconnect();}catch(_e){}},1500);}catch(_e){}
  }

  // [7.101.0 collaudo PO «l'audio folla è disattivato, cosa attivare per rendere il gioco più avvolgente?»]
  //   AMBIENCE nei MENU (fuori dal match): letto SOTTILE di brusio "da stadio/club" (molto più basso del letto-folla
  //   della partita) + eventi lontani sparsi (applauso/coro ovattato ogni ~18-36s) → le schermate non sono più mute
  //   sotto la musica, ma vive. Categoria 'crowd' (rispetta il toggle Folla delle Impostazioni). Mai durante il match.
  let amb=null,ambTimer=null;
  function ambienceStart(){
    if(!ready||amb||inMatch)return;
    try{
      const src=ctx.createBufferSource();src.buffer=noiseBuf;src.loop=true;
      const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=90;
      const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=480;lp.Q.value=0.2;
      const g=ctx.createGain();g.gain.value=0.0001;
      src.connect(hp);hp.connect(lp);lp.connect(g);g.connect(dest('crowd'));src.start();
      g.gain.setTargetAtTime(0.05,now(),2.2);// brusio da concourse: appena percepibile, mai invadente
      amb={src,g};
      const _fire=()=>{ if(!amb||inMatch)return; try{ if(cfg.on.crowd&&!cfg.mute)(Math.random()<0.5?crowdApplause(1.4,0.09):crowdSwell(1.6,0.09,900)); }catch(_e){} ambTimer=setTimeout(_fire,18000+Math.random()*18000); };
      ambTimer=setTimeout(_fire,9000+Math.random()*9000);
    }catch(_e){}
  }
  function ambienceStop(){
    if(ambTimer){clearTimeout(ambTimer);ambTimer=null;}
    if(!amb)return;try{const a=amb;amb=null;a.g.gain.setTargetAtTime(0.0001,now(),0.8);
      setTimeout(()=>{try{a.src.stop();a.src.disconnect();a.g.disconnect();}catch(_e){}},1500);}catch(_e){}
  }

  // ---- MUSICA MENU — [7.96.0 collaudo PO «musica stile FIFA 98, energica»] LOOP RITMICO generativo (era un pad
  //   ambient lento e "assente"): batteria (kick four-on-the-floor + rullante 2&4 + hi-hat 8vi) + basso pulsante +
  //   RIFF di lead brillante su una progressione energica (i-VI-III-VII: Am-F-C-G). ~124 BPM, sintetizzato, loop
  //   perfetto per costruzione, 0 KB. Il volume resta sotto il controllo del cursore Musica del menu Impostazioni.
  const SCENES={
    home:  {bpm:126, bassOct:[110,87.31,130.81,98.00], lead:1.0},   // arioso, lead più presente
    career:{bpm:120, bassOct:[98.00,87.31,110,130.81], lead:0.85},  // più raccolto
    menu:  {bpm:124, bassOct:[110,87.31,130.81,98.00], lead:0.95},
  };
  // [7.101.0 collaudo PO «la musica delle schermate deve essere sempre diversa ed allegra»] più PROGRESSIONI
  //   solari che RUOTANO ogni 8 barre → il loop EVOLVE (non è più lo stesso giro di 4 accordi all'infinito).
  //   Ogni variante = 4 triadi (Hz, una per barra) + walk di basso + pattern del riff di lead. Tutte "maggiori/allegre".
  const _MUS_PROG=[
    {tri:[[440,523.25,659.25],[349.23,440,523.25],[523.25,659.25,783.99],[392,493.88,587.33]],bass:[110,87.31,130.81,98.00],seq:[0,1,2,1,0,1,2,2]},   // Am-F-C-G (energico)
    {tri:[[523.25,659.25,783.99],[392,493.88,587.33],[440,523.25,659.25],[349.23,440,523.25]],bass:[130.81,98.00,110,87.31],seq:[2,1,0,1,2,2,1,0]},   // C-G-Am-F (solare)
    {tri:[[349.23,440,523.25],[523.25,659.25,783.99],[392,493.88,587.33],[440,523.25,659.25]],bass:[87.31,130.81,98.00,110],seq:[0,2,1,2,0,1,2,1]},   // F-C-G-Am (trionfale)
    {tri:[[392,493.88,587.33],[440,523.25,659.25],[349.23,440,523.25],[523.25,659.25,783.99]],bass:[98.00,110,87.31,130.81],seq:[1,2,2,1,0,1,2,0]},   // G-Am-F-C (spinta)
  ];
  const _KICK=[1,0,0,0, 1,0,0,0, 1,0,0,1, 1,0,0,0], _SNARE=[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0], _BASS=[1,0,1,0,1,0,1,1,1,0,1,0,1,0,1,0];
  let mus=null,musScene=null,musTimer=null;
  function _nz(g,t,dur,peak,freq,type){try{if(!noiseBuf){noiseBuf=ctx.createBuffer(1,Math.floor(ctx.sampleRate*0.5),ctx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
    const b=ctx.createBufferSource();b.buffer=noiseBuf;const f=ctx.createBiquadFilter();f.type=type||'highpass';f.frequency.value=freq;const k=ctx.createGain();k.gain.setValueAtTime(peak,t);k.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    b.connect(f);f.connect(k);k.connect(g);b.start(t);b.stop(t+dur+0.02);b.onended=()=>{try{b.disconnect();f.disconnect();k.disconnect();}catch(_e){}};}catch(_e){}}
  function musicStart(key){
    if(!ready||!cfg.on.music)return;
    if(mus&&musScene===key)return;
    musicStop(true);musScene=key;
    if(String(key).indexOf('cer:')===0){const mk=_cerMk316(key.slice(4)),L=mk&&_buf149[mk];
      if(!L||!L[0]){musScene=null;return;}
      try{const g=ctx.createGain();g.gain.value=0.0001;g.connect(dest('music'));g.gain.setTargetAtTime(F149[mk].g,now(),0.5);
        const s=ctx.createBufferSource();s.buffer=L[0];s.loop=false;s.connect(g);s.start();_plays149[mk]=(_plays149[mk]|0)+1;
        mus={g,S:null,step:0,key,src:s,mk};}catch(_e){musScene=null;}
      return;}
    {const mk=key==='career'?'music.career':'music.home',L=_g149On()&&_buf149[mk];
     if(L&&L[0])try{const g=ctx.createGain();g.gain.value=0.0001;g.connect(dest('music'));g.gain.setTargetAtTime(F149[mk].g,now(),0.6);
       const s=ctx.createBufferSource();s.buffer=L[0];s.loop=true;s.connect(g);s.start();_plays149[mk]=(_plays149[mk]|0)+1;_suona429=F149[mk].f[0];
       mus={g,S:null,step:0,key,src:s};return;}catch(_e){}}
    try{
      const S=SCENES[key]||SCENES.menu;const g=ctx.createGain();g.gain.value=0.0001;g.connect(dest('music'));
      g.gain.setTargetAtTime(0.20,now(),0.6);/* presente ma sotto il cursore Musica */
      const stepMs=60000/S.bpm/4;// 16 semicrome per barra
      mus={g,S,step:0,key};
      const kick=(t)=>{const o=ctx.createOscillator(),k=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(48,t+0.10);k.gain.setValueAtTime(0.0001,t);k.gain.exponentialRampToValueAtTime(0.95,t+0.004);k.gain.exponentialRampToValueAtTime(0.0001,t+0.17);o.connect(k);k.connect(g);o.start(t);o.stop(t+0.2);o.onended=()=>{try{o.disconnect();k.disconnect();}catch(_e){}};};
      const snare=(t)=>{_nz(g,t,0.15,0.5,1500,'highpass');const o=ctx.createOscillator(),k=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(200,t);k.gain.setValueAtTime(0.28,t);k.gain.exponentialRampToValueAtTime(0.0001,t+0.11);o.connect(k);k.connect(g);o.start(t);o.stop(t+0.13);o.onended=()=>{try{o.disconnect();k.disconnect();}catch(_e){}};};
      const bass=(t,f,dur)=>{const o=ctx.createOscillator(),k=ctx.createGain(),lp=ctx.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(f,t);lp.type='lowpass';lp.frequency.value=560;k.gain.setValueAtTime(0.0001,t);k.gain.exponentialRampToValueAtTime(0.5,t+0.012);k.gain.setTargetAtTime(0.0001,t+dur*0.6,0.06);o.connect(lp);lp.connect(k);k.connect(g);o.start(t);o.stop(t+dur+0.05);o.onended=()=>{try{o.disconnect();lp.disconnect();k.disconnect();}catch(_e){}};};
      const lead=(t,f,dur,peak)=>{const o=ctx.createOscillator(),o2=ctx.createOscillator(),k=ctx.createGain(),lp=ctx.createBiquadFilter();o.type='square';o2.type='sawtooth';o.frequency.setValueAtTime(f,t);o2.frequency.setValueAtTime(f*1.005,t);lp.type='lowpass';lp.frequency.value=2100;k.gain.setValueAtTime(0.0001,t);k.gain.exponentialRampToValueAtTime(peak,t+0.012);k.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(lp);o2.connect(lp);lp.connect(k);k.connect(g);o.start(t);o2.start(t);o.stop(t+dur+0.03);o2.stop(t+dur+0.03);o.onended=()=>{try{o.disconnect();o2.disconnect();lp.disconnect();k.disconnect();}catch(_e){}};};
      const _v0={home:0,career:1,menu:2}[key]||0;// ogni schermata parte da una progressione diversa
      const advance=()=>{ if(!mus||musScene!==key)return;const s=mus.step%16,bar=Math.floor(mus.step/16)%4,t=now()+0.03;
        const P=_MUS_PROG[(_v0+Math.floor(mus.step/(16*8)))%_MUS_PROG.length];// la progressione RUOTA ogni 8 barre → loop che evolve
        if(mus.step>0&&mus.step%(16*8)===0)_nz(g,t,1.1,0.15,6000,'highpass');// crash morbido al cambio di sezione (freschezza)
        if(_KICK[s])kick(t);
        if(_SNARE[s])snare(t);
        if(s%2===0)_nz(g,t,s%4===2?0.10:0.045,s%4===2?0.11:0.16,8500,'highpass');// hi-hat: aperto sugli 8vi in levare
        if(_BASS[s]){const r=P.bass[bar];bass(t,s%8===0?r:(s%4===0?r*1.5:r),stepMs/1000*1.2);}// basso pulsante col walk d'ottava
        // RIFF di lead: arpeggio della triade della progressione CORRENTE sugli 8vi (step pari), accento sul battere
        if(s%2===0){const tri=P.tri[bar],n=P.seq[(s/2)|0];lead(t,tri[n],stepMs/1000*(s%4===0?2.0:1.4),(s%4===0?0.16:0.11)*S.lead);}
        mus.step++; };
      advance();musTimer=setInterval(advance,stepMs);
    }catch(_e){}
  }
  function musicStop(fade){
    if(!mus){if(musTimer){clearInterval(musTimer);musTimer=null;}return;}
    try{const m=mus;mus=null;musScene=null;if(musTimer){clearInterval(musTimer);musTimer=null;}
      m.g.gain.setTargetAtTime(0.0001,now(),fade?0.4:0.15);
      if(m.src)setTimeout(()=>{try{m.src.stop();m.src.disconnect();}catch(_e){}},fade?900:300);
      setTimeout(()=>{try{m.g.disconnect();}catch(_e){}},fade?900:300);// le note sono one-shot e si auto-dispongono
    }catch(_e){}
  }

  // ---- VIBRAZIONE (predisposizione mobile) ------------------------------
  function vibrate(ms){ try{ if(cfg.on.vibr&&!cfg.mute&&navigator&&navigator.vibrate)navigator.vibrate(ms); }catch(_e){} }

  // ---- CATALOGO SFX (nome logico → sintesi; sostituibile con {url}) ------
  const SFX={
    'ui.click':()=>{const v=pickVar('click',3);osc('sfx',{type:'sine',f0:[520,560,600][v],f1:[470,510,550][v],dur:0.055,peak:0.10,a:0.002});},
    'ui.nav':()=>{const v=pickVar('nav',2);osc('sfx',{type:'triangle',f0:[620,680][v],f1:[760,820][v],dur:0.08,peak:0.11});},
    'ui.back':()=>osc('sfx',{type:'sine',f0:360,f1:290,dur:0.09,peak:0.11}),
    'ui.confirm':()=>{osc('sfx',{type:'sine',f0:560,f1:840,dur:0.14,peak:0.15});},
    'ui.error':()=>osc('sfx',{type:'square',f0:210,f1:150,dur:0.2,peak:0.13}),
    'ui.popup':()=>osc('sfx',{type:'sine',f0:440,f1:640,dur:0.12,peak:0.12}),
    'ui.close':()=>osc('sfx',{type:'sine',f0:520,f1:380,dur:0.1,peak:0.11}),
    'notify.pos':()=>{osc('sfx',{type:'sine',f0:660,f1:990,dur:0.15,peak:0.16});setTimeout(()=>osc('sfx',{type:'sine',f0:990,f1:1320,dur:0.15,peak:0.13}),90);},
    'notify.neg':()=>osc('sfx',{type:'triangle',f0:400,f1:290,dur:0.24,peak:0.14}),
    'notify.info':()=>osc('sfx',{type:'sine',f0:700,f1:700,dur:0.1,peak:0.11}),
    'ball.kick':()=>{const v=pickVar('kick',4);noise('match',{dur:0.09,peak:0.5,type:'lowpass',f:[900,1100,800,1000][v],q:0.7});osc('match',{type:'sine',f0:180,f1:55,dur:0.09,peak:0.24});},
    'ball.pass':()=>noise('match',{dur:0.06,peak:0.28,type:'lowpass',f:1400}),
    'ball.header':()=>{noise('match',{dur:0.07,peak:0.34,type:'lowpass',f:700,q:1});osc('match',{type:'sine',f0:150,f1:75,dur:0.07,peak:0.17});},
    'ball.net':()=>{noise('match',{dur:0.2,peak:0.3,type:'highpass',f:1500});osc('match',{type:'sine',f0:120,f1:70,dur:0.07,peak:0.13});},/* [7.64.0] fruscio della rete + tonfo morbido del pallone (era un "tss" acuto sottile) */
    'ball.post':()=>{const v=pickVar('post',2);osc('match',{type:'triangle',f0:[190,220][v],f1:[150,168][v],dur:0.5,peak:0.4});noise('match',{dur:0.04,peak:0.4,type:'bandpass',f:2000});},
    'ball.bounce':()=>noise('match',{dur:0.05,peak:0.2,type:'lowpass',f:600}),
    'gk.save':()=>{noise('match',{dur:0.12,peak:0.4,type:'bandpass',f:2400,q:0.8});osc('match',{type:'sine',f0:140,f1:70,dur:0.1,peak:0.18});},
    'ref.whistle':()=>refWhistle(1),
    'ref.whistle2':()=>refWhistle(2),
    'ref.whistle_final':()=>refWhistle(3),
    'crowd.ohh':()=>crowdSwell(0.6,0.55,1800),
    'crowd.applause':()=>crowdApplause(1.6,0.5),
    'crowd.cheer':()=>crowdApplause(1.1,0.6),
    'crowd.roar':()=>crowdRoar(),
    'crowd.boo':()=>crowdSwell(0.9,0.3,900),/* [giro 149] fischi della curva: il file CC0 prima, questa sintesi di ripiego (col rosso il fallo resta solo fischietto, come prima) */
    'career.contract':()=>arp(['C','E','G','C2'],'sfx',0.11,0.18),
    'career.renew':()=>arp(['C','E','G'],'sfx',0.1,0.16),
    'career.trophy':()=>fanfare(true),
    'career.record':()=>arp(['G','B','D2','G2'],'sfx',0.1,0.2),
    'career.callup':()=>arp(['C','G','C2','E2'],'sfx',0.12,0.16),
    'career.milestone':()=>arp(['C','E','G','C2'],'sfx',0.09,0.17),
    'career.levelup':()=>arp(['C','E','G'],'sfx',0.09,0.16),
    'season.promotion':()=>fanfare(true),
    'season.relegation':()=>osc('sfx',{type:'triangle',f0:300,f1:150,dur:0.7,peak:0.2}),
    'week.advance':()=>{const v=pickVar('week',2);osc('sfx',{type:'sine',f0:[560,600][v],f1:[720,760][v],dur:0.1,peak:0.11});},
    'gala.envelope':()=>noise('sfx',{dur:0.4,peak:0.18,type:'highpass',f:3000}),
    'gala.reveal':()=>arp(['C','E','G','C2','E2'],'sfx',0.08,0.2),
    'gala.winner':()=>fanfare(true),
    'gala.trophy':()=>fanfare(true),
    // [giro 172] voci nuove (suonano da file; questa e' la sintesi di riserva se il file manca)
    'crowd.bed':()=>crowdSwell(1.2,0.25,900),'crowd.swell':()=>crowdSwell(1.6,0.35,1400),
    'ui.confirm172':()=>osc('sfx',{type:'sine',f0:560,f1:700,dur:0.1,peak:0.07}),'ui.popup172':()=>osc('sfx',{type:'sine',f0:440,f1:560,dur:0.1,peak:0.06}),
    'notify.pos172':()=>osc('sfx',{type:'sine',f0:660,f1:880,dur:0.12,peak:0.07}),'notify.neg172':()=>osc('sfx',{type:'triangle',f0:400,f1:320,dur:0.12,peak:0.07}),
    'notify.info172':()=>osc('sfx',{type:'sine',f0:700,f1:700,dur:0.09,peak:0.06}),'week.advance172':()=>osc('sfx',{type:'sine',f0:520,f1:620,dur:0.1,peak:0.06}),
  };

  // ---- API pubblica ------------------------------------------------------
  function play(name){
    if(SILENT()||!ready)return;
    try{const fn=SFX[name];if(fn){
      _played++;if(name!=='career.trophy'&&_play149(name))return;fn();}}catch(_e){}
  }
  /* [23/09 POC — collaudo PO «musica menu da eliminare»] fuori dalla partita niente musica: resta solo l'ambiente. Rosso __CPM_NO_MUSICA23 */
  const _mus23=(k)=>{if(_cer161&&_g161On())return;/* [giro 161] una cerimonia in corso tiene la sua musica */
    if(_g430On()&&(k==='home'||k==='menu'||k==='intro')){if(_buf149['music.home']&&_buf149['music.home'][0])musicStart('home');else musicStop(true);return;}/* [giro 430] brano A, una sola scena: mai la sintesi (se il file non e' pronto parte al caricamento) */
    if(typeof window!=='undefined'&&window.__CPM_NO_MUSICA23)musicStart(k);else musicStop(true);};
  /* [giro 430] il video intro suona A sopra qualunque schermata (riascolto dalla home o dalle Opzioni); alla chiusura torna la scena di prima */
  function intro(on){on=!!on;if(!_g430On()||on===_intro430)return;_intro430=on;if(SILENT()||!ready||inMatch)return;if(on){_mus23('intro');ambienceStop();}else scene(_curPhase);}
  function _cerStart161(){if(!ready||SILENT()||!_g161On()||inMatch||!_cer161)return;musicStart('cer:'+_cer161);}
  // [giro 161] la cerimonia accende il suo brano all'ingresso e lo spegne in dissolvenza all'uscita (CareerApp, un solo effetto)
  function ceremony(k){const v=(k&&CER161[k])?k:null;if(v===_cer161)return;_cer161=v;
    if(SILENT()||!_g161On()||!ready)return;
    if(v)_cerStart161();else if(musScene&&String(musScene).indexOf('cer:')===0)musicStop(true);}
  function scene(phase){
    _curPhase=phase;
    if(SILENT())return;
    if(!ready){_pendingScene=phase;return;}
    if(_g430On()&&!inMatch&&(_intro430||_MENU430.test(String(phase)))){_mus23(phase==='create'||phase==='trial'?'menu':'home');ambienceStop();return;}/* [giro 430] niente brusio sotto la musica del menu */
    if(phase==='career'){ if(!inMatch){_mus23('career');ambienceStart();} }
    else if(phase==='home'||phase==='offers'){ _mus23('home');ambienceStart(); }
    else if(phase==='create'||phase==='trial'){ _mus23('menu');ambienceStart(); }
    else { musicStop(true);ambienceStop(); }// loading/cinematic → silenzio
  }
  function enterMatch(seed){ _seed149=(seed>>>0)||0;Object.keys(_cnt149).forEach(k=>{delete _cnt149[k];if(!_g172On())delete _last149[k];});/* [giro 172] l'ultimo campione si ricorda anche fra una partita e l'altra: mai lo stesso due volte di fila nemmeno al cambio di partita */ if(SILENT())return; inMatch=true; _matchHushed=false; if(!ready)return; applyBus();/* [giro 402] guadagni di bus della partita */ musicStop(true);ambienceStop(); crowdStart(0.30); }
  // [giro 882 — PO-1009] LA MUSICA DELLA FESTA NELLO SPOGLIATOIO: il brano CC0 «429-b-elettronica» (giro 429, gia' nel registro LICENZE
  //   «altri», mai usato) in loop sul bus della musica, caricato SOLO alla prima festa (800 KB: non entra nel precaricamento di _load149).
  //   Indipendente dalla musica di scena (mus/musScene): la festa si apre col fischio gia' dato, dentro la partita, e si spegne in
  //   dissolvenza alla fine della scena. Rispetta muto, cursore Musica e SILENT. Testimone __CPM_FES882A. Rosso window.__CPM_NO_G882: muta.
  const FES882='music/menu/429-b-elettronica';const _fes882={on:false,buf:null,src:null,g:null,n:0,chieste:0};
  function festa882(on){try{const W=(typeof window!=='undefined')?window:{};W.__CPM_FES882A=_fes882;if(W.__CPM_NO_G882)return;
    if(on){_fes882.chieste++;_fes882.on=true;if(SILENT()||!ready||!ctx||!cfg.on.music)return;
      const go=(buf)=>{if(!_fes882.on||_fes882.src||!buf)return;const g=ctx.createGain();g.gain.value=0.0001;g.connect(dest('music'));g.gain.setTargetAtTime(0.5,now(),0.25);
        const s=ctx.createBufferSource();s.buffer=buf;s.loop=true;s.connect(g);s.start();_fes882.src=s;_fes882.g=g;_fes882.n++;};
      if(_fes882.buf)go(_fes882.buf);else _tryFetchDecode([A149+FES882+'.ogg',A149+FES882+'.mp3'],0,b=>{_fes882.buf=b;go(b);});}
    else{_fes882.on=false;const s=_fes882.src,g=_fes882.g;_fes882.src=null;_fes882.g=null;if(g)try{g.gain.setTargetAtTime(0.0001,now(),0.3);}catch(_e){}if(s)try{s.stop(now()+1.4);}catch(_e){}}}catch(_e){}}
  function exitMatch(){ if(SILENT())return; inMatch=false; applyBus();/* [giro 402] fuori partita guadagno 1 */ crowdStop(); if(ready&&_curPhase==='career'){_mus23('career');ambienceStart();} else if(ready&&_g430On()&&(_intro430||_MENU430.test(String(_curPhase))))scene(_curPhase);/* [giro 430] finito il provino, sulla schermata dei provini torna A */ }
  // [7.102.0 collaudo PO «rumore folla ed effetti della partita devono spegnersi nella schermata del giornale»]
  //   al FISCHIO FINALE (fase 'ended' = rassegna stampa) il letto-folla si SPEGNE (gli effetti di partita sono one-shot
  //   su evento → a ended non ne parte più nessuno). inMatch resta true: la musica menu riparte solo all'uscita reale.
  function hushMatch(){ if(SILENT())return; _matchHushed=true; try{crowdStop();ambienceStop();}catch(_e){} }
  function event(e){
    if(SILENT()||!ready)return;
    try{
      const t=e&&e.type;
      if(t==='ActionResolved'){
        const h=e.hlType;
        if(h==='shot'||h==='freekick'||h==='penalty')play('ball.kick');
        else if(h==='header')play('ball.header');
        else if(h==='cross'||h==='pass'||h==='build'||h==='dribble')play('ball.pass');
        else if(h==='tackle'||h==='def')play('ball.bounce');
        if(_g172On()&&bed&&bed.g172){const occ=/^(shot|freekick|penalty|header|cross)$/.test(h);crowdLevel(Math.min(1,(bed.level||0.3)+(occ?0.2:0.06)));if(occ)_play149('crowd.swell',0.45);}/* [giro 172] l'occasione scalda la curva (strato caldo), il resto appena */
        else if(bed)crowdLevel(Math.min(1,(bed.level||0.3)+0.12));// azione offensiva → letto sale
      } else if(t==='CoherenceCheck'){
        const k=e.outKind;
        if(k==='post'){play('ball.post');if(!_play149('crowd.ohh'))crowdSwell(0.6,0.55,2000);}
        else if(k==='saved'){play('gk.save');if(!_play149('crowd.applause',0.55))crowdSwell(0.5,0.45,2200);}
        else if(k==='corner'){play('ref.whistle');if(!_play149('crowd.ohh',0.55))crowdSwell(0.4,0.3,1400);}
        else if(k==='wide'||k==='blocked'){if(!_play149('crowd.ohh',0.8))crowdSwell(0.5,0.35,1600);}/* [giro 161] l'«ohh» registrato; senza file (o col rosso) la sintesi di prima */
        else if(k==='foul'){play('ref.whistle');_play149('crowd.boo');}
        else if(k==='offside'){play('ref.whistle2');}
      } else if(t==='GoalHero'){ play('ball.net');crowdRoar();if(_g172On()&&bed&&bed.g172)crowdLevel(0.85); }
      else if(t==='GoalTeam'){ play('ball.net');crowdRoar();if(_g172On()&&bed&&bed.g172)crowdLevel(0.85); }/* [giro 172] dopo il boato lo stadio resta acceso e poi si calma da solo */
      else if(t==='GoalAgainst'){ if(_g161On()){_ga161++;if(!_play149('crowd.boo',1.8))crowdSwell(2.2,0.4,900);if(bed)crowdLevel(Math.max(0.16,(bed.level||0.3)-0.1));}else crowdSwell(2.2,0.4,900); }/* [giro 161] fischi della curva sul gol subito (la folla poi si abbassa) */
      else if(t==='HalfTime'){ refWhistle(2);crowdLevel(0.18); }
      else if(t==='MatchEnd'){ refWhistle(3); }
      else if(t==='GalaCue'){ const c=e.cue;
        if(c==='envelope_open')play('gala.envelope');
        else if(c==='winner_reveal')play('gala.reveal');
        else if(c==='winner_enter')play('gala.winner');
        else if(c==='trophy_lift')play('gala.trophy'); }
    }catch(_e){}
  }
  function notifyCue(msg,color){
    if(SILENT()||!ready)return;
    if(_g172On()){const tn=Date.now();if(tn-_ui172<450)return;_ui172=tn;}/* [giro 172] mai due notifiche sonore a raffica */
    try{const m=String(msg||'');const TC=(typeof TH!=='undefined')?TH:{};
      if(color===TC.danger||/❌|⚠️|infortun|svincol|retroces|eliminat|sconfitt|mancat/i.test(m))play('notify.neg');
      else if(/🏆|trofeo|campion|scudetto|record/i.test(m))play('career.trophy');
      else if(/✅|firma|contratt|rinnov|convocat|promoss|qualificat/i.test(m)||color===TC.success)play('notify.pos');
      else play('notify.info');
    }catch(_e){}
  }
  function unlock(){
    if(SILENT())return;
    if(!ready)ensureCtx();
    try{if(ctx&&ctx.state==='suspended')ctx.resume().catch(()=>{});}catch(_e){}
    unlocked=true;loadSamples();/* [7.70.0] carica i campioni reali registrati (se presenti) al primo gesto */
    if(_pendingScene){const p=_pendingScene;_pendingScene=null;scene(p);}
    else if(_curPhase&&!inMatch)scene(_curPhase);
    if(_cer161&&!mus)_cerStart161();
    if(inMatch&&!bed&&!_matchHushed)crowdStart(0.30);/* [7.104.0] non riavviare il letto-folla dopo il fischio finale (schermata giornale) */
  }
  // settings
  function setOn(c,v){cfg.on[c]=!!v;applyBus();persist();}
  function setVol(c,v){if(cfg.vol[c]!=null)cfg.vol[c]=Math.max(0,Math.min(1,v));applyBus();persist();}
  function setMaster(v){cfg.master=Math.max(0,Math.min(1,v));applyBus();persist();}
  function toggleMute(){cfg.mute=!cfg.mute;applyBus();persist();return cfg.mute;}
  // [7.89.0 collaudo PO «se l'app è in background gli effetti sonori devono essere messi in pausa»] sospende/riprende
  //   l'INTERO AudioContext (musica + letto-folla + sfx in un colpo). Riprende SOLO se l'audio era già stato sbloccato
  //   da un gesto (unlocked) → non forza l'avvio dell'audio al primo foreground. No-op sotto test / senza ctx.
  function setSuspended(v){if(!ctx)return;/* [7.243.0] NON gated da SILENT(): entrando nel wizard il flag e gia alzato e la sospensione deve comunque passare (sotto gate ctx non nasce mai → safe) */try{if(v){if(ctx.state==='running')ctx.suspend().catch(()=>{});}else{if(ctx.state==='suspended'&&unlocked)ctx.resume().catch(()=>{});}}catch(_e){}}
  function getCfg(){try{return JSON.parse(JSON.stringify(cfg));}catch(_e){return {...DEF};}}
  function preview(c){ if(!ready)return; if(c==='music'){arp(['C','E','G'],'music',0.12,0.14);} else if(c==='crowd')crowdSwell(0.7,0.5,1800); else if(c==='referee')refWhistle(1); else if(c==='match')play('ball.kick'); else play('ui.confirm'); }
  // [giro 20] solo prova: quali file del brusio il gioco caricherebbe (vuoto col rosso) e se il buffer e' gia' decodificato
  if(typeof window!=='undefined')window.__CPM_BRUSIO238=()=>({urls:_bedUrls238().slice(),decodificato:!!_urlBufs['crowd.bed'],durata:_urlBufs['crowd.bed']?_urlBufs['crowd.bed'].duration:0});
  if(typeof window!=='undefined')window.__CPM_AUDIO149=()=>{const o={on:_g149On(),ready,seed:_seed149,plays:{..._plays149},eventi:{}};
    Object.keys(F149).forEach(k=>{const E=F149[k],L=_buf149[k]||[];o.eventi[k]={g:E.g,n:E.f.length,file:E.f.map((n,i)=>{const b=L[i];if(!b)return {n,caricato:false};
      let pk=0,ss=0,N=0;for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);for(let j=0;j<d.length;j++){const v=Math.abs(d[j]);if(v>pk)pk=v;ss+=v*v;}N+=d.length;}
      return {n,caricato:true,durata:+b.duration.toFixed(3),picco_db:+(20*Math.log10(pk*E.g+1e-12)).toFixed(1),rms_db:+(20*Math.log10(Math.sqrt(ss/Math.max(1,N))*E.g+1e-12)).toFixed(1)};})};});
    o.sintesi=Object.keys(SFX);return o;};
  // [giro 172] testimone (solo lettura): letto a grani, piano puro, campioni partiti per evento di folla
  if(typeof window!=='undefined')window.__CPM_AUDIO172=()=>({on:_g172On(),ready,seed:_seed149,letto:bed?{g172:!!bed.g172,real:!!bed.real,livello:+(bed.level||0).toFixed(3),guadagno:bed.g172?+_bedGain172(bed.level).toFixed(4):null,grani:_bedN172}:null,
    grani:_logBed172.slice(),scelte:_log172.slice(),plays:{..._plays149},piano:(seed,n,lens)=>{const o=[];let pr=null;for(let c=1;c<=n;c++){pr=_bedPlan172(seed,c,pr,lens);o.push(pr);}return o;},parametri:{...BED172}});
  // [giro 429] testimone (solo lettura): scelta, file di music.home, se e' decodificato, cosa suona ORA in loop (null = niente)
  if(typeof window!=='undefined')window.__CPM_MENU429S=()=>{const B=_buf149['music.home'],b=B&&B[0];return {g430:_g430On(),intro:_intro430,file:F149['music.home'].f[0],caricato:!!b,durata:b?+b.duration.toFixed(3):0,
    suona:(mus&&mus.src&&(musScene==='home'||musScene==='menu'))?_suona429:null,scena:musScene||null,brusio:!!amb};};
  if(typeof window!=='undefined')window.__CPM_AUDIO161=()=>({on:_g161On(),ready,cerimonia:_cer161,musica:musScene,brano:(mus&&mus.mk)||null,g316:_g316On(),golSubiti:_ga161,plays:{..._plays149}});
  function debug(){ return {ready,unlocked,silent:SILENT(),ctx:ctx?ctx.state:'none',inMatch,scene:musScene,bed:!!bed,played:_played,cfg:getCfg(),catalog:Object.keys(SFX)}; }

  /* [giro 172 PO-370] il listener delegato dei tocchi: col verde suona SOLO sugli elementi marcati data-suono (conferma importante,
     finestra principale), mai sulla navigazione, e mai due volte entro 450 ms; col rosso il click su ogni tocco di prima */
  function tocco(el){if(SILENT()||!ready)return;try{
    if(!_g172On()){if(el&&el.closest&&el.closest('button,[role="button"],a[href],.cpm-clickable,label'))play('ui.click');return;}
    const m=el&&el.closest&&el.closest('[data-suono]');if(!m)return;const tn=Date.now();if(tn-_ui172<450)return;_ui172=tn;
    play(m.getAttribute('data-suono')==='apri'?'ui.popup':'ui.confirm');}catch(_e){}}
  return {unlock,play,tocco,scene,ceremony,festa882,intro,enterMatch,exitMatch,hushMatch,event,crowd:crowdLevel,notifyCue,vibrate,setSuspended,
    ui:{click:()=>play('ui.click'),nav:()=>play('ui.nav'),back:()=>play('ui.back')},
    setOn,setVol,setMaster,toggleMute,getCfg,preview,debug,catalog:()=>Object.keys(SFX),cats:CATS};
})();
// [giro 161 — decisione PO 11/11 «fischi della curva quando la squadra dell'eroe subisce un gol»] l'evento GoalAgainst era gestito
//   dall'AudioMgr ma NESSUNO lo emetteva (giro 149: zero chiamate). Questo e' l'unico punto di emissione, chiamato dai due scrittori del
//   gol subito (cronaca/microsim e scena difensiva). Solo audio + un contatore su window: nessun generatore pseudo-casuale, nessuno stato
//   di partita — la sequenza della partita resta identica (match-sequence, replay, audio-161 lo misurano). Sotto ?cpmtest l'AudioMgr e'
//   muto (SILENT) ma il contatore resta: e' il testimone del guardiano. Rosso: window.__CPM_NO_G161 → non si emette, come prima.
/* [giro 172 — PO-370 «durante la partita devi dare la possibilita' di accedere al setting dell'audio», scelta «Icona audio in partita»]
   Il pannello che apre l'altoparlante della barra di partita (2D e 3D): tre cursori — Pubblico (bus crowd), Effetti (bus match:
   pallone, parate, pali), Musica (bus music) — e Muto. Sono le STESSE impostazioni della schermata generale (AudioMgr.setVol /
   toggleMute → localStorage 'cpm-audio'): nessun secondo salvataggio. La partita resta in pausa finche' e' aperto (LiveMatch). */
const AUDIO172_VOCI=[{k:'crowd',l:'Pubblico',i:'📣'},{k:'match',l:'Effetti',i:'⚽'},{k:'music',l:'Musica',i:'🎵'}];
function PannelloAudio172({onClose,nota,chiudi,etichetta}){/* [giro 299 PO-567] nota/chiudi/etichetta: fuori dalla partita (serata di presentazione) il pannello non dice «partita in pausa»; senza, i testi di sempre */
  const[cfg,setCfg]=useState(()=>{try{return AudioMgr.getCfg();}catch(_e){return null;}});
  if(!cfg)return null;
  const rinfresca=()=>{try{setCfg(AudioMgr.getCfg());}catch(_e){}};
  const muto=!!cfg.mute;
  return(<div data-cpm="audio-pannello" role="dialog" aria-modal="true" aria-label={etichetta||"Audio della partita"} onClick={onClose}
      style={{position:'fixed',inset:0,zIndex:9000,background:'rgba(5,8,20,0.74)',display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
    <div onClick={e=>e.stopPropagation()} style={{width:'min(340px,100%)',background:TINTE.sup,border:'1px solid '+TINTE.bordo,borderRadius:RAD.lg,padding:'14px 16px 16px',color:TINTE.testo,boxShadow:'0 12px 40px rgba(0,0,0,.55)'}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:4}}>
        <div style={{fontSize:FS.body,fontWeight:800}}>{muto?'🔇':'🔊'} Audio</div>
        <button data-cpm="audio-chiudi-x" aria-label="Chiudi" onClick={onClose} style={{background:'none',border:'none',color:TINTE.sec,fontSize:FS.body,cursor:'pointer',padding:'8px 10px',margin:'-8px -10px',fontFamily:'inherit'}}>✕</button>
      </div>
      <div style={{fontSize:FS.caption,color:TINTE.sec,marginBottom:12}}>{nota||"Partita in pausa · le scelte valgono anche nelle Impostazioni"}</div>
      <label style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid '+TINTE.bordo,marginBottom:10,cursor:'pointer'}}>
        <span style={{fontSize:FS.small,fontWeight:700}}>🔇 Muto</span>
        <input data-cpm="audio-muto" type="checkbox" checked={muto} onChange={()=>{try{AudioMgr.toggleMute();}catch(_e){}rinfresca();}} style={{width:22,height:22,accentColor:TINTE.oro}}/>
      </label>
      {AUDIO172_VOCI.map(r=>{const vol=volPos921(cfg.vol[r.k]),spento=!cfg.on[r.k];return(
        <div key={r.k} style={{marginBottom:10,opacity:(muto||spento)?0.5:1}}>
          <div style={{display:'flex',justifyContent:'space-between',fontSize:FS.small,fontWeight:700,marginBottom:4}}><span>{r.i} {r.l}</span><span className="cpm-num" style={{color:TINTE.sec,fontSize:FS.caption}}>{spento?'spento':vol+'%'}</span></div>
          <input data-cpm={'audio-'+r.k} type="range" min="0" max="100" value={vol} aria-label={r.l}
            onChange={e=>{const v=posVol921(e.target.value);try{AudioMgr.setVol(r.k,v);if(v>0&&!cfg.on[r.k])AudioMgr.setOn(r.k,true);}catch(_x){}rinfresca();}}
            style={{width:'100%',height:28,accentColor:TINTE.oro,cursor:'pointer'}}/>
        </div>);})}
      <button data-cpm="audio-chiudi" onClick={onClose} style={{width:'100%',marginTop:4,minHeight:44,borderRadius:RAD.sm,border:'none',background:TINTE.testo,color:TINTE.bg,fontWeight:800,fontSize:FS.small,cursor:'pointer',fontFamily:'inherit'}}>{chiudi||"Riprendi la partita"}</button>
    </div>
  </div>);
}
function golSubito161(src){try{if(typeof window!=='undefined'){if(window.__CPM_NO_G161)return;const w=window.__CPM_GA161||(window.__CPM_GA161={n:0,src:{}});w.n++;w.src[src]=(w.src[src]|0)+1;}AudioMgr.event({type:'GoalAgainst',src});}catch(_e){}}
// [7.89.0 collaudo PO] AUDIO IN PAUSA IN BACKGROUND: quando la scheda/app va in background (visibilitychange→hidden
//   o pagehide) l'AudioContext viene SOSPESO → musica ed effetti tacciono; al ritorno in foreground si riprende
//   (solo se l'audio era stato sbloccato da un gesto). Listener globale unico, sopravvive per tutta la vita della pagina.
try{if(typeof document!=='undefined'){
  document.addEventListener('visibilitychange',()=>{try{AudioMgr.setSuspended(!!document.hidden);}catch(_e){}});
  window.addEventListener('pagehide',()=>{try{AudioMgr.setSuspended(true);}catch(_e){}});
  window.addEventListener('pageshow',()=>{try{AudioMgr.setSuspended(false);}catch(_e){}});
}}catch(_e){}
let _aiMockMode=safeLS.get("cpm-ai-mock")==="true";

function toggleAIMock(){
  _aiMockMode=!_aiMockMode;
  safeLS.set("cpm-ai-mock",String(_aiMockMode));
  console.log("[CPM-AI] Mock mode:",_aiMockMode);
  return _aiMockMode;
}

async function callClaudeAPI(systemPrompt,userMessage){
  // roadmap 1.6: nella BUILD STORE (tools/build-dist.mjs imposta window.__CPM_STORE_BUILD) la feature AI è DISATTIVATA →
  //   nessuna chiamata di rete esterna, Data Safety "nessun dato raccolto". Nella versione web resta opt-in con chiave utente.
  if(typeof window!=='undefined'&&window.__CPM_STORE_BUILD){return{success:false,error:"disabled_store_build"};}
  const key=safeLS.get("cpm-api-key")||window.__CPM_API_KEY||"";
  if(!key){return{success:false,error:"no_key"};}/* [6.45.0 RC] via il console.log: sul web senza chiave partiva a OGNI highlight (spam) */
  const now=Date.now();
  if(now-_lastClaudeCall<CLAUDE_MIN_INTERVAL){return{success:false,error:"rate_limited"};}
  _lastClaudeCall=now;
  try{
    if(typeof window!=='undefined'&&window.__CPM_AI_DEBUG)console.log("[CPM-AI] →",userMessage.slice(0,80));
    const resp=await fetch("https://api.anthropic.com/v1/messages",{
      method:"POST",
      headers:{"Content-Type":"application/json","x-api-key":key,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
      body:JSON.stringify({model:CLAUDE_MODEL,max_tokens:CLAUDE_MAX_TOKENS,system:systemPrompt,messages:[{role:"user",content:userMessage}]}),
      signal:AbortSignal.timeout(12000),
    });
    if(!resp.ok){const t=await resp.text().catch(()=>"");console.warn("[CPM-AI] HTTP",resp.status,t.slice(0,120));return{success:false,error:`http_${resp.status}`};}
    const data=await resp.json();
    const text=data.content?.[0]?.text||"";
    if(typeof window!=='undefined'&&window.__CPM_AI_DEBUG)console.log("[CPM-AI] ←",text.slice(0,200));
    try{const m=text.match(/\{[\s\S]*\}/);if(m)return{success:true,data:JSON.parse(m[0])};}catch{}
    return{success:true,data:text};
  }catch(e){console.warn("[CPM-AI] Error:",e.message);return{success:false,error:e.message};}
}

async function generateOpponentTactic(opponentClub,playerStats,gameWeek){
  if(_aiMockMode){
    const fms=["4-3-3","4-4-2","3-5-2","4-2-3-1","5-3-2"];
    const f=_no112()?fms[Math.floor((opponentClub.p||65)/20)%fms.length]:moduloClub(opponentClub);/* [giro 112b] il modulo del club, unica fonte */
    return{formation:f,pressure:clamp(40+(opponentClub.p||65)/2,40,95),reasoning:"Tattica simulata (mock mode)."};
  }
  const sys="Sei un assistente tattico di calcio. Rispondi SOLO con JSON valido, nessun testo extra.";
  const msg=`Partita di calcio:\n- Avversario: ${opponentClub.n} (Prestige: ${opponentClub.p||65}/99, Lega: ${opponentClub.lg||"–"})\n- Settimana: ${gameWeek}\n- Stats giocatore: tecnica ${playerStats.tecnica||60}, velocità ${playerStats.velocità||60}, tiro ${playerStats.tiro||60}, passaggio ${playerStats.passaggio||60}\n\nScegli formazione e pressing. JSON: {"formation":"4-3-3","pressure":75,"reasoning":"frase tattica"}`;
  const res=await callClaudeAPI(sys,msg);
  if(res.success&&typeof res.data==="object"){
    return{formation:res.data.formation||"4-4-2",pressure:clamp(Number(res.data.pressure)||65,30,100),reasoning:res.data.reasoning||"Tattica standard."};
  }
  const fms=["4-4-2","4-3-3","3-5-2","4-2-3-1","5-3-2"];
  return{formation:_no112()?fms[Math.floor((opponentClub.p||65)/20)%fms.length]:moduloClub(opponentClub),/* [giro 112b] senza AI il modulo scritto e' quello del club */pressure:clamp(40+(opponentClub.p||65)/2,40,95),reasoning:"Tattica deterministica (AI non disponibile)."};
}

async function generateHighlightCommentary(situation,action,result,playerStats,zone){
  if(_aiMockMode){
    const ok=result.ok;
    const mocks=ok?["Giocata perfetta! Il pubblico esplode di gioia!","Tecnica sopraffina, nessuno poteva fermarlo.","Istinto puro — reazione da campione!","Che tocco! La difesa non ha visto la palla."]:["Palla persa, la difesa non perdona.","Pressione sbagliata, l'avversario ne approfitta subito.","Errore di valutazione in zona pericolosa.","Il portiere para tutto oggi."];
    return{commentary:pick(mocks),reaction:ok?"😮":"😤"};
  }
  const sys="Sei un telecronista di calcio italiano. Scrivi commenti vividi e brevi. Rispondi SOLO con JSON valido.";
  const msg=`Evento:\n- Situazione: ${situation?.text||"Azione"}\n- Azione: ${action?.label||"–"}\n- Esito: ${result.ok?"SUCCESSO":"FALLIMENTO"}\n- Zona: ${zone}\n- Tecnica: ${playerStats.tecnica||60}, Velocità: ${playerStats.velocità||60}\n\nJSON: {"commentary":"1-2 frasi vivide in italiano","reaction":"emoji"}`;
  const res=await callClaudeAPI(sys,msg);
  if(res.success&&typeof res.data==="object"){
    return{commentary:res.data.commentary||(result.ok?"Bella giocata!":"Palla persa."),reaction:res.data.reaction||(result.ok?"✅":"❌")};
  }
  return{commentary:result.ok?"Bella giocata!":"Palla persa.",reaction:result.ok?"✅":"❌"};
}

// [7.88.0 collaudo PO «l'analisi del mister deve dare indicazioni REALI per facilitare la vittoria»] PROFILO
//   TATTICO dell'avversario, DETERMINISTICO per club+stagione: 2 punti deboli SFRUTTABILI (uno di difesa, uno del
//   portiere) mappati su FAMIGLIE d'AZIONE reali + 1 reparto forte. `handleAction` premia l'azione che colpisce il
//   punto debole (+9%) e penalizza quella sul reparto forte (−5%) → seguire il consiglio AUMENTA davvero la riuscita.
//   Le rx classificano l'azione scelta dal LABEL (i label delle SITUATIONS sono descrittivi: «Cross teso», «Tiro
//   potente», «Scavetto», «Palla filtrante», «Salta l'uomo», «Colpo di testa»…). Puro/seedato → zero Math.random.
const SCOUT_EXPLOITS=[
  {key:"cross",  cat:"def",fam:"Cross tesi dal fondo",   rx:/cross|traversone|fondo|secondo palo|pennell|in mezzo|crossa/i, tip:"la loro difesa va in affanno: appena arrivi sul fondo, mettila tesa in mezzo."},
  {key:"through",cat:"def",fam:"Palle filtranti",        rx:/filtrant|vertical|profondit|imbucat|lancio|apertura|dietro la linea|in verticale/i, tip:"si abbassano tardi in transizione: verticalizza dietro la difesa."},
  {key:"dribble",cat:"def",fam:"Dribbling",     rx:/dribbl|salta l'uomo|punta l'uomo|1v1|uno contro uno|finta|salta il|elude/i, tip:"i terzini si fanno saltare: punta l'uomo sulla trequarti."},
  {key:"header", cat:"def",fam:"Gioco aereo",            rx:/testa|incornata|stacco|di petto|colpo di testa/i, tip:"sono deboli in mezzo all'area: attacca di testa quando arriva il cross."},
  {key:"power",  cat:"gk", fam:"Tiri potenti",           rx:/potent|bordata|sassata|cannonata|di potenza|forte|di prima|secco/i, tip:"il portiere è insicuro: quando puoi, calcia forte e teso."},
  {key:"finesse",cat:"gk", fam:"Scavetto e tiro a giro", rx:/scavett|cucchiaio|pallonett|a giro|d'esterno|piazzat|preciso|sul palo|angolin/i, tip:"il portiere esce a vuoto: puniscilo con lo scavetto o a giro nell'angolino."},
];
const SCOUT_SOLID=[
  {key:"aerial", strDesc:"Reparto arretrato dominante nel gioco aereo", rx:/testa|incornata|stacco|cross alto/i, tip:"sono forti di testa: evita i palloni alti e gioca basso."},
  {key:"press",  strDesc:"Pressing alto e organizzato",                 rx:/tiene palla|palleggia|controlla|aspetta|gestisce|temporeggia/i, tip:"pressano alto: non tenere palla, scarica veloce."},
  {key:"tackle", strDesc:"Centrocampo fisico e aggressivo nei contrasti",rx:/contrasto|duello|forza|fisic|spalla|protegge/i, tip:"centrocampo fisico: evita i duelli e gioca sul movimento."},
];
function oppMatchProfile(club,season){
  const seed=Math.abs(hashStr(((club&&(club.id||club.n))||"x")+"|scout|"+(season||1)))>>>0;
  const defs=SCOUT_EXPLOITS.filter(e=>e.cat==="def"),gks=SCOUT_EXPLOITS.filter(e=>e.cat==="gk");
  const defWeak=defs[seed%defs.length],gkWeak=gks[(seed>>>4)%gks.length];/* >>> UNSIGNED: con >> i seed col bit alto settato davano indice NEGATIVO → gkWeak undefined */
  const solidPool=SCOUT_SOLID.filter(sd=>!(sd.key==="aerial"&&defWeak.key==="header"));/* mai «debole di testa» E «forte di testa» insieme */
  const solid=solidPool[(seed>>>8)%solidPool.length];
  const p=(club&&(club.p||club.prestige))||65;
  return{defWeak,gkWeak,solid,difficulty:clamp(Math.round(28+(p/99)*67),18,95)};
}
// esito del roll d'azione: +9% se colpisce un punto debole avversario, −5% se attacca il reparto forte, 0 altrimenti
function scoutActionMod(action,prof){
  if(!prof||!action)return{mod:0,cause:null};
  const s=((action.label||"")+" "+(action.rew||""));
  if((prof.defWeak&&prof.defWeak.rx.test(s))||(prof.gkWeak&&prof.gkWeak.rx.test(s)))return{mod:0.09,cause:"🎯 Punto debole avversario colpito (analisi del mister)"};
  if(prof.solid&&prof.solid.rx.test(s))return{mod:-0.05,cause:"🛡️ Hai attaccato il loro reparto più forte"};
  return{mod:0,cause:null};
}
function generateLocalScoutReport(opponentClub,playerStats,recentMatches,player){
  const p=opponentClub.p||65;
  const name=opponentClub.n||"Avversario";
  const lg=opponentClub.lg||"";
  const difficulty=clamp(Math.round(28+(p/99)*67),18,95);
  // Previous encounters vs this opponent
  const prevH2H=(recentMatches||[]).filter(m=>m.opponent===name);
  const h2hW=prevH2H.filter(m=>m.won).length,h2hD=prevH2H.filter(m=>m.drew).length,h2hL=prevH2H.length-h2hW-h2hD;
  // worldMemory context
  const wm=player?.worldMemory||[];
  const memExClub=wm.find(m=>m.type==="ex_club"&&(m.clubId===opponentClub.id||m.club===name));
  const memRecord=wm.find(m=>m.type==="record_club"&&(m.clubId===opponentClub.id||m.club===name));
  const memNote=memExClub?`⚠️ Attenzione: hai già giocato per il ${name} (S.${memExClub.season}). Questa è una gara speciale.`
    :memRecord?`🏅 Hai segnato il record di gol con il ${name} (${memRecord.value} in S.${memRecord.season}).`
    :null;
  const h2hNote=prevH2H.length>0?`${h2hW}V-${h2hD}P-${h2hL}S nei precedenti`:"Prima volta vs questa squadra";
  // Weaknesses pool stratified by prestige
  const wkLow=[
    "Difesa alta e vulnerabile agli scatti in profondità",
    "Portiere poco sicuro sulle palle alte",
    "Transizioni difensive lente dopo il 60°",
    "Difficoltà nel reparto basso sulle rimesse laterali veloci",
    "Centrocampo poco fisico — si aprono spazi larghi",
    "Terzini sbilanciati in avanti — fasce scoperte",
    "Bassa concentrazione sulle situazioni di palla inattiva",
    "Pressing disorganizzato — facilmente superati con uno-due veloci",
  ];
  const wkMid=[
    "Difesa a zona con lacune tra linee su palle filtranti",
    "Difficoltà nella marcatura su attaccanti che si abbassano",
    "Transizioni: squadra che si abbassa tardi dopo palla persa",
    "Cross dalla destra poco efficaci, lato debole sfruttabile",
    "Primo pressing alto ma facilmente superabile con rilancio lungo",
    "Scarso pressing nella propria metà campo nelle ultime azioni",
  ];
  const wkHigh=[
    "Linea difensiva alta — il fuorigioco è un rischio calcolato",
    "Coperture parziali sulle fasce nei momenti di possesso prolungato",
    "Difficoltà psicologica nei finali di gara tirati",
    "Attaccante di riferimento troppo dipendente dal gioco sulle spalle",
    "Pressing aggressivo — lascia spazio in fase di non possesso",
  ];
  // [7.88.0] i pool wk* restano solo come materiale storico: i punti deboli mostrati ora derivano dal profilo tattico (sotto).
  void(wkLow,wkMid,wkHigh);
  // Strengths pool by prestige
  const stLow=["Squadra compatta in fase difensiva","Buona organizzazione sulle palle inattive","Entusiasmo e voglia di lottare"];
  const stMid=["Centrocampo fisico e aggressivo","Buona costruzione dal basso","Attaccanti rapidi in ripartenza","Pressing organizzato per 60 minuti"];
  const stHigh=["Costruzione dal basso di altissimo livello","Pressing intenso per tutti i 90 minuti","Attaccanti tecnici e imprevedibili","Difesa collaudata e difficile da superare","Ampiezza di gioco con terzini offensivi di qualità"];
  const stPool=p<55?stLow:p<78?stMid:stHigh;
  // [7.88.0 collaudo PO] i PUNTI DEBOLI ora sono i DUE REALI del profilo tattico (difesa + portiere) → le stesse
  //   famiglie d'azione che handleAction PREMIA in campo (seguire il consiglio aumenta davvero la riuscita). Il 2°
  //   punto forte è un pescaggio DETERMINISTICO dal pool (niente più Math.random → coerente tra reload).
  const prof=oppMatchProfile(opponentClub,(player&&player.season)||1);
  const _sSeed=Math.abs(hashStr((opponentClub.id||name)+"|str|"+((player&&player.season)||1)))>>>0;
  const weaknesses=[`${prof.defWeak.fam}: ${prof.defWeak.tip}`,`${prof.gkWeak.fam}: ${prof.gkWeak.tip}`];
  const strengths=[prof.solid.strDesc,stPool[_sSeed%stPool.length]];
  const recBase=`Il piano del mister: cerca ${prof.defWeak.fam.toLowerCase()} e ${prof.gkWeak.fam.toLowerCase()} — sono i loro punti deboli. ${prof.solid.tip[0].toUpperCase()+prof.solid.tip.slice(1)} `;
  const recSuffix=p>=80?`Il ${name} è di alto livello: servirà la gara perfetta, ma se colpisci lì puoi far male. ${h2hNote}.`
    :p>=60?`Con un approccio compatto e ripartenze veloci, sfruttando quelle debolezze, puoi impensierire il ${name}. ${h2hNote}.`
    :`Il ${name} è alla tua portata: colpisci i loro punti deboli e resta concentrato. ${h2hNote}.`;
  return{weaknesses,strengths,recommendation:(typeof artNaz94==='function'?artNaz94(recBase+recSuffix):recBase+recSuffix)/* [giro 94 D6] */,difficulty:prof.difficulty,league:lg,h2h:prevH2H.length>0?{w:h2hW,d:h2hD,l:h2hL,total:prevH2H.length}:null,memNote:memNote||null,exploits:[prof.defWeak,prof.gkWeak],solid:prof.solid};
}
async function generateScoutReport(opponentClub,playerStats,recentMatches){
  if(_aiMockMode){
    return generateLocalScoutReport(opponentClub,playerStats,recentMatches,arguments[3]);
  }
  const last5=(recentMatches||[]).slice(-5).map(m=>`${m.opponent} ${m.homeScore}-${m.awayScore} (${m.won?"V":m.drew?"N":"P"})`).join(", ")||"Nessuna partita";
  const sys="Sei uno scout calcistico esperto. Analizza tatticamente con precisione. Rispondi SOLO con JSON valido.";
  const msg=`Scout report:\n- Avversario: ${opponentClub.n} (Prestige: ${opponentClub.p||65}/99)\n- Ultime 5 del giocatore: ${last5}\n- Stats: tecnica ${playerStats.tecnica||60}, velocità ${playerStats.velocità||60}, tiro ${playerStats.tiro||60}, passaggio ${playerStats.passaggio||60}\n\nJSON: {"weaknesses":["debole 1","debole 2"],"strengths":["forte 1","forte 2"],"recommendation":"consiglio tattico","difficulty":65}`;
  const res=await callClaudeAPI(sys,msg);
  if(res.success&&typeof res.data==="object"){
    // [7.88.0] anche sul path AI attacco il PROFILO tattico deterministico: exploits/solid alimentano il pannello
    //   inline «come vincerla» e restano coerenti con il bonus di handleAction (che legge sempre oppMatchProfile).
    const _pf=oppMatchProfile(opponentClub,(arguments[3]&&arguments[3].season)||1);
    return{weaknesses:res.data.weaknesses||["Da analizzare"],strengths:res.data.strengths||["Da analizzare"],recommendation:res.data.recommendation||"Preparati al meglio.",difficulty:clamp(Number(res.data.difficulty)||50,10,99),exploits:[_pf.defWeak,_pf.gkWeak],solid:_pf.solid};
  }
  return generateLocalScoutReport(opponentClub,playerStats,recentMatches,arguments[3]);
}

// ---- LOCAL PRESS ANALYSIS (always available, no API needed) ----
/* [giro 94 D6 collaudo 177-3 «Il Italia cede 1-2 a Argentina», «lacune difensive del Italia» — rosso __CPM_NO_C3D6] I TESTI DELLA STAMPA
   SONO SCRITTI PER I CLUB («Il FC Lisboa Norte», «del FC Lisboa Norte», «a FC Marseille»): con le nazionali l'articolo va col genere e con
   l'elisione del nome. Qui si corregge la frase finita, per ogni nazione nota: articolo (il/lo/la/l'), preposizioni articolate
   (del/al/dal/nel/sul) e la «a»/«da»/«di»/«in»/«su» semplice davanti al nome. Funzione pura (guardiano carriera3-94). */
const NAZ_ART94={Italia:"l'",Spagna:"la ",Francia:"la ",Germania:"la ",Inghilterra:"l'",Portogallo:"il ",Brasile:"il ",Argentina:"l'",Olanda:"l'",Belgio:"il ",
  Croazia:"la ",Uruguay:"l'",Svizzera:"la ",Danimarca:"la ",Polonia:"la ",Austria:"l'",Svezia:"la ",Messico:"il ",Giappone:"il ",Marocco:"il ",Senegal:"il ",Colombia:"la ",Serbia:"la ",Turchia:"la ",Scozia:"la ",Galles:"il ",Irlanda:"l'",Norvegia:"la ",Grecia:"la ",Ucraina:"l'",Nigeria:"la ",Camerun:"il ",Cile:"il ",Canada:"il ",Australia:"l'"};
function artNaz94(txt){if(typeof txt!=="string"||(typeof window!=="undefined"&&window.__CPM_NO_C3D6))return txt;let t=txt;
  for(const n in NAZ_ART94){if(t.indexOf(n)<0)continue;const a=NAZ_ART94[n];const el=a==="l'";const f=a==="la ";
    const P={di:el?"dell'":f?"della ":"del ",a:el?"all'":f?"alla ":"al ",da:el?"dall'":f?"dalla ":"dal ",in:el?"nell'":f?"nella ":"nel ",su:el?"sull'":f?"sulla ":"sul "};
    const K={de:"di",al:"a",da:"da",ne:"in",su:"su"};
    t=t.replace(new RegExp("(^|[^A-Za-zÀ-ÿ'])(Il|il|Lo|lo|La|la|L'|l')\\s*"+n+"(?![A-Za-zÀ-ÿ])","g"),(m,pre,x)=>pre+(/^[A-Z]/.test(x)?a.charAt(0).toUpperCase()+a.slice(1):a)+n);
    t=t.replace(new RegExp("(^|[^A-Za-zÀ-ÿ'])(del|dello|della|dell'|al|allo|alla|all'|dal|dallo|dalla|dall'|nel|nello|nella|nell'|sul|sullo|sulla|sull')\\s*"+n+"(?![A-Za-zÀ-ÿ])","g"),(m,pre,x)=>pre+P[K[x.slice(0,2)]]+n);
    t=t.replace(new RegExp("(^|[^A-Za-zÀ-ÿ'])(di|a|da|in|su|contro|con)\\s+"+n+"(?![A-Za-zÀ-ÿ])","g"),(m,pre,x)=>pre+((x==="contro"||x==="con")?x+" "+a:P[x])+n);
    t=t.replace(new RegExp("(^|[.!?]\\s+)"+n+"(?=\\s+[a-zà-ÿ])","g"),(m,pre)=>pre+a.charAt(0).toUpperCase()+a.slice(1)+n);/* soggetto a inizio frase */
  }
  return t;}
/* [giro 236 · PO-430 G189-18 punto 3 — rosso __CPM_NO_G236] «Il 0-0 riflette…» e «Il FC Cremona» nella rassegna. Stesso metodo di
   artNaz94: si corregge la frase finita. (a) Punteggio: l'articolo segue come si LEGGE il primo numero — «lo» davanti a zero, «l'» davanti
   a uno/otto/undici/diciotto/ottanta…, «il» altrimenti, anche nelle preposizioni articolate (dello 0-0, dell'1-1, del 2-1). (b) Club che
   cominciano con una sigla letta con la vocale (FC, AC, AS, AT, SC…: «effe-ci»; non CF, «ci-effe»): «l'FC Cremona», «dell'FC», «all'FC». Funzione pura. */
function artClub236(txt){if(typeof txt!=="string"||(typeof window!=="undefined"&&window.__CPM_NO_G236))return txt;
  const el=(n)=>{const k=parseInt(n,10);return k===1||k===11||k===8||k===18||(k>=80&&k<=89)||(k>=800&&k<=899);};
  const PRE={il:["il","lo","l'"],del:["del","dello","dell'"],al:["al","allo","all'"],dal:["dal","dallo","dall'"],nel:["nel","nello","nell'"],sul:["sul","sullo","sull'"]};
  const base=(w)=>{const x=w.toLowerCase().replace(/'$/,"");if(x==="il"||x==="lo"||x==="l")return "il";for(const k in PRE){if(PRE[k].some(v=>v.replace(/'$/,"")===x))return k;}return null;};
  const cap=(w,o)=>/^[A-Z]/.test(o)?w.charAt(0).toUpperCase()+w.slice(1):w;
  const ART="(Il|il|Lo|lo|L'|l'|del|dello|dell'|al|allo|all'|dal|dallo|dall'|nel|nello|nell'|sul|sullo|sull')";
  let t=txt.replace(new RegExp("(^|[^A-Za-zÀ-ÿ'])"+ART+"\\s*(\\d+)(?=\\s*[-–]\\s*\\d)","g"),(m,pre,w,n)=>{const b=base(w);if(!b)return m;const f=PRE[b][parseInt(n,10)===0?1:el(n)?2:0];return pre+cap(f,w)+(f.endsWith("'")?"":" ")+n;});
  t=t.replace(new RegExp("(^|[^A-Za-zÀ-ÿ'])"+ART+"\\s*((?:FC|AC|AS|AT|SC|AFC|SSC|US|ASD|AZ|AEK|IF|IFK|SK|FK|OSC|AJ|RC|RB|SV|SS)\\s)","g"),(m,pre,w,sig)=>{const b=base(w);if(!b)return m;return pre+cap(PRE[b][2],w)+sig;});
  return t;}
function artClub236Obj(o){if(typeof o==="string")return artClub236(o);if(Array.isArray(o))return o.map(artClub236Obj);if(o&&typeof o==="object"){const r={};for(const k in o)r[k]=artClub236Obj(o[k]);return r;}return o;}
function artNaz94Obj(o){if(typeof o==="string")return artNaz94(o);if(Array.isArray(o))return o.map(artNaz94Obj);if(o&&typeof o==="object"){const r={};for(const k in o)r[k]=artNaz94Obj(o[k]);return r;}return o;}
/* [giro 852 · PO-1081/PO-1082 «Il figlio d'arte», pezzo 2] I GIORNALI E IL PADRE. Dal giro 850 il figlio porta il padre nel salvataggio
   (player.famiglia.padre). Qui: (1) i numeri del padre ALLA STESSA ETA' (padre.eta852 = [[eta,gol cumulati,presenze cumulate],...],
   scritto all'addio da famigliaDaPadre850; i salvataggi del giro 850 senza quella tabella paragonano coi numeri di fine carriera);
   (2) il consiglio del padre nei momenti chiave (provino, finale, Nazionale, derby, coppa europea, big match, il vecchio club del padre)
   e (3) il padre in tribuna nelle partite importanti (stessa tabella dell'ingresso in campo, tipoIngresso206 diverso da «normale»).
   Gol e presenze del figlio = la stessa sorgente della tabella del padre (history + stagione in corso + la partita appena giocata).
   Rosso __CPM_NO_G852 = com'era (nessun paragone, nessun consiglio, nessun padre in tribuna). */
function _no852(){try{return typeof window!=='undefined'&&!!window.__CPM_NO_G852;}catch(_e){return false;}}
function padre852(player){if(_no852())return null;const f=player&&player.famiglia;return(f&&f.padre&&f.padre.nome)?f.padre:null;}
function etaPadre852(p){/* chiamata all'addio del padre: gol e presenze cumulati per eta' (eta' della stagione s = eta' all'addio - (stagione all'addio - s)) */
  const by={};for(const h of (p.history||[])){if(!h||h.season==null)continue;const s=h.season|0;const r=by[s]||(by[s]={g:0,m:0});r.g+=h.goals|0;r.m+=h.matches|0;}
  const ss=Object.keys(by).map(Number).sort((a,b)=>a-b);if(!ss.length)return null;
  const eta=(p.age|0)||null,sa=(p.season|0)||ss[ss.length-1];let g=0,m=0;const out=[];
  for(const s of ss){g+=by[s].g;m+=by[s].m;out.push([eta?eta-(sa-s):17+(s-ss[0]),g,m]);}
  return out;}
function figlio852(player,extra){const h=player.history||[];let g=0,m=0;for(const x of h){if(!x)continue;g+=x.goals|0;m+=x.matches|0;}
  if((player.seasonClosedAt|0)!==(player.season|0)){g+=player.goals|0;m+=player.matches|0;}
  return{g:g+((extra&&extra.g)|0),m:m+((extra&&extra.m)|0)};}
function paragonePadre852(player,extra){try{
  const pd=padre852(player);if(!pd)return null;
  const eta=player.age|0||17,F=figlio852(player,extra),nF=String(player.name||"").trim().split(/\s+/)[0]||"il figlio",nP=pd.nome;
  const L=Array.isArray(pd.eta852)?pd.eta852:null;const pl=(n,a,b)=>n===1?a:b;
  if(!L||!L.length){return{eta,figlio:F,padre:{g:pd.gol|0,m:pd.presenze|0},tipo:"carriera",
    titolo:`Figlio d'arte: ${nF} è a ${F.g} gol, il padre ${nP} chiuse la carriera a ${pd.gol|0}`,
    riga:`👨‍👦 Tuo padre chiuse la carriera con ${pd.gol|0} gol · tu sei a ${F.g}`};}
  const ult=L[L.length-1];
  if(eta>ult[0])return{eta,figlio:F,padre:{g:ult[1],m:ult[2]},tipo:"oltre",
    titolo:`A ${eta} anni ${nP} aveva già smesso: ${nF} è a ${F.g} gol, il padre chiuse a ${ult[1]}`,
    riga:`👨‍👦 A ${eta} anni tuo padre aveva già smesso (${ult[1]} gol) · tu sei a ${F.g}`};
  let r=null;for(const e of L){if(e[0]<=eta)r=e;}const P=r?{g:r[1],m:r[2]}:{g:0,m:0};
  const titolo=F.g>P.g?`Meglio del padre: a ${eta} anni ${nF} è a ${F.g} gol, ${nP} era a ${P.g}`
    :F.g===P.g?`Come il padre: ${F.g} ${pl(F.g,"gol","gol")} a ${eta} anni, gli stessi di ${nP}`
    :`Sulle orme del padre: a ${eta} anni ${nP} era a ${P.g} gol, ${nF} è a ${F.g}`;
  return{eta,figlio:F,padre:P,tipo:F.g>P.g?"sopra":F.g===P.g?"pari":"sotto",titolo,
    riga:`👨‍👦 Alla tua età (${eta} anni) tuo padre: ${P.g} gol in ${P.m} ${pl(P.m,"presenza","presenze")} · tu: ${F.g} in ${F.m}`};
}catch(_e){return null;}}
const CONSIGLI852={
  provino:["Gioca semplice. Il primo pallone passalo bene, il resto viene.","Non pensare a chi guarda: pensa al prossimo movimento.","Testa alta e corri. Al provino si nota chi non si ferma mai."],
  finale:["Le finali non si giocano, si vincono. Ma prima si gioca: il primo quarto d'ora sbaglia poco.","Ne ho giocate anche io. Respira all'inno, poi dimenticati del tabellone.","Goditela. Le finali passano in fretta, i rimpianti no."],
  nazionale:["Quella maglia pesa. Portala come se fosse leggera.","Canta l'inno, poi pensa solo alla prima palla.","Io in Nazionale ho imparato una cosa: ogni pallone vale doppio."],
  derby:["Nel derby vince chi resta lucido. Lascia l'adrenalina agli altri.","Non rispondere alle provocazioni: rispondi col pallone.","Il derby si ricorda per anni. Fatti ricordare per una giocata, non per un cartellino."],
  europea:["In Europa ti puniscono al primo errore: palla facile quando sei stanco.","Queste notti le ho sognate anche io. Giocala senza paura.","Guarda dove si posizionano i loro centrali nei primi minuti."],
  big:["Le partite grandi si vincono nei dettagli: il primo controllo, il secondo movimento.","Non cercare la giocata da copertina: arriva da sola se fai le cose giuste.","Concentrato sugli ultimi venti metri. Lì si decide."],
  ex:["Quella è stata casa mia. Fammela salutare con un gol.","Il mio vecchio stadio ti guarda: rispetto per loro, ma niente regali.","Lì mi conoscono tutti. Adesso devono conoscere te."]};
function visitaPadre852(player,o){try{
  const pd=padre852(player);if(!pd)return null;o=o||{};
  const opp=o.opp||null,oid=opp&&(opp.id||null);
  const exP=!!(oid&&((pd.ultimoClub&&pd.ultimoClub.id===oid)||(pd.vivaioId&&pd.vivaioId===oid)));
  const t=o.tipo||"normale";
  const k=o.context==="trial"?"provino":exP?"ex":(t!=="normale"&&CONSIGLI852[t])?t:null;
  if(!k)return null;
  const L=CONSIGLI852[k];const i=Math.abs(hashStr([pd.nome,player.season|0,player.week|0,k,(player.trialStats||[]).length].join("|")))%L.length;
  const tribuna=o.context!=="trial"&&(t!=="normale"||exP);
  return{nome:pd.nome,chiave:k,consiglio:L[i],tribuna};
}catch(_e){return null;}}
if(typeof window!=='undefined'&&typeof _CPM_TEST!=='undefined'&&_CPM_TEST){try{window.__CPM_P852={paragonePadre852,visitaPadre852,etaPadre852,figlio852};}catch(_e852){}}
function generateLocalPressAnalysis(matchResult,playerPerf,playerCtx={}){
  const won=matchResult.won,drew=matchResult.drew,lost=!won&&!drew;
  const goals=playerPerf.goals||0,assists=playerPerf.assists||0;
  const rating=playerPerf.rating||6.0;
  const name=playerPerf.name||"Il giocatore";
  const club=playerPerf.club||"la squadra";
  const opp=matchResult.opponent||"l'avversario";
  const hs=matchResult.homeScore??0,as=matchResult.awayScore??0;
  const score=`${hs}-${as}`;
  const starPerf=goals>=2||assists>=2||rating>=8;
  const badPerf=goals===0&&assists===0&&rating<6;
  const isDerby=(matchResult.isDerby)||false;

  // Historical memory context
  const arc=archDi(playerCtx.archetype);
  const arcName=arc?arc.name:null;
  const recs=playerCtx.records||{topSeasonGoals:0,topSeasonAssists:0,topOvr:60};
  const isGB=(playerCtx.goldenBoys||[]).length>0;
  const season=playerCtx.season||1;
  const age=playerCtx.age||20;
  // [6.31.1 collaudo PO «miglior giovane, ho 28 anni!»]: il «Miglior Giovane» (premio U21) e' un titolo del PASSATO;
  //   non va usato come descrittore ATTUALE su un giocatore non piu' giovane. Lo applichiamo solo se e' ancora giovane.
  const isYoungGB=isGB&&age<=23;
  // Streak from matchHistory
  const recent=(playerCtx.matchHistory||[]).slice(-4);
  let streakType=won?"win":drew?"draw":"loss",streakLen=1;
  for(let i=recent.length-1;i>=0;i--){const r=recent[i];const rt=r.won?"win":r.drew?"draw":"loss";if(rt===streakType)streakLen++;else break;}
  const onStreak=streakLen>=3;
  // MVP surname from roster (fallback pool)
  const FALLBACK_SURNAMES=["Ferrari","Ricci","Dell'Orso","Galli","Tavernari","Colombo","Bianchi","Greco","Conti","Pellegrini"];
  const roster=(playerPerf.homeRoster||[]).filter(r=>r.name&&!r.name.includes(name));
  // [7.277.0 collaudo PO «dopo il primo caricamento cambiano i contenuti, c'e' una sorta di refresh!» + «le parole
  //   del protagonista cambiano sempre»] La rassegna era rigenerata a OGNI render (il pannello ended di LiveMatch la
  //   chiama inline, senza memo) e pescava a caso: migliore in campo, flop, citazione del mister e citazione dell'eroe
  //   cambiavano da soli sotto gli occhi del giocatore. Stessa classe delle offerte pro (7.262.0): la cura e' il SEED,
  //   non il memo — cosi' il testo resta identico anche fra un reload e l'altro. Chiave = i fatti della gara.
  const _prSeed=hashStr([name,club,opp,hs,as,goals,assists,rating,playerCtx.season||1,playerCtx.week??"",won?"W":drew?"D":"L"].join("|"));
  const _prPick=(arr,salt)=>arr[hashStr(salt+"|"+_prSeed)%arr.length];
  const pickSurname=(salt)=>{if(roster.length>0)return _surnBG(_prPick(roster,salt).name)||"";return _prPick(FALLBACK_SURNAMES,salt);};

  // Memoria tag
  const memoriaTag=recs.topSeasonGoals>=10?`🏅 Record: ${recs.topSeasonGoals} gol in una stagione`:
    isYoungGB?`🏆 Miglior Giovane d'Europa S.${(playerCtx.goldenBoys||[])[0]||season}`:
    (age<=19&&((typeof window!=='undefined'&&window.__CPM_NO_ENFANT79)||(typeof haTrattoEnfant==='function'&&haTrattoEnfant({tratti:playerCtx.tratti,archetype:playerCtx.archetype}))))?`✨ Enfant prodige (${age} anni)`:/* [giro 79 — rosso __CPM_NO_ENFANT79] la memoria «Enfant prodige» usciva per eta' <= 19 anche senza il tratto, tolto dal PO nella 175 (stile unico): ora solo col tratto (haTrattoEnfant, src/06) */
    season>=5?`📖 Veterano — ${season}ª stagione`:null;

  // SPRINT (epico)
  const headA=won
    ?(isDerby?`🔥 DERBY VINTO! ${club} domina ${opp} ${score} — la città esplode`
      :onStreak?`${streakLen}ª VITTORIA DI FILA! Il ${club} è inarrestabile: ${score}`
      :starPerf&&arcName?`${arcName} in stato di grazia: ${name} trascina il ${club} ${score}`
      :`Vittoria di carattere: ${club} supera ${opp} ${score}`)
    :drew
    ?(starPerf?`${name} salva il pari: ${club}–${opp} ${score} con una giocata decisiva`
      :`Pari combattuto: ${club} e ${opp} dividono la posta ${score}`)
    :(isDerby?`🖤 Derby perso ${score} — giornata nera per il ${club}`
      :badPerf?`Serata da dimenticare: ${club} cede ${score}, serve di più da ${name}`
      :`Sconfitta che brucia: ${opp} vince ${score}`);

  // CRONACA (critico/analitico)
  const headB=won
    ?(isYoungGB?`Miglior Giovane ${name} ancora decisivo: ${goals>0?goals+" gol":"assist"} e ${club} avanti S.${season}`
      :goals>0?`${name} decide — ${goals===1?'una rete':goals+' reti'} e ${club} conquista 3 punti (voto ${rating})`
      :as===0?`Solidità premia il ${club}: clean sheet e vittoria ${score} su ${opp}`
      :`Il ${club} la spunta ${score} su ${opp}: vittoria di carattere`)/* [7.8.28 QA] «clean sheet» solo se davvero non si è subito gol (usciva anche sul 3-2) */
    :drew
    ?(recs.topSeasonGoals>0?`${name} a quota ${goals} gol stagionali ma il ${club} non va oltre ${score}`
      :`Equilibrio totale: ${club}–${opp} ${score}, la classifica non sorride`)
    :(badPerf?`Sotto analisi: ${name} al minimo (${rating}/10), il ${club} deve reagire`
      :`Il ${club} cede ${score} a ${opp}: il mister è sotto esame`);

  // CALCIO TOTALE (drammatico/emotivo)
  const headC=won
    ?(isDerby?`RIVALI KO! ${score} — il ${club} domina il derby, che serata!`
      :starPerf?`SPETTACOLO! ${name} è un fenomeno: ${club} vince ${score}`
      :`VITTORIA FONDAMENTALE! ${club} ${score} — tre punti d'oro!`)
    :drew
    ?`Rimpianto enorme! Il ${club} non sfonda: finisce ${score} con ${opp}`
    :(onStreak&&streakLen>=2?`SPIRALE NEGATIVA: ${streakLen}ª senza vittoria — ${score} la condanna`
      :`ALLARME ROSSO! ${club} cade ${score} — serve una scossa`);

  // RETE SPORT (analitico/tattico)
  const _par852=playerCtx.paragone852||null;/* [giro 852] la testata dei numeri paragona il figlio al padre alla stessa eta' */
  const headD=_par852?_par852.titolo:won
    ?(goals>0&&assists>0?`Dati: ${name} con ${goals}G+${assists}A — efficienza da top player per il ${club}`
      :goals>0?`Analisi: ${goals===1?'una rete':goals+' reti'} e posizionamento premiato nel ${score}`
      :`Tattica vincente: il ${club} domina e porta a casa i 3 punti vs ${opp}`)
    :drew
    ?`Il ${score} riflette l'equilibrio tattico: ${club} e ${opp} si equivalgono`
    :`Studio: lacune difensive del ${club} sfruttate da ${opp}, ${score}`;

  // DIRETTA TV (diretto/telegraphic)
  const headE=won
    ?`✅ ${club} ${score} ${opp}${goals>0?` | ${name} x${goals}`:""} | +3pts`
    :drew
    ?`🟡 ${club} ${score} ${opp} | Pari | ${name} ${rating}★`
    :`❌ ${club} ${score} ${opp} | Sconfitta | ${name} ${rating}★`;

  // Player rating
  const ratingLabel=rating>=9?"FENOMENALE":rating>=8?"OTTIMO":rating>=7?"BUONO":rating>=6?"SUFFICIENTE":rating>=5?"INSUFFICIENTE":"DA DIMENTICARE";
  const ratingColor=rating>=8?"#16a34a":rating>=6?"#d97706":"#dc2626";

  // MVP: real surname from roster when possible
  const motmSurname=pickSurname("motm");
  const motm=starPerf?name:won?motmSurname:motmSurname;

  // Flop
  const flopMsg=badPerf?`${name} — prestazione opaca, fatica a incidere`
    :lost?`La difesa collettiva — troppi errori nel reparto arretrato`
    :"Nessun flop evidente — giornata da archiviare";

  // Tactical note
  const tactNote=won
    ?(goals>0?`Il pressing alto ha soffocato ${opp}. ${name} ha sfruttato ogni spazio.`
      :`Blocco difensivo impeccabile. Il contropiede ha fatto la differenza.`)
    :drew?`Partita tatticamente chiusa. Entrambe le squadre hanno preferito non rischiare.`
    :`${opp} ha sfruttato le transizioni rapide. Il ${club} ha sofferto in fase difensiva.`;

  const fanReactions=won
    ?["I tifosi esultano: serata perfetta!","Tre punti che valgono oro! Avanti così!"]
    :drew?["Tifosi divisi: punto guadagnato o due persi?","Si poteva vincere, ma un punto è pur sempre un punto."]
    :["Fischi a fine partita — i tifosi chiedono di più.","Delusione in curva: servono risposte immediate."];

  const _mWin=[`"${name} ha fatto la differenza stasera. Sono orgoglioso della squadra."`,`"Prestazione maiuscola. Questo gruppo non smette mai di sorprendermi."`,`"Tre punti meritatissimi. ${name} ha giocato a un livello superiore."`,`"Avevamo preparato bene la partita e si è visto in campo."`,`"Non era semplice, ma i ragazzi hanno risposto presente. Bravi tutti."`,`"${name} è in un momento di grazia. Continuiamo così."`];
  const _pWin=[`"Vittoria di squadra. Andiamo avanti step by step."`,`"Tre punti fondamentali. Il lavoro paga sempre."`,`"Dedico questa vittoria ai tifosi che ci hanno sostenuto."`,`"Volevamo questi tre punti e li abbiamo conquistati con sacrificio."`,`"Stiamo crescendo come gruppo. È bello farne parte."`,`"Il mister ci ha dato le indicazioni giuste. Abbiamo eseguito alla perfezione."`];
  const _mDraw=[`"Ci mancava quel guizzo finale. Portiamo a casa un punto."`,`"Pareggio che può starci, ma sappiamo di poter fare di più."`,`"Non siamo stati cinici sotto porta. Dobbiamo migliorare lì."`,`"Un punto in trasferta ha il suo valore. Testa alla prossima."`,`"La squadra ha lottato fino alla fine. Posso rimproverare poco."`,`"Avremmo meritato di più, ma il calcio è anche questo."`];
  const _pDraw=[`"Non sono soddisfatto del pareggio, ma la squadra ha lottato."`,`"Volevamo i tre punti. Dobbiamo essere più concreti."`,`"Un punto è un punto. Guardiamo avanti con fiducia."`,`"Mi aspettavo di vincere, ma rispetto il risultato. Prossima volta."`,`"Abbiamo creato tanto, ci è mancato il gol. Continueremo a provarci."`,`"Il pareggio brucia, ma la prestazione c'è stata. Testa bassa e lavoro."`];
  const _mLoss=[`"Dobbiamo analizzare gli errori e reagire subito."`,`"Partita da dimenticare in fretta. Ci alleneremo duro questa settimana."`,`"Abbiamo subito gol evitabili. Serve più concentrazione difensiva."`,`"Non accetto prestazioni del genere. Parleremo chiaramente in spogliatoio."`,`"Sconfitta meritata. Prendiamoci le responsabilità e ripartiamo."`,`"Il risultato fa male, ma ci aiuterà a crescere. Torneremo più forti."`];
  const _pLoss=[`"Sconfitta che fa male. Ci rifaremo la prossima settimana."`,`"Non eravamo al 100%. Ma le scuse non servono, serve lavorare."`,`"Abbiamo deluso i tifosi. Ce lo meritiamo. Torneremo più cattivi."`,`"Partita storta. Succede. L'importante è rialzarsi subito."`,`"Non sono riuscito a incidere come volevo. Lavorerò per migliorare."`,`"Brucia tanto. Ma questa è la spinta giusta per la settimana di allenamento."`];
  /* [7.999.64 collaudo PO «c'e' poco da allenarsi dopo un'eliminazione dalle coppe / tornei con la nazionale»] dopo un'eliminazione
     o una sconfitta in Nazionale non si parla della «settimana di allenamento»: il torneo e' finito, o si torna al club. */
  if(!won&&!drew&&(playerCtx.elim||playerCtx.nat)){
    const _E=playerCtx.elim;
    _mLoss.length=0;_pLoss.length=0;
    if(_E&&playerCtx.nat){_mLoss.push(`"Il torneo finisce qui. Fa male, ma questo gruppo ha dato tutto."`,`"Eliminati. Ci prendiamo le responsabilita': la maglia merita di piu'."`,`"Uscire cosi' brucia. Da domani si pensa gia' al prossimo impegno della Nazionale."`);
      _pLoss.push(`"Eliminati. Fa malissimo: avevamo il sogno di arrivare in fondo."`,`"Torno al club con l'amaro in bocca. Ma questa maglia la voglio ancora."`,`"Non ci sono parole. Chiedo scusa ai tifosi: ci riproveremo."`);}
    else if(_E){_mLoss.push(`"Eliminati. Fa male, ma adesso la testa va al campionato."`,`"La coppa finisce qui. Nessun alibi: abbiamo sbagliato noi."`,`"Uscire cosi' brucia. Adesso dobbiamo rialzarci in campionato."`);
      _pLoss.push(`"Eliminati. Brucia tanto: ci tenevamo a questa coppa."`,`"Fuori dalla coppa. Adesso tutte le energie sul campionato."`,`"Serata amara. Chiedo scusa ai tifosi: in campionato dobbiamo rispondere."`);}
    else{_mLoss.push(`"Sconfitta che fa male. Analizzeremo gli errori prima del prossimo raduno."`,`"Non era la nostra serata. Ci rivediamo al prossimo impegno della Nazionale."`,`"Abbiamo sbagliato troppo. Ci prendiamo le responsabilita'."`);
      _pLoss.push(`"Sconfitta che brucia. Torno al club e lavoro per meritarmi la prossima convocazione."`,`"Con questa maglia si deve dare di piu'. Io per primo."`,`"Serata storta. Adesso testa al club, poi di nuovo qui."`);}
  }
  const quotes=won
    ?[_prPick(_mWin,"m")+` — Mister`,_prPick(_pWin,"p")+` — ${name}`]
    :drew
    ?[_prPick(_mDraw,"m")+` — Mister`,_prPick(_pDraw,"p")+` — ${name}`]
    :[_prPick(_mLoss,"m")+` — Mister`,_prPick(_pLoss,"p")+` — ${name}`];

  const trending=won
    ?(goals>0?`#${name.replace(/\s/g,"")}Gol🔥`:`#${club.replace(/\s/g,"")}Vince`)
    :drew?`#${club.replace(/\s/g,"")}Pareggio`:`#${club.replace(/\s/g,"")}Riparti`;

  // [6.61.0 collaudo PO «dopo una vittoria della UCL mi aspetto un titolone / maggiore enfasi»] TITOLONE del TROFEO:
  //   se la partita VINCE una competizione (finale KO), la rassegna titola la conquista, non un generico "vittoria".
  const titleWon=!!playerCtx.titleWon,titleName=playerCtx.titleName||"il trofeo";
  const _titleHeads=titleWon?[
    `🏆 CAMPIONI! ${club} CONQUISTA ${String(titleName).toUpperCase()}! ${score} contro ${opp}`,
    `${club} CAMPIONE: ${titleName} è realtà — ${score} su ${opp}`,
    `TRIONFO! ${name} alza ${titleName} al cielo: ${club} piega ${opp} ${score}`,
    `NOTTE DA LEGGENDA: il ${club} vince ${titleName} (${score}). Città in delirio!`,
    `🏆 ${club} ${score} ${opp} | ${titleName} CONQUISTATA${goals>0?` | ${name} x${goals}`:""}`,
  ]:null;
  // [6.85.0 collaudo PO «non mi ha comunicato chi ha vinto la semifinale ai rigori»] KO pareggiato ⇒ la rassegna
  //   titola l'ESITO DEI RIGORI (chi passa), non un generico pareggio. titleWon (finale vinta) ha la precedenza.
  const _koPen=(!titleWon&&drew&&playerCtx.koPen)?playerCtx.koPen:null;
  const _koHeads=_koPen?(_koPen.won?[
    `RIGORI SENZA FIATO: ${club} la spunta dal dischetto — ${opp} battuto dopo lo ${score}, superat${/finale/i.test(_koPen.label||"")?"a":"i"} ${_koPen.label||"il turno"}!`,
    `${club} AVANTI AI RIGORI! La lotteria degli undici metri premia i ragazzi dopo lo ${score} con ${opp}`,
    `Decide il dischetto: ${club} passa, ${opp} eliminato — ${score} dopo 90' di battaglia`,
  ]:[
    `BEFFA DAL DISCHETTO: ${club} eliminato ai rigori da ${opp} dopo lo ${score}`,
    `${club} fuori ai rigori — la lotteria degli undici metri premia ${opp} (${score})`,
    `Rigori fatali: il cammino del ${club} si ferma dagli undici metri contro ${opp}`,
  ]):null;
  return artClub236Obj(artNaz94Obj({/* [giro 94 D6] articoli delle nazionali · [giro 236] articoli di punteggi e sigle dei club */
    headlines:_titleHeads||_koHeads||[headA,headB,headC,headD,headE],
    titleWon,titleName:titleWon?titleName:null,
    papers:NEWSPAPERS.map(p=>p.name),
    paperColors:NEWSPAPERS.map(p=>p.color),
    paperEmojis:NEWSPAPERS.map(p=>p.e),
    playerRating:{value:rating,label:ratingLabel,color:ratingColor,goals,assists},
    motm,flop:flopMsg,tacticalNote:tactNote,
    fanReactions:titleWon?["Città in festa: notte indimenticabile!","I tifosi sognano — che trionfo!"]:fanReactions,
    quotes,trending:titleWon?`#${club.replace(/\s/g,"")}Campione🏆`:trending,memoriaTag,paragone852:_par852?_par852.riga:null,
    isLocal:true,
  }));
}

async function generatePressAnalysis(matchResult,playerPerf,playerCtx={}){
  if(_aiMockMode||playerCtx.titleWon||playerCtx.koPen){/* [6.61.0] una vittoria di competizione usa SEMPRE il titolone deterministico (niente parafrasi AI che lo annacqua) · [6.85.0] idem per l'esito ai rigori */
    return generateLocalPressAnalysis(matchResult,playerPerf,playerCtx);
  }
  const sys="Sei un giornalista sportivo italiano. Scrivi reazioni media post-partita. Rispondi SOLO con JSON valido.";
  const msg=`Post-partita:\n- Risultato: ${matchResult.homeScore}-${matchResult.awayScore} (${matchResult.won?"Vittoria":matchResult.drew?"Pareggio":"Sconfitta"})\n- Giocatore: ${playerPerf.name}, ${playerPerf.club}, ${playerPerf.goals} gol, ${playerPerf.assists} assist, voto ${playerPerf.rating}/10\n- Avversario: ${matchResult.opponent} (Prestige: ${playerPerf.oppPrestige||65}/99)\n\nJSON: {"headlines":["titolo 1","titolo 2"],"quotes":["citazione"],"trending":"hashtag"}`;
  const res=await callClaudeAPI(sys,msg);
  if(res.success&&typeof res.data==="object"){
    const local=generateLocalPressAnalysis(matchResult,playerPerf,playerCtx);/* [6.45.0 RC] passa playerCtx anche sul path AI-enriched (prima perdeva memoriaTag e i descrittori storici) */
    return{...local,...res.data,isLocal:false};
  }
  return generateLocalPressAnalysis(matchResult,playerPerf,playerCtx);
}

/* ========================================
   NAME POOLS + ROSTER HELPERS  (BUG 3,8)
======================================== */
const FIRSTNAMES_IT=["Marco","Luca","Andrea","Francesco","Giovanni","Matteo","Davide","Roberto","Michele","Antonio","Paolo","Riccardo","Stefano","Alberto","Nicola","Giorgio","Filippo","Lorenzo","Emanuele","Federico","Simone","Christian","Daniele","Alessandro","Giacomo","Leonardo","Edoardo","Gabriele","Enrico","Fabio","Claudio","Massimo","Gianluca","Vincenzo","Pietro","Salvatore","Dario","Valerio","Nico","Bruno","Sergio","Cristian","Diego","Manuel","Mauro","Cesare","Pierluigi","Samuele","Umberto","Carlo","Luigi","Mario","Giuseppe","Franco","Gino","Aldo","Renzo","Dino","Sandro","Damiano","Tullio","Mirko","Mattia","Ottavio","Jacopo","Tommaso","Giulio","Martino","Ettore","Nino","Toni","Beppe","Zeno","Rocco","Cosimo","Eros","Ivan","Alex","Omar","Kevin","Bryan","Nicolas","Denis","Karim","Ibrahim","Adam"];
const SURNAMES_IT=["Rossi","Ferrari","Bianchi","Romano","Conti","Bruno","Ricci","Russo","Gallo","Farina","Esposito","Ferrara","Leone","Fontana","Caruso","Costa","Amato","Marini","Greco","Colombo","Marchetti","Barbieri","Longo","Poli","Tavernari","Gentile","Testa","Ferraro","Vitale","Pellegrini","De Luca","Moretti","Bernardi","Galli","Rizzi","Valente","Cattaneo","Monti","Sala","Sorrentino","Bianco","Villa","Ferri","Riva","Neri","Rinaldi","Santoro","Palumbo","Giordano","D'Angelo","Piras","Melis","Coppola","Lombardi","Napolitano","Fiore","Grassi","Sanna","Basile","De Santis","Serra","Ferretti","Milani","Martini","Antonelli","Parisi","De Rosa","Mazza","Landi","Carbone","Silvestri","Santini","Agostini","Battaglia","Benedetti","Caputo","Catalano","Cristiano","D'Amico","Damiani","Di Mauro","Di Stefano","Fabbri","Fiorentino","Franco","Giannico","Giannini","Giovannini","Guerra","Iannone","Luzi","Madonna","Mantovani","Marra","Masi","Mastroianni","Merlo","Milanese","Molinari","Monaco","Montanari","Morano","Nardi","Negri","Orlando","Pace","Pagano","Paoletti","Paone","Parodi","Pastorino","Pecoraro","Pepe","Piccolo","Pinna","Pinto","Pirrone","Pisani","Porcu","Pozzi","Pucci","Quaranta","Quattrocchi","Ragusa","Raimondi","Rallo","Randazzo","Ratti","Re","Rizzo","Robustelli","Rosi","Ruggiero","Sacco","Saladino","Salerno","Salvi","Sanguinetti","Sassone","Savino","Schiavone","Scotti","Semeraro","Simonetti","Sinibaldi","Sisto","Sodano","Soriano","Spada","Spagnolo","Stanco","Stella","Taddei","Tarantino","Tedesco","Terzi","Tirone","Toscano","Toti","Traverso","Trivellato","Trovato","Tucci","Turchi","Ursino","Valentino","Vallone","Vecchio","Veneziano"];
const FIRSTNAMES_EN=["James","John","Michael","David","Steven","Daniel","Thomas","Jack","Harry","Oliver","George","Callum","Luke","Ryan","Adam","Peter","Matthew","Nathan","Sam","Lee","Chris","Rob","Wayne","Gary","Dean","Aaron","Bradley","Jake","Kyle","Lewis","Conor","Liam","Ethan","Josh","Owen","Kieran","Declan","Tyler","Marcus","Ben","Alfie","Archie","Toby","Rory","Jamie","Shaun","Glen","Reece","Jordan","Cole","Mason","Logan","Aiden","Noah","Elijah","Jackson","Sebastian","Carter","Wyatt","Hudson","Landon","Dylan","Caleb","Hunter","Henry","Evan","Max","Leo","Isaac","Ian","Alex","Zach","Connor","Brandon","Austin","Blake","Nate","Cam","Finn","Theo","Oscar","Felix","Charlie","Elliot","Jasper","Rupert","Nigel","Clive","Stuart","Derek","Keith","Alan","Colin","Barry","Trevor","Gerald","Norman","Roger","Donald"];
const SURNAMES_EN=["Smith","Jones","Williams","Brown","Davis","Wilson","Taylor","Johnson","Clarke","Evans","Thomas","Roberts","Walker","White","Hall","Martin","King","Lewis","Harris","Wright","Scott","Young","Turner","Hill","Baker","Allen","Parker","Mitchell","Collins","Edwards","Carter","Wood","Morris","Richardson","Watson","Gray","James","Henderson","Butler","Cooper","Bell","Reed","Bailey","Kelly","Hughes","Stone","Russell","Spencer","Webb","Murray","Campbell","Black","Shaw","Chapman","Ashcombe","Hamilton","Graham","Simpson","Harvey","Stevens","Grant","Griffiths","Jenkins","Bradley","Burke","Howard","Mason","Pierce","Foster","Archer","Barker","Bishop","Bolton","Boyd","Brett","Carr","Chambers","Clayton","Cook","Cross","Douglas","Drake","Duncan","Fowler","Garrett","Gibson","Giles","Goodwin","Gordon","Hammond","Hanson","Hart","Hawkins","Hayes","Haynes","Holmes","Hudson","Hunt","Hurley","Hyde","Ingram","Jennings","Kerr","Lamb","Lane","Lawrence","Lawson","Leach","Lloyd","Long","Lynch","Marsh","Marshall","Maxwell","McCarthy","McDonald","McKay","McLean","McMahon","Miles","Mills","Monroe","Morton","Nash","Neal","Nichols","Nixon","O'Brien","O'Connor","O'Neill","Osborne","Owen","Page","Palmer","Parsons","Payne","Pearce","Perkins","Phillips","Porter","Price","Quinn","Ramsey","Reeves","Rhodes","Rice","Rogers","Ross","Savage","Simmons","Sims","Sinclair","Slater","Stanley","Stephens","Stevenson","Stewart","Sutton","Sweeney","Thornton","Tucker","Underwood","Vaughan","Wade","Walsh","Warren","Watts","Weaver","Webster","Welch","West","Wilkins","Windsor"];
const FIRSTNAMES_ES=["Carlos","Miguel","José","Luis","Alejandro","Pedro","Jorge","Sergio","Manuel","Adrián","Javier","David","Pablo","Víctor","Diego","Álvaro","Fernando","Rubén","Raúl","Antonio","Iker","Iñaki","Unai","Dani","Marc","Pau","Gerard","Óscar","Iván","Rafael","Rodrigo","Hugo","Borja","Nicolás","Kepa","Mikel","Jon","Asier","Oier","Endika","Yeray","Kike","Brais","Fran","Santi","Gonzalo","Nacho","Cosme","Paco","Juanmi","Ángel","Emilio","César","Tomás","Ignacio","Enrique","Valentín","Mario","Roberto","Alberto","Marcos","Cristian","Arnau","Aitor","Ander","Ibai","Beñat","Markel","Aritz","Julen","Gorka","Iago","Norberto","Ismael","Kiko","Gaizka","Xacobo","Xoel","Andres","Quique","Pelayo","Toni","Joan","Leandro","Galo","Fermin","Pelegrín","Genaro","Baldo","Cubas","Fortún"];
const SURNAMES_ES=["García","Martínez","López","Sánchez","González","Rodríguez","Hernández","Pérez","Ruiz","Torres","Jiménez","Díaz","Moreno","Álvarez","Romero","Serrano","Molina","Blanco","Castro","Ortiz","Domínguez","Gil","Vargas","Navarro","Ramos","Herrera","Medina","Ibáñez","Cano","Vega","Llorente","Piquer","Busquet","Alonso","Arboleda","Puyal","Juárez","Bartrina","Cazares","Mata","Silva","Villa","Iniestra","Moradas","Aspar","Callejas","Sastre","Soler","Aguilar","Aguirre","Alcalá","Alcázar","Alcántara","Almeida","Alvarado","Andrade","Arias","Arjona","Arroyo","Báez","Ballesteros","Bautista","Bermejo","Bermúdez","Borrego","Bravo","Caballero","Cabello","Cabrera","Calvo","Campos","Cárdenas","Carrasco","Casado","Castellano","Castillo","Castaño","Cifuentes","Cobos","Contreras","Cordero","Correa","Cortés","Crespo","Cruz","Cuartero","Cuesta","De la Fuente","Del Río","Delgado","Durán","Espinosa","Estévez","Esteban","Fernández","Figueroa","Flores","Fuentes","Garrido","Giménez","Guerrero","Gutiérrez","Hidalgo","Hurtado","Iglesias","Lara","León","Lozano","Luna","Marcos","Marín","Mediano","Millán","Miranda","Molero","Montero","Morales","Muñoz","Naranjo","Nieto","Núñez","Ochoa","Ojeda","Olivares","Olmedo","Ortega","Osorio","Palomar","Pena","Peñalver","Prieto","Quesada","Raya","Reyes","Rico","Rivero","Robles","Rojas","Roldan","Rueda","Salazar","Salinas","Salvador","Seoane","Suárez","Tejada","Trujillo","Valero","Vallejo","Vázquez","Vera","Vidal","Zamora","Zapatero"];
const FIRSTNAMES_DE=["Thomas","Michael","Stefan","Andreas","Markus","Klaus","Lukas","Florian","Tobias","Felix","Jan","Kevin","Marco","Niklas","Leon","Jonas","Julian","Simon","Christian","Patrick","Nico","Sven","Tim","Tom","Björn","Lars","Dennis","Kai","René","Jens","Ralf","Bernd","Thorsten","Uwe","Dieter","Armin","Hans","Wolfgang","Bastian","Manuel","Timo","Lennart","Sönke","Robin","Emil","Ulrich","Joshua","Matthias","Mats","Thilo","Erik","Nils","Moritz","Paul","Max","Luca","Noah","Ben","Luis","Elias","David","Alexander","Daniel","Fabian","Sebastian","Maximilian","Dominik","Philipp","Christoph","Benedikt","Johannes","Raphael","Sascha","Jörg","Frank","Heiko","Holger","Stephan","Dirk","Oliver","Torsten","Carsten","Joachim","Werner","Helmut","Kurt","Ernst","Günter","Friedrich","Rudolf","Horst","Willi","Heinz","Gerhard","Konrad","Ingo","Rico","Danny","Tony","Tommy"];
const SURNAMES_DE=["Müller","Schmidt","Schneider","Fischer","Weber","Meyer","Wagner","Becker","Hoffmann","Kraus","Koch","Richter","Klein","Wolf","Schröder","Neumann","Schwarz","Zimmermann","Braun","Krüger","Hartmann","Lange","Huber","Schulze","Maier","Walter","Lehmann","Schmitt","Mayer","Herrmann","Kaiser","Fuchs","Lang","Keller","Roth","Frank","Albrecht","Haas","Jung","Möller","Winkler","Brandt","Vogt","Werner","Sommer","Rüdel","Gündel","Drechsel","Kistner","Görlitz","Bauer","Bergmann","Böhm","Brunner","Busch","Conrad","Dittrich","Ebert","Engel","Ernst","Graf","Groß","Günther","Hahn","Hanke","Hartwig","Heinze","Henning","Herzog","Hesse","Hofer","Holm","Horn","Hübner","Jacobi","Janke","Junge","Keil","Kettner","Kirsch","Knapp","Knecht","Knoll","Köhler","König","Körner","Kraft","Kramer","Krebs","Krieger","Kruse","Kühn","Kunz","Kurz","Langer","Lehr","Lindner","Link","Lux","Marx","Metz","Neubert","Neuhaus","Nickel","Nitzsche","Noll","Ott","Peters","Pohl","Rau","Riedel","Rieger","Rohde","Rose","Runge","Sachs","Schäfer","Scharf","Schenk","Schiller","Schmid","Schreiber","Schuh","Schuler","Schulte","Seifert","Siegel","Singer","Spengler","Sperling","Stern","Stock","Strauch","Strube","Theis","Vogel","Voigt","Volkmann","Wahl","Weiss","Wendel","Winter","Witte","Wolff","Wulf","Ziegler","Zimmer"];
const FIRSTNAMES_FR=["Thomas","Nicolas","Antoine","Maxime","Clément","Romain","Hugo","Lucas","Pierre","Mathieu","Alexandre","Guillaume","Julien","Adrien","Baptiste","Kevin","Jonathan","Alexis","Florian","Valentin","Quentin","Augustin","Kamel","Paul","Blaise","Raphaël","Olivier","Benjamin","Wilhem","Loïc","Kléber","Corentin","Moussa","Nabil","Amine","Samir","Yohan","Franck","Djibril","Sidney","Thierry","Zacharie","Patrick","Didier","David","Lenny","Edmond","Vincent","Jordan","Sofiane","Rayan","Wahbi","Reda","Hakim","Azzedine","Bilal","Rachid","Sébastien","Stéphane","Frédéric","Philippe","Christophe","Laurent","Benoît","Eric","Cédric","Damien","François","Jean","Louis","Henri","Charles","Bernard","Michel","Alain","Claude","René","Jacques","Marcel","Gérard","Robert","André","Roger","Maurice","Raymond","Gaston","Fernand","Lucien","Léon"];
const SURNAMES_FR=["Martin","Bernard","Dubois","Thomas","Robert","Richard","Petit","Durand","Leroy","Moreau","Simon","Laurent","Lefebvre","Michel","David","Bertrand","Roux","Vincent","Fournier","Morel","Girard","Mercier","Dupont","Lambert","Bonnet","Francois","Legrand","Garnier","Faure","Rousseau","Guerin","Chevalier","Robin","Masson","Gauthier","Perrin","Renaud","Colin","Vidal","Caron","Picard","Roger","Roussel","Brun","Leclerc","Guillaume","Lecomte","Marchand","Dumas","Marie","Noel","Meyer","Dufour","Meunier","Brunet","Blanchard","Giraud","Joly","Riviere","Gautier","Lacroix","Pons","Berger","Royer","Aubert","Charpentier","Renard","Hamon","Gaillard","Barbier","Leduc","Marechal","Buisson","Leblanc","Rey","Maillard","Hubert","Devaux","Carlier","Pasquier","Bigot","Delaunay","Marty","Hardy","Pruvost","Gillet","Etienne","Germain","Tanguy","Lemoine"];
const FIRSTNAMES_PT=["João","Pedro","Rui","Bruno","André","Miguel","Diogo","Tiago","Ricardo","Nuno","Filipe","Luís","Rafael","José","Sérgio","Gonçalo","Carlos","Manuel","Paulo","Fernando","Bernardo","Cristóvão","Rodolfo","Danilo","Pércio","Wilson","Vasco","Plácido","Olavo","Dário","Matheus","Rodrigo","Renato","Prazeres","Domingos","Beto","Gualter","Tristão","Francisco","Hélder","Abel","Rúben","Edgar","Fábio","Belmiro","Mário","Macário","Célio","Godofredo","Serafim","Joel","Aurélio","Hugo","Norberto","Quim","Décio","Salvador","Patrício","Frederico","Edmundo","Romão","Caetano","Bonifácio","Marcelo","Constâncio","Petit","Armando","Agostinho","Eurico","Casimiro","Bento","Faustino","Dimas","Octávio","Vitor","Antonio","Helder","Joao","Alberto","Artur","Augusto","Aurelio","Bettencourt","Duarte"];
const SURNAMES_PT=["Silva","Santos","Ferreira","Pereira","Oliveira","Costa","Rodrigues","Martins","Jesus","Sousa","Carvalho","Lopes","Gomes","Marques","Pinto","Correia","Neves","Pires","Ribeiro","Alves","Dias","Fernandes","Carmona","Gusmão","Galvão","Trindade","Januário","Macedo","Damião","Neto","Severino","Valim","Ramos","Anselmo","Veiga","Moreira","Teixeira","Coelho","Baptista","Figueiredo","Vieira","Castro","Monteiro","Melo","Mendes","Tavares","Abreu","Aguiar","Almada","Amaro","Andrade","Antunes","Araújo","Assunção","Azevedo","Basto","Borges","Bragança","Branco","Brandão","Braz","Brites","Cabral","Campos","Carneiro","Casanova","Coutinho","Cruz","Cunha","Dinis","Domingos","Dourado","Durão","Esteves","Estrada","Faria","Feio","Figueira","Fonseca","Freitas","Gaspar","Gavilha","Gonçalves","Graça","Grosso","Henriques","Horta","Jorge","Lameiras","Leão","Lima","Lobo","Loureiro","Madeira","Magalhães","Maia","Malheiro","Manso","Marcelino","Mata","Medeiros","Miranda","Morais","Moura","Narciso","Nunes","Osei","Pacheco","Padrão","Paiva","Palma","Pedroso","Peixoto","Pena","Pinheiro","Portela","Prata","Queirós","Quintela","Raposo","Rego","Reis","Rocha","Rosa","Rua","Sá","Saraiva","Seabra","Serra","Soares","Taveira","Tomás","Torres","Valente","Vaz","Vicente","Vilar","Xavier"];
const NAME_BY_NAT={
  "🇮🇹":{first:FIRSTNAMES_IT,last:SURNAMES_IT},
  "🏴󠁧󠁢󠁥󠁮󠁧󠁿":{first:FIRSTNAMES_EN,last:SURNAMES_EN},
  "🇪🇸":{first:FIRSTNAMES_ES,last:SURNAMES_ES},
  "🇩🇪":{first:FIRSTNAMES_DE,last:SURNAMES_DE},
  "🇫🇷":{first:FIRSTNAMES_FR,last:SURNAMES_FR},
  "🇵🇹":{first:FIRSTNAMES_PT,last:SURNAMES_PT},
  "🇧🇷":{first:["Thiago","Matheus","Gabriel","Lucas","Vinícius","Caio","Rafinha","Éverton","Wallace","Douglas","Wesley","Anderson","Igor","Yago","Talles","Murilo","Kaique","Davi","Jean","Robson","Maicon","Adriano","Juninho","Renan","Cauã","Emerson","Iago","Wendel","Luan","Breno"],last:["da Silva","dos Santos","Oliveira","Souza","Pereira","Costa","Rodrigues","Almeida","Nascimento","Carvalho","Araújo","Ribeiro","Barbosa","Cardoso","Teixeira","Moreira","Correia","Cavalcanti","Monteiro","Batista","Freitas","Camargo","Sales","Peixoto","Guimarães","Sacramento","Furtado","Vasconcelos","Brandão","Farias"]},
  "🇦🇷":{first:["Mateo","Santiago","Joaquín","Tomás","Facundo","Bautista","Thiago","Lucio","Franco","Ramiro","Nahuel","Gonzalo","Ezequiel","Ignacio","Agustín","Maximiliano","Julián","Emiliano","Lisandro","Valentín","Bruno","Marcos","Alan","Leandro","Cristian","Matías","Gastón","Iván","Damián","Nicolás"],last:["Fernández","González","Rodríguez","López","Martínez","Sosa","Romero","Villagra","Torres","Ruiz","Acosta","Medina","Herrera","Aguirre","Molina","Ortega","Silva","Juárez","Cabrera","Vega","Ledesma","Quiroga","Villalba","Ponce","Chaparro","Bustos","Farías","Ocampo","Peralta","Arce"]},// [5.96.0 DB-2] Brasile/Argentina non pescano più i nomi ITALIANI
  "🇳🇱":{first:["Freek","Victor","Mathijs","Daniël","Mees","Arnoud","Wesselt","Robin","Rafael","Gerwin","Daan","Cas","Xavi","Steven","Nathan","Tyrell","Jurgen","Siem","Nigel","Jelte","Ryan","Marten","Joshua","Luuk","Vincent","Patrick","Luis","Quinten","Jorrit","Barry","Roy","Mark","Rink","Joep","Edgar","Clemens","Thom","Michael","John","Arend","Kees","Dirk","Jan","Sander","Rob","Tom","Paul","Tim","Maarten"],last:["de Jong","Janssen","de Vries","van den Berg","Bakker","Visser","Smit","Meijer","Mulder","Kuiper","van Dale","Vermeer","Post","Hoek","Boer","van der Veen","Roosen","Smeets","van Nieuwkerk","Daniëls","Steenbergen","Gulpen","Rijnders","Klundert","Cremers","Kerkhoffs","van Leeuwen","Boerhave","Oosterhof","Stomp","Brink","van Gelder","Aalbers","Reinders","Wouters","van Brederode","van der Velde","van Duiven","Hooglander","Stroop","Maas","Claassen","Velthuis","Wieringa","Fledderus","Brouwer","Zwart","Kuils","Coolen","Steenbeek","van Buren","Bosman","Verhagen","van der Wal","Veenhuis","Terpstra","Drost","Does","Meerkerk","Tjon"]},
  "🇧🇪":{first:FIRSTNAMES_FR,last:["Martens","Claes","Wouters","Peeters","Janssens","Maes","Jacobs","Leclercq","Fontaine","Dubois","Simon","Herman","Willems","Lemmens","Raes","Hanssen","De Backer","Vermeulen","Coppens","Verhaegen","Aerts","Goossens","Luyckx","Michiels","Claessens","Thys","Charlier","Franssen","Declercq","Nys"]},
  "🇹🇷":{first:["Can","Burak","Serdar","Aras","Emre","Ozan","Hakan","Cengiz","Orkun","Salih","Baris","Kerem","Haluk","Ferdi","Umut","Çağatay","Zeki","Metin","Ufuk","Altay","Mert","Dorukhan","Taylan","Yunus","Kaan","Ahmet","Mehmet","Ali","Mustafa","Murat","Ibrahim","Ismail","Yusuf","Abdullah","Furkan","Berkay","Tolgay","Oguzhan","Cenk","Sinan","Olcan","Gokhan","Nuri","Selcuk","Hamit","Tuncay","Yildiray","Bulent","Nihat"],last:["Yilmaz","Tosun","Arslan","Turan","Demir","Kabakci","Cigerci","Akbas","Ince","Karaman","Sahin","Aydin","Kaya","Kurt","Celik","Soyer","Caliskan","Yazici","Kokmen","Demirhan","Bozok","Yalcin","Akgül","Altinel","Avci","Babacan","Bakirci","Balta","Baysal","Bayrak","Bayram","Bostanci","Cengiz","Ciftci","Colak","Dogan","Dursun","Erkin","Gunes","Guven","Karaca","Karadeniz","Kerimoglu","Kilicarslan","Koybasi","Kucukdeveci","Mustafa","Onder","Onur","Ozbay","Ozdemir","Ozer","Ozturk","Pekel","Polat","Sarı","Simşek","Teber","Tekdemir","Topal","Tore","Turuc","Ucan","Ucal","Ugur","Uluc","Unsal","Uraz","Uzun","Veysel","Volkan","Yildiz","Yuksel","Zengin","Zeybek"]},
};
/* [giro 713 · PO-943] I VIVAI DELLE 22 NAZIONALI DEL MONDIALE A 32. Stanno FUORI da NAME_BY_NAT di proposito: contro368 scorre
   Object.keys(NAME_BY_NAT) per i cognomi di riserva dei CLUB, e un vivaio nuovo li' cambierebbe i nomi derivati delle rose che esistono.
   Nomi e cognomi comuni inventati; l'audit (FIRST/LAST) li scansiona come gli altri. nomiNazione713(bandiera): il vivaio di NAME_BY_NAT
   se c'e', altrimenti quello del giro 713 (proprio o della nazione affine: Uruguay -> Argentina, Stati Uniti -> Inghilterra, ...). */
const NOMI_NAZ713={"slavo":{first:["Ivan", "Marko", "Petar", "Nikola", "Tomislav", "Dario", "Josip", "Ante", "Mateusz", "Kamil", "Bartosz", "Filip", "Dominik", "Stefan", "Milan", "Bojan", "Damjan", "Jakub", "Krzysztof", "Igor", "Zoran", "Mario"],last:["Kovač", "Horvat", "Babić", "Marić", "Jurić", "Novak", "Pavlović", "Petrović", "Nikolić", "Jelić", "Stanković", "Đorđević", "Kowalczyk", "Nowicki", "Wiśniewski", "Zieliński", "Kamiński", "Mazur", "Krawczyk", "Grabowski", "Vuković", "Lončar", "Radić", "Perić", "Tomić", "Barić", "Matić", "Šimunović", "Lisowski", "Majewski"]},"nordico":{first:["Mads", "Rasmus", "Anders", "Mikkel", "Jonas", "Emil", "Oskar", "Viktor", "Gustav", "Nils", "Erik", "Johan", "Magnus", "Frederik", "Linus", "Henrik", "Sebastian", "Kasper", "Joakim", "Elias"],last:["Nielsen", "Jensen", "Hansen", "Pedersen", "Andersen", "Larsen", "Sørensen", "Rasmussen", "Johansson", "Karlsson", "Lindqvist", "Bergström", "Holm", "Lund", "Dahl", "Nyberg", "Sandberg", "Åberg", "Lindgren", "Ekström", "Mortensen", "Kjærgaard", "Thomsen", "Madsen", "Vestergaard", "Hedlund", "Wahlberg", "Strand", "Engström", "Holmqvist"]},"arabo":{first:["Youssef", "Hamza", "Omar", "Karim", "Mehdi", "Anas", "Ayoub", "Bilal", "Tarek", "Ahmed", "Mostafa", "Amr", "Hossam", "Khaled", "Nabil", "Rachid", "Samir", "Walid", "Ismail", "Adel"],last:["El Amrani", "Benali", "Bennani", "Tazi", "Ouali", "Chakir", "Idrissi", "Alaoui", "Berrada", "Lahlou", "Haddad", "Mansour", "Soufiani", "Abdelaziz", "Shawky", "Rizk", "Saber", "Gamal", "Chraibi", "Fawzy", "El Mansouri", "Bouzid", "Kettani", "Sebti", "Zerouali", "Naciri", "Tahiri", "Farouk", "Lamrani", "Nour"]},"africa":{first:["Moussa", "Ibrahima", "Cheikh", "Pape", "Mamadou", "Abdou", "Chinedu", "Emeka", "Tunde", "Kwame", "Kofi", "Yaw", "Samuel", "Joseph", "Emmanuel", "Junior", "Désiré", "Franck", "Olivier", "Stéphane", "Ikenna", "Daniel"],last:["Diop", "Ndiaye", "Seck", "Fall", "Faye", "Thiam", "Cissé", "Gueye", "Mbaye", "Diallo", "Okafor", "Eze", "Nwosu", "Adeyemi", "Okoro", "Mensah", "Agyeman", "Owusu", "Asante", "Appiah", "Nkoulou", "Mbarga", "Ekotto", "Fotso", "Abena", "Ngono", "Oduya", "Danso", "Ofori", "Nwachukwu"]},"giappone":{first:["Haruto", "Sota", "Yuto", "Riku", "Kaito", "Takumi", "Ren", "Daiki", "Kenta", "Shota", "Ryo", "Yuki", "Hiroki", "Naoki", "Taiga", "Kazuki", "Shun", "Kohei", "Yusuke", "Takeru"],last:["Sato", "Suzuki", "Takahashi", "Tanaka", "Watanabe", "Ito", "Yamamoto", "Nakamura", "Kobayashi", "Saito", "Kato", "Yoshida", "Yamada", "Sasaki", "Matsumoto", "Inoue", "Kimura", "Hayashi", "Shimizu", "Mori", "Ikeda", "Hashimoto", "Ishikawa", "Ogawa", "Fujita", "Okada", "Goto", "Hasegawa", "Murakami", "Kondo"]},"corea":{first:["Min-jun", "Seo-jun", "Do-yun", "Ji-ho", "Ha-jun", "Jun-woo", "Hyun-woo", "Ji-hoon", "Dong-hyun", "Sung-min", "Tae-yang", "Woo-jin", "Jae-won", "Kyung-ho", "Sang-woo", "Young-jae", "Seung-ho", "Chan-woo", "Joon-ho", "Hyun-soo"],last:["Kim", "Lee", "Park", "Choi", "Jung", "Kang", "Cho", "Yoon", "Jang", "Lim", "Han", "Oh", "Seo", "Shin", "Kwon", "Hwang", "Ahn", "Song", "Jeon", "Hong", "Yoo", "Ko", "Moon", "Yang", "Bae", "Baek", "Heo", "Nam", "Noh", "Ha"]}};
const ALIAS_NAZ713={"🇺🇾":"🇦🇷","🇭🇷":"slavo","🇲🇽":"🇦🇷","🇨🇴":"🇦🇷","🇨🇭":"🇩🇪","🇩🇰":"nordico","🇲🇦":"arabo","🇸🇳":"africa","🇯🇵":"giappone","🇺🇸":"🏴󠁧󠁢󠁥󠁮󠁧󠁿","🇷🇸":"slavo","🇵🇱":"slavo","🇸🇪":"nordico","🇰🇷":"corea","🇳🇬":"africa","🇨🇱":"🇦🇷","🇦🇺":"🏴󠁧󠁢󠁥󠁮󠁧󠁿","🇨🇲":"africa","🇪🇬":"arabo","🇬🇭":"africa","🇨🇦":"🏴󠁧󠁢󠁥󠁮󠁧󠁿"};
function nomiNazione713(flag){const b=NAME_BY_NAT[flag];if(b)return b;if(typeof window!=="undefined"&&window.__CPM_NO_G713)return null;const a=ALIAS_NAZ713[flag];if(!a)return null;return NAME_BY_NAT[a]||NOMI_NAZ713[a]||null;}
// ===== Fase 4: Copyright anti-regression validator (centralised, dev-only) =====
// BRANDS: substring scan on club/league/stadium/record fields. PLAYERS: exact-token scan on name pools.
const _CR_BRANDS=["Liverpool","Arsenal","Chelsea","Tottenham","Bournemouth","Juventus","Sevilla","Villarreal","Bayern","Dortmund","Wolfsburg","Leverkusen","Schalke","Galatasaray","Fenerbahçe","Beşiktaş","Bundesliga","Eredivisie","Süper Lig","Primeira Liga","Primera División","Segunda División","Pro League","Serie A","Premier League","Ligue 1","Anfield","Wembley","Camp Nou","Bernabéu","San Siro","Old Trafford","Stamford Bridge","Allianz","Signal Iduna","Maradona","Vélodrome",
  // 5.49.3 — media/competizioni/premi/federazioni reali (giornali + altro): de-branding bloccante
  "Gazzetta dello Sport","Tuttosport","TuttoSport","Corriere dello Sport","Sky Sport","La Repubblica","FootballItalia","Sport24","Champions League","Europa League","Conference League","Golden Boy","FIFA","UEFA",
  // [6.74.0 QA-P0] club reali sfuggiti all'audit (l'ultracode li ha trovati in DB/record): token che NON collidono
  // coi nomi fantasia attuali ("Porto" NON si può bloccare: substring di "FC Portomar")
  "Eindhoven","Sochaux","Bruges","Anderlecht","Brugge","Feyenoord","Ajax","Benfica","Sporting CP","Olympique",
  // [giro 6, decisione PO 11/10] nomi reali di club, soprannomi da colori e derby rinominati: se tornano, l'audit li segnala
  /* [giro 251 PO-512, decisione PO 17/11 14:50 «Tengo i miei nomi, rischio mio»] tolte «Nerazzurri», «Rossoneri», «Partenope» e
     «FC Paris», che bloccavano FC Nerazzurri, FC Rossoneri, FC Partenope, FC Paris Île-de-France scelti dal PO: restano bloccati i
     nomi ufficiali interi gia' in lista («AC Milan», «SSC Napoli», «Juventus», «Bayern»…). */
  "Biancoceleste","Blucerchiati","Verdiblanco","FC München","FC Köln","FC Perico","FC Leões","FC Azulón",
  /* [giro 248 PO-511, decisione della madre] i 16 nomi inventati del giro 6 e i loro stadi escono dal gioco: se tornano, l'audit li segnala.
     Blocco esplicito anche sui nomi ufficiali interi «AC Milan»/«SSC Napoli» (confronto per sottostringa: mai «Milan» da solo,
     sottostringa di «FC Milano Sempione»/«Stadio Milano Ovest»). */
  /* [giro 251 PO-512] i nomi del giro 248 che escono: se tornano, l'audit li segnala (gli stadi del 248 restano). */
  "FC Milano Brera","FC Milano Sempione","FC Napoli Fuorigrotta","FC Flaminio","FC Parigi Ovest","FC Torino Santa Rita","FC Genova Ponente","FC Vigués","FC Isar","FC Domstadt",
  "FC Valmora","AC Dorvelli","FC Vellamare","FC Alcavera","FC Lumeranza","FC Torvelle","FC Brenvar","FC Marnesi","FC Caldoran","FC Ventrana","FC Oriolan","FC Dalvora","FC Pelvanni","FC Valdenau","FC Ravelmund","FC Rendalto",
  "Stadio Valmora","Stadio Alcavera","Stadio Vellamare","Stadio Torvelle","Estadio Ventrana","Estadio Oriolan","Estádio Rendalto","AC Milan","SSC Napoli",
  "Stadio Sabaudo","Stadio Meneghino","Stadio Capitolino","Stadio Vesuvio","Stade Phocéen","Estadi Blau","Stadion der Wand","Cannon Stadium","Bridge Stadium","Estádio Leonino","Kadıköy Stadyumu","Kartal Park","Stade Princier","Stadio Adriatico","Stade Gabriel Montpied","Arena Lviv","Estadio de la Cerámica Vieja","Derby d'Italia","Derby di Milano","Derby della Capitale","Derby del Sole","Derby di Torino","Derby della Lanterna","Manchester Derby","North-West Derby","North London Derby","Istanbul Derby"];/* "Braga" escluso: substring del cognome PT "Bragança" (falso positivo sui coach) */
/* [giro 453 PO-694] parole che rimandano a un club vero delle leghe simulate (citta' della Championship, soprannomi, stadi, nomi veri,
   anni di fondazione, nomi veri dei derby): cercate per parola intera nell'audit, non per sottostringa. Una citta' usata da un club di
   fantasia di un'altra lega (FC Hannover, FC Lisboa…) NON e' qui: e' una scelta del PO del 17/11 (rapporto giro 453, dubbio 2). */
const _CR_ZONE453=["Luton","Middlesbrough","Teesside","Coventry","Swansea","Sheffield","Ipswich","Leeds","Burnley","Norwich","West Bromwich",
  "Bristol","Millwall","Bermondsey","Blackburn","Preston","Cardiff","Watford","Hornets","Stoke","Queens Park","Queensway","Hatters","Canaries",
  "Clarets","Baggies","Hammers","Goodison","Foxes","Foxshire","Craven","Griffin","Stamford","Aston","Villa Park","Submarino","Sociedad","Pucela",
  "Sarrià","Manzanares","Munchen","München","Koln","Köln","Salernitana","1919","Leonessa","Antwerp","Farense","Kasimpasa","Kasımpaşa","Monaco",
  "FC Pau","Emscher 04","Klassiker","Klassieker","Clásico","Classique","Madrileño"];
/* [giro 460 PO-695, decisione PO 28/11 «I soprannomi vanno bene» · «Tutti i 14», rischio a carico del PO come per le citta' del
   17/11] ECCEZIONE DICHIARATA: la parola del soprannome resta nella lista e si ammette SOLO dentro il nome del proprio club (anche
   Primavera/U19, albo e record che lo citano). Altrove (un altro club, uno stadio, un derby) continua a essere un riferimento.
   Rosso __CPM_NO_G460 = nessuna eccezione. */
const _CR_ECC460=_NO_G460?[]:Object.entries(SOPRANNOMI_460).map(([id,w])=>{const c=CLUBS.find(x=>x.id===id);return c?[w,c.n]:null;}).filter(Boolean);
/* [giro 464 PO-698, scelta PO 28/11 «Solo la Championship»] l'eccezione dichiarata si estende ai 12 club tornati fuori dalla
   Championship: ogni parola della lista che sta nel nome del 7.999.220 si ammette SOLO dentro il nome del proprio club (anche
   albo e record) e nel SUO stadio. La lista _CR_ZONE453 resta completa. Rosso __CPM_NO_G464 = nessuna eccezione 464. */
const _CR_ECC464=_NO_G464?[]:Object.keys(NOMI_VERI_464).flatMap(id=>{const c=CLUBS.find(x=>x.id===id);if(!c)return [];
  const _n=t=>" "+String(t||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim()+" ";
  const st=typeof CLUB_STADIUMS!=="undefined"?CLUB_STADIUMS[id]:null;
  return _CR_ZONE453.filter(w=>_n(c.n).indexOf(_n(w))>=0||(st&&_n(st).indexOf(_n(w))>=0)).map(w=>[w,c.n,st]);});
const _CR_PLAYERS=["Kylian","Bukayo","Erling","Vinicius","Pedri","Saka","Bellingham","Mbappé","Benzema","Salah","Neymar","Haaland","Cruyff","Hazard","De Bruyne","Lukaku","Lewandowski","Vlahovic","Dybala","Pogba","Zidane","Mbappe","Dzeko","Immobile","Lacazette","Kimmich","Gündogan","Piqué","Busquets","Iniesta","Morata","Cancelo","Moutinho","van Dijk","Robben","Sneijder","Calhanoglu","Soyuncu"];
/* [giro 583 · PO-767] COGNOMI DI ALLENATORI REALI. «Mister Allegri» viveva ancora nei salvataggi creati prima della bonifica 5.96
   (tre salvataggi del PO in tests/visual/fixtures): COACH_NAMES era gia' pulita, ma la lista di controllo non conosceva gli allenatori,
   quindi ne' l'audit ne' la pulizia al caricamento (pulisciNomiReali190) li vedevano. Entrano qui solo cognomi che identificano un
   allenatore (non parole comuni ne' cognomi diffusissimi come Martinez/Santos): l'audit li cerca nei vivai di nomi e la pulizia li
   sostituisce nei salvataggi vecchi, in modo deterministico. Rosso __CPM_NO_G583 = lista di prima. */
const _CR_COACHES583=["Allegri","Ancelotti","Spalletti","Sarri","Gasperini","Mourinho","Guardiola","Klopp","Simeone","Capello","Gattuso","Lippi","Sacchi","Trapattoni","Ranieri","Mancini","Conte","Zeman","Mazzarri","Inzaghi","Pioli","Zaccheroni","Prandelli","Tuchel","Nagelsmann","Pochettino","Arteta","Wenger","Ferguson","Heynckes","Deschamps","Lopetegui","Pirlo","Montella","Mihajlovic","De Rossi"];
if(!(typeof window!=="undefined"&&window.__CPM_NO_G583))_CR_PLAYERS.push(..._CR_COACHES583);
// [5.96.0 CR-1] combinazioni nome+cognome di calciatori REALI: mai generarle nei roster
//   (i pool restano ricchi di nomi comuni; è la COPPIA a essere bloccata, in generazione e in audit).
/* [giro 320 PO-619] l'eroe di ripiego dell'intro ha un nome di FANTASIA scelto dal PO («Gabriel Ferreyro», maglia FERREYRO n. 9):
   «Giovanni Pisano» e' un ex attaccante vero ed entra nelle coppie bloccate; l'audit guarda anche il nome dell'intro e il suggerimento
   del campo Nome. Rosso __CPM_NO_G320 = testi della 7.999.201. */
const _NO_G320=typeof window!=="undefined"&&!!window.__CPM_NO_G320;
const EROE_INTRO_320=_NO_G320?{nome:"Giovanni Pisano",cog:"PISANO"}:{nome:"Gabriel Ferreyro",cog:"FERREYRO"};
const _CR_FULLNAMES=new Set(["giovanni pisano","thomas müller","timo werner","manuel neuer","marco reus","toni kroos","leon goretzka","joshua kimmich","sergio ramos","marcos alonso","david silva","fernando torres","marcos llorente","nacho fernández","sergio busquets","jordan henderson","kyle walker","luke shaw","aaron ramsey","dean henderson","harry kane","jack grealish","cenk tosun","nuri sahin","hamit altintop","altay bayindir","salih ucan","mert gunok","yusuf yazici","hakan calhanoglu","mark van bommel","steven berghuis","luuk de jong","vincent janssen","memphis depay","frenkie de jong","virgil van dijk","bruno fernandes","rúben dias","bernardo silva","rafael leão","nuno mendes","andré silva","joão félix","diogo jota","kevin de bruyne","eden hazard","romelu lukaku","kylian mbappé","antoine griezmann","olivier giroud","lautaro martínez","julián álvarez","lisandro martínez","emiliano martínez","gabriel jesus","vinícius júnior"]);
// [giro 6, decisione PO 11/10] club con nomi reali rinominati: vecchio → nuovo. Serve alla migration di CareerApp
// (il nome del club si salva in player.club.n, player.standings[].n, calendar[].opponentName, matchHistory[].opponent).
// I derby NON si salvano (isDerby li ricalcola dagli id) → nessuna migration per loro.
const _CLUB_RENAME_6_OLD={"FC Nerazzurri":"FC Valmora","AC Rossoneri":"AC Dorvelli","FC Partenope":"FC Vellamare","FC Biancoceleste":"FC Alcavera","FC Paris":"FC Lumeranza","FC Granata":"FC Torvelle","FC Viola":"FC Brenvar","FC Blucerchiati":"FC Marnesi","FC Neroverde":"FC Caldoran","FC Verdiblanco":"FC Ventrana","FC Celeste":"FC Oriolan","FC Leões":"FC Rendalto","FC Perico":"FC Pelvanni","FC Azulón":"FC Dalvora","FC München":"FC Valdenau","FC Köln":"FC Ravelmund"};
/* [giro 248 PO-511] nomi per citta' o quartiere scelti dal PO il 17/11: [nome reale di prima del giro 6, nome del giro 6, nome nuovo, sigla nuova].
   CLUB_RENAME_6 porta ENTRAMBI (reale e giro 6) al nome nuovo in un passo solo; nessun nome nuovo e' chiave (idempotente).
   Rosso __CPM_NO_G248 = mappa del giro 6 com'era (reale → giro 6) e nessuna migrazione 248. */
const _CLUB_248=[["FC Nerazzurri","FC Valmora","FC Milano Brera","MBR"],["AC Rossoneri","AC Dorvelli","FC Milano Sempione","MSE"],["FC Partenope","FC Vellamare","FC Napoli Fuorigrotta","NFG"],["FC Biancoceleste","FC Alcavera","FC Flaminio","FLM"],["FC Paris","FC Lumeranza","FC Parigi Ovest","PGO"],["FC Granata","FC Torvelle","FC Torino Santa Rita","TSR"],["FC Viola","FC Brenvar","FC Firenze","FRZ"],["FC Blucerchiati","FC Marnesi","FC Genova Ponente","GPO"],["FC Neroverde","FC Caldoran","FC Sassolese","SSL"],["FC Verdiblanco","FC Ventrana","FC Heliópolis","HEL"],["FC Celeste","FC Oriolan","FC Vigués","VGS"],["FC Azulón","FC Dalvora","FC Getafense","GTF"],["FC Perico","FC Pelvanni","FC Sarrià","SRR"],["FC München","FC Valdenau","FC Isar","ISR"],["FC Köln","FC Ravelmund","FC Domstadt","DMS"],["FC Leões","FC Rendalto","FC Lisboa Norte","LNO"]];
/* [giro 251 PO-512] nomi definitivi del PO (tabella unica CLUB_NOMI_251 in src/02): ogni nome di oggi (righe mkT, cioe' giro 248
   compreso) e ogni nome reale o del giro 6 va al nome DEFINITIVO in un passo solo; identita' tolte (FC Nerazzurri, FC Partenope e
   FC Granata erano nomi reali di prima del giro 6 e ora sono le scelte del PO). Rosso __CPM_NO_G251 = migrazione del giro 248. */
const _DEF251=_NO_G251?{}:Object.fromEntries(Object.entries(_NOMI_OGGI_251).filter(([id])=>CLUB_NOMI_251[id]).filter(([id,[n]])=>_nc251(id,n)!==n).map(([id,[n]])=>[n,_nc251(id,n)]));
/* [giro 453 PO-694] i nomi di prima (mkT e 251) dei club rinominati vanno al nome di FANTASIA in un passo solo (_nc251 = nome finale);
   rosso __CPM_NO_G453 = nessuna migrazione 453. */
const _DEF453=_NO_G453?{}:Object.fromEntries(Object.keys(CLUB_NOMI_453).flatMap(id=>[_PRIMA453[id],_NOMI_OGGI_251[id]].filter(Boolean).map(([n])=>[n,CLUB_NOMI_453[id][0]])).filter(([k,v])=>k!==v));
const _def251=n=>_DEF251[n]||n;
/* [giro 460 PO-695] chi ha salvato col nome del giro 453 dei 14 club tornati (FC Colnemead…) torna al nome di prima (FC Hornets…). */
const _DEF460=_NO_G460?{}:Object.fromEntries(Object.entries(_RIT460).map(([id,[n]])=>{const c=CLUBS.find(x=>x.id===id);return [n,c&&c.n];}).filter(([k,v])=>v&&k!==v));
/* [giro 464 PO-698] chi ha salvato col nome del giro 453 dei 12 club tornati (FC Costiera…) torna al nome di prima (FC Salernum 1919…). */
const _DEF464=_NO_G464?{}:Object.fromEntries(Object.entries(_RIT464).map(([id,[n]])=>{const c=CLUBS.find(x=>x.id===id);return [n,c&&c.n];}).filter(([k,v])=>v&&k!==v));
const CLUB_RENAME_6=_NO_G248?_CLUB_RENAME_6_OLD:Object.fromEntries([..._CLUB_248.flatMap(([r,g,n])=>[[r,_def251(n)],[g,_def251(n)]]),...Object.entries(_DEF251),...Object.entries(_DEF453),...Object.entries(_DEF460),...Object.entries(_DEF464)].filter(([k,v])=>k!==v));
const _CLUB_ABBR_248=_NO_G248?{}:(()=>{const byN=Object.fromEntries(CLUBS.map(c=>[c.n,c.a]));const ns=new Set(_CLUB_248.map(([,,n])=>_def251(n)));
  if(!_NO_G251)CLUBS.forEach(c=>{if(CLUB_NOMI_251[c.id])ns.add(c.n);});if(!_NO_G453)CLUBS.forEach(c=>{if(CLUB_NOMI_453[c.id])ns.add(c.n);});if(!_NO_G460)CLUBS.forEach(c=>{if(_RIT460[c.id])ns.add(c.n);});if(!_NO_G464)CLUBS.forEach(c=>{if(_RIT464[c.id])ns.add(c.n);});/* [giro 460] la sigla torna con il nome */return Object.fromEntries([...ns].filter(n=>byN[n]).map(n=>[n,byN[n]]));})();
const _STADI_248=_NO_G248?{}:{"Stadio Valmora":"Stadio Milano Ovest","Stadio Alcavera":"Stadio del Foro","Stadio Vellamare":"Stadio di Fuorigrotta","Stadio Torvelle":"Stadio Santa Rita","Estadio Ventrana":"Estadio de Heliópolis","Estadio Oriolan":"Estadio de la Ría","Estádio Rendalto":"Estádio Lisboa Norte",
  ...(_NO_G251?{}:{"Goldwald Stadion":"Hörde Stadion","Gelsenkirchen Arena":"Emscher Arena"}),
  ...(_NO_G453?{}:_NO_G464?{"Stadio Salernum":"Stadio della Costiera","Aston Park":"Heathmoor Park","München Arena":"Alpenland Arena"}
    :{"Stadio della Costiera":"Stadio Salernum","Heathmoor Park":"Aston Park","Alpenland Arena":"München Arena"}/* [giro 464] tornano */)};/* [giro 453] */
/* [giro 251] nomi definitivi che COMINCIANO con un nome da migrare («FC Paris Île-de-France» con «FC Paris», «FC Salernum 1919» con
   «FC Salernum»): si proteggono, o una seconda passata li allungherebbe («FC Paris Île-de-France Île-de-France»). */
const _LUNGHI251=CLUBS.map(c=>c.n).filter(n=>Object.keys(CLUB_RENAME_6).some(k=>n.startsWith(k+" ")));
/* [giro 453] il prefisso PIU' LUNGO vince: «FC Salernum 1919 Primavera» non deve prendere «FC Salernum» (misurato: «FC Costiera 1919 Primavera»).
   Rosso __CPM_NO_G453 = ordine d'inserimento di prima. */
const _CHIAVI453=_NO_G453?Object.keys(CLUB_RENAME_6):Object.keys(CLUB_RENAME_6).sort((a,b)=>b.length-a.length);
// idempotente: un nome già nuovo non cambia; il prefisso «<club> U18» segue il club
function _renameClub6(v){if(typeof v!=="string")return v;for(const n of _LUNGHI251){if(v===n||v.startsWith(n+" "))return v;}for(const o of _CHIAVI453){if(v===o)return CLUB_RENAME_6[o];if(v.startsWith(o+" "))return CLUB_RENAME_6[o]+v.slice(o.length);}return v;}
/* [giro 248 PO-511] migrazione COMPLETA dei nomi salvati: i nomi del club non vivono solo in club/standings/calendar/matchHistory
   (misurato sul salvataggio fixtures/save-c177-s5w20.json: anche lastAwards…club, standings[].a, matchHistory[].oppAbbr).
   Una passata su tutto l'oggetto: (1) ogni stringa che CONTIENE un nome reale o del giro 6 (club o stadio, anche dentro un testo
   o con suffisso U18/Primavera/U19) prende il nome nuovo; (2) la sigla accanto a un nome nuovo (a/abbr/oppAbbr) segue il nome.
   Idempotente (nessun nome nuovo contiene una chiave) e restituisce lo STESSO oggetto se non cambia nulla. */
const _RX248=(()=>{const ks=[...Object.keys(CLUB_RENAME_6),...Object.keys(_STADI_248),..._LUNGHI251].sort((a,b)=>b.length-a.length);/* [giro 251] i _LUNGHI251 restano se stessi */if(_NO_G248||!ks.length)return null;
  return new RegExp("(^|[^\\p{L}])("+ks.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")(?![\\p{L}])","gu");})();
const _NAME_K248=["n","name","club","opponent","opponentName","team"],_ABBR_K248=["a","abbr","oppAbbr","clubAbbr"];
function _migraNomi248(o){
  if(!_RX248)return o;
  if(typeof o==="string"){if(!_RX248.test(o)){_RX248.lastIndex=0;return o;}_RX248.lastIndex=0;return o.replace(_RX248,(m,pre,k)=>pre+(CLUB_RENAME_6[k]||_STADI_248[k]||k));}
  if(Array.isArray(o)){let ch=false;const r=o.map(x=>{const y=_migraNomi248(x);if(y!==x)ch=true;return y;});return ch?r:o;}
  if(o&&typeof o==="object"){let ch=false;const r={};for(const k in o){const y=_migraNomi248(o[k]);if(y!==o[k])ch=true;r[k]=y;}
    for(const nk of _NAME_K248){const v=r[nk];if(typeof v!=="string")continue;const base=v.replace(/ (U18|U19|Primavera)$/,"");const ab=_CLUB_ABBR_248[base];if(!ab)continue;
      for(const ak of _ABBR_K248){if(typeof r[ak]==="string"&&r[ak]!==ab){r[ak]=ab;ch=true;}}}
    return ch?r:o;}
  return o;}
if(typeof window!=="undefined"&&/[?&]cpmtest=1/.test(window.location.search||""))window.__CPM_MIGRA248=_migraNomi248;
function _auditCopyrightSafety(){
  const hits=[];
  const subScan=(label,arr)=>{(arr||[]).forEach(s=>{const t=typeof s==="string"?s:((s&&(s.n||s.name||s.club))||"");if(!t)return;_CR_BRANDS.forEach(b=>{if(t.indexOf(b)>=0)hits.push(label+": \""+t+"\" ~ "+b);});});};
  const eqScan=(label,arr)=>{(arr||[]).forEach(t=>{if(typeof t!=="string")return;if(_CR_PLAYERS.indexOf(t)>=0)hits.push(label+": \""+t+"\"");});};
  try{
    subScan("CLUB",CLUBS.map(c=>c.n)); subScan("LEAGUE",[...new Set(CLUBS.map(c=>c.lg))]);
    if(typeof DERBIES!=="undefined")subScan("DERBY",Object.values(DERBIES).map(d=>d.name));
    Object.values(EURO_COMP_WINNERS||{}).forEach(a=>subScan("EURO",a.map(x=>x.club)));
    Object.entries(LEAGUE_RECORDS||{}).forEach(([k,v])=>{subScan("REC_KEY",[k]);subScan("REC",[v.allTimeScorer,v.seasonRecord]);});
    Object.values(NAME_BY_NAT||{}).forEach(o=>{eqScan("FIRST",o.first);eqScan("LAST",o.last);});try{Object.values(NOMI_NAZ713).forEach(o=>{eqScan("FIRST",o.first);eqScan("LAST",o.last);});}catch(e){}/* [giro 713] vivai del Mondiale a 32 */try{eqScan("RIVAL_FIRST",RIVAL_FIRST);eqScan("RIVAL_LAST",RIVAL_LAST);}catch(e){}/* [7.999.160] anche i rivali */
    // 5.49.3 — giornali/media: scan delle testate (NEWSPAPERS) e dei giornali dei giornalisti (JOURNALIST_POOL) contro i brand reali
    if(typeof NEWSPAPERS!=="undefined")subScan("NEWS",NEWSPAPERS.map(n=>n.name+" "+(n.short||"")));
    if(typeof JOURNALIST_POOL!=="undefined")subScan("JOURNO",JOURNALIST_POOL.map(j=>j.paper));
    if(typeof CARTELLI518!=="undefined")subScan("CARTELLI",CARTELLI518);if(typeof RITIRO_SPONSOR!=="undefined")subScan("SPONSOR_RITIRO",RITIRO_SPONSOR);/* [giro 518 PO-739] i cartelloni del campo del ritiro: nomi inventati, anche loro contro i brand reali */
    // [5.96.0 CR-1] scope ESTESO: stadi (pool+assegnazioni+U18), allenatori, e ROSTER GENERATI
    //   contro le combinazioni full-name (prima il gate era cieco: «Stade Vélodrome B» era assegnato in-game)
    if(typeof STADIUMS!=="undefined")subScan("STADIUM",[...STADIUMS,...STADIUM_POOLS.flatMap(sp=>sp.s),...Object.values(CLUB_STADIUMS)]);
    if(typeof COACH_NAMES!=="undefined"){subScan("COACH",COACH_NAMES);eqScan("COACH",COACH_NAMES);}
    /* [7.298.0 domanda PO «le iniziali possono essere quelle delle squadre reali? o c'e' rischio copyright?»]
       LE SIGLE. L'audit guardava solo i NOMI: il campo `a` (la sigla sullo stemma, visibile in ogni classifica,
       tabellone e calendario) non lo scansionava nessuno — quindi un club con nome di fantasia poteva mostrare
       la sigla della squadra VERA e il gate restava verde a zero hit. Non e' teoria: e' successo due volte, sui
       77 club del 7.263.0 e su altri 60 rimasti nelle seconde divisioni (H96 di Hannover, KSC, TSG, PNE, STK…
       e perfino DDR su Dresda). Qui la regola e' STRUTTURALE e non ha liste da mantenere aggiornate: la sigla
       dev'essere ricavabile dal NOME MOSTRATO, cioe' esserne una sottosequenza di lettere. Se non lo e', viene
       da un'altra parte — ed e' esattamente il caso da bloccare. */
    {const _nrm=t=>String(t||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
     CLUBS.forEach(c=>{const ab=_nrm(c.a),nm=_nrm(c.n);let i=0,ok=!!ab;
       for(const ch of ab){i=nm.indexOf(ch,i);if(i<0){ok=false;break;}i++;}
       if(!ok)hits.push("SIGLA: \""+(c.a||"")+"\" non deriva dal nome mostrato \""+(c.n||"")+"\"");});}
    /* [giro 453 PO-694] CITTA', SOPRANNOMI, STADI e NOMI VERI dei club delle leghe simulate. La lista dei brand cerca i club famosi
       per sottostringa e non vedeva «FC Ipswich»+IPS o «FC Hornets» (Watford). Qui si cerca per PAROLA INTERA (lettere senza accenti,
       maiuscole ignorate) in nomi dei club, stadi, derby, record e albo europeo. Rosso __CPM_NO_G453 = nomi del 7.999.219 (40 hit). */
    {const _n453=t=>" "+String(t||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim()+" ";
     const W=_CR_ZONE453.map(w=>[w,_n453(w)]);
     const scan=(label,arr)=>{(arr||[]).forEach(t=>{if(typeof t!=="string"||!t)return;const x=_n453(t);W.forEach(([w,nw])=>{if(x.indexOf(nw)>=0&&!_CR_ECC460.some(([ew,cn])=>ew===w&&(label==="CLUB"||label==="EURO"||label==="REC")&&x.indexOf(_n453(cn))>=0)&&!_CR_ECC464.some(([ew,cn,st])=>ew===w&&(((label==="CLUB"||label==="EURO"||label==="REC")&&x.indexOf(_n453(cn))>=0)||(label==="STADIUM"&&st&&t===st))))hits.push(label+"-453: \""+t+"\" ~ "+w);});/* [giro 460] eccezione dichiarata */});};
     scan("CLUB",CLUBS.map(c=>c.n));
     if(typeof CLUB_STADIUMS!=="undefined")scan("STADIUM",[...STADIUM_POOLS.flatMap(sp=>sp.s),...Object.values(CLUB_STADIUMS)]);
     if(typeof DERBIES!=="undefined")scan("DERBY",Object.values(DERBIES).map(d=>d.name));
     Object.values(EURO_COMP_WINNERS||{}).forEach(a=>scan("EURO",a.map(x=>x.club)));
     Object.values(LEAGUE_RECORDS||{}).forEach(v=>scan("REC",[v.allTimeScorer&&v.allTimeScorer.club,v.seasonRecord&&v.seasonRecord.club]));}
    /* [giro 458 PO-593, foto PO 220-tabellone-ingresso «PRIDE OF SHEFFIELD» — rosso __CPM_NO_G458B] LE SCRITTE DELLO STADIO. Per ogni club:
       tutti gli striscioni possibili della curva (ogni motto di ogni lingua, riempito col toponimo del NOME MOSTRATO e con l'anno di
       fondazione che il gioco gli da'), le scritte della coreografia (sigla e nome corto), il nome dello stadio e i cori con [CLUB] (nome
       mostrato). Si cercano: le parole vere del 453; per i club RINOMINATI dal 453 anche le parole del nome di prima (citta' o
       soprannome, es. SHEFFIELD) e l'anno di fondazione del club vero. */
    if(typeof ULTRAS_POOLS458!=="undefined"&&typeof ultrasToken458==="function"){
      const _n458=t=>" "+String(t||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim()+" ";
      const W458=_CR_ZONE453.map(w=>_n458(w));
      const _vuote=new Set(["fc","ac","as","sc","cf","the","of","de","di","del","1","2","04","sud","nord","south","north"]);
      const _cori=[];try{const _add=o=>{if(!o)return;Object.values(o).forEach(v=>{if(Array.isArray(v))v.forEach(x=>{if(typeof x==="string")_cori.push(x);});else if(v&&typeof v==="object")_add(v);});};_add(CROWD_CHANTS);_add(CROWD_CHANTS_LG);_add(CROWD_CHANTS_NAT);_add(LANG_CHANTS);}catch(_e){}
      const _stad=(id)=>{try{return (typeof CLUB_STADIUMS!=="undefined"&&CLUB_STADIUMS[id])||"";}catch(_e){return "";}};
      CLUBS.forEach(c=>{const T=ultrasToken458(c.n),Y=String(clubFoundedYear(c.id)),C=(T||"").charAt(0);
        const testi=[];Object.values(ULTRAS_POOLS458).forEach(L=>L.forEach(t=>testi.push(t.replace(/^[PFMNC]\|/,"").replace(/\{T\}/g,T).replace(/\{Y\}/g,"ANNO").replace(/\{C\}/g,C))));/* l'anno si giudica a parte (riga in fondo): «1919» come parola vale per il nome, non per ogni anno */
        testi.push(c.a||"",String(c.n||"").replace(/^(FC|AC|AS|SC|CF|CD|US|SS|SV|RC)\s+/i,""),_stad(c.id));_cori.forEach(t=>testi.push(t.replace(/\[CLUB\]/g,c.n)));
        const vecchie=[];const pr=(typeof _PRIMA453!=="undefined"&&_PRIMA453[c.id]&&!_NO_G453)?_PRIMA453[c.id]:null;
        if(pr)_n458(pr[0]).trim().split(" ").forEach(w=>{if(w.length>=4&&!_vuote.has(w)&&_n458(c.n).indexOf(w)<0)/* parola gia' dentro il nome nuovo (Emscher → Emschertal): scelta del 453, non un residuo */vecchie.push(" "+w+" ");});
        /* [giro 495 · PO-718, riparazione di nomi-248/nomi-251/nomi-453/soprannomi-460] l'eccezione DICHIARATA dal PO per i 14 soprannomi
           (460) e per i 12 nomi veri (464) era applicata alla scansione del 453 ma non a questa: gli striscioni di un club sono costruiti
           col suo NOME (toponimo, sigla, nome corto, cori con [CLUB]), quindi «FORZA STAMFORD» per FC Stamford contava come riferimento
           (4836 hit su 7.999.221). Qui vale la stessa regola: la parola si ammette SOLO negli striscioni del PROPRIO club (460: non nel
           nome dello stadio; 464: anche nel suo stadio). La parola nello striscione di un altro club resta un hit. Rosso __CPM_NO_G495B (e __CPM_NO_G500C del giro 500, che aveva la stessa correzione: tenuta questa, unione lavoro/209). */
        const _amm495=(typeof window!=="undefined"&&(window.__CPM_NO_G495B||window.__CPM_NO_G500C))?[]:[..._CR_ECC460.filter(([ew,cn])=>cn===c.n).map(([ew])=>[ew,false]),..._CR_ECC464.filter(([ew,cn])=>cn===c.n).map(([ew])=>[ew,true])];
        const visti=new Set();testi.forEach(t=>{if(!t)return;const x=_n458(t);
          W458.forEach((nw,i)=>{if(x.indexOf(nw)>=0&&!_amm495.some(([ew,st])=>ew===_CR_ZONE453[i]&&(st||t!==_stad(c.id)))){const k="Z"+i+"|"+t;if(!visti.has(k)){visti.add(k);hits.push("STADIO-458 ("+c.id+"): \""+t+"\" ~ "+_CR_ZONE453[i]);}}});
          vecchie.forEach(w=>{if(x.indexOf(w)>=0){const k="V"+w+"|"+t;if(!visti.has(k)){visti.add(k);hits.push("STADIO-458 ("+c.id+"): \""+t+"\" ~ nome di prima «"+pr[0]+"»");}}});});
        if(pr&&!_NO_G453&&CLUB_FOUNDED[c.id]&&Y===String(CLUB_FOUNDED[c.id]))hits.push("STADIO-458 ("+c.id+"): anno di fondazione del club vero "+Y+" sugli striscioni");});
    }
    /* [giro 320] il nome dell'eroe dell'intro (didascalia, maglia, suggerimento del campo Nome) non e' mai un calciatore vero */
    {const _n320=String(EROE_INTRO_320.nome||"");if(_CR_FULLNAMES.has(_n320.toLowerCase()))hits.push("INTRO-EROE: \""+_n320+"\"");
     if(_CR_PLAYERS.some(w=>_n320.split(/\s+/).indexOf(w)>=0))hits.push("INTRO-EROE: \""+_n320+"\" ~ nome reale");}
    if(typeof _CR_FULLNAMES!=="undefined"&&typeof generateTeamRoster==="function"){
      CLUBS.forEach(c=>{for(let se=1;se<=2;se++){generateTeamRoster(c,se).forEach(pl=>{if(_CR_FULLNAMES.has(pl.name.toLowerCase()))hits.push("ROSTER-FULLNAME ("+c.id+" S"+se+"): \""+pl.name+"\"");});}});
    }
  }catch(e){console.warn("[ELEVORA-COPYRIGHT] audit error",e);}
  if(hits.length)console.warn("[ELEVORA-COPYRIGHT] "+hits.length+" potential real-world reference(s):\n"+hits.join("\n"));
  else console.log("[ELEVORA-COPYRIGHT] OK — no blocklisted references.");
  return hits;
}
if(typeof window!=="undefined"){window._auditCopyright=_auditCopyrightSafety;try{if(localStorage.getItem("cpm-debug")==="1")_auditCopyrightSafety();}catch(e){}}
function hashStr(s){let h=5381;for(let i=0;i<s.length;i++){h=((h<<5)+h)^s.charCodeAt(i);h=h>>>0;}return h;}
/* [giro 112b PO-314 — PO 07/11 «Ma giocano tutti con il 4-3-3??» · «Ma anche nell'anteprima della partita è sempre 433». Rosso __CPM_NO_G112]
   MISURATO: generateTeamRoster dava a OGNI club gli stessi ruoli dei titolari (4-3-3), quindi rosa, anteprima e modulo dedotto erano
   sempre 4-3-3; il campo 2D (matchPlayers, DRIFT_PRESETS, posti del motore) aveva sagome fisse 4-3-3; il modulo «dichiarato»
   dell'avversario senza chiave AI veniva dalla fascia di prestigio. ORA: ogni club ha UN modulo suo, deterministico dall'identita'
   (id, o nome), stabile fra le stagioni, nessun campo nel salvataggio — i dati dei club non portano indizi di stile, quindi hash puro.
   moduloClub e' l'UNICA fonte: ruoli dei titolari, anteprima, modulo scritto dell'avversario, posizioni e preset del campo, trama.
   La tabella: per ogni modulo gli slot 1..10 (lo 0 e' il portiere) con ruolo, linea (1 = difesa, dal fondo), y e «tipo» di x
   (D difesa · DM mediani · M centrocampo · AM trequarti · A ali · P punte in coppia · CF punta sola). Lo slot 10 resta SEMPRE un
   attaccante: e' quello dell'eroe o del rivale. I NOMI restano per indice di slot (la rosa e' la stessa gente).
   Funzione e non costante: la chiama anche l'audit di copyright al caricamento, prima che una const sarebbe pronta. */
function moduliTab112(){if(moduliTab112._t)return moduliTab112._t;
  const S=(ro,ln,y,k)=>({ro,ln,y,k});
  moduliTab112._t={
    "4-3-3":[S("Difensore",1,12,"D"),S("Difensore",1,38,"D"),S("Terzino",1,62,"D"),S("Terzino",1,88,"D"),S("Mediano",2,25,"M"),S("Centrocampista",2,50,"M"),S("Trequartista",2,75,"M"),S("Ala",3,22,"A"),S("Ala",3,78,"A"),S("Centravanti",3,50,"CF")],
    "4-4-2":[S("Terzino",1,12,"D"),S("Difensore",1,38,"D"),S("Difensore",1,62,"D"),S("Terzino",1,88,"D"),S("Esterno",2,14,"M"),S("Mediano",2,38,"M"),S("Centrocampista",2,62,"M"),S("Esterno",2,86,"M"),S("Attaccante",3,36,"P"),S("Centravanti",3,64,"P")],
    "3-5-2":[S("Difensore",1,25,"D"),S("Difensore",1,50,"D"),S("Difensore",1,75,"D"),S("Esterno",2,10,"M"),S("Mediano",2,30,"M"),S("Centrocampista",2,50,"M"),S("Mezzala",2,70,"M"),S("Esterno",2,90,"M"),S("Attaccante",3,36,"P"),S("Centravanti",3,64,"P")],
    "4-2-3-1":[S("Terzino",1,12,"D"),S("Difensore",1,38,"D"),S("Difensore",1,62,"D"),S("Terzino",1,88,"D"),S("Mediano",2,36,"DM"),S("Mediano",2,64,"DM"),S("Ala",3,18,"AM"),S("Trequartista",3,50,"AM"),S("Ala",3,82,"AM"),S("Centravanti",4,50,"CF")],
    "5-3-2":[S("Terzino",1,10,"D"),S("Difensore",1,30,"D"),S("Difensore",1,50,"D"),S("Difensore",1,70,"D"),S("Terzino",1,90,"D"),S("Mediano",2,25,"M"),S("Centrocampista",2,50,"M"),S("Mezzala",2,75,"M"),S("Attaccante",3,36,"P"),S("Centravanti",3,64,"P")]};
  return moduliTab112._t;}
const MODULI_112_ELENCO=["4-3-3","4-4-2","3-5-2","4-2-3-1","5-3-2"];
function _no112(){try{return typeof window!=='undefined'&&!!window.__CPM_NO_G112;}catch(_e){return false;}}
/* [giro 228 · PO-493] SIGLA DEL RUOLO MOSTRATA (decisione PO 16/11): tre lettere maiuscole al posto del ruolo per esteso nelle liste
   di giocatori, perche' «CENTROCAMPISTA» + etichetta jolly/U21 tagliava il nome a 360 px. E' solo TESTO MOSTRATO: le regex che
   classificano i ruoli (src/13, src/15) leggono ancora pl.role per esteso. Il ruolo intero resta in title/aria-label.
   Rosso __CPM_NO_G228: si torna al ruolo per esteso. */
function _no228(){try{return typeof window!=='undefined'&&!!window.__CPM_NO_G228;}catch(_e){return false;}}
const _SIGLE228=[[/portiere/i,"POR"],[/terzino/i,"TER"],[/difensore|centrale|libero|stopper/i,"DIF"],[/mediano/i,"MED"],[/mezzala/i,"MEZ"],
  [/trequartista/i,"TRQ"],[/centravanti/i,"CTR"],[/centrocampista|interno|regista/i,"CEN"],[/^ala\b|esterno|fascia/i,"ALA"],[/attaccante|punta|seconda punta/i,"ATT"],
  [/jolly/i,"JOL"],[/under-?21/i,"U21"]];
const _CODICI228={GK:"POR",DEF:"DIF",MID:"CEN",CC:"CEN",TC:"CEN",DM:"MED",AM:"TRQ",CF:"CTR",FWD:"ATT",FW:"ATT",ST:"ATT"};
function siglaRuolo228(r){const t=String(r||"").trim();if(!t)return"";
  if(/^[A-Za-z]{2,3}$/.test(t)){const u=t.toUpperCase();return _CODICI228[u]||u;}
  for(const[re,sg]of _SIGLE228)if(re.test(t))return sg;
  return t.replace(/[^A-Za-zÀ-ÿ]/g,"").slice(0,3).toUpperCase();}
/* [giro 239 · PO-507a, dal giro 228 dubbio 2 — rosso __CPM_NO_G239] IL RUOLO INTERO AL TOCCO. Sul telefono il title della sigla
   (giro 228) non si vede: un tocco sulla sigla apre un fumetto col ruolo intero (e l'etichetta jolly/U21), sopra la sigla; si chiude
   con un altro tocco ovunque, con lo scorrimento o da solo dopo 3 s. Il fumetto vive in un portale sul body: il testo della riga
   (sigla + etichetta) resta quello di prima per chi lo legge. Rosso = la sigla torna un semplice testo, senza tocco. */
function SiglaRuolo239({testo,children,...resto}){
  const [ap,setAp]=React.useState(null);const ref=React.useRef(null);
  const no=typeof window!=='undefined'&&!!window.__CPM_NO_G239;
  React.useEffect(()=>{if(!ap)return;const chiudi=e=>{if(ref.current&&ref.current.contains(e.target))return;setAp(null);};const via=()=>setAp(null);
    const t=setTimeout(via,3000);document.addEventListener('pointerdown',chiudi,true);window.addEventListener('scroll',via,true);
    return()=>{clearTimeout(t);document.removeEventListener('pointerdown',chiudi,true);window.removeEventListener('scroll',via,true);};},[ap]);
  if(no)return <span {...resto}>{children}</span>;
  const tocca=e=>{try{e.stopPropagation();}catch(_e){}if(ap){setAp(null);return;}const r=ref.current?ref.current.getBoundingClientRect():null;if(r)setAp({x:r.left+r.width/2,y:r.top});};
  const W=(typeof window!=='undefined'&&window.innerWidth)||360;
  return <span ref={ref} role="button" tabIndex={0} aria-expanded={!!ap} onClick={tocca} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();tocca(e);}}} {...resto} style={{...(resto.style||{}),cursor:"pointer"}}>{children}{ap&&typeof document!=='undefined'&&ReactDOM.createPortal(
    <span data-cpm="fumetto239" role="tooltip" style={{position:"fixed",left:clamp(ap.x,96,W-96),top:ap.y-6,transform:"translate(-50%,-100%)",zIndex:1200,maxWidth:180,padding:"6px 10px",borderRadius:RAD.sm,background:TINTE.tasto,color:TINTE.testo,border:"1px solid "+TINTE.bordo,fontSize:FS.caption,fontWeight:FW.bold,textAlign:"center",whiteSpace:"normal",pointerEvents:"none"}}>{testo}</span>,document.body)}</span>;
}
/* il modulo del club: `vero`=true ignora l'interruttore rosso (serve al guardiano per sapere cosa avrebbe dovuto vedere) */
function moduloClub(club,vero){if(!vero&&_no112())return "4-3-3";
  const k=String((club&&(club.id||club.n||club.name))||"x");let h=hashStr("modulo112|"+k);
  h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;h=(h^(h>>>16))>>>0;
  return ["4-3-3","4-4-2","3-5-2","4-2-3-1","5-3-2"][h%5];}
/* LE SAGOME DEL CAMPO 2D per modulo, una sola funzione per tutti i consumatori: 11 posti {x,y} (slot 0..10, x come la vede la
   squadra di casa del campo — l'eroe e' sempre «home» nel campo) per quattro contesti: `mpH`/`mpA` = nascita dei ventidue
   (matchPlayers, prima dello scarto di prestigio degli ospiti), `motH`/`motA` = posti del motore del possesso, `hlA` = posti degli
   ospiti negli highlight (FORMATION_AWAY). Il 4-3-3 (e il rosso) restituisce ESATTAMENTE le tabelle storiche: nessuna regressione
   per i club 4-3-3. Gli altri moduli: x per «tipo» di linea, y dalla tabella. Lo slot 10 di casa e' l'eroe (60,50 come sempre). */
function sagoma112(f,ctx){const mod=_no112()?"4-3-3":(moduloValido112(f)||"4-3-3");
  const _C=sagoma112._c||(sagoma112._c={});const _k=mod+"|"+ctx;if(_C[_k])return _C[_k];/* memo: tabelle condivise, nessuno le modifica */
  return (_C[_k]=_sagoma112(mod,ctx));}
function _sagoma112(mod,ctx){
  const P=a=>a.map(q=>({x:q[0],y:q[1]}));
  if(mod==="4-3-3"){
    if(ctx==="mpH")return P([[8,50],[18,12],[18,38],[18,62],[18,88],[38,25],[38,50],[38,75],[55,22],[55,78],[60,50]]);
    if(ctx==="mpA")return P([[95,50],[82,12],[82,38],[82,62],[82,88],[62,25],[62,50],[62,75],[48,20],[48,50],[48,80]]);
    if(ctx==="motH")return P([[5,50],[18,14],[18,38],[18,62],[18,86],[38,25],[38,50],[38,75],[56,22],[56,78],[60,50]]);
    if(ctx==="motA")return P([[95,50],[82,14],[82,38],[82,62],[82,86],[62,25],[62,50],[62,75],[44,20],[40,50],[44,80]]);
    return P([[95,50],[78,15],[78,35],[78,65],[78,85],[62,25],[62,50],[62,75],[45,20],[40,50],[45,80]]);}
  const X={mpH:{GK:8,D:18,DM:30,M:38,AM:48,A:55,P:55,CF:60},mpA:{GK:95,D:82,DM:70,M:62,AM:56,A:48,P:48,CF:46},
    motH:{GK:5,D:18,DM:30,M:38,AM:48,A:56,P:56,CF:60},motA:{GK:95,D:82,DM:70,M:62,AM:56,A:44,P:42,CF:40},
    hlA:{GK:95,D:78,DM:70,M:62,AM:54,A:45,P:44,CF:40}}[ctx]||{GK:95,D:78,DM:70,M:62,AM:54,A:45,P:44,CF:40};
  const t=moduliTab112()[mod];const out=[{x:X.GK,y:50}];
  t.forEach((q,i)=>{if(i===9&&(ctx==="mpH"||ctx==="motH")){out.push({x:60,y:50});return;}out.push({x:X[q.k],y:q.y});});
  return out;}
/* il reparto del motore (DF/MF/AT) per slot: dal tipo di linea del modulo */
function repartoSlot112(f,i){if(i===0)return "GK";const mod=_no112()?"4-3-3":(moduloValido112(f)||"4-3-3");
  if(mod==="4-3-3")return (i>=1&&i<=4)?"DF":(i>=5&&i<=7)?"MF":"AT";
  const k=(moduliTab112()[mod][i-1]||{}).k;return k==="D"?"DF":(k==="DM"||k==="M"||k==="AM")?"MF":"AT";}
/* un modulo e' valido se e' uno dei cinque che il campo sa disegnare (l'AI puo' rispondere altro) */
function moduloValido112(f){return MODULI_112_ELENCO.indexOf(String(f||""))>=0?String(f):null;}
/* le linee di un modulo dalla tabella (es. "4-2-3-1"): e' il conto che il guardiano confronta */
function lineeModulo112(f){const t=moduliTab112()[f]||moduliTab112()["4-3-3"];const c={};t.forEach(q=>{c[q.ln]=(c[q.ln]||0)+1;});return Object.keys(c).sort((a,b)=>a-b).map(x=>c[x]).join("-");}
/* rimette ruoli e linee di un modulo sui primi 11 di una rosa gia' fatta, nomi intatti: serve quando il modulo mostrato
   (tattica AI) non e' quello del club. Lo slot 10 dell'eroe resta com'e'. */
function rosaConModulo112(roster,f){const t=moduliTab112()[moduloValido112(f)||"4-3-3"];if(!Array.isArray(roster))return roster;
  return roster.map((r,i)=>{if(!r||i===0||i>10)return r;const q=t[i-1];if(i===10&&r.ln==null)return r;return {...r,role:q.ro,ln:q.ln};});}
/* [giro 886 · PO-913 — Antonio 07/12 09:13 «in ogni rosa ci devono essere almeno 2/3 stranieri, max 5!». Rosso __CPM_NO_G886]
   MISURATO (stranieri-886, CPM_MISURA=1): 288 rose di club su 288 con 0 stranieri — tutti i 23 nomi venivano dal vivaio della bandiera
   del club. ORA ogni rosa di club ha da 2 a 5 stranieri (numero fisso per club, dal suo hash: 2/3/4/5 alla pari), su slot fissi del club;
   chi occupa lo slot cambia col mercato come tutti (generazione `_gen`), e ogni nuovo arrivato e' di nuovo straniero, con una nazione
   sua (pesata: Brasile/Argentina piu' spesso). Le Nazionali (id «-nt») restano senza stranieri. Il campo `naz` (bandiera) c'e' SOLO
   sugli stranieri. Nessun campo nel salvataggio, nessun salto di SAVE: la rosa e' derivata. CHI C'E' GIA' NON CAMBIA dove si vede di
   piu': mai lo slot 10 (eroe/rivale) ne' i 3 slot dei compagni dello spogliatoio (stessa permutazione di generateTeammates), e il nome
   locale dello slot resta fra gli usati, cosi' nessun altro slot scala a un nome diverso. Funzioni e non costanti: l'audit di
   copyright chiama generateTeamRoster al caricamento. */
function _no886(){try{return typeof window!=='undefined'&&!!window.__CPM_NO_G886;}catch(_e){return false;}}
function _mix886(h){h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;return (h^(h>>>16))>>>0;}
function bandiere886(){return bandiere886._t||(bandiere886._t=[["🇧🇷",3],["🇦🇷",3],["🇫🇷",2],["🇪🇸",2],["🇵🇹",2],["🇸🇳",2],["🇭🇷",2],["🇳🇱",1],["🇧🇪",1],["🇩🇪",1],
  ["🏴󠁧󠁢󠁥󠁮󠁧󠁿",1],["🇮🇹",1],["🇹🇷",1],["🇩🇰",1],["🇲🇦",1],["🇯🇵",1],["🇰🇷",1]]);}
function slotStranieri886(club){if(_no886()||!club)return null;if(/-nt$/.test(String(club.id||"")))return null;
  const k=String(club.id||club.n||"x"),h=_mix886(hashStr("stranieri886|"+k)),n=2+(h%4);
  const spog=new Set(seededShuffle(Array.from({length:22},(_,j)=>j+1),hashStr(club.id||club.n||"u18")^0xDEADBEEF).slice(0,3));
  const cand=[];for(let i=0;i<23;i++)if(i!==10&&!spog.has(i))cand.push(i);
  return new Set(seededShuffle(cand,_mix886(h^0x5bd1e995)).slice(0,n));}
function straniero886(club,i,gen,usati){const loc=nomiNazione713(club&&club.nat)||NAME_BY_NAT["🇮🇹"];
  const B=bandiere886().filter(([f])=>f!==(club&&club.nat)&&nomiNazione713(f)&&nomiNazione713(f)!==loc);if(!B.length)return null;
  const k=String(club.id||club.n||"x"),h=_mix886(hashStr("straniero886|"+k+"|"+i+"|"+gen));let t=h%B.reduce((a,b)=>a+b[1],0),naz=B[0][0];
  for(const[f,w]of B){if(t<w){naz=f;break;}t-=w;}
  const P=nomiNazione713(naz),fn=P.first[_mix886(h^0x27d4eb2d)%P.first.length],o=_mix886(h^0x165667b1)%P.last.length;
  for(let q=0;q<P.last.length;q++){const ln=P.last[(o+q)%P.last.length],nm=fn+" "+ln;
    if(usati.has(nm)||(typeof _CR_FULLNAMES!=="undefined"&&_CR_FULLNAMES.has(nm.toLowerCase()))||(!_no368()&&_equivoco368(ln)))continue;return{fn,ln,naz};}
  return null;}
function generateTeamRoster(club,season){
  const nat=club?.nat||"🇮🇹";
  const names=nomiNazione713(nat)||NAME_BY_NAT["🇮🇹"];/* [giro 713] le avversarie del Mondiale a 32 hanno il loro vivaio */
  // 11 titolari + 12 panchina = 23 giocatori
  const roles=[
    "Portiere","Difensore","Difensore","Terzino","Terzino","Mediano","Centrocampista","Trequartista","Ala","Ala","Centravanti",
    "Portiere","Difensore","Difensore","Terzino","Mediano","Centrocampista","Mezzala","Ala","Centravanti","Attaccante","Jolly","Under-21"
  ];
  // [7.8.16 collaudo tester «la rosa cambia COMPLETAMENTE ogni stagione? è sbagliato, nel mercato ci sono movimenti
  //   ma non tutta la squadra»] prima il seed includeva la STAGIONE → ogni anno TUTTI i 23 nomi cambiavano (rosa
  //   nuova di zecca). Ora il seed è dal SOLO club → la rosa è STABILE nel tempo; il mercato muove POCHI elementi:
  //   ogni slot "cambia giocatore" ogni ~7 stagioni con una fase sfalsata (`_gen`), così ~3 movimenti a stagione
  //   (23/7) e un giocatore resta in media ~7 anni. Deterministico e save-safe (la rosa è derivata, non salvata).
  const base=hashStr(club?.id||club?.n||"x");
  const firstPool=seededShuffle([...names.first],base);
  const lastPool=seededShuffle([...names.last],base^0x9E3779B9);
  const ss=Math.max(1,season||1),_TEN=7;/* anni medi di permanenza in uno slot */
  const _usati49=new Set();
  if(_PART878.length&&!_no878()){for(const r of _PART878)if(r&&r.nome&&r.cl===(club&&club.id)&&ss>=r.s)_usati49.add(r.nome);}/* [giro 878] il ceduto non rientra da un altro slot (il pool dei nomi gira di 13 per generazione) *//* [7.999.49 parte A] lo slot i e lo slot i+13 di generazioni diverse pescavano lo STESSO indice del pool:
     nella rosa del Club comparivano due «Sergio Monti» con ruoli diversi. Un nome gia' usato scala al cognome successivo (deterministico). */
  /* [giro 112b] i ruoli dei titolari seguono il modulo del club (rosso __CPM_NO_G112: i ruoli 4-3-3 di sempre, senza linee) */
  const _mod112=_no112()?null:moduliTab112()[moduloClub(club)];
  const _st886=slotStranieri886(club);/* [giro 886 PO-913] gli slot degli stranieri (null per le nazionali e col rosso) */
  return roles.map((role0,i)=>{
    const _q112=(_mod112&&i>=1&&i<=10)?_mod112[i-1]:null;const role=_q112?_q112.ro:role0;
    const _ph=Math.abs(hashStr((club?.id||"x")+"_ph_"+i))%_TEN;// fase d'ingaggio dello slot (sfalsa i rinnovi)
    let _gen=Math.floor((ss+_ph)/_TEN);// "generazione" del titolare dello slot: cambia solo ogni ~7 stagioni
    {const _r878=_dep878(club,i,ss);if(_r878&&_gen===Math.floor((_r878.s+_ph)/_TEN))_gen+=1;}/* [giro 878] il senatore ceduto a gennaio: il suo slot passa in anticipo al titolare della generazione dopo */
    const _off=_gen*13;// offset nel pool → nome diverso SOLO quando cambia la generazione (mercato), altrimenti stabile
    let _fn=firstPool[(i+_off)%firstPool.length];let _ln=lastPool[(i+_off)%lastPool.length];
    if(typeof _CR_FULLNAMES!=="undefined"&&_CR_FULLNAMES.has((_fn+" "+_ln).toLowerCase()))_ln=lastPool[(i+_off+7)%lastPool.length];// [5.96.0 CR-1] mai un nome+cognome di calciatore reale in rosa
    if(!(typeof window!=='undefined'&&window.__CPM_NO_ROSA49)){for(let _k=1;_usati49.has(_fn+" "+_ln)&&_k<lastPool.length;_k++){_ln=lastPool[(i+_off+_k)%lastPool.length];if(typeof _CR_FULLNAMES!=="undefined"&&_CR_FULLNAMES.has((_fn+" "+_ln).toLowerCase()))continue;}}
    if(!_no368()){for(let _k=1;(_equivoco368(_ln)||_usati49.has(_fn+" "+_ln)||(typeof _CR_FULLNAMES!=="undefined"&&_CR_FULLNAMES.has((_fn+" "+_ln).toLowerCase())))&&_k<lastPool.length;_k++)_ln=lastPool[(i+_off+_k)%lastPool.length];}/* [giro 368 PO-417] un cognome che si legge come parola della cronaca («Testa», «Cross»: «Cross di Cross», «TESTA addosso») scala al cognome successivo del pool; tocca SOLO chi lo portava (rosso __CPM_NO_G368) */
    _usati49.add(_fn+" "+_ln);
    let _naz886=null;if(_st886&&_st886.has(i)){const _f=straniero886(club,i,_gen,_usati49);if(_f){_fn=_f.fn;_ln=_f.ln;_naz886=_f.naz;_usati49.add(_fn+" "+_ln);}}/* [giro 886] il nome locale resta fra gli usati: gli altri slot non scalano diversamente */
    if(_mod112&&i<=10)return{name:`${_fn} ${_ln}`,role,ln:i===0?0:_q112.ln,...(_naz886?{naz:_naz886}:{})};
    return{name:`${_fn} ${_ln}`,role,...(_naz886?{naz:_naz886}:{})};}).map((q,i,a)=>{if(_noMaglie()||!q)return q;const M=maglie600(club,ss,null,a);return M?{...q,num:M[i]}:q;});
}
/* [giro 871 · PO-1004 «Lo spogliatoio diviso», pezzo 1] I DUE SENATORI. Gli anni nel club non sono un numero inventato: vengono
   dalla stessa regola della rosa (generateTeamRoster). Lo slot i cambia titolare quando cambia la «generazione»
   floor((stagione+fase)/7): chi c'e' oggi e' arrivato nella prima stagione della sua generazione, quindi e' al suo
   ((stagione+fase) mod 7)+1-esimo anno. Senatori = i due titolari di movimento (slot 1-10) con piu' anni, almeno 3 a testa;
   a parita' decide il seme del club. Il tema dello scontro (rigori · fascia quando il capitano non gioca · punizioni) e' seminato
   su club+stagione e non e' mai qualcosa che il giocatore ha gia' (fascia se e' capitano, rigori/punizioni se li batte lui).
   Nulla nel salvataggio oltre ai dati della saga (p.sagas.spogliatoio.d). Rosso window.__CPM_NO_G871: la storia non esiste. */
function _no871(){try{return typeof window!=='undefined'&&!!window.__CPM_NO_G871;}catch(_e){return false;}}
/* il seme di stagione passa da un rimescolatore: hashStr (djb2) cambia solo i bit bassi fra «…|3» e «…|4», e h%100 restava
   nella stessa decina per tutte le stagioni di un club (misurato: FC Merseyside 38-63 dalla 2a alla 14a, la storia non partiva mai) */
function _mix871(x){x=(x>>>0);x^=x>>>16;x=Math.imul(x,0x7feb352d);x^=x>>>15;x=Math.imul(x,0x846ca68b);x^=x>>>16;return x>>>0;}
function seme871(club,season){const h=_mix871(hashStr(((club&&club.id)||"x")+"|spogliatoio871|"+(season||1)));return{on:h%100<34,week:5+(h>>>8)%9};}
function anniClub871(club,season,i){const ss=Math.max(1,season||1);const ph=Math.abs(hashStr((club?.id||"x")+"_ph_"+i))%7;
  {const r=_dep878(club,i,ss);if(r){const g=Math.floor((ss+ph)/7),g0=Math.floor((r.s+ph)/7);if(g<=g0+1)return ss-r.s+1;}}/* [giro 878] chi e' arrivato al posto del ceduto conta dalla stagione della cessione */
  return ((ss+ph)%7)+1;}
function senatori871(club,season){try{
  const ros=generateTeamRoster(club||{},season||1)||[];const out=[];
  for(let i=1;i<=10&&i<ros.length;i++){const r=ros[i];if(!r||!r.name)continue;out.push({nome:r.name,ruolo:r.role||"Titolare",anni:anniClub871(club,season,i),slot:i,t:Math.abs(hashStr((club?.id||"x")+"|sen871|"+r.name))});}
  out.sort((a,b)=>(b.anni-a.anni)||(a.t-b.t));
  if(out.length<2||out[1].anni<3)return null;
  return[out[0],out[1]];}catch(_e){return null;}}
function spogliatoio871(p){try{
  if(!p||!p.club)return null;const sn=p.season||1;const S=senatori871(p.club,sn);if(!S)return null;
  const ha=(id)=>(typeof haPremio227==="function")?!!haPremio227(p,id):false;
  const temi=[];if(!ha("rig"))temi.push("rigori");if(!p.isCaptain)temi.push("fascia");if(!ha("piaz"))temi.push("punizioni");
  if(!temi.length)return null;
  const h=_mix871(hashStr(((p.club&&p.club.id)||"x")+"|tema871|"+sn));
  return{cl:p.club.id/* [giro 878] il club dello scontro: a gennaio la cessione vale solo li' */,a:S[0].nome,ra:S[0].ruolo,ya:S[0].anni,b:S[1].nome,rb:S[1].ruolo,yb:S[1].anni,tema:temi[h%temi.length]};}catch(_e){return null;}}
/* chi esce sconfitto dallo scontro (per il pezzo 2: a gennaio puo' chiedere la cessione). Deriva SOLO da dati salvati (d + scelte):
   hai preso posizione E hai parlato davanti a tutti → vince chi hai sostenuto; altrimenti il mister decide per anzianita' (vince a). */
function perdente871(d,ch){try{if(!d||!ch||ch.length<3)return null;const side=ch[0]==="a"||ch[0]==="b"?ch[0]:null;
  const vince=(side&&ch[2]==="parlo")?side:"a";return vince==="a"?d.b:d.a;}catch(_e){return null;}}
/* [giro 878 · PO-1004 «Lo spogliatoio diviso», pezzo 2] A GENNAIO IL SENATORE SCONFITTO CHIEDE LA CESSIONE E LASCIA IL CLUB.
   Nella finestra invernale (W19-23, la stessa del mercato) della stagione dello scontro, se la storia e' chiusa e il giocatore e'
   ancora in quel club, il perdente (perdente871) chiede la cessione: un episodio solo, due modi di salutarlo, effetto sull'intesa.
   La cessione resta nei dati: p.sagas.senatore878.d = {L,slot,cl,s,dest} (campo pigro, nessun bump di SAVE_VERSION). Da li' la
   rosa (generateTeamRoster) toglie il ceduto dallo slot a partire da quella stagione: il posto passa in anticipo al titolare della
   generazione successiva, che conta i suoi anni dalla stagione della cessione e resta fino al cambio naturale dopo.
   La rosa resta una funzione pura dei dati: il registro _PART878 lo riempie CareerApp a ogni disegno dal salvataggio (partenze878).
   Rosso window.__CPM_NO_G878: niente episodio, niente cessione, rosa di prima. */
function _no878(){try{return typeof window!=='undefined'&&!!window.__CPM_NO_G878;}catch(_e){return false;}}
var _PART878=[];
function partenzeSet878(L){_PART878=Array.isArray(L)?L:[];}
function _dep878(club,i,ss){if(!_PART878.length||_no878())return null;const id=club&&club.id;if(!id)return null;
  for(const r of _PART878){if(r&&r.cl===id&&r.slot===i&&ss>=r.s)return r;}return null;}
function partenze878(p){try{const S=p&&p.sagas&&p.sagas.senatore878;if(!S||!S.done||!S.d||!S.d.cl||!(S.d.slot>=1))return[];
  return[{cl:S.d.cl,slot:S.d.slot,s:S.d.s||S.s||1,nome:S.d.L}];}catch(_e){return[];}}
function senatore878(p){try{
  if(_no878()||!p||!p.club||!p.club.id)return null;if((p.proStatus||"u18")!=="pro"||p.loan)return null;
  const wk=p.week||1,sn=p.season||1;if(wk<19||wk>23)return null;     /* la finestra di gennaio, la stessa del mercato */
  const S=(p.sagas||{}).spogliatoio;if(!S||!S.done||S.s!==sn||!S.d)return null;
  if(S.d.cl&&S.d.cl!==p.club.id)return null;                          /* hai cambiato club: lo scontro e' rimasto di la' */
  const ch=S.ch||[],L=perdente871(S.d,ch);if(!L)return null;
  const ros=generateTeamRoster(p.club,sn)||[];let slot=-1;for(let i=1;i<=10&&i<ros.length;i++)if(ros[i]&&ros[i].name===L){slot=i;break;}
  if(slot<1)return null;
  const isA=L===S.d.a,W=isA?S.d.b:S.d.a;const side=ch[0]==="a"?S.d.a:ch[0]==="b"?S.d.b:null;
  const pr=p.club.p||70,h=_mix871(hashStr(p.club.id+"|"+L+"|dest878|"+sn));
  const pool=(typeof CLUBS!=="undefined"?CLUBS:[]).filter(c=>c&&c.id&&c.id!==p.club.id&&!c.isU18);
  const vic=pool.filter(c=>Math.abs((c.p||70)-pr)<=12);const P=vic.length?vic:pool;const dest=P.length?P[h%P.length]:null;
  return{L,W,ruolo:isA?S.d.ra:S.d.rb,anni:isA?S.d.ya:S.d.yb,slot,cl:p.club.id,s:sn,dest:dest?dest.n:"un club estero",
    tema:S.d.tema,mio:side?(side===L?"perdente":"vincente"):"medio"};}catch(_e){return null;}}
/* effetto sull'intesa: la partenza chiude la spaccatura (+3 se stavi col vincitore, +2 se hai mediato), ma se stavi con lui
   perdi il tuo alleato (-3 intesa, -2 morale); poi il modo di salutarlo (davanti a tutti +2 intesa +1 morale · in silenzio -1
   intesa +1 fiducia). Somme dichiarate e misurate dal guardiano cessione-878. */
function effetto878(q,d,k){const b=d.mio==="vincente"?3:d.mio==="medio"?2:-3;const sal=k==="saluto";
  return{teamChemistry:clamp((q.teamChemistry||60)+b+(sal?2:-1),0,100),morale:clamp((q.morale||70)+(d.mio==="perdente"?-2:0)+(sal?1:0),0,100),
    coachTrust:clamp((q.coachTrust||60)+(sal?0:1),0,100)};}
/* [giro 889 · PO-1097] IL NUOVO ARRIVATO AL POSTO DEL SENATORE CEDUTO. Prima della 889 il titolare che prendeva lo slot del ceduto
   (la generazione dopo, giro 878) compariva in rosa senza una riga. Ora alla cessione il gioco lo presenta: una pagina di diario e un
   avviso con nome, ruolo e club di provenienza. Tutto DERIVATO e deterministico: il nome e il ruolo sono quelli che la rosa avra' con la
   cessione registrata (stessa funzione generateTeamRoster, registro _PART878 messo e tolto qui dentro), il club da cui arriva e' seminato
   su club+ceduto+stagione fra i club di prestigio vicino (da -15 a +5 del tuo), mai il tuo ne' quello dove va il ceduto.
   Rosso window.__CPM_NO_G889: nessuna presentazione (la rosa cambia lo stesso, come col solo 878). */
function _no889(){try{return typeof window!=='undefined'&&!!window.__CPM_NO_G889;}catch(_e){return false;}}
function arrivo889(club,d){try{
  if(!club||!club.id||!d||!d.L||!(d.slot>=1))return null;
  const sv=_PART878;let ros;
  try{_PART878=[{cl:club.id,slot:d.slot,s:d.s||1,nome:d.L}].concat(sv.filter(r=>!(r&&r.cl===club.id&&r.slot===d.slot)));ros=generateTeamRoster(club,d.s||1)||[];}
  finally{_PART878=sv;}
  const r=ros[d.slot];if(!r||!r.name||r.name===d.L)return null;
  const pr=club.p||70,h=_mix871(hashStr(club.id+"|"+d.L+"|arrivo889|"+(d.s||1)));
  const pool=(typeof CLUBS!=="undefined"?CLUBS:[]).filter(c=>c&&c.id&&c.id!==club.id&&!c.isU18&&c.n!==d.dest);
  const vic=pool.filter(c=>{const q=c.p||70;return q>=pr-15&&q<=pr+5;});const P=vic.length?vic:pool;const da=P.length?P[h%P.length]:null;
  return{nome:r.name,ruolo:r.role||"Titolare",da:da?da.n:"un club estero"};}catch(_e){return null;}}
function testoArrivo889(a,d){const ru=String(a.ruolo||"").toLowerCase();
  return{avviso:`🆕 Nuovo arrivo: ${a.nome} (${ru}) arriva da ${a.da} e prende il posto di ${d.L}.`,
    titolo:`🆕 Il nuovo arrivato · ${a.nome}`,
    corpo:`Al posto di ${d.L} il club ha preso ${a.nome}, ${ru}, in arrivo da ${a.da}. Si presenta allo spogliatoio con una stretta di mano a tutti: da questa settimana è in rosa.`};}
if(typeof window!=='undefined'){try{window.__CPM_SENATORE878={dati:senatore878,partenze:partenze878,registra:partenzeSet878,effetto:effetto878,dep:_dep878};}catch(_e){}}
if(typeof window!=='undefined'){try{window.__CPM_ARRIVO889={arrivo:arrivo889,testo:testoArrivo889};}catch(_e){}}
if(typeof window!=='undefined'){try{window.__CPM_SPOGLIATOIO871={seme:seme871,senatori:senatori871,anni:anniClub871,dati:spogliatoio871,perdente:perdente871};}catch(_e){}}
/* [giro 639 PO-823 · Antonio 05/12 «i numeri dei giocatori delle squadre devono essere personalizzati, non devono andare sempre
   dall'1 all'11»] MISURATO: formazioni (src/13 withNums), campo 2D (src/15, progressivo per squadra), pagelle (_uomo918: i+1),
   maglie 3D (src/12, _hN/_aN progressivi) e scheda Club (1..23 in fila) numeravano TUTTI i titolari 1-11 per posizione, uguali
   per ogni club e ogni stagione. ORA ogni giocatore della rosa generata ha UN numero suo (campo `num`), realistico per ruolo
   (portiere titolare quasi sempre 1, riserve 12/22/31/99; centrali 4-5-6-13-23-44; terzini 2-3-21-22; mediani 4-6-8-16;
   trequartisti 10-8-7-20; ali 7-11-17-77; punte 9-11-19-99; jolly e under-21 sopra il 24), da 1 a 99, senza doppioni nella rosa.
   Deterministico dal SEME DEL GIOCATORE (club + nome): il numero si prende quando si arriva e resta lo stesso finche' il
   giocatore resta (misurato 100% dei passaggi di stagione); chi arriva sceglie fra i numeri rimasti liberi, quindi un nuovo
   arrivato non toglie mai il numero a un veterano. `riservato` = il numero dell'eroe nella sua squadra: e'
   preso per primo, e il compagno che lo aveva passa alla sua scelta successiva. Nessun campo nel salvataggio.
   Rosso window.__CPM_NO_G639: nessun `num` nella rosa, si torna alla numerazione per posizione di sempre. */
function _noMaglie(){try{return typeof window!=='undefined'&&!!window.__CPM_NO_G639;}catch(_e){return false;}}
function _poolMaglie600(role,tit){/* [numero, peso] — dentro una funzione: l'audit di copyright chiama generateTeamRoster al caricamento */
  const r=String(role||"").toLowerCase();
  if(/portiere/.test(r))return tit?[[1,88],[12,3],[22,2],[31,2],[99,2],[16,1],[13,1],[33,1]]:[[12,30],[22,18],[1,10],[31,10],[99,6],[33,5],[13,5],[16,4],[30,4],[25,3],[23,3]];
  if(/terzino/.test(r))return tit?[[2,30],[3,30],[22,6],[21,5],[12,4],[17,4],[19,3],[25,4],[29,3],[13,3],[15,2],[27,2],[77,1]]:[[22,10],[21,8],[25,8],[27,6],[29,6],[26,5],[13,5],[17,4],[32,4],[34,3],[12,3],[2,3],[3,3]];
  if(/difensore|centrale|libero|stopper/.test(r))return tit?[[4,22],[5,24],[6,16],[3,6],[2,5],[13,6],[15,5],[14,3],[23,5],[24,3],[33,3],[44,3],[28,2]]:[[13,9],[15,9],[14,6],[23,7],[24,6],[25,5],[26,5],[28,5],[32,4],[33,5],[44,4],[34,3],[35,3],[5,3],[4,3],[6,3]];
  if(/mediano/.test(r))return tit?[[4,22],[6,20],[8,14],[5,8],[16,8],[18,5],[14,6],[21,4],[23,4],[25,3],[28,2]]:[[16,10],[18,8],[14,8],[21,6],[23,6],[25,6],[28,5],[6,4],[4,4],[8,4],[34,3],[36,3]];
  if(/mezzala|centrocampista|interno|regista/.test(r))return tit?[[8,30],[6,10],[4,8],[14,8],[16,7],[18,7],[20,6],[10,4],[21,6],[23,4],[5,3],[25,3]]:[[14,9],[16,9],[18,8],[20,8],[21,7],[8,4],[23,6],[24,5],[27,5],[30,4],[32,3],[38,3]];
  if(/esterno|fascia/.test(r))return tit?[[7,20],[11,18],[17,10],[19,8],[21,8],[3,4],[2,4],[77,4],[27,4],[16,4],[22,3]]:[[17,8],[19,8],[21,7],[27,7],[77,5],[22,5],[29,5],[11,4],[7,4],[31,4],[37,3]];
  if(/trequartista/.test(r))return tit?[[10,52],[8,10],[7,8],[20,8],[21,6],[14,4],[30,3],[22,3]]:[[20,10],[21,9],[10,6],[14,6],[30,6],[22,5],[8,4],[7,4],[80,3]];
  if(/^ala\b|^ala$/.test(r))return tit?[[7,34],[11,30],[17,8],[19,6],[10,4],[20,4],[77,6],[27,3],[21,3]]:[[17,10],[19,9],[77,8],[27,8],[20,7],[11,5],[7,5],[37,4],[47,3],[29,4]];
  if(/centravanti|attaccante|punta/.test(r))return tit?[[9,58],[11,8],[19,6],[18,5],[10,5],[99,4],[29,4],[32,3],[90,2],[20,3]]:[[19,9],[18,8],[29,8],[11,6],[9,5],[32,5],[99,6],[90,4],[39,4],[20,4],[23,4]];
  if(/under-?21/.test(r))return[[30,6],[31,5],[34,6],[36,6],[38,6],[41,5],[42,5],[45,5],[47,4],[48,4],[50,3],[55,3],[62,2],[70,2]];
  return[[24,7],[25,6],[26,6],[27,6],[28,6],[30,5],[33,5],[35,5],[37,4],[40,4],[42,4],[44,4],[88,3],[98,2]];/* jolly e altri */}
/* STILE «MODERNI» (Antonio 05/12 14:11, questionario: «Moderni» — «numeri sparsi anche fra i titolari, l'1 al portiere resta
   frequente»): per un titolare di movimento il sorteggio pesca dall'unione dei numeri da titolare e da riserva del suo ruolo, coi
   pesi schiacciati (radice), cosi' i classici restano i piu' probabili ma un 23 o un 44 in difesa titolare e' normale. Il portiere
   titolare tiene la sua tabella (l'1 e' la regola) con l'1 a peso 60. */
function _moderni600(role,tit){
  if(!tit)return _poolMaglie600(role,false);
  if(/portiere/i.test(String(role||"")))return[[1,60],[12,6],[22,6],[31,6],[99,6],[16,4],[13,4],[33,4],[25,2],[30,2]];
  const m=new Map();for(const[n,w]of _poolMaglie600(role,true))m.set(n,(m.get(n)||0)+Math.sqrt(w));
  for(const[n,w]of _poolMaglie600(role,false))m.set(n,(m.get(n)||0)+0.8*Math.sqrt(w));
  return[...m.entries()];}
function _prefMaglie600(cid,q,tit){/* ordine di preferenza FISSO della persona: sorteggio pesato senza reimmissione (chiave -ln(u)/peso,
   u dal seme club+nome e dal numero). Non dipende da cosa hanno preso gli altri. */
  const seed=Math.abs(hashStr(cid+"_num600_"+((q&&q.name)||"x")))||7;
  return _moderni600(q&&q.role,tit).map(([c,w])=>{const h=(Math.imul((seed^Math.imul(c,0x9E3779B1))>>>0,2654435761)>>>0)%1000003;return[c,-Math.log((h+1)/1000004)/w];}).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);}
function _primoLibero600(pref,used,tit){for(const c of pref)if(!used.has(c))return c;const st=tit?2:24;for(let d=0;d<99;d++){const c=((st-1+d)%99)+1;if(!used.has(c))return c;}return 0;}
function _maglieBase600(club,ss,roster){
  /* IL NUMERO SI PRENDE QUANDO SI ARRIVA E NON SI CAMBIA PIU'. Stagione per stagione: chi era gia' nella rosa (stesso slot, stesso
     nome) tiene il numero della stagione prima; chi arriva sceglie fra quelli rimasti liberi. Misurato prima di questa regola: lo
     stesso giocatore cambiava numero nell'11% dei passaggi di stagione (quando partiva un compagno, prendeva il numero liberato). */
  const cid=String((club&&(club.id||club.n))||"x"),C=_maglieBase600._c||(_maglieBase600._c=new Map()),k=cid+"|"+ss;
  if(C.has(k))return C.get(k);
  const R=roster||generateTeamRoster(club,ss);if(C.has(k))return C.get(k);/* generateTeamRoster ha gia' chiamato noi */
  const prev=ss>1?_maglieBase600(club,ss-1,null):null,used=new Set(),out=new Array(R.length).fill(0),nuovi=[];
  R.forEach((q,i)=>{const p=prev&&prev.R[i];if(p&&q&&p.name===q.name&&prev.n[i]&&!used.has(prev.n[i])){out[i]=prev.n[i];used.add(out[i]);}else nuovi.push(i);});
  nuovi.sort((a,b)=>((b<=10?1:0)-(a<=10?1:0))||(a-b));/* fra i nuovi scelgono prima i titolari */
  for(const i of nuovi){const n=_primoLibero600(_prefMaglie600(cid,R[i],i<=10),used,i<=10);out[i]=n;used.add(n);}
  const v={R:R.map(q=>({name:q&&q.name})),n:out};if(C.size>3000)C.clear();C.set(k,v);return v;}
function maglie600(club,season,riservato,roster){
  /* numeri di maglia della rosa di `club` alla stagione `season` (uno per slot di generateTeamRoster). `riservato` (l'eroe): il
     compagno che lo porta passa alla sua prima scelta libera; gli altri non cambiano. */
  if(_noMaglie())return null;
  const ss=Math.max(1,season||1),cid=String((club&&(club.id||club.n))||"x"),rs=(riservato>=1&&riservato<=99)?(riservato|0):0;
  const B=_maglieBase600(club,ss,roster);if(!rs)return B.n;
  const j=B.n.indexOf(rs);if(j<0)return B.n;
  const out=B.n.slice(),used=new Set(out);used.add(rs);out[j]=_primoLibero600(_prefMaglie600(cid,B.R[j].name?{name:B.R[j].name,role:(roster&&roster[j]&&roster[j].role)||((generateTeamRoster(club,ss)[j]||{}).role)}:null,j<=10),used,j<=10);
  return out;}
/* [giro 639 PO-823 — Antonio 05/12 14:32, questionario: «Uno libero dal ruolo»] il numero con cui parte un giocatore NUOVO (campo
   jerseyNum assente: la migrazione di CareerApp lo riempie una volta sola): la sua preferenza da titolare per il ruolo (seme nome+
   nazione), il primo libero fra i compagni del club. Chi ha gia' un numero (scelto o di una carriera vecchia) lo tiene. */
function numeroIniziale639(p){try{if(_noMaglie()||!p)return 0;
  const M=(p.club&&maglie600(p.club,p.season||1,0))||[],used=new Set(M);
  return _primoLibero600(_prefMaglie600("eroe|"+(p.nation||""),{name:p.name||"",role:p.position||"Attaccante"},true),used,true);}catch(_e){return 0;}}
/* la rosa di una partita (titolari, eventualmente con l'eroe nello slot 10) coi numeri della squadra dell'eroe: il suo numero
   riservato, i compagni coi numeri che restano. Le rose senza eroe tengono i numeri di generateTeamRoster. */
function rosaConEroe600(r,club,season,heroNum,heroName){
  if(!Array.isArray(r)||_noMaglie())return r;const M=maglie600(club,season,heroNum);if(!M)return r;
  return r.map((q,i)=>{if(!q)return q;if(heroName&&q.name===heroName)return{...q,num:heroNum||10};const _j=(q.o914!=null&&M[q.o914]!=null)?q.o914:i;/* [giro 914] la riserva entrata per un infortunato porta il SUO numero */return{...q,num:M[_j]!=null?M[_j]:q.num};});}
/* [giro 368 PO-417 «Nomi senza equivoci»] MISURATO (misura-368.mjs, 13.770 incontri di lega in 3 stagioni, rose generate):
   9.100 (66%) avevano almeno un cognome uguale fra i due undici in campo, 13.425 (97%) fra le due rose intere; nei testi della
   cronaca (BG_MATCH, SITUATIONS) due cognomi del pool sono parole del racconto: «testa» 28 volte, «cross» 27 (+ «mediano»,
   «franco», «quaranta» nelle frasi del narratore). Due regole alla sorgente, deterministiche, rosso __CPM_NO_G368:
   · _equivoco368: generateTeamRoster non assegna mai un cognome che e' una parola della cronaca (scala al successivo);
   · contro368: in partita la rosa AVVERSARIA cede — chi ha il cognome di uno della tua squadra (eroe compreso) prende il
     primo cognome libero del pool della sua nazione (seme del club), nome di battesimo intatto. La tua squadra non cambia mai. */
function _no368(){return typeof window!=="undefined"&&!!window.__CPM_NO_G368;}
const _PAROLE368=new Set(["testa","cross","palla","pallone","porta","rete","tiro","gol","palo","traversa","angolo","fallo","area","campo","punta","ala","mediano","terzino","mezzala","regista","libero","portiere","rigore","corner","tacco","petto","piede","spalla","mischia","rimessa","barriera","franco","quaranta"]);
function _equivoco368(ln){const w=String(ln||"").trim().toLowerCase();return !!w&&_PAROLE368.has(w);}
const _VICINI368={"🇧🇪":["🇳🇱","🇫🇷"],"🇳🇱":["🇧🇪","🇩🇪"],"🇧🇷":["🇵🇹"],"🇦🇷":["🇪🇸"],"🇵🇹":["🇧🇷"],"🇪🇸":["🇦🇷"],"🇫🇷":["🇧🇪"],"🇹🇷":["🇩🇪"]};
function contro368(opp,own,club,season){
  if(!Array.isArray(opp)||_no368())return opp;
  const cog=n=>String(((typeof _surnBG==="function")?_surnBG(n||""):"")||String(n||"").trim().split(/\s+/).pop()||"").toLowerCase();
  const vietati=new Set((own||[]).map(x=>cog(x&&x.name)).filter(Boolean));
  if(!opp.some(x=>x&&x.name&&vietati.has(cog(x.name))))return opp;
  const _n368=(club&&club.nat&&NAME_BY_NAT[club.nat])?club.nat:"🇮🇹",_sd368=hashStr(String((club&&(club.id||club.n))||"x")+"|368|"+(season||1));
  /* pool della nazione, poi (se si esaurisce: il belga ha 30 cognomi, una rosa ne vieta 23) quelli delle nazioni vicine, poi tutti */
  const pool=[];[_n368,...(_VICINI368[_n368]||[]),...Object.keys(NAME_BY_NAT)].forEach((nt,j)=>{if(pool._v&&pool._v.has(nt))return;(pool._v=pool._v||new Set()).add(nt);seededShuffle([...NAME_BY_NAT[nt].last],_sd368^(j*0x9E3779B9)).forEach(x=>pool.push(x));});
  const usati=new Set(opp.map(x=>cog(x&&x.name)));let k=0;
  return opp.map(x=>{if(!x||!x.name)return x;const c=cog(x.name);if(!vietati.has(c))return x;
    const full=String(x.name).trim();const fn=full.slice(0,Math.max(0,full.length-c.length)).trim();
    for(;k<pool.length;k++){const ln=pool[k],l=ln.toLowerCase();if(vietati.has(l)||usati.has(l)||_equivoco368(ln))continue;
      if(typeof _CR_FULLNAMES!=="undefined"&&_CR_FULLNAMES.has((fn+" "+ln).toLowerCase()))continue;
      usati.add(l);k++;return {...x,name:(fn?fn+" ":"")+ln};}
    return x;});
}
function seededShuffle(arr,seed){
  const a=[...arr];let s=(seed*1664525+1013904223)>>>0;
  for(let i=a.length-1;i>0;i--){s=(s*1664525+1013904223)>>>0;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
// calendar-driven match scheduling — 34 matchdays (18 clubs), 4 rest weeks spread evenly
const _CAL_BREAKS=new Set([7,16,24,30]); // after these 0-based indices → 1 extra rest week
/* [giro 728 · PO-964, decisione PO 07/12 22:55 «Spostarli fuori dalle soste»] I turni di Coppa Nazionale stavano nelle soste
   (9·19·28·35), le stesse settimane delle qualificazioni della Nazionale del giro 723: qualificazione e coppa nella stessa settimana.
   Ora la Coppa gioca nella settimana di campionato accanto alla sosta senza gare europee (8·18·27·36: turno infrasettimanale, come le
   gare europee del girone): MAI in una sosta, mai nella settimana di un'altra gara di coppa/Europa/Nazionale. In una lega a 18 squadre
   non esistono settimane senza campionato fuori dalle soste (34 giornate + 4 soste = 38). settCoppa728 e' l'UNICO posto che sceglie la
   settimana di un turno (creazione, turno dopo, trasferimento, bonifiche); i salvataggi con turni gia' fissati in una sosta si spostano
   al caricamento (spostaCoppa728, src/18). Sta qui, in cima al file, perche' la leggono anche src/15 e le sonde da fuori. Testimone window.__CPM_COPPA728. Rosso __CPM_NO_G728 = soste come prima. */
function _g728(){return !(typeof window!=='undefined'&&window.__CPM_NO_G728);}
function coppaW728(){return _g728()?[0,8,18,27,36]:[0,9,19,28,35];}
function settCoppa728(cal,round,minW){/* prima settimana utile (>= minW, <= 37) per il turno `round`; undefined col rosso */
  if(!_g728())return undefined;
  const base=coppaW728()[Math.min(Math.max(round||1,1),4)];
  const occ=new Set((cal||[]).filter(m=>m&&!m.played&&m.type).map(m=>m.week));
  const ok=w=>w>=minW&&w<=37&&[9,19,28,35].indexOf(w)<0/* le soste del calendario (_CAL_BREAKS) = SOSTE723 di src/18 */&&!occ.has(w);
  for(let w=Math.max(base,minW);w<=37;w++)if(ok(w))return w;
  for(let w=minW;w<=37;w++)if(ok(w))return w;
  return null;}
function generateSeasonCalendar(playerClub,leagueClubs,seed){
  if(!playerClub||!leagueClubs?.length)return[];
  const opps=leagueClubs.filter(c=>c.id!==playerClub.id&&c.n!==playerClub.n);
  if(!opps.length)return[];
  const s=seed||1;
  // [6.52.0 collaudo PO «due partite ravvicinate con la stessa squadra! il calendario deve essere realistico e
  //   ragionato»] ANDATA/RITORNO SPECULARE (mirrored double round-robin), come i campionati veri: un UNICO ordine
  //   di avversari; il girone di RITORNO ripete lo stesso ordine con le SEDI invertite → ogni squadra si affronta
  //   a distanza ESATTA di N giornate (mai più due gare ravvicinate col medesimo avversario). Prima due shuffle
  //   INDIPENDENTI (home/away) lasciavano cadere andata e ritorno a poche giornate (es. FC Balear a W16 e W18).
  //   Sedi in stretta alternanza per leg → zero soste-sede innaturali + bilanciamento casa/trasferta esatto.
  const ord=seededShuffle([...opps],s);
  const N=ord.length;
  const startHome=(Math.abs(hashStr('venue'+s))%2)===0;// varietà seedata del pattern di partenza
  const all=[];
  for(let i=0;i<N;i++){const home=((i%2)===0)?startHome:!startHome;all.push({opp:ord[i],isHome:home});}     // ANDATA (giornate 1..N)
  for(let i=0;i<N;i++){const home=((i%2)===0)?startHome:!startHome;all.push({opp:ord[i],isHome:!home});}    // RITORNO (giornate N+1..2N, sedi invertite)
  const cal=[];let week=1;
  for(let i=0;i<all.length&&week<=38;i++){
    cal.push({matchday:i+1,week,opponentId:all[i].opp.id,opponentName:all[i].opp.n||all[i].opp.name,isHome:all[i].isHome,played:false,result:null});
    week+=1+(_CAL_BREAKS.has(i)?1:0);
  }
  return cal;
}
// ===== Sprint 49/134: Season Awards Generator =====
/* [7.8.28 QA] gol/assist di SOLA LEGA dalla matchHistory stagionale (entry cup/euro flaggate): player.goals somma
   TUTTE le competizioni → gonfiava classifica marcatori di lega, capocannoniere, MVP e record di lega con gol di
   coppa (doppio conteggio vs le classifiche per competizione 7.8.18). Fallback: history vuota ⇒ player.goals. */
/* [7.120.0 audit economia] fallback a player.goals SOLO se matchHistory è del tutto vuota (save vecchio senza
   storico); se ci sono gare ma NESSUNA di lega (es. 1ª gara post-trasferimento è una coppa → matchHistory=[{cup}])
   ritorna 0, altrimenti gonfiava i gol di lega col gol di coppa. */
/* [7.272.0 collaudo PO «non sono 50 partite da professionista, le partite in primavera non devono
   rientrare nel conteggio»] Le presenze GIOVANILI finivano nei totali di carriera e da li' nei testi che
   parlano esplicitamente di professionismo (il traguardo delle 50 partite, la biografia del ritiro). Qui
   si scorporano: le stagioni in Primavera si riconoscono dal nome del club salvato nello storico (i club
   giovanili sono «<club> Primavera», vedi U18_CLUBS) e, se sei ancora in Primavera, anche la stagione in
   corso e' giovanile. Derivato, nessun campo nuovo, nessun bump SAVE. */
const _isYouthClubName=(n)=>/\bPrimavera\b|\bU18\b/i.test(String(n||""));
const proCareerOf=(p)=>{try{
  const h=(p&&p.history)||[];
  let ym=0,yg=0,ya=0,ys=0;
  h.forEach(x=>{if(x&&_isYouthClubName(x.club)){ym+=x.matches||0;yg+=x.goals||0;ya+=x.assists||0;ys++;}});
  const u18=(p&&(p.proStatus||"u18")==="u18");
  if(u18){ym+=(p.matches||0);yg+=(p.goals||0);ya+=(p.assists||0);}
  return{matches:Math.max(0,((p&&p.totalMatches)||0)-ym),goals:Math.max(0,((p&&p.totalGoals)||0)-yg),
    assists:Math.max(0,((p&&p.totalAssists)||0)-ya),seasons:Math.max(0,Math.max(0,((p&&p.season)||1)-1)-ys)};
}catch(_e){return{matches:(p&&p.totalMatches)||0,goals:(p&&p.totalGoals)||0,assists:(p&&p.totalAssists)||0,seasons:Math.max(0,((p&&p.season)||1)-1)};}};
/* [7.293.0 #118] Il bilancio della stagione GIA' GIOCATA con un'altra maglia (`seasonCarry`, scritto da
   `acceptTransfer`): lo storico partite riparte da zero col club nuovo, questi due sono i CHOKEPOINT che
   definiscono «gol/assist di campionato in questa stagione» — sommando qui il travaso, capocannonieri, MVP,
   premi, record watch, duello e aspettative vedono la stagione INTERA con una sola riga a testa. */
const _scOf=(p)=>{const c=p&&p.seasonCarry;if(!(c&&c.season===(p.season||1)))return null;
  if(c.lgName&&p.club&&p.club.lg&&c.lgName!==p.club.lg)return{...c,lg:0,la:0};/* [7.336.0] difesa in profondità: se la lega del carry non è quella del club corrente, il travaso di lega non conta (gli spells restano per il display) */
  return c;};
/* [7.336.0 collaudo PO «vengono conteggiati anche i gol con la primavera... la cosa più assurda e grave è il
   pallone d'oro!!!!!!»] IL TRAVASO CONOSCE LA LEGA. Il bilancio-stagione che segue il giocatore nel cambio di
   maglia (7.293) sommava i gol di LEGA della maglia precedente QUALUNQUE fosse la lega — compresa la PRIMAVERA
   del primo contratto pro firmato a metà stagione: il capocannoniere/MVP/record della lega pro si trovavano in
   pancia i gol del campionato giovanile (screenshot PO: 30 «gol di lega» alla S.1, in gran parte U18 → tutti i
   premi del gala). Come nei campionati veri: gennaio nella STESSA lega somma, cambiare campionato azzera il
   conteggio del capocannoniere. Gli spells restano completi (display «con la maglia precedente» + obiettivi
   pro-rata leggono quelli, non lg/la); il carry ricorda la lega di destinazione (`lgName`) e _scOf la verifica. */
const buildSeasonCarry=(p,newClub)=>{
  const _pSC=(p.seasonCarry&&p.seasonCarry.season===(p.season||1))?p.seasonCarry:null;
  const _pSp=(_pSC&&_pSC.spells)||[];
  const _sum=(k)=>_pSp.reduce((x,y)=>x+(y[k]||0),0);
  const _mhLg=(p.matchHistory||[]).filter(m=>m&&!m.cup&&!m.euro&&!m.national);
  const _sameLg=!!(p.club&&newClub&&p.club.lg===newClub.lg&&(p.proStatus||"u18")==="pro");
  const _prevOk=_pSC&&(!_pSC.lgName||_pSC.lgName===(newClub&&newClub.lg));
  /* [7.538.0 collaudo PO «e i gol con l'altra squadra non li conti. errore anche gala della classifica
     capocannonieri»] IL CAPOCANNONIERE DI LEGA E QUELLO D'EUROPA NON SONO LO STESSO NUMERO.
     `lg` e' il travaso per la classifica DELLA PROPRIA LEGA e resta a zero quando si cambia campionato:
     e' corretto (7.336) — chi arriva dall'Eredivisie non porta i suoi gol nella classifica di Lega A, e
     nel salvataggio del PO gli 8 gol del duello capocannoniere sono giusti. Ma i premi EUROPEI (Re dei
     Bomber, Trofeo d'Oro) confrontano l'intera stagione europea, e li' i 26 gol segnati prima del
     trasferimento CONTANO: la classifica europea mostrava 8 invece di 34. `lgAll` e' quel secondo numero —
     gol di LEGA di ogni maglia della stagione, indipendentemente dal campionato — scritto qui una volta e
     letto da `euroSeasonGoalsOf`. `lg` NON cambia: nessuna classifica di lega si muove. */
  const _lgAllPrev=_pSC?((_pSC.lgAll!=null)?_pSC.lgAll:(_pSC.lg||0)):0;
  const _laAllPrev=_pSC?((_pSC.laAll!=null)?_pSC.laAll:(_pSC.la||0)):0;
  const _proNow=(p.proStatus||"u18")==="pro";/* la Primavera non entra in Europa (invariante 7.336) */
  return{season:p.season||1,lgName:(newClub&&newClub.lg)||null,
    lg:_sameLg?((_prevOk?(_pSC.lg||0):0)+_mhLg.reduce((x,m)=>x+(m.goals||0),0)):0,
    la:_sameLg?((_prevOk?(_pSC.la||0):0)+_mhLg.reduce((x,m)=>x+(m.assists||0),0)):0,
    lgAll:_lgAllPrev+(_proNow?_mhLg.reduce((x,m)=>x+(m.goals||0),0):0),
    laAll:_laAllPrev+(_proNow?_mhLg.reduce((x,m)=>x+(m.assists||0),0):0),
    spells:[..._pSp,{n:(p.club&&p.club.n)||"",g:Math.max(0,(p.goals||0)-_sum("g")),a:Math.max(0,(p.assists||0)-_sum("a")),m:Math.max(0,(p.matches||0)-_sum("m"))}]};};
const leagueGoalsOf=(p)=>{const c=_scOf(p),h=(p.matchHistory||[]).filter(m=>m&&!m.cup&&!m.euro&&!m.national);/* [7.115.0 audit · +!m.national] trappola latente: se un risultato di Nazionale entrasse in matchHistory di club gonfierebbe il capocannoniere/MVP di lega */
  if(h.length)return (c?(c.lg||0):0)+h.reduce((s,m)=>s+(m.goals||0),0);
  if(c)return c.lg||0;/* appena trasferito: lo storico e' vuoto, contano solo i gol travasati (non `p.goals`, che include coppe ed Europa) */
  return (p.matchHistory||[]).length?0:(p.goals||0);};
/* [7.538.0] LA STAGIONE EUROPEA. Somma i gol di LEGA di TUTTE le maglie vestite quest'anno (non solo di
   quella attuale): e' il numero che serve al Re dei Bomber e al Trofeo d'Oro, dove il campo di gara e'
   l'Europa e non un singolo campionato. Su `leagueGoalsOf` non si tocca niente.
   ⚠️ SALVATAGGI GIA' IN CORSO: `lgAll` nasce oggi, quindi per una carriera gia' a stagione inoltrata al
   momento dell'aggiornamento non esiste. In quel caso — e SOLO in quello — si ripiega sul totale dello
   spell precedente (`spells[].g`, che include coppe ed Europa): e' una STIMA PER ECCESSO, dichiarata,
   perche' la ripartizione lega/coppe della maglia precedente non e' mai stata salvata e inventarla sarebbe
   peggio che approssimarla in modo trasparente. Dalla prossima cessione il numero e' esatto. */
const euroSeasonGoalsOf=(p)=>{try{
  const c=(p&&p.seasonCarry&&p.seasonCarry.season===(p.season||1))?p.seasonCarry:null;
  const h=(p.matchHistory||[]).filter(m=>m&&!m.cup&&!m.euro&&!m.national);
  const _qui=h.reduce((s,m)=>s+(m.goals||0),0);
  if(!c)return h.length?_qui:(p.goals||0);
  let _prima=c.lgAll;
  if(_prima==null){const sp=c.spells||[];_prima=sp.slice(0,Math.max(0,sp.length-1)).reduce((s,x)=>s+(x.g||0),0)||(c.lg||0);}
  return _prima+(h.length?_qui:0);
}catch(_e){return (typeof leagueGoalsOf==="function")?leagueGoalsOf(p):(p.goals||0);}};
const euroSeasonAssistsOf=(p)=>{try{
  const c=(p&&p.seasonCarry&&p.seasonCarry.season===(p.season||1))?p.seasonCarry:null;
  const h=(p.matchHistory||[]).filter(m=>m&&!m.cup&&!m.euro&&!m.national);
  const _qui=h.reduce((s,m)=>s+(m.assists||0),0);
  if(!c)return h.length?_qui:(p.assists||0);
  let _prima=c.laAll;
  if(_prima==null){const sp=c.spells||[];_prima=sp.slice(0,Math.max(0,sp.length-1)).reduce((s,x)=>s+(x.a||0),0)||(c.la||0);}
  return _prima+(h.length?_qui:0);
}catch(_e){return (typeof leagueAssistsOf==="function")?leagueAssistsOf(p):(p.assists||0);}};
const leagueAssistsOf=(p)=>{const c=_scOf(p),h=(p.matchHistory||[]).filter(m=>m&&!m.cup&&!m.euro&&!m.national);
  if(h.length)return (c?(c.la||0):0)+h.reduce((s,m)=>s+(m.assists||0),0);
  if(c)return c.la||0;
  return (p.matchHistory||[]).length?0:(p.assists||0);};
/* [7.294.0 direttiva PO «anche obiettivo seconda squadra»] GLI OBIETTIVI SONO DEL CLUB, LA STAGIONE E' TUA.
   Col 7.293.0 la stagione non si azzera piu' cambiando maglia — giusto per record, classifiche e premi, ma
   produceva un effetto collaterale: arrivando a gennaio con 43 gol l'obiettivo del club NUOVO («Segna 19 gol»)
   risultava centrato prima ancora di scendere in campo. Ora il club che ti ingaggia a stagione in corso ti
   chiede quel che puoi fare DA QUI IN POI: al trasferimento il bersaglio si riscala sulle giornate rimaste e
   l'obiettivo diventa `clubScoped`, cioe' misurato sulla produzione con QUESTA maglia (totale di stagione meno
   quanto gia' fatto con le precedenti — i numeri per spell li ha `seasonCarry`). Le classifiche restano
   integrali. `objCurrent` e' l'UNICO punto che dice «a che punto sono»: lo usano cruscotto, verdetto di fine
   stagione, promessa d'apertura, presidente e le notifiche di traguardo, cosi' non possono divergere. */
const _objSpent=(p)=>{const c=p&&p.seasonCarry;if(!c||c.season!==(p.season||1))return{g:0,a:0,m:0};
  const sp=c.spells||[];return{g:sp.reduce((s,x)=>s+(x.g||0),0),a:sp.reduce((s,x)=>s+(x.a||0),0),m:sp.reduce((s,x)=>s+(x.m||0),0)};};
const objCurrent=(obj,tot,spent,pos)=>{const b=(obj&&obj.clubScoped)?(spent||{g:0,a:0,m:0}):{g:0,a:0,m:0};
  return obj.type==="goals"?Math.max(0,(tot.g||0)-(b.g||0))
    :obj.type==="assists"?Math.max(0,(tot.a||0)-(b.a||0))
    :obj.type==="matches"?Math.max(0,(tot.m||0)-(b.m||0)):pos;};
const objDone=(obj,cur)=>obj.type==="standing"?cur<=obj.target:cur>=obj.target;
/* [giro 374 · PO-633, decisione PO «‹In linea› fino a fine stagione»] LO STATO DELL'OBIETTIVO E' UNO SOLO. objDone dice se la
   posizione di ADESSO centra il bersaglio: per l'obiettivo di classifica a meta' stagione non e' un traguardo, e la Home e la
   rassegna di fine partita mostravano ✅ «FATTO» appena si entrava nella zona. Ora la classifica e' «fatta» solo a stagione chiusa
   (nessuna giornata di campionato ancora da giocare: `stagioneChiusa374`, la partita appena giocata si conta come giocata), prima
   e' «in linea» (dentro la zona) o «sotto» (fuori). Gol, assist e presenze non cambiano: raggiunto il numero, il traguardo e' vero.
   I siti di fine stagione (verdetto, presidente, conferenza) leggono objDone a stagione gia' chiusa: stessa regola, nessun cambio.
   Nessun campo nuovo nel salvataggio. Rosso __CPM_NO_G374 = ✅ sulla posizione attuale come prima. Guardiano `npm run obiettivo-374`. */
const _g374=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G374);
function stagioneChiusa374(p,oraGiocata){try{
  const lega=((p&&p.calendar)||[]).filter(m=>m&&(!m.type||m.type==="league"));
  if(!lega.length)return true;/* calendario assente: nessun modo di saperlo, si resta alla regola di prima */
  return !lega.some(m=>!m.played&&m!==oraGiocata);}catch(_e){return true;}}
function statoObiettivo374(obj,cur,chiusa,maturo){
  const ok=objDone(obj,cur);
  if(obj&&obj.type==="standing"&&!chiusa&&maturo===false&&_g374())return{k:"presto",done:false};/* [giro 530 · PO-741] prima dell'8ª giornata nessun giudizio sulla posizione */
  if(!obj||obj.type!=="standing"||chiusa||!_g374())return{k:ok?"fatto":(obj&&obj.type==="standing")?"mancato":"in_corso",done:ok};
  return{k:ok?"in_linea":"sotto",done:false};}
/* [giro 530 · PO-726 + PO-741] UNA REGOLA SOLA PER LA ZONA EUROPA, E NESSUN CONFRONTO PRIMA DELL'8ª GIORNATA.
   PO-726: la testata della Classifica diceva «−10 dalla zona Europa» (prima 2 posti) mentre la tabella colorava 7 posti europei.
   La regola VERA e' quella che a fine stagione manda il club in coppa (src/18, rollover: «_epos<=(_pairPre?6:1)»): prima divisione
   con serie B (lato alto di LEAGUE_PAIRS) → primi 7 · prima divisione senza serie B (Lusitana, Oranje, Belga, Anatolica) → primi 2
   · seconde divisioni e Primavera → nessuno. postiEuropa530 e' quella regola: la leggono rollover, colori e legenda della tabella e
   ambizione337. PO-741 («dopo solo una giornata non si puo' tirare una linea sulla solidita' del progetto… aspetta almeno 7-8
   giornate»): il confronto fra ambizione/obiettivo del club e posizione (riga della testata, «Adesso» della scheda Club, «in linea /
   sotto» degli obiettivi, i testi del progetto del club che citano il posto) parte dall'8ª giornata giocata dal club.
   Rosso __CPM_NO_G530 = tutto com'era. Guardiano `npm run europa-530`. */
const _g530=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G530);
const GIORNATE_CONFRONTO_530=8;
function postiEuropa530(lg){
  if(/^Primavera/i.test(lg||""))return 0;
  if(LEAGUE_PAIRS.some(([u,l])=>l===lg))return 0;
  return LEAGUE_PAIRS.some(([u])=>u===lg)?7:(_g763()?4:2);}
/* [PO-763 · decisione PO 04/12 17:47] «Almeno terza e quarta le premierei con Europa League e Conference». Nelle prime divisioni
   senza serie B (Lusitana, Oranje, Belga, Anatolica) i posti europei passano da 2 a 4: 1ª-2ª Coppa dei Campioni, 3ª Coppa Europa,
   4ª Coppa Conference. coppaPerPosto763 e' la sola tabella posto→coppa: la leggono rollover (notifica e girone), colori e legenda
   della Classifica. Le leghe con serie B restano 1-4 UCL · 5-6 UEL · 7 UECL. Rosso __CPM_NO_G763 = 2 posti, entrambi Coppa dei
   Campioni (com'era). Guardiano `npm run europa-763`. */
function _g763(){return !(typeof window!=='undefined'&&window.__CPM_NO_G763);}
function coppaPerPosto763(lg,i){
  if(_g763()&&!/^Primavera/i.test(lg||"")&&!LEAGUE_PAIRS.some(([u,l])=>u===lg||l===lg))return i<=1?"UCL":i===2?"UEL":"UECL";
  return i<=3?"UCL":i<=5?"UEL":"UECL";}
/* legenda della Classifica: [zona, testo] per i posti europei (dopo il campione) */
function _leg763(lg,n){const out=[];const nome={UCL:["cl","⬆ CL"],UEL:["el","🟠 EL"],UECL:["conf","🟢 Conf."]};
  for(const c of ["UCL","UEL","UECL"]){const pos=[];for(let i=0;i<n;i++)if(coppaPerPosto763(lg,i)===c)pos.push(i+1);
    if(pos.length)out.push([nome[c][0],nome[c][1]+" ("+(pos.length>1?pos[0]+"-"+pos[pos.length-1]:pos[0])+")"]);}
  return out;}
function giornate530(p,st){try{const cid=p&&p.club&&p.club.id,cn=p&&p.club&&p.club.n;
  const r=(st||(p&&p.standings)||[]).find(x=>x&&((cid&&x.id===cid)||(cn&&(x.n||x.name)===cn)));return (r&&r.played)|0;}catch(_e){return 0;}}
function confronto530(p,st){return !_g530()||giornate530(p,st)>=GIORNATE_CONFRONTO_530;}
if(typeof window!=="undefined"){window.__CPM_EU530={postiEuropa530,coppaPerPosto763,giornate530,confronto530,soglia:GIORNATE_CONFRONTO_530};}
if(typeof window!=="undefined"){window.__CPM_OBJ374=statoObiettivo374;window.__CPM_CHIUSA374=stagioneChiusa374;}
/* [7.296.0 collaudo PO «obiettivi personali non allineati con la stessa logica al cambio club»] La quota di
   stagione giocata con la maglia ATTUALE, in UN solo criterio: giornate di campionato dell'eroe su giornate
   del suo club. La usano il bersaglio degli obiettivi di club e quello dei personali, cosi' non possono
   divergere — nello screenshot il club chiedeva «9 gol col nuovo club» (centrato) mentre lo stesso cruscotto,
   due centimetri sotto, misurava il record personale su 49 gol pieni contando solo i 14 di questa maglia.
   Vale SOLO a stagione spezzata da un trasferimento (`clubScoped`): chi resta tutto l'anno non viene toccato,
   e nemmeno chi salta mezza stagione per infortunio — quello non e' un cambio di maglia. */
const seasonSplitShare=(p)=>{try{
  if(!p||(p.proStatus||"u18")!=="pro"||!p.club)return 1;
  if(!((p.seasonObjectives||[]).some(o=>o&&o.clubScoped)))return 1;
  const mh=(p.matchHistory||[]).filter(m=>m&&!m.cup&&!m.euro&&!m.national).length;
  const row=[...(p.standings||[])].find(t=>t&&(t.id===p.club.id||(t.n||t.name)===p.club.n));
  const pl=(row&&row.played)||0;
  if(!(pl>0)||!(mh>0)||mh>=pl)return 1;
  return clamp(mh/pl,0.2,1);
}catch(_e){return 1;}};
/* [7.285.0 #108 collaudo PO «18 a 1 in che senso? dopo la prima giornata ha gia' fatto 18 gol??»] I GOL DEL
   RIVALE MATURANO DURANTE LA STAGIONE. `rival.goals` era scritto UNA volta sola, al rollover (`rng(7,20)`, per
   giunta scollegato dal suo valore): durante l'anno restava fermo sul totale della stagione PRECEDENTE, mentre
   chi lo leggeva lo confrontava coi gol di QUESTA — da cui il «18 a 1» alla terza giornata. Ora il conto e'
   DERIVATO settimana per settimana dalle giornate realmente giocate, con un ritmo che dipende dal suo OVR
   (il rivale forte segna di piu': prima era un dado), e il rollover archivia esattamente il totale maturato —
   quindi cio' che si legge in corsa e cio' che finisce nell'albo coincidono per costruzione. Puro/seedato,
   monotono, nessun campo salvato nuovo. */
/* [7.288.0 collaudo PO «alla vittoria matematica del campionato ci devono essere grandi festeggiamenti!» +
   «i festeggiamenti 3D non li ho mai visti, il festeggiamento deve essere anche in 2D nella dashboard»]
   LA MATEMATICA, DERIVATA DALLA CLASSIFICA VERA. La cerimonia 3D (7.2.0) esiste dal 7.2.0 ma vive DENTRO
   `LiveMatch`: la festa parte solo se, DOPO che il titolo e' aritmeticamente certo, giochi ancora una gara
   DAL VIVO. Ed e' proprio la gara che nessuno gioca — a titolo vinto le ultime giornate si simulano, e sul
   percorso simulato `titleStakesRef` viene azzerato apposta. Risultato: la festa poteva non arrivare mai.
   Questa funzione dice se il primo posto (o, in seconda divisione, la promozione) e' IRRAGGIUNGIBILE dagli
   altri con le giornate che restano, e non dipende da come risolvi la settimana: la usa la card 2D della
   dashboard, che parte su OGNI percorso. La cerimonia 3D resta, come premio in piu' a chi scende in campo. */
/* [7.291.0] «Eliminato al Ottavi di Finale» non e' italiano: la preposizione dipende dal turno. */
function _roundPrep91(r){const t=String(r||"");
  if(/^Ottavi/i.test(t))return"agli "+t;
  if(/^Quarti/i.test(t))return"ai "+t;
  if(/^Semifinal/i.test(t))return"in "+t;
  if(/^Finale/i.test(t))return"in "+t;
  return"al "+t;}
function titleClinchedNow(p){try{
  if(!p||(p.proStatus||"u18")!=="pro"||!p.club)return null;
  const st=p.standings||[];if(st.length<2)return null;
  const cal=(p.calendar||[]).filter(m=>m&&(!m.type||m.type==="league"));
  const leagueN=cal.length;if(!leagueN)return null;
  const mine=st.find(c=>c&&(c.id===p.club.id||(c.n||c.name)===(p.club.n||p.club.name)));
  if(!mine)return null;
  const rem=Math.max(0,leagueN-(mine.played||0));/* giornate ancora da giocare */
  const others=st.filter(c=>c!==mine),myPts=mine.pts||0;
  const second=others.reduce((m,o)=>Math.max(m,o.pts||0),0);
  const _pair=LEAGUE_PAIRS.find(([u,l])=>l===(p.club.lg));/* seconda divisione: vincerla vale anche la PROMOZIONE */
  if(others.length&&others.every(o=>myPts>(o.pts||0)+3*rem))return{kind:"title",name:p.club.lg||"Campionato",promoTo:_pair?_pair[0]:null,gap:myPts-second,rem};
  if(_pair&&others.filter(o=>(o.pts||0)+3*rem>myPts).length<=2)return{kind:"promo",name:_pair[0],gap:myPts-second,rem};
  return null;
}catch(_e){return null;}}
function rivalSeasonGoals(p,opts){try{
  const r=p&&p.rival;if(!r||!r.name)return 0;
  /* [giro 96b D3 — collaudo 177 n.2: rivale 10 gol nel gala, 8 nel bilancio] A STAGIONE CHIUSA IL CONTO E' QUELLO
     ARCHIVIATO. Il seme del conto contiene l'OVR del rivale, e la chiusura di stagione (seasonClosedAt) lo fa
     crescere (61→63 nel salvataggio del collaudo): ogni schermata che ricalcolava DOPO la chiusura usava un seme
     diverso e dava un altro numero (8) da quello archiviato e mostrato nel gala (10). Ora, chiusa la stagione,
     tutte leggono la riga dell'albo del rivale per questa stagione: una sola fonte. Rosso __CPM_NO_G96B_D3. */
  if(!(typeof window!=='undefined'&&window.__CPM_NO_G96B_D3)&&(p.seasonClosedAt|0)>0&&(p.seasonClosedAt|0)===(p.season|0)){
    const _h=(r.history||[]).filter(x=>x&&(x.season|0)===(p.season|0)).slice(-1)[0];
    if(_h&&_h.goals!=null)return _h.goals|0;
  }
  const cal=(p.calendar||[]).filter(m=>m&&!m.type);
  const M=Math.max(1,cal.length||34);
  const played=(opts&&opts.full)?M:Math.max(0,Math.min(M,cal.length?cal.filter(m=>m.played).length:Math.round((((p.week||1)-1)*M)/38)));
  const ovr=r.ovr||70;
  const rate=clamp(0.30+(ovr-70)*0.012,0.16,0.62);/* ~6 gol a OVR 60 · ~10 a 70 · ~16 a 85 su 34 giornate */
  const p2=Math.round(1000*rate*0.11),p1=Math.round(1000*rate*0.78);/* attesa per giornata = rate */
  const seed=(r.name||"r")+"|"+(p.season||1)+"|"+ovr;
  /* ⚠️ `hashStr(seed+"|md"+k)%1000` su indici ADIACENTI e' CLUSTERATO (misurato: 34 giornate tutte fra 188 e
     471) → senza avalanche il rivale segnava un gol a ogni singola giornata. Stessa trappola del 7.174.0 sui
     nomi degli ultras: `_mix32` decorrela i bucket. */
  const _rr=(k)=>{const v=hashStr(seed+"|md"+k);return((typeof _mix32==="function")?_mix32(v):Math.abs(v))%1000;};
  let g=0;for(let k=1;k<=played;k++){const h=_rr(k);if(h<p2)g+=2;else if(h<p2+p1)g+=1;}
  return g;
}catch(_e){return (p&&p.rival&&p.rival.goals)||0;}}
function generateSeasonAwards(player, finalStandings){
  const lg=player.club?.lg||"Lega A";
  let lgRec=LEAGUE_RECORDS[lg]||_LR_DEFAULT;
  // [6.74.0 QA-24] i record di lega battuti dal giocatore vengono PERSISTITI (player.leagueRecordOverrides):
  // prima il confronto leggeva sempre la costante → «Record stagionale battuto!» rigenerato OGNI stagione
  // sopra la soglia statica anche se il vero primatista eri già tu con un numero più alto.
  const _lrOvr74=(player.leagueRecordOverrides||{})[lg];
  if(_lrOvr74&&_lrOvr74.goals>(lgRec.seasonRecord?.goals||0))lgRec={...lgRec,seasonRecord:{name:_lrOvr74.name,goals:_lrOvr74.goals,club:_lrOvr74.club,season:_lrOvr74.season}};
  const myGoals=leagueGoalsOf(player);/* [7.8.28 QA] premi di LEGA su gol di LEGA (i candidati sono stimati sulle sole gare di lega) */
  const myAssists=leagueAssistsOf(player);
  const myOvr=player.ovr||60;
  const isChampion=finalStandings?.length>0&&(finalStandings[0]?.id===player.club?.id||finalStandings[0]?.n===player.club?.n);
  const leaguePrestige=player.club?.p||65;
  const season=player.season||1;
  const _h=n=>Math.abs(hashStr(lg+"_"+season+"_"+n))%100;

  // Sprint 134: names from real club rosters (deterministic via generateTeamRoster)
  const _clubFwd=(club,seedStr)=>{
    if(!club)return null;
    const roster=generateTeamRoster(club,season);
    const fwdRoles=["Centravanti","Attaccante","Ala","Trequartista"];
    const fwds=roster.filter(p=>fwdRoles.includes(p.role));
    const si=Math.abs(hashStr(seedStr))%(fwds.length||roster.length);
    return(fwds.length?fwds[si]:roster[si])?.name||roster[0]?.name||null;
  };
  const _clubYoung=(club,seedStr)=>{
    if(!club)return null;
    const roster=generateTeamRoster(club,season);
    return(roster.find(p=>p.role==="Under-21")||roster[roster.length-1])?.name||null;
  };

  // === PREMI DI LEGA ===

  // 1. Capocannoniere della lega — [7.9.2 collaudo PO, screenshot «premiato capocannoniere ma in classifica ero 5°»]
  //   i candidati del premio sono ORA la STESSA classifica marcatori vista in stagione (generateLeagueScorers a W38:
  //   stessi seed → stessi nomi/club/gol della tabella Capocannonieri), non più un generatore parallelo che inventava
  //   6 rivali con altra formula → il premio è coerente PER COSTRUZIONE con ciò che l'utente ha visto tutto l'anno.
  const allLeagueScorers=(typeof generateLeagueScorers==="function"?generateLeagueScorers(player,{week:38,fullClub:true,all:true}):[])
    .filter(Boolean);
  if(!allLeagueScorers.some(s=>s.isPlayer))allLeagueScorers.push({name:player.name,goals:myGoals,club:player.club?.n,isPlayer:true}),allLeagueScorers.sort((a,b)=>b.goals-a.goals);
  const playerLeagueScorerPos=allLeagueScorers.findIndex(s=>s.isPlayer);
  const playerWinsLeagueTopScorer=playerLeagueScorerPos===0;

  // 2. MVP della Stagione (miglior calciatore del campionato)
  // [6.8.2 FIX PO «non credo di averlo meritato, rivedi i criteri»] la PRODUZIONE (gol+assist) domina; l'OVR è
  //   solo un modificatore. Prima l'OVR pesava troppo (×0.40) e quello dei candidati era sottostimato → un 7° in
  //   classifica marcatori con 23 gol e OVR alto batteva i capocannonieri da 33-34 gol. Ora vince chi produce di
  //   più, con GUARDIA DURA: l'eroe è MVP solo se ha il punteggio migliore E la sua produzione regge il confronto.
  const _mvpScore=(g,a,ovr,champ)=>(g*2.0)+(a*1.3)+((clamp(ovr,50,99)-70)*0.35)+(champ?7:0);
  const playerMvpScore=_mvpScore(myGoals,myAssists,myOvr,isChampion);
  //   i candidati MVP restano i VERI capocannonieri del campionato (stessi nomi/gol del pannello capocannoniere).
  const simLeagueMvp=allLeagueScorers.filter(sc=>!sc.isPlayer).slice(0,3).map((sc,i)=>{
    const cOvr=clamp(leaguePrestige+Math.round((_h(i*13+7)%14)-3),68,96);
    const cAssists=Math.round(_h(i*7+4)%8)+2;
    const cChamp=i===0&&!isChampion;
    return{name:sc.name,club:sc.club,ovr:cOvr,goals:sc.goals,assists:cAssists,score:_mvpScore(sc.goals,cAssists,cOvr,cChamp)};
  });
  const allLeagueMvp=[...simLeagueMvp,{name:player.name,club:player.club?.n,ovr:myOvr,goals:myGoals,assists:myAssists,score:playerMvpScore,isPlayer:true}]
    .sort((a,b)=>b.score-a.score);
  // GUARDIA produzione: l'eroe vince l'MVP solo se è primo per punteggio, ha una produzione minima reale, e i suoi
  //   (gol+assist) sono entro 3 dal miglior candidato OPPURE è lui il capocannoniere. Blocca il caso «7° in classifica
  //   marcatori ma MVP grazie all'OVR».
  const _mvpTopContrib=Math.max(0,...simLeagueMvp.map(c=>(c.goals||0)+(c.assists||0)));
  const playerWinsLeagueMvp=allLeagueMvp[0].isPlayer&&myOvr>=70&&(myGoals>=12||myAssists>=12)&&((myGoals+myAssists)>=_mvpTopContrib-3||playerWinsLeagueTopScorer);

  // 3. Giovane dell'Anno della lega (U23)
  const isYoung=(player.age||17)<=23;
  const youngLgClub=finalStandings?.[Math.abs(_h(88))%Math.max(1,Math.min(5,finalStandings?.length||1))];
  const youngLgName=(youngLgClub?_clubYoung(youngLgClub,`lgyoung_${season}`):null)||lgRec.topScorers?.[2]?.name||"Giovane Talento";
  const youngLgGoals=Math.max(6,Math.round(_h(88)%9+6));
  const youngLgAssists=Math.round(_h(55)%7)+2;
  // [7.120.0 audit economia] premio COMPARATIVO come MVP/capocannoniere (prima soglia ASSOLUTA: un U23 a 5+5 in
  //   una squadra retrocessa vinceva anche se il miglior U23 della lega ne aveva 15). Ora la produzione dell'eroe
  //   deve reggere il confronto col miglior U23 rivale (entro 2), con floor storico 5 gol / 10 contributi.
  const _youngRivalContrib=youngLgGoals+youngLgAssists;
  const playerWinsLeagueYoung=isYoung&&myGoals>=5&&(myGoals+myAssists)>=Math.max(10,_youngRivalContrib-2);
  const leagueYoungWinner=playerWinsLeagueYoung
    ?{name:player.name,goals:myGoals,assists:myAssists,isPlayer:true}
    :{name:youngLgName,goals:youngLgGoals,assists:youngLgAssists,isPlayer:false};

  // 4. Squadra dell'Anno della lega
  // [7.15.0 collaudo PO «squadra dell'anno NON meritata — 13 gol, 18° marcatore, stagione in chiaroscuro»]
  //   il criterio era ASSOLUTO (OVR≥78 + 10 gol): un veterano con OVR alto entrava nell'XI ideale anche da 18°
  //   marcatore mentre i migliori ne facevano 28. Ora la selezione è RELATIVA alla lega (come MVP 6.8.2): la tua
  //   produzione (gol + 0.7·assist) deve reggere il confronto col 3° marcatore VERO del campionato (l'XI ha ~3
  //   slot offensivi) — o sei capocannoniere/MVP. Un anno in chiaroscuro non ti mette nell'XI.
  const _toy3rdGoals=(allLeagueScorers.filter(sc=>!sc.isPlayer)[2]?.goals)||14;
  const playerInTeamOfYear=myOvr>=74&&((myGoals+myAssists*0.7)>=Math.max(14,_toy3rdGoals*0.85)||playerWinsLeagueTopScorer||playerWinsLeagueMvp);

  // === PREMI EUROPEI (cross-league, molto più rari) ===

  // Candidati europei da altri campionati (nomi da roster reali)
  const _euLeagues=["Lega A","Premier Division","Deutsche Liga","Ligue Nationale","Liga Ibérica"].filter(l=>l!==lg);
  const _euClubs=_euLeagues.map((euLg,li)=>{
    const ec=CLUBS.filter(c=>c.lg===euLg).sort((a,b)=>b.p-a.p);
    return ec[Math.abs(_h(li*31+7))%Math.min(3,ec.length)]||ec[0]||null;
  }).filter(Boolean);

  /* [7.336.0 collaudo PO «la cosa più assurda e grave è il pallone d'oro!!!!!!» — Trofeo d'Oro vinto alla S.1
     dalla Liga Ibérica 2] I PREMI EUROPEI SI GIOCANO SOLO NELLE MASSIME DIVISIONI: Re dei Bomber (Scarpa d'Oro)
     e Trofeo d'Oro confrontano «i migliori d'Europa» — un campionato di 2ª serie (o la Primavera) non entra nel
     campo. I premi DELLA PROPRIA lega (capocannoniere/MVP/giovane/XI) restano pienamente vincibili in ogni tier. */
  const _topFl=(typeof LEAGUE_PAIRS!=="undefined")&&LEAGUE_PAIRS.some(pr=>pr[0]===lg);
  // Re dei Bomber: capocannoniere in Europa
  const euScorerCands=_euClubs.map((club,i)=>{
    const name=_clubFwd(club,`eusc_${i}_${season}`)||club.n;
    const goals=Math.max(18,Math.round(club.p*0.30+(_h(i*19+5)%14)));
    return{name,goals,club:club.n,league:club.lg};
  });
  const myEuGoals=(typeof euroSeasonGoalsOf==="function")?euroSeasonGoalsOf(player):myGoals;/* [7.538.0] in Europa contano i gol di lega di TUTTE le maglie della stagione */
  const allEuScorers=[...euScorerCands,...(_topFl?allLeagueScorers.filter(s=>!s.isPlayer).slice(0,3).map(s=>({...s,league:lg})):[]),/* [7.9.2] i 3 top di lega per la Scarpa d'Oro ora vengono dalla STESSA classifica marcatori (coerenza premi⟺tabella) · [7.336.0] solo se la lega è massima divisione */
    ...(_topFl?[{name:player.name,goals:myEuGoals,club:player.club?.n,league:lg,isPlayer:true}]:[])]
    .sort((a,b)=>b.goals-a.goals);
  const euScorerPos=allEuScorers.findIndex(s=>s.isPlayer);
  const playerWinsScarpaOro=euScorerPos===0&&myEuGoals>=28; // 28+ gol E primo in Europa

  /* [7.289.0 collaudo PO «ha davvero meritato il trofeo d'oro?»] L'EUROPA È UNA SOLA. I candidati al Trofeo
     d'Oro erano GENERATI UNA SECONDA VOLTA, con nomi e formula diversi da quelli del Re dei Bomber (qui
     `club.p*0.24+0..9` = 22-30 gol, là `club.p*0.30+0..13` = 27-40): il premio di miglior giocatore d'Europa
     si assegnava quindi in un campo PIÙ DEBOLE di quello dei marcatori, e nello screenshot il podio (30-28-23)
     non conteneva nessuno dei tre che avevano segnato di più (39-37-33). Ora il campo è lo STESSO: gli stessi
     uomini, con gli stessi gol, più assist/OVR/bacheca stimati. E la bacheca conta per tutti, non solo per
     l'eroe: prima ogni candidato fittizio incassava un +18 FISSO mentre il protagonista lo prendeva solo da
     campione — un confronto truccato in entrambe le direzioni. */
  const _EU_TROF=[{b:0,t:null},{b:0,t:null},{b:8,t:"coppa nazionale"},{b:18,t:"campione"},{b:26,t:"doppietta"}];
  /* [giro trofeo-oro, scelta PO 08/12 «1»: «ai rivali contano solo i trofei vinti davvero dal loro club, e i gol pesano di più»]
     LA BACHECA DEI RIVALI E' QUELLA VERA. Prima ogni rivale pescava a sorte una bacheca (0/0/8/18/26) senza legame coi trofei della
     stagione: due «campioni» della stessa lega, trofei a club che avevano chiuso a meta' classifica. Ora la bacheca si legge dalle
     STESSE sorgenti dell'Albo d'oro (fotoLeghe340/fotoCoppe340): titolo = primo della classifica vera (la tua per la tua lega,
     calcWorldStandings a fine stagione per le altre), coppa nazionale = tabellone vero (solo nella tua lega: delle altre il gioco
     non ha il dato e il bonus non c'e'), Europa = vincitore dell'Albo (vincitoreEuro340). E un gol pesa 3 invece di 1,1 per tutti,
     eroe compreso: il titolo (+18) vale 6 gol invece di ~16 (misurato a 2 e 2,5: l'eroe campione batteva ancora nell'11-22% delle
     vittorie un rivale con 8+ gol e piu' gol+assist; a 3 il 5,6%). Rosso __CPM_NO_GORO = bacheca a sorte e gol a 1,1. Guardiano trofeo-oro. */
  const _gOro=!(typeof window!=="undefined"&&window.__CPM_NO_GORO);
  const _kGol=_gOro?3:1.1,_kAss=0.75;
  const _ovOro=player.leagueOverrides||{},_campOro={};
  const _campioneDi=(lgx)=>{if(lgx in _campOro)return _campOro[lgx];let w=null;try{
      if(lgx===lg){const t=finalStandings&&finalStandings[0];w=t?(t.id||t.n||null):null;}
      else if(typeof calcWorldStandings==="function"){const t=(calcWorldStandings(lgx,season,39,_ovOro)||[])[0];w=t?(t.id||t.n||null):null;}
    }catch(_e){w=null;}return(_campOro[lgx]=w);};
  const _euW={};try{["UCL","UEL","UECL"].forEach(ec=>{_euW[ec]=(player.euro&&player.euro.competition===ec&&player.euro.champion)?(player.club?.n||null):((typeof vincitoreEuro340==="function")?vincitoreEuro340(ec,season):null);});}catch(_e){}
  const _bachecaVera=(c)=>{const cl=CLUBS.find(x=>x&&!x.isU18&&(x.n===c.club||x.a===c.club||x.id===c.club));if(!cl)return{b:0,t:null};
    const lgx=_ovOro[cl.id]||cl.lg,camp=_campioneDi(lgx),tit=!!camp&&(camp===cl.id||camp===cl.n);
    const cupW=(lgx===lg&&player.cup&&!player.cup.champion)?player.cup.winnerId:null,cup=!!cupW&&(cupW===cl.id||cupW===cl.n);
    const eu=Object.values(_euW).some(n=>n&&n===cl.n);
    return{b:(tit?18:0)+(cup?8:0)+(eu?10:0),t:[tit?"campione":null,cup?"coppa nazionale":null,eu?"Europa":null].filter(Boolean).join(" · ")||null};};
  const euPalCands=allEuScorers.filter(c=>!c.isPlayer).map((c,i)=>{
    const cOvr=clamp(84+Math.round((_h(i*23+11)%10)-2),82,97);
    const cAssists=Math.round(_h(i*9+6)%8)+3;
    const _tr=_gOro?_bachecaVera(c):_EU_TROF[_h(i*29+13)%_EU_TROF.length];
    return{name:c.name,club:c.club,league:c.league,ovr:cOvr,goals:c.goals,assists:cAssists,trofei:_tr.t,score:cOvr*0.38+c.goals*_kGol+cAssists*_kAss+_tr.b};
  });
  const _myTrofei=(isChampion?18:0)+(player.cup?.champion?8:0)+(player.euro?.champion?10:0);
  const _myTrLbl=[isChampion?"campione":null,player.cup?.champion?"coppa nazionale":null,player.euro?.champion?"Europa":null].filter(Boolean).join(" · ")||null;
  const myEuAssists=(typeof euroSeasonAssistsOf==="function")?euroSeasonAssistsOf(player):myAssists;
  const playerPalScore=myOvr*0.38+myEuGoals*_kGol+myEuAssists*_kAss+_myTrofei;/* [7.538.0] il Trofeo d'Oro gioca nello STESSO campo del Re dei Bomber (invariante 7.289): se li' contano i gol di tutta la stagione europea, qui non possono contarne meno */
  const allEuPal=[...euPalCands,...(_topFl?[{name:player.name,club:player.club?.n,league:lg,ovr:myOvr,goals:myEuGoals,assists:myEuAssists,trofei:_myTrLbl,score:playerPalScore,isPlayer:true}]:[])]/* [7.336.0] il Trofeo d'Oro non si vince (né si compare nel podio) da una 2ª divisione */
    .sort((a,b)=>b.score-a.score);
  const _euPalTop5=allEuPal.slice(0,5).some(c=>c.isPlayer);
  // Requisiti eccezionali: OVR≥85, campione, 22+ gol O (18+ gol + 10+ assist)
  const playerWinsPalloneOro=allEuPal[0].isPlayer&&_euPalTop5&&myOvr>=85&&isChampion&&
    (myEuGoals>=22||(myEuGoals>=18&&myEuAssists>=10));

  // --- Record stagionale ---
  const beatSeasonRecord=myGoals>lgRec.seasonRecord.goals;
  const nearSeasonRecord=!beatSeasonRecord&&myGoals>=lgRec.seasonRecord.goals-4&&myGoals>0;

  // --- Posizione all-time ---
  const playerCareerGoals=player.totalGoals||0;
  let allTimePos=lgRec.topScorers.findIndex(s=>playerCareerGoals>=s.goals);
  if(allTimePos===-1)allTimePos=lgRec.topScorers.length;
  const beatAllTime=playerCareerGoals>lgRec.allTimeScorer.goals;

  // --- Rivale ---
  const rival=player.rival;
  const rivalGoals=rivalSeasonGoals(player);/* [7.285.0] era `rival.goals` = il totale della stagione PRECEDENTE, confrontato coi gol di questa */

  return{
    // Europei
    palloneOro:{winner:allEuPal[0],playerWins:playerWinsPalloneOro,top3:allEuPal.slice(0,3)},
    scarpaOro:{winner:allEuScorers[0],playerWins:playerWinsScarpaOro,top3:allEuScorers.slice(0,3),playerPos:euScorerPos,playerGoals:myEuGoals},/* [7.289.0] il numero mostrato dev'essere QUELLO su cui si fa la classifica (gol di lega): la riga stampava `player.goals` di TUTTE le competizioni, quindi si leggeva «5ª con 48 gol» sotto un podio che partiva da 39 */
    // Di lega (Sprint 134)
    leagueMvp:{winner:allLeagueMvp[0],playerWins:playerWinsLeagueMvp,top3:allLeagueMvp.slice(0,3)},
    leagueTopScorer:{winner:allLeagueScorers[0],playerWins:playerWinsLeagueTopScorer,top3:allLeagueScorers.slice(0,3),playerPos:playerLeagueScorerPos},
    leagueYoung:{winner:leagueYoungWinner,playerWins:playerWinsLeagueYoung,isYoungEligible:isYoung},
    leagueTeamOfYear:playerInTeamOfYear,
    youngPlayer:{winner:leagueYoungWinner,playerWins:playerWinsLeagueYoung,isYoungEligible:isYoung}, // compat
    seasonRecord:{record:lgRec.seasonRecord,playerGoals:myGoals,beaten:beatSeasonRecord,near:nearSeasonRecord},
    allTime:{record:lgRec.allTimeScorer,playerCareerGoals,beaten:beatAllTime,position:allTimePos},
    rival:rival?{name:rival.name,goals:rivalGoals,playerGoals:myGoals,playerWins:myGoals>rivalGoals,tie:myGoals===rivalGoals,/* [7.462.0 collaudo PO «e' in parita'!»] IL PAREGGIO NON E' UNA SCONFITTA. `playerWins` e' un booleano su `>`, quindi 17-17 cadeva nel ramo «ti ha superato» — col tuo numero in rosso e quello del rivale in verde. Il confronto ha TRE esiti, non due. */relLabel:(_g236()&&(rival.relationship||"sconosciuto")==="sconosciuto")?null/* [giro 236 punto 4] «Sconosciuto» sopra il tuo nome nel duello della stagione: la relazione non ancora nata non si scrive (la pillola sparisce, come gia' previsto dal 7.999.49) */:{sconosciuto:"Sconosciuto",rivale:"🔥 Rivale",rispettato:"🤝 Rispettato",amico:"👥 Amico"}[rival.relationship||"sconosciuto"]}:null,
    leagueRecords:lgRec,
    playerLeagueGoals:myGoals,playerLeagueAssists:myAssists,/* [7.289.0] per le righe di riepilogo dei premi europei */
  };
}

// standings start at zero each season, updated incrementally via updateStandings
function initStandings(clubs){
  return[...clubs].map(c=>({...c,played:0,wins:0,draws:0,losses:0,gf:0,ga:0,gd:0,pts:0}));
}
// simulate all other matches when player matchday ends; prestigeShifts = {clubId: delta}
// [5.76.0 BUG-6/MOT-3] opts={opponentId,seed}: (a) l'avversario REALE riceve il risultato SPECULARE ed è
//   ESCLUSO dagli accoppiamenti casuali (prima "rigiocava" un'altra partita nella stessa giornata → somma
//   gf≠ga di lega, sconfitta mai registrata); (b) con seed la giornata è RIPRODUCIBILE (seededRng/
//   seededPoissonGoals, stessa infrastruttura di calcWorldStandings) — la lega del giocatore era l'UNICA
//   non deterministica del gioco. Senza opts il comportamento resta identico a prima (compat).
function updateStandings(standings,playerClubId,playerResult,prestigeShifts,opts){
  if(!standings?.length)return[];
  /* [6.3.3 BUG-STAND] INVARIANTE double round-robin: in una lega a N squadre ogni squadra gioca 2*(N-1)
     partite. Se una squadra è GIÀ al massimo, la stagione di lega è completa → nessun turno aggiuntivo
     (previene il 35° turno segnalato dal PO: over-count emergente da interazioni live/sim/coppa). Zero
     regressione sul flusso corretto (34<=34 non scatta mai); si applica solo allo stato impossibile. */
  /* [7.162.0 super-test CAL-F6] il guard 6.3.3 abortiva l'INTERO update se UNA squadra era al tetto → in un save
     legacy (35 gare) anche il risultato REALE del giocatore veniva scartato per il resto della stagione (classifica
     congelata coi V che si accumulavano in calendario). Ora il tetto è PER-SQUADRA: chi è al cap non gioca il turno
     simulato, gli altri (incluso il giocatore) continuano a contare. Flusso pulito invariato (nessuno tocca il cap). */
  const _mxG=standings.length>1?2*(standings.length-1):9999;
  const _capped=(t)=>(t.played||0)>=_mxG;
  const sh=prestigeShifts||{};
  const _o=opts||{};
  const _rng=_o.seed!=null?seededRng((_o.seed>>>0)||1):Math.random;
  const _pg=l=>_o.seed!=null?seededPoissonGoals(l,_rng):poissonGoals(l);
  const s=standings.map(t=>({...t}));
  let oppT=null;
  if(playerResult){
    const pt=s.find(t=>t.id===playerClubId||t.n===playerClubId);
    if(pt&&!_capped(pt)){/* [7.162.0 CAL-F6] tetto per-squadra */
      pt.played++;pt.gf+=playerResult.homeScore;pt.ga+=playerResult.awayScore;
      if(playerResult.won){pt.wins++;pt.pts+=3;}else if(playerResult.drew){pt.draws++;pt.pts+=1;}else{pt.losses++;}
      pt.gd=pt.gf-pt.ga;
    }
    if(_o.opponentId){
      oppT=s.find(t=>t!==pt&&(t.id===_o.opponentId||t.n===_o.opponentId))||null;
      if(!oppT&&typeof console!=="undefined")console.warn("[CPM] updateStandings: opponentId non in classifica:",_o.opponentId);/* [6.0.0 SL-7] */
      if(oppT&&_capped(oppT))oppT=null;/* [7.162.0 CAL-F6] */
      if(oppT){// risultato speculare: i gol dell'eroe sono i subiti dell'avversario, e viceversa
        oppT.played++;oppT.gf+=playerResult.awayScore;oppT.ga+=playerResult.homeScore;
        if(playerResult.won){oppT.losses++;}else if(playerResult.drew){oppT.draws++;oppT.pts+=1;}else{oppT.wins++;oppT.pts+=3;}
        oppT.gd=oppT.gf-oppT.ga;
      }
    }
  }
  const myId=playerClubId;
  const others=s.filter(t=>t.id!==myId&&t.n!==myId&&t!==oppT&&!_capped(t));/* [7.162.0 CAL-F6] chi è al tetto salta il turno simulato, gli altri continuano */
  const paired=[...others];
  // Sprint 131: shuffle pairings so teams don't always face the same opponent
  for(let _si=paired.length-1;_si>0;_si--){const _sj=Math.floor(_rng()*(_si+1));[paired[_si],paired[_sj]]=[paired[_sj],paired[_si]];}
  if(paired.length%2!==0){
    const byeTeam=paired[paired.length-1];
    const byeP=clamp((byeTeam.p||65)+(sh[byeTeam.id||byeTeam.n]||0),30,99);
    const diff=clamp((byeP-65)/30,-1,1);
    const lH=clamp(1.40+diff*1.00,0.25,2.6);const lA=clamp(1.22-diff*0.85,0.20,2.4);// [5.97.0 SL-1/SL-2] λ calibrate (sweep: 2.63 gol/match, campione ~74pt)
    const bG=_pg(lH),gG=_pg(lA);
    byeTeam.played++;byeTeam.gf+=bG;byeTeam.ga+=gG;byeTeam.gd=byeTeam.gf-byeTeam.ga;
    if(bG>gG){byeTeam.wins++;byeTeam.pts+=3;}else if(bG<gG){byeTeam.losses++;}
    else{byeTeam.draws++;byeTeam.pts++;}
    paired.pop();
  }
  for(let i=0;i+1<paired.length;i+=2){
    const h=paired[i],a=paired[i+1];
    const hP=clamp((h.p||65)+(sh[h.id||h.n]||0),30,99);
    const aP=clamp((a.p||65)+(sh[a.id||a.n]||0),30,99);
    const diff=clamp((hP-aP)/34,-1,1);
    /* [7.200.0] stessa curva e stessi pavimenti di simulateMatch: il pavimento 0.25 (un gol ogni 4 gare)
       schiacciava le piccole a ~16 punti a stagione — nel calcio vero l'ultima ne fa 25-30. */
    const lambdaH=clamp(1.42+diff*0.95,0.62,2.55);
    const lambdaA=clamp(1.26-diff*0.82,0.55,2.45);
    const hG=_pg(lambdaH);const aG=_pg(lambdaA);
    h.played++;a.played++;h.gf+=hG;h.ga+=aG;h.gd=h.gf-h.ga;
    a.gf+=aG;a.ga+=hG;a.gd=a.gf-a.ga;
    if(hG>aG){h.wins++;h.pts+=3;a.losses++;}else if(hG<aG){a.wins++;a.pts+=3;h.losses++;}
    else{h.draws++;h.pts++;a.draws++;a.pts++;}
  }
  /* [giro 239 · PO-498 — rosso __CPM_NO_G239] LA FORMA VERA DI OGNI SQUADRA. Il gioco non salvava la sequenza dei risultati delle
     altre squadre e la grafica TV pre-partita ne mostrava cinque presi dal bilancio in ordine inventato. Ora ogni riga di classifica
     tiene i suoi ultimi 5 esiti di campionato (campo facoltativo f239, "W"/"D"/"L", il piu' recente in fondo), scritti QUI dal
     confronto con la riga di prima: un solo punto per tutti i rami (la tua partita, l'avversario speculare, il turno di riposo, le
     coppie simulate). Salvataggi vecchi: il campo manca e si riempie da solo con le giornate successive; finche' non copre le ultime
     min(5, gare) forma239 restituisce null e si mostra solo il bilancio. Nessun campo obbligatorio → nessun cambio di SAVE_VERSION. */
  if(!(typeof window!=='undefined'&&window.__CPM_NO_G239)){
    for(let i=0;i<s.length;i++){const o=standings[i],t=s[i];if(!o||!t||(t.played||0)<=(o.played||0))continue;
      const e=(t.wins||0)>(o.wins||0)?"W":(t.draws||0)>(o.draws||0)?"D":"L";t.f239=(String(o.f239||"")+e).slice(-5);}
  }
  return s.sort((a,b)=>b.pts-a.pts||b.gd-a.gd||b.gf-a.gf);
}
/* [giro 239 · PO-498] le ultime (fino a) 5 di campionato VERE di una riga di classifica, o null se il salvataggio non le copre */
function forma239(row){try{
  if(!row||typeof row.f239!=="string")return null;const n=Math.min(5,row.played|0);if(n<=0||row.f239.length<n)return null;
  const f=row.f239.slice(-n).split("");return f.every(x=>x==="W"||x==="D"||x==="L")?f:null;
}catch(e){return null;}}
// [5.76.0] seed canonico della giornata di lega: stabile per (club, stagione, settimana) → ricaricare un
//   save e riavanzare produce la STESSA classifica (pattern di calcWorldStandings).
function standingsSeed(clubId,season,week){return(hashStr(String(clubId||"club"))+(season||1)*100003+(week||1)*9973)>>>0;}
/* [7.999.102 collaudo PO 01/10 «Dov'e' la verita'?»: classifica con 26 partite per TUTTE le squadre e calendario alla 34a giornata]
   La classifica e il calendario della stagione devono parlare della STESSA lega. Il calendario nasce al cambio stagione con le squadre
   della lega di allora (34 giornate = 18 squadre); la riconciliazione al caricamento rifaceva la classifica con la lega RICALCOLATA,
   che puo' contare meno squadre (promozioni/retrocessioni accumulate): con 14 righe il tetto «una squadra non gioca piu' di 2x(N-1)
   partite» di updateStandings vale 26, e da li' la classifica si fermava per tutti. Fonte di verita' della stagione = il calendario:
   squadre = l'eroe + gli avversari di campionato del calendario; risultati = le giornate giocate, ripercorse con updateStandings e lo
   stesso seme che il gioco usa (standingsSeed club+stagione+settimana). Le partite fra le ALTRE squadre si risimulano con quei semi:
   escono come allora salvo gli spostamenti di prestigio nel frattempo (dichiarato). Ritorna null se il calendario non basta. */
function leagueClubsFromCalendar(p){const cal=(p&&p.calendar)||[];const lg=cal.filter(m=>m&&!m.type&&m.opponentId!=null);if(lg.length<3)return null;
  const me=p.club||{};const ids=[];const seen=new Set();const add=id=>{if(id!=null&&!seen.has(id)){seen.add(id);ids.push(id);}};add(me.id||me.n);lg.forEach(m=>add(m.opponentId));
  const byId={};(p.standings||[]).forEach(r=>{if(r&&r.id!=null)byId[r.id]=r;});
  return ids.map(id=>{const c=(typeof CLUBS!=='undefined'?CLUBS.find(x=>x.id===id||x.n===id):null)||byId[id]||(id===(me.id||me.n)?me:null)||{id,n:(lg.find(m=>m.opponentId===id)||{}).opponentName||String(id)};const{played,wins,draws,losses,gf,ga,gd,pts,...rest}=c;return {...rest,id:c.id||id};});}
function rebuildStandingsFromCalendar(p){const clubs=leagueClubsFromCalendar(p);if(!clubs)return null;const me=p.club||{};const myId=me.id||me.n;
  let st=initStandings(clubs);const md=(p.calendar||[]).filter(m=>m&&!m.type&&m.played&&m.result).sort((a,b)=>(a.matchday||0)-(b.matchday||0));
  for(const m of md){st=updateStandings(st,myId,m.result,p.clubPrestigeShifts||{},{opponentId:m.opponentId,seed:standingsSeed(myId,p.season,m.week)});}
  return st;}
/* [giro 13 MIG194, decisione PO 14/10 «Si', ripara i salvataggi» — eccezione zona G limitata a CL194] La partita di campionato giocata
   DAL VIVO passava a updateStandings il NOME dell'avversario (CL194, corretto in src/18 solo per le gare future): l'avversario non
   riceveva il risultato speculare e una squadra giocava il turno «di riposo» contro nessuno, quindi la somma GF-GS e V-P della lega
   non torna a zero. Misurato: salvataggio del PO (fixtures/save-195) GF 792 contro GS 789, V 229 contro P 225; la stessa giornata
   rigiocata col difetto acceso porta GF-GS da 3 a 4. Quali giornate siano state colpite e chi abbia preso la partita fantasma NON e'
   ricostruibile: la classifica conserva solo i totali e le gare fra le altre squadre non sono salvate da nessuna parte (la riproduzione
   della stagione coi semi del gioco non ridà la classifica salvata: 17 righe su 18 diverse con ogni ipotesi provata). Ricostruibile
   esattamente e' cio' che il salvataggio sa: le giornate dell'eroe (calendario), cioe' la riga dell'eroe e il risultato SPECULARE di
   ogni suo avversario. Quindi: si rifà la classifica dalle giornate giocate (come 7.999.102) con gli id, le anagrafiche delle righe
   salvate (nomi, prestigio, Primavera) e i semi del gioco; le gare fra le altre squadre si risimulano (dichiarato). Solo se: c'e' almeno
   una giornata dal vivo, le squadre della classifica sono quelle del calendario, la riga dell'eroe coincide con le sue giornate (la
   firma del difetto: punti dell'eroe giusti, lega sbilanciata) e la lega e' sbilanciata. Il risultato deve tornare in pari e lasciare
   identica la riga dell'eroe, altrimenti null. Idempotente: una lega in pari non si tocca. Rosso __CPM_NO_MIG194 (lo legge il chiamante). */
function riparaClassifica194(p){try{
  if(!p||!p.club)return null;const myId=p.club.id||p.club.n;const st=p.standings||[];if(st.length<4)return null;
  const md=(p.calendar||[]).filter(m=>m&&!m.type&&m.played&&m.result&&m.opponentId!=null).sort((a,b)=>(a.matchday||0)-(b.matchday||0));
  const dalVivo=md.filter(m=>!(m.simulated||m.result.simulated)).length;if(!dalVivo)return null;
  const clubs=leagueClubsFromCalendar(p);if(!clubs)return null;const byId={};st.forEach(r=>{if(r&&r.id!=null)byId[r.id]=r;});
  if(clubs.length!==st.length||clubs.some(c=>!byId[c.id]))return null;
  const tot=t=>t.reduce((o,r)=>({gf:o.gf+(r.gf|0),ga:o.ga+(r.ga|0),w:o.w+(r.wins|0),l:o.l+(r.losses|0),d:o.d+(r.draws|0)}),{gf:0,ga:0,w:0,l:0,d:0});
  const inPari=s=>s.gf===s.ga&&s.w===s.l&&s.d%2===0;const prima=tot(st);if(inPari(prima))return null;
  const K=['played','wins','draws','losses','gf','ga','pts'];
  const atteso=md.reduce((o,m)=>{const r=m.result;o.played++;o.gf+=r.homeScore|0;o.ga+=r.awayScore|0;if(r.won){o.wins++;o.pts+=3;}else if(r.drew){o.draws++;o.pts+=1;}else o.losses++;return o;},{played:0,wins:0,draws:0,losses:0,gf:0,ga:0,pts:0});
  const me0=byId[myId];if(!me0||K.some(k=>(me0[k]|0)!==atteso[k]))return null;
  let ns=initStandings(clubs.map(c=>{const{played,wins,draws,losses,gf,ga,gd,pts,...k}=byId[c.id];return k;}));
  for(const m of md)ns=updateStandings(ns,myId,m.result,p.clubPrestigeShifts||{},{opponentId:m.opponentId,seed:standingsSeed(myId,p.season,m.week)});
  const dopo=tot(ns);const me1=ns.find(r=>r.id===myId);
  if(!inPari(dopo)||!me1||K.some(k=>(me1[k]|0)!==atteso[k]))return null;
  return{standings:ns,prima,dopo,giornate:md.length,dalVivo};
}catch(_e){return null;}}
/* [7.999.134 PO-212 collaudo PO «nella preview di accettazione dell'offerta la posizione ed i punti erano diversi»] La lega che trovi
   DOPO il trasferimento nasce qui, e l'anteprima dell'offerta chiama la STESSA funzione: prima l'anteprima leggeva la classifica del
   mondo (calcWorldStandings, accoppiamenti a sorteggio per settimana) e l'accettazione ne costruiva un'altra (calendario del club nuovo
   + giornate passate stimate dal prestigio), quindi posizione e punti cambiavano appena firmato. Corpo identico a quello che stava
   dentro acceptTransfer (src/18), spostato senza modifiche. Rosso __CPM_NO_ANTE212 (lo legge solo l'anteprima). */
/* [giro 919 · PO-1115, seguito del giro 912] LE PARTITE GIOCATE DA CONVOCATO SONO RISULTATI VERI. Le giornate della prima squadra del
   club madre che l'eroe ha giocato (o simulato) da convocato stanno in p.ps153.partite col risultato del club (hs = gol del club): dopo
   un salto a gennaio la classifica e il calendario del club madre le devono raccontare cosi', non col risultato del mondo (giro 633) o
   del motore (giro 310). Una partita conta solo se e' della stagione, il club e' quello della tua Primavera, la settimana e' passata e
   nel calendario della prima squadra quella giornata e' proprio quella partita (settimana e avversario). Ritorna {giornata: risultato}.
   Rosso __CPM_NO_G919 = nessuna (comportamento di prima). */
function partiteConvocato919(p,club,cal,wk){try{
  if(typeof window!=='undefined'&&window.__CPM_NO_G919)return{};
  const x=p&&p.ps153;if(!x||x.s!==(p.season||1)||!Array.isArray(x.partite)||!x.partite.length)return{};
  if(!p.club||(p.proStatus||"u18")!=="u18"||p.club.id!==club.id)return{};
  const R={};for(const m of x.partite){if(!m||!(m.w<wk))continue;
    const e=(cal||[]).find(k=>k&&!k.type&&k.week===m.w&&k.matchday===m.md&&k.opponentId===m.oppId);if(!e)continue;
    const hs=m.hs|0,as=m.as|0;R[e.matchday]={won:hs>as,drew:hs===as,homeScore:hs,awayScore:as,convocato919:true};}
  return R;
}catch(_e){return{};}}
function legaDopoTrasferimento212(p,club,ov){
  const _lgEffAT=((ov||{})[club.id])||club.lg;
  const newClub={...club,lg:_lgEffAT,isU18:false};
  const lc=CLUBS.filter(c=>!c.isU18&&((((ov||{})[c.id])||c.lg)===_lgEffAT));
  const lc2=CLUBS.filter(c=>c.nat===club.nat);
  const lcs=lc.length>=4?lc:lc2.length>=4?lc2:CLUBS.slice(0,16);
  const _s=(p.season||1);const seed=(_s*7919+_s*_s*31)%2147483647+hashStr(club.id||club.n||"x")*17;
  const newCalendarFull=generateSeasonCalendar(newClub,lcs,seed);
  const currentWeek=p.week||1;
  const _pastR74={};
  /* [giro 310 · PO-597, decisione PO 21/11 «motore della simulazione»] LE GIORNATE PASSATE SI GIOCANO, NON SI INVENTANO. Prima lo
     «stampo» qui sotto dava tre soli punteggi (2-0/1-1/0-1) scelti da un hash quasi lineare nella giornata: sette «N 1-1» di fila,
     poi otto «V 2-0», e in trasferta il risultato scritto al rovescio (misurato al giro 309: striscia di esiti identici media 10,1
     contro 3,4 attesi, 7.041 vittorie su 14.035 mostrate «V 0-2»). Ora ogni giornata gia' passata la gioca il motore della
     simulazione con lo stesso seme della Simula (standingsSeed(club,stagione,settimana)+giornata·31+1), senza l'eroe (non c'era:
     nessun bonus OVR), con homeScore = gol del club come ovunque; la classifica usa quei risultati e il seme di lega del gioco.
     L'anteprima dell'offerta (PO-212) chiama questa stessa funzione: per non rigiocare 17 partite a ogni disegno il risultato si
     tiene in una piccola memoria per (club, lega, stagione, settimana, spostamenti di prestigio). Rosso __CPM_NO_G310A = lo stampo. */
  const _g310A=!(typeof window!=='undefined'&&window.__CPM_NO_G310A);
  if(_g310A){
    const _sh=p.clubPrestigeShifts||{};const _ck310=[newClub.id||newClub.n,_lgEffAT,p.season||1,currentWeek,JSON.stringify(_sh)].join("|");
    const _M=(legaDopoTrasferimento212._m310=legaDopoTrasferimento212._m310||new Map());
    let _hit=_M.get(_ck310);
    if(!_hit){const _t0=(typeof performance!=='undefined')?performance.now():0;const _R={};
      newCalendarFull.forEach(e=>{if(e.week<currentWeek&&!e.type){
        const _opp=lcs.find(c=>c.id===e.opponentId)||{id:e.opponentId,n:e.opponentName,p:65};
        const _sd=(standingsSeed(newClub.id||newClub.n,p.season,e.week)+(e.matchday||0)*31+1)>>>0;
        const _sm=simulateMatch(newClub,_opp,65,e.isHome!==false,_sd,_sh,{motore:true});
        _R[e.matchday]={won:_sm.won,drew:_sm.drew,homeScore:_sm.homeScore,awayScore:_sm.awayScore};}});
      _hit={R:_R,ms:Math.round(((typeof performance!=='undefined')?performance.now():0)-_t0)};_M.set(_ck310,_hit);if(_M.size>12)_M.delete(_M.keys().next().value);
      if(typeof window!=='undefined'){try{window.__CPM_G310A_MS=_hit.ms;}catch(_e){}}}
    Object.assign(_pastR74,_hit.R);
  }
  const _conv919=partiteConvocato919(p,newClub,newCalendarFull,currentWeek);/* [giro 919] */
  if(!_g310A)newCalendarFull.forEach(e=>{if(e.week<currentWeek&&!e.type){
    const _pOpp=lcs.find(c=>c.id===e.opponentId)||{p:65};
    const _diff=(newClub.p||70)-(_pOpp.p||65);
    const _wp=Math.max(0.05,Math.min(0.72,0.33+_diff*0.004));
    const _hr=Math.abs(hashStr(String(seed)+"_"+e.matchday))%100/100;
    _pastR74[e.matchday]=_hr<_wp?{won:true,drew:false,homeScore:2,awayScore:0}:_hr<_wp+0.27?{won:false,drew:true,homeScore:1,awayScore:1}:{won:false,drew:false,homeScore:0,awayScore:1};
  }});
  Object.assign(_pastR74,_conv919);/* [giro 919] la giornata giocata da convocato porta il suo risultato (anche nel ramo del motore) */
  const newCalendar=newCalendarFull.map(e=>{
    if(e.week>=currentWeek)return e;
    const _r=_pastR74[e.matchday]||{won:false,drew:true,homeScore:0,awayScore:0};
    const _disp=(e.isHome||_g310A)?_r:{..._r,homeScore:_r.awayScore,awayScore:_r.homeScore};/* [giro 310] col motore homeScore e' gia' il club: mai rovesciato */
    return{...e,played:true,result:{..._disp,simulated:true}};
  });
  let newStandings=initStandings(lcs);
  /* [giro 633 · PO-806, PO 05/12 «Qualcuno mente!»] IN UN'ALTRA LEGA SI ENTRA NELLA CLASSIFICA CHE C'E'. Prima la lega del club nuovo veniva
     RIGIOCATA da capo con un altro motore: l'offerta di LGI (Liga Belga) diceva «1ª su 18, 38 punti, 19 giocate» mentre la Classifica
     della stessa lega, nella stessa schermata del gioco, diceva LGI 10ª con 29 punti, e dopo la firma restava la classifica inventata.
     Ora, se la lega e' un'altra e il club ci sta davvero, la classifica e' quella del mondo (calcWorldStandings, la stessa della
     Classifica) e le giornate passate del calendario del club portano i SUOI gol giornata per giornata (stessa somma della sua riga;
     gli avversari del calendario restano quelli del calendario). Anteprima e firma passano entrambe da qui (PO-212). Rosso __CPM_NO_G633. */
  const _lgMio633=p.club?(((ov||{})[p.club.id])||p.club.lg):null;
  const _tr633={id:newClub.id,sett925:{}};
  const _mondo633=(!_no633()&&lc.length>=4&&lcs===lc&&_lgEffAT!==_lgMio633&&typeof calcWorldStandings==='function')?calcWorldStandings(_lgEffAT,p.season||1,currentWeek,ov||{},_tr633):null;
  const _pass633=newCalendarFull.filter(e=>!e.type&&e.week<currentWeek).sort((x,y)=>(x.matchday||0)-(y.matchday||0));
  /* [giro 927 · PO-1123] TUTTE LE GIORNATE PASSATE CONTRO L'AVVERSARIO DEL CALENDARIO. Il giro 925 riaccoppiava la settimana del mondo
     solo per le giornate giocate da convocato: nelle altre il club nuovo aveva in calendario un avversario (B) e in classifica la partita
     del mondo contro un altro (W). Ora ogni giornata passata si riaccoppia con lo stesso schema: club-W e B-X diventano club-B (il
     risultato del calendario: quello giocato da convocato o, se no, i gol del club nel mondo) e W-X (W tiene i gol che aveva segnato al
     club, X quelli che aveva segnato a B). La classifica si ricostruisce da zero partita per partita (resta in pari; STAB-12: si
     riconcilia, non si azzera). Lega dispari: se B riposava riposa W; se il club riposava (B-X) riposa X e la partita club-B prende il
     risultato del motore della giornata (giro 310), cosi' il ramo del mondo vale anche quando il club nel mondo ha riposato (prima si
     cadeva nel ramo del motore). Il numero totale di partite giocate resta quello del mondo. Testimone window.__CPM_G927.
     Rosso __CPM_NO_G927 (o __CPM_NO_G925) = giro 925. */
  const _no927=typeof window!=='undefined'&&!!(window.__CPM_NO_G927||window.__CPM_NO_G925);
  const _ids927=new Set(lcs.map(c=>c.id));
  if(!_no927&&_mondo633&&_mondo633.length===lcs.length&&_pass633.every(e=>Array.isArray(_tr633.sett925[e.matchday])&&_ids927.has(e.opponentId)&&e.opponentId!==newClub.id)){
    const C=newClub.id;const _R633={};const _md927=new Set(_pass633.map(e=>e.matchday));
    const _row927=new Map(lcs.map(c=>[c.id,{...c,played:0,wins:0,draws:0,losses:0,gf:0,ga:0,gd:0,pts:0}]));
    const _gioca927=(id,f,s)=>{const r=_row927.get(id);if(!r)return;r.played++;r.gf+=f;r.ga+=s;if(f>s){r.wins++;r.pts+=3;}else if(f===s){r.draws++;r.pts++;}else r.losses++;};
    const _t927={giornate:_pass633.length,diverse:0,riposoB:0,riposoClub:0,convocato:0};
    for(const w of Object.keys(_tr633.sett925))if(!_md927.has(+w))for(const m of _tr633.sett925[w]){_gioca927(m.h,m.hG,m.aG);_gioca927(m.a,m.aG,m.hG);}
    for(const e of _pass633){
      const sw=_tr633.sett925[e.matchday];const B=e.opponentId;
      const cm=sw.find(m=>m.h===C||m.a===C)||null;const bm=sw.find(m=>m.h===B||m.a===B)||null;
      const r=cm?(cm.h===C?{f:cm.hG,s:cm.aG,W:cm.a}:{f:cm.aG,s:cm.hG,W:cm.h}):null;
      const v=_conv919[e.matchday]||(r?{won:r.f>r.s,drew:r.f===r.s,homeScore:r.f,awayScore:r.s}:(_pastR74[e.matchday]||{won:false,drew:true,homeScore:0,awayScore:0}));
      if(_conv919[e.matchday])_t927.convocato++;
      _R633[e.matchday]=v;const f1=v.homeScore|0,s1=v.awayScore|0;
      _gioca927(C,f1,s1);_gioca927(B,s1,f1);
      if(cm&&bm&&cm!==bm){const X=bm.h===B?bm.a:bm.h;const xg=bm.h===B?bm.aG:bm.hG;_gioca927(r.W,r.s,xg);_gioca927(X,xg,r.s);_t927.diverse++;}
      else if(cm&&!bm){_t927.diverse++;_t927.riposoB++;}/* B riposava: riposa W */
      else if(!cm&&bm){_t927.diverse++;_t927.riposoClub++;}/* il club riposava: riposa X */
      for(const m of sw){if(m===cm||m===bm)continue;_gioca927(m.h,m.hG,m.aG);_gioca927(m.a,m.aG,m.hG);}
    }
    const _st927=lcs.map(c=>{const r=_row927.get(c.id);r.gd=r.gf-r.ga;return r;});
    const _cal927=newCalendarFull.map(e=>(e.week>=currentWeek||e.type||!_R633[e.matchday])?e:{...e,played:true,result:{..._R633[e.matchday],simulated:true}});
    try{if(typeof window!=='undefined'){window.__CPM_G633={lega:_lgEffAT,giornate:_pass633.length,fonte:'mondo'};window.__CPM_G927=_t927;}}catch(_e){}
    return{lgEff:_lgEffAT,newClub,lcs,seed,newCalendarFull,newCalendar:_cal927,newStandings:ordinaClassifica259(_st927,(a,b)=>b.pts-a.pts||b.gd-a.gd||b.gf-a.gf),pastR:_R633,mondo633:true};
  }
  if(_mondo633&&_mondo633.length===lcs.length&&_tr633.ris&&_tr633.ris.length===_pass633.length){
    const _R633={};_pass633.forEach((e,k)=>{const r=_tr633.ris[k];_R633[e.matchday]={won:r.f>r.s,drew:r.f===r.s,homeScore:r.f,awayScore:r.s};});
    /* [giro 919] la giornata giocata da convocato sostituisce la partita che il mondo aveva giocato quella giornata: si toglie il
       risultato del mondo e si mette quello vero, sulla riga del club e su quella dell'avversario del mondo (la classifica resta in
       pari e ogni squadra ha le stesse partite giocate di prima; STAB-12: si riconcilia, non si azzera). */
    /* [giro 925 · PO-1120] IL RISULTATO VA SULLA RIGA DELL'AVVERSARIO VERO. Il giro 919 lo metteva sulla riga dell'avversario del mondo (W)
       di quella giornata: la riga dell'avversario affrontato davvero (B, quello del calendario) non conteneva la partita. Ora quella
       settimana del mondo si riaccoppia: le partite club-W e B-X diventano club-B (il risultato vero) e W-X, dove W e X tengono i gol
       che avevano segnato (W segna i gol che aveva segnato al club, X quelli che aveva segnato a B). Ogni squadra resta con le stesse
       partite giocate e la classifica in pari (gol fatti = gol subiti; STAB-12: si riconcilia, non si azzera). Se B quella settimana
       riposava (lega dispari), riposa W al suo posto. Se W e' gia' B, come il 919. Rosso __CPM_NO_G925 = giro 919. */
    const _no925=typeof window!=='undefined'&&!!window.__CPM_NO_G925;
    const _adj919=[];_pass633.forEach((e,k)=>{const v=_conv919[e.matchday];if(!v)return;const r=_tr633.ris[k];
      const B=e.opponentId;const _sw=(_tr633.sett925||{})[r.g]||[];
      const _bx=(_no925||r.avv===B||!lcs.some(c=>c.id===B))?null:_sw.find(m=>m.h===B||m.a===B);
      if(_no925||r.avv===B||!lcs.some(c=>c.id===B)){_adj919.push({id:newClub.id,f0:r.f,s0:r.s,f1:v.homeScore,s1:v.awayScore},{id:r.avv,f0:r.s,s0:r.f,f1:v.awayScore,s1:v.homeScore});}
      else if(_bx){const X=_bx.h===B?_bx.a:_bx.h;const bg=_bx.h===B?_bx.hG:_bx.aG,xg=_bx.h===B?_bx.aG:_bx.hG;
        _adj919.push({id:newClub.id,f0:r.f,s0:r.s,f1:v.homeScore,s1:v.awayScore},{id:B,f0:bg,s0:xg,f1:v.awayScore,s1:v.homeScore},
          {id:r.avv,f0:r.s,s0:r.f,f1:r.s,s1:xg},{id:X,f0:xg,s0:bg,f1:xg,s1:r.s});}
      else{_adj919.push({id:newClub.id,f0:r.f,s0:r.s,f1:v.homeScore,s1:v.awayScore},{id:B,f0:null,s0:null,f1:v.awayScore,s1:v.homeScore},{id:r.avv,f0:r.s,s0:r.f,f1:null,s1:null});}
      _R633[e.matchday]=v;});
    const _cal633=newCalendarFull.map(e=>(e.week>=currentWeek||e.type||!_R633[e.matchday])?e:{...e,played:true,result:{..._R633[e.matchday],simulated:true}});
    const _byId=new Map(_mondo633.map(r=>[r.id,r]));
    const _st633=lcs.map(c=>{const r=_byId.get(c.id);return{...c,played:r.played,wins:r.wins,draws:r.draws,losses:r.losses,gf:r.gf,ga:r.ga,gd:r.gd,pts:r.pts};});
    for(const a of _adj919){const row=_st633.find(r=>r.id===a.id);if(!row)continue;
      const esito=(f,s,k)=>{if(f>s){row.wins+=k;row.pts+=3*k;}else if(f===s){row.draws+=k;row.pts+=k;}else row.losses+=k;};
      if(a.f0!=null){esito(a.f0,a.s0,-1);row.gf-=a.f0;row.ga-=a.s0;row.played--;}if(a.f1!=null){esito(a.f1,a.s1,1);row.gf+=a.f1;row.ga+=a.s1;row.played++;}row.gd=row.gf-row.ga;}
    try{if(typeof window!=='undefined')window.__CPM_G633={lega:_lgEffAT,giornate:_pass633.length,fonte:'mondo'};}catch(_e){}
    return{lgEff:_lgEffAT,newClub,lcs,seed,newCalendarFull,newCalendar:_cal633,newStandings:ordinaClassifica259(_st633,(a,b)=>b.pts-a.pts||b.gd-a.gd||b.gf-a.gf),pastR:_R633,mondo633:true};
  }
  if(currentWeek>1){
    const _pastMds=newCalendarFull.filter(e=>!e.type&&e.week<currentWeek);
    for(const _pmd of _pastMds){
      const _simR=_pastR74[_pmd.matchday]||{won:false,drew:true,homeScore:0,awayScore:0};
      newStandings=updateStandings(newStandings,newClub.id,_simR,p.clubPrestigeShifts||{},{opponentId:_pmd.opponentId,seed:_g310A?standingsSeed(newClub.id||newClub.n,p.season,_pmd.week):(hashStr(String(seed)+"_"+_pmd.matchday)>>>0)});/* [giro 310] il seme di lega del gioco */
    }
  }
  return{lgEff:_lgEffAT,newClub,lcs,seed,newCalendarFull,newCalendar,newStandings,pastR:_pastR74};
}
/* [7.999.103 collaudo PO 01/10 «Dov'e' la verita'? ... Gravissimo bug che ci portiamo avanti da tempo» — salvataggio S.12 del PO]
   LE GIORNATE MANCATE SI RECUPERANO, NON SI NASCONDONO. Misurato sul salvataggio: durante l'Europeo la settimana e' passata dalla 21
   alla 28 e le sette giornate di campionato di quelle settimane (19-25) non sono state ne' giocate ne' simulate. Poi la rete (H) del
   rilevatore unico (src/18 _isStaleMd: «in classifica hai giocato N partite, quindi la giornata N e' gia' giocata») le ha dichiarate
   stantie una alla volta, una per ogni partita vera giocata dopo, e la bonifica 7.418 le ha segnate giocate SENZA risultato: classifica
   ferma a 26 per tutte e 18 le squadre, calendario alla 34a. Qui: una giornata di LEGA di una settimana gia' passata, senza risultato,
   che l'eroe non ha giocato (nessuna voce nello storico per settimana+avversario) e che non e' un doppione (isStale), si SIMULA col
   seme che usa la Simula (standingsSeed+giornata) e si conta in classifica — e' l'invariante «avanzando oltre una settimana con una
   gara non giocata, la si auto-risolve». Ripara anche i salvataggi gia' colpiti (voci healed418 senza risultato). Ritorna null se
   non c'e' nulla da recuperare. Rosso __CPM_NO103 (lo spegne il chiamante). */
/* [7.999.106 — ipotesi dell'audit PO-182 verificata nel codice] L'AVVERSARIO SI CERCA NEL CALENDARIO, NON SOLO NELLA LEGA RICALCOLATA.
   getLeagueClubs puo' non coincidere con la lega della stagione (7.999.102: promozioni/retrocessioni accumulate): se l'avversario della
   giornata non c'e', doAdvanceWeek avanzava la settimana SENZA simulare, simulateAndAdvance simulava contro un club PESCATO A CASO e
   perfino la partita dal vivo partiva contro un avversario a caso. Ordine: lega ricalcolata (id, nome) → archivio CLUBS (id, nome) →
   riga di classifica. null se il club non esiste da nessuna parte (allora il chiamante decide). Rosso __CPM_NO_AVV106 = solo lega. */
function avversarioDiGiornata(lc,md,p){if(!md)return null;const L=lc||[];
  const a=L.find(c=>c.id===md.opponentId)||L.find(c=>c.n===md.opponentName);if(a)return a;
  if(typeof window!=='undefined'&&window.__CPM_NO_AVV106)return null;
  const C=(typeof CLUBS!=='undefined')?CLUBS:[];
  return C.find(c=>c.id===md.opponentId&&!c.isU18)||C.find(c=>c.n===md.opponentName&&!c.isU18)||C.find(c=>c.id===md.opponentId)||((p&&p.standings)||[]).find(r=>r&&(r.id===md.opponentId||r.n===md.opponentName))||null;}
function recuperaGiornateMancate(p,isStale){try{
  if(!p||!p.club||!(p.standings||[]).length)return null;
  const myId=p.club.id||p.club.n;const sn=p.season||1;const wk=p.week||1;
  if(!(p.standings||[]).some(r=>r&&(r.id===myId||r.n===p.club.n)))return null;
  const H=(p.matchHistory||[]).filter(h=>h&&!h.cup&&!h.euro&&!h.national&&(h.season||1)===sn);
  const daMe=m=>H.some(h=>(h.week||0)===(m.week||0)&&h.opponent===m.opponentName);
  const cand=(p.calendar||[]).filter(m=>m&&!m.type&&m.matchday!=null&&(m.week||0)<wk&&!m.result&&!daMe(m)&&(m.played?!!m.healed418:!(isStale&&isStale(p,m)))).sort((a,b)=>(a.matchday||0)-(b.matchday||0));
  if(!cand.length)return null;
  /* [giro 321 PO-349, trovato dal giro 145] UNA GIORNATA NON SI CONTA DUE VOLTE. Con la classifica avanti rispetto al calendario
     (calendario assente e rigenerato dalla migrazione, o giornate contate ma mai segnate) la regola (H) di _isStaleMd ritira le
     giornate «gia' contate» (healed418) e qui venivano risimulate e contate di nuovo: misurato 10 → 20 giocate alla settimana 12 di
     un girone da 34, e poi la (H) ritirava anche la giornata 11 mai giocata. Le giornate da recuperare sono al massimo quelle passate
     (settimana < corrente) che la classifica dell'eroe non conta ancora. Testimone window.__CPM_G321. Rosso __CPM_NO_G321 = 7.999.202. */
  if(!(typeof window!=='undefined'&&window.__CPM_NO_G321)){
    const _me321=(p.standings||[]).find(r=>r&&(r.id===myId||r.n===p.club.n));
    const _pas321=(p.calendar||[]).filter(m=>m&&!m.type&&m.matchday!=null&&(m.week||0)<wk).length;
    const _max321=Math.max(0,_pas321-((_me321&&_me321.played)|0));
    try{if(typeof window!=='undefined')window.__CPM_G321={cand:cand.length,passate:_pas321,contate:(_me321&&_me321.played)|0,max:_max321};}catch(_e){}
    if(cand.length>_max321)cand.splice(_max321);
    if(!cand.length)return null;}
  const sh=p.clubPrestigeShifts||{};let st=p.standings;const ris={};const voci=[];
  for(const m of cand){
    const opp=(typeof CLUBS!=='undefined'&&CLUBS.find(c=>c.id===m.opponentId))||(p.standings||[]).find(r=>r&&r.id===m.opponentId)||(typeof CLUBS!=='undefined'&&CLUBS.find(c=>c.n===m.opponentName));
    if(!opp)continue;
    const sd=standingsSeed(myId,sn,m.week);
    const sim=simulateMatch(p.club,opp,p.ovr||65,m.isHome,(sd+(m.matchday||0)*31+1)>>>0,sh,{motore:true,stileEroe:(typeof stileMotore==='function'?stileMotore(p):null),stile:(p.coach&&p.coach.style)||null});
    const r={homeScore:sim.homeScore,awayScore:sim.awayScore,won:sim.won,drew:sim.drew};
    st=updateStandings(st,myId,r,sh,{opponentId:m.opponentId||opp.id,seed:sd});
    ris[m.matchday]=r;voci.push({matchday:m.matchday,week:m.week,opp:m.opponentName,r});}
  if(!voci.length)return null;
  const calendar=(p.calendar||[]).map(m=>(m&&!m.type&&ris[m.matchday]&&!m.result)?(({healed418,...k})=>({...k,played:true,result:ris[m.matchday],simulated:true,recupero103:true}))(m):m);
  return{calendar,standings:st,voci};
}catch(_e){return null;}}
// Sprint 46 — World League ecosystem: deterministic week-by-week standings for all leagues
// Seeded xorshift32 PRNG: same seed → same sequence, no Math.random()
function seededRng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
// Poisson goals with external RNG (same lambda logic as updateStandings / poissonGoals)
function seededPoissonGoals(lambda,rng){const L=Math.exp(-Math.min(lambda,6));let k=0,p=1;do{k++;p*=rng();}while(p>L&&k<9);return Math.max(0,k-1);}
// Compute world league standings deterministically for (lg, season, currentWeek)
// Calling twice with same args always returns identical result — safe to compute on-demand
/* [giro 633 · PO-806, PO 05/12 «Qualcuno mente!»] IL MONDO GIOCA COL RITMO DEL CALENDARIO. La classifica delle altre leghe giocava una
   giornata OGNI settimana, compresa quella in corso: alla settimana 22 la Liga Belga diceva 22 giocate mentre il calendario vero
   (generateSeasonCalendar: soste dopo le giornate di indice _CAL_BREAKS) ne ha passate 19, e la tua lega ne mostrava 19. Qui:
   giornate di lega con settimana < currentWeek, lo stesso conto del calendario; oltre la 38 (fine stagione) tutte. Rosso
   __CPM_NO_G633 = una giornata per settimana come prima. */
function giornatePassate633(nClubs,currentWeek){const md=nClubs>1?2*(nClubs-1):38;if((currentWeek||1)>38)return md;
  let k=0,week=1;for(let i=0;i<md&&week<=38;i++){if(week<(currentWeek||1))k++;week+=1+(_CAL_BREAKS.has(i)?1:0);}return k;}
function _no633(){return typeof window!=='undefined'&&!!window.__CPM_NO_G633;}
function calcWorldStandings(lg,season,currentWeek,overrides,traccia){
  // [6.98.0 collaudo PO «Serie B sbagliata! siamo saliti insieme a Doria e Cremona»] la lega EFFETTIVA di un club
  //   rispetta gli spostamenti promozione/retrocessione (player.leagueOverrides) — prima leggeva il campo lg
  //   STATICO: i club promossi comparivano in DUE classifiche (nella vecchia lega e nella nuova).
  const _ov=overrides||{};
  const clubs=CLUBS.filter(c=>((_ov[c.id])||c.lg)===lg&&!c.isU18);
  if(clubs.length<2)return[];
  const st=clubs.map(c=>({...c,played:0,wins:0,draws:0,losses:0,gf:0,ga:0,gd:0,pts:0}));
  const lgH=hashStr(lg)>>>0;
  const _mxW=clubs.length>1?2*(clubs.length-1):38;/* [7.162.0 super-test CAL-F4] cap double-round-robin: il tab Classifica mostrava le ALTRE leghe a G=38 mentre la tua chiude a 34 */
  const wMax=_no633()?Math.min(currentWeek||1,38,_mxW):Math.min(giornatePassate633(clubs.length,currentWeek),_mxW);
  const _tr633=(traccia&&traccia.id)?(traccia.ris=[]):null;/* [giro 633] i risultati di un club, giornata per giornata (legaDopoTrasferimento212) */
  for(let w=1;w<=wMax;w++){
    const rng=seededRng((lgH+season*100003+w*9973)>>>0);
    // Fisher-Yates shuffle with seeded rng to get this week's pairings
    const ord=clubs.map((_,i)=>i);
    for(let i=ord.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]];}
    for(let i=0;i+1<ord.length;i+=2){
      const h=st[ord[i]],a=st[ord[i+1]];
      const pd=clamp(((h.p||50)-(a.p||50))/30,-1,1);
      const lH=clamp(1.40+pd*1.00,0.3,2.6),lA=clamp(1.22-pd*0.85,0.25,2.4);// [5.97.0] allineato a updateStandings
      const hG=seededPoissonGoals(lH,rng),aG=seededPoissonGoals(lA,rng);
      h.played++;a.played++;h.gf+=hG;h.ga+=aG;h.gd=h.gf-h.ga;
      a.gf+=aG;a.ga+=hG;a.gd=a.gf-a.ga;
      if(_tr633){if(h.id===traccia.id)_tr633.push({g:w,f:hG,s:aG,casa:true,avv:a.id});else if(a.id===traccia.id)_tr633.push({g:w,f:aG,s:hG,casa:false,avv:h.id});}
      if(_tr633&&traccia.sett925)(traccia.sett925[w]=traccia.sett925[w]||[]).push({h:h.id,a:a.id,hG,aG});/* [giro 925] tutte le partite della settimana */
      if(hG>aG){h.wins++;h.pts+=3;a.losses++;}
      else if(hG<aG){a.wins++;a.pts+=3;h.losses++;}
      else{h.draws++;h.pts++;a.draws++;a.pts++;}
    }
  }
  return[...st].sort((a,b)=>b.pts-a.pts||b.gd-a.gd||b.gf-a.gf);
}
/* [giro 259 · dubbio 4 del giro 253] UN SOLO ORDINE DELLA CLASSIFICA: punti, differenza reti, gol fatti, poi l'ordine in cui la
   classifica e' salvata (quello della tabella principale: sort stabile). Ogni schermata che dice una posizione passa da qui:
   prima c'erano 36 ordinamenti con spareggi diversi (alcuni senza i gol fatti, alcuni solo i punti), e a pari punti e pari
   differenza reti due schermate potevano dire due posizioni. Rosso __CPM_NO_G259 = ogni sito col suo ordinamento di prima
   (passato come secondo argomento) e la tabella principale nell'ordine salvato. Guardiano classifica-259. */
function _no259(){return typeof window!=="undefined"&&!!window.__CPM_NO_G259;}
function ordinaClassifica259(st,vecchio){const a=(Array.isArray(st)?st:[]).filter(Boolean);
  if(_no259())return vecchio?a.sort(vecchio):a;
  return a.sort((x,y)=>((y.pts||0)-(x.pts||0))||(((y.gf||0)-(y.ga||0))-((x.gf||0)-(x.ga||0)))||((y.gf||0)-(x.gf||0)));}
