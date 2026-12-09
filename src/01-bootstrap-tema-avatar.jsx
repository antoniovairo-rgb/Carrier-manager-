/* ========================================================================
 * KORWARD ELITE — frammento n° 01  (dei 21, numerati da 00 a 20)
 * src/01-bootstrap-tema-avatar.jsx
 *
 * BOOTSTRAP · TEMA · AVATAR
 *
 * Alias React/THREE, i flag di test da querystring (_SIT_TEST, _CPM_TEST, _CPM_*),
 * il tema unico TINTE + TH (tappa V2 4: niente piu' chiaro/scuro), i token FS/FW/SP/RAD/MO, il catalogo AVATARS
 * e i volti NPC, i componenti AvatarSVG / NpcFace / NpcFaceCoach /
 * Player3DViewer, EmoText, TeamBadge e le utility di nome/cognome.
 *
 * ----------------------------------------------------------------------
 * RIGHE DELL'ORIGINALE: 278-739   ·   462 righe di 41427
 * La prima riga dopo questa intestazione è la riga 278 di CARRIER-MANAGER-AV.html.
 * CONVERSIONE: riga N di questo file  =  riga N + 253 del file generato.
 *
 * NON si modifica CARRIER-MANAGER-AV.html: è GENERATO. Si modifica QUESTO file,
 * poi si esegue `node tools/build-src.mjs`. La prova che nulla è cambiato per
 * sbaglio è `node tools/check-src.mjs`: il ricomposto deve essere identico byte
 * per byte. La riga qui sotto chiude l'intestazione — la build taglia tutto fino
 * a essa compresa, ed è per questo che il risultato torna identico.
 * ========================================================================
 */
/* CMAV-SRC-HEADER-END */
const React=window.React;const ReactDOM=window.ReactDOM;const THREE=window.THREE;
const{useState,useEffect,useRef,useCallback}=React;
const _SIT_TEST=(typeof window!=='undefined')&&!window.__CPM_STORE_BUILD&&/[?&]sit=\d/.test((window.location&&window.location.search)||"");// [5.85.0 ARC-5] test-mode SPENTO nella build store// 5.43.1 Situation Test Mode: blocca la fine-partita così il match resta vivo nell'highlight forzato (mai attivo in gioco normale)
const _CPM_TEST=(typeof window!=='undefined')&&!window.__CPM_STORE_BUILD&&/[?&]cpmtest=1\b/.test((window.location&&window.location.search)||"");// [5.85.0 ARC-5]// gate visivo (?cpmtest=1): il gate forza le situation e valida l'AI off-ball → il read-freeze d'avvio highlight (presentazione) è disattivato qui per non mascherare la liveness; in gioco normale è attivo.
/* [giro 155 · bassi del collaudo 177 verificati nel giro 140] UN interruttore rosso per tutte le correzioni del giro:
   window.__CPM_NO_G155 le spegne tutte, window.__CPM_NO_G155_<codice> (B1, B2, B3, B6, B8, B10, B11, B12, B13, D9, D10, D14,
   D15, D17, D21, L358, T359) una sola. Guardiano: npm run bassi-155. */
/* [giro 159] interruttore rosso dei seguiti del 155 (decisioni PO 11/11): __CPM_NO_G159 tutto, __CPM_NO_G159_<voce> una sola voce (L358 T359 B4 D9 B11). */
function _g159(k){try{return typeof window!=="undefined"&&!!(window.__CPM_NO_G159||(k&&window["__CPM_NO_G159_"+k]));}catch(_e){return false;}}
function _g155(k){try{return typeof window!=="undefined"&&!!(window.__CPM_NO_G155||(k&&window["__CPM_NO_G155_"+k]));}catch(_e){return false;}}
// Polish P1 (5.55.0): guardia pallonetto — il motore non deve rendere un scavetto sopra un portiere FERMO
//   (coerente solo in 1v1 / uscita GK o se il giocatore lo sceglie esplicitamente). Default ON; ?cpmchip=0 lo spegne.
const _CPM_CHIP_GUARD=!((typeof window!=='undefined')&&/[?&]cpmchip=0\b/.test((window.location&&window.location.search)||""));
// Polish P2 (5.55.0): anti foot-slide — oltre la saturazione del blend di corsa, la cadenza del passo GLB
//   continua a salire con la velocità reale (in conduzione veloce i piedi non "pattinano"). GLB-only, bounded. ?cpmcarry=0 lo spegne.
const _CPM_CARRY=!((typeof window!=='undefined')&&/[?&]cpmcarry=0\b/.test((window.location&&window.location.search)||""));
// cpmadapt (5.58.0): IA off-ball ADATTIVA — la difesa "si aspetta" lo schema ripetuto e ombreggia verso la fascia più
//   attaccata dall'Eroe (Manifesto Cap.4.12). Sottile, deterministico, bounded (±4u di y). Default ON; ?cpmadapt=0 lo spegne.
const _CPM_ADAPT=!((typeof window!=='undefined')&&/[?&]cpmadapt=0\b/.test((window.location&&window.location.search)||""));
// cpmface (5.60.0): ammorbidisce il VOLTO CH38 — riduce il rilievo del normal map (fronte corrucciata) e alza il floor
//   di luce (ombre meno dure) → il volto scansionato sembra meno "arrabbiato/severo". L'espressione dipinta è bakata
//   e NON modificabile a runtime (0 morph target); questo agisce solo su rilievo/ombre. Default ON; ?cpmface=0 lo spegne.
const _CPM_FACESOFT=!((typeof window!=='undefined')&&/[?&]cpmface=0\b/.test((window.location&&window.location.search)||""));
// cpmstage (5.61.0): STAGING del PRIMO POSIZIONAMENTO degli highlight — all'avvio di un HL la scena deve MOSTRARE i
//   giocatori che l'azione presuppone (un compagno avanti per i lanci; un avversario portatore + un compagno vicino
//   per i raddoppi difensivi) invece di lasciare l'Eroe solo. Deterministico, bounded, solo durante l'HL. ?cpmstage=0 spegne.
const _CPM_STAGE=!((typeof window!=='undefined')&&/[?&]cpmstage=0\b/.test((window.location&&window.location.search)||""));
// cpmidle (5.63.0): l'EROE da fermo (senza palla) deve stare in POSIZIONE D'ATTESA, non "palleggiare". La clip idle GLB anima
//   molto gambe/piedi → a fermo legge come palleggio; qui la rallentiamo (weight-shift calmo) + dead-zone sulla velocità
//   (il micro-jitter del target non fa più entrare la corsa "marcia sul posto"). ?cpmidle=0 spegne.
const _CPM_IDLE=!((typeof window!=='undefined')&&/[?&]cpmidle=0\b/.test((window.location&&window.location.search)||""));

// [5.94.0 ARC-1b] VISUAL-TEST DETERMINISM senza monkey-patch: Math.random NON viene più sostituito.
//   Il determinismo del setup è ora una proprietà del CODICE DI GIOCO — i core helper rng/pick/wPick
//   usano uno stream interno seedabile (definito accanto a loro, stessa formula mulberry32) pilotato da
//   __CPM_RESEED. Se una regressione introduce Math.random() nudo nel setup path, il check `determinism`
//   del gate ora FALLISCE (prima il patch globale lo mascherava → check tautologico, audit ARC-1).
//   Qui solo un buffer pre-boot per chi chiama __CPM_RESEED prima del game code.
if(typeof window!=='undefined'&&!window.__CPM_STORE_BUILD&&/[?&]cpmtest=1\b/.test(window.location.search||"")){
  window.__CPM_RESEED=function(n){window.__CPM_RESEED_PENDING=n;};
  window.__CPM_FROZEN=false; // il render loop del match usa dt=0 quando true → frame statico deterministico
}

/* ========================================
   IL TEMA DEL GIOCO — «Notte da stadio»
======================================== */
/* [PO-302 tappa 4 · decisione PO 03/11 «La grafica deve essere unica, meno manutenzione»] UN SOLO TEMA, UN SOLO ASPETTO.
   Fino alla tappa 3 qui vivevano quattro tavolozze (TH chiaro, TH_LIGHT_ORIG, TH_DARK, TH_V2) e un interruttore
   (__CPM_NO_V2) che riportava la grafica della 178; ogni schermata portava due rami (TH.v2 ? nuovo : vecchio). Ora i
   token sotto sono i SOLI token: TINTE e' la tavolozza delle tavole docs/design/grafica-v2 (LEGGIMI.md) e TH ne deriva
   tutto il resto (le varianti semantiche scure tarate nel G1.7 restano quelle). Nessun selettore di tema: la vecchia
   preferenza «cpm-dark» di un salvataggio non e' piu' letta e non serve migrarla (vive in localStorage, non nel save).
   Contrasti misurati (WCAG): #9aa3b2 su #1a1e27 6,6:1 · faint #8f98a8 su #262b37 4,9:1 · #f4f1ea su #0d0f14 17:1.
   I bordi sono in esadecimale (non rgba) perche' molte card ci appendono un'alfa («+"55"»). */
const TINTE={bg:"#0d0f14",sup:"#1a1e27",inc:"#11141b",tasto:"#262b37",bordo:"#262a33",testo:"#f4f1ea",sec:"#9aa3b2",
  oro:"#e8b44a",verde:"#4ade80",giallo:"#fbbf24",rosso:"#f87171",blu:"#60a5fa",anello:"#2a2f3b",
  oroCornice:"linear-gradient(145deg,#fbe7a1 0%,#e8b44a 35%,#9c6a12 65%,#f5d27a 100%)",
  argCornice:"linear-gradient(145deg,#ffffff 0%,#cbd5e1 40%,#64748b 70%,#e2e8f0 100%)"};
/* IL BANCO DI PROVA PUO' ALTERARE I TOKEN, IL GIOCO NO. Solo sotto ?cpmtest=1 (mai nella build dello store) una sonda puo'
   impostare window.__CPM_TEMA_PROVA={tinte:{...},th:{...}} con page.addInitScript prima del caricamento: i valori
   sostituiscono quelli qui sopra PRIMA che TH ne derivi. E' il braccio rosso dei guardiani grafici (grafica-v2,
   momenti-v2, partita-v2, simula-v2, patrimonio-303): un token a basso contrasto deve farli cadere. */
const _temaProva=(typeof window!=='undefined'&&!window.__CPM_STORE_BUILD&&/[?&]cpmtest=1\b/.test(window.location.search||"")&&window.__CPM_TEMA_PROVA)?window.__CPM_TEMA_PROVA:null;
if(_temaProva&&_temaProva.tinte){try{Object.assign(TINTE,_temaProva.tinte);}catch(_e){}}
/* [giro 160 D20] il banco puo' anche alterare la scala FS (chiave fs) e spegnere le correzioni del giro (chiave noG160): e' il braccio
   rosso del guardiano testo-160, sempre solo sotto ?cpmtest=1. Nessun secondo tema: si tocca un token, come per TINTE. */
const _noG160=()=>!!(_temaProva&&_temaProva.noG160);
const TH = {
  bg:TINTE.bg,bgGrad:TINTE.bg,card:TINTE.sup,cardBorder:TINTE.bordo,shadow:"0 2px 12px rgba(0,0,0,0.45)",
  text:TINTE.testo,muted:TINTE.sec,faint:"#8f98a8",navBg:TINTE.sup,
  primary:"#8e1f33",primaryDk:"#6a1326",brandText:(typeof window!=='undefined'&&window.__CPM_NO_G108_21)?"#ee9aaa":TINTE.oro/* [giro 108 G180-21] il rosa della V1 (#ee9aaa) restava come colore di testo in 24 schermate: diventa l'oro del tema. Rosso __CPM_NO_G108_21 */,accentText:"#a78bfa",
  success:TINTE.verde,danger:TINTE.rosso,warning:TINTE.giallo,gold:TINTE.oro,goldText:TINTE.oro,accent:"#a78bfa",
  surface2:TINTE.inc,surface3:TINTE.sup/* come nel tema chiaro, dove surface3 coincide con la card: le card che lo usano restano neutre (home-066 F1) */,divider:"#2a2f3b",track:"#2a2f3b",scrim:"rgba(0,0,0,0.66)",scrimForte:"rgba(0,0,0,0.82)"/* [giro 150 PO-352] il velo delle finestre su PC e tablet (da 768 px): la home sotto non si legge piu' */,
  cardBg:TINTE.inc,border:"#2a2f3b",
  el1:"0 2px 12px rgba(0,0,0,0.45)",el2:"0 4px 16px rgba(0,0,0,0.5)",el3:"0 12px 48px rgba(0,0,0,0.6)",
  primaryTint:"#2a1620",primaryBorder:"#4a2530",
  winFg:TINTE.verde,drawFg:TINTE.giallo,lossFg:TINTE.rosso,growth:TINTE.verde,regression:TINTE.rosso,energy:TINTE.blu,
  injury:TINTE.rosso,record:TINTE.oro,
  /* varianti semantiche scure (Sprint D, G1.7) e oro da festa (giro 23 PO-251): misurate sul fondo notte */
  bgBlue:"#16233b",bdBlue:"#1e3a5f",txBlue:"#93c5fd",
  bgGreen:"#102b1d",bdGreen:"#1d4d33",txGreen:"#86efac",
  bgRed:"#2c1518",bdRed:"#5b2530",txRed:"#fca5a5",
  bgAmber:"#2a1f0c",bdAmber:"#5a430f",txAmber:"#fcd34d",
  bgPurple:"#1d1733",bdPurple:"#3b2a63",txPurple:"#c4b5fd",
  festaGrad:"linear-gradient(135deg,#ffe08a,#f5c542 45%,#c98a1a)",festaInk:"#2a1a02",festaGlow:"rgba(245,197,66,0.45)",goldGrad:"linear-gradient(135deg,#f6c04b,#d4922a)",
  winBg:"#12321f",winBd:"#1d4d33",drawBg:"#2c2410",drawBd:"#4a3a12",lossBg:"#331519",lossBd:"#5b2530",suspension:"#fb923c"};
