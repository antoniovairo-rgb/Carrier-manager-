#!/usr/bin/env node
/* [giro 495] foto della barra della partita del provino a 412x915 (telefono, tocco, deviceScaleFactor 2): «prima» = __CPM_NO_G495
   (testata del 475 con i nomi stretti, cio' che e' in produzione su 7.999.221), «dopo» = riparazione. Sonda, non guardiano. */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const OUT = process.env.CPM_FOTO495 || '../../docs/collaudo-po';
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();
for (const [tag, fl] of [['prima', ['__CPM_NO_G495']], ['dopo', []]]) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript((fl) => { window.__CPM_GLB = false; for (const f of fl) window[f] = 1; }, fl);
  await openMatch(page, port, { skipLoadAll: true, name: 'Collaudo Barra' });
  for (let i = 0; i < 40; i++) { await sleep(500); if (await page.evaluate(() => !!document.querySelector('[data-cpm="barra-nome-182"]')) && i > 6) break; }
  await sleep(1200);
  await page.screenshot({ path: `${OUT}/495-barra-412-${tag}.png`, clip: { x: 0, y: 0, width: 412, height: 140 } });
  console.log(tag, await page.evaluate(() => [...document.querySelectorAll('[data-cpm="barra-nome-182"]')].map(e => e.innerText.trim()).join(' | ')));
  await ctx.close();
}
await browser.close(); srv.close();
