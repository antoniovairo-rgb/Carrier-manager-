#!/usr/bin/env node
/* [giro 873 · PO-1006 «Le promesse del presidente», pezzo 1] GUARDIANO promesse-873. Dal salvataggio fixtures/save-c177-s5w20
   (professionista, settimana 20, fra le settimane della promessa sul mercato):
     A la promessa diventa un impegno: forzato l'evento del presidente (__CPM_EV873, solo collaudo) e vissuta la settimana col percorso
       vero (step → liveCurrentWeek), in promPres873 c'e' l'impegno aperto con la sua scadenza (titolare: settimana + 8, al massimo 37;
       mercato: 26) e la riga di diario «Impegno del presidente»; rivivendo la stessa promessa non se ne apre una seconda;
     B a scadenza si verifica sui fatti: impegno «mercato» scaduto con la squadra prima in classifica → «ok», morale +5 e fiducia +4;
       con la squadra ultima → «no», morale -4 e fiducia ferma; un impegno con esito non si rivede;
     C il riquadro «La stagione» della scheda Club mostra «Le promesse del presidente» con la riga aperta («entro sett. N») e quelle
       verificate («Mantenuta» / «Mancata»), dentro lo schermo in larghezza a 412;
     D la Home non mostra le promesse (regola del 7.491).
   «Non giudicato» = rosso. Rosso: __CPM_NO_G873 (CPM_ROSSO=1) deve riprodurre A, B e C.
   Uso: node promesse-873.mjs · CPM_ROSSO=1 node promesse-873.mjs · CPM_FOTO=1 salva la foto a 412 in docs/sviluppo/giro873/ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const ROSSO = process.env.CPM_ROSSO === '1';
const FOTO = process.env.CPM_FOTO === '1';
const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'sviluppo', 'giro873');
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));

async function apri(browser, port, rosso) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: FOTO ? 2 : 1 });
  const page = await ctx.newPage(); await installCdnRoutes(page);
  const err = []; page.on('pageerror', e => err.push(String(e && e.message || e).slice(0, 160)));
  await page.addInitScript(([S, r]) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G873 = 1; for (const k of Object.keys(S)) { try { localStorage.setItem(k, S[k]); } catch (e) {} }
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
const difetti = []; const visti = { A: 0, B: 0, C: 0, D: 0 }; const no = (k, m) => difetti.push(`[${k}] ${m}`);
const P = await apri(browser, port, ROSSO); const { page } = P;
const p0 = await snap(page);
console.log(`${ROSSO ? 'ROSSO' : 'verde'} · stagione ${p0.season} settimana ${p0.week} · ${p0.proStatus} · ${p0.club && p0.club.n}`);
if (p0.proStatus !== 'pro' || !(p0.week >= 15 && p0.week <= 22)) no('X', `salvataggio non adatto (settimana ${p0.week}, ${p0.proStatus}): misura cieca`);

/* A — la promessa nasce dal percorso vero della settimana vissuta */
for (const tipo of ['mercato', 'titolare']) {
  await patch(page, { promPres873: [], weekLived: false, squadRole: 'rotazione', isCaptain: false }); await sleep(400);
  await page.evaluate(t => { window.__CPM_EV873 = t; }, tipo);
  const r1 = await page.evaluate(() => window.__CPM_CAREER.step()); await sleep(900);
  await page.evaluate(() => window.__CPM_CAREER.dismiss()); await sleep(200);
  const q = await snap(page); const L = q.promPres873 || [];
  const att = tipo === 'mercato' ? 26 : Math.min(37, q.week + 8);
  const aperta = L.find(x => x && x.t === tipo && x.esito == null);
  const diario = (q.log || []).slice(0, 4).some(l => /Impegno del presidente/.test(l));
  visti.A++;
  console.log(`   A ${tipo}: step ${r1} · impegni ${L.length} · ${aperta ? `aperto, scadenza ${aperta.scad} (attesa ${att})` : 'nessuno aperto'} · diario ${diario ? 'sì' : 'no'}`);
  if (r1 !== 'lived') no('X', `A ${tipo}: la settimana non è stata vissuta (${r1})`);
  if (!aperta) no('A', `${tipo}: nessun impegno aperto dopo la promessa`);
  else if (aperta.scad !== att) no('A', `${tipo}: scadenza ${aperta.scad} ≠ ${att}`);
  if (!diario) no('A', `${tipo}: nessuna riga «Impegno del presidente» nel diario`);
  /* la stessa promessa rivissuta non apre un secondo impegno */
  await patch(page, { weekLived: false }); await sleep(300);
  await page.evaluate(() => window.__CPM_CAREER.step()); await sleep(700); await page.evaluate(() => window.__CPM_CAREER.dismiss());
  const q2 = await snap(page); const n2 = (q2.promPres873 || []).filter(x => x && x.t === tipo && x.esito == null).length;
  if (aperta && n2 !== 1) no('A', `${tipo}: ${n2} impegni aperti dopo la seconda promessa`);
}
await page.evaluate(() => { window.__CPM_EV873 = null; });

