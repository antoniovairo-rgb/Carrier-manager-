#!/usr/bin/env node
/* [giro 875 · PO-1006 «Le promesse del presidente», pezzo 2] GUARDIANO promesse-875. Dal salvataggio fixtures/save-c177-s5w20
   (professionista), con una promessa del presidente MANCATA nella stagione:
     A la scelta compare nel blocco «Da decidere» della Home: tre tasti (cessione · conferenza · resta), ognuno con gli effetti
       scritti, dentro lo schermo in larghezza a 412;
     B ogni tasto applica i suoi effetti e chiude la scelta (la voce porta `scelta`, il riquadro sparisce):
       cessione → in lista trasferimenti, fiducia -8, popolarita' -2, morale +3;
       conferenza con multa → popolarita' +4, morale +4, fiducia -3, saldo - meta' stipendio settimanale; senza multa saldo fermo;
       resta → fiducia +5, intesa +4, morale -2;
     C la multa e' seedata: stesso salvataggio = stesso esito, e su 40 settimane esce fra il 25% e il 75% delle volte;
     D una promessa mancata della stagione prima non chiede nulla;
     E la riga della scheda Club dice la scelta («Mancata · cessione chiesta»).
   «Non giudicato» = rosso. Rosso: __CPM_NO_G875 (CPM_ROSSO=1) deve riprodurre A e B.
   Uso: node promesse-875.mjs · CPM_ROSSO=1 node promesse-875.mjs · CPM_FOTO=1 salva la foto a 412 in docs/sviluppo/giro875/ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const ROSSO = process.env.CPM_ROSSO === '1';
const FOTO = process.env.CPM_FOTO === '1';
const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'sviluppo', 'giro875');
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));

async function apri(browser, port, rosso) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: FOTO ? 2 : 1 });
  const page = await ctx.newPage(); await installCdnRoutes(page);
  const err = []; page.on('pageerror', e => err.push(String(e && e.message || e).slice(0, 160)));
  await page.addInitScript(([S, r]) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G875 = 1; for (const k of Object.keys(S)) { try { localStorage.setItem(k, S[k]); } catch (e) {} }
    try { localStorage.removeItem('cpm-match-resume'); } catch (e) {} }, [save, rosso]);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(900);
  await page.evaluate(() => window.__CPM_CAREER.dismiss()); await sleep(300);
  return { ctx, page, err };
}
const snap = page => page.evaluate(() => window.__CPM_CAREER.snapshot());
const patch = (page, o) => page.evaluate(o => window.__CPM_CAREER.patch(o), o);

const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const difetti = []; const visti = { A: 0, B: 0, C: 0, D: 0, E: 0 }; const no = (k, m) => difetti.push(`[${k}] ${m}`);
const P = await apri(browser, port, ROSSO); const { page } = P;
const p0 = await snap(page);
console.log(`${ROSSO ? 'ROSSO' : 'verde'} · stagione ${p0.season} settimana ${p0.week} · ${p0.proStatus} · ${p0.club && p0.club.n}`);
if (p0.proStatus !== 'pro') no('X', `salvataggio non da professionista (${p0.proStatus}): misura cieca`);
const S = p0.season, W = p0.week, wage = (p0.contract && p0.contract.wage) || 5000;
const mancata = (s = S) => [{ t: 'mercato', s, w: W - 6, scad: W, esito: 'no', wE: W, sE: s }];
const base = { morale: 60, coachTrust: 60, popularity: 50, teamChemistry: 60, bankBalance: 1000000, transferListed: false, isCaptain: false };

async function home(pg) { await pg.evaluate(() => { const C = window.__CPM_CAREER; C.dismiss(); C.goTab('dashboard'); }); await sleep(900); await pg.evaluate(() => window.__CPM_CAREER.dismiss()); await sleep(300); }
const leggi = pg => pg.evaluate(() => { const b = document.querySelector('[data-cpm="promessa875"]'); const blocco = document.querySelector('[data-cpm="scelte199"]');
  const r = b ? b.getBoundingClientRect() : null;
  return { c: !!b, inBlocco: !!(b && blocco && blocco.contains(b)), tasti: b ? [...b.querySelectorAll('[data-scelta875]')].map(e => ({ k: e.getAttribute('data-scelta875'), txt: (e.innerText || '').replace(/\s+/g, ' ') })) : [],
    left: r ? r.left : null, right: r ? r.right : null, w: window.innerWidth, sw: document.documentElement.scrollWidth }; });

/* A — la scelta nel blocco «Da decidere» */
await patch(page, { ...base, promPres873: mancata() }); await sleep(600); await home(page);
const a = await leggi(page); visti.A++;
console.log(`   A: riquadro ${a.c ? 'sì' : 'no'} · in «Da decidere» ${a.inBlocco ? 'sì' : 'no'} · tasti ${a.tasti.map(t => t.k).join(',') || 'nessuno'}`);
if (!a.c || !a.inBlocco) no('A', 'nessuna scelta della promessa mancata nel blocco «Da decidere»');
else {
  if (a.tasti.map(t => t.k).join(',') !== 'cessione,conferenza,resta') no('A', `tasti ${a.tasti.map(t => t.k).join(',')}`);
  if (!a.tasti.every(t => /[−+]\d/.test(t.txt))) no('A', 'un tasto non dichiara i suoi effetti');
  if (a.left < 0 || a.right > a.w || a.sw > a.w) no('A', `fuori schermo (${Math.round(a.left)}-${Math.round(a.right)} su ${a.w}, scroll ${a.sw})`);
}
if (FOTO && await page.$('[data-cpm="scelte199"]')) { fs.mkdirSync(DIR, { recursive: true });/* solo il blocco «Da decidere»: niente nome del giocatore */
  await page.evaluate(() => document.querySelector('[data-cpm="scelte199"]').scrollIntoView({ block: 'start' })); await sleep(400);
  await (await page.$('[data-cpm="scelte199"]')).screenshot({ path: path.join(DIR, `da-decidere-${ROSSO ? 'prima' : 'dopo'}-412.png`) }); }

