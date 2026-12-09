/* ========================================================================
 * KORWARD ELITE — frammento n° 08  (dei 21, numerati da 00 a 20)
 * src/08-panchina-derby-meteo-cori.jsx
 *
 * ALLENATORI · DERBY · METEO · CORI · SLOT · SAFELS
 *
 * COACH_NAMES / COACH_STYLES, DERBIES, SQUAD_ROLES, i nomi dei rivali, WEATHER_TYPES e
 * il clima, i cori della folla (per club, per lega, per nazionale, per lingua),
 * SLOT_KEYS, la configurazione delle chiamate a Claude, safeLS e DEVTOOLS_DEFAULT.
 *
 * ----------------------------------------------------------------------
 * RIGHE DELL'ORIGINALE: 6381-6975   ·   595 righe di 41427
 * La prima riga dopo questa intestazione è la riga 6381 di CARRIER-MANAGER-AV.html.
 * CONVERSIONE: riga N di questo file  =  riga N + 6357 del file generato.
 *
 * NON si modifica CARRIER-MANAGER-AV.html: è GENERATO. Si modifica QUESTO file,
 * poi si esegue `node tools/build-src.mjs`. La prova che nulla è cambiato per
 * sbaglio è `node tools/check-src.mjs`: il ricomposto deve essere identico byte
 * per byte. La riga qui sotto chiude l'intestazione — la build taglia tutto fino
 * a essa compresa, ed è per questo che il risultato torna identico.
 * ========================================================================
 */
/* CMAV-SRC-HEADER-END */
// Sprint 11 — S11.1 Coach data
const COACH_NAMES=["Rossi","Ferrari","Bianchi","Conti","Greco","Mancuso","Bellandi","Coralli","Petrucci","Montaldo","Ferrantini","Colussi","Tarantola","Ghiselli","Lupinacci","Verdiani"];// [5.96.0 CR-1] bonifica: erano presenti 11 cognomi di allenatori REALI (elenco di controllo: _CR_COACHES583 in src/09, giro 583)
const COACH_STYLES=[
  {style:"Offensivo",trustMod:+5,desc:"Ama i gol, premia chi attacca"},
  {style:"Difensivo",trustMod:-5,desc:"Rigore tattico, esige sacrificio"},
  {style:"Bilanciato",trustMod:0,desc:"Equilibrio tra fase difensiva e creatività"},
  {style:"Pressing",trustMod:+3,desc:"Alta intensità, fisico essenziale"},
  {style:"Contropiede",trustMod:-3,desc:"Meglio concreti che belli"/* [7.999.49 parte A] era tradotto dall'inglese */},
  {style:"Possesso Palla",trustMod:+8,desc:"Valorizza tecnica e visione"},
];
/* [24/09 POC — risposta PO al questionario: «nell'offerta mostra l'allenatore»] IL MISTER DI UN CLUB E' DETERMINISTICO (club +
   stagione): la card dell'offerta e il trasferimento vero mostrano la STESSA persona. Prima al trasferimento il mister era estratto
   a caso, quindi qualunque nome mostrato nell'offerta poteva risultare falso dopo la firma. Rosso __CPM_NO_MISTERCLUB23. */
/* [7.989.0 Patrimonio F1 · richiesta PO «il patrimonio adesso non serve a nulla», peso «Leggero»] STAFF PRIVATO A
   LIVELLI. Il booleano storico (perkTrainer/perkNutrition) resta l'interruttore: spento = livello 0 (anche quando
   la sospensione a fondi finiti lo spegne, il livello scelto e' ricordato in perk*Lv). Acceso senza perk*Lv =
   livello 1 = ESATTAMENTE il comportamento di prima (save vecchi invariati, nessuna migration). Costi: livello 1
   = costo storico (trainer max(700,5%) · nutri max(500,4%)), livello 2 x1.8, livello 3 x2.8. */
const STAFF24_281=[
  {k:"perkTrainer",lv:"perkTrainerLv",e:"🏋️",l:"Personal trainer",fx:["+10% efficacia allenamenti","+15% efficacia allenamenti","+20% efficacia allenamenti"],min:700,pct:0.05},
  {k:"perkNutrition",lv:"perkNutritionLv",e:"🏃",l:"Preparatore atletico",fx:["Recupero fatica +2 a settimana · gare ravvicinate −3 fatica · rientro dagli infortuni −1 settimana · rischio infortuni −8%","Recupero fatica +3 a settimana · gare ravvicinate −4 fatica · rientro dagli infortuni −1 settimana · rischio infortuni −16%","Recupero fatica +4 a settimana · gare ravvicinate −5 fatica · rientro dagli infortuni −2 settimane · rischio infortuni −24%"],min:500,pct:0.04/* costo del vecchio nutrizionista: chi migra non paga di piu', chi aveva anche il fisioterapista paga meno */},
  {k:"perkMental",lv:"perkMentalLv",e:"🧠",l:"Mental coach",fx:["Pressione nelle partite pesanti −25% · conseguenze dei bivi di tensione −25%","Pressione nelle partite pesanti −40% · conseguenze dei bivi di tensione −40%","Pressione nelle partite pesanti −55% · conseguenze dei bivi di tensione −55%"],min:400,pct:0.03}];
/* la lista di prima (quattro figure), viva solo col rosso __CPM_NO_PREP281: e' il braccio «prima» della misura */
const STAFF24_PRE281=[STAFF24_281[0],
  {k:"perkNutrition",lv:"perkNutritionLv",e:"🥗",l:"Nutrizionista",fx:["Recupero fatica +2 a settimana","Recupero fatica +3 a settimana","Recupero fatica +4 a settimana"],min:500,pct:0.04},
  {k:"perkFisio",lv:"perkFisioLv",e:"🩺",l:"Fisioterapista",fx:["Rischio infortuni −8%","Rischio infortuni −16%","Rischio infortuni −24%"],min:500,pct:0.03},
  {k:"perkMental",lv:"perkMentalLv",e:"🧠",l:"Mental coach",fx:["Morale +0,5 a settimana","Morale +1 a settimana","Morale +1,5 a settimana"],min:400,pct:0.03}];
const STAFF24=(typeof window!=="undefined"&&window.__CPM_NO_PREP281)?STAFF24_PRE281:STAFF24_281;
/* [PO-281 · giro 70, «Pacchetto consigliato»] STAFF PRIVATO CHE SI SENTE. Misura del giro 59: fisioterapista e mental coach
   NON facevano nulla di misurabile (0 infortuni in 2 stagioni nel base; morale gia' a 95 di media), il trainer +5 punti sparsi.
   1) Personal trainer: con un PIANO (perkTrainerFocus = attributo scelto) il ×1,10/1,15/1,20 generico lascia il posto a una
      crescita MIRATA: +1 sull'attributo del piano con quota settimanale 0,08/0,12/0,16 (scalata dal rendimento decrescente),
      decisa da un hash di nome+stagione+settimana (nessun Math.random: il resto della carriera non cambia sequenza).
   2) Nutrizionista + fisioterapista = PREPARATORE ATLETICO (chiave storica perkNutrition): recupero settimanale di prima,
      −3/−4/−5 di fatica nelle GARE RAVVICINATE (piu' gare nella stessa settimana), rientro dagli infortuni −1/−1/−2 settimane
      (mai sotto 1) e il rischio infortuni del vecchio fisioterapista. Chi aveva l'uno o l'altro lo ritrova qui (migration).
   3) Mental coach: niente piu' morale (era al tetto). Riduce la PRESSIONE nelle partite pesanti (la parte negativa di pubblico
      e morale nel tasso dal vivo) e le CONSEGUENZE NEGATIVE dei bivi «tensione» di 25/40/55%.
   Rossi: __CPM_NO_TRAINER281 · __CPM_NO_PREP281 · __CPM_NO_MENTAL281 (comportamento di prima, effetto per effetto). */
function _no281(k){return typeof window!=="undefined"&&!!window["__CPM_NO_"+k+"281"];}
function _h281(k){k=String(k);let h=0;for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))|0;return Math.abs(h);}
const TRAINER_ATTR281=["velocità","tecnica","fisico","mentalità","tiro","passaggio","dribbling","posizionamento"];
function trainerFocus281(p){if(_no281("TRAINER"))return null;const f=p&&p.perkTrainerFocus;return (f&&TRAINER_ATTR281.indexOf(f)>=0&&staffLv24(p,"perkTrainer")>0)?f:null;}
function trainerQuota281(p,v){const lv=staffLv24(p,"perkTrainer");v=v||60;const dim=v>=92?0.015:v>=90?0.03:v>=88?0.05:v>=84?0.11:v>=80?0.18:v>=75?0.28:v>=70?0.35:v>=65?0.45:0.55;return [0,0.08,0.12,0.16][lv]*Math.min(1,dim/0.35);}
/* stats -> stats con il +1 del piano (o invariate). Chiamata UNA volta per settimana avanzata da weeklyGrowthFields. */
function trainerPiano281(p,stats){const f=trainerFocus281(p);if(!f)return stats;const v=stats[f]||60;if(v>=99)return stats;
  const u=(_h281((p.name||"x")+"|"+(p.season||1)+"|"+(p.week||1)+"|pt281")%1000)/1000;return u<trainerQuota281(p,v)?{...stats,[f]:Math.min(99,v+1)}:stats;}
function trainerFx281(p,lv){const f=p&&p.perkTrainerFocus;if(_no281("TRAINER")||!f)return null;
  /* [giro 94 D5 collaudo 177-3 «i numeri non corrispondono» — rosso __CPM_NO_C3D5] il testo del livello usa la STESSA quota del motore
     (trainerQuota281, con il rendimento decrescente sul valore attuale), non la quota piena: prima diceva «ogni 13» dove il motore ne dava 20. */
  if(!(typeof window!=="undefined"&&window.__CPM_NO_C3D5)){const v=((p.stats||{})[f])||60;if(v>=99)return "Piano su "+f+": già al massimo";
    const qv=trainerQuota281({...p,perkTrainer:true,perkTrainerLv:Math.max(1,Math.min(3,lv|0||1))},v);return "Piano su "+f+" ("+v+"): +1 circa ogni "+Math.round(1/qv)+" settimane";}
  const q=[0,0.08,0.12,0.16][lv||1];return "Piano su "+f+": +1 circa ogni "+Math.round(1/q)+" settimane (meno quando l'attributo è già alto)";}
/* [PO-288 · giro 83] IL PIANO DEL TRAINER SI LEGGE. Sui pulsanti-piano: il valore attuale della caratteristica, la RESA (settimane medie per un +1,
   da 1/trainerQuota281: la stessa funzione che decide la crescita, nessuna stima a parte) e un «consigliato» sulle due caratteristiche che
   pesano di piu' nel giudizio (OVR) e sono ancora basse. Pesi = quelli di calcOvr (src/05): il giudizio del gioco e' UNA formula per tutti i
   ruoli, non esistono pesi per ruolo. REGOLA: punteggio = peso OVR x (99 - valore); candidate solo le caratteristiche sotto 85 (sopra la
   crescita del piano e' gia' scarsa); primi 2 per punteggio, a parita' l'ordine di TRAINER_ATTR281. Solo visualizzazione: nessun effetto sul
   motore. Rosso __CPM_NO_PT288 (la schermata di prima). */
const PESI_OVR288={tiro:2.5,tecnica:2,"velocità":1.5,dribbling:1.5,posizionamento:1.5,"mentalità":1,fisico:1,passaggio:1};
function trainerAiuto288(p,lv){
  if(typeof window!=="undefined"&&window.__CPM_NO_PT288)return null;
  const st=(p&&p.stats)||{};const pl={...p,perkTrainer:true,perkTrainerLv:lv>=1?Math.min(3,lv|0):1};
  const righe=TRAINER_ATTR281.map(function(a){const v=Math.round(st[a]||0);const q=v>=99?0:trainerQuota281(pl,v);
    return{a:a,v:v,q:q,sett:q>0?Math.round(1/q):null,score:PESI_OVR288[a]*(99-v),cons:false};});
  /* [giro 341 · PO-622 «consigliato deve essere sui punti deboli!»] REGOLA NUOVA: candidate le caratteristiche che pesano nel giudizio
     (peso OVR >= 1: oggi tutte e otto, calcOvr non ha pesi per ruolo) e sotto 85; si ordinano per VALORE crescente (a parita' di valore
     prima chi pesa di piu', poi l'ordine di TRAINER_ATTR281); «consigliato» va alle due piu' basse e a chi e' a pari merito con la
     seconda (tetto 3). Esempio della foto PO: passaggio 55, velocita' 59, mentalita' 59 → tutte e tre (la terza e' a pari con la seconda);
     tecnica 68 e tiro 72 no. Prima (rosso __CPM_NO_G341): punteggio peso x (99 - valore) → tiro 72 (67,5) e tecnica 68 (62) davanti a
     passaggio 55 (44). */
  if(_g341()){const cand=righe.filter(function(r){return r.v<85&&(PESI_OVR288[r.a]||0)>=1;}).sort(function(x,y){return x.v-y.v||(PESI_OVR288[y.a]-PESI_OVR288[x.a])||TRAINER_ATTR281.indexOf(x.a)-TRAINER_ATTR281.indexOf(y.a);});
    const soglia=cand.length>=2?cand[1].v:(cand[0]?cand[0].v:-1);cand.filter(function(r){return r.v<=soglia;}).slice(0,3).forEach(function(r){r.cons=true;});}
  else righe.filter(function(r){return r.v<85;}).sort(function(x,y){return y.score-x.score||TRAINER_ATTR281.indexOf(x.a)-TRAINER_ATTR281.indexOf(y.a);}).slice(0,2).forEach(function(r){r.cons=true;});
  return{ovr:calcOvr(st),pct:[10,15,20][Math.max(1,Math.min(3,lv|0||1))-1],righe:righe};}
function prepLv281(p){return staffLv24(p,"perkNutrition");}
function prepInfLv281(p){return _no281("PREP")?staffLv24(p,"perkFisio"):prepLv281(p);}/* chi guida il rischio infortuni */
function garaRavv281(p){const w=(p&&p.week)||1;return ((p&&p.calendar)||[]).filter(function(m){return m&&m.week===w;}).length>=2;}
function prepFatica281(p,fat0,fat1){if(_no281("PREP"))return fat1;const lv=prepLv281(p);if(!lv||!garaRavv281(p)||!(fat1>fat0))return fat1;return Math.max(fat0,fat1-[0,3,4,5][lv]);}
function prepRientro281(p,wk){if(_no281("PREP")||!(wk>1))return wk;const lv=prepLv281(p);if(!lv)return wk;return Math.max(1,wk-(lv>=3?2:1));}
function mentalLv281(p){return _no281("MENTAL")?0:staffLv24(p,"perkMental");}
function mentalQuota281(p){return [0,0.25,0.40,0.55][mentalLv281(p)];}
function mentalMorale281(p){return _no281("MENTAL")?0.5*staffLv24(p,"perkMental"):0;}
/* tasso dal vivo: nelle partite pesanti la parte NEGATIVA di pubblico e morale si riduce */
function mentalPressione281(p,mod,pesante){if(!pesante||!(mod<0))return mod;return mod*(1-mentalQuota281(p));}
/* bivi «tensione»: le conseguenze NEGATIVE (morale/forma/popolarita'/fiducia/chimica giu', fatica su) si riducono. Il conto no. */
function mentalTensione281(p,cat,ef){const q=mentalQuota281(p);if(!q||cat!=="tensione"||!ef)return ef;const o={...ef};
  ["morale","form","popularity","coachTrust","chem"].forEach(function(k){if(typeof o[k]==="number"&&o[k]<0)o[k]=Math.round(o[k]*(1-q)*10)/10;});
  if(typeof o.fatigue==="number"&&o.fatigue>0)o.fatigue=Math.round(o.fatigue*(1-q)*10)/10;return o;}
/* [PO-281 · giro 70] 6) GLI EVENTI DI VITA LEGGONO IL CONTO VERO. vita_auto/vita_casa leggevano p.bank (campo che non esiste:
   il conto e' bankBalance) e quindi non uscivano mai. Rosso __CPM_NO_VITA281 = il campo sbagliato di prima. */
function vitaSaldo281(p){return _no281("VITA")?((p&&p.bank)||0):((p&&p.bankBalance)||0);}
function vitaConto281(p,ef){if(_no281("VITA"))return {chem:clamp((p.chem||50)+(ef.chem||0),0,100),bank:Math.max(0,(p.bank||0)+(ef.bank||0))};
  return {...(ef.chem!=null?{teamChemistry:clamp((p.teamChemistry!=null?p.teamChemistry:60)+ef.chem,0,100)}:{}),...(ef.bank!=null?{bankBalance:Math.max(0,Math.round((p.bankBalance||0)+ef.bank))}:{}),...(ef.uff289?uffPatch289(p,ef.uff289,true):{})/* [PO-289] bene/sponsor dell'Ufficio scritti davvero */};}
const STAFF_COSTX24=[0,1,1.8,2.8];
function staffLv24(p,k){if(!p||!p[k])return 0;const d=STAFF24.find(function(s){return s.k===k;});const v=d?p[d.lv]:null;return (typeof v==="number"&&v>=1)?Math.min(3,v|0):1;}
/* [giro 356 · PO-557, economia riaperta dal PO il 24/11 «Apri 557»] LO STAFF DI LIVELLO ALTO E' UN TRAGUARDO. Misurato prima (misura-356.mjs,
   carriere di 14 stagioni sugli handler veri): il costo era una QUOTA FISSA dello stipendio (tutti e tre al livello 3 = 34%, il solo
   trainer 14%), quindi alla portata dalla prima settimana da professionista (giocatore medio: tutto il livello 2 alla settimana 1, tutto il
   livello 3 alla settimana 13) mentre il conto arrivava a milioni. Ora: (1) salire a un livello mai pagato costa un INGAGGIO una tantum dal
   conto, fisso (livello 2 €300.000, livello 3 €2.000.000 per figura, decisione PO 25/11 giro 361): segue la carriera, non lo stipendio; (2) il costo settimanale dei
   livelli 2 e 3 sale (minimo fisso x4/x12, quota dello stipendio x2,2/x4: tutti e tre al livello 3 = 48%). Il livello 1 non cambia.
   Salvataggi: nessun campo obbligatorio. Il livello gia' tenuto (perk*Lv) conta come pagato e resta al PREZZO DI PRIMA; il prezzo nuovo vale
   per i livelli comprati con l'ingaggio (registro staffIng356 = livello piu' alto pagato per figura). Rosso window.__CPM_NO_G356 = prezzi di prima. */
function no356(){return typeof window!=="undefined"&&!!window.__CPM_NO_G356;}
const STAFF_MINX356=[0,1,4,12],STAFF_PCTX356=[0,1,2.2,4],STAFF_ING356=[0,0,300000,2000000];
function staffPagato356(p,k){const d=STAFF24.find(function(s){return s.k===k;});if(!p||!d)return 0;const v=p[d.lv];
  const m=(typeof v==="number"&&v>=1)?Math.min(3,v|0):(p[k]?1:0),r=(p.staffIng356&&p.staffIng356[k])|0;return Math.max(m,Math.min(3,r));}
function staffIngaggio356(p,k,L){if(no356()||!L)return 0;let t=0;for(let i=staffPagato356(p,k)+1;i<=Math.min(3,L);i++)t+=STAFF_ING356[i];return t;}
function staffCost24(p,k,lv){const d=STAFF24.find(function(s){return s.k===k;});const L=lv==null?staffLv24(p,k):lv;if(!d||!L)return 0;const wg=(p&&p.contract&&p.contract.wage)||0;
  if(!no356()&&(L>staffPagato356(p,k)||((p&&p.staffIng356&&p.staffIng356[k])|0)>=L))return Math.round(Math.max(d.min*STAFF_MINX356[L],wg*d.pct*STAFF_PCTX356[L]));
  return Math.round(Math.max(d.min,Math.round(wg*d.pct))*STAFF_COSTX24[L]);}
function staffCostTot24(p){return STAFF24.reduce(function(a,d){return a+staffCost24(p,d.k);},0);}
/* [7.990.0 Patrimonio F2] ACCADEMIA COL TUO NOME. Fondazione una tantum max(150k, 8 stipendi), gestione
   max(400, 2% stipendio) a settimana (sospesa in pausa; a fondi finiti va in pausa da sola). A ogni fine
   stagione esce un ragazzo: nome/ruolo/voto DETERMINISTICI (hash di nome eroe + stagione + fondazione), voto
   55-69 + 1 per stagione di vita (max +8). Popolarita' +2, +2 se il ragazzo vale 70+. Nessun Math.random. */
/* [giro 816 · PO-1018] L'ACCADEMIA A LIVELLI, COME LE ALTRE LINEE DEGLI ACQUISTI. Prima: fondazione max(150 mila, 8 stipendi) e poi
   nient'altro da comprare (giro 759, voce nuova). Scelte PO 08/12 07:07: «Più livelli ed aggiunta 4-5 beni» · prezzi «Fissi in euro, a scalini».
   Tre livelli in ordine: 1 Accademia 150 mila (€600/sett.) · 2 Centro tecnico 1,2 mln (€1.500/sett., ragazzi +5 di voto, popolarita' +1 in piu')
   · 3 Convitto 3 mln (€3.500/sett., due ragazzi a stagione). Salvataggi: campo academy24.lv facoltativo, assente = livello 1; nessun bump.
   Rosso window.__CPM_NO_G816 = accademia di prima (costo dallo stipendio, un livello solo). */
function no816(){return typeof window!=="undefined"&&!!window.__CPM_NO_G816;}
const ACADEMY_LV816=[{lv:1,l:"Accademia",c:150000,week:600,bon:0,n:1,dp:0},{lv:2,l:"Centro tecnico",c:1200000,week:1500,bon:5,n:1,dp:1},{lv:3,l:"Convitto",c:3000000,week:3500,bon:5,n:2,dp:1}];
function academyLv816(p){const a=p&&p.academy24;if(!a)return 0;if(no816())return 1;const v=a.lv|0;return v>=1&&v<=3?v:1;}
function academyNext816(p){if(no816())return null;const v=academyLv816(p);return v>=1&&v<3?ACADEMY_LV816[v]:null;}
function academyCost24(p){if(no816()){const wg=(p&&p.contract&&p.contract.wage)||0;return {found:Math.max(150000,wg*8),week:Math.max(400,Math.round(wg*0.02))};}
  const L=ACADEMY_LV816[Math.max(1,academyLv816(p))-1];return {found:ACADEMY_LV816[0].c,week:L.week};}
function academyName24(p){const nm=String((p&&p.name)||"").trim().split(/\s+/);return "Accademia "+(nm[nm.length-1]||"Campione");}
function academyGrad24(p,season,i2){const a=(p&&p.academy24)||{};const k=String((p&&p.name)||"x")+"|"+season+"|"+(a.founded||0)+(i2?"|"+i2:"");let h=0;for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))|0;h=Math.abs(h);
  const F=(typeof FIRSTNAMES_IT!=="undefined"&&FIRSTNAMES_IT.length)?FIRSTNAMES_IT:["Marco"],S=(typeof SURNAMES_IT!=="undefined"&&SURNAMES_IT.length)?SURNAMES_IT:["Rossi"];
  const POS=["POR","DIF","DIF","CEN","CEN","ATT"];const bonus=Math.max(0,Math.min(8,(season||1)-(a.founded||season||1)));
  const L=ACADEMY_LV816[Math.max(1,academyLv816(p))-1];/* [giro 816] livello 2-3: +5 di voto */
  return {n:F[h%F.length]+" "+S[(h>>>5)%S.length],pos:POS[(h>>>9)%POS.length],r:55+((h>>>13)%15)+bonus+L.bon,s:season||1};}
function academySeason24(ret,prev){try{if(typeof window!=="undefined"&&window.__CPM_NO_ACCADEMIA24)return ret;const a=prev&&prev.academy24;if(!a||a.paused)return ret;
  const L=ACADEMY_LV816[Math.max(1,academyLv816(prev))-1],G=[];for(let i=0;i<L.n;i++)G.push(academyGrad24(prev,prev.season||1,i));/* [giro 816] il convitto ne fa uscire due */
  const dp=G.reduce(function(x,g){return x+2+(g.r>=70?2:0);},0)+L.dp;const cur=ret.academy24||a;
  return {...ret,academy24:{...cur,grads:[...(cur.grads||[]),...G].slice(-12),tot:((cur.tot|0)+G.length)},popularity:Math.min(100,(ret.popularity||20)+dp),
    log:["🏫 "+(a.name||academyName24(prev))+": "+(G.length>1?"escono ":"esce ")+G.map(function(g){return g.n+" ("+g.pos+", "+g.r+")";}).join(" e ")+(G.some(function(g){return g.r>=70;})?" — pronto per una prima squadra":"")+" · popolarità +"+dp,...(ret.log||[])].slice(0,60)};}catch(_e){return ret;}}
/* [7.991.0 Patrimonio F3] INVESTIMENTI A FINE STAGIONE. Una somma vincolata (tolta dal saldo) con un profilo:
   prudente +2..+5% · bilanciato -4..+10% · rischioso -20..+30%. A fine stagione capitale + resa tornano sul
   saldo; la resa e' DETERMINISTICA (hash di nome eroe + stagione + profilo): stesso save, stesso esito. Ritiro
   anticipato: capitale meno l'1%. Attese medie: +3,5% / +3% / +5% — il rischio paga poco in media, molto a volte. */
