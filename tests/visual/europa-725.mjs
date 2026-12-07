#!/usr/bin/env node
/* [giro 725 · PO-962] GUARDIANO europa-725 (rosso: CPM_ROSSO=1 → __CPM_NO_G725 = com'era, regola del prestigio del 7.287).
   Seguito del giro 722 (mercato estivo) nel MERCATO INVERNALE (settimana 20, finestra 19-23, girone finito, campagna agli ottavi).
   Regola: conta il piazzamento del club dove giochi (decisione PO 06/12 09:35, letta come nel giro 722).
   W1 eroe 2° (Coppa dei Campioni, agli ottavi) firma per un club di un'altra lega piazzato in zona Europa con una coppa diversa da
      quella che direbbe il prestigio → la campagna segue col nome della coppa del SUO posto
   W2 eroe 2° firma per un club fuori dalla zona Europa ma col prestigio da coppa → campagna chiusa con notizia
   W3 eroe 13° (niente Europa) firma per un club piazzato in zona Europa → entra agli ottavi della coppa del suo posto
   W4 eroe 13° firma per il club 1° della SUA lega (classifica vera) → ottavi di Coppa dei Campioni */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));
const srv = await startServer(); const port = srv.address().port;
const ROSSO = process.env.CPM_ROSSO === '1';
const difetti = []; let visti = 0; const no = (k, m) => difetti.push(`[${k}] ${m}`);
const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
const page = await ctx.newPage(); await installCdnRoutes(page);
const err = []; page.on('pageerror', e => err.push(String(e && e.message || e).slice(0, 160)));
await page.addInitScript(([S, r]) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G725 = 1; for (const k of Object.keys(S)) { try { localStorage.setItem(k, S[k]); } catch (e) {} }
  try { localStorage.removeItem('cpm-match-resume'); } catch (e) {} }, [save, ROSSO]);
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(900);
await page.evaluate(() => window.__CPM_CAREER.dismiss());
const base = await page.evaluate(() => window.__CPM_CAREER.snapshot());

async function fineStagione({ pos, loanType, matches, primo }) {
  return page.evaluate(async ([pos, loanType, matches, base, primo]) => {
    const C = window.__CPM_CAREER; const sem = x => ({ id: x.id, n: x.n, a: x.a, p: x.p, c: x.c, c2: x.c2, nat: x.nat, lg: x.lg, isU18: false });
    const lega = CLUBS.filter(x => !x.isU18 && x.lg === 'Liga Anatolica').map(sem);
    const me = lega.find(x => x.id === 'ala'); const altri = lega.filter(x => x.id !== 'ala');
    const altri2 = primo ? [altri.find(x => x.id === primo), ...altri.filter(x => x.id !== primo)] : altri;
    const ord = [...altri2.slice(0, pos), me, ...altri2.slice(pos)];
    const st = ord.map((x, i) => ({ ...x, pts: 80 - 3 * i, played: 34, wins: 20 - i, draws: 0, losses: 14 + i, gf: 50 - i, ga: 30, gd: 20 - i }));
    const cal = (base.calendar || []).filter(m => m && (!m.type || m.type === 'league')).map(m => ({ ...m, played: true, result: m.result || { won: true, drew: false, homeScore: 1, awayScore: 0 } }));
    const or = CLUBS.filter(x => !x.isU18 && x.lg === 'Liga Oranje').map(sem).sort((a, b) => a.p - b.p);
    const loan = loanType ? { ...(base.loan || {}), parentClubId: or[0].id, parentClub: { ...or[0] }, type: loanType, untilSeason: base.season + 1, minMatches: 10 } : null;
    C.patch({ club: { ...me, transferType: loanType || 'trasferimento definitivo' }, loan, standings: st, clubPrestigeShifts: {}, week: 38, season: base.season, calendar: cal, euro: null,
      cup: { ...(base.cup || {}), champion: false, active: false }, contract: { ...(base.contract || {}), duration: 3, yearsLeft: 3, expiresAtSeason: base.season + 3 }, contractExpired: false,
      leagueOverrides: {}, log: [], matches, coachTrust: 70, transferListed: false, transferSaga: null });
    await new Promise(r => setTimeout(r, 400));
    const s0 = base.season; const e0 = window.__CPM_CAREER.startNewSeason();
    for (let i = 0; i < 80 && window.__CPM_CAREER.snapshot().season === s0; i++) await new Promise(r => setTimeout(r, 50));
    await new Promise(r => setTimeout(r, 300));
    const P = window.__CPM_CAREER.snapshot(); const g = (P.calendar || []).filter(m => m && m.type === 'euro_group');
    return { e0, posA: pos, attesoA: pos <= postiEuropa530('Liga Anatolica') - 1 ? coppaPerPosto763('Liga Anatolica', pos) : null, club: P.club && P.club.id, tt: P.club && P.club.transferType,
      loan: !!P.loan, comp: P.euro && P.euro.active ? P.euro.competition : null, gare: g.length, season: P.season };
  }, [pos, loanType, matches, base, primo || null]);
}



