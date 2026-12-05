#!/usr/bin/env node
/* Sonda (PO-806, PO 05/12 «Qualcuno mente!»): nell'offerta di un club di un'ALTRA lega il riquadro «La situazione del club» deve dire
   cio' che dice la Classifica di quella lega (calcWorldStandings alla settimana corrente) e cio' che il giocatore trova dopo la firma.
   Stampa le tre righe (riquadro · classifica della lega · dopo la firma) e salva la foto del riquadro. Uso: node misura-offerta-vera.mjs [foto.png] */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const foto = process.argv[2] || null; const rosso = !!process.env.CPM_ROSSO;
const srv = await startServer(); const b = await launchBrowser();
const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 }); const page = await ctx.newPage(); await installCdnRoutes(page);
await page.addInitScript(s => { window.__CPM_GLB = false; window.__CPM_REC = true; if (s.r) window.__CPM_NO_G633 = 1; const c = { ...s }; delete c.r; delete c.w; if (s.w) c.player = { ...c.player, week: s.w }; localStorage.setItem('cpm-v3', JSON.stringify(c)); }, { ...save, r: rosso, w: +process.env.CPM_SETT || 0 }); /* CPM_SETT=22: la stessa partita a meta' stagione */
await page.goto(`http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(1500);
try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
const club = await page.evaluate(() => {
  const g = window.__CPM_CAREER.get(); const mio = (g.standings || []).map(r => r.id);
  const sv = JSON.parse(localStorage.getItem('cpm-v3') || '{}'); const ov = ((sv.player || sv).leagueOverrides) || {}; /* get() non porta gli spostamenti di lega: si leggono dal salvataggio */
  const lgMio = (CLUBS.find(c => c.id === mio[0]) || {}); const lgM = ov[lgMio.id] || lgMio.lg;
  const lg = x => ov[x.id] || x.lg;
  const c = CLUBS.find(x => !x.isU18 && lg(x) && lg(x) !== lgM && !mio.includes(x.id) && CLUBS.filter(y => lg(y) === lg(x) && !y.isU18).length >= 10);
  const ws = calcWorldStandings(lg(c), g.season || 1, g.week || 1, ov); const i = ws.findIndex(r => r.id === c.id);
  window.__CPM_CAREER.setOffer({ club: c, type: 'trasferimento', wage: 900, duration: 2, fee: 1 });
  return { id: c.id, n: c.n, lg: lg(c), settimana: g.week, classifica: { pos: i + 1, n: ws.length, pts: ws[i].pts, giocate: ws[i].played, vnp: [ws[i].wins, ws[i].draws, ws[i].losses].join('-'), gd: ws[i].gf - ws[i].ga, primo: ws[0].n + ' ' + ws[0].pts } };
});
await sleep(1500);
const ante = await page.evaluate(() => window.__CPM_ANTE212 || null);
const box = await page.evaluate(() => { const e = document.querySelector('[data-cpm="club-situazione23"]'); return e ? e.innerText.replace(/\s+/g, ' ') : null; });
if (foto) { const el = page.locator('[data-cpm="club-situazione23"]'); await el.scrollIntoViewIfNeeded(); await sleep(300); await el.screenshot({ path: foto }); }
await page.getByRole('button', { name: 'Accetta', exact: true }).first().click({ timeout: 10000 }); await sleep(2500);
const dopo = await page.evaluate((id) => { const g = window.__CPM_CAREER.get(); const st = ordinaClassifica259(g.standings || [], null); const i = st.findIndex(r => r.id === id); return { pos: i + 1, n: st.length, pts: st[i] && st[i].pts, primo: st[0].n + ' ' + st[0].pts }; }, club.id);
console.log(JSON.stringify({ braccio: rosso ? 'rosso' : 'verde', club: club.n, lega: club.lg, settimana: club.settimana, riquadro: ante, testo: box, classificaLega: club.classifica, dopoFirma: dopo }, null, 1));
await b.close(); srv.close();
