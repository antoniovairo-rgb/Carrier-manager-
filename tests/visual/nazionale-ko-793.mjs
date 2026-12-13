#!/usr/bin/env node
/* [giro 793 PO-1029 GUARDIANO — la Nazionale GIOCATA dal vivo anche nei turni a eliminazione e nella finale della Coppa delle Nazioni]
   Il giro 768 (nazionale-giocata-768) percorre girone e qualificazione nella finestra estiva. Qui, con un salvataggio SINTETICO gia' al KO
   (settimana 39 = estate, stagione 4), si controlla che la gara dei turni a eliminazione si GIOCHI: la pre-partita non offre «Simula»,
   l'autoplay arriva al fischio, il tabellone finale e' quello scritto nel torneo e la settimana/le gare di club non si muovono.
   K  Mondiale, Quarti vs Germania: koResults +1 (phase quarti, punteggio = tabellone); vinta → semifinale con nuovo avversario,
      persa → eliminato (nessun'altra via).
   F  Mondiale, Finale: koResults +1 (phase final), champion == vittoria (ai rigori compresa), torneo chiuso, memoria del mondo scritta.
   N  Coppa delle Nazioni, FINALE (4a gara, isFinal): matches +1 con il punteggio del tabellone, coda chiusa.
   CPM_RED=1 → __CPM_NO_G707B (la pre-partita rimette «Simula la partita»): la prova deve cadere su tutti e tre i bracci. */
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
async function braccio(tipo) {
  const ctx = await browser.newContext({ viewport: { width: 414, height: 896 } });
  const page = await apri(ctx, ([s, r]) => { window.__CPM_GLB = false; window.__CPM_SIM_NAT = 0; if (r) window.__CPM_NO_GSIMNAZ = 1; localStorage.setItem('cpm-v3', JSON.stringify(s)); }, [SAVES[tipo], RED]);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, { timeout: 20000 }).catch(() => {}); await sleep(1500);
  const R = { tipo }; R.prima = await snap(page);
  R.step = await page.evaluate(() => { const C = window.__CPM_CAREER; C.dismiss && C.dismiss(); return String(C.step()); }); await sleep(800);
  R.apri = await page.evaluate(t => String(t === 'N' ? window.__CPM_CAREER.apriNC243() : window.__CPM_CAREER.apriNaz55()), tipo); await sleep(2500);
  R.simula = await page.getByText(/simula/i).count();
  await page.evaluate(() => window.__CPM_AUTOPLAY(true, { seed: 7930, policy: 'seeded', tickMs: 150 }));
  let ph = null, min = 0; for (let i = 0; i < 330; i++) { await sleep(1000); ph = await page.evaluate(() => (window.__CPM_PHASE && window.__CPM_PHASE()) || null); min = await page.evaluate(() => (window.__CPM_CLOCK && window.__CPM_CLOCK()) | 0); if (ph === 'ended') break; if (i % 20 === 0) console.error(tipo, 'fase', ph, 'min', min); }
  R.fischio = { ph, min }; R.tab = await page.evaluate(() => window.__CPM_SCORE && window.__CPM_SCORE()); await page.evaluate(() => window.__CPM_AUTOPLAY(false));
  for (let i = 0; i < 14; i++) { const s = await page.evaluate(() => window.__CPM_CAREER.screen()); if (s !== 'match') break;
    const b = page.getByRole('button', { name: /avanti|continua|chiudi|torna|fine|salta/i }).last(); try { await b.click({ timeout: 3000 }); } catch (e) {} await sleep(900); }
  await sleep(1500); R.dopo = await snap(page);
  await ctx.close(); return R;
}
const ARMI = (process.env.CPM_ARMS || 'KFN').split(''); const nulla = t => ({ tipo: t, step: 'saltato', prima: {}, fischio: {}, tab: null, dopo: null });
const K = ARMI.includes('K') ? await braccio('K') : nulla('K'); const F = ARMI.includes('F') ? await braccio('F') : nulla('F'); const N = ARMI.includes('N') ? await braccio('N') : nulla('N');
await browser.close(); srv.close();
const comune = x => x.step === 'blocked:' + (x.tipo === 'N' ? 'nationsCup' : 'euroMondiale') && x.apri === 'true' && x.simula >= 1 && x.fischio.ph === 'ended' && x.tab && x.dopo
  && x.dopo.scr !== 'match' && x.dopo.w === 39 && x.dopo.club === x.prima.club && x.dopo.clubW === 0;
const gara = (r, tab) => r && r.homeScore === tab.home && r.awayScore === tab.away;
const okK = !!K.dopo && comune(K) && K.dopo.em.kr.length === 1 && K.dopo.em.kr[0].phase === 'quarti' && K.dopo.em.kr[0].opp === 'Germania' && gara(K.dopo.em.kr[0], K.tab)
  && (K.dopo.em.kr[0].won ? (K.dopo.em.kp === 'semi' && !!K.dopo.em.ko && K.dopo.em.ko !== 'Germania' && K.dopo.em.a && !K.dopo.em.d) : (K.dopo.em.elim || K.dopo.em.d || !K.dopo.em.a));
const okF = !!F.dopo && comune(F) && F.dopo.em.kr.length === 4 && F.dopo.em.kr[3].phase === 'final' && gara(F.dopo.em.kr[3], F.tab)
  && F.dopo.em.champ === !!F.dopo.em.kr[3].won && (F.dopo.em.d || !F.dopo.em.a) && F.dopo.mem === 1;
const okN = !!N.dopo && comune(N) && N.dopo.q.m.length === 4 && gara(N.dopo.q.m[3], N.tab) && N.dopo.q.m[3].opp === 'Germania' && (N.dopo.q.d || !N.dopo.q.a);
const okE = errori.length === 0;
const rid = x => JSON.stringify({ step: x.step, apri: x.apri, simula: x.simula, fischio: x.fischio, tab: x.tab, scr: x.dopo && x.dopo.scr, w: x.dopo && x.dopo.w, clubW: x.dopo && x.dopo.clubW, em: x.dopo && x.dopo.em && { kp: x.dopo.em.kp, ko: x.dopo.em.ko, n: x.dopo.em.kr.length, ch: x.dopo.em.champ, el: x.dopo.em.elim, d: x.dopo.em.d }, q: x.dopo && x.dopo.q && { n: x.dopo.q.m.length, d: x.dopo.q.d } });
console.log('K ' + rid(K)); console.log('F ' + rid(F)); console.log('N ' + rid(N));
console.log(`K quarti giocati ${okK ? 'ok' : 'NO'} · F finale giocata ${okF ? 'ok' : 'NO'} · N finale Coppa Nazioni giocata ${okN ? 'ok' : 'NO'} · errori pagina ${errori.length}${errori.length ? ' ' + errori[0] : ''}`);
if (RED) { const cade = !okK && !okF && !okN; console.log(cade ? '✅ il rosso (__CPM_NO_GSIMNAZ) fa cadere tutti e tre i bracci' : '❌ il rosso non si distingue'); process.exit(cade ? 0 : 1); }
console.log(okK && okF && okN && okE ? '✅ Nazionale dal vivo nei turni a eliminazione e nella finale della Coppa' : '❌ Nazionale KO non conforme'); process.exit(okK && okF && okN && okE ? 0 : 1);
