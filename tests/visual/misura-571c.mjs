#!/usr/bin/env node
/* [giro 571] SONDA (non guardiano): nella scelta degli highlight gi18/gi3 di spalle-146 campiona fitto i primi corpi di movimento
   (m0..m4, stesso ordine di campPartita) e stampa per ciascuno quota spalle/anche (qS*H/Aj) e velocita' in pianta del corpo.
   Dice se il rilievo «spalle ALTE da fermi» su m0 e' un corpo fermo o uno che corre, e se dipende dall'istante. */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
import { INIETTA146 } from './spalle-146-misura.mjs';
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 360, height: 800 } }); await installCdnRoutes(ctx); const page = await ctx.newPage();
await page.addInitScript(INIETTA146); await page.addInitScript(() => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; try { localStorage.setItem('cpm-intro-seen', '1'); } catch (e) {} });
await openMatch(page, port, { name: 'Spalle Probe' });
await page.waitForFunction(() => window.__CPM_GLB_READY === true && typeof window.__CPM_CORPI146 === 'function', null, { timeout: 90000 });
await page.waitForFunction(() => { const L = window.__CPM_CORPI146(); return L.some(a => a.eroe && a.cg); }, null, { timeout: 60000 }).catch(() => {});
await sleep(800);
for (const gi of [18, 3]) {
  await page.evaluate(() => { delete window.__CPM_FORCE_KIND; window.__CPM_FORCE_OUTCOME = 'success'; });
  await page.evaluate(g => window.__CPM_FORCE_SIT(g, true), gi);
  let prev = null; const t0 = Date.now();
  for (let k = 0; k < 14; k++) { await sleep(250);
    const r = await page.evaluate(() => { const L = (window.__CPM_CORPI146 && window.__CPM_CORPI146()) || [];
      return L.filter(a => !a.eroe && !a.arb && !a.panca).slice(0, 5).map((a, i) => { const m = window.__misura146(a.v); const p = a.v.getWorldPosition(new THREE.Vector3());
        return { chi: (a.gk ? 'gk' : 'm') + i, q: m && m.H ? +(m.qS * m.H / m.Aj).toFixed(3) : null, x: p.x, z: p.z }; }); });
    const t = Date.now() - t0;
    const s = r.map((o, j) => { const v = prev && prev[j] ? Math.hypot(o.x - prev[j].x, o.z - prev[j].z) : null; return `${o.chi} ${o.q} d${v == null ? '-' : v.toFixed(2)}`; });
    console.log(`gi${gi} ${t}ms ${s.join(' | ')}`); prev = r; }
  await page.evaluate(() => window.__CPM_RESOLVE(0)).catch(() => {}); await sleep(3000);
}
await browser.close(); srv.close();
