#!/usr/bin/env node
/* [giro 726 PO-968 «il tiro del compagno fuori / sul palo / murato non si vede mai in 3D»] SONDA su partite vere dal salvataggio S12
   (pilota automatico, politica «assist»), pagina nuova per partita, due alla volta. Per ogni tiro del compagno dopo il passaggio arrivato
   confronta (1) l'esito deciso dal motore (giocaScena, testimone __CPM_RES218) con (2) cio' che la scena 3D ha mostrato (testimone
   __CPM_W710 sul fotogramma disegnato: post-arco, gesto del portiere, pallone e portiere in scena).
   Lettura della scena (coordinate di scena: linea di porta x 48,6, pali |z| 3,35):
     fuori  = il pallone passa la linea di fondo (x >= 48,3) fuori dai pali (|z| > 3,6) e il portiere non lo respinge;
     palo   = al primo fotogramma del rimbalzo (deflect) il pallone e' sul legno: x >= 48,2 e |z| fra 3,1 e 3,6 (giro 741; era x >= 47,6 e 2,9-3,8 al fotogramma prima);
     murato = il pallone rimbalza addosso a un difensore (<= 2 u, testimone __CPM_W726) senza tuffo del portiere, o prima di x 43 lontano dal portiere;
     parata = il pallone rimbalza vicino al portiere (<= 2,5 u) dopo un tuffo;
     altro  = nessuna delle quattro.
   Uso: node misura-726.mjs  (CPM_SEMI=1234,99 · CPM_ESITO=giro|wide|post|blocked per PROVOCARE gli esiti: ogni passaggio arrivato
   diventa un tiro del compagno con quell'esito, a rotazione con «giro» · CPM_FLAG=__CPM_NO_G726 per il braccio rosso ·
   CPM_JSON=file · CPM_FOTO=cartella per una foto sul finire del volo o al rimbalzo). */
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
  else if (iD >= 0 && (process.env.CPM_PALO_VECCHIO === '1'
      ? (pre && pre[9] >= 47.6 && Math.abs(pre[10]) >= 2.9 && Math.abs(pre[10]) <= 3.8 && pre[5] > 1.2)
      : (f[iD][9] >= 48.2 && Math.abs(f[iD][10]) >= 3.1 && Math.abs(f[iD][10]) <= 3.6 && f[iD][5] > 1.2))) v = 'palo';
  /* [giro 741 PO-981] il palo si legge nel fotogramma del CONTATTO (il primo «deflect», arco a 0: il pallone e' dove ha toccato), non in
     quello prima, e stretto sul legno: x >= 48,2 (palo a 48,6, pallone sul piano 48,4) e |z| 3,1-3,6 (palo a 3,35). La lettura del giro 726
     (fotogramma prima del rimbalzo, x >= 47,6, |z| 2,9-3,8) dava «palo» anche a un pallone che rimbalzava 1 u davanti alla linea:
     misurato prima del giro 741 il contatto stava a x 47,4-48,1 in 11 pali su 11. CPM_PALO_VECCHIO=1 rimette la lettura del 726. */
  else if (w && w.dDif <= 2 && !/^gk_/.test(w.gk)) v = 'murato';/* il rimbalzo addosso a un difensore (testimone __CPM_W726) */
  else if (pre && pre[9] < 43 && pre[5] > 4) v = 'murato';
  else if (pre && pre[5] <= 2.5 && gkDive) v = 'parata';
  const c = iD >= 0 ? f[iD] : null;
  return { v, gkDive, muro: w || null, maxX: +maxX.toFixed(2), zAt: +zAt.toFixed(2), defl: pre ? { x: pre[9], z: pre[10], dGk: pre[5] } : null, cont: c ? { x: c[9], z: c[10], dGk: c[5], t: c[2] } : null, nf: f.length };
}
async function gioca(sd) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const sv = JSON.parse(JSON.stringify(save)); const pl = sv.player || sv; pl.name = pl.name + ' ' + sd;
  await page.addInitScript(([s, f, g]) => { window.__CPM_GLB = g; window.__CPM_REC = true; window.__CPM_REC710 = 1; window.__CPM_PRESENT = 1; window.__CPM_REALWAIT = 1;
    (f || '').split(',').forEach(k => { if (k) window[k] = 1; }); localStorage.setItem('cpm-match-speed', '2');
    if (!sessionStorage.getItem('__p726')) { localStorage.setItem('cpm-v3', JSON.stringify(s)); sessionStorage.setItem('__p726', '1'); } }, [sv, process.env.CPM_FLAG || '', GLB]);
  if (ESITO) await page.addInitScript((E) => { window.__P726 = 0; const ROT = ['wide', 'post', 'blocked'];
    setInterval(() => { try { const M = window.__CPM_MOTORE_OBJ && window.__CPM_MOTORE_OBJ(); if (!M || M.__p726 || typeof M.giocaScena !== 'function') return; const f = M.giocaScena;
      M.giocaScena = function (o) { const r = f.apply(this, arguments); if (r && r.fam === 'assist' && r.esito && r.esito !== 'intercettato') { const e = E === 'giro' ? ROT[window.__P726 % 3] : E; window.__P726++; return Object.assign({}, r, { ok: false, esito: e }); } return r; }; M.__p726 = 1; } catch (e) {} }, 200); }, ESITO);
  await page.goto(`http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(1500);
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await page.evaluate(() => window.__CPM_CAREER.playMatch());
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 60000 }).catch(() => {});
  await page.evaluate((s) => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: s, policy: 'assist', tickMs: 150 }), sd);
  const t0 = Date.now(); let ph = '', R = [], W = [], M = []; const fatte = new Set();
  while (Date.now() - t0 < +(process.env.CPM_TETTO || 420000)) { try { ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE());
      R = await page.evaluate(() => window.__CPM_RES218 || []); W = await page.evaluate(() => window.__CPM_W710 || []); M = await page.evaluate(() => window.__CPM_W726 || []); } catch (e) { break; }
    if (ph === 'ended' || ph === 'ceremony') break;
    if (FOTO) { const L = W[W.length - 1]; const fr = L && L.f[L.f.length - 1]; if (L && !fatte.has(L.k) && fr && ((fr[1] === 'assist_shot' && fr[2] >= +(process.env.CPM_FOTO_T || 0.7)) || fr[1] === 'deflect' || (fr[1] === '' && fr[0] > 300))) {/* sul finire del volo, al rimbalzo o col pallone fermo fuori */ fatte.add(L.k);
      try { const n = FOTO + '/726-' + (process.env.CPM_FOTO_TAG || 'x') + '-s' + sd + '-k' + L.k + '-' + (L.m298 || 'nulla'); await page.screenshot({ path: n + '.png' }); fs.writeFileSync(n + '.json', JSON.stringify(L.f.slice(-3))); } catch (e) {} } await sleep(120); continue; }
    await sleep(1500); }
  const P = await page.evaluate(() => window.__P726 || 0).catch(() => 0); await ctx.close().catch(() => {});
  return { P, sd, ph, R: R.filter(r => r.rew === 'assist'), W, M };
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
