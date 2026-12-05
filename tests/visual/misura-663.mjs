#!/usr/bin/env node
/* SONDA giro 663 (PO-827/PO-850) — «perche' piede-598 cambia esito fra una corsa e l'altra?». Gira UN braccio di piede-598 e stampa,
   accanto ai numeri che il guardiano giudica, il passo di scena dei fotogrammi (aDt del testimone __CPM_P598, dt reale, fps) e quante
   scene sono state chiuse dal tetto d'attesa invece che dall'uscita da hl_result.
   Uso: node misura-663.mjs · CPM_BRACCIO=verde|rosso|rosso626|verde607|rosso607 · CPM_FLAG_EXTRA=__CPM_DTFISSO663 · CPM_CARICO=<n processi
   che girano a vuoto, per simulare la catena a due passi> */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene598, interventi598 } from './misura-598.mjs';
import { spawn } from 'node:child_process';
const BR = process.env.CPM_BRACCIO || 'rosso626', EX = process.env.CPM_FLAG_EXTRA || '';
const carico = []; for (let i = 0; i < (+process.env.CPM_CARICO || 0); i++) carico.push(spawn(process.execPath, ['-e', 'for(;;){}'], { stdio: 'ignore' }));
const med = a => { const s = [...a].sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : null; };
const f = (x, n = 2) => x == null ? '—' : (+x).toFixed(n);
const cfg = { verde: { flags: '', scene: [18, 47, 111, 158, 30, 150, 53] }, rosso: { flags: '__CPM_NO_G598', scene: [18, 47, 111, 158, 30, 150, 53] },
  rosso626: { flags: '__CPM_NO_G626', scene: [18, 47, 111, 158, 47, 47, 47], esiti: ['fail'] },
  verde607: { flags: '', scene: [158], esiti: ['fail', 'fail'], forza: { tackle: 'mx-soccer-tackle-3' } }, rosso607: { flags: '__CPM_NO_G607', scene: [158], esiti: ['fail', 'fail'], forza: { tackle: 'mx-soccer-tackle-3' } } }[BR];
const srv = await startServer(); const b = await launchBrowser();
const t0 = Date.now();
const TS = process.env.CPM_PRIMA != null; const R = await scene598(b, srv.address().port, { ...cfg, flags: [cfg.flags, EX].filter(Boolean).join(','), nome: 'Piede663', tempoScena: TS, prima: +process.env.CPM_PRIMA || 1.2 });
const dts = (R.p598 || []).map(x => x.dt).filter(x => x > 0);
console.log(`[${BR}${EX ? '' : ''}${EX ? ' ' + EX : ''} carico ${carico.length}] ${((Date.now() - t0) / 1000).toFixed(0)} s · giri ${R.giri.join(' ')} · glb ${R.glb} · errori ${R.errori.length}`);
console.log(`  aDt testimone: n ${dts.length} · mediana ${f(med(dts), 3)} · min ${f(Math.min(...dts), 3)} · max ${f(Math.max(...dts), 3)} · fps ${R.fps ?? '—'} · tempo di scena ${TS ? 'si, prima ' + (+process.env.CPM_PRIMA || 1.2) + ' s' : 'no'} · tetti ${(R.tetti || []).join(' ') || '—'} · esito s di scena ${(R.attese || []).join(' ')}`);
const sc = (R.fin626 || []).map(x => x.scarto); console.log(`  scarto 626: ${sc.map(x => f(x)).join(' ')} · mediana ${f(med(sc))}`);
const I = interventi598(R.righe).filter(x => !x.e && x.n >= 5);
for (const x of I) console.log(`  ${x.g.padEnd(13)} ${x.src.padEnd(10)} ${x.clip.padEnd(19)} piede-pallone ${f(x.min)} (pianta ${f(x.hmin)}) n ${x.n}`);
if (process.env.CPM_P598) { const per = new Map(); for (const x of R.p598 || []) { if (!x.taglio) continue; let L = per.get(x.k); if (!L) per.set(x.k, L = []); L.push(x); }
  for (const [k, L] of per) { const a = L[0], z = L[L.length - 1]; console.log(`  P598 ${k}: righe ${L.length} · primo taglio fd ${a.fd} resto d'arco ${f(a.aD - a.aT)} s (serve ${f(a.fd / Math.max(0.12, a.aD - a.aT - 0.05), 1)} u/s) · ultimo fd ${z.fd} act ${z.act} tocco ${z.tocco} · fd minimo ${Math.min(...L.map(y => y.fd))}`); } }
carico.forEach(p => p.kill()); await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
