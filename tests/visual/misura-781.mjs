#!/usr/bin/env node
/* SONDA giro 781 (PO-988) — perche' il braccio verde607 a volte vede 1 intercetto su 2. Per ogni giro di gi158/fail con tackle-3 imposta
   stampa TUTTI gli interventi (src, fotogrammi a peso>=0,5, minimo) e le righe grezze della scivolata dell'avversario, piu' il tempo di scena.
   Uso: node misura-781.mjs [ripetizioni] */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene598, interventi598 } from './misura-598.mjs';
const N = +process.argv[2] || 3; const srv = await startServer(); const b = await launchBrowser();
for (let k = 0; k < N; k++) {
  const R = await scene598(b, srv.address().port, { flags: '', scene: [158], esiti: ['fail', 'fail'], nome: 'Piede607', forza: { tackle: 'mx-soccer-tackle-3' }, tempoScena: true, prima: 1.2, dopo: 3.5 });
  const I = interventi598(R.righe); const per = {};
  for (const r of R.righe) if (!r.e) { const q = (per[r.g] = per[r.g] || {}); q[r.clip + '|' + r.src + '|' + r.i] = (q[r.clip + '|' + r.src + '|' + r.i] || 0) + 1; }
  console.log(`corsa ${k + 1}: fps ${R.fps} attese ${JSON.stringify(R.attese)} tetti ${JSON.stringify(R.tetti)} fini ${JSON.stringify(R.fini.map(x => [x.k, x.s]))}`);
  console.log('  interventi', JSON.stringify(I.map(x => [x.g, x.e, x.src, x.n, +x.min.toFixed(2)])));
  console.log('  p598', JSON.stringify((R.p598 || []).filter(x => x.taglio).map(x => [x.k, x.act, +(x.fd || 0).toFixed(2)])), 'int640', R.int640.length, 'righe', JSON.stringify(per));
}
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
