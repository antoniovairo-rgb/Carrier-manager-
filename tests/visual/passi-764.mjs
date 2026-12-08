#!/usr/bin/env node
/* [giro 764 PO-944] GUARDIANO «l'etichetta del minuto di un passo non dipende dall'ordine dei battiti» — `npm run passi-764`.
   Il testimone __CPM_PASSI959 conta i passi del motore minuto per minuto (lo usano battito-264 c. e sonda-677). Prima del giro 764 il
   sotto-passo si etichettava con clockRef, che si aggiorna solo quando React rende il battito del minuto, mentre il motore riceve
   _mSub187 (il minuto dell'ultimo battito, 7.999.161): lo stesso passo, con le stesse estrazioni, finiva al minuto prima o a quello
   dopo secondo i tempi (misurato con sonda-764: 4 etichette diverse su 721 passi uguali). Dal 764 ogni passo porta il minuto che il
   motore riceve.
   COSA FA. Tre partite in parallelo («Collaudo Salienti», seme 7300, fino al CPM_MIN=30):
     RIFERIMENTO = soli highlight (ogni battito in flushSync: clockRef non e' mai indietro)
     VERDE       = partita intera, battute doppie provocate (come battito-264) + finestra provocata __CPM_FINESTRA187=2 (i primi
                   2 sotto-passi di ogni minuto vedono clockRef ancora al minuto chiuso: il ritardo del render, reso certo)
     ROSSO       = come il verde + __CPM_NO_G764 (etichetta da clockRef, come prima)
   Giudizio sui minuti 0..CPM_MIN-1: estrazioni rnd per minuto (__CPM_RND14) uguali al riferimento (prova che i passi sono gli
   stessi: senza, il confronto non giudica niente) e finestra entrata almeno 20 volte. VERDE = passi per minuto uguali al
   riferimento; ROSSO = almeno un minuto diverso. Non giudicato = rosso. Verde e rosso stampati per ultimi. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { apriCarriera166, apriPrompt166, gioca166 } from './lib/partita-166.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const MIN = +(process.env.CPM_MIN || 30), PER = 77, FIN = +(process.env.CPM_FIN || 2);

const s15 = fs.readFileSync(path.join(ROOT, 'src/15-live-match.jsx'), 'utf8');
const statico = (s15.match(/const _m764=window\.__CPM_NO_G764\?\(clockRef\.current\|0\):_mSub187;/g) || []).length === 1
  && !/const _m=clockRef\.current\|0;window\.__CPM_PASSI959/.test(s15);

function provoca(per) { const si = window.setInterval, ci = window.clearInterval; const spenti = new Set(); window.__P264 = { doppi: 0, per };
  window.clearInterval = function (id) { spenti.add(id); return ci.call(window, id); };
  window.setInterval = function (fn, ms, ...a) { if (ms !== per || typeof fn !== 'function') return si.call(window, fn, ms, ...a);
    const id = si.call(window, function () { fn(); if (!spenti.has(id)) { window.__P264.doppi++; fn(); } }, ms); return id; }; }
async function una(nome, modo, init) {
  const A = await apriCarriera166({ nome: 'Collaudo Salienti', init });
  let r = null, minMax = 0, note = [];
  try { if (!A.W) throw new Error('nessuna settimana con giornata di lega');
    if (modo === 'intera') await A.page.evaluate(`(${provoca.toString()})(${PER})`);
    await A.page.evaluate(() => { window.__CPM_RND14 = {}; window.__CPM_PASSI959 = {}; window.__CPM_W187 = { finestra: 0, turni: 0, ultimo: null }; });
    await apriPrompt166(A.page); const g = await gioca166(A.page, modo, { seme: 7300, fermaAlMinuto: MIN }); minMax = g.minMax | 0; note = g.note || [];
    r = await A.page.evaluate(() => ({ rnd: window.__CPM_RND14, passi: window.__CPM_PASSI959, fin: (window.__CPM_W187 || {}).finestra | 0, d: window.__P264 ? window.__P264.doppi : 0 }));
  } catch (e) { note.push(String(e.message).slice(0, 120)); }
  const err = A.errs.slice(0, 3); await A.b.close(); A.srv.close();
  return { nome, ...(r || { rnd: {}, passi: {}, fin: 0, d: 0 }), ok: !!r, minMax, note, err };
}
const t0 = Date.now();
const base = { __CPM_FINESTRA187: FIN };
const [RIF, VER, ROS] = await Promise.all([una('riferimento', 'solo', {}), una('verde', 'intera', base), una('rosso', 'intera', { ...base, __CPM_NO_G764: true })]);
function giudica(X) {
  const MP = Math.min(X.minMax, RIF.minMax, MIN); const dr = [], dp = []; let nP = 0;
  for (let m = 0; m < MP; m++) { const a = X.rnd[m] | 0, b = RIF.rnd[m] | 0, pa = X.passi[m] | 0, pb = RIF.passi[m] | 0; nP += pa;
    if (a !== b) dr.push(`${m}' ${a}/${b}`); if (pa !== pb) dp.push(`${m}' ${pa}/${pb}`); }
  const giud = X.ok && RIF.ok && MP >= MIN && nP >= 550 && dr.length === 0 && X.fin >= 20 && X.d >= 100 && X.err.length === 0 && RIF.err.length === 0;
  return { giud, dr, dp, nP, MP };
}
const v = giudica(VER), r = giudica(ROS);
const riga = (X, g) => `passi fino al ${g.MP}' ${g.nP} · finestra provocata ${X.fin} · battute doppie ${X.d} · rnd per minuto ${g.dr.length ? 'DIVERSI ' + g.dr.slice(0, 4).join(', ') : 'uguali'} · passi per minuto ${g.dp.length ? 'diversi (' + g.dp.length + '): ' + g.dp.slice(0, 6).join(', ') : 'uguali'}${g.giud ? '' : ' · NON GIUDICATO ' + JSON.stringify([...X.note, ...X.err, ...RIF.note, ...RIF.err]).slice(0, 200)}`;
console.log(`A. STATICO ${statico ? '✓' : '✗'} il sotto-passo conta _mSub187 (il minuto passato al motore); clockRef solo col rosso __CPM_NO_G764`);
console.log(`B. VERDE (intera + __CPM_FINESTRA187=${FIN}) contro soli highlight: ${riga(VER, v)}`);
console.log(`C. ROSSO (+ __CPM_NO_G764): ${riga(ROS, r)}`);
console.log(`durata ${Math.round((Date.now() - t0) / 1000)} s`);
const verde = statico && v.giud && v.dp.length === 0, rosso = r.giud && r.dp.length > 0;
console.log(`VERDE: ${verde ? 'PASSA' : 'NON PASSA'}`);
console.log(`ROSSO: ${rosso ? 'CADE (come deve): con l\'etichetta da clockRef lo stesso passo cambia minuto' : 'NON CADE — il guardiano e\' cieco'}`);
process.exit(verde && rosso ? 0 : 1);