const INVEST24={prudente:{l:"Prudente",e:"🛡️",min:0.02,max:0.05},bilanciato:{l:"Bilanciato",e:"⚖️",min:-0.04,max:0.10},rischioso:{l:"Rischioso",e:"🎲",min:-0.20,max:0.30}};
function investRate24(p,season,prof){const d=INVEST24[prof]||INVEST24.prudente;const k=String((p&&p.name)||"x")+"|"+season+"|"+prof+"|inv";let h=0;for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))|0;h=Math.abs(h);return d.min+(d.max-d.min)*((h%1000)/999);}
function investSeason24(ret,prev){try{if(typeof window!=="undefined"&&window.__CPM_NO_INVEST24)return ret;const iv=prev&&prev.invest24;if(!iv||!(iv.amt>0))return ret;
  const s=prev.season||1,rate=investRate24(prev,s,iv.prof),gain=Math.round(iv.amt*rate),d=INVEST24[iv.prof]||INVEST24.prudente;
  const k=function(v){v=Math.abs(v);return v>=1000000?String(Math.round(v/100000)/10).replace(".",",")+"M€":v>=10000?Math.round(v/1000)+"k€":Math.round(v).toLocaleString("it-IT")+"€";};
  return {...ret,bankBalance:Math.round((ret.bankBalance||0)+iv.amt+gain),invest24:null,investHist24:[...((prev.investHist24)||[]),{s,prof:iv.prof,amt:iv.amt,gain}].slice(-12),
    log:[d.e+" Investimento "+d.l.toLowerCase()+" chiuso: "+(gain>=0?"+":"−")+k(gain)+" ("+(rate>=0?"+":"−")+String(Math.abs(Math.round(rate*1000)/10)).replace(".",",")+"%) su "+k(iv.amt),...(ret.log||[])].slice(0,60)};}catch(_e){return ret;}}
/* [7.992.0 Patrimonio F4] BENI E STILE DI VITA + EREDITA'. Quattro acquisti una tantum, ognuno con uno STILE
   (sobrio/vistoso) che la piazza e il mister leggono: popolarita' e fiducia del mister cambiano all'acquisto
   (una volta), casa e barca danno +0,5 di morale a settimana. A fine carriera il patrimonio CONTA NELL'EREDITA'
   (scelta PO): legacyPatrimonio24 somma al legacy score fino a +60 (ragazzi dell'accademia, fondazione,
   patrimonio netto = saldo + investimento + meta' del valore dei beni). Peso «Leggero»: max 6% del punteggio. */
const BENI24=[
  {k:"casa",e:"🏡",l:"Casa in città",c:250000,st:"sobrio",pop:1,trust:2,mor:0.5,fx:"Morale +0,5 a settimana",tif:"«Uno di noi: ha messo radici qui.»",mis:"Il mister approva: vivere vicino al centro sportivo aiuta."},
  {k:"auto",e:"🏎️",l:"Auto sportiva",c:150000,st:"vistoso",pop:3,trust:-2,mor:0,fx:"Popolarità +3, fiducia del mister −2",tif:"I tifosi la fotografano fuori dal campo di allenamento.",mis:"Il mister storce il naso: «Meno motori, più allenamento.»"},
  {k:"barca",e:"⛵",l:"Barca",c:700000,st:"vistoso",pop:4,trust:-3,mor:0.5,fx:"Popolarità +4, fiducia del mister −3, morale +0,5 a settimana",tif:"Le foto sulla barca fanno il giro dei social.",mis:"Il mister ti ricorda che le vacanze finiscono a luglio."},
  {k:"fondazione",e:"🤝",l:"Fondazione benefica",c:300000,st:"sobrio",pop:6,trust:2,mor:0,fx:"Popolarità +6, fiducia del mister +2, conta per l'eredità di carriera (valutazione finale)",tif:"La curva espone uno striscione di ringraziamento.",mis:"Il mister in conferenza: «Un esempio per i ragazzi.»"}];
/* [giro 759 · PO-919/PO-904] GLI ACQUISTI SONO UN TRAGUARDO DI CARRIERA. Misurato prima (misura-759.mjs, 14 stagioni sugli handler
   veri, nessuna spesa): beni e accademia tutti alla portata a 25 anni (debole) / 23 (medio) / 22 (forte), il bene piu' caro 700 mila,
   mentre il conto a 32 anni arriva a 20 / 36 / 58 milioni. Scelte PO 08/12 («Più livelli ed aggiunta 4-5 beni» · prezzi «Fissi in euro,
   a scalini» · ultimo acquisto «Verso i 31-32 anni» per il medio): i quattro beni diventano il livello 1 di una LINEA a tre livelli
   (si compra in ordine) e arrivano cinque beni nuovi. Catalogo completo 32,3 milioni. Prezzi fissi: uguali in ogni lega e non si spostano
   col rinnovo. Gli effetti si danno all'acquisto (popolarita'/fiducia, una volta); il morale settimanale resta quello dei livelli 1.
   Salvataggi: nessun campo nuovo (le chiavi nuove vanno in beni24 come le vecchie). Rosso window.__CPM_NO_G759 = solo i quattro beni. */
function no759(){return typeof window!=="undefined"&&!!window.__CPM_NO_G759;}
function fx759(d){return ["Popolarità "+(d.pop>=0?"+":"")+d.pop,d.trust?("fiducia del mister "+(d.trust>0?"+":"−")+Math.abs(d.trust)):""].filter(Boolean).join(", ");}
const BENI759=[
  {k:"casa2",base:"casa",lv:2,req:"casa",e:"🏡",l:"Villa con giardino",c:1200000,st:"sobrio",pop:1,trust:1,mor:0,tif:"«Ha preso casa sulle colline sopra lo stadio: resta qui.»",mis:"Il mister: «Una famiglia tranquilla fa un giocatore tranquillo.»"},
  {k:"casa3",base:"casa",lv:3,req:"casa2",e:"🏡",l:"Tenuta in collina",c:3000000,st:"sobrio",pop:2,trust:1,mor:0,tif:"La tenuta col vigneto diventa meta delle gite dei tifosi.",mis:"Il mister ti chiede una cassa del tuo vino per la cena di squadra."},
  {k:"auto2",base:"auto",lv:2,req:"auto",e:"🏎️",l:"Supercar",c:500000,st:"vistoso",pop:2,trust:-1,mor:0,tif:"Il video della supercar al semaforo fa il giro della città.",mis:"Il mister: «Spero corra anche in campo come in tangenziale.»"},
  {k:"auto3",base:"auto",lv:3,req:"auto2",e:"🏎️",l:"Collezione di auto d'epoca",c:1500000,st:"vistoso",pop:3,trust:-2,mor:0,tif:"Una rivista di motori ti dedica la copertina.",mis:"Il mister sbuffa: «Un garage da museo, la testa dove ce l'ha?»"},
  {k:"barca2",base:"barca",lv:2,req:"barca",e:"⛵",l:"Yacht",c:2000000,st:"vistoso",pop:3,trust:-2,mor:0,tif:"Lo yacht in porto attira i fotografi per tutta l'estate.",mis:"Il mister ricorda a tutti che il ritiro comincia a luglio."},
  {k:"barca3",base:"barca",lv:3,req:"barca2",e:"⛵",l:"Megayacht",c:4000000,st:"vistoso",pop:4,trust:-3,mor:0,tif:"Il megayacht finisce sui giornali di mezza Europa.",mis:"Il mister, gelido: «Ne parliamo quando torni a correre.»"},
  {k:"fondazione2",base:"fondazione",lv:2,req:"fondazione",e:"🤝",l:"Centro sportivo per ragazzi",c:900000,st:"sobrio",pop:3,trust:1,mor:0,tif:"Il centro sportivo della tua fondazione apre nel quartiere.",mis:"Il mister porta la squadra all'inaugurazione."},
  {k:"fondazione3",base:"fondazione",lv:3,req:"fondazione2",e:"🤝",l:"Fondazione internazionale",c:2500000,st:"sobrio",pop:5,trust:2,mor:0,tif:"La tua fondazione apre scuole calcio in tre paesi.",mis:"Il mister in conferenza: «Un campione anche fuori dal campo.»"},
  {k:"ristorante",e:"🍝",l:"Ristorante col tuo nome",c:800000,st:"sobrio",pop:2,trust:1,mor:0,tif:"Al tuo ristorante la sera si mangia sotto le tue maglie incorniciate.",mis:"Il mister prenota per la cena di fine girone."},
  {k:"arte",e:"🎨",l:"Collezione d'arte",c:2000000,st:"sobrio",pop:2,trust:0,mor:0,tif:"Presti due quadri al museo della città: la piazza apprezza.",mis:"Il mister non commenta: «Basta che non li appenda nello spogliatoio.»"},
  {k:"quotaclub",e:"🏟️",l:"Quota del club della tua città",c:3500000,st:"sobrio",pop:5,trust:2,mor:0,tif:"Compri una quota del club dove hai tirato i primi calci: festa in paese.",mis:"Il mister: «Pensa già al dopo, ma con la testa giusta.»"},
  {k:"hotel",e:"🏨",l:"Hotel sul lungomare",c:4000000,st:"sobrio",pop:3,trust:0,mor:0,tif:"Il tuo hotel ospita il ritiro della squadra giovanile.",mis:"Il mister ti chiede lo sconto per le famiglie dei ragazzi."},
  {k:"jet",e:"🛩️",l:"Jet privato",c:5000000,st:"vistoso",pop:4,trust:-3,mor:0,tif:"Il jet privato atterra in città: lo vede tutto il paese.",mis:"Il mister: «Con la squadra si viaggia in pullman.»"}].map(function(d){return {...d,fx:fx759(d)};});
const BENI_LINEE759=["casa","auto","barca","fondazione"];
function beniCatalogo759(){return no759()?BENI24:BENI24.concat(BENI759);}
function bene759(k){const C=beniCatalogo759();for(let i=0;i<C.length;i++)if(C[i].k===k)return C[i];return null;}
/* righe dell'Ufficio: per ogni linea il livello piu' alto posseduto («✓ TUO») e il prossimo da comprare; poi i beni nuovi, in ordine di prezzo */
function beniRighe759(p){const b=(p&&p.beni24)||[],C=beniCatalogo759(),own=function(k){return b.indexOf(k)>=0;},out=[];
  BENI_LINEE759.forEach(function(ln){const L=C.filter(function(d){return d.k===ln||d.base===ln;}).sort(function(x,y){return (x.lv||1)-(y.lv||1);});
    let top=0;L.forEach(function(d,i){if(own(d.k))top=i+1;});if(top)out.push({d:L[top-1],own:true,liv:top,n:L.length});if(L[top])out.push({d:L[top],own:false,liv:top+1,n:L.length});});
  BENI759.filter(function(d){return !d.base&&!no759();}).sort(function(x,y){return x.c-y.c;}).forEach(function(d){out.push({d,own:own(d.k),liv:own(d.k)?1:0,n:1});});
  return out;}
function beneComprabile759(p,d){const b=(p&&p.beni24)||[];return !!d&&b.indexOf(d.k)<0&&(!d.req||b.indexOf(d.req)>=0)&&((p&&p.bankBalance)||0)>=d.c;}
function beniMorale24(p){if(typeof window!=="undefined"&&window.__CPM_NO_BENI24)return 0;const b=(p&&p.beni24)||[];return BENI24.reduce(function(a,d){return a+(b.indexOf(d.k)>=0?d.mor:0);},0);}
  const _SPON_TIERS=[
  {k:"globale",min:86,e:"🌍",n:"testimonial globale",brands:["Aurea Sportswear","Nexon Worldwide","Vela Group"],wk:8000},
  {k:"nazionale",min:72,e:"📺",n:"spot nazionale",brands:["Banca Adria","Caffè Milleluci","Volt Energy"],wk:3000},
  {k:"tecnico",min:55,e:"👟",n:"sponsor tecnico (scarpe)",brands:["Vortex Boots","Falco Nove","Kappa Ridge"],wk:1200},
  {k:"locale",min:35,e:"🏪",n:"sponsor locale",brands:["Concessionaria Del Corso","Panificio La Torre","Ottica Vidale"],wk:400},
];
const sponsorView=(p)=>{try{
  if((p.proStatus||"u18")!=="pro")return null;
  const sn=p.season||1;const pop=p.popularity||0;
  const owned=new Set((p.sponsors||[]).map(s=>s.tier));
  const declined=(p.sponsorDecl&&p.sponsorDecl.season===sn)?p.sponsorDecl.tier:null;
  const shift=p.agentStyle==="global"?6:0;/* §S5: l'agenzia global apre le porte prima */
  const _maxOwnedMin=Math.max(-1,..._SPON_TIERS.filter(x=>owned.has(x.k)).map(x=>x.min));/* [7.162.0 super-test ECO-F11] */
  const _sg859=seguaciSponsor859(p);/* [giro 859 · PO-956] i seguaci aprono la fascia fino a 10 punti prima (0 col rosso) */
  const t=_SPON_TIERS.find(t=>pop>=(t.min-shift-(_sg859?_sg859.anticipo:0))&&!owned.has(t.k)&&declined!==t.k&&t.min>=_maxOwnedMin/* mai una fascia SOTTO quella già firmata: il testimonial globale non firma col panificio locale */);
  if(!t)return null;
  const seed=hashStr((p.name||"x")+"_sp_"+t.k+"_"+Math.floor((sn-1)/3));
  const brand=t.brands[seed%t.brands.length];
  const weekly0=Math.round(t.wk*(0.9+((seed>>>3)%21)/100));/* [7.147.0] >>> (con segno il jitter poteva diventare negativo) */
  if(!_sg859)return{tier:t.k,e:t.e,label:t.n,brand,weekly:weekly0};
  const f=fattoreSeguaci859(_sg859.n,t);/* [giro 859] l'offerta guarda il contatore: fra x0,8 e x1,5 */
  return{tier:t.k,e:t.e,label:t.n,brand,weekly:Math.round(weekly0*f),seg859:{n:_sg859.n,f,prima:pop<(t.min-shift)}};
}catch(_e){return null;}};
/* [giro 859 · PO-956 «I tuoi seguaci sui social», pezzo 2 di 2 — «gli sponsor guardano i seguaci nelle offerte»] le offerte di
   sponsor personale (le quattro fasce qui sopra, marchi inventati gia' passati dall'audit del copyright) leggono il contatore del
   giro 853. Due effetti, nient'altro: (1) ogni fascia ha i suoi «seguaci attesi» (quelli che il contatore darebbe a quella
   popolarita', seguaciIniziali853 al minimo della fascia): con piu' seguaci la fascia si apre prima, fino a 10 punti di popolarita';
   (2) il compenso settimanale dell'offerta va da x0,8 a x1,5 secondo la radice di seguaci/attesi. Un accordo gia' firmato non
   cambia (il compenso resta quello della firma). Rosso __CPM_NO_G859 (o il rosso del 853, che toglie i seguaci) = le offerte di prima. */
function _g859(){return !(typeof window!=='undefined'&&window.__CPM_NO_G859);}
function seguaciAttesi859(t){return Math.round(300+t.min*t.min*30);}
function fattoreSeguaci859(n,t){const r=Math.max(0,n)/seguaciAttesi859(t);return Math.round(clamp(Math.sqrt(r),0.8,1.5)*100)/100;}
function seguaciSponsor859(p){try{
  if(!_g859()||typeof _g853!=="function"||!_g853()||!p||!p.social||!(p.social.n>0))return null;
  const n=p.social.n,pop=+p.popularity||0,eq=Math.sqrt(Math.max(0,n-300)/30);
  return{n,anticipo:Math.round(clamp(eq-pop,0,10))};
}catch(_e){return null;}}
/* per il Profilo: cosa dicono i seguaci agli sponsor (offerta di adesso o prossima fascia) */
function sponsorSeguaci859(p){try{
  const sg=seguaciSponsor859(p);if(!sg||(p.proStatus||"u18")!=="pro")return null;
  const sp=sponsorView(p);if(sp&&sp.seg859)return{tipo:"offerta",brand:sp.brand,label:sp.label,f:sp.seg859.f};
  const owned=new Set((p.sponsors||[]).map(s=>s.tier));
  const maxMin=Math.max(-1,..._SPON_TIERS.filter(x=>owned.has(x.k)).map(x=>x.min));
  const nx=_SPON_TIERS.slice().reverse().find(t=>!owned.has(t.k)&&t.min>maxMin&&seguaciAttesi859(t)>sg.n);
  return nx?{tipo:"prossima",label:nx.n,ref:seguaciAttesi859(nx)}:null;
}catch(_e){return null;}}
/* [PO-289 · giro 84, foto PO «e' un impulso finto, e' gestito dall'ufficio (rendilo credibile o elimina)»] UN IMPULSO NON PROMETTE
   QUELLO CHE L'UFFICIO GIA' GESTISCE: LO TOCCA. «Scuola calcio col tuo nome» non apriva l'Accademia dell'Ufficio (30.000 inventati,
   nessuno stato); la stessa cosa valeva per il mental coach / lo staff (nessun staff), la casa e l'auto (nessun bene, costi inventati) e lo
   sponsor «del procuratore» (15.000 una tantum, nessun contratto). Ora la voce porta una specifica `uff289` ("accademia", "staff:perkMental",
   "bene:casa", "sponsor") e: (1) COMPARE solo se ha senso (uffOk289: Ufficio aperto, cosa non ancora tua, conto che basta); (2) il costo e'
   quello dell'Ufficio (impScelte289 lo scrive sulla scelta quando il pop-up si apre); (3) scegliere SCRIVE lo stato vero (uffPatch289:
   academy24 / perk* / beni24 / sponsors) e il testo dice dove la trovi. Gli sponsor una tantum (spot, endorsement) non sono qui.
   Rosso window.__CPM_NO_IMP289: tutto come nella 7.999.176. Nessun Math.random. Guardiano tests/visual/impulsi-289.mjs. */
function no289(){return typeof window!=="undefined"&&!!window.__CPM_NO_IMP289;}
function uffOk289(p,spec){if(no289()||!p||!spec)return false;
  const w=String(spec).split(":"),t=w[0],k=w[1],b=(p.bankBalance||0),pro=((p.proStatus||"u18")==="pro");
  if(t==="accademia")return pro&&!p.academy24&&b>=academyCost24(p).found;
  if(t==="staff")return pro&&!staffLv24(p,k)&&!!STAFF24.find(function(s){return s.k===k;})&&b>=8*staffCost24(p,k,1);
  if(t==="bene"){const d=BENI24.find(function(x){return x.k===k;});return !!d&&(p.beni24||[]).indexOf(k)<0&&b>=d.c;}
  if(t==="sponsor")return pro&&!!p.agent&&!(p.sponsors||[]).length&&!!sponsorView(p);
  return false;}
/* cosa esce dal conto adesso (la gestione settimanale, se c'e', la paga l'economia dell'Ufficio come per ogni altra voce) */
function uffCosto289(p,spec){const w=String(spec).split(":"),t=w[0],k=w[1];
  if(t==="accademia")return academyCost24(p).found;
  if(t==="bene"){const d=BENI24.find(function(x){return x.k===k;});return d?d.c:0;}
  return 0;}
function uffSett289(p,spec){const w=String(spec).split(":"),t=w[0],k=w[1];
  if(t==="accademia")return academyCost24(p).week;
  if(t==="staff")return staffCost24(p,k,1);
  if(t==="sponsor"){const sp=sponsorView(p);return sp?sp.weekly:0;}
  return 0;}
/* lo stato vero. `b` e' l'oggetto su cui si sta lavorando (gia' con gli effetti della scelta); `senzaDiario` per i punti che non possono toccare log/ledger */
function uffPatch289(b,spec,senzaDiario){if(no289()||!b||!spec)return {};
  const w=String(spec).split(":"),t=w[0],k=w[1],lg=function(s){return senzaDiario?{}:{log:[s,...(b.log||[])].slice(0,60)};};
  if(t==="accademia"){if(b.academy24)return {};
    return {academy24:{name:academyName24(b),founded:b.season||1,grads:[],tot:0,paused:false},...lg("🏫 Hai fondato la "+academyName24(b)+" (stagione "+(b.season||1)+")")};}
  if(t==="staff"){const d=STAFF24.find(function(s){return s.k===k;});if(!d||staffLv24(b,k))return {};
    const m=(typeof b[d.lv]==="number"&&b[d.lv]>=1)?Math.min(3,b[d.lv]|0):1;
    return {[d.k]:true,[d.lv]:m,...lg(d.e+" "+d.l+": livello "+m+" — lo gestisci dall'Ufficio")};}
  if(t==="bene"){const d=BENI24.find(function(x){return x.k===k;});if(!d||(b.beni24||[]).indexOf(k)>=0)return {};
    return {beni24:[...(b.beni24||[]),k],...lg(d.e+" "+d.l+": "+d.tif+" "+d.mis)};}
  if(t==="sponsor"){const sp=sponsorView(b);if(!sp)return {};
    return {sponsors:[...(b.sponsors||[]),{tier:sp.tier,brand:sp.brand,weekly:sp.weekly,season:b.season||1}],
      ...(senzaDiario?{}:{ledger:[...(b.ledger||[]),{t:"sponsor",who:sp.brand,what:"accordo "+sp.label+" da "+sp.weekly+"€/settimana",season:b.season||1,week:b.week||1,club:(b.club&&b.club.id)||""}].slice(-60),
      log:[sp.e+" Accordo con "+sp.brand+" ("+sp.label+"): +"+sp.weekly.toLocaleString("it-IT")+"€/settimana.",...(b.log||[])].slice(0,60)})};}
  return {};}
function uffAvviso289(spec){const t=String(spec).split(":")[0];
  return t==="accademia"?"🏫 Accademia aperta: la trovi nell'Ufficio":t==="staff"?"🧑‍⚕️ Nuovo membro dello staff: lo gestisci dall'Ufficio":t==="bene"?"🏡 Nuovo bene: lo trovi nell'Ufficio":"✍️ Sponsor firmato: lo trovi dal Procuratore";}
/* le scelte con variante `v289` si risolvono quando il pop-up si apre (serve il giocatore per i costi veri): testo con {COSTO}/{SETT}, ef.bank = costo vero */
function impScelte289(ch,p){if(no289()||!ch||!ch.some(function(c){return c&&c.v289;}))return ch;
  return ch.map(function(c){const v=c&&c.v289;if(!v)return c;const out={...c,...v};delete out.v289;
    if(v.uff289){const co=uffCosto289(p,v.uff289),sw=uffSett289(p,v.uff289);out.ef={...(v.ef||{})};if(co>0)out.ef.bank=-co;
      out.txt=String(v.txt||c.txt).replace("{COSTO}",_eur49(co)).replace("{SETT}",_eur49(sw)+" a settimana");}
    return out;});}
function patrimonioNetto24(p){const b=(p&&p.beni24)||[];return Math.round(((p&&p.bankBalance)||0)+((p&&p.invest24&&p.invest24.amt)||0)+beniCatalogo759().reduce(function(a,d){return a+(b.indexOf(d.k)>=0?d.c*0.5:0);},0));}
/* [PO-281 · giro 70] 5) I BENI VIVONO NEL TEMPO. Prima: popolarita'/fiducia una volta all'acquisto e basta. Ora, circa una
   settimana su sei (hash di nome+stagione+settimana: deterministico), uno dei beni posseduti fa parlare qualcuno — stampa,
   tifosi, compagni o mister — e il tono dipende dallo STILE del bene e dall'ultima partita: un bene vistoso dopo una sconfitta
   costa fiducia, uno sobrio dopo una sconfitta fa difendere dai tifosi. Effetti piccoli (±1/±2) ma ricorrenti, con la notizia
   nel diario (campo stampa281, mai sovrascritto dai rami settimana). Chiamata dal chokepoint weeklyStaffRel (tre path).
   Rosso __CPM_NO_BENI281. */
const BENI_REAZ281={
  casa:{w:["tifosi","«Lo vediamo al mercato la domenica: uno di noi.»",{pop:1}],l:["tifosi","Dopo la sconfitta, al bar sotto casa nessuno lo contesta: «Vive qui, ci tiene.»",{pop:1}]},
  auto:{w:["stampa","Un settimanale fotografa la tua auto sportiva: «Vince e se la gode.»",{pop:1}],l:["mister","Dopo la sconfitta il mister nota l'auto nel parcheggio: «Prima il campo.»",{trust:-2}]},
  barca:{w:["compagni","I compagni ti prendono in giro per le foto sulla barca: lo spogliatoio ride.",{chem:1}],l:["stampa","«In barca mentre la squadra perde»: un quotidiano pubblica le foto.",{pop:-2,trust:-1}]},
  fondazione:{w:["stampa","La tua fondazione inaugura un campetto: servizio al telegiornale locale.",{pop:2}],l:["compagni","Nella settimana storta i compagni vengono con te all'evento della fondazione.",{chem:2}]},
  /* [giro 827 · PO-1019/PO-1069] i cinque beni nuovi del 759 parlano come le quattro linee: sobri difesi dai tifosi, vistosi costano fiducia dopo una sconfitta */
  ristorante:{w:["tifosi","I tifosi riempiono il tuo ristorante dopo la partita: «Si mangia bene e si vince.»",{pop:1}],l:["compagni","Dopo la sconfitta la squadra cena al tuo ristorante: lo spogliatoio si ricompatta.",{chem:1}]},
  arte:{w:["stampa","Un critico d'arte elogia la tua collezione: «Un calciatore con occhio.»",{pop:1}],l:["stampa","«Pensa ai quadri, non al campo»: un editoriale ti rimprovera dopo la sconfitta.",{pop:-1}]},
  quotaclub:{w:["tifosi","Nel club della tua città ti applaudono come un presidente onorario.",{pop:2}],l:["tifosi","Dopo la sconfitta la piazza ti difende: «Ha messo i suoi soldi nel club, non è un mercenario.»",{pop:1}]},
  hotel:{w:["stampa","Il tuo hotel sul lungomare finisce sulle guide: «L'investimento del bomber.»",{pop:1}],l:["compagni","Dopo la sconfitta i compagni ti scrivono: «Offri tu all'hotel?» Lo spogliatoio sorride.",{chem:1}]},
  jet:{w:["stampa","Il tuo jet privato fa discutere i rotocalchi: «Vince e vola.»",{pop:1}],l:["mister","Dopo la sconfitta il mister vede il jet in hangar: «Prima il campo, poi il cielo.»",{trust:-2}]},
  /* l'accademia ha un tono per livello (150k · Centro tecnico · Convitto): chi la possiede e' una voce in piu' nell'estrazione */
  accademia1:{w:["tifosi","I ragazzini della tua accademia vengono a vederti: i tifosi applaudono l'idea.",{pop:1}],l:["tifosi","Dopo la sconfitta i tifosi ti difendono: «Guarda cosa fa per i giovani del quartiere.»",{pop:1}]},
  accademia2:{w:["stampa","Il Centro tecnico della tua accademia finisce sul giornale: «Vivaio da prendere ad esempio.»",{pop:2}],l:["compagni","Dopo la sconfitta i compagni vengono al Centro tecnico a provare i tuoi schemi.",{chem:1}]},
  accademia3:{w:["stampa","Il Convitto della tua accademia fa notizia: due ragazzi in più ogni stagione, servizio in tv.",{pop:2}],l:["mister","Dopo la sconfitta il mister dice ai ragazzi del Convitto: «Imparate da come si reagisce.»",{trust:1}]}};
