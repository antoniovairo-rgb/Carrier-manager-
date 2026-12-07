#!/usr/bin/env node
/* [giro 718 PO-863 GUARDIANO — recupero giocabile della gara di coppa saltata dopo la W.37]
   Decisione PO 07/12 13:13: «Recupero giocabile prima della fine». Una gara di coppa/europea di una settimana passata, mai giocata,
   con la competizione viva, restava «in programma» per sempre se la carriera era oltre la W.37 (tetto PO-186 della rete 7.999.107).
   Bracci (handler veri, __CPM_CAREER):
   A  W.38, quarti di Coppa della W.20 non giocati → la gara si rinvia alla W.38, il comando della settimana la offre, il passo la gioca
      e il turno entra in cup.results;
   B  W.39 (settimana di chiusura) → la gara si rinvia alla W.39 e il comando dice «Gioca» PRIMA di «Chiudi la stagione»; il passo la gioca;
   C  salvataggio vero del PO (fixtures/save-190-s12-ovr93.json, W.38, ottavi europei della W.23 mai giocati) → al caricamento la gara
      e' rinviata alla W.38 e il passo la gioca, senza errori di pagina;
   D  coppa gia' eliminata → nessun rinvio.
   CPM_RED=1 → __CPM_NO_G718 (tetto W.37 di prima): A, B, C devono restare «in programma» indietro → il guardiano lo dichiara.
   [giro 723 · PO-961, decisione PO 07/12 22:12 «Tutto simulato»: «La gara saltata si simula subito e non c'e' nessun recupero da giocare.
   Si toglie il recupero del giro 718»] ADEGUATO alla decisione nuova, non allentato: ogni braccio pretende ora che a W.38/W.39 la gara
   saltata NON sia rinviata ne' offerta dal comando, che sia segnata giocata (simulata) SUBITO al caricamento, e che la competizione sia
   CHIUSA (eliminati o trofeo: i turni dopo si simulano anche loro); B si chiude senza un passo «simulated» in piu' (niente W.40); D
   invariato. Il rosso del giro 723 (CPM_RED=723 → __CPM_NO_G723, cioe' il recupero 718) deve cadere: la gara si rinvia e si offre. */
