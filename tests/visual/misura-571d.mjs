#!/usr/bin/env node
/* [giro 571] SONDA (non guardiano): stesso percorso della scena «partita» di spalle-146 (gi18 e gi3 risolti, poi premiazione) e, nella
   premiazione, quale clip d'alzata e' montata sull'eroe (__CPM_GST, armato con __CPM_REC solo dopo gli highlight) e a che punto.
   Ipotesi: la premiazione forzata pochi secondi dopo un gol eredita l'esultanza ancora montata (mx-victory-jump, fermata all'apice
   accovacciata) invece di montare mx-victory. CPM_ATTESA_MS = attesa fra l'ultimo highlight e la cerimonia (0 = come il guardiano). */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
import { INIETTA146 } from './spalle-146-misura.mjs';
const N = +(process.env.CPM_N || 3), ATT = +(process.env.CPM_ATTESA_MS || 0);
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();
for (let n = 0; n < N; n++) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 800 } }); await installCdnRoutes(ctx); const page = await ctx.newPage();
  await page.addInitScript(INIETTA146); await page.addInitScript(() => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; try { localStorage.setItem('cpm-intro-seen', '1'); } catch (e) {} });
  await openMatch(page, port, { name: 'Spalle Probe' });
  await page.waitForFunction(() => window.__CPM_GLB_READY === true && typeof window.__CPM_CORPI146 === 'function', null, { timeout: 90000 });
  await page.waitForFunction(() => { const L = window.__CPM_CORPI146(); return L.some(a => a.eroe && a.cg); }, null, { timeout: 60000 }).catch(() => {});
  await sleep(800);
  for (const gi of [18, 3]) { await page.evaluate(() => { delete window.__CPM_FORCE_KIND; window.__CPM_FORCE_OUTCOME = 'success'; });
    await page.evaluate(g => window.__CPM_FORCE_SIT(g, true), gi); await sleep(1600 + 7 * 450); await page.evaluate(() => window.__CPM_RESOLVE(0)).catch(() => {}); await sleep(6 * 450); }
  if (process.env.CPM_TRACCIA) { await page.evaluate(() => { window.__CPM_REC = 1; }); for (let k = 0; k < 16; k++) { await sleep(1000); console.log('  t+' + (k + 1) + 's ' + JSON.stringify(await page.evaluate(() => ({ fase: window.__CPM_PHASE && window.__CPM_PHASE(), cur: window.__CPM_GST && window.__CPM_GST.cur, cn: window.__CPM_GST && window.__CPM_GST.cn, ct: window.__CPM_GST && window.__CPM_GST.ct })))); } }
  await sleep(ATT);
  const prima = await page.evaluate(() => { window.__CPM_REC = 1; return new Promise(r => setTimeout(() => r(window.__CPM_GST ? { ...window.__CPM_GST } : null), 1500)); });
  await page.evaluate(() => window.__CPM_FORCE_CEREMONY({ name: 'CAMPIONI PREMIER DIVISION', kind: 'league' }));
  await page.waitForFunction(() => !!window.__CPM_CER425, null, { timeout: 60000 });
  const info = await page.evaluate(() => window.__CPM_CER425); const i = info.beats.indexOf('lift'); const tL = info.beatsD.slice(0, i).reduce((a, x) => a + x, 0) + info.beatsD[i] * 0.4;
  const fine = Date.now() + 20000; while (Date.now() < fine) { await sleep(300); await page.evaluate(t => { window.__CPM_CERT_SET = t; }, tL); }
  const m = await page.evaluate(() => { const e = (window.__CPM_CORPI146() || []).find(a => a.eroe); return { H: e && window.__misura146(e.v).H, gst: window.__CPM_GST ? { cur: window.__CPM_GST.cur, cn: window.__CPM_GST.cn, ct: window.__CPM_GST.ct, cdur: window.__CPM_GST.cdur } : null, mani: window.__CPM_MANI137 }; });
  console.log(`PASSATA ${n} attesa ${ATT} prima-cerimonia ${JSON.stringify(prima && { cur: prima.cur, cn: prima.cn, ct: prima.ct })} → alzata ${JSON.stringify(m)}`);
  await ctx.close();
}
await browser.close(); srv.close();
