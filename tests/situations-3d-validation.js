#!/usr/bin/env node
/* ============================================================================
   CPM — SUITE DI VALIDAZIONE AUTOMATICA SITUATIONS (motore 3D)
   ----------------------------------------------------------------------------
   Esegue logicamente OGNI situation × azione del database e valida:
     • classificazione highlight (deriveHL reale)
     • traiettoria + fisica del pallone (formule d'arco REALI, eval dal sorgente)
     • sincronizzazione testo→variante→traiettoria→outcome
     • coerenza tattica (far/near post, cutback, one-on-one…)
     • regia (camera tiene palla/eroe in campo, sopra il terreno, non dentro l'azione)
     • completezza post-highlight (goal/save/post/wide/blocked)
     • realism score per sottosistema + complessivo
   Output: report markdown + json con classifica delle peggiori.

   LIMITE NOTO: questo ambiente non ha browser/WebGL. Screenshot reali, replay
   video e raycast camera-dentro-mesh a livello di pixel NON sono prodotti qui
   (richiedono una harness puppeteer+WebGL — vedi sezione "browser-only" nel report).
   Tutto il resto è validato analiticamente sulle formule reali del motore.
   ============================================================================ */
const fs=require('fs');
const HTML='/home/user/Carrier-manager-/CARRIER-MANAGER-AV.html';
const src=fs.readFileSync(HTML,'utf8');
const L=src.split('\n');

// ---------- util ----------
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function findLine(re,from=0){for(let i=from;i<L.length;i++)if(re.test(L[i]))return i;return -1;}
function sliceFn(startRe,endRe){const a=findLine(startRe);if(a<0)return null;for(let i=a;i<L.length;i++)if(endRe.test(L[i]))return L.slice(a,i+1).join('\n');return null;}

