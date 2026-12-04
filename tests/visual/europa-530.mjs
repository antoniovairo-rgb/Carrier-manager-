#!/usr/bin/env node
/* [giro 530 · PO-726 + PO-741] GUARDIANO europa-530. Dal salvataggio fixtures/save-c177-s5w20 (professionista):
     A (PO-726) in Classifica, per OGNI prima divisione della tendina, le righe colorate «Europa» (campione + CL/EL/Conf) sono
       quante il rollover ne manda davvero in coppa: la regola riscritta dal guardiano (prima divisione con serie B → 7, senza → 2)
       e uguale a __CPM_EU530.postiEuropa530; la legenda non nomina EL/Conf dove non esistono. In piu' (statico) i due punti del
       rollover leggono postiEuropa530.
     B (PO-726, caso della foto del PO) FC Alanya, Liga Anatolica, 7° a 25 punti dopo 18 giornate, obiettivo «primi 9»: la testata
       misura la distanza dall'obiettivo («+N sull'obiettivo», N ricalcolato qui), non dice «zona Europa»; l'ambizione di Club e Home
       e' «Finire nei primi 9».
     C (PO-741) con 1 e 7 giornate giocate: niente confronto progetto/posizione (testata = distanza dalla vetta, «Adesso» in attesa,
       obiettivo di classifica in Home senza «in linea/sotto»); con 8 giornate il confronto torna.
   «Non giudicato» = rosso. Rosso: __CPM_NO_G530 (CPM_ROSSO=1) deve riprodurre A, B e C. Uso: node europa-530.mjs · CPM_ROSSO=1 node europa-530.mjs */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const ROSSO = process.env.CPM_ROSSO === '1';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));
const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
const difetti = []; const visti = { A: 0, B: 0, C: 0 }; const no = (k, m) => difetti.push(`[${k}] ${m}`);

/* statico: il rollover legge la regola unica */
{ const src = fs.readFileSync(new URL('../../src/18-career-app.jsx', import.meta.url), 'utf8');
  const n = (src.match(/postiEuropa530\((_myLgPre|p\.club\?\.lg)\)-1/g) || []).length;
  if (n !== 2) no('A', `il rollover legge postiEuropa530 in ${n} punti su 2`); }

const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
const page = await ctx.newPage(); await installCdnRoutes(page);
const err = []; page.on('pageerror', e => err.push(String(e && e.message || e).slice(0, 160)));
await page.addInitScript(([S, r]) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G530 = 1; for (const k of Object.keys(S)) { try { localStorage.setItem(k, S[k]); } catch (e) {} }
  try { localStorage.removeItem('cpm-match-resume'); } catch (e) {} }, [save, ROSSO]);
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(900);
await page.evaluate(() => window.__CPM_CAREER.dismiss());

/* scenario: FC Alanya con la classifica della foto del PO (punti delle prime 8 dalla foto, le altre sotto) */
const PTS = [48, 35, 31, 29, 29, 28, 25, 24, 23, 22, 20, 19, 18, 16, 15, 13, 11, 9];
async function metti(played, w) {
  return page.evaluate(async ([PTS, played, w]) => {
    const C = window.__CPM_CAREER, p0 = C.snapshot();
    const lega = CLUBS.filter(x => !x.isU18 && x.lg === 'Liga Anatolica').map(x => ({ id: x.id, n: x.n, a: x.a, p: x.p, c: x.c, c2: x.c2, nat: x.nat, lg: x.lg }));
    const me = lega.find(x => x.id === 'ala'); const altri = lega.filter(x => x.id !== 'ala');
    const ord = [...altri.slice(0, 6), me, ...altri.slice(6)];
    const k = played / 18;
    const st = ord.map((x, i) => ({ ...x, pts: Math.round(PTS[i] * k), played, wins: 0, draws: 0, losses: 0, gf: 20, ga: 20, gd: 18 - 2 * i }));
    const so = generateSeasonObjectives({ ...p0, club: me });
    C.patch({ club: me, seasonObjectives: so, standings: st, clubPrestigeShifts: {}, week: w, clubProjSeen: null }); await new Promise(r => setTimeout(r, 400));
    return { N: st.length, target: (so.find(o => o.type === 'standing') || {}).target, pts: st.map(x => x.pts) };
  }, [PTS, played, w]);
}
async function testata() { await page.evaluate(() => window.__CPM_CAREER.goTab('standings')); await sleep(700);
  return page.evaluate(() => (document.querySelector('[data-cpm="vetta-v2"]') || {}).textContent || null); }
