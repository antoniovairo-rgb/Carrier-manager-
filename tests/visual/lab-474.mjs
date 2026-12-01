#!/usr/bin/env node
/* [giro 474] sonda di lavoro: un soggetto → viste grandi + trama cotta + maschere del ritratto, in CPM_FUORI. Non e' un guardiano. */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs'; import { PNG } from 'pngjs';
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const PELLE = JSON.parse(fs.readFileSync(new URL('../../tools/ritratti/pelle-225.json', import.meta.url)));
const SOLO = (process.env.CPM_SOLO || '773').split(',').map(Number), LOD = process.env.CPM_LOD || 'lod0', FUORI = process.env.CPM_FUORI, L = +(process.env.CPM_LATO || 420), ORE = (process.env.CPM_ORE || 'giorno').split(',');
const VISTE = (process.env.CPM_VISTE || '0,90,45,180').split(',').map(Number).map(a => ['v', a, a === 180 ? 4 : 2]);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const ctx = await b.newContext({ viewport: { width: 700, height: 700 } }); await installCdnRoutes(ctx); const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (/LAB/.test(m.text())) console.log(m.text()); });
if (process.env.CPM_FLAG) await p.addInitScript(f => { f.split(',').forEach(k => window[k] = 1); }, process.env.CPM_FLAG);
await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 }); { const e = await p.evaluate(() => window.LAB_ERR); if (e) { console.log(e); process.exit(1); } }
if (process.env.CPM_S) await p.evaluate(v => { TESTE470.S = v; }, +process.env.CPM_S);
const png = u => PNG.sync.read(Buffer.from(u.split(',')[1], 'base64'));
for (const n of SOLO) { const v = MAN.find(x => +x.id.replace(/\D/g, '') === n); const file = '../../' + v.file;
  const r = await p.evaluate(async ([n, file, pelle, lod, VISTE, L, ORE]) => { const c = await LAB.corpo(lod); LAB.mostra(lod); const R = { dopo: {} };
    via470(c.av); const t0 = performance.now(); testa470(c.av, { n, file, p: pelle }); while (!(c.av.userData.testa470 && c.av.userData.testa470.pronta && c.av.userData.testa470.geo) && performance.now() - t0 < 30000) await new Promise(r => setTimeout(r, 30));
    R.ms = Math.round(performance.now() - t0); R.err = window.__CPM_ERR470 || null; const U = c.av.userData.testa470;
    for (const ora of ORE) { LAB.luce(ora); R.dopo[ora] = VISTE.map(([, az, el]) => LAB.scatta(lod, az, el, 1.05, L)); }
    if (U && U.rit && U.rit.cotta && U.rit.cotta.cv) R.trama = U.rit.cotta.cv.toDataURL('image/png'); R.dbg = (U && U.rit && U.rit.dbg474) || null; R.note = (U && U.rit && U.rit.note474) || null; return R; }, [n, file, PELLE[n] || null, LOD, VISTE, L, ORE]);
  if (r.err) console.log('⚠️', n, r.err);
  for (const ora of ORE) { const ims = r.dopo[ora].map(png), W = ims.length * (L + 6), sh = new PNG({ width: W, height: L }); ims.forEach((im, ci) => PNG.bitblt(im, sh, 0, 0, L, L, ci * (L + 6), 0)); fs.writeFileSync(`${FUORI}/${n}-${ora}${LOD === 'lod0' ? '' : '-' + LOD}.png`, PNG.sync.write(sh)); }
  if (r.trama) fs.writeFileSync(`${FUORI}/${n}-trama.png`, Buffer.from(r.trama.split(',')[1], 'base64'));
  if (r.dbg) fs.writeFileSync(`${FUORI}/${n}-dbg.png`, Buffer.from(r.dbg.split(',')[1], 'base64'));
  console.log(n, v.capelli, '·', v.barba, '·', r.ms, 'ms', r.note ? JSON.stringify(r.note) : ''); }
await b.close(); srv.close();
