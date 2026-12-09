#!/usr/bin/env node
/* [giro 872 · PO-1005] GUARDIANO «IL PATTO CON LA CURVA» (pezzo 1: richiesta, verifica, conseguenze nel testo) — non-gate, carriera.
 * Salvataggio vero S12 (fixtures/save-190-s12-ovr93.json, FC Merseyside), telefono 412x915, ?cpmtest=1.
 *   A logica pura (window.__CPM_PATTO872): le tre richieste escono (derby solo con un derby in calendario); verdetti derby
 *     (gol = mantenuto · 0 gol = tradito · infortunato = annullato), resta (cambio club = tradito · nuova stagione = mantenuto ·
 *     prestito = annullato), curva (si/no); applica (popolarita' ±4, diario, stato); in partita striscione nelle 3 partite dopo,
 *     coro col cognome solo sui cori di sostegno, fischi contro il vecchio club per «resta» tradito; niente in Nazionale.
 *   B Home vera, settimana 5: «Da decidere» mostra il riquadro del patto; «Prometto» scrive il patto attivo. Poi patto «curva» con una
 *     sconfitta: «La curva ti aspetta» → «Vado sotto la curva» → verdetto mantenuto, voce nel diario, popolarita' +4. Foto a 412.
 *   C partita vera (playMatch) col patto mantenuto e poi tradito: la cronaca dice lo striscione (per te / fischi).
 * Uso: node patto-872.mjs → verde. CPM_PROVA_ROSSO=1 → rifa' tutto con __CPM_NO_G872 e pretende A, B e C rossi.
 * CPM_PARTI=A,B,C per scegliere le parti. Foto in out/patto-872/. */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const ROSSO = !!process.env.CPM_PROVA_ROSSO;
const PARTI = (process.env.CPM_PARTI || 'A,B,C').split(',');
const OUT = new URL('./out/patto-872/', import.meta.url); fs.mkdirSync(OUT, { recursive: true });
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();
const URL0 = `http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`;

function base(mod) { const s = JSON.parse(JSON.stringify(save)); const p = s.player; p.week = 5; p.loan = null; p.contractExpired = false;
  p.calendar = (p.calendar || []).map(m => ({ ...m, played: m.week < 5 ? true : false, result: m.week < 5 ? m.result : null }));
  p.matchHistory = (p.matchHistory || []).filter(m => (m.week || 0) < 5); p.patto872 = null; p.name = 'Luca Prova'; if (mod) mod(p); return s; }

async function apri(s, rosso, extra) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true, deviceScaleFactor: 2 }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const err = []; page.on('pageerror', e => err.push(String(e.message).slice(0, 140)));
  await page.addInitScript(({ s, rosso, extra }) => { window.__CPM_GLB = false; if (rosso) window.__CPM_NO_G872 = true; if (extra) { window.__CPM_REC = true; window.__CPM_R872 = 0.1; } localStorage.setItem('cpm-v3', JSON.stringify(s)); }, { s, rosso, extra });
  for (let t = 0; t < 3; t++) { try { await page.goto(URL0, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); break; } catch (e) { if (t === 2) throw e; } }
  await sleep(1200);
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 25000 }); await sleep(900);
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  return { page, ctx, err };
}

