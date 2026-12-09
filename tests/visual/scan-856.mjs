/* [giro 856] scansione dei semi/nomi di audio-161: partita di prova, gol subiti dal libro mastro. Uso: node scan-856.mjs "7300:Ga161,7300:Ga162" */
import { launchBrowser, startServer, installCdnRoutes, openMatch } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
for (const c of process.argv[2].split(',')) {
  const [seed, nome] = c.split(':'); const s = await startServer(); const b = await launchBrowser();
  const page = await (await b.newContext({ viewport: { width: 412, height: 915 } })).newPage(); await installCdnRoutes(page);
  await page.addInitScript(() => { window.__CPM_GLB = false; });
  let finita = false, ev = [], score = null;
  try {
    await openMatch(page, s.address().port, { skipLoadAll: true, name: nome });
    await page.evaluate((x) => window.__CPM_AUTOPLAY(true, { seed: x, policy: 'seeded', tickMs: 300 }), +seed);
    for (let k = 0; k < 30 && !finita; k++) {
      finita = await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'ended', null, { timeout: 20000, polling: 500 }).then(() => true).catch(() => false);
      ev.push(...await page.evaluate(() => { const e = (window.__CPM_EV && window.__CPM_EV()) || []; if (window.__CPM_EV_RESET) window.__CPM_EV_RESET(); return e; }));
    }
    score = await page.evaluate(() => { const x = window.__CPM_SCORE && window.__CPM_SCORE(); return x ? x.home + '-' + x.away : null; });
  } catch (e) { score = 'ERR ' + String(e.message).slice(0, 80); }
  const sub = ev.filter(e => e.ev === 'goal' && e.side === 'away').length;
  console.log(`${seed}/${nome} finita=${finita} ${score} subiti=${sub}`);
  await b.close(); s.close();
}
