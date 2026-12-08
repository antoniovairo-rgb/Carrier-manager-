#!/usr/bin/env node
/* [giro 728] sonda fotografica prima/dopo (non guardiano): calendario della squadra alla W.7 con l'ottavo di Coppa fissato alla W.9 (salvataggio di prima). */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();
const URL0 = `http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`;
async function foto(rosso, file) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 }); const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript(() => { window.__CPM_GLB = false; }); await page.goto(URL0, { waitUntil: 'load' }); await page.waitForFunction(() => document.getElementById('root')?.children.length > 0); await sleep(1000);
  const save = await page.evaluate(() => { const lg = CLUBS.filter(c => c.lg === 'Premier Division' && !c.isU18).slice(0, 18); const me = lg[0]; const br = lg.slice(0, 16).map(c => c.id);
    const cal = generateSeasonCalendar(me, lg, 4246).map(m => m.week < 7 ? { ...m, played: true, result: { homeScore: 2, awayScore: 1, won: true, drew: false } } : m)
      .concat([{ matchday: 990, week: 9, opponentId: lg[3].id, opponentName: lg[3].n, isHome: true, played: false, result: null, type: 'cup', competition: 'Coppa Nazionale', cupRound: 1, cupRoundName: 'Ottavi di Finale' }]);
    const p = { name: 'Eroe Prova', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 4, week: 7, weekLived: true, age: 27, ovr: 92, tutorialDone: true, hasAgent: true, bankBalance: 50000, popularity: 60, coachTrust: 80, position: 'Attaccante', nationalCaps: 12,
      stats: { 'velocità': 92, tecnica: 92, fisico: 92, 'mentalità': 92, tiro: 92, passaggio: 92, dribbling: 92, posizionamento: 92 }, club: me, calendar: cal, matchHistory: [], worldMemory: [], contract: { duration: 3, wage: 150000, expiresAtSeason: 7 }, log: [], leagueOverrides: {},
      cup: { active: true, round: 1, nextWeek: 9, eliminated: false, champion: false, results: [], bracket: br, cupSurvivors: br, cupBracketMatches: {}, season: 4, club: me.id }, euroMondiale: null, nationsCupQueue: null };
    p.standings = rebuildStandingsFromCalendar(p); return { phase: 'career', player: p }; });
  await page.addInitScript(([s, r]) => { localStorage.setItem('cpm-v3', JSON.stringify(s)); if (r) window.__CPM_NO_G728 = 1; }, [save, rosso]);
  await page.goto(URL0, { waitUntil: 'load' }); await page.waitForFunction(() => document.getElementById('root')?.children.length > 0); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await sleep(3000); try { await page.evaluate(() => window.__CPM_CAREER && window.__CPM_CAREER.dismiss && window.__CPM_CAREER.dismiss()); } catch (e) {} await sleep(600);
  try { await page.getByText('Calendario', { exact: true }).last().click({ timeout: 4000 }); } catch (e) { console.log('tab calendario non trovato'); }
  await sleep(1500); await page.screenshot({ path: file }); await ctx.close();
}
await foto(true, process.argv[2] + '/728-prima.png'); await foto(false, process.argv[2] + '/728-dopo.png');
await browser.close(); srv.close(); console.log('ok');
