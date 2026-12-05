#!/usr/bin/env node
/* SONDA FOTO giro 628 (PO-777): scene di tiro forzate in fila sulla stessa pagina (CPM_SCENE, default 2,22,62,72; esito CPM_ESITO, default
   success,fail), corpi accesi, teatro acceso, nei due bracci (rosso __CPM_NO_G628 · verde). Durante l'esito fotografa a raffica e tiene, per
   braccio, la foto in cui il piede di un avversario in scivolata e' piu' vicino al pallone (testimone __CPM_SCIV381); nel verde solo nelle
   scene in cui la deviazione e' stata armata (__CPM_DEV628). Nome della foto: scena, esito, distanza. Uscita: CPM_OUT (cartella). */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from './lib/harness.mjs';
import fs from 'fs';
const SC = (process.env.CPM_SCENE || '2,22,62,72').split(',').map(Number), ES = (process.env.CPM_ESITO || 'success,fail').split(','), OUT = process.env.CPM_OUT || '/tmp/foto628';
fs.mkdirSync(OUT, { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
for (const braccio of ['rosso', 'verde']) {
  const ctx = await b.newContext({ viewport: { width: 1062, height: 549 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript((r) => { window.__CPM_GLB = true; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_DEV628 = []; if (r) window.__CPM_NO_G628 = 1; }, braccio === 'rosso');
  await openMatch(page, port, { name: 'Foto628' });
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  let best = null;
  for (const gi of SC) for (const es of ES) {
    const n0 = await page.evaluate(() => window.__CPM_DEV628.length);
    await forceSituation(page, gi, { settle: 900, choose: true }); await sleep(1500);
    await page.evaluate((e) => { window.__CPM_FORCE_OUTCOME = e; window.__CPM_RESOLVE(0); }, es);
    if (braccio === 'verde') { /* il tocco dura un fotogramma: si aspetta il testimone al ritmo dei fotogrammi e si scatta subito */
      const ok = await page.waitForFunction((n0) => window.__CPM_DEV628.slice(n0).some(d => !d.no && d.fd != null), n0, { polling: 'raf', timeout: 6000 }).then(() => true).catch(() => false);
      if (ok) { const buf = await page.screenshot(); const d = await page.evaluate((n0) => window.__CPM_DEV628.slice(n0).find(d => !d.no && d.fd != null), n0); if (!best || d.fd < best.pp) best = { pp: d.fd, buf, gi, es, ang: d.ang }; }
      await sleep(3000); continue; }
    const t0 = Date.now();
    while (Date.now() - t0 < 6000) {
      const pp = await page.evaluate((n0) => { try { if (!window.__CPM_NO_G628 && !window.__CPM_DEV628.slice(n0).some(d => !d.no)) return null; const s = window.__CPM_SCIV381(); let m = null; for (const c of s.corpi || []) if (!c.eroe && !c.gk && /tackle|slide/.test(c.clip) && c.w >= 0.5 && c.piedePalla != null && (m == null || c.piedePalla < m)) m = c.piedePalla; return m; } catch (e) { return null; } }, n0);
      if (pp != null && (!best || pp < best.pp)) { const buf = await page.screenshot(); best = { pp, buf, gi, es }; }
      await sleep(30);
    }
  }
  console.log(braccio, 'deviazioni', JSON.stringify(await page.evaluate(() => window.__CPM_DEV628.map(d => d.no ? d.k + ':' + d.no : d.k + ':' + d.fd + '/' + d.ang + '°'))));
  if (best) { const f = `${OUT}/${braccio === 'rosso' ? 'prima' : 'dopo'}-gi${best.gi}-${best.es}-piede-${best.pp.toFixed(2)}u.png`; fs.writeFileSync(f, best.buf); console.log(braccio, f); } else console.log(braccio, 'nessuna scivolata vista');
  await ctx.close();
}
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
