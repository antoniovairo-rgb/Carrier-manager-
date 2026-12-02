#!/usr/bin/env node
/* [giro 499 PO-716 — strumento di COLLAUDO, non guardiano] Foto sagome (giro 129) contro corpi 3D, stesso build, GLB acceso
   (direttiva PO 29/07), stadio moderno_it 50k all'85%, scena gi13. Camere: gioco (quella della scena), larga (tv), primo piano delle
   tribune (vicino) e primo piano col tifo da gol. Telefono 412x915 e PC 1366x768, giorno e notte → docs/collaudo-po/499-*.jpg.
   CPM_VP=412x915 · CPM_TODS=day · CPM_SERATA=1 (solo la serata di presentazione, notte, telefono e PC). */
import fs from 'node:fs'; import path from 'node:path';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes, openMatch, sleep, __dirname } = await import('./lib/harness.mjs');
const { CROWD, CAMS, setCam } = await import('./folla-128.mjs');
const OUT = path.join(__dirname, '..', '..', '..', 'docs', 'collaudo-po'); fs.mkdirSync(OUT, { recursive: true });
const VPS = (process.env.CPM_VP || '412x915,1366x768').split(',').map(s => s.split('x').map(Number));
const TODS = (process.env.CPM_TODS || 'day,night').split(',');
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const shot = async (page, f) => { await page.addStyleTag({ content: 'body *{visibility:hidden!important} canvas{visibility:visible!important}' }).catch(() => {}); await page.screenshot({ path: f, type: 'jpeg', quality: 72 }); };
if (!process.env.CPM_SERATA) for (const [w, h] of VPS) for (const tod of TODS) for (const forma of ['sagome', '3d']) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } }); await installCdnRoutes(ctx); const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 140)));
  await page.addInitScript(o => { window.__CPM_GLB = true; window.__CPM_TOD = o.tod; window.__CPM_STADIUM_TPL_FORCE = 'moderno_it'; window.__CPM_STADIUM_CAP_FORCE = 50000;
    window.__CPM_CROWD_OVERRIDE = o.crowd; window.__CPM_FOLLA129_ANIM = 1; window.__CPM_FOLLA499 = o.forma; }, { tod, forma, crowd: CROWD });
  await openMatch(page, port, { skipLoadAll: true, name: 'Folla499' }); await sleep(800);
  await page.evaluate(() => window.__CPM_FORCE_SIT(13, true)); await sleep(6000);
  for (const [nome, cam] of [['gioco', null], ['larga', CAMS.tv], ['tribuna', CAMS.vicino]]) { await setCam(page, cam); await sleep(cam ? 2500 : 400); await shot(page, path.join(OUT, `499-${forma}-${nome}-${w}x${h}-${tod}.jpg`)); }
  await page.evaluate(() => { window.__CPM_FOLLA129_EX = 0.9; window.__CPM_FOLLA129_GS = 1; }); await setCam(page, CAMS.vicino); await sleep(1500);
  await shot(page, path.join(OUT, `499-${forma}-tribuna-gol-${w}x${h}-${tod}.jpg`));
  const f = await page.evaluate(() => window.__CPM_FOLLA129 && window.__CPM_FOLLA129.forma);
  console.log(`foto ${w}x${h} ${tod} ${forma} (forma in pagina: ${f})${errs.length ? ' errori: ' + errs.join(' | ') : ''}`); await ctx.close();
}
if (process.env.CPM_SERATA) {
  const CLUB = { id: 'parm', n: 'FC Parmense', a: 'PAR', p: 62, c: '#16a34a', c2: '#f87171', nat: '🇮🇹', lg: 'Lega A' };
  const SAVE = { phase: 'career', player: { name: 'Presenta Probe', nation: 'Italia', avatarId: 0, proStatus: 'u18', season: 1, week: 1, age: 16, ovr: 60,
    tutorialDone: true, campDone: true, jerseyNum: 9, jerseyNumSeason: 1, presidentModalSeason: 1, drawSeen: 1, mercatoSeen: 1, coachPactSeason: 1, presentedClub: CLUB.id, presentSeason: 1,
    seasonPledge: { season: 1, tone: 'equilibrato' }, squadRole: 'titolare', club: CLUB,
    stats: { 'velocità': 60, tecnica: 60, fisico: 60, 'mentalità': 60, tiro: 60, passaggio: 60, dribbling: 60, posizionamento: 60 },
    form: 70, morale: 70, fatigue: 20, coachTrust: 60, teamChemistry: 60, popularity: 10, bankBalance: 1000, goals: 0, assists: 0, matches: 0, totalMatches: 0, totalGoals: 0, matchHistory: [],
    contract: { duration: 3, wage: 1000, expiresAtSeason: 4 } } };
  for (const [w, h] of VPS) for (const forma of ['sagome', '3d']) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } }); const page = await ctx.newPage(); await installCdnRoutes(page);
    await page.addInitScript(([o, f]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_TOD = 'night'; window.__CPM_FOLLA499 = f;
      localStorage.setItem('cpm-v3', JSON.stringify(o)); localStorage.setItem('cpm-intro-seen', '1'); }, [SAVE, forma]);
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1500);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 40000 }); await sleep(1000);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    await page.evaluate(() => window.__CPM_CAREER.apriPresentazione(0));
    await page.waitForFunction(() => window.__CPM_PRES_SCENE && window.__CPM_PRES142 && window.__CPM_PRES142.men && window.__CPM_PRES142.men.length >= 2, null, { timeout: 90000 });
    await sleep(5000); await page.screenshot({ path: path.join(OUT, `499-${forma}-serata-${w}x${h}-night.jpg`), type: 'jpeg', quality: 72 });
    console.log(`serata ${w}x${h} ${forma}`); await ctx.close();
  }
}
await b.close(); srv.close();