async function parteA(page) {
  return page.evaluate(() => {
    const o = []; const P = window.__CPM_PATTO872; if (!P) return ['A: __CPM_PATTO872 assente'];
    const g = window.__CPM_CAREER.snapshot(); const cid = g.club.id;
    const mk = (x) => Object.assign({}, g, { week: 5, season: 12, loan: null, contractExpired: false, patto872: null }, x);
    const cal = [{ week: 9, opponentId: 'mun', opponentName: 'Manchester Rovers', played: false }, { week: 10, opponentId: 'xyz', played: false }];
    const kinds = {}; for (let i = 0; i < 40; i++) { const r = P.proposta(mk({ name: 'Prova ' + i, calendar: cal })); if (r) kinds[r.k] = (kinds[r.k] || 0) + 1; }
    const kNo = {}; for (let i = 0; i < 40; i++) { const r = P.proposta(mk({ name: 'Prova ' + i, calendar: [] })); if (r) kNo[r.k] = (kNo[r.k] || 0) + 1; }
    if (!kinds.derby || !kinds.resta || !kinds.curva) o.push('A: richieste con derby in calendario ' + JSON.stringify(kinds));
    if (kNo.derby || !kNo.resta || !kNo.curva) o.push('A: richieste senza derby ' + JSON.stringify(kNo));
    if (P.proposta(mk({ week: 2, calendar: cal }))) o.push('A: richiesta alla settimana 2');
    if (P.proposta(mk({ calendar: cal, patto872: { s: 12, stato: 'rifiutato' } }))) o.push('A: seconda richiesta nella stessa stagione');
    if (P.proposta(mk({ calendar: cal, loan: { from: 'x' } }))) o.push('A: richiesta in prestito');
    const pd = { s: 12, w: 5, k: 'derby', cid, capo: 'Tamburo', dw: 9, dopp: 'mun', dn: 'Derby', stato: 'attivo' };
    const calP = [{ week: 9, opponentId: 'mun', played: true }];
    const v = (x) => { const r = P.verdetto(mk(x)); return r ? r.e : null; };
    if (v({ patto872: pd, calendar: cal }) !== null) o.push('A: verdetto derby prima del derby');
    if (v({ patto872: pd, calendar: calP, matchHistory: [{ week: 9, goals: 1, won: true }] }) !== 'mantenuto') o.push('A: derby con gol non mantenuto');
    if (v({ patto872: pd, calendar: calP, matchHistory: [{ week: 9, goals: 0, won: true }] }) !== 'tradito') o.push('A: derby senza gol non tradito');
    if (v({ patto872: pd, calendar: calP, matchHistory: [{ week: 9, goals: 0, injured: true }] }) !== 'annullato') o.push('A: derby da infortunato non annullato');
    const pr = { s: 12, w: 5, k: 'resta', cid, capo: 'Tamburo', stato: 'attivo' };
    const altro = { id: 'zzz', n: 'Altro FC' };
    if (v({ patto872: pr }) !== null) o.push('A: resta chiuso a meta\' stagione');
    if (v({ patto872: pr, club: altro }) !== 'tradito') o.push('A: resta con cambio club non tradito');
    if (v({ patto872: pr, club: altro, loan: { from: cid } }) !== 'annullato') o.push('A: resta in prestito non annullato');
    if (v({ patto872: pr, season: 13 }) !== 'mantenuto') o.push('A: resta a stagione nuova non mantenuto');
    const pc = { s: 12, w: 5, k: 'curva', cid, capo: 'Tamburo', stato: 'attivo' };
    const sconf = [{ season: 12, week: 6, won: false, drew: false, homeScore: 0, awayScore: 2, opponent: 'X' }];
    if (!P.sconfitta(mk({ patto872: pc, matchHistory: sconf }))) o.push('A: sconfitta non vista');
    if (v({ patto872: Object.assign({}, pc, { r: 'si' }) }) !== 'mantenuto' || v({ patto872: Object.assign({}, pc, { r: 'no' }) }) !== 'tradito') o.push('A: risposta curva');
    const ap = P.applica(mk({ patto872: Object.assign({}, pc, { r: 'si' }), popularity: 50, totalMatches: 100, diary: [] }));
    if (!ap || ap.patto872.stato !== 'mantenuto' || ap.popularity !== 54 || !(ap.diary || []).some(d => /Patto mantenuto/.test(d.headline))) o.push('A: applica mantenuto ' + JSON.stringify(ap && { st: ap.patto872.stato, pop: ap.popularity }));
    const at = P.applica(mk({ patto872: Object.assign({}, pc, { r: 'no' }), popularity: 50, totalMatches: 100, diary: [] }));
    if (!at || at.patto872.stato !== 'tradito' || at.popularity !== 46 || !(at.diary || []).some(d => /tradito/.test(d.headline))) o.push('A: applica tradito');
    const pp = P.partita(Object.assign({}, ap, { totalMatches: 101 }), 'xyz', 'career');
    if (!pp || pp.tipo !== 'pro' || !pp.str) o.push('A: striscione per te mancante ' + JSON.stringify(pp));
    const pp4 = P.partita(Object.assign({}, ap, { totalMatches: 104 }), 'xyz', 'career');
    if (!pp4 || pp4.str) o.push('A: striscione per te oltre 3 partite ' + JSON.stringify(pp4));
    if (P.partita(Object.assign({}, ap, { totalMatches: 101 }), 'xyz', 'national')) o.push('A: patto in Nazionale');
    const pt = P.partita(Object.assign({}, at, { totalMatches: 102 }), 'xyz', 'career');
    if (!pt || pt.tipo !== 'contro' || !pt.str) o.push('A: fischi mancanti');
    if (P.partita(Object.assign({}, at, { totalMatches: 103 }), 'xyz', 'career')) o.push('A: fischi oltre 3 partite');
    const rt = P.applica(mk({ patto872: pr, club: altro, totalMatches: 100 }));
    if (!P.partita(Object.assign({}, rt, { totalMatches: 130 }), cid, 'career') || P.partita(Object.assign({}, rt, { totalMatches: 130 }), 'xyz', 'career')) o.push('A: resta tradito: fischi solo contro il vecchio club');
    if (!P.coro(pp, 'home', 0.1) || P.coro(pp, 'goal', 0.1) || P.coro(pp, 'danger', 0.1) || !P.coro(pt, 'home', 0.1)) o.push('A: coro');
    window.__A872 = { kinds, kNo, proposta: P.proposta(mk({ name: 'Prova 1', calendar: cal })) };
    return o;
  });
}

