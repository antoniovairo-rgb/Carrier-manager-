#!/usr/bin/env node
/* [giro 841 · PO-841] MISURA (non guardiano): quanto in fretta sale la popolarita' nella carriera simulata.
   Gioca N stagioni sugli handler veri (__CPM_CAREER, come career-sim-test) per un profilo e stampa JSON:
   popolarita' a ogni rollover, a meta' stagione, e le settimane in cui salta di piu'.
   Uso: PROFILO=scarso|medio|forte STAGIONI=6 node misura-popolarita-841.mjs */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const PROFILI = {
  scarso: { ovr: 58, s: 58, club: { id: 'b11', n: 'SV Kleinstadt', a: 'KLE', p: 52, c: '#16a34a', c2: '#111111', nat: '🇩🇪', lg: 'Deutsche Liga' } },
  medio:  { ovr: 70, s: 70, club: { id: 'b04', n: 'FC Werkstadt', a: 'WRK', p: 74, c: '#dc2626', c2: '#111111', nat: '🇩🇪', lg: 'Deutsche Liga' } },
  forte:  { ovr: 82, s: 82, club: { id: 'b01', n: 'FC Grossstadt', a: 'GRO', p: 90, c: '#2563eb', c2: '#ffffff', nat: '🇩🇪', lg: 'Deutsche Liga' } },
};
const nome = process.env.PROFILO || 'medio'; const P = PROFILI[nome];
const N = +(process.env.STAGIONI || 6);
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 900, height: 900 } });
await installCdnRoutes(page);
const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 160)));
await page.addInitScript((P) => {
  window.__CPM_GLB = false;
  const v = P.s;
  const save = { phase: 'career', player: { name: 'Misura Pop', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 1, week: 1, age: 19, ovr: P.ovr, tutorialDone: true, club: P.club,
    stats: { 'velocità': v, tecnica: v, fisico: v, 'mentalità': v, tiro: v, passaggio: v, dribbling: v, posizionamento: v },
    form: 70, morale: 72, fatigue: 10, contract: { duration: 3, wage: 6000, expiresAtSeason: 4 } } };
  localStorage.setItem('cpm-v3', JSON.stringify(save));
}, P);
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 30000 });
await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, { timeout: 40000 });
await sleep(1500);
try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, { timeout: 20000 });
await sleep(1200);
const serie = []; const salti = []; let prevPop = null; let done = 0, iter = 0, stuck = 0, prev = null;
while (iter++ < 1500 && done < N) {
  const r = await page.evaluate(() => { const C = window.__CPM_CAREER; const res = C.step(); C.dismiss(); return { res, st: C.get() }; });
  const { res, st } = r;
  if (st.popularity != null) {
    if (prevPop != null && st.popularity - prevPop >= 5) salti.push({ s: st.season, w: st.week, d: st.popularity - prevPop, log: (st.logTop || [])[0] });
    prevPop = st.popularity;
    serie.push({ s: st.season, w: st.week, pop: st.popularity, ovr: st.ovr });
  }
  if (res === 'seasonEnd') {
    done++;
    const ok = await page.evaluate(() => window.__CPM_CAREER.startNewSeason());
    await sleep(700); await page.evaluate(() => window.__CPM_CAREER.dismiss()); prev = null; continue;
  }
  if (res && res.startsWith('blocked:')) { await page.evaluate(() => window.__CPM_CAREER.clearTournaments()); continue; }
  if (res && res.startsWith('error:')) { console.error('errore', res); break; }
  if (prev && prev.season === st.season && prev.week === st.week && prev.lived === st.lived) { if (++stuck > 8) { console.error('blocco', st.season, st.week); break; } } else stuck = 0;
  prev = st; await sleep(100);
}
const fine = {}; // pop a fine di ogni stagione + a W19
for (const x of serie) { fine[x.s] = fine[x.s] || {}; fine[x.s].fine = x.pop; fine[x.s].ovr = x.ovr; if (x.w <= 19) fine[x.s].meta = x.pop; }
console.log(JSON.stringify({ profilo: nome, stagioniGiocate: done, pageerrors: errors.length, perStagione: fine, saltiMaggiori: salti.sort((a, b) => b.d - a.d).slice(0, 12), nSalti5: salti.length }));
await browser.close(); srv.close(); process.exit(0);
