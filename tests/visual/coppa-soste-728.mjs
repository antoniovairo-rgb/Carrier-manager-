#!/usr/bin/env node
/* [giro 728 PO-964 GUARDIANO — la Coppa Nazionale fuori dalle soste]
   Decisione di Antonio 07/12 22:55 «Spostarli fuori dalle soste»: i turni di Coppa Nazionale non si giocano piu' nelle soste
   (W.9/19/28/35), dove dal giro 723 ci sono le qualificazioni della Nazionale.
   A  stagione del Mondiale da W.2 (handler veri, __CPM_CAREER.step, Nazionale simulata), salvataggio di prima con l'ottavo alla W.9; a OGNI passo nessun turno di Coppa non giocato sta in una sosta e nessuno condivide la settimana con
      un'altra gara non di campionato; nessuna gara di Coppa giocata in una sosta; nessuna settimana con coppa + qualificazione.
   B  salvataggio di prima W.5 con l'ottavo fissato alla W.9: al caricamento passa alla W.8 (cup.nextWeek segue, riga nelle notizie).
   B2 salvataggio di prima W.19 (sosta corrente) col quarto alla W.19: passa alla W.20.
   CPM_RED=1 → __CPM_NO_G728 (soste come prima): A e B devono cadere. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const RED = process.env.CPM_RED === '1';
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();
const PAGINA = `http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`;
const errori = []; const SOSTE = [9, 19, 28, 35];
async function apri(ctx, init) { const page = await ctx.newPage({ viewport: { width: 414, height: 896 } }); await installCdnRoutes(page);
  page.on('pageerror', e => errori.push(String(e.message).slice(0, 160)));
  if (init) await page.addInitScript(init.fn, init.arg);
  await page.goto(PAGINA, { waitUntil: 'load', timeout: 60000 }); await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, { timeout: 60000 }); await sleep(1200); return page; }
const ctx0 = await browser.newContext(); const p0 = await apri(ctx0, { fn: () => { window.__CPM_GLB = false; }, arg: null });
const SAVES = await p0.evaluate(() => {
  const lg = CLUBS.filter(c => c.lg === 'Premier Division' && !c.isU18).slice(0, 18); const me = lg[0];
  const br = lg.slice(0, 16).map(c => c.id);
  const mk = (season, week, cup, extraCal) => {
    const cal = generateSeasonCalendar(me, lg, 4242 + season).map(m => m.week < week ? { ...m, played: true, result: { homeScore: 2, awayScore: 1, won: true, drew: false } } : m).concat(extraCal || []);
    const p = { name: 'Test Coppa', nation: 'Italia', avatarId: 0, proStatus: 'pro', season, week, weekLived: false, age: 27, ovr: 99, tutorialDone: true, hasAgent: true, bankBalance: 50000, popularity: 60, coachTrust: 80, position: 'Attaccante',
      nationalCaps: 12, stats: { 'velocità': 99, tecnica: 99, fisico: 99, 'mentalità': 99, tiro: 99, passaggio: 99, dribbling: 99, posizionamento: 99 }, club: me, calendar: cal, matchHistory: [], worldMemory: [], contract: { duration: 3, wage: 150000, expiresAtSeason: season + 3 }, log: [], leagueOverrides: {},
      cup, euroMondiale: null, nationsCupQueue: null };
    p.standings = rebuildStandingsFromCalendar(p);
    return { phase: 'career', player: p };
  };
  const cupA = { active: true, round: 1, nextWeek: 9, eliminated: false, champion: false, results: [], bracket: br, cupSurvivors: br, cupBracketMatches: {}, season: 4, club: me.id };
  const voce = (r, w) => ({ matchday: 989 + r, week: w, opponentId: lg[3].id, opponentName: lg[3].n, isHome: true, played: false, result: null, type: 'cup', competition: 'Coppa Nazionale', cupRound: r, cupRoundName: ['', 'Ottavi di Finale', 'Quarti di Finale', 'Semifinale', 'FINALE'][r] });
  const res1 = [{ round: 1, name: 'Ottavi di Finale', opponent: lg[5].n, homeScore: 2, awayScore: 0, won: true }];
  return {
    A: mk(4, 2, cupA, [voce(1, 9)]),/* salvataggio di prima: l'ottavo fissato nella sosta, poi la stagione intera */
    B: mk(5, 5, { ...cupA, season: 5 }, [voce(1, 9)]),
    B2: mk(5, 19, { ...cupA, season: 5, round: 2, nextWeek: 19, results: res1 }, [voce(2, 19)]),
  };
});
await ctx0.close();
async function carica(save) {
  const ctx = await browser.newContext(); const page = await apri(ctx, { fn: ([s, r]) => { window.__CPM_GLB = false; window.__CPM_SIM_NAT = 1; if (r) window.__CPM_NO_G728 = 1; localStorage.setItem('cpm-v3', JSON.stringify(s)); }, arg: [save, RED] });
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, { timeout: 20000 }).catch(() => {}); await sleep(1500);
  return { ctx, page };
}
const leggi = page => page.evaluate(() => { const p = window.__CPM_CAREER.snapshot(); const cal = p.calendar || [];
  return { w: p.week, s: p.season, cup: (p.cup ? { r: p.cup.round, nw: p.cup.nextWeek, a: !!p.cup.active, el: !!p.cup.eliminated, ch: !!p.cup.champion } : null),
    coppa: cal.filter(m => m && m.type === 'cup').map(m => ({ w: m.week, r: m.cupRound, g: !!m.played })),
    altre: cal.filter(m => m && m.type && m.type !== 'cup' && !m.played).map(m => ({ t: m.type, w: m.week })),
    log: (p.log || []).slice(0, 6), em: p.euroMondiale ? { ph: p.euroMondiale.phase, qw: p.euroMondiale.qualWeeks || null } : null,
    t728: window.__CPM_COPPA728 || null }; });
