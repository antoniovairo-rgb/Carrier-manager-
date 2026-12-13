#!/usr/bin/env node
/* [giro infortunato-Nazionale, Antonio 13/12] GUARDIANO infortunato-naz-941 — `npm run infortunato-naz-941`.
   Eroe INFORTUNATO, sett. 9, qualificazione Mondiale da giocare: «Vai al prossimo momento» deve essere ACCESO e, toccato, simulare la gara
   (qualMatchIdx 0 -> 1) e proseguire. ROSSO: CPM_RED=1 -> __CPM_NO_GINFNAZ (tasto spento «prima la Nazionale»): deve cadere. */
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
  const Q = base(); Q.week = 9; Q.weekLived = false; Q.injured = true; Q.injury = { type: 'Contusione', severity: 'lieve', weeksRemaining: 1 };
  Q.euroMondiale = { active: true, type: 'Mondiale', season, phase: 'qualificazioni', host: 'Brasile', qualOpponents: ['Australia', 'Francia', 'Spagna', 'Olanda'], qualMatchIdx: 0, qualPts: 0, qualDone: false, qualWeeks: [9, 19, 28, 35], groupOpponents: [], groupMatchIdx: 0, groupPts: 0, groupMatches: [], koPhase: null, koOpponent: null, koResults: [], qualified: false, champion: false, eliminated: false, done: false };
  Q.calendar = Q.calendar.map(m => m.week >= 9 ? { ...m, played: false, result: null } : m);
  return { Q: { phase: 'career', player: Q } }; });
await ctx0.close();
const snap = page => page.evaluate(() => { const p = window.__CPM_CAREER.snapshot(); const em = p.euroMondiale, q = p.nationsCupQueue;
  return { w: p.week, scr: window.__CPM_CAREER.screen(), club: (p.calendar || []).filter(m => m && m.type !== 'national' && m.played).length, clubW: (p.calendar || []).filter(m => m && m.type !== 'national' && m.week === p.week).length,
    mem: (p.worldMemory || []).filter(m => m.type === 'euro_mondiale' && m.season === 4).length,
    em: em ? { a: !!em.active, d: !!em.done, ph: em.phase, kp: em.koPhase, ko: em.koOpponent, kr: em.koResults || [], champ: !!em.champion, elim: !!em.eliminated } : null,
    q: q ? { a: !!q.active, d: !!q.done, idx: q.matchIdx || 0, m: q.matches || [] } : null }; });
const ctx = await browser.newContext({ viewport: { width: 414, height: 896 } });
const page = await apri(ctx, ([s, r]) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_GINFNAZ = 1; localStorage.setItem('cpm-v3', JSON.stringify(s)); }, [SAVES.Q, RED]);
try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, { timeout: 20000 }).catch(() => {}); await sleep(2500);
await page.evaluate(() => { const C = window.__CPM_CAREER; C.dismiss && C.dismiss(); }); await sleep(800);
const st = await page.evaluate(() => { const b = document.querySelector('[data-cpm="salta163-tasto"]'); const p = window.__CPM_CAREER.snapshot(); return { tasto: b ? { dis: b.disabled, t: b.innerText } : null, inj: !!p.injured, idx: p.euroMondiale && p.euroMondiale.qualMatchIdx, w: p.week }; });
let ok = !!st.tasto && !st.tasto.dis && st.inj, dopo = null;
if (ok) { await page.click('[data-cpm="salta163-tasto"]'); await sleep(1500);
  const conf = await page.$('[data-cpm="salta163-vai"]'); if (conf) { await conf.scrollIntoViewIfNeeded(); await conf.click({ timeout: 8000 }); } 
  await sleep(9000); await page.screenshot({ path: '/tmp/inf941.png' }); dopo = await page.evaluate(() => { const p = window.__CPM_CAREER.snapshot(); return { idx: p.euroMondiale && p.euroMondiale.qualMatchIdx, w: p.week, motivo: (window.__CPM_SALTA153 || []).slice(-2), conf: !!document.querySelector('[data-cpm="salta163-conferma"]'), mot: (document.querySelector('[data-cpm="salta163-motivo"]')||{}).innerText, stato: (document.querySelector('[data-cpm="salta163"]')||{getAttribute:()=>null}).getAttribute('data-salta163') }; });
  ok = dopo.idx >= 1; }
await browser.close(); srv.close();
console.log(JSON.stringify({ st, dopo, errori: errori.slice(0, 3) }));
if (RED) { console.log(st.tasto && st.tasto.dis ? '✅ il rosso spegne il tasto' : '❌ il rosso non si distingue'); process.exit(st.tasto && st.tasto.dis ? 0 : 1); }
console.log(ok ? 'VERDE: il tasto e acceso e la Nazionale si simula' : 'ROSSO: tasto spento o corsa ferma'); process.exit(ok ? 0 : 1);