async function club() { await page.evaluate(() => window.__CPM_CAREER.goTab('club')); await sleep(700);
  return page.evaluate(() => { const q = s => document.querySelector(s); const pos = q('[data-cpm="posizione337"]');
    return { am: (q('[data-cpm="ambizione337"]') || {}).textContent || null, esito: pos ? pos.getAttribute('data-esito337') : null, riga: (q('[data-cpm="riga337"]') || {}).textContent || null }; }); }
async function home() { await page.evaluate(() => window.__CPM_CAREER.goTab('dashboard')); await sleep(700);
  await page.evaluate(() => { for (const b of document.querySelectorAll('button[aria-expanded="false"]')) if (/obiettivi della stagione|progetto del club/i.test(b.innerText || '')) b.click(); }); await sleep(500);
  return page.evaluate(() => ({ obj: [...document.querySelectorAll('[data-obj374]')].map(e => e.getAttribute('data-obj374') + '|' + norm0(e.textContent)),
    am: (document.querySelector('[data-cpm="home-ambizione337"]') || {}).textContent || null,
    prog: (() => { const b = [...document.querySelectorAll('button[aria-expanded]')].find(b => /progetto del club/i.test(b.innerText || '')); return b ? (b.parentElement.innerText || '') : null; })() }));
}
await page.addInitScript(() => {}); await page.evaluate(() => { window.norm0 = s => String(s || '').replace(/\s+/g, ' ').trim(); });

/* A — colori della tabella per ogni prima divisione */
{ const regola = lg => [['Lega A'], ['Premier Division'], ['Deutsche Liga'], ['Ligue Nationale'], ['Liga Ibérica']].some(([u]) => u === lg) ? 7 : 4;/* [PO-763] senza serie B: 4 posti (1-2 CL, 3 EL, 4 Conf) */
  await metti(18, 21); await page.evaluate(() => window.__CPM_CAREER.goTab('standings')); await sleep(700);
  const leghe = await page.evaluate(() => { const sec = LEAGUE_PAIRS.map(x => x[1]); return [...new Set(CLUBS.filter(c => !c.isU18).map(c => c.lg))].filter(l => !sec.includes(l) && !/^Primavera/i.test(l)); });
  for (const lg of leghe) {
    await page.selectOption('[data-cpm="lega23"]', lg); await sleep(500);
    const m = await page.evaluate(() => { const z = [...document.querySelectorAll('[data-zona480]')].map(e => e.getAttribute('data-zona480'));
      const card = document.querySelector('[data-cpm="lega23"]').closest('div').parentElement; const leg = card ? card.innerText : '';
      return { eu: z.filter(x => ['champ', 'cl', 'el', 'conf'].includes(x)).length, n: z.length, el: /EL \(5-6\)/.test(leg), conf: /Conf\. \(7\)/.test(leg),
        api: window.__CPM_EU530 ? null : 'manca' }; });
    const api = await page.evaluate(lg => window.__CPM_EU530 ? window.__CPM_EU530.postiEuropa530(lg) : null, lg);
    const att = Math.min(regola(lg), m.n); visti.A++;
    const e = [];
    if (m.eu !== att) e.push(`${m.eu} righe europee colorate, il rollover ne premia ${att}`);
    if (api !== null && api !== regola(lg)) e.push(`postiEuropa530 ${api} ≠ regola ${regola(lg)}`);
    if (att < 5 && (m.el || m.conf)) e.push('legenda con EL (5-6)/Conf (7) che in questa lega non esistono');
    if (e.length) no('A', `${lg}: ${e.join(' · ')}`);
    console.log(`A ${lg}: ${m.eu}/${m.n} colorate (attese ${att})${m.el ? ' · legenda EL' : ''}${m.conf ? ' · legenda Conf' : ''}`);
  }
  await page.selectOption('[data-cpm="lega23"]', 'Liga Anatolica'); }

