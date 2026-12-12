/* ========================================================================
 * KORWARD ELITE — frammento n° 19  (dei 21, numerati da 00 a 20)
 * src/19-app-root.jsx
 *
 * APP ROOT · STRUMENTI DI REVISIONE · IMPOSTAZIONI · MOUNT
 *
 * Il wizard di revisione (_RVW_KEY, ReviewWizard), la modalità Situation Test (SitTest),
 * IntroCinematic, SettingsScreen, AudioSettings, SettingsQuickBtn, HomeNavBar, il
 * componente App, RootErrorBoundary e la chiamata finale a ReactDOM.createRoot(…).
 *
 * ----------------------------------------------------------------------
 * RIGHE DELL'ORIGINALE: 40454-41424   ·   971 righe di 41427
 * La prima riga dopo questa intestazione è la riga 40454 di CARRIER-MANAGER-AV.html.
 * CONVERSIONE: riga N di questo file  =  riga N + 40430 del file generato.
 *
 * NON si modifica CARRIER-MANAGER-AV.html: è GENERATO. Si modifica QUESTO file,
 * poi si esegue `node tools/build-src.mjs`. La prova che nulla è cambiato per
 * sbaglio è `node tools/check-src.mjs`: il ricomposto deve essere identico byte
 * per byte. La riga qui sotto chiude l'intestazione — la build taglia tutto fino
 * a essa compresa, ed è per questo che il risultato torna identico.
 * ========================================================================
 */
/* CMAV-SRC-HEADER-END */
/* ========================================
   APP ROOT
======================================== */
// ============================================================================
// SITUATION TEST MODE (5.43.1) — strumento di iterazione per il Live Match Engine.
//   Attivo SOLO con ?sit=N nell'URL. Monta un match sintetico e salta DIRETTO
//   alla Situation N come highlight LIVE (NON cpmtest → il build-up cinematico,
//   es. BALL_CARRY, viene eseguito davvero). Pannello: ◀ ▶ per cambiare Situation,
//   🔁 per ripetere. Zero impatto sul gioco normale (nessun ?sit= → mai montato).
// ============================================================================
/* ════════════════════════════════════════════════════════════════════════════════════════════════════
   [7.211.0 direttiva PO «c'è modo di farmi testare in sequenza tutte le azioni e relative combinazioni?
   testo e do feedback all'infinito finché tutte le combinazioni hanno il mio ok» + «deve essere un wizard
   super fruibile con tutte le combinazioni in sequenza, positive e negative»]
   WIZARD DI REVISIONE — percorre OGNI combinazione (situazione × azione × esito riuscito/fallito), la gioca
   in 3D con la presentazione REALE e registra il verdetto del PO (OK / da correggere + nota).
   · le azioni sono quelle VISIBILI a schermo (`filterSitActions`), non quelle scartate dai filtri;
   · l'esito è FORZATO in entrambe le direzioni → si vedono anche i casi rari (l'assist finalizzato dal
     compagno, il palo, la parata) che in partita capitano una volta su cento;
   · i verdetti stanno in `safeLS` (`cpm-review-v1`) → si riprende SEMPRE da dove si era rimasti;
   · «Da correggere» esporta l'elenco (situazione, azione, esito, nota) da passare allo sviluppo.
   Modalità di sviluppo: mai raggiungibile nella build store (`__CPM_STORE_BUILD`). Riusa gli hook di
   forzatura già esistenti (__CPM_FORCE_SIT / __CPM_RESOLVE / __CPM_FORCE_OUTCOME) — zero logica duplicata. */
