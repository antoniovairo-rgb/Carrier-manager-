#!/usr/bin/env node
/* SONDA del giro 489 (PO-708, il ritiro in 3D) — non e' un guardiano (il guardiano e' ritiro-489.mjs).
   Apre il racconto del ritiro coi corpi accesi, fotografa il campo vivo (prima scheda) e la foto di squadra (prima e dopo lo scatto),
   e con CPM_PELLE=1 stampa la tabella figurina ↔ viso reso (testimone misuraPelle240) per la taratura di RESA240['ritiro-<ora>'].
   CPM_ORE=day,dusk · CPM_VP=telefono,pc · CPM_FOTO=1 scrive docs/collaudo-po/489-*.png · CPM_RESA=r,g,b (solo taratura). */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import { contaSalvataggi543, attendiSalvataggio543 } from './lib/attese-543.mjs';/* [giro 689 PO-749] si aspetta il salvataggio, mai un tempo fisso */
import fs from 'node:fs';
const DOVE = '../../docs/collaudo-po/';
const ORE = (process.env.CPM_ORE || 'day,dusk').split(','), VPS = (process.env.CPM_VP || 'telefono').split(','), FOTO = !!process.env.CPM_FOTO, PELLE = !!process.env.CPM_PELLE;
const RESA = process.env.CPM_RESA ? process.env.CPM_RESA.split(',').map(Number) : null;
const VP = { telefono: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }, pc: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 } };
export const SAVE489 = { phase: 'career', player: { name: 'Marco Ferrante', nation: 'Italia', avatarId: 5, proStatus: 'pro', season: 6, week: 1, weekLived: false, age: 24, ovr: 78, tutorialDone: true,
  position: 'Attaccante', campDone: false, mercatoSeen: 6, presidentModalSeason: 6, jerseyNumSeason: 6, presentSeason: 6, drawSeen: 6, jerseyNum: 9,
  squadRole: 'titolare', coachTrust: 80, value: 30, popularity: 55, goals: 0, assists: 0, matches: 0, matchHistory: [], diary: [],
  seasonObjectives: [{ t: 'Segna 20 gol', n: 20, v: 0 }], coach: { name: 'Aldo Benvenuti', style: 'equilibrato' },
  club: { id: 'juve', n: 'Torino Athletic', a: 'TAT', p: 95, c: '#f5f5f5', c2: '#0f0f0f', nat: '🇮🇹', lg: 'Lega A' },
  stats: { 'velocità': 78, tecnica: 77, fisico: 76, 'mentalità': 78, tiro: 80, passaggio: 77, dribbling: 79, posizionamento: 78 },
  form: 75, morale: 70, fatigue: 5, contract: { duration: 3, wage: 20000, expiresAtSeason: 9 } } };
export const clicca = (page, re) => page.evaluate((src) => { const re = new RegExp(src, 'i');
  const cand = [...document.querySelectorAll('button,[role=button],div,a')].filter(x => re.test((x.textContent || '').trim()) && x.offsetParent !== null);
  const clic = cand.filter(x => x.tagName === 'BUTTON' || x.getAttribute('role') === 'button' || getComputedStyle(x).cursor === 'pointer');
  const t = clic.length ? clic[clic.length - 1] : null; if (!t) return false; t.click(); return true; }, re);
