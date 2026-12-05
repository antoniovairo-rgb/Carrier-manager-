#!/usr/bin/env node
/* SONDA del giro 604 (PO-775, orbite e piega sotto le sopracciglia scure al tramonto) — non e' un guardiano.
   Ritiro all'ora TOD (default dusk), corpi accesi. 1) normali dei vertici della zona occhi/sopracciglia delle teste cotte;
   2) prove sulla STESSA pagina (foto del testimone 532): PROVE=on,orbite,... — «orbite» piega le normali della zona verso il raggio
   orizzontale dall'asse della testa (K da env K, default 0.75), scritte dalla sonda sulla geometria viva.
   Stampa per foto: % pixel scuri (oltre 25 L* sotto il ritratto, tolta la mediana) nella finestra del naso e fuori, e una griglia 6x8. */
import { startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { apriRitiro, attendiPronta, vaiAllaFoto } from './misura-489.mjs';
import { passata, lab } from './misura-532.mjs';
import { PNG } from 'pngjs';
import fs from 'node:fs';
const OUT = process.env.OUT || '/tmp/g604/ab'; fs.mkdirSync(OUT, { recursive: true });
export function mappa(resa, rit) { const A = PNG.sync.read(Buffer.from(resa.split(',')[1], 'base64')), B = PNG.sync.read(Buffer.from(rit.split(',')[1], 'base64'));
  const W = B.width, H = B.height, px = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, r = [B.data[i], B.data[i + 1], B.data[i + 2]]; if (r[1] > 200 && r[0] < 60 && r[2] < 60) continue;
    px.push([x / W, y / H, lab([A.data[i], A.data[i + 1], A.data[i + 2]])[0] - lab(r)[0]]); }
  const s = px.map(p => p[2]).sort((a, b) => a - b), m0 = s[s.length >> 1]; const G = Array.from({ length: 8 }, () => Array(6).fill(0)), N = Array.from({ length: 8 }, () => Array(6).fill(0));
  let nn = 0, kn = 0, nf = 0, kf = 0;
  for (const [u, v, d] of px) { const sc = d - m0 < -25, naso = v >= 0.35 && u >= 0.3 && u < 0.8; if (naso) { nn++; if (sc) kn++; } else { nf++; if (sc) kf++; }
    const gy = Math.min(7, v * 8 | 0), gx = Math.min(5, u * 6 | 0); N[gy][gx]++; if (sc) G[gy][gx]++; }
  return { naso: nn ? +(100 * kn / nn).toFixed(2) : null, fuori: nf ? +(100 * kf / nf).toFixed(2) : null, griglia: G.map((r, i) => r.map((k, j) => N[i][j] ? Math.round(100 * k / N[i][j]) : -1).join(' ')) }; }
if (import.meta.url === `file://${process.argv[1]}`) {
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const w = { __CPM_GLB: true, __CPM_TOD: process.env.TOD || 'dusk' }; for (const f of (process.env.FLAG || '').split(',').filter(Boolean)) w[f] = 1;
const { ctx, page } = await apriRitiro(b, port, w);
await attendiPronta(page);
await page.waitForFunction(() => { const D = window.__CPM_R481_DBG; return D && D.uomini.length && D.uomini.every(u => { const h = u.av.userData.cpmNativeHair; return h && h.applied; }); }, null, { timeout: 60000 }).catch(() => {});
await vaiAllaFoto(page); await sleep(3000);
await page.waitForFunction(() => { const D = window.__CPM_R481_DBG; return D && D.uomini.every(u => { const U = u.av.userData.testa470; return !u.av.userData.chi240 || !u.av.userData.chi240.nome || (U && U.pronta); }); }, null, { timeout: 90000 }).catch(() => {});
const st = await page.evaluate(() => { const D = window.__CPM_R481_DBG, S = TESTE470, res = []; D.uomini.forEach(u => u.av.traverse(m => { if (!m.isMesh || !m.userData.chioma470) return;
  const P = m.geometry.attributes.position.array, N = m.geometry.attributes.normal.array; const fasce = {};
  for (let i = 0; i < P.length / 3; i++) { const x = P[i*3] - S.CX, y = P[i*3+1], z = P[i*3+2]; if (Math.abs(x) > 0.065 || y < 1.61 || y > 1.68 || z < 0.03) continue; const k = (Math.round(y * 200) / 200).toFixed(3);
    const f = fasce[k] || (fasce[k] = { n: 0, giu: 0, zmin: 9, zmax: -9 }); f.n++; if (N[i*3+1] < -0.3) f.giu++; f.zmin = Math.min(f.zmin, +z.toFixed(3)); f.zmax = Math.max(f.zmax, +z.toFixed(3)); }
  res.push(fasce); })); return res.slice(0, 2); });
console.log('fasce y (vertici, ny<-0.3, z):', JSON.stringify(st));
const PROVE = (process.env.PROVE || 'on,orbite').split(','), K = +(process.env.K || 0.75), Z = (process.env.ZONA || '0.065,1.615,1.672,0.03').split(',').map(Number);
for (let j = 0; j < PROVE.length; j++) { const p = PROVE[j];
  await page.evaluate(([k, K, Z]) => { const S = TESTE470;
    window.__CPM_R481_DBG.uomini.forEach(u => u.av.traverse(m => { if (!m.isMesh || !m.userData.chioma470) return; const A = m.geometry.attributes.normal; if (!m.userData.n604) m.userData.n604 = A.array.slice();
      const P = m.geometry.attributes.position.array, N = A.array, N0 = m.userData.n604; N.set(N0);
      if (k === 'orbite') for (let i = 0; i < P.length / 3; i++) { const x = P[i*3] - S.CX, y = P[i*3+1], z = P[i*3+2]; if (Math.abs(x) > Z[0] || y < Z[1] || y > Z[2] || z < Z[3]) continue; if (N0[i*3+1] > 0) continue;
        const dz = z - S.CZ, l = Math.hypot(x, dz) || 1; let nx = N0[i*3] * (1 - K) + x / l * K, ny = N0[i*3+1] * (1 - K), nz = N0[i*3+2] * (1 - K) + dz / l * K; const q = Math.hypot(nx, ny, nz) || 1; N[i*3] = nx / q; N[i*3+1] = ny / q; N[i*3+2] = nz / q; }
      A.needsUpdate = true; })); }, [p, K, Z]);
  await sleep(800);
  const r = await passata(page, 'ritiro', 4);
  (r.foto || []).forEach((f, i) => { for (const t of ['resa', 'ritratto']) fs.writeFileSync(`${OUT}/ab${j}-${p}-${i}-${t}.png`, Buffer.from(f[t].split(',')[1], 'base64'));
    const m = mappa(f.resa, f.ritratto); console.log(p, i, 'naso', m.naso, 'fuori', m.fuori); if (process.env.GRIGLIA) m.griglia.forEach(r => console.log('   ', r)); });
}
await ctx.close(); await b.close(); srv.close(); }
