#!/usr/bin/env node
/* [giro esiti corti] foto a 412x915 del riquadro d'esito di un assist non finalizzato (partita vera, pilota «assist»).
   Uso: CPM_OUT=/percorso/foto.png [CPM_SEMI=1234,2021,7] node misura-esiti-corti.mjs — esce 1 se non trova la scena. Stampa titolo, colore, righe del titolo. */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const srv = await startServer(); const b = await launchBrowser(); let trovato = false;
for (const sd of (process.env.CPM_SEMI || '1234,2021,7,99,5').split(',').map(Number)) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const sv = JSON.parse(JSON.stringify(save)); const pl = sv.player || sv; pl.name = pl.name + ' ' + sd;
  await page.addInitScript(([s]) => { window.__CPM_GLB = false; localStorage.setItem('cpm-match-speed', '2'); try { localStorage.setItem('cpm-v3', JSON.stringify(s)); } catch (e) {} }, [sv]);
  await page.goto(`http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(1500);
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await page.evaluate(() => window.__CPM_CAREER.playMatch());
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 60000 }).catch(() => {});
  await page.evaluate((s) => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: s, policy: 'assist', tickMs: 150 }), sd);
  const t0 = Date.now();
  while (Date.now() - t0 < 300000 && !trovato) {
    const r = await page.evaluate(() => { const e = document.querySelector('[data-cpm="esito-titolo"]'); if (!e) return null; const c = getComputedStyle(e); const lh = parseFloat(c.lineHeight) || parseFloat(c.fontSize) * 1.2; return { t: e.textContent, col: c.color, righe: Math.round(e.getBoundingClientRect().height / lh) }; });
    if (r && /(perfett|servit|da gol)/i.test(r.t)) { console.log('seme', sd, JSON.stringify(r)); await sleep(600); if (process.env.CPM_OUT) await page.screenshot({ path: process.env.CPM_OUT }); trovato = true; }
    await sleep(150);
  }
  await ctx.close();
}
await b.close(); srv.close(); process.exit(trovato ? 0 : 1);
