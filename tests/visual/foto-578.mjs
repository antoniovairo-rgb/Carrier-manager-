#!/usr/bin/env node
/* [giro 578] foto del riquadro della scelta del MISTER in partita, a 412x915. Strumento di collaudo, non guardiano.
   Uso: CPM_TAG=prima node foto-578.mjs  (scrive in docs/sviluppo/foto/giro580/) */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const OUT = path.join(ROOT, 'docs', 'sviluppo', 'foto', 'giro578'); fs.mkdirSync(OUT, { recursive: true });
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-194-primavera-w38.json', import.meta.url)));
const TAG = process.env.CPM_TAG || 'dopo'; const MAX = +(process.env.CPM_N || 2); const FAM = process.env.CPM_FAM || 'IL MISTER';
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const page = await b.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 }); await installCdnRoutes(page);
const save = JSON.parse(JSON.stringify(SAVE)); save.player.name = 'Prova Rossi';
await page.addInitScript((o) => { window.__CPM_GLB = false; window.__CPM_PRESENT = 1; window.__CPM_SCMS681 = 30000; window.__CPM_NO_ORD18 = 1;
  if (o.rosso) window.__CPM_NO_G578 = 1; localStorage.setItem('cpm-match-speed', '4'); localStorage.setItem('cpm-v3', JSON.stringify(o.save)); }, { save, rosso: !!process.env.CPM_ROSSO });
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
await sleep(1200); try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }).catch(() => {});
await sleep(2500); try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
await page.evaluate(() => window.__CPM_CAREER.playMatch());
await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 90000 }).catch(() => {});
await page.evaluate(s => window.__CPM_AUTOPLAY(true, { seed: s, policy: 'seeded', tickMs: 300 }), 2590);
const t1 = Date.now(); let n = 0; const fatte = [];
while (Date.now() - t1 < 480000 && n < MAX) { await sleep(300);
  const d = await page.evaluate(() => ({ ph: window.__CPM_PHASE ? window.__CPM_PHASE() : null, pop: (document.querySelector('[data-cpm="pop919"]') || {}).innerText || '' }));
  if (d.pop) { await sleep(900); const ok = d.pop.includes(FAM); if (ok) { n++; const f = path.join(OUT, `${TAG}-${n}.png`); await page.screenshot({ path: f }); fatte.push(f); }
    await page.evaluate(() => { const bt = document.querySelector('[data-cpm="pop919"] button'); if (bt) bt.click(); }); await sleep(1500); }
  if (d.ph === 'ended' || d.ph === 'ceremony') break; }
console.log(JSON.stringify(fatte));
await b.close(); srv.close();
