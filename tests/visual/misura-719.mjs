#!/usr/bin/env node
/* [giro 719 PO-949 «la clip del tuffo del portiere parte anche quando la posizione non si sposta, dal lato sbagliato rispetto al
   pallone»] SONDA su partite vere dal salvataggio S12 (pilota automatico), pagina nuova per partita, due alla volta. Testimone
   __CPM_W719 (src/12, driver del tuffo): per ogni tuffo eseguito il sito che l'ha armato, il lato della clip (dir), partenza e bersaglio
   in z, e il pallone nel fotogramma piu' vicino al piano del portiere.
     lato sbagliato = il pallone passa a oltre 0,5 u dalla partenza del portiere e dall'altra parte rispetto alla clip;
     fermo          = bersaglio entro 0,3 u dalla partenza (la clip parte, il corpo non si sposta).
   Uso: node misura-719.mjs (CPM_SEMI=1,2 · CPM_POL=seeded,assist · CPM_FLAG=__CPM_NO_G719 · CPM_GLB=1 · CPM_JSON=file) */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const SEMI = (process.env.CPM_SEMI || '1234,2021,7,99').split(',').map(Number);
const POL = (process.env.CPM_POL || 'seeded,assist').split(',');
const GLB = process.env.CPM_GLB === '1'; const FOTO = process.env.CPM_FOTO || null; if (FOTO) fs.mkdirSync(FOTO, { recursive: true });
const srv = await startServer(); const b = await launchBrowser();
async function gioca(sd, pol) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const sv = JSON.parse(JSON.stringify(save)); const pl = sv.player || sv; pl.name = pl.name + ' ' + sd;
  await page.addInitScript(([s, f, g]) => { window.__CPM_GLB = g; window.__CPM_REC = true; window.__CPM_REC719 = 1; window.__CPM_PRESENT = 1; window.__CPM_REALWAIT = 1;
    (f || '').split(',').forEach(k => { if (k) window[k] = 1; }); localStorage.setItem('cpm-match-speed', '2');
    if (!sessionStorage.getItem('__p719')) { localStorage.setItem('cpm-v3', JSON.stringify(s)); sessionStorage.setItem('__p719', '1'); } }, [sv, process.env.CPM_FLAG || '', GLB]);
  if (process.env.CPM_ESITO) await page.addInitScript((es) => { window.__P719 = 0;/* come parata-710 CPM_PARATA: ogni passaggio arrivato diventa un tiro del compagno con l'esito chiesto */
    setInterval(() => { try { const M = window.__CPM_MOTORE_OBJ && window.__CPM_MOTORE_OBJ(); if (!M || M.__p719 || typeof M.giocaScena !== 'function') return; const f = M.giocaScena;
      M.giocaScena = function (o) { const r = f.apply(this, arguments); if (r && r.fam === 'assist' && r.esito && r.esito !== 'intercettato') { window.__P719++; return Object.assign({}, r, { ok: false, esito: es }); } return r; }; M.__p719 = 1; } catch (e) {} }, 200); }, process.env.CPM_ESITO);
  await page.goto(`http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(1500);
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await page.evaluate(() => window.__CPM_CAREER.playMatch());
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 60000 }).catch(() => {});
  await page.evaluate(([s, p]) => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: s, policy: p, tickMs: 150 }), [sd, pol]);
  const t0 = Date.now(); let ph = '', W = [], M = [], G = [], X = {}, R = null, fatta = false;
  while (Date.now() - t0 < +(process.env.CPM_TETTO || 420000)) { try { ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()); W = await page.evaluate(() => window.__CPM_W719 || []); M = await page.evaluate(() => window.__CPM_M719 || []); G = await page.evaluate(() => window.__CPM_GK799 || []); X = await page.evaluate(() => window.__CPM_X719 || {}); R = await page.evaluate(() => window.__CPM_R719 || null); } catch (e) { break; }
    if (ph === 'ended' || ph === 'ceremony') break;
    if (FOTO && !fatta) { const I = +(process.env.CPM_FOTO_I || 1); if (W.length === I + 1 && W[I].b && W[I].b[0] < 1.3) { fatta = true; try { await page.screenshot({ path: FOTO + '/719-' + (process.env.CPM_FOTO_TAG || 'x') + '-s' + sd + '.png' }); } catch (e) {} } if (W.length >= I && W.length <= I + 1) { await sleep(120); continue; } }
    await sleep(1500); }
  await ctx.close().catch(() => {});
  return { sd, pol, ph, W, M, G, X, R };
}
const out = []; const q = []; for (const p of POL) for (const s of SEMI) q.push([s, p]);
await Promise.all([0, 1].map(async () => { while (q.length) { const [sd, p] = q.shift(); try { const r = await gioca(sd, p); out.push(r); console.log('seme ' + sd + ' ' + p + ' fine ' + r.ph + ' tuffi ' + r.W.length); } catch (e) { console.log('seme ' + sd + ' errore ' + String(e).slice(0, 120)); } } }));
await b.close(); srv.close();
if (process.env.CPM_JSON) fs.writeFileSync(process.env.CPM_JSON, JSON.stringify(out));
const per = {}; const tutti = [];
for (const o of out) for (const S of o.W) { if (!S.b) continue;
  const sito = S.tag !== '?' ? S.tag : (S.pa === 'assist_shot' ? 'assist:' + (S.m298 || S.ok) : (/shootout|rigori/i.test(S.ph) ? 'rigori' : 'altro:' + S.ph + '/' + S.pa));
  const off = S.b[1] - S.z0; const fermo = Math.abs(S.tz - S.z0) < 0.3; const sbagl = Math.abs(off) > 0.5 && Math.sign(off) !== Math.sign(S.dir || 1);
  const vis = S.h != null ? (Math.abs(off) > 0.5 && Math.abs(S.h) > 0.5 && Math.sign(S.h) !== Math.sign(off)) : null;/* corpi accesi: la testa va dall'altra parte del pallone */
  const r = per[sito] = per[sito] || { tuffi: 0, sbagliato: 0, fermo: 0, fermoSbagliato: 0, visSbagliato: 0, conCorpo: 0 }; r.tuffi++; if (sbagl) r.sbagliato++; if (fermo) r.fermo++; if (fermo && sbagl) r.fermoSbagliato++; if (S.h != null) r.conCorpo++; if (vis) r.visSbagliato++;
  tutti.push({ sd: o.sd, pol: o.pol, sito, dir: S.dir, z0: S.z0, tz: S.tz, bz: S.b[1], dxMin: S.b[0], h: S.h, clip: S.clip, sbagl, fermo, vis }); }
for (const t of tutti) if (t.sbagl || t.fermo || t.vis || process.env.CPM_TUTTI) console.log('  ' + JSON.stringify(t));
for (const [k, r] of Object.entries(per)) console.log('SITO ' + k + ' ' + JSON.stringify(r));
const T = Object.values(per).reduce((a, r) => ({ tuffi: a.tuffi + r.tuffi, sbagliato: a.sbagliato + r.sbagliato, fermo: a.fermo + r.fermo, fermoSbagliato: a.fermoSbagliato + r.fermoSbagliato, visSbagliato: a.visSbagliato + r.visSbagliato, conCorpo: a.conCorpo + r.conCorpo }), { tuffi: 0, sbagliato: 0, fermo: 0, fermoSbagliato: 0, visSbagliato: 0, conCorpo: 0 });
/* corpi accesi: per ogni tuffo (identita' _id719) i fotogrammi in cui la clip a schermo e' del lato opposto a quello deciso */
const C = { tuffiClip: 0, conOpposto: 0, fotogrammi: 0, opposti: 0, rimontaggio: { nuovi: 0, opposti: 0, rimontati: 0 } };
for (const o of out) { for (const [k, r] of Object.entries(o.X || {})) { if (r.w < 0.5) continue; C.tuffiClip++; C.fotogrammi += r.f; C.opposti += r.opp; if (r.opp > 0) { C.conOpposto++; console.log('  clip opposta: seme ' + o.sd + ' ' + o.pol + ' tuffo ' + k + ' ' + JSON.stringify(r)); } }
  if (o.R) for (const q of ['nuovi', 'opposti', 'rimontati']) C.rimontaggio[q] += o.R[q] | 0; }
console.log('CLIP ' + JSON.stringify(C));
console.log('RIEPILOGO ' + JSON.stringify({ ...T, per, clip: C }));
