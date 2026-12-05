#!/usr/bin/env node
/* SONDA FOTO giro 644 (PO-828): fotogramma del gol subito nel momento in cui il tiro passa accanto all'eroe (primo fotogramma dopo il
   punto piu' vicino in pianta), corpi accesi, prima (__CPM_NO_G644) e dopo: sul gol subito senza consegna il tiro passa fra le gambe o di fianco. Uso: node foto-629.mjs [cartella] · CPM_SCENE=45,132 */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from './lib/harness.mjs';
const OUT = process.argv[2] || 'out/foto-644'; import fs from 'fs'; fs.mkdirSync(OUT, { recursive: true });
const SCENE = (process.env.CPM_SCENE || '33').split(',').map(Number);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const file = [];
for (const [nome, fl] of [['prima', '__CPM_NO_G644'], ['dopo', '']]) {
  const ctx = await b.newContext({ viewport: { width: 1062, height: 549 }, deviceScaleFactor: 2 }); const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript((fl) => { window.__CPM_GLB = true; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; if (fl) window[fl] = 1; }, fl);
  await openMatch(page, port, { name: 'Foto644' }); await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  for (const gi of SCENE) {
    const k = await page.evaluate((gi) => (SITUATIONS[gi].actions || []).findIndex(a => a.defGesto === 'lunge'), gi);
    await page.evaluate(() => { window.__CPM_FROZEN = false; window.__CPM_F629 = null; });
    await forceSituation(page, gi, { settle: 900, choose: true }); await sleep(1500);
    await page.evaluate(() => { const st = { min: 1e9, fatto: false }; const L = () => { try { const s = window.__CPM_SCIV381 && window.__CPM_SCIV381();
        if (s && s.corpi && String(s.fase || '').indexOf('hl_result') === 0) for (const c of s.corpi) if (c.eroe && /allungo582/.test(c.clip) && c.w >= 0.5 && c.bx != null) {
          const d = Math.hypot(c.bx - c.rx, c.bz - c.rz); if (d < st.min) st.min = d; else if (st.min < 2.5 && d > st.min + 0.05) { window.__CPM_FROZEN = true; window.__CPM_F629 = { u: c.t, d: +d.toFixed(2), min: +st.min.toFixed(2) }; st.fatto = true; } }
      } catch (e) {} if (!st.fatto) requestAnimationFrame(L); }; requestAnimationFrame(L); });
    await page.evaluate(([k]) => { window.__CPM_FORCE_OUTCOME = 'fail'; window.__CPM_RESOLVE(k); }, [k]);
    await page.waitForFunction(() => !!window.__CPM_F629, null, { timeout: 15000 }).catch(() => {});
    const m = await page.evaluate(() => window.__CPM_F629); await sleep(400);
    const p = `${OUT}/644-${nome}-gi${gi}.png`; await page.screenshot({ path: p }); file.push(p); console.log(nome, 'gi' + gi, JSON.stringify(m));
    await page.evaluate(() => { window.__CPM_FROZEN = false; }); await sleep(3000);
  }
  await ctx.close();
}
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
