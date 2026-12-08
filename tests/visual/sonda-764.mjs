#!/usr/bin/env node
/* [giro 764 PO-944] SONDA (non guardiano): per ogni passo del motore registra in ordine l'etichetta di minuto scritta in
   __CPM_PASSI959 (chiave incrementata) e il passo vero (ctx.min passato al motore, tick del motore dopo il passo, scena, estrazioni rnd,
   fase del live). Gioca intera provocata (rosso 264 come sonda-677) e solo, fino a CPM_MIN, e stampa per numero di tick le coppie
   in cui l'etichetta differisce fra le due corse mentre il passo e' lo stesso. */
import { apriCarriera166, apriPrompt166, gioca166 } from './lib/partita-166.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const MIN = +(process.env.CPM_MIN || 30), PER = 77;
const INIT0 = {}; for (const k of (process.env.CPM_INIT || '__CPM_NO_G264').split(',').filter(Boolean)) INIT0[k] = true;
function provoca(per) { const si = window.setInterval, ci = window.clearInterval; const spenti = new Set(); window.__P264 = { doppi: 0, per };
  window.clearInterval = function (id) { spenti.add(id); return ci.call(window, id); };
  window.setInterval = function (fn, ms, ...a) { if (ms !== per || typeof fn !== 'function') return si.call(window, fn, ms, ...a);
    const id = si.call(window, function () { fn(); if (!spenti.has(id)) { window.__P264.doppi++; fn(); } }, ms); return id; }; }
function aggancia() { window.__L764 = []; let ult = null;
  const tot = () => { const o = window.__CPM_RND14 || {}; let s = 0; for (const k in o) s += o[k] | 0; return s; };
  window.__CPM_PASSI959 = new Proxy({}, { set(o, k, v) { o[k] = v; window.__L764.push({ et: +k }); return true; } });
  setInterval(() => { const M = window.__CPM_MOTORE_OBJ && window.__CPM_MOTORE_OBJ(); if (!M || M === ult) return; ult = M; const t0 = M.tick;
    M.tick = function (ctx) { const a = tot(); const s0 = M.stato(); const ph = window.__CPM_PHASE ? String(window.__CPM_PHASE()) : '?';
      const r = t0.apply(this, arguments); const s1 = M.stato();
      window.__L764.push({ m: ctx && ctx.min != null ? ctx.min | 0 : null, dec: !!(ctx && ctx.dec), sc: s0.scena ? 1 : 0, r: tot() - a, ph, tk: s1.tick });
      return r; }; }, 2); }
async function una(modo) {
  const A = await apriCarriera166({ nome: 'Collaudo Salienti', init: INIT0 });
  if (modo === 'intera') await A.page.evaluate(`(${provoca.toString()})(${PER})`);
  await A.page.evaluate(() => { window.__CPM_RND14 = {}; });
  await A.page.evaluate(`(${aggancia.toString()})()`);
  await apriPrompt166(A.page); await gioca166(A.page, modo, { seme: 7300, fermaAlMinuto: MIN });
  const L = await A.page.evaluate(() => window.__L764); await A.b.close(); A.srv.close();
  if (process.env.CPM_RAW) { const [a, b] = process.env.CPM_RAW.split(',').map(Number); let i0 = L.findIndex(x => x.tk >= a); console.log('RAW', modo); for (let i = Math.max(0, i0 - 3); i < L.length && !(L[i].tk > b); i++) console.log('  ', JSON.stringify(L[i])); }
  /* accoppia: ogni passo con l'etichetta scritta subito prima o subito dopo (al piu' una per passo) */
  const P = []; let pend = null;
  for (const x of L) { if (x.et != null) { if (P.length && P[P.length - 1].et == null && !pend) P[P.length - 1].et = x.et; else pend = x.et; } else { P.push({ ...x, et: pend }); pend = null; } }
  return P;
}
const I = await una('intera'), S = await una('solo');
const byT = (P) => { const m = new Map(); for (const p of P) m.set(p.tk, p); return m; };
const MI = byT(I), MS = byT(S); let n = 0, dEt = 0, dM = 0;
for (const [tk, a] of MI) { const b = MS.get(tk); if (!b) continue; n++; if (a.et !== b.et) { dEt++; if (dEt <= 12) console.log(`tick ${tk}: etichetta ${a.et}/${b.et} · min passato ${a.m}/${b.m} · dec ${+a.dec}/${+b.dec} · fase ${a.ph}/${b.ph} · scena ${a.sc}/${b.sc} · rnd ${a.r}/${b.r}`); } if (a.m !== b.m) dM++; }
console.log(`passi comuni ${n} · etichetta diversa ${dEt} · min passato diverso ${dM} · passi ${I.length}/${S.length}`);
