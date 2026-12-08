#!/usr/bin/env node
/* SONDA giro 750 (PO-990/995): perche' i limiti di tiri-367 cedono sotto carico. Per ogni tiro: testimone __CPM_TIRI367 (tetto e punto
   scelti dal gioco), misure di misura-367, fps e scena alla scelta, e la fine dell'arco.
   CPM_SCENE=gi:ai:fam[:pz]  CPM_REP  CPM_PAR  CPM_ROSSO=1 */
import { startServer } from './lib/harness.mjs';
import { tiro, misura } from './misura-367.mjs';
const REP = +(process.env.CPM_REP || 3), PAR = +(process.env.CPM_PAR || 3);
const SC = (process.env.CPM_SCENE || '17:2:a-giro:11,62:1:di-prima').split(',').map(s => { const [gi, ai, fam, pz] = s.split(':'); return { sc: { gi, ai, fam }, pz: pz == null || pz === '' ? null : +pz }; });
const f = (x, n = 2) => x == null ? '—' : (+x).toFixed(n);
const srv = await startServer(); const port = srv.address().port; const lav = []; for (const s of SC) for (let r = 0; r < REP; r++) lav.push(s);
let nx = 0; const out = [];
await Promise.all(Array.from({ length: PAR }, async () => { while (nx < lav.length) { const L = lav[nx++];
  const o = await tiro(null, port, L.sc, { rosso: !!process.env.CPM_ROSSO, pz: L.pz, tempoScena: true, prima: 0.3, giri: 4 }); const m = misura(o); const w = o.w367 || {};
  const R = o.R || []; const iK = R.findIndex(r => r.at && r.aT >= 0); const T = iK >= 0 ? R.slice(iK) : []; const iA = T.findIndex(r => !r.at); const A = iA > 0 ? T[iA - 1] : null;
  const passi = T.slice(0, iA > 0 ? iA : T.length).map((r, i, a) => i ? r.ck - a[i - 1].ck : 0).slice(1); const dtMaxX=0; const dtMax = passi.length ? Math.max(...passi) : null;
  const D = iA > 0 ? T.slice(iA) : []; const fin = D.filter(r => r.bx >= (m.GLX || 48.6) - 0.15)[0];
  const rec = { dev: o.dev628, gi: L.sc.gi, pz: L.pz, fps: o.sc680 && o.sc680.fps, giri: o.sc680 && o.sc680.giri, w, k0: T[0] ? { bx: +T[0].bx.toFixed(2), bz: +T[0].bz.toFixed(2), atz: T[0].atz, atx: T[0].atx } : null, A: A ? { bx: +A.bx.toFixed(2), bz: +A.bz.toFixed(2), aT: A.aT } : null, fin: fin ? { bx: +fin.bx.toFixed(2), bz: +fin.bz.toFixed(2) } : null, dtMax, dopo: T.slice(Math.max(0,iA-3), iA+8).map(r => [+(r.ck - T[0].ck).toFixed(3), +r.bx.toFixed(2), +r.bz.toFixed(2), +r.by.toFixed(2), r.at ? 1 : 0, r.pa || '', r.aT, r.aD]), m: { nonGiud: m.nonGiud, dist: m.dist, lato: m.lato, daB: m.daBersaglio, spinta: m.spinta, cz: m.cz, dur: m.durArco } };
  out.push(rec);
  console.log(`gi${rec.gi} pz${L.pz ?? '-'} fps ${rec.fps} giri ${rec.giri} | gioco d ${w.d} tetto ${w.tetto} pz ${w.pz} prima ${w.prima} z ${w.z} oltre ${w.oltre} | sonda d ${f(m.dist,1)} lato ${f(m.lato)} daB ${f(m.daBersaglio)} spinta ${f(m.spinta)} | k0 ${JSON.stringify(rec.k0)} fineArco ${JSON.stringify(rec.A)} arrivo ${JSON.stringify(rec.fin)} dtMax ${f(dtMax,3)} ${m.nonGiud || ''}`);
} }));
if (process.env.CPM_OUT) (await import('node:fs')).writeFileSync(process.env.CPM_OUT, JSON.stringify(out, null, 1));
srv.close(); setTimeout(() => process.exit(0), 200);