import fs from 'fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const RED = process.env.CPM_RED === '1'; const RED723 = process.env.CPM_RED === '723';
const FIX = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
/* [giro 727, PO-864] il salvataggio di prova e' stato ripulito (gli ottavi della W.23 ora sono giocati): il residuo del giro 669
   per il caso C si ricostruisce qui, in memoria, come scena provocata */
{ const p = FIX.player, m = (p.calendar || []).find(x => x && x.matchday === 995 && x.type === 'euro');
  if (m && m.played) { m.played = false; m.result = null; delete m.simulated; p.euro = { ...p.euro, phase: 'r16', eliminated: false, koResults: [], koRound: 0 };
    if (p.playedMd) p.playedMd.md = (p.playedMd.md || []).filter(x => x !== 995); } }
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
  const mk = (week, cupOver) => {
    const cal = generateSeasonCalendar(me, lg, 4242).map(m => m.week < Math.min(week, 39) ? { ...m, played: true, result: { homeScore: 2, awayScore: 1, won: true, drew: false } } : m);
    const opp = lg[5];
    cal.push({ matchday: 992, week: 20, opponentId: opp.id, opponentName: opp.n, isHome: true, played: false, result: null, type: 'cup', cupRound: 2, cupRoundName: 'Quarti di Finale' });
    const p = { name: 'Test Recupero', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 5, week, weekLived: true, age: 27, ovr: 88, tutorialDone: true, hasAgent: true, bankBalance: 50000, popularity: 60, coachTrust: 80, position: 'Attaccante',
      stats: { 'velocità': 88, tecnica: 88, fisico: 88, 'mentalità': 88, tiro: 88, passaggio: 88, dribbling: 88, posizionamento: 88 }, club: me, calendar: cal, matchHistory: [], worldMemory: [], contract: { duration: 3, wage: 150000, expiresAtSeason: 8 }, log: [], leagueOverrides: {},
      cup: { active: !cupOver, round: 2, nextWeek: 20, eliminated: !!cupOver, champion: false, results: [{ round: 1, name: 'Ottavi di Finale', opponent: lg[9].n, homeScore: 2, awayScore: 0, won: true, penalties: false }], bracket: lg.slice(0, 16).map(c => c.id), cupSurvivors: lg.slice(0, 8).map(c => c.id), cupBracketMatches: {}, season: 5 } };
    p.standings = rebuildStandingsFromCalendar(p);
    return { phase: 'career', player: p };
  };
  return { w38: mk(38, false), w39: mk(39, false), morta: mk(38, true) };
});
await ctx0.close();
/* scelta: (p) => voce da seguire nel calendario */
async function giro(save, sel, passi, fine) {
  const ctx = await browser.newContext(); const page = await apri(ctx, { fn: ([s, r]) => { window.__CPM_GLB = false; window.__CPM_SIM_NAT = 1; if (r === 1) window.__CPM_NO_G718 = 1; if (r === 723) window.__CPM_NO_G723 = 1; localStorage.setItem('cpm-v3', JSON.stringify(s)); }, arg: [save, RED ? 1 : RED723 ? 723 : 0] });
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, { timeout: 20000 }).catch(() => {}); await sleep(1500);
  const leggi = () => page.evaluate(sel => { const p = window.__CPM_CAREER.snapshot(); const e = (p.calendar || []).find(m => m && m.type === sel.t && m.matchday === sel.md);
    const md = window.__CPM_CAREER.thisWeekMd();
    return { w: p.week, voce: e ? { week: e.week, played: !!e.played, rinv: !!e.rinviata107, orig: e.weekOrig107 || null, sim: !!e.simulata723 } : null, cmd: md && md.type ? md.type + '@' + md.week : null,
      turniCoppa: ((p.cup && p.cup.results) || []).map(r => r.round), coppaChiusa: !!(p.cup && (p.cup.eliminated || p.cup.champion)), euroFase: p.euro ? p.euro.phase : null }; }, sel);
  const prima = await leggi(); const log = []; const offerte = new Set(prima.cmd ? [prima.cmd] : []);
  for (let i = 0; i < passi; i++) { const r = await page.evaluate(() => { try { const C = window.__CPM_CAREER; const x = C.step(); C.dismiss && C.dismiss(); return x; } catch (e) { return 'errore:' + e.message; } }); await sleep(900); log.push(r); const v = await leggi(); if (v.cmd) offerte.add(v.cmd); if (v.voce && v.voce.played && !fine) break; if (fine && r === 'seasonEnd') break; }
  const dopo = await leggi(); await ctx.close(); return { prima, dopo, offerte: [...offerte], passi: log.join(',') };
}
const fixMd = (FIX.player.calendar || []).find(m => m && (m.type === 'euro' || m.type === 'euro_group') && !m.played && m.week < FIX.player.week);
const A = await giro(SAVES.w38, { t: 'cup', md: 992 }, 4);
const B = await giro(SAVES.w39, { t: 'cup', md: 992 }, 6, true);
const C = fixMd ? await giro(FIX, { t: fixMd.type, md: fixMd.matchday }, 6) : null;
const D = await giro(SAVES.morta, { t: 'cup', md: 992 }, 0);
await browser.close(); srv.close();
for (const [k, v] of Object.entries({ A, B, C, D })) console.log(`${k}: ${JSON.stringify(v)}`);
/* [giro 723] la gara saltata e' gia' simulata al caricamento: mai rinviata, mai offerta dal comando */
const simulataSubito = (x) => x && x.prima.voce && x.prima.voce.played && x.prima.voce.sim && !x.prima.voce.rinv && !x.offerte.some(o => /^(cup|euro|euro_group)@3[89]$/.test(o));
const recuperata = (x, wk, cmdTipo) => x && x.prima.voce && x.prima.voce.rinv && x.prima.voce.week === wk && x.offerte.includes(cmdTipo + '@' + wk) && x.dopo.voce && x.dopo.voce.played;
const okA = simulataSubito(A) && A.prima.turniCoppa.includes(2) && A.prima.coppaChiusa;
const okB = simulataSubito(B) && B.prima.turniCoppa.includes(2) && B.prima.coppaChiusa && /^(advanced,)?seasonEnd$/.test(B.passi);/* nessuna gara da giocare alla W.39: la stagione si chiude (niente W.40) */
const okC = !!fixMd && simulataSubito(C) && ['eliminated', 'champion'].includes(C.prima.euroFase);
const okD = !D.prima.voce || !D.prima.voce.rinv;
const okE = errori.length === 0;
console.log(`A W38 ${okA ? 'ok' : 'NO'} · B W39 ${okB ? 'ok' : 'NO'} · C salvataggio PO ${okC ? 'ok' : 'NO'} · D coppa chiusa ${okD ? 'ok' : 'NO'} · errori pagina ${errori.length}`);
errori.slice(0, 5).forEach(e => console.log('  pageerror', e));
if (RED723) { const r = recuperata(A, 38, 'cup') || recuperata(B, 39, 'cup'); console.log(r ? '✅ ROSSO 723 come atteso: torna il recupero giocabile del giro 718' : '❌ il rosso 723 non riproduce'); process.exit(r ? 0 : 1); }
if (RED) { const indietro = x => x && x.prima.voce && !x.prima.voce.rinv && !x.dopo.voce.played;
  const r = indietro(A) && indietro(B) && (!fixMd || indietro(C)) && okD; console.log(r ? '✅ ROSSO come atteso: la gara resta «in programma» indietro' : '❌ il rosso non riproduce'); process.exit(r ? 0 : 1); }
const ok = okA && okB && okC && okD && okE;
console.log(ok ? '✅ PASS recupero-coppa-718' : '❌ FAIL recupero-coppa-718'); process.exit(ok ? 0 : 1);
