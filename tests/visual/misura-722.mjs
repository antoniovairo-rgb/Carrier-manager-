#!/usr/bin/env node
/* [giro 722 · PO-952] SONDA (non guardiano): il posto europeo nei trasferimenti DEFINITIVI legati al cambio di stagione.
   A · prestito con opzione/obbligo che scatta al cambio di stagione (il gioco lo chiama «trasferimento definitivo»): l'eroe resta
       al club del prestito → la coppa deve essere quella del posto del club del prestito.
   B · mercato estivo (settimane 1-5, subito dopo il cambio di stagione): l'eroe qualificato col club A firma per un club B di
       un'altra lega → che coppa gioca? Si confronta con il posto di B nella classifica della stagione appena finita
       (calcWorldStandings, la stessa fonte del tab Classifica) e con la regola del prestigio del 7.287. */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
const page = await ctx.newPage(); await installCdnRoutes(page);
const err = []; page.on('pageerror', e => err.push(String(e && e.message || e).slice(0, 160)));
await page.addInitScript(([S]) => { window.__CPM_GLB = false; for (const k of Object.keys(S)) { try { localStorage.setItem(k, S[k]); } catch (e) {} }
  try { localStorage.removeItem('cpm-match-resume'); } catch (e) {} }, [save]);
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(900);
await page.evaluate(() => window.__CPM_CAREER.dismiss());
const base = await page.evaluate(() => window.__CPM_CAREER.snapshot());

async function fineStagione({ pos, loanType, matches }) {
  return page.evaluate(async ([pos, loanType, matches, base]) => {
    const C = window.__CPM_CAREER; const sem = x => ({ id: x.id, n: x.n, a: x.a, p: x.p, c: x.c, c2: x.c2, nat: x.nat, lg: x.lg, isU18: false });
    const lega = CLUBS.filter(x => !x.isU18 && x.lg === 'Liga Anatolica').map(sem);
    const me = lega.find(x => x.id === 'ala'); const altri = lega.filter(x => x.id !== 'ala');
    const ord = [...altri.slice(0, pos), me, ...altri.slice(pos)];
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
  }, [pos, loanType, matches, base]);
}

console.log('— A · prestito che diventa definitivo al cambio di stagione —');
for (const c of [{ pos: 1, loanType: 'prestito con opzione', matches: 20 }, { pos: 1, loanType: 'prestito con obbligo', matches: 20 }, { pos: 12, loanType: 'prestito con obbligo', matches: 20 }]) {
  await page.evaluate(() => window.__CPM_CAREER.goTab('dashboard')); await sleep(300);
  const r = await fineStagione(c);
  console.log(`A ${c.loanType} · ala ${r.posA + 1}° → stagione ${r.season} al ${r.club} (${r.tt}${r.loan ? ', ancora prestito' : ''}) · coppa ${r.comp || 'nessuna'} (posto vale ${r.attesoA || 'nessuna'}) · girone ${r.gare}`);
}

console.log('— B · mercato estivo dopo il cambio di stagione (ala 2° in Liga Anatolica → Coppa dei Campioni) —');
/* candidati B: per ogni lega maggiore diversa, il club fuori dall'Europa col prestigio piu' alto e quello in Europa col prestigio piu' basso */
const cand = await page.evaluate((s0) => {
  const out = [];
  const leghe = [...new Set(CLUBS.filter(x => !x.isU18).map(x => x.lg))].filter(l => l !== 'Liga Anatolica' && LEAGUE_PAIRS.some(([u]) => u === l));
  for (const lg of leghe) {
    const tab = calcWorldStandings(lg, s0, 39, {}) || []; const n = postiEuropa530(lg);
    tab.forEach((t, i) => { const c = CLUBS.find(x => x.id === t.id); if (!c) return; const ep = c.p;
      const tier = ep >= 84 ? 'UCL' : ep >= 77 ? 'UEL' : ep >= 71 ? 'UECL' : null; const posto = i < n ? coppaPerPosto763(lg, i) : null;
      if (tier !== posto) out.push({ id: c.id, n: c.n, lg, pos: i, p: ep, tier, posto }); });
  }
  const fuoriForti = out.filter(x => x.tier && !x.posto).sort((a, b) => b.p - a.p).slice(0, 2);
  const dentroDeboli = out.filter(x => (x.tier || '') !== (x.posto || '') && x.posto && (!x.tier || ({UCL:3,UEL:2,UECL:1})[x.posto] > ({UCL:3,UEL:2,UECL:1})[x.tier])).sort((a, b) => a.p - b.p).slice(0, 2);
  return { fuoriForti, dentroDeboli, totDiversi: out.length };
}, base.season);
console.log(`club di altre leghe maggiori dove prestigio e posto danno coppe diverse: ${cand.totDiversi}`);
for (const y of [...cand.fuoriForti, ...cand.dentroDeboli]) {
  await page.evaluate(() => window.__CPM_CAREER.goTab('dashboard')); await sleep(300);
  const f = await fineStagione({ pos: 1, loanType: null, matches: 30 });
  const sh = await page.evaluate((id) => { const P = window.__CPM_CAREER.snapshot(); return { sh: (P.clubPrestigeShifts || {})[id] || 0, w: P.week, eu: P.euro && P.euro.competition }; }, y.id);
  console.log(`   prima della firma: ${f.club} coppa ${f.comp} gare ${f.gare} · settimana ${sh.w} · spostamento prestigio di ${y.id} ${sh.sh}`);
  await page.evaluate(() => window.__CPM_CAREER.patch({ week: 2, transferSaga: null })); await sleep(400);
  await page.evaluate((y) => { const C = window.__CPM_CAREER;
    const o = generateTransferOffer(C.snapshot()) || {}; const c = CLUBS.find(x => x.id === y.id);
    o.club = { id: c.id, n: c.n, a: c.a, p: c.p, c: c.c, c2: c.c2, nat: c.nat, lg: c.lg, isU18: false }; o.type = 'trasferimento'; o.isRenewal = false; C.setOffer(o); }, y);
  await sleep(500);
  const ok = await page.evaluate(() => window.__CPM_CAREER.acceptOffer()); await sleep(900);
  const r = await page.evaluate(() => { const P = window.__CPM_CAREER.snapshot(); const g = (P.calendar || []).filter(m => m && (m.type === 'euro_group' || m.type === 'euro'));
    return { log: (P.log || []).filter(l => /🌍/.test(String(l))).slice(0, 2).join(' | '), club: P.club && P.club.id, comp: P.euro && P.euro.active && !P.euro.eliminated ? P.euro.competition : null, gare: g.length, gcomp: [...new Set(g.map(m => m.competition))].join(',') }; });
  console.log(`B → ${y.n} (${y.lg}, ${y.pos + 1}° la stagione scorsa, prestigio ${y.p}) accetta=${ok} · club ${r.club} · coppa ${r.comp || 'nessuna'} · gare ${r.gare} (${r.gcomp || '—'}) · regola prestigio ${y.tier || 'nessuna'} · posto ${y.posto || 'nessuna'} · «${r.log}»`);
}
if (err.length) console.log('errori pagina:', err.slice(0, 3).join(' | '));
await browser.close(); srv.close();
