#!/usr/bin/env node
/* [giro 833 · PO-533] sonda: monta la parata (corpi accesi), conta tifosi/pannelli e fotografa a 412x915 in N momenti.
   CPM_OUT=<cartella> CPM_TAG=<prefisso> CPM_ROSSO=<nome interruttore> */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const OUT = process.env.CPM_OUT || '/tmp/g833', TAG = process.env.CPM_TAG || 'x', ROSSO = process.env.CPM_ROSSO || '';
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 160)));
await page.addInitScript(([r, f]) => { if (r) window[r] = 1; if (f) window.__CPM_FOLLA499 = f; }, [ROSSO, process.env.CPM_FORMA || '']);
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'domcontentloaded', timeout: 90000 });
await page.waitForFunction(() => typeof window.__CPM_PARATA198_C === 'function', null, { timeout: 90000 });
await page.evaluate(() => { document.body.innerHTML = '<div id="parata" style="position:fixed;inset:0"></div>';
  const club = { id: 'mer', n: 'FC Merseyside', a: 'MER', p: 80, c: '#dc2626', c2: '#ffffff', nat: '', lg: 'x' };
  ReactDOM.createRoot(document.getElementById('parata')).render(React.createElement(window.__CPM_PARATA198_C, { club, euroWin: false, avatarId: 0, heroNum: 10 })); });
for (let t = 0; t < 120; t++) { await sleep(1000); const ok = await page.evaluate(() => { const P = window.__CPM_PARATA; return !!(P && P.cg23 >= 8 && (!P.g705 || P.g705.pronta) && (!P.g833 || P.g833.pronta)); }); if (ok) break; }
await sleep(2000);
const n = +(process.env.CPM_N || 4);
const camere = [];
for (let i = 0; i < n; i++) { camere.push(await page.evaluate(() => window.__CPM_PARATA.cam.position.toArray().map(x => +x.toFixed(2)))); await page.screenshot({ path: `${OUT}/${TAG}-${i}.png` }); await sleep(+(process.env.CPM_PASSO || 4000)); }
console.log('CAMERE ' + JSON.stringify(camere));
const r = await page.evaluate(() => { const P = window.__CPM_PARATA, sc = P.bus.parent; let tif = 0, pann = 0, folla = 0;
  sc.traverse(o => { if (o.userData && o.userData.tifoso705) tif++; if (o.isMesh && o.geometry && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters && o.geometry.parameters.width > 300 && o.visible) pann++; if (o.name === 'folla129' && o.visible) folla++; });
  return { tif, pann, folla, g705: P.g705, g833: P.g833 || null }; });
console.log(JSON.stringify({ ...r, errs }));
await b.close(); srv.close();
