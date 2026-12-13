#!/usr/bin/env node
/* [giro 940] GUARDIANO punteggio-940 (non-gate, senza GLB): le scene post-partita (spogliatoio dopo sconfitta pesante giro 879, festa giro 882)
   leggono il punteggio di fine partita DAL LATO DELL'EROE: homeScore/awayScore del risultato sono gia' «i miei / i loro» (come `won`),
   isHome non li scambia. Bug visto dal telefono: 5-1 in trasferta -> «SPOGLIATOIO · SCONFITTA 1-5».
   Verde: vittoria 5-1 e 5-0 in trasferta e in casa -> nessuna scena di sconfitta; sconfitta 1-5 e 0-3 in trasferta e in casa -> scena con io/lo giusti;
   festa: vittoria di coppa in trasferta 5-1 -> si', sconfitta 1-5 -> no. Rosso window.__CPM_NO_G940 = lettura di prima: la vittoria in
   trasferta diventa sconfitta (e la sconfitta no). Uso: node punteggio-940.mjs */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes } = await import('./lib/harness.mjs');
const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();
async function misura(NO) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } }), page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript(no => { localStorage.setItem('cpm-intro-seen', '1'); for (const k of no) window[k] = 1; }, NO);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => window.__CPM_879 && window.__CPM_882, null, { timeout: 90000 });
  const r = await page.evaluate(() => {
    const pro = { proStatus: 'pro', club: { id: 'x1' } }, S = window.__CPM_879.conta, F = window.__CPM_882.conta;
    const s = (h, a, casa) => S({ context: 'career', player: pro, result: { homeScore: h, awayScore: a, isHome: casa } });
    const f = (h, a, casa) => !!F({ context: 'cup', player: pro, result: { homeScore: h, awayScore: a, isHome: casa }, oppId: 'y' });
    return { vittFuori51: s(5, 1, false), vittCasa50: s(5, 0, true), sconfFuori15: s(1, 5, false), sconfCasa03: s(0, 3, true),
      festaFuori51: f(5, 1, false), festaSconfFuori15: f(1, 5, false), festaCasa21: f(2, 1, true) };
  });
  await ctx.close(); return r;
}
const ok = (r) => !r.vittFuori51 && !r.vittCasa50 && r.sconfFuori15 && r.sconfFuori15.io === 1 && r.sconfFuori15.lo === 5 && r.sconfCasa03 && r.sconfCasa03.io === 0 && r.sconfCasa03.lo === 3 && r.festaFuori51 && !r.festaSconfFuori15 && r.festaCasa21;
const verde = await misura([]), rosso = await misura(['__CPM_NO_G940']);
await browser.close(); srv.close();
console.log('verde', JSON.stringify(verde)); console.log('rosso', JSON.stringify(rosso));
const pass = ok(verde) && !ok(rosso) && !!rosso.vittFuori51;
console.log(`punteggio-940: ${pass ? 'PASS (verde VERDE · rosso ROSSO: la vittoria in trasferta torna «sconfitta»)' : 'FAIL'}`);
process.exit(pass ? 0 : 1);
