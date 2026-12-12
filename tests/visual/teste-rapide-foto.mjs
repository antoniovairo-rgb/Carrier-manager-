#!/usr/bin/env node
/* [teste rapide 12/12] Foto delle teste cotte (laboratorio 470): un braccio per corsa. Uso: node teste-rapide-foto.mjs <cartella> · CPM_ROSSO=__CPM_NO_G937 */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs';
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const PELLE = JSON.parse(fs.readFileSync(new URL('../../tools/ritratti/pelle-225.json', import.meta.url)));
const DIR = process.argv[2]; fs.mkdirSync(DIR, { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const ctx = await b.newContext({ viewport: { width: 700, height: 700 } }); await installCdnRoutes(ctx); const p = await ctx.newPage();
if (process.env.CPM_ROSSO) await p.addInitScript(k => { window[k] = 1; }, process.env.CPM_ROSSO);
await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 });
for (const n of [12, 29, 773]) { const v = MAN.find(x => +x.id.replace(/\D/g, '') === n);
  const urls = await p.evaluate(async ([n, file, pelle]) => { await new Promise(res => _prep470(res)); const c = await LAB.corpo('lod0'); LAB.mostra('lod0'); via470(c.av);
    testa470(c.av, { n, file, p: pelle }); const t0 = performance.now(); while (!(c.av.userData.testa470 && c.av.userData.testa470.pronta && c.av.userData.testa470.geo) && performance.now() - t0 < 30000) await new Promise(r => setTimeout(r, 30));
    const out = []; for (const az of [0, 50]) { LAB.luce('davanti'); LAB.scatta('lod0', az, 0, 0.75, 360); out.push(LAB.renderer.domElement.toDataURL('image/png')); } return out; }, [n, '../../' + v.file, PELLE[n] || null]);
  urls.forEach((u, i) => fs.writeFileSync(`${DIR}/t${n}-${i}.png`, Buffer.from(u.split(',')[1], 'base64'))); }
console.log('foto in', DIR); await b.close(); srv.close();
