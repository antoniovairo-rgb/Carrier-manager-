#!/usr/bin/env node
/* [giro 499 PO-716 «le sagome dei tifosi e' possibile averle piu' in 3D?»] SONDA DEL COSTO della folla 3D contro le sagome (giro 129).
   Stessa macchina, due bracci (window.__CPM_FOLLA499 = 'sagome' | '3d'), GLB acceso, stadio moderno_it 50k all'85%, tifo acceso.
   Per ogni braccio e vista (telefono 412x915 · PC 1366x768) e per la serata di presentazione:
     - costo statico: istanze, triangoli, draw call e programmi (renderer.info), memoria GPU stimata della folla, tempo di costruzione;
     - costo per fotogramma A/B DENTRO LA STESSA PAGINA: intervalli requestAnimationFrame con la folla visibile e nascosta, alternati
       (V H V H, 5 s l'uno): la differenza e' il prezzo della sola folla, senza la varianza fra una pagina e l'altra.
   ⚠️ Headless = disegno software (SwiftShader, CPU): i numeri ASSOLUTI non dicono nulla del telefono; vale il confronto fra i bracci.
   Uso: node misura-499.mjs  (CPM_VISTE=tel,pc · CPM_SERATA=0 per saltarla · CPM_TOD=day|night) → out/g499/misura.json */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } = await import('./lib/harness.mjs');
const VISTE = { tel: { width: 412, height: 915 }, pc: { width: 1366, height: 768 } };
const scelte = (process.env.CPM_VISTE || 'tel,pc').split(',');
const TOD = process.env.CPM_TOD || 'night';
const CROWD = { tier: 'big', fill: 0.85, awayFill: 0.6, intensity: 0.85, passion: 75, loyalty: 70, capacity: 50000, attendance: 42500, seed: 129, meteo23: '',
  profile: { market: 70, passion: 75, history: 70, loyalty: 70, econ: 60 } };
const ab = async (page, ms = 5000) => page.evaluate(async (ms) => {
  const R = window.__CPM_FOLLA499_RES; const mesh = () => R && R.mesh;
  const giro = (vis) => new Promise(res => { if (mesh()) mesh().visible = vis; const d = []; let last = 0; const t0 = performance.now();
    const f = (t) => { if (last) d.push(t - last); last = t; if (t - t0 < ms) requestAnimationFrame(f); else res(d); }; requestAnimationFrame(f); });
  const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : null; };
  const p95 = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.floor(b.length * 0.95)] : null; };
  const V = [], H = [];
  for (let i = 0; i < 2; i++) { V.push(...await giro(true)); H.push(...await giro(false)); }
  if (mesh()) mesh().visible = true;
  return { vis: { n: V.length, med: med(V), p95: p95(V), fps: V.length ? 1000 / (V.reduce((a, b) => a + b, 0) / V.length) : null },
           nas: { n: H.length, med: med(H), p95: p95(H), fps: H.length ? 1000 / (H.reduce((a, b) => a + b, 0) / H.length) : null } };
}, ms);
const stato = (page) => page.evaluate(() => { const f = window.__CPM_FOLLA129 || {}; let ri = null; try { ri = window.__CPM_RINFO769 && window.__CPM_RINFO769(); } catch (e) {}
  return { forma: f.forma, n: f.n, triIst: f.triIst, tri: f.tri, gpuMB: f.gpuMB, buildMs: f.buildMs, atlas: f.atlas, err: window.__CPM_FOLLA499_ERR || window.__CPM_FOLLA129_ERR || null,
    calls: ri && ri.calls, triScena: ri && ri.tri, programs: ri && ri.programs, heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null }; });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const out = { tod: TOD, partita: {}, serata: {} };
