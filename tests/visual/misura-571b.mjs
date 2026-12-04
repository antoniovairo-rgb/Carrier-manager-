#!/usr/bin/env node
/* [giro 571] SONDA (non guardiano): premiazione di spalle-146 con il TEMPO DI SCENA tenuto fermo (window.__CPM_CERT_SET riscritto
   durante l'attesa) a varie frazioni del beat «lift»; stampa H, Sj, Aj, SjH, qS dell'eroe. Dice se la premiazione cambia con l'istante.
   Uso: CPM_FRAZ=0.2,0.4,0.6,0.8 CPM_TENUTA=1 node misura-571b.mjs   (CPM_TENUTA=0: come spalle-146, set una volta e 4 s di attesa) */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
import { INIETTA146 } from './spalle-146-misura.mjs';
const FR = (process.env.CPM_FRAZ || '0.2,0.4,0.6,0.8').split(',').map(Number), TEN = process.env.CPM_TENUTA !== '0';
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 360, height: 800 } }); await installCdnRoutes(ctx); const page = await ctx.newPage();
await page.addInitScript(INIETTA146); await page.addInitScript(() => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; try { localStorage.setItem('cpm-intro-seen', '1'); } catch (e) {} });
await openMatch(page, port, { name: 'Spalle Probe' });
await page.waitForFunction(() => window.__CPM_GLB_READY === true && typeof window.__CPM_CORPI146 === 'function', null, { timeout: 90000 });
await sleep(800);
await page.evaluate(() => window.__CPM_FORCE_CEREMONY({ name: 'CAMPIONI PREMIER DIVISION', kind: 'league' }));
await page.waitForFunction(() => !!window.__CPM_CER425, null, { timeout: 60000 });
const info = await page.evaluate(() => window.__CPM_CER425); const i = info.beats.indexOf('lift'); const t0 = info.beatsD.slice(0, i).reduce((a, x) => a + x, 0);
console.log('beats', JSON.stringify(info.beats), JSON.stringify(info.beatsD), 'lift da', t0);
for (const f of FR) {
  const t = t0 + info.beatsD[i] * f; const fine = Date.now() + 4000;
  await page.evaluate(t => { window.__CPM_CERT_SET = t; }, t);
  while (TEN && Date.now() < fine) { await sleep(150); await page.evaluate(t => { window.__CPM_CERT_SET = t; }, t); }
  if (!TEN) await sleep(4000); else { await page.evaluate(t => { window.__CPM_CERT_SET = t; }, t); await sleep(400); }
  const m = await page.evaluate(() => { const e = (window.__CPM_CORPI146() || []).find(a => a.eroe); return e ? window.__misura146(e.v) : null; });
  console.log(`f ${f} t ${t.toFixed(2)} H ${m && m.H} Sj ${m && m.Sj} Aj ${m && m.Aj} SjH ${m && m.SjH} SjAj ${m && m.SjAj} qS ${m && m.qS} collo ${m && m.collo} presa ${JSON.stringify(await page.evaluate(() => window.__CPM_PREM24 && window.__CPM_PREM24.presa))}`);
}
await browser.close(); srv.close();
