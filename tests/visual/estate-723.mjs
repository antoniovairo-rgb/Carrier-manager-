#!/usr/bin/env node
/* [giro 723 PO-961 GUARDIANO — i tornei della Nazionale in estate]
   Scelte di Antonio 07/12 22:10-22:11: Europeo, Mondiale e Coppa delle Nazioni «In estate, dopo il campionato» (club e Nazionale mai
   nella stessa settimana); qualificazioni «Nelle soste della Nazionale» (W.9/19/28/35, una per sosta; in estate solo la fase finale).
   Bracci (handler veri, __CPM_CAREER.step con __CPM_SIM_NAT=1, carriere sintetiche):
   A  stagione del Mondiale da W.8 a fine stagione: il torneo nasce con le soste [9,19,28,35]; ogni gara di qualificazione si gioca nella
      sua sosta; nessuna gara della fase finale prima dell'estate (W.39) e nessuna gara di club nella settimana dell'estate; nessuna
      amichevole del CT nelle soste; il torneo si chiude prima del «Chiudi la stagione».
   B  stagione della Coppa delle Nazioni da W.30: la coda nasce in estate e tutte le gare sono alla W.39.
   C  salvataggio di prima con l'Europeo nel girone alla W.24 (avviato alla W.20, senza qualWeeks): il girone aspetta l'estate, la gara gia'
      giocata resta, il torneo si chiude in estate. C2: Coppa delle Nazioni in corso alla W.24 (salvataggio di prima): aspetta l'estate.
   CPM_RED=1 → __CPM_NO_G723 (calendario di prima): A e C devono cadere. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const RED = process.env.CPM_RED === '1';
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();
const PAGINA = `http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`;
const errori = [];
async function apri(ctx, init) { const page = await ctx.newPage({ viewport: { width: 414, height: 896 } }); await installCdnRoutes(page);
  page.on('pageerror', e => errori.push(String(e.message).slice(0, 160)));
  if (init) await page.addInitScript(init.fn, init.arg);
  await page.goto(PAGINA, { waitUntil: 'load', timeout: 60000 }); await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, { timeout: 60000 }); await sleep(1200); return page; }
const ctx0 = await browser.newContext(); const p0 = await apri(ctx0, { fn: () => { window.__CPM_GLB = false; }, arg: null });
const SAVES = await p0.evaluate(() => {
  const lg = CLUBS.filter(c => c.lg === 'Premier Division' && !c.isU18).slice(0, 18); const me = lg[0];
  const mk = (season, week, extra) => {
    const cal = generateSeasonCalendar(me, lg, 4242 + season).map(m => m.week < week ? { ...m, played: true, result: { homeScore: 2, awayScore: 1, won: true, drew: false } } : m);
    const p = { name: 'Test Estate', nation: 'Italia', avatarId: 0, proStatus: 'pro', season, week, weekLived: true, age: 27, ovr: 92, tutorialDone: true, hasAgent: true, bankBalance: 50000, popularity: 60, coachTrust: 80, position: 'Attaccante',
      nationalCaps: 12, stats: { 'velocità': 92, tecnica: 92, fisico: 92, 'mentalità': 92, tiro: 92, passaggio: 92, dribbling: 92, posizionamento: 92 }, club: me, calendar: cal, matchHistory: [], worldMemory: [], contract: { duration: 3, wage: 150000, expiresAtSeason: season + 3 }, log: [], leagueOverrides: {},
      cup: { active: false, eliminated: true, results: [], season }, euroMondiale: null, nationsCupQueue: null, ...extra };
    p.standings = rebuildStandingsFromCalendar(p);
    return { phase: 'career', player: p };
  };
  const emVecchio = { active: true, type: 'Europeo', season: 6, phase: 'group', host: 'Francia', qualOpponents: ['Spagna', 'Belgio'], qualMatchIdx: 2, qualPts: 6, qualDone: true, qualQualified: true,
    groupOpponents: ['Germania', 'Olanda', 'Portogallo'], groupMatchIdx: 1, groupPts: 3, groupMatches: [{ opp: 'Germania', won: true, drew: false, homeScore: 2, awayScore: 0, goals: 1 }], koPhase: null, koOpponent: null, koResults: [], qualified: false, champion: false, eliminated: false, done: false };
  const ncVecchia = { active: true, opponents: ['Spagna', 'Francia', 'Germania'], matchIdx: 1, pts: 3, matches: [{ opp: 'Spagna', won: true }], done: false, season: 3 };
  return { A: mk(4, 8), B: mk(3, 30), C: mk(6, 24, { euroMondiale: emVecchio }), C2: mk(3, 24, { nationsCupQueue: ncVecchia }) };
});
await ctx0.close();
async function stagione(save, maxPassi) {
  const ctx = await browser.newContext(); const page = await apri(ctx, { fn: ([s, r]) => { window.__CPM_GLB = false; window.__CPM_SIM_NAT = 1; if (r) window.__CPM_NO_G723 = 1; localStorage.setItem('cpm-v3', JSON.stringify(s)); }, arg: [save, RED] });
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, { timeout: 20000 }).catch(() => {}); await sleep(1500);
  const leggi = () => page.evaluate(() => { const p = window.__CPM_CAREER.snapshot(); const em = p.euroMondiale, q = p.nationsCupQueue;
    return { w: p.week, s: p.season, em: em ? { a: !!em.active, d: !!em.done, ph: em.phase, qw: em.qualWeeks || null, qi: em.qualMatchIdx || 0, gm: (em.groupMatches || []).length, ko: (em.koResults || []).length, champ: !!em.champion, out: !!em.eliminated } : null,
      nc: q ? { a: !!q.active, d: !!q.done, i: q.matchIdx || 0, n: (q.matches || []).length } : null,
      amich: (p.calendar || []).filter(m => m && m.type === 'national').map(m => m.week), club39: (p.calendar || []).filter(m => m && m.type !== 'national' && m.week >= 39).length }; });
  const eventi = []; let prima = await leggi(); let ultimo = prima;
  for (let i = 0; i < maxPassi; i++) {
    const st = await leggi();
    const r = await page.evaluate(() => { try { const C = window.__CPM_CAREER; const x = C.step(); C.dismiss && C.dismiss(); return x; } catch (e) { return 'errore:' + e.message; } });
    await sleep(700);
    if (/^nat:/.test(r)) eventi.push({ w: st.w, tipo: r, fase: st.em ? st.em.ph : 'coda' });
    if (r === 'seasonEnd' || /^errore|^error/.test(r)) { eventi.push({ w: st.w, tipo: r }); ultimo = st; break; }
    ultimo = await leggi();
  }
  await ctx.close(); return { prima, ultimo, eventi };
}
const A = await stagione(SAVES.A, 260);
const B = await stagione(SAVES.B, 90);
const C = await stagione(SAVES.C, 90);
const C2 = await stagione(SAVES.C2, 90);
await browser.close(); srv.close();
const riga = x => x.eventi.map(e => `${e.tipo.replace('nat:', '')}@${e.w}${e.fase ? '/' + e.fase : ''}`).join(' ');
for (const [k, v] of Object.entries({ A, B, C, C2 })) console.log(`${k}: ${riga(v)}\n   fine: ${JSON.stringify(v.ultimo)}`);
const fine = x => x.eventi.some(e => e.tipo === 'seasonEnd');
const nat = (x, f) => x.eventi.filter(e => /^nat:/.test(e.tipo) && (!f || f(e)));
const SOSTE = [9, 19, 28, 35];
const qA = nat(A, e => e.fase === 'qualificazioni').map(e => e.w);
const finA = nat(A, e => e.fase !== 'qualificazioni');
const okA1 = JSON.stringify(A.ultimo.em && A.ultimo.em.qw) === '[9,19,28,35]';
const okA2 = JSON.stringify(qA) === JSON.stringify(SOSTE);
const okA3 = finA.every(e => e.w >= 39);
const okA4 = A.ultimo.club39 === 0 && A.ultimo.amich.length === 0;
const okA5 = fine(A) && A.ultimo.em && (A.ultimo.em.d || !A.ultimo.em.a);
const okB = fine(B) && nat(B).length >= 3 && nat(B).every(e => e.w >= 39);
const okC = fine(C) && nat(C).length >= 2 && nat(C).every(e => e.w >= 39) && C.ultimo.em && C.ultimo.em.gm >= 2;
const okC2 = fine(C2) && nat(C2).length >= 2 && nat(C2).every(e => e.w >= 39);
const okE = errori.length === 0;
console.log(`A soste ${okA1 ? 'ok' : 'NO'} · qualificazioni nelle soste ${okA2 ? 'ok' : 'NO'} (${qA.join(',')}) · fase finale in estate ${okA3 ? 'ok' : 'NO'} (${finA.map(e => e.w).join(',')}) · niente club/amichevoli ${okA4 ? 'ok' : 'NO'} · chiuso ${okA5 ? 'ok' : 'NO'}`);
console.log(`B Coppa Nazioni in estate ${okB ? 'ok' : 'NO'} · C salvataggio W.24 girone ${okC ? 'ok' : 'NO'} · C2 Coppa Nazioni W.24 ${okC2 ? 'ok' : 'NO'} · errori pagina ${errori.length}`);
errori.slice(0, 5).forEach(e => console.log('  pageerror', e));
if (RED) { const r = !(okA2 && okA3) && !okC; console.log(r ? '✅ ROSSO come atteso: col calendario di prima la Nazionale gioca a meta\' stagione' : '❌ il rosso non riproduce'); process.exit(r ? 0 : 1); }
const ok = okA1 && okA2 && okA3 && okA4 && okA5 && okB && okC && okC2 && okE;
console.log(ok ? '✅ PASS estate-723' : '❌ FAIL estate-723'); process.exit(ok ? 0 : 1);