for (const v of scelte) for (const forma of ['sagome', '3d']) {
  const ctx = await b.newContext({ viewport: VISTE[v] }); await installCdnRoutes(ctx); const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  await page.addInitScript(([c, f, tod, pc]) => { window.__CPM_GLB = true; window.__CPM_TOD = tod; window.__CPM_STADIUM_TPL_FORCE = 'moderno_it'; window.__CPM_STADIUM_CAP_FORCE = c.capacity;
    window.__CPM_CROWD_OVERRIDE = c; window.__CPM_FOLLA129_ANIM = 1; window.__CPM_FOLLA129_EX = 0.8; window.__CPM_FOLLA129_GS = 1; window.__CPM_FOLLA499 = f; }, [CROWD, forma, TOD, v === 'pc']);
  await openMatch(page, port, { skipLoadAll: true, name: 'Folla499' }); await sleep(800);
  await page.evaluate(() => window.__CPM_FORCE_SIT(13, true)); await sleep(6000);
  const s = await stato(page); const m = await ab(page);
  out.partita[v + '_' + forma] = { ...s, ab: m, errs };
  console.log(`[partita ${v} ${forma}] ${JSON.stringify(out.partita[v + '_' + forma])}`);
  await ctx.close();
}
if (process.env.CPM_SERATA !== '0') {
  const CLUB = { id: 'parm', n: 'FC Parmense', a: 'PAR', p: 62, c: '#16a34a', c2: '#f87171', nat: '🇮🇹', lg: 'Lega A' };
  const SAVE = { phase: 'career', player: { name: 'Presenta Probe', nation: 'Italia', avatarId: 0, proStatus: 'u18', season: 1, week: 1, age: 16, ovr: 60,
    tutorialDone: true, campDone: true, jerseyNum: 9, jerseyNumSeason: 1, presidentModalSeason: 1, drawSeen: 1, mercatoSeen: 1, coachPactSeason: 1, presentedClub: CLUB.id, presentSeason: 1,
    seasonPledge: { season: 1, tone: 'equilibrato' }, squadRole: 'titolare', club: CLUB,
    stats: { 'velocità': 60, tecnica: 60, fisico: 60, 'mentalità': 60, tiro: 60, passaggio: 60, dribbling: 60, posizionamento: 60 },
    form: 70, morale: 70, fatigue: 20, coachTrust: 60, teamChemistry: 60, popularity: 10, bankBalance: 1000, goals: 0, assists: 0, matches: 0, totalMatches: 0, totalGoals: 0, matchHistory: [],
    contract: { duration: 3, wage: 1000, expiresAtSeason: 4 } } };
  for (const forma of ['sagome', '3d']) {
    const ctx = await b.newContext({ viewport: VISTE.tel }); const page = await ctx.newPage(); await installCdnRoutes(page);
    const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
    await page.addInitScript(([o, f]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_TOD = 'night'; window.__CPM_FOLLA499 = f;
      localStorage.setItem('cpm-v3', JSON.stringify(o)); localStorage.setItem('cpm-intro-seen', '1'); }, [SAVE, forma]);
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1500);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 40000 }); await sleep(1000);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    await page.evaluate(() => window.__CPM_CAREER.apriPresentazione(0));
    await page.waitForFunction(() => window.__CPM_PRES_SCENE && window.__CPM_PRES142 && window.__CPM_PRES142.men && window.__CPM_PRES142.men.length >= 2, null, { timeout: 90000 });
    await sleep(3000);
    const s = await page.evaluate(() => { const f = window.__CPM_FOLLA129 || {}; return { forma: f.forma, n: f.n, triIst: f.triIst, tri: f.tri, gpuMB: f.gpuMB, buildMs: f.buildMs }; });
    const m = await ab(page);
    out.serata[forma] = { ...s, ab: m, errs };
    console.log(`[serata ${forma}] ${JSON.stringify(out.serata[forma])}`);
    await ctx.close();
  }
}
await b.close(); srv.close();
fs.writeFileSync('out/g499/misura' + (TOD !== 'night' ? '-' + TOD : '') + '.json', JSON.stringify(out, null, 1));
