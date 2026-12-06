#!/usr/bin/env node
/* [giro 638 — PO-808] GUARDIANO «NELLA SECONDA SCIVOLATA IL DIFENSORE NON TORNA INDIETRO DI SCATTO». Rosso __CPM_NO_G638 (src/12, ripartenza
   dell'intercettore «dai e vai» 7.999.92: la base non segue piu' il corpo e, dopo 0,3 s, lo riscrive in assoluto dove stava al primo
   fotogramma dell'esito, mentre la seconda scivolata — passfail, giro 598 — lo aveva spostato verso il pallone).
   Misura (sonda misura-598, corpi GLB accesi, teatro acceso): sequenza 18,47,111,158,47,47,47,18,47 col solo esito fallito.
   Due grandezze: testimone __CPM_R638 = di quanto la scrittura della ripartenza sposta il corpo in un fotogramma (in passo normale 5 u/s ·
   dt, sotto 0,25 u); radice del corpo che scivola in passfail fra due campioni consecutivi (< 400 ms, stesso intervento).
     VERDE: almeno 10 scritture della ripartenza, salto massimo <= 0,5 u; radice in passfail: almeno 15 coppie giudicate, massimo <= 2,0 u.
     ROSSO: almeno 10 scritture, salto massimo >= 1,0 u (prima del giro: 1,4-3,7 u).
     [giro 672] dal giro 672: attese in secondi di scena; VERDE salto massimo <= 0,3 u e radice giudicata solo se c'e' una scivolata passfail;
     ROSSO almeno 2 scritture > 0,3 u. Il perche' sta nel blocco «giro 672» qui sotto. CPM_NO_G672=1 = il guardiano di prima.
     Meno del minimo: NON GIUDICATO = rosso.
   [giro 655 — PO-844] RIALLINEATO AL GIRO 640 (PO-807: dopo l'intercetto niente seconda scivolata, il pallone resta al difensore).
   La seconda scivolata (passfail) non esiste piu': le coppie «radice in passfail» erano 0 e il verde non poteva passare; il rosso
   (solo __CPM_NO_G638) arrivava a 0,64 u e non riproduceva. MISURATO (testimone __CPM_R638 con attribuzione: sv/svn/src/t) il caso
   che resta vivo: la CODA della prima scivolata, quella dell'intercetto, e' ancora viva 1-4 fotogrammi dentro l'esito, prima dei 0,3 s
   della ripartenza; la sposta verso il punto di taglio e, senza il 638, la prima scrittura lo riporta indietro (misurato 0,45-2,66 u).
   Nuove grandezze:
     · salto di scrittura (tutte le scritture): VERDE <= 0,30 u (passo normale 5 u/s · dt tappato a 0,05 = 0,25);
     · scene con coda di scivolata dentro l'esito (svn > 0): VERDE almeno 2 giudicate (altrimenti il caso non e' stato visto);
     · radice dell'intercettore nella scivolata «intercetto» (coppie consecutive < 400 ms): VERDE almeno 15 coppie, massimo <= 2,0 u;
     · ROSSO (__CPM_NO_G638): almeno 2 scene in cui la PRIMA scrittura sposta il corpo oltre 0,30 u (oltre il passo normale).
   Meno del minimo: NON GIUDICATO = rosso. Sequenza allungata (13 scene) perche' la coda della scivolata non c'e' in ogni scena.
   Uso: node scatto-638.mjs · CPM_SOLO=verde|rosso · CPM_SCENE=18,47,... */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene598 } from './misura-598.mjs';
