#!/usr/bin/env node
/* [giro 458 PO-593, foto PO docs/collaudo-po/220-tabellone-ingresso.jpg «il tabellone delle curve con il risultato e' troppo grande e
   nasconde parte delle coreografie. Rivedi le dimensioni e posizioni in base alla tipologia di stadio»] SONDA del maxischermo.
   Percorso vero (salvataggio → partita → ingresso → inno → gioco → highlight), corpi 3D accesi, telefono 390x844 deviceScaleFactor 2.
   Per ogni momento il testimone del gioco __CPM_COPRE458 (src/12) misura con la camera vera:
     copre   = pixel della coreografia di casa coperti dal pannello / pixel della coreografia (maschere di render, non foto);
     coperti = pixel del pannello su cui e' disegnato altro (gradinate, tifosi, bandiere: i «puntini bianchi» della foto del PO);
     cifrePx = altezza in px CSS delle cifre del punteggio (cap-height 0,284 del pannello).
   Le scritte disegnate nello stadio (striscioni, coreografia) arrivano da __CPM_SCRITTE458.
   Esportata misura458(browser, port, caso) per il guardiano maxischermo-458; da sola stampa le righe e salva le foto.
   Uso: CPM_CASI=provincia:9000,inglese:30000 CPM_TOD=night node sonda-458.mjs   (CPM_ROSSO=1 = __CPM_NO_G458) */
import fs from 'node:fs'; import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, sleep, ROOT } from './lib/harness.mjs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
export const TEL = { width: 390, height: 844 };
/* il salvataggio di prova: club di casa e avversario a scelta (shu/wat = la partita della foto del PO, coi nomi del 7.999.220 nel
   salvataggio: la migrazione del 453 li deve portare ai nomi nuovi) */