// ---------- 1. estrai codice REALE: deriveIntent/deriveBallState/deriveSitCine, S, A, SITUATIONS, hlBallState, deriveHL ----------
// CINE-DECOUPLE: S() congela sit.ballState/sit.cine via deriveBallState/deriveSitCine, e sit.intent via
//   deriveIntent. Vanno estratte tutte e tre o i campi sarebbero null e hlBallState/deriveHL (lettori
//   puri) divergerebbero dal browser. Sono function-decl (hoisted) → l'ordine nel combo è indifferente.
const diSrc=sliceFn(/^function deriveIntent\(/,/^}/)||'';
const dbsSrc=sliceFn(/^function deriveBallState\(/,/^}/)||'';
const dscSrc=sliceFn(/^function deriveSitCine\(/,/^}/)||'';
const sIdx=findLine(/^const S=\(text,zones,mz,sz,actions/);
const aIdx=findLine(/^const A=\(label,stat,bon,rew,fail,nrg\)/);
const sitStart=findLine(/^const SITUATIONS=\[/);
let sitEnd=-1;for(let i=sitStart;i<L.length;i++){if(/^\];/.test(L[i])){sitEnd=i;break;}}
const bsStart=findLine(/^function hlBallState\(sit\)\{/);
let bsEnd=-1;for(let i=bsStart+1;i<bsStart+40;i++){if(L[i].trim()==='}'){bsEnd=i;break;}}
const _pdStart=findLine(/^function hlPreDribble\(label\)\{/);/* [7.999.145 PO-068] il dribbling di preparazione sta subito sopra deriveHL e va estratto con lei */
const dhStart=_pdStart>=0?_pdStart:findLine(/^function deriveHL\(sit,act\)\{/);
/* [7.597.0 - L'ESTRATTORE SI ROMPEVA PER UN COMMENTO] Questa ricerca si fermava a 120 righe dall'inizio
   di deriveHL. Quella funzione contiene decine di righe di note (ogni ramo porta la misura che lo ha
   deciso), e bastava aggiungerne una perche' la riga di chiusura finisse oltre la finestra: dhEnd restava
   a -1, l'estrazione falliva con deriveHL is not defined e il GATE DIVENTAVA ROSSO PER UN COMMENTO. E'
   successo davvero, ed e' costato mezz'ora di caccia ai caratteri speciali sbagliata in pieno.
   Il tetto non proteggeva da niente: se la riga non c'e', il fallimento arriva comunque. Ora si cerca
   fino alla fine del file, e se non si trova lo si dice con parole che indicano dove guardare. */
let dhEnd=-1;for(let i=dhStart;i>=0&&i<L.length;i++){if(/^return\{type,pattern,variant(,pre)?\};$/.test(L[i].trim())){dhEnd=i+1;break;}}
if(dhStart>=0&&dhEnd<0)console.error('estrazione deriveHL: manca la riga di chiusura return{type,pattern,variant}; — se e\' stata riscritta, aggiorna questo marcatore');

let SITUATIONS,deriveHL,hlBallState,comboSrc;/* [giro 808] il testo dell'estratto, per il guardiano estratti-808 */
try{
  const combo=comboSrc=
    diSrc+'\n'+dbsSrc+'\n'+dscSrc+'\n'+
    L.slice(sIdx,aIdx+1).join('\n').replace(/const /g,'var ')+'\n'+
    L.slice(sitStart,sitEnd+1).join('\n').replace('const SITUATIONS','var SITUATIONS')+'\n'+
    L.slice(bsStart,bsEnd+1).join('\n')+'\n'+
    L.slice(dhStart,dhEnd+1).join('\n')+'\n'+
    'globalThis.__S=SITUATIONS;globalThis.__D=deriveHL;globalThis.__B=hlBallState;';
  (0,eval)(combo);
  SITUATIONS=globalThis.__S;deriveHL=globalThis.__D;hlBallState=globalThis.__B;
}catch(e){console.error('FATAL extract S/A/SIT/deriveHL:',e.message);process.exit(1);}
if(typeof hlBallState!=='function'){console.error('FATAL: hlBallState non estratto dal sorgente');process.exit(1);}

// ---------- 2. estrai blocco REALE di lancio-arco (eval, zero paraphrasi) ----------
// dal blocco "const _rz=(Math.random()-.5);" fino alla chiusura del ramo cross.
const rzIdx=findLine(/const _rz=\(Math\.random\(\)-\.5\)/);
// includi tutti i rami: penalty, shot, header, cross E freekick (l'ultimo del blocco)
// [7.196.0 S3] il blocco non finisce piu' col ramo freekick: a valle dei literal per-variante c'e' la
// normalizzazione della DURATA sulla distanza, che fa parte della traiettoria e va valutata anche qui.
let arcEnd=-1;for(let i=rzIdx;i<rzIdx+220;i++){if(/ARC_BLOCK_END/.test(L[i])){
  // dal marcatore si avanza fino alla graffa che CHIUDE il blocco di normalizzazione (riga di sola parentesi)
  // [7.554.0] la graffa che chiude il blocco puo' essere INCOLLATA a un commento: dal 7.512.0 la riga e'
  //   `...guardia dell'else-chain. */}` e il vecchio schema (riga di SOLA parentesi) non la vedeva piu'.
  //   L'estrattore moriva col FATAL e il check a valle ereditava il JSON del giro precedente — sei giorni
  //   di verde falso in locale contro il rosso vero in CI. Ora si accetta anche la graffa a fine riga.
  for(let j=i;j<i+24;j++){if(/^\s*\}\s*$/.test(L[j])||/\*\/\}\s*$/.test(L[j])){arcEnd=j;break;}}
  break;}}// finestra 220: il blocco-arco cresce a ogni rifinitura delle traiettorie (F4/F5/F6, 7.213-7.216) — se e troppo stretta l'estrazione fallisce e la suite muore con un FATAL invece di validare
if(arcEnd<0){console.error('FATAL: ramo freekick dell\'arco non trovato — il blocco potrebbe essere cambiato');process.exit(1);}
const arcBlock=L.slice(rzIdx,arcEnd+1).join('\n');
/* [7.554.0] IL VOCABOLARIO DEI GESTI ENTRA NEL MODELLO. Dal 7.534 il blocco-arco chiede a `gestoDi(fam,var)`
   la FORMA del volo (`prof`: tesa · campana · null) — e nel sandbox del modello quella funzione non esisteva:
   `computeArc ha lanciato: gestoDi is not defined`, 218 combinazioni su 573. Restava invisibile perche' il
   check a valle rileggeva un JSON vecchio di sei giorni. Ora il vocabolario si ESTRAE DAL SORGENTE come tutto
   il resto (niente copia a mano che marcisce): se domani una variante cambia profilo, il modello lo segue. */
const gIdx=findLine(/^\s*const GESTI=\{/);
if(gIdx<0){console.error('FATAL: vocabolario GESTI non trovato nel sorgente');process.exit(1);}
let gEnd=-1;for(let i=gIdx;i<gIdx+40;i++){if(/const gestoDi=/.test(L[i])){gEnd=i;break;}}
if(gEnd<0){console.error('FATAL: gestoDi non trovato dopo GESTI');process.exit(1);}
let gClose=-1;for(let i=gEnd;i<gEnd+8;i++){if(/return \(varn&&f\[varn\]\)\|\|f\.base\|\|null;\};/.test(L[i])){gClose=i;break;}}
if(gClose<0){console.error('FATAL: chiusura di gestoDi non trovata');process.exit(1);}
const gestiBlock=L.slice(gIdx,gClose+1).join('\n');
function arcFnSrc(){
  // arcBlock usa Math.random(): lo shadowiamo passandolo come parametro a una IIFE
  // (niente "var Math" nello scope esterno → evita il trap di hoisting che lo rende undefined).
  return `(function(t,P,AWAY_GOAL_X,RND){
    var ballArcH=0,ballArcDur=0,ballArcTgtX=0,ballArcTgtZ=0,ballArcT=0,ballArcActive=false,ballArcTgtY=0.22;/* [7.215.0] altezza d'arrivo dell'arco · [7.794.0] quota di terra del pallone: 0,65 -> 0,22, il pallone poggia sull'erba */
    var clamp=function(v,a,b){return Math.max(a,Math.min(b,v));};/* F4/F5: l'arco reale usa clamp (traiettoria=conseguenza della DECISIONE) → va fornito nello scope eval */
    /* [giro 799, PO-1044] il blocco-arco dal giro 738 (PO-886) legge _CPM_TEST nel ramo del rigore (gancio del banco
       __CPM_RZ738): nel sandbox non esisteva e computeArc lanciava «_CPM_TEST is not defined» su gi5 e gi58 (10 combinazioni),
       rosso nel quick-gate E nel gate completo (stesso check). Il gioco definisce _CPM_TEST in cima al sorgente, il modello no:
       qui il banco e' SPENTO (il modello valuta il percorso di gioco vero, con _rz). Rosso di prova: CPM_NO_G799=1. */
    ${process.env.CPM_NO_G799?'':'var _CPM_TEST=false,_SIT_TEST=false;'}
    ${gestiBlock}
    (function(Math){
      ${arcBlock}
    })(Object.assign(Object.create(globalThis.Math),{random:RND}));
    return {ballArcH,ballArcDur,ballArcTgtX,ballArcTgtZ,ballArcTgtY};
  })`;
}
/* [giro 808, PO-1045] CPM_DUMP_ESTRATTI=<file>: scrive il testo dei blocchi estratti dal sorgente (quelli che il modello valuta
   con eval) e ferma qui, senza report: lo legge il guardiano estratti-808, che cerca gli identificatori non definiti. */
if(process.env.CPM_DUMP_ESTRATTI){fs.writeFileSync(process.env.CPM_DUMP_ESTRATTI,JSON.stringify({combo:comboSrc,arc:arcFnSrc()}));process.exit(0);}
function computeArc(t,variant,playerY,rnd,playerX=50){
  const fn=arcFnSrc();
  return (0,eval)(fn)(t,{hlVariant:variant,playerY,playerX},46,rnd);
}

// ---------- 3. guardie di consistenza (il modello non può divergere in silenzio) ----------
const guards=[];
const guard=(name,ok)=>guards.push({name,ok});
guard('AWAY_GOAL_X=46 nel sorgente', /const AWAY_GOAL_X=46/.test(src));
guard('G2X=(gx-50)', /G2X=gx=>\(gx-50\)/.test(src));
/* [7.554.0] LA GUARDIA ERA VECCHIA, NON IL MOTORE. Dal 7.547 l'altezza dell'arco non e' piu' una sinusoide
   scritta a mano ma un PROFILO DI PANCIA (`_belly547`): 'tesa' e 'campana' sono varianti, e in assenza di
   profilo il valore torna esattamente a Math.sin(u*PI) — cioe' la parabola classica e' conservata come
   DEFAULT. La guardia cercava ancora il letterale vecchio e falliva su un motore corretto.
   Ora si asserisce l'INVARIANTE, in due pezzi: la forma dell'altezza (pancia x ampiezza + corda fra quota di
   contatto e quota d'arrivo) e il fatto che senza profilo la pancia SIA la sinusoide. Cosi' la guardia non
   marcisce alla prossima rifinitura del profilo, ma continua a inchiodare un cambio di forma vero.
   ⚠️ LIMITE DICHIARATO: questo modello analitico valuta il profilo DEFAULT. Sui rami 'tesa' e 'campana' le
   sue quote sono un'approssimazione — non un errore del motore, un limite del modello, ed e' scritto qui. */
guard('altezza dell\'arco: pancia*ampiezza + corda contatto→arrivo', /ball\.position\.y=0\.22\+[A-Za-z0-9_$]+\*ballArcH\+\(ballArcY0-0\.22\)\*\(1-u\)\+\(ballArcTgtY-0\.22\)\*u/.test(src));
guard('senza profilo la pancia resta sin(u*PI) (parabola classica conservata)', /:Math\.sin\(u\*Math\.PI\);/.test(src));
guard('arco con quota di contatto e di arrivo (7.214/7.215)', /\(ballArcY0-0\.22\)\*\(1-u\)\+\(ballArcTgtY-0\.22\)\*u/.test(src));
guard('outcome: goal→in_net/in_net_high', /hlPostArcType=\(_hv==="shot_chip"\|\|_hv==="shot_volley"\)\?"in_net_high":"in_net"/.test(src));
guard('outcome: cross→cross_goal', /_ht==="cross"\)\{hlPostArcT=0;hlPostArcType="cross_goal"/.test(src));
guard('outcome success: pass→assist_recv→assist_shot', /_hs===true&&_ht==="pass"\)\{[\s\S]{0,900}?hlPostArcType="assist_recv"/.test(src) && /hlPostArcType===\"assist_shot\"/.test(src) && /:"assist_shot";(?:sr\.current\._cg102=\(hlPostArcType==="cross_goal"\);)?hlPostArcT=0/.test(src)); /* [giro 105] il giro 102 (b869b58) ha inserito la marca _cg102 fra assegnazione e reset del post-arco: la guardia la ammette ESPLICITAMENTE (nient'altro), l'invariante assegnazione→reset resta inchiodato */ // [7.8.28 QA] il ramo pass-success ha ora chance/goal PRIMA di assist_recv (7.1.2/7.8.10) e l'assegnazione assist_shot è un ternario SWITCH→cross_goal (5.43.7) — la guardia valida l'invariante (stage assist_recv→assist_shot raggiungibile), non il literal esatto
guard('outcome fail: palo decision-driven (_ek|| roll<0.20)→hit_post', /_isPost=_ek\?\(_ek==="post"\):\(_isShotHL&&_roll<0\.20\)/.test(src) && /if\(_isPost\)\{[\s\S]*?hlPostArcType="hit_post"/.test(src));
guard('outcome fail: parata decision-driven (_ek|| roll<0.85), split save/wide', /_isSave=_ek\?\(_ek==="saved"\|\|_ek==="save"\):\(_isShotHL&&_roll<0\.85\)/.test(src) && /_isSave\?"save":"wide"/.test(src));
guard('camera FAR_POST_CROSS side-tracking', /_pat==="FAR_POST_CROSS"\)\{cPx=clamp\(fX-6/.test(src));
guard('arc cross_far_post tgtZ=-_side*(11..)', /cross_far_post"\)\{ballArcH=[\d.]+;ballArcDur=[\d.]+;ballArcTgtX=AWAY_GOAL_X-9/.test(src) && /cross_far_post.*ballArcTgtZ=-_side\*\(11/.test(src)); // [7.213.0] l'invariante è il palo LONTANO (tgtX/-_side), non i valori dell'arco: quelli sono taratura e cambiano
guard('fix: dribble/build/tackle(non-def)-gol → in_net', /\(_ht==="dribble"\|\|_ht==="build"\|\|\(_ht==="tackle"&&!P\.hlDef\)\)&&P\.hlReward==="goal"\)\{[\s\S]{0,400}?hlPostArcType="in_net"/.test(src)); // [7.8.28 QA] il ramo ha ora la guardia chance (5.90.0/7.8.10) prima di in_net — la guardia valida l'invariante, non il literal esatto
guard('fix: hlReward passato come prop', /hlReward=\{chosenAct\?\.rew\|\|null\}/.test(src));
guard('fix: shot_curled palo lontano usa -_side', /shot_curled.*ballArcTgtZ=-_side\*/.test(src));
guard('fix: header_far_post usa -_side', /header_far_post.*ballArcTgtZ=-_side\*/.test(src));
guard('fix: near_post_cross clamp TgtX byline+speed', /_cp\+45/.test(src));
/* [7.213.0] l'invariante non è «9.0» (era il DOPPIO di una traversa: ogni rigore leggeva come un pallonetto)
   ma la RELAZIONE — il cucchiaio deve restare nettamente più alto del rigore normale. */
guard('fix: penalty_panenka arco più alto del rigore normale', (()=>{
  const m=src.match(/penalty_panenka"\)\{ballArcH=([\d.]+);[^}]*\}else\{ballArcH=([\d.]+);/);
  return !!m && parseFloat(m[1])>parseFloat(m[2])*1.6;
})());

// ---------- 4. modello outcome (puro: dipende solo da success,type,variant,roll) ----------
//   NB: dal Decision Engine (serie F) l'esito reale deriva da P.hlOutcomeKind; questo modello a
//   `roll` rispecchia il ramo FALLBACK (quando hlOutcomeKind è assente) — soglie identiche al sorgente.
function outcomePostHL(success,type,variant,roll,reward){
  const isShot=type==='shot'||type==='penalty'||type==='freekick'||type==='header';
  if(success){
    if(isShot)return{post:(variant==='shot_chip'||variant==='shot_volley'||variant==='penalty_panenka')?'in_net_high':'in_net',outcome:'goal'};
    if(type==='cross')return{post:'cross_goal',outcome:'goal'};
    if(type==='pass')return{post:'assist_shot',outcome:'assist'};
    // dribbling/costruzione/pressing che valgono un gol → palla in rete; altrimenti pugno
    if((type==='dribble'||type==='build'||type==='tackle')&&reward==='goal')return{post:'in_net',outcome:'goal'};
    return{post:'hero_fist',outcome:'win_duel'};
  }
  if(isShot&&roll<0.20)return{post:'hit_post',outcome:'post'};
  if(isShot)return{post:'deflect',outcome:roll<0.85?'save':'wide'};
  return{post:'deflect',outcome:'blocked'};
}
// completezza post-HL: ogni outcome deve avere una catena di animazione gestita
const POSTHL_HANDLED={in_net:1,in_net_high:1,cross_goal:1,assist_shot:1,hero_fist:1,hit_post:1,deflect:1};
const OUTCOME_PHASES={ // passaggi visivi attesi → usati per lo score di sincronizzazione
  goal:['arrivo_palla','contatto','traiettoria_in_rete','rete_si_muove','esultanza'],
  post:['impatto_palo','rimbalzo','reazione'],
  save:['tuffo_portiere','contatto_palla','respinta','recupero'],
  wide:['conclusione','palla_esce'],
  blocked:['difensore','deviazione'],
  assist:['passaggio','corsa_compagno','conclusione'],
  win_duel:['contrasto','recupero_palla'],
};

// ---------- 5. mappa di campo (reale) ----------
const G2X=gx=>(gx-50), G2Z=gy=>(gy-50)*0.68;
const FIELD={xMin:-50,xMax:50,zMin:-34,zMax:34}; const AWAY_GOAL_X=46;
const zoneCenter=z=>z?{x:(z.x[0]+z.x[1])/2,y:(z.y[0]+z.y[1])/2}:{x:50,y:50};
// origine laterale del pallone? (per validare la coerenza dei cross)
function isWide(sit){
  const z=sit.zones||[];
  if(z.includes('fascia'))return true;
  const sz=sit.startZone;
  if(sz&&sz.y){const my=(sz.y[0]+sz.y[1])/2;if(my<30||my>70)return true;}
  return /fascia|fondo|rimessa laterale|sovrapposizione/i.test(sit.text||'');
}

// ---------- 6. simulazione traiettoria + validatori ----------
const ARC_TYPES=new Set(['shot','cross','header','penalty','freekick']);
function simulate(sit,act){
  const cls=deriveHL(sit,act); // {type,pattern,variant}
  const sz=sit.startZone||sit.zones&&null;
  const start=zoneCenter(sit.startZone);              // game coords del punto d'avvio (eroe+palla)
  const S={x:G2X(start.x),y:0.22,z:G2Z(start.y)};/* [7.794.0] quota di terra del pallone */
  const issues=[];                                    // {cat,sev,msg}
  const add=(cat,sev,msg)=>issues.push({cat,sev,msg});

  // --- HERO presente e in campo ---
  if(start.x<2||start.x>99||start.y<1||start.y>99)add('hero','warn','posizione iniziale eroe ai limiti del campo');
  // l'eroe è sempre l'attore della situation → presenza garantita per costruzione

  // --- ARCO + FISICA PALLONE ---
  let arc=null,samples=[];
  if(ARC_TYPES.has(cls.type)){
    try{arc=computeArc(cls.type,cls.variant,start.y,()=>0.5,start.x);}catch(e){add('ball','fail','computeArc ha lanciato: '+e.message);}
    if(arc){
      const{ballArcH,ballArcDur,ballArcTgtX,ballArcTgtZ,ballArcTgtY}=arc;
      const T={x:ballArcTgtX,z:ballArcTgtZ};
      // campiona la parabola reale
      const N=24,maxSpeed=[];
      let prev=null;
      for(let i=0;i<=N;i++){const u=i/N;
        const x=S.x+(T.x-S.x)*u, z=S.z+(T.z-S.z)*u, y=0.22+Math.sin(u*Math.PI)*ballArcH+((ballArcTgtY==null?0.22:ballArcTgtY)-0.22)*u;/* [7.794.0] quota di terra 0,65 -> 0,22 *//* [7.215.0] la corda sale verso l'altezza d'arrivo */
        const p={x,y,z,u};samples.push(p);
        if(prev){const d=Math.hypot(p.x-prev.x,p.y-prev.y,p.z-prev.z);maxSpeed.push(d/(ballArcDur/N));}
        prev=p;
      }
      // visibile: mai sotto il terreno, mai assurdamente alta
      if(samples.some(p=>p.y<0))add('ball','fail','pallone sotto il terreno (y<0)');
      if(ballArcH>14)add('ball','warn','altezza arco eccessiva ('+ballArcH.toFixed(1)+'m) — poco realistica');
      // in campo: target non oltre la porta+rete, non fuori dai lati
      if(ballArcTgtX>48.5)add('ball','fail','target X oltre la linea di porta/rete ('+ballArcTgtX.toFixed(1)+')');
      if(Math.abs(ballArcTgtZ)>FIELD.zMax)add('ball','fail','target Z fuori dal campo ('+ballArcTgtZ.toFixed(1)+')');
      // direzione: tiri/cross/colpi di testa progrediscono verso la porta avversaria (+x)
      if(ballArcTgtX<=S.x)add('ball','warn','la palla non avanza verso la porta avversaria (tgtX<=startX)');
      // velocità plausibile (m/s sul modello): 6–60
      const vmax=Math.max(...maxSpeed,0);
      if(vmax>75)add('ball','warn','velocità di picco non plausibile ('+vmax.toFixed(0)+' u/s)');
      if(ballArcDur<0.2)add('ball','warn','durata arco troppo breve ('+ballArcDur+'s) — rischio scatto/teletrasporto');
      // no teletrasporto: passo massimo tra campioni coerente
      const steps=samples.slice(1).map((p,i)=>Math.hypot(p.x-samples[i].x,p.y-samples[i].y,p.z-samples[i].z));
      const stepMax=Math.max(...steps),stepAvg=steps.reduce((a,b)=>a+b,0)/steps.length;
      if(stepMax>stepAvg*4)add('ball','warn','discontinuità di passo (possibile scatto)');
    }
  }

  // --- SINCRONIZZAZIONE testo/label → variante → traiettoria ---
  const lbl=(act.label||'').toLowerCase(), txt=(sit.text||'').toLowerCase();
  const mentionsFar=/secondo palo|palo lontano/.test(lbl)||/secondo palo|palo lontano/.test(txt);
  if(mentionsFar&&cls.type==='cross'&&cls.variant!=='cross_far_post')
    add('sync','fail','testo dice "secondo palo" ma il cross non è far_post (è '+cls.variant+')');
  if(mentionsFar&&cls.type==='header'&&cls.variant!=='header_far_post')
    add('sync','fail','testo dice "secondo palo" ma il colpo di testa non è far_post (è '+cls.variant+')');
  if(mentionsFar&&arc){ // la palla deve davvero arrivare sul lato lontano
    const side=(start.y<50)?-1:1; // lato di provenienza
    if(Math.sign(arc.ballArcTgtZ)===Math.sign(side)&&Math.abs(arc.ballArcTgtZ)>1)
      add('sync','warn','far post dichiarato ma target Z sullo stesso lato di partenza');
  }
  if(/rientr|a rientrare/.test(lbl)&&cls.type==='cross'&&cls.variant!=='cross_cutback')
    add('sync','warn','"a rientrare" ma variante non cutback ('+cls.variant+')');
  if(/pallonett|cucchiaio|scavin/.test(lbl)&&cls.type==='shot'&&cls.variant!=='shot_chip')
    add('sync','warn','"pallonetto/cucchiaio" ma variante non chip ('+cls.variant+')');
  if(/pallonett|cucchiaio/.test(lbl)&&cls.type==='penalty'&&cls.variant!=='penalty_panenka')
    add('sync','warn','rigore con cucchiaio/pallonetto ma variant non penalty_panenka');
  /* [7.213.0] soglia 6→3.4: gli apici sono in METRI e la traversa sta a 2.44 — un «pallonetto» a 6m era una
     parabola da rinvio. Un cucchiaio riconoscibile passa sopra il portiere (~2.6m di allungo), non sopra lo stadio. */
  if(/pallonett|cucchiaio/.test(lbl)&&arc&&arc.ballArcH<3.4)
    add('sync','warn','pallonetto con arco basso ('+arc.ballArcH+'m) — non scavalca il portiere');
  if(/rigore/.test(txt)&&cls.type!=='penalty')add('sync','fail','testo "rigore" ma type non penalty ('+cls.type+')');

  // --- COERENZA HL ↔ AZIONE ↔ STATO PALLA (CINE-COH) ---
  // Flusso validato: stato reale palla → azione compatibile → hlType coerente → render/cronaca/outcome coerenti.
  const bs=hlBallState(sit), wide=isWide(sit);
  // "header label" = l'EROE colpisce di testa; escludi le consegne (palla in area PER il colpo di testa di un compagno)
  const isHeaderLbl=/testa|incornata|stacco/.test(lbl)&&!/per il|palla in area|in area per|cross|in mezzo|smista/.test(lbl);
  const isVolleyLbl=/al volo|vol[eé]e|\bvolo\b/.test(lbl)&&!/rovesciat|sforbiciat|cross/.test(lbl);
  // colpo di testa / volée richiedono palla aerea (mai con palla al piede)
  if(isHeaderLbl&&bs!=='aerial')add('coerenza','fail','azione di testa con palla NON aerea ('+bs+')');
  if(cls.type==='header'&&bs!=='aerial')add('coerenza','fail','hlType=header ma stato palla '+bs);
  if(isVolleyLbl&&bs!=='aerial')add('coerenza','warn','volée su palla non aerea ('+bs+')');
  if(cls.variant==='shot_volley'&&bs!=='aerial')add('coerenza','warn','variant shot_volley ma palla '+bs);
  // cross dovrebbe partire da posizione laterale
  if(cls.type==='cross'&&!wide)add('coerenza','warn','cross da posizione centrale (non laterale)');
  // tackle solo in situazioni difensive (avversario da contrastare)
  if(cls.type==='tackle'&&sit.type!=='def')add('coerenza','warn','tackle ma situazione non difensiva ('+(sit.type||'?')+')');
  // dribbling impossibile con palla che arriva in volo
  if(cls.type==='dribble'&&bs==='aerial')add('coerenza','warn','dribbling con palla aerea');

  // --- OUTCOME + POST-HIGHLIGHT (entrambi i rami: successo=rew, fallimento=fail) ---
  const rew=act.rew, fail=act.fail;
  const successOut=outcomePostHL(true,cls.type,cls.variant,0.5,act.rew);
  const failOut=outcomePostHL(false,cls.type,cls.variant,0.10); // ramo palo
  const failOut2=outcomePostHL(false,cls.type,cls.variant,0.50);// ramo save/blocked
  [successOut,failOut,failOut2].forEach(o=>{
    if(!POSTHL_HANDLED[o.post])add('posthl','fail','post-HL "'+o.post+'" privo di handler animazione');
  });
  // coerenza outcome dichiarato (rew) vs catena post-HL
  // cross_goal e assist_shot sono percorsi di gol validi (cross diretto in rete / combinazione → tiro → gol)
  const _GOAL_POSTS=new Set(['in_net','in_net_high','cross_goal','assist_shot']);
  if(rew==='goal'&&!_GOAL_POSTS.has(successOut.post))add('posthl','warn','azione "goal" ma post-HL successo non è una rete ('+successOut.post+')');
  if(rew==='assist'&&successOut.post!=='assist_shot'&&cls.type==='pass')add('posthl','warn','azione "assist" ma post-HL non assist_shot');

  // --- REGIA (modello camera CINE-5, fase risultato bf→1: fuoco ≈ target palla) ---
  let cam=null;
  if(arc){
    const fX=arc.ballArcTgtX, fZ=arc.ballArcTgtZ;
    cam=camFor(cls,fX,fZ);
    if(cam){
      if(cam.cPy<0.5)add('camera','fail','camera sotto/again al terreno (cPy='+cam.cPy.toFixed(1)+')');
      const dBall=Math.hypot(cam.cPx-fX,cam.cPy-0.22,cam.cPz-fZ);/* [7.794.0] quota di terra del pallone */
      if(dBall<5)add('camera','warn','camera troppo vicina alla palla (rischio dentro i modelli, d='+dBall.toFixed(1)+')');
      if(dBall>130)add('camera','warn','camera troppo lontana (palla poco leggibile, d='+dBall.toFixed(0)+')');
      const dLook=Math.hypot(cam.cLx-fX,cam.cLz-fZ);
      if(dLook>30)add('camera','warn','lookAt distante dalla palla ('+dLook.toFixed(0)+') — palla rischia fuori campo visivo');
    }
  }

  // --- SCORE per sottosistema (0-100) ---
  const pen=(cat)=>issues.filter(i=>i.cat===cat).reduce((s,i)=>s+(i.sev==='fail'?45:i.sev==='warn'?15:5),0);
  const sub={
    animazione:clamp(100-pen('hero'),0,100),
    fisica_palla:clamp(100-pen('ball'),0,100),
    sincronizzazione:clamp(100-pen('sync'),0,100),
    regia:clamp(100-pen('camera'),0,100),
    post_hl:clamp(100-pen('posthl'),0,100),
    coerenza:clamp(100-pen('coerenza'),0,100),
  };
  sub.realismo=Math.round((sub.animazione*0.12+sub.fisica_palla*0.24+sub.sincronizzazione*0.20+sub.regia*0.10+sub.post_hl*0.14+sub.coerenza*0.20));
  return {cls,arc,cam,issues,sub};
}

// modello camera (rispecchia il dispatch CINE-2/5/7 in fase risultato)
function camFor(cls,fX,fZ){
  const t=cls.type,pat=cls.pattern,v=cls.variant;
  let cPx=clamp(fX-20,-80,16),cPy=8.5-2.5,cPz=fZ*0.58, cLx=fX+12,cLy=2.2-0.5,cLz=fZ*0.82;
  if(t==='penalty'||t==='freekick'){cPx=clamp(fX-18,-96,-4);cPy=6.5;cPz=fZ*0.7;cLx=fX+24;cLy=1.4;cLz=fZ*0.5;}
  else if(t==='header'){if(v==='header_diving'){cPx=clamp(fX-16,-80,16);cPy=3.2;cLy=0.8;}else{cPy=Math.max(cPy,7);cLy=3.8;}}
  else if(t==='tackle'){cPx=clamp(fX-12,-80,18);cPy=4.0;cLy=1.2;}
  else if(t==='cross'){
    if(pat==='FAR_POST_CROSS'){cPx=clamp(fX-6,-66,22);cPy=7.5;cPz=fZ*1.25+(fZ>=0?14:-14);cLx=AWAY_GOAL_X-8;cLy=2.4;cLz=-fZ*0.4;}
    else if(pat==='CUTBACK'){cPx=clamp(fX-14,-74,14);cPy=4.2;cPz=fZ*0.9+(fZ>=0?6:-6);cLx=30;cLy=1.4;cLz=fZ*0.3;}
    else{cPx=clamp(fX-10,-72,18);cPy=5.0;cPz=fZ*1.1+(fZ>=0?8:-8);cLx=fX+18;cLy=2.0;cLz=fZ*0.55;}
  }
  else if(t==='shot'){if(v==='shot_chip'){cPy=Math.max(cPy,12);cLy=Math.max(cLy,4.5);}else if(v==='shot_one_on_one'){cPx=clamp(fX-14,-80,16);cPy=Math.min(cPy,5.5);cLy=1.8;}else if(v==='shot_volley'){cPy=Math.max(cPy,8.5);cLy=2.8;}}
  return{cPx,cPy,cPz,cLx,cLy,cLz};
}

// ---------- 7. esegui su tutto il catalogo ----------
const results=[];
SITUATIONS.forEach((sit,si)=>(sit.actions||[]).forEach((act,ai)=>{
  const r=simulate(sit,act);
  results.push({si,ai,sit:sit.text,act:act.label,...r});
}));

const totalCombos=results.length;
const allIssues=results.flatMap(r=>r.issues);
const byCat=c=>allIssues.filter(i=>i.cat===c);
const fails=results.filter(r=>r.issues.some(i=>i.sev==='fail'));
const warns=results.filter(r=>r.issues.some(i=>i.sev==='warn')&&!r.issues.some(i=>i.sev==='fail'));
const clean=results.filter(r=>r.issues.length===0);
const avg=k=>Math.round(results.reduce((s,r)=>s+r.sub[k],0)/results.length);
const worst=[...results].sort((a,b)=>a.sub.realismo-b.sub.realismo).slice(0,50);

// ---------- 8. controlli catalogo (Phase 12 — MISSIONE 4.75.0+) ----------
// Passata separata su SITUATIONS (non per-combo): coerenza strutturale del catalogo.
const catIssues=[];  // {si,sit,sev,cat,msg}
const catAdd=(si,sit,sev,cat,msg)=>catIssues.push({si,sit:(sit.text||'').slice(0,60),sev,cat,msg});

// 8a. OUTCOME_IN_TEXT — titolo rivela outcome/azione prima della scelta
const OUT_SPOIL=/\b(Gol|GOL|GOAL|PARATO!|PALO!|TUNNEL!|ROVESCIATA!|RABONA!)\b/;
SITUATIONS.forEach((sit,si)=>{
  if(OUT_SPOIL.test(sit.text||''))
    catAdd(si,sit,'warn','catalogo','OUTCOME_IN_TEXT: titolo rivela outcome — "'+((sit.text||'').slice(0,40))+'"');
});

// 8b. ROLE_INCOHERENCE — azione GK-specifica in situazione non portiere
// NB: "\buscita\b" escluso — "portiere in uscita" descrive il GK che esce, non l'azione del giocatore
const GK_WORDS=/\bsalvataggio\b|\besci e blocca\b/i;
SITUATIONS.forEach((sit,si)=>{
  (sit.actions||[]).forEach(act=>{
    if(GK_WORDS.test(act.label||'')&&sit.type!=='gk')
      catAdd(si,sit,'warn','catalogo','ROLE_INCOHERENCE: label GK in sit non-GK — "'+act.label+'"');
  });
});

// 8c. DUPLICATE TEXT — coppie con testo molto simile (Jaccard su parole ≥ 0.72)
function jaccard(a,b){
  const wa=new Set(a.toLowerCase().replace(/[^\w\s]/g,' ').split(/\s+/).filter(Boolean));
  const wb=new Set(b.toLowerCase().replace(/[^\w\s]/g,' ').split(/\s+/).filter(Boolean));
  const inter=[...wa].filter(w=>wb.has(w)).length;
  const union=new Set([...wa,...wb]).size;
  return union?inter/union:0;
}
const reported=new Set();
for(let i=0;i<SITUATIONS.length;i++){
  for(let j=i+1;j<SITUATIONS.length;j++){
    const key=`${i}-${j}`;
    if(reported.has(key))continue;
    const sim=jaccard(SITUATIONS[i].text||'',SITUATIONS[j].text||'');
    if(sim>=0.72){
      reported.add(key);
      catAdd(i,SITUATIONS[i],'warn','catalogo',
        `DUPLICATE (sim=${sim.toFixed(2)}) con sit[${j}] "${(SITUATIONS[j].text||'').slice(0,40)}"`);
    }
  }
}

// 8d. TACT-POS validity — sit.tactic.pressure deve essere uno dei 4 valori validi
const VALID_PRESSURE=new Set(['none','low','medium','high']);
SITUATIONS.forEach((sit,si)=>{
  if(sit.tactic?.pressure&&!VALID_PRESSURE.has(sit.tactic.pressure))
    catAdd(si,sit,'fail','catalogo','TACT-INVALID: sit.tactic.pressure="'+sit.tactic.pressure+'" non valido');
  if(sit.tactic?.nearby_def!==undefined&&(sit.tactic.nearby_def<0||sit.tactic.nearby_def>5))
    catAdd(si,sit,'fail','catalogo','TACT-INVALID: sit.tactic.nearby_def='+sit.tactic.nearby_def+' fuori range [0-5]');
});

// 8e. COVERAGE — distribuzione per type e zone (solo per il report, non emette issue)
const typeCount={},zoneCount={};
SITUATIONS.forEach(sit=>{
  const t=sit.type||'off';typeCount[t]=(typeCount[t]||0)+1;
  (sit.zones||[]).forEach(z=>{zoneCount[z]=(zoneCount[z]||0)+1;});
});
const tacticCount=SITUATIONS.filter(s=>s.tactic).length;

// ---------- 9. report ----------
const pct=(n)=>((n/totalCombos)*100).toFixed(1)+'%';
let md=`# CPM — Report Validazione Automatica Situations (motore 3D)\n\n`;
md+=`_GAME_VERSION ${(src.match(/GAME_VERSION="([\d.]+)"/)||[])[1]||'?'}_\n\n`;
md+=`## Sommario\n`;
md+=`| Metrica | Valore |\n|---|---|\n`;
md+=`| Situations nel database | ${SITUATIONS.length} |\n`;
md+=`| Combinazioni situation×azione testate | ${totalCombos} |\n`;
md+=`| ✅ Pulite (0 problemi) | ${clean.length} (${pct(clean.length)}) |\n`;
md+=`| 🟡 Solo warning | ${warns.length} (${pct(warns.length)}) |\n`;
md+=`| 🔴 Con FAIL | ${fails.length} (${pct(fails.length)}) |\n\n`;
md+=`### Realism Score medio (0-100)\n`;
md+=`| Sottosistema | Score |\n|---|---|\n`;
['animazione','fisica_palla','sincronizzazione','regia','post_hl','coerenza','realismo'].forEach(k=>md+=`| ${k} | ${avg(k)} |\n`);
md+=`\n## Anomalie per categoria\n`;
md+=`| Categoria | fail | warn |\n|---|---|---|\n`;
['ball','sync','camera','posthl','hero','coerenza'].forEach(c=>{const ii=byCat(c);md+=`| ${c} | ${ii.filter(i=>i.sev==='fail').length} | ${ii.filter(i=>i.sev==='warn').length} |\n`;});

// guardie
md+=`\n## Guardie di consistenza modello↔sorgente\n`;
md+=guards.every(g=>g.ok)?`✅ Tutte le ${guards.length} guardie superate — il modello rispecchia il motore reale.\n`:`⚠️ ALCUNE GUARDIE FALLITE — il modello potrebbe essere disallineato dal motore:\n`;
guards.filter(g=>!g.ok).forEach(g=>md+=`- ❌ ${g.name}\n`);

// raccomandazioni azionabili (derivate dai pattern di anomalia)
md+=`\n## Raccomandazioni azionabili\n`;
const recs=[];
const goalNotNet=results.filter(r=>r.issues.some(i=>/non è una rete/.test(i.msg)));
if(goalNotNet.length)recs.push(`**${goalNotNet.length} azioni "goal" da dribbling/costruzione mostrano solo l'esultanza (fist), non la palla in rete.** L'outcome dispatch (hl_result) per \`type==="dribble"/"build"\` non conosce \`act.rew\`. Proposta: passare il reward all'esito così un dribbling-gol instradi un post-HL "in_net" (porta vuota) invece del solo pugno.`);
const chipLow=results.filter(r=>r.issues.some(i=>/pallonetto con arco basso/.test(i.msg)));
if(chipLow.length)recs.push(`**${chipLow.length} pallonetti** con arco < 3.4m: non scavalcano il portiere. Verificare che la label mappi a \`shot_chip\`.`);
const farSame=results.filter(r=>r.issues.some(i=>/far post dichiarato ma target Z sullo stesso lato/.test(i.msg)));
if(farSame.length)recs.push(`**${farSame.length} cross "secondo palo"** con target Z sullo stesso lato di partenza: rivedere il segno di \`_side\` per quelle situations.`);
if(!recs.length)recs.push('Nessuna raccomandazione critica — catalogo coerente.');
recs.forEach((r,i)=>md+=`${i+1}. ${r}\n`);

// top problemi raggruppati
md+=`\n## Problemi più frequenti\n`;
const msgCount={};allIssues.forEach(i=>{const k=`[${i.sev}] (${i.cat}) ${i.msg.replace(/\([^)]*\)/g,'(…)')}`;msgCount[k]=(msgCount[k]||0)+1;});
Object.entries(msgCount).sort((a,b)=>b[1]-a[1]).slice(0,20).forEach(([k,n])=>md+=`- **${n}×** ${k}\n`);

// classifica peggiori 50
md+=`\n## Classifica — 50 situations peggiori (per Realism Score)\n`;
md+=`| # | Realism | Situation | Azione | type/variant | Problemi |\n|---|---|---|---|---|---|\n`;
worst.forEach((r,i)=>{
  const probs=r.issues.map(x=>`${x.sev==='fail'?'🔴':x.sev==='warn'?'🟡':'⚪'}${x.msg}`).join('; ')||'—';
  md+=`| ${i+1} | ${r.sub.realismo} | ${r.sit.slice(0,30).replace(/\|/g,'/')} | ${r.act.slice(0,26).replace(/\|/g,'/')} | ${r.cls.type}/${r.cls.variant||'-'} | ${probs.slice(0,140)} |\n`;
});

// controlli catalogo (Phase 12)
const catFails=catIssues.filter(i=>i.sev==='fail');
const catWarns=catIssues.filter(i=>i.sev==='warn');
md+=`\n## Analisi Catalogo (Phase 12)\n`;
md+=`| Check | Fail | Warn |\n|---|---|---|\n`;
const catCats=['catalogo'];
catCats.forEach(c=>{md+=`| ${c} | ${catIssues.filter(i=>i.cat===c&&i.sev==='fail').length} | ${catIssues.filter(i=>i.cat===c&&i.sev==='warn').length} |\n`;});
if(catIssues.length){
  md+=`\n### Dettaglio issues catalogo\n`;
  catIssues.slice(0,30).forEach(i=>md+=`- [${i.sev}] sit[${i.si}] ${i.sit.slice(0,40)} — ${i.msg.slice(0,80)}\n`);
  if(catIssues.length>30)md+=`- …e altri ${catIssues.length-30} (truncated)\n`;
}else{md+=`✅ Nessuna issue catalogo.\n`;}

// coverage
md+=`\n## Coverage Catalogo\n`;
md+=`| Tipo | Count |\n|---|---|\n`;
Object.entries(typeCount).sort((a,b)=>b[1]-a[1]).forEach(([t,n])=>md+=`| ${t} | ${n} |\n`);
md+=`\n| Zona | Sits |\n|---|---|\n`;
Object.entries(zoneCount).sort((a,b)=>b[1]-a[1]).forEach(([z,n])=>md+=`| ${z} | ${n} |\n`);
md+=`\n_Situations con campo \`tactic\`: **${tacticCount}** / ${SITUATIONS.length}_\n`;

// browser-only
md+=`\n## Non coperto qui (richiede harness browser+WebGL)\n`;
md+=`- Screenshot/replay reali dei frame\n- Raycast camera-dentro-mesh a livello di pixel\n- Clipping pallone↔giocatori per-frame (qui validato solo a livello di traiettoria/bounds)\n- "Ice skating" reale (velocità piedi vs traslazione) — qui approssimato da velocità di traslazione\n`;
md+=`\n_Per abilitarli: aggiungere puppeteer + esecuzione headless con SwiftShader e hook su \`sr.current\`/THREE meshes._\n`;

fs.writeFileSync('/home/user/Carrier-manager-/docs/SITUATIONS_VALIDATION_REPORT.md',md);
fs.writeFileSync('/home/user/Carrier-manager-/docs/situations_validation.json',JSON.stringify({totalCombos,clean:clean.length,warns:warns.length,fails:fails.length,catFails:catFails.length,catWarns:catWarns.length,scores:{animazione:avg('animazione'),fisica_palla:avg('fisica_palla'),sincronizzazione:avg('sincronizzazione'),regia:avg('regia'),post_hl:avg('post_hl'),realismo:avg('realismo')},guards,worst:worst.map(r=>({si:r.si,ai:r.ai,realismo:r.sub.realismo,sit:r.sit,act:r.act,cls:r.cls,issues:r.issues}))},null,2));

// console summary
const cohFails=byCat('coerenza').filter(i=>i.sev==='fail');
const cohWarns=byCat('coerenza').filter(i=>i.sev==='warn');
console.log('=== CPM SITUATIONS VALIDATION ===');
console.log('situations:',SITUATIONS.length,' combos:',totalCombos);
console.log('clean:',clean.length,' warn-only:',warns.length,' FAIL:',fails.length);
console.log('scores:',{anim:avg('animazione'),ball:avg('fisica_palla'),sync:avg('sincronizzazione'),cam:avg('regia'),post:avg('post_hl'),coh:avg('coerenza'),REAL:avg('realismo')});
console.log('coerenza HL↔azione: FAIL',cohFails.length,' WARN',cohWarns.length);
console.log('catalogo (Ph12): FAIL',catFails.length,' WARN',catWarns.length,'[OUTCOME_IN_TEXT,ROLE_INCOHERENCE,DUPLICATE,TACT-VALID]');
console.log('guards:',guards.every(g=>g.ok)?'ALL OK':'FAILED: '+guards.filter(g=>!g.ok).map(g=>g.name).join(', '));
console.log('coverage: type='+JSON.stringify(typeCount)+' tactic='+tacticCount+'/'+SITUATIONS.length);
console.log('report → docs/SITUATIONS_VALIDATION_REPORT.md');
if(guards.some(g=>!g.ok)||cohFails.length>0||catFails.length>0)process.exit(2);
