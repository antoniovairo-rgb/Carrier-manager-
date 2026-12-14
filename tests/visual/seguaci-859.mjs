#!/usr/bin/env node
/* [giro 859 · PO-956] GUARDIANO «GLI SPONSOR GUARDANO I SEGUACI» (pezzo 2) — non-gate, carriera/Home/Profilo, telefono 412x915.
 *   A popolarita' 30 e pochi seguaci (27 mila) → nessuna offerta (la fascia locale vuole 35); il Profilo dice quanti seguaci la aprono.
 *   B stessi 30 di popolarita' ma 60 mila seguaci → l'offerta locale arriva PRIMA, la card in Home dice «Guardano i tuoi … seguaci».
 *   C il compenso segue il contatore: confrontato con l'offerta di prima (stesso salvataggio, rosso acceso per un attimo)
 *     a popolarita' 40: 60 mila → x1,27 · 400 mila → x1,5 (tetto) · 20 mila → x0,8 (pavimento).
 *   D «Firmo l'accordo» → il compenso firmato e' quello mostrato; poi i seguaci cambiano e il compenso firmato NON cambia.
 * Uso: node seguaci-859.mjs → verde. CPM_PROVA_ROSSO=1 → accende anche __CPM_NO_G859 e pretende B e C rossi. CPM_FOTO859=<prefisso> → foto. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const ROSSO = !!process.env.CPM_PROVA_ROSSO;
const FOTO = process.env.CPM_FOTO859 || '';
const CLUB = { id: 'b04', n: 'FC Werkstadt', a: 'WRK', p: 70, c: '#dc2626', c2: '#111111', nat: '🇩🇪', lg: 'Deutsche Liga' };
const BASE = { name: 'Sim Sponsor', nation: 'Italia', avatarId: 0, proStatus: 'pro', season: 2, week: 3, age: 21, ovr: 70, tutorialDone: true, club: CLUB,
  stats: { 'velocità': 70, tecnica: 70, fisico: 70, 'mentalità': 70, tiro: 70, passaggio: 70, dribbling: 70, posizionamento: 70 },
  form: 70, morale: 70, fatigue: 10, popularity: 30, coachTrust: 60, teamChemistry: 60, value: 2, contract: { duration: 3, wage: 3808, expiresAtSeason: 5 } };
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();

async function apri(rosso) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const err = []; page.on('pageerror', e => err.push(String(e.message).slice(0, 140)));
  await page.addInitScript(({ s, rosso }) => { window.__CPM_GLB = false; if (rosso) window.__CPM_NO_G859 = true; localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: s })); }, { s: BASE, rosso });
  for (let t = 0; t < 3; t++) { try { await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); break; } catch (e) { if (t === 2) throw e; } }
  await sleep(1200);
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(800);
  return { page, ctx, err };
}
const tab = async (page, t) => { await page.evaluate(t => window.__CPM_CAREER.goTab(t), t); await sleep(700); };
const patch = (page, o) => page.evaluate(o => window.__CPM_CAREER.patch(o), o);
/* l'offerta di adesso e quella «di prima» (rosso acceso per la sola chiamata, sullo stesso stato) */
const offerta = (page) => page.evaluate(() => { const P = window.__CPM_CAREER.snapshot(); const r0 = window.__CPM_NO_G859;
  const a = sponsorView(P); window.__CPM_NO_G859 = true; const b = sponsorView(P); window.__CPM_NO_G859 = r0;
  return { n: P.social && P.social.n, pop: P.popularity, ora: a && { tier: a.tier, w: a.weekly, f: a.seg859 && a.seg859.f }, prima: b && { tier: b.tier, w: b.weekly }, firmati: (P.sponsors || []).map(s => s.weekly) }; });
const setSeg = async (page, n, extra) => { const s = await page.evaluate(() => window.__CPM_CAREER.snapshot().social || {}); await patch(page, { ...(extra || {}), social: { ...s, n } }); await sleep(700); };

