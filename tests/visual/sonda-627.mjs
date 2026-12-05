#!/usr/bin/env node
/* SONDA del giro 627 (PO-783, chiazze scure sulle guance al tramonto) — non e' un guardiano.
   Ritiro al tramonto, corpi accesi, foto del testimone 532 (resa con le luci e ritratto cotto sugli STESSI pixel).
   PROVE (sulla STESSA pagina): on · sole0 (sole del tramonto spento) · foto0 (pannello del fotografo spento) · liscia (normali delle guance
   mediate sui vicini, ITER volte) · stat (stampa le normali della zona guance).
   Stampa per foto: % pixel oltre SOGLIA L* sotto il ritratto (tolta la mediana) nelle guance (colonne <30 % e >70 %, righe 25-95 %), griglia 6x8. */
import { startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { apriRitiro, attendiPronta, vaiAllaFoto } from './misura-489.mjs';
import { passata, lab } from './misura-532.mjs';
import { PNG } from 'pngjs';
import fs from 'node:fs';
const OUT = process.env.OUT || '/tmp/g627/ab'; fs.mkdirSync(OUT, { recursive: true });
const SOGLIA = +(process.env.SOGLIA || 12);
export function guance(resa, rit, soglia = SOGLIA) { const A = PNG.sync.read(Buffer.from(resa.split(',')[1], 'base64')), B = PNG.sync.read(Buffer.from(rit.split(',')[1], 'base64'));
  const W = B.width, H = B.height, px = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, r = [B.data[i], B.data[i + 1], B.data[i + 2]]; if (r[1] > 200 && r[0] < 60 && r[2] < 60) continue;
    px.push([x / W, y / H, lab([A.data[i], A.data[i + 1], A.data[i + 2]])[0] - lab(r)[0]]); }
  if (!px.length) return null; const s = px.map(p => p[2]).sort((a, b) => a - b), m0 = s[s.length >> 1];
  const G = Array.from({ length: 8 }, () => Array(6).fill(0)), N = Array.from({ length: 8 }, () => Array(6).fill(0)); let n = 0, k = 0, ns = 0, ks = 0, nd = 0, kd = 0;
  for (const [u, v, d] of px) { const sc = d - m0 < -soglia, gu = v >= 0.25 && v < 0.95 && (u < 0.3 || u >= 0.7); if (gu) { n++; if (sc) k++; if (u < 0.3) { ns++; if (sc) ks++; } else { nd++; if (sc) kd++; } }
    const gy = Math.min(7, v * 8 | 0), gx = Math.min(5, u * 6 | 0); N[gy][gx]++; if (sc) G[gy][gx]++; }
  const p = (a, b) => b >= 300 ? +(100 * a / b).toFixed(2) : null;
  return { guance: p(k, n), sx: p(ks, ns), dx: p(kd, nd), griglia: G.map((r, i) => r.map((kk, j) => N[i][j] ? Math.round(100 * kk / N[i][j]) : -1).join(' ')) }; }