/* B — ogni tasto */
const casi = [
  ['cessione', null, { transferListed: true, coachTrust: -8, popularity: -2, morale: 3, bankBalance: 0 }],
  ['conferenza', true, { coachTrust: -3, popularity: 4, morale: 4, bankBalance: -Math.round(wage * 0.5) }],
  ['conferenza', false, { coachTrust: -3, popularity: 4, morale: 4, bankBalance: 0 }],
  ['resta', null, { coachTrust: 5, teamChemistry: 4, morale: -2, bankBalance: 0 }],
];
for (const [k, multa, att] of casi) {
  visti.B++;
  await page.evaluate(m => { window.__CPM_MULTA875 = m === null ? undefined : m; }, multa);
  await patch(page, { ...base, promPres873: mancata() }); await sleep(500); await home(page);
  const prima = await snap(page);
  const t = await page.$(`[data-cpm="promessa875"] [data-scelta875="${k}"]`);
  if (!t) { no('B', `${k}: tasto assente`); continue; }
  await t.click(); await sleep(900);
  const dopo = await snap(page); const x = (dopo.promPres873 || [])[0] || {};
  const d = f => Math.round((dopo[f] || 0) - (prima[f] || 0));
  const mis = Object.keys(att).filter(f => f !== 'transferListed').map(f => `${f} ${d(f) >= 0 ? '+' : ''}${d(f)}`).join(' · ');
  const ancora = await page.evaluate(() => !!document.querySelector('[data-cpm="promessa875"]'));
  console.log(`   B ${k}${multa === null ? '' : multa ? ' (multa)' : ' (senza multa)'}: scelta ${x.scelta || 'nessuna'} · ${mis}${att.transferListed ? ` · in lista ${dopo.transferListed ? 'sì' : 'no'}` : ''} · riquadro ${ancora ? 'ANCORA' : 'chiuso'}`);
  if (x.scelta !== k) no('B', `${k}: scelta salvata ${x.scelta || 'nessuna'}`);
  for (const f of Object.keys(att)) {
    if (f === 'transferListed') { if (!dopo.transferListed) no('B', `${k}: non in lista trasferimenti`); continue; }
    if (d(f) !== att[f]) no('B', `${k}: ${f} ${d(f)} ≠ ${att[f]}`);
  }
  if (ancora) no('B', `${k}: la scelta resta aperta dopo il tocco`);
}
await page.evaluate(() => { window.__CPM_MULTA875 = undefined; });

