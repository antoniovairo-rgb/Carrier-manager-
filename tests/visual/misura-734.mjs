#!/usr/bin/env node
/* SONDA giro 734 (PO-882) — stampa. Le scene di dribbling gi18/gi19 con esito RIUSCITO producono righe di scivolata nel testimone
   __CPM_SCIV381? Ripete N volte gi18/gi19 riuscite con ogni clip imposta all'intervento (tackle, slide-tackle) e col sorteggio del
   gioco (null), con o senza i rossi del 381. Uso: node misura-734.mjs  CPM_GIRI=3  CPM_FLAG=__CPM_NO_G381A */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene381 } from './misura-381-scene.mjs';
const N = +(process.env.CPM_GIRI || 3), FLAG = process.env.CPM_FLAG || '';
const piano = []; for (let k = 0; k < N; k++) for (const gi of [18, 19]) for (const c of ['tackle', 'slide-tackle', null]) piano.push([gi, 'success', c]);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const R = await scene381(b, port, { flags: FLAG, nome: 'Dribbling734', piano });
const tot = R.righe.length, pc = {}; for (const r of R.righe) { const k = r[3] + (r[2] ? '(eroe)' : ''); pc[k] = (pc[k] || 0) + 1; }
console.log('flag', FLAG || '-', '· glb', R.glb, '· errori', R.errori.length, R.errori[0] || '');
console.log('giri', R.giri.join(' '));
for (const d of R.diag) console.log('diag', JSON.stringify(d));
console.log('righe totali', tot, '· per clip', JSON.stringify(pc));
console.log(tot === 0 ? `ESITO: 0 righe su ${piano.length} giri` : `ESITO: ${tot} righe su ${piano.length} giri`);
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
