#!/usr/bin/env node
/* [giro 507 · PO-713] SONDA (copia di vicino-502): il volto DA VICINO sul banco delle teste (teste-470.html), come vicino-488.mjs ma col braccio di confronto
   del giro 491 (window.__CPM_NO_G493): riga alta 502 (window.__CPM_NO_G507), riga bassa 507; figurina in testa a ogni riga.
   Uso: node vicino-488.mjs · CPM_SOLO=12,15 · CPM_LOD=lod0 · CPM_ORE=giorno,notte · CPM_FUORI=cartella · CPM_LATO=px · CPM_D=distanza */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs'; import { PNG } from 'pngjs';
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const PELLE = JSON.parse(fs.readFileSync(new URL('../../tools/ritratti/pelle-225.json', import.meta.url)));
const SOLO = (process.env.CPM_SOLO || '12,15,9').split(',').map(Number), LOD = process.env.CPM_LOD || 'lod0', FUORI = process.env.CPM_FUORI || 'out', L = +(process.env.CPM_LATO || 420), ORE = (process.env.CPM_ORE || 'giorno').split(','), D = +(process.env.CPM_D || 0.72), PREF = process.env.CPM_PREF || 'vicino-507', TRAMA = process.env.CPM_TRAMA === '1', UNO = process.env.CPM_UNO === '1';
const VISTE = (process.env.CPM_VISTE || '0,45,90').split(',').map(Number);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const png = u => PNG.sync.read(Buffer.from(u.split(',')[1], 'base64'));
async function braccio(no488) { const ctx = await b.newContext({ viewport: { width: 700, height: 700 } }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(([no, tr, dy, no91]) => { if (no) window.__CPM_NO_G507 = 1; if (tr) window.__LAB_TRAMA = 1; if (dy) window.__LAB_DY = dy; if (no91) window.__CPM_NO_G491 = 1; }, [no488, TRAMA, +(process.env.CPM_DY || 0), process.env.CPM_PRIMA === '488' && no488]);
  if (process.env.CPM_K502) await p.addInitScript(x => { window.__CPM_K502 = JSON.parse(x); }, process.env.CPM_K502); if (process.env.CPM_K507 && !no488) await p.addInitScript(x => { window.__CPM_K507 = JSON.parse(x); }, process.env.CPM_K507);/* [giro 502] prove dei fili dal banco */
  await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 }); { const e = await p.evaluate(() => window.LAB_ERR); if (e) { console.log(e); process.exit(1); } }
  const out = {}; for (const n of SOLO) { const v = MAN.find(x => +x.id.replace(/\D/g, '') === n);
    out[n] = await p.evaluate(async ([n, file, pelle, lod, VISTE, L, ORE, D, TRAMA]) => { const c = await LAB.corpo(lod); LAB.mostra(lod); const R = { foto: {} }; via470(c.av); await new Promise(r => setTimeout(r, 60));
      R.fig = await new Promise(res => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = cv.height = L; cv.getContext('2d').drawImage(im, 0, 0, L, L); res(cv.toDataURL('image/png')); }; im.src = file; });
      const t0 = performance.now(); testa470(c.av, { n, file, p: pelle }); while (!(c.av.userData.testa470 && c.av.userData.testa470.pronta && c.av.userData.testa470.geo) && performance.now() - t0 < 30000) await new Promise(r => setTimeout(r, 30));
      R.ms = Math.round(performance.now() - t0); R.err = window.__CPM_ERR470 || null; const U = c.av.userData.testa470; R.note = U && U.rit && U.rit.note488 || null;
      for (const ora of ORE) { LAB.luce(ora); R.foto[ora] = VISTE.map(az => LAB.scatta(lod, az, 0, D, L)); }
      if (TRAMA && U && U.rit && U.rit.cotta) R.trama = U.rit.cotta.cv.toDataURL('image/png'); return R; }, [n, '../../' + v.file, PELLE[n] || null, LOD, VISTE, L, ORE, D, TRAMA]);
    if (out[n].err) console.log('⚠️', n, out[n].err); }
  await ctx.close(); if (err.length) console.log('errori di pagina:', err.slice(0, 3)); return out; }
const A = UNO ? null : await braccio(true), B = await braccio(false); await b.close(); srv.close();
for (const n of SOLO) for (const ora of ORE) { const righe = UNO ? [B[n]] : [A[n], B[n]], W = 20 + (L + 10) * (VISTE.length + 1), H = 10 + righe.length * (L + 10), sh = new PNG({ width: W, height: H }); for (let i = 0; i < W * H; i++) { sh.data[i * 4] = sh.data[i * 4 + 1] = sh.data[i * 4 + 2] = 17; sh.data[i * 4 + 3] = 255; }
  righe.forEach((r, ri) => [r.fig, ...r.foto[ora]].forEach((u, ci) => { const im = png(u); PNG.bitblt(im, sh, 0, 0, Math.min(L, im.width), Math.min(L, im.height), 10 + ci * (L + 10), 10 + ri * (L + 10)); }));
  const f = `${FUORI}/${PREF}-${ora}-${n}${LOD === 'lod0' ? '' : '-' + LOD}.png`; fs.writeFileSync(f, PNG.sync.write(sh)); console.log(f, B[n].ms + ' ms', B[n].note ? JSON.stringify(B[n].note) : '');
  if (TRAMA && B[n].trama) fs.writeFileSync(`${FUORI}/${PREF}-trama-${n}.png`, Buffer.from(B[n].trama.split(',')[1], 'base64')); }
