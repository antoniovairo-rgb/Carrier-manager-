#!/usr/bin/env node
/* [giro 757 — PO-929] GUARDIANO «CHI DEVIA IL TIRO HA IL PIEDE A PORTATA». Rosso __CPM_NO_G757 (src/12, `valuta` dentro `_arma628`).
   Causa misurata: deviazione-628 era rosso accanto a un altro guardiano (piede-pallone 0,61-1,11 u). Le attese della sonda in secondi di scena
   restano identiche col carico (0,25 s fra due scene, 1,40-1,45 s prima della scelta, misurati); cambia da dove parte il difensore, e il gioco
   sceglieva a volte un difensore che a 15 u/s (la corsa del giro 628) non poteva portare il piede sul punto: al tocco il piede stava a 2,3-2,9 u
   dal punto e il pallone si fermava a 1,2 u da lui. Ora chi devia ha il piede entro 1,2 u + 13,5 u/s nel tempo del pallone.
   Il caso naturale e' raro (circa un tiro su 40): qui lo si PROVOCA con __CPM_DEV642_LARGO (giro 642, solo collaudo: chi sta sulla linea passa
   la regola della radice anche se e' lontano), cosi' arrivano al gioco difensori fuori portata in ogni corsa.
     VERDE (regola accesa): almeno 4 deviazioni toccate; nessun difensore scelto oltre la portata (piede > 1,2 + 13,5·tP); al tocco il piede sta
            entro 1,8 u dal punto (1,2 di spostamento del pallone + 0,6 di tolleranza di deviazione-628) e piede-pallone <= 0,60 u; almeno un
            difensore fuori portata scartato (prova che la regola ha lavorato).
     ROSSO (__CPM_NO_G757): almeno un difensore scelto oltre la portata.
     Meno del minimo: NON GIUDICATO = rosso. Se il verde non ha uno scarto o il rosso nessuno fuori portata, si gioca UNA seconda pagina con le
     stesse scene (ripetizione dichiarata nell'uscita).
   Uso: node deviazione-757.mjs · CPM_SOLO=verde|rosso · CPM_SCENE=2,62,... */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene598 } from './misura-598.mjs';
const SOLO = process.env.CPM_SOLO || '';
const SCENE = (process.env.CPM_SCENE || '2,22,62,72,145').split(',').map(Number);
const f = (x, n = 2) => x == null ? '—' : (+x).toFixed(n);
const fuori = d => d.pd757 != null && d.tP != null && d.pd757 > 1.2 + 13.5 * d.tP;
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0; const righe = [];
for (const nome of ['verde', 'rosso']) { if (SOLO && SOLO !== nome) continue; const rosso = nome === 'rosso'; const motivi = [];
  const gioca = () => scene598(b, port, { flags: '__CPM_DEV642_LARGO' + (rosso ? ',__CPM_NO_G757' : ''), scene: SCENE, esiti: ['success', 'fail'], nome: 'Dev628verde', tempoScena: true });
  const unisci = (A, B) => ({ ...A, giri: [...A.giri, ...B.giri.map(g => g + '#2')], errori: [...A.errori, ...B.errori], tetti: [...A.tetti, ...B.tetti], dev628: [...A.dev628, ...B.dev628], glb: A.glb && B.glb, err: A.err || B.err });
  const scarti = X => X.dev628.filter(d => d.no === 'lontano' && fuori(d)), presi = X => X.dev628.filter(d => !d.no && d.fd != null && fuori(d));
  let R = await gioca();
  if ((!rosso && !scarti(R).length) || (rosso && !presi(R).length)) { console.log(`\n[${nome}] ripetizione dichiarata: ${rosso ? 'nessun difensore fuori portata scelto' : 'nessuno scarto'}, seconda pagina con le stesse scene`); R = unisci(R, await gioca()); }
  const T = R.dev628.filter(d => !d.no && d.fd != null);
  console.log(`\n[${nome}] scene: ${R.giri.join(' ')} · corpi accesi ${R.glb} · errori ${R.errori.length} · fps ${R.fps ?? '—'}`);
  for (const d of R.dev628) console.log(`[${nome}]   ${String(d.k).padEnd(7)} ${String(d.kind).padEnd(7)} ${d.no ? 'nessuna deviazione: ' + d.no + (d.pd757 != null ? ` (piede a ${d.pd757} u, portata ${f(1.2 + 13.5 * d.tP)} u)` : '') : `piede al punto all'armo ${f(d.pd757)} u (portata ${f(1.2 + 13.5 * d.tP)}) · al tocco ${f(d.dd)} u · piede-pallone ${f(d.fd)} u`}`);
  if (!R.glb) motivi.push('corpi GLB non accesi: non giudicato');
  if (R.errori.length) motivi.push('errori di pagina: ' + R.errori[0]);
  if (R.err) motivi.push('testimone: ' + R.err);
  if (R.tetti.length) motivi.push(`scene senza i loro secondi di scena: ${R.tetti.join(' ')} (non giudicato)`);
  if (!rosso) { const P = presi(R), S = scarti(R), DD = T.filter(d => d.dd != null && d.dd > 1.8), FD = T.filter(d => d.fd > 0.60);
    console.log(`[${nome}] toccate ${T.length} · scelti fuori portata ${P.length} · scartati fuori portata ${S.length} · piede oltre 1,8 u al tocco ${DD.length} · piede-pallone oltre 0,60 u ${FD.length}`);
    if (T.length < 4) motivi.push(`non giudicato: ${T.length} deviazioni toccate (servono 4)`);
    if (P.length) motivi.push(`${P.length} difensori scelti fuori portata (${P.map(d => d.k).join(' ')})`);
    if (DD.length) motivi.push(`al tocco il piede sta a ${DD.map(d => f(d.dd)).join(' ')} u dal punto (> 1,8)`);
    if (FD.length) motivi.push(`piede-pallone ${FD.map(d => f(d.fd)).join(' ')} u (> 0,60)`);
    if (!S.length) motivi.push('non giudicato: nessun difensore fuori portata arrivato alla regola in due pagine'); }
  else { const P = presi(R); console.log(`[${nome}] scelti fuori portata ${P.length}: ${P.map(d => `${d.k} piede ${f(d.pd757)} u, al tocco ${f(d.dd)} u, piede-pallone ${f(d.fd)} u`).join(' · ') || '—'}`);
    if (!P.length) motivi.push('il rosso non riproduce: nessun difensore scelto fuori portata in due pagine'); }
  righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? 'senza la regola il gioco sceglie un difensore che non arriva' : 'chi devia ha il piede a portata e lo porta sul pallone'}`);
  if (motivi.length) esito = 1; }
console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ deviazione-757 ROSSO' : '\n✅ deviazione-757 VERDE (verde + rosso)');
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(esito), 200);