export async function apriRitiro(b, port, init, vp, save) {
  const ctx = await b.newContext({ ...(vp || VP.telefono), serviceWorkers: 'block' }); await installCdnRoutes(ctx); const page = await ctx.newPage(); const err = [];
  page.on('pageerror', e => err.push(String(e.message).slice(0, 200)));
  await page.addInitScript(o => { localStorage.setItem('cpm-v3', JSON.stringify(o.s)); localStorage.setItem('cpm-intro-seen', '1'); Object.assign(window, o.w || {}); }, { s: save || SAVE489, w: init || {} });
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(2500);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 3000 }); } catch (e) {}
  await sleep(1500); if (await clicca(page, '^Non ora$')) await sleep(900);
  for (let k = 0; k < 6; k++) { if (await page.locator('button', { hasText: /Parti per il ritiro/i }).count()) break;
    try { await page.locator('button', { hasText: /Avvia Stagione/i }).last().click({ timeout: 8000 }); } catch (e) {}/* clic vero (pointerdown); il primo, appena caricata la home, va spesso a vuoto: si riprova finche' il wizard non c'e' */
    await sleep(1500); }
  let ok = false; try { await page.locator('button', { hasText: /Parti per il ritiro/i }).last().click({ timeout: 8000 }); ok = true; } catch (e) {} await sleep(1000);
  return { ctx, page, err, ok };
}
export const statoR = (page) => page.evaluate(() => { const s = window.__CPM_R481; return s ? { ...s } : null; });
export async function attendiPronta(page, ms) { const t0 = Date.now(); while (Date.now() - t0 < (ms || 90000)) { const s = await statoR(page); if (s && s.pronta) return s; await sleep(500); } return statoR(page); }
export async function vaiAllaFoto(page) { for (let k = 0; k < 14; k++) { const m = await page.evaluate(() => { const d = document.querySelector('[data-cpm=ritiro489]'); return d ? d.getAttribute('data-modo') : null; }); if (m === 'foto') return true; if (!(await clicca(page, '^Avanti →$'))) return false; await sleep(700); } return false; }
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  for (const ora of ORE) for (const vn of VPS) {
    const { ctx, page, err, ok } = await apriRitiro(b, port, { __CPM_GLB: true, __CPM_TOD: ora, ...(RESA ? { __CPM_RESA240: RESA } : {}) }, VP[vn]);
    const s = await attendiPronta(page); console.log(ora, vn, 'ritiro aperto', ok, 'stato', JSON.stringify(s));
    await page.waitForFunction(() => { const D = window.__CPM_R481_DBG; return D && D.uomini.every(u => { const h = u.av.userData.cpmNativeHair; return h && h.applied; }); }, null, { timeout: 60000 }).catch(() => console.log('  capelli non tutti applicati'));
    await sleep(3000); if (FOTO) { await page.screenshot({ path: `${DOVE}489-vivo-${ora}-${vn}.png` }); console.log('  foto vivo'); }
    if (!(await vaiAllaFoto(page))) console.log('  scheda della foto NON raggiunta');
    await sleep(3500); if (FOTO) await page.screenshot({ path: `${DOVE}489-foto-${ora}-${vn}.png` });
    if (PELLE) { await page.evaluate(() => { window.__CPM_G240W = { chiedi: true, scena: 'ritiro', esiti: [], raggio: 0.18, foto: [], fotoMax: 14, tutti: false }; });
      await page.waitForFunction(() => window.__CPM_G240W.esiti.length > 0, null, { timeout: 30000 }).catch(() => {});
      const E = await page.evaluate(() => { const W = window.__CPM_G240W; const E = W.esiti[0]; if (!E) return null; return { corpi: E.corpi.map(c => ({ ...c, fig: (window.__CPM_FIG240 && c.nome) ? window.__CPM_FIG240(c.nome, c.ruolo === 'mister' ? 'mister' : undefined) : null })), foto: W.foto }; });
      fs.writeFileSync(`out/g489/pelle-${ora}-${vn}.json`, JSON.stringify(E, null, 1));
      if (E) E.corpi.forEach(c => console.log(`   ${String(c.nome).padEnd(20)} ${String(c.ruolo).padEnd(9)} fig ${c.fig ? c.fig.p + ' ' + c.fig.h : '-'} · testa ${c.capelli} · reso ${c.reso}`)); }
    const info = async () => page.evaluate(() => { const D = window.__CPM_R481_DBG; if (!D || !D.renderer) return null; const i = D.renderer.info; return { chiamate: i.render.calls, triangoli: i.render.triangles, geometrie: i.memory.geometries, texture: i.memory.textures, programmi: (i.programs || []).length, heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null }; });
    console.log('  peso (foto)', JSON.stringify(await info()));
    if (PELLE && FOTO && vn === 'telefono') {/* confronto: ritratto della figurina accanto al primo piano del viso 3D (testimone misuraPelle240) */
      const E = JSON.parse(fs.readFileSync(`out/g489/pelle-${ora}-${vn}.json`)); const C = (E && E.corpi || []).map((c, i) => ({ nome: c.nome, ruolo: c.ruolo, file: c.fig && c.fig.file, viso: E.foto && E.foto[i] })).filter(c => c.file && c.viso).slice(0, 12);
      const html = `<html><body style="margin:0;background:#0c1622;font:600 13px sans-serif;color:#eee"><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:10px">${C.map(c => `<div style="background:#16212e;border-radius:8px;padding:6px;text-align:center"><div style="display:flex;gap:4px"><img src="${c.file}" style="width:50%;aspect-ratio:1;object-fit:cover;border-radius:4px"><img src="${c.viso}" style="width:50%;aspect-ratio:1;object-fit:cover;border-radius:4px"></div><div style="margin-top:4px">${c.nome}</div><div style="color:#9ab;font-weight:400">${c.ruolo} · figurina | 3D</div></div>`).join('')}</div></body></html>`;
      const pg = await ctx.newPage(); await pg.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'domcontentloaded' }).catch(() => {}); await pg.setContent(html); await sleep(2500); await pg.screenshot({ path: `${DOVE}489-confronto-figurine-${ora}.png`, fullPage: true }); await pg.close(); console.log('  confronto', C.length); }
    await clicca(page, 'Scatta'); await sleep(2500); if (FOTO) await page.screenshot({ path: `${DOVE}489-cartolina-${ora}-${vn}.png` });
    for (let k = 0; k < 4; k++) { if (!(await clicca(page, '^Avanti →$'))) break; await sleep(700); }
    const n0 = await contaSalvataggi543(page);
    if (await clicca(page, 'Testa bassa')) await attendiSalvataggio543(page, { dopo: n0, motivo: 'scelta «Testa bassa»' });/* [giro 689] era sleep(1500) */
    const d = await page.evaluate(() => { try { const p = JSON.parse(localStorage.getItem('cpm-v3')).player; return (p.diary || []).slice(-2); } catch (e) { return null; } });
    console.log('  diario', JSON.stringify(d)); console.log('  errori', JSON.stringify(err));
    await ctx.close(); }
  await b.close(); srv.close();
}
