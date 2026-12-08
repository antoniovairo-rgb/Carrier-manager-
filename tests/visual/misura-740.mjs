#!/usr/bin/env node
/* [giro 740 PO-986 «sul palo e sul fuori il portiere si tuffa gia' all'incornata»] SONDA: copia di misura-735, a sua volta copia di misura-726
   (partite vere S12, pilota «assist», esiti del tiro del compagno provocati con CPM_ESITO, pagina nuova per partita) con in piu' il
   testimone __CPM_W735: per ogni tiro del compagno che spreca, nel primo fotogramma del volo, chi ha il canale del portiere (t, at, tag
   dell'ultimo armamento __CPM_GK799) e la clip GLB del portiere (g, gw); per tutto il volo il peso massimo della clip di tuffo/parata
   (gwMax) e i fotogrammi con un gesto del portiere armato (fGk). Riga finale TUFFI735 {murati, conTuffo, gwMax}.
   Uso: CPM_GLB=1 CPM_ESITO=blocked CPM_SEMI=7,2021 node misura-735.mjs  (CPM_FLAG=__CPM_NO_G735,__CPM_NO_G735B per il braccio rosso). */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const SEMI = (process.env.CPM_SEMI || '1234,2021,7,99').split(',').map(Number);
const GLB = process.env.CPM_GLB === '1'; const FOTO = process.env.CPM_FOTO || null; if (FOTO) fs.mkdirSync(FOTO, { recursive: true });
const ESITO = process.env.CPM_ESITO || '';
const srv = await startServer(); const b = await launchBrowser();
function leggi(f, w) {
  if (!f.length) return { v: 'vuoto' };
  const gkDive = f.some(x => /^gk_/.test(x[3]));
  const iD = f.findIndex(x => x[1] === 'deflect');
  let maxX = -1e9, zAt = 0; for (const x of f) if (x[9] > maxX) { maxX = x[9]; zAt = x[10]; }
  const pre = iD > 0 ? f[iD - 1] : null;
  let v = 'altro';
  if (maxX >= 48.3 && Math.abs(zAt) > 3.6 && iD < 0) v = 'fuori';
  else if (pre && pre[9] >= 47.6 && Math.abs(pre[10]) >= 2.9 && Math.abs(pre[10]) <= 3.8 && pre[5] > 1.2) v = 'palo';
  else if (w && w.dDif <= 2 && !/^gk_/.test(w.gk)) v = 'murato';/* il rimbalzo addosso a un difensore (testimone __CPM_W726) */
  else if (pre && pre[9] < 43 && pre[5] > 4) v = 'murato';
  else if (pre && pre[5] <= 2.5 && gkDive) v = 'parata';
  return { v, gkDive, muro: w || null, maxX: +maxX.toFixed(2), zAt: +zAt.toFixed(2), defl: pre ? { x: pre[9], z: pre[10], dGk: pre[5] } : null, nf: f.length };
}
async function gioca(sd) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const sv = JSON.parse(JSON.stringify(save)); const pl = sv.player || sv; pl.name = pl.name + ' ' + sd;
  await page.addInitScript(([s, f, g]) => { window.__CPM_GLB = g; window.__CPM_REC = true; window.__CPM_REC710 = 1; window.__CPM_PRESENT = 1; window.__CPM_REALWAIT = 1;
    (f || '').split(',').forEach(k => { if (k) window[k] = 1; }); localStorage.setItem('cpm-match-speed', '2');
    if (!sessionStorage.getItem('__p740')) { localStorage.setItem('cpm-v3', JSON.stringify(s)); sessionStorage.setItem('__p740', '1'); } }, [sv, process.env.CPM_FLAG || '', GLB]);
  if (ESITO) await page.addInitScript((E) => { window.__P726 = 0; const ROT = ['wide', 'post', 'blocked'];
    setInterval(() => { try { const M = window.__CPM_MOTORE_OBJ && window.__CPM_MOTORE_OBJ(); if (!M || M.__p740 || typeof M.giocaScena !== 'function') return; const f = M.giocaScena;
      M.giocaScena = function (o) { const r = f.apply(this, arguments); if (r && r.fam === 'assist' && r.esito && r.esito !== 'intercettato') { const e = E === 'giro' ? ROT[window.__P726 % 3] : E === 'fp' ? ['wide', 'post'][window.__P726 % 2] : E;/* [giro 740] fp = fuori e palo a rotazione */ window.__P726++; return Object.assign({}, r, { ok: false, esito: e }); } return r; }; M.__p740 = 1; } catch (e) {} }, 200); }, ESITO);
  await page.goto(`http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(1500);
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await page.evaluate(() => window.__CPM_CAREER.playMatch());
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 60000 }).catch(() => {});
  await page.evaluate((s) => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: s, policy: 'assist', tickMs: 150 }), sd);
  const t0 = Date.now(); let ph = "", R = [], W = [], M = [], Z = []; const fatte = new Set();
  while (Date.now() - t0 < +(process.env.CPM_TETTO || 420000)) { try { ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE());
      R = await page.evaluate(() => window.__CPM_RES218 || []); W = await page.evaluate(() => window.__CPM_W710 || []); M = await page.evaluate(() => window.__CPM_W726 || []); Z = await page.evaluate(() => window.__CPM_W735 || []); } catch (e) { break; }
    if (ph === 'ended' || ph === 'ceremony') break;
    if (FOTO) { const L = W[W.length - 1]; const fr = L && L.f[L.f.length - 1]; if (L && !fatte.has(L.k) && fr && ((fr[1] === 'assist_shot' && fr[2] >= +(process.env.CPM_FOTO_T || 0.7)) || fr[1] === 'deflect' || (fr[1] === '' && fr[0] > 300))) {/* sul finire del volo, al rimbalzo o col pallone fermo fuori */ fatte.add(L.k);
      try { const n = FOTO + '/726-' + (process.env.CPM_FOTO_TAG || 'x') + '-s' + sd + '-k' + L.k + '-' + (L.m298 || 'nulla'); await page.screenshot({ path: n + '.png' }); fs.writeFileSync(n + '.json', JSON.stringify(L.f.slice(-3))); } catch (e) {} } await sleep(120); continue; }
    await sleep(1500); }
  const P = await page.evaluate(() => window.__P726 || 0).catch(() => 0); await ctx.close().catch(() => {});
  return { P, sd, ph, R: R.filter(r => r.rew === "assist"), W, M, Z };
}
const out = []; const q = [...SEMI];
await Promise.all([0, 1].map(async () => { while (q.length) { const sd = q.shift(); try { const r = await gioca(sd); out.push(r); console.log('seme ' + sd + ' fine ' + r.ph + ' scene assist ' + r.R.length + ' tiri del compagno in scena ' + r.W.length); } catch (e) { console.log('seme ' + sd + ' errore ' + String(e).slice(0, 160)); } } }));
await b.close(); srv.close();
if (process.env.CPM_JSON) fs.writeFileSync(process.env.CPM_JSON, JSON.stringify(out));
/* (1) motore: esiti del tiro del compagno sul passaggio arrivato; sp298 = l'esito che la partita ha scritto nel riquadro */
const es = {}, sp = {}; for (const o of out) for (const r of o.R) { if (r.g137) es[r.g137.esito] = (es[r.g137.esito] | 0) + 1; if (r.sp298) sp[r.sp298] = (sp[r.sp298] | 0) + 1; }
console.log('MOTORE esiti sugli assist ' + JSON.stringify(es) + ' · sprechi scritti nel riquadro ' + JSON.stringify(sp));
/* (2) scena: per ogni tiro del compagno in scena, l'esito che la scena ha ricevuto (m298) e cio' che ha mostrato */
const tab = {}; const righe = [];
for (const o of out) for (const S of o.W) { if (S.ok !== 'chance') continue; const L = leggi(S.f, (o.M || []).find(x => x.k === S.k)); const att = S.m298 || '(nessuno)';
  righe.push({ sd: o.sd, k: S.k, m298: att, ...L }); const c = (tab[att] = tab[att] || {}); c[L.v] = (c[L.v] | 0) + 1; }
for (const r of righe) console.log('  scena ' + JSON.stringify(r));
const atteso = { wide: 'fuori', post: 'palo', blocked: 'murato', saved: 'parata' };
const sprechi = righe.filter(r => /^(wide|post|blocked)$/.test(r.m298));
const RIEP = { motore: es, riquadro: sp, scena: tab, provocati: out.reduce((a, o) => a + (o.P || 0), 0), sprechiInScena: sprechi.length, sprechiVisti: sprechi.filter(r => r.v === atteso[r.m298]).length,
  perEsito: Object.fromEntries(['wide', 'post', 'blocked'].map(e => [e, { n: righe.filter(r => r.m298 === e).length, visti: righe.filter(r => r.m298 === e && r.v === atteso[e]).length }])),
  nessunEsito: righe.filter(r => r.m298 === '(nessuno)').length, tiriInScena: righe.length };
console.log('SCENA (esito ricevuto -> mostrato) ' + JSON.stringify(tab));
console.log('RIEPILOGO ' + JSON.stringify(RIEP));
/* [giro 740] il portiere sui tiri del compagno fuori e sul palo: armato = gesto del portiere gia' armato nel primo fotogramma del volo
   (tag dell'armamento); uGk/uGw = primo u del volo col gesto armato / con la clip di tuffo a peso >= 0,05. */
const Z = []; for (const o of out) for (const z of (o.Z || [])) if (z.m === 'wide' || z.m === 'post') Z.push({ sd: o.sd, ...z });
for (const z of Z) console.log('  tiro ' + JSON.stringify(z));
const tuffo = z => (z.fGk | 0) > 0 || (z.gwMax || 0) >= 0.05;
const sintesi = (m) => { const A = Z.filter(z => z.m === m); return { n: A.length, conTuffo: A.filter(tuffo).length, armatoAlTiro: A.filter(z => /^gk_/.test(z.t || '') && z.gk).length,
  uGk: A.filter(z => z.uGk != null).map(z => z.uGk), uGw: A.filter(z => z.uGw != null).map(z => z.uGw), tag: [...new Set(A.filter(z => z.t).map(z => z.tag))] }; };
console.log('TUFFI740 ' + JSON.stringify({ fuori: sintesi('wide'), palo: sintesi('post') }));
