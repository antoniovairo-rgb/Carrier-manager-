/* [giro 639 PO-823] foto prima/dopo del campo 2D della partita (numeri nei pallini): braccio prima = __CPM_NO_G639. Strumento, non guardiano. */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
import fs from 'fs';
const srv = await startServer(); const port = srv.address().port; const br = await launchBrowser();
fs.mkdirSync('out/foto-639', { recursive: true });
for (const [nome, rosso] of [['prima', true], ['dopo', false]]) {
  const ctx = await br.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript(r => { if (r) window.__CPM_NO_G639 = true; }, rosso);
  await openMatch(page, port, { skipLoadAll: true });
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 60000 }).catch(() => {});
  await sleep(6000);
  const cv = await page.$('canvas');
  await page.screenshot({ path: `out/foto-639/${nome}-campo2d.png` });
  console.log(nome, await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()));
  await ctx.close();
}
await br.close(); srv.close();
