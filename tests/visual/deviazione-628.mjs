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
   [giro 675 — PO-871] IL PIEDE E' SUL PALLONE ANCHE QUANDO LA SCIVOLATA ALZA LA GAMBA. Rosso __CPM_NO_G675 (src/12, `_piede628`: piede scelto
   in tre dimensioni contro un pallone a terra; il pallone sale fino al piede alzato). Il testimone ora misura la distanza dal piede PIU' VICINO
   (qualunque) e porta quota del piede scelto (fy) e del pallone (cy) al tocco.
     VERDE (stesso braccio verde di sopra) + al tocco il pallone non passa sotto il piede scelto: fy - cy <= 0,15 u in ogni tocco (sopra il piede va bene: il
            centro del pallone sta a 0,22 u da terra anche col piede appoggiato).
     ROSSO675: almeno un tocco col pallone oltre 0,30 u SOTTO il piede scelto (la gamba alzata e il pallone che le passa sotto: prima del giro
               17 tocchi su 173 a 0,61-0,91 u, tutti col piede scelto a 0,89-1,25 u di quota).
   Ripetizione DICHIARATA (non una soglia): la scena forzata eredita i corpi dove li ha lasciati il banco, e in circa una corsa su sette i difensori
   partono 15-20 u piu' indietro e nessuno arriva sul tiro (misurato: 4 deviazioni invece di 7-8). Se il braccio verde ha meno di 5 tocchi, o
   il rosso675 nessun piede alzato, si gioca UNA seconda pagina con le stesse scene e si giudica su tutti i tocchi delle due; lo dice l'uscita.
   Uso: node deviazione-628.mjs · CPM_SOLO=verde|rosso|rosso675 · CPM_SCENE=2,62,... */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene598, interventi598 } from './misura-598.mjs';
const SOLO = process.env.CPM_SOLO || '';
const NO672 = !!process.env.CPM_NO_G672; const TS = NO672 ? {} : { tempoScena: true, ...(process.env.CPM_PRIMA ? { prima: +process.env.CPM_PRIMA } : {}) }; /* [giro 672 PO-866] attese in secondi di scena (misura-598, giro 663) */
const SCENE = (process.env.CPM_SCENE || '2,22,62,72,145').split(',').map(Number);
/* [giro 757 PO-1017] IL PIEDE ALZATO AL TOCCO SI PROVOCA, NON SI ASPETTA. Misurato: la gamba della scivolata (mx-soccer-tackle e -3) sale a
   0,6-1,13 u fra il 25% e il 50% della clip, ma i tocchi naturali cadono al 16-20%: il braccio rosso675 vedeva 0-1 tocchi alzati su 17-36 e
   usciva «non giudicato» (main da solo 1 su 17; con un altro guardiano accanto 0 su 36 e 0 su 29, quattro corse su quattro). Col gancio di
   collaudo __CPM_T1017 (src/12) la clip salta al 40% e il tocco aspetta che il piede scelto in pianta sia sopra 0,75 u (fino al 97% dell'arco):
   2-4 tocchi alzati per pagina. Il braccio verde675 usa lo stesso gancio con la riparazione del giro 675 accesa e giudica i tocchi con un piede
   alzato vicino in pianta (testimone fy2, quello che la regola di prima avrebbe scelto): li' il pallone non passa sotto il piede scelto. prima il braccio verde
   quasi mai vedeva un piede alzato, quindi il controllo «fy - cy <= 0,15» era quasi sempre a vuoto. Soglie invariate. CPM_NO_T1017=1 = senza gancio. */
