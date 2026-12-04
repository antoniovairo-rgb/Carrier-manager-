#!/usr/bin/env node
/* SONDA del giro 596 (PO-760, ali del naso scure al tramonto) — non e' un guardiano. Ritiro all'ora TOD (default dusk), corpi accesi.
   1) normali dei vertici del naso delle teste cotte (quante guardano in basso);
   2) prove a esclusione sulla STESSA pagina, foto del testimone 532: on (com'e') · terra (terreno dell'emisfero = cielo) ·
      nradiali (normali del naso piegate verso il raggio dal centro della testa, scritte dalla sonda sulla geometria viva). */
import { startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { apriRitiro, attendiPronta, vaiAllaFoto } from './misura-489.mjs';
import { passata } from './misura-532.mjs';
import fs from 'node:fs';
const OUT = process.env.OUT || '/tmp/g596/ab'; fs.mkdirSync(OUT, { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const w = { __CPM_GLB: true, __CPM_TOD: process.env.TOD || 'dusk' }; for (const f of (process.env.FLAG || '').split(',').filter(Boolean)) w[f] = 1;
const { ctx, page } = await apriRitiro(b, port, w);
await attendiPronta(page);
await page.waitForFunction(() => { const D = window.__CPM_R481_DBG; return D && D.uomini.length && D.uomini.every(u => { const h = u.av.userData.cpmNativeHair; return h && h.applied; }); }, null, { timeout: 60000 }).catch(() => {});
await vaiAllaFoto(page); await sleep(3000);
await page.waitForFunction(() => { const D = window.__CPM_R481_DBG; return D && D.uomini.every(u => { const U = u.av.userData.testa470; return !u.av.userData.chi240 || !u.av.userData.chi240.nome || (U && U.pronta); }); }, null, { timeout: 90000 }).catch(() => {});
const st = await page.evaluate(() => { const D = window.__CPM_R481_DBG, S = TESTE470, res = []; D.uomini.forEach(u => u.av.traverse(m => { if (!m.isMesh || !m.userData.chioma470) return;
  const P = m.geometry.attributes.position.array, N = m.geometry.attributes.normal.array; let n = 0, giu = 0, giu5 = 0, mi = 1;
  for (let i = 0; i < P.length / 3; i++) { const x = P[i*3] - S.CX, y = P[i*3+1], z = P[i*3+2]; if (Math.abs(x) > 0.03 || y < 1.575 || y > 1.61 || z < 0.075) continue; n++; const ny = N[i*3+1]; if (ny < -0.3) giu++; if (ny < -0.5) giu5++; if (ny < mi) mi = ny; }
  res.push({ n, giu, giu5, minNy: +mi.toFixed(2) }); })); return res.slice(0, 6); });
console.log('normali del naso (vertici, ny<-0.3, ny<-0.5, minimo):', JSON.stringify(st));
const luci = await page.evaluate(() => { let r = window.__CPM_R481_DBG.uomini[0].av; while (r.parent) r = r.parent; const o = []; r.traverse(l => { if (l.isLight) o.push({ t: l.type, c: l.color.getHexString(), g: l.groundColor ? l.groundColor.getHexString() : null, i: l.intensity, p: l.position ? [l.position.x, l.position.y, l.position.z].map(v => +v.toFixed(1)) : null }); }); return o; });
console.log('luci:', JSON.stringify(luci));
const PROVE = (process.env.PROVE || 'on,terra,on,nradiali').split(',');
for (let j = 0; j < PROVE.length; j++) { const p = PROVE[j];
  await page.evaluate((k) => { const S = TESTE470; let r = window.__CPM_R481_DBG.uomini[0].av; while (r.parent) r = r.parent;
    r.traverse(o => { if (o.isHemisphereLight) { if (!o.userData.g596) o.userData.g596 = o.groundColor.clone(); if (k === 'terra') o.groundColor.copy(o.color); else o.groundColor.copy(o.userData.g596); } });
    window.__CPM_R481_DBG.uomini.forEach(u => u.av.traverse(m => { if (!m.isMesh || !m.userData.chioma470) return; const A = m.geometry.attributes.normal; if (!m.userData.n596) m.userData.n596 = A.array.slice();
      const P = m.geometry.attributes.position.array, N = A.array, N0 = m.userData.n596; N.set(N0);
      if (k === 'nradiali') for (let i = 0; i < P.length / 3; i++) { const x = P[i*3] - S.CX, y = P[i*3+1], z = P[i*3+2]; if (Math.abs(x) > 0.04 || y < 1.57 || y > 1.65 || z < 0.06) continue;
        const dx = x, dy = y - S.CY, dz = z - S.CZ, l = Math.hypot(dx, dy, dz) || 1; let nx = N0[i*3] * 0.3 + dx / l * 0.7, ny = N0[i*3+1] * 0.3 + dy / l * 0.7, nz = N0[i*3+2] * 0.3 + dz / l * 0.7; const q = Math.hypot(nx, ny, nz) || 1; N[i*3] = nx / q; N[i*3+1] = ny / q; N[i*3+2] = nz / q; }
      A.needsUpdate = true; })); }, p);
  await sleep(800);
  const r = await passata(page, 'ritiro', 4);
  (r.foto || []).forEach((f, i) => { for (const t of ['resa', 'ritratto']) fs.writeFileSync(`${OUT}/ab${j}-${p}-${i}-${t}.png`, Buffer.from(f[t].split(',')[1], 'base64')); });
  console.log(p, (r.foto || []).length);
}
await ctx.close(); await b.close(); srv.close();
