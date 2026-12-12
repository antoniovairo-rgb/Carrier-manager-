#!/usr/bin/env node
/* [Voce nuova: salvataggio e ripresa] SONDA di misura (non guardiano): dimensione del salvataggio dopo N stagioni simulate sugli
   handler veri (__CPM_CAREER), tempo di storage.save (parte sincrona = blocco del thread principale), tempo di avvio con auto-ripresa.
   Uso: CPM_STAGIONI=3 node misura-salvataggio.mjs */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const STAG = +(process.env.CPM_STAGIONI || 3);
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 412, height: 915 } });
await installCdnRoutes(page);
const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 160)));
await page.addInitScript(() => {
  window.__CPM_GLB = false;
  if (localStorage.getItem('cpm-v3')) return;
  localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: { name: 'Sim Carriera', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 2, week: 1, age: 20, ovr: 70, tutorialDone: true,
    club: { id: 'b04', n: 'FC Werkstadt', a: 'WRK', p: 74, c: '#dc2626', c2: '#111111', nat: '🇩🇪', lg: 'Deutsche Liga' },
    stats: { 'velocità': 70, tecnica: 69, fisico: 68, 'mentalità': 70, tiro: 72, passaggio: 69, dribbling: 71, posizionamento: 70 },
    form: 70, morale: 72, fatigue: 10, contract: { duration: 3, wage: 6000, expiresAtSeason: 5 } } }));
});
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 30000 });
await page.waitForFunction(() => document.getElementById('root')?.children.length > 0, { timeout: 40000 });
await sleep(1500);
try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, { timeout: 20000 });
await sleep(1200);
const misura = (etichetta) => page.evaluate(async (et) => {
  const raw = localStorage.getItem('cpm-v3') || '';
  const d = JSON.parse(raw); const p = d.player;
  let t0 = performance.now(); const s = JSON.stringify({ phase: 'career', player: p, savedAt: Date.now() }); const tStr = performance.now() - t0;
  t0 = performance.now(); JSON.parse(s); const tPar = performance.now() - t0;
  // tempo sincrono di un save intero (stringify + lettura prev + riserva + scrittura)
  let tSave = null, tSync = null;
  try { const a = performance.now(); const pr = storage.save({ phase: 'career', player: p }, 0); tSync = performance.now() - a; await pr; tSave = performance.now() - a; } catch (e) { tSave = 'err ' + e.message; }
  const grosse = Object.entries(p).map(([k, v]) => [k, JSON.stringify(v === undefined ? null : v).length]).sort((a, b) => b[1] - a[1]).slice(0, 8);
  return { et, saveKB: +(raw.length / 1024).toFixed(1), riservaKB: +(((localStorage.getItem('cpm-v3-riserva') || '').length) / 1024).toFixed(1),
    lsTotKB: +(Object.keys(localStorage).reduce((n, k) => n + k.length + (localStorage.getItem(k) || '').length, 0) / 1024).toFixed(1),
    stringifyMs: +tStr.toFixed(1), parseMs: +tPar.toFixed(1), saveSyncMs: +tSync?.toFixed?.(1), saveTotMs: typeof tSave === 'number' ? +tSave.toFixed(1) : tSave, top: grosse.map(([k, n]) => k + ':' + (n / 1024).toFixed(1) + 'KB').join(' ') };
}, etichetta);
const out = [await misura('avvio')];
let seasons = 0, iter = 0;
while (iter++ < 900 && seasons < STAG) {
  const r = await page.evaluate(() => { const C = window.__CPM_CAREER; const res = C.step(); C.dismiss(); return { res, st: C.get() }; });
  if (r.res === 'seasonEnd') { await page.evaluate(() => window.__CPM_CAREER.startNewSeason()); seasons++; await sleep(900); await page.evaluate(() => window.__CPM_CAREER.dismiss()); out.push(await misura('fine stagione ' + seasons)); continue; }
  if (r.res && r.res.startsWith('blocked:')) await page.evaluate(() => window.__CPM_CAREER.clearTournaments());
}
await sleep(1000);
console.table(out);
// avvio con auto-ripresa (pagina NON test): tempo dal goto al render di carriera
await page.evaluate(() => { localStorage.setItem('cpm-active', '0'); });
const ctx2 = await browser.newContext({ viewport: { width: 412, height: 915 } });
const snap = await page.evaluate(() => ({ v3: localStorage.getItem('cpm-v3'), r: localStorage.getItem('cpm-v3-riserva') }));
const p2 = await ctx2.newPage(); await installCdnRoutes(p2);
await p2.addInitScript((s) => { window.__CPM_GLB = false; if (!localStorage.getItem('cpm-v3')) { localStorage.setItem('cpm-v3', s.v3); localStorage.setItem('cpm-v3-s2', s.v3); localStorage.setItem('cpm-v3-s3', s.v3); localStorage.setItem('cpm-active', '0'); } }, snap);
const tempi = [];
for (let i = 0; i < 3; i++) {
  const t0 = Date.now();
  await p2.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html`, { waitUntil: 'load', timeout: 60000 });
  await p2.waitForFunction(() => !!document.querySelector('[data-cpm-tab],nav,#root > div') && document.getElementById('root')?.children.length > 0, { timeout: 60000 });
  const tRoot = Date.now() - t0;
  // misura il boot logico: tempo della ripresa = marcatore
  const m = await p2.evaluate(() => { const e = performance.getEntriesByType('measure').map(x => x.name + ':' + x.duration.toFixed(0)); return e.join(','); });
  tempi.push({ giro: i, rootMs: tRoot, m });
}
console.table(tempi);
console.log('errori pagina:', errors.length, errors.slice(0, 3));
await browser.close(); srv.close();