const T1017 = process.env.CPM_NO_T1017 ? '' : ',__CPM_T1017';
const med = a => { const s = [...a].sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : null; };
const f = (x, n = 2) => x == null ? '—' : (+x).toFixed(n);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0; const righe = [];
const unisci675 = (A, B) => ({ ...A, giri: [...A.giri, ...B.giri.map(g => g + '#2')], errori: [...A.errori, ...B.errori], tetti: [...(A.tetti || []), ...(B.tetti || [])], attese: [...(A.attese || []), ...(B.attese || [])], dev628: [...(A.dev628 || []), ...(B.dev628 || [])], righe: [...A.righe, ...B.righe.map(r => ({ ...r, g: r.g + '#2' }))], glb: A.glb && B.glb, err: A.err || B.err });
const sopra757 = R => (R.dev628 || []).filter(d => !d.no && d.fd != null && d.fy != null && d.cy != null && d.fy2 != null && d.fy2 > 0.75); /* [giro 757] tocchi con un piede alzato vicino in pianta (quello che la regola di prima avrebbe scelto) */
const alti675 = R => (R.dev628 || []).filter(d => !d.no && d.fd != null && d.fy != null && d.cy != null && d.fy - d.cy > 0.30);
for (const nome of ['verde', 'rosso', 'verde675', 'rosso675']) { if (SOLO && SOLO !== nome) continue; const rosso = nome === 'rosso', r675 = nome === 'rosso675', v675 = nome === 'verde675'; const motivi = [];
  const gioca = () => scene598(b, port, { flags: rosso ? '__CPM_NO_G628' : r675 ? '__CPM_NO_G675' + T1017 : v675 ? T1017.slice(1) : '', scene: SCENE, esiti: ['success', 'fail'], nome: 'Dev628' + (r675 || v675 ? 'verde' : nome), ...TS });
  let R = await gioca(); const tocchi = X => (X.dev628 || []).filter(d => !d.no && d.fd != null).length;
  if ((nome === 'verde' && tocchi(R) < 5) || (r675 && !alti675(R).length) || (v675 && !sopra757(R).length)) { console.log(`\n[${nome}] ripetizione dichiarata: ${nome === 'verde' ? tocchi(R) + ' tocchi (servono 5)' : v675 ? 'nessun tocco col piede alzato' : 'nessun piede alzato al tocco'}, seconda pagina con le stesse scene`); R = unisci675(R, await gioca()); }
  const D = (R.dev628 || []).filter(d => !d.no), T = D.filter(d => d.fd != null), tiro = interventi598(R.righe).filter(x => !x.e && x.src === '519' && x.n >= 3);
  const Lf = T.map(d => d.fd), La = T.map(d => d.ang), Lfine = T.map(d => d.fine).filter(x => x != null);
  console.log(`\n[${nome}] scene: ${R.giri.join(' ')} · corpi accesi ${R.glb} · errori ${R.errori.length} · fps ${R.fps ?? '—'} · esito in s di scena ${(R.attese || []).join(' ') || '—'}`);
  if (process.env.CPM_POS683) console.log(`[${nome}] POS683 ` + (R.pos683 || []).map(p => p.k + ':' + p.ax).join(' '));
  for (const d of R.dev628 || []) console.log(`[${nome}]   ${d.k.padEnd(7)} ${String(d.kind).padEnd(7)} ${d.no ? 'nessuna deviazione: ' + d.no : `piede-pallone ${f(d.fd)} u · angolo ${d.ang == null ? '—' : d.ang + '°'} · arrivo ${f(d.fine)} u · difensore a ${d.dist} u, ${d.tP} s · piede-punto al tocco ${d.dd ?? '—'} u${d.fy != null ? ` · quota piede ${d.fy} pallone ${d.cy}` : ''}`}`);
  console.log(`[${nome}] deviazioni ${D.length}, toccate ${T.length}: piede-pallone mediana ${f(med(Lf))} u (max ${f(Lf.length ? Math.max(...Lf) : null)}) · angolo mediano ${med(La) == null ? '—' : med(La) + '°'} · arrivo max ${f(Lfine.length ? Math.max(...Lfine) : null)} u`);
  console.log(`[${nome}] reazione al tiro (519), piede-pallone: ${tiro.map(x => f(x.min)).join(' ') || '—'}`);
  if (!R.glb) motivi.push('corpi GLB non accesi: non giudicato');
  if (R.errori.length) motivi.push('errori di pagina: ' + R.errori[0]);
  if (R.err) motivi.push('testimone: ' + R.err);
  if ((R.tetti || []).length) motivi.push(`scene senza i loro secondi di scena: ${R.tetti.join(' ')} (non giudicato)`);
  if (r675) { const A = alti675(R); console.log(`[${nome}] tocchi col pallone sotto il piede alzato: ${A.map(d => `${d.k} piede ${d.fy} pallone ${d.cy}`).join(' · ') || 'nessuno'}`);
    if (!T.length) motivi.push('non giudicato: nessuna deviazione toccata'); else if (!A.length) motivi.push('non giudicato: nessun piede alzato al tocco in due pagine'); }
  else if (v675) { const A = sopra757(R), Q = A.map(d => d.fy - d.cy); console.log(`[${nome}] tocchi con un piede alzato vicino (> 0,75 u): ${A.map(d => `${d.k} piede alzato ${d.fy2} · piede scelto ${d.fy} pallone ${d.cy}`).join(' · ') || 'nessuno'}`);
    if (!A.length) motivi.push('non giudicato: nessun tocco col piede alzato in due pagine'); else if (Math.max(...Q) > 0.15) motivi.push(`col piede alzato il pallone passa ${f(Math.max(...Q))} u sotto il piede (> 0,15)`); }
  else if (!rosso) { const Q = T.filter(d => d.fy != null && d.cy != null).map(d => d.fy - d.cy); if (Q.length && Math.max(...Q) > 0.15) motivi.push(`al tocco il pallone passa ${f(Math.max(...Q))} u sotto il piede (> 0,15)`);
    if (T.length < 5) motivi.push(`non giudicato: ${T.length} deviazioni toccate (servono 5)`);
    else { if (med(Lf) > 0.30) motivi.push(`piede-pallone mediana ${f(med(Lf))} u > 0,30`); if (Math.max(...Lf) > 0.60) motivi.push(`piede-pallone max ${f(Math.max(...Lf))} u > 0,60`);
      if (med(La) < 8) motivi.push(`angolo mediano ${med(La)}° < 8`); if (Lfine.length && Math.max(...Lfine) > 0.30) motivi.push(`il pallone deviato arriva a ${f(Math.max(...Lfine))} u dal bersaglio del motore`); } }
  else { if (D.length) motivi.push(`col rosso ${D.length} deviazioni: l'interruttore non spegne`);
    if (tiro.length < 4) motivi.push(`non giudicato: ${tiro.length} scivolate sul tiro (servono 4)`); else if (med(tiro.map(x => x.min)) < 1.0) motivi.push(`il rosso non riproduce: mediana ${f(med(tiro.map(x => x.min)))} u (attesa >= 1,0)`); }
  righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? 'senza la riparazione il difensore scivola lontano dal tiro' : v675 ? 'col piede alzato al tocco il pallone sale fino al piede' : r675 ? 'senza la riparazione del giro 675 il pallone passa sotto la gamba alzata' : 'il difensore arriva sul pallone e devia il tiro'}`);
  if (motivi.length) esito = 1; }
console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ deviazione-628 ROSSO' : '\n✅ deviazione-628 VERDE (verde + rosso + verde675 + rosso675)');
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(esito), 200);
