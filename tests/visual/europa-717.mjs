#!/usr/bin/env node
/* [giro 717 · PO-861 · decisione PO 06/12 09:35 «Decide il piazzamento del club madre»] GUARDIANO europa-717.
   Dal salvataggio fixtures/save-c177-s5w20 (in prestito fino alla stagione 6, club madre FC Oostzijde, Liga Oranje), l'eroe gioca
   la stagione in prestito a FC Alanya (Liga Anatolica) e il cambio di stagione VERO (startNewSeason) lo riporta al club madre:
     B1 prestito 2° (valeva la Coppa dei Campioni) · club madre = il piu' debole di Liga Oranje, fuori dall'Europa → nessuna coppa
     B2 prestito 5° (nessuna coppa) · club madre = il piu' forte di Liga Oranje → la coppa del SUO posto nella classifica di Liga Oranje
        (la stessa del tab Classifica, calcWorldStandings), girone di 6 gare con quella coppa, notizia col nome del club madre
     B3 club madre nella STESSA lega del prestito, 4° nella classifica giocata (prestito 1°) → la coppa del 4° posto, non la Champions
     B4 prestito 5° (fuori) e Coppa Nazionale vinta col prestito · club madre fuori dall'Europa → nessuna coppa
   Dopo il cambio il club dev'essere il club madre, altrimenti «non giudicato» (= rosso).
   Rosso: __CPM_NO_G717 (CPM_ROSSO=1) = com'era: il posto del prestito segue l'eroe (B1, B2, B3, B4 tornano). */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const ROSSO = process.env.CPM_ROSSO === '1';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));
const difetti = []; let visti = 0; const no = (k, m) => difetti.push(`[${k}] ${m}`);

const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
const page = await ctx.newPage(); await installCdnRoutes(page);
const err = []; page.on('pageerror', e => err.push(String(e && e.message || e).slice(0, 160)));
await page.addInitScript(([S, r]) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G717 = 1; for (const k of Object.keys(S)) { try { localStorage.setItem(k, S[k]); } catch (e) {} }
  try { localStorage.removeItem('cpm-match-resume'); } catch (e) {} }, [save, ROSSO]);
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(900);
await page.evaluate(() => window.__CPM_CAREER.dismiss());
const base = await page.evaluate(() => window.__CPM_CAREER.snapshot());

/* prepara la fine della stagione in prestito: prestito al posto «pos» di Liga Anatolica, club madre «madre» ('debole'|'forte'|id di Anatolica al posto 'posMadre') */
async function prepara({ pos, madre, posMadre, coppa }) {
  return page.evaluate(async ([pos, madre, posMadre, coppa, base]) => {
    const C = window.__CPM_CAREER; const sem = x => ({ id: x.id, n: x.n, a: x.a, p: x.p, c: x.c, c2: x.c2, nat: x.nat, lg: x.lg, isU18: false });
    const lega = CLUBS.filter(x => !x.isU18 && x.lg === 'Liga Anatolica').map(sem);
    const me = lega.find(x => x.id === 'ala');
    let par, ord;
    if (madre === 'debole' || madre === 'forte') {
      const or = CLUBS.filter(x => !x.isU18 && x.lg === 'Liga Oranje').map(sem).sort((a, b) => a.p - b.p);
      par = madre === 'debole' ? or[0] : or[or.length - 1];
      const altri = lega.filter(x => x.id !== 'ala'); ord = [...altri.slice(0, pos), me, ...altri.slice(pos)];
    } else {
      par = lega.find(x => x.id !== 'ala' && x.id === madre) || lega.find(x => x.id !== 'ala');
      const altri = lega.filter(x => x.id !== 'ala' && x.id !== par.id);
      const t = [...altri]; t.splice(pos, 0, me); const pm = posMadre; t.splice(pm, 0, par); ord = t;
    }
    const st = ord.map((x, i) => ({ ...x, pts: 80 - 3 * i, played: 34, wins: 20 - i, draws: 0, losses: 14 + i, gf: 50 - i, ga: 30, gd: 20 - i }));
    const cal = (base.calendar || []).filter(m => m && (!m.type || m.type === 'league')).map(m => ({ ...m, played: true, result: m.result || { won: true, drew: false, homeScore: 1, awayScore: 0 } }));
    const loan = { ...(base.loan || {}), parentClubId: par.id, parentClub: { ...par, transferType: 'trasferimento definitivo' }, type: 'prestito', untilSeason: base.season + 1 };
    C.patch({ club: { ...me, transferType: 'prestito' }, loan, standings: st, clubPrestigeShifts: {}, week: 38, season: base.season, calendar: cal, euro: null,
      cup: { ...(base.cup || {}), champion: !!coppa, active: false }, contract: { ...(base.contract || {}), yearsLeft: 3 }, contractExpired: false, leagueOverrides: {}, log: [] });
    await new Promise(r => setTimeout(r, 400));
    /* attesa = posto del club madre nella classifica che il gioco mostra per la sua lega */
    let atteso = null, posM = -1;
    const tab = par.lg === 'Liga Anatolica' ? st : calcWorldStandings(par.lg, base.season, 39, {});
    posM = tab.findIndex(t => t.id === par.id);
    if (posM >= 0 && posM <= postiEuropa530(par.lg) - 1) atteso = coppaPerPosto763(par.lg, posM);
    return { par: par.id, parN: par.n, parLg: par.lg, posM, atteso, posP: st.findIndex(x => x.id === 'ala') };
  }, [pos, madre, posMadre, !!coppa, base]);
}