if(_temaProva&&_temaProva.th){try{Object.assign(TH,_temaProva.th);}catch(_e){}}

/* [7.944 C4.1 — I COLORI DEI CLUB SONO DATI, E I DATI NON SANNO CHE E' NOTTE.]
   Misurato con la griglia mobile a 412 px sul tema SCURO: i peggiori contrasti della schermata non
   vengono dal tema ma dai colori di SQUADRA disegnati come testo — #8e1f33 su #1e293b = 1,67,
   #003399 su #1b2a44 = 1,32, cioe' sotto il terzo della soglia WCAG di 4,5. Un token non puo'
   risolverli: la tinta arriva dal database dei club, non dalla palette.
   Qui la tinta viene ALZATA finche' non e' leggibile sul fondo scuro, conservando la TONALITA'
   (il granata resta granata, il blu resta blu): e' la squadra che si riconosce, non il valore esatto.
   Nel tema chiaro non tocca niente e restituisce il colore ricevuto — nessun cambiamento possibile. */
function _lum944(h){h=String(h||'').trim();if(h[0]==='#')h=h.slice(1);
  if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
  if(h.length<6)return null;const v=[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255);
  if(v.some(isNaN))return null;
  const f=(c)=>c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4);
  return 0.2126*f(v[0])+0.7152*f(v[1])+0.0722*f(v[2]);}
function _rap944(a,b){const x=_lum944(a),y=_lum944(b);if(x==null||y==null)return 99;
  return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}
function _mix944(h,q){h=String(h||'').trim();if(h[0]==='#')h=h.slice(1);
  if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
  const v=[0,2,4].map(i=>parseInt(h.substr(i,2),16));if(v.some(isNaN))return '#'+h;
  return '#'+v.map(c=>Math.round(c+(255-c)*q).toString(16).padStart(2,'0')).join('');}
/* [giro 110 · PO-309] interruttore rosso di un difetto del collaudo 180: window.__CPM_NO_G110_<NN> = true riporta il comportamento della 181. */
function _g110(n){try{return !(typeof window!=='undefined'&&window['__CPM_NO_G110_'+n]);}catch(_e){return true;}}
function legCol944(col,fondo){
  /* [G8.4] LA RIGA CHE DICEVA «solo nel tema scuro» E' STATA TOLTA, ed era il difetto.
     Di giorno questa funzione restituiva il colore intatto: sul tema chiaro #16a34a su bianco
     resta 3,30:1 e #10b981 resta 2,54:1, sotto la soglia di 4,5. Ora delega a semTesto945, che
     sposta la tinta verso il fondo opposto in tutte e due le direzioni. Il rosso __CPM_NO944
     resta e spegne tutto, come prima. */
  try{ if(!col||typeof col!=='string'||col[0]!=='#')return col;
    if(typeof window!=='undefined'&&window.__CPM_NO944)return col;/* prova del rosso */
    /* [G8.6] IL FONDO DI RIPIEGO E' IL PIU' DIFFICILE, NON IL PIU' CHIARO.
       Misurato: #ef4444 alzato contro TH.card (bianco) si ferma a #c93939, che sulla riga
       alternata della classifica — fondo TH.surface2 #f1eee8 — fa 4,39:1 e resta sotto soglia.
       Chi chiama non sa quasi mai su che fondo finira' il testo; il ripiego sicuro e' la
       superficie tinta, perche' cio' che si legge su #f1eee8 si legge anche su bianco. */
    return semTesto945(col,fondo||(typeof TH!=='undefined'&&TH?(TH.surface2||TH.card):null));
  }catch(_e){ return col; }}
/* [G8.2 — L'INCHIOSTRO SU UN COLORE DI SQUADRA NON PUO' ESSERE SEMPRE IL BIANCO.]
   La testata dell'eroe scrive in bianco sul colore del club. Finche' il fondo era una SFUMATURA
   che finiva in #0b1220 il difetto era invisibile al metro: la griglia mobile ESCLUDE dal conto
   del contrasto ogni nodo il cui fondo e' un gradiente, perche' non si puo' leggere un rapporto
   da un fondo che cambia sotto la riga. MISURATO su tutti e 252 i club del gioco
   (tests/visual/inchiostro-club.mjs): con il bianco sempre, 82 CLUB SU 252 stanno sotto 4,5:1,
   e il peggiore e' 1,09:1 — Torino Athletic #f5f5f5, cioe' bianco su bianco.
   Qui l'inchiostro lo sceglie il CONTRASTO, non l'abitudine: bianco o #0f172a, quello che vince.
   Con questa regola i club sotto soglia diventano 0 e il peggiore e' 4,83:1 (AC Rossoneri #dc2626).
   Riusa _rap944, gia' in casa: nessuna matematica nuova. */
/* [G8.4 — legCol944 GUARDAVA SOLO DI NOTTE.]
   legCol944 alza una tinta finche' non si legge, ma solo sul tema SCURO: sul chiaro restituisce
   il colore ricevuto senza toccarlo. Misurato con la griglia mobile a 412 px sul tema CHIARO,
   Carriera · Profilo: #16a34a su #ffffff = 3,30:1 (12 nodi), #10b981 su #ffffff = 2,54:1,
   #d97706 su #f1eee8 = 2,75:1 e #16a34a su #f1eee8 = 2,85:1 a 17 px in nero (soglia 3).
   Sono i colori SEMANTICI (success/warning/danger) e quelli dei DATI (i giornalisti, le leghe)
   disegnati come TESTO: il tema ha gia' i gemelli sicuri per il testo (winFg, drawFg, lossFg,
   goldText, brandText), ma chi scrive una card nuova pesca il pieno perche' e' quello che si
   chiama come il concetto.
   Qui la regola diventa una sola per tutte e due le direzioni: si sposta la tinta VERSO IL
   FONDO OPPOSTO (piu' scura su fondo chiaro, piu' chiara su fondo scuro) finche' non arriva a
   4,5:1, conservando la tonalita'. Il verde resta verde, l'ambra resta ambra: e' il concetto che
   si riconosce, non il valore esatto. */
function _mixNero945(h,q){h=String(h||'').trim();if(h[0]==='#')h=h.slice(1);
  if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
  const v=[0,2,4].map(i=>parseInt(h.substr(i,2),16));if(v.some(isNaN))return '#'+h;
  return '#'+v.map(c=>Math.round(c*(1-q)).toString(16).padStart(2,'0')).join('');}
/* [G14 · 7.968 — GLI INCHIOSTRI SEMANTICI SONO UN ELENCO, NON UN CALCOLO CONTINUO. Rosso __CPM_NO968]
   MISURATO (griglia mobile, tabella nuova «9-septies · le tinte del testo, una per una»): la Dashboard
   rende QUATTORDICI tinte contro le cinque del provino, e l'elenco dice perche'. Non sono quattordici
   concetti: sono TRE VERDI (#0f7334, #137036, #166534), QUATTRO AMBRE (#b45309, #92400e, #995404,
   #a34a08), TRE BLU (#2563eb, #1e40af, #026fa7) e DUE ROSSI. Quasi nessuno di quei valori sta nel
   sorgente — li fabbrica questa funzione: schiarisce o scurisce a passi del 16 % finche' il contrasto
   non arriva a 4,5:1, e lo stesso verde su due fondi diversi esce con due valori diversi.
   Il contrasto e' giusto, l'esito no: l'occhio vede due verdi dove il gioco ne intende uno.
   Qui il risultato si AGGANCIA a un elenco di inchiostri approvati, uno per famiglia — e solo se
   l'inchiostro approvato e' DAVVERO vicino (distanza RGB sotto la soglia) e passa lui stesso il 4,5:1
   su quel fondo. Se non lo passa, vince il valore calcolato: il contrasto non si baratta con l'ordine. */
const INK945=["#166534","#b91c1c","#92400e","#1e40af","#6d28d9","#155e75","#0f172a","#526279","#8e1f33"];
const _rgb945=(h)=>{h=String(h||'').trim();if(h[0]==='#')h=h.slice(1);
  if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
  if(h.length<6)return null;const v=[0,2,4].map(i=>parseInt(h.substr(i,2),16));
  return v.some(isNaN)?null:v;};
const _SNAP945=3*62*62;/* 62 per canale: unisce i gemelli di una famiglia, mai due famiglie diverse */
function _agganciaInk945(c,bg){
  try{
    if(typeof window!=='undefined'&&window.__CPM_NO968)return c;/* prova del rosso: torna ai valori calcolati */
    const v=_rgb945(c); if(!v)return c;
    let best=null,bd=1e9;
    for(const k of INK945){const w=_rgb945(k); if(!w)continue;
      const d=(v[0]-w[0])*(v[0]-w[0])+(v[1]-w[1])*(v[1]-w[1])+(v[2]-w[2])*(v[2]-w[2]);
      if(d<bd){bd=d;best=k;}}
    if(best&&bd<=_SNAP945&&_rap944(best,bg)>=4.5)return best;
    return c;
  }catch(_e){return c;}}
function semTesto945(col,fondo){
  try{ if(!col||typeof col!=='string'||col[0]!=='#')return col;
    if(typeof window!=='undefined'&&window.__CPM_NO945S)return col;/* prova del rosso */
    const bg=fondo||(typeof TH!=='undefined'&&TH?(TH.card||'#ffffff'):'#ffffff');
    const lf=_lum944(bg); if(lf==null)return col;
    const versoIlNero=lf>0.18;           /* fondo chiaro -> si scurisce; fondo scuro -> si schiarisce */
    let c=col;
    for(let i=0;i<9&&_rap944(c,bg)<4.5;i++)c=versoIlNero?_mixNero945(c,0.16):_mix944(c,0.20);
    if(c!==col&&versoIlNero)c=_agganciaInk945(c,bg);/* [7.968] i gemelli di una famiglia diventano uno */
    return c; }catch(_e){ return col; }}
function inkSu945(col){
  try{ if(!col||typeof col!=='string'||col[0]!=='#')return '#ffffff';
    if(typeof window!=='undefined'&&window.__CPM_NO945I)return '#ffffff';/* prova del rosso */
    {const _ar=_g110(23)?TINTE.bg:'#0f172a';/* [giro 110 G180-23] l'inchiostro scuro e' il TINTE.bg del tema unico, non l'ardesia V1 */ return _rap944('#ffffff',col)>=_rap944(_ar,col)?'#ffffff':_ar; }}catch(_e){ return '#ffffff'; }}
/* [giro 106 · foto PO 179 «Si vede malissimo»] IL COLORE DEL CLUB SMORZATO VERSO LA NOTTE. Col colore sociale VIVO (FC Merseyside
   #dc2626, i gialli #f59e0b, i bianchi #f5f5f5) il riquadro della prossima partita diventava un muro saturo e il velo rosa
   dell'inchiostro scendeva a ~2:1. Le tavole V2Home sono disegnate su #8e1f33 (luminanza 0,070, canale piu' alto 142): quella
   e' la misura del «non abbaglia». Il colore si mescola verso TINTE.bg finche' luminanza <= 0,070 e canale massimo <= 148;
   i colori gia' sotto (granata, blu scuri, neri) restano com'erano. Rosso __CPM_NO_G106B. */
const ABBAGLIO106={lum:0.070,can:148};
function _versoNotte106(h,q){h=String(h||'').trim();if(h[0]==='#')h=h.slice(1);if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
  const v=[0,2,4].map(i=>parseInt(h.substr(i,2),16));if(v.some(isNaN))return '#'+h;
  const f=_lum944(TINTE.bg)!=null?[1,3,5].map(i=>parseInt(String(TINTE.bg).substr(i,2),16)):[13,15,20];
  return '#'+v.map((c,i)=>Math.round(c+(f[i]-c)*q).toString(16).padStart(2,'0')).join('');}
function fondoClub106(col){
  try{ if(!col||typeof col!=='string'||col[0]!=='#')return col;
    if(typeof window!=='undefined'&&window.__CPM_NO_G106B)return col;
    const can=c=>{const h=c.slice(1);return Math.max(parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16));};
    let c=col.length===4?_versoNotte106(col,0):col;
    for(let q=0;q<=1.0001;q+=0.02){c=_versoNotte106(col,q);const l=_lum944(c);if(l!=null&&l<=ABBAGLIO106.lum&&can(c)<=ABBAGLIO106.can)break;}
    return c; }catch(_e){ return col; }}
/* [giro 108 · collaudo grafico 180] UN INTERRUTTORE ROSSO PER OGNI CORREZIONE: _no108("02") e' vero sotto window.__CPM_NO_G108_02
   e rimette la grafica della 7.999.179 su quel solo difetto (prova del rosso del guardiano collaudo-108). */
