#!/usr/bin/env node
/* [giro 528 · PO-721] GUARDIANO «SENZA SOLDI I TASTI DI ACQUISTO SONO SPENTI» — non-gate, carriera/Ufficio.
 * Ufficio vero → «Acquisti e investimenti», telefono 412x915:
 *   A conto 20 mila: i quattro COMPRA dei beni e FONDA dell'accademia sono `disabled`, ognuno con la riga «Servono € … in più sul conto»;
 *     un clic forzato (dispatchEvent) non toglie un euro dal conto e non compra nulla.
 *   B lo stesso giocatore arriva a 5 mln (patch del conto, nessun ricaricamento): tutti riaccesi, nessuna riga «Servono»;
 *     COMPRA della casa compra davvero (conto −costo, bene registrato, il tasto diventa «✓ TUO").
 *   C a meta' strada (conto 200 mila): accesi solo i beni che costano <= 200 mila, spenti gli altri (confronto per riga col prezzo).
 * Uso: node acquisti-528.mjs → verde (uscita 0 se A+B+C). CPM_PROVA_ROSSO=1 → accende __CPM_NO_G528 (comportamento di prima) e pretende A e C rossi. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const ROSSO = !!process.env.CPM_PROVA_ROSSO;
const CLUB = { id: 'b04', n: 'FC Werkstadt', a: 'WRK', p: 74, c: '#dc2626', c2: '#111111', nat: '🇩🇪', lg: 'Deutsche Liga' };
const BASE = { name: 'Sim Acquisti', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 2, week: 3, age: 20, ovr: 68, tutorialDone: true, club: CLUB, hasAgent: true,
  stats: { 'velocità': 68, tecnica: 68, fisico: 68, 'mentalità': 68, tiro: 69, passaggio: 68, dribbling: 68, posizionamento: 68 },
  form: 70, morale: 72, fatigue: 10, popularity: 20, coachTrust: 60, contract: { duration: 3, wage: 3808, expiresAtSeason: 5 }, bankBalance: 20000, beni24: [], academy24: null };
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();

async function apri(rosso) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const err = []; page.on('pageerror', e => err.push(String(e.message).slice(0, 140)));
  await page.addInitScript(({ s, rosso }) => { window.__CPM_GLB = false; if (rosso) window.__CPM_NO_G528 = true; localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: s })); }, { s: BASE, rosso });
  for (let t = 0; t < 3; t++) { try { await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); break; } catch (e) { if (t === 2) throw e; } }
  await sleep(1200);
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(800);
  await page.evaluate(() => window.__CPM_CAREER.goTab('ufficio')); await sleep(900);
  await page.waitForSelector('[data-cpm="beni24"]', { timeout: 10000 }).catch(() => {});
  return { page, ctx, err };
}
const leggi = (page) => page.evaluate(() => {
  const righe = [...document.querySelectorAll('[data-cpm^="bene24-"][data-own]')].map(r => { const b = r.querySelector('button[data-cpm^="bene24-compra-"]');
    return { k: r.getAttribute('data-cpm').slice(7), own: r.getAttribute('data-own') === '1', btn: !!b, dis: b ? b.disabled : null, manca: !!r.querySelector('[data-cpm="manca528"]') }; });
  const ac = document.querySelector('[data-cpm="accademia24"]'), f = ac && ac.querySelector('[data-cpm="accademia24-fonda"]');
  const P = window.__CPM_CAREER.snapshot();
  return { righe, prezzi: Object.fromEntries(BENI24.map(d => [d.k, d.c])), fonda: f ? { dis: f.disabled, manca: !!ac.querySelector('[data-cpm="manca528"]') } : null,
    found: academyCost24(P).found, bank: P.bankBalance, beni: P.beni24 || [], acad: !!P.academy24 }; });
const forza = (page, sel) => page.evaluate((sel) => { const b = document.querySelector(sel); if (b) b.dispatchEvent(new MouseEvent('click', { bubbles: true })); return !!b; }, sel);

async function giro(rosso) {
  const o = { A: [], B: [], C: [] };
  const { page, ctx, err } = await apri(rosso);
  // A: conto 20 mila
  let r = await leggi(page); console.log('  A ' + JSON.stringify({ righe: r.righe, fonda: r.fonda, bank: r.bank }));
  if (r.righe.length < 4) o.A.push('A: righe dei beni ' + r.righe.length + ' invece di >= 4');
  for (const x of r.righe) { if (!x.btn) o.A.push('A: ' + x.k + ' senza tasto'); else { if (!x.dis) o.A.push('A: COMPRA ' + x.k + ' acceso con €' + r.bank + ' (costa ' + r.prezzi[x.k] + ')'); if (!x.manca) o.A.push('A: ' + x.k + ' senza la riga «Servono … in più»'); } }
  if (!r.fonda) o.A.push('A: manca FONDA dell\'accademia'); else { if (!r.fonda.dis) o.A.push('A: FONDA acceso con €' + r.bank); if (!r.fonda.manca) o.A.push('A: accademia senza la riga «Servono … in più»'); }
  for (const x of r.righe) await forza(page, `[data-cpm="bene24-compra-${x.k}"]`); await forza(page, '[data-cpm="accademia24-fonda"]'); await sleep(600);
  const r2 = await leggi(page); if (r2.bank !== 20000 || r2.beni.length || r2.acad) o.A.push('A: un clic forzato ha speso (' + JSON.stringify({ bank: r2.bank, beni: r2.beni, acad: r2.acad }) + ')');
  // C: conto 200 mila
  await page.evaluate(() => window.__CPM_CAREER.patch({ bankBalance: 200000 })); await sleep(700);
  r = await leggi(page); console.log('  C ' + JSON.stringify(r.righe.map(x => x.k + ':' + (x.dis ? 'spento' : 'acceso') + '/' + r.prezzi[x.k])) + ' fonda ' + JSON.stringify(r.fonda) + ' found ' + r.found);
  for (const x of r.righe) { const deve = r.prezzi[x.k] <= 200000; if (x.dis === deve) o.C.push('C: ' + x.k + ' (' + r.prezzi[x.k] + ') ' + (x.dis ? 'spento' : 'acceso') + ' con €200 mila'); if (x.manca === deve) o.C.push('C: ' + x.k + ' riga «Servono» sbagliata'); }
  if (r.fonda && r.fonda.dis !== (r.found > 200000)) o.C.push('C: FONDA ' + (r.fonda.dis ? 'spento' : 'acceso') + ' con costo ' + r.found);
  // B: conto 5 mln, si riaccende senza ricaricare
  await page.evaluate(() => window.__CPM_CAREER.patch({ bankBalance: 5000000 })); await sleep(700);
  r = await leggi(page); console.log('  B ' + JSON.stringify({ righe: r.righe, fonda: r.fonda }));
  for (const x of r.righe) { if (x.dis) o.B.push('B: COMPRA ' + x.k + ' ancora spento con 5 mln'); if (x.manca) o.B.push('B: riga «Servono» rimasta su ' + x.k); }
  if (!r.fonda || r.fonda.dis || r.fonda.manca) o.B.push('B: FONDA non riacceso ' + JSON.stringify(r.fonda));
  await page.click('[data-cpm="bene24-compra-casa"]').catch(e => o.B.push('B: clic su COMPRA casa: ' + String(e.message).slice(0, 80))); await sleep(700);
  const r3 = await leggi(page), casa = r3.righe.find(x => x.k === 'casa');
  if (r3.bank !== 5000000 - r.prezzi.casa || r3.beni.indexOf('casa') < 0 || !casa || !casa.own) o.B.push('B: acquisto della casa non riuscito ' + JSON.stringify({ bank: r3.bank, beni: r3.beni }));
  if (err.length) o.B.push('errori di pagina: ' + err.slice(0, 2).join(' | '));
  await ctx.close(); return o;
}
let ok = true;
const v = await giro(false); const vr = [...v.A, ...v.B, ...v.C]; vr.forEach(x => console.log('  ✗ ' + x));
console.log(vr.length ? 'VERDE FALLITO' : 'VERDE OK: senza soldi COMPRA/FONDA spenti col motivo, si riaccendono quando il conto basta'); if (vr.length) ok = false;
if (ROSSO) { const rr = await giro(true); rr.A.concat(rr.C).slice(0, 4).forEach(x => console.log('  (rosso) ' + x));
  const rok = rr.A.length > 0 && rr.C.length > 0; console.log(rok ? 'ROSSO ATTESO OK: con __CPM_NO_G528 i tasti tornano accesi senza soldi (A e C cadono)' : 'ROSSO NON RIUSCITO'); if (!rok) ok = false; }
await browser.close(); srv.close(); process.exit(ok ? 0 : 1);
