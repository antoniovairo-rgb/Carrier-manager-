#!/usr/bin/env node
/* [giro 628 — PO-777, decisione del PO 05/12 scelta A] GUARDIANO «LA SCIVOLATA SUL TIRO ARRIVA SUL PALLONE E LO DEVIA». Rosso __CPM_NO_G628
   (src/12, `_arma628` + i due blocchi «giro 628»: il difensore porta il piede sul punto della linea del tiro, il pallone va al piede e da li'
   riparte verso il bersaglio deciso dal motore).
   Misura (sonda misura-598 + testimone __CPM_DEV628): scene di tiro forzate, corpi GLB accesi, teatro acceso, esito riuscito e fallito.
     VERDE: almeno 5 deviazioni toccate; piede-pallone al tocco (3D) mediana <= 0,30 u e nessuna oltre 0,60 u; angolo di deviazione mediano
            >= 8 gradi; il pallone deviato arriva sul bersaglio del motore (dove l'arco si chiude: tutte entro 0,30 u).
     ROSSO: nessuna deviazione e la reazione al tiro (riga 519) col piede lontano: mediana >= 1,0 u su almeno 4 scivolate
            (prima del giro: 0,9-14 u, mediana ~2,5).
     Meno del minimo: NON GIUDICATO = rosso.
   Non giudicati per scelta: tiri cortissimi (corda < 5 u) e tiri al volo (pallone sopra 0,8 u al contatto), dove nessuno scivola sul pallone.
   [giro 672 — PO-866] attese in SECONDI DI SCENA come piede-598 (giro 663): sul banco il gioco gira a 4-7 fps, la scena rallenta sotto carico
   e le attese di parete tagliavano l'esito. Una scena che non raggiunge i suoi secondi di scena e' NON GIUDICATA. Soglie invariate. CPM_NO_G672=1 = attese di parete.
   Uso: node deviazione-628.mjs · CPM_SOLO=verde|rosso · CPM_SCENE=2,62,... */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene598, interventi598 } from './misura-598.mjs';
const SOLO = process.env.CPM_SOLO || '';
const NO672 = !!process.env.CPM_NO_G672; const TS = NO672 ? {} : { tempoScena: true, ...(process.env.CPM_PRIMA ? { prima: +process.env.CPM_PRIMA } : {}) }; /* [giro 672 PO-866] attese in secondi di scena (misura-598, giro 663) */
const SCENE = (process.env.CPM_SCENE || '2,22,62,72,145').split(',').map(Number);
const med = a => { const s = [...a].sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : null; };
const f = (x, n = 2) => x == null ? '—' : (+x).toFixed(n);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0; const righe = [];
for (const nome of ['verde', 'rosso']) { if (SOLO && SOLO !== nome) continue; const rosso = nome === 'rosso'; const motivi = [];
  const R = await scene598(b, port, { flags: rosso ? '__CPM_NO_G628' : '', scene: SCENE, esiti: ['success', 'fail'], nome: 'Dev628' + nome, ...TS });
  const D = (R.dev628 || []).filter(d => !d.no), T = D.filter(d => d.fd != null), tiro = interventi598(R.righe).filter(x => !x.e && x.src === '519' && x.n >= 3);
  const Lf = T.map(d => d.fd), La = T.map(d => d.ang), Lfine = T.map(d => d.fine).filter(x => x != null);
  console.log(`\n[${nome}] scene: ${R.giri.join(' ')} · corpi accesi ${R.glb} · errori ${R.errori.length} · fps ${R.fps ?? '—'} · esito in s di scena ${(R.attese || []).join(' ') || '—'}`);
  if (process.env.CPM_POS683) console.log(`[${nome}] POS683 ` + (R.pos683 || []).map(p => p.k + ':' + p.ax).join(' '));
  for (const d of R.dev628 || []) console.log(`[${nome}]   ${d.k.padEnd(7)} ${String(d.kind).padEnd(7)} ${d.no ? 'nessuna deviazione: ' + d.no : `piede-pallone ${f(d.fd)} u · angolo ${d.ang == null ? '—' : d.ang + '°'} · arrivo ${f(d.fine)} u · difensore a ${d.dist} u, ${d.tP} s`}`);
  console.log(`[${nome}] deviazioni ${D.length}, toccate ${T.length}: piede-pallone mediana ${f(med(Lf))} u (max ${f(Lf.length ? Math.max(...Lf) : null)}) · angolo mediano ${med(La) == null ? '—' : med(La) + '°'} · arrivo max ${f(Lfine.length ? Math.max(...Lfine) : null)} u`);
  console.log(`[${nome}] reazione al tiro (519), piede-pallone: ${tiro.map(x => f(x.min)).join(' ') || '—'}`);
  if (!R.glb) motivi.push('corpi GLB non accesi: non giudicato');
  if (R.errori.length) motivi.push('errori di pagina: ' + R.errori[0]);
  if (R.err) motivi.push('testimone: ' + R.err);
  if ((R.tetti || []).length) motivi.push(`scene senza i loro secondi di scena: ${R.tetti.join(' ')} (non giudicato)`);
  if (!rosso) { if (T.length < 5) motivi.push(`non giudicato: ${T.length} deviazioni toccate (servono 5)`);
    else { if (med(Lf) > 0.30) motivi.push(`piede-pallone mediana ${f(med(Lf))} u > 0,30`); if (Math.max(...Lf) > 0.60) motivi.push(`piede-pallone max ${f(Math.max(...Lf))} u > 0,60`);
      if (med(La) < 8) motivi.push(`angolo mediano ${med(La)}° < 8`); if (Lfine.length && Math.max(...Lfine) > 0.30) motivi.push(`il pallone deviato arriva a ${f(Math.max(...Lfine))} u dal bersaglio del motore`); } }
  else { if (D.length) motivi.push(`col rosso ${D.length} deviazioni: l'interruttore non spegne`);
    if (tiro.length < 4) motivi.push(`non giudicato: ${tiro.length} scivolate sul tiro (servono 4)`); else if (med(tiro.map(x => x.min)) < 1.0) motivi.push(`il rosso non riproduce: mediana ${f(med(tiro.map(x => x.min)))} u (attesa >= 1,0)`); }
  righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? 'senza la riparazione il difensore scivola lontano dal tiro' : 'il difensore arriva sul pallone e devia il tiro'}`);
  if (motivi.length) esito = 1; }
console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ deviazione-628 ROSSO' : '\n✅ deviazione-628 VERDE (verde + rosso)');
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(esito), 200);
