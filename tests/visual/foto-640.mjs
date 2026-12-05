#!/usr/bin/env node
/* SONDA FOTO giro 640 (PO-807): una scena forzata (CPM_SCENE, default 47) con passaggio intercettato, corpi accesi, nei due bracci
   (prima = rosso __CPM_NO_G640 · dopo = verde). Appena il passaggio perso arma l'esito (__CPM_INT640) fotografa a CPM_DOPO ms
   (default 250,700,1200). Uscita: CPM_OUT (cartella), file <braccio>-<ms>.png. */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from './lib/harness.mjs';
import fs from 'fs';
const GI = +(process.env.CPM_SCENE || 47), OUT = process.env.CPM_OUT || '/tmp/foto640', DOPO = (process.env.CPM_DOPO || '250,700,1200').split(',').map(Number);
fs.mkdirSync(OUT, { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
for (const braccio of ['prima', 'dopo']) {
  const ctx = await b.newContext({ viewport: { width: 1062, height: 549 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript((r) => { window.__CPM_GLB = true; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_INT640 = []; if (r) window.__CPM_NO_G640 = 1; }, braccio === 'prima');
  await openMatch(page, port, { name: 'Foto640' });
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  await forceSituation(page, GI, { settle: 900, choose: true }); await sleep(1500);
  await page.evaluate(() => { window.__CPM_INT640 = []; window.__CPM_FORCE_OUTCOME = 'fail'; window.__CPM_RESOLVE(0); });
  await page.waitForFunction(() => (window.__CPM_INT640 || []).length > 0, null, { timeout: 20000 }).catch(() => {});
  const t0 = Date.now();
  for (const ms of DOPO) { const w = ms - (Date.now() - t0); if (w > 0) await sleep(w); await page.screenshot({ path: `${OUT}/${braccio}-${ms}.png` }); }
  const w = await page.evaluate(() => (window.__CPM_INT640 || []).map(({ m, ...x }) => x)); console.log(braccio, JSON.stringify(w));
  await ctx.close();
}
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
