#!/usr/bin/env node
/* [PO-763 · decisione PO 04/12 17:47 «Almeno terza e quarta le premierei con Europa League e Conference»] GUARDIANO europa-763.
   Dal salvataggio fixtures/save-c177-s5w20 (professionista), FC Alanya in Liga Anatolica (prima divisione senza serie B):
     A Classifica: le prime 5 righe hanno zona campione · CL · EL · Conf · nessuna; la legenda dice «CL (1-2)», «EL (3)», «Conf. (4)».
       In Lega A (con serie B) resta 1-4 CL · 5-6 EL · 7 Conf.
     B Fine stagione VERA (doStartNewSeason): Alanya chiusa 2ª → Coppa dei Campioni · 3ª → Coppa Europa · 4ª → Coppa Conference ·
       5ª → nessuna coppa; il girone europeo ha 6 gare in calendario con la coppa giusta.
   «Non giudicato» = rosso. Rosso: __CPM_NO_G763 (CPM_ROSSO=1) = regola di prima (2 posti, entrambi Coppa dei Campioni): deve
   ridare A e B. Uso: node europa-763.mjs · CPM_ROSSO=1 node europa-763.mjs */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

/* [giro 666 · PO-859] il salvataggio di prova (save-c177-s5w20) e' in PRESTITO fino alla stagione 6: il primo cambio di stagione del
   braccio B riportava l'eroe al club madre (FC Oostzijde, Liga Oranje) e il caso «2ª → Champions» si giudicava su un club diverso da
   FC Alanya (misurato). La chiusura di startNewSeason invece e' fresca (snapshot prima del cambio: ala, classifica anatolica).
   Ora metti() toglie il prestito e B pretende FC Alanya dopo il cambio, altrimenti «non giudicato». CPM_PRESTITO666=1 = sonda di prima:
   deve uscire rossa (non giudicato) — terzo braccio dello script npm. */
const PRESTITO666 = process.env.CPM_PRESTITO666 === '1';
const ROSSO = process.env.CPM_ROSSO === '1';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));
const difetti = []; const visti = { A: 0, B: 0 }; const no = (k, m) => difetti.push(`[${k}] ${m}`);

const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
const page = await ctx.newPage(); await installCdnRoutes(page);
const err = []; page.on('pageerror', e => err.push(String(e && e.message || e).slice(0, 160)));
await page.addInitScript(([S, r]) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G763 = 1; for (const k of Object.keys(S)) { try { localStorage.setItem(k, S[k]); } catch (e) {} }
  try { localStorage.removeItem('cpm-match-resume'); } catch (e) {} }, [save, ROSSO]);
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(900);
await page.evaluate(() => window.__CPM_CAREER.dismiss());
const base = await page.evaluate(() => window.__CPM_CAREER.snapshot());

/* Alanya al posto «pos» (indice 0) di una classifica di Liga Anatolica a fine stagione */
async function metti(pos, week) {
  return page.evaluate(async ([pos, week, base, PRESTITO]) => {
    const C = window.__CPM_CAREER;
    const lega = CLUBS.filter(x => !x.isU18 && x.lg === 'Liga Anatolica').map(x => ({ id: x.id, n: x.n, a: x.a, p: x.p, c: x.c, c2: x.c2, nat: x.nat, lg: x.lg }));
    const me = lega.find(x => x.id === 'ala'); const altri = lega.filter(x => x.id !== 'ala');
    const ord = [...altri.slice(0, pos), me, ...altri.slice(pos)];
    const st = ord.map((x, i) => ({ ...x, pts: 80 - 3 * i, played: 34, wins: 20 - i, draws: 0, losses: 14 + i, gf: 50 - i, ga: 30, gd: 20 - i }));
    const cal = (base.calendar || []).filter(m => m && (!m.type || m.type === 'league')).map(m => ({ ...m, played: true, result: m.result || { won: true, drew: false, homeScore: 1, awayScore: 0 } }));
    C.patch({ club: me, standings: st, clubPrestigeShifts: {}, week, season: base.season, calendar: cal, euro: null, cup: { ...(base.cup || {}), champion: false, active: false },
      contract: { ...(base.contract || {}), yearsLeft: 3 }, contractExpired: false, leagueOverrides: {}, ...(PRESTITO ? {} : { loan: null }) });
    await new Promise(r => setTimeout(r, 400));
    return st.findIndex(x => x.id === 'ala');
  }, [pos, week, base, PRESTITO666]);
}

