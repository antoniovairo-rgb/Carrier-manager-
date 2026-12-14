/* ========================================================================
 * KORWARD ELITE — frammento n° 16  (dei 21, numerati da 00 a 20)
 * src/16-scene-3d-cerimonie.jsx
 *
 * SCENE 3D · CERIMONIE · FINE STAGIONE
 *
 * ProTransitionScreen, InterviewStage3D, PresentationStage3D, ParataBus3D,
 * GalaStage3D, SeasonAwardsScreen, SeasonEndScreen e ClubPresentationScreen.
 *
 * ----------------------------------------------------------------------
 * RIGHE DELL'ORIGINALE: 24672-27154   ·   2483 righe di 41427
 * La prima riga dopo questa intestazione è la riga 24672 di CARRIER-MANAGER-AV.html.
 * CONVERSIONE: riga N di questo file  =  riga N + 24649 del file generato.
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
   PRO TRANSITION SCREEN  (U18 → professionismo)
======================================== */
function ProTransitionScreen({player,onChoose}){
  const _dk=window.innerWidth>=640;
  const{offers,forced,perf}=React.useMemo(()=>generateProContracts(player),[player.name,player.season,player.club?.id,player.u18Seasons,player.ovr,player.hasAgent,player.squadRole]);/* [7.262.0] doppia rete: il seed rende le offerte stabili anche dopo un reload, il memo evita di rigenerarle a ogni render */
  const u18S=player.u18Seasons||0;
  const _n85=(typeof window!=="undefined"&&window.__CPM_NO_PICCOLI85)?u18S+1:Math.min(2,Math.max(1,u18S));/* [giro 85 bassa] u18Seasons e' GIA' incrementato alla chiusura (1 dopo la prima stagione): la barra contava una stagione in piu' («2 di 2» dopo una sola). Rosso __CPM_NO_PICCOLI85 */
  const[selIdx,setSelIdx]=useState(0);
  useEffect(()=>{
    const h=e=>{
      if(_scrive386(e))return;/* [7.386.0] chi scrive tiene la tastiera */
      if(e.key==="ArrowDown"||e.key==="ArrowRight"){e.preventDefault();setSelIdx(i=>Math.min(offers.length-1,i+1));return;}
      if(e.key==="ArrowUp"||e.key==="ArrowLeft"){e.preventDefault();setSelIdx(i=>Math.max(0,i-1));return;}
      if(e.key==="Enter"){e.preventDefault();if(offers[selIdx])onChoose(offers[selIdx]);return;}
      if(["1","2","3"].includes(e.key)){const i=parseInt(e.key)-1;if(offers[i])onChoose(offers[i]);}
    };
    window.addEventListener("keydown",h);return()=>window.removeEventListener("keydown",h);
  },[offers,selIdx,onChoose]);// eslint-disable-line
  return(
    <div className={piena114()/* [giro 114 G184-08] passaggio ai professionisti a schermata piena */} style={{width:"100%"}}>
      <div style={{textAlign:"center",marginBottom:14,paddingTop:6}}>
        {(()=>{const _lg=player.club?.lg||"Primavera 1";const _isP2=_lg==="Primavera 2";return(<><div style={{fontSize:44,marginBottom:6}}>{_isP2?"🥈":"🎓"}</div><h1 style={{fontSize:FS.title,fontWeight:900,margin:"0 0 4px",color:TH.text}}>Fine stagione {_lg}</h1><p style={{color:TH.muted,fontSize:FS.small,margin:0}}>Stagione {player.season||(u18S+1)} completata</p></>);})()}
      </div>
      {/* Primavera awards */}
      {(()=>{const _aws=(player.primaveraAwards||[]).filter(a=>a.season===player.season);if(!_aws.length)return null;return(<div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:10,justifyContent:"center"}}>{_aws.map((a,i)=><span key={i} style={{fontSize:FS.caption,padding:"4px 10px",borderRadius:RAD.md,background:_no108("03")?(a.type==="campione_primavera"?"#fef9c3":"#eff6ff"):(a.type==="campione_primavera"?TH.bgAmber:TH.bgBlue),color:_no108("03")?(a.type==="campione_primavera"?"#92400e":TH.primary):(a.type==="campione_primavera"?TH.txAmber:TH.txBlue),fontWeight:700,border:`1px solid ${_no108("03")?(a.type==="campione_primavera"?"#fde68a":"#bfdbfe"):(a.type==="campione_primavera"?TH.bdAmber:TH.bdBlue)}`}}>{a.type==="campione_primavera"?`🏆 Campione ${a.league}`:`⚽ Capocannoniere ${a.league} (${a.goals} gol)`}</span>)}</div>);})()}
      {/* Player status card */}
      <Card style={{marginBottom:12,padding:"12px 14px"}} bg={_no108("03")?(forced?"#fff1f2":"#eff6ff"):(forced?TH.bgRed:TINTE.sup)} border={_no108("03")?(forced?"#fecaca":"#bfdbfe"):(forced?TH.bdRed:TINTE.bordo)}>
        <div style={{display:"flex",gap:10,alignItems:"center"}}>
          <Figurina tipo="giocatore" chiave={(player&&player.name)||"eroe"} larg={33}/>
          <div style={{flex:1}}>
            <div style={{fontWeight:800,fontSize:FS.body,color:TH.text}}>{player.name} · OVR {player.ovr}</div>
            <div style={{fontSize:FS.caption,color:TH.muted}}>Età {player.age} · {player.nation} · Piede {player.foot==="L"?"sinistro":"destro"}</div>
            <div style={{fontSize:FS.caption,color:TH.warning,marginTop:2}}>⚽ {player.goals} gol · 🎯 {player.assists} assist · {player.matches} presenze</div>
          </div>
          {/* [7.999.49 parte A] il conteggio delle stagioni Under 18 resta solo nella barra qui sotto */}
        </div>
        {forced&&<div style={{marginTop:10,padding:"8px 10px",background:TH.lossBg,borderRadius:RAD.sm,fontSize:FS.caption,color:TH.danger,fontWeight:600}}>{_g236()?"⚠️ Limite massimo raggiunto: non puoi restare in Primavera. Scegli il prossimo passo.":"⚠️ Limite massimo raggiunto: non puoi restare in Under 18. Scegli il prossimo passo."}</div>}
        {!forced&&u18S>=1&&<div style={{marginTop:8,fontSize:FS.caption,color:TH.warning,background:TH.bgAmber,padding:"6px 10px",borderRadius:RAD.xs}}>{(typeof window!=="undefined"&&window.__CPM_NO_PICCOLI85)?"⏳ Questa è la tua ultima stagione U18 disponibile.":(_g236()?"⏳ Se resti in Primavera, sarà la tua ultima stagione disponibile.":"⏳ Se resti in U18, sarà la tua ultima stagione disponibile.")}</div>}
      </Card>
      {/* Progress bar U18 */}
      <div style={{marginBottom:14}}>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:FS.caption,color:TH.muted,marginBottom:3}}>
          <span>{_g236()?"Stagioni in Primavera":"Stagioni Under 18"}: {_n85} di 2</span>{/* [giro 236 PO-430 G189-18 punto 6] un nome solo nella scheda: «Primavera» (PO-396: «U19» solo dove non entra) — rosso __CPM_NO_G236 */}
          <span style={{color:forced?TH.danger:(_no108("03")?TH.primary:TINTE.oro)}}>{forced?"Limite raggiunto":"Puoi ancora restare"}</span>
        </div>
        <div style={{height:6,background:(_no108("03")?"#e2e8f0":TH.track),borderRadius:RAD.pill,overflow:"hidden"}}>
          <div style={{height:"100%",width:`${_n85*50}%`,background:forced?(_no108("03")?"#ef4444":TINTE.rosso):TH.warning,borderRadius:RAD.pill,transition:"width .5s"}}/>
        </div>
      </div>
      {/* Offers */}
      <div style={{fontSize:FS.caption,color:TH.muted,textTransform:"uppercase",letterSpacing:1.5,marginBottom:8}}>Le tue opzioni</div>
      
      <div className="cpm-proto" style={_g114()?{flex:"1 0 auto"}:undefined}>
        {offers.map((o,oi)=>{const isSel=oi===selIdx;return(
          <Card key={o.id} style={{...(_g114()?{flex:"1 0 auto",display:"flex",flexDirection:"column",justifyContent:"center"}:{}),marginBottom:(typeof window!=='undefined'&&window.__CPM_NO_SPAZIO296)?8:0/* [giro 97 PO-299 D18] il margine si sommava al gap di .cpm-proto: 16,8 px fra due offerte. Lo spazio lo da' il gap (SP.box). Rosso __CPM_NO_SPAZIO296 */,padding:"12px 14px",outline:isSel?"2px solid "+(_no108("03")?TH.primary:TINTE.oro):"none",transition:"outline .1s"}}
          border={_no108("03")?(isSel?TH.primary:o.isMain?"#bfdbfe":o.isStayU18?"#fef9c3":TH.cardBorder):(isSel?TINTE.oro:o.isMain?TH.bdBlue:o.isStayU18?TH.bdAmber:TH.cardBorder)}
          bg={_no108("03")?(o.isMain?"#eff6ff":o.isStayU18?"#fefce8":TH.card):(o.isMain?TH.bgBlue:o.isStayU18?TH.bgAmber:TH.card)}>
          <div style={{display:"flex",gap:10,alignItems:"center"}}>
            <TeamBadge team={o.club||{col:"#888",col2:"#fff",n:"?"}} size={46}/>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontWeight:700,fontSize:FS.body,color:TH.text}}>{o.club?.n||o.club?.name}</div>
              {!(typeof window!=='undefined'&&window.__CPM_NO_LEGA196)&&(o.club?.lg)&&<div data-cpm="lega196" style={{fontSize:FS.caption,color:TH.text,fontWeight:FW.semibold,marginTop:1}}>{(o.club.nat?o.club.nat+" ":"")+o.club.lg+(o.isStayU18?" · giovanili":" · prima squadra")}</div>}{/* [7.999.114 collaudo PO-196 «non si capisce in che serie giocano le squadre offerenti»] la lega del club (gia' risolta per il primo contratto: Lega B per una Primavera 2) e la bandiera. Rosso __CPM_NO_LEGA196 */}
              <div style={{fontSize:FS.caption,color:o.isMain?(_no108("03")?TH.primary:TH.txBlue):o.isStayU18?TH.warning:TH.muted,fontWeight:600}}>{o.contractType}</div>
              {o.promessa910&&<div data-cpm="promessa910" style={{fontSize:FS.caption,color:TH.txGreen,fontWeight:FW.semibold}}>🤝 Promessa di gennaio mantenuta</div>}{/* [giro 910 · PO-625] */}
              <div style={{fontSize:FS.caption,color:TH.muted,marginTop:1}}>
                {o.role} · {o.wage?_fmtWageY133(o.wage)+"/anno"+(o.isStayU18?" (stipendio attuale)":""):"–"} · {o.duration} stagion{o.duration===1?"e":"i"}
              </div>
              <div style={{display:"flex",gap:5,marginTop:4,flexWrap:"wrap"}}>
                <span style={{fontSize:FS.caption,padding:"2px 6px",borderRadius:RAD.sm,background:_no108("03")?(o.moralBonus>=0?"#dcfce7":"#fee2e2"):(o.moralBonus>=0?TH.bgGreen:TH.bgRed),color:_no108("03")?(o.moralBonus>=0?TH.success:TH.danger):(o.moralBonus>=0?TH.txGreen:TH.txRed)}}>
                  Morale {o.moralBonus>=0?"+":""}{o.moralBonus}
                </span>
                <span style={{fontSize:FS.caption,padding:"2px 6px",borderRadius:RAD.sm,background:(_no108("03")?"#f3e8ff":TH.bgPurple),color:(_no108("03")?TH.accentText:TH.txPurple)}}>Crescita +{o.growthBonus}% nella prima stagione</span>
                {o.isLastChance&&<span style={{fontSize:FS.caption,padding:"2px 6px",borderRadius:RAD.sm,background:TH.bgAmber,color:TH.warning}}>{_g236()?"⚠️ Ultima stagione in Primavera":"⚠️ Ultima chance U18"}</span>}
                {o.isMain&&<span style={{fontSize:FS.caption,padding:"2px 6px",borderRadius:RAD.sm,background:TH.bgBlue,color:(_no108("03")?TH.brandText:TH.txBlue)}}>⭐ Consigliato: primo contratto col tuo club{(o.moralBonus||0)>=Math.max(...offers.map(x=>x.moralBonus||0))?" · morale più alto":""}</span>}{/* [7.999.49 parte A] il perché del consiglio, dai dati dell'offerta (morale davvero applicato alla scelta) */}
                {o.isNonConfirmed&&<span style={{fontSize:FS.caption,padding:"2px 6px",borderRadius:RAD.sm,background:TH.lossBg,color:TH.danger}}>❌ Non confermato</span>}
              </div>
            </div>
            <Btn onClick={()=>onChoose(o)} v={o.isMain?"primary":o.isStayU18?"secondary":"ghost"} style={{flexShrink:0,padding:"9px 12px",fontSize:FS.small}}>
              {o.isStayU18?"Resta →":"Accetta →"}
            </Btn>
          </div>
        </Card>
      );})}
      {!_g114()&&<div style={{fontSize:FS.caption,color:TH.faint,textAlign:"center",marginTop:10}}>Scegli con cura — questa decisione definirà la tua carriera professionale.</div>}
      </div>{/* end cpm-proto */}
      {_g114()&&<div style={{fontSize:FS.caption,color:TH.faint,textAlign:"center",marginTop:10}}>Scegli con cura — questa decisione definirà la tua carriera professionale.</div>}
    </div>
  );
}

/* ========================================
   CAREER PHASE + SEASON NARRATIVE HELPERS (Sprint 37)
======================================== */
/* [giro 155 B1, collaudo 177: «Trofeo d'Oro: vince chi ha 27 gol, 2° con 42»] il punteggio e' ovr*0,38+gol*1,1+assist*0,75+trofei
   (09-audio-scout, generateSeasonAwards) e il sottotitolo lo dice, ma la riga del podio non scriveva i trofei: l'ordine sembrava
   sbagliato. Ora la riga porta anche la bacheca. Rosso __CPM_NO_G155_B1. */
/* [giro 155 B10, collaudo 177: «CAMPIONI D'EUROPA!» e sotto «IN EUROPA! … qualificato in Coppa dei Campioni!»] il banner della
   qualificazione guardava solo la classifica. Con la coppa europea appena vinta non si festeggia l'«arrivo» in Europa: si dice che
   l'anno prossimo si difende il titolo (proposta del rapporto 140). Rosso __CPM_NO_G155_B10. */
function bannerEuropa155(euroChamp,small,nome,comp){
  if(euroChamp&&!_g155("B10"))return comp==="Coppa dei Campioni"
    ?{titolo:"🏆 E L'ANNO PROSSIMO SI DIFENDE IL TITOLO",riga:(nome||"La squadra")+" di nuovo in "+comp+".",piccola:false}
    :{titolo:"🏆 DI NUOVO IN EUROPA",riga:(nome||"La squadra")+" giocherà la "+comp+".",piccola:false};
  return {titolo:small?"🎉 IMPRESA STORICA! 🎉":"🎉 IN EUROPA! 🎉",riga:(nome||"")+" qualificato in "+comp+"!",piccola:!!small};}
/* [giro 155 D15, collaudo 177: «Sei uno dei giocatori su cui ho sempre potuto contare» dopo una stagione da 0 presenze; «Coppa
   alzata» con il mister che dice «Stagione discreta»] (1) la frase di fiducia («any», trustMin 80) ora pretende almeno 10
   presenze (minMatches); (2) la classificazione del mister conosce la Coppa nazionale, come quella del presidente. Rosso
   __CPM_NO_G155_D15. */
function classeMister155(o){const v=_g155("D15");
  return o.isChampion?"champion":o.euroChamp?"euro":o.isRelegated?"relegated":o.isPromoted?"promoted":(!v&&o.cupChamp)?"cup":o.top?"good":"survival";}
function poolMister155(res,trust,style,matches){const v=_g155("D15");
  return SEASON_END_COACH.filter(d=>(d.result===res||(d.result==="any"&&trust>=(d.trustMin||0)&&(v||(matches||0)>=(d.minMatches||0))))&&(!d.style||d.style===style)&&(v?d.result!=="cup":true));}
/* [giro 155 B8, collaudo 177: «Prima parte con il FC Clermont»] l'articolo davanti al nome di un club non si indovina (FC, CF,
   Real, Atletico…): la riga ora non ne usa. Rosso __CPM_NO_G155_B8. */
function etichettaPrimaParte155(n){const x=n||"club precedente";return _g155("B8")?"Prima parte con il "+x+":":"Prima parte: "+x+" —";}
function trofeiOro155(c){if(_g155("B1")||!c||!c.trofei)return "";return " · 🏆 "+c.trofei;}
/* [giro 517 PO-738 «Testo illeggibile»] la card della fase d'eta' nel riepilogo di fine stagione aveva fondo e bordo CHIARI scritti
   a mano (#f0fdf4…) sotto testi del tema scuro: citazione TH.text 1,03-1,08:1, sottotitolo TH.muted 2,3-2,4:1. Ora fondo, bordo e
   tinta del titolo vengono dalle varianti semantiche scure del tema unico (bgGreen/bdGreen/txGreen…, Fine carriera = superficie
   neutra): ogni testo >= 5,9:1. `col` resta il colore del DATO (la Home lo passa da semTesto945). Rosso __CPM_NO_G517. */
function _g517(){try{return !(typeof window!=='undefined'&&window.__CPM_NO_G517);}catch(_e){return true;}}
function _tinta517(ph,k){if(!_g517())return ph;const t={g:[TH.bgGreen,TH.bdGreen,TH.txGreen],b:[TH.bgBlue,TH.bdBlue,TH.txBlue],a:[TH.bgAmber,TH.bdAmber,TH.txAmber],p:[TH.bgPurple,TH.bdPurple,TH.txPurple],n:[TH.surface2,TH.border,TH.muted]}[k];
  return {...ph,bg:t[0],border:t[1],tx:t[2]};}
function getCareerPhase(age){
  if(age<=21)return _tinta517({label:"Giovane promessa",e:"🌱",desc:"Stai costruendo le basi. Il tuo meglio è ancora davanti.",col:"#16a34a",bg:"#f0fdf4",border:"#bbf7d0"},"g");
  if(age<=26)return _tinta517({label:(_g155("D10")?"Titolare affermato":"Anni della maturità")/* [giro 155 D10] «Titolare affermato» e' la FASE D'ETA' 22-26, non il ruolo: in Home accanto a «Riserva» nel Profilo sembrava una contraddizione. Rosso __CPM_NO_G155_D10 */,e:"⭐",desc:"Hai trovato la tua dimensione. Ora è il momento di importi.",col:"#2563eb",bg:"#eff6ff",border:"#bfdbfe"},"b");
  if(age<=30)return _tinta517({label:"Nel pieno della carriera"/* [7.999.49 parte A] «Forma» e' la condizione fisica: la fase d'eta' non la usa */,e:"🔥",desc:"Questo è il tuo picco. Ogni stagione conta doppio.",col:"#d97706",bg:"#fff7ed",border:"#fed7aa"},"a");
  if(age<=34)return _tinta517({label:"Veterano",e:"🎖️",desc:"L'esperienza vale oro. Guida i giovani con il tuo esempio.",col:"#7c3aed",bg:"#f5f3ff",border:"#ddd6fe"},"p");
  return _tinta517({label:"Fine carriera",e:"👟",desc:"Ogni partita potrebbe essere l'ultima. Goditi il momento.",col:"#64748b",bg:"#f8fafc",border:"#e2e8f0"},"n");
}
function getSeasonNarrative(goals,assists,matches,playerPos,numTeams,isChampion,isRelegated,extra){
  // extra: {coachStyle, clubPrestige, season, isPromoted, euroChamp, cupChamp}
  const e=extra||{};
  const isTop4=playerPos<=3;
  const isSurvival=playerPos>=numTeams-4&&playerPos<numTeams-3&&!isRelegated;
  if(isChampion&&goals>=20)return"Stagione da leggenda. Titolo, record gol e leadership — hai scritto la storia di questo club.";
  if(isChampion&&(goals>=15||assists>=12))return"Stagione da campione assoluto. Il titolo, i numeri, la presenza — hai avuto tutto. Questa si ricorda.";
  if(isChampion&&e.season>=5)return"Campione ancora. Con l'esperienza di questi anni non ci si accontenta — si vince. Ed è quello che hai fatto.";
  if(isChampion)return"Stagione da campione. Il trofeo parla per te. Adesso difendilo.";
  if(e.euroChamp)return"Campione d'Europa. Pochi nella storia di questo club ci sono riusciti. Ora lo sanno tutti chi sei.";
  if(e.cupChamp&&goals>=10)return"Coppa alzata e numeri da protagonista. Stagione doppiamente memorabile — il tuo nome è scolpito in questa stagione.";
  if(e.cupChamp)return"Coppa conquistata. Non era il campionato, ma un trofeo è un trofeo — e tu c'eri quando contava.";
  if(isRelegated&&goals>=12)return"Hai fatto la tua parte — i numeri lo dimostrano. Ma il calcio è collettivo, e la retrocessione brucia lo stesso.";
  if(isRelegated)return"Una stagione difficile. La retrocessione fa male — ma è da lì che i grandi si rialzano.";
  if(e.isPromoted&&goals>=10)return"Promosso con numeri da protagonista. Hai trascinato questa squadra verso la categoria superiore. Meriti ogni applauso.";
  if(e.isPromoted)return"Promozione. Costruita settimana dopo settimana, senza mollare. Ora si sale.";
  if(goals>=35)return`Stagione IRRIPETIBILE: ${goals} gol. Numeri che riscrivono i libri dei record — di stagioni così se ne vedono una per generazione.`;/* [7.162.0 collaudo PO «frase incoerente, ne ho fatti oltre 40!»] il top-tier diceva «Venti gol» hardcodato anche a 42 → ora fasce più alte col NUMERO VERO */
  if(goals>=28)return`${goals} gol in una stagione: dominio totale. Non sei più un punto di riferimento — sei la misura con cui si giudicano gli altri.`;
  if(goals>=20)return`Stagione da bomber puro. ${goals} gol sono un'altra dimensione — stai diventando un punto di riferimento assoluto.`;
  if(goals>=15&&assists>=8)return"Stagione da trascinatore completo. Gol, assist, presenza — la squadra gira attorno a te.";
  if(goals>=12||assists>=12)return"Numeri importanti, contributo determinante. La squadra ti ha sentito ogni settimana.";
  if(isTop4&&e.clubPrestige>=80)return"Top 4 in una lega di altissimo livello. Non è scontato — è un risultato di cui essere fieri.";
  if(isTop4)return"Hai sfiorato la vetta. Con questo rendimento, il salto è solo questione di tempo.";
  if(isSurvival)return"Salvezza in extremis. Non è bello da dire, ma ci vuole carattere per restare in piedi quando tutto va storto.";
  if(matches<10&&e.season<=2)return"Poco spazio in questa prima fase. Il calcio professionistico chiede pazienza — continua a lavorare.";
  if(matches<10)return"Pochi minuti quest'anno. Che sia il segnale per alzare il livello e non lasciare più spazio ai dubbi.";
  if(e.coachStyle==="Offensivo"&&goals>=8)return"Il tuo mister vuole gol — e tu li hai portati. Un'intesa perfetta.";
  if(e.season>=6)return"Stagione di esperienza e maturità. Non sempre i numeri raccontano tutto — ma chi ti ha visto giocare sa cosa hai dato.";
  return"Una stagione di crescita silenziosa. Il lavoro invisibile di oggi è il risultato di domani.";
}

function getSeasonHeadline(goals,assists,playerPos,isChampion,isRelegated,extra){
  const e=extra||{};
  if(isChampion&&goals>=20)return"\"L'anno del dominatore\"";
  if(isChampion&&e.euroChamp)return"\"Doppia corona: campione e d'Europa\"";
  if(isChampion)return"\"Campioni. Punto.\"";
  if(e.euroChamp)return"\"Notte magica in Europa\"";
  if(e.cupChamp&&isChampion)return"\"Il Double è realtà\"";
  if(e.cupChamp)return"\"La Coppa è sua\"";
  if(isRelegated&&goals>=12)return"\"Ha lottato fino in fondo — non basta\"";
  if(isRelegated)return"\"Retrocessione amara\"";
  if(e.isPromoted&&goals>=10)return"\"Trascinatore e promosso: stagione da ricordare\"";
  if(e.isPromoted)return"\"Il salto di categoria è realtà\"";
  if(goals>=20)return"\"Macchina da gol\"";
  if(goals>=15)return"\"Stagione da protagonista\"";
  if(assists>=12)return"\"Il regista dei record\"";
  if(playerPos===1&&!isChampion)return"\"Sfiorata la gloria\"";
  if(playerPos<=3)return"\"Stagione di alto livello\"";
  return"\"Stagione completata\"";
}
function getBestSeasonMatch(matchHistory){
  if(!matchHistory||!matchHistory.length)return null;
  return[...matchHistory].sort(function(a,b){
    var sa=(a.goals||0)*3+(a.assists||0)*2+(a.rating||6)+(a.won?2:0);
    var sb=(b.goals||0)*3+(b.assists||0)*2+(b.rating||6)+(b.won?2:0);
    return sb-sa;
  })[0];
}

/* ========================================
   SEASON AWARDS SCREEN  (Sprint 49)
======================================== */
/* [7.24.0 GALA SUL PALCO 3D — direttiva PO] scena Three.js DEDICATA dietro l'overlay del gala (7.19):
   teatro buio, coni-spotlight che ondeggiano, podio col Trofeo d'Oro, figura in smoking che lo ALZA tra i
   coriandoli al reveal del vincitore. Montata SOLO durante il gala (dispose completo all'unmount, pattern
   BUG-4), try/catch sul WebGL con fallback al fondale piatto (pattern BUG-5), spenta con reduced-motion.
   Il gate non visita mai la schermata premi → additiva e gate-safe. */
/* [7.43.0 Sprint 5 parte 2 «interviste post-partita in 3D»] MIXED ZONE dietro il modal dell'intervista
   POST-PARTITA: fondale sponsor Korward, eroe in maglia + giornalista col microfono teso, flash dei
   fotografi, camera che respira. Pattern GalaStage3D: try/catch WebGL con fallback al fondale piatto,
   dispose profondo su unmount, spento con prefers-reduced-motion, pixelRatio cap 1.6. Gate-safe (il gate
   non apre mai un'intervista); montato SOLO su matchCtx win/draw/loss. */
/* [7.50.0 direttiva PO «la scena intervista deve valere un titolo premium»] MIXED ZONE 2.0 — riscrittura completa:
   EROE = il VERO avatar della carriera (AVATARS[avatarId] pelle/capelli + altezza/corporatura con la STESSA formula
   del match + kit del club con pattern reale) · GIORNALISTA DINAMICO dal motore narrativo (uomo/donna seedati, blazer
   elegante, pantaloni lunghi = shorts+calzettoni in tinta, tesserino stampa, auricolare — MAI in divisa) · MICROFONO
   IN MANO (osso RightHand, pattern trofeo 7.24.1) orientato verso l'eroe · animazioni da INTERVISTA (idle a 0.16 +
   respiro + annuiti seedati + gaze reciproco — niente riscaldamento) · postura emotiva dal risultato (win mento su ·
   loss capo chino) · luci key/fill/rim tintate dal contesto · transenna + fotografi in silhouette + moquette + blob
   shadow (mixed zone vera) · camera TV busto-su con variazione seedata. ⚠️ CH38: volto/occhi/palpebre BAKATI nella
   texture → niente blendshape/blink: l'espressività è POSTURALE. Fallback procedurale mantenuto (mai scena vuota). */
/* [7.299.0 collaudo PO «l'intervistatrice non e' una donna! occhio alla coerenza!»] Il nome nel modal e la
   FIGURA in mixed zone venivano da due sorgenti scollegate: il nome dal pool dei giornalisti («Anna Lombardi»),
   il genere della figura 3D da un lancio di moneta sul seed — quindi una volta su due la giornalista era resa
   come uomo. Ora il genere e' un DATO del pool (`f:true`) e la scena lo riceve: una sola fonte, coerente per
   costruzione. Se il nome non e' nel pool si torna al seed, come prima. */
const journalistIsFemale=(nm)=>{try{const j=(JOURNALIST_POOL||[]).find(x=>x&&x.name===nm);return j?!!j.f:null;}catch(_e){return null;}};
if(_CPM_TEST&&typeof window!=="undefined"){window.journalistIsFemale=journalistIsFemale;window.JOURNALIST_POOL=JOURNALIST_POOL;}/* [7.299.0] hook test-only per la probe intervista (spento in store build) */
/* [7.947 — LA MIXED ZONE E' IN 2D, SENZA CH38. Stessa direttiva del gala' (7.946): il PO ha chiesto di
   togliere i CH38 da interviste, premiazioni, cerimonie e pullman, lasciandoli SOLO in partita.]
   La scena 3D dell'intervista era un fondale con due corpi CH38 in piedi davanti a un muro. Qui il muro
   e' disegnato — pannello stampa col nome del club ripetuto, luci dei flash che scattano, due microfoni —
   e le due persone sono i VISI della libreria SVG: il tuo e quello del giornalista, seminato sul suo nome,
   cosi' lo stesso giornalista ha sempre la stessa faccia. Nessun WebGL, nessun modello, nessun asset.
   Stessa firma di InterviewStage3D: lo scambio e' una riga sola. */
/* [7.947 v2 — IL PANNELLO STAMPA, RIFATTO SU INDICAZIONE DEL PO.]
   «Il pannello stampa se decidi di lasciarlo deve essere con nome e logo del gioco (principalmente),
   stemma e nome per intero squadra, sponsor della squadra» — e «non deve essere una copia ma un
   restyling in 2D». Quindi non si imita la scena 3D: si disegna un backdrop da conferenza stampa vero,
   che nel calcio e' CHIARO e coperto di marchi. Coerente anche con «la grafica deve essere UNA» e con
   la base chiara scelta dal PO.
   Lo sponsor non esiste nei dati del gioco: si inventa, deterministico sull'id del club (stesso club =
   stesso sponsor per sempre, nessun campo nuovo nel salvataggio) e con nomi di fantasia — il gate del
   copyright (`node tools/audit-copyright.mjs`) deve restare a zero. */
const _SPONSOR947=["Marelluce","Vesta Assicura","Caff\u00e8 Orvino","Banca Pontebianco","Terranova Energia",
  "Selvamare","Ferrogrigio","Lampara Mobile","Cordamarina","Nivalis","Ottobrenove","Vetrarossa"];
function sponsorDi947(club){try{const k=String((club&&(club.id||club.n))||"x");
  let h=0;for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))|0;
  return _SPONSOR947[Math.abs(h)%_SPONSOR947.length];}catch(_e){return _SPONSOR947[0];}}
/* [giro 416 · PO-680 «da PC l'intervista si vede male»] L'IMPAGINAZIONE DA PC DELLA SALA STAMPA. Rosso window.__CPM_NO_G416.
   Misurato (intervista-pc-416, prima): su PC la scena era una fascia a tutta larghezza alta il 31% dello schermo (proporzioni
   5,7-6,4 contro 1,49 del telefono), il tavolo occupava il 25-28% della scena, fra i marchi del pannello c'erano vuoti di
   3,8-5,6 volte la loro larghezza, la home si vedeva in 118-140 punti su 160 e la finestra galleggiava 61-106 px sotto la scena.
   Il disegno della scena e' pensato per il telefono: una scatola di 503x338 (il 129% x 40% dello schermo del telefono, ridotto
   a 0,775). Qui su PC la STESSA scatola si ingrandisce intera (proporzioni del telefono, tavolo e marchi come li' ma piu'
   grandi) e si mette ACCANTO alla finestra della domanda, i due insieme al centro di un fondo pieno che copre la home.
   Il telefono, il tablet in verticale e le finestre strette (sotto 1100 px o meno larghe di 1,25 volte l'altezza) restano
   com'erano: qui i due figli tornano tali e quali. */
const SCATOLA416={w:503,h:338};
function pc416(W,H){return !(typeof window!=='undefined'&&window.__CPM_NO_G416)&&W>=1100&&W>=1.25*H;}
function Intervista416({attiva=false,children}){
  const [vp,setVp]=React.useState(()=>({w:(typeof window!=='undefined'&&window.innerWidth)||0,h:(typeof window!=='undefined'&&window.innerHeight)||0}));
  React.useEffect(()=>{const f=()=>setVp({w:window.innerWidth,h:window.innerHeight});window.addEventListener('resize',f);return()=>window.removeEventListener('resize',f);},[]);
  if(!attiva||!pc416(vp.w,vp.h))return(<>{children}</>);
  const figli=React.Children.toArray(children).filter(React.isValidElement);
  const scena=figli.find(e=>e.type===InterviewScena2D), card=figli.find(e=>e.type!==InterviewScena2D);
  const m=SP.lg, gap=SP.box/* [giro 468] fra scena e finestra lo spazio FRA riquadri fratelli (PO-296: ~8 px in tutte le schermate); era SP.lg = 16, caduto in spazio-296 */, cw=520;
  const sw=Math.max(0,Math.min(vp.w-cw-gap-2*m,(vp.h-2*m)*SCATOLA416.w/SCATOLA416.h,1100));
  const k=sw/SCATOLA416.w, sh=SCATOLA416.h*k;
  return(
    <div data-cpm="composizione416" style={{position:"fixed",inset:0,zIndex:1,background:"linear-gradient("+TH.scrimForte+","+TH.scrimForte+"),"+TINTE.bg/* fondo PIENO (la home non si vede) e scuro come il velo delle altre finestre da PC */,display:"flex",alignItems:"center",justifyContent:"center",gap,padding:m,boxSizing:"border-box"}}>
      {scena&&(<div data-cpm="scena416" style={{position:"relative",flex:"0 0 auto",width:sw,height:sh,overflow:"hidden",borderRadius:RAD.xl,boxShadow:TH.el3,border:"1px solid "+TINTE.bordo,boxSizing:"border-box"}}>
        {React.cloneElement(scena,{scala416:k})}</div>)}
      {card&&React.cloneElement(card,{style:{...(card.props.style||{}),width:cw,maxWidth:cw,flex:"0 0 auto",minHeight:0,maxHeight:vp.h-2*m,borderRadius:RAD.xl}})}
    </div>);
}
function InterviewScena2D({avatarId=0,club=null,ctx="win",seed=7,jName=null,partita=null,opp=null,eroe="",testate=[],scala416=null}){
  /* [7.961 — LA SALA STAMPA E' DISEGNATA, E NON C'E' PIU' NESSUNA FACCIA. Rosso __CPM_NO963]
     COLLAUDO PO, due rilievi sulla stessa schermata: «Questa e' terribile, togli il 3d. Fai un disegno
     carino 2D anche senza visi» e «Cosa c'e' da ricordare?? Togli i visi, lascia solo una scenografia 2D
     molto carina». La 7.948 aveva tolto i corpi CH38 ma aveva lasciato in piedi le due cose che il PO
     sta indicando: la scenografia era ANCORA la mixed zone 3D (un canvas WebGL: muro scuro, marchio
     gigante fuori scala, palloni da mezzo metro) e sopra ci stavano due VISI della libreria SVG.
     Qui la sala stampa e' disegnata: pannello step-and-repeat coi due colori del club e il marchio del
     gioco alla taglia giusta, tenda e moquette, due microfoni in primo piano — nessun volto, nessun
     corpo, nessun WebGL. Il tono del risultato entra come filo di luce, non come colore del muro.
     Tema UNICO chiaro, come tutto il resto del gioco: la scena non e' piu' l'unica isola scura. */
  const c1=(club&&club.c)||"#8e1f33", c2=(club&&club.c2)||"#f0b33a";
  const nome=((club&&(club.n||club.name))||"Il club").toUpperCase();
  /* [7.994.0 «contesto partita sul pannello»] il nome del club si legge sempre (nello scatto del PO era bianco su
     bianco): fra i due colori del club vince il piu' scuro, altrimenti ardesia. Terzo marchio: lo sponsor. */
  const _v24=!(typeof window!=='undefined'&&window.__CPM_NO_IV24);
  const _lum24=(h)=>{try{return (typeof hexLum==="function")?hexLum(h):0.5;}catch(_e){return 0.5;}};
  const cNome=!_v24?c1:(_lum24(c1)<0.62?c1:_lum24(c2)<0.62?c2:"#334155");
  const spons=_v24?((typeof sponsorDi947==="function")?sponsorDi947(club):""):"";
  const tono = ctx==="win"?"#16a34a":ctx==="loss"?"#b91c1c":"#64748b";
  /* [7.999.67 collaudo PO «alcuni testi sopra non si leggono bene»] la scena e' in scala 0,775: i testi a 11 px arrivavano a ~8,5 px, e le due righe basse di marchi
     stavano dietro microfoni e bottiglietta, tagliate. Marchi piu' grandi e solo nelle righe libere, tabellino piu' alto, riga del voto leggibile. Rosso __CPM_NO_IV68. */
  const _v68=_v24&&!(typeof window!=='undefined'&&window.__CPM_NO_IV68);
  /* [giro 108 G180-10 · collaudo grafico 180] LA SALA STAMPA IN TONI NOTTE. Era l'ultima scena col fondo chiaro della V1 (pannello
     bianco, banco chiaro): «Elite» #92400e sul grigio 3,3:1. Pannello, tabellino e striscia passano alle superfici TINTE, i marchi
     all'inchiostro del tema; il colore del club resta nel nome (reso leggibile sul fondo con legCol944) e nella moquette. Rosso __CPM_NO_G108_10. */
  const _n108=!_no108("10");
  const cNomeS=_n108?legCol944(cNome,TINTE.sup):cNome;
  /* le piastrelle del pannello: marchio del gioco e nome del club a turno, come i backdrop veri */
  /* le piastrelle del pannello: marchio del gioco e nome del club a turno, come i backdrop veri.
     TRE per riga a 412 px: con cinque si tagliavano sul bordo (misurato sullo scatto della v1). */
  const _rid=React.useMemo(()=>{const a=[];for(let r=0;r<6;r++){const n=(r%2)?2:3;const q=[];
    for(let k=0;k<n;k++)q.push(((r+k)%2)===0);a.push(q);}return a;},[]);
  return(
    <div aria-hidden="true" data-cpm-scena="intervista2d" style={{position:"absolute",...(scala416?{left:0,top:0,width:SCATOLA416.w,height:SCATOLA416.h,transform:"scale("+scala416+")",transformOrigin:"top left"}/* [giro 416] su PC la scatola del telefono, ingrandita intera */:(_v24&&!(typeof window!=='undefined'&&window.__CPM_NO_IV25))?((typeof window!=="undefined"&&window.__CPM_NO_IV12)?{left:0,right:0,top:0,height:"40%"}:{left:"-14.5%",width:"129%",top:0,height:"40%",transform:"scale(0.775)",transformOrigin:"top center"})/* [7.999.12 collaudo PO «schermata scrollabile, rimpicciolisci qualcosa»] la scena resta com'e' ma in scala: occupa il 31% invece del 40%, senza deformarsi */:{inset:0}),/* [7.998.0 PO «schermata tagliata»] la scena sta nel 40% alto: le risposte hanno lo spazio che serve */overflow:"hidden",pointerEvents:"none",
      background:_n108?"linear-gradient(180deg,"+TINTE.sup+" 0%,"+TINTE.inc+" 44%,"+TINTE.bg+" 100%)":"linear-gradient(180deg,#eceff5 0%,#e6eaf2 44%,#dde2ec 100%)"}}>
      {/* il pannello stampa: sta nella meta' alta, l'unica che il modale lascia vedere */}
      <div style={{position:"absolute",left:"4%",right:"4%",top:"3%",height:"41%",borderRadius:RAD.xs,
        background:_n108?"linear-gradient(180deg,"+TINTE.tasto+","+TINTE.sup+")":"linear-gradient(180deg,#ffffff,#f1f4f9)",
        border:"1px solid "+(_n108?TINTE.bordo:"rgba(15,23,42,0.12)"),boxShadow:"0 12px 30px rgba(15,23,42,0.20)",overflow:"hidden"}}>
        {_rid.map((riga,r)=>(
          <div key={r} style={{display:"flex",height:(100/6)+"%",alignItems:"center",
            justifyContent:"space-evenly",gap:12,overflow:"hidden",padding:"0 8px",opacity:0.9}}>
            {(_v68&&r>=4)?null:riga.map((marchio,k)=>(
              <span key={k} data-cpm={marchio?"marchio144p":undefined} style={{display:"inline-flex",alignItems:"center",gap:2,whiteSpace:"nowrap",
                flex:"0 0 auto",fontSize:_v68?14:11,fontWeight:900,letterSpacing:.2,
                color:marchio?(_n108?TINTE.testo:"#7a1526"):cNomeS,opacity:marchio?0.92:(_v24?0.9:0.7)}}>
                {marchio
                  ?((typeof window!=='undefined'&&window.__CPM_NO_G144M)?(<>K<span style={{display:"inline-block",width:6,height:6,borderRadius:"50%",
                      border:"2px solid "+(_n108?TINTE.testo:"#7a1526"),boxSizing:"border-box"}}/>rward
                    <span style={{fontWeight:700,fontStyle:"italic",color:_n108?TINTE.oro:((_v24&&_lum24(c2)>0.75)?"#b45309":c2),marginLeft:2}}>Elite</span></>)
                  /* [giro 144 PO-346 «Sì, nella 189»] come nella striscia del giro 142b: «Korward» e' UN testo, la «o» e' una lettera vera
                     (il DOM legge «Korward») disegnata come anello della sua altezza; il flex con spazio 2 px la staccava in tre pezzi.
                     Rosso __CPM_NO_G144M. */
                  :(<span style={{display:"inline-block",whiteSpace:"nowrap",lineHeight:1}}><span>K<span style={{display:"inline-block",width:"0.56em",height:"0.56em",margin:"0 0.03em",borderRadius:"50%",
                      border:"0.13em solid currentColor",boxSizing:"border-box",color:"inherit",fontSize:"inherit",lineHeight:0,overflow:"hidden",
                      verticalAlign:"baseline",textIndent:"-9em"}}>o</span>rward</span>{" "}
                    <span style={{fontWeight:700,fontStyle:"italic",color:_n108?TINTE.oro:((_v24&&_lum24(c2)>0.75)?"#b45309":c2)}}>Elite</span></span>))
                  :(spons&&((r+k)%3===1)?(<span style={{maxWidth:104,overflow:"hidden",textOverflow:"ellipsis",color:_n108?TINTE.sec:"#475569",fontStyle:"italic"}}>{spons}</span>):(<span style={{maxWidth:104,overflow:"hidden",textOverflow:"ellipsis",color:cNomeS}}>{nome}</span>))}
              </span>))}
          </div>))}
        {/* [7.994.0] il tabellino della partita appena giocata, al centro del pannello: e' di questa partita che si parla.
            [7.999.1] hs/as sono gia' dal lato dell'eroe (src/15 _buildEndResult: won = home>away) e il club dell'eroe sta a sinistra:
            in trasferta non si inverte piu'. Rosso __CPM_NO_TAB25. */}
        {_v24&&partita&&partita.hs!=null&&(<div data-cpm="tabellino24" style={{position:"absolute",left:0,right:0,top:_v68?"30%":(100/3)+"%",height:_v68?"42%":(100/3)+"%",display:"flex",flexDirection:"column",justifyContent:"center",
          background:_n108?TINTE.bg:"#ffffff",borderTop:"1px solid "+(_n108?TINTE.bordo:"rgba(15,23,42,0.14)"),borderBottom:"1px solid "+(_n108?TINTE.bordo:"rgba(15,23,42,0.14)"),padding:"9px 16px",textAlign:"center",
          boxShadow:"0 6px 18px rgba(15,23,42,0.14)"}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:10,fontWeight:900,color:_n108?TINTE.testo:"#0f172a"}}>
            <span style={{fontSize:13,maxWidth:84,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",color:_n108?legCol944(cNome,TINTE.bg):cNome}}>{(club&&(club.a||club.n))||"Casa"}</span>
            <span style={{fontSize:24,fontVariantNumeric:"tabular-nums"}}>{(partita.casa===false&&typeof window!=="undefined"&&window.__CPM_NO_TAB25)?(partita.as+" – "+partita.hs):(partita.hs+" – "+partita.as)}</span>
            <span style={{fontSize:13,maxWidth:84,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{opp||"Avversario"}</span></div>
          <div style={{fontSize:_v68?14:11,color:_n108?TINTE.sec:(_v68?"#1e293b":"#475569"),fontWeight:_v68?600:400,marginTop:_v68?4:2}}>{partita.casa===false?"In trasferta":partita.casa===true?"In casa":""}{partita.voto!=null?((partita.casa!=null?" · ":"")+"Il tuo voto "+String(partita.voto).replace(".",",")):""}{partita.gol?(" · "+partita.gol+(partita.gol===1?" gol":" gol")):""}</div>
        </div>)}
        {/* il filo di luce del risultato: sul bordo del pannello, mai addosso al testo */}
        <span style={{position:"absolute",left:0,right:0,top:0,height:3,background:tono,opacity:0.85}}/>
      </div>
      {/* il pavimento: la riga d'appoggio del pannello e la moquette col colore del club */}
      <span style={{position:"absolute",left:0,right:0,top:"46%",height:1,background:"rgba(15,23,42,0.18)"}}/>
      <div style={{position:"absolute",left:0,right:0,top:"46%",height:"54%",
        background:"linear-gradient(180deg,"+(_n108?"rgba(13,15,20,0.62)":"rgba(255,255,255,0.62)")+","+c1+"1c 26%,"+c1+"3a 72%,"+c1+"55 100%)"}}/>
      {/* due microfoni in primo piano: e' cosi' che si riconosce una sala stampa, senza disegnare nessuno */}
      {/* [24/09 POC — commento PO «i microfoni e la scena sono davvero terribili»] via i microfoni disegnati: la sala stampa la
          dicono il pannello coi marchi e le figurine nel riquadro dell'intervista. Rosso __CPM_NO_MICRO23. */}
      {(typeof window!=='undefined'&&window.__CPM_NO_MICRO23)&&<div style={{position:"absolute",left:0,right:0,top:"44%",display:"flex",alignItems:"flex-start",
        justifyContent:"center",gap:44,filter:"drop-shadow(0 8px 12px rgba(15,23,42,0.26))"}}>
        {[0,1].map(m=>(
          <div key={m} style={{display:"flex",flexDirection:"column",alignItems:"center",
            transform:m?"rotate(4deg)":"rotate(-4deg)"}}>
            <span style={{width:m?22:19,height:m?30:26,borderRadius:"10px 10px 6px 6px",
              background:"linear-gradient(180deg,#aab5c5,#67748a)",
              boxShadow:"inset 0 -4px 7px rgba(15,23,42,0.38)"}}/>
            <span style={{width:m?25:22,height:13,marginTop:-1,borderRadius:3,
              background:m?c1:"#7a1526"}}/>
            <span style={{width:4,height:m?330:300,background:"linear-gradient(180deg,#929eaf,#59657a 55%,#4a5667)"}}/>{/* [7.961] l'asta corre sotto il modale: tagliata a meta' aria sembrava rotta */}
          </div>))}
      </div>}
      {_v24&&!(typeof window!=='undefined'&&window.__CPM_NO_TAVOLO24)&&(<div style={{position:"absolute",left:0,right:0,...((typeof window!=='undefined'&&window.__CPM_NO_IV25)?{top:"25%",height:"18%"}:{top:"30%",height:"52%"}),pointerEvents:"none"}}>
        <TavoloStampa24 club={club} nome={eroe} testate={testate} sponsor={spons}/></div>)}
      <StrisciaScena948 club={club} tono={tono}/>
      {/* [7.994.0 «sala viva»] i flash dei fotografi all'ingresso: tre lampi, una volta sola, niente per chi riduce il movimento */}
      {_v24&&(<><style>{"@keyframes cpmFlash24{0%{opacity:0}12%{opacity:.85}100%{opacity:0}}@media (prefers-reduced-motion: reduce){.cpm-flash24{display:none}}"}</style>
        {[["18%","12%",".1s"],["74%","20%",".45s"],["44%","8%",".8s"]].map((f,i)=>(<span key={i} className="cpm-flash24" style={{position:"absolute",left:f[0],top:f[1],width:120,height:120,marginLeft:-60,marginTop:-60,borderRadius:"50%",
          background:"radial-gradient(circle,rgba(255,255,255,0.95) 0%,rgba(255,255,255,0) 70%)",opacity:0,animation:"cpmFlash24 .7s ease-out "+f[2]+" 1 both"}}/>))}</>)}
    </div>);
}
function InterviewStage3D({avatarId=0,club=null,ctx="win",seed=7,jName=null,senzaCorpi=false}){
  const ref=React.useRef(null);
  React.useEffect(()=>{
    const host=ref.current;if(!host)return;
    if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch(_e){return;}
    const W=()=>host.clientWidth||360,H=()=>host.clientHeight||640;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.setSize(W(),H());renderer.setClearColor(0x07080d,1);
    host.appendChild(renderer.domElement);renderer.domElement.style.cssText="position:absolute;inset:0;width:100%;height:100%;";
    const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x07080d,6.5,17);
    // ── varietà SEEDATA dal motore narrativo: genere/aspetto giornalista, blazer, taglio di camera ──
    const _s=(seed>>>0)||7;const R=salt=>(((Math.imul((_s+Math.imul(salt,2654435761))>>>0,1664525)+1013904223)>>>0)/4294967296);
    const _jf=(typeof journalistIsFemale==="function")?journalistIsFemale(jName):null;
    const female=(typeof _jf==="boolean")?_jf:(R(1)<0.5);/* [7.299.0] il genere lo dice il NOME mostrato, non il seed (nel Gala la presentatrice non ha nome a schermo: li' il seed resta corretto) */
    const BLZ=[0x22304a,0x26282e,0x40222e,0x21322b][Math.floor(R(2)*4)];
    const jSkin=(typeof SKIN_TONES!=='undefined'&&SKIN_TONES[Math.floor(R(3)*SKIN_TONES.length)])||'#e8c39e';
    const jHair=female?['#171008','#3a2410','#6b4a1e','#8a6530'][Math.floor(R(4)*4)]:['#171008','#3a2410','#4d5157'][Math.floor(R(4)*3)];
    const jH=female?1.64+R(5)*0.09:1.72+R(5)*0.09;
    const camVX=(R(6)-0.5)*0.5,camVY=1.42+R(7)*0.12;
    // ── eroe: identità della CARRIERA (stessa fonte/formule del live match → riconoscibile) ──
    const hAv=(typeof AVATARS!=='undefined'&&AVATARS[(((avatarId|0)%AVATARS.length)+AVATARS.length)%AVATARS.length])||{skin:'#f0c8a0',hair:'#3a2410'};
    const _ce431=corpoEroe431(avatarId),heroH=_ce431.height,heroG=_ce431.girth;/* [giro 431 PO-685] dalla figurina */
    const heroShirt=(club&&club.c)||'#8e1f33',heroC2=(club&&club.c2)||'#f0f0f0';
    const heroPat=(club&&typeof kitPatternFor==='function'&&kitPatternFor(club))||null;
    const heroShorts=(typeof hexLum==='function'&&hexLum(heroShirt)>=0.5)?'#16181d':'#e8e8ea';
    // ── luci mixed zone (key/fill/rim) tintate dal contesto emotivo ──
    const _keyC=ctx==="loss"?0xccd5e8:ctx==="draw"?0xffeedd:0xffe2ba;
    scene.add(new THREE.AmbientLight(0x8d97b5,0.42));
    const key=new THREE.PointLight(_keyC,ctx==="loss"?1.05:1.3,26);key.position.set(-2.3,3.3,3.6);scene.add(key);
    const fill=new THREE.PointLight(0x9fb2d8,0.5,22);fill.position.set(2.7,2.1,3.1);scene.add(fill);
    const rim=new THREE.PointLight(0xdce6ff,0.9,20);rim.position.set(0.4,3.4,-3.0);scene.add(rim);
    // ── fondale sponsor con VIGNETTA + pannelli laterali angolati (profondità reale, non «texture piatta») ──
    const cv=document.createElement('canvas');cv.width=1024;cv.height=384;const cx=cv.getContext('2d');
    const bgG=cx.createLinearGradient(0,0,0,384);bgG.addColorStop(0,'#151a29');bgG.addColorStop(1,'#0c0f18');cx.fillStyle=bgG;cx.fillRect(0,0,1024,384);
    cx.strokeStyle='rgba(255,255,255,0.045)';for(let x=0;x<1024;x+=64){cx.beginPath();cx.moveTo(x,0);cx.lineTo(x,384);cx.stroke();}
    cx.textAlign='center';
    for(let r2=0;r2<4;r2++){const off=(r2%2)?128:0;for(let c=-1;c<5;c++){const X=off+c*256+128;
      cx.fillStyle=(r2+c)%2?'#8e1f33':'#d4a017';cx.font='900 34px Arial';cx.fillText('K⚽RWARD',X,70+r2*88);
      cx.fillStyle='rgba(255,255,255,0.5)';cx.font='italic 700 20px Arial';cx.fillText((r2+c)%2?'MIXED ZONE':'ELITE',X,98+r2*88);}}
    const vg=cx.createRadialGradient(512,192,150,512,192,560);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,0.55)');cx.fillStyle=vg;cx.fillRect(0,0,1024,384);
    const bt=new THREE.CanvasTexture(cv);
    const board=new THREE.Mesh(new THREE.PlaneGeometry(9.5,3.6),new THREE.MeshBasicMaterial({map:bt}));board.position.set(0,1.9,-2.6);scene.add(board);
    const sideL=new THREE.Mesh(new THREE.PlaneGeometry(3.6,3.6),new THREE.MeshBasicMaterial({map:bt}));sideL.position.set(-5.4,1.9,-1.4);sideL.rotation.y=0.62;scene.add(sideL);
    const sideR=new THREE.Mesh(new THREE.PlaneGeometry(3.6,3.6),new THREE.MeshBasicMaterial({map:bt}));sideR.position.set(5.4,1.9,-1.4);sideR.rotation.y=-0.62;scene.add(sideR);
    // ── moquette con grana (noise seedato) + battiscopa LED ──
    const fcv=document.createElement('canvas');fcv.width=256;fcv.height=256;const fx2=fcv.getContext('2d');
    fx2.fillStyle='#10131b';fx2.fillRect(0,0,256,256);
    {let ns=_s;for(let i=0;i<1400;i++){ns=(ns*1664525+1013904223)>>>0;const xx=ns%256;ns=(ns*1664525+1013904223)>>>0;const yy=ns%256;ns=(ns*1664525+1013904223)>>>0;const l=16+(ns%16);fx2.fillStyle='rgb('+l+','+(l+2)+','+(l+9)+')';fx2.fillRect(xx,yy,2,2);}}
    const ftx=new THREE.CanvasTexture(fcv);ftx.wrapS=ftx.wrapT=THREE.RepeatWrapping;ftx.repeat.set(7,4);
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(26,12),new THREE.MeshStandardMaterial({map:ftx,roughness:0.93,metalness:0.04}));floor.rotation.x=-Math.PI/2;scene.add(floor);
    const skirt=new THREE.Mesh(new THREE.BoxGeometry(9.5,0.06,0.06),new THREE.MeshBasicMaterial({color:0x3a4763}));skirt.position.set(0,0.06,-2.55);scene.add(skirt);
    // ── blob shadow morbide sotto le figure (niente shadow map: Android-friendly) ──
    const shcv=document.createElement('canvas');shcv.width=64;shcv.height=64;const sx2=shcv.getContext('2d');
    const sg=sx2.createRadialGradient(32,32,4,32,32,30);sg.addColorStop(0,'rgba(0,0,0,0.55)');sg.addColorStop(1,'rgba(0,0,0,0)');sx2.fillStyle=sg;sx2.fillRect(0,0,64,64);
    const shTex=new THREE.CanvasTexture(shcv);
    const mkShadow=(x,z,sc)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(sc,sc*0.7),new THREE.MeshBasicMaterial({map:shTex,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,0.012,z);scene.add(m);return m;};
    mkShadow(0.50,0.18,1.2);mkShadow(-0.5,0.35,1.05);
    // ── transenna della mixed zone + fotografi in silhouette (dietro, nella nebbia) ──
    const railM=new THREE.MeshStandardMaterial({color:0x3a4152,roughness:0.35,metalness:0.7});
    const rail=new THREE.Mesh(new THREE.CylinderGeometry(0.028,0.028,8.0,8),railM);rail.rotation.z=Math.PI/2;rail.position.set(0,0.92,-1.7);scene.add(rail);
    const rail2=new THREE.Mesh(new THREE.CylinderGeometry(0.024,0.024,8.0,8),railM);rail2.rotation.z=Math.PI/2;rail2.position.set(0,0.52,-1.7);scene.add(rail2);
    for(let px=-3;px<=3;px+=1.5){const post=new THREE.Mesh(new THREE.CylinderGeometry(0.032,0.038,0.95,8),railM);post.position.set(px,0.47,-1.7);scene.add(post);}
    const phM=new THREE.MeshStandardMaterial({color:0x14161d,roughness:0.9});
    [[-2.7,-2.15],[-1.9,-2.3],[2.2,-2.15],[3.0,-2.35]].forEach((pp,pi)=>{const g=new THREE.Group();
      const b=new THREE.Mesh(new THREE.CylinderGeometry(0.20,0.25,1.05,8),phM);b.position.y=0.9;g.add(b);
      const h=new THREE.Mesh(new THREE.SphereGeometry(0.125,10,8),phM);h.position.y=1.56;g.add(h);
      const camb=new THREE.Mesh(new THREE.BoxGeometry(0.15,0.10,0.17),phM);camb.position.set(0,1.47,0.17);g.add(camb);
      g.position.set(pp[0],0,pp[1]);g.rotation.y=(pi%2?-0.2:0.25);scene.add(g);});
    // ── fallback PROCEDURALE (mai scena vuota): eroe in kit, giornalista in BLAZER (mai da calciatore) ──
    const mkFig=(shirtC,pantC,skinC,hairC,elegant)=>{const g=new THREE.Group();
      const legs=new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.17,elegant?0.86:0.76,10),new THREE.MeshStandardMaterial({color:pantC,roughness:0.85}));legs.position.y=elegant?0.43:0.38;g.add(legs);
      const torso=new THREE.Mesh(new THREE.CylinderGeometry(0.19,0.155,0.6,10),new THREE.MeshStandardMaterial({color:shirtC,roughness:elegant?0.6:0.85}));torso.position.y=1.06;g.add(torso);
      if(elegant){const vst=new THREE.Mesh(new THREE.BoxGeometry(0.075,0.30,0.02),new THREE.MeshStandardMaterial({color:0xf0f2f6,roughness:0.7}));vst.position.set(0,1.16,0.165);g.add(vst);}
      const head=new THREE.Mesh(new THREE.SphereGeometry(0.145,14,12),new THREE.MeshStandardMaterial({color:skinC,roughness:0.62}));head.position.y=1.55;g.add(head);
      const hair=new THREE.Mesh(new THREE.SphereGeometry(0.148,14,10,0,Math.PI*2,0,Math.PI*0.5),new THREE.MeshStandardMaterial({color:hairC,roughness:0.55}));hair.position.y=1.585;g.add(hair);
      const aM=new THREE.MeshStandardMaterial({color:shirtC,roughness:elegant?0.6:0.85});
      const aL=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.045,0.52,8),aM);aL.position.set(-0.24,1.1,0);aL.rotation.z=0.22;g.add(aL);
      const aR=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.045,0.52,8),aM);aR.position.set(0.24,1.1,0);aR.rotation.z=-0.22;g.add(aR);g._aR=aR;
      scene.add(g);return g;};
    /* [7.167.0 direttiva PO «nelle interviste e nelle scene 3D MAI far vedere i burattini come anteprima»]
       pattern kickoff-hold (7.9.3/7.32.1): i procedurali nascono INVISIBILI e compaiono SOLO come ultima
       risorsa se il CH38 non aggancia entro 6s (mai scena vuota, mai burattini-anteprima). Il gala è già
       pulito dal 7.85.0 (nessuna figura procedurale in scena finché gli attori non caricano). */
    const heroF=mkFig(new THREE.Color(heroShirt).getHex(),new THREE.Color(heroShorts).getHex(),new THREE.Color(hAv.skin||'#f0c8a0').getHex(),new THREE.Color(hAv.hair||'#2a1a0c').getHex(),false);
    heroF.position.set(0.50,0,0.15);heroF.rotation.y=-0.55;
    const jPant=new THREE.Color(BLZ).multiplyScalar(0.78).getHex();
    const journo=mkFig(BLZ,jPant,new THREE.Color(jSkin).getHex(),new THREE.Color(jHair).getHex(),true);
    journo.position.set(-0.5,0,0.35);journo.rotation.y=0.68;
    journo._aR.rotation.z=-1.5;journo._aR.rotation.x=-0.3;
    heroF.visible=false;journo.visible=false;/* [7.167.0] invisibili finché il CH38 non decide (aggancio o fallback a 6s) */
    // ── microfono con anello brand: in mano alla giornalista (osso RightHand quando il GLB aggancia) ──
    const mic=new THREE.Group();
    const mg=new THREE.Mesh(new THREE.CylinderGeometry(0.017,0.023,0.20,10),new THREE.MeshStandardMaterial({color:0x1b1c22,roughness:0.35,metalness:0.55}));mic.add(mg);
    const mh=new THREE.Mesh(new THREE.SphereGeometry(0.048,12,10),new THREE.MeshStandardMaterial({color:0x2e323b,roughness:0.85}));mh.position.y=0.14;mic.add(mh);
    const mring=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.025,0.022,10),new THREE.MeshStandardMaterial({color:0x8e1f33,roughness:0.4}));mring.position.y=0.055;mic.add(mring);
    mic.position.set(-0.32,1.18,0.5);mic.rotation.z=-0.12;scene.add(mic);mic.visible=false;/* [7.57.1] fallback quasi-verticale · [7.167.0] anche il mic parte nascosto (un mic sospeso senza figure = anteprima rotta) */
    let _bad483=null;/* [7.483.0] riferimenti della credenziale: dichiarati QUI perche' il tesserino si
      costruisce dentro il caricamento GLB mentre il tick vive in questo scope (prima stesura: ReferenceError). */
    let _glbUp167=false;setTimeout(()=>{try{if(!disposed&&!_glbUp167){heroF.visible=true;journo.visible=true;mic.visible=true;}}catch(_e){}},6000);/* ultima risorsa: mai scena vuota */
    // ── flash dei fotografi ──
    const flashes=[];for(let i=0;i<6;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({color:0xffffff,transparent:true,opacity:0}));
      sp.position.set(-2.9+i*1.15,1.75+((i*37)%3)*0.45,-1.9+((i*53)%2)*0.35);sp.scale.setScalar(0.4);scene.add(sp);flashes.push({sp,t:-1});}
    const flashLight=new THREE.PointLight(0xffffff,0,10);flashLight.position.set(0,2.4,1.6);scene.add(flashLight);
    let raf=null,disposed=false;const t0=Date.now();let fseed=_s;const rnd=()=>{fseed=(fseed*1664525+1013904223)>>>0;return fseed/4294967296;};
    // ── avatar CH38 (identità vera) + rig ossa per gaze/annuiti/postura/mic-in-mano ──
    const _glbRoots=[];const _mixers=[];let heroAv=null,jAv=null;
    const _hV=new THREE.Vector3(),_hV2=new THREE.Vector3(),_hV3=new THREE.Vector3(),_hUp=new THREE.Vector3(0,1,0),_hV4=new THREE.Vector3(),_shf=new THREE.Vector3(),_hHer=new THREE.Vector3();
    const _qPar=new THREE.Quaternion(),_qDes=new THREE.Quaternion();// [7.128.0] mic parentato all'osso mano
    const _pV=new THREE.Vector3(),_pV2=new THREE.Vector3(),_pFing=new THREE.Vector3(),_pAway=new THREE.Vector3(),_pN=new THREE.Vector3(),_pRt=new THREE.Vector3(),_pOff=new THREE.Vector3(),_pCam=new THREE.Vector3();
    const _qP2=new THREE.Quaternion(),_qD2=new THREE.Quaternion(),_m4=new THREE.Matrix4();/* [7.338.0] taccuino orientato in world (mai di taglio) */
    if(!senzaCorpi&&typeof loadGLB==="function"&&window.__CPM_GLB!==false){
      /* [7.302.0 collaudo PO «Davide Ricci ma e' un'intervistatrice, occhio gia' te lo avevo segnalato»]
         il fix 7.299.0 (genere dal NOME mostrato) governava SOLO il fallback procedurale CH38: l'actor GLB
         era `actor-journalist.glb` — un modello FEMMINILE — caricato incondizionatamente, quindi ogni
         giornalista con l'asset in cache appariva donna qualunque nome dicesse la scheda. Ora si SCARICA
         l'actor del genere giusto (donna → journalist · uomo → presenter, stesso rig Biped del Gala):
         una sola richiesta, e la richiesta stessa e' l'osservabile su cui la probe verifica il genere.
         Asset mancante ⇒ fallback CH38 del genere GIUSTO, mai di quello sbagliato. */
      const _actorURL=female?'./assets/actor-journalist.glb':'./assets/actor-presenter.glb';
      Promise.all([loadGLB('./assets/korward-regular-player.glb'),loadGLB('./assets/korward-regular-anims/regular-anim-idle.glb').catch(()=>null),loadGLB(_actorURL).catch(()=>null)]).then(([body,idle,actorJ])=>{
        if(disposed||!body||!THREE.SkeletonUtils||!THREE.SkeletonUtils.clone)return;
        // [7.141.0 task #108 — direttiva PO «il CH38 extra campo ha troppi limiti su acconciature, vestiti»] DROP-IN
        //   modello dedicato: se esiste assets/actor-journalist.glb (personaggio Mixamo "vestito" — capelli/abiti REALI
        //   modellati, rig mixamorig, idle inclusa nel file) la GIORNALISTA usa quello; altrimenti fallback CH38 attuale.
        //   Stesso pattern drop-in dell'audio (7.70.0): quando il PO carica l'asset non si tocca una riga di codice.
        //   Filiera verificata in sessione: FBX Mixamo → FBX2glTF (npm) → GLB con rig mixamorig completo.
        const mkActor=(g,o)=>{try{
          _corpo948();const av=THREE.SkeletonUtils.clone(g.scene);
          /* [7.141.0] ALTEZZA DALLE OSSA, non dalla geometria: sui SkinnedMesh il bbox di setFromObject misura la
             geometria in BIND-SPACE (per Michelle ~0 → modello di 6cm, invisibile). Le world-position delle ossa
             (HeadTop→piedi) danno l'altezza vera in ogni unità di export. */
          av.updateMatrixWorld(true);
          let _yMin=Infinity,_yMax=-Infinity;const _bv=new THREE.Vector3();
          av.traverse(b=>{if(!b.isBone)return;b.getWorldPosition(_bv);if(_bv.y<_yMin)_yMin=_bv.y;if(_bv.y>_yMax)_yMax=_bv.y;});
          let hh=_yMax-_yMin;
          if(!(hh>0.01)){const bb=new THREE.Box3().setFromObject(av);hh=Math.max(0.1,bb.max.y-bb.min.y);}/* fallback bbox se rig assente */
          const sc=(o.height||1.7)/hh;av.scale.setScalar(sc);
          av.traverse(m=>{if(m.isMesh)m.frustumCulled=false;});
          av.position.copy(o.at);av.rotation.y=o.rotY;scene.add(av);_glbRoots.push(av);
          /* RICENTRA dal baricentro delle ossa: alcuni export hanno il mesh OFFSET dal root (Michelle sborda a sinistra)
             → piedi a y=0 e baricentro orizzontale ESATTO su o.at (misura post-scale/rotazione, correzione una tantum). */
          av.updateMatrixWorld(true);
          {let xm=Infinity,xM=-Infinity,ym=Infinity,zm=Infinity,zM=-Infinity;
           av.traverse(b=>{if(!b.isBone)return;b.getWorldPosition(_bv);if(_bv.x<xm)xm=_bv.x;if(_bv.x>xM)xM=_bv.x;if(_bv.y<ym)ym=_bv.y;if(_bv.z<zm)zm=_bv.z;if(_bv.z>zM)zM=_bv.z;});
           if(isFinite(xm)){av.position.x+=o.at.x-(xm+xM)/2;av.position.z+=o.at.z-(zm+zM)/2;av.position.y+=-ym;av.updateMatrixWorld(true);}}
          const rec={root:av,bones:{},actor:true};av.updateMatrixWorld(true);
          av.traverse(b=>{if(!b.isBone)return;const bn=(b.name||"").replace(/[:_. ]/g,"").toLowerCase();/* [7.142.0] matcher TOLLERANTE mixamo+Biped: "mixamorig:Head" E "Bip01 R Forearm" (Rocketbox) — normalizza [:_. ]+lowercase, forearm PRIMA di arm */
            if(/head$/.test(bn))rec.bones.head=b;
            else if(/spine2$/.test(bn))rec.bones.spine=b;
            else if(/rightforearm$|rforearm$/.test(bn))rec.bones.rFore=b;
            else if(/leftforearm$|lforearm$/.test(bn))rec.bones.lFore=b;
            else if(/rightarm$|rupperarm$/.test(bn))rec.bones.rArm=b;
            else if(/leftarm$|lupperarm$/.test(bn))rec.bones.lArm=b;
            else if(/righthand$|rhand$/.test(bn))rec.bones.rHand=b;
            else if(/lefthand$|lhand$/.test(bn))rec.bones.lHand=b;});/* [7.335.0] serve per il taccuino nella mano libera */
          /* [7.142.0] POSA WORLD-SPACE rig-agnostica: gli Euler per-rig (mixamo) NON valgono sul Biped Rocketbox →
             si ruota attorno agli assi del PERSONAGGIO (frontale/laterale derivati da rotY). Parametri CONVERGIUTI
             sul viewer rb-tune (aL=1.22 · aR=0.55 · bend=1.25 · lbend=0.32): braccio sx giù lungo il fianco con la
             mano leggermente avanti (via dalla gonna), braccio dx alzato col gomito piegato (terrà il mic). */
          rec.rotQ=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),o.rotY);
          const _axF=new THREE.Vector3(0,0,1).applyQuaternion(rec.rotQ),_axL=new THREE.Vector3(1,0,0).applyQuaternion(rec.rotQ);
          rec.axisRot=(bone,axis,ang)=>{if(!bone||!bone.parent)return;av.updateMatrixWorld(true);
            const pw=new THREE.Quaternion();bone.parent.getWorldQuaternion(pw);
            const rq=new THREE.Quaternion().setFromAxisAngle(axis,ang);
            bone.quaternion.copy(pw.clone().invert().multiply(rq).multiply(pw).multiply(bone.quaternion.clone()));};
          rec.axisRot(rec.bones.lArm,_axF,-1.22);rec.axisRot(rec.bones.lFore,_axL,-0.32);
          rec.axisRot(rec.bones.rArm,_axF,0.55);rec.axisRot(rec.bones.rFore,_axL,-1.25);
          /* [7.340.0 collaudo PO «la mano dell'intervistatore non è collegata al braccio, sembra incollata al
             corpo in una posizione a caso»] IL BRACCIO LIBERO SI PUNTA, NON SI INDOVINA. Gli Euler/axisRot qui
             sopra sono tarati su un rig e sull'altro cadono male: MISURATO sul modello vero, la mano sinistra
             finiva sulla LINEA MEDIANA del corpo e 19 cm DAVANTI al petto — appoggiata sulla pancia, col gomito
             rientrato dietro il busto: da qui la lettura «mano staccata, incollata a caso».
             Ora la posa si costruisce dalla GEOMETRIA DELLO SCHELETRO, quindi vale su qualunque rig: l'asse
             laterale è la congiungente spalla-spalla (per definizione), il frontale è il suo perpendicolare, e
             ogni osso viene PUNTATO verso una direzione voluta (`aimBone`) invece che ruotato di tot radianti.
             Braccio giù lungo il fianco, gomito appena flesso, mano FUORI dalla sagoma del busto. */
          rec.aimBone=(bone,child,dir)=>{if(!bone||!bone.parent||!child)return;av.updateMatrixWorld(true);
            const jp=new THREE.Vector3(),cp=new THREE.Vector3();bone.getWorldPosition(jp);child.getWorldPosition(cp);
            const cur=cp.sub(jp);if(cur.lengthSq()<1e-8)return;cur.normalize();
            const q=new THREE.Quaternion().setFromUnitVectors(cur,dir.clone().normalize());
            const pw=new THREE.Quaternion();bone.parent.getWorldQuaternion(pw);
            bone.quaternion.copy(pw.clone().invert().multiply(q).multiply(pw).multiply(bone.quaternion.clone()));
            av.updateMatrixWorld(true);};
          try{if(rec.bones.lArm&&rec.bones.rArm&&rec.bones.lFore&&rec.bones.lHand){
            av.updateMatrixWorld(true);
            const _pl=new THREE.Vector3(),_pr=new THREE.Vector3();
            rec.bones.lArm.getWorldPosition(_pl);rec.bones.rArm.getWorldPosition(_pr);
            const _lat=_pl.clone().sub(_pr);_lat.y=0;/* spalla destra → spalla sinistra: l'asse laterale VERO del modello */
            if(_lat.lengthSq()>1e-6){_lat.normalize();
              const _fwd=new THREE.Vector3(0,1,0).cross(_lat).normalize();/* perpendicolare orizzontale */
              /* il verso «avanti» lo dice la mano col MICROFONO, che il giornalista tiene davanti a sé */
              if(rec.bones.rHand){const _rh=new THREE.Vector3();rec.bones.rHand.getWorldPosition(_rh);
                const _sp=new THREE.Vector3();(rec.bones.spine||rec.bones.lArm).getWorldPosition(_sp);
                if(_rh.clone().sub(_sp).dot(_fwd)<0)_fwd.negate();}
              const _dn=new THREE.Vector3(0,-1,0);
              /* omero: giù lungo il fianco, appena aperto verso l'esterno */
              rec.aimBone(rec.bones.lArm,rec.bones.lFore,_dn.clone().multiplyScalar(0.94).addScaledVector(_lat,0.30).addScaledVector(_fwd,0.06));
              /* avambraccio: prosegue giù e resta FUORI dal busto, con un filo di flessione in avanti */
              rec.aimBone(rec.bones.lFore,rec.bones.lHand,_dn.clone().multiplyScalar(0.88).addScaledVector(_lat,0.26).addScaledVector(_fwd,0.34));
              rec.axes2={lat:_lat.clone(),fwd:_fwd.clone()};}
          }}catch(_e){}
          /* [7.142.0 collaudo PO «occhio alle dita (devono essere 5) e mani/braccia al loro posto»] le 5 dita del rig
             Biped (Bip01 R/L Finger0..4 + falangi) restano in T-pose = mano APERTA e rigida → CURL naturale trovato
             empiricamente sul viewer (asse LOCALE z, positivo per entrambe le mani; pollice ×0.3): destra 0.42 = pugno
             morbido che avvolge il mic, sinistra 0.30 = mano rilassata lungo il fianco. I rig mixamo (dita HandIndex…)
             non matchano "finger" → nessun effetto, compat intatta. */
          /* [7.148.0 collaudo PO ×4 «il mic NON è stretto in mano, dita ancora strane»] raccolgo le ossa-dita con la
             LORO base-pose (quaternion T-pose) e le riposo via metodo RI-APPLICABILE → poseFingers(curlR,curlL,add)
             ricostruisce sempre dalla base (niente accumulo) e può essere ri-chiamato dal tuner. curl forte = PUGNO. */
          rec._fings=[];
          av.traverse(b=>{if(!b.isBone)return;const fn=(b.name||"").replace(/[^a-zA-Z0-9]/g,"").toLowerCase();
            if(fn.indexOf('finger')<0)return;const isTh=/finger0\d?$/.test(fn);
            const isL=fn.indexOf('lfinger')>=0||fn.indexOf('leftfinger')>=0;
            const fi=(!isTh&&/finger\d$/.test(fn))?parseInt(fn.slice(-1),10):-1;
            rec._fings.push({b,isTh,isL,fi,bq:b.quaternion.clone()});});
          rec.poseFingers=(cr,cl,ad)=>{rec._fings.forEach(f=>{f.b.quaternion.copy(f.bq);
            f.b.rotation.z+=(f.isL?cl:cr)*(f.isTh?0.35:1);/* curl attorno all'asse locale z (pollice ridotto) */
            if(f.fi>=0){const _fac=({1:1.0,2:0.35,3:-0.25,4:-0.9})[f.fi]||0;f.b.rotation.y+=ad*_fac;}});};/* ADduzione: chiude il ventaglio */
          rec.poseFingers(1.5,0.86,0.6);/* [7.340.0] sinistra 0.42→0.86: col braccio disteso lungo il fianco la mano deve STRINGERE il blocchetto, non tenerlo in equilibrio a dita aperte *//* [7.148.0] destra 1.5 = pugno VERAMENTE chiuso attorno al mic (tuner config H); sinistra 0.42 mano rilassata; adduzione 0.6 chiude il ventaglio */
          /* [7.335.0 collaudo PO «l'intervistatore non è disegnato bene — vedi la mano senza microfono»] la mano
             LIBERA (sinistra, lungo il fianco) regge un TACCUINO da cronista: copertina scura + block chiaro,
             agganciato all'osso mano col world-scale (pattern busta gala 7.143) → le dita semichiuse stringono
             davvero qualcosa. Se il rig non espone la mano, nessun taccuino (mai un oggetto flottante). */
          /* [7.338.0 collaudo PO «sistema la mano dell'intervistatore, sembra un film horror»] IL TACCUINO ERA UNA
             LAMA. Il 7.335.0 lo posizionava in spazio-OSSO (position.set(0,0.05·u,…) + rotation.x=0.28): ma gli assi
             locali dell'osso mano non sono quelli del mondo — misurato sul rig vero, il blocchetto (progettato
             7,5 × 1,2 × 10,5 cm) usciva con un ingombro verticale di 12,8 cm e uno spessore di 4 cm, cioè IN PIEDI e
             visto DI TAGLIO: un coltello nel pugno. Ora la geometria è a misura reale (scala dell'oggetto compensata
             come il mic, non bakata nella geometria) e l'orientamento si calcola OGNI FRAME in WORLD nel tick: la
             faccia del blocchetto guarda in alto verso la camera → non può MAI essere vista di taglio, per costruzione. */
          try{if(rec.bones.lHand){const hb=rec.bones.lHand;av.updateMatrixWorld(true);const _ws5=new THREE.Vector3();hb.getWorldScale(_ws5);
            const pad=new THREE.Group();
            const pc5=new THREE.Mesh(new THREE.BoxGeometry(0.088,0.009,0.124),new THREE.MeshStandardMaterial({color:0x232830,roughness:0.68}));pad.add(pc5);
            const pw5=new THREE.Mesh(new THREE.BoxGeometry(0.080,0.010,0.114),new THREE.MeshStandardMaterial({color:0xf2efe4,roughness:0.85}));pw5.position.y=0.007;pad.add(pw5);
            const pb5=new THREE.Mesh(new THREE.BoxGeometry(0.084,0.014,0.010),new THREE.MeshStandardMaterial({color:0x8a1a2c,roughness:0.6}));pb5.position.set(0,0.007,-0.058);pad.add(pb5);/* rilegatura: dà il verso e dice «blocchetto» a colpo d'occhio */
            pad.scale.setScalar(1/(_ws5.x||1));pad._ws=(_ws5.x||1);
            hb.add(pad);rec.pad=pad;}}catch(_e){}
          rec.axes={left:_axL,up:new THREE.Vector3(0,1,0)};
          /* base-pose QUATERNION per il tick: l'actor non ha mixer che azzera le ossa ogni frame → un += per-frame
             ACCUMULEREBBE (testa riversa all'indietro, visto in collaudo). Il tick fa copy(base)+axisRot(delta). */
          rec.pose0={hq:rec.bones.head?rec.bones.head.quaternion.clone():null,sq:rec.bones.spine?rec.bones.spine.quaternion.clone():null};
          if(_CPM_TEST){try{const b2=new THREE.Box3().setFromObject(av);window.__CPM_ACTOR={hh:hh,sc:sc,pos:av.position.toArray(),min:b2.min.toArray(),max:b2.max.toArray(),bones:Object.keys(rec.bones)};}catch(_e){}}/* hook diagnostico test-only */
          /* NIENTE clip sull'actor: le bind pose differiscono dal CH38 (la clip idle CH38 lo DEFORMAVA — arti storti,
             fianchi fluttuanti da position-track non trasferibili). Posa statica sopra + respiro/annuiti del tick. */
          return rec;
        }catch(_e){return null;}};
        const mkAv=(o)=>{
          _corpo948();const av=THREE.SkeletonUtils.clone(body.scene);
          const bb=new THREE.Box3().setFromObject(av);const hh=Math.max(0.1,bb.max.y-bb.min.y);const sc=(o.height||1.8)/hh;av.scale.set(sc*(o.girth||1),sc,sc*(o.girth||1));
          av.traverse(m=>{if(!m.isMesh)return;m.frustumCulled=false;const n=(m.name||"").toLowerCase();
            const setStd=(hex,rough)=>{m.material=new THREE.MeshStandardMaterial({color:new THREE.Color(hex),roughness:(rough!=null?rough:0.88),metalness:0.03,skinning:true});m.material.emissive=new THREE.Color(hex).multiplyScalar(0.055);};
            if(n.indexOf('shirt')>=0){if(o.pattern&&typeof kitPatternTex==='function'){const t=kitPatternTex(o.shirt,o.c2||'#f0f0f0',o.pattern);m.material=new THREE.MeshStandardMaterial({map:t,roughness:0.88,metalness:0.02,skinning:true});}else setStd(o.shirt,o.elegant?0.58:0.88);}
            else if(n.indexOf('shorts')>=0)setStd(o.pants,0.82);
            else if(n.indexOf('socks')>=0)setStd(o.socksAsPants?o.pants:(o.socks||o.pants),0.86);
            else if(n.indexOf('shoes')>=0)setStd(o.shoes!=null?o.shoes:0x141418,0.3);
            else if(n.indexOf('hair')>=0){if(o.bald){m.visible=false;}else{m.material=new THREE.MeshStandardMaterial({color:new THREE.Color(o.hair||'#221408'),roughness:0.5,metalness:0.1,skinning:true});}}
            else if(n.indexOf('body')>=0&&m.material){m.material=m.material.clone();const sk=new THREE.Color(o.skin||'#e8c39e');m.material.color=sk;if('emissive'in m.material)m.material.emissive=sk.clone().multiplyScalar(0.09);if('roughness'in m.material)m.material.roughness=0.78;if('metalness'in m.material)m.material.metalness=0.0;}});
          av.position.copy(o.at);av.rotation.y=o.rotY;scene.add(av);_glbRoots.push(av);
          const rec={root:av,bones:{},base:{}};
          av.updateMatrixWorld(true);
          av.traverse(b=>{if(!b.isBone)return;const bn=b.name||"";
            if(/mixamorig\d*Head$/i.test(bn))rec.bones.head=b;
            else if(/mixamorig\d*Spine2$/i.test(bn))rec.bones.spine=b;
            else if(/mixamorig\d*RightArm$/i.test(bn))rec.bones.rArm=b;
            else if(/mixamorig\d*RightForeArm$/i.test(bn))rec.bones.rFore=b;
            else if(/mixamorig\d*RightHand$/i.test(bn))rec.bones.rHand=b;});
          if(idle&&idle.animations&&idle.animations[0]){const mx=new THREE.AnimationMixer(av);const a=mx.clipAction(idle.animations[0]);a.play();a.timeScale=0.16;mx.setTime(R(31)*1.7);_mixers.push(mx);rec.mx=mx;}
          return rec;};
        heroAv=mkAv({shirt:heroShirt,pants:heroShorts,socks:heroShirt,shoes:0x17181c,skin:hAv.skin,hair:hAv.hair,bald:hAv.style==='bald',at:heroF.position,rotY:heroF.rotation.y,height:heroH,girth:heroG,pattern:heroPat,c2:heroC2});
        jAv=(actorJ&&actorJ.scene?mkActor(actorJ,{at:journo.position,rotY:journo.rotation.y,height:jH}):null)||mkAv({shirt:BLZ,pants:jPant,socksAsPants:true,shoes:0x101014,skin:jSkin,hair:jHair,bald:false,at:journo.position,rotY:journo.rotation.y,height:jH,girth:0.92+R(8)*0.06,elegant:true});/* [7.141.0] actor drop-in con fallback CH38 */
        // tesserino stampa con laccetto + auricolare + (donna) chioma professionale a 3 masse con riflesso
        /* [7.483.0] TESTIMONE DELLA CREDENZIALE (test-only): il tesserino e' alla TERZA segnalazione del PO
           (7.133.0 la texture, 7.466.0 il codice a barre, oggi) e le prime due volte e' stato corretto
           guardando immagini in cui e' largo quindici pixel. Qui si tengono i riferimenti per misurarne la
           GEOMETRIA in spazio mondo — dove finiscono i cordoni rispetto al collo, quanto la card e'
           staccata dal petto — che e' cio' che un'immagine piccola non puo' dire. */
        try{if(jAv&&jAv.bones.spine){const b=jAv.bones.spine;b.getWorldScale(_hV);const u=1/(_hV.y||1);
          const bad=new THREE.Group();
          // [7.133.0 collaudo PO «il tesserino del giornalista è disegnato male»] era un rettangolo bianco piatto
          //   + una banda granata → sembrava un cartoncino vuoto. Ora TEXTURE canvas di un vero pass stampa:
          //   header granata «PRESS/STAMPA», foto-sagoma, nome/testata, e un codice a barre → credenziale leggibile.
          const bcv=document.createElement('canvas');bcv.width=128;bcv.height=176;const bx=bcv.getContext('2d');
          bx.fillStyle='#f4f5f8';bx.fillRect(0,0,128,176);bx.strokeStyle='#c7ccd6';bx.lineWidth=3;bx.strokeRect(2,2,124,172);
          bx.fillStyle='#8e1f33';bx.fillRect(2,2,124,40);// header granata
          bx.fillStyle='#ffffff';bx.textAlign='center';bx.font='900 22px Arial';bx.fillText('PRESS',64,29);
          bx.fillStyle='#f4c04a';bx.font='800 11px Arial';bx.fillText('K⚽RWARD ELITE',64,15);
          // foto-sagoma (busto) su fondo azzurrino
          /* [7.483.0] EQUILIBRIO INTERNO. Guardata a 4x (`out/tesserino/petto.png`) la credenziale ha il
             peso visivo rovesciato: il CODICE A BARRE occupava 34 righe su 176 ed era l'elemento piu'
             marcato, piu' della foto e del nome. Su un pass vero il codice e' una striscia sottile in
             fondo e il blocco identificativo comanda. Foto e testa/spalle crescono, il codice dimagrisce. */
          bx.fillStyle='#dfe4ee';bx.fillRect(13,50,48,62);
          bx.fillStyle='#9aa6bd';bx.beginPath();bx.arc(37,73,13,0,Math.PI*2);bx.fill();// testa
          bx.beginPath();bx.moveTo(19,112);bx.quadraticCurveTo(37,86,55,112);bx.closePath();bx.fill();// spalle
          // nome/testata a destra
          bx.textAlign='left';bx.fillStyle='#1b2436';bx.font='800 15px Arial';bx.fillText('STAMPA',66,66);
          bx.fillStyle='#5a6478';bx.font='600 11px Arial';bx.fillText('MIXED ZONE',66,84);
          bx.fillStyle='#8e1f33';bx.fillRect(66,93,50,3);
          bx.fillStyle='#7a8398';bx.font='600 10px Arial';bx.fillText('ACCREDITO',66,108);
          // codice a barre in basso
          /* [7.466.0 collaudo PO «tesserino del giornalista mal disegnato»] IL CODICE A BARRE USCIVA DALLA CARD.
             26 barre a passo medio ~4,5px partendo da x=14 arrivano a ~131 su una texture larga 128, con il
             bordo del cartoncino a 126: le ultime barre finivano oltre il filo e la credenziale sembrava
             tagliata. Ora le barre stanno dentro una fascia dichiarata (14→114) e ci si ferma al bordo. */
          {const _b0=14,_b1=114;let bxp=_b0;for(let i=0;i<26&&bxp<_b1;i++){bx.fillStyle=(i%3===0||i%5===0)?'#1b2436':'#f4f5f8';const w2=Math.min((i%4===0)?4:2,_b1-bxp);bx.fillRect(bxp,132,w2,18);bxp+=w2+2;}}
          bx.fillStyle='#8b93a6';bx.textAlign='center';bx.font='600 9px Arial';bx.fillText('KWD-2049-STAMPA',64,164);
          const btex=new THREE.CanvasTexture(bcv);
          /* [7.483.0] MISURATO IN MONDO col testimone `__CPM_BADGE483`: la card stava 0,112 unita' davanti
             all'osso del petto, su una distanza petto-testa di 0,243 — mezza testa di stacco, ed e' il
             «galleggia» che si vede nel ritaglio a 4x. Rientra verso il petto e cala di un quinto: il
             confronto e' fra due immagini ingrandite, non fra due impressioni.
             ⚠️ E IL RIMPICCIOLIMENTO E' STATO REVOCATO DOPO AVERLO GUARDATO: portando la card a 0,070 x
             0,096 la scritta PRESS smetteva di leggersi e la credenziale diventava un rettangolo bianco —
             un difetto scambiato con un altro. La taglia resta quella di prima; cambia solo quanto e'
             appoggiata al petto. Una misura che migliora (stacco 0,112 -> 0,094) non autorizza una
             modifica che peggiora cio' che si vede. */
          const card=new THREE.Mesh(new THREE.PlaneGeometry(0.086*u,0.118*u),new THREE.MeshBasicMaterial({map:btex,side:THREE.DoubleSide}));card.position.set(0.015*u,-0.026*u,0.132*u);card.rotation.x=-0.12;bad.add(card);
          const lan1=new THREE.Mesh(new THREE.CylinderGeometry(0.0045*u,0.0045*u,0.17*u,6),new THREE.MeshBasicMaterial({color:0x8e1f33}));lan1.position.set(-0.030*u,0.092*u,0.122*u);lan1.rotation.z=0.42;bad.add(lan1);
          const lan2=new THREE.Mesh(new THREE.CylinderGeometry(0.0045*u,0.0045*u,0.17*u,6),new THREE.MeshBasicMaterial({color:0x8e1f33}));lan2.position.set(0.058*u,0.092*u,0.122*u);lan2.rotation.z=-0.42;bad.add(lan2);
          if(jAv.actor&&jAv.rotQ){/* [7.142.0] su rig Biped gli assi locali dell'osso NON sono il frame mixamo (petto/avanti):
               il tesserino va in un GRUPPO riallineato al FACING (world = rotQ) → resta sul petto su ogni rig. */
            jAv.root.updateMatrixWorld(true);const _qb=new THREE.Quaternion();b.getWorldQuaternion(_qb);
            const wr=new THREE.Group();wr.quaternion.copy(_qb).invert().multiply(jAv.rotQ);wr.add(bad);b.add(wr);}
          else b.add(bad);
          _bad483={card:card,lan1:lan1,lan2:lan2,spine:b,head:(jAv.bones&&jAv.bones.head)||null};}}catch(_e){}
        try{if(jAv&&jAv.bones.head&&!jAv.actor){/* [7.142.0] actor: capelli VERI coprono l'orecchio + assi Biped ≠ mixamo → niente auricolare */
          const b=jAv.bones.head;b.getWorldScale(_hV);const u=1/(_hV.y||1);
          const ep=new THREE.Mesh(new THREE.SphereGeometry(0.017*u,8,6),new THREE.MeshStandardMaterial({color:0x15161a,roughness:0.4}));ep.position.set(0.088*u,0.028*u,0.012*u);b.add(ep);
          if(female&&!(jAv&&jAv.actor)){/* [7.141.0] il modello actor ha capelli VERI modellati → mai chioma procedurale sopra *//* [7.133.1 collaudo PO «voglio sperare che non siano questi i capelli, terribili!»] LEZIONE 7.53.4
               (capelli intro): su un CH38 con capigliatura BAKED, ogni geometria di correzione su corona/lati/fronte
               legge come «casco/colla» e finisce per COPRIRE il viso (era il mushroom sulla fronte). RISOLUZIONE
               DEFINITIVA: NIENTE geometria davanti/sopra — si tiene la capigliatura CH38 (mesh Hair tinta jHair, pulita,
               come eroe e 21 giocatori) e si aggiunge SOLO una massa DIETRO la nuca che scende sulle spalle (z<0, sotto
               la corona → impossibile che tocchi fronte/viso PER COSTRUZIONE): capelli raccolti/lunghi dietro, femminili. */
            const hm=new THREE.MeshStandardMaterial({color:new THREE.Color(jHair),roughness:0.62,metalness:0.05});
            const bk=new THREE.Mesh(new THREE.SphereGeometry(0.075*u,18,16),hm);bk.scale.set(0.98,1.75,0.78);bk.position.set(0,-0.050*u,-0.088*u);b.add(bk);// SOLO dietro: top ~+0.08 (sotto corona +0.10), tutto z<0 → mai sul viso
          }}}catch(_e){}
        heroF.visible=false;journo.visible=false;_glbUp167=true;mic.visible=true;/* [7.167.0] CH38 agganciato: mic in mano, procedurali mai mostrati */
      }).catch(()=>{});
    }
    // ── animazione: quasi-fermi, respiro, annuiti, gaze, postura emotiva, mic in mano ──
    const _nod=(t,per,ph,amp)=>{const u2=((t+ph)%per)/per;return u2<0.10?Math.sin(u2/0.10*Math.PI)*amp:0;};
    const _ctxPitch=ctx==='loss'?0.15:ctx==='win'?-0.13:0.02;/* [7.133.0] postura EROE: sconfitta capo chino, vittoria mento CHIARAMENTE su (era -0.05 → leggeva ancora basso) */
    let _tkLast=0;
    const tick=()=>{if(disposed)return;const el=(Date.now()-t0)/1000;
      const _mdt=Math.min(0.06,el-_tkLast||0.016);_tkLast=el;_mixers.forEach(m=>m.update(_mdt));
      // fallback procedurale: solo respiro leggero (niente dondolii)
      heroF.position.y=Math.sin(el*1.05)*0.008;journo.position.y=Math.sin(el*0.92+1)*0.007;
      // micro-regia sulle OSSA (post-mixer): gaze reciproco + annuiti + respiro + emozione dal risultato
      if(heroAv&&heroAv.bones.head){const b=heroAv.bones.head;
        b.rotation.x+=_ctxPitch+_nod(el,7.0,R(11)*5,0.09);
        b.rotation.y+=0.24+Math.sin(el*0.33)*0.05+((el%9)<1.6?-0.34:0);/* ogni ~9s guarda verso la camera per ~1.6s */
      }
      if(heroAv&&heroAv.bones.spine)heroAv.bones.spine.rotation.x+=Math.sin(el*1.05)*0.012+(ctx==='loss'?0.045:0);
      /* [7.483.0] la geometria della credenziale, letta in MONDO e non sugli euler locali: la lezione del
         7.479 e' che un valore scritto su un osso non e' una posizione finche' non si guarda dove finisce. */
      if(typeof window!=='undefined'&&window.__CPM_BADGE483!==undefined&&_bad483){try{
        const _P=o=>{o.updateMatrixWorld(true);const v=new THREE.Vector3();o.getWorldPosition(v);return {x:+v.x.toFixed(4),y:+v.y.toFixed(4),z:+v.z.toFixed(4)};};
        /* ⚠️ l'estremo del cilindro sta a meta' della SUA altezza, non a 0,5: il cilindro unitario e'
           un'assunzione, e la prima stesura di questa sonda l'ha fatta (misurando cordoni piu' lunghi
           del vero). Si legge la geometria invece di darla per scontata. */
        const _cap=(m,segno)=>{m.updateMatrixWorld(true);const h=(m.geometry&&m.geometry.parameters&&m.geometry.parameters.height)||1;
          const v=new THREE.Vector3(0,segno*h*0.5,0);v.applyMatrix4(m.matrixWorld);return {x:+v.x.toFixed(4),y:+v.y.toFixed(4),z:+v.z.toFixed(4)};};
        window.__CPM_BADGE483={card:_P(_bad483.card),spina:_P(_bad483.spine),testa:_bad483.head?_P(_bad483.head):null,
          l1alto:_cap(_bad483.lan1,1),l1basso:_cap(_bad483.lan1,-1),l2alto:_cap(_bad483.lan2,1),l2basso:_cap(_bad483.lan2,-1),
          cardH:+(_bad483.card.geometry.parameters.height*_bad483.card.scale.y).toFixed(4),cardW:+(_bad483.card.geometry.parameters.width*_bad483.card.scale.x).toFixed(4)};
      }catch(_e){}}
      // [7.133.0 collaudo PO «l'intervistatore non deve stare col capo chinato perché l'eroe ha perso»] la giornalista
      //   è NEUTRALE al risultato: postura professionale FISSA (mento LEVATO verso l'eroe più alto, mai _ctxPitch),
      //   che NON dipende da ctx → non condivide la dejection dell'eroe. Solo annuiti d'ascolto.
      if(jAv&&jAv.bones.head){const b=jAv.bones.head;const _dhx=-0.11+_nod(el,5.4,R(12)*4,0.09);
        if(jAv.actor&&jAv.pose0&&jAv.pose0.hq){b.quaternion.copy(jAv.pose0.hq);jAv.axisRot(b,jAv.axes.left,_dhx-0.03+_nod(el,5.4,R(12)*4,0.05));jAv.axisRot(b,jAv.axes.up,0.32+Math.sin(el*0.5)*0.03);}/* [7.142.0] actor: base QUATERNION + delta world-space · [7.147.0 collaudo PO «espressione disinteressata»] il volto è BAKED → INGAGGIO posturale: più girata sull'eroe (0.24→0.32 con micro-oscillazione) + annuiti d'ascolto più presenti */
        else{b.rotation.x+=_dhx;b.rotation.y+=-0.26;}}
      if(jAv&&jAv.bones.spine){const _dsx=-0.03+Math.sin(el*0.9+1.3)*0.010;
        if(jAv.actor&&jAv.pose0&&jAv.pose0.sq){const b=jAv.bones.spine;b.quaternion.copy(jAv.pose0.sq);jAv.axisRot(b,jAv.axes.left,_dsx);}else jAv.bones.spine.rotation.x+=_dsx;}
      // [7.128.0 collaudo PO «il microfono ATTRAVERSA la mano, risolvi DEFINITIVAMENTE»] CAUSA vera: il mic era una mesh
      //   TRACCIATA in world-space sull'osso → ogni minimo scarto con la mano SKINNATA lo faceva compenetrare. FIX
      //   STRUTTURALE: il mic è ora PARENTATO come FIGLIO dell'osso rHand → segue ESATTAMENTE la mano, impossibile che
      //   passi attraverso (è nel frame della mano). Scala compensata (getWorldScale, lezione 7.37.0). Il grip è nelle
      //   DITA (offset lungo avambraccio→mano) e la capsula è tenuta VERTICALE in world (+ lieve virata verso l'eroe),
      //   ricalcolando l'orientamento locale ogni frame → mai "verso di lei", mai dentro il corpo.
      if(jAv&&!jAv.actor&&jAv.bones.rArm&&jAv.bones.rFore){jAv.bones.rArm.rotation.set(0.98,-0.30,-0.98);jAv.bones.rFore.rotation.set(0.05,0.38,-0.26);}/* [7.142.0] Eulers per-rig SOLO sul CH38 fallback; l'actor è posato una volta in mkActor (world-space) */
      if(jAv&&jAv.bones.rHand&&jAv.bones.rFore){
        if(!mic._parented){jAv.bones.rHand.add(mic);const _ws=new THREE.Vector3();jAv.bones.rHand.getWorldScale(_ws);mic._ws=(_ws.x||1);mic.scale.setScalar(1/mic._ws);mic._parented=true;}
        jAv.root.updateMatrixWorld(true);
        jAv.bones.rHand.getWorldPosition(_hV);// polso (world)
        jAv.bones.rFore.getWorldPosition(_hV2);// avambraccio (world)
        _hV3.copy(_hV).sub(_hV2).normalize();// direzione avambraccio→mano = verso le DITA
        jAv.bones.rHand.getWorldQuaternion(_qPar);
        // [7.148.0] tuner test-only: sweep di posizione (fwd/her/up), lean e curl dita in una sola sessione
        const _MT=(_CPM_TEST&&window.__CPM_MICT)||null;
        if(_MT&&jAv.actor&&jAv.poseFingers)jAv.poseFingers(_MT.fcR??1.05,_MT.fcL??0.42,_MT.fadd??0.42);
        const _ac=jAv.actor;/* [7.148.0] valori CONVERGIUTI sul tuner (config H, screenshot): mic DENTRO il pugno */
        const _lean=_MT?(_MT.lean??(_ac?0.10:0.24)):(_ac?0.10:0.24);
        const _fwd=_MT?(_MT.fwd??(_ac?0.04:0.085)):(_ac?0.04:0.085);
        const _her=_MT?(_MT.her??(_ac?0.08:0)):(_ac?0.08:0);/* componente palmo-interno: il crossover che porta l'asta nel pugno */
        const _upo=_MT?(_MT.up??(_ac?0.01:0.015)):(_ac?0.01:0.015);
        // dir-verso-eroe ORIZZONTALE (proxy del lato-palmo, davanti al petto) → riusata per orientamento E posizione
        _hHer.set(0,0,0);
        if(heroAv&&heroAv.bones.head){heroAv.bones.head.getWorldPosition(_hV4);_hV4.sub(_hV);_hV4.y=0;if(_hV4.lengthSq()>1e-4)_hHer.copy(_hV4).normalize();}
        // capsula VERTICALE in world (+ virata verso l'eroe) → orientamento locale = qPar⁻¹·qDes
        _shf.copy(_hUp).addScaledVector(_hHer,_lean).normalize();
        _qDes.setFromUnitVectors(_hUp,_shf);
        mic.quaternion.copy(_qPar).invert().multiply(_qDes);
        // grip: offset lungo forearm→dita (_hV3) + verso il palmo/eroe (_hHer) + verticale → bone-LOCAL (÷scala, ·qPar⁻¹)
        _hV4.copy(_hV3).multiplyScalar(_fwd).addScaledVector(_hHer,_her).addScaledVector(_hUp,_upo);/* [7.148.0] +componente palmo-interno: il mic era FUORI dalle dita (a lato), ora passa DENTRO il pugno */
        _hV4.applyQuaternion(_qPar.clone().invert()).multiplyScalar(1/mic._ws);
        mic.position.copy(_hV4);
      }
      /* [7.338.0] IL TACCUINO SI TIENE PIATTO, MAI DI TAGLIO. Stesso mestiere del mic (7.128.0): l'oggetto è figlio
         dell'osso mano — quindi lo segue sempre — ma posizione e assetto si ricalcolano in WORLD ogni frame:
         · faccia (asse corto) verso l'ALTO inclinata verso la CAMERA → si vede sempre la superficie, mai il bordo;
         · lato lungo lungo la direzione busto→mano (fuori dal corpo) → il blocchetto non entra nel maglione;
         · posizione = mano + un filo verso le dita e verso l'esterno → appoggiato sul pugno, non infilzato dentro. */
      if(jAv&&jAv.pad&&jAv.bones.lHand&&jAv.bones.lFore&&jAv.bones.spine){
        const pd=jAv.pad;jAv.root.updateMatrixWorld(true);
        jAv.bones.lHand.getWorldPosition(_pV);jAv.bones.lFore.getWorldPosition(_pV2);
        _pFing.copy(_pV).sub(_pV2).normalize();/* polso→dita */
        jAv.bones.spine.getWorldPosition(_pV2);
        _pAway.copy(_pV).sub(_pV2);_pAway.y=0;if(_pAway.lengthSq()<1e-5)_pAway.set(0,0,1);_pAway.normalize();/* busto→mano, orizzontale = via dal corpo */
        _pCam.copy(cam.position).sub(_pV).normalize();
        /* [7.340.0] col braccio disteso lungo il fianco il blocchetto si PORTA, non si regge su un vassoio:
           lato lungo lungo il braccio (verso le dita), faccia girata verso la CAMERA — così resta un rettangolo
           leggibile da ogni inquadratura e nasce DENTRO il pugno, non accanto alla mano. */
        const _pLong=_pFing.clone();if(_pLong.lengthSq()<1e-6)_pLong.copy(_hUp).negate();_pLong.normalize();
        _pN.copy(_pCam).multiplyScalar(0.86).addScaledVector(_hUp,0.30);
        _pN.addScaledVector(_pLong,-_pN.dot(_pLong));/* ortogonale al lato lungo (che resta esatto) */
        if(_pN.lengthSq()<1e-5)_pN.copy(_hUp);_pN.normalize();
        _pRt.crossVectors(_pN,_pLong).normalize();/* base destrorsa: x = y × z */
        _m4.makeBasis(_pRt,_pN,_pLong);_qD2.setFromRotationMatrix(_m4);
        jAv.bones.lHand.getWorldQuaternion(_qP2);
        pd.quaternion.copy(_qP2).invert().multiply(_qD2);
        /* [7.340.0] il blocchetto PENDE sotto la presa e sta FUORI dal piano del palmo: centrato ~7 cm oltre il
           pugno lungo il braccio (la mano ne stringe il bordo alto) e staccato di ~3 cm lungo la propria normale,
           altrimenti le dita lo attraversano (compenetrazione vista a schermo). */
        _pOff.copy(_pLong).multiplyScalar(0.072).addScaledVector(_pN,0.030);
        _pOff.applyQuaternion(_qP2.clone().invert()).multiplyScalar(1/(pd._ws||1));
        pd.position.copy(_pOff);
      }
      /* [7.338.0] SONDA test-only: posizioni/ingombri VERI di mani, mic e taccuino (in world) + distanza del
         taccuino dall'asse del busto → la mano si misura, non si giudica a occhio (lezione 7.206/7.246). */
      if(_CPM_TEST&&jAv&&typeof window!=='undefined'){try{
        const _P=(o)=>{const v=new THREE.Vector3();o.getWorldPosition(v);return[+v.x.toFixed(3),+v.y.toFixed(3),+v.z.toFixed(3)];};
        const _B=(o)=>{const b=new THREE.Box3().setFromObject(o);return{min:b.min.toArray().map(n=>+n.toFixed(3)),max:b.max.toArray().map(n=>+n.toFixed(3))};};
        const _o={actor:!!jAv.actor,female:!!female,rotY:+((jAv.root&&jAv.root.rotation.y)||0).toFixed(3),
          lFore:jAv.bones.lFore?_P(jAv.bones.lFore):null,lArm:jAv.bones.lArm?_P(jAv.bones.lArm):null,rFore:jAv.bones.rFore?_P(jAv.bones.rFore):null,rArm:jAv.bones.rArm?_P(jAv.bones.rArm):null,
          rHand:jAv.bones.rHand?_P(jAv.bones.rHand):null,lHand:jAv.bones.lHand?_P(jAv.bones.lHand):null,
          spine:jAv.bones.spine?_P(jAv.bones.spine):null,head:jAv.bones.head?_P(jAv.bones.head):null,
          mic:mic?{p:_P(mic),bb:_B(mic)}:null,pad:jAv.pad?{p:_P(jAv.pad),bb:_B(jAv.pad)}:null};
        if(jAv.pad&&jAv.bones.lHand){const a=new THREE.Vector3().fromArray(_o.pad.p),h=new THREE.Vector3().fromArray(_o.lHand);_o.padFromHand=+a.distanceTo(h).toFixed(3);
          /* [7.340.0] L'INVARIANTE VERO non è «il taccuino è orizzontale» (col braccio disteso PENDE dal pugno,
             ed è giusto così) ma «non lo si vede DI TAGLIO»: quanto la sua faccia è girata verso la camera.
             1 = faccia piena in vista · 0 = solo il bordo, cioè la lama del collaudo «film horror». */
          const _pq=new THREE.Quaternion();jAv.pad.getWorldQuaternion(_pq);
          const _nn=new THREE.Vector3(0,1,0).applyQuaternion(_pq);
          const _tc=cam.position.clone().sub(a).normalize();
          _o.padFace=+Math.abs(_nn.dot(_tc)).toFixed(3);}
        /* [7.340.0] misure in SPAZIO PERSONAGGIO derivate dallo scheletro (asse laterale = congiungente spalla-spalla):
           «la mano è fuori dal busto?» si risponde con un numero, non a occhio — e la risposta vale su ogni rig. */
        if(jAv.axes2&&_o.spine){const _L=jAv.axes2.lat,_F=jAv.axes2.fwd,_sp=new THREE.Vector3().fromArray(_o.spine);
          const _pj=(arr)=>{if(!arr)return null;const d=new THREE.Vector3().fromArray(arr).sub(_sp);
            return{lat:+d.dot(_L).toFixed(3),fwd:+d.dot(_F).toFixed(3),dy:+d.y.toFixed(3)};};
          _o.body={lHand:_pj(_o.lHand),lFore:_pj(_o.lFore),lArm:_pj(_o.lArm),rHand:_pj(_o.rHand),pad:_o.pad?_pj(_o.pad.p):null};}
        /* proiezione su schermo (px del canvas): la probe ritaglia ESATTAMENTE attorno alle mani */
        const _cv=renderer.domElement,_wpx=_cv.clientWidth||W(),_hpx=_cv.clientHeight||H();
        const _prj=(arr)=>{if(!arr)return null;const v=new THREE.Vector3().fromArray(arr).project(cam);return[Math.round((v.x*0.5+0.5)*_wpx),Math.round((-v.y*0.5+0.5)*_hpx)];};
        _o.px={w:_wpx,h:_hpx,rHand:_prj(_o.rHand),lHand:_prj(_o.lHand),mic:_o.mic?_prj(_o.mic.p):null,pad:_o.pad?_prj(_o.pad.p):null};
        window.__CPM_IVRIG=_o;}catch(_e){}}
      flashes.forEach(f=>{if(f.t<0&&rnd()<0.010)f.t=0;if(f.t>=0){f.t+=0.05;const o=Math.max(0,1-f.t*3.2);f.sp.material.opacity=o;if(o>0.6)flashLight.intensity=1.5;if(f.t>0.4)f.t=-1;}});
      flashLight.intensity*=0.86;
      cam.position.x=camVX+Math.sin(el*0.13)*0.10;cam.lookAt(0.08,0.62,0);
      renderer.render(scene,cam);misuraCorpi212('intervista',scene,cam);/* [giro 212] testimone dei corpi, solo con __CPM_G212W */raf=requestAnimationFrame(tick);};
    // ── camera TV busto-su (variazione seedata del taglio) ──
    const cam=new THREE.PerspectiveCamera(44,W()/H(),0.1,50);cam.position.set(camVX,camVY,4.7);cam.lookAt(0.08,0.62,0);
    raf=requestAnimationFrame(tick);
    return()=>{disposed=true;if(raf)cancelAnimationFrame(raf);
      try{_glbRoots.forEach(r=>{try{scene.remove(r);}catch(_e){}});/* geometrie GLB condivise con _glbCache → fuori dalla scena PRIMA del dispose */
        scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m.map)m.map.dispose();m.dispose();});}});renderer.dispose();host.removeChild(renderer.domElement);}catch(_e){}};
  },[]);
  /* [7.302.0] host OPACO (come PresentationStage3D): se il canvas manca o è più corto, l'area resta
     scura invece di lasciar vedere la pagina sotto. */
  return <div ref={ref} style={{position:"absolute",inset:0,zIndex:0,pointerEvents:"none",overflow:"hidden",background:"#07080d"}}/>;
}
/* [7.52.0 direttiva PO «la premiazione deve valere un Pallone d'Oro»] GALA 3.0 — riscrittura completa:
   PRESENTATORE/PRESENTATRICE dinamici dal motore (uomo in SMOKING con camicia+papillon · donna in TAILLEUR con
   chioma professionale — mai abiti sportivi), animazioni da CERIMONIA (idle 0.15 + respiro + gesti di mano quando
   parla + gaze platea/busta — niente riscaldamento) · BUSTA 3D VERA in mano (si APRE al reveal: aletta + cartoncino
   dorato che scivola fuori, con pausa di suspense) · VINCITORE = l'avatar della CARRIERA (pelle/capelli/altezza/
   corporatura dalle stesse formule del match) che ENTRA sul palco, riceve il TROFEO nelle mani (pattern 7.24.1) e
   posa per la foto mentre il presentatore applaude · REGIA TV a beat (largo → presentatore → dettaglio busta →
   vincitore/trofeo → panoramica) con stacchi dt-corretti morbidi · PALCO da evento internazionale (colonne luminose,
   LED laterali, tappeto, fondale a pannelli, spot dinamici) + PUBBLICO in silhouette con applauso e flash dei
   fotografi · trofeo PBR oro (metalness 1) sotto spot dedicato · VARIETÀ seedata (genere/outfit/tema luci/taglio) ·
   cue AUDIO predisposte via cpmEmit("GalaCue") per il futuro audio layer. ⚠️ CH38: volto/occhi bakati → niente
   blink/espressioni facciali: l'espressività è POSTURALE. Fallback procedurale elegante (mai scena vuota). */
/* [7.292.0 direttiva PO «la presentazione della squadra la cambierei, non mi piace che e' alla prima giornata
   del campionato ma organizzerei un evento allo stadio (anche primavera) prima dell'avvio del campionato»]
   LA SERATA DI PRESENTAZIONE, scena a se'. Dal 7.13.0 la presentazione era un OVERLAY sul walkout della prima
   gara casalinga: nasceva quindi DENTRO una giornata di campionato, che e' esattamente cio' che il PO non
   voleva. Ora e' un evento suo, allo stadio, PRIMA che il campionato cominci — e vale anche in Primavera.
   Scena standalone (pattern GalaStage3D/InterviewStage3D): stadio vero via `buildStadium`, prato, squadra
   schierata a centrocampo, fari, fuochi d'artificio sul finale, camera che gira attorno alla fila.
   I calciatori sono i CH38 clonati (SkeletonUtils) e restano INVISIBILI finche' il modello non e' agganciato
   — regola «mai burattini in campo» (7.9.3/7.8.19); senza GLB la scena mostra lo stadio e basta. */
/* [7.947 — ANCHE LA PRESENTAZIONE E' IN 2D. Direttiva PO: «anche la presentazione della squadra deve
   essere in 2D, anche se nello stadio ma senza CH38. Il CH38 deve essere usato - al momento - solo
   negli highlights dell'eroe».]
   Lo stadio resta, ma disegnato: due anelli di tribuna con la folla a puntini nei colori del club,
   quattro torri faro, il prato con cerchio di centrocampo. La squadra sono i VISI della libreria SVG
   schierati davanti alla curva; nei battiti successivi sale in primo piano un giocatore per volta, col
   numero sulla maglia. Nessun WebGL, nessun modello, nessun asset: DOM e CSS.
   Stessa firma di PresentationStage3D — lo scambio e' una riga sola. */
/* [7.948 — LE SCHERMATE DEVONO ESSERE COERENTI FRA LORO. Direttiva PO, insieme a «anche le altre
   scenografie, se lo ritieni opportuno, puoi riusarle senza CH38».]
   Da qui in avanti le cerimonie parlano tutte la stessa lingua, e sono TRE regole sole:
     (a) la SCENOGRAFIA e' quella 3D che c'e' gia', costruita senza i corpi CH38 (`senzaCorpi`);
     (b) le PERSONE sono i visi della libreria SVG, sovrapposti in 2D;
     (c) il MARCHIO e' questa striscia, identica ovunque: logo e nome del gioco, stemma e nome per
         intero della squadra, sponsor. E' cio' che il PO ha chiesto per il pannello stampa, e messo
         in una striscia sola vale per tutte le scene senza doverlo ridisegnare ogni volta.
   Prima di questa regola ogni scena aveva un fondale suo: il gala' un teatro in CSS, l'intervista un
   muro in CSS, la presentazione lo stadio vero. Tre linguaggi per lo stesso gioco. */
/* [7.948 testimone inerte] conta i CORPI CH38 davvero aggiunti a una scena di cerimonia. La rete non
   basta: dopo il ritratto dell'avatar il modello e' in CACHE e non viene piu' richiesto, quindi un
   guardiano che guarda le richieste non distingue «non c'e'» da «c'era gia'». */
function _corpo948(){try{if(typeof window!=='undefined')window.__CPM_CORPI948=(window.__CPM_CORPI948|0)+1;}catch(_e){}}
/* [7.949 — IL PULLMAN E' L'ULTIMA CERIMONIA SENZA CH38, e chiude la famiglia che il PO aveva elencato:
   interviste, premiazioni, cerimonie, pullman scoperto. Stessa regola delle altre tre: scenografia 3D
   che c'era gia' (bus, strada, folla) senza i corpi, visi della libreria sopra, striscia comune. */
function ParataScena2D({club,avatarId=0,heroNum=10}){
  const _squadra=React.useMemo(()=>{const a=[];
    for(let i=0;i<7;i++)a.push({n:i+2,seme:"parata-"+((club&&club.id)||"x")+"-"+i});
    return a;},[club]);
  return(
    <div aria-hidden="true" data-cpm="parata2d" style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none",background:"transparent"}}>
      <div style={{position:"absolute",left:0,right:0,top:"34%",display:"flex",alignItems:"flex-end",
        justifyContent:"center",gap:6,padding:"0 10px"}}>
        <div style={{textAlign:"center",filter:"drop-shadow(0 6px 16px rgba(0,0,0,0.6))"}}>
          {(()=>{try{return <Figurina tipo="giocatore" chiave={"eroe-"+avatarId} larg={46}/>;}catch(_e){return null;}})()}
          <div style={{marginTop:2,fontSize:FS.caption,fontWeight:900,color:"#fff",
            textShadow:"0 1px 4px rgba(0,0,0,0.85)"}}>{heroNum||10}</div>
        </div>
        {_squadra.map((q,i)=>(<div key={i} style={{textAlign:"center",opacity:0.9,
          filter:"drop-shadow(0 3px 9px rgba(0,0,0,0.55))"}}>
          {(()=>{try{return <Figurina tipo="giocatore" chiave={q.seme} larg={27}/>;}catch(_e){return null;}})()}
        </div>))}
      </div>
      <StrisciaScena948 club={club} tono={"#d4a017"}/>
    </div>);
}
/* [7.995.0 PO «disegnerei in maniera molto bella il tavolo della sala stampa con il microfono»] IL TAVOLO.
   Un disegno vettoriale (SVG, nessun WebGL, nessun volto): piano in legno con riflesso, tovaglia coi colori del
   club e il marchio del gioco, segnaposto col nome dell'eroe, tre microfoni con la spugna e il cubetto colorato
   della testata (colori e sigle dei giornalisti VERI della carriera), bottiglietta con l'etichetta dello
   sponsor del club e un bicchiere. Sta davanti al pannello, nella fascia che il modale lascia vedere.
   Rosso __CPM_NO_TAVOLO24. */
function TavoloStampa24({club=null,nome="",testate=[],sponsor=""}){
  const c1=(club&&club.c)||"#8e1f33",c2=(club&&club.c2)||"#f0b33a";
  const lum=(h)=>{try{return (typeof hexLum==="function")?hexLum(h):0.5;}catch(_e){return 0.5;}};
  const tela=lum(c1)>0.8?(lum(c2)<0.8?c2:"#1f2937"):c1;/* una tovaglia bianca su pannello bianco sparirebbe */
  const ink=lum(tela)>0.55?"#0f172a":"#ffffff";
  const T=(testate&&testate.length?testate:[{c:"#ef4444",s:"TV"},{c:"#3b82f6",s:"RS"},{c:"#7c3aed",s:"CS"}]).slice(0,3);
  const cog=_no108("10")?String(nome||"").trim().toUpperCase():(String(nome||"").trim().split(/\s+/).slice(-1)[0]||"").toUpperCase();/* [giro 108 G180-10] sulla targa il solo cognome: il nome intero si troncava («MASSIMILIANO BAR») */
  const uid="t24";
  const mics=[{x:172,h:40,r:-10},{x:200,h:46,r:0},{x:228,h:39,r:10}];
  return(
    <svg data-cpm="tavolo24" viewBox="0 0 400 130" preserveAspectRatio="xMidYMax meet" style={{width:"100%",height:"100%",display:"block",overflow:"visible"}}>
      <defs>
        <linearGradient id={uid+"legno"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a8754b"/><stop offset=".55" stopColor="#7c5233"/><stop offset="1" stopColor="#5b3a22"/></linearGradient>
        <linearGradient id={uid+"riflesso"} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0"/><stop offset=".5" stopColor="#fff" stopOpacity=".28"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient>
        <linearGradient id={uid+"tela"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={tela}/><stop offset="1" stopColor={tela} stopOpacity=".78"/></linearGradient>
        <linearGradient id={uid+"ombraTela"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity=".28"/><stop offset=".25" stopColor="#000" stopOpacity="0"/><stop offset="1" stopColor="#000" stopOpacity=".22"/></linearGradient>
        <linearGradient id={uid+"spugna"} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4b5563"/><stop offset="1" stopColor="#111827"/></linearGradient>
        <linearGradient id={uid+"acqua"} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#bfe3f5" stopOpacity=".85"/><stop offset=".45" stopColor="#ffffff" stopOpacity=".95"/><stop offset="1" stopColor="#8ec9e6" stopOpacity=".85"/></linearGradient>
        <filter id={uid+"ombra"} x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="2.4" floodColor="#0f172a" floodOpacity=".32"/></filter>
      </defs>
      {/* ombra del tavolo sul pannello */}
      <ellipse cx="200" cy="86" rx="210" ry="10" fill="#0f172a" opacity=".16"/>
      {/* piano: trapezio in prospettiva, bordo frontale e riflesso */}
      <polygon points="22,72 378,72 400,86 0,86" fill={"url(#"+uid+"legno)"} filter={"url(#"+uid+"ombra)"}/>
      <polygon points="22,72 378,72 384,76 16,76" fill={"url(#"+uid+"riflesso)"}/>
      <rect x="0" y="85" width="400" height="4" fill="#4a2f1b"/>
      {/* tovaglia coi colori del club: pieghe morbide e fascia col marchio */}
      <rect x="0" y="89" width="400" height="41" fill={"url(#"+uid+"tela)"}/>
      {[40,95,150,250,305,360].map(x=>(<rect key={x} x={x} y="89" width="10" height="41" fill="#fff" opacity=".05"/>))}
      <rect x="0" y="89" width="400" height="41" fill={"url(#"+uid+"ombraTela)"}/>
      <rect x="130" y="93" width="140" height="22" rx="3" fill="#ffffff" opacity={ink==="#ffffff"?0.96:0.9}/>
      {(typeof window!=='undefined'&&window.__CPM_NO_G144M)?(<text data-cpm="marchio144t" x="200" y="108.5" textAnchor="middle" fontFamily="inherit" fontWeight="900" fontSize="12" fill="#7a1526">K<tspan fill="none" stroke="#7a1526" strokeWidth="2.2" dy="-1">●</tspan><tspan dy="1">rward </tspan><tspan fontStyle="italic" fontWeight="700" fill={lum(c2)<0.8?c2:"#b45309"}>Elite</tspan></text>):(
      /* [giro 144 PO-346] «Korward» e' un testo: la «o» e' la lettera vera, che a peso 900 e' gia' un anello pieno della sua altezza (il
         «●» con contorno sporgeva sopra la riga e il DOM leggeva il simbolo). Rosso __CPM_NO_G144M. */
      <text data-cpm="marchio144t" x="200" y="108.5" textAnchor="middle" fontFamily="inherit" fontWeight="900" fontSize="12" fill="#7a1526">Korward <tspan fontStyle="italic" fontWeight="700" fill={lum(c2)<0.8?c2:"#b45309"}>Elite</tspan></text>)}
      {/* bottiglietta con l'etichetta dello sponsor e il bicchiere */}
      <g filter={"url(#"+uid+"ombra)"} transform="translate(330 74) scale(1.45) translate(-330 -74)">
        <path d="M318,74 L318,50 Q318,44 322,41 L322,34 L330,34 L330,41 Q334,44 334,50 L334,74 Z" fill={"url(#"+uid+"acqua)"} stroke="#7fb3cc" strokeWidth=".8"/>
        <rect x="321" y="30" width="10" height="5" rx="1.5" fill="#1d4ed8"/>
        <rect x="318" y="54" width="16" height="11" fill="#ffffff"/><rect x="318" y="54" width="16" height="2" fill={tela}/>
        <text x="326" y="61.5" textAnchor="middle" fontFamily="inherit" fontWeight="800" fontSize="3.4" fill="#0f172a">{String(sponsor||"").slice(0,12)}</text>
        <path d="M342,74 L344,56 L356,56 L358,74 Z" fill={"url(#"+uid+"acqua)"} stroke="#9cc5d8" strokeWidth=".7" opacity=".9"/>
        <path d="M343.4,62 L356.6,62 L358,74 L342,74 Z" fill="#9fd4ee" opacity=".55"/>
      </g>
      {/* segnaposto col nome */}
      <g filter={"url(#"+uid+"ombra)"} transform="translate(110 74) scale(1.35) translate(-128 -74)">
        <polygon points="92,74 164,74 160,58 96,58" fill="#ffffff"/>
        <rect x="96" y="58" width="64" height="1.6" fill={tela}/>
        <text x="128" y="70.5" textAnchor="middle" fontFamily="inherit" fontWeight="900" fontSize={cog.length>12?6.5:8} fill="#0f172a">{cog.slice(0,16)}</text>
      </g>
      {/* tre microfoni: asta, cubetto della testata, spugna */}
      {mics.map((m,i)=>{const t=T[i%T.length];const top=74-m.h;return(
        <g key={i} transform={"rotate("+m.r+" "+m.x+" 74) translate("+m.x+" 74) scale(1.55) translate("+(-m.x)+" -74)"} filter={"url(#"+uid+"ombra)"}>
          <ellipse cx={m.x} cy="74" rx="9" ry="2.6" fill="#1f2937"/>
          <rect x={m.x-1.3} y={top+14} width="2.6" height={m.h-14} rx="1.2" fill="#9ca3af"/>
          <rect x={m.x-7} y={top+12} width="14" height="11" rx="2" fill={t.c}/>
          <text x={m.x} y={top+20} textAnchor="middle" fontFamily="inherit" fontWeight="900" fontSize="5.4" fill="#ffffff">{t.s}</text>
          <rect x={m.x-5.5} y={top} width="11" height="14" rx="5.5" fill={"url(#"+uid+"spugna)"}/>
          <rect x={m.x-3.5} y={top+2} width="2.2" height="8" rx="1.1" fill="#ffffff" opacity=".18"/>
        </g>);})}
    </svg>);
}
function StrisciaScena948({club,tono}){
  const c1=(club&&club.c)||"#8e1f33", c2=(club&&club.c2)||"#f0b33a";
  const nome=(club&&(club.n||club.name))||"Il club";
  const spon=sponsorDi947(club);
  return(
    <div style={{position:"absolute",left:0,right:0,bottom:0,display:"flex",alignItems:"center",
      justifyContent:"space-between",gap:8,padding:"6px 10px",pointerEvents:"none",
      background:_no108("10")?"linear-gradient(180deg,rgba(248,250,252,0.94),rgba(238,242,247,0.97))":TINTE.sup,
      borderTop:"1px solid "+(_no108("10")?"rgba(15,23,42,0.12)":TINTE.bordo)}}>
      {(typeof window!=='undefined'&&window.__CPM_NO_G142M)?(
      <span style={{display:"inline-flex",alignItems:"center",gap:3,fontWeight:900,fontSize:FS.caption,
        letterSpacing:.2,color:_no108("10")?"#7a1526":TINTE.testo,whiteSpace:"nowrap"}} data-cpm="marchio142">
        K<span style={{display:"inline-block",width:8,height:8,borderRadius:"50%",
          border:"2px solid "+(_no108("10")?"#7a1526":TINTE.testo),boxSizing:"border-box"}}/>rward
        <span style={{fontWeight:700,fontStyle:"italic",color:_no108("10")?"#92400e":TINTE.oro}}>Elite</span>
      </span>):(
      /* [giro 142 D23 PO-337 «K O rward Elite»] IL MARCHIO E' UNA PAROLA. La riga era un contenitore flex con spazio 3 px fra
         OGNI figlio: «K», il cerchietto e «rward» diventavano tre pezzi staccati, e il cerchietto (8 px, piu' alto della x) si
         leggeva come una «O» maiuscola a se'. Ora «Korward» e' un solo testo in linea, la «o» e' una lettera vera (il DOM legge
         «Korward Elite») disegnata come pallone ad anello della sua stessa altezza, e solo «Elite» sta staccato. Rosso __CPM_NO_G142M. */
      <span data-cpm="marchio142" style={{fontWeight:900,fontSize:FS.caption,letterSpacing:.2,whiteSpace:"nowrap",
        color:_no108("10")?"#7a1526":TINTE.testo,lineHeight:1}}>
        <span>K<span style={{display:"inline-block",width:"0.56em",height:"0.56em",margin:"0 0.03em",borderRadius:"50%",
          border:"0.13em solid currentColor",boxSizing:"border-box",color:"inherit",fontSize:"inherit",lineHeight:0,overflow:"hidden",
          verticalAlign:"baseline",textIndent:"-9em"}}>o</span>rward</span>{" "}
        <span style={{fontWeight:700,fontStyle:"italic",color:_no108("10")?"#92400e":TINTE.oro}}>Elite</span>
      </span>)}
      <span style={{fontSize:FS.caption,fontWeight:800,color:_no108("10")?"#475569":TINTE.sec,whiteSpace:"nowrap",
        overflow:"hidden",textOverflow:"ellipsis",flex:1,textAlign:"center"}}>{(typeof window!=='undefined'&&window.__CPM_NO_SPONSOR23)?spon:null}</span>{/* [23/09 POC — collaudo PO «lo sponsor deve comparire sui cartelloni pubblicitari non li'»] lo sponsor sta sui cartelloni dello stadio (buildStadium, stadCfg.sponsor), non nella striscia. Rosso __CPM_NO_SPONSOR23 */}
      <span style={{display:"inline-flex",alignItems:"center",gap:5,minWidth:0}}>
        {(()=>{try{return <TeamBadge team={club} size={16}/>;}catch(_e){return null;}})()}
        <span style={{fontSize:FS.caption,fontWeight:800,color:_no108("10")?"#0f172a":TINTE.testo,whiteSpace:"nowrap",
          overflow:"hidden",textOverflow:"ellipsis",maxWidth:130}}>{nome}</span>
      </span>
      {tono?<span style={{position:"absolute",left:0,right:0,top:0,height:3,background:tono,opacity:0.9}}/>:null}
    </div>);
}
function PresentazioneScena2D({club,beat=0,total=6,seed=7,youth=false,avatarId=0,heroNum=0,gkIdx=[],annunci=null,heroChiave=null}){
  /* [7.947 v3 — SOLO SOVRAPPOSIZIONE. Direttiva PO: «come scenografia puoi usare lo stadio cosi' com'e'
     nell'as is con sovrapposizione delle schermate 2D».
     La v2 ridisegnava lo stadio in CSS: sbagliato, perche' lo stadio 3D non era il problema — lo erano i
     CH38. Qui resta SOLO cio' che prima non si poteva avere: i visi della libreria, schierati sul prato
     vero, col numero di maglia. Fondo trasparente: sotto c'e' lo stadio, quello dell'as is. */
  const b=beat|0;
  const _squadra=React.useMemo(()=>{const a=[];
    for(let i=0;i<11;i++)a.push({n:i===0?1:(i+1),gk:i===0,seme:"pres-"+((club&&club.id)||"x")+"-"+i});
    return a;},[club]);
  /* [23/09 POC — collaudo PO «esce erroneamente la figurina dell'eroe» (Il mentore · Rocco Landi, Il rivale
     interno · Dario Porcu)] IN PRIMO PIANO C'E' CHI VIENE CHIAMATO. Il riquadro grande montava SEMPRE la
     figurina dell'eroe col suo numero, a qualunque nome annunciato. Ora il battito porta la persona
     (`annunci[b]`): il compagno ha il SUO volto (chiave = il suo nome, lo stesso delle altre scene), il
     portiere va nel posto del portiere, l'eroe solo sull'ultimo battito. Rosso __CPM_NO_PRES23. */
  const _vecchia23=(typeof window!=='undefined'&&window.__CPM_NO_PRES23)||!Array.isArray(annunci);
  const _ann23=(!_vecchia23&&b>=2)?annunci[b]:null;
  const _eroe23=!!(_ann23&&_ann23.eroe);
  const inPrimo = b>=2 ? (_vecchia23?((b-2)%11):((_ann23&&_ann23.gk&&!_eroe23)?0:1+((b-2)%10))) : -1;
  if(b===0)return null;/* il primo battito e' lo stadio che si mostra: nessuno in campo */
  /* [7.999.124 PO-200] COME IN TELEVISIONE: in campo ci sono i corpi CGTrader, quindi niente schieramento di figurine sul prato;
     resta una sola targhetta piccola in basso a sinistra con il volto, il numero e il nome di chi viene chiamato.
     Rosso __CPM_NO_PRES200 (lo schieramento di figurine della 7.947). */
  if(!(typeof window!=='undefined'&&window.__CPM_NO_PRES200)){
    if(b<2||!_ann23)return(<div aria-hidden="true" style={{position:"absolute",inset:0,pointerEvents:"none"}}><StrisciaScena948 club={club} tono={null}/></div>);
    const _nm=_eroe23?(_ann23.n||""):(_ann23.n||""),_nr=_eroe23?(heroNum||""):(_ann23.num||"");
    return(
    <div aria-hidden="true" style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none",background:"transparent"}}>
      <div data-cpm="pres200-tv" style={{position:"absolute",left:12,bottom:"calc(19% + env(safe-area-inset-bottom, 0px))",display:"flex",alignItems:"center",gap:8,
        background:"rgba(10,12,20,0.82)",borderLeft:"3px solid "+((club&&club.c)||"#d4a017"),borderRadius:RAD.xs,padding:"5px 10px 5px 6px",boxShadow:"0 4px 14px rgba(0,0,0,0.5)",maxWidth:"72%"}}>
        {(()=>{try{return <Figurina tipo="giocatore" chiave={_eroe23?(heroChiave||"eroe-"+avatarId):_ann23.n} larg={30}/>;}catch(_e){return null;}})()}
        {_nr?<div style={{fontSize:FS.bodyLg,fontWeight:FW.black,color:"#fff",fontVariantNumeric:"tabular-nums",lineHeight:1}}>{_nr}</div>:null}
        <div style={{fontSize:FS.small,fontWeight:FW.bold,color:"#fff",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{_nm}</div>
      </div>
      <StrisciaScena948 club={club} tono={null}/>
    </div>);}
  return(
    <div aria-hidden="true" style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none",background:"transparent"}}>
      <div style={{position:"absolute",left:0,right:0,top:"56%",display:"flex",flexWrap:"wrap",
        alignItems:"flex-end",justifyContent:"center",gap:"10px 4px",padding:"0 8px"}}>
        {_squadra.map((q,i)=>{const big=(i===inPrimo);
          return(<div key={i} style={{textAlign:"center",opacity:(inPrimo<0||big)?1:0.45,
            transform:big?"scale(1.2)":"none",transition:"opacity .45s ease-out, transform .45s ease-out",
            filter:big?"drop-shadow(0 0 16px rgba(255,255,255,0.45))":"drop-shadow(0 3px 8px rgba(0,0,0,0.55))"}}>
            {(()=>{try{return big
              ? (_vecchia23||_eroe23
                  ? <Figurina tipo="giocatore" chiave={_vecchia23?"eroe-"+avatarId:(heroChiave||"eroe-"+avatarId)} larg={44} data-cpm-pres23="eroe"/>
                  : <Figurina tipo="giocatore" chiave={_ann23&&_ann23.n} larg={44} data-cpm-pres23={_ann23&&_ann23.n}/>)
              : <Figurina tipo="giocatore" chiave={q.seme} larg={27}/>;}catch(_e){return null;}})()}
            <div style={{marginTop:2,fontSize:FS.caption,fontWeight:900,color:"#fff",
              textShadow:"0 1px 4px rgba(0,0,0,0.85)"}}>{big&&heroNum&&(_vecchia23||_eroe23)?heroNum:q.n}</div>
          </div>);})}
      </div>
      <StrisciaScena948 club={club} tono={null}/>
    </div>);
}
/* [giro 142 PO-343 collaudo PO «sembrano manichini» · «hanno pure una posa da impiccato»] LA POSTURA DELLA FILA, MISURATA.
   Sonda presentazione-142-misura (GLB acceso): la clip idle del corpo CGTrader veniva congelata (in pausa) su tempi quasi uguali per
   tutti (5,7-6,7 s: il seme R(70+i) e' quasi lineare in i), e in quel tratto della clip la testa sta 48-55 gradi fuori dall'asse del
   busto rispetto alla posa di riposo, la caviglia sta 16 cm sopra la punta (a riposo 8,7: punte all'ingiu') e la punta affonda nel
   prato (-6 cm) mentre l'altro piede e' alzato. E nessuno si muoveva: ampiezza delle ossa 0 su 2,5 s.
   Ora, per ogni uomo e una volta sola: (1) la posa base si sceglie fra i tempi della clip in cui i due piedi stanno alla stessa quota,
   uno diverso per uomo dal suo seme (pose diverse, sempre in appoggio); (2) collo e testa tornano all'orientamento di riposo rispetto
   al busto; (3) il piede ruota finche' la punta ha l'inclinazione di riposo; (4) il corpo si appoggia: la punta piu' bassa alla quota
   di riposo. Poi, a ogni fotogramma, una vita leggera e sfasata scritta in ASSOLUTO sulla base (mai accumulata): respiro sul busto,
   peso che si sposta, sguardo che gira verso la tribuna, braccia che oscillano appena. Tutto dal seme: nessun Math.random.
   Rosso __CPM_NO_G142 (la fila di prima). */
/* [giro 192 · PO-406] postura della fila: spalle e braccia a riposo, in spazio MONDO e in ASSOLUTO (si parte ogni volta dalla posa che la
   clip e la vita hanno appena scritto: niente accumulo). salutaR>0: il braccio destro e' del saluto e non si tocca. */
const _P192={v:null};
function _posa192(av,i,salutaR,osc,parte){/* [giro 261] parte 1 = solo la spalla (clavicola), PRIMA della regola delle spalle; parte 2 = solo le braccia, dopo; senza = tutto, come prima */const T=THREE;if(!_P192.v)_P192.v={a:new T.Vector3(),b:new T.Vector3(),c:new T.Vector3(),d:new T.Vector3(),up:new T.Vector3(0,1,0),q:new T.Quaternion(),qp:new T.Quaternion(),qb:new T.Quaternion()};
  const V=_P192.v,B=av.userData._b192||(av.userData._b192=(()=>{const o={};av.traverse(x=>{if(x.isBone&&/^(pelvis|neck_01|clavicle_[lr]|upperarm_[lr]|lowerarm_[lr]|hand_[lr]|ball_[lr])$/.test(x.name))o[x.name]=x;});return o;})());
  if(!B.pelvis||!B.neck_01||!B.clavicle_l||!B.upperarm_l||!B.lowerarm_l||!B.hand_l||!B.ball_l||!B.ball_r)return;
  av.updateMatrixWorld(true);
  const ruota=(b,asse,ang)=>{b.parent.getWorldQuaternion(V.qp);V.qb.copy(V.qp).multiply(b.quaternion);V.q.setFromAxisAngle(asse,ang);V.qb.premultiply(V.q);b.quaternion.copy(V.qp.invert().multiply(V.qb));b.updateMatrixWorld(true);};
  const punta=(b,figlio,dir)=>{b.getWorldPosition(V.a);figlio.getWorldPosition(V.b);V.c.copy(V.b).sub(V.a).normalize();V.q.setFromUnitVectors(V.c,dir);
    b.parent.getWorldQuaternion(V.qp);V.qb.copy(V.qp).multiply(b.quaternion);V.qb.premultiply(V.q);b.quaternion.copy(V.qp.invert().multiply(V.qb));b.updateMatrixWorld(true);};
  /* avanti del corpo: dal bacino al punto medio delle punte */
  B.pelvis.getWorldPosition(V.a);B.ball_l.getWorldPosition(V.b);B.ball_r.getWorldPosition(V.c);
  const fwd=new T.Vector3((V.b.x+V.c.x)/2-V.a.x,0,(V.b.z+V.c.z)/2-V.a.z);if(fwd.lengthSq()<1e-6)fwd.set(0,0,1);fwd.normalize();
  const k=(((i*2654435761)>>>0)%1000)/1000;
  for(const s of ['l','r']){const cl=B['clavicle_'+s],ua=B['upperarm_'+s],la=B['lowerarm_'+s],hd=B['hand_'+s];if(!cl||!ua||!la||!hd)continue;
    /* (1) spalla: pendenza collo->spalla a -22 gradi (due passi di Newton sull'angolo misurato) */
    for(let it=0;it<2&&parte!==2;it++){B.neck_01.getWorldPosition(V.a);ua.getWorldPosition(V.b);V.d.copy(V.b).sub(V.a);const h=Math.hypot(V.d.x,V.d.z)||1e-6;
      const ang=Math.atan2(V.d.y,h),err=(-22*Math.PI/180)-ang;if(Math.abs(err)<0.004)break;
      V.c.set(V.d.x/h,0,V.d.z/h);const asse=new T.Vector3().crossVectors(V.c,V.up).normalize();ruota(cl,asse,err);}
    if(parte===1||(s==='r'&&salutaR>0.01))continue;
    /* (2) braccio a riposo: lato = dal collo alla spalla, in orizzontale */
    B.neck_01.getWorldPosition(V.a);ua.getWorldPosition(V.b);const lat=new T.Vector3(V.b.x-V.a.x,0,V.b.z-V.a.z).normalize();
    const o225=(s==='l'?1:-1)*(osc||0);/* [giro 225] camminando le braccia oscillano opposte alle gambe */
    /* [giro 261 · A] la fila e' viva anche nelle braccia. Misurato (traccia lunga, docs/sviluppo/giro261/traccia-A-storia.txt): dal giro 192 la
       velocita' mediana delle ossa della fila e' scesa da 19-24 a 8-10 mm/s di scena e un corpo restava sotto 1,5 mm fra due campioni fino a
       1,6 s (prima 0,27): questa funzione scrive omero e avambraccio in una direzione fissa e cancellava l'oscillazione delle braccia del
       giro 142. Ora la direzione porta quell'oscillazione (vita142 → br261): pochi centimetri alla mano, lenti, diversi per braccio e per uomo. */
    const b261=(av.userData.br261&&!(typeof window!=='undefined'&&window.__CPM_NO_G261))?av.userData.br261[s==='l'?0:1]:0;
    const dU=new T.Vector3().addScaledVector(V.up,-0.985).addScaledVector(lat,0.13+0.03*k+0.010*b261).addScaledVector(fwd,0.05+0.04*k+0.20*o225+0.035*b261).normalize();
    punta(ua,la,dU);
    const dL=new T.Vector3().addScaledVector(V.up,-0.955).addScaledVector(lat,0.05+0.010*b261).addScaledVector(fwd,0.24+0.06*k+0.30*o225+0.050*b261).normalize();
    punta(la,hd,dL);}}
function _posa142(av,mx,act,clip,seme){try{if(!av||!mx||!act||!clip||typeof THREE==='undefined')return null;
  const T=THREE,B={};av.traverse(o=>{if(o.isBone&&/^(spine_01|spine_03|neck_01|head|foot_[lr]|ball_[lr]|upperarm_[lr]|clavicle_[lr])$/.test(o.name))B[o.name]=o;});
  if(!B.spine_03||!B.neck_01||!B.head||!B.foot_l||!B.ball_l||!B.foot_r||!B.ball_r)return null;
  /* mescolatore a valanga (lo stesso di appearanceFromSeed): il passo di LCG singolo dava a semi vicini lo stesso numero, cioe' la stessa posa */
  const R=k=>(typeof _mix32==='function'?_mix32((seme>>>0)+Math.imul(k,0x9e3779b9)):((seme>>>0)^Math.imul(k,2654435761))>>>0)/4294967296;
  const qa=new T.Quaternion(),qb=new T.Quaternion(),va=new T.Vector3(),vb=new T.Vector3();
  const wq=(b,q)=>b.getWorldQuaternion(q),wp=(b,v)=>b.getWorldPosition(v);
  av.updateMatrixWorld(true);
  /* riposo: orientamento di collo e testa rispetto al busto, inclinazione del piede, quota della punta */
  const relRiposo=b=>{wq(B.spine_03,qa);wq(b,qb);return qa.clone().invert().multiply(qb);};
  const rN=relRiposo(B.neck_01),rH=relRiposo(B.head);
  const pend=(f,p)=>{wp(f,va);wp(p,vb);const d=vb.clone().sub(va);return Math.atan2(d.y,Math.hypot(d.x,d.z));};
  const pL=pend(B.foot_l,B.ball_l),pR=pend(B.foot_r,B.ball_r);
  const ballR=(wp(B.ball_l,va).y+wp(B.ball_r,vb).y)/2-av.position.y;
  /* (1) posa base: tempi della clip con i due piedi alla stessa quota (entro 3 cm) */
  act.play();const buoni=[];
  for(let k=0;k<32;k++){const t=clip.duration*(k+0.5)/32;mx.setTime(t);av.updateMatrixWorld(true);if(Math.abs(wp(B.ball_l,va).y-wp(B.ball_r,vb).y)<0.03)buoni.push(t);}
  const tb=buoni.length?buoni[Math.floor(R(1)*buoni.length)%buoni.length]:0;
  mx.setTime(tb);act.paused=true;av.updateMatrixWorld(true);
  /* (2) collo e testa in asse col busto, come a riposo */
  const metti=(b,qW)=>{b.parent.updateMatrixWorld(true);b.parent.getWorldQuaternion(qa);b.quaternion.copy(qa.invert().multiply(qW));b.updateMatrixWorld(true);};
  wq(B.spine_03,qb);metti(B.neck_01,qb.clone().multiply(rN));wq(B.spine_03,qb);metti(B.head,qb.clone().multiply(rH));
  /* (3) piede: la punta riprende l'inclinazione di riposo */
  [[B.foot_l,B.ball_l,pL],[B.foot_r,B.ball_r,pR]].forEach(([f,p,pr])=>{wp(f,va);wp(p,vb);const d=vb.clone().sub(va),L=d.length(),h=Math.hypot(d.x,d.z)||1e-6;
    const tgt=new T.Vector3(d.x/h*Math.cos(pr),Math.sin(pr),d.z/h*Math.cos(pr));const dq=new T.Quaternion().setFromUnitVectors(d.normalize(),tgt);
    wq(f,qb);metti(f,dq.multiply(qb));});
  /* (4) appoggio: la punta piu' bassa alla quota di riposo */
  av.updateMatrixWorld(true);const mn=Math.min(wp(B.ball_l,va).y,wp(B.ball_r,vb).y)-av.position.y;av.position.y=ballR-mn;
  const base={};['spine_01','spine_03','neck_01','head','foot_l','foot_r','upperarm_l','upperarm_r'].forEach(n=>{if(B[n])base[n]=B[n].quaternion.clone();});
  /* [giro 261 · B] LE CLAVICOLE NELLA BASE. Misurato col bisect (docs/sviluppo/giro261/bisect-B-spalle.txt): dal giro 192 le spalle della fila
     arretrano col passare dei secondi (teste degli omeri da +0,0156·H davanti al torace a −0,004·H in 5 s, testa da −0,006 a +0,011 davanti
     alle spalle). La clip della fila e' in pausa e il mixer non riscrive un osso che non cambia; la regola delle spalle (_spalle146) ruota la
     clavicola, poi _posa192 la ruota ancora, e al fotogramma dopo la regola prendeva quell'uscita come una posa nuova: due correzioni che si
     inseguono, un po' piu' indietro a ogni fotogramma. Ora la clavicola e' riscritta in assoluto dalla base a ogni fotogramma, come gli omeri:
     la regola delle spalle e la posa del giro 192 lavorano una volta sola, sempre dalla stessa partenza. Rosso __CPM_NO_G261. */
  const base261={};['clavicle_l','clavicle_r'].forEach(n=>{if(B[n])base261[n]=B[n].quaternion.clone();});
  /* vita: frequenze e fasi dal seme, ampiezze piccole (gradi) */
  const ph=k=>R(10+k)*Math.PI*2,fr=(k,a,b)=>a+R(20+k)*(b-a),D=Math.PI/180;
  const P={fRes:fr(1,0.22,0.30),pRes:ph(1),fPeso:fr(2,0.10,0.16),pPeso:ph(2),fSg:fr(3,0.07,0.12),pSg:ph(3),sg:6+R(4)*5,fBr:fr(5,0.18,0.26),pBr:ph(5)};
  const X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1),qq=new T.Quaternion(),qw=new T.Quaternion();
  const giro0=(b,asse,ang)=>{if(!b||!ang)return;b.parent.getWorldQuaternion(qa);qq.setFromAxisAngle(asse,ang);/* rotazione intorno a un asse del MONDO, riportata nello spazio del genitore */
    qw.copy(qa).multiply(b.quaternion);qw.premultiply(qq);b.quaternion.copy(qa.invert().multiply(qw));};
  const vita=(el,ww)=>{const kv=1-(ww>0?Math.min(1,ww):0);/* [giro 225] mentre cammina (ww) la posa e' della clip walk: la base rientra in dissolvenza */
    if(kv<1){for(const n in base)B[n].quaternion.slerp(base[n],kv);}else{for(const n in base)B[n].quaternion.copy(base[n]);}
    const g261=!(typeof window!=='undefined'&&window.__CPM_NO_G261);if(g261){if(kv<1){for(const n in base261)B[n].quaternion.slerp(base261[n],kv);}else{for(const n in base261)B[n].quaternion.copy(base261[n]);}}
    av.userData.br261=null;av.updateMatrixWorld(true);if(kv<=0)return;
    const giro=(b,asse,ang)=>giro0(b,asse,ang*kv);
    const res=Math.sin(el*Math.PI*2*P.fRes+P.pRes),peso=Math.sin(el*Math.PI*2*P.fPeso+P.pPeso),sg=Math.sin(el*Math.PI*2*P.fSg+P.pSg),br=Math.sin(el*Math.PI*2*P.fBr+P.pBr);
    if(B.spine_01){giro(B.spine_01,Z,peso*1.4*D);giro(B.spine_01,X,res*0.7*D);B.spine_01.updateMatrixWorld(true);}
    giro(B.spine_03,X,-res*1.2*D);B.spine_03.updateMatrixWorld(true);
    giro(B.head,Y,sg*P.sg*D);giro(B.head,X,(res*1.5-1)*D);
    if(B.upperarm_l)giro(B.upperarm_l,Z,(br*2.2+1.5)*D);if(B.upperarm_r)giro(B.upperarm_r,Z,(-br*2.2-1.5)*D);
    /* [giro 261 · A] l'oscillazione delle braccia della fila, per _posa192 (che scrive le braccia in assoluto e la cancellava): due onde lente e sfasate, una per braccio */
    if(g261){const o=av.userData.o261||(av.userData.o261=[0,0]);o[0]=br*kv;o[1]=Math.sin(el*Math.PI*2*P.fBr*0.87+P.pBr+2.1)*kv;av.userData.br261=o;}};
  av.userData.vita142=vita;av.userData.posa142={tb,buoni:buoni.length,riposo:{rN,rH,pL,pR,ballR}};
  try{av.userData.saluto144=_saluto144(av);}catch(_e){}
  return av.userData.posa142;}catch(_e){return null;}}
/* [giro 144 PO-347 «Sì, saluta»] IL SALUTO DEL CHIAMATO, scritto sulla posa (stesso metodo di _posa142). Fra gli asset non c'e' una
   clip di saluto (cgtrader-clip-mixamo/po/po2, kit-adapter, korward-regular-anims: nessuna), quindi il gesto e' procedurale sulle ossa
   del braccio destro e tutto in spazio MONDO, letto dal corpo: (1) l'omero va verso l'alto e un po' di lato e in avanti, (2)
   l'avambraccio sta quasi verticale e ondeggia di lato, (3) il palmo si gira verso la tribuna: la normale del palmo e' (polso→medio) x
   (indice→mignolo), e la rotazione che la porta sullo sguardo, intorno all'asse dell'avambraccio, va per meta' all'osso di torsione e
   per intero alla mano (convenzione del rig: la torsione la porta la pelle dell'avambraccio, non il gomito). Peso w (0..1) e fase
   dell'ondeggio arrivano dal tick: nessun Math.random, nessun accumulo (le ossa toccate ripartono dalla loro base a ogni fotogramma). */
function _saluto144(av){const T=THREE,B={};
  av.traverse(o=>{if(o.isBone&&/^(upperarm_[lr]|lowerarm_r|lowerarm_twist_01_r|hand_r|middle_01_r|index_01_r|pinky_01_r)$/.test(o.name))B[o.name]=o;});
  if(!B.upperarm_r||!B.upperarm_l||!B.lowerarm_r||!B.hand_r||!B.middle_01_r||!B.index_01_r||!B.pinky_01_r)return null;
  const base={};['lowerarm_r','lowerarm_twist_01_r','hand_r'].forEach(n=>{if(B[n])base[n]=B[n].quaternion.clone();});
  /* la mano APERTA: nella clip idle le dita sono piegate (la prima foto era un pugno alzato). Le dita vanno verso la loro posa di
     legame, ricavata dalle matrici inverse dello scheletro (locale = inversa del genitore x legame del figlio) */
  const dita=[];try{let sk=null;av.traverse(o=>{if(!sk&&o.isSkinnedMesh&&o.skeleton)sk=o.skeleton;});
    if(sk){const idx=new Map();sk.bones.forEach((b,k)=>idx.set(b,k));const m=new T.Matrix4(),pp=new T.Vector3(),ss=new T.Vector3();
      sk.bones.forEach((b,k)=>{if(!/^(index|middle|ring|pinky|thumb)_0[1-3]_r$/.test(b.name))return;const kp=idx.get(b.parent);if(kp==null)return;
        m.copy(sk.boneInverses[kp]).multiply(new T.Matrix4().copy(sk.boneInverses[k]).invert());const q=new T.Quaternion();m.decompose(pp,q,ss);
        dita.push({o:b,q0:b.quaternion.clone(),q1:q});});}}catch(_e){}
  const S={a:new T.Vector3(),b:new T.Vector3(),c:new T.Vector3(),d:new T.Vector3(),side:new T.Vector3(),fwd:new T.Vector3(),up:new T.Vector3(0,1,0),
    q:new T.Quaternion(),qp:new T.Quaternion(),qw:new T.Quaternion(),id:new T.Quaternion()};
  const wp=(n,v)=>B[n].getWorldPosition(v);
  /* ruota l'osso di una rotazione q data in spazio MONDO */
  const ruota=(o,q)=>{o.parent.updateMatrixWorld(true);o.parent.getWorldQuaternion(S.qp);S.qw.copy(S.qp).multiply(o.quaternion).premultiply(q);
    o.quaternion.copy(S.qp.invert().multiply(S.qw));o.updateMatrixWorld(true);};
  const punta=(o,da,a,dir,w)=>{wp(da,S.a);wp(a,S.b);S.c.copy(S.b).sub(S.a).normalize();S.q.setFromUnitVectors(S.c,dir);if(w<1)S.q.slerp(S.id.set(0,0,0,1),1-w);ruota(o,S.q);};
  return function(w,ond){for(const n in base)B[n].quaternion.copy(base[n]);for(const d of dita)d.o.quaternion.copy(d.q0);if(!(w>0))return;
    for(const d of dita)d.o.quaternion.copy(d.q0).slerp(d.q1,w*0.85);
    av.updateMatrixWorld(true);
    wp('upperarm_r',S.a);wp('upperarm_l',S.b);S.side.copy(S.a).sub(S.b);S.side.y=0;S.side.normalize();/* verso la destra del corpo */
    S.fwd.copy(S.up).cross(S.side).normalize();/* lo sguardo del corpo */
    /* (1) omero: su, di lato e appena avanti */
    S.d.copy(S.side).multiplyScalar(0.74).addScaledVector(S.up,0.58).addScaledVector(S.fwd,0.26).normalize();punta(B.upperarm_r,'upperarm_r','lowerarm_r',S.d,w);
    /* (2) avambraccio quasi verticale, ondeggio di lato */
    S.d.copy(S.up).addScaledVector(S.side,0.06+0.30*(ond||0)).addScaledVector(S.fwd,0.10).normalize();punta(B.lowerarm_r,'lowerarm_r','hand_r',S.d,w);
    /* (3) palmo verso la tribuna, intorno all'asse dell'avambraccio */
    wp('lowerarm_r',S.a);wp('hand_r',S.b);const ax=S.c.copy(S.b).sub(S.a).normalize().clone();
    wp('middle_01_r',S.a);S.a.sub(S.b);wp('index_01_r',S.d);wp('pinky_01_r',S.b);S.b.sub(S.d);const nP=S.a.cross(S.b).normalize();
    nP.addScaledVector(ax,-nP.dot(ax));const fP=S.d.copy(S.fwd).addScaledVector(ax,-S.fwd.dot(ax));
    if(nP.lengthSq()>1e-6&&fP.lengthSq()>1e-6){nP.normalize();fP.normalize();let ang=Math.acos(Math.max(-1,Math.min(1,nP.dot(fP))));
      if(S.side.copy(nP).cross(fP).dot(ax)<0)ang=-ang;ang*=w;
      if(B.lowerarm_twist_01_r){S.q.setFromAxisAngle(ax,ang*0.5);ruota(B.lowerarm_twist_01_r,S.q);}
      S.q.setFromAxisAngle(ax,ang);ruota(B.hand_r,S.q);}};}
/* ════════════════════════════════════════════════════════════════════════
   [giro 225 · PO-489 collaudo PO 7.999.195 «I tifosi non si vedono come nella partita 3D, i colori della pelle e dei capelli non sono
   coerenti con le relative figurine. Quando ritornano in fila volano ed il movimento del braccio nel saluto non è naturale»]
   Rosso unico window.__CPM_NO_G225 (la serata della 7.999.195). Misure in docs/sviluppo/RAPPORTO-giro225.md.
   1) TIFO: la folla a sagome della partita (buildFolla129: stesse figure, densita', colori del club, stesso shader animato), con una
      PROVA DI DISEGNO: se lo strato a istanze non lascia pixel (il telefono del giro 192) lo stadio si rifa' con la folla dipinta.
   2) PELLE E CAPELLI: dal ritratto della figurina di OGNI chiamato (stessa funzione voltoId23 della targhetta): capelli dalla classe
      dell'indice, pelle dal colore misurato sul ritratto (campo p dell'indice, tools/ritratti/pelle-225.py).
   3) «VOLANO»: i piedi non si staccavano (2,6 cm fissi): il corpo SCIVOLAVA di 4,4 u a gambe ferme. Ora cammina con la clip walk del
      pacchetto, fase legata alla distanza percorsa (un ciclo = due passi), anche all'indietro, e il corpo si appoggia a ogni fotogramma.
   4) SALUTO: gomito a cerniera (asse misurato sulla clip), omero poco sopra l'orizzontale, avambraccio verticale che ondeggia per
      rotazione dell'omero, partenza e ritorno dalla posa a riposo senza salti.
   5) FASCIA: era il tetto semitrasparente della tribuna sotto la camera della panoramica: si nasconde finche' la camera ci guarda attraverso.
   ════════════════════════════════════════════════════════════════════════ */
const _g225=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G225);
const K_FOLLA225=0.5;/* taratura misurata: vedi rapporto giro 225 */
const K_FOLLA833=1.0,R833=[3.5,5.5];/* [giro 833] folla della parata: fattore dopo la conversione in lineare, e raggio (u) sotto cui un tifoso sparisce davanti alla camera: vedi rapporto giro 833 */
const RESA225=[0.90,0.68,0.58];/* le luci della serata (guadagno 2,3 + sviluppo del colore) schiariscono e sbiadiscono la pelle: senza questo fattore il viso RESO sta a 11-20 (CIE76) dal viso della figurina anche col colore di base identico. Misurato sul fotogramma, non sul materiale */
const _CAP225={neri:'#141210',castani:'#3a2410',biondi:'#dcb64c',rossi:'#b5491f',brizzolati:'#3a2410'};/* [giro 489] «brizzolati» esiste solo fra i volti dello staff: il corpo non ha una testa grigia, resta castano (dichiarato nel rapporto 489) *//* un colore per classe: cgVarianteCapelli li porta a black/brown/blond/auburn */
const _BASE225={'Material.001':[208,143,113],'Material.002':[203,133,109],HyperLegLeft:[187,130,102],HyperLegRight:[187,130,102]};/* pelle delle texture del corpo CGTrader (mediana dei pixel di pelle, misurata sul GLB) */
function aspettoFigurina225(chiave,tipo,salto){try{const I=VOLTI23.idx;if(!I||chiave==null||chiave==="")return null;const n=voltoId23(tipo||'giocatore',chiave,salto|0);/* [giro 553] salto: lo staff della panchina passa al volto successivo del gruppo se e' gia' preso (una persona, una faccia); senza, 0 come sempre *//* [giro 489] tipo: 'mister' per il mister del ritiro (stesso volto di NpcFaceCoach); senza, 'giocatore' come sempre */if(n==null)return null;
  const r=I.g.find(x=>x.n===n)||I.s.find(x=>x.n===n);return r?{n,k:r.k,h:r.h,p:r.p||null,hair:_CAP225[r.h]||null,file:I.base+r.f}:null;}catch(_e){return null;}}
try{if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&typeof window!=='undefined')window.__CPM_FIG240=(n,t,z)=>aspettoFigurina225(n,t,z);}catch(_e){}/* [giro 240] solo banco di prova: la figurina di un nome, per il guardiano pelle-240 */
function voltiPronti225(ms){return new Promise(res=>{try{if(VOLTI23.idx||VOLTI23.stato==='assente'||VOLTI23.stato==='spento')return res();
  let fatto=false;const f=()=>{if(fatto)return;fatto=true;try{VOLTI23.ascolta.delete(f);}catch(_e){}res();};VOLTI23.ascolta.add(f);_caricaVolti23();setTimeout(f,ms||4000);}catch(_e){res();}});}
/* la pelle del corpo prende il colore del ritratto: solo i pixel di pelle (saturi e caldi) si moltiplicano, calzettoni, scarpe, occhi e denti restano */
let _UNO240=null;
/* [giro 240 · PO-500] MASCHERA DEL VISO. La tinta della pelle sceglie i pixel «saturi e caldi»: sulla testa lo sono anche i capelli
   castani e ramati (misurato nei primi piani: un castano tinto come pelle diventava rossiccio). Le quattro texture della testa
   (HEAD_hair_black/brown/blond/auburn) sono IDENTICHE fuori dai capelli (misurato: 89,7% dei pixel uguali, 10,3% diversi): la differenza
   fra due di loro E' la zona dei capelli (piu' qualche macchia sul viso, che si scarta: vedi sotto). Si calcola una volta, a 256x256, e lo
   shader della testa tinge solo dove la maschera vale 1.
   Finche' non e' pronta la maschera e' tutta bianca (= comportamento del giro 225). */
const _MASC240={u:{value:null},stato:0,cap:null};
function _maschera240(){try{const T=THREE;if(!_MASC240.u.value){const t=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1,T.RGBAFormat);t.needsUpdate=true;_MASC240.u.value=t;}
  if(_MASC240.stato||typeof document==='undefined')return _MASC240.u;_MASC240.stato=1;
  const fai=(a,b)=>{try{const N=256,mk=im=>{const c=document.createElement('canvas');c.width=N;c.height=N;const g=c.getContext('2d');g.drawImage(im,0,0,N,N);return g.getImageData(0,0,N,N).data;};
      const A=mk(a),B=mk(b),cv=document.createElement('canvas');cv.width=N;cv.height=N;const g=cv.getContext('2d'),O=g.createImageData(N,N);let cap=0;
      /* SOLO LA CALOTTA. Le texture differiscono anche in macchie piccole sul viso (sopracciglia, contorno degli occhi, narici, barba): lasciarle fuori dalla tinta
         faceva chiazze chiare sulle carnagioni scure e, in partita, occhi e narici neri (misurato sui primi piani). Resta «capelli» solo cio' che sta in una zona
         dove almeno il 60% dei pixel di una finestra 21x21 differisce (le due isole grandi della calotta), allargata di 6 pixel per tenere il bordo. */
      const D=new Float32Array(N*N);for(let i=0,j=0;i<A.length;i+=4,j++)D[j]=(Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2]))>10?1:0;
      const boxa=(src,k)=>{const W1=N+1,I=new Float32Array(W1*W1),o=new Float32Array(N*N),n2=(2*k+1)*(2*k+1);for(let y=0;y<N;y++){let r=0;for(let x=0;x<N;x++){r+=src[y*N+x];I[(y+1)*W1+x+1]=I[y*W1+x+1]+r;}}
        for(let y=0;y<N;y++){const y0=Math.max(0,y-k),y1=Math.min(N,y+k+1);for(let x=0;x<N;x++){const x0=Math.max(0,x-k),x1=Math.min(N,x+k+1);o[y*N+x]=(I[y1*W1+x1]-I[y0*W1+x1]-I[y1*W1+x0]+I[y0*W1+x0])/n2;}}return o;};
      const Z=boxa(D,10);for(let j=0;j<Z.length;j++)Z[j]=Z[j]>=0.6?1:0;const Zd=boxa(Z,6);
      for(let i=0,j=0;i<A.length;i+=4,j++){const v=(D[j]&&Zd[j]>0)?0:255;if(!v)cap++;O.data[i]=O.data[i+1]=O.data[i+2]=v;O.data[i+3]=255;}
      g.putImageData(O,0,0);const t=new T.CanvasTexture(cv);t.flipY=false;t.needsUpdate=true;_MASC240.u.value=t;_MASC240.cap=+(cap/(N*N)).toFixed(4);_MASC240.stato=2;}catch(_e){_MASC240.stato=3;}};
  const P=(typeof window!=='undefined'&&window.__CPM_TESTE237)||{},carica=v=>new Promise(res=>{const p=P[v];if(p&&p.complete&&p.naturalWidth>0)return res(p);const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src='./assets/hair-colors/source-textures/HEAD_hair_'+v+'.png';});
  Promise.all([carica('black'),carica('blond')]).then(([a,b])=>{if(a&&b)fai(a,b);else _MASC240.stato=3;});
  return _MASC240.u;}catch(_e){return _MASC240.u;}}
/* [giro 276 · riparazione di memoria-275, rosso window.__CPM_NO_G276] LA MASCHERA DEL VISO TRATTENEVA LA PARTITA SMONTATA. Dal giro 240 la
   maschera e' una texture di MODULO (una per pagina) passata allo shader della testa come uniform: il renderer della partita la carica e
   registra su di lei il proprio ascoltatore 'dispose'. Lo smontaggio libera le texture che trova come proprieta' dei materiali, ma un
   uniform non e' una proprieta' del materiale: l'ascoltatore restava, e con lui _MASC240 → texture → ascoltatore del renderer vecchio →
   contesto WebGL → tela → ascoltatori della tela → scena della partita finita (misurato con l'istantanea dell'heap: 2 scene, 3 renderer,
   corpi animati 869→1846 all'avvio della seconda partita). Stessa classe dei due trattenitori del giro 53 (_glbCache, _kitTexCache).
   Allo smontaggio la texture si libera: il suo 'dispose' toglie l'ascoltatore; l'immagine resta e il renderer successivo la ricarica al primo uso. */
function _rilascia276(){try{if(typeof window!=='undefined'&&window.__CPM_NO_G276)return 0;const t=_MASC240.u.value;if(t&&t.isTexture){t.dispose();return 1;}return 0;}catch(_e){return 0;}}
const _g414=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G414);
function _pelle225(av,hex,lineare0,resa,uscitaLin,esp,k433){try{if(!av||!hex||typeof THREE==='undefined')return 0;const T=THREE,n=parseInt(hex,16),tg=[(n>>16)&255,(n>>8)&255,n&255],auto240=lineare0==='auto';
  const fL=(v=>{v/=255;return v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4);}),fS=(v=>v/255);let fatti=0;if(!_UNO240)_UNO240=new T.Vector3(1,1,1);
  av.traverse(m=>{if(!m.isMesh||!m.material)return;const src=Array.isArray(m.material)?m.material:[m.material];
    const nx=src.map(b=>{if(!b||!b.map||(b.userData&&b.userData.pelle225===hex))return b;const nome=(b.userData&&b.userData.base225)||(/^KorwardNativeHair_/.test(b.name)?'Material.002':b.name),bs=_BASE225[nome];if(!bs)return b;
      const lineare=auto240?(b.map.encoding===T.sRGBEncoding):lineare0,f=lineare?fL:fS;/* [giro 240] 'auto' (partita): lo spazio lo dice la mappa del materiale, che non si tocca */
      if(lineare&&!auto240&&typeof _linMat178==='function'){try{_linMat178(b);}catch(_e){}}/* prima del proprio shader: sviluppoColore178 salta i materiali con onBeforeCompile */
      const c=b.clone();c.userData=Object.assign({},b.userData||{},{base225:nome,pelle225:hex});const ab573=(typeof _MASC573!=='undefined'&&_MASC573&&b.map)?(_MASC573.get(b.map)||null):null;/* [giro 573] cio' che e' vestito (maniche, pantaloni) non prende la tinta della pelle */
      const fU=auto240?(uscitaLin?fL:fS):f;/* [giro 240] il bersaglio nello spazio d'USCITA del renderer, la base nello spazio in cui lo shader legge la mappa: in partita la mappa della testa non e' decodificata (resta sRGB) e l'uscita e' sRGB */
      const u=new T.Vector3(fU(tg[0])/f(bs[0]),fU(tg[1])/f(bs[1]),fU(tg[2])/f(bs[2]));if(esp){u.x*=Math.pow(Math.max(1e-4,fL(tg[0])),-esp[0]);u.y*=Math.pow(Math.max(1e-4,fL(tg[1])),-esp[1]);u.z*=Math.pow(Math.max(1e-4,fL(tg[2])),-esp[2]);}if(k433==='s'&&_g433()){u.x*=SCURA433[0];u.y*=SCURA433[1];u.z*=SCURA433[2];}/* [giro 433] carnagione «scura»: vedi SCURA433 */ /* [giro 240] lo sviluppo del colore non e' una moltiplicazione: schiaccia i toni scuri e sbiadisce i chiari. Misurato su 22 visi: il fattore che serve va come (bersaglio)^-a per canale */
      const viva=!!(resa&&resa.isVector3);/* [giro 240] compensazione VIVA (partita: cambia con la fase — gioco, premiazione, festa): un vettore condiviso, letto dallo shader */
      if(!viva&&(lineare||resa)){const q=resa||(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&window.__CPM_RESA225)||RESA225;u.x*=q[0];u.y*=q[1];u.z*=q[2];}c.userData.u225=u;c.userData.lin240=lineare;
      const s0=lineare?'0.35':'0.20',s1=lineare?'0.55':'0.34';
      const masc=(nome==='Material.002'&&_g240())?_maschera240():null;c.userData.masc240=!!masc;
      /* in partita la mappa della testa non e' decodificata (il gioco la legge com'e') e l'uscita e' sRGB: i capelli — che la maschera lascia fuori dalla tinta — resterebbero SLAVATI accanto alla pelle corretta. Li' si applica la decodifica che manca (gamma 2,2): tornano del colore della loro texture */
      const dec=!!(masc&&auto240&&!lineare&&uscitaLin);
      /* [giro 414 · PO-678] LA FASCIA CHIARA ALL'ATTACCATURA. Col ramo «dec» la maschera entrava DUE volte: nella tinta (k225*=m240) e nel
         miscuglio finale mix(capelli decodificati, pelle tinta, m240). Dove la maschera filtrata (256 px, lineare + mipmap) vale fra 0 e 1 —
         cioe' lungo tutto il bordo della calotta — il risultato non stava fra «capelli» e «pelle»: la parte m240 era pelle GREZZA (ne' tinta ne'
         decodificata), il colore piu' chiaro dei tre. Misurato su Connor Quinn (notte, maschera uniforme): m 0 → L* 62,1 · m 0,25 → 65,7 ·
         m 1 → 37,5. Ora la tinta e' piena e la maschera decide UNA volta sola: il bordo e' un miscuglio monotono fra i due lati. Rosso __CPM_NO_G414. */
      const g414=_g414(),sc433=k433==='s'&&_g433();/* [giro 433] il fattore delle scure vale per TUTTA la testa: pixel poco saturi (k225 basso) e lato capelli della maschera (c240). La texture dei capelli dipinge alle tempie un cuoio capelluto chiaro: con la sola pelle scurita, accanto a una fronte piu' scura risaltava, e attaccatura-414 vedeva tornare la fascia chiara (Connor Quinn 5,1 punti di notte; il pixel chiaro del confine scendeva di 2 L* contro i 5 della pelle). Effetto dichiarato: sulle scure anche i capelli scendono del 20 % in luce lineare. Codice compilato SOLO per le scure: le altre carnagioni hanno lo shader di prima, byte per byte */
      c.onBeforeCompile=sh=>{sh.uniforms.uPelle225={value:u};sh.uniforms.uResa240={value:viva?resa:_UNO240};if(ab573)sh.uniforms.uAbito573={value:ab573};if(masc)sh.uniforms.uMasc240=masc;if(sc433)sh.uniforms.uScura433={value:new T.Vector3(SCURA433[0],SCURA433[1],SCURA433[2])};sh.fragmentShader='uniform vec3 uPelle225;\nuniform vec3 uResa240;\n'+(ab573?'uniform sampler2D uAbito573;\n':'')+(masc?'uniform sampler2D uMasc240;\n':'')+(sc433?'uniform vec3 uScura433;\n':'')+sh.fragmentShader.replace('#include <map_fragment>',
        '#include <map_fragment>\n{'+(ab573?'vec3 o573=diffuseColor.rgb;':'')+'float mx225=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),mn225=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));float k225=smoothstep('+s0+','+s1+',(mx225-mn225)/max(mx225,0.0001))*step(diffuseColor.b,diffuseColor.r);'+(masc?'float m240=texture2D(uMasc240,vUv).r;'+(dec&&g414?'':'k225*=m240;'):'')+(dec?'vec3 c240=pow(max(diffuseColor.rgb,vec3(0.0)),vec3(2.2))'+(sc433?'*uScura433':'')+';':'')+(sc433?'diffuseColor.rgb*=mix(uScura433,uPelle225*uResa240,k225);':'diffuseColor.rgb*=mix(vec3(1.0),uPelle225*uResa240,k225);')+(dec?'diffuseColor.rgb=mix(c240,diffuseColor.rgb,m240);':'')+(ab573?'diffuseColor.rgb=mix(diffuseColor.rgb,o573,texture2D(uAbito573,vUv).r);':'')+'}');};
      c.customProgramCacheKey=()=>'pelle225'+(lineare?'L':'S')+(masc?'M':'')+(ab573?'A':'')+(dec?'D':'')+(dec&&g414?'G':'')+(sc433?'S':'');c.userData.auto240=auto240;c.needsUpdate=true;fatti++;return c;});
    m.material=Array.isArray(m.material)?nx:nx[0];});
  av.userData.pelle225=hex;return fatti;}catch(_e){return 0;}}
/*TESTE467-INIZIO*/
/* [giro 467 · PO-700] LA TESTA «DALLA FIGURINA» — prototipo dietro window.__CPM_TESTE467 (spento di default: il gioco non cambia).
   Una strada sola al posto degli strati (gusci, trame, maschere per tipo di taglio/barba):
     · il VOLTO, l'attaccatura, la barba e i baffi sono il RITRATTO della figurina (immagine nostra) proiettato di fronte sulla testa,
       nello spazio della mesh (niente UV: nessuna cucitura, nessuna isola), allineato su occhi e bocca letti dal ritratto
       (tools/teste-467.py → assets/aspetto/teste-467.json);
     · i LATI e la NUCA sono il ritratto estruso dal bordo del viso (stessi pixel, stessi colori: nessun secondo colore da accordare);
     · la CALOTTA prende la SAGOMA della figurina: nel disegno (vertex shader) i vertici del cuoio capelluto vanno su un ellissoide
       liscio, allargato o stretto angolo per angolo fino alla sagoma del ritratto. La mesh e le texture del pacchetto NON si toccano:
       file identici, nessun vertice riscritto; collo e orecchie restano quelli del corpo, con la tinta del giro 225.
   Zero triangoli e zero chiamate di disegno in piu' (salvo lo chignon dei «lunghi raccolti»: 96 triangoli). */
const TESTE467={dati:null,stato:'da-caricare',attese:[],tex:{},fatti:(typeof WeakMap!=='undefined'?new WeakMap():null),/* materiale vestito → {n, sotto} (non in userData: Material.clone la serializza) */
  /* la testa del pacchetto nello spazio della mesh, in metri (misurato sul banco: tests/visual/teste-467.html) */
  EX:0.0315,EY:1.6385,MY:1.5665,CX:0.003,CY:1.662,CZ:-0.004,A:0.0745,B:0.0895,C:0.0955,LATO:256};
function _g467(){try{return typeof window!=='undefined'&&!!window.__CPM_TESTE467;}catch(_e){return false;}}
function _dati467(poi){const S=TESTE467;if(S.dati){poi(S.dati);return;}S.attese.push(poi);if(S.stato!=='da-caricare')return;S.stato='in-arrivo';
  const base=(typeof window!=='undefined'&&window.__CPM_BASE467)||'./';
  fetch(base+'assets/aspetto/teste-467.json').then(r=>r.json()).then(j=>{S.dati=j;S.stato='pronto';S.attese.splice(0).forEach(f=>{try{f(j);}catch(_e){}});}).catch(()=>{S.stato='da-caricare';S.attese.length=0;});}
/* il ritratto senza sfondo: lo sfondo (collegato ai bordi) e due pixel di bordo sfumato si riempiono col colore della testa piu' vicino,
   riga per riga; sopra la cima si ripete la prima riga della testa. Cosi' un punto appena fuori sagoma prende capelli (o pelle), mai il muro. */
function _ritratto467(n,file,fhex,poi){const S=TESTE467,k=n+'';if(S.tex[k]&&S.tex[k].t){poi(S.tex[k].t);return;}if(S.tex[k]){S.tex[k].q.push(poi);return;}S.tex[k]={t:null,q:[poi]};
  const im=new Image();im.onload=()=>{try{const L=S.LATO,cv=document.createElement('canvas');cv.width=cv.height=L;const g=cv.getContext('2d');g.drawImage(im,0,0,L,L);const D=g.getImageData(0,0,L,L),d=D.data;
      const f=parseInt(fhex||'f5f5f5',16),fr=(f>>16)&255,fg=(f>>8)&255,fb=f&255;const sim=new Uint8Array(L*L),bg=new Uint8Array(L*L);
      const fl=(fr*299+fg*587+fb*114)/1000;for(let i=0;i<L*L;i++){const R=d[i*4],G=d[i*4+1],B=d[i*4+2],a=R-fr,b=G-fg,c=B-fb,l=(R*299+G*587+B*114)/1000;sim[i]=((a*a+b*b+c*c<34*34)||(l>fl-30&&Math.max(R,G,B)-Math.min(R,G,B)<26))?1:0;}/* muro chiaro e poco saturo: lo sfondo ha una sfumatura, la soglia sul solo colore lasciava aloni */
      const pila=[];const semina=i=>{if(sim[i]&&!bg[i]){bg[i]=1;pila.push(i);}};for(let x=0;x<L;x++)semina(x);for(let y=0;y<L;y++){semina(y*L);semina(y*L+L-1);}
      while(pila.length){const i=pila.pop(),x=i%L,y=(i/L)|0;if(x>0)semina(i-1);if(x<L-1)semina(i+1);if(y>0)semina(i-L);if(y<L-1)semina(i+L);}
      const m=new Uint8Array(L*L);for(let y=0;y<L;y++)for(let x=0;x<L;x++){let v=0;for(let dy=-4;dy<=4&&!v;dy++)for(let dx=-4;dx<=4;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=L||yy>=L||bg[yy*L+xx]){v=1;break;}}m[y*L+x]=v;}
      let prima=-1;for(let y=0;y<L;y++){let a=-1,b=-1;for(let x=0;x<L;x++)if(!m[y*L+x]){if(a<0)a=x;b=x;}if(a<0)continue;if(prima<0)prima=y;
        for(let x=0;x<a;x++){const o=(y*L+x)*4,s=(y*L+a)*4;d[o]=d[s];d[o+1]=d[s+1];d[o+2]=d[s+2];}for(let x=b+1;x<L;x++){const o=(y*L+x)*4,s=(y*L+b)*4;d[o]=d[s];d[o+1]=d[s+1];d[o+2]=d[s+2];}
        for(let x=a;x<=b;x++)if(m[y*L+x]){let l=x,r=x;while(l>a&&m[y*L+l])l--;while(r<b&&m[y*L+r])r++;const s=((x-l)<=(r-x)?(y*L+l):(y*L+r))*4,o=(y*L+x)*4;d[o]=d[s];d[o+1]=d[s+1];d[o+2]=d[s+2];}}
      if(prima>0)for(let y=prima-1;y>=0;y--)for(let x=0;x<L;x++){const o=(y*L+x)*4,s=((y+1)*L+x)*4;d[o]=d[s];d[o+1]=d[s+1];d[o+2]=d[s+2];}
      g.putImageData(D,0,0);const t=new THREE.CanvasTexture(cv);t.flipY=false;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
      S.tex[k].t=t;S.tex[k].q.splice(0).forEach(q=>{try{q(t);}catch(_e){}});}catch(_e){delete S.tex[k];}};
  im.onerror=()=>{delete S.tex[k];};im.src=file;}
/* dalla riga della figurina ai numeri dello shader */
function _misure467(r){const S=TESTE467,o=r[0],b=r[1],sag=r[5],ang=(S.dati&&S.dati.ang)||[];const iod=o[1]-o[0],cxo=(o[0]+o[1])/2,oy=o[2];
  const sy=(b-oy)/(S.EY-S.MY),sx=sy;/* millesimi d'immagine per metro: UNA scala, dalla distanza occhi-bocca (misurato su 10 ritratti: larghezza della mandibola/occhi-bocca 0,76-0,92 contro 0,84 della testa 3D; la distanza fra le pupille della testa 3D invece non torna coi ritratti) */
  /* sagoma del ritratto in metri attorno al centro FISSO della testa (CX,CY) */
  const cyM=S.EY+0.42*iod/sy,P=ang.map((g,i)=>{const t=g*Math.PI/180;return [Math.sin(t)*sag[i]/sx,Math.cos(t)*sag[i]/sy+(cyM-S.CY)];});
  const K=[];for(let i=0;i<23;i++){const fi=(-110+i*10)*Math.PI/180,ux=Math.sin(fi),uy=Math.cos(fi);let R=0;
    for(let j=0;j+1<P.length;j++){const ax=P[j][0],ay=P[j][1],bx=P[j+1][0]-ax,by=P[j+1][1]-ay,den=ux*by-uy*bx;if(Math.abs(den)<1e-9)continue;const t=(ax*by-ay*bx)/den,s=(ax*uy-ay*ux)/den;if(t>0&&s>=-0.001&&s<=1.001)R=Math.max(R,t);}
    const Re=1/Math.sqrt((ux/S.A)*(ux/S.A)+(uy/S.B)*(uy/S.B));K.push(R>0?Math.min(1.7,Math.max(0.86,R/Re)):1);}
  for(let i=0;i<23;i++){const g=Math.abs(-110+i*10);if(g>70){const e=g>0?K[(-110+i*10)<0?4:18]:1,t=Math.min(1,(g-70)/30);K[i]=e+(1-e)*t;}}/* sotto i 70 gradi la sagoma del ritratto e' quella delle orecchie: il volume della chioma si spegne verso l'orecchio */
  const Ks=K.map((v,i)=>(K[Math.max(0,i-1)]+2*v+K[Math.min(22,i+1)])/4);let km=0;for(let i=4;i<=18;i++)km+=Ks[i];km/=15;
  const mento=b+0.58*(b-oy);/* riga del mento sul ritratto (proporzione): sotto non si campiona mai (collo, maglietta) */
  return {uO:new THREE.Vector2(cxo/1000,oy/1000),uS:new THREE.Vector2(sx/1000,sy/1000),K:Ks,km,yMin:S.EY-(mento-oy)/sy,yCima:S.EY+(oy-r[2])/sy,mand:Math.min(0.075,Math.max(0.045,(r[9]||0)/sy||0.060)),q:r[4],h:r[6],raccolti:!!r[8]};}
const _lin467=v=>{v/=255;return v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4);};
/* veste la testa di un corpo: avvolge il materiale della testa (quello gia' tinto dal giro 225, se c'e') con la proiezione del ritratto */
function _veste467(av){try{const U=av&&av.userData&&av.userData.testa467;if(!U||!U.mis||!U.tex||typeof THREE==='undefined')return 0;const S=TESTE467,T=THREE;let fatti=0;
    av.traverse(m=>{if(!m.isMesh||!m.material)return;const src=Array.isArray(m.material)?m.material:[m.material];
      const nx=src.map(b=>{if(!b)return b;const nome=(b.userData&&b.userData.base225)||(/^KorwardNativeHair_/.test(b.name)?'Material.002':b.name);if(nome!=='Material.002')return b;const gia=S.fatti.get(b);if(gia&&gia.n===U.n)return b;
        const base=(gia&&gia.sotto)||b;const c=base.clone();c.userData=Object.assign({},base.userData||{});c.onBeforeCompile=null;S.fatti.set(c,{n:U.n,sotto:base});
        const pg=parseInt(U.pelle||'c8956a',16),tg=[_lin467((pg>>16)&255),_lin467((pg>>8)&255),_lin467(pg&255)];
        /* il colore di materiale che «vale» la pelle della figurina: dal giro 225 se il materiale e' gia' tinto, altrimenti (banco) il bersaglio stesso */
        const u225=base.userData&&base.userData.u225,bs=[203,133,109],fb=(base.userData&&base.userData.lin240===false)?(v=>v/255):_lin467;
        const pelleMat=u225?new T.Vector3(fb(bs[0])*u225.x,fb(bs[1])*u225.y,fb(bs[2])*u225.z):new T.Vector3(tg[0],tg[1],tg[2]);
        const tinta=u225?new T.Vector3(1,1,1):new T.Vector3(tg[0]/_lin467(bs[0]),tg[1]/_lin467(bs[1]),tg[2]/_lin467(bs[2]));
        const prima=base.onBeforeCompile,chiave=base.customProgramCacheKey?base.customProgramCacheKey():'';
        c.onBeforeCompile=(sh,r)=>{try{if(prima)prima.call(base,sh,r);}catch(_e){}
          sh.uniforms.tRit467={value:U.tex};sh.uniforms.uO467={value:U.mis.uO};sh.uniforms.uS467={value:U.mis.uS};sh.uniforms.uK467={value:U.mis.K};sh.uniforms.uKm467={value:U.mis.km};
          sh.uniforms.uYmin467={value:U.mis.yMin};sh.uniforms.uYcima467={value:U.mis.yCima};sh.uniforms.uMand467={value:U.mis.mand};sh.uniforms.uPelleMat467={value:pelleMat};sh.uniforms.uPelleRit467={value:new T.Vector3(tg[0],tg[1],tg[2])};sh.uniforms.uTinta467={value:tinta};
          if(sh.uniforms.uResa240)sh.uniforms.uResa467=sh.uniforms.uResa240;else sh.uniforms.uResa467={value:new T.Vector3(1,1,1)};
          const com='uniform float uK467[23];\nuniform float uKm467;\nvarying vec3 vP467;\nvarying float vW467;\n'+
            'float hv467(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\nfloat nv467(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(hv467(i),hv467(i+vec3(1,0,0)),f.x),mix(hv467(i+vec3(0,1,0)),hv467(i+vec3(1,1,0)),f.x),f.y),mix(mix(hv467(i+vec3(0,0,1)),hv467(i+vec3(1,0,1)),f.x),mix(hv467(i+vec3(0,1,1)),hv467(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+
            'const vec3 C467=vec3('+S.CX+','+S.CY+','+S.CZ+');\nconst vec3 E467=vec3('+S.A+','+S.B+','+S.C+');\n';
          sh.vertexShader=com+sh.vertexShader.replace('#include <beginnormal_vertex>',
            '#include <beginnormal_vertex>\n'+
            'vec3 d467=position-C467;vec3 u467=normalize(d467);\n'+
            /* peso del cuoio capelluto: sopra un piano inclinato dall\'attaccatura (davanti) alla nuca (dietro); orecchie escluse */
            'float w467=smoothstep(0.0,0.12,u467.y-(-0.30+0.46*u467.z));\n'+
            'w467*=1.0-smoothstep(0.0715,0.0755,abs(position.x-C467.x))*smoothstep(1.580,1.596,position.y)*(1.0-smoothstep(1.660,1.674,position.y));\n'+
            'float f467=degrees(atan(u467.x,u467.y));float i467=clamp((f467+110.0)/10.0,0.0,21.999);int j467=int(floor(i467));\n'+
            'float k467=mix(uK467[j467],uK467[j467+1],fract(i467));k467=mix(k467,uKm467,smoothstep(0.55,0.95,abs(u467.z)));\n'+
            'float g467=smoothstep(0.0,0.80,u467.y-(-0.22+0.46*u467.z));k467=1.0+(k467-1.0)*g467;\n'+
            /* chioma con volume (ricci, afro): la superficie non e' liscia come un casco */
            'float b467=clamp((k467-1.03)*0.06,0.0,0.005)*g467;k467+=(nv467(position*150.0)-0.5)*2.0*b467/0.09;\n'+
            'float re467=1.0/length(u467/E467);vec3 p467=mix(position,C467+u467*re467*k467,w467);\n'+
            'objectNormal=normalize(mix(objectNormal,normalize(u467/(E467*E467)),w467));\n')
            .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=p467;vP467=p467;vW467=w467;\n');
          sh.fragmentShader='uniform sampler2D tRit467;\nuniform vec2 uO467;\nuniform vec2 uS467;\nuniform float uYmin467;\nuniform float uYcima467;\nuniform float uMand467;\nfloat gCap467=0.0;\nfloat gTr467=0.0;\nuniform vec3 uPelleMat467;\nuniform vec3 uPelleRit467;\nuniform vec3 uTinta467;\nuniform vec3 uResa467;\nvarying vec3 vP467;\nvarying float vW467;\n'+
            'const vec3 C467=vec3('+S.CX+','+S.CY+','+S.CZ+');\n'+
            'vec3 rit467(float xs,float ys,float sf){vec2 uv=vec2(uO467.x+(xs-C467.x)*uS467.x,uO467.y-(ys-'+S.EY+')*uS467.y);vec3 c=texture2D(tRit467,uv,sf).rgb;return pow(c,vec3(2.2));}\n'+
            'float h467(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\n'+
            'float n467(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(h467(i),h467(i+vec3(1,0,0)),f.x),mix(h467(i+vec3(0,1,0)),h467(i+vec3(1,1,0)),f.x),f.y),mix(mix(h467(i+vec3(0,0,1)),h467(i+vec3(1,0,1)),f.x),mix(h467(i+vec3(0,1,1)),h467(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+
            sh.fragmentShader.replace('#include <color_fragment>',
            '{vec3 q=vP467;vec3 d=q-C467;float rxz=max(length(d.xz),1e-4);float th=atan(d.x,d.z);float at=abs(th);\n'+
            /* DAVANTI: il ritratto com'e'. LATI: la colonna del bordo del viso, sfocata (colore dei capelli o della pelle a quell'altezza). NUCA: le due colonne insieme, sopra l'orecchio */
            ' float dietro=smoothstep(1.30,1.62,at);float tempia=max(smoothstep(1.665,1.695,q.y),dietro);vec3 un=normalize(d);\n'+
            /* il ritratto di fronte vale fin dove NON arriva l'orecchio del ritratto (che sta sul bordo): sulle guance fino a 5 cm dall'asse, sopra le tempie fino al bordo */
            ' float xg=min(0.056,mix(uMand467,0.070,clamp((q.y-'+S.MY+')/('+(S.EY-S.MY)+'),-0.7,1.0))-0.016);float xa=mix(xg,rxz*sin(min(at,1.15)),tempia);float xi=mix(xg,rxz*sin(min(at,0.90)),tempia);float yl=max(q.y,uYmin467);float yd=max(max(q.y,1.690),uYmin467);float yy=q.y>1.690?min(mix(yl,yd,dietro),1.706):mix(yl,yd,dietro);\n'+
            ' float lato=max(smoothstep(0.85,1.20,at),smoothstep(xg-0.004,xg+0.007,abs(d.x))*(1.0-smoothstep(1.690,1.705,q.y)));\n'+
            ' vec3 fronte=rit467(q.x,min(yl,uYcima467-0.006),0.0);\n'+
            ' float occhi=smoothstep('+(S.EY-0.024)+','+(S.EY-0.012)+',q.y)*(1.0-smoothstep('+(S.EY+0.022)+','+(S.EY+0.034)+',q.y))*(1.0-tempia);yy=mix(yy,'+(S.EY-0.028)+',occhi);\n'+
            /* due colonne per lato (bordo e poco dentro), vale la piu' scura: il bordo dei capelli e' schiarito dalla luce di sfondo, e chi e' stempiato ha i capelli solo sul bordo */
            ' vec3 la=rit467(C467.x+xa,yy,3.3);vec3 lb=rit467(C467.x-xa,yy,3.3);vec3 la2=rit467(C467.x+xi,yy,3.3);vec3 lb2=rit467(C467.x-xi,yy,3.3);la=mix(la,la2,smoothstep(-0.06,0.06,dot(la-la2,vec3(0.333)))*tempia);lb=mix(lb,lb2,smoothstep(-0.06,0.06,dot(lb-lb2,vec3(0.333)))*tempia);float wa=mix(0.5+0.5*clamp(d.x/(rxz*0.40),-1.0,1.0),0.5,smoothstep(2.1,2.9,at));\n'+
            /* la SOMMITA' (vista da sopra e da dietro): il colore del centro della testa sul ritratto — capelli, oppure pelle per chi e' calvo in cima */
            ' vec3 cima=rit467(C467.x,uYcima467-0.013,2.6);float alto=smoothstep(0.50,0.82,un.y);\n'+
            ' vec3 col=mix(fronte,mix(mix(lb,la,wa),cima,alto),lato);col=mix(col,cima,smoothstep(uYcima467-0.016,uYcima467-0.004,q.y)*(1.0-lato));\n'+
            /* quanto e' capelli (lontano dalla pelle del ritratto): li' la trama dei capelli, cosi' lati e nuca non sono una tinta piatta */
            ' float cap=smoothstep(0.34,0.62,length(col-uPelleRit467)/(length(uPelleRit467)+0.08))*max(lato,vW467*0.5);{float lc=dot(col,vec3(0.3,0.59,0.11)),lp2=max(dot(uPelleRit467,vec3(0.3,0.59,0.11)),1e-3);float sc=(max(col.r,max(col.g,col.b))-min(col.r,min(col.g,col.b)))/max(max(col.r,max(col.g,col.b)),1e-3),sp=(uPelleRit467.r-uPelleRit467.b)/max(uPelleRit467.r,1e-3);cap*=max(1.0-smoothstep(0.80,0.95,lc/lp2),1.0-smoothstep(0.22,0.42,sc/max(sp,1e-3)));}\n'+
            ' float tr=n467(q*230.0)*0.55+n467(q*560.0)*0.45;col*=mix(1.0,0.66+0.70*tr,cap);gTr467=n467(q*230.0);\n'+
            /* dove resta il corpo: collo (sotto la linea della mandibola e della nuca) e orecchie. Del corpo si tiene il CHIAROSCURO (pieghe, orecchio),
               non il colore: i capelli dipinti nella texture del pacchetto (nuca, basette) non devono piu' vedersi */
            ' float yj=q.z>-0.01?1.585-(q.z+0.01)*0.62:1.585+(-0.01-q.z)*0.22;yj+=(n467(q*vec3(170.0,30.0,170.0))-0.5)*0.014*dietro;float nat=1.0-smoothstep(yj-0.012,yj+0.010,q.y);\n'+
            ' nat=max(nat,smoothstep(0.0725,0.0765,abs(q.x-C467.x))*smoothstep(1.582,1.598,q.y)*(1.0-smoothstep(1.660,1.674,q.y)));\n'+
            ' vec3 dn=diffuseColor.rgb*uTinta467;float ln=dot(dn,vec3(0.3,0.59,0.11)),lp=dot(uPelleMat467*uResa467,vec3(0.3,0.59,0.11));\n'+
            ' float su=smoothstep(1.50,1.56,q.y);vec3 corpo=mix(dn,uPelleMat467*uResa467*clamp(ln/max(lp,1e-3),0.80,1.25),su);\n'+
' vec3 volto=col*(uPelleMat467/max(uPelleRit467,vec3(1e-3)))*uResa467;\n'+
            ' gCap467=cap*(1.0-nat);diffuseColor.rgb=mix(volto,corpo,nat);diffuseColor.a=1.0;}\n#include <color_fragment>');
        };
        c.customProgramCacheKey=()=>chiave+'|t467';c.needsUpdate=true;fatti++;return c;});
      m.material=Array.isArray(m.material)?nx:nx[0];});
    return fatti;}catch(_e){try{if(typeof window!=='undefined')window.__CPM_ERR467=String(_e&&_e.stack||_e);}catch(_e2){}return 0;}}
/* testa467(corpo, figurina, pelle): figurina = {n, file, p} (aspettoFigurina225) oppure il numero. Asincrona: veste quando dati e ritratto ci sono. */
function testa467(av,fig,opz){try{if(!av||!fig||typeof THREE==='undefined')return false;const n=typeof fig==='object'?fig.n:fig;if(n==null)return false;
    if(av.userData.testa467&&av.userData.testa467.n===n){_veste467(av);return true;}
    av.userData.testa467={n,pelle:(opz&&opz.pelle)||(typeof fig==='object'&&fig.p)||null,mis:null,tex:null};
    _dati467(j=>{const r=j.t[n+''],U=av.userData.testa467;if(!r||!U||U.n!==n)return;U.mis=_misure467(r);
      const file=(typeof fig==='object'&&fig.file)||(opz&&opz.file);if(!file)return;
      _ritratto467(n,file,r[7],t=>{const U2=av.userData.testa467;if(!U2||U2.n!==n)return;U2.tex=t;_veste467(av);_chignon467(av);U2.pronta=true;});});
    return true;}catch(_e){return false;}}
/* «lunghi raccolti»: di fronte i capelli tirati sono gia' nel ritratto; dietro serve il nodo. Una sferetta NOSTRA (96 triangoli), figlia rigida
   dell'osso della testa (nessun peso, nessun guscio): la posa di riposo dell'osso viene dallo scheletro del corpo. */
function _chignon467(av){try{const U=av.userData.testa467,S=TESTE467,T=THREE;if(!U||!U.mis||!U.mis.raccolti)return;let sm=null;av.traverse(m=>{if(!sm&&m.isSkinnedMesh&&m.skeleton)sm=m;});if(!sm)return;
    const i=sm.skeleton.bones.findIndex(b=>/^head$/i.test(b.name));if(i<0)return;const osso=sm.skeleton.bones[i];const vecchio=osso.children.find(c=>c.userData&&c.userData.chignon467);if(vecchio)osso.remove(vecchio);
    const h=parseInt(U.mis.h||'2a2018',16),pg=parseInt(U.pelle||'c8956a',16);const col=new T.Color(_lin467((h>>16)&255)*0.42,_lin467((h>>8)&255)*0.42,_lin467(h&255)*0.42);
    const g=new T.SphereGeometry(0.027,12,8);const me=new T.Mesh(g,new T.MeshLambertMaterial({color:col}));me.userData.chignon467=true;me.frustumCulled=false;
    const M=new T.Matrix4().makeTranslation(S.CX,S.CY+0.022,S.CZ-0.100);M.multiply(new T.Matrix4().makeScale(1.0,0.92,0.80));me.matrixAutoUpdate=false;me.matrix.copy(sm.skeleton.boneInverses[i]).multiply(M);osso.add(me);}catch(_e){}}
function via467(av){try{if(!av)return;av.traverse(o=>{if(o.userData&&o.userData.chignon467&&o.parent)o.userData.via467=1;});const L=[];av.traverse(o=>{if(o.userData&&o.userData.via467)L.push(o);});L.forEach(o=>o.parent.remove(o));delete av.userData.testa467;av.traverse(m=>{if(!m.isMesh||!m.material)return;const f=b=>{const g=b&&TESTE467.fatti.get(b);return (g&&g.sotto)||b;};m.material=Array.isArray(m.material)?m.material.map(f):f(m.material);});}catch(_e){}}
/*TESTE467-FINE*/
/*TESTE470-INIZIO*/
/* [giro 470 · PO-700] LA TESTA DEFINITIVA — dietro window.__CPM_TESTE470 (spento di default: il gioco non cambia di un bit).
   Due cose insieme, decise dalla madre: la TESTA RIPULITA (file derivati, tools/teste-470.py: cranio liscio, niente capelli dipinti,
   mezzeria cucita, bocca neutra) e sopra il VOLTO DELLA FIGURINA (la strada del giro 467). Licenza del pacchetto verificata dal PO il
   28/11: Royalty Free (no AI) — modificare e' permesso; gli originali restano dove sono, qui si usano i derivati di assets/teste470/.
   COME E' COSTRUITA UNA TESTA (una volta per giocatore, al caricamento; poi e' una trama 512² e una geometria, niente calcoli per pixel):
     1) DAVANTI: il ritratto proiettato di fronte, allineato su occhi e bocca; vale dove la superficie guarda la camera del ritratto
        (peso sulla normale) e dove il ritratto e' davvero testa (non sfondo, non bordo). Nessuna soglia a riquadro.
     2) LATI, NUCA, COLLO: NON sono pixel del ritratto prolungati. Sono la pelle vera del profilo (pelle.webp: l'orecchio, il collo e la
        guancia fotografati di lato, ripuliti) nella carnagione del giocatore, piu' cio' che il ritratto DICE che c'e':
        · la tinta della pelle e' quella letta sul bordo utile del ritratto, quota per quota, e torna alla carnagione verso la nuca;
        · la BARBA segue la mandibola: quanta ce n'e' lo dice il ritratto sul bordo utile (profilo per quota), e da li' corre fino alla
          basetta davanti all'orecchio lungo due linee anatomiche (bordo alto: dallo zigomo alla basetta; bordo basso: la mandibola);
        · i CAPELLI di lati e nuca stanno nella zona dell'attaccatura (zona.webp); la SOMMITA' che il ritratto non vede ripete, colonna
          per colonna, quello che il ritratto mostra sulla linea di cima (chi e' calvo in mezzo lo resta, coi capelli a ferro di cavallo).
     3) CHIOMA = GEOMETRIA: i vertici del cuoio capelluto si spostano in fuori dal cranio liscio di quanto serve per arrivare alla
        SAGOMA della figurina (entro i limiti della classe di volume), col rilievo delle ciocche per ricci e afro; i raccolti hanno il
        loro nodo dietro. E' la maglia di QUESTO cranio (stessi vertici, stessi pesi delle ossa): nessun guscio, nessuna griglia.
   Costo a regime: una lettura di trama per pixel (come la testa di prima), zero triangoli in piu' (nodo dei raccolti: 320). */
const TESTE470={S:512,RL:512,stato:0,attese:[],dati:null,pelle:null,atl:null,geo:{},rit:{},fatti:(typeof WeakMap!=='undefined'?new WeakMap():null),
  EY:1.6385,MY:1.5665,IOD:0.060,HIR:0.0279,CX:0.003,CY:1.662,CZ:-0.004,MENTO:1.5247,CIMA:1.7525,YSOPR:1.6605,RIF:[202,132,109],
  /* classe di volume → [spessore minimo, massimo (mm), rilievo delle ciocche (mm), grana: 0 fili · 1 ricci] */
  VOL:{R:[0,0,0,0],S:[1.5,7,0.3,0],D:[4,13,0.5,0],W:[5,16,1.6,0.4],C:[8,24,3.6,1],M:[12,36,5.5,1],A:[14,45,3.6,1],L:[2.5,8,0.3,0],F:[6,18,1.0,0.3],
    /* [giro 493] K = corti crespi: la classe del catalogo dice ricci/afro ma la sagoma della figurina ai lati e' una rasatura (vedi _modello470) */K:[2,9,0.4,0.3]},
  LOD:{4866:'lod0',1825:'lod1',680:'lod2'}};
/* [giro 474] rosso dei cinque difetti: con window.__CPM_NO_G474 la testa torna a quella del giro 470 */
function _v474(){const M=_VM496;if(M&&M.v474!==undefined)return M.v474;const r=_v474x();if(M)M.v474=r;return r;}/* [giro 496] memoria durante la cottura */
function _v474x(){try{return !(typeof window!=='undefined'&&window.__CPM_NO_G474);}catch(_e){return true;}}
/* [giro 478] rosso dei ricci: con window.__CPM_NO_G478 i ricci tornano la trama cotta del giro 474 (niente riccioli di geometria) */
function _v478(){const M=_VM496;if(M&&M.v478!==undefined)return M.v478;const r=_v478x();if(M)M.v478=r;return r;}/* [giro 496] memoria durante la cottura */
function _v478x(){try{return _v474()&&!(typeof window!=='undefined'&&window.__CPM_NO_G478);}catch(_e){return false;}}
/* [giro 488] rosso dei volti in partita: con window.__CPM_NO_G488 il volto torna allineato sui punti del catalogo 467 (giro 478) */
function _v488(){const M=_VM496;if(M&&M.v488!==undefined)return M.v488;const r=_v488x();if(M)M.v488=r;return r;}/* [giro 496] memoria durante la cottura */
function _v488x(){try{return _v478()&&!(typeof window!=='undefined'&&window.__CPM_NO_G488);}catch(_e){return false;}}
/* [giro 496 · PO-713] TESTE ACCESE DI DEFAULT (decisione PO 30/11 sulle foto 493: «Accendi le teste subito, ma continua con il miglioramento»).
   Ritirata dichiarata, torna alle teste di prima (pelle della figurina sulla testa del pacchetto, capelli cgCapelli142):
   window.__CPM_NO_TESTE496 · localStorage 'cpm-teste496'='0' · window.__CPM_TESTE470=0/false (il vecchio interruttore, ora solo per spegnere).
   Letto una volta per corpo al montaggio (tre chiamanti: _pelleFig240 in src/12, figurina240 e la serata qui): zero costo per fotogramma. */
function _g470(){try{if(typeof window==='undefined')return false;if(window.__CPM_NO_TESTE496||window.__CPM_TESTE470===0||window.__CPM_TESTE470===false)return false;try{if(window.localStorage&&window.localStorage.getItem('cpm-teste496')==='0')return false;}catch(_e){}return true;}catch(_e){return false;}}
/* [giro 491 · PO-713] rosso dei visi deformati: con window.__CPM_NO_G491 la testa torna quella del giro 488 */
function _v491(){const M=_VM496;if(M&&M.v491!==undefined)return M.v491;const r=_v491x();if(M)M.v491=r;return r;}/* [giro 496] memoria durante la cottura */
function _v491x(){try{return _v488()&&!(typeof window!=='undefined'&&window.__CPM_NO_G491);}catch(_e){return false;}}
/* [giro 493 · PO-713] rosso dei quattro difetti rimasti (naso, classe dei capelli, chiazze sulla mascella, attaccatura): con window.__CPM_NO_G493 la testa torna quella del giro 491 */
function _v493(){const M=_VM496;if(M&&M.v493!==undefined)return M.v493;const r=_v493x();if(M)M.v493=r;return r;}/* [giro 496] memoria durante la cottura */
function _v493x(){try{return _v491()&&!(typeof window!=='undefined'&&window.__CPM_NO_G493);}catch(_e){return false;}}
/* [giro 491 · PO-713] LA CORPORATURA NON DEFORMA LA TESTA. cgCorporatura (src/12) allarga o stringe il corpo INTERO solo in x e z
   (girth 0,90-1,08): la testa lo seguiva. Misurato in partita vera (misura-491-partita.mjs, 22 corpi): larghezza/altezza della testa
   fino a 1,08 (figurina 858: «viso stirato in larghezza»), 0,94 (84). Qui il fattore per asse della maglia, letto dalla sua matrice di
   mondo: la geometria della testa si costruisce col fattore inverso, cosi' resa e' proporzionata come la testa di partenza. */
/* [giro 491 · PO-713] la deformazione del volto di una figurina (riga di visi-491.json): {d(x,y,z) → [dx,dy,dz] in metri, note}. Pura: la usa
   _leggi470 (geometria e proiezione) e il guardiano visi-491 sulle 1.000 figurine. Vedi il commento in _leggi470. */
function _forma491(V,W){const S=TESTE470,ok=(v,a,b)=>typeof v==='number'&&v>a&&v<b,cl=(v,a,b)=>Math.min(b,Math.max(a,v));
      const fz=cl(ok(V[0],0.80,1.35)?V[0]:1.03,0.92,1.15),fb=cl(ok(V[1],0.80,1.35)?V[1]:1.036,0.92,1.20),fm=cl(ok(V[2],0.85,1.40)?V[2]:Math.min(fb,1.15)*1.10,0.95,1.22);
      /* naso: fattore di lunghezza dalla punta (sempre) e dalla base (solo sotto 0,74: oltre e' il baffo, letto come base) */
      const kt=ok(V[3],0.38,0.70)?V[3]/0.535:0.92,kb=ok(V[4],0.55,0.74)?V[4]/0.715:null,kn=cl(kb?(kt+kb)/2:kt,0.84,1.04);
      /* [giro 493 · PO-713] «tutti col nasone»: (a) LARGHEZZA del naso dalla figurina — distanza fra le narici / distanza fra le iridi
         (assets/teste470/visi-493.json, tools/visi-493.py: 816 lette su 1.000, mediana 0,334) relativa alla mediana, attenuata (^0,7) e
         limitata a 0,90-1,12: la testa 3D e' tenuta come naso mediano; (b) SPORGENZA: oltre all'accorciamento della figurina, la parte che
         sta davanti a z 0,098 cala di un altro 14 % per tutti (scelta di taratura sul profilo delle foto 491, non una misura: vedi rapporto). */
      const v493=W!==undefined&&_v493(),kw=v493&&typeof W==='number'&&W>0.2&&W<0.6?cl(Math.pow(W/((TESTE470.visi493m)||0.334),0.7),0.90,1.12):1,kp=v493?0.86:1;
      const YZ=S.EY-0.45*(S.EY-S.MY),YB=S.MY,YM=S.MY-0.022,QY=[1.470,1.515,YM,YB,YZ,S.EY-0.010],QF=[1,fm,fm,fb,fz,1];
      const fy=y=>{if(y<=QY[0]||y>=QY[5])return 1;let i=0;while(i<4&&y>QY[i+1])i++;const t=_ss470(0,1,(y-QY[i])/(QY[i+1]-QY[i]));return QF[i]+(QF[i+1]-QF[i])*t;};
      /* labbro inferiore: quanto la mezzeria va avanti (mm) alle quote 1,540…1,585 (il solco misurato: 91,8 mm a 1,560 contro 98,8 della retta mento-labbro superiore) */
      const LY=[1.540,1.545,1.550,1.555,1.560,1.565,1.570,1.575,1.580,1.585],LZ=[0,0,3.5,6.4,7.2,4.0,4.0,3.0,1.2,0],lz=y=>{if(y<=LY[0]||y>=LY[9])return 0;let i=0;while(y>LY[i+1])i++;return (LZ[i]+(LZ[i+1]-LZ[i])*(y-LY[i])/(LY[i+1]-LY[i]))/1000;};
      const d=(x,y,z)=>{const ax=Math.abs(x-S.CX),zz=z===undefined?0.09:z;let dx=0,dy=0,dz=0;
        const f=fy(y);if(f!==1)dx=(x-S.CX)*(f-1)*_ss470(-0.045,-0.015,zz);
        const wn=(1-_ss470(0.016,0.030,ax))*_ss470(1.574,1.586,y)*(1-_ss470(1.632,1.650,y))*_ss470(0.080,0.095,zz);if(wn>0){dy=wn*(1-kn)*(S.EY-y);if(zz>0.098)dz=wn*(kn*kp-1)*(zz-0.098);}
        if(kw!==1){const wa=(1-_ss470(0.022,0.032,ax))*_ss470(1.576,1.586,y)*(1-_ss470(1.606,1.622,y))*_ss470(0.084,0.096,zz);if(wa>0)dx+=(x-S.CX)*(kw-1)*wa;}
        const wl=(1-_ss470(0.014,0.028,ax))*_ss470(0.060,0.075,zz);if(wl>0)dz+=wl*lz(y);
        return [dx,dy,dz];};
      return {d,note:{fz:+fz.toFixed(3),fb:+fb.toFixed(3),fm:+fm.toFixed(3),kn:+kn.toFixed(3),kw:+kw.toFixed(3),kp}};
}
/* [giro 507 · PO-713] nota del PO 01/12 sulle teste online: «per i volti occhio ai nasi pronunciati ed alla fronte troppo alta».
   Rosso: window.__CPM_NO_G507 (la testa torna quella del giro 502). Solo banco: window.__CPM_K507 (parametri), window.__CPM_X507 ('N' naso · 'A' attaccatura · 'F' fili). */
function _v507(){const M=_VM496;if(M&&M.v507!==undefined)return M.v507;let r=false;try{r=_v502()&&_v496()&&_v493()&&!(typeof window!=='undefined'&&window.__CPM_NO_G507);}catch(_e){}if(M)M.v507=r;return r;}
/* [giro 554 · PO-693/PO-696] STEMPIATI: «le figurine mostrano tempie scoperte e fronte alta». Misurato (linea-554.mjs, modello del gioco): la
   stempiatura letta sul ritratto alla tempia (M.dTemp, 48-60°) si spegneva fra 54° e 74°, dove la linea del pacchetto e' gia' all'altezza della
   basetta: la linea dei capelli cadeva di 38-73 mm in 8° (capelli pieni 25-38) e di tre quarti si vedeva uno SCALINO, la chioma di lato che torna
   avanti come un blocco. Il ritratto oltre i 60° non si legge (vede il lato di taglio: misurato, letture fuori scala). Qui, SOLO per chi e'
   stempiato (spostamento positivo), lo spostamento si spegne piu' indietro e piu' piano: la tempia scoperta scende in diagonale verso
   l'orecchio, come nelle figurine. Capelli pieni (spostamento <= 0): identici. Rosso window.__CPM_NO_G554; banco window.__CPM_K554 {a0,a1}. */
function _v554(){const M=_VM496;if(M&&M.v554!==undefined)return M.v554;let r=false;try{r=_v507()&&!(typeof window!=='undefined'&&window.__CPM_NO_G554);}catch(_e){}if(M)M.v554=r;return r;}
function _k554(){let K={a0:50,a1:100};try{const w=typeof window!=='undefined'&&window.__CPM_K554;if(w&&((typeof _CPM_TEST!=='undefined'&&_CPM_TEST)||window.LAB))K=Object.assign({},K,w);}catch(_e){}return K;}
function _dT554(d,az){if(!(d>0)||!_v554())return d*(1-_ss470(54,74,az));const K=_k554();return d*(1-_ss470(K.a0,K.a1,az));}
/* [giro 568 · PO-753] TRE PUNTI APERTI DEL 554. Rosso window.__CPM_NO_G568 (tutto come il 554); solo banco: window.__CPM_X568 ('S' stempiati ·
   'N' nuca) spegne un punto per l'attribuzione, window.__CPM_K568 i parametri.
   a) STEMPIATI. Misurato (linea-554.mjs): dietro la tempia la linea dei capelli cadeva ancora di 33-45 mm in 8° (capelli pieni: mediana
      27,5). Causa: la linea e' quella anatomica del pacchetto (che fra 56° e 72° scende di ~60 mm per tutti: e' la basetta) PIU' lo
      spostamento della tempia che si spegne; i due cali si sommano nello stesso tratto. Qui, SOLO per chi e' stempiato, la linea che ne
      risulta non scende piu' ripida di K.s mm per grado: dove scenderebbe di piu', resta piu' alta (la tempia scoperta prosegue in diagonale
      verso l'orecchio). Prima di 50° e dove la linea non e' ripida non cambia niente; spostamento <= 0 identico, bit per bit. K.s = 2,5:
      misurato, il gradino medio degli stempiati scende a quello dei capelli pieni (provati 3,4 · 3,0 · 2,5).
   c) NUCA PIU' SCURA DELLA FIGURINA nei ricci (classi C e M, misurata con nuca-568.mjs: −7…−13 L* sulle chiome chiare contro −2 degli
      altri tagli). Causa misurata: sotto i riccioli di geometria il fondo del 478 ha luce media 0,74 (in sRGB: circa meta' della luce in
      lineare) e i riccioli coprono solo in parte (senza riccioli la nuca e' 1-5 L* piu' scura ancora). Qui il fondo tiene luce media
      K.nuca = 0,95 con lo STESSO contrasto (0,42: i ciottoli del 478 erano il contrasto, non la luce). Provati 0,86 e 0,95. Le chiome
      lisce brizzolate (F, L) restano piu' scure per un'altra causa, misurata e non corretta qui (vedi rapporto 568). */
/* [giro 589 · PO-686] LA BARBA SALE ALLA BASETTA. Misurato (misura-589, 40 figurine, profilo a ±90°): su chi ha barba corta o piena la barba di
   lato si fermava a ~1,60 (porta della barba a S.EY−0,024) e la chioma cominciava a 1,62-1,64 davanti all'orecchio: una striscia di pelle
   di 2-4 cm fra capelli e barba (basetta 0 su 16 teste barbute), mentre la figurina mostra la barba che sale fino ai capelli alle tempie.
   Ora, solo per chi ha la barba sulla mandibola (catalogo), fra 56° e 90° la porta sale fino alla linea dei capelli (non oltre: +8 mm alzava
   capelli-526 su Max Stanley a 5,3-5,5 punti) e il colore si prende
   dal bordo del ritratto alla quota della bocca, non dalla guancia sopra (se li' il ritratto non mostra barba, la basetta non nasce). Rosso window.__CPM_NO_G589. */
/* [giro 597 · PO-761] rosso dei brizzolati scuri: con window.__CPM_NO_G597 una chioma grigia scura torna letta come castana (giro 589) */
function _v597(){const M=_VM496;if(M&&M.v597!==undefined)return M.v597;let r=false;try{r=_v589()&&_v568()&&!(typeof window!=='undefined'&&window.__CPM_NO_G597);}catch(_e){}if(M)M.v597=r;return r;}
function _k597(){let K={mix:0.75,kL:1.06,kw:1.06};try{if(typeof window!=='undefined'&&window.__CPM_K597)K=Object.assign({},K,window.__CPM_K597);}catch(_e){}return K;}/* [giro 597] tinta: meta' quella dei fili neutri, meta' quella media della chioma (sola quella dei fili usciva fredda: b* 7-8 contro 12-15 della figurina); __CPM_K597 solo banco */
/* [giro 667 · PO-774] il fondo del pizzetto sul contorno del mento 3D (vedi _leggi470); rosso window.__CPM_NO_G667. Manopole dal banco (__CPM_K667, solo LAB/test). */
function _v667(){const M=_VM496;if(M&&M.v667!==undefined)return M.v667;let r=false;try{r=_v488()&&!(typeof window!=='undefined'&&window.__CPM_NO_G667);}catch(_e){}if(M)M.v667=r;return r;}
/* [giro 685 · PO-869] sotto il fondo del pizzetto, dove il ritratto si spegne, il colore del fondo del pizzetto (vedi _cuoci470g); rosso window.__CPM_NO_G685. */
function _v685(){const M=_VM496;if(M&&M.v685!==undefined)return M.v685;let r=false;try{r=_v667()&&!(typeof window!=='undefined'&&window.__CPM_NO_G685);}catch(_e){}if(M)M.v685=r;return r;}
function _k667(){const M=_VM496;if(M&&M.k667)return M.k667;let K={bx:0.30,um:0.072,y0:0.40,yi:0.85,y1:1.10,fr:0.60,gap:0.04,fd:0.78,yC:1.519,yC6:1.530,f0:0.001,f1:0.004,d6:0.06,x4:0.010,x5:0.028,x6:0.014,x7:0.034,b6:0.04,c6:3,kMax:1.6,x0:0.030,x1:0.052};try{const w=typeof window!=='undefined'&&window.__CPM_K667;if(w&&((typeof _CPM_TEST!=='undefined'&&_CPM_TEST)||window.LAB))K=Object.assign({},K,w);}catch(_e){}if(M)M.k667=K;return K;}
function _v589(){const M=_VM496;if(M&&M.v589!==undefined)return M.v589;let r=false;try{r=_v488()&&!(typeof window!=='undefined'&&window.__CPM_NO_G589);}catch(_e){}if(M)M.v589=r;return r;}
/* [giro 599 · PO-686] LA BASETTA E' STRETTA, ACCANTO ALL'ORECCHIO. La prima stesura (589) apriva la barba da 42-54 gradi: una toppa larga dallo
   zigomo all'orecchio (misurata: arriva fino a zz 60 mm, dove sulle figurine c'e' pelle) e il colore preso alla quota della bocca gia' da 42 gradi
   scuriva anche la guancia. Ora colore della bocca fra 58 e 68 gradi e porta che sale alla linea dei capelli fra 62 e 76: la striscia di pelle fra
   barba e capelli davanti all'orecchio (misura-589, 16 barbuti, mediana) 54,5 mm su main · 15 mm col 589 · 8 mm cosi', e davanti alla basetta il
   bordo della barba resta quello di main. Taratura dal banco: window.__CPM_K589 (solo sotto ?cpmtest=1 o sul banco delle teste). */
function _k589(){const M=_VM496;if(M&&M.k589)return M.k589;let K={a0:58,a1:68,h0:62,h1:76,f0:86,f1:94,l:0.4,lq:0.010,t0:0.3,t1:0.6};if(typeof window!=='undefined'&&window.__CPM_NO_G620)K.l=0;try{const w=typeof window!=='undefined'&&window.__CPM_K589;if(w&&((typeof _CPM_TEST!=='undefined'&&_CPM_TEST)||window.LAB))K=Object.assign({},K,w);}catch(_e){}if(M)M.k589=K;return K;}
function _v568(k){const M=_VM496,c='v568'+(k||'');if(M&&M[c]!==undefined)return M[c];let r=false;try{r=_v554()&&!(typeof window!=='undefined'&&window.__CPM_NO_G568)&&!(k&&typeof window.__CPM_X568==='string'&&window.__CPM_X568.indexOf(k)>=0);}catch(_e){}if(M)M[c]=r;return r;}
function _k568(){let K={s:2.5,nuca:0.95};try{const w=typeof window!=='undefined'&&window.__CPM_K568;if(w&&((typeof _CPM_TEST!=='undefined'&&_CPM_TEST)||window.LAB))K=Object.assign({},K,w);}catch(_e){}return K;}
function _att568(az){const S=TESTE470,a=S.dati.att[0],y=S.dati.att[1];let k=0;while(k<a.length-2&&az>a[k+1])k++;const t=Math.min(1,Math.max(0,(az-a[k])/(a[k+1]-a[k])));return y[k]*(1-t)+y[k+1]*t;}
/* spostamento della linea al lato «lato» e all'azimut az (m): quello del 554, con la pendenza limitata per gli stempiati (tabella per grado, una volta per testa) */
function _dT568(M,lato,az){const d=M.dTemp[lato];if(!(d>0)||!_v568('S'))return _dT554(d,az);
  if(!M.t568)M.t568=[null,null];let T=M.t568[lato];if(!T){const s=_k568().s/1000;T=new Float32Array(181);let prec=-1e9;for(let a=0;a<=180;a++){const an=_att568(a),e=an+_dT554(d,a),ec=a>=50?Math.max(e,prec-s):e;T[a]=ec-an;prec=ec;}M.t568[lato]=T;}
  const x=Math.min(180,Math.max(0,az)),i=Math.min(179,x|0),t=x-i;return T[i]*(1-t)+T[i+1]*t;}
function _x507(k){try{return typeof window!=='undefined'&&typeof window.__CPM_X507==='string'&&window.__CPM_X507.indexOf(k)>=0;}catch(_e){return false;}}
function _k507(){let K={a:0.10,D:0.022,fa:0.25,fb:0.8,fn:9};try{const w=typeof window!=='undefined'&&window.__CPM_K507;if(w&&((typeof _CPM_TEST!=='undefined'&&_CPM_TEST)||window.LAB))K=Object.assign({},K,w);}catch(_e){}return K;}
/* NASO: dopo l'accorciamento del 488 (18 %) e del 493 (14 %) la sporgenza dalla radice resta ~20 mm e la punta e' uno SPIGOLO di profilo (dorso dritto
   che finisce su una columella ripida: misurato sul profilo di mezzeria del lod0, punta a 129 mm con 4 mm di dorso in 5 mm di quota). Qui, sulla
   sola parte davanti al piano z 0,098 (la stessa maschera del 488, funzione della posizione: uguale sui tre livelli, il volto dipinto non si
   muove perche' la proiezione e' di fronte): un altro 10 % lineare e una SATURAZIONE morbida (u → D·tanh(u/D)) che toglie di piu' dove il naso
   sporge di piu': la punta si arrotonda (gli ultimi millimetri si avvicinano fra loro), la radice e le ali basse quasi non cambiano. */
function _naso507(x,y,z,K){if(z<=0.098||y<1.583||y>1.648)return z;const S=TESTE470,k=(1-_ss470(0.014,0.024,Math.abs(x-S.CX)))*_ss470(1.583,1.590,y)*(1-_ss470(1.635,1.648,y));if(k<=0)return z;
  const u=z-0.098,u1=u*(1-K.a*k),u2=K.D*Math.tanh(u1/K.D);return 0.098+u1+(u2-u1)*k;}
/* ATTACCATURA della figurina al centro della fronte (millesimi del ritratto): scendendo dalla cima della sagoma lungo la colonna centrale
   (±0,12 distanze fra le iridi) la prima riga da cui la chioma (cap del ritratto, media della riga) resta sotto 0,35 per 4 righe di fila, dopo
   almeno 2 % del lato di chioma. null = niente chioma in cima (calvi, stempiati col centro scoperto) o lettura fuori posto. (La «attaccatura»
   del catalogo 467, riga[3], parte dalle sopracciglia e in 6 figurine su 10 si ferma li': 0,4 occhi-bocca sopra gli occhi.) */
function _att507(R){try{const L=R.L,cap=R.cap,bg=R.bg;if(!cap||!bg)return null;const k=L/1000,x0=Math.max(0,Math.round((R.cxo-0.12*R.iod)*k)),x1=Math.min(L-1,Math.round((R.cxo+0.12*R.iod)*k));
  let y=0;for(;y<L;y++){let f=0;for(let x=x0;x<=x1;x++)if(!bg[y*L+x])f++;if(f>(x1-x0+1)*0.6)break;}const top=y,yMax=Math.round((R.oy-0.55*R.iod)*k),riga=yy=>{let sm=0,n=0;for(let x=x0;x<=x1;x++){const i=yy*L+x;if(bg[i])continue;sm+=cap[i];n++;}return n?sm/n:0;};
  let capelli=0,sotto=0;for(y=top;y<yMax;y++){const c=riga(y);if(c>=0.35){capelli++;sotto=0;}else if(capelli>=Math.round(0.02*L)){sotto++;if(sotto>=4)return (y-3)/k;}else return null;}return null;}catch(_e){return null;}}
/* lo spessore della sagoma ai lati con la scala della fronte di PRIMA del 507 (solo per la classe dei capelli, giro 493) */
function _lati507(R,sag,ang,Rs,cxP,cyP){const S=TESTE470,T=new Float32Array(ang.length).fill(NaN),pesi=new Float32Array(ang.length),s0=R.syS0_507||R.syS,inv=(X,Y)=>[S.CX+(X-R.cxo)/R.sx,Y<R.rigaS?S.YSOPR+(R.rigaS-Y)/s0:S.EY+(R.oy-Y)/R.sy];
  const acc=new Float32Array(ang.length);for(let j=0;j<ang.length;j++){const t=ang[j]*Math.PI/180,m=inv(cxP+Math.sin(t)*sag[j],cyP-Math.cos(t)*sag[j]),x=m[0]-S.CX,y=m[1]-S.CY,f=Math.atan2(x,y)*180/Math.PI,j0=Math.round((f-ang[0])/10);if(j0<0||j0>=ang.length||!Rs[j0])continue;acc[j0]+=Math.hypot(x,y)-Rs[j0];pesi[j0]+=1;}
  let ult=NaN;for(let j=0;j<ang.length;j++){if(pesi[j]){T[j]=acc[j]/pesi[j];ult=T[j];}}for(let j=0;j<ang.length;j++){if(isNaN(T[j])){let k=j;while(k<ang.length&&isNaN(T[k]))k++;T[j]=k<ang.length?T[k]:(isNaN(ult)?0:ult);}}return T;}
function _corp491(m){try{if(!_v491()||!m||!m.matrixWorld)return null;if(m.updateWorldMatrix)m.updateWorldMatrix(true,false);const e=m.matrixWorld.elements,lx=Math.hypot(e[0],e[1],e[2]),ly=Math.hypot(e[4],e[5],e[6]),lz=Math.hypot(e[8],e[9],e[10]);if(!(ly>1e-6))return null;
  const kx=lx/ly,kz=lz/ly;if(Math.abs(kx-1)<0.003&&Math.abs(kz-1)<0.003)return null;return {kx:+kx.toFixed(4),kz:+kz.toFixed(4)};}catch(_e){return null;}}
/* [teste rapide 12/12, rosso window.__CPM_NO_G937] LE SFOCATURE DELLE TESTE PER RIGHE. Le sfocature a scatola della lettura (scat, scatG)
   e della cottura (pas) facevano la passata verticale colonna per colonna: un salto di una riga intera (L float) a ogni somma, la memoria
   veloce del processore buttata a ogni passo. Ora la passata verticale scorre per righe con un accumulatore per colonna (Float64, come la
   variabile di prima): per ogni colonna le stesse somme nello stesso ordine, quindi numeri IDENTICI bit per bit (lo verifica
   teste-rapide-misura.mjs con le impronte). Un accumulatore nuovo per chiamata (una sfocatura a fette puo' restare a meta' mentre ne gira un'altra). */
function _v937(){try{return !(typeof window!=='undefined'&&window.__CPM_NO_G937);}catch(_e){return true;}}
const _ss470=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const _h470=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s);};
/* [fluidita' 12/12, rosso __CPM_NO_N470C] i rumori della cottura delle teste chiamano _n470 milioni di volte, e texel vicini cadono nella
   stessa cella: gli 8 angoli (8 seni) si ricalcolavano ogni volta. Profilo CPU di una partita vera: _h470 era la prima funzione del gioco
   (4 % di tutta la CPU, 2,5 s su 60). Ora gli angoli delle celle gia' viste restano in una tabella: stessi numeri, stessa aritmetica, risultato
   identico bit per bit (lo verifica il guardiano). */
const _nc470={k:new Float64Array(3*4096).fill(NaN),v:new Float64Array(8*4096),no:null};/* tabella a 4096 celle (indirizzo dall'impronta della cella): le ottave della cottura (scale 38..420) cadono in celle diverse, ognuna resta */
function _n470(x,y,z){const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z);let fx=x-ix,fy=y-iy,fz=z-iz;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);fz=fz*fz*(3-2*fz);
  const K=_nc470;if(K.no===null){try{K.no=!!(typeof window!=='undefined'&&window.__CPM_NO_N470C);}catch(_e){K.no=false;}}
  let a,b,c,d,e,f,g,h;
  if(K.no){a=_h470(ix,iy,iz);b=_h470(ix+1,iy,iz);c=_h470(ix,iy+1,iz);d=_h470(ix+1,iy+1,iz);e=_h470(ix,iy,iz+1);f=_h470(ix+1,iy,iz+1);g=_h470(ix,iy+1,iz+1);h=_h470(ix+1,iy+1,iz+1);}
  else{const k=K.k,v=K.v,s=(Math.imul(ix|0,73856093)^Math.imul(iy|0,19349663)^Math.imul(iz|0,83492791))&4095;
    if(!(k[s*3]===ix&&k[s*3+1]===iy&&k[s*3+2]===iz)){const o=s*8;v[o]=_h470(ix,iy,iz);v[o+1]=_h470(ix+1,iy,iz);v[o+2]=_h470(ix,iy+1,iz);v[o+3]=_h470(ix+1,iy+1,iz);v[o+4]=_h470(ix,iy,iz+1);v[o+5]=_h470(ix+1,iy,iz+1);v[o+6]=_h470(ix,iy+1,iz+1);v[o+7]=_h470(ix+1,iy+1,iz+1);k[s*3]=ix;k[s*3+1]=iy;k[s*3+2]=iz;}
    const o=s*8;a=v[o];b=v[o+1];c=v[o+2];d=v[o+3];e=v[o+4];f=v[o+5];g=v[o+6];h=v[o+7];}
  return (a+(b-a)*fx)*(1-fy)*(1-fz)+(c+(d-c)*fx)*fy*(1-fz)+(e+(f-e)*fx)*(1-fy)*fz+(g+(h-g)*fx)*fy*fz;}
function _img470(url,lato){return new Promise((ok,ko)=>{const im=new Image();im.onload=()=>{try{const cv=document.createElement('canvas');cv.width=cv.height=lato;const g=cv.getContext('2d');g.drawImage(im,0,0,lato,lato);ok(g.getImageData(0,0,lato,lato));}catch(e){ko(e);}};im.onerror=()=>ko(new Error('immagine '+url));im.src=url;});}
function _glb470(url){return new Promise((ok,ko)=>{try{new THREE.GLTFLoader().load(url,g=>{try{(window.__CPM_FATTI233=window.__CPM_FATTI233||{})[url]=1;}catch(_e508){}/* [giro 508] registro dei GLB arrivati (giro 233): le teste lo saltavano e peso-403 le dava «chieste e mai caricate» */let m=null;g.scene.traverse(o=>{if(o.isMesh&&!m)m=o;});if(m&&_v488()&&m.geometry.attributes.uv2){/* [giro 488] seconda impaginazione: volto a 0,73 mm per texel invece di 1,00 (tools/teste-470.py, impagina488) */m.geometry.setAttribute('uvPrima',m.geometry.attributes.uv);m.geometry.setAttribute('uv',m.geometry.attributes.uv2);m.geometry.deleteAttribute('uv2');}m?ok(m.geometry):ko(new Error('maglia '+url));},undefined,ko);}catch(e){ko(e);}});}
function _base470(){return (typeof window!=='undefined'&&window.__CPM_BASE470)||'./';}
/* vertici doppi (bordo delle isole UV) → rappresentante: serve a ricalcolare normali SENZA cucitura dopo lo spostamento della chioma */
function _salda470(geo){if(geo.userData.rep470)return geo.userData.rep470;const p=geo.attributes.position,n=p.count,rep=new Uint32Array(n),mappa=new Map();
  for(let i=0;i<n;i++){const k=Math.round(p.getX(i)*1e5)+'|'+Math.round(p.getY(i)*1e5)+'|'+Math.round(p.getZ(i)*1e5);const j=mappa.get(k);if(j===undefined){mappa.set(k,i);rep[i]=i;}else rep[i]=j;}geo.userData.rep470=rep;return rep;}
/* l'ATLANTE: per ogni texel coperto della trama, il punto 3D della testa ripulita (lod0), la sua normale, e le zone (cuoio capelluto, orecchio) */
function _atlante470(geo){const S=TESTE470.S,P=geo.attributes.position,N=geo.attributes.normal,U=geo.attributes.uv,Cc=geo.attributes.color,I=geo.index.array;
  const A={pos:new Float32Array(S*S*3),nor:new Float32Array(S*S*3),sc:new Float32Array(S*S),or:new Float32Array(S*S),cop:new Uint8Array(S*S),lista:null},U1=geo.attributes.uvPrima||null;if(U1)A.uv1=new Float32Array(S*S*2);
  for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2],ax=U.getX(a)*S,ay=U.getY(a)*S,bx=U.getX(b)*S,by=U.getY(b)*S,cx=U.getX(c)*S,cy=U.getY(c)*S;
    const den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(den)<1e-9)continue;
    const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(S-1,Math.ceil(Math.max(ax,bx,cx))),y0=Math.max(0,Math.floor(Math.min(ay,by,cy))),y1=Math.min(S-1,Math.ceil(Math.max(ay,by,cy)));
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const px=x+0.5,py=y+0.5,w0=((by-cy)*(px-cx)+(cx-bx)*(py-cy))/den,w1=((cy-ay)*(px-cx)+(ax-cx)*(py-cy))/den,w2=1-w0-w1;
      if(w0<-0.03||w1<-0.03||w2<-0.03)continue;const i=y*S+x;if(A.cop[i]&&(w0<0||w1<0||w2<0))continue;A.cop[i]=1;
      for(let k=0;k<3;k++){A.pos[i*3+k]=w0*P.array[a*3+k]+w1*P.array[b*3+k]+w2*P.array[c*3+k];A.nor[i*3+k]=w0*N.array[a*3+k]+w1*N.array[b*3+k]+w2*N.array[c*3+k];}
      if(U1){A.uv1[i*2]=w0*U1.getX(a)+w1*U1.getX(b)+w2*U1.getX(c);A.uv1[i*2+1]=w0*U1.getY(a)+w1*U1.getY(b)+w2*U1.getY(c);}
      const q=Cc.itemSize;A.sc[i]=(w0*Cc.array[a*q]+w1*Cc.array[b*q]+w2*Cc.array[c*q])/255;A.or[i]=(w0*Cc.array[a*q+1]+w1*Cc.array[b*q+1]+w2*Cc.array[c*q+1])/255;}}
  const L=[];for(let i=0;i<S*S;i++)if(A.cop[i])L.push(i);A.lista=new Uint32Array(L);return A;}
function _prep470(poi){const S=TESTE470;if(S.stato===2){poi();return;}S.attese.push(poi);if(S.stato===1)return;S.stato=1;const b=_base470();
  Promise.all([fetch(b+'assets/teste470/figurine.json').then(r=>r.json()),_img470(b+'assets/teste470/pelle.webp',_v488()?1024:S.S),_glb470(b+'assets/teste470/testa-lod0.glb'),_v488()?fetch(b+'assets/teste470/volti-488.json').then(r=>r.json()).catch(()=>null):Promise.resolve(null),_v491()?fetch(b+'assets/teste470/visi-491.json').then(r=>r.json()).catch(()=>null):Promise.resolve(null),_v493()?fetch(b+'assets/teste470/visi-493.json').then(r=>r.json()).catch(()=>null):Promise.resolve(null)])
    .then(([j,pelle,geo,volti,visi,visi493])=>{if(visi493&&visi493.t){S.visi493=visi493.t;S.visi493m=visi493.mediana;}S.dati=j;S.volti=(volti&&volti.t)||null;S.visi=(visi&&visi.t)||null;S.pelle=pelle.data;S.geo.lod0=geo;S.atl=_atlante470(geo);
      if(S.atl.uv1){/* pelle.webp e' disegnata nella PRIMA impaginazione: si riporta nella seconda, texel per texel (bilineare sul 1024²) */const N=S.S,W=pelle.width,d=pelle.data,o=new Uint8ClampedArray(N*N*4),A=S.atl;for(let a=0;a<A.lista.length;a++){const i=A.lista[a],fx=Math.min(W-1.001,Math.max(0,A.uv1[i*2]*W-0.5)),fy=Math.min(W-1.001,Math.max(0,A.uv1[i*2+1]*W-0.5)),x=fx|0,y=fy|0,u=fx-x,v=fy-y,j=(y*W+x)*4;for(let k=0;k<4;k++)o[i*4+k]=(d[j+k]*(1-u)+d[j+4+k]*u)*(1-v)+(d[j+W*4+k]*(1-u)+d[j+W*4+4+k]*u)*v;}S.pelle=o;A.uv1=null;}S.stato=2;S.attese.splice(0).forEach(f=>{try{f();}catch(_e){}});})
    .catch(e=>{S.stato=0;S.attese.length=0;try{window.__CPM_ERR470=String(e&&e.stack||e);}catch(_e){}});}
function _geo470(lod,poi){const S=TESTE470,g=S.geo[lod];if(g&&g.isBufferGeometry){poi(g);return;}if(g&&g.q){g.q.push(poi);return;}S.geo[lod]={q:[poi]};
  _glb470(_base470()+'assets/teste470/testa-'+lod+'.glb').then(geo=>{const q=S.geo[lod].q;S.geo[lod]=geo;q.forEach(f=>{try{f(geo);}catch(_e){}});}).catch(()=>{delete S.geo[lod];});}
/* zona dei capelli di una testa qualunque (0..1): sopra la linea anatomica dell'attaccatura (tabella di tools/teste-470.py, in figurine.json) */
function _zona470(px,py,pz){const S=TESTE470,a=S.dati.att[0],y=S.dati.att[1],az=Math.atan2(Math.abs(px-S.CX),pz-S.CZ)*180/Math.PI;let k=0;while(k<a.length-2&&az>a[k+1])k++;const t=Math.min(1,Math.max(0,(az-a[k])/(a[k+1]-a[k])));return _ss470(-0.004,0.004,py-(y[k]*(1-t)+y[k+1]*t));}
/* [giro 474 · difetti 1 e 2] QUALI PIXEL DEL RITRATTO SONO CAPELLI. Il giro 470 lo decideva per luminosita' lungo la retta pelle→capelli:
   i capelli grigi (chiari come la pelle) sparivano e i riflessi dei capelli neri diventavano chiazze di pelle. Qui si decide in tre passi:
     a) un MODELLO DELLA PELLE del ritratto stesso (zigomi e naso: tinta = cromaticita' r,g · luce · TESSITURA = contrasto fine), con
        mediana e scarto robusti; un pixel e' pelle se ha quella tinta E quella grana liscia (un riflesso sulla fronte e' chiaro e
        slavato ma liscio: resta pelle; un capello grigio ha la luce della pelle ma un'altra tinta e la grana dei fili: non lo e');
     b) la pelle e' cio' che e' COLLEGATO al volto (allagamento dagli zigomi, dopo un'erosione che taglia i ponti sottili);
     c) i capelli sono cio' che e' collegato alla SAGOMA alta della testa passando per pixel non-pelle; un riflesso color pelle chiuso
        dentro la chioma non e' collegato al volto → e' capelli; una ruga chiusa nella fronte non e' collegata alla sagoma → e' pelle.
   Niente chiazze per costruzione: le due regioni sono connesse. Restituisce {cap0 (0/1), pelle (0..1), ...statistiche}. */
/* [giro 502] generatore (cede fra un passo e l'altro dentro la lettura a fette): stesse istruzioni, stesso ordine. _capelli474 lo esegue in un colpo */
function _capelli474(d,bg,L,riga,scat){const g=_capelli474g(d,bg,L,riga,scat);let r=g.next();while(!r.done)r=g.next();return r.value;}
function* _capelli474g(d,bg,L,riga,scat,scatG){const SG=scatG||function*(a,r){return scat(a,r);},NN=L*L,o=riga[0],k=L/1000,xl=o[0]*k,xr=o[1]*k,oy=o[2]*k,iod=xr-xl,cx=(xl+xr)/2;
  const lum=new Float32Array(NN),cr=new Float32Array(NN),cg=new Float32Array(NN);
  for(let i=0;i<NN;i++){const R=d[i*4],G=d[i*4+1],B=d[i*4+2],s=R+G+B+1;lum[i]=R*0.3+G*0.59+B*0.11;cr[i]=R/s;cg[i]=G/s;}
  yield 0;/*502*/
  const l1=yield* SG(lum,1),hp=new Float32Array(NN);for(let i=0;i<NN;i++)hp[i]=Math.abs(lum[i]-l1[i]);const hb=yield* SG(hp,3),lb=yield* SG(lum,3),te=new Float32Array(NN);for(let i=0;i<NN;i++)te[i]=hb[i]/Math.max(24,lb[i]);
  yield 0;/*502*/
  const camp=[],ret=(x0,x1,y0,y1)=>{for(let y=Math.max(0,Math.round(y0));y<Math.min(L,y1);y++)for(let x=Math.max(0,Math.round(x0));x<Math.min(L,x1);x++){const i=y*L+x;if(!bg[i])camp.push(i);}};
  ret(xl-0.05*iod,xr+0.05*iod,oy+0.28*iod,oy+0.62*iod);
  const med=f=>{const a=camp.map(f).sort((p,q)=>p-q);return a.length?a[a.length>>1]:0;},mad=(f,m)=>{const a=camp.map(i=>Math.abs(f(i)-m)).sort((p,q)=>p-q);return a.length?a[a.length>>1]*1.4826:0;};
  const mr=med(i=>cr[i]),mg=med(i=>cg[i]),ml=med(i=>lum[i]),mt=med(i=>te[i]),sr=Math.max(0.011,mad(i=>cr[i],mr)),sg=Math.max(0.008,mad(i=>cg[i],mg)),st=Math.max(0.004,mad(i=>te[i],mt));
  yield 0;/*502*/
  const ps=new Float32Array(NN);
  for(let i=0;i<NN;i++){if(bg[i])continue;const lr=lum[i]/Math.max(1,ml),dc=Math.hypot((cr[i]-mr)/sr,(cg[i]-mg)/sg),tx=_ss470(2.5,6.5,(te[i]-mt)/st);
    let p=(1-_ss470(2.4,4.8,dc))*_ss470(0.36,0.60,lr)*(1-0.6*tx);
    /* riflesso sulla pelle: piu' chiaro della pelle, slavato VERSO IL BIANCO (r scende, g sale poco), liscio */
    if(lr>1.04){const versoBianco=(cr[i]<mr+sr&&cr[i]>0.325&&Math.abs(cg[i]-(mg+(0.333-mg)*((mr-cr[i])/Math.max(0.02,mr-0.333))))<0.022)?1:0;p=Math.max(p,versoBianco*_ss470(1.04,1.18,lr)*(1-tx));}
    ps[i]=p;}
  yield 0;/*502*/
  const pb=yield* SG(ps,2),sk=new Uint8Array(NN);for(let i=0;i<NN;i++)sk[i]=(!bg[i]&&pb[i]>0.5)?1:0;
  /* b) pelle collegata al volto */
  yield 0;/*502*/
  const skf=new Float32Array(NN);for(let i=0;i<NN;i++)skf[i]=sk[i];const er=yield* SG(skf,2),ske=new Uint8Array(NN);for(let i=0;i<NN;i++)ske[i]=er[i]>0.97?1:0;
  const allaga=(ok,semi)=>{const f=new Uint8Array(NN),pila=[];for(const i of semi)if(ok[i]&&!f[i]){f[i]=1;pila.push(i);}while(pila.length){const i=pila.pop(),x=i%L,y=(i/L)|0;if(x>0&&ok[i-1]&&!f[i-1]){f[i-1]=1;pila.push(i-1);}if(x<L-1&&ok[i+1]&&!f[i+1]){f[i+1]=1;pila.push(i+1);}if(y>0&&ok[i-L]&&!f[i-L]){f[i-L]=1;pila.push(i-L);}if(y<L-1&&ok[i+L]&&!f[i+L]){f[i+L]=1;pila.push(i+L);}}return f;};
  yield 0;/*502*/
  const pf0=allaga(ske,camp),pff=new Float32Array(NN);for(let i=0;i<NN;i++)pff[i]=pf0[i];const di=yield* SG(pff,3),volto=new Uint8Array(NN);for(let i=0;i<NN;i++)volto[i]=(!bg[i]&&sk[i]&&di[i]>0.02)?1:0;
  /* c) capelli collegati alla sagoma alta. Sotto le sopracciglia valgono solo ai lati del volto (tempie e basette): occhi e sopracciglia no */
  const yB=oy-0.42*iod,yG=oy+0.78*iod,zonaOk=i=>{const x=i%L,y=(i/L)|0;return y<yB||(y<yG&&Math.abs(x-cx)>0.86*iod);};
  yield 0;/*502*/
  const non=new Uint8Array(NN);for(let i=0;i<NN;i++)non[i]=(!bg[i]&&!volto[i]&&zonaOk(i)&&(((i/L)|0)<yB||!sk[i]))?1:0;/* sotto le sopracciglia (tempie, basette) serve anche il colore: l'orecchio e' pelle staccata dal volto, non capelli */
  yield 0;/*502*/
  const bgf=new Float32Array(NN);for(let i=0;i<NN;i++)bgf[i]=bg[i];const vb=yield* SG(bgf,3),semi=[];for(let i=0;i<NN;i++)if(non[i]&&!sk[i]&&vb[i]>0.02&&((i/L)|0)<oy+0.2*iod)semi.push(i);
  yield 0;/*502*/
  const hf=allaga(non,semi),cap0=new Float32Array(NN);let nCap=0;for(let i=0;i<NN;i++){cap0[i]=hf[i];nCap+=hf[i];}
  return {cap0,ps:pb,volto,lum,te,ml,mr,mg,mt,sr,sg,st,nCap,iod,cx,oy};}
/* [giro 474 · difetto 3] LA GRANA DEI CAPELLI. Nel 470 i ricci erano un rumore liscio a due toni (letto come «mimetica») e i fili una
   riga regolare (letta come «maglia di lana»). Qui:
   · RICCI = CIOCCHE: celle di Worley nello spazio della testa (una ciocca = un ricciolo di 8-14 mm), chiare al colmo e scure nel solco
     fra una e l'altra, con la luce che viene dall'alto e una tinta appena diversa per ciocca; la STESSA funzione sposta i vertici del
     cuoio capelluto (rilievo vero: il solco dipinto e il solco della maglia coincidono, per quanto la maglia lo permette);
   · FILI = ciocche lunghe che scendono dalla rosa (dietro la sommita', non in cima), a tre scale, con contrasto preso dal ritratto. */
const _w474=[0,0,0,0];
const _cc937={k:new Float64Array(3*256).fill(NaN),h:new Float64Array(27*256),qx:new Float64Array(27*256),qy:new Float64Array(27*256),qz:new Float64Array(27*256)};
const _cc496={ix:NaN,iy:NaN,iz:NaN,h:new Float64Array(27),qx:new Float64Array(27),qy:new Float64Array(27),qz:new Float64Array(27)};
function _ciocche474(px,py,pz,c){const wx=(_n470(px*38,py*38,pz*38)-0.5)*0.9,wy=(_n470(px*38+7.1,py*38+3.3,pz*38+1.9)-0.5)*0.9,wz=(_n470(px*38+2.7,py*38+9.4,pz*38+5.2)-0.5)*0.9,x=px/c+wx,y=py/c+wy,z=pz/c+wz,ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z);let f1=9,f2=9,by=0,bh=0;
  /* [giro 496] i 27 punti delle celle dipendono solo dalla cella (ix,iy,iz): texel vicini cadono nella stessa, si riusano (stessi numeri, stesso ordine) */
  if(_v937()&&_v496()){/* [teste rapide 12/12] 256 celle ricordate invece di una: col vento del rumore i texel vicini saltano fra celle adiacenti e la cella unica si ricalcolava (81 seni) quasi a ogni texel. Stessi numeri, stesso ordine */
    const C=_cc937,s=(Math.imul(ix|0,73856093)^Math.imul(iy|0,19349663)^Math.imul(iz|0,83492791))&255,o=s*27;
    if(!(C.k[s*3]===ix&&C.k[s*3+1]===iy&&C.k[s*3+2]===iz)){let m=o;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let e=-1;e<=1;e++){const cx=ix+a,cy=iy+b,cz=iz+e,h=_h470(cx,cy,cz);C.h[m]=h;C.qx[m]=cx+0.15+0.7*h;C.qy[m]=cy+0.15+0.7*_h470(cx+17.3,cy+5.1,cz+9.7);C.qz[m]=cz+0.15+0.7*_h470(cx+3.9,cy+29.2,cz+1.3);m++;}C.k[s*3]=ix;C.k[s*3+1]=iy;C.k[s*3+2]=iz;}
    for(let m=o;m<o+27;m++){const qy=C.qy[m],d=Math.hypot(x-C.qx[m],y-qy,z-C.qz[m]);
      if(d<f1){f2=f1;f1=d;by=y-qy;bh=C.h[m];}else if(d<f2)f2=d;}
    _w474[0]=0.62*(1-_ss470(0.12,0.66,f1))+0.38*_ss470(0.0,0.34,f2-f1);_w474[1]=Math.max(-1,Math.min(1,by*1.6));_w474[2]=bh;_w474[3]=f1;return _w474;}
  const K=_cc496;if(!_v496()||K.ix!==ix||K.iy!==iy||K.iz!==iz){let m=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let e=-1;e<=1;e++){const cx=ix+a,cy=iy+b,cz=iz+e,h=_h470(cx,cy,cz);K.h[m]=h;K.qx[m]=cx+0.15+0.7*h;K.qy[m]=cy+0.15+0.7*_h470(cx+17.3,cy+5.1,cz+9.7);K.qz[m]=cz+0.15+0.7*_h470(cx+3.9,cy+29.2,cz+1.3);m++;}K.ix=ix;K.iy=iy;K.iz=iz;}
  for(let m=0;m<27;m++){const qy=K.qy[m],d=Math.hypot(x-K.qx[m],y-qy,z-K.qz[m]);
    if(d<f1){f2=f1;f1=d;by=y-qy;bh=K.h[m];}else if(d<f2)f2=d;}
  _w474[0]=0.62*(1-_ss470(0.12,0.66,f1))+0.38*_ss470(0.0,0.34,f2-f1);_w474[1]=Math.max(-1,Math.min(1,by*1.6));_w474[2]=bh;_w474[3]=f1;return _w474;}
/* coordinate di flusso attorno alla ROSA (asse inclinato di 38° all'indietro): [angolo attorno, distanza angolare dalla rosa] */
function _flusso474(ux,uy,uz){const cs=0.788,sn=0.616,vy=uy*cs-uz*sn,vz=uy*sn+uz*cs;return [Math.atan2(ux,vz),Math.acos(Math.max(-1,Math.min(1,vy)))];}
function _fili474(ux,uy,uz,onda){const fl=_flusso474(ux,uy,uz),el=fl[1];let th=fl[0];if(onda>0)th+=onda*Math.sin(el*21+_n470(Math.cos(th)*2,Math.sin(th)*2,el*2)*6.283)*0.05;
  /* l'angolo entra come punto del cerchio (cos, sin): nessuna cucitura dove l'angolo fa il giro (dietro, al centro della nuca) */
  const c=Math.cos(th),s=Math.sin(th);return _n470(c*9,s*9,el*2.6)*0.46+_n470(c*20+3.1,s*20,el*4.2)*0.32+_n470(c*41,s*41+7.7,el*7.5)*0.22;}
function _zona474(px,py,pz,m){const S=TESTE470,a=S.dati.att[0],y=S.dati.att[1],az=Math.atan2(Math.abs(px-S.CX),pz-S.CZ)*180/Math.PI;let k=0;while(k<a.length-2&&az>a[k+1])k++;const t=Math.min(1,Math.max(0,(az-a[k])/(a[k+1]-a[k])));return _ss470(-m,m,py-(y[k]*(1-t)+y[k+1]*t));}
/* LETTURA DEL RITRATTO (una volta per figurina): testa/sfondo, quanto e' «capelli» ogni pixel, e i campionatori */
function _leggi470(n,file,riga,pelleHex,poi){const S=TESTE470,k=n+'';if(S.rit[k]&&S.rit[k].ok){poi(S.rit[k]);return;}if(S.rit[k]){S.rit[k].q.push(poi);return;}S.rit[k]={q:[poi]};
  /* [giro 488] I PUNTI VERI DEL VOLTO. Il catalogo 467 mette la riga degli occhi sulle SOPRACCIGLIA (oltre 30 millesimi troppo in alto in
     314 figurine su 1.000: ~10 mm sulla testa), le «pupille» piu' strette delle iridi (mediana x1,18) e la bocca fuori posto di oltre 40
     millesimi in 182 (sui baffi). Il ritratto si allineava su quei punti: occhi dipinti SOTTO le orbite, labbra sul mento, volto «incollato».
     Qui la riga si riscrive coi punti letti dalla lettura robusta (assets/teste470/volti-488.json: iridi e riga fra le labbra): occhi e
     bocca alla quota vera, «pupille» nella convenzione del catalogo (iridi / 1,18) per tutto cio' che e' tarato su quella; il centro della
     sagoma resta quello del catalogo (riga0), perche' i raggi della sagoma sono misurati da li'. */
  const riga0=riga,v488=_v488()&&S.volti&&S.volti[k];let iri=null;
  if(v488){const p=v488,cc=(riga[0][0]+riga[0][1])/2,ci=(p[0]+p[2])/2,cx=Math.abs(cc-ci)<=8?cc:ci/* l'ASSE del volto e' quello del catalogo (simmetria della testa) se sta entro 8 millesimi dal centro delle iridi: chi guarda appena di lato ha le iridi spostate, non il naso (985 figurine su 1.000) */,oy=(p[1]+p[3])/2,h=(p[2]-p[0])/2;riga=riga.slice();riga[0]=[cx-h/1.18,cx+h/1.18,oy];riga[1]=p[4];iri={cx,oy,h,roll:Math.atan2(p[3]-p[1],p[2]-p[0])};}
  _img470(file,S.RL).then(D=>_fette502(function*(){const L=S.RL;let d=D.data;const NN=L*L,hx=h=>{const v=parseInt(h,16);return [(v>>16)&255,(v>>8)&255,v&255];};
    const fo=hx(riga[7]||'f5f5f5'),pe=hx(pelleHex||'c8956a'),ca=hx(riga[6]||'2a2018'),fl=(fo[0]*299+fo[1]*587+fo[2]*114)/1000;
    /* sfondo: chiaro, poco saturo e collegato al bordo */
    let sim=new Uint8Array(NN),bg=new Uint8Array(NN);for(let i=0;i<NN;i++){const R=d[i*4],G=d[i*4+1],B=d[i*4+2],a=R-fo[0],b=G-fo[1],c=B-fo[2],l=(R*299+G*587+B*114)/1000;sim[i]=((a*a+b*b+c*c<34*34)||(l>fl-30&&Math.max(R,G,B)-Math.min(R,G,B)<26))?1:0;}
    yield 0;/*502*/
    const pila=[],sem=i=>{if(sim[i]&&!bg[i]){bg[i]=1;pila.push(i);}};for(let x=0;x<L;x++)sem(x);for(let y=0;y<L;y++){sem(y*L);sem(y*L+L-1);}
    {let np502=0;while(pila.length){if((++np502&32767)===0)yield 0;const i=pila.pop(),x=i%L,y=(i/L)|0;if(x>0)sem(i-1);if(x<L-1)sem(i+1);if(y>0)sem(i-L);if(y<L-1)sem(i+L);}}
    /* sfocatura a scatola separabile (tabella integrale per riga) */
    const scat=(src,r)=>{const t=new Float32Array(NN),o=new Float32Array(NN);for(let y=0;y<L;y++){let s=0;const b0=y*L;for(let x=-r;x<L+r;x++){if(x+r<L&&x+r>=0)s+=src[b0+Math.min(L-1,x+r)];if(x-r-1>=0)s-=src[b0+x-r-1];if(x>=0&&x<L)t[b0+x]=s/(Math.min(L-1,x+r)-Math.max(0,x-r)+1);}}
      if(_v937()){const S=new Float64Array(L);for(let y=-r;y<L+r;y++){const ya=y+r,yb=y-r-1,ia=ya<L&&ya>=0?Math.min(L-1,ya)*L:-1,ib=yb>=0?yb*L:-1,io=y>=0&&y<L?y*L:-1,dv=io>=0?(Math.min(L-1,y+r)-Math.max(0,y-r)+1):1;
        for(let x=0;x<L;x++){let s=S[x];if(ia>=0)s+=t[ia+x];if(ib>=0)s-=t[ib+x];S[x]=s;if(io>=0)o[io+x]=s/dv;}}return o;}
      for(let x=0;x<L;x++){let s=0;for(let y=-r;y<L+r;y++){if(y+r<L&&y+r>=0)s+=t[Math.min(L-1,y+r)*L+x];if(y-r-1>=0)s-=t[(y-r-1)*L+x];if(y>=0&&y<L)o[y*L+x]=s/(Math.min(L-1,y+r)-Math.max(0,y-r)+1);}}return o;};
    /* [giro 502] la stessa sfocatura che cede ogni 64 righe/colonne (stesse operazioni, stesso ordine): una sola durava fino a ~80 ms col telefono simulato */
    const scatG=function*(src,r){const t=new Float32Array(NN),o=new Float32Array(NN);for(let y=0;y<L;y++){if((y&63)===63)yield 0;let s=0;const b0=y*L;for(let x=-r;x<L+r;x++){if(x+r<L&&x+r>=0)s+=src[b0+Math.min(L-1,x+r)];if(x-r-1>=0)s-=src[b0+x-r-1];if(x>=0&&x<L)t[b0+x]=s/(Math.min(L-1,x+r)-Math.max(0,x-r)+1);}}
      if(_v937()){const S=new Float64Array(L);for(let y=-r;y<L+r;y++){if((y&63)===63)yield 0;const ya=y+r,yb=y-r-1,ia=ya<L&&ya>=0?Math.min(L-1,ya)*L:-1,ib=yb>=0?yb*L:-1,io=y>=0&&y<L?y*L:-1,dv=io>=0?(Math.min(L-1,y+r)-Math.max(0,y-r)+1):1;
        for(let x=0;x<L;x++){let s=S[x];if(ia>=0)s+=t[ia+x];if(ib>=0)s-=t[ib+x];S[x]=s;if(io>=0)o[io+x]=s/dv;}}return o;}
      for(let x=0;x<L;x++){if((x&63)===63)yield 0;let s=0;for(let y=-r;y<L+r;y++){if(y+r<L&&y+r>=0)s+=t[Math.min(L-1,y+r)*L+x];if(y-r-1>=0)s-=t[(y-r-1)*L+x];if(y>=0&&y<L)o[y*L+x]=s/(Math.min(L-1,y+r)-Math.max(0,y-r)+1);}}return o;};
    yield 0;/*502*/
    const fgf=new Float32Array(NN);for(let i=0;i<NN;i++)fgf[i]=bg[i]?0:1;const val=yield* scatG(fgf,7);/* «e' testa, e non sul bordo»: 1 dentro, scende verso la sagoma */
    /* quanto un pixel e' capelli: posizione lungo la retta pelle → capelli (0 pelle, 1 capelli) */
    yield 0;/*502*/
    const dv=[ca[0]-pe[0],ca[1]-pe[1],ca[2]-pe[2]],dn=Math.max(900,dv[0]*dv[0]+dv[1]*dv[1]+dv[2]*dv[2]),cap0=new Float32Array(NN);
    /* sopra le sopracciglia cio' che non e' pelle e' capelli, di qualunque colore: i riflessi dei capelli neri e i capelli grigi stanno lontani
       dalla retta pelle→capelli, ma anche dalla pelle (distanza dall'asse dei toni di pelle: la carnagione piu' chiara o piu' scura) */
    const yCap=Math.round((riga[0][2]-0.42*(riga[0][1]-riga[0][0]))*L/1000),pn=Math.hypot(pe[0],pe[1],pe[2])||1,pu=[pe[0]/pn,pe[1]/pn,pe[2]/pn];
    const nonPelle=i=>{const R0=d[i*4],G0=d[i*4+1],B0=d[i*4+2],k=R0*pu[0]+G0*pu[1]+B0*pu[2];return _ss470(30,58,Math.hypot(R0-k*pu[0],G0-k*pu[1],B0-k*pu[2])+Math.max(0,pn*0.5-k)*0.8);};
    const capDi=(i,v0,v1,v2,vn)=>{let c=Math.min(1,Math.max(0,((d[i*4]-pe[0])*v0+(d[i*4+1]-pe[1])*v1+(d[i*4+2]-pe[2])*v2)/vn));if(((i/L)|0)<yCap)c=Math.max(c,nonPelle(i));return c;};
    yield 0;/*502*/
    for(let i=0;i<NN;i++){if(bg[i])continue;cap0[i]=capDi(i,dv[0],dv[1],dv[2],dn);}
    /* il colore dei capelli «pieni»: la media dei pixel piu' sicuramente capelli sopra gli occhi (la mediana del giro 467 comprende i bordi schiariti) */
    {let s0=0,s1=0,s2=0,nn=0;const yM=Math.round((riga[0][2]-0.5*(riga[0][1]-riga[0][0]))*L/1000);for(let y=0;y<yM;y++)for(let x=0;x<L;x++){const i=y*L+x;if(cap0[i]>0.6&&nonPelle(i)>0.6){const w=cap0[i]*cap0[i]*cap0[i];s0+=d[i*4]*w;s1+=d[i*4+1]*w;s2+=d[i*4+2]*w;nn+=w;}}
      if(nn>90){ca[0]=s0/nn;ca[1]=s1/nn;ca[2]=s2/nn;const e0=ca[0]-pe[0],e1=ca[1]-pe[1],e2=ca[2]-pe[2],en=Math.max(900,e0*e0+e1*e1+e2*e2);for(let i=0;i<NN;i++){if(bg[i])continue;cap0[i]=capDi(i,e0,e1,e2,en);}}}
    yield 0;/*502*/
    let cap=yield* scatG((yield* scatG(cap0,5)),4),K4=null;
    yield 0;/*502*/
    if(_v474()){K4=yield* _capelli474g(d,bg,L,riga,scat,scatG);const c4=K4.cap0;yield 0;/*502*/
      /* colore dei capelli «pieni»: media dentro la chioma (bordo escluso) e quanto varia la loro luce (serve alla grana cotta) */
      const dentro=yield* scatG(c4,3);yield 0;/*502*/let s0=0,s1=0,s2=0,nn=0,sl=0,sl2=0;for(let i=0;i<NN;i++){if((i&65535)===0)yield 0;if(dentro[i]<0.97)continue;s0+=d[i*4];s1+=d[i*4+1];s2+=d[i*4+2];const l=K4.lum[i];sl+=l;sl2+=l*l;nn++;}
      if(nn>90){ca[0]=s0/nn;ca[1]=s1/nn;ca[2]=s2/nn;K4.var=Math.sqrt(Math.max(0,sl2/nn-(sl/nn)*(sl/nn)))/Math.max(8,sl/nn);}else K4.var=0.25;K4.nPieni=nn;
      /* [giro 478] IL GRIGIO DEL MISTER USCIVA BEIGE. La media dentro la chioma prende anche la pelle che si vede fra i capelli radi e i
         riflessi caldi: su una chioma GRIGIA (chiara e poco satura) il colore diventa quello dei pixel meno saturi della chioma (il 40 %
         piu' neutro: i fili grigi), con la loro luce. Vale solo per i grigi: le altre chiome non cambiano di un bit. */
      if(_v478()&&nn>90){const mx=Math.max(ca[0],ca[1],ca[2]),mn=Math.min(ca[0],ca[1],ca[2]),lu=(ca[0]*299+ca[1]*587+ca[2]*114)/1000,sat=(mx-mn)/Math.max(1,mx);K4.grigio=0;
        /* [giro 597 · PO-761] I BRIZZOLATI SCURI. La regola del 478 vuole una chioma chiara (luce media > 95): un caschetto grigio antracite
           (figurina 230: media 60,50,37) non ci arriva, e il gioco lo leggeva castano. Misurato su 20 brizzolati e 120 chiome di altri colori
           (rapporto del giro 597): cio' che li separa e' la TINTA DEI RIFLESSI. Il 10 % piu' chiaro della chioma ha saturazione mediana
           0,11-0,24 sui brizzolati e 0,27-0,74 su castani e neri (le tre chiome nere sotto 0,25 sono scure: luce media < 40). Una chioma con
           riflessi neutri e luce media >= 45 e' grigia; la sua LUCE e' quella della parte sopra gli occhi (quella che la figurina mostra:
           la media di tutta la chioma prende le bande in ombra che scendono sulle guance). */
        let g597=false,lu597=lu;
        if(_v597()&&!(lu>95&&sat<0.34)&&lu>=45&&riga[8]!=='R'){/* i rasati a zero no: la loro «chioma» e' cute e ricrescita, e sono gia' piu' chiari della figurina */const hL=new Uint32Array(256),hS=new Uint32Array(101);let tot=0;for(let i=0;i<NN;i++){if((i&65535)===0)yield 0;if(dentro[i]<0.97)continue;const r=d[i*4],g=d[i*4+1],b=d[i*4+2];hL[Math.min(255,Math.round((r*299+g*587+b*114)/1000))]++;tot++;}
          let l90=255,ac=0;for(let k=255;k>=0;k--){ac+=hL[k];if(ac>=tot*0.1){l90=k;break;}}const yE=Math.round(riga[0][2]*L/1000);let nb=0,la=0,na=0;
          for(let i=0;i<NN;i++){if((i&65535)===0)yield 0;if(dentro[i]<0.97)continue;const r=d[i*4],g=d[i*4+1],b=d[i*4+2],l=(r*299+g*587+b*114)/1000;if(i<yE*L){la+=l;na++;}if(Math.round(l)<l90)continue;const M2=Math.max(r,g,b);hS[Math.round(100*(M2-Math.min(r,g,b))/Math.max(1,M2))]++;nb++;}
          let sB=1;ac=0;for(let k=0;k<=100;k++){ac+=hS[k];if(ac>=nb*0.5){sB=k/100;break;}}
          g597=nb>20&&sB<=0.25;if(g597&&na>40)lu597=Math.max(lu,la/na);K4.g597={sB,l90,lA:na?Math.round(la/na):0,si:g597?1:0};}
        if((lu>95&&sat<0.34)||g597){const sv=[];for(let i=0;i<NN;i++){if((i&65535)===0)yield 0;if(dentro[i]<0.97)continue;const r=d[i*4],g=d[i*4+1],b=d[i*4+2],M2=Math.max(r,g,b);sv.push((M2-Math.min(r,g,b))/Math.max(1,M2));}yield 0;sv.sort((p,q)=>p-q);const tg=sv[Math.floor(sv.length*0.4)];let t0=0,t1=0,t2=0,tn=0;
          for(let i=0;i<NN;i++){if((i&65535)===0)yield 0;if(dentro[i]<0.97)continue;const r=d[i*4],g=d[i*4+1],b=d[i*4+2],M2=Math.max(r,g,b);if((M2-Math.min(r,g,b))/Math.max(1,M2)>tg)continue;t0+=r;t1+=g;t2+=b;tn++;}
          if(tn>40&&_v488()){/* [giro 488] SALE E PEPE. Il grigio del 478 era una tinta sola: la figurina ha fili SCURI nel grigio. Si misurano nel
            ritratto: quanti pixel della chioma sono piu' scuri di 0,80 volte la sua luce media (la quota di «pepe») e di che colore sono. La
            cottura li rimette come fili sottili lungo il verso dei capelli, nella stessa quota. */
            let p0=0,p1=0,p2=0,pn=0,tt=0;for(let i=0;i<NN;i++){if((i&65535)===0)yield 0;if(dentro[i]<0.97)continue;tt++;const r=d[i*4],g=d[i*4+1],b=d[i*4+2];if((r*299+g*587+b*114)/1000<lu*0.80){p0+=r;p1+=g;p2+=b;pn++;}}
            if(pn>20){/* la LUCE dei fili scuri e' quella misurata; la TINTA per due terzi e' quella del grigio (fra i capelli radi i pixel scuri prendono anche la pelle: da soli uscivano marroni, provato e guardato) */const lp=(p0*299+p1*587+p2*114)/1000/pn,kg=lp/Math.max(1,(t0*299+t1*587+t2*114)/1000/tn);K4.pepe={f:pn/Math.max(1,tt),c:[p0/pn*0.34+t0/tn*kg*0.66,p1/pn*0.34+t1/tn*kg*0.66,p2/pn*0.34+t2/tn*kg*0.66]};}}
          if(tn>40){K4.grigio=1;K4.ca474=[ca[0],ca[1],ca[2]];const ln=(t0*299+t1*587+t2*114)/1000/tn,kl=g597?lu597*1.06/Math.max(1,ln):Math.min(1,lu*1.06/Math.max(1,ln));/* [giro 597] il brizzolato scuro prende la luce della chioma sopra gli occhi anche se i fili neutri sono piu' scuri *//* la TINTA dei fili grigi, la LUCE della chioma intera (i fili neutri da soli sono i piu' chiari: usciva argento) */ca[0]=t0/tn*kl;ca[1]=t1/tn*kl;ca[2]=t2/tn*kl;if(g597){const K7=_k597(),c0=K4.ca474,l0=(c0[0]*299+c0[1]*587+c0[2]*114)/1000,k0=lu597*K7.kL/Math.max(1,l0),kn=lu597*K7.kL/Math.max(1,(ca[0]*299+ca[1]*587+ca[2]*114)/1000);for(let j=0;j<3;j++)ca[j]=ca[j]*kn*(1-K7.mix)+c0[j]*k0*K7.mix;}}}}
      /* [giro 496 · PO-713] provata e TOLTA: la luce della chioma dalla mediana invece che dalla media (84: media 35, mediana 17). Dava poco
         (resa/figurina di giorno 1,27 → 1,23: il «marrone» era il velo speculare, corretto in _materiale470) e scuriva le chiome rade dei
         rasati fino a far comparire i gradini dell'attaccatura (teste-470, figurina 29: 1,52 mm, attribuito con window.__CPM_X496='M'). */
    yield 0;/*502*/
      K4.gr502=_v502()?_grana502(K4.lum,bg,L,riga):null;yield 0;/*502*/
      for(let i=0;i<NN;i++)cap0[i]=c4[i];cap=yield* scatG((yield* scatG(c4,3)),3);
      if(typeof window!=='undefined'&&window.__LAB_TIENI470){try{const cv=document.createElement('canvas');cv.width=cv.height=L;const g=cv.getContext('2d'),O=g.createImageData(L,L);for(let i=0;i<NN;i++){const h=c4[i],v=K4.volto[i];O.data[i*4]=d[i*4]*(h?0.45:1)+(h?140:0);O.data[i*4+1]=d[i*4+1]*(v?0.6:(h?0.45:1))+(v?100:0);O.data[i*4+2]=d[i*4+2]*(h?0.45:1)+(h?140:0);O.data[i*4+3]=255;}g.putImageData(O,0,0);K4.dbg=cv.toDataURL('image/png');}catch(_e){}}}
    /* LA LUCE DEL RITRATTO. Ogni ritratto ha la sua luce (spesso da un lato: una guancia a 235, l'altra a 160): cotta cosi' sulla testa
       resterebbe una faccia mezza in ombra sotto le luci dello stadio, e uno scalino dove il volto incontra la pelle dei lati. Si misura
       la luminosita' LARGA della sola pelle (media su ~4 cm) e la si riporta per meta' a quella della carnagione: i tratti del volto
       (pieghe, occhi, barba) restano, la luce di studio no. */
    if(!K4){const lpe=pe[0]*0.3+pe[1]*0.59+pe[2]*0.11,lu=new Float32Array(NN),mk=new Float32Array(NN);for(let i=0;i<NN;i++){if(bg[i]||cap0[i]>0.3)continue;const R0=d[i*4],G0=d[i*4+1],B0=d[i*4+2],l=R0*0.3+G0*0.59+B0*0.11;if(l<lpe*0.45||R0<G0)continue;const kk=l/lpe,e0=R0-pe[0]*kk,e1=G0-pe[1]*kk,e2=B0-pe[2]*kk;if(e0*e0+e1*e1+e2*e2>38*38)continue;lu[i]=l;mk[i]=1;}
      let a=scat(lu,24),m=scat(mk,24);a=scat(a,24);m=scat(m,24);for(let i=0;i<NN;i++){if(bg[i]||m[i]<0.04)continue;const g=Math.pow(Math.min(1.6,Math.max(0.62,lpe/(a[i]/m[i]))),0.55*(1-nonPelle(i)));/* solo la pelle: capelli e barba non si schiariscono */d[i*4]=Math.min(255,d[i*4]*g);d[i*4+1]=Math.min(255,d[i*4+1]*g);d[i*4+2]=Math.min(255,d[i*4+2]*g);}}
    yield 0;/*502*/
    const R={ok:true,n,L,d,bg,val,cap,pe,ca,riga};/* [indagine degrado 12/12, rosso __CPM_NO_RITB] le funzioni scritte qui (R.orb, R.px, R.col, R.camp...) tengono vivo
       TUTTO questo ambito: il ritratto letto (d, 1 MB), sim e bg (256 KB l'uno) restavano in memoria dopo la cottura anche se _tex502 li toglieva da R.
       Misurato con le istantanee dell'heap: 40 figurine in cache x ~1,5 MB = ~65 MB. lib() li rilascia, la chiama _tex502 a cottura finita. */
    try{Object.defineProperty(R,'lib',{value:()=>{d=null;sim=null;bg=null;D=null;},writable:true,configurable:true,enumerable:false});}catch(_e){}if(K4){R.ps=K4.ps;R.volto=K4.volto;R.val2=yield* scatG(fgf,16);R.lim=new Float32Array(L*2);for(let y=0;y<L;y++){let a=0;while(a<L&&val[y*L+a]<0.9)a++;let b2=L-1;while(b2>a&&val[y*L+b2]<0.9)b2--;R.lim[y*2]=a+1;R.lim[y*2+1]=b2-1;}R.gr502=K4.gr502==null?null:K4.gr502;R.k4={var:K4.var,ml:K4.ml,nCap:K4.nCap,nPieni:K4.nPieni,pepe:K4.pepe||null};R.dbg474=K4.dbg||null;R.note474={grigio:K4.grigio||0,g597:K4.g597||null,ca474:K4.ca474?K4.ca474.map(Math.round):null,ca:ca.map(Math.round),varc:+K4.var.toFixed(3),pepe:K4.pepe?{f:+K4.pepe.f.toFixed(3),c:K4.pepe.c.map(Math.round)}:null,nCap:K4.nCap,pelle:[K4.mr,K4.mg,K4.ml].map(v=>+v.toFixed(3))};}
    /* allineamento ritratto ↔ testa: una scala, dalla distanza occhi-bocca */
    const o=riga[0],iod=o[1]-o[0];R.cxo=(o[0]+o[1])/2;R.oy=o[2];R.sy=(riga[1]-o[2])/(S.EY-S.MY);R.iod=iod;
    /* SOPRA le sopracciglia la scala verticale e' un'altra (R.syS, fissata dal modello): nei ritratti la calotta e' piu' bassa, rispetto a
       occhi-bocca, di quella della testa 3D (misurato: cima-occhi/occhi-bocca 1,35 nel ritratto 12 contro 1,58 del cranio). La cima del
       ritratto va sulla cima della testa: fronte e chioma si distendono, il volto sotto le sopracciglia resta com'e'. */
    /* [giro 474 · difetto 5] la scala ORIZZONTALE e' un'altra: gli occhi del ritratto vanno nelle ORBITE della testa (centri a ±30 mm, misurati
       sulle iridi del modello: distanza 60 mm). Con la sola scala occhi-bocca il ritratto cadeva dal 10 al 26 % piu' stretto della testa (occhi a
       50-60 mm, mediana 54,5 su 1.000 figurine): occhi dipinti sul fianco del naso, volto «a maschera» e bordo in ombra del viso sulle guance. */
    R.sx=K4?iod/S.IOD:R.sy;
    /* [giro 488] UNA SCALA SOLA, E LE ORBITE VANNO DOVE SONO GLI OCCHI. Coi punti veri la scala occhi-bocca porta il cranio dei rasati del
       ritratto a 144,4 mm contro i 144,6 della testa 3D (mediana su 80 rasati): la scala e' giusta in tutte e due le direzioni e il
       ritratto non va allargato. Sono gli OCCHI a non coincidere: nei ritratti stanno a 61-67,5 mm (mediana 64), le orbite del modello a
       55,8. Invece di stirare il ritratto, si spostano le orbite della GEOMETRIA di quanto serve (R.dOrb, per lato, entro −2…+8 mm; il
       resto, se c'e', lo prende la scala orizzontale) e il ritratto si proietta sulla geometria spostata: viste di fronte, le proporzioni
       sono quelle della figurina. La testa inclinata nel ritratto (rollio) si raddrizza. */
    R.riga0=riga0;R.dOrb=0;R.cr=1;R.sr=0;
    if(iri){const hm=iri.h/R.sy,d=Math.min(0.008,Math.max(-0.002,hm-S.HIR));R.dOrb=d;R.sx=R.sy*hm/(S.HIR+d);R.cxo=iri.cx;R.cr=Math.cos(iri.roll);R.sr=Math.sin(iri.roll);R.note488={iodMm:+(hm*2000).toFixed(1),dOrbMm:+(d*1000).toFixed(2),sx_sy:+(R.sx/R.sy).toFixed(3),rollio:+(iri.roll*180/Math.PI).toFixed(1),occhiCat:riga0[0][2],occhi:riga[0][2],boccaCat:riga0[1],bocca:riga[1]};}
    /* spostamento orizzontale di un punto della testa (metri, col segno del lato): pieno sulle orbite, zero sul naso, alla tempia, sopra
       l'arcata e sotto lo zigomo, e sui fianchi della testa. E' una funzione continua della posizione: vale uguale sui tre livelli. */
    R.orb=(x,y,z)=>{if(!R.dOrb)return 0;const ax=Math.abs(x-S.CX);return (x>S.CX?1:-1)*R.dOrb*_ss470(0.0,0.030,ax)*(1-_ss470(0.036,0.082,ax))*_ss470(1.582,1.626,y)*(1-_ss470(1.654,1.708,y))*(z===undefined?1:_ss470(0.015,0.050,z));};
    R.rigaS=R.oy-(S.YSOPR-S.EY)*R.sy;R.syS=R.sy;
    R.px=iri?((x,y,z)=>{const X=(x+R.orb(x,y,z)-S.CX)*R.sx,Y=(y>S.YSOPR?(R.yH507!==null&&R.yH507!==undefined&&y>R.yH507?(R.h507-(y-R.yH507)*R.syC507):(R.rigaS-(y-S.YSOPR)*R.syS)):(R.oy-(y-S.EY)*R.sy))-R.oy;return [(R.cxo+X*R.cr-Y*R.sr)*L/1000,(R.oy+X*R.sr+Y*R.cr)*L/1000];})
      :((x,y)=>[(R.cxo+(x-S.CX)*R.sx)*L/1000,(y>S.YSOPR?(R.yH507!==null&&R.yH507!==undefined&&y>R.yH507?(R.h507-(y-R.yH507)*R.syC507):(R.rigaS-(y-S.YSOPR)*R.syS)):(R.oy-(y-S.EY)*R.sy))*L/1000]);
    /* [giro 491 · PO-713] LA FORMA DEL VOLTO SEGUE LA FIGURINA. La testa 3D e' una sola per tutti; misurato su tutte le 1.000 figurine
       (tools/visi-491.py → assets/teste470/visi-491.json, con la stessa scala occhi-bocca del gioco):
         · la MASCELLA della testa 3D (102 mm) e' piu' stretta della figurina in 830 su 1.000 (mediana ×1,142): il contorno del viso finiva
           dipinto fuori dalla testa e il volto «stretto e lungo» sopra una mascella che non e' la sua; alla bocca ×1,036, agli zigomi ×1,030;
         · il NASO 3D e' piu' lungo: punta a 0,535 e base a 0,715 della distanza occhi-bocca, nelle figurine 0,490 e 0,680 (mediane): il
           naso dipinto finiva sopra la punta di geometria, e di tre quarti e di profilo si vedeva un naso piu' lungo del suo;
         · sotto la riga della bocca la testa aveva un SOLCO di 7 mm (labbro inferiore assente, misurato sul profilo di mezzeria costruito):
           con la luce dall'alto il solco e' una «macchia scura sotto il labbro» (mister 1) e di profilo baffi e labbro superiore sporgono
           staccati sopra un mento piu' avanti di loro (84).
       Una sola deformazione, funzione continua della posizione (uguale sui tre livelli), usata sia dalla geometria (_chioma470) sia dalla
       proiezione del ritratto (R.px): geometria e volto dipinto coincidono, come per le orbite del giro 488. Restituisce [dx, dy, dz] (m). */
    R.d491=null;const pxB597=R.px;/* [giro 597] la proiezione di base, per comporre la larghezza del cranio */
    if(_v491()&&iri&&S.visi&&S.visi[k]){const F=_forma491(S.visi[k],S.visi493?(S.visi493[k]===undefined?null:S.visi493[k]):undefined);R.d491=F.d;R.note491=F.note;
      const px0=R.px;R.px=(x,y,z)=>{const d=R.d491(x,y,z);return px0(x+d[0],y+d[1],z);};}
    /* [giro 597 · PO-761] LA TESTA 3D ERA PIU' STRETTA DELLA FIGURINA. Misurata di fronte con una camera quasi ortografica (misura-568,
       18 figurine, larghezza della sagoma in unita' occhi-bocca): resa/figurina 0,94 · 0,92 · 0,89 a 0 · 0,5 · 0,9 u sopra gli occhi (rasati
       0,96 · 0,92 · 0,96). Il cranio si allarga di kw (1,06) ai lati: sopra gli occhi per intero, fra bocca e occhi solo nella meta' dietro
       (davanti la larghezza del viso la danno gia' zigomi e mascella del 491). La proiezione segue la stessa deformazione: il ritratto resta
       dov'e', cambia la forma. 1,06 e' il limite basso: se la figurina ha prospettiva, lo scarto vero e' piu' grande (non si puo' sapere). */
    /*W597*/if(_v597()&&K4){const kw=_k597().kw;if(kw!==1){const d0=R.d491,cx=S.CX,y1=S.EY-0.02,y0=S.MY;R.d491=(x,y,z)=>{const a=d0?d0(x,y,z):[0,0,0],zz=z===undefined?0.09:z,w=Math.max(_ss470(y1,S.EY,y),_ss470(y0,y1,y)*(1-_ss470(-0.045,-0.015,zz)));if(w>0)a[0]+=(x-cx)*(kw-1)*w;return a;};
      R.px=(x,y,z)=>{const d=R.d491(x,y,z);return pxB597(x+d[0],y+d[1],z);};}}
    R.inv=(X,Y)=>[S.CX+(X-R.cxo)/R.sx,Y<R.rigaS?(R.h507!==null&&R.h507!==undefined&&Y<R.h507?R.yH507+(R.h507-Y)/R.syC507:S.YSOPR+(R.rigaS-Y)/R.syS):S.EY+(R.oy-Y)/R.sy];/* dai millesimi del ritratto allo spazio della testa */
    R.t624=_v624()?_lung624(R):null;/* [giro 624 · PO-776] la lunghezza ai lati si legge qui: dopo la cottura il ritratto (cap) non c'e' piu' */
    R.camp=(arr,fx,fy)=>{fx=Math.min(L-1.001,Math.max(0,fx-0.5));fy=Math.min(L-1.001,Math.max(0,fy-0.5));const x=fx|0,y=fy|0,a=fx-x,b=fy-y,i=y*L+x;return (arr[i]*(1-a)+arr[i+1]*a)*(1-b)+(arr[i+L]*(1-a)+arr[i+L+1]*a)*b;};
    R.col=(fx,fy,out)=>{fx=Math.min(L-1.001,Math.max(0,fx-0.5));fy=Math.min(L-1.001,Math.max(0,fy-0.5));const x=fx|0,y=fy|0,a=fx-x,b=fy-y,i=(y*L+x)*4;for(let k=0;k<3;k++)out[k]=(d[i+k]*(1-a)+d[i+4+k]*a)*(1-b)+(d[i+L*4+k]*(1-a)+d[i+L*4+4+k]*a)*b;return out;};
    /* [giro 667 · PO-774] IL PIZZETTO ARRIVA AL MENTO. La testa 3D ha il mento piu' corto della figurina: di fronte il contorno del mento 3D
       sta a ~1,52 unita' occhi-bocca sotto gli occhi, quello della figurina a ~1,7. Il ritratto e' proiettato con la scala del volto, quindi la
       parte bassa del pizzetto (la piu' scura, sul contorno del mento) finiva sotto il mento, dove il ritratto si spegne (peso sulla normale,
       giro 488): misurato sugli 8 pizzetti del campione 589, mento davanti 0,20 contro 0,37 della figurina. Ora, solo per chi ha il PIZZETTO nel catalogo
       (figurine.json, colonna 11, senza barba sulla mandibola), sotto la bocca il
       ritratto si legge piu' in basso quanto serve perche' il fondo del pizzetto cada sul contorno del mento 3D (fattore k fra 1 e K.kMax,
       pieno al centro, nullo sui lati della mascella). Il fondo si legge dal ritratto (fascia scura continua al centro del mento). Rasati, baffi e barbe: niente cambia. Rosso window.__CPM_NO_G667. */
    R.k667=1;R.b667=null;if(_v667()&&iri&&riga[11]===1&&!riga[10]){const K=_k667(),t=[0,0,0],lum=c=>c[0]*0.3+c[1]*0.59+c[2]*0.11,pm=R.px(S.CX,S.MY),pe7=R.px(S.CX,S.EY),u=pm[1]-pe7[1];
      if(u>4){const ref=[];for(const sx of [-1,1])for(let j=0;j<5;j++)for(let h=0;h<4;h++){const q=R.px(S.CX+sx*(0.036+0.004*j),S.MY+0.012+0.005*h);R.col(q[0],q[1],t);ref.push([t[0],t[1],t[2],lum(t)]);}
        ref.sort((a,b)=>a[3]-b[3]);const z=ref[ref.length>>1],lz=Math.max(1,z[3]);
        const barba=(X,Y)=>{R.col(X,Y,t);const lc=lum(t),k=lc/lz;return Math.max(_ss470(0.22,0.40,1-k),_ss470(0.10,0.22,Math.hypot(t[0]-z[0]*k,t[1]-z[1]*k,t[2]-z[2]*k)/Math.max(40,lc)))>0.5;};
        const riga7=fy=>{let n=0,h=0;for(let fx=-K.bx;fx<=K.bx+1e-6;fx+=0.03){const q=R.px(S.CX+fx*K.um,S.MY);n++;if(barba(q[0],fy))h++;}return h/n;};
        try{if(typeof window!=='undefined'&&window.__CPM_P667){const pr=[];for(let j=0;j<60;j++){const fy=pm[1]+u*0.02*j;R.col(pm[0],fy,t);pr.push([+(0.02*j).toFixed(2),+riga7(fy).toFixed(2),Math.round(lum(t)/lz*100)]);}window.__CPM_P667[k]=pr;}}catch(_e){}/* il fondo: la prima fascia continua di barba (>= K.fr delle colonne, buchi <= K.gap) che comincia fra K.y0 e K.yi sotto la bocca; se non c'e', K.fd (mediana) */
        const passo=u*0.02;let fondo=null,buco=0,iniz=false;for(let fy=pm[1]+u*K.y0;fy<pm[1]+u*K.y1;fy+=passo){const f=riga7(fy);if(f>=K.fr){if(!iniz&&fy>pm[1]+u*K.yi)break;iniz=true;fondo=fy;buco=0;}else if(iniz){buco+=passo;if(buco>u*K.gap)break;}}
        if(fondo===null)fondo=pm[1]+u*K.fd;{const yG=S.MY-(fondo-pm[1])/u*(S.EY-S.MY);/* la quota della testa in cui il ritratto ha il fondo del pizzetto, con la scala del volto */
          const kk=Math.min(K.kMax,Math.max(1,(S.MY-yG)/Math.max(0.005,S.MY-K.yC)));R.b667=+((fondo-pm[1])/u).toFixed(3);
          /* [giro 685 · PO-869] AL CENTRO il fondo cade piu' in alto, sul davanti VISIBILE del mento (K.yC6 invece di K.yC: con 1,519 la fascia
             piu' scura finiva dove il ritratto si spegne), e il fondo che ci va e' K.d6 piu' su dell'ultima riga di barba (che e' gia' il passaggio
             al collo, piu' chiaro). Il fattore in piu' vale solo al centro (pieno fino a 1 cm, nullo a 2,8: piu' in largo il bordo del pizzetto
             sale verso la mascella e restava una striscia di pelle fra barba e contorno); sotto quel fondo si legge il fondo, mai il collo chiaro del ritratto. Il COLORE DEL FONDO (media del
             ritratto nella fascia di K.b6 = 0,04 u sopra quel fondo, la stessa riga che arriva al contorno, centro ±0,2 u, pelle fra i peli compresa: il colore che l'occhio vede da lontano)
             lo usa la cottura sotto il contorno del mento (vedi _cuoci470g). Rosso window.__CPM_NO_G685 (= il giro 667). */
          const v6=_v685();let kk6=kk,yG6=yG;R.y685=null;R.c685=null;R.k685=null;
          if(v6){const f6=fondo-u*K.d6;yG6=S.MY-(f6-pm[1])/u*(S.EY-S.MY);kk6=Math.min(K.kMax,Math.max(kk,(S.MY-yG6)/Math.max(0.005,S.MY-K.yC6)));R.y685=K.yC6;R.k685=kk6;
            let s0=0,s1=0,s2=0,nn=0;for(let fy=f6-u*K.b6;fy<=f6+1e-6;fy+=Math.max(0.5,u*0.01))for(let fx=-0.2;fx<=0.2+1e-6;fx+=0.02){const q=R.px(S.CX+fx*K.um,S.MY);R.col(q[0],fy,t);s0+=t[0];s1+=t[1];s2+=t[2];nn++;}if(nn)R.c685=[s0/nn,s1/nn,s2/nn];}
          if(kk>1.02||kk6>1.02){R.k667=kk;const px0=R.px,x0=K.x0,x1=K.x1,x4=K.x4,x5=K.x5;R.px=(x,y,zz)=>{if(y<S.MY-0.003){const ax=Math.abs(x-S.CX),wv=_ss470(S.MY-0.003,S.MY-0.013,y),w=(1-_ss470(x0,x1,ax))*wv,w6=v6?(1-_ss470(x4,x5,ax))*wv:0;if(w>0||w6>0){const yy=S.MY-(S.MY-y)*(1+(kk-1)*w+(kk6-kk)*w6);y=(v6&&yy<yG6)?yG6+(yy-yG6)*(1-Math.min(1,w6*K.c6)):yy;}}return px0(x,y,zz);};}}}
      try{if(typeof window!=='undefined'&&window.__CPM_T667)window.__CPM_T667.push({n:k,k:+R.k667.toFixed(3),fondo:R.b667});if(window.__CPM_T685&&R.c685)window.__CPM_T685.push({n:k,k:+R.k685.toFixed(3),c:R.c685.map(v=>Math.round(v))});}catch(_e){}}
    /* la LINEA DI CIMA: per ogni colonna, quanto e' capelli la testa appena sotto la sagoma (64 campioni da -0,10 a +0,10 m) */
    yield 0;/*502*/
    R.cima=new Float32Array(64);for(let j=0;j<64;j++){const xm=-0.10+0.20*j/63,fx=Math.round((R.cxo+xm*R.sx)*L/1000);let v=0;if(fx>=0&&fx<L){let y=0;while(y<L&&bg[y*L+fx])y++;for(const k of [0.03,0.045,0.06]){const yy=Math.min(L-1,y+Math.round(L*k));if(!bg[yy*L+fx])v=Math.max(v,cap[yy*L+fx]);}}R.cima[j]=v;}
    for(let g=0;g<2;g++){const t=R.cima.slice();for(let j=1;j<63;j++)R.cima[j]=(t[j-1]+2*t[j]+t[j+1])/4;}
    /* densita' della chioma: quanto sono «capelli» i capelli del ritratto (un rasato a zero ha un'ombra, non una chioma) */
    {const hs=[];const y0=Math.max(0,Math.round(riga[2]*L/1000)),y1=Math.round((R.oy-0.55*iod)*L/1000);for(let y=y0;y<y1;y+=2)for(let x=Math.round((R.cxo-1.6*iod)*L/1000);x<(R.cxo+1.6*iod)*L/1000;x+=2){if(x<0||x>=L||bg[y*L+x])continue;hs.push(cap[y*L+x]);}hs.sort((a,b)=>a-b);R.dens=hs.length?hs[Math.floor(hs.length*0.96)]:0;}
    yield 0;/*502*/
    const q=S.rit[k].q;S.rit[k]=R;q.forEach(f=>{try{f(R);}catch(_e){}});q.length=0;/* [giro 508 · memoria-275] la coda delle attese NON resta sul ritratto in cache: R.q=q teneva per sempre le chiusure dei corpi (av) della partita vecchia → la sua scena e il suo renderer (snapshot: TESTE470.rit[k].q → av → parent → scena). R nasce con ok:true: chi arriva dopo e' servito subito, la coda non serve piu' */})).catch(()=>{delete S.rit[k];});}
/* il MODELLO della testa di un giocatore: sagoma → spessore della chioma per angolo; copertura dei capelli in ogni punto del cranio */
function _modello470(R,clsF,Vx){const S=TESTE470,riga=R.riga,ang=(S.dati&&S.dati.ang)||[],cls=clsF||riga[8]||'D',V=Vx||S.VOL[cls]||S.VOL.D,sag=riga[5];
  /* la cima del ritratto (chioma compresa) va sulla cima del cranio piu' lo spessore tipico della classe */
  {const tCima=(V[0]+V[1])/2000,s=(R.rigaS-riga[2])/(S.CIMA+tCima-S.YSOPR);R.syS=Math.min(R.sy*1.12,Math.max(R.sy*0.66,s));
    /* [giro 507 · PO-713] «fronte troppo alta»: con R.syS < R.sy la scala sopra le sopracciglia STIRA la fronte e l'attaccatura finisce piu' in alto
       di dove la mette la figurina nella scala del volto. Fronte (dalle sopracciglia all'attaccatura della figurina, _att507) nella scala del
       volto, chioma (dall'attaccatura alla cima) nella scala che serve per arrivare ancora alla cima del cranio + lo spessore della classe. Se la
       chioma dovrebbe stirarsi oltre 2,2 volte, la fronte si riprende quanto basta. Solo dove l'attaccatura era piu' alta: mai piu' in basso di prima. */
    R.h507=null;R.yH507=null;R.syC507=null;R.syS0_507=null;
    if(_v507()&&!_x507('A')&&R.syS<R.sy*0.999&&!(Vx&&Vx.passo496!==undefined)){/* i ricci corti stretti del 496 (A/C/M con 7-13 mm ai lati: 575, 846, 483) restano col fronte del 502: con l'attaccatura piu' bassa entravano piu' riccioli nella fascia della fronte (teste-496 R: grana di 483 da 1,14 a 1,70 della figurina) */const h=_att507(R),q5=h===null?0:(R.oy-h)/Math.max(1,riga[1]-R.oy);/* occhi del gioco (iridi), non del catalogo: su 483 il catalogo sbaglia la quota degli occhi */if(h!==null&&q5<=1.2&&h>riga[2]+5&&h<R.rigaS-0.10*R.iod){/* fronti alte della figurina (occhi→attaccatura oltre 1,2 volte occhi-bocca: stempiati marcati come 29, rasati come 9) escluse: lo stempiato deve restare stempiato (teste-470 D2 su 29: col ciuffo centrale abbassato nascevano isole di pelle nella chioma, 2,12 %) */const C=S.CIMA+tCima,mx=R.sy*2.2;let syF=R.sy,yH=S.YSOPR+(R.rigaS-h)/syF,syC=(h-riga[2])/(C-yH);
      if(!(syC>0)||syC>mx){const den=C-S.YSOPR-(h-riga[2])/mx;syF=den>0?Math.min(R.sy,Math.max(R.syS,(R.rigaS-h)/den)):R.syS;yH=S.YSOPR+(R.rigaS-h)/syF;syC=(h-riga[2])/(C-yH);}
      if(syF>R.syS*1.001&&syC>0&&yH<C-0.004){R.syS0_507=R.syS;R.syS=syF;R.h507=h;R.yH507=yH;R.syC507=syC;}}}}
  /* sagoma del CRANIO liscio visto di fronte, attorno al centro della testa (dai vertici del lod0, senza orecchie) */
  const P=S.geo.lod0.attributes.position,Cc=S.geo.lod0.attributes.color,q=Cc.itemSize,Rs=new Float32Array(ang.length);
  for(let i=0;i<P.count;i++){if(Cc.array[i*q+1]>40)continue;const x=P.getX(i)-S.CX,y=P.getY(i)-S.CY;if(y<-0.03)continue;const f=Math.atan2(x,y)*180/Math.PI,j=Math.round((f-ang[0])/10);if(j<0||j>=ang.length||Math.abs(f-ang[j])>5)continue;const r=Math.hypot(x,y);if(r>Rs[j])Rs[j]=r;}
  /* sagoma del RITRATTO portata nello spazio della testa (stesso allineamento del volto): spessore = quanto sta fuori dal cranio */
  const o0=(R.riga0||riga)[0],cxP=R.riga0?(o0[0]+o0[1])/2:R.cxo,cyP=R.riga0?(o0[2]-0.42*(o0[1]-o0[0])):(R.oy-0.42*R.iod),T=new Float32Array(ang.length),pesi=new Float32Array(ang.length);
  for(let j=0;j<ang.length;j++){const t=ang[j]*Math.PI/180,m=R.inv(cxP+Math.sin(t)*sag[j],cyP-Math.cos(t)*sag[j]),x=m[0]-S.CX,y=m[1]-S.CY,f=Math.atan2(x,y)*180/Math.PI,jf=(f-ang[0])/10,j0=Math.round(jf);if(j0<0||j0>=ang.length||!Rs[j0])continue;T[j0]+=Math.hypot(x,y)-Rs[j0];pesi[j0]+=1;}
  let ult=NaN;for(let j=0;j<ang.length;j++){if(pesi[j]){T[j]/=pesi[j];ult=T[j];}else T[j]=NaN;}for(let j=0;j<ang.length;j++){if(isNaN(T[j])){let k=j;while(k<ang.length&&isNaN(T[k]))k++;T[j]=k<ang.length?T[k]:(isNaN(ult)?V[0]/1000:ult);}}
  const tRaw493=T.slice();/* [giro 493] lo spessore della chioma come lo dice la sagoma, PRIMA dei limiti della classe (testimone e classe misurata) */
  /* [giro 493 · PO-713] LA CLASSE DEI CAPELLI SEGUE LA FIGURINA. La classe veniva solo dal catalogo testuale («afro corti», «ricci corti»…):
     858 e 84 sono «afro corti» ma nella figurina hanno una rasatura corta; la classe A imponeva 14-45 mm di chioma coi riccioli e metteva la
     cima del ritratto 29,5 mm sopra il cranio (scala della fronte → attaccatura alta). Misura indipendente dalla classe: lo spessore della
     sagoma ai LATI (±70°, ±80°: li' la scala e' quella orizzontale delle iridi, non quella della cima), mediana dei quattro. Sulle 1.000:
     rasati (R) mediana −0,2 mm (p90 3,5), corti lisci (D) 5,0, afro corti (A) 6,3, ricci corti (C) 6,8, ricci medi (M) 12,1; 858 3,7 · 84 2,9 ·
     129 5,8 contro 664 (ricci rossi) 19,1. Sotto 7 mm un riccio/afro diventa K (corti crespi: chioma 2-9 mm, grana fine, niente riccioli). */
  if(!clsF&&_v493()&&(cls==='A'||cls==='C'||cls==='M')){const T5=R.h507!==null&&R.h507!==undefined?_lati507(R,sag,ang,Rs,cxP,cyP):T,ts=[T5[3],T5[4],T5[18],T5[19]].sort((a,b)=>a-b),tl=(ts[1]+ts[2])/2;/* [giro 507] la classe si decide con la scala di prima: l'attaccatura piu' bassa non cambia la classe dei capelli di nessuno (misurato: senza, 22 figurine passavano da ricci a corti crespi) */if(tl<0.007){const M2=_modello470(R,'K');M2.clsCat=cls;M2.tLati=tl;return M2;}
    /* [giro 496 · PO-713] RICCI CORTI STRETTI: fra 7 e 13 mm ai lati il riccio non si spegne (sono ricci veri, 575 e 846: spirali strette
       vicino al cranio) ma si RIMPICCIOLISCE in modo continuo verso la classe K: ciocca, rilievo e spessore massimo. Misurato (misura-496-
       capelli.mjs, grana = energia fine/grossa nella fascia della chioma, in unita' di iod): resa 575 2,20 contro figurina 0,58; 846 1,88
       contro 1,01 — riccioli grossi e rumorosi dove la figurina ha una massa compatta. A 13 mm e oltre (664: 19) nulla cambia. */
    if(_v496x('R')&&tl<0.013){const t=_ss470(0.007,0.013,tl),K=S.VOL.K,lp=(a,b)=>a+(b-a)*t,Vb=[lp(K[0],V[0]),lp(K[1]+2,V[1]),lp(1.0,V[2]),V[3]];Vb.passo496=lp(0.0055,cls==='A'?0.0085:(cls==='M'?0.0135:0.0105));
      const M2=_modello470(R,cls,Vb);M2.clsCat=cls;M2.tLati=tl;M2.k496=+t.toFixed(3);return M2;}}
  for(let j=0;j<ang.length;j++){let t=Math.min(V[1]/1000,Math.max(V[0]/1000,T[j]));if(Math.abs(ang[j])>75)t=Math.min(t,Math.max(V[0]/1000,0.004));T[j]=t;}
  for(let g=0;g<2;g++){const t=T.slice();for(let j=0;j<T.length;j++)T[j]=(t[Math.max(0,j-1)]+2*t[j]+t[Math.min(T.length-1,j+1)])/4;}
  let tm=0;for(let j=6;j<=16;j++)tm+=T[j];tm/=11;
  const dens=cls==='R'?Math.min(0.55,R.dens):Math.min(1,R.dens/0.7);
  const M={R,cls,clsCat:cls,V,T,tm,dens,ang,tRaw:tRaw493,passo:V.passo496||(cls==='A'?0.0085:(cls==='M'?0.0135:0.0105))};/* passo: larghezza di una ciocca (m) */
  /* copertura dei capelli nel punto p del cranio (zona = attaccatura del pacchetto 0..1, sc = cuoio capelluto 0..1) */
  M.cop=(px,py,pz,sc,or)=>{if((sc<=0.01&&!R.lim)||or>=0.99)return 0;const dx=px-S.CX,dy=py-S.CY,dz=pz-S.CZ,r=Math.hypot(dx,dy,dz)||1,uy=dy/r,uz=dz/r;
    const zc=_zona470(px,py,pz),alto=_ss470(0.30,0.62,uy),jx=Math.min(62.999,Math.max(0,(dx+0.10)/0.20*63)),j0=jx|0,cimaV=R.cima[j0]*(1-(jx-j0))+R.cima[j0+1]*(jx-j0);
    const dietro=zc*(1-alto+alto*_ss470(0.25,0.6,R.lim?Math.max(cimaV,M.cimaC||0):cimaV))*dens;
    const q2=R.px(px,py,pz);let wf,davanti;
    if(R.lim){/* [giro 474 · difetto 2] fra il ritratto e la linea anatomica non resta un buco: la linea dei LATI e' quella anatomica spostata
        di quanto il ritratto mostra alla tempia di QUEL lato (M.dTemp, misurato sotto), e il ritratto comanda solo fin dove vede (~55°) */
      const qx=M.mx(px,py,pz,q2),xa=0,xb=qx<0?0:1,az=Math.atan2(Math.abs(dx),dz)*180/Math.PI;
      wf=_ss470(0.15,0.45,uz)*(1-_ss470(50,64,az)*(1-alto))*_ss470(1.596,1.612,py)*(xb>xa?1:0);davanti=_ss470(0.30,0.60,R.camp(R.cap,qx,q2[1]))*(cls==='R'?dens:1)*_ss470(S.YSOPR-0.004,S.YSOPR+0.008,py);/* sotto le sopracciglia il ritratto non decide: la basetta, vista di taglio sul bordo, non si legge di fronte */
      if(M.dTemp){/* lo spostamento della tempia vale alla tempia e si spegne prima della basetta (74°); il bordo e' piu' morbido sulla basetta e sui rasati */
        const mz=cls==='R'?0.011:(0.004+0.005*_ss470(64,80,az)*(1-_ss470(96,110,az))),zl=_zona474(px,py-_dT568(M,dx>0?1:0,az),pz,mz);return ((zl*(1-alto+alto*_ss470(0.25,0.6,Math.max(cimaV,M.cimaC||0)))*dens)*(1-wf)+davanti*wf)*(1-or);}}
    else{wf=_ss470(0.15,0.45,uz)*_ss470(0.6,0.95,R.camp(R.val,q2[0],q2[1]))*(py>S.EY+0.02?1:0);davanti=_ss470(0.22,0.50,R.camp(R.cap,q2[0],q2[1]))*(cls==='R'?dens:1);}
    /* [giro 474 · difetto 2] la maschera del cuoio capelluto e' per VERTICE (gradini di 15 mm sull'attaccatura): nel 474 la copertura la
       decidono il ritratto e la linea anatomica, che sono funzioni continue; la maschera per vertice resta solo allo spostamento */
    if(R.lim)return (dietro*(1-wf)+davanti*wf)*(1-or);
    return (dietro*(1-wf)+davanti*wf)*Math.min(1,sc*4)*(1-or);};
  /* [giro 474] DOVE LEGGERE LA MASCHERA DEI CAPELLI per un punto della testa. Davanti (fino a 35°) vale la proiezione metrica, la stessa del
     colore. Di lato no: il bordo del ritratto E' il profilo della testa (90°), ma la testa 3D non ha la larghezza di quella del ritratto, e
     in metri la basetta (che nel ritratto sta sul bordo) cadeva a 55-65°, fra occhio e orecchio. Oltre i 55° la colonna si sceglie in
     proporzione: seno dell'angolo × mezza larghezza del ritratto a quella quota. */
  M.mx=(px,py,pz,q2)=>{const dx=px-S.CX,dz=pz-S.CZ,h=Math.hypot(dx,dz)||1,sa=Math.abs(dx)/h,az=Math.atan2(Math.abs(dx),dz)*180/Math.PI,ry=Math.min(R.L-1,Math.max(0,Math.round(q2[1]))),xa=R.lim[ry*2],xb=R.lim[ry*2+1];if(xb<=xa)return -1;
    const c0=R.cxo*R.L/1000,xn=dx>0?c0+sa*(xb-c0):c0-sa*(c0-xa),t=_ss470(35,55,az);return Math.min(xb,Math.max(xa,q2[0]*(1-t)+xn*t));};
  /* [giro 474] la TEMPIA del giocatore, per lato: fra 48° e 60° dal davanti, la quota che separa meglio i capelli (sopra) dalla pelle
     (sotto) nel ritratto, meno la quota della linea anatomica li'. Negativa = capelli piu' bassi sulla tempia, positiva = stempiato. */
  /* la stempiatura sta DAVANTI: se al centro della linea di cima il ritratto ha capelli, dietro la sommita' la chioma e' piena (gli angoli
     stempiati non proseguono fino alla nuca); se il centro e' calvo resta il ferro di cavallo, colonna per colonna */
  if(R.lim){let c0=0;for(let j=24;j<=39;j++)c0+=R.cima[j];M.cimaC=c0/16;}
  if(R.lim&&S.atl){const A=S.atl,Lz=A.lista,P=[[],[]],att=S.dati.att;for(let a=0;a<Lz.length;a+=3){const i=Lz[a],px=A.pos[i*3],py=A.pos[i*3+1],pz=A.pos[i*3+2];if(py<1.63||py>1.74||A.or[i]>0.1)continue;const dx=px-S.CX,dz=pz-S.CZ,az=Math.atan2(Math.abs(dx),dz)*180/Math.PI;if(az<48||az>60)continue;
      const q=R.px(px,py,pz),qm=M.mx(px,py,pz,q);if(qm<0)continue;let k=0;while(k<att[0].length-2&&az>att[0][k+1])k++;const t=Math.min(1,Math.max(0,(az-att[0][k])/(att[0][k+1]-att[0][k]))),ya=att[1][k]*(1-t)+att[1][k+1]*t;
      P[dx>0?1:0].push([py-ya,R.camp(R.cap,qm,q[1])>0.45?1:0]);}
    M.dTemp=P.map(L2=>{if(L2.length<20)return 0;L2.sort((p,q)=>p[0]-q[0]);let sotto=0,sopraPelle=0;for(const e of L2)if(!e[1])sopraPelle++;let best=sopraPelle,soglia=L2[0][0]-0.002;/* soglia sotto tutto: errori = pelle sopra */
      for(let k=0;k<L2.length;k++){if(L2[k][1])sotto++;else sopraPelle--;const er=sotto+sopraPelle;if(er<best){best=er;soglia=k+1<L2.length?(L2[k][0]+L2[k+1][0])/2:L2[k][0]+0.002;}}return Math.max(-0.022,Math.min(0.06,soglia));});}
  /* spessore della chioma nel punto (metri), dato quanto e' coperto */
  M.spess=(px,py,pz,cop,dentro)=>{if(cop<=0.02||V[1]<=0)return 0;const dx=px-S.CX,dy=py-S.CY,dz=pz-S.CZ,f=Math.atan2(dx,Math.max(dy,-0.03))*180/Math.PI,jx=Math.min(ang.length-1.001,Math.max(0,(f-ang[0])/10)),j0=jx|0;
    let t=T[j0]*(1-(jx-j0))+T[j0+1]*(jx-j0);const r=Math.hypot(dx,dy,dz)||1,uz=dz/r;
    t=t*(1-_ss470(0.2,0.9,Math.abs(uz)))+tm*_ss470(0.2,0.9,Math.abs(uz))*(uz<0?0.9:0.8);/* davanti e dietro la sagoma non parla: vale lo spessore medio */
    if(R.lim&&V[3]>=0.9){const w=_ciocche474(px,py,pz,M.passo);t+=(w[0]-0.5)*1.0*V[2]/1000+(_n470(px*45,py*45,pz*45)-0.5)*1.2*V[2]/1000;if(_v478())t=Math.max(V[0]/1000*0.6,t-0.2*M.passo*1.5);/* [giro 478] le punte dei riccioli stanno in media 0,2 lati di ciocca fuori: il fondo arretra di altrettanto, la sagoma resta quella della figurina */}
    else if(V[2]>0.4)t+=(_n470(px*70,py*70,pz*70)-0.5)*2*V[2]/1000+(V[3]>0.5?(_n470(px*160,py*160,pz*160)-0.5)*V[2]/1000:0);
    /* [giro 474 · difetto 2] lo spessore sale in ~12 mm dal bordo dell'attaccatura verso l'interno: salendo di colpo fra due vertici (6 mm)
       lasciava sull'attaccatura uno scalino di geometria a gradini (non erano texel: misurati 1,0-1,6 mm) */
    return Math.max(0,t)*(dentro===undefined?_ss470(0.30,0.75,cop):dentro);};
  return M;}
/* COTTURA della trama di un giocatore (512²): vedi la costruzione in testa al blocco */
function* _cuoci470g(M,pelleHex){const Y502=_v502()?255:1023;/* [giro 502] cessione ogni 256 texel: un blocco di 1.024 durava fino a 84 ms col telefono simulato */const S=TESTE470,A=S.atl,N=S.S,R=M.R,L=A.lista,pe=R.pe,ca=R.ca,rif=S.RIF,cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),O=g.createImageData(N,N),o=O.data,tmp=[0,0,0];
  const cop=new Float32Array(N*N),wfr=new Float32Array(N*N),nzE=new Float32Array(N*N);
  /* peso del ritratto di fronte nel texel i, e punto (spostato dalla chioma) da cui si campiona */
  const NB=56,Y0=1.50,DY=0.004,fc=[new Float32Array(NB*4),new Float32Array(NB*4)];
  const dati=new Float32Array(N*N*2);/* coordinate del ritratto per texel */
  let dentro=null;
  if(R.lim){for(let a=0;a<L.length;a++){if((a&Y502)===0)yield 0;const i=L[a],py=A.pos[i*3+1];if(py>=1.47)cop[i]=M.cop(A.pos[i*3],py,A.pos[i*3+2],A.sc[i],A.or[i]);}
    /* «dentro»: la copertura mediata su ~12 mm (media a scatola pesata sui soli texel coperti, due passate) → 0 sul bordo, 1 all'interno */
    yield 'L1795';let num=new Float32Array(N*N),den=new Float32Array(N*N);for(let a=0;a<L.length;a++){if((a&Y502)===0)yield 0;const i=L[a];num[i]=cop[i]*Math.min(1,A.sc[i]*4);den[i]=1;}
    const rr=Math.round(N*9/512),pas=(src)=>{const t=new Float32Array(N*N),o2=new Float32Array(N*N);for(let y=0;y<N;y++){let sm=0;const b0=y*N;for(let x=0;x<rr;x++)sm+=src[b0+x];for(let x=0;x<N;x++){if(x+rr<N)sm+=src[b0+x+rr];if(x-rr-1>=0)sm-=src[b0+x-rr-1];t[b0+x]=sm;}}
      if(_v937()){const S=new Float64Array(N);for(let y=0;y<rr;y++){const b=y*N;for(let x=0;x<N;x++)S[x]+=t[b+x];}for(let y=0;y<N;y++){const ia=y+rr<N?(y+rr)*N:-1,ib=y-rr-1>=0?(y-rr-1)*N:-1,io=y*N;for(let x=0;x<N;x++){let sm=S[x];if(ia>=0)sm+=t[ia+x];if(ib>=0)sm-=t[ib+x];S[x]=sm;o2[io+x]=sm;}}return o2;}
      for(let x=0;x<N;x++){let sm=0;for(let y=0;y<rr;y++)sm+=t[y*N+x];for(let y=0;y<N;y++){if(y+rr<N)sm+=t[(y+rr)*N+x];if(y-rr-1>=0)sm-=t[(y-rr-1)*N+x];o2[y*N+x]=sm;}}return o2;};
    yield 'L1798';num=pas(num);yield 'L1798a';num=pas(num);yield 'L1798b';den=pas(den);yield 'L1798c';den=pas(den);yield 'L1798d';dentro=new Float32Array(N*N);for(let a=0;a<L.length;a++){if((a&Y502)===0)yield 0;const i=L[a];dentro[i]=_ss470(0.50,0.90,num[i]/Math.max(1e-6,den[i]))*Math.min(1,cop[i]*Math.min(1,A.sc[i]*4)*2);}}
  for(let a=0;a<L.length;a++){if((a&Y502)===0)yield 0;const i=L[a],px=A.pos[i*3],py=A.pos[i*3+1],pz=A.pos[i*3+2],nz=A.nor[i*3+2],sc=A.sc[i],or=A.or[i];
    if(py<1.47){wfr[i]=0;continue;}
    const c=dentro?cop[i]:M.cop(px,py,pz,sc,or);cop[i]=c;const sp=dentro?M.spess(px,py,pz,c,dentro[i]):M.spess(px,py,pz,c);
    const dx=px-S.CX,dy=py-S.CY,dz=pz-S.CZ,r=Math.hypot(dx,dy,dz)||1,ux=dx/r,uy=dy/r,uz=dz/r,qx=px+ux*sp,qy=py+uy*sp;
    const q=R.px(qx,qy,pz);dati[i*2]=q[0];dati[i*2+1]=q[1];
    /* [giro 474 · difetto 5] sul VOLTO il peso non segue la normale (fianchi del naso e orbite restavano senza ritratto: le «strisce
       chiare accanto al naso» erano la pelle dei lati che affiorava li') ma la direzione orizzontale del punto: pieno fino a ~46°, zero a 60° (oltre, il ritratto mostra il bordo in ombra del volto e la basetta di taglio) */
    const ks=_ss470(0.3,0.7,sc),caz=dz/(Math.hypot(dx,dz)||1),nze=(R.lim?(0.30+0.32*_ss470(0.50,0.695,caz)+(caz>0.695?0.4:0)):nz)*(1-ks)+uz*ks;nzE[i]=nze;
    let w;
    if(R.lim){/* [giro 474] nessuna maschera PER VERTICE nel peso (lungo la tempia dava toppe a blocchi di ritratto e di pelle): in basso vale
        l'angolo orizzontale (pieno fino a 46°, zero a 60°), in alto la direzione dal centro della testa; fra i due si passa con la quota */
      /* [giro 488] il ritratto vale pieno fino a 40° e finisce a 54° (era 46°-60°): oltre, di un volto visto di fronte si vede il contorno
         di sbieco, col riflesso di studio sul bordo (una chiazza grigia sulla guancia, figurine 6 e 84) */
      const kA=_ss470(0.15,0.45,uy),dir=(_v488()?_ss470(0.588,0.766,caz):_ss470(0.50,0.695,caz))*(1-kA)+_ss470(0.44,0.76,uz)*kA;
      w=dir*_ss470(0.62,0.97,R.camp(R.val,q[0],q[1]))*(1-(1-_ss470(0.80,0.985,R.camp(R.val2,q[0],q[1])))*(1-kA))*(1-Math.min(1,or*1.5))*_ss470(S.MENTO-0.004,S.MENTO+0.004,py);
      /* [giro 488] sotto il mento e sotto la mandibola la superficie guarda in GIU': proiettato di fronte, li' il ritratto si stirava in
         striature (pochi pixel di ritratto per centimetri di pelle). Dove la normale non guarda avanti il ritratto cede alla cucitura. */
      if(_v488()&&py<S.MY-0.012)w*=_ss470(0.10,0.34,nz);}
    else w=_ss470(0.30+0.14*ks,0.62+0.14*ks,nze)*_ss470(0.62,0.97,R.camp(R.val,q[0],q[1]))*(1-Math.min(1,or*1.5))*_ss470(S.MENTO-0.004,S.MENTO+0.004,py)*(1-_ss470(0.060,0.066,Math.abs(dx))*(1-ks));
    wfr[i]=w;
    /* statistiche sul BORDO UTILE del ritratto (dove il peso vale circa meta'), per quota e per lato: colore visto li' */
    if(sc<0.3&&or<0.1&&nz>0.36&&nz<0.58&&Math.abs(dx)>0.036&&R.camp(R.val,q[0],q[1])>0.9){const b=Math.floor((py-Y0)/DY);if(b>=0&&b<NB){const F=fc[dx>0?1:0];R.col(q[0],q[1],tmp);F[b*4]+=tmp[0];F[b*4+1]+=tmp[1];F[b*4+2]+=tmp[2];F[b*4+3]+=1;}}}
  /* [giro 474 · difetto 5] ACCORDO DELLA LUCE. Il ritratto ha la sua luce e la sua tinta (di studio, spesso da un lato); la pelle dei lati
     ha quella del pacchetto nella carnagione del giocatore. Dove si incontrano restava uno scalino, e i riflessi larghi del ritratto
     restavano strisce chiare. Qui la componente LARGA (oltre ~3 cm) della pelle del ritratto viene portata, canale per canale, a quella
     della pelle di base nello stesso punto del volto: pieghe, occhi, barba e tratti restano; luce di studio e dominante no. Si lavora
     nello spazio del ritratto (continuo sulla mezzeria), su una griglia 128². */
  let acc=null;if(R.lim&&R.ps){const G=128,gk=G/R.L,Bs=new Float32Array(G*G*4),Ps=new Float32Array(G*G*4);
    for(let a=0;a<L.length;a++){if((a&Y502)===0)yield 0;const i=L[a],w=wfr[i];if(w<0.05)continue;const gx=Math.min(G-1,Math.max(0,Math.floor(dati[i*2]*gk))),gy=Math.min(G-1,Math.max(0,Math.floor(dati[i*2+1]*gk))),j=(gy*G+gx)*4;
      Bs[j]+=pe[0]*S.pelle[i*4]/rif[0]*w;Bs[j+1]+=pe[1]*S.pelle[i*4+1]/rif[1]*w;Bs[j+2]+=pe[2]*S.pelle[i*4+2]/rif[2]*w;Bs[j+3]+=w;}
    /* solo la pelle COLLEGATA al volto e sopra il collo (la maglia grigia e il collo in ombra non sono «pelle del viso») */
    yield 'L1830';const yColl=Math.round((R.riga[1]+0.62*(R.riga[1]-R.riga[0][2]))*R.L/1000);
    /* [giro 488] LA BARBA NON E' PELLE IN OMBRA. La luce larga si misurava anche sui pixel di barba che il modello della pelle lascia passare:
       li' la «pelle» risultava scura, il guadagno saliva e la barba delle guance usciva schiarita fino a sparire (barba folta 12). Ora la
       luce si misura solo sulla pelle non piu' scura di 0,55 volte la pelle mediana del ritratto; dove non c'e' pelle vicina vale la
       misura fatta piu' in largo (raggio 14 invece di 5), e solo in mancanza anche di quella il guadagno e' 1. */
    yield 'L1835';let buio488=0;if(_v488()){const ls=[];for(let y=0;y<Math.min(R.L,yColl);y+=2)for(let x=0;x<R.L;x+=2){const i=y*R.L+x;if(R.ps[i]<0.6||R.bg[i]||!R.volto[i])continue;ls.push(R.d[i*4]*0.3+R.d[i*4+1]*0.59+R.d[i*4+2]*0.11);}ls.sort((a,b)=>a-b);if(ls.length>50)buio488=0.55*ls[ls.length>>1];}
    yield 'L1836';for(let y=0;y<Math.min(R.L,yColl);y++)for(let x=0;x<R.L;x++){const i=y*R.L+x,p=R.ps[i];if(p<0.6||R.bg[i]||!R.volto[i])continue;if(buio488>0&&R.d[i*4]*0.3+R.d[i*4+1]*0.59+R.d[i*4+2]*0.11<buio488)continue;const j=(Math.floor(y*gk)*G+Math.floor(x*gk))*4;Ps[j]+=R.d[i*4];Ps[j+1]+=R.d[i*4+1];Ps[j+2]+=R.d[i*4+2];Ps[j+3]+=1;}
    yield 'L1837';const sf=(A4,r)=>{const t=new Float32Array(G*G*4);for(let giro=0;giro<2;giro++){for(let y=0;y<G;y++)for(let x=0;x<G;x++){const j=(y*G+x)*4;let s0=0,s1=0,s2=0,s3=0;for(let e=-r;e<=r;e++){const xx=x+e;if(xx<0||xx>=G)continue;const q=(y*G+xx)*4;s0+=A4[q];s1+=A4[q+1];s2+=A4[q+2];s3+=A4[q+3];}t[j]=s0;t[j+1]=s1;t[j+2]=s2;t[j+3]=s3;}
        for(let y=0;y<G;y++)for(let x=0;x<G;x++){const j=(y*G+x)*4;let s0=0,s1=0,s2=0,s3=0;for(let e=-r;e<=r;e++){const yy=y+e;if(yy<0||yy>=G)continue;const q=(yy*G+x)*4;s0+=t[q];s1+=t[q+1];s2+=t[q+2];s3+=t[q+3];}A4[j]=s0;A4[j+1]=s1;A4[j+2]=s2;A4[j+3]=s3;}}return A4;};
    /* la pelle MEDIA del ritratto (prima della sfocatura): al centro del volto resta quella, cosi' il viso ha il colore della figurina */
    yield 'L1840';const pm=[0,0,0];{let pn=0;for(let j=0;j<G*G;j++){pm[0]+=Ps[j*4];pm[1]+=Ps[j*4+1];pm[2]+=Ps[j*4+2];pn+=Ps[j*4+3];}for(let k=0;k<3;k++)pm[k]/=Math.max(1,pn);}
    yield 'L1841';const Pl=buio488>0?sf(Ps.slice(),14):null;yield 'L1841a';sf(Bs,5);yield 'L1841b';sf(Ps,5);yield 'L1841c';if(Pl)for(let j=0;j<G*G;j++){if(Ps[j*4+3]<=1e-3&&Pl[j*4+3]>1e-3)for(let k=0;k<4;k++)Ps[j*4+k]=Pl[j*4+k];}
    yield 'L1842';const gn=new Float32Array(G*G*6);for(let j=0;j<G*G;j++){const ok=(Pl?true:Bs[j*4+3]>1e-3)&&Ps[j*4+3]>1e-3;for(let k=0;k<3;k++){const pl=Math.max(1,Ps[j*4+k]/Math.max(1e-6,Ps[j*4+3]));gn[j*6+k]=(ok&&Bs[j*4+3]>1e-3)?Math.min(1.9,Math.max(0.5,(Bs[j*4+k]/Bs[j*4+3])/pl)):1;gn[j*6+3+k]=ok?Math.min(1.9,Math.max(0.5,pm[k]/pl)):1;}}
    /* camp(x, y, out, e): guadagno per canale. e=1 → accordo pieno con la pelle di base (bordo del volto, mento, sommita'); e=0 → solo la luce
       di studio tolta, la tinta resta quella del ritratto (centro del volto). In mezzo: media geometrica (nessuno scalino, e' una sfumatura larga) */
    yield 'L1845';acc={G,gk,gn,pm,camp:(fx,fy,out,e)=>{fx=Math.min(G-1.001,Math.max(0,fx*gk-0.5));fy=Math.min(G-1.001,Math.max(0,fy*gk-0.5));const x=fx|0,y=fy|0,a=fx-x,b=fy-y,j=(y*G+x)*6,J=G*6;for(let k=0;k<3;k++){const p=(gn[j+k]*(1-a)+gn[j+6+k]*a)*(1-b)+(gn[j+J+k]*(1-a)+gn[j+J+6+k]*a)*b,q=(gn[j+3+k]*(1-a)+gn[j+9+k]*a)*(1-b)+(gn[j+J+3+k]*(1-a)+gn[j+J+9+k]*a)*b;out[k]=e>=1?p:Math.pow(p,e)*Math.pow(q,1-e);}return out;}};}
  yield 'L1846';const tg=[1,1,1];
  if(acc){/* statistiche del bordo utile rifatte con la luce accordata e sull'angolo vero (44°-58°): cio' che il ritratto mostra dove finisce */
    for(const F of fc)F.fill(0);for(let a=0;a<L.length;a++){if((a&Y502)===0)yield 0;const i=L[a],py=A.pos[i*3+1];if(py<Y0||A.or[i]>0.1||wfr[i]<0.05)continue;const dx=A.pos[i*3]-S.CX,dz=A.pos[i*3+2]-S.CZ,az=Math.atan2(Math.abs(dx),dz)*180/Math.PI;if(az<42||az>57)continue;
      const b=Math.floor((py-Y0)/DY);if(b<0||b>=NB)continue;R.col(dati[i*2],dati[i*2+1],tmp);acc.camp(dati[i*2],dati[i*2+1],tg,_v488()?0:1);/* [giro 488] luce tolta, tinta del ritratto: col guadagno verso la carnagione del catalogo la barba dei volti scuri usciva arancione */const gl=tg[0]*0.3+tg[1]*0.59+tg[2]*0.11,F=fc[dx>0?1:0];F[b*4]+=tmp[0]*gl;F[b*4+1]+=tmp[1]*gl;F[b*4+2]+=tmp[2]*gl;F[b*4+3]+=1;}}
  /* profili del bordo: tinta della pelle e quantita' di barba, quota per quota */
  yield 'L1851';const lato=[0,1].map(s=>{const F=fc[s],col=[],bar=new Float32Array(NB);for(let b=0;b<NB;b++){const n=F[b*4+3];col.push(n>2?[F[b*4]/n,F[b*4+1]/n,F[b*4+2]/n]:null);}
    /* pelle di riferimento del LATO: la parte piu' chiara del bordo fra mento e occhi. Il ritratto ha una luce sua, spesso da un lato:
       «barba» si giudica rispetto alla pelle di QUEL lato sotto QUELLA luce, non rispetto alla carnagione media (misurato sul ritratto 12:
       guancia destra 235,176,141 · sinistra 160,104,70 · carnagione 168,107,74 — la barba in luce e' piu' chiara della pelle in ombra). */
    /* «pelle» = le quote del bordo il cui colore sta piu' vicino all'asse dei toni di pelle (ne' scure come una barba nera, ne' grigie o
       bionde come una barba chiara: la piu' chiara non basta, una barba brizzolata e' piu' chiara della pelle) */
    const pn=Math.hypot(pe[0],pe[1],pe[2])||1,pu=[pe[0]/pn,pe[1]/pn,pe[2]/pn],lm=[];for(let b=0;b<NB;b++){const y=Y0+(b+0.5)*DY,c=col[b];if(c&&y>S.MENTO&&y<S.EY){const k=c[0]*pu[0]+c[1]*pu[1]+c[2]*pu[2];lm.push([-(Math.hypot(c[0]-k*pu[0],c[1]-k*pu[1],c[2]-k*pu[2])+Math.max(0,pn*0.62-k)*0.8),b]);}}lm.sort((p,q)=>q[0]-p[0]);
    let zr=[0,0,0],zn=0;for(let k=0;k<Math.min(4,lm.length);k++){const c=col[lm[k][1]];zr[0]+=c[0];zr[1]+=c[1];zr[2]+=c[2];zn++;}
    const zig=zn?[zr[0]/zn,zr[1]/zn,zr[2]/zn]:pe.slice();
    /* colore della barba: i pixel del mento e della mandibola lontani dalla pelle; se non ce ne sono, quello dei capelli */
    return {col,bar,zig};});
  /* «barba» in un punto, rispetto alla pelle di riferimento: o e' molto piu' SCURA (barba scura), o ha un'altra TINTA a pari luce
     (barba grigia o bionda: meno satura della pelle, a volte piu' chiara). L'ombra della guancia non e' ne' l'una ne' l'altra. */
  const lumD=c=>c[0]*0.3+c[1]*0.59+c[2]*0.11;
  const barbaDi=(c,zig)=>{const lc=lumD(c),lz=Math.max(1,lumD(zig)),k=lc/lz;return Math.max(_ss470(0.30,0.55,1-k),_ss470(0.10,0.22,Math.hypot(c[0]-zig[0]*k,c[1]-zig[1]*k,c[2]-zig[2]*k)/Math.max(40,lc)));};
  /* colore della barba: i pixel del mento che sono barba; se sono pochi (mento rasato), quello dei capelli */
  yield 'L1867';let bc=ca.slice();{let s=[0,0,0],n=0,tot=0;const xa=R.px(S.CX-0.03,S.MY-0.016),xb=R.px(S.CX+0.03,S.MY-0.040),t3=[0,0,0];for(let y=Math.round(xa[1]);y<xb[1];y++)for(let x=Math.round(xa[0]);x<xb[0];x++){if(x<0||y<0||x>=R.L||y>=R.L)continue;tot++;const i=(y*R.L+x)*4;t3[0]=R.d[i];t3[1]=R.d[i+1];t3[2]=R.d[i+2];if(barbaDi(t3,pe)>0.5&&t3[0]-t3[1]<70){s[0]+=t3[0];s[1]+=t3[1];s[2]+=t3[2];n++;}}
    if(n>Math.max(1,tot)*0.25)bc=[s[0]/n,s[1]/n,s[2]/n];}
  yield 'L1869';lato.forEach(Lt=>{for(let b=0;b<NB;b++){const y=Y0+(b+0.5)*DY;Lt.bar[b]=(Lt.col[b]&&y<S.EY-0.026&&y>S.MENTO-0.004)?barbaDi(Lt.col[b],Lt.zig):0;}
    for(let gI=0;gI<2;gI++){const t=Lt.bar.slice();for(let b=1;b<NB-1;b++)Lt.bar[b]=(t[b-1]+2*t[b]+t[b+1])/4;}
    /* bordo alto della barba sul bordo utile (dove scende sotto la meta', salendo dalla mandibola) */
    let mx=0,bm=-1;for(let b=0;b<NB;b++)if(Lt.bar[b]>mx){mx=Lt.bar[b];bm=b;}
    let top=-1,bas=-1;if(mx>=0.5){top=bm;while(top+1<NB&&Lt.bar[top+1]>=0.5)top++;bas=bm;while(bas-1>=0&&Lt.bar[bas-1]>=0.5)bas--;}
    /* SE la mandibola ha barba lo dice il catalogo (riga[10]: «barba corta», «barba piena» si'; rasato, baffi, pizzetto no): dal solo bordo del
       ritratto una barba bionda corta e l'ombra sotto la mandibola di un rasato non si distinguono (misurato: 0,15 contro 0,40).
       QUANTA, fin dove e di che colore lo dice il ritratto; se il bordo non la mostra netta (barbe chiare), valgono i limiti della mandibola. */
    if(!R.riga[10])mx=0;else if(mx<0.5||top<0){mx=Math.max(mx,0.6);bas=Math.floor((1.530-Y0)/DY);top=Math.floor((1.566-Y0)/DY);for(let b=bas;b<=top;b++)Lt.bar[b]=Math.max(Lt.bar[b],0.6);}
    Lt.forza=mx;Lt.yTop=top>=0?Y0+(top+1)*DY:0;Lt.yBot=bas>=0?Y0+bas*DY:1.552;
    {let c0=0,c1=0,c2=0,cn=0;for(let b=0;b<NB;b++){const c=Lt.col[b];if(c&&Lt.bar[b]>0.5&&barbaDi(c,Lt.zig)>0.5){c0+=c[0];c1+=c[1];c2+=c[2];cn++;}}Lt.bc=(acc&&cn>=3)?[c0/cn,c1/cn,c2/cn]:null;}
    /* tinta della pelle sul bordo: il colore visto dove e' pelle (niente barba, niente capelli); altrove quella della quota buona piu' vicina */
    Lt.tinta=[];for(let b=0;b<NB;b++){const c=Lt.col[b];Lt.tinta.push(c&&Lt.bar[b]<0.2&&barbaDi(c,Lt.zig)<0.12?c.slice():null);}
    let pr=-1;for(let b=0;b<NB;b++){if(Lt.tinta[b]){if(pr<0)for(let k=0;k<b;k++)Lt.tinta[k]=Lt.tinta[b].slice();else for(let k=pr+1;k<b;k++){const t=(k-pr)/(b-pr);Lt.tinta[k]=[0,1,2].map(q=>Lt.tinta[pr][q]*(1-t)+Lt.tinta[b][q]*t);}pr=b;}}
    if(pr<0)for(let b=0;b<NB;b++)Lt.tinta[b]=Lt.zig.slice();else for(let k=pr+1;k<NB;k++)Lt.tinta[k]=Lt.tinta[pr].slice();
    for(let gI=0;gI<3;gI++){const t=Lt.tinta.map(v=>v.slice());for(let b=1;b<NB-1;b++)for(let k=0;k<3;k++)Lt.tinta[b][k]=(t[b-1][k]+2*t[b][k]+t[b+1][k])/4;}});
  /* barba sotto il mento: quanta ce n'e' sul mento del ritratto, al centro */
  yield 'L1886';let bMento=0;{const q=R.px(S.CX,S.MENTO+0.012);R.col(q[0],q[1],tmp);bMento=barbaDi(tmp,[(lato[0].zig[0]+lato[1].zig[0])/2,(lato[0].zig[1]+lato[1].zig[1])/2,(lato[0].zig[2]+lato[1].zig[2])/2]);}
  let c685=(_v685()&&R.c685)?R.c685:null;const K6=_k667();const y685=c685?(R.y685||1.530):0;try{const w6=typeof window!=='undefined'&&window.__CPM_C685;if(c685&&w6&&((typeof _CPM_TEST!=='undefined'&&_CPM_TEST)||window.LAB))c685=w6;}catch(_e){}/* manopola solo banco: colore di prova per vedere la zona *//* [giro 685] colore del fondo del pizzetto (solo chi ha il pizzetto nel catalogo: R.c685 lo scrive il blocco 667) */
  const AZ0=44,AZE=96,YE_T=1.634,YE_B=1.590;
  /* [giro 488] la barba di LATO non si dipinge piu' come una fascia a tinta piena fra due linee: di profilo era una riga scura dal mento
     all'orecchio (un «sottogola»: provato togliendola, la riga sparisce). La porta la cucitura: cio' che il ritratto mostra sul bordo (pelle,
     ombra di barba o barba piena) prosegue alla stessa quota e sfuma verso l'orecchio; dove il catalogo dice «barba» e il bordo e' scuro,
     arriva fino alla basetta e prende la grana del pelo. */
  const v488c=R.lim&&_v488(),v493g=R.lim&&_v493(),gm493=[];
  /* [giro 493] solo banco: window.__CPM_X493 spegne uno strato per l'attribuzione delle chiazze (S cucitura dei lati · C cucitura del mento · B barba · R ritratto · G accordo della luce sotto la bocca) */
  const X493=(typeof window!=='undefined'&&typeof window.__CPM_X493==='string')?window.__CPM_X493:'';
  const grana=M.V[3],v568N=_v568('N'),K568=_k568(),K502=_k502(M),K507f=K502&&_v507()&&!_x507('F')?_k507():null;
  /* [giro 488] il volto non si porta piu' alla carnagione del catalogo sui bordi (era la toppa arancione su mandibola e mento dei volti
     scuri): tiene OVUNQUE la tinta del ritratto, senza la luce di studio; e' la pelle dei lati che lo segue (cucitura, qui sotto) */
  const eK488=(R.lim&&_v488())?0:1;
  /* colore del ritratto nel texel i, con la luce accordata: lo stesso conto della composizione finale (usato anche per la cucitura 488) */
  const ritr=(i,dx,dz,py,out)=>{R.col(dati[i*2],dati[i*2+1],out);
    if(acc){const hz=Math.hypot(dx,dz)||1,r3=Math.hypot(dx,py-S.CY,dz)||1,eA=_ss470(0.94,0.72,dz/hz),eB=1-_ss470(S.MENTO+0.004,S.MENTO+0.035,py),eT=(1-_ss470(0.60,0.92,dz/r3))*_ss470(0.15,0.45,(py-S.CY)/r3);
      acc.camp(dati[i*2],dati[i*2+1],tg,(1-(1-eA)*(1-eB)*(1-eT))*eK488);const gl=tg[0]*0.3+tg[1]*0.59+tg[2]*0.11,pk=Math.min(1,Math.max(0,R.camp(R.ps,dati[i*2],dati[i*2+1])));out[0]*=gl+(tg[0]-gl)*pk;out[1]*=gl+(tg[1]-gl)*pk;out[2]*=gl+(tg[2]-gl)*pk;}return out;};
  /* [giro 488] LA CUCITURA FRA VOLTO E LATI. Dove il ritratto smette di valere (46°-60° di lato; sotto il mento) cominciava la pelle del
     pacchetto nella carnagione del catalogo: un'altra luce e spesso un'altra tinta (misure nel rapporto del giro 488), e l'ombra di barba della guancia finiva di colpo. Era il «bordo della maschera fra guancia
     e orecchio». Qui la pelle dei lati PROSEGUE cio' che il ritratto mostra sul suo bordo: quota per quota (lati) e colonna per colonna
     (sotto il mento) si misura il rapporto fra il colore del ritratto e quello della pelle di base negli stessi texel, e quel rapporto
     si applica alla pelle di base, pieno sul bordo e via via nullo verso l'orecchio (88°) e scendendo sul collo (45 mm). Sul bordo i due
     colori coincidono per costruzione; il disegno della pelle di base (orecchio, grana) resta. */
  /* [giro 488] LA TESTA HA LA PELLE DELLA FIGURINA, IL CORPO QUELLA DEL CATALOGO. La carnagione del catalogo (giro 225, con cui si tinge il
     corpo) non e' la pelle del ritratto (rapporto 474: distanza 1,9-14,8): orecchie, nuca e collo restavano di un'altra tinta rispetto al
     viso. Ora la pelle di base della testa e' la pelle media del ritratto, e torna alla carnagione del corpo scendendo lungo il collo
     (fra quota 1,50 e 1,42): la giunzione sta dove c'e' comunque l'ombra del mento e il colletto, non fra guancia e orecchio. */
  const pm488=(acc&&_v488()&&acc.pm[0]>8)?acc.pm:null,pb=[pe[0],pe[1],pe[2]],baseDi=py=>{if(!pm488)return pe;const t=_ss470(1.42,1.50,py);pb[0]=pe[0]+(pm488[0]-pe[0])*t;pb[1]=pe[1]+(pm488[1]-pe[1])*t;pb[2]=pe[2]+(pm488[2]-pe[2])*t;return pb;};
  R.pm488=pm488?pm488.slice():null;
  let cuc=null;
  if(R.lim&&_v488()){const NX=20,X0=-0.06,DX=0.006,sL=[new Float32Array(NB*8),new Float32Array(NB*8)],sC=new Float32Array(NX*8),t3=[0,0,0];
    for(let a=0;a<L.length;a++){if((a&Y502)===0)yield 0;const i=L[a],py=A.pos[i*3+1];if(py<S.MENTO-0.002||wfr[i]<0.55||A.or[i]>0.1||cop[i]>0.15)continue;const px=A.pos[i*3],dx=px-S.CX,dz=A.pos[i*3+2]-S.CZ,az=Math.atan2(Math.abs(dx),dz)*180/Math.PI;
      const lato2=(az>=24&&az<=48&&py>S.MENTO+0.014),mento2=(py<S.MENTO+0.016&&az<50);if(!lato2&&!mento2)continue;ritr(i,dx,dz,py,t3);const pq=baseDi(py),b0=pq[0]*S.pelle[i*4]/rif[0],b1=pq[1]*S.pelle[i*4+1]/rif[1],b2=pq[2]*S.pelle[i*4+2]/rif[2];
      if(lato2){/* per ogni quota conta il ritratto piu' ESTERNO che c'e': sulla mandibola, dove il volto del ritratto si stringe, il bordo utile sta piu' avanti di 42° (senza questo peso la barba si fermava a meta' mandibola) */const b=Math.floor((py-Y0)/DY);if(b>=0&&b<NB){const F=sL[dx>0?1:0],j=b*8,wz=Math.exp((az-48)/3.5);F[j]+=t3[0]*wz;F[j+1]+=t3[1]*wz;F[j+2]+=t3[2]*wz;F[j+3]+=b0*wz;F[j+4]+=b1*wz;F[j+5]+=b2*wz;F[j+6]+=1;F[j+7]+=wz;}}
      if(mento2){const b=Math.floor((dx-X0)/DX);if(b>=0&&b<NX){const j=b*8;sC[j]+=t3[0];sC[j+1]+=t3[1];sC[j+2]+=t3[2];sC[j+3]+=b0;sC[j+4]+=b1;sC[j+5]+=b2;sC[j+6]+=1;}}}
    /* rapporti per casella (in logaritmo), buchi riempiti col vicino buono, lisciati */
    yield 'L1922';const rap=(F,n)=>{const g=[];let quanti=0;for(let b=0;b<n;b++){const j=b*8;if(F[j+6]>=6&&(F[j+7]===0||F[j+7]>0.02)){g.push([0,1,2].map(k=>Math.log(Math.min(1.8,Math.max(0.30,F[j+k]/Math.max(1,F[j+3+k])))))); quanti++;}else g.push(null);}
      if(!quanti)return null;let pr=-1;for(let b=0;b<n;b++){if(g[b]){if(pr<0)for(let k=0;k<b;k++)g[k]=g[b].slice();else for(let k=pr+1;k<b;k++){const t=(k-pr)/(b-pr);g[k]=[0,1,2].map(q=>g[pr][q]*(1-t)+g[b][q]*t);}pr=b;}}for(let k=pr+1;k<n;k++)g[k]=g[pr].slice();
      for(let giro=0;giro<2;giro++){const t=g.map(v=>v.slice());for(let b=1;b<n-1;b++)for(let k=0;k<3;k++)g[b][k]=(t[b-1][k]+2*t[b][k]+t[b+1][k])/4;}return g;};
    yield 'L1925';const gL=[rap(sL[0],NB),rap(sL[1],NB)],gC=rap(sC,NX),lin=(g,f,n)=>{f=Math.min(n-1.001,Math.max(0,f));const b=f|0,t=f-b;return [g[b][0]*(1-t)+g[b+1][0]*t,g[b][1]*(1-t)+g[b+1][1]*t,g[b][2]*(1-t)+g[b+1][2]*t];};
    yield 'L1926';const conBarba=!!R.riga[10],v493c=_v493(),v589c=_v589();try{const W=typeof window!=='undefined'&&window.__CPM_T589;if(W)W.push({n:R.n,yT:[lato[0].yTop,lato[1].yTop],f:[lato[0].forza,lato[1].forza],b:conBarba?1:0,v:v589c?1:0});}catch(_e){}/* [giro 589] testimone: bordo alto della barba sul ritratto, per lato (solo se la sonda crea il registro) */
    cuc={quanto:(dx,py,az,or,out,px,pz)=>{const g=gL[dx>0?1:0];let aL=null,kb=0,wL=0,K620=null;if(g){/* chi ha la barba: il bordo alto SALE verso la basetta (28 mm all'orecchio) ed e' mosso di ±2,5 mm: alla stessa quota sarebbe una riga tirata col righello */
        let pyL=(conBarba&&px!==undefined)?py-0.028*Math.pow(_ss470(50,96,az),1.6)+(_n470(px*140,py*140,pz*140)-0.5)*0.005:py;let kB=0,gHi=S.EY-0.024;if(conBarba&&v589c&&px!==undefined){/* [giro 589] basetta */const K9=_k589(),kF=1-_ss470(K9.f0,K9.f1,az);/* [giro 620] peso della schiaritura: basetta sopra la bocca */if(K9.l>0)K620=K9,wL=K9.l*_ss470(K9.h0,K9.h1,az)*kF*_ss470(S.MY,S.MY+K9.lq,py);kB=_ss470(K9.a0,K9.a1,az)*kF;if(kB>0){const yC=Math.min(pyL,S.MY+0.002);/* la barba del bordo alla quota della bocca: se li' il ritratto non e' scuro, kb resta basso e la basetta non nasce */pyL=pyL+(yC-pyL)*kB;/* il bordo alto sale in DIAGONALE dalla guancia alla basetta, non con uno spigolo verticale */gHi=gHi+(_att568(az)-gHi)*Math.pow(_ss470(K9.h0,K9.h1,az),1.3)*kF;}}aL=lin(g,(pyL-Y0)/DY-0.5,NB);if(conBarba)kb=Math.max(_ss470(0.06,0.20,-(aL[0]*0.3+aL[1]*0.59+aL[2]*0.11)),_ss470(0.05,0.16,Math.max(aL[0],aL[1],aL[2])-Math.min(aL[0],aL[1],aL[2])))*_ss470(S.MENTO-0.004,S.MENTO+0.010,py)*(1-_ss470(gHi-0.016,gHi,py));}
        let tS=g?(1-_ss470(50+26*kb,(conBarba?84:76)+18*kb,az))*_ss470(S.MENTO-0.030,S.MENTO+0.004,py)*(1-0.5*or):0,tC=gC?(1-_ss470(S.MENTO-0.045,S.MENTO+0.006,py)<1?(_ss470(S.MENTO-0.045,S.MENTO+0.006,py)*(1-_ss470(S.MENTO+0.006,S.MENTO+0.016,py))):0)*(1-_ss470(52,80,az)):0;
        if(X493.indexOf('S')>=0)tS=0;if(X493.indexOf('C')>=0)tC=0;
        if(tS<=0.002&&tC<=0.002){out[0]=out[1]=out[2]=1;return out;}/* solo lo SCURO prosegue per intero (ombra di barba, barba): un bordo piu' chiaro o piu' grigio della pelle e' il riflesso di studio sul contorno del viso, e portato sui lati era una chiazza grigia sulla guancia (figurine 6 e 84, guardate). Li' prosegue la sola luce, entro −18 % … +10 %. */
        /* [giro 493 · PO-713] LE CHIAZZE SULLA MASCELLA erano queste due cuciture: portavano sulla mascella la TINTA del bordo del ritratto (la
           barba rossa del pizzetto di 664 fino all'orecchio; l'ombra verdastra di 84). Misurato col testimone chz493 (scarto di tinta dalla
           guancia alta): 664 mediana 102,8 → 2,8 e 84 20,4 → 2,3 spegnendo le due cuciture; il ritratto da solo ne spiega meno. Su chi NON ha
           barba sulla mandibola (catalogo) le cuciture portano solo la LUCE (entro −20 % … +9,5 %), come gia' il bordo chiaro; con la barba resta tutto. */
        const solo493=v493c&&!conBarba;
        let a=[0,0,0];if(tS>0.002){const ml=aL[0]*0.3+aL[1]*0.59+aL[2]*0.11,ks=solo493?kb:Math.max(kb,_ss470(0.15,0.45,-ml)),lc=Math.min(0.095,Math.max(-0.20,ml));a=[aL[0]*ks+lc*(1-ks),aL[1]*ks+lc*(1-ks),aL[2]*ks+lc*(1-ks)];/* [giro 620 · PO-773] LA BASETTA NON E' PIU' SCURA DEL RESTO DELLA BARBA. Il colore della basetta e' quello del bordo del ritratto alla quota
          della bocca (giro 589), cioe' la barba piu' fitta della guancia, portato fino ai capelli a forza piena: misurato (misura-589, 27 barbe piene,
          profilo, luce piatta) la fascia davanti all'orecchio stava 24,6 L* sotto la guancia barbuta accanto (main 2,9, quando li' c'era pelle).
          Sopra la bocca lo scuro della basetta (logaritmo del colore) si riduce di l; sotto la bocca resta la barba di prima. Rosso window.__CPM_NO_G620. */
          if(wL>0){const k=1-wL*_ss470(K620.t0,K620.t1,-(a[0]*0.3+a[1]*0.59+a[2]*0.11));a=[a[0]*k,a[1]*k,a[2]*k];}}
        let c=tC>0.002?lin(gC,(dx-X0)/DX-0.5,NX):[0,0,0];if(solo493&&tC>0.002){const lc=Math.min(0.095,Math.max(-0.20,c[0]*0.3+c[1]*0.59+c[2]*0.11));c=[lc,lc,lc];}const den=Math.max(1,tS+tC);
        const gr=(kb>0.02&&px!==undefined)?1+(( _n470(px*210,py*210,pz*210)*0.6+_n470(px*420,py*420,pz*420)*0.4)-0.5)*0.36*kb*tS:1;for(let k=0;k<3;k++)out[k]=Math.exp((a[k]*tS+c[k]*tC)/den)*gr;return out;},gL,gC};}
  for(let a=0;a<L.length;a++){if((a&Y502)===0)yield 0;const i=L[a],px=A.pos[i*3],py=A.pos[i*3+1],pz=A.pos[i*3+2];
    const rr0=S.pelle[i*4]/rif[0],rr1=S.pelle[i*4+1]/rif[1],rr2=S.pelle[i*4+2]/rif[2];/* [teste rapide 12/12] tre numeri, non una lista nuova per texel */
    const pq=baseDi(py);let m0=pq[0],m1=pq[1],m2=pq[2];
    const dx=px-S.CX,dz=pz-S.CZ,s=dx>0?1:0,Lt=lato[s],az=Math.atan2(Math.abs(dx),dz)*180/Math.PI;
    m0*=rr0;m1*=rr1;m2*=rr2;
    if(cuc&&py>1.47){cuc.quanto(dx,py,az,A.or[i],tg,px,pz);m0*=tg[0];m1*=tg[1];m2*=tg[2];}
    if(py>1.47){
      /* BARBA lungo la mandibola: dal bordo utile alla basetta, fra due linee anatomiche */
      let bar=0;
      if(R.lim){if(!v488c&&Lt.forza>0.3&&Lt.yTop>0&&A.or[i]<0.5){/* [giro 474 · difetto 4] IL BORDO DELLA BARBA DI LATO. Nel 470 era una retta fra due punti con un taglio netto
          (bordo «dritto» sul biondo) e, sotto l'orecchio, un taglio a quota fissa su texel di 2-3 mm (bordo «frastagliato» sul grigio).
          Qui: il bordo alto e' una CURVA (resta basso sulla guancia, sale alla basetta), la densita' scende in 5 mm (barba piena) o
          9 mm (barba corta) invece che in un texel, e la quota del bordo e' mossa da un rumore di ±2,5 mm (onda 7 mm): ne' retta ne'
          gradini. Sotto la mandibola sfuma in 2 cm; verso l'angolo della mandibola finisce prima dell'orecchio, sfumando. */
        const t1=Math.min(1,Math.max(0,(az-AZ0)/(AZE-AZ0))),top=Lt.yTop+(YE_T-Lt.yTop)*Math.pow(t1,1.7),bot=Lt.yBot+(YE_B-Lt.yBot)*t1;
        const nb=(_n470(px*140,py*140,pz*140)-0.5)*0.005+(_n470(px*330,py*330,pz*330)-0.5)*0.002,yy=py+nb,mor=Lt.forza>0.75?0.005:0.009;
        if(yy<top+mor&&yy>bot-0.02){const v=Math.min(1,Math.max(0,(py-bot)/Math.max(0.01,top-bot))),yq=Lt.yBot+v*(Lt.yTop-Lt.yBot),bf=Math.min(NB-1.001,Math.max(0,(yq-Y0)/DY-0.5)),b0=bf|0,prof=Lt.bar[b0]*(1-(bf-b0))+Lt.bar[b0+1]*(bf-b0);
          bar=Lt.forza*(0.55+0.45*Math.min(1,prof/Math.max(0.3,Lt.forza)))*_ss470(-mor*0.4,mor,top-yy)*_ss470(-0.018,0.004,yy-bot)*(1-_ss470(AZE-16,AZE+5,az+nb*1400))*_ss470(0.016,0.030,Math.abs(dx));}}}
      else if(Lt.forza>0.3&&Lt.yTop>0&&A.or[i]<0.5){const tt=Math.min(1.25,Math.max(0,(az-AZ0)/(AZE-AZ0))),top=Lt.yTop+(YE_T-Lt.yTop)*Math.min(1,tt),bot=Lt.yBot+(YE_B-Lt.yBot)*Math.min(1,tt),v=(py-bot)/Math.max(0.01,top-bot);
        if(v>-0.6&&v<1.30){const yq=Lt.yBot+v*(Lt.yTop-Lt.yBot),bf=Math.min(NB-1.001,Math.max(0,(yq-Y0)/DY-0.5)),b0=bf|0;let q=v<0?Lt.forza*(1+v/0.6):(Lt.bar[b0]*(1-(bf-b0))+Lt.bar[b0+1]*(bf-b0));q*=1-_ss470(0.88,1.30,v);
          bar=q*(1-_ss470(AZE-4,AZE+10,az))*_ss470(0.016,0.030,Math.abs(dx));}}
      /* sotto il mento, davanti */
      if(bMento>0.3&&az<AZ0+10&&py<S.MENTO+0.006)bar=Math.max(bar,bMento*_ss470(S.MENTO-0.024,S.MENTO-0.002,py)*_ss470(0.02,0.05,pz));
      /* [giro 685 · PO-869] IL FONDO DEL PIZZETTO NON SI SPEGNE NELLA PELLE. Il giro 667 porta il fondo del pizzetto (la fascia piu' scura) sul contorno
         del mento 3D, che e' proprio dove il peso del ritratto cala (normale verso il basso, giro 488) e si spegne (S.MENTO): li' sotto usciva la
         pelle di base, chiara. Sui pizzetti chiari o radi (45, 68, 113) il fondo restava a meta' contrasto della figurina (misura-685: fascia del
         fondo 3,3-11,7 L* contro 12-27). Ora, solo per chi ha il pizzetto, sul davanti del mento fino a 0,8-2,2 cm sotto il contorno,
         al centro (pieno fino a 1,4 cm, nullo a 3,4), sotto il ritratto c'e' il colore del fondo del pizzetto con la grana della barba: dove il
         ritratto vale pieno non cambia niente, dove si spegne prosegue il pizzetto invece della pelle. Rosso window.__CPM_NO_G685. */
      let cb685=null;if(c685){const b6=(1-_ss470(K6.x6,K6.x7,Math.abs(dx)))*_ss470(S.MENTO-0.022,S.MENTO-0.008,py)*(1-_ss470(S.MY-0.024,S.MY-0.014,py))*_ss470(0.02,0.05,pz);if(b6>0.01){bar=Math.max(bar,b6);cb685=c685;}/* anche sulla barba sotto il mento (bMento): li' il colore e' quello del pizzetto, non quello della barba di lato */}
      if(X493.indexOf('B')>=0)bar=0;
      if(bar>0.01){const nn=0.82+0.36*(_n470(px*210,py*210,pz*210)*0.6+_n470(px*420,py*420,pz*420)*0.4),ka=Math.min(1,bar*(R.lim?1.15:1)*(0.80+0.30*_n470(px*260,py*260,pz*260))),cb=cb685||((R.lim&&Lt.bc&&az>AZ0-6)?Lt.bc:bc);m0=m0*(1-ka)+cb[0]*nn*ka;m1=m1*(1-ka)+cb[1]*nn*ka;m2=m2*(1-ka)+cb[2]*nn*ka;}
      /* CAPELLI di lati, nuca e sommita': colore dei capelli del ritratto, con la grana (fili che scendono dalla cima, oppure ricci) */
      const c=cop[i];if(c>0.01){const dy=py-S.CY,r=Math.hypot(dx,dy,dz)||1,el=Math.acos(Math.max(-1,Math.min(1,dy/r))),th=Math.atan2(dx,dz);
        const fili=_n470(th*46,el*5,1.7)*0.6+_n470(th*120,el*9,4.1)*0.4,ricci=_ss470(0.25,0.75,_n470(px*120,py*120,pz*120))*0.6+_n470(px*330,py*330,pz*330)*0.4,gr=fili*(1-grana)+ricci*grana;
        let lum=(0.70-0.16*grana)+(0.62+0.34*grana)*gr;
        if(R.lim){const kv=Math.min(0.6,Math.max(0.2,(R.k4&&R.k4.var)||0.3)),ux=dx/r,uy=dy/r,uz=dz/r;
          if(grana>=0.9){const w=_ciocche474(px,py,pz,M.passo),cl=w[0],sopra=w[1],hh=w[2];const w2=_ciocche474(px+0.31,py+0.17,pz+0.23,M.passo*0.48)[0];lum=(0.66+0.40*cl+0.10*(w2-0.5))*(1+0.12*sopra*cl)*(0.92+0.16*hh);lum=1+(lum-0.95)*(0.7+0.7*kv);if(_v478())lum=(v568N?K568.nuca:0.74)+(lum-0.95)*0.42;/* [giro 478] sotto i riccioli di geometria la trama e' il FONDO in ombra: piu' scura e con meno contrasto (i ciottoli erano questi) */}
          else{const gf=_fili474(ux,uy,uz,grana>0.2?1:0),amp=0.10+0.30*kv;lum=1+(gf-0.5)*2*amp+0.06*Math.cos((_flusso474(ux,uy,uz)[1]-0.95)*3.2);
            if(grana>0.2){const w=_ciocche474(px,py,pz,0.017);lum*=0.90+0.16*w[0];}}}
        let h0=ca[0]*lum,h1=ca[1]*lum,h2=ca[2]*lum;
        if(R.k4&&R.k4.pepe&&grana<0.9){/* fili di pepe: striature sottili lungo il verso dei capelli (due scale), nella quota misurata sul ritratto; il sale si schiarisce di quanto serve a tenere la luce media */
          const P4=R.k4.pepe,r=Math.hypot(dx,py-S.CY,dz)||1,fl=_flusso474(dx/r,(py-S.CY)/r,dz/r),nf=_n470(fl[0]*260,fl[1]*2.6,3.3)*0.55+_n470(fl[0]*520+5.1,fl[1]*4.4,8.7)*0.45,fq=Math.min(0.5,P4.f*1.15),sg=0.5+(0.5-fq)*0.55,k=0.72*_ss470(sg-0.07,sg+0.07,nf),ls=0.94+0.12*lum;
          const comp=1+0.5*fq*(1-(P4.c[0]+P4.c[1]+P4.c[2])/Math.max(1,ca[0]+ca[1]+ca[2]));h0=(ca[0]*lum*comp)*(1-k)+P4.c[0]*ls*k;h1=(ca[1]*lum*comp)*(1-k)+P4.c[1]*ls*k;h2=(ca[2]*lum*comp)*(1-k)+P4.c[2]*ls*k;}
        const ka=Math.min(1,c*(0.90+0.20*_n470(px*260,py*260,pz*260)));m0=m0*(1-ka)+h0*ka;m1=m1*(1-ka)+h1*ka;m2=m2*(1-ka)+h2*ka;}}
    let w=X493.indexOf('R')>=0?0:wfr[i];if(c685&&w>0){const f6=1-_ss470(K6.x4,K6.x5,Math.abs(dx));if(f6>0)w*=1-f6*(1-_ss470(y685-K6.f0,y685+K6.f1,py));}/* [giro 685] sotto il fondo del pizzetto il ritratto (collo chiaro) cede al colore del fondo */
    if(w>0.003){R.col(dati[i*2],dati[i*2+1],tmp);
      if(acc&&!(X493.indexOf('G')>=0&&py<S.MY-0.008)){const hz=Math.hypot(dx,dz)||1,r3=Math.hypot(dx,py-S.CY,dz)||1,eA=_ss470(0.94,0.72,dz/hz),eB=1-_ss470(S.MENTO+0.004,S.MENTO+0.035,py),eT=(1-_ss470(0.60,0.92,dz/r3))*_ss470(0.15,0.45,(py-S.CY)/r3);
        acc.camp(dati[i*2],dati[i*2+1],tg,(1-(1-eA)*(1-eB)*(1-eT))*eK488);
        /* [giro 493 · PO-713] LA CHIAZZA CHIARA SUL MENTO (84). Sotto la bocca la pelle del ritratto e' spesso in ombra o coperta di barba corta:
           l'accordo della luce (giro 474) la portava alla pelle di base con guadagni fino a ×1,9, e il mento scuro della figurina usciva
           grigio-biancastro con una toppa arancione. Misurato (testimone gm493, guadagno di luce sui texel della mascella col ritratto):
           vedi rapporto. Qui, scendendo dalla bocca al mento, il guadagno resta entro 0,80-1,10 per canale. */
        if(v493g&&py<S.MY-0.002){const k=_ss470(S.MY-0.002,S.MY-0.014,py);for(let q=0;q<3;q++){const t=Math.min(1.10,Math.max(0.80,tg[q]));tg[q]=tg[q]+(t-tg[q])*k;}}
        const gl=tg[0]*0.3+tg[1]*0.59+tg[2]*0.11,pk=Math.min(1,Math.max(0,R.camp(R.ps,dati[i*2],dati[i*2+1])));/* la luce vale per tutto (anche barba e occhi), la tinta solo per la pelle */
        if(w>0.3&&py<S.MY-0.010&&py>S.MENTO-0.010)gm493.push(gl);
        tmp[0]*=gl+(tg[0]-gl)*pk;tmp[1]*=gl+(tg[1]-gl)*pk;tmp[2]*=gl+(tg[2]-gl)*pk;}
      m0=m0*(1-w)+tmp[0]*w;m1=m1*(1-w)+tmp[1]*w;m2=m2*(1-w)+tmp[2]*w;}
    if(K502){const c5=cop[i];if(c5>0.5){/* [giro 502] i FILI sul colore finale della chioma piena, ritratto compreso (vedi _k502) */const dx5=px-S.CX,dy5=py-S.CY,dz5=pz-S.CZ,r5=Math.hypot(dx5,dy5,dz5)||1,fl=_flusso474(dx5/r5,dy5/r5,dz5/r5),cs=Math.cos(fl[0]),sn=Math.sin(fl[0]),ff=_n470(cs*K502.f1,sn*K502.f1,fl[1]*K502.e)*0.6+_n470(cs*K502.f2+2.3,sn*K502.f2,fl[1]*K502.e*1.7+4.1)*0.4,fs=K502.s>0?_ss470(0.5-K502.s,0.5+K502.s,ff):ff,k5=1+((fs-0.5)*2-K502.b)*K502.a*(K507f?K507f.fa*(1-K507f.fb+2*K507f.fb*_n470(dx5/r5*K507f.fn+7.1,dy5/r5*K507f.fn+3.3,dz5/r5*K507f.fn)):1)/* [giro 507] fili piu' deboli e irregolari (ampiezza modulata da un rumore largo): erano un ciuffo di punte scure regolari, piu' marcato della figurina */*_ss470(0.5,0.9,c5)*(dentro?_ss470(K502.d0,K502.d1,dentro[i]):1)*(K502.w1>0?K502.wb+(1-K502.wb)*_ss470(K502.w0,K502.w1,wfr[i]):1);/* solo DENTRO la chioma (copertura media su ~12 mm): fino all'attaccatura il bordo pelle→capelli diventava seghettato (teste-470 D2 2,6-2,8 mm su 29, 32, 773) */m0*=k5;m1*=k5;m2*=k5;}}
    o[i*4]=m0>255?255:m0;o[i*4+1]=m1>255?255:m1;o[i*4+2]=m2>255?255:m2;o[i*4+3]=255;}
  /* margine: fuori dalle isole il colore del vicino coperto (6 giri), poi la carnagione */
  {let fatto=A.cop.slice();for(let giro=0;giro<6;giro++){yield 0;const nx=fatto.slice();
    /* [teste rapide 12/12, rosso window.__CPM_NO_G937] i vicini senza la lista nuova per texel (262.144 liste a giro, 6 giri: la riga piu'
       lenta della cottura nel profilo), stesso ordine dei vicini e stesse somme; cessione ogni 64 righe (un giro intero era un compito solo) */
    if(_v937()){const V=[-1,1,-N,N,-N-1,-N+1,N-1,N+1];for(let y=1;y<N-1;y++){if((y&63)===0)yield 0;for(let x=1;x<N-1;x++){const i=y*N+x;if(fatto[i])continue;let s0=0,s1=0,s2=0,n=0;for(let v=0;v<8;v++){const j=i+V[v];if(fatto[j]){s0+=o[j*4];s1+=o[j*4+1];s2+=o[j*4+2];n++;}}if(n){o[i*4]=s0/n;o[i*4+1]=s1/n;o[i*4+2]=s2/n;o[i*4+3]=255;nx[i]=1;}}}fatto=nx;continue;}
    for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x;if(fatto[i])continue;let s0=0,s1=0,s2=0,n=0;for(const j of [i-1,i+1,i-N,i+N,i-N-1,i-N+1,i+N-1,i+N+1])if(fatto[j]){s0+=o[j*4];s1+=o[j*4+1];s2+=o[j*4+2];n++;}if(n){o[i*4]=s0/n;o[i*4+1]=s1/n;o[i*4+2]=s2/n;o[i*4+3]=255;nx[i]=1;}}fatto=nx;}
    yield 'L1994';for(let i=0;i<N*N;i++)if(!fatto[i]){o[i*4]=pe[0];o[i*4+1]=pe[1];o[i*4+2]=pe[2];o[i*4+3]=255;}}
  /* [giro 493] TESTIMONE DELLE CHIAZZE sulla mascella (solo misura, non cambia la trama): fra 25° e 85° di lato e fra 2 cm sotto il mento e
     1,5 cm sotto la bocca, fuori dai capelli, quanto la tinta (cromaticita' r,g) si scosta da quella della guancia alta dello stesso lato della testa (55°-80°, quota 1,595-1,615). Su chi
     non ha barba sulla mandibola (catalogo) li' dovrebbe esserci solo pelle: una chiazza e' una tinta lontana. dev = scarto ×1000. */
  {let r0=0,g0=0;{const cr=[],cg=[];for(let a=0;a<L.length;a++){if((a&Y502)===0)yield 0;const i=L[a],py=A.pos[i*3+1];if(py<1.595||py>1.615||cop[i]>0.1||A.or[i]>0.1)continue;const az=Math.atan2(Math.abs(A.pos[i*3]-S.CX),A.pos[i*3+2]-S.CZ)*180/Math.PI;if(az<55||az>80)continue;const s3=o[i*4]+o[i*4+1]+o[i*4+2]+1;cr.push(o[i*4]/s3);cg.push(o[i*4+1]/s3);}yield 'L493cr';cr.sort();cg.sort();r0=cr[cr.length>>1]||0.4;g0=cg[cg.length>>1]||0.33;}/* riferimento: la guancia alta di lato (sopra la barba), mediana */yield 'L493dv';const dv=[];for(let a=0;a<L.length;a++){if((a&Y502)===0)yield 0;const i=L[a],py=A.pos[i*3+1];if(py<S.MENTO-0.020||py>S.MY-0.015||cop[i]>0.1||A.or[i]>0.1)continue;const dx=A.pos[i*3]-S.CX,dz=A.pos[i*3+2]-S.CZ,az=Math.atan2(Math.abs(dx),dz)*180/Math.PI;if(az<25||az>85)continue;
    const s3=o[i*4]+o[i*4+1]+o[i*4+2]+1;dv.push(Math.hypot(o[i*4]/s3-r0,o[i*4+1]/s3-g0)*1000);}yield 'L493s';dv.sort((x,y)=>x-y);yield 'L493g';gm493.sort((x,y)=>x-y);R.gm493={n:gm493.length,p50:gm493.length?+gm493[gm493.length>>1].toFixed(3):null,p95:gm493.length?+gm493[Math.floor(gm493.length*0.95)].toFixed(3):null,max:gm493.length?+gm493[gm493.length-1].toFixed(3):null};R.chz493={n:dv.length,p50:dv.length?+dv[dv.length>>1].toFixed(1):null,p95:dv.length?+dv[Math.floor(dv.length*0.95)].toFixed(1):null,oltre:dv.length?+(dv.filter(v=>v>30).length/dv.length).toFixed(4):null};}
  yield 'L2000';g.putImageData(O,0,0);yield 'Lcov8';const cov8=new Uint8Array(N*N);for(let i=0;i<N*N;i++){if((i&65535)===65535)yield 0;cov8[i]=Math.round(Math.min(1,cop[i])*255);}yield 'Lden8';let den8=null;if(dentro){den8=new Uint8Array(N*N);for(let i=0;i<N*N;i++)den8[i]=Math.round(dentro[i]*255);}return {cv,lato,bc,bMento,cov8,den8};}
/* [giro 496 · PO-713] LA COTTURA A FETTE. Teste accese di default: misurato in partita vera (misura-496-costo.mjs, corpi accesi, 22 giocatori)
   _cuoci470 costava 21 chiamate · 15,8 s · fino a 1,2 s di filo principale bloccato PER CHIAMATA (su un telefono 3-4 volte tanto): l'ingresso
   in campo si fermava a scatti. Ora la cottura e' un generatore (_cuoci470g, stesse istruzioni nello stesso ordine: la trama e' identica
   bit per bit) che cede ogni 1.024 texel; _cotto496 la fa girare a fette (8-40 ms, adattive) fra un fotogramma e l'altro, una testa alla volta, in
   coda unica. _cuoci470 resta sincrona (banco e guardiani). Ritirata: window.__CPM_NO_G496 = cottura in un colpo solo (il 493). */
var _VM496=null;/* memoria degli interruttori _v474.._v493 durante una fetta: letti per texel costavano ~1,4 s su 22 teste */
function _cuoci470(M,pelleHex){const g=_cuoci470g(M,pelleHex),m=_VM496;_VM496={};try{let r=g.next();while(!r.done)r=g.next();return r.value;}finally{_VM496=m;}}
/* [giro 496] attribuzione, solo banco: window.__CPM_X496 spegne una correzione del giro (C speculare sui capelli · R ricci corti · F cottura a fette) */
function _x496(k){try{return typeof window!=='undefined'&&typeof window.__CPM_X496==='string'&&window.__CPM_X496.indexOf(k)>=0;}catch(_e){return false;}}
function _v496x(k){try{return _v496()&&_v493()&&!(typeof window!=='undefined'&&typeof window.__CPM_X496==='string'&&window.__CPM_X496.indexOf(k)>=0);}catch(_e){return false;}}
function _v496(){const M=_VM496;if(M&&M.v496!==undefined)return M.v496;let r=true;try{r=!(typeof window!=='undefined'&&window.__CPM_NO_G496);}catch(_e){}if(M)M.v496=r;return r;}
const _CODA496={q:[],vivo:false,fette:0,msMax:0,ms:0};
/* turno: un lavoro alla volta; chi non chiama fatto() entro 20 s (ritratto mai arrivato) lascia il posto al successivo */
const _TURNO496={q:[],vivo:false,t0:0,prof:0};
function _turno496(job,prima){if(!_v496()){job(()=>{});return;}const T=_TURNO496;if(prima&&_v502())T.q.unshift(job);else T.q.push(job);/* [giro 502] prima = davanti alla fila (corpo la cui testa e' gia' cotta) */if(T.vivo)return;T.vivo=true;
  /* [giro 502] un lavoro chiuso dentro lo stesso compito passa al successivo SUBITO finche' il compito e' sotto 8 ms: misurato all'ingresso in
     campo, le 66 teste gia' cotte (22 corpi x 3 livelli) si indossavano una per fotogramma (~300 ms l'una sul banco, 0-10 ms di lavoro): 18 s */
  const via=(w0)=>{if(T.q.length&&_lento508()){const w=w0||Date.now();if(Date.now()-w<12000){setTimeout(()=>via(w),250);return;}}/* [giro 508, unito al 502 nel giro 511] negli highlight e nelle cerimonie la lettura del ritratto (~240 ms in un colpo sul banco) aspetta il gioco fluido, tetto 12 s */
    const j=T.q.shift();if(!j){T.vivo=false;return;}let chiuso=false;const fatto=()=>{if(chiuso)return;chiuso=true;clearTimeout(tm);if(_v502()&&T.t0>0&&_ora502()-T.t0<8&&(T.prof|0)<200){T.prof=(T.prof|0)+1;try{via();}finally{T.prof--;}}else setTimeout(()=>{T.t0=_ora502();via();},0);},tm=setTimeout(fatto,20000);try{j(fatto);}catch(_e){fatto();}};T.t0=_ora502();via();}
/* [giro 508] FASI IN CUI LE TESTE CEDONO IL PASSO. Misurato sul banco (trenino 46608948557, rifatto su main 222 · main 223 · lavoro/209 e a
   teste spente): portiere-265 (rientro del portiere nella scelta) e cerimonie-192 B (coppa in premiazione) sono verdi su 222 e a teste
   spente, rossi su 223 — la scena forzata subito dopo l'apertura gira mentre 22 teste sono in cottura, e la lettura del ritratto e' un
   compito unico. Negli highlight (hl_*), in cerimonia ('ceremony', src/12) e nella serie dei rigori ('shootout'; lotteria-191: 2 cambi non giudicati per corsa a teste accese, 0-1 a teste spente) la lettura aspetta e la cottura scende alla fetta minima.
   La fase la scrive LiveMatch (src/15) e la azzera allo smontaggio. Rosso __CPM_NO_G508B: le fasi del giro 496. */
/* [giro 508] I DATI DELLA TESTA NON SI COPIANO CON IL CORPO. Object3D.copy (ogni clone, SkeletonUtils.clone compreso) copia userData con
   JSON.parse(JSON.stringify(...)): con le teste accese userData.testa470 porta la figurina letta e cotta (ritratto, coperture, trama) e la
   maglia della testa porta la geometria originale (geo0_470). Misurato (profilo CPU, gi86 in scelta, banco): _passoNaturale7 (src/12, un
   clone del corpo per ogni clip nuova) → clone → copy 3,27 s su 4 s, fotogrammi da ~400 ms invece di ~85; portiere-265 «non giudicato».
   Le due voci diventano proprieta' NON enumerabili: si leggono e scrivono come prima, la copia JSON le salta (il clone di misura non porta
   la testa, come prima non portava una testa funzionante: la trama diventava un oggetto vuoto). Rosso __CPM_NO_G508C. */
function _nasc508(o,k,v){try{if(typeof window!=='undefined'&&window.__CPM_NO_G508C){o[k]=v;return v;}Object.defineProperty(o,k,{value:v,writable:true,configurable:true,enumerable:false});}catch(_e){o[k]=v;}return v;}
function _quando508(f,w0){try{const w=w0||Date.now();if(_lento508()&&Date.now()-w<12000){setTimeout(()=>_quando508(f,w),250);return;}}catch(_e){}f();}
function _lento508(){try{if(typeof window==='undefined'||window.__CPM_NO_G508B)return false;const f=String(window.__CPM_FASE496||'');return f.indexOf('hl_')===0||f==='ceremony'||f==='shootout';}catch(_e){return false;}}
/* tetto della memoria delle figurine cotte (S.rit): ognuna tiene la trama 512² (1 MB + mipmap) e le coperture (0,5 MB). Senza tetto, una
   sessione lunga ne accumulava una per ogni giocatore incontrato. Si tengono le 48 usate piu' di recente (due partite); chi esce resta
   valido per i corpi che gia' la usano (riferimento loro), si ricuoce se torna. */
const _LRU496=[];
function _lru496(n,R){if(!_v496())return;try{const k=n+'',S=TESTE470,i=_LRU496.indexOf(k);if(i>=0)_LRU496.splice(i,1);_LRU496.push(k);
  for(let j=0;_LRU496.length>48&&j<_LRU496.length;){const v=S.rit[_LRU496[j]];if(v&&v.ok&&!v.cuoce&&_LRU496[j]!==k){delete S.rit[_LRU496[j]];_LRU496.splice(j,1);}else j++;}}catch(_e){}}
function _cotto496(M,pelleHex,poi){if(!_v496()||_x496('F')){let c=null;try{c=_cuoci470(M,pelleHex);}catch(e){try{window.__CPM_ERR470=String(e&&e.stack||e);}catch(_e){}}poi(c);return;}
  const C=_CODA496;C.q.push({M,pelleHex,poi,g:null});if(C.vivo)return;C.vivo=true;
  /* budget della fetta ADATTIVO: il 30 % del tempo passato dalla fetta precedente (disegno e il resto del gioco), fra 8 e 40 ms. Telefono a
     60 fps: ~8 ms per fotogramma. Fotogrammi lenti (banco, disegno software ~150 ms): fino a 40 ms, altrimenti le 22 teste arrivavano dopo
     minuti (misurato: 12 su 66 corpi dopo 120 s con 8 ms fissi; visi-491 B ne vuole 16 entro 90 s) */
  const passo=()=>{const t0=(typeof performance!=='undefined'?performance.now():Date.now());if(C.fine)C.gap=(C.gap||0)+(t0-C.fine);const m=_VM496;_VM496={};let fz='';try{fz=String(window.__CPM_FASE496||'');}catch(_e){}const bud=Math.max(_fetta534(),(C.fine&&fz.indexOf('hl_')!==0&&!_lento508())?Math.min(40,Math.max(8,0.3*(t0-C.fine))):8);/* negli highlight (gesti, esiti a tempo) solo la fetta minima: misurato con corpi-073, fotogrammi d'esito 161-178 senza teste, 128-135 (e una scena a 0) col budget adattivo */
    try{while(C.q.length){const J=C.q[0];if(!J.g)J.g=_cuoci470g(J.M,J.pelleHex);let r;const tq=_ora502();try{r=J.g.next();}catch(e){try{window.__CPM_ERR470=String(e&&e.stack||e);}catch(_e){}r={done:true,value:null};}
        {const d=_ora502()-tq,et=(r&&typeof r.value==='string')?r.value:('dopo '+(J.et||'inizio'));if(r&&typeof r.value==='string')J.et=r.value;const T=_CODA496.tratti||(_CODA496.tratti={});if(!(T[et]>=d))T[et]=+d.toFixed(1);}/* [giro 502] durata massima per tratto (fra due cessioni) */
        if(r.done){C.q.shift();if(_v502()){const v=r.value,f=J.poi;_dopo496(()=>{try{f(v);}catch(_e){}});}else{_VM496=m;try{J.poi(r.value);}catch(_e){}_VM496={};}}/* [giro 502] la consegna (texture, _veste470, salvataggio) in un compito suo: dentro la fetta arrivava a 200 ms col telefono simulato */
        if((typeof performance!=="undefined"?performance.now():Date.now())-t0>bud)break;}}finally{_VM496=m;}
    const d=(typeof performance!=='undefined'?performance.now():Date.now())-t0;C.fette++;C.ms+=d;if(d>C.msMax)C.msMax=d;
    try{if(typeof window!=='undefined')window.__CPM_COTTURA496={fette:C.fette,ms:Math.round(C.ms),msMax:+C.msMax.toFixed(1),inCoda:C.q.length,tratti:C.tratti||null,gap:Math.round(C.gap||0)};}catch(_e){}
    C.fine=(typeof performance!=='undefined'?performance.now():Date.now());if(C.q.length)_dopo496(passo);else{C.vivo=false;C.fine=0;}};
  _dopo496(passo);}
/* prossimo compito senza la pinza di 4 ms di setTimeout annidati (MessageChannel); il disegno resta fra un compito e l'altro */
let _MC496=null;const _MCQ496=[];
function _dopo496(f){try{if(!_MC496&&typeof MessageChannel!=='undefined'){_MC496=new MessageChannel();_MC496.port1.onmessage=_msg534;}if(_MC496){_MCQ496.push(f);_MC496.port2.postMessage(0);return;}}catch(_e){}setTimeout(f,0);}
/* [giro 534 · PO-734] NELLE SCHERMATE D'ATTESA LE TESTE RESPIRANO. Misurato (misura-534.mjs, partita vera, banco): sul runner il battito
   delle schermate d'attesa (scheda del prepartita e formazioni) arrivava a 574-740 ms con la pre-cottura del 502 e a 0 ms senza (braccio
   rosso di teste-502, treno del 04/12); sul banco a CPU x4 le fette delle teste (lettura, cottura, salvataggio: tutte passano da _dopo496)
   correvano A RAFFICA, un compito dietro l'altro senza un attimo libero, per 118-152 ms di fila, e si sommavano al disegno del cambio di
   schermata (scheda → formazioni: 226 ms di buco, 58 delle teste). Qui, SOLO nelle schermate d'attesa (fase 'matchday' e 'formations'):
     1) RESPIRO: una raffica di compiti delle teste dura al massimo 100 ms; poi il compito dopo passa dalla FILA DEI TIMER (setTimeout 0):
        i timer del gioco e il disegno gia' in attesa passano prima, senza tempo vuoto. L'ordine della fila non cambia (si rimandano i
        messaggi, i compiti restano in _MCQ496). Ritaratura dopo lo stop del rilascio (banco della madre: teste-502 P 51-54/66 con la prima
        taratura 50 ms + 12 ms VUOTI): col tempo vuoto la cottura finiva ~10% dopo main; senza, stesse teste pronte di main nella stessa corsa.
     2) CAMBIO DI SCHERMATA: per 150 ms dopo un cambio di fase le teste aspettano (il disegno della schermata nuova passa da solo).
     3) TOCCO: per 150 ms dopo un tocco o un tasto le teste aspettano (la risposta al tocco passa da sola).
   Fuori dalle schermate d'attesa (ingresso in campo, partita, cerimonie) niente cambia: li' comandano i giri 496/502/508.
   Nelle schermate d'attesa la fetta di lettura e cottura e' 16 ms (_fetta534). Testimone window.__CPM_RES534 {respiri, attese, raffica};
   sul banco window.__CPM_RESP534 (array) riceve l'istante di ogni ripresa dopo un respiro, window.__CPM_K534 cambia la taratura. Rosso __CPM_NO_G534. */
const _K534={b:100,r:0,h:150};/* raffica massima e respiro (ms); sul banco window.__CPM_K534 */
const _RES534={b0:0,ult:0,fase:'',tf:0,tin:0,debito:0,timer:0,resp:false,respiri:0,attese:0,raffica:0,tocco:false};
function _v534(){try{return !(typeof window!=='undefined'&&window.__CPM_NO_G534);}catch(_e){return true;}}
function _attende534(a){const R=_RES534;try{if(!_v534())return 0;const f=String(window.__CPM_FASE496||'');if(f!==R.fase){R.fase=f;R.tf=a;}if(f!=='matchday'&&f!=='formations')return 0;let K=_K534;try{const w=window.__CPM_K534;if(w&&typeof _CPM_TEST!=='undefined'&&_CPM_TEST)K=Object.assign({},K,w);}catch(_e){}
  if(!R.tocco){R.tocco=true;try{const su=()=>{R.tin=_ora502();};window.addEventListener('pointerdown',su,{capture:true,passive:true});window.addEventListener('keydown',su,{capture:true,passive:true});}catch(_e){}}
  if(a-R.tf<K.h){R.attese++;return K.h-(a-R.tf);}if(R.tin&&a-R.tin<K.h){R.attese++;return K.h-(a-R.tin);}
  
  if(R.ult&&!R.resp&&a-R.ult<=2&&a-R.b0>K.b){R.respiri++;R.resp=true;return Math.max(0.01,K.r);}return 0;}catch(_e){return 0;}}
/* fetta delle teste nelle schermate d'attesa: 16 ms invece di 8 (meno compiti, meno spese di passaggio: recupera il tempo dei respiri) */
function _fetta534(){try{if(!_v534())return 0;const f=String(window.__CPM_FASE496||'');if(f!=='matchday'&&f!=='formations')return 0;let F=16;try{const w=window.__CPM_K534;if(w&&w.f!=null&&typeof _CPM_TEST!=='undefined'&&_CPM_TEST)F=w.f;}catch(_e){}return F;}catch(_e){return 0;}}
function _msg534(){const R=_RES534,a=_ora502(),w=_attende534(a);
  if(w>0){R.debito++;if(!R.timer)R.timer=setTimeout(()=>{R.timer=0;const n=R.debito;R.debito=0;for(let i=0;i<n;i++){try{_MC496.port2.postMessage(0);}catch(_e){}}},w);return;}
  const g=_MCQ496.shift();if(!g)return;if(a-R.ult>2||R.resp){R.b0=a;if(R.resp){R.resp=false;try{const T=window.__CPM_RESP534;if(T&&T.length<5000)T.push(Math.round(a*10)/10);}catch(_e){}}}try{g();}finally{R.ult=_ora502();const f=R.fase;if(f==='matchday'||f==='formations'){const d=R.ult-R.b0;if(d>R.raffica)R.raffica=Math.round(d);}
    try{if(typeof window!=='undefined')window.__CPM_RES534={respiri:R.respiri,attese:R.attese,raffica:R.raffica};}catch(_e){}}}
/* [giro 474 · difetto 5] IL RILIEVO DEL VISO. La testa ripulita conserva l'ESPRESSIONE del modello del pacchetto: arcata sopraccigliare
   a spigolo e inclinata verso il naso, bocca piegata in giu', e sulla fronte i resti delle ciocche scolpite. Sotto una luce radente
   (la notte) quel rilievo fa ombra e ogni volto, anche il piu' sereno, sembra accigliato. Qui il rilievo si NEUTRALIZZA nella geometria:
   lisciatura di Laplace a maschera (fronte e calotta · arcata · bocca), sui vertici saldati (nessuna cucitura), una volta per livello. */
function _neutro474(geo){if(geo.userData.neu474)return geo.userData.neu474;const S=TESTE470,P=geo.attributes.position,n=P.count;
  /* il campo si calcola sul livello piu' fitto (lod0) e si RIPORTA sugli altri: sui livelli bassi un passo di Laplace sposta di centimetri
     (i vicini stanno a 15 mm) e il volto dipinto non cadeva piu' sulla sua geometria (misurato: somiglianza del lod2 da 0,76-0,86 a 0,66-0,78) */
  const g0=S.geo.lod0;if(g0&&g0.isBufferGeometry&&g0!==geo){const q0=_neutro474(g0),p0=g0.attributes.position.array,n0=g0.attributes.position.count,out=new Float32Array(P.array);
    for(let i=0;i<n;i++){const x=out[i*3],y=out[i*3+1],z=out[i*3+2];if(y<1.53)continue;let b=1e9,bj=-1;for(let j=0;j<n0;j++){const dx=p0[j*3]-x,dy=p0[j*3+1]-y,dz=p0[j*3+2]-z,d=dx*dx+dy*dy+dz*dz;if(d<b){b=d;bj=j;}}
      if(bj>=0&&b<0.012*0.012){out[i*3]+=q0[bj*3]-p0[bj*3];out[i*3+1]+=q0[bj*3+1]-p0[bj*3+1];out[i*3+2]+=q0[bj*3+2]-p0[bj*3+2];}}
    const rp=_salda470(geo);for(let i=0;i<n;i++){const r=rp[i];if(r!==i){out[i*3]=out[r*3];out[i*3+1]=out[r*3+1];out[i*3+2]=out[r*3+2];}}geo.userData.neu474=out;return out;}
  const rep=_salda470(geo),I=geo.index.array,pos=new Float32Array(P.array),m=new Float32Array(n);
  const vic=new Array(n);for(let t=0;t<I.length;t+=3){const a=rep[I[t]],b=rep[I[t+1]],c=rep[I[t+2]];for(const [u,v] of [[a,b],[b,c],[c,a]]){(vic[u]||(vic[u]=new Set())).add(v);(vic[v]||(vic[v]=new Set())).add(u);}}
  const Cc=geo.attributes.color,q=Cc?Cc.itemSize:0;let mx=0;
  for(let i=0;i<n;i++){if(rep[i]!==i)continue;const x=pos[i*3]-S.CX,y=pos[i*3+1],z=pos[i*3+2]-S.CZ,or=Cc?Cc.array[i*q+1]/255:0;
    const fronte=_ss470(1.662,1.676,y)*(1-_ss470(0.3,0.6,or)),arcata=_ss470(0.070,0.052,Math.abs(x))*_ss470(1.640,1.648,y)*_ss470(1.678,1.668,y)*_ss470(0.035,0.055,z),bocca=_ss470(0.040,0.028,Math.abs(x))*_ss470(1.544,1.552,y)*_ss470(1.592,1.582,y)*_ss470(0.05,0.065,z);
    m[i]=Math.max(fronte*0.85,arcata*0.9,bocca*0.75);if(m[i]>0)mx++;}
  const giri=14,tmp=new Float32Array(n*3);
  for(let g=0;g<giri;g++){for(let i=0;i<n;i++){if(rep[i]!==i||m[i]<=0||!vic[i]){tmp[i*3]=pos[i*3];tmp[i*3+1]=pos[i*3+1];tmp[i*3+2]=pos[i*3+2];continue;}let sx=0,sy=0,sz=0,k=0;for(const j of vic[i]){sx+=pos[j*3];sy+=pos[j*3+1];sz+=pos[j*3+2];k++;}const w=m[i]*0.6;tmp[i*3]=pos[i*3]+(sx/k-pos[i*3])*w;tmp[i*3+1]=pos[i*3+1]+(sy/k-pos[i*3+1])*w;tmp[i*3+2]=pos[i*3+2]+(sz/k-pos[i*3+2])*w;}
    for(let i=0;i<n;i++)if(rep[i]===i){pos[i*3]=tmp[i*3];pos[i*3+1]=tmp[i*3+1];pos[i*3+2]=tmp[i*3+2];}}
  for(let i=0;i<n;i++){const r=rep[i];if(r!==i){pos[i*3]=pos[r*3];pos[i*3+1]=pos[r*3+1];pos[i*3+2]=pos[r*3+2];}}
  geo.userData.neu474=pos;geo.userData.neuN474=mx;return pos;}
/* la CHIOMA come geometria: copia della testa ripulita di quel livello, coi vertici del cuoio capelluto spostati; normali ricalcolate saldate */
function _pos502x(geo,M){const S=TESTE470,T=THREE,P0=geo.attributes.position,Cc=geo.attributes.color,UV=geo.attributes.uv,q=Cc.itemSize,n=P0.count,pos=new Float32Array(M.R.lim?_neutro474(geo):P0.array),N=S.S,C8=M.R.cotta.cov8;let mosso=0;
  /* [giro 488] le orbite vanno dove sono gli occhi del ritratto (stessa funzione usata dalla proiezione: geometria e volto dipinto coincidono) */
  if(M.R.dOrb)for(let i=0;i<n;i++){const y=pos[i*3+1];if(y<1.58||y>1.71)continue;pos[i*3]+=M.R.orb(pos[i*3],y,pos[i*3+2]);}
  /* [giro 491] la forma del volto della figurina (mascella, naso, labbro inferiore): la stessa funzione della proiezione (R.d491) */
  if(M.R.d491)for(let i=0;i<n;i++){const d=M.R.d491(pos[i*3],pos[i*3+1],pos[i*3+2]);pos[i*3]+=d[0];pos[i*3+1]+=d[1];pos[i*3+2]+=d[2];}
  /* [giro 488] IL NASO del pacchetto sporge 26 mm dalla base e 30 dalla radice (misurato sul profilo di mezzeria del lod0): di tre quarti e di
     profilo ogni volto aveva lo stesso naso lungo e a punta. Si accorcia del 18 % la sola sporgenza (oltre il piano z = 0,098), su tutti. */
  if(M.R.lim&&_v488())for(let i=0;i<n;i++){const y=pos[i*3+1],z=pos[i*3+2];if(z<=0.098||y<1.583||y>1.648)continue;const k=(1-_ss470(0.014,0.024,Math.abs(pos[i*3]-S.CX)))*_ss470(1.583,1.590,y)*(1-_ss470(1.635,1.648,y));pos[i*3+2]=0.098+(z-0.098)*(1-0.18*k);}
  if(M.R.lim&&_v507()&&!_x507('N')){const K=_k507();for(let i=0;i<n;i++)pos[i*3+2]=_naso507(pos[i*3],pos[i*3+1],pos[i*3+2],K);}/* [giro 507] naso meno sporgente, punta arrotondata (vedi _naso507) */
  /* la copertura dei capelli e' quella gia' calcolata nella cottura (letta alla UV del vertice, massimo di 3x3 texel): il ritratto non serve piu' */
  const D8=M.R.cotta.den8;
  if(D8){/* [giro 474] spessore per vertice, poi UGUALE sui vertici doppi della mezzeria (ognuno legge la sua isola della trama: senza, in cima
      alla testa restava una tacca) */
    const rep=_salda470(geo),spv=new Float32Array(n),rv=_v488()?2:1;/* [giro 488] texel piu' fitti in cima: lo stesso intorno in millimetri vuole ±2 texel */
    for(let i=0;i<n;i++){const sc=Cc.array[i*q]/255;if(sc<=0.01)continue;const tx=Math.min(N-1-rv,Math.max(rv,Math.floor(UV.getX(i)*N))),ty=Math.min(N-1-rv,Math.max(rv,Math.floor(UV.getY(i)*N)));let c8=0,d8=0;for(let a=-rv;a<=rv;a++)for(let e=-rv;e<=rv;e++){const j=(ty+a)*N+tx+e;if(C8[j]>c8)c8=C8[j];if(D8[j]>d8)d8=D8[j];}
      spv[i]=M.spess(pos[i*3],pos[i*3+1],pos[i*3+2],c8/255,d8/255);}
    for(let i=0;i<n;i++){const r=rep[i];if(r!==i&&spv[i]>spv[r])spv[r]=spv[i];}for(let i=0;i<n;i++)spv[i]=spv[rep[i]];
    for(let i=0;i<n;i++){const sp=spv[i];if(sp<=0)continue;const px=pos[i*3],py=pos[i*3+1],pz=pos[i*3+2],dx=px-S.CX,dy=py-S.CY,dz=pz-S.CZ,r=Math.hypot(dx,dy,dz)||1;pos[i*3]=px+dx/r*sp;pos[i*3+1]=py+dy/r*sp;pos[i*3+2]=pz+dz/r*sp;mosso++;}}
  else for(let i=0;i<n;i++){const sc=Cc.array[i*q]/255;if(sc<=0.01)continue;const px=pos[i*3],py=pos[i*3+1],pz=pos[i*3+2];
    const tx=Math.min(N-2,Math.max(1,Math.floor(UV.getX(i)*N))),ty=Math.min(N-2,Math.max(1,Math.floor(UV.getY(i)*N)));let c8=0;for(let a=-1;a<=1;a++)for(let e=-1;e<=1;e++){const v=C8[(ty+a)*N+tx+e];if(v>c8)c8=v;}
    const c=c8/255;let sp=M.spess(px,py,pz,c);if(sp<=0)continue;
    const dx=px-S.CX,dy=py-S.CY,dz=pz-S.CZ,r=Math.hypot(dx,dy,dz)||1;pos[i*3]=px+dx/r*sp;pos[i*3+1]=py+dy/r*sp;pos[i*3+2]=pz+dz/r*sp;mosso++;}
  return {pos,mosso};}
/* [giro 502] le posizioni della chioma prima della corporatura dipendono solo da figurina e livello: si calcolano una volta (anche dalla
   pre-cottura, senza corpo) e si ricordano col resto della testa, su disco compreso */
function _pos502(geo,M){const G=TESTE470.geo;let lod=null;for(const l of ['lod0','lod1','lod2'])if(G[l]===geo)lod=l;/* per identita': la geometria derivata non ha il numero di vertici del corpo (S.LOD) */if(!_v502()||!lod)return _pos502x(geo,M);const C=M.pos502||(M.pos502={});if(!C[lod])C[lod]=_pos502x(geo,M);return C[lod];}
function _chioma470(geo,M,kf){const S=TESTE470,T=THREE,n=geo.attributes.position.count,P502=_pos502(geo,M),pos=new Float32Array(P502.pos);let mosso=P502.mosso;
  /* [giro 491] il fattore inverso della corporatura (_corp491): pieno dal mento in su, nullo alla base del collo (la cucitura col corpo resta dov'e') */
  if(kf){const fx=1/kf.kx,fz=1/kf.kz;for(let i=0;i<n;i++){const t=_ss470(1.43,1.52,pos[i*3+1]);if(t<=0)continue;pos[i*3]=S.CX+(pos[i*3]-S.CX)*(1+(fx-1)*t);pos[i*3+2]=S.CZ+(pos[i*3+2]-S.CZ)*(1+(fz-1)*t);}}
  /* [giro 520 · PO-736] ATTRIBUTI PROPRI PER OGNI CHIOMA (rosso __CPM_NO_G520 = condivisi come prima). Prima la chioma metteva nella sua
     geometria gli STESSI oggetti attributo della sorgente in cache (indice, uv, skinIndex, skinWeight): in three r128 il buffer WebGL e' uno
     per oggetto attributo e per renderer, quindi tutte le chiome dello stesso livello disegnavano dagli stessi buffer, e il 'dispose' di
     UNA qualunque di quelle geometrie (onGeometryDispose → attributes.remove su ogni attributo) cancellava i buffer di tutte, mentre i loro
     VAO restavano legati ai buffer cancellati (il confronto di WebGLBindingStates guarda l'oggetto attributo, non il buffer). Ora ogni
     chioma ha oggetti attributo SUOI che puntano allo STESSO array (memoria JS: zero in piu'; scheda grafica: un buffer per corpo). */
  const _p520=_g520(),_a520=a=>{if(!_p520||!a)return a;const b=new T.BufferAttribute(a.array,a.itemSize,a.normalized);b.usage=a.usage;b.name=a.name;return b;};
  const g=new T.BufferGeometry();g.setIndex(_a520(geo.index));g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',_a520(geo.attributes.uv));g.setAttribute('skinIndex',_a520(geo.attributes.skinIndex));g.setAttribute('skinWeight',_a520(geo.attributes.skinWeight));
  g.userData.propria520=_p520;g.addEventListener('dispose',()=>{g.userData.morta520=(g.userData.morta520|0)+1;});/* testimone 520: quante volte questa geometria e' stata liberata */
  /* i vertici doppi restano coincidenti (stessa funzione, stessa posizione): le normali si sommano sul rappresentante */
  const rep=_salda470(geo),nor=new Float32Array(n*3),I=geo.index.array;
  for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2],e1x=pos[b*3]-pos[a*3],e1y=pos[b*3+1]-pos[a*3+1],e1z=pos[b*3+2]-pos[a*3+2],e2x=pos[c*3]-pos[a*3],e2y=pos[c*3+1]-pos[a*3+1],e2z=pos[c*3+2]-pos[a*3+2],nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x;
    for(const v of [rep[a],rep[b],rep[c]]){nor[v*3]+=nx;nor[v*3+1]+=ny;nor[v*3+2]+=nz;}}
  for(let i=0;i<n;i++){const v=rep[i];if(v===i)continue;nor[i*3]=nor[v*3];nor[i*3+1]=nor[v*3+1];nor[i*3+2]=nor[v*3+2];}
  for(let i=0;i<n;i++){const l=Math.hypot(nor[i*3],nor[i*3+1],nor[i*3+2])||1;nor[i*3]/=l;nor[i*3+1]/=l;nor[i*3+2]/=l;}
  if(_g596())_naso596(pos,nor,n);/* [giro 596] ali del naso: normali piegate verso il raggio della testa (vedi _naso596) */
  if(_g604())_orbite604(pos,nor,n);/* [giro 604] orbite e piega sotto le sopracciglia: stessa piega, facce rivolte in basso (vedi _orbite604) */
  if(_g627())_guance627(pos,nor,n);/* [giro 627] guance lontane dal sole: normali piegate verso il raggio della testa (vedi _guance627) */
  g.setAttribute('normal',new T.BufferAttribute(nor,3));if(geo.boundingSphere)g.boundingSphere=geo.boundingSphere.clone();else g.computeBoundingSphere();g.boundingSphere.radius+=0.06;g.userData.mosso470=mosso;return g;}
/* [giro 596 · PO-760] LE ALI DEL NASO SCURE AL TRAMONTO. Sulla testa cotta le facce delle ali del naso guardano in BASSO (32-36 vertici su 85
   del naso con normale y < -0,3, minimo -0,99, sonda-596): non le prende ne' il sole ne' la luce del fotografo, solo il lato «terreno»
   dell'emisfero. Di giorno l'emisfero e' forte (cielo 0,85) e le ali restano leggibili; al tramonto la luce e' quasi tutta direzionale
   (cielo viola 0,62, sole basso, pannello del fotografo) e le ali, con la compensazione che schiarisce il viso, diventano una macchia
   bruna a poligoni: 3-8 % della pelle oltre 25 L* sotto il ritratto (0 di giorno). Mettere il terreno uguale al cielo non basta (sonda:
   resta oltre 25 L* l'1-5 %): non e' il colore della luce, e' la normale. Il ritratto cotto ha GIA' l'ombra dipinta delle ali: la geometria
   la contava una seconda volta. Qui, sul solo naso (sfumato ai bordi), la normale si piega verso il raggio ORIZZONTALE dall'asse della testa (il raggio dal centro, che sta all'altezza
   delle sopracciglia, la piegava in basso e scuriva tutto il naso: prima stesura, -4,5 L* sul viso): le ali
   prendono la luce del viso intorno, la forma (sagoma, ombra dipinta) resta. Rosso window.__CPM_NO_G596 (normali di prima). */
function _g596(){return !(typeof window!=='undefined'&&window.__CPM_NO_G596);}
function _naso596(pos,nor,n){const S=TESTE470,ss=_ss470,K=0.75;for(let i=0;i<n;i++){const x=pos[i*3]-S.CX,y=pos[i*3+1],z=pos[i*3+2];if(z<0.05||y<1.562||y>1.648)continue;
  const k=K*(1-ss(0.026,0.042,Math.abs(x)))*ss(1.562,1.578,y)*(1-ss(1.622,1.646,y))*ss(0.05,0.07,z);if(k<=0)continue;
  const dz=z-S.CZ,l=Math.hypot(x,dz)||1;let a=nor[i*3]*(1-k)+x/l*k,b=nor[i*3+1]*(1-k),c=nor[i*3+2]*(1-k)+dz/l*k;const q=Math.hypot(a,b,c)||1;nor[i*3]=a/q;nor[i*3+1]=b/q;nor[i*3+2]=c/q;}}
/* [giro 604 · PO-775] ORBITE E PIEGA SOTTO LE SOPRACCIGLIA SCURE AL TRAMONTO. Seguito del giro 596, stessa causa in un'altra zona: sulla
   testa cotta le facce della piega sotto l'arcata (palpebra superiore, incavo dell'orbita) guardano in BASSO; al tramonto la luce e' quasi
   tutta direzionale e le prende solo il terreno dell'emisfero, e con la compensazione che schiarisce il viso diventano una striscia bruna
   sopra l'occhio, mentre il ritratto cotto ha GIA' l'ombra dipinta della piega (sonda-604: piegando le sole normali della zona la striscia
   sparisce). Qui, nella fascia occhi-sopracciglia (y 1,615-1,672, |x| < 0,065, davanti, bordi sfumati), le normali che guardano in basso
   si piegano verso il raggio ORIZZONTALE dall'asse della testa, come le ali del naso: chi guarda di lato o in alto non cambia, la forma
   resta. Rosso window.__CPM_NO_G604 (normali di prima). */
function _g604(){return !(typeof window!=='undefined'&&window.__CPM_NO_G604);}
function _orbite604(pos,nor,n){const S=TESTE470,ss=_ss470,K=0.75;for(let i=0;i<n;i++){const x=pos[i*3]-S.CX,y=pos[i*3+1],z=pos[i*3+2];if(z<0.03||y<1.615||y>1.672||Math.abs(x)>0.065)continue;
  const ny=nor[i*3+1];if(ny>=0)continue;
  const k=K*ss(0,0.15,-ny)*(1-ss(0.05,0.065,Math.abs(x)))*ss(1.615,1.625,y)*(1-ss(1.662,1.672,y))*ss(0.03,0.045,z);if(k<=0)continue;
  const dz=z-S.CZ,l=Math.hypot(x,dz)||1;let a=nor[i*3]*(1-k)+x/l*k,b=ny*(1-k),c=nor[i*3+2]*(1-k)+dz/l*k;const q=Math.hypot(a,b,c)||1;nor[i*3]=a/q;nor[i*3+1]=b/q;nor[i*3+2]=c/q;}}
/* [giro 627 · PO-783] CHIAZZE SCURE A POLIGONI SULLE GUANCE AL TRAMONTO. Terza zona della stessa famiglia (596 naso, 604 orbite): sulla
   testa cotta (1911 vertici, spigoli della zona guance a 16 gradi di media) le facce della guancia girano di lato a scatti; al tramonto il
   sole arriva basso da un lato solo (-26, 11, 24) e la guancia dall'altra parte la prende solo il pannello del fotografo per la parte di
   normale che guarda avanti: ne esce una macchia bruna con il bordo dei triangoli (sonda-627: 25-55 % dei pixel di quella guancia oltre
   12 L* sotto il ritratto). Prove sulla stessa pagina: sole spento → la guancia torna pulita (e scurisce l'altra, e' la luce di lato);
   pannello spento → la macchia cresce (63-84 %); normali piegate verso il raggio ORIZZONTALE dall'asse della testa all'80 % → 0-6 %.
   Il ritratto cotto ha GIA' l'ombreggiatura dipinta della guancia. Qui, nella zona guance (|x| 0,03-0,095 dall'asse, y 1,52-1,65,
   davanti, bordi sfumati) la normale si piega verso quel raggio come per naso e orbite; la forma resta. Rosso window.__CPM_NO_G627. */
function _g627(){return !(typeof window!=='undefined'&&window.__CPM_NO_G627);}
function _guance627(pos,nor,n){const S=TESTE470,ss=_ss470,K=0.8;for(let i=0;i<n;i++){const x=pos[i*3]-S.CX,y=pos[i*3+1],z=pos[i*3+2],ax=Math.abs(x);if(z<0||y<1.52||y>1.65||ax<0.03||ax>0.095)continue;
  const k=K*ss(0.03,0.042,ax)*(1-ss(0.085,0.095,ax))*ss(1.52,1.535,y)*(1-ss(1.635,1.65,y))*ss(0,0.015,z);if(k<=0)continue;
  const dz=z-S.CZ,l=Math.hypot(x,dz)||1;let a=nor[i*3]*(1-k)+x/l*k,b=nor[i*3+1]*(1-k),c=nor[i*3+2]*(1-k)+dz/l*k;const q=Math.hypot(a,b,c)||1;nor[i*3]=a/q;nor[i*3+1]=b/q;nor[i*3+2]=c/q;}}
const _lin470=v=>{v/=255;return v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4);};
/* il materiale: quello della testa gia' tinto dal giro 225/240 (stessa compensazione delle luci), con la trama cotta al posto di quella del pacchetto */
/* [giro 532 · PO-730, decisione PO 02/12 «Rosso noto ora, correggi poi»] LE TESTE COTTE USCIVANO PIU' CHIARE DEL RITRATTO. La compensazione
   delle luci (RESA240 → uK470) e' tarata sulla pelle del CORPO e sulla mediana del riquadro della figurina (ombre comprese); la testa cotta
   e' il ritratto stesso, e confrontata con la STESSA ZONA del ritratto (testimone _rif532: stessa camera, stessi pixel) usciva piu' chiara e
   piu' slavata: ritiro di giorno 12 teste su 12, +8,1 L* di mediana; partita +3,0 di notte e +2,4 di giorno (misura-532.mjs). Un fattore
   per canale, per scena e ora, sulla sola PELLE delle teste cotte (fuori dalla chioma cotta, cov8): corpo, collo, capelli e riccioli non
   cambiano. Scene non misurate: 1. Tarato con le iterazioni di misura-532 (rapporto 532). Rosso window.__CPM_NO_G532 (fattore 1 ovunque). */
const D532={'ritiro-day':_g556d()?[0.732,0.767,0.656]:[0.77,0.731,0.739],/* [giro 556] ritarato col terreno grigio sulla pelle (misura-532, rapporto 556) */'ritiro-dusk':[0.683,0.786,0.848],partita:_g556d()?{night:[0.926,0.97,0.935],day:[0.964,0.917,0.923],dusk:[0.95,0.912,0.925]}:{night:[0.947,0.97,0.964],day:[0.985,0.924,0.958],dusk:[0.95,0.912,0.925]}};/* [giro 556] notte e giorno ritarati come il ritiro di giorno; tramonto non ritarato (misura con un volto solo, rapporto 556) */
/* [giro 861 · PO-1088] LE TESTE DEFINITIVE NELLO SPOGLIATOIO. Il 26-28 del viso scuro (rapporto 858) era la testa PROVVISORIA misurata col
   metro vecchio: la sonda guardava a 8,5 s dall'apertura, quando la cottura (una figurina alla volta, _turno496) aveva finito solo il primo
   corpo, e leggeva il riquadro del 5% sulle labbra contro il riquadro della figurina. In partita le teste le prepara preparaTeste502 nelle
   formazioni: nello spogliatoio si vedono quelle DEFINITIVE. Misurate col metro di pelle-240 (riquadro 0,18 del giro 331, ritratto ridisegnato
   sugli stessi pixel del giro 630; misura-861.mjs, 10 visi dal chiaro al molto scuro): TUTTI troppo chiari e slavati, compagni 12-21, eroe
   30,6, mister 4,6-8,7. Causa: la compensazione della testa cotta (uK470) e' la RESA240 del ruolo, tarata (giri 854/858) sulla testa del
   pacchetto, che ha bisogno di fattori alti (2-5); il ritratto cotto ne vuole meno, e un po' di piu' sui visi scuri. Qui un fattore per viso
   sulla sola PELLE della testa cotta (come D532 per le altre scene): D x (RESA compagno / RESA del ruolo) x fL(bersaglio)^E, una regola per
   tutti i ruoli (l'eroe misurato cade sulla regola dei compagni entro il 5%). Corpo, collo, capelli, testa provvisoria e le altre scene non
   cambiano. Rosso __CPM_NO_G861 (e col rosso 858, che riporta la scena del giro 854). */
const SPOG861={e:[-0.20,-0.12,-0.16],D:[0.686,0.442,0.446]};
const _g861=()=>!(typeof window!=='undefined'&&(window.__CPM_NO_G861||window.__CPM_NO_G858));
function _spog861(ruolo,pg){try{const t=(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&typeof window!=='undefined'&&window.__CPM_SPOG861)||null,S=t||SPOG861;if(!pg)return [1,1,1];
  const rc=resa240('spogliatoio',null,'compagno'),rr=resa240('spogliatoio',null,ruolo||'compagno');
  return [0,1,2].map(k=>S.D[k]*(rc[k]/Math.max(1e-3,rr[k]))*Math.pow(Math.max(1e-3,_lin470(pg[k])),S.e[k]));}catch(_e){return [1,1,1];}}
function _g556d(){return !(typeof window!=='undefined'&&window.__CPM_NO_G556);}/* [giro 556] il rosso torna anche al D532 di prima */
const _g532=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G532);
let _D532P=null;/* partita: un vettore condiviso (come la compensazione viva del giro 240), aggiornato con l'ora della partita (src/12) */
/* [giro 869 · PO-1090] LA CHIOMA COTTA DEL MISTER NELL'UFFICIO USCIVA PIU' CHIARA DEL RITRATTO. La compensazione delle luci (RESA240 → uK470)
   e' tarata sulla PELLE; la chioma cotta (cov8) la prende intera, e sotto la plafoniera e il sole dall'alto dell'ufficio usciva arancio chiaro:
   testimone della calotta (misuraCalotta869, stessi pixel, ritratto cotto contro resa) 131,91,64 → 197,131,83, CIE76 24,2, +18 L*. Un fattore per
   canale, per scena, sulla sola CHIOMA delle teste cotte (dove cov8 vale 1): pelle, corpo e le altre scene non cambiano (scene senza voce: 1).
   Tarato con misura-869.mjs (rapporto 869). Rosso window.__CPM_NO_G869 (fattore 1). */
const C869={ufficio:[0.446,0.718,0.96]};
function _c869(chiave){try{if(typeof window!=='undefined'&&window.__CPM_NO_G869)return [1,1,1];const t=(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&typeof window!=='undefined'&&window.__CPM_C869)||null;const r=(t&&chiave==='ufficio')?t:C869[chiave];return Array.isArray(r)?r:[1,1,1];}catch(_e){return [1,1,1];}}
function _d532(chiave,tod){try{const t=(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&typeof window!=='undefined'&&window.__CPM_D532)||null;if(!_g532())return [1,1,1];const r=(t&&t[chiave])||D532[chiave];if(Array.isArray(r))return r;if(r&&typeof r==='object')return r[tod]||r.night||[1,1,1];return [1,1,1];}catch(_e){return [1,1,1];}}
function d532Partita(tod){try{if(typeof THREE==='undefined')return;if(!_D532P)_D532P=new THREE.Vector3(1,1,1);const q=_d532('partita',tod);_D532P.set(q[0],q[1],q[2]);}catch(_e){}}
const _U556={value:1};/* [giro 556] interruttore condiviso (1 = correzione accesa; il rosso lo mette a 0 alla creazione del materiale; la sonda lo commuta sulla stessa pagina) */
function _materiale470(base,U,av){const S=TESTE470,T=THREE,gia=S.fatti.get(base);if(gia&&gia.n===U.n)return base;const sotto=(gia&&gia.sotto)||base,c=sotto.clone();c.userData=Object.assign({},sotto.userData||{});S.fatti.set(c,{n:U.n,sotto});
  const pg=U.rit.pe,tg=[_lin470(pg[0]),_lin470(pg[1]),_lin470(pg[2])],u225=sotto.userData&&sotto.userData.u225,bs=[203,133,109],fb=(sotto.userData&&sotto.userData.lin240===false)?(v=>v/255):_lin470;
  const pm=u225?[fb(bs[0])*u225.x,fb(bs[1])*u225.y,fb(bs[2])*u225.z]:tg,K=new T.Vector3(pm[0]/Math.max(tg[0],1e-3),pm[1]/Math.max(tg[1],1e-3),pm[2]/Math.max(tg[2],1e-3));S.fatti.get(c).K=K;
  let mk496=null;if(_v496x('C')&&U.rit&&U.rit.cotta&&U.rit.cotta.cov8){const R=U.rit;if(!R.mk496){const t=new T.DataTexture(R.cotta.cov8,S.S,S.S,T.LuminanceFormat,T.UnsignedByteType);t.flipY=false;t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;R.mk496=t;}mk496=R.mk496;}
  const d532v=(sotto.userData&&sotto.userData.auto240)?(_D532P||(d532Partita('night'),_D532P)):(()=>{const sc=(av&&av.userData&&av.userData.scena240)||'',q=(sc==='spogliatoio'&&_g861())?_spog861(av.userData.chi240&&av.userData.chi240.ruolo,pg):_d532(sc);return new T.Vector3(q[0],q[1],q[2]);})();/* [giro 861] spogliatoio: fattore per viso (vedi SPOG861) */S.fatti.get(c).d532=d532v;/* [giro 532] */const c869v=(()=>{const q=_c869((av&&av.userData&&av.userData.scena240)||'');return new T.Vector3(q[0],q[1],q[2]);})();/* [giro 869] */
  const prima=sotto.onBeforeCompile,chiave=sotto.customProgramCacheKey?sotto.customProgramCacheKey():'';c.map=U.tex;const g556=true;_U556.value=(typeof window!=='undefined'&&window.__CPM_NO_G556)?0:1;if(c.color)c.color.set(0xffffff);
  c.onBeforeCompile=(sh,r)=>{try{if(prima)prima.call(sotto,sh,r);}catch(_e){}sh.uniforms.uK470={value:K};sh.uniforms.uResa470=sh.uniforms.uResa240||{value:new T.Vector3(1,1,1)};sh.uniforms.uD532={value:d532v};if(mk496)sh.uniforms.uMk532={value:mk496};sh.uniforms.uC869={value:c869v};
    sh.fragmentShader='uniform vec3 uK470;\nuniform vec3 uResa470;\nuniform vec3 uD532;\nuniform vec3 uC869;\n'+(mk496?'uniform sampler2D uMk532;\n':'')+sh.fragmentShader.replace('#include <color_fragment>','{vec3 t470=texture2D(map,vUv).rgb;diffuseColor.rgb=pow(t470,vec3(2.2))*uK470*uResa470*'+(mk496?'mix(uD532,uC869,texture2D(uMk532,vUv).r)':'uD532')+';diffuseColor.a=1.0;}\n#include <color_fragment>');
    /* [giro 496 · PO-713] IL VELO SUI CAPELLI SCURI. Misurato (misura-496-capelli.mjs): l'albedo della chioma a luce piatta e' gia' piu' scuro
       della figurina (×0,76), ma sotto le luci del giorno la chioma esce ×1,83: un velo ADDITIVO di +16-20 di luminanza, la speculare del
       materiale della pelle, che su un capello scuro domina e lo fa «marrone». Dove la cottura dice chioma (cov8, la stessa copertura)
       la speculare cala dell'85 %. */
    if(mk496&&sh.fragmentShader.indexOf('#include <aomap_fragment>')>=0){sh.uniforms.uMk496={value:mk496};sh.fragmentShader='uniform sampler2D uMk496;\n'+sh.fragmentShader.replace('#include <aomap_fragment>','{float s496=1.0-0.85*texture2D(uMk496,vUv).r;reflectedLight.directSpecular*=s496;reflectedLight.indirectSpecular*=s496;}\n#include <aomap_fragment>');}
    /* [giro 556 · PO-743] LE MACCHIE VERDE OLIVA SU NASO E PALPEBRE. Misurato (sonda-556.mjs): il materiale della testa cotta ha la sola trama;
       le macchie stanno sui triangoli con la normale verso il basso (ali del naso, piega delle palpebre), che prendono la luce di emisfero dal
       lato «terreno», il cui colore e' il PRATO (ritiro 0x4f8038, partita pal.grassA). Col colore del terreno uguale al cielo le macchie
       spariscono. Il ritratto ha gia' le sue ombre e il suo colore: sulla sola PELLE delle teste cotte (fuori dalla chioma cotta, cov8) il
       le normali rivolte in BASSO (peso del cielo sotto 0,5) tengono la LUMINANZA della luce di emisfero ma la TINTA della normale orizzontale
       (meta' cielo e meta' terreno), quindi non diventano verdi; le normali orizzontali e verso l'alto restano identiche. Le prime due stesure
       (terreno grigio; tinta orizzontale su tutte le normali) spostavano la tinta di TUTTO il viso verso il rosso di 4-5 gradi. Corpo, capelli, teste non cotte: invariati. Rosso window.__CPM_NO_G556. */
    if(g556){const L=T.ShaderChunk.lights_pars_begin,a='vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );';
      if(L&&L.indexOf(a)>=0&&sh.fragmentShader.indexOf('#include <lights_pars_begin>')>=0){sh.uniforms.uG556=_U556;sh.fragmentShader='uniform float uG556;\n'+sh.fragmentShader.replace('#include <lights_pars_begin>',L.replace(a,'vec3 g556=hemiLight.groundColor;g556=mix(g556,vec3(dot(g556,vec3(0.2126,0.7152,0.0722))),uG556'+(mk496?'*(1.0-texture2D(uMk532,vUv).r)':'')+');vec3 irradiance = mix( g556, hemiLight.skyColor, hemiDiffuseWeight );'));const F=S.fatti.get(c);if(F)F.g556=1;}}};
  c.customProgramCacheKey=()=>chiave+'|t470'+(mk496?'|s496':'')+(g556?'|g556':'');c.needsUpdate=true;return c;}
function _veste470(av){try{const U=av&&av.userData&&av.userData.testa470;if(!U||!U.tex||!U.mod||typeof THREE==='undefined')return 0;const S=TESTE470;let fatti=0;
    av.traverse(m=>{if(!m.isMesh||!m.material)return;const src=Array.isArray(m.material)?m.material:[m.material];let testa=false;
      const nx=src.map(b=>{if(!b)return b;const nome=(b.userData&&b.userData.base225)||(/^KorwardNativeHair_/.test(b.name)?'Material.002':b.name);if(nome!=='Material.002')return b;testa=true;return _materiale470(b,U,av);});
      if(!testa)return;m.material=Array.isArray(m.material)?nx:nx[0];fatti++;
      if(!m.userData.geo0_470)_nasc508(m.userData,'geo0_470',m.geometry);const lod=S.LOD[m.userData.geo0_470.attributes.position.count];if(!lod||m.userData.chioma470===U.n)return;m.userData.chioma470=U.n;
      _geo470(lod,geo=>{const U2=av.userData.testa470;if(!U2||U2.n!==U.n)return;try{const kf491=_corp491(m);m.geometry=_chioma470(geo,U2.mod,kf491);U2.g491=kf491||U2.g491||null;U2.geo=(U2.geo||0)+1;if(lod!=='lod2')_nodo470(av,m,U2);_ricci478(av,m,U2,lod);_tenda624(av,m,U2,lod);}catch(e){try{window.__CPM_ERR470=String(e&&e.stack||e);}catch(_e){}}});});
    return fatti;}catch(_e){try{if(typeof window!=='undefined')window.__CPM_ERR470=String(_e&&_e.stack||_e);}catch(_e2){}return 0;}}
/* «lunghi raccolti»: il NODO dietro la testa. Geometria nostra (icosfera con rilievo di ciocche, 320 triangoli), figlia dell'osso della testa. */
function _nodo470(av,sm,U){try{const S=TESTE470,T=THREE;if(!U.mod||U.mod.cls!=='L'||!sm.isSkinnedMesh||!sm.skeleton)return;const i=sm.skeleton.bones.findIndex(b=>/^head$/i.test(b.name));if(i<0)return;const osso=sm.skeleton.bones[i];
    osso.children.filter(c=>c.userData&&c.userData.nodo470).forEach(c=>osso.remove(c));
    const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position,col=new Float32Array(p.count*3),ca=U.rit.ca;
    for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k),th=Math.atan2(y,x),r=1+0.10*(_n470(th*3.2+z*2.0,z*4.0,2.2)-0.5)*2+0.05*(_n470(x*7,y*7,z*7)-0.5);p.setXYZ(k,x*r,y*r,z*r*0.82);
      const l=0.62+0.6*_n470(th*9+z*5,z*3,7.7);col[k*3]=_lin470(Math.min(255,ca[0]*l));col[k*3+1]=_lin470(Math.min(255,ca[1]*l));col[k*3+2]=_lin470(Math.min(255,ca[2]*l));}
    g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();
    const me=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:0.85,metalness:0}));me.userData.nodo470=true;me.frustumCulled=false;
    const r=0.026,M=new T.Matrix4().makeTranslation(S.CX,S.CY+0.034,S.CZ-0.098);M.multiply(new T.Matrix4().makeRotationX(-0.5)).multiply(new T.Matrix4().makeScale(r,r,r));me.matrixAutoUpdate=false;me.matrix.copy(sm.skeleton.boneInverses[i]).multiply(M);osso.add(me);}catch(_e){}}
/* [giro 478 · PO-700] I RICCI SONO GEOMETRIA. Nel 474 i ricci erano celle dipinte nella trama (1,4 mm per texel in cima): da vicino un
   selciato di ciottoli. Qui sopra il cranio ripulito (e sopra la chioma spostata del 474, che resta come fondo in ombra) si posano
   RICCIOLI veri: lamine piccole (una ciocca = un quadrilatero di 12-20 mm, due facce), sparse sul cuoio capelluto dove la cottura dice
   «capelli», ognuna inclinata a caso fra 18° e 62° sul cranio (la punta sta 3-11 mm fuori: rilievo e sagoma mossa) e ritagliata
   col disegno di un ricciolo (fili che girano a spirale, atlante 256² in grigio + alfa, UNO per tutto il gioco: il colore e' per vertice).
   Le normali sono quelle del cranio piegate verso la lamina e verso i bordi: la ciocca prende luce come un volume, non come un foglio.
   Figlie dell'osso della testa (come il nodo dei raccolti). Costo sul lod0: 1.400-2.200 ciocche secondo il taglio (5.600-8.900 triangoli); lod1 quattro decimi, lod2 meno di due decimi (piu' grandi);
   una chiamata di disegno e una lettura di trama in piu' per testa riccia. Solo classi C · M · A. */
function _atl478(){const S=TESTE470;if(S.atl478)return S.atl478;const T=THREE,N=256,C=64,cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d');g.clearRect(0,0,N,N);g.lineCap='round';g.lineJoin='round';
  /* 16 disegni: ricciolo chiuso (spirale), ricciolo aperto (arco a C), onda a S. Ogni ciocca = un corpo in ombra + 3-5 fili chiari che
     seguono la stessa linea, piu' stretti verso le due punte */
  for(let k=0;k<16;k++){const ox=(k%4)*C,oy=(k>>2)*C,h=i=>_h470(k*7.31+i*1.7,i*3.13+k*0.9,5.5+i),tipo=k%4,nf=3+(k%3),lf=2.1,verso=h(2)<0.5?1:-1,a0=h(3)*6.283,cx=32+(h(5)-0.5)*4,cy=32+(h(6)-0.5)*4,pt=[];
    for(let s=0;s<=44;s++){const t=s/44;let x,y;
      if(tipo<2){const giri=0.80+0.55*h(1),R0=20+3*h(4),R1=R0*(0.34+0.2*h(7)),an=a0+verso*t*giri*6.283,r=R0+(R1-R0)*t;x=cx+Math.cos(an)*r;y=cy+Math.sin(an)*r;}
      else if(tipo===2){const giri=0.42+0.2*h(1),R0=21+3*h(4),an=a0+verso*t*giri*6.283;x=cx+Math.cos(an)*R0-Math.cos(a0+verso*giri*3.1416)*R0*0.55;y=cy+Math.sin(an)*R0-Math.sin(a0+verso*giri*3.1416)*R0*0.55;}
      else{const u=(t-0.5)*46,w=Math.sin(t*6.283*(0.9+0.3*h(1)))*(8+4*h(4)),c0=Math.cos(a0),s0=Math.sin(a0);x=32+u*c0-w*s0;y=32+u*s0+w*c0;}
      pt.push([ox+x,oy+y]);}
    g.save();g.beginPath();g.rect(ox+2,oy+2,C-4,C-4);g.clip();
    const tratto=(off,i0,i1,lw,st)=>{g.beginPath();for(let i=i0;i<=i1;i++){const p=pt[i],q=pt[Math.min(44,i+1)],o=pt[Math.max(0,i-1)],dx=q[0]-o[0],dy=q[1]-o[1],l=Math.hypot(dx,dy)||1,x=p[0]-dy/l*off,y=p[1]+dx/l*off;i===i0?g.moveTo(x,y):g.lineTo(x,y);}g.lineWidth=lw;g.strokeStyle=st;g.stroke();};
    const punta=i=>0.35+0.65*_ss470(0,0.22,i/44)*_ss470(0,0.22,1-i/44);
    for(let i=0;i<44;i+=2)tratto(0,i,Math.min(44,i+3),(nf*lf+1.2)*punta(i+1),'rgb(128,128,128)');
    for(let f=0;f<nf;f++){const u=(f+0.5)/nf,luce=205+50*Math.sin(u*3.1416)+26*(h(10+f)-0.5);
      for(let i=0;i<44;i+=4){const l=Math.max(150,Math.min(255,luce*(0.86+0.26*h(20+f*5+i))))|0;tratto((u-0.5)*nf*lf*punta(i+2),i,Math.min(44,i+5),lf*0.62,'rgb('+l+','+l+','+l+')');}}
    g.restore();}
  const t=new T.CanvasTexture(cv);t.flipY=false;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;S.atl478=t;S.cv478=cv;return t;}
/* il materiale dei riccioli: lo STESSO della testa (stessa tinta 225, stessa compensazione delle luci 240, stessa correzione uK470), con
   l'atlante al posto della trama cotta, il colore per vertice e il ritaglio per alfa */
function _matRicci478(mt){const S=TESTE470,T=THREE,gia=S.fatti.get(mt);if(!gia||!gia.sotto)return null;if(gia.ricci)return gia.ricci;const sotto=gia.sotto,c=sotto.clone();c.userData=Object.assign({},sotto.userData||{});
  const prima=sotto.onBeforeCompile,chiave=sotto.customProgramCacheKey?sotto.customProgramCacheKey():'';c.map=_atl478();if(c.color)c.color.set(0xffffff);c.vertexColors=true;c.alphaTest=0.42;c.transparent=false;c.side=T.FrontSide;if('skinning' in c)c.skinning=false;if('morphTargets' in c)c.morphTargets=false;c.normalMap=null;
  c.onBeforeCompile=(sh,r)=>{try{if(prima)prima.call(sotto,sh,r);}catch(_e){}sh.uniforms.uK470={value:gia.K||new T.Vector3(1,1,1)};sh.uniforms.uResa470=sh.uniforms.uResa240||{value:new T.Vector3(1,1,1)};
    sh.fragmentShader='uniform vec3 uK470;\nuniform vec3 uResa470;\n'+sh.fragmentShader.replace('#include <color_fragment>','{vec4 t478=texture2D(map,vUv);diffuseColor.rgb=pow(t478.rgb,vec3(2.2))*uK470*uResa470;diffuseColor.a=t478.a;}\n#include <color_fragment>');};
  c.customProgramCacheKey=()=>chiave+'|r478';c.needsUpdate=true;gia.ricci=c;return c;}
function _ricci478(av,sm,U,lod){try{const S=TESTE470,T=THREE,M=U.mod;if(!sm.isSkinnedMesh||!sm.skeleton)return;const io=sm.skeleton.bones.findIndex(b=>/^head$/i.test(b.name));if(io<0)return;const osso=sm.skeleton.bones[io];
    osso.children.filter(c=>c.userData&&c.userData.ricci478).forEach(c=>{osso.remove(c);try{c.geometry.dispose();}catch(_e){}});
    if(!_v478()||!M||!(M.V[3]>=0.9)||!M.R.cotta||!M.R.cotta.cov8)return;
    const mt0=Array.isArray(sm.material)?sm.material.find(b=>b&&S.fatti.get(b)&&S.fatti.get(b).sotto):sm.material,mat=_matRicci478(mt0);if(!mat)return;
    const geo=sm.geometry,P=geo.attributes.position.array,Nr=geo.attributes.normal.array,UV=geo.attributes.uv.array,I=geo.index.array,C8=M.R.cotta.cov8,NN=S.S,ca=U.rit.ca;
    /* la ciocca segue il TAGLIO: ricci medi (M) lunghi e alzati; ricci corti (C) e afro corti (A) piccoli, fitti e bassi — e tutti si
       accorciano se la sagoma della figurina e' piu' sottile del tipico della classe (misurato in partita: sugli «afro corti» le ciocche
       dei ricci medi facevano una chioma arruffata che la figurina non ha) */
    const cls=M.cls,kt=Math.min(1.1,Math.max(0.6,M.tm/((M.V[0]+M.V[1])/2000))),latoC=(cls==='M'?0.020:(cls==='C'?0.0125:0.0095)),lato0=latoC*kt*(M.k496!=null?0.5+0.5*M.k496:1)/* [giro 496] ricci corti stretti: riccioli piu' piccoli, stesso numero (nessun triangolo in piu') */,th0=cls==='M'?14:(cls==='C'?10:6),th1=cls==='M'?38:(cls==='C'?28:22),fitto=cls==='M'?0.375:(cls==='C'?0.5:0.62);
    const dens=lod==='lod0'?1:(lod==='lod1'?0.4:0.18),kd=lod==='lod0'?1:(lod==='lod1'?1.3:1.5),passo=M.passo,lato=lato0*kd,perM2=dens/Math.pow(latoC*fitto,2);/* la fittezza NON segue kt: una chioma piu' corta non ha piu' ciocche (misurato: 7.000 ciocche su un afro corto) */
    const cv=i=>{const tx=Math.min(NN-1,Math.max(0,Math.floor(UV[i*2]*NN))),ty=Math.min(NN-1,Math.max(0,Math.floor(UV[i*2+1]*NN)));return C8[ty*NN+tx]/255;};
    /* DAVANTI la ciocca non deve cadere sulla pelle (fronte, tempie): la sua punta si controlla contro la copertura del vertice piu' vicino */
    const FV=[];for(let i=0,n=P.length/3;i<n;i++){if(Nr[i*3+2]>-0.1&&P[i*3+1]>1.60)FV.push(P[i*3],P[i*3+1],P[i*3+2],cv(i));}
    const sulla=(x,y,z)=>{let bd=1e9,bc=1;for(let j=0;j<FV.length;j+=4){const d=(FV[j]-x)*(FV[j]-x)+(FV[j+1]-y)*(FV[j+1]-y)+(FV[j+2]-z)*(FV[j+2]-z);if(d<bd){bd=d;bc=FV[j+3];}}return bc;};
    const pos=[],nor=[],uv=[],col=[],ind=[];let nc=0,alt=0,altMax=0;const cl=[_lin470(ca[0]),_lin470(ca[1]),_lin470(ca[2])];
    for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2],ca0=cv(a),cb0=cv(b),cc0=cv(c);if(ca0<0.2&&cb0<0.2&&cc0<0.2)continue;
      const ax=P[a*3],ay=P[a*3+1],az=P[a*3+2],e1x=P[b*3]-ax,e1y=P[b*3+1]-ay,e1z=P[b*3+2]-az,e2x=P[c*3]-ax,e2y=P[c*3+1]-ay,e2z=P[c*3+2]-az,area=0.5*Math.hypot(e1y*e2z-e1z*e2y,e1z*e2x-e1x*e2z,e1x*e2y-e1y*e2x);
      const att=area*perM2,n=Math.floor(att+_h470(t*0.37,1.3,7.7));if(!n)continue;
      /* sul bordo dell'attaccatura la ciocca punta VERSO la chioma (dove la copertura cresce), non sulla pelle: la fronte resta quella del ritratto */
      const gm=(ca0+cb0+cc0)/3,gx=(ca0-gm)*ax+(cb0-gm)*P[b*3]+(cc0-gm)*P[c*3],gy=(ca0-gm)*ay+(cb0-gm)*P[b*3+1]+(cc0-gm)*P[c*3+1],gz=(ca0-gm)*az+(cb0-gm)*P[b*3+2]+(cc0-gm)*P[c*3+2],gl=Math.hypot(gx,gy,gz),bordo=Math.min(1,(Math.max(ca0,cb0,cc0)-Math.min(ca0,cb0,cc0))*2.5);
      for(let k=0;k<n;k++){const h=j=>_h470(t*0.173+k*5.1,j*2.71+k,j*0.91+3.3);let r1=Math.sqrt(h(1)),r2=h(2);const wa=1-r1,wb=r1*(1-r2),wc=r1*r2;
        const u0=UV[a*2]*wa+UV[b*2]*wb+UV[c*2]*wc,v0=UV[a*2+1]*wa+UV[b*2+1]*wb+UV[c*2+1]*wc,co=C8[Math.min(NN-1,Math.max(0,Math.floor(v0*NN)))*NN+Math.min(NN-1,Math.max(0,Math.floor(u0*NN)))]/255;if(co<0.55)continue;
        const px=ax+e1x*wb+e2x*wc,py=ay+e1y*wb+e2y*wc,pz=az+e1z*wb+e2z*wc;let nx=Nr[a*3]*wa+Nr[b*3]*wb+Nr[c*3]*wc,ny=Nr[a*3+1]*wa+Nr[b*3+1]*wb+Nr[c*3+1]*wc,nz=Nr[a*3+2]*wa+Nr[b*3+2]*wb+Nr[c*3+2]*wc,l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
        /* tangente a caso nel piano del cranio */
        let tx=h(3)-0.5,ty=h(4)-0.5,tz=h(5)-0.5;if(gl>1e-7&&bordo>0.15){const k=bordo*2.2/gl;tx+=gx*k;ty+=gy*k;tz+=gz*k;}let d=tx*nx+ty*ny+tz*nz;tx-=d*nx;ty-=d*ny;tz-=d*nz;l=Math.hypot(tx,ty,tz);if(l<1e-4)continue;tx/=l;ty/=l;tz/=l;
        const bx=ny*tz-nz*ty,by=nz*tx-nx*tz,bz=nx*ty-ny*tx,th=(th0+th1*h(6))*Math.PI/180,cs=Math.cos(th),sn=Math.sin(th),axx=tx*cs+nx*sn,axy=ty*cs+ny*sn,axz=tz*cs+nz*sn;
        const sc=0.55+0.45*_ss470(0.55,0.9,co),L=lato*(0.8+0.45*h(7))*sc,W=L*(0.85+0.3*h(8)),fx=nx*cs-tx*sn,fy=ny*cs-ty*sn,fz=nz*cs-tz*sn;
        let mx=nx*0.55+fx*0.45,my=ny*0.55+fy*0.45,mz=nz*0.55+fz*0.45;const cel=cls==='A'?(Math.floor(h(9)*4)%4)*4+(h(12)<0.5?0:1)/* afro: solo riccioli chiusi */:Math.floor(h(9)*16)%16,cu=(cel%4)/4,cw=(cel>>2)/4,lv=(0.84+0.32*h(10)),tin=1+(h(11)-0.5)*0.10,b0=nc*4;
        const rt=(gl>1e-7?bordo*0.55*L/gl:0),ox=gx*rt,oy=gy*rt,oz=gz*rt;if(nz>0.1&&py>1.60){let fuori=0;for(const e of [-0.5,0,0.5])if(sulla(px+ox+axx*L*0.74+bx*W*e,py+oy+axy*L*0.74+by*W*e,pz+oz+axz*L*0.74+bz*W*e)<0.5)fuori++;if(sulla(px+ox-axx*L*0.26,py+oy-axy*L*0.26,pz+oz-axz*L*0.26)<0.5)fuori++;if(fuori)continue;}/* la ciocca di bordo arretra dentro la chioma di mezza lunghezza */
        for(let q=0;q<4;q++){const su=q>>1,dx=(q&1)?0.5:-0.5,la=su?0.74:-0.26,x=px+ox+axx*L*la+bx*W*dx+nx*0.0008,y=py+oy+axy*L*la+by*W*dx+ny*0.0008,z=pz+oz+axz*L*la+bz*W*dx+nz*0.0008;pos.push(x,y,z);
          let qx=mx+bx*dx*0.55+axx*(su?0.3:-0.3),qy=my+by*dx*0.55+axy*(su?0.3:-0.3),qz=mz+bz*dx*0.55+axz*(su?0.3:-0.3),ql=Math.hypot(qx,qy,qz)||1;nor.push(qx/ql,qy/ql,qz/ql);
          uv.push(cu+((q&1)?0.25:0),cw+(su?0:0.25));const lu=lv*(su?1.22:0.90)*1.75;col.push(cl[0]*lu*tin,cl[1]*lu,cl[2]*lu*(2-tin));}
        ind.push(b0,b0+1,b0+2,b0+1,b0+3,b0+2,b0,b0+2,b0+1,b0+1,b0+2,b0+3);nc++;const hp=L*0.74*sn;alt+=hp;if(hp>altMax)altMax=hp;}}
    if(!nc)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(nor),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));g.setAttribute('color',new T.BufferAttribute(new Float32Array(col),3));g.setIndex(ind);g.computeBoundingSphere();
    const me=new T.Mesh(g,mat);me.userData.ricci478={n:nc,tri:nc*4,altMm:+(alt/nc*1000).toFixed(2),altMaxMm:+(altMax*1000).toFixed(2),lod};me.frustumCulled=false;me.matrixAutoUpdate=false;me.matrix.copy(sm.skeleton.boneInverses[io]);osso.add(me);U.ricci=me.userData.ricci478;}catch(_e){try{window.__CPM_ERR470=String(_e&&_e.stack||_e);}catch(_e2){}}}
/* [giro 624 · PO-776] CAPELLI LUNGHI E CASCHETTI. Il cranio del 470 e' l'unica geometria della chioma («nessun guscio»): finisce dove finisce il
   cuoio capelluto, sopra l'orecchio. Le 12 figurine della classe F (caschetti, lunghi mossi, ricci lunghi: tutte donne) hanno i capelli
   che scendono alla mascella o alle spalle, e in 3D diventavano un caschetto da uomo. Qui, solo per la classe F, una TENDA: un foglio che
   parte dalla chioma sopra le orecchie, gira dietro la testa da una guancia all'altra e scende fino a dove la figurina ha ancora capelli
   ai lati (letto sul ritratto, per lato). Raggio = la chioma piu' larga sopra quel punto + 4 mm (i capelli cadono diritti, coprono le
   orecchie). Figlia dell'osso della testa come i riccioli; stesso materiale della testa (tinta 225, luci 240, uK470), trama di fili
   verticali con le punte sfrangiate per alfa, colore per vertice = colore della chioma. Lunghezza tagliata a 5 cm sotto il mento (il
   corpo non ha ancora i capelli sulle spalle). Costo: lod0 40x14 quadrilateri (1.120 triangoli), lod1 meno della meta', lod2 ~170.
   Rosso: window.__CPM_NO_G624. */
function _v624(){const M=_VM496;if(M&&M.v624!==undefined)return M.v624;let r=false;try{r=_v597()&&!(typeof window!=='undefined'&&window.__CPM_NO_G624);}catch(_e){}if(M)M.v624=r;return r;}
/* lunghezza ai lati, sul ritratto: per lato, la riga piu' bassa (quota della testa, m) con capelli fra 8,8 e 12 cm dall'asse, scendendo dagli
   occhi senza buchi piu' lunghi di 8 righe; null se la classe non e' F o il lato non ha capelli sotto gli occhi */
function _lung624(R){try{const S=TESTE470;if(!R||!R.riga||R.riga[8]!=='F'||!R.d||!R.inv||!R.bg||!R.pe)return null;const L=R.L,d=R.d,pe=R.pe,lp=(pe[0]*299+pe[1]*587+pe[2]*114)/1000,out=[null,null],y0=Math.round(R.oy*L/1000);
    /* capelli = non sfondo e lontano dalla pelle (piu' scuro di 0,8 volte la sua luce o a piu' di 45 di distanza di colore): la copertura della cottura (cap) sotto gli occhi vale solo sul cranio */
    const pelo=i=>{const r=d[i*4],g=d[i*4+1],b=d[i*4+2];return (r*299+g*587+b*114)/1000<lp*0.8||Math.hypot(r-pe[0],g-pe[1],b-pe[2])>45;};
    for(let si=0;si<2;si++){const sg=si?1:-1;let ult=-1,buco=0;for(let py=y0;py<L;py++){let ha=false;const Y=py*1000/L;for(let px=0;px<L;px++){const i=py*L+px;if(R.bg[i]||!pelo(i))continue;const q=R.inv(px*1000/L,Y),ax=sg*(q[0]-S.CX);if(ax>=0.088&&ax<=0.12){ha=true;break;}}
        if(ha){ult=py;buco=0;}else if(ult>=0&&++buco>8)break;else if(ult<0&&py-y0>L*0.06)break;}
      if(ult>=0)out[si]=+R.inv(0,ult*1000/L)[1].toFixed(4);}
    return out[0]===null&&out[1]===null?null:out;}catch(_e){return null;}}
function _atl624(){const S=TESTE470;if(S.atl624)return S.atl624;const T=THREE,W=128,H=256,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  g.fillStyle='rgb(176,176,176)';g.fillRect(0,0,W,H);
  for(let k=0;k<420;k++){const x=_h470(k*1.31,2.2,0.7)*W,l=Math.round(150+80*_h470(k*0.77,5.1,3.3)),w=0.6+1.2*_h470(k*2.9,1.7,8.1),dx=(_h470(k*4.1,0.3,1.9)-0.5)*6;g.strokeStyle='rgb('+l+','+l+','+l+')';g.lineWidth=w;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+dx,H*0.33,x-dx,H*0.66,x+dx*0.5,H);g.stroke();
    if(x<4){g.beginPath();g.moveTo(x+W,0);g.bezierCurveTo(x+W+dx,H*0.33,x+W-dx,H*0.66,x+W+dx*0.5,H);g.stroke();}if(x>W-4){g.beginPath();g.moveTo(x-W,0);g.bezierCurveTo(x-W+dx,H*0.33,x-W-dx,H*0.66,x-W+dx*0.5,H);g.stroke();}}
  /* punte sfrangiate: sotto, ogni colonna finisce a un'altezza sua (fino al 16 % della lunghezza) */
  const im=g.getImageData(0,0,W,H);for(let x=0;x<W;x++){const tip=Math.round(H*(0.02+0.14*(0.6*_n470(x*0.09,1.3,2.1)+0.4*_h470(x*0.61,4.4,0.2))));for(let y=H-tip;y<H;y++)im.data[(y*W+x)*4+3]=0;}g.putImageData(im,0,0);
  const t=new T.CanvasTexture(cv);t.flipY=false;t.wrapS=T.RepeatWrapping;t.wrapT=T.ClampToEdgeWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;S.atl624=t;S.cv624=cv;return t;}
function _matTenda624(mt){const S=TESTE470,T=THREE,gia=S.fatti.get(mt);if(!gia||!gia.sotto)return null;if(gia.tenda)return gia.tenda;const sotto=gia.sotto,c=sotto.clone();c.userData=Object.assign({},sotto.userData||{});
  const prima=sotto.onBeforeCompile,chiave=sotto.customProgramCacheKey?sotto.customProgramCacheKey():'';c.map=_atl624();if(c.color)c.color.set(0xffffff);c.vertexColors=true;c.alphaTest=0.5;c.transparent=false;c.side=T.DoubleSide;if('skinning' in c)c.skinning=false;if('morphTargets' in c)c.morphTargets=false;c.normalMap=null;
  c.onBeforeCompile=(sh,r)=>{try{if(prima)prima.call(sotto,sh,r);}catch(_e){}sh.uniforms.uK470={value:gia.K||new T.Vector3(1,1,1)};sh.uniforms.uResa470=sh.uniforms.uResa240||{value:new T.Vector3(1,1,1)};
    sh.fragmentShader='uniform vec3 uK470;\nuniform vec3 uResa470;\n'+sh.fragmentShader.replace('#include <color_fragment>','{vec4 t624=texture2D(map,vUv);diffuseColor.rgb=pow(t624.rgb,vec3(2.2))*uK470*uResa470;diffuseColor.a=t624.a;}\n#include <color_fragment>');};
  c.customProgramCacheKey=()=>chiave+'|t624';c.needsUpdate=true;gia.tenda=c;return c;}
function _tenda624(av,sm,U,lod){try{const S=TESTE470,T=THREE,M=U.mod;if(!sm.isSkinnedMesh||!sm.skeleton)return;const io=sm.skeleton.bones.findIndex(b=>/^head$/i.test(b.name));if(io<0)return;const osso=sm.skeleton.bones[io];
    osso.children.filter(c=>c.userData&&c.userData.tenda624).forEach(c=>{osso.remove(c);try{c.geometry.dispose();}catch(_e){}});
    if(!_v624()||!M||M.cls!=='F'||!U.rit)return;if(M.t624===undefined)M.t624=(M.R&&M.R.t624!==undefined)?M.R.t624:_lung624(M.R||U.rit);const t7=M.t624;if(!t7)return;
    const mt0=Array.isArray(sm.material)?sm.material.find(b=>b&&S.fatti.get(b)&&S.fatti.get(b).sotto):sm.material,mat=_matTenda624(mt0);if(!mat)return;
    const yMin=S.MENTO-0.05,ySx=Math.max(yMin,t7[0]===null?t7[1]:t7[0]),yDx=Math.max(yMin,t7[1]===null?t7[0]:t7[1]),yTop=S.CY+0.045/* dalla nuca alta: la tenda abbraccia il cranio e non fa scalino */;if(Math.min(ySx,yDx)>S.EY-0.01)return;
    /* inviluppo della chioma: per settore (48) e quota (5 mm) il raggio massimo dei vertici della testa intorno all'asse */
    const P=sm.geometry.attributes.position.array,NA0=48,Y0=1.44,DY=0.005,NB=Math.ceil((yTop+0.02-Y0)/DY),env=new Float32Array(NA0*NB);
    for(let i=0;i<P.length;i+=3){const y=P[i+1];if(y<Y0||y>=Y0+NB*DY)continue;const dx=P[i]-S.CX,dz=P[i+2]-S.CZ,r=Math.hypot(dx,dz);let a=Math.atan2(dx,dz);if(a<0)a+=6.2832;const ia=Math.min(NA0-1,Math.floor(a/6.2832*NA0)),iy=Math.floor((y-Y0)/DY),k=iy*NA0+ia;if(r>env[k])env[k]=r;}
    const rEnv=(a,y)=>{let ia=Math.floor(((a%6.2832)+6.2832)%6.2832/6.2832*NA0),best=0;const iy1=Math.min(NB-1,Math.floor((yTop-Y0)/DY)),iy0=Math.max(0,Math.floor((y-Y0)/DY));for(let iy=iy0;iy<=iy1;iy++)for(let d=-1;d<=1;d++){const v=env[iy*NA0+((ia+d)%NA0+NA0)%NA0];if(v>best)best=v;}return best;};
    const q=lod==='lod0'?[40,14]:(lod==='lod1'?[24,9]:[14,6]),NA=q[0],NY=q[1],aF=1.22/* ~70°: la tenda comincia accanto alla guancia, davanti all'orecchio */,pos=[],uv=[],col=[],ind=[],ca=U.rit.ca,cl=[_lin470(ca[0]),_lin470(ca[1]),_lin470(ca[2])];
    for(let ia=0;ia<=NA;ia++){const a=aF+(6.2832-2*aF)*ia/NA,sx=Math.sin(a),cz=Math.cos(a),w=sx>0?_ss470(-1,1,sx):_ss470(-1,1,sx),yE=ySx+(yDx-ySx)*_ss470(-0.9,0.9,sx);
      for(let j=0;j<=NY;j++){const t=j/NY,y=yTop+(yE-yTop)*t,r=(rEnv(a,y)+0.001+0.003*_ss470(0,0.35,t))*(1-0.07*_ss470(0.72,1,t))/* in alto aderisce, in fondo le punte rientrano come un caschetto */;pos.push(S.CX+sx*r,y,S.CZ+cz*r);uv.push(ia/NA*7,t);const lu=1.70*(0.88+0.24*_n470(a*3.1,0.7,1.9))*(1-0.18*t);col.push(cl[0]*lu,cl[1]*lu,cl[2]*lu);}}
    for(let ia=0;ia<NA;ia++)for(let j=0;j<NY;j++){const a0=ia*(NY+1)+j,b0=a0+NY+1;ind.push(a0,a0+1,b0,a0+1,b0+1,b0);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));g.setAttribute('color',new T.BufferAttribute(new Float32Array(col),3));g.setIndex(ind);g.computeVertexNormals();g.computeBoundingSphere();
    const me=new T.Mesh(g,mat);me.userData.tenda624={lod,tri:NA*NY*2,y:[+ySx.toFixed(4),+yDx.toFixed(4)]};me.frustumCulled=false;me.matrixAutoUpdate=false;me.matrix.copy(sm.skeleton.boneInverses[io]);osso.add(me);U.tenda=me.userData.tenda624;}catch(_e){try{window.__CPM_ERR470=String(_e&&_e.stack||_e);}catch(_e2){}}}
/* testa470(corpo, figurina, opzioni): figurina = {n, file, p} (aspettoFigurina225) oppure {n, file, p} dato a mano (banco). Asincrona. */
function testa470(av,fig,opz){try{if(!av||!fig||typeof THREE==='undefined'||typeof document==='undefined')return false;const n=typeof fig==='object'?fig.n:fig;if(n==null)return false;
    const gia=av.userData.testa470;if(gia&&gia.n===n){_veste470(av);return true;}
    const U=_nasc508(av.userData,'testa470',{n,pelle:(opz&&opz.pelle)||(typeof fig==='object'&&fig.p)||null,tex:null,mod:null,rit:null}),file=(()=>{/* [giro 511] unione 502+508: la voce e' NON enumerabile (508, C1) e la testa non si serializza comunque (502, toJSON): due difese, la stessa causa */
      /* [giro 502] la testa NON si serializza: three.js clona un corpo copiando userData con JSON, e la testa e' circolare (R.mod.R). Misurato in
         partita: col corpo gia' vestito ogni SkeletonUtils.clone falliva, _passoNaturale7 (src/12) non memorizzava la cadenza e riclonava il corpo
         A OGNI FOTOGRAMMA (80 % della CPU dell'ingresso, fotogrammi da 0,2 a 1,5 s). Il clone ora riesce e nasce senza testa. */
      if(_v502())try{Object.defineProperty(U,'toJSON',{value:()=>undefined,enumerable:false});}catch(_e){}return null;})()||(typeof fig==='object'&&fig.file)||(opz&&opz.file);if(!file)return false;try{Object.defineProperty(U,'fig520',{value:{fig,opz:opz||null},writable:true,configurable:true,enumerable:false});}catch(_e520){}/* [giro 520] per ricuocere una testa persa (difesa520) */
    /* [giro 496] UNA FIGURINA ALLA VOLTA (_turno496): lettura del ritratto + cottura in fila. In parallelo le 22 letture restavano vive insieme
       in attesa della cottura (heap misurato 350 MB contro 140): ora ce n'e' una sola viva, come quando la cottura era immediata. */
    const tc502=_ora502();/* [giro 502] testimone dei tempi per corpo (solo se la sonda ha creato window.__CPM_T502) */
    const coda502=()=>_turno496(fatto=>{const tj502=_ora502();_prep470(()=>{const S=TESTE470,riga=S.dati.t[n+''];if(!riga||av.userData.testa470!==U){fatto();return;}
      _disco502(n,riga,U.pelle,()=>_leggi470(n,file,riga,U.pelle,R=>{if(av.userData.testa470!==U){fatto();return;}try{U.rit=R;if(!R.mod)R.mod=_modello470(R);U.mod=R.mod;_lru496(n,R);
          /* [giro 496] la cottura va in coda e a fette (_cotto496): chi chiede la stessa figurina mentre cuoce aspetta la stessa trama */
          const fine0=()=>{if(av.userData.testa470!==U||!R.tex)return;try{U.tex=R.tex;const tv=_ora502();_veste470(av);U.pronta=true;try{const W=window.__CPM_T502;if(W)W.push([Math.round(tc502),Math.round(tj502-tc502),Math.round(tv-tc502),Math.round(_ora502()-tv),n,R.disco502?1:0]);}catch(_e){}}catch(e){try{window.__CPM_ERR470=String(e&&e.stack||e);}catch(_e){}}},fine=()=>_quando508(fine0);/* [giro 508] la testa pronta si indossa fuori dalle fasi lente (nuova trama e nuovo programma al primo disegno) */
          if(R.tex){fine();fatto();return;}if(R.cuoce){R.cuoce.push(fine);fatto();return;}R.cuoce=[fine];
          _cotto496(R.mod,U.pelle,c=>{_tex502(R,c);const q=R.cuoce;R.cuoce=null;(q||[]).forEach(f=>{try{f();}catch(_e){}});fatto();_salva502(R,U.pelle);});
        }catch(e){try{window.__CPM_ERR470=String(e&&e.stack||e);}catch(_e){}fatto();}}));});});
    if(!_subito502(av,U,n,tc502,coda502))coda502();
    return true;}catch(_e){return false;}}
function via470(av){try{if(!av)return;const L=[];av.traverse(o=>{if(o.userData&&(o.userData.nodo470||o.userData.ricci478||o.userData.tenda624))L.push(o);});L.forEach(o=>o.parent&&o.parent.remove(o));delete av.userData.testa470;
    av.traverse(m=>{if(!m.isMesh||!m.material)return;if(m.userData.geo0_470){m.geometry=m.userData.geo0_470;delete m.userData.chioma470;}const f=b=>{const g=b&&TESTE470.fatti.get(b);return (g&&g.sotto)||b;};m.material=Array.isArray(m.material)?m.material.map(f):f(m.material);});}catch(_e){}}
/* [giro 508 · memoria-275] LE CACHE DELLE TESTE NON TENGONO IN VITA LA PARTITA FINITA. Misurato (memoria-275 + istantanea dell'heap,
   teste accese 223): all'avvio della 2ª partita 2 scene, 3 renderer, corpi animati 869→1846; con __CPM_NO_TESTE496 1 scena. Due catene:
   TESTE470.rit[k].q → chiusure dei corpi (corretta in _leggi470) e TESTE470.geo[lod] → attributo → buffer WebGL del contesto vecchio →
   tela → suoi ascoltatori → scena. Stessa classe dei giri 53/276: cio' che sopravvive alla partita e fu caricato dal suo renderer va
   liberato allo smontaggio (il 'dispose' toglie l'aggancio; geometria, immagine e dati restano, il renderer dopo li ricarica al primo uso).
   Chiamato dal passo 2 dello smontaggio rimandato (giro 219, src/12): mai dentro il clic. Rosso __CPM_NO_G508. */
function rilascia470(){_V520=null;/* [giro 520] il testimone non tiene in vita il renderer della partita finita */try{if(typeof window!=='undefined'&&window.__CPM_NO_G508)return 0;const S=TESTE470;let n=0;const via=o=>{try{if(o&&(o.isBufferGeometry||o.isTexture)){o.dispose();n++;}}catch(_e){}};
  Object.keys(S.geo).forEach(k=>via(S.geo[k]));Object.keys(S.rit).forEach(k=>{const R=S.rit[k];if(R){via(R.tex);via(R.mk496);}});via(S.atl478);via(S.atl624);
  /* [giro 511] anche la pre-cottura del 502: i corpi della partita finita in attesa di una testa in pre-cottura (_PRE502.attese) sono chiusure che tengono il corpo → la scena. Allo smontaggio non c'e' piu' nessuno da vestire */
  try{if(typeof _PRE502!=='undefined'){Object.keys(_PRE502.attese).forEach(k=>delete _PRE502.attese[k]);}}catch(_e){}
  return n;}catch(_e){return 0;}}
function _tex502(R,c){try{if(c){const t=new THREE.CanvasTexture(c.cv);t.flipY=false;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;R.tex=t;R.cotta={cov8:c.cov8,den8:c.den8,cv:(typeof window!=='undefined'&&window.__LAB_TIENI470)?c.cv:null,lato:c.lato,bc:c.bc,bMento:c.bMento};R.d=R.val=R.cap=R.bg=R.ps=R.val2=R.volto=null;/* il ritratto letto non serve piu': resta la copertura (262 KB) */try{if(R.lib&&!(typeof window!=='undefined'&&(window.__CPM_NO_RITB||window.__LAB_TIENI470))){R.lib();R.lib=null;}}catch(_e){}}}catch(e){try{window.__CPM_ERR470=String(e&&e.stack||e);}catch(_e){}}}
/* [giro 502 · PO-713] LE TESTE PRONTE PRIMA DEL FISCHIO (decisione PO 01/12: «Preparale prima della partita»). Misurato nel 496: le teste si
   cuocevano a fette DURANTE la partita e arrivavano tutte ~80-95 s dopo l'ingresso in campo (banco); nel frattempo i giocatori avevano la testa
   di prima. Tre cose:
     1) preparaTeste502(nomi): la partita, appena aperta (scheda del prepartita, formazioni: il gioco e' fermo), mette in fila lettura e cottura
        dei 22 in campo + l'eroe, SENZA corpo. Quando i corpi nascono trovano la figurina gia' cotta (S.rit) e la indossano subito.
     2) la LETTURA del ritratto (_leggi470) era il blocco piu' lungo rimasto (240-625 ms in un colpo): ora e' un generatore che cede fra un passo
        e l'altro (_fette502), stesse istruzioni nello stesso ordine.
     3) MEMORIA SU DISCO (IndexedDB 'cpm-teste502', mai nel salvataggio): l'esito della cottura (trama PNG, copertura e densita' della chioma,
        posizioni della chioma per livello, pochi numeri) si ricorda fra una partita e l'altra e fra una sessione e l'altra: compagni e
        campionato si ripetono. La chiave porta la FIRMA del codice che produce la testa (testo delle funzioni + interruttori + riga del
        catalogo + carnagione): cambiato il codice, la testa si ricuoce da sola. Tetto 120 teste, ~460 KB l'una (~55 MB): le meno usate di recente escono.
   Ritirata: window.__CPM_NO_G502 (= giro 496: niente pre-cottura, lettura in un colpo, niente disco). Solo il disco: window.__CPM_NO_DISCO502.
   Sul banco (?cpmtest=1) il disco e' SPENTO salvo window.__CPM_DISCO502=1: le sonde che misurano la cottura vera non devono trovare teste
   cotte da un giro precedente nello stesso contesto. */
/* [giro 502 · PO-713] CAPELLI LISCI «A CASCO» (decisione PO 01/12: «Sì, un giro sui capelli»). Misurato (misura-496-capelli.mjs, grana = energia
   fine/grossa nella fascia della chioma vista di fronte): 249·439·560·631 resi 0,33-0,42 volte la figurina. Attribuito: a proiezione del ritratto
   spenta la fascia risponde ai fili cotti; accesa no → la fascia «a casco» E' il ritratto proiettato, che a 512 px su tutta la testa perde i fili.
   Rimedio (_k502, nella cottura): sul COLORE FINALE dei texel di chioma piena DOVE COMANDA IL RITRATTO PROIETTATO (peso wfr 0,05-0,5), solo
   classi lisce S/D/W, fili lungo il verso dei capelli (rumore a 70 e 140 cicli attorno alla rosa, allungato 6x lungo il verso), contrasto 0,5
   scalato con la grana del RITRATTO stesso ((grana/1,4)^1,5: segue la figurina), leggermente verso lo scuro (-0,25). Guardato da vicino: fili
   anche su lati e nuca (dove il 496 ha gia' i suoi) o piu' fini (110/230 cicli: piu' fini del texel) davano righe «a venature/tigrate» ben
   piu' dure della figurina; per questo lati e nuca restano quelli del 496. Esclusi, misurati: ritratto liscio
   (grana < ~1: rasati corti, 29), capelli vicini alla pelle (distanza RGB < 120-160: biondi e brizzolati, 32 e 773: bordo seghettato in
   teste-470 D2), bordo della chioma (copertura media su 12 mm < 0,6-0,95). Rosso: window.__CPM_NO_G502 (con tutto il giro) o solo questo,
   window.__CPM_X502 contenente 'C'. */
/* la GRANA del ritratto nella fascia della chioma vista di fronte (dalla cima della sagoma a 1/3 della strada verso gli occhi, colonne ±0,6
   distanze fra le iridi): energia fine (sotto 0,04 iod) / energia grossa (0,04-0,14 iod). E' la stessa misura di misura-496-capelli.mjs, fatta sul
   ritratto da 512 px che il gioco legge. */
function _grana502(lum,bg,L,riga){try{const o=riga[0],k=L/1000,iod=(o[1]-o[0])*k,cx=(o[0]+o[1])/2*k,ey=o[2]*k,half=0.6*iod;let top=-1;
  for(let y=0;y<L&&top<0;y++)for(let x=Math.round(cx-half);x<=Math.round(cx+half);x++){if(x<0||x>=L)continue;if(!bg[y*L+x]){top=y;break;}}
  if(top<0)return null;const y0=top+2,y1=Math.round(top+(ey-top)/3),x0=Math.max(0,Math.round(cx-half)),x1=Math.min(L-1,Math.round(cx+half)),w=x1-x0+1,h=y1-y0;if(h<6||w<6)return null;
  const Lg=new Float32Array(w*h),ok=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y+y0)*L+x+x0;Lg[y*w+x]=lum[i];ok[y*w+x]=bg[i]?0:1;}
  const box=(A,r)=>{const B=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let sm=0,n=0;for(let b=Math.max(0,y-r);b<=Math.min(h-1,y+r);b++)for(let a=Math.max(0,x-r);a<=Math.min(w-1,x+r);a++)if(ok[b*w+a]){sm+=A[b*w+a];n++;}B[y*w+x]=n?sm/n:0;}return B;};
  const r1=Math.max(1,Math.round(0.04*iod)),r2=Math.max(r1+1,Math.round(0.14*iod)),B1=box(Lg,r1),B2=box(B1,r2);let f=0,c=0,n=0;
  for(let y=r2;y<h-r2;y++)for(let x=r2;x<w-r2;x++){const j=y*w+x;if(!ok[j])continue;f+=Math.abs(Lg[j]-B1[j]);c+=Math.abs(B1[j]-B2[j]);n++;}return n>50?f/Math.max(1e-6,c):null;}catch(_e){return null;}}
function _v502c(){return _v502()&&_v496()&&_v493()&&!_x502('C');}/* sopra la catena 474→496: il rosso di ogni giro precedente resta quello di prima (teste-488 E6: i fili scuri sul grigio da dietro passavano per «pepe») */
function _k502(M){try{if(!_v502c()||!M||!(M.cls==='S'||M.cls==='D'||M.cls==='W'))return null;let K={a:0.5,f1:70,f2:140,e:6,c:1,s:0.05,g0:1.4,p:1.5,d0:0.6,d1:0.95,k0:120,k1:160,q0:0.9,q1:1.1,b:0.25,w0:0.05,w1:0.5,wb:0};try{const w=typeof window!=='undefined'&&window.__CPM_K502;if(w&&typeof _CPM_TEST!=='undefined'&&_CPM_TEST||w&&typeof window!=='undefined'&&window.LAB)K=Object.assign({},K,w);}catch(_e){}try{if(typeof window!=='undefined'&&window.__CPM_GR502)window.__CPM_GR502[M.R.n]=M.R.gr502;}catch(_e){}if(K.g0>0&&M.R&&M.R.gr502>0)K.a=K.a*Math.min(1.8,Math.max(0.5,Math.pow(M.R.gr502/K.g0,K.p)))*_ss470(K.q0,K.q1,M.R.gr502);/* ritratto liscio (grana < ~1: rasati corti come 29) → niente fili: e' la figurina a dirlo */
  else if(K.g0>0)K.a=0;
  /* capelli vicini alla pelle (biondi, brizzolati): i fili spostano i pixel verso la pelle e il bordo diventa seghettato (teste-470 D2: 32 da 0,11 a 2,76 mm) → contrasto ridotto */
  try{const ca=M.R.ca,pe=M.R.pe;if(K.k1>0&&ca&&pe){const dd=Math.hypot(ca[0]-pe[0],ca[1]-pe[1],ca[2]-pe[2]);K.kc=+dd.toFixed(1);K.a*=_ss470(K.k0,K.k1,dd);}}catch(_e){}return K;}catch(_e){return null;}}
function _v502(){const M=_VM496;if(M&&M.v502!==undefined)return M.v502;let r=true;try{r=!(typeof window!=='undefined'&&window.__CPM_NO_G502);}catch(_e){}if(M)M.v502=r;return r;}
function _ora502(){return typeof performance!=='undefined'?performance.now():Date.now();}
const _LET502={fette:0,msMax:0,ms:0};
function _x502(k){try{return typeof window!=='undefined'&&typeof window.__CPM_X502==='string'&&window.__CPM_X502.indexOf(k)>=0;}catch(_e){return false;}}/* solo banco: F = lettura in un colpo, D = niente disco */
function _fette502(gf){return new Promise((ok,ko)=>{if(!_v502()||_x502('F')){try{const g=gf();let r=g.next();while(!r.done)r=g.next();ok(r.value);}catch(e){ko(e);}return;}
  const g=gf();let ip=0;const passo=()=>{const t0=_ora502();let r=null,fine=false;try{for(;;){const a=_ora502();r=g.next();const d=_ora502()-a;if(d>_LET502.msMax)_LET502.msMax=d;{const SG=_LET502.seg||(_LET502.seg=[]);if(!(SG[ip]>=d))SG[ip]=+d.toFixed(1);ip++;}if(r.done){fine=true;break;}if(_ora502()-t0>Math.max(8,_fetta534()))break;}}catch(e){ko(e);return;}
    const d=_ora502()-t0;_LET502.fette++;_LET502.ms+=d;try{if(typeof window!=='undefined')window.__CPM_LETTURA502={fette:_LET502.fette,ms:Math.round(_LET502.ms),msMax:+_LET502.msMax.toFixed(1),passi:_LET502.seg||null};}catch(_e){}
    if(fine)ok(r.value);else _dopo496(passo);};_dopo496(passo);});}
/* ---- disco ---- */
const _DB502={db:null,stato:0,att:[],firma:null,CAP:120,letti:0,trovati:0,scritti:0,byte:0,msLettura:[]};
function _disco502ok(){try{if(!_v502()||typeof window==='undefined'||window.__CPM_NO_DISCO502||_x502('D'))return false;if(typeof indexedDB==='undefined'||typeof CompressionStream==='undefined'||typeof DecompressionStream==='undefined'||typeof createImageBitmap==='undefined')return false;
  if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&!window.__CPM_DISCO502)return false;return true;}catch(_e){return false;}}
function _apri502(poi){const D=_DB502;if(D.stato===2){poi(D.db);return;}if(D.stato===3){poi(null);return;}D.att.push(poi);if(D.stato===1)return;D.stato=1;
  const chiudi=db=>{D.db=db;D.stato=db?2:3;const q=D.att;D.att=[];q.forEach(f=>{try{f(db);}catch(_e){}});};
  try{const rq=indexedDB.open('cpm-teste502',1);rq.onupgradeneeded=()=>{try{const db=rq.result;if(!db.objectStoreNames.contains('teste')){const st=db.createObjectStore('teste',{keyPath:'k'});st.createIndex('t','t');}}catch(_e){}};
    rq.onsuccess=()=>chiudi(rq.result);rq.onerror=()=>chiudi(null);rq.onblocked=()=>chiudi(null);}catch(_e){chiudi(null);}}
function _h502(str){let h=0x811c9dc5;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}return (h>>>0).toString(36);}
/* la firma: il testo delle funzioni che fanno la testa (cambiato il codice, cambia la chiave) + gli interruttori del banco */
function _firma502(){const D=_DB502;if(D.firma)return D.firma;let t='';try{[_leggi470,_capelli474g,_grana502,_k502,_modello470,_cuoci470g,_pos502x,_neutro474,_forma491,_atlante470,_zona470,_zona474,_ciocche474,_flusso474,_fili474,_n470,_salda470,_tex502,_naso507,_att507,_k507,_lati507,_k667].forEach(f=>{t+=String(f);});}catch(_e){t+='?';}
  const fl=[_v474(),_v478(),_v488(),_v491(),_v493(),_v496(),_v496x('C'),_v496x('R'),typeof _v502c==='function'?_v502c():'-',_v507(),_v589(),_v597(),_v624(),_v667(),_v685()].map(x=>x?1:0).join('');let x='';try{x=String(window.__CPM_X496||'')+'|'+String(window.__CPM_X493||'')+'|'+String(window.__CPM_X507||'')+'|'+JSON.stringify(window.__CPM_K507||null);}catch(_e){}
  D.firma=_h502(t)+'.'+t.length.toString(36)+'.'+fl+'.'+_h502(x);return D.firma;}
function _chiave502(n,riga,pelle){const S=TESTE470,k=n+'';let ex='';try{ex=JSON.stringify([riga,S.volti&&S.volti[k],S.visi&&S.visi[k],S.visi493&&S.visi493[k]]);}catch(_e){}return k+'|'+_firma502()+'|'+(pelle||'')+'|'+_h502(ex);}
async function _zip502(parti){const tot=parti.reduce((s,a)=>s+a.byteLength,0),u=new Uint8Array(tot);let o=0;for(const a of parti){u.set(new Uint8Array(a.buffer,a.byteOffset,a.byteLength),o);o+=a.byteLength;}
  return await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('gzip'))).blob();}
async function _unzip502(b){return new Uint8Array(await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());}
/* lettura: se la testa e' gia' in memoria o il disco non c'e', poi() subito; se c'e' sul disco la mette in S.rit (pronta, con la trama) e poi() */
function _disco502(n,riga,pelle,poi){const S=TESTE470,k=n+'';let chiamato=false;const via=()=>{if(chiamato)return;chiamato=true;poi();};
  if(S.rit[k]||!_disco502ok()){via();return;}const t0=_ora502();
  _apri502(db=>{if(!db||S.rit[k]){via();return;}let ch='';try{ch=_chiave502(n,riga,pelle);}catch(_e){via();return;}_DB502.letti++;
    try{const tx=db.transaction('teste','readonly'),rq=tx.objectStore('teste').get(ch);rq.onerror=()=>via();rq.onsuccess=()=>{const v=rq.result;if(!v||S.rit[k]){via();return;}
      (async()=>{const bm=await createImageBitmap(v.png),u=await _unzip502(v.bin),m=v.meta,NN=S.S*S.S,cv=document.createElement('canvas');cv.width=bm.width;cv.height=bm.height;cv.getContext('2d').drawImage(bm,0,0);try{bm.close();}catch(_e){}
        if(S.rit[k]){via();return;}let o=0;const cov8=u.slice(o,o+NN);o+=NN;let den8=null;if(m.den){den8=u.slice(o,o+NN);o+=NN;}const pos502={};
        for(const l of ['lod0','lod1','lod2']){const nb=m.pos[l];if(!nb)continue;const f=new Float32Array(u.buffer.slice(o,o+nb*4));o+=nb*4;pos502[l]={pos:f,mosso:m.mosso[l]};}
        const R={ok:true,n,L:S.RL,pe:m.pe,ca:m.ca,riga,lim:m.lim?true:null,disco502:true,q:[]};R.cotta={cov8,den8,cv:null,lato:m.lato,bc:m.bc,bMento:m.bMento};
        R.mod={R,cls:m.cls,clsCat:m.clsCat,V:m.V,tm:m.tm,passo:m.passo,pos502};if(m.k496!=null)R.mod.k496=m.k496;if(m.tLati!=null)R.mod.tLati=m.tLati;if(m.t624!==undefined)R.mod.t624=m.t624;
        const t=new THREE.CanvasTexture(cv);t.flipY=false;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;R.tex=t;
        S.rit[k]=R;_lru496(n,R);_DB502.trovati++;_DB502.msLettura.push(Math.round(_ora502()-t0));try{const w=db.transaction('teste','readwrite');w.objectStore('teste').put(Object.assign({},v,{t:Date.now()}));}catch(_e){}
        _testim502();via();})().catch(e=>{try{window.__CPM_ERR502=String(e&&e.stack||e);}catch(_e){}via();});};}catch(_e){via();}});}
/* scrittura: dopo la cottura, a filo principale libero (la codifica PNG e la compressione non stanno sul filo principale) */
function _salva502(R,pelle){try{if(!R||!R.tex||!R.mod||R.disco502||!_disco502ok()||!R.riga)return;const S=TESTE470,M=R.mod,n=R.n;let lv=0;const L3=['lod0','lod1','lod2'];
  const tutti=()=>{if(++lv<3)return;try{if(!M.pos502||!L3.every(l=>M.pos502[l]))return;const ch=_chiave502(n,S.dati.t[n+''],pelle);const cv=R.tex.image;if(!cv||!cv.toBlob)return;
    cv.toBlob(png=>{(async()=>{if(!png)return;const NN=S.S*S.S,parti=[R.cotta.cov8];if(R.cotta.den8)parti.push(R.cotta.den8);const pos={},mosso={};for(const l of L3){parti.push(M.pos502[l].pos);pos[l]=M.pos502[l].pos.length;mosso[l]=M.pos502[l].mosso;}
      const bin=await _zip502(parti);const meta={pe:R.pe,ca:R.ca,lim:!!R.lim,lato:R.cotta.lato,bc:R.cotta.bc,bMento:R.cotta.bMento,cls:M.cls,clsCat:M.clsCat,V:M.V,tm:M.tm,passo:M.passo,k496:M.k496==null?null:M.k496,tLati:M.tLati==null?null:M.tLati,t624:M.t624!==undefined?M.t624:(M.R&&M.R.t624!==undefined?M.R.t624:null),den:!!R.cotta.den8,pos,mosso};
      _apri502(db=>{if(!db)return;try{const tx=db.transaction('teste','readwrite'),st=tx.objectStore('teste');st.put({k:ch,n,t:Date.now(),png,bin,meta});_DB502.scritti++;_DB502.byte+=png.size+bin.size;
        const cr=st.count();cr.onsuccess=()=>{let via=cr.result-_DB502.CAP;if(via<=0)return;const cu=st.index('t').openCursor();cu.onsuccess=()=>{const c=cu.result;if(!c||via<=0)return;c.delete();via--;c.continue();};};
        tx.oncomplete=()=>_testim502();}catch(_e){}});})().catch(e=>{try{window.__CPM_ERR502=String(e&&e.stack||e);}catch(_e){}});},'image/png');}catch(e){try{window.__CPM_ERR502=String(e&&e.stack||e);}catch(_e){}}};
  /* un livello per compito: tutti e tre insieme facevano un compito da ~80 ms nelle schermate d'attesa */
  const uno=i=>{if(i>=3)return;_geo470(L3[i],g=>{try{_pos502(g,M);}catch(_e){}tutti();_dopo496(()=>uno(i+1));});};uno(0);}catch(e){try{window.__CPM_ERR502=String(e&&e.stack||e);}catch(_e){}}}
function _testim502(){try{if(typeof window==='undefined')return;const D=_DB502;window.__CPM_DISCO502S={letti:D.letti,trovati:D.trovati,scritti:D.scritti,kb:Math.round(D.byte/1024),msLettura:D.msLettura.slice(-30)};}catch(_e){}}
/* ---- pre-cottura ---- */
/* [giro 502] IL CORPO NON ASPETTA LA FILA. Misurato col telefono simulato (CPU x4): all'ingresso in campo le 7 teste gia' cotte non si
   vedevano (0/66) perche' i 66 lavori dei corpi stavano in fila DIETRO alle 14 pre-cotture ancora da fare (~5 s l'una). Ora: testa gia' cotta
   → il corpo la indossa in un compito suo, senza fila; testa in pre-cottura → il corpo aspetta QUELLA e la indossa appena e' pronta; altrimenti la fila. */
function _indossa502(av,U,R,tc){if(av.userData.testa470!==U)return;try{U.rit=R;if(!R.mod)R.mod=_modello470(R);U.mod=R.mod;_lru496(U.n,R);U.tex=R.tex;const tv=_ora502();_veste470(av);U.pronta=true;try{const W=window.__CPM_T502;if(W)W.push([Math.round(tc),-1,Math.round(tv-tc),Math.round(_ora502()-tv),U.n,R.disco502?1:0]);}catch(_e){}}catch(e){try{window.__CPM_ERR470=String(e&&e.stack||e);}catch(_e){}}}
function _subito502(av,U,n,tc,coda){try{if(!_v502())return false;const S=TESTE470,k=n+'',pronta=R=>S.stato===2&&R&&R.ok&&R.tex;
  const lavoro=fatto=>{const R=S.rit[k];if(pronta(R)){_indossa502(av,U,R,tc);fatto();}else{fatto();if(av.userData.testa470===U)coda();}};
  /* vestire una testa gia' cotta non passa dalla fila (che resta occupata per tutta una lettura+cottura: ~5 s col telefono simulato): un compito suo */
  if(pronta(S.rit[k])){_dopo496(()=>lavoro(()=>{}));return true;}
  if(_PRE502.stato[k]==='coda'){(_PRE502.attese[k]=_PRE502.attese[k]||[]).push(()=>{if(av.userData.testa470===U)_dopo496(()=>lavoro(()=>{}));});return true;}
  return false;}catch(_e){return false;}}

const _PRE502={attese:{},stato:{},chiesti:0,pronti:0,disco:0,memoria:0,cotti:0,t0:0,tFine:0};
function _corpiCg502(){try{if(window.__CPM_GLB===false)return false;try{if(localStorage.getItem('cpm-glb')==='0'||/[?&]glb=0\b/.test((window.location&&window.location.search)||''))return false;}catch(_e){}
  return typeof _hyperQ23==='function'&&_hyperQ23()==='cgtrader-highlight-optimized';}catch(_e){return false;}}
/* [giro 553 · PO-699 «anche il mister ha la sua figurina!»] LO STAFF DELLA PANCHINA DALLA FIGURINA «MISTER». casa = nome del mister della
   partita (la chiave di NpcFaceCoach: la figurina che il giocatore vede), osp = chiave del club avversario; i vice «vice/»+chiave. Una
   persona, una faccia: chi trova il volto gia' preso passa al successivo del gruppo (salto di voltoId23, come Figurina sullo schermo).
   Corporatura dallo stesso seme del ritiro ('mister/'+nome, giro 489); statura dal seme del nome, 1,70-1,86 (la figurina del mister non
   la stampa). Pura: stesse chiavi, stesso staff (panchina, premiazione, pre-cottura del prepartita). */
function staff553(casa,osp){try{if(typeof aspettoFigurina225!=='function'||typeof voltoId23!=='function'||typeof VOLTI23==='undefined'||!VOLTI23.idx)return null;
  const c=String(casa||'mister'),o=String(osp||'mister/ospiti'),usati=new Set(),out={};
  [['casaM',c],['ospM',o],['casaV','vice/'+c],['ospV','vice/'+o]].forEach(([k,ch])=>{let z=0,n=voltoId23('mister',ch,0);while(n!=null&&usati.has(n)&&z<24){z++;n=voltoId23('mister',ch,z);}
    const fg=n!=null?aspettoFigurina225(ch,'mister',z):null;if(!fg)return;usati.add(fg.n);const sl=(typeof _slugVolto==='function')?_slugVolto(ch):ch;
    const ap=Object.assign({},appearanceFromSeed(hashStr('mister/'+sl)),fg.hair?{hair:fg.hair}:null,{_fig240:fg});
    out[k]={chiave:ch,fg,ap,z,h:+(1.70+(hashStr('statura553/'+sl)%17)/100).toFixed(2)};});
  return Object.keys(out).length?out:null;}catch(_e){return null;}}
function chiaveOspiti553(club){const c=club||{};return 'mister/'+(c.id||c.n||'ospiti');}
/* [giro 860 · PO-1087] il padre del figlio d'arte in tribuna nel 3D: la sua figurina e' il volto che aveva da eroe (famiglia.padre.voltoEroe,
   chiave «volto-N» di tipo «padre»); senza volto salvato (salvataggi vecchi) il primo candidato del suo aspetto, come per l'eroe (chiave
   «avatar-N»). Statura dal seme del nome (1,74-1,86), come lo staff. Rosso __CPM_NO_G860 = nessun padre nel 3D. */
function figurinaPadre860(pd){try{if(!pd||!pd.nome||(typeof window!=='undefined'&&window.__CPM_NO_G860)||typeof aspettoFigurina225!=='function')return null;
  const v=pd.voltoEroe!=null&&isFinite(+pd.voltoEroe)?('volto-'+(+pd.voltoEroe)):null,ch=v||('avatar-'+(pd.avatarId|0)),tipo=v?'padre':'giocatore';
  const fg=aspettoFigurina225(ch,tipo);if(!fg)return null;const sl=(typeof _slugVolto==='function')?_slugVolto(pd.nome):String(pd.nome);
  const ap=Object.assign({},appearanceFromSeed(hashStr('padre860/'+sl)),fg.hair?{hair:fg.hair}:null,{_fig240:fg});
  return {nome:pd.nome,chiave:ch,tipo,fg,ap,h:+(1.74+(hashStr('statura860/'+sl)%13)/100).toFixed(2)};}catch(_e){return null;}}
function preparaTeste502(nomi){try{if(!_v502()||typeof window==='undefined'||window.__CPM_NO_PRE502||!_g470()||typeof THREE==='undefined'||typeof document==='undefined')return null;if(!_corpiCg502()||typeof _g240!=='function'||!_g240())return null;
  const P=_PRE502,L=[];(nomi||[]).forEach(x=>{if(x&&typeof x==='object'){if(x.n!=null&&x.file&&!L.some(y=>y&&typeof y==='object'&&y.n===x.n))L.push(x);return;}/* [giro 553] una figurina gia' risolta (lo staff della panchina: figurine «mister») */const s=String(x||'').trim();if(s&&L.indexOf(s)<0)L.push(s);});if(!L.length)return P;
  const testim=()=>{try{window.__CPM_PRE502={chiesti:P.chiesti,pronti:P.pronti,disco:P.disco,memoria:P.memoria,cotti:P.cotti,msDaInizio:P.t0?Math.round(_ora502()-P.t0):0,msTutte:P.tFine?Math.round(P.tFine-P.t0):null,avvio:Math.round(P.t0)};}catch(_e){}};
  const vai=()=>{L.forEach(nome=>{const fg=(nome&&typeof nome==='object')?nome:aspettoFigurina225(nome);if(!fg||!fg.file)return;const k=fg.n+'';if(P.stato[k])return;P.stato[k]='coda';P.chiesti++;if(!P.t0)P.t0=_ora502();P.tFine=0;testim();
      const chiudi=(st,fatto)=>{P.stato[k]=st;{const A=P.attese[k];if(A){delete P.attese[k];A.forEach(f=>{try{f();}catch(_e){}});}}/* i corpi che aspettavano questa testa passano davanti */if(st!=='senza'){P.pronti++;if(st==='disco')P.disco++;else if(st==='memoria')P.memoria++;else P.cotti++;}if(P.pronti>=P.chiesti)P.tFine=_ora502();testim();fatto();};
      _turno496(fatto=>{_prep470(()=>{const S=TESTE470,riga=S.dati&&S.dati.t[k];if(!riga){chiudi('senza',fatto);return;}const R0=S.rit[k];if(R0&&R0.ok&&R0.tex){_lru496(fg.n,R0);chiudi('memoria',fatto);return;}
        _disco502(fg.n,riga,fg.p,()=>{const R1=S.rit[k];if(R1&&R1.ok&&R1.tex){chiudi(R1.disco502?'disco':'memoria',fatto);return;}
          _leggi470(fg.n,fg.file,riga,fg.p,R=>{try{if(!R.mod)R.mod=_modello470(R);_lru496(fg.n,R);if(R.tex){chiudi('memoria',fatto);return;}if(R.cuoce){R.cuoce.push(()=>{});chiudi('cotta',fatto);return;}R.cuoce=[];
              _cotto496(R.mod,fg.p,c=>{_tex502(R,c);const q=R.cuoce;R.cuoce=null;(q||[]).forEach(f=>{try{f();}catch(_e){}});chiudi('cotta',fatto);_salva502(R,fg.p);});}catch(e){try{window.__CPM_ERR470=String(e&&e.stack||e);}catch(_e){}chiudi('senza',fatto);}});});});});});};
  if(typeof VOLTI23!=='undefined'&&VOLTI23.idx)vai();else if(typeof voltiPronti225==='function')voltiPronti225(8000).then(vai);return P;}catch(_e){return null;}}

/* [giro 520 · PO-736] DIFESA DELLE TESTE + TESTIMONE SUL DISPOSITIVO (decisione PO 03/12 «Difesa nel codice + testimone»).
   Sul banco il volto nero della foto 226 non si riproduce (rapporto 515): questa e' una DIFESA, non una cura dimostrata.
   1) INTERRUTTORI DA INDIRIZZO per l'attribuzione sul telefono, letti una volta al caricamento e MAI salvati:
      ?no508=M2,C1,C2 (anche uno solo: ?no508=M2) → __CPM_NO_G508 (M2, rilascio delle cache) · __CPM_NO_G508C (C1, testa non enumerabile)
      · __CPM_NO_G508B (C2, teste nelle fasi lente); ?teste=0 → __CPM_NO_TESTE496 (testa nativa del pacchetto); ?no520=1 → __CPM_NO_G520.
   2) AUTODIFESA (difesa520, chiamata dal ciclo della partita ogni ~1,5 s): una testa la cui trama e' persa — tela sorgente a 0×0, tela 2D
      col contesto perso, tela VUOTA (campione 8×8 tutto a zero, 3 trame per giro a rotazione) — si toglie (testa nativa, mai nera) e si
      ricuoce da capo (la cache di quella figurina si butta: la memoria su disco 502 o la cottura la rifanno). Una trama del renderer che la
      scheda grafica non riconosce piu' (gl.isTexture falso) si ricarica (dispose: three la ricarica al disegno dopo). Atlante dei ricci perso:
      si ridisegna. Al massimo 2 ricotture per figurina, poi resta la testa nativa. Rosso __CPM_NO_G520 (anche attributi condivisi).
   3) TESTIMONE (testimone520): solo lettura, entra nella nota del taccuino del PO. Niente dati personali: numeri di figurina, non nomi. */
let _V520=null;
const DIF520={giri:0,controlli:0,campioni:0,perse:0,ricotte:0,native:0,rinunce:0,glTex:0,atl:0,motivi:{},rr:0,tent:{},ric590:{},gpuC:0,gpuR:0,rr590:0};
function _g520(){try{return !(typeof window!=='undefined'&&window.__CPM_NO_G520);}catch(_e){return true;}}
(function(){try{if(typeof window==='undefined'||!window.location)return;const q=new URLSearchParams(window.location.search||''),on=[];
  const no=String(q.get('no508')||'').toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
  if(no.indexOf('M2')>=0){window.__CPM_NO_G508=1;on.push('no508=M2');}if(no.indexOf('C1')>=0){window.__CPM_NO_G508C=1;on.push('no508=C1');}if(no.indexOf('C2')>=0){window.__CPM_NO_G508B=1;on.push('no508=C2');}
  if(q.get('teste')==='0'){window.__CPM_NO_TESTE496=1;on.push('teste=0');}if(q.get('no520')==='1'){window.__CPM_NO_G520=1;on.push('no520=1');}if(q.get('no590')==='1'){window.__CPM_NO_G590=1;on.push('no590=1');}
  window.__CPM_URL520=on;}catch(_e){}})();
function _int520(){try{const w=window,a=[];[['__CPM_NO_G508','M2'],['__CPM_NO_G508C','C1'],['__CPM_NO_G508B','C2'],['__CPM_NO_TESTE496','teste0'],['__CPM_NO_G520','no520'],['__CPM_NO_G590','no590']].forEach(([k,n])=>{if(w[k])a.push(n);});return a;}catch(_e){return [];}}
/* stato della tela sorgente: null = sana per i controlli economici */
function _tela520(img){try{if(!img)return 'senza';if(!(img.width|0)||!(img.height|0))return '0x0';if(img.getContext){const c=img.getContext('2d');if(c&&typeof c.isContextLost==='function'&&c.isContextLost())return 'persa';}return null;}catch(_e){return 'errore';}}
/* campione 8×8 della tela (rimpicciolita): {a: somma alfa, s: somma rgb, px: pixel centrale} */
function _campione520(img){try{const S=TESTE470;let c=S.cv520;if(!c){c=document.createElement('canvas');c.width=c.height=8;S.cv520=c;}const g=c.getContext('2d',{willReadFrequently:true});g.clearRect(0,0,8,8);g.drawImage(img,0,0,8,8);const d=g.getImageData(0,0,8,8).data;let a=0,s=0;for(let i=0;i<d.length;i+=4){s+=d[i]+d[i+1]+d[i+2];a+=d[i+3];}const j=(4*8+4)*4;DIF520.campioni++;return {a,s,px:[d[j],d[j+1],d[j+2],d[j+3]]};}catch(_e){return null;}}
function _glVivo520(rn,tex){try{const pr=rn.properties.get(tex);if(!pr||!pr.__webglTexture)return null;return rn.getContext().isTexture(pr.__webglTexture);}catch(_e){return null;}}
/* [giro 590 · PO-736] LA TRAMA SULLA SCHEDA GRAFICA. Il giro 520 guarda la TELA (dimensioni, contesto, campione) e se la scheda grafica
   riconosce l'oggetto trama (gl.isTexture): una trama il cui caricamento sulla scheda e' fallito (memoria della scheda finita, scrittura
   persa) resta un oggetto valido e la tela resta sana, ma il disegno legge (0,0,0,1): la testa e' NERA e i ricci diventano quadratini neri
   pieni (alfa 1 = il ritaglio per alfa non toglie niente), cioe' la sagoma della foto 226. Qui si legge la trama DALLA SCHEDA (livello 0
   agganciato a un framebuffer, la riga di mezzo, 3 trame ogni ~1,5 s) e si confronta con la tela in nove punti. Diversa → si ricarica subito (versione +1 e initTexture: una testa che in quel momento non si disegna non si ricaricherebbe); dopo 2
   ricariche che non bastano → testa nativa e ricottura (strada del 520). Rosso __CPM_NO_G590. Interruttore da indirizzo ?no590=1. */
function _g590(){try{return !(typeof window!=='undefined'&&window.__CPM_NO_G590);}catch(_e){return true;}}
function gpu590(rn,tex){try{const pr=rn.properties.get(tex),img=tex&&tex.image;if(!pr||!pr.__webglTexture||!img||!(img.width|0)||!img.getContext)return null;
  const gl=rn.getContext(),W=img.width|0,H=img.height|0,c2=img.getContext('2d',{willReadFrequently:true});if(!c2)return null;const S=TESTE470;
  const fb0=gl.getParameter(gl.FRAMEBUFFER_BINDING);let fb=S.fb590;if(!fb||!gl.isFramebuffer(fb)){fb=gl.createFramebuffer();S.fb590=fb;}
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,pr.__webglTexture,0);
  const st=gl.checkFramebufferStatus(gl.FRAMEBUFFER),out={st:st===gl.FRAMEBUFFER_COMPLETE?1:0,conf:0,div:0,nero:0,g:[],t:[]};
  /* UNA lettura dalla scheda per trama (la riga di mezzo: una lettura sincrona costa un'attesa della scheda, non se ne fanno cinque) */
  if(out.st){const y=H>>1,row=S.row590&&S.row590.length>=W*4?S.row590:(S.row590=new Uint8Array(W*4));gl.readPixels(0,y,W,1,gl.RGBA,gl.UNSIGNED_BYTE,row);const d=c2.getImageData(0,y,W,1).data;
    for(let k=1;k<=9;k++){const i=(((k/10)*W)|0)*4,px=[row[i],row[i+1],row[i+2],row[i+3]],q=[d[i],d[i+1],d[i+2],d[i+3]];out.g.push(px);out.t.push(q);
      if(q[3]<200){if(q[3]===0){out.conf++;if(px[3]>128)out.div++;}continue;}out.conf++;const dd=Math.abs(px[0]-q[0])+Math.abs(px[1]-q[1])+Math.abs(px[2]-q[2])+Math.abs(px[3]-q[3]);if(dd>60)out.div++;if(px[0]+px[1]+px[2]<=6&&q[0]+q[1]+q[2]>40)out.nero++;}}
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,null,0);gl.bindFramebuffer(gl.FRAMEBUFFER,fb0);
  out.persa=!out.st||(out.conf>=2&&out.div>=Math.ceil(out.conf*0.6));return out;}catch(_e){return null;}}
function _ricuoci520(av,U,perche,giro){const S=TESTE470,k=U.n+'',F=U.fig520;DIF520.perse++;DIF520.motivi[perche]=(DIF520.motivi[perche]|0)+1;
  const R=S.rit[k];if(R&&R.tex===U.tex){delete S.rit[k];try{R.tex.dispose();}catch(_e){}}
  via470(av);DIF520.native++;/* i tre livelli di dettaglio dello stesso giocatore sono tre corpi con la stessa figurina: una perdita = un tentativo */if(!giro.has(k)){giro.add(k);DIF520.tent[k]=(DIF520.tent[k]|0)+1;}const t=DIF520.tent[k];
  if(t>2||!F||!F.fig){DIF520.rinunce++;return;}try{if(testa470(av,F.fig,F.opz||undefined))DIF520.ricotte++;}catch(_e){}}
function difesa520(rn,sc,cam){if(rn)_V520={rn,sc,cam};if(!_g520()||!rn||!sc)return 0;DIF520.giri++;const S=TESTE470,per=new Map();let lista=[];
  try{sc.traverse(o=>{const U=o.userData&&o.userData.testa470;if(U&&U.tex&&U.pronta)lista.push([o,U]);});}catch(_e){return 0;}
  const tex=[];lista.forEach(([o,U])=>{if(tex.indexOf(U.tex)<0)tex.push(U.tex);});
  tex.forEach(t=>{DIF520.controlli++;let m=_tela520(t.image);if(!m&&_glVivo520(rn,t)===false){try{t.dispose();DIF520.glTex++;}catch(_e){}}if(m)per.set(t,m);});
  for(let i=0;i<Math.min(3,tex.length);i++){const t=tex[(DIF520.rr++)%tex.length];if(per.has(t))continue;const c=_campione520(t.image);if(c&&c.a===0&&c.s===0)per.set(t,'vuota');}
  if(_g590()){for(let i=0;i<Math.min(3,tex.length);i++){const t=tex[(DIF520.rr590=(DIF520.rr590|0)+1)%tex.length];if(per.has(t))continue;const r=gpu590(rn,t);DIF520.gpuC=(DIF520.gpuC|0)+1;if(!r||!r.persa)continue;
    const k=t.uuid,v=(DIF520.ric590[k]|0);DIF520.motivi['gpu']=(DIF520.motivi['gpu']|0)+1;if(v<2){DIF520.ric590[k]=v+1;DIF520.gpuR=(DIF520.gpuR|0)+1;t.needsUpdate=true;try{rn.initTexture(t);}catch(_e){}}else per.set(t,'gpu');}}
  let n=0;const giro=new Set();lista.forEach(([o,U])=>{const m=per.get(U.tex);if(m){_ricuoci520(o,U,m,giro);n++;}});
  /* l'atlante dei ricci (tela 256², condiviso da tutti i ricci) */
  try{if(S.atl478&&S.cv478){let m=_tela520(S.cv478);if(!m&&(DIF520.giri%4)===0){const c=_campione520(S.cv478);if(c&&c.a===0)m='vuota';}
    if(!m&&_g590()&&(DIF520.giri%4)===2){const r=gpu590(rn,S.atl478);DIF520.gpuC++;if(r&&r.persa){const v=DIF520.ric590.atl|0;DIF520.motivi['gpu-atl']=(DIF520.motivi['gpu-atl']|0)+1;if(v<2){DIF520.ric590.atl=v+1;DIF520.gpuR++;S.atl478.needsUpdate=true;try{rn.initTexture(S.atl478);}catch(_e){}}else m='gpu';}}
    if(m){const vecchia=S.atl478;S.atl478=null;const nuova=_atl478();sc.traverse(x=>{const ms=x.material?(Array.isArray(x.material)?x.material:[x.material]):[];ms.forEach(mt=>{if(mt&&mt.map===vecchia)mt.map=nuova;});});try{vecchia.dispose();}catch(_e){}DIF520.atl++;DIF520.motivi['atl-'+m]=(DIF520.motivi['atl-'+m]|0)+1;}}}catch(_e){}
  return n;}
/* il testimone: le teste in quadro (al massimo 8, le piu' vicine), stato della trama e dei buffer, scheda grafica */
function testimone520(){try{const V=_V520;if(!V||!V.rn)return {nessunaScena:1,int:_int520(),url:(typeof window!=='undefined'&&window.__CPM_URL520)||[]};const T=THREE,rn=V.rn,sc=V.sc,cam=V.cam,gl=rn.getContext(),S=TESTE470;
  let gpu=null;try{const e=gl.getExtension('WEBGL_debug_renderer_info');gpu=String(e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)).slice(0,90);}catch(_e){}
  const out={v:(typeof GAME_VERSION!=='undefined'?GAME_VERSION:'?'),gpu,glErr:(()=>{try{return gl.getError();}catch(_e){return -1;}})(),glPerso:(()=>{try{return gl.isContextLost()?1:0;}catch(_e){return -1;}})(),
    int:_int520(),fase:(typeof window!=='undefined'&&window.__CPM_FASE496)||null,dif:{giri:DIF520.giri,perse:DIF520.perse,ricotte:DIF520.ricotte,rinunce:DIF520.rinunce,glTex:DIF520.glTex,atl:DIF520.atl,gpuC:DIF520.gpuC,gpuR:DIF520.gpuR,motivi:DIF520.motivi},teste:[]};
  const L=[],p=new T.Vector3(),q=new T.Vector3();sc.traverse(o=>{const U=o.userData&&o.userData.testa470;if(!U)return;let vis=true;for(let x=o;x;x=x.parent)if(!x.visible)vis=false;
    o.traverse(m=>{if(!m.isSkinnedMesh||!m.material||!vis)return;let v=true;for(let x=m;x&&x!==o;x=x.parent)if(!x.visible)v=false;if(!v)return;const mt=Array.isArray(m.material)?m.material[0]:m.material,key=mt.customProgramCacheKey?mt.customProgramCacheKey():'';
      const nm=(mt.userData&&mt.userData.base225)||mt.name;if(!/t470/.test(key)&&nm!=='Material.002'&&!/^KorwardNativeHair_/.test(mt.name||''))return;
      const ob=m.skeleton&&m.skeleton.bones.find(b=>/^head$/i.test(b.name));if(ob)ob.getWorldPosition(p);else m.getWorldPosition(p);q.copy(p);if(cam)q.project(cam);const dentro=!cam||(q.z<1&&Math.abs(q.x)<=1.05&&Math.abs(q.y)<=1.05);if(!dentro)return;L.push({o,U,m,mt,key,d:cam?cam.position.distanceTo(p):0});});});
  L.sort((a,b)=>a.d-b.d);out.inQuadro=L.length;
  L.slice(0,8).forEach(({U,m,mt,key,d})=>{const g=m.geometry,nv0=m.userData.geo0_470?m.userData.geo0_470.attributes.position.count:g.attributes.position.count,t=mt.map;
    const r={n:U.n,lod:S.LOD[nv0]||nv0,d:+d.toFixed(1),testa:/t470/.test(key)?'nuova':'nativa',pronta:U.pronta?1:0};
    if(t){const pr=rn.properties.get(t)||{},img=t.image;r.tr={img:img?((img.width|0)+'x'+(img.height|0)):'-',tela:_tela520(img),gl:pr.__webglTexture?1:0,vivo:_glVivo520(rn,t),ver:t.version,pv:pr.__version==null?null:pr.__version};
      if(img&&(img.width|0)){const c=_campione520(img);if(c)r.tr.px=c.px,r.tr.a=c.a;}const g9=gpu590(rn,t);if(g9)r.tr.gpu={st:g9.st,conf:g9.conf,div:g9.div,nero:g9.nero,px:g9.g[0]};}
    const src=S.geo[(S.LOD[nv0])];r.buf={chioma:g.userData&&g.userData.mosso470!=null?1:0,propria:g.userData&&g.userData.propria520?1:0,condivisa:(src&&src.isBufferGeometry&&(g.index===src.index||g.attributes.uv===src.attributes.uv))?1:0,morta:(g.userData&&g.userData.morta520)|0};
    out.teste.push(r);});
  if(S.atl478&&S.cv478){const pr=rn.properties.get(S.atl478)||{};out.ricci={img:S.cv478.width+'x'+S.cv478.height,tela:_tela520(S.cv478),gl:pr.__webglTexture?1:0,vivo:_glVivo520(rn,S.atl478),gpu:(()=>{const g9=gpu590(rn,S.atl478);return g9?{st:g9.st,conf:g9.conf,div:g9.div}:null;})()};}
  return out;}catch(e){return {errore:String(e&&e.message||e).slice(0,120)};}}
if(typeof window!=='undefined'){try{window.__CPM_TESTE520=testimone520;window.__CPM_DIF520=DIF520;window.__CPM_GPU590=gpu590;}catch(_e){}}
/*TESTE470-FINE*/
/* asse della cerniera del gomito destro e posa di riferimento dell'avambraccio, letti dalla clip (running, altrimenti walk): due campioni
   della traccia dell'avambraccio col massimo angolo fra loro; l'asse e' nello spazio dell'omero. Una volta per pacchetto. */
const _GOM225=new WeakMap();
function _gomito225(pkg,lato){try{const kk=lato==='l'?'l':'r';/* [giro 256] anche il gomito sinistro (stessa calibrazione, sulle tracce dell'altro lato) */let CC=_GOM225.get(pkg);if(!CC){CC={};_GOM225.set(pkg,CC);}if(kk in CC)return CC[kk];const T=THREE;let out=null;
  for(const nome of ['running','jog','walk']){const c=(pkg.animations||[]).find(x=>x&&x.name===nome);if(!c)continue;
    const tr=c.tracks.find(t=>new RegExp('(^|[./])lowerarm_'+kk+'\\.quaternion$').test(t.name));if(!tr)continue;const v=tr.values,N=v.length/4;if(N<4)continue;
    const q=k=>new T.Quaternion(v[k*4],v[k*4+1],v[k*4+2],v[k*4+3]).normalize();let bi=0,bj=1,ba=-1;
    for(let i=0;i<N;i+=Math.max(1,(N/24)|0))for(let j=i+1;j<N;j+=Math.max(1,(N/24)|0)){const a=q(i).angleTo(q(j));if(a>ba){ba=a;bi=i;bj=j;}}
    if(ba<0.08)continue;
    /* verso: la rotazione POSITIVA intorno all'asse e' la flessione (il gomito piega da una parte sola); riferimento = il campione piu' disteso */
    const oU=pkg.scene.getObjectByName('lowerarm_'+kk),oH=pkg.scene.getObjectByName('hand_'+kk);if(!oU||!oH)continue;
    const aU=oU.position.clone().normalize(),aF=oH.position.clone().normalize(),fl=k=>aU.angleTo(aF.clone().applyQuaternion(q(k)));
    if(fl(bi)>fl(bj)){const x=bi;bi=bj;bj=x;}
    const d=q(bj).multiply(q(bi).invert());if(d.w<0){d.x=-d.x;d.y=-d.y;d.z=-d.z;d.w=-d.w;}const s=Math.hypot(d.x,d.y,d.z)||1;
    out={asse:new T.Vector3(d.x/s,d.y/s,d.z/s),ref:q(bi),clip:nome,escursione:+(ba*180/Math.PI).toFixed(1),flessRef:+(fl(bi)*180/Math.PI).toFixed(1)};break;}
  CC[kk]=out;return out;}catch(_e){return null;}}
/* misura del braccio destro (sola lettura, la usano guardiano e sonda nei due bracci): gomito, elevazione dell'omero, residuo fuori dalla
   cerniera, polso, mano rispetto al piano mediano e al busto. Angoli in gradi, distanze in unita' di mondo. */
function misuraBraccio225(av,cal){try{const T=THREE,B=av.userData._bm225||(av.userData._bm225=(()=>{const o={};av.traverse(x=>{if(x.isBone&&/^(pelvis|spine_03|neck_01|upperarm_[lr]|lowerarm_r|hand_r|middle_01_r)$/.test(x.name))o[x.name]=x;});return o;})());
  if(!B.upperarm_r||!B.upperarm_l||!B.lowerarm_r||!B.hand_r||!B.pelvis||!B.neck_01)return null;av.updateMatrixWorld(true);
  const P=n=>B[n].getWorldPosition(new T.Vector3()),S=P('upperarm_r'),SL=P('upperarm_l'),E=P('lowerarm_r'),H=P('hand_r'),pe=P('pelvis'),ne=P('neck_01');
  const side=S.clone().sub(SL);side.y=0;side.normalize();const up=new T.Vector3(0,1,0),fwd=up.clone().cross(side).normalize();
  const dU=E.clone().sub(S).normalize(),dF=H.clone().sub(E).normalize(),G=180/Math.PI,cl=x=>Math.max(-1,Math.min(1,x));
  const gomito=Math.acos(cl(-dU.dot(dF)))*G,elev=Math.acos(cl(-dU.y))*G;
  let fuori=null;if(cal&&cal.asse){const rel=B.lowerarm_r.quaternion.clone().multiply(cal.ref.clone().invert());/* rotazione rispetto alla posa di riferimento, nello spazio dell'omero */
    const a=cal.asse,pr=rel.x*a.x+rel.y*a.y+rel.z*a.z,tw=new T.Quaternion(a.x*pr,a.y*pr,a.z*pr,rel.w);if(tw.lengthSq()<1e-9)tw.set(0,0,0,1);tw.normalize();
    const sw=rel.clone().multiply(tw.invert());fuori=2*Math.acos(cl(Math.abs(sw.w)))*G;}
  /* [giro 240] la stessa rotazione scomposta in tre: flessione (cerniera), PRONAZIONE (torsione lungo l'avambraccio, lecita: in una clip
     di mocap sta sull'osso dell'avambraccio) e DEVIAZIONE (cio' che resta: il gomito che piega di lato, che un gomito non fa). */
  let pron=null,devia=null;if(cal&&cal.asse&&B.hand_r){const axF=B.hand_r.position.clone().normalize(),R=cal.ref.clone().invert().multiply(B.lowerarm_r.quaternion);
    const pt=R.x*axF.x+R.y*axF.y+R.z*axF.z,tp=new T.Quaternion(axF.x*pt,axF.y*pt,axF.z*pt,R.w);if(tp.lengthSq()<1e-9)tp.set(0,0,0,1);tp.normalize();pron=2*Math.acos(cl(Math.abs(tp.w)))*G;
    const Sg=R.clone().multiply(tp.clone().invert()),a2=cal.asse.clone().applyQuaternion(cal.ref.clone().invert()),ph=Sg.x*a2.x+Sg.y*a2.y+Sg.z*a2.z,th=new T.Quaternion(a2.x*ph,a2.y*ph,a2.z*ph,Sg.w);if(th.lengthSq()<1e-9)th.set(0,0,0,1);th.normalize();
    devia=2*Math.acos(cl(Math.abs(Sg.clone().multiply(th.invert()).w)))*G;}
  let polso=null;if(B.middle_01_r){const dM=P('middle_01_r').sub(H).normalize();polso=Math.acos(cl(dM.dot(dF)))*G;}
  const asse=ne.clone().sub(pe).normalize(),dist=p=>{const d=p.clone().sub(pe);return d.sub(asse.clone().multiplyScalar(d.dot(asse))).length();};
  const mid=pe.clone().add(ne).multiplyScalar(0.5);
  return{gomito:+gomito.toFixed(1),elev:+elev.toFixed(1),fuori:fuori==null?null:+fuori.toFixed(1),pron:pron==null?null:+pron.toFixed(1),devia:devia==null?null:+devia.toFixed(1),polso:polso==null?null:+polso.toFixed(1),
    manoLato:+H.clone().sub(mid).dot(side).toFixed(3),manoAvanti:+H.clone().sub(mid).dot(fwd).toFixed(3),manoSu:+(H.y-S.y).toFixed(3),
    busto:+Math.min(dist(H),dist(E)).toFixed(3),dU:[+dU.x.toFixed(4),+dU.y.toFixed(4),+dU.z.toFixed(4)],dF:[+dF.x.toFixed(4),+dF.y.toFixed(4),+dF.z.toFixed(4)]};}catch(_e){return null;}}
/* IL SALUTO: parte dalla posa a riposo che _posa192 ha appena scritto (niente salti), omero di lato-avanti poco sopra l'orizzontale,
   avambraccio verticale; l'ondeggio e' una rotazione dell'omero intorno al proprio asse (l'avambraccio resta nel piano della cerniera),
   il palmo guarda la tribuna. w 0..1 (rampa morbida dal tick), t = tempo di scena del saluto. Nessun Math.random, nessun accumulo. */
function _saluto225(av,cal){try{const T=THREE,B={};
  av.traverse(o=>{if(o.isBone&&/^(upperarm_[lr]|lowerarm_r|lowerarm_twist_01_r|hand_r|middle_01_r|index_01_r|pinky_01_r)$/.test(o.name))B[o.name]=o;});
  if(!cal||!B.upperarm_r||!B.upperarm_l||!B.lowerarm_r||!B.hand_r||!B.middle_01_r||!B.index_01_r||!B.pinky_01_r)return null;
  const axU=B.lowerarm_r.position.clone().normalize(),axF=B.hand_r.position.clone().normalize();/* l'asse dell'osso = dove sta il figlio */
  const aP=cal.asse.clone().addScaledVector(axU,-cal.asse.dot(axU)).normalize(),cL=new T.Vector3().crossVectors(axU,aP);
  const mL=new T.Matrix4().makeBasis(axU,aP,cL),qL=new T.Quaternion().setFromRotationMatrix(mL).invert();
  const S={a:new T.Vector3(),b:new T.Vector3(),c:new T.Vector3(),d:new T.Vector3(),side:new T.Vector3(),fwd:new T.Vector3(),up:new T.Vector3(0,1,0),dU:new T.Vector3(),dF:new T.Vector3(),h:new T.Vector3(),
    m:new T.Matrix4(),q:new T.Quaternion(),qp:new T.Quaternion(),qw:new T.Quaternion(),q0:new T.Quaternion(),q1:new T.Quaternion()};
  const ruota=(o,q)=>{o.parent.updateMatrixWorld(true);o.parent.getWorldQuaternion(S.qp);S.qw.copy(S.qp).multiply(o.quaternion).premultiply(q);o.quaternion.copy(S.qp.invert().multiply(S.qw));o.updateMatrixWorld(true);};
  return function(w,t){if(!(w>0))return;av.updateMatrixWorld(true);
    B.upperarm_r.getWorldPosition(S.a);B.upperarm_l.getWorldPosition(S.b);S.side.copy(S.a).sub(S.b);S.side.y=0;S.side.normalize();S.fwd.copy(S.up).cross(S.side).normalize();
    const on=Math.sin((t||0)*Math.PI*2*1.25),th=0.36*on*w;
    S.dU.copy(S.side).multiplyScalar(0.80).addScaledVector(S.fwd,0.44).addScaledVector(S.up,0.10).normalize();
    S.dF.copy(S.up).multiplyScalar(Math.cos(th)).addScaledVector(S.side,Math.sin(th)+0.04).addScaledVector(S.fwd,0.16).normalize();
    S.h.crossVectors(S.dU,S.dF).normalize();
    /* (1) omero: asse dell'osso su dU, cerniera su h. Il verso della cerniera (quale segno flette) si prova una volta */
    S.q0.copy(B.upperarm_r.quaternion);S.q1.copy(B.lowerarm_r.quaternion);
    const metti=(sg)=>{S.c.copy(S.h).multiplyScalar(sg);S.d.crossVectors(S.dU,S.c);S.m.makeBasis(S.dU,S.c,S.d);S.qw.setFromRotationMatrix(S.m).multiply(qL);
      B.upperarm_r.parent.getWorldQuaternion(S.qp);B.upperarm_r.quaternion.copy(S.qp.invert().multiply(S.qw));B.upperarm_r.updateMatrixWorld(true);
      /* (2) avambraccio: dalla posa di riferimento, sola rotazione intorno alla cerniera fino a dF */
      B.lowerarm_r.quaternion.copy(cal.ref);B.lowerarm_r.updateMatrixWorld(true);B.lowerarm_r.getWorldQuaternion(S.qw);S.a.copy(axF).applyQuaternion(S.qw);
      S.b.copy(S.a).addScaledVector(S.c,-S.a.dot(S.c));S.d.copy(S.dF).addScaledVector(S.c,-S.dF.dot(S.c));
      const ang=Math.atan2(S.c.dot(new T.Vector3().crossVectors(S.b,S.d)),S.b.dot(S.d));S.q.setFromAxisAngle(S.c,ang);ruota(B.lowerarm_r,S.q);return ang;};
    metti(1);/* il verso della cerniera viene dalla clip (_gomito225: rotazione positiva = flessione) */
    if(w<1){B.upperarm_r.quaternion.copy(S.qw.copy(S.q0).slerp(B.upperarm_r.quaternion,w));B.lowerarm_r.quaternion.copy(S.qw.copy(S.q1).slerp(B.lowerarm_r.quaternion,w));B.upperarm_r.updateMatrixWorld(true);}
    /* (3) palmo verso la tribuna, intorno all'asse dell'avambraccio: meta' all'osso di torsione, tutto alla mano (come il giro 144) */
    B.lowerarm_r.getWorldPosition(S.a);B.hand_r.getWorldPosition(S.b);const ax=S.c.copy(S.b).sub(S.a).normalize().clone();
    B.middle_01_r.getWorldPosition(S.a);S.a.sub(S.b);B.index_01_r.getWorldPosition(S.d);B.pinky_01_r.getWorldPosition(S.b);S.b.sub(S.d);const nP=S.a.cross(S.b).normalize();
    nP.addScaledVector(ax,-nP.dot(ax));const fP=S.d.copy(S.fwd).addScaledVector(ax,-S.fwd.dot(ax));
    if(nP.lengthSq()>1e-6&&fP.lengthSq()>1e-6){nP.normalize();fP.normalize();let ang=Math.acos(Math.max(-1,Math.min(1,nP.dot(fP))));
      if(S.h.copy(nP).cross(fP).dot(ax)<0)ang=-ang;ang*=w;
      if(B.lowerarm_twist_01_r){S.q.setFromAxisAngle(ax,ang*0.5);ruota(B.lowerarm_twist_01_r,S.q);}
      S.q.setFromAxisAngle(ax,ang);ruota(B.hand_r,S.q);}
    /* (4) il polso segue l'ondeggio in ritardo (pochi gradi) */
    S.q.setFromAxisAngle(S.fwd,-0.10*Math.sin((t||0)*Math.PI*2*1.25-0.9)*w);ruota(B.hand_r,S.q);};}catch(_e){return null;}}
/* IL CAMMINO: la clip walk del pacchetto in pausa, il tempo lo decide la DISTANZA percorsa (un ciclo = passo misurato sulla clip: quanto
   arretra il piede d'appoggio), avanti e indietro; peso della clip in dissolvenza alla partenza e all'arrivo; a ogni fotogramma il corpo
   si appoggia (il punto piu' basso fra punte e caviglie alla sua quota di riposo). */
function _cammino225(av,mx,idleAct,walkClip){try{const T=THREE;if(!av||!mx||!idleAct||!walkClip)return null;
  const B={};av.traverse(o=>{if(o.isBone&&/^(foot_[lr]|ball_[lr])$/.test(o.name))B[o.name]=o;});if(!B.foot_l||!B.foot_r||!B.ball_l||!B.ball_r)return null;
  const v=new T.Vector3(),wy=b=>b.getWorldPosition(v).y,wz=b=>b.getWorldPosition(v).z;
  av.updateMatrixWorld(true);const y0=av.position.y,z0=av.position.z;
  const rip={ball:Math.min(wy(B.ball_l),wy(B.ball_r)),foot:Math.min(wy(B.foot_l),wy(B.foot_r))};/* quote di contatto nella posa ferma */
  const act=mx.clipAction(walkClip);act.play();act.paused=true;
  const K=48,dur=walkClip.duration,tab=[];idleAct.setEffectiveWeight(0);act.setEffectiveWeight(1);
  for(let k=0;k<K;k++){act.time=dur*k/K;mx.update(0);av.updateMatrixWorld(true);
    tab.push({bl:wy(B.ball_l),br:wy(B.ball_r),zl:wz(B.ball_l)-z0,zr:wz(B.ball_r)-z0});}
  let Dc=0,f0=0,dm=1e9,zmax=1e-6;
  for(let k=0;k<K;k++){const a=tab[k],b=tab[(k+1)%K],sin=a.bl<=a.br;Dc+=Math.max(0,sin?(a.zl-b.zl):(a.zr-b.zr));
    const d=Math.abs(a.zl-a.zr);if(d<dm){dm=d;f0=k/K;}zmax=Math.max(zmax,d);}
  act.setEffectiveWeight(0);idleAct.setEffectiveWeight(1);act.time=dur*f0;mx.update(0);av.updateMatrixWorld(true);
  if(!(Dc>0.4&&Dc<3.5))return null;
  const st={Dc,f0,fase:f0,ww:0,v:0,osc:0,z:z0,rip,y0,act,idleAct,dur,
    /* un passo del tick: porta z verso tz camminando. Va chiamato PRIMA del mixer. */
    passo(tz,dt){const dz=tz-av.position.z,ad=Math.abs(dz),vmax=Dc/dur;
      if(ad>0.004){const sg=dz>0?1:-1;st.v=Math.min(vmax,st.v+3.6*dt,Math.sqrt(2*2.4*ad)+0.12);const m=Math.min(ad,st.v*dt);av.position.z+=sg*m;st.fase=((st.fase+sg*m/Dc)%1+1)%1;}else{st.v=0;}
      const vuole=ad>0.10?1:0;st.ww+=(vuole-st.ww)*Math.min(1,dt*(vuole?9:6));if(!vuole&&st.ww<0.004){st.ww=0;if(ad<=0.004)st.fase=f0;}
      act.time=dur*st.fase;act.setEffectiveWeight(st.ww);idleAct.setEffectiveWeight(1-st.ww);
      const fk=st.fase*K,k0=Math.floor(fk)%K,k1=(k0+1)%K,fr=fk-Math.floor(fk),q0=tab[k0],q1=tab[k1];st.osc=st.ww*((q0.zr-q0.zl)*(1-fr)+(q1.zr-q1.zl)*fr)/zmax;return st.ww;},/* interpolata: niente gradini nell'oscillazione delle braccia */
    /* appoggio: DOPO clip e pose */
    terra(){if(!(st.ww>0)){if(av.position.y!==y0)av.position.y=y0;return;}av.updateMatrixWorld(true);
      const low=Math.min(wy(B.ball_l)-rip.ball,wy(B.ball_r)-rip.ball,wy(B.foot_l)-rip.foot,wy(B.foot_r)-rip.foot);
      av.position.y=y0+((av.position.y-low)-y0)*st.ww;}};
  return st;}catch(_e){return null;}}
/* ════════════════════════════════════════════════════════════════════════
   [giro 240 · PO-499 decisione PO «Posa ora, clip nella 197»] IL SALUTO DELLA SERATA E' UNA CLIP VERA. La posa calcolata del giro 225
   (_saluto225) lascia il posto a una clip di applauso/saluto di Anderson Rohr gia' nel repository con licenza registrata
   (assets/cgtrader-clip-rohr.glb, docs/governo/CREDITI-fonti.md): «clapping hands up» (applauso alla tribuna a mani alte), ripiego «clap twice hand up». Della clip si
   prendono SOLO le braccia (clavicole, omeri, avambracci, mani, dita): gambe e busto restano della posa della fila. La clip si campiona
   al tempo di scena del saluto con un mixer suo (peso 1), poi si dissolve dalla posa a riposo (rampa del tick): nessun salto all'inizio
   e alla fine. Dopo la clip passa di nuovo la regola delle spalle (_spalle146: mani ferme dove le mette la clip).
   Rosso window.__CPM_NO_G240 (= saluto del giro 225). Misure in docs/sviluppo/RAPPORTO-giro240.md.
   ════════════════════════════════════════════════════════════════════════ */
const _g240=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G240);
const _CLIP240=['rohr-clapping-hands-up','rohr-clap-twice-hand-up'];/* le due indicate dal PO. MISURATE sul corpo della serata (misura-240.mjs): «clapping hands up» sta dentro tutti i limiti del braccio del giro 225 (gomito fuori cerniera 9,7 gradi, polso 62,7, velocita' 236/452 gradi/s); «clap twice hand up» ne superava tre (cerniera 39,5 > 25, polso 71,9 > 70, velocita' 397/570 > 350/530). [giro 256, decisione PO «Alternarle»] si usano TUTTE E DUE, una serata l'una e una l'altra (saluto256Scegli); la cerniera della seconda la rimette a posto _risolvi256 */
const _OSSA240=/^(clavicle|upperarm|upperarm_twist_01|lowerarm|lowerarm_twist_01|hand|(index|middle|ring|pinky)_(metacarpal|0[123])|thumb_0[123])_[lr]$/;
const RAMPA240=0.50;/* s di scena: entrata e uscita in dissolvenza dalla posa a riposo */
/* ════════════════════════════════════════════════════════════════════════
   [giro 256 · seguito di PO-499, decisione PO 17/11 «Alternarle» — rosso window.__CPM_NO_G256 = sempre «clapping hands up», senza memoria e
   senza risoluzione della cerniera] IL SALUTO DELLA SERATA ALTERNA LE DUE CLIP ROHR: una serata «clapping hands up», la successiva «clap
   twice hand up» (due battiti e braccia in alto). Memoria sul dispositivo (chiave propria «cpm-saluto256», fuori dal salvataggio come la
   rotazione delle coreografie del giro 244: nessun campo nel save), una voce per giocatore; riaprire la STESSA serata ridà la stessa clip.
   Se la memoria non si legge, la scelta viene dalla chiave della serata (stabile, non casuale).
   CERNIERA: misurato nella serata, in «clap twice hand up» l'avambraccio esce dal piano della cerniera del gomito fino a 38 gradi dal
   riferimento (la clip di mocap mette sull'osso dell'avambraccio la rotazione che e' della spalla). _risolvi256 la rimette dove sta in un
   braccio vero SENZA spostare nessuna articolazione: l'omero ruota intorno al proprio asse finche' il piano della cerniera contiene
   l'avambraccio, l'avambraccio diventa flessione pura, mano e ossa di torsione tengono l'orientamento che la clip ha dato loro.
   ════════════════════════════════════════════════════════════════════════ */
const _g256=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G256);
const _CER256={'rohr-clap-twice-hand-up':true};/* le clip a cui serve la risoluzione della cerniera (misurate: «clapping hands up» sta a 9,4 gradi e non si tocca) */
function saluto256Scegli(chiave,chi){
  const N=_CLIP240.length;if(!_g256())return{i:0,nome:_CLIP240[0],mem:false,rosso:true};
  let M=null,mem=false;try{M=JSON.parse(localStorage.getItem("cpm-saluto256")||"null");mem=true;}catch(_e){M=null;}
  if(!mem){const i=(Math.abs(hashStr(String(chiave)+"|s256"))>>>0)%N;return{i,nome:_CLIP240[i],mem:false};}
  if(!M||typeof M!=="object"||Array.isArray(M))M={};
  const k=String(chi||"?").slice(0,40),V=M[k],ok=V&&typeof V==="object"&&V.i>=0&&V.i<N;
  if(ok&&V.k===chiave)return{i:V.i|0,nome:_CLIP240[V.i|0],mem,riaperta:true};
  const i=ok?((V.i|0)+1)%N:0;
  try{let n=0;for(const q in M)n=Math.max(n,(M[q]&&M[q].n)|0);M[k]={k:chiave,i,n:n+1};
    const ks=Object.keys(M);if(ks.length>6){ks.sort((a,b)=>((M[a].n|0)-(M[b].n|0)));delete M[ks[0]];}
    localStorage.setItem("cpm-saluto256",JSON.stringify(M));}catch(_e){mem=false;}
  return{i,nome:_CLIP240[i],mem};}
function _risolvi256(av,pkg){try{const T=THREE,B={};av.traverse(o=>{if(o.isBone&&/^(upperarm|lowerarm|hand|upperarm_twist_01|lowerarm_twist_01)_[lr]$/.test(o.name))B[o.name]=o;});
  const lati=[];for(const k of ['l','r']){const cal=_gomito225(pkg,k),U=B['upperarm_'+k],L=B['lowerarm_'+k],H=B['hand_'+k];if(!cal||!cal.asse||!U||!L||!H||!U.parent)continue;
    const aF=H.position.clone().normalize(),rF=aF.clone().applyQuaternion(cal.ref),aU=L.position.clone().normalize();
    const TU=B['upperarm_twist_01_'+k]||null,TL=B['lowerarm_twist_01_'+k]||null,oo=[U,L,H,TU,TL].filter(Boolean);
    lati.push({cal,U,L,H,TU,TL,aF,rF,aU,s0:rF.dot(cal.asse),oo,pre:oo.map(()=>new T.Quaternion()),post:oo.map(()=>new T.Quaternion()),fatto:false});}
  if(!lati.length)return null;
  const Qp=new T.Quaternion(),Qu=new T.Quaternion(),Lw=new T.Quaternion(),Hw=new T.Quaternion(),TUw=new T.Quaternion(),TLw=new T.Quaternion(),Q1=new T.Quaternion(),Q2=new T.Quaternion(),Bw=new T.Quaternion(),Rt=new T.Quaternion(),
    u=new T.Vector3(),dF=new T.Vector3(),aw=new T.Vector3(),ap=new T.Vector3(),fp=new T.Vector3(),cr=new T.Vector3(),a1=new T.Vector3(),r1=new T.Vector3(),rp=new T.Vector3(),dp=new T.Vector3();
  const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);},giro=x=>{while(x>Math.PI)x-=2*Math.PI;while(x<-Math.PI)x+=2*Math.PI;return x;};
  /* w = peso del saluto (rampa). Da chiamare DOPO la clip e DOPO la regola delle spalle: non sposta spalla, gomito, polso ne' dita. */
  /* MISURATO (omero che ruotava a 300-480 gradi/s a mani ferme): il mixer non riscrive un osso la cui traccia non e' cambiata dal fotogramma
     prima, e la rotazione si sommava a quella gia' scritta. Ogni fotogramma riparte dalla posa NON risolta: un osso che nessuno ha riscritto
     (porta ancora il valore scritto qui) torna a com'era prima della risoluzione. */
  const _eq=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)+Math.abs(a.z-b.z)+Math.abs(a.w-b.w)<1e-7;
  const riparti=()=>{for(const A of lati){if(!A.fatto)continue;for(let i=0;i<A.oo.length;i++)if(_eq(A.oo[i].quaternion,A.post[i]))A.oo[i].quaternion.copy(A.pre[i]);A.fatto=false;}};
  return function(w){riparti();if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST)av.userData.d256=null;if(!(w>0))return;const kw=sm(0,0.5,w);
    for(const A of lati){A.U.parent.updateWorldMatrix(true,false);A.U.parent.getWorldQuaternion(Qp).normalize();/* la corporatura scala le ossa in modo non uniforme: il quaternione di mondo letto dalla matrice non e' unitario (misurato: norma 0,993 a sinistra) */Qu.copy(Qp).multiply(A.U.quaternion);Lw.copy(Qu).multiply(A.L.quaternion);Hw.copy(Lw).multiply(A.H.quaternion);
      if(A.TU)TUw.copy(Qu).multiply(A.TU.quaternion);if(A.TL)TLw.copy(Lw).multiply(A.TL.quaternion);
      u.copy(A.aU).applyQuaternion(Qu).normalize();dF.copy(A.aF).applyQuaternion(Lw).normalize();aw.copy(A.cal.asse).applyQuaternion(Qu).normalize();
      const au=aw.dot(u),fu=dF.dot(u);ap.copy(aw).addScaledVector(u,-au);fp.copy(dF).addScaledVector(u,-fu);const la=ap.length(),lf=fp.length();if(la<1e-4||lf<1e-4)continue;
      const k=kw*sm(8,18,Math.atan2(lf,fu)*180/Math.PI);/* a braccio quasi disteso il piano della cerniera non e' definito: la risoluzione entra fra 8 e 18 gradi di flessione */if(!(k>0))continue;
      const c=(A.s0-au*fu)/(la*lf);if(!(Math.abs(c)<=1))continue;for(let i=0;i<A.oo.length;i++)A.pre[i].copy(A.oo[i].quaternion);const be=Math.acos(c),al=Math.atan2(u.dot(cr.crossVectors(ap,fp)),ap.dot(fp));
      let th=0,best=null;for(const t of [giro(al-be),giro(al+be)]){Rt.setFromAxisAngle(u,t);Q1.copy(Rt).multiply(Qu);a1.copy(A.cal.asse).applyQuaternion(Q1);r1.copy(A.rF).applyQuaternion(Q1);
        const pos=cr.crossVectors(a1,u).dot(dF)>0;/* la flessione e' la rotazione POSITIVA intorno all'asse, contata dal braccio DISTESO (non dal riferimento, che e' gia' un po' flesso): il gomito piega da una parte sola */
        if(best===null||(pos&&!best.pos)||(pos===best.pos&&Math.abs(t)<Math.abs(best.t)))best={t,pos};}
      th=best.t;if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST){(av.userData.d256||(av.userData.d256={}))[A.U.name]=[+c.toFixed(4),+(th*57.2958).toFixed(1),+k.toFixed(3),+(al*57.2958).toFixed(1),+(be*57.2958).toFixed(1),best.pos?1:0];}/* [giro 261] solo sonde: cosa ha scelto la risoluzione */Rt.setFromAxisAngle(u,th);Q1.copy(Rt).multiply(Qu);a1.copy(A.cal.asse).applyQuaternion(Q1).normalize();r1.copy(A.rF).applyQuaternion(Q1);
      rp.copy(r1).addScaledVector(a1,-a1.dot(r1));dp.copy(dF).addScaledVector(a1,-a1.dot(dF));const ph=Math.atan2(a1.dot(cr.crossVectors(rp,dp)),rp.dot(dp));
      Bw.setFromAxisAngle(a1,ph).multiply(Q1).multiply(A.cal.ref);/* avambraccio = riferimento + flessione pura, nel mondo */
      Rt.setFromAxisAngle(u,th*k);Q2.copy(Rt).multiply(Qu);/* omero ruotato sul proprio asse (peso k) */
      if(!(typeof window!=='undefined'&&window.__CPM_NO_G261)){Lw.normalize();Bw.normalize();}/* [giro 261 · C] i due quaternioni non sono unitari (ossa con scala non uniforme): con prodotto >= 1 la mescola restava ferma sul primo fino a k=1 e poi saltava (misurato: avambraccio destro 13,7 gradi in un fotogramma all'uscita dal saluto) */
      if(Lw.dot(Bw)<0)Bw.set(-Bw.x,-Bw.y,-Bw.z,-Bw.w);Q1.copy(Lw).slerp(Bw,k);/* le due orientazioni portano l'avambraccio nella stessa direzione: fra l'una e l'altra c'e' solo una rotazione intorno all'avambraccio */
      A.U.quaternion.copy(Qp).invert().multiply(Q2).normalize();Rt.copy(Q2).invert();A.L.quaternion.copy(Rt).multiply(Q1).normalize();if(A.TU)A.TU.quaternion.copy(Rt).multiply(TUw).normalize();
      Rt.copy(Q1).invert();A.H.quaternion.copy(Rt).multiply(Hw).normalize();if(A.TL)A.TL.quaternion.copy(Rt).multiply(TLw).normalize();
      for(let i=0;i<A.oo.length;i++)A.post[i].copy(A.oo[i].quaternion);A.fatto=true;}};}catch(_e){return null;}}
/* [giro 261 · C · dubbio 1 del giro 256] L'INGRESSO GRADUALE DELLA REGOLA DELLE SPALLE NEL SALUTO. Dopo la clip del saluto la regola
   (_spalle146) passa una seconda volta, ma solo a saluto in corso: al primo fotogramma del saluto entrava tutta insieme, e all'ultimo usciva
   tutta insieme. Qui entra ed esce in rampa: nei primi RAMPA261 della dissolvenza (0,2 s di scena su 0,5) le ossa che la regola tocca
   (clavicole, omeri, avambracci, mani e l'attacco dell'omero) stanno fra la posa prima della regola e quella dopo. Oltre, la regola vale
   intera come prima. La memoria della regola (uscita registrata) viene allineata alla posa mescolata, cosi' al fotogramma dopo riparte
   dall'ingresso giusto e niente si accumula. Rosso __CPM_NO_G261 (e __CPM_NO_G261C per la sola rampa): la regola entra di colpo. */
const RAMPA261=0.40;
function _spalleRampa261(av,lin){const B=_ossa23(av);const no=(typeof window!=='undefined'&&(window.__CPM_NO_G261||window.__CPM_NO_G261C));
  const R0=(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&typeof window!=='undefined'&&window.__CPM_RAMPA261>0)?+window.__CPM_RAMPA261:RAMPA261;/* solo sonde: prova un'altra durata */let r=Math.max(0,Math.min(1,(lin||0)/R0));r=r*r*(3-2*r);if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST)av.userData.r261v=no?1:r;
  if(no||r>=1||!B||typeof THREE==='undefined'){const m0=_spalle146(B);if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST)av.userData.m261=m0?1:0;return m0;}
  const T=THREE,M=av.userData._r261||(av.userData._r261=(()=>{const o=[B.clavicle_l,B.clavicle_r,B.upperarm_l,B.upperarm_r,B.lowerarm_l,B.lowerarm_r,B.hand_l,B.hand_r].filter(Boolean),U=[B.upperarm_l,B.upperarm_r].filter(Boolean);
    return{o,q:o.map(()=>new T.Quaternion()),U,p:U.map(()=>new T.Vector3()),tq:new T.Quaternion(),ta:new T.Quaternion(),tp:new T.Vector3()};})());
  for(let i=0;i<M.o.length;i++)M.q[i].copy(M.o[i].quaternion);for(let i=0;i<M.U.length;i++)M.p[i].copy(M.U[i].position);
  const mosso=_spalle146(B);if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST)av.userData.m261=mosso?1:0;
  for(let i=0;i<M.o.length;i++){const b=M.o[i],u=b.userData;M.tq.copy(b.quaternion);const n0=M.q[i].length(),n1=M.tq.length();if(!(n0>1e-6)||!(n1>1e-6))continue;
    /* i quaternioni che la regola scrive vengono da orientazioni di mondo di ossa con scala non uniforme: NON sono unitari (lezione del giro 256). Si mescolano
       la direzione (unitaria) e la norma separatamente, cosi' a r=1 la posa e' ESATTAMENTE quella della regola (misurato: senza, 3-4 gradi di gradino a fine rampa) */
    const nn=n0+(n1-n0)*r;M.ta.copy(M.tq).normalize();b.quaternion.copy(M.q[i]).normalize().slerp(M.ta,r).normalize();b.quaternion.set(b.quaternion.x*nn,b.quaternion.y*nn,b.quaternion.z*nn,b.quaternion.w*nn);
    if(u.q146bo&&u.q146bo.equals(M.tq))u.q146bo.copy(b.quaternion);}
  for(let i=0;i<M.U.length;i++){const b=M.U[i],u=b.userData;M.tp.copy(b.position);b.position.copy(M.p[i]).lerp(M.tp,r);if(u.p146bo&&u.p146bo.equals(M.tp))u.p146bo.copy(b.position);if(u.p23o&&u.p23o.equals(M.tp))u.p23o.copy(b.position);}
  for(let i=0;i<M.o.length;i++)M.o[i].updateMatrixWorld(true);
  return mosso;}
function _salutoClip240(av,pkgR,scelta){try{const T=THREE;if(!av||!pkgR||!pkgR.animations)return null;
  const vuole=(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&typeof window!=='undefined'&&window.__CPM_CLIP240)||null;/* solo sonde: prova l'altra clip */
  let c0=null;for(const n of (vuole?[vuole]:(scelta&&_CLIP240.includes(scelta))?[scelta].concat(_CLIP240.filter(x=>x!==scelta)):_CLIP240)){c0=pkgR.animations.find(c=>c&&c.name===n)||null;if(c0)break;}if(!c0)return null;/* [giro 256] la clip scelta per questa serata; l'altra resta il ripiego se la prima mancasse dal file */
  const tr=c0.tracks.filter(t=>{const m=/^(.*)\.quaternion$/.exec(t.name);return !!(m&&_OSSA240.test(m[1]));});if(tr.length<8)return null;
  const clip=new T.AnimationClip('saluto240',c0.duration,tr),mx=new T.AnimationMixer(av),act=mx.clipAction(clip);
  const ossa=[];av.traverse(o=>{if(o.isBone&&_OSSA240.test(o.name)&&tr.some(t=>t.name===o.name+'.quaternion'))ossa.push(o);});if(ossa.length<8)return null;
  const q0=ossa.map(()=>new T.Quaternion()),qt=new T.Quaternion();let vivo=false;
  return{dur:c0.duration,nome:c0.name,ossa:ossa.length,cerniera:!!(_g256()&&_CER256[c0.name]),
    /* w 0..1 dalla rampa del tick, t = tempo di scena del saluto. Va chiamato DOPO la posa a riposo (che e' il punto di partenza). */
    applica(w,t){if(!(w>0)){if(vivo){act.stop();vivo=false;}return;}
      for(let i=0;i<ossa.length;i++)q0[i].copy(ossa[i].quaternion);
      if(!vivo){act.play();act.paused=true;vivo=true;}act.setEffectiveWeight(1);act.time=Math.max(0,Math.min(c0.duration-0.002,t||0));mx.update(0);
      if(w<1)for(let i=0;i<ossa.length;i++){qt.copy(q0[i]).slerp(ossa[i].quaternion,w);ossa[i].quaternion.copy(qt);}}};}catch(_e){return null;}}
/* ════════════════════════════════════════════════════════════════════════
   [giro 240 · PO-500 decisione PO «Sì, nella 197»] PELLE E CAPELLI DALLA FIGURINA IN TUTTE LE SCENE. Lo stesso metodo della serata
   (giro 225): capelli dalla classe h dell'indice dei volti, pelle dal colore p misurato sul ritratto, sui soli pixel di pelle dei
   materiali del corpo. Ogni scena ha le sue luci: RESA240 e' la compensazione misurata scena per scena (sonda misura-pelle-240).
   Chi non ha figurina (arbitro, panchine, mascotte, assistenti, presentatori) resta com'era. Rosso window.__CPM_NO_G240.
   ════════════════════════════════════════════════════════════════════════ */
const ESP240=[-0.10,0.27,0.28];
/* [giro 433 · PO-687] LA CARNAGIONE «SCURA» RESTAVA PIU' CHIARA DEL RITRATTO. pelle-240 confronta il centro del viso (mediana del riquadro
   x 40-60 % · y 36-50 % del ritratto, cioe' naso e zigomi, i punti piu' illuminati) col centro del viso 3D, e li' le scure stavano entro
   soglia (CIE76 mediana 5,1-6,1, massimo 11,9). Ma sui visi scuri il centro illuminato e' piu' chiaro del viso intero di quanto lo sia sui
   chiari: sulla pelle dell'INTERO viso (misura-433, 168 visi di notte, 84 al tramonto e di giorno) il 3D era piu' chiaro del ritratto di
   +6,5/+6,9/+6,7 L* sulle scure contro +1,4/+2,1/+1,8 sulle chiare. La correzione abbassa la sola tinta delle «scura» (classe k dell'indice
   dei volti, settimo argomento di _pelle225): le altre carnagioni non cambiano di un bit. Rosso window.__CPM_NO_G433. */
const SCURA433=[0.80,0.80,0.80];
const _g433=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G433);/* esponente per canale, misurato su 22 visi della partita (notte −0,12/0,34/0,29 · giorno −0,10/0,23/0,27 · tramonto −0,08/0,25/0,28) */
const RESA240={partita:{day:[1.21,0.706,0.567],dusk:[1.224,0.732,0.609],night:[1.13,0.62,0.535]},/* una per ora del giorno, tarata sulle luci di base (ingresso e gioco). Premiazione e festa aggiungono luci TRANSITORIE (fuochi, flash): tingono i visi per un istante come tingono tutto il resto, e non si compensano */
  parata:{eroe:[0.351,0.214,0.183],'tetto-sx':[0.656,0.444,0.411],'tetto-dx':[0.239,0.15,0.118]},serata:[0.762,0.36,0.287],'ritiro-day':[3.16,1.72,1.90],'ritiro-dusk':[2.62,1.76,1.83],
  spogliatoio:{compagno:[2.8,2.6,2.1],eroe:[5.6,4.36,3.8],mister:[2.35,1.46,1.22]}};/* [giro 858] eroe e mister ritarati col testimone 240 (eroe dE 12,8 -> sotto 12); quelli del giro 854 restano col rosso */
const RESA240_SPOG854={compagno:[2.8,2.6,2.1],eroe:[4.7,4.0,3.5],mister:[2.5,1.8,1.45]};/* [giro 854] lo spogliatoio prima della partita: una per ruolo (l'eroe siede al centro sotto la plafoniera, il mister sta in piedi vicino al riempimento basso). MISURATA con spogliatoio-854 (testimone 240 a scena ferma a 6 s, CIE76 contro il viso della figurina) *//* [giro 489] campo del ritiro, una per ora: MISURATA con misura-489.mjs (CPM_PELLE, tre iterazioni sui 12 visi della foto di squadra, telefono). Fattori alti perche' le luci della scena sono quelle di un prato, non dei riflettori: vedi rapporto 489 *//* parata: i corpi sul tetto guardano ai due lati del viale, e la luce (x4) li prende in modo diverso: una compensazione per lato */
/* [giro 602 · PO-632, dubbio 3 del giro 331 «Media e ritaratura»] la parata era tarata col riquadro piccolo (lato 10%): col riquadro del giro 331
   (lato 36%) stava a mediana 9,3 · massima 11 su soglia 12 (eroe troppo giallo, tetto scuro). Ritarata per lato col fattore vecchio x media geometrica
   di fL(figurina)/fL(reso) sui corpi misurati (la parata non cambia con l'ora). Riprende il metodo del giro 438, mai unito, rimisurato su main.
   Rosso window.__CPM_NO_G602 = valori di prima. */
const RESA240_PARATA_331={eroe:[0.362,0.267,0.255],'tetto-sx':[0.47,0.37,0.355],'tetto-dx':[0.179,0.111,0.090]};
function resa240(scena,tod,fase){try{const t=(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&typeof window!=='undefined'&&window.__CPM_RESA240)||null;if(t)return t;const r=(scena==='parata'&&typeof window!=='undefined'&&window.__CPM_NO_G602)?RESA240_PARATA_331:(scena==='spogliatoio'&&typeof window!=='undefined'&&window.__CPM_NO_G858)?RESA240_SPOG854:RESA240[scena];if(Array.isArray(r))return r;if(scena!=='partita')return (r&&(r[fase]||r.eroe))||[1,1,1];return (r&&(r[tod]||r.night))||[1,1,1];}catch(_e){return [1,1,1];}}
/* un corpo CGTrader delle cerimonie (corpoCG23) prende capelli e pelle della figurina di `chiave`; ritorna l'aspetto o null */
function figurina240(av,chiave,scena,ruolo,tipo){try{if(!av)return null;av.userData.chi240={nome:chiave||null,ruolo:ruolo||null};if(!_g240()||!chiave)return null;const fg=aspettoFigurina225(chiave,tipo);if(!fg)return null;
  av.userData.fig240=fg;av.userData.scena240=scena;if(fg.hair){try{cgCapelli142(av,{hair:fg.hair});}catch(_e){}}if(fg.p)_pelle225(av,fg.p,true,resa240(scena,null,ruolo),true,ESP240,fg.k);if(_g470())testa470(av,fg);/* [giro 470] testa definitiva anche nelle cerimonie (accesa di default dal 496) */return fg;/* come la serata: materiali in lineare (_linMat178) + compensazione delle luci della scena */}catch(_e){return null;}}
/* la mappa dei capelli puo' arrivare dopo e sostituire il materiale della testa: si richiama ogni tanto (costa un confronto) */
function rifaiPelle240(av){try{const u=av&&av.userData;if(u&&u.fig240&&u.fig240.p)_pelle225(av,u.fig240.p,true,resa240(u.scena240,null,u.chi240&&u.chi240.ruolo),true,ESP240,u.fig240.k);}catch(_e){}}
/* TESTIMONE (solo con window.__CPM_G240W={chiedi:true}, armato dalla sonda/guardiano pelle-240): per ogni corpo CGTrader visibile della
   scena, chi e' (userData.chi240 sul corpo o su un genitore), che testa ha (variante dei capelli) e il COLORE RESO del viso: primo piano
   del viso con le luci e lo sviluppo della scena, mediana dei pixel di pelle al centro. Sola lettura: un fotogramma di prova per corpo. */
/* [giro 532 · PO-730] TESTIMONE «STESSA ZONA DEL RITRATTO» (solo con window.__CPM_G240W.rif532, sola lettura). Il primo piano del testimone
   240 legge la pelle RESA del viso; qui, con la stessa camera e sugli STESSI pixel, si disegna la sola testa cotta col ritratto com'e'
   (trama cotta, senza luci ne' compensazioni, uscita lineare: i valori sRGB della figurina) e il resto del corpo in verde puro, che si scarta.
   r.rif532 = mediana del ritratto su quei pixel, r.reso532 = mediana della resa sugli stessi pixel: il confronto della decisione PO 02/12. */
function _rif532(renderer,cam2,c,px,n,R,Wd,Hd,r,W){try{const T=THREE,S=TESTE470;let av=null;for(let x=c.ms[0],k=0;x&&k<16&&!av;x=x.parent,k++)if(x.userData&&x.userData.testa470)av=x;
  const U=av&&av.userData.testa470;r.cotta532=!!(U&&U.tex&&U.pronta);if(!r.cotta532)return;
  const tmp=[],verde=new T.MeshBasicMaterial({color:0x00ff00,skinning:true,toneMapped:false,fog:false}),rit=new T.MeshBasicMaterial({map:U.tex,skinning:true,toneMapped:false,fog:false}),sw=[];tmp.push(verde,rit);
  for(const m of c.ms){const a=Array.isArray(m.material)?m.material:[m.material];sw.push([m,m.material]);const nx=a.map(mt=>{const f=mt&&S.fatti&&S.fatti.get(mt);return (f&&f.K)?rit:verde;});m.material=Array.isArray(m.material)?nx:nx[0];}
  const oe=renderer.outputEncoding,ac=renderer.autoClear,cc=renderer.getClearColor(new T.Color()),ca=renderer.getClearAlpha(),tm=renderer.toneMapping;
  try{renderer.outputEncoding=T.LinearEncoding;renderer.toneMapping=T.NoToneMapping;renderer.setClearColor(0x00ff00,1);renderer.autoClear=false;renderer.clear(true,true,true);for(const m of c.ms)if(m.visible)renderer.render(m,cam2);
    const gl=renderer.getContext(),p2=new Uint8Array(n*n*4);gl.readPixels(Math.round(Wd/2)-R,Math.round(Hd/2)-R,n,n,gl.RGBA,gl.UNSIGNED_BYTE,p2);
    const a=[[],[],[]],b=[[],[],[]];for(let i=0;i<px.length;i+=4){if(!(px[i]>px[i+1]&&px[i+1]>px[i+2]&&px[i]>70))continue;if(p2[i]<8&&p2[i+1]>247&&p2[i+2]<8)continue;if(p2[i]+p2[i+1]+p2[i+2]<30)continue;for(let k=0;k<3;k++){a[k].push(p2[i+k]);b[k].push(px[i+k]);}}
    const md=z=>{z.sort((x,y)=>x-y);return z[z.length>>1];};r.px532=a[0].length;if(a[0].length>=30){r.rif532=a.map(md);r.reso532=b.map(md);}
    if(W.foto532&&W.foto532.length<(W.fotoMax532||0)){const fx=(buf)=>{const cv=document.createElement('canvas');cv.width=cv.height=n;const g=cv.getContext('2d'),im=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n*4;x++)im.data[y*n*4+x]=(x%4===3)?255:buf[(n-1-y)*n*4+x];g.putImageData(im,0,0);return cv.toDataURL('image/png');};W.foto532.push({nome:r.nome,resa:fx(px),ritratto:fx(p2)});}
  }finally{renderer.outputEncoding=oe;renderer.toneMapping=tm;renderer.autoClear=ac;renderer.setClearColor(cc,ca);for(const [m,mt] of sw)m.material=mt;for(const t of tmp)t.dispose();}}catch(_e){r.err532=String(_e&&_e.message||_e);}}
function misuraPelle240(scena,renderer,scene,camera){try{if(typeof window==='undefined'||typeof THREE==='undefined')return;const W=window.__CPM_G240W;if(!W||!W.chiedi||!renderer||!scene)return;
  if(W.scena&&String(scena).indexOf(W.scena)!==0)return;W.chiedi=false;const T=THREE,per=new Map();
  scene.traverseVisible(o=>{if(!o.isSkinnedMesh||!o.skeleton||!o.skeleton.bones||!o.skeleton.bones.length)return;const k=o.skeleton.bones[0];let c=per.get(k);if(!c){c={ms:[],bs:o.skeleton.bones};per.set(k,c);}c.ms.push(o);});
  const gl=renderer.getContext(),Wd=gl.drawingBufferWidth,Hd=gl.drawingBufferHeight,cam2=new T.PerspectiveCamera(30,Wd/Math.max(1,Hd),0.03,80),out={scena,t:+(performance.now()/1000).toFixed(2),corpi:[],altri:0};
  const up=new T.Vector3(0,1,0),a=new T.Vector3(),b=new T.Vector3(),hp=new T.Vector3(),side=new T.Vector3(),fwd=new T.Vector3(),face=new T.Vector3(),su=new T.Vector3();
  /* veli, fasci e anelli trasparenti (il segnale dell'eroe, gli stacchi) non fanno parte del viso: durante i primi piani si nascondono (misurato: il primo piano dell'eroe in gioco usciva scuro in tutti e due i bracci) */
  const veli=[];scene.traverseVisible(o=>{if((o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh&&o.material&&!Array.isArray(o.material)&&o.material.transparent)||o.isSprite)veli.push(o);});for(const o of veli)o.visible=false;
  /* oggetti piccoli (coppa, medaglie, pallone) vicini a un viso: nascosti per il solo primo piano di quel corpo (misurato: l'oro della coppa alzata dall'eroe passava per pelle) */
  const ogg=[];scene.traverseVisible(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!o.geometry)return;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const bs=o.geometry.boundingSphere;if(bs&&bs.radius*Math.max(o.matrixWorld.elements[0]||1,1e-3)<3){ogg.push(o);}});const vic=[],pw=new T.Vector3();
  per.forEach(c=>{const B={};for(const x of c.bs){if(/^(head|neck_01|upperarm_l|upperarm_r|foot_l)$/.test(x.name)&&!B[x.name])B[x.name]=x;}
    let testa=null,tinti=0;for(const m of c.ms){for(const mt of (Array.isArray(m.material)?m.material:[m.material])){if(!mt)continue;const nm=(mt.userData&&mt.userData.base225==='Material.002')?(/^KorwardNativeHair_/.test(mt.name)?mt.name:'Material.002'):mt.name;
      if(nm==='Material.002'||/^KorwardNativeHair_/.test(nm))testa=/^KorwardNativeHair_/.test(nm)?nm.slice(18):'originale';if(mt.userData&&mt.userData.pelle225)tinti++;}}
    if(!testa||!B.head||!B.upperarm_l||!B.upperarm_r){out.altri++;return;}
    let chi=null;for(let x=c.ms[0],k=0;x&&k<14&&!chi;x=x.parent,k++)if(x.userData&&x.userData.chi240)chi=x.userData.chi240;
    const r={nome:(chi&&chi.nome)||null,ruolo:(chi&&chi.ruolo)||null,tipo:(chi&&chi.tipo)||null,salto:(chi&&chi.salto)|0,/* [giro 553] lo staff porta una figurina «mister» (tipo, salto): il guardiano la cerca con quelli */capelli:testa,tinti,reso:null,px:0};if(W.dettagli){r.mats=[];for(const m of c.ms)for(const mt of (Array.isArray(m.material)?m.material:[m.material])){if(mt&&mt.map)r.mats.push({n:mt.name,b:(mt.userData&&mt.userData.base225)||null,enc:mt.map.encoding,col:mt.color?mt.color.getHexString():null,em:mt.emissive?mt.emissive.getHexString():null,u:(mt.userData&&mt.userData.u225)?[+mt.userData.u225.x.toFixed(3),+mt.userData.u225.y.toFixed(3),+mt.userData.u225.z.toFixed(3)]:null,lin:mt.userData&&mt.userData.lin240,tipo:mt.type,mesh:m.name});}}if(!r.nome&&!W.tutti){out.corpi.push(r);return;}/* i corpi senza nome si contano e basta: il primo piano costa un fotogramma */
    try{B.head.getWorldPosition(hp);B.upperarm_r.getWorldPosition(a);B.upperarm_l.getWorldPosition(b);side.copy(a).sub(b);side.y=0;if(side.lengthSq()<1e-8)throw 0;side.normalize();fwd.copy(up).cross(side).normalize();
      let k=1;if(B.foot_l){B.foot_l.getWorldPosition(a);const h=hp.y-a.y;if(h>0.6&&h<3)k=h/1.5;}
      /* il viso segue il collo: in corsa la testa e' piegata in avanti e un primo piano «orizzontale» inquadrava i capelli (misurato sull'eroe in gioco) */
      if(B.neck_01){B.neck_01.getWorldPosition(a);su.copy(hp).sub(a);if(su.lengthSq()>1e-6){su.normalize();fwd.addScaledVector(su,-fwd.dot(su));if(fwd.lengthSq()>1e-6)fwd.normalize();}else su.copy(up);}else su.copy(up);
      face.copy(hp).addScaledVector(su,0.07*k).addScaledVector(fwd,0.09*k);cam2.up.copy(su);cam2.position.copy(face).addScaledVector(fwd,0.48*k);/* vicina: a 1,25 un compagno in fila finiva fra la camera e il viso (misurato: «viso» rosso maglia) */cam2.lookAt(face);cam2.updateMatrixWorld(true);
      vic.length=0;for(const o of ogg){if(o.visible&&pw.setFromMatrixPosition(o.matrixWorld).distanceTo(hp)<2.2*k){o.visible=false;vic.push(o);}}
      /* gli ALTRI corpi non fanno parte di questo viso: nella festa i compagni si abbracciano e una maglia finiva davanti al primo piano (misurato: «viso» 247,104,92 = rosso maglia) */
      per.forEach(o2=>{if(o2!==c)for(const m of o2.ms){if(m.visible){m.visible=false;vic.push(m);}}});
      renderer.render(scene,cam2);for(const o of vic)o.visible=true;const R=Math.max(4,Math.min(Math.floor((Math.min(Wd,Hd)-2)/2),Math.round(Hd*((W.raggio>0&&W.raggio<=0.3)?W.raggio:0.05)))),n=2*R+1,px=new Uint8Array(n*n*4);/* [giro 331] il lato del riquadro letto lo puo' chiedere chi arma il testimone (W.raggio, frazione dell'altezza; senza, il 5% di sempre). MISURATO nella serata: il primo piano punta 7 cm sopra l'osso della testa, cioe' alla BOCCA; con la testa che si muove nel saluto il riquadro del 5% cade ora sulle labbra (194,110,93) ora sulla guancia (224,170,141), e lo stesso viso sta a 2,4 o a 27 dalla figurina. Con un riquadro largo la mediana e' della pelle del viso, non del punto dove cade il centro */gl.readPixels(Math.round(Wd/2)-R,Math.round(Hd/2)-R,n,n,gl.RGBA,gl.UNSIGNED_BYTE,px);
      const q=[[],[],[]];for(let i=0;i<px.length;i+=4){if(px[i]>px[i+1]&&px[i+1]>px[i+2]&&px[i]>70){q[0].push(px[i]);q[1].push(px[i+1]);q[2].push(px[i+2]);}}
      r.px=q[0].length;if(q[0].length>=30)r.reso=q.map(z=>{z.sort((x,y)=>x-y);return z[z.length>>1];});if(W.rif532)_rif532(renderer,cam2,c,px,n,R,Wd,Hd,r,W);if(W.foto&&W.foto.length<(W.fotoMax||0)){try{const S=Math.min(Wd,Hd,360),fx=new Uint8Array(S*S*4);gl.readPixels(Math.round(Wd/2-S/2),Math.round(Hd/2-S/2),S,S,gl.RGBA,gl.UNSIGNED_BYTE,fx);const cv=document.createElement('canvas');cv.width=S;cv.height=S;const g2=cv.getContext('2d'),im=g2.createImageData(S,S);for(let y=0;y<S;y++)for(let x=0;x<S*4;x++){const v=fx[(S-1-y)*S*4+x];im.data[y*S*4+x]=(x%4===3)?255:v;}g2.putImageData(im,0,0);W.foto.push(cv.toDataURL('image/jpeg',0.85));}catch(_e){}}}catch(_e){}
    out.corpi.push(r);});
  for(const o of veli)o.visible=true;
  out.maschera={stato:_MASC240.stato,capelli:_MASC240.cap};
  if(camera)renderer.render(scene,camera);(W.esiti=W.esiti||[]).push(out);}catch(_e){try{if(window.__CPM_G240W)window.__CPM_G240W.errore=String(_e&&_e.message||_e);}catch(_e2){}}}
/* [giro 869 · PO-1090] TESTIMONE DELLA CALOTTA (sola lettura, solo con window.__CPM_G869W={chiedi:true}). Il metro di pelle-240 (giro 532:
   stessa camera, stessi pixel, ritratto cotto contro resa) portato sui CAPELLI: primo piano dall'alto-davanti sulla sommita' della testa;
   i pixel della chioma sono quelli dove la maschera della chioma cotta (cov8, mk496) vale piu' di meta'. r.rif = mediana del ritratto su
   quei pixel (trama cotta senza luci), r.reso = mediana della resa con le luci della scena, r.px = quanti pixel. */
function misuraCalotta869(av,renderer,scene,camera){try{if(typeof window==='undefined'||typeof THREE==='undefined'||!av||!renderer)return;const W=window.__CPM_G869W;if(!W||!W.chiedi)return;W.chiedi=false;
  const T=THREE,U=av.userData&&av.userData.testa470,S=TESTE470,r={pronta:!!(U&&U.pronta&&U.tex),px:0,rif:null,reso:null};
  const mk=U&&U.rit&&U.rit.mk496;r.maschera=!!mk;if(!r.pronta||!mk){(W.esiti=W.esiti||[]).push(r);return;}
  let head=null,neck=null;const ms=[];av.traverse(o=>{if(o.isBone){if(o.name==='head'&&!head)head=o;else if(o.name==='neck_01'&&!neck)neck=o;}if(o.isSkinnedMesh&&o.visible)ms.push(o);});if(!head){(W.esiti=W.esiti||[]).push(r);return;}
  av.updateMatrixWorld(true);const hp=new T.Vector3(),np=new T.Vector3(),su=new T.Vector3(0,1,0),fwd=new T.Vector3(0,0,1);head.getWorldPosition(hp);
  if(neck){neck.getWorldPosition(np);su.copy(hp).sub(np);if(su.lengthSq()>1e-6)su.normalize();else su.set(0,1,0);}
  fwd.set(0,0,1).applyQuaternion(av.getWorldQuaternion(new T.Quaternion()));fwd.addScaledVector(su,-fwd.dot(su));if(fwd.lengthSq()<1e-6)fwd.set(0,0,1);fwd.normalize();
  const gl=renderer.getContext(),Wd=gl.drawingBufferWidth,Hd=gl.drawingBufferHeight,cam2=new T.PerspectiveCamera(30,Wd/Math.max(1,Hd),0.03,80);
  const mira=hp.clone().addScaledVector(su,0.16);cam2.up.copy(fwd).multiplyScalar(-1);cam2.position.copy(mira).addScaledVector(su,0.62).addScaledVector(fwd,0.18);cam2.lookAt(mira);cam2.updateMatrixWorld(true);
  const R=Math.max(4,Math.min(Math.floor((Math.min(Wd,Hd)-2)/2),Math.round(Hd*0.45))),n=2*R+1,x0=Math.round(Wd/2)-R,y0=Math.round(Hd/2)-R,leggi=()=>{const b=new Uint8Array(n*n*4);gl.readPixels(x0,y0,n,n,gl.RGBA,gl.UNSIGNED_BYTE,b);return b;};
  const vic=[];scene.traverseVisible(o=>{if(o.isMesh&&!o.isSkinnedMesh){let x=o,mio=false;for(let k=0;x&&k<20;x=x.parent,k++)if(x===av){mio=true;break;}if(!mio){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const c=o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);if(c.distanceTo(hp)<0.6){o.visible=false;vic.push(o);}}}});
  renderer.render(scene,cam2);const px=leggi();for(const o of vic)o.visible=true;
  const tmp=[],sw=[],oe=renderer.outputEncoding,ac=renderer.autoClear,cc=renderer.getClearColor(new T.Color()),ca=renderer.getClearAlpha(),tm=renderer.toneMapping;
  const verde=new T.MeshBasicMaterial({color:0x00ff00,skinning:true,toneMapped:false,fog:false}),rit=new T.MeshBasicMaterial({map:U.tex,skinning:true,toneMapped:false,fog:false}),cop=new T.MeshBasicMaterial({map:mk,skinning:true,toneMapped:false,fog:false});tmp.push(verde,rit,cop);
  const con=(mt)=>{for(const m of ms){const a=Array.isArray(m.material)?m.material:[m.material];sw.push([m,m.material]);const nx=a.map(x=>{const f=x&&S.fatti&&S.fatti.get(x);return (f&&f.K)?mt:verde;});m.material=Array.isArray(m.material)?nx:nx[0];}};
  const via=()=>{while(sw.length){const [m,mt]=sw.pop();m.material=mt;}};
  let p2,p3;try{renderer.outputEncoding=T.LinearEncoding;renderer.toneMapping=T.NoToneMapping;renderer.setClearColor(0x00ff00,1);renderer.autoClear=false;
    con(rit);renderer.clear(true,true,true);for(const m of ms)renderer.render(m,cam2);p2=leggi();via();
    con(cop);renderer.clear(true,true,true);for(const m of ms)renderer.render(m,cam2);p3=leggi();via();
  }finally{via();renderer.outputEncoding=oe;renderer.toneMapping=tm;renderer.autoClear=ac;renderer.setClearColor(cc,ca);for(const t of tmp)t.dispose();}
  const a=[[],[],[]],b=[[],[],[]];for(let i=0;i<px.length;i+=4){if(p3[i+1]>247&&p3[i]<8&&p3[i+2]<8)continue;if(p3[i]<128)continue;if(p2[i+1]>247&&p2[i]<8&&p2[i+2]<8)continue;for(let k=0;k<3;k++){a[k].push(p2[i+k]);b[k].push(px[i+k]);}}
  const md=z=>{z.sort((x,y)=>x-y);return z[z.length>>1];};r.px=a[0].length;if(r.px>=30){r.rif=a.map(md);r.reso=b.map(md);}
  if(W.foto){try{const fx=(buf)=>{const cv=document.createElement('canvas');cv.width=cv.height=n;const g=cv.getContext('2d'),im=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n*4;x++)im.data[y*n*4+x]=(x%4===3)?255:buf[(n-1-y)*n*4+x];g.putImageData(im,0,0);return cv.toDataURL('image/png');};r.foto={resa:fx(px),ritratto:fx(p2),maschera:fx(p3)};}catch(_e){}}
  if(camera)renderer.render(scene,camera);(W.esiti=W.esiti||[]).push(r);}catch(_e){try{if(window.__CPM_G869W)window.__CPM_G869W.errore=String(_e&&_e.message||_e);}catch(_e2){}}}
/* misura delle DUE braccia (sola lettura, guardiano presentazione-225 e sonda misura-240): distanza fra le mani, mani e gomiti dall'asse
   del busto e dalla testa, quota delle mani sulle spalle. Unita' di mondo. */
/* [giro 256] sola lettura per guardiano e sonda: orientazione nel mondo di omero e avambraccio (per gli scatti fra un fotogramma e l'altro) e
   scarto GEOMETRICO dell'avambraccio dal piano della cerniera, per lato (gradi; 0 = nel piano del riferimento). */
function orient256(av){try{const T=THREE,B=av.userData._bm256||(av.userData._bm256=(()=>{const o={};av.traverse(x=>{if(x.isBone&&/^(upperarm|lowerarm|hand)_[lr]$/.test(x.name))o[x.name]=x;});return o;})());av.updateMatrixWorld(true);
  const pk=av.userData.pkg256||null,o={},G=180/Math.PI;for(const k of ['l','r']){const U=B['upperarm_'+k],L=B['lowerarm_'+k],H=B['hand_'+k];if(!U||!L||!H)return null;
    const qu=U.getWorldQuaternion(new T.Quaternion()).normalize(),ql=L.getWorldQuaternion(new T.Quaternion()).normalize();/* normalizzati: letti da una matrice con scala non uniforme non sono unitari, e l'angolo fra due fotogrammi risultava finto (19 gradi a braccio fermo) */o['u_'+k]=[qu.x,qu.y,qu.z,qu.w];o['f_'+k]=[ql.x,ql.y,ql.z,ql.w];
    const cal=pk?_gomito225(pk,k):null;if(cal&&cal.asse){const aF=H.position.clone().normalize(),dF=aF.clone().applyQuaternion(ql),aw=cal.asse.clone().applyQuaternion(qu),s0=aF.clone().applyQuaternion(cal.ref).dot(cal.asse);
      o['piano_'+k]=+((Math.asin(Math.max(-1,Math.min(1,dF.dot(aw))))-Math.asin(Math.max(-1,Math.min(1,s0))))*G).toFixed(1);}}
  return o;}catch(_e){return null;}}
function misuraSaluto240(av){try{const T=THREE,B=av.userData._bm240||(av.userData._bm240=(()=>{const o={};av.traverse(x=>{if(x.isBone&&/^(pelvis|neck_01|head|upperarm_[lr]|lowerarm_[lr]|hand_[lr]|middle_01_[lr])$/.test(x.name))o[x.name]=x;});return o;})());
  if(!B.pelvis||!B.neck_01||!B.head||!B.hand_l||!B.hand_r||!B.lowerarm_l||!B.lowerarm_r||!B.upperarm_l||!B.upperarm_r)return null;av.updateMatrixWorld(true);
  const P=n=>B[n].getWorldPosition(new T.Vector3()),pe=P('pelvis'),ne=P('neck_01'),hd=P('head'),asse=ne.clone().sub(pe).normalize();
  const dist=p=>{const d=p.clone().sub(pe);const k=Math.max(0,Math.min(ne.distanceTo(pe),d.dot(asse)));return d.sub(asse.clone().multiplyScalar(k)).length();};
  const palmo=k=>{const h=P('hand_'+k);return B['middle_01_'+k]?h.clone().add(P('middle_01_'+k)).multiplyScalar(0.5):h;};
  const o={mani:+palmo('l').distanceTo(palmo('r')).toFixed(3),polsi:+P('hand_l').distanceTo(P('hand_r')).toFixed(3)};
  for(const k of ['l','r']){const H=P('hand_'+k),E=P('lowerarm_'+k),S=P('upperarm_'+k);o['busto_'+k]=+Math.min(dist(H),dist(E)).toFixed(3);o['testa_'+k]=+Math.min(H.distanceTo(hd),E.distanceTo(hd)).toFixed(3);o['su_'+k]=+(H.y-S.y).toFixed(3);}
  return o;}catch(_e){return null;}}
function PresentationStage3D({club,beat=0,total=6,seed=7,youth=false,avatarId=0,heroNum=0,gkIdx=[],senzaCorpi=false,nomi=null}){
  /* [7.947 v3 — direttiva PO: «come scenografia puoi usare lo stadio cosi' com'e' nell'as is con
     sovrapposizione delle schermate 2D». Lo stadio non era il problema: lo erano i CH38. Con senzaCorpi
     la scena costruisce lo STADIO VERO e salta i corpi, e le facce arrivano dal 2D sopra. */
  const ref=React.useRef(null);const st=React.useRef({beat:0,total:6});
  st.current.beat=beat|0;st.current.total=Math.max(1,total|0);st.current.nomi=nomi;
  React.useEffect(()=>{
    const host=ref.current;if(!host)return;
    const t225={folla:null,modo:'',rifai:null,pres192:null,tetti:null,prova:null,fot:0};/* [giro 225] tifo, tetti e prova di disegno */
    const sr470={};/* [7.470.0] contenitore persistente degli oggetti di appoggio dell'orientamento del palmo: quaternioni e vettori si allocano UNA volta, non a ogni fotogramma */
    if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});}catch(_e){return;}
    const W=()=>host.clientWidth||360,H=()=>host.clientHeight||640;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.setSize(W(),H());renderer.setClearColor(0x050810,1);
    host.appendChild(renderer.domElement);renderer.domElement.style.cssText="position:absolute;inset:0;width:100%;height:100%;";
    const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x070b16,120,300);
    if(typeof sviluppoColore178==='function')sviluppoColore178(renderer,scene,{luce:LUCE178.presentazione,nome:'presentazione'});/* [giro 178 · D6] lo sviluppo del colore della partita */
    const cam=new THREE.PerspectiveCamera(42,W()/H(),0.5,600);
    const _s=(seed>>>0)||7;const R=n=>(((Math.imul((_s+Math.imul(n,2654435761))>>>0,1664525)+1013904223)>>>0)/4294967296);
    const homeHex=(club&&club.c)||"#6c1f2e",awayHex=(club&&club.c2)||"#f5f5f5";
    /* suolo oltre il campo: senza, sotto gli spalti si vede il cielo (lezione 5.99.0) */
    const ground=new THREE.Mesh(new THREE.PlaneGeometry(320,240),new THREE.MeshBasicMaterial({color:0x0a0f18}));
    ground.rotation.x=-Math.PI/2;ground.position.y=-0.06;scene.add(ground);
    /* [23/09 POC — collaudo PO «ma le strisce e le linee sull'erba dove sono?»] IL PRATO E' UN CAMPO DA CALCIO.
       Prima: tinta unita con la sola linea di meta' e il cerchio. Ora una texture disegnata una volta (1040x680,
       10 px = 1 m): strisce di taglio alternate ogni 5,2 m e TUTTE le linee regolamentari (perimetro, aree di
       rigore e di porta, dischetti, lunette, cerchio, archi d'angolo). Stesso verde di prima come base, cosi'
       la taratura delle luci notturne non cambia. Rosso __CPM_NO_PRATO23: il prato di prima. */
    const _prato23=!(typeof window!=='undefined'&&window.__CPM_NO_PRATO23);
    const _no492=!!(typeof window!=='undefined'&&window.__CPM_NO_G492);/* [giro 492 · PO-715] righe del prato e riflettori della serata */
    try{if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST)window.__CPM_PRATO492=_no492?{glx:51,tlz:33,fonte:'trama prima del giro 492'}:{glx:48.6,tlz:33.2,fonte:'righe della partita'};}catch(_e){}
    let _pratoMat=new THREE.MeshStandardMaterial({color:0x1e4a0a,roughness:0.98});
    if(_prato23){try{const c=document.createElement("canvas");c.width=1040;c.height=680;const g=c.getContext("2d");
      for(let k=0;k<20;k++){g.fillStyle=k%2?"#1e4a0a":"#245812";g.fillRect(k*52,0,52,680);}
      g.strokeStyle="#eef4f8";g.lineWidth=3.6;const L=(x0,y0,x1,y1)=>{g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();};
      /* [giro 492 · PO-715 «le porte non sono posizionate bene»] MISURATO (misura-492, club FC Augsburg, notte, GLB acceso): i pali di
         buildStadium stanno a x ±48,6 (la linea di porta della PARTITA, _GLX in src/12, 7.8.14) e questa trama dipingeva la linea di fondo
         a ±51 e le laterali a ±33: le porte stavano 2,4 m DENTRO il campo, a meta' dell'area piccola. Ora le righe sono quelle della
         partita (fondo ±48,6, laterali ±33,2, aree 16,5/5,5 m, dischetto a 11 m) e le porte stanno sulla linea di fondo, al centro.
         Rosso __CPM_NO_G492: la trama di prima. Guardiano npm run serata-492. */
      if(!_no492){const X=m=>520+m*10,Z=m=>340+m*10,GL=48.6,TL=33.2;
        g.strokeRect(X(-GL),Z(-TL),X(GL)-X(-GL),Z(TL)-Z(-TL));L(520,Z(-TL),520,Z(TL));
        g.beginPath();g.arc(520,340,91.5,0,Math.PI*2);g.stroke();
        [-1,1].forEach(d=>{const gx=X(d*GL);g.strokeRect(d<0?gx:gx-165,340-201.6,165,403.2);g.strokeRect(d<0?gx:gx-55,340-91.6,55,183.2);
          g.fillStyle="rgba(240,246,250,0.92)";g.beginPath();g.arc(gx-d*110,340,3,0,Math.PI*2);g.fill();
          const a=Math.acos(55/91.5);g.beginPath();if(d<0)g.arc(gx+110,340,91.5,-a,a);else g.arc(gx-110,340,91.5,Math.PI-a,Math.PI+a);g.stroke();});
        g.fillStyle="rgba(240,246,250,0.92)";g.beginPath();g.arc(520,340,3,0,Math.PI*2);g.fill();
        [[X(-GL),Z(-TL),0],[X(GL),Z(-TL),Math.PI/2],[X(GL),Z(TL),Math.PI],[X(-GL),Z(TL),-Math.PI/2]].forEach(([x,y,a0])=>{g.beginPath();g.arc(x,y,10,a0,a0+Math.PI/2);g.stroke();});
      } else {
      g.strokeRect(10,10,1020,660);L(520,10,520,670);
      g.beginPath();g.arc(520,340,91.5,0,Math.PI*2);g.stroke();
      [[10,1],[1030,-1]].forEach(([x,d])=>{g.strokeRect(d>0?x:x-165,340-201.5,165,403);g.strokeRect(d>0?x:x-55,340-91.5,55,183);
        g.fillStyle="rgba(240,246,250,0.92)";g.beginPath();g.arc(x+d*110,340,3,0,Math.PI*2);g.fill();
        const a=Math.acos(55/91.5);g.beginPath();if(d>0)g.arc(x+110,340,91.5,-a,a);else g.arc(x-110,340,91.5,Math.PI-a,Math.PI+a);g.stroke();});
      g.fillStyle="rgba(240,246,250,0.92)";g.beginPath();g.arc(520,340,3,0,Math.PI*2);g.fill();
      [[10,10,0],[1030,10,Math.PI/2],[1030,670,Math.PI],[10,670,-Math.PI/2]].forEach(([x,y,a0])=>{g.beginPath();g.arc(x,y,10,a0,a0+Math.PI/2);g.stroke();});
      }
      const t=new THREE.CanvasTexture(c);t.anisotropy=8;
      _pratoMat=new THREE.MeshStandardMaterial({color:0xffffff,map:t,roughness:0.98});}catch(_e){}}
    const pitch=new THREE.Mesh(new THREE.PlaneGeometry(104,68),_pratoMat);
    pitch.rotation.x=-Math.PI/2;scene.add(pitch);
    /* diagnostica (test-only, spenta in store build): e' la sonda che ha smascherato il prato CIANO — i fari li
       installa gia' `buildStadium`, non serviva un secondo impianto. Enumerare luci/materiali batte il tirare a
       indovinare sulle intensita'. */
    if(typeof _CPM_TEST!=="undefined"&&_CPM_TEST)window.__CPM_PRES_SCENE=scene;
    if(!_prato23){const lm=new THREE.MeshBasicMaterial({color:0xdfe8ee,side:THREE.DoubleSide,transparent:true,opacity:0.85});
      const mid=new THREE.Mesh(new THREE.PlaneGeometry(0.3,68),lm);mid.rotation.x=-Math.PI/2;mid.position.y=0.02;scene.add(mid);
      const circ=new THREE.Mesh(new THREE.RingGeometry(9.0,9.3,64),lm);circ.rotation.x=-Math.PI/2;circ.position.y=0.02;scene.add(circ);}
    try{let _cfg=(typeof stadiumConfigFor==="function")?stadiumConfigFor(club||{p:60,lg:"Lega A"},null):{prestige:(club&&club.p)||60,style:0};
      if(!(typeof window!=='undefined'&&window.__CPM_NO_SPONSOR23))_cfg={..._cfg,sponsor:sponsorDi947(club)};
      /* [giro 192 · PO-406 «mancano un po' di tifosi alla presentazione»] Foto del PO (telefono, stagione 15): sedute dipinte nelle tele
         degli spalti, NESSUNA persona. In headless la stessa scena ha 13.433 tifosi della folla a sagome (giro 129), che e' un secondo
         strato: istanze con uno shader proprio. La causa sul telefono NON e' riprodotta qui (lo dichiaro nel rapporto); quello che le foto
         dimostrano e' che la tela degli spalti sul telefono si disegna e lo strato a istanze no. La serata usa quindi la folla DIPINTA
         nella tela (la via di prima del 129, la stessa che disegna le sedute): non dipende dallo strato che manca, e costa meno (niente
         13.000 istanze). Rosso __CPM_NO_G192C. */
      const _g192c=!(typeof window!=='undefined'&&window.__CPM_NO_G192C);const _cnt192={n:0};
      /* [giro 225 · PO-489 «I tifosi non si vedono come nella partita 3D»] la serata torna alla folla a sagome della PARTITA (stesso
         costruttore, stessa densita', stessi colori, stesso shader animato dal tick). La folla dipinta del giro 192 resta come RIPIEGO:
         dopo i primi fotogrammi una prova di disegno (lo strato da solo su una tela 64x64) conta i pixel lasciati dalle istanze; se sono
         zero — il caso del telefono del giro 192, mai riprodotto qui — lo stadio si rifa' con la folla dipinta. Rosso __CPM_NO_G225. */
      const _sag225=_g225();
      _cfg={..._cfg,noFolla129:_g192c&&!_sag225,cnt192:_cnt192,soloCasa314:!(typeof window!=='undefined'&&window.__CPM_NO_G314),fari492:!_no492,notte206:!_no492||!!_cfg.notte206};/* [giro 492 · PO-715 «i riflettori si vedono male»] torre moderna con testata a volume e alone di notte (src/11) *//* [giro 314 · PO-601] la serata e' la festa del club: nessun settore ospiti, tutti i settori coi colori di casa e pieni come gli altri (src/11 buildStadium). Rosso __CPM_NO_G314 = la serata della 7.999.200. Guardiano npm run serata-314 */
      const _n0=scene.children.length;
      let _stad=buildStadium(scene,homeHex,awayHex,_cfg);
      t225.folla=(_stad&&_stad.folla129)||null;t225.modo=t225.folla?'sagome':'dipinti';
      /* la serata moltiplica le luci (LUCE178.presentazione 2,3) e la partita di notte scurisce gli spalti (giro 206, 0,42): senza questo
         fattore la folla esce bruciata (misurato: luminanza degli spalti 0,38-0,46 contro 0,30-0,32 della partita di notte). */
      {const _m499=t225.folla&&(t225.folla.mat||(t225.folla.mesh&&t225.folla.mesh.material));/* [giro 499] i corpi 3D sono un gruppo di spicchi con un materiale solo: si tinge quello */
      if(_m499&&_m499.color){const _k225=(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&+window.__CPM_K225>0)?+window.__CPM_K225:K_FOLLA225;_m499.color.multiplyScalar(_k225);t225.kFolla=_k225;}}
      const _via225=scene.children.slice(_n0);/* SOLO cio' che ha aggiunto buildStadium: luci di riempimento, fila e fuochi arrivano dopo e restano */
      t225.rifai=()=>{try{const via=_via225.slice();if(t225.folla&&t225.folla.mesh&&via.indexOf(t225.folla.mesh)<0)via.push(t225.folla.mesh);via.forEach(o=>{scene.remove(o);try{o.traverse(x=>{if(x.geometry)x.geometry.dispose();const mm=x.material?(Array.isArray(x.material)?x.material:[x.material]):[];mm.forEach(y=>{if(y.map)y.map.dispose();y.dispose&&y.dispose();});});}catch(_e){}});
        _cnt192.n=0;_stad=buildStadium(scene,homeHex,awayHex,{..._cfg,noFolla129:true});t225.folla=null;t225.modo='dipinti';t225.tetti=null;}catch(_e){}};
      t225.pres192=()=>{try{if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST)window.__CPM_PRES192={dipinti:t225.modo==='dipinti'?_cnt192.n:0,f129:t225.folla?((t225.folla.info||{}).n||0):0};}catch(_e){}};
      t225.pres192();}catch(_e){}
    /* notturna da presentazione. ⚠️ La prima versione aggiungeva QUATTRO PointLight da 0.9 sopra l'ambiente e il
       direzionale: il prato verde andava in saturazione e si leggeva CIANO (verificato a schermo). Qui si usa la
       taratura NOTTURNA del match (7.278.0). E soprattutto: `buildStadium` INSTALLA GIA' I FARI (4 SpotLight da 1.4
       + 4 PointLight da 0.5, misurati sulla scena) — qui servono solo luci di RIEMPIMENTO, non un secondo impianto,
       e il verde del prato e' quello della palette di lega (0x1e4a0a) invece di un verde chiaro inventato. */
    scene.add(new THREE.AmbientLight(0xd0e4ff,0.30));
    const sun=new THREE.DirectionalLight(0xfff2d8,0.34);sun.position.set(30,85,-24);scene.add(sun);
    scene.add(new THREE.HemisphereLight(0x0c2050,0x1e4a0a,0.22));
    /* La fila della squadra a centrocampo, rivolta alla tribuna principale. Sono CH38 clonati e NON esiste una
       controfigura procedurale: la direttiva PO e' «mai burattini in campo» (task #80) — senza modello la scena
       resta lo stadio illuminato, che con la voce dello speaker regge lo stesso.
       ⚠️ Un clone SENZA clip resta in BIND POSE, cioe' a braccia larghe: sullo screenshot sembrava esattamente un
       burattino. Ogni giocatore ha quindi il suo mixer con l'idle, sfasato per non farli respirare all'unisono. */
    const line=new THREE.Group();scene.add(line);
    /* [7.297.0 collaudo PO «i giocatori sono tutti uguali, l'eroe e' vestito da portiere, la maglia della Juve
       deve essere a strisce bianche e nere»] La prima stesura si era costruita un guardaroba e un'anagrafica
       tutti suoi: kit a tinta unita (maglia = 1° colore sociale, pantaloncini = 2°) e cloni identici a meno di
       due centimetri d'altezza. Il gioco ha gia' gli strumenti giusti e vanno usati QUELLI, altrimenti la
       presentazione mostra una squadra che in campo non esiste:
         · `kitPatternFor` + `kitPatternTex` → il kit VERO del club (Torino Athletic e' a strisce, non bianco);
         · `appearanceFromSeed` → statura, corporatura, incarnato, capelli e calvizie per giocatore, seedati sul
           club+slot come nel match (stessa formula ⇒ chi vedi qui e' chi scende in campo);
         · l'eroe indossa la DIVISA DELLA SQUADRA con il suo numero sul dorso — l'ambra della prima stesura era
           il colore che il match usa per FARLO RISALTARE, ma qui, in fila con gli altri, leggeva come un portiere.
       Chi viene presentato lo decide `presBeats`: il numero di beat comanda la lunghezza della fila. */
    /* [giro 535 · PO-740 «sembrerebbe che un giocatore viene saltato»] la fila aveva UN corpo piu' dei chiamati (total-1: i beat 2..total-2 piu'
       l'eroe sono total-2 persone): il posto N-2 non lo chiamava nessun beat e l'annuncio saltava da lui all'eroe (misurato 4 salvataggi su 4, «4→6»).
       Ora un corpo per annuncio. Rosso __CPM_NO_G535 (la fila di prima). */
    const _g535=!(typeof window!=='undefined'&&window.__CPM_NO_G535);
    const N=Math.max(2,Math.min(9,(st.current.total|0)-(_g535?2:1))),SP=4.6,HERO=N-1,LZ=6,STEP=10.4;
    const men=[];const mixers=[];
    const _pat=(typeof kitPatternFor==="function")?kitPatternFor(club||{}):"solid";
    const _num=heroNum|0;
    /* l'eroe e' il SUO avatar di carriera, con la stessa formula del match (9405): incarnato/capelli da AVATARS */
    const heroAppr=(function(){try{const av=(typeof AVATARS!=="undefined")&&AVATARS[((avatarId|0)%AVATARS.length+AVATARS.length)%AVATARS.length];
      const _ce431=corpoEroe431(avatarId);/* [giro 431 PO-685] dalla figurina */return av?{height:_ce431.height,girth:_ce431.girth,skin:av.skin,hair:av.hair,hairStyle:av.hairStyle||'short',bodyType:av.bodyType||'regular',bald:av.style==='bald'}:null;}catch(_e){return null;}})();
    /* [7.999.124 PO-200 collaudo PO 03/10 «Nella presentazione della squadra far vedere i CGTrader ed in piccolo come in televisione
       la figurina»] LA FILA SONO I CORPI CGTRADER degli highlight, della premiazione e della parata (stesso file, stessa postura): in
       piedi e fermi (idle in pausa su un istante diverso per uomo), maglia e calzettoni del club, pantaloncini nel secondo colore,
       portiere nel colore di contrasto. Il chiamato fa il suo passo avanti (tick, invariato). Le figurine diventano una sola
       targhetta piccola in basso, come in televisione (PresentazioneScena2D). Rosso __CPM_NO_PRES200 (comportamento 7.999.123). */
    const _cg200=!senzaCorpi&&window.__CPM_GLB!==false&&typeof loadGLB==="function"&&typeof corpoCG23==="function"&&!window.__CPM_NO_PRES200;
    if(_cg200){
      const _pr233=loadGLB('./assets/cgtrader-review-lod1-kit-adapter.glb');if(typeof copri233==='function')copri233(host,['./assets/cgtrader-review-lod1-kit-adapter.glb'],_pr233,'presentazione');/* [giro 233 PO-453] senza precaricamento all'avvio: attesa con avanzamento finche' i corpi non ci sono */
      Promise.all([_pr233,_g225()?voltiPronti225(4000):null,(_g225()&&_g240())?loadGLB('./assets/cgtrader-clip-rohr.glb').catch(()=>null):null]).then(([pkg,_v225,rohr240])=>{/* [giro 240 PO-499] + le clip Rohr per il saluto (se il file manca resta la posa del giro 225) *//* [giro 225] l'indice dei volti (82 KB) prima dei corpi: capelli e pelle vengono dalla figurina */
        const idle0=pkg&&(pkg.animations||[]).find(c=>c&&c.name==='idle');if(!pkg||!alive)return;
        const walk0=_g225()?(pkg.animations||[]).find(c=>c&&c.name==='walk'):null,cal225=_g225()?_gomito225(pkg):null;
        const scelta256=(rohr240&&_g240())?saluto256Scegli(String((club&&club.id)||'x')+'|'+seed,(st.current.nomi||[]).slice(-1)[0]||'eroe'):{i:0,nome:_CLIP240[0],mem:false};/* [giro 256] una clip per serata, alternata (memoria sul dispositivo) */
        const _lin225=renderer.outputEncoding===THREE.sRGBEncoding;
        const _GKP=['#1d1d1f','#facc15','#16a34a','#db2777','#e5e7eb','#06b6d4','#f97316'];
        const _gkCol=(function(){try{const cs=[new THREE.Color(homeHex),new THREE.Color(awayHex)];let best=_GKP[0],bd=-1;
          _GKP.forEach(c=>{const q=new THREE.Color(c);const d=Math.min.apply(null,cs.map(h=>Math.abs(q.r-h.r)+Math.abs(q.g-h.g)+Math.abs(q.b-h.b)));if(d>bd){bd=d;best=c;}});return best;}catch(_e){return '#16a34a';}})();
        /* [giro 142] ogni compagno con l'aspetto che ha IN PARTITA: stesso seme (chiave del club + '_' + indice dei titolari di casa,
           1..9 = di movimento), stessa funzione (appearanceFromSeed), stesse applicazioni (cgCorporatura, cgCapelli142) e la stessa
           statura del corpo CGTrader in campo (1,8; l'eroe la sua). Rosso __CPM_NO_G142. */
        const _g142=!(typeof window!=='undefined'&&window.__CPM_NO_G142);
        const _key142=(club&&(club.id||club.n))||homeHex||'H';
        for(let i=0;i<N;i++){const isHero=(i===HERO),isGk=!isHero&&(gkIdx||[]).indexOf(i)>=0;
          const ap142=_g142?((isHero&&heroAppr)?heroAppr:((typeof appearanceFromSeed==="function")?appearanceFromSeed(hashStr(_key142+'_'+(i+1))):null)):null;
          const av=corpoCG23(pkg,{shirt:isGk?_gkCol:homeHex,shorts:isGk?_gkCol:awayHex,socks:isGk?_gkCol:homeHex,altezza:isHero&&heroAppr?Math.min(1.95,heroAppr.height||1.86):(_g142?1.8:1.78+R(40+i)*0.12)});
          if(!av)continue;av.position.set((i-(N-1)/2)*SP,0,LZ);av.rotation.y=0;line.add(av);men.push(av);
          /* [giro 225] capelli e pelle dalla figurina di chi sta in questo posto della fila (nomi[i]: i chiamati nell'ordine dei battiti, l'eroe per ultimo) */
          const fg225=_g225()?aspettoFigurina225((st.current.nomi||[])[i]):null;av.userData.fig225=fg225;av.userData.chi240={nome:(st.current.nomi||[])[i]||null,ruolo:isHero?'eroe':'fila'};/* [giro 240] per il testimone misuraPelle240 */
          const apC=(ap142&&fg225&&fg225.hair)?Object.assign({},ap142,{hair:fg225.hair}):ap142;
          if(apC){try{cgCorporatura(av,apC);cgCapelli142(av,apC);av.userData.aspetto142={girth:apC.girth,hair:apC.hair,variante:cgVarianteCapelli(apC.hair)};}catch(_e){}}
          if(fg225&&fg225.p){try{av.userData.lin225=_lin225;if(_g240()&&_lin225)_pelle225(av,fg225.p,true,resa240('serata'),true,ESP240,fg225.k);else _pelle225(av,fg225.p,_lin225);if(_g470())testa470(av,fg225);}catch(_e){}}/* [giro 240] la serata con la stessa compensazione tarata delle altre scene (rosso __CPM_NO_G240: le costanti del giro 225) */
          if(idle0){const mx=new THREE.AnimationMixer(av);const a=mx.clipAction(idle0);
            if(_g142&&_posa142(av,mx,a,idle0,hashStr(_key142+'|posa142|'+i))){mixers.push(mx);
              if(_g225()){try{av.userData.pkg256=pkg;av.userData.cam225=_cammino225(av,mx,a,walk0);av.userData.sal225=_saluto225(av,cal225);if(rohr240&&_g240()){av.userData.sal240=_salutoClip240(av,rohr240,scelta256.nome);if(av.userData.sal240&&av.userData.sal240.cerniera)av.userData.ris256=_risolvi256(av,pkg);}}catch(_e){}}}
            else{a.play();mx.setTime(R(70+i)*idle0.duration);a.paused=true;mixers.push(mx);}}}
        try{if(typeof window!=='undefined')window.__CPM_PRES200={cg:men.length};}catch(_e){}
        try{if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&typeof window!=='undefined')window.__CPM_PRES142={men,mixers,line,scene,HERO,cam,renderer,cal225,braccio:(i)=>misuraBraccio225(men[i],cal225||_gomito225(pkg)),mani240:(i)=>misuraSaluto240(men[i]),clip240:()=>{const s=men[0]&&men[0].userData.sal240;return s?{nome:s.nome,dur:s.dur,ossa:s.ossa,cerniera:!!(s.cerniera&&men[0].userData.ris256),scelta:scelta256}:null;},orient256:(i)=>orient256(men[i])};}catch(_e){}/* [giro 142] aggancio di sola prova per la sonda presentazione-142 · [giro 225] + camera, calibrazione del gomito e misura del braccio */
      }).catch(()=>{});
    } else if(!senzaCorpi&&window.__CPM_GLB!==false&&typeof loadGLB==="function"&&THREE.SkeletonUtils&&THREE.SkeletonUtils.clone){
      Promise.all([loadGLB('./assets/korward-regular-player.glb'),loadGLB('./assets/korward-regular-anims/regular-anim-idle.glb').catch(()=>null)]).then(([glb,idle])=>{
        if(!glb||!glb.scene)return;
        for(let i=0;i<N;i++){
          const root=THREE.SkeletonUtils.clone(glb.scene);
          const isHero=(i===HERO);
          /* [7.302.0] il PORTIERE non veste come gli altri: divisa a tinta unita dalla stessa palette del
             match (GK_POOL), scelta per contrasto con la maglia di squadra, e niente pattern del club. */
          const isGk=!isHero&&(gkIdx||[]).indexOf(i)>=0;
          const _GKP=['#1d1d1f','#facc15','#16a34a','#db2777','#e5e7eb','#06b6d4','#f97316'];
          /* il contrasto va tenuto con ENTRAMBI i colori sociali: contro una maglia a strisce bianco/nere
             il piu' lontano dal solo bianco sarebbe il NERO — cioe' l'altra meta' delle strisce. */
          const _gkCol=(function(){try{const cs=[new THREE.Color(homeHex),new THREE.Color(awayHex)];
            let best=_GKP[0],bd=-1;_GKP.forEach(c=>{const q=new THREE.Color(c);
              const d=Math.min.apply(null,cs.map(h=>Math.abs(q.r-h.r)+Math.abs(q.g-h.g)+Math.abs(q.b-h.b)));
              if(d>bd){bd=d;best=c;}});
            return best;}catch(_e){return '#16a34a';}})();
          const ap=(isHero&&heroAppr)?heroAppr:((typeof appearanceFromSeed==="function")?appearanceFromSeed(hashStr(String((club&&club.id)||"x")+"|pres|"+i)):{height:1.82,girth:1});
          root.traverse(o=>{if(!o.isMesh||!o.material)return;o.frustumCulled=false;const n=(o.name||"").toLowerCase();
            if(n.indexOf('joint')>=0){o.visible=false;return;}
            const set=(c)=>{const col=new THREE.Color(c);o.material=new THREE.MeshLambertMaterial({color:col,emissive:col.clone().multiplyScalar(0.14),skinning:true});};
            if(n.indexOf('shirt')>=0){let t=null;
              if(isGk){set(_gkCol);return;}
              if(typeof kitPatternTex==="function")t=kitPatternTex(homeHex,awayHex,_pat||'solid',(isHero&&_num)?_num:undefined);
              if(t)o.material=new THREE.MeshLambertMaterial({map:t,emissive:new THREE.Color(homeHex).multiplyScalar(0.12),skinning:true});
              else set(homeHex);}
            else if(n.indexOf('shorts')>=0)set(isGk?_gkCol:awayHex);
            else if(n.indexOf('socks')>=0)set(isGk?_gkCol:homeHex);
            else if(n.indexOf('shoes')>=0)set(0x222222);
            else if(n.indexOf('hair')>=0){if(ap.bald)o.visible=false;else o.material=new THREE.MeshLambertMaterial({color:new THREE.Color(ap.hair||'#2d1800'),skinning:true});}
            else if(n.indexOf('body')>=0&&o.material.map){o.material=o.material.clone();const sk=new THREE.Color(ap.skin||0xffffff);o.material.color=sk;if('emissive'in o.material)o.material.emissive=sk.clone().multiplyScalar(0.24);}});
          const bb=new THREE.Box3().setFromObject(root),hh=Math.max(0.001,bb.max.y-bb.min.y);
          const sc=(ap.height||1.82)/hh,gi=ap.girth||1;root.scale.set(sc*gi,sc,sc*gi);
          root.position.set((i-(N-1)/2)*SP,0,LZ);root.rotation.y=0;/* verso la tribuna della camera */
          line.add(root);men.push(root);
          /* [7.419.0 collaudo PO «secondo me dovrebbero stare fermi, al massimo alzare un braccio per
             salutare rispettivamente i tifosi»] LA FILA STA FERMA. La clip idle in LOOP faceva
             ondeggiare tutta la fila (pesi che si spostano, gambe che si allargano): in una
             presentazione vera i giocatori stanno SULL'ATTENTI. La clip resta ma IN PAUSA su un
             fotogramma diverso per uomo (pose naturali e variate, non un plotone di manichini
             identici); il mixer continua a riapplicare la posa ferma a ogni frame — e' la base su
             cui il saluto additivo (nel tick) puo' scrivere senza accumulare. */
          if(idle&&idle.animations&&idle.animations[0]){const mx=new THREE.AnimationMixer(root);
            const a=mx.clipAction(idle.animations[0]);a.play();mx.setTime(R(70+i)*2.4);a.paused=true;mixers.push(mx);}
          /* le ossa del braccio destro per il SALUTO del chiamato (rig mixamorig, come 7.24.2)
             [7.430.0] + le ossa di POSTURA (colonna/collo/testa): il raddrizzamento scrive li' */
          {let _wa=null,_wf=null,_wh=null,_whL=null;const _ps=[];root.traverse(o=>{if(!o.isBone)return;const n=o.name||"";if(!_wa&&/RightArm$/i.test(n))_wa=o;if(!_wf&&/RightForeArm$/i.test(n))_wf=o;if(!_wh&&/RightHand$/i.test(n))_wh=o;if(!_whL&&/LeftHand$/i.test(n))_whL=o;if(/Spine$|Spine1$|Spine2$|Neck$|Head$/i.test(n))_ps.push(o);});root._wv={aR:_wa,fR:_wf,hR:_wh,hL:_whL,ps:_ps};}/* [7.462.0 collaudo PO «il braccio e la mano sono storte»] ANCHE LA MANO SINISTRA, E PER TUTTA LA FILA. Il 7.438 aveva raddrizzato il polso — ma solo il DESTRO e solo per il giocatore che sta salutando. Tutti gli altri restavano col polso del fotogramma congelato della clip idle in pausa: misurato sui provini GLB-ON del beat «NUOVO ACQUISTO», entrambe le mani piegate di netto verso l'esterno su ogni uomo schierato. E' la stessa causa del 7.430 (la clip in PAUSA congela un fotogramma di passaggio, non una posa), applicata a un osso che era rimasto fuori dall'elenco. *//* [7.438.0 collaudo PO «la mano e' storta, sembra un contorsionista»] +RightHand: il polso teneva la rotazione del fotogramma congelato mentre il braccio si alzava */
        }
      }).catch(()=>{});
    }
    /* ⚠️ `size` e' in UNITA' MONDO con sizeAttenuation: 1.5 a ~35u di distanza sono ~50px a punto — i 90 punti
       ancora raccolti a inizio scoppio si fondevano in un DISCO azzurro pieno (visto a schermo). Scintille piccole,
       piu' numerose e additive: leggono come fuochi anche nel primo fotogramma del burst. */
    const fw=[];for(let k=0;k<3;k++){
      const n=150,pos=new Float32Array(n*3),vel=[];
      for(let i=0;i<n;i++){const th=Math.random()*Math.PI*2,ph=Math.random()*Math.PI*0.62,sp=11+Math.random()*7;
        vel.push([Math.sin(ph)*Math.cos(th)*sp,Math.cos(ph)*sp,Math.sin(ph)*Math.sin(th)*sp]);pos[i*3]=0;pos[i*3+1]=0;pos[i*3+2]=0;}
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
      const p=new THREE.Points(geo,new THREE.PointsMaterial({color:[0xffd24a,0x7dd3fc,0xf472b6][k],size:0.42,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));
      p.position.set((k-1)*20,12,-14);p.visible=false;scene.add(p);fw.push({p,vel,t:0});/* quota/profondita' scelte per restare NEL quadro della camera finale (verificato a schermo) */
    }
    let raf=0,t0=performance.now(),alive=true,tPrev=t0;
    const aim=new THREE.Vector3(0,2.2,LZ);
    const tick=()=>{
      if(!alive)return;raf=requestAnimationFrame(tick);
      const now=performance.now(),el=(now-t0)/1000,dt=Math.min(0.06,(now-tPrev)/1000);tPrev=now;
      const _t225=_g225();/* [giro 225] col cammino il mixer gira DOPO che il passo ha deciso tempo e peso della clip (piu' sotto) */
      if(mixers.length&&!_t225)mixers.forEach(m=>m.update(dt));
      if(!_t225)for(let i=0;i<men.length;i++){const _v=men[i].userData&&men[i].userData.vita142;if(_v)_v(el);}/* [giro 142] vita della fila, dopo il mixer */
      try{if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&window.__CPM_PRES142)window.__CPM_PRES142.el=el;}catch(_e){}
      const b=st.current.beat,tot=st.current.total;
      /* Beat 0 = lo stadio · beat 1 = la squadra · dal 2 in poi lo speaker chiama UN giocatore per volta (i beat
         di testo sono costruiti cosi' in `presBeats`). In verticale la fila intera non ci sta nell'inquadratura
         (fov orizzontale ~15°): invece di allargare all'infinito, si stringe su CHI viene chiamato — che e' poi
         come funziona una presentazione vera. */
      /* [giro 144] l'ultimo beat («…e il vostro numero») chiama l'EROE: con b-2 avanzava il clone N-2, un compagno al posto suo
         (misurato: al beat finale era avanti il #5, l'eroe e' il #6). Rosso __CPM_NO_G144S. */
      const _g144=!(typeof window!=='undefined'&&window.__CPM_NO_G144S);
      const pi=(_g144&&b>=tot-1&&tot>2)?HERO:b-2,called=(pi>=0&&pi<N),lx=(called?pi:(N-1)/2)-(N-1)/2;
      const hx=lx*SP;
      /* [giro 144 PO-347] IL TEMPO DEL CHIAMATO, sullo stesso orologio del passo (dt): passo avanti 0-0,9 s, mano su 0,9-1,4, saluto
         fino a 3,6, mano giu' 3,6-4,1, poi torna in fila. */
      if(called){if(st.current._pi144!==pi){st.current._pi144=pi;st.current._t144=0;}st.current._t144+=dt;}else{st.current._pi144=-1;st.current._t144=0;}
      const _t144=st.current._t144||0,_sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
      let _w144=_g144&&called?(_sm((_t144-0.9)/0.5)*(1-_sm((_t144-3.6)/0.5))):0;const _rit144=_g144&&_t144>4.1;
      /* [giro 225 · PO-489 «quando ritornano in fila volano ed il movimento del braccio nel saluto non è naturale»] Misurato: i piedi
         stavano a 2,6 cm dal prato per tutta la scena, ma il corpo traslava di 4,4 u in 0,9 s (e 4,4 u indietro) a gambe ferme, e il
         braccio saltava di 53 gradi in un fotogramma all'inizio e alla fine del saluto. Ora, per ogni uomo: due passi veri avanti (un ciclo
         della clip walk, fase = distanza), il saluto da fermo (su in 0,85 s · fino a 2,05 s · giu' in 0,85 s, dalla posa a riposo), due passi indietro
         solo a braccio abbassato. Chi non e' piu' chiamato finisce di abbassare il braccio e torna camminando. */
      if(_t225){const _no192c=!!(typeof window!=='undefined'&&window.__CPM_NO_G192C);const _len256=(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&typeof window!=='undefined'&&window.__CPM_LENTO256>0&&window.__CPM_LENTO256<=1)?+window.__CPM_LENTO256:1;
        for(let i=0;i<men.length;i++){const m=men[i],cm=m.userData.cam225,S=m.userData.st225||(m.userData.st225={lin:0,ts:0,fatto:false,w:0,ww:0});
          if(m.userData.ris256){try{m.userData.ris256(0);}catch(_e){}}/* [giro 256] IN TESTA al fotogramma, prima di ogni altra posa (misurato: il primo passaggio della regola delle spalle lavorava sulla posa gia' risolta del fotogramma prima e l'omero oscillava di 20 gradi a fotogramma): via cio' che la risoluzione della cerniera ha scritto */
          const mio=called&&i===pi;if(!mio){S.fatto=false;S.ts=0;}
          const zA=LZ+(cm?cm.Dc:1.35);let tz=LZ,goal=0;
          const c240=m.userData.sal240||null,fin240=c240?Math.min(c240.dur-RAMPA240,2.90-RAMPA240):2.05;/* [giro 240] con la clip il braccio e' giu' a 2,90 s come nel giro 225 (2,05 + 0,85): il chiamato torna in fila entro i 6 s di scena che giudica presentazione-142. La clip e' un applauso continuo: se ne usa il primo tratto */
          const dS=dt*_len256;/* [giro 256] solo sonde: il saluto al rallentatore (il cammino no), per misurare la continuita' fotogramma per fotogramma */
          if(mio&&!S.fatto){tz=zA;if(Math.abs(m.position.z-zA)<0.02){S.ts+=dS;goal=S.ts<fin240?1:0;if(S.ts>=fin240&&S.lin<=0.10)S.fatto=true;}}
          else if(S.lin>0.10)tz=m.position.z;
          S.lin+=Math.sign(goal-S.lin)*Math.min(Math.abs(goal-S.lin),dS/(c240?RAMPA240:0.85));S.w=_sm(S.lin);
          if(cm)S.ww=cm.passo(tz,dt);else{S.ww=0;m.position.z+=(tz-m.position.z)*Math.min(1,dt*3.2);}}
        if(mixers.length)mixers.forEach(m=>m.update(dt));
        for(let i=0;i<men.length;i++){const m=men[i],u=m.userData,S=u.st225;if(u.vita142)u.vita142(el,S.ww);if(u.saluto144)u.saluto144(0,0);/* rimette alla base avambraccio, mano e dita */}
        /* [giro 261 · B] LA REGOLA DELLE SPALLE PASSA PER ULTIMA SULLA SPALLA. La pendenza della spalla del giro 192 (collo→spalla a −22 gradi) si scrive PRIMA
           della regola, le braccia lungo i fianchi dopo: alzare la spalla ruotando la clavicola la allarga (misurato con la posa scritta dopo la regola: eroe a
           2,447 spalle/anche contro 2,34 delle altre scene, coerenza 1,047 su 1,05), e la regola — che sposta solo di lato — la riporta nella fascia. */
        const _g261=!(typeof window!=='undefined'&&window.__CPM_NO_G261);
        if(_g261&&!_no192c)for(let i=0;i<men.length;i++){try{_posa192(men[i],i,0,0,1);}catch(_e){}}
        if(typeof _spalle146==='function')for(let i=0;i<men.length;i++){try{_spalle146(_ossa23(men[i]));}catch(_e){}}
        for(let i=0;i<men.length;i++){const m=men[i],u=m.userData,S=u.st225,cm=u.cam225;
          if(!_no192c){try{_posa192(m,i,0,cm?cm.osc:0,_g261?2:0);}catch(_e){}}
          if(u.sal240){try{u.sal240.applica(S.w,S.ts);if(S.w>0&&typeof _spalle146==='function')_spalleRampa261(m,S.lin);}catch(_e){}if(u.ris256){try{u.ris256(S.w);}catch(_e){}}/* [giro 256] il gomito torna una cerniera, a ossa ferme (chiamata anche a peso 0: rimette a posto cio' che ha scritto) */}/* [giro 240 PO-499] clip Rohr, poi la regola delle spalle */
          else if(S.w>0&&u.sal225){try{u.sal225(S.w,S.ts);}catch(_e){}}
          if(cm)cm.terra();}
        _w144=(called&&men[pi]&&men[pi].userData.st225)?men[pi].userData.st225.w:0;try{if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&window.__CPM_PRES142)window.__CPM_PRES142.ts240=(called&&men[pi]&&men[pi].userData.st225)?men[pi].userData.st225.ts:0;}catch(_e){}
        /* la pelle sulla testa: la mappa dei capelli puo' arrivare dopo e sostituire il materiale (cgCapelli142) */
        if((t225.fot%20)===0||(_g240()&&t225.fot<90))for(let i=0;i<men.length;i++){const u=men[i].userData;if(u.fig225&&u.fig225.p){/* [giro 240] nei primi fotogrammi a ogni giro: la testa non resta senza tinta mentre arrivano le mappe dei capelli */if(_g240()&&u.lin225)_pelle225(men[i],u.fig225.p,true,resa240('serata'),true,ESP240,u.fig225.k);else _pelle225(men[i],u.fig225.p,!!u.lin225);}}
      } else {
      /* il chiamato fa un passo avanti verso i tifosi, gli altri restano in fila */
      for(let i=0;i<men.length;i++){const tz=(called&&i===pi&&!_rit144)?STEP:LZ;men[i].position.z+=(tz-men[i].position.z)*Math.min(1,dt*3.2);
        const _sl=men[i].userData&&men[i].userData.saluto144;if(_sl)_sl((called&&i===pi)?_w144:0,Math.sin(Math.max(0,_t144-1.1)*Math.PI*2*1.6));}
      /* [giro 146 PO-348] la regola unica delle spalle (src/12 _spalle146), dopo clip, vita della fila e saluto: la serata non ha la postura del gioco */
      if(typeof _spalle146==='function')for(let i=0;i<men.length;i++){try{_spalle146(_ossa23(men[i]));}catch(_e){}}
      /* [giro 192 · PO-406 «spalle troppo aggobbate e movimento del braccio innaturale»] MISURATO (sonda misura-pres-192, tutta la fila):
         spalle a -33/-37 gradi sotto la linea del collo contro -21 della posa di riferimento (stesso corpo, idle + stessa correzione di
         postura), gomiti a 116-140 gradi con le mani 13-25 cm davanti al corpo. Dopo clip, vita e spalle-146: la clavicola riporta la
         spalla a -22 gradi, il braccio che NON saluta pende lungo il fianco (omero quasi verticale, gomito ~165, mano accanto alla coscia),
         con piccole differenze per uomo. Il braccio del saluto resta al giro 144. Rosso __CPM_NO_G192C. */
      if(!(typeof window!=='undefined'&&window.__CPM_NO_G192C))for(let i=0;i<men.length;i++){try{_posa192(men[i],i,(called&&i===pi)?_w144:0);}catch(_e){}}
      }/* fine del ramo di prima (rosso __CPM_NO_G225) */
      try{if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&window.__CPM_PRES142){window.__CPM_PRES142.pi144=called?pi:-1;window.__CPM_PRES142.t144=_t144;window.__CPM_PRES142.w144=_w144;}}catch(_e){}
      /* [7.419.0] IL CHIAMATO SALUTA I SUOI TIFOSI: braccio destro su con rampa morbida e un
         ondeggio di avambraccio — additivo DOPO il mixer (pattern 7.24.2/gk: il mixer riapplica la
         posa base a ogni frame, quindi l'offset non accumula). Gli altri restano sull'attenti. */
      /* [7.424.0 collaudo PO «braccio bionico che ruota in maniera impazzita»] POSA ASSOLUTA, MAI
         ADDITIVA: con la clip in PAUSA il mixer non riscrive le ossa a ogni frame, quindi l'offset
         `-=` del 7.419 si ACCUMULAVA — il braccio diventava un'elica. Ora la base dell'osso viene
         campionata UNA volta e ogni frame si scrive base+offset: per quanto giri il tick, il
         braccio sta dove deve — alzato a salutare, e basta. */
      /* [7.430.0 collaudo PO «migliora la dinamica di movimento del braccio che saluta e la postura,
         sono aggobbati e tristi»] DUE CAUSE MISURATE SUL RIPRODOTTO: (1) la clip idle in PAUSA congela
         anche i fotogrammi di TRASFERIMENTO DI PESO — spalle avanti, testa bassa: l'«aggobbato triste»
         dello screenshot; (2) il saluto era un OFFSET CIECO dalla posa congelata (base.z-1.95): a
         seconda del fotogramma la mano finiva IN FRONTE (il facepalm dello screenshot) invece che in
         alto. Ora: la POSTURA si raddrizza in assoluto dopo il mixer (colonna/collo/testa scalati verso
         l'eretto — il mixer in pausa riscrive la stessa posa a ogni frame, quindi niente accumulo), e il
         braccio del saluto va a un BERSAGLIO CANONICO (blend base→alzato su x e z, gomito che si
         distende) con l'ondeggio sull'avambraccio: un saluto ai tifosi, non un grattacapo. */
      for(let i=0;i<men.length;i++){const _m=men[i];if(!_m._wv)continue;
        const _aB=_m._wv.aR,_fB=_m._wv.fR;
        if(_aB&&!_aB._base419)_aB._base419={x:_aB.rotation.x,y:_aB.rotation.y,z:_aB.rotation.z};
        if(_fB&&!_fB._base419)_fB._base419={x:_fB.rotation.x,y:_fB.rotation.y,z:_fB.rotation.z};
        if(_m._wv.ps)for(const _pb of _m._wv.ps){if(!_pb._base419)_pb._base419={x:_pb.rotation.x,y:_pb.rotation.y,z:_pb.rotation.z};
          _pb.rotation.set(_pb._base419.x*0.35,_pb._base419.y,_pb._base419.z*0.6);}
        /* [7.462.0] IL POLSO SI RADDRIZZA PRIMA DEL SALUTO, E PER CHIUNQUE. Scritto qui — prima del blocco
           del saluto, che per la mano destra sovrascrive con la propria rampa — cosi' chi saluta non viene
           toccato due volte e chi sta fermo smette di avere le mani piegate. Stessa disciplina del resto
           del tick: base campionata UNA volta, poi si scrive base*fattore (mai `-=`, che si accumula). */
        for(const _hb of [_m._wv.hR,_m._wv.hL]){if(!_hb)continue;
          if(!_hb._base419)_hb._base419={x:_hb.rotation.x,y:_hb.rotation.y,z:_hb.rotation.z};
          _hb.rotation.set(_hb._base419.x*0.2,_hb._base419.y*0.2,_hb._base419.z*0.2);}
        if(called&&i===pi){_m._wvT=(_m._wvT||0)+dt;const _s=Math.min(1,_m._wvT*2.4);
          const _hB=_m._wv.hR;if(_hB){if(!_hB._base419)_hB._base419={x:_hB.rotation.x,y:_hB.rotation.y,z:_hB.rotation.z};
            _hB.rotation.set(_hB._base419.x*(1-_s*0.85),_hB._base419.y*(1-_s*0.85),_hB._base419.z*(1-_s*0.85));}/* polso in asse con l'avambraccio */
          const _ov=(typeof window!=="undefined"&&window.__CPM_WVSET)||null;/* sweep test-only degli euler (collaudo posa) */
          if(_aB&&typeof window!=="undefined"&&!window.__CPM_WVDBG)window.__CPM_WVDBG={base:{x:_aB._base419.x,y:_aB._base419.y,z:_aB._base419.z},fore:_fB?{x:_fB._base419.x,y:_fB._base419.y,z:_fB._base419.z}:null};
          if(_aB){if(_ov)_aB.rotation.set(_ov.x,_ov.y!=null?_ov.y:_aB._base419.y,_ov.z);/* [7.462.0] lo sweep copre anche la TORSIONE del braccio (Y, l'asse dell'osso): e' quella che decide dove guarda il palmo, e finora era l'unica lasciata alla posa di riposo */
            else if(typeof THREE!=='undefined'&&!(typeof window!=='undefined'&&window.__CPM_NO479)){
            /* [7.479.0 collaudo PO «braccio storto» — QUINTA comparsa, e la prima MISURATA] IL BRACCIO SI
               PUNTA, NON SI INDOVINA. Le quattro release precedenti hanno scelto euler guardando provini;
               la probe `wave-arm-geometry.mjs` legge invece spalla/gomito/polso in spazio MONDO, e il
               verdetto e' che nessun giunto e' fuori range — il polso sta a 1,8-14° contro un limite umano
               di ~70, il gomito piega in avanti come deve. Cio' che e' fuori posto e' l'ELEVAZIONE: gomito
               0,13u sopra la spalla su un omero di 0,30 vuol dire ~26 gradi sopra l'orizzontale, con il
               gomito a 158-168 gradi, cioe' bloccato. Il codice CREDEVA di alzare (l'euler -1,95 e' l'81%
               della verticale sulla scala misurata dal 7.430) e il mondo diceva un'altra cosa: un euler
               scritto su un osso non e' una direzione finche' non si guarda dove finisce l'osso.
               Ora si usa il pattern che per il PALMO ha funzionato (7.470): si CALIBRA una volta quale asse
               locale corre lungo l'osso — prendendo il vettore che va dalla spalla al gomito, vero per
               costruzione per qualunque rig — e poi si RUOTA in spazio mondo perche' quell'asse punti dove
               deve. Bersagli da un saluto umano, non da un numero simpatico: omero quasi di lato e appena
               sopra l'orizzontale, avambraccio VERTICALE. Ne esce un gomito intorno ai 110 gradi e la mano
               sopra la testa — che e' come saluta una persona. `__CPM_NO479` rimette la posa di prima. */
              const _K=(sr470._k479||(sr470._k479={q:new THREE.Quaternion(),q2:new THREE.Quaternion(),qp:new THREE.Quaternion(),m:new THREE.Matrix4(),v:new THREE.Vector3(),t:new THREE.Vector3(),o:new THREE.Vector3(),a:new THREE.Vector3(),b:new THREE.Vector3()}));
              const _AXI=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
              /* ⚠️ TRAPPOLA PAGATA E ANNOTATA: la prima stesura scriveva la differenza dentro `_K.a`, che
                 per l'omero E' ANCHE il punto di partenza — `copy(pTo).sub(pFrom)` con pFrom===_K.a da'
                 il vettore nullo, e la calibrazione cadeva in silenzio sul valore di ripiego. Misurato:
                 gomito chiuso a 67-90 gradi e polso ancora sotto la spalla, cioe' il braccio puntato con
                 un asse mai misurato. Ora la differenza ha un vettore suo. */
              const _cal=(bone,pFrom,pTo)=>{/* quale asse locale corre lungo l'osso: si misura, non si assume */
                _K.m.extractRotation(bone.matrixWorld);_K.d479=_K.d479||new THREE.Vector3();
                _K.d479.copy(pTo).sub(pFrom);
                if(_K.d479.lengthSq()<1e-8)return [0,-1,0];_K.d479.normalize();
                let _bd=-2,_be=null;for(const ax of _AXI){_K.v.set(ax[0],ax[1],ax[2]).applyMatrix4(_K.m).normalize();const d=_K.v.dot(_K.d479);if(d>_bd){_bd=d;_be=ax;}}
                return _be||[0,-1,0];};
              const _punta=(bone,axLoc,tgt)=>{/* ruota l'osso in MONDO perche' il suo asse guardi il bersaglio */
                bone.updateWorldMatrix(true,false);_K.m.extractRotation(bone.matrixWorld);
                _K.v.set(axLoc[0],axLoc[1],axLoc[2]).applyMatrix4(_K.m).normalize();
                _K.q2.setFromUnitVectors(_K.v,tgt);
                if(_s<1)_K.q2.slerp(sr470._id||(sr470._id=new THREE.Quaternion()),1-_s);/* stessa rampa del resto */
                _K.q.setFromRotationMatrix(_K.m).premultiply(_K.q2);
                if(bone.parent){bone.parent.getWorldQuaternion(_K.qp);_K.qp.invert();_K.q.premultiply(_K.qp);}
                bone.quaternion.copy(_K.q);};
              _aB.updateWorldMatrix(true,false);_fB&&_fB.updateWorldMatrix(true,false);
              _aB.getWorldPosition(_K.a);if(_fB)_fB.getWorldPosition(_K.b);else _K.b.copy(_K.a);
              if(!_aB._ax479)_aB._ax479=_cal(_aB,_K.a,_K.b);
              /* «di lato» non si deduce da una convenzione (il 7.470 ha pagato mezzo giro per averlo fatto):
                 e' il vettore che va dal CORPO alla SPALLA, appiattito sull'orizzontale — vero per qualunque
                 rig e per entrambe le braccia. */
              _m.getWorldPosition(_K.o);_K.o.subVectors(_K.a,_K.o);_K.o.y=0;
              if(_K.o.lengthSq()<1e-6)_K.o.set(1,0,0);_K.o.normalize();
              const _EL=0.34;/* seno dell'elevazione dell'omero: ~20 gradi sopra l'orizzontale */
              _K.t.set(_K.o.x*0.94,_EL,_K.o.z*0.94).normalize();
              _punta(_aB,_aB._ax479,_K.t);
              if(_fB){_fB.updateWorldMatrix(true,false);
                _aB.getWorldPosition(_K.a);_fB.getWorldPosition(_K.b);
                if(!_fB._ax479){const _hh=_m._wv.hR;if(_hh){_hh.updateWorldMatrix(true,false);_hh.getWorldPosition(_K.v);_fB._ax479=_cal(_fB,_K.b,_K.v);}else _fB._ax479=_aB._ax479;}
                /* avambraccio VERTICALE, con l'ondeggio del saluto che sposta il bersaglio invece di
                   sommarsi a un euler: cosi' la mano oscilla senza che il gomito cambi apertura. */
                const _sw=Math.sin(el*5.2)*0.16*_s;
                _K.t.set(_K.o.x*_sw,1,_K.o.z*_sw).normalize();
                _punta(_fB,_fB._ax479,_K.t);}
              _aB._done479=true;}
            else {_aB._done479=false;_aB.rotation.set(_aB._base419.x*(1-_s)+(-1.95)*_s,_aB._base419.y,_aB._base419.z*(1-_s)+(-0.25)*_s);}}/* [7.470.0 collaudo PO «la mano e' ok, e' rimasto il braccio storto»] TOLTA LA TORSIONE -0,8 DEL BRACCIO. Il 7.462 l'aveva baked per girare il PALMO, che era l'unico comando disponibile allora; da quando la mano si orienta da sola in spazio mondo (blocco qui sopra) quel mezzo giro non serve piu' a niente — e cio' che resta e' solo un braccio ritorto sul proprio asse. Il braccio torna alla sua torsione naturale e si limita ad alzarsi: un comando, un compito. *//* [7.462.0 collaudo PO «la mano deve essere rivolta in avanti come gesto di saluto»] LA TORSIONE DEL BRACCIO. Il 7.430 aveva portato il braccio al bersaglio canonico su X e Z ma lasciava Y — la rotazione attorno all'ASSE DELL'OSSO — al valore della posa di riposo (-0,087: un braccio che pende col palmo verso la coscia). Alzato cosi', il palmo guarda di lato e si vede il taglio della mano: la «mano storta». Il valore e' MISURATO coi provini GLB-ON dello sweep (`wave-pose-sweep.mjs`, hook `__CPM_WVSET.y`) sul beat «NUOVO ACQUISTO», che e' quello che il PO ha fotografato: a -0,087 la mano e' di taglio, a +0,8 il braccio si chiude contro la testa, a -0,8 il palmo guarda la camera — il saluto. *//* [7.430.0] sweep misurato: il rig alza su X (base 0,79=giu', -2,6=verticale) — l'offset su Z del 7.419 portava la mano in fronte */
          /* [7.470.0 collaudo PO «il palmo della mano deve essere in direzione dello sguardo del calciatore»]
             IL PALMO SI CALCOLA, NON SI CERCA A TENTONI. Il 7.462 aveva sweeppato la torsione del braccio e
             baked -0,8 sui provini: sul dispositivo del PO la mano restava storta, e due passate di sweep
             successive non hanno saputo deciderlo — a quella distanza il palmo e' quindici pixel, e stavo
             misurando la mia capacita' di guardare un francobollo. Il criterio del PO invece e' esatto e si
             traduce in geometria: il palmo deve puntare dove punta lo SGUARDO. Quindi si CALIBRA una volta
             quale asse locale dell'osso-mano e' la normale del palmo — a riposo il braccio pende e il palmo
             guarda la coscia, cioe' verso il corpo — e poi, al saluto, si ruota la mano in spazio MONDO
             perche' quella normale coincida con la direzione in cui il modello guarda. Niente euler
             indovinati: l'orientamento e' una conseguenza della posa, a qualunque angolo stia il giocatore.
             Oggetti di appoggio riusati (nessuna allocazione per fotogramma). */
          if(_hB&&typeof THREE!=='undefined'){try{
            const _S=(sr470._s||(sr470._s={q:new THREE.Quaternion(),q2:new THREE.Quaternion(),qp:new THREE.Quaternion(),m:new THREE.Matrix4(),v:new THREE.Vector3(),f:new THREE.Vector3(),b:new THREE.Vector3()}));
            _hB.updateWorldMatrix(true,false);_S.m.extractRotation(_hB.matrixWorld);
            if(!_hB._pal470){
              /* [7.470.0 correzione dopo il collaudo PO «la mano e' ancora storta di 180 gradi»] LA DIREZIONE
                 «VERSO IL CORPO» NON SI DEDUCE, SI MISURA. La prima stesura la assumeva pari a -x del modello,
                 e ha sbagliato di mezzo giro: con la figura che guarda +z, la mano DESTRA sta a -x, quindi
                 verso il corpo e' +x — l'opposto. Dedurre un verso da una convenzione e' esattamente il modo
                 di sbagliare di 180 gradi. Ora si prende il vettore che va dalla MANO al CORPO e lo si
                 appiattisce sull'orizzontale: e' vero per costruzione, per qualunque mano e qualunque rig. */
              _m.getWorldPosition(_S.b);_hB.getWorldPosition(_S.v);_S.b.sub(_S.v);_S.b.y=0;
              if(_S.b.lengthSq()<1e-6){_m.getWorldQuaternion(_S.q);_S.b.set(1,0,0).applyQuaternion(_S.q);}
              _S.b.normalize();
              const _AX=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];let _bd=-2,_be=null;
              for(const a of _AX){_S.v.set(a[0],a[1],a[2]).applyMatrix4(_S.m).normalize();const d=_S.v.dot(_S.b);if(d>_bd){_bd=d;_be=a;}}
              _hB._pal470=_be||[0,-1,0];
            }
            _m.getWorldQuaternion(_S.q);_S.f.set(0,0,1).applyQuaternion(_S.q).normalize();/* lo SGUARDO del modello */
            _S.v.set(_hB._pal470[0],_hB._pal470[1],_hB._pal470[2]).applyMatrix4(_S.m).normalize();
            _S.q2.setFromUnitVectors(_S.v,_S.f);
            if(_s<1)_S.q2.slerp(sr470._id||(sr470._id=new THREE.Quaternion()),1-_s);/* entra con la stessa rampa del braccio */
            _S.q.setFromRotationMatrix(_S.m).premultiply(_S.q2);
            if(_hB.parent){_hB.parent.getWorldQuaternion(_S.qp);_S.qp.invert();_S.q.premultiply(_S.qp);}
            _hB.quaternion.copy(_S.q);
          }catch(_e470){}}
          if(_fB&&!(_aB&&_aB._done479)){if(_ov)_fB.rotation.set(_ov.fx!=null?_ov.fx:_fB._base419.x,_ov.fy!=null?_ov.fy:_fB._base419.y,_ov.fz!=null?_ov.fz:_fB._base419.z);
            else _fB.rotation.set(_fB._base419.x*(1-_s*0.6)+Math.sin(el*5.2)*0.35*_s,_fB._base419.y,_fB._base419.z*(1-_s*0.85));}}/* [7.479.0] col puntamento in mondo l'avambraccio e' gia' orientato: questo ramo resta per lo sweep e per `__CPM_NO479` *//* gomito quasi disteso: il residuo del -0,57 di base piegava la mano sopra la testa */
        else{_m._wvT=0;
          if(_aB)_aB.rotation.set(_aB._base419.x,_aB._base419.y,_aB._base419.z);
          if(_fB)_fB.rotation.set(_fB._base419.x,_fB._base419.y,_fB._base419.z);}}
      let cx,cy,cz,ax,ay,az;
      if(b<=0){const a=-0.5+el*0.055,_R=_t225?72:92;cx=Math.sin(a)*_R;cz=Math.cos(a)*_R;cy=40;ax=0;ay=9;az=0;}         /* la panoramica del catino · [giro 225] a raggio 92 il bordo basso del quadro cadeva sulla tribuna sotto la camera (tetto e travi viste dall'alto): a 72 cade sul prato */
      else if(b===1){cx=-22;cy=9.0;cz=40;ax=0;ay=2.0;az=LZ;}                                             /* la squadra schierata */
      else{const d=(b>=tot-1)?11.4:9.6,_zc=(called?(_g144&&men[pi]?men[pi].position.z:STEP):LZ);cx=hx+d*0.38;cy=1.62;cz=_zc+d;ax=hx;ay=1.15;az=_zc;}/* [giro 144] la camera segue il chiamato anche quando torna in fila */
      const k=Math.min(1,dt*2.6);
      cam.position.x+=(cx-cam.position.x)*k;cam.position.y+=(cy-cam.position.y)*k;cam.position.z+=(cz-cam.position.z)*k;
      aim.x+=(ax-aim.x)*k;aim.y+=(ay+Math.sin(el*0.5)*0.06-aim.y)*k;aim.z+=(az-aim.z)*k;
      cam.lookAt(aim);
      if(b>=tot-1){fw.forEach((f,i)=>{f.p.visible=true;f.t+=0.016;
        const tt=Math.max(0,f.t-i*0.35);if(tt<=0)return;const ex=tt+0.22;/* mai raggio zero: i punti non si sovrappongono in un disco */
        const a=f.p.geometry.attributes.position;
        for(let j=0;j<f.vel.length;j++){a.array[j*3]=f.vel[j][0]*ex;a.array[j*3+1]=f.vel[j][1]*ex-9.8*ex*ex*0.5;a.array[j*3+2]=f.vel[j][2]*ex;}
        a.needsUpdate=true;f.p.material.opacity=Math.max(0,1-tt*0.5);
        if(tt>2.2){f.t=i*0.35;f.p.material.opacity=0;}});}
      /* [7.479.0 «braccio storto» — QUARTA comparsa (7.419 · 7.430 · 7.462 · 7.470), quindi una PROBE NUOVA
         e non un altro numero indovinato sui provini] LA GEOMETRIA DEL BRACCIO, IN SPAZIO MONDO. Le tre
         release precedenti hanno scelto euler guardando fotogrammi in cui la mano e' larga quindici pixel:
         si stava misurando la propria capacita' di guardare un francobollo, e il PO ha rimandato indietro
         ogni volta. Qui si leggono le POSIZIONI di spalla, gomito e polso dopo che la posa e' stata scritta
         e le matrici aggiornate — da cui l'angolo del gomito e IL VERSO IN CUI PIEGA rispetto allo sguardo
         del modello. Un gomito che piega all'indietro non e' un'opinione estetica: e' un braccio che nessun
         essere umano ha. Solo strumenti accesi, e solo per chi sta salutando. */
      if(typeof window!=='undefined'&&(window.__CPM_REC||_CPM_TEST||_SIT_TEST)&&called&&men[pi]&&men[pi]._wv){try{
        const _mw=men[pi],_w=_mw._wv,_g=(window.__CPM_WVGEO=window.__CPM_WVGEO||{});
        if(_w.aR&&_w.fR&&_w.hR){
          const _P=(_g._p||(_g._p={a:new THREE.Vector3(),f:new THREE.Vector3(),h:new THREE.Vector3(),q:new THREE.Quaternion(),d:new THREE.Vector3()}));
          _w.aR.updateWorldMatrix(true,false);_w.fR.updateWorldMatrix(true,false);_w.hR.updateWorldMatrix(true,false);
          _w.aR.getWorldPosition(_P.a);_w.fR.getWorldPosition(_P.f);_w.hR.getWorldPosition(_P.h);
          _mw.getWorldQuaternion(_P.q);_P.d.set(0,0,1).applyQuaternion(_P.q).normalize();/* lo sguardo del modello */
          _g.spalla={x:+_P.a.x.toFixed(3),y:+_P.a.y.toFixed(3),z:+_P.a.z.toFixed(3)};
          _g.gomito={x:+_P.f.x.toFixed(3),y:+_P.f.y.toFixed(3),z:+_P.f.z.toFixed(3)};
          _g.polso={x:+_P.h.x.toFixed(3),y:+_P.h.y.toFixed(3),z:+_P.h.z.toFixed(3)};
          _g.sguardo={x:+_P.d.x.toFixed(3),y:+_P.d.y.toFixed(3),z:+_P.d.z.toFixed(3)};
          /* [7.479.0] E IL POLSO. Dal 7.470 la mano viene ruotata in spazio MONDO perche' il palmo punti
             dove punta lo sguardo: e' corretto come intenzione, ma NESSUNO ha mai misurato che angolo
             costi al polso. Con l'arto alzato di lato quella condizione puo' chiedere una rotazione che un
             polso umano non ha, e un polso spezzato a distanza si legge come un braccio storto — che e'
             esattamente la nota che tre release non sono riuscite a chiudere guardando i provini. Qui si
             portano fuori i tre assi MONDO dell'osso-mano: quale sia il verso delle dita lo decide la
             sonda confrontandoli con l'avambraccio, senza convenzioni dedotte (la lezione dei 180 gradi
             sbagliati del 7.470). */
          const _MM=(_g._m2||(_g._m2=new THREE.Matrix4()));_MM.extractRotation(_w.hR.matrixWorld);
          const _ax=(a)=>{_P.d.set(a[0],a[1],a[2]).applyMatrix4(_MM).normalize();return {x:+_P.d.x.toFixed(3),y:+_P.d.y.toFixed(3),z:+_P.d.z.toFixed(3)};};
          _g.manoX=_ax([1,0,0]);_g.manoY=_ax([0,1,0]);_g.manoZ=_ax([0,0,1]);
          _g.palmo=_w.hR._pal470?_ax(_w.hR._pal470):null;
          _mw.getWorldQuaternion(_P.q);_P.d.set(0,0,1).applyQuaternion(_P.q).normalize();
          _g.t=+(+(_mw._wvT||0)).toFixed(2);_g.n=(_g.n||0)+1;
        }
      }catch(_e479){}}
      if(_t225){
        /* il tifo della partita: tempo, applauso mentre il chiamato saluta */
        if(t225.folla&&t225.folla.U){const U=t225.folla.U;U.uT.value=el;U.uEx.value=0.3*_w144;U.uGs.value=0;}
        /* [giro 225 · punto 5] LA FASCIA GRIGIA in basso alla panoramica era il tetto semitrasparente (opacita' 0,8) della tribuna sotto la
           camera, che dall'alto guarda il campo ATTRAVERSO di lui. Un tetto si nasconde finche' sta fra la camera e il prato. */
        if(!t225.tetti){t225.tetti=[];try{scene.traverse(o=>{const mt=o.isMesh&&o.material&&!Array.isArray(o.material)?o.material:null;if(mt&&!o.isInstancedMesh&&!o.isSkinnedMesh){const bb=new THREE.Box3().setFromObject(o);if(bb.min.y>10&&bb.max.y<60&&(Math.abs(bb.min.x)>40||Math.abs(bb.max.x)>40||Math.abs(bb.min.z)>34||Math.abs(bb.max.z)>34))t225.tetti.push({o,bb});}});}catch(_e){}/* coperture, travi e cio' che sta in quota fuori dal campo */
          t225.ray=new THREE.Ray();t225.v=new THREE.Vector3();t225.pt=[[0,0],[-48,-30],[48,-30],[-48,30],[48,30],[0,-30],[0,30],[-24,0],[24,0],[-24,30],[24,30],[-24,-30],[24,-30]];}
        for(const tt of t225.tetti){let via=false;if(cam.position.y>tt.bb.min.y){for(const q of t225.pt){t225.v.set(q[0],0,q[1]).sub(cam.position);const L=t225.v.length();t225.ray.origin.copy(cam.position);t225.ray.direction.copy(t225.v).multiplyScalar(1/L);
            const hit=t225.ray.intersectBox(tt.bb,t225.v);if(hit&&hit.distanceTo(cam.position)<L){via=true;break;}}}
          tt.o.visible=!via;}
      }
      renderer.render(scene,cam);misuraCorpi212('presentazione',scene,cam);if(typeof window!=='undefined'&&window.__CPM_G240W)misuraPelle240('presentazione',renderer,scene,cam);/* [giro 212] testimone dei corpi, solo con __CPM_G212W */
      t225.fot++;
      if(_t225&&t225.fot===3&&!t225.prova){
        /* PROVA DI DISEGNO della folla a sagome: lo strato da solo, su una tela 64x64, da centrocampo verso la tribuna; zero pixel = lo strato non si disegna su questo dispositivo */
        const fo=t225.folla;let px=-1;
        if(fo&&fo.mesh){const im=fo.mesh,par=im.parent;try{const prova=!!(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&window.__CPM_G225_NODRAW);const _ims=[];im.traverse(x=>{if(x.isInstancedMesh)_ims.push(x);});const c0=_ims.map(x=>x.count);if(prova)_ims.forEach(x=>{x.count=0;});/* [giro 499] i corpi 3D sono spicchi: si spengono tutti */
            const rt=new THREE.WebGLRenderTarget(64,64),tmp=new THREE.Scene(),pc=new THREE.PerspectiveCamera(90,1,1,600);tmp.add(new THREE.AmbientLight(0xffffff,1));tmp.add(im);
            pc.position.set(0,18,0);pc.lookAt(0,14,-70);const oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha();
            renderer.setRenderTarget(rt);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(tmp,pc);
            const buf=new Uint8Array(64*64*4);renderer.readRenderTargetPixels(rt,0,0,64,64,buf);renderer.setRenderTarget(null);renderer.setClearColor(oc,oa);rt.dispose();
            px=0;for(let k=3;k<buf.length;k+=4)if(buf[k]>0)px++;if(prova)_ims.forEach((x,i)=>{x.count=c0[i];});}catch(_e){px=-1;try{renderer.setRenderTarget(null);}catch(_e2){}}
          try{if(im.parent!==par&&par)par.add(im);}catch(_e){}}
        t225.prova={px};if(px===0&&t225.rifai)t225.rifai();if(t225.pres192)t225.pres192();
        try{if(typeof window!=='undefined')window.__CPM_PRES225={tifo:t225.modo,sagome:t225.folla?((t225.folla.info||{}).n||0):0,provaPx:px,tetti:(t225.tetti||[]).length};}catch(_e){}
      }
      try{if(_t225&&typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&window.__CPM_PRES225){const W=window.__CPM_PRES225;W.uT=t225.folla?t225.folla.U.uT.value:null;W.uEx=t225.folla?t225.folla.U.uEx.value:null;W.tettiNascosti=(t225.tetti||[]).filter(x=>!x.o.visible).length;
        W.uomini=men.map(m=>{const u=m.userData,S=u.st225||{};return{fig:u.fig225||null,capelli:(u.cpmNativeHair||{}).variant||null,pelle:u.pelle225||null,ww:+(S.ww||0).toFixed(3),w:+(S.w||0).toFixed(3),ts:+(S.ts||0).toFixed(2),Dc:u.cam225?+u.cam225.Dc.toFixed(3):null};});}}catch(_e){}
    };
    cam.position.set(Math.sin(-0.5)*80,34,Math.cos(-0.5)*80);tick();
    const onR=()=>{try{cam.aspect=W()/H();cam.updateProjectionMatrix();renderer.setSize(W(),H());}catch(_e){}};
    window.addEventListener('resize',onR);
    return()=>{alive=false;cancelAnimationFrame(raf);window.removeEventListener('resize',onR);
      try{scene.traverse(o=>{if(o.geometry)o.geometry.dispose();
        if(o.material){const m=Array.isArray(o.material)?o.material:[o.material];m.forEach(x=>{if(x.map)x.map.dispose();x.dispose&&x.dispose();});}});}catch(_e){}
      try{renderer.dispose();}catch(_e){}
      try{if(renderer.domElement&&renderer.domElement.parentNode)renderer.domElement.parentNode.removeChild(renderer.domElement);}catch(_e){}};
  },[]);
  return <div ref={ref} style={{position:"absolute",inset:0,overflow:"hidden",background:"#050810"}}/>;
}
/* ════════════════════════════════════════════════════════════════════════
   [7.423.0 evolutiva PO «dopo la cerimonia alla vittoria di uno scudetto o coppa europea farei
   vedere anche scene 3d con il pullman scoperto e tifosi e squadra in festa»] LA PARATA.
   Scena 3D autonoma (modello Serata 7.292): la via della citta' di notte, due ali di folla nei
   colori del club, il PULLMAN SCOPERTO che avanza con la squadra sul tetto a salutare e l'eroe a
   prua con la coppa. Coriandoli nei colori del club (oro se Champions). GLB-ON: uomini veri
   (cloni footballer, posa ferma + saluto additivo, pattern 7.419); GLB-OFF: omini low-poly.
   Si apre da Fine Stagione quando c'e' scudetto o coppa europea; «Continua» la chiude.
   ════════════════════════════════════════════════════════════════════════ */
/* [7.999.123 PO-198 collaudo PO 03/10 20:17 «Niente figurine, solo CGTrader!»] LA PARATA COMPLETA, come la monta la Fine Stagione.
   Dalla 7.949 la parata usciva senza corpi (omini a blocchi sul tetto) con le figurine dei visi sopra. Ora la squadra sul tetto
   sono i corpi CGTrader degli highlight e della premiazione (l'eroe davanti alza la coppa) e le figurine non ci sono piu', come
   gia' nel galà. Un solo componente, cosi' il guardiano parata-198 monta esattamente cio' che vede il PO.
   Rosso __CPM_NO_PARATA198 (comportamento 7.999.122). */
function ParataCompleta198({club,euroWin=false,avatarId=0,heroNum=10}){
  const rosso=!!(typeof window!=='undefined'&&window.__CPM_NO_PARATA198);
  return(<>
    <ParataBus3D club={club} euroWin={euroWin} avatarId={avatarId} heroNum={heroNum} senzaCorpi={rosso&&!(typeof window!=='undefined'&&window.__CPM_NO949)}/>
    {rosso&&<ParataScena2D club={club} avatarId={avatarId} heroNum={heroNum}/>}
  </>);}
if(typeof window!=='undefined'){try{window.__CPM_PARATA198_C=ParataCompleta198;}catch(_e){}}
/* [voce nuova, collaudo PO 08/12 «Le braccia e le mani non sono perfette all'alzata del trofeo»] LA PRESA DEL TROFEO SUL PULLMAN.
   MISURATO (sonda alzata-trofeo, foto ravvicinata): la clip mx-victory ferma all'apice tiene le braccia TESE (gomiti 177,6 gradi) e
   le due mani vicine, 0,38 u l'una dall'altra, davanti al CENTRO del trofeo; il trofeo veniva messo nel punto medio delle mani, quindi
   le mani stavano appoggiate sulla faccia del piatto (o sul corpo della coppa), mai sul bordo ne' sui manici. Ora la regola si
   rovescia: il trofeo si mette dove le braccia arrivano con i gomiti appena piegati (sopra la testa, viso libero), le mani vanno sul
   BORDO del piatto (in basso ai lati, a 25 gradi sotto l'orizzontale) o sui MANICI della coppa, e braccio e avambraccio si
   piegano con l'IK a due ossa (gomiti in fuori). Il palmo guarda il bordo, le dita salgono lungo il bordo e si chiudono.
   La posa si riscrive in ASSOLUTO a ogni fotogramma: prima della clip si rimettono gli angoli d'ingresso (alzataRipristina), cosi'
   la clip in pausa e _corrPostura23 non vedono mai l'uscita dell'IK come ingresso (invariante del giro 261).
   Rosso window.__CPM_NO_ALZATA = presa di prima. Testimone __CPM_PARATA.alz. Guardiano npm run alzata-trofeo. */
const _AZ={a:new THREE.Vector3(),b:new THREE.Vector3(),c:new THREE.Vector3(),d:new THREE.Vector3(),e:new THREE.Vector3(),f:new THREE.Vector3(),
  q:new THREE.Quaternion(),q2:new THREE.Quaternion(),pw:new THREE.Quaternion(),up:new THREE.Vector3(0,1,0)};
const _DITA_AZ=['index','middle','ring','pinky'];
function _ossaAlz(av){const u=av.userData;if(u.az)return u.az;const B={};av.traverse(o=>{if(o.isBone)B[o.name]=o;});
  const lato=s=>({ua:B['upperarm_'+s],la:B['lowerarm_'+s],hd:B['hand_'+s],m1:B['middle_01_'+s],m3:B['middle_03_'+s],
    dita:_DITA_AZ.map(n=>[B[n+'_01_'+s],B[n+'_02_'+s],B[n+'_03_'+s]].filter(Boolean)),th:[B['thumb_01_'+s],B['thumb_02_'+s],B['thumb_03_'+s]].filter(Boolean)});
  const z={L:lato('l'),R:lato('r'),testa:B.head,salvate:null};
  z.ok=!!(z.L.ua&&z.L.la&&z.L.hd&&z.L.m1&&z.R.ua&&z.R.la&&z.R.hd&&z.R.m1&&z.testa);
  z.tutte=[];for(const s of [z.L,z.R]){z.tutte.push(s.ua,s.la,s.hd);s.dita.forEach(f=>z.tutte.push(...f));z.tutte.push(...s.th);}z.tutte=z.tutte.filter(Boolean);
  u.az=z;return z;}
/* rimette braccia e dita come le aveva lasciate la catena clip+postura dell'ultimo fotogramma: va chiamata PRIMA dell'aggiornamento della clip */
function alzataRipristina(av){try{const z=av&&av.userData&&av.userData.az;if(!z||!z.salvate)return;for(let i=0;i<z.tutte.length;i++)z.tutte[i].quaternion.copy(z.salvate[i]);}catch(_e){}}
/* ruota l'osso (in mondo) di q, tenendo conto del genitore */
function _ruotaAlz(b,q){b.parent.getWorldQuaternion(_AZ.pw).normalize();const pi=_AZ.pw.clone().invert();b.quaternion.premultiply(pi.multiply(q).multiply(_AZ.pw));b.updateMatrixWorld(true);}
function _puntaAlz(b,figlio,dir){const p=b.getWorldPosition(new THREE.Vector3()),c=figlio.getWorldPosition(new THREE.Vector3()).sub(p);if(c.lengthSq()<1e-10)return;
  _ruotaAlz(b,new THREE.Quaternion().setFromUnitVectors(c.normalize(),dir.clone().normalize()));}
/* o: {cup (gruppo nel pullman), spin (gruppo scalato del trofeo), bus, euro} -> testimone */
function alzataTrofeo(av,o){if(typeof window!=='undefined'&&window.__CPM_NO_ALZATA)return null;try{
  const z=_ossaAlz(av);if(!z.ok)return null;const V=THREE.Vector3;
  av.updateMatrixWorld(true);z.salvate=z.tutte.map(b=>b.quaternion.clone());
  /* riferimento del corpo */
  const fwd=new V(0,0,1).transformDirection(av.matrixWorld);fwd.y=0;if(fwd.lengthSq()<1e-6)return null;fwd.normalize();
  const sin=new V().crossVectors(_AZ.up,fwd).normalize();/* verso la sinistra dell'uomo */
  const sc=new V();av.getWorldScale(sc);const k=sc.y||1;
  const SL=z.L.ua.getWorldPosition(new V()),SR=z.R.ua.getWorldPosition(new V());
  const lung=s=>{const a=s.ua.getWorldPosition(new V()),b=s.la.getWorldPosition(new V()),c=s.hd.getWorldPosition(new V()),m=s.m1.getWorldPosition(new V());return{L1:a.distanceTo(b),L2:b.distanceTo(c),P:c.distanceTo(m)*0.55};};
  const lL=lung(z.L),lR=lung(z.R);
  /* i punti di presa sul trofeo (mondo), con l'appoggio: piatto -> bordo esterno a 25 gradi sotto l'orizzontale; coppa -> esterno dei manici */
  const prese=()=>{o.cup.updateMatrixWorld(true);const out={};let piatto=null;const man=[];o.spin.traverse(m=>{if(!m.isMesh||!m.userData)return;if(m.userData.presaAlz==='piatto')piatto=m;else if(m.userData.presaAlz)man.push(m);});
    if(piatto){const R=0.72+0.06,an=25*Math.PI/180,cen=new V(0,0,0).applyMatrix4(piatto.matrixWorld),n=new V(0,0,1).transformDirection(piatto.matrixWorld);
      for(const [lt,sx] of [['L',1],['R',-1]]){const lx=new V(1,0,0).transformDirection(piatto.matrixWorld);/* x locale del bordo: verso il lato giusto dell'uomo */
        const lxs=lx.dot(sin)>=0?1:-1;const p=new V(lxs*sx*R*Math.cos(an),-R*Math.sin(an),0).applyMatrix4(piatto.matrixWorld);
        out[lt]={p,cin:cen.clone().sub(p).normalize(),n};}
      out.cen=cen;}
    else if(man.length===2){o.spin.traverse(m=>{if(m.isMesh&&m.userData&&m.userData.corpoAlz){const c=new V(0,0,0).applyMatrix4(m.matrixWorld),sc2=new V();m.getWorldScale(sc2);out.corpo={c,r:m.userData.corpoAlz*sc2.x};}});for(const m of man){const p=new V(0.158*Math.sign(m.userData.presaAlz||1),0.273,0).applyMatrix4(m.matrixWorld)/* parte bassa-esterna del manico: 30 gradi sotto la meta' */,c=new V(0,0,0).applyMatrix4(m.matrixWorld);const n=new V(0,0,1).transformDirection(m.matrixWorld);
        out[p.clone().sub(c).dot(sin)>=0?'L':'R']={p,cin:c.clone().sub(p).normalize(),n};}}
    return(out.L&&out.R)?out:null;};
  let g=prese();if(!g)return null;
  /* dove deve stare il trofeo: le mani (palmo) arrivano con i gomiti appena piegati */
  const mid=g.L.p.clone().add(g.R.p).multiplyScalar(0.5),Sm=SL.clone().add(SR).multiplyScalar(0.5);
  const semi=g.L.p.distanceTo(g.R.p)/2,semiS=SL.distanceTo(SR)/2,dx=Math.max(0,semi-semiS),dz=0.10*k;
  const reach=0.95*Math.min(lL.L1+lL.L2,lR.L1+lR.L2)+0.8*Math.min(lL.P,lR.P);
  const dy=Math.sqrt(Math.max(0.01,reach*reach-dx*dx-dz*dz));
  const M=Sm.clone().addScaledVector(fwd,dz);M.y=Sm.y+dy;
  /* viso libero: il punto piu' basso del trofeo sopra la sommita' della testa */
  const top=z.testa.getWorldPosition(new V()).y+0.16*k;
  if(o.cup.userData.minAlz==null){const bx=new THREE.Box3().setFromObject(o.spin);o.cup.updateMatrixWorld(true);o.cup.userData.minAlz=bx.min.y-mid.y;}
  const basso=M.y+o.cup.userData.minAlz,lim=top+(g.cen?0.02:-0.03)*k;if(basso<lim)M.y+=lim-basso;/* coppa: il piede puo' sfiorare i capelli, il viso resta libero */
  const cw=o.cup.getWorldPosition(new V()).add(M.clone().sub(mid));o.cup.position.copy(o.cup.parent.worldToLocal(cw));
  g=prese();if(!g)return null;
  /* direzioni della mano: dita lungo il bordo verso l'alto, palmo verso il bordo (dentro e un poco indietro); polso = palmo - dita */
  const mano=(G,l)=>{const tang=new V().crossVectors(G.n,G.cin).normalize();if(tang.y<0)tang.negate();
    const dita=tang.clone().multiplyScalar(0.85).addScaledVector(G.cin,0.25).addScaledVector(_AZ.up,0.2).normalize();
    const palmo=G.cin.clone().multiplyScalar(0.8).addScaledVector(G.n,0.45);palmo.addScaledVector(dita,-palmo.dot(dita)).normalize();
    const palmT=G.p.clone().addScaledVector(G.cin,-0.025*k).addScaledVector(G.n,-0.02*k);/* il palmo appoggia all'esterno del bordo, un filo dietro la faccia */
    return{dita,palmo,T:palmT.addScaledVector(dita,-l.P)};};
  /* la quota giusta: il polso a KR della lunghezza del braccio dalla spalla (gomiti appena piegati); tre passi bastano */
  const KR=(typeof window!=='undefined'&&window.__CPM_ALZ_K)||0.965;
  for(let it=0;it<3;it++){let e=0;for(const [lt,s,l] of [['L',z.L,lL],['R',z.R,lR]]){const S=s.ua.getWorldPosition(new V()),T=mano(g[lt],l).T,d=T.clone().sub(S),want=KR*(l.L1+l.L2);
      const hz=Math.hypot(d.x,d.z);e+=(Math.sqrt(Math.max(0,want*want-hz*hz))-d.y)/2;}
    if(Math.abs(e)<1e-4)break;const cw2=o.cup.getWorldPosition(new V());cw2.y+=e;o.cup.position.copy(o.cup.parent.worldToLocal(cw2));g=prese();if(!g)return null;}
  {const bx0=new THREE.Box3().setFromObject(o.spin),lim=top+(g.cen?0.02:-0.03)*k;if(bx0.min.y<lim){const cw2=o.cup.getWorldPosition(new V());cw2.y+=lim-bx0.min.y;o.cup.position.copy(o.cup.parent.worldToLocal(cw2));g=prese();if(!g)return null;}}
  const wit={};
  for(const [lt,s,l] of [['L',z.L,lL],['R',z.R,lR]]){const G=g[lt];
    const {dita,palmo,T}=mano(G,l);
    /* IK a due ossa: gomito in fuori e un poco indietro */
    const S=s.ua.getWorldPosition(new V()),ST=T.clone().sub(S);let D=ST.length();const Dmax=0.999*(l.L1+l.L2),Dmin=Math.abs(l.L1-l.L2)+1e-3;
    const Dc=Math.max(Dmin,Math.min(Dmax,D));const u=ST.clone().normalize();
    const polo=new V().copy(sin).multiplyScalar(lt==='L'?1:-1).addScaledVector(fwd,-0.35).addScaledVector(_AZ.up,-0.2);polo.addScaledVector(u,-polo.dot(u)).normalize();
    const a=(l.L1*l.L1-l.L2*l.L2+Dc*Dc)/(2*Dc),h=Math.sqrt(Math.max(0,l.L1*l.L1-a*a));
    const E=S.clone().addScaledVector(u,a).addScaledVector(polo,h);
    _puntaAlz(s.ua,s.la,E.clone().sub(S));
    const E2=s.la.getWorldPosition(new V());_puntaAlz(s.la,s.hd,S.clone().addScaledVector(u,Dc).sub(E2));
    /* orientamento della mano: dita poi palmo (palmo stimato dalla piega delle dita della clip) */
    const H=s.hd.getWorldPosition(new V()),f0=s.m1.getWorldPosition(new V()).sub(H).normalize();
    let p0=s.m3?s.m3.getWorldPosition(new V()).sub(s.m1.getWorldPosition(new V())):new V();p0.addScaledVector(f0,-p0.dot(f0));
    if(p0.lengthSq()<1e-8){p0=s.th[0]?s.th[0].getWorldPosition(new V()).sub(H):new V(0,0,1);p0.addScaledVector(f0,-p0.dot(f0));}p0.normalize();
    const q1=new THREE.Quaternion().setFromUnitVectors(f0,dita);const p1=p0.clone().applyQuaternion(q1);p1.addScaledVector(dita,-p1.dot(dita)).normalize();
    const ang=Math.atan2(new V().crossVectors(p1,palmo).dot(dita),p1.dot(palmo));
    const q=new THREE.Quaternion().setFromAxisAngle(dita,ang).multiply(q1);_ruotaAlz(s.hd,q);
    /* le dita si chiudono sul bordo */
    const asse=new V().crossVectors(dita,palmo).normalize();
    for(const cat of s.dita){cat.forEach((b,i)=>_ruotaAlz(b,new THREE.Quaternion().setFromAxisAngle(asse,[0.35,0.55,0.45][i]||0.4)));}
    /* testimone: palmo - punto di presa, gomito */
    const Hn=s.hd.getWorldPosition(new V()),Mn=s.m1.getWorldPosition(new V());const palmN=Hn.clone().lerp(Mn,0.55);
    const Sn=s.ua.getWorldPosition(new V()),En=s.la.getWorldPosition(new V());
    /* compenetrazioni: il palmo fuori dal trofeo (piatto: fuori dal disco; coppa: fuori dal corpo), il braccio fuori dalla testa */
    let fuori=null;if(g.cen){const rel=palmN.clone().sub(g.cen);rel.addScaledVector(G.n,-rel.dot(G.n));fuori=+(rel.length()/G.p.distanceTo(g.cen)).toFixed(3);}
    else if(g.corpo){fuori=+((palmN.distanceTo(g.corpo.c)-g.corpo.r)/k).toFixed(3);}
    const tc=z.testa.getWorldPosition(new V()).addScaledVector(_AZ.up,0.10*k);let tmin=1e9;
    for(const [A,B2] of [[Sn,En],[En,Hn],[Hn,Mn]])for(let j=0;j<=6;j++){const P2=A.clone().lerp(B2,j/6);tmin=Math.min(tmin,P2.distanceTo(tc)-0.12*k);}
    wit[lt]={presa:+(palmN.distanceTo(G.p)/k).toFixed(3),gomito:+(Sn.clone().sub(En).angleTo(Hn.clone().sub(En))*180/Math.PI).toFixed(1),fuori,testa:+(tmin/k).toFixed(3)};}
  av.updateMatrixWorld(true);
  const bx=new THREE.Box3().setFromObject(o.spin);
  return{presaL:wit.L.presa,presaR:wit.R.presa,gomL:wit.L.gomito,gomR:wit.R.gomito,fuoriL:wit.L.fuori,fuoriR:wit.R.fuori,testaL:wit.L.testa,testaR:wit.R.testa,
    viso:+((bx.min.y-top)/k).toFixed(3),tipo:g.cen?'piatto':'coppa'};
}catch(_e){return {err:String(_e&&_e.message||_e)};}}
/* [giro 843 · PO-1077] tela di bandiera a due colori, disegno procedurale (0 mezzi verticali · 1 tre bande · 2 diagonale · 3 fascia con
   bordo). Se i due colori del club sono troppo vicini (luminanza < 0,22) il secondo diventa scuro o crema, come la folla. Una texture per
   coppia di colori e disegno, condivisa fra le bandiere. */
const _TELE843={};
function coppia843(c1,c2){const L=h=>{const c=new THREE.Color(h);return 0.2126*c.r+0.7152*c.g+0.0722*c.b;};
  try{return Math.abs(L(c1)-L(c2))<0.22?[c1,L(c1)>0.5?'#1f2937':'#f1e8d8']:[c1,c2];}catch(_e){return [c1||'#dc2626','#ffffff'];}}
function telaBandiera843(c1,c2,d){const [a,b]=coppia843(c1,c2),k=a+'|'+b+'|'+d;if(_TELE843[k])return _TELE843[k];
  const cv=document.createElement('canvas');cv.width=128;cv.height=74;const x=cv.getContext('2d'),W=128,H=74;
  x.fillStyle=a;x.fillRect(0,0,W,H);x.fillStyle=b;
  if(d===0)x.fillRect(W/2,0,W/2,H);
  else if(d===1)x.fillRect(0,H/3,W,H/3);
  else if(d===2){x.beginPath();x.moveTo(W,0);x.lineTo(W,H);x.lineTo(0,H);x.closePath();x.fill();}
  else{x.fillRect(0,0,W,H);x.fillStyle=a;x.fillRect(7,7,W-14,H-14);x.fillStyle=b;x.fillRect(0,H*0.4,W,H*0.2);}
  const t=new THREE.CanvasTexture(cv);t.userData={c843:[a,b],d843:d};_TELE843[k]=t;return t;}
function ParataBus3D({club,euroWin,avatarId=0,heroNum=10,senzaCorpi=false}){
  /* [7.949 — DIFETTO MIO DELLA 7.948, GIA' SPEDITO E QUI CORRETTO.] La sostituzione che ha aggiunto
     `!senzaCorpi` alle tre cerimonie ha toccato ANCHE questa, che pero' non aveva quel parametro: alla
     partenza della parata `senzaCorpi` era una variabile non dichiarata e la scena LANCIAVA. Il guardiano
     non se n'e' accorto perche' la parata non ne ha uno — vive dietro un titolo vinto, e per vederla
     servirebbe una carriera intera. Ora il parametro c'e', e serve anche alla richiesta del PO: il
     pullman e' l'ultima cerimonia che aveva i CH38. *//* [7.469.0] esposto come `__CPM_PARATA` (test-only, riga sotto la dichiarazione): la parata vive dentro SeasonEndScreen dietro un titolo vinto, quindi per GUARDARLA servirebbe una carriera intera — e «migliora la grafica» non si fa a occhio chiuso. */
  /* [7.424.0 direttiva PO «migliorala e consolidala»] SECONDA STESURA. (1) CONSOLIDATA: il bus non
     viaggia piu' nel mondo (il loop da 80u tagliava la scena ogni ~19s con uno scatto visibile dei
     palazzi) — ora il bus resta in scena e IL MONDO GLI SCORRE INCONTRO con periodo modulare 96
     (palazzi/lampioni/folla ripetono il pattern ogni 96 unita': il wrap e' invisibile per
     costruzione, la corsa e' infinita). (2) SCENOGRAFIA: tre INQUADRATURE di regia che si alternano
     con blend morbido (tre-quarti da telegiornale · laterale bassa in mezzo alla folla · alta da
     dietro con la via che si apre), FUMOGENI nei colori del club dalle ali di folla, BANDIERE che
     sventolano, la scritta CAMPIONI sulla fiancata (CanvasTexture), ruote che girano, sospensioni
     che respirano, coppa con i MANICI. GLB-ON: squadra vera sul tetto (posa ferma + saluto additivo
     7.419); GLB-OFF: omini low-poly. */
  const ref=React.useRef(null);
  React.useEffect(()=>{
    const el=ref.current;if(!el||typeof THREE==="undefined")return;
    const W=()=>el.clientWidth||360,H=()=>el.clientHeight||640;
    let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true});}catch(_e581){return;}renderer.setPixelRatio((typeof window!=='undefined'&&window.__CPM_NO_G547)?Math.min(2,window.devicePixelRatio||1):Math.min(window.devicePixelRatio||1,1.6));renderer.setSize(W(),H());el.appendChild(renderer.domElement);/* [giro 547 · PO-581, dal giro 404] la parata si allinea alle altre scene: costruttore WebGL in try/catch (ritorno pulito senza WebGL) e tetto di nitidezza 1,6 (era 2); rosso __CPM_NO_G547 = tetto 2 come prima */
    const scene=new THREE.Scene();scene.background=new THREE.Color(0x141b30);scene.fog=new THREE.Fog(0x141b30,70,170);
    if(typeof sviluppoColore178==='function')sviluppoColore178(renderer,scene,{luce:LUCE178.parata,nome:'parata'});/* [giro 178 · D6] lo sviluppo del colore della partita *//* [7.453.0] il fondo era quasi nero (0x070a16) e la nebbia mangiava il viale gia' a 55u: la citta' in festa spariva nel buio */
    const cam=new THREE.PerspectiveCamera(52,W()/H(),0.1,400);
    /* [7.453.0 collaudo PO «l'atmosfera/scena è troppo troppo buia»] La via era illuminata da una sola
       direzionale alta e da un ambiente piatto: tutto cio' che non guardava in su restava nero, e la festa
       si perdeva nel buio. Resta una scena NOTTURNA — non si accende il giorno — ma con le luci che una
       via in festa ha davvero: cielo urbano che rimanda il rosa dei lampioni da sopra e il riflesso
       dell'asfalto da sotto, e due lampioni caldi ai lati del viale che staccano il pullman dal fondo. */
    /* [24/09 POC — collaudo PO «il pullman scoperto e' sicuramente da rivedere», proposta approvata] SECONDA VITA DELLA PARATA:
       squadra CGTrader sul tetto (l'eroe davanti alza la coppa), pullman ombreggiato, coriandoli a taglia fissa, facciate con
       finestre accese, ali di tifosi con le sciarpe, regia senza l'inquadratura alta da dietro. Rosso __CPM_NO_PULLMAN23. */
    const _N23=!(typeof window!=='undefined'&&window.__CPM_NO_PULLMAN23);
    /* [giro 705 · PO-909 «Manca il trofeo, l'eroe, i tifosi sono cartonati, il pullman esteticamente decisamente migliorabile, le braccia e le
       mani dei giocatori non si muovono in maniera naturale»; PO-655] MISURATO (sonda misura-705.mjs, corpi accesi): l'eroe stava a quota 0,0
       DENTRO la cassa del pullman (posizione di mondo 0,00 · 0,01 · 0,07 invece di 0 · 5,3 · 5,0). La clip mx-victory porta le tracce
       «root.position/quaternion»: il corpo CGTrader non ha un osso «root», e three.js in quel caso lega la traccia al nodo radice del mixer,
       cioe' al corpo intero, che la clip riportava all'origine. La coppa segue le mani dell'eroe: era sparita con lui. Cosa cambia:
         · mx-victory senza le tracce «root.*»: l'eroe torna sul tetto, davanti, con la coppa alzata;
         · i compagni non tengono piu' la rimessa laterale congelata attorno all'apice (tutti con le braccia sopra la testa, lo stesso gesto):
           ognuno ha un'esultanza vera del pacchetto Rohr che scorre (applausi, pugno al cielo, braccia che ondeggiano, selfie...), con fase e
           passo suoi, poi postura e spalle come in partita;
         · i tifosi dipinti sui pannelli diventano persone: corpi CGTrader leggeri (lod2) in maglia del club o in giacca, due file sui due lati,
           con le clip da tifoso; i pannelli restano solo come ripiego (pacchetto non caricato);
         · il pullman: parapetto del piano scoperto nel colore di contrasto con corrimano d'oro e lo striscione,
           indicatore di linea «CAMPIONI» acceso sul muso, filetti di livrea.
       Rosso window.__CPM_NO_G705 = comportamento di prima. Testimone __CPM_PARATA.g705. Guardiano npm run parata-705. */
    const _g705=!(typeof window!=='undefined'&&window.__CPM_NO_G705)&&_N23;const pannelli705=[],rails705=[],tif705=[];
    const _g838=!(typeof window!=='undefined'&&window.__CPM_NO_G838);/* [giro 838 PO-655] eroe e saluti della parata: vedi la regia (4a inquadratura) e la vita dell'eroe nel ciclo. Rosso __CPM_NO_G838 = parata di prima */
    const FESTA705=['rohr-fist-up-cheering','rohr-standing-clapping','rohr-hands-up-swaying','rohr-pointing-up-cheering','rohr-clap-twice-hand-up','rohr-clapping-hands-up','rohr-standing-selfie'];
    /* [giro 838 PO-655 «il saluto dei giocatori ai tifosi non e' naturale»] MISURATO sulle clip (mani rispetto alla testa, 60 campioni per clip):
       i tre «applausi» (clapping-hands-up, standing-clapping, clapping-and-agree) non battono mai le mani: restano a 16-24 cm l'una
       dall'altra e si muovono meno di 1,5 cm, cioe' mani ferme davanti al viso o al petto per tutta la parata; il «selfie» tiene in
       alto una mano che non regge niente (il pacchetto non ha telefono) e si muove 4 cm. Sul tetto restano solo i saluti che salgono
       sopra la testa e si muovono davvero: braccia su che ondeggiano, pugno, indice al cielo, battuta e mano su, mani alte. */
    const FESTA838=['rohr-fist-up-cheering','rohr-clap-twice-hand-up','rohr-hands-up-swaying','rohr-pointing-up-cheering','rohr-hands-up-looking-up'];
    const TIFO705=['rohr-standing-clapping','rohr-fist-up-cheering','rohr-hands-up-swaying','rohr-clapping-hands-up','rohr-clap-twice-hand-up','rohr-pointing-up-cheering','rohr-hands-up-looking-up','rohr-swaying-arms','rohr-standing-selfie'];
    scene.add(new THREE.AmbientLight(0xffffff,_N23?0.42:0.78));
    scene.add(new THREE.HemisphereLight(0xffd9b0,0x2a3350,_N23?0.7:0.55));
    if(_N23){const _key=new THREE.DirectionalLight(0xffe6c4,0.9);_key.position.set(26,14,18);scene.add(_key);}/* luce di taglio: la fiancata ha un lato in luce e uno in ombra, il giallo pieno diventa un volume */
    const dl=new THREE.DirectionalLight(0xfff2d0,1.05);dl.position.set(20,40,10);scene.add(dl);
    for(const _lx of [-16,16]){const _pt=new THREE.PointLight(0xffc98a,0.85,60,2);_pt.position.set(_lx,11,6);scene.add(_pt);}
    const homeHex=(club&&club.c)||"#dc2626",awayHex=(club&&club.c2)||"#ffffff";
    const R=(n)=>{let x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x);};
    const PERIOD=96,SPEED=4.6;
    /* la via: asfalto con strisce, marciapiedi */
    const road=new THREE.Mesh(new THREE.PlaneGeometry(24,340),new THREE.MeshLambertMaterial({color:0x23262e}));road.rotation.x=-Math.PI/2;scene.add(road);
    for(const side of [-1,1]){const sw=new THREE.Mesh(new THREE.BoxGeometry(6,0.25,340),new THREE.MeshLambertMaterial({color:0x2e323c}));sw.position.set(side*15,0.12,0);scene.add(sw);}
    /* [7.469.0 collaudo PO «migliora anche la grafica»] LA VIA ERA UN PIANO GRIGIO E BASTA: nessun
       cordolo, nessuna segnaletica, nessuno stacco fra carreggiata e marciapiede — a schermo il corteo
       sfilava dentro un vuoto grigio, e tutto il colore stava nei coriandoli. Tre aggiunte, tutte
       geometria piatta e senza costo per frame (statiche o dentro `worldGrp`, che gia' scorre):
       il CORDOLO che separa marciapiede e strada, la STRISCIA di mezzeria tratteggiata — che e' anche
       cio' che rende LEGGIBILE il movimento, perche' il moto si vede se qualcosa lo misura — e la
       BANDA CHIARA a bordo carreggiata. */
    for(const side of [-1,1]){
      const kerb=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.42,340),new THREE.MeshLambertMaterial({color:0x4a505e}));
      kerb.position.set(side*12.15,0.21,0);scene.add(kerb);
      const edge=new THREE.Mesh(new THREE.BoxGeometry(0.26,0.02,340),new THREE.MeshLambertMaterial({color:0xcdd3dd}));
      edge.position.set(side*11.5,0.03,0);scene.add(edge);}
    /* [24/09 POC] facciate con finestre: una tela sola (finestre accese/spente, calde e fredde), ripetuta secondo la taglia del palazzo */
    let _facTex23=null;
    const _facciata23=(w,h)=>{try{if(!_facTex23){const cv=document.createElement('canvas');cv.width=128;cv.height=256;const g=cv.getContext('2d');g.fillStyle='#161b28';g.fillRect(0,0,128,256);
        for(let yy=0;yy<16;yy++)for(let xx=0;xx<8;xx++){const r=R(yy*17+xx*5+3);g.fillStyle=r<0.42?'#ffd98a':(r<0.55?'#bcd4ff':'#222a3a');g.fillRect(xx*16+4,yy*16+4,8,9);}
        _facTex23=new THREE.CanvasTexture(cv);_facTex23.wrapS=_facTex23.wrapT=THREE.RepeatWrapping;}
      const t=_facTex23.clone();t.needsUpdate=true;t.repeat.set(Math.max(1,Math.round(w/6)),Math.max(1,Math.round(h/8)));
      return new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0.55,color:0x8a8f9c});}catch(_e){return new THREE.MeshLambertMaterial({color:0x141824});}};
    /* IL MONDO CHE SCORRE: palazzi, lampioni, bandiere, folla — pattern modulare (periodo 96) */
    const worldGrp=new THREE.Group();scene.add(worldGrp);
    /* [giro 843 · PO-1077 «le bandiere sui pali sembrano cartelli vuoti»] le tele erano a tinta unita (un colore per bandiera): ora ogni
       tela porta i DUE colori del club in uno di quattro disegni procedurali (mezzi verticali · tre bande · diagonale · fascia con bordo),
       nessun asset e nessuno stemma. Rosso window.__CPM_NO_G843 (tinta unita di prima). */
    const _G843=!(typeof window!=='undefined'&&window.__CPM_NO_G843);
    /* [7.469.0] MEZZERIA TRATTEGGIATA dentro `worldGrp`: scorre con la via, quindi e' il riferimento che
       rende visibile la marcia — e senza un riferimento «a marcia indietro» non si vedrebbe nemmeno. */
    {const _dm=new THREE.MeshLambertMaterial({color:0xe8e2c8});
     for(let z=-PERIOD;z<PERIOD*2;z+=8){const d=new THREE.Mesh(new THREE.BoxGeometry(0.32,0.02,3.6),_dm);d.position.set(0,0.03,z);worldGrp.add(d);}}
    for(const side of [-1,1]){for(let rep=-2;rep<=2;rep++){for(let i=0;i<4;i++){
      const h=10+R(i*3+side)*15,w=9+R(i*7+side)*5,z=rep*PERIOD+i*24-36;
      const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,15),_N23?_facciata23(w,h):new THREE.MeshLambertMaterial({color:0x141824}));
      b.position.set(side*(27+R(i*11+side)*5),h/2,z);worldGrp.add(b);
      const wn=8+((R(i*13+side)*8)|0),wp=new Float32Array(wn*3);
      for(let k=0;k<wn;k++){wp[k*3]=side*(27+R(i*11+side)*5)-side*(w/2+0.06);wp[k*3+1]=1.5+R(k*3+i)*(h-2.5);wp[k*3+2]=z+(R(k*7+i)-0.5)*12;}
      const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.BufferAttribute(wp,3));
      if(!_N23)worldGrp.add(new THREE.Points(wg,new THREE.PointsMaterial({color:0xffe9a8,size:0.55,sizeAttenuation:true})));
      /* lampione per blocco */
      const lp=new THREE.Group();
      const palo=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.12,6.4,8),new THREE.MeshLambertMaterial({color:0x3a3f4c}));palo.position.y=3.2;lp.add(palo);
      const luce=new THREE.Mesh(new THREE.SphereGeometry(0.3,10,8),new THREE.MeshLambertMaterial({color:0xffe9a8,emissive:0xd9b45a}));luce.position.y=6.4;lp.add(luce);
      lp.position.set(side*13.6,0,z+8);worldGrp.add(lp);
      /* bandiera del club che sventola */
      const fg=new THREE.Group();
      const fpalo=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.08,4.6,7),new THREE.MeshLambertMaterial({color:0x4a4f5c}));fpalo.position.y=2.3;fg.add(fpalo);
      const tela=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.1),_G843?new THREE.MeshLambertMaterial({map:telaBandiera843(homeHex,awayHex,(i+(side>0?2:0)+rep*3+12)%4),side:THREE.DoubleSide}):new THREE.MeshLambertMaterial({color:new THREE.Color(i%2===0?homeHex:awayHex),side:THREE.DoubleSide}));
      if(_G843)tela.userData.d843=(i+(side>0?2:0)+rep*3+12)%4;
      tela.position.set(0.98,4.0,0);fg.add(tela);fg._tela=tela;
      fg.position.set(side*11.6,0,z-4);worldGrp.add(fg);}}}
    const flags=[];worldGrp.traverse(o=>{if(o._tela)flags.push(o);});
    /* due ali di FOLLA (geometria lunga 2 periodi, wrap via worldGrp) */
    const crowds=[];
    for(const side of [-1,1]){const n=1100,cp=new Float32Array(n*3),base=new Float32Array(n),col=new Float32Array(n*3);
      const c1=new THREE.Color(homeHex),c2=new THREE.Color(awayHex);
      for(let i=0;i<n;i++){cp[i*3]=side*(9.8+R(i*2+side)*3.4);base[i]=0.8+R(i*5)*0.9;cp[i*3+1]=base[i];cp[i*3+2]=-PERIOD*2+R(i*9+side)*PERIOD*4;
        const c=R(i*4)<0.55?c1:(R(i*6)<0.5?c2:new THREE.Color(0xf1e8d8));col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(cp,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
      if(!_N23){worldGrp.add(new THREE.Points(g,new THREE.PointsMaterial({vertexColors:true,size:1.05,sizeAttenuation:true})));crowds.push({g,cp,base,n});}}
    /* [24/09 POC] LA GENTE: persone vere al posto dei punti — corpo, testa e, per quattro su dieci, la SCIARPA alzata nei colori del
       club. Tre InstancedMesh per lato (6 disegni in tutto); il saltello gira a turno su un quarto della folla per fotogramma. */
    const folla23=[];
    /* [24/09 POC — collaudo PO «dalle scene togli i birilli lego»] i tifosi a cilindro+sfera della 7.982 leggevano come
       birilli: al loro posto una FOLLA DIPINTA (teste e spalle nei colori del club, sciarpe alzate) su due pannelli lungo i
       marciapiedi, che scorrono con la via. Nessuna figura 3D. Testimone __CPM_FOLLA23="dipinta"; i birilli tornano
       solo col rosso __CPM_BIRILLI23. */
    if(_N23&&!(typeof window!=='undefined'&&window.__CPM_BIRILLI23)){try{
      const cv=document.createElement('canvas');cv.width=1024;cv.height=160;const g2=cv.getContext('2d');
      const grd=g2.createLinearGradient(0,0,0,160);grd.addColorStop(0,'#1a2032');grd.addColorStop(1,'#0e121c');g2.fillStyle=grd;g2.fillRect(0,0,1024,160);
      const cols=[homeHex,homeHex,awayHex,'#e9e2d4'],sk=['#f0c8a0','#e8b890','#c8956a','#a9743f','#7c4a1e','#f5d2b3'];
      for(let row=0;row<3;row++){const yb=62+row*36,sc=0.8+row*0.14;
        for(let i=0;i<46;i++){const x=(i*22.4+(row%2)*11+R(i*7+row)*6)%1024,hy=yb-R(i*3+row*5)*6;
          g2.fillStyle=cols[Math.floor(R(i*11+row)*cols.length)];g2.beginPath();g2.ellipse(x,hy+18*sc,11*sc,14*sc,0,Math.PI,0);g2.fill();g2.fillRect(x-11*sc,hy+18*sc,22*sc,30);
          g2.fillStyle=sk[(i+row)%sk.length];g2.beginPath();g2.arc(x,hy+4*sc,6.5*sc,0,Math.PI*2);g2.fill();
          if(R(i*13+row*3)<0.3){g2.fillStyle=(i%2)?homeHex:awayHex;g2.fillRect(x-16*sc,hy-14*sc,32*sc,5*sc);}}}
      const tx=new THREE.CanvasTexture(cv);tx.wrapS=THREE.RepeatWrapping;tx.repeat.set(14,1);
      /* [giro 47 · PO-137] MISURATO nel censimento (412 px, quattro tagli): di notte il pannello alto 2,6 con emissivo 0,35 si leggeva
         come una striscia scura in fondo alla via — la parata sembrava passare in una strada VUOTA. Piu' alto (3,4) e acceso (0,75),
         un passo piu' vicino al marciapiede. Rosso __CPM_NO_FOLLA137. */
      const _f137=!(typeof window!=='undefined'&&window.__CPM_NO_FOLLA137);
      for(const side of [-1,1]){const pn=new THREE.Mesh(new THREE.PlaneGeometry(PERIOD*4,_f137?3.4:2.6),new THREE.MeshLambertMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:_f137?0.75:0.35,side:THREE.DoubleSide}));
        pn.position.set(side*(_f137?11.3:11.9),_f137?1.7:1.3,0);if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST){try{window.__CPM_FOLLA137={h:_f137?3.4:2.6,luce:pn.material.emissiveIntensity};}catch(_e){}}pn.rotation.y=side<0?Math.PI/2:-Math.PI/2;worldGrp.add(pn);pannelli705.push(pn);}
      try{window.__CPM_FOLLA23="dipinta";}catch(_e){}
    }catch(_eF){}}
    /* [giro 833 · PO-533 «Le sagome dei tifosi sono terribili e non standard come quelli della partita o presentazione»] MISURATO su main
       (misura-833.mjs, 412x915, corpi accesi): i pannelli dipinti non si vedono piu' (il giro 705 li nasconde quando arrivano i 72 corpi
       CGTrader), ma oltre quei 72 il marciapiede e' VUOTO: due file da 36 su 96 u di via, uno ogni 2,7 u, e dietro di loro nulla fino ai
       palazzi. LA FOLLA DELLA PARTITA ai lati del viale: stessi posti (makeCrowdTex, soli tifosi di casa come la serata, giro 314), stesse
       figure e stesso shader (buildFolla129, forma 3d/sagome da formaFolla499 come in partita), su una banchina leggermente in salita
       dietro i 72 corpi (destra x 14,4 -> 19,4, sei file; sinistra x 18,4 -> 21, tre file, dietro la camera dal marciapiede), lunga quanto serve a coprire il quadro con la via che scorre (dentro worldGrp). Tutti
       in piedi, a tifo acceso (uGs +1, eccitazione che ondeggia): saltano e alzano le braccia. I pannelli dipinti non tornano piu' nemmeno
       come ripiego. Rosso window.__CPM_NO_G833 = la via di prima. Testimone __CPM_PARATA.g833. Guardiano npm run parata-833. */
    const folla833=[];let g833=null;
    if(_g705&&!(typeof window!=='undefined'&&window.__CPM_NO_G833)&&typeof buildFolla129==='function'&&typeof makeCrowdTex==='function'){try{
      const _fo=(typeof formaFolla499==='function')?formaFolla499().forma:'sagome',LEN=200,ZC=-60,RISE=0.9;
      const _pl=[];
      for(const side of [-1,1]){/* sinistra: la camera dal marciapiede (giro 705) sta a x -17,5, la folla comincia dietro di lei; destra: dal bordo del marciapiede. Fino ai palazzi (facciate da ~20,5) */
        const X0=side<0?18.4:14.4,DEP=side<0?2.6:5.0;
        const ob=makeCrowdTex({key:'parata833'+(side<0?'S':'D'),homeHex,awayHex,width:LEN,isMobile:W()<700,soloCasa314:true,seedKey:'parata833_'+((club&&club.id)||'x')+'_'+side,
          f129:{dens:'vera',forma:_fo},fill:0.92,intensity:0.95,isAway:false,rowsMul:0.4,passion:0.9,meteo23:'',
          sector:{seated:0,team:0.72,scarves:0.55,flags:0.10,heat:1}});
        if(ob&&ob.tex)try{ob.tex.dispose();}catch(_e){}
        const pm=new THREE.Mesh(new THREE.PlaneGeometry(LEN,Math.hypot(DEP,RISE*DEP/5)),new THREE.MeshLambertMaterial({color:0x2a2e38}));/* la banchina su cui stanno: oltre il marciapiede non c'era terra */
        /* piano col +Y locale che va VIA dalla strada e sale appena: la fila 0 (davanti) sta sul bordo del marciapiede */
        pm.rotation.order='YXZ';pm.rotation.y=side<0?Math.PI/2:-Math.PI/2;pm.rotation.x=-(Math.PI/2-Math.atan2(RISE,5));
        pm.position.set(side*(X0+DEP/2),0.25+RISE*DEP/5/2,ZC);scene.add(pm);pm.updateMatrixWorld(true);
        _pl.push({mesh:pm,obj:ob,band:'full',W:LEN,L:Math.hypot(DEP,RISE*DEP/5)});}
      const fr=buildFolla129(scene,_pl,{dens:'vera',forma:_fo,isMobile:W()<700,meteo:'',capacity:null,fill:0.92,awayFill:0});
      _pl.forEach(P=>{scene.remove(P.mesh);worldGrp.add(P.mesh);});
      if(fr&&fr.mesh){scene.remove(fr.mesh);worldGrp.add(fr.mesh);fr.U.uGs.value=1;fr.U.uEx.value=0.6;
        /* i colori della folla (byte sRGB) lo shader li usa come lineari: sotto la luce x4 della parata (LUCE178.parata) il rosso del club
           usciva salmone. Si riportano in lineare (pow 2,2) nel frammento, poi il fattore K_FOLLA833 (rapporto 833) */
                /* nessun tifoso attaccato all'obiettivo: chi passa a meno di 5,5 u dalla camera si rimpicciolisce e sotto 3,5 sparisce (misurato:
           con la folla a x 14,2 su entrambi i lati la camera dal marciapiede ne aveva corpi low-poly alti mezzo quadro; nasconderli fino a
           18-30 u lasciava nani a meta' strada e la via di nuovo vuota, quindi la sinistra sta dietro la camera e qui resta solo un margine).
           La posizione della camera si ricava da viewMatrix: three r128 non passa cameraPosition ai materiali Lambert*/
        try{const m=fr.mat;if(m){const pv=m.onBeforeCompile;m.onBeforeCompile=(sh,rr)=>{if(pv)pv(sh,rr);
          sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>','{vec4 w833=modelMatrix*instanceMatrix*vec4(0.0,0.0,0.0,1.0);transformed*=smoothstep('+R833[0].toFixed(1)+','+R833[1].toFixed(1)+',distance(w833.xyz,-transpose(mat3(viewMatrix))*viewMatrix[3].xyz));}\n#include <project_vertex>');
            sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=pow(max(diffuseColor.rgb,vec3(0.0)),vec3(2.2))*'+K_FOLLA833.toFixed(3)+';\n#include <color_fragment>');};
          const ck=m.customProgramCacheKey;m.customProgramCacheKey=()=>(ck?ck():'')+'-833';m.needsUpdate=true;}}catch(_e){}
        folla833.push(fr);pannelli705.forEach(p=>{p.visible=false;});}
      g833={pronta:true,forma:fr&&fr.info?fr.info.forma:null,tifosi:fr&&fr.info?fr.info.n:0};
    }catch(_e833){try{if(typeof window!=='undefined')window.__CPM_F833_ERR=String(_e833&&_e833.message||_e833);}catch(_e){}g833={pronta:true,errore:true,tifosi:0};}}
    if(_N23&&(typeof window!=='undefined'&&window.__CPM_BIRILLI23))for(const side of [-1,1]){const n=420,c1=new THREE.Color(homeHex),c2=new THREE.Color(awayHex),cw=new THREE.Color(0xf1e8d8);
      const _sk=[0xf0c8a0,0xe8b890,0xc8956a,0xa9743f,0x7c4a1e,0xf5d2b3].map(x=>new THREE.Color(x));
      const bodyM=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.26,0.32,1.15,10),new THREE.MeshLambertMaterial({color:0xffffff}),n);
      const headM=new THREE.InstancedMesh(new THREE.SphereGeometry(0.2,8,6),new THREE.MeshLambertMaterial({color:0xffffff}),n);
      const scarfM=new THREE.InstancedMesh(new THREE.BoxGeometry(1.05,0.2,0.05),new THREE.MeshLambertMaterial({color:0xffffff}),n);
      const P=[],o=new THREE.Object3D();
      for(let i=0;i<n;i++){const x=side*(10.4+R(i*2+side*7)*3.6),z=-PERIOD*2+((i+R(i*9+side)*0.8)/n)*PERIOD*4,h=0.95+R(i*5+1)*0.35,sc=R(i*13+side)<0.4;
        P.push({x,z,h,sc,ph:R(i*3+side)*6.28});
        bodyM.setColorAt(i,R(i*4)<0.6?c1:(R(i*6)<0.5?c2:cw));headM.setColorAt(i,_sk[i%_sk.length]);scarfM.setColorAt(i,(i%2)?c1:c2);
        o.position.set(x,h*0.55+0.25,z);o.scale.set(1,h,1);o.rotation.set(0,0,0);o.updateMatrix();bodyM.setMatrixAt(i,o.matrix);
        o.position.set(x,h*1.15+0.45,z);o.scale.set(1,1,1);o.updateMatrix();headM.setMatrixAt(i,o.matrix);
        o.position.set(x,sc?h*1.15+1.05:-50,z);o.rotation.set(0,Math.PI/2,0);o.updateMatrix();scarfM.setMatrixAt(i,o.matrix);o.rotation.set(0,0,0);}
      [bodyM,headM,scarfM].forEach(m=>{m.frustumCulled=false;if(m.instanceColor)m.instanceColor.needsUpdate=true;worldGrp.add(m);});
      folla23.push({bodyM,headM,scarfM,P,n,o});}
    /* FUMOGENI nei colori del club (4 pennacchi che salgono dalle ali) */
    const smokes=[];
    for(let si=0;si<4;si++){const n=90,sp=new Float32Array(n*3),sv=[];
      const sx=(si%2===0?-1:1)*11.5,sz=-30+si*22;
      for(let i=0;i<n;i++){sp[i*3]=sx+(Math.random()-0.5)*1.2;sp[i*3+1]=Math.random()*7;sp[i*3+2]=sz+(Math.random()-0.5)*1.2;sv.push(0.8+Math.random()*1.4);}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(sp,3));
      const m=new THREE.PointsMaterial({color:new THREE.Color(si%2===0?homeHex:awayHex).lerp(new THREE.Color(0xffffff),0.35),size:1.5,transparent:true,opacity:0.5,depthWrite:false});
      const pts=new THREE.Points(g,m);worldGrp.add(pts);smokes.push({g,sp,sv,n,sx,sz});}
    /* IL PULLMAN SCOPERTO (fermo in scena: il mondo gli scorre incontro) */
    const bus=new THREE.Group();
    /* [giro 192 · PO-407 «colore sbiadito del pullman»] MISURATO (cerimonie-192 D, pixel della fiancata, FC Merseyside #dc2626): saturazione
       0,57 contro 0,83 del colore del club, luminosita' 1,0 (bruciata), tono spostato di 18° verso l'arancio. La causa e' l'ESPOSIZIONE: la
       parata moltiplica le luci per 4 (LUCE178.parata, tarato sulla luminanza MEDIA della scena notturna) e la livrea piena, la superficie
       piu' grande e piu' illuminata, finisce oltre il bianco dove ACES la sbianca. La livrea si scrive gia' in lineare e scalata (k=_LIV192)
       per la luce che riceve: il colore resta quello del club, la scena resta luminosa. Rosso __CPM_NO_G192D. */
    const _g192d=!(typeof window!=='undefined'&&window.__CPM_NO_G192D),_LIV192=(typeof window!=='undefined'&&typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&window.__CPM_LIV192)?+window.__CPM_LIV192:0.3;
    const _liv192=(m,mul)=>{if(!_g192d||!m||!m.color)return m;m.color=new THREE.Color(homeHex).convertSRGBToLinear().multiplyScalar(_LIV192*(mul||1));if(m.userData)m.userData._c178=m.color.getHex();if('metalness' in m)m.metalness=0;return m;};
    const body=new THREE.Mesh(new THREE.BoxGeometry(6.4,4.6,16),_N23?new THREE.MeshStandardMaterial({color:new THREE.Color(homeHex),roughness:0.42,metalness:0.18}):new THREE.MeshLambertMaterial({color:new THREE.Color(homeHex)}));body.position.y=3.1;bus.add(body);_liv192(body.material);
    if(_N23){const _low=new THREE.Mesh(new THREE.BoxGeometry(6.44,1.5,16.04),new THREE.MeshStandardMaterial({color:new THREE.Color(homeHex).multiplyScalar(0.55),roughness:0.5,metalness:0.2}));_liv192(_low.material,0.55*0.55);_low.position.y=1.55;bus.add(_low);}/* fascia bassa scura: la livrea ha un disegno, non una tinta sola */
    const band=new THREE.Mesh(new THREE.BoxGeometry(6.45,1.1,16.05),new THREE.MeshLambertMaterial({color:0x1c2230}));band.position.y=3.4;bus.add(band);
    /* [7.429.0 collaudo PO «pullman scoperto che sembra uno scatolo di scarpe»] IL MUSETTO E I DETTAGLI:
       parabrezza inclinato, mascherina e fari a prua, paraurti, MONTANTI sulla fascia finestrini (la
       banda scura da sola leggeva come una riga di vernice), specchietti, minigonna nel secondo colore
       del club, coprimozzi. Tutta geometria lambert low-poly: nessun costo percettibile. */
    try{
      const _glass=new THREE.MeshLambertMaterial({color:0x2a3646,emissive:0x0e1622});
      const _ws=new THREE.Mesh(new THREE.PlaneGeometry(5.6,2.1),_glass);_ws.position.set(0,3.6,8.03);_ws.rotation.x=-0.16;bus.add(_ws);
      const _rw=new THREE.Mesh(new THREE.PlaneGeometry(5.6,1.8),_glass);_rw.position.set(0,3.7,-8.03);_rw.rotation.y=Math.PI;bus.add(_rw);
      const _mask=new THREE.Mesh(new THREE.BoxGeometry(6.0,1.0,0.12),new THREE.MeshLambertMaterial({color:0x1a1f2a}));_mask.position.set(0,1.75,8.02);bus.add(_mask);
      for(const _hx of [-2.2,2.2]){const _hl=new THREE.Mesh(new THREE.BoxGeometry(0.9,0.38,0.1),new THREE.MeshLambertMaterial({color:0xfff4c8,emissive:0xd9c26a}));_hl.position.set(_hx,1.75,8.09);bus.add(_hl);}
      const _bum=new THREE.Mesh(new THREE.BoxGeometry(6.5,0.5,0.3),new THREE.MeshLambertMaterial({color:0x11151d}));_bum.position.set(0,1.1,8.05);bus.add(_bum);
      const _bum2=_bum.clone();_bum2.position.z=-8.05;bus.add(_bum2);
      for(let _pi=0;_pi<5;_pi++){for(const _sx of [-3.24,3.24]){const _pl2=new THREE.Mesh(new THREE.BoxGeometry(0.02,1.14,0.22),_liv192(new THREE.MeshLambertMaterial({color:new THREE.Color(homeHex)})));_pl2.position.set(_sx,3.4,-6.4+_pi*3.2);bus.add(_pl2);}}
      for(const _sx of [-3.3,3.3]){const _mir=new THREE.Mesh(new THREE.BoxGeometry(0.14,0.5,0.3),new THREE.MeshLambertMaterial({color:0x1a1f2a}));_mir.position.set(_sx,4.3,7.6);bus.add(_mir);}
      const _skirt=new THREE.Mesh(new THREE.BoxGeometry(6.5,0.35,16.1),new THREE.MeshLambertMaterial({color:new THREE.Color(awayHex)}));_skirt.position.y=0.95;bus.add(_skirt);
    }catch(_e429p){}
    /* la scritta CAMPIONI sulla fiancata (CanvasTexture, lato camera) */
    /* [7.453.0 collaudo PO «la scritta non si vede bene»] DUE guasti indipendenti, entrambi aritmetici.
       (a) «CAMPIONI D'EUROPA» a 62px non entra in una tela da 512: veniva TAGLIATA ai due lati. Ora il
       corpo si adatta alla tela invece che sperare che ci stia, su una tela doppia per non impastare.
       (b) Il testo era scritto coi COLORI SOCIALI su fondo bianco: un club che gioca in bianco — il CF
       Madrid — scriveva bianco su bianco, contrasto 1:1, scritta inesistente. Ora il fondo lo decide la
       luminosita' della maglia (chiara ⇒ fondo scuro), con un filetto di contorno nel secondo colore
       perche' la fiancata si legga anche di sbieco e a distanza. */
    try{const cv=document.createElement('canvas');cv.width=1024;cv.height=192;const cx=cv.getContext('2d');
      const _txt453=euroWin?'CAMPIONI D\'EUROPA':'CAMPIONI';
      const _lum453=(h)=>{try{const v=String(h).replace('#','');return (parseInt(v.slice(0,2),16)*0.2126+parseInt(v.slice(2,4),16)*0.7152+parseInt(v.slice(4,6),16)*0.0722)/255;}catch(_e){return 0.5;}};
      const _chiara=_lum453(homeHex)>0.6;
      cx.fillStyle=_chiara?'#12151c':'#ffffff';cx.fillRect(0,0,1024,192);
      /* [7.474.0 collaudo PO «la scritta strasborda»] la scritta stava dentro la TELA (944 di 1024) ma
         riempiva tutta la fiancata: nell'inquadratura laterale ravvicinata, che e' quella dello
         screenshot, il pannello e' piu' largo del quadro e la scritta finisce tagliata. Una livrea vera
         ha margini — il testo occupa il 70% del pannello, non il 92 — e il corpo di partenza scende di
         conseguenza. */
      let _fs453=96;cx.font='bold '+_fs453+'px sans-serif';
      while(cx.measureText(_txt453).width>716&&_fs453>34){_fs453-=4;cx.font='bold '+_fs453+'px sans-serif';}/* il corpo si adatta: la scritta resta dentro il pannello, coi suoi margini */
      cx.textAlign='center';cx.textBaseline='middle';
      cx.lineJoin='round';cx.lineWidth=Math.max(4,_fs453*0.09);cx.strokeStyle=_chiara?'#ffffff':(awayHex||'#ffffff');cx.strokeText(_txt453,512,100);
      cx.fillStyle=homeHex;cx.fillText(_txt453,512,100);
      const tx=new THREE.CanvasTexture(cv);
      const strip=new THREE.Mesh(new THREE.PlaneGeometry(13,1.6),new THREE.MeshBasicMaterial({map:tx}));
      strip.position.set(3.24,2.0,0);strip.rotation.y=Math.PI/2;bus.add(strip);}catch(_e){}
    const wheels=[];
    for(const [wx,wz] of [[-2.9,-5.6],[2.9,-5.6],[-2.9,5.6],[2.9,5.6]]){const wh=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.05,0.8,18),new THREE.MeshLambertMaterial({color:0x0c0e14}));wh.rotation.z=Math.PI/2;wh.position.set(wx,1.05,wz);bus.add(wh);wheels.push(wh);
      const hub=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,0.84,14),new THREE.MeshLambertMaterial({color:0x9aa2ae}));wh.add(hub);}/* [7.429.0] coprimozzo (gira col cerchione) */
    for(const rz of [-7.9,7.9]){const rail=new THREE.Mesh(new THREE.BoxGeometry(6.4,0.5,0.18),new THREE.MeshLambertMaterial({color:0xe8e8e8}));rail.position.set(0,5.6,rz);bus.add(rail);rails705.push(rail);}
    for(const rx of [-3.1,3.1]){const rail=new THREE.Mesh(new THREE.BoxGeometry(0.18,0.5,16),new THREE.MeshLambertMaterial({color:0xe8e8e8}));rail.position.set(rx,5.6,0);bus.add(rail);rails705.push(rail);}
    if(_g705){try{/* [giro 705] IL PULLMAN SCOPERTO. Era una scatola: una fascia di finestrini, la livrea piena e quattro sbarre bianche
         sul tetto (per un club che gioca in bianco, tutto bianco). Ora: parapetto del piano scoperto
         nel colore di contrasto con corrimano d'oro (le gambe dei giocatori stanno dietro, come su un pullman vero), lo striscione sul parapetto,
         l'indicatore di linea acceso sul muso, filetti di livrea. Il colore di contrasto: il secondo colore del club, o un blu notte se anche
         quello e' chiaro. Scritto in lineare e scalato come la livrea (giro 192): la luce della parata e' x4. */
      const _lum705=(h)=>{try{const v=String(h).replace('#','');return (parseInt(v.slice(0,2),16)*0.2126+parseInt(v.slice(2,4),16)*0.7152+parseInt(v.slice(4,6),16)*0.0722)/255;}catch(_e){return 0.5;}};
      const acc705=(_lum705(homeHex)>0.6)?((_lum705(awayHex)>0.6)?'#1d2a4a':awayHex):((_lum705(awayHex)<0.25)?'#f2f2f2':awayHex);
      const _lin705=(hex,k)=>new THREE.Color(hex).convertSRGBToLinear().multiplyScalar(k);
      const mAcc=new THREE.MeshStandardMaterial({color:_lin705(acc705,0.42),roughness:0.45,metalness:0});
      const mOro=new THREE.MeshStandardMaterial({color:_lin705('#ffcf4a',0.55),emissive:new THREE.Color(0x6a4a08),roughness:0.3,metalness:0});
            rails705.forEach(r=>{r.visible=false;});
      /* la fascia alta della fiancata (y 4-5,4) resta nel colore del club: e' la livrea che il giro 192 ha misurato (cerimonie-192 D).
         Un secondo piano di finestrini li' la copriva: provato e tolto. Il piano di sopra e' quello scoperto, col parapetto. */
      for(const _y of [2.92,5.12]){const f=new THREE.Mesh(new THREE.BoxGeometry(6.48,0.12,16.08),mAcc);f.position.y=_y;bus.add(f);}
      /* parapetto: quattro pareti basse e il corrimano */
      const PH=0.95,PY=5.4+PH/2;
      for(const _sx of [-3.13,3.13]){const w=new THREE.Mesh(new THREE.BoxGeometry(0.14,PH,16),mAcc);w.position.set(_sx,PY,0);bus.add(w);
        const h=new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.075,16,8),mOro);h.rotation.x=Math.PI/2;h.position.set(_sx,5.4+PH+0.04,0);bus.add(h);}
      for(const _z of [-7.93,7.93]){const w=new THREE.Mesh(new THREE.BoxGeometry(6.4,PH,0.14),mAcc);w.position.set(0,PY,_z);bus.add(w);
        const h=new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.075,6.4,8),mOro);h.rotation.z=Math.PI/2;h.position.set(0,5.4+PH+0.04,_z);bus.add(h);}
      /* lo striscione sul parapetto (davanti e sul fianco della camera) e l'indicatore di linea acceso sul muso */
      const tela705=(txt,fondo,col,w,h,lum)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.fillStyle=fondo;g.fillRect(0,0,w,h);
        let fs=Math.floor(h*0.62);g.font='bold '+fs+'px sans-serif';while(g.measureText(txt).width>w*0.86&&fs>10){fs-=2;g.font='bold '+fs+'px sans-serif';}
        g.textAlign='center';g.textBaseline='middle';if(lum){g.shadowColor=col;g.shadowBlur=h*0.12;}g.fillStyle=col;g.fillText(txt,w/2,h/2+2);const t=new THREE.CanvasTexture(cv);return t;};
      const _txt705=euroWin?'CAMPIONI D\'EUROPA':'CAMPIONI';
      const ban=tela705('★ '+_txt705+' ★','#ffffff',homeHex==='#ffffff'||_lum705(homeHex)>0.6?acc705:homeHex,1024,128,false);
      for(const [px,pz,ry,len] of [[0,8.02,0,5.6],[3.21,0,Math.PI/2,11],[0,-8.02,Math.PI,5.6]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(len,0.62),new THREE.MeshBasicMaterial({map:ban}));p.position.set(px,5.4+PH*0.52,pz);p.rotation.y=ry;bus.add(p);}
      const ind=new THREE.Mesh(new THREE.PlaneGeometry(4.2,0.55),new THREE.MeshBasicMaterial({map:tela705(_txt705,'#0b0d12','#ffb020',512,64,true)}));ind.position.set(0,4.62,8.045);bus.add(ind);
      try{if(typeof window!=='undefined')window.__CPM_BUS705={parapetto:true,indicatore:true,acc:acc705};}catch(_e){}
    }catch(_e705b){}}
    scene.add(bus);
    /* [7.429.0 collaudo PO «sul pullman c'e' un trofeo che gira ma non e' lo scudetto vinto»] IL TROFEO
       A PRUA E' QUELLO DELLA COMPETIZIONE: prima girava sempre la coppetta generica. Scudetto = il
       PIATTO d'oro con bordo e fregio (lo stesso vocabolario della cerimonia 7.425), leggermente
       inclinato verso la camera perche' il disco si legga; Champions = la coppa GRANDE dalle orecchie
       larghe. Scala raddoppiata: da lontano la coppetta era un puntino giallo. */
    /* [7.453.0 collaudo PO «la coppa è disegnata male ed è enorme»] Nel 7.429 la scala fu RADDOPPIATA
       perche' da lontano il trofeo era un puntino giallo: la cura e' diventata il sintomo — accanto a
       uomini alti 1,84 il gruppo arrivava a ~1,4 unita', cioe' tre quarti di una persona, mentre un
       trofeo vero sta sotto il mezzo busto. Ora la proporzione e' quella giusta (_TSC453) e la
       leggibilita' a distanza la da' la LUCE, non la mole: oro piu' acceso e una lampada calda
       agganciata al trofeo, che a prua del pullman lo fa brillare invece di ingigantirlo. */
    const _TSC453=0.62;
    const gold=new THREE.MeshLambertMaterial({color:0xffdf6b,emissive:0xb98a14});
    const cup=new THREE.Group();
    const cped=new THREE.Mesh(new THREE.BoxGeometry(1.15,0.4,1.15),new THREE.MeshLambertMaterial({color:0x2a2f3a}));cup.add(cped);
    const _spin429=new THREE.Group();_spin429.position.y=0.2;cup.add(_spin429);cup._spin429=_spin429;
    if(euroWin){
      const cb=new THREE.Mesh(new THREE.CylinderGeometry(0.24,0.4,0.75,14),gold);cb.position.y=0.6;_spin429.add(cb);
      const cs=new THREE.Mesh(new THREE.SphereGeometry(0.38,14,10),gold);cs.position.y=1.2;cs.userData.corpoAlz=0.38;_spin429.add(cs);
      /* [7.474.0] la coppa della parata e' quella dello screenshot del PO: gli attacchi stavano a 0,62 mentre la sfera, a quelle quote, e' larga 0,15-0,29 — fino a 0,47u di aria fra manico e coppa. Con centro a 0,277 e raggio 0,26 sul piano della sfera (y=1,20) gli estremi dell'arco cadono ESATTAMENTE sulla superficie: sqrt(0,38^2 - 0,26^2) = 0,277. */
      for(const hx of [-0.277,0.277]){const hd=new THREE.Mesh(new THREE.TorusGeometry(0.26,0.055,10,16,Math.PI),gold);hd.position.set(hx,1.20,0);hd.rotation.z=hx<0?Math.PI/2:-Math.PI/2;hd.userData.presaAlz=hx;_spin429.add(hd);}
    } else {
      const pl=new THREE.Mesh(new THREE.CylinderGeometry(0.72,0.72,0.09,26),gold);pl.rotation.x=Math.PI/2+0.4;pl.position.y=0.95;_spin429.add(pl);
      const rim=new THREE.Mesh(new THREE.TorusGeometry(0.72,0.06,10,28),gold);rim.rotation.x=0.4;rim.position.y=0.95;rim.userData.presaAlz='piatto';_spin429.add(rim);
      const hub=new THREE.Mesh(new THREE.SphereGeometry(0.2,12,9),gold);hub.position.set(0,0.98,0.1);_spin429.add(hub);
    }
    _spin429.scale.setScalar(_TSC453);/* [7.453.0] proporzione umana: il trofeo torna sotto il mezzo busto */
    /* [giro 376 PO-647 — rosso __CPM_NO_G376] LA COPPA POSA SUL PIEDISTALLO. Il piano stava a y 0,2 e la base vera del trofeo piu' in alto
       (misurato sui vertici: coppa europea +0,14, piatto di campionato +0,15): il trofeo galleggiava sopra il trespolo. Il piedistallo ora
       sale fino al vertice visibile piu' basso del trofeo (stessa base a -0,2); il trofeo non si sposta, perche' la presa in mano
       (presaCoppa192) conta da quota 0,2. */
    if(!(typeof window!=='undefined'&&window.__CPM_NO_G376)){try{let mn=1e9;const v=new THREE.Vector3();_spin429.updateMatrixWorld(true);cup.updateMatrixWorld(true);const iM=new THREE.Matrix4().copy(cup.matrixWorld).invert();
      _spin429.traverse(o=>{if(!o.isMesh||!o.geometry||!o.geometry.attributes.position)return;const A=o.geometry.attributes.position;for(let i=0;i<A.count;i++){v.fromBufferAttribute(A,i).applyMatrix4(o.matrixWorld).applyMatrix4(iM);if(v.y<mn)mn=v.y;}});
      if(mn>-0.1&&mn<2){cped.scale.y=(mn+0.2)/0.4;cped.position.y=(mn-0.2)/2;}}catch(_e){}}
    try{const _gl453=new THREE.PointLight(0xffd88a,1.15,14,2);_gl453.position.set(0,1.1,0.5);cup.add(_gl453);}catch(_e){}
    /* la SQUADRA sul tetto */
    const men=[];const mixers=[];const st240={f:0};const NM=8;/* [7.429.0] otto uomini: sei lasciavano il tetto mezzo vuoto */
    const slots=[];for(let i=0;i<NM;i++){slots.push({x:(i%2===0?-1.7:1.7),z:6.0-i*1.9});}
    const mkFallback=(i)=>{const g=new THREE.Group();
      const torso=new THREE.Mesh(new THREE.BoxGeometry(0.85,1.15,0.5),new THREE.MeshLambertMaterial({color:new THREE.Color(homeHex)}));torso.position.y=1.35;g.add(torso);
      const _skins429=[0xf0c8a0,0xe8b890,0xc8956a,0xa9743f,0x7c4a1e,0xf5d2b3];/* [7.429.0] spettro carnagioni (come AVATARS): mai un plotone identico */
      const head=new THREE.Mesh(new THREE.SphereGeometry(0.3,10,8),new THREE.MeshLambertMaterial({color:_skins429[i%_skins429.length]}));head.position.y=2.25;g.add(head);
      const aR=new THREE.Mesh(new THREE.BoxGeometry(0.22,1.0,0.22),new THREE.MeshLambertMaterial({color:new THREE.Color(homeHex)}));aR.position.set(0.6,1.95,0);aR.geometry.translate(0,-0.5,0);g.add(aR);g._waveArm=aR;
      const legs=new THREE.Mesh(new THREE.BoxGeometry(0.8,1.0,0.45),new THREE.MeshLambertMaterial({color:0x22262e}));legs.position.y=0.5;g.add(legs);
      return g;};
    const placeMen=(mk)=>{for(let i=0;i<NM;i++){const m=mk(i);m.position.set(slots[i].x,5.35,slots[i].z);m.rotation.y=(slots[i].x<0?-1:1)*Math.PI/2;bus.add(m);men.push(m);}
      cup.position.set(0,5.75,7.0);bus.add(cup);};
    let eroe23=null;
    if(_N23&&!senzaCorpi&&window.__CPM_GLB!==false&&typeof loadGLB==="function"&&typeof corpoCG23==="function"){
      /* [24/09 POC] la squadra sul tetto con gli STESSI corpi CGTrader degli highlight e della premiazione: l'eroe (davanti, al
         centro) alza la coppa sopra la testa, gli altri salutano con le braccia (clip «throwin» tenuta attorno all'apice, fasi
         diverse per uomo: mai un plotone sincronizzato). Postura corretta come in partita. Senza il file: gli omini di prima. */
      /* [giro 192 · PO-407] +cgtrader-clip-po: l'eroe sul tetto alza la coppa con la STESSA posa del podio (mx-victory al 45%, misurata nel
         giro 191: in piedi, braccia tese sopra la testa). La clip «throwin» all'apice e' la rimessa laterale: mani DIETRO la testa e gomiti
         piegati — la coppa finiva sul viso. Rosso __CPM_NO_G192D. */
      const _pr233=loadGLB('./assets/cgtrader-review-lod1-kit-adapter.glb');if(typeof copri233==='function')copri233(el,['./assets/cgtrader-review-lod1-kit-adapter.glb'],_pr233,'parata');/* [giro 233 PO-453] */
      Promise.all([_pr233,(!(typeof window!=='undefined'&&window.__CPM_NO_G192D))?loadGLB('./assets/cgtrader-clip-po.glb').catch(()=>null):Promise.resolve(null),_g705?loadGLB('./assets/cgtrader-clip-rohr.glb').catch(()=>null):Promise.resolve(null)]).then(([pkg,po192,rohr705])=>{
        const _A=n=>pkg&&(pkg.animations||[]).find(c=>c&&c.name===n);const clip0=_A('throwin'),idle0=_A('idle');
        if(!pkg||!clip0||!idle0){placeMen(mkFallback);return;}
        /* la POSA: gambe e busto dall'idle (in piedi, fermi), BRACCIA dal throwin (sopra la testa). Le due clip sono filtrate per
           osso: sommate intere si farebbero la media sulle braccia e l'uomo resterebbe a meta' fra affondo e riposo. */
        const _BR=/(clavicle|upperarm|lowerarm|hand|index|middle|ring|pinky|thumb)_/;
        const clip=new THREE.AnimationClip('braccia23',clip0.duration,clip0.tracks.filter(t=>_BR.test(t.name)));
        const idle=new THREE.AnimationClip('gambe23',idle0.duration,idle0.tracks.filter(t=>!_BR.test(t.name)));
        let apice=clip0.duration*0.34;
        /* [giro 204 PO-451 — rosso __CPM_NO_G204] LE MAGLIE SUL TETTO HANNO IL COLORE DEL CLUB. Le maglie dei corpi prendevano la stessa luce
           x4 della parata (LUCE178.parata) che il giro 192 ha corretto sulla livrea del pullman, e risultavano piu' chiare del colore del club
           (misura prima/dopo: pullman-204). Stesso rimedio della livrea: il colore del kit (maglia, pantaloncini, calzettoni) si scrive in
           lineare e scalato per la luce che riceve (_KIT204, tarato con la sonda: 0,5, non lo 0,3 della livrea — la maglia e' in ombra piu' della fiancata). */
        const _KIT204=(typeof window!=='undefined'&&typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&window.__CPM_KIT204)?+window.__CPM_KIT204:0.5;/* taratura misurata (pullman-204, FC Merseyside): k 0,3 -> luminosita' 0,57 (troppo scura), 0,5 -> 0,835 contro 0,863 del club, 0,6 -> 0,93, 0,7 -> 0,996 (bruciata) */
        const _kit204=(av)=>{if(typeof window!=='undefined'&&window.__CPM_NO_G204)return;try{av.traverse(m=>{if(!m.isMesh||!m.material)return;const L=Array.isArray(m.material)?m.material:[m.material];
          const _re208=(typeof window!=='undefined'&&window.__CPM_NO_G208)?/^Hyper(Shirt|Shorts|Socks)$/:/^HyperShirt$/;/* [giro 208 PO-469 — rosso __CPM_NO_G208] decisione PO 15/11: la correzione del colore vale SOLO per la maglia; pantaloncini e calzettoni tornano come prima del giro 204 (misurato pullman-204: pantaloncini bianchi luminosita' 0,890 col 204 contro 0,984 prima) */
          for(const c of L){if(!c||!_re208.test(c.name||'')||!c.color||c._k204)continue;c._k204=1;c.color.convertSRGBToLinear().multiplyScalar(_KIT204);if(c.emissive)c.emissive.convertSRGBToLinear().multiplyScalar(_KIT204);if('metalness' in c)c.metalness=0;c.needsUpdate=true;}});}catch(_e){}};
        const _ce431=corpoEroe431(avatarId),_alt431=i=>(i===0&&!(typeof window!=='undefined'&&window.__CPM_NO_G431))?_ce431.height:1.78+R(i*31)*0.12;/* [giro 431 PO-685] l'eroe (davanti) con la statura della figurina */
        for(let i=0;i<NM;i++){const av=corpoCG23(pkg,{shirt:homeHex,shorts:awayHex,socks:homeHex,altezza:_alt431(i)});if(!av)continue;_kit204(av);
          /* [giro 240 PO-500] pelle e capelli dalla figurina: l'eroe la sua; i compagni sul tetto hanno le chiavi della parata disegnata (ParataScena2D: «parata-<club>-<i>») */
          figurina240(av,i===0?'eroe-'+(avatarId|0):'parata-'+((club&&club.id)||'x')+'-'+(i-1),'parata',i===0?'eroe':(slots[i].x<0?'tetto-sx':'tetto-dx'));
          const eroe=i===0;const sx=eroe?0:slots[i].x,sz=eroe?5.0:slots[i].z-0.6;
          av.position.set(sx,5.3,sz);av.rotation.y=eroe?0:(sx<0?-1:1)*Math.PI/2+(R(i*7)-0.5)*0.5;bus.add(av);
          const mx=new THREE.AnimationMixer(av),act=mx.clipAction(clip);act.play();act.paused=true;const ia=mx.clipAction(idle);ia.play();ia.paused=true;ia.time=0;/* in piedi, fermi: l'idle scorrendo alzava un ginocchio */
          if(i===0){/* l'APICE si misura sul corpo: l'istante in cui le mani stanno piu' in alto rispetto alla testa */
            try{let hd=null;const hs=[];av.traverse(o=>{if(!o.isBone)return;if(/^head$/.test(o.name))hd=o;if(/^hand_[lr]$/.test(o.name))hs.push(o);});
              if(hd&&hs.length===2){let best=-1e9;const va=new THREE.Vector3(),vb=new THREE.Vector3();
                for(let k=0;k<=40;k++){const tt=clip.duration*k/40;act.time=tt;mx.update(0);av.updateMatrixWorld(true);hd.getWorldPosition(va);let m=1e9;for(const h of hs){h.getWorldPosition(vb);m=Math.min(m,vb.y-va.y);}if(m>best){best=m;apice=tt;}}
                try{if(window.__CPM_PARATA)window.__CPM_PARATA.apice23=+(apice/clip.duration).toFixed(3);}catch(_e){}}}catch(_e){}}
          av._cg23={mx,act,d:clip.duration,ph:R(i*11)*6.28,sp:1.6+R(i*5)*1.2,eroe};men.push(av);if(eroe)eroe23=av;
          if(!eroe&&rohr705){try{const _F838=_g838?FESTA838:FESTA705,nm=_F838[(i-1+(((club&&club.id)||'x').length))%_F838.length],rc=(rohr705.animations||[]).find(c=>c&&c.name===nm);
            if(rc){act.stop();ia.stop();const ra=mx.clipAction(rc);ra.play();ra.time=R(i*17)*rc.duration;ra.timeScale=0.82+R(i*23)*0.3;mx.update(0);Object.assign(av._cg23,{act:ra,d:rc.duration,loop705:true,clip705:nm});}}catch(_e){}}/* [giro 705] un'esultanza vera, che scorre */
          if(eroe){av._alt192=_alt431(i);try{av.traverse(o=>{if(!o.isBone)return;if(o.name==='head')av._testa192=o;if(o.name==='upperarm_l')av._uaL=o;if(o.name==='upperarm_r')av._uaR=o;if(o.name==='lowerarm_l')av._laL=o;if(o.name==='lowerarm_r')av._laR=o;if(o.name==='hand_l')av._hdL=o;if(o.name==='hand_r')av._hdR=o;});}catch(_e){}}
          if(eroe&&po192){try{const _vc=(po192.animations||[]).find(c=>c&&c.name==='mx-victory');if(_vc){act.stop();ia.stop();const _va=mx.clipAction(_g705?new THREE.AnimationClip(_vc.name+'-705',_vc.duration,_vc.tracks.filter(t=>!/^root\./.test(t.name))):_vc);/* [giro 705] senza le tracce root.*: legate al corpo intero, lo portavano a quota 0 dentro il pullman */_va.play();_va.paused=true;_va.time=_vc.duration*0.45;mx.update(0);av._cg23.act=_va;av._cg23.d=_vc.duration;av._cg23.vit192=_vc.duration*0.45;}}catch(_e){}}}
        men.forEach(m=>{if(m._cg23)m._cg23.apice=(m._cg23.vit192!=null)?m._cg23.vit192:apice;});
        if(eroe23){try{const hs=[];eroe23.traverse(o=>{if(o.isBone&&/^hand_[lr]$/.test(o.name))hs.push(o);});eroe23._mani23=hs;}catch(_e){}
          cped.visible=false;}
        cup.position.set(0,5.75,7.0);bus.add(cup);
        if(_g705){try{if(window.__CPM_PARATA)window.__CPM_PARATA.g705={pronta:false,tifosi:0,pannelli:pannelli705.length,clip:men.map(m=>m._cg23&&(m._cg23.clip705||(m._cg23.eroe?'mx-victory':'throwin')))};}catch(_e){}}
        if(_g705&&rohr705&&typeof urlLod233==='function'){/* [giro 705] I TIFOSI: persone, non pannelli dipinti. Corpi leggeri (lod2, ~4.200 triangoli), due file per lato
            (bordo strada e marciapiede), in maglia del club o in giacca, ognuno con la sua clip da tifoso; scorrono con la via fra z +42 (dietro le
            camere) e -54, dove si rimpiccioliscono negli ultimi 10 (a quella distanza sono alti ~25 px) e rientrano da dietro le camere.
            Costo: ognuno si disegna solo se sta nel quadro (frustumCulled con la sfera allargata del 40% per le braccia alzate). */
          loadGLB(urlLod233('lod2')).catch(()=>null).then(pk2=>{if(!alive)return;const pkT=pk2||pkg,N=36;let K705=null;try{K705=(typeof kitCG489==='function')?kitCG489(new Map()):null;}catch(_e){}
            const cols=[homeHex,homeHex,awayHex,'#2b3445','#e9e2d4','#5a2a2a'],pant=['#1f2937','#334155','#1e3a8a','#3f3f46'];
            for(const side of [-1,1])for(let i=0;i<N;i++){try{const k=(side<0?0:500)+i,row=i%2,alt=1.6+R(k*7+1)*0.28,sh=cols[Math.floor(R(k*11+3)*cols.length)],pa=pant[k%pant.length];
              const av=corpoCG23(pkT,{shirt:sh,shorts:pa,socks:pa,altezza:alt});if(!av)continue;_kit204(av);
              try{if(K705){K705._applyHyperKit(av,{shirt:sh,shorts:pa,socks:pa,shoes:'#24262b',pattern:'solid'},null);if(K705._vesti573)K705._vesti573(av,'tuta',{shirt:sh,c2:pa});}}catch(_e){}/* come i tifosi del ritiro (giro 701): pantaloni lunghi, non calzettoni da calciatore */
              try{const ap=(typeof appearanceFromSeed==='function')?appearanceFromSeed(hashStr('tifoso705/'+((club&&club.id)||'x')+'/'+k)):null;if(ap){if(typeof cgCorporatura==='function')cgCorporatura(av,ap);if(typeof cgCapelli142==='function')cgCapelli142(av,ap);}}catch(_e){}
              av.position.set(side*(row?13.0:10.8)+(R(k*5)-0.5)*0.5,row?0.25:0,-54+((i+R(k*3)*0.8)/N)*96);av.rotation.y=(side<0?1:-1)*Math.PI/2+(R(k*13)-0.5)*0.7;
              const mx=new THREE.AnimationMixer(av),nm=TIFO705[Math.floor(R(k*19)*TIFO705.length)],c=(rohr705.animations||[]).find(a=>a&&a.name===nm);if(c){const a=mx.clipAction(c);a.play();a.time=R(k*29)*c.duration;a.timeScale=0.78+R(k*31)*0.4;mx.update(0);}
              av.traverse(o=>{if(!o.isMesh||!o.geometry)return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(g.boundingSphere&&!g.userData.bs705){g.userData.bs705=1;g.boundingSphere.radius*=1.4;}o.frustumCulled=true;});
              av.userData.tifoso705=1;scene.add(av);tif705.push({av,mx,s0:av.scale.clone(),k:1,acc:0});}catch(_e){}}
            if(tif705.length)pannelli705.forEach(p=>{p.visible=false;});
            try{if(window.__CPM_PARATA&&window.__CPM_PARATA.g705)Object.assign(window.__CPM_PARATA.g705,{pronta:true,tifosi:tif705.length,pannelli:pannelli705.filter(p=>p.visible).length});}catch(_e){}});}
        else{try{if(window.__CPM_PARATA&&window.__CPM_PARATA.g705)window.__CPM_PARATA.g705.pronta=true;}catch(_e){}}
        try{if(window.__CPM_PARATA){window.__CPM_PARATA.glb=true;window.__CPM_PARATA.cg23=men.length;if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST)window.__CPM_PARATA.men23=men;}}catch(_e){}/* [giro 204] men23: i corpi del tetto, solo collaudo (la sonda pullman-204 misura il colore delle maglie) */
      }).catch(()=>{placeMen(mkFallback);});
    } else if(!senzaCorpi&&window.__CPM_GLB!==false&&typeof loadGLB==="function"&&THREE.SkeletonUtils&&THREE.SkeletonUtils.clone){
      Promise.all([loadGLB('./assets/korward-regular-player.glb'),loadGLB('./assets/korward-regular-anims/regular-anim-idle.glb').catch(()=>null)]).then(([glb,idle])=>{
        if(!glb||!glb.scene){placeMen(mkFallback);return;}
        try{if(typeof window!=="undefined"&&window.__CPM_PARATA)window.__CPM_PARATA.glb=true;}catch(_e){}
        for(let i=0;i<NM;i++){
          const root=THREE.SkeletonUtils.clone(glb.scene);
          /* [7.429.0 collaudo PO «i calciatori sono tutti di colore, non sono i reali giocatori della
             squadra»] la parata clonava il GLB nudo: stessa pelle per tutti, niente capelli ricolorati,
             maglia in tinta unita. Ora si RIUSA la ricetta della Serata di Presentazione (7.30):
             appearanceFromSeed per carnagione/capelli/calvizie/altezza per uomo (seed club+indice, come
             il roster), kitPatternTex per la maglia vera del club — la squadra sul pullman e' la squadra. */
          const ap=(typeof appearanceFromSeed==="function")?appearanceFromSeed(hashStr(String((club&&club.id)||"x")+"|pres|"+i)):{height:1.82,girth:1};
          root.traverse(o=>{if(!o.isMesh||!o.material)return;o.frustumCulled=false;const n=(o.name||"").toLowerCase();
            if(n.indexOf('joint')>=0){o.visible=false;return;}
            const set=(c)=>{const col=new THREE.Color(c);o.material=new THREE.MeshLambertMaterial({color:col,emissive:col.clone().multiplyScalar(0.14),skinning:true});};
            if(n.indexOf('shirt')>=0){let t=null;
              try{if(typeof kitPatternTex==="function")t=kitPatternTex(homeHex,awayHex,(club&&club.kitPattern)||'solid');}catch(_e){}
              if(t)o.material=new THREE.MeshLambertMaterial({map:t,emissive:new THREE.Color(homeHex).multiplyScalar(0.12),skinning:true});
              else set(homeHex);}
            else if(n.indexOf('shorts')>=0)set(awayHex);else if(n.indexOf('socks')>=0)set(homeHex);else if(n.indexOf('shoes')>=0)set(0x222222);
            else if(n.indexOf('hair')>=0){if(ap.bald)o.visible=false;else o.material=new THREE.MeshLambertMaterial({color:new THREE.Color(ap.hair||'#2d1800'),skinning:true});}
            else if(n.indexOf('body')>=0&&o.material.map){o.material=o.material.clone();const sk=new THREE.Color(ap.skin||0xffffff);o.material.color=sk;if('emissive'in o.material)o.material.emissive=sk.clone().multiplyScalar(0.24);}});
          const bb=new THREE.Box3().setFromObject(root),hh=Math.max(0.001,bb.max.y-bb.min.y);const sc=(ap.height||1.84)/hh;root.scale.set(sc*(ap.girth||1),sc,sc*(ap.girth||1));
          root.position.set(slots[i].x,5.35,slots[i].z);root.rotation.y=(slots[i].x<0?-1:1)*Math.PI/2;
          bus.add(root);men.push(root);
          if(idle&&idle.animations&&idle.animations[0]){const mx=new THREE.AnimationMixer(root);const a=mx.clipAction(idle.animations[0]);a.play();mx.setTime(R(70+i)*2.4);a.paused=true;mixers.push(mx);}
          {let _wa=null,_wf=null;root.traverse(o=>{if(!o.isBone)return;const n=o.name||"";if(!_wa&&/RightArm$/i.test(n))_wa=o;if(!_wf&&/RightForeArm$/i.test(n))_wf=o;});root._wv={aR:_wa,fR:_wf};}
        }
        cup.position.set(0,5.75,7.0);bus.add(cup);
      }).catch(()=>{placeMen(mkFallback);});
    } else placeMen(mkFallback);
    /* coriandoli: colori del club, ORO se Champions */
    const CN=560,cpv=new Float32Array(CN*3),cvv=[];
    for(let i=0;i<CN;i++){cpv[i*3]=(Math.random()-0.5)*44;cpv[i*3+1]=6+Math.random()*22;cpv[i*3+2]=(Math.random()-0.5)*90;cvv.push([(Math.random()-0.5)*1.5,-1.2-Math.random()*2,(Math.random()-0.5)*1.5]);}
    /* ⚠️ TRE GEOMETRIE, NON TRE MATERIALI SULLA STESSA. La prima stesura montava tre `Points` sopra la
       STESSA geometria: ogni coriandolo veniva disegnato tre volte, concentrico, e a schermo diventava un
       BERSAGLIO a cerchi invece che un coriandolo — visibile nei provini, ed e' il motivo per cui questa
       verifica si fa GUARDANDO. Le particelle vanno DIVISE: tre geometrie che sono viste (`subarray`) sullo
       stesso buffer gia' animato, quindi nessuna copia e nessun costo per frame. */
    const _cgS=[0,Math.floor(CN/3),Math.floor(CN*2/3),CN];
    const cgs=[];for(let _k=0;_k<3;_k++){const _g=new THREE.BufferGeometry();
      _g.setAttribute('position',new THREE.BufferAttribute(cpv.subarray(_cgS[_k]*3,_cgS[_k+1]*3),3));cgs.push(_g);}
    const cg=cgs[0];
    /* [7.469.0 collaudo PO «migliora anche la grafica»] I CORIANDOLI ERANO TUTTI DELLO STESSO COLORE E
       TROPPO GRANDI. Due difetti in uno: (a) `PointsMaterial` ha `sizeAttenuation`, quindi un coriandolo
       che passa vicino alla lente diventa un quadrone che copre mezzo pullman — si vede nel provino, un
       riquadro giallo grande quanto una ruota; (b) il colore era UNO solo, quindi la festa era una nevicata
       monocroma. Ora la taglia scende (0.5→0.3) e la pioggia e' divisa in TRE sistemi che condividono le
       stesse posizioni ma hanno colore e taglia diversi — i due colori del club piu' il bianco — cosi' la
       via ha la tavolozza della squadra invece di una tinta piatta. Sempre `Points`: nessun costo nuovo
       per frame, e le posizioni restano quelle gia' animate. */
    const _cfCols=euroWin?[0xffd34d,0xffffff,0x8ec5ff]:[new THREE.Color(homeHex),new THREE.Color(awayHex),0xffffff];
    for(let _ci=0;_ci<3;_ci++){
      const cm=_N23?new THREE.PointsMaterial({color:_cfCols[_ci],size:3.6-_ci*0.6,sizeAttenuation:false,transparent:true,opacity:0.95,depthWrite:false})/* [24/09 POC] taglia FISSA in pixel: con l'attenuazione un coriandolo vicino alla lente diventava un quadrato grande quanto una ruota */
        :new THREE.PointsMaterial({color:_cfCols[_ci],size:0.34-_ci*0.07,transparent:true,opacity:0.95,depthWrite:false});
      const _pts=new THREE.Points(cgs[_ci],cm);_pts.renderOrder=2;scene.add(_pts);}
    try{if(typeof window!=="undefined")window.__CPM_PARATA={men:NM,glb:false,euro:!!euroWin,v:2,g833};/* [giro 833] testimone della folla */}catch(_e){}
    try{if(typeof window!=="undefined"&&typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&window.__CPM_PARATA){window.__CPM_PARATA.bus=bus;window.__CPM_PARATA.cam=cam;window.__CPM_PARATA.cup=cup;window.__CPM_PARATA.homeHex=homeHex;window.__CPM_PARATA.eroe=()=>eroe23;}}catch(_e){}/* [giro 192] solo collaudo: pullman, camera, coppa ed eroe per le misure di cerimonie-192 */
    /* REGIA: tre inquadrature che si alternano con blend morbido */
    const SHOTS=[
      _g705?{p:[12.5,8.8,25],a:[0,4.9,-2.5]}:{p:[8.5,9.6,24],a:[0,4.3,-8]},      /* tre-quarti frontale «da telegiornale» *//* [giro 705] la mira scende verso il muso: l'eroe con la coppa davanti stava sul bordo sinistro del quadro (x -0,8) */
      /* [7.474.0 collaudo PO «la scritta strasborda»] LA SCRITTA NON USCIVA DALLA TELA: NON CI STAVA IL
         PULLMAN. Su un quadro verticale 412x820 con fov 46 il campo ORIZZONTALE e' ~24 gradi: da 20,6
         unita' si vedono 8,8 unita' di larghezza, mentre la fiancata ne misura 16 — meno di meta'. Il
         taglio che il PO ha fotografato e' questo, e nessun ritocco al corpo del testo poteva chiuderlo.
         Portata la stessa inquadratura a ~28 unita' lungo la STESSA direzione (nessun cambio di regia,
         solo distanza): il campo diventa 11,9 unita' e il pannello della livrea, che ne occupa 9,1, ci
         sta coi suoi margini. */
      _g705?{p:[-17.5,3.3,33],a:[1,5.0,-2]}:_N23?{p:[20.6,11,17.7],a:[-1.2,5.8,0]}:{p:[20.6,5.3,17.7],a:[-1.2,5.8,0]},/* [giro 705] dal marciapiede, in mezzo alla gente: il pullman ARRIVA (muso a +z) coi tifosi davanti alla lente (i tifosi ora sono persone) *//* [24/09 POC] dall'alto delle teste: a 5,3 la folla vicina alla lente riempiva il quadro di sagome enormi */   /* laterale dalla folla: il pullman passa, la squadra saluta sopra la spalla della gente */
      _N23?{p:[-5.5,7.4,19],a:[0,6.2,4.5]}:{p:[-6,13.5,-24],a:[0,4.8,10]},     /* [24/09 POC] bassa frontale sul tetto: l'eroe con la coppa e la squadra (la vecchia «alta da dietro» tagliava tutto) */
      ...((_g705&&_g838)?[{p:[1.8,8.7,10.0],a:[0,7.5,5.0]}]:[]),/* [giro 838 PO-655 «l'eroe non e' naturale»] PRIMO PIANO DELL'EROE col trofeo: misurato (parata-838) nelle tre inquadrature di prima
         l'eroe non superava 0,116 dell'altezza del quadro e su due era un omino fra gli altri; qui sta a ~0,3, il piu' grande del tetto, viso e trofeo leggibili */
    ];
    const SHOT_T=7.5,BLEND=1.6;const _v23a=new THREE.Vector3(),_v23b=new THREE.Vector3();/* vettori riusati: zero allocazioni per fotogramma */
    let raf=0,alive=true,t0=performance.now(),tPrev=t0;
    const cpos=new THREE.Vector3(...SHOTS[0].p),caim=new THREE.Vector3(...SHOTS[0].a);
    const tick=()=>{if(!alive)return;raf=requestAnimationFrame(tick);
      const now=performance.now(),el2=(now-t0)/1000,dt=Math.min(0.06,(now-tPrev)/1000);tPrev=now;
      if(mixers.length)mixers.forEach(m=>m.update(dt));
      /* il mondo scorre incontro al bus, wrap invisibile sul periodo */
      /* [7.469.0 collaudo PO «il pullman cammina a marcia indietro»] IL MONDO SCORREVA DALLA PARTE
         SBAGLIATA. Il pullman e' costruito con la FACCIA a +z (parabrezza, fari e paraurti a z=+8) e la
         regia lo conferma: lo shot frontale sta a z=+24 («tre-quarti da telegiornale») e quello alto sta a
         z=-24 («da dietro: la via si apre davanti al corteo»). Quindi il corteo avanza verso +z. Ma
         `worldGrp.position.z` CRESCEVA, cioe' la via scorreva verso +z insieme al pullman: nel sistema
         del mondo il pullman andava verso -z — di muso avanti e di marcia indietro, esattamente cio' che
         il PO ha visto. Ora la via scorre verso -z (stesso periodo, stesso ciclo, nessun salto) e il
         pullman avanza dove guarda. */
      worldGrp.position.z=PERIOD-((el2*SPEED)%PERIOD);
      /* bus: sospensioni che respirano + ruote che girano */
      bus.position.y=Math.sin(el2*1.7)*0.06;bus.rotation.z=Math.sin(el2*1.1)*0.008;
      wheels.forEach(w=>{w.rotation.x+=SPEED*dt/1.05;});/* [7.469.0] con l'asse ruota su x, avanzare verso +z vuol dire rotazione CRESCENTE: col segno vecchio le ruote giravano al contrario del moto — coerenti con la marcia indietro, non col rotolamento */
      if(eroe23)alzataRipristina(eroe23);/* [alzata] gli angoli d'ingresso prima della clip */
      if(eroe23&&_g838){const _s838=Math.sin(el2*0.70);eroe23.rotation.y=0.5*Math.sign(_s838)*Math.pow(Math.abs(_s838),0.6);cup.rotation.y=eroe23.rotation.y;}/* il trofeo si volta con lui: fermo, una mano arrivava tesa e l'altra piegata (alzata-trofeo: gomiti 170/137) *//* [giro 838 PO-655] l'eroe non resta impalato verso la camera: mostra il trofeo ora a un lato della via ora all'altro (±29 gradi, sosta sui lati, periodo ~9 s). Assoluto, mai accumulato */
      men.forEach(m=>{const c=m._cg23;if(!c)return;if(c.loop705){c.mx.update(dt);try{const B=_ossa23(m);if(typeof _corrPostura23==='function')_corrPostura23(B);if(typeof _spalle146==='function')_spalle146(B);}catch(_e){}return;}const a=c.apice||c.d*0.34;c.act.time=c.eroe?a:Math.max(0,a-c.d*(0.05+0.05*Math.sin(el2*c.sp+c.ph)));c.mx.update(dt);
        try{if(typeof _corrPostura23==='function')_corrPostura23(_ossa23(m));}catch(_e){}});
      if(eroe23&&eroe23._mani23&&eroe23._mani23.length===2){try{eroe23.updateMatrixWorld(true);_v23a.set(0,0,0);eroe23._mani23[0].getWorldPosition(_v23a);eroe23._mani23[1].getWorldPosition(_v23b);_v23a.add(_v23b).multiplyScalar(0.5);bus.worldToLocal(_v23a);
        /* [7.996.0 commenti PO «trofeo / coppa enorme» sul pullman] in mano all'eroe la coppa si portava dietro il
           PIEDISTALLO (cubo 1,15x0,4) e restava sopra le mani, tenuta per la base. Ora: piedistallo via, coppa
           scalata al 40% dell'altezza dell'eroe (la coppa europea vera misura ~74 cm su un uomo di 1,84 m), e
           impugnata per i MANICI (piatto di campionato: per il centro). Testimone __CPM_COPPA24 = altezza
           coppa / altezza eroe. Rosso __CPM_NO_COPPA24 = aggancio storico. */
        if(!(typeof window!=='undefined'&&window.__CPM_NO_G192D)&&eroe23._testa192&&typeof presaCoppa192==='function'){
          /* [giro 192 · PO-407] la presa unica (presaCoppa192, la stessa del podio): manici alle mani, volto mai coperto */
          /* proporzione del PODIO (0,31x l'eroe, 7.997): a 0,40x il corpo della coppa sotto i manici era piu' lungo del margine fra mani e
             testa, e per non coprire il viso la coppa saliva 0,24 sopra le mani (misurato) — non era piu' «fra le mani» */
          const _alt=euroWin?1.36:1.54,_s=Math.min(_TSC453,(0.31*(eroe23._alt192||1.84))/_alt);
          if(cped.visible)cped.visible=false;cup._spin429.scale.setScalar(_s);
          const _pres=euroWin?(0.2+1.2*_s):(0.2+0.95*_s),_lo=euroWin?0.2+0.225*_s:0.2+0.29*_s,_hi=euroWin?0.2+1.58*_s:0.2+1.61*_s;
          eroe23._testa192.getWorldPosition(_v23b);bus.worldToLocal(_v23b);
          cup.position.set(_v23a.x,presaCoppa192({mani:_v23a.y,presa:_pres,basso:_lo,alto:_hi,testa:_v23b.y+0.16}),_v23a.z);
          if(typeof window!=='undefined')window.__CPM_COPPA24=+((_alt*_s)/(eroe23._alt192||1.84)).toFixed(3);
        }else if(!(typeof window!=='undefined'&&window.__CPM_NO_COPPA24)){
          if(eroe23._h24==null){try{const _b=new THREE.Box3().setFromObject(eroe23);eroe23._h24=Math.max(1.2,(_b.max.y-_b.min.y)/Math.max(1e-3,bus.scale.y||1));}catch(_e){eroe23._h24=1.84;}}
          const _alt=euroWin?1.36:1.54,_s=Math.min(_TSC453,(0.40*eroe23._h24)/_alt);
          if(cped.visible)cped.visible=false;cup._spin429.scale.setScalar(_s);
          const _pres=euroWin?(0.2+1.2*_s):(0.2+0.95*_s);
          cup.position.set(_v23a.x,_v23a.y-_pres,_v23a.z);
          if(typeof window!=='undefined')window.__CPM_COPPA24=+((_alt*_s)/eroe23._h24).toFixed(3);
        }else cup.position.set(_v23a.x,_v23a.y-0.35,_v23a.z);
        {const _az=alzataTrofeo(eroe23,{cup,spin:cup._spin429});if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&window.__CPM_PARATA)window.__CPM_PARATA.alz=_az;}/* [alzata] mani sul bordo / sui manici, gomiti piegati */
        if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&window.__CPM_PARATA&&eroe23._testa192){try{/* [giro 192] testimone della presa, nei due bracci: viso coperto, mani sopra la testa, scarto manici-mani, gomiti */
          const T=THREE,_w=(o)=>{const v=new T.Vector3();o.getWorldPosition(v);bus.worldToLocal(v);return v;};const _s=cup._spin429.scale.x;
          const _pres=euroWin?(0.2+1.2*_s):(0.2+0.95*_s),_lo=euroWin?0.2+0.225*_s:0.2+0.29*_s,_hi=euroWin?0.2+1.58*_s:0.2+1.61*_s;
          const _top=_w(eroe23._testa192).y+0.16,_b=cup.position.y,_g=(u,l,h)=>{if(!u||!l||!h)return null;const a=_w(u),e=_w(l),m=_w(h);return +(a.sub(e).angleTo(m.sub(e))*180/Math.PI).toFixed(1);};
          window.__CPM_PARATA.d192={faccia:+Math.max(0,Math.min(_b+_hi,_top)-Math.max(_b+_lo,_top-0.30)).toFixed(3),sopra:+(_v23a.y-_top).toFixed(3),presa:+Math.abs(_b+_pres-_v23a.y).toFixed(3),gomL:_g(eroe23._uaL,eroe23._laL,eroe23._hdL),gomR:_g(eroe23._uaR,eroe23._laR,eroe23._hdR)};}catch(_e){}}
        }catch(_e){}}
      if(tif705.length){const par=(Math.floor(el2*60))&1;for(let i=0;i<tif705.length;i++){const f=tif705[i];f.acc+=dt;if((i&1)===par){f.mx.update(f.acc);f.acc=0;}/* meta' dei mixer per fotogramma, col tempo accumulato */
          const p=f.av.position;p.z-=SPEED*dt;if(p.z<-54)p.z+=96;const k=p.z<-44?Math.max(0.001,(p.z+54)/10):1;if(f.k!==k){f.k=k;f.av.scale.set(f.s0.x*k,f.s0.y*k,f.s0.z*k);}}}/* [giro 705] i tifosi scorrono con la via */
      if(folla833.length){const U=folla833[0].U;U.uT.value=el2;U.uEx.value=0.6+0.2*Math.sin(el2*0.7);}/* [giro 833] la folla della partita fa festa: tempo dello shader e tifo che ondeggia */
      if(folla23.length){const q=(Math.floor(el2*60))%4;folla23.forEach(F=>{const o=F.o;for(let i=q;i<F.n;i+=4){const p=F.P[i],j=Math.abs(Math.sin(el2*3.2+p.ph))*0.35;
          o.position.set(p.x,p.h*0.55+0.25+j,p.z);o.scale.set(1,p.h,1);o.rotation.set(0,0,0);o.updateMatrix();F.bodyM.setMatrixAt(i,o.matrix);
          o.position.set(p.x,p.h*1.15+0.45+j,p.z);o.scale.set(1,1,1);o.updateMatrix();F.headM.setMatrixAt(i,o.matrix);
          if(p.sc){o.position.set(p.x,p.h*1.15+1.05+j,p.z);o.rotation.set(Math.sin(el2*4+p.ph)*0.25,Math.PI/2,0);o.updateMatrix();F.scarfM.setMatrixAt(i,o.matrix);}}
        F.bodyM.instanceMatrix.needsUpdate=true;F.headM.instanceMatrix.needsUpdate=true;F.scarfM.instanceMatrix.needsUpdate=true;});}
      men.forEach((m,i)=>{if(m._cg23)return;const ph=Math.sin(el2*1.4+i*1.05);
        /* [7.424.0 collaudo PO «braccio bionico»] posa ASSOLUTA base+offset (vedi Serata): con la
           clip in pausa l'offset additivo si accumulava e il braccio girava come un'elica */
        if(m._wv){const s=0.55+0.45*ph;const _aB=m._wv.aR,_fB=m._wv.fR;
          if(_aB){if(!_aB._base419)_aB._base419={x:_aB.rotation.x,y:_aB.rotation.y,z:_aB.rotation.z};const _k430=Math.max(0,s);_aB.rotation.set(_aB._base419.x*(1-_k430)+(-1.9)*_k430,_aB._base419.y,_aB._base419.z*(1-_k430)+(-0.3)*_k430);}/* [7.430.0] stesso sweep della Serata: si alza su X, non su Z */
          if(_fB){if(!_fB._base419)_fB._base419={x:_fB.rotation.x,y:_fB.rotation.y,z:_fB.rotation.z};_fB.rotation.set(_fB._base419.x+Math.sin(el2*5+i)*0.3*Math.max(0,s),_fB._base419.y,_fB._base419.z);}}
        else if(m._waveArm){m._waveArm.rotation.x=-2.4-0.35*ph;}});
      if(eroe23){if(cup._spin429)cup._spin429.rotation.y=0;}else if(cup._spin429)cup._spin429.rotation.y+=dt*1.1;else cup.rotation.y+=dt*1.4;/* [24/09 POC] in mano all'eroe la coppa non gira *//* [7.429.0] gira il trofeo, non il piedistallo */
      flags.forEach((f,i)=>{f._tela.rotation.y=Math.sin(el2*2.2+i)*0.45;});
      crowds.forEach(cr=>{for(let i=0;i<cr.n;i+=3){cr.cp[i*3+1]=cr.base[i]+Math.abs(Math.sin(el2*3+i))*0.5;}cr.g.attributes.position.needsUpdate=true;});
      smokes.forEach((sm,si)=>{for(let i=0;i<sm.n;i++){sm.sp[i*3+1]+=sm.sv[i]*dt;sm.sp[i*3]+=Math.sin(el2+i)*0.15*dt;
        if(sm.sp[i*3+1]>9+ (si%3)){sm.sp[i*3+1]=0.3;sm.sp[i*3]=sm.sx+(Math.random()-0.5)*1.2;sm.sp[i*3+2]=sm.sz+(Math.random()-0.5)*1.2;}}
        sm.g.attributes.position.needsUpdate=true;});
      for(let i=0;i<CN;i++){cpv[i*3]+=cvv[i][0]*dt;cpv[i*3+1]+=cvv[i][1]*dt;cpv[i*3+2]+=cvv[i][2]*dt;if(cpv[i*3+1]<0.2){cpv[i*3+1]=16+Math.random()*10;cpv[i*3]=(Math.random()-0.5)*44;cpv[i*3+2]=(Math.random()-0.5)*70;}}
      for(const _g of cgs)_g.attributes.position.needsUpdate=true;
      /* la regia: quale inquadratura tocca, e con che peso di transizione */
      const si=Math.floor(el2/SHOT_T)%SHOTS.length,ni=(si+1)%SHOTS.length;
      const ph2=(el2%SHOT_T),w2=ph2>SHOT_T-BLEND?( (ph2-(SHOT_T-BLEND))/BLEND ):0;
      const A=SHOTS[si],B=SHOTS[ni],ww=w2*w2*(3-2*w2);
      cpos.set(A.p[0]+(B.p[0]-A.p[0])*ww+Math.sin(el2*0.35)*1.4,A.p[1]+(B.p[1]-A.p[1])*ww+Math.sin(el2*0.5)*0.5,A.p[2]+(B.p[2]-A.p[2])*ww);
      caim.set(A.a[0]+(B.a[0]-A.a[0])*ww,A.a[1]+(B.a[1]-A.a[1])*ww,A.a[2]+(B.a[2]-A.a[2])*ww);
      cam.position.copy(cpos);cam.lookAt(caim);
      if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&window.__CPM_PARCAM192&&eroe23){try{const _e=new THREE.Vector3();eroe23.getWorldPosition(_e);cam.position.set(_e.x+1.2,_e.y+1.9,_e.z+3.4);cam.lookAt(_e.x,_e.y+1.9,_e.z);}catch(_e){}}/* [giro 192] solo collaudo: primo piano sull'eroe con la coppa */
      renderer.render(scene,cam);misuraCorpi212('parata',scene,cam);if(typeof window!=='undefined'&&window.__CPM_G240W)misuraPelle240('parata',renderer,scene,cam);if(((st240.f=(st240.f|0)+1)%20)===0||st240.f<90)for(const m240 of men)rifaiPelle240(m240);/* [giro 212] testimone dei corpi, solo con __CPM_G212W */};
    tick();
    const onR=()=>{try{cam.aspect=W()/H();cam.updateProjectionMatrix();renderer.setSize(W(),H());}catch(_e){}};
    window.addEventListener('resize',onR);
    return()=>{alive=false;cancelAnimationFrame(raf);window.removeEventListener('resize',onR);
      try{scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const m=Array.isArray(o.material)?o.material:[o.material];m.forEach(x=>{if(x.map)x.map.dispose();x.dispose&&x.dispose();});}});}catch(_e){}
      try{renderer.dispose();}catch(_e){}
      try{if(renderer.domElement&&renderer.domElement.parentNode)renderer.domElement.parentNode.removeChild(renderer.domElement);}catch(_e){}};
  },[]);
  return <div ref={ref} style={{position:"absolute",inset:0,overflow:"hidden",background:"#070a16"}}/>;
}
/* [7.946 — IL GALA' E' IN 2D, SENZA CH38. Richiesta del PO: «anche il gala' deve essere in 2D senza CH38».]
   Il palco 3D del gala' era solo un FONDALE: la busta, il podio e i bottoni sono gia' DOM. Qui il fondale
   diventa un teatro disegnato — sipario, occhi di bue, palco — e chi sale sul palco e' il viso della
   libreria SVG, lo stesso che il giocatore vede fuori partita e nel festeggiamento di fine gara. Stessa
   firma di GalaStage3D, cosi' lo scambio e' una riga sola e la 3D resta nel file finche' non e' chiaro
   che nessuno la rimpiange. Nessun WebGL, nessun modello, nessun asset: solo DOM e CSS. */
function GalaScena2D({beat,heroWins,avatarId=0,seed=7,act=0,club=null}){
  /* [7.948 — sola SOVRAPPOSIZIONE, regola di coerenza in StrisciaScena948.]
     La v1 disegnava un teatro in CSS: era il terzo fondale inventato, e le tre cerimonie sembravano
     tre giochi diversi. La scenografia torna a essere quella 3D del gala' (senza CH38); qui restano
     i coriandoli della vittoria e la striscia comune. I visi stanno sul PODIO, dove si leggono. */
  const vinto=!!heroWins&&(beat|0)>=3;
  const _cor=React.useMemo(()=>{const c=["#d4a017","#fde68a","#ffffff","#b45309"];const a=[];
    for(let i=0;i<22;i++)a.push({x:(i*41)%100,d:(2.4+((i*17)%14)/10).toFixed(2),r:(-((i*23)%36)/10).toFixed(2),c:c[i%c.length],w:4+((i*5)%4)});
    return a;},[]);
  return(
    <div aria-hidden="true" style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none",background:"transparent"}}>
      <style>{"@keyframes cpmGala946Cor{0%{transform:translateY(-12vh) rotate(0deg)}100%{transform:translateY(118vh) rotate(400deg)}}"}</style>
      {vinto&&_cor.map((k,i)=>(<span key={"c"+i} style={{position:"absolute",left:k.x+"%",top:"-6%",width:k.w,height:k.w*1.7,
        background:k.c,borderRadius:3,animation:"cpmGala946Cor "+k.d+"s linear infinite",animationDelay:k.r+"s"}}/>))}
      <StrisciaScena948 club={club} tono={vinto?"#d4a017":null}/>
    </div>);
}
/* [giro 516 · PO-737] TAGLIA DI UN CORPO SCHELETRATO, misurata sui vertici dopo la pelle (SkinnedMesh.boneTransform, la stessa somma
   pesata che fa la scheda grafica): altezza, larghezza e profondita' del riquadro in metri di mondo, vertici misurati e vertici rotti
   (indice d'osso fuori dallo scheletro o coordinata non finita). Solo banco (__CPM_PRES516). */
function misura516(root){try{if(!root)return null;root.updateMatrixWorld(true);const v=new THREE.Vector3(),mn=[Infinity,Infinity,Infinity],mx=[-Infinity,-Infinity,-Infinity];let n=0,rotti=0;
  root.traverse(m=>{if(!m.isSkinnedMesh||!m.visible||!m.skeleton)return;const P=m.geometry.attributes.position,J=m.geometry.attributes.skinIndex,nb=m.skeleton.bones.length;const passo=Math.max(1,Math.floor(P.count/1500));
    for(let i=0;i<P.count;i+=passo){let ok=true;if(J)for(let k=0;k<4;k++){const j=k===0?J.getX(i):k===1?J.getY(i):k===2?J.getZ(i):J.getW(i);if(!(j>=0&&j<nb&&Math.floor(j)===j)){ok=false;break;}}
      if(ok){try{m.boneTransform(i,v);v.applyMatrix4(m.matrixWorld);}catch(_e){ok=false;}}
      if(!ok||!isFinite(v.x+v.y+v.z)){rotti++;continue;}n++;mn[0]=Math.min(mn[0],v.x);mn[1]=Math.min(mn[1],v.y);mn[2]=Math.min(mn[2],v.z);mx[0]=Math.max(mx[0],v.x);mx[1]=Math.max(mx[1],v.y);mx[2]=Math.max(mx[2],v.z);}});
  const r=x=>+x.toFixed(3);return {n,rotti,alto:n?r(mx[1]-mn[1]):0,largo:n?r(mx[0]-mn[0]):0,fondo:n?r(mx[2]-mn[2]):0,piedi:n?r(mn[1]):null};}catch(e){return {errore:String(e).slice(0,120)};}}
function GalaStage3D({beat,heroWins,avatarId=0,seed=7,act=0,senzaCorpi=false}){
  const ref=React.useRef(null);const st=React.useRef({beat:0,heroWins:false,act:0});
  st.current.beat=beat;st.current.heroWins=!!heroWins;st.current.act=act|0;/* [7.144.0] atto corrente → alternanza presentatori */
  React.useEffect(()=>{
    const host=ref.current;if(!host)return;
    if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch(_e){return;}
    const W=()=>host.clientWidth||360,H=()=>host.clientHeight||640;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.setSize(W(),H());renderer.setClearColor(0x07060c,1);
    try{renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;}catch(_e){}
    host.appendChild(renderer.domElement);renderer.domElement.style.cssText="position:absolute;inset:0;width:100%;height:100%;";
    const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x07060c,10,26);
    if(typeof sviluppoColore178==='function')sviluppoColore178(renderer,scene,{luce:LUCE178.gala,nome:'gala'});/* [giro 178 · D6] lo sviluppo del colore della partita */
    const cam=new THREE.PerspectiveCamera(46,W()/H(),0.1,60);cam.position.set(0,2.2,8.6);
    /* [giro 47 · PO-137] MISURATO nel censimento del gala' (412 e 360 px): sul telefono in verticale il campo ORIZZONTALE di una
       camera a 46° e' di ~21°, e i due presentatori a |x|=1,62-1,72 uscivano tagliati dai bordi. In verticale il fov si allarga
       quanto basta a tenere il campo orizzontale di un'inquadratura 0,62 (tetto 66°). Rosso __CPM_NO_GALAFOV137. */
    const _fov137=()=>{const a=cam.aspect,_no=(typeof window!=='undefined'&&window.__CPM_NO_GALAFOV137);
      cam.fov=(!_no&&a<0.62)?Math.min(66,2*Math.atan(Math.tan(23*Math.PI/180)*0.62/a)*180/Math.PI):46;cam.updateProjectionMatrix();
      if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST){try{window.__CPM_GALAFOV137={fov:+cam.fov.toFixed(1),aspect:+a.toFixed(3)};}catch(_e){}}};_fov137();
    // ── varietà SEEDATA: genere/outfit del presentatore, tema luci, taglio di camera ──
    const _s=(seed>>>0)||7;const R=n=>(((Math.imul((_s+Math.imul(n,2654435761))>>>0,1664525)+1013904223)>>>0)/4294967296);
    const female=R(1)<0.5;
    const OUT=female?[0x2a1420,0x1a2236,0x141821][Math.floor(R(2)*3)]:[0x14161c,0x181d2c][Math.floor(R(2)*2)];/* tailleur bordeaux/navy/nero · smoking nero/blu notte */
    const pSkin=(typeof SKIN_TONES!=='undefined'&&SKIN_TONES[Math.floor(R(3)*SKIN_TONES.length)])||'#d9a77f';
    const pHair=female?['#171008','#3a2410','#6b4a1e','#8a6530'][Math.floor(R(4)*4)]:['#171008','#3a2410','#4d5157'][Math.floor(R(4)*3)];
    const pH=female?1.66+R(5)*0.08:1.74+R(5)*0.08;
    const warmTheme=R(6)<0.7;/* oro caldo vs platino freddo */
    const camVX=(R(7)-0.5)*0.5;
    const _cue=(c)=>{try{if(typeof cpmEmit==="function")cpmEmit("GalaCue",{cue:c});}catch(_e){}};/* predisposizione audio layer */
    // ── luci da gala (key/fill/rim + spot trofeo) ──
    scene.add(new THREE.AmbientLight(0x8090b0,0.4));
    const key=new THREE.PointLight(warmTheme?0xffd9a0:0xdfe8ff,1.25,32);key.position.set(-2.5,6,5);scene.add(key);
    const fill=new THREE.PointLight(0x9fb2d8,0.45,24);fill.position.set(3,3.4,4);scene.add(fill);
    const rim=new THREE.PointLight(0xcfe0ff,0.8,22);rim.position.set(0,5.5,-4.5);scene.add(rim);
    const tSpot=new THREE.PointLight(warmTheme?0xffd24a:0xe8f0ff,1.0,7);tSpot.position.set(0,3.2,-0.6);scene.add(tSpot);
    // ── palco: pedana + tappeto + anello + fondale a pannelli + colonne luminose + LED laterali ──
    const floor=new THREE.Mesh(new THREE.CylinderGeometry(6.8,6.8,0.22,48),new THREE.MeshStandardMaterial({color:0x14161f,roughness:0.32,metalness:0.5}));floor.position.y=-0.11;scene.add(floor);
    {const cc=document.createElement('canvas');cc.width=128;cc.height=128;const cx2=cc.getContext('2d');cx2.fillStyle='#3a0f1c';cx2.fillRect(0,0,128,128);let ns=_s;for(let i=0;i<420;i++){ns=(ns*1664525+1013904223)>>>0;const xx=ns%128;ns=(ns*1664525+1013904223)>>>0;const yy=ns%128;cx2.fillStyle='rgba(0,0,0,0.18)';cx2.fillRect(xx,yy,2,2);}
      const ct=new THREE.CanvasTexture(cc);ct.wrapS=ct.wrapT=THREE.RepeatWrapping;ct.repeat.set(3,3);
      const carpet=new THREE.Mesh(new THREE.CircleGeometry(4.6,40),new THREE.MeshStandardMaterial({map:ct,roughness:0.95}));carpet.rotation.x=-Math.PI/2;carpet.position.y=0.005;scene.add(carpet);}
    const ring=new THREE.Mesh(new THREE.TorusGeometry(4.62,0.04,10,72),new THREE.MeshBasicMaterial({color:warmTheme?0xd4a017:0xbcd2ff}));ring.rotation.x=Math.PI/2;ring.position.y=0.03;scene.add(ring);
    const back=new THREE.Mesh(new THREE.PlaneGeometry(34,15),new THREE.MeshBasicMaterial({color:0x0a0d16}));back.position.set(0,6,-8);scene.add(back);
    for(let i=0;i<5;i++){const pn=new THREE.Mesh(new THREE.PlaneGeometry(3.3,9),new THREE.MeshStandardMaterial({color:0x111524,roughness:0.4,metalness:0.4}));pn.position.set(-6.6+i*3.3,4.6,-7.4+((i%2)?0.5:0));scene.add(pn);}
    {const g=new THREE.BufferGeometry();const n=90;const arr=new Float32Array(n*3);for(let i=0;i<n;i++){arr[i*3]=((i*97)%320)/10-16;arr[i*3+1]=1.5+((i*61)%120)/10;arr[i*3+2]=-7.3;}g.setAttribute('position',new THREE.BufferAttribute(arr,3));scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:warmTheme?0xd4a017:0xbcd2ff,size:0.05,transparent:true,opacity:0.7})));}
    const colMs=[];[[-5.2],[-3.2],[3.2],[5.2]].forEach((cx3,i)=>{const cm=new THREE.MeshStandardMaterial({color:0x141828,roughness:0.35,metalness:0.3,emissive:warmTheme?0xd4a017:0x9fc5ff,emissiveIntensity:0.28});
      const c=new THREE.Mesh(new THREE.BoxGeometry(0.28,7.2,0.28),cm);c.position.set(cx3[0],3.6,-6.4);scene.add(c);colMs.push(cm);});
    // LED laterali «GALA»
    {const lc=document.createElement('canvas');lc.width=512;lc.height=96;const lx=lc.getContext('2d');lx.fillStyle='#0c0f1a';lx.fillRect(0,0,512,96);lx.fillStyle=warmTheme?'#d4a017':'#bcd2ff';lx.font='900 52px Arial';lx.textAlign='center';lx.textBaseline='middle';lx.fillText('★ GALA ★',256,48);
      const lt=new THREE.CanvasTexture(lc);[[-6.2,0.9],[6.2,-0.9]].forEach(pp=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(4.2,0.8),new THREE.MeshBasicMaterial({map:lt}));m.position.set(pp[0],2.6,-5.6);m.rotation.y=pp[1]*0.5;scene.add(m);});}
    // coni spot dinamici
    const cones=[];[[-2.6,0x9fc5ff],[0,0xffe2ad],[2.6,0x9fc5ff]].forEach((cd,i)=>{
      const cone=new THREE.Mesh(new THREE.ConeGeometry(1.15,7.5,20,1,true),new THREE.MeshBasicMaterial({color:cd[1],transparent:true,opacity:0.10,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}));
      cone.position.set(cd[0],3.75,-1.2);scene.add(cone);cones.push(cone);});
    // ── podio + TROFEO PBR sotto spot ──
    const podMat=new THREE.MeshStandardMaterial({color:0x232838,roughness:0.35,metalness:0.4});
    const p1=new THREE.Mesh(new THREE.BoxGeometry(2.6,0.35,1.7),podMat);p1.position.set(0,0.175,-1.2);scene.add(p1);
    const p2=new THREE.Mesh(new THREE.BoxGeometry(1.8,0.35,1.3),podMat);p2.position.set(0,0.52,-1.2);scene.add(p2);
    const col=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.2,0.9,14),new THREE.MeshStandardMaterial({color:0x2e3448,roughness:0.28,metalness:0.55}));col.position.set(0,1.15,-1.2);scene.add(col);
    const gold=new THREE.MeshStandardMaterial({color:0xe8b428,emissive:0x6a4d0a,emissiveIntensity:0.35,roughness:0.16,metalness:1.0});
    const trophy=new THREE.Group();
    const tb=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.2,0.09,14),gold);trophy.add(tb);
    const tq=new THREE.Mesh(new THREE.BoxGeometry(0.30,0.05,0.30),new THREE.MeshStandardMaterial({color:0x1a1d29,roughness:0.3,metalness:0.5}));tq.position.y=-0.06;trophy.add(tq);
    const ts=new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.07,0.3,10),gold);ts.position.y=0.19;trophy.add(ts);
    const tc=new THREE.Mesh(new THREE.SphereGeometry(0.19,16,12,0,Math.PI*2,0,Math.PI*0.62),gold);tc.scale.y=1.25;tc.position.y=0.46;trophy.add(tc);
    [[-1],[1]].forEach(sx=>{const h=new THREE.Mesh(new THREE.TorusGeometry(0.1,0.022,8,18,Math.PI*1.25),gold);h.position.set(sx[0]*0.2,0.5,0);h.rotation.z=sx[0]*-0.5;trophy.add(h);});
    trophy.position.set(0,1.62,-1.2);scene.add(trophy);
    // ── PUBBLICO in silhouette (3 file oltre il bordo palco) + fotografi con flash ──
    /* [24/09 POC — commento PO sull'anteprima «togli gli spettatori 3D, migliora la scena»] le 27 sagome del pubblico davanti
       al palco non si costruiscono piu' (restano i flash dei fotografi). Rosso __CPM_NO_GALA23. */
    const crowd=[];if(typeof window!=='undefined'&&window.__CPM_NO_GALA23){const cm=new THREE.MeshStandardMaterial({color:0x10121c,roughness:0.95});
      for(let r2=0;r2<3;r2++)for(let i2=0;i2<9;i2++){const g=new THREE.Group();
        const b=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.22,0.8,7),cm);b.position.y=0.4;g.add(b);
        const h=new THREE.Mesh(new THREE.SphereGeometry(0.115,8,7),cm);h.position.y=0.95;g.add(h);
        g.position.set(-5.8+i2*1.45+((r2%2)?0.5:0),0,4.7+r2*0.95);g._ph=(i2*37+r2*53)%97;scene.add(g);crowd.push(g);}}
    /* [giro 47 · PO-137] MISURATO nel censimento: lo sprite del flash era senza texture, cioe' un QUADRATO bianco di 0,38 m a 4 m
       dalla camera — quello a x=-0,1 si accendeva davanti al podio come un riquadro lattiginoso. Ora e' un bagliore rotondo
       (gradiente radiale, una texture per tutti). Rosso __CPM_NO_FLASH137. */
    let _flTx137=null;if(!(typeof window!=='undefined'&&window.__CPM_NO_FLASH137)){try{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
      const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(0.25,'rgba(255,250,235,0.85)');r.addColorStop(1,'rgba(255,240,210,0)');g.fillStyle=r;g.fillRect(0,0,64,64);_flTx137=new THREE.CanvasTexture(c);}catch(_e){}}
    if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST){try{window.__CPM_FLASH137={tondo:!!_flTx137};}catch(_e){}}
    const flashes=[];for(let i=0;i<7;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial(_flTx137?{map:_flTx137,color:0xffffff,transparent:true,opacity:0,depthWrite:false}:{color:0xffffff,transparent:true,opacity:0}));
      sp.position.set(-4.6+i*1.5,1.35+((i*37)%3)*0.35,4.5+((i*53)%2)*0.8);sp.scale.setScalar(0.38);scene.add(sp);flashes.push({sp,t:-1});}
    const flashLight=new THREE.PointLight(0xffffff,0,12);flashLight.position.set(0,2.6,3.4);scene.add(flashLight);
    // ── fallback PROCEDURALE elegante (mai scena vuota, mai tenuta sportiva) ──
    const fig=new THREE.Group();
    {const suit=new THREE.MeshStandardMaterial({color:OUT,roughness:0.55});
     const shirtM=new THREE.MeshStandardMaterial({color:0xf0eee6,roughness:0.7});
     const skinM=new THREE.MeshStandardMaterial({color:new THREE.Color(pSkin),roughness:0.78});
     const legs=new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.18,0.84,10),suit);legs.position.y=0.42;fig.add(legs);
     const torso=new THREE.Mesh(new THREE.CylinderGeometry(0.19,0.16,0.62,10),suit);torso.position.y=1.1;fig.add(torso);
     const chest=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.32,0.05),shirtM);chest.position.set(0,1.18,0.15);fig.add(chest);
     const bow=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.035,0.03),new THREE.MeshStandardMaterial({color:0x0d0d10,roughness:0.5}));bow.position.set(0,1.33,0.16);fig.add(bow);
     const head=new THREE.Mesh(new THREE.SphereGeometry(0.148,14,12),skinM);head.position.y=1.6;fig.add(head);
     const hair=new THREE.Mesh(new THREE.SphereGeometry(0.15,14,10,0,Math.PI*2,0,Math.PI*0.5),new THREE.MeshStandardMaterial({color:new THREE.Color(pHair),roughness:0.55,metalness:0.08}));hair.position.y=1.63;fig.add(hair);
     const aM=suit;[[-1],[1]].forEach(sx=>{const a=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.045,0.52,8),aM);a.position.set(sx[0]*0.235,1.12,0);a.rotation.z=sx[0]*0.18;fig.add(a);});
     fig.position.set(1.62,0,-0.62);fig.rotation.y=-0.5;/* [7.85.0 collaudo PO opzione 2] figura procedurale NON aggiunta: cerimonia SENZA persone
       [7.328.0 collaudo PO «le gambe dei cerimonieri sono all'interno del palco»] x 1.05→1.72: il podio p1 è un
       box 2.6×1.7 centrato in (0,-1.2) → footprint x∈[-1.3,1.3], z∈[-2.05,-0.35], alto 0.35 — i presentatori a
       x=±1.05/-1.15 stavano DENTRO quel footprint e le gambe compenetravano la pedana fino allo stinco. Ora i
       lati del podio sono davvero AI LATI (|x|=1.62 = bordo 1.3 + ~0.32 di margine corpo/abito; il wide beat-0 arretra a z 9.3 per tenerli in frame). */}
    // ── coriandoli ──
    const confSys=[];[[0xd4a017,60],[0xffffff,40],[0xa3263a,40]].forEach(cd=>{
      const g=new THREE.BufferGeometry();const n=cd[1];const arr=new Float32Array(n*3);const vel=new Float32Array(n);
      for(let i=0;i<n;i++){arr[i*3]=((i*73)%140)/20-3.5;arr[i*3+1]=4+((i*37)%80)/20;arr[i*3+2]=-2.5+((i*53)%60)/20;vel[i]=0.35+((i*29)%40)/55;}
      g.setAttribute('position',new THREE.BufferAttribute(arr,3));
      const m=new THREE.PointsMaterial({color:cd[0],size:0.075,transparent:true,opacity:0});
      const pts=new THREE.Points(g,m);pts._vel=vel;scene.add(pts);confSys.push(pts);});
    // ── BUSTA 3D (in mano al presentatore quando il CH38 aggancia; sennò al petto del fallback) ──
    const env=new THREE.Group();
    const envM=new THREE.MeshStandardMaterial({color:0xf4f1e8,roughness:0.6});
    const envBody=new THREE.Mesh(new THREE.BoxGeometry(0.20,0.13,0.012),envM);env.add(envBody);
    const envFlap=new THREE.Mesh(new THREE.PlaneGeometry(0.20,0.085),new THREE.MeshStandardMaterial({color:0xe9e5d8,roughness:0.6,side:THREE.DoubleSide}));
    envFlap.position.set(0,0.065,0.008);envFlap.geometry.translate(0,-0.0425,0);env.add(envFlap);
    const envCard=new THREE.Mesh(new THREE.PlaneGeometry(0.165,0.105),new THREE.MeshStandardMaterial({color:warmTheme?0xd4a017:0xbcd2ff,emissive:warmTheme?0x8a6a10:0x5a70a0,emissiveIntensity:0.4,side:THREE.DoubleSide}));
    envCard.position.set(0,0.01,-0.012);env.add(envCard);
    env.position.set(0.78,1.28,-0.72);env.rotation.y=-0.5;scene.add(env);env.visible=false;/* [7.85.0 opzione 2] busta nascosta: era pensata in mano al presentatore → senza persone floaterebbe orfana; la cerimonia resta trofeo + podio + faretti + coriandoli + pubblico in silhouette */
    // ── avatar CH38: PRESENTATORE elegante + (al reveal) VINCITORE = avatar carriera ──
    const _glbRootsG=[];const _mixersG=[];let presM=null,presF=null,heroAv=null,_heroLift=null,_heroLiftOn=false;
    const _gv=new THREE.Vector3(),_gv2=new THREE.Vector3();
    const _gq=new THREE.Quaternion(),_gq2=new THREE.Quaternion(),_ge=new THREE.Euler();/* [7.143.0] busta bone-parented */
    let _bodyG=null,_idleG=null,_liftG=null,_walkG=null,_kw51=false;/* [7.999.51] _kw51: _bodyG e' il corpo della partita (korward), vestito in smoking da mkTux51 */
    const hAv=(typeof AVATARS!=='undefined'&&AVATARS[(((avatarId|0)%AVATARS.length)+AVATARS.length)%AVATARS.length])||{skin:'#f0c8a0',hair:'#3a2410'};
    const _ce431=corpoEroe431(avatarId),heroH=_ce431.height,heroG=_ce431.girth;/* [giro 431 PO-685] dalla figurina */
    const mkElegant=(o)=>{/* CH38 in abito: giacca=shirt · pantaloni=shorts+socks in tinta · scarpe eleganti · camicia V + papillon su Spine2 · (donna) chioma 3 masse */
      const av=THREE.SkeletonUtils.clone(_bodyG.scene);
      const bb=new THREE.Box3().setFromObject(av);const hh=Math.max(0.1,bb.max.y-bb.min.y);const sc=(o.height||1.76)/hh;av.scale.set(sc*(o.girth||0.96),sc,sc*(o.girth||0.96));
      av.traverse(m=>{if(!m.isMesh)return;m.frustumCulled=false;const n=(m.name||"").toLowerCase();
        const setStd=(hex,rough)=>{m.material=new THREE.MeshStandardMaterial({color:new THREE.Color(hex),roughness:(rough!=null?rough:0.6),metalness:0.04,skinning:true});m.material.emissive=new THREE.Color(hex).multiplyScalar(0.05);};
        if(n.indexOf('shirt')>=0)setStd(o.suit,0.55);
        else if(n.indexOf('shorts')>=0)setStd(o.suit,0.62);
        else if(n.indexOf('socks')>=0)setStd(o.suit,0.66);
        else if(n.indexOf('shoes')>=0)setStd(0x0d0d10,0.25);
        else if(n.indexOf('hair')>=0){m.material=new THREE.MeshStandardMaterial({color:new THREE.Color(o.hair||'#221408'),roughness:0.5,metalness:0.1,skinning:true});}
        else if(n.indexOf('body')>=0&&m.material){m.material=m.material.clone();const sk=new THREE.Color(o.skin||'#d9a77f');m.material.color=sk;if('emissive'in m.material)m.material.emissive=sk.clone().multiplyScalar(0.09);if('roughness'in m.material)m.material.roughness=0.78;if('metalness'in m.material)m.material.metalness=0.0;}});
      av.position.copy(o.at);av.rotation.y=o.rotY;scene.add(av);_glbRootsG.push(av);
      const rec={root:av,bones:{}};av.updateMatrixWorld(true);
      av.traverse(b=>{if(!b.isBone)return;const bn=b.name||"";
        if(/mixamorig\d*Head$/i.test(bn))rec.bones.head=b;
        else if(/mixamorig\d*Spine2$/i.test(bn))rec.bones.spine=b;
        else if(/mixamorig\d*LeftArm$/i.test(bn))rec.bones.lArm=b;
        else if(/mixamorig\d*LeftForeArm$/i.test(bn))rec.bones.lFore=b;
        else if(/mixamorig\d*LeftHand$/i.test(bn))rec.bones.lHand=b;
        else if(/mixamorig\d*RightArm$/i.test(bn))rec.bones.rArm=b;
        else if(/mixamorig\d*RightForeArm$/i.test(bn))rec.bones.rFore=b;
        else if(/mixamorig\d*RightHand$/i.test(bn))rec.bones.rHand=b;
        else if(/mixamorig\d*Hips$/i.test(bn))rec.bones.hips=b;});
      // [7.68.0 collaudo PO «non sono vestiti da cerimonia»] PANTALONI da cerimonia: due cilindri scuri appesi
      //   all'osso HIPS (stesso orientamento noto della camicia sullo Spine2: +Y su → -Y giù) → coprono
      //   shorts+gambe nude+calzettoni del CH38 (che leggono come una TUTA). Bone-space u=1/scale (pattern vest 7.50.0).
      try{if(rec.bones.hips){const hb=rec.bones.hips;hb.getWorldScale(_gv);const u=1/(_gv.y||1);
        const trM=new THREE.MeshStandardMaterial({color:new THREE.Color(o.suit),roughness:0.6,metalness:0.04});
        [[-0.075],[0.075]].forEach(sx=>{const tr=new THREE.Mesh(new THREE.CylinderGeometry(0.085*u,0.066*u,1.02*u,12),trM);tr.position.set(sx[0]*u,-0.52*u,0.01*u);hb.add(tr);});}}catch(_e){}
      try{if(rec.bones.spine){const b=rec.bones.spine;b.getWorldScale(_gv);const u=1/(_gv.y||1);
        const vst=new THREE.Mesh(new THREE.PlaneGeometry(0.055*u,0.16*u),new THREE.MeshBasicMaterial({color:0xf2efe6,side:THREE.DoubleSide}));vst.position.set(0,0.02*u,0.152*u);vst.rotation.x=-0.1;b.add(vst);
        if(!o.female){const bw=new THREE.Mesh(new THREE.BoxGeometry(0.055*u,0.02*u,0.015*u),new THREE.MeshBasicMaterial({color:0x0d0d10}));bw.position.set(0,0.115*u,0.15*u);b.add(bw);}}}catch(_e){}
      try{if(o.female&&rec.bones.head){const hd=rec.bones.head;hd.getWorldScale(_gv);const u=1/(_gv.y||1);
        const hm=new THREE.MeshStandardMaterial({color:new THREE.Color(o.hair),roughness:0.5,metalness:0.12});
        const g=new THREE.Group();
        const cp=new THREE.Mesh(new THREE.SphereGeometry(0.112*u,18,14,0,Math.PI*2,0,Math.PI*0.58),hm);cp.scale.set(1.0,0.92,1.06);cp.position.set(0,0.118*u,-0.030*u);g.add(cp);
        const fl=new THREE.Mesh(new THREE.CylinderGeometry(0.078*u,0.048*u,0.28*u,16,1),hm);fl.rotation.x=0.18;fl.position.set(0,-0.05*u,-0.105*u);g.add(fl);
        const tip=new THREE.Mesh(new THREE.SphereGeometry(0.046*u,12,8),hm);tip.position.set(0,-0.195*u,-0.13*u);g.add(tip);
        hd.add(g);}}catch(_e){}
      if(_idleG&&_idleG.animations&&_idleG.animations[0]){const mx=new THREE.AnimationMixer(av);const a=mx.clipAction(_idleG.animations[0]);a.play();a.timeScale=0.15;mx.setTime(R(31)*1.6);_mixersG.push(mx);rec.mx=mx;}
      return rec;};
    /* [7.143.0 task #108] PRESENTATORE REALISTICO (Rocketbox Male_Adult_03, giacca) — SOLO l'actor: il CH38
       «disegnato malissimo» resta rimosso (7.85.0 opzione 2); se il file manca la cerimonia resta senza persone.
       Stesso pattern rig-agnostico dell'intervista (7.142.0): scala/ricentraggio dalle ossa, matcher tollerante
       Biped+mixamo, posa world-space, curl delle 5 dita, tick su base-quaternion. La BUSTA torna visibile e
       viene tenuta al petto nella mano sinistra (tracking world-space già esistente). */
    const mkActorG=(g,o)=>{try{
      _corpo948();const av=THREE.SkeletonUtils.clone(g.scene);
      av.updateMatrixWorld(true);
      let _yMin=Infinity,_yMax=-Infinity;const _bv=new THREE.Vector3();
      av.traverse(bb=>{if(!bb.isBone)return;bb.getWorldPosition(_bv);if(_bv.y<_yMin)_yMin=_bv.y;if(_bv.y>_yMax)_yMax=_bv.y;});
      let hh=_yMax-_yMin;if(!(hh>0.01)){const bb2=new THREE.Box3().setFromObject(av);hh=Math.max(0.1,bb2.max.y-bb2.min.y);}
      const sc=(o.height||1.76)/hh;av.scale.setScalar(sc);
      av.traverse(m=>{if(m.isMesh)m.frustumCulled=false;});
      av.position.copy(o.at);av.rotation.y=o.rotY;scene.add(av);_glbRootsG.push(av);
      av.updateMatrixWorld(true);
      {let xm=Infinity,xM=-Infinity,ym=Infinity,zm=Infinity,zM=-Infinity;
       av.traverse(bb=>{if(!bb.isBone)return;bb.getWorldPosition(_bv);if(_bv.x<xm)xm=_bv.x;if(_bv.x>xM)xM=_bv.x;if(_bv.y<ym)ym=_bv.y;if(_bv.z<zm)zm=_bv.z;if(_bv.z>zM)zM=_bv.z;});
       if(isFinite(xm)){av.position.x+=o.at.x-(xm+xM)/2;av.position.z+=o.at.z-(zm+zM)/2;av.position.y+=-ym;av.updateMatrixWorld(true);}}
      const rec={root:av,bones:{},actor:true};
      av.traverse(bb=>{if(!bb.isBone)return;const bn=(bb.name||"").replace(/[:_. ]/g,"").toLowerCase();
        if(/head$/.test(bn))rec.bones.head=bb;
        else if(/spine2$/.test(bn))rec.bones.spine=bb;
        else if(/rightforearm$|rforearm$/.test(bn))rec.bones.rFore=bb;
        else if(/leftforearm$|lforearm$/.test(bn))rec.bones.lFore=bb;
        else if(/rightarm$|rupperarm$/.test(bn))rec.bones.rArm=bb;
        else if(/leftarm$|lupperarm$/.test(bn))rec.bones.lArm=bb;
        else if(/righthand$|rhand$/.test(bn))rec.bones.rHand=bb;
        else if(/lefthand$|lhand$/.test(bn))rec.bones.lHand=bb;});
      rec.rotQ=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),o.rotY);
      const _axF=new THREE.Vector3(0,0,1).applyQuaternion(rec.rotQ),_axL=new THREE.Vector3(1,0,0).applyQuaternion(rec.rotQ);
      rec.axisRot=(bone,axis,ang)=>{if(!bone||!bone.parent)return;av.updateMatrixWorld(true);
        const pw=new THREE.Quaternion();bone.parent.getWorldQuaternion(pw);
        const rq=new THREE.Quaternion().setFromAxisAngle(axis,ang);
        bone.quaternion.copy(pw.clone().invert().multiply(rq).multiply(pw).multiply(bone.quaternion.clone()));};
      /* [7.147.0 collaudo PO «braccio monco»] adduzione destra 1.10→0.88 + gomito avanti 0.45: a 1.10 il braccio
         si INFILAVA nella mesh del torso (maglione/giacca larghi) e l'avambraccio spariva = «monco». Sinistro più
         ALZATO (0.55/1.35): la busta sta davanti al petto, chiaramente in mano. Convergiuto sul viewer con M02. */
      rec.axisRot(rec.bones.rArm,_axF,0.88);rec.axisRot(rec.bones.rFore,_axL,-0.45);/* destro giù, mano avanti dal fianco */
      rec.axisRot(rec.bones.lArm,_axF,-0.55);rec.axisRot(rec.bones.lFore,_axL,-1.35);/* sinistro piegato: busta al petto */
      av.traverse(bb=>{if(!bb.isBone)return;const fn=(bb.name||"").replace(/[^a-zA-Z0-9]/g,"").toLowerCase();
        if(fn.indexOf('finger')<0)return;const isTh=/finger0\d?$/.test(fn);
        const isL=fn.indexOf('lfinger')>=0||fn.indexOf('leftfinger')>=0;
        bb.rotation.z+=(isL?0.42:0.30)*(isTh?0.3:1);});/* sx pugno morbido (regge la busta), dx rilassato */
      rec.axes={left:_axL,up:new THREE.Vector3(0,1,0)};
      rec.pose0={hq:rec.bones.head?rec.bones.head.quaternion.clone():null,sq:rec.bones.spine?rec.bones.spine.quaternion.clone():null};
      if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST){try{(window.__CPM_ACTOR_G=window.__CPM_ACTOR_G||[]).push({hh:hh,sc:sc,bones:Object.keys(rec.bones)});}catch(_e){}}/* [7.144.0] array: uomo+donna */
      return rec;
    }catch(_e){return null;}};
    if(!senzaCorpi&&typeof loadGLB==="function"&&window.__CPM_GLB!==false){
      /* [7.144.0 collaudo PO «la cerimonia sia con DONNA che UOMO che si alternano all'apertura delle buste»]
         DUE presentatori Rocketbox ai lati del podio: uomo (Male_Adult_03, giacca) a destra + donna
         (Female_Adult_11, abito da cerimonia) a sinistra. L'atto PARI apre la donna, il dispari l'uomo;
         la busta passa di mano ad ogni atto (re-parent). Se un file manca presenta l'altro da solo. */
      Promise.all([loadGLB('./assets/actor-presenter.glb').catch(()=>null),loadGLB('./assets/actor-presenter-f.glb').catch(()=>null)]).then(([aM,aF])=>{
        if(!THREE.SkeletonUtils||!THREE.SkeletonUtils.clone)return;
        if(aM&&aM.scene)presM=mkActorG(aM,{at:fig.position,rotY:fig.rotation.y,height:pH});
        if(aF&&aF.scene)presF=mkActorG(aF,{at:{x:-1.62,y:0,z:-0.62},rotY:0.55,height:1.70});/* [7.328.0] fuori dal footprint del podio (era -1.15 = gambe nella pedana) */
        if(presM||presF)env.visible=true;/* la busta torna in scena SOLO con chi la regge */
        if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST){try{window.__CPM_GALA52={presentatore:!!presM,presentatrice:!!presF};}catch(_e){}}
        if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST){try{window.__CPM_PRES516=()=>({presentatore:misura516(presM&&presM.root),presentatrice:misura516(presF&&presF.root)});}catch(_e){}}/* [giro 516] taglia dei presentatori, misurata sui vertici dopo la pelle */
      }).catch(()=>{});
      /* [7.999.51 PO «il momento in 3D», «in abito da sera»] l'eroe torna sul palco col CORPO DELLA PARTITA (lo stesso della festa di
         vittoria), vestito da mkTux51. Dal 7.85 _bodyG non veniva mai caricato: il vincitore non poteva salire. Rosso __CPM_NO_GALA51. */
      /* [7.999.52 PO «lascia perdere l'eroe nel gala' 3D, il risultato e' terribile… lascia solo i presentatori»] l'eroe in smoking
         non sale piu' sul palco: il corpo si carica solo col varco di prova __CPM_GALA_EROE51 (per un futuro modello d'abito vero). */
      if(typeof window!=='undefined'&&window.__CPM_GALA_EROE51&&!window.__CPM_NO_GALA51){
        /* misurato: le clip di korward-regular-anims tengono le braccia a T su questo corpo (mano a 1,51 m, 0,72 m di lato); il corpo
           della PARTITA (lod0) porta con se' idle/walk sane e la libreria PO ha mx-victory (mani a 1,85 m = trofeo sopra la testa). */
        Promise.all([loadGLB(typeof urlLod233==='function'?urlLod233('lod0'):'./assets/cgtrader-review-lod0-kit-adapter.glb'),loadGLB('./assets/cgtrader-clip-po.glb').catch(()=>null)])
          .then(([bg,po])=>{if(!bg||!bg.scene)return;const A=bg.animations||[];_bodyG=bg;_idleG={animations:[A.find(a=>a.name==='idle')].filter(Boolean)};_walkG={animations:[A.find(a=>a.name==='walk')].filter(Boolean)};
            _liftG=po?{animations:[(po.animations||[]).find(a=>a.name==='mx-victory')].filter(Boolean)}:null;_kw51=true;}).catch(()=>{});}
    }
    /* [7.999.51] SMOKING SUL CORPO DELLA PARTITA. Maglia → giacca, pantaloncini e calzettoni → pantaloni, scarpini → scarpe lucide;
       le parti nude (cosce/ginocchia/polpacci, avambracci) si coprono con TUBI appesi alle OSSA (seguono la camminata: niente
       «tuta» della 7.68, che appendeva i pantaloni solo al bacino); camicia bianca, papillon e fazzoletto sullo Spine2. */
    const mkTux51=(o)=>{_corpo948();const av=THREE.SkeletonUtils.clone(_bodyG.scene);
      const B={};av.traverse(b=>{if(b.isBone)B[(b.name||"").replace(/[:_. ]/g,"").toLowerCase()]=b;});
      av.updateMatrixWorld(true);let yT=-Infinity,yB=Infinity;if(B.head){B.head.getWorldPosition(_gv);yT=_gv.y+0.13;}av.traverse(b=>{if(b.isBone){b.getWorldPosition(_gv);if(_gv.y<yB)yB=_gv.y;}});
      const hh=(isFinite(yT)&&isFinite(yB)&&yT-yB>0.5)?(yT-yB):1.78;const sc=(o.height||1.84)/hh;av.scale.set(sc*(o.girth||1),sc,sc*(o.girth||1));/* altezza dalle OSSA: il bbox dei SkinnedMesh e' in bind-space */
      const JK=0x15161c,TR=0x101116;
      av.traverse(m=>{if(!m.isMesh)return;m.frustumCulled=false;const mn=((m.material&&m.material.name)||"").toLowerCase();
        const st=(hex,rg,mt)=>{m.material=new THREE.MeshStandardMaterial({color:new THREE.Color(hex),roughness:rg,metalness:mt||0.04,skinning:true});m.material.emissive=new THREE.Color(hex).multiplyScalar(0.06);};
        if(mn.indexOf('hypershirt')>=0)st(JK,0.46);else if(mn.indexOf('hypershorts')>=0||mn.indexOf('hyperleg')>=0)st(TR,0.52);});
      av.position.copy(o.at);av.rotation.y=o.rotY;scene.add(av);_glbRootsG.push(av);av.updateMatrixWorld(true);
      const rec={root:av,kw:true,bones:{head:B.head,spine:B.spine03,hips:B.pelvis,lArm:B.upperarml,rArm:B.upperarmr,lFore:B.lowerarml,rFore:B.lowerarmr,lHand:B.handl,rHand:B.handr}};
      const tubo=(bone,child,r0,r1,hex,ov)=>{try{if(!bone||!child)return;bone.getWorldScale(_gv);const u=1/(_gv.y||1);const d=child.position.clone();const L=d.length();if(!(L>0))return;const e=L*(ov||0);
        const g=new THREE.CylinderGeometry(r0*u,r1*u,L+2*e,14,1,true);g.translate(0,L/2,0);const t=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:hex,roughness:0.46,metalness:0.04,side:THREE.DoubleSide}));
        t.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());t.frustumCulled=false;bone.add(t);}catch(_e){}};
      ['l','r'].forEach(sd=>{tubo(B['upperarm'+sd],B['lowerarm'+sd],0.07,0.064,JK,0.18);tubo(B['lowerarm'+sd],B['hand'+sd],0.064,0.054,JK,0.16);/* maniche lunghe, sovrapposte al gomito */
        tubo(B['thigh'+sd],B['calf'+sd],0.1,0.086,TR,0.08);tubo(B['calf'+sd],B['foot'+sd],0.086,0.078,TR,0.06);});/* gamba dritta: i pantaloncini non si leggono piu' come tali */
      /* ABITO NEL SISTEMA DEL PERSONAGGIO: le ossa di questo corpo hanno assi Unreal, quindi gli offset si danno nel riferimento della
         radice (avanti = +Z, su = +Y) e si convertono nello spazio dell'osso. Prima la camicia finiva DENTRO il busto. */
      const _qR=new THREE.Quaternion(),_qB=new THREE.Quaternion(),_pB=new THREE.Vector3();
      const veste=(bone,mesh,dx,dy,dz,rz)=>{try{if(!bone)return;av.updateMatrixWorld(true);bone.getWorldPosition(_pB);const loc=av.worldToLocal(_pB.clone());loc.x+=dx;loc.y+=dy;loc.z+=dz;
        const w=av.localToWorld(loc);bone.getWorldScale(_gv);mesh.scale.set(1/_gv.x,1/_gv.y,1/_gv.z);mesh.position.copy(bone.worldToLocal(w));
        av.getWorldQuaternion(_qR);if(rz)_qR.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),rz));bone.getWorldQuaternion(_qB);mesh.quaternion.copy(_qB.invert().multiply(_qR));mesh.frustumCulled=false;bone.add(mesh);}catch(_e){}};
      const Ms=(hex,sat)=>new THREE.MeshStandardMaterial({color:hex,roughness:sat?0.22:0.5,metalness:sat?0.25:0.03,side:THREE.DoubleSide});
      const petto=B.spine03||B.spine02;
      veste(petto,new THREE.Mesh(new THREE.PlaneGeometry(0.075,0.19),new THREE.MeshBasicMaterial({color:0xf4f2ec,side:THREE.DoubleSide})),0,0.04,0.158,0);
      veste(petto,new THREE.Mesh(new THREE.BoxGeometry(0.07,0.024,0.016),new THREE.MeshBasicMaterial({color:0x07070a})),0,0.125,0.164,0);
      veste(petto,new THREE.Mesh(new THREE.PlaneGeometry(0.032,0.19),Ms(0x09090c,true)),-0.052,0.03,0.16,-0.24);
      veste(petto,new THREE.Mesh(new THREE.PlaneGeometry(0.032,0.19),Ms(0x09090c,true)),0.052,0.03,0.16,0.24);
      {const fal=new THREE.Mesh(new THREE.CylinderGeometry(0.168,0.176,0.22,24,1,true),Ms(JK,false));veste(B.pelvis,fal,0,-0.04,0,0);}/* falde della giacca: coprono i pantaloncini fino a meta' coscia */
      const mx=new THREE.AnimationMixer(av);rec.mx=mx;_mixersG.push(mx);
      if(_idleG&&_idleG.animations[0]){rec.idle=mx.clipAction(_idleG.animations[0]);rec.idle.play();rec.idle.setEffectiveWeight(0);}
      if(_walkG&&_walkG.animations[0]){rec.walk=mx.clipAction(_walkG.animations[0]);rec.walk.play();rec.walk.setEffectiveWeight(1);}
      rec.apFrac=0.4;/* mx-victory: mani sopra la testa a ~1,8 s su 4,5 */
      if(typeof window!=='undefined'&&typeof _CPM_TEST!=='undefined'&&_CPM_TEST){try{window.__CPM_GALA51={eroe:true,ossa:Object.keys(rec.bones).filter(k=>rec.bones[k]).length,camminata:!!rec.walk,attesa:!!rec.idle,trofeo:!!(_liftG&&_liftG.animations[0]),scala:+sc.toFixed(3)};}catch(_e){}}
      return rec;};
    // ── loop: beat → regia + busta + reazioni ──
    let raf=0,t0=performance.now(),_tPrevG=0,openT=0,heroIn=0,_cued={};
    const _nodG=(t,per,ph,amp)=>{const u2=((t+ph)%per)/per;return u2<0.10?Math.sin(u2/0.10*Math.PI)*amp:0;};
    const loop=()=>{
      raf=requestAnimationFrame(loop);
      const t=(performance.now()-t0)/1000;const b=st.current.beat,winB=b>=3;
      const dt=Math.min(0.06,t-_tPrevG||0.016);_tPrevG=t;_mixersG.forEach(m=>m.update(dt));
      // spot/colonne: si accendono al reveal
      cones.forEach((c,i)=>{c.rotation.z=Math.sin(t*0.5+i*2.1)*0.16;c.material.opacity=winB?0.16+Math.sin(t*2+i)*0.05:0.10+Math.sin(t*0.8+i)*0.03;});
      colMs.forEach((m2,i)=>{m2.emissiveIntensity=(winB?0.55:0.28)+Math.sin(t*1.4+i)*0.06;});
      trophy.rotation.y=t*0.45;
      // ── PRESENTATORI (actor Rocketbox, 7.144.0): DONNA e UOMO ai lati del podio che si ALTERNANO
      //    all'apertura delle buste (atto PARI → donna · dispari → uomo; se uno manca presenta l'altro).
      //    Base-QUATERNION + delta world-space (niente mixer → un += per-frame accumulerebbe, lezione 7.141.0). ──
      const actP=(((st.current.act|0)%2===0)?presF:presM)||presF||presM;
      [presM,presF].forEach(P=>{if(!P)return;const isAct=P===actP;const ph=(P===presF?1.7:0);
        if(P.pose0&&P.pose0.hq&&P.bones.head){const hd=P.bones.head;hd.quaternion.copy(P.pose0.hq);
          P.axisRot(hd,P.axes.left,(isAct?(b===2?0.30:0.04):0.02)+_nodG(t,6.2,ph*3+R(11)*4,0.08));/* l'ATTIVO al beat busta GUARDA giù (legge) */
          P.axisRot(hd,P.axes.up,Math.sin(t*0.3+ph)*0.06+(isAct&&winB?(P===presF?0.30:-0.30):0));/* al reveal si volta verso il podio (specchiato per lato) */
        }
        if(P.pose0&&P.pose0.sq&&P.bones.spine){const sp=P.bones.spine;sp.quaternion.copy(P.pose0.sq);P.axisRot(sp,P.axes.left,Math.sin(t*1.0+ph)*0.011);}});
      // ── BUSTA: PARENTATA alla mano sinistra di CHI PRESENTA (lezione mic 7.128.0) e PASSA DI MANO
      //    al cambio atto (re-parent); grip oltre le dita, faccia alla camera. Al reveal si APRE. ──
      if(actP&&actP.bones.lHand&&actP.bones.lFore){
        if(env._holder!==actP){
          if(env._holder&&env._holder.bones.lHand){try{env._holder.bones.lHand.remove(env);}catch(_e){}}
          actP.bones.lHand.add(env);actP.bones.lHand.getWorldScale(_gv);env._ws=(_gv.x||1);env.scale.setScalar(1/env._ws);env._holder=actP;}
        actP.root.updateMatrixWorld(true);
        actP.bones.lHand.getWorldPosition(_gv);actP.bones.lFore.getWorldPosition(_gv2);
        _gv2.subVectors(_gv,_gv2).normalize();/* avambraccio→mano = verso le dita */
        actP.bones.lHand.getWorldQuaternion(_gq);
        _gv2.multiplyScalar(0.085);_gv2.y+=0.02;_gv2.z+=0.03;
        _gv2.applyQuaternion(_gq2.copy(_gq).invert()).multiplyScalar(1/env._ws);
        env.position.copy(_gv2);
        _gq2.setFromEuler(_ge.set(-0.35,actP.root.rotation.y+0.3,0));
        env.quaternion.copy(_gq).invert().multiply(_gq2);
      }
      if(winB){openT=Math.min(1,openT+dt*0.9);if(!_cued.open){_cued.open=true;_cue("envelope_open");}}
      envFlap.rotation.x=-2.4*(openT<0.5?openT*2:1);/* prima metà: aletta */
      envCard.position.y=0.01+0.11*Math.max(0,(openT-0.45)/0.55);/* poi il cartoncino scivola su */
      // ── VINCITORE (solo se vince l'eroe): entra, riceve il trofeo, posa foto ──
      if(winB&&st.current.heroWins&&!heroAv&&_bodyG&&_kw51){heroAv=mkTux51({skin:hAv.skin,hair:hAv.hair,at:{x:3.6,y:0,z:0.4},rotY:-1.1,height:heroH,girth:heroG});
        if(_liftG&&_liftG.animations&&_liftG.animations[0]&&heroAv.mx){_heroLift=heroAv.mx.clipAction(_liftG.animations[0]);_heroLift.setLoop(THREE.LoopOnce);_heroLift.clampWhenFinished=true;}
        _cue("winner_enter");}
      if(winB&&st.current.heroWins&&!heroAv&&_bodyG&&!_kw51){heroAv=mkElegant({suit:0x14151c,skin:hAv.skin,hair:hAv.hair,female:false,at:{x:3.6,y:0,z:0.4},rotY:-1.1,height:heroH,girth:heroG});/* [7.68.0] smoking quasi-nero */
        if(_liftG&&_liftG.animations&&_liftG.animations[0]&&heroAv.mx){_heroLift=heroAv.mx.clipAction(_liftG.animations[0]);_heroLift.setLoop(THREE.LoopOnce);_heroLift.clampWhenFinished=true;}
        _cue("winner_enter");}
      if(heroAv){heroIn=Math.min(1,heroIn+dt*0.32);const e2=heroIn*heroIn*(3-2*heroIn);
        const _tx51=heroAv.kw?0:-0.95,_tz51=heroAv.kw?0.35:-0.02;/* [7.999.51] l'eroe del gala' 3D si ferma al CENTRO, davanti al podio: era sul bordo, tagliato */heroAv.root.position.x=3.6+(_tx51-3.6)*e2;heroAv.root.position.z=0.4+(_tz51-0.4)*e2;heroAv.root.rotation.y=-1.1+(0.15+1.1)*e2*0.9;/* [7.68.0] finale ACCANTO al podio (x=-0.95): il volto NON è più coperto dal trofeo · [7.328.0] z -0.35→-0.02: -0.35 è ESATTAMENTE la faccia frontale della pedana p1 → i polpacci del vincitore ci entravano; ora il corpo resta davanti con ~0.33 di margine */
        if(heroAv.walk&&heroAv.idle){const wk=heroIn<1?1:0,lf=_heroLiftOn?1:0;heroAv.walk.setEffectiveWeight(heroAv.walk.getEffectiveWeight()+(wk-heroAv.walk.getEffectiveWeight())*0.12);
          heroAv.idle.setEffectiveWeight(Math.max(0,1-heroAv.walk.getEffectiveWeight()-lf));}
        if(heroIn>=1){
          if(_heroLift){if(!_heroLiftOn){_heroLiftOn=true;_heroLift.reset().fadeIn(0.35).play();_cue("trophy_lift");}const ap=_heroLift.getClip().duration*((heroAv&&heroAv.apFrac)||0.34);if(_heroLift.time>=ap){_heroLift.time=ap;_heroLift.paused=true;}}
          else if(heroAv.bones.lArm&&heroAv.bones.rArm){/* [7.68.0] niente clip lift → posa MANUALE: braccia alzate che reggono il trofeo (prima restava sul podio) */
            heroAv.bones.lArm.rotation.set(-1.9,0,0.55);heroAv.bones.rArm.rotation.set(-1.9,0,-0.55);
            if(heroAv.bones.lFore)heroAv.bones.lFore.rotation.set(0,0,0.5);if(heroAv.bones.rFore)heroAv.bones.rFore.rotation.set(0,0,-0.5);}
          if(heroAv.bones.lHand&&heroAv.bones.rHand){heroAv.root.updateMatrixWorld(true);heroAv.bones.lHand.getWorldPosition(_gv);heroAv.bones.rHand.getWorldPosition(_gv2);trophy.position.set((_gv.x+_gv2.x)/2,(_gv.y+_gv2.y)/2+0.06,(_gv.z+_gv2.z)/2);}/* [7.68.0] trofeo SEMPRE nelle mani (indipendente dalla clip lift — era la causa del "trofeo sul podio davanti al volto") */
        } else if(heroIn>0.7){trophy.position.y=1.62;}
      }
      // ── PUBBLICO: applauso (bob) + flash più fitti al reveal ──
      crowd.forEach(g=>{g.position.y=(winB?Math.abs(Math.sin(t*5+g._ph))*0.05:Math.sin(t*1.1+g._ph)*0.012);});
      flashes.forEach(f=>{if(f.t<0&&Math.sin(t*13+f.sp.position.x*7)>(winB?0.86:0.985))f.t=0;if(f.t>=0){f.t+=0.05;const o=Math.max(0,1-f.t*3.2);f.sp.material.opacity=o;if(o>0.6)flashLight.intensity=1.4;if(f.t>0.4)f.t=-1;}});
      flashLight.intensity*=0.86;
      // ── REGIA a beat (stacchi dolci dt-corretti); i beat 1-2 inquadrano il LATO di chi presenta (7.144.0) ──
      const _psgn=actP===presF?-1:1;
      const tgt=b===0?[camVX,2.2,9.3,0,1.4,-0.8]
        :b===1?[camVX+1.35*_psgn,1.72,5.4,1.25*_psgn,1.35,-0.72]/* [7.328.0] presentatori spostati a |x|=1.72 → il lookAt li segue */
        :b===2?[camVX+1.15*_psgn,1.5,3.6,1.15*_psgn,1.25,-0.62]
        :(st.current.heroWins&&heroAv&&heroAv.kw)?(heroIn<1?[heroAv.root.position.x*0.3,1.7,7.2,heroAv.root.position.x*0.6,1.1,0.2]:[0,1.45,4.2,0,1.15,0.3])/* camminata in campo largo, trofeo in primo piano *//* [7.999.51] la camera segue l'eroe che entra e lo inquadra col trofeo alzato */
        :(st.current.heroWins&&!(typeof window!=='undefined'&&window.__CPM_NO_GALA51))?[camVX*0.5,2.05,9.0,0,1.2,-0.8]/* [7.999.52] senza eroe: campo largo, trofeo al centro e i due presentatori ai lati (a |x|=1,62 servono ~9 m in verticale) */
        :st.current.heroWins?[camVX,1.95,5.0,0,1.55,-1.05]/* [7.85.0 opzione 2] niente vincitore in scena → push-in sul TROFEO sul podio */
        :[camVX,2.0,6.6,0,1.5,-1.0];
      const k2=1-Math.exp(-dt*2.2);
      cam.position.x+=(tgt[0]-cam.position.x)*k2;cam.position.y+=(tgt[1]-cam.position.y)*k2;cam.position.z+=(tgt[2]-cam.position.z)*k2;
      cam.lookAt(tgt[3],tgt[4],tgt[5]);
      if(winB&&!_cued.win){_cued.win=true;_cue("winner_reveal");}
      confSys.forEach(ps=>{ps.material.opacity+=((winB?0.95:0)-ps.material.opacity)*0.05;
        if(ps.material.opacity>0.02){const a=ps.geometry.attributes.position.array,v=ps._vel;for(let i=0;i<v.length;i++){a[i*3+1]-=v[i]*0.033;a[i*3]+=Math.sin(t*2+i)*0.004;if(a[i*3+1]<0){a[i*3+1]=4.4;}}ps.geometry.attributes.position.needsUpdate=true;}});
      renderer.render(scene,cam);misuraCorpi212('gala',scene,cam);if(typeof window!=='undefined'&&window.__CPM_G240W)misuraPelle240('gala',renderer,scene,cam);/* [giro 212] testimone dei corpi, solo con __CPM_G212W */
    };
    loop();
    const onRs=()=>{try{renderer.setSize(W(),H());cam.aspect=W()/H();cam.updateProjectionMatrix();_fov137();}catch(_e){}};
    window.addEventListener('resize',onRs);
    return ()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',onRs);
      try{_glbRootsG.forEach(r=>{try{scene.remove(r);}catch(_e){}});
        scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.map)m.map.dispose();m.dispose();});}});renderer.dispose();host.removeChild(renderer.domElement);}catch(_e){}};
  },[]);
  return <div ref={ref} style={{position:"absolute",inset:0,overflow:"hidden"}}/>;
}
function SeasonAwardsScreen({awards,player,season,club,onContinue}){
  const{palloneOro,scarpaOro,leagueMvp,leagueTopScorer,leagueYoung,leagueTeamOfYear,youngPlayer,seasonRecord,allTime,rival}=awards;
  const lg=club?.lg||"Pro";
  const pWinsBoth=palloneOro.playerWins&&scarpaOro.playerWins;
  /* [7.999.49 parte A] «Stagione straordinaria» solo con un premio INDIVIDUALE vinto (capocannoniere, MVP, giovane dell'anno,
     Re dei Bomber o Trofeo d'Oro). La sola Squadra dell'anno ha il suo titolo, piu' sobrio. */
  const premioIndiv49=!!(leagueMvp?.playerWins||leagueTopScorer?.playerWins||leagueYoung?.playerWins||palloneOro.playerWins||scarpaOro.playerWins);
  const anyRecord=seasonRecord.beaten||allTime.beaten;

  const SectionLabel=({children})=>(
    <div style={{fontSize:FS.caption,color:TH.muted,textTransform:"uppercase",letterSpacing:1.5,fontWeight:700,marginBottom:8}}>{children}</div>
  );
  /* [24/09 POC — commento PO sull'anteprima «va standardizzata e uniformata la schermata, rendila piu' bella»] la riga del
     premio nello stile del post-partita: FIGURINA del premiato, podio in un bollino col colore della medaglia, nome e club
     su due righe, numero a destra. L'eroe ha il riquadro del marchio. Rosso __CPM_NO_PREMI23. */
  const _ScoreRowVecchia=({rank,name,val,label,isPlayer,extra})=>(
    <div style={{display:"flex",alignItems:"center",gap:10,padding:"7px 8px",borderRadius:RAD.sm,
      background:isPlayer?"#eff6ff":"transparent",
      borderLeft:isPlayer?"3px solid "+TH.primary:"3px solid transparent",marginBottom:3}}>
      <div style={{fontSize:FS.body,fontWeight:900,color:rank===0?TH.warning:rank===1?"#94a3b8":"#b0b8c1",minWidth:18}}>{rank===0?"🥇":rank===1?"🥈":"🥉"}</div>
      <div style={{flex:1,fontSize:FS.small,fontWeight:isPlayer?800:400,color:isPlayer?TH.primary:TH.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{name}{isPlayer?" 👈":""}</div>
      <div style={{fontSize:FS.body,fontWeight:700,color:isPlayer?TH.primary:TH.text}}>{val} <span style={{fontSize:FS.caption,color:TH.muted}}>{label}</span></div>
      {extra&&<div style={{fontSize:FS.caption,color:TH.muted}}>{extra}</div>}
    </div>
  );
  /* [24/09 POC — commento PO sui premi «standardizza, rendila piu' bella»] IL PODIO: tre premiati sono un podio, non una lista.
     1° al centro e piu' alto, 2° a sinistra, 3° a destra; figurina sopra ogni gradino, valore sul gradino. Con meno di tre nomi
     (o col rosso __CPM_NO_PODIO23) restano le righe. */
  const Podio23=({righe,label,extra,pari,club260,dati260})=>{const R3=righe||[];
    /* [giro 260 · decisione PO 17/11 E, dal dubbio 2 del giro 258] riga sotto la figurina: con i club piu' lunghi (FC Sampierdarena
       Primavera, Catanzarese Primavera) la riga mista «9 assist · club» o «club · 🏆 2 · OVR 84» andava su 3 righe e il taglio a 2
       ne mangiava un pezzo (misura a 375 px: colonne 103-119 px, 11 riquadri su 96 fuori regola). Ora il club ha le sue 2 righe e i
       numeri una riga sua sotto, senza a capo. Guardiano podio-260, rosso __CPM_NO_G260 (la riga mista di prima). */
    const _sep260=_g260()&&!!club260;
    if(R3.length<3||(typeof window!=='undefined'&&window.__CPM_NO_PODIO23))return <>{R3.map((c,i)=><ScoreRow key={i} rank={i} name={c.name} val={c.goals} label={label} isPlayer={!!c.isPlayer} extra={extra(c)}/>)}</>;
    const H=[64,48,38],MED=["#d4a017","#9aa4b2","#b87333"],ORD=[1,0,2];
    return(<div data-cpm="podio23" style={{display:"grid",gridTemplateColumns:"1fr 1.15fr 1fr",gap:SP.sm,alignItems:"end",margin:`${SP.sm}px 0 ${SP.xs}px`}}>
      {ORD.map(i=>{const c=R3[i],me=!!c.isPlayer;return(
        <div key={i} style={{display:"flex",flexDirection:"column",alignItems:"center",minWidth:0}}>
          {(()=>{try{return <Figurina tipo="giocatore" chiave={me?((player&&player.name)||c.name):c.name} larg={i===0?58:46}/>;}catch(_e){return null;}})()}
          <div style={{fontSize:FS.caption,fontWeight:FW.bold,color:me?TH.brandText:TH.text,marginTop:4,textAlign:"center",lineHeight:1.2,maxWidth:"100%",overflow:"hidden",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical"}}>{c.name}{me?" · tu":""}</div>
          <div style={{fontSize:FS.caption,color:TH.muted,textAlign:"center",maxWidth:"100%",overflow:"hidden",lineHeight:1.2,display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical"}}>{(_sep260?club260(c):extra(c))||"\u00a0"}</div>{/* [7.999.49 parte A] a capo invece dei puntini */}
          {_sep260&&dati260&&<div data-cpm="podio-dati260" className="cpm-num" style={{fontSize:FS.caption,color:TH.muted,textAlign:"center",maxWidth:"100%",overflow:"hidden",lineHeight:1.2,whiteSpace:"nowrap",display:"-webkit-box",WebkitLineClamp:1,WebkitBoxOrient:"vertical"}}>{dati260(c)||"\u00a0"}</div>}
          <div style={{width:"100%",height:H[i],marginTop:4,borderRadius:`${RAD.sm}px ${RAD.sm}px 0 0`,background:TH.surface2,borderTop:"4px solid "+MED[i],
            outline:me?("2px solid "+(TH.primaryBorder||TH.primary)):"none",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
            <span className="cpm-num" style={{fontSize:i===0?FS.subhead:FS.body,fontWeight:FW.black,color:TH.text,lineHeight:1}}>{c.goals}<span style={{fontSize:FS.caption,fontWeight:FW.medium,color:TH.muted,marginLeft:2}}>{label}</span></span>
            <span style={{fontSize:FS.caption,fontWeight:FW.black,color:MED[i],marginTop:2}}>{(()=>{/* [7.999.49 parte A] a gol pari stesso posto: la classifica marcatori non ha spareggi */const _p=pari?R3.findIndex(x=>x&&x.goals===c.goals):i;return (_p+1)+"°"+(pari&&R3.some((x,j)=>j!==i&&x&&x.goals===c.goals)?" pari merito":"");})()}</span>
          </div>
        </div>);})}
    </div>);};
  const ScoreRow=(pr)=>{if(typeof window!=='undefined'&&window.__CPM_NO_PREMI23)return _ScoreRowVecchia(pr);const {rank,name,val,label,isPlayer,extra}=pr;
    const med=["#d4a017","#9aa4b2","#b87333"][rank]||TH.faint;
    return(<div data-cpm="premio23" style={{display:"flex",alignItems:"center",gap:SP.md,padding:`${SP.sm}px ${SP.md}px`,borderRadius:RAD.md,marginBottom:SP.xs,
      background:isPlayer?TH.primaryTint||TH.surface2:TH.surface2,border:"1px solid "+(isPlayer?(TH.primaryBorder||TH.primary):"transparent")}}>
      <span className="cpm-num" style={{width:24,height:24,borderRadius:"50%",background:med,color:"#fff",fontSize:FS.caption,fontWeight:FW.black,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{rank+1}</span>
      <div style={{flexShrink:0}}>{(()=>{try{return <Figurina tipo="giocatore" chiave={isPlayer?((player&&player.name)||name):name} larg={34}/>;}catch(_e){return null;}})()}</div>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:FS.small,fontWeight:FW.bold,color:isPlayer?TH.brandText:TH.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{name}{isPlayer?" · tu":""}</div>
        {extra&&<div style={{fontSize:FS.caption,color:TH.muted,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{extra}</div>}
      </div>
      <div className="cpm-num" style={{fontSize:FS.bodyLg,fontWeight:FW.black,color:TH.text,flexShrink:0}}>{val}<span style={{fontSize:FS.caption,fontWeight:FW.medium,color:TH.muted,marginLeft:3}}>{label}</span></div>
    </div>);};

  /* [7.19.0 LA NOTTE DEL GALA — backlog favola] cerimonia TV a buste sopra la schermata premi (che resta
     identica sotto); solo stato locale, zero save. [7.33.0 direttiva PO «estendere la cerimonia 3D anche
     alle altre classifiche individuali (cannonieri, MVP, ecc)»] il gala è ora una SEQUENZA di premi sullo
     stesso palco 3D, in CRESCENDO: Giovane dell'Anno → Capocannoniere → MVP → Re dei Bomber → Trofeo d'Oro.
     Atti DERIVATI dai dati veri di generateSeasonAwards (top3 dove esiste, vincitore singolo altrove). */
  const _galaSeq=React.useMemo(()=>{try{const seq=[];
    const _t3=(o)=>(o&&Array.isArray(o.top3)&&o.top3.length===3)?o.top3.slice(0,3):null;
    if(leagueYoung&&leagueYoung.winner&&leagueYoung.isYoungEligible)seq.push({key:"young",e:"💎",title:"Giovane dell'Anno",sub:`Il talento U23 della ${lg}`,rows:[leagueYoung.winner],single:true});
    const _ts=_t3(leagueTopScorer);if(_ts)seq.push({key:"capo",e:"⚽",title:"Capocannoniere",sub:`I migliori marcatori della ${lg}`,rows:_ts});
    const _mv=_t3(leagueMvp);if(_mv)seq.push({key:"mvp",e:"🏅",title:"MVP della stagione",sub:`Miglior giocatore della ${lg}`,rows:_mv});
    const _sc=_t3(scarpaOro);if(_sc)seq.push({key:"scarpa",e:"👟",title:"Re dei Bomber",sub:"I migliori marcatori dei campionati europei",rows:_sc});
    const _po=_t3(palloneOro);if(_po)seq.push({key:"oro",e:"🌍",title:"Trofeo d'Oro",sub:(typeof window!=="undefined"&&window.__CPM_NO_PICCOLI85)?"I migliori calciatori d'Europa — smoking, riflettori, una busta.":"I migliori calciatori d'Europa — giudicati su OVR, gol, assist e trofei.",rows:_po});
    return seq;}catch(_e){return[];}},[]);// eslint-disable-line
  const [galaAct,setGalaAct]=React.useState(0);
  const [galaN,setGalaN]=React.useState(0);// 0 busta chiusa · 1 rivela 3° · 2 rivela 2° · 3 rivela 1°
  const [galaOff,setGalaOff]=React.useState(false);
  const _actG=_galaSeq[galaAct]||null;
  const _galaLast=galaAct>=_galaSeq.length-1;
  const _galaTop3=_actG?_actG.rows:[];
  const _galaOn=!galaOff&&!!_actG;
  const _galaNext=()=>{if(_galaLast)setGalaOff(true);else{setGalaAct(a=>a+1);setGalaN(0);}};
  /* [7.999.51 PO «il momento in 3D»] il gala' in tre tempi: APERTURA (i presentatori, quanti premi ti riguardano) → un MOMENTO
     per ogni premio che VINCI (sali sul palco in smoking e alzi il trofeo: un tocco) → RIEPILOGO degli altri premi, una riga
     ciascuno. Niente buste da aprire per i premi degli altri. Rosso __CPM_NO_GALA51 = la serata a buste di prima. */
  const _g51=!(typeof window!=='undefined'&&window.__CPM_NO_GALA51);
  const _vinti51=_galaSeq.map((a,i)=>({a,i})).filter(x=>x.a.rows&&x.a.rows[0]&&x.a.rows[0].isPlayer);
  /* [7.999.125 PO-199, scelta PO 03/10 «Busta per tutti i premi»] ogni premio della serata si apre con la sua busta, anche
     quelli che vince un altro: la suspense e' vera solo se il vincitore non e' scontato. Rosso __CPM_NO_TUTTI201 (solo i vinti). */
  const _tutti201=!(typeof window!=='undefined'&&window.__CPM_NO_TUTTI201);
  const _mom201=_tutti201?_galaSeq.map((a,i)=>({a,i})).filter(x=>x.a.rows&&x.a.rows[0]):_vinti51;
  const _altri51=_tutti201?_galaSeq.filter(a=>!(a.rows&&a.rows[0])):_galaSeq.filter(a=>!(a.rows&&a.rows[0]&&a.rows[0].isPlayer));
  const [g51,setG51]=React.useState(0);// 0 apertura · 1..N momenti · N+1 riepilogo
  /* [7.999.124 PO-199 collaudo PO 03/10 «Nel galà si deve vedere apertura della busta progressivamente dal terzo al primo, non deve
     comparire subito il vincitore del premio... un po' di suspense»] Ogni premio si apre in quattro tempi: la busta (0), il terzo
     posto (1), il secondo (2), il vincitore (3), uno ogni 1,6 s; il tasto «Avanti» accelera. Luci e coriandoli del palco 3D partono
     solo al vincitore. Supera la scelta della 7.999.51 («diretto al premio vinto»). Rosso __CPM_NO_BUSTA199 (vincitore subito). */
  /* lo stato porta il premio a cui appartiene: al cambio di premio il primo fotogramma parte gia' da 0, mai da un valore vecchio */
  const [b199,setB199]=React.useState({g:-1,rv:0});const busta199=b199.g===g51?b199.rv:0;
  React.useEffect(()=>{setB199({g:g51,rv:0});if(g51<1||(typeof window!=='undefined'&&window.__CPM_NO_BUSTA199))return;
    /* [7.999.125 scelta PO 03/10 «Un tocco per posizione»] niente timer: ogni posto si svela solo al tocco. Rosso
       __CPM_NO_TOCCO201: la busta torna automatica (1,6 s per posizione). */
    if(!(typeof window!=='undefined'&&window.__CPM_NO_TOCCO201))return;
    const ts=[1,2,3].map(k=>setTimeout(()=>setB199(x=>x.g===g51?{g:g51,rv:Math.max(x.rv,k)}:x),k*1600));return()=>ts.forEach(clearTimeout);},[g51]);
  const _galaRow=(idx,medal,big)=>{const c=_galaTop3[idx];if(!c)return null;const _me=!!c.isPlayer;return(
    <div key={idx} style={{display:"flex",alignItems:"center",gap:10,padding:big?"12px 14px":"9px 12px",borderRadius:RAD.md,marginBottom:6,background:_me?"linear-gradient(135deg,#3b2a07,#5b420c)":"rgba(255,255,255,0.06)",border:`1px solid ${_me?"#d4a017":"rgba(255,255,255,0.12)"}`,animation:"logoIn 0.5s ease-out"}}>
      <span style={{fontSize:big?26:18}}>{medal}</span>
      {/* [7.946] il viso della libreria SVG accanto al nome: niente CH38, e si riconosce chi e' */}
      {(()=>{try{return _me?<Figurina tipo="giocatore" chiave={(player&&player.name)||"eroe"} larg={Math.round((big?42:32)*5/7)}/>
        :<Figurina tipo="giocatore" chiave={c.name||"npc"} larg={Math.round((big?42:32)*5/7)}/>;}catch(_e){return null;}})()}
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:big?15:12.5,fontWeight:900,color:_me?"#fde68a":"#fff",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{c.name}{_me?" — SEI TU!":""}</div>
        <div style={{fontSize:FS.caption,color:"rgba(255,255,255,0.55)"}}>{c.club||c.league||""}{c.goals!=null?` · ${c.goals} gol`:""}{(!(typeof window!=="undefined"&&window.__CPM_NO_PICCOLI85)&&_actG.key==="oro"&&c.ovr!=null)?` · OVR ${c.ovr}`:""}{(_actG.key==="mvp"||_actG.key==="oro")&&c.assists!=null?` · ${c.assists} assist`:""}{_actG.key==="oro"?trofeiOro155(c):""}{(_actG.key==="capo"||_actG.key==="scarpa")&&_galaTop3.some((x,j)=>j!==idx&&x&&x.goals===c.goals)?" · pari merito":""}</div>{/* [7.999.49 parte A] a gol pari la classifica non ha spareggi: lo si dice */}
      </div>
    </div>);};
  return(
    <div style={{width:"100%"}}>
      {_galaOn&&_g51&&(()=>{const N=_mom201.length;const mom=g51>=1&&g51<=N?_mom201[g51-1]:null;const rie=g51>N;
        const _fig=(nome,me,l)=>{try{return <Figurina tipo="giocatore" chiave={me?((player&&player.name)||"eroe"):(nome||"npc")} larg={l}/>;}catch(_e){return null;}};
        const _num=(c,k)=>c&&c.goals!=null&&(k==="capo"||k==="scarpa"||k==="oro"||k==="mvp")?c.goals:null;
        const _chiudi=()=>setGalaOff(true);
        const _rv199=(typeof window!=='undefined'&&window.__CPM_NO_BUSTA199)?3:busta199;
        return(<div data-cpm="gala51" style={{position:"fixed",inset:0,zIndex:9997,background:"#07060c"}}>
          <GalaStage3D beat={mom&&_rv199>=3?3:0} act={mom?mom.i:(g51===0?0:1)} heroWins={!!mom&&_rv199>=3&&!!(mom.a.rows&&mom.a.rows[0]&&mom.a.rows[0].isPlayer)} avatarId={player.avatarId||0} seed={7} senzaCorpi={false}/>
          <div style={{position:"absolute",inset:0,background:"linear-gradient(180deg,rgba(7,6,12,0.45) 0%,rgba(7,6,12,0) 16%,rgba(7,6,12,0) 60%,rgba(7,6,12,0.7) 100%)",pointerEvents:"none"}}/>
          <div style={{position:"absolute",top:"calc(14px + env(safe-area-inset-top, 0px))",left:0,right:0,textAlign:"center",fontSize:FS.caption,fontWeight:FW.bold,color:"#d4a017",textTransform:"uppercase",letterSpacing:2.4}}>
            {mom?`Premio · ${mom.a.title}`:rie?"Gli altri premi della serata":`La notte del Galà · Stagione ${season}`}</div>
          <div data-cpm="gala51-fascia" style={{position:"absolute",left:12,right:12,bottom:"calc(16px + env(safe-area-inset-bottom, 0px))",maxWidth:460,margin:"0 auto",display:"flex",flexDirection:"column",gap:6}}>
            {g51===0&&(<React.Fragment>
              <span style={{alignSelf:"flex-start",background:(_no108("22")?TH.primary:TINTE.oro),color:(_no108("22")?"#fff":TINTE.bg),fontSize:FS.caption,fontWeight:FW.black,letterSpacing:1.6,textTransform:"uppercase",padding:"3px 9px",borderRadius:RAD.xs}}>{(()=>{const Nt=(typeof window!=="undefined"&&window.__CPM_NO_PICCOLI85)?N:_mom201.filter(x=>(x.a.rows||[]).some(r=>r&&r.isPlayer)).length;return `Stasera ${_galaSeq.length} ${_galaSeq.length===1?"premio":"premi"}`+(Nt===0&&!(typeof window!=="undefined"&&window.__CPM_NO_PICCOLI85)?"":` · ${Nt===0?"nessuno per te":Nt===1?"1 è per te":Nt+" sono per te"}`);})()}</span>
              <div style={{background:(_no108("02")?"rgba(255,255,255,0.95)":TINTE.sup),border:"1px solid "+(_no108("02")?"transparent":TINTE.bordo),borderRadius:RAD.sm,padding:"8px 10px",display:"flex",alignItems:"center",gap:10,boxShadow:"0 6px 18px rgba(0,0,0,0.4)"}}>
                {(()=>{try{return <Figurina tipo="giornalista_f" chiave="Chiara Loreti" larg={30}/>;}catch(_e){return null;}})()}
                <div style={{minWidth:0}}>
                  <div style={{fontSize:FS.small,fontWeight:FW.bold,color:TH.text}}>{N>0?"Chiara Loreti apre la prima busta":"Chiara Loreti e Tommaso Varesi presentano la serata"}</div>
                  <div style={(typeof window!=="undefined"&&window.__CPM_NO_MOD230)?{fontSize:FS.caption,color:TH.muted,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}:{fontSize:FS.caption,color:TH.muted,lineHeight:1.4}}>{_galaSeq.map(a=>a.title).join(" · ")}</div>{/* [7.999.162 PO-230, collaudo 161] l'elenco dei premi della serata va a capo invece di finire tagliato a 360-412 px. Rosso __CPM_NO_MOD230 */}
                </div>
              </div>
              <Btn v="primary" fw onClick={()=>setG51(1)}>{N>0?"Apri la busta":"Vedi i premi della serata"}</Btn>
            </React.Fragment>)}
            {mom&&_rv199<3&&(()=>{const rows=mom.a.rows||[];const _pos=[{k:2,l:"3° posto"},{k:1,l:"2° posto"}];return(<React.Fragment>
              <span style={{alignSelf:"flex-start",background:(_no108("22")?TH.primary:TINTE.oro),color:(_no108("22")?"#fff":TINTE.bg),fontSize:FS.caption,fontWeight:FW.black,letterSpacing:1.6,textTransform:"uppercase",padding:"3px 9px",borderRadius:RAD.xs}}>{mom.a.e} {mom.a.title} · {(!(typeof window!=="undefined"&&window.__CPM_NO_PICCOLI85)&&(mom.a.key==="scarpa"||mom.a.key==="oro"))?"Europa":lg}</span>
              <div data-cpm="busta199" data-rev={_rv199} style={{background:(_no108("02")?"rgba(255,255,255,0.95)":TINTE.sup),border:"1px solid "+(_no108("02")?"transparent":TINTE.bordo),borderRadius:RAD.sm,padding:"8px 10px",display:"flex",flexDirection:"column",gap:6,boxShadow:"0 6px 18px rgba(0,0,0,0.4)"}}>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  {(()=>{try{return <Figurina tipo="giornalista_f" chiave="Chiara Loreti" larg={30}/>;}catch(_e){return null;}})()}
                  <div style={{fontSize:FS.small,fontWeight:FW.bold,color:TH.text}}>{_rv199===0?"Chiara Loreti apre la busta…":"E il premio va a…"}</div>
                </div>
                {_pos.map(q=>{const c=rows[q.k];if(!c||_rv199<(q.k===2?1:2))return null;return(
                  <div key={q.k} style={{display:"flex",alignItems:"center",gap:8,fontSize:FS.small,color:TH.text,minWidth:0,animation:"logoIn 0.45s ease-out"}}>
                    {_fig(c.name,false,22)}<span style={{whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}><b>{q.l}</b> · {c.name}{c.goals!=null?" · "+c.goals:""}</span></div>);})}
              </div>
              <Btn v="primary" fw onClick={()=>setB199(x=>{let r=Math.min(3,(x.g===g51?x.rv:0)+1);if(r===1&&!rows[2])r=rows[1]?2:3;if(r===2&&!rows[1])r=3;return{g:g51,rv:r};})}>{_rv199===0?(rows[2]?"Svela il 3° posto":rows[1]?"Svela il 2° posto":"E il vincitore è…"):_rv199===1?"Svela il 2° posto":"E il vincitore è…"}</Btn>
            </React.Fragment>);})()}
            {mom&&_rv199>=3&&!(mom.a.rows&&mom.a.rows[0]&&mom.a.rows[0].isPlayer)&&(()=>{const rows=mom.a.rows||[];const w=rows[0];const pos=rows.findIndex(x=>x&&x.isPlayer);const nw=_num(w,mom.a.key);return(<React.Fragment>
              <span style={{alignSelf:"flex-start",background:(_no108("22")?TH.primary:TINTE.oro),color:(_no108("22")?"#fff":TINTE.bg),fontSize:FS.caption,fontWeight:FW.black,letterSpacing:1.6,textTransform:"uppercase",padding:"3px 9px",borderRadius:RAD.xs}}>{mom.a.e} {mom.a.title} · {(!(typeof window!=="undefined"&&window.__CPM_NO_PICCOLI85)&&(mom.a.key==="scarpa"||mom.a.key==="oro"))?"Europa":lg}</span>
              <div data-cpm="busta199-altro" style={{background:(_no108("02")?"rgba(255,255,255,0.95)":TINTE.sup),border:"1px solid "+(_no108("02")?"transparent":TINTE.bordo),borderRadius:RAD.sm,padding:"8px 10px",display:"flex",flexDirection:"column",gap:6,boxShadow:"0 6px 18px rgba(0,0,0,0.4)"}}>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  {_fig(w&&w.name,false,34)}
                  {nw!=null&&<div style={{fontSize:28,fontWeight:FW.black,color:TH.text,fontVariantNumeric:"tabular-nums",lineHeight:1}}>{nw}</div>}
                  <div style={{minWidth:0}}>
                    <div style={{fontSize:FS.body,fontWeight:FW.black,color:TH.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{w?w.name:"—"}</div>
                    <div style={{fontSize:FS.caption,color:TH.muted,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{w&&w.club?w.club:""}{nw!=null?" · "+nw+" gol":""}{(!(typeof window!=="undefined"&&window.__CPM_NO_PICCOLI85)&&mom.a.key==="oro"&&w&&w.ovr!=null)?" · OVR "+w.ovr:""}{mom.a.key==="oro"&&w?trofeiOro155(w):""}</div>
                  </div>
                </div>
                <div style={{fontSize:FS.caption,color:pos>0?(_no108("02")?TH.primary:TINTE.oro):TH.muted,fontWeight:pos>0?FW.bold:FW.regular,borderTop:"1px solid "+TH.divider,paddingTop:6}}>{pos>0?`Tu sei ${pos+1}°: questa volta il premio va a un altro`:"Non eri in corsa per questo premio"}</div>
              </div>
              <Btn v="primary" fw onClick={()=>{if(g51>=N&&!_altri51.length)_chiudi();else setG51(x=>x+1);}}>{g51<N?"Prossimo premio →":_altri51.length?"Gli altri premi →":"Vai al bilancio della stagione →"}</Btn>
            </React.Fragment>);})()}
            {mom&&_rv199>=3&&!!(mom.a.rows&&mom.a.rows[0]&&mom.a.rows[0].isPlayer)&&(()=>{const rows=mom.a.rows||[];const me=rows[0];const n0=_num(me,mom.a.key);return(<React.Fragment>
              <span style={{alignSelf:"flex-start",background:(_no108("22")?TH.primary:TINTE.oro),color:(_no108("22")?"#fff":TINTE.bg),fontSize:FS.caption,fontWeight:FW.black,letterSpacing:1.6,textTransform:"uppercase",padding:"3px 9px",borderRadius:RAD.xs}}>{mom.a.e} {mom.a.title} · {(!(typeof window!=="undefined"&&window.__CPM_NO_PICCOLI85)&&(mom.a.key==="scarpa"||mom.a.key==="oro"))?"Europa":lg}</span>
              <div style={{background:(_no108("02")?"rgba(255,255,255,0.95)":TINTE.sup),border:"1px solid "+(_no108("02")?"transparent":TINTE.bordo),borderRadius:RAD.sm,padding:"8px 10px",display:"flex",flexDirection:"column",gap:6,boxShadow:"0 6px 18px rgba(0,0,0,0.4)"}}>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  {_fig(me&&me.name,true,34)}
                  {n0!=null&&<div style={{fontSize:28,fontWeight:FW.black,color:TH.text,fontVariantNumeric:"tabular-nums",lineHeight:1}}>{n0}</div>}
                  <div style={{minWidth:0}}>
                    <div style={{fontSize:FS.body,fontWeight:FW.black,color:(_no108("02")?TH.primary:TINTE.oro)}}>Il premio è tuo</div>
                    <div style={{fontSize:FS.caption,color:TH.muted,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{(player&&player.name)||""}{me&&me.club?" · "+me.club:""}{n0!=null?" · "+n0+" gol":""}</div>
                  </div>
                </div>
                {rows.length>1&&<div style={{display:"flex",gap:10,flexWrap:"wrap",borderTop:"1px solid "+TH.divider,paddingTop:6}}>
                  {rows.slice(1,3).map((c,j)=>(<div key={j} style={{display:"flex",alignItems:"center",gap:5,fontSize:FS.caption,color:TH.muted,minWidth:0}}>
                    {_fig(c.name,false,18)}<span style={{whiteSpace:"nowrap"}}>{(j+2)+"° "+c.name}{c.goals!=null?" · "+c.goals:""}{c.goals!=null&&rows.some((x,k)=>k!==j+1&&x&&x.goals===c.goals)?" (pari merito)":""}</span></div>))}
                </div>}
              </div>
              <Btn v="primary" fw onClick={()=>{if(g51>=N&&!_altri51.length)_chiudi();else setG51(x=>x+1);}}>{g51<N?"Prossimo premio →":_altri51.length?"Gli altri premi →":"Vai al bilancio della stagione →"}</Btn>
            </React.Fragment>);})()}
            {rie&&(<React.Fragment>
              <span style={{alignSelf:"flex-start",background:(_no108("22")?TH.primary:TINTE.oro),color:(_no108("22")?"#fff":TINTE.bg),fontSize:FS.caption,fontWeight:FW.black,letterSpacing:1.6,textTransform:"uppercase",padding:"3px 9px",borderRadius:RAD.xs}}>Consegnati stasera</span>
              <div style={{background:(_no108("02")?"rgba(255,255,255,0.95)":TINTE.sup),border:"1px solid "+(_no108("02")?"transparent":TINTE.bordo),borderRadius:RAD.sm,padding:"8px 10px",display:"flex",flexDirection:"column",gap:6,boxShadow:"0 6px 18px rgba(0,0,0,0.4)"}}>
                {_altri51.length===0&&<div style={{fontSize:FS.small,color:TH.text}}>Stasera hai vinto tutti i premi per cui eri in corsa.</div>}
                {_altri51.map(a=>{const w=a.rows&&a.rows[0];const pos=(a.rows||[]).findIndex(x=>x&&x.isPlayer);return(
                  <div key={a.key} style={{display:"flex",alignItems:"center",gap:8,fontSize:FS.small,color:TH.text,minWidth:0}}>
                    {_fig(w&&w.name,false,20)}
                    <span style={{flex:1,minWidth:0,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}><b>{a.e} {a.title}</b> · {w?w.name:"—"}</span>
                    <span style={{fontSize:FS.caption,color:pos>0?(_no108("02")?TH.primary:TINTE.oro):TH.muted,fontWeight:pos>0?FW.bold:FW.regular,whiteSpace:"nowrap"}}>{pos>0?`tu ${pos+1}°`:"non in corsa"}</span>
                  </div>);})}
              </div>
              <Btn v="primary" fw onClick={_chiudi}>Vai al bilancio della stagione →</Btn>
            </React.Fragment>)}
            {!rie&&<button data-cpm="salta-gala" onClick={_chiudi} style={{alignSelf:"center",background:"none",border:"none",...(_no108("18")?{}:{minHeight:44,minWidth:120,padding:"0 16px"}),color:"rgba(255,255,255,0.75)",fontSize:FS.caption,cursor:"pointer",fontFamily:"inherit",textDecoration:"underline"}}>Salta il galà</button>}
          </div>
        </div>);})()}
      {_galaOn&&!_g51&&(
        <div style={{position:"fixed",inset:0,zIndex:9997,background:"radial-gradient(circle at 50% 18%, #1c1408 0%, #07060c 62%)",display:"flex",alignItems:"center",justifyContent:"center",padding:18}}>
          {/* [7.24.0] PALCO 3D dietro il gala (fallback = il gradiente qui sopra se WebGL non parte) — [7.33.0] beat/heroWins per ATTO: luci e coriandoli si riaccendono a ogni premio */}
          <GalaStage3D beat={galaN} act={galaAct} heroWins={!!(_galaTop3[0]&&_galaTop3[0].isPlayer)} avatarId={player.avatarId||0} seed={7} senzaCorpi={!(typeof window!=='undefined'&&window.__CPM_NO946)}/>
          <GalaScena2D club={player.club||null} beat={galaN} act={galaAct} heroWins={!!(_galaTop3[0]&&_galaTop3[0].isPlayer)} avatarId={player.avatarId||0} seed={typeof hashStr==="function"?hashStr((player.name||"H")+"|gala|"+(season||1)):7}/>
          <div style={{position:"absolute",inset:0,background:"linear-gradient(180deg,rgba(7,6,12,0.30) 0%,rgba(7,6,12,0.06) 34%,rgba(7,6,12,0.62) 78%,rgba(7,6,12,0.82) 100%)",pointerEvents:"none"}}/>
          <div style={{maxWidth:420,width:"100%",textAlign:"center",position:"relative"}}>
            <div style={{fontSize:FS.caption,color:"#d4a017",textTransform:"uppercase",letterSpacing:3,marginBottom:6}}>🎩 La notte del Gala · Stagione {season}</div>
            <div style={{display:"flex",justifyContent:"center",gap:5,marginBottom:8}}>
              {_galaSeq.map((a,i)=>(<span key={a.key} style={{width:i===galaAct?18:7,height:7,borderRadius:RAD.xs,background:i<galaAct?"#d4a017":i===galaAct?"#fde68a":"rgba(255,255,255,0.18)",transition:"all .3s"}}/>))}
              <span style={{fontSize:FS.caption,color:"rgba(255,255,255,0.7)",marginLeft:4,lineHeight:"7px"}}>Premio {galaAct+1} di {_galaSeq.length}</span>
            </div>
            {/* [24/09 POC — commento PO «metti le figurine con presentatore e presentatrice»] la coppia che conduce la serata:
                parla uno per premio (alternati), l'altro resta un passo indietro. Rosso __CPM_NO_GALA23. */}
            {!(typeof window!=='undefined'&&window.__CPM_NO_GALA23)&&(()=>{const _pp=[{n:"Tommaso Varesi",t:"giornalista",r:"Presentatore"},{n:"Chiara Loreti",t:"giornalista_f",r:"Presentatrice"}];const _sp=galaAct%2;
              return(<div data-cpm="gala-conduttori23" style={{display:"flex",justifyContent:"center",gap:SP.lg,marginBottom:SP.md}}>
                {_pp.map((q,i)=>(<div key={q.n} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4,opacity:i===_sp?1:0.55,transform:i===_sp?"scale(1.06)":"none",transition:"all .3s"}}>
                  {(()=>{try{return <Figurina tipo={q.t} chiave={q.n} larg={58}/>;}catch(_e){return null;}})()}
                  <div style={{fontSize:FS.small,fontWeight:FW.bold,color:"#fff",lineHeight:1.1,textShadow:"0 1px 4px rgba(0,0,0,0.9)"}}>{q.n}</div>
                  <div style={{fontSize:FS.caption,color:i===_sp?"#fde68a":"rgba(255,255,255,0.6)",textShadow:"0 1px 4px rgba(0,0,0,0.9)"}}>{q.r}</div>
                </div>))}
              </div>);})()}
            <div key={"t"+galaAct} style={{fontSize:FS.title,fontWeight:900,color:"#fff",marginBottom:2,animation:"logoIn 0.5s ease-out"}}>{_actG.e} {_actG.title}</div>
            <div style={{fontSize:FS.caption,color:"rgba(255,255,255,0.55)",marginBottom:16}}>{_actG.sub}</div>
            {galaN===0&&(<div style={{animation:"logoIn 0.5s ease-out"}}>
              <div style={{fontSize:56,marginBottom:8}}>✉️</div>
              <div style={{fontSize:FS.body,color:"rgba(255,255,255,0.8)",fontStyle:"italic",marginBottom:16}}>«La busta, per favore…»</div>
              <Btn v="primary" fw onClick={()=>setGalaN(_actG.single?3:1)}>Apri la busta</Btn>
            </div>)}
            {galaN>=1&&(<div style={{textAlign:"left"}}>
              {!_actG.single&&galaN>=1&&_galaRow(2,"🥉",false)}
              {!_actG.single&&galaN>=2&&_galaRow(1,"🥈",false)}
              {galaN>=3&&_galaRow(0,"🥇",true)}
              {galaN>=3&&_galaTop3[0]&&_galaTop3[0].isPlayer&&(<div style={{textAlign:"center",fontSize:FS.body,color:"#fde68a",fontWeight:900,margin:"8px 0 2px",animation:"logoIn 0.6s ease-out"}}>{_actG.key==="oro"?"🎉 Il Trofeo d'Oro è TUO — la notte che sognavi da bambino.":`🎉 ${_actG.title}: il premio è TUO!`}</div>)}
              <div style={{marginTop:12}}>
                {galaN<3&&<Btn v="primary" fw onClick={()=>setGalaN(n=>n+1)}>{galaN===1?"Il secondo posto…":"…e il vincitore è"}</Btn>}
                {galaN>=3&&<Btn v="primary" fw onClick={_galaNext}>{_galaLast?"Vai alla cerimonia dei premi →":"Il prossimo premio →"}</Btn>}
              </div>
            </div>)}
            <button onClick={()=>setGalaOff(true)} style={{display:"block",margin:"14px auto 0",background:"none",border:"none",color:"rgba(255,255,255,0.7)",fontSize:FS.caption,cursor:"pointer",fontFamily:"inherit",textDecoration:"underline"}}>Salta il gala</button>
          </div>
        </div>
      )}
      {/* Header */}
      <div style={{textAlign:"center",marginBottom:16,paddingTop:4}}>
        <div style={{fontSize:46,marginBottom:6}}>🏅</div>
        <h1 style={{fontSize:FS.subhead,fontWeight:900,margin:"0 0 4px",color:TH.text}}>Premi della stagione {season}</h1>
        <p style={{color:TH.muted,fontSize:FS.small,margin:"0 0 4px"}}>Cerimonia di fine stagione · {lg}</p>
        {pWinsBoth&&<div style={{display:"inline-block",marginTop:6,background:"linear-gradient(135deg,#fef08a,#fde047)",color:TH.txAmber,fontWeight:900,fontSize:FS.small,padding:"4px 14px",borderRadius:RAD.xl}}>🌟 STAGIONE LEGGENDARIA!</div>}
        {premioIndiv49&&!pWinsBoth&&<div style={{display:"inline-block",marginTop:6,background:"linear-gradient(135deg,#dbeafe,#bfdbfe)",color:TH.txBlue,fontWeight:900,fontSize:FS.small,padding:"4px 14px",borderRadius:RAD.xl}}>⭐ STAGIONE STRAORDINARIA!</div>}
        {!premioIndiv49&&!pWinsBoth&&leagueTeamOfYear&&<div style={{display:"inline-block",marginTop:6,background:TH.bgBlue,color:TH.txBlue,fontWeight:800,fontSize:FS.small,padding:"4px 14px",borderRadius:RAD.xl}}>⭐ Nella squadra dell'anno</div>}
      </div>

      {/* [7.999.49 parte A] la stagione del giocatore sale in cima, subito sotto il titolo */}
      {/* [24/09 POC — commento PO sulla chiusura «standardizza, rendila piu' bella»] LA TUA STAGIONE: prima dell'unico bottone
          primario, il riepilogo con la figurina dell'eroe e i numeri veri (gol, assist, presenze, voto medio). Rosso __CPM_NO_RIEPILOGO23. */}
      {!(typeof window!=='undefined'&&window.__CPM_NO_RIEPILOGO23)&&(()=>{const _mh=(player.matchHistory||[]).filter(m=>m&&typeof m.rating==="number");
        const _vm=_mh.length?(_mh.reduce((a,m)=>a+m.rating,0)/_mh.length):null;
        const _n=[["Gol",player.goals||0],["Assist",player.assists||0],["Presenze",player.matches||_mh.length||0],["Voto medio",_vm!=null?_vm.toFixed(1).replace(".",","):"—"]];
        return(<Card data-cpm="riepilogo23" style={{marginBottom:10,padding:"14px 16px"}}>
          <div style={{display:"flex",alignItems:"center",gap:SP.md,marginBottom:10}}>
            {(()=>{try{return <Figurina tipo="giocatore" chiave={player.name} larg={52}/>;}catch(_e){return null;}})()}
            <div style={{minWidth:0}}>
              <div style={{fontSize:FS.caption,fontWeight:800,color:TH.muted,textTransform:"uppercase",letterSpacing:1.2}}>La tua stagione {season}</div>
              <div style={{fontSize:FS.bodyLg,fontWeight:FW.black,color:TH.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{player.name}</div>
              <div style={{fontSize:FS.caption,color:TH.muted}}>{(player.club&&(player.club.n||player.club.name))||""}</div>
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:SP.xs}}>
            {_n.map(([k,v])=>(<div key={k} style={{background:TH.surface2,borderRadius:RAD.sm,padding:"8px 4px",textAlign:"center"}}>
              <div className="cpm-num" style={{fontSize:FS.subhead,fontWeight:FW.black,color:TH.text,lineHeight:1.1}}>{v}</div>
              <div style={{fontSize:FS.caption,color:TH.muted}}>{k}</div></div>))}
          </div>
          {/* [7.999.49 parte A] due conteggi di gol diversi: si dice quale e' quale */}
          <div style={{fontSize:FS.caption,color:TH.muted,marginTop:6,textAlign:"center"}}>Gol, assist e presenze in tutte le competizioni · {(typeof leagueGoalsOf==="function"?leagueGoalsOf(player):(player.goals||0))} gol in campionato</div>
        </Card>);})()}

      {/* [7.999.51 PO «solo i miei premi in cima»] dopo il gala' non si ripetono tutti i podi: in cima i premi VINTI, coi visi;
          i podi della lega in una fisarmonica chiusa (aperta nel rosso __CPM_NO_GALA51). */}
      {_g51&&(()=>{const mie=_vinti51.map(x=>x.a);const xi=!!leagueTeamOfYear;const gv=!!((leagueYoung||youngPlayer)&&(leagueYoung||youngPlayer).playerWins)&&!mie.some(a=>a.key==="young");
        return(<Card data-cpm="premi-miei51" style={{marginBottom:10,padding:"12px 14px"}}>
          <SectionLabel>I tuoi premi</SectionLabel>
          {mie.length===0&&!xi&&!gv&&<div style={{fontSize:FS.small,color:TH.muted}}>Nessun premio individuale questa stagione.</div>}
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {mie.map(a=>{const me=a.rows&&a.rows[0];return(<div key={a.key} style={{display:"flex",alignItems:"center",gap:10}}>
              {(()=>{try{return <Figurina tipo="giocatore" chiave={(player&&player.name)||"eroe"} larg={30}/>;}catch(_e){return null;}})()}
              <div style={{minWidth:0,flex:1}}><div style={{fontSize:FS.body,fontWeight:FW.black,color:TH.text}}>{a.e} {a.title}</div>
                <div style={{fontSize:FS.caption,color:TH.muted}}>{(a.key==="oro"||a.key==="scarpa")?"Europa":lg}{me&&me.goals!=null?` · ${me.goals} gol`:""}</div></div>
              <span style={{fontSize:FS.caption,fontWeight:FW.black,color:TH.txAmber,background:TH.bgAmber,borderRadius:RAD.pill,padding:"2px 8px"}}>1°</span></div>);})}
            {xi&&<div style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:22,width:30,textAlign:"center"}}>📋</span><div style={{fontSize:FS.body,fontWeight:FW.bold,color:TH.text}}>Squadra dell'anno · {lg}</div></div>}
            {gv&&<div style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:22,width:30,textAlign:"center"}}>💎</span><div style={{fontSize:FS.body,fontWeight:FW.bold,color:TH.text}}>Giovane dell'anno · {lg}</div></div>}
          </div>
        </Card>);})()}
      {/* PREMI DI LEGA (Sprint 134) */}
      <Fisarmonica id="podi-lega51" titolo="Tutti i podi della lega" icona="🏅" aperta={!_g51}>
      <Card style={{marginBottom:10,padding:"14px 16px"}}>
        <SectionLabel>🏅 Premi di lega</SectionLabel>

        {/* Capocannoniere */}
        <div style={{marginBottom:10}}>
          <div style={{fontSize:FS.caption,fontWeight:800,color:TH.text,marginBottom:4}}>⚽ Capocannoniere</div>
          <Podio23 righe={leagueTopScorer?.top3} label="gol" extra={c=>c.club} pari/>
          {leagueTopScorer?.playerWins&&<div style={{marginTop:4,padding:"6px 10px",background:TH.winBg,borderRadius:RAD.sm,fontSize:FS.caption,fontWeight:800,color:TH.txGreen}}>🥇 Sei il capocannoniere della {lg}!</div>}
          {!leagueTopScorer?.playerWins&&(leagueTopScorer?.playerPos||0)>2&&<div style={{fontSize:FS.caption,color:TH.muted,marginTop:3,textAlign:"right"}}>La tua posizione: {(leagueTopScorer?.playerPos||0)+1}ª · {(typeof leagueGoalsOf==="function"?leagueGoalsOf(player):(player.goals||0))} gol in campionato</div>}{/* [7.9.2] gol di LEGA (player.goals somma tutte le competizioni) */}
        </div>

        {/* MVP della Stagione */}
        <div style={{borderTop:"1px solid "+TH.cardBorder,paddingTop:10,marginBottom:10}}>
          <div style={{fontSize:FS.caption,fontWeight:800,color:TH.text,marginBottom:4}}>🏅 MVP della stagione</div>
          <div style={{fontSize:FS.caption,color:TH.muted,marginBottom:2}}>Miglior giocatore del campionato: contano gol, assist, OVR e titolo.</div>
          <Podio23 righe={leagueMvp?.top3} label="gol" extra={c=>`${c.assists||0} assist · ${c.club||""}`} club260={c=>c.club||""} dati260={c=>`${c.assists||0} assist`}/>
          {leagueMvp?.playerWins&&<div style={{marginTop:4,padding:"6px 10px",background:TH.bgAmber,borderRadius:RAD.sm,fontSize:FS.caption,fontWeight:800,color:TH.txAmber}}>🏆 Miglior calciatore della {lg}!</div>}
        </div>

        {/* Giovane dell'Anno + Squadra dell'Anno */}
        <div style={{display:"flex",gap:8,borderTop:"1px solid "+TH.cardBorder,paddingTop:10}}>
          {(leagueYoung||youngPlayer)?.isYoungEligible&&(
            <div style={{flex:1,background:(leagueYoung||youngPlayer)?.playerWins?TH.bgPurple:TH.surface2,borderRadius:RAD.sm,padding:"8px 10px",border:"1px solid "+((leagueYoung||youngPlayer)?.playerWins?TH.bdPurple:TH.cardBorder)}} data-cpm="giovane-anno-scheda">
              <div style={{fontSize:FS.caption,color:TH.muted,marginBottom:2}}>💎 GIOVANE DELL'ANNO</div>
              <div style={{fontSize:FS.caption,fontWeight:700,color:(leagueYoung||youngPlayer)?.playerWins?TH.txPurple:TH.text}}>{(leagueYoung||youngPlayer)?.winner?.name||"–"}</div>
              <div style={{fontSize:FS.caption,color:TH.muted}}>{(leagueYoung||youngPlayer)?.winner?.goals||0}⚽ {(leagueYoung||youngPlayer)?.winner?.assists||0}🎯</div>
            </div>
          )}
          {leagueTeamOfYear&&(
            <div style={{flex:1,background:TH.bgBlue,borderRadius:RAD.sm,padding:"8px 10px",border:"1px solid "+TH.bdBlue}}>
              <div style={{fontSize:FS.caption,color:TH.muted,marginBottom:2}}>📋 SQUADRA DELL'ANNO</div>
              <div style={{fontSize:FS.caption,fontWeight:700,color:TH.txBlue}}>Selezionato!</div>
              <div style={{fontSize:FS.caption,color:TH.muted}}>{player.name} nell'XI ideale</div>
            </div>
          )}
          {!leagueTeamOfYear&&!(leagueYoung||youngPlayer)?.isYoungEligible&&(
            <div style={{fontSize:FS.caption,color:TH.muted}}>Continua a crescere per entrare nell'XI ideale della lega.</div>
          )}
        </div>
      </Card>
      </Fisarmonica>

      {/* PREMI EUROPEI — [7.999.49 parte A] stesso ordine del gala (Re dei Bomber, poi Trofeo d'Oro); i podi gia' svelati al gala
          stanno in una fisarmonica, aperta se un premio europeo e' tuo */}
      <Fisarmonica id="premi-europei49" titolo="Premi europei" icona="🌍" quante={2} aperta={!_g51&&!!(palloneOro.playerWins||scarpaOro.playerWins)}>
      <Card style={{marginBottom:10,padding:"14px 16px",background:scarpaOro.playerWins?"rgba(34,197,94,0.12)":TH.card,border:scarpaOro.playerWins?("1.5px solid "+"rgba(34,197,94,0.45)"):"1px solid "+TH.cardBorder}}>
        <SectionLabel>👟 RE DEI BOMBER {season}</SectionLabel>
        <div style={{fontSize:FS.caption,color:TH.muted,marginBottom:6}}>I migliori marcatori dei campionati europei</div>
        <Podio23 righe={scarpaOro.top3} label="gol" extra={c=>c.league||c.club} pari/>
        {!scarpaOro.playerWins&&scarpaOro.playerPos>2&&(
          <div style={{marginTop:6,fontSize:FS.caption,color:TH.muted,textAlign:"right"}}>La tua posizione europea: {scarpaOro.playerPos+1}ª · {scarpaOro.playerGoals??(player.goals||0)} gol di campionato</div>
        )}
        {scarpaOro.playerWins&&<div style={{marginTop:8,padding:"8px 12px",background:TH.winBg,borderRadius:RAD.sm,fontSize:FS.small,fontWeight:800,color:TH.txGreen,textAlign:"center"}}>🥇 Capocannoniere d'Europa! La Re dei Bomber è tua!</div>}
      </Card>

      <Card style={{marginBottom:10,padding:"14px 16px",background:palloneOro.playerWins?"rgba(245,158,11,0.13)":TH.card,border:palloneOro.playerWins?("1.5px solid "+"rgba(245,158,11,0.5)"):"1px solid "+TH.cardBorder}}>
        <SectionLabel>🌍 TROFEO D'ORO {season}</SectionLabel>
        <div style={{fontSize:FS.caption,color:TH.muted,marginBottom:6}}>{(typeof window!=="undefined"&&window.__CPM_NO_PICCOLI85)?"Migliori calciatori d'Europa":"Migliori calciatori d'Europa (OVR, gol, assist, trofei)"}</div>
        <Podio23 righe={palloneOro.top3} label="⚽" extra={c=>(c.trofei?`${c.league||c.club} · 🏆 ${c.trofei}`:(c.league||c.club))+(!(typeof window!=="undefined"&&window.__CPM_NO_PICCOLI85)&&c.ovr!=null?` · OVR ${c.ovr}`:"")} club260={c=>c.league||c.club} dati260={c=>[c.trofei?`🏆 ${c.trofei}`:"",(!(typeof window!=="undefined"&&window.__CPM_NO_PICCOLI85)&&c.ovr!=null)?`OVR ${c.ovr}`:""].filter(Boolean).join(" · ")}/>{/* [7.289.0] la bacheca accanto al nome: il Trofeo d'Oro non e' la classifica marcatori */}
        <div style={{fontSize:FS.caption,color:TH.muted,marginTop:4,fontStyle:"italic"}}>Non è la classifica marcatori: pesano gol, assist, rendimento e trofei vinti.</div>
        {palloneOro.playerWins&&(
          <div style={{marginTop:10,padding:"10px 12px",background:"linear-gradient(135deg,#fef08a,#fde047)",borderRadius:RAD.sm,textAlign:"center"}}>
            <div style={{fontSize:FS.body,fontWeight:900,color:TH.txAmber}}>🏆 Hai vinto il Trofeo d'Oro!</div>
            <div style={{fontSize:FS.caption,color:TH.txAmber,marginTop:2}}>Il riconoscimento più prestigioso del calcio europeo.</div>
          </div>
        )}
        {!palloneOro.playerWins&&rival&&palloneOro.winner.name===rival.name&&(
          <div style={{marginTop:8,padding:"8px 12px",background:TH.lossBg,borderRadius:RAD.sm,fontSize:FS.caption,color:TH.lossFg,fontWeight:700}}>😤 {rival.name} ti ha battuto per il Trofeo d'Oro. Risponderai il prossimo anno?</div>
        )}
      </Card>

      </Fisarmonica>

      {/* Record check */}
      {(seasonRecord.beaten||seasonRecord.near)&&(
        <Card style={{marginBottom:10,padding:"12px 16px",background:seasonRecord.beaten?"#fff7ed":TH.card,border:seasonRecord.beaten?"1.5px solid #fed7aa":"1px solid "+TH.cardBorder}}>
          <SectionLabel>📈 RECORD STAGIONALE</SectionLabel>
          {seasonRecord.beaten?(
            <div>
              <div style={{fontSize:FS.body,fontWeight:900,color:TH.txAmber,marginBottom:4}}>🏅 NUOVO RECORD! {player.goals||0} gol in una stagione!</div>
              <div style={{fontSize:FS.caption,color:TH.muted}}>Record precedente: {seasonRecord.record.goals} gol — {seasonRecord.record.name}{/^S\./.test(seasonRecord.record.season||"")?`, ${seasonRecord.record.season}`:""}</div>{/* [7.35.1 collaudo PO «eviterei riferimenti agli anni passati»] l'anno si mostra solo se è una stagione di GIOCO (S.N) */}
            </div>
          ):(
            <div>
              <div style={{fontSize:FS.small,fontWeight:700,color:TH.text,marginBottom:2}}>Vicino al record stagionale!</div>
              <div style={{fontSize:FS.caption,color:TH.muted}}>Solo {seasonRecord.record.goals-(player.goals||0)} gol ti separavano dal record di {seasonRecord.record.name} ({seasonRecord.record.goals}{/^S\./.test(seasonRecord.record.season||"")?`, ${seasonRecord.record.season}`:""})</div>
            </div>
          )}
        </Card>
      )}

      {/* All-time */}
      {allTime.beaten&&(
        <Card data-cpm="record517" style={{marginBottom:10,padding:"12px 16px",background:_g517()?TH.bgPurple:"#fdf4ff",border:"1.5px solid "+(_g517()?TH.bdPurple:"#e9d5ff")}}>
          <div style={{fontSize:FS.body,fontWeight:900,color:_g517()?TH.txPurple:"#7c3aed",marginBottom:4}}>👑 SEI IL MIGLIOR MARCATORE DI SEMPRE!</div>
          <div style={{fontSize:FS.caption,color:TH.muted}}>{player.totalGoals||0} gol in carriera — hai superato {allTime.record.name} ({allTime.record.goals} gol)</div>{/* [7.35.1] niente ere in anni reali */}
        </Card>
      )}
      {!allTime.beaten&&allTime.position<3&&(allTime.playerCareerGoals>0)&&(
        <Card style={{marginBottom:10,padding:"10px 14px"}}>
          <div style={{fontSize:FS.caption,fontWeight:700,color:TH.text}}>📊 Marcatori storici della {lg}: sei {allTime.position===0?"vicino al record all-time":allTime.position+1+"° di tutti i tempi"}</div>
          <div style={{fontSize:FS.caption,color:TH.muted,marginTop:2}}>Gol in carriera: {allTime.playerCareerGoals} · Record all-time: {allTime.record.name} ({allTime.record.goals})</div>
        </Card>
      )}

      {/* Young Player — ora mostrato nel blocco PREMI DI LEGA (Sprint 134) */}

      {/* Rival */}
      {rival&&(typeof window!=='undefined'&&window.__CPM_NO_RIVALE23)&&(
        <Card style={{marginBottom:10,padding:"14px 16px"}}>
          <div style={{fontSize:FS.caption,fontWeight:800,color:TH.muted,textTransform:"uppercase",letterSpacing:1.2}}>🆚 Tu vs {rival.name} — {rival.relLabel}</div>
          <div style={{fontSize:FS.body,fontWeight:800,color:TH.text,marginTop:6}}>{rival.playerGoals} – {rival.goals}</div>
        </Card>
      )}
      {rival&&!(typeof window!=='undefined'&&window.__CPM_NO_RIVALE23)&&(()=>{/* [23/09 POC] «standardizza, piu' bella»: la card scura a gradiente viola era l'unico blocco fuori dal kit. Ora e' una Card chiara col volto dei due rivali (Figurina) e l'esito come Badge. Rosso: __CPM_NO_RIVALE23 */
        const _tono=rival.tie?"draw":(rival.playerWins?"win":"loss");
        const _col=(w)=>rival.tie?(TH.drawFg||"#a16207"):(w?(TH.winFg||"#166534"):(TH.lossFg||"#b91c1c"));
        const _lato=(nome,gol,chiave,w,sotto)=>(<div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4,minWidth:0}}>
          <Figurina tipo="giocatore" chiave={chiave} larg={52}/>
          <div style={{fontSize:FS.h,fontWeight:900,color:_col(w),fontVariantNumeric:"tabular-nums",lineHeight:1}}>{gol}</div>
          <div style={{fontSize:FS.caption,fontWeight:700,color:TH.text,textAlign:"center",maxWidth:"100%",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{nome}</div>
          {sotto&&<div style={{fontSize:FS.caption,color:TH.muted,textAlign:"center",maxWidth:"100%",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{sotto}</div>}
        </div>);
        return (<Card data-cpm="rivale23" style={{marginBottom:10,padding:"14px 16px"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,marginBottom:10}}>
            <div style={{fontSize:FS.caption,fontWeight:800,color:TH.muted,textTransform:"uppercase",letterSpacing:1.2}}>🆚 Il duello della stagione</div>
            {rival.relLabel&&<Badge tone="neutral">{rival.relLabel}</Badge>}{/* [7.999.49 parte A] niente pillola vuota */}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr auto 1fr",gap:8,alignItems:"center",marginBottom:10}}>
            {_lato(player.name,rival.playerGoals,player.name,rival.playerWins)}
            <div style={{fontSize:FS.caption,fontWeight:800,color:TH.muted,textAlign:"center",lineHeight:1.2}}>gol in<br/>campionato</div>
            {_lato(rival.name,rival.goals,rival.name,!rival.playerWins,(player.rival&&player.rival.club&&(player.rival.club.n||player.rival.club.name))||"")}
          </div>
          <div style={{display:"flex",justifyContent:"center"}}><Badge tone={_tono}>{rival.tie?"🤝 Parità: "+rival.goals+" gol a testa":rival.playerWins?"✅ Hai battuto "+rival.name:"😤 "+rival.name+" ti ha superato"}</Badge></div>
        </Card>);
      })()}


      <Btn onClick={onContinue} v="primary" fw style={{padding:"16px",fontSize:FS.bodyLg,marginTop:4}}>
        Vai al bilancio della stagione →
      </Btn>
    </div>
  );
}

{const _o23=SeasonAwardsScreen;SeasonAwardsScreen=function(p){return React.createElement(ScenaVolti23,null,React.createElement(_o23,p));};}/* [23/09 POC] una persona, una faccia, in questa scena */
/* ========================================
   SEASON END SCREEN  (Sprint 2 — B06/B05)
======================================== */
/* [giro 666 PO-858] riga del vincitore della Coppa Nazionale nel riquadro «Qualificazioni europee» */
function RigaCoppa666({c,color}){const n=(c.w&&(c.w.n||c.w.name))||"";
  return(<div data-coppa666-riga="1" style={{display:"flex",alignItems:"center",gap:6,padding:"2px 0",fontSize:FS.caption}}>
    <span style={{color,fontWeight:700,width:20,textAlign:"right"}}>🏆</span>
    <span style={{flex:1,color:c.me?TH.primary:TH.text,fontWeight:c.me?700:400}}>{n}{c.me?" 👈":""}</span>
    <span style={{color:TH.muted,fontSize:FS.caption}}>Coppa Nazionale</span>
  </div>);}
function SeasonEndScreen({data,player,onNewSeason,onRetire,notifBusy,farewell}){/* [7.432.0] farewell = ritiro ANNUNCIATO a inizio stagione: la fine stagione onora l'annuncio */
  const{season,club,finalStandings,playerStats,champion,playerPos,isChampion,awards,seasonObjectives,rival,euro,leagueOverrides}=data;
  /* [7.423.0 evolutiva PO] LA PARATA DEL PULLMAN SCOPERTO: su scudetto o coppa europea, prima del
     resoconto la citta' fa festa. Stato locale (non tocca il salvataggio), si chiude con Continua. */
  const[parata423,setParata423]=React.useState(()=>!!(isChampion||euro?.champion));
  if(parata423)return(
    <div style={{position:"fixed",inset:0,zIndex:400}}>
      <ParataCompleta198 club={club} euroWin={!!euro?.champion} avatarId={player?.avatarId||0} heroNum={player?.jerseyNum||10}/>
      <div style={{position:"absolute",top:26,left:0,right:0,textAlign:"center",pointerEvents:"none"}}>
        <div style={{fontSize:FS.caption,fontWeight:800,letterSpacing:3,color:"#ffd34d",textShadow:"0 2px 10px rgba(0,0,0,0.8)"}}>🚌 LA PARATA</div>
        <div style={{fontSize:FS.title,fontWeight:900,color:"#fff",textShadow:"0 2px 12px rgba(0,0,0,0.85)",marginTop:4}}>{euro?.champion?"CAMPIONI D'EUROPA!":"CAMPIONI!"}</div>
        <div style={{fontSize:FS.small,color:"rgba(255,255,255,0.85)",textShadow:"0 1px 8px rgba(0,0,0,0.8)",marginTop:2}}>{club?.n||""} · la città in festa</div>
      </div>
      <button onClick={()=>setParata423(false)} style={{position:"absolute",bottom:26,left:"50%",transform:"translateX(-50%)",padding:"12px 34px",borderRadius:RAD.md,border:"none",background:"#7f1d2d",color:"#fff",fontWeight:800,fontSize:FS.bodyLg,boxShadow:"0 4px 18px rgba(0,0,0,0.5)"}}>Continua →</button>
    </div>
  );
  // Find LEAGUE_PAIRS for current league to show destination labels
  const _curLg99=club?.lg||"";
  const _pair99=LEAGUE_PAIRS.find(([u,l])=>u===_curLg99||l===_curLg99)||null;
  const _isUpperLg99=_pair99?_pair99[0]===_curLg99:null;
  const _promoDestLg99=_pair99?(_isUpperLg99?null:_pair99[0]):null;  // lower→upper
  const _relegDestLg99=_pair99?(_isUpperLg99?_pair99[1]:null):null;  // upper→lower
  // Sprint 132: detect top-flight (upper league or no pair found → no promotion possible)
  // [6.99.0 collaudo PO «anche i campionati Primavera riportano riferimenti alle coppe europee»] le leghe
  //   GIOVANILI (Primavera 1/2) non hanno zone europee né retrocessioni: solo il titolo conta.
  const _isYouth99=/^Primavera/i.test(_curLg99);
  const _isTopFlight132=!_isYouth99&&(_pair99===null||_isUpperLg99===true);
  const trophies=player.trophies||[];
  const numTeams=finalStandings?.length||18;
  /* [giro 98 D7, collaudo carriera 177 n.4: «⬇️ RETROCESSIONE» col club 16° in Lega B, che non ha una serie sotto] si retrocede solo da una
     lega che ha una divisione inferiore (lato alto di LEAGUE_PAIRS): la carriera, infatti, dalla Lega B non sposta nessuno verso il basso.
     Rosso __CPM_NO_G98D7 */
  const _hasLower98=(typeof window!=='undefined'&&window.__CPM_NO_G98D7)?true:(_isUpperLg99===true);
  const isRelegated=!_isYouth99&&_hasLower98&&playerPos>=numTeams-3;/* [6.99.0] in Primavera non si retrocede */
  const isPromoted=!_isTopFlight132&&playerPos<=2&&!isChampion;
  // Sprint 132: European zone flags for top-flight leagues
  /* [PO-765] la coppa del posto e' quella che il rollover assegna (coppaPerPosto763 / postiEuropa530): senza serie B 1-2 CL · 3 EL · 4 Conf.
     Prima qui c'erano 1-4 / 5-6 / 7 per ogni lega. Rosso __CPM_NO_G765 = com'era. */
  const _g765=!(typeof window!=='undefined'&&window.__CPM_NO_G765);
  const _pe765=_g765?postiEuropa530(_curLg99):7;
  const _cp765=(_g765&&_isTopFlight132&&playerPos>=0&&playerPos<_pe765)?coppaPerPosto763(_curLg99,playerPos):null;
  const _isCL132=_g765?(_cp765==="UCL"&&!isChampion):(_isTopFlight132&&playerPos>=1&&playerPos<=3&&!isChampion);
  const _isEL132=_g765?_cp765==="UEL":(_isTopFlight132&&playerPos>=4&&playerPos<=5);
  const _isConL132=_g765?_cp765==="UECL":(_isTopFlight132&&playerPos===6);
  const _isEuroZone132=_isCL132||_isEL132||_isConL132;
  /* [giro 661 · PO-856 · Antonio 05/12 21:58 «Errore per la liga anatolica...»] il riquadro «Qualificazioni europee» e la legenda della Classifica
     finale avevano 1-4 Champions · 5-6 Europa · 7 Conference cablati per ogni lega: in Liga Anatolica (e nelle altre prime divisioni senza
     serie B) mostravano 7 club in coppa mentre il rollover ne manda 4 (PO-763: 1-2 CL · 3 EL · 4 Conf.). PO-765 aveva allineato solo il
     banner del giocatore. Ora entrambi leggono postiEuropa530/coppaPerPosto763. Rosso __CPM_NO_G661 = com'era. Guardiano `npm run europa-661`. */
  const _g661=_g765&&!(typeof window!=='undefined'&&window.__CPM_NO_G661);
  const _eu661=c=>sorted.slice(0,_pe765).filter((t,i)=>coppaPerPosto763(_curLg99,i)===c);
  const _leg661=_g661?_leg763(_curLg99,_pe765):[];
  // [7.157.0 collaudo PO «qualificato in Conference ma la competizione non è partita»] AUDIT: il motore è corretto
  //   (top-7 → Europa: 1-4 Champions · 5-6 Europa · 7° Conference), ma la Salernum aveva chiuso 8° = un posto
  //   SOTTO lo spot Conference → nessuna Europa, e la schermata non lo diceva. Scelta PO: regola invariata +
  //   AVVISO trasparente quando si manca l'Europa per un soffio (8°, subito sotto il 7° Conference).
  const _justMissedEuro132=_isTopFlight132&&!isChampion&&!isRelegated&&!_isEuroZone132&&playerPos===_pe765&&_pe765>0;
  const bgColor=isChampion?"rgba(245,158,11,0.14)":(isPromoted||_isEuroZone132)?"rgba(34,197,94,0.12)":isRelegated?"rgba(239,68,68,0.12)":TH.surface2;/* [7.178.0 RC-15] */
  const borderColor=isChampion?"#fde68a":(isPromoted||_isEuroZone132)?"#bbf7d0":isRelegated?"#fecaca":TH.cardBorder;
  const statusEmoji=isChampion?"🏆":_isCL132?"🌍":_isEL132?"🟠":_isConL132?"🟢":isPromoted?"⬆️":isRelegated?"⬇️":"🏁";
  const statusLabel=isChampion?"CAMPIONE!":_isCL132?"COPPA CAMPIONI":_isEL132?"COPPA EUROPA":_isConL132?"COPPA CONFERENCE":isPromoted?"PROMOZIONE":isRelegated?"RETROCESSIONE":"Fine stagione";// 5.49.3: nomi competizioni di fantasia (de-branding)
  const phase=getCareerPhase(player.age||17);
  const _extraNarr100={coachStyle:player.coach?.style,clubPrestige:club?.p||60,season:season||1,isPromoted,euroChamp:euro?.champion,cupChamp:player.cup?.champion};
  const narrative=getSeasonNarrative(playerStats.goals||0,playerStats.assists||0,playerStats.matches||0,playerPos,numTeams,isChampion,isRelegated,_extraNarr100);
  const headline=getSeasonHeadline(playerStats.goals||0,playerStats.assists||0,playerPos,isChampion,isRelegated,_extraNarr100);
  // Sprint 100: pick contextual coach dialog
  const _coachResult100=classeMister155({isChampion,euroChamp:!!euro?.champion,isRelegated,isPromoted,cupChamp:!!player.cup?.champion,top:playerPos<=numTeams/2});/* [7.421.0 collaudo PO — screenshot fine S.19] IL MISTER NON SAPEVA DELL'EUROPA: la classificazione non aveva la voce «euro» — dopo una CHAMPIONS VINTA (senza scudetto) cadeva su «good» e diceva «Stagione discreta... puntiamo piu' in alto». Il presidente celebrava, il mister sminuiva: due voci dalla stessa serata che non si erano parlate. */
  const _ct100=player.coachTrust||50;
  const _cs100=player.coach?.style||null;
  const _coachPool100=poolMister155(_coachResult100,_ct100,_cs100,playerStats.matches||0);
  const _coachLine100=(_coachPool100.length>0?_coachPool100:SEASON_END_COACH.filter(d=>d.result===_coachResult100||d.result==="any"))[hashStr((player.name||"x")+String(season||1))%Math.max(1,(_coachPool100.length||1))];
  // Sprint 100: pick president dialog
  const _objsMet100=(player.seasonObjectives||[]).length>0&&(player.seasonObjectives||[]).filter(o=>/* [7.294.0] stesso metro degli altri siti */
    objDone(o,objCurrent(o,{g:playerStats.goals||0,a:playerStats.assists||0,m:playerStats.matches||0},(typeof _objSpent==="function")?_objSpent(player):{g:0,a:0,m:0},playerPos+1))
  ).length>=(player.seasonObjectives||[]).length;
  /* [7.285.0 #107 collaudo PO «presidente troppo severo o mi sbaglio?» — 2° di 18, qualificato in Coppa dei
     Campioni, 26 gol, e il presidente rispondeva «Stagione sufficiente — ma sufficiente non è quello per cui
     questo club paga»] Aveva ragione. Fuori dal titolo, TUTTO finiva in un unico secchio «good» (il ternario
     finiva perfino con `_objsMet100?"good":"good"`, cioè non guardava niente): un secondo posto con l'Europa
     in tasca e un quindicesimo posto salvo per un soffio ricevevano la stessa scaletta, e bastava un obiettivo
     personale mancato per sentirsi dire che «sufficiente non basta». Ora il piazzamento REALE conta: chi porta
     il club in Europa ha la sua voce, la metà bassa della classifica riapre il secchio «survival» che esisteva
     nei dati ed era irraggiungibile, e la metà alta resta «good». Stessa soglia del mister (metà classifica),
     così presidente e allenatore non si contraddicono nella stessa schermata. */
  const _presResult100=isChampion?"champion":isRelegated?"relegated":isPromoted?"promoted":euro?.champion?"euro":player.cup?.champion?"cup":_isEuroZone132?"europe":(playerPos<numTeams/2?"good":"survival");
  const _presRet445=player.retireAnnounced===(player.season||1)&&!(typeof window!=="undefined"&&window.__CPM_NO445);/* [collaudo PO «il presidente spara solo cazzate, mi sto ritirando»] all'addio annunciato parlano SOLO le righe di congedo (retire:true) — niente promesse di futuro; fuori dall'addio le righe di congedo non entrano mai. __CPM_NO445: interruttore test-only per riprodurre il rosso nel guardiano */
  const _presPool100=(function(){const _all=SEASON_END_PRESIDENT.filter(d=>(!!d.retire)===_presRet445&&(_presRet445?(d.result===_presResult100||d.result==="any"):d.result===_presResult100)&&(d.objMet===undefined||d.objMet===_objsMet100)&&(!d.prestige||(d.prestige==="high")===(club?.p>=80)));
    /* [7.421.0 collaudo PO «il presidente dice cose non realistiche, al Real Madrid non ci sono coppe europee?»] LA VARIANTE SPECIFICA BATTE LA GENERICA: la riga «in questa bacheca una coppa europea non c'era mai stata» e' scritta dal punto di vista del club piccolo, ma passava il filtro anche per una corazzata (p 88) e l'hash la sceglieva una volta su due, con la variante da big gia' pronta accanto. Se nel pool esiste una riga scritta PER il prestigio del club, le generiche si fanno da parte. Nell'addio, la riga del RISULTATO batte la generica «any». */
    if(_presRet445){const _sp=_all.filter(d=>d.result===_presResult100);return _sp.length?_sp:_all;}
    const _spec=_all.filter(d=>d.prestige);return _spec.length?_spec:_all;})();
  const _presLine100=(_presPool100.length>0?_presPool100:SEASON_END_PRESIDENT.filter(d=>_presRet445?d.retire:(d.result===_presResult100&&!d.retire)))[hashStr((player.name||"x")+"p"+String(season||1))%Math.max(1,(_presPool100.length||1))];
  const bestMatch=getBestSeasonMatch(player.matchHistory||[]);
  /* [giro 200 · PO-448 p.3] «Contratto attivo · 3 anni rimanenti» dopo una firma di 2 anni: la durata conta anche la stagione appena
     finita. Gli anni che restano si leggono dalla scadenza vera (_contratto49, la stessa della scheda Agente); all'addio annunciato
     la riga non parla di contratto. Rosso __CPM_NO_G200 = la durata come prima. */
  const _c200=_g200x()?_contratto49(player):null;
  const contractYearsLeft=_c200?(_c200.scaduto?0:_c200.left):(player.contract?.duration||0);
  const contractExpiredNow=contractYearsLeft<=0;
  const _addio200=_g200x()&&player.retireAnnounced===(player.season||1);

  // sorted standings already from doAdvanceWeek
  const sorted=finalStandings||[];
  const playerClubId=club?.id||club?.n;
  const isPlayerRow=t=>t.id===playerClubId||(t.n||t.name)===(club?.n||club?.name);
  /* [giro 666 · PO-858] il riquadro «Qualificazioni europee» non elencava chi vince la Coppa Nazionale, che dal giro 662 (decisioni Antonio
     05/12 21:57 e 23:25) va in COPPA EUROPA anche da retrocesso o da serie B. Ora il vincitore (l'eroe se l'ha vinta, altrimenti il tabellone
     vero, cup.winnerId) compare nel gruppo Europa Cup con «🏆 Coppa Nazionale»; se il piazzamento valeva la Conference passa da li' all'Europa
     (stessa regola del rollover); se era gia' in Champions/Europa resta dov'e' col 🏆. In serie B il riquadro dei movimenti aggiunge la riga.
     Solo la coppa della stessa coppia di leghe. Rosso __CPM_NO_G666 = com'era. Guardiano `npm run coppa-666`. */
  const _g666=_g661&&!(typeof window!=='undefined'&&window.__CPM_NO_G666);
  const _cw666=(()=>{try{
    if(!_g666||_isYouth99||(player.proStatus||"u18")!=="pro")return null;const cup=player.cup;if(!cup)return null;
    const w=cup.champion?club:(cup.winnerId?CLUBS.find(c=>c.id===cup.winnerId||c.n===cup.winnerId):null);if(!w)return null;
    const lg=cup.champion?_curLg99:(((leagueOverrides||{})[w.id])||w.lg);if(!(lg===_curLg99||(_pair99&&_pair99.includes(lg))))return null;
    const row=sorted.find(t=>(w.id&&t.id===w.id)||(t.n||t.name)===(w.n||w.name))||null;const pos=row?sorted.indexOf(row):-1;
    const cp=(row&&_isTopFlight132&&pos<_pe765)?coppaPerPosto763(_curLg99,pos):null;
    return{w,row,pos,lg,cp,me:cup.champion||isPlayerRow(w)};}catch(_e){return null;}})();

  const renderRow=(t,i)=>(
    <div key={t.id||i} style={{display:"flex",alignItems:"center",gap:8,padding:"5px 8px",borderRadius:RAD.xs,
      background:isPlayerRow(t)?"#eff6ff":i>=numTeams-3?"#fff1f2":i<3?"#fefce8":"transparent",
      borderLeft:i===0?"3px solid #fde68a":i>=numTeams-3?"3px solid #fca5a5":"3px solid transparent",
      marginBottom:2}}>
      <div style={{fontSize:FS.caption,fontWeight:700,color:i<3?TH.warning:TH.muted,width:18,textAlign:"right"}}>{i+1}</div>
      <div style={{flex:1,fontSize:FS.caption,fontWeight:isPlayerRow(t)?700:400,color:isPlayerRow(t)?TH.primary:TH.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
        {t.n||t.name}{isPlayerRow(t)?" 👈":""}
      </div>
      <div style={{fontSize:FS.caption,color:TH.muted,minWidth:60,textAlign:"right"}}>{t.played}G {t.gf}-{t.ga}</div>
      <div style={{fontSize:FS.small,fontWeight:900,color:TH.text,minWidth:28,textAlign:"right"}}>{t.pts}</div>
    </div>
  );

  // Show top-3, player row if outside top-3, bottom-3 (with ellipsis separators)
  let rows=[];
  if(sorted.length>0){
    const topN=sorted.slice(0,3);
    const botN=sorted.slice(-3);
    const playerInTop=playerPos<3;
    const playerInBot=playerPos>=sorted.length-3;
    rows=[...topN.map((t,i)=>renderRow(t,i))];
    if(!playerInTop&&!playerInBot){
      rows.push(<div key="sep1" style={{textAlign:"center",fontSize:FS.caption,color:TH.faint,padding:"2px 0"}}>…</div>);
      rows.push(renderRow(sorted[playerPos],playerPos));
    }
    if(!playerInBot||(sorted.length<=6)){
      if(!playerInTop&&!playerInBot)rows.push(<div key="sep2" style={{textAlign:"center",fontSize:FS.caption,color:TH.faint,padding:"2px 0"}}>…</div>);
      botN.forEach((t,i)=>{ const ri=sorted.length-3+i; if(ri>2&&ri!==playerPos)rows.push(renderRow(t,ri)); });
    }else if(sorted.length>3){
      rows.push(<div key="sep2" style={{textAlign:"center",fontSize:FS.caption,color:TH.faint,padding:"2px 0"}}>…</div>);
      botN.forEach((t,i)=>{ const ri=sorted.length-3+i; if(ri>2)rows.push(renderRow(t,ri)); });
    }
  }

  // Sprint 87: obiettivi progress
  const _spEnd=(typeof _objSpent==="function")?_objSpent(player||{}):{g:0,a:0,m:0};/* [7.294.0] obiettivi del club: al netto delle maglie precedenti */
  const objs=(seasonObjectives||[]).map(obj=>{
    const cur=objCurrent(obj,{g:playerStats.goals,a:playerStats.assists,m:playerStats.matches},_spEnd,playerPos>=0?playerPos+1:99);
    const done=objDone(obj,cur);
    const pct=obj.type==="standing"?Math.min(100,Math.round((obj.target/Math.max(cur,1))*100)):Math.min(100,Math.round((cur/obj.target)*100));
    return{...obj,cur,done,pct};
  });

  // Sprint 87: promo/retro dalla lega
  const promoTeams=sorted.length>=6?sorted.slice(0,3):[];
  const relegTeams=sorted.length>=6?sorted.slice(-3):[];

  // Sprint 87: awards summary rows
  const awardRows=awards?[
    /* [7.289.0] il Trofeo d'Oro è EUROPEO (l'etichetta diceva «della lega») e i numeri sono quelli delle
       classifiche europee — gol di campionato — non il totale di tutte le competizioni, che rendeva la riga
       incoerente col podio subito sopra. */
    awards.palloneOro?.playerWins&&{e:"🏆",label:"Trofeo d'Oro",sub:`${awards.playerLeagueGoals??playerStats.goals}⚽ ${awards.playerLeagueAssists??playerStats.assists}🎯 · miglior giocatore d'Europa`},
    awards.scarpaOro?.playerWins&&{e:"👟",label:"Re dei Bomber",sub:`Capocannoniere d'Europa con ${awards.playerLeagueGoals??playerStats.goals} gol`},
    awards.youngPlayer?.playerWins&&{e:"🌟",label:"Astro Nascente",sub:`Miglior giovane U23 · ${playerStats.goals}⚽ ${playerStats.assists}🎯`},
    awards.seasonRecord?.beaten&&{e:"📈",label:"Record stagionale!",sub:`${playerStats.goals} gol — nuovo primato di lega`},
    isChampion&&{e:"🥇",label:"Campione di lega",sub:`${club?.lg||"lega"} — trofeo conquistato`},
  ].filter(Boolean):[];

  // Sprint 87: euro recap
  const euroActive=euro&&euro.active&&(euro.groupResults||[]).length>0;
  const euroPhaseLabel=euro?.phase==="group"?"Fase a gironi":euro?.phase==="r16"?"Ottavi di finale":euro?.phase==="quarti"?"Quarti di finale":euro?.phase==="sf"?"Semifinale":euro?.phase==="final"?"Finale":euro?.phase==="eliminated"?"Eliminato":euro?.phase==="champion"?"Campione":"";/* [6.45.0 RC] mancava il caso "quarti" (tornava "") + fallback champion */
  const euroChamp=euro?.champion;
  const euroElim=euro?.eliminated&&!euro?.champion;

  // [7.25.0 collaudo PO «la vittoria delle coppe EUROPEE o con la NAZIONALE deve avere maggiore enfasi: una
  //   Champions è molto più prestigiosa di un campionato!»] GERARCHIA DEI TROFEI: il trionfo europeo di club
  //   e quello in Nazionale (Mondiale/Europeo/Coppa Nazioni, da worldMemory della stagione) aprono il fine
  //   stagione con un BANNER PREMIUM dedicato, SOPRA il titolo di lega — colori della competizione, copy epico.
  const _natWin25=(player.worldMemory||[]).find(m=>m&&m.season===season&&m.won&&(m.type==="euro_mondiale"||m.type==="nations_cup"))||null;
  const _celebrate83=isChampion||isPromoted||_isEuroZone132||euroChamp||!!_natWin25;/* [7.8.3] coriandoli sui traguardi positivi · [7.25.0] +trionfi europei/nazionali */
  return(
    <div style={{width:"100%"}}>
      {_celebrate83&&(<div style={{position:"fixed",inset:0,pointerEvents:"none",overflow:"hidden",zIndex:60}}>
        {Array.from({length:44}).map((_,i)=>{const _cc=["#f59e0b","#22c55e","#60a5fa","#f472b6","#facc15","#ef4444",club?.c||"#22c55e"];return <span key={i} style={{position:"absolute",left:((i*47)%100)+"%",top:"-8%",width:8,height:13,borderRadius:3,background:_cc[i%_cc.length],animation:`confettiFall ${(2.6+(i%5)*0.7).toFixed(1)}s linear ${((i%9)*0.4).toFixed(2)}s infinite`,opacity:0.92}}/>;})}
      </div>)}
      {/* [7.25.0] BANNER PREMIUM — trionfo europeo di club / trionfo in Nazionale: PRIMA di tutto il resto */}
      {(euroChamp||_natWin25)&&(()=>{
        const _CFG={UCL:{bg:"linear-gradient(150deg,#0a1c46,#1d4ed8 45%,#0a1c46)",fg:"#dbeafe",title:"CAMPIONI D'EUROPA!",sub:"Il tetto d'Europa: la notte più prestigiosa che il calcio conosca."},
          UEL:{bg:"linear-gradient(150deg,#431c03,#ea7c1a 45%,#431c03)",fg:"#ffedd5",title:"L'EUROPA È VOSTRA!",sub:"Un trofeo continentale: vale più di qualsiasi campionato."},
          UECL:{bg:"linear-gradient(150deg,#26103f,#7c3aed 45%,#26103f)",fg:"#ede9fe",title:"CAMPIONI DI CONFERENCE!",sub:"La prima stella europea: una notte che vale una storia intera."}};
        const _isNat=!!_natWin25&&!euroChamp;
        const _natTitle=_natWin25?(_natWin25.type==="nations_cup"?"COPPA DELLE NAZIONI!":(_natWin25.type_em==="Mondiale"?"CAMPIONI DEL MONDO!":"CAMPIONI D'EUROPA!")):"";
        const _cfg=euroChamp?(_CFG[euro?.competition]||_CFG.UCL):null;
        return(
        <div style={{marginTop:4,marginBottom:12,borderRadius:RAD.xl,padding:"22px 14px 20px",textAlign:"center",background:_isNat?"linear-gradient(150deg,#3b2a07,#d4a017 45%,#3b2a07)":_cfg.bg,boxShadow:"0 10px 34px rgba(0,0,0,0.35)"}}>
          <div style={{fontSize:56,lineHeight:1,animation:"pulse87 1.2s ease-in-out infinite"}}>🏆</div>
          <div style={{fontSize:FS.caption,letterSpacing:4,fontWeight:800,color:"rgba(255,255,255,0.72)",marginTop:8,textTransform:"uppercase"}}>{_isNat?((player.nation||"Nazionale")+" · Nazionale"):(euro?.competition==="UCL"?"Korward Champions Cup":euro?.competition==="UEL"?"Korward Europa Cup":"Korward Conference Cup")}</div>
          <div style={{fontSize:FS.h,fontWeight:900,color:"#fff",marginTop:3,letterSpacing:0.5,textShadow:"0 2px 12px rgba(0,0,0,0.4)"}}>{_isNat?_natTitle:_cfg.title}</div>
          <div style={{fontSize:FS.small,color:_isNat?"#fde68a":_cfg.fg,marginTop:6,fontStyle:"italic",lineHeight:1.5}}>{_isNat?"Con la maglia della tua nazione sul tetto del torneo: da oggi sei leggenda.":_cfg.sub}</div>
          {!_isNat&&<div style={{marginTop:8,fontSize:FS.caption,fontWeight:800,color:"rgba(255,255,255,0.88)"}}>{(club?.n||club?.name||"Il club")} entra nella storia — nessun campionato vale una notte così.</div>}
          {euroChamp&&_natWin25&&<div style={{marginTop:8,fontSize:FS.small,fontWeight:900,color:"#fde68a"}}>… e in Nazionale: {_natTitle} Una stagione irripetibile.</div>}
        </div>);})()}
      {/* [PO-302 tappa 2b · V2FineStagione] IL BILANCIO: occhiello «Stagione N · bilancio», posizione e lega in carattere TV, club e
          traguardo; sotto, i quattro numeri della stagione (gol in oro). Sostituisce l'intestazione pastello e il riquadro stato+numeri:
          stessi dati (emoji/etichetta del traguardo, posizione su N, titolo del giornale, festeggiamenti), nessuno tolto. */}
      <section data-cpm="finestagione-v2" style={{display:"flex",flexDirection:"column",gap:4,padding:"6px 2px 0",marginBottom:_sb(SP.sm),marginTop:4}}>
        <span style={{fontSize:FS.caption,fontWeight:FW.bold,letterSpacing:"0.16em",textTransform:"uppercase",color:TH.goldText}}>Stagione {season} · bilancio</span>
        <h1 style={{margin:0,...fsTV(FS.display,FW.bold),textTransform:"uppercase",letterSpacing:"0.02em",color:TH.text,overflowWrap:"anywhere"}}>{playerPos+1}° in {club?.lg||"Pro"}</h1>
        <span style={{fontSize:FS.body,color:TH.muted}}>{club?.n||club?.name} · <span style={{color:isChampion?TH.goldText:(isPromoted||_isEuroZone132)?TH.success:isRelegated?TH.danger:TH.muted,fontWeight:FW.bold}}>{statusEmoji} {statusLabel}</span> · {playerPos+1}/{numTeams}</span>
        <div style={{fontSize:FS.body,fontWeight:FW.bold,fontStyle:"italic",color:TH.text,marginTop:4}}>{headline}</div>
        {isChampion&&<div style={{marginTop:8,fontSize:FS.body,fontWeight:800,color:TH.goldText,letterSpacing:0.5}}>🎊 Campioni! La lega è vostra! 🎊</div>}
        {/* [7.8.3 collaudo PO «la qualificazione in Europa va festeggiata, soprattutto per una piccola come la Salernitana!»] festeggiamento dedicato per la qualificazione europea (e la promozione), con enfasi per le piazze piccole (prestigio basso) */}
        {!isChampion&&_isEuroZone132&&(()=>{const _small=(club?.p||60)<62;const _comp=_isCL132?"Coppa dei Campioni":_isEL132?"Coppa Europa":"Coppa Conference";const _bE=bannerEuropa155(!!euro?.champion,_small,club?.n||club?.name,_comp);return(
          <div style={{marginTop:8}}>
            <div style={{fontSize:FS.bodyLg,fontWeight:900,color:TH.success,letterSpacing:0.4}}>{_bE.titolo}</div>
            <div style={{marginTop:3,fontSize:FS.small,fontWeight:800,color:TH.success}}>{_bE.riga}</div>
            {_bE.piccola&&<div style={{marginTop:2,fontSize:FS.caption,fontWeight:700,color:TH.success,fontStyle:"italic"}}>Una notte che questa piazza ricorderà per sempre.</div>}
          </div>);})()}
        {!isChampion&&isPromoted&&<div style={{marginTop:8,fontSize:FS.bodyLg,fontWeight:900,color:TH.success,letterSpacing:0.4}}>🎉 PROMOSSI! Si sale di categoria! 🎉</div>}
        {/* [7.157.0] «a un soffio dall'Europa»: 8° = subito sotto lo spot Conference (7°) → l'Europa non parte. Chiarisce PERCHÉ, così non sembra un bug. */}
        {_justMissedEuro132&&<div style={{marginTop:8}}>
          <div style={{fontSize:FS.body,fontWeight:900,color:TH.goldText,letterSpacing:0.3}}>🎯 A un soffio dall'Europa!</div>
          <div style={{marginTop:3,fontSize:FS.caption,fontWeight:700,color:TH.muted,fontStyle:"italic"}}>{(_pe765+1)+"° posto — la zona "+(_pe765===2?"Coppa dei Campioni":"Conference")+" chiude al "+_pe765+"°."} Bastava una posizione: l'anno prossimo l'Europa è a un passo.</div>
        </div>}
      </section>
      <section data-cpm="finestagione-numeri-v2" style={{display:"grid",gridTemplateColumns:"repeat(4,minmax(0,1fr))",background:TH.card,border:"1px solid "+TH.cardBorder,borderRadius:RAD.lg,padding:"12px 4px",marginBottom:_sb(SP.sm)}}>
        {[{l:"Partite",v:playerStats.matches,c:TH.text},{l:"Gol",v:playerStats.goals,c:TH.goldText},{l:"Assist",v:playerStats.assists,c:TH.text},{l:"OVR",v:playerStats.ovr,c:TH.text}].map((k,i)=>(
          <div key={k.l} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:3,borderRight:i<3?"1px solid "+TH.divider:"none"}}>
            <span className="cpm-num" style={{...fsTV(FS.display,FW.bold),color:k.c}}>{k.v}</span>
            <span style={{fontSize:FS.caption,fontWeight:FW.semibold,letterSpacing:"0.12em",textTransform:"uppercase",color:TH.muted}}>{k.l}</span>
          </div>))}
      </section>
      {/* Sprint 100: narrative + coach dialog */}
      <Card style={{marginBottom:8,padding:"12px 14px"}}>
        <div className="cpm-leggi289" style={{fontSize:FS.caption,color:TH.text,lineHeight:1.55,marginBottom:_coachLine100?10:0,fontStyle:"italic"}}>{narrative}</div>
        {_coachLine100&&<div style={{borderTop:"1px solid "+TH.cardBorder,paddingTop:10}}>
          <div style={{display:"flex",alignItems:"flex-start",gap:10}}>
            <NpcFaceCoach coachName={player.coach?.name||"Mister"} size={38}/>
            <div style={{flex:1}}>
              <div style={{fontSize:FS.caption,color:TH.muted,marginBottom:4}}>{player.coach?.name||"Il Mister"} · fine stagione</div>
              <div className="cpm-leggi289" style={{fontSize:FS.small,color:TH.text,fontStyle:"italic",lineHeight:1.5}}>{_coachLine100.txt}</div>
            </div>
          </div>
        </div>}
      </Card>
      {/* Sprint 100: president dialog */}
      {_presLine100&&(()=>{const _v23=!(typeof window!=='undefined'&&window.__CPM_NO_PRES23);/* [23/09 POC] «standardizza»: il Presidente parlava da una card marrone scura fuori kit; ora Card chiara con la figurina del dirigente. Rosso __CPM_NO_PRES23 */
        return <Card data-cpm={_v23?"presidente23":undefined} style={_v23?{marginBottom:8,padding:"12px 14px"}:{marginBottom:8,padding:"12px 14px",background:"linear-gradient(135deg,#1c0d04,#2d1507)",border:"1px solid rgba(234,179,8,0.3)"}}>
        <div style={{display:"flex",alignItems:"flex-start",gap:10}}>
          {_v23?<Figurina tipo="dirigente" chiave={"presidente-"+(player.club||"")} larg={44}/>:<div style={{fontSize:FS.h,lineHeight:1}}>🏛️</div>}
          <div style={{flex:1}}>
            <div style={{fontSize:FS.caption,color:_v23?TH.muted:"#fde68a",fontWeight:_v23?800:undefined,marginBottom:4,textTransform:"uppercase",letterSpacing:1}}>Il Presidente — fine stagione</div>
            <div style={{fontSize:FS.small,color:_v23?TH.text:"#fef3c7",fontStyle:"italic",lineHeight:1.5}} className="cpm-leggi289">{_presLine100.txt}</div>
          </div>
        </div>
      </Card>;})()}
      <style>{`@keyframes pulse87{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}`}</style>

      {/* [PO-302 tappa 2b] traguardo, posizione e numeri della stagione sono nel bilancio in cima */}

      {/* [7.11.0 Sprint «Emozioni»] IL FILM DELLA STAGIONE — i momenti VERI dal diario + la miglior partita */}
      {(()=>{
        const _sn=player.season||1;
        const _prio={cup_trophy:0,first_national:1,first_national_goal:1,story:1,milestone:2,pledge:3};/* [7.14.0] i capitoli della storia entrano nel film */
        const _mo=(player.diary||[]).filter(d=>d&&d.season===_sn).sort((a,b)=>((_prio[a.type]!=null?_prio[a.type]:4)-(_prio[b.type]!=null?_prio[b.type]:4))).slice(0,6).sort((a,b)=>(a.week||0)-(b.week||0));
        const _best=(player.matchHistory||[]).filter(m=>m&&m.rating).sort((a,b)=>(b.rating||0)-(a.rating||0))[0];
        if(_mo.length===0&&!_best)return null;
        return(
        <Fisarmonica id="fine-il-film-della-stagione" titolo="🎬 Il film della stagione" aperta={true}><Card style={{borderRadius:"0 0 "+RAD.xs+"px "+RAD.xs+"px",borderTop:"none",marginBottom:12,padding:"14px 16px"}}>
          {_best&&<div style={{fontSize:FS.caption,color:TH.text,padding:"6px 0",borderBottom:`1px dashed ${TH.cardBorder}`}}><strong>⭐ La partita dell'anno:</strong> {_best.homeScore}-{_best.awayScore} vs {_best.opponent} — voto {_best.rating}{(_best.goals||0)>0?` · ${_best.goals}⚽`:""}{(_best.assists||0)>0?` · ${_best.assists}🎯`:""}</div>}
          {_mo.map((d,i)=>(<div key={i} style={{display:"flex",gap:8,alignItems:"flex-start",padding:"6px 0",borderBottom:i<_mo.length-1?`1px dashed ${TH.cardBorder}`:"none"}}>
            <span style={{fontSize:FS.body}}>{d.e||"📌"}</span>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:FS.caption,fontWeight:800,color:d.color||TH.text}}>{d.headline}</div>
              {d.body&&<div style={{fontSize:FS.caption,color:TH.muted,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{String(d.body).slice(0,90)}</div>}
            </div>
            <span style={{fontSize:FS.caption,color:TH.faint,flexShrink:0}}>W{d.week||"–"}</span>
          </div>))}
        </Card></Fisarmonica>);})()}

      {/* Sprint 87: Premiazioni */}
      {awardRows.length>0&&(
        <Fisarmonica id="fine-premiazioni-stagione" titolo={<>🎖 Premiazioni stagione {season}</>} aperta={true}><Card style={{borderRadius:"0 0 "+RAD.xs+"px "+RAD.xs+"px",borderTop:"none",marginBottom:12,padding:"12px 14px",background:TH.bgAmber,border:"1px solid #fde68a"}}>
          {awardRows.map((a,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"6px 0",borderBottom:i<awardRows.length-1?"1px solid #fde68a":"none"}}>
              <span style={{fontSize:FS.title}}>{a.e}</span>
              <div style={{flex:1}}>
                <div style={{fontSize:FS.small,fontWeight:800,color:TH.txAmber}}>{a.label}</div>
                <div style={{fontSize:FS.caption,color:TH.txAmber}}>{a.sub}</div>
              </div>
            </div>
          ))}
        </Card></Fisarmonica>
      )}

      {/* Sprint 87: Obiettivi stagione */}
      {objs.length>0&&(
        <Fisarmonica id="fine-obiettivi-stagione" titolo="🎯 Obiettivi stagione" aperta={true}><Card style={{borderRadius:"0 0 "+RAD.xs+"px "+RAD.xs+"px",borderTop:"none",marginBottom:12,padding:"12px 14px"}}>
          {objs.map((obj,i)=>(
            <div key={i} style={{marginBottom:i<objs.length-1?10:0}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:3}}>
                <div style={{display:"flex",alignItems:"center",gap:6}}>
                  <span style={{fontSize:FS.bodyLg}}>{obj.done?"✅":"❌"}</span>
                  <span style={{fontSize:FS.caption,fontWeight:obj.done?700:400,color:obj.done?TH.text:TH.muted}}>{obj.label}</span>
                </div>
                <span style={{fontSize:FS.caption,color:obj.done?"#16a34a":"#dc2626",fontWeight:700}}>
                  {obj.type==="standing"?`${obj.cur}°/${obj.target}°`:`${obj.cur}/${obj.target}`}
                </span>
              </div>
              <div style={{height:5,borderRadius:RAD.pill,background:TH.cardBorder,overflow:"hidden"}}>
                <div style={{height:"100%",width:obj.pct+"%",background:obj.done?"#22c55e":"#f97316",borderRadius:RAD.pill,transition:"width 0.6s ease"}}/>
              </div>
              {obj.done&&obj.bonus&&(
                <div style={{fontSize:FS.caption,color:"#16a34a",marginTop:2}}>
                  +{[obj.bonus.morale&&`${obj.bonus.morale} morale`,obj.bonus.coachTrust&&`${obj.bonus.coachTrust} fiducia`,obj.bonus.popularity&&`${obj.bonus.popularity} popolarità`].filter(Boolean).join(" · ")}
                </div>
              )}
            </div>
          ))}
        </Card></Fisarmonica>
      )}

      {/* Fase carriera + narrativa */}
      <Card data-cpm="fase517" style={{marginBottom:12,padding:"12px 14px",background:phase.bg,border:"1px solid "+phase.border}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
          <span style={{fontSize:FS.title}}>{phase.e}</span>
          <div>
            <div data-cpm="fase517-titolo" style={{fontSize:FS.small,fontWeight:800,color:phase.tx||phase.col}}>{phase.label} · {player.age} anni</div>
            <div style={{fontSize:FS.caption,color:TH.muted}}>{phase.desc}</div>
          </div>
        </div>
        <div style={{fontSize:FS.caption,color:TH.text,lineHeight:1.55,fontStyle:"italic",borderTop:"1px solid "+phase.border,paddingTop:8,marginTop:2}}><div className="cpm-leggi289">"{narrative}"</div></div>
      </Card>

      {/* Momento della stagione */}
      {bestMatch&&(bestMatch.goals>0||bestMatch.assists>0||(bestMatch.rating||0)>=8)&&(
        <Fisarmonica id="fine-momento-della-stagione" titolo="⚡ Momento della stagione" aperta={true}><Card style={{borderRadius:"0 0 "+RAD.xs+"px "+RAD.xs+"px",borderTop:"none",marginBottom:12,padding:"12px 14px"}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{fontSize:FS.h,lineHeight:1}}>{bestMatch.goals>=2?"🔥":bestMatch.goals>=1?"⚽":bestMatch.assists>=1?"🎯":"⭐"}</div>
            <div style={{flex:1}}>
              <div style={{fontSize:FS.small,fontWeight:700,color:TH.text}}>vs {bestMatch.opponent||bestMatch.oppAbbr||"?"} · {bestMatch.homeScore}-{bestMatch.awayScore}</div>
              <div style={{fontSize:FS.caption,color:TH.muted}}>{bestMatch.goals>0?bestMatch.goals+"⚽ ":""}{bestMatch.assists>0?bestMatch.assists+"🎯 ":""}{bestMatch.rating?"★ "+bestMatch.rating:""} · {bestMatch.won?"Vittoria":bestMatch.drew?"Pareggio":"Sconfitta"}</div>
            </div>
          </div>
        </Card></Fisarmonica>
      )}

      {/* Sprint 87: Europa recap */}
      {euroActive&&(
        <Fisarmonica id="fine-sezione" titolo={<>{euro.competition==="UCL"?"⭐ Korward Champions Cup":euro.competition==="UEL"?"🟡 Korward Europa Cup":"🟣 Korward Conference Cup"}</>} aperta={true}><Card style={{borderRadius:"0 0 "+RAD.xs+"px "+RAD.xs+"px",borderTop:"none",marginBottom:12,padding:"12px 14px",background:euro.competition==="UCL"?"#eff6ff":euro.competition==="UEL"?"#fff7ed":"#f5f3ff",border:"1px solid "+(euro.competition==="UCL"?"#bfdbfe":euro.competition==="UEL"?"#fed7aa":"#ddd6fe")}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
            <span style={{fontSize:FS.small,fontWeight:700,color:TH.text}}>{(()=>{/* [giro 200 · PO-448 p.2] «Eliminato · 12 pt nel girone» sopra
                «Corsa finita agli ottavi»: l'intestazione dice DOVE si e' usciti (ultimo turno KO giocato). Rosso __CPM_NO_G200 = com'era. */
              const _ko=(euro.koResults||[]),_l=_ko.length?String(_ko[_ko.length-1].phase||""):"";
              const _D={r16:"agli ottavi",quarti:"ai quarti",sf:"in semifinale",final:"in finale"};
              return (_g200x()&&euroElim&&_D[_l])?("Eliminato "+_D[_l]):euroPhaseLabel;})()}</span>
            <span style={{fontSize:FS.caption,color:TH.muted}}>{euro.pts||0} pt nel girone</span>
          </div>
          {(euro.groupResults||[]).length>0&&(
            <div style={{fontSize:FS.caption,color:TH.muted,marginBottom:6}}>
              {(euro.groupResults||[]).map((r,i)=>{
                const opp=r.opp||r.opponent||"?";
                const hs=r.hs??r.homeScore??"-"; const as=r.as??r.awayScore??"-";
                const res=r.won?"V":r.drew?"N":"P";/* [7.999.49 parte A] esiti V·N·P */
                return <span key={i} style={{marginRight:8,color:r.won?"#16a34a":r.drew?"#d97706":"#dc2626"}}>{res} vs {opp} ({hs}-{as})</span>;
              })}
            </div>
          )}
          {euroChamp&&<div style={{fontSize:FS.caption,fontWeight:700,color:TH.txAmber,background:_g517()?TH.bgAmber:"#fef08a",padding:"4px 8px",borderRadius:RAD.xs,textAlign:"center"}}>🏆 Campione {euroSig(euro.competition)}!</div>}
          {euroElim&&(()=>{
            /* [7.302.0 collaudo PO «frase sgrammaticata e ripetitiva sull'eliminazione dalla KCC»]
               la riga componeva «Eliminati in fase {label}» con label = «Eliminato» quando `euro.phase`
               vale già "eliminated" (uscita dal girone) → «Eliminati in fase eliminato.», sgrammaticata e
               ripetitiva del titolo qui sopra. Ora dice DOVE si è usciti, derivandolo dai fatti: l'ultimo
               turno KO disputato, oppure il girone (col bilancio vero: punti e gare). */
            const _ko=(euro.koResults||[]);
            const _last=_ko.length?String(_ko[_ko.length-1].phase||""):"";
            const _OUT={r16:"agli ottavi di finale",quarti:"ai quarti di finale",sf:"in semifinale",final:"in finale"};
            const _gp=(euro.groupResults||[]).length;
            const _txt=_OUT[_last]
              ? `Corsa finita ${_OUT[_last]}.`
              : (_gp?`Fuori nella fase a gironi: ${euro.pts||0} punti in ${_gp} gare.`:"Corsa finita nella fase a gironi.");
            return <div style={{fontSize:FS.small,color:TH.muted,fontStyle:"italic"}}>{_txt}</div>;
          })()}
          {euro.qualified&&!euroChamp&&!euroElim&&<div style={{fontSize:FS.small,color:"#16a34a",fontWeight:700}}>✅ Qualificati alla fase successiva</div>}
        </Card></Fisarmonica>
      )}

      {/* Sprint 87: Rivale */}
      {rival&&(
        <Fisarmonica id="fine-il-tuo-rivale" titolo={<>⚔️ Il tuo rivale — {rival.name}</>} aperta={true}><Card style={{borderRadius:"0 0 "+RAD.xs+"px "+RAD.xs+"px",borderTop:"none",marginBottom:12,padding:"12px 14px"}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr auto 1fr",gap:4,alignItems:"center",textAlign:"center"}}>
            <div>
              <div style={{fontSize:FS.caption,fontWeight:700,color:TH.brandText}}>{player.name}</div>
              <div style={{fontSize:FS.caption,color:TH.muted}}>{club?.n||"–"}</div>
              <div style={{fontSize:FS.title,fontWeight:900,color:TH.text,margin:"4px 0"}}>{playerStats.goals}<span style={{fontSize:FS.caption}}>⚽</span></div>
              <div style={{fontSize:FS.caption,color:TH.muted}}>OVR {playerStats.ovr}</div>
            </div>
            <div style={{fontSize:FS.body,fontWeight:900,color:TH.muted}}>VS</div>
            <div>
              <div style={{fontSize:FS.caption,fontWeight:700,color:"#dc2626"}}>{rival.name}</div>
              <div style={{fontSize:FS.caption,color:TH.muted}}>{rival.club?.n||"–"}</div>
              <div style={{fontSize:FS.title,fontWeight:900,color:TH.text,margin:"4px 0"}}>{rival.goals||0}<span style={{fontSize:FS.caption}}>⚽</span></div>
              <div style={{fontSize:FS.caption,color:TH.muted}}>OVR {rival.ovr||"–"}</div>
            </div>
          </div>
          <div style={{textAlign:"center",marginTop:6,fontSize:FS.caption,color:TH.muted,fontStyle:"italic"}}>
            {rival.relationship==="amico"?"🤝 Siete diventati amici nel tempo":rival.relationship==="rispettato"?"🫡 Si rispettano a vicenda":"⚡ La rivalità continua"}
          </div>
        </Card></Fisarmonica>
      )}

      {/* Champion banner */}
      {champion&&!isChampion&&(
        <Card style={{marginBottom:12,padding:"10px 14px",textAlign:"center"}} bg={TH.bgAmber} border="#fde68a">
          <div style={{fontSize:FS.small,fontWeight:700,color:TH.txAmber}}>🏆 Campione: <strong>{champion.n||champion.name}</strong> · {champion.pts} pt</div>
        </Card>
      )}

      {/* Standings */}
      {sorted.length>0&&(
        <Fisarmonica id="fine-classifica-finale" titolo="📊 Classifica finale"><Card style={{borderRadius:"0 0 "+RAD.xs+"px "+RAD.xs+"px",borderTop:"none",marginBottom:12,padding:"12px 14px"}}>
          <div style={{display:"flex",justifyContent:"flex-end",gap:12,fontSize:FS.caption,color:TH.faint,marginBottom:4,paddingRight:4}}>
            <span>PG GF-GA</span><span style={{minWidth:28,textAlign:"right"}}>PT</span>
          </div>
          {rows}
          <div style={{display:"flex",gap:10,marginTop:8,fontSize:FS.caption,flexWrap:"wrap"}}>
            {_isYouth99?<span style={{color:"#f59e0b"}}>🏆 Campione Primavera</span>:_isTopFlight132?(
              <>
                <span style={{color:"#f59e0b"}}>🏆 Campione</span>
                {_g661?_leg661.map(([z,t])=>(<span key={z} style={{color:z==="cl"?"#3b82f6":z==="el"?"#f97316":"#22c55e"}}>{z==="cl"?t.replace("⬆","🌍"):t}</span>)):<>
                <span style={{color:"#3b82f6"}}>🌍 CL (1-4)</span>
                <span style={{color:"#f97316"}}>🟠 EL (5-6)</span>
                <span style={{color:"#22c55e"}}>🟢 Conf. (7)</span></>}
              </>
            ):<span style={{color:TH.warning}}>🟡 Top 3 · promozione</span>}
            {!_isYouth99&&_hasLower98&&<span style={{color:TH.danger}}>🔴 Ultimi 3 · retrocessione</span>}
          </div>
        </Card></Fisarmonica>
      )}

      {/* Sprint 87/132: Movimenti lega — differenziato per top-flight vs lower · [6.99.0] MAI per le Primavera (niente coppe europee né movimenti) */}
      {sorted.length>0&&!_isYouth99&&(
        <Card style={{marginBottom:12,padding:"12px 14px"}}>
          {_isTopFlight132?(
            <>
              <div style={{fontSize:FS.caption,color:TH.muted,textTransform:"uppercase",letterSpacing:1.5,marginBottom:8}}>🌍 Qualificazioni Europee</div>
              {[{label:`🏆/🌍 Champions Cup`,color:"#3b82f6",teams:_g661?_eu661("UCL"):sorted.slice(0,4)},{label:"🟠 Europa Cup",color:"#f97316",teams:_g661?_eu661("UEL"):sorted.slice(4,6),coppa:_cw666&&(!_cw666.cp||_cw666.cp==="UECL")?_cw666:null},{label:"🟢 Conference Cup",color:"#22c55e",teams:(_g661?_eu661("UECL"):sorted.slice(6,7)).filter(t=>!(_cw666&&_cw666.row===t))}].filter(g=>g.teams.length||g.coppa).map(({label,color,teams,coppa})=>(
                <div key={label} style={{marginBottom:8}}>
                  <div style={{fontSize:FS.caption,fontWeight:700,color,marginBottom:3}}>{label}</div>
                  {teams.map((t,i)=>(
                    <div key={i} style={{display:"flex",alignItems:"center",gap:6,padding:"2px 0",fontSize:FS.caption}}>
                      <span style={{color,fontWeight:700,width:20,textAlign:"right"}}>{sorted.indexOf(t)+1}°</span>
                      <span style={{flex:1,color:isPlayerRow(t)?TH.primary:TH.text,fontWeight:isPlayerRow(t)?700:400}}>{t.n||t.name}{_cw666&&_cw666.row===t?" 🏆":""}{isPlayerRow(t)?" 👈":""}</span>
                      <span style={{color:TH.muted,fontSize:FS.caption}}>{t.pts}pt</span>
                    </div>
                  ))}
                  {coppa&&<RigaCoppa666 c={coppa} color={color}/>}
                </div>
              ))}
              {_hasLower98&&<div style={{borderTop:"1px solid "+TH.cardBorder,paddingTop:8}}>
                <div style={{fontSize:FS.small,fontWeight:700,color:"#dc2626",marginBottom:3}}>⬇️ {_relegDestLg99?`Retrocesse in ${_relegDestLg99}`:"Retrocesse"}</div>
                {relegTeams.map((t,i)=>(
                  <div key={i} style={{display:"flex",alignItems:"center",gap:6,padding:"2px 0",fontSize:FS.caption}}>
                    <span style={{color:"#dc2626",fontWeight:700,width:20,textAlign:"right"}}>{sorted.length-2+i}°</span>
                    <span style={{flex:1,color:isPlayerRow(t)?TH.primary:TH.text,fontWeight:isPlayerRow(t)?700:400}}>{t.n||t.name}{isPlayerRow(t)?" 👈":""}</span>
                    <span style={{color:TH.muted,fontSize:FS.caption}}>{t.pts}pt</span>
                  </div>
                ))}
              </div>}
            </>
          ):(
            (promoTeams.length>0||_cw666)&&(
              <>
                {_cw666&&<div data-coppa666="1" style={{marginBottom:8}}>{/* [giro 666 PO-858] la coppa della serie B vale la Coppa Europa */}
                  <div style={{fontSize:FS.caption,color:TH.muted,textTransform:"uppercase",letterSpacing:1.5,marginBottom:6}}>🌍 Qualificazioni Europee</div>
                  <div style={{fontSize:FS.caption,fontWeight:700,color:"#f97316",marginBottom:3}}>🟠 Europa Cup</div>
                  <RigaCoppa666 c={_cw666} color="#f97316"/>
                </div>}
                {promoTeams.length>0&&<>
                <div style={{fontSize:FS.caption,color:TH.muted,textTransform:"uppercase",letterSpacing:1.5,marginBottom:8}}>🔀 Movimenti di lega</div>
                <div style={{marginBottom:6}}>
                  <div style={{fontSize:FS.small,fontWeight:700,color:"#16a34a",marginBottom:4}}>⬆️ {_promoDestLg99?`Promosse in ${_promoDestLg99}`:"Promosse alla lega superiore"}</div>
                  {promoTeams.map((t,i)=>(
                    <div key={i} style={{display:"flex",alignItems:"center",gap:6,padding:"3px 0",fontSize:FS.caption}}>
                      <span style={{color:"#16a34a",fontWeight:700,width:16,textAlign:"right"}}>{i+1}°</span>
                      <span style={{flex:1,color:isPlayerRow(t)?TH.primary:TH.text,fontWeight:isPlayerRow(t)?700:400}}>{t.n||t.name}{isPlayerRow(t)?" 👈":""}</span>
                      <span style={{color:TH.muted,fontSize:FS.caption}}>{t.pts}pt</span>
                    </div>
                  ))}
                </div>
                {_hasLower98&&<div style={{borderTop:"1px solid "+TH.cardBorder,paddingTop:8}}>{/* [giro 98 D7] senza serie inferiore niente elenco delle retrocesse */}
                  <div style={{fontSize:FS.small,fontWeight:700,color:"#dc2626",marginBottom:4}}>⬇️ {_relegDestLg99?`Retrocesse in ${_relegDestLg99}`:"Retrocesse alla lega inferiore"}</div>
                  {relegTeams.map((t,i)=>(
                    <div key={i} style={{display:"flex",alignItems:"center",gap:6,padding:"3px 0",fontSize:FS.caption}}>
                      <span style={{color:"#dc2626",fontWeight:700,width:16,textAlign:"right"}}>{sorted.length-2+i}°</span>
                      <span style={{flex:1,color:isPlayerRow(t)?TH.primary:TH.text,fontWeight:isPlayerRow(t)?700:400}}>{t.n||t.name}{isPlayerRow(t)?" 👈":""}</span>
                      <span style={{color:TH.muted,fontSize:FS.caption}}>{t.pts}pt</span>
                    </div>
                  ))}
                </div>}
                </>}
              </>
            )
          )}
        </Card>
      )}

      {/* Albo d'oro */}
      {trophies.length>0&&(
        <Fisarmonica id="fine-albo-d-oro" titolo="🏆 Albo d'oro"><Card style={{borderRadius:"0 0 "+RAD.xs+"px "+RAD.xs+"px",borderTop:"none",marginBottom:12,padding:"12px 14px"}}>
          {trophies.map((t,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"5px 0",borderBottom:i<trophies.length-1?"1px solid "+TH.cardBorder:"none"}}>
              <span style={{fontSize:FS.bodyLg}}>🏆</span>
              <div style={{flex:1}}>
                <div style={{fontSize:FS.small,fontWeight:700,color:TH.text}}>Stagione {t.season}</div>
                <div style={{fontSize:FS.caption,color:TH.muted}}>{t.club} · {compLbl(t.league)}</div>
              </div>
            </div>
          ))}
        </Card></Fisarmonica>
      )}

      {/* Contract status */}
      <div style={{marginBottom:8,padding:"8px 12px",borderRadius:RAD.sm,background:contractExpiredNow?"#fff1f2":contractYearsLeft===1?"#fff7ed":"#f0fdf4",border:"1px solid "+(contractExpiredNow?"#fca5a5":contractYearsLeft===1?"#fed7aa":"#bbf7d0"),display:"flex",alignItems:"center",gap:8}}>
        <span style={{fontSize:FS.bodyLg}}>{contractExpiredNow?"❌":contractYearsLeft===1?"⚠️":"📄"}</span>
        <div>
          <div style={{fontSize:FS.caption,fontWeight:700,color:contractExpiredNow?"#dc2626":contractYearsLeft===1?"#d97706":"#16a34a"}}>
            {_addio200?"Ultima stagione: hai annunciato il ritiro":(contractExpiredNow&&_c200&&!_c200.scaduto)?"Contratto in scadenza — tratta il rinnovo o trova una squadra":contractExpiredNow?"Contratto scaduto — tratta il rinnovo o trova una squadra":contractYearsLeft===1?"Ultimo anno di contratto — occhio alle offerte":"Contratto attivo · "+contractYearsLeft+" ann"+(contractYearsLeft===1?"o":"i") + " rimanent"+(contractYearsLeft===1?"e":"i")}
          </div>
          {(player.contract?.wage||0)>0&&<div style={{fontSize:FS.caption,color:TH.muted}}>{_fmtWageY133(player.contract.wage||0)} / anno</div>}
        </div>
      </div>

      {onRetire&&(player.age||17)>=35&&(
        <div style={{marginBottom:8,padding:"10px 14px",borderRadius:RAD.sm,background:TH.bgAmber,border:"1px solid #fde68a",textAlign:"center"}}>
          <div style={{fontSize:FS.caption,color:TH.txAmber,marginBottom:6}}>Hai {player.age} anni. Vuoi concludere qui la tua carriera con una cerimonia d'addio?</div>
          <Btn onClick={onRetire} v="danger" fw>👟 Ritirati — Fine di un'era</Btn>
        </div>
      )}
      {/* [7.286.0 direttiva PO «i messaggi toast a inizio stagione che arrivano a cascata non devono permettere
          di avviare subito la nuova stagione altrimenti si mischia tutto»] il rollover accoda una raffica di
          notifiche (premi, crescita, economia, movimenti): partendo prima che finisca, quelle della stagione
          CHIUSA finivano sopra la schermata di quella NUOVA. Ora il pulsante aspetta che il riepilogo sia
          scorso — e la coda 7.286.0, che comprime le raffiche, fa sì che l'attesa duri pochi secondi. */}
      {/* [giro 155 B12, collaudo 177: «Il giorno dell'addio» sotto la piega, dopo 7 fisarmoniche] il tasto che chiude la stagione
          (o la carriera) resta FISSO in fondo allo schermo, come il piede dell'analisi 217. Rosso __CPM_NO_G155_B12. */}
      <div data-cpm="fine155-piede" style={_g155("B12")?{}:{position:"sticky",bottom:0,zIndex:5,paddingTop:SP.sm,paddingBottom:`calc(${SP.sm}px + env(safe-area-inset-bottom, 0px))`,background:TH.bg}}>
      {farewell&&onRetire?(
        <Btn onClick={onRetire} v="danger" fw disabled={!!notifBusy} style={{padding:"16px",fontSize:FS.bodyLg,marginTop:4,...(notifBusy?{opacity:.55}:{})}}>
          {notifBusy?"📣 Riepilogo in corso…":"🏁 Il giorno dell'addio →"}
        </Btn>
      ):(
      <Btn onClick={onNewSeason} v="primary" fw disabled={!!notifBusy} style={{padding:"14px",minHeight:54,...fsTV(FS.title,FW.bold),textTransform:"uppercase",letterSpacing:"0.08em",marginTop:4,...(notifBusy?{opacity:.55}:{})}}>{/* [PO-302 tappa 2b] tasto chiaro in carattere TV */}
        {notifBusy?"📣 Riepilogo in corso…":`🆕 Inizia Stagione ${season+1} →`}
      </Btn>
      )}
      </div>
    </div>
  );
}

/* ========================================
   CLUB PRESENTATION SCREEN  (Sprint 3 — S3-A)
   Shown after any new signing (transfer or first pro contract)
======================================== */
function ClubPresentationScreen({club,contractType,playerName,onContinue}){
  const col=club?.col||club?.c||TH.primary;
  const stadiumName=getStadiumName(club);
  const COACH_QUOTES=[
    "Sei esattamente il profilo che cercavamo. Benvenuto in famiglia.",
    "Ho visto le tue partite. So già che farai grandi cose con noi.",
    "Qui troverai il campo che meriti. Dai il massimo ogni giorno.",
    "Questo club ha bisogno di giocatori con la tua mentalità. Vai.",
    "Punta a diventare il protagonista di questa stagione. Ci conto.",
    "Non deludermi. So che ne sei capace. Buona fortuna.",
  ];
  const ATMOS=[
    "📸 I fotografi dei media ti attendono fuori dal centro sportivo.",
    "📣 La curva ha già lanciato un coro con il tuo nome.",
    "🤝 Il presidente ti stringe la mano davanti alle telecamere.",
    "🏟️ Il tuo numero di maglia è già in vendita allo store del club.",
    "📰 I giornalisti fanno a gara per farti le prime domande.",
    "👥 Decine di tifosi aspettavano fuori dal centro sportivo.",
  ];
  const qIdx=hashStr((club?.id||"x")+(playerName||""))%COACH_QUOTES.length;
  const aIdx=hashStr((club?.n||"x")+(contractType||""))%ATMOS.length;
  const type=(contractType||"").toLowerCase();
  const verb=type.includes("prest")?"in prestito al":type.includes("primo")||type.includes("profess")?"firma il primo contratto con":"firma per";
  const headline=`${playerName} ${verb} ${club?.n||"il club"}!`;
  const[tick,setTick]=useState(0);
  useEffect(()=>{if(tick>=60)return;const t=setTimeout(()=>setTick(n=>n+1),70);return()=>clearTimeout(t);},[tick]);
  const pct=Math.round((tick/60)*100);
  return(
    <div style={{width:"100%"}}>
      {/* Club hero banner */}
      <div style={{width:"100%",background:`linear-gradient(135deg,${col}28,${col}0a)`,border:`1px solid ${col}55`,borderRadius:RAD.lg,padding:"18px 16px",textAlign:"center",marginBottom:12}}>
        <div style={{fontSize:FS.caption,color:TH.muted,letterSpacing:3,textTransform:"uppercase",marginBottom:8}}>🎉 Ufficiale</div>
        <TeamBadge team={club} size={64}/>
        <h1 style={{fontSize:FS.title,fontWeight:900,margin:"10px 0 2px",color:TH.text}}>{club?.n||club?.name}</h1>
        <div style={{fontSize:FS.caption,color:TH.muted,marginBottom:6}}>{club?.lg||club?.nat||"Professionismo"}</div>
        <div style={{fontSize:FS.caption,color:col,fontWeight:700,padding:"3px 10px",background:`${col}22`,borderRadius:RAD.sm,display:"inline-block"}}>{contractType}</div>
      </div>
      {/* Headline */}
      <Card bg={TH.bgGreen} border="#bbf7d0" style={{marginBottom:10,padding:"10px 14px"}}>
        <div style={{fontSize:FS.caption,color:TH.success,textTransform:"uppercase",letterSpacing:1.5,marginBottom:4}}>📰 Manchette</div>
        <div style={{fontSize:FS.body,fontWeight:700,color:TH.text,lineHeight:1.4}}>{headline}</div>
      </Card>
      {/* Stadium + prestige */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:10}}>
        <Card style={{padding:"10px 12px"}}>
          <div style={{fontSize:FS.caption,color:TH.muted,marginBottom:3}}>🏟️ Stadio</div>
          <div style={{fontSize:FS.caption,fontWeight:700,color:TH.text,lineHeight:1.3}}>{stadiumName}</div>
        </Card>
        <Card style={{padding:"10px 12px",textAlign:"center"}}>
          <div style={{fontSize:FS.caption,color:TH.muted,marginBottom:3}}>Prestigio</div>
          <div style={{fontSize:FS.title,fontWeight:900,color:col,lineHeight:1}}>{club?.p||60}</div>
        </Card>
      </div>
      {/* Coach quote */}
      <Card style={{marginBottom:10,padding:"12px 14px"}}>
        <div style={{fontSize:FS.caption,color:TH.muted,textTransform:"uppercase",letterSpacing:1.5,marginBottom:6}}>💬 Il mister dice</div>
        <div style={{fontSize:FS.small,color:TH.text,lineHeight:1.6,fontStyle:"italic"}}>"{COACH_QUOTES[qIdx]}"</div>
      </Card>
      {/* Atmosphere */}
      <Card bg={TH.bgAmber} border="#fde68a" style={{marginBottom:14,padding:"10px 14px"}}>
        <div style={{fontSize:FS.small,color:TH.txAmber}}>{ATMOS[aIdx]}</div>
      </Card>
      {/* Progress */}
      <div style={{height:2,background:TH.cardBorder,borderRadius:RAD.pill,marginBottom:14,overflow:"hidden"}}>
        <div style={{height:"100%",width:`${pct}%`,background:`linear-gradient(90deg,${col},#f59e0b)`,transition:"width .07s"}}/>
      </div>
      <Btn onClick={onContinue} v="primary" fw style={{padding:"16px",fontSize:FS.bodyLg}}>
        🏟️ Inizia la tua storia a {club?.n||"questo club"} →
      </Btn>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   [giro 481 · PO-708 «idee per la fase ritiro, è carino ma inserire qualche cosa anche in 3D»] BOZZE 3D DEL RITIRO.
   SPENTE: tutto ciò che sta qui sotto vive solo con `window.__CPM_RITIRO481` (nessun montaggio, nessun caricamento, nessuna riga del
   salvataggio toccata senza quella bandiera). Sono BOZZE per far scegliere il PO, non una funzione rilasciata.
   Una scena sola, il CAMPO DEL RITIRO (niente stadio, niente folla: prato, una porta, teloni dello sponsor del ritiro, alberi, colline,
   l'albergo), con due momenti:
     · idea "tiri" — la seduta di tiri in porta: una scelta su tre, il corpo calcia (clip `penalty`), il portiere si tuffa (`gk-dive`);
     · idea "foto" — la foto di squadra: due file davanti al telone, «Scatta», lampo e la foto resta come cartolina.
   Riusa SOLO ciò che il gioco ha già: corpi CGTrader (lod1, lo stesso file della serata) con le loro clip, `corpoCG23`,
   `appearanceFromSeed`, `cgCorporatura`/`cgCapelli142`, la regola delle spalle `_spalle146`, lo sviluppo del colore `sviluppoColore178`.
   L'esito del tiro è una funzione pura (`esitoTiro481`), e NELLA BOZZA NON SCRIVE NULLA nel salvataggio: l'effetto è solo proposto.
   ════════════════════════════════════════════════════════════════════════ */
const _g481=()=>!!(typeof window!=='undefined'&&window.__CPM_RITIRO481);
const TIRI481=[
  {id:"incrocio",e:"🎯",l:"Incrocio basso",d:"Piatto sul palo lontano: conta la tecnica",stat:"tecnica",base:0.50,tx:-3.05,ty:0.30},
  {id:"potenza",e:"💥",l:"Potenza sotto la traversa",d:"Collo pieno: conta il tiro, ma si alza facile",stat:"tiro",base:0.40,tx:1.9,ty:2.05},
  {id:"giro",e:"🪶",l:"A giro sul secondo palo",d:"Interno a rientrare: conta il dribbling del piede",stat:"dribbling",base:0.45,tx:3.0,ty:1.45}];
function esitoTiro481(player,sceltaId){
  const sc=TIRI481.find(x=>x.id===sceltaId)||TIRI481[0];const p=player||{};
  const v=((p.stats||{})[sc.stat])||60;
  const prob=Math.max(0.15,Math.min(0.9,sc.base+(v-60)*0.012));
  const h=(Math.abs(hashStr(String((p.club&&p.club.id)||"x")+"|tiro481|"+(p.season||1)+"|"+sc.id))%1000)/1000;
  let esito=h<prob?"gol":(h<prob+(1-prob)*0.6?"parata":"fuori");
  try{if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&/^(gol|parata|fuori)$/.test(String(window.__CPM_R481_ESITO||"")))esito=window.__CPM_R481_ESITO;}catch(_e){}/* solo banco di prova: per fotografare i tre esiti */
  return{scelta:sc.id,esito,prob:Math.round(prob*100),
    testo:esito==="gol"?"Rete. Il preparatore dei portieri raccoglie il pallone, il mister annuisce da bordo campo.":esito==="parata"?"Il portiere ci arriva: bel tiro, parata migliore. Si torna in fila.":"«Un altro», dice il mister senza alzare la voce."};
}
/* [giro 489 · PO-708, decisione PO 29/11 «ok, ma l'aspetto deve essere quello delle figurine come nelle altre scene 3D»] IL CAMPO DEL RITIRO
   ACCESO: la foto di squadra e il campo vivo dietro le schede del racconto. Rosso window.__CPM_NO_G489 = come al giro 481 (racconto di solo
   testo; con __CPM_RITIRO481 le bozze, coi corpi dal seme e le maglie a tinta unita, e nessuna cartolina nel diario).
     · UNA TELA per tutto il racconto (idea "campo"): la scena resta montata da una scheda all'altra e cambia solo il MODO — «vivo» (i compagni
       corricchiano attorno al campo, la camera gira lenta) o «foto» (due file davanti alla porta, il mister in fondo alla fila dietro).
     · ASPETTO DALLA FIGURINA come in partita e nelle cerimonie: capelli e pelle da figurina240 (giro 240, compensazione RESA240 misurata per
       ora: 'ritiro-day' / 'ritiro-dusk'), statura e corporatura da corpoFigurina489 (lo stesso calcolo del giro 412 in partita), l'eroe dal suo
       avatar (corpoEroe431) e dalla sua figurina, il mister dalla figurina «mister» del suo nome (come NpcFaceCoach).
     · MAGLIE DELLA PARTITA: kitCG489 (src/12), lo stesso codice che veste i corpi in campo — motivo del club, rifiniture, calzettoni.
     · L'ORA la decide il seme del ritiro (club + stagione): giorno o sera; __CPM_TOD=day|dusk la forza (collaudo).
   Testimone window.__CPM_R481 (stato) + misuraPelle240('ritiro-<ora>') con __CPM_G240W. */
const _g489=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G489);
/* [giro 518 · PO-739 «Migliorare le scene 3d del ritiro, scenetta troppo ripetitiva e mancano diversi dettagli (es. Cartelloni pubblicitari,
   qualche spettatore, ecc, ecc). Evitare scroll!»] OGNI PAGINA DEL RITIRO HA LA SUA SCENA. Rosso window.__CPM_NO_G518 = giro 489 (la stessa
   corsetta su ogni pagina, campo senza arredi, impaginazione di prima).
     · sceneRitiro518: funzione PURA (tipo di pagina, seme club+stagione, eventi del piano) → id di scena; nessuna scena si ripete nel racconto
       finche' ce ne sono di libere, la prima pagina e' sempre una scena in moto (arrivo o corsa). Mai sorteggiata a caso.
     · le scene (RitiroStage481, modo = id): arrivo (la squadra sfila davanti ai tifosi) · corsa (l'anello del giro 489) · mister (il gruppo
       attorno al mister) · coni (slalom fra i coni) · scatti (test atletici a corsie) · partitella (ranghi ridotti, porticine) · tiri (tiri in
       porta col portiere) · stretching (cerchio) · riposo (panchine sotto il gazebo, borracce) · tifosi (autografi alla transenna).
     · arredi (solo col campo vivo): cartelloni lungo le linee laterali coi nomi inventati di CARTELLI518 + sponsor e albergo del piano, venti
       spettatori-sagoma (tre InstancedMesh «spettatori518», NON la folla dello stadio: qui non c'e' buildStadium e nessun lettore di folla129
       li conta), tribunetta, transenna, gazebo con due panchine e il tavolo delle borracce, un preparatore in tuta.
   Testimone window.__CPM_R518 (in entrambi i bracci): scena, firma misurata (zona del gruppo · repertorio delle clip · attori · oggetti di
   scena), oggetti d'arredo e quanti ne stanno nel quadro. Guardiano npm run ritiro-518. */
const _g518=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G518);
/* [giro 701 · PO-905 «nelle scene del ritiro si vedono tifosi pupazzi. I giocatori e l'allenatore saltellano anche quando parlano» ·
   PO-910 «sembrano soldati» · PO-911 «si muovono inutilmente sul posto» · PO-912 «passeggiano senza senso ed i soliti tifosi disegnati male»]
   LE SCENE DEL RITIRO DIVENTANO NATURALI. Misurato (sonda misura-701.mjs, corpo vero): la clip `idle` del pacchetto e' l'attesa ATTIVA del
   calciatore in campo, i piedi fanno 44% della statura di strada in pianta e uno si alza del 17%: chi «ascolta» il mister faceva passi sul
   posto. Le clip Rohr di chi sta in piedi (`rohr-swaying-arms`, `rohr-clapping-and-agree`) tengono i piedi fermi (0,2-2%).
     · in campo vivo chi sta fermo prende una clip CALMA (calmo701, per corpo, dal suo numero) al posto di `idle` (in `suona`); il mister,
       quando parla al gruppo, alterna la clip calma e un gesto con la mano (rohr-clap-twice-hand-up), senza saltelli;
     · arrivo: niente fila indiana a passo uguale; gruppetti da uno a tre, affiancati, a distanze diverse, ognuno col suo passo;
     · tifosi (autografi): chi aspetta il turno non fa piu' avanti e indietro, sta in due capannelli rivolti l'uno all'altro; chi firma ha
       le mani giunte (rohr-clapping-and-agree);
     · riposo: i due che passeggiavano avanti e indietro arrivano dal campo sotto il gazebo e si fermano a parlare;
     · gli spettatori non sono piu' cilindri e sfere: dodici corpi veri (lo stesso corpo dei giocatori) in tuta di colori diversi, in piedi
       alla transenna e seduti sulla tribunetta, con clip da tifoso (applausi, pugno alzato, braccia al cielo quando arriva la squadra o
       si firmano autografi; braccia ciondoloni, telefono quando si lavora). Le sagome restano solo come ripiego (pacchetto non caricato).
   Rosso window.__CPM_NO_G701 = giro 518. Testimone window.__CPM_R518.g701. Guardiano npm run ritiro-701. */
const _g701=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G701);
const CALMI701=[['rohr-swaying-arms',0.55],['rohr-clapping-and-agree',0.45],['rohr-swaying-arms',0.42],['rohr-swaying-arms',0.62],['rohr-clapping-and-agree',0.55]];
const FESTA701=['rohr-standing-clapping','rohr-fist-up-cheering','rohr-hands-up-swaying','rohr-clap-twice-hand-up','rohr-standing-clapping'];
const TUTE701=['#1f3a5f','#7a1f2b','#2f4f3a','#3b3b46','#8a6d3b'];/* cinque tinte: ogni tinta e' una trama in memoria (le tute si condividono per colore) */
const CARTELLI518=["LATTERIA SOLIVA","GELATERIA BRINA","AUTOFFICINA RAMPA","MOBILIFICIO TARCA","BIRRIFICIO QUERCIOLO","CARTOLERIA ZEFIRO","PANIFICIO GRANELLA","ACQUE DEL PASSO","OTTICA LUMEN","TERME DI VALCORNA"];
const SCENE518=["arrivo","corsa","mister","coni","scatti","partitella","tiri","stretching","riposo","tifosi"];
const PREF518={arrivo:["arrivo","corsa"],staff:["mister","stretching"],vita:["coni","scatti","corsa"],gerarchie:["partitella","mister","tiri"],amichevole:["tiri","partitella","scatti","stretching","coni","tifosi"],risposta:["riposo","stretching"]};
function sceneRitiro518(tipi,seme,eventi){const usate=new Set(),out=[];let prec=null;const ev=(eventi||[]).map(e=>String((e&&e.t)||"")+" "+String((e&&e.d)||"")).join(" ");
  (tipi||[]).forEach((k,i)=>{if(k==="foto"){out.push("foto");prec="foto";return;}if(k==="tiri481"){out.push(null);return;}
    let c=(PREF518[k]||PREF518.amichevole).slice();
    if(k==="vita"&&/tifosi|autograf/i.test(ev))c.unshift("tifosi");
    if(k==="risposta"&&/recupero|piscina|riposo/i.test(ev)){c=["riposo"].concat(c.filter(x=>x!=="riposo"));}
    const rot=k==="arrivo"||k==="vita"&&c[0]==="tifosi"||k==="risposta"&&c[0]==="riposo"?0:((((seme|0)>>>((i*3)%24))>>>0)%c.length);
    c=c.slice(rot).concat(c.slice(0,rot));
    if(k==="arrivo")c=c.filter(x=>x==="arrivo"||x==="corsa");/* la prima pagina si muove sempre (ritiro-489: corpi in moto) */
    const tutto=c.concat(SCENE518.filter(x=>c.indexOf(x)<0&&k!=="arrivo"));
    let sc=tutto.find(x=>!usate.has(x))||tutto.find(x=>x!==prec)||tutto[0];usate.add(sc);out.push(sc);prec=sc;});
  return out;}
function corpoFigurina489(nf){try{if(!nf||typeof datiFigurina23!=='function'||typeof appearanceFromSeed!=='function')return null;const d=datiFigurina23('giocatore',nf,nf);if(!d||!(d.cm>=150&&d.cm<=205))return null;
  const ap=appearanceFromSeed(hashStr('giocatore/'+_slugVolto(nf)));return {h:d.cm/100,girth:ap.girth,cm:d.cm,kg:d.kg};}catch(_e){return null;}}
function RitiroStage481({club=null,avatarId=0,plan=null,idea="tiri",modo="vivo",comando=null,stagione=1,onFoto=null,nomi=null,heroNum=0,pausa=false}){
  const ref=React.useRef(null);const st=React.useRef({cmd:null,onFoto:null,modo:"vivo",pausa:false});st.current.cmd=comando;st.current.onFoto=onFoto;st.current.modo=modo;st.current.pausa=!!pausa;st.current.nomi=nomi;
  React.useEffect(()=>{
    const campoV=idea==="campo";/* [giro 489] il campo vivo + la foto: una tela sola */
    const host=ref.current;if(!host||!(campoV?(_g489()||_g481()):_g481())||typeof THREE==='undefined')return;
    const a489=campoV&&_g489();/* aspetto dalla figurina + maglie della partita + seme dell'ora (rosso: come la bozza 481) */
    const T=THREE;let alive=true,raf=0;
    let renderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:false});}catch(_e){return;}
    const W=()=>host.clientWidth||360,H=()=>host.clientHeight||320;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.setSize(W(),H());
    host.appendChild(renderer.domElement);renderer.domElement.style.cssText="position:absolute;inset:0;width:100%;height:100%;";
    const seme=Math.abs(hashStr(String((club&&club.id)||"x")+"|r481|"+stagione));
    const R=n=>(((Math.imul((seme+Math.imul(n,2654435761))>>>0,1664525)+1013904223)>>>0)/4294967296);
    const _tod=(typeof window!=='undefined'&&!window.__CPM_STORE_BUILD&&/^(day|dusk)$/.test(String(window.__CPM_TOD||"")))?window.__CPM_TOD:(a489?(R(9001)<0.5?"day":"dusk"):(campoV?"dusk":"day"));
    const sera=_tod!=="day";
    const scene=new T.Scene();scene.fog=new T.Fog(sera?0xe9a56a:0xcfe6f7,70,260);
    if(typeof sviluppoColore178==='function')sviluppoColore178(renderer,scene,{luce:1,nome:'ritiro481'});
    const cam=new T.PerspectiveCamera(campoV?34:40,W()/H(),0.3,600);
    const homeHex=(club&&club.c)||"#6c1f2e",awayHex=(club&&club.c2)||"#f5f5f5";
    const stato={idea,ora:_tod,pronta:false,corpi:0,fase:"attesa",t:0,esito:null,modo:st.current.modo,figurine:0,a489};
    const S={};try{window.__CPM_R481=stato;}catch(_e){}
    /* ── cielo: una sfera con la sfumatura dell'ora ── */
    {const c=document.createElement("canvas");c.width=4;c.height=256;const g=c.getContext("2d"),gr=g.createLinearGradient(0,0,0,256);
      (sera?[[0,"#1b2350"],[0.28,"#4f4583"],[0.42,"#d97b4a"],[0.5,"#ffcf8c"],[1,"#ffcf8c"]]:[[0,"#2b78cc"],[0.4,"#86c0ec"],[0.5,"#dcefff"],[1,"#dcefff"]]).forEach(s=>gr.addColorStop(s[0],s[1]));
      g.fillStyle=gr;g.fillRect(0,0,4,256);
      scene.add(new T.Mesh(new T.SphereGeometry(280,24,16),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),side:T.BackSide,fog:false,depthWrite:false})));}
    /* ── prato intorno + campo con strisce di taglio, grana d'erba e linee (10 px = 1 m; la linea di porta è z=0, il campo va verso +z) ── */
    const terra=new T.Mesh(new T.PlaneGeometry(700,700),new T.MeshStandardMaterial({color:sera?0x3d6a2c:0x4b8a35,roughness:1}));terra.rotation.x=-Math.PI/2;terra.position.y=-0.02;scene.add(terra);
    {const c=document.createElement("canvas");c.width=440;c.height=600;const g=c.getContext("2d");
      for(let k=0;k<12;k++){g.fillStyle=k%2?"#3f8a2c":"#48992f";g.fillRect(0,k*50,440,50);}
      if(campoV){let q=(seme^0x9e3779b9)>>>0;const rn=()=>{q=(q+0x6D2B79F5)>>>0;let t=q;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};/* generatore SEQUENZIALE: R(n) su indici consecutivi mette i punti in fila lungo una diagonale (misurato: una striscia scura attraverso il primo piano della foto) */
        for(let i=0;i<5200;i++){g.fillStyle=rn()<0.5?"rgba(24,58,18,0.22)":"rgba(160,210,110,0.16)";g.fillRect(rn()*440,rn()*600,1+rn()*1.6,2+rn()*3);}}/* [giro 489] grana: il prato in primo piano non e' piu' una tinta piatta */
      g.strokeStyle="#f2f6f8";g.lineWidth=1.6;g.strokeRect(4,2,432,594);
      g.strokeRect(220-201.5,2,403,165);g.strokeRect(220-91.5,2,183,55);
      g.fillStyle="#f2f6f8";g.beginPath();g.arc(220,110,1.2,0,Math.PI*2);g.fill();
      const a=Math.acos(55/91.5);g.beginPath();g.arc(220,112,91.5,Math.PI/2-a,Math.PI/2+a);g.stroke();
      const t=new T.CanvasTexture(c);t.anisotropy=8;
      const campo=new T.Mesh(new T.PlaneGeometry(44,60),new T.MeshStandardMaterial({map:t,roughness:0.96}));campo.rotation.x=-Math.PI/2;campo.position.set(0,0.005,30);scene.add(campo);}
    /* ── la porta: pali, traversa, rete a quadretti ── */
    const porta=new T.Group();scene.add(porta);
    {const bianco=new T.MeshStandardMaterial({color:0xf4f4f4,roughness:0.5});
      const palo=(x)=>{const m=new T.Mesh(new T.CylinderGeometry(0.06,0.06,2.44,10),bianco);m.position.set(x,1.22,0);porta.add(m);};palo(-3.66);palo(3.66);
      const tr=new T.Mesh(new T.CylinderGeometry(0.06,0.06,7.44,10),bianco);tr.rotation.z=Math.PI/2;tr.position.set(0,2.44,0);porta.add(tr);
      const c=document.createElement("canvas");c.width=64;c.height=64;const g=c.getContext("2d");g.strokeStyle="rgba(255,255,255,0.9)";g.lineWidth=3;g.strokeRect(0,0,64,64);
      const rt=(rx,ry)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);return new T.MeshBasicMaterial({map:t,transparent:true,opacity:0.55,side:T.DoubleSide,depthWrite:false});};
      const fondo=new T.Mesh(new T.PlaneGeometry(7.32,2.7),rt(26,9));fondo.position.set(0,1.18,-1.55);fondo.rotation.x=0.42;porta.add(fondo);
      const tetto=new T.Mesh(new T.PlaneGeometry(7.32,1.0),rt(26,4));tetto.rotation.x=-Math.PI/2;tetto.position.set(0,2.44,-0.5);porta.add(tetto);
      [-3.66,3.66].forEach(x=>{const l=new T.Mesh(new T.PlaneGeometry(2.1,2.44),rt(7,9));l.rotation.y=Math.PI/2;l.position.set(x,1.22,-1.05);porta.add(l);});}
    if(idea==="foto")porta.position.set(0,0,-9);
    /* ── teloni dello sponsor del ritiro e del club, dietro la porta ── */
    {const sp=String((plan&&plan.sponsor)||"RITIRO"),cn=String((club&&club.n)||"").toUpperCase(),loc=String((plan&&plan.loc&&plan.loc.n)||"").toUpperCase();
      const telo=(txt,bg,fg,x,z,w)=>{const c=document.createElement("canvas");c.width=512;c.height=96;const g=c.getContext("2d");g.fillStyle=bg;g.fillRect(0,0,512,96);g.fillStyle=fg;g.font="900 54px 'Barlow Condensed',Arial,sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(txt,256,52,480);
        const m=new T.Mesh(new T.PlaneGeometry(w,w*96/512),new T.MeshStandardMaterial({map:new T.CanvasTexture(c),roughness:0.9}));m.position.set(x,0.1+w*96/1024,z);scene.add(m);return m;};
      const zB=idea==="foto"?-2.6:-5.5,wB=idea==="foto"?5.2:7.2;
      [-2,-1,0,1,2].forEach(k=>{const pari=k%2===0;telo(k===0?(cn||sp):(pari?("RITIRO "+loc):sp),k===0?homeHex:(pari?"#f4f4f4":"#10151f"),k===0?awayHex:(pari?"#10151f":"#f4f4f4"),k*(wB+0.15),zB,wB);});}
    /* ── alberi, colline, l'albergo ── */
    {const NA=46,M=new T.Matrix4(),q=new T.Quaternion(),s=new T.Vector3(),p=new T.Vector3(),cl=new T.Color();
      const posA=i=>{const lato=i%3;return [lato===0?(-60+R(i)*120):(lato===1?-(28+R(i)*30):(28+R(i)*30)),lato===0?-(22+R(i+90)*34):(-14+R(i+90)*60),0.7+R(i+200)*0.7];};
      const tronco=new T.InstancedMesh(new T.CylinderGeometry(0.22,0.3,2.2,6),new T.MeshStandardMaterial({color:0x5a4030,roughness:1}),NA);
      if(campoV){/* [giro 489] gli alberi non sono piu' coni: abeti a tre palchi e latifoglie a chioma di tre masse, tinta per albero */
        const pal=[new T.InstancedMesh(new T.ConeGeometry(1.75,2.6,8),new T.MeshStandardMaterial({color:0xffffff,roughness:1,flatShading:true}),NA),new T.InstancedMesh(new T.ConeGeometry(1.35,2.3,8),new T.MeshStandardMaterial({color:0xffffff,roughness:1,flatShading:true}),NA),new T.InstancedMesh(new T.ConeGeometry(0.9,1.9,8),new T.MeshStandardMaterial({color:0xffffff,roughness:1,flatShading:true}),NA)];
        const masse=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:1,flatShading:true}),NA*3);
        const verdi=sera?[0x22452a,0x2c5230,0x324a26,0x1e3e2c]:[0x2f6e32,0x3d7f37,0x4d8a3a,0x2a5f36];let km=0;
        for(let i=0;i<NA;i++){const [x,z,k]=posA(i);const abete=R(600+i)<0.45;p.set(x,1.1*k,z);s.set(k,k,k);M.compose(p,q,s);tronco.setMatrixAt(i,M);cl.setHex(verdi[(i*7+((R(700+i)*4)|0))%4]);
          for(let j=0;j<3;j++){if(abete){p.set(x,(2.3+j*1.35)*k,z);s.set(k,k,k);}else p.set(x+999,0,z);M.compose(p,q,s);pal[j].setMatrixAt(i,M);pal[j].setColorAt(i,cl);}
          for(let j=0;j<3;j++){if(!abete){const kk=k*(1.05+R(800+i*3+j)*0.55);p.set(x+(j-1)*0.9*k+(R(900+i)-0.5)*0.6,(3.0+(j===1?0.9:0)+R(1000+i*3+j)*0.6)*k,z+(R(1100+i*3+j)-0.5)*1.2);s.set(kk*1.25,kk*1.05,kk*1.2);}else{p.set(x+999,0,z);s.set(0.01,0.01,0.01);}
            M.compose(p,q,s);masse.setMatrixAt(km,M);cl.setHex(verdi[(i+j+((R(1200+i)*4)|0))%4]);masse.setColorAt(km,cl);km++;}}
        pal.forEach(m=>scene.add(m));scene.add(masse);
      }else{const chioma=new T.InstancedMesh(new T.ConeGeometry(1.5,5.0,7),new T.MeshStandardMaterial({color:sera?0x234a25:0x2c6a2e,roughness:1}),NA);
        for(let i=0;i<NA;i++){const [x,z,k]=posA(i);p.set(x,1.1*k,z);s.set(k,k,k);M.compose(p,q,s);tronco.setMatrixAt(i,M);p.set(x,(2.0+2.5)*k,z);M.compose(p,q,s);chioma.setMatrixAt(i,M);}scene.add(chioma);}
      scene.add(tronco);
      const monti=/montagna|alpin|quota|rigido/i.test(String((plan&&plan.loc&&plan.loc.clima)||""));
      for(let i=0;i<7;i++){const r=50+R(300+i)*50;const m=new T.Mesh(new T.SphereGeometry(r,18,10),new T.MeshStandardMaterial({color:sera?[0x3a4a5e,0x4a4f6a,0x2f4a44][i%3]:[0x5f9a6a,0x6fa98a,0x4f8a5c][i%3],roughness:1}));
        m.scale.y=monti?0.75:0.36;m.position.set(-170+i*56+R(320+i)*20,-6,-(120+R(340+i)*50));scene.add(m);}
      if(monti)for(let i=0;i<4;i++){const hh=70+R(400+i)*40;const m=new T.Mesh(new T.ConeGeometry(55,hh,6),new T.MeshStandardMaterial({color:sera?0x6a6f8a:0xa8b4c4,roughness:1,flatShading:true}));m.position.set(-130+i*85,hh/2-8,-215);scene.add(m);}
      const c=document.createElement("canvas");c.width=256;c.height=128;const g=c.getContext("2d");g.fillStyle="#e9e2d2";g.fillRect(0,0,256,128);
      for(let r=0;r<3;r++)for(let k=0;k<8;k++){g.fillStyle=sera&&R(500+r*8+k)>0.35?"#ffd27a":"#5d7896";g.fillRect(12+k*30,14+r*38,18,22);}
      const alb=new T.Mesh(new T.BoxGeometry(22,9,9),new T.MeshStandardMaterial({map:new T.CanvasTexture(c),roughness:0.9,emissive:sera?0x4a3410:0x000000,emissiveMap:null}));alb.position.set(idea==="foto"?-15:-19,4.5,-34);scene.add(alb);
      const tt=new T.Mesh(new T.BoxGeometry(23.2,0.9,10),new T.MeshStandardMaterial({color:0x8a3b2a,roughness:0.9}));tt.position.set(alb.position.x,9.4,-34);scene.add(tt);}
    /* ── [giro 518 · PO-739] arredi del campo del ritiro: cartelloni, spettatori, tribunetta, transenna, gazebo con panchine e borracce,
       e gli oggetti di scena (coni, corsie, porticine, palloni dei tiri) che ogni scena accende. Geometrie condivise, nessuna texture grande. ── */
    const _a518=campoV&&_g518();const A518={cartelloni:[],nSp:0,props:{},borracce:0,sp:null};
    if(_a518){const g5=new T.Group();g5.name='arredi518';scene.add(g5);
      const nomi=[String((plan&&plan.sponsor)||"").toUpperCase(),String((plan&&plan.hotel)||"").toUpperCase()].filter(Boolean);
      for(let i=0;i<CARTELLI518.length;i++)nomi.push(CARTELLI518[(seme+i)%CARTELLI518.length]);
      const tinte=[[homeHex,awayHex],["#10151f","#f4f4f4"],["#f4f4f4","#10151f"],["#1d4ed8","#ffffff"],["#b45309","#fff7ed"],["#065f46","#ecfdf5"],["#7c2d12","#fde68a"]];
      const geoC=new T.PlaneGeometry(4,0.875),geoP=new T.BoxGeometry(0.08,0.9,4),matP=new T.MeshStandardMaterial({color:0x1f2937,roughness:0.9});let kc=0;
      const cart=(x,z,ry)=>{const txt=nomi[kc%nomi.length],t=tinte[(kc+(seme%3))%tinte.length];kc++;const c=document.createElement("canvas");c.width=512;c.height=112;const g=c.getContext("2d");
        g.fillStyle=t[0];g.fillRect(0,0,512,112);g.fillStyle=t[1];g.font="900 60px 'Barlow Condensed',Arial,sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(txt,256,60,484);
        const m=new T.Mesh(geoC,new T.MeshStandardMaterial({map:new T.CanvasTexture(c),roughness:0.8}));m.position.set(x,0.5,z);m.rotation.y=ry;m.userData.cartello518=txt;g5.add(m);
        const r=new T.Mesh(geoP,matP);r.position.set(x-Math.sin(ry)*0.05,0.48,z-Math.cos(ry)*0.05);r.rotation.y=ry-Math.PI/2;g5.add(r);A518.cartelloni.push(m);};
      for(let i=0;i<9;i++)cart(-23.2,4.2+i*4.15,Math.PI/2);/* lato sinistro, davanti agli spettatori */
      [2.4,6.6,32.4,36.6,40.8].forEach(z=>cart(23.2,z,-Math.PI/2));/* lato destro: il varco 10-30 lascia vedere il gazebo */
      /* spettatori: dodici in piedi alla transenna, otto seduti sulla tribunetta. Busto, testa e gambe: tre InstancedMesh (tre chiamate) */
      const sp=[];for(let i=0;i<12;i++)sp.push({x:-25.1-R(1500+i)*0.6,z:8.6+i*2.15+R(1520+i)*0.9,y:0,sed:false});
      for(let i=0;i<8;i++){const f=i%2;sp.push({x:-27.5-f*1.0,z:18.2+(i>>1)*1.7+f*0.6,y:0.42+f*0.42,sed:true});}
      const NS=sp.length;A518.nSp=NS;
      const mT=new T.InstancedMesh(new T.CylinderGeometry(0.19,0.23,0.66,8),new T.MeshStandardMaterial({color:0xffffff,roughness:0.9}),NS),mH=new T.InstancedMesh(new T.SphereGeometry(0.125,10,8),new T.MeshStandardMaterial({color:0xffffff,roughness:0.8}),NS),mL=new T.InstancedMesh(new T.CylinderGeometry(0.16,0.12,0.82,6),new T.MeshStandardMaterial({color:0xffffff,roughness:0.95}),NS);
      [mT,mH,mL].forEach(m=>{m.name='spettatori518';m.instanceMatrix.setUsage(T.DynamicDrawUsage);g5.add(m);});
      const pelli=[0xf1c6a5,0xd9a27e,0xb07850,0x7a4a2c,0xe8b896],mag=[homeHex,awayHex,'#ffffff','#2563eb','#f59e0b','#dc2626','#10b981',homeHex],gam=[0x1f2937,0x334155,0x1e3a8a,0x44403c],cl5=new T.Color();
      sp.forEach((p,i)=>{cl5.set(mag[(i*5+(seme%7))%mag.length]);mT.setColorAt(i,cl5);cl5.setHex(pelli[(i*3+(seme%5))%pelli.length]);mH.setColorAt(i,cl5);cl5.setHex(gam[i%gam.length]);mL.setColorAt(i,cl5);p.k=0.92+R(1700+i)*0.16;p.f=R(1720+i)*6;});
      const M5=new T.Matrix4(),q5=new T.Quaternion(),qL=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.PI/2),s5=new T.Vector3(),p5=new T.Vector3();
      A518.sp=(el,festa)=>{if(A518.off701)return;for(let i=0;i<NS;i++){const p=sp[i],k=p.k,b=festa?Math.max(0,Math.sin(el*5.5+p.f))*0.14:Math.sin(el*1.3+p.f)*0.012;
          const yb=p.sed?p.y+0.05:p.y+0.82*k;s5.set(k,k,k);
          p5.set(p.x,yb+0.33*k+b,p.z);M5.compose(p5,q5,s5);mT.setMatrixAt(i,M5);p5.set(p.x,yb+0.80*k+b,p.z);M5.compose(p5,q5,s5);mH.setMatrixAt(i,M5);
          if(p.sed){p5.set(p.x+0.38,p.y+0.12,p.z);M5.compose(p5,qL,s5);}else{p5.set(p.x,0.41*k,p.z);M5.compose(p5,q5,s5);}mL.setMatrixAt(i,M5);}
        mT.instanceMatrix.needsUpdate=true;mH.instanceMatrix.needsUpdate=true;mL.instanceMatrix.needsUpdate=true;};
      A518.sp(0,false);A518.spMesh=mT;A518.spPos=sp;A518.spM701=[mT,mH,mL];
      /* tribunetta (due gradoni) e transenna */
      const grigio=new T.MeshStandardMaterial({color:sera?0x6b7280:0x9ca3af,roughness:0.9});
      [[-27.5,0.42],[-28.5,0.84]].forEach(([x,h])=>{const b=new T.Mesh(new T.BoxGeometry(1.0,h,8.4),grigio);b.position.set(x,h/2,21.2);g5.add(b);});
      const matT=new T.MeshStandardMaterial({color:0xd1d5db,roughness:0.5,metalness:0.3});
      {const r=new T.Mesh(new T.BoxGeometry(0.05,0.05,28),matT);r.position.set(-24.4,1.02,21);g5.add(r);
        const pm=new T.InstancedMesh(new T.CylinderGeometry(0.03,0.03,1.04,6),matT,9);for(let i=0;i<9;i++){p5.set(-24.4,0.52,7+i*3.5);s5.set(1,1,1);M5.compose(p5,q5,s5);pm.setMatrixAt(i,M5);}g5.add(pm);}
      /* gazebo con due panchine e il tavolo delle borracce (lato destro, nel varco dei cartelloni) */
      {const gz=new T.Group();gz.position.set(26.2,0,20);g5.add(gz);const pali=new T.MeshStandardMaterial({color:0xe5e7eb,roughness:0.6});
        [[-1.7,-2.4],[1.7,-2.4],[-1.7,2.4],[1.7,2.4]].forEach(([x,z])=>{const m=new T.Mesh(new T.CylinderGeometry(0.05,0.05,2.5,6),pali);m.position.set(x,1.25,z);gz.add(m);});
        const tetto=new T.Mesh(new T.ConeGeometry(3.1,0.95,4),new T.MeshStandardMaterial({color:homeHex,roughness:0.85,side:T.DoubleSide}));tetto.rotation.y=Math.PI/4;tetto.scale.set(0.82,1,1.15);tetto.position.y=2.95;gz.add(tetto);
        const fascia=new T.Mesh(new T.BoxGeometry(3.6,0.26,5.0),new T.MeshStandardMaterial({color:awayHex,roughness:0.85}));fascia.position.y=2.42;gz.add(fascia);
        const legno=new T.MeshStandardMaterial({color:0x8a5a34,roughness:0.9});
        [18.8,21.2].forEach(z=>{const b=new T.Mesh(new T.BoxGeometry(0.42,0.46,2.2),legno);b.position.set(25.4-26.2,0.23,z-20);gz.add(b);});
        const tav=new T.Mesh(new T.BoxGeometry(0.8,0.06,1.3),new T.MeshStandardMaterial({color:0xf3f4f6,roughness:0.7}));tav.position.set(0.9,0.74,0);gz.add(tav);
        [[0.6,0.37,-0.5],[0.6,0.37,0.5],[1.2,0.37,-0.5],[1.2,0.37,0.5]].forEach(([x,y,z])=>{const g=new T.Mesh(new T.CylinderGeometry(0.03,0.03,0.74,5),legno);g.position.set(x,y,z);gz.add(g);});
        const bg=new T.CylinderGeometry(0.045,0.05,0.26,10),bm=new T.MeshStandardMaterial({color:homeHex,roughness:0.5}),tm=new T.MeshStandardMaterial({color:0xf2f2f2,roughness:0.5});
        for(let i=0;i<8;i++){const b=new T.Mesh(bg,i%2?bm:tm);b.position.set(0.72+(i%2)*0.32,0.9,-0.5+(i>>1)*0.33);gz.add(b);A518.borracce++;}
        const om=new T.Mesh(new T.PlaneGeometry(4.2,5.6),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:sera?0.16:0.22,depthWrite:false}));om.rotation.x=-Math.PI/2;om.position.y=0.015;gz.add(om);}
      /* oggetti di scena: un gruppo per scena, acceso solo dalla sua */
      const coneG=new T.ConeGeometry(0.14,0.3,10),cArancio=new T.MeshStandardMaterial({color:0xff7a1a,roughness:0.8}),cGiallo=new T.MeshStandardMaterial({color:0xfacc15,roughness:0.8});
      const gruppo=(id)=>{const g=new T.Group();g.name='scena518-'+id;g.visible=false;g5.add(g);A518.props[id]=g;return g;};
      {const g=gruppo('coni');[-3.2,3.2].forEach((L,j)=>{for(let k=0;k<9;k++){const m=new T.Mesh(coneG,k%2?cGiallo:cArancio);m.position.set(L,0.15,10+k*2);g.add(m);}});}
      {const g=gruppo('scatti');[-4.5,-1.5,1.5,4.5].forEach(x=>{[30.8,11.2].forEach(z=>{[-0.55,0.55].forEach(d=>{const m=new T.Mesh(coneG,z>20?cGiallo:cArancio);m.position.set(x+d,0.15,z);g.add(m);});});});
        const lin=new T.Mesh(new T.PlaneGeometry(10.5,0.1),new T.MeshBasicMaterial({color:0xf2f6f8}));lin.rotation.x=-Math.PI/2;lin.position.set(0,0.012,11.2);g.add(lin);}
      {const g=gruppo('partitella');const bianco=new T.MeshStandardMaterial({color:0xf4f4f4,roughness:0.5});
        [14.4,29.6].forEach(z=>{const pg=new T.Group();pg.position.set(0,0,z);g.add(pg);[-1,1].forEach(sx=>{const p=new T.Mesh(new T.CylinderGeometry(0.04,0.04,1.0,8),bianco);p.position.set(sx,0.5,0);pg.add(p);});
          const tr=new T.Mesh(new T.CylinderGeometry(0.04,0.04,2.0,8),bianco);tr.rotation.z=Math.PI/2;tr.position.y=1.0;pg.add(tr);});
        [[-8,15],[8,15],[-8,29],[8,29],[-8,22],[8,22]].forEach(([x,z])=>{const m=new T.Mesh(coneG,cGiallo);m.position.set(x,0.15,z);g.add(m);});}
      {const g=gruppo('tifosi');/* lo striscione dei tifosi in visita, appeso alla transenna */
        const c=document.createElement("canvas");c.width=512;c.height=96;const x=c.getContext("2d");x.fillStyle=homeHex;x.fillRect(0,0,512,96);x.fillStyle=awayHex;x.fillRect(0,0,512,10);x.fillRect(0,86,512,10);
        x.font="900 52px 'Barlow Condensed',Arial,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillStyle=awayHex;x.fillText(("FORZA "+String((club&&(club.a||club.n))||"RAGAZZI")).toUpperCase(),256,50,490);
        const m=new T.Mesh(new T.PlaneGeometry(6,1.1),new T.MeshStandardMaterial({map:new T.CanvasTexture(c),roughness:0.9,side:T.DoubleSide}));m.position.set(-29.1,2.15,21.2);m.rotation.y=Math.PI/2;g.add(m);}
      gruppo('tiri');gruppo('riposo');gruppo('arrivo');gruppo('mister');gruppo('stretching');}
    /* ── luci dell'ora ── */
    if(sera){scene.add(new T.HemisphereLight(0x8f86c8,0x3d4a2a,0.62));const s1=new T.DirectionalLight(0xffb478,1.05);s1.position.set(-26,11,24);scene.add(s1);const s2=new T.DirectionalLight(0x7f9fff,0.25);s2.position.set(18,14,-20);scene.add(s2);}
    else{scene.add(new T.HemisphereLight(0xd8ecff,0x4f8038,0.85));const s1=new T.DirectionalLight(0xfff3dc,0.95);s1.position.set(18,38,26);scene.add(s1);}
    if(campoV){const f=new T.DirectionalLight(sera?0xffd2a8:0xffffff,sera?0.85:0.75);f.position.set(2,7,30);scene.add(f);}/* [giro 489] il pannello del fotografo: luce morbida dal lato della camera (senza, i visi restavano in ombra) */
    /* ── attrezzi: conetti, palloni (e nel campo vivo: sacca dei palloni, cassa delle borracce in primo piano) ── */
    const matOmbra=new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:sera?0.26:0.34,depthWrite:false}),geoOmbra=new T.CircleGeometry(0.42,18);
    const ombra=(x,z,k)=>{const o=new T.Mesh(geoOmbra,matOmbra);o.rotation.x=-Math.PI/2;o.position.set(x,0.02,z);o.scale.setScalar(k||1);scene.add(o);return o;};
    const pallaTex=(()=>{const c=document.createElement("canvas");c.width=64;c.height=32;const g=c.getContext("2d");g.fillStyle="#f6f6f6";g.fillRect(0,0,64,32);g.fillStyle="#1b1f2a";[[8,8],[24,22],[40,8],[56,22],[24,2],[56,2],[8,30],[40,30]].forEach(p=>{g.beginPath();g.arc(p[0],p[1],4.2,0,Math.PI*2);g.fill();});return new T.CanvasTexture(c);})();
    const geoPalla=new T.SphereGeometry(0.11,14,10),matPalla=new T.MeshStandardMaterial({map:pallaTex,roughness:0.6});
    const faiPalla=(x,z)=>{const b=new T.Mesh(geoPalla,matPalla);b.position.set(x,0.11,z);b.rotation.set(R(x*7+z)*6,R(x+z*5)*6,0);scene.add(b);ombra(x,z,0.3);return b;};
    const _n518=scene.children.length;
    {const gc=new T.ConeGeometry(0.14,0.3,10),mc=new T.MeshStandardMaterial({color:0xff7a1a,roughness:0.8});
      const pos=idea==="foto"?[[-4.4,2.4],[4.4,2.4],[-5.2,3.4],[5.2,3.4]]:campoV?[[-6,17],[-6,19],[-6,21],[-6,23],[5.5,12],[7,12],[-4.6,6.4],[4.6,6.4],[-5.8,7.6],[5.8,7.6]]:[[-6,17],[-6,19],[-6,21],[-6,23],[5.5,12],[7,12]];
      pos.forEach(p=>{const m=new T.Mesh(gc,mc);m.position.set(p[0],0.15,p[1]);scene.add(m);});
      (idea==="foto"?[[0,1.0]]:campoV?[[7.6,15.2],[8.1,15.6],[7.2,15.8],[-7.5,9.5],[-1.5,5.0],[1.6,5.3],[-3.6,6.3],[3.9,6.5],[0.7,6.4]]:[[7.6,15.2],[8.1,15.6],[7.2,15.8],[-7.5,9.5]]).forEach(p=>faiPalla(p[0],p[1]));
      if(campoV){/* primo piano della foto: la sacca a rete coi palloni e la cassa delle borracce */
        const sacca=new T.Group();sacca.position.set(-1.95,0,6.3);scene.add(sacca);
        for(let i=0;i<7;i++){const b=new T.Mesh(geoPalla,matPalla);const a=i/7*Math.PI*2;b.position.set(i<6?Math.cos(a)*0.13:0,i<6?0.13:0.33,i<6?Math.sin(a)*0.13:0);b.scale.setScalar(1.05);sacca.add(b);}
        const nc=document.createElement("canvas");nc.width=32;nc.height=32;const ng=nc.getContext("2d");ng.strokeStyle="rgba(20,20,24,0.95)";ng.lineWidth=3;ng.beginPath();ng.moveTo(0,0);ng.lineTo(32,32);ng.moveTo(32,0);ng.lineTo(0,32);ng.stroke();
        const nt=new T.CanvasTexture(nc);nt.wrapS=nt.wrapT=T.RepeatWrapping;nt.repeat.set(6,4);
        const rete=new T.Mesh(new T.SphereGeometry(0.34,14,10),new T.MeshStandardMaterial({map:nt,transparent:true,alphaTest:0.3,roughness:1,side:T.DoubleSide}));rete.scale.set(1,0.9,1);rete.position.y=0.27;sacca.add(rete);ombra(-1.95,6.3,0.9);
        const cassa=new T.Group();cassa.position.set(2.05,0,6.5);cassa.rotation.y=-0.35;scene.add(cassa);
        const cm=new T.Mesh(new T.BoxGeometry(0.62,0.22,0.42),new T.MeshStandardMaterial({color:sera?0x2a3550:0x2f56a8,roughness:0.7}));cm.position.y=0.11;cassa.add(cm);
        const bg=new T.CylinderGeometry(0.045,0.05,0.26,10),bm=new T.MeshStandardMaterial({color:homeHex,roughness:0.5}),tm=new T.MeshStandardMaterial({color:0xf2f2f2,roughness:0.5});
        for(let i=0;i<6;i++){const b=new T.Mesh(bg,i%2?bm:tm);b.position.set(-0.2+(i%3)*0.2,0.35,i<3?-0.1:0.1);cassa.add(b);}ombra(2.05,6.5,0.8);
        S.pfoto=faiPalla(0.05,4.05);S.pfoto.visible=false;/* il pallone ai piedi dell'eroe seduto, solo nella foto */}}
    S.att489=scene.children.slice(_n518);/* [giro 518] conetti, palloni, sacca e cassa del campo vivo del giro 489: si spengono nelle scene nuove */
    const palla=idea==="tiri"?(()=>{const b=new T.Mesh(geoPalla,matPalla);b.position.set(0,0.11,11);scene.add(b);return b;})():null;
    const ombraPalla=palla?ombra(0,11,0.3):null;
    /* ── i corpi ── */
    const uomini=[];let clipDi=()=>null;
    const _GKP=['#facc15','#16a34a','#06b6d4','#f97316','#db2777'];const gkCol=_GKP[seme%_GKP.length];
    const ce431=(typeof corpoEroe431==='function')?corpoEroe431(avatarId):{height:1.86,girth:1};
    const heroAppr=(function(){try{const av=(typeof AVATARS!=="undefined")&&AVATARS[((avatarId|0)%AVATARS.length+AVATARS.length)%AVATARS.length];return av?{height:ce431.height,girth:ce431.girth,skin:av.skin,hair:av.hair,bald:av.style==='bald'}:null;}catch(_e){return null;}})();
    const key=(club&&(club.id||club.n))||'H';
    /* [giro 489] le maglie come in partita: buildKit sul colore del club, motivo del club (kitPatternFor) col secondo colore */
    const K489=(a489&&typeof kitCG489==='function')?kitCG489(new Map()):null;
    const kitCasa=(typeof buildKit==='function')?buildKit(homeHex):{shirt:homeHex,shorts:awayHex,socks:homeHex,shoes:'#141418'};
    {const pt=(club&&typeof kitPatternFor==='function'&&kitPatternFor(club))||null;if(pt){kitCasa.pattern=pt;kitCasa.c2=awayHex;}}
    const kitSt518={shirt:'#334155',shorts:'#1e293b',socks:'#1e293b',shoes:'#141418',pattern:'solid'};/* [giro 518] il preparatore: tuta grigia, nessuna figurina (non e' un giocatore con un nome) */
    const kitGk={shirt:gkCol,shorts:gkCol,socks:gkCol,shoes:'#141418',pattern:'solid'},kitMi={shirt:'#1c2330',shorts:'#1c2330',socks:'#1c2330',shoes:'#141418',pattern:'solid'};
    const NM=(st.current.nomi)||{};const ora489='ritiro-'+_tod;
    const calmo701=(u)=>{const s=(u&&u.o&&u.o.slot)|0;return (u&&u.o&&u.o.ruolo==='mister')?['rohr-swaying-arms',0.5]:CALMI701[s%CALMI701.length];};
    const suona=(u,nome,o)=>{o=o||{};if(nome==='idle'&&campoV&&_g701()&&u&&u.o&&st.current.modo!=='foto'/* la foto di squadra resta com'era: i visi sono tarati su quella posa (ritiro-489) */){const k=calmo701(u);if(clipDi(k[0])){nome=k[0];o=Object.assign({},o,{vel:k[1]});}}const c=clipDi(nome);if(!c||!u)return null;const a=u.mx.clipAction(c);a.reset();a.setLoop(o.una?T.LoopOnce:T.LoopRepeat,o.una?1:Infinity);a.clampWhenFinished=!!o.una;a.timeScale=o.vel||1;
      if(u.cur&&u.cur!==a)a.crossFadeFrom(u.cur,o.sfuma==null?0.18:o.sfuma,false);a.play();if(o.t!=null)a.time=o.t;a.paused=!!o.ferma;u.cur=a;return a;};
    const _pr=(typeof loadGLB==='function'&&typeof corpoCG23==='function'&&window.__CPM_GLB!==false)?loadGLB('./assets/cgtrader-review-lod1-kit-adapter.glb'):Promise.resolve(null);
    if(typeof copri233==='function')try{copri233(host,['./assets/cgtrader-review-lod1-kit-adapter.glb'],_pr,'ritiro');}catch(_e){}
    const _pr701=(_a518&&_g701()&&typeof loadGLB==='function'&&window.__CPM_GLB!==false)?loadGLB('./assets/cgtrader-clip-rohr.glb').catch(()=>null):Promise.resolve(null);/* [giro 701] clip calme e da tifoso */
    Promise.all([_pr,(a489&&typeof voltiPronti225==='function')?voltiPronti225(4000):null,_pr701]).then(([pkg,_v,rohr701])=>{if(!pkg||!alive)return;
      clipDi=(n)=>(pkg.animations||[]).find(c=>c&&c.name===n)||(rohr701&&(rohr701.animations||[]).find(c=>c&&c.name===n))||null;
      const fai=(o)=>{const tuta=o.ruolo==='mister';
        if(a489){/* [giro 489] statura e corporatura dalla figurina (giro 412), l'eroe dal suo avatar (giro 431); capelli e pelle dalla figurina (giro 240) */
          const f412=(!o.eroe&&!tuta&&o.nome)?corpoFigurina489(o.nome):null;
          const alt=o.eroe?Math.min(1.95,ce431.height||1.86):(f412?f412.h:1.8);
          const kit=o.ruolo==='staff'?kitSt518:(tuta?kitMi:(o.ruolo==='gk'?kitGk:kitCasa));
          const av=corpoCG23(pkg,{shirt:kit.shirt,shorts:kit.shorts,socks:kit.socks,altezza:alt});if(!av)return null;
          try{if(K489)K489._applyHyperKit(av,kit,null,o.eroe&&heroNum?heroNum:undefined);}catch(_e){}
          if(tuta){try{if(K489&&K489._vesti573)K489._vesti573(av,'tuta',kitCasa);}catch(_e){}}/* [giro 573 · decisione PO 04/12 «tuta in ritiro»] il mister del ritiro in tuta del club */
          av.userData.kit489={pattern:kit.pattern||'solid',shirt:kit.shirt,c2:kit.c2||null};
          const ap=o.eroe&&heroAppr?heroAppr:((typeof appearanceFromSeed==='function')?appearanceFromSeed(hashStr(tuta?('mister/'+_slugVolto(o.nome||'mister')):('giocatore/'+_slugVolto(o.nome||(key+'_'+o.slot))))):null);
          try{cgCorporatura(av,{girth:o.eroe?ce431.girth:(f412?f412.girth:(ap&&ap.girth)||1)});}catch(_e){}
          const fg=(o.ruolo!=='staff'&&typeof figurina240==='function')?figurina240(av,o.eroe?(o.nome||'eroe'):o.nome,ora489,o.eroe?'eroe':(tuta?'mister':'compagno'),tuta?'mister':undefined):null;
          if(fg)stato.figurine++;else{try{if(ap)cgCapelli142(av,ap);}catch(_e){}}
          if(tuta&&av.userData.chi240)av.userData.chi240.tipo='mister';
          av.userData.alt489=alt;
          av.position.set(o.x,o.y||0,o.z);av.rotation.y=o.ry||0;scene.add(av);
          const u={av,mx:new T.AnimationMixer(av),cur:null,om:ombra(o.x,o.z,1),o};uomini.push(u);return u;}
        const ap=o.eroe&&heroAppr?heroAppr:((typeof appearanceFromSeed==='function')?appearanceFromSeed(hashStr(key+'_'+o.slot)):null);
        const av=corpoCG23(pkg,{shirt:tuta?'#1c2330':(o.ruolo==='gk'?gkCol:homeHex),shorts:tuta?'#1c2330':(o.ruolo==='gk'?gkCol:awayHex),socks:tuta?'#1c2330':(o.ruolo==='gk'?gkCol:homeHex),altezza:o.eroe&&heroAppr?Math.min(1.95,heroAppr.height||1.86):1.8});
        if(!av)return null;try{if(ap){cgCorporatura(av,ap);cgCapelli142(av,ap);}}catch(_e){}
        try{av.userData.chi240={nome:o.nome||null,ruolo:o.eroe?'eroe':(tuta?'mister':'compagno')};if(tuta)av.userData.chi240.tipo='mister';}catch(_e){}
        av.position.set(o.x,o.y||0,o.z);av.rotation.y=o.ry||0;scene.add(av);
        const u={av,mx:new T.AnimationMixer(av),cur:null,om:ombra(o.x,o.z,1),o};uomini.push(u);return u;};
      if(idea==="tiri"){
        S.eroe=fai({eroe:true,slot:10,x:-0.18,z:13.5,ry:Math.PI});suona(S.eroe,'idle',{t:R(1)*4});
        S.gk=fai({ruolo:'gk',slot:0,x:0,z:0.15,ry:0});suona(S.gk,'gk-ready',{t:R(2)});
        [[-6.2,8.6,1.9],[-7.3,9.8,2.0],[-6.9,7.2,1.8],[-8.4,8.4,1.9]].forEach((p,i)=>{const u=fai({slot:2+i,x:p[0],z:p[1],ry:p[2]});suona(u,'idle',{t:R(10+i)*7,vel:0.8});});
        const mi=fai({ruolo:'mister',slot:77,x:4.6,z:7.2,ry:-2.2});suona(mi,'idle',{t:R(20)*7,vel:0.7});
        cam.position.set(3.1,1.9,19.6);S.guarda=new T.Vector3(-1.3,1.15,2);
      }else{
        /* undici + il mister: il portiere, nove compagni e l'eroe. I nomi sono quelli della rosa (generateTeamRoster, come in partita) */
        const comp=(NM.compagni||[]).slice(0,10);
        S.squadra=[];
        S.squadra.push(fai({ruolo:'gk',slot:0,nome:comp[0]||null,x:0,z:0,ry:0}));
        for(let i=1;i<10;i++)S.squadra.push(fai({slot:i+1,nome:comp[i]||null,x:0,z:0,ry:0}));
        S.eroe=fai({eroe:true,slot:10,nome:NM.eroe||null,x:0,z:0,ry:0});S.squadra.push(S.eroe);
        S.mister=fai({ruolo:'mister',slot:77,nome:NM.mister||null,x:0,z:0,ry:0});
        if(_a518&&a489){S.staff=fai({ruolo:'staff',slot:78,nome:null,x:0,z:-60,ry:0});if(S.staff){S.staff.av.visible=false;S.staff.om.visible=false;}}/* [giro 518] il preparatore: solo nelle scene del giro 518 */
        S.squadra=S.squadra.filter(Boolean);
        if(_a518&&_g701()&&A518.spPos&&clipDi('rohr-swaying-arms'))(typeof urlLod233==='function'?loadGLB(urlLod233('lod2')).catch(()=>null):Promise.resolve(null)).then(pk2=>{if(!alive)return;const pkT=pk2||pkg;/* [giro 701 · PO-905/912] i tifosi: corpi veri in tuta, al posto delle sagome; il livello di dettaglio piu' leggero (4.190 triangoli contro 12.244): stanno a bordo campo */
          S.tif701=[];A518.spPos.forEach((p,i)=>{const alt=1.64+R(7700+i)*0.22,col=TUTE701[(i*3+seme)%TUTE701.length];
            const av=corpoCG23(pkT,{shirt:col,shorts:col,socks:col,altezza:alt});if(!av)return;
            try{if(K489){K489._applyHyperKit(av,{shirt:col,shorts:col,socks:col,shoes:'#24262b',pattern:'solid'},null);if(K489._vesti573)K489._vesti573(av,'tuta',{shirt:col,c2:'#f2f2f2'});}}catch(_e){}
            const ap=(typeof appearanceFromSeed==='function')?appearanceFromSeed(hashStr('tifoso701/'+seme+'/'+i)):null;try{if(ap){cgCorporatura(av,ap);cgCapelli142(av,ap);}}catch(_e){}
            const k=alt/1.8;if(p.sed)av.position.set(p.x+0.12,p.y+0.15-0.68*k,p.z);else av.position.set(p.x,p.y,p.z);
            av.rotation.y=Math.PI/2+(R(7800+i)-0.5)*(p.sed?0.3:0.7);av.userData.tifoso701=1;scene.add(av);
            S.tif701.push({av,mx:new T.AnimationMixer(av),sed:!!p.sed,i,cur:null,f:null,o:{slot:900+i}});});
          if(S.tif701.length){(A518.spM701||[]).forEach(m=>{m.visible=false;});A518.off701=true;}});
        const panca=new T.Mesh(new T.BoxGeometry(5.1,0.46,0.42),new T.MeshStandardMaterial({color:0x8a5a34,roughness:0.9}));panca.position.set(0,0.23,3.45);scene.add(panca);S.panca=panca;
        S.guarda=new T.Vector3(0,1.0,3);
      }
      stato.corpi=uomini.length;stato.pronta=true;try{if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST)window.__CPM_R481_DBG={S,uomini,cam,scene,renderer,A518};}catch(_e){}
    }).catch(()=>{});
    /* [giro 489] i due modi del campo. FOTO: dietro sei in piedi (il portiere al centro-sinistra), davanti quattro seduti sulla panca con
       l'eroe al centro col pallone; il mister in piedi in fondo alla fila dietro, DENTRO il quadro. VIVO: otto corricchiano in coppia lungo un
       anello attorno all'area, il portiere fa la guardia fra i pali, il mister e uno staff guardano da bordo campo. */
    const PISTA={cx:0,cz:24,rx:11,rz:14},VJ=2.4;
    const pista=(s)=>{const L=2*Math.PI*Math.sqrt((PISTA.rx*PISTA.rx+PISTA.rz*PISTA.rz)/2);const a=(s/L)*Math.PI*2;return {x:PISTA.cx+Math.sin(a)*PISTA.rx,z:PISTA.cz-Math.cos(a)*PISTA.rz,ry:Math.atan2(Math.cos(a)*PISTA.rx,Math.sin(a)*PISTA.rz),L};};
    let modoAtt=null;
    const metti=(u,x,y,z,ry)=>{if(!u)return;u.av.position.set(x,y||0,z);u.av.rotation.y=ry||0;u.om.position.set(x,0.02,z);u.om.visible=!(y<0);};
    /* [giro 518 · PO-739] LE SCENE DEL CAMPO VIVO. Ogni scena mette i corpi (posa518) e li muove nel ciclo (S.sc.upd); la camera la tiene
       cam518 (punto fisso con un respiro lento, o un giro attorno al centro della scena). Tempi e sorteggi dal seme: R(n), mai Math.random. */
    const _ang518=(a)=>{a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI;};
    const cl518=(u,n,o)=>{if(!u||u._c518===n)return;u._c518=n;suona(u,n,Object.assign({sfuma:0.25},o||{}));};
    const rot518=(u,ry,dt)=>{u._ry=(u._ry==null||dt<0)?ry:u._ry+_ang518(ry-u._ry)*Math.min(1,dt*7);return u._ry;};
    const v518=new T.Vector3(),g518=new T.Vector3(),d518=new T.Vector3();
    const azzera518=(m)=>{S.sc=null;S.cor=null;
      for(const u of uomini){u._c518=null;u._ry=null;u.tuffo=null;u.av.visible=true;u.om.visible=true;u.av.scale.x=Math.abs(u.av.scale.x);}
      if(S.staff){S.staff.av.visible=false;S.staff.om.visible=false;}
      for(const k in A518.props)A518.props[k].visible=false;
      const vecchi=(m==="foto"||m==="vivo"||m==="corsa"||!_a518);if(S.att489)for(const o of S.att489)o.visible=vecchi;
      if(S.palle518)S.palle518.forEach(b=>{b.visible=false;});if(S.pp518)S.pp518.visible=false;
      try{if(A518.sp)A518.sp(el,false);}catch(_e){}};
    const posa518=(id)=>{const sq=S.squadra,er=S.eroe,gk=sq[0],altri=sq.filter(u=>u!==er&&u!==gk),mi=S.mister,sf=S.staff,tutti=altri.concat([er]).filter(Boolean);
      const sc={id,t0:el,cam:null,festa:false};S.sc=sc;if(A518.props[id])A518.props[id].visible=true;
      if(sf){sf.av.visible=true;sf.om.visible=true;}
      const hs=Math.abs(hashStr(id))%997;
      const fermo=(u,x,z,ry,n,o)=>{if(!u)return;metti(u,x,0,z,ry);u._ry=ry;cl518(u,n||'idle',Object.assign({t:R(3000+hs+((u.o&&u.o.slot)|0))*5,vel:0.55,sfuma:0},o||{}));};
      const verso=(x,z,tx,tz)=>Math.atan2(tx-x,tz-z);
      const nascondi=(u)=>{if(u){u.av.visible=false;u.om.visible=false;}};
      if(id==="arrivo"){/* la squadra arriva dall'albergo e sfila lungo la linea laterale, davanti alla transenna dei tifosi */
        const fila=[gk].concat(tutti).filter(Boolean),L=66;fila.forEach((u,i)=>{u._s=i*1.75+20;u._x701=null;cl518(u,'walk',{t:R(4100+i),vel:0.95,sfuma:0});});
        if(_g701()){/* [giro 701 · PO-910] gruppetti da uno a tre, affiancati, distanze e passi diversi: non una fila di soldati */
          let s=20,i=0,j=0;while(i<fila.length){const n=Math.min(fila.length-i,1+Math.floor(R(4000+j*7)*3)),x0=-21.1+R(4050+j)*0.7,v=1.12+R(4060+j)*0.22;
            for(let k=0;k<n;k++){const u=fila[i+k];u._s=s+(R(4070+j*5+k)-0.5)*0.5;u._x701=x0+k*0.78;u._v701=v;u._r701=n>1?(k===0?0.22:-0.22)*(0.6+R(4080+j*5+k)*0.6):0;
              u._c518=null;cl518(u,'walk',{t:R(4100+i+k)*0.96,vel:0.84*v+R(4090+i+k)*0.06,sfuma:0});}
            i+=n;j++;s+=1.6+R(4095+j)*3.4;}}
        fermo(mi,-17.4,30.5,-Math.PI/2);fermo(sf,-17.0,32.2,-Math.PI/2-0.4);sc.festa=true;
        sc.upd=(dt)=>{for(let i=0;i<fila.length;i++){const u=fila[i];if(u._x701!=null){u._s+=dt*u._v701;const z=-16+(u._s%L);metti(u,u._x701+Math.sin(u._s*0.23+i)*0.08,0,z,u._r701*(0.5+0.5*Math.sin(el*0.7+i)));continue;}
          u._s+=dt*1.25;const z=-16+(u._s%L);metti(u,-20.6+Math.sin(u._s*0.31+i)*0.14,0,z,0);}};
        sc.cam={pos:[-12.6,2.3,27.5],look:[-22,1.1,14]};}
      else if(id==="mister"){/* il gruppo a semicerchio attorno al mister, lo staff accanto: la camera e' alle spalle del mister */
        const mx=0,mz=17;fermo(mi,mx,mz,0,'idle',{vel:0.5});fermo(sf,mx+1.6,mz-0.8,0.3);
        const gr=[gk].concat(tutti).filter(Boolean);gr.forEach((u,i)=>{const fr=i<6,j=fr?i:i-6,n=fr?6:gr.length-6,a=(n>1?(j/(n-1)-0.5):0)*(fr?1.75:1.35),r=fr?3.5:5.0;
          const x=mx+Math.sin(a)*r,z=mz+Math.cos(a)*r;fermo(u,x,z,verso(x,z,mx,mz),'idle',{vel:0.35+R(3300+i)*0.3});});
        sc.upd=()=>{if(mi){mi.av.rotation.y=_g701()?0:Math.sin(el*0.45)*0.65;/* [giro 701] il mister non ruota sui piedi fermi (i piedi scivolavano): parla col gesto */
            if(_g701()&&clipDi('rohr-clap-twice-hand-up')){const n=Math.floor((el-sc.t0)/4.2);if(n!==sc.g701){sc.g701=n;mi._c518=null;cl518(mi,n%2?'rohr-clap-twice-hand-up':'idle',{vel:n%2?0.8:0.5,sfuma:0.35});}}}};
        sc.cam={pos:[mx-1.3,2.05,mz-5.4],look:[mx,1.25,mz+3.6]};}
      else if(id==="coni"){/* slalom fra i coni su due corsie, ritorno all'esterno */
        const P=46.4;const via=(L,s)=>{s=((s%P)+P)%P;const sd=L<0?-1:1;
          if(s<20){const z=8+s;return [L+Math.sin((z-9)*Math.PI/2)*0.75,z];}if(s<23.2)return [L+sd*(s-20),28];if(s<43.2)return [L+sd*3.2,28-(s-23.2)];return [L+sd*3.2-sd*(s-43.2),8];};
        S.cor518=tutti.map((u,i)=>({u,L:i%2?3.2:-3.2,s:Math.floor(i/2)*9.28+(i%2)*4.6}));S.cor518.forEach((c,i)=>cl518(c.u,'jog',{t:R(4200+i),vel:1.0,sfuma:0}));
        fermo(gk,0,0.6,0,'gk-ready');fermo(mi,0,31,Math.PI);fermo(sf,-8.6,18,Math.PI/2);
        sc.upd=(dt)=>{for(const c of S.cor518){c.s+=dt*2.6;const a=via(c.L,c.s),b=via(c.L,c.s+0.35);metti(c.u,a[0],0,a[1],rot518(c.u,Math.atan2(b[0]-a[0],b[1]-a[1]),dt));}};
        sc.cam={pos:[13.5,5.0,31],look:[0,0.6,17.5]};}
      else if(id==="scatti"){/* test atletici: scatto di 18 m sulle corsie, ritorno al passo, il preparatore col cronometro all'arrivo */
        const X=[-4.5,-1.5,1.5,4.5],T5=15,cont=[0,0,0,0];const cor=tutti.map((u,i)=>{const l=i%4,k=cont[l]++;return {u,l,k};});
        cor.forEach(c=>{const n=cont[c.l];c.off=c.k*(T5/n)+c.l*0.9;});
        fermo(gk,0,0.6,0,'gk-ready');fermo(sf,7.0,11.4,-Math.PI/2);fermo(mi,-7.2,31,Math.PI/2);
        sc.upd=(dt)=>{const t=el-sc.t0;for(const c of cor){const x=X[c.l],p=(t+c.off)%T5;let px,pz,ry,cl;
            if(p<2.9){px=x;pz=30-18*(p/2.9);ry=Math.PI;cl='running';}else if(p<3.7){px=x;pz=12-0.5*Math.min(1,(p-2.9)/0.4);ry=Math.PI;cl='idle';}
            else if(p<14.5){const k=(p-3.7)/10.8;px=x+0.9*Math.min(1,Math.min(k,1-k)*8);pz=11.5+18.9*k;ry=0;cl='walk';}else{px=x;pz=30.4;ry=Math.PI;cl='idle';}
            metti(c.u,px,0,pz,rot518(c.u,ry,dt));cl518(c.u,cl,{vel:cl==='running'?1.15:(cl==='walk'?0.9:0.6)});}};
        sc.cam={pos:[7.4,3.0,7.6],look:[0,0.7,20]};}
      else if(id==="partitella"){/* ranghi ridotti: quattro contro quattro fra due porticine, il pallone passa di piede in piede */
        const gi=altri.slice(0,7).concat([er]).filter(Boolean);
        if(!S.pp518){S.pp518=new T.Mesh(geoPalla,matPalla);scene.add(S.pp518);}S.pp518.visible=true;
        gi.forEach((u,i)=>{u._k=0;u._w=null;u._p=0;u._v=2.2+R(5100+i)*2.4;metti(u,-6+(i%4)*4,0,17+Math.floor(i/4)*9,0);cl518(u,'jog',{t:R(5200+i),sfuma:0});});
        fermo(altri[7],10.6,20,-Math.PI/2);fermo(altri[8],10.8,23.4,-Math.PI/2-0.3);fermo(gk,0,0.6,0,'gk-ready');fermo(mi,10.2,26.6,-Math.PI/2);fermo(sf,10.4,16.8,-Math.PI/2);
        const pal={o:gi.length-1,da:null,a:-1,t:0,n:0};
        sc.upd=(dt)=>{const t=el-sc.t0;for(let i=0;i<gi.length;i++){const u=gi[i],slot=(u.o&&u.o.slot)|0;
            if(!u._w){u._w=[-7.5+R(5300+slot*41+u._k)*15,15.6+R(5400+slot*43+u._k)*13];u._k++;}
            if(u._p>0){u._p-=dt;cl518(u,'idle');continue;}
            const p=u.av.position,dx=u._w[0]-p.x,dz=u._w[1]-p.z,d=Math.hypot(dx,dz);
            if(d<0.25){u._w=null;u._p=0.35+R(5500+slot+u._k)*0.6;continue;}const s=Math.min(d,u._v*dt);
            metti(u,p.x+dx/d*s,0,p.z+dz/d*s,rot518(u,Math.atan2(dx,dz),dt));cl518(u,u._v>3.4?'running':'jog');}
          const b=S.pp518;const fp=(u)=>{const q=u.av.position,ry=u.av.rotation.y;return [q.x+Math.sin(ry)*0.36,q.z+Math.cos(ry)*0.36];};
          if(pal.a<0){const f=fp(gi[pal.o]);b.position.set(f[0],0.11,f[1]);if(t-pal.t>1.5){pal.n++;pal.da=f;pal.a=(pal.o+1+Math.floor(R(5600+pal.n)*(gi.length-1)))%gi.length;pal.t=t;}}
          else{const k=Math.min(1,(t-pal.t)/0.6),f=fp(gi[pal.a]);b.position.set(pal.da[0]+(f[0]-pal.da[0])*k,0.11+Math.sin(k*Math.PI)*0.35,pal.da[1]+(f[1]-pal.da[1])*k);b.rotation.x-=dt*14;if(k>=1){pal.o=pal.a;pal.a=-1;pal.t=t;}}};
        sc.cam={orbit:true,c:[0,0,22],r:12.5,y:6.2,w:0.045,a0:0.9,ly:0.4};}
      else if(id==="tiri"){/* tiri in porta: quattro tiratori a ventaglio, a turno; il portiere si tuffa (clip gk-dive, specchiata dal lato del tiro) */
        const tir=[er,altri[0],altri[1],altri[2]].filter(Boolean),A=[-0.5,-0.17,0.17,0.5];
        if(!S.palle518){S.palle518=A.map(()=>{const b=new T.Mesh(geoPalla,matPalla);scene.add(b);return b;});}
        const spot=A.map(a=>[Math.sin(a)*14,Math.cos(a)*14]);
        tir.forEach((u,i)=>{const [x,z]=spot[i];fermo(u,x-Math.sin(A[i])*0.55,z+Math.cos(A[i])*0.55,verso(x,z,0,0),'idle',{vel:0.5});S.palle518[i].visible=true;S.palle518[i].position.set(x,0.11,z);});
        altri.slice(3).forEach((u,i)=>fermo(u,-8.2+i*0.95,21.5+(i%2)*0.8,verso(-8.2+i*0.95,21.5,0,2),'idle',{vel:0.45}));
        fermo(gk,0,0.6,0,'gk-ready');fermo(mi,7.2,12.6,-2.4);fermo(sf,6.6,2.2,-1.9);
        const CT=4.0,TC=0.68,VOLO=0.62;let ult=-1;
        sc.upd=(dt)=>{const t=el-sc.t0,n=Math.floor(t/CT),ts=t-n*CT,k=n%tir.length,u=tir[k],b=S.palle518[k],[sx,sz]=spot[k];
          const lato=R(7000+n)<0.5?-1:1,tx=lato*(1.1+R(7100+n)*2.2),ty=0.3+R(7200+n)*1.6,para=R(7300+n)>=0.55,tz=para?0.55:-0.9;
          if(n!==ult){if(ult>=0){const kp=ult%tir.length;S.palle518[kp].position.set(spot[kp][0],0.11,spot[kp][1]);if(tir[kp]){tir[kp]._c518=null;cl518(tir[kp],'idle',{sfuma:0.3});}}
            ult=n;u._c518=null;cl518(u,'penalty',{una:true,sfuma:0.12});if(gk){gk._c518=null;gk.tuffo=null;gk.av.scale.x=Math.abs(gk.av.scale.x);cl518(gk,'gk-ready',{sfuma:0.2});gk.om.visible=true;}}
          if(ts>=TC){const q=Math.min(1,(ts-TC)/VOLO);b.position.set(sx+(tx-sx)*q,0.11+(ty-0.11)*q+Math.sin(q*Math.PI)*0.7,sz+(tz-sz)*q);b.rotation.x-=dt*18;
            if(q>=1){const d=ts-TC-VOLO;if(!para)b.position.set(tx*0.96,Math.max(0.11,ty-d*d*5),Math.max(-1.25,tz-d*1.2));else b.position.set(tx+lato*d*2.2,Math.max(0.11,ty+d*1.5-d*d*5),tz+d*2.4);}}
          if(gk){const part=para?TC-0.26:TC+0.02;if(ts>=part&&!gk.tuffo&&ts<3.2){gk.tuffo=suona(gk,'gk-dive',{una:true,sfuma:0.1,vel:1.9});gk._c518='gk-dive';if(tx<0)gk.av.scale.x=-Math.abs(gk.av.scale.x);gk.om.visible=false;}
            if(gk.tuffo&&gk.tuffo.time>=2.0)gk.tuffo.paused=true;}};
        sc.cam={pos:[4.6,3.0,24.5],look:[0,1.0,4]};}
      else if(id==="stretching"){/* stretching in cerchio, il preparatore al centro detta i tempi */
        const gr=[gk].concat(tutti).filter(Boolean),cx=0,cz=21,r=3.7;
        gr.forEach((u,i)=>{const a=i/gr.length*Math.PI*2,x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r;fermo(u,x,z,verso(x,z,cx,cz),i%2?'look-over-shoulder':'idle',{vel:i%2?0.42:0.35});});
        fermo(sf,cx,cz,0,'look-over-shoulder',{vel:0.42});fermo(mi,5.8,27,verso(5.8,27,cx,cz));
        sc.upd=()=>{if(sf)sf.av.rotation.y=el*0.25;};
        sc.cam={orbit:true,c:[cx,0,cz],r:10.5,y:4.3,w:0.04,a0:0.4,ly:0.9};}
      else if(id==="riposo"){/* recupero: sei seduti sulle panchine sotto il gazebo, due camminano, le borracce sul tavolo */
        const sed=[altri[0],er,altri[1],altri[2],altri[3],altri[4]].filter(Boolean),Z=[18.1,18.8,19.5,20.5,21.2,21.9];
        sed.forEach((u,i)=>{metti(u,25.4,-0.58,Z[i],-Math.PI/2);u._ry=-Math.PI/2;cl518(u,'sit-to-stand',{t:0.02,ferma:true,una:true,sfuma:0});});
        const cam5=[altri[5],altri[6]].filter(Boolean);cam5.forEach((u,i)=>{u._s=i*7;cl518(u,'walk',{t:R(6100+i),vel:0.8,sfuma:0});});
        fermo(altri[7],21.9,15.2,verso(21.9,15.2,22.6,16.0));fermo(gk,22.6,16.0,verso(22.6,16.0,21.9,15.2));
        fermo(altri[8],20.8,25.2,-0.6,_g701()?'idle':'look-over-shoulder',{vel:0.4});fermo(sf,27.7,20.2,-Math.PI/2);fermo(mi,22.2,27.4,verso(22.2,27.4,25.4,20));
        const g7r=_g701();if(g7r)cam5.forEach((u,i)=>{u._s=0;u._a701=[19.2+i*1.3,9.5+i*1.6];u._b701=[22.9+i*0.75,23.3+i*0.7];});
        sc.upd=(dt)=>{if(g7r){cam5.forEach((u,i)=>{const A=u._a701,B=u._b701,L=Math.hypot(B[0]-A[0],B[1]-A[1]);u._s=Math.min(L,u._s+dt*1.0);const k=u._s/L;
              if(k<1){metti(u,A[0]+(B[0]-A[0])*k,0,A[1]+(B[1]-A[1])*k,rot518(u,Math.atan2(B[0]-A[0],B[1]-A[1]),dt));}
              else{const o=cam5[1-i]||null,ry=o?Math.atan2(o.av.position.x-u.av.position.x,o.av.position.z-u.av.position.z):0;metti(u,B[0],0,B[1],rot518(u,ry,dt));if(u._c518==='walk'){u._c518=null;cl518(u,'idle',{sfuma:0.4});}}});return;}
          cam5.forEach((u,i)=>{u._s+=dt*1.0;const P=24,s=u._s%P,z=s<12?13.5+s:13.5+(P-s),x=20.6+i*1.1;metti(u,x,0,z,rot518(u,s<12?0:Math.PI,dt));});};
        sc.cam={pos:[17.6,2.1,13.2],look:[25,0.9,20]};}
      else if(id==="tifosi"){/* i tifosi in visita: autografi alla transenna, gli altri aspettano il loro turno */
        const g7=_g701()&&!!clipDi('rohr-clapping-and-agree');
        const fir=[er,altri[0],altri[1],altri[2]].filter(Boolean);fir.forEach((u,i)=>fermo(u,-22.5,15.2+i*2.6,-Math.PI/2,g7?'rohr-clapping-and-agree':'idle',{vel:0.5}));
        const att=altri.slice(3).concat([gk]).filter(Boolean);
        if(g7){/* [giro 701 · PO-912] chi aspetta il turno sta in due capannelli e parla, non passeggia avanti e indietro */
          const C=[[-19.4,17.6],[-19.0,23.2]],gr=[att.filter((u,i)=>i%2===0),att.filter((u,i)=>i%2===1)];
          gr.forEach((g,j)=>g.forEach((u,k)=>{const a=(k/g.length)*Math.PI*2+j*0.7,r=0.62+0.1*g.length,x=C[j][0]+Math.sin(a)*r,z=C[j][1]+Math.cos(a)*r;fermo(u,x,z,verso(x,z,C[j][0],C[j][1]),'idle');}));}
        else att.forEach((u,i)=>{u._s=i*3.1;cl518(u,'walk',{t:R(6300+i),vel:0.85,sfuma:0});});
        fermo(sf,-20.6,11.6,-0.3);fermo(mi,-17.2,28.4,-2.2);sc.festa=true;
        sc.upd=(dt)=>{if(g7)return;att.forEach((u,i)=>{u._s+=dt*0.9;const P=18,s=u._s%P,z=s<9?13.5+s*1.4:13.5+(P-s)*1.4,x=-19.0+(i%3)*0.9;metti(u,x,0,z,rot518(u,s<9?0:Math.PI,dt));});};
        sc.cam={pos:[-13.2,2.4,27.6],look:[-23.8,1.3,18.8]};}
      sc.snap=true;cam.fov=36;cam.updateProjectionMatrix();};
    const cam518=(dt)=>{const C=S.sc.cam;
      if(C.orbit){const a=C.a0+el*C.w;v518.set(C.c[0]+Math.sin(a)*C.r,C.y,C.c[2]+Math.cos(a)*C.r);g518.set(C.c[0],C.ly||0.9,C.c[2]);}
      else{g518.set(C.look[0],C.look[1],C.look[2]);d518.set(C.pos[0]-C.look[0],0,C.pos[2]-C.look[2]);const a=Math.sin(el*0.21)*0.1;d518.applyAxisAngle(new T.Vector3(0,1,0),a);v518.set(C.look[0]+d518.x,C.pos[1]+Math.sin(el*0.17)*0.15,C.look[2]+d518.z);}
      if(S.sc.snap){cam.position.copy(v518);S.guarda.copy(g518);S.sc.snap=false;}else{cam.position.lerp(v518,Math.min(1,dt*1.2));S.guarda.lerp(g518,Math.min(1,dt*1.5));}
      if(A518.sp&&(fot%2)===0)A518.sp(el,!!S.sc.festa);
      if(S.tif701){const fe=!!S.sc.festa;for(const u of S.tif701){if(u.f===fe)continue;u.f=fe;const i=u.i;
          const n=u.sed?(fe?'rohr-sitting-clapping':(i%2?'rohr-sitting-phone-video':'rohr-sitting-clapping')):(fe?FESTA701[(i+seme)%FESTA701.length]:CALMI701[(i+1)%CALMI701.length][0]);
          suona(u,n,{t:R(7900+i)*3,vel:fe?0.85+R(7950+i)*0.25:(u.sed&&!(i%2)?0.3:0.5),sfuma:0.4});}}};
    /* testimone (entrambi i bracci): la firma e' MISURATA sui corpi e sugli oggetti, non e' l'id della scena */
    const T518={scena:null,rep:{}};const _pj518=new T.Vector3();
    const testimone518=()=>{try{if(typeof window==='undefined')return;const id=(S.sc&&S.sc.id)||modoAtt;if(T518.scena!==id){T518.scena=id;T518.rep={};}
      const vis=uomini.filter(u=>u.av.visible);let cx=0;vis.forEach(u=>{cx+=u.av.position.x;const n=u.cur&&u.cur.getClip?u.cur.getClip().name:'-';T518.rep[n]=1;});cx/=Math.max(1,vis.length);
      const props=Object.keys(A518.props).filter(k=>A518.props[k].visible&&A518.props[k].children.length).concat((S.att489&&S.att489.length&&S.att489[0].visible&&modoAtt!=="foto")?['attrezzi489']:[]).concat(S.pp518&&S.pp518.visible?['pallone']:[]).concat(S.palle518&&S.palle518[0].visible?['palloni']:[]);
      const zona=cx<-12?'sx':(cx>12?'dx':'c');const clip=Object.keys(T518.rep).sort();
      cam.updateMatrixWorld(true);const dentro=(x,y,z)=>{_pj518.set(x,y,z).project(cam);return _pj518.z<1&&Math.abs(_pj518.x)<=1&&Math.abs(_pj518.y)<=1;};
      const qC=A518.cartelloni.filter(m=>dentro(m.position.x,m.position.y,m.position.z)).length,qS=A518.spPos?A518.spPos.filter(p=>dentro(p.x,(p.sed?p.y:0)+1.1,p.z)).length:0;
      window.__CPM_R518={scena:id,modo:modoAtt,firma:zona+'|'+clip.join(',')+'|'+vis.length+'|'+props.sort().join(','),clip,attori:vis.length,zona,props,
        oggetti:{cartelloni:A518.cartelloni.length,spettatori:A518.nSp,panchine:_a518?2:0,gazebo:_a518?1:0,tribuna:_a518?1:0,borracce:A518.borracce,staff:S.staff?1:0},inQuadro:{cartelloni:qC,spettatori:qS},
        cartelli:A518.cartelloni.map(m=>m.userData.cartello518),g701:{tifosi:S.tif701?S.tif701.length:0,sagome:!A518.off701,clipTifosi:S.tif701?[...new Set(S.tif701.map(u=>u.cur&&u.cur.getClip?u.cur.getClip().name:'-'))].sort():[]}};}catch(_e){}};
    const posa=(m)=>{if(!S.squadra)return;modoAtt=m;stato.modo=m;const sq=S.squadra,er=S.eroe,gk=sq[0],altri=sq.filter(u=>u!==er&&u!==gk);
      azzera518(m);if(m!=="foto"&&m!=="vivo"&&m!=="corsa"&&_a518){posa518(m);for(const u of uomini)u.mx.update(0);return;}
      if(m==="foto"){const dietro=[altri[0],altri[1],gk,altri[2],altri[3],altri[4]].filter(Boolean),davanti=[altri[5],altri[6],er,altri[7],altri[8]].filter(Boolean);
        dietro.forEach((u,i)=>{metti(u,(i-(dietro.length-1)/2)*0.86,0,2.65,0);suona(u,'idle',{t:R(30+i)*7,vel:0.5,sfuma:0});});
        davanti.forEach((u,i)=>{metti(u,(i-(davanti.length-1)/2)*0.98,-0.58,3.5,0);suona(u,'sit-to-stand',{t:0.02,ferma:true,una:true,sfuma:0});});
        if(S.mister){metti(S.mister,((dietro.length-1)/2)*0.86+0.72,0,2.35,-0.22);suona(S.mister,'idle',{t:R(50)*7,vel:0.5,sfuma:0});}
        if(S.panca)S.panca.visible=true;if(S.pfoto)S.pfoto.visible=true;
        cam.position.set(0.3,1.66,13.6);S.guarda.set(0.3,1.0,2.9);cam.fov=30;cam.updateProjectionMatrix();}
      else{S.cor=[];const run=altri.slice(0,7).concat([er]).filter(Boolean);
        run.forEach((u,i)=>{u.s0=(Math.floor(i/2))*2.2+(i%2)*0.35;u.lato=(i%2)?0.62:-0.62;u.vel=VJ*(0.98+R(60+i)*0.05);suona(u,'jog',{t:R(70+i),vel:1.0,sfuma:0});S.cor.push(u);});
        const fermi=altri.slice(7);fermi.forEach((u,i)=>{metti(u,-8.6-i*0.8,0,12.5+i*0.9,1.2+i*0.3);suona(u,'idle',{t:R(80+i)*7,vel:0.7,sfuma:0});});
        if(gk){metti(gk,0,0,0.6,0);suona(gk,'gk-ready',{t:R(2),sfuma:0});}
        if(S.mister){metti(S.mister,-9.2,0,15.2,1.9);suona(S.mister,'idle',{t:R(50)*7,vel:0.6,sfuma:0});}
        if(S.panca)S.panca.visible=false;if(S.pfoto)S.pfoto.visible=false;
        cam.fov=36;cam.updateProjectionMatrix();}
      for(const u of uomini)u.mx.update(0);};
    /* ── il ciclo ── */
    const clock=new T.Clock();let el=0,ultimoCmd=0,t0=-1,cmd=null,scattato=false,fot=0;
    const _v=new T.Vector3(),_g=new T.Vector3(0,1.2,3),_c=new T.Vector3();
    const tick=()=>{if(!alive)return;raf=requestAnimationFrame(tick);
      if(st.current.pausa){clock.getDelta();return;}/* [giro 489] tela nascosta (scheda della seduta di tiri): non si disegna */
      let dt=Math.min(0.05,clock.getDelta());el+=dt;fot++;
      if(campoV&&stato.pronta&&S.squadra&&st.current.modo!==modoAtt)posa(st.current.modo);
      const c0=st.current.cmd;if(c0&&c0.n&&c0.n!==ultimoCmd&&stato.pronta){ultimoCmd=c0.n;cmd=c0;t0=el;scattato=false;
        if(cmd.tipo==="tiro"&&S.eroe){stato.fase="rincorsa";stato.esito=cmd.esito;S.kick=suona(S.eroe,'penalty',{una:true,sfuma:0.12});}
        if(cmd.tipo==="scatto")stato.fase="scatto";}
      let ts=t0>=0?el-t0:-1;
      try{if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&window.__CPM_R481_FERMA!=null&&ts>=0){const f=+window.__CPM_R481_FERMA;if(ts>f){dt=0;ts=f;t0=el-f;}}}catch(_e){}
      stato.t=+ts.toFixed(2);
      if(idea==="tiri"&&cmd&&cmd.tipo==="tiro"&&palla){
        const sc=TIRI481.find(x=>x.id===cmd.scelta)||TIRI481[0];const TC=0.68,VOLO=0.62;/* MISURATO sulla clip `penalty` (1,21 s, corsa sul posto): il destro e' piu' avanti a 0,68-0,73 s, 0,79 davanti al bacino */
        if(S.eroe&&ts>=0){const k=Math.min(1,ts/0.6);S.eroe.av.position.z=13.5+(11.79-13.5)*k;S.eroe.om.position.z=S.eroe.av.position.z;}
        let tx=sc.tx,ty=sc.ty,tz=-0.9;
        if(cmd.esito==="fuori"){if(sc.id==="potenza"){ty=3.3;tz=-3;}else{tx=sc.tx>0?4.5:-4.5;tz=-3.5;}}
        if(cmd.esito==="parata"){tz=0.55;}
        if(ts>=TC){const u=Math.min(1,(ts-TC)/VOLO);
          const curva=sc.id==="giro"?Math.sin(u*Math.PI)*1.2:0;
          palla.position.set(tx*u+curva,0.11+(ty-0.11)*u+Math.sin(u*Math.PI)*(sc.id==="incrocio"?0.25:0.9),11+(tz-11)*u);palla.rotation.x-=dt*18;
          if(u>=1){stato.fase="esito";const d=ts-TC-VOLO;
            if(cmd.esito==="gol"){palla.position.set(tx*0.96,Math.max(0.11,ty-d*d*5),Math.max(-1.25,tz-d*1.2));}
            else if(cmd.esito==="parata"){palla.position.set(tx+(tx>0?1:-1)*d*2.2,Math.max(0.11,ty+d*1.5-d*d*5),tz+d*2.4);}
            else{palla.position.set(tx,Math.max(0.11,ty-d*d*4),tz-d*6);}}
          else stato.fase="volo";
          if(ombraPalla)ombraPalla.position.set(palla.position.x,0.02,palla.position.z);}
        const gk=S.gk;
        /* MISURATO sulla clip `gk-dive` (3,38 s): si sposta DA SOLA di 3,5 verso il suo +x e di 1,8 in avanti, distesa a 1,35-1,7 s, poi
           torna all'origine. Quindi: specchio per tuffarsi dall'altro lato, velocita' 1,9, partenza prima del contatto se para e dopo se
           prende gol (arriva tardi), e la clip si ferma a 2,0 s (a terra) per non rivederlo saltare al centro. */
        if(gk){const part=cmd.esito==="parata"?TC-0.26:TC+0.02;
          if(ts>=part&&!gk.tuffo){gk.tuffo=suona(gk,'gk-dive',{una:true,sfuma:0.1,vel:1.9});if(tx<0)gk.av.scale.x=-Math.abs(gk.av.scale.x);gk.om.visible=false;}
          if(gk.tuffo&&gk.tuffo.time>=2.0)gk.tuffo.paused=true;}
        if(S.kick&&ts>1.25&&!S.rip){S.rip=1;suona(S.eroe,'idle',{sfuma:0.35});}
        _g.set(-1.3+tx*0.25,1.15,2);S.guarda.lerp(_g,Math.min(1,dt*(ts>TC?2.2:0)));
        if(ts>TC){_v.set(2.7,1.9,17.0);cam.position.lerp(_v,Math.min(1,dt*1.1));}
      }
      if(S.sc&&S.sc.upd)S.sc.upd(dt);
      if(S.sc&&S.sc.cam)cam518(dt);
      if(campoV&&(modoAtt==="vivo"||modoAtt==="corsa")&&S.cor){/* i compagni corricchiano sull'anello, la camera gira lenta attorno al campo e guarda il gruppo */
        _c.set(0,0,0);for(const u of S.cor){u.s=(u.s==null?u.s0:u.s)+dt*u.vel;const q=pista(u.s);const nx=Math.cos(q.ry),nz=-Math.sin(q.ry);metti(u,q.x+nx*u.lato,0,q.z+nz*u.lato,q.ry);_c.add(u.av.position);}
        _c.multiplyScalar(1/S.cor.length);_c.y=0.95;if(fot<3||!S.cg)S.cg=_c.clone();else S.cg.lerp(_c,Math.min(1,dt*0.5));_c.copy(S.cg);/* la camera segue il gruppo con calma: un centro smussato, non quello del fotogramma */
        const a=0.6+el*0.045;_v.set(_c.x+Math.sin(a)*13,3.4,_c.z+Math.cos(a)*13);if(fot<3)cam.position.copy(_v);else cam.position.lerp(_v,Math.min(1,dt*0.8));
        if(fot<3||!S.gv){S.gv=1;S.guarda.copy(_c);}else S.guarda.lerp(_c,Math.min(1,dt*0.9));}
      if(idea==="foto"){const zz=10.2-Math.min(1,el/6)*1.5;cam.position.z+=(zz-cam.position.z)*Math.min(1,dt*2);}
      for(let i=0;i<uomini.length;i++)uomini[i].mx.update(dt);
      if(S.tif701){if(!S.sc&&S.tif701[0]&&S.tif701[0].f==null){for(const u of S.tif701){u.f=false;suona(u,u.sed?'rohr-sitting-phone-video':'rohr-swaying-arms',{t:R(7900+u.i)*3,vel:0.5,sfuma:0});}}
        for(const u of S.tif701){u.mx.update(dt);if(typeof _spalle146==='function'&&typeof _ossa23==='function'){try{_spalle146(_ossa23(u.av));}catch(_e){}}}}
      if(typeof _spalle146==='function'&&typeof _ossa23==='function')for(let i=0;i<uomini.length;i++){try{_spalle146(_ossa23(uomini[i].av));}catch(_e){}}
      if(S.guarda)cam.lookAt(S.guarda);
      renderer.render(scene,cam);
      if(campoV&&stato.pronta&&(fot%12)===0)testimone518();
      if(campoV){try{if(typeof window!=='undefined'&&window.__CPM_G240W&&typeof misuraPelle240==='function')misuraPelle240(ora489+'-'+(modoAtt||'x'),renderer,scene,cam);}catch(_e){}/* il testimone misura anche il rosso: e' li' che il difetto deve vedersi */
        if(a489&&((fot%20)===0||fot<90))for(const u of uomini){try{rifaiPelle240(u.av);}catch(_e){}}}
      if((idea==="foto"||(campoV&&modoAtt==="foto"))&&cmd&&cmd.tipo==="scatto"&&!scattato){scattato=true;stato.fase="scattata";try{const url=renderer.domElement.toDataURL("image/jpeg",0.86);if(st.current.onFoto)st.current.onFoto(url);}catch(_e){}}
    };
    tick();
    const onR=()=>{try{cam.aspect=W()/H();cam.updateProjectionMatrix();renderer.setSize(W(),H());}catch(_e){}};
    window.addEventListener('resize',onR);
    let ro=null;try{if(campoV&&typeof ResizeObserver!=='undefined'){ro=new ResizeObserver(onR);ro.observe(host);}}catch(_e){}/* [giro 489] la tela resta montata mentre l'altezza della finestra cambia fra «vivo» e «foto» */
    return()=>{alive=false;cancelAnimationFrame(raf);window.removeEventListener('resize',onR);try{if(ro)ro.disconnect();}catch(_e){}
      try{uomini.forEach(u=>{try{u.mx.stopAllAction();}catch(_e){}});}catch(_e){}
      try{scene.traverse(o=>{if(o.geometry)o.geometry.dispose();
        if(o.material){const m=Array.isArray(o.material)?o.material:[o.material];m.forEach(x=>{if(x.map)x.map.dispose();x.dispose&&x.dispose();});}});}catch(_e){}
      try{renderer.dispose();}catch(_e){}
      try{if(renderer.domElement&&renderer.domElement.parentNode)renderer.domElement.parentNode.removeChild(renderer.domElement);}catch(_e){}
      try{if(window.__CPM_R481===stato)window.__CPM_R481=null;}catch(_e){}};
  },[idea]);
  return <div ref={ref} style={{position:"absolute",inset:0,overflow:"hidden",background:"#0c2233"}}/>;
}

/* ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
   [giro 854 · PO-975 «Lo spogliatoio prima della partita», pezzo 1 di 2-3 — idea accettata da Antonio il 07/12 «Sì, in coda», completa]
   Nelle partite che contano (finale, Nazionale, derby, debutto in carriera) fra le formazioni e l'ingresso in campo: una scena 3D di
   13 s nello spogliatoio. Panca lungo gli armadietti, maglie appese col numero (quelle dei titolari che non sono in quadro), targhette coi
   nomi, due compagni chini sugli scarpini, il mister in giacca al centro con la frase di carica scritta sotto (dal suo stile: Offensivo,
   Difensivo, Bilanciato, Pressing, Contropiede, Possesso Palla), la camera sull'eroe che si alza; poi nero e si passa all'ingresso (che
   parte dal tunnel). «Salta» sempre visibile in alto a destra.
   Corpi: gli stessi del ritiro (corpoCG23, maglie della partita kitCG489, figurina per pelle e capelli col giro 240, statura dalla
   figurina 412/431, giacca del mister del giro 573), regola delle spalle 146 dopo la clip a ogni fotogramma, tocco 219 (il ciclo cede il
   fotogramma a un dito sul tasto). Nessun asset nuovo: la stanza e' fatta di scatole e tele disegnate.
   ⚠️ Le clip del pacchetto hanno il bacino inchiodato (giro 366): seduti, i PIEDI salgono (sit-to-stand a t=0: piedi a 0,708, bacino 1,099;
   in piedi 0,126). Qui ogni corpo tiene la suola a terra a ogni fotogramma (_terra854): seduto il bacino scende sulla panca, alzandosi sale.
   Tempi sull'orologio della pagina (non della scena): su un telefono lento la scena non si allunga oltre i 13 s.
   Sotto ?cpmtest=1 la scena e' spenta salvo window.__CPM_SPOG854 (i guardiani che passano dalle formazioni non cambiano).
   Rosso window.__CPM_NO_G854 = nessuno spogliatoio (come prima). Guardiano npm run spogliatoio-854. Testimone window.__CPM_G854. */
function _g854(){try{return !(typeof window!=='undefined'&&window.__CPM_NO_G854);}catch(_e){return true;}}
/* quando: ritorna il tipo di partita o null. o = {context, ingresso (tipoIngresso206), player} */
function contaSpogliatoio854(o){try{if(!_g854())return null;o=o||{};if(o.context==="trial")return null;
  const ing=o.ingresso;if(ing==="finale"||ing==="nazionale"||ing==="derby")return ing;
  const p=o.player||{};if((p.totalMatches|0)===0&&!(p.matchHistory&&p.matchHistory.length))return "debutto";
  return null;}catch(_e){return null;}}
const FRASI854={
  "Offensivo":{derby:"La città è nostra solo se andiamo a prendercela. Attaccateli dal primo minuto.",finale:"Le finali si vincono segnando. Non aspettate: andate a prenderla.",nazionale:"Avete addosso la maglia di un paese intero. Giocate per fare gol, non per non prenderne.",debutto:"Oggi tocca a te. Quando vedi la porta, tira: al resto penso io."},
  "Difensivo":{derby:"Nei derby vince chi sbaglia meno. Nessuno molla il suo uomo per novanta minuti.",finale:"Una finale non si regala. Corti, stretti, e la nostra porta resta chiusa.",nazionale:"Prima si difende tutti insieme. Il gol arriva se restiamo squadra.",debutto:"Fai le cose semplici e aiuta i compagni. Il resto verrà da sé."},
  "Bilanciato":{derby:"Testa fredda e cuore caldo. Il derby si gioca con tutte e due.",finale:"Abbiamo lavorato un anno per essere qui. Giocate come sapete, niente di più.",nazionale:"Rispettate la maglia e l'avversario. Poi giocate il nostro calcio.",debutto:"Respira, guarda i compagni, gioca facile. Sei pronto, altrimenti non saresti qui."},
  "Pressing":{derby:"Non lasciategli respirare un pallone. Il primo contrasto lo vinciamo noi.",finale:"Aggrediteli su ogni palla. Chi corre di più stasera alza la coppa.",nazionale:"Pressione alta e tutti insieme: devono sentirci addosso per novanta minuti.",debutto:"Corri, chiudi, riparti. Il primo pallone che recuperi ti toglie l'emozione."},
  "Contropiede":{derby:"Lasciateli venire. Quando sbagliano, in tre passaggi siamo davanti al portiere.",finale:"Pazienza. La finale la decide una ripartenza, e sarà la nostra.",nazionale:"Compatti e veloci: una ripartenza giusta vale più di cento passaggi.",debutto:"Aspetta il momento giusto, poi vai in velocità. Ti troveremo."},
  "Possesso Palla":{derby:"Il pallone è nostro. Fateglielo inseguire finché non ne possono più.",finale:"Teniamo palla e muoviamola veloce. Chi la perde va a riprenderla subito.",nazionale:"Passaggi corti, tanti tocchi, nessuna paura. Facciamo vedere come giochiamo.",debutto:"Chiedi palla, sempre. Al primo tocco pulito la partita diventa tua."}};
function fraseMister854(stile,tipo){const S=FRASI854[stile]||FRASI854["Bilanciato"];return S[tipo]||S.derby;}
const ETICHETTA854={derby:"Derby",finale:"Finale",nazionale:"Nazionale",debutto:"Il tuo debutto"};
/* cronologia in secondi d'orologio dalla scena pronta: stanza · mister · eroe · uscita · fine */
const TEMPI854={mister:4.0,frase:4.3,applauso:7.4,eroe:8.6,alzati:9.0,cammina:12.0,uscita:12.0,fine:13.0};
/* [giro 858 · PO-975 pezzo 2] DALLO SPOGLIATOIO AL TUNNEL A PIEDI: al posto del taglio al nero l'eroe, alzato, cammina fino alla porta
   «TUNNEL ▸» (clip `walk`, posizione sull'orologio della pagina, passo della clip scalato sulla velocita' vera: misurato con misura-858.mjs,
   piede d'appoggio 1,83 m/s a timeScale 1 su un corpo di 1,8 m) e il nero arriva mentre ci entra. Scena 14,4 s (la voce chiede 10-15).
   I due compagni chini (clip ferma a inizio alzata + busto 0,7 + collo 0,35 rad) ALZANO LA TESTA quando il mister parla: col giro 854 la
   testa restava a 0,62 m fra le ginocchia per tutta la scena e il testimone 240 leggeva la nuca (dE 17-40, misurato con misura-858.mjs). Rosso window.__CPM_NO_G858 = la scena del giro 854. */
const TEMPI858={mister:3.5,frase:3.8,applauso:6.4,eroe:7.4,alzati:7.7,cammina:9.9,uscita:13.5,fine:14.4};
const PORTA858={x:3.4,z:3.15};/* davanti alla porta «TUNNEL ▸» (muro a z 3,58) */
function _g858(){try{return !(typeof window!=='undefined'&&window.__CPM_NO_G858);}catch(_e){return true;}}
/* [giro 879 · PO-1008 «Lo spogliatoio dopo una sconfitta pesante» — idea accettata da Antonio l'08/12 «Sì, in coda», completa]
   Dopo una sconfitta con 3 o piu' gol di scarto (partite di club: campionato, coppa, coppe europee; solo da professionista) la stessa
   stanza del giro 854 (Spogliatoio854 con la prop `dopo`): tutti seduti a testa bassa, il capitano in piedi al centro parla (se il
   capitano sei tu parla il vice), poi tocca a te: «Prendi la parola» o «Resta in silenzio». La scelta lascia un effetto su intesa
   (teamChemistry) e morale per le tre settimane dopo (`settimana879`, applicata da CareerApp a ogni cambio di settimana, src/18,
   una volta per settimana grazie alla chiave stagione·settimana). «Salta» = resti in silenzio. Sotto ?cpmtest=1 spenta salvo
   window.__CPM_SPOG879. Rosso window.__CPM_NO_G879 = nessuna scena, nessun effetto (come prima). Guardiano npm run spogliatoio-879. */
/* [giro 884 · PO-1094 «una clip di chi gesticola mentre parla»] IL CAPITANO GESTICOLA MENTRE PARLA (spogliatoio dopo la sconfitta, giro 879).
   MISURATO (sonda clip-884 sul corpo CGTrader dello spogliatoio): fra le clip del gioco nessuna «parla» sul posto. mx-goalkeeper-directing
   e -2 hanno i gesti ma camminano (bacino a 4,8 e 3,5 m) e stanno in guardia da portiere; mx-disappunto ha il bacino inchiodato e scende
   (piedi a -0,02, testa a 1,10); rohr-clapping-and-agree / swaying-arms / yellow-card sono sul posto ma non sono un discorso. Quindi il
   gesto e' sulle sole BRACCIA, sopra la clip idle senza le tracce delle braccia: gambe, bacino e suola restano esattamente quelli di idle
   (lo spostamento del corpo non puo' cambiare per costruzione), la correzione della suola resta `terra()` e le spalle le sistema
   _spalle146 DOPO il gesto. Stesso metodo del saluto (_saluto144): ossa puntate in spazio MONDO letto dal corpo, ripartendo ogni
   fotogramma dalla base (giro 261: niente accumulo), nessun Math.random. Palmi aperti in su, battute alternate (la destra guida),
   ogni 2,6 s le mani si aprono di lato. Peso w 0..1, el = secondi d'orologio. Rosso window.__CPM_NO_G884 (il capitano fermo in idle, come il 879). */
function _g884(){try{return !(typeof window!=='undefined'&&window.__CPM_NO_G884);}catch(_e){return true;}}
function _parla884(av){const T=THREE,B={},LR=['r','l'];
  av.traverse(o=>{if(o.isBone&&/^(upperarm|lowerarm|lowerarm_twist_01|hand|middle_01|index_01|pinky_01)_[lr]$/.test(o.name))B[o.name]=o;});
  for(const s of LR)for(const n of ['upperarm_','lowerarm_','hand_','middle_01_','index_01_','pinky_01_'])if(!B[n+s])return null;
  const OSSA=[];for(const s of LR)for(const n of ['upperarm_','lowerarm_','lowerarm_twist_01_','hand_'])if(B[n+s])OSSA.push(B[n+s]);
  const base=OSSA.map(o=>o.quaternion.clone());
  const dita=[];try{let sk=null;av.traverse(o=>{if(!sk&&o.isSkinnedMesh&&o.skeleton)sk=o.skeleton;});
    if(sk){const idx=new Map();sk.bones.forEach((b,k)=>idx.set(b,k));const m=new T.Matrix4(),pp=new T.Vector3(),ss=new T.Vector3();
      sk.bones.forEach((b,k)=>{if(!/^(index|middle|ring|pinky|thumb)_0[1-3]_[lr]$/.test(b.name))return;const kp=idx.get(b.parent);if(kp==null)return;
        m.copy(sk.boneInverses[kp]).multiply(new T.Matrix4().copy(sk.boneInverses[k]).invert());const q=new T.Quaternion();m.decompose(pp,q,ss);
        dita.push({o:b,q0:b.quaternion.clone(),q1:q});});}}catch(_e){}
  const S={a:new T.Vector3(),b:new T.Vector3(),c:new T.Vector3(),d:new T.Vector3(),e:new T.Vector3(),side:new T.Vector3(),sd:new T.Vector3(),fwd:new T.Vector3(),up:new T.Vector3(0,1,0),
    q:new T.Quaternion(),qp:new T.Quaternion(),qw:new T.Quaternion(),id:new T.Quaternion()};
  const wp=(n,v)=>B[n].getWorldPosition(v);
  const ruota=(o,q)=>{o.parent.updateMatrixWorld(true);o.parent.getWorldQuaternion(S.qp);S.qw.copy(S.qp).multiply(o.quaternion).premultiply(q);
    o.quaternion.copy(S.qp.invert().multiply(S.qw));o.updateMatrixWorld(true);};
  const punta=(o,da,a,dir,w)=>{wp(da,S.a);wp(a,S.b);S.c.copy(S.b).sub(S.a).normalize();S.q.setFromUnitVectors(S.c,dir);if(w<1)S.q.slerp(S.id.set(0,0,0,1),1-w);ruota(o,S.q);};
  const P2=Math.PI*2;
  return function(w,el){for(let i=0;i<OSSA.length;i++)OSSA[i].quaternion.copy(base[i]);for(const d of dita)d.o.quaternion.copy(d.q0);if(!(w>0))return;
    for(const d of dita)d.o.quaternion.copy(d.q0).slerp(d.q1,w*0.6);
    av.updateMatrixWorld(true);
    wp('upperarm_r',S.a);wp('upperarm_l',S.b);S.side.copy(S.a).sub(S.b);S.side.y=0;S.side.normalize();
    S.fwd.copy(S.up).cross(S.side).normalize();
    for(const s of LR){const sg=s==='r'?1:-1,ph=s==='r'?0:1.9,amp=s==='r'?1:0.7;S.sd.copy(S.side).multiplyScalar(sg);
      const b=0.5+0.35*Math.sin(P2*0.85*el+ph)+0.15*Math.sin(P2*1.9*el+ph*1.3);
      const ap=Math.pow(Math.max(0,Math.sin(P2*el/2.6+(s==='r'?0:0.4))),3);
      S.d.copy(S.up).multiplyScalar(-0.9).addScaledVector(S.fwd,0.22+0.10*b*amp).addScaledVector(S.sd,0.26+0.10*ap).normalize();
      punta(B['upperarm_'+s],'upperarm_'+s,'lowerarm_'+s,S.d,w);
      S.d.copy(S.fwd).multiplyScalar(0.9).addScaledVector(S.up,0.02+0.32*b*amp).addScaledVector(S.sd,0.02+0.45*ap).normalize();
      punta(B['lowerarm_'+s],'lowerarm_'+s,'hand_'+s,S.d,w);
      wp('lowerarm_'+s,S.a);wp('hand_'+s,S.b);const ax=S.c.copy(S.b).sub(S.a).normalize().clone();
      wp('middle_01_'+s,S.a);S.a.sub(S.b);wp('index_01_'+s,S.d);wp('pinky_01_'+s,S.b);S.b.sub(S.d);const nP=S.a.cross(S.b).normalize().multiplyScalar(sg);
      nP.addScaledVector(ax,-nP.dot(ax));
      const fP=S.e.copy(S.up).multiplyScalar(0.8+0.2*ap).addScaledVector(S.sd,-0.6+0.4*ap).addScaledVector(S.fwd,0.2);fP.addScaledVector(ax,-fP.dot(ax));
      if(nP.lengthSq()>1e-6&&fP.lengthSq()>1e-6){nP.normalize();fP.normalize();let ang=Math.acos(Math.max(-1,Math.min(1,nP.dot(fP))));
        if(S.d.copy(nP).cross(fP).dot(ax)<0)ang=-ang;ang*=w;
        const tw=B['lowerarm_twist_01_'+s];if(tw){S.q.setFromAxisAngle(ax,ang*0.5);ruota(tw,S.q);}
        S.q.setFromAxisAngle(ax,ang);ruota(B['hand_'+s],S.q);}}};}
/* [giro 891 · PO-1099 «nello spogliatoio il capitano che parla alza lo sguardo verso i compagni»] LO SGUARDO DEL CAPITANO.
   Sopra la clip (idle senza braccia, giro 884) e il gesto delle braccia, collo (40%) e testa (il resto) ruotano perche' lo sguardo vada
   alla testa di un compagno seduto. Lo «sguardo» e' misurato sulle ossa come in sguardo564 (src/12): il davanti della radice portato
   nello spazio della testa in legame (bind) e riportato fuori con la rotazione ATTUALE della testa. Invariante 261: collo e testa si
   riscrivono IN ASSOLUTO a ogni fotogramma — se il mixer non li ha riscritti (l'osso vale ancora quanto scritto da noi) si riparte dalla
   base salvata, altrimenti la base e' la posa nuova della clip: niente accumulo. Rotazione totale al massimo 0,8 rad (46°). Peso w 0..1.
   Rosso window.__CPM_NO_G891 (la testa resta quella di idle, come il 884). */
function _g891(){try{return !(typeof window!=='undefined'&&window.__CPM_NO_G891);}catch(_e){return true;}}
function _sguardo891(av){const T=THREE;let sm=null,head=null,neck=null;
  av.traverse(o=>{if(!sm&&o.isSkinnedMesh&&o.skeleton&&o.skeleton.bones.some(b=>b.name==='head'))sm=o;if(o.isBone){if(o.name==='head')head=o;else if(o.name==='neck_01')neck=o;}});
  if(!sm||!head||!neck||!neck.parent||!head.parent)return null;
  const qbi=new T.Quaternion();{const M=new T.Matrix4(),p=new T.Vector3(),s=new T.Vector3();M.copy(sm.skeleton.boneInverses[sm.skeleton.bones.indexOf(head)]).invert().premultiply(sm.bindMatrix).decompose(p,qbi,s);qbi.invert();}
  const Q={r:new T.Quaternion(),m:new T.Quaternion(),a:new T.Quaternion(),pw:new T.Quaternion(),q:new T.Quaternion(),q2:new T.Quaternion(),id:new T.Quaternion(),
    f:new T.Vector3(),f0:new T.Vector3(),d:new T.Vector3(),t:new T.Vector3(),h:new T.Vector3(),p:new T.Vector3(),s:new T.Vector3()};
  const ossa=[neck,head],base=ossa.map(o=>o.quaternion.clone()),scritto=[null,null];
  const vista=(out)=>{av.updateMatrixWorld(true);av.matrixWorld.decompose(Q.p,Q.r,Q.s);sm.matrixWorld.decompose(Q.p,Q.m,Q.s);head.matrixWorld.decompose(Q.p,Q.a,Q.s);
    Q.r.normalize();Q.m.normalize();Q.a.normalize();
    return out.set(0,0,1).applyQuaternion(Q.r).applyQuaternion(Q.m.invert()).applyQuaternion(qbi).applyQuaternion(Q.a).normalize();};
  const giro=(b,q)=>{b.parent.updateMatrixWorld(true);b.parent.getWorldQuaternion(Q.pw);Q.pw.normalize();b.quaternion.premultiply(Q.q2.copy(Q.pw).invert().multiply(q).multiply(Q.pw)).normalize();b.updateMatrixWorld(true);};
  const giu=(v)=>Math.asin(Math.max(-1,Math.min(1,-v.y)))*180/Math.PI;/* gradi sotto l'orizzonte */
  const ang=(u,v)=>Math.acos(Math.max(-1,Math.min(1,u.dot(v))))*180/Math.PI;
  const f=function(w,tgt){let rip=0;
    for(let i=0;i<2;i++){const o=ossa[i];if(scritto[i]&&o.quaternion.equals(scritto[i])){o.quaternion.copy(base[i]);rip++;}else base[i].copy(o.quaternion);}
    const R={rip,w:+w.toFixed(2)};
    if(w>0&&tgt){vista(Q.f0);head.getWorldPosition(Q.h);Q.t.copy(tgt).sub(Q.h).normalize();R.giu0=+giu(Q.f0).toFixed(1);R.giuT=+giu(Q.t).toFixed(1);R.err0=+ang(Q.f0,Q.t).toFixed(1);
      Q.q.setFromUnitVectors(Q.f0,Q.t);const a=2*Math.acos(Math.min(1,Math.abs(Q.q.w))),k=w*Math.min(1,0.8/Math.max(1e-6,a));{const qp=Q.q.clone();Q.q.copy(Q.id).slerp(qp,k);}
      Q.d.copy(Q.f0).applyQuaternion(Q.q);/* dove deve guardare alla fine */
      giro(neck,Q.q2.copy(Q.id).slerp(Q.q,0.4).clone());
      vista(Q.f);Q.q.setFromUnitVectors(Q.f,Q.d);giro(head,Q.q.clone());
      vista(Q.f);R.giu=+giu(Q.f).toFixed(1);R.err=+ang(Q.f,Q.t).toFixed(1);R.mira=+ang(Q.f,Q.d).toFixed(2);
      R.yaw=+(Math.atan2(Q.f.x,Q.f.z)*180/Math.PI).toFixed(1);}
    for(let i=0;i<2;i++)scritto[i]=(scritto[i]||new T.Quaternion()).copy(ossa[i].quaternion);
    return R;};
  f.vista=vista;f.head=head;return f;}
/* [giro 940] homeScore/awayScore del risultato di fine partita sono GIA' dal punto di vista dell'eroe (come `won`): con isHome=false
   lo scambio rovesciava il punteggio (5-1 in trasferta letto come «SCONFITTA 1-5»). Rosso __CPM_NO_G940 = lettura di prima. */
function _ptScena940(){try{return !(typeof window!=='undefined'&&window.__CPM_NO_G940);}catch(_e){return true;}}
function _g879(){try{return !(typeof window!=='undefined'&&window.__CPM_NO_G879);}catch(_e){return true;}}
function contaSconfitta879(o){try{if(!_g879())return null;o=o||{};const p=o.player||{},r=o.result||{},cx=o.context||"career";
  if(["career","cup","euro_group","euro_ko"].indexOf(cx)<0)return null;if((p.proStatus||"u18")!=="pro")return null;
  const casa=_ptScena940()?true:r.isHome!==false,io=(casa?r.homeScore:r.awayScore)|0,lo=(casa?r.awayScore:r.homeScore)|0;
  return (lo-io>=3)?{io,lo}:null;}catch(_e){return null;}}
const TEMPI879={cap:2.4,scelta:6.0,risp:2.6,nero:0.8};/* 9,4 s senza l'attesa della scelta */
const CAP879=["Testa alta, ma stasera nessuno esce di qui a ridere.","Non cerco colpevoli. Cerco undici che si guardino in faccia.",
  "Una serata cosi' o ti spezza o ti unisce. Scegliete voi.","Questa maglia stasera pesava. La prossima la portiamo meglio.",
  "Fuori diranno di tutto. Qui dentro decidiamo noi chi siamo.","Abbiamo smesso di correre uno per l'altro. Da domani si riparte da li'."];
const PAROLE879=["Ci siamo dentro tutti. Domani si riparte, insieme.","Questa la mettiamo via e ce la ricordiamo. Nessuno molla.",
  "Guardatevi: siamo questi qui. Ci rialziamo da qui.","Ho sbagliato anch'io. La prossima la giochiamo da squadra."];
const REAZ879={parla:"I compagni annuiscono. Qualcuno si alza con te.",parlaMale:"Qualcuno guarda altrove: oggi non eri tu quello da seguire.",taci:"Lasci la parola al capitano. Te la porti dentro."};
const EFFETTO879={parla:"Intesa e morale in crescita nelle prossime settimane",parlaMale:"Intesa in calo nelle prossime settimane",taci:"Intesa un po' su, morale giu' per qualche settimana"};
/* effetto per settimana (tre settimane): piccolo come le scelte dello spogliatoio di src/18 (±3-6 in tutto) */
const SPOG879={parla:{chem:[2,2,1],mor:[1,1,0]},parlaMale:{chem:[-1,-1,0],mor:[1,0,0]},taci:{chem:[1,1,0],mor:[-1,-1,-1]}};
function esito879(scelta,d){d=d||{};if(scelta==='parla')return (d.eroeCap||(+d.voto||0)>=6)?'parla':'parlaMale';return 'taci';}/* parla bene chi ha la fascia o ha giocato almeno da 6 */
function settimana879(p){try{const s=p&&p.spog879;if(!s||!_g879())return null;const T=SPOG879[s.k];if(!T)return {dChem:0,dMor:0,next:null};
  const key=(p.season||1)*100+(p.week||1);if(s.ult===key)return null;/* gia' contata in questa settimana */const i=s.i|0;if(i>=T.chem.length)return {dChem:0,dMor:0,next:null};
  return {dChem:T.chem[i],dMor:T.mor[i],next:(i+1>=T.chem.length)?null:{...s,i:i+1,ult:key}};}catch(_e){return null;}}
function datiSconfitta879(player,rosa,d,voto,season,week){const io=String((player&&player.name)||"");let f=null;try{if(typeof fascia299==='function')f=fascia299(player,rosa||[]);}catch(_e){}
  const eroeCap=!!(player&&player.isCaptain===true)||!!(f&&f.cap===io);let cap=f?(eroeCap?f.vice:f.cap):null;
  const R=(rosa||[]).filter(x=>x&&x.name&&x.name!==io);if(!cap||cap===io||!R.some(x=>x.name===cap))cap=(R.find(x=>!/portiere/i.test(x.role||""))||R[0]||{}).name||"Il capitano";
  const ce=R.find(x=>x.name===cap)||{};const h=Math.abs(hashStr(io+"|879|"+(season||1)+"|"+(week||1)+"|"+d.io+"-"+d.lo));
  return {io:d.io,lo:d.lo,eroeCap,capNome:cap,capNum:ce.num!=null?ce.num:null,capRuolo:eroeCap?"Vice capitano":"Capitano",frase:CAP879[h%CAP879.length],parole:PAROLE879[(h>>>4)%PAROLE879.length],voto:+voto||0};}
/* [giro 882 · PO-1009 «La festa nello spogliatoio» — idea accettata da Antonio l'08/12 «Sì, in coda», completa]
   Dopo una VITTORIA GIOCATA in coppa (Coppa Nazionale, coppe europee) o in un derby di campionato, solo da professionista, la stessa
   stanza del giro 854 (Spogliatoio854 con la prop `festa`), 7,8 s: musica (AudioMgr.festa882, brano CC0 «429-b-elettronica»), i
   compagni in piedi che ballano · gavettone (secchio e acqua) al protagonista del gol decisivo · il mister che ride · lo scatto che
   finisce nel diario (voce «festa882» con una foto piccola, al massimo 4 foto tenute). Gol decisivo = il gol che ha messo avanti la tua
   squadra per sempre (il gol numero «gol avversari + 1» dei tuoi, dai MOMENTI CHIAVE della partita). Le partite simulate non passano
   da LiveMatch: nessuna scena. Sotto ?cpmtest=1 spenta salvo window.__CPM_FESTA882. Rosso window.__CPM_NO_G882 = nessuna scena,
   nessuna voce nel diario, nessuna musica (come prima). Guardiano npm run festa-882. */
function _g882(){try{return !(typeof window!=='undefined'&&window.__CPM_NO_G882);}catch(_e){return true;}}
/* [giro 887 · PO-1096 «un'animazione vera del gavettone»] Il compagno ha il secchio fra le mani dall'inizio (basso, davanti alla pancia, dietro
   il marcatore), lo SOLLEVA sopra la testa (2,0-2,95 s, schiena un poco all'indietro), lo ROVESCIA in avanti (la schiena va avanti), lo
   riabbassa vuoto e lo posa a terra quando la camera passa al mister. Le mani stanno sui fianchi del secchio con un IK a due ossa scritto
   DOPO il mixer e PRIMA della regola delle spalle (_spalle146 tiene le mani dove le mette la posa); il secchio si mette poi fra le mani VERE
   (dopo spalle e suola), quindi non vola mai via dalle mani. Il marcatore reagisce quando l'acqua lo tocca: la testa si incassa, brivido,
   poi si gira a guardare chi e' stato (clip 'look-over-shoulder' del pacchetto dei corpi), poi ride e applaude. Se il marcatore e' un compagno, tu indichi e applaudi.
   Rosso window.__CPM_NO_G887 = la festa del giro 882 com'era (secchio che compare gia' alzato, nessuna reazione). Guardiano npm run gavettone-887. */
function _g887(){try{return _g882()&&!(typeof window!=='undefined'&&window.__CPM_NO_G887);}catch(_e){return true;}}
const GAV887={sx:0.34,sz:-1.63,posa:'rohr-standing-clapping',sc:1.1,dietro:0.5,versa:0.46,su0:2.0,su1:2.95,giu0:3.75,giu1:4.35,lascia:4.85,gira:'look-over-shoulder',ride:'rohr-clapping-hands-up'};/* tempi di scena (s); sc = scala del secchio (raggio 0,19 m); dietro/versa = di quanto la presa sta dietro la testa del marcatore, alzata e mentre versa (m) */
/* [giro 930 · PO-1109 «nel gavettone il getto cade dietro la testa con l'inquadratura del gioco»] la camera del momento 1 (il gavettone) stava davanti al
   marcatore e un po' a destra: chi porta il secchio e' DIETRO di lui (asse secchio->testa quasi lungo lo sguardo), quindi la bocca del secchio stava dietro la
   testa; e soprattutto il getto era mirato alla BASE del cranio (osso head, hy+0,06) con una sfera d'urto di 0,2 m: le gocce la toccavano 10-15 cm
   DIETRO la nuca e rimbalzavano all'indietro, colando giu' dietro la spalla (misurato dalla camera disegnata: 20 gocce su 22 vicino alla testa
   dietro al cranio in profondita', quelle sulla testa tutte dietro). Ora il getto e' mirato alla CIMA del cranio, l'urto e' sul cranio vero
   (centro hy+0,11, raggio 0,13) e l'acqua si apre tutto intorno (viso e spalle davanti alla camera); la camera sale di 0,7 m sulla stessa linea
   (di lato c'e' un ballerino che copre la coppia).
   p = posizione (m), g = bersaglio: x/z assoluti, y sopra la testa del marcatore. Solo banco: window.__CPM_CAM930={p,g} per ritararla.
   Rosso window.__CPM_NO_G930 = la camera del giro 887. Guardiano npm run gavettone-930. */
function _g930(){try{return _g887()&&_g895()&&!(typeof window!=='undefined'&&window.__CPM_NO_G930);}catch(_e){return true;}}
const CAM930={p:[0.85,2.4,1.3],g:[0.15,-0.05,-1.35]};/* stessa linea del giro 887 (davanti, nessun ballerino in mezzo) ma 0,7 m piu' in alto e lo sguardo in giu': la bocca del secchio sale sopra la testa nel quadro */
const CR930={c:0.11,r:0.13,top:0.22};/* [giro 931 · PO-1128 «alzare la presa del secchio perche' si veda la colonna d'acqua»] misurato sulle ossa: col braccio tutto in alto le mani di chi porta il
   secchio arrivano a 1,97 m e la cima del cranio del marcatore sta a 1,98-2,00 m: versando, il bordo basso della bocca restava 13-21 cm SOTTO la cima e fra bocca e testa non c'era
   nemmeno una goccia. In piedi il secchio non puo' stare sopra la testa (scelta di Antonio 09/12 08:39: «Punte dei piedi e acqua lanciata»): chi porta il secchio sale sulle punte
   mentre lo alza (talloni su, la suola resta a terra) e versa con uno SLANCIO: l'acqua sale sopra la testa e ricade sulla cima del cranio.
   lift = quanto sale la caviglia (m, per 1,8 m d'altezza) · fi = la piega del piede (rad) · ap = l'apice del getto sopra l'osso head (era 0,32). Solo banco: window.__CPM_P931.
   Rosso window.__CPM_NO_G931 = il giro 930. Guardiano npm run gavettone-931. */
const _g931=()=>{try{return _g930()&&!(typeof window!=='undefined'&&window.__CPM_NO_G931);}catch(_e){return true;}};
const P931D={lift:0.075,fi:0.37,ap:0.7};const P931=()=>{try{if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&window.__CPM_P931)return Object.assign({},P931D,window.__CPM_P931);}catch(_e){}return P931D;};/* il cranio rispetto all'osso head (m): centro, raggio, cima (misurati sui vertici deformati: capelli a hy+0,23) */
const cam930=()=>{try{if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&window.__CPM_CAM930)return window.__CPM_CAM930;}catch(_e){}return CAM930;};
const mezza887=(yp)=>(_g895()&&yp!=null)?(0.13+0.04*Math.min(1,Math.max(0,(yp+0.14)/0.28)))*GAV887.sc+0.035:0.17*GAV887.sc+0.06;/* meta' distanza fra i polsi: parete del secchio ALLA QUOTA DELLA PRESA + palmo [giro 895] (prima: il bordo in alto, 0,17, anche con le mani vicino al fondo, 0,13: polsi 7-9 cm fuori dalla parete) */
/* [giro 895 · PO-1104 «la posa di chi porta il secchio» + PO-1103 «l'acqua a getto continuo»] Rosso window.__CPM_NO_G895 = la posa e le gocce del giro 893. Guardiano npm run gavettone-895. */
const _g895=()=>{try{return !(typeof window!=='undefined'&&window.__CPM_NO_G895);}catch(_e){return true;}};
const P895D={fu:0.3,lu:0.45,fg:0,lg:0.8,ag:1.9,dg:0.2};const P895=()=>{try{if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&window.__CPM_P895)return window.__CPM_P895;}catch(_e){}return P895D;};/* [giro 895] archi della presa in portate del braccio: avanti/di lato alzando (u) e riabbassando (g); solo banco: __CPM_P895 per tararli */
const presaY895=(ku,kg)=>0.04-0.16*ku+0.16*kg;/* quota della presa sull'asse del secchio (locale, prima della scala): bordo da portato, fondo da alzato */
function contaFesta882(o){try{if(!_g882())return null;o=o||{};const p=o.player||{},r=o.result||{},cx=o.context||"career";
  if((p.proStatus||"u18")!=="pro")return null;const casa=_ptScena940()?true:r.isHome!==false,io=(casa?r.homeScore:r.awayScore)|0,lo=(casa?r.awayScore:r.homeScore)|0;if(!(io>lo))return null;
  let d=null;try{if(typeof isDerby==='function'&&p.club&&o.oppId)d=isDerby(p.club.id,o.oppId)||null;}catch(_e){}
  if(cx==="cup"||cx==="euro_group"||cx==="euro_ko")return {io,lo,tipo:"coppa",coppa:cx==="cup"?"Coppa":"Coppa europea",derby:d?(d.name||"Derby"):null};
  if(cx==="career"&&d)return {io,lo,tipo:"derby",coppa:null,derby:d.name||"Derby"};return null;}catch(_e){return null;}}
const PX893=16;/* [giro 893 · PO-1102] lato della goccia del gavettone in pixel CSS (nucleo pieno ~13,6 px a 412x915) */
const _g893=()=>{try{return !(typeof window!=='undefined'&&window.__CPM_NO_G893);}catch(_e){return true;}};/* rosso: i punti piccoli del giro 882 */
const TEMPI882={gav:2.4,acqua:3.2,mister:4.9,foto:6.3,nero:7.1,fine:7.8};/* 7,8 s */
const C882={x:0,z:-1.15},SEC882={x:-0.04,z:-1.56},MIS882={x:-2.6,z:0.7},CAMM882={x:-1.5,y:1.55,z:1.9},ANELLO882=[[-2.1,-1.6],[-1.4,-0.25],[1.4,-0.25],[2.1,-1.6],[-0.8,-0.45]];/* il marcatore al centro, chi porta il secchio dietro di lui, il mister di lato */
const DANZE882=['rohr-swaying-arms','rohr-hands-up-swaying','rohr-clapping-hands-up','rohr-fist-up-cheering'];
const RISATE882=["Bagnato fradicio! Te lo sei meritato.","Il secchio stasera lo pago io!","Ragazzi, questa ve la siete guadagnata tutta.","Asciugati, campione: domani si lavora!","Non ditelo al presidente, ma stasera si fa festa!"];
/* il gol decisivo dai momenti chiave: tuoi = player_goal (tu) · goal (compagno, «Gol di X») · player_assist (compagno servito da te, «per X») */
function golDecisivo882(ev,io,lo){try{const n=(ev||[]).filter(e=>e&&(e.type==="player_goal"||e.type==="goal"||e.type==="player_assist"));if(!n.length)return null;
  const e=n[Math.min(lo|0,n.length-1)];let nome=null;if(e.type==="goal")nome=String(e.txt||"").replace(/^\s*⚽\s*Gol di\s*/i,"").trim()||null;
  else if(e.type==="player_assist"){const m=/per\s+(.+?)\s+al\s+\d+/i.exec(String(e.txt||""));nome=m?m[1].trim():null;}
  return {eroe:e.type==="player_goal",nome,min:e.min|0,quanti:n.length,coerente:n.length===(io|0)};}catch(_e){return null;}}
function datiFesta882(player,rosa,d,ev,misterNome,season,week,avv){const io=String((player&&player.name)||"");const g=golDecisivo882(ev,d.io,d.lo)||{eroe:false,nome:null,min:0};
  const R=(rosa||[]).filter(x=>x&&x.name&&x.name!==io);const low=s=>String(s||"").toLowerCase().trim();
  let marc=null;if(!g.eroe&&g.nome){const k=low(g.nome);marc=R.find(x=>low(x.name)===k)||R.find(x=>low(x.name).endsWith(" "+k))||null;}
  const marcEroe=!!g.eroe;/* un compagno che la rosa non riconosce (la cronaca dice «un compagno»): il secchio va a un compagno senza nome, mai a te */
  const h=Math.abs(hashStr(io+"|882|"+(season||1)+"|"+(week||1)+"|"+d.io+"-"+d.lo));
  const et=d.tipo==="coppa"?(d.derby?d.coppa+" · "+d.derby:d.coppa):d.derby;
  return {io:d.io,lo:d.lo,tipo:d.tipo,etichetta:et||"Vittoria",marcEroe,marcNome:marcEroe?io:(marc?marc.name:null),marcNum:marcEroe?null:(marc&&marc.num!=null?marc.num:null),marcInRosa:marcEroe||!!marc,
    minuto:g.min||null,misterNome:misterNome||"Il mister",risata:RISATE882[h%RISATE882.length],avv:avv||"",seme:h};}
function vocefesta882(p,f){const chi=f.marcEroe?"a te":f.marcNome?"a "+f.marcNome:"al marcatore";
  return {season:(p&&p.season)||1,week:(p&&p.week)||1,type:"festa882",e:"🎉",headline:"Festa nello spogliatoio",
    body:`${f.etichetta}: vittoria ${f.io}-${f.lo}${f.avv?" contro "+f.avv:""}. Gavettone ${chi} per il gol decisivo${f.minuto?" al "+f.minuto+"'":""}, e ${f.misterNome} rideva.`,...(f.foto?{foto:f.foto}:{})};}
/* le foto pesano nel salvataggio: restano solo sulle 4 feste piu' recenti (la voce resta, la foto no) */
function capFoto882(a){try{if(!Array.isArray(a))return a;let n=0;const out=a.slice();for(let i=out.length-1;i>=0;i--){const e=out[i];if(e&&e.foto){n++;if(n>4){const c={...e};delete c.foto;out[i]=c;}}}return out;}catch(_e){return a;}}
function _cognome854(n){const s=String(n||"").trim().split(/\s+/);return (s.length>1?s.slice(1).join(" "):s[0]||"").toUpperCase();}
function Spogliatoio854({club=null,avatarId=0,heroNum=10,heroName="",compagni=[],mister=null,tipo="derby",onFine=null,dopo=null,festa=null}){
  const ref=React.useRef(null);const [beat,setBeat]=React.useState(0);const fineRef=React.useRef(false);const cbRef=React.useRef(onFine);cbRef.current=onFine;
  const [scelta,setScelta]=React.useState(null);const sceltaRef=React.useRef(null);const D=_g879()?dopo:null;/* [giro 879] la scena dopo la sconfitta pesante */const F=(!D&&_g882())?festa:null;const fotoRef=React.useRef(null);const [foto882,setFoto882]=React.useState(null);/* [giro 882] la festa dopo la vittoria in coppa o nel derby */
  const stile=(mister&&mister.style)||"Bilanciato",frase=fraseMister854(stile,tipo),nomeMister=(mister&&mister.name)||"Il mister";
  const finisci=React.useCallback((come)=>{if(fineRef.current)return;fineRef.current=true;try{const w=window.__CPM_G854;if(w)w.fine={come,t:+((performance.now()-(w.t0||performance.now()))/1000).toFixed(2),pn:performance.now()};}catch(_e){}
    try{if(F)AudioMgr.festa882(false);}catch(_e){}try{if(cbRef.current)cbRef.current(come,sceltaRef.current||'taci',fotoRef.current);}catch(_e){}},[]);/* [giro 882] + la foto della festa *//* [giro 879] la scelta (Salta = silenzio) */
  const scegli879=(k)=>{if(sceltaRef.current||fineRef.current)return;sceltaRef.current=k;setScelta(k);try{const g=window.__CPM_G854;if(g){g.scelta=k;g.esito=esito879(k,D);g.tScelta=g.tScena;}}catch(_e){}};
  React.useEffect(()=>{
    const host=ref.current;const G={tipo,dopo:!!D,festa:!!F,stile,frase,pronta:false,corpi:0,figurine:0,maglie:[],targhe:[],beat:0,t0:performance.now(),tScena:0,eroe:[],piedi:{max:0,n:0},spalle:0,ceduti:0,errore:null,fine:null};
    try{window.__CPM_G854=G;}catch(_e){}
    if(F){try{AudioMgr.festa882(true);G.musica=true;}catch(_e){G.musica=false;}}/* [giro 882] la musica della festa (si spegne a fine scena o all'uscita) */
    let alive=true,raf=0,tPronta=-1;const tAvvio=performance.now();const c858=_g858(),TT=D?TEMPI879:F?TEMPI882:(c858?TEMPI858:TEMPI854);/* [giro 858] *//* [giro 879] */
    const ritmo=()=>{/* la cronologia: avanza anche senza 3D (WebGL assente: si resta sul fondo con la frase) */
      const now=performance.now();if(tPronta<0&&(G.pronta||now-tAvvio>5000))tPronta=now;let s=tPronta<0?-1:(now-tPronta)/1000;
      try{if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&window.__CPM_FERMA854!=null&&s>+window.__CPM_FERMA854){s=+window.__CPM_FERMA854;tPronta=now-s*1000;}}catch(_e){}/* solo banco: la cronologia ferma a un secondo dato (foto) */G.tScena=+s.toFixed(2);
      if(D){/* [giro 879] 0 stanza · 1 il capitano parla · 2 la scelta (la cronologia aspetta) · 3 la risposta · 4 il nero */
        if(s>=TT.scelta&&!sceltaRef.current){s=TT.scelta;tPronta=now-s*1000;G.tScena=+s.toFixed(2);}
        const b=s<0?0:s<TT.cap?0:s<TT.scelta?1:!sceltaRef.current?2:s<TT.scelta+TT.risp?3:4;if(b!==G.beat){G.beat=b;setBeat(b);}
        if(sceltaRef.current&&s>=TT.scelta+TT.risp+TT.nero){if(!G.fineS)G.fineS=G.tScena;finisci('fine');}return s;}
      if(F){/* [giro 882] 0 si balla · 1 il gavettone · 2 il mister ride · 3 la foto · 4 il nero */const b=s<0?0:s<TT.gav?0:s<TT.mister?1:s<TT.foto?2:s<TT.nero?3:4;if(!G.beats)G.beats=[0];if(b!==G.beat){G.beat=b;G.beats.push(b);setBeat(b);}/* testimone: la sequenza dei momenti (una sonda lenta non perde i brevi) */
        if(s>=TT.fine){if(!G.fineS)G.fineS=G.tScena;finisci('fine');}return s;}
      const b=s<0?0:s<TT.mister?0:s<TT.eroe?1:s<TT.cammina?2:s<TT.uscita?3:4;/* [giro 858] 3 = la camminata al tunnel, 4 = il nero */if(b!==G.beat){G.beat=b;setBeat(b);}
      if(s>=TT.fine){if(!G.fineS)G.fineS=G.tScena;finisci('fine');}return s;};
    const T=(typeof THREE!=='undefined')?THREE:null;let renderer=null;
    if(T&&host){try{renderer=new T.WebGLRenderer({antialias:true,alpha:false});}catch(_e){renderer=null;G.errore='webgl';}}
    if(!T||!renderer){const iv=setInterval(()=>{if(!alive)return;ritmo();},120);return()=>{alive=false;clearInterval(iv);};}
    const W=()=>host.clientWidth||360,H=()=>host.clientHeight||640;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.setSize(W(),H());renderer.setClearColor(0x0b0d12,1);
    host.appendChild(renderer.domElement);renderer.domElement.style.cssText="position:absolute;inset:0;width:100%;height:100%;";
    const scene=new T.Scene();scene.fog=new T.Fog(0x0b0d12,9,22);
    if(typeof sviluppoColore178==='function')sviluppoColore178(renderer,scene,{luce:1,nome:'spogliatoio854'});
    const fovV=()=>{const a=W()/H();return a<1?Math.min(78,2*Math.atan(Math.tan(32*Math.PI/180)/a)*180/Math.PI):46;};/* in verticale si tiene la larghezza del quadro (64 gradi orizzontali), non l'altezza */
    const cam=new T.PerspectiveCamera(fovV(),W()/H(),0.1,60);
    const seme=Math.abs(hashStr(String((club&&club.id)||"x")+"|s854|"+tipo));const R=n=>(((Math.imul((seme+Math.imul(n,2654435761))>>>0,1664525)+1013904223)>>>0)/4294967296);
    const homeHex=(club&&club.c)||"#6c1f2e",awayHex=(club&&club.c2)||"#f5f5f5";
    const tela=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"));const t=new T.CanvasTexture(c);t.anisotropy=4;return t;};
    /* ── la stanza: pavimento a piastrelle, pareti, soffitto con le plafoniere ── */
    {const tp=tela(256,256,g=>{g.fillStyle="#3b4250";g.fillRect(0,0,256,256);for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=((i+j)%2)?"#454d5c":"#3f4655";g.fillRect(i*64+1,j*64+1,62,62);}});tp.wrapS=tp.wrapT=T.RepeatWrapping;tp.repeat.set(6,4);
      const pav=new T.Mesh(new T.PlaneGeometry(12,8),new T.MeshStandardMaterial({map:tp,roughness:0.55,metalness:0.05}));pav.rotation.x=-Math.PI/2;scene.add(pav);
      const mP=new T.MeshStandardMaterial({color:0x9aa2ae,roughness:0.9}),mS=new T.MeshStandardMaterial({color:0x4a515c,roughness:0.9});
      const muro=(w,h,x,z,ry,m)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),m||mP);o.position.set(x,h/2,z);o.rotation.y=ry;scene.add(o);return o;};
      muro(12,3.1,0,-3.3,0);muro(8,3.1,-5.8,0,Math.PI/2);muro(8,3.1,5.8,0,-Math.PI/2);muro(12,3.1,0,3.6,Math.PI);
      const fascia=new T.Mesh(new T.BoxGeometry(12,0.5,0.04),new T.MeshStandardMaterial({color:new T.Color(homeHex),roughness:0.7}));fascia.position.set(0,2.75,-3.27);scene.add(fascia);/* la fascia del colore del club sopra gli armadietti */
      const sof=new T.Mesh(new T.PlaneGeometry(12,8),mS);sof.rotation.x=Math.PI/2;sof.position.y=3.1;scene.add(sof);
      const mL=new T.MeshBasicMaterial({color:0xfff3dc});[-3.2,0,3.2].forEach(x=>{const l=new T.Mesh(new T.BoxGeometry(1.6,0.04,0.22),mL);l.position.set(x,3.07,-0.6);scene.add(l);});
      /* la lavagna tattica e la porta verso il tunnel, sul muro davanti alla panca (lo sfondo del mister) */
      const lav=new T.Mesh(new T.PlaneGeometry(2.4,1.4),new T.MeshStandardMaterial({roughness:0.6,map:tela(480,280,g=>{g.fillStyle="#f4f5f2";g.fillRect(0,0,480,280);g.strokeStyle="#2e6b3a";g.lineWidth=4;g.strokeRect(20,20,440,240);g.beginPath();g.moveTo(240,20);g.lineTo(240,260);g.stroke();g.beginPath();g.arc(240,140,36,0,Math.PI*2);g.stroke();
        g.strokeRect(20,80,56,120);g.strokeRect(404,80,56,120);g.fillStyle="#1f4fbf";[[120,70],[120,210],[180,140],[300,100],[300,180],[360,140]].forEach(p=>{g.beginPath();g.arc(p[0],p[1],9,0,Math.PI*2);g.fill();});
        g.strokeStyle="#c0392b";g.lineWidth=3;g.beginPath();g.moveTo(180,140);g.quadraticCurveTo(260,90,330,110);g.stroke();})}));lav.position.set(-1.4,1.65,3.58);lav.rotation.y=Math.PI;scene.add(lav);
      const porta=new T.Mesh(new T.PlaneGeometry(1.2,2.2),new T.MeshStandardMaterial({color:0x252a33,roughness:0.6}));porta.position.set(3.4,1.1,3.58);porta.rotation.y=Math.PI;scene.add(porta);
      const ins=new T.Mesh(new T.PlaneGeometry(1.0,0.26),new T.MeshBasicMaterial({map:tela(256,64,g=>{g.fillStyle="#13361f";g.fillRect(0,0,256,64);g.fillStyle="#e9fff0";g.font="900 34px 'Barlow Condensed',Arial,sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText("TUNNEL ▸",128,34);})}));ins.position.set(3.4,2.42,3.57);ins.rotation.y=Math.PI;scene.add(ins);}
    /* ── armadietti, targhe e maglie appese: undici posti, uno per titolare (nove sul muro di fondo, due sul fianco) ── */
    const posti=[];for(let i=0;i<9;i++)posti.push({x:-4.4+i*1.1,z:-3.0,ry:0});posti.push({x:-5.5,z:-1.2,ry:Math.PI/2},{x:-5.5,z:-0.1,ry:Math.PI/2});
    const SEDE=[2,3,4,5,6,7];/* i posti con qualcuno seduto davanti: l'eroe al 5 (x 0) */const P_EROE=5;
    const titolari=[];{const cg=(compagni||[]).filter(c=>c&&c.name&&c.name!==heroName&&!(D&&c.name===D.capNome)).slice(0,10);/* [giro 879] il capitano sta in piedi al centro, non sulla panca */let k=0;for(let i=0;i<11;i++){if(i===P_EROE)titolari.push({name:heroName||"",num:heroNum||10,eroe:true});else titolari.push(cg[k++]||{name:"",num:null});}}
    const mLeg=new T.MeshStandardMaterial({color:0x7a5534,roughness:0.75}),mDen=new T.MeshStandardMaterial({color:0x3a2a1c,roughness:0.85}),mGan=new T.MeshStandardMaterial({color:0x9aa0a8,roughness:0.3,metalness:0.8});
    const maglia=(num,nome)=>tela(256,300,g=>{const c=homeHex,c2=awayHex;g.clearRect(0,0,256,300);g.fillStyle=c;g.beginPath();
      g.moveTo(78,20);g.lineTo(178,20);g.lineTo(250,62);g.lineTo(226,118);g.lineTo(198,104);g.lineTo(198,292);g.lineTo(58,292);g.lineTo(58,104);g.lineTo(30,118);g.lineTo(6,62);g.closePath();g.fill();
      g.fillStyle=c2;g.fillRect(58,284,140,8);g.beginPath();g.ellipse(128,22,26,10,0,0,Math.PI);g.fill();
      g.textAlign="center";g.textBaseline="middle";g.lineWidth=5;g.strokeStyle="rgba(0,0,0,0.35)";g.fillStyle=c2;
      g.font="800 26px 'Barlow Condensed',Arial,sans-serif";const cn=_cognome854(nome).slice(0,12);if(cn){g.strokeText(cn,128,74,130);g.fillText(cn,128,74,130);}
      if(num!=null){g.font="900 118px 'Barlow Condensed',Arial,sans-serif";g.strokeText(String(num),128,176);g.fillText(String(num),128,176);}});
    posti.forEach((p,i)=>{const gr=new T.Group();gr.position.set(p.x,0,p.z);gr.rotation.y=p.ry;scene.add(gr);
      const fondo=new T.Mesh(new T.BoxGeometry(1.04,2.1,0.05),mDen);fondo.position.set(0,1.05,-0.24);gr.add(fondo);
      [-0.51,0.51].forEach(x=>{const s=new T.Mesh(new T.BoxGeometry(0.04,2.1,0.5),mLeg);s.position.set(x,1.05,0);gr.add(s);});
      const tet=new T.Mesh(new T.BoxGeometry(1.06,0.05,0.5),mLeg);tet.position.set(0,2.1,0);gr.add(tet);const rip=new T.Mesh(new T.BoxGeometry(1.0,0.03,0.46),mLeg);rip.position.set(0,1.78,0);gr.add(rip);
      const gan=new T.Mesh(new T.CylinderGeometry(0.012,0.012,0.5,6),mGan);gan.rotation.z=Math.PI/2;gan.position.set(0,1.66,-0.05);gr.add(gan);
      const ti=titolari[i]||{},cn=_cognome854(ti.name);
      const targa=new T.Mesh(new T.PlaneGeometry(0.9,0.2),new T.MeshBasicMaterial({map:tela(256,56,g=>{g.fillStyle="#16181d";g.fillRect(0,0,256,56);g.fillStyle=homeHex;g.fillRect(0,0,52,56);g.fillStyle="#fff";g.font="900 30px 'Barlow Condensed',Arial,sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(ti.num!=null?String(ti.num):"",26,30);g.textAlign="left";g.fillStyle="#eceef2";g.font="700 26px 'Barlow Condensed',Arial,sans-serif";g.fillText(cn.slice(0,13),62,30,186);})}));
      targa.position.set(0,2.27,0.26);gr.add(targa);G.targhe.push((ti.num!=null?ti.num+" ":"")+cn);
      if(SEDE.indexOf(i)<0&&ti.name!==undefined){/* il titolare non e' in quadro: la sua maglia e' appesa, girata col numero */
        const m=new T.Mesh(new T.PlaneGeometry(0.64,0.75),new T.MeshStandardMaterial({map:maglia(ti.num,ti.name),transparent:true,alphaTest:0.5,roughness:0.85,side:T.DoubleSide}));m.position.set(0,1.27,-0.02);m.rotation.x=0.03;gr.add(m);
        G.maglie.push({num:ti.num,nome:cn});}
      /* scarpini e borsa a terra davanti all'armadietto: piccoli, scuri */
      const bo=new T.Mesh(new T.BoxGeometry(0.42,0.2,0.24),new T.MeshStandardMaterial({color:0x1b1e25,roughness:0.9}));bo.position.set((R(300+i)-0.5)*0.4,0.1,0.05);gr.add(bo);});
    /* ── la panca davanti al muro di fondo e quella sul fianco ── */
    const panca=(w,x,z,ry)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);const p=new T.Mesh(new T.BoxGeometry(w,0.06,0.42),mLeg);p.position.y=0.42;g.add(p);for(let k=-1;k<=1;k+=2){const l=new T.Mesh(new T.BoxGeometry(0.06,0.4,0.36),mDen);l.position.set(k*(w/2-0.2),0.2,0);g.add(l);}};
    panca(9.6,0,-2.35,0);panca(2.6,-5.1,-0.6,Math.PI/2);
    /* ── luci: plafoniere calde, un riempimento freddo dalla porta ── */
    scene.add(new T.AmbientLight(0xbfc6d6,0.42));scene.add(new T.HemisphereLight(0xfff2de,0x30343c,0.35));
    [-3.2,0,3.2].forEach(x=>{const l=new T.PointLight(0xffe9c8,0.75,9,1.6);l.position.set(x,2.85,-0.6);scene.add(l);});
    const kk=new T.DirectionalLight(0xffffff,0.35);kk.position.set(1.5,3,4);scene.add(kk);
    const fr=new T.PointLight(0xffe6cc,0.9,12,1.2);fr.position.set(0,1.5,2.6);scene.add(fr);/* riempimento basso dal muro della lavagna: le plafoniere da sole lasciavano al buio i visi chini (misurato col testimone 240) */
    /* ombre morbide sotto i corpi (niente shadow map) */
    const shT=tela(64,64,g=>{const s=g.createRadialGradient(32,32,4,32,32,30);s.addColorStop(0,'rgba(0,0,0,0.5)');s.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=s;g.fillRect(0,0,64,64);});
    const ombra=(x,z)=>{const m=new T.Mesh(new T.PlaneGeometry(0.9,0.7),new T.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,0.012,z);scene.add(m);return m;};
    /* ── i corpi ── */
    const uomini=[];let clipDi=()=>null;const S={};
    const ce431=(typeof corpoEroe431==='function')?corpoEroe431(avatarId):{height:1.86,girth:1};
    const K=(typeof kitCG489==='function')?kitCG489(new Map()):null;
    const kitCasa=(typeof buildKit==='function')?buildKit(homeHex):{shirt:homeHex,shorts:awayHex,socks:homeHex,shoes:'#141418'};
    {const pt=(club&&typeof kitPatternFor==='function'&&kitPatternFor(club))||null;if(pt){kitCasa.pattern=pt;kitCasa.c2=awayHex;}}
    const kitMi={shirt:'#232a35',shorts:'#171b22',socks:'#12141a',shoes:'#0b0b0d',pattern:'solid'};
    const suona=(u,nome,o)=>{o=o||{};const c=clipDi(nome);if(!c||!u)return null;const a=u.mx.clipAction(c);a.reset();a.setLoop(o.una?T.LoopOnce:T.LoopRepeat,o.una?1:Infinity);a.clampWhenFinished=!!o.una;a.timeScale=o.vel||1;
      if(u.cur&&u.cur!==a)a.crossFadeFrom(u.cur,o.sfuma==null?0.25:o.sfuma,false);a.play();if(o.t!=null)a.time=o.t;a.paused=!!o.ferma;u.cur=a;u.base=null;return a;};
    const URL854='./assets/cgtrader-review-lod1-kit-adapter.glb';
    const _pr=(typeof loadGLB==='function'&&typeof corpoCG23==='function'&&window.__CPM_GLB!==false)?loadGLB(URL854):Promise.resolve(null);
    if(typeof copri233==='function')try{copri233(host,[URL854],_pr,'spogliatoio854');}catch(_e){}
    const _prR=(typeof loadGLB==='function'&&window.__CPM_GLB!==false)?loadGLB('./assets/cgtrader-clip-rohr.glb').catch(()=>null):Promise.resolve(null);
    const _prP=Promise.resolve(null);
    Promise.all([_pr,(typeof voltiPronti225==='function')?voltiPronti225(4000):null,_prR,_prP]).then(([pkg,_v,rohr,po])=>{if(!alive)return;if(!pkg){G.errore=G.errore||'corpi';return;}
      clipDi=(n)=>(pkg.animations||[]).find(c=>c&&c.name===n)||(rohr&&(rohr.animations||[]).find(c=>c&&c.name===n))||(po&&(po.animations||[]).find(c=>c&&c.name===n))||null;
      const fai=(o)=>{const mi=!!o.mister;const f412=(!o.eroe&&!mi&&o.nome&&typeof corpoFigurina489==='function')?corpoFigurina489(o.nome):null;
        const alt=o.eroe?Math.min(1.95,ce431.height||1.86):(f412?f412.h:1.8);const kit=mi?kitMi:kitCasa;
        const av=corpoCG23(pkg,{shirt:kit.shirt,shorts:kit.shorts,socks:kit.socks,altezza:alt});if(!av)return null;
        try{if(K)K._applyHyperKit(av,kit,null,mi?undefined:(o.num!=null?o.num:undefined));}catch(_e){}
        if(mi){try{if(K&&K._vesti573)K._vesti573(av,(typeof abitoMister==='function')?abitoMister('giacca'):'giacca',kitCasa);}catch(_e){}}/* [mister in tuta 09/12] *//* il mister del giorno di partita in giacca, come in panchina (giro 573) */
        const ap=(typeof appearanceFromSeed==='function')?appearanceFromSeed(hashStr(mi?('mister/'+_slugVolto(o.nome||'mister')):('giocatore/'+_slugVolto(o.nome||('s854_'+o.slot))))):null;
        try{cgCorporatura(av,{girth:o.eroe?ce431.girth:(f412?f412.girth:(ap&&ap.girth)||1)});}catch(_e){}
        const fg=(typeof figurina240==='function')?figurina240(av,o.eroe?(o.nome||'eroe'):o.nome,'spogliatoio',o.eroe?'eroe':(mi?'mister':'compagno'),mi?'mister':undefined):null;
        if(fg)G.figurine++;else{try{if(ap)cgCapelli142(av,ap);}catch(_e){}}
        if(mi&&av.userData.chi240)av.userData.chi240.tipo='mister';
        av.position.set(o.x,0,o.z);av.rotation.y=o.ry||0;scene.add(av);
        const B={};av.traverse(x=>{if(x.isBone&&/^(foot_[lr]|pelvis|spine_01|neck_01|head|hand_[lr])$/.test(x.name))B[x.name]=x;});/* [giro 882] + le mani (il secchio) */
        const u={av,mx:new T.AnimationMixer(av),cur:null,om:ombra(o.x,o.z+0.15),o,B,alt,suola:0.126*alt/1.8,base:null,chino:o.chino||0};uomini.push(u);return u;};
      const fes882=()=>{/* [giro 882] tutti in piedi: il marcatore al centro, i compagni intorno che ballano, chi porta il secchio dietro di lui */
        const cg=(compagni||[]).filter(c=>c&&c.name&&c.name!==heroName&&!(!F.marcEroe&&c.name===F.marcNome));const ry=(x,z)=>Math.atan2(C882.x-x,C882.z-z);
        const balla=(u,i)=>{if(u)suona(u,DANZE882[i%DANZE882.length],{t:R(530+i)*2,vel:0.85+R(540+i)*0.3,sfuma:0});};
        if(F.marcEroe){S.eroe=fai({eroe:true,slot:P_EROE,nome:heroName||null,num:heroNum||10,x:C882.x,z:C882.z,ry:0});S.marc=S.eroe;}
        else{S.marc=fai({slot:88,nome:F.marcNome||null,num:F.marcNum,x:C882.x,z:C882.z,ry:0});S.eroe=fai({eroe:true,slot:P_EROE,nome:heroName||null,num:heroNum||10,x:ANELLO882[4][0],z:ANELLO882[4][1],ry:ry(ANELLO882[4][0],ANELLO882[4][1])});balla(S.eroe,1);}
        if(S.marc)suona(S.marc,'rohr-fist-up-cheering',{t:R(550)*1.5,vel:0.9,sfuma:0});
        const nb=F.marcEroe?5:4;let k=0;S.ballano=[];for(let i=0;i<nb;i++){const c=cg[k++];if(!c)break;const pz=ANELLO882[i];const u=fai({slot:i,nome:c.name,num:c.num,x:pz[0],z:pz[1],ry:ry(pz[0],pz[1])});if(u){balla(u,i);S.ballano.push(u);}}
        {const c=cg[k++]||{name:"",num:null};const g7=_g887();S.secchio=fai({slot:99,nome:c.name||null,num:c.num,x:g7?GAV887.sx:SEC882.x,z:g7?GAV887.sz:SEC882.z,ry:g7?Math.atan2(C882.x-GAV887.sx,C882.z-GAV887.sz):0});/* [giro 887] dietro e di lato: la camera lo vede alzare il secchio */if(g7){if(S.secchio)suona(S.secchio,GAV887.posa,{t:R(560)*2,vel:0.55,sfuma:0});}/* gambe ferme (la clip 'idle' fa un passo); le braccia le scrive l'IK */else balla(S.secchio,2);}/* [giro 887] il secchio fra le mani da subito: fermo, non balla */
        for(const u of uomini)u.casa={x:u.av.position.x,z:u.av.position.z};
        /* il secchio (plastica azzurra con manico) e l'acqua (punti che cadono) */
        const sg=new T.Group();const mS=new T.MeshStandardMaterial({color:0x2f7fd1,roughness:0.45,metalness:0.05,side:T.DoubleSide});
        const corpo=new T.Mesh(new T.CylinderGeometry(0.17,0.13,0.28,18,1,true),mS);sg.add(corpo);const fon=new T.Mesh(new T.CircleGeometry(0.13,18),mS);fon.rotation.x=Math.PI/2;fon.position.y=-0.14;sg.add(fon);
        const man=new T.Mesh(new T.TorusGeometry(0.16,0.008,6,20,Math.PI),new T.MeshStandardMaterial({color:0xd8dde4,metalness:0.6,roughness:0.3}));man.position.y=0.14;sg.add(man);
        sg.scale.setScalar(_g887()?GAV887.sc:1.6);sg.visible=false;scene.add(sg);S.sg=sg;/* [giro 887] 1,3: le mani sui fianchi del secchio *//* un secchio grande: le mani della clip stanno a ~0,8 m, lo tengono per i fianchi */
        const N=170,pos=new Float32Array(N*3),vel=new Float32Array(N*3);for(let i=0;i<N;i++){pos[3*i+1]=-10;}
        let geo=null,pts=null,im=null;if(_g893()){/* [giro 893 · PO-1102] le gocce in UN InstancedMesh di quadratini rivolti alla camera, larghi PX893 pixel di schermo (gocce893): sul telefono si vedono */
          const tg=tela(32,32,g=>{const r=g.createRadialGradient(16,16,1,16,16,15);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(0.45,'rgba(205,234,255,1)');r.addColorStop(0.78,'rgba(95,165,228,0.95)');r.addColorStop(0.9,'rgba(95,165,228,0.5)');r.addColorStop(1,'rgba(95,165,228,0)');g.fillStyle=r;g.fillRect(0,0,32,32);});/* nucleo chiaro e bordo azzurro: si legge anche sulle maglie bianche */
          im=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tg,transparent:true,depthWrite:false}),N);im.count=0;im.frustumCulled=false;im.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(im);}
        else{geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));
        pts=new T.Points(geo,new T.PointsMaterial({color:0xd4ecff,size:0.075,sizeAttenuation:true,transparent:true,opacity:0.9,depthWrite:false,map:tela(32,32,g=>{const r=g.createRadialGradient(16,16,1,16,16,15);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(0.6,'rgba(220,240,255,0.8)');r.addColorStop(1,'rgba(220,240,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32);})})/* gocce tonde, non quadrati */);pts.frustumCulled=false;scene.add(pts);}/* rosso __CPM_NO_G893: i punti del giro 882 */
        const poz=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshStandardMaterial({color:0x9cc6e6,roughness:0.08,metalness:0.2,transparent:true,opacity:0.35,depthWrite:false}));poz.rotation.x=-Math.PI/2;poz.position.set(C882.x,0.008,C882.z+0.1);poz.scale.setScalar(0.001);scene.add(poz);
        S.acqua={N,pos,vel,geo,pts,im,poz,nate:0};G.gav={secchio:false,maniD:null,sopraTesta:null,gocce:0,sullaTesta:0,pozza:0,ride:0,deriva:0};
        if(_g887())G.gav887={visDa:null,presa:0,presaN:0,yBasso:null,yAlto:null,ang:0,inclin:{dietro:0,avanti:0},reazT:null,reazClip:null,testaPrima:null,testaMin:null,brivido:0,rideT:null,posato:false,yTerra:null,eroeIndica:false,campioni:[]};};
      if(F)fes882();else{
      SEDE.forEach((i,k)=>{const p=posti[i],ti=titolari[i];if(i===P_EROE)return;const chino=(D||k===1||k===4)?0.62:0;const ch858=c858?0.7:0.6;/* due compagni chini sugli scarpini *//* [giro 879] dopo la sconfitta tutti a testa bassa */
        const u=fai({slot:i,nome:ti.name||null,num:ti.num,x:p.x,z:-2.32,ry:(R(400+i)-0.5)*0.3,chino:chino?ch858:0});
        if(u)suona(u,'sit-to-stand',{t:(chino&&!c858)?chino:0.02+R(410+i)*0.1,ferma:true,una:true,sfuma:0});});
      S.eroe=fai({eroe:true,slot:P_EROE,nome:heroName||null,num:heroNum||10,x:posti[P_EROE].x,z:-2.32,ry:0,chino:D?0.7:0});if(S.eroe)suona(S.eroe,'sit-to-stand',{t:0.02,ferma:true,una:true,sfuma:0});}
      if(D){S.cap=fai({slot:66,nome:D.capNome||null,num:D.capNum,x:-1.6,z:0.6,ry:Math.atan2(0+1.6,-2.32-0.6)});if(S.cap)suona(S.cap,'idle',{t:R(510)*6,vel:0.6,sfuma:0});}/* [giro 879] il capitano in piedi al centro, in divisa */
      else S.mister=fai({mister:true,slot:77,nome:nomeMister,x:-1.6,z:0.6,ry:Math.atan2(0+1.6,-2.32-0.6)});if(S.mister)suona(S.mister,'idle',{t:R(500)*6,vel:0.7,sfuma:0});
      if(F&&S.mister){/* [giro 882] il mister davanti al gruppo, di lato: applaude, poi ride */const m=S.mister.av;m.position.set(MIS882.x,0,MIS882.z);m.rotation.y=(Math.atan2(C882.x-MIS882.x,C882.z-MIS882.z)+Math.atan2(CAMM882.x-MIS882.x,CAMM882.z-MIS882.z))/2;/* guarda fra il gruppo e la camera: il viso resta in quadro */S.mister.casa={x:MIS882.x,z:MIS882.z};suona(S.mister,'rohr-standing-clapping',{t:R(520)*2,vel:0.9,sfuma:0});}
      for(const u of uomini)u.mx.update(0);
      G.corpi=uomini.length;G.pronta=true;try{if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST)window.__CPM_G854_DBG={uomini,S,scene,cam,renderer};}catch(_e){}
    }).catch(e=>{G.errore='caricamento: '+String(e&&e.message||e).slice(0,80);});
    /* la suola a terra (giro 366: il bacino della clip e' inchiodato, seduti salgono i piedi) */
    const _v=new T.Vector3();
    const terra=(u)=>{const fl=u.B.foot_l,fr=u.B.foot_r;if(!fl||!fr)return;u.av.updateMatrixWorld(true);const y=Math.min(fl.getWorldPosition(_v).y,fr.getWorldPosition(_v).y);const d=u.suola+(u.punte931||0)-y;/* [giro 931] sulle punte la caviglia sta piu' in alto */u.av.position.y+=d;
      const tn=performance.now();if(u.nT>3&&u.tT){const v=Math.abs(d)/Math.max(0.016,(tn-u.tT)/1000);if(v>G.piedi.max)G.piedi.max=+v.toFixed(2);if(v>1.5)G.piedi.n++;}u.nT=(u.nT|0)+1;u.tT=tn;};/* testimone: velocita' della correzione (m/s d'orologio, mai per fotogramma: velocita' x intervallo); oltre 1,5 m/s il corpo salterebbe */
    /* [giro 882] un fotogramma della festa: secchio alzato e rovesciato, acqua che cade sul marcatore, mister che ride, corpi inchiodati al loro punto */
    const _m893=new T.Matrix4(),_p893=new T.Vector3(),_s893=new T.Vector3(),_d893=new T.Vector3(),_c893=new T.Vector3(),_r893=new T.Vector3();/* [giro 893] riusati a ogni fotogramma */
    const _q895=new T.Quaternion(),_qz895=new T.Quaternion(),_z895=new T.Vector3(0,0,1),_u895=new T.Vector3(),_y895=new T.Vector3(),_e895=new T.Vector3(),TR895=0.16;let _sc895=null,_bx895=null,_iv895=null;/* [giro 895] riusati; TR895 = la scia di ogni goccia in secondi di volo */
    const _w882=new T.Vector3(),_w882b=new T.Vector3(),_q882=new T.Quaternion(),_qp882=new T.Quaternion(),_ax882=new T.Vector3();const sm882=(x)=>{const k=Math.min(1,Math.max(0,x));return k*k*(3-2*k);};
    /* [giro 887] il gavettone vero: IK delle braccia, schiena, secchio fra le mani vere, reazione del marcatore */
    const _a887={S:new T.Vector3(),E:new T.Vector3(),H:new T.Vector3(),D:new T.Vector3(),P:new T.Vector3(),t:new T.Vector3(),e2:new T.Vector3(),n:new T.Vector3(),
      x:new T.Vector3(),y:new T.Vector3(),z:new T.Vector3(),q:new T.Quaternion(),iv:new T.Quaternion(),pw:new T.Quaternion(),uw:new T.Quaternion(),lw:new T.Quaternion(),hq:new T.Quaternion(),m:new T.Matrix4(),tg:{l:new T.Vector3(),r:new T.Vector3()},h0:{l:new T.Vector3(),r:new T.Vector3()}};
    const curva887=(s)=>{const g=GAV887;/* a = quota della presa sulla spalla, b = avanti, in portate del braccio; ang = rovesciamento; w = peso della presa */
      const ku=sm882((s-g.su0)/(g.su1-g.su0)),kt=sm882((s-(TT.acqua-0.22))/0.5),kg=sm882((s-g.giu0)/(g.giu1-g.giu0));
      const ang=1.65*kt+(_g895()?P895().ag:1.0)*kg,w=1-sm882((s-g.lascia)/0.35);
      const lean=-0.12*ku*(1-kt)+0.1*kt*(1-kg)+0.06*kg*(1-sm882((s-g.lascia)/0.35));return {ang,w,lean,ku,kt,kg};};
    const piega887=(bone,ry,ang,su)=>{if(!bone||!bone.parent)return;const A=_a887,g5=_g895(),ud=bone.userData;
      /* [giro 895] un osso che la clip NON anima (spine_03: le clip rohr animano solo spine_01/02, collo e testa) il mixer non lo riscrive: la piega si
         sommava a ogni fotogramma (misurato a tempo di scena fermo: base del collo 1,65 -> 1,38 m in 10 s, petto 40 gradi all'indietro; su un telefono a
         60 fps il busto girava su se stesso). Se l'osso ha ancora il valore scritto qui, si riparte dal suo valore di prima: la piega e' assoluta. */
      if(g5&&ud.f895&&bone.quaternion.equals(ud.q895n))bone.quaternion.copy(ud.q895o);if(g5)ud.f895=false;
      if(!ang)return;if(su)A.t.set(0,1,0);else A.t.set(Math.cos(ry),0,-Math.sin(ry));bone.parent.updateWorldMatrix(true,false);bone.parent.getWorldQuaternion(A.pw);A.q.setFromAxisAngle(A.t,ang);
      if(g5){(ud.q895o||(ud.q895o=new T.Quaternion())).copy(bone.quaternion);A.iv.copy(A.pw).invert();bone.quaternion.premultiply(A.pw).premultiply(A.q).premultiply(A.iv);(ud.q895n||(ud.q895n=new T.Quaternion())).copy(bone.quaternion);ud.f895=true;}
      else{const inv=A.pw.clone().invert();bone.quaternion.premultiply(A.pw).premultiply(A.q).premultiply(inv);}bone.updateMatrixWorld(true);};
    const ik887=(U,F,Hd,tg,pole)=>{const A=_a887;if(!U||!F||!Hd||!U.parent||!F.parent||!Hd.parent)return 9;
      U.getWorldPosition(A.S);F.getWorldPosition(A.E);Hd.getWorldPosition(A.H);Hd.getWorldQuaternion(A.hq);const a1=A.E.distanceTo(A.S),b1=A.H.distanceTo(A.E);if(a1<1e-5||b1<1e-5)return 9;
      A.D.subVectors(tg,A.S);let dl=A.D.length();if(dl<1e-5)return 9;A.D.multiplyScalar(1/dl);const dc=Math.max(Math.abs(a1-b1)+1e-4,Math.min(a1+b1-1e-4,dl));
      A.P.copy(pole).addScaledVector(A.D,-pole.dot(A.D));if(A.P.lengthSq()<1e-8)return 9;A.P.normalize();
      const ca=Math.max(-1,Math.min(1,(a1*a1+dc*dc-b1*b1)/(2*a1*dc))),sa=Math.sqrt(Math.max(0,1-ca*ca));
      A.t.copy(A.D).multiplyScalar(ca*a1).addScaledVector(A.P,sa*a1);/* gomito nuovo, relativo alla spalla */
      A.e2.subVectors(A.E,A.S).normalize();A.q.setFromUnitVectors(A.e2,A.n.copy(A.t).normalize());U.getWorldQuaternion(A.uw);U.parent.getWorldQuaternion(A.pw);U.quaternion.copy(A.pw.invert().multiply(A.q).multiply(A.uw));U.updateMatrixWorld(true);
      F.getWorldPosition(A.E);Hd.getWorldPosition(A.H);A.e2.subVectors(A.H,A.E);A.n.copy(A.S).addScaledVector(A.D,dc).sub(A.E);
      if(A.e2.lengthSq()>1e-10&&A.n.lengthSq()>1e-10){A.q.setFromUnitVectors(A.e2.normalize(),A.n.normalize());F.getWorldQuaternion(A.lw);F.parent.getWorldQuaternion(A.pw);F.quaternion.copy(A.pw.invert().multiply(A.q).multiply(A.lw));F.updateMatrixWorld(true);}
      Hd.updateMatrixWorld(true);return Math.max(0,dl-dc);};/* la mano segue l'avambraccio (polso della clip): sopra la testa non resta girata verso il basso */
    const gav887Prima=(s,hx,hy,hz)=>{const A=_a887,Q=G.gav887,u=S.secchio;if(!Q)return;
      if(u&&typeof _ossa23==='function'){const B=_ossa23(u.av),ry=u.av.rotation.y,c=curva887(s);
        if(s>=GAV887.lascia&&!S.balla887){S.balla887=true;suona(u,DANZE882[1],{t:R(561)*2,vel:0.9,sfuma:0.35});}/* posato il secchio, torna a ballare */
        u.av.updateMatrixWorld(true);piega887(u.B.spine_01,ry,c.lean*0.5);piega887(B.spine_03,ry,c.lean*0.5);
        if(_g931()){const P1=P931(),kp=sm882((s-GAV887.su0)/0.6)*(1-c.kg);u.punte931=P1.lift*(u.alt||1.8)/1.8*kp;for(const lt of ['l','r']){const fo=u.B['foot_'+lt],ba=u.B['ball_'+lt];piega887(fo,ry,kp>0.001?P1.fi*kp:0);piega887(ba,ry,kp>0.001?-P1.fi*kp:0);}/* il piede si stende, le dita restano piatte a terra (la palla del piede fa da cerniera) */
          if(u.punte931>(Q.punte931||0))Q.punte931=+u.punte931.toFixed(3);}/* [giro 931] sulle punte mentre alza e versa; giu' coi talloni quando riabbassa il secchio */
        if(c.lean<Q.inclin.dietro)Q.inclin.dietro=+c.lean.toFixed(3);if(c.lean>Q.inclin.avanti)Q.inclin.avanti=+c.lean.toFixed(3);
        /* [giro 901 · PO-1110] la legge della schiena e' una funzione PURA del tempo di scena (orologio di parete): un fotogramma lento (>0,6 s sul banco) salta la finestra stretta dell'estremo. Il testimone legge la legge anche FRA due fotogrammi (passo 0,01 s, solo se il vuoto supera 0,05 s); i valori dei soli fotogrammi disegnati restano in inclinCamp e il vuoto massimo in gapMax */
        {const sp=Q.sPrev901;Q.sPrev901=s;if(!Q.inclinCamp)Q.inclinCamp={dietro:0,avanti:0,gapMax:0};const K=Q.inclinCamp;if(c.lean<K.dietro)K.dietro=+c.lean.toFixed(3);if(c.lean>K.avanti)K.avanti=+c.lean.toFixed(3);
          if(sp!=null&&s-sp>0.05){if(s-sp>K.gapMax)K.gapMax=+(s-sp).toFixed(2);for(let t=sp+0.01;t<s;t+=0.01){const cc=curva887(t),l=cc.lean;if(l<Q.inclin.dietro)Q.inclin.dietro=+l.toFixed(3);if(l>Q.inclin.avanti)Q.inclin.avanti=+l.toFixed(3);if(cc.w>=0.999&&cc.ang>Q.ang)Q.ang=+cc.ang.toFixed(2);/* [giro 902 · PO-1113] anche l'angolo di rovesciamento e' legge del tempo di scena */}}}
        if(c.w>0.001&&B.upperarm_l&&B.upperarm_r&&B.lowerarm_l&&B.lowerarm_r&&B.hand_l&&B.hand_r){
          B.upperarm_l.getWorldPosition(A.x);B.upperarm_r.getWorldPosition(A.y);A.P.addVectors(A.x,A.y).multiplyScalar(0.5);/* meta' fra le spalle */
          B.upperarm_l.getWorldPosition(A.S);B.lowerarm_l.getWorldPosition(A.E);B.hand_l.getWorldPosition(A.H);const Rb=A.E.distanceTo(A.S)+A.H.distanceTo(A.E);
          const fx=Math.sin(ry),fz=Math.cos(ry),rx=Math.cos(ry),rz=-Math.sin(ry);/* avanti e destra-del-mondo del corpo */
          /* la presa: bassa davanti alla pancia -> alzata DIETRO la testa del marcatore (mai dentro) -> avanti mentre versa -> giu' al petto. In alto: quanto arriva il braccio */
          if(Q.tx==null&&s>=GAV887.su0-0.05){Q.tx=hx;Q.tz=hz;}const qx=Q.tx!=null?Q.tx:hx,qz=Q.tz!=null?Q.tz:hz;
          const so=((u.av.position.x-C882.x)*rx+(u.av.position.z-C882.z)*rz)>=0?1:-1;/* il fianco lontano dal marcatore */
          const lx=A.P.x+fx*0.3*Rb+rx*so*0.12,lz=A.P.z+fz*0.3*Rb+rz*so*0.12,ly=A.P.y-0.72*Rb;/* bassa, un poco di lato: non tocca la schiena del marcatore */
          const dz=GAV887.dietro+(GAV887.versa-GAV887.dietro)*c.kt,ax=qx-fx*dz,az=qz-fz*dz;/* alta, dietro la testa (fissata quando parte l'alzata) */
          let cx=lx+(ax-lx)*c.ku,cz=lz+(az-lz)*c.ku;const hh=Math.hypot(cx-A.P.x,cz-A.P.z),yTop=A.P.y+Math.sqrt(Math.max(0,(0.985*Rb)**2-hh*hh));
          let cy=ly+(yTop-ly)*c.ku;const ex=A.P.x+fx*0.42*Rb,ez=A.P.z+fz*0.42*Rb,ey=A.P.y-0.25*Rb;cx+=(ex-cx)*c.kg;cz+=(ez-cz)*c.kg;cy+=(ey-cy)*c.kg;/* giu', al petto */
          if(_g895()){/* [giro 895] alzando (e riabbassando) il secchio passa DAVANTI al viso, non dentro: la retta bassa->alta lo portava a 0,12 m dal centro della
             sua testa (raggio del secchio 0,19). Arco in avanti a meta' corsa; giu' al petto con le braccia piu' distese (0,56 della portata, era 0,42). */
            const P5=P895();const gk=Math.pow(Math.sin(Math.PI*c.kg),0.6),gu=Math.pow(Math.sin(Math.PI*c.ku),0.6)*(1-c.kg),ar=(P5.fu*gu+P5.fg*gk+0.14*c.kg)*Rb,al=so*(P5.lu*gu+P5.lg*gk)*Rb;cx+=fx*ar+rx*al;cz+=fz*ar+rz*al;cy-=(P5.dg==null?0.2:P5.dg)*Rb*c.kg;}/* e al petto un po' piu' in basso: col secchio capovolto all'altezza del petto il fondo arrivava a 0,11 m dal centro della sua testa *//* fra la sua testa e quella del marcatore ci sono ~0,59 m e il secchio ne misura 0,38: sale e riscende DI LATO (fianco lontano dal marcatore), riscende capovolto col fondo in avanti (ag 1,9: col vecchio 1,0 il fondo puntava al suo viso). Archi tarati con taratura-895.mjs: viso >= 0,126 m, marcatore >= 0,20 m */
          const mz=mezza887(presaY895(c.ku,c.kg));
          /* quale mano va su quale fianco: quella gia' piu' vicina (il lato dell'osso non dipende da come lo chiamo io) */
          const sl=(A.x.x-A.P.x)*rx+(A.x.z-A.P.z)*rz>=0?1:-1;
          B.hand_l.getWorldPosition(A.h0.l);B.hand_r.getWorldPosition(A.h0.r);
          A.tg.l.set(cx+rx*mz*sl,cy,cz+rz*mz*sl).lerp(A.h0.l,1-c.w);A.tg.r.set(cx-rx*mz*sl,cy,cz-rz*mz*sl).lerp(A.h0.r,1-c.w);
          A.n.set(rx*sl,-0.55,rz*sl).addScaledVector(A.t.set(fx,0,fz),-0.15);const pl=A.n.clone();ik887(B.upperarm_l,B.lowerarm_l,B.hand_l,A.tg.l,pl);
          A.n.set(-rx*sl,-0.55,-rz*sl).addScaledVector(A.t.set(fx,0,fz),-0.15);ik887(B.upperarm_r,B.lowerarm_r,B.hand_r,A.tg.r,A.n.clone());/* gomiti in fuori e un po' in basso */
          Q.Rb=+Rb.toFixed(3);}}
      /* il marcatore: l'acqua lo tocca -> testa giu', spalle avanti, brivido, mani in testa; poi ride */
      const m=S.marc;if(m){const ry=m.av.rotation.y;
        if(Q.testaPrima==null&&s>=TT.acqua-0.1)Q.testaPrima=+hy.toFixed(3);
        if(Q.reazT==null&&(G.gav.sullaTesta>0||s>=TT.acqua+0.45)){Q.reazT=s;
          if(!F.marcEroe&&S.eroe&&clipDi('rohr-pointing-up-cheering')){suona(S.eroe,'rohr-pointing-up-cheering',{vel:1,sfuma:0.3});Q.eroeIndica=true;}}/* il compagno bagnato: tu indichi e fai festa */
        if(Q.reazT!=null&&Q.reazClip==null&&s>=Q.reazT+0.5&&clipDi(GAV887.gira)){suona(m,GAV887.gira,{vel:1.1,sfuma:0.3,una:true});Q.reazClip=GAV887.gira;Q.giraT=+s.toFixed(2);}/* poi si gira a vedere chi e' stato */
        if(Q.reazT!=null){const t=s-Q.reazT,k=sm882(t/0.12)*(1-sm882((t-0.55)/0.35));
          /* [giro 902 · PO-1113] la reazione (incassa 0,32·k, brivido 0,08·k·sin) e' legge del tempo di reazione e la finestra dura ~0,45 s: un vuoto fra due fotogrammi non deve perderne il picco. Passo 0,01 s, solo se il vuoto supera 0,05 s; Q.reazGap902 = vuoto massimo (la causa) */
          {const tp=Q.tPrev902;Q.tPrev902=t;if(tp!=null&&t-tp>0.05){if(t-tp>(Q.reazGap902||0))Q.reazGap902=+(t-tp).toFixed(2);for(let tt=tp+0.01;tt<t;tt+=0.01){const kk=sm882(tt/0.12)*(1-sm882((tt-0.55)/0.35));if(0.32*kk>(Q.incassa||0))Q.incassa=+(0.32*kk).toFixed(3);const bb=Math.abs(0.08*kk*Math.sin(tt*2*Math.PI*9));if(bb>Q.brivido)Q.brivido=+bb.toFixed(3);}}}
          if(k>0){m.av.updateMatrixWorld(true);const B=(typeof _ossa23==='function')?_ossa23(m.av):{};piega887(m.B.spine_01,ry,0.08*k);piega887(B.neck_01||m.B.neck_01,ry,0.32*k);if(0.32*k>(Q.incassa||0))Q.incassa=+(0.32*k).toFixed(3);/* la testa si incassa sotto l'acqua fredda */
            const br=0.08*k*Math.sin(t*2*Math.PI*9);piega887(B.spine_03,ry,br,true);if(Math.abs(br)>Q.brivido)Q.brivido=+Math.abs(br).toFixed(3);}
          if(Q.testaPrima!=null&&t>0.05&&t<0.6&&(Q.testaMin==null||hy<Q.testaMin))Q.testaMin=+hy.toFixed(3);
          if(Q.rideT==null&&s>=GAV887.giu1){Q.rideT=s;suona(m,GAV887.ride,{vel:1,sfuma:0.45});}}}};
    /* dopo spalle e suola: il secchio fra le mani VERE, il rovesciamento, l'acqua dalla bocca */
    const gav887Dopo=(s,dt)=>{const A=_a887,Q=G.gav887,u=S.secchio,sg=S.sg,Ac=S.acqua,Gv=G.gav;if(!Q||!u||!sg||!Ac||typeof _ossa23!=='function')return;const B=_ossa23(u.av);if(!B.hand_l||!B.hand_r)return;
      const c=curva887(s),ry=u.av.rotation.y,fx=Math.sin(ry),fz=Math.cos(ry);let hx=C882.x,hy=1.7,hz=C882.z;if(S.marc&&S.marc.B.head){S.marc.av.updateMatrixWorld(true);S.marc.B.head.getWorldPosition(A.S);hx=A.S.x;hy=A.S.y;hz=A.S.z;}
      u.av.updateMatrixWorld(true);B.hand_l.getWorldPosition(A.h0.l);B.hand_r.getWorldPosition(A.h0.r);sg.visible=true;if(Q.visDa==null)Q.visDa=+s.toFixed(2);Gv.secchio=true;
      const md=A.h0.l.distanceTo(A.h0.r);Gv.maniD=+md.toFixed(2);
      if(c.w>=0.999){/* in mano: il secchio fra le due mani, l'asse delle maniglie lungo le mani, rovesciato in avanti */
        A.x.subVectors(A.h0.r,A.h0.l);if(A.x.lengthSq()<1e-6)A.x.set(Math.cos(ry),0,-Math.sin(ry));A.x.normalize();A.y.set(0,1,0).addScaledVector(A.x,-A.x.y).normalize();A.z.crossVectors(A.x,A.y);
        if(A.z.x*fx+A.z.z*fz<0){A.x.negate();A.z.negate();}A.m.makeBasis(A.x,A.y,A.z);sg.quaternion.setFromRotationMatrix(A.m);A.q.setFromAxisAngle(A.t.set(1,0,0),c.ang);sg.quaternion.multiply(A.q);
        A.P.addVectors(A.h0.l,A.h0.r).multiplyScalar(0.5);A.t.set(0,presaY895(c.ku,c.kg)*GAV887.sc,0).applyQuaternion(sg.quaternion);sg.position.copy(A.P).sub(A.t);/* la presa: in basso vicino al bordo (si porta), in alto verso il fondo (si alza sopra la testa e si rovescia in avanti, come si fa davvero) */
        const gap=Math.abs(md-2*mezza887(presaY895(c.ku,c.kg)));
        if(s<GAV887.giu0){sg.updateMatrixWorld(true);for(const hh of [A.h0.l,A.h0.r]){A.D.copy(hh);sg.worldToLocal(A.D);const rw=0.13+0.04*Math.min(1,Math.max(0,(A.D.y+0.14)/0.28)),mu=(Math.hypot(A.D.x,A.D.z)-rw)*GAV887.sc;if(Q.muro895==null||mu>Q.muro895)Q.muro895=+mu.toFixed(3);}}/* [giro 895] testimone: quanto il polso sta fuori dalla parete del secchio alla sua quota (m, il palmo e' ~0,045) */if(s<GAV887.giu0){Q.presa=Math.max(Q.presa,+gap.toFixed(3));Q.presaN++;}
        if(s<1.8&&(Q.yBasso==null||sg.position.y<Q.yBasso))Q.yBasso=+sg.position.y.toFixed(3);if(s>=GAV887.su1-0.05&&s<TT.acqua+0.8&&(Q.yAlto==null||sg.position.y>Q.yAlto))Q.yAlto=+sg.position.y.toFixed(3);
        if(c.ang>Q.ang)Q.ang=+c.ang.toFixed(2);}
      else if(!S.posa887){S.posa887=true;sg.quaternion.setFromAxisAngle(A.t.set(1,0,0),Math.PI);sg.position.set(u.av.position.x+Math.cos(ry)*0.5,0.14*GAV887.sc+0.005,u.av.position.z-Math.sin(ry)*0.5+fz*0.15);Q.posato=true;Q.yTerra=+sg.position.y.toFixed(3);}/* posato a terra capovolto, accanto a lui */
      if(c.w>=0.999&&S.marc&&S.marc.B.head){sg.updateMatrixWorld(true);const g=sg.children[0]&&sg.children[0].geometry,pa=g&&g.attributes.position;/* testimone: quanto il secchio passa vicino al centro della testa del marcatore (mai dentro: raggio della testa ~0,11 m) */
        if(pa){let mn=9,mv=9;A.S.set(hx,hy,hz);const bh=B.head||u.B.head;if(bh)bh.getWorldPosition(A.H);for(let j=0;j<=4;j++){const y=-0.14+0.07*j,r=0.13+0.04*(j/4);for(let i=0;i<16;i++){const th=i*Math.PI/8;A.D.set(r*Math.cos(th),y,r*Math.sin(th));sg.localToWorld(A.D);const d=A.D.distanceTo(A.S);if(d<mn)mn=d;if(bh){const d2=A.D.distanceTo(A.H);if(d2<mv)mv=d2;}}}if(Q.vicinoTesta==null||mn<Q.vicinoTesta){Q.vicinoTesta=+mn.toFixed(3);Q.vicinoT895=+s.toFixed(2);}
          if(bh&&(Q.viso895==null||mv<Q.viso895)){Q.viso895=+mv.toFixed(3);Q.visoT895=+s.toFixed(2);}}/* [giro 895] testimone (tutti e due i bracci): quanto il secchio passa vicino al centro della testa di CHI LO PORTA */
        if(B.neck_01&&B.spine_03){B.neck_01.getWorldPosition(A.H);B.spine_03.getWorldPosition(A.D);A.H.sub(A.D);const pt=Math.atan2(A.H.x*fx+A.H.z*fz,A.H.y);if(Q.petto895==null||pt<Q.petto895)Q.petto895=+pt.toFixed(3);}}/* [giro 895] testimone: il petto piu' all'indietro (rad) di chi porta il secchio *//* parete e fondo campionati 5x16 */
      if(Q.campioni.length<80&&(G.fot%3)===0)Q.campioni.push([+s.toFixed(2),+sg.position.y.toFixed(3),+c.ang.toFixed(2),+md.toFixed(3)]);
      if(c.w<0.999)return;
      sg.updateMatrixWorld(true);A.E.set(0,0.14,0);sg.localToWorld(A.E);/* la bocca del secchio */
      if(s>=TT.acqua-0.05&&s<=TT.acqua+0.15){const d=+(A.E.y-hy).toFixed(2);if(Gv.sopraTesta==null||d>Gv.sopraTesta)Gv.sopraTesta=d;}else if(s>TT.acqua+0.15&&Gv.sopraTesta==null)Gv.sopraTesta=+(A.E.y-hy).toFixed(2);/* la bocca sopra la testa quando l'acqua parte (finestra di 0,2 s: un fotogramma lento non la perde) */
      const quante=Math.floor(Ac.N*Math.min(1,Math.max(0,(s-TT.acqua)/0.75)));
      const g5=_g895();
      for(let i=Ac.nate;i<quante;i++){const P=Ac.pos,V=Ac.vel;
        if(g5){/* [giro 895 · PO-1103] un GETTO, non una nuvola: le gocce escono lungo la larghezza della bocca (asse delle maniglie, A.x) con poca dispersione,
             e ognuna nasce al SUO istante (0,75 s / N l'una dall'altra) portata avanti di quanto e' gia' in volo: a 7 fps uscivano 30 gocce nello stesso punto
             nello stesso fotogramma, cioe' grappoli separati da 40 cm di vuoto. */
          const lw=(R(600+i)-0.5)*0.26*GAV887.sc;P[3*i]=A.E.x+A.x.x*lw+(R(650+i)-0.5)*0.03;P[3*i+1]=A.E.y+A.x.y*lw;P[3*i+2]=A.E.z+A.x.z*lw+(R(660+i)-0.5)*0.03;
          const g9=_g930(),hA=g9?CR930.top:0.06,hp=Math.max(P[3*i+1],hy+(_g931()?P931().ap:g9?0.32:0.22))+0.015*R(800+i)/* [giro 931] lo slancio: l'acqua sale sopra la testa e ricade */,vy=Math.sqrt(2*9.8*Math.max(0,hp-P[3*i+1])),tf=vy/9.8+Math.sqrt(2*Math.max(0.05,hp-(hy+hA))/9.8)/* [giro 930] mirata alla CIMA del cranio (prima: hy+0,06, la base del cranio: il getto entrava nella testa da dietro) */,k=0.96+R(700+i)*0.08;
          const ax=(g9&&Ac.c930x!=null)?Ac.c930x+Ac.u930x*(CR930.top-CR930.c):hx,az=(g9&&Ac.c930x!=null)?Ac.c930z+Ac.u930z*(CR930.top-CR930.c):hz;/* [giro 930] la cima del cranio vera */
          V[3*i]=(ax-P[3*i])/tf*k+(R(750+i)-0.5)*0.06;V[3*i+1]=vy;V[3*i+2]=(az-P[3*i+2])/tf*k+(R(900+i)-0.5)*0.06;
          const eta=Math.min(0.1,Math.max(0,s-(TT.acqua+0.75*i/Ac.N)));if(eta>0){P[3*i]+=V[3*i]*eta;P[3*i+1]+=V[3*i+1]*eta-4.9*eta*eta;P[3*i+2]+=V[3*i+2]*eta;V[3*i+1]-=9.8*eta;}continue;}
        P[3*i]=A.E.x+(R(600+i)-0.5)*0.14;P[3*i+1]=A.E.y;P[3*i+2]=A.E.z+(R(650+i)-0.5)*0.1;
        const hp=Math.max(P[3*i+1],hy+0.22)+0.04*R(800+i),vy=Math.sqrt(2*9.8*Math.max(0,hp-P[3*i+1])),tf=vy/9.8+Math.sqrt(2*Math.max(0.05,hp-(hy+0.06))/9.8),k=0.88+R(700+i)*0.24;/* lo slancio: l'acqua sale un poco e cade sulla testa */
        V[3*i]=(hx-P[3*i])/tf*k+(R(750+i)-0.5)*0.22;V[3*i+1]=vy;V[3*i+2]=(hz-P[3*i+2])/tf*k+(R(900+i)-0.5)*0.22;}Ac.nate=Math.max(Ac.nate,quante);};
    /* [giro 893 · PO-1102 «nel gavettone le gocce d'acqua sono troppo piccole sul telefono»] ogni goccia e' un quadratino largo PX893 pixel CSS
       a qualunque distanza (metri per pixel = 2·tan(fov/2)·profondita'/altezza della tela), rivolto alla camera, allungato in volo e schiacciato a terra.
       Nessuna allocazione per fotogramma: vettori e matrice riusati, una sola chiamata di disegno. Il testimone G.gav.px893 misura in pixel il
       NUCLEO (alfa >= 0,5 della trama: 0,85 del lato qui, 0,70 nei punti del 882) proiettando la goccia con la camera del disegno, a 412x915 sul banco. */
    const gocce893=()=>{const A=S.acqua,Gv=G.gav;if(!A||!Gv)return;const n=A.nate;if(A.im)A.im.count=n;if(!n)return;
      cam.updateMatrixWorld();cam.getWorldDirection(_d893);_r893.set(1,0,0).applyQuaternion(cam.quaternion);const Hc=Math.max(1,H()),Wc=Math.max(1,W()),k=2*Math.tan(cam.fov*Math.PI/360)/Hc;
      const P=A.pos,V=A.vel,Q=Gv.px893||(Gv.px893={min:null,max:0,inQuadro:0,inst:!!A.im,nucleo:A.im?0.85:0.70});let iq=0;
      const g5=_g895()&&!!A.im;_u895.set(0,1,0).applyQuaternion(cam.quaternion);const tst=(typeof _CPM_TEST!=='undefined'&&_CPM_TEST)&&G.tScena>=TT.acqua+0.1&&G.tScena<=TT.acqua+0.7;
      if(tst&&!_sc895){_sc895=new Float32Array(A.N*5);_bx895=new Int16Array(A.N);}/* testimone (solo banco, una volta): centro, mezzo asse e mezza larghezza in pixel di ogni goccia */
      for(let i=0;i<n;i++){_p893.set(P[3*i],P[3*i+1],P[3*i+2]);const z=Math.max(0.05,_c893.copy(_p893).sub(cam.position).dot(_d893));
        const w=A.im?PX893*k*z:0.075*Hc*0.5*k;/* lato in metri: verde PX893 px; rosso = la grandezza dei punti del 882 (0,075·H/2/z px) */
        let L=w;_q895.copy(cam.quaternion);
        if(A.im){const terra=P[3*i+1]<=0.021,sp=Math.hypot(V[3*i],V[3*i+1],V[3*i+2]);
          if(g5&&!terra){/* [giro 895 · PO-1103] la goccia in volo e' una SCIA lungo la sua velocita' (vista dalla camera): lunga w + v·TR895 (0,16 s: il getto va quasi verso la camera, la velocita' vista e' ~0,3 m/s), le scie in fila si
             toccano e fanno un getto continuo. Stesso InstancedMesh, stessa trama, nessuna allocazione. */
            const vx=V[3*i]*_r893.x+V[3*i+1]*_r893.y+V[3*i+2]*_r893.z,vy=V[3*i]*_u895.x+V[3*i+1]*_u895.y+V[3*i+2]*_u895.z;_qz895.setFromAxisAngle(_z895,Math.atan2(-vx,vy));_q895.multiply(_qz895);L=w+Math.hypot(vx,vy)*TR895;_s893.set(w,L,1);}
          else{L=terra?w*0.6:w*(1+Math.min(0.9,sp*0.12));_s893.set(w,L,1);}_m893.compose(_p893,_q895,_s893);A.im.setMatrixAt(i,_m893);}
        if(tst){const o=5*i;if(P[3*i+1]>0.021&&!(A.testa&&A.testa[i])){_c893.copy(_p893).project(cam);_sc895[o]=_c893.x*Wc/2;_sc895[o+1]=_c893.y*Hc/2;_y895.set(0,1,0).applyQuaternion(_q895).multiplyScalar(L/2);_e895.copy(_p893).add(_y895).project(cam);
          _sc895[o+2]=_e895.x*Wc/2-_sc895[o];_sc895[o+3]=_e895.y*Hc/2-_sc895[o+1];_sc895[o+4]=w/(k*z)/2;}else _sc895[o+4]=0;}
        if(P[3*i+1]>0.021){_c893.copy(_p893).project(cam);if(Math.abs(_c893.x)<1&&Math.abs(_c893.y)<1&&_c893.z<1){const x0=_c893.x;_c893.copy(_p893).addScaledVector(_r893,w).project(cam);const px=Math.abs(_c893.x-x0)*Wc/2*Q.nucleo;iq++;if(Q.min==null||px<Q.min)Q.min=+px.toFixed(1);if(px>Q.max)Q.max=+px.toFixed(1);}}}
      if(A.im)A.im.instanceMatrix.needsUpdate=true;if(iq>Q.inQuadro)Q.inQuadro=iq;
      /* [giro 930] testimone della CAMERA DISEGNATA (solo banco, tutti e due i bracci, 0,1-1,0 s dopo l'acqua): gocce in arrivo entro 0,5 m dal cranio
         nascoste dalla testa (il raggio camera->goccia passa a meno di 0,11 m dal centro del cranio prima della goccia), gocce gia' passate dalla testa (oltre 0,18 m
         dal centro del cranio: la colata) davanti o dietro al cranio in profondita', e la bocca del secchio rispetto al cranio sullo schermo (in raggi della testa: y + = sopra). */
      if(tst&&A.c930x!=null&&G.tScena>=TT.acqua+0.1&&G.tScena<=TT.acqua+1.0){const W9=Gv.cam930||(Gv.cam930={fot:0,inc:0,nasc:0,dav:0,die:0,bx:0,by:0,nb:0});W9.fot++;
        const cx=A.c930x,cy=A.c930y,cz=A.c930z,ox=cam.position.x,oy=cam.position.y,oz=cam.position.z,tc=(cx-ox)*_d893.x+(cy-oy)*_d893.y+(cz-oz)*_d893.z;
        for(let i=0;i<n;i++){const px=P[3*i],py=P[3*i+1],pz=P[3*i+2];if(py<=0.021)continue;const ddx=px-cx,ddy=py-cy,ddz=pz-cz;if(ddx*ddx+ddy*ddy+ddz*ddz>0.25)continue;
          if(A.testa&&A.testa[i]){if(ddx*ddx+ddy*ddy+ddz*ddz<0.18*0.18)continue;/* solo la colata FUORI dal cranio (appena toccata la goccia sta sul punto d'urto) */const z=ddx*_d893.x+ddy*_d893.y+ddz*_d893.z;if(z<-0.03)W9.dav++;else if(z>0.03)W9.die++;continue;}
          W9.inc++;let rx=px-ox,ry=py-oy,rz=pz-oz;const L=Math.hypot(rx,ry,rz)||1;rx/=L;ry/=L;rz/=L;const t=(cx-ox)*rx+(cy-oy)*ry+(cz-oz)*rz;
          if(t>0&&t<L){const qx=ox+rx*t-cx,qy=oy+ry*t-cy,qz=oz+rz*t-cz;if(qx*qx+qy*qy+qz*qz<0.11*0.11)W9.nasc++;}}
        if(S.sg){S.sg.updateMatrixWorld(true);_e895.set(0,0.14,0);S.sg.localToWorld(_e895).project(cam);_y895.set(cx,cy,cz).project(cam);const rp=0.11/Math.max(0.05,tc)/k;
          W9.bx+=(_e895.x-_y895.x)*Wc/2/rp;W9.by+=(_e895.y-_y895.y)*Hc/2/rp;W9.nb++;}
        W9.qNasc=W9.inc?+(W9.nasc/W9.inc).toFixed(3):null;W9.qDav=(W9.dav+W9.die)?+(W9.dav/(W9.dav+W9.die)).toFixed(3):null;W9.boccaX=W9.nb?+(W9.bx/W9.nb).toFixed(2):null;W9.boccaY=W9.nb?+(W9.by/W9.nb).toFixed(2):null;}
      /* [giro 895] testimone del GETTO (solo banco, finestra del versamento, tutti e due i bracci). Due numeri per fotogramma:
         COPERTURA = l'asse del getto sullo schermo (dalla meta' delle gocce uscite prima alla meta' di quelle uscite dopo) ricoperto dai nuclei delle gocce in
         volo proiettati su di lui (0,85 del mezzo asse, almeno 0,85 della mezza larghezza): grappoli separati da vuoti = copertura bassa.
         ALLUNGAMENTO = lunghezza / larghezza media delle gocce in volo: palline ~1, scie del getto >= 2. */
      if(tst&&_sc895){const id=_bx895;let m=0;for(let i=0;i<n;i++)if(_sc895[5*i+4]>0)id[m++]=i;
        if(m>=12){let x0=0,y0=0,x1=0,y1=0;const q=Math.max(1,Math.floor(m/2));for(let a=0;a<q;a++){x0+=_sc895[5*id[a]];y0+=_sc895[5*id[a]+1];x1+=_sc895[5*id[m-1-a]];y1+=_sc895[5*id[m-1-a]+1];}
          let ux=(x1-x0)/q,uy=(y1-y0)/q;const ul=Math.hypot(ux,uy);if(ul>1){ux/=ul;uy/=ul;const iv=_iv895||(_iv895=new Float32Array(A.N*2));let al=0;
            for(let a=0;a<m;a++){const o=5*id[a],c=_sc895[o]*ux+_sc895[o+1]*uy,he=0.85*Math.max(Math.abs(_sc895[o+2]*ux+_sc895[o+3]*uy),_sc895[o+4]);
              iv[2*a]=c-he;iv[2*a+1]=c+he;al+=2*Math.hypot(_sc895[o+2],_sc895[o+3])/Math.max(1e-6,2*_sc895[o+4]);
              for(let b=a;b>0&&iv[2*b-2]>iv[2*b];b--){const t0=iv[2*b-2],t1=iv[2*b-1];iv[2*b-2]=iv[2*b];iv[2*b-1]=iv[2*b+1];iv[2*b]=t0;iv[2*b+1]=t1;}}
            let cov=0,lo=iv[0],hi=iv[1],mx=iv[1];for(let a=1;a<m;a++){if(iv[2*a+1]>mx)mx=iv[2*a+1];if(iv[2*a]>hi){cov+=hi-lo;lo=iv[2*a];hi=iv[2*a+1];}else if(iv[2*a+1]>hi)hi=iv[2*a+1];}cov+=hi-lo;
            const f=cov/Math.max(1e-6,mx-iv[0]),el=al/m;
            const W5=Gv.getto895||(Gv.getto895={n:0,min:null,somma:0,sel:0,g5:g5});W5.n++;W5.somma+=f;W5.sel+=el;if(W5.min==null||f<W5.min)W5.min=+f.toFixed(3);W5.media=+(W5.somma/W5.n).toFixed(3);W5.allung=+(W5.sel/W5.n).toFixed(2);W5.volo=m;}}}};
    const festa882Fot=(s,dt)=>{const A=S.acqua,Gv=G.gav;if(!A||!Gv)return;
      if(!_g887()&&S.secchio&&s>=TT.gav-0.3&&!S.alzaSec){S.alzaSec=true;suona(S.secchio,'rohr-hands-up-looking-up',{vel:0.9,sfuma:0.3});}
      if(S.mister&&s>=TT.mister-0.1&&!S.ride882){S.ride882=true;suona(S.mister,'rohr-clapping-and-agree',{vel:1.0,sfuma:0.3});}
      for(const u of uomini){if(!u.casa)continue;const p=u.av.position;const d=Math.hypot(p.x-u.casa.x,p.z-u.casa.z);if(d>Gv.deriva)Gv.deriva=+d.toFixed(3);p.x=u.casa.x;p.z=u.casa.z;}
      let hx=C882.x,hy=1.7,hz=C882.z;if(S.marc&&S.marc.B.head){S.marc.av.updateMatrixWorld(true);S.marc.B.head.getWorldPosition(_w882);hx=_w882.x;hy=_w882.y;hz=_w882.z;}
      if(_g887()){gav887Prima(s,hx,hy,hz);}
      const u=S.secchio;if(!_g887()&&u&&S.sg&&s>=TT.gav-0.3&&u.B.hand_l&&u.B.hand_r){u.av.updateMatrixWorld(true);u.B.hand_l.getWorldPosition(_w882);u.B.hand_r.getWorldPosition(_w882b);
        const md=_w882.distanceTo(_w882b);Gv.maniD=+md.toFixed(2);if(!S.sgSu&&(_w882.y+_w882b.y)/2<hy+0.12){S.sg.visible=false;}else{S.sgSu=true;/* il secchio compare solo con le mani gia' sopra la testa del marcatore: mai davanti al suo viso */S.sg.visible=true;Gv.secchio=true;S.sg.position.set((_w882.x+_w882b.x)/2,(_w882.y+_w882b.y)/2+0.05,(_w882.z+_w882b.z)/2);
        S.sg.rotation.set(2.3*sm882((s-(TT.acqua-0.25))/0.5),0,0);/* si rovescia in avanti, verso il marcatore */
        S.sg.updateMatrixWorld(true);_w882b.set(0,0.14,0);S.sg.localToWorld(_w882b);/* la bocca del secchio */
        if(s>=TT.acqua-0.05&&Gv.sopraTesta==null)Gv.sopraTesta=+(_w882b.y-hy).toFixed(2);
        const quante=Math.floor(A.N*Math.min(1,Math.max(0,(s-TT.acqua)/0.75)));
        for(let i=A.nate;i<quante;i++){const P=A.pos,V=A.vel;P[3*i]=_w882b.x+(R(600+i)-0.5)*0.14;P[3*i+1]=_w882b.y;P[3*i+2]=_w882b.z+(R(650+i)-0.5)*0.1;
          const tf=Math.sqrt(2*Math.max(0.12,P[3*i+1]-(hy+0.08))/9.8),k=0.8+R(700+i)*0.45;/* mirata alla testa del marcatore: arriva sopra di lui nel tempo di caduta */
          V[3*i]=(hx-P[3*i])/tf*k+(R(750+i)-0.5)*0.35;V[3*i+1]=-0.3*R(800+i);V[3*i+2]=(hz-P[3*i+2])/tf*k+(R(900+i)-0.5)*0.35;}A.nate=Math.max(A.nate,quante);}}
      if(A.nate>0){const P=A.pos,V=A.vel,h=Math.min(dt,0.05);let aTerra=0;A.testa=A.testa||new Uint8Array(A.N);const g930c=_g887()&&_g930();if(g930c&&!G.c930)G.c930={n:0,alto:0};let ux=0,uy=1,uz=0;
        if(g930c&&S.marc&&S.marc.B.neck_01){S.marc.B.neck_01.getWorldPosition(_w882b);ux=hx-_w882b.x;uy=hy-_w882b.y;uz=hz-_w882b.z;const L=Math.hypot(ux,uy,uz);if(L>0.02){ux/=L;uy/=L;uz/=L;}else{ux=0;uy=1;uz=0;}}
        A.c930x=hx+ux*CR930.c;A.c930y=hy+uy*CR930.c;A.c930z=hz+uz*CR930.c;A.u930x=ux;A.u930y=uy;A.u930z=uz;/* [giro 930] il centro del cranio lungo l'asse collo->testa (la testa si incassa e si gira: il cranio non sta sopra l'osso head) */
        for(let i=0;i<A.nate;i++){if(P[3*i+1]<=0.021){aTerra++;continue;}V[3*i+1]-=9.8*h;P[3*i]+=V[3*i]*h;P[3*i+1]+=V[3*i+1]*h;P[3*i+2]+=V[3*i+2]*h;
          const dx=P[3*i]-hx,dy=P[3*i+1]-(hy+0.05),dz=P[3*i+2]-hz;if(g930c){let ex=P[3*i]-A.c930x,ey=P[3*i+1]-A.c930y,ez=P[3*i+2]-A.c930z;if(!A.testa[i]&&ex*ex+ey*ey+ez*ez<CR930.r*CR930.r){A.testa[i]=1;Gv.sullaTesta++;
            if(_g931()){/* [giro 931] con lo slancio la goccia cade da piu' in alto (~3 m/s, 15 cm a passo da 0,05 s, piu' del raggio del cranio): l'urto si cercava DENTRO la testa,
               spesso sotto il centro. Si torna al punto d'ingresso sulla sfera lungo il passo appena fatto (segmento-sfera): lo spruzzo parte dalla superficie, dove si vede. */
              const sx=V[3*i]*h,sy=V[3*i+1]*h,sz=V[3*i+2]*h,ox=ex-sx,oy=ey-sy,oz=ez-sz,aa=sx*sx+sy*sy+sz*sz,bb=2*(ox*sx+oy*sy+oz*sz),cc=ox*ox+oy*oy+oz*oz-CR930.r*CR930.r,dd=bb*bb-4*aa*cc;
              if(aa>1e-9&&cc>0&&dd>=0){const t=Math.max(0,Math.min(1,(-bb-Math.sqrt(dd))/(2*aa)));ex=ox+sx*t;ey=oy+sy*t;ez=oz+sz*t;P[3*i]=A.c930x+ex;P[3*i+1]=A.c930y+ey;P[3*i+2]=A.c930z+ez;}}/* [giro 930] tocca il cranio VERO (centro hy+0,11, raggio 0,13) e si apre TUTTO INTORNO, di piu' dalla parte verso cui la testa e' china (l'acqua scende sul viso): non solo dalla parte da cui arriva */
            const L=Math.hypot(ex,ez)||1,Lu=Math.hypot(A.u930x,A.u930z),th=6.2832*R(950+i),cx=0.15*ex/L+(Lu>0.05?0.6*A.u930x/Lu:0)+Math.cos(th),cz=0.15*ez/L+(Lu>0.05?0.6*A.u930z/Lu:0)+Math.sin(th),Lc=Math.hypot(cx,cz)||1,v=0.5+0.4*R(960+i);/* lo SPRUZZO sul cranio: fuori dalla sagoma (dentro il corpo le gocce non si vedono) e un poco in su, una corona d'acqua intorno alla testa */V[3*i]=cx/Lc*v;V[3*i+2]=cz/Lc*v;V[3*i+1]=0.2+0.6*R(970+i);
            if(G.c930){if(ex*A.u930x+ey*A.u930y+ez*A.u930z>0.04)G.c930.alto++;G.c930.n++;}}}
          else if(!A.testa[i]&&dx*dx+dy*dy+dz*dz<0.2*0.2){A.testa[i]=1;Gv.sullaTesta++;const L=Math.hypot(dx,dz)||1;V[3*i]=dx/L*0.9;V[3*i+2]=dz/L*0.9;V[3*i+1]*=0.3;}/* sulla testa: scivola via di lato */
          if(P[3*i+1]<=0.02){P[3*i+1]=0.02;V[3*i]=V[3*i+1]=V[3*i+2]=0;aTerra++;}}
        Gv.gocce=A.nate;if(A.geo)A.geo.attributes.position.needsUpdate=true;const r=0.6*Math.min(1,aTerra/(A.N*0.6));Gv.pozza=+r.toFixed(2);A.poz.scale.setScalar(Math.max(0.001,r));}
      if(S.ride882&&S.mister&&S.mister.B.neck_01&&s<TT.foto+0.6){const t=s-TT.mister,b=S.mister.B.neck_01;const ang=-(0.2+0.08*Math.sin(t*17))*sm882((t+0.1)/0.35);/* la testa all'indietro, a scatti: ride */
        const ry=S.mister.av.rotation.y;_ax882.set(Math.cos(ry),0,-Math.sin(ry));S.mister.av.updateMatrixWorld(true);b.parent.getWorldQuaternion(_qp882);_q882.setFromAxisAngle(_ax882,ang);const inv=_qp882.clone().invert();b.quaternion.premultiply(_qp882).premultiply(_q882).premultiply(inv);
        if(Math.abs(ang)>Gv.ride)Gv.ride=+Math.abs(ang).toFixed(3);}};
    const scatta882=()=>{try{const src=renderer.domElement,w=src.width,h=src.height,ow=240,oh=180;const sw=Math.min(w,h*ow/oh),sh=sw*oh/ow,sx=(w-sw)/2,sy=Math.max(0,Math.min(h-sh,(h-sh)/2+h*0.04));
      const c=document.createElement('canvas');c.width=ow;c.height=oh;const g=c.getContext('2d');g.drawImage(src,sx,sy,sw,sh,0,0,ow,oh);
      let lum=0;try{const d=g.getImageData(0,0,ow,oh).data;for(let i=0;i<d.length;i+=16)lum+=0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2];lum=lum/(d.length/16);}catch(_e){}
      const url=c.toDataURL('image/jpeg',0.62);if(url&&url.length>1500){fotoRef.current=url;setFoto882(url);G.foto={kb:+(url.length/1024).toFixed(1),s:G.tScena,lum:+lum.toFixed(1)};}}catch(e){G.foto={err:String(e&&e.message||e).slice(0,80)};}};
    /* il busto chino sugli scarpini: in assoluto dalla posa della clip ferma (giro 261: il mixer non riscrive un osso che non cambia) */
    const _q=new T.Quaternion(),_qp=new T.Quaternion(),_ax=new T.Vector3();
    /* [giro 884] il capitano gesticola mentre parla (beat 1): alla prima volta la clip del capitano passa a idle SENZA le tracce delle
       braccia (stesso tempo, nessuna dissolvenza: le gambe non si muovono), la base delle braccia e' la posa di idle in quel fotogramma;
       poi il peso sale in 0,5 s e scende in 0,6 s quando parla qualcun altro. Orologio della pagina (mai per fotogramma).
       Testimone G.parla884: w, secondi di gesto, quota delle mani sul bacino, strada della mano destra, quota massima del corpo (|y|). */
    const P884={f:null,w:0,el:0,tn:0,off:false,hr:null,hl:null,pv:null};
    const PARLA884=()=>{const u=S.cap;if(!D||!u||P884.off||!_g884())return;const tn=performance.now();const dts=P884.tn?Math.min(0.25,(tn-P884.tn)/1000):0;P884.tn=tn;
      const vuole=G.beat===1;
      if(vuole&&!P884.f){const ac=u.cur;if(!ac){P884.off=true;return;}u.av.updateMatrixWorld(true);P884.f=_parla884(u.av);if(!P884.f){P884.off=true;G.parla884={errore:'ossa'};return;}
        const c=ac.getClip(),AR=/(^|[.\/])(upperarm|lowerarm|lowerarm_twist_01|hand)_[lr]\.quaternion$/;
        const senza=c._senza884||(c._senza884=new THREE.AnimationClip(c.name+'-senza-braccia884',c.duration,c.tracks.filter(t=>!AR.test(t.name))));
        const a2=u.mx.clipAction(senza);a2.reset();a2.setLoop(THREE.LoopRepeat,Infinity);a2.timeScale=ac.timeScale;a2.play();a2.time=ac.time;a2.setEffectiveWeight(1);ac.stop();u.cur=a2;
        P884.hr=u.av.getObjectByName('hand_r');P884.hl=u.av.getObjectByName('hand_l');G.parla884={w:0,sec:0,clip:senza.name,tracce:senza.tracks.length,tolte:c.tracks.length-senza.tracks.length,mani:null,strada:0,quota:0};}
      if(!P884.f)return;
      P884.w=vuole?Math.min(1,P884.w+dts/0.5):Math.max(0,P884.w-dts/0.6);if(P884.w>0)P884.el+=dts;
      const k=P884.w*P884.w*(3-2*P884.w);P884.f(k,P884.el);
      const W=G.parla884;W.w=+k.toFixed(2);W.sec=+P884.el.toFixed(2);W.quota=Math.max(W.quota,+Math.abs(u.av.position.y).toFixed(3));
      if(k>0.9&&P884.hr&&P884.hl&&u.B.pelvis){u.av.updateMatrixWorld(true);const py=u.B.pelvis.getWorldPosition(_v).y,hr=P884.hr.getWorldPosition(_v).clone(),yl=P884.hl.getWorldPosition(_v).y-py,yr=hr.y-py;
        W.mani=W.mani?[Math.min(W.mani[0],+Math.min(yl,yr).toFixed(3)),Math.max(W.mani[1],+Math.max(yl,yr).toFixed(3))]:[+Math.min(yl,yr).toFixed(3),+Math.max(yl,yr).toFixed(3)];
        if(P884.pv)W.strada=+(W.strada+hr.distanceTo(P884.pv)).toFixed(3);P884.pv=hr;}};
    /* [giro 891] il capitano alza lo sguardo verso i compagni mentre parla (beat 1): guarda un compagno seduto alla volta (testa vera del
       compagno, letta ogni fotogramma), cambia compagno ogni 1,7 s d'orologio seguendo una sequenza fissa (nessun Math.random) e ci arriva
       con un inseguimento di 0,3 s; peso su in 0,5 s, giu' in 0,6 s quando parla qualcun altro. Gira DOPO braccia (884) e PRIMA di terra()
       e _spalle146 (che non scrivono collo e testa). Testimone G.sguardo891: w, giu0/giu (gradi sotto l'orizzonte prima/dopo), giuT (del
       bersaglio), err0/err (gradi fra sguardo e testa del compagno, prima/dopo), yaw (min/max, quanto spazia), ripartenze dalla base, compagni guardati. */
    const P891={f:null,w:0,el:0,tn:0,off:false,tg:null,i:-1};const SEQ891=[0.5,0.12,0.85,0.35,0.68,0.0,1.0,0.25];
    const SGUARDO891=()=>{const u=S.cap;if(!D||!u||P891.off||!_g891())return;const tn=performance.now();const dts=P891.tn?Math.min(0.25,(tn-P891.tn)/1000):0;P891.tn=tn;
      const vuole=G.beat===1;if(!vuole&&!P891.f)return;
      if(!P891.f){u.av.updateMatrixWorld(true);P891.f=_sguardo891(u.av);if(!P891.f){P891.off=true;G.sguardo891={errore:'ossa'};return;}P891.tg=new T.Vector3();
        G.sguardo891={w:0,sec:0,giu0:null,giu:null,giuT:null,err0:null,err:null,errMax:0,yaw:null,rip:0,guardati:[],n:0};}
      P891.w=vuole?Math.min(1,P891.w+dts/0.5):Math.max(0,P891.w-dts/0.6);if(P891.w>0)P891.el+=dts;
      const sed=uomini.filter(x=>x!==S.cap&&x!==S.mister&&x.B.head).sort((x,y)=>x.av.position.x-y.av.position.x);
      let tgt=null;if(sed.length){const i=Math.round(SEQ891[Math.floor(P891.el/1.7)%SEQ891.length]*(sed.length-1));const h=sed[i].B.head.getWorldPosition(_v);
        if(P891.i<0){P891.tg.copy(h);}else P891.tg.lerp(h,Math.min(1,dts/0.3));const W=G.sguardo891;if(i!==P891.i&&W.guardati.indexOf(i)<0)W.guardati.push(i);P891.i=i;tgt=P891.tg;}
      const k=P891.w*P891.w*(3-2*P891.w),r=P891.f(k,tgt),W=G.sguardo891;W.w=r.w;W.sec=+P891.el.toFixed(2);W.rip+=r.rip;
      if(k>0.9&&r.err!=null){W.n++;W.giu0=r.giu0;W.giu=r.giu;W.giuT=r.giuT;W.err0=r.err0;W.err=r.err;W.errMax=Math.max(W.errMax,r.err);W.yaw=W.yaw?[Math.min(W.yaw[0],r.yaw),Math.max(W.yaw[1],r.yaw)]:[r.yaw,r.yaw];}};
    const sm879=(x)=>{const k=Math.min(1,Math.max(0,x));return k*k*(3-2*k);};
    const alza858=(u)=>{if(D){/* [giro 879] a testa bassa finche' il capitano non parla, poi lo guardano; tu, se taci, la riabbassi */let k=1-sm879((G.tScena-TT.cap)/0.8);
        if(u===S.eroe&&sceltaRef.current==='taci')k=Math.max(k,sm879((G.tScena-TT.scelta)/0.8));u.k858=k;return;}
      if(!c858){u.k858=1;return;}const k=Math.min(1,Math.max(0,(G.tScena-TT.mister)/0.8));u.k858=k>=1?0:1-k*k*(3-2*k);};/* [giro 858] alla voce del mister i due chini alzano la testa per ascoltarlo (0,8 s): il viso torna in vista */
    const china=(u)=>{const b=u.B.spine_01;if(!b||!u.chino)return;if(c858&&u.k858===0)return;/* [giro 858] testa alzata: la posa la torna a dare la clip (applauso) */if(!u.base){u.base={s:b.quaternion.clone(),n:u.B.neck_01?u.B.neck_01.quaternion.clone():null};}
      b.quaternion.copy(u.base.s);if(u.B.neck_01&&u.base.n)u.B.neck_01.quaternion.copy(u.base.n);u.av.updateMatrixWorld(true);
      const ry=u.av.rotation.y;_ax.set(Math.cos(ry),0,-Math.sin(ry));const rot=(bone,ang)=>{bone.parent.getWorldQuaternion(_qp);_q.setFromAxisAngle(_ax,ang);const inv=_qp.clone().invert();bone.quaternion.premultiply(_qp).premultiply(_q).premultiply(inv);};
      /* [giro 858] alla voce del mister i due chini alzano la testa per ascoltarlo (0,8 s): il viso torna in vista */
      rot(b,u.chino*u.k858);if(u.B.neck_01)rot(u.B.neck_01,c858?0.35*u.k858:0.35);};
    /* camera: tre inquadrature col respiro lento */
    const cp=new T.Vector3(3.6,1.75,3.0),cg=new T.Vector3(-0.3,1.0,-2.3),_tp=new T.Vector3(),_tg=new T.Vector3();let fot=0,applauso=false,alzato=false,clap=false;
    const clock=new T.Clock();
    const tick=()=>{if(!alive)return;raf=requestAnimationFrame(tick);
      try{const t9=window.__CPM_TOCCO219;if(!window.__CPM_NO_G219&&t9&&(t9.n>0||t9.tieni)&&performance.now()<t9.fino){if(t9.n>0)t9.n--;G.ceduti++;clock.getDelta();return;}}catch(_e){}/* [giro 219] un tocco passa prima del disegno */
      const dt=Math.min(0.05,clock.getDelta());fot++;G.fot=fot;const s=ritmo();
      if(G.pronta){
        if(D){/* [giro 879] tu, se prendi la parola, ti alzi */
          /* niente gesto: mx-disappunto (pacchetto PO) misurato porta la radice a 2,5 m e il bacino sotto il pavimento (-0,74 m): il capitano parla fermo, in idle */
          if(sceltaRef.current==='parla'&&!alzato&&S.eroe){alzato=true;G.alzaT=s;S.eroe.chino=0;S.eroe.base=null;suona(S.eroe,'sit-to-stand',{una:true,vel:0.85,t:0.05,sfuma:0.1});}}
        if(!D&&!F&&s>=TT.mister+1.2&&!clap&&S.mister){clap=true;if(clipDi('rohr-clap-twice-hand-up'))suona(S.mister,'rohr-clap-twice-hand-up',{una:true,vel:0.9});}
        if(clap&&S.mister&&S.mister.cur&&S.mister.cur.getClip().name!=='idle'&&!S.mister.cur.isRunning())suona(S.mister,'idle',{vel:0.7,sfuma:0.4});
        if(!D&&s>=TT.applauso&&!applauso){applauso=true;uomini.forEach(u=>{if(u!==S.eroe&&u!==S.mister&&(!u.chino||c858)&&clipDi('sit-clap'))suona(u,'sit-clap',{t:R(600+u.o.slot)*1.2,vel:0.9,sfuma:0.35});});}
        if(!D&&s>=TT.alzati&&!alzato&&S.eroe){alzato=true;S.eroe.base=null;suona(S.eroe,'sit-to-stand',{una:true,vel:0.85,t:0.05,sfuma:0.1});}
        if(alzato&&S.eroe&&S.eroe.cur&&S.eroe.cur.getClip().name==='sit-to-stand'){const a=S.eroe.cur,du=a.getClip().duration;a.paused=true;a.time=Math.min(du-0.001,0.05+(s-(D?G.alzaT:TT.alzati))*(D?0.9:0.85));/* sull'orologio della pagina: su un telefono lento l'eroe si alza lo stesso in 2,1 s */if(a.time>=du-0.01)suona(S.eroe,'idle',{vel:0.8,sfuma:0.5});}
        if(!D&&c858&&S.eroe&&s>=TT.cammina){const u=S.eroe,p=u.av.position;/* [giro 858] la camminata: distanza in funzione dell'orologio (rampa 0,6 s poi passo costante), arriva alla porta a fine scena */
          if(!u.w858){const dx=PORTA858.x-p.x,dz=PORTA858.z-p.z,L=Math.hypot(dx,dz);u.w858={x0:p.x,z0:p.z,ry0:u.av.rotation.y,L,ux:dx/L,uz:dz/L,ry:Math.atan2(dx,dz),ta:0.6};u.w858.vc=L/((TT.fine-TT.cammina)-u.w858.ta/2);u.base=null;suona(u,'walk',{vel:0.3,sfuma:0.35});
            G.cammina={x0:+p.x.toFixed(2),z0:+p.z.toFixed(2),L:+L.toFixed(2),d:0,vmax:0,clip:'walk',dPorta:null,kNero:null};}
          const w=u.w858,t=s-TT.cammina,d=Math.min(w.L,t<w.ta?w.vc*t*t/(2*w.ta):w.vc*(t-w.ta/2)),v=d>=w.L?0:(t<w.ta?w.vc*t/w.ta:w.vc);
          const tn=performance.now();if(w.tp!=null&&tn>w.tp+1){const vv=Math.hypot(w.x0+w.ux*d-p.x,w.z0+w.uz*d-p.z)/((tn-w.tp)/1000);if(vv>G.cammina.vmax)G.cammina.vmax=+vv.toFixed(2);}w.tp=tn;/* velocita' d'orologio (m/s), mai per fotogramma */
          p.x=w.x0+w.ux*d;p.z=w.z0+w.uz*d;const kr=Math.min(1,t/w.ta);u.av.rotation.y=w.ry0+(w.ry-w.ry0)*(kr*kr*(3-2*kr));
          if(u.cur&&u.cur.getClip().name==='walk')u.cur.timeScale=Math.max(0.25,v/(1.83*u.alt/1.8));/* il passo segue la velocita' vera: niente piedi che scivolano */
          G.cammina.d=+d.toFixed(2);G.cammina.dPorta=+Math.hypot(PORTA858.x-p.x,PORTA858.z-p.z).toFixed(2);if(G.beat>=4&&G.cammina.kNero==null)G.cammina.kNero=+(d/w.L).toFixed(2);}
        for(const u of uomini)u.mx.update(dt);
        if(F)festa882Fot(s,dt);
        if(D&&S.cap){const a=S.cap.av;if(G.capDeriva==null)G.capDeriva=0;G.capDeriva=Math.max(G.capDeriva,+Math.hypot(a.position.x+1.6,a.position.z-0.6).toFixed(2));a.position.x=-1.6;a.position.z=0.6;G.capQuota=Math.max(G.capQuota||0,+Math.abs(a.position.y).toFixed(3));}PARLA884();SGUARDO891();/* [giro 891] lo sguardo dopo le braccia *//* [giro 884] G.capQuota: quota del capitano (|y| dopo la suola del fotogramma prima), in tutti e due i bracci *//* [giro 879] il capitano resta sul suo punto anche se una clip porta la radice a spasso. Testimone G.capDeriva (prima del ritorno) */
        for(const u of uomini){if(u.chino){alza858(u);china(u);}terra(u);u.om.position.set(u.av.position.x,0.012,u.av.position.z+0.15);}
        if(typeof _spalle146==='function'&&typeof _ossa23==='function')for(const u of uomini){try{if(_spalle146(_ossa23(u.av)))G.spalle++;}catch(_e){}}
        if(F&&_g887())gav887Dopo(s,dt);/* [giro 887] il secchio fra le mani vere, dopo spalle e suola */
        if(S.eroe&&S.eroe.B.pelvis&&(fot%6)===0){S.eroe.av.updateMatrixWorld(true);G.eroe.push([+s.toFixed(2),+S.eroe.B.pelvis.getWorldPosition(_v).y.toFixed(3)]);if(G.eroe.length>200)G.eroe.shift();}
        if((fot%6)===3){let mn=null;for(const u of uomini){if(!u.chino||!u.B.head)continue;u.av.updateMatrixWorld(true);const y=u.B.head.getWorldPosition(_v).y;if(mn==null||y<mn)mn=y;}if(mn!=null){(G.chini=G.chini||[]).push([+s.toFixed(2),+mn.toFixed(3)]);if(G.chini.length>200)G.chini.shift();}}/* [giro 858] testimone (in tutti e due i bracci): la testa piu' bassa dei chini */
        if(fot%30===0)for(const u of uomini){try{if(typeof rifaiPelle240==='function')rifaiPelle240(u.av);}catch(_e){}}}
      /* inquadrature: stanza (carrello lento) · mister dal basso fra i compagni · l'eroe che si alza */
      const b=G.beat;const ex=S.eroe?S.eroe.av.position:null;
      if(F){/* [giro 882] la stanza che balla · il marcatore sotto il secchio · il mister che ride · la foto di gruppo */
        if(b===0){const k=Math.min(1,Math.max(0,s)/TT.gav);_tp.set(2.3-0.6*k,1.7,2.7-0.4*k);_tg.set(-0.1,1.05,-1.2);}
        else if(b===1){let hy=1.7;if(S.marc&&S.marc.B.head){S.marc.av.updateMatrixWorld(true);hy=S.marc.B.head.getWorldPosition(_v).y;}if(_g930()){const c=cam930();_tp.set(c.p[0],c.p[1],c.p[2]);_tg.set(c.g[0],hy+c.g[1],c.g[2]);}/* [giro 930] di tre quarti di lato: il getto scende sulla testa davanti alla camera */else if(_g887()){_tp.set(0.85,1.72,1.45);_tg.set(C882.x+0.15,hy+0.12,C882.z-0.27);}/* [giro 887] marcatore e chi porta il secchio insieme */else{_tp.set(0.7,1.6,1.3);_tg.set(C882.x,hy+0.18,C882.z-0.2);}}
        else if(b===2){let mh=1.7;if(S.mister&&S.mister.B.head){S.mister.av.updateMatrixWorld(true);mh=S.mister.B.head.getWorldPosition(_v).y;}_tp.set(CAMM882.x,CAMM882.y,CAMM882.z);_tg.set(MIS882.x,mh-0.1,MIS882.z);}
        else{_tp.set(0.2,1.6,2.6);_tg.set(0,1.3,-1.2);}}
      else if(D){/* [giro 879] stanza · il capitano visto dalla panca · tu (seduto o in piedi) · la stanza dalla porta se taci */
        if(b===0){const k=Math.min(1,Math.max(0,s)/TT.cap);_tp.set(2.7-0.7*k,1.65-0.1*k,3.2-0.5*k);_tg.set(-0.7,0.95,-2.3);}
        else if(b===1){_tp.set(-0.15,1.32,-0.75);_tg.set(-1.6,1.38,0.6);}
        else if(b===2||sceltaRef.current==='parla'){let hy=1.0;if(S.eroe&&S.eroe.B.head){S.eroe.av.updateMatrixWorld(true);hy=S.eroe.B.head.getWorldPosition(_v).y;}_tp.set(0.5,Math.max(1.1,hy-0.05),-0.5);_tg.set(ex?ex.x:0,Math.max(0.85,hy-0.25),-2.2);}
        else{_tp.set(2.6,1.6,2.4);_tg.set(-0.4,0.95,-2.3);}}
      else if(b===0){const k=Math.min(1,Math.max(0,s)/TT.mister);_tp.set(2.7-0.9*k,1.7-0.1*k,3.2-0.6*k);_tg.set(-0.7,1.0,-2.3);}
      else if(b===1){_tp.set(-0.15,1.42,-0.75);_tg.set(-1.6,1.38,0.6);}
      else if(b>=3&&c858){_tp.set(-0.6,1.7,0.0);_tg.set(ex?ex.x*0.7+PORTA858.x*0.3:2,1.2,ex?ex.z*0.7+3.58*0.3:0);}/* lo sguardo fra l'eroe e la porta: la porta resta in quadro accanto a lui *//* [giro 858] la camminata vista di tre quarti dal centro della stanza: l'eroe esce verso la porta del tunnel */
      else{let hy=1.0;if(S.eroe&&S.eroe.B.head){S.eroe.av.updateMatrixWorld(true);hy=S.eroe.B.head.getWorldPosition(_v).y;}_tp.set(0.5,Math.max(1.15,hy-0.05),-0.55);_tg.set(ex?ex.x:0,Math.max(0.9,hy-0.25),-2.2);if(b===4){const k=Math.min(1,(s-TT.uscita));_tp.x+=2.0*k;_tp.z+=1.2*k;}}
      const snap=(fot<3)||(G._bPrec!==b&&b!==4);G._bPrec=b;
      if(snap){cp.copy(_tp);cg.copy(_tg);}else{cp.lerp(_tp,Math.min(1,dt*1.4));cg.lerp(_tg,Math.min(1,dt*2.2));}
      cam.position.copy(cp);cam.lookAt(cg);
      if(F)gocce893();/* [giro 893] dopo la camera, prima del disegno */
      renderer.render(scene,cam);
      if(F&&G.pronta&&!fotoRef.current&&s>=TT.acqua+0.45)scatta882();/* [giro 882] lo scatto subito dopo il disegno (senza preserveDrawingBuffer) */
      try{if(window.__CPM_G240W&&typeof misuraPelle240==='function')misuraPelle240('spogliatoio-'+b,renderer,scene,cam);}catch(_e){}};
    tick();
    const onR=()=>{try{cam.aspect=W()/H();cam.fov=fovV();cam.updateProjectionMatrix();renderer.setSize(W(),H());}catch(_e){}};window.addEventListener('resize',onR);
    return()=>{alive=false;cancelAnimationFrame(raf);window.removeEventListener('resize',onR);try{if(F)AudioMgr.festa882(false);}catch(_e){}
      try{uomini.forEach(u=>{try{u.mx.stopAllAction();}catch(_e){}});}catch(_e){}
      try{scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const m=Array.isArray(o.material)?o.material:[o.material];m.forEach(x=>{if(x.map)x.map.dispose();x.dispose&&x.dispose();});}});}catch(_e){}
      try{renderer.dispose();}catch(_e){}try{if(renderer.domElement&&renderer.domElement.parentNode)renderer.domElement.parentNode.removeChild(renderer.domElement);}catch(_e){}};
  },[]);
  const nero=beat>=4;
  if(F){/* [giro 882] la festa: titolo, una riga per momento, la foto in polaroid, «Salta» sempre visibile */
    const riga=beat===0?<>🎶 Musica a tutto volume: si balla!</>:beat===1?<>💦 Gavettone {F.marcEroe?<>a <b>te</b></>:F.marcNome?<>a <b>{F.marcNome}</b></>:"al marcatore"}{F.minuto?<> · gol decisivo al {F.minuto}'</>:null}</>:beat===2?<>😂 {F.misterNome} ride: «{F.risata}»</>:null;
    return <div data-cpm="spogliatoio854" data-festa882="1" style={{position:"fixed",inset:0,zIndex:1000,background:"#0b0d12",overflow:"hidden"}}>
    <style>{"@keyframes flash882{0%{opacity:.92}100%{opacity:0}}"}</style>
    <div ref={ref} style={{position:"absolute",inset:0}}/>
    <div style={{position:"absolute",left:0,right:0,top:0,padding:"calc(env(safe-area-inset-top,0px) + 12px) 16px 0",display:"flex",alignItems:"center",justifyContent:"space-between",gap:SP.sm,pointerEvents:"none"}}>
      <div style={{fontFamily:FONT_TV,fontSize:FS.small,fontWeight:800,letterSpacing:1,color:"rgba(255,255,255,0.88)",textTransform:"uppercase",textShadow:"0 1px 3px rgba(0,0,0,0.8)",minWidth:0}}>Festa · {F.etichetta} {F.io}-{F.lo}</div>
      <button data-cpm="salta854" onClick={()=>finisci('salta')} style={{pointerEvents:"auto",flexShrink:0,minHeight:44,minWidth:88,padding:"0 16px",borderRadius:RAD.pill,border:"1px solid rgba(255,255,255,0.35)",background:"rgba(10,12,18,0.62)",color:"#fff",fontWeight:800,fontSize:FS.body,cursor:"pointer"}}>Salta ⏭</button>
    </div>
    <div data-cpm="frase882" style={{position:"absolute",left:16,right:16,bottom:"calc(env(safe-area-inset-bottom,0px) + 28px)",textAlign:"center",opacity:riga?1:0,transition:"opacity .4s",pointerEvents:"none"}}>
      <div style={{display:"inline-block",maxWidth:640,padding:"10px 14px",borderRadius:RAD.md,background:"rgba(8,10,15,0.72)",color:"#fff",fontSize:FS.bodyLg,fontWeight:700,lineHeight:1.3}}>{riga}</div>
    </div>
    {beat>=3&&<div data-cpm="foto882" style={{position:"absolute",left:"50%",top:"46%",transform:"translate(-50%,-50%) rotate(-3deg)",background:"#fff",padding:"10px 10px 34px",borderRadius:RAD.xs,boxShadow:"0 10px 30px rgba(0,0,0,0.55)",width:"min(72vw,300px)",pointerEvents:"none"}}>
      {foto882?<img src={foto882} alt="Foto della festa" onLoad={()=>{try{if(window.__CPM_G854)window.__CPM_G854.polaroid=true;}catch(_e){}}} style={{display:"block",width:"100%",aspectRatio:"4/3",objectFit:"cover"}}/>:<div style={{width:"100%",aspectRatio:"4/3",background:"#1b1e25"}}/>}
      <div style={{position:"absolute",left:0,right:0,bottom:8,textAlign:"center",color:"#222",fontSize:FS.small,fontWeight:800}}>📸 Foto nel diario</div>
    </div>}
    {beat===3&&<div style={{position:"absolute",inset:0,background:"#fff",opacity:0,animation:"flash882 .6s ease-out",pointerEvents:"none"}}/>}
    <div style={{position:"absolute",inset:0,background:"#000",opacity:nero?1:0,transition:"opacity .7s",pointerEvents:"none"}}/>
  </div>;}
  if(D){const es=scelta?esito879(scelta,D):null;/* [giro 879] la scena dopo la sconfitta: niente frase del mister, il capitano e poi la tua scelta */
    return <div data-cpm="spogliatoio854" data-dopo879="1" style={{position:"fixed",inset:0,zIndex:1000,background:"#0b0d12",overflow:"hidden"}}>
    <div ref={ref} style={{position:"absolute",inset:0}}/>
    <div style={{position:"absolute",left:0,right:0,top:0,padding:"calc(env(safe-area-inset-top,0px) + 12px) 16px 0",display:"flex",alignItems:"center",justifyContent:"space-between",pointerEvents:"none"}}>
      <div style={{fontFamily:FONT_TV,fontSize:FS.small,fontWeight:800,letterSpacing:1,color:"rgba(255,255,255,0.82)",textTransform:"uppercase",textShadow:"0 1px 3px rgba(0,0,0,0.8)"}}>Spogliatoio · Sconfitta {D.io}-{D.lo}</div>
      <button data-cpm="salta854" onClick={()=>finisci('salta')} style={{pointerEvents:"auto",minHeight:44,minWidth:88,padding:"0 16px",borderRadius:RAD.pill,border:"1px solid rgba(255,255,255,0.35)",background:"rgba(10,12,18,0.62)",color:"#fff",fontWeight:800,fontSize:FS.body,cursor:"pointer"}}>Salta ⏭</button>
    </div>
    <div data-cpm="frase879" style={{position:"absolute",left:16,right:16,bottom:"calc(env(safe-area-inset-bottom,0px) + 28px)",textAlign:"center",opacity:(beat===1||beat===2||beat===3)?1:0,transition:"opacity .5s",pointerEvents:"none"}}>
      <div style={{display:"inline-block",maxWidth:640,padding:"10px 14px",borderRadius:RAD.md,background:"rgba(8,10,15,0.72)",color:"#fff"}}>
        {beat<3?<>
          <div style={{fontSize:FS.small,fontWeight:800,color:TINTE.oro,marginBottom:4}}>{D.capRuolo} · {D.capNome}</div>
          <div style={{fontSize:FS.bodyLg,fontWeight:700,lineHeight:1.3}}>«{D.frase}»</div>
          {beat===2&&<div data-cpm="scelta879" style={{pointerEvents:"auto",display:"flex",gap:SP.sm,marginTop:SP.md,flexWrap:"wrap",justifyContent:"center"}}>
            <button data-cpm="parla879" onClick={()=>scegli879('parla')} style={{minHeight:52,flex:"1 1 140px",padding:"0 14px",borderRadius:RAD.md,border:"none",background:TINTE.oro,color:"#111",fontWeight:800,fontSize:FS.body,cursor:"pointer"}}>🗣️ Prendi la parola</button>
            <button data-cpm="taci879" onClick={()=>scegli879('taci')} style={{minHeight:52,flex:"1 1 140px",padding:"0 14px",borderRadius:RAD.md,border:"1px solid rgba(255,255,255,0.45)",background:"rgba(255,255,255,0.08)",color:"#fff",fontWeight:800,fontSize:FS.body,cursor:"pointer"}}>🤐 Resta in silenzio</button>
          </div>}
        </>:<>
          {scelta==='parla'?<><div style={{fontSize:FS.small,fontWeight:800,color:TINTE.oro,marginBottom:4}}>Tu</div><div style={{fontSize:FS.bodyLg,fontWeight:700,lineHeight:1.3}}>«{D.parole}»</div></>
            :<div style={{fontSize:FS.bodyLg,fontWeight:700,lineHeight:1.3,fontStyle:"italic"}}>Resti in silenzio.</div>}
          <div data-cpm="reazione879" style={{fontSize:FS.small,color:"rgba(255,255,255,0.85)",marginTop:6}}>{REAZ879[es]||""}</div>
          <div data-cpm="effetto879" style={{fontSize:FS.caption,color:"rgba(255,255,255,0.6)",marginTop:4}}>{EFFETTO879[es]||""}</div>
        </>}
      </div>
    </div>
    <div style={{position:"absolute",inset:0,background:"#000",opacity:nero?1:0,transition:"opacity .8s",pointerEvents:"none"}}/>
  </div>;}
  return <div data-cpm="spogliatoio854" style={{position:"fixed",inset:0,zIndex:1000,background:"#0b0d12",overflow:"hidden"}}>
    <div ref={ref} style={{position:"absolute",inset:0}}/>
    <div style={{position:"absolute",left:0,right:0,top:0,padding:"calc(env(safe-area-inset-top,0px) + 12px) 16px 0",display:"flex",alignItems:"center",justifyContent:"space-between",pointerEvents:"none"}}>
      <div style={{fontFamily:FONT_TV,fontSize:FS.small,fontWeight:800,letterSpacing:1,color:"rgba(255,255,255,0.82)",textTransform:"uppercase",textShadow:"0 1px 3px rgba(0,0,0,0.8)"}}>Spogliatoio · {ETICHETTA854[tipo]||""}</div>
      <button data-cpm="salta854" onClick={()=>finisci('salta')} style={{pointerEvents:"auto",minHeight:44,minWidth:88,padding:"0 16px",borderRadius:RAD.pill,border:"1px solid rgba(255,255,255,0.35)",background:"rgba(10,12,18,0.62)",color:"#fff",fontWeight:800,fontSize:FS.body,cursor:"pointer"}}>Salta ⏭</button>
    </div>
    <div data-cpm="frase854" style={{position:"absolute",left:16,right:16,bottom:"calc(env(safe-area-inset-bottom,0px) + 28px)",textAlign:"center",opacity:(beat===1||beat===2)?1:0,transition:"opacity .5s",pointerEvents:"none"}}>
      <div style={{display:"inline-block",maxWidth:640,padding:"10px 14px",borderRadius:RAD.md,background:"rgba(8,10,15,0.72)",color:"#fff"}}>
        <div style={{fontSize:FS.small,fontWeight:800,color:TINTE.oro,marginBottom:4}}>{nomeMister}</div>
        <div style={{fontSize:FS.bodyLg,fontWeight:700,lineHeight:1.3}}>«{frase}»</div>
      </div>
    </div>
    <div style={{position:"absolute",inset:0,background:"#000",opacity:nero?1:0,transition:"opacity .9s",pointerEvents:"none"}}/>
  </div>;
}
/* banco di prova: monta la scena da sola in un contenitore (solo ?cpmtest=1) */
try{if(typeof window!=='undefined'&&typeof _CPM_TEST!=='undefined'&&_CPM_TEST){window.__CPM_CONTA854=contaSpogliatoio854;window.__CPM_879={conta:contaSconfitta879,settimana:settimana879,esito:esito879,dati:datiSconfitta879,SPOG879};window.__CPM_882={conta:contaFesta882,gol:golDecisivo882,dati:datiFesta882,voce:vocefesta882,capFoto:capFoto882,T:TEMPI882};window.__CPM_APRI854=(p)=>{try{if(!_g854())return null;let el=document.getElementById('banco854');if(el){try{el._r.unmount();}catch(_e){}el.remove();}
  el=document.createElement('div');el.id='banco854';document.body.appendChild(el);const r=ReactDOM.createRoot(el);el._r=r;r.render(React.createElement(Spogliatoio854,Object.assign({},p,{onFine:(come)=>{try{window.__CPM_FINE854=come;}catch(_e){}}})));return true;}catch(e){return String(e&&e.message||e);}};}}catch(_e854){}
/* [giro 862 · PO-976 «L'ufficio del mister», decisione PO 07/12 22:19 «Sì, ma più piccola»] I COLLOQUI IMPORTANTI NELL'UFFICIO.
   Solo tre temi (panchina, fiducia, rinnovo: ufficio862) diventano una breve scena 3D: stanza procedurale (scrivania, lavagna con la
   tattica, finestra sul campo), il mister in GIACCA (lo stesso abito della panchina, _vesti573 del giro 573/581) con la pelle e i capelli
   della sua figurina (figurina240, tipo «mister», chiave = nome del mister come NpcFaceCoach), UNA sola posa (la clip `idle` del pacchetto
   dei corpi, nessun asset in piu'). Testo e risposte restano quelli della finestra, sotto la scena; «Salta» toglie la scena e lascia la
   finestra normale. Sotto ?cpmtest=1 la scena e' spenta salvo window.__CPM_UFFICIO862 (i guardiani della carriera vedono la finestra di
   prima). Rosso window.__CPM_NO_G862 = sempre la finestra di prima. Testimone window.__CPM_UFF862. */
const _g862=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G862);
if(typeof RESA240!=='undefined'&&!RESA240.ufficio)RESA240.ufficio=(typeof window!=='undefined'&&window.__CPM_NO_G869)?[2.75,1.76,1.50]:[2.53,1.37,1.13];/* [giro 869] col mister che alza la testa il viso prende piu' luce dall'alto: ritarata col metro di pelle-240 (ufficio-862 con CPM_RESA: 10,8 → 3,7); il rosso torna a quella del 862 *//* compensazione delle luci dell'ufficio per la pelle (giro 240): MISURATA col metro di pelle-240 (ufficio-862, CPM_RESA): [1,1,1] 23,3 · [2.45,1.98,1.85] 10,3 · questa 2,7 dal ritratto */
const UFFICIO862_TEMI={panchina:"Panchina",fiducia:"Fiducia",rinnovo:"Rinnovo"};
function ufficio862(tipo,dato){try{if(!_g862())return null;
  if(tipo==="mister"){const t=dato&&dato.dialogue&&dato.dialogue.ufficio;return UFFICIO862_TEMI[t]?t:null;}
  if(tipo==="verifica"){const p=dato&&dato.perf;return p==="bad"?"panchina":p==="excellent"?"fiducia":null;}
  return null;}catch(_e){return null;}}
function _scena862(){try{if(!_g862()||typeof THREE==='undefined'||typeof window==='undefined')return false;
  if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&!window.__CPM_UFFICIO862)return false;
  if(window.__CPM_GLB===false)return false;try{if(localStorage.getItem('cpm-glb')==='0'||/[?&]glb=0\b/.test(window.location.search||''))return false;}catch(_e){}
  return true;}catch(_e){return false;}}
function UfficioStage862({club=null,coachName="mister",tema="fiducia"}){
  const ref=React.useRef(null);
  React.useEffect(()=>{
    const host=ref.current;if(!host||typeof THREE==='undefined')return;
    const T=THREE;let alive=true,raf=0;
    let renderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:false});}catch(_e){return;}
    const W=()=>host.clientWidth||360,H=()=>host.clientHeight||300;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.setSize(W(),H());
    host.appendChild(renderer.domElement);renderer.domElement.style.cssText="position:absolute;inset:0;width:100%;height:100%;";
    const stato={tema,pronta:false,corpi:0,figurina:false,abito:null,clip:null,stanza:false,t:0};try{window.__CPM_UFF862=stato;}catch(_e){}
    const scene=new T.Scene();scene.background=new T.Color(0x1a1d24);
    if(typeof sviluppoColore178==='function')sviluppoColore178(renderer,scene,{luce:1,nome:'ufficio862'});
    const cam=new T.PerspectiveCamera(38,W()/H(),0.1,60);
    const homeHex=(club&&club.c)||"#6c1f2e",awayHex=(club&&club.c2)||"#f5f5f5";
    const tela=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.anisotropy=4;return t;};
    const box=(w,h,d,mat,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);scene.add(m);return m;};
    /* ── la stanza: pavimento in legno, pareti, soffitto ── */
    const parquet=tela(256,256,(g)=>{for(let i=0;i<8;i++){g.fillStyle=["#6b4a2e","#74512f","#5f4128","#6f4c2c"][i%4];g.fillRect(0,i*32,256,32);g.fillStyle="rgba(0,0,0,0.25)";g.fillRect(0,i*32,256,1.5);for(let k=0;k<3;k++){g.fillRect(((i*97+k*83)%256),i*32,1.5,32);}}});
    parquet.wrapS=parquet.wrapT=T.RepeatWrapping;parquet.repeat.set(3,3);
    const pav=new T.Mesh(new T.PlaneGeometry(8,8),new T.MeshStandardMaterial({map:parquet,roughness:0.8}));pav.rotation.x=-Math.PI/2;scene.add(pav);
    const muroM=new T.MeshStandardMaterial({color:0xd9d2c4,roughness:0.95});
    box(8,3.2,0.1,muroM,0,1.6,-2.3);box(0.1,3.2,8,muroM,-3.2,1.6,0);box(0.1,3.2,8,muroM,3.2,1.6,0);
    const sof=new T.Mesh(new T.PlaneGeometry(8,8),new T.MeshStandardMaterial({color:0xeeeae2,roughness:1}));sof.rotation.x=Math.PI/2;sof.position.y=3.0;scene.add(sof);
    box(8,0.1,0.04,new T.MeshStandardMaterial({color:homeHex,roughness:0.7}),0,1.05,-2.24);/* la fascia nel colore del club */
    /* ── la finestra sul campo (a destra, dietro il mister): tribuna, prato a strisce, linee ── */
    const vista=tela(512,288,(g,w,h)=>{const s=g.createLinearGradient(0,0,0,h*0.32);s.addColorStop(0,"#7fb3e6");s.addColorStop(1,"#cfe5f7");g.fillStyle=s;g.fillRect(0,0,w,h*0.32);
      g.fillStyle="#5d6470";g.fillRect(0,h*0.22,w,h*0.16);for(let x=0;x<w;x+=6){g.fillStyle=(x/6)%3?"rgba(255,255,255,0.10)":"rgba(0,0,0,0.12)";g.fillRect(x,h*0.23,3,h*0.14);}
      g.fillStyle=homeHex;g.fillRect(0,h*0.36,w,h*0.025);
      for(let i=0;i<10;i++){g.fillStyle=i%2?"#3f8a2c":"#4a9a33";g.fillRect(0,h*0.385+i*h*0.0615,w,h*0.0615);}
      g.strokeStyle="rgba(255,255,255,0.85)";g.lineWidth=2;g.beginPath();g.moveTo(w*0.04,h*0.42);g.lineTo(w*0.96,h*0.42);g.moveTo(w*0.5,h*0.42);g.lineTo(w*0.5,h);g.stroke();
      g.beginPath();g.ellipse(w*0.5,h*0.7,w*0.12,h*0.09,0,0,Math.PI*2);g.stroke();});
    const finX=1.75,finY=1.65;
    const vetro=new T.Mesh(new T.PlaneGeometry(2.0,1.3),new T.MeshBasicMaterial({map:vista}));vetro.position.set(finX,finY,-2.24);scene.add(vetro);
    const telaio=new T.MeshStandardMaterial({color:0x2b2f36,roughness:0.5,metalness:0.4});
    box(2.1,0.06,0.06,telaio,finX,finY+0.68,-2.2);box(2.1,0.06,0.06,telaio,finX,finY-0.68,-2.2);box(0.06,1.4,0.06,telaio,finX-1.02,finY,-2.2);box(0.06,1.4,0.06,telaio,finX+1.02,finY,-2.2);box(0.04,1.3,0.04,telaio,finX,finY,-2.2);
    /* ── la lavagna con la tattica (a sinistra) ── */
    const tatt=tela(512,320,(g,w,h)=>{g.fillStyle="#1f3b2d";g.fillRect(0,0,w,h);g.strokeStyle="rgba(240,240,240,0.75)";g.lineWidth=3;g.strokeRect(24,20,w-48,h-40);
      g.beginPath();g.moveTo(w/2,20);g.lineTo(w/2,h-20);g.stroke();g.beginPath();g.arc(w/2,h/2,40,0,Math.PI*2);g.stroke();g.strokeRect(24,h/2-70,60,140);g.strokeRect(w-84,h/2-70,60,140);
      g.font="900 26px Arial";g.textAlign="center";g.textBaseline="middle";
      [[110,80],[110,160],[110,240],[180,115],[180,205],[230,160],[300,70],[300,250],[330,160]].forEach(p=>{g.fillStyle="#f2f2f2";g.fillText("O",p[0],p[1]);});
      [[380,110],[380,210],[420,160]].forEach(p=>{g.fillStyle="#f87171";g.fillText("X",p[0],p[1]);});
      g.strokeStyle="#fde68a";g.lineWidth=3;const fr=(a,b,c,d)=>{g.beginPath();g.moveTo(a,b);g.quadraticCurveTo((a+c)/2,(b+d)/2-30,c,d);g.stroke();const an=Math.atan2(d-b,c-a);g.beginPath();g.moveTo(c,d);g.lineTo(c-12*Math.cos(an-0.4),d-12*Math.sin(an-0.4));g.moveTo(c,d);g.lineTo(c-12*Math.cos(an+0.4),d-12*Math.sin(an+0.4));g.stroke();};
      fr(300,70,400,95);fr(230,160,345,150);fr(300,250,395,225);
      g.fillStyle="rgba(240,240,240,0.8)";g.font="700 22px Arial";g.textAlign="left";g.fillText("4-3-3",34,h-36);});
    const lav=new T.Mesh(new T.PlaneGeometry(1.6,1.0),new T.MeshStandardMaterial({map:tatt,roughness:0.9}));lav.position.set(-1.7,1.7,-2.23);scene.add(lav);
    box(1.68,0.05,0.05,telaio,-1.7,2.22,-2.2);box(1.68,0.05,0.05,telaio,-1.7,1.18,-2.2);box(0.05,1.06,0.05,telaio,-2.53,1.7,-2.2);box(0.05,1.06,0.05,telaio,-0.87,1.7,-2.2);
    /* ── la scrivania (il mister ci sta dietro) e la sedia ── */
    const legno=new T.MeshStandardMaterial({color:0x4a3221,roughness:0.6}),piano=new T.MeshStandardMaterial({color:0x3a2618,roughness:0.45});
    box(1.9,0.05,0.85,piano,0,0.76,0.05);box(1.9,0.68,0.05,legno,0,0.39,0.46);box(0.05,0.72,0.8,legno,-0.92,0.37,0.05);box(0.05,0.72,0.8,legno,0.92,0.37,0.05);
    const carta=new T.MeshStandardMaterial({color:0xf4f1ea,roughness:0.95});
    const fogli=box(0.3,0.006,0.21,carta,-0.35,0.788,0.2);fogli.rotation.y=0.18;box(0.3,0.006,0.21,carta,-0.33,0.794,0.21).rotation.y=0.05;
    box(0.36,0.02,0.24,new T.MeshStandardMaterial({color:0x2a2d33,roughness:0.4,metalness:0.5}),0.42,0.795,0.12).rotation.y=-0.25;/* il portatile chiuso */
    {const tz=new T.Mesh(new T.CylinderGeometry(0.04,0.035,0.09,14),new T.MeshStandardMaterial({color:0xf3f3f3,roughness:0.4}));tz.position.set(0.7,0.83,0.3);scene.add(tz);}
    {const asta=new T.Mesh(new T.CylinderGeometry(0.006,0.006,0.32,6),telaio);asta.position.set(-0.75,0.94,-0.05);scene.add(asta);
      const gag=new T.Mesh(new T.PlaneGeometry(0.2,0.13),new T.MeshStandardMaterial({color:homeHex,side:T.DoubleSide,roughness:0.8}));gag.position.set(-0.65,1.02,-0.05);scene.add(gag);}/* il gagliardetto del club */
    {const sed=new T.MeshStandardMaterial({color:0x1d1f24,roughness:0.6});box(0.55,0.08,0.5,sed,0,0.5,-0.72);box(0.55,0.75,0.07,sed,0,0.92,-0.98);}
    /* ── luci: il giorno dalla finestra, una plafoniera calda ── */
    scene.add(new T.AmbientLight(0xc8ccd6,0.55));
    const sole=new T.DirectionalLight(0xfff4e0,0.9);sole.position.set(2.2,2.6,-1.2);scene.add(sole);
    const dav=new T.DirectionalLight(0xffffff,0.55);dav.position.set(-0.6,2.0,3.0);scene.add(dav);
    const pl=new T.PointLight(0xffe2b8,0.45,9);pl.position.set(0,2.8,0.6);scene.add(pl);
    stato.stanza=true;
    cam.position.set(0.15,1.46,3.25);const guarda=new T.Vector3(0,1.3,-0.6);cam.lookAt(guarda);
    /* ── il mister ── */
    let corpo=null,mx=null;const base869={},_hp869=new T.Vector3();
    const _pr=(typeof loadGLB==='function'&&typeof corpoCG23==='function'&&window.__CPM_GLB!==false)?loadGLB('./assets/cgtrader-review-lod1-kit-adapter.glb'):Promise.resolve(null);
    Promise.all([_pr,(typeof voltiPronti225==='function')?voltiPronti225(4000):null]).then(([pkg])=>{if(!pkg||!alive)return;
      try{const chiave=String(coachName||'mister');const sf=(typeof staff553==='function')?staff553(chiave,null):null;const m=sf&&sf.casaM;
        const alt=(m&&m.h)||1.78;const av=corpoCG23(pkg,{shirt:'#232a35',shorts:'#171b22',socks:'#12141a',altezza:alt});if(!av)return;
        const K=(typeof kitCG489==='function')?kitCG489(new Map()):null;
        const kitCasa=(typeof buildKit==='function')?buildKit(homeHex):{shirt:homeHex,shorts:awayHex,socks:homeHex,shoes:'#141418'};
        try{if(K){K._applyHyperKit(av,{shirt:'#232a35',shorts:'#171b22',socks:'#12141a',shoes:'#0b0b0d',pattern:'solid'},null);const ab=K._vesti573&&K._vesti573(av,(typeof abitoMister==='function')?abitoMister('giacca'):'giacca',kitCasa);stato.abito=ab&&ab.abito||null;/* [mister in tuta 09/12] */}}catch(_e){}
        const ap=(m&&m.ap)||((typeof appearanceFromSeed==='function'&&typeof _slugVolto==='function')?appearanceFromSeed(hashStr('mister/'+_slugVolto(chiave))):null);
        try{if(typeof cgCorporatura==='function')cgCorporatura(av,{girth:(ap&&ap.girth)||1});}catch(_e){}
        const fg=(typeof figurina240==='function')?figurina240(av,chiave,'ufficio','mister','mister'):null;
        if(fg)stato.figurina=true;else{try{if(ap&&typeof cgCapelli142==='function')cgCapelli142(av,ap);}catch(_e){}}
        if(av.userData.chi240)av.userData.chi240.tipo='mister';
        av.position.set(0,0,-0.62);av.rotation.y=0;scene.add(av);corpo=av;stato.corpi=1;
        /* [giro 869 · PO-1090] la base di collo e testa PRIMA della clip: a ogni fotogramma si riparte da li' (invariante 261), poi clip, spalle e sguardo */
        av.traverse(o=>{if(o.isBone&&(o.name==='head'||o.name==='neck_01')&&!base869[o.name])base869[o.name]={b:o,q:o.quaternion.clone()};});
        mx=new T.AnimationMixer(av);const clip=(pkg.animations||[]).find(c=>c&&c.name==='idle');
        if(clip){const a=mx.clipAction(clip);a.timeScale=(window.__CPM_NO_G876F)?0.6:0.02;a.play();stato.clip='idle';}/* [tuta 14/12, PO «si muove mentre parla»] la posa d'attesa a 0,6 faceva dondolare mani e testa mentre il mister parla (a bordo campo misurato 22 e 10 cm in 3 s): ora a 0,02: mani e testa sotto il mezzo centimetro in 3 s, un respiro appena (la clip non va in pausa: invariante 261). Rosso __CPM_NO_G876F */
        stato.pronta=true;}catch(_e){try{console.warn('[CPM-862] mister',_e&&_e.message);}catch(_ee){}}});
    const clock=new T.Clock();let el=0,fot=0;const _cp=new T.Vector3();
    const tick=()=>{if(!alive)return;raf=requestAnimationFrame(tick);const dt=Math.min(0.05,clock.getDelta());el+=dt;fot++;stato.t=+el.toFixed(2);
      const k=Math.min(1,el/6),e=k*k*(3-2*k);_cp.set(0.15-0.1*e,1.46-0.02*e,3.25-0.35*e);cam.position.copy(_cp);cam.lookAt(guarda);/* un avvicinamento lento, poi ferma */
      if(corpo){for(const k in base869)base869[k].b.quaternion.copy(base869[k].q);}/* [giro 869] collo e testa riscritti in assoluto: la correzione non si somma mai a quella del fotogramma prima */
      if(mx)mx.update(dt);
      if(corpo&&typeof _spalle146==='function'&&typeof _ossa23==='function'){try{_spalle146(_ossa23(corpo));}catch(_e){}}
      /* [giro 869 · PO-1090 «testa bassa»] la clip idle guarda a terra (giro 564: 23-34° sotto l'orizzonte): DOPO la regola delle spalle il mister
         alza la testa verso la camera, cioe' verso il giocatore seduto davanti alla scrivania (mira = angolo vero testa→camera). Rosso __CPM_NO_G869. */
      if(corpo&&typeof sguardo564==='function'){try{const g869=!(typeof window!=='undefined'&&window.__CPM_NO_G869);const hb=base869.head&&base869.head.b;
        let mira=4;if(hb){hb.getWorldPosition(_hp869);mira=Math.asin(Math.max(-1,Math.min(1,(_hp869.y-cam.position.y)/Math.max(1e-3,_hp869.distanceTo(cam.position)))))*180/Math.PI;}
        const s0=sguardo564(corpo,corpo);if(g869&&typeof alzaTesta564==='function'){alzaTesta564(corpo,corpo,mira);alzaTesta564(corpo,corpo,mira);}/* due passi: la prima stima non e' lineare (misurato: 2,4° di scarto dopo uno) */
        if((fot%10)===0||fot<5){const s1=sguardo564(corpo,corpo);stato.sguardo0=s0==null?null:+s0.toFixed(1);stato.sguardo=s1==null?null:+s1.toFixed(1);stato.mira869=+mira.toFixed(1);}}catch(_e){}}
      renderer.render(scene,cam);
      try{if(corpo&&window.__CPM_G869W&&typeof misuraCalotta869==='function')misuraCalotta869(corpo,renderer,scene,cam);}catch(_e){}
      try{if(window.__CPM_G240W&&typeof misuraPelle240==='function')misuraPelle240('ufficio',renderer,scene,cam);}catch(_e){}
      if(corpo&&((fot%20)===0||fot<90)&&typeof rifaiPelle240==='function'){try{rifaiPelle240(corpo);}catch(_e){}}};
    tick();
    const onR=()=>{try{cam.aspect=W()/H();cam.updateProjectionMatrix();renderer.setSize(W(),H());}catch(_e){}};
    window.addEventListener('resize',onR);let ro=null;try{if(typeof ResizeObserver!=='undefined'){ro=new ResizeObserver(onR);ro.observe(host);}}catch(_e){}
    return()=>{alive=false;cancelAnimationFrame(raf);window.removeEventListener('resize',onR);try{if(ro)ro.disconnect();}catch(_e){}
      try{if(mx)mx.stopAllAction();}catch(_e){}
      try{scene.traverse(o=>{if(o.geometry)o.geometry.dispose();
        if(o.material){const m=Array.isArray(o.material)?o.material:[o.material];m.forEach(x=>{if(x.map)x.map.dispose();x.dispose&&x.dispose();});}});}catch(_e){}
      try{renderer.dispose();}catch(_e){}
      try{if(renderer.domElement&&renderer.domElement.parentNode)renderer.domElement.parentNode.removeChild(renderer.domElement);}catch(_e){}
      try{if(window.__CPM_UFF862===stato)window.__CPM_UFF862=null;}catch(_e){}};
  },[tema,coachName]);
  return <div ref={ref} style={{position:"absolute",inset:0,overflow:"hidden",background:"#1a1d24"}}/>;
}
/* la cornice: con un tema e la scena possibile, schermo pieno con la stanza sopra e la finestra del colloquio sotto; altrimenti (o dopo
   «Salta») la Modal di sempre con lo stesso contenuto. */
function UfficioColloquio862({tema=null,club=null,coachName="mister",width=420,style=null,children}){
  const [salta,setSalta]=React.useState(false);
  const on=!!tema&&!salta&&_scena862();
  if(!on)return <Modal open dismissable={false} width={width} style={style||{}}>{children}</Modal>;
  return ReactDOM.createPortal(
    <div data-cpm="ufficio862" data-tema={tema} style={{position:"fixed",inset:0,zIndex:9998,background:TH.bg,display:"flex",flexDirection:"column",paddingTop:"env(safe-area-inset-top)",paddingBottom:"env(safe-area-inset-bottom)"}}>
      <div style={{position:"relative",flex:"0 0 42%",minHeight:180,overflow:"hidden"}}>
        <UfficioStage862 club={club} coachName={coachName} tema={tema}/>
        <div style={{position:"absolute",left:12,top:10,padding:"3px 10px",borderRadius:RAD.pill,background:"rgba(0,0,0,0.55)",color:"#fff",fontSize:FS.caption,fontWeight:FW.bold,letterSpacing:1,textTransform:"uppercase"}}>Ufficio del mister · {UFFICIO862_TEMI[tema]||""}</div>
        <button data-cpm="ufficio862-salta" onClick={()=>setSalta(true)} style={{position:"absolute",right:10,top:8,minHeight:36,padding:"6px 14px",borderRadius:RAD.pill,border:"1px solid rgba(255,255,255,0.5)",background:"rgba(0,0,0,0.55)",color:"#fff",fontSize:FS.small,fontWeight:FW.bold,cursor:"pointer",fontFamily:"inherit"}}>Salta ›</button>
      </div>
      <div style={{flex:"1 1 auto",overflowY:"auto",padding:"14px 16px 18px",maxWidth:width+40,width:"100%",margin:"0 auto",boxSizing:"border-box",...(style||{})}}>{children}</div>
    </div>,document.body);
}
/* ══ [giro 863 · PO-977 «Gli impegni fuori dal campo diventano scene»] ══
   Quando l'eroe ACCETTA uno di quattro impegni che esistono gia' (spot del brand, visita all'ospedale, visita alla scuola calcio,
   evento della fondazione), dopo la scelta parte una scena 3D di DURATA863 ms, con «Salta» sempre visibile. Testo ed effetti della
   scelta NON cambiano: la scena parte dopo che handleImpulseChoice li ha gia' applicati, e non scrive nulla nel salvataggio.
   Corpi: lo stesso pacchetto CGTrader del ritiro (lod1) e le clip «rohr» (palleggio, applausi) gia' nel gioco: nessun file nuovo.
   L'eroe prende pelle e capelli dalla sua figurina (figurina240, compensazione RESA240.impegno misurata dal guardiano impegni-863);
   i bambini e le comparse hanno aspetto seedato (nessun nome). Il marchio dello spot e' inventato (MARCHI863, audit-copyright).
   Sul banco (?cpmtest=1) la scena parte solo se la sonda arma window.__CPM_IMPEGNI863: altrimenti i guardiani che scelgono la prima
   risposta di un impulso troverebbero un velo di 9 s sopra la schermata. Rosso window.__CPM_NO_G863 = nessuna scena (com'era). */
function _g863(){try{return !(typeof window!=='undefined'&&window.__CPM_NO_G863);}catch(_e){return true;}}
const IMPEGNI863={wi_sponsor_pers:{0:'spot'},wi_ospedale:{0:'ospedale'},wi_giovani_accademia:{0:'scuola'},wi_beneficenza:{0:'beneficenza',1:'beneficenza'}};
const DURATA863=9000;
/* compensazione delle luci sul viso dell'eroe, una per scena (la regia e' una, ma l'eroe e' girato e illuminato in modo diverso): MISURATA col
   guardiano impegni-863 (CPM_SOLO=<tipo> CPM_RESA=r,g,b), viso reso contro figurina. */
Object.assign(RESA240,{'impegno-spot':[1.45,1.08,0.93],'impegno-scuola':[1.45,1.08,0.93],'impegno-ospedale':[1.23,0.65,0.48],'impegno-beneficenza':[1.28,0.72,0.56]});
const MARCHI863=["Altrevia","Kavrel Sport","Nordalpa"];
const TITOLI863={spot:"Sul set dello spot",ospedale:"In visita al reparto pediatrico",scuola:"Alla scuola calcio",beneficenza:"Sul palco della fondazione"};
function impegno863(id,i){try{if(!_g863()||!id)return null;if(typeof _CPM_TEST!=='undefined'&&_CPM_TEST&&!(typeof window!=='undefined'&&window.__CPM_IMPEGNI863))return null;const m=IMPEGNI863[id];return (m&&m[i])||null;}catch(_e){return null;}}
function marchio863(nome){let h=0;const k=String(nome||'eroe');for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))|0;return MARCHI863[Math.abs(h)%MARCHI863.length];}
function ImpegnoStage863({tipo="spot",club=null,avatarId=0,nome="",heroNum=0,stagione=1}){
  const ref=React.useRef(null);
  React.useEffect(()=>{
    const host=ref.current;if(!host||typeof THREE==='undefined')return;
    const T=THREE;let alive=true,raf=0;
    const stato={tipo,pronta:false,corpi:0,figurina:false,marchio:tipo==='spot'?marchio863(nome):null,clip:null,fotogrammi:0,palla:null,t0:performance.now()};
    try{window.__CPM_IMP863=stato;}catch(_e){}
    let renderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:false});}catch(_e){return;}
    const W=()=>host.clientWidth||360,H=()=>host.clientHeight||640;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.setSize(W(),H());
    host.appendChild(renderer.domElement);renderer.domElement.style.cssText="position:absolute;inset:0;width:100%;height:100%;";
    const scene=new T.Scene();
    if(typeof sviluppoColore178==='function')sviluppoColore178(renderer,scene,{luce:1.6,nome:'impegno863'});
    const cam=new T.PerspectiveCamera(40,W()/H(),0.1,200);
    const _fov=()=>{const a=cam.aspect;cam.fov=a<0.62?Math.min(68,2*Math.atan(Math.tan(20*Math.PI/180)*0.62/a)*180/Math.PI):40;cam.updateProjectionMatrix();};_fov();
    const seme=Math.abs(hashStr(String((club&&club.id)||"x")+"|i863|"+tipo+"|"+stagione));
    const R=n=>(((Math.imul((seme+Math.imul(n,2654435761))>>>0,1664525)+1013904223)>>>0)/4294967296);
    const homeHex=(club&&club.c)||"#6c1f2e",awayHex=(club&&club.c2)||"#f5f5f5";
    const kitCasa=(typeof buildKit==='function')?buildKit(homeHex):{shirt:homeHex,shorts:awayHex,socks:homeHex,shoes:'#141418'};
    const testo=(txt,w,h,bg,fg,font)=>{const c=document.createElement("canvas");c.width=1024;c.height=Math.round(1024*h/w);const g=c.getContext("2d");g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);
      g.fillStyle=fg;g.font=font||("900 "+Math.round(c.height*0.5)+"px 'Barlow Condensed',Arial,sans-serif");g.textAlign="center";g.textBaseline="middle";g.fillText(txt,c.width/2,c.height*0.54,c.width*0.92);
      return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:new T.CanvasTexture(c),roughness:0.85}));};
    const box=(w,h,d,col,x,y,z,opz)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial(Object.assign({color:col,roughness:0.8},opz||{})));m.position.set(x,y,z);scene.add(m);return m;};
    /* ── luci: una sola regia per le quattro scene (la compensazione della pelle e' una) ── */
    scene.add(new T.HemisphereLight(0xeef2ff,0x50463c,0.75));
    const key=new T.DirectionalLight(0xfff1e0,1.0);key.position.set(2.5,5,6);scene.add(key);
    const fill=new T.DirectionalLight(0xd6e4ff,0.45);fill.position.set(-4,3,4);scene.add(fill);
    const rim=new T.DirectionalLight(0xffffff,0.35);rim.position.set(0,4,-5);scene.add(rim);
    const matOmbra=new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.28,depthWrite:false});
    const ombra=(x,z,k)=>{const o=new T.Mesh(new T.CircleGeometry(0.42,18),matOmbra);o.rotation.x=-Math.PI/2;o.position.set(x,0.012,z);o.scale.setScalar(k||1);scene.add(o);return o;};
    const pallaTex=(()=>{const c=document.createElement("canvas");c.width=64;c.height=32;const g=c.getContext("2d");g.fillStyle="#f6f6f6";g.fillRect(0,0,64,32);g.fillStyle="#1b1f2a";[[8,8],[24,22],[40,8],[56,22],[24,2],[56,2],[8,30],[40,30]].forEach(p=>{g.beginPath();g.arc(p[0],p[1],4.2,0,Math.PI*2);g.fill();});return new T.CanvasTexture(c);})();
    const faiPalla=(x,y,z)=>{const b=new T.Mesh(new T.SphereGeometry(0.11,16,12),new T.MeshStandardMaterial({map:pallaTex,roughness:0.55}));b.position.set(x,y,z);scene.add(b);return b;};
    /* ── la scenografia di ciascun impegno ── */
    let camA=[0,1.55,7.2],camB=[0.5,1.4,4.2],guarda=[0,1.05,0];
    if(tipo==="spot"){scene.background=new T.Color(0x1a1d24);
      /* fondale curvo bianco (limbo) */
      const lim=new T.Mesh(new T.CylinderGeometry(6,6,6,40,1,true,Math.PI*0.6,Math.PI*0.8),new T.MeshStandardMaterial({color:0xf3f3f1,roughness:0.95,side:T.BackSide}));lim.position.set(0,3,1.2);scene.add(lim);
      const pav=new T.Mesh(new T.CircleGeometry(6.2,40),new T.MeshStandardMaterial({color:0xeeeeec,roughness:0.9}));pav.rotation.x=-Math.PI/2;scene.add(pav);
      /* il marchio inventato sul fondale, con un segno semplice (un anello e una barra) */
      const mc=stato.marchio;{const c=document.createElement("canvas");c.width=1024;c.height=384;const g=c.getContext("2d");g.clearRect(0,0,1024,384);g.strokeStyle=homeHex;g.lineWidth=26;g.beginPath();g.arc(170,192,92,0,Math.PI*2);g.stroke();g.fillStyle=homeHex;g.fillRect(118,180,104,24);
        g.fillStyle="#15181f";g.font="900 150px 'Barlow Condensed',Arial,sans-serif";g.textAlign="left";g.textBaseline="middle";g.fillText(mc.toUpperCase(),300,200,700);
        const m=new T.Mesh(new T.PlaneGeometry(4.2,1.575),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true}));m.position.set(0,2.55,-4.3);m.userData.marchio863=mc;scene.add(m);}
      /* due softbox sui cavalletti, la telecamera sul treppiede con la luce rossa, l'asta del microfono */
      [[-2.6,1.2],[2.6,-1.2]].forEach(([x,r])=>{const g=new T.Group();g.position.set(x,0,0.8);g.rotation.y=r*0.6;scene.add(g);
        const asta=new T.Mesh(new T.CylinderGeometry(0.025,0.025,2.1,8),new T.MeshStandardMaterial({color:0x22252c,roughness:0.6}));asta.position.y=1.05;g.add(asta);
        const sb=new T.Mesh(new T.BoxGeometry(0.9,0.7,0.12),new T.MeshStandardMaterial({color:0xffffff,emissive:0xfff4e0,emissiveIntensity:0.9}));sb.position.set(0,2.2,0);g.add(sb);
        const cor=new T.Mesh(new T.BoxGeometry(0.96,0.76,0.3),new T.MeshStandardMaterial({color:0x111318,roughness:0.7}));cor.position.set(0,2.2,-0.22);g.add(cor);});
      const tc=new T.Group();tc.position.set(-1.25,0,2.6);tc.rotation.y=0.35;scene.add(tc);
      [0,2.1,4.2].forEach(a=>{const l=new T.Mesh(new T.CylinderGeometry(0.02,0.02,1.35,6),new T.MeshStandardMaterial({color:0x1d2026}));l.position.set(Math.sin(a)*0.22,0.62,Math.cos(a)*0.22);l.rotation.set(Math.cos(a)*0.17,0,-Math.sin(a)*0.17);tc.add(l);});
      const corpo=new T.Mesh(new T.BoxGeometry(0.28,0.24,0.46),new T.MeshStandardMaterial({color:0x202329,roughness:0.5}));corpo.position.y=1.38;tc.add(corpo);
      const ob=new T.Mesh(new T.CylinderGeometry(0.08,0.09,0.22,14),new T.MeshStandardMaterial({color:0x0b0c0f,roughness:0.3,metalness:0.4}));ob.rotation.x=Math.PI/2;ob.position.set(0,1.38,-0.33);tc.add(ob);
      const rec=new T.Mesh(new T.SphereGeometry(0.025,8,6),new T.MeshBasicMaterial({color:0xff2020}));rec.position.set(0.1,1.53,-0.12);tc.add(rec);stato._rec=rec;
      camA=[0.2,1.45,6.2];camB=[0.45,1.3,3.3];guarda=[0,1.0,0];}
    else if(tipo==="ospedale"){scene.background=new T.Color(0xdfe9ee);
      const pav=new T.Mesh(new T.PlaneGeometry(12,10),new T.MeshStandardMaterial({color:0xcfd8dc,roughness:0.6}));pav.rotation.x=-Math.PI/2;scene.add(pav);
      const muro=new T.Mesh(new T.PlaneGeometry(12,4),new T.MeshStandardMaterial({color:0xbfe1d6,roughness:0.95}));muro.position.set(0,2,-3.2);scene.add(muro);
      /* i disegni dei bambini appesi al muro: figure semplici, colori del club e pastelli */
      for(let i=0;i<5;i++){const c=document.createElement("canvas");c.width=128;c.height=96;const g=c.getContext("2d");g.fillStyle="#fffdf6";g.fillRect(0,0,128,96);
        g.fillStyle=["#facc15","#60a5fa",homeHex,"#f472b6","#34d399"][i];g.beginPath();g.arc(30+R(10+i)*60,30,14,0,Math.PI*2);g.fill();g.strokeStyle=homeHex;g.lineWidth=5;g.beginPath();g.moveTo(64,40);g.lineTo(64,72);g.moveTo(48,86);g.lineTo(64,72);g.lineTo(80,86);g.moveTo(48,52);g.lineTo(80,52);g.stroke();
        const m=new T.Mesh(new T.PlaneGeometry(0.62,0.46),new T.MeshStandardMaterial({map:new T.CanvasTexture(c),roughness:0.9}));m.position.set(-2.4+i*1.2,2.1+(i%2)*0.25,-3.18);m.rotation.z=(R(20+i)-0.5)*0.2;scene.add(m);}
      /* il letto (telaio, materasso, cuscino, coperta col colore del club), il comodino col regalo e un mazzo di palloncini */
      box(1.0,0.08,2.0,0xd0d4d8,-1.3,0.48,-2.2,{metalness:0.5,roughness:0.4});box(0.95,0.16,1.92,0xffffff,-1.3,0.6,-2.2);box(0.6,0.1,0.34,0xf2f4f8,-1.3,0.73,-2.95);box(0.98,0.05,1.2,homeHex,-1.3,0.7,-1.75);
      [[-1.75,-3.15],[-0.85,-3.15],[-1.75,-1.25],[-0.85,-1.25]].forEach(([x,z])=>box(0.05,0.48,0.05,0xb8bec4,x,0.24,z,{metalness:0.5}));
      box(0.5,0.6,0.45,0xe8e0d0,-0.75,0.3,-2.8);const rg=box(0.3,0.24,0.3,0xd946ef,-0.75,0.72,-2.8);box(0.32,0.05,0.06,0xfacc15,-0.75,0.85,-2.8);void rg;
      faiPalla(-1.15,0.84,-2.4);
      for(let i=0;i<5;i++){const b=new T.Mesh(new T.SphereGeometry(0.17,14,10),new T.MeshStandardMaterial({color:[homeHex,awayHex,"#facc15",homeHex,"#60a5fa"][i],roughness:0.35}));b.scale.y=1.18;b.position.set(1.9+(i-2)*0.2,2.1+(i%2)*0.22,-2.6+(i%3)*0.1);scene.add(b);
        const f=new T.Mesh(new T.CylinderGeometry(0.004,0.004,1.6,4),new T.MeshBasicMaterial({color:0xdddddd}));f.position.set(1.9+(i-2)*0.1,1.25,-2.6);scene.add(f);}
      camA=[0.3,1.55,6.0];camB=[0.45,1.45,3.4];guarda=[-0.15,1.0,-0.6];}
    else if(tipo==="scuola"){scene.background=new T.Color(0x9fd0f0);
      const terra=new T.Mesh(new T.PlaneGeometry(80,80),new T.MeshStandardMaterial({color:0x4b8a35,roughness:1}));terra.rotation.x=-Math.PI/2;terra.position.y=-0.01;scene.add(terra);
      {const c=document.createElement("canvas");c.width=256;c.height=256;const g=c.getContext("2d");for(let k=0;k<8;k++){g.fillStyle=k%2?"#3f8a2c":"#48992f";g.fillRect(0,k*32,256,32);}g.strokeStyle="#f2f6f8";g.lineWidth=3;g.strokeRect(6,6,244,244);g.beginPath();g.moveTo(6,128);g.lineTo(250,128);g.stroke();g.beginPath();g.arc(128,128,34,0,Math.PI*2);g.stroke();
        const m=new T.Mesh(new T.PlaneGeometry(20,20),new T.MeshStandardMaterial({map:new T.CanvasTexture(c),roughness:0.96}));m.rotation.x=-Math.PI/2;m.position.set(0,0.004,-4);scene.add(m);}
      /* la porticina dei piccoli, i conetti, lo striscione della scuola calcio sulla recinzione */
      const bianco=new T.MeshStandardMaterial({color:0xf4f4f4,roughness:0.5});const pg=new T.Group();pg.position.set(0,0,-6.5);scene.add(pg);
      [-1.5,1.5].forEach(x=>{const p=new T.Mesh(new T.CylinderGeometry(0.05,0.05,1.5,8),bianco);p.position.set(x,0.75,0);pg.add(p);});{const tr=new T.Mesh(new T.CylinderGeometry(0.05,0.05,3.0,8),bianco);tr.rotation.z=Math.PI/2;tr.position.y=1.5;pg.add(tr);}
      const cg=new T.ConeGeometry(0.12,0.26,10),cm=[new T.MeshStandardMaterial({color:0xff7a1a,roughness:0.8}),new T.MeshStandardMaterial({color:0xfacc15,roughness:0.8})];
      for(let i=0;i<8;i++){const m=new T.Mesh(cg,cm[i%2]);m.position.set(-3.5+i,0.13,-3.2+((i%2)?0.6:0));scene.add(m);}
      const nome=String((club&&(club.n||club.a))||"").toUpperCase();const st=testo(("SCUOLA CALCIO "+nome).trim(),7,0.9,homeHex,awayHex);st.position.set(0,1.0,-9.2);scene.add(st);
      const rec=new T.Mesh(new T.PlaneGeometry(30,1.4),new T.MeshStandardMaterial({color:0x2f3a40,transparent:true,opacity:0.55}));rec.position.set(0,0.7,-9.3);scene.add(rec);
      for(let i=0;i<14;i++){const a=new T.Mesh(new T.ConeGeometry(1.4,4.2,7),new T.MeshStandardMaterial({color:[0x2c6a2e,0x356f33,0x24572a][i%3],roughness:1}));a.position.set(-14+i*2.2,2.4,-14-R(40+i)*4);scene.add(a);}
      camA=[0.3,1.75,6.4];camB=[0.45,1.6,3.8];guarda=[0,0.95,-0.2];}
    else{scene.background=new T.Color(0x0d1220);/* beneficenza: il palco della fondazione */
      const pav=new T.Mesh(new T.PlaneGeometry(30,30),new T.MeshStandardMaterial({color:0x1b2030,roughness:0.9}));pav.rotation.x=-Math.PI/2;pav.position.y=-0.01;scene.add(pav);
      box(7,0.4,3.6,0x2a2f3d,0,0.2,-1.2,{roughness:0.5});const bordo=box(7.02,0.06,0.06,0xd4a017,0,0.4,0.6,{emissive:0x6a4d0a,emissiveIntensity:0.4});void bordo;
      const nomeC=String((club&&(club.n||club.a))||"").toUpperCase();
      const s0=testo("INSIEME PER",4.0,0.62,homeHex,awayHex);s0.position.set(0,3.75,-2.9);scene.add(s0);const s1=testo("IL QUARTIERE",4.0,0.62,homeHex,awayHex);s1.position.set(0,3.15,-2.9);scene.add(s1);
      const s2=testo(("FONDAZIONE "+nomeC).trim(),4.0,0.42,"#f4f4f4",homeHex);s2.position.set(0,2.62,-2.88);scene.add(s2);
      box(4.6,4.2,0.1,0x10141f,0,2.3,-3.0);
      /* leggio col microfono, due fari a cono e una fila di luci in basso */
      box(0.5,1.05,0.4,0x3a4152,1.15,0.92,-0.6,{roughness:0.5});const mic=new T.Mesh(new T.CylinderGeometry(0.008,0.008,0.35,6),new T.MeshStandardMaterial({color:0x111111}));mic.position.set(1.1,1.6,-0.5);mic.rotation.x=0.5;scene.add(mic);
      [-2.2,2.2].forEach(x=>{const cono=new T.Mesh(new T.ConeGeometry(1.1,5,20,1,true),new T.MeshBasicMaterial({color:0xfff1c8,transparent:true,opacity:0.07,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false}));cono.position.set(x*0.6,3.0,-0.6);scene.add(cono);});
      for(let i=0;i<12;i++){const l=new T.Mesh(new T.SphereGeometry(0.04,8,6),new T.MeshBasicMaterial({color:0xffd27a}));l.position.set(-3.3+i*0.6,0.43,0.62);scene.add(l);}
      camA=[0.1,1.85,6.6];camB=[0.3,1.75,3.9];guarda=[0,1.5,-0.8];}
    cam.position.set(camA[0],camA[1],camA[2]);cam.lookAt(guarda[0],guarda[1],guarda[2]);
    /* ── i corpi ── */
    const uomini=[];let eroe=null,palla=null,piedi=null;const K=(typeof kitCG489==='function')?kitCG489(new Map()):null;
    const _pr=(typeof loadGLB==='function'&&typeof corpoCG23==='function'&&window.__CPM_GLB!==false)?loadGLB('./assets/cgtrader-review-lod1-kit-adapter.glb').catch(()=>null):Promise.resolve(null);
    const _pr2=(typeof loadGLB==='function'&&window.__CPM_GLB!==false)?loadGLB('./assets/cgtrader-clip-rohr.glb').catch(()=>null):Promise.resolve(null);
    Promise.all([_pr,_pr2,(typeof voltiPronti225==='function')?voltiPronti225(4000):null]).then(([pkg,rohr])=>{if(!pkg||!alive)return;
      const clipDi=(n)=>(pkg.animations||[]).find(c=>c&&c.name===n)||(rohr&&(rohr.animations||[]).find(c=>c&&c.name===n))||null;
      const suona=(u,n,vel,t)=>{const c=clipDi(n)||clipDi('idle');if(!c)return null;const a=u.mx.clipAction(c);a.play();a.timeScale=vel||1;a.time=t||0;u.clip=c.name;return a;};
      const metti=(av,x,z,ry,clip,vel,t)=>{av.position.set(x,0,z);av.rotation.y=ry||0;scene.add(av);const u={av,mx:new T.AnimationMixer(av),om:ombra(x,z,1)};suona(u,clip,vel,t);uomini.push(u);return u;};
      /* l'eroe: statura dalla figurina dell'avatar (giro 431), pelle e capelli dalla figurina del suo nome (giro 240) */
      const ce=(typeof corpoEroe431==='function')?corpoEroe431(avatarId):{height:1.86,girth:1};
      const av=corpoCG23(pkg,{shirt:kitCasa.shirt,shorts:kitCasa.shorts,socks:kitCasa.socks,altezza:Math.min(1.95,ce.height||1.86)});
      if(av){try{if(K)K._applyHyperKit(av,kitCasa,null,heroNum||undefined);}catch(_e){}
        try{if(K&&K._vesti573&&(tipo==="ospedale"||tipo==="beneficenza"))K._vesti573(av,tipo==="beneficenza"?'giacca':'tuta',kitCasa);}catch(_e){}
        try{cgCorporatura(av,{girth:ce.girth||1});}catch(_e){}
        const fg=(typeof figurina240==='function')?figurina240(av,nome||'eroe','impegno-'+tipo,'eroe'):null;stato.figurina=!!fg;
        if(!fg){try{const a2=(typeof AVATARS!=='undefined')&&AVATARS[((avatarId|0)%AVATARS.length+AVATARS.length)%AVATARS.length];if(a2)cgCapelli142(av,{hair:a2.hair,skin:a2.skin});}catch(_e){}}
        const clipE=tipo==="spot"?'rohr-juggling-01':tipo==="scuola"?'rohr-juggling-02':tipo==="ospedale"?'rohr-clapping-and-agree':'rohr-standing-clapping';
        eroe=metti(av,tipo==="ospedale"?-0.2:0,tipo==="ospedale"?-0.6:(tipo==="beneficenza"?-0.9:0),tipo==="ospedale"?0.35:0,clipE,1,0);stato.clip=eroe.clip;
        if(tipo==="beneficenza"){av.position.y=0.4;eroe.om.position.y=0.412;}
        const B={};av.traverse(o=>{if(o.isBone&&/^(foot_l|foot_r|ball_l|ball_r)$/.test(o.name))B[o.name]=o;});piedi=[B.ball_l||B.foot_l,B.ball_r||B.foot_r].filter(Boolean);
        if(tipo==="spot"||tipo==="scuola"){palla=faiPalla(0.1,0.6,0.25);palla.userData.vy=0;stato.palla={tocchi:0,maxY:0};}}
      /* i bambini (scuola calcio e ospedale): maglia del club, aspetto seedato, piu' bassi; applaudono */
      const NB=tipo==="scuola"?4:tipo==="ospedale"?3:0;
      const hx=eroe?eroe.av.position.x:0,hz=eroe?eroe.av.position.z:0;
      const posB=(tipo==="scuola"?[[-1.5,0.55],[-0.7,1.05],[0.75,1.0],[1.5,0.5]]:[[0.85,0.35],[1.35,-0.3],[-0.95,0.25]]).map(([x,z])=>[hx+x,hz+z,Math.atan2(-x,-z)]);/* davanti e ai lati dell'eroe, girati verso di lui: la camera li vede di tre quarti o di spalle */
      const clipB=['rohr-standing-clapping','rohr-clapping-hands-up','rohr-fist-up-cheering','rohr-standing-clapping'];
      for(let i=0;i<NB;i++){const ap=(typeof appearanceFromSeed==='function')?appearanceFromSeed(hashStr('impegno863/'+tipo+'/'+seme+'/'+i)):null;
        const b=corpoCG23(pkg,{shirt:kitCasa.shirt,shorts:kitCasa.shorts,socks:kitCasa.socks,altezza:1.18+R(60+i)*0.22});if(!b)continue;
        try{if(K)K._applyHyperKit(b,kitCasa,null,undefined);}catch(_e){}try{if(ap){cgCapelli142(b,ap);}}catch(_e){}
        b.userData.chi240={nome:null,ruolo:'bambino'};b.traverse(o=>{if(o.isBone&&o.name==='head')o.scale.setScalar(1.14);});/* proporzioni da bambino: la testa conta di piu' sul corpo */const p=posB[i];metti(b,p[0],p[1],p[2],clipB[i%clipB.length],0.85+R(70+i)*0.3,R(80+i)*2);}
      uomini.forEach(u=>{u.av.traverse(o=>{if(o.isMesh)o.frustumCulled=false;});});
      stato.corpi=uomini.length;stato.pronta=true;stato.tPronta=performance.now();
    }).catch(()=>{});
    /* ── il ciclo: clip, regola delle spalle (giro 146), palleggio, carrellata della camera ── */
    let tPrev=performance.now(),fot=0;const vP=new T.Vector3();
    const loop=()=>{if(!alive)return;raf=requestAnimationFrame(loop);const now=performance.now(),dt=Math.min(0.05,(now-tPrev)/1000);tPrev=now;fot++;
      for(const u of uomini){u.mx.update(dt);if(typeof _spalle146==='function'&&typeof _ossa23==='function'){try{_spalle146(_ossa23(u.av));}catch(_e){}}}
      if(palla&&eroe&&piedi&&piedi.length){/* il pallone salta sul piede piu' alto: fisica semplice, nessun punto fisso */
        eroe.av.updateMatrixWorld(true);let best=null;for(const pb of piedi){pb.getWorldPosition(vP);if(!best||vP.y>best.y)best=vP.clone();}
        const p=palla.position;let vy=palla.userData.vy-9.8*dt;p.y+=vy*dt;const pianoPiede=best.y+0.13;
        p.x+=(best.x-p.x)*Math.min(1,dt*6);p.z+=((best.z+0.08)-p.z)*Math.min(1,dt*6);
        if(p.y<=pianoPiede&&vy<0){p.y=pianoPiede;vy=2.9+((stato.palla.tocchi%3)===2?0.7:0);stato.palla.tocchi++;}
        palla.userData.vy=vy;palla.rotation.x+=dt*5;stato.palla.maxY=Math.max(stato.palla.maxY,+p.y.toFixed(2));}
      if(stato._rec)stato._rec.visible=(Math.floor(now/500)%2)===0;
      const k=Math.min(1,(now-stato.t0)/DURATA863),e=k*k*(3-2*k);
      cam.position.set(camA[0]+(camB[0]-camA[0])*e,camA[1]+(camB[1]-camA[1])*e,camA[2]+(camB[2]-camA[2])*e);cam.lookAt(guarda[0],guarda[1],guarda[2]);
      renderer.render(scene,cam);stato.fotogrammi=fot;
      try{if(typeof misuraCorpi212==='function')misuraCorpi212('impegno',scene,cam);}catch(_e){}
      try{if(typeof window!=='undefined'&&window.__CPM_G240W&&typeof misuraPelle240==='function')misuraPelle240('impegno-'+tipo,renderer,scene,cam);}catch(_e){}
      if(eroe&&(fot<90||(fot%30)===0)){try{rifaiPelle240(eroe.av);}catch(_e){}}};
    loop();
    const onRs=()=>{try{renderer.setSize(W(),H());cam.aspect=W()/H();_fov();}catch(_e){}};window.addEventListener('resize',onRs);
    return ()=>{alive=false;cancelAnimationFrame(raf);window.removeEventListener('resize',onRs);
      try{scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.map)m.map.dispose();m.dispose&&m.dispose();});}});}catch(_e){}
      try{renderer.dispose();if(renderer.domElement.parentNode)renderer.domElement.parentNode.removeChild(renderer.domElement);}catch(_e){}
      try{stato.chiusa=performance.now();}catch(_e){}};
  },[tipo]);
  return <div ref={ref} style={{position:"absolute",inset:0,overflow:"hidden",background:"#0d1220"}}/>;
}
/* il velo a tutto schermo: titolo, scena, «Salta» in alto a destra; si chiude da solo dopo DURATA863 (orologio della pagina) */
function ImpegnoScena863({imp,player,onFine}){
  const fine=React.useRef(false);const chiudi=(come)=>{if(fine.current)return;fine.current=true;try{const s=window.__CPM_IMP863;if(s){s.fine=come;s.tFine=performance.now();}}catch(_e){}onFine&&onFine();};
  React.useEffect(()=>{const t=setTimeout(()=>chiudi('tempo'),DURATA863);return ()=>clearTimeout(t);},[]);
  if(!imp)return null;
  return(
    <div data-cpm="impegno863" data-tipo={imp.tipo} style={{position:"fixed",inset:0,zIndex:9998,background:"#0d1220"}}>
      <ImpegnoStage863 tipo={imp.tipo} club={player.club} avatarId={player.avatarId||0} nome={player.name||""} heroNum={player.jerseyNum||0} stagione={player.season||1}/>
      <div style={{position:"absolute",left:0,right:0,top:0,padding:"max(14px, env(safe-area-inset-top)) 16px 12px",background:"linear-gradient(180deg,rgba(0,0,0,0.55),rgba(0,0,0,0))",color:"#fff",pointerEvents:"none"}}>
        <div style={{fontSize:FS.caption,fontWeight:800,letterSpacing:2,textTransform:"uppercase",opacity:0.75}}>Fuori dal campo</div>
        <div style={{fontSize:FS.bodyLg,fontWeight:800,marginTop:2,paddingRight:88}}>{TITOLI863[imp.tipo]||""}{imp.tipo==="spot"?(" · "+marchio863(player.name)):""}</div>
      </div>
      <button data-cpm="salta863" onClick={()=>chiudi('salta')} style={{position:"absolute",top:"max(14px, env(safe-area-inset-top))",right:14,minWidth:64,minHeight:44,padding:"8px 14px",borderRadius:RAD.xl,border:"1px solid rgba(255,255,255,0.45)",background:"rgba(0,0,0,0.45)",color:"#fff",fontSize:FS.body,fontWeight:800,fontFamily:"inherit",cursor:"pointer"}}>Salta ›</button>
    </div>);
}
/* [giro 876 · PO-1007 «Il mister a bordo campo prima del big match», pezzo 1 di 2 (scena e compito)] Nella settimana del big match (peso della
   partita >= 6, la stessa soglia del cartello «Big match» della pre-partita) il mister ti prende da parte al centro sportivo, vicino alla
   panchina, e ti da' UN compito per la partita. La scena dura ~7 s di regia (avvicinamento della camera, poi ferma); sotto, le sue parole e il
   compito; «Ricevuto, mister» chiude. Il compito resta nel salvataggio (player.compito876, campo additivo: nessun SAVE bump) e torna nella
   pre-partita di QUELLA gara. Il pezzo 2 controllera' in partita se l'hai rispettato (campo `ver`, misurabile su gol/assist/voto della
   matchHistory) e ne fara' l'effetto sulla fiducia: qui NON si promette e non si cambia la fiducia.
   Il campo: lo stesso impianto di luci del campo del ritiro di giorno (giro 489), cosi' la compensazione della pelle e' quella gia' MISURATA
   ('ritiro-day', RESA240) e non una a occhio. Il mister: corpo del pacchetto, pelle e capelli dalla sua figurina (giro 240), in TUTA del club
   come al ritiro (decisione PO 04/12 «tuta in ritiro», giro 573), posa `idle` con la testa alzata verso di te (giro 869).
   Sotto ?cpmtest=1 tutto spento salvo window.__CPM_BC876 (le sonde della carriera non vedono una finestra in piu'). Rosso window.__CPM_NO_G876:
   niente compito e niente scena. Testimone window.__CPM_BC876W. */
const _g876=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G876);
/* la compensazione della pelle per il campo: stesse luci del ritiro di giorno, ma il mister e' a 2-3 m dalla camera col pannello frontale pieno sul
   viso: con 'ritiro-day' il viso usciva 13,6 dal ritratto (soglia 12). MISURATA col metro di pelle-240 (bordocampo-876, CPM_RESA: rapporto 876).
   Il rimbalzo del prato (D532) e' quello del ritiro di giorno: stesso terreno, stesse luci. */
if(typeof RESA240!=='undefined'&&!RESA240.bordocampo876)RESA240.bordocampo876=[2.22,1.00,1.04];/* [1,1,1]x'ritiro-day' 13,6 · [2.60,1.09,1.04] 6,8 · questa 4,8 */
if(typeof D532!=='undefined'&&!D532.bordocampo876)D532.bordocampo876=D532['ritiro-day'];
const COMPITI876=[
  {id:"gol",breve:"Segna almeno un gol",testo:"In queste partite servono i gol. Attacca l'area e non avere paura di calciare.",ver:{goals:1},st:"tiro"},
  {id:"assist",breve:"Fai almeno un assist",testo:"Voglio che tu faccia giocare la squadra: cerca il compagno libero, mi serve un passaggio decisivo.",ver:{assists:1},st:"passaggio"},
  {id:"decisivo",breve:"Segna o fai un assist",testo:"Gol o assist, non m'importa come: in questa partita devi essere decisivo.",ver:{ga:1},st:"tecnica"},
  {id:"solido",breve:"Voto almeno 6,5",testo:"Niente numeri, niente palle perse. Gioca semplice e fammi una partita solida.",ver:{rating:6.5},st:"posizionamento"},
  {id:"leader",breve:"Voto almeno 7",testo:"E' la partita in cui si vede chi sei. Mi aspetto una prestazione da leader.",ver:{rating:7},st:"mentalità"},
];
/* la settimana del big match: la gara di questa settimana (getThisWeekMatchday di CareerApp) ha peso >= 6 */
function bigMatch876(player,md){try{if(!_g876()||!player||!md||!md.opponentId)return false;if((player.proStatus||"u18")!=="pro"||!player.club||player.injured||player.contractExpired)return false;
  const w=(typeof calcMatchWeight==='function')?calcMatchWeight(player,md.opponentId,player.standings||[],player.week||1):1;return w>=6;}catch(_e){return false;}}
/* il compito: deterministico sul seme di stagione+settimana+avversario (lo stesso salvataggio da' lo stesso compito), pesato sulle statistiche del
   giocatore (un ottimo tiratore riceve piu' spesso «segna», un regista «assist»). */
function compito876(player,md){try{if(!_g876()||!player||!md)return null;const S=player.stats||{};
  const seme=Math.abs(hashStr((player.season||1)+"|"+(player.week||1)+"|"+(md.opponentId||md.opponentName||"x")+"|c876"));
  const pesi=COMPITI876.map(c=>Math.max(1,(S[c.st]||50)-35));const tot=pesi.reduce((a,b)=>a+b,0);let r=(seme%10000)/10000*tot,i=0;
  for(;i<pesi.length-1;i++){if(r<pesi[i])break;r-=pesi[i];}
  const c=COMPITI876[i];return {s:player.season||1,w:player.week||1,oppId:md.opponentId||null,opp:md.opponentName||null,id:c.id,breve:c.breve,testo:c.testo,ver:c.ver,visto:false};}catch(_e){return null;}}
function _scena876(){try{if(!_g876()||typeof THREE==='undefined'||typeof window==='undefined')return false;
  if(window.__CPM_GLB===false)return false;try{if(localStorage.getItem('cpm-glb')==='0'||/[?&]glb=0\b/.test(window.location.search||''))return false;}catch(_e){}
  return true;}catch(_e){return false;}}
function BordoCampoStage876({club=null,coachName="mister"}){
  const ref=React.useRef(null);
  React.useEffect(()=>{
    const host=ref.current;if(!host||typeof THREE==='undefined')return;
    const T=THREE;let alive=true,raf=0;
    let renderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:false});}catch(_e){return;}
    const W=()=>host.clientWidth||360,H=()=>host.clientHeight||300;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.setSize(W(),H());
    host.appendChild(renderer.domElement);renderer.domElement.style.cssText="position:absolute;inset:0;width:100%;height:100%;";
    const stato={pronta:false,corpi:0,figurina:false,abito:null,clip:null,campo:false,panchina:false,t:0,fine:false};try{window.__CPM_BC876W=stato;}catch(_e){}
    const scene=new T.Scene();scene.fog=new T.Fog(0xcfe6f7,40,160);
    if(typeof sviluppoColore178==='function')sviluppoColore178(renderer,scene,{luce:1,nome:'bordocampo876'});
    const cam=new T.PerspectiveCamera(36,W()/H(),0.1,400);
    const homeHex=(club&&club.c)||"#6c1f2e",awayHex=(club&&club.c2)||"#f5f5f5";
    const tela=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.anisotropy=4;return t;};
    const box=(w,h,d,mat,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);scene.add(m);return m;};
    /* ── cielo di giorno (come il ritiro) ── */
    {const t=tela(4,256,(g)=>{const gr=g.createLinearGradient(0,0,0,256);[[0,"#2b78cc"],[0.4,"#86c0ec"],[0.5,"#dcefff"],[1,"#dcefff"]].forEach(s=>gr.addColorStop(s[0],s[1]));g.fillStyle=gr;g.fillRect(0,0,4,256);});
      scene.add(new T.Mesh(new T.SphereGeometry(200,24,16),new T.MeshBasicMaterial({map:t,side:T.BackSide,fog:false,depthWrite:false})));}
    /* ── il prato a strisce e la linea laterale (il giocatore sta in campo, il mister appena fuori, davanti alla panchina) ── */
    {const t=tela(512,512,(g,w,h)=>{for(let k=0;k<8;k++){g.fillStyle=k%2?"#3f8a2c":"#48992f";g.fillRect(k*64,0,64,h);}
        let q=12345;const rn=()=>{q=(q*1103515245+12345)>>>0;return q/4294967296;};for(let i=0;i<4000;i++){g.fillStyle=rn()<0.5?"rgba(24,58,18,0.2)":"rgba(160,210,110,0.14)";g.fillRect(rn()*w,rn()*h,1+rn()*1.5,2+rn()*3);}});
      t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(10,10);
      const pr=new T.Mesh(new T.PlaneGeometry(160,160),new T.MeshStandardMaterial({map:t,roughness:0.97}));pr.rotation.x=-Math.PI/2;scene.add(pr);
      const linea=new T.Mesh(new T.PlaneGeometry(80,0.12),new T.MeshStandardMaterial({color:0xf2f6f8,roughness:0.9}));linea.rotation.x=-Math.PI/2;linea.position.set(0,0.006,0.75);scene.add(linea);stato.campo=true;}
    /* ── la panchina: guscio trasparente, tetto curvo, sedili nel colore del club ── */
    {const g=new T.Group();g.position.set(1.2,0,-1.9);scene.add(g);
      const vetro=new T.MeshStandardMaterial({color:0x9fb4c4,roughness:0.15,metalness:0.1,transparent:true,opacity:0.38,depthWrite:false});
      const telaio=new T.MeshStandardMaterial({color:0x2b2f36,roughness:0.5,metalness:0.5});
      const dietro=new T.Mesh(new T.BoxGeometry(4.2,1.7,0.04),vetro);dietro.position.set(0,0.95,-0.55);g.add(dietro);
      const tetto=new T.Mesh(new T.CylinderGeometry(1.25,1.25,4.2,20,1,true,-0.15,1.4),vetro);tetto.rotation.z=Math.PI/2;tetto.position.set(0,0.62,0.05);g.add(tetto);
      [-2.1,2.1].forEach(x=>{const f=new T.Mesh(new T.BoxGeometry(0.04,1.7,1.1),vetro);f.position.set(x,0.95,0);g.add(f);const p=new T.Mesh(new T.BoxGeometry(0.06,1.85,0.06),telaio);p.position.set(x,0.93,-0.55);g.add(p);});
      const base=new T.Mesh(new T.BoxGeometry(4.1,0.08,0.9),new T.MeshStandardMaterial({color:0x8a8f96,roughness:0.9}));base.position.set(0,0.04,-0.1);g.add(base);
      const sedM=new T.MeshStandardMaterial({color:homeHex,roughness:0.55});
      for(let i=0;i<6;i++){const x=-1.7+i*0.68;const s=new T.Mesh(new T.BoxGeometry(0.5,0.08,0.45),sedM);s.position.set(x,0.5,-0.22);g.add(s);const sc=new T.Mesh(new T.BoxGeometry(0.5,0.55,0.06),sedM);sc.position.set(x,0.8,-0.44);g.add(sc);
        const gm=new T.Mesh(new T.BoxGeometry(0.06,0.46,0.06),telaio);gm.position.set(x,0.25,-0.22);g.add(gm);}
      stato.panchina=true;}
    /* ── la recinzione, gli alberi e la palazzina del centro sportivo sullo sfondo ── */
    {const rete=tela(64,64,(g)=>{g.strokeStyle="rgba(60,70,60,0.9)";g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(64,64);g.moveTo(64,0);g.lineTo(0,64);g.stroke();});rete.wrapS=rete.wrapT=T.RepeatWrapping;rete.repeat.set(40,2);
      const rec=new T.Mesh(new T.PlaneGeometry(80,2.4),new T.MeshBasicMaterial({map:rete,transparent:true,opacity:0.7,depthWrite:false}));rec.position.set(0,1.2,-7);scene.add(rec);
      const fascia=box(80,0.5,0.05,new T.MeshStandardMaterial({color:homeHex,roughness:0.8}),0,0.25,-6.95);fascia.material.color.multiplyScalar(0.85);
      const verde=new T.MeshStandardMaterial({color:0x2f5d2a,roughness:1}),tronco=new T.MeshStandardMaterial({color:0x5a4030,roughness:1});
      for(let i=0;i<14;i++){const x=-26+i*4+((i*37)%5)*0.4,z=-11-((i*53)%4),h=4+((i*29)%3);const tr=new T.Mesh(new T.CylinderGeometry(0.15,0.2,1.6,6),tronco);tr.position.set(x,0.8,z);scene.add(tr);
        const ch=new T.Mesh(new T.SphereGeometry(1.6+((i*17)%3)*0.3,10,8),verde);ch.position.set(x,1.6+h*0.45,z);ch.scale.y=1.25;scene.add(ch);}
      const pal=box(14,4.2,5,new T.MeshStandardMaterial({color:0xe6e1d6,roughness:0.9}),-10,2.1,-16);
      box(14.2,0.3,5.2,new T.MeshStandardMaterial({color:homeHex,roughness:0.7}),-10,4.3,-16);
      const fin=new T.MeshStandardMaterial({color:0x6c8aa3,roughness:0.2,metalness:0.3});for(let i=0;i<5;i++)box(1.6,1.1,0.05,fin,-15.5+i*2.75,2.6,-13.47);void pal;}
    /* ── materiale d'allenamento: coni, palloni, una sacca ── */
    {const cono=new T.MeshStandardMaterial({color:0xf97316,roughness:0.6});
      [[-2.6,1.6],[-3.4,0.6],[-1.8,3.2],[-4.4,2.4],[3.4,2.6],[4.6,1.2]].forEach(([x,z])=>{const c=new T.Mesh(new T.ConeGeometry(0.11,0.24,12),cono);c.position.set(x,0.12,z);scene.add(c);});
      const pt=tela(64,32,(g)=>{g.fillStyle="#f4f4f4";g.fillRect(0,0,64,32);g.fillStyle="#1d1d1d";[[10,8],[32,16],[52,8],[22,26],[44,26]].forEach(([x,y])=>{g.beginPath();g.arc(x,y,4.5,0,Math.PI*2);g.fill();});});
      const pm=new T.MeshStandardMaterial({map:pt,roughness:0.5});
      [[-1.3,0.2],[-0.9,-0.5],[2.9,0.9],[-2.2,-0.9]].forEach(([x,z])=>{const b=new T.Mesh(new T.SphereGeometry(0.11,16,12),pm);b.position.set(x,0.11,z);scene.add(b);});
      const sac=new T.Mesh(new T.SphereGeometry(0.32,12,10),new T.MeshStandardMaterial({color:0x1f2937,roughness:0.9}));sac.scale.set(1,0.7,1);sac.position.set(-1.6,0.22,-0.9);scene.add(sac);}
    /* ── luci: le stesse del campo del ritiro di giorno (giro 489: cielo, sole, pannello dal lato della camera) ── */
    scene.add(new T.HemisphereLight(0xd8ecff,0x4f8038,0.85));
    {const s1=new T.DirectionalLight(0xfff3dc,0.95);s1.position.set(18,38,26);scene.add(s1);const f=new T.DirectionalLight(0xffffff,0.75);f.position.set(2,7,30);scene.add(f);}
    /* ── regia: il punto di vista del giocatore, in campo davanti al mister; avvicinamento di 7 s, poi ferma ── */
    const guarda=new T.Vector3(0.55,1.2,0);cam.position.set(1.6,1.6,4.9);cam.lookAt(guarda);
    /* ── il mister ── */
    let corpo=null,mx=null;const base={},_hp=new T.Vector3();
    const _pr=(typeof loadGLB==='function'&&typeof corpoCG23==='function'&&window.__CPM_GLB!==false)?loadGLB('./assets/cgtrader-review-lod1-kit-adapter.glb'):Promise.resolve(null);
    Promise.all([_pr,(typeof voltiPronti225==='function')?voltiPronti225(4000):null]).then(([pkg])=>{if(!pkg||!alive)return;
      try{const chiave=String(coachName||'mister');const sf=(typeof staff553==='function')?staff553(chiave,null):null;const m=sf&&sf.casaM;
        const alt=(m&&m.h)||1.78;const av=corpoCG23(pkg,{shirt:homeHex,shorts:homeHex,socks:homeHex,altezza:alt});if(!av)return;
        const K=(typeof kitCG489==='function')?kitCG489(new Map()):null;
        const kitCasa=(typeof buildKit==='function')?buildKit(homeHex):{shirt:homeHex,shorts:awayHex,socks:homeHex,shoes:'#141418'};
        try{if(K){K._applyHyperKit(av,{shirt:kitCasa.shirt||homeHex,shorts:kitCasa.shirt||homeHex,socks:kitCasa.shirt||homeHex,shoes:'#24262b',pattern:'solid'},null);const ab=K._vesti573&&K._vesti573(av,'tuta',kitCasa);stato.abito=(ab&&ab.abito)||'tuta';stato.vita=ab?{cintura:ab.cintura,pantaloni:ab.pantaloni,giacca:ab.giacca,chiusa:!!ab.vita876}:null;/* [tuta 14/12] testimone dei colori della vita */}}catch(_e){}
        const ap=(m&&m.ap)||((typeof appearanceFromSeed==='function'&&typeof _slugVolto==='function')?appearanceFromSeed(hashStr('mister/'+_slugVolto(chiave))):null);
        try{if(typeof cgCorporatura==='function')cgCorporatura(av,{girth:(ap&&ap.girth)||1});}catch(_e){}
        const fg=(typeof figurina240==='function')?figurina240(av,chiave,'bordocampo876','mister','mister'):null;
        if(fg)stato.figurina=true;else{try{if(ap&&typeof cgCapelli142==='function')cgCapelli142(av,ap);}catch(_e){}}
        if(av.userData.chi240)av.userData.chi240.tipo='mister';
        av.position.set(0,0,0);av.rotation.y=0.32;scene.add(av);corpo=av;stato.corpi=1;/* girato verso di te: il giocatore sta in campo, un poco alla sua sinistra */
        av.traverse(o=>{if(o.isBone&&(o.name==='head'||o.name==='neck_01')&&!base[o.name])base[o.name]={b:o,q:o.quaternion.clone()};});
        mx=new T.AnimationMixer(av);const clip=(pkg.animations||[]).find(c=>c&&c.name==='idle');
        if(clip){const a=mx.clipAction(clip);a.timeScale=(window.__CPM_NO_G876F)?0.6:0.02;a.play();stato.clip='idle';}/* [tuta 14/12, PO «si muove mentre parla»] la posa d'attesa a 0,6 faceva dondolare mani e testa mentre il mister parla (a bordo campo misurato 22 e 10 cm in 3 s): ora a 0,02: mani e testa sotto il mezzo centimetro in 3 s, un respiro appena (la clip non va in pausa: invariante 261). Rosso __CPM_NO_G876F */
        stato.pronta=true;}catch(_e){try{console.warn('[CPM-876] mister',_e&&_e.message);}catch(_ee){}}});
    const clock=new T.Clock();let el=0,fot=0;
    const tick=()=>{if(!alive)return;raf=requestAnimationFrame(tick);const dt=Math.min(0.05,clock.getDelta());el+=dt;fot++;stato.t=+el.toFixed(2);
      const k=Math.min(1,el/7),e=k*k*(3-2*k);cam.position.set(1.6-0.7*e,1.6-0.05*e,4.9-1.35*e);cam.lookAt(guarda);if(k>=1)stato.fine=true;
      if(corpo){for(const q in base)base[q].b.quaternion.copy(base[q].q);}/* invariante 261: collo e testa si riscrivono in assoluto a ogni fotogramma */
      if(mx)mx.update(dt);
      if(corpo&&typeof _spalle146==='function'&&typeof _ossa23==='function'){try{_spalle146(_ossa23(corpo));}catch(_e){}}
      if(corpo&&typeof sguardo564==='function'){try{const hb=base.head&&base.head.b;let mira=0;if(hb){hb.getWorldPosition(_hp);mira=Math.asin(Math.max(-1,Math.min(1,(_hp.y-cam.position.y)/Math.max(1e-3,_hp.distanceTo(cam.position)))))*180/Math.PI;}
        const s0=sguardo564(corpo,corpo);if(typeof alzaTesta564==='function'){alzaTesta564(corpo,corpo,mira);alzaTesta564(corpo,corpo,mira);}
        if((fot%10)===0||fot<5){const s1=sguardo564(corpo,corpo);stato.sguardo0=s0==null?null:+s0.toFixed(1);stato.sguardo=s1==null?null:+s1.toFixed(1);stato.mira=+mira.toFixed(1);}}catch(_e){}}
      if(corpo&&stato.mov&&stato.mov.chiedi){try{/* [tuta 14/12] testimone solo-collaudo: escursione di testa, bacino e mani (cm) da quando la sonda lo chiede */
        const M=stato.mov;if(!M.lim){const O={};corpo.traverse(o=>{if(o.isBone&&/^(head|pelvis|hand_l|hand_r)$/.test(o.name))O[o.name]=o;});Object.defineProperty(M,'ossa',{value:O,enumerable:false});Object.defineProperty(M,'lim',{value:{},enumerable:false});M.n=0;}
        corpo.updateMatrixWorld(true);for(const k in M.ossa){M.ossa[k].getWorldPosition(_hp);const L=M.lim[k]||(M.lim[k]=[1e9,-1e9,1e9,-1e9,1e9,-1e9]);[_hp.x,_hp.y,_hp.z].forEach((v,i)=>{if(v<L[2*i])L[2*i]=v;if(v>L[2*i+1])L[2*i+1]=v;});
          M[k]=+(100*Math.hypot(L[1]-L[0],L[3]-L[2],L[5]-L[4])).toFixed(1);}M.n++;}catch(_e){}}
      renderer.render(scene,cam);
      try{if(window.__CPM_G240W&&typeof misuraPelle240==='function')misuraPelle240('bordocampo876',renderer,scene,cam);}catch(_e){}
      if(corpo&&((fot%20)===0||fot<90)&&typeof rifaiPelle240==='function'){try{rifaiPelle240(corpo);}catch(_e){}}};
    tick();
    const onR=()=>{try{cam.aspect=W()/H();cam.updateProjectionMatrix();renderer.setSize(W(),H());}catch(_e){}};
    window.addEventListener('resize',onR);let ro=null;try{if(typeof ResizeObserver!=='undefined'){ro=new ResizeObserver(onR);ro.observe(host);}}catch(_e){}
    return()=>{alive=false;cancelAnimationFrame(raf);window.removeEventListener('resize',onR);try{if(ro)ro.disconnect();}catch(_e){}
      try{if(mx)mx.stopAllAction();}catch(_e){}
      try{scene.traverse(o=>{if(o.geometry)o.geometry.dispose();
        if(o.material){const m=Array.isArray(o.material)?o.material:[o.material];m.forEach(x=>{if(x.map)x.map.dispose();x.dispose&&x.dispose();});}});}catch(_e){}
      try{renderer.dispose();}catch(_e){}
      try{if(renderer.domElement&&renderer.domElement.parentNode)renderer.domElement.parentNode.removeChild(renderer.domElement);}catch(_e){}
      try{if(window.__CPM_BC876W===stato)window.__CPM_BC876W=null;}catch(_e){}};
  },[coachName]);
  return <div ref={ref} style={{position:"absolute",inset:0,overflow:"hidden",background:"#86c0ec"}}/>;
}
/* la cornice: scena sopra (se possibile e non saltata), sotto le parole del mister e il compito; senza scena la stessa scheda in una Modal */
function BordoCampo876({compito=null,club=null,coachName="mister",onOk=null}){
  const [salta,setSalta]=React.useState(false);
  if(!compito)return null;
  const on=!salta&&_scena876();
  const corpo=(
    <div data-cpm="bordocampo876-testo">
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
        <NpcFaceCoach coachName={coachName} size={52}/>
        <div style={{minWidth:0}}>
          <div style={{fontSize:FS.caption,color:TH.muted,textTransform:"uppercase",letterSpacing:1.2,fontWeight:FW.bold}}>Settimana del big match{compito.opp?(" · contro "+compito.opp):""}</div>
          <div style={{fontSize:FS.body,fontWeight:FW.bold,color:TH.text}}>{coachName} ti prende da parte</div>
        </div>
      </div>
      <div style={{fontSize:FS.body,color:TH.text,lineHeight:1.45,fontStyle:"italic",marginBottom:12}}>«{compito.testo}»</div>
      <div data-cpm="bordocampo876-compito" style={{padding:"10px 12px",borderRadius:RAD.md,background:TH.surface2,border:`1px solid ${TH.border}`,marginBottom:14}}>
        <div style={{fontSize:FS.caption,color:TH.muted,textTransform:"uppercase",letterSpacing:1.2,fontWeight:FW.bold,marginBottom:3}}>Il tuo compito per la partita</div>
        <div style={{fontSize:FS.subhead,fontWeight:FW.black,color:TH.text}}>🎯 {compito.breve}</div>
      </div>
      <Btn data-cpm="bordocampo876-ok" onClick={()=>{try{if(onOk)onOk();}catch(_e){}}} style={{width:"100%"}}>Ricevuto, mister</Btn>
    </div>);
  if(!on)return <Modal open dismissable={false} width={400} cpm="bordocampo876-modale">{corpo}</Modal>;
  return ReactDOM.createPortal(
    <div data-cpm="bordocampo876" style={{position:"fixed",inset:0,zIndex:9998,background:TH.bg,display:"flex",flexDirection:"column",paddingTop:"env(safe-area-inset-top)",paddingBottom:"env(safe-area-inset-bottom)"}}>
      <div style={{position:"relative",flex:"0 0 46%",minHeight:190,overflow:"hidden"}}>
        <BordoCampoStage876 club={club} coachName={coachName}/>
        <div style={{position:"absolute",left:12,top:10,padding:"3px 10px",borderRadius:RAD.pill,background:"rgba(0,0,0,0.55)",color:"#fff",fontSize:FS.caption,fontWeight:FW.bold,letterSpacing:1,textTransform:"uppercase"}}>Centro sportivo · A bordo campo</div>
        <button data-cpm="bordocampo876-salta" onClick={()=>setSalta(true)} style={{position:"absolute",right:10,top:8,minHeight:36,padding:"6px 14px",borderRadius:RAD.pill,border:"1px solid rgba(255,255,255,0.5)",background:"rgba(0,0,0,0.55)",color:"#fff",fontSize:FS.small,fontWeight:FW.bold,cursor:"pointer",fontFamily:"inherit"}}>Salta ›</button>
      </div>
      <div style={{flex:"1 1 auto",overflowY:"auto",padding:"14px 16px 18px",maxWidth:440,width:"100%",margin:"0 auto",boxSizing:"border-box"}}>{corpo}</div>
    </div>,document.body);
}