/* C — multa seedata */
const c = await page.evaluate(p => { if (typeof multa875 !== 'function') return null; const a1 = multa875(p), a2 = multa875(p); let n = 0;
  for (let w = 1; w <= 40; w++) if (multa875({ ...p, week: w }) > 0) n++; return { a1, a2, n }; }, p0);
visti.C++;
if (!c) no('X', 'multa875 non raggiungibile (misura cieca)');
else { console.log(`   C: stesso salvataggio ${c.a1} / ${c.a2} · multa in ${c.n}/40 settimane`);
  if (c.a1 !== c.a2) no('C', 'multa diversa sullo stesso salvataggio');
  if (c.n < 10 || c.n > 30) no('C', `multa in ${c.n}/40 settimane (attese 10-30)`); }

/* D — promessa mancata della stagione prima */
await patch(page, { ...base, promPres873: mancata(S - 1) }); await sleep(500); await home(page);
const dd = await leggi(page); visti.D++;
console.log(`   D: stagione prima → riquadro ${dd.c ? 'SÌ' : 'no'}`);
if (dd.c) no('D', 'una promessa della stagione prima chiede ancora una scelta');

/* E — riga della scheda Club */
await patch(page, { promPres873: [{ ...mancata()[0], scelta: 'cessione', wS: W }] }); await sleep(500);
await page.evaluate(() => { const C = window.__CPM_CAREER; C.dismiss(); C.goTab('club'); }); await sleep(1200); await page.evaluate(() => window.__CPM_CAREER.dismiss()); await sleep(300);
const e = await page.evaluate(() => { const r = document.querySelector('[data-cpm="promesse873"] [data-prom873="mercato"]'); return r ? (r.innerText || '').replace(/\s+/g, ' ') : null; });
visti.E++; console.log(`   E: riga Club «${e}»`);
if (e == null) no('X', 'riga della promessa assente nella scheda Club (misura cieca)');
else if (!/Mancata · cessione chiesta/.test(e)) no('E', `riga senza la scelta: «${e}»`);
if (P.err.length) no('X', `${P.err.length} errori di pagina (${P.err[0]})`);
await P.ctx.close(); await browser.close(); srv.close();

const vere = difetti.filter(x => !x.startsWith('[X]')), cieche = difetti.filter(x => x.startsWith('[X]'));
for (const x of difetti) console.log('   ✗ ' + x);
if (cieche.length) { console.log(`\n❌ NON GIUDICATO (${ROSSO ? 'rosso' : 'verde'}): ${cieche.length} misure cieche`); process.exit(1); }
if (ROSSO) {
  const rip = ['A', 'B'].filter(k => vere.some(x => x.startsWith(`[${k}]`)));
  if (rip.length === 2) { console.log('\n✅ ROSSO COME ATTESO: __CPM_NO_G875 riproduce A e B'); process.exit(0); }
  console.log(`\n❌ ROSSO NON RIPRODOTTO: riprodotti ${rip.join(',') || 'nessuno'}`); process.exit(1);
}
if (vere.length) { console.log(`\n❌ promesse-875: ${vere.length} difetti`); process.exit(1); }
console.log(`\n✅ promesse-875 VERDE (A ${visti.A} · B ${visti.B} · C ${visti.C} · D ${visti.D} · E ${visti.E})`);
