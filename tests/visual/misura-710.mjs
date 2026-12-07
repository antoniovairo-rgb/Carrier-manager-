#!/usr/bin/env node
/* [giro 710 PO-922 «molto spesso gli assist vanno a buon fine ma il compagno non segna, il piu' delle volte la parata del portiere non
   e' evidente»] SONDA su partite vere dal salvataggio S12 (pilota automatico, politica «assist»), pagina nuova per partita, due alla volta.
   Misura (1) l'esito del tiro del compagno sul passaggio arrivato (testimone __CPM_RES218: giocaScena) e (2) per ogni tiro del compagno
   PARATO la scena 3D dal testimone __CPM_W710 (fotogramma disegnato): anticipo del tuffo sul contatto, spostamento del portiere, portiere
   nel quadro e sua altezza apparente, distanza minima pallone-portiere.
   Uso: node misura-710.mjs  (CPM_SEMI=1,2,3 · CPM_FLAG=__CPM_NO_G710 per il braccio rosso · CPM_JSON=file per salvare tutto). */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const SEMI = (process.env.CPM_SEMI || '1234,2021,7,99').split(',').map(Number);
const GLB = process.env.CPM_GLB === '1'; const FOTO = process.env.CPM_FOTO || null; if (FOTO) fs.mkdirSync(FOTO, { recursive: true });
const srv = await startServer(); const b = await launchBrowser();
async function gioca(sd) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const sv = JSON.parse(JSON.stringify(save)); const pl = sv.player || sv; pl.name = pl.name + ' ' + sd;
  await page.addInitScript(([s, f, g]) => { window.__CPM_GLB = g; window.__CPM_REC = true; window.__CPM_REC710 = 1; window.__CPM_PRESENT = 1; window.__CPM_REALWAIT = 1;
    (f || '').split(',').forEach(k => { if (k) window[k] = 1; }); localStorage.setItem('cpm-match-speed', '2');
    if (!sessionStorage.getItem('__p710')) { localStorage.setItem('cpm-v3', JSON.stringify(s)); sessionStorage.setItem('__p710', '1'); } }, [sv, process.env.CPM_FLAG || '', GLB]);
  if (process.env.CPM_PARATA) await page.addInitScript(() => { window.__P710 = 0;/* come highlight-95 CPM_G138PARATA: ogni passaggio arrivato diventa un tiro del compagno PARATO, il resto lo fa il gioco */
    setInterval(() => { try { const M = window.__CPM_MOTORE_OBJ && window.__CPM_MOTORE_OBJ(); if (!M || M.__p710 || typeof M.giocaScena !== 'function') return; const f = M.giocaScena;
      M.giocaScena = function (o) { const r = f.apply(this, arguments); if (r && r.fam === 'assist' && r.esito && r.esito !== 'intercettato') { window.__P710++; return Object.assign({}, r, { ok: false, esito: 'saved' }); } return r; }; M.__p710 = 1; } catch (e) {} }, 200); });
  await page.goto(`http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(1500);
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await page.evaluate(() => window.__CPM_CAREER.playMatch());
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 60000 }).catch(() => {});
  await page.evaluate((s) => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: s, policy: 'assist', tickMs: 150 }), sd);
  const t0 = Date.now(); let ph = '', R = [], W = []; const fatte = new Set();
  while (Date.now() - t0 < +(process.env.CPM_TETTO || 420000)) { try { ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE());
      R = await page.evaluate(() => window.__CPM_RES218 || []); W = await page.evaluate(() => window.__CPM_W710 || []); } catch (e) { break; }
    if (ph === 'ended' || ph === 'ceremony') break;
    if (FOTO) { const L = W[W.length - 1]; const fr = L && L.f[L.f.length - 1]; const iC = L ? L.f.findIndex(x => x[1] !== 'assist_shot') : -1; if (L && !fatte.has(L.k) && fr && (process.env.CPM_FOTO_CONTATTO ? (iC > 0 && L.f.length - 1 - iC <= 2) : (fr[1] === 'assist_shot' && fr[2] >= +(process.env.CPM_FOTO_T || 0.62)))) { fatte.add(L.k);
      try { await page.screenshot({ path: FOTO + '/710-' + (process.env.CPM_FOTO_TAG || 'x') + '-s' + sd + '-k' + L.k + '.png' }); fs.writeFileSync(FOTO + '/710-' + (process.env.CPM_FOTO_TAG || 'x') + '-s' + sd + '-k' + L.k + '.json', JSON.stringify(fr)); } catch (e) {} } await sleep(150); continue; }
    await sleep(1500); }
  const P = await page.evaluate(() => window.__P710 || 0).catch(() => 0); await ctx.close().catch(() => {});
  return { P, sd, ph, R: R.filter(r => r.rew === 'assist'), W };
}
const out = []; const q = [...SEMI];
await Promise.all([0, 1].map(async () => { while (q.length) { const sd = q.shift(); try { const r = await gioca(sd); out.push(r); console.log('seme ' + sd + ' fine ' + r.ph + ' scene assist ' + r.R.length + ' tiri del compagno ' + r.W.length); } catch (e) { console.log('seme ' + sd + ' errore ' + String(e).slice(0, 120)); } } }));
await b.close(); srv.close();
if (process.env.CPM_JSON) fs.writeFileSync(process.env.CPM_JSON, JSON.stringify(out));
const es = {}; let arr = 0, gol = 0, xg = []; for (const o of out) for (const r of o.R) { if (!r.g137) continue; es[r.g137.esito] = (es[r.g137.esito] | 0) + 1; if (r.g137.esito !== 'intercettato') { arr++; if (r.g137.ok) gol++; if (r.g137.xg != null) xg.push(r.g137.xg); } }
console.log('ESITI del motore sugli assist: ' + JSON.stringify(es) + ' · passaggi arrivati ' + arr + ' · compagno a segno ' + gol + ' (' + (arr ? (100 * gol / arr).toFixed(1) : '-') + '%) · xG medio del tiro ' + (xg.length ? (xg.reduce((a, x) => a + x, 0) / xg.length).toFixed(3) : '-'));
const sc = [];
for (const o of out) for (const S of o.W) { if (S.m298 && S.m298 !== 'saved') continue; if (S.ok !== 'chance') continue; const f = S.f; if (!f.length) continue;
  const iC = f.findIndex(x => x[1] !== 'assist_shot'); const tC = iC >= 0 ? f[iC][0] : null; const iD = f.findIndex(x => x[3] === 'gk_dive' || x[3] === 'gk_block' || x[3] === 'gk_catch');
  const tD = iD >= 0 ? f[iD][0] : null; const z0 = f[0][12]; const dz = Math.max(...f.slice(0, iC >= 0 ? iC + 1 : f.length).map(x => Math.abs(x[12] - z0)));
  const fin = f.slice(0, iC >= 0 ? iC + 6 : f.length); const on = fin.filter(x => Math.abs(x[6]) <= 1 && Math.abs(x[7]) <= 1).length / Math.max(1, fin.length);
  const h = fin.map(x => x[8]).sort((a, b) => a - b)[Math.floor(fin.length / 2)]; const md = Math.min(...fin.map(x => x[5]));
  sc.push({ sd: o.sd, k: S.k, tC, tD, lead: (tC != null && tD != null) ? tC - tD : null, dz: +dz.toFixed(2), on: +on.toFixed(2), h, md, nf: f.length }); }
for (const s of sc) console.log('  parata ' + JSON.stringify(s));
const cont = sc.filter(s => s.tC != null);
const dzC = []; for (const o of out) for (const S of o.W) { if (S.ok !== 'chance' || (S.m298 && S.m298 !== 'saved')) continue; const f = S.f; const iC = f.findIndex(x => x[1] !== 'assist_shot'); if (iC < 0) continue; dzC.push(+Math.abs(f[iC][12] - f[0][12]).toFixed(2)); }
const RIEP = { parate: sc.length, conContatto: cont.length, tuffoPrima: cont.filter(s => s.tD != null && s.tD <= s.tC).length, dzContatto: dzC, forzate: out.reduce((a, o) => a + (o.P || 0), 0), assist: es, arrivati: arr, gol };
const ok = sc.filter(s => s.lead != null); const med = (v) => { v = v.slice().sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)] : null; };
console.log('PARATE ' + sc.length + ' · con tuffo ' + ok.length + ' · anticipo tuffo->contatto mediano ' + med(ok.map(s => s.lead)) + ' ms · spostamento portiere mediano ' + med(sc.map(s => s.dz)) + ' u · portiere nel quadro ' + med(sc.map(s => s.on)) + ' · altezza apparente mediana ' + med(sc.map(s => s.h)) + ' · distanza minima mediana ' + med(sc.map(s => s.md)));
console.log('RIEPILOGO ' + JSON.stringify(RIEP));
