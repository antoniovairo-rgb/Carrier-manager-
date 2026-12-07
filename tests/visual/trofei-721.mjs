#!/usr/bin/env node
/* [giro 721 · PO-951 · decisione PO 07/12 21:01 «Nel palmarès, non al club»] GUARDIANO trofei-721.
   Dal salvataggio fixtures/save-c177-s5w20 l'eroe chiude la stagione in prestito a FC Alanya (5° in Liga Anatolica) vincendo
   Coppa Nazionale e Coppa dei Campioni; il cambio di stagione VERO lo riporta al club madre (il piu' forte di Liga Oranje).
     P palmarès: i due trofei restano nella bacheca dell'eroe timbrati col club del prestito, e lo storico della stagione li conta
     C club madre: non e' campione di coppa ne' d'Europa (cup/euro azzerati, nessun posto «di diritto», nessuna Coppa Europa «da
       Coppa Nazionale»), e il presidente del club madre non dice «Da campioni in carica» / «Difendere il titolo» (300 nomi)
     K controllo: con lo stesso stato ma il club che HA vinto, quelle frasi ci sono (il guardiano non e' cieco)
   Rosso: __CPM_NO_G721 (CPM_ROSSO=1) = com'era: il presidente del club madre parla da campione in carica. */
import fs from 'node:fs';
const ROSSO = process.env.CPM_ROSSO === '1';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: 412, height: 915 } })).newPage(); await installCdnRoutes(page);
const err = []; page.on('pageerror', e => err.push(String(e && e.message || e).slice(0, 160)));
await page.addInitScript(([S, r]) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G721 = 1; for (const k of Object.keys(S)) { try { localStorage.setItem(k, S[k]); } catch (e) {} } try { localStorage.removeItem('cpm-match-resume'); } catch (e) {} }, [save, ROSSO]);
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(900);
await page.evaluate(() => window.__CPM_CAREER.dismiss());
const out = await page.evaluate(async () => {
  const W = () => window.__CPM_CAREER; const base = W().snapshot();
  const sem = x => ({ id: x.id, n: x.n, a: x.a, p: x.p, c: x.c, c2: x.c2, nat: x.nat, lg: x.lg, isU18: false });
  const lega = CLUBS.filter(x => !x.isU18 && x.lg === 'Liga Anatolica').map(sem); const me = lega.find(x => x.id === 'ala');
  const or = CLUBS.filter(x => !x.isU18 && x.lg === 'Liga Oranje').map(sem).sort((a, b) => a.p - b.p); const par = or[or.length - 1];
  const altri = lega.filter(x => x.id !== 'ala'); const ord = [...altri.slice(0, 4), me, ...altri.slice(4)];
  const st = ord.map((x, i) => ({ ...x, pts: 80 - 3 * i, played: 34, wins: 20 - i, draws: 0, losses: 14 + i, gf: 50 - i, ga: 30, gd: 20 - i }));
  const cal = (base.calendar || []).filter(m => m && (!m.type || m.type === 'league')).map(m => ({ ...m, played: true, result: m.result || { won: true, drew: false, homeScore: 1, awayScore: 0 } }));
  const loan = { ...(base.loan || {}), parentClubId: par.id, parentClub: { ...par, transferType: 'trasferimento definitivo' }, type: 'prestito', untilSeason: base.season + 1 };
  const s = base.season;
  const trophies = [...(base.trophies || []), { season: s, club: me.n, league: 'Coppa', type: 'cup' }, { season: s, club: me.n, league: 'UCL', type: 'euro' }];
  W().goTab('dashboard'); await new Promise(r => setTimeout(r, 300));
  W().patch({ club: { ...me, transferType: 'prestito' }, loan, standings: st, clubPrestigeShifts: {}, week: 38, season: s, calendar: cal, trophies,
    euro: { active: false, competition: 'UCL', phase: 'final', champion: true, eliminated: false, koResults: [], groupResults: [] },
    cup: { ...(base.cup || {}), champion: true, active: false }, contract: { ...(base.contract || {}), yearsLeft: 3 }, contractExpired: false, leagueOverrides: {}, log: [], diary: [] });
  await new Promise(r => setTimeout(r, 400));
  const e0 = W().startNewSeason(); for (let i = 0; i < 80 && W().snapshot().season === s; i++) await new Promise(r => setTimeout(r, 50));
  await new Promise(r => setTimeout(r, 4000));
  const P = W().snapshot();
  const Q = pl => { const q = new Set(); for (let i = 0; i < 300; i++) q.add(getPresidentOpeningQuote({ ...pl, name: 'N' + i })); return [...q]; };
  const quotes = Q(P); const quotesCtl = Q({ ...P, club: { ...P.club, n: me.n } });
  return { e0, me: me.n, par: par.n, club: P.club && P.club.n, season: P.season, euro: P.euro, cupCh: P.cup && P.cup.champion,
    s, tr: (P.trophies || []).filter(t => t.season === s), log: (P.log || []).map(String),
    quotes, quotesCtl, parId: par.id, clubId: P.club && P.club.id, loanAfter: !!P.loan,
    arch: (P.leagueArchive || []).slice(-1) };
});