const _RVW_KEY="cpm-review-v1";
const _rvwLoad=()=>{try{return JSON.parse(safeLS.get(_RVW_KEY)||"{}")||{};}catch(_e){return {};}};
const _rvwSave=(o)=>{try{safeLS.set(_RVW_KEY,JSON.stringify(o));}catch(_e){}};
function ReviewWizard({onExit}){
  const ALL=(typeof SITUATIONS!=='undefined')?SITUATIONS:[];
  /* elenco COMPLETO delle combinazioni: per ogni situazione, ogni azione mostrata, entrambi gli esiti */
  const combos=React.useMemo(()=>{
    const out=[];
    for(let gi=0;gi<ALL.length;gi++){
      const sit=ALL[gi];if(!sit||!Array.isArray(sit.actions))continue;
      const sz=sit.startZone&&sit.startZone.x?(sit.startZone.x[0]+sit.startZone.x[1])/2:58;
      let vis;try{vis=filterSitActions(sit.actions,sz,sit)||sit.actions;}catch(_e){vis=sit.actions;}
      for(let k=0;k<sit.actions.length;k++){
        if(vis.indexOf(sit.actions[k])<0)continue;// azione non mostrata in quel contesto → non va revisionata
        out.push({gi,ai:k,ok:true});out.push({gi,ai:k,ok:false});
      }
    }
    return out;
  },[]);
  const [verd,setVerd]=useState(_rvwLoad);
  const kOf=(c)=>c.gi+"|"+c.ai+"|"+(c.ok?1:0);
  /* [7.300.0] con `?review=gi.ai.ok` si parte da TUTTE le combinazioni (il filtro «mai viste» nasconderebbe
     proprio quella gia' revisionata che si vuole ricontrollare dopo un fix). */
  const _jump=(typeof window!=="undefined"&&window.__CPM_REVIEW_JUMP)||null;
  const [filter,setFilter]=useState(_jump?"all":"todo");
  const list=React.useMemo(()=>{
    if(filter==="ko")return combos.filter(c=>verd[kOf(c)]&&verd[kOf(c)].v===0);
    /* [7.219.0] «da riverificare» = bocciate su una build PRECEDENTE: sono le candidate a essere gia corrette,
       e sono anche le uniche che vale la pena rigiocare per prime dopo una raffica di fix. */
    if(filter==="stale")return combos.filter(c=>verd[kOf(c)]&&verd[kOf(c)].v===0&&(verd[kOf(c)].b||null)!==GAME_VERSION);
    if(filter==="todo")return combos.filter(c=>!verd[kOf(c)]);
    return combos;
  },[combos,verd,filter]);
  const [i,setI]=useState(()=>{if(!_jump)return 0;
    const k=combos.findIndex(c=>c.gi===_jump.gi&&c.ai===_jump.ai&&!!c.ok===!!_jump.ok);return k>=0?k:0;});
  const cur=list[Math.min(i,Math.max(0,list.length-1))]||null;
  const [note,setNote]=useState("");
  const [busy,setBusy]=useState(true);
  const [exp,setExp]=useState(null);
  const md=React.useMemo(()=>{
    const stats={velocità:82,tecnica:84,fisico:78,mentalità:80,tiro:85,passaggio:80,dribbling:86,posizionamento:82};
    const club={id:"tat",n:"Torino Athletic",a:"TAT",p:88,c:"#7c1d1d",c2:"#fff",nat:"🇮🇹",lg:"Lega A"};
    const opp={id:"mil",n:"Milano FC",a:"MIL",p:84,c:"#1e3a8a",c2:"#fff",nat:"🇮🇹",lg:"Lega A"};
    return {player:{name:"Revisione",nation:"🇮🇹",avatarId:0,foot:"R",archetype:"finisher",position:"Attaccante",age:24,stats,ovr:calcOvr(stats),club,season:3,week:10,weekLived:false,morale:75,form:75,fatigue:10,goals:0,assists:0,matches:0,matchHistory:[],log:[],trophies:[]},opp};
  },[]);
  /* gioca la combinazione: forza la situazione, poi risolve l'azione con l'esito voluto */
  const play=React.useCallback((c)=>{
    if(!c)return;setBusy(true);
    const go=()=>{
      const sit=ALL[c.gi];if(!sit||!window.__CPM_FORCE_SIT)return;
      const sz=sit.startZone;
      const px=(sz&&sz.x)?clamp((sz.x[0]+sz.x[1])/2,4,96):58,py=(sz&&sz.y)?clamp((sz.y[0]+sz.y[1])/2,4,96):50;
      try{window.__CPM_FORCE_SIT(c.gi,true,{x:px,y:py});}catch(_e){}
      setTimeout(()=>{try{window.__CPM_FORCE_OUTCOME=c.ok?'success':'fail';window.__CPM_RESOLVE&&window.__CPM_RESOLVE(c.ai);}catch(_e){}setBusy(false);},900);
    };
    if(window.__CPM_FORCE_SIT)go();
    else{let t=0;const id=setInterval(()=>{if(window.__CPM_FORCE_SIT){clearInterval(id);go();}else if(++t>160)clearInterval(id);},120);}
  },[ALL]);
  useEffect(()=>{setNote("");play(cur);},[cur&&cur.gi,cur&&cur.ai,cur&&cur.ok]);// eslint-disable-line
  const mark=(v)=>{
    if(!cur)return;
    const nv={...verd,[kOf(cur)]:{v,n:note.trim(),t:Date.now(),b:GAME_VERSION}};/* [7.219.0] la build su cui il verdetto e stato dato: senza, una bocciatura del mese scorso e indistinguibile da una di oggi e si finisce a ri-correggere cose gia corrette */
    setVerd(nv);_rvwSave(nv);
    /* con il filtro «mai viste» la combinazione appena giudicata esce dalla lista: l'indice resta dov'è
       e mostra automaticamente la successiva. Con gli altri filtri si avanza di uno. */
    if(filter==="todo")setI(x=>Math.min(x,Math.max(0,list.length-2)));else setI(x=>Math.min(x+1,list.length-1));
  };
  const done=combos.filter(c=>verd[kOf(c)]).length,ko=combos.filter(c=>verd[kOf(c)]&&verd[kOf(c)].v===0).length;
  const stale=combos.filter(c=>verd[kOf(c)]&&verd[kOf(c)].v===0&&(verd[kOf(c)].b||null)!==GAME_VERSION).length;/* [7.219.0] bocciate su build precedenti */
  const sit=cur?ALL[cur.gi]:null,act=sit&&sit.actions?sit.actions[cur.ai]:null;
  const bs={background:"#334155",color:"#fff",border:"none",borderRadius:RAD.sm,padding:"9px 12px",fontSize:FS.body,fontWeight:800,cursor:"pointer",fontFamily:"inherit"};
  const doExport=()=>{
    /* [7.219.0] i verdetti restano salvati fra una sessione e l'altra: senza dire su QUALE build sono stati
       dati, un export mescola le bocciature di oggi con quelle gia corrette in una release precedente — ed e
       esattamente cosi che si finisce a ri-lavorare su difetti gia chiusi. Le vecchie sono in coda, marcate. */
    const _ko=combos.filter(c=>verd[kOf(c)]&&verd[kOf(c)].v===0);
    const _fmt=c=>{const s2=ALL[c.gi],a2=s2&&s2.actions?s2.actions[c.ai]:null,vv=verd[kOf(c)];
      return `gi${c.gi} · ${(s2&&s2.text)||"?"} · azione: ${(a2&&a2.label)||c.ai} · esito: ${c.ok?"RIUSCITO":"FALLITO"}${vv.n?` · nota: ${vv.n}`:""}`;};
    const cur1=_ko.filter(c=>(verd[kOf(c)].b||null)===GAME_VERSION),old=_ko.filter(c=>(verd[kOf(c)].b||null)!==GAME_VERSION);
    const rows=[`— bocciate su questa build (${GAME_VERSION}): ${cur1.length} —`,...cur1.map(_fmt)];
    if(old.length)rows.push("",`— bocciate su build PRECEDENTI (${old.length}, da riverificare: potrebbero essere gia corrette) —`,...old.map(c=>`[${verd[kOf(c)].b||"build ignota"}] `+_fmt(c)));
    const txt=_ko.length?rows.join("\n"):"(nessuna combinazione da correggere)";
    setExp(txt);try{navigator.clipboard&&navigator.clipboard.writeText(txt);}catch(_e){}
  };
  return <div style={{width:"100%",height:"100vh",position:"relative",background:"#050810",display:"flex",flexDirection:"column"}}>
    <div style={{flex:1,minHeight:0,overflow:"hidden",display:"flex",flexDirection:"column"}}>
      <MatchErrorBoundary><LiveMatch player={md.player} opponent={md.opp} context="trial" isMatchHome={!(typeof window!=='undefined'&&window.__CPM_AWAY_TEST)} onMatchEnd={()=>{}}/></MatchErrorBoundary>{/* [7.726.0 strumento] __CPM_AWAY_TEST: il provino si apre IN TRASFERTA per le sonde (la 7.725 ha corretto per lettura sei siti di frame senza poterli misurare). Default invariato. */}
    </div>
    {/* barra ALTA: avanzamento e uscita */}
    <div style={{position:"fixed",top:6,left:6,right:6,zIndex:99999,display:"flex",gap:8,alignItems:"center",background:"rgba(0,0,0,0.45)",backdropFilter:"blur(2px)",WebkitBackdropFilter:"blur(2px)",padding:"7px 10px",borderRadius:RAD.sm,fontFamily:"inherit",fontSize:FS.small,color:"#e2e8f0",flexWrap:"wrap",textShadow:"0 1px 2px rgba(0,0,0,0.8)"}}>
      <b style={{color:"#fbbf24",letterSpacing:1}}>🎬 REVISIONE</b>
      <span style={{fontWeight:800}}>{done} / {combos.length}</span>
      <span style={{color:"#f87171",fontWeight:800}}>{ko} da correggere</span>
      {stale>0&&<span style={{color:"#fbbf24",fontWeight:800}}>· {stale} da riverificare (build precedenti)</span>}
      <div style={{flex:1,minWidth:60,height:6,background:"#1e293b",borderRadius:RAD.pill,overflow:"hidden"}}><div style={{width:`${combos.length?done/combos.length*100:0}%`,height:"100%",background:"#22c55e"}}/></div>
      <button onClick={onExit} style={{...bs,padding:"5px 10px",background:"#7f1d1d"}}>✕ Esci</button>
    </div>
    {/* barra BASSA: cosa stai guardando + verdetto. [7.235.0 collaudo PO «rendi piu trasparente lo sfondo
        nero altrimenti non riesco a vedere un pezzo di azione!»] il pannello copriva la parte bassa della
        scena 3D: sfondo 0.94→0.50 + blur leggero (leggibile) + text-shadow, cosi l'azione si vede ANCHE
        sotto la barra. Solo wizard di sviluppo, mai in build store. */}
    <div style={{position:"fixed",left:0,right:0,bottom:0,zIndex:99999,background:"rgba(2,6,16,0.50)",backdropFilter:"blur(2px)",WebkitBackdropFilter:"blur(2px)",borderTop:"1px solid rgba(30,41,59,0.6)",padding:"9px 10px 12px",fontFamily:"inherit",color:"#e2e8f0",textShadow:"0 1px 2px rgba(0,0,0,0.85)"}}>
      {!cur?<div style={{textAlign:"center",padding:"14px 0",fontWeight:800,color:TH.txGreen}}>✅ Nessuna combinazione in questo filtro — hai finito!</div>:<>
        <div style={{display:"flex",gap:8,alignItems:"center",fontSize:FS.caption,color:TH.faint,marginBottom:4}}>
          <span>gi{cur.gi} · azione {cur.ai+1}</span>
          <span style={{background:cur.ok?"#14532d":"#7f1d1d",color:"#fff",padding:"2px 7px",borderRadius:RAD.xl,fontWeight:800}}>{cur.ok?"ESITO RIUSCITO":"ESITO FALLITO"}</span>
          {busy&&<span style={{color:"#fbbf24"}}>▶ in corso…</span>}
          <span style={{flex:1}}/>
          <span>{Math.min(i+1,list.length)}/{list.length} nel filtro</span>
        </div>
        <div style={{fontSize:FS.body,fontWeight:700,marginBottom:2,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{sit?sit.text:"…"}</div>
        <div style={{fontSize:FS.small,color:"#cbd5e1",marginBottom:7,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>▸ {act?act.label:"…"}</div>
        <input value={note} onChange={e=>setNote(e.target.value)} placeholder="Nota (facoltativa): cosa non va?" style={{width:"100%",boxSizing:"border-box",background:"rgba(15,23,42,0.7)",border:"1px solid rgba(30,41,59,0.7)",borderRadius:RAD.sm,color:"#e2e8f0",padding:"8px 10px",fontSize:FS.body,fontFamily:"inherit",marginBottom:7}}/>
        <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
          <button onClick={()=>mark(1)} style={{...bs,background:"#16a34a",flex:"1 1 90px"}}>👍 OK</button>
          <button onClick={()=>mark(0)} style={{...bs,background:"#dc2626",flex:"1 1 90px"}}>👎 Da correggere</button>
          <button onClick={()=>play(cur)} style={bs}>↻ Rivedi</button>
          <button onClick={()=>setI(x=>Math.max(0,x-1))} style={bs}>◀</button>
          <button onClick={()=>setI(x=>Math.min(list.length-1,x+1))} style={bs}>▶</button>
        </div>
      </>}
      <div style={{display:"flex",gap:7,marginTop:7,flexWrap:"wrap",alignItems:"center"}}>
        {[["todo","mai viste"],["ko","da correggere"],["stale","da riverificare"],["all","tutte"]].map(([k,l])=>
          <button key={k} onClick={()=>{setFilter(k);setI(0);}} style={{...bs,padding:"5px 10px",fontSize:FS.caption,background:filter===k?"#2563eb":"#1e293b"}}>{l}</button>)}
        <span style={{flex:1}}/>
        <button onClick={doExport} style={{...bs,padding:"5px 10px",fontSize:FS.caption,background:"#b45309"}}>📤 Esporta bocciate</button>
      </div>
      {exp!=null&&<div style={{marginTop:7}}>
        <textarea readOnly value={exp} onFocus={e=>e.target.select()} style={{width:"100%",boxSizing:"border-box",height:90,background:"#0f172a",border:"1px solid #1e293b",borderRadius:RAD.sm,color:"#e2e8f0",padding:8,fontSize:FS.caption,fontFamily:"monospace"}}/>
        <button onClick={()=>setExp(null)} style={{...bs,padding:"4px 9px",fontSize:FS.caption,marginTop:4}}>chiudi</button>
      </div>}
    </div>
  </div>;
}
function SitTest({sitN}){
  const total=(typeof SITUATIONS!=='undefined')?SITUATIONS.length:179;
  const [n,setN]=useState(clamp(sitN||0,0,total-1));
  const md=React.useMemo(()=>{
    const stats={velocità:82,tecnica:84,fisico:78,mentalità:80,tiro:85,passaggio:80,dribbling:86,posizionamento:82};
    const club={id:"tat",n:"Torino Athletic",a:"TAT",p:88,c:"#7c1d1d",c2:"#fff",nat:"🇮🇹",lg:"Lega A"};
    const opp={id:"mil",n:"Milano FC",a:"MIL",p:84,c:"#1e3a8a",c2:"#fff",nat:"🇮🇹",lg:"Lega A"};
    const player={name:"Tester",nation:"🇮🇹",avatarId:0,foot:"R",archetype:"finisher",position:"Attaccante",age:24,stats,ovr:calcOvr(stats),club,season:3,week:10,weekLived:false,proStatus:"pro",goals:0,assists:0,matches:0,totalGoals:0,totalAssists:0,totalMatches:0,morale:75,fatigue:0,form:75,popularity:40,skillPoints:0,coachTrust:70,value:5,contract:{duration:2,wage:1000,expiresAtSeason:5},log:[],history:[],matchHistory:[],seasonObjectives:[],aiData:{pressReports:{},scoutReports:{},lastOpponentTactic:null},saveVersion:(typeof SAVE_VERSION!=='undefined'?SAVE_VERSION:7)};
    return {player,opp};
  },[]);
  const force=(idx)=>{const k=clamp(idx,0,total-1);setN(k);try{const sit=(typeof SITUATIONS!=='undefined')&&SITUATIONS[k];const sz=sit&&sit.startZone;const sx0=(sz&&sz.x)?(sz.x[0]+sz.x[1])/2:58;const sy0=(sz&&sz.y)?(sz.y[0]+sz.y[1])/2:50;const px=Math.max(sx0,62);window.__CPM_LOAD_ALL&&window.__CPM_LOAD_ALL();window.__CPM_FORCE_SIT&&window.__CPM_FORCE_SIT(k,true,{x:px,y:sy0});}catch(e){}};// 5.43.6: Y reale della situation (le rimesse a y~7 non più spostate a centro)
  useEffect(()=>{let tries=0;const id=setInterval(()=>{tries++;if(window.__CPM_FORCE_SIT&&window.__CPM_LOAD_ALL){force(n);clearInterval(id);}else if(tries>140)clearInterval(id);},150);return()=>clearInterval(id);},[]);// eslint-disable-line
  // 5.43.8: Ripeti SUCCESS / Ripeti FAIL — riforza la situation e risolve l'ULTIMA azione scelta con esito forzato
  const repeat=(outcome)=>{const k=(window.__CPM_LAST_K==null?0:window.__CPM_LAST_K);force(n);setTimeout(()=>{try{window.__CPM_FORCE_OUTCOME=outcome;window.__CPM_RESOLVE&&window.__CPM_RESOLVE(k);}catch(e){}},460);};
  const sit=(typeof SITUATIONS!=='undefined')?SITUATIONS[n]:null;
  const bs={background:"#334155",color:"#fff",border:"none",borderRadius:RAD.xs,padding:"4px 10px",fontSize:FS.body,fontWeight:800,cursor:"pointer",fontFamily:"inherit"};
  return <div style={{width:"100%",height:"100vh",position:"relative",background:"#050810",display:"flex",flexDirection:"column"}}>
    {/* 5.43.6: catena flex di altezza (come la match-screen reale) → su mobile il canvas 3D NON collassa più a 0 (campo nero) */}
    <div style={{flex:1,minHeight:0,overflow:"hidden",display:"flex",flexDirection:"column"}}>
      <MatchErrorBoundary><LiveMatch player={md.player} opponent={md.opp} context="trial" isMatchHome={!(typeof window!=='undefined'&&window.__CPM_AWAY_TEST)} onMatchEnd={()=>force(n)}/></MatchErrorBoundary>{/* [7.726.0 strumento] idem: apertura in trasferta per le sonde */}
    </div>
    <div style={{position:"fixed",top:6,left:6,right:6,zIndex:99999,display:"flex",gap:8,alignItems:"center",background:"rgba(0,0,0,0.82)",padding:"7px 10px",borderRadius:RAD.sm,fontFamily:"monospace",fontSize:FS.small,color:"#fff",flexWrap:"wrap",boxShadow:"0 2px 10px rgba(0,0,0,0.5)"}}>
      <b style={{color:"#fbbf24",letterSpacing:1}}>🎬 SIT TEST</b>
      <button onClick={()=>force(n-1)} style={bs}>◀</button>
      <span style={{minWidth:64,textAlign:"center"}}>gi{n} / {total-1}</span>
      <button onClick={()=>force(n+1)} style={bs}>▶</button>
      <button onClick={()=>force(n)} style={{...bs,background:"#2563eb"}}>🔁 Ripeti</button>
      <button onClick={()=>repeat('success')} style={{...bs,background:"#16a34a"}}>✅ Success</button>
      <button onClick={()=>repeat('fail')} style={{...bs,background:"#dc2626"}}>❌ Fail</button>
      <span style={{flex:1,minWidth:140,color:"#cbd5e1",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{sit?sit.text:"…"}</span>
    </div>
  </div>;
}
/* [7.32.0 direttiva PO «video tutorial emozionale del live match prima dei provini, per impatto e adozione»]
   INTRO CINEMATICA — trailer renderizzato IN-ENGINE (zero asset video: vincolo peso Play Store): notte di
   stadio, corsa palla al piede, micro-tutorial del live match (scegli l'azione · mira · energia), IL TIRO
   all'incrocio con tuffo del portiere/rete/coriandoli, esultanza, CTA verso il provino. Mostrata UNA volta
   per device (localStorage 'cpm-intro-seen'), sempre skippabile, SPENTA sotto ?cpmtest=1 (harness/validator
   attraversano il flusso create→trial). Pattern GalaStage3D: scena Three dedicata, dispose profondo,
   fallback poster se WebGL/reduced-motion. */
function IntroCinematic({onDone,nome,riascolto,avatarId}){
  const ref=React.useRef(null);
  /* [giro 115 PO-321 «Sistemiamo anche il video iniziale»] sette correzioni del collaudo 184, ognuna col suo rosso
     (__CPM_NO_G115_<NN> = comportamento della 183):
     10 · il micro-tutorial dura ~6 s invece di 2,1: la scena va al RALENTI (0,31x) mentre si leggono le tre istruzioni,
          poi riprende alla stessa velocita' (tutta la coreografia vive su UN orologio di scena, _el115) — niente ritocchi
          ai tempi del tiro/gol/festa, che restano quelli collaudati dal PO;
     11 · velo scuro in alto dietro le didascalie (+ testo bilanciato: «d'Oro.» non va piu' a capo da sola);
     12 · «Salta» alto 44 px e sotto la safe-area;
     13 · suoni GIA' presenti nel gioco via AudioMgr (fischio, tiro, rete, boato, applauso): AudioMgr rispetta il muto
          totale delle Opzioni e non suona finche' un gesto non ha sbloccato l'audio — nessun file nuovo;
     15 · riascolto: la CTA dice «Chiudi»; chiusura automatica 3,5 s dopo la CTA (era 13 s);
     16 · corpo delle didascalie in clamp() sulla larghezza (PC);
     17 · l'eroe dell'intro ha il nome del giocatore quando esiste (decisione PO 7.37: eroe con un nome). */
  const _n10=_no115("10"),_n15=_no115("15"),_n17=_no115("17");
  const _nm17=(!_n17&&nome&&String(nome).trim())?String(nome).trim():null;
  const _cog17=_nm17?(_nm17.split(/\s+/).slice(-1)[0]||_nm17).toUpperCase():EROE_INTRO_320.cog;
  /* orologio di scena: reale fino a 6,3 s; 6,3→8,0 di scena in 5,5 s reali (ralenti del tutorial); poi reale con 3,8 s di ritardo */
  const _RS115=6.3,_SS115=1.7,_RR115=5.5;
  const _el115=(raw)=>{if(_n10||raw<_RS115)return raw;if(raw<_RS115+_RR115)return _RS115+(raw-_RS115)*_SS115/_RR115;return raw-(_RR115-_SS115);};
  const _rate115=(raw)=>(!_n10&&raw>=_RS115&&raw<_RS115+_RR115)?_SS115/_RR115:1;
  const _test115=(typeof _CPM_TEST!=="undefined"&&_CPM_TEST);
  const _suona115=(k)=>{if(_no115("13"))return;try{if(_test115){const w=window.__CPM_INTRO115||(window.__CPM_INTRO115={});(w.suoni=w.suoni||[]).push(k);}}catch(_e){}try{AudioMgr.play(k);}catch(_e){}};/* AudioMgr: muto totale (bus master a 0) e sblocco dopo un gesto (play tace finche' l'AudioContext non e' pronto) */
  const[beat,setBeat]=useState(0);
  const[flash,setFlash]=useState(false);
  const stRef=React.useRef({t0:0});
  const CAPS=[
    {t:0,   big:"KORWARD ELITE",sub:"La tua storia comincia stanotte."},
    {t:4,   big:null,sub:_nm17?(_nm17+". Una carriera vera, una settimana alla volta."):(EROE_INTRO_320.nome+". Numero 9. Una carriera vera, una settimana alla volta.")},/* [giro 320 PO-619] nome di fantasia *//* [7.37.0 direttiva PO: l'eroe dell'intro ha un NOME] */
    {t:6.3, big:null,sub:"Il live match, come lo giocherai davvero:",chips:["⏱️ 1 · Tieniti pronto: arriva l'highlight","🕹️ 2 · Effettua i movimenti negli spazi","👆 3 · Scegli l'azione — anche su rigori e punizioni"]},
    {t:8.4,big:null,sub:null},
    {t:9.6,big:"⚽ GOOOL DI "+_cog17+"!",sub:"Vivi il momento — in 3D, azione per azione."},
    {t:12.8,big:null,sub:"Ogni gol scrive la tua leggenda."},
    {t:16.3,big:"Dalla Primavera al Trofeo d'Oro.",sub:"Tre provini ti separano dal tuo primo contratto.",cta:true},
  ];
  React.useEffect(()=>{
    const _S13=[[0.2,"ref.whistle"],[8.8,"ball.kick"],[9.15,"ball.net"],[9.6,"crowd.roar"],[16.3,"crowd.applause"]];let _s13=0;
    const iv=setInterval(()=>{
      const raw=(_ora427(stRef)-stRef.current.t0)/1000;const el=_el115(raw);
      let b=0;for(let i=0;i<CAPS.length;i++)if(el>=CAPS[i].t)b=i;
      setBeat(b);
      while(_s13<_S13.length&&el>=_S13[_s13][0]){_suona115(_S13[_s13][1]);_s13++;}
      try{if(_test115){const w=window.__CPM_INTRO115||(window.__CPM_INTRO115={});w.raw=raw;w.el=el;w.beat=b;const bl=(w.beats=w.beats||[]);if(!bl.length||bl[bl.length-1].b!==b)bl.push({b,raw:Math.round(raw*100)/100});}}catch(_e){}
      if(el>=9.5&&el<9.9)setFlash(true);
      if(el>=9.9)setFlash(false);
      if(el>(_n15?29.4:19.8)){clearInterval(iv);try{if(_test115){window.__CPM_INTRO115.chiusa={raw:Math.round(raw*100)/100,auto:true};}}catch(_e){}onDone&&onDone();}
    },120);
    return()=>clearInterval(iv);
  },[]);// eslint-disable-line
  React.useEffect(()=>{
    const host=ref.current;if(!host)return;
    stRef.current.t0=Date.now();
    if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true});}catch(_e){return;}
    const W=()=>host.clientWidth||360,H=()=>host.clientHeight||640;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.setSize(W(),H());renderer.setClearColor(0x050810,1);
    /* [23/09 POC — collaudo PO «la intro sembra un film horror»] la scena sommava cinque luci forti SENZA la catena colore della
       partita: prato verde fluo, corpi di plastica. Ora la stessa catena del match (ACES + uscita sRGB) e luci ridotte in proporzione.
       Rosso __CPM_NO_LUCEINTRO23. */
    const _luce23=!window.__CPM_NO_LUCEINTRO23;
    if(_luce23){try{renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;}catch(_e){}}
    host.appendChild(renderer.domElement);renderer.domElement.style.cssText="position:absolute;inset:0;width:100%;height:100%;";
    const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x050810,26,74);
    /* [giro 178 · PO-367 D3 «sul telefono l'eroe esce dall'inquadratura proprio mentre esulta; bandiere grigie; tifo a quadratini»]
       Rosso __CPM_NO_G178_INTRO: regia, bandiere e tifo di prima. Il colore della scena passa dallo sviluppo unico (D6, src/11). */
    const _g178i=!window.__CPM_NO_G178_INTRO;
    /* il club dell'intro e' quello della maglia dell'eroe (granata/bianco). Solo il banco di prova (cpmtest) puo' cambiarlo, per misurare
       lo sviluppo del colore su quattro club: __CPM_G178_CLUB={c,c2}. Il gioco non sceglie un colore nuovo. */
    const _clb178=(_test115&&window.__CPM_G178_CLUB&&window.__CPM_G178_CLUB.c)?window.__CPM_G178_CLUB:{c:'#8e1f33',c2:'#f2f2f2'};
    const _luceIntro178=(typeof LUCE178!=='undefined'&&LUCE178.intro)||1;
    if(typeof sviluppoColore178==='function')sviluppoColore178(renderer,scene,{luce:_luceIntro178,nome:'intro'});
    const cam=new THREE.PerspectiveCamera(50,W()/H(),0.1,120);
    scene.add(new THREE.AmbientLight(0xaab6d2,_luce23?0.12:1.0));/* [7.42.0 collaudo PO «scena molto molto buia»] +54% */
    scene.add(new THREE.HemisphereLight(0xbdd2ff,0x2a3a2c,_luce23?0.3:0.55));/* riempimento cielo/prato: i dettagli si leggono */
    const moon=new THREE.DirectionalLight(0xdfe9ff,_luce23?0.85:1.05);moon.position.set(-8,18,10);scene.add(moon);
    [[-16,14],[16,14]].forEach(([x,z])=>{const l=new THREE.PointLight(0xfff2d0,_luce23?0.35:1.35,70);l.position.set(x,14,z);scene.add(l);});/* fari più caldi e potenti */
    // prato a strisce
    const pitch=new THREE.Mesh(new THREE.PlaneGeometry(64,44),new THREE.MeshStandardMaterial({color:_luce23?0x1d7c3c:0x1d7c3c,roughness:0.95}));pitch.rotation.x=-Math.PI/2;scene.add(pitch);
    for(let i=0;i<8;i++){const s=new THREE.Mesh(new THREE.PlaneGeometry(64,2.7),new THREE.MeshStandardMaterial({color:_luce23?0x196c34:0x196c34,roughness:0.95}));s.rotation.x=-Math.PI/2;s.position.set(0,0.01,-19+i*5.4);scene.add(s);}
    const lineMat=new THREE.MeshBasicMaterial({color:0xe8f2e8});
    /* [7.32.1 collaudo PO «disegna bene l'area di rigore con tutte le righe»] linea di fondo, area GRANDE
       (16m), area PICCOLA (6m), dischetto e LUNETTA — proporzioni reali scalate sulla porta 7.32 */
    const _ln=(w,d,x,z)=>{const ln=new THREE.Mesh(new THREE.PlaneGeometry(w,d),lineMat);ln.rotation.x=-Math.PI/2;ln.position.set(x,0.02,z);scene.add(ln);return ln;};
    _ln(30,0.14,0,-11.98);                     /* linea di fondo */
    _ln(20.2,0.14,0,-5.05);                    /* fronte area grande */
    _ln(0.14,7.1,-10.1,-8.5);_ln(0.14,7.1,10.1,-8.5); /* lati area grande */
    _ln(9.2,0.12,0,-9.5);                      /* fronte area piccola */
    _ln(0.12,2.55,-4.6,-10.72);_ln(0.12,2.55,4.6,-10.72); /* lati area piccola */
    {const spot=new THREE.Mesh(new THREE.CircleGeometry(0.14,14),lineMat);spot.rotation.x=-Math.PI/2;spot.position.set(0,0.02,-7.05);scene.add(spot);}
    /* [7.32.3 collaudo PO «la lunetta a puntini no: linea CONTINUA come le altre»] anello sottile con la
       mappatura verificata: rotation.x=-π/2 porta l'angolo θ del ring in (r·cosθ, 0, −r·sinθ) → il tratto
       fuori dall'area è θ∈[π+0.594, 2π−0.594] (z>−5.05). Larghezza 0.14 come le righe dritte. */
    {const arc=new THREE.Mesh(new THREE.RingGeometry(3.51,3.65,48,1,Math.PI+0.594,Math.PI-1.188),lineMat);
     arc.rotation.x=-Math.PI/2;arc.position.set(0,0.02,-7.05);scene.add(arc);}
    _ln(30,0.14,0,9.8);                        /* metà campo (in fondo alla scena) */
    /* [7.32.2 collaudo PO] LINEE LATERALI (rimesse) + archi del CALCIO D'ANGOLO */
    _ln(0.14,21.9,-14.93,-1.05);_ln(0.14,21.9,14.93,-1.05);
    [[-14.93,Math.PI+Math.PI/2],[14.93,Math.PI]].forEach(([cx,th0])=>{const ca=new THREE.Mesh(new THREE.RingGeometry(0.44,0.58,12,1,th0,Math.PI/2),lineMat);
      ca.rotation.x=-Math.PI/2;ca.position.set(cx,0.02,-12);scene.add(ca);});
    // porta (z=-12) + rete
    const postMat=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xdddddd,emissiveIntensity:0.5,roughness:0.4});
    const mkPost=(x)=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.09,2.44,10),postMat);p.position.set(x,1.22,-12);scene.add(p);};
    mkPost(-3.66);mkPost(3.66);
    const bar=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.09,7.32,10),postMat);bar.rotation.z=Math.PI/2;bar.position.set(0,2.44,-12);scene.add(bar);
    const netCv=document.createElement('canvas');netCv.width=128;netCv.height=64;const nc=netCv.getContext('2d');nc.strokeStyle="rgba(255,255,255,0.85)";nc.lineWidth=1;for(let i=0;i<=16;i++){nc.beginPath();nc.moveTo(i*8,0);nc.lineTo(i*8,64);nc.stroke();}for(let j=0;j<=8;j++){nc.beginPath();nc.moveTo(0,j*8);nc.lineTo(128,j*8);nc.stroke();}
    const netTex=new THREE.CanvasTexture(netCv);netTex.repeat.set(3,1.6);netTex.wrapS=netTex.wrapT=THREE.RepeatWrapping;
    const net=new THREE.Mesh(new THREE.PlaneGeometry(7.3,2.42),new THREE.MeshBasicMaterial({map:netTex,transparent:true,opacity:0.4,side:THREE.DoubleSide}));net.position.set(0,1.21,-12.55);scene.add(net);
    // tribune scure + folla a punti (pulsa nei beat caldi)
    const standMat=new THREE.MeshStandardMaterial({color:0x141a28,roughness:0.9});
    [[0,-19,44,7,3],[0,19,44,7,3],[-27,0,3,7,40],[27,0,3,7,40]].forEach(([x,z,w,h,d])=>{const st=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),standMat);st.position.set(x,3.5,z);scene.add(st);});
    const crowdN=900;const cg=new THREE.BufferGeometry();const cArr=new Float32Array(crowdN*3);const cBase=new Float32Array(crowdN);
    for(let i=0;i<crowdN;i++){const side=i%4;let x,y,z;let _h=(i*2654435761)>>>0;_h^=_h>>>13;_h=(_h*2246822519)>>>0;_h^=_h>>>11;const r1=(_h%1000)/1000;let _h2=((i+7919)*2654435761)>>>0;_h2^=_h2>>>15;_h2=(_h2*3266489917)>>>0;const r2=(_h2%1000)/1000;
      if(side===0){x=-21+r1*42;z=-16.5-r2*4;}else if(side===1){x=-21+r1*42;z=16.5+r2*4;}else if(side===2){x=-26.5+r2*3;z=-17+r1*34;}else{x=23.5+r2*3;z=-17+r1*34;}
      y=2.2+r2*4.4;cArr[i*3]=x;cArr[i*3+1]=y;cArr[i*3+2]=z;cBase[i]=y;}
    cg.setAttribute('position',new THREE.BufferAttribute(cArr,3));
    const crowd=new THREE.Points(cg,new THREE.PointsMaterial({color:0xd8c9b8,size:0.34,transparent:true,opacity:0.85}));if(!_g178i)scene.add(crowd);
    /* [7.32.1 collaudo PO «disegna gli spalti con i tifosi con le sciarpe e bandiere!»] secondo strato di
       tifosi COLORATI (granata/bianco) + SCIARPE tese sopra le teste nella curva dietro la porta + BANDIERE
       su asta che sventolano (piani double-side animati nel tick) */
    const crowd2N=520;const cg2=new THREE.BufferGeometry();const c2Arr=new Float32Array(crowd2N*3);
    for(let i=0;i<crowd2N;i++){let _h=(i*2246822519)>>>0;_h^=_h>>>13;_h=(_h*2654435761)>>>0;const r1=(_h%1000)/1000;let _h2=((i+31)*3266489917)>>>0;_h2^=_h2>>>11;const r2=(_h2%1000)/1000;
      const side=i%3;let x,y,z;
      if(side===0){x=-19+r1*38;z=-16.8-r2*3.4;}else if(side===1){x=-19+r1*38;z=16.8+r2*3.4;}else{x=(i%2?-26:24)+r2*2.4;z=-15+r1*30;}
      y=2.5+r2*3.8;c2Arr[i*3]=x;c2Arr[i*3+1]=y;c2Arr[i*3+2]=z;}
    cg2.setAttribute('position',new THREE.BufferAttribute(c2Arr,3));
    const crowd2=new THREE.Points(cg2,new THREE.PointsMaterial({color:0xa3263a,size:0.4,transparent:true,opacity:0.9}));if(!_g178i)scene.add(crowd2);
    /* [giro 178] IL TIFO A SAGOME. I due strati di punti (900 + 520 quadratini) diventano file di tifosi disegnati con l'atlante della
       folla del giro 147 (_folla129Atlas: le stesse 32 figure x 4 pose dello stadio della partita), tinte coi colori del club: maglie,
       sciarpe e bandierine nel colore del club, pelle e capelli vari. Tre file per tribuna, ogni fila e' UN piano con una striscia di 24
       tifosi ripetuta (24 tifosi x 2 pose x 3 strisce = 6 texture, ~1,2 milioni di pixel calcolati una volta). Dopo il gol la fila
       passa alla posa a braccia alzate e salta (stesso ritmo dei punti di prima). */
    const folla178=[];
    if(_g178i&&typeof _folla129Atlas==='function'){try{
      const AT=_folla129Atlas(),CW=AT.CW,CH=AT.CH,NJ=24;const ax=AT.cv.getContext('2d'),mx=AT.mk.getContext('2d');
      const AD=ax.getImageData(0,0,AT.cv.width,AT.cv.height).data,MD=mx.getImageData(0,0,AT.mk.width,AT.mk.height).data,AW=AT.cv.width;
      const hx=h=>{const n=parseInt(String(h).slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255];};
      const C1=hx(_clb178.c),C2=hx(_clb178.c2),NEU=[[58,62,72],[90,92,98],[34,36,44]];
      const SKF=[[245,197,163],[232,168,112],[217,160,106],[200,149,106],[160,106,66],[139,80,48]],HAF=[[28,20,14],[52,36,22],[90,64,36],[20,20,22],[120,96,60]];
      const strip=(seed,pose)=>{const c=document.createElement('canvas');c.width=CW*NJ;c.height=CH;const x=c.getContext('2d');const img=x.createImageData(c.width,CH),D=img.data;
        let h=(seed*2654435761)>>>0;const rr=()=>{h=(h*1664525+1013904223)>>>0;return h/4294967296;};
        for(let j=0;j<NJ;j++){const r1=rr(),r2=rr(),r3=rr(),r4=rr();const v=r1<0.18?18+((r2*4)|0):r1<0.28?22+((r2*2)|0):((r2*14)|0);/* base · sciarpa · bandierina */
          const sh=r3<0.62?C1:r3<0.86?C2:NEU[(r4*3)|0],sk=SKF[(r4*SKF.length)|0],ha=HAF[(r2*HAF.length)|0],au=r4<0.5?C1:C2;const p=pose===1?1:((r3*10|0)%3===0?2:0);
          for(let yy=0;yy<CH;yy++)for(let xx=0;xx<CW;xx++){const si=4*((p*CH+yy)*AW+v*CW+xx),di=4*(yy*c.width+j*CW+xx);const a=AD[si+3];if(a<8)continue;
            const tr=AD[si]/255,tg=AD[si+1]/255,tb=AD[si+2]/255,mr=MD[si]/255,mg=MD[si+1]/255,mb=MD[si+2]/255;
            const wH=mr*mg,wS=Math.max(mr-wH,0),wK=Math.max(mg-wH,0),wA=mb,wB=Math.max(0,Math.min(1,1-wH-wS-wK-wA)),lum=tg*1.18;
            for(let k=0;k<3;k++){const tc=k===0?tr:k===1?tg:tb;const v2=tc*wB*255+lum*(sh[k]*wS+sk[k]*wK+ha[k]*wH+au[k]*wA);D[di+k]=Math.max(0,Math.min(255,v2));}D[di+3]=a;}}
        x.putImageData(img,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.anisotropy=4;return t;};
      const TX=[0,1,2].map(k=>[strip(178+k*31,0),strip(178+k*31,1)]);
      /* tribune: [cx, cz, larghezza, rotazione, normale x, normale z] — il fronte di ogni blocco (vedi standMat qui sopra) */
      const ST=[[0,-17.45,42,0,0,1],[0,17.45,42,Math.PI,0,-1],[-25.45,0,36,Math.PI/2,1,0],[25.45,0,36,-Math.PI/2,-1,0]];
      const PW=0.62,PH=PW*CH/CW;
      ST.forEach(([cx,cz,w,ry,nx,nz],si)=>{for(let row=0;row<3;row++){const k=(si+row)%3;const m=new THREE.MeshLambertMaterial({map:TX[k][0],alphaTest:0.3,side:THREE.DoubleSide});
        m.map=TX[k][0];const g=new THREE.PlaneGeometry(w,PH);const pl=new THREE.Mesh(g,m);TX[k][0].repeat.set(w/(NJ*PW),1);TX[k][1].repeat.set(w/(NJ*PW),1);
        const y0=0.55+row*1.75+PH/2;pl.position.set(cx+nx*(0.06+row*0.02),y0,cz+nz*(0.06+row*0.02));pl.rotation.y=ry;pl.userData.folla178=true;pl.name='folla178-'+si+'-'+row;
        pl._y0=y0;pl._tx=TX[k];pl._ph=si*1.7+row*0.9;scene.add(pl);folla178.push(pl);}});
    }catch(_e){}}
    const scarves=[];for(let i=0;i<16;i++){const sc=new THREE.Mesh(new THREE.PlaneGeometry(1.7,0.22),_g178i?new THREE.MeshBasicMaterial({color:new THREE.Color(i%2?_clb178.c:_clb178.c2),side:THREE.DoubleSide,fog:false}):new THREE.MeshBasicMaterial({color:i%2?0xa3263a:0xf5f0e6,side:THREE.DoubleSide}));
      sc.position.set(-15+i*2,4.6+((i*37)%3)*0.7,-17.4-((i*53)%2)*1.1);scene.add(sc);scarves.push(sc);}
    const flags=[];const flagCols=_g178i?[_clb178.c,_clb178.c2,_clb178.c,_clb178.c2,_clb178.c,_clb178.c]:[0xa3263a,0xf5f0e6,0xd4a017,0xa3263a,0xf5f0e6,0xa3263a];/* [giro 178] bandiere nel colore del club (maglia dell'eroe), senza nebbia: erano granata/crema/oro e la nebbia a 26-74 le spegneva in grigio */
    for(let i=0;i<12;i++){const grp=new THREE.Group();
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,2.6,6),new THREE.MeshStandardMaterial({color:0x888888}));pole.position.y=1.3;grp.add(pole);
      const cloth=new THREE.Mesh(new THREE.PlaneGeometry(1.5,0.95),new THREE.MeshBasicMaterial({color:new THREE.Color(flagCols[i%flagCols.length]),side:THREE.DoubleSide,fog:!_g178i}));
      cloth.position.set(0.78,2.05,0);grp.add(cloth);grp._cloth=cloth;
      const behind=i<7;const fx=behind?(-13+i*4.4):(i%2?-25.4:23.6);const fz=behind?-16.6:(-12+(i-7)*5.6);
      grp.position.set(fx,3.1,fz);grp.rotation.y=behind?0:(i%2?Math.PI/2:-Math.PI/2);
      scene.add(grp);flags.push(grp);}
    // fari (coni additivi dagli angoli)
    [[-24,-16],[24,-16],[-24,16],[24,16]].forEach(([x,z])=>{const cone=new THREE.Mesh(new THREE.ConeGeometry(4.5,17,18,1,true),new THREE.MeshBasicMaterial({color:0xfff4d8,transparent:true,opacity:0.06,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}));cone.position.set(x*0.82,8.5,z*0.82);cone.rotation.z=x>0?0.5:-0.5;cone.rotation.x=z>0?-0.4:0.4;scene.add(cone);});
    // figure: eroe (granata) + portiere (giallo)
    const mkFig=(shirtCol,shortCol)=>{const g=new THREE.Group();
      const skin=new THREE.MeshStandardMaterial({color:0xc9997a,roughness:0.8});
      const sh=new THREE.MeshStandardMaterial({color:shirtCol,roughness:0.7});
      const pn=new THREE.MeshStandardMaterial({color:shortCol,roughness:0.7});
      const legL=new THREE.Group(),legR=new THREE.Group();
      [[legL,-0.13],[legR,0.13]].forEach(([lg,x])=>{const th=new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.075,0.85,8),pn);th.position.y=-0.42;lg.add(th);lg.position.set(x,0.88,0);g.add(lg);});
      const torso=new THREE.Mesh(new THREE.CylinderGeometry(0.21,0.17,0.62,10),sh);torso.position.y=1.22;g.add(torso);
      const armL=new THREE.Group(),armR=new THREE.Group();
      [[armL,-0.26],[armR,0.26]].forEach(([a,x])=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.045,0.55,8),sh);c.position.y=-0.27;a.add(c);a.position.set(x,1.5,0);g.add(a);});
      const head=new THREE.Mesh(new THREE.SphereGeometry(0.155,14,12),skin);head.position.y=1.72;g.add(head);
      const hair=new THREE.Mesh(new THREE.SphereGeometry(0.158,14,10,0,Math.PI*2,0,Math.PI*0.5),new THREE.MeshStandardMaterial({color:0x241a12,roughness:0.9}));hair.position.y=1.735;g.add(hair);
      g._legL=legL;g._legR=legR;g._armL=armL;g._armR=armR;return g;};
    const hero=mkFig(0x8e1f33,0xf2f2f2);scene.add(hero);
    const gk=mkFig(0xf2c11c,0x1a1a1a);gk.position.set(0,0,-11.6);gk.rotation.y=0;scene.add(gk);
    /* [7.32.1 collaudo PO «il portiere all'inizio era un burattino: MAI DEVE COMPARIRE»] pattern kickoff-hold:
       i procedurali nascono INVISIBILI e restano tali finché il CH38 non aggancia; compaiono SOLO come ultima
       risorsa dopo 5.5s senza GLB (mai scena vuota, mai burattini nell'uso normale — il prefetch li batte). */
    hero.visible=false;gk.visible=false;
    let _att233=false,_via233=null,_cap233=0;/* [giro 233 PO-453] l'intro aspetta il suo corpo (orologio di scena fermo, attesa con avanzamento): mai fantocci */
    const _fbT=setTimeout(()=>{if(!glbOk&&!_att233){hero.visible=true;gk.visible=true;try{(window.__CPM_G233=window.__CPM_G233||{}).introFantocci=Date.now();}catch(_e){}}},5500);
    /* [7.32.1 collaudo PO] pallone più PICCOLO e MODERNO: texture canvas a pannelli scuri su bianco */
    const ballCv=document.createElement('canvas');ballCv.width=128;ballCv.height=64;const bg2=ballCv.getContext('2d');
    bg2.fillStyle="#fafafa";bg2.fillRect(0,0,128,64);
    bg2.fillStyle="#15181e";[[16,14],[52,30],[92,12],[112,42],[30,46],[72,52]].forEach(([x,y])=>{bg2.beginPath();bg2.ellipse(x,y,9,7,0.4,0,Math.PI*2);bg2.fill();});
    bg2.strokeStyle="rgba(20,24,30,0.25)";bg2.lineWidth=2;bg2.beginPath();bg2.moveTo(0,20);bg2.bezierCurveTo(40,34,88,6,128,22);bg2.stroke();bg2.beginPath();bg2.moveTo(0,46);bg2.bezierCurveTo(48,36,80,58,128,44);bg2.stroke();
    const ballTex=new THREE.CanvasTexture(ballCv);
    const ball=new THREE.Mesh(new THREE.SphereGeometry(0.12,18,16),new THREE.MeshStandardMaterial({map:ballTex,roughness:0.42}));scene.add(ball);
    // [7.32.0 collaudo PO «per il video non i burattini ma la grafica CH38!»] aggancio dei modelli VERI
    //   (footballer.glb + clip per NOME sul rig mixamorig, riusa loadGLB/_glbCache del prefetch al boot):
    //   i procedurali restano come FALLBACK finché il GLB non arriva (mai scena vuota) e guidano posizione/
    //   rotazione (pattern _glbDriven del match); i gesti sono clip vere (jog · kick al tiro · tuffo GK).
    let _cg428=false,disposed=false,glbOk=false,heroAv=null,gkAv=null,heroActs=null,gkActs=null;const mixers=[];const stG={kicked:false,kickBack:false,dived:false};
    const _numTex=(hex)=>{/* [7.32.7 collaudo PO «metti il numero 9 alla maglia dell'eroe!»] canvas granata
        col 9 bianco ripetuto su 3 colonne: il busto CH38 copre ~5/16 della U (verifica UV 7.8.2) → il
        pannello posteriore ne cattura uno pulito qualunque sia la sua finestra U */
      const cv=document.createElement('canvas');cv.width=768;cv.height=512;const c2=cv.getContext('2d');
      if(window.__CPM_UVDBG){const cols=["#e11","#1a1","#11e","#ee1","#e1e","#1ee","#fff","#f80"];
        for(let i=0;i<8;i++){c2.fillStyle=cols[i];c2.fillRect(i*96,0,96,512);c2.fillStyle="#000";c2.font="900 60px Arial";c2.textAlign="center";
          for(let r=0;r<4;r++)c2.fillText(String(r),i*96+48,80+r*120);}}
      else{c2.fillStyle=hex;c2.fillRect(0,0,768,512);/* dorso CH38 = colonna U [384,480], riga V ~380-460
          (verifica UV empirica __CPM_UVDBG: glyph a (432,440) esce in alto-centro schiena, dritto) */
        c2.fillStyle="#f5f0e6";c2.font="900 150px Arial";c2.textAlign="center";
        c2.fillText("9",432,470);}
      const t=new THREE.CanvasTexture(cv);t.flipY=false;return t;};
    const _tintKit=(root,shirt,shorts,skin,withNum)=>{root.traverse(o=>{if(!o.isMesh)return;o.frustumCulled=false;const n=(o.name||"").toLowerCase();
      const setC=(hex,dropMap)=>{o.material=o.material.clone();if(dropMap&&o.material.map)o.material.map=null;o.material.color=new THREE.Color(hex);if(o.material.emissive)o.material.emissive=new THREE.Color(hex).multiplyScalar(0.12);};
      if(n.indexOf('shirt')>=0){if(withNum){o.material=o.material.clone();o.material.map=_numTex("#8e1f33");o.material.color=new THREE.Color(0xffffff);if(o.material.emissive)o.material.emissive=new THREE.Color(shirt).multiplyScalar(0.10);o.material.needsUpdate=true;}else setC(shirt,true);}else if(n.indexOf('shorts')>=0)setC(shorts,true);else if(n.indexOf('socks')>=0)setC(shirt,true);else if(n.indexOf('shoes')>=0)setC(0x222222,true);
      else if(withNum&&n.indexOf('hair')>=0&&o.material){o.material=o.material.clone();o.material.color=new THREE.Color(0x1c1712);if(o.material.emissive)o.material.emissive.set(0,0,0);}/* [7.37.2 collaudo PO «capelli castani + gatto nero sulla nuca»] i capelli VERI del CH38 tinti di nero (multiply sulla texture, forma bakata corretta) */
      else if(skin&&n.indexOf('body')>=0&&o.material){/* [7.32.2 collaudo PO «l'attaccante non deve essere di pelle scura»] pattern del match (5.69): color+emissive schiariscono la texture */
        o.material=o.material.clone();const sk=new THREE.Color(skin);o.material.color=sk;if('emissive'in o.material)o.material.emissive=sk.clone().multiplyScalar(0.30);}});};
    const _mkAv=(body,shirt,shorts,skin,withNum)=>{try{const av=(THREE.SkeletonUtils&&THREE.SkeletonUtils.clone)?THREE.SkeletonUtils.clone(body.scene):null;if(!av)return null;
      const bb=new THREE.Box3().setFromObject(av);const hh=Math.max(0.1,bb.max.y-bb.min.y);av.scale.setScalar(1.82/hh);
      _tintKit(av,shirt,shorts,skin,withNum);scene.add(av);return av;}catch(_e){return null;}};
    /* [23/09 POC — L'INTRO SENZA CH38, decisione PO «via ovunque». Rosso __CPM_NO_CGINTRO] stesso corpo e stesse clip degli
       highlight (cgtrader-review-lod1: 12.244 triangoli, 33 clip nel file): jog, idle, kick, gk-ready, gk-dive e throwin (l'apice
       fa le braccia alzate come la «lift» di prima). Il numero 9 dipinto sulla schiena resta del CH38 (UV diverse): qui la maglia e'
       a tinta unita. Senza il file, si ripiega sul CH38 di prima. */
    const _cgIntro23=typeof corpoCG23==='function'&&typeof _hyperQ23==='function'&&/cgtrader/.test(_hyperQ23())&&!window.__CPM_NO_CGINTRO;
    if(_cgIntro23&&typeof loadGLB==="function"&&window.__CPM_GLB!==false){
      const _pr233=loadGLB('./assets/cgtrader-review-lod1-kit-adapter.glb');
      if(typeof _g233==='function'&&_g233()){_att233=true;_via233=copri233(host,['./assets/cgtrader-review-lod1-kit-adapter.glb'],_pr233,'intro');try{const _b233=host.parentNode&&host.parentNode.querySelector('[data-cpm="intro-salta"]');if(_b233)_b233.style.zIndex='5';}catch(_e){}/* «Salta» resta sopra l'attesa: il video si puo' saltare anche mentre il corpo arriva */
        const _esci233=(m)=>{if(disposed||glbOk||!_att233)return;try{(window.__CPM_G233=window.__CPM_G233||{}).introSaltata=m;}catch(_e){}try{onDone&&onDone();}catch(_e){}};/* corpo fallito o oltre il tetto (120 s come la partita): il video si chiude, si rivede dal menu */
        _pr233.catch(()=>_esci233('fallito'));_cap233=setTimeout(()=>_esci233('tetto'),+window.__CPM_CAP196||120000);}
      _pr233.then(pkg=>{
        if(!pkg||disposed)return;const A=n=>(pkg.animations||[]).find(c=>c&&c.name===n)||null;
        heroAv=corpoCG23(pkg,{shirt:_clb178.c,shorts:_clb178.c2,socks:_clb178.c,altezza:1.82});gkAv=corpoCG23(pkg,{shirt:'#f2c11c',shorts:'#1a1a1a',socks:'#f2c11c',altezza:1.82});
        if(!heroAv||!gkAv)return;scene.add(heroAv);scene.add(gkAv);
        /* [giro 428 · PO-691 «nel video intro l'eroe non ha le spalle larghe e la corporatura uniforme, e' il biglietto da visita!»]
           MISURATO (intro-spalle-428, corpi accesi, 390x844 e 1920x1080): la regola delle spalle (_corrPostura23 → _spalle146) qui sotto
           girava SOLO se window.__CPM_INTRO_CG23, che la build store e l'app Android (__CPM_STORE_BUILD) non scrivono mai: nell'app
           l'eroe dell'intro aveva le spalle del modello nudo (Sj/Aj fuori dalla fascia [2,34 · 2,62] del giro 146). E la corporatura era
           quella generica (scala uniforme a 1,82), non quella dell'eroe in partita. Ora: (1) la regola delle spalle parte quando il
           corpo e' agganciato, in ogni build (_cg428, non piu' il testimone); (2) l'eroe prende il girth del suo avatar con la stessa
           formula di _heroAppr (src/12) e la stessa funzione cgCorporatura della partita e delle cerimonie. Niente regola nuova.
           Rosso window.__CPM_NO_G428 (= intro di prima). Guardiano npm run intro-spalle-428. */
        if(!window.__CPM_NO_G428){_cg428=true;try{const _id428=+avatarId||0;if(typeof cgCorporatura==='function')cgCorporatura(heroAv,{girth:0.97+((_id428*131)%100)/100*0.10});}catch(_e){}}
        const mk=(av,defs)=>{const mx=new THREE.AnimationMixer(av);mixers.push(mx);const acts={};Object.keys(defs).forEach(k=>{if(defs[k])acts[k]=mx.clipAction(defs[k]);});return acts;};
        heroActs=mk(heroAv,{jog:A('jog'),idle:A('idle'),kick:A('kick'),lift:A('throwin')});gkActs=mk(gkAv,{idle:A('gk-ready')||A('idle'),dive:A('gk-dive')});
        if(heroActs.jog)heroActs.jog.play();else if(heroActs.idle)heroActs.idle.play();if(gkActs.idle)gkActs.idle.play();
        if(heroActs.kick){heroActs.kick.setLoop(THREE.LoopOnce);heroActs.kick.clampWhenFinished=true;}
        if(heroActs.lift){heroActs.lift.setLoop(THREE.LoopOnce);heroActs.lift.clampWhenFinished=true;}
        if(gkActs.dive){gkActs.dive.setLoop(THREE.LoopOnce);gkActs.dive.clampWhenFinished=true;}
        try{heroAv.traverse(o=>{if(!o.isBone)return;const n=o.name||"";if(!stG.fL&&/^(ball|foot)_l$/i.test(n))stG.fL=o;if(!stG.fR&&/^(ball|foot)_r$/i.test(n))stG.fR=o;if(!stG.hd&&/^head$/i.test(n))stG.hd=o;});}catch(_e){}
        hero.visible=false;gk.visible=false;glbOk=true;if(_att233){stRef.current.t0=Date.now();try{(window.__CPM_G233=window.__CPM_G233||{}).introPartita=Date.now();}catch(_e){}}if(_att233&&!riascolto){try{prepara233('partita');}catch(_e){}}/* dopo il video viene il provino: i suoi modelli si chiedono mentre il video scorre */
        try{if(!window.__CPM_STORE_BUILD){window.__CPM_INTRO_GLB=true;window.__CPM_INTRO_CG23=true;}}catch(_e){}
      }).catch(()=>{});
    }
    else if(typeof loadGLB==="function"&&window.__CPM_GLB!==false){
      Promise.all([loadGLB('./assets/korward-regular-player.glb'),loadGLB('./assets/korward-regular-anims/regular-anim-jog.glb').catch(()=>null),loadGLB('./assets/korward-regular-anims/regular-anim-idle.glb').catch(()=>null),loadGLB('./assets/korward-regular-anims/regular-anim-kick.glb').catch(()=>null),loadGLB('./assets/korward-regular-anims/regular-anim-gk-idle.glb').catch(()=>null),loadGLB('./assets/korward-regular-anims/regular-anim-gk-dive.glb').catch(()=>null),loadGLB('./assets/korward-regular-anims/regular-anim-throwin.glb').catch(()=>null)])
        .then(([body,jog,idle,kick,gkIdle,gkDive,lift])=>{
          if(!body||disposed)return;
          heroAv=_mkAv(body,0x8e1f33,0xf2f2f2,0xf0c8a0,true);gkAv=_mkAv(body,0xf2c11c,0x1a1a1a,null);/* eroe pelle chiara + NUMERO 9 sulla maglia (il GK resta com'è) */
          if(!heroAv||!gkAv)return;
          const clip=g=>(g&&g.animations&&g.animations[0])||null;
          const mk=(av,defs)=>{const mx=new THREE.AnimationMixer(av);mixers.push(mx);const acts={};Object.keys(defs).forEach(k=>{if(defs[k])acts[k]=mx.clipAction(defs[k]);});return acts;};
          heroActs=mk(heroAv,{jog:clip(jog),idle:clip(idle),kick:clip(kick),lift:clip(lift)});/* [7.32.6] lift=throwin congelata all'apice → braccia alzate sotto la curva (pattern cerimonia 7.24.1) */
          gkActs=mk(gkAv,{idle:clip(gkIdle)||clip(idle),dive:clip(gkDive)});
          if(heroActs.jog)heroActs.jog.play();else if(heroActs.idle)heroActs.idle.play();
          if(gkActs.idle)gkActs.idle.play();
          if(heroActs.kick){heroActs.kick.setLoop(THREE.LoopOnce);heroActs.kick.clampWhenFinished=true;}
          if(heroActs.lift){heroActs.lift.setLoop(THREE.LoopOnce);heroActs.lift.clampWhenFinished=true;}
          if(gkActs.dive){gkActs.dive.setLoop(THREE.LoopOnce);gkActs.dive.clampWhenFinished=true;}
          try{heroAv.traverse(o=>{if(!o.isBone)return;const n=o.name||"";if(!stG.fL&&/LeftFoot$|LeftToeBase$/i.test(n))stG.fL=o;if(!stG.fR&&/RightFoot$|RightToeBase$/i.test(n))stG.fR=o;if(!stG.hd&&/mixamorig(\d*)Head$/i.test(n))stG.hd=o;});}catch(_e){}
          /* [7.53.4 collaudo PO «i capelli sembrano attaccati con la colla» — FIX DEFINITIVO]
             NESSUNA geometria aggiuntiva: 4 iterazioni di chioma procedurale (7.37.2→7.52.3) hanno
             sempre letto come un casco incollato sopra il cranio (la calotta segue l'osso ma non la
             silhouette bakata del CH38). Nel MATCH i capelli non sono mai stati contestati: sono quelli
             DIPINTI nella texture del corpo, scuriti dalla tinta della mesh Hair in _tintKit (0x1c1712).
             L'intro ora usa la stessa resa del match — zero mesh extra sull'osso Head. */

          hero.visible=false;gk.visible=false;glbOk=true;
          try{if(!window.__CPM_STORE_BUILD)window.__CPM_INTRO_GLB=true;}catch(_e){}
        }).catch(()=>{});
    }
    // coriandoli + fuochi
    const confN=140;const fg=new THREE.BufferGeometry();const fArr=new Float32Array(confN*3);const fVel=new Float32Array(confN);
    for(let i=0;i<confN;i++){fArr[i*3]=-4+((i*73)%160)/20;fArr[i*3+1]=4+((i*37)%120)/20;fArr[i*3+2]=-12+((i*53)%120)/20;fVel[i]=0.5+((i*29)%40)/40;}
    fg.setAttribute('position',new THREE.BufferAttribute(fArr,3));
    const conf=new THREE.Points(fg,new THREE.PointsMaterial({color:0xd4a017,size:0.14,transparent:true,opacity:0}));scene.add(conf);
        /* [7.52.3 collaudo PO «metti i cartelloni con il nome del gioco»] due LED «K⚽RWARD ELITE» ai lati della porta */
    {const bc=document.createElement('canvas');bc.width=1024;bc.height=128;const bx2=bc.getContext('2d');
     bx2.fillStyle='#12060a';bx2.fillRect(0,0,1024,128);bx2.textAlign='center';bx2.textBaseline='middle';
     bx2.fillStyle='#d4a017';bx2.font='900 64px Arial';bx2.fillText('K⚽RWARD',400,62);
     bx2.fillStyle='#d27f8c';bx2.font='italic 800 46px Arial';bx2.fillText('ELITE',780,64);
     bx2.fillStyle='#d4a017';bx2.fillRect(0,0,1024,6);bx2.fillRect(0,122,1024,6);
     const bt2=new THREE.CanvasTexture(bc);bt2.anisotropy=8;
     [[-7.2],[7.2]].forEach(pp=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(6.2,0.85),new THREE.MeshBasicMaterial({map:bt2}));m.position.set(pp[0],0.5,-13.1);scene.add(m);});}
    const camLook=new THREE.Vector3(0,1.4,-4);
    let raf=null;let netKick=0;let shakeIntro=0;
    const tick=()=>{
      if(_att233&&!glbOk)stRef.current.t0=Date.now();/* [giro 233] finche' il corpo non c'e' la scena resta al secondo zero */
      const _raw115=(_ora427(stRef)-stRef.current.t0)/1000;const el=_el115(_raw115);/* [giro 115 G184-10] orologio di scena (ralenti del tutorial) */
      // ---- coreografia eroe/palla [7.32.3 collaudo PO «palla ANCORA dietro · movimenti lenti e poco
      //      fluidi · post-gol troppo lungo»] traiettoria PURA posAt(t): la direzione della palla è la
      //      DERIVATA ESATTA del moto (differenza finita sul path analitico) → davanti ai piedi in OGNI
      //      frame, anche nello slalom; ritmo alzato (sprint d'ingresso, slalom stretto e rapido, stop
      //      corto prima del tiro); esultanza accorciata (~3.6s in meno). ----
      /* [7.32.4 collaudo PO «troppo zig-zag, il pallone si perde: vai DRITTO in porta con una CANNONATA
         dal limite»] corsa RETTILINEA (facing costante ⇒ palla incollata per costruzione), azione −3.4s,
         tiro dal LIMITE dell'area (z=−4.9) a t=11.2 con volo da bomba (0.32s, parabola piatta). */
      const _posAt=(t)=>{/* → [hx,hz,run,armsUp] · [7.32.5 collaudo PO «manovra non fluida»] la corsa è
          UNA SOLA curva a VELOCITÀ CONTINUA (Hermite con derivate raccordate: 1.38 u/s all'ingresso →
          picco ~2.0 → 0.58 al controllo): niente più stop-and-go ai giunti (lo smoothstep aveva derivata
          ZERO ai bordi → l'eroe si fermava a t=3.4 e t=7.4 e ripartiva a scatto). */
        if(t<3.4)return[9-t*0.9,9-t*1.05,0.8,false];
        if(t<8.2){const p=(t-3.4)/4.8,/* [7.52.3 collaudo PO «azione del gol più veloce»] corsa 7.2→4.8s */s=0.83*p+0.99*p*p-0.82*p*p*p,v=0.83+1.98*p-2.46*p*p;
          return[5.94*(1-s),5.43-10.33*s,Math.min(1,0.35+v*0.55),false];}
        if(t<8.8)return[0,-4.9,0.15,false];/* controllo al limite */
        if(t<9.6)return[0,-4.9,0,false];
        /* [7.32.6 collaudo PO «dopo il gol l'eroe deve festeggiare SOTTO LA CURVA a braccia alzate!»]
           sprint attorno al palo destro fino a sotto la curva dietro la porta (5.4,−13.4), poi braccia
           alzate verso i tifosi (facing −z dal fallback) coi saltelli */
        const p=Math.min((t-9.6)/2.4,1),s=p*p*(3-2*p);return[5.4*s,-4.9-((typeof window!=='undefined'&&window.__CPM_NO_LED23)?8.5:7.3)*s,p<0.9?1:0,p>0.8];};/* [23/09 POC — collaudo PO «il piede va nel cartellone»] l'arrivo era a z -13,4, DIETRO il LED (z -13,1, x 4,1..10,3): gambe coperte. Ora z -12,2, 0,9 davanti. Rosso __CPM_NO_LED23 */
      const _dtI=Math.min(0.09,Math.max(0.001,el-(stG.pEl===undefined?el:stG.pEl)));stG.pEl=el;/* [7.32.6] dt reale del frame per gli smoothing (frame-rate-independent) */
      const _pa=_posAt(el);let hx=_pa[0],hz=_pa[1],run=_pa[2];const armsUp=_pa[3];
      hero.position.set(hx,0,hz);
      stG.ph=(stG.ph||0)+_dtI*(9+run*3);const sw=Math.sin(stG.ph)*(run*0.8);/* [7.32.7] fase INTEGRATA: il salto discreto di frequenza a run=0.7 faceva scattare le gambe (fallback proc) */
      if(hero._legL){hero._legL.rotation.x=sw;hero._legR.rotation.x=-sw;}
      if(hero._armL){hero._armL.rotation.x=armsUp?-2.5:-sw*0.8;hero._armR.rotation.x=armsUp?-2.5:sw*0.8;hero._armL.rotation.z=armsUp?-0.3:0;hero._armR.rotation.z=armsUp?0.3:0;}
      /* forward = derivata del path (lookahead 80ms); sotto soglia (fermo/tiro) → verso la porta */
      const _pb=_posAt(el+0.08);let _fwX=_pb[0]-hx,_fwZ=_pb[1]-hz;
      {const _fl=Math.hypot(_fwX,_fwZ);stG.vNow=_fl/0.08;/* [7.37.1] velocità analitica del path (u/s) */if(_fl<0.004){_fwX=(el>=9.6)?0:0-hx;_fwZ=(el>=9.6)?-1:-12-hz;}/* [7.32.6] fermo sotto la curva → rivolto ai TIFOSI (−z) */
       const _f2=Math.hypot(_fwX,_fwZ)||1;_fwX/=_f2;_fwZ/=_f2;}
      /* rotazione SMUSSATA verso la direzione di corsa — dt-corretta ([7.32.6]: il fattore fisso 0.3/frame
         era frame-rate-dependent come il mover della palla: a fps bassi girava LENTO) */
      {const _tr=Math.atan2(_fwX,_fwZ);let _d=_tr-hero.rotation.y;while(_d>Math.PI)_d-=2*Math.PI;while(_d<-Math.PI)_d+=2*Math.PI;hero.rotation.y+=_d*(1-Math.exp(-_dtI*18));}/* [7.37.1] sterzata più reattiva */
      hero.position.y=armsUp?Math.abs(Math.sin(el*1.6))*0.02:0;/* [7.42.0 collaudo PO] braccia alzate FERME sotto la curva: via i saltelli, solo un respiro */
      // palla: al piede (posizionata DOPO l'update dei mixer, vedi blocco più sotto) → tiro a t=11.2 → in rete
      if(el>=8.8&&el<9.14){/* [7.32.5 collaudo PO «tiro più fluido, davvero a mezz'altezza e angolato»] la
          traiettoria parte da DOVE STA la palla (snapshot al primo frame → zero scatto) e fila nell'angolino
          a mezz'altezza (y 1.25) in 0.34s, con un filo d'arco (+0.3 all'apice) che la rende un tiro VERO */
        if(!stG.sb)stG.sb={x:ball.position.x,y:ball.position.y,z:ball.position.z};
        const p=(el-8.8)/0.34;
        ball.position.set(stG.sb.x+(-3.05-stG.sb.x)*p,stG.sb.y+(2.0-stG.sb.y)*p+Math.sin(p*Math.PI)*0.12,stG.sb.z+(-12-stG.sb.z)*p);/* [7.42.1 collaudo PO] ANGOLO ALTO: sale all'incrocio (y 2.0), arco minimo */
        ball.rotation.x-=0.9;
        if(p>0.9&&netKick===0){netKick=el;shakeIntro=0.6;}}
      else if(el>=9.14)ball.position.set(-3.05,Math.max(0.13,ball.position.y-0.045),-12.25);/* scende nella rete dall'incrocio */
      // [7.42.1 collaudo PO «il portiere deve TENTARE di pararlo senza riuscirci»]: tuffo sul LATO GIUSTO,
      //   disteso verso l'incrocio (y sale a ~0.62) ma CORTO — le dita sfiorano, la palla entra sopra la mano.
      if(el<8.8){gk.position.x=Math.sin(el*1.7)*0.5;gk.position.y=0;gk.rotation.z=0;}
      else if(el<9.5){const p=(el-8.8)/0.7;gk.position.x=-p*2.0;gk.position.y=Math.sin(Math.min(p*1.15,1)*Math.PI)*0.62;gk.rotation.z=p*1.3;}
      // CH38: gli avatar seguono i procedurali (invisibili) — traslazione proc, arti dalle clip
      if(glbOk&&heroAv&&gkAv){
        heroAv.position.copy(hero.position);heroAv.rotation.y=hero.rotation.y;
        if(el>=8.8&&!stG.gkMir){stG.gkMir=true;gkAv.scale.x=-gkAv.scale.x;}/* [7.52.1 collaudo PO «si tuffa al contrario»] SPECCHIA il CH38 al tuffo: la clip gk-dive ha un lato fisso e dominava la lettura contro la traslazione (che era già verso la palla) */
        gkAv.position.copy(gk.position);gkAv.rotation.y=gk.rotation.y;/* niente rotation.z: il tuffo lo fanno gli arti della clip */
        if(el>=8.5&&!stG.kicked){stG.kicked=true;if(heroActs.kick){if(heroActs.jog)heroActs.jog.fadeOut(0.24);heroActs.kick.reset().fadeIn(0.2).play();}}/* [7.42.0 collaudo PO «movimenti robotici»] crossfade morbidi */
        if(el>=10.2&&stG.kicked&&!stG.kickBack){stG.kickBack=true;if(heroActs.kick&&heroActs.jog){heroActs.kick.fadeOut(0.32);heroActs.jog.reset().fadeIn(0.32).play();}}
        if(el>=11.75&&!stG.lifted&&heroActs.lift){stG.lifted=true;if(heroActs.jog)heroActs.jog.fadeOut(0.4);heroActs.lift.reset().fadeIn(0.38).play();}/* alzata braccia MORBIDA *//* [7.32.6] arrivo sotto la curva → braccia alzate */
        if(el>=8.75&&!stG.dived&&gkActs.dive){stG.dived=true;if(gkActs.idle)gkActs.idle.fadeOut(0.1);gkActs.dive.reset().fadeIn(0.06).play();}
        if(heroActs.jog)heroActs.jog.timeScale=clamp(0.55+(stG.vNow||1)*0.55,0.6,1.7);/* [7.37.1 collaudo PO «movimenti da migliorare in fluidità»] cadenza del passo dalla VELOCITÀ REALE del path (anti foot-slide) */
        if(heroAv)heroAv.rotation.x=-0.05*Math.min(stG.vNow||0,2.4)*Math.min(1,run*1.4);/* [7.42.0] lean CONTINUO (il gate on/off a run>0.3 scattava = robotico) */
        const _mdt=Math.min(0.12,(Date.now()-(stG.lastT||Date.now()))/1000);stG.lastT=Date.now();/* [7.32.7] cap 0.05→0.12: a fps bassi le clip restavano in SLOW-MO rispetto al corpo (gliding) */
        mixers.forEach(m=>m.update(stRef.current.ferma427?0:_mdt*_rate115(_raw115)));/* [giro 427] col pannello audio aperto anche le clip stanno ferme *//* [giro 115 G184-10] le clip rallentano col corpo (niente piedi che scivolano) */
        try{if(typeof _corrPostura23==='function'&&(_cg428||window.__CPM_INTRO_CG23)){_corrPostura23(_ossa23(heroAv));_corrPostura23(_ossa23(gkAv));}}catch(_e){}/* [23/09 POC] stessa postura del gioco */
        /* [giro 118 PO-325 «il portiere sembra che voli»] CAUSA MISURATA (intro-118): la clip gk-ready tiene i piedi del portiere
           sollevati di ~9 cm dal prato (osso ball_l/ball_r a +0,086..0,096 per tutta l'attesa, mentre l'attaccante in appoggio sta a
           -0,04..0) e, dopo il tuffo, y restava all'ULTIMO valore dell'arco sin(...) (0,22 a 8 fps, fino a 0,62) perche' dopo el=9,5 nessuno
           la riportava a 0. Rimedio: a riposo l'osso ball piu' basso si riporta al prato (corr = quota misurata, tetto 0,3); dopo il tuffo
           y torna a 0. Interruttore rosso __CPM_NO_G118. */
        try{if(!window.__CPM_NO_G118){if(el>=9.5&&gk.position.y!==0)gk.position.y=0;gkAv.position.y=gk.position.y;
          if(el<8.75){if(!stG.gB){stG.gB=[];gkAv.traverse(o=>{if(o.isBone&&/^ball_[lr]$/i.test(o.name||""))stG.gB.push(o);});}
            if(stG.gB.length){gkAv.updateMatrixWorld(true);const _v=new THREE.Vector3();let _lo=1e9;stG.gB.forEach(o=>{o.getWorldPosition(_v);if(_v.y<_lo)_lo=_v.y;});
              if(_lo>0&&_lo<1e8)gkAv.position.y-=Math.min(0.3,_lo);}}}}catch(_e){}
        try{if(_test115){/* [giro 118 PO-325] testimone: piedi/scala/posizione del portiere e dell'attaccante, solo sotto ?cpmtest=1 */
          const _m=(av)=>{av.updateMatrixWorld(true);let lo=1e9,ft=1e9,hi=-1e9;const v=new THREE.Vector3();av.traverse(o=>{if(!o.isBone)return;o.getWorldPosition(v);if(v.y<lo)lo=v.y;if(v.y>hi)hi=v.y;if(/^ball_[lr]$/i.test(o.name||"")&&v.y<ft)ft=v.y;});return {lo:Math.round(lo*1000)/1000,ft:Math.round(ft*1000)/1000,hi:Math.round(hi*1000)/1000,x:Math.round(av.position.x*100)/100,y:Math.round(av.position.y*1000)/1000,z:Math.round(av.position.z*100)/100,sx:Math.round(av.scale.x*1000)/1000,sy:Math.round(av.scale.y*1000)/1000};};
          const w=window.__CPM_INTRO118||(window.__CPM_INTRO118={});w.av={gk:gkAv,hero:heroAv};const L=(w.s=w.s||[]);if(L.length<4000)L.push({el:Math.round(el*100)/100,gk:_m(gkAv),hero:_m(heroAv),gkIdle:gkActs.idle?{w:Math.round(gkActs.idle.getEffectiveWeight()*100)/100,t:Math.round(gkActs.idle.time*100)/100}:null});}}catch(_e){}
        if(stG.lifted&&heroActs.lift){const _ap=heroActs.lift.getClip().duration*0.34;if(heroActs.lift.time>=_ap){heroActs.lift.time=_ap;heroActs.lift.paused=true;}}/* congela all'apice (due mani sopra la testa) */
      }
      /* [7.32.5 collaudo PO «la palla continua a perdersela per strada, rimane spesso dietro!»] fix
         STRUTTURALE: la palla non insegue più nulla (il mover con smoothing per-frame era FRAME-RATE
         DEPENDENT: a fps bassi il lag superava il lead → palla dietro). Ora VIVE SUL PATH ANALITICO:
         è dove l'eroe SARÀ tra ~0.2-0.5s (tocco-e-rincorsa sul lookahead) → davanti per COSTRUZIONE,
         zero lag a ogni frame-rate. Clamp «mai dietro/dentro i piedi»: proiezione sulla direzione di
         corsa rispetto ai PIEDI VERI del CH38 (matrixWorld POST-mixer, pattern 7.24.1) o al corpo. */
      if(el<8.8){/* [7.53.3 collaudo PO «il pallone non viene indirizzato in porta»] il gate era rimasto al VECCHIO tiro (11.2): il blocco piede gira DOPO i mixer e SCHIACCIAVA il volo 8.8→9.14 tenendo la palla incollata al piede fin dentro la festa */
        const _lt=0.34+Math.sin(el*3.0)*0.11;/* [7.32.6] tocco più morbido (freq/ampiezza giù) */
        const _pc=_posAt(Math.min(el+_lt,8.6));let bx=_pc[0],bz=_pc[1];
        let fx=hx,fz=hz;
        if(glbOk&&stG.fL&&stG.fR){/* [7.32.7 collaudo PO «va avanti e torna indietro in loop»] i piedi CRUDI
            oscillano con la FALCATA (~2Hz) e il clamp li trasmetteva alla palla → base = piedi SMUSSATI
            (EMA dt-corretta, τ≈0.35s: assorbe l'offset statico del rig, filtra la falcata) */
          const _v1=stG._v1||(stG._v1=new THREE.Vector3()),_v2=stG._v2||(stG._v2=new THREE.Vector3());
          _v1.setFromMatrixPosition(stG.fL.matrixWorld);_v2.setFromMatrixPosition(stG.fR.matrixWorld);
          const _rfx=(_v1.x+_v2.x)/2,_rfz=(_v1.z+_v2.z)/2,_ka=1-Math.exp(-_dtI*6.5);/* [7.37.0 collaudo PO «palla dietro»] τ 0.35→0.15: l'EMA lenta arretrava la base del clamp di ~0.6u in corsa */
          if(stG.sfx===undefined){stG.sfx=_rfx;stG.sfz=_rfz;}
          stG.sfx+=(_rfx-stG.sfx)*_ka;stG.sfz+=(_rfz-stG.sfz)*_ka;
          fx=stG.sfx;fz=stG.sfz;}
        const _bfx=Math.sin(hero.rotation.y),_bfz=Math.cos(hero.rotation.y);
        const _pj=(bx-fx)*_bfx+(bz-fz)*_bfz;
        if(_pj<1.05){bx+=_bfx*(1.05-_pj);bz+=_bfz*(1.05-_pj);}/* [7.42.1 collaudo PO «rimane indietro a volte»] lead minimo 0.82→1.05 *//* [7.37.0] lead minimo 0.82: palla SEMPRE chiaramente davanti */
        ball.position.x=bx;ball.position.z=bz;
        ball.position.y=0.12+Math.abs(Math.sin(el*7))*0.025*run;
        ball.rotation.x-=run*_dtI*20;ball.rotation.y+=run*_dtI*3;/* [7.32.6] rotolamento dt-scalato */
      }
      // rete: gonfiata al gol
      if(netKick>0){const nu=Math.min((el-netKick)/0.7,1);net.position.z=-12.55-Math.sin(Math.min(nu,0.5)*Math.PI)*0.5*Math.exp(-nu*2);}
      // folla: pulse (forte dopo il gol)
      const amp=el>9.6&&el<15.9?0.30:0.10;/* [7.32.6] la curva salta con l'eroe sotto */
      const pos=cg.attributes.position.array;
      for(let i=0;i<crowdN;i++)pos[i*3+1]=cBase[i]+Math.abs(Math.sin(el*5+i*0.7))*amp;
      cg.attributes.position.needsUpdate=true;
      {const pos2=cg2.attributes.position.array;for(let i=0;i<crowd2N;i++)pos2[i*3+1]=c2Arr[i*3+1]+Math.abs(Math.sin(el*5+i*1.3))*amp*1.15;cg2.attributes.position.needsUpdate=true;}
      scarves.forEach((sc,i)=>{sc.position.y=4.6+((i*37)%3)*0.7+Math.sin(el*4.5+i)*0.3*(amp>0.2?1.6:1);sc.rotation.z=Math.sin(el*4+i*0.9)*0.14;});
      for(let i=0;i<folla178.length;i++){const pl=folla178[i],su=amp>0.2;const tx=pl._tx[su?1:0];if(pl.material.map!==tx){pl.material.map=tx;pl.material.needsUpdate=true;}
        pl.position.y=pl._y0+Math.abs(Math.sin(el*5+pl._ph))*amp*0.8;}/* [giro 178] le file di tifosi saltano col ritmo dei punti di prima; dopo il gol braccia alzate */
      flags.forEach((f,i)=>{if(f._cloth){f._cloth.rotation.y=Math.sin(el*2.4+i*1.4)*0.55;f._cloth.position.x=0.78+Math.sin(el*2.4+i*1.4)*0.06;}});
      // coriandoli dal gol
      if(el>9.6&&el<14.6){conf.material.opacity=Math.min(1,(el-12.2)*2)*(el>12.4?Math.max(0,1-(el-15.0)/2.2):1);
        const fp=fg.attributes.position.array;
        for(let i=0;i<confN;i++){fp[i*3+1]-=fVel[i]*0.045;if(fp[i*3+1]<0.2)fp[i*3+1]=5.5;}
        fg.attributes.position.needsUpdate=true;}
      // ---- camera per beat ----
      let cx,cy,cz,lx=0,ly=1.4,lz=-6;
      if(el<4){const o=el*0.22;cx=Math.sin(o)*26;cy=13-el*0.7;cz=Math.cos(o)*26;lx=0;ly=1;lz=0;}
      else if(el<6.1){cx=hx+6.5;cy=3.4;cz=hz+7.5;lx=hx;ly=1.3;lz=hz-2;}
      else if(el<8.8){cx=hx+4.4;cy=2.5;cz=hz+5.6;lx=hx;ly=1.25;lz=hz-3;}
      else if(el<11.4){cx=4.6;cy=1.9;cz=-6.2;lx=-2.4;ly=1.7;lz=-12;}/* [7.53.3] CAMERA-GOL: il ramo era MORTO (else if 11.0 DOPO 11.2) → il tiro/rete non si vedeva mai; ora copre volo+rete+inizio sprint attorno al palo */
      else{/* [7.32.7 collaudo PO «l'eroe non rimane a festeggiare sotto la curva»] la camera NON se ne va
          più sull'orbita larga (il volo di ritorno attraverso lo stadio leggeva come «la scena torna
          indietro»): resta SOTTO LA CURVA con l'eroe fino alla CTA — leggero dolly laterale + push-in */
        const o=Math.sin((el-11.4)*0.33)*1.9,pu=Math.min(1,Math.max(0,(el-12.6)/4));/* [7.53.3] ancore festa ritimate sull'arrivo sotto la curva (9.6+2.4=12.0) */
        cx=hero.position.x+3.4+o;cy=3.3-pu*0.5;cz=hero.position.z+6.4-pu*1.2;lx=hero.position.x;ly=3.1-pu*0.7;lz=hero.position.z-5;}
      /* [giro 178 · D3] IN VERTICALE l'eroe resta nel quadro. MISURATO (sonda scene-178, 375x812): 59 fotogrammi su 105 con meno del 90% delle ossa
         dell'eroe dentro l'inquadratura. Causa letta e calcolata nel giro 170: dall'11,4 la camera guarda 5 unita' OLTRE l'eroe e l'eroe cade a
         11,4 gradi dall'asse, mentre in verticale il semicampo orizzontale e' 12,1 gradi (ottica 50). Rimedio, solo in verticale (aspetto < 0,62;
         PC invariato): (a) l'ottica si allarga come al gala' (giro 47) fino al campo orizzontale di un'inquadratura 0,62, tetto 72 gradi;
         (b) il punto guardato si sposta verso l'eroe (mai oltre di piu' di 1,2 unita' in profondita') in ogni tappa che lo segue;
         (c) nell'apertura, se l'eroe e' in scena, la camera lo tiene dentro mescolando lo sguardo verso di lui. */
      if(_g178i&&cam.aspect<0.62){const hpx=(heroAv&&heroAv.visible)?heroAv.position.x:hero.position.x,hpz=(heroAv&&heroAv.visible)?heroAv.position.z:hero.position.z;
        if(el<4){lx=lx*0.45+hpx*0.55;lz=lz*0.45+hpz*0.55;ly=1.1;}
        else if(el<8.8){lx=hpx;lz=hpz-1.2;}
        else if(el<11.4){/* (d) tiro e gol: la camera-gol di PC (7.53.3) guarda la porta dal palo e lascia l'eroe alle spalle. In verticale la
             camera sta sul prolungamento porta→eroe, 4,6 unita' dietro e 2,4 sopra, e guarda un punto al 40% fra l'eroe e la porta: eroe in
             basso al centro, porta e volo del pallone davanti. */
          const dx=hpx,dz=hpz+12,dl=Math.hypot(dx,dz)||1;cx=hpx+dx/dl*4.6;cy=2.4;cz=hpz+dz/dl*4.6;lx=hpx*0.6;ly=1.2;lz=hpz+(-12-hpz)*0.4;
          /* MISURATO al primo giro: 3 fotogrammi su ~100 fuori fra 10,96 e 11,56 — lo scatto verso la curva dopo il gol, con la camera che
             insegue in ritardo. Dal gol (10,2) lo sguardo va sull'eroe, e piu' svelto (sotto) */
          if(el>=10.2){lx=hpx;ly=1.3;lz=hpz;}}
        else{lx=hpx;lz=hpz-1.2;ly=Math.min(ly,1.9);}}
      if(shakeIntro>0.01){cx+=Math.sin(el*70)*shakeIntro*0.5;cy+=Math.cos(el*60)*shakeIntro*0.3;shakeIntro*=0.86;}/* colpo di cannone → micro-shake */
      {const _ck=1-Math.exp(-_dtI*5.2),_lk=1-Math.exp(-_dtI*((_g178i&&cam.aspect<0.62&&el>=9.6&&el<13)?14:6.8));/* [giro 178] in verticale, dal gol all'arrivo sotto la curva, lo sguardo insegue l'eroe in ~0,07 s invece di ~0,15 *//* [7.32.7] smoothing camera DT-CORRETTO (il fattore fisso per-frame era frame-rate-dependent → rubber-banding a fps bassi) */
       /* [giro 331 · PO-620, rosso stabile di scene-178] LA CAMERA DELL'INTRO PARTE DAL SUO PUNTO. MISURATO (scene-178, 375x812 e 412x915, 3 corse su 3
          anche sulla base lavoro/201): nei primi 0,35 s 4 fotogrammi con lo 0% delle ossa dell'eroe nel quadro. Causa: la camera nasce in (0,0,0),
          cioe' a terra a centrocampo, e raggiunge l'orbita d'apertura con lo smorzamento (~0,2 s di costante): dal giro 233 l'orologio parte coi corpi
          gia' pronti, quindi quel volo da terra si vede, con l'eroe alle spalle. Al primo fotogramma camera e sguardo si mettono sul bersaglio; lo
          smorzamento lavora dal secondo. Rosso __CPM_NO_G331. */
       if(!stG._c331&&!window.__CPM_NO_G331){stG._c331=1;cam.position.set(cx,cy,cz);camLook.set(lx,ly,lz);}
       cam.position.x+=(cx-cam.position.x)*_ck;cam.position.y+=(cy-cam.position.y)*_ck;cam.position.z+=(cz-cam.position.z)*_ck;
       camLook.x+=(lx-camLook.x)*_lk;camLook.y+=(ly-camLook.y)*_lk;camLook.z+=(lz-camLook.z)*_lk;}
      cam.lookAt(camLook);
      {const _w=W(),_h=H();if(stG._vw!==_w||stG._vh!==_h){stG._vw=_w;stG._vh=_h;cam.aspect=_w/_h;cam.fov=(_g178i&&cam.aspect<0.62)?Math.min(72,2*Math.atan(Math.tan(25*Math.PI/180)*0.62/cam.aspect)*180/Math.PI):50;cam.updateProjectionMatrix();renderer.setSize(_w,_h);}}/* [7.37.0 collaudo PO «va ancora a scatti»] setSize SOLO su resize: ogni frame riallocava il buffer di disegno */
      renderer.render(scene,cam);misuraCorpi212('avvio',scene,cam);/* [giro 212] testimone dei corpi, solo con __CPM_G212W */
      raf=requestAnimationFrame(tick);
    };
    raf=requestAnimationFrame(tick);
    return()=>{try{disposed=true;clearTimeout(_fbT);clearTimeout(_cap233);if(_via233)_via233('smontata');if(raf)cancelAnimationFrame(raf);scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.map)m.map.dispose();m.dispose();});}});renderer.dispose();if(renderer.domElement&&renderer.domElement.parentNode)renderer.domElement.parentNode.removeChild(renderer.domElement);}catch(_e){}};
  },[]);// eslint-disable-line
  const cap=CAPS[beat]||CAPS[0];
  const _n11=_no115("11"),_n12=_no115("12"),_n16=_no115("16");
  const _fz16=(px,vw,mx)=>_n16?px:`clamp(${px}px, ${vw}vw, ${mx}px)`;/* [giro 115 G184-16] su PC le didascalie crescono con la larghezza */
  const _chi15=!!riascolto&&!_n15;
  const _chiudi15=()=>{try{if(_test115){window.__CPM_INTRO115.chiusa={raw:Math.round((Date.now()-stRef.current.t0)/100)/10,auto:false};}}catch(_e){}onDone&&onDone();};
  return(
    <div style={{position:"fixed",inset:0,zIndex:(typeof window!=="undefined"&&window.__CPM_NO_INTRO12)?70:10050,background:"#050810",overflow:"hidden",fontFamily:"inherit"}}>{/* [7.999.12 collaudo PO «Rivedi l'intro non funziona più»] l'intro partiva SOTTO il pannello Opzioni (zIndex 9998): ora sta sopra tutto. Rosso __CPM_NO_INTRO12 */}
      <div ref={ref} style={{position:"absolute",inset:0}}/>
      {flash&&<div style={{position:"absolute",inset:0,background:"#fff",opacity:0.4,pointerEvents:"none"}}/>}
      {!_n11&&(cap.big||cap.sub||cap.chips)&&<div data-cpm="intro-velo" style={{position:"absolute",left:0,right:0,top:0,height:cap.chips?"62%":"48%",background:"linear-gradient(180deg,rgba(5,8,16,0.86) 0%,rgba(5,8,16,0.74) 55%,rgba(5,8,16,0) 100%)",pointerEvents:"none",transition:"height .4s ease"}}/>}{/* [giro 115 G184-11] velo dietro le didascalie: la bandiera bianca dello stadio le portava a 2:1 */}
      <div style={{position:"absolute",left:0,right:0,top:"9%",textAlign:"center",pointerEvents:"none",padding:"0 20px",textWrap:_n11?undefined:"balance"}}>
        {cap.big&&(cap.big==="KORWARD ELITE"
          ?<div key={"b"+beat} style={{display:"flex",justifyContent:"center",animation:"celebTitle .7s ease-out both",filter:"drop-shadow(0 3px 16px rgba(0,0,0,0.85)) drop-shadow(0 0 22px rgba(163,38,58,0.5))"}}><Wordmark size={44}/></div>/* [7.32.1 collaudo PO «la scritta deve essere uguale a quella del logo»] */
          :<div key={"b"+beat} style={{fontSize:cap.big.length>14?_fz16(24,2.6,40):_fz16(38,3.8,60),fontWeight:900,color:"#fff",letterSpacing:cap.big.length>14?1:4,textShadow:"0 3px 18px rgba(0,0,0,0.8)",animation:"celebTitle .7s ease-out both"}}>{cap.big}</div>)}
        {cap.sub&&<div key={"s"+beat} data-cpm="intro-sub" style={{fontSize:_fz16(FS.bodyLg,1.6,28),maxWidth:_n16?undefined:"min(92vw, 900px)",margin:_n16?undefined:"0 auto",color:"#ffd9a0",fontWeight:700,marginTop:8,textShadow:"0 2px 12px rgba(0,0,0,0.85)",animation:"celebTitle .8s ease-out .15s both"}}>{cap.sub}</div>}
        {cap.chips&&<div style={{display:"flex",flexDirection:"column",gap:8,alignItems:"center",marginTop:14}}>
          {cap.chips.map((c,i)=>(<div key={i} style={{padding:"8px 18px",borderRadius:RAD.xl,background:"rgba(8,12,24,0.72)",border:"1px solid rgba(255,217,160,0.45)",color:"#fff",fontSize:_fz16(FS.body,1.05,22),fontWeight:800,animation:`celebTitle .5s ease-out ${_n10?(0.3+i*0.55):(0.3+i*1.2)}s both`}} data-cpm="intro-chip">{c}</div>))}{/* [giro 115 G184-10] una istruzione ogni 1,2 s: ognuna resta a schermo >= 3 s */}
        </div>}
      </div>
      {cap.cta&&<div style={{position:"absolute",left:0,right:0,bottom:"12%",display:"flex",justifyContent:"center",animation:"celebTitle .7s ease-out both"}}>
        <button data-cpm="intro-cta" onClick={_chiudi15} style={{padding:"15px 34px",minHeight:44,borderRadius:RAD.md,border:"none",background:"linear-gradient(135deg,#b91c1c,#7f1d1d)",color:"#fff",fontSize:FS.subhead,fontWeight:900,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 8px 30px rgba(185,28,28,0.45)"}}>{_chi15?"Chiudi ✕":"🎬 Comincia dal provino →"}</button>{/* [giro 115 G184-15] riascolto da Home/Profilo: si chiude e basta, quindi dice «Chiudi» */}
      </div>}
      {_g427()&&<Altoparlante427 lato="sinistra" pausa={v=>{const st=stRef.current;if(v){if(!st.ferma427)st.ferma427=Date.now();}else if(st.ferma427){st.t0+=Date.now()-st.ferma427;st.ferma427=0;}}}/>}{/* [giro 427 PO-690] l'altoparlante anche nel video iniziale: a sinistra, perche' a destra c'e' «Salta»; col pannello aperto il video si ferma */}
      <button data-cpm="intro-salta" onClick={_chiudi15} style={{position:"absolute",top:_n12?14:"calc(14px + env(safe-area-inset-top, 0px))",right:_n12?14:"calc(14px + env(safe-area-inset-right, 0px))",padding:_n12?"8px 15px":"10px 18px",minHeight:_n12?undefined:44,minWidth:_n12?undefined:44,borderRadius:RAD.xl,border:"1px solid rgba(255,255,255,0.3)",background:"rgba(0,0,0,0.4)",color:"#fff",fontSize:_n12?FS.small:FS.body,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>Salta ⏩</button>
    </div>
  );
}
/* [7.92.0 collaudo PO «crea sezione/Tab/menu dedicato per le impostazioni: audio/effetti/musica/vibrazione/tema
   chiaro-scuro ecc.»] MENU IMPOSTAZIONI dedicato (overlay full-screen): 🎨 GRAFICA (tema chiaro/scuro + modelli
   3D realistici) + 🎧 AUDIO completo (riusa AudioSettings: volumi per categoria, musica, effetti, pubblico,
   arbitro, muto totale, VIBRAZIONE, debug). Un unico posto per tutte le preferenze. */
/* [7.999.49 parte A] strumenti di sviluppo (revisione azioni, debug audio) solo con ?dev=1 nell'indirizzo */
function _cpmDev49(){try{return typeof window!=='undefined'&&/[?&]dev=1(&|$)/.test(window.location.search||"")&&collaudoAperto471()/* [giro 471] */;}catch(_e){return false;}}
/* [giro 134 PO-334 «Dentro l'app», decisione PO 09/11] L'INFORMATIVA SULLA PRIVACY SI LEGGE DENTRO IL GIOCO. Prima la voce di Opzioni apriva
   privacy.html fuori dall'app (nell'app Android TWA usciva nel browser). Ora apre questa finestra standard (Modal del gioco, token TH/FS/FW/SP,
   come i Crediti) col testo di PRIVACY134 — generato da privacy.html, mai scritto a mano (tools/privacy-testo.mjs, controllo in check-src.mjs).
   Il testo e' nel gioco: funziona senza rete. La mail e' ricomposta da _feedbackTo(). Esc chiude solo la finestra (cattura su window, prima
   del gestore di Opzioni) e si torna a Opzioni. Rosso __CPM_NO_G134P: torna openPrivacy() fuori dall'app. */
function Privacy134({onClose}){
  useEffect(()=>{const f=e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();onClose&&onClose();}};window.addEventListener("keydown",f,true);return()=>window.removeEventListener("keydown",f,true);},[onClose]);
  const _mail=_feedbackTo();
  const seg=(x,i)=>Array.isArray(x)?(x[0]==="m"?<a key={i} href={"mailto:"+_mail} style={{color:TH.brandText,fontWeight:FW.bold,overflowWrap:"anywhere"}}>{_mail}</a>:x[0]==="b"?<strong key={i} style={{color:TH.text}}>{x[1]}</strong>:<code key={i} style={{fontSize:FS.caption}}>{x[1]}</code>):<React.Fragment key={i}>{x}</React.Fragment>;
  const riga=v=>Array.isArray(v)?v.map(seg):v;
  const titolo=(PRIVACY134.find(b=>b[0]==="h1")||[0,"Informativa sulla privacy"])[1];
  const P={fontSize:FS.small,color:TH.text,lineHeight:1.6,margin:`0 0 ${SP.sm}px`};
  return(<Modal open onClose={onClose} title={titolo} width={620} z={9999} cpm="privacy134" pannelloCpm="privacy134-pannello"
    footer={<Btn data-cpm="privacy134-chiudi" onClick={onClose} v="primary">Chiudi</Btn>}>
    <div data-cpm="privacy134-testo">{PRIVACY134.map((b,i)=>{const[t,v]=b;
      if(t==="h1")return null;
      if(t==="data")return <div key={i} style={{fontSize:FS.caption,color:TH.muted,marginBottom:SP.md}}>{v}</div>;
      if(t==="tldr")return <div key={i} style={{...P,fontWeight:FW.bold,padding:`${SP.sm}px ${SP.md}px`,borderLeft:`4px solid ${TH.primary}`,borderRadius:RAD.md,background:TH.primaryTint||TH.track,marginBottom:SP.md}}>{riga(v)}</div>;
      if(t==="h2")return <div key={i} style={{fontSize:FS.body,fontWeight:FW.black,color:TH.brandText,margin:`${SP.lg}px 0 ${SP.xs}px`}}>{v}</div>;
      if(t==="ul")return <ul key={i} style={{...P,paddingLeft:SP.xl}}>{v.map((li,k)=><li key={k} style={{marginBottom:SP.xs}}>{riga(li)}</li>)}</ul>;
      if(t==="piede")return <div key={i} style={{fontSize:FS.caption,color:TH.muted,marginTop:SP.lg,paddingTop:SP.sm,borderTop:`1px solid ${TH.divider}`}}>{v}</div>;
      return <p key={i} style={P}>{riga(v)}</p>;})}</div>
  </Modal>);
}
function SettingsScreen({onClose,onExitToMenu,strumenti}){
  const[privacy134,setPrivacy134]=useState(false);/* [giro 134 PO-334] */
  /* [giro 471 · PO-701] GESTO NASCOSTO DEL PO: 7 tocchi su «Versione» entro 4 s aprono la conferma; lo sblocco vale sul dispositivo. */
  const[po471,setPo471]=useState(()=>strumentiPO471());const[chiedi471,setChiedi471]=useState(false);const tocchi471=useRef([]);
  const tocca471=()=>{if(!_g471()||po471)return;const t=Date.now();const L=tocchi471.current.filter(x=>t-x<4000);L.push(t);tocchi471.current=L;if(L.length>=7){tocchi471.current=[];setChiedi471(true);}};
  const imposta471=(on)=>{setStrumentiPO471(on);setPo471(on);setChiedi471(false);};
  useEffect(()=>{if(!_pctab292()||!onClose)return;const f=e=>{if(e.key==="Escape"&&!(e.target&&/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))){e.preventDefault();onClose();}};document.addEventListener("keydown",f);return()=>document.removeEventListener("keydown",f);},[onClose]);/* [giro 90 PO-292 D8] Esc chiude Opzioni. Rosso __CPM_NO_PCTAB292 */
  const Seg=({active,label,onClick})=>(
    <button onClick={onClick} className="cpm-press" style={{flex:1,padding:'10px 6px',borderRadius:RAD.md,border:`1.5px solid ${active?TH.primary:TH.cardBorder}`,background:active?(TH.primaryTint||TH.track):'transparent',color:active?TH.brandText:TH.text,cursor:'pointer',fontFamily:'inherit',fontSize:FS.small,fontWeight:active?FW.bold:FW.regular}}>{label}</button>
  );
  return(
    <div {...(_g234()?{role:"dialog","aria-modal":"true","aria-labelledby":"opzioni234"}:{})} style={{position:'fixed',inset:0,zIndex:9998,background:TH.bg,display:'flex',flexDirection:'column'}}>
      <div style={{flexShrink:0,display:'flex',alignItems:'center',justifyContent:'space-between',padding:'14px 16px',borderBottom:`1px solid ${TH.divider||TH.cardBorder}`,background:TH.card}}>
        {_g234()?<h1 id="opzioni234" style={{margin:0,fontSize:FS.bodyLg,fontWeight:FW.black,color:TH.text}}>⚙️ Opzioni</h1>:<div style={{fontSize:FS.bodyLg,fontWeight:FW.black,color:TH.text}}>⚙️ Opzioni</div>}
        <button onClick={onClose} className="cpm-press" aria-label="Chiudi" style={{width:(_tocco292()||_g114())?44:34,height:(_tocco292()||_g114())?44:34,borderRadius:'50%',border:`1px solid ${TH.cardBorder}`,background:'transparent',color:TH.text,cursor:'pointer',fontFamily:'inherit',fontSize:FS.bodyLg}}>✕</button>
      </div>
      <div style={{flex:1,minHeight:0,overflowY:'auto',WebkitOverflowScrolling:'touch',padding:'14px 16px',display:'flex',flexDirection:'column',gap:_sb(14)/* [giro 97 PO-299 D18] 14 (15,7 a schermo) fra Audio, Strumenti e Sessione: lo spazio fra riquadri del giro 91. Rosso __CPM_NO_SPAZIO296 */,...((typeof window!=='undefined'&&!window.__CPM_NO_LARGO292&&window.innerWidth>=900)?{width:'100%',maxWidth:760,margin:'0 auto',boxSizing:'border-box'}:{})}}>{/* [giro 90 PO-292 D12] Opzioni a 1850 px: colonna da 760 */}
        {/* [23/09 POC — collaudo PO] tolta la card «Grafica» rimasta vuota; tolte «Musica menu» e «Telecronaca (in arrivo)» */}
        <AudioSettings/>
        {_g234()&&<Lettura234/>}
        {strumenti&&(
          <Card style={{padding:'12px 14px'}}>
            <div style={{fontSize:FS.caption,color:TH.muted,textTransform:'uppercase',letterSpacing:1.2,fontWeight:700,marginBottom:10}}>🧰 Strumenti</div>
            <div data-cpm="strumenti23" style={{display:'flex',flexDirection:'column',gap:8}}>{strumenti}</div>
          </Card>)}
        {onExitToMenu&&(
          <Card style={{padding:'12px 14px'}}>
            <div style={{fontSize:FS.caption,color:TH.muted,textTransform:'uppercase',letterSpacing:1.2,fontWeight:700,marginBottom:8}}>🚪 Sessione</div>
            <div style={{fontSize:FS.caption,color:TH.muted,lineHeight:1.5,marginBottom:10}}>Il gioco riprende automaticamente da qui alla riapertura. Torna al menu solo se vuoi cambiare salvataggio o iniziare una nuova carriera — i progressi restano salvati.</div>
            <Btn v="ghost" fw onClick={()=>{onClose&&onClose();onExitToMenu();}} style={{padding:'12px',fontSize:FS.body}}>🏠 Torna al menu principale</Btn>
          </Card>
        )}{/* [7.149.0] uscita al menu (azzera l'auto-ripresa); presente SOLO durante la carriera, non nelle schermate pre-carriera */}
        {!(typeof window!=='undefined'&&window.__CPM_NO_G118P)&&(
          <Card style={{padding:'12px 14px'}}>{/* [giro 118 PO-322] informativa sulla privacy raggiungibile dall'app (richiesta Google Play) */}
            <div style={{fontSize:FS.caption,color:TH.muted,textTransform:'uppercase',letterSpacing:1.2,fontWeight:700,marginBottom:8}}>🔒 Privacy</div>
            {privacy134On()?<button data-cpm="privacy118" onClick={()=>setPrivacy134(true)} className="cpm-press cpm-focus" style={{display:'flex',alignItems:'center',justifyContent:'center',width:'100%',minHeight:44,padding:'10px 12px',borderRadius:RAD.md,border:`1px solid ${TH.cardBorder}`,background:'transparent',cursor:'pointer',fontFamily:'inherit',color:TH.brandText,fontWeight:FW.bold,fontSize:FS.body,boxSizing:'border-box'}}>Informativa sulla privacy</button>/* [giro 134 PO-334] si apre dentro il gioco */
            :<a data-cpm="privacy118" href={PRIVACY_URL} target="_blank" rel="noopener noreferrer" onClick={e=>{e.preventDefault();openPrivacy();}} className="cpm-press cpm-focus" style={{display:'flex',alignItems:'center',justifyContent:'center',minHeight:44,padding:'10px 12px',borderRadius:RAD.md,border:`1px solid ${TH.cardBorder}`,color:TH.brandText,fontWeight:FW.bold,fontSize:FS.body,textDecoration:'none',boxSizing:'border-box'}}>Informativa sulla privacy</a>}
          </Card>)}
        <div style={{fontSize:FS.caption,color:TH.faint,textAlign:'center',padding:'2px 0 8px'}}>Le impostazioni si salvano automaticamente.</div>
        {_g471()&&po471&&(
          <Card style={{padding:'10px 14px'}}>
            <div data-cpm="collaudo471-on" style={{display:'flex',alignItems:'center',gap:10}}>
              <span style={{fontSize:FS.bodyLg}}>🐞</span>
              <div style={{flex:1,minWidth:0,fontSize:FS.caption,color:TH.muted,lineHeight:1.4}}>Strumenti di collaudo sbloccati su questo dispositivo.</div>
              <Btn v="ghost" onClick={()=>imposta471(false)} style={{flexShrink:0}}>Nascondi</Btn>
            </div>
          </Card>)}
        {_g234()&&<div data-cpm="versione234" className="cpm-num" onClick={tocca471} style={{fontSize:FS.caption,color:TH.faint,textAlign:'center',padding:'0 0 10px',userSelect:'none',WebkitUserSelect:'none'}}>Versione {GAME_VERSION}</div>}{/* [giro 234 PO-459 · G195-15] la versione si legge anche qui, dove la cerca chi deve segnalarla */}
      </div>
      {privacy134&&<Privacy134 onClose={()=>setPrivacy134(false)}/>}
      {chiedi471&&<Modal open onClose={()=>setChiedi471(false)} width={360} z={10000}>
        <div data-cpm="collaudo471-chiedi" style={{textAlign:'center'}}>
          <div style={{fontSize:FS.display,marginBottom:SP.sm}}>🐞</div>
          <div style={{fontSize:FS.body,fontWeight:FW.black,color:TH.text,marginBottom:SP.sm}}>Attivare gli strumenti di collaudo?</div>
          <div style={{fontSize:FS.small,color:TH.muted,lineHeight:1.45,marginBottom:SP.lg}}>Servono a chi sviluppa il gioco per segnalare difetti durante le partite. Si possono nascondere di nuovo da qui.</div>
          <div style={{display:'flex',gap:8}}>
            <Btn v="ghost" fw onClick={()=>setChiedi471(false)}>Annulla</Btn>
            <Btn v="primary" fw onClick={()=>imposta471(true)}>Attiva</Btn>
          </div>
        </div>
      </Modal>}
    </div>
  );
}
/* [giro 234 PO-393 · G181-22 parte 1] OPZIONI DI LETTURA: «Testo grande» (i corpi del tema ×1,3, applicato subito: applicaTesto234 in
   src/01 e un nuovo disegno di tutta l'app con l'evento cpm-testo234) e «Riduci animazioni» (lo stesso effetto della preferenza di
   sistema, che il gioco rispetta gia' nei fogli di stile e nei punti che leggono matchMedia: classe cpm-riduci234, vedi src/00).
   Le due scelte stanno nel browser (localStorage cpm-testo-grande / cpm-riduci-anim), non nel salvataggio: nessun SAVE bump. */
