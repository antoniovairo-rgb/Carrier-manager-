#!/usr/bin/env node
/* SONDA giro 674 (PO-670): gi54 difensiva, chi e' il portatore che il 3D aggancia e perche' va avanti e indietro.
   Un caso = una pagina nuova, GLB acceso, __CPM_PRESENT=1, gi54 forzata, campione per fotogramma col tempo di scena.
   Stampa per caso: portatore piu' vicino, quota, inversioni, e (CPM_TRACCIA=1) per fotogramma: i corpi entro 3,5 u, k286, tk, tc.
     CPM_NOMI=ProvaHv,ProvaHv  CPM_GI=54  CPM_ROSSO=1  CPM_SEC=4 */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
const NOMI = (process.env.CPM_NOMI || 'ProvaHv,ProvaHv,ProvaHv,ProvaHv').split(','), GI = +(process.env.CPM_GI || 54), SEC = +(process.env.CPM_SEC || 4);
const srv = await startServer(), port = srv.address().port, b = await launchBrowser();
for (const nome of NOMI) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
  await page.addInitScript(r => { window.__CPM_PRESENT = 1; if (r) window.__CPM_NO_G286 = 1; window.__CPM_G286W = [];
    window.__R = []; const giro = () => { try { if (window.__R_ON && window.__CPM_OWN && window.__CPM_PHASE) { const ph = window.__CPM_PHASE(); if (/^hl_/.test(ph || '')) { const o = window.__CPM_OWN(); if (o) { const near = []; for (let i = 0; i < 23; i++) { const q = window.__CPM_PLPOS(i); if (q) { const d = Math.hypot(q.mx - o.x, (q.my - o.y) * 0.68); if (d < 3.5) near.push([i, +d.toFixed(2), q.mx, q.my, q.tx, q.ty]); } } const ws = window.__CPM_WS ? window.__CPM_WS() : null; window.__R.push({ t: performance.now(), lx: ws && ws.lx, ly: ws && ws.ly, st: window.__CPM_SCENET || 0, ph, bx: o.x, by: o.y, i: o.i, d: o.d, near, w: window.__CPM_G286W.splice(0), q: [15,16,17,18,19].map(i => { const q = window.__CPM_PLPOS(i); return q ? [q.mx, q.my] : null; }) }); } } } } catch (_e) {} requestAnimationFrame(giro); }; requestAnimationFrame(giro); }, !!process.env.CPM_ROSSO);
  await openMatch(page, port, { name: nome }); await sleep(600);
  const t9 = Date.now(); while (Date.now() - t9 < 60000) { if (await page.evaluate(() => window.__CPM_GLB_READY === true)) break; await sleep(400); }
  await page.evaluate(g => { window.__CPM_FROZEN = false; window.__R = []; window.__R_ON = 1; return window.__CPM_FORCE_SIT(g, false); }, GI);
  const t0 = Date.now(); while (Date.now() - t0 < 240000) { await sleep(400); const s = await page.evaluate(() => { const R = window.__R; return R.length ? [R[0].st, R[R.length - 1].st, R[R.length - 1].ph] : null; }); if (s && s[1] - s[0] >= SEC + 0.6) break; if (s && !/^hl_(intro|move|choose)$/.test(s[2])) break; }
  const R = await page.evaluate(() => { window.__R_ON = 0; return window.__R; }); await page.close();
  const st0 = R.length ? R[0].st : 0; const cnt = {}; for (const f of R) if (f.st - st0 >= 0.6) for (const n of f.near) cnt[n[0]] = (cnt[n[0]] || 0) + 1;
  const lx0 = R.length ? R[0].lx + ',' + R[0].ly : ''; const salti = []; for (let i = 1; i < R.length; i++) if (Math.hypot(R[i].lx - R[i-1].lx, R[i].ly - R[i-1].ly) > 2) salti.push(`st ${(R[i].st - st0).toFixed(2)} t ${((R[i].t - R[0].t) / 1000).toFixed(2)}s (${R[i-1].lx},${R[i-1].ly})→(${R[i].lx},${R[i].ly})`); console.log(`  [pallone logico] ${lx0} cambi: ${salti.join(' | ')}`);
  console.log(`${nome}: ${R.length} fotogrammi, fasi ${[...new Set(R.map(f => f.ph))].join('+')}, vicini (dopo 0,6 s) ${JSON.stringify(cnt)}`);
  if (process.env.CPM_TRACCIA) for (const f of R) console.log(`  ${(f.st - st0).toFixed(2)} t${((f.t - R[0].t)/1000).toFixed(2)} ${f.ph} L(${f.lx};${f.ly}) q=${JSON.stringify(f.q)} pallone(${f.bx};${f.by}) own=${f.i}@${f.d} near=${JSON.stringify(f.near)} w=${JSON.stringify(f.w.filter(x => f.near.some(n => n[0] === x.i)).map(x => [x.i, x.k, x.tk, x.tc]))}`);
}
await b.close(); srv.close();
