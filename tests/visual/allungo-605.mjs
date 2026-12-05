#!/usr/bin/env node
/* [giro 605 — PO-778] GUARDIANO «L'ALLUNGO DELL'EROE ARRIVA AL PALLONE». Rosso __CPM_NO_G605 (src/12, blocco «giro 605»: bersaglio
   dell'eroe = pallone meno lo scarto piede-radice mentre il pallone d'esito aspetta; l'arco non parte prima del tocco o della fine
   della parte distesa della clip, tetto 1,3 s).
   Misura (sonda misura-605): scene difensive forzate col gesto «allungo», corpi GLB accesi, teatro acceso; per ogni intervento
   dell'eroe la distanza minima fra le ossa dei piedi e il centro del pallone (3D) e la quota del pallone in quel momento.
   GIUDICATI: gli esiti in cui l'eroe TOCCA il pallone (riuscito; fallito con respinta o seconda palla).
     VERDE: almeno 10 interventi giudicati, mediana <= 0,32 u, almeno il 90% entro 0,40 u, pallone basso (<= 0,30 u da terra) al
     minimo nel 90%; e i GOL SUBITI (il tiro passa di fianco all'eroe per decisione PO 7.248) restano senza tocco: nessuno sotto 0,30 u.
     ROSSO: mediana >= 0,5 u e al massimo meta' entro 0,40 u (prima del giro: 0,65-1,09 u sulle ripartenze, mediana ~0,7).
     Meno interventi del minimo: NON GIUDICATO = rosso.
   Uso: node allungo-605.mjs · CPM_SOLO=verde|rosso */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene605, interventi605 } from './misura-605.mjs';
const SOLO = process.env.CPM_SOLO || '';
const RIUSCITE = [31, 32, 33, 34, 54, 127, 130, 137, 155, 184, 189, 190], FALLITE = [31, 54, 189, 33, 45];
const TOCCO_F = /^(short_clear|safe_clear|loose_second|throw_in|corner_conceded)$/;
const med = a => { const s = [...a].sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : null; };
const f = (x, n = 2) => x == null ? '—' : (+x).toFixed(n);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0; const righe = [];
for (const nome of ['verde', 'rosso']) { if (SOLO && SOLO !== nome) continue; const rosso = nome === 'rosso'; const motivi = [];
  const fl = rosso ? '__CPM_NO_G605' : '';
  const A = await scene605(b, port, { flags: fl, scene: RIUSCITE, esiti: ['success'], nome: 'Allungo605' + nome });
  const B = await scene605(b, port, { flags: fl, scene: FALLITE, esiti: ['fail'], nome: 'Allungo605f' + nome });
  const I = interventi605(A.righe).concat(interventi605(B.righe));
  const giud = I.filter(x => x.n >= 5 && !x.og && (x.ok === true || TOCCO_F.test(x.dk || ''))), og = I.filter(x => x.og && x.ok === false);
  const L = giud.map(x => x.min), entro = L.filter(x => x <= 0.40).length, bassi = giud.filter(x => x.py != null && x.py <= 0.30).length;
  console.log(`\n[${nome}] corpi accesi ${A.glb && B.glb} · errori ${A.errori.length + B.errori.length}`);
  for (const x of giud) console.log(`[${nome}]   ${x.g.padEnd(14)} ${String(x.dk).padEnd(15)} piede-pallone ${f(x.min)} u (pianta ${f(x.hmin)}, pallone y ${f(x.py)})`);
  console.log(`[${nome}] giudicati ${giud.length}: mediana ${f(med(L))} u · entro 0,40 u ${entro}/${giud.length} · pallone basso ${bassi}/${giud.length}`);
  console.log(`[${nome}] gol subiti (il tiro deve passare): ${og.map(x => x.g + ' ' + f(x.min)).join(' · ') || '—'}`);
  if (!A.glb || !B.glb) motivi.push('corpi GLB non accesi: non giudicato');
  const err = A.errori.concat(B.errori); if (err.length) motivi.push('errori di pagina: ' + err[0]);
  if (A.err || B.err) motivi.push('testimone: ' + (A.err || B.err));
  if (giud.length < 10) motivi.push(`non giudicato: ${giud.length} interventi (servono 10)`);
  else if (!rosso) { if (med(L) > 0.32) motivi.push(`mediana ${f(med(L))} u > 0,32`); if (entro < 0.9 * giud.length) motivi.push(`entro 0,40 u solo ${entro}/${giud.length}`);
    if (bassi < 0.9 * giud.length) motivi.push(`pallone basso solo ${bassi}/${giud.length}`); const t = og.filter(x => x.min < 0.30); if (t.length) motivi.push(`gol subito toccato: ${t.map(x => x.g).join(' ')}`); }
  else if (!(med(L) >= 0.5 && entro <= 0.5 * giud.length)) motivi.push(`il rosso non riproduce: mediana ${f(med(L))} u, entro 0,40 u ${entro}/${giud.length}`);
  righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? 'senza la riparazione il piede resta lontano dal pallone' : "l'allungo dell'eroe arriva al pallone"}`);
  if (motivi.length) esito = 1; }
console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ allungo-605 ROSSO' : '\n✅ allungo-605 VERDE (verde + rosso)');
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(esito), 200);
