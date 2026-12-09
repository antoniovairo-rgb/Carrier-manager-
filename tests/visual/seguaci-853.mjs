#!/usr/bin/env node
/* [giro 853 · PO-956] GUARDIANO «I TUOI SEGUACI SUI SOCIAL» (pezzo 1) — non-gate, carriera/profilo, telefono 412x915.
 *   A il profilo mostra il contatore (popolarita' 20 → 12,3 mila) e il riquadro [data-cpm="social853"].
 *   B partite VERE: tre passi del gioco (step: vivi + simula) → il contatore si muove e social.visti segue matchHistory.
 *   C partita importante (2 gol, voto 8) → post da scrivere + avviso; «Polemico» → piu' seguaci, fiducia mister −4,
 *     spogliatoio −4, tre commenti di tifosi in vista; il post sparisce dalla lista dei post da scrivere.
 *   D seconda partita importante → «Umile» → valore +0,05, spogliatoio +1, guadagno minore del polemico a parita' di partita.
 *   E evento (popolarita' +10) e trasferimento (club con prestigio piu' alto) → il contatore sale entrambe le volte.
 *   F idempotenza: un ri-render senza cambi non muove il contatore.
 * Uso: node seguaci-853.mjs → verde. CPM_PROVA_ROSSO=1 → accende anche __CPM_NO_G853 e pretende A e C rossi. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const ROSSO = !!process.env.CPM_PROVA_ROSSO;
const FOTO = process.env.CPM_FOTO853 || '';
const CLUB = { id: 'b04', n: 'FC Werkstadt', a: 'WRK', p: 70, c: '#dc2626', c2: '#111111', nat: '🇩🇪', lg: 'Deutsche Liga' };
const CLUB2 = { id: 'b01', n: 'Sportverein Hochberg', a: 'HOC', p: 88, c: '#1d4ed8', c2: '#ffffff', nat: '🇩🇪', lg: 'Deutsche Liga' };
const BASE = { name: 'Sim Seguaci', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 2, week: 3, age: 21, ovr: 70, tutorialDone: true, club: CLUB,
  stats: { 'velocità': 70, tecnica: 70, fisico: 70, 'mentalità': 70, tiro: 70, passaggio: 70, dribbling: 70, posizionamento: 70 },
  form: 70, morale: 70, fatigue: 10, popularity: 20, coachTrust: 60, teamChemistry: 60, value: 2, contract: { duration: 3, wage: 3808, expiresAtSeason: 5 } };
const PARTITA = (wk, opp) => ({ season: 2, week: wk, opponent: opp, oppAbbr: 'AVV', homeScore: 3, awayScore: 1, goals: 2, assists: 0, rating: 8, won: true, drew: false });
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();

async function apri(rosso) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const err = []; page.on('pageerror', e => err.push(String(e.message).slice(0, 140)));
  await page.addInitScript(({ s, rosso }) => { window.__CPM_GLB = false; if (rosso) window.__CPM_NO_G853 = true; localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: s })); }, { s: BASE, rosso });
  for (let t = 0; t < 3; t++) { try { await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); break; } catch (e) { if (t === 2) throw e; } }
  await sleep(1200);
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(800);
  return { page, ctx, err };
}
const snap = (page) => page.evaluate(() => { const P = window.__CPM_CAREER.snapshot(); return { s: P.social || null, mh: (P.matchHistory || []).length, ct: P.coachTrust, tc: P.teamChemistry, val: P.value, wk: P.week, pop: P.popularity }; });
const profilo = async (page) => { await page.evaluate(() => window.__CPM_CAREER.goTab('profile')); await sleep(700); };
const dom = (page) => page.evaluate(() => ({ sez: !!document.querySelector('[data-cpm="social853"]'), num: (document.querySelector('[data-cpm="seguaci853"]') || {}).textContent || '',
  aperto: !!document.querySelector('[data-cpm="post-aperto853"]'), ult: (document.querySelector('[data-cpm="ultimo-post853"]') || {}).innerText || '',
  comm: [...document.querySelectorAll('[data-cpm="ultimo-post853"] b')].length }));
const patch = (page, o) => page.evaluate(o => window.__CPM_CAREER.patch(o), o);

async function giro(rosso) {
  const o = { A: [], B: [], C: [], D: [], E: [], F: [] };
  const { page, ctx, err } = await apri(rosso);
  await profilo(page);
  let d = await dom(page), p = await snap(page); console.log('  A ' + JSON.stringify({ d, n: p.s && p.s.n }));
  if (!d.sez || !/12,3 mila/.test(d.num)) o.A.push('A: contatore assente o diverso da 12,3 mila: ' + JSON.stringify(d.num));
  // B: tre passi veri del gioco
  const n0 = p.s ? p.s.n : null; const passi = [];
  for (let i = 0; i < 4; i++) { passi.push(await page.evaluate(() => window.__CPM_CAREER.step())); await sleep(900);
    try { await page.keyboard.press('Escape'); } catch (e) {} }
  p = await snap(page); console.log('  B ' + JSON.stringify({ passi, n0, n: p.s && p.s.n, visti: p.s && p.s.visti, mh: p.mh, wk: p.wk }));
  if (!p.s || p.s.visti !== p.mh) o.B.push('B: social.visti non segue matchHistory ' + JSON.stringify({ visti: p.s && p.s.visti, mh: p.mh }));
  if (p.mh > 0 && (!p.s || p.s.n === n0)) o.B.push('B: partite giocate ma contatore fermo');
  // C: partita importante + polemico
  p = await snap(page);
  const wkC = p.wk;
  await patch(page, { matchHistory: [...(await page.evaluate(() => window.__CPM_CAREER.snapshot().matchHistory || [])), PARTITA(wkC, 'Rivali Uniti')] }); await sleep(900);
  await profilo(page); d = await dom(page); const pc = await snap(page);
  if (!d.aperto) o.C.push('C: nessun post da scrivere dopo la partita importante');
  if (FOTO && !rosso) await page.locator('[data-cpm="social853"]').screenshot({ path: FOTO + '-prima.png' }).catch(() => {});
  await page.click('[data-tono853="polemico"]').catch(e => o.C.push('C: clic Polemico: ' + String(e.message).slice(0, 80))); await sleep(800);
  d = await dom(page); const pp = await snap(page); const post = pp.s && pp.s.post && pp.s.post[0];
  console.log('  C ' + JSON.stringify({ prima: { n: pc.s && pc.s.n, ct: pc.ct, tc: pc.tc }, dopo: { n: pp.s && pp.s.n, ct: pp.ct, tc: pp.tc }, comm: d.comm, aperto: d.aperto, post: post && post.txt }));
  if (!post || post.tono !== 'polemico') o.C.push('C: post polemico non pubblicato');
  else {
    if (!(pp.s.n > pc.s.n)) o.C.push('C: il polemico non porta seguaci');
    if (pp.ct !== pc.ct - 4 || pp.tc !== pc.tc - 4) o.C.push('C: fiducia/spogliatoio non −4 ' + JSON.stringify({ ct: [pc.ct, pp.ct], tc: [pc.tc, pp.tc] }));
    if (d.comm !== 3) o.C.push('C: commenti in vista ' + d.comm + ' (attesi 3)');
    if (d.aperto) o.C.push('C: il post resta da scrivere dopo la pubblicazione');
  }
  if (FOTO && !rosso) await page.locator('[data-cpm="social853"]').screenshot({ path: FOTO + '-dopo.png' }).catch(() => {});
  const dPol = post ? post.d : 0;
  // D: umile sulla stessa partita (stessa settimana, stesso numero di seguaci di partenza non garantito: confronto in proporzione)
  await patch(page, { matchHistory: [...(await page.evaluate(() => window.__CPM_CAREER.snapshot().matchHistory || [])), PARTITA(wkC, 'Altri Rivali')] }); await sleep(900);
  await profilo(page); const pu0 = await snap(page);
  await page.click('[data-tono853="umile"]').catch(e => o.D.push('D: clic Umile: ' + String(e.message).slice(0, 80))); await sleep(800);
  const pu = await snap(page); const postU = pu.s && pu.s.post && pu.s.post[0];
  console.log('  D ' + JSON.stringify({ val: [pu0.val, pu.val], tc: [pu0.tc, pu.tc], dU: postU && postU.d, dPol, nPol: pp.s && pp.s.n, nU: pu0.s && pu0.s.n }));
  if (!postU || postU.tono !== 'umile') o.D.push('D: post umile non pubblicato');
  else {
    if (Math.abs(pu.val - pu0.val - 0.05) > 1e-6 || pu.tc !== pu0.tc + 1) o.D.push('D: effetti dell\'umile sbagliati');
    if (!(postU.d / pu0.s.n < dPol / pc.s.n)) o.D.push('D: l\'umile rende quanto o piu\' del polemico');
  }
  // E: evento (popolarita') e trasferimento
  let a = await snap(page); await patch(page, { popularity: (a.pop || 20) + 10 }); await sleep(800);
  let b = await snap(page); if (!(b.s && a.s && b.s.n > a.s.n)) o.E.push('E: popolarita\' +10 non muove i seguaci');
  await patch(page, { club: CLUB2 }); await sleep(800);
  const c = await snap(page); if (!(c.s && b.s && c.s.n > b.s.n)) o.E.push('E: trasferimento non muove i seguaci');
  console.log('  E ' + JSON.stringify({ n: [a.s && a.s.n, b.s && b.s.n, c.s && c.s.n], ult: c.s && c.s.ult && c.s.ult.slice(0, 2).map(u => u.t) }));
  // F: idempotenza
  await page.evaluate(() => window.__CPM_CAREER.bump()); await sleep(600); await profilo(page);
  const f = await snap(page); if (!(f.s && c.s && f.s.n === c.s.n)) o.F.push('F: il contatore si muove senza cambi ' + JSON.stringify([c.s && c.s.n, f.s && f.s.n]));
  if (err.length) o.F.push('errori di pagina: ' + err.slice(0, 2).join(' | '));
  await ctx.close(); return o;
}
let ok = true;
const v = await giro(false); const vr = Object.values(v).flat(); vr.forEach(x => console.log('  ✗ ' + x));
console.log(vr.length ? 'VERDE FALLITO' : 'VERDE OK: contatore, partite vere, post polemico/umile coi loro effetti, eventi e trasferimento'); if (vr.length) ok = false;
if (ROSSO) { const rr = await giro(true); [...rr.A, ...rr.C].slice(0, 4).forEach(x => console.log('  (rosso) ' + x));
  const rok = rr.A.length > 0 && rr.C.length > 0; console.log(rok ? 'ROSSO ATTESO OK: con __CPM_NO_G853 niente contatore e niente post (A e C cadono)' : 'ROSSO NON RIUSCITO'); if (!rok) ok = false; }
await browser.close(); srv.close(); process.exit(ok ? 0 : 1);
