/* [giro 581] sonda: sezioni della gamba del corpo CGTrader (mister del ritiro), nello spazio del file */
import { startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { apriRitiro, attendiPronta } from './misura-489.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const srv = await startServer(); const b = await launchBrowser();
const { ctx, page } = await apriRitiro(b, srv.address().port, { __CPM_GLB: true, __CPM_TOD: 'day', __CPM_R518_FORZA: ['mister'] }, { viewport: { width: 412, height: 838 } });
await attendiPronta(page); await page.waitForFunction(() => window.__CPM_R481_DBG && window.__CPM_R481_DBG.uomini.length, null, { timeout: 60000 }); await sleep(2000);
const r = await page.evaluate(() => { const D = window.__CPM_R481_DBG; const u = D.uomini.find(x => x.o && x.o.ruolo === 'mister'); const out = [];
  u.av.traverse(o => { if (!o.isMesh) return; const mats = Array.isArray(o.material) ? o.material : [o.material]; const g = o.geometry; const P = g.attributes.position;
    const e = { mesh: o.name, mats: mats.map(m => m && m.name), skinned: !!o.isSkinnedMesh, n: P.count, groups: g.groups.length };
    if (mats.some(m => m && /^HyperLeg|HyperShorts|HyperBoots|HyperSocks/.test(m.name))) { let x0 = 9, x1 = -9; const bins = {}; for (let i = 0; i < P.count; i++) { const y = P.getY(i), x = P.getX(i), z = P.getZ(i); const k = Math.floor(y / 0.04); (bins[k] = bins[k] || []).push([x, z]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
      e.x = [x0, x1].map(v => +v.toFixed(3)); e.sez = Object.keys(bins).sort((a, b) => a - b).map(k => { const a = bins[k]; const cx = a.reduce((s, p) => s + p[0], 0) / a.length, cz = a.reduce((s, p) => s + p[1], 0) / a.length; let rm = 0, rx = 0; a.forEach(p => { const d = Math.hypot(p[0] - cx, p[1] - cz); rm += d; rx = Math.max(rx, d); }); return [+(k * 0.04).toFixed(2), a.length, +cx.toFixed(3), +cz.toFixed(3), +(rm / a.length).toFixed(3), +rx.toFixed(3)]; }); }
    out.push(e); }); return out; });
console.log(JSON.stringify(r, null, 0).replace(/\},\{/g, '},\n{'));
await ctx.close(); await b.close(); srv.close();
