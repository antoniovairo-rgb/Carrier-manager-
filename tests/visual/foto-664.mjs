#!/usr/bin/env node
/* SONDA FOTO giro 664: scena 150 riuscita (fallo subito), corpi accesi, teatro acceso, clip della scivolata imposta (CPM_CLIP), prima = rosso
   __CPM_NO_G664 · dopo = verde. Quattro foto per braccio all orologio della caduta 0,7 · 1,4 · 2,2 · 3,0 s (inciampo, fine inciampo, a terra,
   rialzata); nel nome l altezza della testa scritta dal gioco (__CPM_G664). Uscita: CPM_OUT (cartella). */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from './lib/harness.mjs';
import fs from 'fs';
const CLIP = process.env.CPM_CLIP || 'mx-soccer-tackle', OUT = process.env.CPM_OUT || '/tmp/foto664';
fs.mkdirSync(OUT, { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
for (const braccio of ['rosso', 'verde']) {
  const ctx = await b.newContext({ viewport: { width: 1062, height: 549 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript(([r, c]) => { window.__CPM_GLB = true; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_VAR23_FORZA = { tackle: c }; window.__CPM_G664 = []; window.__CPM_CADUTA8 = {}; if (r) window.__CPM_NO_G664 = 1; }, [braccio === 'rosso', CLIP]);
  await openMatch(page, port, { name: 'Foto664' });
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  await forceSituation(page, 150, { settle: 900, choose: true }); await sleep(1500);
  await page.evaluate(() => { window.__CPM_G664 = []; window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_RESOLVE(0); });
  const SOGLIE = [0.7, 1.4, 2.2, 3.0]; let i = 0; const t0 = Date.now(); const tag = braccio === 'rosso' ? 'prima' : 'dopo';
  while (Date.now() - t0 < 25000 && i < SOGLIE.length) {
    const s = await page.evaluate(() => { const W = window.__CPM_G664 || []; return W.length ? W[W.length - 1] : null; });
    if (s && s.c >= SOGLIE[i]) { await page.evaluate(() => { window.__CPM_FROZEN = true; }); await sleep(250); /* scena ferma (dt 0) durante lo scatto: la foto e' il fotogramma della soglia */ fs.writeFileSync(`${OUT}/${tag}-${i + 1}-orologio-${s.c.toFixed(2)}-testa-${s.h}m.png`, await page.screenshot()); console.log(braccio, 'orologio', s.c, 'testa', s.h, s.g); await page.evaluate(() => { window.__CPM_FROZEN = false; }); i++; }
    await sleep(40);
  }
  if (i < SOGLIE.length) console.log(braccio, 'caduta non completata');
  console.log(braccio, 'clip della caduta', JSON.stringify(await page.evaluate(() => { const C = window.__CPM_CADUTA8 || {}; return { seq: C.seq, bacino: C.bacino, senzaClip: C.senzaClip }; })));
  await ctx.close();
}
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