/* B — verifica a scadenza sui fatti (effetto vero all'arrivo della settimana) */
const p1 = await snap(page); const st0 = (p1.standings || []).map(x => ({ ...x }));
const mio = st0.find(x => x.id === p1.club.id || x.n === p1.club.n);
for (const [caso, primo] of [['ok', true], ['no', false]]) {
  visti.B++;
  if (!mio) { no('B', 'club non trovato in classifica (misura cieca)'); break; }
  const st = st0.map(x => ({ ...x, pts: x === mio ? (primo ? 99 : 0) : 40, gd: x === mio ? (primo ? 40 : -40) : 0 }));
  await patch(page, { standings: st, morale: 60, coachTrust: 60, promPres873: [] }); await sleep(500);
  const prima = await snap(page);
  await patch(page, { promPres873: [{ t: 'mercato', s: p1.season, w: p1.week - 6, scad: p1.week, esito: null }] }); await sleep(1500);
  const dopo = await snap(page); const x = (dopo.promPres873 || [])[0] || {};
  const dm = (dopo.morale || 0) - (prima.morale || 0), dt = (dopo.coachTrust || 0) - (prima.coachTrust || 0);
  console.log(`   B ${caso}: esito ${x.esito ?? 'nessuno'} · morale ${dm >= 0 ? '+' : ''}${dm} · fiducia ${dt >= 0 ? '+' : ''}${dt}`);
  if (x.esito !== caso) no('B', `squadra ${primo ? 'prima' : 'ultima'}: esito ${x.esito ?? 'nessuno'} ≠ ${caso}`);
  else if (caso === 'ok' ? (dm !== 5 || dt !== 4) : (dm !== -4 || dt !== 0)) no('B', `esito ${caso}: morale ${dm} fiducia ${dt}`);
  /* un impegno con esito non si rivede */
  await patch(page, { week: p1.week }); await sleep(800);
  const ri = await snap(page);
  if (x.esito && ((ri.morale || 0) !== (dopo.morale || 0))) no('B', `impegno ${caso} rivisto: morale ${dopo.morale} → ${ri.morale}`);
}

/* C — riquadro «La stagione» nella scheda Club */
/* pagina nuova: la settimana forzata in A apre l'intervista settimanale, che resterebbe sopra il riquadro */
if (P.err.length) no('X', `${P.err.length} errori di pagina (${P.err[0]})`);
await P.ctx.close();
const P2 = await apri(browser, port, ROSSO); const page2 = P2.page;
await patch(page2, { standings: st0, promPres873: [
  { t: 'titolare', s: p1.season, w: p1.week, scad: Math.min(37, p1.week + 8), esito: null },
  { t: 'mercato', s: p1.season, w: p1.week - 6, scad: p1.week, esito: 'ok', wE: p1.week, sE: p1.season }] }); await sleep(500);