function beniReazione281(p){if(_no281("BENI"))return null;let b=(p&&p.beni24)||[];const lvA=(typeof window!=="undefined"&&window.__CPM_NO_G827)?0:academyLv816(p);if(lvA)b=b.concat(["accademia"+lvA]);/* [giro 827] l'accademia fondata parla col tono del suo livello */if(!b.length||(p.proStatus||"u18")==="u18")return null;
  const h=_h281((p.name||"x")+"|"+(p.season||1)+"|"+(p.week||1)+"|beni281");if(h%6!==0)return null;
  const k=b[(h>>>4)%b.length],d=/^accademia\d$/.test(k)?{e:"🏫",l:"Accademia"}:bene759(k),R=d&&BENI_REAZ281[d.base||k];/* [giro 759] i livelli 2-3 parlano con la voce della loro linea */if(!R||!d)return null;
  const mh=p.matchHistory||[],l=mh[mh.length-1],perso=!!l&&!l.won&&!l.drew;const r=perso?R.l:R.w,fx=r[2];
  return {k,chi:r[0],txt:r[1],dPop:fx.pop||0,dTrust:fx.trust||0,dChem:fx.chem||0,
    voce:{season:p.season||1,week:p.week||1,type:"stampa",e:d.e,headline:d.l+": "+{stampa:"parla la stampa",tifosi:"parlano i tifosi",compagni:"parla lo spogliatoio",mister:"parla il mister"}[r[0]],
      body:r[1]+" ("+[fx.pop?("popolarità "+(fx.pop>0?"+":"")+fx.pop):"",fx.trust?("fiducia del mister "+(fx.trust>0?"+":"")+fx.trust):"",fx.chem?("chimica "+(fx.chem>0?"+":"")+fx.chem):""].filter(Boolean).join(", ")+")"}};}
/* [PO-281 · giro 70] 4) INVESTIMENTI: UN SOLO SISTEMA. Una tabella di rischio comune ai due ingressi (Ufficio F3 e proposte
   d'impulso PO-223), scritta PRIMA della scelta: probabilita' di perdere e perdita massima, calcolate dalle stesse costanti
   che decidono l'esito (INVEST24 qui, INV223 in src/18). La chiusura a fine stagione e' una funzione sola
   (chiudiInvestimenti281, src/18) con un registro solo (investHist24, campo `fonte`) e una notizia di stampa per esito. */
function rischioF3_281(prof){const d=INVEST24[prof]||INVEST24.prudente;const pl=d.min>=0?0:(-d.min)/(d.max-d.min);return {pPerdita:Math.round(pl*100),perditaMax:Math.round(Math.max(0,-d.min)*100),guadMax:Math.round(d.max*100)};}
function rischioTesto281(r){return r.pPerdita<=0?("Rischio basso: non si perde, fino a +"+r.guadMax+"%"):(((r.pPerdita>=40||r.perditaMax>=20)?"Rischio alto":"Rischio medio")+": "+r.pPerdita+"% di probabilità di perdere, fino a −"+r.perditaMax+"% · fino a +"+r.guadMax+"%");}
function legacyPatrimonio24(p){if(typeof window!=="undefined"&&window.__CPM_NO_EREDITA24)return {pts:0,rag:0,fond:0,ric:0,netto:0};
  const rag=Math.min(30,(((p&&p.academy24&&p.academy24.tot)|0))*3),fond=(((p&&p.beni24)||[]).indexOf("fondazione")>=0)?10:0,net=patrimonioNetto24(p);
  const ric=net>=20000000?20:net>=5000000?12:net>=1000000?6:0;return {pts:rag+fond+ric,rag,fond,ric,netto:net};}
/* [7.999.54 collaudo PO «il mister non cambia in nazionale, c'e' sicuramente un bug»] MISURATO nel codice: il gioco non aveva un
   commissario tecnico — in una gara della Nazionale il pop-up delle scelte, le grida e il commento a fine partita usavano
   player.coach, cioe' il MISTER DEL CLUB. Ora ogni nazione ha il suo CT, deterministico (nessun campo nel salvataggio): cognome
   della nazione, cambia a ogni ciclo di 4 stagioni (dopo Europeo/Mondiale). Rosso: __CPM_NO_CT54 torna al mister del club. */
function ctDiNazione(nation,season){try{const d=(typeof NAT_CLUB_DATA!=="undefined"&&NAT_CLUB_DATA[nation||"Italia"])||null;
  const pool=(typeof NAME_BY_NAT!=="undefined"&&((d&&NAME_BY_NAT[d.nat])||NAME_BY_NAT["🇮🇹"]))||null;const last=(pool&&pool.last)||COACH_NAMES;
  const ciclo=Math.floor(((season||1)-1)/4);const k=String(nation||"Italia")+"|ct|"+ciclo;let h=5381;for(let i=0;i<k.length;i++)h=((h<<5)+h)^k.charCodeAt(i);
  h=(typeof _mix32==="function")?_mix32(h>>>0):(h>>>0);const cs=COACH_STYLES[(h>>>7)%COACH_STYLES.length];
  return{name:"CT "+last[h%last.length],style:cs.style,trustMod:0,desc:cs.desc,ciclo};}catch(_e){return null;}}
/* chi parla dalla panchina in QUESTA partita: il CT in Nazionale, il mister del club altrimenti */
function misterInPartita(player,context){if(!(typeof window!=="undefined"&&window.__CPM_NO_CT54)&&/^(national|nationsCup|euroMondiale)/.test(context||"")){const ct=ctDiNazione(player&&player.nation,player&&player.season);if(ct)return ct;}
  return (player&&player.coach)||null;}
/* [7.999.135 PO-215 collaudo PO «c'è anche una potenziale omonimia tra mister»] I cognomi dei mister sono 16 e venivano estratti senza
   guardare chi c'era gia' stato: nel salvataggio del PO «Mister Verdiani» S.4-6 (Difensivo) e un altro «Mister Verdiani» S.13 (Bilanciato).
   misterLibero215: se il cognome proposto e' gia' nella tua carriera (storico + mister in carica) si prende il primo libero nella lista, a
   partire dallo stesso indice (deterministico: anteprima dell'offerta e firma danno lo stesso nome); finiti i 16 si passa ai cognomi italiani
   dell'anagrafe. Il mister in carica che resta non cambia nome. Rosso __CPM_NO_MISTER215 (estrazione di prima). */
function misterUsati215(p){const u=new Set();((p&&p.coachHistory)||[]).forEach(c=>{if(c&&c.name)u.add(c.name);});if(p&&p.coach&&p.coach.name)u.add(p.coach.name);return u;}
function misterLibero215(nome,p,h){try{if(typeof window!=="undefined"&&window.__CPM_NO_MISTER215)return nome;if(!p)return nome;const u=misterUsati215(p);if(!u.has(nome))return nome;
  const L=[...COACH_NAMES,...((typeof NAME_BY_NAT!=="undefined"&&NAME_BY_NAT["🇮🇹"]&&NAME_BY_NAT["🇮🇹"].last)||[]).filter(x=>COACH_NAMES.indexOf(x)<0)];
  const i0=Math.abs(h|0)%L.length;for(let k=0;k<L.length;k++){const n="Mister "+L[(i0+k)%L.length];if(!u.has(n))return n;}return nome;}catch(_e){return nome;}}
function coachDiClub23(club,season,p){try{const k=String((club&&(club.id||club.n))||"x")+"|"+(season||1);let h=0;for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))|0;h=Math.abs(h);
  const cs=COACH_STYLES[(h>>>5)%COACH_STYLES.length];return{name:misterLibero215("Mister "+COACH_NAMES[h%COACH_NAMES.length],p,h),style:cs.style,trustMod:cs.trustMod,desc:cs.desc};}catch(_e){return null;}}
// Sprint 11 — S11.4 Derby database
const DERBIES={
  "juve-inter":{name:"Derby del Monte Alto",e:"⚡"},"inter-juve":{name:"Derby del Monte Alto",e:"⚡"},
  "milan-inter":{name:"Derby del Naviglio Breve",e:"🔴"},"inter-milan":{name:"Derby del Naviglio Breve",e:"🔴"},
  "roma-lazio":{name:"Derby dell'Antica Via",e:"🐺"},"lazio-roma":{name:"Derby dell'Antica Via",e:"🐺"},
  "juve-tor":{name:"Derby della Collina Verde",e:"🏔️"},"tor-juve":{name:"Derby della Collina Verde",e:"🏔️"},
  "napoli-roma":{name:"Derby della Costa Chiara",e:"☀️"},"roma-napoli":{name:"Derby della Costa Chiara",e:"☀️"},
  // [7.8.5 collaudo PO «deve esserci un derby reale: cittadino, regionale acceso…»] derby italiani aggiuntivi tra club rappresentati
  "gen-sam":{name:"Derby del Faro Vecchio",e:"🏮"},"sam-gen":{name:"Derby del Faro Vecchio",e:"🏮"},// Genova (entrambe Lega A)
  "sal-napoli":{name:"Derby del Golfo Basso",e:"🌋"},"napoli-sal":{name:"Derby del Golfo Basso",e:"🌋"},
  "ata-bres":{name:"Derby della Pianura Est",e:"🦁"},"bres-ata":{name:"Derby della Pianura Est",e:"🦁"},
  "fio-bol":{name:"Derby del Crinale Lungo",e:"⛰️"},"bol-fio":{name:"Derby del Crinale Lungo",e:"⛰️"},
  "cag-pal":{name:"Derby dell'Arcipelago Minore",e:"🏝️"},"pal-cag":{name:"Derby dell'Arcipelago Minore",e:"🏝️"},
  "rma-bar":{name:_g453("El Duelo del Siglo","El Clásico"),e:"👑"},"bar-rma":{name:_g453("El Duelo del Siglo","El Clásico"),e:"👑"},
  "rma-atm":{name:_g453("Derbi de la Meseta","Derbi Madrileño"),e:"🌆"},"atm-rma":{name:_g453("Derbi de la Meseta","Derbi Madrileño"),e:"🌆"},
  "mun-mcy":{name:"Derby del Fiume Grigio",e:"🌹"},"mcy-mun":{name:"Derby del Fiume Grigio",e:"🌹"},
  "mun-liv":{name:"Derby della Brughiera Rossa",e:"🥀"},"liv-mun":{name:"Derby della Brughiera Rossa",e:"🥀"},/* [giro 159 PO-359, decisione PO 11/11 «inventare anche i luoghi»] nome tutto inventato, come gli altri derby del mondo del gioco */
  "ars-tot":{name:"Derby della Città Alta",e:"🔫"},"tot-ars":{name:"Derby della Città Alta",e:"🔫"},
  "bay-bvb":{name:_g453("Der Gipfel","Der Klassiker"),e:"🦁"},"bvb-bay":{name:_g453("Der Gipfel","Der Klassiker"),e:"🦁"},
  "psg-marse":{name:_g453("Le Grand Choc","Le Classique"),e:"🗼"},"marse-psg":{name:_g453("Le Grand Choc","Le Classique"),e:"🗼"},
  "gal-fenk":{name:"Derby del Canale Scuro",e:"🌙"},"fenk-gal":{name:"Derby del Canale Scuro",e:"🌙"},
  "ajax-feye":{name:_g453("De Grote Strijd","De Klassieker"),e:"🌷"},"feye-ajax":{name:_g453("De Grote Strijd","De Klassieker"),e:"🌷"},
};
function isDerby(aId,bId){const d=DERBIES[`${aId}-${bId}`]||DERBIES[`${bId}-${aId}`]||null;
  /* [giro 155 · PO-359] «Derby dell'Ovest Lontano» non aveva legame coi due club: il nome ora viene dalle citta' nei loro nomi (FC
     Merseyside, Manchester Rovers). Rosso __CPM_NO_G155_T359 (torna il nome vecchio). */
  if(d&&_g155("T359")&&d.name==="Derby della Brughiera Rossa")return {...d,name:"Derby dell'Ovest Lontano"};
  /* [giro 159 · PO-359] il nome della 190 usava due luoghi reali (Mersey, Manchester): ora e' inventato. Rosso __CPM_NO_G159_T359. */
  if(d&&_g159("T359")&&d.name==="Derby della Brughiera Rossa")return {...d,name:"Derby fra Mersey e Manchester"};
  return d;}
/* [giro 155 · PO-359] l'arco in cui l'eroe fa da mentore a un giovane si chiamava «Il ragazzo della Primavera» anche a 29 anni: ora
   «Il tuo allievo». Rosso __CPM_NO_G155_T359. */
function titoloAllievo359(){return _g155("T359")?"Il ragazzo della Primavera":"Il tuo allievo";}

/* ========================================
   MATCH WEIGHT — importance of the match (1-10)
======================================== */
/* [giro verdetto · collaudo PO 08/12 «Ho già vinto il titolo, sono partite non chiave!»] IL VERDETTO GIA' SCRITTO.
   Foto: Lega A, St.5, W37/38, 1° col titolo matematico: la Home diceva «Partita chiave · Corsa al titolo — ultime giornate»
   e la convocazione «Contro FC Sassolese si decide molto». Causa: calcMatchWeight (title race +3, finale +3 = 7) e
   decisiva185 (R<=3 → «ultime giornate») guardavano la posizione, mai se il verdetto era gia' deciso.
   Ora, con R gare di lega non giocate (questa compresa, dal calendario) e 3R punti ancora in palio per ognuno:
   · titolo vinto: primo e nessun altro puo' raggiungerti (pts altrui + 3R < tuoi pts);
   · titolo perso: qualcuno ha gia' piu' punti di quanti tu ne possa fare (tuoi pts + 3R < suoi pts);
   · salvezza certa: almeno 3 squadre non possono piu' arrivarti davanti o pari;
   · retrocessione certa: almeno n-3 squadre hanno gia' piu' punti del tuo massimo.
   Un verdetto deciso toglie il suo peso (titolo / salvezza) e, se e' gia' festa o gia' condanna (titolo vinto, retrocessione
   certa), anche il peso del «finale di stagione». Restano derby, ex club, rivale, sfide al vertice. Funzione pura.
   Rosso __CPM_NO_GVERD = le regole di prima. Guardiano `npm run verdetto-deciso`. */
function _gVerd(){return !(typeof window!=="undefined"&&window.__CPM_NO_GVERD);}
function verdettoDeciso(p,standings,week){try{
  const out={titoloVinto:false,titoloPerso:false,salvezzaCerta:false,retroCerta:false,R:null};
  if(!_gVerd()||!p)return out;
  const st=standings||p.standings||[];const n=st.length;if(n<2)return out;
  if(!st.some(t=>(t&&t.pts||0)>0))return out;
  const cid=p.club&&p.club.id,cn=p.club&&(p.club.n||p.club.name);
  const mine=st.find(t=>t&&(t.id===cid||(cn&&(t.n||t.name)===cn)));if(!mine)return out;
  const wk=week||p.week||1;
  const lg=(p.calendar||[]).filter(m=>m&&(!m.type||m.type==="league"));
  let R;
  if(lg.length)R=lg.filter(m=>!m.played&&(m.week||0)>=wk).length;
  else R=Math.max(0,Math.ceil((39-wk)*34/38));
  out.R=R;
  const my=mine.pts||0,maxMy=my+3*R,others=st.filter(t=>t&&t!==mine);
  out.titoloVinto=others.every(o=>(o.pts||0)+3*R<my);
  out.titoloPerso=others.some(o=>(o.pts||0)>maxMy);
  out.salvezzaCerta=others.filter(o=>(o.pts||0)+3*R<my).length>=3;
  out.retroCerta=others.filter(o=>(o.pts||0)>maxMy).length>=n-3;
  return out;}catch(_e){return {titoloVinto:false,titoloPerso:false,salvezzaCerta:false,retroCerta:false,R:null};}}
try{if(typeof window!=='undefined'&&_CPM_TEST)window.__CPM_VERD=verdettoDeciso;}catch(_e){}
function calcMatchWeight(player,opponentId,standings,week){
  /* [giro 684 · PO-745] difetto provocato SOLO col banco (?cpmtest=1): peso sempre 1, come se il big match non esistesse. Guardiano npm run big-match-684. */
  if(_CPM_TEST&&typeof window!=='undefined'&&window.__CPM_NO_G684)return 1;
  let w=1;
  if(isDerby(player.club?.id,opponentId))w+=3;
  // Ex-club memory
  const isExClub=(player.history||[]).some(h=>h.clubId===opponentId||h.club===opponentId)||(player.worldMemory||[]).some(m=>m.type==="ex_club"&&m.clubId===opponentId);
  if(isExClub)w+=2;
  if(standings&&standings.length>0){
    const sorted=ordinaClassifica259(standings,(a,b)=>b.pts-a.pts||(b.gd||0)-(a.gd||0));
    const ci=player.club?.id||player.club?.n;
    const myRank=sorted.findIndex(t=>t.id===ci||(t.n||t.name)===(player.club?.n||player.club?.name))+1;
    const total=sorted.length;
    if(myRank>0){
      const topPts=sorted[0]?.pts||0;const myPts=sorted[myRank-1]?.pts||0;
      const _vd=verdettoDeciso(player,standings,week);/* [giro verdetto] un verdetto gia' scritto non pesa */
      if(week>=28&&myRank<=4&&topPts-myPts<=9&&!_vd.titoloVinto&&!_vd.titoloPerso)w+=3;   // title race
      if(week>=25&&myRank>=total-2&&!_vd.salvezzaCerta&&!_vd.retroCerta)w+=2;               // relegation
      const oppRank=sorted.findIndex(t=>t.id===opponentId||(t.n||t.name)===opponentId)+1;
      if(myRank<=3&&oppRank>=1&&oppRank<=3)w+=1;       // top vs top
    }
  }
  let _fin=true;try{const _vf=verdettoDeciso(player,standings,week);if(_vf.titoloVinto||_vf.retroCerta)_fin=false;}catch(_e){}
  if(_fin){if(week>=37)w+=3;else if(week>=35)w+=1;}   // season finale (non a titolo vinto / retrocessione certa)
  if(player.rival&&(player.rival.club?.id===opponentId||player.rival.club?.n===opponentId))w+=2;
  return Math.min(10,w);
}
/* [giro 206 PO-412 «ingresso in campo piu' scenico nelle partite importanti», questionario PO: tutte e quattro — rosso __CPM_NO_G206]
   IL TIPO DI INGRESSO E' UNA TABELLA SOLA. Misurato prima (ingresso-206, braccio rosso): l'ingresso era identico per ogni partita —
   stessa regia (tunnel 3,2 s, giro, fila, carrellata), stessa scena di ~16 s, dall'amichevole alla finale.
   Chi decide: finale > Nazionale > derby > coppa europea > big match (peso >= 7) > normale.
   · regia: «panoramica» = giro completo dello stadio (finali) · «tunnel» = camera sulla bocca del tunnel per 7 s (derby) ·
     «bandiere» = la curva con le bandiere prima della fila (Nazionale) · «standard» = quella di oggi · «breve» = tunnel, uno stacco,
     squadre schierate (partite normali).
   · scena = secondi di SCENA della camminata (gli stacchi tagliano il resto, il passo non cambia: PO-245/PO-285); inno = secondi in piu'
     a squadre schierate coi bambini per mano (finali, coppe europee, Nazionale).
   · coreo = curve con la coreografia a cartoncini (1 = casa, 2 = i due lati) · fumo/coriandoli = accesi o no (la dose la decide il
     dispositivo, in src/12). */
const INGRESSO206={
  finale:   {regia:"panoramica",scena:23,tunnel:3.2,orb:12.5,tagli:[12.5],        coreo:2,fumo:1,coriandoli:1,inno:7},
  nazionale:{regia:"bandiere",  scena:19,tunnel:3.2,orb:8,   tagli:[8],           coreo:1,fumo:1,coriandoli:1,inno:7},
  derby:    {regia:"tunnel",    scena:19,tunnel:7,  orb:7,   tagli:[7],           coreo:1,fumo:1,coriandoli:1,inno:0},
  europea:  {regia:"standard",  scena:16,tunnel:3.2,orb:12,  tagli:[5,12,16.5],   coreo:1,fumo:1,coriandoli:1,inno:7},
  big:      {regia:"standard",  scena:16,tunnel:3.2,orb:12,  tagli:[5,12,16.5],   coreo:1,fumo:1,coriandoli:1,inno:0},
  normale:  {regia:"breve",     scena:9, tunnel:3.2,orb:3.2, tagli:[3.2],         coreo:0,fumo:0,coriandoli:0,inno:0}};
function tipoIngresso206(o){o=o||{};
  if(o.isFinal)return "finale";
  if(o.isNat)return "nazionale";
  if(o.isDerby)return "derby";
  if(/^euro_/.test(String(o.context||"")))return "europea";
  if((+o.mw||0)>=7)return "big";
  return "normale";}
try{if(typeof window!=='undefined'&&_CPM_TEST){window.__CPM_TIPOING206=tipoIngresso206;window.__CPM_INGRESSO206=INGRESSO206;}}catch(_e206){}

// Sprint D1 — Gerarchia di Squadra
const SQUAD_ROLES=['primavera','riserva','rotazione','titolare','leader'];

/* [giro 155 D14, collaudo 177: «Prossimo gradino — Leader» con le tre condizioni soddisfatte] la fascia si assegna con SEI condizioni
   (18-career-app, _capElig: eta' 27+, 130+ presenze, fiducia 90+, OVR 80+, OVR non sotto il livello della squadra, popolarita' 58+) e
   poi arriva in una settimana qualunque (estrazione al 10%): il riquadro ne scriveva tre. Ora le scrive tutte e dice che la fascia
   arriva col tempo. Rosso __CPM_NO_G155_D14. */
function gradinoLeader155(p){const a=p.age||18,m=p.totalMatches||0,t=p.coachTrust||60,o=p.ovr||60,cp=((p.club&&(p.club.prestige||p.club.p))||65)-2,po=Math.round(p.popularity||20);
  if(_g155("D14"))return `Prossimo gradino — Leader: la fascia si guadagna (età 27+ (ora ${a}) · 130+ presenze (ora ${m}) · fiducia del mister 90+ (ora ${t}))`;
  const ok=a>=27&&m>=130&&t>=90&&o>=80&&o>=cp&&po>=58;
  return `Prossimo gradino — Leader: la fascia si guadagna (età 27+ (ora ${a}) · 130+ presenze (ora ${m}) · fiducia del mister 90+ (ora ${t}) · OVR 80+ e non sotto il livello della squadra, ${cp} (ora ${o}) · popolarità 58+ (ora ${po}))`+(ok?". Ci sei: la fascia può arrivare in una qualunque delle prossime settimane.":". Con tutte e sei, la fascia arriva nelle settimane successive, non subito.");}
/* [giro 372 · PO-421 «giudizi che non si contraddicono: fiducia 93/100 e "piu' panchina"»] LE SOGLIE DELLA FIDUCIA SONO UNE.
   La barra (GradiniV235, scheda Club) dice In crisi · In dubbio · Neutro · Fiducioso · Fiducia totale sopra 30/50/70/85; i testi
   del mister che parlano di fiducia (esame del nuovo mister, verifica trimestrale, convocazione) si scelgono dallo STESSO gradino.
   Rosso __CPM_NO_G372 = i testi di prima (soglie proprie: esame dalla sola media voti, verifica dalla sola forma, «uomo di
   fiducia» da 80). Guardiano `npm run giudizi-372`. */
const SOGLIE_FIDUCIA372=[30,50,70,85];
const _g372=()=>!(typeof window!=='undefined'&&window.__CPM_NO_G372);
function gradoFiducia372(t){const x=Math.round(+t||0);return SOGLIE_FIDUCIA372.filter(v=>x>=v).length;}/* 0 crisi · 1 dubbio · 2 neutro · 3 fiducioso · 4 totale */
function calcSquadRole(player){
  const ovr=player.ovr||60;
  const trust=player.coachTrust||60;
  const proStatus=player.proStatus||'u18';
  const recent=(player.matchHistory||[]).slice(-5);
  const avgRat=recent.length?recent.reduce((s,m)=>s+(m.rating||6),0)/recent.length:6.5;/* [7.39.0 §9.2] a storico vuoto (inizio stagione: matchHistory è STAGIONALE) beneficio del dubbio 6.5 — il vecchio 6.0 bloccava strutturalmente rotazione (≥6.2) e titolare (≥6.8): la «gerarchia iniziale dal ritiro» usciva SEMPRE riserva; il gradino titolare resta da dimostrare sul campo */
  const isCap=player.isCaptain||false;
  if(proStatus==='u18')return'primavera';
  /* [giro 94 D9 collaudo 177-3 «offerta: Titolare, minutaggio 76%; dopo la firma Riserva con 1 presenza in 3 settimane» — rosso
     __CPM_NO_C3D9] la promessa dell'offerta firmata (ruoloPromesso94, scritto da acceptTransfer) vale per la stagione della firma: il
     ruolo non scende sotto quello promesso finche' il rendimento regge (media voti >= 6,0). Prima il nuovo club ripartiva da fiducia 50
     e storico vuoto, cioe' «riserva» per costruzione, qualunque cosa avesse promesso. */
  const _pr94=player.ruoloPromesso94;
  if(_pr94&&_pr94.s===(player.season||1)&&avgRat>=6.0&&!(typeof window!=='undefined'&&window.__CPM_NO_C3D9)){
    const _ord94=['primavera','riserva','rotazione','titolare','leader'];
    const _r94=(isCap&&ovr>=80&&trust>=75)?'leader':(ovr>=78&&trust>=72&&avgRat>=6.8)?'titolare':(ovr>=68&&trust>=55&&avgRat>=6.2)?'rotazione':(ovr>=58&&trust>=40)?'riserva':'primavera';
    return _ord94.indexOf(_r94)>=_ord94.indexOf(_pr94.r)?_r94:_pr94.r;}
  if(isCap&&ovr>=80&&trust>=75)return'leader';
  if(ovr>=78&&trust>=72&&avgRat>=6.8)return'titolare';
  if(ovr>=68&&trust>=55&&avgRat>=6.2)return'rotazione';
  if(ovr>=58&&trust>=40)return'riserva';
  return'primavera';
}

