#!/usr/bin/env node
/* [giro 768 PO-967 GUARDIANO — la Nazionale GIOCATA dal vivo nell'estate e nelle soste]
   Il giro 723 prova i tornei sugli handler con la Nazionale SIMULATA (__CPM_SIM_NAT=1); la partita giocata davvero (LiveMatch, contesto
   euroMondiale_*) non era mai stata percorsa. Qui il banco gioca in autoplay la gara, esce dai pulsanti della rassegna come il giocatore
   e controlla calendario, risultato e rientro al club. Bracci (carriera sintetica del 723, Mondiale alla stagione 4, da W.8):
   G  prima gara del girone, giocata nella finestra estiva (W.39): si entra in campo, il tabellone finale e' quello registrato nel torneo
      (groupMatches[0], groupMatchIdx 1), la settimana resta la 39, nessuna gara di club giocata o aggiunta in quella settimana, si torna
      alla Home e la stagione si chiude davvero (torneo chiuso, nessun errore di pagina).
   Q  prima qualificazione, giocata nella sosta W.9: tabellone = registro (qualMatchIdx 1, punti 3/1/0 coerenti), la gara di club della
      W.9 non esiste (sosta), si torna alla Home.
   CPM_RED=1 → __CPM_NO_G723 (calendario di prima: girone alla W.24 col club in corsa e niente qualWeeks): G e Q devono cadere. */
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
const SAVE = await p0.evaluate(() => {
  const lg = CLUBS.filter(c => c.lg === 'Premier Division' && !c.isU18).slice(0, 18); const me = lg[0]; const season = 4, week = 8;
  const cal = generateSeasonCalendar(me, lg, 4242 + season).map(m => m.week < week ? { ...m, played: true, result: { homeScore: 2, awayScore: 1, won: true, drew: false } } : m);
  const p = { name: 'Test Estate', nation: 'Italia', avatarId: 0, proStatus: 'pro', season, week, weekLived: true, age: 27, ovr: 92, tutorialDone: true, hasAgent: true, bankBalance: 50000, popularity: 60, coachTrust: 80, position: 'Attaccante',
    nationalCaps: 12, stats: { 'velocità': 92, tecnica: 92, fisico: 92, 'mentalità': 92, tiro: 92, passaggio: 92, dribbling: 92, posizionamento: 92 }, club: me, calendar: cal, matchHistory: [], worldMemory: [], contract: { duration: 3, wage: 150000, expiresAtSeason: season + 3 }, log: [], leagueOverrides: {},
    cup: { active: false, eliminated: true, results: [], season }, euroMondiale: null, nationsCupQueue: null };
  p.standings = rebuildStandingsFromCalendar(p); return { phase: 'career', player: p }; });
await ctx0.close();
const snap = page => page.evaluate(() => { const p = window.__CPM_CAREER.snapshot(); const em = p.euroMondiale;
  return { w: p.week, s: p.season, scr: window.__CPM_CAREER.screen(), club: (p.calendar || []).filter(m => m && m.type !== 'national' && m.played).length, clubW: (p.calendar || []).filter(m => m && m.type !== 'national' && m.week === p.week).length,
    em: em ? { a: !!em.active, d: !!em.done, ph: em.phase, qi: em.qualMatchIdx || 0, qp: em.qualPts || 0, gi: em.groupMatchIdx || 0, gm: em.groupMatches || [], go: em.groupOpponents || [], qo: em.qualOpponents || [], qw: em.qualWeeks || null } : null }; });