export function salvataggio({ casa = 'liv', avv = 'wat' } = {}) {
  const sv = JSON.parse(JSON.stringify(SAVE)); const pl = sv.player;
  const EXTRA = { shu: { id: 'shu', n: 'FC Sheffield South', a: 'SHS', p: 53, c: '#dc2626', c2: '#f5f5f5', nat: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', lg: 'Premier Division' } };
  let st = pl.standings.map(t => ({ ...t, played: 0, wins: 0, draws: 0, losses: 0, gf: 0, ga: 0, gd: 0, pts: 0 }));
  if (EXTRA[casa] && !st.find(t => t.id === casa)) st = st.map(t => t.id === 'bou' ? { ...t, ...EXTRA[casa] } : t);
  const me = st.find(t => t.id === casa); pl.standings = st;
  pl.club = { id: me.id, n: me.n, a: me.a, p: me.p, c: me.c, c2: me.c2, nat: me.nat, lg: me.lg, transferType: 'trasferimento definitivo', isU18: false };
  pl.season = 13; pl.week = 5; const a = st.find(t => t.id === avv);
  pl.calendar = [{ matchday: 5, week: 5, opponentName: a.n, opponentId: a.id, isHome: true, played: false }];
  pl.goals = 0; pl.assists = 0; pl.matches = 0; pl.matchHistory = [];
  return sv;
}
const mx = (arr, k) => arr.reduce((m, x) => (x && x[k] != null && x[k] > m ? x[k] : m), -1);
const mn = (arr, k) => arr.reduce((m, x) => (x && x[k] != null && x[k] < m ? x[k] : m), 1e9);
/* caso: { tpl, cap, tod, tipo, rosso, rossoB, casa, avv, foto: prefisso | null, hl: true } */
export async function misura458(browser, port, caso) {
  const ctx = await browser.newContext({ viewport: TEL, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await installCdnRoutes(ctx);
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 140)));
  await page.addInitScript(o => { window.__CPM_PRESENT = 1; window.__CPM_WALKTEST74 = 1; window.__CPM_GLB = true; window.__CPM_TOD = o.tod || 'night';
    if (o.tpl) window.__CPM_STADIUM_TPL_FORCE = o.tpl; if (o.cap) window.__CPM_STADIUM_CAP_FORCE = o.cap; if (o.tipo) window.__CPM_TIPO206 = o.tipo;
    if (o.wfx) window.__CPM_WFX458 = o.wfx; if (o.rosso) window.__CPM_NO_G458 = true; if (o.rossoB) window.__CPM_NO_G458B = true; localStorage.setItem('cpm-v3', JSON.stringify(o.s)); },
  { ...caso, s: salvataggio(caso) });
  const out = { caso: `${caso.tpl || 'club'}${caso.cap ? ':' + caso.cap : ''} ${caso.tod || 'night'} ${caso.tipo || 'normale'}${caso.rosso ? ' ROSSO' : ''}`, ingresso: [], inno: [], gioco: [], hl: [], foto: [] };
  const ph = () => page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
  const mis = () => page.evaluate(() => (window.__CPM_COPRE458 ? window.__CPM_COPRE458() : null)).catch(e => ({ errore: String(e.message).slice(0, 80) }));
  const scatta = async (nome) => { if (!caso.foto) return; const f = path.join(caso.dir, `458-${caso.foto}-${nome}.png`); await page.screenshot({ path: f }).catch(() => {}); out.foto.push(path.relative(ROOT, f)); };
  try {
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&cpmwx=clear`, { waitUntil: 'load', timeout: 180000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 120000 }); await sleep(1200);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 60000 }); await sleep(1500);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    await page.evaluate(() => window.__CPM_CAREER.playMatch());
    for (let k = 0; k < 80; k++) { const p = await ph(); if (p === 'walkout') break;
      await page.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(b => b.offsetParent !== null); const x = bs.find(b => /Vedi le formazioni|Ingresso in campo|Diplomatico|Siamo pronti|Continua/i.test(b.textContent || '') && !/Salta/i.test(b.textContent || '')); if (x) x.click(); }).catch(() => {}); await sleep(900); }
    out.walk = (await ph()) === 'walkout';
    if (out.walk) {
      await page.waitForFunction(() => window.__CPM_COPRE458 && (window.__CPM_SCENET || 0) > 1.5, null, { timeout: 60000 }).catch(() => {});
      let fotoIng = false, fotoInno = false; const t0 = Date.now();
      while ((await ph()) === 'walkout' && Date.now() - t0 < 240000 && !(caso.maxCoreo && [...out.ingresso, ...out.inno].filter(m => m && m.pxCoreo >= 400 && m.pxBoard >= 200).length >= caso.maxCoreo)) {/* [giro 521] maxCoreo: fermarsi dopo N campioni con coreografia E pannello in quadro (i primi dell'ingresso guardano il tunnel) */
        const inno = await page.evaluate(() => !!window.__CPM_INNO206ON).catch(() => false);
        const m = await mis(); if (m) (inno ? out.inno : out.ingresso).push(m);
        if (process.env.CPM_BISECT && m && m.coperti > 0.004 && !out.bis) { out.bis = await page.evaluate(() => { const T = window.__CPM3D; const cats = {
            sprite: o => o.isSprite, points: o => o.isPoints, line: o => o.isLine || o.isLineSegments, istanze: o => o.isInstancedMesh, trasparenti: o => o.isMesh && o.material && o.material.transparent,
            noDepth: o => o.material && o.material.depthTest === false, basic: o => o.isMesh && o.material && o.material.isMeshBasicMaterial, lambert: o => o.isMesh && o.material && (o.material.isMeshLambertMaterial || o.material.isMeshStandardMaterial), skinned: o => o.isSkinnedMesh };
          const base = window.__CPM_COPRE458().coperti; const r = { base };
          r.pts = []; T.scene.traverse(o => { if (o.isPoints && o.visible) { const m = o.material, g = o.geometry; g.computeBoundingBox(); const bb = g.boundingBox; r.pts.push({ n: g.attributes.position.count, col: m.color && m.color.getHexString(), op: m.opacity, size: m.size, att: m.sizeAttenuation, map: !!m.map, vc: m.vertexColors, blend: m.blending, par: o.parent && o.parent.type, ro: o.renderOrder, bb: [bb.min.x, bb.min.y, bb.min.z, bb.max.x, bb.max.y, bb.max.z].map(v => +v.toFixed(1)), pos: [o.position.x, o.position.y, o.position.z].map(v => +v.toFixed(1)), ud: Object.keys(o.userData || {}).join(',') }); } });
          for (const [k, f] of Object.entries(cats)) { const hid = []; T.scene.traverse(o => { try { if (o.visible && f(o) && !(window.__CPM_JB458 && window.__CPM_JB458.includes(o))) { hid.push(o); } } catch (e) {} });
            const jb = []; for (const o of hid) { if (o.geometry && o.geometry.parameters && o.material && o.material.map && o.material.map.image && o.material.map.image.width === 1024 && o.material.map.image.height === 464) continue; jb.push(o); o.visible = false; }
            r[k] = [jb.length, window.__CPM_COPRE458().coperti]; for (const o of jb) o.visible = true; }
          return r; }).catch(e => String(e.message).slice(0, 200)); }
        if (process.env.CPM_CHI && m && m.coperti > (+process.env.CPM_CHI_SOGLIA || 0.08)) { const c = await page.evaluate(() => window.__CPM_CHI458 && window.__CPM_CHI458()).catch(() => null); (out.chi = out.chi || []).push({ cop: m.coperti, inno, c }); }
        if (!inno && !fotoIng && m && m.pxBoard > 0) { await scatta('ingresso'); fotoIng = true; }
        if (inno && !fotoInno) { await scatta('inno'); fotoInno = true; }
        await sleep(1200);
      }
      if (!fotoIng) await scatta('ingresso');
    }
    /* gioco fluido: qualche campione in playing */
    const tg = Date.now(); while (caso.gioco !== false && Date.now() - tg < 60000 && out.gioco.length < 6) { const p = await ph(); if (p === 'playing') { const m = await mis(); if (m) out.gioco.push(m); }
      else await page.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(b => b.offsetParent !== null); const x = bs.find(b => /Salta ingresso|Calcio d'inizio|Inizia|Continua/i.test(b.textContent || '')); if (x) x.click(); }).catch(() => {});
      await sleep(1500); }
    /* highlight: una scena verso la porta avversaria (dietro c'e' il maxischermo) */
    if (caso.hl !== false) {
      for (const gi of [13, 50]) { await page.evaluate((g) => { try { window.__CPM_FORCE_SIT && window.__CPM_FORCE_SIT(g, true); } catch (e) {} }, gi).catch(() => {});
        const th = Date.now(); while (Date.now() - th < 20000) { const p = await ph(); if (/^hl_/.test(p || '')) { const m = await mis(); if (m) out.hl.push(m); } if (out.hl.length >= 4 * (gi === 13 ? 1 : 2)) break; await sleep(900); } }
    }
    out.scritte = await page.evaluate(() => [...new Set(window.__CPM_SCRITTE458 || [])]).catch(() => []);
    out.coreo = await page.evaluate(() => window.__CPM_COREO244 || null).catch(() => null);
    out.pioggia = await page.evaluate(() => window.__CPM_PIOGGIA458 || null).catch(() => null);
    out.jumbo = await page.evaluate(() => window.__CPM_JUMBO458 || window.__CPM_JUMBO455 || null).catch(() => null);
  } catch (e) { out.errore = String(e.message).slice(0, 200); }
  out.errori = errs.slice(0, 3);
  const all = [...out.ingresso, ...out.inno, ...out.gioco, ...out.hl];
  out.sintesi = { copreMax: { ingresso: mx(out.ingresso, 'copre'), inno: mx(out.inno, 'copre'), gioco: mx(out.gioco, 'copre'), hl: mx(out.hl, 'copre') },
    copertiMax: { ingresso: mx(out.ingresso, 'coperti'), inno: mx(out.inno, 'coperti'), gioco: mx(out.gioco, 'coperti'), hl: mx(out.hl, 'coperti') },
    cifre: { ingresso: [mn(out.ingresso.filter(m => m.pxBoard > 0), 'cifrePx'), mx(out.ingresso, 'cifrePx')], gioco: mx(out.gioco, 'cifrePx'), hl: mx(out.hl, 'cifrePx') },
    copertiSerie: { ingresso: out.ingresso.map(m => m.coperti == null ? null : Math.round(m.coperti * 100)).join(','), inno: out.inno.map(m => m.coperti == null ? null : Math.round(m.coperti * 100)).join(','), gioco: out.gioco.map(m => m.coperti == null ? null : Math.round(m.coperti * 100)).join(',') },
    nCoreo: mx(all, 'pxCoreo'), campioni: [out.ingresso.length, out.inno.length, out.gioco.length, out.hl.length], pos: (all.find(m => m.pos) || {}).pos || null };
  await ctx.close(); return out;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const DIR = process.env.CPM_FOTO_DIR || path.join(ROOT, 'tests', 'visual', 'out', 'giro458'); fs.mkdirSync(DIR, { recursive: true });
  const CASI = (process.env.CPM_CASI || 'provincia:9000,inglese:30000').split(',');
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  for (const c of CASI) { const [tpl, cap] = c.split(':'); const o = await misura458(b, port, { tpl: tpl === 'club' ? null : tpl, cap: cap ? +cap : null, tod: process.env.CPM_TOD || 'night', tipo: process.env.CPM_TIPO || 'finale', rosso: !!process.env.CPM_ROSSO, casa: process.env.CPM_CASA || 'liv', avv: process.env.CPM_AVV || 'wat', foto: (process.env.CPM_TAG || 'prova') + '-' + tpl + '-' + (process.env.CPM_TOD || 'night'), dir: DIR });
    console.log(JSON.stringify({ bis: o.bis, chi: (o.chi || []).slice(0, 6), caso: o.caso, walk: o.walk, ...o.sintesi, errori: o.errori, errore: o.errore, scritte: (o.scritte || []).slice(0, 8), foto: o.foto })); }
  await b.close(); srv.close();
}
