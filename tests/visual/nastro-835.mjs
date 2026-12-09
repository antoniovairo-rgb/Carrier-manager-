#!/usr/bin/env node
/* [giro 835 PO-554, decisione PO 19/11 «Pannello in piedi»] GUARDIANO del nastro della competizione IN PIEDI, sul percorso vero
   (salvataggio → partita → ingresso in campo), una pagina nuova per stadio, di notte a ora congelata. La scena si prende dal banco
   (Object3D.add), non dal testimone del gioco. Per ogni lato lungo (panchine z<0 · fronte z>0), sulle mesh etichettate
   `ost245 = 'nastro-competizione'` e `'cartellone-led'`:
   · IN PIEDI: ogni tratto alto >= 0,45 e spesso <= 0,05 in z (un piano verticale, non steso);
   · POGGIA: ogni 0,25 u lungo il tratto c'e' un cartellone dello stesso lato col bordo alto entro 0,10 dal piede del tratto;
   · VARCO: sul lato panchine nessun tratto entra in |x - bocca| < 4,77 (giro 245);
   · PRESENTE: lato fronte >= 80 u di pannello, lato panchine >= 60 u.
   VERDE: tutto vero in ogni stadio. «Non giudicato» (ingresso non visto · scena non catturata · bocca non dichiarata · nessun
   cartellone) = ROSSO.
   ROSSO (CPM_PROVA_ROSSO=1 → window.__CPM_NO_G835 = nastro steso del giro 285): il guardiano DEVE vedere in OGNI stadio un tratto
   non in piedi; esce 0 solo se lo vede.
   CPM_SCENARI=a,b · CPM_TOD · CPM_GLB=1 (foto coi corpi accesi) · CPM_FOTO_DIR · CPM_TAG */
import fs from 'node:fs'; import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, clickByText, sleep, ROOT } from './lib/harness.mjs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const ROSSO = !!process.env.CPM_PROVA_ROSSO, GLB = process.env.CPM_GLB === '1', TOD = process.env.CPM_TOD || 'night', TAG = process.env.CPM_TAG || (ROSSO ? 'rosso' : 'dopo');
const DIR = process.env.CPM_FOTO_DIR || path.join(ROOT, 'tests', 'visual', 'out', 'giro835'); fs.mkdirSync(DIR, { recursive: true });
const TPL = { comunale: 15000, inglese: 35000, borgo: 3000, arena: 60000 };
const PIANO = (process.env.CPM_SCENARI || 'comunale,borgo,arena').split(',');
const srv = await startServer(process.env.CPM_ROOT || ROOT); const port = srv.address().port; const b = await launchBrowser();
const misura = () => { const S = window.__SC835, T = window.THREE; if (!S) return { err: 'scena non catturata' };
  const tun = (window.__CPM_G245 || {}).tunnel || (window.__CPM_STADI246 || {}).tunnel || null; if (!tun) return { err: 'bocca non dichiarata' };
  S.updateMatrixWorld(true); const bb = new T.Box3(); const N = [], C = [];
  const vis = o => { for (let p = o; p; p = p.parent) if (p.visible === false) return false; return true; };
  S.traverse(o => { const k = o.userData && o.userData.ost245; if (!o.isMesh || !vis(o) || (k !== 'nastro-competizione' && k !== 'cartellone-led')) return; bb.setFromObject(o);
    const d = { x: [+bb.min.x.toFixed(2), +bb.max.x.toFixed(2)], y: [+bb.min.y.toFixed(2), +bb.max.y.toFixed(2)], z: [+bb.min.z.toFixed(2), +bb.max.z.toFixed(2)] }; if (Math.abs((d.z[0] + d.z[1]) / 2) < 34) return; (k === 'cartellone-led' ? C : N).push(d); });
  return { tun, N, C }; };