const SOLO = process.env.CPM_SOLO || '';
const NO672 = !!process.env.CPM_NO_G672; const TS = NO672 ? {} : { tempoScena: true, ...(process.env.CPM_PRIMA ? { prima: +process.env.CPM_PRIMA } : {}) }; /* [giro 672 PO-866] attese in secondi di scena (misura-598, giro 663) */
const SCENE = (process.env.CPM_SCENE || '18,47,111,158,47,47,47,18,47,47,18,47,47').split(',').map(Number);
const PASSO = 0.30; /* [giro 655] passo normale della ripartenza 0,25 u + margine */
const f = (x, n = 2) => x == null ? '—' : (+x).toFixed(n);
function radice(righe) {
  const by = new Map(); for (const r of righe) { if (r.e || r.gk || r.src !== 'intercetto' || r.w < 0.5 || r.rx == null) continue; const k = r.g + '|' + r.i + '|' + r.clip; (by.get(k) || by.set(k, []).get(k)).push(r); }
  let n = 0, mx = 0, at = ''; for (const [k, L] of by) for (let j = 1; j < L.length; j++) { if (L[j].tm - L[j - 1].tm > 400) continue; n++; const d = Math.hypot(L[j].rx - L[j - 1].rx, L[j].rz - L[j - 1].rz); if (d > mx) { mx = d; at = k; } }
  return { n, mx, at };
}
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0;
for (const braccio of ['verde', 'rosso']) {
  if (SOLO && SOLO !== braccio) continue;
  const R = await scene598(b, port, { flags: braccio === 'rosso' ? '__CPM_NO_G638' : '', scene: SCENE, esiti: ['fail'], nome: 'Scatto638', ...TS });
  const W = (R.r638 || []).filter(x => x.no === (braccio === 'rosso' ? 1 : 0)), smax = W.length ? Math.max(...W.map(x => x.s)) : null, rd = radice(R.righe);
  /* [giro 655] prima scrittura di ogni scena (la sequenza ripete scene: la chiave hlSitKey cambia a ogni giro) */
  const prime = new Map(); for (const x of W) if (!prime.has(x.k)) prime.set(x.k, x);
  const P = [...prime.values()], coda = P.filter(x => (x.svn | 0) > 0), oltre = P.filter(x => x.s > PASSO);
  const det = `coda di scivolata in ${coda.length} scene su ${P.length} · prime scritture oltre ${PASSO} u: ${oltre.map(x => f(x.s)).join(' ') || 'nessuna'}`;
  let ok, perche;
  if (!R.glb) { ok = false; perche = 'corpi GLB non caricati: NON GIUDICATO'; }
  else if (R.errori.length) { ok = false; perche = 'errori di pagina: ' + R.errori[0]; }
  else if ((R.tetti || []).length) { ok = false; perche = `scene senza i loro secondi di scena: ${R.tetti.join(' ')}: NON GIUDICATO`; }
  else if (W.length < 10) { ok = false; perche = `solo ${W.length} scritture della ripartenza: NON GIUDICATO`; }
  else if (braccio === 'verde') {
    /* [giro 672 — PO-844] dal giro 640 la radice passfail puo' avere 0 coppie: dichiarata, non giudicata (CPM_NO_G672=1: servono 15 coppie) */
    const radOk = NO672 ? (rd.n >= 15 && rd.mx <= 2.0) : (rd.n === 0 || rd.mx <= 2.0);
    if (coda.length < 2) { ok = false; perche = `solo ${coda.length} scene con la coda della scivolata dentro l'esito: NON GIUDICATO · ${det}`; }
    else { ok = smax <= PASSO && radOk; perche = `salto max ${f(smax)} u (<= ${PASSO}) · radice intercetto ${rd.n} coppie, max ${f(rd.mx)} u (<= 2,0) ${rd.at} · ${det}`; } }
  else { ok = oltre.length >= 2; perche = `${oltre.length} scene con la prima scrittura oltre il passo (>= 2) · salto max ${f(smax)} u · ${det}`; }
  console.log(`${ok ? '✓' : '✗'} ${braccio}: ${perche} · scritture ${W.length} · giri ${R.giri.join(' ')} · fps ${R.fps ?? '—'}`);
  if (!ok) esito = 1;
}
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close();
console.log(esito ? 'ROSSO' : 'VERDE'); setTimeout(() => process.exit(esito), 200);
