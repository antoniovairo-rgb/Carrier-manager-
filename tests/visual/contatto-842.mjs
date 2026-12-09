#!/usr/bin/env node
/* GUARDIANO giro 842 (PO-845) — «sui contatti col pallone che arriva addosso all'eroe il corpo resta girato di 60-83°».
   Scene difensive forzate, corpi GLB accesi, teatro acceso, pagina nuova per braccio. Dai fotogrammi di __CPM_TERGO650 (src/12):
     arrivo   = direzione eroe -> pallone all'ultimo fotogramma con il pallone oltre 0,45 u dalla radice dell'eroe
     contatto = primo fotogramma successivo col pallone entro 0,45 u (il pallone arriva addosso)
     angolo   = fra il facing del CORPO disegnato (spalle + anche) al contatto e la direzione d'arrivo (gradi)
   Verde: mediana <= 30° e nessun contatto oltre 60°. Rosso (__CPM_NO_G842): almeno un contatto oltre 60° (il difetto torna).
   «Non giudicato» (meno di 2 contatti in un braccio) = rosso. Uso: npm run contatto-842 · CPM_SCENE=... · CPM_SOLO=verde|rosso */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene650, corpo650 } from './misura-650.mjs';
const D = (a) => { const x = (a % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; return Math.abs(x) * 180 / Math.PI; };
export function arrivi842(righe) {
  const per = new Map(); for (const r of righe) { if (r.hx == null || r.bx == null) continue; if (!per.has(r.g)) per.set(r.g, []); per.get(r.g).push(r); }
  const out = [];
  for (const [g, L] of per) {
    let prev = null;
    for (const r of L) {
      const d = Math.hypot(r.bx - r.hx, r.bz - r.hz);
      if (d <= 0.45 && prev && prev.d > 0.45 && prev.d < 3) {
        const yArr = Math.atan2(prev.r.bx - prev.r.hx, prev.r.bz - prev.r.hz);
        out.push({ g, ang: +D(corpo650(r.hsh, r.hhp, r.hy) - yArr).toFixed(0), angPrima: +D(corpo650(prev.r.hsh, prev.r.hhp, prev.r.hy) - yArr).toFixed(0), act: r.act, clip: r.clip });
        break;
      }
      prev = { d, r };
    }
  }
  return out;
}
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[(s.length - 1) >> 1] : null; };
const srv = await startServer(); const port = srv.address().port;
const sc = (process.env.CPM_SCENE || '132,157').split(',').map(Number);
const bracci = (process.env.CPM_SOLO ? [process.env.CPM_SOLO] : ['verde', 'rosso']);
const ris = await Promise.all(bracci.map(async (br) => { const b = await launchBrowser();
  try { const R = await scene650(b, port, { flags: br === 'rosso' ? '__CPM_NO_G842' : '', scene: sc, nome: 'Contatto842' }); return { br, R, A: arrivi842(R.righe) }; }
  finally { await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); } }));
let ok = true;
for (const { br, R, A } of ris) {
  console.log(`[${br}] glb ${R.glb} · errori ${R.errori.length}${R.errori[0] ? ' ' + R.errori[0] : ''} · righe ${R.righe.length}`);
  for (const x of A) console.log(`   ${x.g.padEnd(14)} angolo al contatto ${String(x.ang).padStart(3)}° (fotogramma prima ${String(x.angPrima).padStart(3)}°) act=${x.act} clip=${x.clip}`);
  const n = A.length, m = med(A.map(x => x.ang)), over = A.filter(x => x.ang > 60).length;
  let v; if (!R.glb || n < 2 || R.errori.length) v = false; else if (br === 'verde') v = m <= 30 && over === 0; else v = over >= 1;
  console.log(`[${br}] contatti ${n} · mediana ${m}° · oltre 60° ${over} → ${v ? 'OK' : 'ROSSO'}${n < 2 ? ' (non giudicato)' : ''}`);
  ok = ok && v;
}
console.log(ok ? '✅ VERDE contatto-842 (verde + rosso)' : '❌ ROSSO contatto-842');
srv.close(); setTimeout(() => process.exit(ok ? 0 : 1), 200);