const _nome234=(l)=>String(l||"").replace(/^[^A-Za-zÀ-ÿ]+/,"").trim();
function Lettura234(){
  const[tg,setTg]=useState(()=>testoGrande234());
  const[lv,setLv]=useState(()=>livelloTesto235());/* [giro 235] il gradino scelto: 0 · 15 · 30 */
  const scegli235=(v)=>{try{localStorage.setItem('cpm-testo-grande',String(v));}catch(_e){}applicaTesto234(v);setLv(v);setTg(v>0);try{window.dispatchEvent(new CustomEvent('cpm-testo234'));}catch(_e){}};
  /* [giro 235 · decisione PO 17/11] «Testo grande» a DUE GRADINI: un gruppo di tre scelte (Normale · +15% · +30%), un pulsante-scelta
     per gradino con aria-checked; stessa riga e stesso posto dell'interruttore di prima. Rosso __CPM_NO_G235 = l'interruttore unico ×1,3. */
  const gradini235=()=>(
    <div style={{marginBottom:10}}>
      <span style={{display:'flex',flexDirection:'column',minWidth:0,marginBottom:6}}><span style={{fontSize:FS.small,color:TH.text,fontWeight:600}}>🔠 Testo grande</span><span style={{fontSize:FS.caption,color:TH.faint,lineHeight:1.35}}>Ingrandisce le scritte: due gradini, +15% o +30%</span></span>
      <div role="radiogroup" aria-label="Testo grande" data-cpm="gradini235" style={{display:'flex',gap:6}}>
        {[[0,"Normale"],[15,"+15%"],[30,"+30%"]].map(([v,t])=>(
          <button key={v} role="radio" aria-checked={lv===v} onClick={()=>scegli235(v)} className="cpm-press cpm-t40"
            style={{flex:'1 1 0',minWidth:0,minHeight:40,borderRadius:RAD.md,cursor:'pointer',fontFamily:'inherit',fontSize:FS.small,fontWeight:FW.bold,
              background:lv===v?TINTE.testo:TINTE.tasto,color:lv===v?TINTE.bg:TINTE.testo,border:'1px solid '+(lv===v?TINTE.testo:TINTE.bordo)}}>{t}</button>))}
      </div>
    </div>);
  const[ra,setRa]=useState(()=>{try{return document.documentElement.classList.contains('cpm-riduci234');}catch(_e){return false;}});
  const[rs,setRs]=useState(()=>{try{return riduciScossa909();}catch(_e){return false;}});/* [giro 909 PO-574] */
  const riga=(nome,nota,on,cambia)=>(
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:10,marginBottom:10}}>
      <span style={{display:'flex',flexDirection:'column',minWidth:0}}><span style={{fontSize:FS.small,color:TH.text,fontWeight:600}}>{nome}</span><span style={{fontSize:FS.caption,color:TH.faint,lineHeight:1.35}}>{nota}</span></span>
      <button role="switch" aria-checked={!!on} aria-label={nome.replace(/^[^A-Za-zÀ-ÿ]+/,"").trim()} onClick={cambia} className={_g114()?"cpm-t40":undefined} style={{width:42,height:24,borderRadius:RAD.md,border:'none',cursor:'pointer',background:on?TH.success:TH.cardBorder,position:'relative',transition:'background .2s',flexShrink:0}}>
        <span style={{position:'absolute',top:2,left:on?20:2,width:20,height:20,borderRadius:'50%',background:'#fff',transition:'left .2s',boxShadow:'0 1px 3px rgba(0,0,0,.3)'}}/>
      </button>
    </div>);
  return(
    <Card data-cpm="lettura234" style={{padding:'12px 14px'}}>
      <div style={{fontSize:FS.caption,color:TH.muted,textTransform:'uppercase',letterSpacing:1.2,fontWeight:700,marginBottom:10}}>👓 Lettura</div>
      {_g235()?gradini235():riga("🔠 Testo grande","Ingrandisce le scritte del 30%",tg,()=>{const v=!tg;try{localStorage.setItem('cpm-testo-grande',v?'1':'0');}catch(_e){}applicaTesto234(v);setTg(v);try{window.dispatchEvent(new CustomEvent('cpm-testo234'));}catch(_e){}})}
      {riga("🐢 Riduci animazioni","Meno movimento nei menu e nelle schermate",ra,()=>{const v=!ra;try{localStorage.setItem('cpm-riduci-anim',v?'1':'0');}catch(_e){}try{document.documentElement.classList.toggle('cpm-riduci234',v);}catch(_e){}setRa(v);try{dimenticaScossa909();}catch(_e){}setRs(riduciScossa909());})}
      {!(typeof window!=='undefined'&&window.__CPM_NO_G909)&&<div data-cpm="scossa909">{riga("⚡ Riduci scossa e lampi","In partita: niente scossa dell'inquadratura e niente lampi a schermo. Gli stacchi neri restano.",rs,()=>{const v=!rs;impostaScossa909(v);setRs(v);})}</div>}
    </Card>);
}
/* [7.62.0 AUDIO] Schermata IMPOSTAZIONI AUDIO — categorie INDIPENDENTI (ON/OFF + volume), mute totale,
   preview al cambio, persistenza automatica (safeLS via AudioMgr). + pannello DEBUG audio (catalogo suonabile). */