if (import.meta.url === `file://${process.argv[1]}`) {
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const w = { __CPM_GLB: true, __CPM_TOD: process.env.TOD || 'dusk' }; for (const f of (process.env.FLAG || '').split(',').filter(Boolean)) w[f] = 1;
const { ctx, page } = await apriRitiro(b, port, w);
await attendiPronta(page);
await page.waitForFunction(() => { const D = window.__CPM_R481_DBG; return D && D.uomini.length && D.uomini.every(u => { const h = u.av.userData.cpmNativeHair; return h && h.applied; }); }, null, { timeout: 60000 }).catch(() => {});
await vaiAllaFoto(page); await sleep(3000);
await page.waitForFunction(() => { const D = window.__CPM_R481_DBG; return D && D.uomini.every(u => { const U = u.av.userData.testa470; return !u.av.userData.chi240 || !u.av.userData.chi240.nome || (U && U.pronta); }); }, null, { timeout: 90000 }).catch(() => {});
const PROVE = (process.env.PROVE || 'on,sole0,foto0,liscia').split(','), ITER = +(process.env.ITER || 3), Z = (process.env.ZONA || '0.03,0.095,1.52,1.65,0.0').split(',').map(Number);
for (let j = 0; j < PROVE.length; j++) { const p = PROVE[j];
  const info = await page.evaluate(([k, ITER, Z]) => { const D = window.__CPM_R481_DBG, S = TESTE470, out = {};
    D.scene.traverse(o => { if (o.isDirectionalLight) { if (o.userData.i627 == null) o.userData.i627 = o.intensity; o.intensity = o.userData.i627;
      const c = o.color.getHexString(); if (k === 'sole0' && c === 'ffb478') o.intensity = 0; if (k === 'foto0' && c === 'ffd2a8') o.intensity = 0; } });
    D.uomini.forEach(u => u.av.traverse(m => { if (!m.isMesh || !m.userData.chioma470) return; const A = m.geometry.attributes.normal; if (!m.userData.n627) m.userData.n627 = A.array.slice();
      const P = m.geometry.attributes.position.array, N = A.array, N0 = m.userData.n627; N.set(N0); const n = P.length / 3;
      const zona = i => { const x = Math.abs(P[i*3] - S.CX), y = P[i*3+1], z = P[i*3+2]; return x >= Z[0] && x <= Z[1] && y >= Z[2] && y <= Z[3] && z >= Z[4]; };
      if (k === 'stat' && !out.stat) { let c = 0, dmax = 0, sd = 0, nd = 0; const I = m.geometry.index.array; const key = i => P[i*3].toFixed(5) + ',' + P[i*3+1].toFixed(5) + ',' + P[i*3+2].toFixed(5); const pos = new Map();
        for (let i = 0; i < n; i++) if (zona(i)) { c++; const kk = key(i); const o = pos.get(kk); if (o != null) { const dd = Math.acos(Math.max(-1, Math.min(1, N[i*3]*N[o*3] + N[i*3+1]*N[o*3+1] + N[i*3+2]*N[o*3+2]))); dmax = Math.max(dmax, dd); } else pos.set(kk, i); }
        for (let t = 0; t < I.length; t += 3) { const a = I[t], bb = I[t+1], cc = I[t+2]; if (!zona(a)) continue; for (const [x, y] of [[a, bb], [bb, cc], [cc, a]]) { const d = Math.acos(Math.max(-1, Math.min(1, N[x*3]*N[y*3] + N[x*3+1]*N[y*3+1] + N[x*3+2]*N[y*3+2]))); sd += d; nd++; } }
        out.stat = { vertici: c, doppiDivergenti_rad: +dmax.toFixed(3), angoloMedioSpigolo_gradi: +(sd / nd * 57.3).toFixed(1), triangoli: I.length / 3, n }; }
      if (k === 'liscia' || k.startsWith('liscia+')) { const I = m.geometry.index.array; const adj = Array.from({ length: n }, () => []);
        for (let t = 0; t < I.length; t += 3) { const a = I[t], bb = I[t+1], cc = I[t+2]; adj[a].push(bb, cc); adj[bb].push(a, cc); adj[cc].push(a, bb); }
        const key = i => P[i*3].toFixed(5) + ',' + P[i*3+1].toFixed(5) + ',' + P[i*3+2].toFixed(5); const grp = new Map(); for (let i = 0; i < n; i++) { const kk = key(i); (grp.get(kk) || grp.set(kk, []).get(kk)).push(i); }
        let cur = Float32Array.from(N);
        for (let it = 0; it < ITER; it++) { const nx = Float32Array.from(cur);
          for (let i = 0; i < n; i++) { if (!zona(i)) continue; let a = cur[i*3], bb = cur[i*3+1], cc = cur[i*3+2]; const vic = []; for (const s of grp.get(key(i))) vic.push(...adj[s]);
            for (const v of vic) { a += cur[v*3]; bb += cur[v*3+1]; cc += cur[v*3+2]; } const q = Math.hypot(a, bb, cc) || 1; nx[i*3] = a/q; nx[i*3+1] = bb/q; nx[i*3+2] = cc/q; }
          cur = nx; }
        N.set(cur); }
      if (k.includes('radiale')) { const KR = +(k.split(':')[1] || 0.5); for (let i = 0; i < n; i++) { if (!zona(i)) continue; const x = P[i*3] - S.CX, dz = P[i*3+2] - S.CZ, l = Math.hypot(x, dz) || 1;
          let a = N[i*3] * (1 - KR) + x / l * KR, bb = N[i*3+1] * (1 - KR), cc = N[i*3+2] * (1 - KR) + dz / l * KR; const q = Math.hypot(a, bb, cc) || 1; N[i*3] = a/q; N[i*3+1] = bb/q; N[i*3+2] = cc/q; } }
      A.needsUpdate = true; })); return out; }, [p, ITER, Z]);
  if (info.stat) console.log('stat', JSON.stringify(info.stat));
  await sleep(800);
  const r = await passata(page, 'ritiro', 6);
  (r.foto || []).forEach((f, i) => { for (const t of ['resa', 'ritratto']) fs.writeFileSync(`${OUT}/ab${j}-${p}-${i}-${t}.png`, Buffer.from(f[t].split(',')[1], 'base64'));
    const m = guance(f.resa, f.ritratto); console.log(p, i, 'guance', m && m.guance, 'sx', m && m.sx, 'dx', m && m.dx); if (process.env.GRIGLIA && m) m.griglia.forEach(r => console.log('   ', r)); });
}
await ctx.close(); await b.close(); srv.close(); }
