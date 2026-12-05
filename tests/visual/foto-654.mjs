#!/usr/bin/env node
/* SONDA FOTO giro 654 (PO-837): scena 150 RIUSCITA (fallo cercato, win_freekick), corpi accesi, teatro acceso, clip della scivolata imposta
   (CPM_CLIP, default slide-tackle), nei due bracci (prima = rosso __CPM_NO_G654 · dopo = verde). Quattro fotografie per braccio, all'orologio della
   caduta 7.999.8 a 0 · 0,7 · 1,4 · 2,2 s (inizio, inciampo, fine inciampo, a terra); nel nome lo spostamento della
   radice dell'eroe scritto dal gioco (__CPM_G654). Uscita: CPM_OUT (cartella). */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from './lib/harness.mjs';
import fs from 'fs';
const CLIP = process.env.CPM_CLIP || 'slide-tackle', OUT = process.env.CPM_OUT || '/tmp/foto654';
fs.mkdirSync(OUT, { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
for (const braccio of ['rosso', 'verde']) {
  const ctx = await b.newContext({ viewport: { width: 1062, height: 549 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript(([r, c]) => { window.__CPM_GLB = true; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_VAR23_FORZA = { tackle: c }; window.__CPM_G654 = []; window.__CPM_CADUTA8 = {}; if (r) window.__CPM_NO_G654 = 1; }, [braccio === 'rosso', CLIP]);
  await openMatch(page, port, { name: 'Foto654' });
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  await forceSituation(page, 150, { settle: 900, choose: true }); await sleep(1500);
  await page.evaluate(() => { window.__CPM_G654 = []; window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_RESOLVE(0); });
  const SOGLIE = [0.001, 0.7, 1.4, 2.2]; let i = 0; const t0 = Date.now(); const tag = braccio === 'rosso' ? 'prima' : 'dopo';
  while (Date.now() - t0 < 25000 && i < SOGLIE.length) {
    const s = await page.evaluate(() => { const W = window.__CPM_G654 || []; return W.length ? W[W.length - 1] : null; });
    if (s && s.c >= SOGLIE[i]) { await page.evaluate(() => { window.__CPM_FROZEN = true; }); await sleep(250); /* scena ferma (dt 0) durante lo scatto: la foto e' il fotogramma della soglia */ fs.writeFileSync(`${OUT}/${tag}-${i + 1}-orologio-${s.c.toFixed(2)}-scorso-${s.d.toFixed(2)}u.png`, await page.screenshot()); console.log(braccio, 'orologio', s.c, 'spostamento', s.d); await page.evaluate(() => { window.__CPM_FROZEN = false; }); i++; }
    await sleep(40);
  }
  if (i < SOGLIE.length) console.log(braccio, 'caduta non completata');
  console.log(braccio, 'clip della caduta', JSON.stringify(await page.evaluate(() => { const C = window.__CPM_CADUTA8 || {}; return { seq: C.seq, bacino: C.bacino, senzaClip: C.senzaClip }; })));
  await ctx.close();
}
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