function AudioSettings(){
  const[cfg,setCfg]=useState(()=>{try{return AudioMgr.getCfg();}catch(_e){return null;}});
  const[dbg,setDbg]=useState(false);
  if(!cfg)return null;
  const refresh=()=>{try{setCfg(AudioMgr.getCfg());}catch(_e){}};
  // [7.97.0 collaudo PO «volume generale ridondante col device»] slider MASTER rimosso: restano solo le categorie.
  /* [giro 172 PO-370] le stesse voci del pannello audio in partita (Pubblico · Effetti · Musica), con nomi che dicono cosa regolano;
     rosso __CPM_NO_G172: le quattro voci di prima, senza la musica */
  const _g172s=!(typeof window!=='undefined'&&window.__CPM_NO_G172);
  const VOL=_g172s?[{k:'crowd',label:'📣 Pubblico'},{k:'match',label:'⚽ Effetti di partita'},{k:'music',label:'🎵 Musica'},{k:'referee',label:'🟨 Arbitro'},{k:'sfx',label:'✨ Suoni dei menu'}]
    :[{k:'match',label:'🏟️ Audio partite'},{k:'sfx',label:'✨ Effetti sonori'},{k:'crowd',label:'📣 Pubblico'},{k:'referee',label:'🟨 Arbitro'}];
  const TOG=[{k:'vibr',label:'📳 Vibrazione'}];
  /* [giro 234 PO-459] i 7 interruttori e i 5 cursori dicono a un lettore di schermo cosa regolano (prima: 12 comandi senza nome);
     l'interruttore e' un «switch» con lo stato acceso/spento. Rosso __CPM_NO_G234: senza nome e senza ruolo, come prima. */
  const _a234=_g234();
  const Toggle=({on,onClick,dis,nome})=>(
    <button onClick={dis?undefined:onClick} disabled={dis} {...(_a234?{role:"switch","aria-checked":!!on,"aria-label":nome}:{})} className={_g114()?"cpm-t40":undefined} style={{width:42,height:24,borderRadius:RAD.md,border:'none',cursor:dis?'default':'pointer',background:on?TH.success:TH.cardBorder,position:'relative',transition:'background .2s',flexShrink:0}}>
      <span style={{position:'absolute',top:2,left:on?20:2,width:20,height:20,borderRadius:'50%',background:'#fff',transition:'left .2s',boxShadow:'0 1px 3px rgba(0,0,0,.3)'}}/>
    </button>
  );
  return(
    <Card style={{padding:'12px 14px',...(_g114()?{flex:'1 0 auto',display:'flex',flexDirection:'column',justifyContent:'space-evenly'}:{})/* [giro 114 G184-05] il blocco Audio cresce e distribuisce le righe */}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:10}}>
        <div style={{fontSize:FS.caption,color:TH.muted,textTransform:'uppercase',letterSpacing:1.2,fontWeight:700}}>🎧 Audio</div>
      </div>
      {/* [7.999.49 parte A] «Muto totale» era un bottone che non diceva il suo stato: ora interruttore come gli altri */}
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:10}}>
        <span style={{fontSize:FS.small,color:TH.text,fontWeight:600}}>🔇 Silenzia tutto</span>
        <Toggle nome="Silenzia tutto" on={!!cfg.mute} onClick={()=>{try{const m=AudioMgr.toggleMute();refresh();if(!m)AudioMgr.preview('sfx');}catch(_e){}}}/>
      </div>
      {VOL.map(r=>{
        const vol=r.master?Math.round(cfg.master*100):volPos921(cfg.vol[r.k]);
        const dim=(!r.master&&!cfg.on[r.k])||cfg.mute;
        return(
          <div key={r.k} style={{marginBottom:9,opacity:dim?0.5:1}}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:4}}>
              <span style={{fontSize:FS.small,color:TH.text,fontWeight:600}}>{r.label}</span>
              <div style={{display:'flex',alignItems:'center',gap:8}}>
                <span className="cpm-num" style={{fontSize:FS.caption,color:TH.faint,minWidth:30,textAlign:'right'}}>{vol}%</span>
                {!r.master&&<Toggle nome={_nome234(r.label)+" acceso"} on={cfg.on[r.k]} onClick={()=>{const was=cfg.on[r.k];try{AudioMgr.setOn(r.k,!was);refresh();if(!was)AudioMgr.preview(r.k);}catch(_e){}}}/>}
              </div>
            </div>
            {/* [7.96.1 collaudo PO «volume generale cosa guida?»] è il MASTER: scala TUTTI i suoni insieme (le voci qui sotto sono relative a questo). */}
            {r.master&&<div style={{fontSize:FS.caption,color:TH.faint,marginTop:-2,marginBottom:4,lineHeight:1.35}}>Regola tutti i suoni insieme — musica, partite, effetti, pubblico, arbitro (le voci sotto sono relative a questo).</div>}
            <input type="range" min="0" max="100" value={vol} {...(_a234?{"aria-label":"Volume "+_nome234(r.label).toLowerCase(),"aria-valuetext":vol+"%"}:{})} onChange={e=>{const v=r.master?(+e.target.value)/100:posVol921(e.target.value);try{if(r.master)AudioMgr.setMaster(v);else AudioMgr.setVol(r.k,v);refresh();}catch(_x){}}} onMouseUp={()=>{try{AudioMgr.preview(r.master?'sfx':r.k);}catch(_x){}}} onTouchEnd={()=>{try{AudioMgr.preview(r.master?'sfx':r.k);}catch(_x){}}} style={{width:'100%',accentColor:TH.primary,cursor:'pointer'}}/>
          </div>
        );
      })}
      <div style={{borderTop:`1px dashed ${TH.cardBorder}`,marginTop:6,paddingTop:8}}>
        {TOG.map(r=>(
          <div key={r.k} style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:8,opacity:r.dis?0.55:1}}>
            <span style={{fontSize:FS.small,color:TH.text,fontWeight:600}}>{r.label}{r.note&&<span style={{fontSize:FS.caption,color:TH.faint,marginLeft:6}}>({r.note})</span>}</span>
            <Toggle nome={_nome234(r.label)} on={cfg.on[r.k]} dis={r.dis} onClick={()=>{const was=cfg.on[r.k];try{AudioMgr.setOn(r.k,!was);refresh();if(r.k==='vibr'&&!was)AudioMgr.vibrate(40);}catch(_e){}}}/>
          </div>
        ))}
      </div>
      {/* [7.999.49 parte A] tolta la nota tecnica (e il doppione «si salvano da sole»); il debug audio solo con ?dev=1 */}
      {_cpmDev49()&&<button onClick={()=>setDbg(d=>!d)} style={{marginTop:8,padding:'5px 10px',borderRadius:RAD.sm,border:`1px solid ${TH.cardBorder}`,background:'transparent',color:TH.faint,cursor:'pointer',fontFamily:'inherit',fontSize:FS.caption}}>🐞 Debug audio {dbg?'▲':'▼'}</button>}
      {dbg&&_cpmDev49()&&(()=>{let D;try{D=AudioMgr.debug();}catch(_e){D=null;}if(!D)return null;return(
        <div style={{marginTop:8,padding:8,background:TH.surface2||'rgba(0,0,0,.05)',borderRadius:RAD.sm,fontSize:FS.caption}}>
          <div style={{color:TH.muted,marginBottom:6,lineHeight:1.5}}>ctx: <b>{D.ctx}</b> · scena: <b>{D.scene||'—'}</b> · folla: <b>{D.bed?'ON':'off'}</b> · sfx suonati: <b>{D.played}</b> · voci in catalogo: <b>{D.catalog.length}</b>{D.silent?' · (muto sotto test)':''}</div>
          <div style={{display:'flex',flexWrap:'wrap',gap:4,maxHeight:150,overflowY:'auto'}}>
            {D.catalog.map(n=><button key={n} onClick={()=>{try{AudioMgr.unlock();AudioMgr.play(n);setDbg(d=>d);}catch(_e){}}} style={{fontSize:FS.caption,padding:'3px 6px',borderRadius:RAD.xs,border:`1px solid ${TH.cardBorder}`,background:'transparent',color:TH.faint,cursor:'pointer',fontFamily:'inherit'}}>{n}</button>)}
          </div>
        </div>);})()}
    </Card>
  );
}
/* [giro 427 PO-690 «all'avvio la prima volta del gioco l'audio nella schermata iniziale non e' gestibile»] MISURATO (audio-avvio-427): al
   primo avvio il primo tocco sblocca l'audio (brusio di stadio in Home, Creazione, Provino e Offerte; fischio, tiro, rete, boato e
   applauso nel video iniziale) ma l'unico comando era «Opzioni» nella barra della Home: in Creazione, video, Provino e Offerte nessun
   comando. Ora in quelle schermate c'e' lo STESSO altoparlante della partita e della serata (giro 172/299: stessa icona, area di tocco
   44 px) che apre lo STESSO pannello (PannelloAudio172 → AudioMgr → 'cpm-audio'): nessuna seconda interfaccia e nessun secondo
   salvataggio. Nel provino giocato resta quello della barra di partita (questo non si monta). Rosso window.__CPM_NO_G427 = niente tasto. */