const X = /campioni in carica|Difendere il titolo/;
const d = [];
console.log(`stagione ${out.s} in prestito a ${out.me} (Coppa Nazionale + Coppa dei Campioni) → stagione ${out.season} al ${out.club} · coppa europea ${out.euro && out.euro.active ? out.euro.competition : 'nessuna'}`);
if (out.e0 !== true || out.season !== out.s + 1 || out.clubId !== out.parId || out.loanAfter) d.push(`[giudicato?] cambio di stagione non riuscito o club ${out.club} invece di ${out.par} — non giudicato`);
const trC = out.tr.filter(t => t.type === 'cup' && t.club === out.me).length, trE = out.tr.filter(t => t.type === 'euro' && t.club === out.me).length;
console.log(`  P bacheca: coppa ${trC} · europa ${trE} (club ${out.me}) · storico: coppa ${out.arch[0] && out.arch[0].isPlayerCupChamp} europa ${out.arch[0] && out.arch[0].isPlayerEuroChamp}`);
if (trC !== 1 || trE !== 1) d.push(`[P] i trofei del prestito non sono nella bacheca dell'eroe (coppa ${trC}, europa ${trE})`);
if (!out.arch[0] || !out.arch[0].isPlayerCupChamp || !out.arch[0].isPlayerEuroChamp || out.arch[0].playerClub !== out.me) d.push(`[P] lo storico della stagione non conta i trofei col club del prestito`);
const diritto = out.log.filter(l => /DI DIRITTO|ha vinto la Coppa Nazionale/.test(l));
const qBad = out.quotes.filter(q => X.test(q)), qCtl = out.quotesCtl.filter(q => X.test(q));
console.log(`  C club madre: coppa campione ${out.cupCh} · europa campione ${!!(out.euro && out.euro.champion)} · notizie di diritto ${diritto.length} · frasi da campione del presidente ${qBad.length}/${out.quotes.length}`);
console.log(`  K controllo (club che ha vinto): frasi da campione ${qCtl.length}/${out.quotesCtl.length}`);
if (out.cupCh || (out.euro && out.euro.champion)) d.push(`[C] il club madre risulta campione (cup ${out.cupCh}, euro ${out.euro && out.euro.champion})`);
if (diritto.length) d.push(`[C] posto europeo dal trofeo del prestito: «${diritto[0]}»`);
if (qBad.length) d.push(`[C] il presidente del club madre parla da campione in carica: ${qBad.join(' / ')}`);
if (!qCtl.length) d.push(`[K] col club che ha vinto le frasi da campione non escono — non giudicato`);
if (err.length) d.push('[err] ' + err.slice(0, 3).join(' | '));
await browser.close(); srv.close();
for (const x of d) console.log('  ' + x);
const nonG = d.some(x => /non giudicato|\[err\]/.test(x));
if (ROSSO) {
  const ok = !nonG && d.some(x => x.startsWith('[C] il presidente'));
  console.log(ok ? `✅ trofei-721 ROSSO come atteso: con __CPM_NO_G721 il presidente del club madre parla da campione in carica` : `❌ trofei-721: il rosso non riproduce il difetto${nonG ? ' (non giudicato)' : ''}`);
  process.exit(ok ? 0 : 1);
}
const ok = !d.length;
console.log(ok ? `✅ trofei-721 VERDE: i trofei del prestito restano nel palmarès, il club madre non risulta campione` : `❌ trofei-721: ${d.length} rilievi`);
process.exit(ok ? 0 : 1);
