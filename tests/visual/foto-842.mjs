#!/usr/bin/env node
/* [giro 842 PO-845, copia di foto-650] foto prima/dopo del pallone che arriva addosso all'eroe (sonda, non guardiano): scena difensiva forzata, corpi accesi, fermo al primo fotogramma
   col piede dell'eroe entro 0,7 u dal pallone durante la clip di contrasto; con e senza __CPM_NO_G650. Uso: node foto-650.mjs <gi> <esito> <uscita-dir> */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from './lib/harness.mjs';
const gi = +(process.argv[2] || 132), es = process.argv[3] || 'success', out = process.argv[4] || 'out';
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
for (const [nome, fl] of [['prima', '__CPM_NO_G842'], ['dopo', '']]) {
  const ctx = await b.newContext({ viewport: { width: 1062, height: 549 }, deviceScaleFactor: 2 }); const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript((fl) => { window.__CPM_GLB = true; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; if (fl) window[fl] = 1; }, fl);
  await openMatch(page, port, { name: 'Foto842' }); await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  await forceSituation(page, gi, { settle: 900, choose: true }); await sleep(1200);
  await page.evaluate(() => { window.__CPM_F650 = null; const L = () => { const s = window.__CPM_TERGO650 && window.__CPM_TERGO650(); if (s && s.fase === 'hl_result' && s.def && s.hx != null && s.bx != null && Math.hypot(s.bx - s.hx, s.bz - s.hz) <= 0.45) { window.__CPM_FROZEN = true; window.__CPM_F650 = s; return; } requestAnimationFrame(L); }; requestAnimationFrame(L); });
  await page.evaluate((e) => { window.__CPM_FORCE_OUTCOME = e; window.__CPM_RESOLVE(0); }, es);
  await page.waitForFunction(() => !!window.__CPM_F650, null, { timeout: 15000 }).catch(() => {}); await sleep(400);
  const s = await page.evaluate(() => window.__CPM_F650); console.log(nome, JSON.stringify(s));
  await page.screenshot({ path: `${out}/842-${nome}-gi${gi}-${es}.png` }); await ctx.close(); }
await b.close(); srv.close(); process.exit(0);