/* B — il caso della foto */
{ const s = await metti(18, 21); const t = s.target; const att = '+' + (s.pts[6] - s.pts[t]) + " sull'obiettivo";
  const te = norm(await testata()), cl = await club(), hm = await home(); visti.B++;
  console.log(`B FC Alanya 7° ${s.pts[6]} pt, obiettivo primi ${t}: testata «${te}» · Club «${norm(cl.am)}» · Home «${norm(hm.am)}»`);
  const e = [];
  if (te !== att) e.push(`testata «${te}» ≠ «${att}»`);
  if (/zona Europa/i.test(te)) e.push('la testata parla di zona Europa');
  if (norm(cl.am) !== '🎯 Finire nei primi ' + t) e.push(`ambizione Club «${norm(cl.am)}»`);
  if (!/Finire nei primi/.test(hm.am || '')) e.push(`ambizione Home «${norm(hm.am)}»`);
  if (cl.esito !== 'si') e.push(`«Adesso» ${cl.esito} con 7° e primi ${t}`);
  if (e.length) no('B', e.join(' · ')); }

/* C — 1 e 7 giornate: niente confronto; 8: confronto */
for (const [g, w, maturo] of [[1, 2, false], [7, 10, false], [8, 11, true]]) {
  const s = await metti(g, w); const te = norm(await testata()), cl = await club(), hm = await home(); visti.C++;
  const os = hm.obj.find(x => /Finisci nei primi/.test(x)) || ''; const k = os.split('|')[0];
  const posto = hm.prog ? /\d+° posto/.test(hm.prog) : null;
  console.log(`C ${g} giornate: testata «${te}» · Adesso ${cl.esito} · obiettivo Home ${k || '—'} · progetto ${hm.prog === null ? 'non mostrato' : posto ? 'cita il posto' : 'senza posto'}`);
  const e = [];
  if (!maturo) {
    if (!/dalla vetta|sulla seconda|In vetta/i.test(te)) e.push(`testata «${te}» invece della distanza dalla vetta`);
    if (cl.esito !== 'presto') e.push(`«Adesso» ${cl.esito}`);
    if (cl.riga) e.push(`riga sotto «Adesso» «${norm(cl.riga)}»`);
    if (k === 'in_linea' || k === 'sotto') e.push(`obiettivo Home «${k}»`);
    if (!k) e.push('obiettivo di classifica in Home non trovato (non giudicato)');
    if (posto) e.push('il progetto del club cita il posto');
  } else {
    if (!/obiettivo/.test(te)) e.push(`testata «${te}» senza confronto con l'obiettivo`);
    if (cl.esito !== 'si' && cl.esito !== 'no') e.push(`«Adesso» ${cl.esito}`);
    if (k !== 'in_linea' && k !== 'sotto') e.push(`obiettivo Home «${k}»`);
  }
  if (e.length) no('C', `${g} giornate: ${e.join(' · ')}`);
}
if (err.length) no('X', `${err.length} errori di pagina (${err[0]})`);
await ctx.close(); await browser.close(); srv.close();
for (const k of Object.keys(visti)) if (!visti[k]) no(k, 'mai giudicato');
console.log(''); difetti.forEach(d => console.log('  · ' + d));
if (ROSSO) {
  const manca = ['A', 'B', 'C'].filter(k => !difetti.some(d => d.startsWith(`[${k}]`) && !/non giudicato|mai giudicato/.test(d)));
  const cieco = difetti.filter(d => /non giudicato|mai giudicato|errori di pagina/.test(d));
  const ok = !manca.length && !cieco.length;
  console.log(ok ? `✅ europa-530 ROSSO come atteso: con __CPM_NO_G530 tornano A, B e C (${difetti.length} rilievi)` : `❌ europa-530: il rosso non riproduce ${manca.join(', ') || '—'}${cieco.length ? ' · misure cieche: ' + cieco.length : ''}`);
  process.exit(ok ? 0 : 1);
}
const verde = difetti.length === 0;
console.log(verde ? '✅ europa-530 verde: zona Europa colorata come il rollover in ogni prima divisione, testata sull\'obiettivo del club, nessun confronto prima dell\'8ª giornata' : '❌ europa-530');
process.exit(verde ? 0 : 1);
