#!/usr/bin/env node
/* [giro 661 · PO-856 · Antonio 05/12 21:58 «Errore per la liga anatolica...»] GUARDIANO europa-661.
   Schermata di fine stagione (apriFine302): il riquadro «Qualificazioni europee» e la legenda della Classifica finale
   dicono la coppa che il rollover assegna (postiEuropa530 · coppaPerPosto763):
     Liga Anatolica (senza serie B): Champions 1-2 · Europa 3 · Conference 4 → 4 club elencati, l'8° (FC Alanya) no;
       legenda «CL (1-2)», «EL (3)», «Conf. (4)».
     Lega A (con serie B): Champions 1-4 · Europa 5-6 · Conference 7 → 7 club; legenda «CL (1-4)», «EL (5-6)», «Conf. (7)».
   «Non giudicato» = rosso. Rosso: __CPM_NO_G661 (CPM_ROSSO=1) = riquadro e legenda di prima (1-4/5-6/7 ovunque): l'Anatolica deve tornare rossa.
   CPM_FOTO=<prefisso> salva le foto del riquadro. Uso: node europa-661.mjs · CPM_ROSSO=1 node europa-661.mjs */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';

const ROSSO = process.env.CPM_ROSSO === '1'; const FOTO = process.env.CPM_FOTO || '';
const difetti = []; let visti = 0; const no = (k, m) => difetti.push(`[${k}] ${m}`);

const CLASSIFICA = ([lg, id, pos, giocate]) => {
  const lega = CLUBS.filter(x => !x.isU18 && x.lg === lg).map(x => ({ id: x.id, n: x.n, a: x.a, p: x.p, c: x.c, c2: x.c2, nat: x.nat, lg: x.lg }));
  const me = lega.find(x => x.id === id); const altri = lega.filter(x => x.id !== id); const ord = [...altri.slice(0, pos), me, ...altri.slice(pos)];
  return { me, st: ord.map((x, i) => ({ ...x, pts: 90 - 4 * i, played: giocate, wins: 25 - i, draws: 0, losses: i, gf: 60 - i, ga: 20, gd: 40 - i })) };
};

const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: FOTO ? 2 : 1 }); const page = await ctx.newPage(); await installCdnRoutes(page);
await page.addInitScript(([S, r]) => { window.__CPM_GLB = false; window.__CPM_FIS_APERTE = 1; if (r) window.__CPM_NO_G661 = 1; for (const k of Object.keys(S)) { try { localStorage.setItem(k, S[k]); } catch (e) {} }
  try { localStorage.removeItem('cpm-match-resume'); } catch (e) {} }, [save, ROSSO]);
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(900);
await page.evaluate(() => window.__CPM_CAREER.dismiss());

const CASI = [
  { lg: 'Liga Anatolica', id: 'ala', pos: 7, gruppi: { 'Champions Cup': [1, 2], 'Europa Cup': [3], 'Conference Cup': [4] }, leg: ['CL (1-2)', 'EL (3)', 'Conf. (4)'] },
  { lg: 'Lega A', id: null, pos: 7, gruppi: { 'Champions Cup': [1, 2, 3, 4], 'Europa Cup': [5, 6], 'Conference Cup': [7] }, leg: ['CL (1-4)', 'EL (5-6)', 'Conf. (7)'] },
];
for (const C of CASI) {
  const m = await page.evaluate(async ([lg, id0, pos, f]) => { const K = window.__CPM_CAREER;
    const id = id0 || CLUBS.find(x => !x.isU18 && x.lg === lg).id; const { me, st } = (new Function('return ' + f))()([lg, id, pos, 34]);
    K.patch({ club: me, standings: st, euro: null, retireAnnounced: null }); await new Promise(r => setTimeout(r, 1500));
    window.__CPM_CAREER.apriFine302('stagione'); await new Promise(r => setTimeout(r, 1500));
    const tit = [...document.querySelectorAll('div')].find(d => d.children.length === 0 && /Qualificazioni Europee/i.test(d.textContent));
    const card = tit ? tit.parentElement : null; if (card) card.setAttribute('data-sonda661', '1');
    const gruppi = {}; let cur = null;
    if (card) for (const d of card.children) { if (d === tit) continue; const lab = d.children[0]; if (!lab) continue;
      cur = lab.textContent.replace(/^[^A-Za-z]+/, '').trim(); if (!/Cup$/.test(cur)) continue; gruppi[cur] = [...d.children].slice(1).map(r => parseInt(r.textContent, 10)).filter(n => n > 0); }
    /* legenda: apre la fisarmonica della Classifica finale se chiusa */
    const btn = [...document.querySelectorAll('button,div')].reverse().find(e => /^\W*Classifica finale\W*$/i.test((e.innerText || '').trim()));
    if (btn && ![...document.querySelectorAll('span')].some(s => s.textContent.trim() === '🏆 Campione')) { btn.click(); await new Promise(r => setTimeout(r, 700)); }
    const span = [...document.querySelectorAll('span')].find(s => s.textContent.trim() === '🏆 Campione');
    const leg = span ? span.parentElement.innerText.replace(/\s+/g, ' ') : null;
    return { gruppi, leg, trovato: !!card }; }, [C.lg, C.id, C.pos, CLASSIFICA.toString()]);
  if (FOTO) { const el = await page.$('[data-sonda661]'); if (el) await el.screenshot({ path: `${FOTO}-${C.lg.replace(/\s+/g, '-')}.png` }); }
  console.log(`${C.lg} (club ${C.pos + 1}°): ${JSON.stringify(m.gruppi)} · legenda «${m.leg}»`);
  if (!m.trovato) { no(C.lg, 'riquadro «Qualificazioni europee» non trovato (non giudicato)'); continue; }
  if (m.leg == null) { no(C.lg, 'legenda della Classifica finale non trovata (non giudicato)'); continue; }
  visti++;
  const e = [];
  for (const [g, att] of Object.entries(C.gruppi)) { const v = m.gruppi[g] || []; if (v.join(',') !== att.join(',')) e.push(`${g}: ${v.join(',') || '—'} invece di ${att.join(',')}`); }
  for (const g of Object.keys(m.gruppi)) if (!C.gruppi[g]) e.push(`gruppo inatteso «${g}»`);
  for (const t of C.leg) if (!m.leg.includes(t)) e.push(`legenda senza «${t}»`);
  if (e.length) no(C.lg, e.join(' · '));
}
await browser.close(); srv.close();

const cieco = visti < CASI.length;
if (ROSSO) {
  const ok = difetti.some(d => d.startsWith('[Liga Anatolica]') && !/non giudicato/.test(d)) && !difetti.some(d => d.startsWith('[Lega A]')) && !cieco;
  for (const d of difetti) console.log('  · ' + d);
  console.log(ok ? `✅ europa-661 ROSSO come atteso: con __CPM_NO_G661 l'Anatolica torna a 1-4/5-6/7, la Lega A resta giusta` : `❌ europa-661: il rosso non riproduce il difetto${cieco ? ' (cieco)' : ''}`);
  process.exit(ok ? 0 : 1);
}
for (const d of difetti) console.log('  ' + d);
const ok = !difetti.length && !cieco;
console.log(ok ? '✅ europa-661 VERDE: riquadro e legenda di fine stagione dicono i posti europei del rollover' : `❌ europa-661: ${difetti.length} rilievi${cieco ? ' · cieco' : ''}`);
process.exit(ok ? 0 : 1);
