#!/usr/bin/env node
/* SONDA giro 680 (PO-792) — gi62 «di prima» provocato (+11): quanto esce dal palo e quanta SCENA e' passata fra forzatura e scelta.
   CPM_N=n tiri · CPM_PAR=n · CPM_CARICO=n processi a vuoto · CPM_TS=1 → attesa in tempo di scena (CPM_PRIMA s) · CPM_ROSSO=1 · CPM_PZ */
import { spawn } from 'node:child_process';
import { startServer } from './lib/harness.mjs';
import { tiro, misura } from './misura-367.mjs';
const N = +(process.env.CPM_N || 6), PAR = +(process.env.CPM_PAR || 3), TS = !!process.env.CPM_TS, PRIMA = +(process.env.CPM_PRIMA || 1.5);
const SC = { gi: process.env.CPM_GI || '62', ai: process.env.CPM_AI || '1', fam: 'di-prima' }, PZ = process.env.CPM_PZ === 'nat' ? null : +(process.env.CPM_PZ || 11);
const carico = []; for (let i = 0; i < (+process.env.CPM_CARICO || 0); i++) carico.push(spawn(process.execPath, ['-e', 'for(;;){}'], { stdio: 'ignore' }));
const srv = await startServer(); const port = srv.address().port; let nx = 0; const out = [];
await Promise.all(Array.from({ length: PAR }, async () => { while (nx < N) { nx++;
  const o = await tiro(null, port, SC, { rosso: !!process.env.CPM_ROSSO, pz: PZ, tempoScena: TS, prima: PRIMA, giri: +(process.env.CPM_GIRI || 0) }); const m = misura(o); const w = o.w367 || {};
  out.push(m.lato); const R = o.R || [], iK = R.findIndex(r => r.at && r.aT >= 0); const K = R[iK] || {};
  if (process.env.CPM_TRACCIA) console.log('    traccia z portiere (ogni 8 fotogrammi: gz/guide gn g1z g2z/tl/bersaglio ez/commesso cz/palla bz): ' + R.slice(0, iK + 1).filter((r, i) => i % 8 === 0 || i === iK).map(r => `${r.gz}/${r.gn}:${r.g1z}:${r.g2z}/${r.tl}/${r.ez}/${r.cz}/${r.bz}`).join('  '));
  console.log(`    calcio a ${iK >= 0 ? (K.ck - R[0].ck).toFixed(2) : '?'} s di scena dalla scelta (${iK} fotogrammi) · portiere al calcio ${K.gx};${K.gz} · alla scelta ${R[0] && R[0].gx};${R[0] && R[0].gz}`);
  console.log(`  scena prima della scelta ${o.sc680 ? o.sc680.s + ' s a ' + o.sc680.fps + ' fps, giri ' + o.sc680.giri + (o.sc680.gk ? ' (bersaglio portiere ' + o.sc680.gk.x + ';' + o.sc680.gk.y + ')' : '') : '—'} · ` + (m.nonGiud ? 'NON GIUDICATO ' + m.nonGiud : `da ${m.dist} m · lato ${m.lato} · bersaglio z ${w.z} (prima ${w.prima}, tetto ${w.tetto}, oltre ${w.oltre}) · dal bersaglio ${m.daBersaglio} · calcio ${m.kx?.toFixed(1)};${m.kz?.toFixed(1)}`)); } }));
console.log('lati:', out.join(' · ')); carico.forEach(c => c.kill()); srv.close(); setTimeout(() => process.exit(0), 200);
