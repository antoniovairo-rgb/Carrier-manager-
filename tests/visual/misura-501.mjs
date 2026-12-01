#!/usr/bin/env node
/* [giro 501] SONDA (non guardiano): rigioca scene di prestacco-422 N volte e dice DOVE nasce lo scatto della testa.
   CPM_CASI501="108:0:2,48:1:2" (gi:azione:prova, prova 2 = TARDI 442, 1 = PROVA 422, 0 = naturale) · CPM_RIP=5 · CPM_PAR=3
   Per ogni scena: scatto, tempo dal contatto, fotogramma, gesto/peso/clip prima e dopo, e la strada della testa nei 3 fotogrammi attorno. */
import path from 'node:path'; import fs from 'node:fs';
import { startServer, launchBrowser, __dirname } from './lib/harness.mjs';
import { scena, giudica } from './testa-342.mjs';
const CASI = (process.env.CPM_CASI501 || '108:0:2').split(',').map(x => x.split(':').map(Number));
const RIP = +(process.env.CPM_RIP || 3); const OUT = path.join(__dirname, '..', 'out', 'giro501'); fs.mkdirSync(OUT, { recursive: true });
const lav = []; for (let r = 0; r < RIP; r++) for (const [gi, k, pv] of CASI) lav.push({ gi, k, pv, r });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const out = [];
let idx = 0; const worker = async () => { while (idx < lav.length) { const L = lav[idx++]; const o = { W: {}, w422: {}, cattura: {}, apertura: {} };
  if (L.pv) o.extra = L.pv === 2 ? ['__CPM_TESTA422_PROVA', '__CPM_PROVA442_TARDI'] : ['__CPM_TESTA422_PROVA'];
  const t0 = Date.now(); const r = await scena(b, port, L.gi, L.k, 'success', o); r.sec = Math.round((Date.now() - t0) / 1000);
  const W = o.W.v; let det = null;
  if (W && W.f && !r.err) { const F = W.f; let best = 0, bi = -1; for (let i = 1; i < F.length; i++) { const dt = F[i][0] - F[i - 1][0]; if (dt < 1e-5) continue; const rel = F[i][0] - r.tc; if (Math.abs(rel) > 1.2) continue; const v = Math.hypot(F[i][2] - F[i - 1][2], F[i][3] - F[i - 1][3], F[i][4] - F[i - 1][4]) / dt; if (v > best) { best = v; bi = i; } }
    if (bi > 0) det = [-2, -1, 0, 1].map(o2 => { const i = bi + o2; if (i < 1 || i >= F.length) return null; const f = F[i], g = F[i - 1]; return { i, rel: +(f[0] - r.tc).toFixed(3), dt: +(f[0] - g[0]).toFixed(4), v: +(Math.hypot(f[2] - g[2], f[3] - g[3], f[4] - g[4]) / Math.max(1e-5, f[0] - g[0])).toFixed(2), dx: +(f[2] - g[2]).toFixed(3), dy: +(f[3] - g[3]).toFixed(3), dz: +(f[4] - g[4]).toFixed(3), pdx: +(f[8] - g[8]).toFixed(3), pdz: +(f[10] - g[10]).toFixed(3), py: +f[9].toFixed(3), g: f[21], ct: f[22], gw: f[24], act: f[25], ws: f[29] }; });
    fs.writeFileSync(path.join(OUT, `dump-gi${L.gi}-a${L.k}-p${L.pv}-r${L.r}.json`), JSON.stringify(W)); }
  const m = giudica(r); r.apertura = o.apertura.v; out.push({ ...L, apertura: r.apertura, scattoCel: r.scattoCel, nCel: r.nCel, sec: r.sec, scatto: r.scatto, tScatto: r.tScatto, dCont: r.dCont, scPicco: r.scPicco, m, det, err: r.err, diag: r.diag });
  console.log(`${m.length ? 'NO' : 'ok'} gi${L.gi} a${L.k} p${L.pv} r${L.r} (${r.sec}s, apertura ${r.apertura} ms): scatto ${r.scatto} a ${r.tScatto} s · esultanza esclusa ${r.nCel} fotogrammi, max ${r.scattoCel} · dCont ${r.dCont} · scPicco ${r.scPicco}${m.length ? ' — ' + m.join(' · ') : ''}`);
  if (det) console.log('   ' + det.filter(Boolean).map(x => JSON.stringify(x)).join('\n   ')); } };
await Promise.all(Array.from({ length: +(process.env.CPM_PAR || 3) }, worker));
await b.close(); srv.close();
fs.writeFileSync(path.join(OUT, `misura-${Date.now()}.json`), JSON.stringify(out, null, 1));
const sc = out.filter(x => x.scatto != null).map(x => x.scatto).sort((a, c) => a - c);
console.log(`\nscene ${out.length} · scatto min ${sc[0]} mediana ${sc[sc.length >> 1]} max ${sc[sc.length - 1]} · fuori ${out.filter(x => x.m.length).length}`);
process.exit(0);
