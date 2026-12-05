#!/usr/bin/env node
/* Giro esplorativo bug (solo misura): carriera pro a 412x915, ogni scheda fotografata e testo raccolto. */
import fs from 'node:fs'; import path from 'node:path';
import { startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { apri, entraCarriera, fotoPagina } from './giro195-schermate.mjs';
const OUT = process.env.CPM_OUT || '/tmp/giro/shots'; fs.mkdirSync(OUT, { recursive: true });
const SAVEF = process.env.CPM_SAVE || 'save-c177-s5w20.json';
const DUMP = JSON.parse(fs.readFileSync(new URL('./fixtures/' + SAVEF, import.meta.url)));
const LS = DUMP['cpm-v3'] ? DUMP : { 'cpm-v3': JSON.stringify(DUMP) };
if (process.env.CPM_MINI) { const save = { phase: 'career', player: { name: 'Marco Bianchi', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 2, week: 1, age: 20, ovr: 70, tutorialDone: true,
    club: { id: 'b04', n: 'FC Werkstadt', a: 'WRK', p: 74, c: '#dc2626', c2: '#111111', nat: '🇩🇪', lg: 'Deutsche Liga' },
    stats: { 'velocità': 70, tecnica: 69, fisico: 68, 'mentalità': 70, tiro: 72, passaggio: 69, dribbling: 71, posizionamento: 70 },
    form: 70, morale: 72, fatigue: 10, contract: { duration: 3, wage: 6000, expiresAtSeason: 5 } } };
  for (const k of Object.keys(LS)) delete LS[k]; LS['cpm-v3'] = JSON.stringify(save); }
const SCHEDE = (process.env.CPM_SCHEDE || 'dashboard,standings,calendar,coppe,club,profile,nazionale,agente,ufficio').split(',');
const STEPS = +(process.env.CPM_STEPS || 0);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const { ctx, page, errs } = await apri(b, 412, 915, { ls: LS });
const cons = []; page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') cons.push(m.type() + ': ' + m.text().slice(0, 200)); });
await entraCarriera(page, port);
const txt = {};
async function giro(tag) {
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss && window.__CPM_CAREER.dismiss()); } catch (e) {}
  for (const t of SCHEDE) {
    await page.evaluate(x => window.__CPM_CAREER.goTab(x), t); await sleep(900);
    txt[tag + '-' + t] = await page.evaluate(() => document.body.innerText);
    await fotoPagina(page, path.join(OUT, tag + '-' + t), +(process.env.CPM_PEZZI || 6));
  }
}
await giro('a');
for (let i = 0; i < STEPS; i++) {
  const r = await page.evaluate(() => { try { const C = window.__CPM_CAREER; const x = C.step(); C.dismiss(); return x; } catch (e) { return 'err ' + e.message; } }); await sleep(700);
  if (i % 5 === 0) console.log('step', i, JSON.stringify(r).slice(0, 120), JSON.stringify(await page.evaluate(() => { const g = window.__CPM_CAREER.get(); return [g.season, g.week]; })));
}
if (STEPS) await giro('b');
if (process.env.CPM_SAGA) {
  await page.evaluate(() => window.__CPM_CAREER.goTab('dashboard')); await sleep(800);
  const clk = async (re) => { const h = await page.evaluateHandle((src) => { const r = new RegExp(src, 'i'); const els = [...document.querySelectorAll('button,[role=button],div,span')].filter(e => r.test((e.innerText || '').trim()) && e.getBoundingClientRect().width > 0); const k = Object.keys; const cl = els.filter(e => { const rk = k(e).find(x => x.startsWith('__reactProps$')); return e.tagName === 'BUTTON' || (rk && e[rk].onClick); }); cl.sort((a, b) => a.innerText.length - b.innerText.length); return cl[0] || null; }, re.source); const el = h.asElement(); if (!el) return false; await el.evaluate(e => e.click()); await sleep(1500); return true; };
  await page.evaluate(() => { try { window.__CPM_CAREER.chiudi163(); } catch (e) {} }); await sleep(800);
  console.log('ascolta', await clk(/Ascolta l.offerta/));
  txt.saga1 = await page.evaluate(() => document.body.innerText); await page.screenshot({ path: path.join(OUT, 'saga-1.png') });
  console.log('accetta', await clk(/^(✅ )?Accett|Firm/));
  await sleep(1500); txt.saga2 = await page.evaluate(() => document.body.innerText); await page.screenshot({ path: path.join(OUT, 'saga-2.png') });
  console.log('club dopo', JSON.stringify(await page.evaluate(() => { const s = window.__CPM_CAREER.snapshot(); return [s.club && s.club.n, s.week, s.loan]; })));
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await giro('c');
}
if (process.env.CPM_OFFERTA) { await page.evaluate(() => window.__CPM_CAREER.goTab('dashboard')); await page.evaluate(() => window.__CPM_CAREER.forceOffer()); await sleep(1200); txt.offerta = await page.evaluate(() => document.body.innerText); await fotoPagina(page, path.join(OUT, 'offerta'), 4); }
fs.writeFileSync(path.join(OUT, 'testi.json'), JSON.stringify(txt, null, 1));
fs.writeFileSync(path.join(OUT, 'snapshot.json'), JSON.stringify(await page.evaluate(() => window.__CPM_CAREER.snapshot()), null, 1));
console.log('pageerror', errs.length, errs.slice(0, 5)); console.log('console', cons.length, cons.slice(0, 15));
await b.close(); srv.close();
