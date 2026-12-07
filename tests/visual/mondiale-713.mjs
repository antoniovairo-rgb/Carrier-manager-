/* [giro 713 · PO-943, scelta PO 07/12 18:24 «32, solo avversarie»] IL MONDIALE A 32 NAZIONI.
   A) il pool del Mondiale ha 32 nazioni, tutte con dati di squadra (NAT_CLUB_DATA) e bandiera (NAT_DATA);
      Europeo e Coppa delle Nazioni restano sulle loro nazioni; l'ospitante resta fra le 10 di sempre;
   B) le 22 nuove NON sono sceglibili: la lista della creazione (NATIONS) e' quella di prima (10);
   C) sorteggio vero (natTournamentPatch) su 10 nazioni x 30 Mondiali: almeno 20 delle 22 nuove compaiono fra gli avversari;
   D) le rose delle 22 hanno il loro vivaio (nessun nome dal vivaio italiano) e nessuna coppia di un calciatore reale;
   E) salvataggio vecchio: un Mondiale in corso col girone di prima resta identico al caricamento; poi un Mondiale col girone
      di nuove nazioni si gioca TUTTO simulato con gli handler veri, senza errori, fino alla fine.
   Rosso __CPM_NO_G713 = pool di 10: A e C devono uscire rossi. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const ROSSO = process.env.CPM_ROSSO713 === '1';
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const NUOVE=["Uruguay","Croazia","Messico","Colombia","Svizzera","Danimarca","Marocco","Senegal","Giappone","Stati Uniti","Serbia","Polonia","Svezia","Turchia","Corea del Sud","Nigeria","Cile","Australia","Camerun","Egitto","Ghana","Canada"];
const VECCHIE=["Italia","Spagna","Francia","Germania","Inghilterra","Portogallo","Olanda","Belgio","Brasile","Argentina"];
async function apri(em){
  const page = await browser.newPage(); await installCdnRoutes(page);
  const errs=[]; page.on('pageerror', e => errs.push(String(e.message).slice(0,160)));
  await page.addInitScript(([em,rosso]) => {
    window.__CPM_GLB = false; if(rosso) window.__CPM_NO_G713 = true;
    const save = { phase:'career', player:{ name:'Test Uno', nation:'Italia', avatarId:0, proStatus:'pro',
      season:8, week:22, age:26, ovr:84, tutorialDone:true,
      club:{ id:'juve', n:'Torino Athletic', a:'TAT', p:88, c:'#111', c2:'#fff', nat:'🇮🇹', lg:'Lega A' },
      stats:{ 'velocità':84, tecnica:84, fisico:82, 'mentalità':82, tiro:84, passaggio:82, dribbling:82, posizionamento:82 },
      nationalCaps:12, nationalGoals:5, worldMemory:[], calendar:[], standings:[], matchHistory:[], euroMondiale:em,
      contract:{ duration:3, wage:40000, expiresAtSeason:11 }, log:[] } };
    localStorage.setItem('cpm-v3', JSON.stringify(save));
  },[em,ROSSO]);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil:'load', timeout:60000 });
  await page.waitForFunction(()=>{const r=document.getElementById('root');return r&&r.children.length>0;},{timeout:60000});
  await sleep(1500);
  try{ await page.getByText('Continua',{exact:false}).first().click({timeout:5000}); }catch(e){}
  await page.waitForFunction(()=>!!window.__CPM_CAREER&&typeof window.__CPM_CAREER.pool713==='function',{timeout:20000}).catch(()=>{});
  await sleep(600);
  return {page,errs};
}
const fails=[]; const F=(c,m)=>{ if(!c) fails.push(m); };
const emVecchio={active:true,type:'Mondiale',season:8,phase:'group',host:'Brasile',qualOpponents:['Spagna','Olanda'],qualMatchIdx:2,qualPts:6,qualDone:true,qualQualified:true,
  groupOpponents:['Francia','Argentina','Belgio'],groupMatchIdx:1,groupPts:3,groupMatches:[{opp:'Francia',won:true,drew:false,homeScore:2,awayScore:1,goals:1}],koPhase:null,koOpponent:null,koResults:[],qualified:false,champion:false,eliminated:false,done:false};
// --- pagina 1: A B C D + E1 (salvataggio vecchio) ---
const {page:p1,errs:e1}=await apri(emVecchio);
const R=await p1.evaluate(([NUOVE,VECCHIE])=>{
  const C=window.__CPM_CAREER; if(!C||typeof C.pool713!=='function') return {cieco:'hook __CPM_CAREER.pool713 assente'};
  const mond=C.pool713('Mondiale'), euro=C.pool713('Europeo');
  const out={mond:mond.length,euro:euro.length,senzaDati:mond.filter(n=>!NAT_CLUB_DATA[n]||!NAT_DATA[n]||!NAT_DATA[n].flag),nations:NATIONS.slice(),
    nuoveInLista:NATIONS.filter(n=>NUOVE.includes(n))};
  // C) sorteggio vero
  const npt=C.natTournamentPatch; const viste=new Set(); const ospiti=new Set(); const euroOpp=new Set(); const cnOpp=new Set();
  for(const naz of VECCHIE)for(let k=1;k<=30;k++){
    const m=npt({proStatus:'pro',week:20,season:8*k,nation:naz,nationalCaps:9,worldMemory:[],euroMondiale:null,nationsCupQueue:null});
    const em=m&&m.patch&&m.patch.euroMondiale; if(!em)continue;
    [...em.qualOpponents,...em.groupOpponents].forEach(o=>viste.add(o)); ospiti.add(em.host);
    const e=npt({proStatus:'pro',week:20,season:8*k-4,nation:naz,nationalCaps:9,worldMemory:[],euroMondiale:null,nationsCupQueue:null});
    const ee=e&&e.patch&&e.patch.euroMondiale; if(ee&&ee.type==='Europeo')[...ee.qualOpponents,...ee.groupOpponents].forEach(o=>euroOpp.add(o));
    const c=npt({proStatus:'pro',week:20,season:8*k-6,nation:naz,nationalCaps:9,worldMemory:[],euroMondiale:null,nationsCupQueue:null});
    const cq=c&&c.patch&&c.patch.nationsCupQueue; if(cq)cq.opponents.forEach(o=>cnOpp.add(o));
  }
  out.nuoveViste=NUOVE.filter(n=>viste.has(n)); out.ospitiFuori=[...ospiti].filter(h=>!VECCHIE.includes(h));
  out.euroFuori=[...euroOpp].filter(n=>NUOVE.includes(n)||n==='Brasile'||n==='Argentina'); out.cnNuove=[...cnOpp].filter(n=>NUOVE.includes(n));
  // D) rose
  const it=new Set([...NAME_BY_NAT["🇮🇹"].first]); out.rose={};
  for(const n of NUOVE){const d=NAT_CLUB_DATA[n]; if(!d){out.rose[n]='senza dati';continue;}
    const r=generateTeamRoster(d,8); const fn=r.map(x=>x.name.split(' ')[0]);
    out.rose[n]={tot:r.length,ita:fn.filter(f=>it.has(f)).length,reali:r.filter(x=>_CR_FULLNAMES.has(x.name.toLowerCase())).length,es:r[10]&&r[10].name};}
  out.em=C.em713();
  out.audit=(typeof window._auditCopyright==='function')?window._auditCopyright():null;
  return out;
},[NUOVE,VECCHIE]);
if(R.cieco){ console.log('CIECO:',R.cieco); process.exit(3); }
console.log(`A pool Mondiale ${R.mond} · Europeo ${R.euro} · senza dati ${R.senzaDati.length}`);
console.log(`B lista creazione ${R.nations.length} (${R.nuoveInLista.length} nuove dentro)`);
console.log(`C nuove sorteggiate ${R.nuoveViste.length}/22 · ospiti fuori dalle 10 ${R.ospitiFuori.length} · Europeo con extra ${R.euroFuori.length} · Coppa Nazioni con nuove ${R.cnNuove.length}`);
const rose=Object.entries(R.rose); const roseKo=rose.filter(([n,v])=>typeof v!=='object'||v.tot!==23||v.ita>3||v.reali>0);
console.log(`D rose ok ${rose.length-roseKo.length}/22` + (roseKo.length?` · ko: ${roseKo.map(([n,v])=>n+':'+JSON.stringify(v)).join(' ')}`:'') + ` · es. ${R.rose.Giappone&&R.rose.Giappone.es} / ${R.rose.Senegal&&R.rose.Senegal.es}`);
const audHits=R.audit?(R.audit.hits||R.audit.issues||R.audit.length||0):'n/d';
console.log(`  audit copyright: ${JSON.stringify(R.audit&&(R.audit.summary||R.audit.total!=null?{tot:R.audit.total}:null))||''} hits=${Array.isArray(audHits)?audHits.length:audHits}`);
F(R.mond===32,`A: pool Mondiale ${R.mond} (atteso 32)`); F(R.euro===8,`A: pool Europeo ${R.euro}`); F(R.senzaDati.length===0,`A: senza dati ${R.senzaDati}`);
F(R.nations.length===10&&R.nuoveInLista.length===0,`B: lista creazione cambiata`);
F(R.nuoveViste.length>=20,`C: solo ${R.nuoveViste.length}/22 nuove sorteggiate`); F(R.ospitiFuori.length===0,`C: ospiti ${R.ospitiFuori}`);
F(R.euroFuori.length===0,`C: Europeo con ${R.euroFuori}`); F(R.cnNuove.length===0,`C: Coppa Nazioni con ${R.cnNuove}`);
F(roseKo.length===0,`D: rose ko ${roseKo.length}`);
const ev=R.em||{}; F(JSON.stringify(ev.groupOpponents)===JSON.stringify(emVecchio.groupOpponents)&&ev.groupMatchIdx===1&&ev.host==='Brasile',`E1: Mondiale salvato cambiato ${JSON.stringify(ev.groupOpponents)} ${ev.host}`);
console.log(`E1 salvataggio vecchio: girone ${JSON.stringify(ev.groupOpponents)} · ospite ${ev.host} · idx ${ev.groupMatchIdx}`);
await p1.close();
// --- pagina 2: E2 Mondiale con nuove nazioni simulato fino in fondo ---
const emNuovo={...emVecchio,host:'Italia',groupOpponents:['Ghana','Giappone','Croazia'],groupMatchIdx:0,groupPts:0,groupMatches:[]};
const {page:p2,errs:e2}=await apri(emNuovo);
const giocate=[]; let fine=null;
for(let i=0;i<10;i++){
  const em=await p2.evaluate(()=>window.__CPM_CAREER.em713());
  if(!em||!em.active||em.done){fine=em;break;}
  const opp=em.phase==='group'?em.groupOpponents[em.groupMatchIdx||0]:em.koOpponent; giocate.push((em.phase==='ko'?em.koPhase:'G')+':'+opp);
  const r=await p2.evaluate(()=>window.__CPM_CAREER.simEM713()); if(r!==true){fails.push('E2: simEM713 '+r);break;}
  await sleep(700);
}
if(!fine) fine=await p2.evaluate(()=>window.__CPM_CAREER.em713());
console.log(`E2 Mondiale con nuove: ${giocate.join(' → ')} · fine ${fine&&(fine.champion?'campione':fine.eliminated?'eliminato':'?')} done=${fine&&fine.done}`);
F(giocate.length>=3&&fine&&fine.done,`E2: torneo non chiuso (${giocate.length} gare)`);
F(giocate.slice(0,3).join()==='G:Ghana,G:Giappone,G:Croazia',`E2: girone giocato ${giocate.slice(0,3)}`);
const errori=[...e1,...e2]; F(errori.length===0,`errori di pagina: ${errori.slice(0,3).join(' | ')}`);
await browser.close(); srv.close();
console.log(`\nBRACCIO ${ROSSO?'ROSSO (__CPM_NO_G713)':'VERDE'} → ${fails.length?'ROSSO':'VERDE'}`);
fails.forEach(f=>console.log('  ✗ '+f));
process.exit(fails.length?1:0);