/* ========================================
   COACH DECISION — titolare / panchina / non convocato
======================================== */
function calcCoachDecision(player,matchWeight=1,rng){
  const trust=clamp(player.coachTrust||60,0,100);
  const form=clamp(player.form||70,30,95); // Sprint 153: canonical fallback + bounds
  const fatigue=clamp(player.fatigue||0,0,100);
  // recent 3-match average rating (fallback 6.0)
  const recent=(player.matchHistory||[]).slice(-3).map(m=>m.rating||6.0);
  const avgRating=recent.length>0?recent.reduce((s,r)=>s+r,0)/recent.length:6.0;
  // normalize form [30,95]→[0,100] so score thresholds stay calibrated
  const formNorm=((form-30)/65)*100;
  // score 0-100
  let score=trust*0.40+formNorm*0.25+(100-fatigue)*0.20+(avgRating-5)*7.5;
  // big match boost — coach puts his best player in crucial games
  if(matchWeight>=7)score+=10;
  // Sprint D1: modulazione gerarchia (±8 — non altera la calibrazione, solo sfuma le soglie)
  const roleBonus={'leader':8,'titolare':4,'rotazione':0,'riserva':-5,'primavera':-8};
  score+=roleBonus[player.squadRole||'riserva']||0;
  // Sezione 8: OVR del giocatore vs livello della rosa (prestige club ≈ media dei compagni) — un talento
  //   sopra la media si prende il posto, chi è sotto livello resta più spesso in panchina (realismo "2-3 stagioni da riserva")
  const _clubLvl=player.club?.prestige||player.club?.p||65;
  const _ovrEdge=(player.ovr||60)-_clubLvl;
  score+=clamp(_ovrEdge*0.7,-12,14);
  /* [giro 69 PO-156 «A — Curva netta», rosso __CPM_NO_156] L'ETA' PESA SULLA SCELTA DEL MISTER, E LA SCELTA E' GRADUATA. Misurato
     (banco L6-bis, giro 67 §4): titolare 93,5% a 17-20 anni e 95% a 31+, nessuna gavetta e nessun declino. E il punteggio ha una
     distribuzione strettissima (sonda giro 69: una penalita' fissa di 13 punti portava la gavetta da 86% a 0% di titolarita'):
     con la soglia secca a 50 ogni profilo e' titolare sempre o mai. Ora (1) l'eta' pesa: -8 fino a 20 anni, +2 a 21-25, +6 a
     26-30, -7 a 31-32, -12 da 33 (solo professionisti); (2) titolare con probabilita' logistica sul punteggio (centro 50, scala 8),
     estratta da un hash di stagione/settimana/nome: la stessa gara da' sempre la stessa scelta (prompt, simulazione, banco).
     [giro 82 PO-287, rosso __CPM_NO_NEUTRO287] con l'eroe neutro (senza il Finalizzatore) la gavetta misura titolare 53,3 · 55,8 · 58,8 e minuti 61,1 · 65 contro i limiti 55 e 63 (bersagli 45 e 55, nei giri 78: 47-55): a 17-20 anni la penalita' passa da -8 a -10 (centro della gavetta riportato verso i bersagli). */
  let _tit156=null;
  if(!(typeof window!=='undefined'&&window.__CPM_NO_156)&&(player.proStatus||'u18')==='pro'){const _a156=player.age||24;score+=_a156<=20?((typeof neutro287==='function'&&neutro287())?-10:-8):_a156<=25?2:_a156<=30?6:_a156<=32?-7:-12;
    const _u156=(Math.abs(hashStr("cd156|"+(player.season||1)+"|"+(player.week||1)+"|"+(player.name||"")))%1000)/1000;_tit156=_u156<1/(1+Math.exp(-(score-50)/8));}
  score=clamp(score,0,100);
  let status,reason,entryMinute=60;
  if(trust<12||(score<25&&trust<30)){
    status="not_called";
    reason=trust<12
      ?"Il mister non ha fiducia in te in questo momento. Non sei nei convocati."
      :(fatigue>80?"Non sei in condizione fisica di giocare. Ti serve riposo.":"Il tecnico ha preferito altri. Lavora in allenamento per riconquistare un posto.");
  } else if((_tit156!=null?!_tit156:score<50)||fatigue>78){
    status="bench";
    // Sprint 142 + [7.8.11 collaudo tester «subentra sempre tra il 48' e il 60'»]: finestre PIÙ AMPIE
    //   → il subentro non si raggruppa più in un intervallo fisso. Resta correlato alla fiducia (più fiducia =
    //   ingresso mediamente più anticipato/di peso), ma ora un titolare-di-fiducia può entrare al 46' come al 68',
    //   uno di media fiducia dal 52' al 74', un ultimo-della-rosa dal 60' all'82'.
    const _rnd=(min,max)=>min+Math.floor((rng||Math.random)()*(max-min+1));/* [giro 69 PO-156] rng seedato dal percorso simulato */
    entryMinute=trust>=65?_rnd(46,68):trust>=45?_rnd(52,74):_rnd(60,82);
    // [7.140.0 collaudo PO «non indicare da nessuna parte il minuto in cui entrerà l'eroe dalla panchina»] il minuto
    //   d'ingresso resta calcolato (entryMinute) ma NON viene più svelato: solo «tieniti pronto, il mister ti chiamerà».
    reason=fatigue>78
      ?`Troppa stanchezza. Panchina — tieniti pronto, il mister ti chiamerà.`
      :form<40
      ?`Sei in un momento di appannamento. Panchina — pronto a entrare e dimostrare chi sei.`
      :trust<40
      ?`C'è qualcuno davanti a te. Panchina — fatti trovare pronto.`
      :`Scelta tattica: oggi panchina. Preparati: potresti entrare in qualsiasi momento.`;
  } else {
    status="starter";
    reason=_ovrEdge>=8
      ?"Sei tra i migliori della rosa — il mister non può lasciarti fuori. Titolare."
      :(_g372()?gradoFiducia372(trust)>=4:trust>=80)
      ?"Sei il suo uomo di fiducia. Titolare inamovibile."
      :matchWeight>=7
      ?"Partita cruciale — il mister conta su di te dal primo minuto."
      :avgRating>=7.0
      ?"Le ultime prestazioni ti hanno guadagnato la maglia da titolare."
      :"Sei in formazione. Dai il massimo.";
  }
  /* [giro 190 · PO-380b · G181-02 «la frase del mister e' identica 6 volte su 6»] LA CONVOCAZIONE RACCONTA LA SETTIMANA VERA.
     La scelta del mister (status, minuto d'ingresso) resta quella di sopra, intatta; cambia solo la FRASE, scelta fra i fatti
     della settimana: l'avversario in calendario, l'ultimo voto e contro chi, la serie di gol, la stanchezza, la forma. Nessun
     sorteggio: la variante si sceglie da un hash di stagione/settimana/nome, quindi la stessa settimana dice sempre la stessa
     cosa. Rosso __CPM_NO_G190B = la frase fissa di prima. */
  try{if(!(typeof window!=='undefined'&&window.__CPM_NO_G190B)){const _r190=fraseConvocazione190(player,status,reason,{trust,fatigue,form,avgRating,matchWeight,ovrEdge:_ovrEdge});if(_r190)reason=_r190;}}catch(_e190){}
  return{status,reason,entryMinute};
}
function fraseConvocazione190(player,status,base,f){
  const wk=player.week||1;const cal=Array.isArray(player.calendar)?player.calendar:[];
  const md=cal.find(m=>m&&m.week===wk&&!m.played)||null;const avv=md&&(md.opponentName||(md.opponent&&md.opponent.n))||null;
  const mh=Array.isArray(player.matchHistory)?player.matchHistory:[];const ult=mh.length?mh[mh.length-1]:null;
  const voto=ult&&typeof ult.rating==="number"?ult.rating:null;const vt=voto!=null?voto.toFixed(1).replace(".",","):null;const prec=ult&&ult.opponent?String(ult.opponent):null;
  let serie=0;for(let i=mh.length-1;i>=0;i--){if((mh[i]&&mh[i].goals)>0)serie++;else break;}
  const gUlt=ult&&ult.goals>0?ult.goals:0;
  const c=[];/* ogni candidata cita un fatto della settimana; si scelgono solo quelle vere */
  if(status==="starter"){
    if(serie>=2)c.push(`${serie} partite di fila in gol: chi segna non si tocca. Titolare${avv?" contro "+avv:""}.`);
    if(gUlt>0&&prec)c.push(`${gUlt>1?gUlt+" gol":"Il gol"} al ${prec} ti ha messo in vetrina: ${avv?"contro "+avv+" ":""}parti dal primo minuto.`);
    if(voto!=null&&voto>=7.3)c.push(`Quel ${vt} in pagella${prec?" contro il "+prec:""} è ancora sulla lavagna dello spogliatoio. Titolare.`);
    if(voto!=null&&voto<6&&prec)c.push(`Dopo il ${vt} contro il ${prec} il mister ti rimette dentro: titolare${avv?" contro "+avv:""}, rispondi in campo.`);
    if(f.fatigue>=55)c.push(`Le gambe sono un po' pesanti, ma${avv?" contro "+avv:""} il mister non rinuncia a te: titolare, dosa le energie.`);
    if(f.matchWeight>=7&&avv)c.push(`Contro ${avv} si decide molto: il mister conta su di te dal primo minuto.`);
    if(avv&&f.ovrEdge>=8)c.push(`Contro ${avv} il mister non ci pensa due volte: sei tra i migliori della rosa, titolare.`);
    if(avv&&(_g372()?gradoFiducia372(f.trust)>=4:f.trust>=80))c.push(`Il mister ha scritto il tuo nome per primo sulla lavagna${avv?" per la gara con "+avv:""}. Titolare.`);
    if(avv&&f.form>=75)c.push(`In settimana in allenamento sei stato il più brillante: contro ${avv} giochi dall'inizio.`);
    if(avv)c.push(`Contro ${avv} parti dal primo minuto: il mister ti ha comunicato la formazione dopo la rifinitura.`);
  }else if(status==="bench"){
    if(f.fatigue>78)c.push(`Hai nelle gambe tutte le partite delle ultime settimane: ${avv?"contro "+avv+" ":""}parti dalla panchina, tieniti pronto.`);
    if(voto!=null&&voto<6&&prec)c.push(`Il ${vt} contro il ${prec} pesa ancora: ${avv?"con "+avv+" ":""}si parte dalla panchina. Fatti trovare pronto.`);
    if(gUlt>0&&prec)c.push(`Il gol al ${prec} non è bastato per la maglia da titolare: ${avv?"contro "+avv+" ":""}panchina, ma il mister ti terrà d'occhio.`);
    if(avv&&f.trust<40)c.push(`Contro ${avv} il mister preferisce chi c'è davanti a te. Panchina: in allenamento puoi cambiargli idea.`);
    if(avv)c.push(`Contro ${avv} parti dalla panchina: scelta tattica del mister, ma la partita è lunga.`);
  }else if(status==="not_called"){
    if(f.fatigue>80)c.push(`Il fisico chiede riposo: ${avv?"la gara con "+avv+" la guardi":"questa la guardi"} dalla tribuna.`);
    if(voto!=null&&voto<6&&prec)c.push(`Dopo il ${vt} contro il ${prec} il mister ha scelto altri. ${avv?"Contro "+avv+" non":"Non"} sei tra i convocati.`);
    if(avv)c.push(`La lista per ${avv} è appesa in bacheca e il tuo nome non c'è. Lavora in allenamento per tornarci.`);
  }
  if(!c.length)return null;/* senza fatti (prima giornata, nessun avversario) resta la frase di sempre */
  const h=Math.abs(hashStr("conv190|"+(player.season||1)+"|"+wk+"|"+(player.name||"")+"|"+status));
  return c[h%c.length];
}

/* ========================================
   RIVAL NPC — parallel career antagonist
======================================== */
const RIVAL_FIRST=["Marco","Luca","Federico","Alessandro","Matteo","Lorenzo","Davide","Simone","Francesco","Roberto","Esteban","Pablo","Carlos","Diego","João","Bruno","Antoine","Théo","Yanis","Florian","Leon","Kai","Harry","Mason","Marcus","Phil","Kofi","Eirik","Vitor","Pedro"];
const RIVAL_LAST=["Rossi","Ferrari","Conti","Bianchi","Romano","Ricci","Greco","Russo","Moretti","Gallo","García","López","Martínez","Fernández","González","Silva","Santos","Costa","Dupont","Martin","Bernard","Müller","Schmidt","Bauer","Wolf","Smith","Jones","Williams","Brown","Taylor","Asante","Whitcombe"];
function generateRival(player){
  const fn=pick(RIVAL_FIRST),ln=pick(RIVAL_LAST);
  const age=clamp((player.age||18)+rng(-1,3),17,24);
  const ovr=clamp((player.ovr||65)+rng(-4,6),55,88);
  const lc=getLeagueClubs(player).filter(c=>c.id!==player.club?.id&&c.n!==player.club?.n);
  const club=lc.length>0?pick(lc.slice(0,Math.min(8,lc.length))):null;
  return{name:`${fn} ${ln}`,nation:player.nation||"Italia",age,ovr,
    club:club?{n:club.n,id:club.id,p:club.p,lg:club.lg,c:club.c,nat:club.nat}:null,
    goals:rng(4,14),totalGoals:rng(6,22),assists:rng(2,8),trophies:0,seasons:1,
    relationship:"sconosciuto"};
}
// Sprint 24 — generate 3 teammates from the actual squad roster (seeded by club+season)
function generateTeammates(player,keepBond){
  // [7.106.3 collaudo PO «Nino non lo vedo in rosa»] archetipi/SLOT stabili dal SOLO club (non cambiano ogni stagione),
  //   ma i NOMI vengono dalla rosa CORRENTE (season-aware, stesso pool di generateTeamRoster) → i compagni «Nello
  //   spogliatoio» sono SEMPRE giocatori REALI presenti in rosa. keepBond{archetype:bond} preserva il legame al refresh.
  const cseed=hashStr(player.club?.id||player.club?.n||"u18");
  const sr=(n)=>((cseed*9301+49297*(n+1))%233280)/233280;
  const roster=generateTeamRoster(player.club||{id:"u18",n:"U18",nat:"🇮🇹"},player.season||1);
  const pool=seededShuffle(roster.slice(1),cseed^0xDEADBEEF); // skip GK
  const archs=TEAMMATE_ARCHETYPES.filter(a=>a.id!=="ex_capitano");/* [7.184.0 collaudo PO «troppi ex capitano!»] ex_capitano è un ruolo ASSUNTO (cessione fascia 7.5.0/7.179.0), mai pescabile a caso: nel pool poteva uscire INSIEME a capitano → con l'eroe capitano la conversione ne produceva DUE */
  for(let i=archs.length-1;i>0;i--){const j=Math.floor(sr(i)*(i+1));[archs[i],archs[j]]=[archs[j],archs[i]];}
  return archs.slice(0,3).map((a,i)=>{const _cap=(a.id==="capitano"&&player&&player.isCaptain);/* [7.179.0 collaudo PO «possibile incongruenza capitano»: se la fascia è dell EROE, ogni rigenerazione dei compagni ricreava comunque un compagno "Il Capitano" (il fix 7.5.0 copriva solo il passaggio di fascia) → qui, al chokepoint, diventa L Ex Capitano */
    return {name:(pool[i]&&pool[i].name)||"Compagno",archetype:_cap?"ex_capitano":a.id,icon:_cap?"🎖️":a.icon,bond:(keepBond&&keepBond[a.id]!=null)?keepBond[a.id]:40};});
}
// [7.106.3] i compagni salvati (name congelato alla stagione di ingaggio) vanno RI-SINCRONIZZATI alla rosa corrente:
//   stesso pool di generateTeammates → l'i-esimo teammate riceve il nome dell'i-esimo slot ATTUALE (archetipi/bond intatti).
function syncTeammateNames(player){
  /* [giro 182 · PO-379 «i 3 compagni dello spogliatoio dove li ha pescati?»] l'uscita su proStatus «u18» lasciava in Primavera
     i compagni pescati alla CREAZIONE (club null → rosa finta «U18»): misurato 0/3 nella «Rosa» mostrata, contro 3/3 da
     professionista. Ora il riallineamento vale in Primavera e da professionista: stessa rosa del pannello (generateTeamRoster
     sul club in cui giochi), archetipi e legame intatti, idempotente. Rosso __CPM_NO_G182_SPOG = comportamento di prima. */
  const _no182=(typeof window!=='undefined'&&window.__CPM_NO_G182_SPOG);
  const tms=player.teammates;if(!tms||!tms.length||!player.club||(_no182&&(player.proStatus||"u18")==="u18"))return tms;
  const cseed=hashStr(player.club?.id||player.club?.n||"u18");
  const roster=generateTeamRoster(player.club,player.season||1);
  const pool=seededShuffle(roster.slice(1),cseed^0xDEADBEEF);
  let changed=false;const out=tms.map((t,i)=>{const nm=(pool[i%pool.length]||{}).name;if(nm&&nm!==t.name){changed=true;return{...t,name:nm};}return t;});
  return changed?out:tms;
}
// Sprint 24 — pick 3 journalists (seeded random selection from pool)
function generateJournalists(){
  const pool=shuffle([...JOURNALIST_POOL]);
  return pool.slice(0,3).map(j=>({...j,trust:50,lastTone:null}));
}
// Sprint 24 — readable label from journalist trust
function getJournalistRelLabel(trust){
  if(trust>=80)return"🌟 Fan sfegatato";
  if(trust>=65)return"👍 Favorevole";
  if(trust>=45)return"😐 Neutrale";
  if(trust>=30)return"😤 Critico";
  return"🔥 Ostile";
}
// Sprint 25 — seeded ultra group name per club
function generateUltrasName(clubId){
  const seed=hashStr(String(clubId||"club"));
  const sr=(n)=>((seed*9301+49297*(n+1))%233280)/233280;
  const pre=ULTRAS_PREFIXES[Math.floor(sr(1)*ULTRAS_PREFIXES.length)];
  const suf=ULTRAS_SUFFIXES[Math.floor(sr(2)*ULTRAS_SUFFIXES.length)];
  return`${pre} ${suf}`;
}
// Sprint 16 — Weather system
// Sprint 82 — 20 atmospheric conditions (tod field = restrict to specific time of day)
const WEATHER_TYPES=[
  /* [7.154.0 collaudo PO «spesso è brutto tempo nelle partite, rivedere la logica»] REBILANCIAMENTO dei pesi BASE:
     prima il bel tempo (sunny/partly/cloudy/overcast=14) era quasi pari al brutto (16) → col boost clima/stagione il
     brutto sfiorava il 53-64% in autunno/inverno nei climi piovosi. Ora il SERENO DOMINA la base (sunny 9 · partly 7
     · cloudy 5 · overcast 3) e la pioggia leggera/foschia è ridotta → brutto tempo ~10% sud/estate, ~22% tipico, ~45%
     peggior caso (inverno piovoso, realistico). Clima-sede e stagionalità (climateWeights/seasonalWeights) INVARIATI. */
  {id:"sunny",    name:"Soleggiato",      e:"☀️",  pitchFx:null,   ef:{},                        w:9},
  {id:"partly",   name:"Parz. nuvoloso",  e:"⛅",  pitchFx:null,   ef:{},                        w:7},
  {id:"cloudy",   name:"Nuvoloso",        e:"🌥️",  pitchFx:null,   ef:{},                        w:5},
  {id:"overcast", name:"Coperto",         e:"☁️",  pitchFx:null,   ef:{},                        w:3},
  {id:"heat",     name:"Caldo torrido",   e:"🌡️",  pitchFx:null,   ef:{fatigue:4},               w:2},
  {id:"cold",     name:"Freddo secco",    e:"🌬️",  pitchFx:null,   ef:{spd:-2},                  w:2},
  {id:"humid",    name:"Afosa",           e:"💧",  pitchFx:null,   ef:{fatigue:3},               w:1},
  {id:"wind",     name:"Vento forte",     e:"💨",  pitchFx:"wind", ef:{tiro:-6},                 w:2},
  {id:"drizzle",  name:"Pioggerella",     e:"🌦️",  pitchFx:"rain", ef:{pass:-2},                 w:2},
  {id:"rain",     name:"Pioggia",         e:"🌧️",  pitchFx:"rain", ef:{pass:-5,spd:-3},          w:2},
  {id:"mist",     name:"Foschia",         e:"🌁",  pitchFx:"fog",  ef:{},                        w:1},
  {id:"fog",      name:"Nebbia",          e:"🌫️",  pitchFx:"fog",  ef:{},                        w:1},
  {id:"hail",     name:"Grandine",        e:"🌨️",  pitchFx:"snow", ef:{pass:-6,spd:-5,tiro:-4},  w:1},
  {id:"snow",     name:"Nevicata",        e:"❄️",  pitchFx:"snow", ef:{pass:-8,spd:-8},          w:1},
  {id:"thunder",  name:"Fulmini",         e:"⚡",  pitchFx:"storm",ef:{pass:-8,spd:-4,tiro:-3},  w:1},
  {id:"storm",    name:"Temporale",       e:"⛈️",  pitchFx:"storm",ef:{pass:-10,spd:-6,tiro:-5}, w:1},
  {id:"rainbow",  name:"Arcobaleno",      e:"🌈",  pitchFx:"rain", ef:{morale:3},                w:1,tod:["day","dawn"]},
  {id:"golden",   name:"Ora d'oro",       e:"✨",  pitchFx:null,   ef:{},                        w:1,tod:["dusk","dawn"]},
  {id:"sunset",   name:"Tramonto rosso",  e:"🌅",  pitchFx:null,   ef:{},                        w:2,tod:["dusk"]},
  {id:"starry",   name:"Notte stellata",  e:"🌟",  pitchFx:null,   ef:{},                        w:2,tod:["night"]},
];
/* [7.260.0 collaudo PO «il meteo non è congruente» — ☀️ nell'header su partita NOTTURNA] «sunny/partly/heat» non
   hanno vincolo tod (giusto: una notte serena esiste) ma nome+emoji sono DIURNI → adattatore di DISPLAY per le
   gare serali: il meteo resta lo stesso, cambia solo come lo racconti. Puro, usato dai siti di render. */
const weatherNightDisp=(w,night)=>{if(!w||!night)return w;
  if(w.id==="sunny")return{...w,e:"🌙",name:"Notte serena"};
  if(w.id==="partly")return{...w,e:"🌙",name:"Poco nuvoloso"};
  if(w.id==="heat")return{...w,e:"🌡️",name:"Notte afosa"};
  return w;};
// [7.0.0 collaudo PO «gli eventi atmosferici non devono essere casuali: in Germania nebbia/neve, al Sud Italia
//   rarissimo»] CLIMA PER SEDE: moltiplicatori sui pesi meteo in base al campionato del padrone di casa,
//   con distinzione NORD/SUD per l'Italia a livello di club (la pianura padana ha la nebbia, Palermo no).
const _CLIMATE_SOUTH_IT=new Set(["napoli","roma","lazio","cag","lec","pal","cat","bar2","cos","sal"]);
function climateWeights(club){
  const lg=club?.lg||"",id=club?.id||"";
  if(lg==="Nazionale")return{};
  if(/Deutsche/.test(lg))return{snow:2.2,hail:1.6,fog:2.2,mist:1.8,rain:1.5,drizzle:1.4,cold:1.6,heat:0.4,humid:0.5};
  if(/Premier|Championship/.test(lg))return{rain:2.0,drizzle:2.2,fog:1.8,mist:1.8,wind:1.4,cold:1.2,snow:0.9,heat:0.3,humid:0.6};
  if(/Ibérica/.test(lg))return{heat:2.2,sunny:1.6,humid:1.3,snow:0.15,hail:0.3,fog:0.5,mist:0.7,rain:0.7,drizzle:0.8,cold:0.5};
  if(/Lusitana/.test(lg))return{heat:1.6,sunny:1.5,snow:0.1,hail:0.3,fog:0.8,cold:0.5};
  if(/Oranje|Belga/.test(lg))return{rain:1.8,drizzle:1.9,wind:1.8,fog:1.5,mist:1.5,cold:1.2,heat:0.4};
  if(/Anatolica/.test(lg))return{heat:1.8,sunny:1.4,snow:0.8,fog:0.8,rain:0.9};
  if(/Ligue/.test(lg))return{rain:1.3,drizzle:1.3,fog:1.2,mist:1.2,snow:0.8};
  if(_CLIMATE_SOUTH_IT.has(id))return{heat:2.0,sunny:1.7,humid:1.4,snow:0.08,hail:0.25,fog:0.35,mist:0.6,rain:0.75,drizzle:0.8,cold:0.5};
  return{snow:1.3,fog:1.7,mist:1.6,rain:1.2,drizzle:1.2,cold:1.3,heat:0.8};// nord Italia (Lega A/B/Primavera)
}
// [7.147.0 collaudo PO «spesso piove/diluvia/nevica, siamo in Italia non in Groenlandia! soprattutto la 38ª
//   giornata è solitamente a fine primavera!»] STAGIONALITÀ del meteo: la stagione di gioco va da FINE AGOSTO
//   (W1) a FINE MAGGIO (W38) — il vecchio `isWinter = wk<=10||wk>=33` (×3 precipitazioni) era INVERTITO:
//   rendeva piovose/nevose proprio le prime giornate (estate) e le ultime (primavera!). Moltiplicatori per
//   FASE dell'anno, composti col clima della sede (climateWeights): neve SOLO nel cuore dell'inverno.
function seasonalWeights(wk){
  if(wk<=6)  return{heat:1.6,sunny:1.5,partly:1.2,humid:1.3,snow:0,hail:0.2,cold:0.2,fog:0.3,mist:0.5,rain:0.55,drizzle:0.6,storm:0.8,thunder:0.9};      // fine estate (ago-set)
  if(wk<=13) return{rain:1.25,drizzle:1.2,fog:1.15,mist:1.2,wind:1.2,snow:0.05,hail:0.3,cold:0.7,heat:0.5};                                              // autunno (ott-nov)
  /* [7.324.0 collaudo PO «la neve deve essere un evento rarissimo» — due gare dell'Europeo di fila imbiancate]
     La finestra dei tornei per Nazionali (W20-24) cade ESATTAMENTE nel moltiplicatore invernale: neve 1.6 +
     grandine 1.2 (che usa lo stesso effetto visivo) davano il 6.8% a partita d'inverno = ~35% di vederne
     almeno una in un torneo da 6 gare. Ora 0.3/0.35 → ~1.6% a partita nel cuore dell'inverno (~9% su un
     torneo intero), che scala col clima della sede: in Germania resta piu' probabile (×2.2), al sud quasi
     impossibile (×0.08). Rara davvero, senza sparire dal gioco. */
  if(wk<=24) return{cold:1.6,snow:0.3,fog:1.5,mist:1.4,rain:1.15,drizzle:1.1,hail:0.35,heat:0.15,sunny:0.75,humid:0.3};                                  // inverno (dic-feb)
  if(wk<=31) return{sunny:1.25,partly:1.2,rain:0.8,drizzle:0.8,snow:0.02,hail:0.2,fog:0.5,mist:0.7,cold:0.5,heat:0.8};                                   // primavera (mar-apr)
  return{sunny:1.6,heat:1.3,partly:1.25,rain:0.35,drizzle:0.4,storm:0.6,thunder:0.7,snow:0,hail:0.1,fog:0.2,mist:0.35,cold:0.15};                        // tarda primavera (mag)
}
/* [giro 775 · PO-1024 «Tutti gli impulsi devono avere una logica»] UNA SOLA SORGENTE DEL METEO. «Il campo e' fradicio» e
   «Diluvia» uscivano fra la settimana 8 e la 30 senza guardare il cielo. Il meteo della partita era scritto dentro LiveMatch
   (seme club+settimana+stagione, clima della sede, stagione dell'anno, ora del calcio d'inizio): ora quel calcolo vive qui,
   la partita lo chiama con gli stessi argomenti (stesso risultato, nessun sorteggio nuovo) e gli impulsi chiedono il meteo
   della settimana nella citta' del club. Con la partita in casa le due cose coincidono per costruzione; in trasferta la
   partita si gioca sotto il cielo dell'altra citta', come prima. Guardiano impulsi-775, rosso __CPM_NO_G775. */
