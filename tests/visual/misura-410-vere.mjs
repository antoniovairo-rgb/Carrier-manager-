#!/usr/bin/env node
/* SONDA giro 410 (PO-676) — LE PARATE NELLE PARTITE VERE. Non giudica: stampa.
   Partite vere dal salvataggio S5 del collaudo 177 (come misura-295), corpi GLB accesi, pagina nuova per partita, regime «gioco»
   (__CPM_PRESENT=1 + __CPM_REALWAIT + __CPM_CINE=1), pilota automatico a 2x. Un registratore nella pagina svuota a ogni fotogramma il
   testimone __CPM_GKTL (bacino visibile del portiere, giro 410) e fotografa __CPM_GKACT a ogni gesto armato (lato stimato, esito).
   Per ogni reazione del portiere avversario su una PARATA stampa: lato, gesto, contatto (pallone sul suo piano), clip al contatto
   (a terra da 1,25 s per il tuffo), distanza di lato pallone-bacino visibile, quota del bacino e del pallone.
     CPM_CHROME=… node misura-410-vere.mjs   (CPM_SEMI=7,2021,31 · CPM_FLAG=__CPM_NO_G410 · CPM_TETTO=540 · CPM_PAR=3) */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const SALVA = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));
const SEMI = (process.env.CPM_SEMI || '7,2021,31').split(',').map(Number), TETTO = +(process.env.CPM_TETTO || 540) * 1000, PAR = +(process.env.CPM_PAR || 3);
const srv = await startServer(); const b = await launchBrowser();
async function gioca(sd, flag) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  let ls; if (SALVA['cpm-v3']) { ls = { ...SALVA }; const sv = JSON.parse(ls['cpm-v3']); (sv.player || sv).name += ' ' + sd; ls['cpm-v3'] = JSON.stringify(sv); delete ls['cpm-v3-riserva']; delete ls['cpm-match-resume']; }
  else { const sv = JSON.parse(JSON.stringify(SALVA)); (sv.player || sv).name += ' ' + sd; ls = { 'cpm-v3': JSON.stringify(sv) }; }
  ls['cpm-match-speed'] = '2';
  await page.addInitScript(([s, fl, salta]) => { window.__CPM_GLB = true; window.__CPM_REC = true; window.__CPM_REALWAIT = 1; window.__CPM_PARETE103 = 150000; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_REC229 = 1;
    (fl || '').split(',').forEach(k => { if (k) window[k] = 1; });
    if (!sessionStorage.getItem('__m410')) { for (const k of Object.keys(s)) localStorage.setItem(k, s[k]); sessionStorage.setItem('__m410', '1'); }
    const L = window.__V410 = [], A = window.__V410A = [], T = window.__V410T = []; let last = null;
    let sc = { hk: null, ok: null, ht: null }; const f = () => { try { const W = window.__CPM_GK229; if (W && W.length) { const z = W[W.length - 1]; sc = { hk: z.hk, ok: z.ok, ht: z.ht }; window.__CPM_GK229 = []; } const R = window.__CPM_GKTL; if (R && R.length) { for (const q of R) if (L.length < 80000 && q.gx > 20) L.push({ ...q, hk: sc.hk, ok: sc.ok, ht: sc.ht }); window.__CPM_GKTL = []; }
      const g = window.__CPM_GKACT; if (g && g.d148) { const k = JSON.stringify([g.last, g.lastDz, g.d148.sx, g.d148.sz]); if (k !== last) { last = k; A.push({ hk: sc.hk, t: performance.now(), act: g.last, kind: g.lastKind, ph: window.__CPM_PHASE ? window.__CPM_PHASE() : null, lat: +Math.abs(g.d148.zq - g.d148.gz).toFixed(2), tt: g.tt410, tp: g.t410 }); } } } catch (e) {} const g7 = window.__CPM_GK799; if (g7 && g7.length) { for (const q of g7) T.push({ ...q, hk: sc.hk, t: performance.now() }); window.__CPM_GK799 = []; } requestAnimationFrame(f); }; requestAnimationFrame(f);
    /* [giro 754 PO-924] LA FINESTRA D'ESITO SI CHIUDE DA UTENTE QUANDO LA SCENA HA FINITO. Misurato: due terzi della parete di ogni partita
       stanno in hl_result, ad aspettare in tempo DI SCENA la finestra di lettura (6 s di scena, a pochi fotogrammi al secondo 30-60 s di
       parete): sul runner ogni partita arrivava al tetto prima del fischio. Qui la sonda tocca «Continua» (lo skip manuale, libero nel
       gioco) solo dopo che la scena ha dichiarato di avere qualcosa da mostrare (`__CPM_CB754`: costruzione, arco o post-arco) e poi ha
       smesso da 0,5 s di scena: il contatto col portiere e' gia' dentro il registratore. Una scena che non dichiara mai nulla aspetta come
       prima. CPM_SALTA754=0 = comportamento di prima. Registra anche la cronologia (fase, occupata) per il rapporto. */
    const Q = window.__V754 = []; let pf = '', pb = null, hl = { vista: false, lib: null, t0: 0, n: 0 };
    const g = () => { try { const ph = window.__CPM_PHASE ? window.__CPM_PHASE() : ''; const c = window.__CPM_CB754 ? window.__CPM_CB754() : null; const occ = !!(c && c.on && (c.tl || c.arc || c.pa)); const bits = c && c.on ? (c.tl ? 'T' : '') + (c.arc ? 'A' : '') + (c.pa ? 'P' : '') : '';
      if (ph === 'hl_result' && pf !== 'hl_result') hl = { vista: false, lib: null, t0: performance.now(), n: 0 };
      const R = window.__V410; let ct = false; if (ph === 'hl_result' && R && R.length) { const z = R[R.length - 1]; ct = !!(z && z.isOpp && z.arcT > 0.01 && z.bx >= z.gx - 0.25 && (z.cur === 'dive' || z.cur === 'block' || z.opp === 'gk_dive' || z.opp === 'gk_block')); }
      if ((ph !== pf || occ !== pb || bits !== g.b || (ct && !hl.ct)) && Q.length < 4000) Q.push({ t: Math.round(performance.now()), ph, occ, bits, ct, ck: c && c.ck }); g.b = bits; if (ct) hl.ct = true;
      if (ph === 'hl_result' && R && R.length) { const z = R[R.length - 1]; if (z && z.isOpp && (z.cur === 'dive' || z.cur === 'block' || z.opp === 'gk_dive' || z.opp === 'gk_block')) hl.re = true; for (let i = R.length - 1; i >= Math.max(0, R.length - 4); i--) if (R[i].isOpp) { hl.gk = R[i].cur === 'dive' || R[i].cur === 'block' || R[i].cur === 'catch'; break; } }
      if (ph === 'hl_result' && bits.includes('P') && hl.p == null && c && c.ck != null) hl.p = c.ck;
      pf = ph; pb = occ;
      const dopoP = hl.p != null && c && c.ck != null && c.ck - hl.p >= 0.6 && !(hl.re && !hl.ct) && !hl.gk;/* [giro 754] e la clip di parata del portiere finita: chiusa prima, la sua coda passava nella scena dopo (1 fotogramma di «tuffo prima del tiro» nel verde, misurato) */
      if (salta && ph === 'hl_result') { if (occ && !dopoP) { hl.vista = true; hl.lib = null; } else if (dopoP || (hl.vista && c && c.ck != null)) { if (hl.lib == null && !dopoP) hl.lib = c.ck; else if (dopoP || c.ck - hl.lib >= 0.5) { const bt = document.querySelector('[data-cpm="continua-hl-v2"]'); if (bt && hl.n < 40) { hl.n++; bt.click(); if (hl.n === 1) Q.push({ t: Math.round(performance.now()), ph: 'salto754', occ: false, ck: c.ck }); } } } }
    } catch (e) {} requestAnimationFrame(g); }; requestAnimationFrame(g); }, [ls, flag || '', process.env.CPM_SALTA754 !== '0']);
  await page.goto(`http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 90000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(1500);
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await page.evaluate(() => window.__CPM_CAREER.playMatch());
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 90000 }).catch(() => {});
  await page.evaluate(s => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: s, tickMs: 150 }), sd);
  const t0 = Date.now(); let ph = '', mi = 0, tp = Date.now(); const fasi = {};/* [giro 754] dove va la parete: secondi per fase e minuto di gioco raggiunto */
  while (Date.now() - t0 < TETTO) { [ph, mi] = await page.evaluate(() => [window.__CPM_PHASE && window.__CPM_PHASE(), window.__CPM_CLOCK ? window.__CPM_CLOCK() : 0]).catch(() => ['x', mi]); const n = Date.now(); fasi[ph] = (fasi[ph] || 0) + (n - tp) / 1000; tp = n; if (ph === 'ended' || ph === 'ceremony' || ph === 'x') break; await sleep(1000); }
  const [L, A, T, g525, Q] = await page.evaluate(() => [window.__V410 || [], window.__V410A || [], window.__V410T || [], window.__CPM_G525 | 0, window.__V754 || []]).catch(() => [[], [], [], 0, []]);
  if (process.env.CPM_G702LOG) { const g = await page.evaluate(() => window.__CPM_G702 || []).catch(() => []); console.log(`  [seme ${sd}] G702 ${JSON.stringify(g)}`); } /* [giro 702] decisioni sul gol */
  await ctx.close(); return { L, A, T, g525, Q, ph, mi, fasi, sec: Math.round((Date.now() - t0) / 1000) };
}
function analizza(L, A, T) {
  const seg = []; let cur = null;
  for (let li = 0; li < L.length; li++) { const f = L[li]; const r = f.isOpp && (f.cur === 'dive' || f.cur === 'block' || f.opp === 'gk_dive' || f.opp === 'gk_block');
    if (!r) { cur = null; continue; } if (!cur) { cur = { fr: [], pre: L.slice(Math.max(0, li - 40), li) }; seg.push(cur); } cur.fr.push(f); }
  const out = [];
  for (const s of seg) { const F = s.fr, t0 = F[0].t; const a = A.filter(q => q.t <= F[0].t + 50 && q.hk === F[0].hk).pop() || null;
    const iA = F.findIndex(f => f.arcT > 0.01); if (iA < 0) continue;
    let iC = -1; for (let i = iA; i < F.length; i++) if (F[i].bx >= F[i].gx - 0.25) { iC = i; break; }
    const hk = F[0].hk; const tg = T.filter(q => q.t <= t0 + 50 && q.hk === hk).pop() || null; const o = { act: F[0].opp, deciso: a && a.act, sito: tg && tg.tag, fase: a && a.ph, kind: F[0].ok, hk: F[0].hk, ht: F[0].ht, lat: a && a.lat, tt: a && a.tt, tp: a && a.tp, n: F.length };
    if (iC < 0 || F[iA].bx >= F[iA].gx - 0.25) { o.nc = 1; out.push(o); continue; }
    o.fr = F; o.pre = s.pre; o.preTuffo = s.pre.filter(f => f.hk === F[0].hk && (f.cur === 'dive' || f.cur === 'block' || f.cur === 'catch')).length; /* [giro 525] clip di parata montata nella scena PRIMA della reazione al tiro */ o.iC = iC; const C = F[iC]; o.latG = +Math.abs(C.bz - F[0].pz).toFixed(2); o.cur = C.cur; o.ct = C.ct; o.terra = C.cur === 'dive' && C.ct >= 1.25; o.vis = C.vz != null ? +Math.abs(C.bz - C.vz).toFixed(2) : null; o.vy = C.vy; o.by = C.by;
    const iS = F.findIndex(f => f.cur === 'dive' && f.ct >= 0.8); o.ant = iS >= 0 && iS <= iC ? +(C.arcT - F[iS].arcT).toFixed(2) : null; out.push(o); }
  return out;
}
const flag = process.env.CPM_FLAG || ''; let g525tot = 0; const coda = [...SEMI], tutte = [], partite690 = [];
await Promise.all(Array.from({ length: PAR }, async () => { while (coda.length) { const sd = coda.shift(); const r = await gioca(sd, flag); const S = analizza(r.L, r.A, r.T);
  console.log(`\n== seme ${sd}${flag ? ' ' + flag : ''}: fase finale ${r.ph} · minuto ${r.mi} · ${r.sec} s (${Object.entries(r.fasi).map(([k, v]) => k + ' ' + Math.round(v)).join(' · ')}) · fotogrammi del portiere ${r.L.length} · reazioni ${S.length}`);
  for (const o of S) console.log(`  scena ${o.hk} ${o.ht || '?'} esito ${o.kind || '?'} tipo-arco ${o.tp || '?'} lato ${o.lat} testo-tuffo ${o.tt} · gesto ${o.act} (deciso ${o.deciso}, armato dal sito ${o.sito})` + (o.nc ? ' · contatto non trovato' : ` · al contatto clip ${o.cur} ${o.ct}${o.preTuffo ? ` · TUFFO PRIMA DEL TIRO (${o.preTuffo} fotogrammi di clip di parata prima della reazione)` : ''}${o.terra ? ' A TERRA' : ''} · stacco ${o.ant} s prima · lato misurato (pallone al contatto - portiere a inizio reazione) ${o.latG} · pallone a ${o.vis} u dal bacino visibile (bacino a quota ${o.vy}, pallone a ${o.by})`));
  if (process.env.CPM_Q754) console.log('  Q754 ' + JSON.stringify(r.Q.filter(q => q.ph === 'hl_result' || q.ph === 'salto754').map(q => [q.t, q.bits, q.ct ? 1 : 0, q.ck])));
  { const R = []; let a = null; for (const q of r.Q) { if (q.ph === 'hl_result' && !a) a = { t0: q.t, ck0: q.ck, occ: 0, fine: null, salto: null }; else if (a && q.ph === 'salto754') a.salto = q.t - a.t0; else if (a && q.ph !== 'hl_result') { a.dur = q.t - a.t0; a.sc = q.ck != null && a.ck0 != null ? +(q.ck - a.ck0).toFixed(1) : null; R.push(a); a = null; } else if (a && q.occ) a.occ = 1; else if (a && !q.occ && a.occ) a.fine = q.t - a.t0; }
    console.log(`  hl_result [giro 754]: ${R.map(x => `${(x.dur / 1000).toFixed(0)}s/scena ${x.sc}s${x.occ ? ` fine scena ${(x.fine / 1000).toFixed(0)}s` : ' mai occupata'}${x.salto != null ? ` salto ${(x.salto / 1000).toFixed(0)}s` : ''}`).join(' · ')}`); }
  S.forEach(o => { o.sd = sd; }); tutte.push(...S); partite690.push({ sd, ph: r.ph, sec: r.sec, mi: r.mi, fasi: r.fasi });/* [giro 690] come e' finita ogni partita: al fischio o al tetto di parete */ console.log(`  (decisioni del portiere agganciate: ${r.A.length} · parate del brain trattenute dal giro 525: ${r.g525})`); g525tot += r.g525; } }));
const P = tutte.filter(o => (o.kind === 'saved' || o.kind === 'save') && !o.nc);
const LT = o => (o.lat != null ? o.lat : o.latG); const cen = P.filter(o => LT(o) < 2), lat = P.filter(o => LT(o) >= 2); /* [giro 525] lato nullo (decisione non agganciata) -> lato misurato sui corpi */
console.log(`\nRIEPILOGO parate con contatto: ${P.length} · centrali (lato < 2) ${cen.length}: tuffi ${cen.filter(o => o.act === 'gk_dive').length}, pallone oltre 1 u dal bacino ${cen.filter(o => o.vis > 1).length} · laterali ${lat.length}: a terra al contatto ${lat.filter(o => o.terra).length}, pallone oltre 1,6 u dal bacino ${lat.filter(o => o.vis > 1.6).length}`);
const G702 = tutte.filter(o => !o.nc && o.kind == null && o.ht && o.vis != null && (o.by == null || o.by < 2.0)); /* [giro 702 PO-906] reazioni del portiere sui GOL: dove passa il pallone rispetto al corpo visibile */
console.log(`RIEPILOGO702 gol con reazione e contatto: ${G702.length} · pallone entro 0,9 u dal bacino visibile ${G702.filter(o => o.vis != null && o.vis < 0.9).length}`);
console.log('JSON702 ' + JSON.stringify({ gol: G702.map(o => ({ sd: o.sd, hk: o.hk, ht: o.ht, act: o.act, cur: o.cur, ct: o.ct, vis: o.vis, vy: o.vy, by: o.by, lato: (o.lat != null ? o.lat : o.latG) })), tutte: tutte.filter(o => !o.nc).map(o => ({ sd: o.sd, hk: o.hk, ht: o.ht, k: o.kind, act: o.act, vis: o.vis, lato: (o.lat != null ? o.lat : o.latG), ct: o.ct })), partite: SEMI.length }));
if (process.env.CPM_DUMP) fs.writeFileSync(process.env.CPM_DUMP, JSON.stringify(P)); /* [giro 525] fotogrammi delle parate */
console.log('JSON525 ' + JSON.stringify({ parate: P.map(o => ({ sd: o.sd, hk: o.hk, ht: o.ht, act: o.act, cur: o.cur, ct: o.ct, terra: !!o.terra, vis: o.vis, vy: o.vy, by: o.by, lato: (o.lat != null ? o.lat : o.latG), pre: o.preTuffo || 0 })), partite: SEMI.length, g525: g525tot, partite690 })); /* [giro 525] riga per il guardiano portiere-525 */
await b.close(); srv.close(); process.exit(0);