async function parteB(page, rosso) {
  const o = [];
  await page.evaluate(() => window.__CPM_CAREER.goTab('dashboard')); await sleep(900);
  const card = await page.$('[data-cpm="patto872"]');
  if (!card) { o.push('B: riquadro del patto assente in Home'); return o; }
  const inSc = await page.evaluate(() => !!document.querySelector('[data-cpm="scelte199"] [data-cpm="patto872"]'));
  if (!inSc) o.push('B: il riquadro non sta in «Da decidere»');
  await card.scrollIntoViewIfNeeded(); await sleep(400);
  await page.screenshot({ path: new URL('patto-richiesta-412.png', OUT).pathname, clip: await page.evaluate(() => { const r = document.querySelector('[data-cpm="scelte199"]').getBoundingClientRect(); return { x: 0, y: Math.max(0, r.top - 8), width: 412, height: Math.min(560, r.height + 16) }; }) });
  await page.click('[data-cpm="patto872-prometto"]'); await sleep(800);
  const st = await page.evaluate(() => window.__CPM_CAREER.snapshot().patto872);
  if (!st || st.stato !== 'attivo') o.push('B: «Prometto» non scrive il patto ' + JSON.stringify(st));
  if (await page.$('[data-cpm="patto872"]')) o.push('B: il riquadro resta dopo la promessa');
  // patto curva + sconfitta
  await page.evaluate(() => { const g = window.__CPM_CAREER.snapshot(); window.__CPM_CAREER.patch({ popularity: 50, patto872: { s: g.season, w: 5, k: 'curva', cid: g.club.id, cn: g.club.n, capo: 'Tamburo', stato: 'attivo' },
    matchHistory: [...(g.matchHistory || []), { season: g.season, week: 5, opponent: 'Manchester Rovers', homeScore: 0, awayScore: 2, goals: 0, won: false, drew: false }] }); });
  await sleep(900);
  const c2 = await page.$('[data-cpm="patto872-si"]');
  if (!c2) { o.push('B: «La curva ti aspetta» assente dopo la sconfitta'); return o; }
  await c2.scrollIntoViewIfNeeded(); await sleep(300);
  await page.screenshot({ path: new URL('patto-sconfitta-412.png', OUT).pathname, clip: await page.evaluate(() => { const r = document.querySelector('[data-cpm="patto872"]').getBoundingClientRect(); return { x: 0, y: Math.max(0, r.top - 8), width: 412, height: r.height + 16 }; }) });
  await c2.click(); await sleep(1200);
  const g = await page.evaluate(() => { const g = window.__CPM_CAREER.snapshot(); return { st: g.patto872 && g.patto872.stato, pop: g.popularity, d: (g.diary || []).slice(-1)[0] }; });
  if (g.st !== 'mantenuto' || g.pop !== 54 || !g.d || !/Patto mantenuto/.test(g.d.headline)) o.push('B: verdetto dopo «Vado sotto la curva» ' + JSON.stringify(g));
  console.log('  B ' + JSON.stringify(g));
  return o;
}