function _g427(){try{return !(typeof window!=='undefined'&&window.__CPM_NO_G427);}catch(_e){return true;}}
function _ora427(r){const f=r&&r.current&&r.current.ferma427;return f||Date.now();}
function Altoparlante427({lato,pausa}){
  const[apri,setApri]=useState(false);const[,rif]=React.useReducer(x=>x+1,0);
  let m=false;try{m=!!AudioMgr.getCfg().mute;}catch(_e){}
  const chiudi=()=>{setApri(false);rif();try{pausa&&pausa(false);}catch(_e){}};
  const sx=lato==="sinistra";
  return(<>
    <button data-cpm="audio-avvio427" aria-label={m?"Audio (muto)":"Audio"} title="Audio" onClick={()=>{try{AudioMgr.unlock();}catch(_e){}try{pausa&&pausa(true);}catch(_e){}setApri(true);}}
      style={{position:"fixed",top:"calc(env(safe-area-inset-top, 0px) + 6px)",...(sx?{left:"calc(env(safe-area-inset-left, 0px) + 8px)"}:{right:"calc(env(safe-area-inset-right, 0px) + 8px)"}),zIndex:120,minWidth:44,minHeight:44,background:"none",border:"none",cursor:"pointer",fontSize:FS.body,color:"rgba(255,255,255,0.7)",lineHeight:1,fontFamily:"inherit"}}>{m?"🔇":"🔊"}</button>
    {apri&&<PannelloAudio172 onClose={chiudi} nota="Le scelte valgono anche nelle Impostazioni" chiudi="Chiudi" etichetta="Audio"/>}
  </>);
}
/* [7.134.0 collaudo PO «il pulsante opzioni/impostazioni nella home deve essere UGUALE e nella STESSA POSIZIONE»]
   nelle schermate pre-carriera (home/provini) non c'è la nav bar col tasto Opzioni → il bottone fisso ora RISPECCHIA
   la cella «⚙️ Opzioni» della nav bar della carriera (stessa icona + label + colori TH), ancorato in basso a DESTRA
   (dove «Opzioni» vive nella nav): stessa identità visiva, stessa posizione. Apre il SettingsScreen completo. */
function SettingsQuickBtn({onOpen}){
  return(
    <button onClick={()=>{try{AudioMgr.unlock();}catch(_e){}if(onOpen)onOpen();}}
      title="Impostazioni"
      style={{position:"fixed",bottom:"calc(env(safe-area-inset-bottom,0px) + 44px)",right:12,zIndex:99999,padding:"8px 14px 6px",minWidth:60,borderRadius:RAD.md,border:`1px solid ${TH.cardBorder}`,background:TH.card,color:TH.faint,cursor:"pointer",fontFamily:"inherit",display:"flex",flexDirection:"column",alignItems:"center",gap:1,boxShadow:"0 4px 14px rgba(0,0,0,0.12)"}}>
      <div style={{fontSize:FS.subhead}}>⚙️</div>
      <div style={{fontSize:FS.caption,marginTop:1,letterSpacing:.3,fontWeight:FW.bold}}>Opzioni</div>
    </button>
  );
}
/* [7.134.0 collaudo PO «questa navbar la riproporrei anche in home page (avvia carriera), ovviamente con pulsanti
   diversi (rivedi intro, ecc)»] barra di navigazione della HOME — STESSE classi/stile della nav bar della carriera
   (.cpm-nav-bar/.cpm-nav-tabs, bottom su mobile, sidebar su desktop) con azioni proprie della home: Home (attiva) ·
   Intro (rivedi) · Importa (salvataggio .json) · Opzioni (impostazioni). Sostituisce il FAB e i bottoni sparsi. */
/* [giro 235] la misura delle voci della barra di carriera (_NAV954, src/18), per la barra della Home */
const _NAV235=(att)=>({fontFamily:"'Barlow Condensed','Barlow',sans-serif",fontSize:FS.caption,fontWeight:att?FW.bold:600,letterSpacing:"0.01em",textTransform:"uppercase",lineHeight:1.2,whiteSpace:"nowrap"});
function HomeNavBar({onImport,onSettings}){
  const fileRef=React.useRef(null);
  const cellStyle=(border)=>({flex:"1 1 0",minWidth:52,padding:"10px 6px 6px",border:"none",borderLeft:border?`1px solid ${TH.cardBorder}`:"none",background:"transparent",cursor:"pointer",fontFamily:"inherit",color:TH.faint,borderTop:"2px solid transparent",transition:"all .15s"});
  return(
    <div className={"cpm-nav-bar"+" cpm-v2nav"} style={{zIndex:100}}>
      <div className="cpm-nav-tabs" style={{background:TH.navBg,borderTop:"1px solid "+TH.cardBorder}}>
        {_g235()?(<>{/* [giro 235 · PO-458 / G195-12] LO STESSO MENU FUORI E DENTRO LA CARRIERA: voci di solo testo nel carattere e nella misura
            della barra di carriera (_NAV954 in src/18: Barlow Condensed, maiuscolo, voce attiva col filo), stessa altezza, la voce attiva
            dichiarata (aria-current). Le azioni restano quelle della Home. Rosso __CPM_NO_G235: icona sopra e parola sotto, come prima. */}
          {[["Home","Home",null,true],["Rivedi l'intro","Rivedi intro",()=>{try{AudioMgr.unlock();}catch(_e){}try{window.dispatchEvent(new CustomEvent('cpm-replay-intro'));}catch(_e){}},false],
            ["Importa salvataggio (.json)","Importa",()=>{try{fileRef.current&&fileRef.current.click();}catch(_e){}},false],
            ["Impostazioni","Opzioni",()=>{try{AudioMgr.unlock();}catch(_e){}if(onSettings)onSettings();},false]].map(([ti,l,fn,act])=>(
            <button key={l} title={ti} aria-label={l} aria-current={act?"page":undefined} data-suono={l==="Opzioni"?"apri":undefined} className={act?"cpm-tab-act":""} onClick={fn||undefined}
              style={{flex:"1 1 auto",minWidth:0,padding:"15px 1px 14px",border:"none",background:"transparent",cursor:act?"default":"pointer",fontFamily:"inherit",color:act?TH.brandText:TH.faint,borderTop:`2px solid ${act?TH.primary:"transparent"}`,transition:"all .15s"}}>
              <div style={_NAV235(act)}>{l}</div></button>))}</>):(<>
        <button title="Home" className="cpm-tab-act" style={{...cellStyle(false),color:TH.brandText,borderTop:`2px solid ${TH.primary}`,cursor:"default"}}><div style={{fontSize:FS.subhead}}>🏠</div><div style={{fontSize:FS.caption,marginTop:1,letterSpacing:.3}}>Home</div></button>
        <button title="Rivedi l'intro" onClick={()=>{try{AudioMgr.unlock();}catch(_e){}try{window.dispatchEvent(new CustomEvent('cpm-replay-intro'));}catch(_e){}}} style={cellStyle(false)}><div style={{fontSize:FS.subhead}}>🎬</div><div style={{fontSize:FS.caption,marginTop:1,letterSpacing:.3}}>Rivedi intro</div></button>
        <button title="Importa salvataggio (.json)" onClick={()=>{try{fileRef.current&&fileRef.current.click();}catch(_e){}}} style={cellStyle(false)}><div style={{fontSize:FS.subhead}}>📂</div><div style={{fontSize:FS.caption,marginTop:1,letterSpacing:.3}}>Importa</div></button>
        <button title="Impostazioni" data-suono="apri" onClick={()=>{try{AudioMgr.unlock();}catch(_e){}if(onSettings)onSettings();}} style={cellStyle(true)}><div style={{fontSize:FS.subhead}}>⚙️</div><div style={{fontSize:FS.caption,marginTop:1,letterSpacing:.3}}>Opzioni</div></button></>)}
      </div>
      <input ref={fileRef} type="file" accept=".json" style={{display:"none"}} onChange={e=>{if(e.target.files[0]&&onImport)onImport(e.target.files[0]);e.target.value="";}}/>
    </div>
  );
}
/* [giro 923 PO-636 — «Sì, metti in coda l'avviso di aggiornamento»] AVVISO DI AGGIORNAMENTO.
   Il sito pubblica `version.json` ({"versione":"7.999.xxx"}, scritto da build-dist --web, copiato dal deploy). La pagina aperta lo rilegge
   senza cache (cache:'no-store' + marca di tempo) un po' dopo l'avvio, ogni 10 minuti e quando torna in primo piano; se la versione online e'
   PIU' NUOVA della sua mostra «È disponibile la x — Aggiorna». Il tocco ricarica la pagina: il salvataggio sta in localStorage ad ogni modifica
   e non si tocca. MAI durante una partita (LiveMatch alza `__CPM_IN_PARTITA923` finche' e' montata): l'avviso aspetta e compare a partita chiusa.
   Fuori dal banco (`?cpmtest=1`) per non sporcare le sonde che contano le richieste; il guardiano avviso-923 lo accende con `__CPM_AVVISO923`.
   Nessuna versione online leggibile (offline, 404, store) = nessun avviso, mai un errore. Rosso `__CPM_NO_G923`. */
function _cmpVer923(a,b){const x=String(a).split(".").map(n=>parseInt(n,10)||0),y=String(b).split(".").map(n=>parseInt(n,10)||0);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d<0?-1:1;}return 0;}
function AvvisoAggiornamento923(){
  const[nuova,setNuova]=useState(null);
  const[inPartita,setInPartita]=useState(false);
  const[chiuso,setChiuso]=useState(false);
  useEffect(()=>{
    if(typeof window==="undefined"||window.__CPM_NO_G923||window.__CPM_STORE_BUILD)return;
    if(_CPM_TEST&&!window.__CPM_AVVISO923)return;
    let vivo=true,t0=null,tI=null;
    const controlla=()=>{
      try{
        fetch("./version.json?t="+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.json():null).then(j=>{
          const v=j&&typeof j.versione==="string"?j.versione:null;
          if(vivo&&v&&/^[0-9]+(\.[0-9]+)*$/.test(v)&&_cmpVer923(v,GAME_VERSION)>0)setNuova(v);
        }).catch(()=>{});
      }catch(_e){}
    };
    const ritorno=()=>{if(document.visibilityState==="visible")controlla();};
    t0=setTimeout(controlla,window.__CPM_AVVISO923_ATTESA||8000);
    tI=setInterval(controlla,window.__CPM_AVVISO923_GIRO||600000);
    document.addEventListener("visibilitychange",ritorno);
    return()=>{vivo=false;clearTimeout(t0);clearInterval(tI);document.removeEventListener("visibilitychange",ritorno);};
  },[]);
  useEffect(()=>{const t=setInterval(()=>setInPartita(!!window.__CPM_IN_PARTITA923),1000);return()=>clearInterval(t);},[]);
  if(!nuova||chiuso||inPartita)return null;
  const aggiorna=()=>{
    const vai=()=>{try{window.location.reload();}catch(_e){}};
    try{
      if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration){navigator.serviceWorker.getRegistration().then(r=>r?r.update().catch(()=>{}):null).then(vai,vai);setTimeout(vai,1500);}
      else vai();
    }catch(_e){vai();}
  };
  return(
    <div data-cpm="avviso923" role="status" style={{position:"fixed",left:SP.md,right:SP.md,top:"calc(env(safe-area-inset-top, 0px) + "+SP.sm+"px)",zIndex:9990,display:"flex",alignItems:"center",gap:SP.sm,padding:SP.sm+"px "+SP.md+"px",background:TINTE.sup,border:"1px solid "+TINTE.oro,borderRadius:RAD.md,color:TINTE.testo,fontSize:FS.body,fontFamily:"inherit",boxShadow:"0 4px 16px rgba(0,0,0,0.45)",maxWidth:480,margin:"0 auto"}}>
      <span style={{flex:1,minWidth:0,lineHeight:1.3}}>È disponibile la <b style={{fontWeight:FW.bold}}>{nuova}</b></span>
      <button data-cpm="avviso923-aggiorna" onClick={aggiorna} style={{minHeight:44,minWidth:44,padding:"0 "+SP.lg+"px",background:TINTE.oro,color:TINTE.bg,border:"none",borderRadius:RAD.sm,fontWeight:FW.bold,fontSize:FS.body,fontFamily:"inherit",cursor:"pointer"}}>Aggiorna</button>
      <button data-cpm="avviso923-chiudi" aria-label="Non ora" onClick={()=>setChiuso(true)} style={{minHeight:44,minWidth:44,background:"transparent",color:TINTE.sec,border:"none",fontSize:FS.bodyLg,fontFamily:"inherit",cursor:"pointer"}}>✕</button>
    </div>
  );
}