const giudica = m => { const g = []; const lati = { panchine: -1, fronte: 1 };
  for (const [lato, sd] of Object.entries(lati)) { const P = m.N.filter(d => (d.z[0] + d.z[1]) * sd > 0), K = m.C.filter(d => (d.z[0] + d.z[1]) * sd > 0); let L = 0;
    if (!K.length) { g.push(`non giudicato: nessun cartellone sul lato ${lato}`); continue; }
    for (const d of P) { L += d.x[1] - d.x[0]; const h = d.y[1] - d.y[0], sp = d.z[1] - d.z[0];
      if (h < 0.45 || sp > 0.05) g.push(`${lato}: tratto non in piedi x ${d.x[0]}..${d.x[1]} · alto ${h.toFixed(2)} · spesso ${sp.toFixed(2)} · y ${d.y[0]}..${d.y[1]}`);
      else { let sosp = 0; for (let x = d.x[0] + 0.05; x < d.x[1]; x += 0.25) if (!K.some(c => c.x[0] <= x && c.x[1] >= x && Math.abs(c.y[1] - d.y[0]) <= 0.1)) sosp++; if (sosp) g.push(`${lato}: tratto x ${d.x[0]}..${d.x[1]} sospeso in ${sosp} punti (nessun cartellone sotto)`); }
      if (sd < 0 && d.x[1] > m.tun.x - 4.77 + 0.01 && d.x[0] < m.tun.x + 4.77 - 0.01) g.push(`panchine: tratto x ${d.x[0]}..${d.x[1]} dentro il varco del tunnel (bocca x ${m.tun.x} ± 4,77)`); }
    if (L < (sd < 0 ? 60 : 80)) g.push(`${lato}: solo ${L.toFixed(1)} u di pannello`); }
  return g; };
