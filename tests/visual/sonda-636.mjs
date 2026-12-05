#!/usr/bin/env node
/* [giro 636 PO-804] SONDA (neutra): la partita «T625-1» di tempo-138, braccio verde, con il diario per minuto di
   debito, scena del motore (S.scena, _scenaAuto138) e fase. Uso: CPM_NOME636=" T625-1" node sonda-636.mjs */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const suff = process.env.CPM_NOME636 ?? ' T625-1', rosso = !!process.env.CPM_ROSSO636;
const srv = await startServer(); const b = await launchBrowser();
const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
await page.addInitScript(s => { window.__CPM_GLB = false; window.__CPM_REC = true; if (s.r) { window.__CPM_NO_TEMPO138 = 1; window.__CPM_NO_P6 = 1; window.__CPM_NO_INT226 = 1; } if (s.x) for (const k of s.x.split(',')) if (k) window[k] = 1; localStorage.setItem('cpm-match-speed', '2'); const c = { ...s }; delete c.r; delete c.x; localStorage.setItem('cpm-v3', JSON.stringify(c)); }, { ...save, player: { ...save.player, name: save.player.name + suff }, r: rosso, x: process.env.CPM_FLAG636 || '' });
await page.goto(`http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(1500);
try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
await page.evaluate(() => window.__CPM_CAREER.playMatch());
await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 60000 }).catch(() => {});
await page.evaluate(() => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: 2021, policy: 'seeded', tickMs: 150 }));
const t0 = Date.now(); let ph = '', last = '';
while (Date.now() - t0 < 480000) {
  const r = await page.evaluate(() => { let S = null; try { const M = window.__CPM_MOTORE_OBJ && window.__CPM_MOTORE_OBJ(); S = M && M.current && M.current._S; } catch (e) {} return { ph: window.__CPM_PHASE && window.__CPM_PHASE(), ck: window.__CPM_CLOCK && window.__CPM_CLOCK(), deb: window.__CPM_DEB202 | 0, pag: window.__CPM_MIN202 | 0, ap: window.__CPM_DEB202T | 0, sc: S ? !!S.scena : null, au: S ? S._scenaAuto138 : null, smin: S ? S.min : null, fine: window.__CPM_FINE202 }; });
  ph = r.ph; const k = JSON.stringify(r); if (k !== last && (r.ck >= 80 || r.deb !== JSON.parse(last || '{"deb":-1}').deb)) console.log(k); last = k;
  if (ph === 'ended' || ph === 'ceremony') break; await sleep(150);
}
await ctx.close(); await b.close(); srv.close();