function App(){
  const[phase,setPhase]=useState("loading");
  if(phase!=="career")_TP235.c=null;/* [giro 235] fuori dalla carriera il tasto principale e' crema (src/11, tasto235) */
  // [7.32.0 collaudo PO «il video deve essere anche RIVEDIBILE»] replay on-demand da qualunque schermata:
  //   i bottoni «Rivedi l'intro» (Home + Profilo) emettono l'evento 'cpm-replay-intro' → overlay sopra la fase corrente.
  const[showIntro,setShowIntro]=useState(false);
  useEffect(()=>{const h=()=>setShowIntro(true);window.addEventListener('cpm-replay-intro',h);return()=>window.removeEventListener('cpm-replay-intro',h);},[]);
  // [7.104.0 collaudo PO «elimina il pulsante muto e metti il tasto impostazioni come nelle altre schermate»]
  //   SettingsScreen raggiungibile anche dalle schermate PRE-carriera (home/provini), dove non c'è la nav bar.
  const[showSettings,setShowSettings]=useState(false);
  const[,setTesto234]=useState(0);/* [giro 234 PO-393] «Testo grande» acceso/spento: un nuovo disegno di tutta l'app legge i corpi nuovi */
  useEffect(()=>{const f=()=>setTesto234(n=>n+1);window.addEventListener('cpm-testo234',f);return()=>window.removeEventListener('cpm-testo234',f);},[]);
  /* [7.999.172 PO-269, giro 51] il chip «v x.y.z» fisso in basso a destra (z 9999) copriva la barra di Home/carriera e i Crediti
     (sonda chip-269: 1.215 px² dentro il pannello a 360 px). Decisione PO 17/10: la versione va NELLA TESTATA (VersioneTestata269,
     src/17). Qui il chip fisso resta solo per i rossi: __CPM_NO_CHIP269 (il chip di prima) e __CPM_NO_BADGE255 (PROD/TEST · KE). */
  const _chipFisso269=typeof window!=='undefined'&&!!(window.__CPM_NO_CHIP269||window.__CPM_NO_BADGE255);
  /* [PO-302 tappa 4] un tema solo (src/01): niente stato del tema, niente Object.assign a ogni render, nessuna preferenza «cpm-dark» letta */
  /* [7.179.0 collaudo PO «il font doveva essere ingrandito in TUTTE le schermate!»] ZOOM tipografico +12% BASE su
     ogni schermata (home, creazione, provini, prepartita, carriera): retry rAF perché al primo commit .cpm-scroll
     può non essere ancora nel DOM. LiveMatch lo azzera SOLO nelle fasi col canvas 3D vivo (pixel-perfect). */
  useEffect(()=>{let _zr=0,_zt=0;const _za=()=>{const el=document.querySelector('.cpm-scroll');if(el){if(!el.style.zoom)el.style.zoom="1.12";}else if(_zt++<90){_zr=requestAnimationFrame(_za);}};_za();return()=>{if(_zr)cancelAnimationFrame(_zr);};},[phase]);
  // [7.62.0 AUDIO] gesture-unlock dell'AudioContext (autoplay policy) + click UI DELEGATO (un solo listener copre TUTTI i bottoni, non invasivo)
  useEffect(()=>{const clickH=(ev)=>{try{AudioMgr.unlock();AudioMgr.tocco(ev.target);/* [giro 172 PO-370] solo conferme importanti e finestre principali (data-suono); rosso __CPM_NO_G172: click su ogni tocco */}catch(_a){}};document.addEventListener('pointerdown',clickH,true);return()=>document.removeEventListener('pointerdown',clickH,true);},[]);
  // [7.62.0 AUDIO] musica di alto livello per schermata (un solo useEffect sul phase globale → crossfade menu↔partita)
  useEffect(()=>{try{AudioMgr.scene(phase);}catch(_a){}},[phase]);
  useEffect(()=>{try{AudioMgr.intro(showIntro||phase==="cinematic");}catch(_a){}},[showIntro,phase]);/* [giro 430] il video intro (primo avvio o riascolto) suona il brano A sotto i suoi effetti */
  const[player,setPlayer]=useState(null);
  const[trials,setTrials]=useState([]);
  const trialResumeRef=React.useRef(null);/* [7.330.0] dati di ripresa provini letti al boot da cpm-trial-prog */
  const[slots,setSlots]=useState([null,null,null]);
  const[currentSlot,setCurrentSlot]=useState(0);
  const[appMsg,setAppMsg]=useState(null);
  const[lang,setLang]=useState(()=>safeLS.get("cpm-lang")||"IT");
  const[legacyBonus,setLegacyBonus]=useState(null);
  const toggleLang=()=>{const nl=lang==="IT"?"EN":"IT";setLang(nl);safeLS.set("cpm-lang",nl);const msg=nl==="EN"?"Language: English 🇬🇧":"Lingua: Italiano 🇮🇹";setAppMsg({msg,color:"#1e40af"});setTimeout(()=>setAppMsg(null),2200);};

  const[nuovo399,setNuovo399]=useState(null);/* [giro 399 PO-573] {slot|null, v}: salvataggio di una versione piu' nuova, rifiutato */
  const appNotify=(msg,color=TH.danger)=>{setAppMsg({msg,color});setTimeout(()=>setAppMsg(null),3500);};

  const[riserve,setRiserve]=useState([]);const[riservaNo,setRiservaNo]=useState([]);/* [PO-167] slot ripristinabili dalla copia di riserva · slot rimandati in questa sessione */
  const refreshSlots=()=>storage.listSlots().then(s=>{setSlots(s);storage.listRiserve().then(r=>setRiserve(r||[])).catch(()=>{});}).catch(()=>setSlots([]));/* [6.44.0 RC-crit] un listSlots che rigetta (storage disabilitato) non deve bloccare il boot */
  useEffect(()=>{
    // [7.149.0 collaudo PO «se metto in background l'app il gioco NON deve riavviarsi, deve riprendere dallo stesso punto»]
    //   AUTO-RIPRESA: se una carriera era attiva (puntatore cpm-active) e lo slot ha un save valido, si rientra DRITTO
    //   in carriera invece di ripartire dalla home → dopo un reload della WebView (background su mobile) si riprende
    //   dov'eri (stesso slot + stesso tab, vedi CareerApp). L'uscita al menu è nel ⚙️ Opzioni della carriera (azzera il
    //   puntatore). Disattivata sotto ?cpmtest=1 (harness/gate guidano la propria navigazione).
    const _test=(typeof window!=="undefined"&&/[?&]cpmtest=1\b/.test(window.location.search||""));
    /* [7.300.1 collaudo PO «non mi porta all'azione, si apre direttamente la carriera»] Il link diretto va letto
       PRIMA di ogni altra cosa: l'avevo messo dopo l'auto-ripresa, che con una carriera attiva fa `return` e non
       ci arrivava mai — cioe' funzionava solo su un dispositivo senza partita in corso, che e' l'unico caso in
       cui non serve. (E il mio test girava senza salvataggio: per questo non l'ha visto.) */
    const _rvJump=(function(){try{const m=/[?&]review=([0-9]+)\.([0-9]+)\.([01])/.exec((typeof window!=="undefined"&&window.location&&window.location.search)||"");
      return (m&&!window.__CPM_STORE_BUILD&&collaudoAperto471()/* [giro 471] */)?{gi:+m[1],ai:+m[2],ok:m[3]==="1"}:null;}catch(_e){return null;}})();
    if(_rvJump){try{window.__CPM_REVIEW_JUMP=_rvJump;}catch(_e){}setPhase("review");refreshSlots().catch(()=>{});return;}
    /* [Voce nuova: ripresa veloce] AUTO-RIPRESA SENZA ELENCARE GLI SLOT: prima si carica SOLO lo slot attivo e si entra in carriera,
       la lista dei tre slot (tre letture + tre analisi + scansione delle riserve) si rifa' dopo, fuori dal percorso critico.
       Sotto banco (`?cpmtest=1`) l'ordine di prima. Rosso __CPM_NO_RIPRESA_VELOCE. */
    const _rsv=()=>refreshSlots().catch(()=>{});
    const _veloce=!_test&&!(typeof window!=="undefined"&&window.__CPM_NO_RIPRESA_VELOCE);
    (_veloce?Promise.resolve():_rsv()).then(async()=>{
      if(!_test){
        let slot=null;try{const a=safeLS.get("cpm-active");if(a!=null&&a!=="")slot=parseInt(a,10);}catch(_e){}
        if(slot!=null&&slot>=0&&slot<=2){
          try{const d=await storage.load(slot);if(d&&d.player&&troppoNuovo399(d)){setNuovo399({slot,v:versioneSalvataggio399(d)});}else if(d&&d.player){setPlayer(d.player);setCurrentSlot(slot);setPhase("career");if(_veloce)setTimeout(_rsv,2500);/* dopo il primo disegno della carriera, mai dentro */return;}}catch(_e){}
        }
        if(_veloce)await _rsv();
      }
      if(!_test){/* [7.330.0 collaudo PO «se non termino i provini non viene salvata la carriera»] AUTO-RIPRESA dei
         PROVINI (pattern 7.149 della carriera): la fase pre-carriera ora PERSISTE (cpm-trial-prog, scritta alla
         creazione e a ogni provino concluso) → chiudere/uccidere l'app a metà provini non butta più nome, avatar
         e risultati. La ripresa in carriera (cpm-active) ha la precedenza; l'envelope si azzera quando la carriera
         viene davvero salvata (onChoose) o quando si crea un nuovo giocatore. */
        try{const _tp=safeLS.get("cpm-trial-prog");if(_tp){const env=JSON.parse(_tp);
          /* [7.332.0 BUG GRAVE collaudo PO «mi ha sovrascritto una carriera»] la ripresa RESTAURA lo slot scelto
             alla creazione: senza, currentSlot restava 0 e la firma del contratto salvava la nuova carriera SOPRA
             quella dello slot 0. Envelope stantio senza slot (7.330/7.331 sul device) → primo slot VUOTO, e se
             sono tutti occupati NON si riprende (meglio ripartire dalla Home che distruggere un salvataggio). */
          let _rSlot=null;
          if(env&&(env.ph==="trial"||env.ph==="offers")){
            if(Number.isInteger(env.slot)&&env.slot>=0&&env.slot<=2)_rSlot=env.slot;
            else{try{const _sl2=await storage.listSlots();const _emp=(_sl2||[]).findIndex(x=>!x);_rSlot=_emp>=0?_emp:null;}catch(_e3){_rSlot=null;}}
          }
          if(env&&env.p&&(env.ph==="offers"||(env.ph==="trial"&&Array.isArray(env.res)&&env.res.length>=3&&!(typeof window!=="undefined"&&window.__CPM_RIEPILOGO915/* [giro 915] solo collaudo: riapre sul riepilogo del terzo provino */)))&&Array.isArray(env.res)&&env.res.length>=3){
            if(_rSlot==null){try{safeLS.set("cpm-trial-prog","");}catch(_e4){}}
            else{setCurrentSlot(_rSlot);setPlayer(env.p);setTrials(env.res.slice(0,3));setPhase("offers");return;}}
          else if(env&&env.p&&env.ph==="trial"){
            if(_rSlot==null){try{safeLS.set("cpm-trial-prog","");}catch(_e4){}}
            else{setCurrentSlot(_rSlot);trialResumeRef.current={res:Array.isArray(env.res)?env.res.slice(0,3):[],opps:env.opps||null};setPlayer(env.p);setPhase("trial");return;}}
        }}catch(_e){}
      }
      setPhase("home");
    });
  },[]);// eslint-disable-line — [6.44.0] la catch garantisce che si raggiunga SEMPRE una fase valida (niente spinner infinito con site-data bloccati)

  const loadSave=async(slot=0)=>{
    const d=await storage.load(slot);
    if(d?.player&&troppoNuovo399(d)){setNuovo399({slot,v:versioneSalvataggio399(d)});return;}/* [giro 399 PO-573] rifiutato: niente carriera, niente migrazione, niente scrittura */
    if(d?.player){
      if((d.saveVersion||0)>SAVE_VERSION)appNotify(`⚠️ Salvataggio creato con una versione più NUOVA del gioco (v${d.saveVersion} > v${SAVE_VERSION}): alcuni dati potrebbero non essere letti correttamente. Aggiorna l'app.`,TH.warning);/* [6.74.0 QA-19] prima un save "futuro" veniva caricato in silenzio */
      setPlayer(d.player);setCurrentSlot(slot);setPhase("career");
      try{safeLS.set("cpm-active",String(slot));}catch(_e){}/* [7.149.0] puntatore per l'auto-ripresa dopo background */
    }
    else appNotify("Salvataggio non valido o corrotto.");
  };
  const startNew=(slot=0)=>{setCurrentSlot(slot);trialResumeRef.current=null;try{safeLS.set("cpm-trial-prog","");}catch(_e){}setPhase("create");};/* [7.330.0] nuova partenza esplicita = i provini in sospeso si abbandonano */
  /* [giro 120 PO-322 TWA] tasto Indietro di Android nell'app: la carriera decide da sé (__CPM_BACK_CAREER), dalla creazione si torna
     alla Home, dalla Home si esce, provini/offerte/partita restano dove sono. Solo modalita' app (src/00-head.html). Rosso __CPM_NO_G120. */
  useEffect(()=>{if(typeof window==="undefined"||!window.__CPM_APP_TWA)return;
    window.__CPM_BACK_APP=()=>{
      if(phase==="career"){const h=window.__CPM_BACK_CAREER;return typeof h==="function"?(h()||"exit"):"exit";}
      if(phase==="create"){setPhase("home");return "handled";}
      if(phase==="home"||phase==="loading")return "exit";
      return "stay";};});// eslint-disable-line
  useEffect(()=>{try{if(typeof window!=="undefined"&&!window.__CPM_STORE_BUILD)window.__CPM_CUR_SLOT=currentSlot;}catch(_e){}},[currentSlot]);/* [7.332.0] diagnostica: lo slot corrente osservabile dal guardiano trial-persist (mai in store build) */
  const deleteSlot=async(slot)=>{await storage.del(slot);await refreshSlots();};
  const ripristinaSlot=async(slot)=>{const ok=await storage.ripristina(slot);await refreshSlots();
    if(ok)appNotify(`✅ Carriera ripristinata dalla copia di riserva (salvataggio ${slot+1}).`,TH.success);else appNotify("Non è stato possibile ripristinare la copia di riserva.");};/* [PO-167] */
  const _ris167=riserve.find(r=>!riservaNo.includes(r.slot));
  const importSave=(file)=>{
    const r=new FileReader();
    r.onload=async e=>{
      try{
        const d=JSON.parse(e.target.result);
        // [6.74.0 QA-6] il backup d'emergenza (korward-backup.json, formato {_korwardBackup,slots:{chiave:stringa}})
        // non era reimportabile: l'unico strumento di recupero promesso dal crash-screen falliva con «file non valido».
        if((d?._korwardBackup||d?._elevoraBackup)&&d?.slots){
          const KEYS=["cpm-v3","cpm-v3-s2","cpm-v3-s3"];let rest=0;
          for(let i=0;i<KEYS.length;i++){
            const raw=d.slots[KEYS[i]];if(!raw)continue;
            let sd;try{sd=JSON.parse(raw);}catch{continue;}
            if(!sd?.player?.name)continue;
            if(troppoNuovo399(sd)){setNuovo399({slot:null,v:versioneSalvataggio399(sd)});continue;}/* [giro 399 PO-573] uno slot di una versione piu' nuova non si ripristina qui */
            if(slots[i]&&!window.confirm(`Lo Slot ${i+1} (${slots[i].name}) verrà sovrascritto dal backup. Continuare?`))continue;
            await storage.save({phase:"career",player:sd.player},i);rest++;
          }
          await refreshSlots();
          if(rest>0)appNotify(`✅ Backup ripristinato: ${rest} slot`,TH.success);else appNotify("Backup vuoto o nessuno slot ripristinato.");
          return;
        }
        if(!d?.player?.name)throw new Error();
        if(troppoNuovo399(d)){setNuovo399({slot:null,v:versioneSalvataggio399(d)});return;}/* [giro 399 PO-573] file di una versione piu' nuova: non si importa */
        const emptySlot=slots.findIndex(s=>!s);
        const slot=emptySlot>=0?emptySlot:0;
        if(emptySlot<0&&slots[0]&&!window.confirm(`Tutti gli slot sono pieni: lo Slot 1 (${slots[0].name}) verrà sovrascritto. Continuare?`)){appNotify("Import annullato.");return;}/* [6.74.0 QA-6b] prima sovrascriveva lo Slot 1 in silenzio */
        await storage.save({phase:"career",player:d.player},slot);
        await refreshSlots();
        appNotify(`✅ Importato in Slot ${slot+1}`,TH.success);
      }catch{appNotify("File di salvataggio non valido o corrotto.");}
    };
    r.readAsText(file);
  };
  const onCreate=p=>{setPlayer(p);
    trialResumeRef.current=null;try{safeLS.set("cpm-trial-prog",JSON.stringify({ph:"trial",p:p,tn:0,res:[],slot:currentSlot}));}catch(_e){}/* [7.330.0] i provini si salvano da subito · [7.332.0 BUG GRAVE «mi ha sovrascritto una carriera»] con lo SLOT scelto: senza, la ripresa ripartiva da slot 0 e la firma SCRIVEVA SOPRA la carriera che ci abitava */
    /* [7.32.0] intro cinematica UNA volta per device, mai sotto test (harness/validator attraversano create→trial) */
    const _seen=(()=>{try{return safeLS.get("cpm-intro-seen")==="1";}catch(_e){return true;}})();
    const _test=(typeof window!=="undefined"&&/[?&]cpmtest=1\b/.test(window.location.search||""));
    setPhase(!_seen&&!_test?"cinematic":"trial");};
  const onTrials=r=>{const r3=(Array.isArray(r)?r:[]).slice(0,3);setTrials(r3);try{safeLS.set("cpm-trial-prog",JSON.stringify({ph:"offers",p:player,res:r3,slot:currentSlot}));}catch(_e){}setPhase("offers");};/* [7.330.0] anche la schermata offerte sopravvive alla chiusura dell'app · [7.331.0] cap 3 · [7.332.0] +slot */
  const onChoose=(club,prom915)=>{
    // generate initial calendar + standings when first choosing a club
    const lc=club?.lg==="Primavera 2"?U18_CLUBS_P2:U18_CLUBS;
    const seed=1*777+hashStr(club?.id||club?.n||"u18");
    const calendar=generateSeasonCalendar(club,lc,seed);
    const standings=initStandings(lc);
    const _pr915=(typeof _g915==="function"&&_g915()&&typeof promesseOfferta915==="function")?(prom915||promesseOfferta915(club,player)):null;/* [giro 915 · PO-467 c] la promessa dell'offerta entra nella carriera: lo stesso mister e la stessa crescita mostrati */
    const p={...player,club,calendar,standings,log:[`🏟️ Hai scelto ${club.name||club.n}!`],...(_pr915&&_pr915.mister?{coach:{name:_pr915.mister.name,style:_pr915.mister.style,trustMod:_pr915.mister.trustMod}}:{}),...(_pr915?{growthBoost:{pct:_pr915.crescita,until:(player&&player.season)||1}}:{})};
    setPlayer(p);setPhase("career");
    try{safeLS.set("cpm-active",String(currentSlot));}catch(_e){}/* [7.149.0] puntatore auto-ripresa */
    try{safeLS.set("cpm-trial-prog","");}catch(_e){}/* [7.330.0] carriera salvata → l'envelope provini ha finito il suo lavoro */
    storage.save({phase:"career",player:p},currentSlot);
    refreshSlots();
  };
  const wrap=ch=>(
    <div className="cpm-root" style={{background:TH.bgGrad,color:TH.text,colorScheme:"dark",/* [G1.6 grafica] i controlli nativi (select/option, scrollbar) seguono il tema: senza color-scheme le <option> restano nere sul fondo scuro (541 nodi a 1,29:1 nella Creazione, tema scuro) */fontFamily:"'Barlow','Segoe UI',sans-serif"}}>
      {showIntro&&<IntroCinematic riascolto nome={player&&player.name} avatarId={player&&player.avatarId} onDone={()=>setShowIntro(false)}/>}{/* [7.32.0] replay on-demand sopra ogni fase */}
      {/* [7.331.0 direttiva PO «questo pulsante opzioni deve essere visibile solo nella home e a carriera avviata»]
          il bottone fisso ⚙️ (7.104/7.134) è RIMOSSO da creazione/provini/offerte: Opzioni vive solo nella nav
          della Home e nella nav della carriera. SettingsQuickBtn resta definito ma non montato. */}
      {showSettings&&<SettingsScreen onClose={()=>setShowSettings(false)}/>}
      <AvvisoAggiornamento923/>{/* [giro 923 PO-636] «È disponibile la x — Aggiorna»: mai in partita */}
      {_g427()&&(phase==="home"||phase==="create"||phase==="offers")&&<Altoparlante427 lato={phase==="home"&&typeof window!=="undefined"&&window.innerWidth<640?"sinistra":undefined}/>}{/* in Home al telefono a destra c'e' il numero di versione; al PC a sinistra c'e' la colonna della barra */}{/* [giro 427 PO-690] l'altoparlante nelle schermate del primo avvio (nel provino lo monta TrialFlow, fuori dalla partita) */}
      {_chipFisso269&&<div style={{position:"fixed",bottom:6,right:8,zIndex:9999,display:"flex",alignItems:"center",gap:6,pointerEvents:"none",fontFamily:"monospace",fontSize:FS.caption,letterSpacing:"0.05em",animation:"cpmBadgeFade 9s ease forwards"}}>{/* [5.95.0 QW] auto-fade: visibile al boot per verificare la versione, poi sparisce (su mobile copriva tab-bar/azioni) */}
        {(typeof window!=='undefined'&&window.__CPM_NO_BADGE255)?<React.Fragment>{/* [giro 26 PO-255] rosso: il badge tecnico di prima */}
        <span title="Ambiente di esecuzione" style={{color:"#fff",fontWeight:800,padding:"2px 7px",borderRadius:RAD.xs,background:APP_ENV==="PRODUCTION"?"rgba(22,163,74,0.85)":"rgba(217,119,6,0.95)",boxShadow:APP_ENV==="PRODUCTION"?"none":"0 0 0 1px rgba(255,255,255,0.35)"}}>{APP_ENV==="PRODUCTION"?"PROD":"TEST"}</span>
        <span style={{color:"#fff",background:"rgba(0,0,0,0.55)",padding:"2px 7px",borderRadius:RAD.xs}}>KE {GAME_VERSION}</span></React.Fragment>
        :<span data-cpm="badge255" style={{color:"rgba(255,255,255,0.85)",background:"rgba(0,0,0,0.35)",padding:"1px 6px",borderRadius:RAD.xs}}>v {GAME_VERSION}</span>}{/* [giro 26 PO-255, collaudo 169 D1 — decisione PO 15/10 «Solo versione, senza PROD»] al giocatore resta solo la versione, piccola e discreta, che svanisce come prima: niente PROD/TEST ne' «KE». APP_ENV resta per gli usi interni. Rosso __CPM_NO_BADGE255 */}
      </div>}
      <style>{`
        *{box-sizing:border-box;}
        @keyframes cpmBadgeFade{0%{opacity:1}88%{opacity:1}100%{opacity:0;visibility:hidden}}
        html,body,#root{height:100%;}
        .cpm-root{height:100vh;height:100dvh;display:flex;flex-direction:column;overflow:hidden;}
        .cpm-scroll{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:12px 8px calc(80px + env(safe-area-inset-bottom,0px));}
        @media(min-width:560px){.cpm-scroll{padding:14px 14px calc(80px + env(safe-area-inset-bottom,0px));}}
        @media(min-width:900px){.cpm-scroll{padding:16px 24px 20px 244px;}}
        @media(min-width:1280px){.cpm-scroll{padding:18px 48px 20px 268px;}}
        ${(typeof window!=='undefined'&&window.__CPM_NO_LARGO292)?'':`/* [giro 90 PO-292 D5, «Partita a tutto schermo»] dove la barra laterale NON c'e' (creazione, offerte, pre-partita, formazioni, partita) il margine riservato alla barra non serve: colonna centrata e piena. Rosso __CPM_NO_LARGO292. */
        @media(min-width:900px){.cpm-root:not(:has(.cpm-nav-bar)) .cpm-scroll{padding-left:24px;}}
        @media(min-width:1280px){.cpm-root:not(:has(.cpm-nav-bar)) .cpm-scroll{padding-left:48px;}}`}
        ${_g300()?`/* [giro 300 PO-551] da PC «Inizia il provino» sta attaccato al contenuto: la schermata non si allunga a tutta altezza e il blocco del contenuto non cresce (misurato ~250 px di vuoto fra l'ultimo riquadro e il tasto). Al telefono resta la «schermata piena» del giro 115 (G184-02), col tasto in fondo. */
        [data-icona300]::before{content:attr(data-icona300);margin-right:6px;}/* [giro 300 PO-565] l'icona del tasto dei salienti e' un segno disegnato, non testo: il nome del tasto resta «Gioca solo i momenti salienti» per chi lo legge e per chi lo cerca */
        ${_g510()?`/* [giro 510] lampo del tasto dei salienti: solo transform su un figlio (compositore, nessun ridisegno), fermo col moto ridotto */
        .lampo510-s{transform:translateX(-120%);animation:cpmLampo510 4.8s ease-in-out 1.2s infinite;will-change:transform;}
        @keyframes cpmLampo510{0%,78%{transform:translateX(-120%)}100%{transform:translateX(290%)}}
        @media(prefers-reduced-motion:reduce){.lampo510{display:none;}}
        html.cpm-riduci234 .lampo510{display:none;}`:''}
        @media(min-width:900px){.cpm-provino300{min-height:0!important;}.cpm-provino300>div:first-child{flex:0 0 auto!important;}}`:''}
        ${_g114()?`/* [giro 114 PO-320] SCHERMATA PIENA: .cpm-piena e' il figlio diretto di .cpm-scroll e prende tutta l'area utile (vista meno barra e safe-area); il blocco principale cresce, .cpm-piena-az sta in fondo. Se la pagina scorre, non cambia nulla. */
        .cpm-scroll:has(>.cpm-piena){display:flex;flex-direction:column;}
        .cpm-piena{flex:1 0 auto;display:flex;flex-direction:column;width:100%;}
        .cpm-piena-az{margin-top:auto;display:flex;flex-direction:column;gap:${SP.sm}px;}
        .cpm-root:not(:has(.cpm-nav-bar)) .cpm-scroll:has(>.cpm-piena){padding-bottom:calc(16px + env(safe-area-inset-bottom,0px));}/* senza barra di navigazione i 80 px di riserva in fondo sono vuoto puro */
        .cpm-scroll:has(>.cpm-career [data-cpm="anteprima-sezione"]){display:flex;flex-direction:column;}/* Coppe vuota / anteprime: la carta cresce e centra il suo contenuto */
        .cpm-career:has([data-cpm="anteprima-sezione"]){flex:1 0 auto;display:flex;flex-direction:column;}
        .cpm-career:has([data-cpm="anteprima-sezione"])>div:has([data-cpm="anteprima-sezione"]){flex:1 0 auto;}
        .cpm-career:has([data-cpm="anteprima-sezione"]) div:has(>[data-cpm="anteprima-sezione"]){flex:1 0 auto;display:flex;flex-direction:column;justify-content:center;}
        ${_g287()?`/* [giro 287 PO-546] da PC la pre-partita prende l'altezza dal contenuto: la testata non si allunga a riempire lo schermo (vuoti da 37 a 154 px misurati), la riga stadio/spettatori/meteo/orario va su quattro colonne e i tasti seguono la testata. Il telefono resta com'e'. */
        @media(min-width:900px){[data-cpm="prepartita23"]{flex:0 0 auto!important;}[data-cpm="testata287"]{flex:0 0 auto!important;justify-content:flex-start!important;}[data-cpm="prepartita23"] .cpm-piena-az{margin-top:0;}[data-cpm="pp-info287"]{grid-template-columns:repeat(4,minmax(0,1fr))!important;}}`:''}
        @media(max-width:899px){.cpm-foglio114{align-items:flex-end!important;padding:0!important;}.cpm-foglio114>*{max-width:100%!important;border-bottom-left-radius:0!important;border-bottom-right-radius:0!important;padding-bottom:env(safe-area-inset-bottom,0px);}}`:''}
        ${(typeof window!=='undefined'&&window.__CPM_NO_G150)?'':`/* [giro 150 PO-352 «Finestra centrata col velo»] UNA REGOLA PER TUTTE LE FINESTRE in primo piano, da 768 px (PC e tablet; il telefono resta com'e'): velo scuro TH.scrimForte su tutta la pagina, finestra alta quanto il contenuto e centrata in verticale (scorre dentro se e' piu' alta dello schermo), larga almeno 520 px. Lo strato porta .cpm-velo150, il pannello .cpm-pan150 (Modal, finestre degli impulsi, momento di carriera, intervista). Dentro lo scorrimento della home (.cpm-scroll, zoom 1,12) le misure si dividono per 1,12, altrimenti la finestra esce dallo schermo (misurato: offerta alta 774 px su 768). Con la scena della sala stampa (.cpm-scena150) la finestra si centra nello spazio SOTTO la scena (31% alto). Il foglio del giro 114 (768-899 px) resta foglio. Rosso __CPM_NO_G150. */
        @media(min-width:768px){.cpm-velo150{background:${TH.scrimForte}!important;padding:${SP.lg}px!important;overflow:hidden!important;}.cpm-velo150:not(.cpm-foglio114){align-items:center!important;}.cpm-velo150>.cpm-pan150{min-width:min(520px,100%);height:auto!important;min-height:0!important;max-height:calc(100vh - ${2*SP.lg}px)!important;overflow-y:auto!important;}.cpm-velo150:not(.cpm-foglio114)>.cpm-pan150{border-radius:${RAD.xl}px!important;}.cpm-scroll .cpm-velo150>.cpm-pan150{min-width:min(464px,100%);max-height:calc((100vh - ${2*SP.lg}px) / 1.12)!important;}.cpm-velo150.cpm-scena150{padding-top:calc(31vh + ${SP.lg}px)!important;}.cpm-velo150.cpm-scena150>.cpm-pan150{max-height:calc(69vh - ${3*SP.lg}px)!important;box-shadow:${TH.el3}!important;}}`}
        ${(typeof window!=='undefined'&&window.__CPM_NO_G373A)?'':`/* [giro 373 PO-462] PC e tablet: la fascia della scena (31% alto) era fissa e la finestra dell'intervista non poteva superare 69vh-48:
           a 1366x768 contenuto 550 px in 480 visibili, la terza risposta solo scorrendo. Ora la fascia e' un distanziatore che CEDE (::before,
           flex 0 1 31vh): se la finestra ci sta resta centrata sotto la scena come prima, se no la fascia si accorcia quanto serve e la
           finestra sale (al massimo tutta l'altezza meno i margini). Il telefono (<768) non cambia. Rosso __CPM_NO_G373A = com'era. */
        @media(min-width:768px){.cpm-velo150.cpm-scena150{flex-direction:column!important;justify-content:flex-start!important;padding-top:${SP.lg}px!important;}.cpm-velo150.cpm-scena150::before{content:"";display:block;flex:0 1 31vh;min-height:0;}.cpm-velo150.cpm-scena150>.cpm-pan150{flex-shrink:0;margin-top:auto!important;margin-bottom:auto!important;max-height:calc(100vh - ${2*SP.lg}px)!important;}}`}
        ${_noG160()?'':`/* [giro 160, aperto dal giro 150] SUL TELEFONO le finestre dentro lo scorrimento della home (.cpm-scroll, zoom 1,12) uscivano di 3-4 px sopra e sotto: il pannello porta maxHeight 90vh, che sotto lo zoom diventa ~101vh (misurato 806 px su 800 al 360, 851 su 844 al 390: offerta e privacy). Stessa correzione del giro 150 per PC e tablet: la misura si divide per 1,12. Rosso: banco noG160. */
        @media(max-width:767px){.cpm-scroll .cpm-velo150>.cpm-pan150{max-height:calc(90vh / 1.12)!important;}}`}
        .cpm-page{width:100%;}
        @media(min-width:900px){.cpm-page{max-width:960px;margin:0 auto;}}
        @media(min-width:1280px){.cpm-page{max-width:1140px;}}
        .cpm-career{width:100%;position:relative;}
        @media(min-width:900px){.cpm-career{max-width:100%;margin:0;}}
        ${(typeof window!=='undefined'&&window.__CPM_NO_LARGO292)?'':`@media(min-width:1280px){.cpm-career{max-width:1180px;margin-left:auto;margin-right:auto;}}/* [giro 90 PO-292 D12] le schede della carriera a 1920 px si allargavano a 1566 px: righe con nome e valore a 1500 px di distanza. Rosso __CPM_NO_LARGO292. */`}
        .cpm-dash-grid{display:flex;flex-direction:column;gap:${_sb(12)}px;}
        ${(typeof window!=='undefined'&&window.__CPM_NO_SPAZIO296)?'':'[style*="flex-direction: column"][style*="gap"]>[data-cpm-fis]{margin-bottom:0!important;}'}/* [giro 91 PO-296] in una colonna con gap lo spazio fra fisarmoniche e' il gap: senza questa regola margine e gap si sommavano (12+8 = ~22 px a schermo) */
        ${(typeof window!=='undefined'&&window.__CPM_NO_G299)?'':'[data-corpo299]>:first-child{border-top-left-radius:0!important;border-top-right-radius:0!important;border-top-width:0!important;margin-top:0!important;}[data-corpo299]>:last-child{border-bottom-left-radius:var(--r299)!important;border-bottom-right-radius:var(--r299)!important;}'}/* [giro 299 PO-564] regola unica degli angoli (RAGGI299, src/11): il corpo di una fisarmonica e' attaccato alla testata — squadrato sopra, tondo sotto con lo stesso raggio della testata */
        @media(min-width:900px){.cpm-dash-grid{display:grid;grid-template-columns:1fr 1fr;align-items:start;}}
        ${(typeof window!=='undefined'&&window.__CPM_NO_G156)?'':'@media(min-width:900px){.cpm-dash-grid>*{grid-column:1/-1;}}'}/* [giro 156 PO-361 «ultime notizie, graficamente tagliato...uniforma»] la griglia a due colonne ha un figlio solo («Ultime notizie», src/18 ~9129): misurato a 1428 px 533 contro 1074 px delle altre card. Ogni card della griglia prende la riga piena, come il resto della Home. Rosso __CPM_NO_G156, guardiano home-larghezza-156 */
        ${(typeof window!=='undefined'&&window.__CPM_NO_G289)?'':`/* [giro 289 · PO-548, decisioni PO 19/11 «Censimento PC di tutte» e «Riquadro compatto»] REGOLA UNICA DA PC (>= 1024 px; telefono e tablet verticale invariati):
           (1) un riquadro e' alto quanto il suo contenuto — la «schermata piena» del giro 114 (PO-320) non allunga piu' i riquadri da PC, dove l'altezza in piu'
           diventava vuoto (misurato: Offerte 890 px di riquadro per 79 di contenuto, Coppe 874 per 220); (2) la colonna delle schermate senza barra laterale ha una
           larghezza massima e sta al centro (.cpm-pc289); (3) il testo corrente ha una larghezza di lettura (.cpm-leggi289, .cpm-leggi289c centrato): 62ch, ~80
           caratteri (misurato prima: righe fino a 246). Rosso __CPM_NO_G289, guardiano npm run pc-289. */
        @media(min-width:1024px){
          .cpm-leggi289{max-width:62ch;}
          .cpm-leggi289c{max-width:62ch;margin-left:auto!important;margin-right:auto!important;}
          .cpm-pc289{max-width:${SP.xxxl*23}px;margin-left:auto;margin-right:auto;justify-content:center;}
          .cpm-pc289 .cpm-offers{display:flex!important;flex-direction:column;flex:0 0 auto!important;}
          .cpm-pc289 .cpm-offers>*{flex:0 0 auto!important;}
          .cpm-career:has([data-cpm="anteprima-sezione"]),.cpm-career:has([data-cpm="anteprima-sezione"])>div:has([data-cpm="anteprima-sezione"]),.cpm-career:has([data-cpm="anteprima-sezione"]) div:has(>[data-cpm="anteprima-sezione"]){flex:0 0 auto!important;justify-content:flex-start!important;}
        }`}
        .cpm-offers{display:flex;flex-direction:column;gap:${_sb(10)}px;}
        @media(min-width:900px){.cpm-offers{display:grid;grid-template-columns:1fr 1fr;}}
        ${(typeof window!=='undefined'&&window.__CPM_NO_G924)?'':`/* [giro 924 · PO-1122] offerte dei provini compatte sul telefono (sotto 900 px): a 412x915 le tre offerte stanno senza scorrimento verticale. Solo imbottiture e interlinea dal sistema di spazi (SP), colori e raggi invariati. Rosso __CPM_NO_G924, guardiano npm run offerte-924. */
        @media(max-width:899px){.cpm-offers{gap:${SP.box}px;}.cpm-offers>div{padding-top:${SP.sm}px!important;padding-bottom:${SP.sm}px!important;}.cpm-offers [data-cpm="offerta915"]{margin-top:${SP.xs}px!important;padding-top:${SP.xs}px!important;gap:0!important;}.cpm-offers [data-cpm="offerta915"] span{line-height:1.25!important;}}`}
        .cpm-proto{display:flex;flex-direction:column;gap:${_sb(8)}px;}
        @media(min-width:900px){.cpm-proto{display:grid;grid-template-columns:1fr 1fr;}}
        .cpm-slots{display:flex;flex-direction:column;gap:8px;}
        @media(min-width:900px){.cpm-slots{display:grid;grid-template-columns:1fr 1fr 1fr;}}
        ${(typeof window!=='undefined'&&window.__CPM_NO_G284)?'':`/* [giro 284 PO-542 «da PC si vede male», scelta PO «Logo compatto, azioni in vista»] SOLO DA 900 PX (il telefono non cambia). MISURATO sulla 7.999.197: logo 69% della finestra a 1366x768 (78% a 1920x1080), «Nuova carriera» un terzo della colonna (la griglia a tre colonne dei salvataggi con un figlio solo), colonna 80 px dal menu e 54 dal bordo (il padding della .cpm-scroll e' sotto lo zoom 1,12, il menu no), tasti 1 2 3 di 22x19 px. Ora: riquadro del logo alto quanto il contenuto e almeno un terzo della finestra, colonna larga al massimo 720 (806 a schermo) e centrata nello spazio a destra del menu (220 px: il padding sinistro si divide per lo zoom), tutto centrato in verticale, «Nuova carriera» a tutta riga, tasti 1 2 3 da 44 px. Rosso __CPM_NO_G284 */
        @media(min-width:900px){
          .cpm-root:has(.cpm-home284) .cpm-scroll{padding-left:calc(220px / 1.12 + 24px)!important;padding-right:24px!important;}
          .cpm-home284{max-width:720px;margin-left:auto;margin-right:auto;justify-content:center;}
          .cpm-home284>.cpm-logo284{flex:0 0 auto!important;min-height:calc(32vh / 1.12);}
          .cpm-slots>:only-child{grid-column:1/-1;}
          .cpm-tasti284{display:flex;align-items:center;justify-content:center;gap:${SP.sm}px;font-size:${FS.body}px!important;}
          .cpm-tasti284 .kbd{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 ${SP.sm}px;font-size:${FS.bodyLg}px;border-radius:${RAD.sm}px;}
        }
        @media(min-width:1280px){.cpm-root:has(.cpm-home284) .cpm-scroll{padding-left:calc(220px / 1.12 + 48px)!important;padding-right:48px!important;}}`}
        .cpm-create{display:flex;flex-direction:column;gap:16px;}
        @media(min-width:900px){.cpm-create{display:grid;grid-template-columns:1fr 1fr;align-items:start;gap:20px;}}
        ${(typeof window!=='undefined'&&window.__CPM_NO_G284)?'select option{background:#fff;}':`select option,select optgroup{background:${TINTE.sup};color:${TINTE.testo};}`}/* [giro 284 PO-543 «non si legge bene l'elenco»] le voci delle tendine prendevano il testo chiaro del tema (ereditato dal select) su un fondo bianco cablato: 1,13:1 misurato sulla nazione della creazione. Ora fondo e testo dai token del tema unico (14,9:1), anche sui gruppi (classifica). Rosso __CPM_NO_G284 */
        ::-webkit-scrollbar{width:4px;}::-webkit-scrollbar-track{background:transparent;}
        ::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:2px;}
        button:hover:not(:disabled){filter:brightness(0.96);}
        ${(typeof window!=='undefined'&&!window.__CPM_NO_G213)?'':'button:active:not(:disabled){transform:scale(.97);}'}/* [giro 213] il riscontro al tocco e' lo strato tocco213 (scale + luce, area di tocco invariata): il vecchio :active sovrascriveva le transform di posizione e restringeva l'area */
        input,select{outline:none;}
        input:focus,select:focus{border-color:${TH.primary}!important;box-shadow:0 0 0 3px ${TH.primary}22!important;}
        :focus-visible{outline:2px solid ${TH.primary}!important;outline-offset:2px!important;}
        button:focus-visible{outline:2px solid ${TH.primary}!important;outline-offset:2px!important;}
        .kbd{display:inline-block;padding:1px 5px;border-radius:4px;background:#e2e8f0;color:#475569;font-size:${_noG160()?11:FS.caption}px/* [giro 160 D20] era 11 scritto a mano (tasti 1·2·3 del menu su tablet e PC, trovato da testo-160): ora il token */;font-family:monospace;font-weight:700;letter-spacing:0.3px;border:1px solid #cbd5e1;}
        @keyframes slideIn{from{opacity:0;transform:translateX(-10px);}to{opacity:1;transform:translateX(0);}}
        .cpm-nav-bar{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:${(typeof window!=='undefined'&&window.__CPM_NO_G97D1)?'600px':'none'};z-index:100;}/* [giro 97 PO-299 D1] a 820 px la barra era larga 600 (672 a schermo) e il contenuto 789: ai lati scorrevano le card. Sotto i 900 px (niente sidebar) la barra prende tutta la larghezza. Rosso __CPM_NO_G97D1 */
        .cpm-nav-hint{display:none;}
        .cpm-nav-tabs button div:nth-child(3){display:none;}
        .cpm-nav-tabs{display:flex;align-items:stretch;backdrop-filter:blur(12px);border-top:1px solid #e2e8f0;padding-bottom:env(safe-area-inset-bottom,0px);}
        @media(min-width:900px){
          .cpm-nav-bar{position:fixed;top:0;left:0;bottom:0;right:auto;width:220px;transform:none;max-width:none;display:flex;flex-direction:column;border-right:1px solid rgba(100,116,139,0.18);border-bottom:none;}
          .cpm-nav-hint{display:none;}
          .cpm-nav-tabs{flex:1;flex-direction:column;border-top:none;border-bottom:none;overflow-y:auto;padding-top:8px;}
          .cpm-nav-tabs button{flex:none!important;width:100%;padding:12px 16px!important;justify-content:flex-start;gap:10px;border-top:none!important;border-left:3px solid transparent;border-right:none;text-align:left;display:flex!important;flex-direction:row!important;align-items:center!important;}
          .cpm-nav-tabs button.cpm-tab-act{border-left-color:${TH.primary}!important;background:${TH.primary}11;}
          .cpm-nav-tabs button div:nth-child(1){font-size:20px!important;margin:0!important;}
          .cpm-nav-tabs button div:nth-child(2){font-size:12px!important;font-weight:600;letter-spacing:0.2px;}
          .cpm-nav-tabs button div:nth-child(3){display:none;}
          .cpm-nav-lang{display:none;}
        }
        ${(typeof window!=='undefined'&&window.__CPM_NO_G97D17)?'':'@media(min-width:900px){.cpm-nav-strisce{order:2;flex-direction:column;flex-shrink:0;border-top:1px solid rgba(100,116,139,0.18)!important;}.cpm-nav-strisce>button{flex:none!important;width:100%;text-align:left;padding-left:16px!important;padding-right:16px!important;border-left:none!important;}.cpm-nav-strisce>button+button{border-top:1px solid rgba(100,116,139,0.18)!important;}}'}/* [giro 97 PO-299 D17] su PC e tablet orizzontale le due strisce Sostieni/Idee stavano affiancate in cima alla sidebar, 122 px ciascuna e troncate («Sostieni il pro…»): ora una sotto l'altra, a tutta larghezza, in fondo alla sidebar. Rosso __CPM_NO_G97D17 */
        ${(typeof window!=='undefined'&&window.__CPM_NO_G97D16)?'':'@media(pointer:coarse){.cpm-t40:not([style*="position"]){position:relative;}.cpm-t40::after{content:"";position:absolute;left:50%;top:50%;width:max(100%,'+(_no108("44")?42:44)+'px);height:max(100%,'+(_no108("44")?42:44)+'px);transform:translate(-50%,-50%);}.cpm-t40i{min-height:42px;}.cpm-tabs40>button{min-height:42px;}.cpm-gap40{gap:12px!important;}.cpm-t40h{min-height:40px!important;}.cpm-scroll .cpm-t40h{min-height:36px!important;}.cpm-nav-strisce>.cpm-t40::after{top:auto;bottom:0;transform:translateX(-50%);}}@media(pointer:coarse) and (max-width:899px){.cpm-root:has(.cpm-nav-bar) .cpm-scroll{padding-bottom:calc(96px + env(safe-area-inset-bottom,0px));}}'}/* [giro 97 PO-299 D16] al tocco i tasti sotto i 40 px (Salva 23, strisce 26, Licenzia 24, Calendario 16, testate delle fisarmoniche 31-36, x delle finestre): .cpm-t40 allarga SOLO l'area che riceve il tocco (pseudo-elemento trasparente centrato, 42x42 minimo), la grafica e lo spazio fra i box del giro 91 non cambiano. Dove il tasto taglia il contenuto (overflow) o e' un campo di testo serve l'altezza vera: .cpm-tabs40 (linguette) e .cpm-t40i (campi). Le strisce allargano solo VERSO L'ALTO (sotto c'e' la barra dei tab, che le copriva e non va derubata); .cpm-gap40 allarga lo spazio fra due tasti attaccati (- e + dello staff, 5 px) che si rubavano l'area a vicenda. In fondo alla colonna 16 px d'aria in piu' (80 -> 96): l'area allargata delle strisce sale di ~18 px sopra la barra e copriva l'ultima riga a fine scorrimento (Milestone 36 px). Le testate delle fisarmoniche (.cpm-t40h) stanno a 0-8 px l'una dall'altra e le aree allargate si coprivano: li' serve l'altezza vera, 36 px dentro la .cpm-scroll (zoom 1,12 = 40 a schermo) e 40 fuori. Rosso __CPM_NO_G97D16 */
        @media(max-width:380px){
          .cpm-scroll{padding-left:6px!important;padding-right:6px!important;}
        }
        ${`/* [PO-302 · grafica V2 «Notte da stadio», V2Home/V2HomePC] LA BARRA V2. Telefono e tablet verticale: un riquadro
           #1a1e27 a raggio 20 staccato di 12 px dai bordi, la scheda attiva e' una PILLOLA CHIARA (#f4f1ea, testo #0d0f14) col
           pallino del colore del club. La fascia esterna resta a tutta larghezza e opaca (#0d0f14): giro 97 D1, le card non
           scorrono visibili ai lati della barra. PC e tablet orizzontale (>= 900 px): barra laterale #11141b, voci a pillola alte
           46 px, Sostieni/Idee in fondo a tutta larghezza (giro 97 D17). */
        html,body{background:${TINTE.bg};}
        .cpm-v2nav .cpm-nav-tabs{background:${TINTE.sup}!important;border:1px solid ${TINTE.bordo}!important;border-radius:20px;padding:5px!important;gap:2px;backdrop-filter:none;}
        .cpm-v2nav .cpm-nav-tabs button{border-top:none!important;border-left:none!important;border-radius:14px;min-height:52px;padding:6px 1px!important;display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:3px;}
        ${(typeof window!=="undefined"&&window.__CPM_NO_PUNTINO181)?`.cpm-v2nav .cpm-nav-tabs button::before{content:"";width:6px;height:6px;border-radius:50%;background:transparent;flex-shrink:0;}`
        /* [7.999.181 · collaudo PO 07/11 «Il puntino rosso sui pulsanti non mi fa impazzire» → questionario: «Lineetta oro sotto»]
           al posto del pallino del colore del club, una lineetta corta d'oro SOTTO la scritta della scheda attiva (telefono e tablet
           verticale, `order:2` nella colonna); sul PC, dove la voce e' in riga, la stessa lineetta in verticale a sinistra della
           scritta. Tinta: l'oro scuro della cornice (#9c6a12, gia' in TINTE.oroCornice) e non TINTE.oro #e8b44a, perche' la pillola
           attiva e' chiara (#f4f1ea) e l'oro chiaro li' sopra fa circa 1,9:1, sotto il 3:1 dei segni d'interfaccia (WCAG 1.4.11);
           #9c6a12 su #f4f1ea fa circa 4:1. Rosso __CPM_NO_PUNTINO181 = il pallino della 7.999.180. */
        :`.cpm-v2nav .cpm-nav-tabs button::before{content:"";width:18px;height:3px;border-radius:2px;background:transparent;flex-shrink:0;order:2;}`}
        .cpm-v2nav .cpm-nav-tabs button.cpm-tab-act{background:${TINTE.testo}!important;}
        .cpm-v2nav .cpm-nav-tabs button.cpm-tab-act::before{background:${(typeof window!=="undefined"&&window.__CPM_NO_PUNTINO181)?"var(--cpm-club,#8e1f33)":"#9c6a12"};}
        .cpm-v2nav .cpm-nav-tabs button.cpm-tab-act div{color:${TINTE.bg}!important;}
        .cpm-v2nav .cpm-nav-tabs button:not(.cpm-tab-act) div{color:${TINTE.sec}!important;}
        .cpm-v2nav .cpm-nav-strisce{background:${TINTE.sup}!important;border:1px solid ${TINTE.bordo}!important;border-bottom:none!important;border-radius:20px 20px 0 0;}
        .cpm-v2nav:has(.cpm-nav-strisce) .cpm-nav-tabs{border-top-left-radius:0;border-top-right-radius:0;border-top-color:${TINTE.anello}!important;}
        @media(max-width:899px){
          .cpm-v2nav{background:${TINTE.bg};padding:6px 12px calc(10px + env(safe-area-inset-bottom,0px));}
          .cpm-v2nav .cpm-nav-tabs{padding-bottom:5px!important;}
          @media(max-width:380px){.cpm-v2nav{padding-left:0;padding-right:0;}.cpm-v2nav .cpm-nav-tabs,.cpm-v2nav .cpm-nav-strisce{border-left:none!important;border-right:none!important;border-radius:0!important;}.cpm-v2nav .cpm-nav-tabs{padding:2px!important;gap:0;}.cpm-v2nav .cpm-nav-tabs button{padding-left:0!important;padding-right:0!important;min-width:41px!important;}}/* a 360 px i 12 px di margine stringevano le voci a 32,9 px e lo spazio fra le etichette a 12,4 (barra-360-72): sotto i 380 px la barra torna a filo dei bordi */
          .cpm-root:has(.cpm-v2nav) .cpm-scroll{padding-bottom:calc(140px + env(safe-area-inset-bottom,0px))!important;}/* barra V2 alta ~124 px con le strisce (6+40+62+16): a 112 l'ultima fisarmonica restava sotto la barra (schermate-97 D16, 35-39 px) */
        }
        @media(min-width:900px){
          .cpm-v2nav{background:${TINTE.inc};border-right:1px solid ${TINTE.bordo}!important;padding:16px 8px;gap:12px;}
          .cpm-v2nav .cpm-nav-tabs{background:transparent!important;border:none!important;border-radius:0;padding:0!important;gap:4px;}
          .cpm-v2nav .cpm-nav-tabs button{min-height:46px;border-radius:12px;padding:0 14px!important;flex-direction:row!important;justify-content:flex-start;gap:10px;}
          ${(typeof window!=="undefined"&&window.__CPM_NO_PUNTINO181)?"":".cpm-v2nav .cpm-nav-tabs button::before{width:3px;height:18px;order:0;}"}
          .cpm-v2nav .cpm-nav-tabs button div{font-family:'Barlow','Segoe UI',sans-serif!important;font-size:15px!important;text-transform:none!important;letter-spacing:0!important;font-weight:500!important;}
          .cpm-v2nav .cpm-nav-tabs button.cpm-tab-act div{font-weight:700!important;}
          .cpm-v2nav .cpm-nav-tabs button.cpm-tab-act{border-left:none!important;}
          .cpm-v2nav .cpm-nav-strisce{background:transparent!important;border:none!important;border-radius:0;gap:8px;}
          .cpm-v2nav .cpm-nav-strisce>button{background:${TINTE.sup}!important;border:none!important;border-radius:12px;min-height:44px;text-align:center!important;font-size:14px!important;font-weight:600!important;}
          .cpm-v2nav:has(.cpm-nav-strisce) .cpm-nav-tabs{border-top:none!important;}
        }`}
      `}</style>
      <Notif msg={appMsg?.msg} color={appMsg?.color}/>
      <div className="cpm-scroll">{ch}</div>
      {phase==="home"&&<HomeNavBar onImport={importSave} onSettings={()=>setShowSettings(true)}/>}{/* [7.134.0 collaudo PO «riproporre la navbar anche in home con pulsanti diversi»] */}
    </div>
  );
  {const _m=(typeof window!=='undefined'&&(window.location.search||"").match(/[?&]sit=(\d+)/));if(_m&&collaudoAperto471()/* [giro 471] */)return wrap(<SitTest sitN={parseInt(_m[1],10)}/>);}// 5.43.1: ?sit=N → Situation Test Mode (bypassa il flow normale)
  /* [7.211.0] WIZARD DI REVISIONE: il flag va acceso PRIMA che LiveMatch monti (gli hook di forzatura si
     registrano nel suo useEffect) → si imposta qui, nel render del padre, e si spegne all'uscita. */
  if(phase==="review"){try{window.__CPM_REVIEW=true;if(typeof AudioMgr!=="undefined")AudioMgr.setSuspended(true);}catch(_e){}/* [7.243.0 direttiva PO] il wizard e MUTO: sospende anche l audio gia in corso (musica menu) */
    return wrap(<ReviewWizard onExit={()=>{try{window.__CPM_REVIEW=false;window.__CPM_FORCED_MODE=false;if(typeof AudioMgr!=="undefined")AudioMgr.setSuspended(false);}catch(_e){}setPhase("home");}}/>);}
  if(phase==="loading")return wrap(<div style={{textAlign:"center",paddingTop:80,color:TH.faint}}>Caricamento…</div>);
  if(phase==="home")return wrap(<><HomeScreen slots={slots} onNew={startNew} onLoad={loadSave} onDelete={deleteSlot} onImport={importSave}/>
    {nuovo399&&<Modal open cpm="nuovo-399" pannelloCpm="nuovo-399-pannello" onClose={()=>setNuovo399(null)} title="Salvataggio di una versione più nuova"
      footer={<Btn v="primary" onClick={()=>setNuovo399(null)}>Ho capito</Btn>}>{/* [giro 399 PO-573] messaggio del rifiuto, grafica unica (Modal + TH) */}
      <div style={{fontSize:FS.body,color:TH.text,lineHeight:1.45}}>{nuovo399.slot!=null?`Il salvataggio ${nuovo399.slot+1}`:"Questo salvataggio"} è stato creato con una versione più nuova del gioco. Questa versione non lo può aprire.</div>
      <div style={{fontSize:FS.body,fontWeight:FW.bold,color:TH.text,marginTop:SP.sm}}>La tua carriera è al sicuro: non abbiamo cambiato niente.</div>
      <div style={{fontSize:FS.small,color:TH.muted,marginTop:SP.sm}}>Aggiorna il gioco per riprenderla.</div>
    </Modal>}
    {_ris167&&<Modal open cpm="riserva-167" pannelloCpm="riserva-167-pannello" dismissable={false} title="Copia di riserva trovata"
      footer={<><Btn v="secondary" onClick={()=>setRiservaNo(a=>[...a,_ris167.slot])}>Non ora</Btn><Btn v="primary" onClick={()=>ripristinaSlot(_ris167.slot)}>Ripristina</Btn></>}>
      <div style={{fontSize:FS.body,color:TH.text,lineHeight:1.45}}>{_ris167.motivo==="corrotto"?`Il salvataggio ${_ris167.slot+1} non si riesce a leggere.`:`Il salvataggio ${_ris167.slot+1} risulta vuoto.`} C'è una copia di riserva della tua carriera:</div>
      <div style={{fontSize:FS.body,fontWeight:FW.bold,color:TH.text,marginTop:SP.sm}}>{_ris167.name} · {_ris167.club}</div>
      <div style={{fontSize:FS.small,color:TH.muted}}>Stagione {_ris167.season} · settimana {_ris167.week}</div>
      <div style={{fontSize:FS.small,color:TH.muted,marginTop:SP.sm}}>Vuoi ripristinarla?</div>
    </Modal>}{/* [PO-167 · giro 29] finestra standard (Modal → ModalPannello) */}
    {(typeof window!=='undefined'&&!window.__CPM_STORE_BUILD&&_cpmDev49())&&<div style={{textAlign:"center",padding:"6px 0 26px"}}>{/* [7.999.49 parte A] solo con ?dev=1 */}
      <button onClick={()=>setPhase("review")} style={{background:"none",border:"1px dashed "+TH.divider,color:TH.faint,borderRadius:RAD.sm,padding:"7px 14px",fontSize:FS.caption,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>🎬 Revisione azioni (sviluppo)</button>
    </div>}</>);/* [7.211.0] ingresso al wizard di revisione — solo in sviluppo, mai nella build store */
  if(phase==="create")return wrap(<CreateScreen onCreate={onCreate} legacyBonus={legacyBonus} onClearLegacy={()=>setLegacyBonus(null)} onBack={()=>setPhase("home")}/>);
  if(phase==="cinematic"&&player)return wrap(<IntroCinematic nome={player&&player.name} avatarId={player&&player.avatarId} onDone={()=>{try{safeLS.set("cpm-intro-seen","1");}catch(_e){}setPhase("trial");}}/>);/* [7.32.0] */
  if(phase==="trial"&&player)return wrap(<TrialFlow player={player} onComplete={onTrials} resume={trialResumeRef.current}/>);{/* [7.330.0] ripresa provini · [7.331.0] niente più segnale onLive: il tasto Opzioni non esiste nelle fasi pre-carriera */}
  if(phase==="offers"&&player)return wrap(<OffersScreen player={player} trialStats={trials} onChoose={onChoose}/>);
  if(phase==="career"&&player)return wrap(<CareerApp player={player} currentSlot={currentSlot} onRefreshSlots={refreshSlots} lang={lang} toggleLang={toggleLang} onNewGamePlusCB={(bonus)=>{setLegacyBonus(bonus);setPhase("create");}} onExitToMenu={()=>{try{safeLS.set("cpm-active","");safeLS.set("cpm-match-resume","");}catch(_e){}setPlayer(null);setPhase("home");refreshSlots();}}/>);/* [7.149.0] uscita al menu: azzera l'auto-ripresa (carriera + partita) → prossimo boot torna alla home */
  return wrap(<div style={{textAlign:"center",color:TH.faint}}>Stato non riconosciuto.</div>);
}

// S10.4 — Dev 50-season headless simulation (run in browser console: runCPMTest50())
if(typeof window!=='undefined'&&window.__CPM_STORE_BUILD){window.runCPMTest50=function(){return null;};}else window.runCPMTest50=function(verbose=false){
  let p={name:"TestPlayer",age:17,season:1,week:1,weekLived:false,proStatus:"pro",ovr:70,goals:0,assists:0,matches:0,totalGoals:0,totalAssists:0,totalMatches:0,morale:70,fatigue:0,form:70,popularity:30,coachTrust:60,value:1.2,skillPoints:2,trophies:[],nationalCaps:0,lastNationalSeason:0,clubPrestigeShifts:{},cup:null,contract:{duration:2,wage:800,expiresAtSeason:3},stats:{velocità:72,tecnica:70,fisico:68,mentalità:68,tiro:74,passaggio:65,dribbling:70,posizionamento:70},club:{id:"juve",n:"Torino Athletic",a:"TAT",p:95,c:"#000",c2:"#fff",nat:"🇮🇹",lg:"Lega A"},history:[],matchHistory:[],log:[],seasonObjectives:[],aiData:{pressReports:{},scoutReports:{},lastOpponentTactic:null}};
  const lc=CLUBS.filter(c=>c.lg==="Lega A");
  p.standings=initStandings(lc);p.calendar=generateSeasonCalendar(p.club,lc,p.season*7919);p.seasonObjectives=generateSeasonObjectives(p);
  const anomalies=[];const log=[];
  for(let s=1;s<=50;s++){
    p.season=s;p.week=1;p.goals=0;p.assists=0;p.matches=0;
    for(let w=1;w<=38;w++){
      p.week=w;
      const md=(p.calendar||[]).find(m=>m.week===w&&!m.played);
      if(md){
        const opp=lc.find(c=>c.id===md.opponentId)||lc[0];
        const _tSd=standingsSeed(p.club?.id,p.season||1,w);// [5.76.0 BUG-6] harness deterministico
        const sim=simulateMatch(p.club,opp,p.ovr,md.isHome,(_tSd+1)>>>0,p.clubPrestigeShifts||{},{motore:true,stile:(p.coach&&p.coach.style)||null});
        const _dG74=sim.won?rng(0,2):0;p.goals+=_dG74;p.assists+=sim.won&&Math.random()<0.4?1:0;p.matches++;p.totalMatches++;p.totalGoals+=_dG74;/* [6.74.0 QA-26] prima sommava il CUMULATO stagionale a ogni giornata (O(n²)) → l'harness dev si auto-ingannava sui totali carriera */
        p.standings=updateStandings(p.standings,p.club?.id,sim,p.clubPrestigeShifts||{},{opponentId:md.opponentId,seed:_tSd});
        p.calendar=p.calendar.map(m=>m.week===w&&!m.played?{...m,played:true,result:sim}:m);
      }
    }
    // Age & decay
    p.age++;
    if(p.age>=28){const physK=['velocità','fisico'];const techK=['tiro','tecnica','dribbling'];const decP=p.age>=35?0.82:p.age>=32?0.62:0.28;if(Math.random()<decP){const dk=p.age>=31?(Math.random()<0.6?pick(physK):pick(techK)):pick(physK);p.stats[dk]=clamp(p.stats[dk]-1,1,99);}}
    p.ovr=calcOvr(p.stats);
    // Checks
    const ovrOK=p.ovr>=1&&p.ovr<=99;const ageOK=p.age<40||p.age>=40;const noNaN=!Object.values(p.stats).some(isNaN);
    const standOK=p.standings?.length===lc.length;
    if(!ovrOK||!noNaN||!standOK)anomalies.push({season:s,age:p.age,ovr:p.ovr,ovrOK,noNaN,standOK});
    if(verbose||s%10===0)log.push({s,age:p.age,ovr:Math.round(p.ovr),goals:p.goals,wage:p.contract?.wage});
    // New season
    const seed=(s+1)*7919+(s+1)*(s+1)*31;
    p.standings=initStandings(lc);p.calendar=generateSeasonCalendar(p.club,lc,seed);
    p.contract={...p.contract,duration:(p.contract?.duration||1)-1};
    if(p.age>=40){log.push({s,msg:"RITIRO CORRETTO a età "+p.age});break;}
  }
  console.log("=== CPM Test 50 Stagioni ===");console.table(log);
  if(anomalies.length)console.warn("ANOMALIE:",anomalies);else console.log("✅ NESSUNA ANOMALIA RILEVATA");
  return{log,anomalies};
};

// roadmap 1.10 — ERROR BOUNDARY GLOBALE + crash screen: un errore in qualsiasi punto dell'app non lascia più una schermata
//   bianca; mostra un recupero che RASSICURA sul salvataggio (localStorage intatto) e offre ricarica + backup → protegge dati e recensioni.
class RootErrorBoundary extends React.Component{
  constructor(p){super(p);this.state={err:null};}
  static getDerivedStateFromError(err){return{err};}
  componentDidCatch(err,info){try{console.error("[KORWARD] Crash globale:",err,info&&info.componentStack);}catch(e){}logErr168("schermata",err,info&&info.componentStack);}/* [PO-168] anche nel registro */
  _backup(){try{const o={};["cpm-v3","cpm-v3-s2","cpm-v3-s3"].forEach(k=>{const v=localStorage.getItem(k);if(v)o[k]=v;});const b=new Blob([JSON.stringify({_elevoraBackup:1,_korwardBackup:1,at:Date.now(),slots:o},null,2)],{type:"application/json"});const u=URL.createObjectURL(b);const a=document.createElement("a");a.href=u;a.download="korward-backup.json";a.click();URL.revokeObjectURL(u);}catch(e){}}
  render(){
    if(!this.state.err)return this.props.children;
    return(
      <div style={{position:"fixed",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:16,padding:24,background:"#0f172a",color:"#e2e8f0",fontFamily:"'Barlow','Segoe UI',sans-serif",textAlign:"center",zIndex:99999}}>
        <div style={{fontSize:42}}>⚠️</div>
        <div style={{fontSize:FS.title,fontWeight:900}}>Qualcosa è andato storto</div>
        <div style={{fontSize:FS.body,maxWidth:360,opacity:0.85,lineHeight:1.5}}>La tua carriera è <b>al sicuro</b> sul dispositivo. Ricarica per riprendere da dove eri; puoi anche tornare al menu o scaricare un backup di sicurezza.</div>
        <div style={{display:"flex",gap:10,flexWrap:"wrap",justifyContent:"center",marginTop:6}}>
          <button onClick={()=>location.reload()} style={{padding:"11px 22px",borderRadius:RAD.sm,border:"none",background:"#2563eb",color:"#fff",fontWeight:800,fontSize:FS.body,cursor:"pointer",fontFamily:"inherit"}}>↻ Ricarica</button>
          <button onClick={()=>{try{localStorage.setItem("cpm-active","");localStorage.setItem("cpm-match-resume","");}catch(e){}location.reload();}} style={{padding:"11px 22px",borderRadius:RAD.sm,border:"1px solid #334155",background:"transparent",color:"#e2e8f0",fontWeight:700,fontSize:FS.body,cursor:"pointer",fontFamily:"inherit"}}>🏠 Torna al menu</button>{/* [7.149.0] azzera l'auto-ripresa (carriera + partita) → il boot torna alla home: valvola anti crash-loop */}
          <button onClick={()=>this._backup()} style={{padding:"11px 22px",borderRadius:RAD.sm,border:"1px solid #334155",background:"transparent",color:"#e2e8f0",fontWeight:700,fontSize:FS.body,cursor:"pointer",fontFamily:"inherit"}}>📁 Scarica backup</button>
          {!_no168()&&<button data-cpm="crash-log-168" onClick={()=>esportaErrLog168()} style={{padding:"11px 22px",borderRadius:RAD.sm,border:"1px solid #334155",background:"transparent",color:"#e2e8f0",fontWeight:700,fontSize:FS.body,cursor:"pointer",fontFamily:"inherit"}}>🧾 Esporta registro errori</button>}{/* [PO-168] da passare allo sviluppo */}
        </div>
      </div>
    );
  }
}
/* [giro 213 · PO-475 «quando tocco un pulsante ci deve essere un'animazione tocco per fare capire che effettivamente l'hai premuto»;
   decisione PO 15/11: il tasto SI SCHIACCIA e SI ILLUMINA SUBITO al tocco; se cio' che segue richiede tempo, una ROTELLINA sul tasto
   finche' l'azione non parte; tutti i pulsanti, in modo uniforme, anche col mouse]. Strato unico, a livello di documento:
   - pointerdown (cattura): il tasto riceve data-premuto213 NELLO STESSO evento → il fotogramma successivo lo disegna schiacciato
     (scale .96, proprieta' `scale`: si compone con le transform gia' scritte, che il vecchio :active sovrascriveva) e illuminato
     (filter). Il layout non si muove (scale non tocca il flusso). L'AREA DI TOCCO resta quella di riposo: un'estensione invisibile
     (::before o ::after, quello libero) larga il 2,5% in piu' compensa la scala — misurato: con la sola scala un tocco a 3 px dal
     bordo andava perso (0 clic su telefono e PC). Dove lo pseudo-elemento non si puo' usare (entrambi occupati, overflow tagliato,
     figli assoluti che cambierebbero ancoraggio) il tasto si illumina soltanto (modo «n»).
   - pointerup/cancel: rilascio dopo almeno TIENI213 ms dal tocco e mai prima di 80 ms dal sollevamento (il tocco su telefono
     colpisce il bersaglio DOPO il touchend: l'estensione deve esserci ancora).
   - click (cattura, solo eventi veri): se l'azione non e' «partita» (nessun cambiamento del documento fuori dallo strato) entro
     ROTELLA213 ms, compare la rotellina sul tasto; i tasti con data-pesante213 (lavoro sincrono misurato) la mostrano SUBITO e il
     loro gestore parte dopo che il fotogramma col tasto premuto e la rotellina e' stato disegnato (la rotellina gira sul compositore
     anche mentre il lavoro tiene occupato il filo principale). Un secondo tocco sullo stesso tasto mentre l'azione del primo non e'
     ancora partita viene assorbito (nessuna azione doppia).
   Rosso window.__CPM_NO_G213: strato spento, tornano i vecchi :active. Guardiano tocco-213.
   [giro 221 PO-486] tasti spenti: vibrazione della scritta del motivo (scuoti, qui sotto). Guardiano barra-221. */
const TIENI213=120,ROTELLA213=300,TETTO213=4000,GUARDIA213=1500;
(function tocco213(){
  if(typeof window==="undefined"||typeof document==="undefined"||window.__CPM_NO_G213)return;
  document.documentElement.classList.add("cpm-t213");
  const SEL="button,[role=\"button\"],.cpm-press,[data-tocco213]";
  const NOSTRI={"data-premuto213":1,"data-pos213":1,"data-rotella213":1,"data-scuoti221":1};
  const spento=el=>el.disabled||el.getAttribute("aria-disabled")==="true";
  const modo=el=>{
    const cs=getComputedStyle(el);if(cs.display==="inline"||cs.overflowX!=="visible"||cs.overflowY!=="visible")return "n";
    let m=getComputedStyle(el,"::before").content==="none"?"b":getComputedStyle(el,"::after").content==="none"?"a":"n";
    if(m!=="n"&&cs.position==="static"){const D=el.getElementsByTagName("*");for(let i=0;i<D.length&&i<80;i++){const p=getComputedStyle(D[i]).position;if(p==="absolute"||p==="fixed"){m="n";break;}}}
    return m;
  };
  /* [giro 221 PO-486] un tasto SPENTO al tocco da' un segnale: la scritta che dice perche' e' spento (data-motivo221, se c'e'; se no
     il tasto) fa una piccola vibrazione orizzontale (lampo di colore col moto ridotto, CSS in src/00). L'attributo si mette NELLO STESSO
     pointerdown: il fotogramma dopo il tocco lo disegna. Nessuna azione (il click di un tasto spento non parte) e la guardia del doppio
     tocco qui sotto resta com'e'. Rosso window.__CPM_NO_G221. */
  const NO221=!!window.__CPM_NO_G221;
  try{if(!NO221)document.documentElement.style.setProperty("--lampo221",TINTE.oro);}catch(_e){}
  const scuoti=el=>{if(NO221)return;const t=el.querySelector("[data-motivo221]")||el;t.removeAttribute("data-scuoti221");void t.offsetWidth;t.setAttribute("data-scuoti221","");
    try{window.__CPM_SPENTO221=(window.__CPM_SPENTO221|0)+1;}catch(_e){}clearTimeout(t._t221);t._t221=setTimeout(()=>t.removeAttribute("data-scuoti221"),420);};
  /* [giro 219 · PO-484] PRECEDENZA DEL TOCCO SUL DISEGNO 3D. Lo strato dichiara window.__CPM_TOCCO219={n,tieni,fino}: il ciclo della
     partita 3D (src/12) cede il prossimo fotogramma (`n`) — e tutti quelli fino a `fino` mentre `tieni` e' vero (tasti a lavoro
     misurato, finche' l'azione non e' partita) — cosi' il fotogramma dopo il tocco porta a schermo solo il tasto premuto, la
     rotellina e poi la schermata nuova, senza aspettare un fotogramma della scena. Escluso il pad: li' la risposta al tocco E' la
     scena. Il limite e' in FOTOGRAMMI (uno), non in tempo — MISURATO: con un limite di 450/900 ms il banco, dove un fotogramma dura piu' di un secondo, non cedeva mai il passo; il tetto di tempo (TETTO213, 4 s) resta solo come rete: un tasto che non fa nulla non puo' fermare la scena. Rosso __CPM_NO_G219. */
  const prec219=(el,n,ms,tieni)=>{try{if(window.__CPM_NO_G219||(el&&el.closest&&el.closest('[data-cpm="dpad"]')))return;window.__CPM_TOCCO219={n:n|0,tieni:!!tieni,fino:performance.now()+ms,t:performance.now()};}catch(_e){}};
  const molla219=()=>{try{const T=window.__CPM_TOCCO219;if(T&&T.tieni){T.tieni=false;T.n=0;}/* l'azione e' partita: la scena riprende subito (il salto dell'ingresso lo chiude proprio il ciclo 3D) */}catch(_e){}};
  let prem=null,tGiu=0,tRil=null,visto219=true,daRil219=false,gen219=0;
  const rilascia=()=>{if(tRil){clearTimeout(tRil);tRil=null;}if(!prem)return;const el=prem;prem=null;el.removeAttribute("data-premuto213");el.removeAttribute("data-pos213");};
  document.addEventListener("pointerdown",e=>{
    if(e.button>0)return;const el=e.target&&e.target.closest?e.target.closest(SEL):null;if(!el)return;if(spento(el)){scuoti(el);return;}
    rilascia();const m=modo(el);const st=getComputedStyle(el).position==="static";
    el.setAttribute("data-premuto213",m);if(m!=="n"&&st)el.setAttribute("data-pos213","");prem=el;tGiu=performance.now();
    /* [giro 219] il tasto non si rilascia prima di essere stato DISEGNATO premuto. MISURATO (premiazione, PC): con fotogrammi da 0,7 s
       il rilascio a tempo (120 ms) arrivava prima del primo fotogramma, e il tasto non si vedeva mai premuto — solo la rotellina. */
    visto219=!!window.__CPM_NO_G219;daRil219=false;const g219=++gen219;/* ogni pressione ha il suo numero: il fotogramma atteso da una pressione PRECEDENTE dello stesso tasto non rilascia questa (misurato: due pressioni dentro un fotogramma lento, la seconda non veniva mai disegnata) */if(!visto219)requestAnimationFrame(()=>{if(g219!==gen219)return;visto219=true;if(daRil219&&prem===el){daRil219=false;requestAnimationFrame(()=>{if(g219===gen219&&prem===el)rilascia();});}});
    prec219(el,1,TETTO213,false);
  },true);
  const su=()=>{if(!prem)return;const el=prem;const resto=Math.max(80,TIENI213-(performance.now()-tGiu));if(tRil)clearTimeout(tRil);const g219=gen219;tRil=setTimeout(()=>{tRil=null;if(prem!==el||g219!==gen219)return;if(!visto219){daRil219=true;return;}rilascia();},resto);};
  document.addEventListener("pointerup",su,true);document.addEventListener("pointercancel",su,true);
  /* azione in attesa: rotellina e guardia del doppio tocco */
  const attese=new Map();let oss=null;
  const fine=(el)=>{const a=attese.get(el);if(!a)return;if(window.__CPM_FOTO213&&/cpmtest=1/.test(location.search))return;/* solo foto di collaudo: la rotellina resta per la fotografia */attese.delete(el);clearTimeout(a.tr);clearTimeout(a.tt);if(a.ov){a.ov.remove();}el.removeAttribute("data-rotella213");if(!attese.size&&oss){oss.disconnect();oss=null;}};
  const rotella=(el)=>{const a=attese.get(el);if(!a||a.ov||!el.isConnected)return;const r=el.getBoundingClientRect();const d=document.createElement("span");d.className="cpm-rotella213";d.setAttribute("aria-hidden","true");
    const lato=Math.max(14,Math.min(20,Math.round(r.height*0.42)));d.style.width=d.style.height=lato+"px";d.style.color=getComputedStyle(el).color;
    d.style.left=Math.round(r.width>=90?r.right-lato-10:r.left+r.width/2-lato/2)+"px";d.style.top=Math.round(r.top+r.height/2-lato/2)+"px";
    document.body.appendChild(d);a.ov=d;el.setAttribute("data-rotella213","");try{window.__CPM_ROT213=(window.__CPM_ROT213|0)+1;}catch(_e){}};
  const guarda=()=>{if(oss)return;oss=new MutationObserver(L=>{for(const [el,a] of attese){if(!el.isConnected){fine(el);continue;}if(a.dif)continue;
      for(const r of L){if(a.ov&&(r.target===a.ov||a.ov.contains(r.target)))continue;if(r.type==="attributes"&&NOSTRI[r.attributeName])continue;if(r.type==="childList"&&[...r.addedNodes,...r.removedNodes].every(n=>n.classList&&n.classList.contains("cpm-rotella213")))continue;a.fatto=true;break;}
      if(a.fatto)fine(el);}});
    oss.observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true});};
  document.addEventListener("click",e=>{
    if(!e.isTrusted)return;const el=e.target&&e.target.closest?e.target.closest(SEL):null;if(!el||spento(el))return;
    if(attese.has(el)){e.stopImmediatePropagation();e.preventDefault();try{window.__CPM_DOPPIO213=(window.__CPM_DOPPIO213|0)+1;}catch(_e){}return;}
    const a={t:performance.now(),fatto:false,ov:null};attese.set(el,a);guarda();
    a.tt=setTimeout(()=>fine(el),Math.max(TETTO213,GUARDIA213));
    if(el.hasAttribute("data-pesante213")){
      a.dif=true;e.stopImmediatePropagation();e.preventDefault();rotella(el);prec219(el,1,TETTO213,true);/* [giro 219] la scena 3D cede il passo finche' l'azione non e' partita */
      requestAnimationFrame(()=>setTimeout(()=>{try{el.click();}catch(_e){}molla219();a.dif=false;/* il click di ritorno non e' «vero»: questo strato lo lascia passare */setTimeout(()=>fine(el),0);},0));
      return;
    }
    a.tr=setTimeout(()=>rotella(el),ROTELLA213);
    if(e.isTrusted)prec219(el,1,TETTO213,false);/* [giro 219] anche la schermata che il clic apre passa prima del disegno 3D */
  },true);
})();
/* [giro 400 · PO-575] IL CARATTERE DI SISTEMA INGRANDITO. Chi sul telefono ha il testo di sistema al 130% o al 200% riceve dal browser
   tutti i corpi moltiplicati (anche quelli scritti in px): misurato dal guardiano testo-grande-400, a 200% i titoli delle schede
   richiudibili (Card con `momento`, src/11) finivano in «…» e la nota accanto (flex-shrink 0) ci passava sopra, e le voci della
   barra di navigazione (flex 1 1 auto, min-width 0) si accavallavano. Qui si MISURA il
   moltiplicatore con un campione nascosto da 100 px (ResizeObserver: se l'utente cambia il carattere, il campione cambia taglia e la
   classe si aggiorna da sola) e con >= 1,15 la radice prende `cpm-tg400`: solo allora il titolo va a capo invece di tagliarsi e la nota
   si restringe. A 100% nessuna regola cambia (griglia-mobile e design-system misurano lo stesso disegno). Il gioco ha anche il suo
   «Testo grande» nelle Opzioni (giro 234, token FS): e' un'altra cosa e non passa di qui. Rosso: window.__CPM_NO_G400. */