async function giro(rosso) {
  const o = { A: [], B: [], C: [], D: [] };
  const { page, ctx, err } = await apri(rosso);
  // A
  await tab(page, 'profile');
  let x = await offerta(page); const lineaA = await page.evaluate(() => (document.querySelector('[data-cpm="sponsor-profilo859"]') || {}).innerText || '');
  console.log('  A ' + JSON.stringify({ x, lineaA }));
  if (x.ora) o.A.push('A: offerta gia\' presente con pochi seguaci ' + JSON.stringify(x.ora));
  if (!rosso && !/seguaci si apre/.test(lineaA)) o.A.push('A: il Profilo non dice quanti seguaci aprono lo sponsor');
  // B
  await setSeg(page, 60000); await tab(page, 'dashboard');
  x = await offerta(page);
  const card = await page.evaluate(() => { const c = document.querySelector('[data-cpm="sponsor335"]'); const l = document.querySelector('[data-cpm="sponsor-seguaci859"]'); return { card: !!c, linea: l ? l.innerText : '' }; });
  console.log('  B ' + JSON.stringify({ x, card }));
  if (!x.ora || x.ora.tier !== 'locale') o.B.push('B: con 60 mila seguaci a popolarita\' 30 nessuna offerta locale ' + JSON.stringify(x.ora));
  if (!card.card || !/Guardano i tuoi 60 mila seguaci/.test(card.linea)) o.B.push('B: la card in Home non dice i seguaci ' + JSON.stringify(card));
  if (FOTO && !rosso && card.card) await page.locator('[data-cpm="sponsor335"]').screenshot({ path: FOTO + '-offerta-412.png' }).catch(() => {});
  // C: il compenso segue il contatore (stesso stato, offerta di prima a popolarita' 40 per avere sempre la fascia)
  const casi = [60000, 400000, 20000]; await patch(page, { popularity: 40 }); await sleep(700);
  for (const n of casi) { await setSeg(page, n); const y = await offerta(page), pop = y.pop;
    const f = Math.min(1.5, Math.max(0.8, Math.sqrt(y.n / 37050)));/* atteso dal contatore vero (la fascia locale attende 37.050 seguaci) */
    const r = y.ora && y.prima ? y.ora.w / y.prima.w : null;
    console.log('  C ' + JSON.stringify({ n: y.n, pop, f: +f.toFixed(2), ora: y.ora, prima: y.prima, r: r && +r.toFixed(3) }));
    if (!y.ora || !y.prima || y.ora.tier !== y.prima.tier || Math.abs(r - f) > 0.02) o.C.push(`C: ${y.n} seguaci → compenso x${r && r.toFixed(2)} (atteso x${f.toFixed(2)})`); }
  // D: firma e compenso congelato
  await setSeg(page, 60000, { popularity: 30 }); await tab(page, 'dashboard');
  const mostrato = (await offerta(page)).ora;
  if (FOTO && !rosso) { await tab(page, 'profile'); await page.evaluate(() => document.querySelector('[data-cpm="social853"]').scrollIntoView({ block: 'start' })); await page.evaluate(() => window.scrollBy(0, -70)); await sleep(400);
    const bb = await page.locator('[data-cpm="social853"]').boundingBox(); if (bb) await page.screenshot({ path: FOTO + '-profilo-412.png', clip: { x: 0, y: Math.max(0, bb.y - 4), width: 412, height: Math.min(bb.height + 8, 600) } }).catch(() => {}); await tab(page, 'dashboard'); }
  try { await page.locator('[data-cpm="sponsor335"] button', { hasText: 'Firmo' }).first().click({ timeout: 8000 }); } catch (e) { o.D.push('D: clic Firmo: ' + String(e.message).slice(0, 80)); }
  await sleep(800); let z = await offerta(page);
  await setSeg(page, 300000); const z2 = await offerta(page);
  console.log('  D ' + JSON.stringify({ mostrato, firmati: z.firmati, dopoSeguaci: z2.firmati }));
  if (!mostrato || z.firmati[0] !== mostrato.w) o.D.push('D: compenso firmato diverso da quello mostrato');
  if (z2.firmati[0] !== z.firmati[0]) o.D.push('D: il compenso firmato cambia coi seguaci');
  if (err.length) o.D.push('errori di pagina: ' + err.slice(0, 2).join(' | '));
  await ctx.close(); return o;
}
let ok = true;
const v = await giro(false); const vr = Object.values(v).flat(); vr.forEach(e => console.log('  ✗ ' + e));
console.log(vr.length ? 'VERDE FALLITO' : 'VERDE OK: i seguaci aprono prima l\'offerta, il compenso segue il contatore (x0,8-x1,5), il firmato resta fermo'); if (vr.length) ok = false;
if (ROSSO) { const rr = await giro(true); [...rr.B, ...rr.C].slice(0, 4).forEach(e => console.log('  (rosso) ' + e));
  const rok = rr.B.length > 0 && rr.C.length > 0; console.log(rok ? 'ROSSO ATTESO OK: con __CPM_NO_G859 le offerte non guardano i seguaci (B e C cadono)' : 'ROSSO NON RIUSCITO'); if (!rok) ok = false; }
await browser.close(); srv.close(); process.exit(ok ? 0 : 1);
