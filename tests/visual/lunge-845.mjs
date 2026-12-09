#!/usr/bin/env node
/* GUARDIANO giro 845 (PO-846) — «in gi136 l'allungo difensivo non arriva al pallone: piede a 1,5-5 u, scena senza intervento».
   Causa misurata: deriveHL (src/11) leggeva «cross» in «Blocca il cross con il corpo» e rendeva la scena DIFENSIVA come un cross
   dell'eroe (actType cross o nullo, nessuna clip di intervento). Scena forzata gi136 azione 0, riuscita e fallita, corpi GLB accesi,
   teatro acceso, pagina nuova per braccio. Testimone: __CPM_TERGO650 (src/12) — act, clip d'intervento, distanza piede-pallone `pd`.
     contatto = minimo di pd nei fotogrammi con la clip d'intervento a peso >= 0,5
   Verde: in entrambi gli esiti act=tackle con la clip d'intervento; nel riuscito contatto <= 0,6 u.
   Rosso (__CPM_NO_G845): torna il difetto — almeno un esito senza clip d'intervento o riuscito con contatto oltre 0,6 u.
   Meno di 2 giri con fotogrammi = non giudicato = rosso. Uso: npm run lunge-845 · CPM_SOLO=verde|rosso */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene650 } from './misura-650.mjs';
export function esiti845(righe) {
  const per = new Map(); for (const r of righe) { if (!per.has(r.g)) per.set(r.g, []); per.get(r.g).push(r); }
  const out = [];
  for (const [g, L] of per) {
    const cc = L.filter(r => r.clip && r.cw >= 0.5 && r.pd != null);
    const acts = [...new Set(L.map(r => r.act).filter(Boolean))];
    const tutti = L.filter(r => r.pd != null);
    out.push({ g, acts, clip: cc.length ? cc[0].clip : null, contatto: cc.length ? +Math.min(...cc.map(r => r.pd)).toFixed(3) : null,
      piedeMin: tutti.length ? +Math.min(...tutti.map(r => r.pd)).toFixed(3) : null, n: L.length });
  }
  return out;
}
const srv = await startServer(); const port = srv.address().port;
const bracci = (process.env.CPM_SOLO ? [process.env.CPM_SOLO] : ['verde', 'rosso']);
const ris = await Promise.all(bracci.map(async (br) => { const b = await launchBrowser();
  try { const R = await scene650(b, port, { flags: br === 'rosso' ? '__CPM_NO_G845' : '', scene: [136], nome: 'Allungo845' }); return { br, R, E: esiti845(R.righe) }; }
  finally { await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); } }));
let ok = true;
for (const { br, R, E } of ris) {
  console.log(`[${br}] glb ${R.glb} · errori ${R.errori.length}${R.errori[0] ? ' ' + R.errori[0] : ''} · righe ${R.righe.length}`);
  for (const x of E) console.log(`   ${x.g.padEnd(14)} act=${x.acts.join('/') || '-'} clip=${x.clip} contatto ${x.contatto} u · piede min ${x.piedeMin} u · fotogrammi ${x.n}`);
  const suc = E.find(x => /success/.test(x.g));
  const buoni = E.filter(x => x.clip && x.acts.includes('tackle') && !x.acts.includes('cross'));
  let v;
  if (!R.glb || E.length < 2 || R.errori.length) v = false;
  else if (br === 'verde') v = buoni.length === E.length && suc && suc.contatto != null && suc.contatto <= 0.6;
  else v = buoni.length < E.length || !suc || suc.contatto == null || suc.contatto > 0.6;
  console.log(`[${br}] esiti con intervento ${buoni.length}/${E.length} · contatto riuscito ${suc ? suc.contatto : '-'} u → ${v ? 'OK' : 'ROSSO'}${E.length < 2 ? ' (non giudicato)' : ''}`);
  ok = ok && v;
}
console.log(ok ? '✅ VERDE lunge-845 (verde + rosso)' : '❌ ROSSO lunge-845');
srv.close(); setTimeout(() => process.exit(ok ? 0 : 1), 200);