async function parteC(rosso, stato) {
  const o = [];
  const s = JSON.parse(JSON.stringify(save)); const p = s.player; const tm = p.totalMatches | 0;
  p.patto872 = { s: p.season, w: 3, k: 'curva', cid: p.club.id, cn: p.club.n, capo: 'Tamburo', stato, r: stato === 'mantenuto' ? 'si' : 'no', ve: { s: p.season, w: 30, tm, d: 'prova' } };
  const { page, ctx, err } = await apri(s, rosso, true);
  try {
    await page.evaluate(() => window.__CPM_CAREER.playMatch());
    const t0 = Date.now(); const visti = [];
    while (Date.now() - t0 < 150000) { const ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()); if (visti[visti.length - 1] !== ph) visti.push(ph);
      if (ph === 'playing' || /^hl_/.test(String(ph))) break;
      await page.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(b => b.offsetParent && /Salta e gioca|Calcio d'inizio|Inizia la partita|Entra in campo|Gioca|Salta/i.test(b.textContent || ''));
        if (bs.length) bs[bs.length - 1].click(); }); await sleep(1500); }
    console.log('  C fasi ' + visti.join(' → '));
    await page.waitForFunction(() => (window.__CPM_COR872 || []).some(x => x.k === 'cronaca'), null, { timeout: 60000 }).catch(() => {});
    await sleep(1500); await page.screenshot({ path: new URL('partita-' + stato + '-412.png', OUT).pathname });
    await page.waitForFunction(() => (window.__CPM_COR872 || []).some(x => x.k === 'coro'), null, { timeout: 90000 }).catch(() => {});
    await page.screenshot({ path: new URL('coro-' + stato + '-412.png', OUT).pathname });
    const r = await page.evaluate(() => ({ ph: window.__CPM_PHASE && window.__CPM_PHASE(), c: window.__CPM_COR872 || [] }));
    console.log('  C ' + stato + ' ' + JSON.stringify(r).slice(0, 300));
    const cr = r.c.find(x => x.k === 'cronaca');
    if (!cr) o.push('C: nessuna riga di cronaca del patto (' + stato + ', fase ' + r.ph + ')');
    else if (stato === 'mantenuto' ? !/striscione per/.test(cr.t) : !/Fischi dalla curva/.test(cr.t)) o.push('C: riga sbagliata ' + cr.t);
    const co = r.c.filter(x => x.k === 'coro'); console.log('  C cori del patto in 90 s: ' + co.length + ' ' + JSON.stringify(co.slice(0, 3)));
    if (!co.length) o.push('C: nessun coro del patto in 90 s (' + stato + ')');
  } catch (e) { o.push('C: ' + String(e.message).slice(0, 120)); }
  if (err.length) o.push('C: errori di pagina ' + err.slice(0, 2).join(' | '));
  await ctx.close(); return o;
}

async function giro(rosso) {
  const o = { A: [], B: [], C: [] };
  if (PARTI.includes('A') || PARTI.includes('B')) {
    const { page, ctx, err } = await apri(base(), rosso);
    if (PARTI.includes('A')) { o.A = await parteA(page); console.log('  A ' + JSON.stringify(await page.evaluate(() => window.__A872 || null)).slice(0, 400)); }
    if (PARTI.includes('B')) o.B = await parteB(page, rosso);
    if (err.length) o.B.push('errori di pagina: ' + err.slice(0, 2).join(' | '));
    await ctx.close();
  }
  if (PARTI.includes('C')) { o.C = [...await parteC(rosso, 'mantenuto'), ...await parteC(rosso, 'tradito')]; }
  return o;
}
let ok = true;
const v = await giro(false); const vr = [...v.A, ...v.B, ...v.C]; vr.forEach(x => console.log('  ✗ ' + x));
console.log(vr.length ? 'VERDE FALLITO' : 'VERDE OK: richiesta, verdetti e conseguenze del patto con la curva'); if (vr.length) ok = false;
if (ROSSO) { const rr = await giro(true); [...rr.A, ...rr.B, ...rr.C].slice(0, 6).forEach(x => console.log('  (rosso) ' + x));
  const rok = PARTI.every(k => rr[k].length > 0); console.log(rok ? 'ROSSO ATTESO OK: con __CPM_NO_G872 niente patto (A, B e C cadono)' : 'ROSSO NON RIUSCITO'); if (!rok) ok = false; }
await browser.close(); srv.close(); process.exit(ok ? 0 : 1);