async function braccio(tipo) {
  const ctx = await browser.newContext({ viewport: { width: 414, height: 896 } });
  const page = await apri(ctx, ([s, r]) => { window.__CPM_GLB = false; window.__CPM_SIM_NAT = 1; if (r) window.__CPM_NO_G723 = 1; localStorage.setItem('cpm-v3', JSON.stringify(s)); }, [SAVE, RED]);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, { timeout: 20000 }).catch(() => {}); await sleep(1500);
  const R = { tipo, trovata: false };
  for (let i = 0; i < 260; i++) {
    const st = await snap(page);
    const ora = st.em && st.em.a && !st.em.d && (tipo === 'G' ? ((st.em.ph === 'group' || st.em.ph === 'gironi') && (RED || st.w >= 39)) : (st.em.ph === 'qualificazioni' && st.w >= 9));
    if (ora) { R.trovata = true; R.prima = st; break; }
    const r = await page.evaluate(() => { try { const C = window.__CPM_CAREER; const x = C.step(); C.dismiss && C.dismiss(); return x; } catch (e) { return 'errore:' + e.message; } });
    await sleep(600); if (r === 'seasonEnd' || /^errore/.test(r)) { R.fineStagione = r; break; }
  }
  if (R.trovata) {
    R.step = await page.evaluate(() => { window.__CPM_SIM_NAT = 0; const C = window.__CPM_CAREER; C.dismiss && C.dismiss(); return String(C.step()); });
    await sleep(800); R.apri = await page.evaluate(() => String(window.__CPM_CAREER.apriNaz55())); await sleep(2500);
    await page.evaluate(() => window.__CPM_AUTOPLAY(true, { seed: 7680, policy: 'seeded', tickMs: 150 }));
    let ph = null, min = 0; for (let i = 0; i < 330; i++) { await sleep(1000); ph = await page.evaluate(() => (window.__CPM_PHASE && window.__CPM_PHASE()) || null); min = await page.evaluate(() => (window.__CPM_CLOCK && window.__CPM_CLOCK()) | 0); if (ph === 'ended') break; }
    R.fischio = { ph, min }; R.tab = await page.evaluate(() => window.__CPM_SCORE && window.__CPM_SCORE()); await page.evaluate(() => window.__CPM_AUTOPLAY(false));
    for (let i = 0; i < 14; i++) { const s = await page.evaluate(() => window.__CPM_CAREER.screen()); if (s !== 'match') break;
      const b = page.getByRole('button', { name: /avanti|continua|chiudi|torna|fine|salta/i }).last(); try { await b.click({ timeout: 3000 }); } catch (e) {} await sleep(900); }
    await sleep(1500); R.dopo = await snap(page);
    await page.evaluate(() => { window.__CPM_SIM_NAT = 1; });
    for (let i = 0; i < 120; i++) { const r = await page.evaluate(() => { try { const C = window.__CPM_CAREER; const x = C.step(); C.dismiss && C.dismiss(); return x; } catch (e) { return 'errore:' + e.message; } }); await sleep(600); if (r === 'seasonEnd' || /^errore/.test(r)) { R.fine = r; break; } }
    R.chiuso = await snap(page);
  }
  await ctx.close(); return R;
}
const G = await braccio('G'); const Q = await braccio('Q');
await browser.close(); srv.close();
const pt = (a, b) => a > b ? 3 : a === b ? 1 : 0;
const tabOk = x => x.tab && x.dopo && x.dopo.em;
const okG = G.trovata && G.prima.w >= 39 && G.step === 'blocked:euroMondiale' && G.apri === 'true' && G.fischio.ph === 'ended' && tabOk(G) && G.dopo.scr !== 'match'
  && G.dopo.em.gi === G.prima.em.gi + 1 && G.dopo.em.gm.length === G.prima.em.gm.length + 1
  && (() => { const m = G.dopo.em.gm[G.dopo.em.gm.length - 1]; return m && m.opp === G.prima.em.go[G.prima.em.gi] && m.homeScore === G.tab.home && m.awayScore === G.tab.away; })()
  && G.dopo.w === G.prima.w && G.dopo.club === G.prima.club && G.dopo.clubW === 0 && G.fine === 'seasonEnd' && G.chiuso.em && (G.chiuso.em.d || !G.chiuso.em.a);
const okQ = Q.trovata && Q.prima.w === 9 && Q.prima.em.qi === 0 && Q.step === 'blocked:euroMondiale' && Q.apri === 'true' && Q.fischio.ph === 'ended' && tabOk(Q) && Q.dopo.scr !== 'match'
  && Q.dopo.em.qi === 1 && Q.dopo.em.qp === pt(Q.tab.home, Q.tab.away) && Q.dopo.w === 9 && Q.dopo.club === Q.prima.club && Q.dopo.clubW === 0 && Q.fine === 'seasonEnd';
const okE = errori.length === 0;
const rid = x => JSON.stringify({ trovata: x.trovata, w: x.prima && x.prima.w, ph: x.prima && x.prima.em && x.prima.em.ph, step: x.step, apri: x.apri, fischio: x.fischio, tab: x.tab, scr: x.dopo && x.dopo.scr, wDopo: x.dopo && x.dopo.w, clubW: x.dopo && x.dopo.clubW, gi: x.dopo && x.dopo.em && x.dopo.em.gi, qi: x.dopo && x.dopo.em && x.dopo.em.qi, qp: x.dopo && x.dopo.em && x.dopo.em.qp, fine: x.fine });
console.log('G ' + rid(G)); console.log('Q ' + rid(Q));
console.log(`G girone giocato in estate ${okG ? 'ok' : 'NO'} · Q qualificazione giocata in sosta ${okQ ? 'ok' : 'NO'} · errori pagina ${errori.length}${errori.length ? ' ' + errori[0] : ''}`);
if (RED) { const cade = !okG || !okQ; console.log(cade ? '✅ il rosso (__CPM_NO_G723) fa cadere la prova' : '❌ il rosso non si distingue'); process.exit(cade ? 0 : 1); }
console.log(okG && okQ && okE ? '✅ Nazionale giocata: estate e soste percorse dal vivo' : '❌ Nazionale giocata non conforme'); process.exit(okG && okQ && okE ? 0 : 1);
