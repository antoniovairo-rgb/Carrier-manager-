#!/usr/bin/env node
/* [giro 712 PO-935] SONDA (non guardiano): nel braccio rosso di battito-264 (o in quello verde, CPM_ROSSO=0) registra OGNI passo del
   motore ricevuto in partita intera provocata: minuto, battito del minuto o sotto-passo, scena dichiarata prima/dopo, estrazioni rnd
   consumate dal passo, fase del live, se il passo e' una battuta doppia provocata. Stampa i passi doppi arrivati FUORI da 'playing'
   (quelli fuori ordine) e il totale dei sorteggi che hanno consumato. */
import { apriCarriera166, apriPrompt166, gioca166, seq166 } from './lib/partita-166.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const MIN = +(process.env.CPM_MIN || 30), ROSSO = process.env.CPM_ROSSO !== '0', PER = 77, K = +(process.env.CPM_K || 2), SEME = +(process.env.CPM_SEME || 7300);
const INIT = ROSSO ? { __CPM_NO_G264: true } : {}; for (const k of (process.env.CPM_INIT || '').split(',').filter(Boolean)) INIT[k] = true;
function provoca(per, k) { const si = window.setInterval, ci = window.clearInterval; const spenti = new Set(); window.__P264 = { doppi: 0, per, dentro: false };
  window.clearInterval = function (id) { spenti.add(id); return ci.call(window, id); };
  window.setInterval = function (fn, ms, ...a) { if (ms !== per || typeof fn !== 'function') return si.call(window, fn, ms, ...a);
    const id = si.call(window, function () { fn(); for (let j = 1; j < k; j++) if (!spenti.has(id)) { window.__P264.doppi++; window.__P264.dentro = true; try { fn(); } finally { window.__P264.dentro = false; } } }, ms); return id; }; }
function aggancia() { window.__P712 = []; let ult = null;
  const tot = () => { const o = window.__CPM_RND14 || {}; let s = 0; for (const k in o) s += o[k] | 0; return s; };
  setInterval(() => { const M = window.__CPM_MOTORE_OBJ && window.__CPM_MOTORE_OBJ(); if (!M || M === ult) return; ult = M; const t0 = M.tick;
    M.tick = function (ctx) { const a = tot(); const s0 = M.stato(); const ph = window.__CPM_PHASE ? String(window.__CPM_PHASE()) : '?';
      const r = t0.apply(this, arguments); const s1 = M.stato();
      if (window.__P712.length < 20000) window.__P712.push({ m: ctx && ctx.min != null ? ctx.min | 0 : null, dec: !!(ctx && ctx.dec), sc: s0.scena ? 1 : 0, sc2: s1.scena ? 1 : 0, r: tot() - a, ph, dop: !!(window.__P264 && window.__P264.dentro), n: Array.isArray(r) ? r.length : -1, tk: s1.tick, st: (s1.tick >= +(window.__ST712A||0) && s1.tick <= +(window.__ST712B||-1)) ? String(new Error().stack).split("\n").slice(2, 9).map(x => x.trim().replace(/http:\/\/localhost:\d+\//, "")).join(" < ") : undefined });
      return r; }; }, 2); }
const A = await apriCarriera166({ nome: 'Collaudo Salienti', init: INIT });
await A.page.evaluate(`(${provoca.toString()})(${PER},${K})`);
await A.page.evaluate(`(${aggancia.toString()})()`); await A.page.evaluate((x) => { window.__ST712A = x[0]; window.__ST712B = x[1]; }, (process.env.CPM_ST || '0,-1').split(',').map(Number));
await A.page.evaluate(() => { window.__CPM_RND14 = {}; window.__CPM_PASSI959 = {}; });
await apriPrompt166(A.page); const g = await gioca166(A.page, 'intera', { seme: SEME, fermaAlMinuto: MIN });
const P = await A.page.evaluate(() => window.__P712); const d = await A.page.evaluate(() => window.__P264.doppi); const F712 = await A.page.evaluate(() => window.__CPM_FUORI712 || null); console.log('guardia 712', JSON.stringify(F712));
await A.b.close(); A.srv.close();
const fuori = P.filter(p => p.ph !== 'playing');
console.log(`braccio ${ROSSO ? 'ROSSO' : 'VERDE'} init ${Object.keys(INIT).join('+') || '-'} · passi ${P.length} · battute doppie ${d} · passi fuori da playing ${fuori.length}`);
for (const p of fuori) console.log(`  ${p.m}' ${p.dec ? 'BATTITO' : 'sotto'} fase=${p.ph} doppio=${p.dop ? 1 : 0} scena ${p.sc}->${p.sc2} rnd ${p.r} eventi ${p.n} tick ${p.tk}`);
console.log(`ESTRAZIONI-FUORI ${fuori.reduce((s, p) => s + p.r, 0)} · PASSI-FUORI-SENZA-SCENA ${fuori.filter(p => !p.sc).length}`);
if (process.env.CPM_JSON) (await import('node:fs')).writeFileSync(process.env.CPM_JSON, JSON.stringify(P));