function oraSettimana775(wk,ss){const h=Math.abs(hashStr("koh_"+(wk*37+ss*7+wk)));const hr=[12,14,15,15,15,17,18,20,20,21,21][h%11];return hr<19?"day":hr<21?"dusk":"night";}
function meteoSede775(seedClub,venue,wk,ss,tod,neutro){
  const seed=hashStr(((seedClub&&seedClub.id)||"x")+wk+ss);
  const _clim=neutro?{}:climateWeights(venue);
  const _seas=seasonalWeights(wk);
  const pool=WEATHER_TYPES
    .filter(wt=>!wt.tod||(Array.isArray(wt.tod)?wt.tod.includes(tod):wt.tod===tod))
    .map(wt=>({...wt,w:wt.w*(_seas[wt.id]!=null?_seas[wt.id]:1)*(_clim[wt.id]!=null?_clim[wt.id]:1)}));
  let tot=pool.reduce((s,e)=>s+e.w,0);let r=(seed%10000)/10000*tot;
  for(const wt of pool){r-=wt.w;if(r<=0)return wt;}return pool[0];
}
/* il cielo della settimana sopra il campo d'allenamento del club (null senza club) */
function meteoSettimana775(p){try{if(!p||!p.club)return null;const wk=p.week||1,ss=p.season||1;return meteoSede775(p.club,p.club,wk,ss,oraSettimana775(wk,ss),false);}catch(_e){return null;}}
/* «fradicio»: e' piovuto davvero (anche l'arcobaleno viene dopo la pioggia) · «diluvia»: piove adesso, forte */
const BAGNATO775=["rain","storm","thunder","rainbow"],DILUVIO775=["rain","storm","thunder"];
const no775=()=>{try{return typeof window!=="undefined"&&!!window.__CPM_NO_G775;}catch(_e){return false;}};
function pioveSettimana775(p,forte){const w=meteoSettimana775(p);return !!w&&(forte?DILUVIO775:BAGNATO775).indexOf(w.id)>=0;}
/* [giro 872 · PO-1005 «Il patto con la curva», pezzo 1 di 2 (Antonio 08/12 07:46 «Sì, in coda», versione completa) — rosso __CPM_NO_G872]
   Una volta a stagione (settimane 4-14, da professionista, nel tuo club, non in prestito) il capo della curva (soprannome inventato,
   fisso per club) ti chiede un gesto: segnare nel derby (se in calendario c'e' un derby di campionato ancora da giocare), restare fino
   a fine stagione, oppure venire sotto la curva dopo la prossima sconfitta. Prometti o no (rifiutare non costa nulla).
   Verdetto (pattoVerdetto872, puro, letto dal salvataggio): derby → gol nel derby giocato; resta → nuova stagione col patto vivo =
   mantenuto, cambio club nella stessa stagione = tradito (prestito = annullato); curva → la tua risposta dopo la sconfitta.
   Cambio club con un patto derby/curva vivo, derby non giocato, stagione finita senza occasione → patto chiuso senza conseguenze.
   Conseguenze nel TESTO: mantenuto = cognome nei cori del tuo club (finche' resti), striscione per te nelle 3 partite dopo il verdetto;
   tradito = fischi e striscione contro nelle 3 partite dopo (resta: quando ritrovi il vecchio club, fino alla stagione dopo);
   diario + registro + popolarita' ±4, morale ±3. Lo striscione in 3D e' il pezzo 2 (voce nuova). Campo nuovo pigro p.patto872
   (nessun salto di SAVE_VERSION: un salvataggio senza il campo non ha patti). */
const no872=()=>{try{return typeof window!=="undefined"&&!!window.__CPM_NO_G872;}catch(_e){return false;}};
const CAPI872=["Tamburo","il Professore","Baffo","il Lungo","Zio Sciarpa","Megafono","il Biondo","Nonno Bandiera","il Marinaio","Ricciolo","il Fornaio","Sirena"];
function capoCurva872(cid){return CAPI872[hashStr(String(cid||"c")+"|capo872")%CAPI872.length];}
function capoM872(c){c=String(c||"");return c.charAt(0).toUpperCase()+c.slice(1);}
function cognome872(n){return String(n||"").trim().split(/\s+/).pop()||"Campione";}
function pattoDerby872(p){try{const cid=p.club&&p.club.id,wk=p.week||1;if(!cid||typeof isDerby!=="function")return null;
  const md=(p.calendar||[]).find(m=>m&&!m.played&&!m.type&&m.week>wk&&isDerby(cid,m.opponentId));if(!md)return null;
  const d=isDerby(cid,md.opponentId);return {week:md.week,opp:md.opponentId,oppN:md.opponentName||"i rivali",name:(d&&d.name)||"derby"};}catch(_e){return null;}}
function pattoProposta872(p){try{
  if(no872()||!p||(p.proStatus||"u18")!=="pro"||!p.club||p.loan||p.contractExpired)return null;
  const sn=p.season||1,wk=p.week||1,pt=p.patto872;
  if(pt&&pt.s===sn)return null;/* una volta a stagione, anche se hai detto no */
  if(pt&&pt.stato==="attivo")return null;
  if(wk<4||wk>14)return null;
  const cid=p.club.id||p.club.n,capo=capoCurva872(cid),N=cognome872(p.name),d=pattoDerby872(p);
  const h=hashStr((p.name||"x")+"|"+cid+"|"+sn+"|patto872");
  const k=d&&(h%3)!==0?"derby":(h%2?"resta":"curva");
  const t=k==="derby"?"«"+N+", il "+d.name+" contro "+d.oppN+" è la nostra partita. Promettici un gol lì, alla settimana "+d.week+".»"
    :k==="resta"?"«Leggiamo i giornali, "+N+". Promettici che resti con noi fino a fine stagione: niente valigie a gennaio.»"
    :"«Quando si perde, i nostri vengono sotto la curva a metterci la faccia. Promettici che dopo la prossima sconfitta ci vieni.»";
  return {k,capo,cid,t,dw:d&&k==="derby"?d.week:null,dopp:d&&k==="derby"?d.opp:null,dn:d&&k==="derby"?d.name:null,doppN:d&&k==="derby"?d.oppN:null};
}catch(_e){return null;}}
/* la sconfitta che chiede la risposta (patto «curva»): la prima di club giocata dalla settimana del patto in poi */
function pattoSconfitta872(p){try{const pt=p.patto872;if(no872()||!pt||pt.stato!=="attivo"||pt.k!=="curva"||pt.r)return null;
  if((p.season||1)!==pt.s||!p.club||(p.club.id||p.club.n)!==pt.cid)return null;
  return (p.matchHistory||[]).find(m=>m&&m.season===pt.s&&(m.week||0)>=pt.w&&!m.national&&!m.injured&&!m.won&&!m.drew&&m.homeScore!=null)||null;}catch(_e){return null;}}
function pattoVerdetto872(p){try{const pt=p&&p.patto872;if(no872()||!pt||pt.stato!=="attivo")return null;
  const cur=p.club&&(p.club.id||p.club.n),sn=p.season||1;
  if(pt.k==="resta"){if(sn>pt.s)return {e:"mantenuto",d:"sei rimasto fino all'ultima giornata"};
    if(cur!==pt.cid)return p.loan?{e:"annullato",d:"il club ti ha mandato in prestito"}:{e:"tradito",d:"hai cambiato squadra a stagione in corso"};return null;}
  if(cur!==pt.cid)return {e:"annullato",d:"hai cambiato squadra prima che il patto si chiudesse"};
  if(sn>pt.s)return {e:"annullato",d:pt.k==="derby"?"il derby non si è giocato":"nessuna sconfitta l'ha messo alla prova"};
  if(pt.k==="derby"){const md=(p.calendar||[]).find(m=>m&&m.week===pt.dw&&m.opponentId===pt.dopp&&!m.type);if(md&&!md.played)return null;
    const mh=(p.matchHistory||[]).find(m=>m&&m.week===pt.dw&&!m.cup&&!m.euro&&!m.national);
    if(!mh||mh.injured)return md?{e:"annullato",d:"non hai giocato il derby"}:null;
    return (mh.goals|0)>0?{e:"mantenuto",d:"hai segnato nel "+(pt.dn||"derby")}:{e:"tradito",d:"nel "+(pt.dn||"derby")+" non hai segnato"};}
  if(pt.k==="curva"){if(pt.r==="si")return {e:"mantenuto",d:"dopo la sconfitta sei andato sotto la curva"};if(pt.r==="no")return {e:"tradito",d:"dopo la sconfitta sei rientrato negli spogliatoi senza guardarli"};return null;}
  return null;}catch(_e){return null;}}
function pattoApplica872(p){try{const v=pattoVerdetto872(p);if(!v)return null;const pt=p.patto872,sn=p.season||1,wk=p.week||1;
  const np={...p,patto872:{...pt,stato:v.e,ve:{s:sn,w:wk,tm:p.totalMatches|0,d:v.d}}};
  const club=(pt.cn)||"il club";
  if(v.e==="mantenuto"){np.popularity=clamp((p.popularity||20)+4,0,100);np.morale=clamp((p.morale||70)+3,0,100);
    np.diary=capDiary([...(p.diary||[]),{season:sn,week:wk,type:"story",e:"🧣",headline:"Patto mantenuto con la curva",body:capoM872(pt.capo)+" te l'aveva chiesto e tu l'hai fatto: "+v.d+". Da oggi il tuo nome è nei cori della curva di "+club+"."}]);
    np.log=["🧣 Patto mantenuto: "+v.d+". La curva ora canta il tuo nome.",...(p.log||[])].slice(0,60);}
  else if(v.e==="tradito"){np.popularity=clamp((p.popularity||20)-4,0,100);np.morale=clamp((p.morale||70)-3,0,100);
    np.diary=capDiary([...(p.diary||[]),{season:sn,week:wk,type:"story",e:"📢",headline:"Hai tradito il patto con la curva",body:capoM872(pt.capo)+" ti aveva chiesto una promessa: "+v.d+". La curva di "+club+" non dimentica: fischi e uno striscione contro per qualche partita."}]);
    np.log=["📢 Patto tradito: "+v.d+". La curva ti fischierà.",...(p.log||[])].slice(0,60);}
  else np.log=["🧣 Il patto con la curva si chiude senza conseguenze: "+v.d+".",...(p.log||[])].slice(0,60);
  return np;}catch(_e){return null;}}
/* in partita: cosa fa la curva oggi. Solo partite di club (niente Nazionale, niente provino). */
function pattoInPartita872(p,oppId,context){try{const pt=p&&p.patto872;if(no872()||!pt||!pt.ve)return null;
  if(/^(national|nationsCup|euroMondiale|trial)/.test(String(context||"")))return null;
  const cur=p.club&&(p.club.id||p.club.n),N=cognome872(p.name),U=N.toUpperCase(),dopo=(p.totalMatches|0)-(pt.ve.tm|0);
  const h=hashStr(N+"|"+pt.s+"|str872");
  if(pt.stato==="mantenuto"&&cur===pt.cid){const S=[U+" UNO DI NOI",U+", PAROLA MANTENUTA",U+" È DELLA CURVA"];return {tipo:"pro",U,str:dopo<3?S[h%S.length]:null};}
  if(pt.stato==="tradito"){const S=[U+", LE PROMESSE SI MANTENGONO","CHI TRADISCE NON HA CURVA","LA CURVA NON DIMENTICA, "+U];
    if(pt.k==="resta"){if(oppId!=null&&oppId===pt.cid&&(p.season||1)<=pt.ve.s+1)return {tipo:"contro",U,str:S[h%S.length]};return null;}
    if(cur===pt.cid&&dopo<3)return {tipo:"contro",U,str:S[h%S.length]};}
  return null;}catch(_e){return null;}}
/* il coro: con la curva amica a volte canta il tuo cognome, con la curva tradita ti fischia (solo sui cori di sostegno) */
function coroPatto872(pp,tipo,r){if(!pp||!/^(home|winning|comeback|derby|pressure|losing|support)$/.test(String(tipo)))return null;
  const U=pp.U;if(pp.tipo==="pro"&&r<0.35){const C=[U+"! "+U+"! "+U+"!","C'È SOLO UN "+U+"!",U+" UNO DI NOI!","ALÉ, ALÉ, "+U+" ALÉ!"];return C[Math.floor(r*1000)%C.length];}
  if(pp.tipo==="contro"&&r<0.45){const C=["FIIIIII! FISCHI PER "+U+"!",U+", VERGOGNA!",U+", LE PROMESSE SI MANTENGONO!","BUUUUU! "+U+"!"];return C[Math.floor(r*1000)%C.length];}
  return null;}
