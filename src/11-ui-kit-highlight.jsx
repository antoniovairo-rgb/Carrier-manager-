/* ========================================================================
 * KORWARD ELITE — frammento n° 11  (dei 21, numerati da 00 a 20)
 * src/11-ui-kit-highlight.jsx
 *
 * UI KIT · COSTANTI HIGHLIGHT 3D · BUFFER DI PARTITA
 *
 * I 20 componenti di base dell’interfaccia (Card, Btn, StatBar, OvrRing, Notif,
 * Sparkline, SectionHeader, Badge, MatchBadge, Meter, KpiTile, EmptyState, Skeleton,
 * Modal, BottomSheet, Tabs, Tooltip, DataTable, Bracket, Toast), le costanti
 * dell’highlight 3D (ATE3_*, HL_ZONE_3D, CELEBRATIONS, HL_ZONE_COL, INTENT_TITLE) e i
 * buffer di telemetria MATCH_TL / MATCH_EV.
 *
 * ----------------------------------------------------------------------
 * RIGHE DELL'ORIGINALE: 9280-11308   ·   2029 righe di 41427
 * La prima riga dopo questa intestazione è la riga 9280 di CARRIER-MANAGER-AV.html.
 * CONVERSIONE: riga N di questo file  =  riga N + 9254 del file generato.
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
   UI COMPONENTS  (light theme – req #1)
======================================== */
/* Card — refactor Ondata 1: default pinnati (radius 14 · pad "16px 18px" · TH.shadow) → zero regressione.
   Nuovi prop opt-in: elevation(1|2|3) · tone(win|draw|loss|primary|info|warn|neutral) · interactive · header/footer · density(tight|loose). ...rest → onClick ora arriva al div (fix riga Coppe 6.8.1). */
const _CARD_TONE={win:["winBg","winBd"],draw:["drawBg","drawBd"],loss:["lossBg","lossBd"],primary:["primaryTint","primaryBorder"],info:["bgBlue","bdBlue"],warn:["bgAmber","bdAmber"],neutral:["surface2","divider"]};
/* [G10 · 22/09, rilievo PO «ancora tanti box molto lunghi, farei accordion o altre soluzioni a te piu'
   congeniali» + «la schermata e' ancora lunghissima»] IL MOMENTO E' UNA FISARMONICA.
   MISURATO (griglia mobile, tabella «dove stanno i pixel»): la Dashboard e' alta 2718 px = 2,97 schermate
   del telefono del PO, e OTTO riquadri narrativi — storia, mondo fuori, vita privata, procuratore,
   progetto del club, sponsor, Primavera, «adesso guardano te» — ne occupano 1399, cioe' il 51 %. Sono
   tutti aperti insieme, uno sotto l'altro, e nessuno di loro e' l'azione della settimana.
   Con `momento="titolo"` il riquadro si presenta CHIUSO: una riga da 40 px col suo titolo e la freccia,
   e il contenuto (testo e bottoni) arriva al tocco. Niente e' nascosto: e' a un dito di distanza, che e'
   esattamente quello che il PO ha chiesto. La riga chiusa resta sopra i 44 px di bersaglio tattile
   (padding compreso) e porta `aria-expanded`, cosi' la fisarmonica esiste anche per chi non vede. */
/* [7.999.173 PO-066, giro 68] una fisarmonica della home ripeteva il proprio titolo: «La tua storia» in testa e, aperta, l'occhiello
   maiuscolo «LA TUA STORIA» come primo figlio (idem «Il progetto del club»). Se il primo figlio e' un <div> di solo testo UGUALE al
   momento (senza maiuscole/spazi), non si mostra: il titolo c'e' gia'. Gli occhielli che aggiungono un dato (settimana, stagione)
   restano. Rosso __CPM_NO_DUP068. Guardiano tests/visual/home-066.mjs, controllo D1. */
const dup068On=()=>!(typeof window!=='undefined'&&window.__CPM_NO_DUP068);/* i doppioni con markup diverso si spengono a mano col medesimo rosso */
const _senzaDoppione068=(children,momento)=>{
  if(typeof momento!=="string"||(typeof window!=='undefined'&&window.__CPM_NO_DUP068))return children;
  const _k=React.Children.toArray(children);const _f=_k[0];const _n=t=>String(t).trim().replace(/\s+/g," ").toLowerCase();
  if(_f&&_f.type==="div"&&_f.props&&typeof _f.props.children==="string"&&_n(_f.props.children)===_n(momento))return _k.slice(1);
  return children;
};
const Card=({children,style={},border,bg,shadow=true,elevation,tone,interactive=false,header,footer,density,className="",momento,momentoAperto=false,momentoNota,momentoInk,...rest})=>{
  const [_ap,_setAp]=React.useState(!!momentoAperto);
  const el=elevation===3?TH.el3:elevation===2?TH.el2:elevation===1?TH.el1:(shadow?TH.shadow:"none");
  const t=tone&&_CARD_TONE[tone];
  /* [21/09 · direttiva PO: «riduci lo spazio dei box da tutte le schermate, devono essere piu' compatte.
     Non e' un sito ma un gioco manageriale»] LA DENSITA' E' UNA SCELTA DICHIARATA, NON UN'ABITUDINE.
     Le imbottiture scendono del ~30% in VERTICALE e del ~15% in ORIZZONTALE: il respiro laterale serve
     ancora alla leggibilita' della riga, quello verticale era aria. Stessa compressione sui ritmi fra i
     box (marginBottom 16→12 · 14→10 · 12→9 · 10→8). Il metro sono le tredici altezze della griglia
     mobile, e i difetti NON devono muoversi: comprimere fino a far toccare i bordi sarebbe barare
     sull'altezza pagando in leggibilita'. */
  const pad=density==="tight"?"7px 11px":density==="loose"?"14px 18px":"11px 15px";
  /* [giro 91 PO-296] PUNTO UNICO dello spazio fra riquadri: il margine inferiore che un chiamante da' a una Card (8-16 px, le 100 e passa Card impilate dell'app)
     e' lo spazio FRA due riquadri, e vale SP.box. Fuori da 8-16 (0, 4, 6 e i valori grandi di proposito) non si tocca; con __CPM_NO_SPAZIO296 resta il valore scritto dal chiamante. */
  const _mb296=style&&style.marginBottom,_st296=(typeof _mb296==="number"&&_mb296>=8&&_mb296<=16)?{...style,marginBottom:_sb(_mb296)}:style;
  const _padM=momento?(_ap?pad:"6px 12px"):pad;
  return(<div className={(interactive?"cpm-int ":"")+className} style={{background:bg||(t?TH[t[0]]:TH.card),border:`1px solid ${border||(t?TH[t[1]]:TH.cardBorder)}`,borderRadius:_g110(25)?RAD.lg/* [giro 110 G180-25] le tavole dicono 14-24 px per i riquadri: il riquadro-carta era a 12 (17 riquadri su 28 a 360, 25 su 38 sul PC), pillole e tasti piccoli restano a 6-8 */:RAD.md,padding:_padM,boxShadow:el,..._st296}} {...rest}>
    {momento!=null&&(
      <button type="button" onClick={()=>_setAp(v=>!v)} aria-expanded={_ap} className="cpm-focus cpm-t40 cpm-t40h"
        style={{display:"flex",alignItems:"center",gap:8,width:"100%",minHeight:_tocco292()?44:(_mouse110()?36:32),padding:"3px 0",background:"transparent",border:"none",cursor:"pointer",fontFamily:"inherit",fontSize:FS.body/* [G10] il corpo si DICHIARA: un `button` non eredita la taglia del testo, la prende dal browser (13,333 px di ripiego) — e una riga di fisarmonica che dipende dal ripiego non e' nel sistema */,color:momentoInk||"inherit"/* [G10] l'inchiostro della riga chiusa lo dichiara il chiamante: questi riquadri hanno fondi scuri, e `inherit` avrebbe portato il testo della pagina (scuro) su un fondo scuro */,textAlign:"left"}}>
        <span className="cpm-mom400"/* [giro 400] col carattere di sistema ingrandito va a capo invece di tagliarsi (src/19, testoGrande400) */ style={{flex:1,minWidth:0,fontSize:FS.body,fontWeight:800,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{momento}</span>
        {momentoNota&&!_ap?<span className="cpm-momn400" style={{fontSize:FS.small,opacity:.75,flexShrink:0}}>{momentoNota}</span>:null}
        <span aria-hidden style={{fontSize:FS.small,opacity:.7,flexShrink:0,transform:_ap?"rotate(90deg)":"none",transition:"transform .15s"/* [G10] la freccia e' quella di casa: le fisarmoniche gia' spedite (Record, Bacheca, Storico) usano il chevron, non il triangolo pieno */}}>›</span>
      </button>)}
    {momento!=null&&!_ap?null:(<>{header!=null&&<div style={{marginBottom:8}}>{header}</div>}{_senzaDoppione068(children,momento)}{footer!=null&&<div style={{marginTop:10}}>{footer}</div>}</>)}</div>);
};
/* [giro 235 · PO-458 / G195-11] UNA REGOLA SOLA PER IL TASTO PRINCIPALE, scritta partendo da PO-411 (il tasto del momento, giro 194):
   PIENO NEL COLORE DEL CLUB, scritta in carattere TV maiuscolo e nero-grassetto, l'inchiostro scelto dal contrasto (inkSu945, quindi
   i club chiari hanno il testo scuro). Due casi della stessa regola, non due stili:
     · il colore del club si confonde col fondo scuro della pagina (contrasto < 3:1, es. i neri #0f0f0f): il fondo resta il colore del
       club e un filo chiaro attorno ne disegna il bordo;
     · il tasto sta SOPRA un riquadro che e' gia' nel colore del club (la «Prossima» della Home, data-club106): il negativo crema,
       altrimenti il tasto sparirebbe nel suo riquadro.
   Senza club (menu iniziale, creazione, provino prima della firma) il tasto e' crema: e' il colore di marca del tema unico.
   _TP235.c lo scrive CareerApp a ogni disegno (il club del giocatore), App lo azzera fuori dalla carriera.
   Rosso __CPM_NO_G235: i quattro stili di prima (crema · bordeaux · verde · contorno oro). */
const _TP235={c:null};
function tasto235(suClub){
  const c=_TP235.c;
  if(!c||suClub||typeof c!=="string"||c[0]!=="#")return{bg:TINTE.testo,ink:TINTE.bg,bordo:"none"};
  const filo=_rap944(c,TINTE.bg)<3;
  return{bg:c,ink:inkSu945(c),bordo:filo?"1px solid "+TINTE.sec:"none"};}
const stileTasto235=(suClub)=>{const t=tasto235(suClub);return{background:t.bg,color:t.ink,border:t.bordo,fontFamily:FONT_TV,fontWeight:FW.black,textTransform:"uppercase",letterSpacing:"0.04em"};};
/* Btn — refactor Ondata 1: default 'md' == output attuale (pad "10px 18px" · minHeight 40 · fs 13).
   Nuovi prop opt-in: size(sm|md|lg) · icon · loading. .cpm-press → hover/active (nessun cambio a frame statico). */
const _BTN_SIZE={sm:{padding:"7px 12px",minHeight:36,fontSize:FS.small},md:{padding:"10px 18px",minHeight:40,fontSize:FS.body},lg:{padding:"13px 22px",minHeight:48,fontSize:FS.bodyLg}};
const Btn=({children,onClick,v="primary",disabled=false,style={},fw=false,size="md",icon,loading=false,className="",suClub=false,...rest})=>{
  if(_g235()&&v==="green")v="primary";/* [giro 235] «Fai girare il nome» era il quarto stile del tasto principale: ora e' il tasto principale */
  const vs={
    primary:{background:TINTE.testo,color:TINTE.bg,fontWeight:700},/* [PO-302 V2] il tasto principale e' chiaro su fondo scuro (#f4f1ea su #0d0f14, 17:1) */
    green:{background:TH.success,color:inkSu945(TH.success),fontWeight:700},/* [G8.6] il bianco su #16a34a fa 3,30:1: l'inchiostro lo sceglie il contrasto */
    secondary:{background:TINTE.tasto,color:TINTE.testo,border:"1px solid "+TINTE.tasto},/* [PO-302 V2] tasto secondario #262b37, testo 12,8:1 */
    success:{background:TH.bgGreen,color:TH.txGreen,border:"1px solid "+TH.bdGreen,fontWeight:700},/* [7.103.0] token semantici (theme-aware) al posto degli hex light hardcoded */
    danger:{background:TH.bgRed,color:TH.txRed,border:"1px solid "+TH.bdRed,fontWeight:700},
    outline:{background:"transparent",color:TH.brandText,border:"1px solid "+TH.primaryBorder,fontWeight:700},/* [G3.2 grafica] azione di marca ma NON primaria: una sola piena per vista */
    ghost:{background:"transparent",color:TH.faint,border:"1px solid "+TH.cardBorder},
    gold:{background:"linear-gradient(135deg,#f59e0b,#d97706)",color:"#fff",fontWeight:800},
    festa:{background:TH.festaGrad,color:TH.festaInk,fontWeight:FW.black,boxShadow:"0 8px 30px "+TH.festaGlow},/* [giro 23 PO-251 «Oro da festa»] SOLO momenti di trofeo (festa «CAMPIONI!», coppe): oro pieno, inchiostro scuro */
  };
  if(_g235())vs.primary={...stileTasto235(suClub),fontSize:Math.round((_BTN_SIZE[size]||_BTN_SIZE.md).fontSize*1.15),borderRadius:RAD.md};/* [giro 235] la regola unica; il carattere TV e' stretto: corpo +15% per la stessa lettura */
  const sz=_BTN_SIZE[size]||_BTN_SIZE.md;
  const isOff=disabled||loading;
  return<button data-suono={(v==="primary"||v==="green"||v==="gold"||v==="festa")?"conferma":undefined}/* [giro 172 PO-370] il tasto pieno della vista e' la conferma importante: l'unico che suona */ onClick={isOff?undefined:onClick} disabled={isOff} className={(isOff?"":"cpm-press ")+"cpm-focus "+className} style={{padding:sz.padding,minHeight:_tocco292()?Math.max(sz.minHeight||0,40):sz.minHeight,borderRadius:RAD.sm,border:"none",cursor:isOff?"not-allowed":"pointer",fontFamily:"inherit",fontSize:sz.fontSize,letterSpacing:.3,transition:"all .15s",opacity:isOff&&!loading?.4:1,width:fw?"100%":"auto",display:(icon||loading)?"inline-flex":undefined,alignItems:(icon||loading)?"center":undefined,justifyContent:(icon||loading)?"center":undefined,gap:(icon||loading)?6:undefined,...vs[v],...style}} {...rest}>{loading&&<span style={{width:13,height:13,border:"2px solid currentColor",borderTopColor:"transparent",borderRadius:"50%",display:"inline-block",animation:"spin .7s linear infinite",opacity:.85}}/>}{icon}{children}</button>;
};
/* [giro 290 · PO-549, decisione PO 17/11 + risposta 19/11 «dove vuoi basta che sia in unico punto per tutte le partite»] AVVISO DEI SALIENTI.
   Il tasto «Gioca solo i momenti salienti» resta in UN punto, la pre-partita (giro 246). Dove si preme «Gioca» PRIMA della pre-partita
   (finestra della settimana, card «Prossima» della home, convocazione e lobby della Nazionale, provino) c'e' solo questa riga che dice
   dove trovarlo: nessun secondo tasto, nessun cambio di percorso. Chi la mette la mostra solo dove la pre-partita che segue ha il tasto
   (stessa condizione del giro 246: giocatore non infortunato). Rosso __CPM_NO_G290 = com'era (nessuna riga). */
const AvvisoSalienti290=({style})=>{
  if(typeof window!=='undefined'&&(window.__CPM_NO_G290||window.__CPM_NO_G246||window.__CPM_NO_G243||window.__CPM_NO_G166))return null;
  return <div data-cpm="avviso-290" style={{fontSize:FS.small,color:TH.muted,lineHeight:1.4,textAlign:"center",overflowWrap:"anywhere",...(style||{})}}>{/* [giro 318 · PO-605] testo del PO; rosso __CPM_NO_G318 = il testo vecchio */}{typeof window!=='undefined'&&window.__CPM_NO_G318?"Nella pre-partita puoi giocare solo i momenti salienti":"Vuoi giocare solo i momenti salienti? Lo scegli nel pre-partita"}</div>;
};
/* [giro 929 · PO-714 pezzo 2] SUGGERIMENTI DEL PRIMO GIORNO. Tre nuvolette, una volta sola ciascuna, sul posto: alla prima partita
   (le due strade), al primo momento saliente (scegli l'azione: compare al calcio d'inizio, a partita in pausa, prima che una scena possa
   aprirsi: mai dentro l'highlight) e al primo avanzamento veloce (Simula o «Vai al prossimo momento»). Un tocco ovunque la chiude e la segna in
   player.suggerimenti929 (salvataggio, migrazione additiva in migratePlayer). Mai sopra il wizard d'apertura o un'altra finestra.
   Sul banco (?cpmtest=1) sono spente: le accende solo window.__CPM_TIP929 (il guardiano). Rosso __CPM_NO_G929 = nessun suggerimento. */
const _g929=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G929)&&(!_CPM_TEST||!!(typeof window!=='undefined'&&window.__CPM_TIP929));
const TESTI929={
  partita:{icona:"⚽",titolo:"Prima del calcio d'inizio: due strade",testo:"«Gioca la partita» te la fa vivere tutta: formazioni, ingresso in campo e campo 2D con la cronaca, che si ferma quando l'azione arriva a te. «Gioca solo i momenti salienti» salta il resto: giochi solo le tue azioni e la partita scorre veloce. Il risultato lo decide la stessa partita."},
  saliente:{icona:"🎯",titolo:"I tuoi momenti salienti",testo:"Quando l'azione arriva a te la scena passa in 3D e la partita si ferma: a volte puoi prima spostarti con le frecce, poi scegli la giocata coi tasti in basso. Riesce più spesso se è adatta ai tuoi attributi e al punto del campo in cui sei."},
  veloce:{icona:"⏩",titolo:"Hai poco tempo?",testo:"«Simula», accanto al tasto in cima, fa giocare da sola la partita di questa settimana e ti dà subito il risultato. In Home c'è anche «Vai al prossimo momento»: fa scorrere da solo le settimane di routine e si ferma sulle partite che contano, sulle scelte e sulle offerte. Lo puoi fermare quando vuoi."},
};
const Suggerimento929=({k,onChiudi,dentro=false,sopra=false})=>{/* sopra: la nuvoletta in alto, per lasciare visibili i tasti di cui parla */
  const t=TESTI929[k];if(!t)return null;
  return <div data-cpm="sugg929" data-sugg929={k} data-pausa417ok="" role="dialog" aria-label={t.titolo} onClick={onChiudi}
    style={{position:dentro?"absolute":"fixed",inset:0,zIndex:dentro?31:9990,background:"rgba(5,8,20,0.62)",display:"flex",alignItems:sopra?"flex-start":"flex-end",justifyContent:"center",padding:sopra?"calc(16px + env(safe-area-inset-top,0px)) 16px 16px":"16px 16px calc(24px + env(safe-area-inset-bottom,0px))",cursor:"pointer"}}>
    <div data-cpm="sugg929-nuvola" style={{width:"100%",maxWidth:380,background:TH.card,color:TH.text,border:"1px solid "+TH.cardBorder,borderRadius:RAD.lg,boxShadow:TH.shadow,padding:SP.lg,textAlign:"left"}}>
      <div style={{display:"flex",gap:SP.sm,alignItems:"center",marginBottom:SP.sm}}><span aria-hidden="true" style={{fontSize:FS.title,lineHeight:1}}>{t.icona}</span><b style={{fontSize:FS.bodyLg,fontWeight:FW.black,lineHeight:1.25}}>{t.titolo}</b></div>
      <div style={{fontSize:FS.body,lineHeight:1.5,color:TH.text}}>{t.testo}</div>
      <div data-cpm="sugg929-chiudi" style={{marginTop:SP.md,fontSize:FS.caption,fontWeight:FW.bold,color:TH.muted,textAlign:"center",letterSpacing:"0.04em"}}>Tocca per continuare</div>
    </div></div>;
};
/* [giro 531 · PO-728, foto PO 01/12 «evita Scroll»] LE FINESTRE-DIALOGO STANNO IN UNA SCHERMATA. Nel confronto col procuratore (e nel
   primo incontro, stesso impianto) le risposte erano tasti «lg» (13 px sopra e sotto, 71 px su due righe) e le parole avevano interlinea
   1,6: al telefono del PO (testo ~10% piu' grande del banco) l'ultima risposta toccava il bordo e la finestra scorreva. Stesso testo e
   meno aria: tasto-risposta 8 px sopra e sotto con interlinea 1,3 (tocco >= 44 px) e corpo FS.body come le parole, parole a interlinea 1,4, riquadro 8 px sopra e sotto, 4 px fra
   le battute e 8 px sotto la figurina; nel primo incontro le quattro ambizioni (brevi) su due colonne. La cornice (testa, corpo, piede) resta quella del ModalPannello. Rosso __CPM_NO_G531 = com'era. */
function _g531(){return !(typeof window!=='undefined'&&window.__CPM_NO_G531);}
const risposta531=()=>_g531()?{padding:`${SP.sm}px ${SP.lg}px`,minHeight:44,lineHeight:1.3,fontSize:FS.body}:{};/* corpo delle risposte = corpo delle parole del procuratore (FS.body) */
const parole531=()=>_g531()?1.4:1.6;
const riquadro531=()=>_g531()?`${SP.sm}px ${SP.lg}px`:`${SP.md}px ${SP.lg}px`;/* riquadro delle parole: 8 px sopra e sotto invece di 12 */
const testata531=m=>_g531()?SP.sm:m;/* aria fra la figurina e le parole */
const battuta531=()=>_g531()?SP.xs:SP.sm;
/* StatBar — refactor Ondata 1: default (ramp 80/65 · track TH.cardBorder · mb 8 · h 4) invariato.
   tone opt-in: 'attribute' = ramp NON allarmante · 'win'/'draw'/'loss'/... = colore semantico. */
const StatBar=({label,value,tone,track,height=4,mb=8})=>{
  const c=tone==="attribute"?(value>=75?TH.success:value>=55?TH.energy:value>=40?TH.warning:TH.danger)
        :(tone&&TH[tone+"Fg"])?TH[tone+"Fg"]
        :(value>=80?TH.success:value>=65?TH.warning:TH.danger);
  return<div style={{marginBottom:mb}}><div style={{display:"flex",justifyContent:"space-between",fontSize:FS.caption,marginBottom:3}}><span style={{color:TH.muted,textTransform:"uppercase",letterSpacing:1}}>{label}</span><span className="cpm-num" style={{color:legCol944(c),fontWeight:700}}>{value}</span></div><div style={{height,background:track||TH.cardBorder,borderRadius:RAD.pill,overflow:"hidden"}}><div style={{height:"100%",width:`${value}%`,background:c,borderRadius:RAD.pill,transition:"width .5s"}}/></div></div>;
};
/* OvrRing — refactor Ondata 1: track → TH.track (light == #e2e8f0, pinnato) · label default 'OVR' (era 'LVL': errato per un calciatore). */
const OvrRing=({value,size=60,label="OVR"})=>{
  const c=value>=80?TH.success:value>=65?TH.warning:TH.danger;
  return<div style={{width:size,height:size,borderRadius:"50%",flexShrink:0,background:`conic-gradient(${c} ${value}%,${TH.track} 0)`,display:"flex",alignItems:"center",justifyContent:"center"}}><div style={{width:size-10,height:size-10,borderRadius:"50%",background:TH.card,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column"}}><div className="cpm-num" style={{fontSize:fsScala(Math.max(FS.caption,size*.27))/* [C4] pavimento 11 px */,fontWeight:900,color:legCol944(c),lineHeight:1}}>{value}</div><div style={{fontSize:FS.caption,color:TH.faint}}>{label}</div></div></div>;
};
/* [24/09 POC — commento PO sull'anteprima «i toast devono essere piu' carini»] IL TOAST DEL KIT: pannello chiaro con la
   striscia colorata a sinistra, l'emoji iniziale del messaggio in un bollino, testo in inchiostro della pagina; sta in BASSO
   sopra la barra di navigazione, cosi' non copre piu' la testata («Simulazione…» sopra il nome). Rosso __CPM_NO_TOAST23. */
const _NotifVecchio=({msg,color})=>msg?<div style={{position:"fixed",top:20,left:"50%",transform:"translateX(-50%)",background:TH.card,border:`2px solid ${color}`,color,padding:"10px 24px",borderRadius:40,fontSize:FS.body,fontWeight:700,zIndex:9999,letterSpacing:.4,pointerEvents:"none",boxShadow:`0 4px 24px ${color}33`}}>{msg}</div>:null;
const Notif=({msg,color,alto})=>{if(typeof window!=='undefined'&&window.__CPM_NO_TOAST23)return _NotifVecchio({msg,color});if(!msg)return null;
  const m=String(msg).match(/^\s*((?:\p{Extended_Pictographic}|\p{Emoji_Presentation})(?:\uFE0F|\u200D(?:\p{Extended_Pictographic}|\p{Emoji_Presentation}))*)\s*/u);const ic=m?m[1]:null,tx=m?String(msg).slice(m[0].length):String(msg);
  const c=(typeof legCol944==='function'?legCol944(color||TH.primary):(color||TH.primary));
  /* [24/09 POC] centrato da un contenitore flex a tutta larghezza: `cpm-rise` anima `transform` e cancellava il translateX(-50%) -> toast spostato a destra e tagliato (anteprima 04/05) */
  /* [giro 19 PO-247, collaudo 164 N4] con una finestra che tiene le risposte in basso (intervista) il toast sale in alto: in basso copriva la terza risposta. Rosso __CPM_NO_TOAST247 */
  return(<div style={{position:"fixed",left:0,right:0,...((alto&&!(typeof window!=='undefined'&&window.__CPM_NO_TOAST247))?{top:"calc(14px + env(safe-area-inset-top, 0px))"}:{bottom:"calc(96px + env(safe-area-inset-bottom, 0px))"}),zIndex:9999,pointerEvents:"none",display:"flex",justifyContent:"center",padding:"0 16px"}}><div data-cpm="toast23" role="status" className="cpm-rise" style={{
    display:"flex",alignItems:"center",gap:SP.sm,maxWidth:380,minWidth:0,background:TH.surface3,border:"1px solid "+TH.divider,borderLeft:"4px solid "+c,borderRadius:RAD.md,padding:"9px 14px 9px 10px",boxShadow:TH.el3}}>
    {ic&&<span style={{width:30,height:30,borderRadius:"50%",background:TH.surface2,display:"flex",alignItems:"center",justifyContent:"center",fontSize:FS.body,flexShrink:0}}>{ic}</span>}
    <span style={{fontSize:FS.small,fontWeight:FW.semibold,color:TH.text,lineHeight:1.35,minWidth:0,overflowWrap:"anywhere"}}>{tx}</span>
  </div></div>);};
/* [PO-302 · grafica V2, tappa 1] I MATTONI DELLA V2: numeri in carattere TV, anello conico, forma V/N/P, ritratto e
   figurina con cornice. Solo presentazione: leggono i dati gia' nel salvataggio, nessun campo nuovo.
   Cornice: il gioco non aveva una regola oro/argento per l'eroe; scelta prudente (consegna PO-302): ORO da OVR 85, ARGENTO sotto. */
const fsTV=(size,peso)=>({fontFamily:FONT_TV,fontWeight:peso||FW.black,fontSize:size,lineHeight:1,fontVariantNumeric:"tabular-nums"});
const corniceV2=(ovr)=>((+ovr||0)>=85?TINTE.oroCornice:TINTE.argCornice);
function AnelloV2({v,max=100,col,label,size=46}){
  const n=Math.round(+v||0),pct=Math.max(0,Math.min(100,Math.round(n/max*100))),ins=size-10;
  return(<div data-cpm="anello-v2" style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4,flexShrink:0}}>
    <div role="img" aria-label={(label||"")+": "+n} style={{width:size,height:size,borderRadius:"50%",background:`conic-gradient(${col} 0 ${pct}%, ${TINTE.anello} 0)`,display:"flex",alignItems:"center",justifyContent:"center"}}>
      <div className="cpm-num" style={{width:ins,height:ins,borderRadius:"50%",background:TINTE.sup,display:"flex",alignItems:"center",justifyContent:"center",...fsTV(FS.bodyLg,FW.bold),color:TINTE.testo}}>{n}</div></div>
    {label&&<span style={{fontSize:FS.caption,fontWeight:FW.semibold,letterSpacing:"0.08em",textTransform:"uppercase",color:TINTE.sec}}>{label}</span>}
  </div>);}
/* forma: le ultime partite come quadratini col segno V/N/P (inchiostro scuro su tinta chiara: >=7:1 su ognuna) */
function FormaV2({lista,lato=18}){
  const L=(lista||[]).slice(-5);if(!L.length)return null;
  const es=(m)=>m.won?["V","#4ade80"]:m.drew?["N","#e5e7eb"]:["P","#fca5a5"];
  return(<div data-cpm="forma-v2" role="img" aria-label={"Forma: "+L.map(m=>es(m)[0]).join(" ")} style={{display:"flex",gap:3}}>
    {L.map((m,i)=>{const e=es(m);const r=(m.homeScore!=null&&m.awayScore!=null)?(" "+m.homeScore+"-"+m.awayScore):"";
      return <span key={i} title={(m.opponent||"")+r} style={{width:lato,height:lato,borderRadius:RAD.xs,background:e[1],color:TINTE.bg,display:"inline-flex",alignItems:"center",justifyContent:"center",...fsTV(FS.caption,FW.bold)}}>{e[0]}</span>;})}
  </div>);}
/* il ritratto dell'eroe: lo stesso volto della testata (catalogo VOLTI23), ripiego sull'avatar disegnato */
function RitrattoV2({nome,avatarId,w,h}){
  const [,rif]=React.useReducer(x=>x+1,0);
  React.useEffect(()=>{try{if(VOLTI23.idx)return;VOLTI23.ascolta.add(rif);_caricaVolti23();return ()=>{VOLTI23.ascolta.delete(rif);};}catch(_e){}},[]);
  let url=null;try{url=voltoUrl("giocatore",nome);}catch(_e){url=null;}
  if(url)return <img src={url} alt="" width={w} height={h} loading="lazy" decoding="async" style={{width:w,height:h,objectFit:"cover",objectPosition:"50% 12%",display:"block",borderRadius:RAD.sm}}/>;
  return <div style={{width:w,height:h,display:"flex",alignItems:"flex-end",justifyContent:"center",overflow:"hidden"}}><AvatarSVG id={avatarId||0} size={Math.min(w,h)}/></div>;}
const _abbr3V2=(t,d)=>String(t||d||"").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^A-Za-z]/g,"").slice(0,3).toUpperCase()||d;
/* la figurina V2. piccola (home): OVR + ruolo. grande (Carriera › Profilo): OVR, ruolo, nazione, volto, cognome, sei attributi */
function FiguraV2({player,w=54,grande=false}){
  const p=player||{},ovr=Math.round(p.ovr||60),club=(p.club&&p.club.c)||"#8e1f33",ink=inkSu945(club);
  const ruolo=_abbr3V2(p.position,"ATT"),h=Math.round(w*1.4);
  const righe={backgroundImage:"repeating-linear-gradient(115deg, rgba(255,255,255,0.06) 0 14px, rgba(255,255,255,0) 14px 28px)"};
  if(!grande)return(
    <div data-cpm="figurina-v2" title={"OVR "+ovr} style={{width:w,height:h,borderRadius:RAD.sm,padding:2,background:corniceV2(ovr),flexShrink:0}}>
      <div style={{width:"100%",height:"100%",borderRadius:RAD.xs,background:club,...righe,color:ink,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"space-between",padding:"6px 0"}}>
        <span className="cpm-num" style={fsTV(FS.title,FW.black)}>{ovr}</span>
        <span style={{...fsTV(FS.caption,FW.bold),letterSpacing:"0.08em"}}>{ruolo}</span>
      </div></div>);
  const S=p.stats||{},cogn=String(p.name||"").trim().split(/\s+/).slice(-1)[0].toUpperCase();
  const att=[["tiro","TIR"],["passaggio","PAS"],["dribbling","DRI"],["velocità","VEL"],["fisico","FIS"],["tecnica","TEC"]];
  const lib=w-28,fsC=[24,20,17].find(z=>cogn.length*z*0.5<=lib)||FS.subhead;/* il cognome si restringe, non si taglia (Barlow Condensed ~0,5 em) */
  const naz=_abbr3V2(p.nation,"");
  /* [giro 199 · PO-409, foto PO «box rosso con figurina piu' piccolo, c'e' tanto spazio vuoto»] la figurina grande non ha piu'
     l'altezza fissa w*1,4: e' alta quanto il suo contenuto (riga OVR+volto, poi subito la fascia del nome), quindi niente fascia rossa
     vuota fra volto e nome. Rosso __CPM_NO_G199 = altezza fissa e fascia spinta in fondo (marginTop auto). */
  const _c199=!(typeof window!=='undefined'&&window.__CPM_NO_G199);
  return(
    <div data-cpm="figurina-v2-grande" data-g199={_c199?"compatta":"vecchia"} style={{width:w,height:_c199?"auto":h,borderRadius:RAD.xl,padding:4,background:corniceV2(ovr),boxShadow:"0 24px 48px rgba(0,0,0,0.55)",flexShrink:0}}>
      <div style={{position:"relative",width:"100%",height:"100%",borderRadius:RAD.lg,overflow:"hidden",background:club,...righe,color:ink,display:"flex",flexDirection:"column"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",padding:"14px 14px 0",gap:6}}>
          <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
            <span className="cpm-num" style={fsTV(w>=220?FS.displayLg:FS.display,FW.black)}>{ovr}</span>
            <span style={{...fsTV(FS.bodyLg,FW.bold),letterSpacing:"0.12em"}}>{ruolo}</span>
            {naz&&<span style={{marginTop:6,fontSize:FS.caption,fontWeight:FW.bold,background:"rgba(0,0,0,0.6)",color:"#ffffff",borderRadius:RAD.xs,padding:"2px 6px"}}>{naz}</span>}
          </div>
          <RitrattoV2 nome={p.name} avatarId={p.avatarId} w={Math.round(w*0.5)} h={Math.round(w*0.56)}/>
        </div>
        <div style={{marginTop:_c199?SP.md:"auto",background:"rgba(0,0,0,0.62)",color:"#ffffff",padding:"10px 14px 14px",display:"flex",flexDirection:"column",gap:8}}>
          <span style={{...fsTV(fsC,FW.black),letterSpacing:"0.06em",textAlign:"center",whiteSpace:"nowrap"}}>{cogn}</span>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,minmax(0,1fr))",rowGap:4,columnGap:6}}>
            {att.map(([k,a])=>(<span key={a} className="cpm-num" style={{display:"flex",justifyContent:"center",gap:5,...fsTV(FS.bodyLg,FW.bold)}}><span style={{fontWeight:FW.black}}>{Math.round(S[k]||0)}</span><span style={{fontWeight:FW.semibold,letterSpacing:"0.06em"}}>{a}</span></span>))}
          </div>
        </div>
      </div></div>);}
/* [PO-302 tappa 2] il titolo di scheda V2 (V2Stagione/V2Agente/V2Ufficio): occhiello maiuscolo, titolo in carattere TV, a destra un dato */
/* [giro 182 · PO-378 «nomi di squadra lunghi: SELEZIONE GRAN...»] FUNZIONE UNICA dei nomi di squadra dove lo spazio e' poco.
   Ordine deciso dal PO: (1) il nome INTERO se ci sta; (2) il nome abbreviato col dizionario (Selezione→Sel., Polisportiva→Pol.,
   Atletico→Atl., Sporting→Sp., Unione Sportiva→U.S., Associazione Calcio→A.C., Football Club→FC, Deportivo→Dep.; «Real» resta
   Real); (3) la sigla del club se ancora non ci sta. MAI i tre puntini su un nome di squadra: il testo si misura sul posto
   (scrollWidth contro clientWidth) e si scende di un gradino solo se il nome non ci sta davvero. Rosso __CPM_NO_G182_NOMI =
   il comportamento di prima (nome intero coi puntini). */
const _DIZ_SQUADRA182=[["Associazione Calcio","A.C."],["Unione Sportiva","U.S."],["Football Club","FC"],["Polisportiva","Pol."],["Selezione","Sel."],["Deportivo","Dep."],["Atletico","Atl."],["Sporting","Sp."]];
function abbreviaSquadra182(nome){let n=String(nome==null?"":nome);for(const[k,v]of _DIZ_SQUADRA182){n=n.replace(new RegExp("(^|[\\s(])"+k+"(?=$|[\\s),.])","gi"),(m,a)=>a+v);}return n;}
/* [giro 190 · PO-396/397] due gradini in piu' fra l'intero e la sigla, nello stesso ordine «dal piu' lungo al piu' corto»:
   (a) PO-396 «Primavera» si accorcia in «U19» (FC Nerazzurri Primavera → FC Nerazzurri U19) prima di ogni altra cosa;
   (b) PO-397 il NOME ABBREVIATO: cade la sigla societaria in testa (FC/AC/CF/AT…: 285 club su 295 cominciano cosi'),
       «FC Nerazzurri» → «Nerazzurri», «FC Nerazzurri U19» → «Nerazzurri U19», poi «Nerazzurri» da solo; la sigla del club resta l'ultimo gradino.
   Rossi: __CPM_NO_G190D toglie (a), __CPM_NO_G190E toglie (b). */
const _PREF_SOC190=/^(?:FC|AC|CF|AT|SC|SS|US|AS|U\.S\.|A\.C\.|A\.S\.)\s+(?=\S)/;
function _no211(){return typeof window!=='undefined'&&!!window.__CPM_NO_G211;}
function _no190(k){return typeof window!=='undefined'&&!!window["__CPM_NO_G190"+k];}
function candidatiSquadra182(team,fb){const n=String((team&&(team.n||team.name))||fb||"");const out=[n];const add=(x)=>{x=String(x||"").trim();if(x&&out.indexOf(x)<0)out.push(x);};
  const u19=_no190("D")?n:n.replace(/(^|\s)Primavera(?=$|\s)/g,"$1U19");add(u19);
  const ab=abbreviaSquadra182(u19);
  /* [giro 211 · PO-472] il NOME CORTO (senza la categoria) per i club senza sigla societaria in testa, fra il nome con la
     categoria e la sigla: «Manchester Rovers U19» → «Manchester Rovers» → «MCR» (esempio aggiornato al giro 251: era «Torino Athletic»,
     oggi «FC Zebre»). Coi club «FC …» il nome corto c'e' gia' («Nerazzurri»). Rosso __CPM_NO_G211 = scala di prima. */
  const g211=!_no211()&&!_PREF_SOC190.test(ab);const senzaCat=(x)=>{const y=x.replace(/\s+U19$/,"");return y!==x&&y.length>=3?y:"";};
  if(g211)add(senzaCat(u19));
  add(ab);
  if(g211)add(senzaCat(ab));
  if(!_no190("E")){const corto=ab.replace(_PREF_SOC190,"");if(corto!==ab){add(corto);const nudo=corto.replace(/\s+U19$/,"");if(nudo!==corto&&nudo.length>=3)add(nudo);}}
  /* [giro 296 PO-535] il NOME CORTO APPOSTA del club (tabella in src/02), ultimo gradino prima della sigla. `out.corto296` = il suo posto
     nella scala (-1 se il club non ne ha uno diverso dai gradini di prima). Rosso __CPM_NO_G296. */
  out.corto296=-1;try{const _c296=(typeof nomeCorto296==="function")?nomeCorto296({n:n}):"";if(_c296){add(_c296);out.corto296=out.indexOf(_c296);}}catch(_e296){}
  const sg=team&&(team.a||team.abbr);if(sg)add(sg);return out;}
function _no182nomi(){return typeof window!=='undefined'&&!!window.__CPM_NO_G182_NOMI;}
/* [giro 203 · PO-460] prop `adatta`: quando anche l'ULTIMO gradino (la sigla) non entra, il corpo del testo scende fino a
   ADATTA203_MIN px (il minimo della scala tipografica FS) invece di farsi tagliare. Usata solo dalla barra della partita.
   Rosso __CPM_NO_G203 = come prima (sigla ritagliata). */
const ADATTA203_MIN=12;
/* [giro 783 · PO-1016] «NRZ NRZ»: il nome corto «Nerazzurri» (10 lettere) a 12 px entrava per 1 px di meno (54,4 contro 53,4 px a 375): la
   spaziatura fra le lettere (0,5 px × 10) e' l'eccesso. Quando il nome corto si stringe al minimo, la spaziatura va a 0 prima di cedere alla sigla.
   Rosso __CPM_NO_G783 = come prima. */
function _no783(){return typeof window!=='undefined'&&!!window.__CPM_NO_G783;}
function _no203(){return typeof window!=='undefined'&&!!window.__CPM_NO_G203;}
/* [giro 254 · rapporto 248 dubbio 6] «FC Lyon» usciva di 0,7 px dalla casella a 360 px: la casella e' larga 40,70 px, ma
   clientWidth e scrollWidth sono INTERI e arrotondano entrambi a 41 → il controllo «scrollWidth>clientWidth+0.5» non vedeva il
   taglio. Ora l'eccesso si misura sub-pixel: larghezza VERA del testo (Range) contro la casella vera (rettangolo meno padding e
   bordi). Rosso __CPM_NO_G254 = il controllo intero di prima. */
function _no254(){return typeof window!=='undefined'&&!!window.__CPM_NO_G254;}
function _ecc254(el){if(_no254())return{fuori:el.scrollWidth>el.clientWidth+0.5,box:el.clientWidth,testo:el.scrollWidth};
  try{const r=el.getBoundingClientRect();const cs=getComputedStyle(el);const pad=(parseFloat(cs.paddingLeft)||0)+(parseFloat(cs.paddingRight)||0)+(parseFloat(cs.borderLeftWidth)||0)+(parseFloat(cs.borderRightWidth)||0);
    const box=r.width-pad;const rg=document.createRange();rg.selectNodeContents(el);const testo=rg.getBoundingClientRect().width;
    return{fuori:testo>box+0.05,box,testo};}catch(_e){return{fuori:el.scrollWidth>el.clientWidth+0.5,box:el.clientWidth,testo:el.scrollWidth};}}
function NomeSquadra182({team,fb,testo,style={},as="div",cpm,adatta,...rest}){
  const cand=testo!=null?candidatiSquadra182({...(team||{}),n:testo},fb):candidatiSquadra182(team,fb);
  const key=cand.join("|");
  const[liv,setLiv]=useState(0);const ref=useRef(null);const[,setGiro]=useState(0);const dec=useRef(0);
  const[fs203,setFs203]=useState(0);/* 0 = corpo dello stile; >0 = corpo ridotto in px (solo con `adatta`) */
  const rosso=_no182nomi();const ad203=!!adatta&&!_no203();
  useEffect(()=>{setLiv(0);setFs203(0);},[key]);
  /* si scende di un gradino solo se il testo non ci sta; si ricorda quanto era largo il contenitore quando si e' scesi */
  (React.useLayoutEffect||useEffect)(()=>{if(rosso)return;const el=ref.current;if(!el)return;
    const e254=_ecc254(el);
    /* [giro 296 PO-535] con `adatta` (la striscia della partita) il NOME CORTO, prima di cedere il posto alla sigla, prova a stringere il
       corpo fino al minimo della scala (12 px), come gia' fa la sigla dal giro 203: «mai la sigla accanto allo stemma con la stessa
       sigla» finche' il nome corto ci sta. Se a 12 px non entra si scende alla sigla col corpo pieno. */
    if(e254.fuori&&ad203&&cand.corto296>=0&&liv===cand.corto296&&liv<cand.length-1){
      const cur=parseFloat(getComputedStyle(el).fontSize)||13;const nuovo=Math.max(ADATTA203_MIN,Math.floor(cur*e254.box/e254.testo*10)/10);
      if(nuovo<cur-0.05){if(!dec.current)dec.current=(el.parentElement&&el.parentElement.clientWidth)||0;setFs203(nuovo);return;}
      dec.current=(el.parentElement&&el.parentElement.clientWidth)||0;setFs203(0);setLiv(liv+1);return;}
    if(e254.fuori&&liv<cand.length-1){dec.current=(el.parentElement&&el.parentElement.clientWidth)||0;setLiv(liv+1);}
    else if(ad203&&liv>=cand.length-1&&e254.fuori){/* [giro 203] ultimo gradino che non entra: si riduce il corpo, mai sotto il minimo */
      const cur=parseFloat(getComputedStyle(el).fontSize)||13;const nuovo=Math.max(ADATTA203_MIN,Math.floor(cur*e254.box/e254.testo*10)/10);
      if(nuovo<cur-0.05){if(!dec.current)dec.current=(el.parentElement&&el.parentElement.clientWidth)||0;setFs203(nuovo);}}});
  /* si risale al nome intero quando lo spazio CRESCE (contenitore piu' largo di quando si e' scesi, finestra, carattere caricato);
     si riscende se il testo non ci sta piu'. Mai su un restringimento causato dal proprio testo piu' corto: niente oscillazioni */
  useEffect(()=>{if(rosso)return;const el=ref.current;if(!el)return;
    const azzera=()=>{dec.current=0;setLiv(0);setFs203(0);setGiro(g=>g+1);};
    let w=window.innerWidth;const onR=()=>{if(Math.abs(window.innerWidth-w)>0.5){w=window.innerWidth;azzera();}};window.addEventListener("resize",onR);
    let vivo=true;try{document.fonts&&document.fonts.ready&&document.fonts.ready.then(()=>{if(vivo)azzera();});}catch(_e){}
    /* [giro 332 · PO-620] il ResizeObserver gira DOPO il layout e PRIMA del disegno: un setState da qui finiva in un compito successivo,
       quindi il fotogramma veniva disegnato col nome intero tagliato e la scala scendeva solo dopo. MISURATO sul runner del treno
       45066026690 (412 px, «FC Biancocelesti Primavera» 142>75 px nella riga del salvataggio della Home, poi «Biancocelesti»): un lampo
       che il banco veloce non vedeva e un telefono lento si'. Ora la discesa si fa dentro il callback con flushSync: la scala arriva al
       gradino giusto prima che il fotogramma venga disegnato. Rosso window.__CPM_NO_G332 = come prima. */
    const _sub332=(f)=>{if(!(typeof window!=='undefined'&&window.__CPM_NO_G332)&&ReactDOM&&ReactDOM.flushSync){try{ReactDOM.flushSync(f);return;}catch(_e332){}}f();};
    let ro=null;if(typeof ResizeObserver!=="undefined"){ro=new ResizeObserver(()=>{const pe=el.parentElement;
      if(dec.current&&pe&&pe.clientWidth>dec.current+1){_sub332(azzera);return;}
      if(_ecc254(el).fuori)_sub332(()=>setGiro(g=>g+1));});ro.observe(el);if(el.parentElement)ro.observe(el.parentElement);}
    return()=>{vivo=false;window.removeEventListener("resize",onR);if(ro)ro.disconnect();};},[rosso]);
  const L=Math.min(liv,cand.length-1);
  const T=as;
  return(<T ref={ref} data-cpm={cpm||"nome-squadra-182"} data-nome182={L} data-intero182={cand[0]} data-cand182={key} data-corto296={cand.corto296>=0?cand[cand.corto296]:undefined} title={cand[0]} {...rest}
    data-corpo203={ad203&&fs203?fs203:undefined}
    style={{...style,...(ad203&&fs203?{fontSize:fs203}:{}),...(ad203&&fs203&&cand.corto296>=0&&L===cand.corto296&&!_no783()?{letterSpacing:0}:{}),overflow:"hidden",whiteSpace:"nowrap",textOverflow:rosso?"ellipsis":"clip",minWidth:0}}>{rosso?cand[0]:cand[L]}</T>);
}
if(typeof window!=='undefined'){window.__CPM_NOMI182={abbrevia:abbreviaSquadra182,candidati:candidatiSquadra182};}
/* [giro 190 · PO-380a · G181-01 «consiglio tagliato coi puntini: Nessun taglio in profondita':…»] UN TESTO DI FRASI INTERE.
   Si mostrano le frasi del testo dalla prima in poi, quante ne stanno in `righe` righe: mai una frase a meta', mai i tre puntini.
   Se nemmeno la prima frase ci sta, la prima frase va a capo per intero (il riquadro cresce, il testo resta leggibile). */
function FraseIntera190({testo,righe=2,style={},cpm}){
  const fr=String(testo||"").match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g)||[String(testo||"")];
  const parti=fr.map(x=>x.trim()).filter(Boolean);const key=parti.join("|");
  const[n,setN]=useState(parti.length);const ref=useRef(null);
  useEffect(()=>{setN(parti.length);},[key]);// eslint-disable-line
  (React.useLayoutEffect||useEffect)(()=>{const el=ref.current;if(!el)return;const lh=parseFloat(getComputedStyle(el).lineHeight)||16;
    if(el.scrollHeight>lh*righe+2&&n>1)setN(n-1);});
  return(<div ref={ref} data-cpm={cpm||"frase-intera-190"} data-frasi190={n+"/"+parti.length} style={{...style,whiteSpace:"normal",overflowWrap:"anywhere"}}>{parti.slice(0,Math.max(1,n)).join(" ")}</div>);}
function TitoloV2({occhiello,titolo,destra,cpm}){
  return(<div data-cpm={cpm||"titolo-v2"} style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",gap:"6px 12px",flexWrap:"wrap",padding:"2px 2px 0"}}>
    <div style={{display:"flex",flexDirection:"column",gap:2,minWidth:0}}>
      {occhiello&&<span style={{fontSize:FS.caption,fontWeight:FW.bold,letterSpacing:"0.14em",textTransform:"uppercase",color:TINTE.sec}}>{occhiello}</span>}
      <h2 style={{margin:0,...fsTV(FS.display,FW.bold),textTransform:"uppercase",letterSpacing:"0.02em",color:TINTE.testo,overflowWrap:"anywhere"}}>{titolo}</h2>
    </div>
    {destra||null}
  </div>);}
/* [PO-302 tappa 2b · V2Stagione] etichetta a blocchetto (CASA / FUORI / COPPA / competizione): maiuscolo spaziato sull'incasso, colore = significato */
function TagV2({t,c,cpm}){return(<span data-cpm={cpm||"tag-v2"} style={{display:"inline-flex",alignItems:"center",fontSize:FS.caption,fontWeight:FW.bold,letterSpacing:"0.1em",textTransform:"uppercase",lineHeight:1.3,padding:"2px 7px",borderRadius:RAD.xs,background:TH.surface2,color:c||TH.muted,whiteSpace:"nowrap"}}>{t}</span>);}
/* tacche d'intensita' (interesse di mercato, livello del trainer): n accese su tot, colore unico */
function TaccheV2({n,tot=3,col,label,w=14}){
  return(<span data-cpm="tacche-v2" role="img" aria-label={label||(n+" su "+tot)} style={{display:"inline-flex",gap:3,flexShrink:0}}>
    {Array.from({length:tot}).map((_,i)=><span key={i} style={{width:w,height:6,borderRadius:3,background:i<n?(col||TINTE.verde):TINTE.anello}}/>)}</span>);}
/* [giro 235 · PO-458 / G195-13, dentro PO-391 «popolarita' e fiducia a gradini, non a barra»] LA STESSA GRANDEZZA HA SEMPRE LA STESSA
   FORMA: fiducia del mister e popolarita' erano barre in Home e anelli in Club. Ora un solo disegno in tutte e due le schede: cinque
   gradini (tacche), la parola del gradino e il numero piccolo. Le soglie della fiducia sono quelle del giudizio «Allenatore» del Club
   (85/70/50/30: In crisi · In dubbio · Neutro · Fiducioso · Fiducia totale), cosi' tacche e parole non si contraddicono; la
   popolarita' sale per quinti (20/40/60/80). Rosso __CPM_NO_G235: barre in Home e anelli in Club. */
const GRADINI235={fiducia:{s:SOGLIE_FIDUCIA372/* [giro 372] la stessa sorgente dei testi del mister (src/08) */,p:["In crisi","In dubbio","Neutro","Fiducioso","Fiducia totale"],col:TINTE.verde},
  popolarita:{s:[20,40,60,80],p:["Poco conosciuto","Conosciuto","Apprezzato","Popolare","Idolo"],col:TINTE.oro}};
function GradiniV235({k,l,v}){
  const g=GRADINI235[k]||GRADINI235.fiducia;const x=Math.round(+v||0);const n=1+g.s.filter(t=>x>=t).length;
  return(<div data-gradini235={k} role="img" aria-label={l+": "+g.p[n-1]+", "+x+" su 100"} style={{background:TINTE.sup,border:"1px solid "+TINTE.bordo,borderRadius:RAD.lg,padding:"10px 12px",display:"flex",flexDirection:"column",gap:6,minWidth:0}}>
    <span style={{fontSize:FS.caption,fontWeight:FW.semibold,letterSpacing:"0.06em",textTransform:"uppercase",color:TINTE.sec}}>{l}</span>
    <span style={{display:"flex",gap:4}}>{[1,2,3,4,5].map(i=><span key={i} style={{flex:"1 1 0",height:8,borderRadius:RAD.xs,background:i<=n?g.col:TINTE.anello}}/>)}</span>
    <span style={{display:"flex",alignItems:"baseline",justifyContent:"space-between",gap:6}}><span style={{fontSize:FS.small,fontWeight:FW.bold,color:TINTE.testo}}>{g.p[n-1]}</span><span className="cpm-num" style={{fontSize:FS.caption,fontWeight:FW.semibold,color:TINTE.sec}}>{x}/100</span></span>
  </div>);}
/* Sprint 33 C4 — SVG Sparkline */
function Sparkline({data,color,width,height}){
  var w=width||100;var h=height||30;var c=legCol944(color||TH.primary);/* [7.944] la tinta si alza sul fondo scuro: qui il colore arriva dal club, non dalla palette */
  if(!data||data.length<2)return <svg width={w} height={h}></svg>;
  var mn=data[0];var mx=data[0];
  for(var i=1;i<data.length;i++){if(data[i]<mn)mn=data[i];if(data[i]>mx)mx=data[i];}
  var rng=mx-mn||1;
  var pts="";
  for(var j=0;j<data.length;j++){var px=Math.round(j/(data.length-1)*(w-6)+3);var py=Math.round(h-3-(data[j]-mn)/rng*(h-6));pts+=(j>0?" ":"")+px+","+py;}
  var lp=pts.split(" ").slice(-1)[0].split(",");
  /* [7.75.0 UI Kit] area sfumata + baseline tenue (look KpiTile del prototipo) — additivo, props invariati */
  var poly="3,"+(h-1)+" "+pts+" "+(w-3)+","+(h-1);
  return(
    <svg width={w} height={h} style={{overflow:"visible"}}>
      <line x1="3" y1={h-2.5} x2={w-3} y2={h-2.5} stroke={c} strokeWidth="1" opacity="0.12"/>
      <polygon points={poly} fill={c} fillOpacity="0.13" stroke="none"/>
      <polyline points={pts} fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx={lp[0]} cy={lp[1]} r="2.5" fill={c}/>
    </svg>
  );
}

/* ============================================================================
   DESIGN SYSTEM · PRIMITIVE LIBRARY (FASE 1 · Ondata 1)
   Componenti additivi, theme-aware, consumati dalle ondate 2-7. Nessun uso qui
   → zero regressione. Tutti leggono i token TH/FS/FW/SP/RAD/MO.
   ========================================================================== */

/* SectionHeader — intestazione di sezione unificata (retira il pattern "fontSize:FS.caption·uppercase·letterSpacing" ripetuto ~40×). */
function SectionHeader({children,icon,right,style={}}){
  return(<div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:SP.md,...style}}>
    <div style={{display:"flex",alignItems:"center",gap:6,fontSize:FS.caption,fontWeight:FW.bold,color:TH.faint,textTransform:"uppercase",letterSpacing:1.2}}>{icon&&<span style={{fontSize:FS.body}}>{icon}</span>}{children}</div>
    {right!=null&&<div>{right}</div>}
  </div>);
}

/* [G8.3 · direttiva PO 21/09 «se una schermata e' troppo lunga valuta se mettere degli accordion»]
   FISARMONICA — una sezione che si apre e si chiude.
   IL NUMERO CHE L'HA CHIESTA. La griglia mobile misura l'altezza dello scorritore vero
   (div.cpm-scroll, non il documento: il documento risponde sempre 915 px ed e' falso).
   A 412 px, in schermate da 915: Carriera · Profilo 3.394 px = 3,71 schermate ·
   Dashboard 2.704 = 2,96 · Club 2.341 = 2,56. Le altre cinque stanno in una schermata sola.
   REGOLE, perche' un accordion mal fatto nasconde il gioco invece di ordinarlo:
     · si chiude quello che si CONSULTA (albo, storico, record), mai quello che si USA;
     · il cappello dice sempre QUANTO c'e' dentro (il numero di voci), cosi' chiuso non mente;
     · la scelta del giocatore RESTA (safeLS per id) — riaprire la stessa sezione a ogni
       ingresso sarebbe peggio di non averla chiusa;
     · e' un <button> vero con aria-expanded: chi naviga da tastiera o con la voce lo trova;
     · corpo del cappello >= FS.caption (11 px, il pavimento dichiarato) e colori dai token,
       cosi' non apre un buco nel contrasto misurato dalla griglia. */
/* [giro 235 · PO-457 / G195-09] IL PROFILO IN CINQUE GRUPPI. Venti fisarmoniche in fila, con nomi che si confondevano («Statistiche» e
   «Statistiche carriera», «Record di carriera» e «Record personali», tre voci di premi) e due parole inglesi («Milestone», «Achievement»),
   diventano cinque gruppi con nomi chiari: Numeri · Premi e traguardi · Storia · Persone · Contratto e attributi. Il GRUPPO e' la sola
   cosa che si apre e si chiude (stesse regole della Fisarmonica: e' un <button> con aria-expanded, il cappello dice quante sezioni ha,
   la scelta resta per id); dentro, ogni vecchia fisarmonica diventa una SEZIONE fissa col suo titolo (role heading, livello 3) e il
   nome nuovo di NOMI235. Un gruppo senza sezioni (carriera giovane) non si disegna. Rosso __CPM_NO_G235: le venti fisarmoniche. */
const GruppoCtx235=React.createContext(false);
const NOMI235={"profilo-statistiche":"Questa stagione","s24-statistiche-carriera":"Andamento negli anni","profilo-record":"Massimi di carriera",
  "s24-record-di-carriera":"Piazzamenti e titoli","profilo-trofei":"Bacheca dei trofei","s24-record-premi-personali":"Premi individuali",
  "profilo-corsa-premi":"Corsa ai premi della stagione","profilo-mvp-mese":"Migliore del mese","profilo-milestone":"Traguardi","profilo-achievement":"Imprese",
  "s24-modalita-sfida":"La tua sfida","profilo-biografia":"Biografia","profilo-timeline":"Stagione per stagione","profilo-diario":"Diario di carriera",
  "profilo-memoria":"Memoria della carriera","profilo-match-cuore":"Partita del cuore","s24-la-citta-ti-ricorda":"La città ti ricorda",
  "profilo-allenatori":"I tuoi allenatori","profilo-stampa":"La stampa","profilo-attributi":"Attributi","profilo-status-u18":(_g260()?"Stato Primavera":"Stato Under 18")/* [giro 260 · decisione PO D] */,
  "profilo-contratto":"Contratto"};
function GruppoProfilo235({id,titolo,nota,aperta=false,children}){
  const figli=React.Children.toArray(children).filter(Boolean);
  const _k="cpm-gr235-"+id;const _tutteAperte=(typeof window!=='undefined'&&window.__CPM_FIS_APERTE)||false;
  const[apr,setApr]=useState(()=>{try{if(_tutteAperte)return true;const v=safeLS.get(_k);return v==null?!!aperta:v==="1";}catch(_e){return !!aperta;}});
  const cambia=()=>{setApr(p=>{const n=!p;try{safeLS.set(_k,n?"1":"0");}catch(_e){}return n;});};
  if(!_g235())return <>{figli}</>;
  if(!figli.length)return null;
  return(
    <section data-gruppo235={titolo} aria-label={titolo} style={{display:"flex",flexDirection:"column"}}>
      <button onClick={cambia} aria-expanded={apr} className="cpm-press cpm-t40 cpm-t40h"
        style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"10px 13px",minHeight:_tocco292()?48:(_mouse110()?40:undefined),cursor:"pointer",
          background:TINTE.sup,border:"1px solid "+TINTE.bordo,borderRadius:apr?(RAD.lg+"px "+RAD.lg+"px 0 0"):(RAD.lg+"px"),fontFamily:"inherit",textAlign:"left"}}>
        <span style={{display:"flex",flexDirection:"column",gap:2,minWidth:0,flex:1}}>
          <span role="heading" aria-level={2} style={{...fsTV(FS.subhead,FW.bold),textTransform:"uppercase",letterSpacing:"0.04em",color:TINTE.testo}}>{titolo}</span>
          {nota&&<span style={{fontSize:FS.caption,color:TINTE.sec,lineHeight:1.3}}>{nota}</span>}
        </span>
        <span className="cpm-num" style={{fontSize:FS.caption,fontWeight:FW.bold,color:TINTE.sec,flexShrink:0}}>{figli.length===1?"1 sezione":figli.length+" sezioni"}</span>
        <span aria-hidden style={{fontSize:FS.subhead,color:TINTE.sec,lineHeight:1,transform:apr?"rotate(90deg)":"none",transition:"transform "+MO.fast+"ms"}}>&#8250;</span>
      </button>
      {apr&&<div style={{display:"flex",flexDirection:"column",gap:_sb(9),padding:"10px 8px 8px",border:"1px solid "+TINTE.bordo,borderTop:"none",borderRadius:"0 0 "+RAD.lg+"px "+RAD.lg+"px"}}>
        <GruppoCtx235.Provider value={true}>{figli}</GruppoCtx235.Provider></div>}
    </section>);
}
/* [giro 257 PO-496 seguito] il segno: «R» piccola a fianco del nome, posizione assoluta dove serve (le righe della Rosa non si allargano) */
function SegnoR257({abs=false,size=14,dc="rigorista257"/* [giro PUN] il riquadro «Tiratori» usa un altro data-cpm: la «R» della riga resta una sola */}){return <span data-cpm={dc} title="Rigorista" aria-label="Rigorista" style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:size,height:size,borderRadius:RAD.xs,background:TINTE.oro,color:TINTE.bg,fontSize:Math.round(size*0.72),fontWeight:FW.black,lineHeight:1,flexShrink:0,...(abs?{position:"absolute",top:-3,right:-3,boxShadow:"0 0 0 1px "+TINTE.bg}:{})}}>R</span>;}
/* [giro PUN] lo stesso pallino oro della R per il punizionista: «PU» (la «P» sola e' gia' il reparto dei portieri nella stessa riga) */
function SegnoPun({size=14,dc="punizionista"}){return <span data-cpm={dc} title="Punizioni" aria-label="Punizioni" style={{display:"inline-flex",alignItems:"center",justifyContent:"center",minWidth:size,height:size,padding:"0 2px",boxSizing:"border-box",borderRadius:RAD.xs,background:TINTE.oro,color:TINTE.bg,fontSize:Math.round(size*0.72),fontWeight:FW.black,lineHeight:1,flexShrink:0}}>PU</span>;}
/* [giro 299 PO-563, scelta PO «C e VC come la R» — rosso window.__CPM_NO_G299] lo stesso pallino della R (stessa altezza, stesso oro, stesso
   raggio): «C» il capitano, «VC» il vice. La sigla di due lettere allarga il pallino, non lo alza. */
function SegnoFascia299({sigla="C",size=14}){const vc=sigla==="VC";return <span data-cpm="fascia299" data-fascia={sigla} title={vc?"Vice-capitano":"Capitano"} aria-label={vc?"Vice-capitano":"Capitano"} style={{display:"inline-flex",alignItems:"center",justifyContent:"center",minWidth:size,height:size,padding:vc?"0 2px":0,boxSizing:"border-box",borderRadius:RAD.xs,background:TINTE.oro,color:TINTE.bg,fontSize:Math.round(size*0.72),fontWeight:FW.black,lineHeight:1,flexShrink:0}}>{sigla}</span>;}
/* [giro 299 PO-564 «angoli non arrotondati correttamente, fai un check su tutti i box» — rosso window.__CPM_NO_G299]
   REGOLA UNICA DEGLI ANGOLI DEI RIQUADRI (misurata dal censimento docs/sviluppo/giro299/CENSIMENTO-ANGOLI.md, guardiano rosa-angoli-299):
   1. un riquadro (Card, fisarmonica, sezione) ha raggio RAD.lg; un riquadro DENTRO un altro riquadro ha raggio <= quello del padre
      (sezione dentro un gruppo: RAD.md);
   2. TESTATA + CORPO attaccati sono un riquadro solo: la testata e' tonda sopra e squadrata sotto, il corpo squadrato sopra e tondo
      sotto, con lo STESSO raggio; il lato che si tocca e' squadrato da tutti e due e senza filo doppio;
   3. la regola 2 la applica la Fisarmonica al primo e all'ultimo figlio del corpo ([data-corpo299], CSS in src/19): chi la usa non
      deve piu' scrivere «0 0 6px 6px» sulla sua Card, e chi non l'aveva scritto (Rosa, Allenatore: la foto del PO) e' a posto lo stesso.
   Prima: testata RAD.xs (6) e corpo a volte 6 a volte 16 con gli angoli alti tondi sotto una testata squadrata. */
const RAGGI299={riquadro:RAD.lg,annidato:RAD.md};
const _g299=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G299);
function Fisarmonica({id,titolo,icona,quante,aperta=false,children,style={}}){
  const _gr235=React.useContext(GruppoCtx235)&&_g235();
  if(_gr235){/* [giro 235] dentro un gruppo del Profilo: sezione col nome nuovo. [giro 341 PO-618] si chiude dalla testata */
    const _suf=typeof titolo==="string"?((titolo.match(/\s\([^)]*\)$/)||[""])[0]):"";const t=NOMI235[id]?NOMI235[id]+_suf:titolo;/* «Achievement (4/34)» → «Imprese (4/34)» */
    const _k341="cpm-sez341-"+id;
    const[apr341,setApr341]=useState(()=>{try{if(typeof window!=='undefined'&&window.__CPM_FIS_APERTE)return true;const v=safeLS.get(_k341);return v==null?true:v==="1";}catch(_e){return true;}});
    if(_g341()){const _ra=_g299()?RAGGI299.annidato:RAD.xs;
      const cambia341=()=>{setApr341(p=>{const n=!p;try{safeLS.set(_k341,n?"1":"0");}catch(_e){}return n;});};
      return(
      <div data-sezione235={typeof t==="string"?t:id} data-sez341={id} style={{...style,marginBottom:0}}>
        <button onClick={cambia341} aria-expanded={apr341} className="cpm-press cpm-t40 cpm-t40h"
          style={{width:"100%",display:"flex",alignItems:"center",gap:8,padding:"7px 11px",minHeight:_tocco292()?44:(_mouse110()?36:undefined),cursor:"pointer",
            background:TH.card,border:"1px solid "+TH.cardBorder,borderRadius:apr341?(_ra+"px "+_ra+"px 0 0"):(_ra+"px"),
            borderBottom:apr341?"none":"1px solid "+TH.cardBorder,fontFamily:"inherit",textAlign:"left"}}>
          {icona&&<span style={{fontSize:FS.body,flexShrink:0}}>{icona}</span>}
          <span role="heading" aria-level={3} style={{fontSize:FS.caption,fontWeight:FW.bold,color:TH.text,textTransform:"uppercase",letterSpacing:1.2}}>{t}</span>
          {quante!=null&&<span className="cpm-num" style={{fontSize:FS.caption,fontWeight:FW.bold,color:TH.faint}}>{quante}</span>}
          <span aria-hidden data-freccia341="1" style={{marginLeft:"auto",fontSize:FS.body,color:TH.faint,lineHeight:1,
            transform:apr341?"rotate(90deg)":"none",transition:"transform "+MO.fast+"ms"}}>&#8250;</span>
        </button>
        {apr341&&<div data-corpo299={_g299()?"1":undefined} style={_g299()?{"--r299":_ra+"px"}:undefined}>{children}</div>}
      </div>);}
    return(
      <div data-sezione235={typeof t==="string"?t:id} style={{...style,marginBottom:0}}>
        <div style={{display:"flex",alignItems:"center",gap:8,padding:"7px 11px",background:TH.card,border:"1px solid "+TH.cardBorder,borderBottom:"none",borderRadius:(_g299()?RAGGI299.annidato:RAD.xs)+"px "+(_g299()?RAGGI299.annidato:RAD.xs)+"px 0 0"}}>
          {icona&&<span style={{fontSize:FS.body,flexShrink:0}}>{icona}</span>}
          <span role="heading" aria-level={3} style={{fontSize:FS.caption,fontWeight:FW.bold,color:TH.text,textTransform:"uppercase",letterSpacing:1.2}}>{t}</span>
          {quante!=null&&<span className="cpm-num" style={{fontSize:FS.caption,fontWeight:FW.bold,color:TH.faint}}>{quante}</span>}
        </div>
        <div data-corpo299={_g299()?"1":undefined} style={_g299()?{"--r299":RAGGI299.annidato+"px"}:undefined}>{children}</div>
      </div>);
  }
  const _k="cpm-fis-"+id;const _R299=_g299()?RAGGI299.riquadro:RAD.xs;
  /* [G8.5] UN METRO CHE NON GUARDA DENTRO PREMIA CHI NASCONDE. Misurato: chiudendo Rosa e
     Bacheca del Club i nodi sotto soglia di contrasto sono scesi da 49 a 17 — ventinove di
     quelli spariti erano difetti VERI, non risolti. Con `__CPM_FIS_APERTE` ogni fisarmonica
     nasce aperta: la griglia mobile misura allora il contenuto che il giocatore vede quando
     apre, e nascondere smette di far scendere il numero. Non e' una scorciatoia di collaudo:
     e' la condizione perche' la misura resti onesta man mano che le sezioni aumentano. */
  const _tutteAperte=(typeof window!=='undefined'&&window.__CPM_FIS_APERTE)||false;
  const[apr,setApr]=useState(()=>{try{if(_tutteAperte)return true;const v=safeLS.get(_k);return v==null?!!aperta:v==="1";}catch(_e){return !!aperta;}});
  const cambia=()=>{setApr(p=>{const n=!p;try{safeLS.set(_k,n?"1":"0");}catch(_e){}return n;});};
  return(
    <div data-cpm-fis="1" style={{marginBottom:_sb(SP.md),...style}}>{/* [giro 91 PO-296] data-cpm-fis: dentro una colonna flex con `gap` lo spazio lo da' il gap, non il margine (regola in src/19) */}
      <button onClick={cambia} aria-expanded={apr} className="cpm-press cpm-t40 cpm-t40h"
        style={{width:"100%",display:"flex",alignItems:"center",gap:8,padding:"7px 11px",minHeight:_tocco292()?44:(_mouse110()?36:undefined),cursor:"pointer",
          background:TH.card,border:"1px solid "+TH.cardBorder,borderRadius:apr?(_R299+"px "+_R299+"px 0 0"):(_R299+"px"),
          borderBottom:apr?"none":"1px solid "+TH.cardBorder,fontFamily:"inherit",textAlign:"left"}}>
        {icona&&<span style={{fontSize:FS.body,flexShrink:0}}>{icona}</span>}
        <span style={{fontSize:FS.caption,fontWeight:FW.bold,color:TH.text,textTransform:"uppercase",letterSpacing:1.2}}>{titolo}</span>
        {quante!=null&&<span className="cpm-num" style={{fontSize:FS.caption,fontWeight:FW.bold,color:TH.faint}}>{quante}</span>}
        <span aria-hidden style={{marginLeft:"auto",fontSize:FS.body,color:TH.faint,lineHeight:1,
          transform:apr?"rotate(90deg)":"none",transition:"transform "+MO.fast+"ms"}}>&#8250;</span>
      </button>
      {apr&&<div data-corpo299={_g299()?"1":undefined} style={_g299()?{"--r299":_R299+"px"}:undefined}>{children}</div>}
    </div>);
}

/* Badge / Chip — pill semantica. tone: neutral|primary|win|draw|loss|info|warn|gold|record|energy. */
const _BADGE_TONE={
  neutral:["surface2","muted","divider"],primary:["primaryTint","primary","primaryBorder"],
  win:["winBg","winFg","winBd"],draw:["drawBg","drawFg","drawBd"],loss:["lossBg","lossFg","lossBd"],
  info:["bgBlue","txBlue","bdBlue"],warn:["bgAmber","txAmber","bdAmber"],
  gold:["bgAmber","goldText","bdAmber"],record:["bgBlue","record","bdBlue"],energy:["bgBlue","energy","bdBlue"],
};
function Badge({children,tone="neutral",solid=false,icon,size="md",style={}}){
  const t=_BADGE_TONE[tone]||_BADGE_TONE.neutral;
  const sm=size==="sm";
  const base=solid?{background:TH[t[1]],color:"#fff",border:"none"}:{background:TH[t[0]],color:TH[t[1]],border:`1px solid ${TH[t[2]]}`};
  return(<span style={{display:"inline-flex",alignItems:"center",gap:4,padding:sm?"1px 7px":"3px 9px",borderRadius:RAD.pill,fontSize:FS.caption/* [C4] la variante piccola scendeva a 10: sotto il pavimento dichiarato. La densita' la fa il padding, non un corpo illeggibile. */,fontWeight:FW.bold,lineHeight:1.4,whiteSpace:"nowrap",...base,...style}}>{icon}{children}</span>);
}

/* MatchBadge — esito V/N/P unificato (vinta/pareggio/persa, [7.999.49 parte A]). r=result 'W'|'D'|'L' o won/drew. */
function MatchBadge({r,size=22,title}){
  const kind=r==="W"||r==="win"||r===true?"win":(r==="D"||r==="draw"?"draw":"loss");
  const letter=kind==="win"?"V":kind==="draw"?"N":"P"; // [7.999.49 parte A] vocabolario unico V/N/P (P = persa)
  const bg=kind==="win"?TH.winFg:kind==="draw"?TH.drawFg:TH.lossFg;
  return(<div title={title} className="cpm-num" style={{width:size,height:size,borderRadius:RAD.xs,background:bg,display:"inline-flex",alignItems:"center",justifyContent:"center",fontSize:fsScala(Math.max(FS.caption,size*.45))/* [C4] pavimento 11 px anche quando il quadratino e' piccolo */,fontWeight:FW.black,color:(typeof window!=='undefined'&&window.__CPM_NO_G218)?"#fff":TH.bg/* [giro 218] bianco su verde/giallo/rosso chiari del tema notte era 1,7-2,8:1: inchiostro scuro */,flexShrink:0}}>{letter}</div>);
}


/* Meter — barra 0-100 generica con tone semantica (base per attributi/indicatori, ramp non allarmante). */
function Meter({value,max=100,tone,color,height=6,track,label,right,mb=0,showValue=false}){
  const pct=Math.max(0,Math.min(100,(value/max)*100));
  const c=legCol944(color||(tone==="attribute"?(value>=75?TH.success:value>=55?TH.energy:value>=40?TH.warning:TH.danger):(tone&&TH[tone+"Fg"])?TH[tone+"Fg"]:TH.primary));/* [7.944] idem */
  return(<div style={{marginBottom:mb}}>
    {(label!=null||right!=null||showValue)&&<div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:4}}>
      {label!=null&&<span style={{fontSize:FS.caption,color:TH.muted,fontWeight:FW.medium}}>{label}</span>}
      {(right!=null||showValue)&&<span className="cpm-num" style={{fontSize:FS.small,fontWeight:FW.bold,color:legCol944(c)}}>{right!=null?right:Math.round(value)}</span>}
    </div>}
    <div style={{height,background:track||TH.track,borderRadius:RAD.pill,overflow:"hidden"}}><div style={{height:"100%",width:pct+"%",background:c,borderRadius:RAD.pill,transition:`width ${MO.slow}ms ${MO.easeOut}`}}/></div>
  </div>);
}

/* KpiTile — cella KPI (numero grande + label + delta/trend). Sostituisce i "numero in fila + barra 3px". */
function KpiTile({label,value,unit,icon,tone,delta,spark,sparkColor,sub,onClick,style={}}){
  const c=tone&&TH[tone+"Fg"]?TH[tone+"Fg"]:tone&&TH[tone]?TH[tone]:TH.text;
  const dUp=delta!=null&&delta>0,dDn=delta!=null&&delta<0;
  const dc=dUp?TH.growth:dDn?TH.regression:TH.muted;
  return(<div onClick={onClick} className={onClick?"cpm-int":""} style={{background:TH.card,border:`1px solid ${TH.cardBorder}`,borderRadius:RAD.lg,padding:SP.lg,cursor:onClick?"pointer":"default",display:"flex",flexDirection:"column",gap:2,...style}}>
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
      <span style={{fontSize:FS.caption,color:TH.muted,fontWeight:FW.medium,textTransform:"uppercase",letterSpacing:.6}}>{icon&&<span style={{marginRight:5}}>{icon}</span>}{label}</span>
      {delta!=null&&<span className="cpm-num" style={{fontSize:FS.caption,fontWeight:FW.bold,color:dc}}>{dUp?"▲":dDn?"▼":"■"} {Math.abs(delta)}</span>}
    </div>
    <div style={{display:"flex",alignItems:"baseline",gap:3}}>
      <span className="cpm-num" style={{fontSize:FS.display,fontWeight:FW.black,color:legCol944(c),lineHeight:1.05}}>{value}</span>
      {unit&&<span style={{fontSize:FS.small,color:TH.faint,fontWeight:FW.semibold}}>{unit}</span>}
    </div>
    {sub&&<span style={{fontSize:FS.caption,color:TH.faint}}>{sub}</span>}
    {spark&&spark.length>1&&<div style={{marginTop:4}}><Sparkline data={spark} color={sparkColor||c} width={110} height={26}/></div>}
  </div>);
}

/* EmptyState — stato vuoto coerente. */
function EmptyState({icon="📭",title,sub,action,style={}}){
  return(<div style={{textAlign:"center",padding:`${SP.xxxl}px ${SP.lg}px`,color:TH.faint,...style}}>
    <div style={{fontSize:34,marginBottom:SP.sm,opacity:.7}}>{icon}</div>
    {title&&<div style={{fontSize:FS.bodyLg,fontWeight:FW.bold,color:TH.muted,marginBottom:4}}>{title}</div>}
    {sub&&<div style={{fontSize:FS.small,lineHeight:1.5,maxWidth:320,margin:"0 auto"}}>{sub}</div>}
    {action&&<div style={{marginTop:SP.lg}}>{action}</div>}
  </div>);
}

/* Skeleton — placeholder shimmer unico (retira gli 8 shimmer artigianali). */
function Skeleton({w="100%",h=14,r=RAD.sm,style={}}){
  return(<div style={{width:w,height:h,borderRadius:r,background:`linear-gradient(90deg,${TH.surface2} 25%,${TH.divider} 37%,${TH.surface2} 63%)`,backgroundSize:"200% 100%",animation:`cpmShimmer 1.3s ${MO.easeStd} infinite`,...style}}/>);
}

/* Modal / Dialog — un unico scrim+pannello (retira 8+ backdrop ad-hoc). */
/* [7.999.161 PO-230 «tutte le finestre che compaiono in primo piano devono avere una grafica standard»] LA CORNICE DELLA
   FINESTRA E' UNA SOLA: quella del Modal. Le finestre che non passano dal Modal (impulsi PO-224, momento di carriera, tutorial,
   scelta in partita) prendono da qui fondo, bordo, raggio e ombra. Rosso __CPM_NO_FIN230 (ognuna torna alla sua grafica). */
const finestraStd=(T)=>{const t=T||TH;return{background:t.surface3,borderRadius:RAD.xl,boxShadow:t.el3||TH.el3,border:`1px solid ${t.divider}`};};/* [7.999.162 PO-230] T = tema (la scelta in partita usa TH_DARK): i valori vengono da QUI, non ripetuti a mano */
const finestraOn230=()=>!(typeof window!=='undefined'&&window.__CPM_NO_FIN230);
/* [7.999.162 PO-230, decisione PO 13/10 «la finestra standard e' il Modal del gioco»] IL PANNELLO DEL MODAL E' UN COMPONENTE: fondo chiaro,
   angoli arrotondati, UN SOLO titolo in testa (riga con filo sotto), contenuto, pulsanti d'azione in fondo (riga con filo sopra). Lo usano
   il Modal e le finestre degli impulsi della home (_pop224, via cardInFinestra230). cpm = data-cpm del pannello. */
/* [giro 26 PO-256, collaudo 169 D3] REGISTRO DEI MODALI APERTI: ogni ModalPannello (quindi ogni Modal e le finestre degli impulsi
   della home) si conta al montaggio e si scala allo smontaggio; chi ascolta (la coda dei toast di CareerApp) viene avvisato a ogni
   cambio. Principio: un toast non copre mai un Modal aperto, aspetta che si chiuda (come popup-224 e l'intervista PO-247).
   Solo presentazione: decide QUANDO si mostra un avviso, non cosa dice. Rosso __CPM_NO_TOAST256. */
const _modali256={n:0,ascolta:new Set()};
const modaleAperto256=()=>_modali256.n>0&&!(typeof window!=='undefined'&&window.__CPM_NO_TOAST256);
const _avvisaModali256=()=>{_modali256.ascolta.forEach(f=>{try{f(_modali256.n);}catch(_e){}});};
function ModalPannello({children,title,footer,onClose,dismissable=true,width=440,style={},cpm}){
  useEffect(()=>{_modali256.n++;_avvisaModali256();return()=>{_modali256.n=Math.max(0,_modali256.n-1);_avvisaModali256();};},[]);
  const g=_g234(),idT=React.useMemo(()=>"fin234-"+Math.random().toString(36).slice(2,8),[]);/* [giro 234 PO-459 · G195-06] ogni finestra del kit e' un dialog modale col suo titolo come nome (prima: 0 segnali di finestra aperta). Solo attributi. Rosso __CPM_NO_G234 */
  return(<div data-cpm={cpm} onClick={e=>e.stopPropagation()} {...(g?{role:"dialog","aria-modal":"true",...(title!=null?{"aria-labelledby":idT}:{"aria-label":"Finestra"})}:{})} className="cpm-rise cpm-pan150" style={{...finestraStd(),maxWidth:width,width:"100%",maxHeight:"90vh",overflow:"auto",...style}}>
      {title!=null&&<div data-cpm="finestra-testa" style={{padding:`${SP.lg}px ${SP.xl}px`,borderBottom:`1px solid ${TH.divider}`,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div data-cpm="finestra-titolo" id={g?idT:undefined} role={g?"heading":undefined} aria-level={g?2:undefined} style={{fontSize:FS.subhead,fontWeight:FW.bold,color:TH.text}}>{title}</div>
        {dismissable&&onClose&&<button onClick={onClose} aria-label={g?"Chiudi":undefined} className="cpm-press cpm-focus cpm-t40" style={{background:"none",border:"none",fontSize:FS.title,color:TH.faint,cursor:"pointer",lineHeight:1,padding:4,...(_tocco292()?{minWidth:44,minHeight:44}:{})}}>×</button>}
      </div>}
      <div data-cpm="finestra-corpo" style={{padding:`${SP.xl}px`}}>{children}</div>
      {footer!=null&&<div data-cpm="finestra-piede" style={{padding:`${SP.md}px ${SP.xl}px`,borderTop:`1px solid ${TH.divider}`,display:"flex",gap:SP.sm,justifyContent:"flex-end"}}>{footer}</div>}
    </div>);
}
/* z = livello dello scrim (le finestre-impulso stanno a 9997, sotto i dialoghi bloccanti); cpm/pannelloCpm = data-cpm di scrim e pannello. */
function Modal({open=true,onClose,children,title,footer,width=440,dismissable=true,style={},z=9998,cpm,pannelloCpm,foglio=false}){
  if(!open)return null;
  return(<div data-cpm={cpm} onClick={dismissable?onClose:undefined} className={"cpm-fade cpm-velo150"+(foglio&&_g114()?" cpm-foglio114":"")/* [giro 114 G184-06] sul telefono la finestra e' un foglio ancorato in basso (azioni sotto il pollice), centrata da 900 px */} style={{position:"fixed",inset:0,background:TH.scrim,zIndex:z,display:"flex",alignItems:"center",justifyContent:"center",padding:SP.lg}}>
    <ModalPannello title={title} footer={footer} onClose={onClose} dismissable={dismissable} width={width} style={style} cpm={pannelloCpm}>{children}</ModalPannello>
  </div>);
}
/* [7.999.162 PO-230, foto PO sulla 7.999.160: «La tua storia» in finestra mostrava il titolo con la freccia della fisarmonica e poi
   «LA TUA STORIA» dentro, con l'aspetto del riquadro della home] UNA CARD DELLA HOME IN FINESTRA DIVENTA UN MODAL. Si smonta la Card:
   titolo = il titolo della fisarmonica (momento) o, se manca, l'occhiello maiuscolo in testa (o il titolo in grassetto in testa); l'occhiello
   che ripete il titolo esce; la nota della fisarmonica («episodio 2 di 4») resta come riga piccola; l'ultimo figlio fatto di soli pulsanti
   va nel piede del Modal. Niente fisarmonica, niente freccia. Ritorna {title, body, footer}. Rosso __CPM_NO_MOD230 (in _pop224). */
const _isOcchiello230=(el)=>React.isValidElement(el)&&el.type==="div"&&!!el.props.style&&el.props.style.textTransform==="uppercase";
const _isTitoletto230=(el)=>React.isValidElement(el)&&el.type==="div"&&!!el.props.style&&(+el.props.style.fontWeight>=800)&&React.Children.toArray(el.props.children).every(c=>!React.isValidElement(c));
const _isAzioni230=(el)=>{if(!React.isValidElement(el))return false;if(el.type===Btn)return true;if(el.type!=="div")return false;const k=React.Children.toArray(el.props.children);return k.length>0&&k.every(c=>React.isValidElement(c)&&c.type===Btn);};
function cardInFinestra230(card){
  const P=card.props||{};let kids=React.Children.toArray(P.children);let title=null;
  if(P.momento!=null){title=P.momento;if(kids.length&&_isOcchiello230(kids[0]))kids=kids.slice(1);}
  else if(kids.length&&_isOcchiello230(kids[0])){title=kids[0].props.children;kids=kids.slice(1);}
  else if(kids.length&&_isTitoletto230(kids[0])){title=kids[0].props.children;kids=kids.slice(1);}
  let footer=null;
  if(kids.length&&_isAzioni230(kids[kids.length-1])){const a=kids[kids.length-1];kids=kids.slice(0,-1);
    footer=<div style={{flex:1,minWidth:0}}>{a.type===Btn?a:React.cloneElement(a,{style:{...(a.props.style||{}),marginBottom:0,marginTop:0}})}</div>;}
  if(kids.length){const u=kids[kids.length-1];if(React.isValidElement(u)&&u.props&&u.props.style)kids[kids.length-1]=React.cloneElement(u,{style:{...u.props.style,marginBottom:0}});}
  const body=<React.Fragment>{P.momentoNota?<div style={{fontSize:FS.caption,color:TH.muted,marginBottom:SP.sm}}>{P.momentoNota}</div>:null}{kids}</React.Fragment>;
  return{title,body,footer};
}

/* [7.992.0 PO «un po' sintetico, spiega cosa ci sara'»] ANTEPRIMA DI UNA SEZIONE NON ANCORA ATTIVA: invece di
   «Solo per giocatori pro» dice COSA arrivera', QUANDO e COME ci si arriva. voci:[{e,t,d}] · nota: riga finale. */
function AnteprimaSezione({icona,titolo,sotto,voci=[],nota}){
  return(<Card style={{padding:"16px 14px"}}><div data-cpm="anteprima-sezione">
    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
      <div style={{fontSize:FS.display,lineHeight:1}}>{icona}</div>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:FS.body,fontWeight:FW.bold,color:TH.text,textWrap:"balance"}}>{titolo}</div>
        {sotto&&<div className="cpm-leggi289" style={{fontSize:FS.caption,color:TH.muted,marginTop:2}}>{sotto}</div>}
      </div>
    </div>
    <div style={{display:"flex",flexDirection:"column",gap:8}}>
      {voci.map(function(v,i){return(<div key={i} style={{display:"flex",gap:9,alignItems:"flex-start",padding:"8px 10px",background:TH.surface2,borderRadius:RAD.sm}}>
        <span style={{fontSize:FS.bodyLg,lineHeight:1.2}}>{v.e}</span>
        <div style={{flex:1,minWidth:0}}><div style={{fontSize:FS.small,fontWeight:FW.bold,color:TH.text}}>{v.t}</div>
          <div className="cpm-leggi289" style={{fontSize:FS.caption,color:TH.muted,lineHeight:1.5}}>{v.d}</div></div></div>);})}
    </div>
    {nota&&<div style={{fontSize:FS.caption,color:TH.brandText,fontWeight:FW.semibold,marginTop:10}}>{nota}</div>}
  </div></Card>);
}

/* BottomSheet — foglio mobile (scrim + pannello dal basso). */
function BottomSheet({open=true,onClose,children,title,style={}}){
  if(!open)return null;
  return(<div onClick={onClose} className="cpm-fade" style={{position:"fixed",inset:0,background:TH.scrim,zIndex:9998,display:"flex",alignItems:"flex-end",justifyContent:"center"}}>
    <div onClick={e=>e.stopPropagation()} style={{background:TH.surface3,borderRadius:`${RAD.xl}px ${RAD.xl}px 0 0`,boxShadow:TH.el3,width:"100%",maxWidth:640,maxHeight:"88vh",overflow:"auto",animation:`cpmSheetUp ${MO.slow}ms ${MO.easeOut} both`,...style}}>
      <div style={{display:"flex",justifyContent:"center",padding:"8px 0 2px"}}><div style={{width:36,height:4,borderRadius:RAD.pill,background:TH.divider}}/></div>
      {title!=null&&<div style={{padding:`4px ${SP.xl}px ${SP.sm}px`,fontSize:FS.subhead,fontWeight:FW.bold,color:TH.text}}>{title}</div>}
      <div style={{padding:`${SP.sm}px ${SP.xl}px ${SP.xxl}px`}}>{children}</div>
    </div>
  </div>);
}

/* Tabs — segmented control coerente. items:[{id,label,icon}] · value · onChange. */
/* [giro 110 G180-20] col MOUSE (puntatore preciso) le righe-fisarmonica e le sottoschede stavano a 31-33 px: pavimento 36, come il tasto "sm" del kit. Rosso __CPM_NO_G110_20. */
function _mouse110(){try{return _g110(20)&&!!(window.matchMedia&&window.matchMedia("(pointer: fine)").matches&&!window.matchMedia("(pointer: coarse)").matches);}catch(_e){return false;}}
function Tabs({items=[],value,onChange,style={},size="md"}){
  const sm=size==="sm";
  const g=_g234();/* [giro 234 PO-455/459] la voce attiva si dichiara (aria-selected) e, col testo grande, l'icona va sopra la parola invece di tagliarla («📅Calendario −8»). Rosso __CPM_NO_G234 */
  return(<div className="cpm-tabs40" role={g?"tablist":undefined} style={{display:"flex",gap:4,background:TH.surface2,borderRadius:RAD.md,padding:3,...style}}>
    {items.map(it=>{const act=it.id===value;return(
      <button key={it.id} onClick={()=>onChange&&onChange(it.id)} {...(g?{role:"tab","aria-selected":act}:{})} className="cpm-focus" style={{flex:1,minWidth:0,minHeight:_mouse110()?36:undefined,padding:sm?"5px 8px":"7px 10px",borderRadius:RAD.sm,border:"none",cursor:"pointer",fontFamily:"inherit",fontSize:sm?FS.caption:FS.small,fontWeight:FW.bold,background:act?TH.card:"transparent",color:act?TH.brandText:TH.muted,boxShadow:act?TH.el1:"none",transition:`all ${MO.fast}ms ${MO.easeOut}`,display:"flex",alignItems:"center",justifyContent:"center",gap:5,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",...(g?{flexWrap:"wrap",rowGap:0,overflow:"visible",textOverflow:"clip"}:{})}}>{it.icon&&<span aria-hidden={g?"true":undefined}>{it.icon}</span>}{it.label}</button>);})}
  </div>);
}

/* Tooltip — hint su hover/focus (CSS-only, nessun JS di posizionamento). */
function Tooltip({children,text,style={}}){
  return(<span title={text} style={{cursor:"help",borderBottom:`1px dotted ${TH.faint}`,...style}}>{children}</span>);
}

/* DataTable — tabella coerente con zebra + evidenza riga. cols:[{key,label,w,align,render}] · rows · highlightRow(row,i)->bool. */
function DataTable({cols=[],rows=[],highlightRow,keyOf,compact=false,stickyFirst=false,style={}}){
  return(<div style={{overflowX:"auto",WebkitOverflowScrolling:"touch",...style}}>
    <table style={{width:"100%",borderCollapse:"collapse",fontSize:compact?FS.caption:FS.small}}>
      <thead><tr>{cols.map((c,ci)=>(<th key={c.key} style={{textAlign:c.align||"left",padding:compact?"6px 8px":"9px 10px",fontSize:FS.caption,fontWeight:FW.bold,color:TH.faint,textTransform:"uppercase",letterSpacing:.6,borderBottom:`2px solid ${TH.divider}`,width:c.w,position:stickyFirst&&ci===0?"sticky":undefined,left:stickyFirst&&ci===0?0:undefined,background:stickyFirst&&ci===0?TH.card:undefined,whiteSpace:"nowrap"}}>{c.label}</th>))}</tr></thead>
      <tbody>{rows.map((row,ri)=>{const hi=highlightRow&&highlightRow(row,ri);return(
        <tr key={keyOf?keyOf(row,ri):ri} style={{background:hi?TH.primaryTint:(ri%2?TH.surface2:"transparent")}}>
          {cols.map((c,ci)=>(<td key={c.key} className={typeof(row[c.key])==="number"?"cpm-num":undefined} style={{textAlign:c.align||"left",padding:compact?"6px 8px":"9px 10px",color:hi?TH.brandText:TH.text,fontWeight:hi?FW.bold:FW.regular,borderBottom:`1px solid ${TH.divider}`,position:stickyFirst&&ci===0?"sticky":undefined,left:stickyFirst&&ci===0?0:undefined,background:stickyFirst&&ci===0?(hi?TH.primaryTint:(ri%2?TH.surface2:TH.card)):undefined,whiteSpace:"nowrap"}}>{c.render?c.render(row,ri):row[c.key]}</td>))}
        </tr>);})}</tbody>
    </table>
  </div>);
}

/* Bracket — tabellone KO visivo. rounds:[{name,ties:[{home,away,hs,as,homeWon}]}]. */
function Bracket({rounds=[],style={}}){
  return(<div style={{display:"flex",gap:SP.md,overflowX:"auto",WebkitOverflowScrolling:"touch",paddingBottom:SP.sm,...style}}>
    {rounds.map((rd,i)=>(<div key={i} style={{display:"flex",flexDirection:"column",justifyContent:"space-around",gap:SP.sm,minWidth:150}}>
      <div style={{fontSize:FS.caption,fontWeight:FW.bold,color:TH.faint,textTransform:"uppercase",letterSpacing:.8,textAlign:"center",marginBottom:2}}>{rd.name}</div>
      {(rd.ties||[]).map((t,j)=>(<div key={j} style={{background:TH.card,border:`1px solid ${TH.cardBorder}`,borderRadius:RAD.sm,overflow:"hidden",boxShadow:TH.el1}}>
        {[[t.home,t.hs,t.homeWon],[t.away,t.as,t.homeWon===false]].map(([nm,sc,won],k)=>(
          <div key={k} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"6px 9px",borderBottom:k===0?`1px solid ${TH.divider}`:"none",background:won?TH.winBg:"transparent"}}>
            <span style={{fontSize:FS.small,fontWeight:won?FW.bold:FW.regular,color:won?TH.winFg:TH.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{nm||"—"}</span>
            {sc!=null&&<span className="cpm-num" style={{fontSize:FS.small,fontWeight:FW.bold,color:won?TH.winFg:TH.muted,marginLeft:8}}>{sc}</span>}
          </div>))}
      </div>))}
    </div>))}
  </div>);
}

/* Toast — notifica transitoria (stack gestito dal chiamante). tone semantica. */
function Toast({children,tone="info",icon,onClose,style={}}){
  const t=_BADGE_TONE[tone]||_BADGE_TONE.info;
  return(<div className="cpm-rise" style={{display:"flex",alignItems:"center",gap:8,background:TH.surface3,border:`1px solid ${TH[t[2]]}`,borderLeft:`3px solid ${TH[t[1]]}`,borderRadius:RAD.md,padding:"7px 12px",boxShadow:TH.el2,maxWidth:360,...style}}>
    {icon&&<span style={{fontSize:FS.bodyLg}}>{icon}</span>}
    <span style={{fontSize:FS.small,color:TH.text,fontWeight:FW.medium,flex:1,lineHeight:1.4}}>{children}</span>
    {onClose&&<button onClick={onClose} className="cpm-press" style={{background:"none",border:"none",color:TH.faint,fontSize:FS.bodyLg,cursor:"pointer",lineHeight:1}}>×</button>}
  </div>);
}

/* ========================================
   CROWD + STADIUM (Three.js)
======================================== */
// 5.45.0 (Sprint B — TIFOSI ANIMATI): la folla non è più una texture statica.
// Restituisce {tex, redraw}: redraw(now,goalSide,excite) RIDISEGNA il canvas ogni tick →
// bob continuo (movimento), e al gol chi tifa il marcatore ESULTA (salto+braccia su+sciarpa alzata),
// l'altra metà si DISPERA (si accascia). Seedato/deterministico (no Math.random → setup riproducibile).
/* CROWD 2.0 (§1/§2/§3/§4) — texture settore ad alta densità con LOD in-texture.
   spec: {key, homeHex, awayHex, width(unità mondo), fill, intensity, isAway, isMobile, seedKey,
          sector:{team,ultras,flags,scarves,banner,seated,families,wedge,vip}, wedgeFill}
   Il canvas è diviso in DUE bande: quella BASSA (anello inferiore, tifosi GRANDI e dettagliati = LOD2)
   e quella ALTA (anello superiore, figure piccole e semplificate = LOD3/4, più file e più fitte).
   Ritorna {texLow,texUp,texFull,redraw}: texLow/texUp campionano le rispettive bande via offset/repeat
   (stessa canvas → un solo redraw anima entrambi gli anelli). I posti vuoti mostrano il SEDILE di
   plastica nei colori del club di casa → l'affluenza si LEGGE dagli spalti (§6). */
function makeCrowdTex(spec){
  const q=CROWD_CFG.quality,S=spec.sector||{};
  const W=spec.isMobile?q.texWMobile:q.texW,H=q.texH;
  /* [giro 129 PO-330 «A sagome». Rosso __CPM_NO_FOLLA129 = la folla dipinta di prima] F129: la tela diventa una GRADINATA DI SOLI
     SEDILI, statica e disegnata una volta; le persone sono impostori 3D istanziati da buildFolla129 sugli stessi posti che
     questa funzione decide (riempimento per anello/fila, gruppi e vuoti 7.187, corridoi, spicchio ospiti, VIP, famiglie).
     Densita' «vera» = un posto ogni ~0,62u (x2,9 colonne, x1,35 file basse); «oggi» = la griglia di prima. */
  const F129=spec.f129||null,_dK129=F129?(F129.dens==="oggi"?1:2.9):1,_rK129=F129?(F129.dens==="oggi"?1:1.35):1;
  const c=document.createElement("canvas");c.width=W;c.height=H;
  const ctx=c.getContext("2d");
  const homeHex=spec.homeHex||"#2563eb",awayHex=spec.awayHex||"#dc2626";
  const fill=Math.max(0,Math.min(1,spec.fill==null?0.9:spec.fill));
  const inten=Math.max(0,Math.min(1,spec.intensity==null?0.6:spec.intensity));
  const SKINS=["#f5c5a3","#e8a870","#d9a06a","#c8956a","#a06a42","#8B5030","#7c4a1e","#5f3818"];
  const HAIRS=["#1a0800","#3d2000","#0f0f12","#c0c0c0","#d4a820","#8B4513","#5a3820","#986a38"];
  const CLOTHES=["#2b3a55","#7a2b2b","#2f5d3a","#4a3b6b","#8a6a2a","#28506b","#6b6f78","#a03a5a","#3a3f4a","#5a4030","#265f5a","#804a20","#b04828","#324b2e","#8a8f98","#c8c2b2"];
  const _shade=(hex,k)=>{const n=parseInt(hex.slice(1),16);const r=Math.min(255,((n>>16)&255)*k)|0,g=Math.min(255,((n>>8)&255)*k)|0,b=Math.min(255,(n&255)*k)|0;return"#"+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1);};
  const _mix=(h1,h2,t)=>{const a=parseInt(h1.slice(1),16),b=parseInt(h2.slice(1),16);const r=(((a>>16)&255)+((((b>>16)&255)-((a>>16)&255))*t))|0,g=(((a>>8)&255)+((((b>>8)&255)-((a>>8)&255))*t))|0,bl=((a&255)+(((b&255)-(a&255))*t))|0;return"#"+((1<<24)|(r<<16)|(g<<8)|bl).toString(16).slice(1);};
  // PRNG seedato per settore (chiave diversa per settore → MAI due settori fotocopia, §1)
  let _s=Math.abs(hashStr("crowd2_"+(spec.seedKey||spec.key||"x")))>>>0;
  const rnd=()=>{_s=(_s*1664525+1013904223)>>>0;return _s/4294967296;};
  // Geometria bande: alta = file 0..rowsUp-1 (fondo, piccole e fitte) · bassa = file grandi verso il campo
  const splitY=Math.round(H*(1-q.tierSplit));
  const colsLow=Math.max(26,Math.round((spec.width||100)*q.colsPerUnit*_dK129));
  const colsUp=F129?colsLow:Math.round(colsLow*1.3);/* [giro 129] in 3D la prospettiva la fa la camera: stesse colonne nei due anelli */
  const _rm92=Math.max(0.5,spec.rowsMul||1);// [5.92→6.2 CROWD-SCALE] file ∝ altezza reale del settore (anche <1 sugli impianti piccoli: tifoso-target costante)
  const rowsUp=Math.round(q.rowsUp*_rm92),rowsLow=Math.round(q.rowsLow*_rm92*_rK129);
  const uH=splitY/rowsUp,cWU=W/colsUp,cWL=W/colsLow;
  /* [6.2.0 CROWD-SCALE] scala prospettica PARAMETRICA su rowsLow: l array fisso da 6 file rendeva
     lw[r]=undefined per r>=6 → rH=NaN → le file extra del fix 5.92 erano INVISIBILI (anello basso
     inchiodato a 6 file giganti qualunque fosse rowsMul) */
  const lw=Array.from({length:rowsLow},(_,r)=>F129?1:1+(rowsLow<=1?0:r/(rowsLow-1))*0.66),lwSum=lw.reduce((a,b)=>a+b,0);
  // sedile vuoto: plastica nei colori del CLUB DI CASA (lo stadio è suo), desaturata
  const seatBase=F129?_shade(_mix(homeHex,"#3c424e",0.70),0.82):_mix(homeHex,"#5a6272",0.45);/* [giro 129] sedili meno rosati: col club rosso il 45% di tinta dava una gradinata rosa fra le sagome */
  const _grass46=!!spec.grass;/* [giro 46 PO-071] BORGO: il settore e' un terrapieno d'erba con la gente in piedi, non una gradinata a sedili */
  // VIP box (Tribuna Ovest): campata centrale della fila alta dell'anello inferiore
  const vipC0=S.vip?Math.floor(colsLow*0.40):-1,vipC1=S.vip?Math.ceil(colsLow*0.60):-1;
  const seats=[];
  /* [7.187.0 direttiva PO «compattezza realistica»] GRANA SPAZIALE: l'occupazione era un tiro di dado
     INDIPENDENTE per ogni posto → a metà riempimento tutto il settore diventava un "sale e pepe" uniforme,
     che è esattamente ciò che uno stadio vero NON è (la gente siede in GRUPPI, interi blocchi restano vuoti,
     alcuni settori sono chiusi). Qui un rumore a BASSA FREQUENZA per colonna (interpolato, seedato col settore)
     modula la probabilità mantenendo la MEDIA invariata: stessa affluenza, aspetto realistico. L'ampiezza è
     massima a stadio mezzo pieno e si annulla a stadio pieno (dove non c'è nulla da raggruppare). */
  const _clBW=6+((_s>>>5)%4);// larghezza del blocco (6-9 colonne), seedata per settore
  const _clN=Math.ceil(Math.max(colsUp,colsLow)/_clBW)+2;
  const _clA=new Array(_clN);for(let i=0;i<_clN;i++)_clA[i]=rnd();
  const _clAmp=1.10*Math.max(0,Math.min(1,(1-fill)))*Math.max(0,Math.min(1,(0.98-fill)/0.18));
  /* il rumore va indicizzato sulla POSIZIONE RELATIVA (u=cl/colonne), non sulla colonna grezza: i due anelli hanno
     un numero di colonne diverso (colsUp=1.3*colsLow) e con l'indice grezzo i blocchi risultavano SFALSATI tra
     anello alto e basso (vuoti a scaletta, mai visti in uno stadio). */
  const _clSpan=Math.max(colsUp,colsLow);
  const _clAt=(u)=>{const t=u*_clSpan/_clBW,i=t|0,f=t-i,a=_clA[i]||0.5,b=_clA[i+1]!=null?_clA[i+1]:a;return a+(b-a)*(f*f*(3-2*f));};
  /* [7.187.0] SCALINATE/VOMITORI: in ogni settore reale ci sono corridoi di servizio SEMPRE liberi che tagliano la
     gradinata dall'alto in basso. Indicizzati anch'essi su u → allineati tra i due anelli. La probabilità degli altri
     posti è compensata (÷(1-1/aisleN)) così il numero di spettatori non cambia. */
  const _aisleN=11+((_s>>>9)%5),_aisleOff=(_s>>>13)%_aisleN,_aisleComp=1/(1-1/_aisleN);
  const _isAisle=(u)=>((Math.round(u*_clSpan)|0)%_aisleN)===_aisleOff;
  /* [7.187.0 P1] la rampa di profondità (le prime file si riempiono per prime) era `fill*1.30-(1-depth)*0.42`:
     una rampa NON centrata, che in media toglieva spettatori (a fill 0.55 se ne vedevano ~0.47) → lo stadio 3D
     mostrava meno gente di quella ANNUNCIATA dalla MatchdayCard, e nemmeno un sold-out risultava pieno. Ora la
     rampa è a MEDIA NULLA attorno al fill: stessa pendenza (davanti pieno, fondo vuoto), conteggio onesto. */
  const _nUp=rowsUp*colsUp,_nLo=rowsLow*colsLow;
  const _dMean=(_nUp*0.225+_nLo*0.75)/Math.max(1,(_nUp+_nLo));
  /* CALORE per settore: in curva si sta IN PIEDI e si canta anche a stadio semivuoto; in tribuna ci si alza
     solo quando la partita scotta → la quota di seduti scende con l'intensità (la curva parte già bassa). */
  /* [giro 129] CONTEGGIO ONESTO (misurato: con la logica di prima un settore al fill 0,80 ne mostrava 0,65-0,71 dei posti
     non-corridoio). Due perdite: la catena dei gruppi ripartiva VUOTA a ogni fila e dopo ogni corridoio (deficit ~p·cK/(1-cK)
     posti per tratto), e la rampa di profondita' saturava a 1 sulle prime file buttando via massa. Solo a sagome: la catena
     parte dal suo stato stazionario e la rampa si sposta di un offset tarato (bisezione deterministica, nessun dado) perche'
     la media attesa sui posti veri (non corridoio, non VIP) sia il riempimento del settore. La folla di prima resta com'era. */
  const _calib129=(target,wedgeSide)=>{if(!F129)return 0;let lo=-1,hi=1;
    const _ev=(c)=>{let sum=0,cnt=0;
      const rowsDef=[];for(let r=0;r<rowsUp;r++)rowsDef.push(["up",r,colsUp]);for(let r=0;r<rowsLow;r++)rowsDef.push(["low",r,colsLow]);
      for(const [band,r,rc] of rowsDef){const depth=band==="up"?(r/Math.max(1,rowsUp-1))*0.45:0.5+(r/Math.max(1,rowsLow-1))*0.5;
        for(let cl=0;cl<rc;cl++){const _u=cl/Math.max(1,rc);if(_isAisle(_u))continue;
          if(band==="low"&&r===0&&cl>=vipC0&&cl<vipC1)continue;
          const inW=!!S.wedge&&cl<Math.round(rc*S.wedge);if(inW!==wedgeSide)continue;
          const b=Math.max(0,Math.min(1,target+(depth-_dMean)*0.85+c));
          sum+=Math.max(0,Math.min(1,b+(_clAt(_u)-0.5)*_clAmp));cnt++;}}
      return cnt?sum/cnt:target;};
    if(target<=0)return -1;if(target>=1)return 1;
    for(let i=0;i<22;i++){const mid=(lo+hi)/2;if(_ev(mid)<target)lo=mid;else hi=mid;}return (lo+hi)/2;};
  const _c129=_calib129(fill,false),_c129w=S.wedge?_calib129(Math.max(0,Math.min(1,spec.wedgeFill!=null?spec.wedgeFill:fill)),true):0;
  const _seatedBase=(S.seated!=null?S.seated:0.4);
  const _seatedP=Math.max(0.02,_seatedBase*(1-(spec.ultras?0.55:0.42)*inten));
  const pushRow=(band,r,rowCols,cW,rH,by)=>{
    const _ri129=band==="up"?r:rowsUp+r;
    let _prevOcc=false;/* [7.187.0 P3] stato della catena: azzerato a ogni FILA (i gruppi non scavalcano le file) */
    // riempimento per fila: l'anello BASSO si riempie per primo (le file davanti prima) → a bassa
    // affluenza restano gruppetti sparsi in basso e anello alto vuoto, come negli stadi veri (§6)
    const depth=band==="up"?(r/(rowsUp-1))*0.45:0.5+(r/(rowsLow-1))*0.5;
    const rowFill=Math.max(0,Math.min(1,fill+(depth-_dMean)*0.85+_c129));/* [7.187.0 P1] rampa centrata sul fill medio · [giro 129] +offset tarato (0 nella folla di prima) */
    let _fresh129=!!F129;
    const dk=0.55+0.50*depth;// profondità: fondo più scuro, fronte in piena luce
    for(let cl=0;cl<rowCols;cl++){
      const bx=cl*cW;
      const vip=band==="low"&&r===0&&cl>=vipC0&&cl<vipC1;
      // spicchio ospiti in Tribuna Est (§5): colonne adiacenti alla Curva Nord
      const inWedge=!!S.wedge&&cl<Math.round(rowCols*S.wedge);
      const _u=cl/Math.max(1,rowCols);
      const _wf=(spec.wedgeFill!=null?spec.wedgeFill:fill);
      const _base=inWedge?Math.max(0,Math.min(1,_wf+(depth-_dMean)*0.85+_c129w)):rowFill;
      let _p=Math.max(0,Math.min(1,(_base+(_clAt(_u)-0.5)*_clAmp)*(F129?1:_aisleComp)));/* blocchi pieni/vuoti + compensazione corridoi · [giro 129] a sagome i corridoi non sono posti: niente compensazione */
      if(_fresh129&&!vip&&!_isAisle(_u)){_prevOcc=rnd()<_p;_fresh129=false;}/* [giro 129] la catena parte dal suo stato stazionario */
      /* [7.187.0 P3] GRUPPI CONTIGUI: il dado indipendente per posto dava «sale e pepe» anche dentro i blocchi.
         Catena a 2 stati lungo la fila (si compra/abbona in gruppo, i vicini sono sempre gli stessi): la
         probabilità stazionaria resta ESATTAMENTE _p (nessun spettatore in più o in meno), cambia solo la
         DISPOSIZIONE — sequenze piene alternate a vuoti veri, come in una gradinata reale. */
      const _cK=(S.ultras?0.62:0.50);
      const _pc=_prevOcc?(_p+_cK*(1-_p)):(_p*(1-_cK));
      const occ=vip?true:(_isAisle(_u)?false:rnd()<_pc);
      _prevOcc=occ;if(F129&&_isAisle(_u))_fresh129=true;
      if(!occ){seats.push({empty:true,aisle:!vip&&_isAisle(_u),bx,by,cW,rH,col:cl,ri:_ri129,band,seatCol:_shade(seatBase,(0.72+rnd()*0.2)*dk)});continue;}
      const isAwayFan=!spec.soloCasa314&&(spec.isAway||inWedge);/* [giro 314] nella serata nessun tifoso e' ospite */
      const teamCol=isAwayFan?awayHex:homeHex;
      const team=rnd()<(S.team!=null?S.team:0.6);
      const clBase=vip?"#23262e":(team?teamCol:CLOTHES[(rnd()*CLOTHES.length)|0]);
      const fam=!vip&&!!S.families&&rnd()<S.families;
      seats.push({empty:false,bx,by,cW,rH,col:cl,ri:_ri129,band,vip,fam,depth,dk,
        x:bx+cW/2+(rnd()-.5)*cW*0.22,
        isH:!isAwayFan,base:teamCol,
        cloth:_shade(clBase,(0.80+rnd()*0.44)*dk),
        skin:_shade(SKINS[(rnd()*SKINS.length)|0],dk),
        hair:rnd()<0.08?null:_shade(HAIRS[(rnd()*HAIRS.length)|0],dk),// 8% calvi
        beard:band==="low"&&rnd()<0.22,
        cap:!vip&&rnd()<0.15,capCol:_shade(CLOTHES[(rnd()*CLOTHES.length)|0],dk),
        seated:vip?true:rnd()<_seatedP,/* [7.187.0] calore: più la gara scotta, più gente in piedi (la curva quasi sempre) */
        clapP:rnd(),// propensione all'applauso (desincronizzata, §3)
        flag:!vip&&band==="low"&&team&&rnd()<((S.flags||0)*(0.5+inten*1.2)),
        scarf:!vip&&((team&&rnd()<((S.scarves||0)*(0.6+inten*0.8)))||(/snow|neve|cold|fredd/.test(spec.meteo23||"")&&rnd()<0.35)),
        /* [23/09 POC — domanda PO «il pubblico nello stadio e' migliorabile?»] IL PUBBLICO VIVE IL METEO: con la pioggia
           un terzo dei tifosi seduti e fuori dalle curve apre l'ombrello (colori veri, non del club). Rosso __CPM_NO_OMBRELLI23. */
        umb:!vip&&!(typeof window!=='undefined'&&window.__CPM_NO_OMBRELLI23)&&/rain|pioggia|storm|temporal|drizzle|thunder/.test(spec.meteo23||"")&&rnd()<(S.ultras?0.12:0.34),umbCol:["#1f2937","#0f3a6e","#7a1526","#1e5a3a","#3b3b3b","#6b4e16"][(rnd()*6)|0],
        ph:rnd()*6.28,sp:0.8+rnd()*0.6});
    }
  };
  for(let r=0;r<rowsUp;r++)pushRow("up",r,colsUp,cWU,uH,r*uH);
  {let by=splitY;for(let r=0;r<rowsLow;r++){const rH=(H-splitY)*lw[r]/lwSum;pushRow("low",r,colsLow,cWL,rH,by);by+=rH;}}
  // tre viste della stessa canvas: anello basso / anello alto / intera (per gli angoli)
  // mipmap ON (canvas POT): senza, la texture inclinata degenera in shimmering beige a distanza (alias sui texel pelle)
  if(F129){/* [giro 129] UNA texture per la tela (prima tre: texLow/texUp/texFull, tre caricamenti dello stesso disegno); le bande
       si scelgono con le UV del piano (mkTier), non con offset/repeat. Disegno UNA volta: sedili, ballatoio, box VIP, striscioni. */
    const gr=ctx.createLinearGradient(0,0,0,H);gr.addColorStop(0,_grass46?"#2a4423":"#0c0c18");gr.addColorStop(1,_grass46?"#3a5e2f":"#191926");
    ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);
    if(!_grass46){ctx.fillStyle="rgba(120,125,150,0.35)";ctx.fillRect(0,splitY-2,W,3);
      for(const s of seats){const{cW,rH}=s;ctx.fillStyle="#1d1d27";ctx.fillRect(s.bx+0.5,s.by+rH*0.70,cW-1,rH*0.30);
        ctx.fillStyle=s.empty?s.seatCol:_shade(seatBase,0.72*(0.55+0.5*(s.depth||0.5)));ctx.fillRect(s.bx+cW*0.16,s.by+rH*0.40,cW*0.68,rH*0.34);}}
    if(S.vip){ctx.fillStyle="rgba(14,18,30,0.42)";ctx.fillRect(vipC0*cWL,splitY,(vipC1-vipC0)*cWL,(H-splitY)*lw[0]/lwSum);
      ctx.strokeStyle="rgba(212,175,55,0.55)";ctx.lineWidth=2;ctx.strokeRect(vipC0*cWL+1,splitY+1,(vipC1-vipC0)*cWL-2,(H-splitY)*lw[0]/lwSum-2);}
    if(S.banner&&fill>0.45){const bh=13,by=H-bh;const segW=W/7;
      for(let i=0;i<7;i++){ctx.fillStyle=i%2?_shade(spec.isAway?awayHex:homeHex,0.55):(spec.isAway?awayHex:homeHex);ctx.fillRect(i*segW+3,by,segW-6,bh-2);}
      ctx.fillStyle="rgba(255,255,255,0.85)";for(let i=0;i<7;i++)ctx.fillRect(i*segW+segW*0.22,by+bh*0.38,segW*0.56,2);}
    const t1=new THREE.CanvasTexture(c);t1.wrapS=t1.wrapT=THREE.ClampToEdgeWrapping;t1.anisotropy=4;
    const _pssF=(spec.passion!=null?spec.passion:0.6);
    const _olaF=fill>=(CROWD_CFG.anim.olaMinFill-_pssF*0.14)&&inten>=(CROWD_CFG.anim.olaMinIntensity-_pssF*0.10);
    return {f129:true,tex:t1,texLow:t1,texUp:t1,texFull:t1,redraw:null,seats,W,H,splitY,tierSplit:q.tierSplit,colsLow,rowsUp,rowsLow,
      allowOla:_olaF,inten,isAway:!!spec.isAway,key:spec.key||"x",seedKey:spec.seedKey||spec.key||"x",fill,homeHex,awayHex};
  }
  const mkTex=(offY,repY)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.offset.y=offY;t.repeat.y=repY;t.anisotropy=4;return t;};
  const texLow=mkTex(0,q.tierSplit),texUp=mkTex(q.tierSplit,1-q.tierSplit),texFull=mkTex(0,1);
  const lighten=(hex,k)=>{const n=parseInt(hex.slice(1),16);let r=(n>>16)&255,g=(n>>8)&255,b=n&255;r=r+(255-r)*k|0;g=g+(255-g)*k|0;b=b+(255-b)*k|0;return"rgb("+r+","+g+","+b+")";};
  const _pssT=(spec.passion!=null?spec.passion:0.6);
  const allowOla=fill>=(CROWD_CFG.anim.olaMinFill-_pssT*0.14)&&inten>=(CROWD_CFG.anim.olaMinIntensity-_pssT*0.10);// §7: ola solo a stadio caldo · [7.187.0] una piazza calda la lancia anche con meno gente
  const redraw=(now,goalSide,excite)=>{
    const t=(now||0)*0.001,ex=Math.max(0,Math.min(1,excite||0)),gs=goalSide||0;
    const gr=ctx.createLinearGradient(0,0,0,H);gr.addColorStop(0,_grass46?"#2a4423":"#0c0c18");gr.addColorStop(1,_grass46?"#3a5e2f":"#191926");
    ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);
    if(!_grass46){ctx.fillStyle="rgba(120,125,150,0.35)";ctx.fillRect(0,splitY-2,W,3);}// ballatoio tra gli anelli
    const wf=((t*5)%(colsLow+10))-5;// fronte dell'OLA
    for(const s of seats){
      const{cW,rH}=s;
      // gradino/sedile: sempre disegnato; il posto vuoto mostra il SEDILE del club (affluenza leggibile)
      if(s.empty){if(_grass46)continue;ctx.fillStyle="#23232f";ctx.fillRect(s.bx+0.5,s.by+rH*0.70,cW-1,rH*0.30);
        ctx.fillStyle=s.seatCol;ctx.fillRect(s.bx+cW*0.18,s.by+rH*0.40,cW*0.64,rH*0.34);continue;}
      if(!_grass46){ctx.fillStyle="#2c2c3a";ctx.fillRect(s.bx+0.5,s.by+rH*0.70,cW-1,rH*0.30);}
      const cheer=ex>0&&gs!==0&&(s.isH===(gs>0)),desp=ex>0&&gs!==0&&(s.isH!==(gs>0));
      const ola=(cheer||desp||!allowOla||s.band==="up")?0:Math.max(0,1-Math.abs(s.col-wf)/2.4)*(1-ex);
      // applauso individuale desincronizzato (§3): occasioni/parate (eccitazione media), non tutti insieme
      const clap=!s.vip&&s.band==="low"&&ex>0.06&&ex<0.75&&gs===0&&s.clapP<0.55&&Math.sin(t*9+s.ph)>0.15;
      // micro-vita a riposo: ogni tanto QUALCUNO si alza/si risiede (mai in sincrono)
      const standUp=!s.vip&&s.seated&&(cheer||ola>0.4||(inten>0.3&&Math.sin(t*0.09*s.sp+s.ph*3.1)>0.965));
      const sit=s.seated&&!standUp;
      let dy,lift,armsUp,scarfUp,flagWave;
      if(s.vip){dy=0;lift=0;armsUp=false;scarfUp=false;flagWave=false;}
      else if(cheer){dy=-(0.5+0.5*Math.abs(Math.sin(t*8+s.ph)))*rH*0.75*ex;lift=0.55*ex;armsUp=ex>0.2;scarfUp=true;flagWave=true;}
      else if(desp){dy=rH*0.24*ex;lift=-0.5*ex;armsUp=false;scarfUp=false;flagWave=false;}
      else{dy=Math.sin(t*s.sp+s.ph)*rH*0.05-ola*rH*0.55;lift=ola*0.55;armsUp=ola>0.5||clap;scarfUp=ola>0.4||(inten>0.88&&Math.sin(t*0.6+s.ph)>0.55);flagWave=true;}
      if(sit)dy+=rH*0.16;// seduto: figura più bassa
      const y=s.by+rH*0.7+dy;
      const bodyCol=lift>0.01?lighten(s.cloth,Math.min(0.85,lift)):(lift<-0.01?"#202028":s.cloth);
      if(s.band==="up"){
        // ── LOD3/4 (anello alto): figure minime ma vive — corpo, testa, capelli nelle file più vicine
        ctx.fillStyle=bodyCol;ctx.fillRect(s.x-cW*0.30,y-rH*0.10,cW*0.60,rH*(sit?0.36:0.46));
        ctx.fillStyle=s.skin;ctx.fillRect(s.x-cW*0.16,y-rH*0.34,cW*0.32,rH*0.26);
        if(s.depth>0.18&&s.hair){ctx.fillStyle=s.hair;ctx.fillRect(s.x-cW*0.16,y-rH*0.38,cW*0.32,rH*0.12);}
        if(s.scarf&&scarfUp){ctx.fillStyle=s.base;ctx.fillRect(s.x-cW*0.34,y-rH*0.46,cW*0.68,rH*0.10);}
        continue;
      }
      // ── LOD2 (anello basso): tifoso dettagliato — corpo+spalle, testa, capelli/cappellino/barba, braccia, bandiera/sciarpa
      const bs=sit?0.80:1;// seduto: busto compresso
      ctx.fillStyle=bodyCol;
      ctx.fillRect(s.x-cW*0.32,y-rH*0.08*bs,cW*0.64,rH*0.44*bs);
      ctx.fillRect(s.x-cW*0.26,y-rH*0.14*bs,cW*0.52,rH*0.10);
      if(s.fam){// famiglia (§5 tribune): bimbo accanto, mezza figura con colori vivaci
        ctx.fillStyle=lighten(s.base,0.35);ctx.fillRect(s.x+cW*0.30,y+rH*0.06,cW*0.26,rH*0.22);
        ctx.fillStyle=s.skin;ctx.beginPath();ctx.arc(s.x+cW*0.43,y+rH*0.00,cW*0.11,0,Math.PI*2);ctx.fill();}
      ctx.fillStyle=s.skin;ctx.beginPath();ctx.arc(s.x,y-rH*0.22*bs,cW*0.22,0,Math.PI*2);ctx.fill();
      if(s.beard){ctx.fillStyle=_shade(s.hair||"#3d2000",0.8);ctx.fillRect(s.x-cW*0.13,y-rH*0.18*bs,cW*0.26,rH*0.09);}
      if(s.vip){ctx.fillStyle="#e8e8ee";ctx.fillRect(s.x-cW*0.07,y-rH*0.06,cW*0.14,rH*0.14);}// camicia VIP
      if(s.hair){ctx.fillStyle=s.hair;ctx.beginPath();ctx.arc(s.x,y-rH*0.30*bs,cW*0.22,Math.PI,Math.PI*2);ctx.fill();}
      if(s.cap){ctx.fillStyle=s.capCol;ctx.beginPath();ctx.arc(s.x,y-rH*0.31*bs,cW*0.23,Math.PI*1.02,Math.PI*1.98);ctx.fill();ctx.fillRect(s.x-cW*0.02,y-rH*0.33*bs,cW*0.28,rH*0.04);}
      if(s.umb){ctx.fillStyle=s.umbCol;ctx.beginPath();ctx.arc(s.x,y-rH*0.40*bs,cW*0.62,Math.PI,Math.PI*2);ctx.fill();ctx.fillStyle='rgba(255,255,255,0.18)';ctx.fillRect(s.x-cW*0.62,y-rH*0.40*bs-1,cW*1.24,1.2);}
      if(armsUp){ctx.strokeStyle=s.skin;ctx.lineWidth=Math.max(1.4,cW*0.13);ctx.beginPath();
        if(clap&&!(ola>0.5)){ctx.moveTo(s.x-cW*0.20,y-rH*0.02);ctx.lineTo(s.x-cW*0.10,y-rH*0.34);ctx.moveTo(s.x+cW*0.20,y-rH*0.02);ctx.lineTo(s.x+cW*0.10,y-rH*0.34);}// mani che si uniscono (applauso)
        else{ctx.moveTo(s.x-cW*0.20,y-rH*0.02);ctx.lineTo(s.x-cW*0.32,y-rH*0.56);ctx.moveTo(s.x+cW*0.20,y-rH*0.02);ctx.lineTo(s.x+cW*0.32,y-rH*0.56);}
        ctx.stroke();}
      if(s.flag){const fw=flagWave?Math.sin(t*2.6+s.ph)*cW*0.18:0;ctx.fillStyle="#cfcfe0";ctx.fillRect(s.x+cW*0.1,y-rH*(desp?0.6:0.95),1.8,rH*(desp?0.5:0.72));if(!desp){ctx.fillStyle=s.base;ctx.fillRect(s.x+cW*0.1+fw,y-rH*0.95,cW*0.5,rH*0.24);}}
      if(s.scarf){const sy=scarfUp?y-rH*0.5*Math.max(ex,ola,inten>0.88?0.5:0):y+rH*0.05;ctx.fillStyle=s.base;ctx.fillRect(s.x-cW*0.32,sy,cW*0.64,rH*0.11);}
    }
    // VIP box (Tribuna Ovest): vetrata scura con cornice — sopra i posti, prima dello striscione
    if(S.vip){ctx.fillStyle="rgba(14,18,30,0.42)";ctx.fillRect(vipC0*cWL,splitY,(vipC1-vipC0)*cWL,(H-splitY)*lw[0]/lwSum);
      ctx.strokeStyle="rgba(212,175,55,0.55)";ctx.lineWidth=2;ctx.strokeRect(vipC0*cWL+1,splitY+1,(vipC1-vipC0)*cWL-2,(H-splitY)*lw[0]/lwSum-2);}
    // STRISCIONI ultras (§5/§9): fascia sulla balaustra davanti alla prima fila, solo curva calda
    if(S.banner&&fill>0.45){const bh=13,by=H-bh;const segW=W/7;
      for(let i=0;i<7;i++){ctx.fillStyle=i%2?_shade(spec.isAway?awayHex:homeHex,0.55):(spec.isAway?awayHex:homeHex);
        ctx.fillRect(i*segW+3,by,segW-6,bh-2);}
      ctx.fillStyle="rgba(255,255,255,0.85)";for(let i=0;i<7;i++)ctx.fillRect(i*segW+segW*0.22,by+bh*0.38,segW*0.56,2);}
    texLow.needsUpdate=true;texUp.needsUpdate=true;texFull.needsUpdate=true;
  };
  redraw(0,0,0);// primo frame statico
  try{if(spec.cnt192)spec.cnt192.n+=seats.filter(x=>!x.empty).length;}catch(_e){}/* [giro 192] testimone: tifosi DIPINTI nella tela (la presentazione li vuole qui) */
  return {texLow,texUp,texFull,redraw};
}
if(typeof window!=='undefined')window.__CPM_makeCrowdTex=makeCrowdTex;// esposto per collaudo drawing-logic

/* ══════════ [giro 129 PO-330 «A sagome»] FOLLA A IMPOSTORI ══════════
   Un quadrato per tifoso, preso da un ATLANTE di persone disegnato qui dal codice (nessuna risorsa esterna): 32 varianti
   (adulti, sciarpa, bandiera, ombrello, bambini, VIP) x 4 pose (braccia giu' · braccia su · applauso · mani in testa).
   Due tele: COLORE (ombreggiatura in grigio dove si tinge, colori veri altrove) e MASCHERA (r maglia · g pelle · r+g capelli
   · b accessorio): maglia/pelle/capelli/accessorio si tingono PER ISTANZA, l'ombreggiatura resta. Il tifo (gol nostro/loro,
   applauso, ola, chi si alza) e' nel vertex shader, guidato da tre uniform: zero ridisegni, zero caricamenti in partita.
   I posti e chi ci siede vengono da makeCrowdTex (F129): questa funzione li porta soltanto nel mondo. */
/* [giro 499 PO-716] LA FORMA DELLA FOLLA: corpi 3D o sagome (giro 129). Una scelta leggibile, in quest'ordine:
   1. rosso del guardiano __CPM_NO_G499 -> sagome (la folla di prima);
   2. banco: window.__CPM_FOLLA499 = '3d'|'sagome';
   3. indirizzo ?folla=3d|sagome|auto (per il PO sul telefono: si ricorda in localStorage 'cpm-folla-forma'; 'auto' la cancella e
      dimentica anche il declassamento) — e ?fps=1 / ?fps=0 accende/spegne il contatore fps di collaudo (localStorage 'cpm-fps-collaudo',
      visibile negli highlight solo con gli strumenti del PO sbloccati: 7 tocchi su «Versione» in Opzioni, giro 471);
   4. localStorage 'cpm-folla-forma' = '3d' (FORZATA: niente declassamento) | 'sagome';
   5. automatico: corpi 3D, salvo che una partita li abbia gia' declassati (localStorage 'cpm-folla-decl'='1').
   `auto` dice se il declassamento in partita e' armato (src/12). */
const FPS_DECL499=22;/* [giro 499] soglia del declassamento automatico (fps dei fotogrammi 3D disegnati, due finestre di 5 s di fila) */
function formaFolla499(){
  const W=typeof window!=='undefined'?window:null;
  try{if(W&&W.__CPM_NO_G499)return {forma:"sagome",auto:false,da:"rosso"};}catch(_e){}
  try{if(W&&(W.__CPM_FOLLA499==="3d"||W.__CPM_FOLLA499==="sagome"))return {forma:W.__CPM_FOLLA499,auto:!!W.__CPM_FOLLA499_AUTO,da:"banco"};}catch(_e){}
  let p=null;try{p=localStorage.getItem('cpm-folla-forma');}catch(_e){}
  if(p==="3d"||p==="sagome")return {forma:p,auto:false,da:"scelta"};
  let d=null;try{d=localStorage.getItem('cpm-folla-decl');}catch(_e){}
  if(d==="1")return {forma:"sagome",auto:false,da:"declassata"};
  return {forma:"3d",auto:true,da:"automatica"};
}
(function(){try{if(typeof window==='undefined'||!window.location)return;const q=new URLSearchParams(window.location.search||"");
  const f=q.get('folla');if(f==="3d"||f==="sagome")localStorage.setItem('cpm-folla-forma',f);else if(f==="auto"){localStorage.removeItem('cpm-folla-forma');localStorage.removeItem('cpm-folla-decl');}
  const k=q.get('fps');if(k==="1")localStorage.setItem('cpm-fps-collaudo','1');else if(k==="0")localStorage.removeItem('cpm-fps-collaudo');
  /* il contatore e' uno strumento di collaudo: in pubblico si vede solo con gli strumenti del PO sbloccati (gesto del giro 471) */
  if(localStorage.getItem('cpm-fps-collaudo')==='1'&&((typeof _CPM_TEST!=='undefined'&&_CPM_TEST)||(typeof strumentiPO471==='function'&&strumentiPO471())))window.__CPM_SHOW_FPS=1;}catch(_e){}})();
let _F129_ATLAS=null;
function _folla129Atlas(){
  if(_F129_ATLAS)return _F129_ATLAS;
  const CW=64,CH=128,NV=32,NP=4,W=CW*NV,H=CH*NP;
  const cv=document.createElement("canvas");cv.width=W;cv.height=H;const x=cv.getContext("2d");
  const mk=document.createElement("canvas");mk.width=W;mk.height=H;const m=mk.getContext("2d");
  m.fillStyle="#000";m.fillRect(0,0,W,H);
  const SH="#ff0000",SK="#00ff00",HA="#ffff00",AU="#0000ff",BA="#000000";
  /* paint: stessa forma sulle due tele; sulla maschera il colore della regione (nero = colore vero, non si tinge) */
  const paint=(reg,fill,fn)=>{x.fillStyle=fill;x.beginPath();fn(x);x.fill();m.fillStyle=reg;m.beginPath();fn(m);m.fill();};
  const line=(reg,stroke,w,fn)=>{x.strokeStyle=stroke;x.lineWidth=w;x.lineCap="round";x.beginPath();fn(x);x.stroke();m.strokeStyle=reg;m.lineWidth=w;m.lineCap="round";m.beginPath();fn(m);m.stroke();};
  const ell=(cx,cy,rx,ry,a0,a1)=>c=>c.ellipse(cx,cy,rx,ry,0,a0==null?0:a0,a1==null?Math.PI*2:a1);
  const rect=(x0,y0,w,h)=>c=>c.rect(x0,y0,w,h);
  for(let v=0;v<NV;v++)for(let p=0;p<NP;p++){
    const ox=v*CW,oy=p*CH,cx=ox+CW/2;
    const kind=v>=30?"vip":v>=27?"child":v>=24?"umb":v>=22?"flag":v>=18?"scarf":"base";
    const capV=kind==="base"&&v>=14;
    const broad=0.86+((v*7)%5)*0.055,female=(v%4===1)&&kind!=="vip",beard=(v%5===3)&&kind!=="child",glasses=(v%6===4),hoodie=(v%7===5)&&kind==="base";
    x.save();m.save();x.beginPath();x.rect(ox,oy,CW,CH);x.clip();m.beginPath();m.rect(ox,oy,CW,CH);m.clip();
    if(kind==="child"){const k=0.66;x.translate(cx,oy+CH);x.scale(k,k);x.translate(-cx,-(oy+CH));m.translate(cx,oy+CH);m.scale(k,k);m.translate(-cx,-(oy+CH));}
    const shW=13.6*broad*(female?0.9:1),hipW=10.6*broad,headY=oy+22,hr=7.6,shY=oy+34;/* [giro 129, foto col CH38 accanto] proporzioni vere: spalle all'82% dell'altezza, anca al 52%, testa ~13% (prima busto lungo, gambe corte, testa al 17%) */
    /* gambe e scarpe: colore vero, tono medio (le scure si vedevano troppo dietro i sedili vuoti) */
    const _pc=["#3d4760","#34353d","#5a5446","#454a55","#2f3a52"][v%5];/* [giro 129] pantaloni vari e che SFUMANO nel colore del gradino: chiari e pieni si leggevano come barre */
    const gp=x.createLinearGradient(0,oy+72,0,oy+126);gp.addColorStop(0,_pc);gp.addColorStop(0.55,"#2a2b34");gp.addColorStop(1,"#1d1d27");
    paint(BA,gp,c=>{c.rect(cx-hipW+1,oy+70,hipW-2,52);c.rect(cx+1,oy+70,hipW-2,52);});
    paint(BA,"#1d1d27",c=>{c.rect(cx-hipW,oy+121,hipW,7);c.rect(cx+1,oy+121,hipW,7);});
    /* busto: trapezio spalle→fianchi, grigio ombreggiato (luce da sinistra) che si tinge col colore della maglia */
    const tg=x.createLinearGradient(cx-shW,0,cx+shW,0);tg.addColorStop(0,"#ececec");tg.addColorStop(0.55,"#cdcdcd");tg.addColorStop(1,"#959595");
    const torso=c=>{c.moveTo(cx-shW,shY+5);c.quadraticCurveTo(cx-shW,shY-1,cx-shW+6,shY-2);c.lineTo(cx+shW-6,shY-2);c.quadraticCurveTo(cx+shW,shY-1,cx+shW,shY+5);c.lineTo(cx+hipW,oy+72);c.lineTo(cx-hipW,oy+72);c.closePath();};
    paint(SH,tg,torso);
    x.fillStyle="rgba(0,0,0,0.16)";x.fillRect(cx-1,shY+3,2,30);
    if(kind==="vip"){paint(BA,"#e9e9ee",c=>{c.moveTo(cx-6,shY-2);c.lineTo(cx+6,shY-2);c.lineTo(cx,shY+16);c.closePath();});paint(BA,"#7a1f2b",c=>c.rect(cx-1.5,shY+1,3,14));}
    if(hoodie)paint(SH,"#bdbdbd",ell(cx,shY-1,11,5,Math.PI,Math.PI*2));
    /* braccia per posa: 0 giu' · 1 su · 2 applauso · 3 mani in testa */
    const flagV=kind==="flag",umbV=kind==="umb";
    const arm=(sd)=>{const sx=cx+sd*(shW-3),sy=shY+3;let ex,ey,hx,hy;
      if(umbV&&sd>0){ex=sx+sd*2;ey=shY+20;hx=cx+3;hy=shY+6;}
      else if(flagV&&sd>0){ex=sx+sd*6;ey=p===1?shY-14:shY+8;hx=cx+20;hy=p===1?oy+12:shY-4;}
      else if(p===1){ex=sx+sd*6;ey=shY-16;hx=sx+sd*5;hy=oy+6;}
      else if(p===2){ex=sx+sd*4;ey=shY+18;hx=cx+sd*2.5;hy=shY+2;}
      else if(p===3){ex=sx+sd*9;ey=headY-4;hx=cx+sd*6;hy=headY-9;}
      else{ex=sx+sd*3;ey=shY+18;hx=sx+sd*3;hy=oy+70;}
      line(SH,"#c4c4c4",7.5,c=>{c.moveTo(sx,sy);c.lineTo(ex,ey);});
      line(SK,"#c8c8c8",5.5,c=>{c.moveTo(ex,ey);c.lineTo(hx,hy);});
      paint(SK,"#d0d0d0",ell(hx,hy,3.4,3.4));};
    /* sciarpa al collo (prima delle braccia) */
    if(kind==="scarf"&&p!==1){paint(AU,"#dcdcdc",c=>c.rect(cx-shW+4,shY-4,(shW-4)*2,6));paint(AU,"#c8c8c8",c=>{c.rect(cx-7,shY+2,5,22);c.rect(cx+2,shY+2,5,18);});}
    /* collo e testa (ovale, orecchie), ombreggiati */
    paint(SK,"#bcbcbc",rect(cx-3.5,headY+6,7,shY-headY-5));
    const hg=x.createRadialGradient(cx-3,headY-3,2,cx,headY,hr+3);hg.addColorStop(0,"#ececec");hg.addColorStop(1,"#a8a8a8");
    paint(SK,hg,ell(cx,headY,hr*0.84,hr));
    paint(SK,"#b4b4b4",c=>{c.ellipse(cx-hr*0.84,headY+1,2.2,3,0,0,Math.PI*2);c.ellipse(cx+hr*0.84,headY+1,2.2,3,0,0,Math.PI*2);});
    /* tratti del volto, appena accennati */
    paint(BA,"rgba(28,20,16,0.85)",c=>{c.rect(cx-4.4,headY-0.5,2.4,1.8);c.rect(cx+2,headY-0.5,2.4,1.8);});
    if(p===1||p===3)paint(BA,"#4a1c1c",ell(cx,headY+5,2.6,2.2));else paint(BA,"#6a3a30",rect(cx-2.6,headY+5,5.2,1.2));
    if(glasses){x.strokeStyle="#111";x.lineWidth=1.1;x.strokeRect(cx-5.6,headY-2.2,4.4,3.4);x.strokeRect(cx+1.2,headY-2.2,4.4,3.4);}
    /* capelli (si tingono; con calvo il gioco li tinge col colore della pelle) / barba / cappellino */
    if(beard)paint(HA,"#9a9a9a",ell(cx,headY+4.5,hr*0.66,4.6,0,Math.PI));
    if(capV){paint(AU,"#cfcfcf",ell(cx,headY-3.2,hr*0.92,hr*0.72,Math.PI,Math.PI*2));paint(AU,"#a6a6a6",rect(cx-2,headY-4.6,hr+3,2.8));}
    else{paint(HA,"#b9b9b9",ell(cx,headY-2.4,hr*0.9,hr*0.82,Math.PI*1.02,Math.PI*1.98));
      if(female)paint(HA,"#adadad",c=>{c.rect(cx-hr*0.92,headY-3,3.6,16);c.rect(cx+hr*0.92-3.6,headY-3,3.6,16);});}
    arm(-1);arm(1);
    if(kind==="scarf"&&p===1){paint(AU,"#dcdcdc",c=>c.rect(cx-shW-6,oy+3,(shW+6)*2,6));}
    if(flagV){const px=cx+20;paint(BA,"#d6d6de",rect(px-0.9,p===1?oy+0:oy+10,1.8,p===1?40:50));
      paint(AU,"#d8d8d8",rect(px-24,p===1?oy+1:oy+11,24,13));x.fillStyle="rgba(0,0,0,0.18)";x.fillRect(px-24,(p===1?oy+1:oy+11)+9,24,4);}
    if(umbV){paint(BA,"#5a5a60",rect(cx+1,headY-14,1.6,32));
      const ug=x.createLinearGradient(cx-27,0,cx+27,0);ug.addColorStop(0,"#e0e0e0");ug.addColorStop(1,"#a0a0a0");
      paint(AU,ug,c=>{c.ellipse(cx+1,headY-6,27,15,0,Math.PI,Math.PI*2);c.closePath();});
      x.fillStyle="rgba(255,255,255,0.22)";x.fillRect(cx-26,headY-7,54,1.2);}
    x.restore();m.restore();
  }
  _F129_ATLAS={cv,mk,NV,NP,CW,CH};return _F129_ATLAS;
}
/* [giro 499 PO-716] IL CORPO DEL TIFOSO 3D, condiviso da tutte le istanze. Stessa impronta della sagoma (piedi a y -0,06, spalle a
   1,41, testa a 1,60, larghezza 0,42: 1 u = 64 px dell'atlante), di fronte verso +z (il campo). Attributi: aReg regione del colore
   (0 pantaloni · 1 maglia · 2 pelle · 3 capelli/cappello · 4 accessorio), aArm (lato, segmento 0 corpo/1 braccio/2 avambraccio,
   tipo 0 corpo/1 sciarpa/2 bandiera/3 ombrello). Normali morbide (radiali per parte): il corpo «gira» sotto la luce. ~78 triangoli. */
function _folla499Geo(acc){
  const P=[],N=[],R=[],A=[],I=[];
  const v=(x,y,z,nx,ny,nz,reg,sd,sg,kd)=>{P.push(x,y,z);const l=Math.hypot(nx,ny,nz)||1;N.push(nx/l,ny/l,nz/l);R.push(reg);A.push(sd,sg,kd);return P.length/3-1;};
  const tri=(a,b,c,cx,cy,cz)=>{const ax=P[a*3],ay=P[a*3+1],az=P[a*3+2];const ux=P[b*3]-ax,uy=P[b*3+1]-ay,uz=P[b*3+2]-az,wx=P[c*3]-ax,wy=P[c*3+1]-ay,wz=P[c*3+2]-az;
    const nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const ox=(ax+P[b*3]+P[c*3])/3-cx,oy=(ay+P[b*3+1]+P[c*3+1])/3-cy,oz=(az+P[b*3+2]+P[c*3+2])/3-cz;
    if(nx*ox+ny*oy+nz*oz<0)I.push(a,c,b);else I.push(a,b,c);};
  /* anello di k vertici (rettangolo se k=4) */
  const ring=(cx,y,cz,wx,wz,k,rot,reg,sd,sg,kd,ny)=>{const o=[];for(let i=0;i<k;i++){const a=rot+i*Math.PI*2/k;const c=Math.cos(a),s=Math.sin(a);
    const x=k===4?Math.sign(c)*wx:c*wx,z=k===4?Math.sign(s)*wz:s*wz;o.push(v(cx+x,y,cz+z,x/Math.max(wx,1e-3),ny||0,z/Math.max(wz,1e-3),reg,sd,sg,kd));}return o;};
  const side=(r0,r1,cx,cy,cz)=>{const k=r0.length;for(let i=0;i<k;i++){const j=(i+1)%k;tri(r0[i],r0[j],r1[j],cx,cy,cz);tri(r0[i],r1[j],r1[i],cx,cy,cz);}};
  const cap=(r,cx,cy,cz,refY)=>{for(let i=1;i<r.length-1;i++)tri(r[0],r[i],r[i+1],cx,refY,cz);};
  const R4=Math.PI/4;
  if(!acc){
  /* gambe (una sagoma sola: da seduti affondano dietro il gradino come la sagoma) */
  {const a=ring(0,-0.06,0.02,0.155,0.10,4,R4,0,0,0,0,-0.3),b=ring(0,0.82,0.0,0.16,0.10,4,R4,0,0,0,0,0);side(a,b,0,0.38,0.01);}
  /* busto: fianchi -> spalle, coperchio sulle spalle */
  {const a=ring(0,0.80,0,0.165,0.10,4,R4,1,0,0,0,-0.2),b=ring(0,1.42,0,0.215,0.11,4,R4,1,0,0,0,0.5);side(a,b,0,1.1,0);cap(b,0,1.1,0,0.0);}
  /* testa (rifatta dopo la prima foto: la bipiramide si leggeva come una punta scura): tre anelli esagonali, volto e lati in pelle,
     calotta e nuca in capelli (le facce della fascia alta dietro sono capelli), una faccia piatta verso il campo */
  {const K=6,ro=Math.PI/2+Math.PI/6,H0=[0,1.60,0];
   const A=ring(0,1.47,0.005,0.07,0.068,K,ro,2,0,0,0,-0.5),B=ring(0,1.60,0.005,0.118,0.115,K,ro,2,0,0,0,0);
   const Bh=ring(0,1.60,0.005,0.118,0.115,K,ro,3,0,0,0,0),Cs=ring(0,1.70,0.0,0.108,0.106,K,ro,2,0,0,0,0.4),Ch=ring(0,1.70,0.0,0.108,0.106,K,ro,3,0,0,0,0.4);
   const T=v(0,1.765,-0.015,0,1,0,3,0,0,0);
   side(A,B,0,1.55,0);
   for(let i=0;i<K;i++){const j=(i+1)%K;const zc=(P[B[i]*3+2]+P[B[j]*3+2])/2;const hair=zc<0.03;const b=hair?Bh:B,c=hair?Ch:Cs;
     tri(b[i],b[j],c[j],0,1.62,0);tri(b[i],c[j],c[i],0,1.62,0);tri(Ch[i],Ch[j],T,0,1.6,0);}}
  /* braccia: braccio (maglia) e avambraccio (pelle) a sezione triangolare, a riposo lungo il fianco */
  for(const sd of [-1,1]){const x=sd*0.205;
    {const a=ring(x,1.40,0,0.058,0.058,3,0,1,sd,1,0,0.2),b=ring(x,1.08,0,0.05,0.05,3,0,1,sd,1,0,0);side(a,b,x,1.24,0);}
    {const a=ring(x,1.09,0,0.048,0.048,3,0,2,sd,2,0,0),b=ring(x,0.80,0,0.052,0.052,3,0,2,sd,2,0,-0.4);side(a,b,x,0.95,0);cap(b,x,0.95,0,0.0);}
  }
  }else{/* [giro 499] gli accessori sono una geometria a parte: li disegna solo chi li porta (sciarpa, bandiera, ombrello) */
  /* sciarpa al collo (solo varianti sciarpa) */
  {const a=ring(0,1.37,0.0,0.13,0.085,4,R4,4,0,0,1,0),b=ring(0,1.47,0.0,0.12,0.08,4,R4,4,0,0,1,0);side(a,b,0,1.42,0);}
  /* bandiera nella mano destra (segue l'avambraccio): asta + telo, due facce */
  {const sd=1,x=0.205;const p=[v(x,0.80,0.0,0,0,1,4,sd,2,2),v(x,0.20,0.0,0,0,1,4,sd,2,2),v(x+0.42,0.50,0.0,0,0,1,4,sd,2,2),v(x+0.42,0.22,0.0,0,0,1,4,sd,2,2)];
   const q=[v(x,0.80,0.0,0,0,-1,4,sd,2,2),v(x,0.20,0.0,0,0,-1,4,sd,2,2),v(x+0.42,0.50,0.0,0,0,-1,4,sd,2,2),v(x+0.42,0.22,0.0,0,0,-1,4,sd,2,2)];
   tri(p[0],p[1],p[2],x+0.2,0.5,-1);tri(p[1],p[3],p[2],x+0.2,0.5,-1);tri(q[0],q[1],q[2],x+0.2,0.5,1);tri(q[1],q[3],q[2],x+0.2,0.5,1);}
  /* ombrello sopra la testa: piramide quadrata, due facce */
  {const up=ring(0,1.90,0.08,0.44,0.44,4,0,4,0,0,3,1),ap=v(0,2.06,0.08,0,1,0,4,0,0,3);for(let i=0;i<4;i++)tri(up[i],up[(i+1)%4],ap,0,1.7,0.08);
   const dn=ring(0,1.90,0.08,0.44,0.44,4,0,4,0,0,3,-1),ap2=v(0,2.06,0.08,0,-1,0,4,0,0,3);for(let i=0;i<4;i++)tri(dn[i],dn[(i+1)%4],ap2,0,2.4,0.08);}
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));
  g.setAttribute("aReg",new THREE.Float32BufferAttribute(R,1));g.setAttribute("aArm",new THREE.Float32BufferAttribute(A,3));g.setIndex(I);
  return g;
}
function buildFolla129(scene,planes,o){
  const _t0=(typeof performance!=='undefined'?performance.now():0);
  let AT=null;const oggi=o.dens==="oggi";/* [giro 499] l'atlante si disegna solo se servono le sagome */const dK=oggi?1:2.9;
  const COLW=0.56,ROWL=0.80;/* passo minimo: un piano stretto (angoli, fascia sommitale) prende un posto ogni k */
  const hx=h=>{const n=parseInt(String(h||"#808080").slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255];};
  const un=(rgb,dk)=>rgb.map(t=>Math.max(0,Math.min(255,Math.round(t/Math.max(0.4,dk||1)*0.94))));
  const per={};const L=[];
  const _up=new THREE.Vector3(),_v=new THREE.Vector3();
  const _E860=(o&&o.escludi860&&o.escludi860.g)?o.escludi860:null,_e860=new THREE.Vector3();let _n860=0;if(_E860)_E860.g.updateMatrixWorld(true);/* [giro 860 · PO-1087] posti liberi attorno al padre del figlio d'arte (palco VIP) */
  for(const P of planes){
    const ob=P.obj,mesh=P.mesh;mesh.updateWorldMatrix(true,false);const wm=mesh.matrixWorld;
    const ts=ob.tierSplit,v0=P.band==="low"?0:P.band==="up"?ts:0,v1=P.band==="low"?ts:1;
    const rowsIn=P.band==="low"?ob.rowsLow:P.band==="up"?ob.rowsUp:ob.rowsUp+ob.rowsLow,r0=P.band==="low"?ob.rowsUp:0;
    const kR=Math.max(1,Math.ceil(ROWL/(P.L/Math.max(1,rowsIn)))),kC=Math.max(1,Math.ceil(COLW/(P.W/Math.max(1,ob.colsLow))));
    _up.set(0,1,0).transformDirection(wm);const yaw=Math.atan2(-_up.x,-_up.z);
    const sec=per[ob.key]||(per[ob.key]={slots:0,occ:0,fill:+(+ob.fill).toFixed(3),planes:0});sec.planes++;
    let h=Math.abs(hashStr("f129_"+ob.seedKey+"_"+P.band+"_"+sec.planes))>>>0;const rr=()=>{h=(h*1664525+1013904223)>>>0;return h/4294967296;};
    for(const st of ob.seats){
      if(st.ri<r0||st.ri>=r0+rowsIn||((st.ri-r0)%kR)||(st.col%kC))continue;
      if(st.aisle)continue;/* i corridoi non sono posti: non entrano nel conteggio */
      sec.slots++;if(st.empty)continue;
      const cy=st.by+st.rH*0.80,tt=((1-cy/ob.H)-v0)/(v1-v0);if(tt<0||tt>1)continue;
      sec.occ++;
      _v.set((st.x/ob.W-0.5)*P.W,(tt-0.5)*P.L,0).applyMatrix4(wm);
      if(_E860){_e860.copy(_v);_E860.g.worldToLocal(_e860);if(Math.abs(_e860.x-_E860.x)<1.5&&_e860.z>_E860.z-2.9&&_e860.z<_E860.z+0.7){_n860++;continue;}}/* [giro 860] il posto del padre e le tre file davanti: liberi (il tifoso in piedi davanti gli copriva il viso) */
      L.push({x:_v.x,y:_v.y,z:_v.z,yaw,st,ob,r1:rr(),r2:rr(),r3:rr()});
    }
  }
  try{if(_E860&&typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&typeof window!=='undefined')window.__CPM_G860=Object.assign(window.__CPM_G860||{},{liberi:_n860});}catch(_e){}
  const n=L.length;
  const iA=new Float32Array(n*4),iB=new Float32Array(n*4),iC=new Float32Array(n*4);
  const cSh=new Uint8Array(n*3),cSk=new Uint8Array(n*3),cHa=new Uint8Array(n*3),cAu=new Uint8Array(n*3);
  const U={uT:{value:0},uEx:{value:0},uGs:{value:0},uRH:{value:0.9}};
  const SKF=[[245,197,163],[232,168,112],[217,160,106],[200,149,106],[160,106,66],[139,80,48],[124,74,30],[95,56,24]];
  for(let k=0;k<n;k++){const e=L[k],st=e.st,ob=e.ob;
    const vh=(e.r1*1e6)|0;
    let va;
    if(st.vip)va=30+(vh&1);else if(st.umb)va=24+vh%3;else if(st.flag)va=22+(vh&1);else if(st.scarf)va=18+vh%4;
    else if(st.fam&&e.r2<0.6)va=27+vh%3;else if(st.cap)va=14+vh%4;else va=vh%14;
    iA[k*4]=va;iA[k*4+1]=st.ph||0;iA[k*4+2]=st.sp||1;iA[k*4+3]=st.clapP==null?1:st.clapP;
    iB[k*4]=st.isH?1:0;iB[k*4+1]=st.seated?1:0;iB[k*4+2]=(ob.allowOla&&st.band==="low"&&!st.vip)?1:0;iB[k*4+3]=e.r3<0.5?1:0;
    iC[k*4]=st.col/dK;iC[k*4+1]=ob.colsLow/dK;iC[k*4+2]=st.band==="low"?1:0;iC[k*4+3]=ob.inten;
    const dk=st.dk||1,sk=un(hx(st.skin),dk);
    cSh.set(st.vip?[35,38,46]:un(hx(st.cloth),dk),k*3);cSk.set(sk,k*3);
    cHa.set(st.hair?un(hx(st.hair),dk):sk,k*3);
    cAu.set(st.umb?hx(st.umbCol):(va>=14&&va<18)?hx(st.capCol):hx(st.base),k*3);}
  /* [giro 499 PO-716] le matrici d'istanza si calcolano UNA volta: le usano sia le sagome sia i corpi 3D (e il declassamento) */
  const MAT=new Float32Array(Math.max(1,n)*16);
  {const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),S=new THREE.Vector3(),E=new THREE.Euler(),Pv=new THREE.Vector3();
  for(let k=0;k<n;k++){const e=L[k];E.set(0,e.yaw,0);Q.setFromEuler(E);const sc=0.93+e.r2*0.12;S.set(sc,sc,sc);Pv.set(e.x,e.y-0.04,e.z);M.compose(Pv,Q,S);M.toArray(MAT,k*16);}}
  const _attrs=g=>{g.setAttribute("iA",new THREE.InstancedBufferAttribute(iA,4));g.setAttribute("iB",new THREE.InstancedBufferAttribute(iB,4));g.setAttribute("iC",new THREE.InstancedBufferAttribute(iC,4));
    g.setAttribute("cSh",new THREE.InstancedBufferAttribute(cSh,3,true));g.setAttribute("cSk",new THREE.InstancedBufferAttribute(cSk,3,true));
    g.setAttribute("cHa",new THREE.InstancedBufferAttribute(cHa,3,true));g.setAttribute("cAu",new THREE.InstancedBufferAttribute(cAu,3,true));};
  const _mesh=(geo,mat,forma)=>{const im=new THREE.InstancedMesh(geo,mat,Math.max(1,n));im.count=n;im.frustumCulled=false;im.name="folla129";im.userData.forma499=forma;/* il nome resta «folla129» per entrambe le forme: i guardiani della folla la trovano cosi' */im.instanceMatrix.array.set(MAT);im.instanceMatrix.needsUpdate=true;return im;};
  /* LE SAGOME (giro 129): un quadrato per tifoso dall'atlante */
  const mkSagome=()=>{AT=AT||_folla129Atlas();
  const geo=new THREE.PlaneGeometry(1.0,2.0);geo.translate(0,0.94,0);
  const tc=new THREE.CanvasTexture(AT.cv),tm=new THREE.CanvasTexture(AT.mk);tc.anisotropy=4;
  const mat=new THREE.MeshLambertMaterial({map:tc,alphaTest:0.3,side:THREE.DoubleSide});
  mat.onBeforeCompile=sh=>{
    sh.uniforms.uT=U.uT;sh.uniforms.uEx=U.uEx;sh.uniforms.uGs=U.uGs;sh.uniforms.uRH=U.uRH;sh.uniforms.uMask={value:tm};
    sh.vertexShader="attribute vec4 iA;attribute vec4 iB;attribute vec4 iC;attribute vec3 cSh;attribute vec3 cSk;attribute vec3 cHa;attribute vec3 cAu;\nuniform float uT;uniform float uEx;uniform float uGs;uniform float uRH;\nvarying vec2 vAtl;varying vec3 vSh;varying vec3 vSk;varying vec3 vHa;varying vec3 vAu;\n"+sh.vertexShader.replace("#include <begin_vertex>",[
      "vec3 transformed=vec3(position);",
      "float ex=uEx,gs=uGs,ph=iA.y,vip=step(29.5,iA.x);",
      "float isH=step(0.5,iB.x);",
      "float hot=step(0.001,ex)*step(0.5,abs(gs));",
      "float mine=(gs>0.0)?isH:(1.0-isH);",
      "float cheer=hot*mine,desp=hot*(1.0-mine);",
      "float wf=mod(uT*5.0,iC.y+10.0)-5.0;",
      "float ola=(1.0-cheer)*(1.0-desp)*step(0.5,iB.z)*max(0.0,1.0-abs(iC.x-wf)/2.4)*(1.0-ex);",
      "float clap=(1.0-vip)*step(0.5,iC.z)*step(0.06,ex)*step(ex,0.75)*(1.0-step(0.5,abs(gs)))*step(iA.w,0.55)*step(0.15,sin(uT*9.0+ph));",
      "float idleUp=step(0.3,iC.w)*step(0.965,sin(uT*0.09*iA.z+ph*3.1));",
      "float standUp=(1.0-vip)*step(0.5,iB.y)*max(cheer,max(step(0.4,ola),idleUp));",
      "float sit=step(0.5,iB.y)*(1.0-standUp);",
      "float dy=0.0,pose=0.0;",
      "if(vip<0.5){",
      " if(cheer>0.5){dy=(0.5+0.5*abs(sin(uT*8.0+ph)))*0.42*uRH*ex;pose=step(0.2,ex);}",
      " else if(desp>0.5){dy=-0.10*uRH*ex;pose=3.0;}",
      " else{dy=sin(uT*iA.z+ph)*uRH*0.04+ola*uRH*0.55;pose=(clap>0.5&&ola<=0.5)?2.0:step(0.5,ola);}",
      "}",
      "dy-=sit*0.52;",
      "transformed.y+=dy;",
      "float u=uv.x*0.94+0.03;if(iB.w>0.5)u=1.0-u;",
      "vAtl=vec2((iA.x+u)/32.0,(3.0-pose+uv.y*0.985+0.005)/4.0);",
      "vSh=cSh;vSk=cSk;vHa=cHa;vAu=cAu;"].join("\n"));
    sh.fragmentShader="uniform sampler2D uMask;\nvarying vec2 vAtl;varying vec3 vSh;varying vec3 vSk;varying vec3 vHa;varying vec3 vAu;\n"+sh.fragmentShader.replace("#include <map_fragment>",[
      "vec4 tcol=texture2D(map,vAtl);vec3 mk=texture2D(uMask,vAtl).rgb;",
      "float wH=mk.r*mk.g;float wS=max(mk.r-wH,0.0);float wK=max(mk.g-wH,0.0);float wA=mk.b;",
      "float wB=clamp(1.0-wH-wS-wK-wA,0.0,1.0);float lum=tcol.g*1.18;",
      "vec3 cc=tcol.rgb*wB+lum*(vSh*wS+vSk*wK+vHa*wH+vAu*wA);",
      "diffuseColor*=vec4(cc,tcol.a);"].join("\n"));
  };
  mat.customProgramCacheKey=()=>"folla129";
  geo.setAttribute("iA",new THREE.InstancedBufferAttribute(iA,4));geo.setAttribute("iB",new THREE.InstancedBufferAttribute(iB,4));geo.setAttribute("iC",new THREE.InstancedBufferAttribute(iC,4));
  geo.setAttribute("cSh",new THREE.InstancedBufferAttribute(cSh,3,true));geo.setAttribute("cSk",new THREE.InstancedBufferAttribute(cSk,3,true));
  geo.setAttribute("cHa",new THREE.InstancedBufferAttribute(cHa,3,true));geo.setAttribute("cAu",new THREE.InstancedBufferAttribute(cAu,3,true));
  return {im:_mesh(geo,mat,"sagome"),tri:2,tex:[tc,tm]};};
  /* [giro 499 PO-716 «le sagome dei tifosi e' possibile averle piu' in 3D?»] I CORPI 3D: un corpo low-poly condiviso (_folla499Geo:
     gambe, busto, testa, due braccia a due segmenti, sciarpa/bandiera/ombrello che si chiudono a zero se la variante non li porta),
     STESSI attributi d'istanza e STESSE tre uniform delle sagome: il tifo (gol nostro/loro, ola, applauso, chi si alza, chi si siede)
     e' la stessa logica, solo che le quattro pose dell'atlante qui sono angoli delle braccia. Nessuna texture: i colori sono per
     vertice (regione) x per istanza. Una draw call. */
  const mk3d=()=>{const base=_folla499Geo(false),baseA=_folla499Geo(true);
    const mat=new THREE.MeshLambertMaterial({side:THREE.FrontSide});
    mat.onBeforeCompile=sh=>{
      sh.uniforms.uT=U.uT;sh.uniforms.uEx=U.uEx;sh.uniforms.uGs=U.uGs;sh.uniforms.uRH=U.uRH;
      sh.vertexShader="attribute vec4 iA;attribute vec4 iB;attribute vec4 iC;attribute vec3 cSh;attribute vec3 cSk;attribute vec3 cHa;attribute vec3 cAu;attribute float aReg;attribute vec3 aArm;\nuniform float uT;uniform float uEx;uniform float uGs;uniform float uRH;\nvarying vec3 vCol499;\n"+
        "vec3 rA499(vec3 v,float sd,float a,float f){float c=cos(-f),s=sin(-f);v=vec3(v.x,v.y*c-v.z*s,v.y*s+v.z*c);float t=sd*a;c=cos(t);s=sin(t);return vec3(v.x*c-v.y*s,v.x*s+v.y*c,v.z);}\n"+
        sh.vertexShader.replace("#include <beginnormal_vertex>",[
        "float ex=uEx,gs=uGs,ph=iA.y,va=iA.x,vip=step(29.5,va);",
        "float isH=step(0.5,iB.x);",
        "float hot=step(0.001,ex)*step(0.5,abs(gs));",
        "float mine=(gs>0.0)?isH:(1.0-isH);",
        "float cheer=hot*mine,desp=hot*(1.0-mine);",
        "float wf=mod(uT*5.0,iC.y+10.0)-5.0;",
        "float ola=(1.0-cheer)*(1.0-desp)*step(0.5,iB.z)*max(0.0,1.0-abs(iC.x-wf)/2.4)*(1.0-ex);",
        "float clap=(1.0-vip)*step(0.5,iC.z)*step(0.06,ex)*step(ex,0.75)*(1.0-step(0.5,abs(gs)))*step(iA.w,0.55)*step(0.15,sin(uT*9.0+ph));",
        "float idleUp=step(0.3,iC.w)*step(0.965,sin(uT*0.09*iA.z+ph*3.1));",
        "float standUp=(1.0-vip)*step(0.5,iB.y)*max(cheer,max(step(0.4,ola),idleUp));",
        "float sit=step(0.5,iB.y)*(1.0-standUp);",
        "float dy=0.0,pose=0.0;",
        "if(vip<0.5){",
        " if(cheer>0.5){dy=(0.5+0.5*abs(sin(uT*8.0+ph)))*0.42*uRH*ex;pose=step(0.2,ex);}",
        " else if(desp>0.5){dy=-0.10*uRH*ex;pose=3.0;}",
        " else{dy=sin(uT*iA.z+ph)*uRH*0.04+ola*uRH*0.55;pose=(clap>0.5&&ola<=0.5)?2.0:step(0.5,ola);}",
        "}",
        "dy-=sit*0.52;",
        "float isFlag=step(21.5,va)*step(va,23.5),isUmb=step(23.5,va)*step(va,26.5),isScarf=step(17.5,va)*step(va,21.5),isCap=step(13.5,va)*step(va,17.5),isChild=step(26.5,va)*step(va,29.5);",
        "float kd=aArm.z;float keep=kd<0.5?1.0:(kd<1.5?isScarf:(kd<2.5?isFlag:isUmb));",
        "vec3 p499=vec3(position);vec3 nn499=vec3(normal);",
        "if(aArm.y>0.5){float sd=aArm.x;",
        " vec4 ang=pose<0.5?vec4(0.12,0.10,0.0,0.30):(pose<1.5?vec4(2.75,0.20,0.15,0.0):(pose<2.5?vec4(-0.10,0.55,-0.45,1.15):vec4(2.2,0.30,2.15,0.0)));",
        " if(isFlag>0.5&&sd>0.0)ang=vec4(2.45,0.20,-0.35,0.0);",
        " if(isUmb>0.5&&sd>0.0)ang=vec4(0.25,0.85,0.20,1.10);",
        " vec3 S=vec3(sd*0.205,1.38,0.0);",
        " if(aArm.y<1.5){p499=S+rA499(p499-S,sd,ang.x,ang.y);nn499=rA499(nn499,sd,ang.x,ang.y);}",
        " else{vec3 E0=S+vec3(0.0,-0.30,0.0);vec3 E=S+rA499(vec3(0.0,-0.30,0.0),sd,ang.x,ang.y);p499=E+rA499(p499-E0,sd,ang.x+ang.z,ang.y+ang.w);nn499=rA499(nn499,sd,ang.x+ang.z,ang.y+ang.w);}",
        "}",
        "p499*=keep*(1.0-0.34*isChild);",
        "float jy=(fract(ph*7.13+va*0.173)-0.5)*0.5;float cj=cos(jy),sj=sin(jy);",
        "p499=vec3(p499.x*cj+p499.z*sj,p499.y+dy,-p499.x*sj+p499.z*cj);nn499=vec3(nn499.x*cj+nn499.z*sj,nn499.y,-nn499.x*sj+nn499.z*cj);",
        "vec3 pc=mix(vec3(0.24,0.28,0.38),vec3(0.20,0.20,0.25),fract(va*0.37));",
        "float rg=aReg;vCol499=rg<0.5?pc:(rg<1.5?cSh:(rg<2.5?cSk:(rg<3.5?mix(cHa,cAu,isCap):cAu)));",
        "vec3 objectNormal=nn499;"].join("\n")).replace("#include <begin_vertex>","vec3 transformed=p499;");
      sh.fragmentShader="#define K499 1.0\nvarying vec3 vCol499;\n"+sh.fragmentShader.replace("#include <map_fragment>","diffuseColor.rgb*=vCol499*K499;");
    };
    mat.customProgramCacheKey=()=>"folla499";
    const triB=base.index.count/3,triA=baseA.index.count/3,nv=base.attributes.position.count;
    /* A SPICCHI, in partita e nella serata: misurato (out/g499/vista.mjs) che in un highlight il quadro contiene il 3-8% dei tifosi
       sul telefono e il 13-27% sul PC, quindi la folla si divide in 24 spicchi d'angolo attorno al centro del campo, ognuno con la sua
       sfera: three scarta quelli fuori dal quadro e i vertici dei tifosi che non si vedono non si calcolano. Accanto a ogni spicchio,
       se qualcuno li porta, gli accessori (mesh «folla499-acc», solo quei tifosi). Le mesh dei corpi si chiamano «folla129» (una
       istanza per tifoso: i guardiani contano la folla sommandole). */
    const NB=24,bins=[];for(let b=0;b<NB;b++)bins.push([]);
    for(let k=0;k<n;k++){const e=L[k];const a=Math.atan2(e.z,e.x)/(Math.PI*2)+0.5;bins[Math.min(NB-1,Math.max(0,(a*NB)|0))].push(k);}
    const G=new THREE.Group();G.name="folla499";G.userData.forma499="3d";
    const sub=(arr,st,ids,T)=>{const o2=new T(ids.length*st);for(let i=0;i<ids.length;i++)for(let c=0;c<st;c++)o2[i*st+c]=arr[ids[i]*st+c];return o2;};
    const mkSub=(bg,ids,nome)=>{const m=ids.length,geo=bg.clone();
      geo.setAttribute("iA",new THREE.InstancedBufferAttribute(sub(iA,4,ids,Float32Array),4));geo.setAttribute("iB",new THREE.InstancedBufferAttribute(sub(iB,4,ids,Float32Array),4));geo.setAttribute("iC",new THREE.InstancedBufferAttribute(sub(iC,4,ids,Float32Array),4));
      geo.setAttribute("cSh",new THREE.InstancedBufferAttribute(sub(cSh,3,ids,Uint8Array),3,true));geo.setAttribute("cSk",new THREE.InstancedBufferAttribute(sub(cSk,3,ids,Uint8Array),3,true));
      geo.setAttribute("cHa",new THREE.InstancedBufferAttribute(sub(cHa,3,ids,Uint8Array),3,true));geo.setAttribute("cAu",new THREE.InstancedBufferAttribute(sub(cAu,3,ids,Uint8Array),3,true));
      let cx=0,cy=0,cz=0;for(const k of ids){cx+=L[k].x;cy+=L[k].y;cz+=L[k].z;}cx/=m;cy/=m;cz/=m;let r=0;for(const k of ids){const e=L[k];r=Math.max(r,Math.hypot(e.x-cx,e.y-cy,e.z-cz));}
      geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(cx,cy+1,cz),r+3);
      const im=new THREE.InstancedMesh(geo,mat,m);im.count=m;im.name=nome;im.userData.forma499="3d";im.frustumCulled=true;
      im.instanceMatrix.array.set(sub(MAT,16,ids,Float32Array));im.instanceMatrix.needsUpdate=true;G.add(im);};
    let nAcc=0,nSp=0;
    for(const ids of bins){if(!ids.length)continue;mkSub(base,ids,"folla129");nSp++;
      const ia=[];for(const k of ids){const va=iA[k*4];if(va>17.5&&va<26.5)ia.push(k);}if(ia.length){mkSub(baseA,ia,"folla499-acc");nAcc+=ia.length;}}
    base.dispose();baseA.dispose();
    return {im:G,tri:+((n*triB+nAcc*triA)/Math.max(1,n)).toFixed(1),triTot:n*triB+nAcc*triA,nv,sp:nSp,mat,tex:[]};};
  const forma=o.forma==="3d"?"3d":"sagome";
  let cur=null;try{cur=forma==="3d"?mk3d():mkSagome();}catch(e){try{if(typeof window!=='undefined')window.__CPM_FOLLA499_ERR=String(e&&e.message||e);}catch(_e){}cur=mkSagome();}
  const im=cur.im;scene.add(im);
  let slots=0,occ=0;for(const k in per){slots+=per[k].slots;occ+=per[k].occ;}
  let sig=0;for(let k=0;k<n;k++){const e=L[k];sig=(sig*31+((e.x*100)|0)+((e.z*100)|0)*7+iA[k*4]*13+((iA[k*4+1]*1000)|0))|0;}/* firma del determinismo (guardiano folla) */
  const info={sig,n,slots,occ,ratio:slots?+(occ/slots).toFixed(4):0,dens:o.dens,per,capacity:o.capacity,fill:o.fill,awayFill:o.awayFill,planes:planes.length,
    forma:im.userData.forma499,triIst:cur.tri,tri:cur.triTot||n*cur.tri,atlas:cur.tex.length?AT.cv.width+"x"+AT.cv.height:null,spicchi:cur.sp||1,gpuMB:+(((cur.tex.length?AT.cv.width*AT.cv.height*4*1.333*2:0)+n*(64+48+36)+(cur.nv?cur.nv*32*(cur.sp||1)*2:0))/1048576).toFixed(1),buildMs:+(((typeof performance!=='undefined'?performance.now():0)-_t0)).toFixed(1)};
  try{if(typeof window!=='undefined')window.__CPM_FOLLA129=info;}catch(_e){}
  const res={mesh:im,U,info,mat:cur.im.material||cur.mat};/* mat: il materiale da tingere (la serata lo scurisce, K_FOLLA225) */
  /* [giro 499] DECLASSAMENTO: i corpi 3D lasciano il posto alle sagome sugli STESSI posti, con le STESSE uniform (chi tiene U non se ne
     accorge) e lo stesso fattore di colore; la mesh 3D si smonta subito (geometria e materiale). Una volta sola. */
  res.aSagome=()=>{if(res.mesh.userData.forma499!=="3d")return false;const old=res.mesh;const nu=mkSagome();
    try{nu.im.material.color.copy(cur.mat.color);}catch(_e){}/* sagome nate dal declassamento: stessa tinta dei corpi */
    if(old.parent)old.parent.add(nu.im);else scene.add(nu.im);if(old.parent)old.parent.remove(old);
    try{old.traverse(x=>{if(x.geometry)x.geometry.dispose();});cur.mat.dispose();}catch(_e){}
    res.mesh=nu.im;res.mat=nu.im.material;info.forma="sagome";info.declassata=true;info.triIst=2;info.tri=n*2;info.atlas=AT.cv.width+"x"+AT.cv.height;
    try{if(typeof window!=='undefined')window.__CPM_FOLLA129=info;}catch(_e){}return true;};
  try{if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&typeof window!=='undefined')window.__CPM_FOLLA499_RES=res;}catch(_e){}/* solo banco: la sonda accende/spegne la folla */
  return res;
}

function getStadiumPalette(club){
  // Helper: hex string/number → {r,g,b} 0-1
  const toRGB=h=>{const n=typeof h==='string'?parseInt(h.replace('#',''),16):h;return{r:((n>>16)&255)/255,g:((n>>8)&255)/255,b:(n&255)/255};};
  const toHex=(r,g,b)=>((Math.round(Math.max(0,Math.min(1,r))*255)<<16)|(Math.round(Math.max(0,Math.min(1,g))*255)<<8)|Math.round(Math.max(0,Math.min(1,b))*255));
  const lerp=(a,b,t)=>a+(b-a)*t;

  const lg=club?.lg||"Lega A";
  const pres=club?.p||65;
  const clubHex=club?.c||'#3a7bd5';
  const idHash=club?.id?club.id.split('').reduce((a,c)=>a+c.charCodeAt(0),0):42;

  // League base palettes — more dramatic, clearly different hues
  const bases={
    // Lega A: deep midnight blue
    "Lega A":      {skyT:0x030818,skyH:0x0c2050,fog:0x061430,gA:0x1e4a0a,gB:0x184008,gC:0x224e0c,aCol:0xd0e4ff,aInt:0.50,flood:0xd8eeff},
    "Lega B":      {skyT:0x050a18,skyH:0x0e2240,fog:0x081628,gA:0x1c4808,gB:0x163c06,gC:0x204c0a,aCol:0xc8dcff,aInt:0.44,flood:0xcce4ff},
    // Premier Division: cold slate grey — like a rainy Manchester night
    "Premier Division":{skyT:0x080c10,skyH:0x1a2830,fog:0x101c22,gA:0x205818,gB:0x1a4c14,gC:0x24601c,aCol:0xb8d4ee,aInt:0.56,flood:0xc0d8ee},
    "Championship":{skyT:0x090d12,skyH:0x182230,fog:0x0e1a24,gA:0x1e5616,gB:0x184a12,gC:0x225e1a,aCol:0xb4d0e8,aInt:0.48,flood:0xb8d4e8},
    // 1. Liga: crisp cold white — Dortmund/Bayern broadcast look
    "Deutsche Liga":   {skyT:0x04060e,skyH:0x0c1828,fog:0x081020,gA:0x245a12,gB:0x1e500e,gC:0x285e16,aCol:0xfff5e8,aInt:0.62,flood:0xfff8ee},
    "Deutsche Liga 2":{skyT:0x06080e,skyH:0x0e1a28,fog:0x0a1220,gA:0x225810,gB:0x1c4e0c,gC:0x265c14,aCol:0xfff0e0,aInt:0.52,flood:0xfff0e0},
    // Ligue Nationale: deep purple-violet — Parc des Princes nocturne
    "Ligue Nationale":      {skyT:0x0a0416,skyH:0x280a48,fog:0x14062c,gA:0x1c5210,gB:0x16480c,gC:0x205614,aCol:0xe0ccff,aInt:0.48,flood:0xe4d0ff},
    "Ligue Nationale 2":      {skyT:0x08031a,skyH:0x1e0838,fog:0x100424,gA:0x1a500e,gB:0x14460a,gC:0x1e5412,aCol:0xd8c8ff,aInt:0.44,flood:0xd8c8ff},
    // Primera División: warm orange desert dusk — Camp Nou / Bernabeu summer nights
    "Liga Ibérica":      {skyT:0x1c0800,skyH:0x481800,fog:0x2c1000,gA:0x385810,gB:0x2e4c0a,gC:0x3e6014,aCol:0xffe8c0,aInt:0.60,flood:0xffe8b0},
    "Liga Ibérica 2":{skyT:0x180600,skyHorizon:0x3c1400,fog:0x240e00,gA:0x345608,gB:0x2a4a05,gC:0x395e0c,aCol:0xffe0b0,aInt:0.52,flood:0xffdca8},
    // Primeira Liga: teal Atlantic coast — rainy nights in Lisbon/Porto
    "Liga Lusitana":{skyT:0x020c0e,skyH:0x082030,fog:0x051620,gA:0x205a14,gB:0x1a4e10,gC:0x245e18,aCol:0xc0eeff,aInt:0.54,flood:0xb8f0ff},
    // Eredivisie: dark grey-blue — windy Amsterdam
    "Liga Oranje":   {skyT:0x060a0e,skyH:0x121e28,fog:0x0c1820,gA:0x225a14,gB:0x1c4e10,gC:0x265e18,aCol:0xc8dcf0,aInt:0.52,flood:0xc8dcf0},
    // Pro League: very dark, cold
    "Liga Belga":   {skyT:0x050810,skyH:0x101e2e,fog:0x0c1828,gA:0x1e5812,gB:0x184c0e,gC:0x225c16,aCol:0xbcd4ee,aInt:0.50,flood:0xbcd4f0},
    // Süper Lig: warm brick red — Istanbul summer nights
    "Liga Anatolica":    {skyT:0x140400,skyH:0x380c00,fog:0x240800,gA:0x305c0e,gB:0x28500a,gC:0x366412,aCol:0xffe0c8,aInt:0.56,flood:0xffd8b0},
  };
  const b=bases[lg]||bases["Lega A"];

  // Per-club: blend club primary colour into sky horizon (30% weight, max capped)
  const cr=toRGB(clubHex);
  const hr=toRGB(b.skyH||b.skyT);
  const t=0.30; // blend strength
  const blendedH=toHex(
    Math.min(lerp(hr.r,cr.r*0.45,t),0.38),
    Math.min(lerp(hr.g,cr.g*0.45,t),0.38),
    Math.min(lerp(hr.b,cr.b*0.45,t),0.38)
  );

  // Per-club grass tone: ±6% brightness shift from id hash
  const gv=((idHash%7)-3)*0.02; // -0.06 to +0.06
  const adjG=hex=>{const {r,g,b}=toRGB(hex);return toHex(r+gv,g+gv*1.1,b+gv*0.8);};

  // Per-club fog: blend club colour subtly (15%)
  const fr=toRGB(b.fog);
  const blendedFog=toHex(
    Math.min(lerp(fr.r,cr.r*0.25,0.15),0.22),
    Math.min(lerp(fr.g,cr.g*0.25,0.15),0.22),
    Math.min(lerp(fr.b,cr.b*0.25,0.15),0.22)
  );

  // Flood light: prestige tiers (warm for elite, cool for lower)
  const flood=pres>85?0xfff8ee:pres>70?b.flood||0xf4f8ff:pres>55?0xeef4ff:0xe8eeff;

  return {
    skyTop:b.skyT,
    skyHorizon:blendedH,
    fog:blendedFog,
    grassA:adjG(b.gA),
    grassB:adjG(b.gB),
    grassC:adjG(b.gC),
    ambient:b.aCol,
    ambInt:b.aInt,
    flood,
  };
}

// ── LOGO DEL GIOCO su canvas (per le texture 3D) — replica di LogoMark / BallO / Wordmark ──────────
function _cvRoundRect(x,g,y,w,h,r){x.beginPath();x.moveTo(g+r,y);x.arcTo(g+w,y,g+w,y+h,r);x.arcTo(g+w,y+h,g,y+h,r);x.arcTo(g,y+h,g,y,r);x.arcTo(g,y,g+w,y,r);x.closePath();}
// pallone bianco/nero (stile BallO): cerchio + pentagono centrale + 5 al bordo (ritagliati)
function _cvBall(x,cx,cy,r){
  x.save();
  x.beginPath();x.arc(cx,cy,r,0,6.2832);x.fillStyle="#fff";x.fill();
  x.lineWidth=Math.max(0.8,r*0.12);x.strokeStyle="#1e293b";x.stroke();
  x.beginPath();x.arc(cx,cy,r,0,6.2832);x.clip();
  const sc=r/10.3,P=[[12,8.5,15.33,10.92,14.06,14.83,9.94,14.83,8.67,10.92],[16.06,6.42,14.82,2.62,18.05,0.27,21.29,2.62,20.05,6.42],[18.56,14.13,21.8,11.78,25.03,14.13,23.79,17.93,19.8,17.93],[12,18.9,15.23,21.25,14,25.05,10,25.05,8.77,21.25],[5.44,14.13,4.2,17.93,0.21,17.93,-1.03,14.13,2.2,11.78],[7.94,6.42,3.95,6.42,2.71,2.62,5.95,0.27,9.18,2.62]];
  x.fillStyle="#1e293b";
  for(const p of P){x.beginPath();for(let i=0;i<p.length;i+=2){const X=cx+(p[i]-12)*sc,Y=cy+(p[i+1]-12)*sc;i===0?x.moveTo(X,Y):x.lineTo(X,Y);}x.closePath();x.fill();}
  x.restore();
}
// badge del gioco (stile LogoMark): quadrato arrotondato granata + 3 barre bianche ascendenti + pallone
function _cvLogoBadge(x,cx,cy,s){
  x.save();x.translate(cx-s/2,cy-s/2);const k=s/100;x.scale(k,k);
  const g=x.createLinearGradient(0,0,100,100);g.addColorStop(0,"#a3263a");g.addColorStop(1,"#5e0f1d");
  x.fillStyle=g;_cvRoundRect(x,2,2,96,96,27);x.fill();
  x.translate(50,52);x.scale(0.8,0.8);x.translate(-51.75,-38.5);
  x.fillStyle="#fff";_cvRoundRect(x,24,46,15,26,7);x.fill();_cvRoundRect(x,43,36,15,36,7);x.fill();_cvRoundRect(x,62,24,15,48,7);x.fill();
  _cvBall(x,69.5,15,10);
  x.restore();
}
// [6.69.0] wordmark "Korward" (la "o" è il pallone) + SOTTOTITOLO "Elite" corsivo ambra IMPILATO sotto, centrato. Ritorna la larghezza di "Korward".
//   color!=null → forza mono (cartelloni monocromatici). ⚠ il blocco di misura lascia x.font=fElite → il fill RE-IMPOSTA fMain prima di "K"/"rward".
function _cvWordmark(x,cx,cy,h,color,outline){
  const gran=color||"#a3263a";
  const amber=color||"#f59e0b";
  const fMain="900 "+Math.round(h*1.0)+"px 'Segoe UI',Arial,sans-serif";
  const eH=Math.max(9,Math.round(h*(0.42)))*1,eSmall=eH<15;
  const eScriptH=Math.round(eH*1.3);// Great Vibes ha x-height piccola → ingrandita
  const fElite=eSmall?("italic 700 "+eH+"px Arial,sans-serif"):("400 "+eScriptH+"px 'KWScript','Segoe Script','Brush Script MT','Snell Roundhand','Apple Chancery',cursive");
  const br=h*0.30,gap=h*0.02;
  x.textBaseline="alphabetic";x.textAlign="left";
  x.font=fMain;const wK=x.measureText("K").width,wR=x.measureText("rward").width;
  const total=wK+gap+br*2+gap+wR;
  let px=cx-total/2;const baseY=cy+h*0.34;
  const ballCy=baseY-h*0.30,xR=px+wK+gap+br*2+gap;
  let kFill=gran;
  if(!color){const g=x.createLinearGradient(0,baseY-h,0,baseY+h*0.2);g.addColorStop(0,"#a3263a");g.addColorStop(1,"#5e0f1d");kFill=g;}
  if(outline){x.lineWidth=Math.max(2,h*0.09);x.strokeStyle="rgba(7,12,26,0.95)";x.lineJoin="round";
    x.font=fMain;x.strokeText("K",px,baseY);x.strokeText("rward",xR,baseY);}
  x.font=fMain;x.fillStyle=kFill;// ⚠ CRITICO: re-imposta fMain (la misura ha lasciato fElite)
  x.fillText("K",px,baseY);
  _cvBall(x,px+wK+gap+br,ballCy,br);
  x.fillText("rward",xR,baseY);
  // sottotitolo "Elite" centrato sotto
  const eY=baseY+eH*1.08;x.font=fElite;x.textAlign="center";
  if(outline){x.lineWidth=Math.max(1.5,eH*0.12);x.strokeStyle="rgba(7,12,26,0.95)";x.lineJoin="round";x.strokeText("Elite",cx,eY);}
  x.fillStyle=amber;x.fillText("Elite",cx,eY);
  x.textAlign="left";
  return total;
}

function buildStadium(scene,homeHex,awayHex,stadCfg={prestige:65,style:0}){
  // Scale by prestige: XL(>88) / LG(>72) / MD(>55) / SM(<55)
  const p=typeof stadCfg==="number"?stadCfg:stadCfg.prestige||65;
  const style=typeof stadCfg==="object"?stadCfg.style||0:0;
  // [6.1.0 VERIFICA MASSIVA PO «stadi piccoli»] la taglia viene dalla CAPIENZA (fonte di verità di
  //   stadiumConfigFor), non più dal solo prestigio: un 61k non può essere geometria LG con curva 13u.
  const _capB=(typeof stadCfg==="object"&&stadCfg.tpl&&stadCfg.tpl.capacity)||null;
  const xl=_capB?_capB>=45000:p>88,lg=_capB?_capB>=26000:p>72,md=_capB?_capB>=12000:p>55;
  // [5.88.0 STADI S2] ASSEMBLATORE: i parametri architettonici arrivano dal template (stadiumConfigFor);
  //   senza template (tpl assente) ogni valore ricade sul comportamento legacy ESATTO → zero regressioni.
  const T=stadCfg.tpl||null;
  /* [giro 46 PO-071 fase 3 — NUOVE TIPOLOGIE. Rosso __CPM_NO_STADI246: gli stadi di prima] borgo · catino · mattoni · arena
     (STADIUM_TEMPLATES, assegnati in stadiumConfigFor). Qui la loro architettura: terrapieni d'erba, coronamento continuo,
     mattoni e frontone, copertura anulare con corona LED; luci, cartelloni e tunnel d'ingresso coerenti con la tipologia. */
  const K46=(T&&T.kind&&!(typeof window!=='undefined'&&window.__CPM_NO_STADI246))?T.kind:null;
  try{if(typeof window!=='undefined')window.__CPM_STADI246={};}catch(_e){}
  const _dK=T?Math.min(T.dist||1,xl?1.00:lg?1.04:1.08):1;// [6.1.0] clamp: mai più il fossato da pista (gap misurati fino a 36u)
  const _hGrad61=_capB?(xl?clamp((_capB-45000)/37000,0,1)*0.20:lg?clamp((_capB-26000)/19000,0,1)*0.18:md?clamp((_capB-12000)/14000,0,1)*0.15:clamp((_capB-3000)/9000,0,1)*0.12):0;// [6.1.0] gradazione DENTRO la classe: 43k ≠ 27k
  const _hK=(T?T.standH:1)*(1+_hGrad61);
  const endZ=(xl?64:lg?56:md?50:44)*_dK;
  let sideX=(xl?78:lg?70:md?64:58)*_dK;
  const endH=(xl?22:lg?16:md?13:10)*_hK*((T&&T.asym)?0.55:1);// sudamericano: una tribuna bassa (asimmetria reale)
  const sideH=(xl?20:lg?14:md?11:8)*_hK;
  const _sudH=sideH*((T&&T.megaCurva)?1.28:1);// tedesco: il "muro" — curva di casa alta ma NON esagerata [6.5.1 Polish D: 1.5→1.28, ~-15%, segnalazione PO]
  const _tiers=T?(!stadCfg.isDesktop?Math.min(T.rings,2):T.rings):2;// mobile cap: max 2 anelli
  const _roofT=T?T.roof:"legacy";// none | west | partial | full | legacy
  const _fenceT=T?T.fence:"legacy";
  const _towerT=T?T.tower:"legacy";
  const endD=xl?28:lg?20:md?16:13;
  const sideD=xl?26:lg?20:md?16:13;
  // [7.71.0 collaudo PO «in alcuni stadi (es. Everton/inglese) la porta non si vede e i cartelloni della curva sono
  //   nascosti»] CAUSA: col template `inglese` (dist 0.85) la curva dietro-porta si avvicina troppo → la sua BASE
  //   (profonda sideD+3) arrivava a world-x ~46-50, DAVANTI ai cartelloni (x=50.2) e ADDOSSO alla porta (48.6),
  //   nascondendoli. FIX template-agnostico: la curva dietro-porta non entra MAI oltre un margine dietro i cartelloni
  //   (front della base ≥ ~51.3). Vale per ogni template/taglia → porta+cartelloni sempre liberi. (endZ/lati intatti.)
  sideX=Math.max(sideX,51.3+((_sudH>sideH?sideD*1.15:sideD)+3)/2);
  const endW=xl?126:lg?118:md?110:100;
  const sideW=xl?84:lg?76:md?68:60;
  // 3DV-12: rimosso crowdBias generico — ora 4 texture separate per settore
  // Style variation: 0=standard, 1=modern dark, 2=compact bowl, 3=traditional
  const roofOpacity=style===1?0.90:style===2?0.70:0.80;
  const roofColor=style===1?0x333344:style===3?0x888877:0x555566;
  const floodH=(xl?32:lg?28:md?24:20)*(K46==="borgo"?0.78:1); // floodlight pole height · [giro 46] borgo: torri basse di paese
  const cM=new THREE.MeshLambertMaterial({color:K46==="mattoni"?(((stadCfg.tpl&&stadCfg.tpl.wallTone===1)?0x7a3f2c:0x6a3527)):(stadCfg.tpl&&stadCfg.tpl.wallTone===1)?0x3d3833:0x32323e});// [5.92.0] cemento caldo/freddo per club · [giro 46] mattoni rossi
  const _grassM46=K46==="borgo"?new THREE.MeshLambertMaterial({color:0x3f6334}):null;/* [giro 46] terrapieno */
  const stM=new THREE.MeshLambertMaterial({color:0x808088});
  const roofColor92=(stadCfg.tpl&&stadCfg.tpl.roofTone!=null)?[roofColor,0x3a3a46,0x6a6a75][stadCfg.tpl.roofTone]||roofColor:roofColor;// [5.92.0] tono tetto per club
  const roofM=new THREE.MeshLambertMaterial({color:roofColor92,transparent:true,opacity:roofOpacity});
  /* [7.437.0 EVOLUTIVA STADI — direttiva PO «coperture: priorità assoluta», livelli piccolo/medio/
     importante/prestigioso] IL LIVELLO ARCHITETTONICO deriva dai parametri GIA' esistenti (capienza
     dal profilo piazza + modernita' del template): 0 provincia (pensilina o nulla) · 1 medio (sbalzo
     con travi) · 2 importante (copertura profonda, reticolo, fascia plexi) · 3 prestigioso
     (monumentale: piloni, stralli, sottotetto illuminato). Nessun campo nuovo nel save. */
  const _lvl437=(function(){const _cp=_capB||((typeof stadCfg==="object"&&stadCfg.tpl&&stadCfg.tpl.capacity))||18000;const _md=(T&&T.mod)||0.4;
    let _l=(_cp>=40000||(_cp>=30000&&_md>=0.7))?3:(_cp>=24000)?2:(_cp>=12000)?1:0;
    /* il TEMPLATE ha una dignita' propria: un 3-anelli/muro/moderno non porta mai la pensilina di
       provincia, qualunque sia la capienza del giorno (vale anche per il force-hook di collaudo) */
    if(T){if(T.rings>=3||T.megaCurva||_md>=0.75)_l=Math.max(_l,2);else if(T.rings>=2)_l=Math.max(_l,1);}
    if(_cp>=52000&&_md>=0.6)_l=3;
    return _l;})();
  const _roofDarkM=new THREE.MeshLambertMaterial({color:0x23262c});/* sottotetto */
  const _plexiM=new THREE.MeshLambertMaterial({color:0xcfe4f2,transparent:true,opacity:0.18,side:THREE.DoubleSide});
  const _ledM437=new THREE.MeshBasicMaterial({color:0xdfe9f5});/* fascia luminosa sottocopertura (basic = sempre accesa) */
  const _aisleM437=new THREE.MeshLambertMaterial({color:0x9aa3ad});/* scale/corridoi radiali */
  const _steelDark437=new THREE.MeshLambertMaterial({color:0x3a4048});/* [7.438.0 collaudo PO «cosa sono questi fili bianchi sulla copertura?? brutti!»] travi e stralli in acciaio SCURO: i cilindri sottili in stM chiaro, a bassa risoluzione, diventavano fili bianchi sulla falda */
  const _vomM437=new THREE.MeshLambertMaterial({color:0x14161c});/* vomitori (accessi scuri) */
  // ── CROWD 2.0 §5 — distribuzione settori dal contesto (computeCrowdContext) + CROWD_CFG.sectors ──
  // Curva Sud (x=+sideX, LATO TABELLONE) SOLO casa/ultras · Curva Nord (x=-sideX) SOLO ospiti (riempita
  // da awayFill: derby=piena, provino=vuota) · Tribuna Est (z=+endZ) casa+famiglie+spicchio ospiti ·
  // Tribuna Ovest (z=-endZ) casa/famiglie/VIP. Mai gruppi ospiti fuori da Nord+spicchio Est.
  const _crowd314=stadCfg.crowd||{fill:0.9,awayFill:0.5,intensity:0.6,tier:"league",seed:1};
  /* [giro 314 · PO-601 «nella serata di presentazione non ci devono essere tifosi ospiti»] MISURATO: la serata chiamava buildStadium col
     secondo colore del club al posto del colore ospite e senza pubblico dichiarato, quindi la Curva Nord e lo spicchio della Tribuna Est
     uscivano come settore OSPITI (colore c2, riempimento 0,5). Con stadCfg.soloCasa314 (lo chiede SOLO la serata) non esiste tifoso
     ospite: ogni settore ha il colore di casa e il riempimento di casa. La partita e le altre scene non passano la voce e restano uguali. */
  const _g314=!!stadCfg.soloCasa314;if(_g314)awayHex=homeHex;
  const crowd=_g314?{..._crowd314,awayFill:_crowd314.fill}:_crowd314;
  const isMob=!stadCfg.isDesktop;
  const SEC=CROWD_CFG.sectors;
  /* [7.187.0 direttiva PO «rendi realistica la COMPATTEZZA del tifo»] finora OGNI settore usava lo stesso fill:
     a metà riempimento anche la curva era mezza vuota — irreale. In uno stadio vero la CURVA (abbonati, ultras) è
     l'ultimo settore a svuotarsi e le TRIBUNE le prime. Qui il riempimento viene REDISTRIBUITO tra i settori a
     somma quasi costante (i posti aggiunti in curva vengono tolti alle tribune, pesati per larghezza) → la
     affluenza dichiarata resta veritiera, cambia solo DOVE sta la gente. L'effetto scala con passione e fedeltà
     della piazza e si spegne sotto il 10% di riempimento (provini/amichevoli: nessun nucleo organizzato). */
  /* [giro 141] la regola vive in settoriFolla141 (src/10): la stessa la leggono gli spalti della partita 2D */
  const _SF141=settoriFolla141(crowd,sideW,endW);
  const _pssC=_SF141.passion,_loyC=_SF141.loyalty,_bfC=_SF141.fill,_ultrasOn=_SF141.ultras,_curvaK=_SF141.curvaK;
  const _fillCurva=_SF141.curvaCasa,_awBase=_SF141.away,_fillCurvaAw=_SF141.curvaOsp,_fillTrib=_SF141.tribuna;
  /* [giro 129 PO-330] FOLLA A SAGOME (rosso __CPM_NO_FOLLA129). Manopola di densita' per la ritirata se il telefono soffre:
     window.__CPM_FOLLA129_DENS o localStorage 'cpm-folla' = 'vera' (default, ~22.000 a 50k/85%) | 'oggi' (la griglia di prima, ~1/3). */
  const _F129=(function(){try{if(typeof window!=='undefined'&&window.__CPM_NO_FOLLA129)return null;if(stadCfg&&stadCfg.noFolla129)return null;/* [giro 192] la presentazione chiede la folla dipinta */
    let d=(typeof window!=='undefined'&&window.__CPM_FOLLA129_DENS)||null;if(!d){try{d=localStorage.getItem('cpm-folla');}catch(_e){}}
    return {dens:d==="oggi"?"oggi":"vera",forma:formaFolla499().forma};}catch(_e){return {dens:"vera",forma:"sagome"};}})();
  const _f129Planes=[];
  const mkSpec=(key,sec,isAway,width,fillOv,rowsMul)=>({key,homeHex,awayHex,width,isMobile:isMob,soloCasa314:_g314,cnt192:stadCfg.cnt192||null,seedKey:key+"_"+(crowd.seed||0),f129:_F129,
    fill:fillOv!=null?fillOv:crowd.fill,intensity:Math.max(0,Math.min(1,(crowd.intensity||0.6)*((sec&&sec.heat)||1))),isAway,sector:sec,wedgeFill:crowd.awayFill,rowsMul:rowsMul||1,/* [7.187.0] calore PER SETTORE */
    passion:_pssC,ultras:!!(sec&&sec.ultras)&&_ultrasOn,meteo23:crowd.meteo23||"",grass:K46==="borgo"&&key!=="tribunaOvest"});
  /* [6.2.0 CROWD-SCALE, collaudo PO «tifosi giganti»] file derivate dall ALTEZZA REALE coperta dalla
     texture con TIFOSO-TARGET ~0.9u (giocatori ~1.9u): anello unico = muro intero con texFull (fronte
     grande + fondo fitto = LOD naturale), 2-3 anelli = banda bassa (52%) sull anello inferiore.
     Il moltiplicatore 5.92 era inefficace sull anello basso (lw fissa a 6 file → extra NaN). */
  const _q92=CROWD_CFG.quality;
  const _rmFor=(sH,oneTier)=>{const covered=oneTier?Math.max(4,sH-2):Math.max(3,sH*0.62-3);
    return Math.max(0.55,Math.min(3.4,(covered/0.9)/(oneTier?(_q92.rowsLow+_q92.rowsUp):_q92.rowsLow)));};
  const _sud1T=!!(T&&T.megaCurva)||_tiers===1,_est1T=!!(T&&T.asym)||_tiers===1;
  const _sudRM=_rmFor(_sudH,_sud1T),_endRM=_rmFor(endH,_est1T),_ovRM=_rmFor(endH,_tiers===1),_nrdRM=_rmFor(sideH,_tiers===1);
  // [6.78.0 direttiva PO] FINALE in campo neutro = TIFO 50/50: Est e Ovest divise a metà tra le due
  //   tifoserie (wedge 0.5, colonne lato Nord = ospiti), curve invariate (Sud casa piena, Nord ospiti piena).
  const _finE=crowd.isFinal?{...SEC.tribunaEst,wedge:0.5}:SEC.tribunaEst;
  const _finO=crowd.isFinal?{...SEC.tribunaOvest,wedge:0.5}:SEC.tribunaOvest;
  const _sud=makeCrowdTex(mkSpec("curvaSud",SEC.curvaSud,false,sideW,_fillCurva,_sudRM));/* [7.187.0] curva compatta */
  const _nord=makeCrowdTex(mkSpec("curvaNord",SEC.curvaNord,true,sideW,_fillCurvaAw,_nrdRM));
  const _est=makeCrowdTex(mkSpec("tribunaEst",_finE,false,endW,_fillTrib,_endRM));/* [7.187.0] tribune: le prime a svuotarsi */
  const _ovest=makeCrowdTex(mkSpec("tribunaOvest",_finO,false,endW,_fillTrib,_ovRM));
  const crowdAnims=_F129?null:[_ovest.redraw,_est.redraw,_sud.redraw,_nord.redraw];/* [giro 129] a sagome nessuna tela si ridisegna: il tifo e' nel vertex shader */

  // Helper: gradinata a DUE ANELLI inclinati verso il campo (§1 profondità reale, via muro piatto)
  // + LOD1 (§2): prime file di BUSTI 3D instanziati (2 draw call per settore, bob solo nei burst)
  /* [7.301.0 richiesta PO «striscioni con logo e nome della competizione sui muretti delle tribune»] Fascia
     brandizzata sul MURETTO (la base in cemento davanti a ogni settore, la stessa quota a cui il 3DV-TIFO appende
     gli striscioni): fondo scuro, filetti nel colore della competizione e il motivo «badge + NOME» ripetuto, come
     le fasce a bordo campo delle coppe vere. UNA texture per tutto lo stadio, ripetuta per la larghezza del
     settore → 4 mesh e 1 canvas: costo trascurabile anche su mobile. */
  const _compBanner=(function(){try{
    const _c=(stadCfg.comp&&stadCfg.comp.lbl)?stadCfg.comp:null;if(!_c)return null;
    /* [7.309.0 collaudo PO «gli striscioni della competizione si accavallano tra di loro» + «per logo intendo
       ad esempio il logo con le stelle della bandiera europea e l'acronimo KCC»]
       DUE difetti nella prima stesura. (a) ACCAVALLAMENTO: la piastrella era larga 512px ma il nome ci veniva
       scritto a 58px senza misurarlo — «KORWARD CHAMPIONS CUP» occupa ~670px, quindi sbordava DENTRO la
       piastrella successiva e si sovrapponeva al suo motivo: da qui il «KORWARD CHA…KORWARD CH» dello
       screenshot. (b) IL LOGO: era il badge generico del gioco, non un marchio della COMPETIZIONE.
       Ora ogni piastrella contiene UN solo motivo, costruito per non toccare mai i bordi: emblema a CORONA
       DI STELLE nel colore della competizione con la SIGLA al centro (KCC/KEC/KCF…), poi la sigla in grande
       e il nome per esteso sotto — entrambi FIT-TO-WIDTH (misurati e rimpiccioliti finche' entrano nello
       spazio disponibile), quindi nessun testo puo' piu' invadere la piastrella accanto. */
    const cv=document.createElement("canvas");cv.width=1024;cv.height=128;const x=cv.getContext("2d");
    const col=_c.col||"#d27f8c";
    const nm=String(_c.lbl||"").toUpperCase().replace(/\s+/g," ").trim();
    /* la SIGLA: quella ufficiale del gioco se il nome e' una coppa europea, altrimenti le iniziali delle
       parole (KORWARD CHAMPIONS CUP → KCC · LEGA A → LA), sempre 2-4 lettere. */
    const _sig=(function(){try{
      if(typeof EURO_SIGLA==="object")for(const k in EURO_SIGLA){const v=EURO_SIGLA[k];if(v&&nm.indexOf(v)>=0)return v;}
      const w=nm.split(/[^A-ZÀ-Ý0-9]+/).filter(t=>t&&!/^(DI|DE|DEL|DELLA|IL|E)$/.test(t));/* i token di UNA lettera/cifra contano: sono i marcatori di categoria (LEGA A → LA · PRIMAVERA 1 → P1) */
      const ini=w.map(t=>t[0]).join("");
      return (ini.length>=2?ini:nm.replace(/[^A-Z0-9]/g,"")).slice(0,4)||"CUP";
    }catch(_e){return "CUP";}})();
    const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,"#111a27");g.addColorStop(0.5,"#0b1220");g.addColorStop(1,"#0a0f1a");
    x.fillStyle=g;x.fillRect(0,0,1024,128);
    x.fillStyle=col;x.globalAlpha=0.9;x.fillRect(0,0,1024,7);x.fillRect(0,121,1024,7);x.globalAlpha=1;
    /* testo che si RIMPICCIOLISCE finche' entra: la misura e' la sola difesa contro lo sbordo */
    const _fit=(txt,maxW,px,weight)=>{let f=px;x.font=(weight||"800")+" "+f+"px system-ui,Segoe UI,Arial";
      let w=x.measureText(txt).width;
      while(w>maxW&&f>10){f-=1;x.font=(weight||"800")+" "+f+"px system-ui,Segoe UI,Arial";w=x.measureText(txt).width;}
      return f;};
    /* EMBLEMA: corona di 12 stelle (come le bandiere delle competizioni continentali) + sigla al centro */
    const _star=(cx,cy,r,rot)=>{x.beginPath();
      for(let i=0;i<10;i++){const a=rot+i*Math.PI/5,rr=(i%2===0)?r:r*0.44;
        const px2=cx+Math.cos(a-Math.PI/2)*rr,py2=cy+Math.sin(a-Math.PI/2)*rr;
        i?x.lineTo(px2,py2):x.moveTo(px2,py2);}
      x.closePath();x.fill();};
    const _emblem=(cx,cy,R)=>{
      x.save();
      x.fillStyle="#0d1524";x.beginPath();x.arc(cx,cy,R,0,Math.PI*2);x.fill();
      x.strokeStyle=col;x.lineWidth=Math.max(2,R*0.09);x.globalAlpha=0.95;x.beginPath();x.arc(cx,cy,R,0,Math.PI*2);x.stroke();x.globalAlpha=1;
      x.fillStyle=col;
      for(let i=0;i<12;i++){const a=i*Math.PI/6-Math.PI/2;_star(cx+Math.cos(a)*R*0.74,cy+Math.sin(a)*R*0.74,R*0.135,0);}
      x.fillStyle="#f2f5fa";x.textAlign="center";x.textBaseline="middle";
      const fs=_fit(_sig,R*1.02,Math.round(R*0.62),"900");x.font="900 "+fs+"px system-ui,Segoe UI,Arial";
      x.fillText(_sig,cx,cy+1);
      x.restore();};
    const unit=1024/2;/* due piastrelle per canvas: il motivo resta leggibile anche sui settori stretti */
    for(let u=0;u<2;u++){const ox=u*unit;
      const R=42,ex=ox+16+R,tx=ox+16+R*2+18,tw=unit-(tx-ox)-26;/* margine 26px a destra: mai a filo del bordo */
      _emblem(ex,64,R);
      x.textAlign="left";x.textBaseline="alphabetic";
      const f1=_fit(_sig,tw,46,"900");x.font="900 "+f1+"px system-ui,Segoe UI,Arial";
      x.fillStyle="#f2f5fa";x.fillText(_sig,tx,60);
      const f2=_fit(nm,tw,26,"700");x.font="700 "+f2+"px system-ui,Segoe UI,Arial";
      x.fillStyle="rgba(226,232,240,0.78)";x.fillText(nm,tx,96);
      x.strokeStyle=col;x.globalAlpha=0.45;x.lineWidth=3;x.beginPath();x.moveTo(ox+unit-13,30);x.lineTo(ox+unit-13,98);x.stroke();x.globalAlpha=1;}
    const t=new THREE.CanvasTexture(cv);t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;
    return t;
  }catch(_e){return null;}})();
  const frontRows=[];
  const addStand=(cx,cz,rotY,standW,standD,standH,crowdObj,frontFill,isHome,isAway,opts)=>{
    opts=opts||{};const _nt=opts.tiers||2,_roofOn=opts.roofOn!==false;// anelli variabili + tetto per-settore (S2)
    const g=new THREE.Group();
    // struttura posteriore in cemento (chiude la sagoma dello stadio dietro l'anello alto)
    const _bank46=!!opts.bank&&!!_grassM46;/* [giro 46] borgo: terrapieno d'erba al posto della gradinata in cemento */
    const back=new THREE.Mesh(new THREE.BoxGeometry(standW,standH,standD*0.26),_bank46?_grassM46:cM);
    back.position.set(0,standH/2,standD*0.36);back.receiveShadow=true;g.add(back);
    if(_bank46){/* il fianco esterno del terrapieno scende verso la campagna */
      const _bz=standD*0.49,_run=standH*1.7,_L=Math.hypot(_run,standH+0.8);
      const sl=new THREE.Mesh(new THREE.PlaneGeometry(standW,_L),_grassM46);sl.position.set(0,(standH+0.8)/2,_bz+_run/2);
      sl.rotation.x=-Math.atan2(_run,standH+0.8);g.add(sl);}
    const mkTier=(z0,y0,z1,y1,tex,band129)=>{
      const dz=z1-z0,dy=y1-y0,L=Math.hypot(dz,dy);
      const m=new THREE.MeshLambertMaterial({color:0xffffff,map:tex,side:THREE.DoubleSide});
      const _pg=new THREE.PlaneGeometry(standW,L);
      if(crowdObj.f129){const ts=crowdObj.tierSplit,v0=band129==="low"?0:band129==="up"?ts:0,v1=band129==="low"?ts:1;/* [giro 129] banda scelta con le UV: una texture sola */
        const uv=_pg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,v0+uv.getY(i)*(v1-v0));uv.needsUpdate=true;}
      const t=new THREE.Mesh(_pg,m);
      if(crowdObj.f129)_f129Planes.push({mesh:t,obj:crowdObj,band:band129||"full",W:standW,L});
      t.position.set(0,(y0+y1)/2,(z0+z1)/2);t.rotation.x=Math.atan2(dz,dy);// fronte-basso → retro-alto
      t.userData.tier127=1;/* [giro 127 PO-329] gradone riconoscibile dal testimone di sola prova __CPM_G127 (faccia posteriore in vista) */
      g.add(t);return m;
    };
    // pendenze da vero stadio (~33°/42°): più piatte, dalla camera broadcast alta si vedrebbero di taglio
    let mLow,mUp;
    if(_nt===1){// anello UNICO ripido (provincia/comunale · curva-muro tedesca)
      mLow=mkTier(-standD/2+0.6,3.0,standD*0.40,standH+0.6,crowdObj.texFull,"full");/* [6.2.0 CROWD-SCALE] muro intero = canvas INTERA · [6.5.1 Polish D] top arretrato 0.30→0.40 + cap +1.0→+0.6 → RAKE più dolce (stessa altezza distribuita su più profondità = incline meno ripido) */
      mUp=mkTier(standD*0.40,standH+0.6,standD*0.44,standH+0.8,crowdObj.texUp,"up");// fascia sommitale minima (tiene vivo texUp) · [6.5.1] start allineato al nuovo top di mLow
    }else{
      mLow=mkTier(-standD/2+0.6,3.0,-standD*0.10,standH*0.62,crowdObj.texLow,"low");
      mUp=mkTier(-standD*0.02,standH*0.68,standD*0.32,standH+1.4,crowdObj.texUp,"up");
      const walk=new THREE.Mesh(new THREE.BoxGeometry(standW,0.5,standD*0.10),cM);
      walk.position.set(0,standH*0.645,-standD*0.06);g.add(walk);
      if(_nt>=3){// terzo anello (spagnolo/sudamericano): riusa texUp, arretrato e più alto
        mkTier(standD*0.34,standH+1.6,standD*0.52,standH*1.34+2.2,crowdObj.texUp,"up");
        const walk2=new THREE.Mesh(new THREE.BoxGeometry(standW,0.5,standD*0.08),cM);
        walk2.position.set(0,standH+1.5,standD*0.33);g.add(walk2);
      }
    }
    /* [7.437.0 EVOLUTIVA STADI — «evita l'effetto massa geometrica ripetuta»] STRATIFICAZIONE:
       parapetti sul fronte degli anelli, SCALE RADIALI sopra i gradoni (i corridoi che spezzano la
       texture-folla in settori), VOMITORI scuri sul camminamento. Tutta geometria condivisa, ~15
       mesh per tribuna. */
    if(!_bank46){const _lvS=opts.lvl!=null?opts.lvl:_lvl437;
      const _mkRail=(y,z)=>{const r=new THREE.Mesh(new THREE.BoxGeometry(standW,0.34,0.12),stM);r.position.set(0,y,z);g.add(r);};
      _mkRail(3.15,-standD/2+0.55);/* balaustra fronte-campo dell'anello basso */
      if(_nt>1)_mkRail(standH*0.68+0.2,-standD*0.02-0.05);/* fronte anello alto */
      const _mkAisle=(z0,y0,z1,y1)=>{const dz=z1-z0,dy=y1-y0,L=Math.hypot(dz,dy);
        const _na=Math.max(3,Math.round(standW/18));
        for(let ai=0;ai<_na;ai++){const ax=-standW/2+(ai+0.5)*standW/_na;
          const st2=new THREE.Mesh(new THREE.PlaneGeometry(0.9,L*0.96),_aisleM437);
          st2.position.set(ax,(y0+y1)/2+0.06,(z0+z1)/2-0.03);st2.rotation.x=Math.atan2(dz,dy);g.add(st2);}};
      if(_nt===1)_mkAisle(-standD/2+0.6,3.0,standD*0.40,standH+0.6);
      else{_mkAisle(-standD/2+0.6,3.0,-standD*0.10,standH*0.62);_mkAisle(-standD*0.02,standH*0.68,standD*0.32,standH+1.4);}
      if(_nt>1){const _nv=Math.max(2,Math.round(standW/26));
        for(let vi=0;vi<_nv;vi++){const vx=-standW/2+(vi+0.7)*standW/_nv;
          const vm=new THREE.Mesh(new THREE.BoxGeometry(1.8,1.15,0.6),_vomM437);
          vm.position.set(vx,standH*0.645+0.85,-standD*0.06);g.add(vm);}}
    }
    // Concrete base strip
    const _v411=opts.varco411||null;/* [giro 411 PO-677] il basamento della Tribuna Ovest ha il corridoio del tunnel: tre blocchi invece di uno */
    if(!_v411){const base=new THREE.Mesh(new THREE.BoxGeometry(standW+2,3,standD+3),_bank46?_grassM46:cM);
    base.position.set(0,1.5,0);g.add(base);}
    else{/* [giro 411 PO-677 «sembrano appiccicati al tunnel» — rosso __CPM_NO_G411: il blocco pieno col piano nero davanti]
        in locale il campo sta a -z: il corridoio (largo _v411.w, profondo _v411.d dalla faccia campo) e' scavato al centro del
        basamento; ai lati due blocchi a tutta profondita', dietro il corridoio il resto del blocco; sopra il corridoio il soffitto. */
      const _BW=standW+2,_BD=standD+3,_cw=_v411.w,_cd=Math.min(_v411.d,_BD-0.4),_sw=(_BW-_cw)/2,_bm=_bank46?_grassM46:cM;
      [-1,1].forEach(sd=>{const b=new THREE.Mesh(new THREE.BoxGeometry(_sw,3,_BD),_bm);b.position.set(sd*(_cw/2+_sw/2),1.5,0);g.add(b);});
      const bk=new THREE.Mesh(new THREE.BoxGeometry(_cw,3,_BD-_cd),_bm);bk.position.set(0,1.5,-_BD/2+_cd+(_BD-_cd)/2);g.add(bk);
      const cl=new THREE.Mesh(new THREE.BoxGeometry(_cw,0.25,_cd),_bm);cl.position.set(0,2.875,-_BD/2+_cd/2);g.add(cl);}
    if(_compBanner){/* [7.301.0] striscione della competizione sulla FACCIA CAMPO del muretto (in locale il campo
        sta a -z: stessa convenzione dei gradoni, che partono da -standD/2) */
      const _bw=standW+2,_bh=1.7,_m=_compBanner.clone();
      _m.wrapS=THREE.RepeatWrapping;_m.repeat.set(Math.max(1,Math.round(_bw/26)),1);_m.needsUpdate=true;
      if(_v411){/* [giro 411] la fascia si interrompe sulla bocca del corridoio: due tratti, uno per lato */
        const _sw=(_bw-_v411.w)/2,_m2=_compBanner.clone();_m2.wrapS=THREE.RepeatWrapping;_m2.repeat.set(Math.max(1,Math.round(_sw/26)),1);_m2.needsUpdate=true;
        [-1,1].forEach(sd=>{const _bq=new THREE.Mesh(new THREE.PlaneGeometry(_sw,_bh),new THREE.MeshBasicMaterial({map:_m2}));_bq.position.set(sd*(_v411.w/2+_sw/2),1.85,-(standD+3)/2-0.06);_bq.rotation.y=Math.PI;g.add(_bq);});}
      const _bn=_v411?null:new THREE.Mesh(new THREE.PlaneGeometry(_bw,_bh),new THREE.MeshBasicMaterial({map:_m}));
      if(_bn){
      /* [7.306.1 collaudo PO «sui muretti gli striscioni della competizione non ci sono, solo quelli dei
         tifosi»] la fascia c'era ma spariva: per tenerla SOTTO ai teli degli ultras le avevo messo
         `renderOrder:-2` + `depthWrite:false`, cioe' disegnata PRIMA di tutto e senza scrivere profondita' —
         e il muro di cemento, opaco e disegnato dopo, la ricopriva. (Su qualche settore sopravviveva per puro
         ordine di traversata della scena: da qui il «a volte si vede».) Ora e' un opaco normale, 0.06 davanti
         alla faccia del muro: occlude il cemento per profondita' REALE. La gerarchia col tifo resta perche' i
         teli ultras sono TRASPARENTI (quindi disegnati dopo ogni opaco) e appesi piu' avanti, a 0.14. */
      _bn.position.set(0,1.85,-(standD+3)/2-0.06);_bn.rotation.y=Math.PI;g.add(_bn);}}
    // Roof: PENSILINA arretrata sopra il fondo dell'anello alto — il vecchio sbalzo in avanti, visto
    // dalla camera broadcast alta, COPRIVA l'anello inferiore (banda opaca al posto dei tifosi)
    if(_roofOn){
      const _rTop=(_nt>=3)?standH*1.34+2.4:standH+1.8;
      const _lv=opts.lvl!=null?opts.lvl:_lvl437;
      if(_lv<=0){/* PROVINCIA: la pensilina storica, con due pilastrini in piu' per non sembrare sospesa */
        const roof=new THREE.Mesh(new THREE.BoxGeometry(standW+8,0.8,standD*0.20),roofM);
        roof.position.set(0,_rTop,standD*((_nt>=3)?0.52:0.34));roof.rotation.x=0.10;g.add(roof);
        [-standW/2+4,-standW/6,standW/6,standW/2-4].map(px=>(opts.varco411&&Math.abs(px)<opts.varco411.w/2+0.6)?(px<0?-1:1)*(opts.varco411.w/2+0.6):px).forEach(px=>{/* [giro 411] mai dentro il corridoio */
          const pl=new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.28,_rTop+0.2,8),stM);
          pl.position.set(px,_rTop/2,standD*((_nt>=3)?0.48:0.30));g.add(pl);});
      } else {/* [7.437.0] COPERTURA VERA A SBALZO: falda che copre l'anello alto, sottotetto scuro,
          travi reticolari istanziate dal retro al filo, piloni posteriori; dal liv.2 fascia frontale
          plexi + striscia luminosa; al liv.3 piloni alti sopra il tetto con STRALLI e falda piu' profonda. */
        const _dp=standD*(_lv>=3?0.62:_lv>=2?0.52:0.40);/* profondita' falda */
        const _zBack=standD*((_nt>=3)?0.52:0.36);/* attacco posteriore */
        const _zFront=_zBack-_dp;/* filo campo della falda */
        const _slope=_lv>=3?0.16:0.12;
        const roof=new THREE.Mesh(new THREE.BoxGeometry(standW+8,0.55,_dp),roofM);
        roof.position.set(0,_rTop+Math.sin(_slope)*_dp*0.5,_zBack-_dp/2);roof.rotation.x=_slope;g.add(roof);
        const under=new THREE.Mesh(new THREE.PlaneGeometry(standW+7.6,_dp*0.96),_roofDarkM);
        under.position.set(0,_rTop-0.34+Math.sin(_slope)*_dp*0.5,_zBack-_dp/2);under.rotation.x=Math.PI/2+_slope;g.add(under);
        /* fascia di gronda sul filo (bordo visibile dalla broadcast) */
        const fascia=new THREE.Mesh(new THREE.BoxGeometry(standW+8,1.1,0.35),stM);
        fascia.position.set(0,_rTop+0.1,_zFront);g.add(fascia);
        /* [7.439.0 collaudo PO «tralicci sulle coperture brutti e senza senso»] le aste diagonali
           spuntavano SOPRA la falda dalle inquadrature basse. Ora CENTINE sotto-falda: costole
           trasversali che seguono la pendenza, sempre SOTTO il piano del tetto — la struttura si
           legge dall'interno dello stadio, il profilo esterno resta pulito. */
        const _nTr=Math.max(4,Math.round((standW+8)/(_lv>=3?8:11)));
        const rib=new THREE.InstancedMesh(new THREE.BoxGeometry(0.5,0.42,_dp*0.94),_steelDark437,_nTr);
        rib.frustumCulled=false;const _tm=new THREE.Matrix4();const _te=new THREE.Euler(_slope,0,0);
        for(let ti=0;ti<_nTr;ti++){const tx=-standW/2-3+(ti+0.5)*(standW+8)/_nTr;
          _tm.makeRotationFromEuler(_te);_tm.setPosition(tx,_rTop-0.62+Math.sin(_slope)*_dp*0.5,_zBack-_dp/2);rib.setMatrixAt(ti,_tm);}
        g.add(rib);
        /* piloni posteriori */
        const _nPy=_lv>=3?5:_lv>=2?4:3;
        const _pyTop=_rTop+Math.sin(_slope)*_dp+1.0;/* appena sopra il colmo posteriore, mai antenne nel cielo */
        for(let pi=0;pi<_nPy;pi++){let px=-standW/2+2+(pi+0.5)*(standW-4)/_nPy;if(opts.varco411&&Math.abs(px)<opts.varco411.w/2+0.6)px=(px<0?-1:1)*(opts.varco411.w/2+0.6);/* [giro 411] nessun pilone dentro il corridoio del tunnel: si sposta di lato */
          const pl=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.44,_pyTop,8),stM);
          pl.position.set(px,_pyTop/2,_zBack+0.6);g.add(pl);}
        if(_lv>=3){/* PORTALE posteriore: una trave di colmo continua che lega i piloni — il disegno
            «da grande impianto» senza pali e cavi che bucano il profilo */
          const portal=new THREE.Mesh(new THREE.BoxGeometry(standW+6,1.2,1.0),_steelDark437);
          portal.position.set(0,_pyTop+0.4,_zBack+0.6);g.add(portal);}
        if(_lv>=2){/* fascia frontale semitrasparente sotto la gronda (vetro/policarbonato) */
          const px2=new THREE.Mesh(new THREE.PlaneGeometry(standW+7,2.0),_plexiM);
          px2.position.set(0,_rTop-1.2,_zFront+0.02);g.add(px2);
          /* striscia luminosa sottocopertura */
          const led=new THREE.Mesh(new THREE.BoxGeometry(standW+6,0.16,0.16),_ledM437);
          led.position.set(0,_rTop-0.55,_zFront+0.35);g.add(led);}
        if(opts.gable){/* [giro 46] STORICO IN MATTONI: frontone sul colmo della tribuna principale, nel colore del club con cornice chiara */
          const _gw=Math.min(26,standW*0.24),_gh=_gw*0.26;
          const _tri=(w,h)=>{const sh=new THREE.Shape();sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(0,h);sh.lineTo(-w/2,0);return new THREE.ShapeGeometry(sh);};
          const gT=new THREE.Mesh(_tri(_gw+1.2,_gh+0.5),new THREE.MeshLambertMaterial({color:0xe9e2d0,side:THREE.DoubleSide}));
          gT.position.set(0,_rTop+0.2,_zFront+0.05);g.add(gT);
          const gC=new THREE.Mesh(_tri(_gw,_gh),new THREE.MeshLambertMaterial({color:new THREE.Color(homeHex),side:THREE.DoubleSide}));
          gC.position.set(0,_rTop+0.45,_zFront-0.02);g.add(gC);
          try{if(typeof window!=='undefined')(window.__CPM_STADI246=window.__CPM_STADI246||{}).gable=true;}catch(_e){}}
      }
    }
    // Fence rail at pitch-side bottom
    if(_bank46)try{if(typeof window!=='undefined'){const w=(window.__CPM_STADI246=window.__CPM_STADI246||{});w.bank=(w.bank|0)+1;}}catch(_e){}
    if(_fenceT!=="none"){// inglese: niente recinzione, tribune a filo campo
      const _fH=_fenceT==="high"?2.6:_fenceT==="plexi"?1.1:0.9;// sudamericano alta · moderna plexi · legacy/metal
      const _fM=_fenceT==="plexi"?new THREE.MeshLambertMaterial({color:0xbfd8e8,transparent:true,opacity:0.35}):new THREE.MeshLambertMaterial({color:_fenceT==="high"?0x3a3f46:0x2a6038});
      const fence=new THREE.Mesh(new THREE.BoxGeometry(standW,_fH,0.3),_fM);
      fence.position.set(0,_fH/2,-(standD/2+0.15));g.add(fence);
    }
    // LOD1 — prime file 3D: busti instanziati appena dietro la balaustra (seedati, deterministici)
    let front=null;
    const nFront=Math.round(CROWD_CFG.anim.frontRowPerStand*Math.min(1,(frontFill||0)*1.4));
    if(nFront>2&&!crowdObj.f129){/* [giro 129] a sagome le prime file sono gia' persone: niente busti cilindro+sfera */
      let fs=Math.abs(hashStr("front_"+cx+"_"+cz+"_"+(crowd.seed||0)))>>>0;
      const fr=()=>{fs=(fs*1664525+1013904223)>>>0;return fs/4294967296;};
      const teamHex=isAway?awayHex:homeHex;
      const CLT=["#2b3a55","#7a2b2b","#2f5d3a","#4a3b6b","#6b6f78","#3a3f4a","#5a4030"];
      const SKT=[0xf5c5a3,0xe8a870,0xc8956a,0xa06a42,0x8B5030,0x5f3818];
      const body=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.17,0.24,0.95,6),new THREE.MeshLambertMaterial({color:0xffffff}),nFront);
      const head=new THREE.InstancedMesh(new THREE.SphereGeometry(0.145,7,5),new THREE.MeshLambertMaterial({color:0xffffff}),nFront);
      body.frustumCulled=false;head.frustumCulled=false;
      const bases=[],headBases=[],ph=new Float32Array(nFront);
      const _m=new THREE.Matrix4(),_col=new THREE.Color();
      for(let i=0;i<nFront;i++){
        const x=-standW*0.46+(i+0.5)/nFront*standW*0.92+(fr()-0.5)*1.2;
        const z=-standD/2+0.95+fr()*0.5, s=0.72+fr()*0.24, sy=fr()<0.30?s*0.78:s;// alcuni seduti · [6.2.0 CROWD-SCALE] ridotti ~15% (collaudo PO)
        const y=3.0+0.48*sy;
        const bm=new THREE.Matrix4().makeScale(s,sy,s);bm.setPosition(x,y,z);bases.push(bm);
        const hm=new THREE.Matrix4().makeScale(s,s,s);hm.setPosition(x,y+0.62*sy,z);headBases.push(hm);
        body.setMatrixAt(i,bm);head.setMatrixAt(i,hm);
        _col.set(fr()<0.72?teamHex:CLT[(fr()*CLT.length)|0]);_col.multiplyScalar(0.8+fr()*0.35);body.setColorAt(i,_col);
        _col.set(SKT[(fr()*SKT.length)|0]);head.setColorAt(i,_col);
        ph[i]=fr()*6.28;
      }
      g.add(body);g.add(head);
      front={body,head,n:nFront,bases,headBases,ph,isHome:!!isHome};
      frontRows.push(front);
    }
    g.position.set(cx,0,cz);g.rotation.y=rotY;
    g.userData.dim127={W:standW,D:standD,H:standH};/* [giro 127 PO-329] volume della tribuna per il testimone __CPM_G127 */
    scene.add(g);return {mats:[mLow,mUp],front,g};
  };

  // Settori — Ovest/Est dietro le porte visive (z±), curve sui lati corti (x±)
  // FIX rotazioni tribune di fondo: con rotY 0/π invertite il fronte (recinzione+anelli) guardava FUORI
  // dallo stadio — invisibile coi vecchi box-folla a 6 facce, evidente con le gradinate inclinate.
  // [5.88.0 S2] tetto per settore: none=nessuno · west=solo Ovest · partial=Est+Ovest · full/legacy=tutti
  const _roofFor=k=>{if(_roofT==="none")return false;/* catino aperto: identita' (sudamericano) */
    if(_lvl437>=2)return true;/* [7.438.0 collaudo PO «la copertura, soprattutto negli stadi importanti, deve esserci anche in curva!»] dal livello importante l'anello di copertura e' COMPLETO: le curve non restano scoperte */
    return _roofT==="legacy"||_roofT==="full"?true:_roofT==="west"?k==="ovest":(_roofT==="partial"?(k==="ovest"||k==="est"):true);};
  /* [giro 411 PO-677] corridoio del tunnel scavato nel basamento della Tribuna Ovest (bocca a meta' campo, giro 245): largo quanto la
     luce della bocca (5,4), profondo fin davanti alla struttura posteriore della tribuna, al massimo 14. Rosso __CPM_NO_G411. */
  const _G411=!(typeof window!=='undefined'&&(window.__CPM_NO_G411||window.__CPM_NO_STADI246||window.__CPM_NO_G245));
  const _v411=_G411?{w:5.4,d:Math.max(4,Math.min(14,(endD+3)/2+0.23*endD-0.15))}:null;
  const _ovStand=addStand(0,-endZ,Math.PI, endW,endD,endH,_ovest,crowd.fill,true,false,{tiers:_tiers,roofOn:_roofFor("ovest"),gable:K46==="mattoni",varco411:_v411});   // Tribuna Ovest — casa/famiglie/VIP
  /* [giro 860 · PO-1087] il PALCO VIP della Tribuna Ovest (campata centrale della fila alta dell'anello basso, x fra 40 e 60% della
     tribuna): un punto sulla gradinata, nel riferimento della tribuna (il fronte guarda -z), per il padre del figlio d'arte. x locale +6:
     dentro il palco (largo +-0,1 x endW) e fuori dal varco del tunnel (+-4,77, giro 245). Il gruppo della tribuna gira con lo stadio
     alla ripresa (7.732): chi ci siede sopra ne e' figlio. */
  let _vip860=null;try{if(_ovStand&&_ovStand.g&&!(typeof window!=='undefined'&&window.__CPM_NO_G860)){const nt=_tiers||2;
    const z0=-endD/2+0.6,y0=3.0,z1=nt===1?endD*0.40:-endD*0.10,y1=nt===1?endH+0.6:endH*0.62,f=nt===1?Math.max(0.2,((_ovest&&_ovest.tierSplit)||0.62)-0.05):0.93;
    _vip860={g:_ovStand.g,x:Math.min(6,endW*0.09),y:+(y0+f*(y1-y0)).toFixed(3),z:+(z0+f*(z1-z0)).toFixed(3),pend:Math.atan2(y1-y0,z1-z0)};}}catch(_e860){_vip860=null;}
  const _esStand=addStand(0, endZ,0,       endW,endD,endH,_est,crowd.fill,true,false,{tiers:(T&&T.asym)?1:_tiers,roofOn:_roofFor("est"),bank:K46==="borgo"});     // Tribuna Est — casa + spicchio ospiti (asym: bassa a 1 anello)
  const _sudStand=addStand(sideX, 0, Math.PI/2, sideW,(_sudH>sideH?sideD*1.15:sideD),_sudH,_sud,crowd.fill,true,false,{tiers:(T&&T.megaCurva)?1:_tiers,roofOn:_roofFor("sud"),bank:K46==="borgo"});// [5.89.1 HOTFIX] un argomento in PIÙ (sideD duplicato) scalava tutti i parametri → crowdObj arrivava come NUMERO → curva Sud BIANCA senza tifosi/bandiere in ogni partita (segnalazione PO con screenshot)   // Curva Sud (tabellone) — SOLO casa · tedesco: MURO a 1 anello
  const _nordStand=addStand(-sideX,0,-Math.PI/2, sideW,sideD,sideH,_nord,crowd.awayFill,false,true,{tiers:_tiers,roofOn:_roofFor("nord"),bank:K46==="borgo"});// Curva Nord — SOLO ospiti
  const homeMats=[..._sudStand.mats,..._ovStand.mats,..._esStand.mats];
  const awayMats=[..._nordStand.mats];
  // Corner sections — filled or open based on style
  const hasCorners=T?(T.corner!=="open"):(style!==3); // [5.88.0 S2] template: open=angoli liberi · closed/curve=pieni · legacy: style 3 aperti
  if(hasCorners)[[-sideX,-endZ,Math.PI/4],[sideX,-endZ,-Math.PI/4],[-sideX,endZ,3*Math.PI/4],[sideX,endZ,-3*Math.PI/4]].forEach(([x,z,ry])=>{
    const cH=Math.round((endH+sideH)/2)*0.8;
    // angoli vicino Curva Sud (+x, casa) → texture casa; vicino Curva Nord (-x) → texture ospiti
    if(!(typeof window!=='undefined'&&window.__CPM_NO_ANGOLI70)){/* [7.999.70 stadi fase 2 — galleria fase 1: «blocco a puntini dietro la curva». Rosso __CPM_NO_ANGOLI70]
       IL SETTORE D'ANGOLO ERA UN CUBO col pubblico dipinto su TUTTE e sei le facce: visto di sbieco, una torre rosa a puntini.
       Ora e' una GRADINATA: rampa inclinata verso il campo (il lato +z locale guarda il centro con questa ry) col pubblico
       sopra, fianchi triangolari e muro posteriore in cemento. Stessa impronta 24×24 e stessa altezza. */
      const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;
      const _y0=1.6,_run=24,_rise=Math.max(1,cH-_y0),_th=Math.atan2(_rise,_run),_len=Math.hypot(_run,_rise);
      const ramp=new THREE.Mesh(new THREE.PlaneGeometry(24,_len),new THREE.MeshLambertMaterial({color:0xffffff,map:x>0?_sud.texFull:_nord.texFull}));
      ramp.position.set(0,_y0+_rise/2,0);ramp.rotation.x=-(Math.PI/2-_th);g.add(ramp);
      if(_F129)_f129Planes.push({mesh:ramp,obj:x>0?_sud:_nord,band:"full",W:24,L:_len});
      const back=new THREE.Mesh(new THREE.BoxGeometry(24,cH,0.8),cM);back.position.set(0,cH/2,-12.4);g.add(back);
      const _sh=new THREE.Shape();_sh.moveTo(12,0);_sh.lineTo(-12.8,0);_sh.lineTo(-12.8,cH);_sh.lineTo(12,_y0);_sh.lineTo(12,0);
      const _sg=new THREE.ShapeGeometry(_sh);
      [-12,12].forEach(sx=>{const sd=new THREE.Mesh(_sg,new THREE.MeshLambertMaterial({color:cM.color,side:THREE.DoubleSide}));sd.rotation.y=-Math.PI/2;sd.position.set(sx,0,0);g.add(sd);});
      scene.add(g);try{if(typeof window!=='undefined')(window.__CPM_ANGOLI70=window.__CPM_ANGOLI70||{n:0}).n++;}catch(_e){}
    }else{
    const cm=new THREE.Mesh(new THREE.BoxGeometry(24,cH,24),new THREE.MeshLambertMaterial({color:0xffffff,map:x>0?_sud.texFull:_nord.texFull}));
    cm.position.set(x,cH/2,z);cm.rotation.y=ry;scene.add(cm);}
    const cb=new THREE.Mesh(new THREE.BoxGeometry(24,2,24),cM);cb.position.set(x,1,z);scene.add(cb);
  });

  /* [giro 46 PO-071 fase 3] CORONAMENTO CONTINUO (catino) / CORONA LED con copertura anulare (arena): un anello che lega le
     quattro sommita' passando sopra gli angoli — la firma che separa queste due tipologie da tutte le altre. Otto segmenti in
     UNA InstancedMesh per materiale (1-2 draw call), piu' quattro falde d'angolo nell'arena. */
  let _crown46=0;
  if(K46==="catino"||K46==="arena"){try{
    const _isA=K46==="arena";
    const _topOf=(H,D,nt)=>{if(!_isA)return {y:H+1.25,z:D*0.47};
      const rT=nt>=3?H*1.34+2.4:H+1.8,lv=_lvl437,dp=D*(lv>=3?0.62:lv>=2?0.52:0.40),sl=lv>=3?0.16:0.12;
      return {y:rT+Math.sin(sl)*dp+0.9,z:D*(nt>=3?0.52:0.36)+0.5};};
    const _sD=(_sudH>sideH?sideD*1.15:sideD);
    const oV=_topOf(endH,endD,_tiers),eS=_topOf(endH,endD,(T&&T.asym)?1:_tiers),sU=_topOf(_sudH,_sD,(T&&T.megaCurva)?1:_tiers),nO=_topOf(sideH,sideD,_tiers);
    const P=[/* [x,z,y] in senso orario: Ovest (z-), angolo, Sud (x+), angolo, Est (z+), angolo, Nord (x-), angolo */
      [-endW/2,-(endZ+oV.z),oV.y],[endW/2,-(endZ+oV.z),oV.y],[sideX+sU.z,-sideW/2,sU.y],[sideX+sU.z,sideW/2,sU.y],
      [endW/2,endZ+eS.z,eS.y],[-endW/2,endZ+eS.z,eS.y],[-(sideX+nO.z),sideW/2,nO.y],[-(sideX+nO.z),-sideW/2,nO.y]];
    const _segH=_isA?0.7:1.3,_segD=_isA?0.6:2.2;
    const _cMat=_isA?new THREE.MeshBasicMaterial({color:new THREE.Color(homeHex).lerp(new THREE.Color(0xffffff),0.25)}):cM;
    const _im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),_cMat,8);_im.frustumCulled=false;
    const _st=_isA?null:new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial({color:new THREE.Color(homeHex)}),8);
    if(_st)_st.frustumCulled=false;
    const _m4=new THREE.Matrix4(),_q=new THREE.Quaternion(),_ax=new THREE.Vector3(0,1,0);
    for(let i=0;i<8;i++){const a=P[i],b=P[(i+1)%8];const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)+_segD*0.6,y=(a[2]+b[2])/2;
      _q.setFromAxisAngle(_ax,-Math.atan2(dz,dx));
      _m4.compose(new THREE.Vector3((a[0]+b[0])/2,y,(a[1]+b[1])/2),_q,new THREE.Vector3(L,_segH,_segD));_im.setMatrixAt(i,_m4);
      if(_st){_m4.compose(new THREE.Vector3((a[0]+b[0])/2,y+_segH*0.5+0.18,(a[1]+b[1])/2),_q,new THREE.Vector3(L,0.36,_segD*1.04));_st.setMatrixAt(i,_m4);}
      if(_isA&&(i%2===1)){/* falda d'angolo: la copertura diventa un anello senza interruzioni */
        const cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2,ang=-Math.atan2(dz,dx),Ds=Math.max(10,endD*0.55);
        let nx=-dz,nz=dx;const nl=Math.hypot(nx,nz)||1;nx/=nl;nz/=nl;if(nx*cx+nz*cz>0){nx=-nx;nz=-nz;}/* normale verso il campo */
        const rf=new THREE.Mesh(new THREE.BoxGeometry(L,0.5,Ds),roofM);
        rf.position.set(cx+nx*(Ds/2-0.4),y-0.9,cz+nz*(Ds/2-0.4));rf.rotation.y=ang;scene.add(rf);}}
    _im.instanceMatrix.needsUpdate=true;scene.add(_im);if(_st){_st.instanceMatrix.needsUpdate=true;scene.add(_st);}
    _crown46=8;
  }catch(_e46){}}
  // Floodlights — colour from league palette
  let lightColor=stadCfg.floodColor||0xf4f8ff;
  /* [giro 46] luci coerenti con la tipologia (stesso NUMERO di luci): il borgo ha riflettori caldi da campo di paese, l'arena
     il bianco freddo dei LED. */
  if(K46==="borgo")lightColor=new THREE.Color(lightColor).lerp(new THREE.Color(0xffd49a),0.45).getHex();
  else if(K46==="arena")lightColor=new THREE.Color(lightColor).lerp(new THREE.Color(0xe6f0ff),0.35).getHex();
  // [5.88.0 S2] stile torri: traliccio (provincia, esili) · perimetrali (6 pali bassi) · angolari_alte (iconiche ×1.3) · tetto (bank sul tetto, niente pali) · legacy
  const _fH2=_towerT==="angolari_alte"?floodH*1.3:_towerT==="perimetrali"?floodH*0.7:floodH;
  const _towPos=_towerT==="perimetrali"
    ?[[-sideX+8,-endZ+8],[sideX-8,-endZ+8],[-sideX+8,endZ-8],[sideX-8,endZ-8]].concat((typeof window!=='undefined'&&window.__CPM_NO_PALI69)?[[0,-endZ+6],[0,endZ-6]]:[[0,-(endZ+endD/2+1.5)],[0,endZ+endD/2+1.5]])/* [7.999.69 stadi fase 2 — galleria fase 1: «pali davanti alla tribuna centrale». Rosso __CPM_NO_PALI69] i due pali centrali dei lati lunghi stavano a endZ-6, cioe' sui primi gradoni della tribuna (fronte a endZ-endD/2), in mezzo all'inquadratura TV: ora stanno DIETRO la tribuna, come negli impianti comunali veri. Luci invariate. */
    :[[-sideX+8,-endZ+8],[sideX-8,-endZ+8],[-sideX+8,endZ-8],[sideX-8,endZ-8]];
  try{if(typeof window!=='undefined')window.__CPM_PALI69={tipo:_towerT,sideX:+sideX.toFixed(1),endZ:+endZ.toFixed(1),endD,pos:_towPos.map(q=>[+q[0].toFixed(1),+q[1].toFixed(1)])};}catch(_e69){}
  const _onRoof=_towerT==="tetto"&&_roofT!=="none";// senza tetto non esistono bank a tetto → fallback pali
  let floodH2=_fH2;
  /* [giro 504 · PO-715 seguito, decisione PO 01/12 «Si', alzala»] MISURATO (misura-504, partita vera): la torre «perimetrale» (0,7
     dell'altezza standard) stava col fondo della testata 2,5 m sopra il colmo della tribuna nel comunale e 3,8 m SOTTO nello spagnolo al
     telefono (testata nascosta): la torre centrale sembrava appoggiata sul tetto o spariva. Ora l'altezza si misura sul colmo VERO delle
     tribune gia' costruite davanti a ogni palo (raggi verticali dal palo verso il campo, una volta sola alla costruzione, nessun lavoro per
     fotogramma): fondo della testata almeno 0,35 dell'altezza standard sopra il colmo, mai piu' basso di prima e mai oltre 1,5 volte lo
     standard (spagnolo da PC, tre anelli: colmo 27 m). Le luci vere (Spot+Point) e l'alone seguono floodH2 come prima: salgono con lei;
     l'intensita' delle due luci e' COMPENSATA (_k504) perche' al centro del campo l'irradianza resti quella di prima (stessa formula di
     three r128 senza luce fisica: coseno d'incidenza x (1-d/distanza)^decadimento). Posizioni dei pali invariate (tunnel 245/285). Rosso window.__CPM_NO_G504: l'altezza del giro 497. Testimone __CPM_LUCI504. */
  if(_towerT==="perimetrali"&&!_onRoof&&!(typeof window!=='undefined'&&window.__CPM_NO_G504)){try{
    const _t0=(typeof performance!=='undefined')?performance.now():0;scene.updateMatrixWorld(true);const _occ=[];scene.traverse(o=>{if(o.isMesh&&o.visible&&!o.isSprite)_occ.push(o);});
    const _rc=new THREE.Raycaster(),_dn=new THREE.Vector3(0,-1,0),_o=new THREE.Vector3();_rc.far=800;let _colmo=0;
    for(const q of _towPos){const L=Math.hypot(q[0],q[1])||1;for(let k=0;k<=12;k++){const d=k*1.5;_rc.set(_o.set(q[0]-q[0]/L*d,400,q[1]-q[1]/L*d),_dn);const h=_rc.intersectObjects(_occ,false);if(h.length&&h[0].point.y>_colmo)_colmo=h[0].point.y;}}
    floodH2=Math.min(floodH*1.5,Math.max(_fH2,_colmo+floodH*0.35));
    if(typeof window!=='undefined')window.__CPM_LUCI504={colmo:+_colmo.toFixed(2),prima:+_fH2.toFixed(2),dopo:+floodH2.toFixed(2),spotY:+(floodH2+5).toFixed(2),pointY:+(floodH2+4).toFixed(2),ms:+(((typeof performance!=='undefined')?performance.now():0)-_t0).toFixed(1),occ:_occ.length};
  }catch(_e504){floodH2=_fH2;}}
  /* [7.470.0 direttiva PO «migliora riflettori, rendili piu' moderni e prevedi la copertura anche nei
     settori angolari»] LA LUCE A TETTO ERA QUATTRO SCATOLE SUGLI ASSI, e gli ANGOLI restavano al buio:
     i quattro bank stavano a (±0.7·sideX, ±endZ), cioe' sui lati lunghi, e nessuno guardava i settori
     d'angolo — che nello screenshot del PO sono infatti la parte spenta della curva. Due interventi:
     (a) COPERTURA — le posizioni diventano OTTO (quattro lati + quattro angoli) ma il NUMERO DI LUCI
         resta quello di prima: i quattro faretti direzionali restano sui lati (illuminano il campo) e le
         quattro luci di riempimento si spostano sugli ANGOLI, dove serviva copertura. Zero luci nuove —
         su mobile ogni luce e' costo per frammento, e la nota non chiedeva uno stadio piu' pesante.
     (b) MODERNI — al posto delle quattro scatole isolate, una FASCIA LED CONTINUA lungo tutto il bordo
         del tetto, angoli compresi, in `InstancedMesh` (un solo draw call): e' la firma degli stadi
         nuovi, dove la luce e' una linea e non quattro torri. */
  /* [giro 206 PO-373 «Atmosfera si', campo no» — rosso __CPM_NO_G206] RIFLETTORI VISIBILI DI NOTTE. Misurato (misura-notte-206): negli
     stadi con le luci sul tetto e in quelli coi pali perimetrali la testata era una scatola bianca senza alone, di notte come di giorno.
     Di notte (stadCfg.notte206) ogni testata ha il suo alone (sprite additivo, la stessa trama del giro 23: una texture sola, nessuna
     luce nuova) e gli aloni delle torri moderne sono piu' larghi e pieni. Testimone __CPM_FARI206 (teste, aloni). */
  const _N206=!!stadCfg.notte206;let _nAl206=0;
  const _alone206=(ax,ay,az,aw,aop)=>{try{if(!buildStadium._alone23){const c=document.createElement('canvas');c.width=c.height=128;const g2=c.getContext('2d');const rg=g2.createRadialGradient(64,64,0,64,64,64);
      rg.addColorStop(0,'rgba(255,248,225,0.95)');rg.addColorStop(0.25,'rgba(255,240,200,0.45)');rg.addColorStop(1,'rgba(255,240,200,0)');g2.fillStyle=rg;g2.fillRect(0,0,128,128);buildStadium._alone23=new THREE.CanvasTexture(c);}
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:buildStadium._alone23,color:lightColor,transparent:true,opacity:aop,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
    s.position.set(ax,ay,az);s.scale.set(aw,aw*0.78,1);s.userData.alone206=true;scene.add(s);_nAl206++;}catch(_e206){}};
  const _roofLit=_onRoof?[[-sideX*0.7,-endZ+3,1],[sideX*0.7,-endZ+3,1],[-sideX*0.7,endZ-3,1],[sideX*0.7,endZ-3,1],
                          [-sideX+4,-endZ+4,0],[sideX-4,-endZ+4,0],[-sideX+4,endZ-4,0],[sideX-4,endZ-4,0]]:_towPos;
  if(_onRoof){try{
    const _ledG=new THREE.BoxGeometry(1.5,0.34,0.5),_ledM=new THREE.MeshBasicMaterial({color:0xfffdf2});
    const _pts=[];const _stepX=Math.max(3,(sideX*2)/16),_stepZ=Math.max(3,(endZ*2)/10);
    for(let x=-sideX;x<=sideX;x+=_stepX){_pts.push([x,-endZ+2.2,0]);_pts.push([x,endZ-2.2,0]);}
    for(let z=-endZ+2.2;z<=endZ-2.2;z+=_stepZ){_pts.push([-sideX+1.6,z,Math.PI/2]);_pts.push([sideX-1.6,z,Math.PI/2]);}
    const _led=new THREE.InstancedMesh(_ledG,_ledM,_pts.length);const _lm=new THREE.Matrix4(),_lq=new THREE.Quaternion(),_lv=new THREE.Vector3(1,1,1);
    _pts.forEach((q,qi)=>{_lq.setFromAxisAngle(new THREE.Vector3(0,1,0),q[2]);_lm.compose(new THREE.Vector3(q[0],endH+3.6,q[1]),_lq,_lv);_led.setMatrixAt(qi,_lm);});
    _led.instanceMatrix.needsUpdate=true;scene.add(_led);
  }catch(_e470L){}}
  /* [giro 497 · PO-715 seguito, risposta PO 30/11 «Si', portale anche alla torre moderna»] MISURATO (misura-497, comunale, notte,
     telefono): in PARTITA gli stadi con le torri «perimetrali» (comunale, spagnolo) avevano ancora la torre «legacy» del giro 492 —
     palo, braccio e tre scatole bianche piatte (18 scatole su 6 torri), testata alta 0,011 del quadro. Ora ogni torre su palo e' quella
     moderna del 23/09 (fusto rastremato, testata scura a volume con lampade tonde, alone): stessa costruzione della serata, stesse luci
     vere (Spot+Point), geometrie e materiali condivisi fra le torri. Le posizioni delle torri non cambiano (le due centrali stanno
     DIETRO le tribune, fuori dal bordo campo: invariante tunnel 245/285). Rosso window.__CPM_NO_G497. */
  const _g497=!(typeof window!=='undefined'&&window.__CPM_NO_G497);let _tm497=null;
  /* [giro 504] compensazione delle luci di una torre alzata: rapporto fra l'irradianza al centro del campo (0,0,0) con la luce alla quota del
     497 (_fH2+dy) e alla quota nuova (floodH2+dy). 1 se la torre non e' stata alzata. */
  const _k504=(x,z,dy,dist,dec)=>{if(floodH2===_fH2)return 1;const lx=x+(x>0?-5:5),irr=h=>{const d=Math.hypot(lx,h,z);return (h/d)*Math.pow(Math.max(0,1-d/dist),dec);};
    const a=irr(_fH2+dy),b=irr(floodH2+dy);return b>0?a/b:1;};
  _roofLit.forEach(([x,z,_dir])=>{
    if(_onRoof){// bank luminosi sul bordo del tetto (stadi moderni): niente pali
      const head=new THREE.Mesh(new THREE.BoxGeometry(_dir?7:3.2,0.9,_dir?2.2:3.2),new THREE.MeshBasicMaterial({color:0xfffff0}));
      head.position.set(x,endH+4.2,z);scene.add(head);
      if(_N206)_alone206(x,endH+4.4,z,_dir?19:10,_dir?0.85:0.6);
      if(_dir){const spot=new THREE.SpotLight(lightColor,1.4,180,Math.PI/5,0.3,1.2);
        spot.position.set(x,endH+5,z);spot.target.position.set(0,0,0);scene.add(spot);scene.add(spot.target);}
      else{const fl=new THREE.PointLight(lightColor,0.50,280);fl.position.set(x,endH+4,z);scene.add(fl);}
      return;
    }
    /* [7.437.0 EVOLUTIVA STADI passata 3] TORRE VERA, non palo+scatola: per traliccio/angolari_alte
       quattro montanti rastremati + crociere istanziate + TESTATA a griglia di proiettori (mini-box
       emissivi su telaio scuro, ballatoio dietro); perimetrali restano pali snelli con fila di tre
       proiettori. Le LUCI (Spot+Point) sono INVARIATE: cambia solo la scenografia. */
    const _latt=(_towerT==="traliccio"||_towerT==="angolari_alte"||!!stadCfg.fari492||(_g497&&!!T));/* [giro 497] solo con template (la partita): la serata senza template resta governata da fari492 e dal suo rosso *//* [giro 492 · PO-715 «i riflettori si vedono male»] MISURATO
       (misura-492): nella serata dello stadio «legacy» la torre era un palo sottile con un braccio e tre scatole bianche piatte, senza alone
       (la serata non dichiarava la notte). Con stadCfg.fari492 (solo la serata, src/16) la torre e' quella moderna del 23/09: fusto
       rastremato, testata scura a volume con le lampade tonde, alone. Le luci vere (Spot+Point) sono le stesse. Rosso __CPM_NO_G492. */
    /* [23/09 POC — collaudo PO «bruttissimi i riflettori»] TORRE MODERNA: un solo fusto rastremato color grafite (non piu'
       quattro montanti e crociere che a distanza leggevano come un'impalcatura), testata sottile e scura con LAMPADE TONDE
       calde disposte a griglia, e un ALONE morbido (sprite additivo) che a notte fa brillare la testata come nei broadcast.
       Le luci vere (Spot+Point) sono invariate. Rosso __CPM_NO_FARI23: il traliccio del 7.437. */
    if(_latt&&!(typeof window!=='undefined'&&window.__CPM_NO_FARI23)){
      const _gw=_towerT==="angolari_alte"?5.8:4.6,_gh=_towerT==="angolari_alte"?2.9:2.2;
      const _cols=_towerT==="angolari_alte"?6:5,_rows=_towerT==="angolari_alte"?3:2;const _cw=_gw/_cols,_ch=_gh/_rows;
      /* [giro 497] geometrie e materiali della torre moderna CONDIVISI fra le torri dello stesso stadio (floodH2 e testata sono uguali
         per tutte): una volta sola in memoria invece di una per torre. Il buio di notte (src/12, giro 206) passa per un Set di materiali,
         quindi un materiale condiviso si scurisce una volta sola. Rosso __CPM_NO_G497: una copia per torre, come prima. */
      const _sh=(_g497&&_tm497)||{mastM:new THREE.MeshLambertMaterial({color:0x5b6270}),mastG:new THREE.CylinderGeometry(0.28,0.62,floodH2,12),
        frameG:new THREE.BoxGeometry(_gw+0.3,_gh+0.3,0.32),frameM:new THREE.MeshLambertMaterial({color:0x22262e}),neckG:new THREE.BoxGeometry(0.5,0.9,0.5),
        lampG:new THREE.CircleGeometry(Math.min(_cw,_ch)*0.36,14),lampM:new THREE.MeshBasicMaterial({color:0xfff4d6})};if(_g497)_tm497=_sh;
      const _mastM=_sh.mastM;
      const mast=new THREE.Mesh(_sh.mastG,_mastM);mast.position.set(x,floodH2/2,z);mast.userData.faro492="palo";mast.userData.torre497=1;scene.add(mast);
      const frame=new THREE.Mesh(_sh.frameG,_sh.frameM);
      frame.position.set(x,floodH2+_gh/2,z);frame.lookAt(0,4,0);frame.userData.faro492="testa";frame.userData.torre497=1;scene.add(frame);
      const neck=new THREE.Mesh(_sh.neckG,_mastM);neck.position.set(x,floodH2-0.2,z);neck.userData.torre497=1;scene.add(neck);
      const lamps=new THREE.InstancedMesh(_sh.lampG,_sh.lampM,_cols*_rows);
      lamps.frustumCulled=false;const _pm=new THREE.Matrix4();const _fq=frame.quaternion;let _li=0;
      for(let rr=0;rr<_rows;rr++)for(let cc2=0;cc2<_cols;cc2++){const _off=new THREE.Vector3((cc2+0.5-_cols/2)*_cw,(rr+0.5-_rows/2)*_ch,0.17).applyQuaternion(_fq);
        _pm.makeRotationFromQuaternion(_fq);_pm.setPosition(x+_off.x,floodH2+_gh/2+_off.y,z+_off.z);lamps.setMatrixAt(_li++,_pm);}
      lamps.userData.torre497=1;scene.add(lamps);
      try{if(!buildStadium._alone23){const c=document.createElement('canvas');c.width=c.height=128;const g2=c.getContext('2d');const rg=g2.createRadialGradient(64,64,0,64,64,64);
          rg.addColorStop(0,'rgba(255,248,225,0.95)');rg.addColorStop(0.25,'rgba(255,240,200,0.45)');rg.addColorStop(1,'rgba(255,240,200,0)');g2.fillStyle=rg;g2.fillRect(0,0,128,128);
          buildStadium._alone23=new THREE.CanvasTexture(c);}
        const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:buildStadium._alone23,color:lightColor,transparent:true,opacity:0.55,depthWrite:false,blending:THREE.AdditiveBlending}));
        const _hp=new THREE.Vector3(0,0,0.6).applyQuaternion(_fq);halo.position.set(x+_hp.x,floodH2+_gh/2+_hp.y,z+_hp.z);halo.scale.set(_gw*2.6,_gw*2.0,1);if(_N206){halo.scale.multiplyScalar(1.55);halo.material.opacity=0.9;halo.material.fog=false;}halo.userData.alone206=true;_nAl206++;scene.add(halo);}catch(_e){}
    } else if(_latt){
      const _lw=_towerT==="angolari_alte"?1.7:1.2;/* semi-lato base */
      for(const [lx,lz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
        const leg=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.14,floodH2,5),stM);
        leg.position.set(x+lx*_lw*0.6,floodH2/2,z+lz*_lw*0.6);leg.rotation.z=-lx*0.045;leg.rotation.x=lz*0.045;scene.add(leg);}
      const _nb=Math.max(3,Math.round(floodH2/7));
      const brace=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05,0.05,_lw*2.3,4),stM,_nb*2);
      brace.frustumCulled=false;const _bm=new THREE.Matrix4();const _e1=new THREE.Euler(0,0,Math.PI/2),_e2=new THREE.Euler(Math.PI/2,0,0);
      for(let bi=0;bi<_nb;bi++){const by=(bi+0.7)*floodH2/_nb;
        _bm.makeRotationFromEuler(_e1);_bm.setPosition(x,by,z-_lw*0.55);brace.setMatrixAt(bi*2,_bm);
        _bm.makeRotationFromEuler(_e2);_bm.setPosition(x-_lw*0.55,by,z);brace.setMatrixAt(bi*2+1,_bm);}
      scene.add(brace);
      /* testata: telaio scuro + griglia di proiettori + ballatoio */
      const _gw=_towerT==="angolari_alte"?5.6:4.4,_gh=_towerT==="angolari_alte"?3.4:2.6;
      const frame=new THREE.Mesh(new THREE.BoxGeometry(_gw+0.6,_gh+0.6,0.5),new THREE.MeshLambertMaterial({color:0x1c1f26}));
      frame.position.set(x,floodH2+_gh/2,z);frame.lookAt(0,6,0);scene.add(frame);
      const _cols=_towerT==="angolari_alte"?5:4,_rows=_towerT==="angolari_alte"?4:3;
      const projs=new THREE.InstancedMesh(new THREE.BoxGeometry(_gw/_cols*0.72,_gh/_rows*0.62,0.28),new THREE.MeshBasicMaterial({color:0xfffff0}),_cols*_rows);
      projs.frustumCulled=false;const _pm=new THREE.Matrix4();const _fq=frame.quaternion;
      let _pi2=0;for(let rr=0;rr<_rows;rr++)for(let cc2=0;cc2<_cols;cc2++){
        const _ox=(cc2+0.5-_cols/2)*(_gw/_cols),_oy=(rr+0.5-_rows/2)*(_gh/_rows);
        const _off=new THREE.Vector3(_ox,_oy,0.3).applyQuaternion(_fq);
        _pm.makeRotationFromQuaternion(_fq);_pm.setPosition(x+_off.x,floodH2+_gh/2+_off.y,z+_off.z);projs.setMatrixAt(_pi2++,_pm);}
      scene.add(projs);
      const walkT=new THREE.Mesh(new THREE.BoxGeometry(_gw+1.2,0.18,1.1),stM);
      walkT.position.set(x,floodH2-0.35,z);walkT.lookAt(0,floodH2-0.35,0);scene.add(walkT);
      if(_N206){const _hp206=new THREE.Vector3(0,0,0.8).applyQuaternion(_fq);_alone206(x+_hp206.x,floodH2+_gh/2+_hp206.y,z+_hp206.z,_gw*3.6,0.88);}
    } else {
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.4,floodH2,8),stM);
      pole.position.set(x,floodH2/2,z);pole.castShadow=true;pole.userData.faro492="palo";pole.userData.torre497=1;scene.add(pole);
      const arm=new THREE.Mesh(new THREE.BoxGeometry(0.4,0.4,8),stM);
      arm.position.set(x+(x>0?-4:4),floodH2+2,z);arm.userData.torre497=1;scene.add(arm);
      for(let hp=0;hp<3;hp++){const head=new THREE.Mesh(new THREE.BoxGeometry(1.5,0.8,2.5),new THREE.MeshBasicMaterial({color:0xfffff0}));
        head.position.set(x+(x>0?-4:4)+(hp-1)*1.7,floodH2+2.5,z);head.userData.faro492="testa";head.userData.torre497=1;scene.add(head);}
      if(_N206)_alone206(x+(x>0?-4:4),floodH2+2.5,z,13,0.85);
    }
    // SpotLight pointing down at pitch — focused beam, realistic TV look
    const spot=new THREE.SpotLight(lightColor,1.4*_k504(x,z,5,180,1.2),180,Math.PI/5,0.3,1.2);// 3DV-10: 2.8→1.4 meno fluorescente · [giro 504] compensata
    spot.position.set(x+(x>0?-5:5),floodH2+5,z);
    spot.target.position.set(0,0,0);scene.add(spot);scene.add(spot.target);
    // Soft fill PointLight at lower intensity
    const fl=new THREE.PointLight(lightColor,0.50*_k504(x,z,4,280,1),280);fl.position.set(x+(x>0?-5:5),floodH2+4,z);scene.add(fl);// 3DV-10: 1.0→0.50
  });
  try{if(typeof window!=='undefined'&&window.__CPM_LUCI504&&floodH2!==_fH2)window.__CPM_LUCI504.k=_towPos.map(q=>[+_k504(q[0],q[1],5,180,1.2).toFixed(3),+_k504(q[0],q[1],4,280,1).toFixed(3)]);}catch(_e504k){}
  try{if(typeof window!=='undefined')window.__CPM_FARI206={notte:_N206,tipo:_onRoof?'tetto':_towerT,teste:_roofLit.length,aloni:_nAl206};}catch(_e206w){}

  // Goal nets (wireframe-style transparent planes)
  // [7.9.2 collaudo PO «pali e traversa non ancora disegnati bene, risolvi definitivamente»] la "rete" era un
  //   PIANO BIANCO PIENO a opacity 0.42: sopra il fondale quasi nero del 7.8.26 leggeva come una LASTRA DI VETRO
  //   GRIGIA che riempiva lo specchio (e a distanza ingrigiva la bocca, ammazzando il contrasto del telaio).
  //   Ora è una MAGLIA VERA: texture canvas a griglia bianca su fondo trasparente (repeat per-piano ~35cm/cella)
  //   → lo specchio resta una cavità scura attraversata da una rete sottile, come una porta reale.
  const _mkNetTex=()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.clearRect(0,0,64,64);g.strokeStyle='rgba(255,255,255,0.9)';g.lineWidth=1.0;/* [7.15.0 collaudo PO: la porta leggeva come LASTRA lattiginosa] filo 1.5→1.0: alla minificazione (mipmap) la griglia media ~35% di bianco → slab; a ~23% resta una velatura da rete reale */for(let i=0;i<=64;i+=8){g.beginPath();g.moveTo(i+0.5,0);g.lineTo(i+0.5,64);g.stroke();g.beginPath();g.moveTo(0,i+0.5);g.lineTo(64,i+0.5);g.stroke();}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};
  const _netTex=_mkNetTex();
  const _netCol=new THREE.Color(homeHex||"#ffffff").lerp(new THREE.Color(0xffffff),0.42);/* [7.16.1 collaudo PO «la rete la farei dei colori del club»] maglia della rete TINTA col colore sociale di casa, schiarita per restare leggibile (bianco 42%) */
  const _mkNetMat=(w,h,op)=>{const t=_netTex.clone();t.needsUpdate=true;t.repeat.set(Math.max(2,Math.round(w/0.35)),Math.max(2,Math.round(h/0.35)));return new THREE.MeshBasicMaterial({map:t,color:_netCol,transparent:true,opacity:(op!=null?op:0.5),side:THREE.DoubleSide,fog:false,depthWrite:false});};/* [7.13.1] opacità per-piano: i piani visti DI TAGLIO (tetto/lati) compattano la griglia in un pannello bianco → molto più trasparenti · [7.15.0] fondo 0.65→0.5 (anti-slab) */
  const netM=_mkNetMat(7.32,2.44);// materiale base (rete di fondo) — i piani laterali/tetto creano il proprio con la maglia alla stessa scala
  let awayGoalNet=null; // CINE-6: rete porta avversaria (+x) esposta per il pulse al gol
  [[-51,1],[ 51,-1]].forEach(([gx,sign])=>{
    // Back net — la porta avversaria (gx>0) usa un materiale dedicato per gonfiarsi al gol
    const back=new THREE.Mesh(new THREE.PlaneGeometry(7.32,2.44),gx>0?netM.clone():netM);
    back.rotation.y=Math.PI/2;back.position.set(gx+sign*1.6,1.22,0);scene.add(back);
    if(gx>0){awayGoalNet=back;back._restX=back.position.x;}
    // Side nets
    [-3.66,3.66].forEach(gz=>{
      const side=new THREE.Mesh(new THREE.PlaneGeometry(2,2.44),_mkNetMat(2,2.44,0.28));/* [7.9.2] maglia alla stessa scala su ogni piano (repeat per-dimensione) · [7.15.0] 0.38→0.28 anti-slab */
      side.position.set(gx+sign*0.85,1.22,gz);scene.add(side);
    });
    // Top net — [6.74.0 3D-11] era PlaneGeometry(7.32,2) con solo rotation.x: il "tetto" si estendeva 7.32u lungo X
    //   (sporgendo 2.5u oltre la porta davanti e dietro) e copriva solo 2u lungo Z. Parametri scambiati: 7.32 lungo Z (bocca porta), 2 di profondità.
    const top=new THREE.Mesh(new THREE.PlaneGeometry(2,7.32),_mkNetMat(2,7.32,0.2));/* [7.9.2] · [7.15.0] 0.3→0.2 anti-slab */
    top.rotation.x=Math.PI/2;top.position.set(gx+sign*0.85,2.44,0);scene.add(top);
  });
  // 5.43.3: TELAIO PORTA (pali + traversa) bianco brillante — prima la porta era impercettibile (solo reti trasparenti, niente pali)
  // [7.8.7 collaudo PO «di nuovo le porte invisibili con la neve!»] i pali BIANCHI+emissive sono leggibili di
  //   NOTTE ma AFFOGANO nel fondo bianco della NEVE; pali scuri farebbero il contrario (invisibili di notte /
  //   contro le tribune scure). Soluzione: CONTORNO SCURO (inverted-hull, BackSide) → il nucleo bianco resta
  //   visibile su fondo scuro, il bordo scuro lo stacca dal fondo chiaro. Funziona in OGNI meteo.
  // [7.8.11 collaudo tester «sparita nuovamente la porta»] La causa REALE non era il buio ma l'OCCLUSIONE: negli
  //   stadi a catino profondo (Premier/…), dalla camera broadcast alta e obliqua, la fascia scura tra la linea di
  //   porta e le tribune (muretto perimetrale/gradinata bassa) COPRE la porta LONTANA → «sparita». Verificato dal
  //   vivo (partita di campionato notturna, stadio inglese): coi soli pali più luminosi/spessi restava invisibile;
  //   con depthTest:false riappare nitida. Fix ROBUSTO e indipendente dal template: i pali (nucleo + contorno) si
  //   disegnano SEMPRE sopra la geometria dello stadio (depthTest:false) → la porta non sparisce in nessuno stadio/
  //   meteo/ora. renderOrder alto e rim<core → resa corretta (bianco sopra il bordo scuro). Pali un filo più spessi
  //   (0.15->0.18) e rim più sottile (0.075->0.045) per leggibilità a distanza; emissive 0.7->1.0.
  /* [7.15.0 collaudo PO «i pali devono essere in PRIMO PIANO rispetto ai cartelloni!»] i cartelloni dietro-porta
     (_mkAdBoard) e le altre insegne sono materiali TRASPARENTI → Three.js li disegna nel pass trasparente, DOPO
     tutto il pass opaco: i pali (opachi, depthTest:false ⇒ NIENTE scrittura depth) venivano quindi RICOPERTI dai
     cartelloni ovunque il loro depth-test passasse (renderOrder non ordina TRA i due pass). Fix: postMat
     transparent:true (opacity 1) → i pali entrano nel pass trasparente e il renderOrder 21 li mette DOPO i
     cartelloni ⇒ telaio SEMPRE in primo piano, in ogni stadio/inquadratura. */
  const postMat=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:0.8,roughness:0.3,metalness:0.05,fog:false,depthTest:false,transparent:true,opacity:1});/* [7.8.25] emissive 1.0->0.8: meno "glow", aspetto più solido/pulito (pali «mal disegnati») */
  /* [7.9.2 collaudo PO «pali/traversa non ancora disegnati bene, risolvi definitivamente»] VIA il contorno scuro
     inverted-hull (postOutMat): a distanza era LUI a far leggere il telaio come NERO col filo bianco dentro
     (verificato con screenshot far-goal). Col FONDALE scuro del 7.8.26 (qui ALLARGATO: copre pali+margine anche
     in obliquo) il bianco ha sempre contrasto alle spalle in OGNI meteo → telaio bianco PIENO, pulito, continuo. */
  const _GW=7.32,_GH=2.44,_PR=0.15;/* [7.16.1 collaudo PO «i pali finalmente si vedono ma sono TROPPO SPESSI»] 0.24→0.15: ora che il telaio è sempre-in-primo-piano (7.15.0, pass trasparente) lo spessore extra per la leggibilità non serve più *//* [7.8.27 collaudo tester «pali tagliati/discontinui, il pezzo troppo fine risulta non visibile»] diagnosi ESATTA: il nucleo bianco 0.18 era TROPPO FINE e il rim 0.12 TROPPO SPESSO → a distanza il sottile filo bianco si spezza in pixel mentre il rim scuro affoga nelle tribune scure = palo «discontinuo». Ora che il FONDALE SCURO (7.8.26) garantisce il contrasto, il BIANCO può DOMINARE: nucleo 0.18→**0.24** (palo pieno e continuo anche da lontano) + rim 0.12→**0.05** (solo un filo di contorno dove il palo tocca il prato chiaro). *//* storico: [7.6.1] 0.12->0.15 · [7.8.11] ->0.18 rim 0.045 · [7.8.15] rim 0.10 · [7.8.23] nucleo 0.20 rim 0.17 · [7.8.25] nucleo 0.18 rim 0.12 */
  // [7.8.26 collaudo tester «i pali continuano a non essere ben visibili / la porta sembra disegnata sul muro» — FIX DEFINITIVO]
  //   dopo 8+ tarature del rim (0.045→0.17), il problema è un COMPROMESSO DI CONTRASTO impossibile da chiudere con lo
  //   spessore del bordo: pali bianchi su striscioni/cielo bianchi servono un bordo scuro, ma un bordo spesso li fa
  //   sembrare «scuri/blocchi» su fondo scuro; e senza profondità la porta appare «disegnata sul muro». Soluzione
  //   STRUTTURALE: un FONDALE SCURO dietro la rete. Così i pali bianchi hanno SEMPRE un fondo scuro alle spalle → nucleo
  //   nitido in OGNI stadio/meteo/ora, e la porta acquista una CAVITÀ (profondità reale) invece di un contorno piatto.
  //   Il rim scuro dei pali si fonde col fondale dietro la bocca e resta visibile solo dove il palo incontra il prato
  //   chiaro (adattivo per costruzione). depthTest:true → un giocatore davanti alla bocca la occlude correttamente
  //   (niente overdraw sui corpi); fog:false → resta scuro anche nella neve/nebbia bianca. Poco più largo/alto della
  //   bocca (peek dietro pali e traversa), appena dietro la rete di fondo (49.4) e davanti ai cartelloni (50.2).
  /* [7.768.0 collaudo PO 03/09 18:01 e 04/09 03:19 «pannello nero dietro la porta!» — rosso __CPM_NO768]
     IL PANNELLO NERO E' QUESTO FONDALE, NON UNA TEXTURE MANCANTE. La diagnosi del 7.758 (allocazione GPU
     fallita, firma 7.535) era SBAGLIATA e resta a verbale come revoca: il PO l'ha rivisto identico sulla
     7.767 (63', FC Mers-FC Sociedad), e la sagoma nel suo screenshot — 1,5 porte di larghezza, poco piu'
     alto della traversa, centrato sulla bocca — e' esattamente questo piano da 11,9x3,2 a 0x090c11. Sul
     telefono, con l'esposizione del 7.539, un piano opaco quasi nero davanti a cartelloni chiari e' un
     muro nero. Il fondale serviva ai pali (7.8.26): lo si tiene come OMBRA della cavita', non come parete —
     largo quanto la bocca piu' un margine di mezzo palo, alto quanto la traversa piu' il margine, e
     semitrasparente: scurisce quello che sta dietro (i pali bianchi hanno sempre un fondo piu' scuro)
     senza coprirlo. Misura: fotografia dalla camera di cronaca col pallone in area, ON vs rosso —
     pixel quasi neri (lum<32) nella zona della porta e luminanza media dietro i pali. */
  const _bd768=!(typeof window!=='undefined'&&window.__CPM_NO768);
  /* ⚠️ SECONDA DIAGNOSI, PROVATA CON LA VERNICE: il piano e' a UNA FACCIA (FrontSide, normale +x per entrambe
     le porte) — dal campo lo si vede solo dietro la porta a -x. Alla ripresa lo stadio ruota di 180 gradi (7.732)
     e quella porta finisce dove attacca l'eroe: il muro nero compare SOLO nel secondo tempo, ed entrambi gli
     screenshot del PO sono del secondo tempo (86' e 63'). Nel primo tempo la porta d'attacco non aveva alcun
     fondale (misurato: mesh in quadro, 0 pixel rossi dipinti). Ora due facce e ombra leggera (0,35): stessa
     cavita' in entrambi i tempi, nessuna parete. */
  const goalBackdropMat=_bd768?new THREE.MeshBasicMaterial({color:0x090c11,fog:false,transparent:true,opacity:0.35,depthWrite:false,side:THREE.DoubleSide}):new THREE.MeshBasicMaterial({color:0x090c11,fog:false});
  [[-51,1],[51,-1]].forEach(([gx,sign])=>{
    const bw=_bd768?(_GW+1.2):(_GW+4.6),bh=_bd768?(_GH+0.5):(_GH+0.8),bd=new THREE.Mesh(new THREE.PlaneGeometry(bw,bh),goalBackdropMat);/* [7.13.1 collaudo PO «manca un pezzo per ogni palo!»] la banda mancante era ESATTAMENTE l'altezza dei cartelloni dietro porta: da viste OBLIQUE il raggio camera→palo esce dal fondale (±4.36) e il palo bianco finisce sul cartellone chiaro → invisibile in quella fascia. Fondale ±5.96 (copre il worst-case realistico ~±5.3) e +0.8 in alto; i bordi esterni dei cartelloni (±6.5) restano visibili frontalmente. */
    bd.rotation.y=Math.PI/2;bd.position.set(gx+sign*1.35,bh/2-0.02,0);bd.renderOrder=1;scene.add(bd);// fondale porta (dietro la rete)
  });
  /* [7.16.1 collaudo PO «manca l'effetto 3D dei pali interni»] TELAIO POSTERIORE (stanchion): pali interni +
     barra di fondo + montanti superiori che raccordano la traversa al retro — la porta diventa un BOX con
     profondità reale invece di un rettangolo piatto. Più sottile e meno luminoso del telaio frontale (legge
     come «dietro»); stesso pass trasparente, renderOrder 20 (sotto i pali frontali 21). */
  const backMat=new THREE.MeshStandardMaterial({color:0xdfe4ea,emissive:0xdfe4ea,emissiveIntensity:0.35,roughness:0.45,metalness:0.05,fog:false,depthTest:false,transparent:true,opacity:1});
  const _BR=0.055;
  [[-51,1],[51,-1]].forEach(([gx,sign])=>{
    const fx=gx+sign*2.4;// faccia anteriore della porta (verso il campo), appena davanti alla rete
    const bx=gx+sign*1.6;// piano posteriore (rete di fondo)
    [-3.66,3.66].forEach(pz=>{
      const post=new THREE.Mesh(new THREE.CylinderGeometry(_PR,_PR,_GH,12),postMat);post.position.set(fx,_GH/2,pz);post.castShadow=true;post.renderOrder=21;scene.add(post);// [7.8.11] renderOrder alto (depthTest:false → disegna sopra lo stadio, la porta lontana non sparisce mai)
      // palo interno posteriore + montante superiore front→back (profondità)
      const bpost=new THREE.Mesh(new THREE.CylinderGeometry(_BR,_BR,_GH,10),backMat);bpost.position.set(bx,_GH/2,pz);bpost.renderOrder=20;scene.add(bpost);
      const strut=new THREE.Mesh(new THREE.CylinderGeometry(_BR,_BR,Math.abs(fx-bx),10),backMat);strut.rotation.z=Math.PI/2;strut.position.set((fx+bx)/2,_GH,pz);strut.renderOrder=20;scene.add(strut);
    });
    const bar=new THREE.Mesh(new THREE.CylinderGeometry(_PR,_PR,_GW+_PR*2,12),postMat);bar.rotation.x=Math.PI/2;bar.position.set(fx,_GH,0);bar.castShadow=true;bar.renderOrder=21;scene.add(bar);
    const bbar=new THREE.Mesh(new THREE.CylinderGeometry(_BR,_BR,_GW,10),backMat);bbar.rotation.x=Math.PI/2;bbar.position.set(bx,_GH,0);bbar.renderOrder=20;scene.add(bbar);
  });

  // Advertising boards — home color tints only
  const _hC=new THREE.Color(homeHex);
  const hLight=new THREE.Color(homeHex).lerp(new THREE.Color(0xffffff),0.4);
  const hDark=new THREE.Color(homeHex).lerp(new THREE.Color(0x000000),0.35);
  const _led=!!(T&&stadCfg.tpl&&stadCfg.tpl.ledBoards);// [5.88.0 S2] stadi moderni: pannelli LED emissivi
  /* [23/09 POC — collaudo PO «lo sponsor deve comparire sui cartelloni pubblicitari»] con `stadCfg.sponsor` la
     faccia verso il campo (+z locale: i cartelloni sono ruotati per guardare il prato) porta il nome dello
     sponsor, un cartellone si' e uno no il marchio del gioco. Senza sponsor, i cartelloni di prima. */
  const _spTex={};const _spMat=(col,k)=>{const key=col.getHexString()+"|"+k;if(_spTex[key])return _spTex[key];
    const c=document.createElement("canvas");c.width=512;c.height=74;const x=c.getContext("2d");
    x.fillStyle="#"+col.getHexString();x.fillRect(0,0,512,74);
    const lum=0.2126*col.r+0.7152*col.g+0.0722*col.b,ink=lum>0.45?"#0f172a":"#ffffff";
    if(k==="s"){x.fillStyle=ink;let f=46;x.font="900 "+f+"px 'Barlow','Segoe UI',Arial,sans-serif";
      const t=String(stadCfg.sponsor).toUpperCase();while(f>18&&x.measureText(t).width>470){f-=2;x.font="900 "+f+"px 'Barlow','Segoe UI',Arial,sans-serif";}
      x.textAlign="center";x.textBaseline="middle";x.fillText(t,256,39);}
    else{try{_cvWordmark(x,256,32,34,ink);}catch(_e){x.fillStyle=ink;x.font="900 40px Arial";x.textAlign="center";x.textBaseline="middle";x.fillText("KORWARD",256,39);}}
    const t=new THREE.CanvasTexture(c);t.anisotropy=4;
    const base=_led?new THREE.MeshBasicMaterial({color:col}):new THREE.MeshLambertMaterial({color:col});
    const face=_led?new THREE.MeshBasicMaterial({map:t}):new THREE.MeshLambertMaterial({map:t});
    return (_spTex[key]=[base,base,base,base,face,base]);};
  /* [giro 46] cartelloni coerenti con la tipologia: nel borgo tavole dipinte degli sponsor di paese (crema, verde, ruggine,
     colore del club); nell'arena e nel catino i pannelli restano quelli del club (LED dove l'impianto e' moderno). */
  const _BORGO46=[new THREE.Color(0xd8ccb0),_hC,new THREE.Color(0x2f5a36),new THREE.Color(0x9a4a2a)];
  const addAd=(ax,az,aw,ah,rotY,idx)=>{
    const col=K46==="borgo"?_BORGO46[idx%4]:idx%3===0?_hC:idx%3===1?hLight:hDark;
    const m=new THREE.Mesh(new THREE.BoxGeometry(aw,ah,0.22),stadCfg&&stadCfg.sponsor?_spMat(col,(idx>>1)%2?"k":"s"):(_led?new THREE.MeshBasicMaterial({color:col}):new THREE.MeshLambertMaterial({color:col})));
    m.position.set(ax,ah/2,az);m.rotation.y=rotY;m.userData.ost245='cartellone-stadio';/* [giro 245] etichetta inerte per il testimone tunnel-245 */scene.add(m);
    // Small text-like stripe on top
    const stripe=new THREE.Mesh(new THREE.BoxGeometry(aw,0.15,0.24),new THREE.MeshLambertMaterial({color:0x111111}));
    stripe.position.set(ax,ah+0.075,az);stripe.rotation.y=rotY;scene.add(stripe);
  };
  let idx=0;
  /* [7.186.0 collaudo PO «la bandierina e le linee non sono allineate all'erba, si sovrappongono coi cartelloni»]
     i cartelloni dei lati lunghi stavano a z=±33.2 = ESATTAMENTE sulla TOUCHLINE (7.69.0) e sulle BANDIERINE
     d'angolo (stesse coordinate) → linea e bandierina risultavano «dentro» il cartellone. Ora stanno appena OLTRE
     il bordo del prato (z=±35.2, prato ±35.0): linee e bandierine restano sull'erba, i board le incorniciano. */
  const _tun46=!(typeof window!=='undefined'&&window.__CPM_NO_STADI246);/* [giro 46] il tunnel d'ingresso apre un varco nei cartelloni */
  /* [giro 245 PO-510 «il cartellone pubblicitario all'uscita del tunnel e' di intralcio. Il tunnel dovrebbe essere proprio a
     meta' campo tra le due panchine» — rosso __CPM_NO_G245: la disposizione di prima] LA BOCCA A META' CAMPO. Misurato prima
     (tunnel-245, 17 stadi): bocca a x -22, cioe' all'estremita' della panchina di casa (x -20,5..-7,5), e in ogni stadio 120-135
     fotogrammi dell'ingresso con un corpo dentro un oggetto — il cartellone LED di src/12 (x -19..-6), la striscia LED del
     perimetro (continua, senza varco), la panca bassa di casa, le pareti del tunnel (i bambini, larghi 0,72 dal giocatore).
     Ora la bocca e' a x 0, fra le due panchine (gia' simmetriche a ±14), larga 6 invece di 5,2; il varco nei cartelloni e'
     quello davanti alla bocca (qui il pannello x -4,5..4,5; in src/12 il pannello LED centrale e i due segmenti centrali
     della striscia). */
  const _g245=!(typeof window!=='undefined'&&window.__CPM_NO_G245);
  for(let i=-44;i<=44;i+=11){if(!(_tun46&&(_g245?(i===0):(i===-22||i===-33))))addAd(i,-35.2,9,1.3,0,idx);idx++;addAd(i,35.2,9,1.3,Math.PI,idx++);}
  for(let i=-28;i<=28;i+=12){addAd(53.2,i,9,1.3,Math.PI/2,idx++);addAd(-53.2,i,9,1.3,-Math.PI/2,idx++);}

  /* [7.184.2 collaudo PO «le linee del fallo laterale non sono allineate con le bandierine!»] RIMOSSE le bandierine
     LEGACY di buildStadium a (±50,±30): stavano FUORI dalla linea di porta (48.6) e DENTRO la touchline (33.2) —
     staccate da entrambe le righe. Le bandierine vere (pennant 7.94/7.119) vivono agli incroci REALI ±_GLX/±_TLZ. */

  // Player tunnel
  const tun=new THREE.Mesh(new THREE.BoxGeometry(6,4.5,3.5),new THREE.MeshLambertMaterial({color:0x181824}));
  tun.position.set(-71.5,2.25,-2);scene.add(tun);
  // [5.88.0 S2] PANCHINE + AREA TECNICA (tutti i template): due dugout ai lati del tunnel, lato Ovest
  {const _dgM=new THREE.MeshLambertMaterial({color:0x1c2430});
   const _dgGl=new THREE.MeshLambertMaterial({color:0x9fc2dd,transparent:true,opacity:0.4});
   /* [giro 255, dubbio 4 del giro 245 — decisione PO 17/11 «Sì, toglila». Rosso __CPM_NO_G255] la panca bassa con pensilina di vetro
      (z -34,6, a cavallo dei cartelloni) non si costruisce piu': resta la panchina vera coi panchinari di src/12 (z -38,5), una per
      squadra ai lati del tunnel, in tutte le tipologie. */
   if(typeof window!=='undefined'&&window.__CPM_NO_G255)[[-14,-1],[14,1]].forEach(([dx])=>{
     const b1=new THREE.Mesh(new THREE.BoxGeometry(9,1.1,1.6),_dgM);b1.position.set(dx,0.55,-34.6);b1.userData.ost245='panca-stadio';scene.add(b1);
     const r1=new THREE.Mesh(new THREE.BoxGeometry(9.6,0.15,2.2),_dgGl);r1.position.set(dx,2.1,-34.8);r1.rotation.x=0.18;r1.userData.ost245='pensilina-stadio';scene.add(r1);
   });}
  /* [giro 46 PO-071 — INGRESSO IN CAMPO. Rosso __CPM_NO_STADI246] LA BOCCA DEL TUNNEL. Le due squadre partono da (x -24..-16,
     z -36) — src/12 _placeRow — ma li' non c'era nulla: uscivano da un cartellone. Ora un portale nella base della Tribuna
     Ovest e, se la tribuna e' arretrata, il tunnel telescopico fino a bordo campo; lo stile segue la tipologia (borgo:
     pensilina verde · arena: vetro e LED nel colore del club · gli altri: cemento con cornice del club). */
  let _tun46info=null;
  if(_tun46){try{
    const _fz=-endZ+(endD+3)/2,_mz=-35.9,_L=Math.max(0,_mz-_fz),_tx=_g245?0:-22,_w=_g245?6.0:5.2,_h=3.0;/* [giro 245 PO-510] a meta' campo, 0,8 piu' larga: due file + bambini senza toccare pareti e pilastri */
    const _frM=new THREE.MeshLambertMaterial({color:new THREE.Color(homeHex)});
    const _inM=new THREE.MeshBasicMaterial({color:0x07080c});
    if(!_v411){const mouth=new THREE.Mesh(new THREE.PlaneGeometry(_w-0.6,_h-0.3),_inM);mouth.position.set(_tx,(_h-0.3)/2,_fz+0.12);/* davanti allo striscione della competizione (+0,06), che altrimenti tappa la bocca */scene.add(mouth);}
    [-1,1].forEach(sd=>{const pl=new THREE.Mesh(new THREE.BoxGeometry(0.45,_h,0.5),_frM);pl.position.set(_tx+sd*(_w/2-0.1),_h/2,_fz+0.2);pl.userData.ost245='tunnel-pilastro';scene.add(pl);});
    const lin=new THREE.Mesh(new THREE.BoxGeometry(_w+0.4,0.5,0.55),_frM);lin.position.set(_tx,_h+0.2,_fz+0.2);scene.add(lin);
    let _stile="cemento";
    if(K46==="borgo"){_stile="pensilina";
      const can=new THREE.Mesh(new THREE.BoxGeometry(_w+1.2,0.14,2.4),new THREE.MeshLambertMaterial({color:0x2f5a36}));can.position.set(_tx,_h+0.5,_fz+1.1);can.rotation.x=-0.12;scene.add(can);}
    else if(_L>0.6){
      const _isA=K46==="arena";_stile=_isA?"vetro":"telescopico";
      const wM=_isA?_plexiM:new THREE.MeshLambertMaterial({color:0x2a2f38});
      [-1,1].forEach(sd=>{const w=new THREE.Mesh(new THREE.BoxGeometry(0.16,_h,_L),wM);w.position.set(_tx+sd*_w/2,_h/2,_fz+_L/2);w.userData.ost245='tunnel-parete';scene.add(w);});
      const rf=new THREE.Mesh(new THREE.BoxGeometry(_w+0.5,0.3,_L),_isA?_roofDarkM:new THREE.MeshLambertMaterial({color:0x22262e}));rf.position.set(_tx,_h+0.15,_fz+_L/2);scene.add(rf);
      const band=new THREE.Mesh(new THREE.BoxGeometry(_w+0.6,0.32,0.3),_isA?new THREE.MeshBasicMaterial({color:new THREE.Color(homeHex).lerp(new THREE.Color(0xffffff),0.3)}):_frM);
      band.position.set(_tx,_h+0.05,_mz-0.1);scene.add(band);}
    /* [giro 411 PO-677 «Tunnel dei giocatori ancora da migliorare. Sembrano appiccicati al tunnel e piano piano si staccano. Non c'e' un
       effetto 3D realistico» — rosso __CPM_NO_G411: il piano nero sulla faccia del basamento]
       MISURATO prima (misura-411, corpi accesi, telefono e PC, notte): la bocca era un piano nero sulla faccia di un blocco pieno, profondita'
       visibile 0; i 12 corpi di squadra aspettavano tutti nello STESSO punto (x ±1,3, z -36, a 0,1 dalla bocca) e se ne staccavano uno ogni
       0,65 s. Ora dietro la bocca c'e' un corridoio vero (pavimento, pareti, soffitto, fondo, tre plafoniere) scavato nel basamento, e il
       buio cresce con la profondita': veli neri trasparenti in fila (uno ogni ~1 u, il primo piu' forte, sulla soglia) scuriscono tutto cio'
       che sta dietro di loro, corpi compresi, senza toccare i materiali dei corpi (giro 412). Peso: 4 piani + 1 fondo + 3 plafoniere + fino a
       14 veli, nessuna texture, nessun asset; geometrie condivise. Nel vetro dell'arena il tubo resta chiaro: il buio comincia nel basamento. */
    let _i411=null;
    if(_v411){
      const _cw=_v411.w,_zEnd=_fz-_v411.d,_thr=(_L>0.6&&_stile!=="vetro")?_mz:_fz,_zF=_L>0.6?_mz:_fz+0.45,_hc=2.75;
      const _dM=new THREE.MeshLambertMaterial({color:0x2c2f36}),_flM=new THREE.MeshLambertMaterial({color:0x24262b});
      const _fl=new THREE.Mesh(new THREE.PlaneGeometry(_cw,_zF-_zEnd),_flM);_fl.rotation.x=-Math.PI/2;_fl.position.set(_tx,0.012,(_zF+_zEnd)/2);scene.add(_fl);
      const _cl=new THREE.Mesh(new THREE.PlaneGeometry(_cw,_fz-_zEnd),_dM);_cl.rotation.x=Math.PI/2;_cl.position.set(_tx,_hc-0.012,(_fz+_zEnd)/2);scene.add(_cl);
      [-1,1].forEach(sd=>{const w=new THREE.Mesh(new THREE.PlaneGeometry(_fz-_zEnd,_hc),_dM);w.rotation.y=-sd*Math.PI/2;w.position.set(_tx+sd*(_cw/2-0.02),_hc/2,(_fz+_zEnd)/2);w.userData.ost245='tunnel-parete';scene.add(w);});
      const _en=new THREE.Mesh(new THREE.PlaneGeometry(_cw,_hc),new THREE.MeshBasicMaterial({color:0x040506}));_en.position.set(_tx,_hc/2,_zEnd+0.01);scene.add(_en);
      const _lpG=new THREE.BoxGeometry(1.6,0.05,0.35),_lpM=new THREE.MeshBasicMaterial({color:0xffe6bf});
      [0.25,0.55,0.85].forEach(f=>{const lp=new THREE.Mesh(_lpG,_lpM);lp.position.set(_tx,_hc-0.03,_fz-(_fz-_zEnd)*f);scene.add(lp);});
      const _vG=new THREE.PlaneGeometry(_cw-0.02,_hc-0.01),_D=_thr-_zEnd,_nv=Math.max(4,Math.min(14,Math.round(_D/1.0))),_sp=_D/_nv;
      const _v0M=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.36,depthWrite:false}),_vM=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.20,depthWrite:false});
      const _vGT=new THREE.PlaneGeometry(_w-0.18,_h-0.01);/* nel tratto telescopico il velo prende tutta la luce del tubo */
      for(let k=0;k<_nv;k++){const _zv=_thr-0.15-k*_sp,_tel=_zv>_fz+0.05;const v=new THREE.Mesh(_tel?_vGT:_vG,k===0?_v0M:_vM);v.position.set(_tx,_tel?(_h-0.01)/2:(_hc-0.01)/2,_zv);v.userData.velo411=1;scene.add(v);}
      _i411={zEnd:+_zEnd.toFixed(2),zMin:+(_fz-((endD+3)-0.6)).toFixed(2),thr:+_thr.toFixed(2),w:_cw,veli:_nv,a0:0.36,a:0.20,passo:+_sp.toFixed(2),d:+_v411.d.toFixed(2)};}
    try{if(typeof window!=='undefined'){const w=(window.__CPM_STADI246=window.__CPM_STADI246||{});w.tunnel={x:_tx,z0:+_fz.toFixed(2),z1:_mz,L:+_L.toFixed(2),stile:_stile,g411:_i411};}}catch(_e){}
    _tun46info={x:_tx,z1:_mz,L:_L,stile:_stile,g411:_i411};
  }catch(_eT46){}}
  // [5.88.0 S2] INSEGNA col nome dello stadio (canvas wordmark) sopra la Tribuna Ovest — identità immediata
  // [7.661.0] PO: «il vecchio pannello/cartellone con il nome dello stadio deve essere eliminato» — il nome
  //   vive sul LED a scorrimento (7.658+); questa insegna resta solo sotto il rosso __CPM_NO662 (confronto).
  if(T&&stadCfg.tpl&&stadCfg.tpl.name&&(typeof window!=='undefined'&&window.__CPM_NO662)){
    try{const _sc2=document.createElement('canvas');_sc2.width=1024;_sc2.height=128;
      const _g2=_sc2.getContext('2d');_g2.fillStyle="#0e1420";_g2.fillRect(0,0,1024,128);
      _g2.fillStyle=homeHex;_g2.fillRect(0,116,1024,12);
      _g2.font="700 64px system-ui,Arial";_g2.fillStyle="#f2f5fa";_g2.textAlign="center";_g2.textBaseline="middle";
      _g2.fillText(String(stadCfg.tpl.name).toUpperCase().slice(0,26),512,58);
      const _st2=new THREE.CanvasTexture(_sc2);
      const _sign=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(endW*0.7,66),Math.min(endW*0.7,66)/8),new THREE.MeshBasicMaterial({map:_st2,transparent:true}));
      _sign.position.set(0,endH+((_tiers>=3)?endH*0.4:0)+4.6,-endZ+endD*0.30);scene.add(_sign);
    }catch(_e){}
  }
  // [5.88.0 S2] 2° MAXISCHERMO decorativo (top club, screens≥2) sulla Curva Nord — il TABELLONE resta a Sud (charter)
  if(T&&stadCfg.tpl&&(stadCfg.tpl.screens||1)>=2&&stadCfg.isDesktop){
    const _scr2=new THREE.Mesh(new THREE.BoxGeometry(14,7,0.8),new THREE.MeshLambertMaterial({color:0x0a0e16}));
    _scr2.position.set(-sideX-2,sideH+7,0);_scr2.rotation.y=Math.PI/2;scene.add(_scr2);
    const _scrF=new THREE.Mesh(new THREE.PlaneGeometry(12.6,5.8),new THREE.MeshBasicMaterial({color:0x18324a}));
    _scrF.position.set(-sideX-1.55,sideH+7,0);_scrF.rotation.y=Math.PI/2;scene.add(_scrF);
  }

  /* [7.190.0 collaudo PO «c'è SEMPRE quella fascia grigia o verde chiaro all'altezza della rimessa laterale»]
     CAUSA TROVATA: erano i 4 piani RESIDUI della vecchia "pista d'atletica" (5.88.0) — mai rimossi quando il PO
     l'ha bandita, solo RICOLORATI (asfalto 0x2e3238 / verde spento 0x2d4a2f). I due lunghi (106×5) stavano a
     z=±33 → cioè ESATTAMENTE a cavallo della linea laterale (_TLZ=33.2), dipinti SOPRA l'erba a y=0.02: da qui
     la fascia grigio/verde-chiaro all'altezza della rimessa, sopravvissuta ai fix 7.186/7.188 (che agivano sul
     piazzale ESTERNO, non su questi piani interni). RIMOSSI del tutto: sotto la touchline c'è solo prato. */
  // CROWD 2.0 §10 — cadenze di redraw ADATTIVE: folla rada quasi statica, stadio caldo più vivo, burst pieno solo su gol/occasioni
  const idleMs=crowd.fill<0.12?CROWD_CFG.anim.sparseRedrawMs:(crowd.intensity>0.7?CROWD_CFG.anim.idleRedrawMs:CROWD_CFG.anim.calmRedrawMs);
  const burstMs=isMob?CROWD_CFG.anim.burstRedrawMsMobile:CROWD_CFG.anim.burstRedrawMs;
  /* [7.185.0 collaudo PO «bandiere e sciarpe sparse in TUTTA la curva, troppo concentrato nel primo anello»]
     la scenografia tifo (in ThreeMatchView) piazzava tutto a quote fisse vicino al bordo campo perché NON conosceva
     la geometria vera della gradinata. Qui la esportiamo: posizione/profondità/altezza/anelli delle due curve →
     il tifo può salire lungo la PENDENZA reale (mLow/mUp di addStand) invece di ammassarsi in basso. */
  /* [7.565.0 collaudo PO «la copertura della tribuna impalla la camera»] IL FILO DELLA FALDA, ESPORTATO.
     L'impianto camera del 7.564 sceglieva la quota dall'altezza della tribuna e la distanza dal suo fronte,
     ma non sapeva NIENTE del tetto — e la copertura vera del 7.437 e' a SBALZO: la falda sporge verso il
     campo di 0,40-0,62 volte la profondita' del settore, quindi negli impianti grandi il suo filo arriva
     DAVANTI al punto in cui la camera stava. Da li' la falda taglia la linea di vista, ed e' esattamente
     quello che il PO vede. Qui si esporta la geometria REALE del tetto delle due tribune di fondo (quota
     della falda e z del filo verso il campo, gia' in coordinate mondo) cosi' la camera puo' mettersi
     DAVANTI al filo invece di indovinare una quota. Stessa disciplina del 7.185: la scenografia non
     stima piu' la gradinata, la legge. */
  const _roofEnd=(function(){try{
    const _mk=(nt,on)=>{ if(!on) return null;
      const _rTop=(nt>=3)?endH*1.34+2.4:endH+1.8;
      const _lv=_lvl437;
      const _zBack=endD*((nt>=3)?0.52:(_lv<=0?0.34:0.36));
      const _dp=(_lv<=0)?endD*0.20:endD*(_lv>=3?0.62:_lv>=2?0.52:0.40);
      const _zFrontLocal=(_lv<=0)?(_zBack-_dp/2):(_zBack-_dp);/* [lv<=0] la pensilina e' una scatola centrata su _zBack */
      return {top:_rTop,frontZ:endZ+_zFrontLocal};/* local -z guarda il campo: il filo in mondo e' endZ + zFrontLocal */
    };
    const _e=_mk((T&&T.asym)?1:_tiers,_roofFor("est")),_o=_mk(_tiers,_roofFor("ovest"));
    if(!_e&&!_o)return null;
    /* si tiene il piu' SPORGENTE dei due: la camera dev'essere davanti al filo peggiore, non a quello comodo */
    const _f=Math.min(_e?_e.frontZ:1e9,_o?_o.frontZ:1e9);
    const _t=Math.max(_e?_e.top:0,_o?_o.top:0);
    return {frontZ:_f,top:_t};
  }catch(_e){return null;}})();
  /* [C7 misura «tabelloni stadio per stadio» — nota PO 14/09] la SAGOMA della Curva Sud vista dal tabellone (x=55): fronte
     della base, fronte e cima dei gradoni, copertura se c'e'. Solo dati: nessuna mesh cambia. La stessa aritmetica di addStand
     (local z → world x per rotY=π/2: world x = sideX + z). */
  const _sudGeo=(function(){try{const D=(_sudH>sideH?sideD*1.15:sideD),nt=(T&&T.megaCurva)?1:_tiers;
    const top=nt===1?_sudH+0.8:nt===2?_sudH+1.4:_sudH*1.34+2.2, topX=sideX+D*(nt===1?0.44:nt===2?0.32:0.52);
    const on=_roofFor("sud"),lv=_lvl437;let roofTop=null,roofFrontX=null;
    if(on){roofTop=(nt>=3)?_sudH*1.34+2.4:_sudH+1.8;const zb=D*((nt>=3)?0.52:(lv<=0?0.34:0.36)),dp=(lv<=0)?D*0.20:D*(lv>=3?0.62:lv>=2?0.52:0.40);roofFrontX=sideX+((lv<=0)?(zb-dp/2):(zb-dp));}
    return {h:+_sudH.toFixed(2),tiers:nt,baseX:+(sideX-(D+3)/2).toFixed(2),frontX:+(sideX-D/2+0.6).toFixed(2),top:+top.toFixed(2),topX:+topX.toFixed(2),roofTop:roofTop==null?null:+roofTop.toFixed(2),roofFrontX:roofFrontX==null?null:+roofFrontX.toFixed(2)};}catch(_e){return null;}})();
  const _curveGeo={sideX,sideW,depthHome:(_sudH>sideH?sideD*1.15:sideD),depthAway:sideD,hHome:_sudH,hAway:sideH,tiers:_tiers,endZ,depthEnd:endD,hEnd:endH,roofEnd:_roofEnd,sud:_sudGeo};/* [7.189.0] + tribune Est/Ovest: servono per appoggiare gli striscioni al loro MURO */
  try{if(typeof window!=='undefined'){/* [giro 46] testimone: tipologia e costo dell'impianto (mesh = tetto dei draw call, indipendente dalla camera) */
    let nM=0,tri=0;scene.traverse(o=>{if(o.isMesh&&o.geometry){nM++;const g=o.geometry,c=((g.index?g.index.count:(g.attributes.position?g.attributes.position.count:0))/3);tri+=o.isInstancedMesh?c*o.count:c;}});
    const w=(window.__CPM_STADI246=window.__CPM_STADI246||{});w.kind=K46;w.tpl=(T&&T.template)||null;w.cap=_capB;w.crown=_crown46;w.meshes=nM;w.tri=Math.round(tri);w.light=lightColor;}}catch(_e){}
  let _folla129=null;
  if(_F129&&_f129Planes.length){try{_folla129=buildFolla129(scene,_f129Planes,{escludi860:(typeof stadCfg==='object'&&stadCfg.padre860&&_vip860)?_vip860:null,/* [giro 860] i posti davanti al padre restano liberi */dens:_F129.dens,forma:_F129.forma,isMobile:isMob,meteo:crowd.meteo23||"",capacity:_capB||null,fill:crowd.fill,awayFill:crowd.awayFill});}
    catch(e){try{if(typeof window!=='undefined')window.__CPM_FOLLA129_ERR=String(e&&e.message||e);}catch(_e){}}}
  return {sud458:(_sudStand&&_sudStand.g)||null,/* [giro 458] la Curva Sud costruita: il maxischermo si misura sulla sua sagoma vera */stands127:[_ovStand.g,_esStand.g,_sudStand.g,_nordStand.g].filter(Boolean),folla129:_folla129,homeMats,awayMats,goalNet:awayGoalNet,crowdAnims,frontRows,idleMs,burstMs,curve:_curveGeo,endH,lvl:_lvl437,kind:K46,tunnel:_tun46info,vip860:_vip860};// materiali per il goal pulse · redraw animati · prime file 3D (LOD1) · geometria curve per il tifo · [7.455.0] +endH/lvl: l'altezza REALE della tribuna di fondo e il livello architettonico, perche' il maxischermo si appoggi a cio' che c'e' davvero dietro invece che a una quota fissa
}

/* ========================================
   THREE FIELD  (full-screen, camera zoom, 22 players)
======================================== */
function makeToonGrad(){
  const c=document.createElement('canvas');c.width=4;c.height=1;
  const g=c.getContext('2d');
  ['#333','#777','#bbb','#eee'].forEach((col,i)=>{g.fillStyle=col;g.fillRect(i,0,1,1);});
  const t=new THREE.CanvasTexture(c);t.minFilter=t.magFilter=THREE.NearestFilter;return t;
}
const _glbCache={};
/* [giro 178 · PO-367 D6 «lo stesso club ha colori diversi in partita, presentazione e parata»] UN SOLO SVILUPPO DEL COLORE.
   MISURATO (sonda scene-178, campione piatto dello stesso esadecimale): la partita «sviluppa» il colore con ACES + uscita sRGB +
   esposizione 0,52 e le maglie portate in lineare (texture sRGB, 7.547); fuori partita c'erano altre tre catene — presentazione e
   parata senza nulla (l'esadecimale crudo, i gialli si bruciano a 255,255,48), intro e gala' con ACES ma SENZA uscita sRGB e con
   esposizione 1,05/1,12 — e i corpi CGTrader fuori partita (corpoCG23) prendevano l'esadecimale come se fosse gia' lineare.
   Questa funzione e' L'UNICA impostazione di resa delle scene fuori partita, allineata a quella della partita:
     · renderer: uscita sRGB, ACES, esposizione SVIL178.expo (lo stesso numero della partita, 12: toneMappingExposure 0,52);
     · materiali: ogni colore/emissivo scritto come esadecimale (sRGB) si porta in LINEARE, una volta; le texture-colore disegnate
       su canvas si dichiarano sRGB. I fattori dei GLB restano come sono (sono gia' lineari per specifica glTF): loadGLB li marca
       alla nascita (_g178), e un clone ritinto con un esadecimale si riconosce perche' il suo colore non e' piu' quello del file;
     · luce: le luci di una scena erano tarate sulla SUA vecchia catena; il guadagno `luce` (moltiplica l'intensita' solo durante
       il disegno, poi la ripristina) riporta la luminanza media della scena a quella misurata prima — cambia lo sviluppo, non la
       luce che il PO aveva approvato. Si applica dentro scene.onBeforeRender/onAfterRender: vale anche per i corpi che arrivano
       dopo (GLB asincroni) e per le luci animate.
   NON sceglie nessun colore: lo stesso esadecimale, deciso altrove (giri 168/171), appare uguale in tutte le scene.
   Rosso __CPM_NO_G178_COLORE: la funzione non fa nulla e ogni scena torna alla sua catena di prima. Guardiano npm run scene-178. */
/* [giro 192 · PO-407 «la coppa taglia il viso, non e' tra le mani»] LA PRESA DELLA COPPA E' UNA SOLA, per podio e parata: le mani
   stringono i manici (base = mani - presa) e il VOLTO (mento = sommita' - 0,30 .. sommita') non si copre mai: mani alte -> coppa sopra la
   testa, mani basse -> coppa sotto il mento. Era la regola del podio (7.997, _ALZA24); la parata non l'aveva. Tutte le quote nello stesso
   riferimento verticale; basso/alto = punto piu' basso/alto del trofeo rispetto alla sua base. */
function presaCoppa192(o){let b=o.mani-o.presa;const mento=o.testa-0.30;
  if(b+o.alto>mento&&b+o.basso<o.testa){if(o.mani>=o.testa-0.35)b=o.testa+0.03-o.basso;else b=mento-o.alto;}return b;}
const SVIL178={expo:0.52};
/* guadagno di luce per scena (vedi sopra): tarato MISURANDO la luminanza media prima/dopo (docs/sviluppo/RAPPORTO-giro178.md) */
const LUCE178={intro:1,presentazione:2.3,parata:4.0,gala:2.2};/* regola: il guadagno piu' piccolo che lascia la luminanza media >= 90% di prima (misure cal1-cal3) */
function _marcaGLTF178(g){try{if(g&&g.scene)g.scene.traverse(o=>{const L=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];
  for(const m of L){if(!m||!m.userData)continue;if(m.color)m.userData._g178=m.color.getHex();if(m.emissive)m.userData._ge178=m.emissive.getHex();}});}catch(_e){}}
function _linCol178(m,k,kg,kc,ks){const c=m[k];if(!c||!c.isColor)return;const u=m.userData||(m.userData={});const h=c.getHex();
  if(u[kc]===h)return;/* gia' portato in lineare da noi */
  if(u[kg]!==undefined&&u[kg]===h){u[kc]=h;return;}/* fattore glTF intatto: e' gia' lineare */
  if(ks)u[ks]='#'+c.getHexString();c.convertSRGBToLinear();u[kc]=c.getHex();}
function _linTex178(m,k){const t=m[k];if(!t||!t.isTexture||t.encoding!==THREE.LinearEncoding)return;const im=t.image;
  const ok=t.isCanvasTexture||(typeof HTMLCanvasElement!=='undefined'&&im instanceof HTMLCanvasElement)||(typeof HTMLImageElement!=='undefined'&&im instanceof HTMLImageElement);
  if(!ok)return;t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;m.needsUpdate=true;}
function _linMat178(m){if(!m||m.isShaderMaterial||m.isRawShaderMaterial)return;
  /* materiali con shader modificato (folla a sagome del giro 147: i colori del club arrivano PER ISTANZA, non dal materiale): restano come
     in partita, dove nessuno li converte. MISURATO al primo giro: convertire la loro texture sbiancava il pubblico della presentazione. */
  if(m.onBeforeCompile&&m.onBeforeCompile!==THREE.Material.prototype.onBeforeCompile){if(m.userData)m.userData._c178=m.color?m.color.getHex():1;return;}_linCol178(m,'color','_g178','_c178','_s178');_linCol178(m,'emissive','_ge178','_ce178',null);_linTex178(m,'map');_linTex178(m,'emissiveMap');}
function sviluppoColore178(renderer,scene,opts){try{
  if(typeof window!=='undefined'&&window.__CPM_NO_G178_COLORE)return false;if(!renderer||!scene)return false;
  let luce=(opts&&opts.luce)||1;
  try{if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&window.__CPM_G178_LUCE&&opts&&window.__CPM_G178_LUCE[opts.nome])luce=+window.__CPM_G178_LUCE[opts.nome];}catch(_e){}/* solo banco di prova: taratura del guadagno */
  renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=SVIL178.expo;
  const pB=scene.onBeforeRender,pA=scene.onAfterRender,L=[];
  scene.onBeforeRender=function(r,s,c,t){try{L.length=0;
      if(s.fog&&s.fog.color&&!s.fog._f178){s.fog.color.convertSRGBToLinear();s.fog._f178=1;}
      s.traverse(o=>{if(o.isLight){if(luce!==1){L.push(o,o.intensity);o.intensity*=luce;}return;}const m=o.material;if(!m)return;
        if(m.vertexColors&&o.geometry&&o.geometry.attributes&&o.geometry.attributes.color&&!(o.geometry.userData&&o.geometry.userData._v178)){/* colori per vertice (coriandoli): anch'essi sRGB, una volta */
          const A=o.geometry.attributes.color,a=A.array,f=v=>v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4);
          /* [giro 516 · PO-737 «i presentatori sono spariti»] dal giro 403 (WebP, glTF-Transform) i GLB degli attori Rocketbox hanno i
             vertici INTERFOGLIATI: posizione, normale, colore, uv, ossa e pesi nello stesso array (passo 72 byte). Su un attributo interfogliato
             A.array e' l'array INTERO, e il ciclo qui sotto convertiva in lineare anche posizioni, normali e (letti come float) gli indici delle
             ossa: corpi schiacciati e sfrangiati. Si convertono solo le componenti del colore, vertice per vertice. Rosso __CPM_NO_G516. */
          if(A.isInterleavedBufferAttribute&&!(typeof window!=='undefined'&&window.__CPM_NO_G516)){if(a instanceof Float32Array){const G=['getX','getY','getZ','getW'],S=['setX','setY','setZ','setW'],k4=Math.min(4,A.itemSize);for(let i=0;i<A.count;i++)for(let k=0;k<k4;k++)A[S[k]](i,f(A[G[k]](i)));A.data.needsUpdate=true;}
            try{if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST){const w=(window.__CPM_G516=window.__CPM_G516||{interfogliati:0});w.interfogliati++;}}catch(_e){}}
          else if(a&&!(a instanceof Uint8Array)){for(let i=0;i<a.length;i++)a[i]=f(a[i]);A.needsUpdate=true;}(o.geometry.userData||(o.geometry.userData={}))._v178=1;}
        if(Array.isArray(m)){for(let i=0;i<m.length;i++)_linMat178(m[i]);}else _linMat178(m);});}catch(_e){}
    if(pB)pB.call(this,r,s,c,t);};
  scene.onAfterRender=function(r,s,c){for(let i=0;i<L.length;i+=2)L[i].intensity=L[i+1];L.length=0;if(pA)pA.call(this,r,s,c);};
  try{if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST){const w=(window.__CPM_G178=window.__CPM_G178||{});(w.scene=w.scene||[]).push({nome:(opts&&opts.nome)||'?',luce,expo:SVIL178.expo});}}catch(_e){}
  return true;}catch(_e){return false;}}
function loadGLB(url){
  // [7.8.1 collaudo PO «mai burattini»] NON cachare i FALLIMENTI: prima un errore transitorio (rete mobile
  //   durante il prefetch al boot) restava cachato come promise RIFIUTATA → ogni retry (incluso il caricamento
  //   del match) riceveva lo stesso rifiuto → soldatini per tutta la sessione. Ora il fallimento evince la
  //   cache → il match ri-scarica da zero. I successi restano cachati (il prefetch continua a giovare).
  if(!_glbCache[url])_glbCache[url]=new Promise((res,rej)=>{
    if(typeof THREE.GLTFLoader==='undefined'){rej(new Error('no GLTFLoader'));return;}
    new THREE.GLTFLoader().load(url,g=>{try{(window.__CPM_FATTI233=window.__CPM_FATTI233||{})[url]=1;}catch(_e233){}/* [ottimizzazione memoria 12/12, rosso __CPM_NO_GLBP] il modello in cache teneva il suo lettore (g.parser) e con lui il file GLB intero
      (KHR_binary_glTF body: misurato ~10 MB con l'istantanea dell'heap, piu' json e cache del lettore). Nessuno lo usa dopo il caricamento: le geometrie hanno copie loro. */try{if(g&&!window.__CPM_NO_GLBP)delete g.parser;}catch(_eP){}_marcaGLTF178(g);try{const _cg196=/cgtrader/i.test(url);if(g&&g.scene)g.scene.traverse(o=>{if(o.isBone)o.userData.rq196=o.quaternion.toArray();if(_cg196)o.userData.cg196=1;});}catch(_e196){}/* [giro 196 PO-449] marca d'origine (corpo CGTrader si/no) e rotazione di riposo di ogni osso: la copiano i cloni (userData), e il testimone __CPM_T196W riconosce la T-pose (ossa ferme sulla posa di riposo) e i corpi non CGTrader */res(g);},e=>{try{if(e&&typeof window!=='undefined')(window.__CPM_GLBP196=window.__CPM_GLBP196||{})[url]=[e.loaded||0,e.total||0];}catch(_e196p){}}/* [giro 196] byte arrivati per file: la barra della schermata d'attesa */,rej);
  }).catch(e=>{try{delete _glbCache[url];}catch(_){}throw e;});
  return _glbCache[url];
}
/* [giro 233 · PO-453 «primo avvio leggero»] MISURATO (tests/visual/misura-233.mjs, telefono 375x667, primo avvio): entro 2,5 s dal
   menu partivano da sole 34 richieste per 49,5 MB (corpi CGTrader lod0+lod1+lod2 27,5 MB, capelli PNG 9,9 MB, corpo «regular» x3
   6,3 MB, clip 5,8 MB) senza che il giocatore avesse fatto nulla. E in partita (146 campioni) il livello intermedio non e' mai
   acceso: 1 corpo a lod0 (l'eroe), 22 a lod2, 0 a lod1; nel lod0 12,3 MB su 16,4 sono immagini 2048 px.
   Ora: (1) all'apertura del menu NON si scarica nessun modello; i modelli si chiedono quando il giocatore entra in gioco
   (schermata di creazione → corpo dell'intro e poi corpi del provino; ingresso nella carriera e apertura della partita → corpi
   della partita; cerimonie → al montaggio), cosi' arrivano PRIMA della prima scena 3D (PO-237/PO-241: la prima partita non deve
   pagare il caricamento), sempre
   con un avanzamento VISIBILE (pillola in alto, o schermata d'attesa sopra la scena finche' i corpi non ci sono); (2) su un
   dispositivo leggero (lato corto dello schermo ≤ 500 px, o ≤ 4 GB dichiarati, o «risparmio dati») il livello piu' pesante non si
   scarica: l'eroe usa il lod1 (12.244 triangoli, immagini 1024 px); (3) i capelli sono WebP (9,9 → 0,85 MB, ritaglio alfa identico,
   tools/capelli-233.py); (4) le due varianti di corporatura del corpo «regular» (4,2 MB) non si scaricano nel modo CGTrader, dove
   quel corpo non si vede mai (giro 196). Rosso __CPM_NO_G233 = tutto come nella 7.999.196. Guardiano npm run avvio-233. */
function _g233(){return !(typeof window!=='undefined'&&window.__CPM_NO_G233);}
function leggero233(){try{if(typeof window==='undefined')return false;const f=window.__CPM_DETT233;if(f==='alto')return false;if(f==='leggero')return true;/* solo banco di prova */
  if(!_g233())return false;const s=Math.min((window.screen&&screen.width)||9999,(window.screen&&screen.height)||9999);const c=navigator.connection||{};
  return s<=500||(!!navigator.deviceMemory&&navigator.deviceMemory<=4)||!!c.saveData;}catch(_e){return false;}}
function urlLod233(liv){return './assets/cgtrader-review-'+((liv==='lod0'&&leggero233())?'lod1':liv)+'-kit-adapter.glb';}
function urlTesta233(k){return _g233()?'./assets/hair-colors/webp/HEAD_hair_'+k+'.webp':'./assets/hair-colors/source-textures/HEAD_hair_'+k+'.png';}
/* avanzamento (0..1) di un elenco di file: byte arrivati su byte attesi (loadGLB li annota in __CPM_GLBP196); un file senza
   dimensione dichiarata conta come la media degli altri */
function avanz233(urls){try{const P=(typeof window!=='undefined'&&window.__CPM_GLBP196)||{},F=(typeof window!=='undefined'&&window.__CPM_FATTI233)||{};let a=0,t=0,n=0,ign=0,fat=0;
  urls.forEach(u=>{const p=P[u];if(F[u]){fat++;if(p&&p[1]>0){a+=p[1];t+=p[1];n++;}else ign++;}else if(p&&p[1]>0){a+=Math.min(p[0],p[1]);t+=p[1];n++;}else ign++;});
  if(!urls.length)return 1;if(!n)return fat/urls.length;const m=t/n;return Math.max(0,Math.min(1,(a+m*urls.filter(u=>F[u]&&!(P[u]&&P[u][1]>0)).length)/(t+m*ign)));}catch(_e){return 0;}}
function _segna233(url,pr){try{pr.then(()=>{(window.__CPM_FATTI233=window.__CPM_FATTI233||{})[url]=1;},()=>{});}catch(_e){}return pr;}
/* pillola in alto «Scarico i giocatori 3D · NN%»: visibile finche' un gruppo e' in volo e nessuna schermata d'attesa la sostituisce */
const _vol233={gruppi:[],iv:0};
/* [giro 302 PO-589, PO 20/11 «Colori del tema» — rosso window.__CPM_NO_G302] LA STRISCIA DI SCARICO PARLA COL TEMA. Prima: fondo
   rgba(5,8,20,.94), riempimento ambra al 38% alto quanto la striscia, testo bianco da 11 px (colori scritti a mano). Ora: fondo =
   superficie scura del tema (TINTE.sup), testo TINTE.testo da 13 px, e la barra e' un filo di 3 px in basso (binario TINTE.tasto) con la
   sfumatura nel colore d'accento del tasto principale (tasto235: il colore del club in carriera, crema fuori; alzato da legCol944 se
   sul fondo scuro non si vedrebbe). Il testo non sta mai sopra la barra: il contrasto e' quello testo/superficie in ogni club. La striscia e' alta 16 px (13 di riga + 3 di
   barra; prima 19): MISURATO, i tasti in alto (Home da PC, «Salva» e «Opzioni» in carriera) cominciano a 16 px, e la striscia da 19
   ne copriva 3 px di riquadro; a 25 px copriva anche la scritta della versione nella Home del telefono. */
function _acc302(){try{const b=tasto235(false).bg;const c=(typeof b==='string'&&b[0]==='#')?legCol944(b,TINTE.sup):TINTE.testo;return (typeof c==='string'&&c)?c:TINTE.testo;}catch(_e){return TINTE.testo;}}
function _sfum302(){const c=_acc302();return /^#[0-9a-f]{6}$/i.test(c)?'linear-gradient(90deg,'+c+'73,'+c+')':c;}
function _pillola233(){try{if(typeof document==='undefined')return;const vivi=_vol233.gruppi.filter(g=>!g.fine);let el=document.getElementById('cpm-avanz233');
  const coperta=!!document.querySelector('[data-cpm="attesa196"],[data-cpm="attesa233"]');
  if(!vivi.length){_vol233.max=0;if(el)el.remove();if(_vol233.iv){clearInterval(_vol233.iv);_vol233.iv=0;}return;}
  if(!el){el=document.createElement('div');el.id='cpm-avanz233';el.setAttribute('data-cpm','avanzamento233');el.setAttribute('role','status');
    /* striscia sottile in cima allo schermo (larga tutto, alta 18 px + area sicura): non copre titoli ne' tasti e non prende i tocchi */
    if(_g302()){el.setAttribute('data-tema302','1');el.style.cssText='position:fixed;left:0;right:0;top:0;z-index:9000;pointer-events:none;background:'+TINTE.sup+';color:'+TINTE.testo+';font:700 13px/13px system-ui,sans-serif;text-align:center;padding-top:env(safe-area-inset-top, 0px);padding-bottom:3px;white-space:nowrap;overflow:hidden;';
      el.innerHTML='<span data-binario302 style="position:absolute;left:0;right:0;bottom:0;height:3px;background:'+TINTE.tasto+'"></span><span data-b style="position:absolute;left:0;bottom:0;height:3px;width:0;transition:width .3s linear"></span><span data-t style="position:relative;top:-1px"></span>';/* -1 px: misurato, la gamba della «g» finiva a 14 px, uno dentro la barra (che comincia a 13) */}else{
    el.style.cssText='position:fixed;left:0;right:0;top:0;z-index:9000;pointer-events:none;background:rgba(5,8,20,0.94);color:#fff;font:700 11px/18px system-ui,sans-serif;text-align:center;padding-top:env(safe-area-inset-top, 0px);white-space:nowrap;overflow:hidden;border-bottom:1px solid rgba(245,158,11,0.45);';
    el.innerHTML='<span data-b style="position:absolute;left:0;bottom:0;height:18px;width:0;background:rgba(245,158,11,0.38);transition:width .3s linear"></span><span data-t style="position:relative"></span>';}document.body.appendChild(el);}
  const U=[];vivi.forEach(g=>g.urls.forEach(u=>{if(U.indexOf(u)<0)U.push(u);}));const p=_vol233.max=Math.max(_vol233.max|0,Math.round(avanz233(U)*100));/* mai all'indietro: la dimensione di un file si conosce solo quando comincia ad arrivare */
  el.style.display=coperta?'none':'block';el.setAttribute('data-pct',String(p));el.querySelector('[data-t]').textContent='Scarico i giocatori 3D · '+p+'%';{const _b302=el.querySelector('[data-b]');_b302.style.width=Math.max(2,p)+'%';if(el.hasAttribute('data-tema302'))_b302.style.background=_sfum302();}/* [giro 302] il colore del club puo' arrivare a scarico in corso */
  try{(window.__CPM_G233=window.__CPM_G233||{}).pillola={pct:p,visibile:!coperta,t:Date.now()};}catch(_e){}
  if(!_vol233.iv)_vol233.iv=setInterval(_pillola233,250);}catch(_e){}}
/* chiede un gruppo di modelli (stesse URL esatte delle scene, cosi' _glbCache le riconosce), sei in volo insieme (PO-241) */
function prepara233(gruppo){try{if(typeof window==='undefined'||window.__CPM_GLB===false||!_g233()||window.__CPM_NO_PRE237)return null;
  {const es=_vol233.gruppi.find(g=>g.gruppo===gruppo&&(!g.fine||g.fatti===g.urls.length));if(es)return es;}/* gia' in volo o gia' arrivato: una volta sola */
  if((function(){try{return localStorage.getItem('cpm-glb')==='0'||/[?&]glb=0\b/.test((window.location&&window.location.search)||"");}catch(e){return false;}})())return null;
  const cg=typeof _hyperQ23==='function'&&_hyperQ23()==='cgtrader-highlight-optimized';let L=[];
  if(gruppo==='intro'){if(cg&&!window.__CPM_NO_CGINTRO)L=['./assets/cgtrader-review-lod1-kit-adapter.glb'];}
  else if(gruppo==='partita'){L=['korward-regular-player'].concat(cg?[]:['korward-regular-player-slim','korward-regular-player-stocky']).concat(['idle','jog','kick','penalty','header','tackle','volley','gk-dive','gk-catch','gk-block','receive','throwin','jog-back','strafe-left','strafe-right','pass','dribble','change-direction','missed-chance','walk'].map(n=>'korward-regular-anims/regular-anim-'+n)).map(n=>'./assets/'+n+'.glb');
    if(cg){['lod0','lod1','lod2'].forEach(l=>{const u=urlLod233(l);if(L.indexOf(u)<0)L.push(u);});L=L.concat(['./assets/cgtrader-clip-mixamo.glb','./assets/cgtrader-clip-po.glb','./assets/cgtrader-clip-po2.glb']);
      const T=window.__CPM_TESTE237=window.__CPM_TESTE237||{};['brown','black','blond','auburn'].forEach(k=>{try{if(T[k])return;const im=new Image();im.decoding='async';im.src=urlTesta233(k);const fatto=()=>{T[k]=im;};if(im.decode)im.decode().then(fatto).catch(()=>{});else im.onload=fatto;}catch(e){}});}}
  if(!L.length)return null;const g={gruppo,urls:L,t0:Date.now(),fine:null,fatti:0};_vol233.gruppi.push(g);
  try{const w=(window.__CPM_G233=window.__CPM_G233||{});(w.gruppi=w.gruppi||[]).push(g);}catch(_e){}
  const agg237=()=>{try{const G=_vol233.gruppi;window.__CPM_PRE237={fatti:G.reduce((s,x)=>s+x.fatti,0),tot:G.reduce((s,x)=>s+x.urls.length,0),t0:G[0].t0,fine:G.every(x=>x.fine)?Date.now()-G[0].t0:null};}catch(_e){}};agg237();/* lo stesso testimone delle sonde di PO-237/PO-241 */
  let prox=0,vivi=Math.min(window.__CPM_NO_ATTESA241?1:6,L.length);const n0=vivi;const pross=()=>{const i=prox++;if(i>=L.length){if(--vivi===0){g.fine=Date.now()-g.t0;agg237();_pillola233();}return;}_segna233(L[i],loadGLB(L[i])).then(()=>{g.fatti++;agg237();},()=>{}).then(pross);};
  for(let k=0;k<n0;k++)pross();_pillola233();return g;}catch(_e){return null;}}
/* schermata d'attesa SOPRA una scena 3D (intro, cerimonie) finche' i suoi corpi non ci sono: opaca, con barra e percentuale.
   Compare solo se l'attesa supera 250 ms (file gia' in memoria = nessun lampo). Ritorna la funzione che la toglie. */
function copri233(host,urls,pr,nome){try{if(!_g233()||!host||typeof document==='undefined')return ()=>{};let el=null,iv=0,finito=false;const t0=Date.now();
  const reg={nome:nome||'?',t0,vista:false,ms:null,esito:null};try{const w=(window.__CPM_G233=window.__CPM_G233||{});(w.coperture=w.coperture||[]).push(reg);}catch(_e){}
  urls.forEach(u=>{try{if(_glbCache[u])_segna233(u,_glbCache[u]);}catch(_e){}});
  let mx=0;const agg=()=>{if(!el)return;const p=mx=Math.max(mx,Math.round(avanz233(urls)*100));el.setAttribute('data-pct',String(p));el.querySelector('[data-b]').style.width=Math.max(4,p)+'%';el.querySelector('[data-p]').textContent=p+'%';};
  const tm=setTimeout(()=>{if(finito)return;el=document.createElement('div');el.setAttribute('data-cpm','attesa233');el.setAttribute('data-scena',nome||'');el.setAttribute('role','status');
    el.style.cssText='position:absolute;inset:0;z-index:3;background:#050814;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 26px;text-align:center;font-family:inherit;';
    el.innerHTML='<div style="font-size:34px;margin-bottom:8px">🏟️</div><div style="font-size:15px;font-weight:900;color:#f59e0b;letter-spacing:1.6px;text-transform:uppercase;margin-bottom:8px">Caricamento dei giocatori</div><div style="font-size:13px;color:rgba(255,255,255,0.78);line-height:1.5;max-width:320px;margin-bottom:14px">Stiamo scaricando i giocatori 3D. Con una connessione lenta serve qualche secondo.</div><div data-binario302 style="width:min(260px,70%);height:8px;background:'+(_g302()?TINTE.tasto:'rgba(255,255,255,0.14)')+';border-radius:999px;overflow:hidden"><div data-b style="height:100%;width:4%;background:'+(_g302()?_sfum302():'#f59e0b')+';border-radius:999px;transition:width .3s linear"></div></div><div data-p style="margin-top:8px;font-size:12px;color:rgba(255,255,255,0.6);font-variant-numeric:tabular-nums">0%</div>';
    try{host.appendChild(el);reg.vista=true;}catch(_e){}agg();iv=setInterval(agg,250);_pillola233();},250);
  const via=(esito)=>{if(finito)return;finito=true;clearTimeout(tm);if(iv)clearInterval(iv);reg.ms=Date.now()-t0;reg.esito=esito||'tolta';try{if(el&&el.parentNode)el.parentNode.removeChild(el);}catch(_e){}el=null;_pillola233();};
  Promise.resolve(pr).then(()=>via('pronti'),()=>via('fallito'));return via;}catch(_e){return ()=>{};}}
// [6.95.0 collaudo PO «a volte il CH38 non viene caricato subito, iniziano la partita i soldatini»] PREFETCH
//   al BOOT: i 12 GLB del CH38 partono in download appena il gioco carica (cache _glbCache condivisa col match)
//   → quando arrivi all'ingresso in campo il modello è già pronto. Rispetta la preferenza ?glb=0 / 'cpm-glb'.
if(typeof window!=='undefined'&&window.__CPM_GLB!==false){try{
  const _pg95u=/[?&]glb=([01])\b/.exec((window.location&&window.location.search)||"");
  const _pg95p=(function(){try{return localStorage.getItem('cpm-glb');}catch(e){return null;}})();
  const _pg95on=_pg95u?_pg95u[1]==='1':_pg95p!=='0';
  /* [giro 39 — PO-171 «Via CH38 ovunque (cerimonie, ritratto dei menu, download)»] questo pre-caricamento scaricava a OGNI avvio il
     CH38 vero (footballer.glb + 11 anim-*.glb, 4,47 MB) che nessuna scena usa piu': la partita monta il corpo «regular» e i corpi
     CGTrader (pre-caricamento PO-237 qui sotto), cerimonie e intro i CGTrader, il ritratto dei menu e' una figurina 2D. Misurato con
     tests/visual/via-ch38-171.mjs: 0 richieste footballer/anim- su home, carriera, presentazione e partita. Spento; il rosso
     __CPM_NO_CH38_PREFETCH lo riaccende com'era. */
  if(_pg95on&&window.__CPM_NO_CH38_PREFETCH)setTimeout(function(){['footballer','anim-idle','anim-jog','anim-kick','anim-penalty','anim-header','anim-tackle','anim-volley','anim-gk-dive','anim-gk-catch','anim-gk-block','anim-receive'].forEach(function(n){try{loadGLB('./assets/'+n+'.glb').catch(function(){});}catch(e){}});},900);
}catch(e){}}
/* [PO-237 «La partita, in particolare la prima è un pò scattosa»] PRE-CARICAMENTO DEI CORPI. Misurato (sonda
   tests/visual/prima-partita-237.mjs, stessa pagina, GLB acceso, finestre ancorate alla creazione del renderer della partita):
   nella PRIMA partita si scaricavano e interpretavano a 0,5 s dal via 22 GLB — corpo «regular» + slim/stocky + 19 clip — e poi i
   corpi CGTrader (lod0/1/2 + 3 file di clip) e le teste PNG: 1.549 ms di parsing GLB e 13 blocchi lunghi, contro 0 ms e 10 della
   seconda partita (che li trova in _glbCache). Ora si caricano all'avvio, UNO ALLA VOLTA e nei momenti d'ozio, con le STESSE URL
   della partita; le teste CGTrader si decodificano in anticipo (img.decode()) e la partita le riusa da window.__CPM_TESTE237 senza
   riscaricarle. Dopo: 0 ms di parsing GLB in partita, 6 blocchi lunghi contro 5. Shader e caricamento delle texture in GPU si pagano
   a OGNI partita (contesto WebGL nuovo): non sono un costo della prima e qui non si toccano. Corpi e teste CGTrader solo nel modo
   CGTrader di default; il corpo «regular» in ogni modo GLB. Rosso __CPM_NO_PRE237 (la prima partita torna a pagare tutto). */
if(typeof window!=='undefined'&&window.__CPM_GLB!==false){try{
  const _pre237on=(function(){try{return localStorage.getItem('cpm-glb')!=='0'&&!/[?&]glb=0\b/.test((window.location&&window.location.search)||"");}catch(e){return true;}})();
  if(_pre237on)setTimeout(function(){try{
    if(window.__CPM_NO_PRE237)return;
    if(_g233())return;/* [giro 233 PO-453] niente modelli scaricati all'apertura del menu: li chiede prepara233 quando una scena 3D sta per servire */
    const _cg237=typeof _hyperQ23==='function'&&_hyperQ23()==='cgtrader-highlight-optimized';
    const idle=f=>{try{if(typeof requestIdleCallback==='function')requestIdleCallback(f,{timeout:1500});else setTimeout(f,60);}catch(e){setTimeout(f,60);}};
    const T=window.__CPM_TESTE237=window.__CPM_TESTE237||{};
    if(_cg237)['brown','black','blond','auburn'].forEach(function(k){try{if(T[k])return;const im=new Image();im.decoding='async';im.src='./assets/hair-colors/source-textures/HEAD_hair_'+k+'.png';
      const fatto=function(){T[k]=im;};if(im.decode)im.decode().then(fatto).catch(function(){});else im.onload=fatto;}catch(e){}});
    /* il corpo «regular» e le sue 19 clip li carica la partita in ogni modo GLB (src/12, _bodyUrl907 e la lista accanto); il
       pre-caricamento 6.95.0 qui sopra scarica footballer.glb/anim-*.glb, che quella lista non contiene. Stesse URL esatte, cosi'
       _glbCache le riconosce. */
    const L=['korward-regular-player','korward-regular-player-slim','korward-regular-player-stocky'].concat(['idle','jog','kick','penalty','header','tackle','volley','gk-dive','gk-catch','gk-block','receive','throwin','jog-back','strafe-left','strafe-right','pass','dribble','change-direction','missed-chance','walk'/* [giro 39 PO-171] la camminata dell'ingresso: la partita la chiedeva a freddo */].map(function(n){return 'korward-regular-anims/regular-anim-'+n;}))
      .concat(_cg237?['cgtrader-review-lod0-kit-adapter','cgtrader-review-lod1-kit-adapter','cgtrader-review-lod2-kit-adapter','cgtrader-clip-mixamo','cgtrader-clip-po','cgtrader-clip-po2']:[]);
    const st=window.__CPM_PRE237={fatti:0,tot:L.length,t0:Date.now(),fine:null};
    /* [giro 20 — PO-241 «il caricamento dei giocatori deve essere piu' furbo»] MISURATO (tests/visual/attesa-241.mjs, rete lenta come
       nella sonda di PO-232: 2-6 s a file): uno alla volta, in 20 s di menu il pre-caricamento arrivava a pochi file e la partita
       ripartiva da capo coi 6 file CGTrader (richieste viste a +5 s dall'apertura), lasciando 15-17 s di attesa dei corpi. Ora
       SEI file in volo insieme (il tetto per host di Chrome in HTTP/1.1; sempre nei momenti d'ozio, stesse URL): la latenza di un file si sovrappone a quella degli
       altri. Rosso __CPM_NO_ATTESA241 = uno alla volta come prima. */
    const _par241=(window.__CPM_NO_ATTESA241?1:6);let _prox241=0,_vivi241=_par241;
    const prossimo=function(){const i=_prox241++;if(i>=L.length){if(--_vivi241===0)st.fine=Date.now()-st.t0;return;}idle(function(){loadGLB('./assets/'+L[i]+'.glb').then(function(){st.fatti++;},function(){}).then(function(){prossimo();});});};
    for(let k=0;k<_par241;k++)prossimo();
  }catch(e){}},2500);
}catch(e){}}
function colorCharGLB(model,jerHex){
  model.traverse(node=>{
    if(!node.isMesh)return;
    const n=(node.name||'').toLowerCase();
    if(n.includes('joint')){node.visible=false;return;}
    node.castShadow=true;node.receiveShadow=true;
    node.material=new THREE.MeshLambertMaterial({color:new THREE.Color(jerHex),skinning:true});
  });
}

/* =====================================================
   PITCH CANVAS — Modern 2D portrait football renderer
   Goals at top/bottom (vertical Sensible Soccer style)
===================================================== */


/* =====================================================
   THREE MATCH VIEW — renderer 3D (drop-in di PitchCanvas)
   Sprint 3D-1: stadio (buildStadium) + campo + 22 giocatori
   + palla, camera portrait fissa. Consuma gli STESSI prop
   di PitchCanvas; la logica HL non cambia.
   Sprint 3D-2: run-cycle + bob, velocità smussata, giocatori
   fermi orientati verso la palla, portieri distinti, sync fluido.
   Sprint 3D-3: camera cinematica — broadcast-follow in gioco,
   stacco ravvicinato sul protagonista negli highlight.
   Sprint 3D-4: atmosfera dinamica — orario (day/dusk/night, notte
   invariata), meteo (pioggia/neve/temporale+flash, nebbia), portiere
   clash-aware sui club colors.
   Sprint 3D-5: walkout cinematico 3D — squadre schierate in fila,
   carrellata che scorre sui giocatori, poi calcio d'inizio (sostituisce
   l'overlay 2D in modalità 3D).
   Sprint 3D-6 (Quick Wins): varietà giocatori (altezza/corporatura/carnagione
   deterministica per indice), idle reale a riposo, lean in avanti in corsa/sprint.
   Sprint 3D-6b: leggibilità azione + eroe — scia palla in dissolvenza negli HL,
   focus camera automatico sulla palla a fine azione (hl_result), marcatore
   diamante sopra il protagonista + rim-light sulla maglia.
   Sprint 3D-7: sync col motore (prop hlType derivato in sola lettura da
   situazione+azione) → animazioni one-shot del protagonista all'esito
   (tiro/colpo di testa/contrasto/dribbling) + camera dedicata su rigore/punizione.
   Sprint 3D-8a: slow-motion cinematografico sull'esito — bullet-time sul tiro
   (0.28x) con ritorno graduale a 1x; rallentano solo le animazioni e la palla
   (aDt/ak), la camera resta in tempo reale per un movimento fluido.
   (Sprint 3D-8b, replay con riavvolgimento: spento dal 6.38 su richiesta PO,
   codice cancellato al giro 739 PO-984.)
===================================================== */
// ATE-3: etichette azione, delay commentary (ms = metà arco), colori tipo-specifici
const ATE3_LABEL={shot:"⚽ TIRO",cross:"↗ CROSS",save:"🧤 PARATA",tackle:"💥 CONTRASTO",pass:"→ PASSAGGIO"};
const ATE3_TYPEMS={shot:520,cross:680,save:550,tackle:350,pass:480}; // durata arco in ms per tipo
const ATE3_ARCMS={attack_goal:260,attack:260,wide_right:340,opp_goal:275,defend_goal:275,retreat:175,midfield:240}; // delay commentary = metà arco
const ATE3_ARCCOL={shot:"#f97316",cross:"#22d3ee",tackle:"#fbbf24",save:"#60a5fa",pass:"#a3e635"};
// ATE-4: zona ring — mappa zone SITUATIONS → posizione 3D (world coords) + posizione palla (game coords)
const HL_ZONE_3D={area:{x:38,z:0},bordo:{x:26,z:0},trequarti:{x:12,z:0},centro:{x:0,z:0},difesa:{x:-20,z:0},propria:{x:-38,z:0},fascia:{x:28,z:16}};
/* [7.194.0 S1] HL_ZONE_BALL rimossa: era il pre-posizionamento della palla verso la zona dell'highlight (ATE-4),
   codice MORTO da diverse release (il valore veniva sovrascritto dall'attach sull'eroe un frame dopo). Il compito
   che tentava di svolgere — dare alla palla un punto di nascita coerente — è ora di hlBallSpot, che lo fa davvero. */
/* [7.194.0 S1] DA DOVE NASCE LA PALLA di un highlight. Funzione PURA (stesso risultato per gioco e probe):
   dalla dichiarazione `ballAt` della situation + la posizione dell'eroe ricava il punto di partenza REALE del
   pallone. Corner: bandierina del lato verso cui l'eroe è schierato, in area d'attacco. Rimessa: linea laterale
   più vicina, un filo dietro l'eroe. Rinvio: piedi del proprio portiere. Compagno: appoggio arretrato sul lato
   opposto al taglio. Ritorna anche `at` così il chiamante sa se serve un BATTITORE. */
/* [7.350.0 collaudo PO ×4 «il pallone inizialmente non deve essere nei piedi dell'eroe» · «la scena deve
   inquadrare il compagno che ha il possesso» · «non attaccato ai piedi»] QUANDO L'AZIONE È UNA RICEZIONE.
   Misurato: 153 situations su 191 nascono col pallone a distanza ZERO dall'eroe, comprese quelle che per
   definizione lo ricevono — un tap-in, una deviazione, un colpo «di prima», un cross da attaccare. Funzione
   pura: struttura (stato-palla aereo = qualcuno l'ha crossata) + override autoriale `tactic.rv`, cosi' un
   domani si dichiara sulla singola situation senza toccare questa logica. */
/* [7.351.0 collaudo PO su gi109 «la palla deve essere nei piedi del compagno all'inizio»] LA RICEZIONE A
   TERRA. Il 7.350.0 sapeva riconoscere una sola ricezione: quella AEREA (chi attacca un cross). Ma «Stop e
   tiro fulmineo», «Ricezione tra le linee», «Assist di prima», «Tap-in», «Smistamento a un tocco» sono
   ricezioni RASOTERRA — il pallone arriva da un compagno e l'eroe lo gioca — e nascevano tutte con la palla
   gia' incollata al piede: 106 situations su 191 restavano fuori dalla consegna. Il vocabolario e' letto UNA
   VOLTA in S() e congelato in `sit.recv` (stesso schema di deriveBallState/deriveSitCine): a runtime non si
   legge testo, e riscrivere una situation non sposta la cinematica. L'override autoriale `tactic.rv` vince
   sempre, cosi' un caso particolare si dichiara sul dato senza toccare questa funzione. */
function deriveReception(sit){
  if(!sit)return false;
  const ov=sit.tactic&&sit.tactic.rv; if(ov===true||ov===false)return ov;
  if(sit.ballAt||sit.offBall)return false;          /* la nascita e' gia' dichiarata: non ci si mette in mezzo */
  if(sit.type==="def")return false;                  /* in difesa la palla e' dell'avversario, gia' gestito */
  /* [7.391.0 collaudo PO #41 «il pallone deve stare nei piedi del compagno che effettua il passaggio
     all'eroe»] «MOVIMENTO BLOCCATO» NON VUOL DIRE «PIAZZATO». L'esclusione qui sopra nasceva per rigori e
     punizioni — dove il pallone e' davvero ai piedi dell'Eroe, e' lui a batterlo, e una consegna sarebbe
     una bugia — ma usava come prova il flag del MOVIMENTO, che una scena puo' alzare per tutt'altra
     ragione: gi41 «Il cross arriva alto — tentazione assoluta in area» blocca i passi perche' stai
     aspettando il cross, non perche' il pallone sia tuo. Risultato: quella scena non era ne' una
     ricezione ne' una off-ball, quindi non riceveva NESSUNA consegna da nessuno dei due rami — misurato
     con i contatori in pagina, il ramo non veniva percorso una sola volta e il pallone restava dov'era,
     a 2,3 unita' da un AVVERSARIO. Ora si esclude cio' che e' davvero un piazzato, e la prova e' l'intento
     dichiarato. Misurato sull'intero pool: delle dieci situazioni col movimento bloccato, NOVE sono
     rigori e punizioni e restano escluse; l'unica che cambia classificazione e' gi41, cioe' proprio quella
     segnalata. */
  if(sit.lockMovement&&/penalty|freekick/.test(String((typeof deriveIntent==="function"?deriveIntent(sit):"")||"")))return false;
  if(hlBallState(sit)==="aerial")return true;        /* aerea = arriva da qualcuno, non e' sua */
  const _t=String(sit.text||"").toLowerCase();
  /* [7.362.0 collaudo PO #53/#63/#101 «il pallone deve essere all'inizio scena nei piedi del compagno e
     non dell'eroe»] MISURATO SU PARTITA VERA (il percorso forzato salta `hl_intro`, cioe' proprio la
     transizione dove la scena si apre): all'ingresso in un highlight con ricezione il pallone si posiziona
     a 14 unita' dall'eroe e poi VIAGGIA fino ai suoi piedi in dieci fotogrammi decelerando (2,5 · 2,5 ·
     1,9 · 1,3 · 1,0 · 0,5) — la consegna funziona; senza ricezione atterra ESATTAMENTE addosso all'eroe,
     distanza 0,0u, e ci resta. Non e' una consegna in ritardo: e' la classificazione.
     Due segnali mancavano, e sono entrambi strutturali piu' che testuali.
     (1) LA GIRATA. «Cambio di direzione a 180°», «virata», «giro e tira» presuppongono di RICEVERE
     spalle alla porta: il vocabolario aveva «spalle alla porta» ma non il gesto che la descrive.
     (2) L'ETICHETTA DELL'AZIONE. Il classificatore leggeva SOLO `sit.text`, ma «di prima», «prima
     intenzione», «a un tocco», «al volo» stanno quasi sempre nell'ETICHETTA — e si puo' giocare di prima
     solo un pallone che sta arrivando. Misurate 33 scene con un'azione di prima, di cui 14 aperte con la
     palla incollata all'eroe. Il segnale vale per la scena INTERA e non per la singola scelta, ed e'
     corretto cosi': l'apertura precede la scelta, e le altre azioni («controlla e tira») sono comunque
     compatibili con un pallone che arriva. */
  if(/virata|180°|cambio di direzione|giro e /.test(_t))return true;
  const _lb=((sit.actions||[]).map(a=>String((a&&a.label)||"")).join(" ")).toLowerCase();
  if(/di prima|prima intenzion|a un tocco|al volo|tap-?in|vol[eé]e/.test(_lb))return true;
  if(/ricezion|ricevi |stop e |tap-?in|deviazion|di prima|a un tocco|prima intenzion|sponda|rimorchio|fai il velo|rimessa|lascia sfuggire|spalle alla porta|di spalle/.test(_t))return true;
  /* [7.366.0 collaudo PO, QUARTA volta la stessa frase: «la palla deve essere nei piedi del compagno che
     effettua il passaggio» — #153 «Bordata da centrocampo», #10 «Pallonetto su portiere in uscita», la
     mischia in area, dopo #53/#63/#101] IL DEFAULT ERA ROVESCIATO. Questo vocabolario l'ho esteso due volte
     (7.351 e 7.362) e due volte sono arrivate scene nuove che non copriva: il difetto non erano le parole
     mancanti, era che la palla NASCE ai piedi dell'eroe e la ricezione e' l'eccezione — 65 scene su 191.
     Ma un highlight e' un MOMENTO DENTRO UN'AZIONE, e un'azione comincia con qualcuno che passa: la palla
     incollata all'eroe e' l'eccezione, non la regola.
     Ora il default e' la ricezione. Le esclusioni forti restano intatte sopra e non si toccano (`ballAt`
     esplicito, off-ball, difensive, piazzati con `lockMovement`); qui si aggiunge la sola famiglia della
     CONDUZIONE, che e' l'unico caso in cui «palla all'eroe» e' la verita' della scena e non una
     scorciatoia: se sta dribblando, il pallone ce l'ha lui. */
  if(sit.intent==="dribble")return false;
  return !/dribbling|conduzion|porta il pallone|palla al piede|finta|step-?over|elastico|sterzat|hocus|contropiede|campo aperto|costruisci|palla a centrocampo/.test(_t);
}
/* lettore puro del campo congelato (fallback: deriva al volo per le sit sintetiche/chained, come hlBallState) */
function isReceptionSit(sit){
  if(sit&&sit.recv!=null)return sit.recv;
  return (typeof deriveReception==="function")?deriveReception(sit):false;
}
/* [7.999.26] origine della scena dichiarata dal brain (cross di un compagno, angolo): il live la scrive quando apre la scena
   dall'occasione del motore, la cancella quando la scena finisce. Finche' vale, il pallone parte da li'. */
var _ORIG26=null;
function hlBallSpot(sit,hx,hy){
  if(_ORIG26&&_ORIG26.active&&sit&&_ORIG26.sit===sit&&!(typeof window!=='undefined'&&window.__CPM_NO_ORIG26))return {at:_ORIG26.at,x:_ORIG26.x,y:_ORIG26.y,orig:1};
  const at=(sit&&sit.ballAt)||((sit&&sit.offBall)?"mate":"hero");
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  if(at==="corner"){const _sd=hy<50?1:-1;return {at,x:97,y:_sd>0?2.5:97.5};}
  if(at==="throw"){const _sd=hy<50?1:-1;return {at,x:cl(hx-6,6,94),y:_sd>0?1.5:98.5};}
  if(at==="gk")return {at,x:7,y:50};
  /* il cross parte dalla fascia sullo STESSO lato dell'eroe ma PIÙ ARRETRATO e PIÙ LARGO: metterlo sulla fascia
     opposta (primo tentativo) allontanava crossatore e attaccante di mezzo campo — su schermo verticale uno dei
     due finiva sempre fuori quadro, e il pallone attraversava tutta l'area invece di arrivare dalla corsia. */
  if(at==="wing"){const _fy=hy<50?cl(hy-14,4,32):cl(hy+14,68,96);return {at,x:cl(hx-11,52,90),y:_fy};}
  if(at==="mate"){const _sd=hy<50?1:-1;return {at,x:cl(hx-16,6,Math.max(7,hx-8)),y:cl(hy+_sd*8,8,92)};}
  return {at:"hero",x:hx,y:hy};
}
/* ========================================================================
   [7.371.0 direttiva PO «sistema completo e realistico di ESULTANZE DOPO I GOL»] CELEBRATION SYSTEM.
   Questi due sono i pezzi PURI (nessun DOM, nessun Three.js, nessuno stato): si testano in node e
   sono la ragione per cui il sistema e' estendibile — aggiungere un'esultanza domani vuol dire
   aggiungere una RIGA a CELEBRATIONS, non rimettere le mani nella regia.

   ⚠️ VINCOLO D'ASSET, misurato prima di progettare: in `assets/` non esiste NESSUNA clip di
   esultanza. L'unica animazione riusabile come gesto di gioia e' `anim-throwin.glb`, gia' montata
   col nome `lift` e gia' usata per l'alzata del trofeo nella cerimonia. Tutto il resto del
   vocabolario si costruisce con LOCOMOZIONE e trasformazioni del CORPO INTERO — perche' sotto il
   CH38 (GLB di default) il mesh procedurale e' nascosto e le rotazioni degli arti NON SI VEDONO
   (`animOne`: `if(mesh._glbDriven)return`). E' esattamente il motivo per cui l'esultanza che
   c'era gia' (`celebT`: salto + braccia procedurali) al PO risultava assente: di quelle due cose
   si vedeva solo il saltello, muto e senza braccia.
   Ogni voce dichiara la clip che le serve (`clip`): quando arriveranno nuove animazioni bastera'
   aggiungere righe qui, senza toccare ne' la selezione ne' l'esecuzione.
======================================================================== */

/* Classifica il PESO del gol. Non guarda il minuto da solo: 1-1 all'88' che diventa 2-1 e' un gol
   che decide la partita, 3-0 al 20' che diventa 4-0 non e' niente. Puro e deterministico. */
function goalContext(o){
  const g=o||{};
  const by=(g.by==="own")?"own":((g.by==="hero")?"hero":"mate");
  const min=Math.max(0,Math.min(130,+g.minute||0));
  const us0=Math.max(0,+g.usBefore||0),th0=Math.max(0,+g.themBefore||0);
  /* l'autorete la segna l'ALTRA squadra: il punteggio si muove dall'altra parte */
  const us1=(by==="own")?us0:us0+1,th1=(by==="own")?th0+1:th0;
  const tags=[];
  if(g.setPiece==="penalty")tags.push("penalty");
  else if(g.setPiece==="freekick")tags.push("freekick");
  if(min>=85)tags.push("late");
  if(min>=90)tags.push("last_minute");
  if(g.bigMatch)tags.push("big_match");

  let tier="NORMAL";
  if(by==="own")tier="OWN_GOAL";
  else{
    const wasBehind=us0<th0,wasLevel=us0===th0;
    const nowLevel=us1===th1,nowAhead=us1>th1;
    const margin=us1-th1;
    if(nowLevel&&wasBehind)tier="EQUALIZER";
    else if(nowAhead&&(wasLevel||wasBehind))tier="LEAD";
    /* il peso vero: un gol che mette avanti DI UNO quando il tempo sta finendo decide la partita.
       Un gol che porta da +2 a +3 non decide niente, in nessun minuto. */
    if(nowAhead&&margin===1&&min>=85)tier="MATCH_WINNER";
    else if(nowAhead&&margin===1&&min>=70)tier="DECISIVE";
    else if(nowLevel&&min>=85)tier="DECISIVE";/* pareggio in extremis: pesa quanto un vantaggio */
    else if(margin>=3)tier="NORMAL";/* goleada: nessuna enfasi, sarebbe caricaturale */
  }
  /* intensita' 0..3 — la usano regia e compagni per sapere QUANTO insistere */
  const heat=(tier==="OWN_GOAL")?0
    :(tier==="MATCH_WINNER")?3
    :(tier==="DECISIVE")?2
    :(tier==="EQUALIZER"||tier==="LEAD")?((min>=85)?2:1)
    :((min>=85)?1:0);
  /* [giro 637 PO-820 «le esultanze, soprattutto in partite importanti e gol decisivi, devono essere piu' lunghe e belle»; questionario PO
     05/12: partite importanti = la stessa scala dell'ingresso in campo (tipoIngresso206: finale, Nazionale, derby, coppa europea, peso >= 7)]
     In una partita importante ogni gol che conta pesa un gradino in piu': il vantaggio o il pareggio diventano 2, il gol decisivo nel finale 3.
     Goleada e autorete restano a 0 (nessuna enfasi caricaturale). Rosso __CPM_NO_G637: il peso della partita non conta. */
  const peso=String(g.peso||"normale");
  const imp637=peso!=="normale"&&!(typeof window!=='undefined'&&window.__CPM_NO_G637);
  let heat637=heat;
  if(imp637&&tier!=="OWN_GOAL"&&tier!=="NORMAL")/* NORMAL = gol che non cambia l'esito (2-0, goleada): resta breve */{heat637=Math.min(3,heat+1);if(tags.indexOf("big_match")<0)tags.push("big_match");}
  return {by,tier,tags,heat:heat637,peso:imp637?peso:"normale",usAfter:us1,themAfter:th1,minute:min};
}

/* IL VOCABOLARIO. `clip` = animazione GLB richiesta (null = sola locomozione/corpo).
   `need` = spazio richiesto attorno al marcatore. `heat` = fascia d'intensita' ammessa. */
/* [7.386.0 collaudo PO «la partita non va in pausa e la lettera P non funziona»] NESSUNA SCORCIATOIA
   RUBA I TASTI A CHI STA SCRIVENDO. Il difetto si e' visto negli APPUNTI DI COLLAUDO del PO, e si legge
   a occhio nudo: in ogni nota mancava ogni singola «p» — «comagno con la alla tra i iedi» per «compagno
   con la palla tra i piedi». La scorciatoia della pausa intercetta «p» sul documento, fa
   `preventDefault` e ferma la propagazione: la lettera non arrivava mai alla casella di testo, e in
   piu' ogni «p» digitata invertiva la pausa — due «p» nella stessa parola la rimettevano com'era, che
   e' esattamente «la partita non va in pausa».
   Non e' un difetto della sola pausa: TUTTE le scorciatoie del match (numeri per le azioni, WASD per il
   movimento) hanno la stessa porta aperta. Qui la si chiude in un punto solo — se il fuoco e' dentro un
   campo di testo, la tastiera appartiene a chi scrive. */
function _scrive386(e){if(typeof window!=="undefined"&&window.__CPM_NOGUARD386)return false;try{const t=e&&e.target;if(!t)return false;
  if(t.isContentEditable)return true;
  const g=(t.tagName||"").toUpperCase();
  return g==="INPUT"||g==="TEXTAREA"||g==="SELECT";}catch(_e){return false;}}
if(typeof window!=='undefined')window._scrive386=_scrive386;

const CELEBRATIONS=[
  /* sempre disponibile: e' la clip che esiste davvero */
  {id:"arms_up",      clip:"lift", heat:[0,3], run:0,               desc:"braccia al cielo sul posto"},
  {id:"jump_arms_up", clip:"lift", heat:[1,3], run:0,   jump:1.15,  desc:"salto con le braccia al cielo"},
  /* corse: locomozione pura, quindi visibili sotto CH38 e gia' fisicamente corrette (animOne) */
  {id:"run_to_crowd", clip:"lift", heat:[1,3], run:9,   toward:"crowd", desc:"corsa sotto la curva a braccia alzate"},
  {id:"run_to_mates", clip:null,   heat:[1,3], run:8,   toward:"mates", desc:"corsa incontro ai compagni"},
  {id:"run_wide",     clip:"lift", heat:[2,3], run:12,  toward:"corner",desc:"corsa lunga verso la bandierina"},
  /* corpo intero: la quota e' POSIZIONE, quindi si vede anche col GLB */
  {id:"knee_slide",   clip:null,   heat:[2,3], run:7,   toward:"crowd", slide:1, desc:"scivolata sulle ginocchia"},
  /* [7.372.0 verifica GLB-ON del 7.371] CONTENUTA NON VUOL DIRE INVISIBILE. Questa voce nasceva con
     `clip:null`, e la verifica GLB-ON ha mostrato cosa significhi davvero: 3 gol su 4 la sceglievano e
     sotto CH38 l'eroe non faceva NIENTE — zero gesti campionati su 50 fotogrammi. Cioe' esattamente il
     difetto che questa release doveva chiudere, ripresentato da un'altra porta. Con UNA sola clip di
     gioia disponibile la sobrieta' non puo' passare dall'assenza di gesto: passa dalla DURATA e dal
     fatto che non ci si muove. Braccia al cielo brevi, sul posto: e' un'esultanza sobria, non il nulla. */
  {id:"contained",    clip:"lift", heat:[0,1], run:0,   quiet:1,    desc:"esultanza contenuta, sul posto"},
  {id:"no_celebration",clip:null,  heat:[0,0], run:0,   mute:1,     desc:"non esulta (autorete)"},
  /* [giro 577 PO-757] esultanze FATTE DA NOI (tabelle CHIAVI577 in src/12, base = posa ferma): sul posto, `clip:"lift"` resta il
     canale (le braccia del pacchetto sono la rete se la clip nostra non c'e'), `gesto` dice quale clip nostra suonare. Stemma, orecchie e applauso col saltello
     corto (0,35, come la sobria): senza `jump` il corpo salterebbe 1,2 come le braccia al cielo. Col rosso
     __CPM_NO_G577 queste voci non esistono. */
  {id:"airplane",     clip:"lift", gesto:"aereo577",    heat:[1,3], run:0, desc:"l'aeroplano: braccia larghe e il corpo che vira"},
  {id:"cup_ears",     clip:"lift", gesto:"orecchie577", jump:0.35, heat:[1,3], run:0, desc:"mani alle orecchie: fatemi sentire"},
  {id:"badge_tap",    clip:"lift", gesto:"petto577", jump:0.35,    heat:[0,3], run:0, desc:"batte lo stemma, l'altro braccio al cielo"},
  {id:"applause",     clip:"lift", gesto:"applauso577", jump:0.35, heat:[0,2], run:0, desc:"applaude i tifosi"},
  {id:"fists_roar",   clip:"lift", gesto:"pugni577",    heat:[2,3], run:0, desc:"l'urlo coi pugni chiusi"},
];

/* Sceglie l'esultanza. Deterministica (seed), compatibile con lo SPAZIO reale e con le clip
   davvero montate, e con anti-ripetizione: se l'eroe segna due volte non rifa la stessa cosa. */
function pickCelebration(ctx,opt){
  const c=ctx||{},o=opt||{};
  const have=o.clips||{};
  const space=o.space||{};
  const recent=o.recent||[];
  if(c.tier==="OWN_GOAL")return CELEBRATIONS.find(x=>x.id==="no_celebration");
  const heat=Math.max(0,Math.min(3,+c.heat||0));
  const pool=CELEBRATIONS.filter(x=>{
    if(x.mute)return false;
    if(x.gesto&&typeof window!=='undefined'&&window.__CPM_NO_G577)return false;/* [giro 577] rosso: solo le esultanze di prima */
    if(heat<x.heat[0]||heat>x.heat[1])return false;
    if(x.clip&&have[x.clip]===false)return false;/* clip non montata → la voce non esiste */
    /* SPAZIO: una corsa che finirebbe dentro un palo o fuori dal campo non si sceglie */
    if(x.run>0){
      const room=(x.toward==="mates")?(space.toMates!=null?space.toMates:99)
                :(x.toward==="corner")?(space.toCorner!=null?space.toCorner:99)
                :(space.toCrowd!=null?space.toCrowd:99);
      if(room<x.run)return false;
    }
    if(x.toward==="mates"&&!(space.matesNear>0))return false;
    return true;
  });
  if(!pool.length)return CELEBRATIONS.find(x=>x.id==="arms_up");
  /* anti-ripetizione: si scartano le ultime usate finche' resta qualcosa da scegliere */
  const fresh=pool.filter(x=>recent.indexOf(x.id)<0);
  const use=fresh.length?fresh:pool;
  const seed=Math.abs(Math.floor(+o.seed||0))||1;
  return use[seed%use.length];
}
if(typeof window!=='undefined'){window.goalContext=goalContext;window.pickCelebration=pickCelebration;window.CELEBRATIONS=CELEBRATIONS;}/* esposti per i guardiani in node */

// CINE-VAR: palette zone-ring per hlType — colori distinti per ogni tipo di azione
const HL_ZONE_COL={shot:0xf97316,penalty:0xef4444,cross:0x22d3ee,freekick:0x22d3ee,tackle:0xfbbf24,save:0x60a5fa,pass:0xa3e635,dribble:0x8b5cf6,header:0xfbbf24,build:0x64748b};
// CINE-COH: stato reale del pallone all'avvio della situation — SORGENTE UNICA per la coerenza HL↔azione.
//  'set_ground' = palla ferma (rigore/punizione)
//  'aerial'     = palla che arriva/è in volo (cross, corner, lancio alto, rimbalzo, rovesciata, stacco, colpo di testa)
//  'feet'       = palla controllata al piede (default)
// L'hlType viene poi derivato in coerenza con questo stato (niente colpi di testa / volée con palla al piede).
// CINE-DECOUPLE (5.15.0): la classificazione palla/cine NON legge più sit.text a RUNTIME.
//   deriveBallState/deriveSitCine derivano i segnali UNA VOLTA (chiamate in S()) e li CONGELANO
//   come campi (sit.ballState/sit.cine). hlBallState/deriveHL leggono i campi. Logica invariata
//   (stesse regex, stessi input) → zero diff / golden invariato. Il parsing del testo è ora
//   isolato in 2 sole funzioni-sorgente: primo taglio per migrare i TESTI a pura intenzione.
function deriveBallState(sit){
  // (b2 5.18.0) NIENTE testo: override esplicito autoriale (tactic.bs) → poi STRUTTURALE dall'intent.
  //   Le 52 situations + 3 chain divergenti dalla struttura portano un tactic.bs esplicito (zero-diff,
  //   verificato). Così riscrivere sit.text non cambia più lo stato palla.
  const ov=sit&&sit.tactic&&sit.tactic.bs; if(ov==="aerial"||ov==="feet"||ov==="set_ground")return ov;
  const it=sit&&sit.intent;
  if((it==="penalty"||it==="freekick")&&sit&&sit.lockMovement)return"set_ground";
  if(it==="insertion"||it==="cross")return"aerial";
  return"feet";
}
// Segnali cinematici derivati dal testo (penalty/freekick/1v1/secondo palo/di-prima) — stesse regex
// che deriveHL leggeva inline da txt/tl. Congelati in sit.cine, così deriveHL non legge più il testo.
function deriveSitCine(sit){
  // (b2 5.18.0) NIENTE testo: base STRUTTURALE dall'intent (penalty/freekick) + override esplicito
  //   tactic.cn per i segnali testuali (1v1/secondo-palo/di-prima), baked sulle situations che li usano.
  const it=sit&&sit.intent;
  const base={penalty:it==="penalty",freekick:it==="freekick",oneOnOne:false,fpCross:false,fpHeader:false,tapIn:false};
  const ov=sit&&sit.tactic&&sit.tactic.cn;
  return ov?Object.assign(base,ov):base;
}
// hlBallState ora è un LETTORE puro del campo precalcolato (fallback: deriva al volo per sit sintetiche/chained).
/* [7.478.0 codice 007] TESTIMONE DELLE RETI DI SGUARDO — e la grandezza e' cambiata DOPO una misura che ha
   detto di no. Il 7.475 ha provato che l'AMPIEZZA dell'oscillazione non e' esprimibile in headless (un
   campione per fotogramma, 8-25 fps, contro 34,7 inversioni/s del dispositivo). La prima ipotesi di questa
   release era che la rete fosse un interruttore acceso-spento a ogni fotogramma, curabile con isteresi:
   MISURATO SULLE CINQUE SITUATIONS CON LA PALLA FUORI QUADRO (gi 6·37·77·79·133, censite dal 7.305), e la
   misura ha detto il CONTRARIO — con l'isteresi gli ingaggi SALGONO (1,32/s contro 0,66/s), perche' senza
   la rete non lampeggia affatto: resta accesa a lungo, e correggendo piu' a fondo l'isteresi la faceva
   rilasciare e riagganciare. Ipotesi caduta, isteresi revocata. Resta lo strumento, con la grandezza che
   descrive davvero un'oscillazione: quante volte la correzione INVERTE IL SEGNO, sui fotogrammi in cui la
   rete corregge. E' un rapporto, non una frequenza: non dipende dai fps, quindi headless e dispositivo
   dicono lo stesso numero. Solo strumenti accesi. */
function _hyBump478(sr,k,cor){try{if(typeof window==='undefined')return;if(!(window.__CPM_REC||window.__CPM_HY478))return;
  const o=(window.__CPM_HY478=window.__CPM_HY478||{t0:performance.now()});
  const f=o[k]||(o[k]={n:0,inv:0,s:0});f.n++;
  const sg=Math.sign(cor||0);if(sg&&f.s&&sg!==f.s)f.inv++;if(sg)f.s=sg;}catch(_e){}}
function hlBallState(sit){
  if(sit&&sit.ballState!=null)return sit.ballState;
  return (typeof deriveBallState==="function")?deriveBallState(sit):"feet";
}
/* [7.214.0] QUOTA DI CONTATTO di una giocata AEREA (metri, mondo Three) — puro, esposto per i test.
   Ritorna null quando il pallone deve stare a terra: fuori dagli highlight, sull'esito (dove comanda l'arco),
   sui piazzati (palla ferma per definizione) e in ogni situazione che il motore non classifica `aerial`.
   Le quote sono quelle del GESTO, non un valore unico: si incorna alla fronte, si va di volée/rovesciata sul
   collo del piede alto, un cross al volo si prende a mezza altezza. */
function aerialContactY(P,isHL,isResult,preStrike){const _y=_aerialContactY0(P,isHL,isResult,preStrike);if(_y==null)return _y;try{if(typeof window!=='undefined'&&window.__CPM_CGTRADER_HIGHLIGHT_OPTIMIZED&&!window.__CPM_NO_SCALA21)return _y*0.9;}catch(_e){}return _y;}/* [7.999.21] con i corpi CGTrader ridotti del 10% il contatto aereo scende nella stessa misura */
function _aerialContactY0(P,isHL,isResult,preStrike){
  /* [7.220.0 revisione PO «la rovesciata non parte con il pallone a mezz'aria ma va PRIMA a terra»] la quota
     di contatto regge anche nell'ATTESA DEL COLPO: prima l'esclusione di `isResult` faceva cadere il pallone
     sull'erba nell'istante fra la scelta e la partenza dell'arco — cioè esattamente il fotogramma del
     contatto. Il chiamante applica questo ramo solo quando NON c'è arco né post-arco, e `_preStrike` lo
     chiude appena il pallone è stato colpito, così dopo l'azione la palla torna a terra come deve. */
  if(!isHL||!P||P.hlBall!=="aerial"||P.hlSetPiece)return null;
  if(isResult&&!preStrike)return null;
  if(P.hlType==="header")return P.hlVariant==="header_diving"?1.45:2.15;// tuffo di testa = più basso, in caduta
  if(P.hlVariant==="shot_volley")return 1.35;                            // volée · mezza volée · rovesciata
  if(P.hlType==="cross")return 1.85;                                     // traversone di prima su palla che scende
  return 1.75;
}
// CINE-1: motore cinematografico — deriva {type, pattern, variant} da situation+azione.
// `type` resta byte-identico al cascade legacy (zero regressioni); pattern/variant sono il nuovo backbone.
/* [7.999.145 PO-068 «doppio gesto», decisione PO 06/10 — rosso __CPM_NO_DOPPIO148] LA FINTA PRIMA DEL TIRO O DEL CROSS.
   Le azioni «X e tiro» / «X e assist» (Roulette e tiro, Doppio passo e tiro, Step-over e cross, Sterzata… e assist,
   Rientra e tira) dalla 7.798 rendono solo il gesto finale: il dribbling che lo precede non si vedeva, e le sue varianti
   risultavano «mai raggiunte» nel censimento. Qui l'etichetta dichiara il dribbling di PREPARAZIONE; la sequenza dell'azione
   (buildHLTimeline) gli riserva un tratto «feint» e il 3D vi monta la clip: roulette = clip del PO, gli altri = cambio di
   direzione (il «doppio passo» non ha una clip dedicata: si vede il cambio di direzione, dichiarato). */
function hlPreDribble(label){try{if(typeof window!=='undefined'&&window.__CPM_NO_DOPPIO148)return null;}catch(_e){}
  const l=String(label||'').toLowerCase();
  if(/elastic|flip.?flap/.test(l)&&!(typeof window!=='undefined'&&window.__CPM_NO_G584))return 'elastico';/* [giro 584 PO-759] l'elastico prima della giocata: clip fatta da noi (elastico584, src/12) */
  if(/tunnel|(tra|fra|in mezzo al)le gambe/.test(l)&&!(typeof window!=='undefined'&&window.__CPM_NO_G585))return 'tunnel';/* [giro 585 PO-759] il tunnel prima del tiro: clip fatta da noi (tunnel585, src/12) e pallone fra i piedi del difensore */
  if(/sombrero/.test(l)&&!(typeof window!=='undefined'&&window.__CPM_NO_G586))return 'sombrero';/* [giro 586 PO-759] il sombrero prima della giocata: clip fatta da noi (sombrero586, src/12) e pallone sopra il difensore */
  if(/\bvelo\b/.test(l)&&!(typeof window!=='undefined'&&window.__CPM_NO_G578))return 'velo';/* [giro 578 PO-759] il velo prima della giocata: clip fatta da noi (velo578, src/12) */
  if(/roulette|ruleta|veronica|marsiglies|giravolta/.test(l))return 'roulette';
  if(/doppio passo|step-?over/.test(l))return 'double_step';
  if(/\brientra e\b|finta a rientrare|rientra sul|rientra col/.test(l))return 'dribble_inside';
  if(/sterzat/.test(l))return 'dribble_outside';
  if(/hocus|pocus/.test(l)&&!(typeof window!=='undefined'&&window.__CPM_NO_G588))return 'hocus';/* [giro 588 PO-759] l'hocus pocus prima della giocata: clip fatta da noi (hocus588, src/12) */
  /* [7.999.146 PO-143 #18 «Non era un dribbling», collaudo ereditato da Codex] il doppio gesto vale per ogni etichetta che
     promette un dribbling o una finta prima della giocata («Dribbling netto e assist», «Finta e cross», «Dribbling portiere
     e tiro»): prima mancava, perche' la regola riconosceva solo roulette, doppio passo, rientro e sterzata. Esclusi i «senza
     dribblare». Rosso __CPM_NO_DRIBBLE150 (solo questo ramo). */
  try{if(typeof window!=='undefined'&&window.__CPM_NO_DRIBBLE150)return null;}catch(_e){}
  if(/dribbl|finta|salta l.uomo|serpentin|elastico|sombrero|tunnel/.test(l)&&!/senza dribbl/.test(l))return 'dribble_feint';
  return null;
}
function deriveHL(sit,act){
  const lbl=(act?.label||"").toLowerCase();
  const cn=(sit&&sit.cine)||(typeof deriveSitCine==="function"?deriveSitCine(sit):{});// CINE-DECOUPLE: segnali da campo, non da sit.text
  const st=act?.stat, sitType=sit?.type, z=sit?.zones?.[0], ballState=hlBallState(sit);
  const isCarry=/\bavanza\b|porta palla|porta il pallone|palla al piede|conduci|conduzione|porto palla/.test(lbl)&&!/angolo|gestis|temporeggi|tieni palla/.test(lbl);// 5.43.0 BALL_CARRY: conduzione palla al piede (esclusi i contesti di temporeggiamento all'angolo)
  // ── TYPE — cross e testa riconosciuti PRIMA della classificazione per stat (label ha priorità) ──
  let type=null;
  if(cn.penalty)type="penalty";
  else if(cn.freekick)type="freekick";
  else if(act&&/cross|traversone/.test(lbl)&&!(sitType==="def"&&act.defGesto&&act.defGesto!=="aerial"&&!(typeof window!=="undefined"&&window.__CPM_NO_G845)))type="cross";// CINE-2: cross label prima di stat=passaggio
  /* [giro 845 PO-846] «Blocca il cross con il corpo» (gi136, scena DIFENSIVA, defGesto lunge) finiva qui e diventava un CROSS
     dell'eroe: il gesto di contrasto non partiva (nessuna clip di intervento), il piede restava a 1,5-5 u dal pallone e la scena
     difensiva finiva senza intervento. In una scena difensiva con un gesto di intervento a terra la parola «cross» descrive il
     pallone dell'avversario, non il gesto dell'eroe: la cascata prosegue e arriva a `tackle` (sitType def). Censimento delle 30
     scene difensive: era l'unica azione colpita. Rosso __CPM_NO_G845. */
  else if(act&&/testa|incornata|stacco/.test(lbl))type=(ballState==="aerial")?"header":"shot";// CINE-COH: colpo di testa SOLO su palla aerea; altrimenti conclusione a terra
  else if(st==="tiro")type="shot";
  else if(st==="passaggio")type="pass";
  else if(st==="dribbling")type="dribble";
  else if(sitType==="def")type="tackle";
  else if(act){
    if(/contrasto|tackle|scivolata|intercett/.test(lbl))type="tackle";
    else if(/dribbl|finta|tunnel|sombrero/.test(lbl))type="dribble";
    else if(/tir(o|a|i|are|ò)|conclu(d|s)|pallonett|cucchiaio|rovesciata|bomba|stoccata/.test(lbl))type="shot";// 5.41.0: riconosce anche le forme VERBALI ("tira/tiri/tirare") e i CHIP ("pallonetto/cucchiaio")/"conclude" → una conclusione etichettata non resta più "build". I passaggi/rigori restano gestiti prima (stat/cn).
    else if(/passaggio|filtrante|imbucata/.test(lbl))type="pass";
  }
  if(!type)type=(z==="area"||z==="bordo")?"shot":(z==="fascia")?"cross":"build";
  if(type==="build"&&isCarry&&act&&act.rew==="goal")type="shot";// 5.43.0: la conduzione palla al piede che porta al gol è un TIRO preceduto dal build-up di CONDUZIONE (BALL_CARRY) — non più un gesto neutro di costruzione
  /* [7.784.0 collaudo PO su SIT #26 «Assist di tacco»: «Il tacco e' una giocata straordinaria non un
     tiro in porta qualunque, non ha senso proprio l'intent»] CHI CONSEGNA IL PALLONE NON STA TIRANDO.
     La cascata dei tipi classifica per `stat`; le stat che non sono tiro/passaggio/dribbling ("tecnica",
     "velocita'", "fisico") non hanno un ramo e cadono nel ripiego di ZONA due righe sopra: in area o al
     bordo -> "shot". Cosi' un tacco per il compagno libero, uno spunto che finisce in appoggio, una
     sventagliata, un lancio a scavalcare la difesa venivano resi come CONCLUSIONI IN PORTA, mentre la
     simulazione diceva assist. E non era solo il gesto: da `type` discende `_di` (src/14 r.6275), la
     lente con cui il Decision Engine sceglie l'esito — e la lente-tiro non ha "assist" fra i suoi esiti
     possibili (goal/saved/blocked/post/wide). Il fallimento di un tacco veniva raccontato come una
     PARATA DEL PORTIERE su un pallone che al portiere non era mai stato indirizzato.
     La regola e' quella della direttiva: la simulazione e' la sorgente di verita'. Se l'esito dichiarato
     e' un ASSIST, il pallone va a un compagno, e il gesto e' una CONSEGNA.
     Restano fuori testa e punizione: li' il gesto e' gia' giusto (si incorna, si batte) e hanno gia'
     le loro varianti di consegna (header_*, freekick_cross_*). Misura: 9 coppie situation x azione
     rese come conclusione con esito assist -> 0. */
  if(act&&act.falloCercato&&!(typeof window!=='undefined'&&window.__CPM_NO_FALLO38))type="dribble";/* [7.999.38] il fallo cercato e' un DRIBBLING che finisce col fallo subito, non una consegna: niente regole 7.784/7.798 */
  else if(type==="shot"&&act&&act.rew==="assist"&&!(typeof window!=="undefined"&&window.__CPM_NO784))type="pass";
  /* ⚠️ [7.798.0 — SE IL PALLONE PARTE, QUALCUNO L'HA COLPITO. Rosso __CPM_NO798]
     Codice 000 «gesto scoordinato», segnalato dal PO QUATTRO volte (SIT #178, #113, #17, #87).
     MISURATO sul catalogo intero: 91 azioni su 573 — UNA SU SEI — finiscono in RETE (51) o in ASSIST
     (40) mentre il gesto reso e' una clip di CONDUZIONE (`dribble`), che il pallone non lo tocca mai.
     Sono tutte di famiglia `dribble` (38) o `build` (53): «Finta e tiro» che segna senza calciare,
     «Dribbling portiere» che segna senza calciare, «Scatto e servi il compagno» che serve senza
     calciare. Il vocabolario delle clip ha sei voci in tutto — kick, volley, header, penalty, dribble,
     tackle — e per un'azione che ne richiederebbe DUE (la finta e poi il tiro) ne viene resa una sola:
     quella sbagliata, perche' e' la prima e non quella che manda via il pallone.
     La regola qui e' la stessa del 7.784, applicata dall'altro lato: il 7.784 impediva che una CONSEGNA
     fosse resa come conclusione; questo impedisce che una CONCLUSIONE — o una consegna — sia resa come
     una conduzione. Il gesto segue l'esito dichiarato, che e' quello che il pallone fa davvero.
     Resta aperto, e dichiarato, il difetto piu' fine: la finta che precede non si vede comunque, perche'
     la clip e' una sola. Renderne due in sequenza e' un lavoro sul vocabolario dei gesti, non su questa
     riga. */
  if(act&&(type==="dribble"||type==="build")&&!(act.falloCercato&&!(typeof window!=='undefined'&&window.__CPM_NO_FALLO38))&&!(typeof window!=="undefined"&&window.__CPM_NO798)){
    if(act.rew==="goal")type="shot";
    else if(act.rew==="assist")type="pass";
  }
  // ── VARIANT (nuovo livello cinematografico) ──
  let variant=null;
  /* [7.386.0 collaudo PO #111 «Non e' rasoterra»] IL PASSAGGIO NON AVEVA VARIANTI. Tiro, cross e colpo
     di testa leggono l'etichetta dell'azione e ne ricavano una variante che decide la traiettoria; il
     passaggio no — «rasoterra», «lancio lungo», «parabola» finivano tutti nella stessa altezza d'arco.
     Misurate tre azioni che promettono «rasoterra» e alzano il pallone fino a 1,80u, fra cui gi111,
     la scena segnalata. Due varianti bastano: una promessa di palla a terra e una di palla alta. */
  if(type==="pass"){
    if(/\btacc(o|hetto)\b/.test(lbl)&&!(typeof window!=='undefined'&&window.__CPM_NO_G578))variant="heel";/* [giro 578 PO-759] il colpo di tacco ha il suo gesto (tacco576) */
    else if(/uno-?due|dai e vai|triangol/.test(lbl))variant="one_two";
    else if(/raso ?terra|rasoterra|raso|a terra|piatto|corto|scarico/.test(lbl))variant="pass_ground";
    else if(/lanci|lungo|parabola|campanil|scavalc|alto|pallonett/.test(lbl))variant="pass_lofted";
  }
  if(type==="cross"){
    // CINE-7: "secondo palo / palo lontano" va riconosciuto anche dalla label (non solo dal testo) → attiva regia FAR_POST
    if(/rabona/.test(lbl)&&!(typeof window!=='undefined'&&window.__CPM_NO_G587))variant="cross_rabona";/* [giro 587 PO-759] la rabona ha il suo gesto (rabona587) */
    else if(/rientr|a rientrare/.test(lbl))variant="cross_cutback";
    else if(/secondo palo|palo lontano|profond|arretrat/.test(lbl)||cn.fpCross)variant="cross_far_post";
    else if(/basso|teso|raso/.test(lbl))variant="cross_low_driven";
    else variant=(act&&hlPreDribble(lbl))?"cross_after_dribble":"cross_near_post";/* [7.999.145 PO-068] il cross dopo la finta (rosso __CPM_NO_DOPPIO148) */
  } else if(type==="header"){
    /* [7.786.0 residuo dichiarato del 7.784] LO SMISTAMENTO DI TESTA NON MIRA AL PALO.
       Il 7.784 ha tolto dalla famiglia «tiro» le consegne rese come conclusione, lasciando fuori i
       colpi di testa: censiti SEI («testa smorzata per il compagno», «spizzata di testa», «colpo di
       testa e smista», «stacco e indirizza il compagno») che dichiarano esito ASSIST e prendevano
       comunque una delle tre varianti d'attacco — tutte con il bersaglio dell'arco su AWAY_GOAL_X, la
       porta avversaria (src/12 r.3058-3060) — e la lente-tiro per l'esito. Il gesto e' giusto (si
       incorna davvero), il DESTINATARIO no: la palla va a un compagno.
       Qui nasce la quarta variante, `header_flick`. Il gesto resta la clip del colpo di testa; cambiano
       il bersaglio (src/12: il compagno piu' avanzato davanti, come per il passaggio, non la porta) e
       la lente d'esito (src/14: onetwo, che ha «assist» fra i suoi esiti, invece del tiro che non ce
       l'ha). Rosso __CPM_NO786. */
    if(act&&act.rew==="assist"&&!(typeof window!=='undefined'&&window.__CPM_NO786))variant="header_flick";
    else if(/tuffo|piombo|in corsa/.test(lbl))variant="header_diving";
    else if(/secondo palo|palo lontano|profond/.test(lbl)||cn.fpHeader)variant="header_far_post";
    else variant="header_near_post";
  } else if(type==="shot"){
    if(/pallonett|cucchiaio|scavin/.test(lbl))variant="shot_chip";// label-chip ha priorità su pattern situazione (es. pallonetto in 1v1)
    else if(cn.oneOnOne)variant="shot_one_on_one";
    else if(ballState==="aerial"&&/rovesciat|sforbiciat/.test(lbl))variant="shot_volley";// CINE-COH: gesti acrobatici alzano sempre la palla → volée · [7.113.0 audit massivo · fix D3] gate su aerial come la riga sotto (no-op sui dati attuali — ogni rovesciata/sforbiciata vive in una sit aerial — ma evita una bicicletta su palla a terra in futuro)
    /* [7.597.0 - LA ROVESCIATA AL CONTRARIO ERA UN ORDINE DI RAMI, non un'imbardata]
       COLLAUDO PO, sesta segnalazione della stessa cosa, e a risolverla e' stato il suo appunto: SIT 167,
       azione Controbalzo secco al volo, nota Rovesciata al contrario. Quell'etichetta contiene DUE
       marcatori. Il ramo qui sotto manda al gesto acrobatico tutto cio' che dice al volo; il ramo dopo
       manda al colpo di prima tutto cio' che dice controbalzo. Vinceva il primo perche' veniva prima, e
       un controbalzo secco veniva reso come una rovesciata. Il commento del ramo giusto lo diceva gia' a
       due righe di distanza: prima intenzione uguale colpo di prima a terra, NON volee aerea. L'intento
       era scritto; l'ordine lo tradiva.
       E spiega perche' si vedeva al contrario: per un controbalzo il giocatore e' girato VERSO la porta,
       giustamente, e il rig acrobatico lo ribalta partendo da li'. Non c'era nessuna imbardata da
       correggere, c'era un gesto che non doveva essere quello. Cinque release passate a raddrizzare una
       rovesciata che non doveva nemmeno esserci.
       CORREGGE una cosa riferita al PO: avevo cercato le rovesciate nel testo della SITUATION e ne avevo
       contate cinque, concludendo che la 167 non fosse una rovesciata. Il gesto si sceglie dalla label
       dell'AZIONE, che e' dinamica: quel censimento guardava la tabella sbagliata.
       DICHIARATO NON DIMOSTRATO. Nel percorso che il laboratorio riesce a percorrere, 191 situations
       aperte una per una, l'etichetta arriva VUOTA in tutte e 174 le conclusioni registrate: i rami sul
       testo non scattano affatto, e il colpo di prima ci arriva dal flag della situazione. Verde e rosso
       davano la stessa ripartizione. Questa correzione non rompe niente ma su quel percorso non si vede
       nemmeno; il percorso con l'etichetta piena, quello che il PO vede sul telefono, non l'ho ancora
       trovato ed e' li' che va verificata. Spedita come coerenza fra intento dichiarato e ordine dei
       rami, NON come segnalazione chiusa.
       IL GATE E' DIVENTATO ROSSO PER QUESTO COMMENTO, e la causa non era quella che sembrava. La suite
       analitica ESTRAE questa funzione dal sorgente con un taglio testuale, e cercava la sua riga di
       chiusura entro CENTOVENTI righe dall'inizio: aggiungendo questa nota la chiusura e' finita oltre la
       finestra e l'estrazione e' fallita con deriveHL is not defined. Ho perso mezz'ora a incolpare i
       caratteri speciali - virgolette caporali, trattini lunghi, la guardia su window - riscrivendo il
       testo tre volte, quando bastava leggere l'estrattore invece di indovinare. La lezione e' la stessa
       di tutta la giornata: si legge lo strumento, non si tira a indovinare cosa non gli piace.
       Il tetto delle 120 righe e' stato tolto (tests/situations-3d-validation.js): non proteggeva da
       nulla, e rendeva il gate ostaggio della lunghezza dei commenti. Qui si puo' scrivere. */
    else if(/prima|deviazion|istintiv|tap-in|controbalz/.test(lbl))variant="shot_first_time";
    else if(ballState==="aerial"&&/al volo|vol[eé]e|volo/.test(lbl))variant="shot_volley";// CINE-COH: volée SOLO con palla aerea (cross/rimbalzo)
    else if(/piazzat|preciso/.test(lbl)&&/bass|raso|terra/.test(lbl))variant="shot_one_on_one";/* [7.222.0] «piazzato basso» e una conclusione RASOTERRA nell angolo: prima cadeva nel tiro a giro (arco alto) e leggeva come un pallonetto */
    else if(/giro|piazzat|angolat/.test(lbl))variant="shot_curled";
    else if(/prima|deviazion|istintiv|tap-in|controbalz/.test(lbl)||cn.tapIn)variant="shot_first_time";// CINE-COH: "di prima"/prima intenzione = colpo di prima a terra, non volée aerea
    else variant="shot_power";
  } else if(type==="penalty"){
    if(/cucchiaio|pallonett/.test(lbl))variant="penalty_panenka";// Panenka → arco alto
  } else if(type==="freekick"&&act){
    /* [7.216.0 revisione PO «sembra un cross basso»] SULLA PUNIZIONE LA SCELTA CONTA. Il ramo `freekick`
       ignorava del tutto l'azione: «Cross alto», «Cross basso teso» e «Giocata corta» producevano la STESSA
       identica traiettoria (quella del tiro diretto in porta), quindi le tre opzioni erano indistinguibili a
       schermo. La distinzione esisteva già nel gameplay — dal 7.8.9 solo la punizione da TIRO DIRETTO apre la
       griglia di mira — ma non arrivava alla cinematica. Discriminante: la stat dell'azione (una CONSEGNA è
       passaggio/tecnica, una conclusione è `tiro`), così «Tiro rasoterra» non viene scambiato per un cross basso.
       Il variant resta null senza azione (fase di lettura) → regia e firma golden invariate. */
    const _dl=(st!=="tiro"&&act.rew!=="goal");
    if(!_dl)variant="freekick_direct";
    else if(/alto|in area|traversone|pennell|incornat|secondo palo/.test(lbl))variant="freekick_cross_high";
    else if(/cross|teso|raso|bass|filtrant|primo palo/.test(lbl))variant="freekick_cross_low";/* il primo palo si serve TESO, non pennellato */
    else variant="freekick_short";
  } else if(type==="dribble"){
    if(/doppio passo|step-?over/.test(lbl))variant="double_step";
    else if(/finta|elastico|sombrero|hocus/.test(lbl))variant="dribble_feint";
    else if(/rientr|interno/.test(lbl))variant="dribble_inside";
    else if(/sterzat|esterno/.test(lbl))variant="dribble_outside";
    else variant="dribble_feint";
  }
  // ── PATTERN (raggruppamento tattico — backbone regia, consumato da CINE-5) ──
  let pattern="BUILDUP";
  if(type==="penalty")pattern="PENALTY";
  else if(type==="freekick")pattern="SET_PIECE";
  else if(type==="cross")pattern=variant==="cross_far_post"?"FAR_POST_CROSS":variant==="cross_cutback"?"CUTBACK":"NEAR_POST_CROSS";
  else if(type==="header")pattern="HEADER_ATTACK";
  else if(type==="shot")pattern=cn.oneOnOne?"ONE_ON_ONE":isCarry?"BALL_CARRY":((/dribbl|finta|elastico|doppio passo|step-?over|sterzat|serpentin|sombrero|tunnel|rientr/.test(lbl)||(/roulette|ruleta|veronica|marsiglies|giravolta/.test(lbl)&&!(typeof window!=='undefined'&&window.__CPM_NO_FINTA39)))&&!/senza dribbl/.test(lbl))/* [7.999.39] anche la roulette e' un dribbling prima del tiro: prima «Roulette di classe» (#92) era un tiro dal limite senza nessun giro */?"DRIBBLE_SHOT":"EDGE_SHOT";// 5.42.0: un TIRO la cui LABEL descrive un dribbling ("doppio passo/elastico/finta/rientra e tira") usa il build-up DRIBBLE_SHOT (finta+accelerazione poi tiro) invece di EDGE_SHOT → il dribbling non si perde più nella regia. "senza dribblare" resta EDGE_SHOT. pattern da campo cine (1v1) ha priorità.
  else if(type==="dribble")pattern="DRIBBLE_SHOT";
  else if(type==="tackle")pattern="TACKLE";
  else if(type==="pass"){
    /* [7.318.0 collaudo PO «azione scarica e ricevi sul fondo: l'azione e' disegnata male, il pallone fa dei
       giri strani!»] IL PATTERN RISPETTA L'INTENTO DICHIARATO. Il pattern del passaggio si deduceva SOLO dal
       testo dell'azione, e la parola «scarico» bastava a farlo diventare SWITCH — un cambio di gioco
       diagonale verso un compagno largo. Ma «Scarico e RICEVI sul fondo» e' un UNO-DUE (la situation lo
       dichiara: `it:"onetwo"`), non un cambio di fronte: misurato su gi185, la palla partiva dall'eroe a
       (59,33) e finiva a (47,69) — indietro di 11 e attraverso di 36 unita' — per poi strisciare per quattro
       secondi verso il ricevente e ripartire con un altro arco. Esattamente i «giri strani».
       Le situation che DICHIARANO l'intento ora comandano loro (3 conflitti misurati: gi28 · gi180 · gi185);
       la regex sul testo resta solo dove il dato tace. */
    const _itP=sit&&sit.intent;
    pattern=(_itP==="through")?"THROUGH_BALL":(_itP==="switch")?"SWITCH":(_itP==="onetwo")?"COMBINATION"
      :/filtrante|imbucata|profond|scavalc/.test(lbl)?"THROUGH_BALL":/scarico|cambia campo|allarg|ribalt|fascia|sventagliat/.test(lbl)?"SWITCH":"COMBINATION";/* [7.784.0] due consegne arrivate qui dalla regola sopra avevano il pattern sbagliato per assenza di parola: «Missile a SCAVALCARE la difesa» e' un lancio in profondita' (THROUGH_BALL), la «SVENTAGLIATA improvvisa» e' un cambio di fronte (SWITCH). Senza queste due parole finivano entrambe su COMBINATION, cioe' un uno-due corto. */
  }// 5.43.3: SWITCH = scarico/cambio gioco → palla diagonale verso un compagno sulla fascia (distinto dal passaggio verticale)
  const pre=(act&&(type==="shot"||type==="pass"||type==="cross"))?hlPreDribble(lbl):null;/* [7.999.145 PO-068] dribbling di preparazione */
  return{type,pattern,variant,pre};
}
// ============================================================================
// CINE-TL (4.97.0) — Motore di TIMELINE per gli highlight. FASE 1: logica + validazione.
//   Un highlight NON è un'animazione unica: è una SEQUENZA di micro-eventi calcistici
//   (chi ha la palla, chi riceve, chi corre, quali difensori intervengono, traiettoria,
//   n° reali di passaggi/tocchi). Il pallone è sempre il protagonista: catena di possesso
//   continua, niente teletrasporti, niente cambi di possesso ingiustificati.
//   Coordinate di gioco 0..100; l'eroe attacca verso x=100. side∈{-1,+1} = lato di sviluppo.
//   La FASE 2 collegherà il render-loop affinché palla/attori seguano fedelmente i beat.
//   Beat = { tag, dur(s), ball:{from,to,kind}, moves:[{who,to:[x,y],run}] }
//     from/to = id attore ('HERO','MATE1','DEF1','GK','OPP'...) oppure {pt:[x,y]}
//     kind ∈ pass|give|carry|through|cross|shot|header|loose|dribble
// ============================================================================
/* [7.775.0 collaudo PO 04/09 «le azioni pericolose non sono azioni di calcio vero con schemi, passaggi sensati, giocate»
   — rosso __CPM_NO775] DUE UOMINI, UN PASSAGGIO. Censite 40 scene con l'esecutore cinematico acceso (il regime in cui
   gioca il PO): beat mediani 3, passaggi mediani 1, uomini che toccano il pallone mediani 2 — e ZERO scene su 40 con tre
   uomini. Il repertorio piu' frequente e' «passaggio, conduzione, tiro» fra le stesse due persone: e' esattamente
   «manca lo schema». Qui entra il TERZO UOMO, e a valle del primo passaggio — mai a monte: anteporre un beat
   sposterebbe l'origine del pallone rispetto a dove la simulazione lo ha messo all'apertura, cioe' il salto chiuso col
   7.770. Serve un compagno di supporto: senza supporto dichiarato la scena resta a due, com'era. */
function buildHLTimeline(hl,o){
  o=o||{};
  const sx=clamp(o.x!=null?o.x:38,6,94), sy=clamp(o.y!=null?o.y:50,8,92);
  const side=o.side||(sy>=50?-1:1);
  const reward=o.reward||null;
  const type=hl.type, pat=hl.pattern, variant=hl.variant;
  const GX=98, GY=50;
  const A={}, beats=[];
  /* [7.775.0] il terzo uomo entra solo se la scena dichiara supporto: senza compagni vicini la giocata resta a due. */
  const _tre775=(function(){try{if(typeof window!=='undefined'&&window.__CPM_NO775)return false;}catch(_e){}const _s=o.support;return (typeof _s==='number')?_s>=1:!!_s;})();
  const set=(id,x,y)=>{A[id]=[clamp(x,2,98),clamp(y,2,98)];};
  /* [giro 364 PO-650 «le azioni sulle fasce»] interruttori: __CPM_NO_G364 (tutto il giro) · A = l'eroe resta largo · R = «rientra e tira» rientra davvero */
  const _no364=(k)=>{try{return typeof window!=='undefined'&&!!(window.__CPM_NO_G364||window['__CPM_NO_G364'+k]);}catch(_e){return false;}};
  const _lat364=Math.abs(sy-50),_sg364=sy>=50?1:-1;let _m364=null;
  /* [7.999.79 taccuino PO SIT #151 «l'eroe entra troppo nella porta, si accavalla con il palo»] MISURATO: le corse del
     build-up spostano l'eroe di +15/+24 limitate solo dalla LINEA DI PORTA (98): da x 92 finiva a 97-98, nello specchio,
     e il pallone rotolava lungo la linea prima di entrare. Chi attacca (eroe e compagni) conclude DENTRO l'area, mai
     oltre x 94 (~4,6u dalla linea); i difensori restano liberi fino a 98. Rosso: __CPM_NO_TIRO94. */
  const _cap94=(id)=>((id==='HERO'||/^MATE/.test(id))&&!(typeof window!=='undefined'&&window.__CPM_NO_TIRO94))?94:98;
  const mv=(id,x,y,run)=>({who:id,to:[clamp(x,2,_cap94(id)),clamp(y,2,98)],run:!!run});
  const B=(tag,dur,ball,moves)=>beats.push({tag,dur,ball,moves:moves||[]});
  const GT=(dy)=>({pt:[GX,clamp(GY+dy,18,82)]});
  const concl=(id,kind)=>B(kind==='header'?'header':'shot',kind==='header'?0.5:0.55,{from:id,to:GT(-side*7),kind:kind||'shot'},[]);
  set('HERO',sx,sy); set('GK',GX+1,GY);
  const headerFinish=(type==='header');
  if(pat==='COMBINATION'){// DAI-E-VAI: 2 passaggi reali (passaggio + restituzione nello spazio)
    set('MATE1',sx+9,clamp(sy+side*9,6,94)); set('DEF1',sx+14,sy);
    B('pass',0.45,{from:'HERO',to:'MATE1',kind:'pass'},[mv('HERO',sx+15,sy,true),mv('DEF1',sx+12,clamp(sy+side*5,6,94))]);
    B('control',0.25,{from:'MATE1',to:'MATE1',kind:'carry'},[mv('DEF1',sx+13,clamp(sy+side*7,6,94))]);
    if(_tre775){/* [7.775.1] il dai-e-vai diventa TRIANGOLO: la restituzione passa da un terzo uomo */
      set('MATE2',sx+13,clamp(sy-side*7,6,94));
      B('scarico',0.34,{from:'MATE1',to:'MATE2',kind:'pass'},[mv('HERO',sx+17,sy,true)]);
      B('give',0.40,{from:'MATE2',to:'HERO',kind:'give'},[]);
    } else B('give',0.40,{from:'MATE1',to:'HERO',kind:'give'},[]);
    B('control',0.20,{from:'HERO',to:'HERO',kind:'carry'},[mv('HERO',sx+19,sy,true)]);
    concl('HERO','shot');
  } else if(pat==='THROUGH_BALL'){// FILTRANTE: scatto compagno, linea che sale, palla che attraversa, arrivo
    set('MATE1',sx+3,clamp(sy+side*6,6,94)); set('DEF1',sx+12,clamp(sy+side*3,6,94)); set('DEF2',sx+12,clamp(sy-side*3,6,94));
    B('hold',0.40,{from:'HERO',to:'HERO',kind:'carry'},[mv('MATE1',sx+10,clamp(sy+side*8,6,94),true),mv('DEF1',sx+15,clamp(sy+side*4,6,94)),mv('DEF2',sx+15,clamp(sy-side*2,6,94))]);
    if(_tre775){/* [7.775.1] appoggio e ritorno prima del filtrante: il pallone passa da un terzo uomo, la palla resta all'eroe per l'apertura */
      set('MATE2',sx-4,clamp(sy-side*7,6,94));
      B('appoggio',0.32,{from:'HERO',to:'MATE2',kind:'pass'},[]);
      B('back',0.34,{from:'MATE2',to:'HERO',kind:'give'},[mv('MATE1',sx+16,clamp(sy+side*7,6,94),true)]);
    }
    B('through',0.50,{from:'HERO',to:{pt:[sx+26,clamp(sy+side*5,6,94)]},kind:'through'},[mv('MATE1',sx+26,clamp(sy+side*5,6,94),true)]);
    B('control',0.25,{from:{pt:[sx+26,clamp(sy+side*5,6,94)]},to:'MATE1',kind:'carry'},[]);
    concl('MATE1','shot');
  } else if(pat==='DRIBBLE_SHOT'&&hl.pre==='tunnel'&&!(typeof window!=='undefined'&&window.__CPM_NO_G585)){
    /* [giro 585 PO-759 «il pallone deve passare tra le gambe del difensore»] IL TUNNEL. Il difensore aspetta DRITTO davanti all'eroe
       (nessuna finta da cui farsi portare fuori); nel tratto «feint» l'eroe tocca il pallone in avanti e corre ATTORNO all'uomo, il
       pallone va dritto (tipo 'tunnel': a terra, senza gobba) oltre il difensore; nel tratto «raccolta» l'eroe rientra sulla linea e
       lo riprende. Il 3D (src/12, «TUNNEL585 VOLO») fa passare il pallone dal punto fra le caviglie del difensore vero. Rosso __CPM_NO_G585 (torna il dribbling di prima). */
    set('DEF1',sx+8,sy);
    B('slow',0.35,{from:'HERO',to:'HERO',kind:'carry'},[mv('HERO',sx+4,sy,true),mv('DEF1',sx+7,sy)]);
    B('feint',0.42,{from:'HERO',to:{pt:[sx+10,sy]},kind:'tunnel'},[mv('HERO',sx+7.5,clamp(sy+side*2.6,6,94),true),mv('DEF1',sx+7,sy)]);
    B('raccolta',0.42,{from:{pt:[sx+10,sy]},to:'HERO',kind:'tunnel'},[mv('HERO',sx+11,clamp(sy+side*0.8,6,94),true)]);
    B('burst',0.40,{from:'HERO',to:'HERO',kind:'dribble'},[mv('HERO',sx+17,clamp(sy+side*0.5,6,94),true),mv('DEF1',sx+8,clamp(sy+side*1,6,94))]);
    concl('HERO','shot');
  } else if(pat==='DRIBBLE_SHOT'){// DRIBBLING: rallentamento, finta, difensore sbilanciato, accelerazione, tiro
    set('DEF1',sx+8,sy);
    B('slow',0.35,{from:'HERO',to:'HERO',kind:'carry'},[mv('HERO',sx+5,sy,true),mv('DEF1',sx+7,sy)]);
    B('feint',0.30,{from:'HERO',to:'HERO',kind:'dribble'},[mv('HERO',sx+6,clamp(sy+side*3,6,94),true),mv('DEF1',sx+8,clamp(sy+side*5,6,94))]);
    /* [giro 364 PO-650, rosso __CPM_NO_G364R] «RIENTRA E TIRA» RIENTRA. MISURATO (misura-364, 4 punti di fascia): l'eroe partiva
       a z 19-23 e tirava da z 19-23 (accentramento 0,2-0,5 u), cioe' dalla linea laterale a 18-28 u dalla porta, quasi senza angolo:
       lo scatto finale andava di 2 verso l'ESTERNO. Da largo (18 o piu' dal centro), se l'azione promette il rientro, lo scatto
       taglia dentro fino a 11 dal centro (dentro la larghezza dell'area piccola piu' un passo) e avanza meno; il marcatore resta
       sull'esterno, saltato. Le altre conduzioni e i dribbling non larghi restano com'erano. */
    /* [giro 586 PO-759] IL SOMBRERO: il pallone sale sopra il difensore e l'eroe gli gira attorno per riprenderlo dietro di lui. Il tratto
       «feint» dura 0,7 s e porta l'eroe OLTRE il difensore (che resta dov'e', vedi src/12 _du226.s586x); poi lo scatto e il tiro. */
    if(hl.pre==='sombrero'&&!(typeof window!=='undefined'&&window.__CPM_NO_G586)){
      beats[beats.length-1]={tag:'feint',dur:0.7,ball:{from:'HERO',to:'HERO',kind:'dribble'},moves:[mv('HERO',sx+11,clamp(sy+side*2,6,94),true),mv('DEF1',sx+7,sy)]};
      B('burst',0.40,{from:'HERO',to:'HERO',kind:'dribble'},[mv('HERO',sx+18,clamp(sy+side*1,6,94),true),mv('DEF1',sx+8,clamp(sy+side*1,6,94))]);
    } else
    if(_lat364>=18&&!_no364('R')&&/rientr|accentr|converg|taglia dentro/i.test(String(o.lbl||''))){
      const _yi=50+_sg364*11,_xb=Math.min(sx+11,90);
      beats[beats.length-1]={tag:'feint',dur:0.30,ball:{from:'HERO',to:'HERO',kind:'dribble'},moves:[mv('HERO',sx+5,clamp(sy-_sg364*4,6,94),true),mv('DEF1',sx+8,clamp(sy+_sg364*2,6,94))]};
      B('burst',0.40,{from:'HERO',to:'HERO',kind:'dribble'},[mv('HERO',_xb,_yi,true),mv('DEF1',sx+7,clamp(sy+_sg364*1,6,94))]);
    } else
    B('burst',0.40,{from:'HERO',to:'HERO',kind:'dribble'},[mv('HERO',sx+16,clamp(sy-side*2,6,94),true),mv('DEF1',sx+7,clamp(sy+side*6,6,94))]);
    concl('HERO','shot');
  } else if(pat==='BALL_CARRY'){// CONDUZIONE PALLA AL PIEDE: l'eroe guida il pallone in avanti, cambia direzione per evitare un avversario in chiusura, poi accelera nello spazio e conclude. La palla resta sui piedi dell'eroe per tutta la conduzione (no teletrasporti).
    // 5.43.9: percorso più FLUIDO — 2 beat monotòni in avanti (x sempre crescente, accelerazione), lieve curva laterale per evitare il difensore (no zigzag) → meno "scattoso"
    set('DEF1',sx+12,clamp(sy-side*2,6,94));
    B('carry',0.46,{from:'HERO',to:'HERO',kind:'carry'},[mv('HERO',sx+8,clamp(sy+side*2,6,94),true),mv('DEF1',sx+11,clamp(sy,6,94))]);
    B('drive',0.54,{from:'HERO',to:'HERO',kind:'carry'},[mv('HERO',sx+24,clamp(sy+side*1,6,94),true),mv('DEF1',sx+13,clamp(sy+side*3,6,94))]);
    concl('HERO','shot');
  } else if((pat==='NEAR_POST_CROSS'||pat==='FAR_POST_CROSS'||pat==='CUTBACK')&&_lat364>=18&&!_no364('A')){
    /* [giro 364 PO-650 «si accentra l'eroe», rosso __CPM_NO_G364A] IL CROSS DALLA FASCIA SI FA DALLA FASCIA.
       MISURATO (misura-364, GLB acceso, 33 scene dal motore in 4 punti): in OGNI scena di cross l'eroe si accentrava di 8,4-8,5 u
       prima di crossare (z 23,1 -> 14,7; 19 -> 10,6: dentro la larghezza dell'area), il cross era lungo 2,7-19 u (mediana 9) e i due
       compagni piu' vicini venivano richiamati ACCANTO a lui sulla fascia invece di attaccare l'area. Causa: nel ramo qui sotto
       `side` punta verso il CENTRO (e' -1 con y >= 50), quindi «sy+side*11/12» portava l'eroe 12 unita' dentro il campo; e nel
       motore, all'apertura di una scena di fascia, in area non c'e' nessun compagno 128 volte su 154 (banco node, 300 partite).
       Ora, da largo (18 o piu' dal centro): l'eroe corre LUNGO la fascia e si allarga fino a 32-42 dal centro (fuori dall'area
       disegnata, che e' larga 29,65); mentre lui corre, il rifinitore attacca il suo palo e un secondo uomo l'altro (MATE3), con
       due marcatori che li seguono; la spalla resta in appoggio interno. Niente scambio corto prima del cross: l'azione e'
       conduzione, uno contro uno, cross. Il volo vero lo fa la conclusione (src/12), che parte dal punto raggiunto dal rifinitore. */
    const far=(pat==='FAR_POST_CROSS'),cut=(pat==='CUTBACK');
    const yW=50+_sg364*clamp(_lat364+3,32,42),xC=Math.min(sx+15,93),yIn=(k)=>clamp(yW-_sg364*k,4,96);
    const tgt=far?[GX-6.5,50-_sg364*7.5]:cut?[GX-11,50+_sg364*2.5]:[GX-6.5,50+_sg364*6.5];
    const tg2=far?[GX-7,50+_sg364*6]:[GX-8,50-_sg364*8];
    const fin=far?'MATE2':'MATE1',sp=far?'MATE1':'MATE2';
    const xa=Math.max(sx+3,79);
    set(fin,xa,50+_sg364*(far?-13:14)); set(sp,sx+5,yIn(9)); set('MATE3',xa,50+_sg364*(far?12:-12));
    set('DEF1',GX-13,tgt[1]+_sg364*2); set('DEF2',GX-12,tg2[1]-_sg364*2); set('DEF3',sx+7,yIn(3));
    const mid=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
    const f1=mid(A[fin],tgt,0.45),f2=mid(A[fin],tgt,0.78),s1=mid(A.MATE3,tg2,0.45),s2=mid(A.MATE3,tg2,0.8);
    B('carry',1.15,{from:'HERO',to:'HERO',kind:'carry'},[mv('HERO',sx+9,sy+(yW-sy)*0.6,true),mv('DEF3',sx+11,yIn(2.5)),mv(fin,f1[0],f1[1],true),mv('MATE3',s1[0],s1[1],true),mv(sp,sx+9,yIn(10),true)]);
    B('beat',0.80,{from:'HERO',to:'HERO',kind:'dribble'},[mv('HERO',xC,yW,true),mv('DEF3',xC-3,yIn(4)),mv(fin,f2[0],f2[1],true),mv('MATE3',s2[0],s2[1],true),mv(sp,xC-7,yIn(11),true),mv('DEF1',tgt[0]+1,tgt[1]+_sg364*2.5),mv('DEF2',tg2[0]+1,tg2[1]-_sg364*2.5)]);
    B('cross',0.55,{from:'HERO',to:{pt:tgt},kind:'cross'},[mv(fin,tgt[0],tgt[1],true),mv('MATE3',tg2[0],tg2[1],true),mv('DEF1',tgt[0]+1,tgt[1]+_sg364*2),mv('DEF2',tg2[0]+1,tg2[1]-_sg364*2)]);
    B('control',0.18,{from:{pt:tgt},to:fin,kind:'carry'},[]);
    concl(fin,headerFinish?'header':'shot');
    _m364={fin,sp,due:'MATE3',tgt:tgt.slice(),tg2:tg2.slice(),sg:_sg364,yW,xC};
  } else if(pat==='NEAR_POST_CROSS'||pat==='FAR_POST_CROSS'||pat==='CUTBACK'){// CROSS: conduzione, 1v1, cross, inserimenti, marcature, conclusione
    set('MATE1',sx+6,clamp(sy+side*4,6,94)); set('MATE2',sx+10,clamp(sy-side*8,6,94));
    set('DEF1',sx+12,clamp(sy-side*2,6,94)); set('DEF2',sx+14,clamp(sy-side*6,6,94)); set('DEF3',sx+6,clamp(sy+side*9,6,94));
    B('carry',0.40,{from:'HERO',to:'HERO',kind:'carry'},[mv('HERO',sx+10,clamp(sy+side*11,6,94),true),mv('DEF3',sx+11,clamp(sy+side*10,6,94))]);
    if(_tre775){/* [7.775.1] scambio corto sulla fascia prima del cross, con il compagno che NON rifinisce: usare il rifinitore lasciava la giocata a due uomini (misurato: cross ancora a 2) */
      const _spalla=(pat==='FAR_POST_CROSS')?'MATE1':'MATE2';
      B('scambio',0.30,{from:'HERO',to:_spalla,kind:'pass'},[mv('HERO',sx+13,clamp(sy+side*12,6,94),true)]);
      B('ritorno',0.30,{from:_spalla,to:'HERO',kind:'give'},[]);
    }
    B('beat',0.30,{from:'HERO',to:'HERO',kind:'dribble'},[mv('HERO',sx+15,clamp(sy+side*12,6,94),true),mv('DEF3',sx+13,clamp(sy+side*9,6,94))]);
    const tgt=pat==='FAR_POST_CROSS'?[GX-9,clamp(GY-side*12,18,82)]:pat==='CUTBACK'?[GX-16,clamp(GY+side*3,18,82)]:[GX-6,clamp(GY+side*6,18,82)];
    const fin=pat==='FAR_POST_CROSS'?'MATE2':'MATE1';
    B('cross',0.55,{from:'HERO',to:{pt:tgt},kind:'cross'},[mv(fin,tgt[0],tgt[1],true),mv('DEF1',tgt[0]+1,tgt[1]+side*2),mv('DEF2',tgt[0]+1,tgt[1]-side*2)]);
    B('control',0.18,{from:{pt:tgt},to:fin,kind:'carry'},[]);
    concl(fin,headerFinish?'header':'shot');
  } else if(pat==='HEADER_ATTACK'){// COLPO DI TESTA: la palla DEVE arrivare da un cross aereo (mai già sulla testa)
    set('MATE1',sx-4,clamp(sy+side*16,6,94)); set('DEF1',sx+2,clamp(sy-side*2,6,94));
    const tgt=[clamp(sx+8,8,96),sy];
    B('run',0.40,{from:'MATE1',to:'MATE1',kind:'carry'},[mv('HERO',sx+6,sy,true),mv('DEF1',sx+5,clamp(sy-side*1,6,94))]);
    if(_tre775){/* [7.775.1] il cross nasce da uno scarico: tre uomini nella costruzione, la palla resta a chi crossa */
      set('MATE2',sx-8,clamp(sy+side*8,6,94));
      B('scarico',0.30,{from:'MATE1',to:'MATE2',kind:'pass'},[]);
      B('rientro',0.32,{from:'MATE2',to:'MATE1',kind:'give'},[mv('MATE1',sx-2,clamp(sy+side*15,6,94),true)]);
    }
    B('cross',0.55,{from:'MATE1',to:{pt:tgt},kind:'cross'},[mv('HERO',tgt[0],tgt[1],true)]);
    B('control',0.15,{from:{pt:tgt},to:'HERO',kind:'carry'},[]);
    concl('HERO','header');
  } else if(pat==='ONE_ON_ONE'){// 1v1: lancio che libera, uscita del portiere, conclusione
    set('MATE1',sx-6,clamp(sy+side*5,6,94));
    B('through',0.45,{from:'MATE1',to:{pt:[sx+8,sy]},kind:'through'},[mv('HERO',sx+8,sy,true)]);
    B('control',0.20,{from:{pt:[sx+8,sy]},to:'HERO',kind:'carry'},[mv('GK',GX-6,GY)]);
    B('carry',0.35,{from:'HERO',to:'HERO',kind:'carry'},[mv('HERO',GX-10,clamp(sy+side*2,6,94),true),mv('GK',GX-8,clamp(GY+side*1,20,80))]);
    concl('HERO','shot');
  } else if(pat==='TACKLE'){// CONTRASTO: avversario conduce, hero chiude, palla liberata, recupero
    set('OPP',sx+4,sy); set('MATE1',sx-6,clamp(sy+side*6,6,94));
    B('approach',0.35,{from:'OPP',to:'OPP',kind:'carry'},[mv('OPP',sx+1,sy,true),mv('HERO',sx+2,sy,true)]);
    B('tackle',0.30,{from:'OPP',to:{pt:[sx+1,clamp(sy+side*2,6,94)]},kind:'loose'},[]);
    B('win',0.25,{from:{pt:[sx+1,clamp(sy+side*2,6,94)]},to:'HERO',kind:'carry'},[]);
    if(reward==='goal')concl('HERO','shot'); else B('layoff',0.35,{from:'HERO',to:'MATE1',kind:'pass'},[]);
  } else if(pat==='PENALTY'||pat==='SET_PIECE'){// palla ferma battuta dall'eroe (regia dedicata, build-up minimo)
    concl('HERO','shot');
  } else if(pat==='EDGE_SHOT'){// TIRO DAL LIMITE: ricezione, tocco di preparazione, tiro (mai dal nulla)
    set('MATE1',sx-8,clamp(sy+side*6,6,94)); set('DEF1',sx+5,sy);
    B('pass',0.40,{from:'MATE1',to:'HERO',kind:'pass'},[mv('DEF1',sx+4,clamp(sy+side*2,6,94))]);
    if(_tre775){/* [7.775.0] il terzo uomo: scarico e ritorno prima della conclusione */
      set('MATE2',sx+2,clamp(sy-side*9,6,94));
      B('layoff',0.36,{from:'HERO',to:'MATE2',kind:'pass'},[mv('HERO',sx+6,clamp(sy+side*2,6,94),true),mv('DEF1',sx+6,clamp(sy+side*1,6,94))]);
      B('back',0.36,{from:'MATE2',to:'HERO',kind:'give'},[mv('MATE2',sx+6,clamp(sy-side*9,6,94))]);
    }
    {/* [7.999.66 taccuino PO #56 «012 verticalizzazione all'indietro». Rosso __CPM_NO_CTRL67] col terzo uomo il ritorno porta l'eroe a sx+6
        e il tocco di preparazione lo riportava a sx+3: tre unita' ALL'INDIETRO prima del tiro. Il controllo va sempre verso la porta. */
     const _fw67=_tre775&&!(typeof window!=='undefined'&&window.__CPM_NO_CTRL67);
     B('control',0.30,{from:'HERO',to:'HERO',kind:'carry'},[mv('HERO',_fw67?sx+8:sx+3,sy,true),mv('DEF1',_fw67?sx+9:sx+4,sy)]);}
    concl('HERO',headerFinish?'header':'shot');
  } else {// BUILDUP / fallback: scambio breve poi conclusione
    set('MATE1',sx-6,clamp(sy+side*7,6,94));
    B('pass',0.40,{from:'HERO',to:'MATE1',kind:'pass'},[mv('HERO',sx+8,sy,true)]);
    if(_tre775){/* [7.775.0] la palla passa da un terzo uomo prima di tornare: e' lo scambio a tre della costruzione */
      set('MATE2',sx+2,clamp(sy-side*8,6,94));
      B('switch',0.38,{from:'MATE1',to:'MATE2',kind:'pass'},[mv('HERO',sx+11,clamp(sy+side*2,6,94),true)]);
      B('return',0.40,{from:'MATE2',to:'HERO',kind:'give'},[]);
    }
    else B('return',0.40,{from:'MATE1',to:'HERO',kind:'pass'},[]);
    concl('HERO',headerFinish?'header':'shot');
  }
  /* [7.999.145 PO-068 doppio gesto] se l'azione dichiara un dribbling di preparazione e la sequenza non ha gia' il tratto di
     finta (DRIBBLE_SHOT ce l'ha), lo si inserisce prima della prima giocata dell'eroe: pallone ai suoi piedi, nessuno spostamento. */
  if(hl.pre&&!beats.some(b=>b.tag==='feint')&&!(typeof window!=='undefined'&&window.__CPM_NO_DOPPIO148)){
    const _i148=beats.findIndex(b=>b&&b.ball&&b.ball.from==='HERO');
    if(_i148>=0)beats.splice(_i148,0,{tag:'feint',dur:hl.pre==='roulette'?0.9:0.5,ball:{from:'HERO',to:'HERO',kind:'dribble'},moves:[]});
  }
  return{actors:A,beats,meta:{pattern:pat,type,variant,pre:hl.pre||null,...(_m364?{g364:_m364}:{})}};
}
// Validatore delle INVARIANTI calcistiche (le "regole obbligatorie" come check logici).
// Ritorna un array di violazioni (vuoto = timeline coerente).
function validateHLTimeline(tl,hl){
  const v=[]; if(!tl||!tl.beats||!tl.beats.length){v.push('timeline vuota');return v;}
  const pos={}; Object.keys(tl.actors||{}).forEach(k=>pos[k]=tl.actors[k].slice());
  const team=(id)=>(id==='OPP'||id==='GK')?'away':'home';
  const resolve=(ref)=>ref&&ref.pt?ref.pt.slice():(pos[ref]?pos[ref].slice():null);
  let ballAt=null,passes=0,lastCrossIdx=-99;
  tl.beats.forEach((b,i)=>{
    const from=resolve(b.ball.from);
    (b.moves||[]).forEach(m=>{pos[m.who]=m.to.slice();});
    const to=resolve(b.ball.to);
    if(!from)v.push(`beat${i}(${b.tag}): ball.from non risolvibile`);
    if(!to)v.push(`beat${i}(${b.tag}): ball.to non risolvibile`);
    if(ballAt&&from&&Math.hypot(from[0]-ballAt[0],from[1]-ballAt[1])>3.5)v.push(`beat${i}(${b.tag}): TELETRASPORTO palla`);
    if(i>0){
      const fromId=typeof b.ball.from==='string'?b.ball.from:null;
      const prevToId=typeof tl.beats[i-1].ball.to==='string'?tl.beats[i-1].ball.to:null;
      if(fromId&&prevToId&&team(fromId)!==team(prevToId)&&b.tag!=='tackle'&&b.ball.kind!=='loose')
        v.push(`beat${i}(${b.tag}): cambio di possesso ingiustificato (${prevToId}→${fromId})`);
    }
    if(['pass','give','through','cross'].includes(b.ball.kind))passes++;
    if(b.ball.kind==='cross')lastCrossIdx=i;
    if(b.ball.kind==='header'&&!(lastCrossIdx>=0&&lastCrossIdx<i))v.push(`beat${i}: COLPO DI TESTA senza cross/aereo precedente`);
    ballAt=to;
  });
  const need={COMBINATION:2,THROUGH_BALL:1,NEAR_POST_CROSS:1,FAR_POST_CROSS:1,CUTBACK:1,HEADER_ATTACK:1};
  const req=need[hl&&hl.pattern]; if(req&&passes<req)v.push(`pattern ${hl.pattern}: ${passes} passaggi < ${req} richiesti`);
  return v;
}
// Risolve la timeline in posizioni concrete per beat (coord di gioco 0..100) — consumato dall'executor render-loop.
function resolveTimeline(tl){
  const pos={}; Object.keys(tl.actors||{}).forEach(k=>pos[k]=tl.actors[k].slice());
  const res=(ref)=>ref&&ref.pt?ref.pt.slice():(pos[ref]?pos[ref].slice():null);
  const out=[];
  (tl.beats||[]).forEach(b=>{
    const from=res(b.ball.from);
    const before={}; Object.keys(pos).forEach(k=>before[k]=pos[k].slice());
    (b.moves||[]).forEach(m=>{pos[m.who]=m.to.slice();});
    const after={}; Object.keys(pos).forEach(k=>after[k]=pos[k].slice());
    const to=res(b.ball.to);
    out.push({tag:b.tag,dur:b.dur,kind:b.ball.kind,from,to,before,after,fromId:(typeof b.ball.from==='string')?b.ball.from:null,toId:(typeof b.ball.to==='string')?b.ball.to:null});/* [7.227.0 #45] l'ID del portatore sopravvive alla risoluzione: l'executor deve incollare la palla ai piedi di CHI la porta, non dell'eroe per definizione */
  });
  return out;
}
// ============================================================================
// DECISION ENGINE (5.00.0) — keystone dell'architettura "Intent → Decision → Simulation → Animation".
//   Data una INTENZIONE (es. 'cross') e il CONTESTO (attributi, ruolo, piede, posizione, pressione,
//   compagni, modulo, tattica, stanchezza, morale, meteo, contesto partita) + casualità CONTROLLATA
//   (seed), decide COME l'azione viene realmente eseguita (esecuzione) e con quale ESITO.
//   Sostituisce la selezione della variante guidata dalle LABEL delle situation (l'accoppiamento
//   Situation→animazione). Puro e deterministico (seed) → la stessa intent in contesti diversi
//   produce esiti VARI, coerenti e realistici (validato su decine di contesti).
// ============================================================================
function decideExecution(intent, ctx){
  ctx=ctx||{}; const a=ctx.attrs||{};
  const sk=(k,d)=>clamp(a[k]!=null?a[k]:(d==null?60:d),1,99);
  const pressure=clamp(ctx.pressure!=null?ctx.pressure:1,0,5);
  const fatigue=clamp(ctx.fatigue||0,0,100), morale=clamp(ctx.morale||60,0,100);
  const weather=ctx.weather||'clear', x=clamp(ctx.x!=null?ctx.x:50,0,100);
  let s=(Math.abs(ctx.seed!=null?ctx.seed:123456789)>>>0)||1;
  const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
  const wpick=(opts)=>{const f=opts.filter(o=>o.w>0);const tot=f.reduce((y,o)=>y+o.w,0)||1;let r=rnd()*tot;for(const o of f){r-=o.w;if(r<=0)return o.k;}return f.length?f[f.length-1].k:null;};
  const qOf=(skillVal)=>clamp((skillVal-pressure*9-fatigue*0.16+(morale-60)*0.12)/100+(rnd()-0.5)*0.28,0.02,0.99);
  const wet=weather==='rain'||weather==='snow'||weather==='drizzle'||weather==='hail', windy=weather==='wind'||weather==='storm'||weather==='hail';/* [7.120.0 audit] includi drizzle/hail (pitchFx rain/snow) e hail nel vento — prima metà dei meteo bagnati/ventosi era ignorata */
  let exec,outcome,q;
  // F8: piede preferito — sulla fascia OPPOSTA al piede forte il cross/tiro è "di piede debole" (qualità ridotta, bias al taglio interno)
  const weakFlank=!!(ctx.side&&ctx.foot&&ctx.side!==ctx.foot);
  if(intent==='cross'){
    const cr=sk('passaggio')*0.55+sk('tecnica')*0.45; q=qOf(cr-(weakFlank?8:0));
    exec=wpick([{k:'cross_far_post',w:(3+cr*0.03)*(weakFlank?0.5:1)},{k:'cross_near_post',w:3+cr*0.025},{k:'cross_low_driven',w:2+sk('tecnica')*0.03+(wet?-0.6:0)},{k:'cross_cutback',w:1+(x>78?2.5:0)+(weakFlank?1.5:0)},{k:'cross_deep',w:1.5*(weakFlank?0.6:1)}]);
    outcome=wpick([{k:'assist',w:q*4.2},{k:'goal',w:q*1.1},{k:'corner',w:1+pressure*0.6},{k:'blocked',w:pressure*1.5},{k:'intercepted',w:pressure*1.1+(1-q)*1.6},{k:'out',w:(1-q)*2+(windy?1.2:0)+fatigue*0.012}]);
  } else if(intent==='shot'){
    const sh=sk('tiro')*0.7+sk('tecnica')*0.3; q=qOf(sh+(weakFlank?2:0)+clamp((x-78)*0.45,-14,7));/* [7.115.0 audit · fix B3] sulla fascia OPPOSTA al piede forte il TIRO è un taglio-interno sul piede FORTE (inverted winger) → leggero BONUS, non più il malus −5 «di piede debole» (che valeva per il cross ma era invertito sul tiro) · [7.58.0 PHASE 3] FATTORE DISTANZA (xG): un tiro dal limite converte meno di uno in area */
    exec=wpick([{k:'shot_power',w:2.5+sk('tiro')*0.03},{k:'shot_curled',w:1.5+sk('tecnica')*0.035},{k:'shot_first_time',w:1.5+(pressure>=2?1.2:0)},{k:'shot_chip',w:0.6+(ctx.gkOut?2:0)},{k:'shot_placed',w:1.5+sk('mentalità')*0.02}]);
    outcome=wpick([{k:'goal',w:q*3.4},{k:'saved',w:1.4+(1-q)*1.6},{k:'blocked',w:pressure*1.3},{k:'post',w:0.5+(q>0.6?0.4:0)},{k:'wide',w:(1-q)*2.2+(windy?0.8:0)}]);
  } else if(intent==='dribble'){
    const dr=sk('dribbling')*0.6+sk('velocità')*0.25+sk('tecnica')*0.15; q=qOf(dr);
    exec=wpick([{k:'dribble_feint',w:2+sk('dribbling')*0.03},{k:'dribble_inside',w:1.5+sk('tecnica')*0.03},{k:'dribble_outside',w:1.5+sk('velocità')*0.03},{k:'dribble_knock',w:1+sk('velocità')*0.04}]);
    outcome=wpick([{k:'beat_man',w:q*3.6},{k:'fouled',w:pressure*1.1+0.5},{k:'dispossessed',w:pressure*1.4+(1-q)*1.8},{k:'shielded_out',w:0.6+(1-q)}]);
  } else if(intent==='through'||intent==='onetwo'){
    const ps=sk('passaggio')*0.7+sk('mentalità')*0.3; q=qOf(ps);
    exec=intent==='onetwo'?wpick([{k:'give_and_go',w:3},{k:'wall_pass',w:2}]):wpick([{k:'through_split',w:2+sk('passaggio')*0.03},{k:'through_lofted',w:1.5},{k:'through_disguised',w:1+sk('tecnica')*0.03}]);
    outcome=wpick([{k:'assist',w:q*3.4},{k:'chance',w:q*2.2},{k:'intercepted',w:pressure*1.4+(1-q)*1.8},{k:'offside',w:0.8+(intent==='through'?0.8:0)},{k:'overhit',w:(1-q)*1.6}]);
  } else if(intent==='progression'||intent==='run'){
    const pr=sk('velocità')*0.5+sk('fisico')*0.25+sk('dribbling')*0.25; q=qOf(pr);
    exec=wpick([{k:'carry_drive',w:2+sk('velocità')*0.03},{k:'burst',w:1.5+sk('fisico')*0.03},{k:'cut_inside',w:1.5+sk('tecnica')*0.03}]);
    outcome=wpick([{k:'advance',w:q*3.4},{k:'win_freekick',w:pressure*0.9},{k:'stopped',w:pressure*1.3+(1-q)*1.6},{k:'lost',w:(1-q)*1.4}]);
  } else if(intent==='intercept'||intent==='recover'||intent==='anticipate'){
    const df=sk('posizionamento')*0.55+sk('mentalità')*0.25+sk('velocità')*0.2; q=qOf(df);
    exec=wpick([{k:'step_in',w:2+sk('posizionamento')*0.03},{k:'slide',w:1.2+sk('fisico')*0.03},{k:'shield_recover',w:1.2}]);
    outcome=wpick([{k:'ball_won',w:q*3.6},{k:'foul',w:(1-q)*1.4+0.4},{k:'missed',w:(1-q)*1.8},{k:'deflected_out',w:0.8}]);
  } else if(intent==='header'){
    const hd=sk('fisico')*0.4+sk('posizionamento')*0.35+sk('tiro')*0.25; q=qOf(hd+clamp((x-82)*0.45,-13,5));/* [7.58.0 PHASE 3] FATTORE DISTANZA: incornare da fuori area rende molto meno di uno stacco sottoporta */
    exec=wpick([{k:'header_near_post',w:2.5+sk('posizionamento')*0.03},{k:'header_far_post',w:2+sk('fisico')*0.03},{k:'header_diving',w:1.2+sk('mentalità')*0.02}]);
    outcome=wpick([{k:'goal',w:q*3.0},{k:'saved',w:1.4+(1-q)*1.6},{k:'blocked',w:pressure*1.2},{k:'wide',w:(1-q)*2.4}]);
  } else if(intent==='penalty'){
    const pk=sk('tiro')*0.5+sk('mentalità')*0.5; q=qOf(pk);
    exec=wpick([{k:'pen_side',w:3+sk('tiro')*0.02},{k:'pen_power',w:2.5+sk('tiro')*0.03},{k:'pen_panenka',w:0.5+sk('tecnica')*0.02+(pressure<=1?0.6:0)}]);
    outcome=wpick([{k:'goal',w:q*4.2},{k:'saved',w:1.0+(1-q)*1.8},{k:'post',w:0.4+(q>0.6?0.3:0)},{k:'wide',w:(1-q)*1.6}]);
  } else if(intent==='freekick'){
    const fk=sk('tiro')*0.5+sk('tecnica')*0.5; q=qOf(fk);
    exec=wpick([{k:'fk_curled',w:2.5+sk('tecnica')*0.035},{k:'fk_power',w:2+sk('tiro')*0.03},{k:'fk_placed',w:1.5+sk('mentalità')*0.02}]);
    outcome=wpick([{k:'goal',w:q*3.0},{k:'saved',w:1.4+(1-q)*1.6},{k:'wall_blocked',w:1.2+pressure*0.6},{k:'wide',w:(1-q)*2.2+(windy?0.8:0)}]);
  } else {
    const g=sk('tecnica')*0.5+sk('mentalità')*0.5; q=qOf(g);
    exec=wpick([{k:'simple',w:3},{k:'safe',w:2}]);
    outcome=wpick([{k:'retain',w:q*3},{k:'lost',w:(1-q)*2},{k:'progress',w:q*1.5}]);
  }
  return {intent,execution:exec,outcome,quality:+q.toFixed(2)};
}
// ============================================================================
// DEFENSIVE OUTCOME ENGINE (5.65.0) — un intervento difensivo NON deve più avere come esito di DEFAULT
//   il rinvio lungo di 70-80m verso la porta avversaria (effetto "ping-pong"). Data la situazione
//   (successo, posizione sul campo, pressione avversaria, attributi tecnici, piede), sceglie in modo
//   DETERMINISTICO (seed) e PESATO uno tra molti esiti realistici, ognuno con un DESCRITTORE di
//   traiettoria in coordinate di gioco (0..100) che il render-loop mappa su posizioni reali/vive.
//   I rinvii lunghi ('safe_clear') restano possibili ma diventano ECCEZIONALI: peso basso, salgono
//   solo sotto forte pressione o con scarsa compostezza, vanno LARGHI sulla fascia (mai verso la porta
//   avversaria) e sono capati ben prima dell'area offensiva. Puro/node-testabile → gate-safe.
//   ctx: {success, x, y, pressure, attrs, foot, seed}. Ritorna {kind, poss, dx, wide, side,
//   seekMate, toTouch, toGoalLine, arcH, arcDur}.
// ============================================================================
function resolveDefensiveOutcome(ctx){
  ctx=ctx||{}; const a=ctx.attrs||{};
  const sk=(k,d)=>clamp(a[k]!=null?a[k]:(d==null?60:d),1,99);
  const x=clamp(ctx.x!=null?ctx.x:35,0,100), y=clamp(ctx.y!=null?ctx.y:50,0,100);
  const pressure=clamp(ctx.pressure!=null?ctx.pressure:1,0,5);
  const success=ctx.success!==false; // default: intervento riuscito
  let s=(Math.abs(ctx.seed!=null?ctx.seed:987654321)>>>0)||1;
  const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
  const wpick=(opts)=>{const f=opts.filter(o=>o.w>0);const tot=f.reduce((y,o)=>y+o.w,0)||1;let r=rnd()*tot;for(const o of f){r-=o.w;if(r<=0)return o.k;}return f.length?f[f.length-1].k:'contest_nearby';};
  // compostezza/lucidità nel gestire la palla sotto pressione → più alta = tiene/passa; più bassa = spazza
  const comp=sk('mentalità')*0.45+sk('tecnica')*0.3+sk('passaggio')*0.25;
  const posn=sk('posizionamento'), pas=sk('passaggio'), pace=sk('velocità'), phys=sk('fisico');
  const deep=x<26, mid=x>=26&&x<54, high=x>=54;
  const nearTouch=(y<18||y>82);
  const toward=(y<=50)?-1:1; // fascia più vicina (segno in coord di gioco: <=50 verso 0, altrimenti verso 100)
  const pressHi=pressure>=3, pressMed=pressure===2, pressLo=pressure<=1;
  let kind;
  if(success){
    kind=wpick([
      // possesso mantenuto — favoriti da compostezza/tecnica, bassa pressione, posizione avanzata
      {k:'intercept_keep', w: 2.2 + sk('tecnica')*0.03 + (pressLo?2.2:0) + (high?1.6:(pressMed?0.4:0))},
      {k:'tackle_win',     w: 1.8 + phys*0.025 + posn*0.02 + (pressMed?1.0:0)},
      {k:'pass_start',     w: 1.4 + pas*0.045 + (pressLo?1.4:(pressMed?0.7:0)) + (mid?1.0:0)},
      {k:'counter',        w: 0.8 + pace*0.03 + (pressMed?1.0:0) + ((mid||high)?0.8:0) - (deep&&pressHi?1.5:0)},
      // respinte — corta è la norma; la spazzata lunga è ECCEZIONALE (peso basso, sale solo sotto pressione/scarsa compostezza)
      {k:'short_clear',    w: 1.2 + (pressMed?1.4:0) + (deep?1.2:0) + Math.max(0,60-comp)*0.02},
      {k:'safe_clear',     w: 0.3 + (pressHi?3.2:0) + (deep&&pressHi?1.8:0) + Math.max(0,52-comp)*0.05},
      // palla che esce — rimessa (solo vicino alla linea laterale) / angolo concesso (solo in area, sotto pressione)
      {k:'throw_in',       w: nearTouch?(1.4+(pressMed?0.8:0)+(pressHi?1.4:0)):0},
      {k:'corner_conceded',w: deep?(pressHi?1.4:0.3):0},
    ]);
  } else {
    kind=wpick([
      {k:'beaten',         w: 2.0 + pressure*0.5},        // saltato/superato: l'avversario tiene palla lì vicino
      {k:'loose_second',   w: 1.6 + (pressMed?0.6:0)},    // seconda palla contendibile
      {k:'short_clear',    w: 1.0 + Math.max(0,55-comp)*0.02}, // respinta affrettata ma corta
      {k:'safe_clear',     w: 0.4 + (pressHi?2.0:0)},     // spazzata disperata (eccezionale)
      {k:'throw_in',       w: nearTouch?1.2:0},
      {k:'corner_conceded',w: deep?(pressHi?1.2:0.3):0},
    ]);
  }
  // DESCRITTORE di traiettoria (hint in spazio di gioco; il render-loop risolve le coord VIVE):
  //   dx = avanzamento in game-x (segnato); wide = frazione di spinta verso la fascia più vicina (0..1);
  //   seekMate = 'short'|'forward'|null (aggancia un compagno libero reale); arcH in unità mondo, arcDur in s.
  const D={
    intercept_keep:  {poss:'keep',    dx:+3,  wide:0.12, seekMate:null,      arcH:0.5, arcDur:0.34},
    tackle_win:      {poss:'keep',    dx:+2,  wide:0.10, seekMate:null,      arcH:0.45,arcDur:0.32},
    pass_start:      {poss:'keep',    dx:+8,  wide:0.20, seekMate:'short',   arcH:1.1, arcDur:0.50},
    counter:         {poss:'keep',    dx:+20, wide:0.18, seekMate:'forward', arcH:1.4, arcDur:0.60},
    short_clear:     {poss:'contest', dx:+11, wide:0.32, seekMate:null,      arcH:1.6, arcDur:0.50},
    safe_clear:      {poss:'contest', dx:+22, wide:0.62, seekMate:null,      arcH:2.6+Math.min(pressure,3)*0.4, arcDur:0.60},
    throw_in:        {poss:'lose',    dx:+2,  wide:1.0,  seekMate:null, toTouch:true,    arcH:0.9, arcDur:0.45},
    corner_conceded: {poss:'lose',    dx:-2,  wide:0.70, seekMate:null, toGoalLine:true, arcH:1.4, arcDur:0.50},
    beaten:          {poss:'lose',    dx:-5,  wide:0.15, seekMate:null,      arcH:0.5, arcDur:0.34},
    loose_second:    {poss:'contest', dx:+2,  wide:0.25, seekMate:null,      arcH:0.9, arcDur:0.40},
    contest_nearby:  {poss:'contest', dx:+1,  wide:0.20, seekMate:null,      arcH:0.7, arcDur:0.36},
  };
  return Object.assign({kind,side:toward}, D[kind]||D.contest_nearby);
}
// ENGINE Fase 3 (Intent display): le conclusioni non devono più far SCEGLIERE l'esecuzione (testa/piede/
//   tecnica) — quella la decide il motore (decideExecution) in base alla palla e al contesto. Questo
//   transformer riscrive SOLO l'etichetta mostrata (display), lasciando intatta act.label reale usata da
//   deriveHL e dal gate. Risultato: il giocatore sceglie un INTENTO/stile di rischio, non un'animazione.
function intentLabel(lbl){
  if(!lbl)return lbl; const l=lbl.toLowerCase();
  /* [giro 419 PO-682 «avevo scelto calcio potente ma ha fatto un colpo di testa», codice 003] Il tasto «✈️ Testa di potenza» si
     mostrava «💥 Conclusione potente»: «testa di» non e' «di testa», la regola delle teste non lo prendeva e vinceva quella della
     potenza. Misurato sulle 545 etichette del sorgente: 29 azioni aeree, 4 mostrate come un tiro di piede (Testa di potenza · Testa
     potente angolato → Conclusione potente; Testa piazzata all'angolo → Conclusione precisa; Testa al volo → Conclusione di prima)
     e 5 passaggi o interventi di testa mostrati come «Attacca il pallone». Ora un'azione aerea dice sempre «di testa» (con lo stile),
     e una sponda, un passaggio o un intervento difensivo di testa resta col suo testo. Solo l'etichetta mostrata: act.label, deriveHL
     e il gate non cambiano. Rosso window.__CPM_NO_G419. */
  if(!(typeof window!=='undefined'&&window.__CPM_NO_G419)&&/\btesta\b|incornat|\bstacco\b|spizzat/.test(l)){
    if(/compagn|smista|indirizz|sponda|difensiv/.test(l))return lbl;
    if(/profondit/.test(l))return "✈️ Colpo di testa in profondità";
    if(/in corsa|tuffo|piombo/.test(l))return "✈️ Colpo di testa in corsa";/* deriveHL: header_diving. Prima di «potente»: nella stessa scena del motore «Stacco in corsa potente» e «Testa di potenza» diventavano due «Colpo di testa potente» e lo scarto dei doppioni riportava la seconda al testo di prima */
    if(/potenza|potente|dominante|decis/.test(l))return "✈️ Colpo di testa potente";
    if(/piazzat|angolat|mirat|precis|angolo/.test(l))return "🎯 Colpo di testa piazzato";
    if(/al volo/.test(l))return "✈️ Colpo di testa al volo";
    if(/primo palo|palo corto/.test(l))return "✈️ Colpo di testa sul primo palo";
    if(/secondo palo|palo lontano/.test(l))return "✈️ Colpo di testa sul secondo palo";
    return "✈️ Colpo di testa";}
  if(/colpo di testa|stacco di testa|\bdi testa\b|incornata|\bstacco\b|spizzata/.test(l))return "✈️ Attacca il pallone";/* [7.404.0 collaudo PO gi115 «Attacca il pallone non e' una giocata aerea!»] la parola nuda `tacco` — messa per coprire «stacco», che pero' e' gia' coperto da \bstacco\b — catturava anche il TACCO (colpo di classe rasoterra): «Tacco in porta» diventava un'incornata. Il tacco tiene la sua etichetta, che dice gia' tutto. */
  if(/rovesciata|sforbiciata/.test(l))return "🤸 Giocata acrobatica";
  if(/pallonett|cucchiaio|scavetto|scavin|panenka/.test(l))return "🪄 Scavetto sul portiere";
  if(/potenza|potente|botta|collo pieno|bomba|stoccat/.test(l))return "💥 Conclusione potente";
  if(/a giro|a rientrare|curv|incrociat/.test(l)&&/tiro|destro|sinistro|conclus|punizione|piazzat/.test(l))return "🎯 Cerca l'angolo";
  if(/rasoterra|piazzat|angolat|preciso|basso/.test(l)&&/tiro|destro|sinistro|deviaz|conclus|piazzat|angolat/.test(l))return "🎯 Conclusione precisa";
  if((/di prima|prima intenzione|al volo|vol[eé]e|deviazione|istintiv/.test(l))&&!/lanci|rilanci|cambio|scarico|scarica|passaggi|filtrant|imbucat|assist|sponda|servizio|verticale|cross|traversone|possesso|triangol|controlla|conserva|smist/.test(l))return "⚡ Conclusione di prima";// 5.43.17: "di prima" diventa CONCLUSIONE solo per i TIRI — un "Lancio/Cambio/Scarico ... di prima" è un PASSAGGIO, non un tiro. 6.50.0: verbi lancia/rilancia/scarica + controlla/conserva/smista (un "Controlla al volo e lancia" in propria metà NON è un tiro → posizione/azione coerenti)
  return lbl; // passaggi/dribbling/sponde/cross/difensivo restano invariati
}
// ENGINE Fase 3 (Intent nel titolo): l'intro dell'highlight deve dire l'INTENZIONE ("Tentativo di tiro"),
//   non l'esecuzione ("Stop e tiro", "Girata e tiro"). Riscrive SOLO il titolo mostrato quando descrive
//   un'esecuzione; i titoli di scena ("Solo davanti al portiere", "Contropiede") restano. sit.text intatto.
const INTENT_TITLE={penalty:"🎯 Tentativo dal dischetto",freekick:"🎯 Tentativo su punizione",recover:"🛡️ Tentativo di recupero palla",anticipate:"🛡️ Tentativo di anticipo",intercept:"🛡️ Tentativo di intercetto",cross:"↗️ Tentativo di cross",through:"🎯 Tentativo di filtrante",dribble:"🌀 Tentativo di dribbling",onetwo:"🤝 Tentativo di uno-due",insertion:"✈️ Tentativo di inserimento in area",shot:"⚡ Tentativo di tiro",progression:"🏃 Tentativo di progressione",switch:"🔀 Tentativo di cambio gioco"};
// scoreDiff = gol squadra dell'eroe − gol avversari (>0 in vantaggio, <0 sotto). Se assente, niente check stato.
function intentTitle(text,intent,scoreDiff){
  const t=(text||"").toLowerCase();
  const intentT=(intent&&INTENT_TITLE[intent])||"⚡ Tentativo di conclusione";
  // 1) titoli con parole d'ESECUZIONE → intento
  const execy=/tiro|girata|giraton|stop e|colpo di testa|rovesciat|sforbiciat|incornata|\bcross\b|corner|\bteso\b|pallonett|cucchiaio|vol[eé]e|stacco|conclusione|\bdestro\b|\bsinistro\b|esterno|piazzat|rasoterra|a giro|bomba|stoccat|deviazion|\btacco\b|lancio|millimetr|hocus|\bchip\b|filtrante|di prima/.test(t);
  if(execy)return intentT;
  // 2) titoli che ASSUMONO uno STATO PARTITA incoerente col punteggio reale → intento (niente bugie sul risultato)
  if(scoreDiff!=null&&stateIncoherent(t,scoreDiff))return intentT;
  return text; // titoli di scena coerenti restano
}
// true se il testo assume uno stato (sotto/rimonta o in vantaggio) che CONTRADDICE il punteggio reale
function stateIncoherent(t,scoreDiff){
  const losing=/sotto|rimonta|speranza|ci crediamo|svantaggio|riaprire|accorci|disperazione|\b0 ?- ?[1-9]\b/.test(t);
  const winning=/in vantaggio|gestisci|amministra|chiude la partita|raddoppia il vantaggio/.test(t);
  return (losing&&scoreDiff>=0)||(winning&&scoreDiff<=0);
}
// intro: vuota se assume uno stato incoerente (così non mostra una narrazione falsa)
function intentIntro(intro,scoreDiff){
  if(!intro)return intro;
  if(scoreDiff!=null&&stateIncoherent((intro||"").toLowerCase(),scoreDiff))return "";
  return intro;
}
/* [giro 419 PO-682] il nome della giocata nei riquadri DOPO la scelta («La giocata», esito, in corso) leggeva l'etichetta dei dati
   («✈️ Testa di potenza»), il tasto quella mostrata: per un colpo di testa le due ora coincidono («✈️ Colpo di testa potente»). Le altre
   azioni restano col testo dei dati, come prima. Rosso window.__CPM_NO_G419. */
function giocataMostrata419(lbl){
  if(!lbl||(typeof window!=='undefined'&&window.__CPM_NO_G419))return lbl;
  const m=intentLabel(lbl);return /di testa/i.test(m)?m:lbl;
}
// FIX azioni duplicate: se il transform produce un'etichetta già usata da un'azione PRECEDENTE della stessa
//   lista, mantieni l'etichetta ORIGINALE (distinta) — niente più due "Conclusione di prima" identiche.
function intentLabelDedup(lbl,idx,arr){
  const l=intentLabel(lbl);
  if(arr)for(let j=0;j<idx;j++){if(arr[j]&&intentLabel(arr[j].label)===l)return lbl;}
  return l;
}
// ── [5.77.0 MOT-1] MICRO-SIMULATORE DI SFONDO ────────────────────────────────────
//   La partita ATTORNO all'eroe è simulata, non un roll fisso: per ogni minuto di clock ogni squadra ha
//   una probabilità di GOL derivata da prestigio, OVR dell'eroe, momentum e possesso (finalmente ATTUATORI
//   del gioco, non widget — MOT-2). PURO e SEEDATO per (partita, minuto): stessa partita → stessi eventi.
//   Sostituisce le due voci-gol a peso fisso della cronaca (~0,02 gol/partita: 1 gol BG ogni ~20 match)
//   e il dead-code oppGoalProb. Tarature: ~0,85 gol compagni + ~0,95 gol avversari a prestigio pari su 90'
//   (il resto lo fa l'eroe negli highlight); forte scala col divario di prestigio (±55%) e col momentum (±35%).
function bgMicroTick(ctx){
  const r=seededRng((((ctx.seed>>>0)||1)+ctx.min*2654435761)>>>0);
  const diff=clamp(((ctx.homePrestige||65)-(ctx.oppPrestige||65))/30,-1,1);
  const momF=((ctx.momentum||50)-50)/50, posF=((ctx.possession||50)-50)/50;
  const ovrF=clamp(((ctx.heroOvr||65)-65)/120,-0.15,0.30);
  // [5.93.0 FIX PO «dominanza assoluta»] l'OVR dell'eroe non domina più ENTRAMBE le λ: un bomber
  //   alza i gol dei compagni (0.5→0.35, segna già lui) e soprattutto NON svuota la difesa avversaria
  //   (0.3→0.10); momentum sul lato difensivo 0.35→0.25 e floor gA 0.002→0.0045 (≥~0.4 gol subiti/match
  //   anche nel dominio totale) → niente più stagioni 61-11 con +26 sulla seconda.
  let gH=clamp(0.0082*(1+diff*0.55+momF*0.35+posF*0.20+ovrF*0.35),0.002,0.030);/* [6.83.0] 0.0095→0.0088 · [6.87.0 collaudo PO «ancora di più»] →0.0082: meno gol ambientali, dentro la baseline bg-microsim (0.5–1.3) */
  let gA=clamp(0.0130*(1-diff*0.55-momF*0.25-posF*0.20-ovrF*0.10),0.0045,0.030);/* [6.78.0] 0.0105→0.0112 · [6.83.0] →0.0122 · [6.87.0] →0.0130: gli avversari pungono, dentro la baseline bg-microsim (0.6–1.4) */
  // [6.54.0 collaudo PO «5 a 0 alla Francia, un po' squilibrato»] GESTIONE DEL VANTAGGIO: con un margine ampio
  //   la squadra in netto vantaggio segna MENO (turnover, cali d'intensità, amministrazione) → meno blowout
  //   5-0/6-0. Simmetrico: vale per il lato che è avanti. Retro-compatibile (lead assente ⇒ nessun effetto,
  //   baseline bg-microsim invariata). Damper per il SOLO leader (nessun gonfiaggio artificiale delle rimonte).
  const _lead=ctx.lead||0,_aLead=Math.abs(_lead);
  const _leadDamp=_aLead>=4?0.18:_aLead>=3?0.32:_aLead>=2?0.55:1;/* [6.80.0] · [6.83.0] · [6.87.0 collaudo PO «ancora di più»] →0.55/0.32/0.18: chi è avanti amministra davvero */
  if(_lead>0)gH*=_leadDamp; else if(_lead<0)gA*=_leadDamp;
  const _gHe=ctx.oppRed?gH*1.10:gH,_gAe=ctx.oppRed?gA*0.72:gA;/* [6.0.0 MP-5] l'uomo in meno pesa davvero */
  const roll=r();
  if(roll<_gHe)return{side:"home"};
  if(roll<_gHe+_gAe)return{side:"away"};
  return null;
}
if(typeof window!=='undefined'){try{window.__CPM_PARATA_C=ParataBus3D;}catch(_e469){}window.__CPM_DRAFTNOTE=draftBugNote;/* [7.462.0] il taccuino automatico e' una funzione PURA di uno snapshot: esposta per poterlo far girare da una sonda sulle scene VERE e misurare quanto spesso le sue righe scattano su gioco sano — una soglia si giudica sulla distribuzione, non a naso (il 7.408 l'aveva abbassata a 1,2u su un'ipotesi, e da allora ogni nota del PO nasce con una riga-camera attaccata). */window.buildHLTimeline=buildHLTimeline;window.validateHLTimeline=validateHLTimeline;window.resolveTimeline=resolveTimeline;window.decideExecution=decideExecution;window.resolveDefensiveOutcome=resolveDefensiveOutcome;window.bgMicroTick=bgMicroTick;window.intentLabel=intentLabel;window.deriveIntent=deriveIntent;window.deriveHL=deriveHL;/* [7.1.2] esposto per l'audit massivo situations↔3D */window.__CPM_SITS=SITUATIONS;window.hlBallState=hlBallState;window.filterSitActions=filterSitActions;window.hlOverlay=hlOverlay;/* [7.217.0] esposto per la probe di coerenza legno colpito ⟺ legno detto */window.__CPM_MISS_TX=_MISS_TX;window.__CPM_BAR_TX=_BAR_TX;window.__CPM_BG=BG_MATCH;/* B: cronaca BG per il check bg-coherence del gate */window.generateLocalPressAnalysis=generateLocalPressAnalysis;/* [7.277.0] esposta per la probe di stabilita' della rassegna stampa */window.buildSeasonCarry=buildSeasonCarry;window.leagueGoalsOf=leagueGoalsOf;window.euroSeasonGoalsOf=euroSeasonGoalsOf;window.euroSeasonAssistsOf=euroSeasonAssistsOf;/* [7.538.0] esposti per il guardiano della classifica europea */window.generateSeasonAwards=generateSeasonAwards;/* [7.336.0] esposti per il guardiano primavera-awards-test (travaso per lega + premi europei top-flight) */window.ritiroPlan=ritiroPlan;window.ritiroHierarchyVerdict=ritiroHierarchyVerdict;window.ritiroFriendlies=ritiroFriendlies;/* [7.337.0] esposti per il guardiano ritiro2-test */window.refuseEcho=refuseEcho;/* [7.338.0] esposto per il guardiano refuse-echo-test */window.draftBugNote=draftBugNote;/* [7.339.0] esposto per il guardiano della bozza automatica */window.VITA_EVENTS=VITA_EVENTS;window.pickVitaEvent=pickVitaEvent;window.markVitaEvent=markVitaEvent;/* [7.412.0] esposti per il guardiano della varieta' vita-variety-test */}
// ── LMQP-1 (Phase 2 / M2 — EVENT + TIMELINE LAYER) ──────────────────────────────
//   Bus eventi OSSERVABILE del Live Match: registra la SEQUENZA reale dei beat di un highlight
//   (HighlightForced · ActionResolved · HighlightAdvance · MatchStart …) in un ring buffer leggibile
//   via probe window.__CPM_TIMELINE. È la sorgente di verità per i futuri validator Semantic/Narrative
//   e per il Replay Engine (LIVE_MATCH_QA_SPEC cap. 3.4/3.5). Principio LMQP "Observable System".
//   SICURO/opt-in: solo push su array + try/catch, nessuna mutazione di stato React né del render-loop
//   → impatto ZERO su golden/determinism (gate-safe). Bounded (ring) → nessun leak di memoria.
const MATCH_TL=[]; const MATCH_TL_MAX=500;
function cpmEmit(type,payload){try{const e={t:+performance.now().toFixed(1),type:type};if(payload)for(const k in payload)e[k]=payload[k];MATCH_TL.push(e);if(MATCH_TL.length>MATCH_TL_MAX)MATCH_TL.shift();try{AudioMgr.event(e);}catch(_a){}/* [7.62.0 AUDIO] fan-out non invasivo: ogni evento narrativo (ActionResolved/CoherenceCheck/HighlightForced/GalaCue…) al dispatcher audio (no-op sotto test) */}catch(_e){}}
function cpmTimelineReset(){try{MATCH_TL.length=0;}catch(_e){}}
if(typeof window!=='undefined'){window.__CPM_TIMELINE=function(){try{return MATCH_TL.slice();}catch(_e){return[];}};window.__CPM_TIMELINE_RESET=cpmTimelineReset;}
/* [7.496.0 F1b MATCH EXPERIENCE — IL REGISTRO DEGLI EVENTI, INERTE PER SCELTA]
   L'audit ha misurato che la partita non ha un modello di eventi: ha QUATTRO generatori che raccontano la
   stessa partita senza consultarsi — il roll dei gol (`bgMicroTick`, che restituisce solo {side}), la
   tabella della cronaca (188 righe, di cui 56 portano le STATISTICHE dentro il testo e 188 dichiarano
   dove va il pallone), la griglia oraria degli highlight, e la tabella delle SITUATIONS. E quattro
   rappresentazioni parallele di «cosa e' successo»: `MATCH_TL` (osservatore per i test), `matchEvents`
   (lista del tabellino), il feed della cronaca, `mStats`.
   Questo registro NON e' ancora la sorgente di verita': e' un LIBRO MASTRO che sta accanto e prende nota,
   perche' prima di invertire il verso (F3) serve sapere DI QUANTO le quattro versioni divergono oggi. Un
   rimedio senza il numero di partenza non si puo' ri-misurare.
   Inerte per costruzione: nessuno lo legge dentro il gioco, solo push in un anello dentro try/catch —
   stessa forma di `cpmEmit`, quindi gate-safe (nessun effetto su stato, render, firma golden).
   PROVA DEL ROSSO: `__CPM_NOEV` spegne la registrazione → il guardiano deve diventare CIECO, che e' il
   modo in cui una sonda di misura dimostra di leggere davvero cio' che dice di leggere. */
const MATCH_EV=[]; const MATCH_EV_MAX=400;
function cpmEv(type,payload){if(typeof window!=='undefined'&&window.__CPM_NOEV)return;try{const e={ev:type,ts:Date.now()};/* [7.717 strumentazione] il TIMESTAMP su ogni voce del registro: il banco dell'accordo copione<->ombra allineava per minuto (5-8 righe confrontabili a partita) — per timestamp il campione decuplica */if(payload)for(const k in payload)e[k]=payload[k];MATCH_EV.push(e);if(MATCH_EV.length>MATCH_EV_MAX)MATCH_EV.shift();}catch(_e){}}
function cpmEvReset(){try{MATCH_EV.length=0;}catch(_e){}}
if(typeof window!=='undefined'){window.__CPM_EV=function(){try{return MATCH_EV.slice();}catch(_e){return[];}};window.__CPM_EV_RESET=cpmEvReset;}
/* [7.471.0 codice 007] TIMBRO CONDIVISO DELLO STACCO NERO. `setCutFx` e' uno stato di LiveMatch e il
   renderer non lo vede; ma per sapere se un teletrasporto di camera e' MASCHERATO bisogna sapere se un
   nero e' vivo in questo istante. Un solo numero condiviso, scritto dall'effetto che gia' segue `cutFx`
   e letto dal render-loop: nessun prop nuovo su un componente che ne ha gia' quaranta. */
const _CUT471={at:-1e9,dur:0};
if(typeof window!=='undefined'){window.__CPM_CUTLIVE=function(){try{return (performance.now()-_CUT471.at)<Math.max(300,_CUT471.dur||0);}catch(_e){return false;}};}/* [7.504.0] test-only: «c'e' un nero vivo?» — lo stesso criterio con cui il render-loop decide se uno snap e' mascherato (7.471). Serve ai check che misurano salti di camera: un salto DENTRO lo stacco e' regia TV voluta, non un difetto */
