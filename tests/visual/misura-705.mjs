#!/usr/bin/env node
/* [giro 705 · PO-909] SONDA della parata del titolo: monta ParataCompleta198 come la Fine Stagione, aspetta i corpi, e per ciascuna
   delle tre inquadrature misura dove stanno l'eroe e la coppa (in quadro? altezza apparente) e fotografa. Uso: node misura-705.mjs [prefisso] */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const pref = process.argv[2] || 'out/misura-705';
const rosso = !!process.env.CPM_ROSSO705;
const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 200)));
await page.addInitScript(r => { if (r) window.__CPM_NO_G705 = 1; }, rosso);
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'domcontentloaded', timeout: 90000 });
await page.waitForFunction(() => typeof window.__CPM_PARATA198_C === 'function', null, { timeout: 60000 });
await page.evaluate(() => {
  document.body.innerHTML = '<div id="parata" style="position:fixed;inset:0"></div>';
  const club = { id: 'mar', n: 'FC Marseille', a: 'MAR', p: 80, c: '#e6e6e6', c2: '#9fd8f0', nat: '🇫🇷', lg: 'Ligue' };
  ReactDOM.createRoot(document.getElementById('parata')).render(React.createElement(window.__CPM_PARATA198_C, { club, euroWin: false, avatarId: 0, heroNum: 10 }));
});
for (let t = 0; t < 60; t++) { await sleep(1000); const ok = await page.evaluate(() => (window.__CPM_PARATA && window.__CPM_PARATA.cg23 >= 8 && (!window.__CPM_PARATA.g705 || window.__CPM_PARATA.g705.pronta)) || false); if (ok) break; }
const out = [];
for (let s = 0; s < 3; s++) {
  // aspetta il centro dell'inquadratura s (SHOT_T 7,5 s, blend 1,6)
  await page.evaluate(() => { window.__CPM_T705 = window.__CPM_T705 || performance.now(); });
  const r = await page.evaluate(async (s) => {
    const P = window.__CPM_PARATA; if (!P) return null;
    const misura = () => {
      const T = THREE, cam = P.cam; cam.updateMatrixWorld(true);
      const e = P.eroe && P.eroe(); const v = new T.Vector3(), w = new T.Vector3();
      const prj = o => { o.getWorldPosition(v); const p = v.clone().project(cam); return p; };
      let eroe = null; if (e) { const box = new T.Box3().setFromObject(e); const a = box.min.clone(), c = box.max.clone(); const pa = new T.Vector3((a.x + c.x) / 2, a.y, (a.z + c.z) / 2).project(cam), pc = new T.Vector3((a.x + c.x) / 2, c.y, (a.z + c.z) / 2).project(cam);
        eroe = { visibile: e.visible, x: +pa.x.toFixed(2), yPiedi: +pa.y.toFixed(2), yTesta: +pc.y.toFixed(2), alt: +((pc.y - pa.y) / 2).toFixed(3), inQuadro: Math.abs(pa.x) < 1 && pc.y < 1 && pa.y > -1 && pa.z < 1 }; }
      let coppa = null; if (P.cup) { const p = prj(P.cup); coppa = { visibile: P.cup.visible, x: +p.x.toFixed(2), y: +p.y.toFixed(2), inQuadro: Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && p.z < 1 }; }
      return { eroe, coppa, g705: P.g705 ? { tifosi: P.g705.tifosi, pannelli: P.g705.pannelli } : null, men: P.men23 ? P.men23.map(m => m.visible) : null };
    };
    return misura();
  }, s);
  out.push(r);
  await page.screenshot({ path: `${pref}-shot${s}.png` }).catch(() => {});
  await sleep(7500);
}
console.log(JSON.stringify({ rosso, errs, out }, null, 0));
await b.close(); srv.close();