// A
const viol = []; const natQ = []; let ultimoA = null; let passi = 0;
{ const { ctx, page } = await carica(SAVES.A);
  for (let i = 0; i < 300; i++) {
    const st = await leggi(page); ultimoA = st; passi++;
    for (const c of st.coppa) if (!c.g && SOSTE.includes(c.w)) viol.push(`W.${st.w}: turno ${c.r} fissato in sosta (W.${c.w})`);
    for (const c of st.coppa) if (!c.g && st.altre.some(o => o.w === c.w)) viol.push(`W.${st.w}: turno ${c.r} alla W.${c.w} insieme a ${st.altre.filter(o => o.w === c.w).map(o => o.t).join('+')}`);
    const r = await page.evaluate(() => { try { const C = window.__CPM_CAREER; const x = C.step(); C.dismiss && C.dismiss(); return x; } catch (e) { return 'errore:' + e.message; } });
    await sleep(500);
    if (/^nat:/.test(r) && st.em && st.em.ph === 'qualificazioni') natQ.push(st.w);
    if (r === 'seasonEnd' || /^errore|^error/.test(r) || st.w >= 39) { if (/^err/.test(r)) viol.push(r); break; }
  }
  ultimoA = await leggi(page); await ctx.close(); }
const giocate = ultimoA.coppa.filter(c => c.g);
const inSosta = giocate.filter(c => SOSTE.includes(c.w));
const insieme = giocate.filter(c => natQ.includes(c.w));
const vUniche = [...new Set(viol)];
console.log(`A: ${passi} passi · coppa giocata ${giocate.map(c => `T${c.r}@W.${c.w}`).join(' ') || '—'} · qualificazioni @ ${natQ.join(',') || '—'} · coppa ${JSON.stringify(ultimoA.cup)}`);
if (vUniche.length) console.log('   violazioni: ' + vUniche.slice(0, 6).join(' | '));
const okA = giocate.length >= 1 && inSosta.length === 0 && insieme.length === 0 && vUniche.length === 0;
// B / B2
const esito = {};
for (const k of ['B', 'B2']) { const { ctx, page } = await carica(SAVES[k]); await sleep(1500); esito[k] = await leggi(page); await ctx.close(); }
const nonG = x => x.coppa.filter(c => !c.g).map(c => c.w);
const okB = JSON.stringify(nonG(esito.B)) === '[8]' && esito.B.cup && esito.B.cup.nw === 8 && esito.B.log.some(l => /fuori dalla sosta/.test(l));
const okB2 = JSON.stringify(nonG(esito.B2)) === '[20]' && esito.B2.cup && esito.B2.cup.nw === 20;
console.log(`B: turno non giocato @ ${nonG(esito.B).join(',')} · nextWeek ${esito.B.cup && esito.B.cup.nw} · testimone ${JSON.stringify(esito.B.t728)}`);
console.log(`B2: turno non giocato @ ${nonG(esito.B2).join(',')} · nextWeek ${esito.B2.cup && esito.B2.cup.nw}`);
await browser.close(); srv.close();
const okE = errori.length === 0;
console.log(`A coppa fuori dalle soste ${okA ? 'ok' : 'NO'} · B salvataggio W.9→8 ${okB ? 'ok' : 'NO'} · B2 salvataggio W.19→20 ${okB2 ? 'ok' : 'NO'} · errori pagina ${errori.length}${errori.length ? ' ' + errori.slice(0, 2).join(' | ') : ''}`);
const verde = okA && okB && okB2 && okE;
if (RED) { const cade = !okA && !okB && !okB2; console.log(cade ? 'ROSSO ATTESO: senza la correzione il guardiano cade (A, B, B2).' : 'ROSSO NON CADUTO: il guardiano non vede la correzione.'); process.exit(cade && okE ? 0 : 1); }
console.log(verde ? 'VERDE coppa-soste-728' : 'ROSSO coppa-soste-728'); process.exit(verde ? 0 : 1);