const cand = await page.evaluate((s0) => {
  const out = [];
  const leghe = [...new Set(CLUBS.filter(x => !x.isU18).map(x => x.lg))].filter(l => l !== 'Liga Anatolica' && LEAGUE_PAIRS.some(([u]) => u === l));
  for (const lg of leghe) { const tab = calcWorldStandings(lg, s0, 39, {}) || []; const n = postiEuropa530(lg);
    tab.forEach((t, i) => { const c = CLUBS.find(x => x.id === t.id); if (!c) return; const ep = c.p;
      const tier = ep >= 84 ? 'UCL' : ep >= 77 ? 'UEL' : ep >= 71 ? 'UECL' : null; const posto = i < n ? coppaPerPosto763(lg, i) : null;
      if (tier !== posto) out.push({ id: c.id, n: c.n, lg, pos: i, p: ep, tier, posto }); }); }
  const R = { UCL: 3, UEL: 2, UECL: 1 };
  const su = out.filter(x => x.posto && x.tier && x.posto !== x.tier).sort((a, b) => (R[b.posto] - R[a.posto]) || (a.p - b.p));
  const su0 = out.filter(x => x.posto && !x.tier).sort((a, b) => (R[b.posto] - R[a.posto]) || (b.p - a.p));
  const giu = out.filter(x => x.tier && !x.posto).sort((a, b) => b.p - a.p);
  const an = CLUBS.filter(x => !x.isU18 && x.lg === 'Liga Anatolica' && x.id !== 'ala').sort((a, b) => a.p - b.p)[0];
  const tAn = an.p >= 84 ? 'UCL' : an.p >= 77 ? 'UEL' : an.p >= 71 ? 'UECL' : null;
  return { W1: su[0] || su0[0], W2: giu[0], W3: su0[0] || su[1], W4: { id: an.id, n: an.n, lg: 'Liga Anatolica', pos: 0, p: an.p, tier: tAn, posto: coppaPerPosto763('Liga Anatolica', 0) } };
}, base.season);
const casi = [{ k: 'W1', pos: 1, y: cand.W1 }, { k: 'W2', pos: 1, y: cand.W2 }, { k: 'W3', pos: 12, y: cand.W3 }, { k: 'W4', pos: 12, y: cand.W4, primo: cand.W4 && cand.W4.id }];
for (const c of casi) {
  if (process.env.CPM_SOLO && !process.env.CPM_SOLO.split(',').includes(c.k)) continue;
  const y = c.y; if (!y) { no(c.k, 'nessun club adatto — non giudicato'); continue; }
  await page.evaluate(() => window.__CPM_CAREER.goTab('dashboard')); await sleep(300);
  const f = await fineStagione({ pos: c.pos, loanType: null, matches: 30, primo: c.primo });
  /* avanti a gennaio: girone giocato (o nessuna campagna), ottavi alla settimana 24 */
  const pre = await page.evaluate(() => { const C = window.__CPM_CAREER; const P = C.snapshot();
    let euro = P.euro, cal = (P.calendar || []).map(m => (m && m.week < 20) ? { ...m, played: true, result: m.result || { won: true, drew: false, homeScore: 1, awayScore: 0 } } : m);
    if (euro && euro.active) { const o = CLUBS.find(x => !x.isU18 && x.lg === 'Premier Division' && x.p >= 80) || CLUBS.find(x => !x.isU18 && x.p >= 80);
      euro = { ...euro, phase: 'r16', qualified: true, pts: 12, koResults: [], koRound: 0 };
      cal = cal.filter(m => !(m && m.type === 'euro_group' && !m.played)).concat([{ matchday: 995, week: 24, opponentId: o.id, opponentName: o.n, isHome: true, played: false, result: null, type: 'euro', competition: euro.competition, euroPhase: 'r16', cupRoundName: 'Ottavi di Finale', opponentData: { id: o.id, n: o.n, a: o.a, p: o.p, c: o.c, c2: o.c2, nat: o.nat, lg: o.lg } }]); }
    C.patch({ week: 20, euro, calendar: cal, transferSaga: null, windowOfferUsed: true, log: [] });
    return { comp: euro && euro.active ? euro.competition : null, p722: !!P.posti722 }; });
  await sleep(900); await page.evaluate(() => window.__CPM_CAREER.patch({ transferSaga: null })); await sleep(400);
  let ok = null;
  for (let t = 0; t < 4; t++) {
    await page.evaluate((y) => { const C = window.__CPM_CAREER; C.patch({ transferSaga: null }); const o = generateTransferOffer(C.snapshot()) || {}; const k = CLUBS.find(x => x.id === y.id);
      o.club = { id: k.id, n: k.n, a: k.a, p: k.p, c: k.c, c2: k.c2, nat: k.nat, lg: k.lg, isU18: false }; o.type = 'trasferimento'; o.isRenewal = false; C.setOffer(o); }, y);
    await sleep(500);
    ok = await page.evaluate(() => window.__CPM_CAREER.acceptOffer()); await sleep(900);
    if (await page.evaluate((id) => (window.__CPM_CAREER.snapshot().club || {}).id === id, y.id)) break;

  }

  const r = await page.evaluate(() => { const P = window.__CPM_CAREER.snapshot(); const g = (P.calendar || []).filter(m => m && !m.played && (m.type === 'euro_group' || m.type === 'euro'));
    return { log: (P.log || []).filter(l => /🌍/.test(String(l))).join(' | '), club: P.club && P.club.id, week: P.week, comp: P.euro && P.euro.active && !P.euro.eliminated ? P.euro.competition : null, phase: P.euro && P.euro.phase,
      gare: g.length, gw: g.map(m => m.week).join(','), gcomp: [...new Set(g.map(m => m.competition))].join(',') }; });
  visti++;
  console.log(`${c.k} eroe ${c.pos + 1}° (coppa ${pre.comp || 'nessuna'}, posti722 ${pre.p722}) → W${r.week} ${y.n} (${y.lg}, ${y.pos + 1}°, prestigio ${y.p}: ${y.tier || 'nessuna'}) · coppa ${r.comp || 'nessuna'} ${r.phase || ''} (posto ${y.posto || 'nessuna'}) · gare ${r.gare} sett. ${r.gw || '—'} (${r.gcomp || '—'}) · «${r.log.slice(0, 120)}»`);
  const e = [];
  if (ok !== true || r.club !== y.id) e.push(`firma non avvenuta (${ok}, club ${r.club}) — non giudicato`);
  if (f.e0 !== true || !pre.p722) e.push(`cambio di stagione non avvenuto — non giudicato`);
  if (r.comp !== (y.posto || null)) e.push(`coppa ${r.comp || 'nessuna'} invece di ${y.posto || 'nessuna'}`);
  if (y.posto && (r.gare !== 1 || r.gcomp !== y.posto)) e.push(`ottavi: ${r.gare} gare (${r.gcomp})`);
  if (!y.posto && r.gare) e.push(`${r.gare} gare europee senza coppa`);
  if (!y.posto && pre.comp && !/chius|non gioca|finisce/.test(r.log)) e.push(`campagna chiusa senza notizia: «${r.log}»`);
  if (e.length) no(c.k, e.join(' · '));
}
if (err.length) no('err', err.slice(0, 3).join(' | '));
await browser.close(); srv.close();
const cieco = visti < 4;
for (const d of difetti) console.log('  ' + d);
if (ROSSO) {
  const manca = ['W1', 'W2', 'W3', 'W4'].filter(k => !difetti.some(d => d.startsWith(`[${k}]`) && !/non giudicato/.test(d)));
  const okR = !manca.length && !cieco;
  console.log(okR ? `✅ europa-725 ROSSO come atteso: con __CPM_NO_G725 a gennaio la coppa la decide il prestigio (${difetti.length} rilievi)` : `❌ europa-725: il rosso non riproduce ${manca.join(', ') || '—'}${cieco ? ' · cieco' : ''}`);
  process.exit(okR ? 0 : 1);
}
const okV = !difetti.length && !cieco;
console.log(okV ? '✅ europa-725 VERDE: nel mercato invernale la coppa la decide il piazzamento del club dove giochi' : `❌ europa-725: ${difetti.length} rilievi${cieco ? ' · cieco' : ''}`);
process.exit(okV ? 0 : 1);
