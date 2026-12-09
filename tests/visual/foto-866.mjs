#!/usr/bin/env node
/* [giro 866] SONDA FOTOGRAFICA (non guardiano) dei segni della partita: primo piano di un corpo e vista dall'alto dell'area, all'85' sotto la
   pioggia, di notte, a gennaio (settimana 18), corpi GLB accesi, ora congelata. Braccio «prima» = __CPM_NO_G866, «dopo» = gioco.
   Foto in docs/collaudo-po/866-<braccio>-<soggetto>.jpg (dSF 2). Uso: node foto-866.mjs */
import fs from 'node:fs'; import path from 'node:path';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { ROOT, startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } = await import('./lib/harness.mjs');
const CORPI = (process.env.CPM_CORPI || '0').split(',').map(Number);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
for (const rosso of [true, false]) {
  const nome = rosso ? 'prima' : 'dopo';
  const ctx = await b.newContext({ viewport: { width: 700, height: 500 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript((r) => { window.__CPM_GLB = true; window.__CPM_TOD = 'night'; window.__CPM_WK866 = 18; window.__CPM_MIN866 = 85; window.__CPM_PRESENT = 1; if (r) window.__CPM_NO_G866 = 1; }, rosso);
  await openMatch(page, port, { name: 'Foto866', query: { cpmwx: process.env.CPM_WX || 'rain' } });
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  await forceSituation(page, 13, { settle: 2500, choose: true }); await page.evaluate(() => { window.__CPM_FROZEN = true; });
  const scatta = async (q, sogg) => { await page.evaluate((q) => { window.__CPM_PRIMO866 = q; }, q); await sleep(2500);
    const cv = await page.$('canvas'); const dest = path.join(ROOT, 'docs', 'collaudo-po', `866-${nome}-${sogg}.jpg`);
    try { await (cv || page).screenshot({ path: dest, type: 'jpeg', quality: 84, timeout: 60000 }); console.log('foto: ' + path.relative(ROOT, dest)); } catch (e) { console.log('foto non riuscita: ' + e.message.slice(0, 80)); } };
  for (const i of CORPI) await scatta({ i, d: 2.6 }, 'corpo' + i);
  for (const k of ['', 'b', 'c']) await scatta({ i: CORPI[0], d: 2.0, a: 0.9, cy: 1.85, ly: 1.7 }, 'fiato' + CORPI[0] + k);
  await scatta({ area: 1 }, 'area');
  console.log(nome, JSON.stringify(await page.evaluate(() => window.__CPM_SEGNI866 || null)));
  await ctx.close();
}
await b.close(); srv.close();
