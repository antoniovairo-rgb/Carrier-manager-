/* [giro 849 · PO-945] MONDIALE: AVVERSARI DEI TURNI A ELIMINAZIONE PESATI PER PRESTIGIO.
   A) su 600 tabelloni (sorteggio vero di natKoOpp849 via __CPM_CAREER.ko849, esclusi girone e gia' incontrate)
      il prestigio medio dell'avversario CRESCE col turno: finale >= ottavi + 1,5 e finale >= media del pool + 2;
      in finale una grande (prestigio >= 85) almeno nel 33% dei tabelloni;
   B) sorteggio seminato: stessi dati → stesso avversario (600/600); stagioni diverse → avversari diversi;
   C) Europeo intatto: lo stesso input chiamato 40 volte da' ancora piu' di un avversario (sorteggio di prima);
   D) dal vivo: un ottavo del Mondiale SIMULATO con gli handler veri, vinto, porta ai quarti esattamente l'avversario
      previsto dal sorteggio seminato; nessun errore di pagina.
   Rosso __CPM_NO_G849 (CPM_ROSSO849=1) = sorteggio casuale di prima: A, B e D devono uscire rossi. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const ROSSO = process.env.CPM_ROSSO849 === '1';
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const VECCHIE=["Italia","Spagna","Francia","Germania","Inghilterra","Portogallo","Olanda","Belgio","Brasile","Argentina"];
async function apri(em,nome){
  const page = await browser.newPage(); await installCdnRoutes(page);
  const errs=[]; page.on('pageerror', e => errs.push(String(e.message).slice(0,160)));
  await page.addInitScript(([em,rosso,nome]) => {
    window.__CPM_GLB = false; if(rosso) window.__CPM_NO_G849 = true;
    const save = { phase:'career', player:{ name:nome, nation:'Italia', avatarId:0, proStatus:'pro',
      season:8, week:22, age:26, ovr:92, tutorialDone:true,
      club:{ id:'juve', n:'Torino Athletic', a:'TAT', p:88, c:'#111', c2:'#fff', nat:'🇮🇹', lg:'Lega A' },
      stats:{ 'velocità':94, tecnica:94, fisico:92, 'mentalità':92, tiro:94, passaggio:92, dribbling:92, posizionamento:92 },
      nationalCaps:12, nationalGoals:5, worldMemory:[], calendar:[], standings:[], matchHistory:[], euroMondiale:em,
      contract:{ duration:3, wage:40000, expiresAtSeason:11 }, log:[] } };
    localStorage.setItem('cpm-v3', JSON.stringify(save));
  },[em,ROSSO,nome]);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil:'load', timeout:60000 });
  await page.waitForFunction(()=>{const r=document.getElementById('root');return r&&r.children.length>0;},{timeout:60000});
  await sleep(1500);
  try{ await page.getByText('Continua',{exact:false}).first().click({timeout:5000}); }catch(e){}
  await page.waitForFunction(()=>!!window.__CPM_CAREER&&typeof window.__CPM_CAREER.ko849==='function',{timeout:20000}).catch(()=>{});
  await sleep(600);
  return {page,errs};
}
const fails=[]; const F=(c,m)=>{ if(!c) fails.push(m); };
const emKo={active:true,type:'Mondiale',season:8,phase:'ko',host:'Brasile',qualOpponents:['Spagna','Olanda'],qualMatchIdx:2,qualPts:6,qualDone:true,qualQualified:true,
  groupOpponents:['Ghana','Giappone','Croazia'],groupMatchIdx:3,groupPts:9,groupMatches:[],koPhase:'r16',koOpponent:'Canada',koResults:[],qualified:true,champion:false,eliminated:false,done:false};
const {page:p1,errs:e1}=await apri(emKo,'Test Uno');
const R=await p1.evaluate((VECCHIE)=>{
  const C=window.__CPM_CAREER; if(!C||typeof C.ko849!=='function') return {cieco:'hook __CPM_CAREER.ko849 assente'};
  const PH=['r16','quarti','semi','final']; const pr=n=>(NAT_CLUB_DATA[n]&&NAT_CLUB_DATA[n].p)||70;
  const pool=C.pool713('Mondiale'); const N=600; const somma={r16:0,quarti:0,semi:0,final:0}; let grandiFin=0; let det=0;
  const finali=new Set();
  for(let k=0;k<N;k++){
    const naz=VECCHIE[k%VECCHIE.length]; const p={season:1+Math.floor(k/10),nation:naz,name:'Test '+(k%7)};
    const resto=pool.filter(n=>n!==naz); const g=[resto[(k*7)%resto.length],resto[(k*11+3)%resto.length],resto[(k*13+5)%resto.length]];
    let em={type:'Mondiale',groupOpponents:g,koResults:[],koOpponent:null};
    for(const ph of PH){
      const faced=[...em.koResults.map(r=>r.opp),em.koOpponent].filter(Boolean);
      const pl=pool.filter(n=>n!==naz&&!faced.includes(n)&&!g.includes(n));
      const o=C.ko849(pl,p,em,ph); if(C.ko849(pl,p,em,ph)===o)det++;
      somma[ph]+=pr(o); if(ph==='final'){finali.add(o); if(pr(o)>=85)grandiFin++;}
      em={...em,koResults:em.koOpponent?[...em.koResults,{opp:em.koOpponent}]:em.koResults,koOpponent:o};
    }
  }
  const media={}; PH.forEach(ph=>media[ph]=+(somma[ph]/N).toFixed(2));
  const mediaPool=+(pool.filter(n=>n!=='Italia').reduce((a,n)=>a+pr(n),0)/(pool.length-1)).toFixed(2);
  const eu=new Set(); for(let i=0;i<40;i++)eu.add(C.ko849(C.pool713('Europeo').filter(n=>n!=='Italia'),{season:3,nation:'Italia',name:'X'},{type:'Europeo',koResults:[]},'final'));
  return {media,mediaPool,grandiFin:+(grandiFin/N).toFixed(3),det,tot:N*4,finaliDiverse:finali.size,euroDiversi:eu.size};
},VECCHIE);
if(R.cieco){ console.log('CIECO:',R.cieco); process.exit(3); }
console.log(`A prestigio medio per turno: ottavi ${R.media.r16} · quarti ${R.media.quarti} · semi ${R.media.semi} · finale ${R.media.final} (pool ${R.mediaPool}) · finale con una grande ${Math.round(R.grandiFin*100)}%`);
console.log(`B stesso input stesso avversario ${R.det}/${R.tot} · avversari diversi in finale ${R.finaliDiverse}`);
console.log(`C Europeo: ${R.euroDiversi} avversari diversi su 40 chiamate uguali (sorteggio di prima)`);
F(R.media.final>=R.media.r16+1.5,`A: finale ${R.media.final} non sopra ottavi ${R.media.r16}+1,5`);
F(R.media.final>=R.mediaPool+2,`A: finale ${R.media.final} non sopra pool ${R.mediaPool}+2`);
F(R.grandiFin>=0.33,`A: finale con una grande solo ${R.grandiFin}`);
F(R.det===R.tot,`B: sorteggio non seminato (${R.det}/${R.tot})`); F(R.finaliDiverse>=8,`B: finali troppo uguali (${R.finaliDiverse})`);
F(R.euroDiversi>1,`C: Europeo diventato fisso`);
await p1.close();
// D) dal vivo
let vinto=false, errs=[...e1];
for(const nome of ['Test Uno','Test Due','Test Tre','Test Quattro']){
  const {page,errs:ee}=await apri(emKo,nome);
  const atteso2=await page.evaluate((nome)=>{const C=window.__CPM_CAREER;const p=C.em713();const pl=C.pool713('Mondiale');
    return C.ko849(pl.filter(n=>n!=='Italia'&&n!=='Canada'&&!p.groupOpponents.includes(n)),{season:8,nation:'Italia',name:nome},p,'quarti');},nome);
  const r=await page.evaluate(()=>window.__CPM_CAREER.simEM713()); await sleep(900);
  const em=await page.evaluate(()=>window.__CPM_CAREER.em713());
  errs.push(...ee); await page.close();
  if(r!==true){fails.push('D: simEM713 '+r);break;}
  if(em&&em.koPhase==='quarti'){ vinto=true;
    console.log(`D ottavo vinto (${nome}): quarti contro ${em.koOpponent} · previsto ${atteso2}`);
    F(em.koOpponent===atteso2,`D: quarti contro ${em.koOpponent}, previsto ${atteso2}`); break; }
  console.log(`D ottavo non vinto con ${nome} (${em&&em.koPhase}/${em&&em.eliminated?'eliminato':''}), riprovo`);
}
F(vinto,'D: nessun ottavo vinto in 4 prove: non giudicato');
F(errs.length===0,`errori di pagina: ${errs.slice(0,3).join(' | ')}`);
await browser.close(); srv.close();
console.log(`\nBRACCIO ${ROSSO?'ROSSO (__CPM_NO_G849)':'VERDE'} → ${fails.length?'ROSSO':'VERDE'}`);
fails.forEach(f=>console.log('  ✗ '+f));
process.exit(fails.length?1:0);