function _no108(k){try{return typeof window!=='undefined'&&!!window['__CPM_NO_G108_'+k];}catch(_e){return false;}}
/* il velo dell'inchiostro per il testo secondario: sullo stesso fondo, mai un grigio inventato */
function inkVelo945(ink,q){return ink==='#ffffff'?('rgba(255,255,255,'+q+')'):((_g110(23)?'rgba(13,15,20,':'rgba(15,23,42,')+q+')');}
/* [giro 168 · PO-363] IL VELO DEL COLORE DEL CLUB. La riga tua della classifica chiamava inkVelo945(club.c) — ma inkVelo945 vuole un
   INCHIOSTRO (bianco o scuro) e per ogni altro colore rende il velo scuro del tema: il colore del club non arrivava mai (dal giro 110
   G180-23 il velo e' rgba(13,15,20), il fondo della pagina, ed e' li' che grafica-v2 e' diventato rosso; prima era ardesia 15,23,42).
   Qui il colore del club, smorzato verso la notte come la fascia della prossima partita (fondoClub106: col bianco o col giallo
   puri il velo scendeva a 2,49:1 / 3,44:1 sui numeri, misura giro 168), diventa rgba(r,g,b,q). Rosso __CPM_NO_G168: la chiamata di prima. */
function veloClub168(col,q){
  try{ if(typeof window!=='undefined'&&window.__CPM_NO_G168)return inkVelo945(col,q);
    let h=String(fondoClub106(col)||'').trim();if(h[0]!=='#')return inkVelo945(col,q);h=h.slice(1);if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
    const v=[0,2,4].map(i=>parseInt(h.substr(i,2),16));if(h.length!==6||v.some(isNaN))return inkVelo945(col,q);
    return 'rgba('+v.join(',')+','+q+')'; }catch(_e){ return inkVelo945(col,q); }}
/* [giro 456 · PO-667, foto 215 «Evitiamo colori così brutti»] LA CARD «PROSSIMA» NEI TOKEN DEL TEMA. Dal giro 106 il fondo era il
   colore sociale smorzato verso la notte (fondoClub106) con strisce bianche al 5%: un rosso diventava granata, ma un oro o un
   arancio diventava MARRONE (foto: rgb ~85,60,20) e le strisce passavano sotto i testi. Ora il fondo e' TINTE.sup, l'inchiostro
   TINTE.testo e i veli sono quell'inchiostro trasparente; il club resta come ACCENTO (filetto in testa coi due colori sociali,
   stemmi). coloriProssima456(c,c2) e' l'unica sorgente: la usa la card (src/18) e la misura il guardiano prossima-456 su ogni club.
   Rosso __CPM_NO_G456 = i colori del giro 106 (fondo smorzato, inchiostro del kit, strisce). */
function _rgbaTesto456(q){const h=String(TINTE.testo||'#f4f1ea').replace('#','');return 'rgba('+[0,2,4].map(i=>parseInt(h.substr(i,2),16)).join(',')+','+q+')';}
function coloriProssima456(col,col2){
  const c=(col&&String(col)[0]==='#')?col:(typeof TH!=='undefined'&&TH&&TH.primary)||TINTE.oro;
  if(typeof window!=='undefined'&&window.__CPM_NO_G456){const cf=fondoClub106(c),ink=inkSu945(cf);
    return {fondo:cf,ink,velo:q=>inkVelo945(ink,q),strisce:true,sfuma:cf!==c,accento:null,club:c};}
  const c2=(col2&&String(col2)[0]==='#')?col2:c;
  return {fondo:TINTE.sup,ink:TINTE.testo,velo:_rgbaTesto456,strisce:false,sfuma:false,club:c,
    accento:'linear-gradient(90deg,'+c+' 0%,'+c+' 50%,'+c2+' 50%,'+c2+' 100%)'};}
const FONT_TV="'Barlow Condensed','Barlow','Segoe UI',sans-serif";/* titoli e numeri grandi: gia' incorporato in src/00 (600/700, OFL) */

/* ===== UX/UI OVERHAUL · scale del Design System (FASE 1) =====
   Token additivi consumati dalle ondate successive; nessun uso qui → zero regressione. */
const FS={caption:12,small:12,body:13,bodyLg:15,subhead:17,title:20,h:24,display:32,displayLg:44,hero:64}; // type scale (floor 12px)
/* [giro 234 PO-393 · G181-22] TESTO GRANDE: interruttore delle Opzioni (localStorage «cpm-testo-grande», preferenza del browser, non del
   salvataggio). Porta ogni corpo della scala ×1,3 (il minimo 12 diventa 16) PRIMA del primo disegno; dalle Opzioni si applica subito
   (applicaTesto234 + evento cpm-testo234 che ridisegna l'app, src/19). Non e' un secondo tema: i colori e i token restano quelli.
   _g234 = le correzioni del giro 234 (zoom, nomi per i lettori di schermo, classifica ed etichette pronte al testo grande, cursori da
   44 px, versione in Opzioni); rosso __CPM_NO_G234. Il testo grande resta acceso anche col rosso: e' la condizione della prova. */
const _g234=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G234);
const _tastiera234=()=>{try{return !!(window.matchMedia&&window.matchMedia("(pointer: fine)").matches);}catch(_e){return true;}};/* PC o tablet con mouse: il tasto P esiste */
const FS_BASE234={...FS};
/* [giro 235 · decisione PO 17/11 sui dubbi del giro 234] DUE GRADINI: +15% e +30%. La scelta resta nella stessa chiave del browser
   (cpm-testo-grande): «15» = +15%, «30» = +30%, «0» = normale; il vecchio «1» del giro 234 era il ×1,3 e resta +30% (chi l'aveva
   acceso ritrova le stesse scritte). _g235 = le correzioni del giro 235; col rosso __CPM_NO_G235 torna un gradino solo (×1,3). */
const _g235=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G235);
/* [giro 341 · PO-618 «Non riesco a richiudere questo box»] le sezioni dentro un gruppo del Profilo si aprono e chiudono dalla testata
   (stessa freccia della Fisarmonica) e non hanno piu' scorrimento interno: la pagina scorre tutta, il telefono non resta intrappolato.
   Rosso window.__CPM_NO_G341 = sezioni fisse senza freccia + liste con maxHeight/overflow (comportamento di prima). */
const _g341=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G341);
const _scorri341=(h)=>_g341()?{}:{maxHeight:h,overflowY:"auto",WebkitOverflowScrolling:"touch"};
/* [giro 260 · decisioni PO 17/11 B C D] interruttore del giro: rosso window.__CPM_NO_G260 = come prima (Sostieni anche nell'app, titolo
   grande nel contenuto di Stagione/Agente/Ufficio, «Under 18»/«U18» a schermo). */
const _g260=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G260);
function livelloTesto235(){try{const v=localStorage.getItem('cpm-testo-grande');if(v==='15')return _g235()?15:30;if(v==='1'||v==='30')return 30;return 0;}catch(_e){return 0;}}
function testoGrande234(){return livelloTesto235()>0;}
/* [giro 909 PO-574] RIDUCI SCOSSA E LAMPI IN PARTITA: preferenza del DISPOSITIVO (localStorage cpm-riduci-scossa, non il salvataggio:
   nessun SAVE bump). Scelta esplicita ('1'/'0') vince; senza scelta segue prefers-reduced-motion (che con «Riduci animazioni» acceso
   risponde gia' «reduce», src/00). Attiva: niente scossa della camera (fotogramma disegnato, src/12), niente lampi a schermo intero
   (flashScreen, src/15), niente lampo di luce sullo stadio al gol (src/12) e niente tremolio della scritta GOL; gli stacchi NERI di
   regia (cutFx) restano. Il valore si tiene in memoria (letto dal render-loop a ogni fotogramma): chi lo cambia passa da
   impostaScossa909 o azzera la memoria con dimenticaScossa909. Rosso window.__CPM_NO_G909 = come prima (sempre spenta). */
let _rs909c=null;
function riduciScossa909(){if(typeof window!=='undefined'&&window.__CPM_NO_G909)return false;if(_rs909c!==null)return _rs909c;let v=null;try{v=localStorage.getItem('cpm-riduci-scossa');}catch(_e){}
  if(v==='1')_rs909c=true;else if(v==='0')_rs909c=false;else{let s=false;try{s=!!(typeof window!=='undefined'&&window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(_e){}_rs909c=s;}
  return _rs909c;}
function impostaScossa909(on){try{localStorage.setItem('cpm-riduci-scossa',on?'1':'0');}catch(_e){}_rs909c=!!on;}
function dimenticaScossa909(){_rs909c=null;}
function applicaTesto234(on){const k=on===true?1.3:(on===15?1.15:on===30?1.3:1);for(const n in FS_BASE234)FS[n]=Math.round(FS_BASE234[n]*k);}
applicaTesto234(livelloTesto235());
/* [giro 234 PO-455 · G195-05] la colonna dei punti della classifica resta in vista: cella appiccicata al bordo destro dello scorrimento
   orizzontale, con il fondo della sua riga sopra quello del riquadro (col testo grande la tabella e' piu' larga dello schermo) */
const _pt234=(bg)=>_g234()?{position:"sticky",right:0,zIndex:1,background:bg?`linear-gradient(${bg},${bg}),${TH.card}`:TH.card}:{};
/* [giro 160 D20, decisione PO 11/11] il pavimento del testo passa da 11 a 12 px: si alza il TOKEN, non i singoli punti (~1.360 usi).
   Misurato prima col banco (testo-160, braccio anteprima) su 12 schermate x telefono 360/390, tablet 768, PC 1366: nessun testo
   tagliato, nessuno scorrimento orizzontale, nessuna riga persa dal line-clamp; righe +0..+6 per schermata. Rosso: banco fs.caption=11. */
if(_temaProva&&_temaProva.fs){try{Object.assign(FS,_temaProva.fs);}catch(_e){}}
const FW={regular:400,medium:500,semibold:600,bold:700,black:800};                                          // pesi
const SP={xs:4,sm:8,md:12,lg:16,xl:20,xxl:24,xxxl:32,box:7};                                                  // 4pt grid · box = lo spazio FRA riquadri fratelli
/* [giro 91 PO-296 — «Ridurrei anche lo spazio tra i box in tutte le schermate», decisione PO: a meta', circa 8 px (erano 14-16)] PUNTO UNICO: lo spazio fra
   due riquadri fratelli (card, fisarmoniche, finestre) e' SP.box (7 px CSS = ~8 a schermo dentro lo zoom 1,12 dello scroll). `_sb(vecchio)` lo restituisce, e con
   l'interruttore rosso __CPM_NO_SPAZIO296 restituisce `vecchio`: gli spazi della 177. Il padding interno dei riquadri e i testi non si toccano. */
const _sb=(vecchio)=>(typeof window!=='undefined'&&window.__CPM_NO_SPAZIO296)?vecchio:SP.box;
/* [giro 114 PO-320 «Sfrutta tutta l'altezza nelle schermate!»] REGOLA UNICA «SCHERMATA PIENA»: quando la pagina non scorre l'area utile si riempie —
   il blocco principale cresce (flex:1) e le azioni stanno ancorate in fondo (margin-top:auto), mai testi ingranditi; se il contenuto scorre non cambia nulla.
   Una classe sola (.cpm-piena / .cpm-piena-az, src/19) + questo interruttore. Rosso __CPM_NO_G114 = il comportamento della 7.999.183. */
const _g114=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G114);
const piena114=()=>_g114()?"cpm-piena":"";
/* [giro 287 · PO-546, decisione PO 19/11 «Dentro il pulsante»] la nota di un pulsante sta DENTRO il pulsante (sottotitolo piccolo), mai
   staccata sotto la pila; da PC (>= 900 px) la testata della pre-partita prende l'altezza dal contenuto (CSS in src/19). Rosso __CPM_NO_G287. */
const _g287=()=>!(typeof window!='undefined'&&window.__CPM_NO_G287);
/* [giro 300 · PO-565/551/552/553] pre-partita e PC: tasto dei salienti col bordo d'accento, «Inizia il provino» attaccato al contenuto da PC, tasti 1 2 3 della Home cliccabili, nessun suggerimento di tasti nelle scritte (le scorciatoie restano). Rosso __CPM_NO_G300 = tutto come nella 7.999.198. */
const _g300=()=>!(typeof window!='undefined'&&window.__CPM_NO_G300);
/* [giro 509 · PO-724] pre-partita: tasto dei salienti con la sua sfumatura nel colore del club e schermata compattata perche'
   «Torna alla home» stia nello schermo del telefono. _misto509(a,b,q): il colore a portato verso b della quota q (0 = a, 1 = b), per
   costruire la sfumatura dai token senza scrivere colori a mano. Rosso __CPM_NO_G509 = la 7.999.224. */
const _g509=()=>!(typeof window!='undefined'&&window.__CPM_NO_G509);
/* [giro 510 · PO-724 seguito] tasto dei salienti piu' deciso (fondo quasi pieno nel colore del club, fulmine grande, bordo con riflesso, lampo
   che lo attraversa). Rosso __CPM_NO_G510 = lo stile del giro 509. */
const _g510=()=>!(typeof window!='undefined'&&window.__CPM_NO_G510);
function _misto509(a,b,q){const h=x=>{x=String(x||'').trim();if(x[0]==='#')x=x.slice(1);if(x.length===3)x=x[0]+x[0]+x[1]+x[1]+x[2]+x[2];return [0,2,4].map(i=>parseInt(x.substr(i,2),16));};
  const A=h(a),B=h(b);if(A.some(isNaN)||B.some(isNaN))return a;return '#'+A.map((c,i)=>Math.round(c+(B[i]-c)*q).toString(16).padStart(2,'0')).join('');}
const _g302=()=>!(typeof window!='undefined'&&window.__CPM_NO_G302);/* [giro 302] rosso dei tre ritocchi PO-552 (riga «1 2 3» via) · PO-589 (striscia di scarico nei colori del tema) · PO-590 (fascia al piu' anziano) */
/* [giro 336 · PO-608/609] pre-partita a due strade parallele («Gioca la partita» · «Gioca solo i momenti salienti», formazioni/analisi
   secondarie) e rassegna di fine partita con classifica e numeri DOPO la giornata. Rosso __CPM_NO_G336 = la 7.999.208. */
const _g336=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G336);
const sotto287=(cpm,testo)=><span data-cpm={cpm} style={{display:"block",marginTop:3,fontSize:FS.caption,fontWeight:FW.regular,color:TH.muted,lineHeight:1.35,letterSpacing:0,whiteSpace:"normal",textTransform:"none"}}>{testo}</span>;
/* [G13 · 7.969] UN CORPO CALCOLATO ATTERRA SULLA SCALA, NON DOVE CAPITA. MISURATO: Dashboard e Club
   rendevano un corpo «27» che non sta nel provino ne' nei token — veniva da `size*0.27` dell'anello OVR,
   cioe' da una proporzione, non da una scelta. Qui la proporzione resta (l'anello scala con la sua
   taglia) ma il risultato si aggancia al gradino piu' vicino della scala FS: la tipografia del gioco
   resta un elenco finito anche dove il numero lo calcola una formula. */
