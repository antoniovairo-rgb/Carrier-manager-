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
   Uso: node scatto-638.mjs · CPM_SOLO=verde|rosso · CPM_SCENE=18,47,... */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene598 } from './misura-598.mjs';
const SOLO = process.env.CPM_SOLO || '';
const NO672 = !!process.env.CPM_NO_G672; const TS = NO672 ? {} : { tempoScena: true, ...(process.env.CPM_PRIMA ? { prima: +process.env.CPM_PRIMA } : {}) }; /* [giro 672 PO-866] attese in secondi di scena (misura-598, giro 663) */
const SCENE = (process.env.CPM_SCENE || '18,47,111,158,47,47,47,18,47').split(',').map(Number);
const f = (x, n = 2) => x == null ? '—' : (+x).toFixed(n);
function radice(righe) {
  const by = new Map(); for (const r of righe) { if (r.e || r.gk || r.src !== 'passfail' || r.w < 0.5 || r.rx == null) continue; const k = r.g + '|' + r.i + '|' + r.clip; (by.get(k) || by.set(k, []).get(k)).push(r); }
  let n = 0, mx = 0, at = ''; for (const [k, L] of by) for (let j = 1; j < L.length; j++) { if (L[j].tm - L[j - 1].tm > 400) continue; n++; const d = Math.hypot(L[j].rx - L[j - 1].rx, L[j].rz - L[j - 1].rz); if (d > mx) { mx = d; at = k; } }
  return { n, mx, at };
}
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0;
for (const braccio of ['verde', 'rosso']) {
  if (SOLO && SOLO !== braccio) continue;
  const R = await scene598(b, port, { flags: braccio === 'rosso' ? '__CPM_NO_G638' : '', scene: SCENE, esiti: ['fail'], nome: 'Scatto638', ...TS });
  const W = (R.r638 || []).filter(x => x.no === (braccio === 'rosso' ? 1 : 0)), smax = W.length ? Math.max(...W.map(x => x.s)) : null, rd = radice(R.righe);
  let ok, perche;
  if (!R.glb) { ok = false; perche = 'corpi GLB non caricati: NON GIUDICATO'; }
  else if (R.errori.length) { ok = false; perche = 'errori di pagina: ' + R.errori[0]; }
  else if ((R.tetti || []).length) { ok = false; perche = `scene senza i loro secondi di scena: ${R.tetti.join(' ')}: NON GIUDICATO`; }
  else if (W.length < 10) { ok = false; perche = `solo ${W.length} scritture della ripartenza: NON GIUDICATO`; }
  /* [giro 672 — PO-844] dal giro 640 (PO-807) dopo l'intercetto non c'e' piu' la seconda scivolata (passfail): la radice ha 0 coppie in
     entrambi i bracci, anche su main pulito (giro 663). Che non torni lo giudica piede-598 (braccio verde640: nessuna seconda scivolata).
     Qui: se una scivolata passfail c'e', la sua radice non salta (max <= 2,0 u); se non c'e', la radice e' dichiarata e non giudicata, e il
     braccio si giudica sul salto della ripartenza, che e' la sua grandezza. CPM_NO_G672=1: il criterio di prima (servono 15 coppie). */
  /* [giro 672 — PO-867] LA SOGLIA DEI DUE BRACCI E' IL PASSO DELLA RIPARTENZA. Col verde il salto di una scrittura e' solo il passo della
     ripartenza, 5 u/s x dt di scena, e sul banco (sempre sotto 20 fps) dt e' tappato a 0,05 s: 0,25 u per costruzione. MISURATO, 7 corse
     in tempo di scena, quattro e due insieme: massimo 0,25 u in tutte (oltre 1.500 scritture). Col rosso il salto e' quanto un'altra guida
     ha spostato il corpo dalla base fissa: dal giro 640 non c'e' piu' la seconda scivolata che lo spostava di 1,4-3,7 u, e i massimi per
     corsa sono 0,49 · 0,65 · 0,87 · 1,11 · 3,31 · 3,88 u (meta' sotto la soglia 1,0 di prima, sotto carico e no), ma in OGNI corsa almeno
     2 scritture superano 0,3 u (2-7). Ora: verde massimo <= 0,3 u (era 0,5: il passo e' 0,25), rosso almeno 2 scritture > 0,3 u (era il
     massimo >= 1,0). CPM_NO_G672=1: le soglie di prima. */
  else if (braccio === 'verde' && !NO672) { ok = smax <= 0.3 && (rd.n === 0 || rd.mx <= 2.0); perche = `salto max ${f(smax)} u (<= 0,3) · radice passfail ${rd.n ? rd.n + ' coppie, max ' + f(rd.mx) + ' u (<= 2,0) ' + rd.at : '0 coppie: nessuna seconda scivolata dal giro 640, dichiarata'}`; }
  else if (braccio === 'verde') { ok = smax <= 0.5 && rd.n >= 15 && rd.mx <= 2.0; perche = `salto max ${f(smax)} u (<= 0,5) · radice passfail ${rd.n} coppie, max ${f(rd.mx)} u (<= 2,0) ${rd.at}`; }
  else if (!NO672) { const n3 = W.filter(x => x.s > 0.3).length; ok = n3 >= 2; perche = `${n3} scritture oltre il passo della ripartenza (> 0,3 u, servono 2) · salto max ${f(smax)} u`; }
  else { ok = smax >= 1.0; perche = `salto max ${f(smax)} u (>= 1,0) · radice passfail max ${f(rd.mx)} u ${rd.at}`; }
  console.log(`${ok ? '✓' : '✗'} ${braccio}: ${perche} · scritture ${W.length} · giri ${R.giri.join(' ')} · fps ${R.fps ?? '—'} · salti > 0,3 u: ${W.filter(x => x.s > 0.3).map(x => x.k + ' ' + f(x.s)).join(' ') || '—'}`);
  if (!ok) esito = 1;
}
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close();
console.log(esito ? 'ROSSO' : 'VERDE'); setTimeout(() => process.exit(esito), 200);