async function stadio(nome) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block' }); await installCdnRoutes(ctx); const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 140)));
  const prov = nome === 'provino';
  await page.addInitScript(o => { window.__CPM_GLB = !!o.glb; window.__CPM_TOD = o.tod; window.__CPM_PRESENT = 1; window.__CPM_WALKTEST74 = 1; window.__CPM_G245W = []; if (!o.prov) window.__CPM_TIPO206 = 'normale'; else window.__CPM_PREP246 = 1;/* sul banco il provino salta la pre-partita: il gancio del giro 246 la rimette */
    if (o.tpl) { window.__CPM_STADIUM_TPL_FORCE = o.tpl; window.__CPM_STADIUM_CAP_FORCE = o.cap; } if (o.rosso) window.__CPM_NO_G835 = true;
    if (!o.prov) localStorage.setItem('cpm-v3', JSON.stringify(o.s));
    const iv = setInterval(() => { const T = window.THREE; if (!T) return; clearInterval(iv); if (T.__p835) return; T.__p835 = 1; const add = T.Object3D.prototype.add; T.Object3D.prototype.add = function () { if (this.isScene) window.__SC835 = this; return add.apply(this, arguments); }; }, 5);
  }, { s: SAVE, tpl: TPL[nome] ? nome : null, cap: TPL[nome] || 0, tod: TOD, glb: GLB, rosso: ROSSO, prov });
  const out = { nome, foto: [], mis: [] };
  try {
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&cpmwx=partly`, { waitUntil: 'load', timeout: 180000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 120000 }); await sleep(1200);
    if (prov) { if (!await clickByText(page, 'Nuova carriera')) throw new Error('"Nuova carriera" non trovato'); await sleep(700);
      await page.evaluate(n => { const i = document.querySelector('input[type="text"],input:not([type])'); if (i) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(i, n); i.dispatchEvent(new Event('input', { bubbles: true })); } }, 'Collaudo');
      if (!await clickByText(page, 'INIZIA I PROVINI')) throw new Error('"INIZIA I PROVINI" non trovato'); await sleep(400);
      if (!await clickByText(page, 'Inizia il provino')) throw new Error('"Inizia il provino" non trovato'); await sleep(800); }
    else { try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
      await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 60000 }); await sleep(2000);
      try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
      await page.evaluate(() => window.__CPM_CAREER.playMatch()); }
    const ph = () => page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
    for (let k = 0; k < 70; k++) { const p = await ph(); if (p === 'walkout') break;
      await page.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(b => b.offsetParent !== null); const x = bs.find(b => /Vedi le formazioni|Ingresso in campo|Diplomatico|Siamo pronti|Continua/i.test(b.textContent || '') && !/Salta/i.test(b.textContent || '')); if (x) x.click(); }).catch(() => {}); await sleep(700); }
    out.walk = (await ph()) === 'walkout'; if (!out.walk) out.fase = [await ph(), await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent !== null).map(b => (b.textContent || '').trim().slice(0, 30)).slice(0, 12)).catch(() => null)];
        const tW = Date.now(); const tScena = () => page.evaluate(() => { const W = window.__CPM_G245W || []; return W.length ? W[W.length - 1].t : 0; }).catch(() => 0);
    const fino = async t => { const t0 = Date.now(); while (Date.now() - t0 < 300000) { if ((await ph()) !== 'walkout') return false; if (await tScena() >= t) return true; await sleep(150); } return false; };
    if (out.walk && await fino(1.5)) out.m = await page.evaluate(misura);
    if (out.m && !out.m.err && process.env.CPM_FOTO !== '0') { const tx = out.m.tun.x;
      for (const [suf, cam] of [['panchine', { x: tx - 14, y: 4.5, z: -22, lx: tx - 6, ly: 1.8, lz: -35 }], ['fronte', { x: 0, y: 6, z: 18, lx: 0, ly: 1.8, lz: 35 }]]) {
        await page.evaluate(c => { window.__CPM_CAM904 = c; }, cam); await sleep(GLB ? 2500 : 1000);
        const st = await page.addStyleTag({ content: 'body *{visibility:hidden!important} canvas{visibility:visible!important}' }); const f = `${TAG}-${nome}-${TOD}${GLB ? '-glb' : ''}-${suf}.jpg`; await page.screenshot({ path: path.join(DIR, f), type: 'jpeg', quality: 85 }).catch(() => {}); out.foto.push(f); await st.evaluate(n => n.remove()).catch(() => {}); } }
  } catch (e) { out.errore = String(e.message).slice(0, 200); }
  out.errori = errs.slice(0, 3); await ctx.close(); return out; }
const R = {}; let n = 0, nVisti = 0, ng = 0; const guasti = [];
for (const nome of PIANO) { n++; const o = await stadio(nome); R[nome] = o; let g = [];
  if (o.errore) g.push('non giudicato: errore ' + o.errore); if ((o.errori || []).length) g.push('errori di pagina: ' + o.errori[0]);
  if (!o.walk) g.push('non giudicato: ingresso non visto'); else if (!o.m) g.push('non giudicato: scena non misurata'); else if (o.m.err) g.push('non giudicato: ' + o.m.err); else g = g.concat(giudica(o.m));
  const nonG = g.some(x => /non giudicato/.test(x)); if (nonG) ng++; if (!nonG && g.some(x => /non in piedi/.test(x))) nVisti++;
  const P = o.m && o.m.N ? o.m.N : [];
  console.log(`${g.length ? '✗' : '✓'} ${nome.padEnd(9)} ${TOD} · bocca x ${o.m && o.m.tun ? o.m.tun.x : '?'} · tratti ${P.length} · ${P.map(d => `[${d.x[0]}..${d.x[1]} y ${d.y[0]}..${d.y[1]} z ${d.z[0]}..${d.z[1]}]`).join(' ')}`);
  g.forEach(x => { console.log('    ' + x); guasti.push(nome + ': ' + x); }); }
await b.close(); srv.close();
fs.writeFileSync(path.join(DIR, `misura-835-${TAG}-${TOD}.json`), JSON.stringify(R, null, 1));
if (ROSSO) { const ok = n >= 3 && nVisti === n && !ng; console.log(`\nBRACCIO ROSSO (__CPM_NO_G835, nastro steso) — tratto non in piedi visto in ${nVisti}/${n} stadi · non giudicati ${ng}`);
  console.log(ok ? 'ROSSO VISTO: il guardiano riconosce il nastro steso.' : 'ROSSO NON VISTO: guardiano cieco.'); process.exit(ok ? 0 : 1); }
console.log(`\nBRACCIO VERDE — ${n} stadi (${TOD}) · ${guasti.length} guasti`);
console.log(n >= 3 && !guasti.length ? 'VERDE: il nastro della competizione e\' in piedi sui cartelloni, interrotto davanti al tunnel.' : 'ROSSO: ' + (guasti[0] || 'meno di 3 stadi giudicati')); process.exit(n >= 3 && !guasti.length ? 0 : 1);