try{if(typeof window!=="undefined")window.__CPM_PATTO872={proposta:pattoProposta872,verdetto:pattoVerdetto872,applica:pattoApplica872,partita:pattoInPartita872,coro:coroPatto872,capo:capoCurva872,sconfitta:pattoSconfitta872};}catch(_e){}
// Sprint 16 — Crowd chants (expanded Sprint 22)
const CROWD_CHANTS={
  goal:["GOOOOOL! 🎉","SÌ SÌ SÌ!!","FANTASTICO!","CHE GOL!!! ⭐","INCREDIBILEEE!","GOL! GOL! GOL! 🎉","MAGNIFICO! 🌟","CHE GOL! 🔥","EUROGOL! ⚡","FENOMENALE! 🔥","CHE BELLO! 😍","GOLAZO! 💥","UNO A ZERO! ✊","RETE! RETEEEE!!! 🥅","CHE BOLIDE! 💣","SIGNORI, IL GOL! 🎺","MAGICOOO! ✨","CAPOLAVORO! 🖼️","BOMBAAA! 💥","SPETTACOLO PURO! 🌟"],
  near_miss:["Ohhhhh! 😱","Che peccato!","QUASIIII!!","Nooo!!","OH NO! 😩","INCREDIBILE! 😤","PAZZESCO! 😱","STREGATO! 😤","IL PALO! 😱","LA TRAVERSA! 😱","MIRACOLO DEL PORTIERE! 🧤","SULLA RIGA! 😰","SPRECATO! 😤","MANNAGGIA! 😤"],
  save:["MIRACOLO! 🧤","Che parata!","PORTIEROOOO!","Strepitoso!","SALVA! 🧤","MAMMA MIA! 😰","CHE INTERVENTO! 🧤","FENOMENALE! 🧤","IMBATTIBILE! 🦁","CHE RIFLESSI! ⚡","IMPERABILE! 🛡️"],
  pressure:["Dai dai daiii! 💪","FORZA FORZA!","Spingiii! 🔥","Alè alè alè!","Non mollare!","FORZA! 💪","ANDIAMO! ⚡","CAMPIONI! 🏆","DAI! DAI! DAI! 🔥","SPINGI! SPINGI! 💪","NON MOLLARE MAI! ⚡","CORRI! CORRI! 🏃","AGGREDISCI! 🔥","DAI CHE CE LA FAI! 💙","MUOVITI! ⚡","TUTTI SU! 🙌","ANCORA! ANCORA! 🔥"],
  foul:["FALLO! 😤","Arbitro venduto!","Che fallo!","Vergogna!","ARBITRO! 😡","FALLO NETTO! 😤","SCANDALO! 🤬","CHE VERGOGNA! 😡","FALLO DURO! 😤","Protesta la panchina!","CARTELLINO! 🟨","ARBITRO SVEGLIA! 😡","ARBITRO CIECO! 😡","Punizione! 😤","CHE FALLO! 😤"],
  home:["Siamo noi campioni! 🏆","[CLUB]! [CLUB]! [CLUB]!","Forza [CLUB]!","Alé [CLUB] alé! ⚽","FORZA [CLUB]! 💪","[CLUB] CAMPIONI! 🏆","NOI SIAMO [CLUB]! ⚡","[CLUB] AVANTI! 🔥","OHH [CLUB]! OHH [CLUB]!","[CLUB] CI CREDO! 💙","FORZA FORZA [CLUB]! 🙌","INSIEME VINCIAMO! 🏆","AVANTI [CLUB], NON CI FERMATE! ⚡","[CLUB] NEL CUORE! ❤️"],
  half:["Intervallo!","Prima metà combattuta!","Secondo tempo più forte!","FORZA RAGAZZI! 💪","CI SIAMO! ⚡","RIPRENDIAMO CON LA STESSA FAME! 🔥","SECONDO TEMPO — GRANDI! ⚡"],
  danger:["Difesa! Difesa! 🛡️","Attenti ragazzi!","TIENITELA!","Non passano!","ATTENTO! 😱","CHIUDI! 🛡️","VIA! VIA! 🛡️","TIENI! TIENI! 😰","BLOCCA! BLOCCA! 🛡️","NON PASSANO! ✊","REGGI! REGGI! 💪","FUORI LA PALLA! 😤"],
  comeback:["CI CREDOOOO! 🔥","RIMONTAAA! ⚡","NON MOLLARE MAI! 💪","FORZA CHE SI TORNA! 🏃","IMPOSSIBILE È NIENTE! 🔥","ANCORA UNO! ANCORA UNO! 🎯","CUORE GRANDE! ❤️"],
  winning:["CAMPIONIIIII! 🏆","È SEMPRE PIÙ NOSTRA! ✊","INARRESTABILI! ⚡","FORZA CHE VINCIAMO! 🔥","MERAVIGLIOSI! 🌟","FORZA FORZA FORZA! 💪"],
  losing:["NON CI ARRENDIAMO! 💙","TESTA ALTA! ✊","CI CREDO ANCORA! 🔥","FORZA RAGAZZI REAGITE! 💪","NON È ANCORA FINITA! ⚡"],
  away_goal:["Gol subito...","Gli avversari esultano.","Silenzio nel nostro settore.","...","La panchina avversaria si alza in piedi."],
  urgenza:["DAI! CI SIAMO! 🔥","ADESSO! ADESSO! 💥","MANCANO POCHI MINUTI! ⏱️","È ADESSO IL MOMENTO! ⚡","FORZA CHE CE LA FAI! 💪"],
  derby:["DERBYYYYYYY! 🔥","CHE ATMOSFERA! 💥","QUESTA È LA PARTITA! ❤️","VINCI PER NOI! 🔥","QUESTA CITTÀ È NOSTRA! 🏆","UN'EMOZIONE UNICA! ⚡","CHE SPETTACOLO! 🌟","IL DERBY! IL DERBY! 🔥","TIENICI IL DERBY! ✊","OGNI TIFOSO CI CREDE! 💙","NON TRADIRCI! ❤️‍🔥","IL DERBY NON SI GIOCA — SI VINCE! 💯","FUOCO IN CURVA! 🔥"],
  boo:["BOOOOO! 😤","FUORI! FUORI! 😡","CHE DELUSIONE! 😤","NON CI MERITATE! 💔","VERGOGNA! 😡","FISCHI IN CURVA! 😤","ANDATE VIA! 😡","NON SIETE DEGNI! 😤","USCITE DAL CAMPO! 😡","RIMBORSO! 💸","INDECENTI! 😤","QUANTO FA SCHIFO! 😤"],
};
// Sprint 91 — Localized chants per league
const CROWD_CHANTS_LG={
  "Premier Division":{
    goal:["YEEEES! 🎉","WHAT A GOAL! ⭐","BRILLIANT! 🔥","GET IN! ✊","MAGNIFICEEENT!","UNBELIEVABLE! ⚡","WORLDIE! 🌟","PURE CLASS! 💎"],
    home:["[CLUB]! [CLUB]! [CLUB]!","Come on [CLUB]! 💪","WE ARE [CLUB]! ⚡","[CLUB] TILL I DIE! ❤️","GLORY GLORY [CLUB]! 🏆","OH WHEN THE REDS GO MARCHING IN! 🎺"],
    danger:["HOLD IT! 🛡️","DEFEND! DEFEND! 🛡️","CLEAR IT! 😱","COME ON BOYS! 💪","KEEPER! KEEPER! 🧤"],
    foul:["REF! 😡","YOU'RE CHEATING! 😤","FOUL! 😤","BOOK HIM! 🟨","ABSOLUTE DISGRACE! 🤬"],
    near_miss:["OHHHH! 😱","SO CLOSE! 😩","AGONY! 😤","THE POST! 😱","KEEPER WAS BEATEN! 😤"],
    comeback:["COME ON! WE CAN DO IT! 🔥","NEVER GIVE UP! 💪","BELIEVE! ⚡","ONE MORE! ONE MORE! 🎯"],
    winning:["EASY! EASY! EASY! 🏆","WE'RE GONNA WIN THE LEAGUE! 🎉","CHAMPIONS! 🏆","WE'RE TOP OF THE LEAGUE! 🎊"],/* [7.281.0 collaudo PO «cori dei tifosi nella lingua sbagliata, in questo caso devono essere in inglese e non spagnolo»] era «CAMPEONES! OLÉ OLÉ!»: spagnolo in uno stadio inglese, e usciva proprio sul 3-0 (categoria «winning») */
    losing:["WE NEVER GIVE UP! 💙","COME ON YOU [CLUB]! 🔥","FIGHT FOR THE SHIRT! ✊"],
    derby:["THE DERBY! THE DERBY! 🔥","THIS IS WHAT IT'S ABOUT! ⚡","COME ON — IT'S DERBY DAY! 🏆","WIN THIS ONE FOR US! ❤️","THE CITY IS OURS! 💙","NO MERCY TODAY! 🔥","DERBY DAY — OUR DAY! ✊","GIVE IT EVERYTHING! 💪","THIS IS OUR MOMENT! ⚡"],
    boo:["BOOOOOO! 😤","GET OFF! GET OFF! 😡","ABSOLUTE DISGRACE! 😤","NOT GOOD ENOUGH! 💔","SHOCKING DISPLAY! 😡","SORT IT OUT! 😤","EMBARRASSING! 😡","YOU SHOULD BE ASHAMED! 😤"],
  },
  "Championship":{
    goal:["YEEEES! 🎉","GET IN! ✊","GREAT GOAL! 🔥","BRILLIANT! ⭐"],
    home:["[CLUB]! [CLUB]!","Come on [CLUB]! 💪","WE ARE [CLUB]! ⚡"],
    danger:["CLEAR IT! 😱","DEFEND! 🛡️"],foul:["REF! 😡","FOUL! 😤"],
    near_miss:["OHHHH! 😱","SO CLOSE! 😩"],comeback:["NEVER GIVE UP! 💪"],winning:["CHAMPIONS! 🏆"],losing:["FIGHT! 💙"],
  },
  "Deutsche Liga":{
    goal:["TOOOOOOR! 🎉","WAHNSINN! ⭐","UNGLAUBLICH! 🔥","JA! JA! JA! ✊","TRAUMTOR! ⚡","HAMMER! 💥","WELTKLASSE! 🌟","WAS FÜR EIN TOR! 😱"],
    home:["HEY HO, [CLUB]! ⚡","[CLUB]! [CLUB]! [CLUB]! 🏆","AUF [CLUB]! 💪","WIR LIEBEN [CLUB]! ❤️","EIN [CLUB], EIN HERZ! ❤️"],
    danger:["ABWEHR! ABWEHR! 🛡️","HALT! HALT! 😱","MANNSCHAFT! 💪","HALTEN! 🛡️"],
    foul:["SCHIRI! 😡","FOUL! 😤","GELB! 🟨","SKANDAL! 🤬"],
    near_miss:["OHHHH! 😱","WAS WAR DAS! 😩","PFOSTEN! 😱","KNAPP DANEBEN! 😤"],
    comeback:["KÄMPFEN! 🔥","NIEMALS AUFGEBEN! 💪","WIR GLAUBEN DARAN! ⚡"],
    winning:["MEISTER! MEISTER! 🏆","WIR SIND DIE BESTEN! ⚡","DEUTSCHER MEISTER! 🏆"],/* [7.281.0] la terza voce era «CHAMPIONS!»: inglese nel pool tedesco */
    losing:["KOPF HOCH! 💙","NICHT AUFGEBEN! 🔥","WIR KOMMEN ZURÜCK! ⚡"],
    derby:["DAS DERBY! 🔥","HEUTE IST UNSER TAG! ⚡","UNSERE STADT! 🏆","DERBY-SIEG FÜR UNS! ✊","KEINEN SCHRITT ZURÜCK! 💪","KÄMPF FÜR UNS! ❤️","DERBY-STIMMUNG! 💥","UNSER DERBY — UNSER SIEG! 🔥"],
    boo:["BUUUUH! 😤","RAUS! RAUS! 😡","SCHÄMT EUCH! 😤","UNZUMUTBAR! 💔","SKANDAL! 😡","IHR SEID BLAMIERT! 😤","GEHT NACH HAUSE! 😡"],
  },
  "Deutsche Liga 2":{
    goal:["TOOOOOOR! 🎉","JA! JA! ✊","HAMMER! 💥"],
    home:["[CLUB]! [CLUB]! 🏆","AUF [CLUB]! 💪"],
    danger:["ABWEHR! 🛡️"],foul:["SCHIRI! 😡"],near_miss:["OHHHH! 😱"],comeback:["KÄMPFEN! 🔥"],winning:["MEISTER! 🏆"],losing:["KOPF HOCH! 💙"],
  },
  "Ligue Nationale":{
    goal:["BUUUUUT! 🎉","MAGNIFIQUE! ⭐","INCROYABLE! 🔥","OUI! OUI! OUI! ✊","FANTASTIQUE! ⚡","SUBLIME! 🌟","QUEL BUT! 😍"],
    home:["ALLEZ [CLUB]! ALLEZ! 💪","[CLUB]! [CLUB]! 🏆","ON EST LÀ! ⚡","OHH [CLUB]! 🔥","[CLUB] ON T'AIME! ❤️"],
    danger:["DÉGAGEZ! 🛡️","DÉFENSE! DÉFENSE! 🛡️","ATTENTION! 😱","DEHORS! 😤"],
    foul:["ARBITRE! 😡","FAUTE! 😤","SCANDALE! 🤬","CARTON! 🟨"],
    near_miss:["OHHHH! 😱","TELLEMENT PROCHE! 😩","LE POTEAU! 😱","INCROYABLE! 😤"],
    comeback:["ON PEUT LE FAIRE! 🔥","JAMAIS SANS COMBATTRE! 💪","ON Y CROIT! ⚡"],
    winning:["CHAMPIONS! CHAMPIONS! 🏆","ON EST LES MEILLEURS! ⚡","TITRE! TITRE! 🎊"],
    losing:["JAMAIS LÂCHER! 💙","ON PEUT REVENIR! 🔥","ALLEZ! 💪"],
    derby:["LE DERBY! 🔥","C'EST LE GRAND MATCH! ⚡","NOTRE VILLE, NOTRE DERBY! 🏆","BATTEZ-LES POUR NOUS! ❤️","ON GAGNE LE DERBY! ✊","DONNEZ TOUT! 💪","AUJOURD'HUI C'EST NOTRE JOUR! 🔥"],
    boo:["HUUUUUUE! 😤","DEHORS! DEHORS! 😡","QUELLE HONTE! 😤","VOUS NE LE MÉRITEZ PAS! 💔","SCANDALE! 😡","RENTREZ CHEZ VOUS! 😤","INACCEPTABLE! 😡"],
  },
  "Ligue Nationale 2":{
    goal:["BUUUUT! 🎉","OUI! ✊","MAGNIFIQUE! 🔥"],
    home:["ALLEZ [CLUB]! 💪","[CLUB]! [CLUB]! 🏆"],
    danger:["DÉFENSE! 🛡️"],foul:["ARBITRE! 😡"],near_miss:["OHHHH! 😱"],comeback:["ON Y CROIT! 🔥"],winning:["CHAMPIONS! 🏆"],losing:["JAMAIS LÂCHER! 💙"],
  },
  "Liga Ibérica":{
    goal:["GOOOOOL! 🎉","QUÉ GOLAZO! ⭐","INCREÍBLE! 🔥","SÍ! SÍ! SÍ! ✊","MAGISTRAL! ⚡","ESPECTACULAR! 🌟","¡QUÉ BONITO! 😍"],
    home:["¡VAMOS [CLUB]! 💪","[CLUB]! [CLUB]! 🏆","¡CAMPEONES! ⚡","¡FUERZA [CLUB]! 🔥","¡OLÉ OLÉ OLÉ! 🎊"],
    danger:["¡FUERA! 🛡️","¡DEFENSA! DEFENSA! 🛡️","¡ATENTOS! 😱","¡DESPEJAR! 😤"],
    foul:["¡ÁRBITRO! 😡","¡FALTA! 😤","¡ESCÁNDALO! 🤬","¡TARJETA! 🟨"],
    near_miss:["¡OHHHHH! 😱","¡TAN CERCA! 😩","¡EL PALO! 😱","¡QUELLE OPORTUNIDAD! 😤"],
    comeback:["¡PODEMOS! 🔥","¡NUNCA SE RINDE! 💪","¡YO CREO! ⚡"],
    winning:["¡CAMPEONES! 🏆","¡SOMOS LOS MEJORES! ⚡","¡A POR ELLOS! 🎊"],
    losing:["¡NUNCA ABANDONAR! 💙","¡VAMOS, PODEMOS! 🔥","¡ARRIBA [CLUB]! ✊"],
    derby:["¡EL DERBI! 🔥","¡ESTO ES PASIÓN PURA! ⚡","¡NUESTRA CIUDAD! 🏆","¡GANAD POR NOSOTROS! ❤️","¡EL DERBI ES NUESTRO! ✊","¡A MUERTE! 💥","¡HOY ES EL DÍA! 🔥","¡VAMOS A GANAR EL DERBI! 🎊"],
    boo:["¡BUUUUU! 😤","¡FUERA! ¡FUERA! 😡","¡QUÉ VERGÜENZA! 😤","¡NO LO MERECÉIS! 💔","¡ESCÁNDALO! 😡","¡FUERA DE AQUÍ! 😤","¡INDIGNO! 😡"],
  },
  "Liga Ibérica 2":{
    goal:["GOOOOOL! 🎉","SÍ! SÍ! ✊","¡QUÉ GOL! 🔥"],
    home:["¡VAMOS [CLUB]! 💪","[CLUB]! [CLUB]! 🏆"],
    danger:["¡DEFENSA! 🛡️"],foul:["¡ÁRBITRO! 😡"],near_miss:["¡OHHH! 😱"],comeback:["¡PODEMOS! 🔥"],winning:["¡CAMPEONES! 🏆"],losing:["¡NUNCA ABANDONAR! 💙"],
  },
  "Liga Lusitana":{
    goal:["GOOOOLO! 🎉","QUE GOLAÇO! ⭐","INCRÍVEL! 🔥","SIM! SIM! SIM! ✊","ESPETACULAR! ⚡"],
    home:["FORÇA [CLUB]! 💪","[CLUB]! [CLUB]! 🏆","NÓS SOMOS [CLUB]! ⚡","VAMOS [CLUB]! 🔥"],
    danger:["DEFESA! DEFESA! 🛡️","FORA! FORA! 😱"],foul:["ÁRBITRO! 😡","FALTA! 😤"],
    near_miss:["OHHHH! 😱","QUE PENA! 😩"],comeback:["NÃO DESISTIR! 💪"],winning:["CAMPEÕES! 🏆"],losing:["FORÇA! 💙"],
  },
  "Liga Oranje":{
    goal:["GOAAAAL! 🎉","PRACHTIG! ⭐","GEWELDIG! 🔥","JA! JA! JA! ✊","FANTASTISCH! ⚡"],
    home:["[CLUB]! [CLUB]! 🏆","HEJA [CLUB]! 💪","WIJ ZIJN [CLUB]! ⚡"],
    danger:["VERDEDIGING! 🛡️","HOE DAN! 😱"],foul:["SCHEIDS! 😡","OVERTREDING! 😤"],
    near_miss:["OHHHH! 😱","BIJNA! 😩"],comeback:["NOOIT OPGEVEN! 💪"],winning:["KAMPIOENEN! 🏆"],losing:["HOOFD OMHOOG! 💙"],
  },
  "Liga Anatolica":{
    goal:["GOOOOL! 🎉","MUHTEŞEMDİ! ⭐","İNANILMAZ! 🔥","EVET! EVET! ✊","HARIKA! ⚡","SÜPER! 🌟"],
    home:["HAYDI [CLUB]! 💪","[CLUB]! [CLUB]! 🏆","BİZ [CLUB]'İZ! ⚡","GİT [CLUB]! 🔥"],
    danger:["SAVUNMA! 🛡️","DİKKAT! 😱","ENGELLE! 😤"],foul:["HAKEM! 😡","PENALTİ! 🚩","SKANDAL! 🤬"],
    near_miss:["OHHHH! 😱","ÇOK YAKINDI! 😩","DİREK! 😱"],comeback:["ASLA BITMEZ! 🔥","INANIYORUM! 💪"],winning:["ŞAMPİYON! 🏆"],losing:["ASLA ÖDÜNÇ VERME! 💙"],
  },
};
// Sprint 156 — National chant pools: language-congruent per nation
// Reuses existing CROWD_CHANTS_LG pools where the language matches; new pool for Brasil only.
// "Italia" is intentionally omitted → falls through to base CROWD_CHANTS (already Italian).
const CROWD_CHANTS_NAT={
  "Inghilterra":CROWD_CHANTS_LG["Premier Division"],
  "Germania":CROWD_CHANTS_LG["Deutsche Liga"],
  "Francia":CROWD_CHANTS_LG["Ligue Nationale"],
  "Belgio":CROWD_CHANTS_LG["Ligue Nationale"],
  "Spagna":CROWD_CHANTS_LG["Liga Ibérica"],
  "Argentina":CROWD_CHANTS_LG["Liga Ibérica"],
  "Portogallo":CROWD_CHANTS_LG["Liga Lusitana"],
  "Olanda":CROWD_CHANTS_LG["Liga Oranje"],
  "Brasile":{
    goal:["GOOOOL! 🎉","QUE GOLAÇO! ⭐","SENSACIONAL! 🔥","ISSO! ISSO! ✊","FENOMENAL! ⚡","QUE BELEZA! 😍","SHOW DE BOLA! 🌟"],
    home:["BRASIL! BRASIL! 💪","[CLUB]! [CLUB]! 🏆","É CAMPEÃO! ⚡","OLÉ OLÉ BRASIL! 🎊"],
    danger:["DEFENDE! DEFENDE! 🛡️","CUIDADO! 😱","ZAGA! 😤"],
    foul:["ÁRBITRO! 😡","FALTA! 😤","ABSURDO! 🤬","CARTÃO! 🟨"],
    near_miss:["OHHHHH! 😱","QUE PENA! 😩","A TRAVE! 😱","BICHO! 😤"],
    comeback:["BRASIL! BRASIL! 🔥","NÃO DESISTE! 💪","ACREDITA! ⚡"],
    winning:["HEXA! HEXA! 🏆","É CAMPEÃO! ⚡","BRASIL CAMPEÃO! 🎊"],
    losing:["VEM BRASIL! 💙","LUTA! 🔥","FORÇA! 💪"],
    half:["SEGUNDO TEMPO — FORÇA! 🔥","VAMOS EMPURRAR! 💪","É AGORA! ⚡"],
    urgenza:["AGORA! AGORA! 🔥","FALTAM POUCOS MINUTOS! ⏱️","É ESSE O MOMENTO! ⚡","BRASIL VAI LÁ! 💪"],
  },
};
// [6.39.0 collaudo PO «i cori dei tifosi devono essere della lingua giusta!»] FALLBACK CORI PER-LINGUA.
//   I pool per-lega (CROWD_CHANTS_LG) coprono solo alcuni tipi (goal/home/danger/foul/near_miss/comeback/
//   winning/losing/derby/boo). I tipi COMUNI pressure/save/half/urgenza/away_goal (e nelle 2e divisioni anche
//   derby/boo) mancavano da OGNI pool → cadevano sul base ITALIANO anche in leghe straniere («Dai dai daiii!»
//   in Bundesliga, «MIRACOLO!» in Premier). Questo pool per-LINGUA riempie quei buchi NELLA LINGUA GIUSTA.
//   La lingua si deriva dalla lega (LG_LANG) o dalla nazione (NAT_LANG); l'italiano usa il base (già completo).
/* [7.281.0] tinta identitaria di ogni campionato: colora il tappeto di centrocampo, l'anello e il wordmark
   (prop competitionColor → 3D) oltre agli header del walkout e del post-partita. */
/* [7.282.0 collaudo PO «il viola per la Premier League è davvero brutto»] palette rivista: via il viola, e le tinte
   ridistribuite per massima separazione sul verde del prato (la seconda divisione resta la variante chiara della prima). */
const LEAGUE_COMP_COL={"Lega A":"#22c55e","Lega B":"#86efac","Premier Division":"#e11d48","Championship":"#fb7185","Liga Ibérica":"#dc2626","Liga Ibérica 2":"#fca5a5","Deutsche Liga":"#eab308","Deutsche Liga 2":"#fde047","Ligue Nationale":"#0ea5e9","Ligue Nationale 2":"#7dd3fc","Liga Lusitana":"#10b981","Liga Oranje":"#f97316","Liga Anatolica":"#ec4899","Liga Belga":"#14b8a6","Primavera 1":"#34d399","Primavera 2":"#a7f3d0"};
const LG_LANG={"Premier Division":"en","Championship":"en","Deutsche Liga":"de","Deutsche Liga 2":"de","Ligue Nationale":"fr","Ligue Nationale 2":"fr","Liga Ibérica":"es","Liga Ibérica 2":"es","Liga Lusitana":"pt","Liga Oranje":"nl","Liga Anatolica":"tr"};
const NAT_LANG={"Italia":"it","Inghilterra":"en","Germania":"de","Francia":"fr","Belgio":"fr","Spagna":"es","Argentina":"es","Portogallo":"pt","Brasile":"pt","Olanda":"nl"};
const LANG_CHANTS={
  en:{ pressure:["COME ON! 💪","PUSH! PUSH! 🔥","ATTACK! ATTACK! ⚡","LET'S GO! 🙌","GET FORWARD! 🏃","WE WANT MORE! 🔥"],
    save:["WHAT A SAVE! 🧤","KEEPER! 🧤","GREAT STOP! 🛡️","UNBEATABLE! 🦁","WHAT REFLEXES! ⚡"],
    half:["SECOND HALF — COME ON! 🔥","LET'S GO AGAIN! 💪","HERE WE GO! ⚡"],
    urgenza:["COME ON! NOW! 🔥","NOT LONG LEFT! ⏱️","THIS IS THE MOMENT! ⚡","YOU CAN DO IT! 💪"],
    away_goal:["...","Silence in the stands.","The opponents celebrate.","Deflated groans.","Not a sound."],
    derby:["DERBY DAY! 🔥","THIS IS OUR DAY! ⚡","THE CITY IS OURS! 🏆","WIN IT FOR US! ❤️","NO MERCY! 🔥"],
    boo:["BOOOOO! 😤","GET OFF! 😡","NOT GOOD ENOUGH! 💔","EMBARRASSING! 😡","SORT IT OUT! 😤"] },
  de:{ pressure:["LOS! LOS! 💪","DRUCK MACHEN! 🔥","NACH VORNE! ⚡","GEHT! GEHT! 🙌","ANGRIFF! 🏃","WIR WOLLEN MEHR! 🔥"],
    save:["WAS FÜR EINE PARADE! 🧤","TORWART! 🧤","GEHALTEN! 🛡️","UNBEZWINGBAR! 🦁","WELTKLASSE! ⚡"],
    half:["ZWEITE HALBZEIT — LOS! 🔥","NOCHMAL! 💪","AUF GEHT'S! ⚡"],
    urgenza:["JETZT! JETZT! 🔥","NUR NOCH WENIGE MINUTEN! ⏱️","JETZT ODER NIE! ⚡","IHR SCHAFFT DAS! 💪"],
    away_goal:["...","Stille im Stadion.","Der Gegner jubelt.","Enttäuschtes Raunen.","Kein Laut."],
    derby:["DERBY-ZEIT! 🔥","HEUTE UNSER TAG! ⚡","UNSERE STADT! 🏆","GEWINNT FÜR UNS! ❤️","KEINE GNADE! 🔥"],
    boo:["BUUUH! 😤","RAUS! 😡","NICHT GUT GENUG! 💔","BLAMABEL! 😡","REISST EUCH ZUSAMMEN! 😤"] },
  fr:{ pressure:["ALLEZ! ALLEZ! 💪","POUSSEZ! 🔥","EN AVANT! ⚡","ON Y VA! 🙌","ATTAQUEZ! 🏃","ENCORE! 🔥"],
    save:["QUEL ARRÊT! 🧤","GARDIEN! 🧤","SUPERBE! 🛡️","IMBATTABLE! 🦁","QUELS RÉFLEXES! ⚡"],
    half:["DEUXIÈME MI-TEMPS — ALLEZ! 🔥","ON REPART! 💪","C'EST PARTI! ⚡"],
    urgenza:["MAINTENANT! 🔥","PLUS QUE QUELQUES MINUTES! ⏱️","C'EST LE MOMENT! ⚡","VOUS POUVEZ LE FAIRE! 💪"],
    away_goal:["...","Silence dans les tribunes.","L'adversaire exulte.","Murmures déçus.","Aucun bruit."],
    derby:["JOUR DE DERBY! 🔥","C'EST NOTRE JOUR! ⚡","NOTRE VILLE! 🏆","GAGNEZ POUR NOUS! ❤️","AUCUNE PITIÉ! 🔥"],
    boo:["HUUUE! 😤","DEHORS! 😡","PAS À LA HAUTEUR! 💔","LAMENTABLE! 😡","RESSAISISSEZ-VOUS! 😤"] },
  es:{ pressure:["¡VAMOS! ¡VAMOS! 💪","¡EMPUJAD! 🔥","¡ADELANTE! ⚡","¡ARRIBA! 🙌","¡AL ATAQUE! 🏃","¡OTRA! ¡OTRA! 🔥"],
    save:["¡QUÉ PARADÓN! 🧤","¡PORTERO! 🧤","¡ENORME! 🛡️","¡IMBATIBLE! 🦁","¡QUÉ REFLEJOS! ⚡"],
    half:["¡SEGUNDA PARTE — VAMOS! 🔥","¡OTRA VEZ! 💪","¡A POR ELLO! ⚡"],
    urgenza:["¡AHORA! ¡AHORA! 🔥","¡QUEDAN POCOS MINUTOS! ⏱️","¡ES EL MOMENTO! ⚡","¡PODÉIS! 💪"],
    away_goal:["...","Silencio en la grada.","El rival lo celebra.","Murmullos de decepción.","Ni un sonido."],
    derby:["¡DÍA DE DERBI! 🔥","¡ES NUESTRO DÍA! ⚡","¡NUESTRA CIUDAD! 🏆","¡GANAD POR NOSOTROS! ❤️","¡SIN PIEDAD! 🔥"],
    boo:["¡BUUUU! 😤","¡FUERA! 😡","¡NO VALÉIS! 💔","¡VERGONZOSO! 😡","¡ESPABILAD! 😤"] },
  pt:{ pressure:["VAMOS! VAMOS! 💪","PRESSIONA! 🔥","PARA A FRENTE! ⚡","BORA! 🙌","ATACA! 🏃","MAIS! MAIS! 🔥"],
    save:["QUE DEFESA! 🧤","GUARDA-REDES! 🧤","ENORME! 🛡️","IMBATÍVEL! 🦁","QUE REFLEXOS! ⚡"],
    half:["SEGUNDA PARTE — FORÇA! 🔥","OUTRA VEZ! 💪","VAMOS LÁ! ⚡"],
    urgenza:["AGORA! AGORA! 🔥","FALTAM POUCOS MINUTOS! ⏱️","É O MOMENTO! ⚡","VOCÊS CONSEGUEM! 💪"],
    away_goal:["...","Silêncio nas bancadas.","O adversário celebra.","Murmúrios de deceção.","Nem um som."],
    derby:["DIA DE DERBI! 🔥","É O NOSSO DIA! ⚡","A NOSSA CIDADE! 🏆","GANHEM POR NÓS! ❤️","SEM PIEDADE! 🔥"],
    boo:["BUUUU! 😤","FORA! 😡","NÃO CHEGA! 💔","VERGONHOSO! 😡","ACORDEM! 😤"] },
  nl:{ pressure:["KOM OP! 💪","DRUK ZETTEN! 🔥","NAAR VOREN! ⚡","GAAN! GAAN! 🙌","AANVALLEN! 🏃","MEER! MEER! 🔥"],
    save:["WAT EEN REDDING! 🧤","KEEPER! 🧤","GEWELDIG! 🛡️","ONVERSLAANBAAR! 🦁","WAT EEN REFLEX! ⚡"],
    half:["TWEEDE HELFT — KOM OP! 🔥","OPNIEUW! 💪","DAAR GAAN WE! ⚡"],
    urgenza:["NU! NU! 🔥","NOG EVEN! ⏱️","DIT IS HET MOMENT! ⚡","JULLIE KUNNEN HET! 💪"],
    away_goal:["...","Stilte op de tribunes.","De tegenstander juicht.","Teleurgesteld gemompel.","Geen geluid."],
    derby:["DERBYDAG! 🔥","VANDAAG ONZE DAG! ⚡","ONZE STAD! 🏆","WIN VOOR ONS! ❤️","GEEN GENADE! 🔥"],
    boo:["BOEEEE! 😤","ERAF! 😡","NIET GOED GENOEG! 💔","BESCHAMEND! 😡","KOM OP ZEG! 😤"] },
  tr:{ pressure:["HADİ! HADİ! 💪","BASKI! 🔥","İLERİ! ⚡","GİDİN! 🙌","HÜCUM! 🏃","DAHA! DAHA! 🔥"],
    save:["NE KURTARIŞ! 🧤","KALECİ! 🧤","MÜKEMMEL! 🛡️","YENİLMEZ! 🦁","NE REFLEKS! ⚡"],
    half:["İKİNCİ YARI — HADİ! 🔥","TEKRAR! 💪","BAŞLIYORUZ! ⚡"],
    urgenza:["ŞİMDİ! ŞİMDİ! 🔥","AZ KALDI! ⏱️","TAM ZAMANI! ⚡","BAŞARABİLİRSİNİZ! 💪"],
    away_goal:["...","Tribünlerde sessizlik.","Rakip seviniyor.","Hayal kırıklığı.","Çıt yok."],
    derby:["DERBİ GÜNÜ! 🔥","BUGÜN BİZİM GÜNÜMÜZ! ⚡","BU ŞEHİR BİZİM! 🏆","BİZİM İÇİN KAZANIN! ❤️","MERHAMET YOK! 🔥"],
    boo:["YUUUH! 😤","DIŞARI! 😡","YETERSİZ! 💔","REZALET! 😡","KENDİNİZE GELİN! 😤"] },
};
// risolve il pool di cori nella LINGUA della lega/nazione: per-lega specifico → per-lingua (buchi) → base IT
const chantPoolFor=(type,isNat,nation,lg)=>{
  const specific=isNat?((CROWD_CHANTS_NAT[nation||"Italia"]||{})[type]):((CROWD_CHANTS_LG[lg||""]||{})[type]);
  const lang=isNat?(NAT_LANG[nation||"Italia"]||"it"):(LG_LANG[lg||""]||"it");
  const langPool=(LANG_CHANTS[lang]||{})[type];
  return specific||langPool||CROWD_CHANTS[type]||CROWD_CHANTS.home;
};
const SLOT_KEYS=["cpm-v3","cpm-v3-s2","cpm-v3-s3"]; // slot 0 backward-compatible
const storage={
  /* [P0 #2 · audit forense] LE SCRITTURE SONO IN FILA, E LA PIU' RECENTE VINCE SEMPRE.
     `save` e' async: nel browser non si vede (localStorage e' sincrono) ma la build pubblicata su Play
     Store gira su `window.storage` = @capacitor/preferences, iniettato da tools/build-dist.mjs, dove la
     scrittura passa da un bridge asincrono. Due salvataggi concorrenti potevano quindi completare FUORI
     ORDINE — e `savedAt` veniva scritto ma mai riletto, quindi nulla se ne accorgeva. Sequenza misurata
     prima del fix: stato A → parte l'autosave (bridge occupato) → stato B → l'app va in background → il
     flush salva B → il salvataggio di A completa DOPO e riscrive il disco con lo stato vecchio. Su
     Android significa perdere una partita, una settimana, a volte una stagione.
     La cura piu' piccola compatibile con l'architettura: una CODA per chiave (le scritture si
     susseguono nell'ordine in cui sono state chieste, mai sovrapposte) e uno SCARTO delle scritture
     gia' superate (se mentre A aspetta il suo turno e' arrivata B, A non viene nemmeno scritta: il suo
     contenuto e' vecchio per definizione). Nessun campo nuovo nel salvataggio, nessuna nuova
     infrastruttura, formato immutato: i save esistenti restano leggibili identici. */
  _coda:{},_seq:{},
  /* [PO-167 · giro 29, decisione PO 15/10 «Anticipa solo il backup»] COPIA DI RISERVA DEGLI SLOT. Prima di sovrascrivere
     uno slot, l'ultima versione BUONA (JSON leggibile con player.name) viene copiata in `<chiave>-riserva`; se lo slot si
     legge corrotto o vuoto e la riserva e' buona, la Home propone il ripristino (finestra standard, src/19). Un salvataggio
     che fallisce (quota piena, eccezione) lascia l'esito in `_esito` e il chiamante mostra `msgFallito`. Additiva: formato
     del salvataggio e SAVE_VERSION immutati; la coda e lo scarto del 7.448 restano il percorso di ogni scrittura.
     Rosso __CPM_NO_BACKUP167 (niente copia, niente proposta, vecchi avvisi). Guardiano tests/visual/backup-167.mjs. */
  _esito:{},
  _no167:()=>typeof window!=="undefined"&&!!window.__CPM_NO_BACKUP167,
  _leggiRaw:async(k)=>{if(window.storage){const r=await window.storage.get(k);return (r&&r.value)||null;}return localStorage.getItem(k);},
  _scriviRaw:async(k,s)=>{if(window.storage)await window.storage.set(k,s);else localStorage.setItem(k,s);},
  _buono:(s)=>{if(!s)return false;try{const d=JSON.parse(s);return !!(d&&d.player&&d.player.name);}catch(_e){return false;}},
  msgFallito:(slot=0,vecchio)=>{
    if(storage._no167())return vecchio||"⚠️ Salvataggio fallito — spazio insufficiente sul dispositivo.";
    const e=storage._esito[SLOT_KEYS[slot]||SLOT_KEYS[0]];
    /* la frase del PO si dice solo quando e' VERA: senza una riserva buona (primo salvataggio mai riuscito) si dice altro */
    return e&&e.riserva?"Salvataggio non riuscito: la tua carriera è al sicuro nella copia di riserva":"Salvataggio non riuscito: libera un po' di spazio sul dispositivo e riprova.";
  },
  save:(d,slot=0)=>{
    const key=SLOT_KEYS[slot]||SLOT_KEYS[0];
    const mio=(storage._seq[key]=(storage._seq[key]||0)+1);
    const payload={...d,savedAt:Date.now(),saveVersion:SAVE_VERSION};
    const scrivi=async()=>{
      if(mio<(storage._seq[key]||0)&&!(typeof window!=="undefined"&&window.__CPM_NO_P0_2))return true;/* superata da una richiesta piu' recente: scriverla sarebbe tornare indietro */
      const no167=storage._no167();
      try{const s=JSON.stringify(payload);
        if(!no167){try{const prev=await storage._leggiRaw(key);if(prev&&prev!==s&&storage._buono(prev))await storage._scriviRaw(key+"-riserva",prev);}catch(_e){}}/* [PO-167] prima di sovrascrivere: l'ultima versione buona va in riserva (se la copia fallisce, il salvataggio prosegue: la riserva precedente resta) */
        if(window.storage)await window.storage.set(key,s);else localStorage.setItem(key,s);
        storage._esito[key]={ok:true,t:Date.now()};return true;
      }catch{
        let riserva=false;if(!no167){try{riserva=storage._buono(await storage._leggiRaw(key+"-riserva"));}catch(_e){}}
        storage._esito[key]={ok:false,riserva,t:Date.now()};return false;
      }
    };
    /* __CPM_NO_P0_2: interruttore test-only che ripristina il comportamento pre-fix (scritture
       concorrenti, nessuna coda) — serve al guardiano per provare il rosso. */
    if(typeof window!=="undefined"&&window.__CPM_NO_P0_2)return scrivi();
    const p=(storage._coda[key]||Promise.resolve()).then(scrivi,scrivi);
    storage._coda[key]=p.catch(()=>{});
    return p;
  },
  load:async(slot=0)=>{
    const key=SLOT_KEYS[slot]||SLOT_KEYS[0];
    try{
      let s;if(window.storage){const r=await window.storage.get(key);s=r?.value;}else s=localStorage.getItem(key);
      if(!s)return null;
      let d;
      try{d=JSON.parse(s);}catch(parseErr){console.warn("[CPM] Slot",slot,"corrotto — JSON non valido:",parseErr.message);return{_corrupted:true};}
      // Integrity: require player with name
      if(!d?.player?.name)return null;
      return d;
    }catch(_e){console.warn("[CPM] load slot",slot,"errore storage (NON slot vuoto):",_e&&_e.message);return{_error:true};}/* [6.0.0 AR] un errore transitorio non deve sembrare uno slot vuoto */
  },
  del:async(slot=0)=>{
    const key=SLOT_KEYS[slot]||SLOT_KEYS[0];
    try{if(window.storage)await window.storage.delete(key);else localStorage.removeItem(key);}catch{}
    if(!storage._no167()){try{if(window.storage)await window.storage.delete(key+"-riserva");else localStorage.removeItem(key+"-riserva");}catch{}}/* [PO-167] eliminazione VOLUTA: anche la riserva se ne va, altrimenti la Home riproporrebbe la carriera appena cancellata */
  },
  /* [PO-167] slot da proporre al ripristino: principale corrotto o vuoto + riserva buona */
  listRiserve:async()=>{
    if(storage._no167())return [];
    const out=[];
    for(let i=0;i<SLOT_KEYS.length;i++){
      try{
        const main=await storage._leggiRaw(SLOT_KEYS[i]);if(storage._buono(main))continue;
        const bak=await storage._leggiRaw(SLOT_KEYS[i]+"-riserva");if(!storage._buono(bak))continue;
        const d=JSON.parse(bak);const p=d.player;
        out.push({slot:i,motivo:main?"corrotto":"vuoto",name:p.name,club:p.club?.name||p.club?.n||"–",season:p.season||1,week:p.week||1,savedAt:d.savedAt||0});
      }catch(_e){}
    }
    return out;
  },
  /* [PO-167] ripristino: la riserva torna nello slot. Passa dalla STESSA coda del 7.448 e supera le scritture in attesa. */
  ripristina:(slot=0)=>{
    const key=SLOT_KEYS[slot]||SLOT_KEYS[0];
    storage._seq[key]=(storage._seq[key]||0)+1;
    const fai=async()=>{try{const bak=await storage._leggiRaw(key+"-riserva");if(!storage._buono(bak))return false;await storage._scriviRaw(key,bak);return true;}catch(_e){return false;}};
    const p=(storage._coda[key]||Promise.resolve()).then(fai,fai);
    storage._coda[key]=p.catch(()=>{});
    return p;
  },
  listSlots:async()=>{
    const out=[];
    for(let i=0;i<SLOT_KEYS.length;i++){
      const d=await storage.load(i);
      if(d&&(d._corrupted||d._error))out.push({slot:i,corrupted:!!d._corrupted,error:!!d._error});/* [6.44.0 RC-crit] _error (storage non accessibile) trattato come _corrupted: prima cadeva nel ramo else e dereferenziava d.player.name su {_error:true} → TypeError → listSlots rigetta → boot bloccato sullo spinner */
      else out.push(d&&d.player?{slot:i,name:d.player.name,club:d.player.club?.name||d.player.club?.n||"–",season:d.player.season||1,week:d.player.week||1,ovr:d.player.ovr||60,avatarId:d.player.avatarId||0,savedAt:d.savedAt||0,retired:!!d.player.retired,figlioDi:(d.player.famiglia&&d.player.famiglia.padre&&d.player.famiglia.padre.nome)||null/* [giro 857] «Figlio di …» nella scheda del salvataggio */}:null);/* [7.258.0] flag ritiro → badge in Home */
    }
    return out;
  },
};
const toThree=(gx,gy)=>({x:gx-50,z:(gy/100)*60-30});

