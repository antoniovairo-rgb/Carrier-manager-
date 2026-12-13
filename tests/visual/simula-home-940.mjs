#!/usr/bin/env node
/* [giro Simula-Home, PO 13/12 «Il pulsante simula è bloccato»] GUARDIANO simula-home-940 — `npm run simula-home-940`.
   Sulla Home, con una gara di Coppa delle Nazioni da giocare (settimana 39, partita 2/3), il tasto «Simula» deve essere ACCESO e, toccato,
   SIMULARE la gara (matches +1, settimana invariata). ROSSO: CPM_RED=1 → __CPM_NO_GSIMHOME (tasto spento «prima la Nazionale»): deve cadere. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const RED = process.env.CPM_RED === '1';
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();
const PAGINA = `http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`;
const errori = [];
async function apri(ctx, fn, arg) { const page = await ctx.newPage(); await installCdnRoutes(page);
  page.on('pageerror', e => errori.push(String(e.message).slice(0, 160)));
  if (fn) await page.addInitScript(fn, arg);
  await page.goto(PAGINA, { waitUntil: 'load', timeout: 60000 }); await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, { timeout: 60000 }); await sleep(1200); return page; }
const ctx0 = await browser.newContext({ viewport: { width: 414, height: 896 } }); const p0 = await apri(ctx0, () => { window.__CPM_GLB = false; });
const SAVES = await p0.evaluate(() => {
  const lg = CLUBS.filter(c => c.lg === 'Premier Division' && !c.isU18).slice(0, 18); const me = lg[0]; const season = 4, week = 39;
  const cal = generateSeasonCalendar(me, lg, 4242 + season).map(m => ({ ...m, played: true, result: { homeScore: 2, awayScore: 1, won: true, drew: false } }));
  const base = () => { const p = { name: 'Test Ko', nation: 'Italia', avatarId: 0, proStatus: 'pro', season, week, weekLived: true, age: 27, ovr: 92, tutorialDone: true, hasAgent: true, bankBalance: 50000, popularity: 60, coachTrust: 80, position: 'Attaccante',
    nationalCaps: 12, stats: { 'velocità': 92, tecnica: 92, fisico: 92, 'mentalità': 92, tiro: 92, passaggio: 92, dribbling: 92, posizionamento: 92 }, club: me, calendar: cal, matchHistory: [], worldMemory: [], contract: { duration: 3, wage: 150000, expiresAtSeason: season + 3 }, log: [], leagueOverrides: {},
    cup: { active: false, eliminated: true, results: [], season }, euroMondiale: null, nationsCupQueue: null };
    p.standings = rebuildStandingsFromCalendar(p); return p; };
  const em = (koPhase, opp, res) => ({ active: true, type: 'Mondiale', season, phase: 'ko', host: 'Brasile', qualOpponents: ['Portogallo', 'Francia'], qualMatchIdx: 2, qualPts: 6, qualDone: true, qualQualified: true, qualWeeks: [9, 19],
    groupOpponents: ['Spagna', 'Giappone', 'Marocco'], groupMatchIdx: 3, groupPts: 7, groupMatches: [], koPhase, koOpponent: opp, koResults: res, qualified: true, champion: false, eliminated: false, done: false });
  const K = base(); K.euroMondiale = em('quarti', 'Germania', []);
  const F = base(); F.euroMondiale = em('final', 'Argentina', [{ phase: 'r16', opp: 'Belgio', won: true, homeScore: 2, awayScore: 0 }, { phase: 'quarti', opp: 'Germania', won: true, homeScore: 1, awayScore: 0 }, { phase: 'semi', opp: 'Olanda', won: true, homeScore: 3, awayScore: 1 }]);
  const N = base(); N.nationsCupQueue = { active: true, opponents: ['Francia', 'Spagna', 'Olanda', 'Germania'], matchIdx: 3, pts: 6, matches: [{ opp: 'Francia', won: true }, { opp: 'Spagna', won: true }, { opp: 'Olanda', won: false }], done: false, season, isFinal: true, finalOpp: 'Germania' };
  return { K: { phase: 'career', player: K }, F: { phase: 'career', player: F }, N: { phase: 'career', player: N } }; });
await ctx0.close();
const snap = page => page.evaluate(() => { const p = window.__CPM_CAREER.snapshot(); const em = p.euroMondiale, q = p.nationsCupQueue;
  return { w: p.week, scr: window.__CPM_CAREER.screen(), club: (p.calendar || []).filter(m => m && m.type !== 'national' && m.played).length, clubW: (p.calendar || []).filter(m => m && m.type !== 'national' && m.week === p.week).length,
    mem: (p.worldMemory || []).filter(m => m.type === 'euro_mondiale' && m.season === 4).length,
    em: em ? { a: !!em.active, d: !!em.done, ph: em.phase, kp: em.koPhase, ko: em.koOpponent, kr: em.koResults || [], champ: !!em.champion, elim: !!em.eliminated } : null,
    q: q ? { a: !!q.active, d: !!q.done, idx: q.matchIdx || 0, m: q.matches || [] } : null }; });
const ctx = await browser.newContext({ viewport: { width: 414, height: 896 } });
const page = await apri(ctx, ([s, r]) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_GSIMHOME = 1; localStorage.setItem('cpm-v3', JSON.stringify(s)); }, [SAVES.N, RED]);
try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, { timeout: 20000 }).catch(() => {}); await sleep(2500);
await page.evaluate(() => { const C = window.__CPM_CAREER; C.dismiss && C.dismiss(); }); await sleep(800);
const st = await page.evaluate(() => { const b = document.querySelector('[data-cpm="simula-v2"]'); return b ? { dis: b.disabled, t: b.innerText } : null; });
let ok = !!st && !st.dis, dopo = null;
if (ok) { await page.click('[data-cpm="simula-v2"]'); await sleep(3500); dopo = await snap(page); ok = !!dopo.q && dopo.q.m.length === 4 && dopo.w === 39; }
await browser.close(); srv.close();
console.log(JSON.stringify({ st, dopo: dopo && { w: dopo.w, q: dopo.q } }));
if (RED) { console.log(st && st.dis ? '✅ il rosso spegne il tasto' : '❌ il rosso non si distingue'); process.exit(st && st.dis ? 0 : 1); }
console.log(ok ? 'VERDE: Simula acceso e simula la gara' : 'ROSSO: Simula bloccato o inefficace'); process.exit(ok ? 0 : 1);
