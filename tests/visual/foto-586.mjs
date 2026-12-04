/* [giro 586 PO-759] Foto in partita del sombrero (gi92 «Sombrero sul difensore e tiro», corpi accesi, 412x915): fotogrammi del tratto
   di finta, verde e rosso (__CPM_NO_G586 = prima del giro: finta generica, pallone a terra). Uso: node foto-586.mjs <cartella> */
import fs from 'node:fs'; import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, openMatch } from './lib/harness.mjs';
import { INIT, sleep } from './lib/dribbling-226.mjs';
const OUT = path.resolve(process.argv[2] || 'out/foto-586'); fs.mkdirSync(OUT, { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
for (const braccio of ['dopo', 'prima']) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
  await page.addInitScript(INIT); await page.addInitScript(r => { if (r === 'prima') window.__CPM_NO_G586 = 1; window.__CPM_FORCE_PIEDE31 = 'R'; }, braccio);
  await openMatch(page, port); await page.waitForFunction(() => window.__CPM_GLB_READY === true, null, { timeout: 60000 }).catch(() => {}); await sleep(600);
  const gi = await page.evaluate(() => SITUATIONS.findIndex(s => /Roulette sul difensore/.test(s.text)));
  await page.evaluate(() => { window.__CPM_SOMB586 = []; });
  /* forzatura come esegui() di dribbling-226, ma le foto si scattano sul tratto di finta: si congela il tempo di scena (__CPM_FROZEN) quando
     il testimone arriva a p 0,2 / 0,5 / 0,8 (verde) o, nel rosso, a 0,2 / 0,5 / 0,8 del tempo del tratto (0,3 s) dal primo fotogramma di finta */
  await page.evaluate(() => { window.__CPM_FORCE_INTRO = 1; window.__CPM_FROZEN = false; });
  await page.evaluate(g => window.__CPM_FORCE_SIT(g, true), (gi + 61) % 191); await sleep(4000);
  await page.evaluate(g => window.__CPM_FORCE_SIT(g, true), gi); await sleep(9000);
  await page.evaluate(() => { window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_SOMB586 = []; window.__CPM_DOPPIO148 = []; });
  await page.evaluate(() => window.__CPM_RESOLVE(1));
  const mete = [0.2, 0.5, 0.8]; let n = 0; const r = { foto: 0 }; const t0 = Date.now();
  while (n < mete.length && Date.now() - t0 < 40000) {
    const st = await page.evaluate(() => { const W = window.__CPM_SOMB586 || []; const l = W[W.length - 1]; return { p: l ? l.p : null, fn: (window.__CPM_FN39 || null) }; });
    if (st.p != null && st.p >= mete[n]) { await page.evaluate(() => { window.__CPM_FROZEN = true; }); await sleep(250); await page.screenshot({ path: path.join(OUT, `${braccio}-${n}.png`) }); console.log(braccio, n, JSON.stringify(await page.evaluate(() => { const W = window.__CPM_SOMB586; return W[W.length - 1]; }))); await page.evaluate(() => { window.__CPM_FROZEN = false; }); n++; r.foto++; }
    if (braccio === 'prima' && Date.now() - t0 > 400 + n * 700) { await page.screenshot({ path: path.join(OUT, `${braccio}-${n}.png`) }); n++; r.foto++; }
    await sleep(15);
  }
  const W = await page.evaluate(() => (window.__CPM_SOMB586 || []).length);
  console.log(braccio, 'foto', r.foto, 'testimone', W);
  await page.close();
}
await b.close(); srv.close();