/* ========================================
   DEBUG TOOLS  (console only)
======================================== */
if(typeof window!=='undefined'&&window.__CPM_STORE_BUILD){window.cpmDebugSimulate=function(){return null;};}else window.cpmDebugSimulate=function(nSeasons=10,leagueName="Lega A"){
  const lc=CLUBS.filter(c=>c.lg===leagueName);
  if(!lc.length){console.warn("[CPM-DEBUG] Lega non trovata:",leagueName);return;}
  const playerClub=lc[0];
  let standings=initStandings(lc);
  const log=[];
  for(let s=1;s<=nSeasons;s++){
    const seed=s*777+hashStr(playerClub.id);
    const cal=generateSeasonCalendar(playerClub,lc,seed);
    standings=initStandings(lc);
    for(let md=0;md<cal.length;md++){
      const _dSd=(hashStr(playerClub.id)+s*100003+(md+1)*9973)>>>0;// [5.76.0 BUG-6] giornata riproducibile anche nel debug-sim
      const sim=simulateMatch(playerClub,lc.find(c=>c.id===cal[md].opponentId)||lc[1],undefined,cal[md].isHome,_dSd);
      standings=updateStandings(standings,playerClub.id,sim,{},{opponentId:cal[md].opponentId,seed:(_dSd^0x9e3779b9)>>>0});
    }
    const mxPlayed=Math.max(...standings.map(t=>t.played));
    const mnPlayed=Math.min(...standings.map(t=>t.played));
    const champ=standings[0];
    const rel=standings.slice(-3).map(t=>t.a||t.n.slice(0,3)).join(",");
    log.push(`S${s}: CAMPIONE=${champ.a} ${champ.pts}pts  RET=[${rel}]  Partite: min=${mnPlayed} max=${mxPlayed}  Δ=${mxPlayed-mnPlayed}`);
    if(mxPlayed-mnPlayed>1)log[log.length-1]+=" ⚠️ DISALLINEAMENTO";
  }
  console.log(`[CPM-DEBUG] Simulazione ${nSeasons} stagioni — ${leagueName} (${lc.length} club)`);
  log.forEach(l=>console.log(l));
  return log;
};
window.cpmDebugLeagues=function(){
  const leghe=["Lega A","Premier Division","Liga Ibérica","Deutsche Liga","Ligue Nationale","Liga Lusitana","Liga Oranje","Liga Belga","Liga Anatolica"];
  leghe.forEach(lg=>{const n=CLUBS.filter(c=>c.lg===lg).length;console.log(`${lg}: ${n} club`);});
};

/* ========================================
   CLAUDE AI INTEGRATION
======================================== */
const CLAUDE_MODEL="claude-sonnet-4-6";// 5.37.1: aggiornato all'ultimo Sonnet (id precedente claude-sonnet-4-20250514 obsoleto)
const CLAUDE_MAX_TOKENS=1000;
const CLAUDE_MIN_INTERVAL=5000; // ms between calls
let _lastClaudeCall=0;
// [5.75.0 BUG-5] safeLS: accesso a localStorage SEMPRE guardato — con storage/cookie disabilitati il solo
//   accesso alla proprietà lancia SecurityError; a module scope (pre-React) uccideva il boot → schermo vuoto muto.
const safeLS={get(k){try{return localStorage.getItem(k);}catch(_e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(_e){}}};
/* [7.999.173 · PO-168 parte C] REGISTRO DEGLI ERRORI. Misurato prima (giro 62, sonda misura-168-prima): un errore fuori
   da React (setTimeout, promessa rifiutata) finiva solo nella console — zero chiavi di registro sul disco, zero traccia
   per il collaudo; un errore di render cadeva nel RootErrorBoundary che lo scriveva solo in console. Ora un gestore
   globale (error + unhandledrejection) e i due error boundary scrivono in `cpm-errlog` (ultimi 40, i doppioni
   consecutivi si contano invece di ripetersi). Il taccuino (Profilo → Appunti di collaudo) li mostra e li esporta.
   Fuori dal salvataggio (chiave propria, safeLS: a quota piena non scrive e non lancia). Rosso __CPM_NO_ERR168.
   Guardiano tests/visual/errori-168.mjs. */
const ERRLOG_KEY="cpm-errlog";
const _no168=()=>typeof window!=="undefined"&&!!window.__CPM_NO_ERR168;
const leggiErrLog168=()=>{try{const a=JSON.parse(safeLS.get(ERRLOG_KEY)||"[]");return Array.isArray(a)?a:[];}catch(_e){return [];}};
const logErr168=(kind,err,extra)=>{
  if(_no168())return;
  try{
    const msg=String((err&&err.message)||err||"errore sconosciuto").slice(0,300);
    const stack=String((err&&err.stack)||"").slice(0,800);
    const a=leggiErrLog168();
    if(a[0]&&a[0].msg===msg&&a[0].kind===kind){a[0].n=(a[0].n||1)+1;a[0].ultimo=Date.now();}
    else a.unshift({t:Date.now(),v:typeof GAME_VERSION!=="undefined"?GAME_VERSION:"?",kind,msg,stack,...(extra?{extra:String(extra).slice(0,600)}:{})});
    safeLS.set(ERRLOG_KEY,JSON.stringify(a.slice(0,40)));
  }catch(_e){}
};
const esportaErrLog168=()=>{try{let note=[];try{note=JSON.parse(safeLS.get("cpm-bugnotes")||"[]")||[];}catch(_e){}
  const b=new Blob([JSON.stringify({_korwardLog:1,v:typeof GAME_VERSION!=="undefined"?GAME_VERSION:"?",at:new Date().toISOString(),ua:(typeof navigator!=="undefined"&&navigator.userAgent)||"",errori:leggiErrLog168(),appunti:note},null,2)],{type:"application/json"});
  const u=URL.createObjectURL(b);const a=document.createElement("a");a.href=u;a.download="korward-log-"+new Date().toISOString().slice(0,10)+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);return true;}catch(_e){return false;}};
if(typeof window!=="undefined"&&!_no168()){
  try{window.addEventListener("error",e=>{if(e&&e.target&&e.target!==window&&!e.error)return;/* risorse (img/script) non caricate: non sono errori del gioco */logErr168("errore",e&&(e.error||e.message),e&&e.filename?(e.filename.split("/").pop()+":"+e.lineno):"");});}catch(_e){}
  try{window.addEventListener("unhandledrejection",e=>{const r=e&&e.reason;if(r&&(r.name==="NotAllowedError"||r.name==="AbortError"))return;/* audio.play() senza gesto dell'utente: politica del browser, non un guasto */logErr168("promessa",r);});}catch(_e){}
}
if(typeof window!=="undefined"){try{window.__CPM_ERRLOG=leggiErrLog168;}catch(_e){}}
/* [7.999.173 · PO-167 parte B] MEMORIA PERSISTENTE. Misurato prima: navigator.storage.persisted() = false — il browser
   puo' sfrattare localStorage sotto pressione di spazio (Safari dopo 7 giorni senza visite, Chrome su disco pieno). Si
   chiede una volta per avvio la persistenza; il browser decide (puo' rifiutare senza chiedere nulla all'utente). Esito
   in window.__CPM_PERSIST167. Rosso __CPM_NO_PERSIST167. */
if(typeof window!=="undefined"&&!window.__CPM_NO_PERSIST167){
  try{if(navigator.storage&&navigator.storage.persist){navigator.storage.persisted().then(p=>p?true:navigator.storage.persist()).then(r=>{window.__CPM_PERSIST167={chiesto:true,persistente:!!r};}).catch(()=>{window.__CPM_PERSIST167={chiesto:true,persistente:false};});}else window.__CPM_PERSIST167={chiesto:false,persistente:false};}catch(_e){}
}
/* [7.342.0 collaudo PO «il pulsante warning nel live match non lo vedo»] GLI STRUMENTI DI COLLAUDO NON SONO
   HOOK DI TEST. Il tasto ⚠️ e la card degli appunti erano protetti da `!window.__CPM_STORE_BUILD`, come i
   probe: ma quel flag lo inietta `tools/build-dist.mjs` in OGNI dist, cioè in tutto ciò che finisce nell'APK —
   quindi sparivano esattamente sul TELEFONO, che è dove il collaudo si fa. Il pulsante era visibile solo
   aprendo l'HTML nel browser del PC, dove non serve a niente.
   Ora hanno un interruttore proprio, ACCESO di default e ricordato sul dispositivo (Carriera → Profilo →
   🐞 Strumenti di collaudo). Gli hook di test restano dove sono, spenti in build store: qui si tratta solo
   del taccuino, che è una funzione del proprietario, non una porta di servizio.
   ⚠️ PRIMA DELLA PUBBLICAZIONE SULLO STORE: portare DEVTOOLS_DEFAULT a false (checklist production-ready). */
const DEVTOOLS_DEFAULT=true;
/* [giro 471 · PO-701, foto 220-strumenti-collaudo: «Togli gli strumenti di collaudo in produzione»] GLI STRUMENTI DEL PO SONO
   NASCOSTI AL GIOCATORE. Prima: il ⚠️ in testata, la card 🐞 in Opzioni e il registro delle scene erano accesi per TUTTI quelli che
   aprivano il sito (DEVTOOLS_DEFAULT=true, nessuna altra condizione). Ora, fuori dal banco (`?cpmtest=1`), valgono solo se il PO li
   ha SBLOCCATI con il gesto nascosto: 7 tocchi su «Versione x.y.z» in fondo a Opzioni, poi conferma (preferenza `cpm-collaudo471`
   in localStorage, mai nel salvataggio: nessun SAVE bump). Da sbloccati c'e' anche il tasto per richiuderli. Sul banco tutto
   resta com'era (i guardiani del taccuino e della bozza automatica non cambiano). Dallo stesso sblocco dipendono le modalita' da
   indirizzo `?sit=`, `?review=` e `?dev=1` (src/19). Rosso __CPM_NO_G471 = tutto visibile come prima. Guardiano `npm run collaudo-471`. */
const _g471=()=>!(typeof window!=="undefined"&&window.__CPM_NO_G471);
const strumentiPO471=()=>{try{return safeLS.get("cpm-collaudo471")==="1";}catch(_e){return false;}};
const setStrumentiPO471=(on)=>{try{safeLS.set("cpm-collaudo471",on?"1":"0");}catch(_e){}try{window.dispatchEvent(new CustomEvent("cpm-strumenti471"));}catch(_e){}};
const collaudoAperto471=()=>!_g471()||(typeof _CPM_TEST!=="undefined"&&_CPM_TEST)||strumentiPO471();
const devToolsOn=()=>{if(!collaudoAperto471())return false;try{const v=safeLS.get("cpm-devtools");return v==null?DEVTOOLS_DEFAULT:v==="1";}catch(_e){return DEVTOOLS_DEFAULT;}};
const setDevTools=(on)=>{try{safeLS.set("cpm-devtools",on?"1":"0");}catch(_e){}};
/* [giro 163 · PO-356, progetto PRIMAVERA-153 §3 — F] L'INDICE PRIMAVERA. Funzione PURA: legge solo dati gia' salvati
   (matchHistory, forma, fiducia, OVR, prestigio del club madre), non scrive niente, nessun campo nuovo nel salvataggio.
   Valore 0-100 = 35% voto medio delle ultime 5 di Primavera (5,0→0 · 8,0→100) + 25% (gol + assist·0,6)/partita delle
   ultime 10 (tetto per ruolo: attacco 0,7 · centrocampo 0,45 · difesa 0,2) + 15% forma (30→0 · 95→100) + 15% fiducia
   del mister (0-100) + 10% OVR rispetto alla prima squadra (ovr − (prestigio madre − 20): −10→0 · +10→100).
   Si giudica dalla 6ª partita di lega della stagione (prima: {pronto:false}). Al giocatore si mostrano 5 tacche, mai il
   numero. I pesi sono la proposta del progetto, da tarare con la sonda. Fuori dalla Primavera vale null. */
const IP153_TACCHE=["Ti stanno guardando","Sei nei loro appunti","Si parla di te","Sei a un passo","La prima squadra ti aspetta"];
function _ipRuolo153(pos){const s=String(pos||"").toLowerCase();if(/difens|terzin|portier|libero|stopper/.test(s))return 0.2;if(/centrocamp|mediano|regist|mezzal|trequart|mezzapunta/.test(s))return 0.45;return 0.7;}
function indicePrimavera(p){try{
  if(!p||(p.proStatus||"u18")!=="u18")return null;
  const sn=p.season||1;
  const lega=(p.matchHistory||[]).filter(m=>m&&(m.season||1)===sn&&!m.cup&&!m.euro&&!m.national&&!m.squalificato&&!m.nonConvocato&&!m.svincolato&&!m.injured&&typeof m.rating==="number"&&isFinite(m.rating));
  if(lega.length<6)return{pronto:false,partite:lega.length,minimo:6};
  const n01=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
  const u5=lega.slice(-5),u10=lega.slice(-10);
  const voto=u5.reduce((s,m)=>s+m.rating,0)/u5.length;
  const contr=u10.reduce((s,m)=>s+(m.goals||0)+(m.assists||0)*0.6,0)/u10.length;
  const madre=(typeof CLUBS!=="undefined"&&p.club&&CLUBS.find(c=>c&&c.id===p.club.id&&!c.isU18))||null;
  const pm=madre?(madre.p||60):(((p.club&&p.club.p)||60)+12);
  const parti={voto:n01(voto,5,8),contributo:n01(contr,0,_ipRuolo153(p.position)),forma:n01(p.form||70,30,95),fiducia:n01(p.coachTrust==null?60:p.coachTrust,0,100),ovr:n01((p.ovr||60)-(pm-20),-10,10)};
  const valore=Math.round(100*(0.35*parti.voto+0.25*parti.contributo+0.15*parti.forma+0.15*parti.fiducia+0.10*parti.ovr));
  const tacca=Math.max(0,Math.min(4,Math.floor(valore/20)));
  return{pronto:true,valore,tacca,etichetta:IP153_TACCHE[tacca],partite:lega.length,parti};
}catch(_e){return null;}}
/* [giro 323 · PO-356 proposta B, decisioni PO 22/11] IL SALTO A GENNAIO PER MERITO. Sostituisce, per la Primavera, il tiro
   casuale del mercato (Math.random()<offerProb in doAdvanceWeek): una regola sola, seedata e legata all'Indice Primavera,
   valutata UNA volta alla chiusura della settimana 19 (seconda occasione alla 22 solo con un esordio in prima squadra, che
   arrivera' col giro A: oggi `p.ps153` non esiste, quindi la 22 non scatta mai). Esiti: promozione nella prima squadra del
   club madre (Indice alto E almeno un esordio, mostrata per prima) oppure offerta di un club senior esterno (Indice alto,
   anche senza esordio). Niente prestito. Funzione PURA: stesso giocatore, stessa stagione, stessa settimana → stesso esito
   su ogni percorso e dopo un ricarico. Probabilita' = curva logistica sull'Indice (SALTO323), zero sotto la soglia minima.
   Rosso __CPM_NO_G323 = comportamento 7.999.202 (torna il tiro casuale). */
const SALTO323={min:60,ip50:69,k:3,max:0.92};/* [giro 327, decisione PO 22/11 «Addolcisci subito»] meta' a 69 di Indice, pendenza 3: ~9% a 62 · ~34% a 67 · ~88% a 75 (giro 323: meta' 66,4, pendenza 2) */
function _g323(){return !(typeof window!=='undefined'&&window.__CPM_NO_G323);}
function probSalto323(ip){if(!(ip>=SALTO323.min))return 0;const c=(typeof window!=='undefined'&&window.__CPM_NO_G327)?{ip50:66.4,k:2}:SALTO323;/* rosso __CPM_NO_G327 = curva del giro 323 */return Math.min(SALTO323.max,1/(1+Math.exp(-(ip-c.ip50)/c.k)));}
function offertaSalto323(p,tipo,w){try{
  const sn=p.season||1,ovr=p.ovr||60;
  const r=seededRng((hashStr("ps153|salto-club|"+(p.name||"?")+"|"+(p.nation||"")+"|"+sn+"|"+w+"|"+tipo)>>>0)||1);
  let club=null;
  if(tipo==="promozione"){club=(typeof CLUBS!=="undefined"&&p.club)?CLUBS.find(c=>c&&c.id===p.club.id&&!c.isU18)||null:null;}
  else{
    const maxP=sn<=1?70:80,minP=Math.max(40,Math.min(maxP-12,ovr-16));
    const pool=CLUBS.filter(c=>c&&!c.isU18&&c.id!==(p.club&&p.club.id)&&(c.p||0)>=minP&&(c.p||0)<=maxP);
    club=pool.length?pool[Math.floor(r()*pool.length)%pool.length]:null;
  }
  if(!club)return null;
  const wage=Math.round(Math.max(400,Math.min(500000,_ovrToWageWeekly133(ovr,club.p||60)*(0.95+r()*0.1)))*(p.hasAgent?1.15:1));
  const promo=tipo==="promozione";
  return{club,type:promo?"promozione in prima squadra":"trasferimento definitivo",minutaggio:promo?45:60,moralBonus:promo?14:10,growthBonus:promo?15:12,
    prestigeRatio:(club.p||60)/Math.max(1,(p.club&&p.club.p)||60),wage,duration:2+Math.floor(r()*2),salto323:{tipo,w,s:sn}};
}catch(_e){return null;}}
function saltoGennaio323(p,w){try{
  if(!_g323())return null;
  if(!p||(p.proStatus||"u18")!=="u18")return null;
  const sn=p.season||1;
  const esordi=(p.ps153&&(p.ps153.s||sn)===sn&&(p.ps153.presenze|0))||0;/* giro A (esordio in prima squadra): campo assente oggi → 0 */
  if(w!==19&&!(w===22&&esordi>=1))return null;
  const x=p.salto323;if(x&&x.s===sn&&(x.w===w||x.accettato))return null;/* una valutazione per finestra */
  const ip=indicePrimavera(p);
  const base={s:sn,w,ip:(ip&&ip.pronto)?ip.valore:null,esordi};
  if(!ip||!ip.pronto)return{...base,esito:"nessuno",P:0,u:null,offerte:[]};
  const u=(Math.abs(hashStr("ps153|salto|"+(p.name||"?")+"|"+(p.nation||"")+"|"+sn+"|"+w))%1000)/1000;
  const P=probSalto323(ip.valore);
  if(!(u<P))return{...base,esito:"nessuno",P,u,offerte:[]};
  const offerte=[];
  if(esordi>=1){const o=offertaSalto323(p,"promozione",w);if(o)offerte.push(o);}/* la promozione si mostra per prima */
  {const o=offertaSalto323(p,"esterna",w);if(o)offerte.push(o);}
  return{...base,esito:offerte.length?(offerte[0].salto323.tipo):"nessuno",P,u,offerte};
}catch(_e){return null;}}
/* [giro 910 · PO-625, progetto 153 §6.2, decisione PO 22/11 «Va bene così»] RESTO IN PRIMAVERA FINO A GIUGNO. Chi dice no
   all'ultima offerta di gennaio (nessuna altra in coda) resta: morale -2 (dispiacere breve), fiducia del mister della Primavera +4,
   e a fine stagione il primo contratto del club madre e' garantito se l'Indice Primavera e' ancora >= 75. Nessun campo nuovo:
   «e' rimasto» si legge da salto323 (stagione corrente, non accettato, almeno un rifiuto, niente aperta ne' in coda).
   Rosso __CPM_NO_G910 = comportamento di prima (reazione al rifiuto di sempre, nessuna garanzia a giugno). */
