#!/usr/bin/env node
/* [giro 597 · PO-761] FOTO PRIMA/DOPO, senza nomi, banco teste-470.html (luce piatta). Per ogni testa una riga:
   figurina · di fronte quasi ortografica prima / dopo · tre quarti prima / dopo · nuca prima / dopo.
   «prima» = window.__CPM_NO_G597 (giro 589), «dopo» = giro 597. Uso: node foto-597.mjs <png> · CPM_CAMP=230,516,4,21 */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import { PNG } from 'pngjs';
import fs from 'node:fs';
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const PELLE = JSON.parse(fs.readFileSync(new URL('../../tools/ritratti/pelle-225.json', import.meta.url)));
const man = n => MAN.find(x => +x.id.replace(/\D/g, '') === +n);
const camp = (process.env.CPM_CAMP || '230,516,918,444,4,21,28,2').split(',').map(Number), outF = process.argv[2] || 'out/g597-foto.png', L = 300;
async function scatti(no) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const ctx = await b.newContext({ viewport: { width: 400, height: 400 } }); await installCdnRoutes(ctx); const p = await ctx.newPage();
  await p.addInitScript(no => { if (no) window.__CPM_NO_G597 = 1; }, no);
  await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 });
  await p.evaluate(() => new Promise(r => _prep470(r)));
  const out = {};
  for (const n of camp) { const mm = man(n); if (!mm) continue;
    out[n] = await p.evaluate(async ([n, file, pelle, L]) => { const c = await LAB.corpo('lod0'); LAB.mostra('lod0'); via470(c.av); testa470(c.av, { n, file, p: pelle }); const t0 = performance.now();
      while (!(c.av.userData.testa470 && c.av.userData.testa470.pronta && c.av.userData.testa470.geo) && performance.now() - t0 < 40000) await new Promise(r => setTimeout(r, 30));
      LAB.luce('piatta'); const d0 = 0.72; LAB.cam.fov = 4; LAB.cam.updateProjectionMatrix(); const fronte = LAB.scatta('lod0', 0, 0, d0 * Math.tan(10 * Math.PI / 180) / Math.tan(2 * Math.PI / 180), L);
      LAB.cam.fov = 20; LAB.cam.updateProjectionMatrix(); const tq = LAB.scatta('lod0', 40, 0, d0, L), dietro = LAB.scatta('lod0', 180, 0, d0, L);
      const fig = await new Promise(res => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = cv.height = L; cv.getContext('2d').drawImage(im, 0, 0, L, L); res(cv.toDataURL('image/png')); }; im.src = file; });
      return { fig, fronte, tq, dietro }; }, [n, '../../' + mm.file, PELLE[n] || null, L]); }
  await ctx.close(); await b.close(); srv.close(); return out; }
const [A, B] = await Promise.all([scatti(true), scatti(false)]);
const dec = u => PNG.sync.read(Buffer.from(u.split(',')[1], 'base64')), S = 200, G = 6, righe = camp.filter(n => A[n] && B[n]);
const sh = new PNG({ width: 7 * S + 6 * G, height: righe.length * S + (righe.length - 1) * G }); sh.data.fill(40);
const metti = (img, ox, oy) => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const sx = Math.floor(x * img.width / S), sy = Math.floor(y * img.height / S), i = (sy * img.width + sx) * 4, o = ((oy + y) * sh.width + ox + x) * 4; sh.data[o] = img.data[i]; sh.data[o + 1] = img.data[i + 1]; sh.data[o + 2] = img.data[i + 2]; sh.data[o + 3] = 255; } };
righe.forEach((n, k) => { const oy = k * (S + G); [A[n].fig, A[n].fronte, B[n].fronte, A[n].tq, B[n].tq, A[n].dietro, B[n].dietro].forEach((u, c) => metti(dec(u), c * (S + G), oy)); });
fs.writeFileSync(outF, PNG.sync.write(sh)); console.log('foto:', outF, 'righe', righe.length);
