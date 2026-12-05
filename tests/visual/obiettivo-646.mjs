#!/usr/bin/env node
/* [giro 646 · PO-811] GUARDIANO: DOPO UN TRASFERIMENTO L'OBIETTIVO PERSONALE NON SI RIDUCE SUL BERSAGLIO DEL CLUB NUOVO
   E NON CONTA I GOL DELLA MAGLIA PRECEDENTE.
   Difetto (giro 634): prima del prestito «La prima stagione da pro: 12+ gol (7/12)»; subito dopo «✅ … 4+ gol — FATTO».
   Handler VERI (?cpmtest=1), salvataggio sintetico 'cpm-v3' (mai un salvataggio del PO): prima stagione da pro, settimana 30,
   obiettivo gol del club 14 (personale 12), 7 gol segnati. Offerta vera di generateTransferOffer accettata con acceptTransfer.
   Misure (persGoals VERI via __CPM_CAREER.persGoals646 + riquadro «Obiettivi personali» della Home):
     P  prima: bersaglio 12, conto 7, non fatto;
     D1 subito dopo la firma: conto 0 (solo la maglia nuova), NON fatto, etichetta «col nuovo club»,
        bersaglio = max(3, round(12 × quota che resta)) — cioe' derivato dal 12, non dal bersaglio gia' riscalato del club;
     D2 con 2 gol segnati col club nuovo: conto 2;
     H  Home dopo la firma: la riga dei gol senza ✅ ne' «FATTO».
   «Non giudicato» = rosso. ROSSO: CPM_ROSSO=1 arma window.__CPM_NO_G646: il guardiano DEVE uscire 1.
   Foto: out/obiettivo-646-{verde,rosso}-{prima,dopo}.png (solo il riquadro, niente nome del giocatore).
   Uso: node obiettivo-646.mjs   (npm run obiettivo-646 = verde + rosso) */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const ROSSO = process.env.CPM_ROSSO === '1';
const TAG = ROSSO ? 'rosso' : 'verde';
fs.mkdirSync(new URL('./out/', import.meta.url), { recursive: true });
const CLUB = { id: 'b04', n: 'FC Werkstadt', a: 'WRK', p: 70, c: '#dc2626', c2: '#111111', nat: '🇩🇪', lg: 'Deutsche Liga' };
const OBJ = [{ type: 'goals', target: 14, label: 'Segna 14 gol', bonus: { popularity: 10, value: 0.2 } }];
const W = 30;
const save = { phase: 'career', player: { name: 'Collaudo Obiettivo', nation: 'Italia', avatarId: 0, proStatus: 'pro', proSeason: 1, season: 1, week: W, age: 19, ovr: 72,
  tutorialDone: true, club: CLUB, coachTrust: 70, stats: { 'velocità': 72, tecnica: 71, fisico: 70, 'mentalità': 72, tiro: 74, passaggio: 71, dribbling: 73, posizionamento: 72 },
  form: 70, morale: 72, fatigue: 10, contract: { duration: 3, wage: 6000, expiresAtSeason: 4 }, matches: 20, totalMatches: 20, goals: 7, totalGoals: 7, assists: 2,
  matchHistory: [], bankBalance: 50000, sessionsThisWeek: 3, yellAccum: 0, seasonCards: { y: 0, r: 0 }, popularity: 40, value: 6, history: [], seasonObjectives: OBJ } };

const ko = [];
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 }); const page = await ctx.newPage(); await installCdnRoutes(page);
const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
await page.addInitScript(({ s, r }) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G646 = 1; localStorage.setItem('cpm-v3', JSON.stringify(s)); }, { s: save, r: ROSSO });
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 60000 }); await sleep(1200);
try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(600);
for (let i = 0; i < 12; i++) { const n = await page.evaluate(() => (window.__CPM_CAREER.openingPending() || []).length); if (!n) break; await page.evaluate(() => window.__CPM_CAREER.resolveOpening()); await sleep(300); }
/* la migration puo' rigenerare gli obiettivi: si rimettono quelli del caso */
await page.evaluate((o) => window.__CPM_CAREER.patch({ seasonObjectives: o, goals: 7, history: [], seasonCarry: null, persBase646: null }), OBJ); await sleep(600);

