#!/usr/bin/env node
/* [giro 722 · PO-952] GUARDIANO europa-722 (rosso: CPM_ROSSO=1 → __CPM_NO_G722 = com'era).
   Regola: conta il piazzamento del club dove giochi (stessa regola della decisione PO 06/12 09:35 sul rientro dal prestito).
   G1 eroe 2° (Coppa dei Campioni) firma in estate per un club di un'altra lega piazzato in zona Europa ma col prestigio di una
      coppa minore → la coppa del SUO posto, girone nuovo di 6 gare
   G2 eroe 2° firma per un club fuori dall'Europa ma col prestigio da coppa → nessuna coppa, campagna chiusa con notizia
      (col codice di prima esce uguale per caso: la campagna si chiudeva sempre; il rosso giudica G1, G3, G4)
   G3 eroe 13° (niente Europa) firma per un club piazzato in zona Europa → la coppa del suo posto
   G4 eroe 13° firma per il club 1° della SUA lega (classifica vera) → Coppa dei Campioni
   A  prestito con obbligo che scatta al cambio di stagione (trasferimento definitivo) → resta la coppa del posto del club (verde in
      entrambi i bracci: era gia' giusto)
   Testo di partenza della sonda (misura-722.mjs): : il posto europeo nei trasferimenti DEFINITIVI legati al cambio di stagione.
   A · prestito con opzione/obbligo che scatta al cambio di stagione (il gioco lo chiama «trasferimento definitivo»): l'eroe resta
       al club del prestito → la coppa deve essere quella del posto del club del prestito.
   B · mercato estivo (settimane 1-5, subito dopo il cambio di stagione): l'eroe qualificato col club A firma per un club B di
       un'altra lega → che coppa gioca? Si confronta con il posto di B nella classifica della stagione appena finita
       (calcWorldStandings, la stessa fonte del tab Classifica) e con la regola del prestigio del 7.287. */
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
await page.addInitScript(([S, r]) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G722 = 1; for (const k of Object.keys(S)) { try { localStorage.setItem(k, S[k]); } catch (e) {} }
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


const R = { UCL: 3, UEL: 2, UECL: 1 };
await page.evaluate(() => window.__CPM_CAREER.goTab('dashboard')); await sleep(300);
{ const r = await fineStagione({ pos: 1, loanType: 'prestito con obbligo', matches: 20 }); visti++;
  console.log(`A obbligo · ala 2° → ${r.club} (${r.tt}) · coppa ${r.comp || 'nessuna'} (posto ${r.attesoA}) · girone ${r.gare}`);
  if (r.club !== 'ala' || r.comp !== r.attesoA || r.gare !== 6) no('A', `club ${r.club} coppa ${r.comp} gare ${r.gare} invece di ala ${r.attesoA} 6`); }
const cand = await page.evaluate((s0) => {
  const out = [];
  const leghe = [...new Set(CLUBS.filter(x => !x.isU18).map(x => x.lg))].filter(l => l !== 'Liga Anatolica' && LEAGUE_PAIRS.some(([u]) => u === l));
  for (const lg of leghe) { const tab = calcWorldStandings(lg, s0, 39, {}) || []; const n = postiEuropa530(lg);
    tab.forEach((t, i) => { const c = CLUBS.find(x => x.id === t.id); if (!c) return; const ep = c.p;
      const tier = ep >= 84 ? 'UCL' : ep >= 77 ? 'UEL' : ep >= 71 ? 'UECL' : null; const posto = i < n ? coppaPerPosto763(lg, i) : null;
      if (tier !== posto) out.push({ id: c.id, n: c.n, lg, pos: i, p: ep, tier, posto }); }); }
  const R = { UCL: 3, UEL: 2, UECL: 1 };
  const su = out.filter(x => x.posto && (R[x.posto] || 0) > (R[x.tier] || 0)).sort((a, b) => (R[b.posto] - R[a.posto]) || (a.p - b.p));
  const giu = out.filter(x => x.tier && !x.posto).sort((a, b) => b.p - a.p);
  const an = CLUBS.filter(x => !x.isU18 && x.lg === 'Liga Anatolica' && x.id !== 'ala').sort((a, b) => a.p - b.p)[0];
  const tAn = an.p >= 84 ? 'UCL' : an.p >= 77 ? 'UEL' : an.p >= 71 ? 'UECL' : null;
  return { G1: su[0], G2: giu[0], G3: su[1] || su[0], G4: { id: an.id, n: an.n, lg: 'Liga Anatolica', pos: 0, p: an.p, tier: tAn, posto: coppaPerPosto763('Liga Anatolica', 0) } };
}, base.season);
const casi = [{ k: 'G1', pos: 1, y: cand.G1 }, { k: 'G2', pos: 1, y: cand.G2 }, { k: 'G3', pos: 12, y: cand.G3 }, { k: 'G4', pos: 12, y: cand.G4, primo: cand.G4 && cand.G4.id }];
for (const c of casi) {
  const y = c.y; if (!y) { no(c.k, 'nessun club adatto — non giudicato'); continue; }
  await page.evaluate(() => window.__CPM_CAREER.goTab('dashboard')); await sleep(300);
  const f = await fineStagione({ pos: c.pos, loanType: null, matches: 30, primo: c.primo });
  await page.evaluate(() => window.__CPM_CAREER.patch({ week: 2, transferSaga: null })); await sleep(400);
  await page.evaluate((y) => { const C = window.__CPM_CAREER; const o = generateTransferOffer(C.snapshot()) || {}; const k = CLUBS.find(x => x.id === y.id);
    o.club = { id: k.id, n: k.n, a: k.a, p: k.p, c: k.c, c2: k.c2, nat: k.nat, lg: k.lg, isU18: false }; o.type = 'trasferimento'; o.isRenewal = false; C.setOffer(o); }, y);
  await sleep(500);
  const ok = await page.evaluate(() => window.__CPM_CAREER.acceptOffer()); await sleep(900);
  const r = await page.evaluate(() => { const P = window.__CPM_CAREER.snapshot(); const g = (P.calendar || []).filter(m => m && (m.type === 'euro_group' || m.type === 'euro'));
    return { log: (P.log || []).filter(l => /🌍/.test(String(l))).slice(0, 1).join(''), club: P.club && P.club.id, comp: P.euro && P.euro.active && !P.euro.eliminated ? P.euro.competition : null,
      gare: g.length, gcomp: [...new Set(g.map(m => m.competition))].join(','), opp: (P.euro && P.euro.groupOpponents || []).map(o => o.id) }; });
  visti++;
  console.log(`${c.k} eroe ${c.pos + 1}° (coppa ${f.comp || 'nessuna'}) → ${y.n} (${y.lg}, ${y.pos + 1}°, prestigio ${y.p}: ${y.tier || 'nessuna'}) · coppa ${r.comp || 'nessuna'} (posto ${y.posto || 'nessuna'}) · gare ${r.gare} (${r.gcomp || '—'}) · «${r.log.slice(0, 80)}»`);
  const e = [];
  if (ok !== true || r.club !== y.id) e.push(`firma non avvenuta (${ok}, club ${r.club}) — non giudicato`);
  if (f.e0 !== true) e.push(`cambio di stagione non avvenuto — non giudicato`);
  if (r.comp !== (y.posto || null)) e.push(`coppa ${r.comp || 'nessuna'} invece di ${y.posto || 'nessuna'}`);
  if (y.posto && (r.gare !== 6 || r.gcomp !== y.posto)) e.push(`girone ${r.gare} gare (${r.gcomp})`);
  if (y.posto && r.opp.includes(y.id)) e.push('il club nuovo e\' avversario di se stesso nel girone');
  if (!y.posto && r.gare) e.push(`${r.gare} gare europee senza coppa`);
  if (!y.posto && f.comp && !/chius|non gioca/.test(r.log)) e.push(`campagna chiusa senza notizia: «${r.log}»`);
  if (e.length) no(c.k, e.join(' · '));
}
if (err.length) no('err', err.slice(0, 3).join(' | '));
await browser.close(); srv.close();
const cieco = visti < 5;
for (const d of difetti) console.log('  ' + d);
if (ROSSO) {
  const manca = ['G1', 'G3', 'G4']/* G2 col codice di prima esce gia' senza coppa (la campagna si chiudeva sempre): solo verde */.filter(k => !difetti.some(d => d.startsWith(`[${k}]`) && !/non giudicato/.test(d)));
  const okR = !manca.length && !cieco && !difetti.some(d => d.startsWith('[A]'));
  console.log(okR ? `✅ europa-722 ROSSO come atteso: con __CPM_NO_G722 il club nuovo non gioca la coppa del suo posto (${difetti.length} rilievi)` : `❌ europa-722: il rosso non riproduce ${manca.join(', ') || '—'}${cieco ? ' · cieco' : ''}`);
  process.exit(okR ? 0 : 1);
}
const okV = !difetti.length && !cieco;
console.log(okV ? '✅ europa-722 VERDE: nel mercato estivo la coppa la decide il piazzamento del club dove giochi' : `❌ europa-722: ${difetti.length} rilievi${cieco ? ' · cieco' : ''}`);
process.exit(okV ? 0 : 1);
