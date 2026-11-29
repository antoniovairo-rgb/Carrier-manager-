#!/usr/bin/env node
/* [giro 469, PO-697] SONDA DI SOLA MISURA dei salti dei piedi a radice ferma (corpi lontani, portiere che ruota).
   GLB acceso, notte, banco (scene forzate come pattinamento-451). Arma window.__CPM_J469 (src/12): per ogni salto di un piede
   oltre 40 cm con la radice ferma registra i 6 fotogrammi prima e i 3 dopo (piede in coordinate del bacino, azioni vive del
   mixer, ultimo aggiornamento del mixer). USO: node misura-469.mjs [gi,gi,...]  · CPM_X469='{"__CPM_NO_G469":1}' flag in piu'. */
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep, __dirname as LIBDIR } from './lib/harness.mjs';
const OUT = path.join(LIBDIR, '..', 'out', 'misura-469'); fs.mkdirSync(OUT, { recursive: true });
const GIS = (process.argv[2] || '0,89').split(',').map(Number);
const X = process.env.CPM_X469 ? JSON.parse(process.env.CPM_X469) : {};
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block' }); await installCdnRoutes(ctx);
const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 140)));
await page.addInitScript(x => { window.__CPM_GLB = true; window.__CPM_REC = true; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_TOD = 'night'; window.__CPM_PIEDI_REC = 1; window.__CPM_PIEDI451 = 1; window.__CPM_J469 = 1; Object.assign(window, x); }, X);
await openMatch(page, port); await page.waitForFunction(() => window.__CPM_GLB_READY === true, null, { timeout: 90000 }).catch(() => {}); await sleep(600);
const scena = () => page.evaluate(() => window.__CPM_SCENET || 0).catch(() => 0);
const attendi = async (ds, cap) => { const s0 = await scena(); const t0 = Date.now(); while (Date.now() - t0 < cap) { if ((await scena()) - s0 >= ds) break; await sleep(120); } };
const tutti = [];
for (const gi of GIS) for (const out of ['success', 'fail']) {
  await page.evaluate(() => { window.__CPM_FORCE_INTRO = 1; window.__CPM_FROZEN = false; window.__CPM_J469R = null; window.__CPM_PIEDI = null; });
  await page.evaluate(g => window.__CPM_FORCE_SIT(g, true), gi); await attendi(1.0, 20000);
  await page.evaluate(o => { window.__CPM_FORCE_OUTCOME = o; }, out); await page.evaluate(() => window.__CPM_RESOLVE(0)).catch(() => {});
  await attendi(4, 60000);
  const r = await page.evaluate(() => ({ J: window.__CPM_J469R, E: window.__CPM_J469E || null, E469: window.__CPM_E469 || null, D469: (window.__CPM_D469||[]).length+":"+JSON.stringify((window.__CPM_D469||[]).slice(0,12)), P469: window.__CPM_P469 || null, fps: window.__CPM_FPS708 || 0 }));
  console.log(`gi${gi} ${out}: salti ${r.J ? r.J.salti.length : '—'} ${r.E || ''} errore469 ${r.E469} presa469 ${JSON.stringify(r.P469)} D ${JSON.stringify(r.D469)}`);
  tutti.push({ gi, out, ...r });
}
fs.writeFileSync(path.join(OUT, 'salti' + (process.env.CPM_TAG ? '-' + process.env.CPM_TAG : '') + '.json'), JSON.stringify(tutti));
console.log('errori pagina', errs.slice(0, 3)); await b.close(); srv.close(); setTimeout(() => process.exit(0), 100);
