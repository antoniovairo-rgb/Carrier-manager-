#!/usr/bin/env node
/* SONDA giro 626 (PO-789) — gi47 con esito fallito, nella sequenza del guardiano piede-598: per ogni scivolata di un avversario stampa
   piede-pallone e, se oltre CPM_SOGLIA (1,0 u), i fotogrammi (fase, clip, t, radice, piede, pallone, quota).
   Uso: node misura-626.mjs · CPM_SCENE=18,47,111,158,47,47,47 · CPM_ESITO=fail · CPM_FLAG=__CPM_NO_G626 · CPM_FOTO=1 */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene598, interventi598 } from './misura-598.mjs';
export async function sequenza626(b, port, { flags = '', scene = [18, 47, 111, 158, 47, 47, 47], esiti = ['fail'] } = {}) {
  const R = await scene598(b, port, { flags, scene, esiti, nome: 'Piede626' }); return { R, I: interventi598(R.righe) };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const b = await launchBrowser(); const soglia = +(process.env.CPM_SOGLIA || 1.0);
  const { R, I } = await sequenza626(b, srv.address().port, { flags: process.env.CPM_FLAG || '', scene: (process.env.CPM_SCENE || '18,47,111,158,47,47,47').split(',').map(Number), esiti: (process.env.CPM_ESITO || 'fail').split(',') });
  console.log('giri', R.giri.join(' '), '| errori', R.errori.length, R.errori[0] || '', '| glb', R.glb);
  console.log('scarto a fine arco del taglio:', (R.fin626 || []).map(x => x.scarto.toFixed(2) + (x.tocco ? 'T' : '')).join(' ') || '—');
  for (const x of I) { if (x.e || x.n < 5) continue; console.log(`  ${x.g.padEnd(12)} #${String(x.i).padEnd(2)} ${x.clip.padEnd(19)} ${x.src.padEnd(10)} righe ${String(x.n).padEnd(3)} piede-pallone ${x.min.toFixed(2)} (pianta ${x.hmin} · radice ${x.radice} · y ${x.pyMin})`);
    if (process.env.CPM_FOTO && x.min > soglia) for (const r of R.righe.filter(r => r.g === x.g && r.i === x.i && r.clip === x.clip && (r.src || '') === (x.src === '?' ? '' : x.src))) console.log('     ', r.fase, 't', r.t, 'w', r.w, 'radice', r.rx, r.rz, 'piede', r.fpx, r.fpz, r.fpy, 'pallone', r.bx, r.bz, r.py, 'pp', r.pp); }
  if (process.env.CPM_P598) { const fs = await import('fs'); fs.writeFileSync(process.env.CPM_P598, JSON.stringify({ p598: R.p598, righe: R.righe })); }
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
}
