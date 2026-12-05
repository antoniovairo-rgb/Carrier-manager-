#!/usr/bin/env node
/* SONDA FOTO giro 631 (PO-793): scena 150 RIUSCITA (fallo cercato, win_freekick), corpi accesi, teatro acceso, clip della scivolata imposta
   (CPM_CLIP, default slide-tackle), nei due bracci (prima = rosso __CPM_NO_G631 · dopo = verde). Fotografa la pagina nel primo fotogramma in
   cui l'eroe COMINCIA A CADERE (orologio della caduta 7.999.8 che non torna piu' a zero) e scrive nel nome la distanza fra il piede del
   difensore e le gambe dell'eroe in quel momento (testimone __CPM_SCIV381.piedeGambe). Uscita: CPM_OUT (cartella). */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from './lib/harness.mjs';
import fs from 'fs';
const CLIP = process.env.CPM_CLIP || 'slide-tackle', OUT = process.env.CPM_OUT || '/tmp/foto631';
fs.mkdirSync(OUT, { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
for (const braccio of ['rosso', 'verde']) {
  const ctx = await b.newContext({ viewport: { width: 1062, height: 549 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript(([r, c]) => { window.__CPM_GLB = true; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_VAR23_FORZA = { tackle: c }; if (r) window.__CPM_NO_G631 = 1; }, [braccio === 'rosso', CLIP]);
  await openMatch(page, port, { name: 'Foto631' });
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  await forceSituation(page, 150, { settle: 900, choose: true }); await sleep(1500);
  await page.evaluate(() => { window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_RESOLVE(0); });
  let foto = null, prima = null; const t0 = Date.now();
  while (Date.now() - t0 < 8000 && !foto) {
    const s = await page.evaluate(() => { try { const s = window.__CPM_SCIV381(); const c = (s.corpi || []).find(c => !c.eroe && !c.gk && c.src === 'fallo' && c.w >= 0.5); return { cad: s.cad8, pg: c ? c.piedeGambe : null }; } catch (e) { return null; } });
    if (s && s.pg != null) { if (s.cad > 0 && prima && prima.cad === 0) foto = { pg: s.pg, buf: await page.screenshot() }; else if (s.cad > 0.2 && (!prima || prima.cad > 0)) foto = { pg: s.pg, buf: await page.screenshot() }; prima = s; }
    await sleep(30);
  }
  if (foto) { const f = `${OUT}/${braccio === 'rosso' ? 'prima' : 'dopo'}-gi150-fallo-${CLIP}-gambe-${foto.pg.toFixed(2)}u.png`; fs.writeFileSync(f, foto.buf); console.log(braccio, f); } else console.log(braccio, 'caduta non vista');
  await ctx.close();
}
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