const _FS_SCALA=[11,12,13,15,17,20,24,32,44,64];
const fsScala=(x)=>{const v=+x||0;let b=_FS_SCALA[0],d=1e9;
  for(const k of _FS_SCALA){const q=Math.abs(k-v);if(q<d){d=q;b=k;}}return b;};
const RAD={xs:6,sm:8,md:12,lg:16,xl:20,pill:999};                                                            // raggi
const MO={fast:120,base:200,slow:320,cine:550,easeStd:"cubic-bezier(.2,0,0,1)",easeOut:"cubic-bezier(0,0,.2,1)",easeIn:"cubic-bezier(.4,0,1,1)"}; // motion

/* ========================================
   AVATAR PRESETS  (req #2 – 12 varianti)
======================================== */
const AVATARS = [
  // [6.22.0] direttiva PO: SOLO 10 volti (griglia 5×2 stabile, niente shift tra pagine) e NIENTE rasati/pelati
  //   → tutti con capelli, spettro carnagione chiaro→scuro. Label = tratti realmente renderizzati (carnagione + colore capelli).
  {id:0,bodyType:"slim",hairStyle:"side",label:"Carnagione chiara · capelli castani",  skin:"#f0c8a0",hair:"#3a2410",eye:"#5a3e2b",style:"short",beard:false},
  {id:1,bodyType:"stocky",hairStyle:"curly",label:"Carnagione chiara · capelli biondi",   skin:"#f5d2b3",hair:"#dcb64c",eye:"#5b8dd9",style:"short",beard:false},
  {id:2,bodyType:"regular",hairStyle:"short",label:"Carnagione chiara · capelli neri",     skin:"#e8b890",hair:"#181410",eye:"#4a3728",style:"short",beard:false},
  {id:3,bodyType:"slim",hairStyle:"long",label:"Carnagione chiara · capelli ramati",   skin:"#f2cba0",hair:"#b5491f",eye:"#5b8dd9",style:"short",beard:false},
  {id:4,bodyType:"regular",hairStyle:"buzz",label:"Carnagione chiara · capelli castano chiaro", skin:"#eec79c",hair:"#8a5a2e",eye:"#4a6b8a",style:"short",beard:false},
  {id:5,bodyType:"stocky",hairStyle:"crop",label:"Carnagione olivastra · capelli neri",  skin:"#c8956a",hair:"#161210",eye:"#3d2800",style:"short",beard:false},
  {id:6,bodyType:"regular",hairStyle:"fade",label:"Carnagione olivastra · capelli castani",skin:"#bd8a5e",hair:"#4a3018",eye:"#2d1800",style:"short",beard:false},
  {id:7,bodyType:"slim",hairStyle:"wavy",label:"Carnagione ambrata · capelli neri",    skin:"#a9743f",hair:"#120d0a",eye:"#2d1800",style:"short",beard:false},
  {id:8,bodyType:"stocky",hairStyle:"afro",label:"Carnagione scura · capelli neri",      skin:"#7c4a1e",hair:"#100a06",eye:"#2d1800",style:"short",beard:false},
  {id:9,bodyType:"regular",hairStyle:"mohawk",label:"Carnagione scura · capelli castani",   skin:"#6b3f18",hair:"#3d2412",eye:"#1a0800",style:"short",beard:false},
];
/* [6.18.0] AVATAR = libreria DiceBear (stile 'adventurer'), bundle locale offline assets/dicebear-avatars.min.js
   → volti SVG dettagliati, deterministici da seed, scalabili/manutenibili. Cache per seed@size. */
const _dbAvCache={};
function _dbAv(seed,size,opts){
  var k=seed+"@"+size+"@"+(opts?JSON.stringify(opts):"");
  if(_dbAvCache[k]!==undefined)return _dbAvCache[k];
  var h="";
  try{ if(typeof window!=='undefined'&&window.DiceBear&&window.DiceBear.makeAvatar) h=window.DiceBear.makeAvatar(seed,Object.assign({size:size},opts||{})); }catch(e){}
  _dbAvCache[k]=h; return h;
}
function AvatarSVG({id=0, size=60, border=false, style={}, seed, avStyle, avOpts}) {
  const p = AVATARS[id%AVATARS.length];
  const _seed = seed!=null ? String(seed) : ("elevora-hero-"+(id%40));
  // [6.18.0] EROE = stile 'avataaars' con FEDELTÀ al modello 3D CH38: forza carnagione+capelli+calvizie dalla STESSA
  //   fonte AVATARS[id].skin/.hair/bald che il CH38 usa (r.7127) → avatar dei menu ≈ giocatore in partita.
  //   NPC/staff (seed esplicito) = stile 'micah' (flat, professionale) — override con avStyle.
  //   [7.428.0] +avOpts: opzioni inoltrate al bundle (skinColor/hairColor + blocco micah:{…} che il wrapper
  //   G2 ora passa al generatore) — serve al ritratto del MISTER, che vincola acconciatura e colori.
  const _opts = seed!=null
    ? Object.assign({ style: avStyle||'micah' }, avOpts||{})
    : { style:'avataaars', skinColor:[String(p.skin).replace('#','')], hairColor:[String(p.hair).replace('#','')], bald: p.style==='bald' };
  const _html = _dbAv(_seed, Math.round(size), _opts);
  const wrap = {width:size,height:size,borderRadius:"50%",overflow:"hidden",display:"block",flexShrink:0,background:"#e8eef7",border:border?"2px solid "+TH.primary:"none",...style};
  /* [7.961] un VISO si deve poter contare da una sonda: la 7.961 toglie le facce dalla sala stampa e
     senza un attributo il guardiano dovrebbe indovinarle dal bordo tondo. Additivo, zero effetto di resa. */
  if(_html) return <div data-cpm-viso="1" style={wrap} dangerouslySetInnerHTML={{__html:_html}}/>;
  // Fallback (bundle DiceBear non caricato): disco con iniziale — mai in produzione (script locale bloccante).
  return <div data-cpm-viso="1" style={{...wrap,display:"flex",alignItems:"center",justifyContent:"center",color:TH.primary,fontWeight:800,fontSize:Math.round(size*0.42)}}>{(seed!=null?String(seed):(p&&p.label)||"E").slice(0,1).toUpperCase()}</div>;
}

/* ═══════════════════════════════════════════════════════════════════════════════════════════════
   LA FIGURINA — LO SPAZIO DEL VOLTO E' RETTANGOLARE E VERTICALE  [7.966 · direttiva PO 22/09]
   «Inizia a predisporre lo spazio dei volti rettangolari in verticale, sto predisponendo con il team
   codex delle figurine stile panini con i volti dei giocatori, mister, avversari, intervistatori,
   giornalisti, ecc.»

   QUESTA VERSIONE NON PORTA NESSUN DISEGNO: porta lo SPAZIO, e lo porta con un contratto scritto, in
   modo che l'arte possa entrare senza toccare una sola schermata. Tre pezzi:

   1) `FIG` — il formato, in un posto solo. Rapporto 5:7, quello della figurina da album (50x70 mm).
      Cambiarlo e' una riga: tutte le figurine del gioco seguono.
   2) `voltoUrl(tipo, chiave)` — da CHI a DOVE. Prima cerca nel manifesto `window.__CPM_VOLTI`
      (un oggetto `{ "giocatore/rossi-mario": "assets/volti/..." }` che il team codex puo' pubblicare
      senza toccare il codice), poi ripiega sulla convenzione `assets/volti/<tipo>/<chiave>.webp`.
      Finche' il file non c'e', l'immagine non si chiede nemmeno: si vede il ripiego.
   3) `Figurina` — il riquadro. Tiene il rapporto qualunque sia la larghezza, ritaglia l'immagine con
      `object-fit:cover` (l'arte non si deforma mai), e finche' l'arte non c'e' mostra il volto tondo
      di oggi dentro la cornice, su un fondo tinto col colore del club. Il gioco quindi NON cambia
      aspetto oggi: cambia il CONTENITORE, che e' cio' che il PO ha chiesto di predisporre.

   CONTRATTO PER CHI DISEGNA (vedi anche docs/FIGURINE-VOLTI.md):
   · rapporto 5:7 verticale · consegnare a 320x448 px (2x di 160x224) e 640x896 (4x) · webp o png
   · il volto sta nel terzo superiore, occhi a ~38% dall'alto, spalle tagliate dal bordo basso
   · margine di sicurezza 6% per lato: la cornice arrotonda gli angoli e puo' coprire il bordo
   · fondo pieno o sfumato, MAI trasparente (la cornice ci mette sopra il suo velo e il nome)
   · nomi file: `<tipo>/<chiave>.webp` con tipo in {giocatore,mister,avversario,giornalista,arbitro,
     procuratore,dirigente} e chiave in minuscolo, senza accenti, spazi come trattini. */
const FIG={w:5,h:7,r:RAD.xs,minW:28};/* il rapporto della figurina da album, in un posto solo */
const _slugVolto=(x)=>String(x==null?"":x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
  .replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,48);
/* [23/09 POC — I 1000 VOLTI ENTRANO NEL GIOCO. Incarico PO: «collega ogni attore del gioco a un ritratto in modo stabile e
   riproducibile».] Tre regole:
   1) CARICAMENTO: il gioco scarica UNA volta l'indice leggero (`assets/portraits/ai/indice.json`, ~69 KB, generato da
      tools/ritratti/indice-volti.mjs) e poi SOLO le immagini delle figurine che appaiono (`loading="lazy"`): mai i 1000 WebP.
   2) ASSEGNAZIONE STABILE: il volto e' funzione pura di (tipo, chiave) — hash sul gruppo giusto — quindi non cambia riaprendo
      una partita o ricaricando un salvataggio. Gruppi DISGIUNTI per tipo (lo staff: mister, procuratori, giornalisti, arbitri,
      dirigenti in fette separate; i giocatori: compagni e avversari in due meta'), cosi' due ruoli diversi nella stessa scena
      non possono avere la stessa faccia. Il volto dell'eroe e' RISERVATO: nessun altro lo riceve.
   3) EROE: il volto scelto alla creazione e' salvato in `player.voltoEroe`; senza scelta (salvataggi vecchi) e' il primo
      candidato coerente col suo aspetto 3D (carnagione e capelli di AVATARS). Tutte le chiavi con cui le schermate chiamano
      l'eroe (nome, «eroe-N», «avatar-N») portano allo stesso volto.
   La carnagione dell'indice serve SOLO ad avvicinare il volto all'aspetto 3D dell'eroe: non si mostra mai. Rosso __CPM_NO_VOLTI23. */