const RESTO910={morale:-2,fiducia:4,ip:75};
function _g910(){return !(typeof window!=='undefined'&&window.__CPM_NO_G910);}
function restoPrimavera910(p){try{
  if(!_g910()||!_g323()||!p||(p.proStatus||"u18")!=="u18")return false;
  const x=p.salto323;
  return !!(x&&x.s===(p.season||1)&&!x.accettato&&(x.rifiutate||[]).length>0&&!x.aperta&&!(x.coda||[]).length);
}catch(_e){return false;}}
function giugnoGarantito910(p){try{if(!restoPrimavera910(p))return false;const ip=indicePrimavera(p);return !!(ip&&ip.pronto&&ip.valore>=RESTO910.ip);}catch(_e){return false;}}
/* [giro 912 · PO-356 parte A, progetto 153 §4, decisioni PO 11/11: D1 chiamate «media», D2 nella settimana della chiamata la
   Primavera si simula senza l'eroe, D3 le presenze in prima squadra contano nei totali da professionista, D13 una presenza sblocca il
   primo contratto da OVR 62] L'ESORDIO IN PRIMA SQUADRA DURANTE LA PRIMAVERA. Una regola sola, PURA e seedata come il salto 323:
   all'arrivo in una settimana 8-36 con la sola giornata di Primavera da giocare, con l'Indice Primavera >= 65, al massimo una chiamata
   ogni 2 settimane e 6 a stagione, la probabilita' e' la logistica 1/(1+e^-((IP-75)/6)). La partita NON si inventa: e' la giornata di
   quella settimana nel calendario della prima squadra del club madre, generato con lo stesso seme di legaDopoTrasferimento212. L'eroe
   parte sempre dalla panchina ed entra sempre (regola «ogni competizione e' giocabile»: niente panchina senza minuti, scelta prudente
   del giro): 15% nell'intervallo (46-64'), altrimenti fra il 62' e l'80'; dopo un esordio da 6,5 in su la quota del primo tempo sale
   di 15 punti. La decisione si prende all'ARRIVO nella settimana (chokepoint dei tre percorsi, src/18) e si scrive in p.ps153.conv,
   cosi' la chiamata non cambia se nella settimana cambiano forma o fiducia. Campo facoltativo, nessun salto di SAVE_VERSION.
   Rosso __CPM_NO_G912 = nessuna chiamata (comportamento di prima). */
const ESORDIO912={da:8,a:36,soglia:65,centro:75,k:6,tetto:6,passo:2,primoTempo:0.15,bonusVoto:6.5};
function _g912(){return !(typeof window!=='undefined'&&window.__CPM_NO_G912);}
function ps153Di912(p){const sn=(p&&p.season)||1,x=p&&p.ps153;
  if(x&&x.s===sn)return{s:sn,chiamate:x.chiamate|0,presenze:x.presenze|0,gol:x.gol|0,assist:x.assist|0,ultimaW:x.ultimaW||0,conv:x.conv||null,partite:Array.isArray(x.partite)?x.partite:[]};
  return{s:sn,chiamate:0,presenze:0,gol:0,assist:0,ultimaW:0,conv:null,partite:[]};}
function clubMadre912(p){try{return (typeof CLUBS!=="undefined"&&p&&p.club)?(CLUBS.find(c=>c&&c.id===p.club.id&&!c.isU18)||null):null;}catch(_e){return null;}}
function partitaPrimaSquadra912(p,w){try{
  const madre=clubMadre912(p);if(!madre)return null;
  const ov=(p&&p.leagueOverrides)||{};const lg=ov[madre.id]||madre.lg;
  const lc=CLUBS.filter(c=>!c.isU18&&((ov[c.id]||c.lg)===lg));const lc2=CLUBS.filter(c=>c.nat===madre.nat);
  const lcs=lc.length>=4?lc:lc2.length>=4?lc2:CLUBS.slice(0,16);
  const _s=(p.season||1);const seed=(_s*7919+_s*_s*31)%2147483647+hashStr(madre.id||madre.n||"x")*17;/* stesso seme di legaDopoTrasferimento212 */
  const cal=generateSeasonCalendar({...madre,lg,isU18:false},lcs,seed);
  const md=cal.find(e=>e&&e.week===w&&!e.type);if(!md)return null;
  const opp=lcs.find(c=>c.id===md.opponentId)||CLUBS.find(c=>c.id===md.opponentId&&!c.isU18)||null;if(!opp)return null;
  return{club:{...madre,lg,isU18:false},opp,isHome:md.isHome!==false,matchday:md.matchday};
}catch(_e){return null;}}
function convocazione912(p,w){try{
  if(!_g912()||!p||(p.proStatus||"u18")!=="u18")return null;
  const sn=p.season||1;w=w||p.week||1;
  if(w<ESORDIO912.da||w>ESORDIO912.a)return null;
  if(p.injured||p.contractExpired||p.isSuspended)return null;
  const mie=(p.calendar||[]).filter(m=>m&&m.week===w&&!m.played);
  if(mie.length!==1||(mie[0].type&&mie[0].type!=="league"))return null;/* solo la giornata di Primavera: niente coppa/Nazionale nella stessa settimana */
  const x=ps153Di912(p);
  if(x.chiamate>=ESORDIO912.tetto)return null;
  if(x.ultimaW&&w-x.ultimaW<ESORDIO912.passo)return null;
  const ip=indicePrimavera(p);if(!ip||!ip.pronto||!(ip.valore>=ESORDIO912.soglia))return null;
  const u=(Math.abs(hashStr("ps153|chiamata|"+(p.name||"?")+"|"+(p.nation||"")+"|"+sn+"|"+w))%1000)/1000;
  const P=1/(1+Math.exp(-(ip.valore-ESORDIO912.centro)/ESORDIO912.k));
  if(!(u<P))return null;
  const ps=partitaPrimaSquadra912(p,w);if(!ps)return null;
  const deb=x.partite.find(m=>m&&!m.sim)||x.partite[0];
  const qPrimo=ESORDIO912.primoTempo+((deb&&typeof deb.voto==="number"&&deb.voto>=ESORDIO912.bonusVoto)?0.15:0);
  const u2=(Math.abs(hashStr("ps153|ingresso|"+(p.name||"?")+"|"+(p.nation||"")+"|"+sn+"|"+w))%1000)/1000;
  const entryMinute=u2<qPrimo?46+Math.floor((u2/qPrimo)*19):62+Math.floor(((u2-qPrimo)/(1-qPrimo))*19);
  return{s:sn,w,ip:ip.valore,P:Math.round(P*1000)/1000,u,clubId:ps.club.id,oppId:ps.opp.id,oppN:ps.opp.n,isHome:ps.isHome,matchday:ps.matchday,entryMinute,primo:x.presenze===0};
}catch(_e){return null;}}
/* la chiamata di QUESTA settimana, letta dal salvataggio (scritta all'arrivo nella settimana): null se non c'e' */
function chiamata912(p){try{
  if(!_g912()||!p||(p.proStatus||"u18")!=="u18")return null;
  const x=ps153Di912(p),c=x.conv,w=p.week||1;
  if(!c||c.no||c.s!==x.s||c.w!==w)return null;
  const madre=clubMadre912(p),opp=CLUBS.find(k=>k&&k.id===c.oppId&&!k.isU18);if(!madre||!opp)return null;
  const giocata=x.partite.find(m=>m&&m.w===w)||null;
  return{...c,club:{...madre,isU18:false},opp,giocata};
}catch(_e){return null;}}
/* il mister della prima squadra (nome seedato sul club madre e la stagione: nessun campo salvato) */
function misterPrima912(p){const m=clubMadre912(p);const k=Math.abs(hashStr("ps153|mister|"+((m&&m.id)||"x")+"|"+((p&&p.season)||1)));return{name:"Mister "+COACH_NAMES[k%COACH_NAMES.length],style:COACH_STYLES[(k>>3)%COACH_STYLES.length].style,trustMod:0};}
/* D13: una presenza in prima squadra nella stagione sblocca il primo contratto del club madre da OVR 62 */
/* il dopo-partita con la prima squadra, UNO per tutti i percorsi (dal vivo: onMatchEnd · simulata: Simula/Avanza). Conti a parte in
   p.ps153 (non entrano in gol/presenze della Primavera ne' nell'Indice), ma nei totali di carriera (D3: totalMatches/Goals/Assists, che
   proCareerOf conta da professionista). Esordio: morale +5, popolarita' +4, crescita +5% fino a fine stagione (se non c'e' gia' una
   spinta). Primo gol: +3/+3. Idempotente: una sola partita per settimana. */
function esordioFatto912(p,r,sim){try{
  const c=chiamata912(p);if(!c||c.giocata||!r)return p;
  const x=ps153Di912(p),sn=p.season||1,w=p.week||1;
  const g=r.goals|0,a=r.assists|0,hs=r.homeScore|0,as=r.awayScore|0;
  const voto=(typeof r.rating==="number"&&isFinite(r.rating))?Math.round(r.rating*10)/10:null;
  const primo=x.presenze===0,primoGol=g>0&&x.gol===0;
  const rec={w,md:c.matchday,opp:c.opp.n,oppId:c.opp.id,isHome:!!c.isHome,hs,as,won:hs>as,drew:hs===as,min:Math.max(1,90-(c.entryMinute||70)),entrata:c.entryMinute||70,voto,gol:g,assist:a,...(sim?{sim:true}:{})};
  const nx={...x,presenze:x.presenze+1,gol:x.gol+g,assist:x.assist+a,partite:[...x.partite,rec].slice(-12)};
  const dMor=(primo?5:0)+(primoGol?3:0)+(rec.won?2:rec.drew?0:-1),dPop=(primo?4:0)+(primoGol?3:0)+((g>0&&!primoGol)?2:0);
  const dia=[...(p.diary||[])];
  const _ris=`${c.club.n} ${hs}-${as} ${c.opp.n}`;
  if(primo)dia.push({season:sn,week:w,type:"story",e:"🌟",esordio912:true,headline:`Esordio in prima squadra: ${c.opp.n}`,body:`${_ris} · entrato al ${rec.entrata}'${voto!=null?` · voto ${voto}`:""}${sim?" (simulata)":""}. Il primo passo fra i grandi, con la Primavera ancora tua.`,color:TH.goldText});
  if(primoGol)dia.push({season:sn,week:w,type:"story",e:"⚽",esordio912:true,headline:"Il primo gol tra i grandi",body:`${g>1?g+" gol":"Un gol"} contro ${c.opp.n} con la maglia della prima squadra (${_ris}).`,color:TH.goldText});
  const gb=(primo&&!(p.growthBoost&&(p.growthBoost.until||0)>=sn))?{growthBoost:{pct:5,until:sn}}:{};
  const fat=sim?0:4+(Math.abs(hashStr("ps153|fatica|"+(p.name||"?")+"|"+sn+"|"+w))%5);
  return{...p,ps153:nx,totalMatches:(p.totalMatches||0)+1,totalGoals:(p.totalGoals||0)+g,totalAssists:(p.totalAssists||0)+a,
    morale:clamp((p.morale||70)+dMor,0,100),popularity:clamp((p.popularity||20)+dPop,0,100),fatigue:clamp((p.fatigue||0)+fat,0,100),...gb,
    diary:(typeof capDiary==="function")?capDiary(dia):dia,
    log:[`🔝 Prima squadra${sim?" (sim)":""}: ${_ris} — entrato al ${rec.entrata}'${g?` · ${g}⚽`:""}${a?` · ${a}🎯`:""}${voto!=null?` · voto ${voto}`:""}`,...(p.log||[])].slice(0,60)};
}catch(_e){return p;}}
/* la partita dei grandi SIMULATA (Simula o Avanza senza averla giocata): stesso motore e stesso seme per ogni percorso */
function esordioSimulato912(p){try{
  const c=chiamata912(p);if(!c||c.giocata)return p;
  const sd=(Math.abs(hashStr("ps153|simprima|"+(p.name||"?")+"|"+(p.season||1)+"|"+(p.week||1)))>>>0)||1;
  const sim=simulateMatch(c.club,c.opp,p.ovr||65,!!c.isHome,sd,p.clubPrestigeShifts||{},{motore:true});
  const ps=(typeof _pSimStats==="function")?_pSimStats(sim,p.ovr||65,(p.archetype&&p.archetype.id)||p.archetype||"",seededRng((sd+2)>>>0)):{goals:0,assists:0};
  const mins=Math.max(1,90-(c.entryMinute||70)),q=mins/90;/* entra a partita in corso: gol e assist in proporzione ai minuti, seedati */
  const r2=seededRng((sd+5)>>>0);
  const g=Array.from({length:ps.goals|0}).filter(()=>r2()<q).length,a=Array.from({length:ps.assists|0}).filter(()=>r2()<q).length;
  const voto=(sim.base158!=null&&typeof votoSimEroe==="function")?votoSimEroe(sim,{goals:g,assists:a}):sim.rating;
  return esordioFatto912(p,{goals:g,assists:a,homeScore:sim.homeScore,awayScore:sim.awayScore,rating:voto},true);
}catch(_e){return p;}}
function primoContratto912(p){try{if(!_g912()||!p)return false;const x=ps153Di912(p);return x.presenze>=1&&(p.ovr||0)>=62;}catch(_e){return false;}}
/* [giro 163 · PO-356 idea 3, decisione PO 11/11 «solo sui momenti importanti»] LA PARTITA CHIAVE, una regola sola: e' la
   stessa del riquadro «Prossima» della home (derby · scontro al vertice · sfida a una delle prime tre), piu' ogni gara che
   non sia di campionato. Le posizioni contano solo quando in classifica c'e' almeno un punto (alla prima giornata l'ordine
   e' quello dell'elenco, non un verdetto). Funzione PURA, nessun sorteggio. */
function partitaChiave163(p,md){try{
  if(!p||!md)return null;
  if(md.type&&md.type!=="league")return md.type==="cup"?"🏆 Coppa":md.type==="national"?"🏳️ Nazionale":"🌍 Coppa europea";
  const d=(typeof isDerby==="function")?isDerby(p.club&&p.club.id,md.opponentId):null;
  if(d)return (d.e||"🔥")+" "+(d.name||"Derby");
  const st=ordinaClassifica259(p.standings||[],(a,b)=>(b.pts||0)-(a.pts||0)||(b.gd||0)-(a.gd||0)||(b.gf||0)-(a.gf||0));
  if(!st.some(t=>(t.pts||0)>0))return null;
  const pos=(id,n)=>st.findIndex(t=>t.id===id||(n&&(t.n||t.name)===n));
  const mp=pos(p.club&&p.club.id,p.club&&(p.club.n||p.club.name)),op=pos(md.opponentId,md.opponentName);
  if(mp>=0&&op>=0&&mp<=2&&op<=2)return "⚔️ Scontro al vertice";
  if(op>=0&&op<=2)return (op===0||(typeof window!=="undefined"&&window.__CPM_NO_GBUG2))?"🏆 Sfida alla capolista":"🏆 Sfida a una delle prime tre";/* [giro bug-ovunque] */
  return null;
}catch(_e){return null;}}
/* [giro 371 · PO-420] IL CAMPIONATO PARTE DA ZERO. Finche' la squadra non ha giocato una gara di campionato (o sono tutte
   a 0 punti) l'ordine della classifica e' quello dell'elenco, non un verdetto: niente «17ª in classifica», niente «scontro al
   vertice» o «zona retrocessione». classificaViva371 dice se le posizioni valgono; pronostico371 e' cio' che si mostra al
   loro posto, dalla forza delle squadre (la stessa «Forza N/99» della card) con 3 punti al fattore campo. Funzioni pure,
   nessun sorteggio, nessun campo nel salvataggio. Rosso __CPM_NO_G371 = le posizioni contano sempre (com'era). */
function _g371(){return !(typeof window!=="undefined"&&window.__CPM_NO_G371);}
function classificaViva371(st,myId,myN){try{
  if(!_g371())return true;
  const a=st||[];if(!a.some(t=>t&&(t.pts||0)>0))return false;
  const me=a.find(t=>t&&((myId!=null&&t.id===myId)||(myN&&(t.n||t.name)===myN)));
  return !me||(me.played||0)>0;
}catch(_e){return true;}}
function pronostico371(fm,fo,home){
  if(fm==null||fo==null)return null;
  const d=(fm-fo)+(home===false?-3:3);
  return d>=8?"📈 Pronostico: favoriti":d<=-8?"📉 Pronostico: sfavoriti":"⚖️ Pronostico: partita aperta";}
if(typeof window!=="undefined"){window.__CPM_VIVA371=classificaViva371;window.__CPM_PRON371=pronostico371;}
/* [giro 165 · PO-364 opzione B, decisione PO «B e C insieme»] LA POSTA IN GIOCO DA PROFESSIONISTA, allargata. La regola del
   giro 164 (gara non di campionato, oppure calcMatchWeight >= 5) lasciava a un club di prestigio basso 1-4 partite con posta
   su 38-40: il tasto «Vai al prossimo momento» avrebbe simulato quasi tutta la stagione. Ora una partita ha posta se e':
   gara non di campionato · derby · scontro al vertice o sfida a una delle prime tre (la regola della home, partitaChiave163) ·
   contro un ex club · contro il rivale · il primo match dopo un infortunio · una partita che puo' darti un traguardo
   personale (la 50ª, 100ª, 150ª… presenza, a un gol dai 50, 100, 150… in carriera; 10 e 25 si raggiungono gia' in Primavera, record stagionale di lega a un passo) · col contratto in bilico (in scadenza, non
   rinnovato, fiducia del mister sotto 55, dalla settimana 28) · corsa al titolo, lotta salvezza, finale di stagione (i rami di
   calcMatchWeight) · scontro diretto in classifica (posizioni vicine, al massimo 3 punti, dalla settimana 8).
   Funzione PURA: legge il salvataggio e la voce di calendario, non scrive niente, nessun sorteggio. Ritorna l'etichetta
   (perche' si ferma) o null. */
/* [giro 185 · PO-384, decisione PO «Solo le partite decisive»] nella corsa al titolo (W28+, fra le prime 4, a <= 9 punti dalla
   vetta) e nella lotta salvezza (W25+, fra le ultime 3) il ramo di calcMatchWeight dava posta a OGNI partita: il tasto «Vai al
   prossimo momento» si fermava a ogni settimana sul riquadro della partita. Ora, in quei due periodi, ha posta solo:
   (a) lo scontro diretto (titolo: avversario fra le prime 4; salvezza: avversario fra le ultime 4);
   (b) le ultime 3 giornate di campionato (contate sul calendario: gare di lega non giocate da questa in poi <= 3);
   (c) la partita che puo' DECIDERE il titolo o la retrocessione, «o quasi»: basta lo scenario migliore per la decisione, non
       servono anche i risultati degli altri. Con R gare di lega rimaste (questa compresa) e 3(R-1) punti in palio dopo:
       - titolo vinto: primo con L punti sul secondo e L+3 > 3(R-1) (vinci tu, il secondo perde);
       - titolo perso: a G punti dalla vetta e G+3 > 3(R-1) (perdi tu, la prima vince);
       - retrocessione: a G punti dalla quartultima (la prima salva) e G+3 > 3(R-1) (perdi tu, lei vince).
   «Quasi» perche' la decisione dipende anche dall'altra partita: fermarsi una giornata prima del verdetto esatto e' il prezzo
   di non perdere mai la partita in cui il verdetto arriva. Le altre partite di quei periodi cadono nelle regole che seguono
   (finale di stagione W37+, sfida alle prime tre, rivale, scontro diretto in classifica) o diventano senza posta. Funzione pura.
   Rosso __CPM_NO_G185 = ogni partita del periodo ha posta (giro 165). */
function _g185(){return !(typeof window!=="undefined"&&window.__CPM_NO_G185);}
function decisiva185(p,md,st,mp,op,wk){try{
  const n=st.length;if(!n||mp<0)return null;
  const myPts=st[mp].pts||0,topPts=st[0].pts||0;
  const _vd=verdettoDeciso(p,st,md.week||wk);/* [giro verdetto] verdetto gia' scritto: nessuna corsa, nessuna lotta */
  const titolo=wk>=28&&mp<=3&&topPts-myPts<=9&&!_vd.titoloVinto&&!_vd.titoloPerso,salv=wk>=25&&mp>=n-3&&!_vd.salvezzaCerta&&!_vd.retroCerta;
  if(!titolo&&!salv)return null;
  const mw=md.week||wk;
  const cal=(p.calendar||[]).filter(m=>m&&(!m.type||m.type==="league")&&!m.played&&(m.week||0)>=mw);
  const R=cal.length?cal.length:Math.max(1,Math.ceil((39-mw)*34/38));
  const dopo=3*(R-1);
  if(titolo){
    if(op>=0&&op<=3&&op!==mp)return "🏆 Corsa al titolo — scontro diretto";
    if(R<=3)return "🏆 Corsa al titolo — ultime giornate";
    if(mp===0&&n>1&&(myPts-(st[1].pts||0))+3>dopo)return "🏆 Il titolo si può vincere";
    if(mp>0&&(topPts-myPts)+3>dopo)return "🏆 Il titolo si può perdere";}
  if(salv){
    if(op>=0&&op>=n-4&&op!==mp)return "🆘 Lotta salvezza — scontro diretto";
    if(R<=3)return "🆘 Lotta salvezza — ultime giornate";
    const safe=st[n-4];if(safe&&((safe.pts||0)-myPts)+3>dopo)return "🆘 Si può retrocedere";}
  return null;}catch(_e){return null;}}
const _TRAG165_PRES=[50,100,150,200,250,300,350,400,450,500];
const _TRAG165_GOL=[50,100,150,200,250,300];
function posta165(p,md){try{
  if(!p||!md)return null;
  const k163=partitaChiave163(p,md);
  if(k163&&md.type&&md.type!=="league")return k163;/* coppe, coppe europee, Nazionale */
  if(k163&&/Derby|🔥/.test(k163))return k163;
  const oid=md.opponentId,on=md.opponentName,cid=p.club&&p.club.id,cn=p.club&&(p.club.n||p.club.name);
  const isOpp=(id,n)=>(id!=null&&oid!=null&&id===oid)||(n&&on&&n===on);
  /* ex club: una stagione passata in un club che non e' quello di oggi (anche la Primavera da cui vieni) */
  if((p.history||[]).some(h=>h&&!(h.clubId!=null&&h.clubId===cid)&&!(h.club&&h.club===cn)&&(isOpp(h.clubId,h.club)||(h.club&&on&&String(on).replace(/ Primavera$| U18$/,"")===String(h.club).replace(/ Primavera$| U18$/,""))))
     ||(p.worldMemory||[]).some(m=>m&&m.type==="ex_club"&&m.clubId!==cid&&isOpp(m.clubId,m.club)))return "🔙 Ex club";
  /* il primo match dopo un infortunio: rientro in corso e nessuna gara giocata da sano dopo l'ultimo stop */
  if(!p.injured&&p.justRecovered&&(p.returnPenaltyWeeks||0)>0){
    const sn=p.season||1,mh=(p.matchHistory||[]).filter(m=>m&&!m.national&&(m.season||1)===sn);
    const last=mh[mh.length-1];
    if(!last||last.injured||((last.week||0)<(p.week||1)-1))return "🩹 Primo match dopo l'infortunio";}
  /* traguardi personali a un passo */
  const tm=p.totalMatches||0;if(_TRAG165_PRES.indexOf(tm+1)>=0)return "🎖️ "+(tm+1)+"ª presenza in carriera";
  const tg=p.totalGoals||0;const gt=_TRAG165_GOL.find(x=>x>tg&&x-tg<=1);if(gt)return "🎯 A un gol dai "+gt+" in carriera";
  try{const lg=p.club&&p.club.lg;let rec=(typeof LEAGUE_RECORDS!=="undefined"&&lg)?((LEAGUE_RECORDS[lg]||(typeof _LR_DEFAULT!=="undefined"?_LR_DEFAULT:{})).seasonRecord):null;
    const ov=(p.leagueRecordOverrides||{})[lg];if(ov&&ov.goals>((rec&&rec.goals)||0))rec={goals:ov.goals};
    const lgG=(typeof leagueGoalsOf==="function")?leagueGoalsOf(p):(p.goals||0);
    if(rec&&rec.goals&&lgG>=8&&rec.goals-lgG>=0&&rec.goals-lgG<=2)return "👑 Record stagionale a "+(rec.goals-lgG+1)+" gol";}catch(_e){}
  /* contratto in bilico */
  const wk=p.week||1;
  if((p.proStatus||"u18")==="pro"&&!p.loan&&!p.contractExpired&&((p.contract&&p.contract.duration)||2)<=1&&(p.renewalSeason||0)!==(p.season||1)&&wk>=28&&(p.coachTrust==null?60:p.coachTrust)<55)return "📋 Contratto in bilico";
  /* i rami di calcMatchWeight: corsa al titolo, salvezza, ultima giornata */
  const st=ordinaClassifica259(p.standings||[],(a,b)=>(b.pts||0)-(a.pts||0)||(b.gd||0)-(a.gd||0)||(b.gf||0)-(a.gf||0));
  const conPunti=st.some(t=>(t.pts||0)>0);
  const pos=(id,n)=>st.findIndex(t=>t.id===id||(n&&(t.n||t.name)===n));
  const mp=pos(cid,cn),op=pos(oid,on);
  if(conPunti&&mp>=0){
    const myPts=st[mp].pts||0,topPts=st[0].pts||0;
    if(_g185()){/* [giro 185 · PO-384] solo le partite decisive (vedi decisiva185) */
      const dk=decisiva185(p,md,st,mp,op,wk);if(dk)return dk;}
    else{
    if(wk>=28&&mp<=3&&topPts-myPts<=9)return "🏆 Corsa al titolo";
    if(wk>=25&&mp>=st.length-3)return "🆘 Lotta salvezza";}}
  let _fin=true;if(conPunti&&mp>=0){const _vf=verdettoDeciso(p,st,md.week||wk);if(_vf.titoloVinto||_vf.retroCerta)_fin=false;}
  if(wk>=37&&_fin)return "🏁 Finale di stagione";
  if(k163&&_fin)return k163;/* [giro verdetto] a verdetto scritto la sfida al vertice non decide niente (il derby e' tornato sopra) *//* scontro al vertice, sfida alle prime tre */
  if(p.rival&&p.rival.club&&isOpp(p.rival.club.id,p.rival.club.n))return "⚔️ Il tuo rivale";
  if(conPunti&&mp>=0&&op>=0&&wk>=8&&Math.abs(mp-op)<=2&&Math.abs((st[mp].pts||0)-(st[op].pts||0))<=3)return "📊 Scontro diretto in classifica";
  return null;
}catch(_e){return null;}}
