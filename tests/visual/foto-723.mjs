#!/usr/bin/env node
/* [giro 723] sonda fotografica prima/dopo (non guardiano): Home alla W.24 con l'Europeo nel girone (salvataggio di prima). */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();
const URL0 = `http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`;
async function foto(rosso, file) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 }); const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript(() => { window.__CPM_GLB = false; }); await page.goto(URL0, { waitUntil: 'load' }); await page.waitForFunction(() => document.getElementById('root')?.children.length > 0); await sleep(1000);
  const save = await page.evaluate(() => { const lg = CLUBS.filter(c => c.lg === 'Premier Division' && !c.isU18).slice(0, 18); const me = lg[0];
    const cal = generateSeasonCalendar(me, lg, 4248).map(m => m.week < 24 ? { ...m, played: true, result: { homeScore: 2, awayScore: 1, won: true, drew: false } } : m);
    const p = { name: 'Eroe Prova', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 6, week: 24, weekLived: true, age: 27, ovr: 92, tutorialDone: true, hasAgent: true, bankBalance: 50000, popularity: 60, coachTrust: 80, position: 'Attaccante', nationalCaps: 12,
      stats: { 'velocità': 92, tecnica: 92, fisico: 92, 'mentalità': 92, tiro: 92, passaggio: 92, dribbling: 92, posizionamento: 92 }, club: me, calendar: cal, matchHistory: [], worldMemory: [], contract: { duration: 3, wage: 150000, expiresAtSeason: 9 }, log: [], leagueOverrides: {}, cup: { active: false, eliminated: true, results: [], season: 6 },
      euroMondiale: { active: true, type: 'Europeo', season: 6, phase: 'group', host: 'Francia', qualOpponents: ['Spagna', 'Belgio'], qualMatchIdx: 2, qualPts: 6, qualDone: true, qualQualified: true, groupOpponents: ['Germania', 'Olanda', 'Portogallo'], groupMatchIdx: 1, groupPts: 3, groupMatches: [{ opp: 'Germania', won: true, drew: false, homeScore: 2, awayScore: 0, goals: 1 }], koPhase: null, koOpponent: null, koResults: [], qualified: false, champion: false, eliminated: false, done: false } };
    p.standings = rebuildStandingsFromCalendar(p); return { phase: 'career', player: p }; });
  await page.addInitScript(([s, r]) => { localStorage.setItem('cpm-v3', JSON.stringify(s)); if (r) window.__CPM_NO_G723 = 1; }, [save, rosso]);
  await page.goto(URL0, { waitUntil: 'load' }); await page.waitForFunction(() => document.getElementById('root')?.children.length > 0); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await sleep(3500); try { await page.evaluate(() => window.__CPM_CAREER && window.__CPM_CAREER.dismiss && window.__CPM_CAREER.dismiss()); } catch (e) {} await sleep(800);
  await page.screenshot({ path: file }); await ctx.close();
}
await foto(true, process.argv[2] + '/723-prima-w24.png'); await foto(false, process.argv[2] + '/723-dopo-w24.png');
await browser.close(); srv.close(); console.log('ok');