const VOLTI23={idx:null,stato:"da-caricare",ascolta:new Set()};
function _caricaVolti23(){
  if(VOLTI23.stato!=="da-caricare")return;
  if(typeof window==='undefined'||typeof fetch!=='function'||window.__CPM_NO_VOLTI23){VOLTI23.stato="spento";return;}
  VOLTI23.stato="in-corso";
  fetch("assets/portraits/ai/indice.json").then(r=>r.ok?r.json():null).then(j=>{
    VOLTI23.idx=(j&&j.g&&j.s)?j:null;VOLTI23.stato=VOLTI23.idx?"pronto":"assente";
    VOLTI23.ascolta.forEach(f=>{try{f();}catch(_e){}});
  }).catch(()=>{VOLTI23.stato="assente";});
}
const _FETTE23={mister:[0,0.30],procuratore:[0.30,0.50],giornalista:[0.50,0.70],arbitro:[0.70,0.85],dirigente:[0.85,1]};
/* volti dello staff classificati A VISTA (23/09, l'indice non ha il sesso); gli incerti 30, 244, 330, 344, 730 non stanno in nessuno dei due */
const _STAFF_M23=new Set([7,59,73,87,101,159,173,187,201,259,273,287,301,359,373,387,401,459,473,487,501,559,573,587,601,659,673,687,701,759,773,787,801,859,873,887,901,955,973,991]);
const _STAFF_F23=new Set([8,16,44,116,130,144,216,230,316,416,430,444,516,530,544,616,630,644,716,744,816,830,844,918,936]);
const _hash23=(x)=>{let h=2166136261>>>0;const t=String(x);for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h>>>0;};
/* candidati per il volto dell'eroe: giovani giocatori con la carnagione e il colore di capelli dell'aspetto 3D scelto */
function candidatiEroe23(avatarId){
  const I=VOLTI23.idx;if(!I)return [];
  const av=(typeof AVATARS!=='undefined'&&AVATARS.find(a=>a.id===(avatarId|0)))||null;const lab=String(av&&av.label||"").toLowerCase();
  const k=/scura/.test(lab)?"s":/ambrata/.test(lab)?"a":/olivastra/.test(lab)?"o":"c";
  const h=/biondi/.test(lab)?"biondi":/ramati|rossi/.test(lab)?"rossi":/neri/.test(lab)?"neri":"castani";
  const giov=I.g.filter(r=>r.e<=23);
  let c=giov.filter(r=>r.k===k&&r.h===h);if(c.length<4)c=c.concat(giov.filter(r=>r.k===k&&r.h!==h));
  return c.slice(0,24).map(r=>r.n);
}
function _eroe23(){try{return (typeof window!=='undefined'&&window.__CPM_EROE23)||null;}catch(_e){return null;}}
function voltoEroeId23(){const E=_eroe23();if(!E)return null;if(E.volto)return E.volto;const c=candidatiEroe23(E.avatarId);return c.length?c[0]:null;}
/* da (tipo, chiave) al numero del volto; null = nessun volto (resta il riquadro neutro) */
function voltoId23(tipo,chiave,salto){
  const I=VOLTI23.idx;if(!I)return null;
  const sl=_slugVolto(chiave);const t=tipo||"giocatore";
  if(t==="padre"){/* [giro 860 · PO-1087] il padre del figlio d'arte porta il volto che aveva da eroe (famiglia.padre.voltoEroe): chiave «volto-N» */
    if(typeof window!=='undefined'&&window.__CPM_NO_G860)return null;const m=/^volto-(\d+)$/.exec(sl);return m?+m[1]:null;}
  if(t==="giocatore"){const E=_eroe23();
    if(/^avatar-\d+$/.test(sl)){const c=candidatiEroe23(+sl.slice(7));return c.length?c[0]:null;}
    if(/^eroe(-|$)/.test(sl)||(E&&E.nome&&sl===_slugVolto(E.nome)))return voltoEroeId23();}
  const riservato=voltoEroeId23();
  let pool;
  /* [23/09 POC — direttiva PO «il mister deve essere piu' anziano»] L'indice dei volti NON dichiara il sesso: i 70 volti dello staff
     sono stati guardati uno per uno (foglio di provini, 23/09) e divisi a vista in 40 uomini e 25 donne; 5 volti incerti restano
     fuori da entrambi. Il mister pesca SOLO fra gli uomini con eta' dichiarata >= 52 (19 volti, 52-58 anni, i piu' anziani in
     testa); procuratore/arbitro/dirigente/giornalista fra gli uomini piu' giovani; «giornalista_f» fra le donne (prima le
     giornaliste restavano senza volto). Rosso __CPM_NO_MISTER23 (le vecchie fette per indice). */
  if((_FETTE23[t]||t==="giornalista_f")&&!(typeof window!=='undefined'&&window.__CPM_NO_MISTER23)){
    if(t==="giornalista_f")pool=I.s.filter(r=>_STAFF_F23.has(r.n));
    else if(t==="mister")pool=I.s.filter(r=>r.e>=52&&_STAFF_M23.has(r.n)).sort((x,y)=>(y.e-x.e)||(x.n-y.n));
    else{const alt=I.s.filter(r=>r.e<52&&_STAFF_M23.has(r.n));const F={procuratore:[0,0.3],giornalista:[0.3,0.6],arbitro:[0.6,0.8],dirigente:[0.8,1]}[t]||[0,1];pool=alt.slice(Math.floor(F[0]*alt.length),Math.floor(F[1]*alt.length));}}
  else if(_FETTE23[t]){const [a,b]=_FETTE23[t];pool=I.s.slice(Math.floor(a*I.s.length),Math.floor(b*I.s.length));}
  else{const meta=t==="avversario"?1:0;pool=I.g.filter((r,i)=>(i%2)===meta);}
  if(!pool.length)return null;
  let i=_hash23(t+"/"+sl)%pool.length,salti=salto|0;
  for(let k=0;k<pool.length;k++){const n=pool[(i+k)%pool.length].n;if(n===riservato)continue;if(salti-->0)continue;return n;}
  return null;
}
/* [23/09 POC] UNA PERSONA, UNA FACCIA, IN OGNI SCENA. Dentro un `ScenaVolti23` ogni figurina registra il volto che mostra; se
   quel volto e' gia' di un'ALTRA persona della stessa scena, si passa al successivo del suo gruppo. L'ordine e' quello del
   rendering (deterministico), e fuori dalle collisioni il volto resta quello di sempre. */
const ScenaCtx23=React.createContext(null);
function ScenaVolti23({children}){const r=React.useRef(null);if(!r.current)r.current={chi:new Map(),perChiave:new Map()};return <ScenaCtx23.Provider value={r.current}>{children}</ScenaCtx23.Provider>;}
function _fileVolto23(n){const I=VOLTI23.idx;if(!I||n==null)return null;const r=I.g.find(x=>x.n===n)||I.s.find(x=>x.n===n);return r?I.base+r.f:null;}
function voltoUrl(tipo,chiave,voltoId){
  try{
    const k=(tipo||"giocatore")+"/"+_slugVolto(chiave);
    const M=(typeof window!=='undefined'&&window.__CPM_VOLTI)||null;
    if(M){const u=M[k]||M[_slugVolto(chiave)];if(u)return u;}/* un manifesto esplicito resta prioritario */
    if(!VOLTI23.idx){_caricaVolti23();return null;}
    return _fileVolto23(voltoId!=null?voltoId:voltoId23(tipo,chiave));
  }catch(_e){return null;}
}
/* `Figurina` — larghezza dichiarata, altezza derivata dal rapporto. `nome` accende la fascia in basso,
   come sull'album. `ritratto` permette di passare un contenuto proprio al posto del ripiego. */
/* [7.973 · direttive PO 22/09: «per il momento togli tutte le faccine della libreria SVG che eliminero'»
   e «lo spazio rapporto 5:7 deve essere bianco neutro»]
   LO SPAZIO E' VUOTO, E DEVE SEMBRARE VUOTO. Il ripiego con la faccia tonda dentro la cornice e il fondo
   col colore del club sono stati tolti: il riquadro e' ora una superficie BIANCA NEUTRA col suo bordo,
   che e' esattamente cio' che il PO ha chiesto — lo spazio che aspetta la figurina, non un segnaposto che
   finge di essere un ritratto. Quando arriva l'arte (manifesto `window.__CPM_VOLTI`) l'immagine riempie il
   riquadro e il bianco sparisce; finche' non arriva, si vede lo spazio. */
/* [giro 236 · PO-430 G189-18] rifiniture per Google Play viste giocando (sei piccoli difetti del primo impatto). Interruttore unico
   del rosso: window.__CPM_NO_G236 rimette il comportamento di prima su tutti e sei i punti. Guardiano `npm run store-236`. */
