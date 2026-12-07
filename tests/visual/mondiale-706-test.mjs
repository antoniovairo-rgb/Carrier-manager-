/* [giro 706 · PO-915] «il mondiale va giocato ogni 4 anni come nella realta'».
   Gioca il trigger vero (window.__CPM_CAREER.natTournamentPatch, lo stesso dei tre percorsi settimana) a W20 per 40 stagioni,
   per una nazione europea (Italia) e una extra-europea (Brasile), e giudica la cadenza:
   - Mondiale ogni 4 stagioni (intervallo sempre 4) per entrambe;
   - Europeo ogni 4 stagioni sfalsato di 2 dal Mondiale per l'Italia, mai per il Brasile;
   - al piu' un torneo per stagione; il calendario della Nazionale (natTorneo706) dice lo stesso del trigger;
   - salvataggi vecchi: un torneo in corso (Coppa Nazioni o Europeo/Mondiale non finito) blocca l'altro.
   Braccio verde: uscita 0. Braccio rosso: CPM_ROSSO=1 arma __CPM_NO_G706 (regola di prima) e deve uscire != 0. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const ROSSO = process.env.CPM_ROSSO === '1';
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser(); const page = await browser.newPage();
await installCdnRoutes(page);
const pageErrs=[]; page.on('pageerror', e => pageErrs.push(String(e.message).slice(0,140)));
await page.addInitScript((rosso) => {
  window.__CPM_GLB = false; if (rosso) window.__CPM_NO_G706 = true;
  const save = { phase:'career', player:{ name:'Test Mondiale', nation:'Italia', avatarId:0, proStatus:'pro',
    season:3, week:10, age:24, ovr:82, tutorialDone:true,
    club:{ id:'juve', n:'Torino Athletic', a:'TAT', p:88, c:'#111', c2:'#fff', nat:'🇮🇹', lg:'Lega A' },
    stats:{ 'velocità':82, tecnica:82, fisico:80, 'mentalità':80, tiro:82, passaggio:80, dribbling:80, posizionamento:80 },
    nationalCaps:8, nationalGoals:5, worldMemory:[], calendar:[], standings:[], matchHistory:[],
    contract:{ duration:3, wage:40000, expiresAtSeason:7 }, log:[] } };
  localStorage.setItem('cpm-v3', JSON.stringify(save));
}, ROSSO);
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil:'load', timeout:30000 });
await page.waitForFunction(()=>{const r=document.getElementById('root');return r&&r.children.length>0;},{timeout:40000});
await sleep(1500);
try{ await page.getByText('Continua',{exact:false}).first().click({timeout:5000}); }catch(e){}
await page.waitForFunction(()=>!!window.__CPM_CAREER&&typeof window.__CPM_CAREER.natTournamentPatch==='function',{timeout:15000}).catch(()=>{});
await sleep(600);

const R = await page.evaluate(()=>{
  const fails=[]; const F=(c,m)=>{ if(!c) fails.push(m); };
  const C=window.__CPM_CAREER, npt=C&&C.natTournamentPatch, cal=C&&C.natTorneo706;
  if(typeof npt!=='function'||typeof cal!=='function') return { fails:['hook natTournamentPatch/natTorneo706 non disponibile'], righe:{} };
  const base=(o)=>({proStatus:'pro',week:20,nation:'Italia',nationalCaps:8,worldMemory:[],euroMondiale:null,nationsCupQueue:null,...o});
  const tipo=(r)=>!r||!r.patch?null:r.patch.euroMondiale?r.patch.euroMondiale.type:r.patch.nationsCupQueue?'Coppa delle Nazioni':'?';
  /* [giro 723 · PO-961] il torneo della stagione si legge dove nasce: Europeo/Mondiale alle soste (W.8), Coppa delle Nazioni in estate (W.38) */
  const npt0=npt; const npt723=(pp)=>{const a=npt0({...pp,week:8});return a&&a.patch?a:npt0({...pp,week:38});};
  const righe={}, gaps={};
  for(const nat of ['Italia','Brasile']){
    const seq=[]; for(let s=1;s<=40;s++){const t=tipo(npt723(base({season:s,nation:nat})));seq.push(t);
      F(t===cal(s,nat), `${nat} S${s}: trigger ${t} ma calendario ${cal(s,nat)}`);}
    righe[nat]=seq.map((t,i)=>`${i+1}:${t?(t==='Mondiale'?'M':t==='Europeo'?'E':'C'):'-'}`).join(' ');
    const at=(k)=>seq.map((t,i)=>t===k?i+1:null).filter(x=>x!=null);
    const gap=(a)=>a.slice(1).map((x,i)=>x-a[i]);
    const gm=gap(at('Mondiale')), ge=gap(at('Europeo'));
    gaps[nat]={mondiali:at('Mondiale').length,gapMondiale:[...new Set(gm)],europei:at('Europeo').length,gapEuropeo:[...new Set(ge)]};
    F(at('Mondiale').length>=10&&gm.every(g=>g===4), `${nat}: Mondiale non ogni 4 stagioni (intervalli ${[...new Set(gm)]}, ${at('Mondiale').length} in 40)`);
    if(nat==='Italia'){
      F(at('Europeo').length>=10&&ge.every(g=>g===4), `Italia: Europeo non ogni 4 stagioni (intervalli ${[...new Set(ge)]})`);
      F(at('Europeo').every(s=>at('Mondiale').every(m=>Math.abs(s-m)%4===2)), `Italia: Europeo non sfalsato di 2 dal Mondiale`);
    } else F(at('Europeo').length===0, `Brasile: gioca l'Europeo`);
  }
  // salvataggi vecchi: un torneo in corso blocca l'altro
  F(npt723(base({season:6,nationsCupQueue:{active:true,done:false}}))===null, `S6 con Coppa Nazioni in corso: parte un altro torneo`);
  F(npt723(base({season:5,euroMondiale:{active:true,done:false}}))===null, `S5 con Europeo/Mondiale in corso: parte la Coppa Nazioni`);
  F(npt723(base({season:8,worldMemory:[{type:'euro_mondiale',season:8}]}))===null, `S8 Mondiale gia' giocato: riparte`);
  return { fails, righe, gaps };
});
console.log(`=== MONDIALE-706 (${ROSSO?'braccio ROSSO, __CPM_NO_G706':'braccio verde'}) ===`);
for(const k of Object.keys(R.righe||{})) console.log(`${k}: ${R.righe[k]}`);
console.log('intervalli:', JSON.stringify(R.gaps));
console.log(`pageerror: ${pageErrs.length}`); pageErrs.slice(0,5).forEach(e=>console.log('  PAGEERR', e));
R.fails.slice(0,12).forEach(f=>console.log('  ✗ '+f));
const rosso = R.fails.length>0 || pageErrs.length>0;
await browser.close(); srv.close();
if(ROSSO){ console.log(rosso?`✅ braccio rosso: la regola di prima e' respinta (${R.fails.length} violazioni)`:'❌ braccio rosso VERDE: il guardiano non vede la regola di prima'); process.exit(rosso?0:1); }
console.log(rosso?`❌ ${R.fails.length} violazioni`:'✅ Mondiale ogni 4 stagioni, Europeo ogni 4 sfalsato di 2, un torneo per stagione');
process.exit(rosso?1:0);