const casi = [
  { k: 'B1', pos: 1, madre: 'debole' },
  { k: 'B2', pos: 4, madre: 'forte' },
  { k: 'B3', pos: 0, madre: 'stessa', posMadre: 3 },
  { k: 'B4', pos: 4, madre: 'debole', coppa: true },
];
for (const c of casi) {
  await page.evaluate(() => window.__CPM_CAREER.goTab('dashboard')); await sleep(300);
  const a = await prepara(c);
  const r = await page.evaluate(async (s0) => { const C = window.__CPM_CAREER; const e0 = C.startNewSeason();
    for (let i = 0; i < 80 && window.__CPM_CAREER.snapshot().season === s0; i++) await new Promise(r => setTimeout(r, 50));
    await new Promise(r => setTimeout(r, 300));
    const P = window.__CPM_CAREER.snapshot(); const g = (P.calendar || []).filter(m => m && m.type === 'euro_group');
    return { e0, season: P.season, comp: P.euro && P.euro.active ? P.euro.competition : null, gare: g.length, gcomp: [...new Set(g.map(m => m.competition))].join(','),
      club: P.club && P.club.id, loan: !!P.loan, log: (P.log || []).find(l => /QUALIFICAZIONE|Coppa Nazionale|DI DIRITTO/.test(String(l))) || '' }; }, base.season);
  visti++;
  console.log(`${c.k} prestito ${a.posP + 1}° Liga Anatolica${c.coppa ? ' + Coppa Nazionale' : ''} · club madre ${a.parN} (${a.parLg}) ${a.posM + 1}° → stagione ${r.season} al ${r.club}: coppa ${r.comp || 'nessuna'} (attesa ${a.atteso || 'nessuna'}) · girone ${r.gare} gare (${r.gcomp || '—'})${r.log ? ' · «' + r.log.slice(0, 70) + '»' : ''}`);
  const e = [];
  if (r.e0 !== true || r.season !== base.season + 1) e.push(`la stagione non e' ripartita (${r.e0}, ${r.season}) — non giudicato`);
  if (r.club !== a.par || r.loan) e.push(`dopo il cambio di stagione il club e' ${r.club}${r.loan ? ' ancora in prestito' : ''}, non il club madre ${a.par} — non giudicato`);
  if (a.posM < 0) e.push(`club madre non trovato nella classifica della sua lega — non giudicato`);
  if (c.k === 'B2' && !a.atteso) e.push(`il club madre forte non e' in zona Europa (${a.posM + 1}°): caso senza contrasto — non giudicato`);
  if (r.comp !== a.atteso) e.push(`coppa ${r.comp || 'nessuna'} invece di ${a.atteso || 'nessuna'}`);
  if (a.atteso && (r.gare !== 6 || r.gcomp !== a.atteso)) e.push(`girone ${r.gare} gare (${r.gcomp})`);
  if (!a.atteso && r.gare) e.push(`girone europeo con ${r.gare} gare senza coppa`);
  if (a.atteso && !String(r.log).includes(a.parN)) e.push(`la notizia della qualificazione non nomina ${a.parN}: «${r.log}»`);
  if (e.length) no(c.k, e.join(' · '));
}
if (err.length) no('err', err.slice(0, 3).join(' | '));
await browser.close(); srv.close();
const cieco = visti < casi.length;
if (ROSSO) {
  const manca = casi.map(c => c.k).filter(k => !difetti.some(d => d.startsWith(`[${k}]`) && !/non giudicato/.test(d)));
  const ok = !manca.length && !cieco;
  for (const d of difetti) console.log('  ' + d);
  console.log(ok ? `✅ europa-717 ROSSO come atteso: con __CPM_NO_G717 il posto del prestito segue l'eroe (${difetti.length} rilievi)` : `❌ europa-717: il rosso non riproduce ${manca.join(', ') || '—'}${cieco ? ' · cieco' : ''}`);
  process.exit(ok ? 0 : 1);
}
for (const d of difetti) console.log('  ' + d);
const ok = !difetti.length && !cieco;
console.log(ok ? '✅ europa-717 VERDE: al rientro dal prestito l\'Europa la decide il piazzamento del club madre' : `❌ europa-717: ${difetti.length} rilievi${cieco ? ' · cieco' : ''}`);
process.exit(ok ? 0 : 1);