const pg = () => page.evaluate(() => { const g = window.__CPM_CAREER.persGoals646(); return Array.isArray(g) ? g.find(x => x.k === 'gol') : g; });
async function foto(nome) {
  await page.evaluate(() => window.__CPM_CAREER.goTab('dashboard')); await sleep(900);
  /* la riga dei gol: il div foglia «🏹|✅ <etichetta>»; il riquadro e' l'antenato piu' vicino col titolo «Obiettivi personali» */
  const h = await page.evaluateHandle(() => { const L = [...document.querySelectorAll('div')].find(d => /^(🏹|✅) .*gol/.test((d.textContent || '').trim()) && !d.querySelector('div'));
    if (!L) return null; let c = L; while (c && !/Obiettivi personali/i.test(c.textContent || '')) c = c.parentElement;
    if (c) { let u = c; while (u.parentElement && (u.parentElement.textContent || '').length < (c.textContent || '').length + 40) u = u.parentElement; c = u; }
    window.__riga646 = (L.parentElement.textContent || '').replace(/\s+/g, ' ').trim(); return c; });
  const el = h.asElement(); if (!el) return null;
  try { await el.scrollIntoViewIfNeeded(); await sleep(300); await el.screenshot({ path: new URL(`./out/obiettivo-646-${TAG}-${nome}.png`, import.meta.url).pathname }); } catch (e) { console.log('foto', e.message); }
  return page.evaluate(() => window.__riga646);
}
const P = await pg(); const HP = await foto('prima');
console.log('P', JSON.stringify(P), '| Home:', HP);
if (!P || typeof P !== 'object') ko.push(`P: obiettivi personali non leggibili (${P})`);
else if (!(P.target === 12 && P.cur === 7 && !P.done)) ko.push(`P: atteso 7/12 non fatto, letto ${P.cur}/${P.target} done=${P.done}`);

let acc = null, arrivo = null;
for (let t = 0; t < 3; t++) {/* si attende l'evento (club cambiato), mai un tempo fisso */
  await page.evaluate(() => { const C = window.__CPM_CAREER; const o = generateTransferOffer(C.snapshot()); o.type = 'trasferimento'; o.minutaggio = 70; C.setOffer(o); }); await sleep(1200);
  acc = await page.evaluate(() => window.__CPM_CAREER.acceptOffer());
  try { await page.waitForFunction((id) => { const p = window.__CPM_CAREER.snapshot(); return p.club && p.club.id !== id; }, CLUB.id, { timeout: 8000 }); break; } catch (e) {}
}
await sleep(900);
arrivo = await page.evaluate(() => { const p = window.__CPM_CAREER.snapshot(); return { club: p.club && p.club.id, w: p.week, goals: p.goals, obj: (p.seasonObjectives || []).find(o => o.type === 'goals') || null, pb: p.persBase646 || null }; });
console.log('arrivo', JSON.stringify(arrivo));
if (acc !== true || !arrivo.club || arrivo.club === CLUB.id) ko.push(`il trasferimento non e' avvenuto (${acc}, club ${arrivo && arrivo.club}) — non giudicato`);
else {
  const D1 = await pg(); const HD = await foto('dopo');
  const atteso = Math.max(3, Math.round(12 * Math.min(1, Math.max(0.2, (38 - arrivo.w) / 38))));
  console.log('D1', JSON.stringify(D1), '| atteso bersaglio', atteso, '| Home:', HD);
  if (!D1 || typeof D1 !== 'object') ko.push(`D1: obiettivi personali non leggibili (${D1})`);
  else {
    if (D1.done) ko.push(`D1: obiettivo «fatto» il giorno della firma (${D1.cur}/${D1.target}, «${D1.label}»)`);
    if (D1.cur !== 0) ko.push(`D1: il conto prende i gol della maglia precedente (${D1.cur}, attesi 0)`);
    if (D1.target !== atteso) ko.push(`D1: bersaglio ${D1.target}, atteso ${atteso} (12 × quota che resta)`);
    if (!/col nuovo club/.test(D1.label || '')) ko.push(`D1: etichetta senza «col nuovo club» («${D1.label}»)`);
  }
  if (HD == null) ko.push('H: riquadro «Obiettivi personali» non trovato sulla Home — non giudicato');
  else if (/✅|FATTO/.test(HD)) ko.push(`H: la Home mostra la riga dei gol come fatta («${HD}»)`);
  await page.evaluate(() => { const p = window.__CPM_CAREER.snapshot(); window.__CPM_CAREER.patch({ goals: (p.goals || 0) + 2, totalGoals: (p.totalGoals || 0) + 2 }); }); await sleep(600);
  const D2 = await pg(); console.log('D2', JSON.stringify(D2));
  if (!D2 || D2.cur !== 2) ko.push(`D2: con 2 gol col club nuovo il conto e' ${D2 && D2.cur} (attesi 2)`);
}
if (errs.length) ko.push(`errori di pagina: ${errs.slice(0, 3).join(' | ')}`);
await ctx.close(); await b.close(); srv.close();
console.log(`\nBRACCIO ${TAG.toUpperCase()} — ${ko.length ? 'difetti:\n  - ' + ko.join('\n  - ') : 'nessun difetto'}`);
if (ROSSO) { if (ko.length) { console.log('✅ ROSSO come atteso: senza la regola il difetto torna.'); process.exit(0); } console.log('❌ il rosso NON vede il difetto: guardiano cieco.'); process.exit(1); }
console.log(ko.length ? '❌ ROSSO' : '✅ VERDE'); process.exit(ko.length ? 1 : 0);
