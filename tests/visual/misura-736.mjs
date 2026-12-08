#!/usr/bin/env node
/* SONDA giro 736 (PO-883) — il braccio verde di piede-598: quanti archi del taglio (__CPM_FIN626) e quali, su piu' corse.
   Stessa chiamata del braccio verde (scene 18,47,111,158,30,150,53 · success,fail · tempo di scena). Uso: node misura-736.mjs [corse] */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene598 } from './misura-598.mjs';
const N = +(process.argv[2] || 1); const SCENE = (process.env.CPM_SCENE || '18,47,111,158,30,150,53').split(',').map(Number);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
for (let i = 0; i < N; i++) { const t0 = Date.now();
  const R = await scene598(b, port, { flags: process.env.CPM_FLAG || '', scene: SCENE, nome: process.env.CPM_NOME || 'Piede598verde', tempoScena: true, ...(process.env.CPM_ESITO ? { esiti: process.env.CPM_ESITO.split(',') } : {}) });
  const p = (R.p598 || []); const tagli = new Map(); for (const x of p) if (x.taglio) tagli.set(x.k, (tagli.get(x.k) || 0) + 1);
  console.log(`CORSA ${i + 1} · ${((Date.now() - t0) / 1000).toFixed(0)} s · fps ${R.fps} · tetti ${R.tetti.join(' ') || '—'} · errori ${R.errori.length}`);
  console.log(`  FIN626 ${JSON.stringify(R.fin626)}`);
  console.log(`  INT640 ${JSON.stringify((R.int640 || []).map(x => ({ k: x.k, i: x.i })))}`);
  if (process.env.CPM_DUMP) for (const k of process.env.CPM_DUMP.split(',')) console.log(`  DUMP ${k}: ` + p.filter(x => String(x.k) === k).map(x => `${x.taglio}${x.tocco ? 'T' : ''} fd${x.fd} t${x.t} a${x.aT}/${x.aD}${x.act ? '' : 'X'} b${x.bx},${x.bz},${x.by} tg${x.tx},${x.tz}`).join(' | '));
  console.log(`  P598 taglio per scena ${JSON.stringify([...tagli])} · fini ${JSON.stringify(R.fini.map(x => x.k + ':' + x.s))}`); }
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
