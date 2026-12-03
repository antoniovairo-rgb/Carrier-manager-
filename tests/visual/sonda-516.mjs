/* sonda giro 516: galà dei premi, foto dei presentatori. Argomenti: flag window da armare (es. __CPM_NO_G508C) */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const flags = process.argv.slice(2).filter(a => a.startsWith('__'));
const out = process.env.OUT || '/tmp/claude-0/-home-user-Carrier-manager-/76f63ccb-49c6-58e4-90ed-bf2b4180e354/scratchpad/gala.png';
const server = await startServer(); const port = server.address().port; const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 }); await installCdnRoutes(ctx);
if (process.env.OLDGLB) { const fs = await import('fs'); await ctx.route(/actor-presenter(-f)?\.glb/, r => r.fulfill({ status: 200, contentType: 'model/gltf-binary', body: fs.readFileSync(process.env.OLDGLB + (/-f\.glb/.test(r.request().url()) ? 'oldf.glb' : 'old.glb')) })); }
const page = await ctx.newPage(); const err = []; page.on('pageerror', e => err.push(String(e).slice(0, 200)));
await page.addInitScript((fl) => { fl.forEach(f => { window[f] = true; });
  const save = { phase: 'career', player: { name: 'Marco Carrasco', nation: 'Italia', avatarId: 3, proStatus: 'pro', season: 11, week: 39, age: 20, ovr: 83,
    club: { id: 'mer', n: 'FC Merseyside', a: 'MER', p: 88, c: '#8e1f33', c2: '#f0b33a', nat: '🏴', lg: 'Premier Division' },
    stats: { 'velocità': 92, tecnica: 93, fisico: 88, 'mentalità': 92, tiro: 94, passaggio: 90, dribbling: 92, posizionamento: 93 }, form: 95, morale: 100, fatigue: 37, popularity: 90, value: 120, bankBalance: 2000000,
    contract: { duration: 3, wage: 120000, expiresAtSeason: 14 } } }; try { localStorage.setItem('cpm-v3', JSON.stringify(save)); } catch (_e) {} }, flags);
await page.goto(`http://127.0.0.1:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 60000 }).catch(() => {});
await sleep(1500); try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (_e) {}
await page.waitForFunction(() => !!(window.__CPM_CAREER && window.__CPM_CAREER.apriGala), null, { timeout: 25000 }).catch(() => {});
await page.evaluate(() => window.__CPM_CAREER.apriGala()); await sleep(2500);
try { await page.getByText('Apri la busta', { exact: false }).first().click({ timeout: 5000 }); } catch (_e) {}
let tes = null; for (let i = 0; i < 60 && !(tes && tes.presentatore && tes.presentatrice); i++) { await sleep(500); tes = await page.evaluate(() => window.__CPM_GALA52 || null); }
await sleep(4000);
const m = await page.evaluate(() => (typeof window.__CPM_PRES516 === 'function') ? window.__CPM_PRES516() : null);
await page.screenshot({ path: out });
console.log(JSON.stringify({ flags, tes, m, actor: await page.evaluate(() => window.__CPM_ACTOR_G || null), err }, null, 0));
await browser.close(); server.close();