(function testoGrande400(){
  if(typeof window==='undefined'||typeof document==='undefined'||window.__CPM_NO_G400)return;
  try{
    const st=document.createElement('style');st.id='cpm-tg400';
    st.textContent='.cpm-tg400 .cpm-mom400{white-space:normal!important;overflow-wrap:anywhere}.cpm-tg400 .cpm-momn400{flex-shrink:1!important;min-width:0;text-align:right}'
      /* barra di navigazione: le voci tengono la larghezza del loro nome (a 200% si accavallavano: HOME·STAGIONE·CLUB…) e la barra scorre */
      +'.cpm-tg400 .cpm-nav-tabs{overflow-x:auto}.cpm-tg400 .cpm-nav-tabs>button{flex-shrink:0!important;min-width:auto!important;padding-left:8px!important;padding-right:8px!important}'
      /* [giro 494] testata della partita (giro 475, arrivata dopo la base del giro 400): barra alta 60, punteggio e tasti in quadrati da
         28 px FISSI. A 200% il punteggio (24 -> 48 px) usciva di 8 px dal suo riquadro e copriva il minuto (37%), «1,5×» usciva di 16 px
         dal tasto. Con il testo ingrandito le tre misure diventano minime: la barra e i riquadri crescono col testo. A 100% invariato. */
      +'.cpm-tg400 [data-cpm="barra"]{height:auto!important;min-height:60px;padding-top:4px!important;padding-bottom:4px!important}'
      +'.cpm-tg400 [data-cpm="risultato-v2"]{height:auto!important;min-height:28px}'
      +'.cpm-tg400 .cpm-t475{width:auto!important;height:auto!important;min-width:28px;min-height:28px;padding:2px 4px!important}'
      /* [giro 494] titolo dell'highlight (interlinea 1,05, al massimo 2 righe): provocato su 191 situations a 430 px, a 130% 70 titoli
         su 123 sbordavano di 2 px (l'emoji non sta in 1,05 righe), a 200% tutti e 123; a 360 px i piu' lunghi chiedono 5 righe. Col testo
         ingrandito il titolo non ha tetto di righe: interlinea 1,2, intero. Sonda misura-494 (anche scelte sullo schermo e non coperte). */
      +'.cpm-tg400 [data-cpm="titolo-hl-v2"]{line-height:1.2!important;display:block!important;-webkit-line-clamp:unset!important;overflow:visible!important}';
    document.head.appendChild(st);
    const box=document.createElement('div');box.setAttribute('aria-hidden','true');
    box.style.cssText='position:fixed;left:0;top:0;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none';
    const c=document.createElement('span');c.style.cssText='position:absolute;left:0;top:0;font-size:100px;line-height:1;white-space:nowrap';c.textContent='M';
    box.appendChild(c);document.body.appendChild(box);
    const leggi=()=>{const k=(parseFloat(getComputedStyle(c).fontSize)||100)/100;window.__CPM_TG400=k;document.documentElement.classList.toggle('cpm-tg400',k>=1.15);};
    leggi();
    if(typeof ResizeObserver!=='undefined')new ResizeObserver(leggi).observe(c);
    document.addEventListener('visibilitychange',leggi);
  }catch(_e){}
})();
ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(RootErrorBoundary,null,React.createElement(App)));
requestAnimationFrame(window._hide);