function _g236(){return !(typeof window!=='undefined'&&window.__CPM_NO_G236);}
function Figurina({tipo="giocatore",chiave,nome,ruolo,col,col2,larg=64,ritratto,style={},titolo,voltoId,...rest}){
  const w=Math.max(FIG.minW,Math.round(larg)), h=Math.round(w*FIG.h/FIG.w);
  const _fis369=rest.fisico369;delete rest.fisico369;/* [giro 369] statura/peso dichiarati da chi disegna (creazione) */
  const [,_rif23]=React.useReducer(x=>x+1,0);
  React.useEffect(()=>{if(VOLTI23.idx)return;VOLTI23.ascolta.add(_rif23);_caricaVolti23();return ()=>{VOLTI23.ascolta.delete(_rif23);};},[]);
  const _sc23=React.useContext(ScenaCtx23);
  let _vid23=voltoId;
  if(_sc23&&_vid23==null&&VOLTI23.idx&&!(typeof window!=='undefined'&&window.__CPM_NO_SCENA23)){const _k23=(tipo||"giocatore")+"/"+_slugVolto(chiave!=null?chiave:nome);
    if(_sc23.perChiave.has(_k23))_vid23=_sc23.perChiave.get(_k23);
    else{let n=voltoId23(tipo,chiave!=null?chiave:nome,0),z=0;while(n!=null&&_sc23.chi.has(n)&&_sc23.chi.get(n)!==_k23&&z<24){z++;n=voltoId23(tipo,chiave!=null?chiave:nome,z);}
      if(n!=null){_sc23.chi.set(n,_k23);_sc23.perChiave.set(_k23,n);}_vid23=n;}}
  const url=voltoUrl(tipo,chiave!=null?chiave:nome,_vid23);
  /* [7.999.133 PO-208, collaudo PO 04/10 «Tutte le figurine devono avere lo stesso contorno, questo e' fuori standard» (carta del procuratore
     con la cornice rossa nel Confronto); scelta PO: lo standard e' la CORNICE SOTTILE GRIGIA come il riquadro dell'eroe nella home. Quel
     riquadro e' la stessa carta, con la cornice nel colore del club che sullo sfondo della testata scompare: la carta resta (volto pieno,
     mai tagliato) e la cornice diventa per tutte grigio chiaro, invece del colore del club. Prima stesura (riquadro bianco col volto in
     alto) bocciata dalla prova fotografica: volto piccolo e fascia vuota sotto. Rosso __CPM_NO_FIG208. */
  const _fig208=!(typeof window!=='undefined'&&window.__CPM_NO_FIG208);
  if(url&&!(typeof window!=='undefined'&&window.__CPM_NO_CORNICE23))return <FigurinaKorward23 url={url} fis369={_fis369} tipo={tipo} chiave={chiave} nome={nome} ruolo={ruolo} col={_fig208?"#e2e8f0":col} col2={_fig208?"#cbd5e1":col2} w={w} h={h} titolo={titolo} style={style} rest={rest}/>;
  const conNome=!!nome&&w>=52;/* sotto i 52 px la fascia col nome non si legge: si mostra solo il riquadro */
  return(
    <div data-cpm-figurina={tipo} title={titolo||nome||undefined} style={{position:"relative",width:w,height:h,flexShrink:0,
      borderRadius:FIG.r,overflow:"hidden",background:"#ffffff",
      border:"1px solid rgba(15,23,42,0.16)",boxShadow:"0 1px 3px rgba(15,23,42,0.12)",...style}} {...rest}>
      {/* [7.974 — la figurina d'esempio del PO cambia due regole del riquadro]
          (1) `contain`, non `cover`: l'arte porta GIA' la sua cornice, il marchio KORWARD in alto e la
              fascia col nome in basso. Ritagliare anche solo il 3 % dell'altezza taglierebbe proprio
              quella fascia — «ATTACCANTE · 24 ANNI» sta a filo del bordo inferiore. Col fondo bianco del
              riquadro, un eventuale margine di `contain` e' invisibile.
          (2) [7.978.0 — CORRETTO dall'handoff del team character-lab, 22/09 sera] la fascia col nome del
              COMPONENTE si disegna SEMPRE, arte o no. Nel 7.974 l'avevo soppressa con l'arte per non fare
              «un secondo nome sopra il primo» — ma quel primo nome non esisteva: l'handoff dichiara che
              nel file d'esempio «Marco Rinaldi e il suo ruolo sono soltanto testo dimostrativo», cioe'
              avevo preso un MOCK-UP per una specifica. La regola vera: nome, cognome e ruolo li fornisce
              IL GIOCO dai dati di carriera, e il catalogo dei volti non conserva nomi ne' ruoli. Chi
              disegna lascia l'ultima fascia leggibile e libera. `contain` resta: serve a non tagliare la
              cornice. Rischio oggi nullo — in produzione non e' montata nessuna arte. */}
      {url
        ?<img src={url} alt={nome||""} width={w} height={h} loading="lazy" decoding="async"
           style={{width:"100%",height:"100%",objectFit:"contain",display:"block",background:"#ffffff"}}/>
        :(ritratto!=null?<div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}>{ritratto}</div>:null)}
      {conNome&&(
        <div style={{position:"absolute",left:0,right:0,bottom:0,padding:"3px 5px",
          background:"linear-gradient(0deg,rgba(255,255,255,0.96),rgba(255,255,255,0.78) 62%,transparent)"}}>
          <div style={{fontSize:FS.caption,fontWeight:800,color:"#1e293b",lineHeight:1.15,
            overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{nome}</div>
          {ruolo?<div style={{fontSize:FS.caption,color:"#526279",lineHeight:1.15,
            overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{ruolo}</div>:null}
        </div>)}
    </div>);
}

/* [23/09 POC — FIGURINA COMPLETA, direttiva PO «le figurine sono tagliate e non contengono nome cognome peso altezza e non
   ereditano i colori del club»]. I DATI li fornisce il gioco, mai l'immagine:
   - eroe: nome, ruolo e colori del club da `window.__CPM_EROE23` (pubblicato da CareerApp); altezza e peso dallo STESSO aspetto
     del corpo 3D (`_heroAppr`: statura 1,86-2,02, corporatura 0,97-1,07) → 170-190 cm, peso = 22,4 x statura^2 x corporatura;
   - altri giocatori: aspetto da `appearanceFromSeed(hashStr(chiave))`, stesso calcolo (165-195 cm) — stabile per costruzione;
   - staff: nessun dato fisico, solo il mestiere.
   NOTA: l'handoff del 22/09 diceva «non scrivere statura»; il PO oggi chiede altezza e peso: vince la direttiva del PO. */
/* [giro 369 · PO-419] UNA SOLA SORGENTE per statura e peso dell'eroe. Misura prima (misura-369, 5 carriere): la creazione
   calcolava la figurina sulla chiave «avatar-N» (seme qualunque: 187/80) e la carriera sull'aspetto del corpo 3D (170/63) → 5
   coppie diverse su 5. Ora il numero nasce qui, dalla stessa formula del corpo 3D (`_heroAppr`: statura 1,86-2,02, corporatura
   0,97-1,07), si scrive nel salvataggio (player.altezzaCm/pesoKg, alla creazione o con la migration additiva: gli stessi
   valori che la carriera mostrava gia') e ogni figurina dell'eroe legge il campo salvato. Rosso __CPM_NO_G369 = com'era. */
function fisicoEroe369(avatarId){const a=Math.abs(avatarId|0),hh=1.86+((a*73)%100)/100*0.16,gg=0.97+((a*131)%100)/100*0.10;
  const cm=Math.round(165+(hh-1.82)/0.24*30);return {cm,kg:Math.round(22.4*(cm/100)*(cm/100)*gg)};}
/* [giro 431 · PO-685, decisione PO «Stessa regola degli altri»] STATURA E CORPORATURA DEL CORPO 3D DELL'EROE dalla sua figurina, con la
   regola che il giro 412 ha dato agli altri 21: statura dichiarata = cm della figurina / 100, corporatura = quella da cui la figurina
   calcola i kg. Misura prima (misura-431): l'eroe dichiarava 1,86-2,02 (seme dell'avatar, scala dei semi 1,82-2,06 = 165-195 cm) mentre
   i compagni dichiarano i loro cm/100 → 179 cm in figurina, 206 in campo, sempre il piu' alto. Fonte: il campo salvato (player.altezzaCm/
   pesoKg via __CPM_EROE23, giro 369), altrimenti la stessa formula di fisicoEroe369. Una sola funzione per partita, serata, parata,
   intervista e gala. Rosso __CPM_NO_G431 = la statura di prima (seme dell'avatar). */
function corpoEroe431(avatarId){const a=avatarId|0,hh=1.86+((a*73)%100)/100*0.16,gg=0.97+((a*131)%100)/100*0.10;
  if(typeof window!=='undefined'&&window.__CPM_NO_G431)return {height:hh,girth:gg,cm:null,kg:null,seme:hh};
  let F=null;try{const E=_eroe23();if(E&&E.cm>=150&&E.cm<=205&&E.kg>0&&(E.avatarId==null||(E.avatarId|0)===a))F={cm:E.cm,kg:E.kg};}catch(_e){}
  const S=fisicoEroe369(a);if(!F)F=S;const h=F.cm/100;
  const girth=(F.cm===S.cm&&F.kg===S.kg)?gg:Math.max(0.93,Math.min(1.08,F.kg/(22.4*h*h)));
  return {height:h,girth,cm:F.cm,kg:F.kg,seme:hh};}/* [giro 443] seme: la statura che l'eroe aveva prima del 431, con cui sono state tarate le quote fisse delle cerimonie */
function piedeTesto369(f){return f==="L"?"piede sinistro":"piede destro";}
const _MESTIERE23={giornalista_f:"Giornalista",mister:"Allenatore",arbitro:"Arbitro",giornalista:"Giornalista",procuratore:"Procuratore",dirigente:"Dirigente"};
function datiFigurina23(tipo,chiave,nome,ruolo,col,col2,fis369){
  const t=tipo||"giocatore",sl=_slugVolto(chiave!=null?chiave:nome),E=_eroe23();
  const eroe=t==="giocatore"&&E&&(/^eroe(-|$)/.test(sl)||(E.nome&&(sl===_slugVolto(E.nome)||_slugVolto(nome||"")===_slugVolto(E.nome))));
  let n=nome||(eroe?E.nome:null);if(!n&&t!=="giocatore"&&t!=="avversario"&&chiave&&/[a-zà-ü]\s+[a-zà-ü]/i.test(String(chiave)))n=String(chiave);
  if(!n&&(t==="giocatore"||t==="avversario")&&chiave&&/^[A-Za-zÀ-ÿ'.]+(\s+[A-Za-zÀ-ÿ'.]+)+$/.test(String(chiave).trim()))n=String(chiave).trim();
  const parti=String(n||"").trim().split(/\s+/).filter(Boolean);const cognome=parti.length?parti[parti.length-1]:"",nomeP=parti.slice(0,-1).join(" ");
  let cm=null,kg=null;
  if(t==="giocatore"||t==="avversario"){try{let hh,gg;
    if(eroe&&E.avatarId!=null){const a=E.avatarId|0;hh=1.86+((a*73)%100)/100*0.16;gg=0.97+((a*131)%100)/100*0.10;}
    else if(typeof appearanceFromSeed==='function'){const ap=appearanceFromSeed(hashStr(t+"/"+sl));hh=ap.height;gg=ap.girth;}
    if(hh){cm=Math.round(165+(hh-1.82)/0.24*30);kg=Math.round(22.4*(cm/100)*(cm/100)*gg);}}catch(_e){}
    if(!(typeof window!=='undefined'&&window.__CPM_NO_G369)){const F=fis369||(eroe&&E&&E.cm?{cm:E.cm,kg:E.kg}:null);if(F&&F.cm){cm=F.cm;kg=F.kg;}}}/* [giro 369] campo salvato (o quello passato dalla creazione) */
  /* [giro 896 · PO-799 «statura e peso sulla figurina del mister»] il mister stampa statura e peso dallo STESSO seme del suo corpo in
     panchina (staff553: statura 1,70-1,86 da hashStr('statura553/'+slug); corporatura da appearanceFromSeed(hashStr('mister/'+slug)).girth).
     Peso = la formula dei giocatori. Nessun campo salvato. Rosso __CPM_NO_G896. */
  if(t==="mister"&&!(typeof window!=='undefined'&&window.__CPM_NO_G896)){try{if(typeof appearanceFromSeed==='function'){const hh=1.70+(hashStr('statura553/'+sl)%17)/100;const gg=appearanceFromSeed(hashStr('mister/'+sl)).girth;cm=Math.round(hh*100);kg=Math.round(22.4*(cm/100)*(cm/100)*gg);}}catch(_e){}}
  /* in partita: compagni nei colori di casa, avversari nei colori dell'avversario (maglie in campo, `__CPM_PARTITA23`) */
  const PT=(typeof window!=='undefined'&&window.__CPM_PARTITA23)||null;const sq=PT?(t==="avversario"?PT.avv:(t==="giocatore"?PT.casa:null)):null;
  return {eroe,nome:nomeP,cognome,ruolo:ruolo||(eroe?E.ruolo:null)||_MESTIERE23[t]||(t==="avversario"?"Avversario":null),cm,kg,
    col:col||(eroe?E.col:null)||(sq&&sq.c)||null,col2:col2||(eroe?E.col2:null)||(sq&&sq.c2)||null};
}
/* La figurina Korward 5:7. Cornice nei colori del club (col = fondo e cornice, col2 = filetto e marchio), fascia alta KORWARD,
   ritratto QUADRATO su bianco (volti 512x512: `cover` in un quadrato = mai tagliati ne' deformati), fascia bassa col testo del
   gioco. Le scritte crescono con lo spazio: >=96 px scheda completa (nome, COGNOME, ruolo, cm/kg); 52-95 cognome e ruolo;
   sotto i 52 solo il ritratto; sotto i 40 niente marchio. */
/* [23/09 POC — FIGURINA NEL SISTEMA GRAFICO DEL GIOCO, direttive PO «il testo non deve strabordare» e «i colori del gioco
   devono essere rispettati anche dalle figurine»]
   - colori: pannello TH.card, testo TH.text/TH.muted, filetti TH.divider, ombre TH.el2/el3 (seguono il tema chiaro/scuro); la
     cornice resta nei colori del club, e senza club usa TH.primary -> TH.primaryDk; il testo sulla pastiglia del ruolo e' bianco o
     TH.text secondo il contrasto misurato (_rap944);
   - tipografia: il carattere del gioco (Barlow, ereditato), SOLO la scala FS (mai sotto FS.caption = 12 px, giro 160) e i pesi FW;
     raggi dalla scala RAD;
   - NIENTE ELLISSI: ogni riga sceglie il passo FS piu' grande che entra nella larghezza; se nemmeno FS.caption entra, il ruolo
     perde la coda dopo « · », il cognome va su due righe; le righe che non entrano in ALTEZZA non si disegnano (priorita':
     cognome, ruolo, altezza/peso, nome). Rosso __CPM_NO_CORNICE23B (cornice del primo giro). */
const _largTesto23=(t,fs,peso)=>String(t||"").length*fs*((peso||0)>=700?0.64:0.58);/* stima PRUDENTE (Barlow ~0,52-0,58 em): meglio un passo piu' piccolo che un testo che esce */
const _FONT23="'Barlow','Segoe UI',system-ui,-apple-system,Roboto,Arial,sans-serif";
function _passoFS23(t,disp,scala,peso){for(const f of scala){if(_largTesto23(t,f,peso)<=disp)return f;}return null;}
/* [23/09 POC] cifre in euro leggibili: 1.000 €, 25.000 €, 1,2 mln € */
function fmtEuro23(v){v=Math.round(+v||0);if(Math.abs(v)>=1e6)return (v/1e6).toLocaleString('it-IT',{maximumFractionDigits:1})+" mln €";return v.toLocaleString('it-IT')+" €";}
/* [giro 531 · PO-728, foto PO 01/12 «Contorno della figurina non si vede bene»] LA CORNICE CHIARA STACCA DAL RITRATTO. La cornice
   standard (grigio chiaro, PO-208) attorno a un ritratto col fondo bianco, separati da un filo BIANCO: tre chiari uno dentro l'altro, il
   bordo non si legge. Quando la cornice e' chiara (contrasto col bianco sotto 1,6:1) il filo fra cornice e ritratto diventa scuro, col
   token del tema (TH.cardBorder): stessa regola per tutte le figurine, come vuole PO-208. Rosso __CPM_NO_G531 = il filo bianco. */
function _contorno531(c1){if(typeof window!=='undefined'&&window.__CPM_NO_G531)return "0 0 0 1px rgba(255,255,255,0.85)";
  return _rap944("#ffffff",c1)<1.6?"0 0 0 1.5px "+TH.cardBorder:"0 0 0 1px rgba(255,255,255,0.85)";}
function FigurinaKorward23({url,tipo,nome,ruolo,col,col2,w,h,titolo,style,rest,chiave,fis369}){
  const D=datiFigurina23(tipo,chiave,nome,ruolo,col,col2,fis369);
  const c1=D.col||TH.primary,c2=D.col2||TH.primaryDk||TH.primary;
  const vecchia=typeof window!=='undefined'&&window.__CPM_NO_CORNICE23B;
  /* [23/09 POC — collaudo PO «il contorno della figurina taglia troppo la foto», miniatura 41 px del pop-up]
     Sotto i 52 px non c'e' testo e il marchio KORWARD non entra: la fascia alta (10 px) e il quadrato 37x37
     lasciavano alla foto il 58% della figurina. In miniatura la foto riempie tutto l'interno, bordo sottile.
     Rosso __CPM_NO_MINI23. */
  const mini=w<52&&!(typeof window!=='undefined'&&window.__CPM_NO_MINI23);
  const bordo=mini?Math.max(1.5,Math.round(w*0.035*2)/2):Math.max(2,Math.round(w*0.05));const marchio=w>=40&&!mini;
  const hTop=marchio?Math.max(10,Math.round(h*0.085)):0;const lato=w-2*bordo;
  const rag=w>=140?RAD.md:(w>=64?RAD.sm:RAD.xs),ragF=w>=140?RAD.sm:RAD.xs;
  /* testo: larghezza utile del pannello e scelta delle righe */
  const pad=w>=140?8:5,disp=lato-2*pad;
  const righe=[];
  if(w>=52&&!vecchia){
    const cogn=String(D.cognome||"").toUpperCase();
    if(cogn){const f=_passoFS23(cogn,disp,[FS.subhead,FS.bodyLg,FS.body,FS.small,FS.caption],FW.black);righe.push({k:"cognome",t:cogn,fs:f||FS.caption,a:f?1:Math.ceil(_largTesto23(cogn,FS.caption,FW.black)/Math.max(1,disp))});}
    if(D.ruolo){let r=String(D.ruolo).toUpperCase();let f=_passoFS23(r,disp-12,[FS.small,FS.caption],FW.bold);if(!f&&r.indexOf(" · ")>0){r=r.split(" · ")[0];f=_passoFS23(r,disp-12,[FS.small,FS.caption],FW.bold);}if(f)righe.push({k:"ruolo",t:r,fs:f,a:1});}
    if(D.cm){const t=D.cm+" cm · "+D.kg+" kg";const f=_passoFS23(t,disp,[FS.small,FS.caption],FW.semibold);if(f)righe.push({k:"fisico",t,fs:f,a:1});}
    if(D.nome){const f=_passoFS23(D.nome,disp,[FS.body,FS.small,FS.caption],FW.medium);if(f)righe.push({k:"nome",t:D.nome,fs:f,a:1});}
  }
  const hRiga=r=>Math.ceil(r.fs*1.18)*r.a+(r.k==="ruolo"?4:0);
  /* il ritratto prende quello che resta: almeno il 70% del lato, al massimo quadrato */
  const bassoMin=bordo;let usate=[],hTesto=0;
  const altoMax=h-(hTop||bordo)-bassoMin;
  /* [7.996.0 collaudo PO, cinque commenti «il contorno taglia troppo il volto» (procuratore, podio, classifiche,
     chiusura, la tua stagione)] LA CAUSA: sotto i 120 px le righe di testo (cognome, ruolo, fisico) potevano
     rubare alla foto fino al 30% dell'altezza, e la foto «a riempimento» perdeva fronte e mento. Il ritratto
     e' quadrato: ora la foto resta SEMPRE quadrata e intera sotto i 120 px, e il testo entra solo se c'e'
     spazio sotto (sul podio da 58 px non c'e': sparisce anche il cognome doppione, altro commento PO). La
     figurina grande (ingrandita) tiene la regola storica. Rosso __CPM_NO_FOTO24. */
  const fotoMin=Math.round(lato*((w<120&&!(typeof window!=='undefined'&&window.__CPM_NO_FOTO24))?1:0.70));
  for(const r of righe){const nx=hTesto+hRiga(r)+2;if(altoMax-fotoMin-2*pad-nx<0)break;usate.push(r);hTesto=nx;}/* priorita' rigida: se una riga non entra, non entrano nemmeno le successive */
  const hPan=usate.length?hTesto+2*Math.max(3,pad-2):0;
  const altoF=mini?h-2*bordo:((!usate.length&&w<120&&!(typeof window!=="undefined"&&window.__CPM_NO_FOTO24))?altoMax/* [7.996.0] senza testo la foto arriva in fondo: piu' alta che larga taglia solo ai lati, mai il volto */:Math.min(lato,altoMax-hPan-(usate.length?Math.max(2,Math.round(w*0.025)):0)));
  const topF=(hTop||bordo);
  const inkPill=inkSu945(c1);
  /* [giro 108 G180-08] il marchio KORWARD era bianco fisso: sulla cornice d'argento 1,54:1. L'inchiostro lo sceglie il contrasto col fondo della cornice (bianco o notte TINTE.bg). Rosso __CPM_NO_G108_08 */
  const inkMarchio=_no108("08")?"#ffffff":(_rap944("#ffffff",c1)>=_rap944(TINTE.bg,c1)?"#ffffff":TINTE.bg);/* [PO-302 V2] col tema notte TH.text e' chiaro: sulla pillola grigia #e2e8f0 faceva 1,09:1. L'inchiostro lo sceglie il contrasto */
  const ordine=["nome","cognome","ruolo","fisico"];usate.sort((a,b)=>ordine.indexOf(a.k)-ordine.indexOf(b.k));
  /* [giro 408 · PO-674, foto PO 26/11 «La cornice dell'agente e' sballata»] IL RITRATTO HA UNA CORNICE SOLA. Misura prima
     (cornice-408, 412 e 1280): senza righe di testo (procuratore nel confronto e nel primo incontro, 58x82; scheda Agente, 38x54)
     la figurina da album disegnava DUE cornici — il fondo sfumato grigio (3 px ai lati e 10 px in alto, riservati al marchio
     KORWARD che a quella larghezza non entra: la «fascia vuota in alto») e dentro l'anello bianco del riquadro della foto —
     e la foto copriva il 72,7% (85,5% a 38 px) del riquadro. Ora, quando la figurina non ha testo, e' un ritratto: la foto
     riempie tutto il riquadro (cover, volto al 28% dall'alto come prima), un solo filo nella tinta della cornice standard
     (PO-208: grigio chiaro, c1), disegnato SOPRA la foto con lo stesso raggio, e un raggio unico per cornice e foto.
     Le figurine con testo (eroe nella home, schede grandi) restano la carta da album. Rosso __CPM_NO_G408 = com'era.
     Guardiano npm run cornice-408. */
  if(!usate.length&&!(typeof window!=='undefined'&&window.__CPM_NO_G408)){
    /* [giro 616, sopra main con giro 531 · PO-728 «Contorno della figurina non si vede bene»] il filo unico segue la regola del 531:
       cornice chiara (grigio PO-208, contrasto col bianco sotto 1,6:1) → filo scuro TH.cardBorder 1,5 px, che stacca dal fondo bianco
       del ritratto; cornice scura → filo nella sua tinta. Col rosso __CPM_NO_G531 torna il filo bianco del 531 (il suo braccio rosso). */
    const filo408=(typeof window!=='undefined'&&window.__CPM_NO_G531)?"1px rgba(255,255,255,0.85)":(_rap944("#ffffff",c1)<1.6?"1.5px "+TH.cardBorder:(w>=64?2:1.5)+"px "+c1);
    return(
    <div data-cpm-figurina={tipo} data-cpm-volto="1" data-cpm-cornice408="1" title={titolo||[D.nome,D.cognome].filter(Boolean).join(" ")||undefined}
      style={{position:"relative",width:w,height:h,flexShrink:0,borderRadius:rag,overflow:"hidden",fontFamily:_FONT23,background:TH.card,
      boxShadow:w>=140?TH.el3:TH.el1,...style}} {...(rest||{})}>
      {_g236()&&<div aria-hidden="true" className="fig236" data-iniziali={[D.nome,D.cognome].filter(Boolean).map(x=>String(x).trim().charAt(0).toUpperCase()).join("").slice(0,2)||"·"}
        style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:FW.black,fontSize:Math.max(10,Math.round(w*0.36)),color:TH.muted,background:"linear-gradient(160deg,"+TH.card+","+TH.track+")"}}/>}
      <img src={url} alt={[D.nome,D.cognome].filter(Boolean).join(" ")} width={w} height={h} loading="lazy" decoding="async"
        onError={_g236()?(e=>{try{e.currentTarget.style.visibility="hidden";}catch(_e){}}):undefined}
        style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",objectPosition:"50% 28%",display:"block",borderRadius:rag}}/>
      <div aria-hidden="true" data-cpm-filo408="1" style={{position:"absolute",inset:0,borderRadius:rag,pointerEvents:"none",zIndex:3,
        boxShadow:"inset 0 0 0 "+filo408}}/>
    </div>);
  }
  return(
    <div data-cpm-figurina={tipo} data-cpm-volto="1" data-cpm-fig-piena={usate.length>=3?"1":undefined} title={titolo||[D.nome,D.cognome].filter(Boolean).join(" ")||undefined}
      style={{position:"relative",width:w,height:h,flexShrink:0,borderRadius:rag,overflow:"hidden",fontFamily:_FONT23,
      background:`linear-gradient(155deg, ${c1} 0%, color-mix(in srgb, ${c1} 62%, #000000) 60%, ${c2} 100%)`,
      boxShadow:w>=140?TH.el3:TH.el1,...style}} {...(rest||{})}>
      <div aria-hidden="true" style={{position:"absolute",inset:0,pointerEvents:"none",zIndex:2,
        background:"linear-gradient(115deg, rgba(255,255,255,0) 35%, rgba(255,255,255,0.18) 47%, rgba(255,255,255,0.05) 53%, rgba(255,255,255,0) 62%)"}}/>
      {marchio&&<div style={{height:hTop,display:"flex",alignItems:"center",justifyContent:"center",gap:6,color:inkMarchio,
        fontWeight:FW.bold,letterSpacing:w>=140?3:1,fontSize:hTop>=18?FS.small:FS.caption,lineHeight:1,textShadow:inkMarchio==="#ffffff"?"0 1px 2px rgba(0,0,0,.35)":"none",whiteSpace:"nowrap",overflow:"hidden"}}>
        {w>=140&&<span style={{width:Math.round(w*0.07),height:1,background:inkMarchio==="#ffffff"?"rgba(255,255,255,0.7)":inkMarchio}}/>}{_largTesto23("KORWARD",hTop>=18?FS.small:FS.caption,FW.bold)+6*(w>=140?3:1)<=lato?"KORWARD":null}{w>=140&&<span style={{width:Math.round(w*0.07),height:1,background:inkMarchio==="#ffffff"?"rgba(255,255,255,0.7)":inkMarchio}}/>}</div>}
      <div style={{position:"absolute",left:bordo,top:topF,width:lato,height:altoF,background:TH.card,overflow:"hidden",
        borderRadius:ragF,boxShadow:_contorno531(c1)}}>
        {_g236()&&<div aria-hidden="true" className="fig236" data-iniziali={[D.nome,D.cognome].filter(Boolean).map(x=>String(x).trim().charAt(0).toUpperCase()).join("").slice(0,2)||"·"}
          style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:FW.black,fontSize:Math.max(10,Math.round(lato*0.36)),color:TH.muted,background:"linear-gradient(160deg,"+TH.card+","+TH.track+")"}}/>}{/* [giro 236 punto 1] «figurina vuota nella scheda di fine Primavera»: il volto si carica pigro (loading=lazy) e, finche' non e' decodificato o se la rete non lo da', il riquadro era un rettangolo scuro vuoto. Ora sotto il volto ci sono le iniziali (disegnate dal CSS, fuori da innerText): a volto caricato non si vedono */}
        <img src={url} alt={[D.nome,D.cognome].filter(Boolean).join(" ")} width={lato} height={altoF} loading="lazy" decoding="async"
          onError={_g236()?(e=>{try{e.currentTarget.style.visibility="hidden";}catch(_e){}}):undefined}
          style={{position:"relative",width:"100%",height:"100%",objectFit:"cover",objectPosition:mini?"50% 30%":"50% 28%",display:"block"}}/>
      </div>
      {usate.length>0&&<div style={{position:"absolute",left:bordo,right:bordo,bottom:bordo,height:hPan,
        background:TH.card,borderRadius:ragF,padding:`0 ${pad}px`,boxSizing:"border-box",
        display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:2,textAlign:"center"}}>
        {usate.map(r=>r.k==="ruolo"
          ?<div key={r.k} style={{fontSize:r.fs,lineHeight:1.18,color:inkPill,background:c1,borderRadius:RAD.pill,padding:"1px 6px",fontWeight:FW.bold,letterSpacing:.4,whiteSpace:"nowrap"}}>{r.t}</div>
          :<div key={r.k} className={r.k==="fisico"?"cpm-num":undefined} style={{fontSize:r.fs,lineHeight:1.18,maxWidth:"100%",
              color:r.k==="cognome"?TH.text:TH.muted,fontWeight:r.k==="cognome"?FW.black:(r.k==="fisico"?FW.semibold:FW.medium),
              letterSpacing:r.k==="cognome"?.4:0,whiteSpace:r.a>1?"normal":"nowrap",wordBreak:"normal",overflowWrap:r.a>1?"anywhere":"normal"}}>{r.t.replace(/-/g,"-\u200b")}</div>)}
      </div>}
    </div>);
}

