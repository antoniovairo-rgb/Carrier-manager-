#!/usr/bin/env node
/* [giro 497 · PO-715 seguito, risposta PO 30/11 «Si', portale anche alla torre moderna»] SONDA delle torri dei riflettori in PARTITA
   negli stadi che avevano la torre «legacy» (palo + braccio + tre scatole): i template con torri `perimetrali` (comunale, spagnolo).
   Partita vera (openMatch), GLB acceso, ora congelata (__CPM_TOD), camera TV fissa (__CPM_CAM904) che inquadra le torri.
   Misura per braccio:
     torri : quante teste, tipo (testata a volume = BoxGeometry spessa 0,32 con lampade; legacy = scatole 1,5x0,8x2,5), aloni,
             altezza apparente mediana della testata nel quadro
     costo : draw call, triangoli, geometrie e texture vive (renderer.info), heap JS, fps headless (5 s) — l'fps headless vale
             solo come CONFRONTO fra bracci
   Braccio «prima» = rosso window.__CPM_NO_G497.
   Uso: node misura-497.mjs [tpl=comunale] [tod=night] [vista=tel|pc] · CPM_NO=__CPM_NO_G497 · CPM_FOTO=<file.png> */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } = await import('./lib/harness.mjs');
export const VISTE497 = { pc: { width: 1440, height: 670 }, tel: { width: 412, height: 915 } };
/* vista dalla tribuna opposta verso le torri d'angolo e quella centrale del lato lontano */
export const CAM497 = { x: 0, y: 16, z: 40, lx: 0, ly: 8, lz: -40 };

export async function misura497(browser, port, { tpl = 'comunale', tod = 'night', vista = 'tel', NO = [], foto = null, cap = 15000, fps = true } = {}) {
  const ctx = await browser.newContext({ viewport: VISTE497[vista], deviceScaleFactor: foto ? 2 : 1 }), page = await ctx.newPage();
  await installCdnRoutes(page);
  await page.addInitScript(o => { window.__CPM_GLB = true; window.__CPM_TOD = o.tod; window.__CPM_STADIUM_TPL_FORCE = o.tpl; window.__CPM_STADIUM_CAP_FORCE = o.cap;
    for (const k of o.NO) window[k] = 1; }, { tpl, tod, cap, NO });
  let out;
  try {
    await openMatch(page, port, { skipLoadAll: true, name: 'Torri497' }); await sleep(800);
    await page.evaluate(() => window.__CPM_FORCE_SIT(13, true));
    await page.waitForFunction(() => !!window.__CPM_PALI69 && !!window.__CPM_FARI206, null, { timeout: 40000 });
    await page.evaluate(c => { window.__CPM_CAM904 = c; }, CAM497); await sleep(fps ? 6500 : 3000);
    out = await page.evaluate(c => {
      const f = window.__CPM_FPS907 && window.__CPM_FPS907(), ri = window.__CPM_RINFO769 && window.__CPM_RINFO769();
      const R = window.__CPM_TORRI497 ? window.__CPM_TORRI497(c) : null;
      return { pali: window.__CPM_PALI69, fari: window.__CPM_FARI206, torri: R, fps: f ? f.fps5s : null, calls: ri ? ri.calls : null, tri: ri ? ri.tri : null, geo: ri ? ri.geo : null, tex: ri ? ri.tex : null,
        heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null };
    }, CAM497);
    if (foto) await page.screenshot({ path: foto });
  } catch (e) { out = { errore: String(e.message || e).slice(0, 240) }; }
  await ctx.close();
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = Object.fromEntries(process.argv.slice(2).map(s => s.split('=')));
  const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();
  const r = await misura497(browser, port, { tpl: a.tpl || 'comunale', tod: a.tod || 'night', vista: a.vista || 'tel', NO: process.env.CPM_NO ? process.env.CPM_NO.split(',') : [], foto: process.env.CPM_FOTO || null });
  await browser.close(); srv.close();
  console.log(JSON.stringify(r, null, 1));
}
