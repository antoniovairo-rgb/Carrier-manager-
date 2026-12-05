#!/usr/bin/env node
/* [giro 649 PO-813] SONDA (non guardiano): quante «carriere tipo» ottengono il momento «Il Predestinato», prima e dopo.
   Ogni carriera gira sugli handler VERI (__CPM_CAREER.step, come career-sim-test) per CPM_STAGIONI stagioni da pro a 18 anni;
   a ogni settimana la regola di prima e quella nuova (__CPM_PRED649) si valutano sullo STESSO eroe, cosi' il confronto non
   dipende dal sorteggio. Una carriera «lo ottiene» se ha almeno una settimana idonea; la probabilita' che scatti davvero e'
   1-(1-0,09)^settimane idonee (prob del momento). Uso: node misura-649.mjs  [CPM_STAGIONI=3] [CPM_TIPI=A,B]. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const STAGIONI = +(process.env.CPM_STAGIONI || 3);
const st = v => ({ 'velocità': v, tecnica: v, fisico: v, 'mentalità': v, tiro: v, passaggio: v, dribbling: v, posizionamento: v });
const TIPI = {
  A: { nome: 'Gregario', ovr: 63, pop: 15, trust: 50 },
  B: { nome: 'Promessa in rotazione', ovr: 68, pop: 20, trust: 58 },
  C: { nome: 'Talento', ovr: 72, pop: 25, trust: 62 },
  D: { nome: 'Fenomeno', ovr: 76, pop: 35, trust: 70 },
};
const SCELTI = (process.env.CPM_TIPI || 'A,B,C,D').split(',').filter(k => TIPI[k]);
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
async function carriera(k) {
  const t = TIPI[k];
  const page = await browser.newPage({ viewport: { width: 900, height: 900 } });
  await installCdnRoutes(page);
  const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 160)));
  await page.addInitScript((t) => {
    window.__CPM_GLB = false; window.__CPM_SIM_NAT = 1;
    const save = { phase: 'career', player: { name: 'Sonda ' + t.nome, nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 2, week: 1, age: 18, ovr: t.ovr, tutorialDone: true,
      popularity: t.pop, coachTrust: t.trust,
      club: { id: 'b04', n: 'FC Werkstadt', a: 'WRK', p: 74, c: '#dc2626', c2: '#111111', nat: '🇩🇪', lg: 'Deutsche Liga' },
      stats: t.st, form: 70, morale: 72, fatigue: 10, contract: { duration: 4, wage: 6000, expiresAtSeason: 6 } } };
    localStorage.setItem('cpm-v3', JSON.stringify(save));
  }, { ...t, st: st(t.ovr) });
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, { timeout: 60000 });
  await sleep(1500);
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER && !!window.__CPM_PRED649, { timeout: 30000 });
  await sleep(1000);
  let fatte = 0, iter = 0, settV = 0, settN = 0, settT = 0, settP = 0, ultimaChiave = '', maxPop = 0, maxOvr = 0, eta = 0;
  const visti = new Set(); let primoV = null, primoN = null;
  while (iter++ < 200 * STAGIONI && fatte < STAGIONI) {
    const r = await page.evaluate(() => {
      const C = window.__CPM_CAREER; const p = C.snapshot();
      const q = window.__CPM_PRED649(p);
      const res = C.step(); C.dismiss();
      return { res, q, s: p.season, w: p.week, pop: p.popularity || 0, ovr: p.ovr || 0, age: p.age || 0 };
    });
    const chiave = r.s + ':' + r.w;
    if (chiave !== ultimaChiave && !visti.has(chiave)) { visti.add(chiave); if (r.q.vecchio) { settV++; if (!primoV) primoV = `S${r.s}W${r.w} pop ${r.pop} ${r.q.tit ? 'rend.tit' : 'no rend.tit'}`; } if (r.q.nuovo && !primoN) primoN = `S${r.s}W${r.w} pop ${r.pop}`; if (r.q.nuovo) settN++; if (r.q.tit) settT++; if (r.q.pop >= 40) settP++; }
    ultimaChiave = chiave; maxPop = Math.max(maxPop, r.pop); maxOvr = Math.max(maxOvr, r.ovr); eta = r.age;
    if (r.res === 'seasonEnd') { await page.evaluate(() => window.__CPM_CAREER.startNewSeason()); fatte++; await sleep(700); await page.evaluate(() => window.__CPM_CAREER.dismiss()); continue; }
    if (r.res && r.res.startsWith('blocked:')) { await page.evaluate(() => window.__CPM_CAREER.clearTournaments()); continue; }
    if (r.res && r.res.startsWith('error:')) { errors.push(r.res); break; }
  }
  await page.close();
  const p = n => Math.round((1 - Math.pow(0.91, n)) * 100);
  return { k, nome: t.nome, fatte, sett: visti.size, settV, settN, pV: p(settV), pN: p(settN), maxPop, maxOvr, eta, settT, settP, primoV, primoN, err: errors.length };
}
const out = await Promise.all(SCELTI.map(carriera));
console.log(`══ MISURA 649 · «Il Predestinato» su ${SCELTI.length} carriere tipo, ${STAGIONI} stagioni da pro dai 18 anni ══`);
for (const o of out) console.log(`  ${o.k} ${o.nome.padEnd(22)} stagioni ${o.fatte} · settimane ${o.sett} · OVR max ${o.maxOvr} · pop max ${o.maxPop} · eta' fine ${o.eta} | idonee prima ${o.settV} (scatta ${o.pV}%) · dopo ${o.settN} (scatta ${o.pN}%) | sett. con rendimento da titolare ${o.settT} · con pop>=40 ${o.settP}${o.err ? ' · errori ' + o.err : ''}\n      prima idonea: prima ${o.primoV || '—'} · dopo ${o.primoN || '—'}`);
const cV = out.filter(o => o.settV > 0).length, cN = out.filter(o => o.settN > 0).length;
console.log(`  carriere con almeno una settimana idonea: prima ${cV}/${out.length} · dopo ${cN}/${out.length}`);
await browser.close(); srv.close();
