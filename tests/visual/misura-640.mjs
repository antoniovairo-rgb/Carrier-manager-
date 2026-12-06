#!/usr/bin/env node
/* SONDA giro 640 (PO-807) — dopo un passaggio intercettato: parte una seconda scivolata? quanto si allontana il pallone dal punto
   dell'intercetto, e a che distanza resta da chi l'ha intercettato a fine esito? Testimone __CPM_INT640 (src/12, ramo del passaggio perso).
   Uso: node misura-640.mjs · CPM_SCENE=18,47,111,158,47,47,47 · CPM_FLAG=__CPM_NO_G640 */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene598, interventi598 } from './misura-598.mjs';
export async function sequenza640(b, port, { flags = '', scene = [18, 47, 111, 158, 47, 47, 47], ...extra } = {}) { /* [giro 663] extra: tempoScena/prima/tetto */
  const R = await scene598(b, port, { flags, scene, esiti: ['fail'], nome: 'Piede640', ...extra });
  const I = interventi598(R.righe); const pf = I.filter(x => !x.e && x.src === 'passfail' && x.n >= 3);
  return { R, I, pf, int: (R.int640 || []).filter(x => x.int) };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const b = await launchBrowser();
  const { R, pf, int } = await sequenza640(b, srv.address().port, { flags: process.env.CPM_FLAG || '', scene: (process.env.CPM_SCENE || '18,47,111,158,47,47,47').split(',').map(Number) });
  console.log('giri', R.giri.join(' '), '| errori', R.errori.length, R.errori[0] || '', '| glb', R.glb);
  for (const x of R.int640 || []) console.log(`  ${x.k} intercettore ${x.int} · seconda scivolata ${x.sec} · spinta al pallone ${(+x.vz).toFixed(1)} u/s di lato, ${(+x.vy).toFixed(1)} in alto · di lato max ${(+(x.dz||0)).toFixed(2)} u · strada max ${(+x.dmax).toFixed(2)} u · dal difensore max ${(+(x.dimx||0)).toFixed(2)} u, a fine esito ${x.dint == null ? '—' : (+x.dint).toFixed(2)} u`);
  console.log('seconde scivolate (passfail) viste dalle ossa:', pf.map(x => x.g + ' ' + x.min.toFixed(2)).join(' · ') || 'nessuna');
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
}
