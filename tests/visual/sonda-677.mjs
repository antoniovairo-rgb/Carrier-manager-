#!/usr/bin/env node
/* [giro 677] SONDA (non guardiano): dove si separano partita intera e soli highlight nel braccio rosso di battito-264.
   Gioca intera (provocata, rosso o verde secondo CPM_ROSSO) e solo, fino a CPM_MIN, e confronta le estrazioni rnd per minuto
   del motore (__CPM_RND14) e i passi per minuto (__CPM_PASSI959). */
import { apriCarriera166, apriPrompt166, gioca166, seq166 } from './lib/partita-166.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const MIN = +(process.env.CPM_MIN || 30), ROSSO = process.env.CPM_ROSSO !== '0', PER = 77, TRIPLA = +(process.env.CPM_K || 2);
function provoca(per, k) { const si = window.setInterval, ci = window.clearInterval; const spenti = new Set(); window.__P264 = { doppi: 0, per };
  window.clearInterval = function (id) { spenti.add(id); return ci.call(window, id); };
  window.setInterval = function (fn, ms, ...a) { if (ms !== per || typeof fn !== 'function') return si.call(window, fn, ms, ...a);
    const id = si.call(window, function () { fn(); for (let j = 1; j < k; j++) if (!spenti.has(id)) { window.__P264.doppi++; fn(); } }, ms); return id; }; }
async function una(modo, prov) {
  const A = await apriCarriera166({ nome: 'Collaudo Salienti', init: ROSSO ? { __CPM_NO_G264: true } : {} });
  if (prov) await A.page.evaluate(`(${provoca.toString()})(${PER},${TRIPLA})`);
  await A.page.evaluate(() => { window.__CPM_RND14 = {}; window.__CPM_PASSI959 = {}; });
  await apriPrompt166(A.page); const g = await gioca166(A.page, modo, { seme: 7300, fermaAlMinuto: MIN });
  const r = await A.page.evaluate(() => ({ rnd: window.__CPM_RND14, passi: window.__CPM_PASSI959, d: window.__P264 && window.__P264.doppi }));
  await A.b.close(); A.srv.close(); return { ...r, seq: seq166(g.ev || []) };
}
const I = await una('intera', true), S = await una('solo', false);
console.log('rosso', ROSSO, 'k', TRIPLA, 'doppi', I.d);
for (let m = 0; m <= MIN + 1; m++) { const a = I.rnd[m] | 0, b = S.rnd[m] | 0, pa = I.passi[m] | 0, pb = S.passi[m] | 0; console.log(`${m}' rnd ${a}/${b}${a !== b ? ' ≠' : ''} passi ${pa}/${pb}${pa !== pb ? ' ≠' : ''}`); }
const L = Math.min(I.seq.length, S.seq.length); for (let i = 0; i < L; i++) if (JSON.stringify(I.seq[i]) !== JSON.stringify(S.seq[i])) { console.log('prima voce diversa', i, JSON.stringify(I.seq[i]).slice(0, 160)); break; }
if (process.env.CPM_DUMP) { for (const e of I.seq) if (e.min >= +process.env.CPM_DUMP - 2 && e.min <= +process.env.CPM_DUMP + 1) console.log('I', JSON.stringify(e).slice(0, 200)); for (const e of S.seq) if (e.min >= +process.env.CPM_DUMP - 2 && e.min <= +process.env.CPM_DUMP + 1) console.log('S', JSON.stringify(e).slice(0, 200)); }
