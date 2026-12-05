#!/usr/bin/env node
/* [giro 637] Sonda fotografica (non guardiano): stesso gol decisivo forzato (eroe batte lo stemma, intensita' 3), corpi accesi, vista
   telefono. Un fotogramma per secondo di SCENA d'esultanza (testimone __CPM_G637W.e.t), braccio verde e rosso __CPM_NO_G637.
   Uscita: out/foto-637/{verde,rosso}-<i>.png */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
import fs from 'node:fs';
const OUT = 'out/foto-637'; fs.mkdirSync(OUT, { recursive: true });
const PICK = process.env.CPM_PICK || 'badge_tap';
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
for (const rosso of [false, true]) {
  const page = await b.newPage({ viewport: { width: 412, height: 600 } }); await installCdnRoutes(page);
  await page.addInitScript(r => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_G637W = {}; window.__CPM_TOD = 'day'; if (r) window.__CPM_NO_G637 = 1; }, rosso);
  await openMatch(page, port, { name: 'Foto637' }); await sleep(1400);
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 60000 }).catch(() => {});
  const gi = await page.evaluate(() => { const S = window.__CPM_SITS || []; for (let i = 0; i < S.length; i++) { const s = S[i]; if (s && s.actions && s.actions[0] && s.actions[0].rew === 'goal' && !s.def) return i; } return 0; });
  await page.evaluate((p) => { const g = window.goalContext; window.goalContext = c => { const r = g(c); return r && r.tier !== 'OWN_GOAL' ? { ...r, heat: 3, tier: 'MATCH_WINNER' } : r; };
    const o = window.pickCelebration; window.pickCelebration = (c, opt) => (window.CELEBRATIONS || []).find(y => y.id === p) || o(c, opt); }, PICK);
  await page.evaluate(g => { window.__CPM_CELDONE84 = 0; window.__CPM_FORCED_MODE = true; window.__CPM_FORCE_SIT(g, true); }, gi);
  await sleep(700);
  await page.evaluate(() => { window.__CPM_FORCE_OUTCOME = 'success'; try { window.__CPM_RESOLVE(0); } catch (e) {} });
  let i = 0; const t0 = Date.now();
  while (Date.now() - t0 < 200000) {
    const st = await page.evaluate(() => ({ t: window.__CPM_G637W && window.__CPM_G637W.e ? window.__CPM_G637W.e.t : -1, fine: window.__CPM_CELDONE84 === 1 }));
    if (st.t >= i + 0.5) { await page.screenshot({ path: `${OUT}/${rosso ? 'rosso' : 'verde'}-${i}.png` }); console.log(rosso ? 'rosso' : 'verde', i, st.t.toFixed(2)); i++; }
    if (st.fine) break; await sleep(60);
  }
  await page.close();
}
await Promise.race([b.close(), sleep(5000)]); srv.close();
