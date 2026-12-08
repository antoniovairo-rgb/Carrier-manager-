#!/usr/bin/env node
/* [giro 759 · PO-919/PO-904] GUARDIANO «GLI ACQUISTI DELL'UFFICIO SONO UN TRAGUARDO DI CARRIERA» — non-gate, carriera/Ufficio.
 * Scelte PO 08/12: beni a livelli + beni nuovi, prezzi fissi in euro, ultimo acquisto verso i 31-32 anni per il giocatore medio.
 * Ufficio vero → «Acquisti e investimenti», telefono 412x915:
 *   A catalogo (funzioni vere del gioco): >= 17 beni, totale >= 30 milioni, bene piu' caro >= 5 milioni, quattro linee a 3 livelli.
 *   B conto 20 milioni, nessun bene: >= 9 righe (4 linee + 5 beni nuovi), nessun livello 2/3 in vista, ogni linea dice «livello 1/3».
 *   C COMPRA della casa: conto −250 mila, la riga casa diventa «✓ TUO» e compare «Villa con giardino · livello 2/3»; COMPRA della villa
 *     compra davvero; un clic forzato sulla tenuta prima della villa non e' possibile (nessun tasto) e il patrimonio netto conta la villa.
 * Uso: node acquisti-759.mjs → verde. CPM_PROVA_ROSSO=1 → accende anche __CPM_NO_G759 (solo i quattro beni di prima) e pretende A e B rossi. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const ROSSO = !!process.env.CPM_PROVA_ROSSO;
const CLUB = { id: 'b04', n: 'FC Werkstadt', a: 'WRK', p: 74, c: '#dc2626', c2: '#111111', nat: '🇩🇪', lg: 'Deutsche Liga' };
const BASE = { name: 'Sim Livelli', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 2, week: 3, age: 20, ovr: 68, tutorialDone: true, club: CLUB, hasAgent: true,
  stats: { 'velocità': 68, tecnica: 68, fisico: 68, 'mentalità': 68, tiro: 69, passaggio: 68, dribbling: 68, posizionamento: 68 },
  form: 70, morale: 72, fatigue: 10, popularity: 20, coachTrust: 60, contract: { duration: 3, wage: 3808, expiresAtSeason: 5 }, bankBalance: 20000000, beni24: [], academy24: null };
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();

async function apri(rosso) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const err = []; page.on('pageerror', e => err.push(String(e.message).slice(0, 140)));
  await page.addInitScript(({ s, rosso }) => { window.__CPM_GLB = false; if (rosso) window.__CPM_NO_G759 = true; localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: s })); }, { s: BASE, rosso });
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
  const righe = [...document.querySelectorAll('[data-cpm^="bene24-"][data-own]')].map(r => ({ k: r.getAttribute('data-cpm').slice(7), own: r.getAttribute('data-own') === '1',
    liv: (r.querySelector('[data-cpm="bene759-livello"]') || {}).textContent || '', btn: !!r.querySelector('button[data-cpm^="bene24-compra-"]') }));
  const P = window.__CPM_CAREER.snapshot(), C = (typeof beniCatalogo759 === 'function') ? beniCatalogo759() : BENI24;
  const linee = ['casa', 'auto', 'barca', 'fondazione'].map(l => C.filter(d => d.k === l || d.base === l).length);
  return { righe, n: C.length, tot: C.reduce((a, d) => a + d.c, 0), max: Math.max(...C.map(d => d.c)), linee, bank: P.bankBalance, beni: P.beni24 || [], netto: patrimonioNetto24(P) }; });
async function giro(rosso) {
  const o = { A: [], B: [], C: [] };
  const { page, ctx, err } = await apri(rosso);
  let r = await leggi(page); console.log('  A ' + JSON.stringify({ n: r.n, tot: r.tot, max: r.max, linee: r.linee }));
  if (r.n < 17) o.A.push('A: catalogo di ' + r.n + ' beni (< 17)');
  if (r.tot < 30000000) o.A.push('A: catalogo da ' + r.tot + ' (< 30 mln)');
  if (r.max < 5000000) o.A.push('A: bene piu\' caro ' + r.max + ' (< 5 mln)');
  if (r.linee.some(x => x !== 3)) o.A.push('A: linee non a 3 livelli ' + JSON.stringify(r.linee));
  console.log('  B ' + JSON.stringify(r.righe));
  if (r.righe.length < 9) o.B.push('B: ' + r.righe.length + ' righe (< 9)');
  if (r.righe.some(x => /\d$/.test(x.k))) o.B.push('B: livello 2/3 in vista senza il livello prima');
  for (const l of ['casa', 'auto', 'barca', 'fondazione']) { const x = r.righe.find(y => y.k === l); if (!x || !/livello 1\/3/.test(x.liv)) o.B.push('B: ' + l + ' senza «livello 1/3»'); }
  await page.click('[data-cpm="bene24-compra-casa"]').catch(e => o.C.push('C: clic COMPRA casa: ' + String(e.message).slice(0, 80))); await sleep(700);
  r = await leggi(page); const casa = r.righe.find(x => x.k === 'casa'), villa = r.righe.find(x => x.k === 'casa2');
  if (r.bank !== 20000000 - 250000 || !casa || !casa.own) o.C.push('C: casa non comprata ' + JSON.stringify({ bank: r.bank, beni: r.beni }));
  if (!villa || villa.own || !/livello 2\/3/.test(villa.liv) || !villa.btn) o.C.push('C: dopo la casa non compare la villa a livello 2/3 ' + JSON.stringify(villa));
  if (await page.$('[data-cpm="bene24-compra-casa3"]')) o.C.push('C: tasto della tenuta prima della villa');
  await page.click('[data-cpm="bene24-compra-casa2"]').catch(e => o.C.push('C: clic COMPRA villa: ' + String(e.message).slice(0, 80))); await sleep(700);
  r = await leggi(page); console.log('  C ' + JSON.stringify({ bank: r.bank, beni: r.beni, netto: r.netto, righe: r.righe.filter(x => x.k.startsWith('casa')) }));
  if (r.beni.indexOf('casa2') < 0 || r.bank !== 20000000 - 250000 - 1200000) o.C.push('C: villa non comprata ' + JSON.stringify({ bank: r.bank, beni: r.beni }));
  if (r.righe.find(x => x.k === 'casa')) o.C.push('C: la casa resta in vista accanto alla villa');
  if (r.netto !== r.bank + Math.round((250000 + 1200000) * 0.5)) o.C.push('C: patrimonio netto ' + r.netto + ' non conta la villa');
  if (err.length) o.C.push('errori di pagina: ' + err.slice(0, 2).join(' | '));
  await ctx.close(); return o;
}
let ok = true;
const v = await giro(false); const vr = [...v.A, ...v.B, ...v.C]; vr.forEach(x => console.log('  ✗ ' + x));
console.log(vr.length ? 'VERDE FALLITO' : 'VERDE OK: catalogo a livelli da oltre 30 milioni, livelli comprati in ordine'); if (vr.length) ok = false;
if (ROSSO) { const rr = await giro(true); [...rr.A, ...rr.B].slice(0, 4).forEach(x => console.log('  (rosso) ' + x));
  const rok = rr.A.length > 0 && rr.B.length > 0; console.log(rok ? 'ROSSO ATTESO OK: con __CPM_NO_G759 tornano i quattro beni (A e B cadono)' : 'ROSSO NON RIUSCITO'); if (!rok) ok = false; }
await browser.close(); srv.close(); process.exit(ok ? 0 : 1);