await page2.evaluate(() => { const C = window.__CPM_CAREER; C.dismiss(); C.goTab('club'); }); await sleep(1200);
await page2.evaluate(() => window.__CPM_CAREER.dismiss()); await sleep(300);
const c = await page2.evaluate(() => { const b = document.querySelector('[data-cpm="promesse873"]'); const box = document.querySelector('[data-cpm="stagione337"]');
  const r = b ? b.getBoundingClientRect() : null;
  return { box: !!box, dentro: !!(b && box && box.contains(b)), righe: b ? [...b.querySelectorAll('[data-prom873]')].map(e => ({ t: e.getAttribute('data-prom873'), e: e.getAttribute('data-esito873'), txt: (e.innerText || '').replace(/\s+/g, ' ') })) : [],
    left: r ? r.left : null, right: r ? r.right : null, w: window.innerWidth, sw: document.documentElement.scrollWidth }; });
visti.C++;
console.log(`   C: riquadro ${c.box ? 'sì' : 'no'} · promesse ${c.righe.map(r => `${r.t}=${r.e} «${r.txt}»`).join(' · ') || 'nessuna'}`);
if (!c.box) no('X', 'riquadro «La stagione» assente (misura cieca)');
if (!c.dentro) no('C', 'nessuna sezione «Le promesse del presidente» nel riquadro della stagione');
else {
  const ap = c.righe.find(r => r.t === 'titolare'), ok = c.righe.find(r => r.t === 'mercato');
  if (!ap || ap.e !== 'aperta' || !/entro sett\. \d+/.test(ap.txt)) no('C', `riga aperta sbagliata: ${JSON.stringify(ap)}`);
  if (!ok || ok.e !== 'ok' || !/Mantenuta/.test(ok.txt)) no('C', `riga verificata sbagliata: ${JSON.stringify(ok)}`);
  if (c.left < 0 || c.right > c.w || c.sw > c.w) no('C', `fuori schermo in larghezza (${Math.round(c.left)}-${Math.round(c.right)} su ${c.w}, scroll ${c.sw})`);
}
if (FOTO) { fs.mkdirSync(DIR, { recursive: true });
  await page2.evaluate(() => { const b = document.querySelector('[data-cpm="stagione337"]'); if (b) b.scrollIntoView({ block: 'start' }); }); await sleep(400);
  const el = await page2.$('[data-cpm="stagione337"]'); if (el) await el.screenshot({ path: path.join(DIR, `stagione-${ROSSO ? 'prima' : 'dopo'}-412.png`) }); }

/* D — la Home non mostra le promesse */
await page2.evaluate(() => window.__CPM_CAREER.goTab('dashboard')); await sleep(900);
const d = await page2.evaluate(() => !!document.querySelector('[data-cpm="promesse873"]') || /Le promesse del presidente/i.test(document.body.innerText || ''));
visti.D++; console.log(`   D: promesse sulla Home ${d ? 'SÌ' : 'no'}`);
if (d) no('D', 'le promesse compaiono sulla Home');
if (P2.err.length) no('X', `${P2.err.length} errori di pagina (${P2.err[0]})`);
await P2.ctx.close(); await browser.close(); srv.close();

const vere = difetti.filter(x => !x.startsWith('[X]')), cieche = difetti.filter(x => x.startsWith('[X]'));
for (const x of difetti) console.log('   ✗ ' + x);
if (cieche.length) { console.log(`\n❌ NON GIUDICATO (${ROSSO ? 'rosso' : 'verde'}): ${cieche.length} misure cieche`); process.exit(1); }
if (ROSSO) {
  const rip = ['A', 'B', 'C'].filter(k => vere.some(x => x.startsWith(`[${k}]`)));
  if (rip.length === 3 && !vere.some(x => x.startsWith('[D]'))) { console.log('\n✅ ROSSO COME ATTESO: __CPM_NO_G873 riproduce A, B e C'); process.exit(0); }
  console.log(`\n❌ ROSSO NON RIPRODOTTO: riprodotti ${rip.join(',') || 'nessuno'}`); process.exit(1);
}
if (vere.length) { console.log(`\n❌ promesse-873: ${vere.length} difetti`); process.exit(1); }
console.log(`\n✅ promesse-873 VERDE (A ${visti.A} · B ${visti.B} · C ${visti.C} · D ${visti.D})`);
