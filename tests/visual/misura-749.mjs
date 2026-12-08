#!/usr/bin/env node
/* [giro 749 · PO-993] sonda: luminosita' della parata del titolo nel tempo, corpi accesi e spenti, per inquadratura.
   Uso: CPM_GLB=1|0 node misura-749.mjs   (CPM_NO705=1 arma __CPM_NO_G705) */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import { PNG } from 'pngjs';
const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
const guasti = [];
const GLB = process.env.CPM_GLB !== '0';
/* monta la parata come parata-705 (ParataCompleta198, la stessa della Fine Stagione): la strada «carriera fino a fine stagione»
   di parata-legibility si ferma al gala' e non arriva mai al pullman (misurato: foto del gala' al posto della parata) */
async function apriParata(clubHex, glb) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } });
  await installCdnRoutes(page);
  page.on('pageerror', e => guasti.push('pageerror: ' + String(e).slice(0, 140)));
  await page.addInitScript(([glb, rosso]) => { window.__CPM_GLB = glb; if (rosso) window.__CPM_NO_G705 = 1; }, [glb, !!process.env.CPM_NO705]);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForFunction(() => typeof window.__CPM_PARATA198_C === 'function', null, { timeout: 60000 });
  await page.evaluate(([hex, extra]) => { Object.assign(window, extra);
    document.body.innerHTML = '<div id="parata" style="position:fixed;inset:0"></div>';
    const club = { id: 'sal', n: 'FC Salernum', a: 'SAL', p: 60, c: hex, c2: '#f5f5f4', nat: '🇮🇹', lg: 'Lega A' };
    ReactDOM.createRoot(document.getElementById('parata')).render(React.createElement(window.__CPM_PARATA198_C, { club, euroWin: false, avatarId: 0, heroNum: 10 }));
  }, [clubHex, JSON.parse(process.env.CPM_EXTRA || '{}')]);
  for (let t = 0; t < 90; t++) { await sleep(1000); const ok = await page.evaluate(g => { const P = window.__CPM_PARATA; if (!P || !P.cam) return false; if (!g) return true; return P.cg23 >= 8 && (!P.g705 || P.g705.pronta); }, glb); if (ok) break; }
  return page;
}
const page = await apriParata(process.env.CPM_HEX || '#6c1f2e', GLB);
const SH = [[12.5,8.8,25],[-17.5,3.3,33],[-5.5,7.4,19]];
const righe = [];
for (let k = 0; k < +(process.env.CPM_N || 30); k++) {
  const info = await page.evaluate(() => { const P = window.__CPM_PARATA; if (!P || !P.cam) return null; const c = P.cam.position;
    return { x: +c.x.toFixed(1), y: +c.y.toFixed(1), z: +c.z.toFixed(1), glb: P.glb, g705: P.g705 ? { pronta: P.g705.pronta, tifosi: P.g705.tifosi } : null,
      aperta: /LA PARATA/.test(document.body.innerText || '') }; });
  const png = PNG.sync.read(await page.screenshot({ type: 'png' }));
  let s = 0, n = 0, sc = 0;
  for (let y = 0; y < png.height; y += 3) for (let x = 0; x < png.width; x += 3) { const i = (png.width * y + x) << 2;
    const l = 0.2126 * png.data[i] + 0.7152 * png.data[i + 1] + 0.0722 * png.data[i + 2]; s += l; n++; if (l < 24) sc++; }
  let shot = -1, best = 1e9; if (info) SH.forEach((p, j) => { const d = Math.hypot(p[0]-info.x, p[1]-info.y, p[2]-info.z); if (d < best) { best = d; shot = j; } });
  const r = { k, media: +(s/n).toFixed(1), scuri: +(100*sc/n).toFixed(1), shot, dist: +best.toFixed(1), info };
  righe.push(r); console.log(JSON.stringify(r));
  await sleep(+(process.env.CPM_PASSO || 1000));
}
if (process.env.CPM_FOTO) await page.screenshot({ path: process.env.CPM_FOTO });
const per = {}; for (const r of righe) if (r.dist < 3) (per[r.shot] = per[r.shot] || []).push(r.media);
const med = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
console.log(`\nGLB ${GLB ? 'acceso' : 'spento'} · mediana per inquadratura (campioni lontani da transizioni):`);
for (const j of Object.keys(per)) console.log(`  inquadratura ${j}: mediana ${med(per[j])} su ${per[j].length} campioni (min ${Math.min(...per[j])} · max ${Math.max(...per[j])})`);
console.log('  tutte: mediana ' + med(righe.map(r => r.media)));
if (guasti.length) console.log(guasti.join('\n'));
await b.close(); srv.close();
