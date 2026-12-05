#!/usr/bin/env node
/* [giro 629 — PO-791, decisione PO 05/12 scelta A] GUARDIANO «SUL GOL SUBITO L'EROE SI ALLUNGA VERSO IL PALLONE, E LO MANCA».
   Rosso __CPM_NO_G629 (src/12, blocco «giro 629»: tempo della clip portato avanti perche' la gamba sia distesa quando il tiro passa,
   mira del gesto sul punto di passaggio invece che sulla nostra rete).
   Misura (sonda misura-605): le scene difensive col gesto «allungo» il cui fallito e' un gol subito, esito forzato 'fail', corpi GLB
   accesi, teatro acceso. Per ogni scena si prende il fotogramma in cui il pallone passa piu' vicino (in pianta) alla radice dell'eroe e
   si legge: tempo della clip (u), angolo fra radice→piede che si allunga e radice→pallone, quanto e' fuori il piede; e su tutta la
   clip la distanza minima piede-pallone in 3D.
   Una scena e' BUONA se al passaggio u e' fra 0,30 e 0,72 (gamba distesa, la parte distesa di allungo582 sta fra 0,40 e 0,62),
   angolo <= 40°, piede fuori >= 0,55 u dalla radice; e il pallone NON e' toccato (minimo 3D >= 0,30 u, decisione 7.248).
     VERDE: almeno 5 scene giudicate, almeno l'80% buone, nessuna toccata.
     ROSSO: al massimo un terzo buone (prima del giro: il tiro passa a u 0,03-0,13, in carica).
     Meno scene del minimo: NON GIUDICATO = rosso.
   Uso: node allungo-629.mjs · CPM_SOLO=verde|rosso */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene605 } from './misura-605.mjs';
const SOLO = process.env.CPM_SOLO || '';
const SCENE = [33, 44, 45, 132, 133, 157];
const f = (x, n = 2) => x == null ? '—' : (+x).toFixed(n);
export function passaggi629(righe) {
  const per = new Map();
  for (const r of righe) { if (r.w < 0.5 || r.pp == null || r.bx == null) continue; let p = per.get(r.g); if (!p) per.set(r.g, p = { g: r.g, n: 0, og: false, dk: null, pas: null, dp: 1e9, min: 1e9 });
    p.n++; p.og = p.og || !!r.og; if (r.dk) p.dk = r.dk; p.min = Math.min(p.min, r.pp);
    const d = Math.hypot(r.bx - r.rx, r.bz - r.rz); if (d < p.dp) { p.dp = d; p.pas = r; } }
  return [...per.values()].map(p => { const a = p.pas; const ex = a.epx != null ? a.epx : a.fpx, ez = a.epz != null ? a.epz : a.fpz; const v1x = ex - a.rx, v1z = ez - a.rz, v2x = a.bx - a.rx, v2z = a.bz - a.rz;
    const l1 = Math.hypot(v1x, v1z), l2 = Math.hypot(v2x, v2z);
    const ang = (l1 > 0.15 && l2 > 0.15) ? Math.acos(Math.max(-1, Math.min(1, (v1x * v2x + v1z * v2z) / (l1 * l2)))) * 180 / Math.PI : null;
    const buona = a.t >= 0.30 && a.t <= 0.72 && ang != null && ang <= 40 && l1 >= 0.55;
    return { g: p.g, n: p.n, og: p.og, dk: p.dk, u: a.t, ang: ang == null ? null : Math.round(ang), fuori: +l1.toFixed(2), radice: +p.dp.toFixed(2), min: +p.min.toFixed(2), pp: a.pp, py: a.py, buona, toccata: p.min < 0.30 }; });
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0; const righe = [];
  for (const nome of ['verde', 'rosso']) { if (SOLO && SOLO !== nome) continue; const rosso = nome === 'rosso'; const motivi = [];
    const A = await scene605(b, port, { flags: rosso ? '__CPM_NO_G629' : '', scene: SCENE, esiti: ['fail'], nome: 'Allungo629' + nome });
    const I = passaggi629(A.righe).filter(x => x.og && x.n >= 5 && x.dk === 'goal_against');
    const buone = I.filter(x => x.buona && !x.toccata).length, tocc = I.filter(x => x.toccata);
    console.log(`\n[${nome}] corpi accesi ${A.glb} · errori ${A.errori.length}`);
    for (const x of I) console.log(`[${nome}]   ${x.g.padEnd(12)} al passaggio: u ${f(x.u)} · angolo ${x.ang}° · piede fuori ${f(x.fuori)} u · radice-pallone ${f(x.radice)} · piede-pallone ${f(x.pp)} (pallone y ${f(x.py)}) · minimo 3D ${f(x.min)} ${x.toccata ? 'TOCCATA' : x.buona ? 'buona' : '—'}`);
    console.log(`[${nome}] giudicate ${I.length}: buone ${buone} · toccate ${tocc.length}`);
    if (!A.glb) motivi.push('corpi GLB non accesi: non giudicato');
    if (A.errori.length) motivi.push('errori di pagina: ' + A.errori[0]);
    if (A.err) motivi.push('testimone: ' + A.err);
    if (I.length < 5) motivi.push(`non giudicato: ${I.length} scene (servono 5)`);
    else if (!rosso) { if (buone < 0.8 * I.length) motivi.push(`buone solo ${buone}/${I.length}`); if (tocc.length) motivi.push(`gol subito toccato: ${tocc.map(x => x.g).join(' ')}`); }
    else if (buone > I.length / 3) motivi.push(`il rosso non riproduce: buone ${buone}/${I.length}`);
    righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? "senza la riparazione la gamba si distende dopo che il tiro e' passato" : "sul gol subito l'eroe si allunga verso il pallone e lo manca"}`);
    if (motivi.length) esito = 1; }
  console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ allungo-629 ROSSO' : '\n✅ allungo-629 VERDE (verde + rosso)');
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(esito), 200);
}