// NPC profiles: mister, giornalisti
const COACH_NPC_FACES=[
  {skin:"#f5c5a3",hair:"#2d1800",eye:"#5a3e2b",hairStyle:"short",beard:false},
  {skin:"#e8b898",hair:"#909090",eye:"#4a6b8a",hairStyle:"short",beard:true},
  {skin:"#c8956a",hair:"#1a0800",eye:"#3d2800",hairStyle:"medium",beard:false},
  {skin:"#f0c090",hair:"#909090",eye:"#5a3e2b",hairStyle:"bald",beard:false},
  {skin:"#7c4a1e",hair:"#0f0500",eye:"#2d1800",hairStyle:"short",beard:false},
  {skin:"#fad5c0",hair:"#e8d840",eye:"#5b8dd9",hairStyle:"short",beard:false},
];
const JOURNALIST_NPC_FACES=[
  {skin:"#f5c5a3",hair:"#d4a820",eye:"#5b8dd9",hairStyle:"long",beard:false},
  {skin:"#e8b898",hair:"#4a2800",eye:"#4a3728",hairStyle:"medium",beard:true},
  {skin:"#b87c4a",hair:"#1a0800",eye:"#2d1800",hairStyle:"curly",beard:false},
  {skin:"#fad5c0",hair:"#909090",eye:"#4a6b8a",hairStyle:"short",beard:false},
  {skin:"#c8956a",hair:"#1a0800",eye:"#3d2800",hairStyle:"slick",beard:true},
];
// Componente faccina NPC (mister/giornalista) — no inner components, no fragments, no switch+JSX
function NpcFace({skin,hair,eye,hairStyle,beard,type,size}){
  skin=skin||"#f5c5a3";hair=hair||"#2d1800";eye=eye||"#5a3e2b";hairStyle=hairStyle||"short";beard=beard||false;type=type||"coach";size=size||54;
  var hc=hair;
  var suit=type==="coach"?"#1e293b":"#334155";
  var isBald=hairStyle==="bald";
  var isLong=hairStyle==="long";
  var isMedium=hairStyle==="medium";
  var isCurly=hairStyle==="curly";
  var isSlick=hairStyle==="slick";
  var hasFlow=isLong||isMedium;
  var flowW=isLong?9:7;
  var flowDL=isLong?"M22 31 Q16 60 23 78":"M21 31 Q19 52 25 63";
  var flowDR=isLong?"M78 31 Q84 60 77 78":"M79 31 Q81 52 75 63";
  var mouthCol=(skin==="#f5c5a3"||skin==="#fad5c0")?"#b06858":"#7a3838";
  return(
    <svg viewBox="0 0 100 100" width={size} height={size} style={{borderRadius:"50%",display:"block",overflow:"hidden"}}>
      <circle cx="50" cy="50" r="50" fill="#e2e8f0"/>
      <path d={"M8 100 Q8 70 30 64 Q42 72 50 76 Q58 72 70 64 Q92 70 92 100Z"} fill={suit}/>
      <path d={"M36 64 Q50 79 64 64 L60 74 Q50 84 40 74Z"} fill="#f8fafc"/>
      {type==="coach"&&<path d={"M46 68 L50 90 L54 68 L52 72 L50 70 L48 72Z"} fill="#dc2626"/>}
      {type==="journalist"&&<rect x="47" y="74" width="6" height="13" rx="3" fill="#94a3b8"/>}
      <rect x="44" y="63" width="12" height="12" rx="3" fill={skin}/>
      <ellipse cx="50" cy="49" rx="27" ry="29" fill={skin}/>
      {!isBald&&!isCurly&&!isSlick&&<ellipse cx="50" cy="23" rx="28" ry="14" fill={hc}/>}
      {isCurly&&<ellipse cx="50" cy="21" rx="30" ry="17" fill={hc}/>}
      {isCurly&&<circle cx="27" cy="33" r="9" fill={hc}/>}
      {isCurly&&<circle cx="73" cy="33" r="9" fill={hc}/>}
      {isSlick&&<path d={"M22 18 Q50 8 78 18 Q80 38 76 34 Q50 22 24 34 Z"} fill={hc}/>}
      {hasFlow&&<path d={flowDL} stroke={hc} strokeWidth={flowW} fill="none" strokeLinecap="round"/>}
      {hasFlow&&<path d={flowDR} stroke={hc} strokeWidth={flowW} fill="none" strokeLinecap="round"/>}
      <ellipse cx="23" cy="49" rx="4" ry="7" fill={skin}/>
      <ellipse cx="77" cy="49" rx="4" ry="7" fill={skin}/>
      <path d={"M33 37 Q40 34 45 37"} stroke={hc} strokeWidth="2.8" fill="none" strokeLinecap="round"/>
      <path d={"M55 37 Q60 34 67 37"} stroke={hc} strokeWidth="2.8" fill="none" strokeLinecap="round"/>
      <ellipse cx="39" cy="45" rx="6" ry="5.5" fill="white"/>
      <circle cx="39" cy="45" r="3.5" fill={eye}/>
      <circle cx="40.2" cy="43.8" r="1.4" fill="#111"/>
      <circle cx="38.2" cy="43.5" r="0.7" fill="white" opacity="0.75"/>
      <ellipse cx="61" cy="45" rx="6" ry="5.5" fill="white"/>
      <circle cx="61" cy="45" r="3.5" fill={eye}/>
      <circle cx="62.2" cy="43.8" r="1.4" fill="#111"/>
      <circle cx="60.2" cy="43.5" r="0.7" fill="white" opacity="0.75"/>
      <circle cx="47.5" cy="56" r="1.3" fill={hc} opacity="0.20"/>
      <circle cx="52.5" cy="56" r="1.3" fill={hc} opacity="0.20"/>
      <path d={"M41 63 Q50 69 59 63"} stroke={mouthCol} strokeWidth="2.2" fill="none" strokeLinecap="round"/>
      {beard&&<ellipse cx="50" cy="67" rx="22" ry="9" fill={hc} opacity="0.42"/>}
    </svg>
  );
}
function npcFaceIdx(name){var s=name||"mister";var n=0;for(var i=0;i<s.length;i++)n+=s.charCodeAt(i);return Math.abs(n)%COACH_NPC_FACES.length;}
/* [7.428.0 collaudo PO, screenshot «IL MISTER TI CERCA — Mister Bellandi»: «ma ha il volto di una donna?»]
   IL MISTER HA LA FACCIA DEL MISTER. Il ritratto era un micah a briglia sciolta sul seed del nome — e micah,
   libero, pesca anche acconciature lunghe, colori fantasia (lilla, turchese) e orecchini: misurato sulla
   griglia dei 16 COACH_NAMES, 6 su 16 uscivano incoerenti con la persona («Mister Bellandi» capelli viola e
   volto femminile — lo screenshot del collaudo). Qui si RIUSA la palette COACH_NPC_FACES (definita per i
   volti del mister e mai piu' collegata) via npcFaceIdx: carnagione e colore capelli dalla palette,
   acconciatura vincolata alle varianti corte maschili (fonze/dannyPhantom, mrClean per il calvo), barba dove
   la palette la dichiara, niente orecchini ne' ombretto, bocca sobria. Deterministico per nome, come prima. */
