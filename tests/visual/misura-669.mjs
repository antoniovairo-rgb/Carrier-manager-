#!/usr/bin/env node
/* [giro 669 PO-836] SONDA: in una carriera giocata con gli handler veri (__CPM_CAREER.step = vivi la settimana →
   simula la gara → avanza), una gara europea del calendario resta «passata e non giocata»?
   Parte dal salvataggio di prova S12 W38 (club da Coppa Europea), passa a S13.. e per ogni stagione conta le voci
   type euro/euro_group con week < settimana corrente e played:false. Stampa le righe intorno alle settimane europee.
   Uso: CPM_STAGIONI=4 node misura-669.mjs */
import fs from 'fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const N = +(process.env.CPM_STAGIONI || 4);
const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 900, height: 900 } });
await installCdnRoutes(page);
const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 160)));
await page.addInitScript(o => { window.__CPM_GLB = false; window.__CPM_SIM_NAT = 1; if (o.r) window.__CPM_NO_G669 = 1; localStorage.setItem('cpm-v3', JSON.stringify(o.s)); }, { s: SAVE, r: !!process.env.CPM_ROSSO });
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, { timeout: 90000 });
await sleep(1500);
try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, { timeout: 30000 });
await sleep(1000);
const stato = () => page.evaluate(() => { const p = window.__CPM_CAREER.snapshot(); return { s: p.season, w: p.week, lived: !!p.weekLived, club: p.club && p.club.n,
  euro: p.euro ? { a: !!p.euro.active, ph: p.euro.phase } : null,
  eu: (p.calendar || []).filter(m => m && (m.type === 'euro' || m.type === 'euro_group')).map(m => ({ w: m.week, t: m.type, ph: m.euroPhase || null, pl: !!m.played, sim: !!m.simulated })) }; });
let seasons = 0, iter = 0, prevKey = '', stuck = 0; const buchi = []; const righe = [];
let st = await stato(); console.log('start', st.s, st.w, st.club);
let salto = !!process.env.CPM_SALTO, saltoFatto = null;
while (iter++ < 120 * N + 50 && seasons <= N) {
  if (salto && !saltoFatto && seasons > 0 && st.w === 23 && st.eu.some(m => m.w === 23 && !m.pl)) {
    /* salto provocato (la classe del 21→28 del 7.999.103): la settimana passa a 25 senza giocare la gara europea della 23 */
    await page.evaluate(() => window.__CPM_CAREER.patch({ week: 25, weekLived: false })); await sleep(300);
    saltoFatto = st.s; righe.push(`SALTO provocato S${st.s} W23→W25`); st = await stato(); continue;
  }
  const res = await page.evaluate(() => { const C = window.__CPM_CAREER; const r = C.step(); C.dismiss(); return r; });
  await sleep(60);
  if (res === 'seasonEnd') {
    st = await stato();
    const passate = st.eu.filter(m => !m.pl);
    righe.push(`S${st.s} fine: europee ${st.eu.length} (giocate ${st.eu.filter(m => m.pl).length}) · non giocate ${JSON.stringify(passate)} · euro ${JSON.stringify(st.euro)}`);
    passate.forEach(m => buchi.push({ s: st.s, ...m, a: 'fine stagione' }));
    if (seasons === N) break;
    await page.evaluate(() => window.__CPM_CAREER.startNewSeason()); seasons++; await sleep(900);
    await page.evaluate(() => window.__CPM_CAREER.dismiss()); continue;
  }
  if (res && res.startsWith('blocked:')) { await page.evaluate(() => window.__CPM_CAREER.clearTournaments()); continue; }
  if (res && res.startsWith('error:')) { righe.push('ERRORE ' + res); break; }
  const p2 = await stato();
  if (seasons > 0) {
    const nuove = p2.eu.filter(m => !m.pl && m.w < p2.w && !buchi.some(b => b.s === p2.s && b.w === m.w && b.t === m.t));
    nuove.forEach(m => { buchi.push({ s: p2.s, ...m, a: `a W${p2.w} dopo ${res}` }); righe.push(`BUCO S${p2.s}: ${m.t} ${m.ph || ''} W${m.w} passata (ora W${p2.w}, ultimo passo ${res})`); });
    if (p2.eu.some(m => m.w === p2.w || m.w === st.w)) righe.push(`S${p2.s} W${st.w}→W${p2.w} ${res} · euro ${JSON.stringify(p2.euro)} · voci ${JSON.stringify(p2.eu.filter(m => m.w >= st.w - 1 && m.w <= p2.w + 1))}`);
  }
  const key = p2.s + '|' + p2.w + '|' + p2.lived; if (key === prevKey && !String(res).startsWith('nat:')) { if (++stuck > 8) { righe.push('BLOCCO ' + key + ' ' + res); break; } } else stuck = 0; prevKey = key;
  st = p2;
}
righe.forEach(r => console.log(r));
if (salto) { const ok = buchi.filter(b => b.s === saltoFatto && b.a === 'fine stagione').length === 0; console.log(`SALTO S${saltoFatto}: gara della W23 ${ok ? 'giocata entro fine stagione' : 'MAI giocata'}`); }
console.log(`\nSTAGIONI ${seasons} · buchi europei ${buchi.length}` + (buchi.length ? ' → ' + JSON.stringify(buchi) : '') + ` · errori pagina ${errors.length}`);
errors.slice(0, 5).forEach(e => console.log('  pageerror', e));
await browser.close(); srv.close();
process.exit(0);
