#!/usr/bin/env node
/* [giro 470] sonda di lavoro: la FORMA della testa (materiale grigio) prima e dopo la pulizia, tre livelli. Non e' un guardiano. */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs'; import { PNG } from 'pngjs';
const FUORI = process.env.CPM_FUORI || './out/g470'; fs.mkdirSync(FUORI, { recursive: true }); const L = +(process.env.CPM_LATO || 300);
const LODS = (process.env.CPM_LOD || 'lod0').split(','), GREZZO = process.env.CPM_GREZZO !== '0', ORA = process.env.CPM_ORA || 'radente';
const VISTE = [[0, 2], [45, 2], [90, 2], [180, 4], [0, 60]];
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const ctx = await b.newContext({ viewport: { width: 700, height: 700 } }); await installCdnRoutes(ctx); const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 }); const e = await p.evaluate(() => window.LAB_ERR); if (e) console.log(e);
for (const lod of LODS) { const r = await p.evaluate(async ([lod, VISTE, L, GREZZO, ORA]) => { const R = []; LAB.luce(ORA); await LAB.corpo(lod); LAB.mostra(lod); for (const d of [false, true]) { await LAB.forma(lod, d, GREZZO); R.push(VISTE.map(([az, el]) => LAB.scatta(lod, az, el, 1.05, L))); } return R; }, [lod, VISTE, L, GREZZO, ORA]);
  const W = L * VISTE.length, sh = new PNG({ width: W, height: L * 2 }); r.forEach((riga, ri) => riga.forEach((u, ci) => { const im = PNG.sync.read(Buffer.from(u.split(',')[1], 'base64')); PNG.bitblt(im, sh, 0, 0, L, L, ci * L, ri * L); })); fs.writeFileSync(`${FUORI}/forma-${lod}.png`, PNG.sync.write(sh)); console.log('scritto', `${FUORI}/forma-${lod}.png`); }
await b.close(); srv.close();
