#!/usr/bin/env node
/* SONDA FOTO giro 598 (PO-769): una scena forzata (CPM_SCENE, default 111, esito CPM_ESITO default fail), corpi accesi, teatro acceso, nei
   due bracci (verde · rosso __CPM_NO_G598). Durante l'esito fotografa la pagina a raffica e tiene la foto in cui il piede dell'avversario in
   scivolata e' piu' vicino al pallone (testimone __CPM_SCIV381), con la distanza scritta nel nome. Uscita: CPM_OUT (cartella). */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from './lib/harness.mjs';
import fs from 'fs';
const GI = +(process.env.CPM_SCENE || 111), ES = process.env.CPM_ESITO || 'fail', OUT = process.env.CPM_OUT || '/tmp/foto598';
fs.mkdirSync(OUT, { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
for (const braccio of ['rosso', 'verde']) {
  const ctx = await b.newContext({ viewport: { width: 1062, height: 549 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript((r) => { window.__CPM_GLB = true; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; if (r) window.__CPM_NO_G598 = 1; }, braccio === 'rosso');
  await openMatch(page, port, { name: 'Foto598' });
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  await forceSituation(page, GI, { settle: 900, choose: true }); await sleep(1500);
  await page.evaluate((e) => { window.__CPM_FORCE_OUTCOME = e; window.__CPM_RESOLVE(0); }, ES);
  let best = null; const t0 = Date.now();
  while (Date.now() - t0 < 7000) {
    const pp = await page.evaluate(() => { try { const s = window.__CPM_SCIV381(); let m = null; for (const c of s.corpi || []) if (!c.eroe && !c.gk && /tackle|slide/.test(c.clip) && c.w >= 0.5 && c.piedePalla != null && (m == null || c.piedePalla < m)) m = c.piedePalla; return m; } catch (e) { return null; } });
    if (pp != null && (!best || pp < best.pp)) { const buf = await page.screenshot(); best = { pp, buf }; }
    await sleep(40);
  }
  if (best) { const f = `${OUT}/${braccio === 'rosso' ? 'prima' : 'dopo'}-gi${GI}-${ES}-piede-${best.pp.toFixed(2)}u.png`; fs.writeFileSync(f, best.buf); console.log(braccio, f); } else console.log(braccio, 'nessuna scivolata vista');
  await ctx.close();
}
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
