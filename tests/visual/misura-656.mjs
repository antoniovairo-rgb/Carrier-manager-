#!/usr/bin/env node
/* [giro 656] sonda: ritorno della camera alla regia a fine esultanza corale (gol decisivo forzato, corpi accesi, 412x600).
   Testimone __CPM_G656W. Stampa per fotogramma attorno alla fine dell'esultanza: salto d'angolo, d'apertura, di posizione. */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
const ROSSO = !!process.env.CPM_ROSSO; const CASI = (process.env.CPM_PICKS || 'run_to_crowd,badge_tap').split(',');
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const page = await b.newPage({ viewport: { width: 412, height: 600 } }); await installCdnRoutes(page);
await page.addInitScript(([r]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_TOD = 'day'; window.__CPM_G637W = {}; window.__CPM_G651W = {}; window.__CPM_G656W = {}; if (r) window.__CPM_NO_G656 = 1; if (window.name === 'x') {} if (window.__X96) {} }, [ROSSO]);
if (process.env.CPM_NO651) await page.addInitScript(() => { window.__CPM_NO_G651 = 1; });
if (process.env.CPM_X96OFF) await page.addInitScript(() => { window.__CPM_X96OFF = 1; });
await openMatch(page, port, { name: 'Esulta656' }); await sleep(1400);
await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 60000 }).catch(() => {});
const gi = await page.evaluate(() => { const S = window.__CPM_SITS || []; for (let i = 0; i < S.length; i++) { const s = S[i]; if (s && s.actions && s.actions[0] && s.actions[0].rew === 'goal' && !s.def) return i; } return -1; });
await page.evaluate(() => { const g = window.goalContext; window.goalContext = c => { const r = g(c); return r && r.tier !== 'OWN_GOAL' ? { ...r, heat: 3, tier: 'MATCH_WINNER' } : r; };
  const o = window.pickCelebration; window.pickCelebration = (c, opt) => { const id = window.__G651_PICK; return (id && (window.CELEBRATIONS || []).find(y => y.id === id)) || o(c, opt); }; });
for (const pick of CASI) {
  await page.evaluate(([g, p]) => { window.__CPM_G651W = {}; window.__CPM_G656W = {}; window.__G651_PICK = p; window.__CPM_CELEB = null; window.__CPM_CELDONE84 = 0; window.__CPM_FORCED_MODE = true; window.__CPM_FORCE_SIT(g, true); }, [gi, pick]);
  await sleep(700); await page.evaluate(() => { window.__CPM_FORCE_OUTCOME = 'success'; try { window.__CPM_RESOLVE(0); } catch (e) {} });
  const t0 = Date.now(); let tf = null;
  while (Date.now() - t0 < 240000) { const st = await page.evaluate(() => { const e = window.__CPM_G656W.e; const f = e && e.f; const l = f && f[f.length - 1]; return { fine: window.__CPM_CELDONE84 === 1, t: l ? l[0] : 0, tc: f ? (f.filter(x => x[1]).pop() || [0])[0] : 0 }; });
    if (st.fine && tf == null) tf = st.tc; if (tf != null && st.t > tf + 3) break; await sleep(100); }
  const F = await page.evaluate(() => window.__CPM_G656W.e ? window.__CPM_G656W.e.f : []);
  const iEnd = F.findIndex((x, i) => i > 0 && !x[1] && F[i - 1][1]);
  console.log(`\n${pick} fotogrammi ${F.length} fine esultanza al fotogramma ${iEnd} (t ${iEnd >= 0 ? F[iEnd][0] : '-'})`);
  const C = F.filter(x => x[1]); const t0c = C.length ? C[0][0] : 0; const C2 = C.filter(x => x[0] - t0c > 1.2);
  console.log(`  coperto 3D (>=2 punti su 5) ${(C2.filter(x => x[13] >= 0.4).length / Math.max(1, C2.length)).toFixed(3)} · qualche punto ${(C2.filter(x => x[13] > 0).length / Math.max(1, C2.length)).toFixed(3)} · media ${(C2.reduce((a, x) => a + x[13], 0) / Math.max(1, C2.length)).toFixed(3)} su ${C2.length}`);
  console.log(`  in pianta (0,6 u, tutti) ${(C2.filter(x => x[15]).length / Math.max(1, C2.length)).toFixed(3)}`);
  if (process.env.CPM_DUMP) console.log(JSON.stringify(C2.filter((x,i)=>i%5===0).map(x=>[x[13],x[14],x[4],x[5],x[6]])));
  if (process.env.CPM_SOLO_OCC) continue;
  for (let i = Math.max(1, iEnd - 6); i < Math.min(F.length, iEnd + 40); i++) { const a = F[i - 1], c = F[i]; const dot = a[7] * c[7] + a[8] * c[8] + a[9] * c[9]; const ang = Math.acos(Math.min(1, dot)) * 180 / Math.PI;
    console.log(`  t ${c[0].toFixed(2)} dt ${(c[0] - a[0]).toFixed(3)} cel ${c[1]} on ${c[2]} w ${c[3]} ang ${ang.toFixed(2)}° fov ${a[10]}→${c[10]} pos ${Math.hypot(c[4] - a[4], c[5] - a[5], c[6] - a[6]).toFixed(2)} res ${c[11]} cut ${c[12]}`); }
}
await Promise.race([b.close(), sleep(5000)]); srv.close();