/* A — colori e legenda */
for (const [lg, att, leg] of [['Liga Anatolica', ['champ', 'cl', 'el', 'conf', 'nessuna'], ['CL (1-2)', 'EL (3)', 'Conf. (4)']],
                              ['Lega A', ['champ', 'cl', 'cl', 'cl', 'el', 'el', 'conf', 'nessuna'], ['CL (1-4)', 'EL (5-6)', 'Conf. (7)']]]) {
  await metti(2, 21); await page.evaluate(() => window.__CPM_CAREER.goTab('standings')); await sleep(700);
  await page.selectOption('[data-cpm="lega23"]', lg); await sleep(500);
  const m = await page.evaluate(() => { const z = [...document.querySelectorAll('[data-zona480]')].map(e => e.getAttribute('data-zona480'));
    const card = document.querySelector('[data-cpm="lega23"]').closest('div').parentElement; return { z, leg: card ? card.innerText : '' }; });
  visti.A++;
  const e = [];
  if (m.z.length < att.length) e.push(`righe trovate ${m.z.length} (non giudicato)`);
  const got = m.z.slice(0, att.length);
  if (got.join(',') !== att.join(',')) e.push(`zone ${got.join(',')} invece di ${att.join(',')}`);
  for (const t of leg) if (!m.leg.includes(t)) e.push(`legenda senza «${t}»`);
  if (e.length) no('A', `${lg}: ${e.join(' · ')}`);
  console.log(`A ${lg}: zone ${got.join(',')} · legenda ${leg.map(t => m.leg.includes(t) ? t : '(manca ' + t + ')').join(' ')}`);
}

/* B — fine stagione vera */
for (const [pos, att] of [[1, 'UCL'], [2, 'UEL'], [3, 'UECL'], [4, null]]) {
  await page.evaluate(() => window.__CPM_CAREER.goTab('dashboard')); await sleep(300);
  const ix = await metti(pos, 38);
  const r = await page.evaluate(async (s0) => { const C = window.__CPM_CAREER; const e0 = C.startNewSeason();
    for (let i = 0; i < 80 && window.__CPM_CAREER.snapshot().season === s0; i++) await new Promise(r => setTimeout(r, 50));
    await new Promise(r => setTimeout(r, 300));
    const P = window.__CPM_CAREER.snapshot();/* l'oggetto si rifa' a ogni disegno: mai tenere il vecchio */ const g = (P.calendar || []).filter(m => m && m.type === 'euro_group');
    return { e0, season: P.season, comp: P.euro && P.euro.active ? P.euro.competition : null, gare: g.length, gcomp: [...new Set(g.map(m => m.competition))].join(','), lg: P.club && P.club.lg, club: P.club && P.club.id }; }, base.season);
  visti.B++;
  console.log(`B Alanya ${ix + 1}ª → stagione ${r.season}: coppa ${r.comp || 'nessuna'} · girone ${r.gare} gare (${r.gcomp || '—'})`);
  const e = [];
  if (r.e0 !== true || r.season !== base.season + 1) e.push(`la stagione non e' ripartita (${r.e0}, ${r.season}) — non giudicato`);
  if (r.club !== 'ala') e.push(`dopo il cambio di stagione il club e' ${r.club} (${r.lg}), non FC Alanya — non giudicato`);/* [giro 666 PO-859] il salvataggio di prova e' in prestito: senza loan:null il primo caso rientrava al club madre (Liga Oranje) */
  if (r.comp !== att) e.push(`coppa ${r.comp || 'nessuna'} invece di ${att || 'nessuna'}`);
  if (att && (r.gare !== 6 || r.gcomp !== att)) e.push(`girone ${r.gare} gare (${r.gcomp})`);
  if (!att && r.gare) e.push(`girone europeo con ${r.gare} gare senza coppa`);
  if (e.length) no('B', `${ix + 1}ª: ${e.join(' · ')}`);
}
if (err.length) no('err', err.slice(0, 3).join(' | '));

await browser.close(); srv.close();
const cieco = Object.entries(visti).filter(([, v]) => !v).map(([k]) => k);
if (ROSSO) {
  const manca = ['A', 'B'].filter(k => !difetti.some(d => d.startsWith(`[${k}]`)));
  const ok = !manca.length && !cieco.length;
  console.log(ok ? `✅ europa-763 ROSSO come atteso: con __CPM_NO_G763 tornano A e B (${difetti.length} rilievi)` : `❌ europa-763: il rosso non riproduce ${manca.join(', ') || '—'}${cieco.length ? ' · cieco su ' + cieco.join(',') : ''}`);
  process.exit(ok ? 0 : 1);
}
for (const d of difetti) console.log('  ' + d);
const ok = !difetti.length && !cieco.length;
console.log(ok ? '✅ europa-763 VERDE: 3ª in Coppa Europa, 4ª in Conference nelle leghe senza serie B; Lega A invariata' : `❌ europa-763: ${difetti.length} rilievi${cieco.length ? ' · cieco su ' + cieco.join(',') : ''}`);
process.exit(ok ? 0 : 1);