function npcCoachAvOpts(coachName){
  const f=COACH_NPC_FACES[npcFaceIdx(coachName)]||COACH_NPC_FACES[0];
  const _hm={short:"fonze",medium:"dannyPhantom",bald:"mrClean"};
  const _hc=String(f.hair).replace('#','');
  return{skinColor:[String(f.skin).replace('#','')],hairColor:[_hc],
    micah:{hair:[_hm[f.hairStyle]||"fonze"],hairProbability:f.hairStyle==="bald"?0:100,
      earringsProbability:0,facialHairProbability:f.beard?100:0,facialHair:["beard"],
      facialHairColor:[_hc],eyeShadowColor:["transparent"],
      mouth:["smile","smirk"],glassesProbability:20,glassesColor:["2d3748"]}};
}
function NpcFaceCoach({coachName,size}){return <Figurina tipo="mister" chiave={coachName||"mister"} larg={Math.round((size||52)*5/7)}/>;}

/* ========================================
   PLAYER 3D VIEWER
======================================== */
/* [giro 63 PO-171/PO-072] Qui c'erano il ritratto 3D CH38 (renderHeroPhoto, 5.50) e AvatarPhoto (assets/avatar-<id>.png, 5.69.4):
   nessun chiamante dal 7.973 (i menu mostrano Figurina). Tolti senza cambio di comportamento; storia in docs/RELEASE_HISTORY.md.
   src/12 chiama ancora _disposeHeroPhotoRenderer sotto `typeof ... === "function"`: ora e' un no-op, come lo era gia' di fatto. */
function Player3DViewer({avatarData,clubColor="#2563eb",width="100%",height="280px",animate=true}){
  const containerRef=useRef(null);
  const stateRef=useRef({renderer:null,animId:null,isDragging:false,lastX:0,playerGroup:null,bodyMesh:null,t:0});

  useEffect(()=>{
    const el=containerRef.current;
    if(!el||!THREE)return;
    const sr=stateRef.current;
    const av=avatarData||AVATARS[0];

    // Scene
    const scene=new THREE.Scene();
    const w=el.clientWidth||220,h=el.clientHeight||220;
    const camera=new THREE.PerspectiveCamera(55,w/h,0.1,100);
    camera.position.set(0,1.2,4.5);
    camera.lookAt(0,0.5,0);

    const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
    renderer.setSize(w,h);
    renderer.setClearColor(0xf0f7ff,1);
    renderer.shadowMap.enabled=true;
    el.appendChild(renderer.domElement);
    sr.renderer=renderer;

    // Lights
    scene.add(new THREE.AmbientLight(0xffffff,0.7));
    const dLight=new THREE.DirectionalLight(0xffffff,0.9);
    dLight.position.set(4,8,6);
    dLight.castShadow=true;
    scene.add(dLight);

    // Helper: hex → THREE color
    const col=hex=>new THREE.Color(hex);
    const mat=hex=>new THREE.MeshPhongMaterial({color:col(hex)});
    const mesh=(geo,hex)=>{const m=new THREE.Mesh(geo,mat(hex));m.castShadow=true;m.receiveShadow=true;return m;};

    const group=new THREE.Group();
    group.position.set(0,-1.5,0);
    scene.add(group);
    sr.playerGroup=group;

    // Head
    const head=mesh(new THREE.SphereGeometry(0.55,24,24),av.skin||"#f5c5a3");
    head.position.set(0,2.55,0);
    group.add(head);

    // Hair
    if(av.style!=="bald"){
      const hair=mesh(new THREE.SphereGeometry(0.6,24,24),av.hair||"#2d1800");
      hair.scale.set(1,0.55,1);
      hair.position.set(0,2.85,0);
      group.add(hair);
    }

    // Eyes
    const eyeGeo=new THREE.SphereGeometry(0.08,8,8);
    const eyeMat=new THREE.MeshPhongMaterial({color:col(av.eye||"#5a3e2b")});
    const eyeL=new THREE.Mesh(eyeGeo,eyeMat);eyeL.position.set(-0.18,2.6,0.5);group.add(eyeL);
    const eyeR=new THREE.Mesh(eyeGeo,eyeMat);eyeR.position.set(0.18,2.6,0.5);group.add(eyeR);

    // Beard
    if(av.beard){
      const beardMat=new THREE.MeshPhongMaterial({color:col(av.hair||"#2d1800"),transparent:true,opacity:0.65});
      const beard=new THREE.Mesh(new THREE.TorusGeometry(0.32,0.08,8,12),beardMat);
      beard.scale.set(1,0.5,1);
      beard.position.set(0,2.3,0.1);
      group.add(beard);
    }

    // Body / jersey
    const body=mesh(new THREE.CylinderGeometry(0.38,0.32,1.1,12),clubColor);
    body.position.set(0,1.55,0);
    group.add(body);
    sr.bodyMesh=body;

    // Arms
    const armGeo=new THREE.CylinderGeometry(0.14,0.12,0.9,8);
    const armMat=new THREE.MeshPhongMaterial({color:col(clubColor)});
    const armL=new THREE.Mesh(armGeo,armMat);armL.position.set(-0.52,1.6,0);armL.rotation.z=0.25;group.add(armL);
    const armR=new THREE.Mesh(armGeo,armMat);armR.position.set(0.52,1.6,0);armR.rotation.z=-0.25;group.add(armR);

    // Legs
    const legGeo=new THREE.CylinderGeometry(0.17,0.14,1.0,8);
    const legMat=new THREE.MeshPhongMaterial({color:col("#1e293b")});
    const legL=new THREE.Mesh(legGeo,legMat);legL.position.set(-0.2,0.55,0);group.add(legL);
    const legR=new THREE.Mesh(legGeo,legMat);legR.position.set(0.2,0.55,0);group.add(legR);

    // Animation loop
    const loop=()=>{
      sr.animId=requestAnimationFrame(loop);
      if(animate){
        sr.t=(sr.t||0)+0.016;
        if(sr.bodyMesh)sr.bodyMesh.scale.y=0.97+Math.sin(sr.t*Math.PI)*0.03;
        sr.playerGroup.rotation.y+=0.004;
      }
      renderer.render(scene,camera);
    };
    loop();

    // Mouse drag rotate
    const onDown=e=>{sr.isDragging=true;sr.lastX=e.clientX??e.touches?.[0]?.clientX??0;};
    const onMove=e=>{
      if(!sr.isDragging)return;
      const x=e.clientX??e.touches?.[0]?.clientX??0;
      sr.playerGroup.rotation.y+=(x-sr.lastX)*0.01;
      sr.lastX=x;
    };
    const onUp=()=>{sr.isDragging=false;};
    el.addEventListener("mousedown",onDown);
    window.addEventListener("mousemove",onMove);
    window.addEventListener("mouseup",onUp);
    el.addEventListener("touchstart",onDown,{passive:true});
    window.addEventListener("touchmove",onMove,{passive:true});
    window.addEventListener("touchend",onUp);

    // Resize
    const ro=new ResizeObserver(()=>{
      const nw=el.clientWidth,nh=el.clientHeight;
      camera.aspect=nw/nh;camera.updateProjectionMatrix();
      renderer.setSize(nw,nh);
    });
    ro.observe(el);

    return()=>{
      cancelAnimationFrame(sr.animId);
      ro.disconnect();
      el.removeEventListener("mousedown",onDown);
      window.removeEventListener("mousemove",onMove);
      window.removeEventListener("mouseup",onUp);
      el.removeEventListener("touchstart",onDown);
      window.removeEventListener("touchmove",onMove);
      window.removeEventListener("touchend",onUp);
      try{renderer.forceContextLoss();}catch(_e){}renderer.dispose();// 5.69.3: forceContextLoss RILASCIA il contesto WebGL (dispose da solo NON lo fa) → i contesti non si accumulano e non "rubano" quello della partita (fix campo nero)
      if(renderer.domElement.parentNode===el)el.removeChild(renderer.domElement);
    };
  },[avatarData,clubColor,animate]);

  return <div ref={containerRef} style={{width,height,overflow:"hidden",borderRadius:RAD.md,cursor:"grab"}}/>;
}

/* ========================================
   EUROPEAN CLUBS DATABASE  (req #11,#12)
======================================== */
const mkT=(id,n,a,p,c,c2,nat,lg)=>({id,n,a,p,c,c2,nat,lg});
