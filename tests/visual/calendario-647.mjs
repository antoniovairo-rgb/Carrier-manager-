#!/usr/bin/env node
/* [giro 647 PO-812] GUARDIANO: la griglia «Stagione N — calendario» distingue le coppe dal campionato. Verde col gioco, rosso con __CPM_NO_G647.
   Difetto (giro 634): le gare di coppa sembravano di campionato (stessa avversaria due volte, «· c» due volte di fila), la legenda non
   nominava le coppe, e nelle settimane con due gare la seconda (spesso l'europea) non si vedeva.
   Misura su save-190 (34 di lega, 3 di coppa, 7 europee, 7 settimane con due gare), a 412x915:
   · ogni settimana che ha una gara di coppa/europea/nazionale porta il segno giusto (C/E/N) in casella;
   · ogni settimana con due gare mostra la seconda (riga «seconda647»);
   · nessuna casella con un segno senza gara non di campionato; la legenda nomina C/E/N.
   Rosso: zero segni, zero seconde gare, legenda muta. Foto in out/calendario-647[-rosso].png. Uso: node calendario-647.mjs */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const seg = t => t === 'cup' ? 'C' : (t === 'euro' || t === 'euro_group') ? 'E' : t === 'national' ? 'N' : '';
/* atteso, dal salvataggio: per settimana l'insieme dei segni non di campionato e il numero di gare */
const att = {}; for (const m of SAVE.player.calendar || []) { if (!m || !m.week) continue; const a = att[m.week] || (att[m.week] = { n: 0, s: [] }); a.n++; if (seg(m.type)) a.s.push(seg(m.type)); }
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function giro(rosso) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
  const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 140)));
  await page.addInitScript(o => { window.__CPM_GLB = false; if (o.r) window.__CPM_NO_G647 = 1; localStorage.setItem('cpm-v3', JSON.stringify(o.s)); }, { s: SAVE, r: rosso });
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 60000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(2000);
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await page.evaluate(() => window.__CPM_CAREER.goTab('calendar')); await sleep(1500);
  const r = await page.evaluate(() => {
    const celle = [...document.querySelectorAll('div')].filter(d => d.parentElement && (getComputedStyle(d.parentElement).gridTemplateColumns || '').split(' ').length === 6 && /^\d+/.test((d.innerText || '').trim()));
    const out = {}; for (const c of celle) { const w = +(c.innerText || '').trim().split('\n')[0]; if (!w || out[w]) continue;
      out[w] = { segni: [...c.querySelectorAll('[data-cpm="segno647"]')].map(x => x.getAttribute('data-tipo')).filter(Boolean).sort(), seconda: !!c.querySelector('[data-cpm="seconda647"]'), testo: (c.innerText || '').replace(/\s+/g, ' ').trim(), fuori: c.scrollWidth > c.clientWidth + 1 }; }
    const leg = document.querySelector('[data-cpm="legenda647"]');
    return { celle: out, legenda: leg ? leg.innerText : null };
  });
  const cal = await page.locator('[data-cpm="cella647"]').first(); if (await cal.count()) await cal.scrollIntoViewIfNeeded().catch(() => {});
  await page.screenshot({ path: new URL('./out/calendario-647' + (rosso ? '-rosso' : '') + '.png', import.meta.url).pathname }).catch(() => {});
  await page.evaluate(() => { const g = document.querySelector('[data-cpm="cella647"]') || [...document.querySelectorAll('div')].find(d => /^\s*38\s*$/.test((d.firstChild && d.firstChild.textContent) || '')); const c = g ? g.parentElement : null; if (c) c.lastElementChild.scrollIntoView({ block: 'center' }); }).catch(() => {}); await sleep(400);
  await page.evaluate(() => { const l = [...document.querySelectorAll('.cpm-leggi289')].find(d => /vuota = settimana/.test(d.textContent || '')); if (l) l.scrollIntoView({ block: 'center' }); }).catch(() => {}); await sleep(400);
  await page.screenshot({ path: new URL('./out/calendario-647' + (rosso ? '-rosso' : '') + '-b.png', import.meta.url).pathname }).catch(() => {});
  r.errori = errs.slice(0, 3); await page.close(); return r;
}
fs.mkdirSync(new URL('./out/', import.meta.url), { recursive: true });
const V = await giro(false), R = await giro(true);
await b.close(); srv.close();
const conta = (X) => { let segni = 0, giusti = 0, seconde = 0, attSeg = 0, attSec = 0, falsi = 0, fuori = 0; const sbagli = [];
  for (const [w, a] of Object.entries(att)) { const c = X.celle[w]; if (!c) { sbagli.push('sett. ' + w + ' non letta'); continue; }
    const s = [...a.s].sort().join(''); attSeg += a.s.length; segni += c.segni.length; if (s === c.segni.join('')) giusti++; else sbagli.push(`sett. ${w}: segni «${c.segni.join('')}» attesi «${s}»`);
    if (a.n > 1) { attSec++; if (c.seconda) seconde++; else sbagli.push(`sett. ${w}: seconda gara assente («${c.testo}»)`); } }
  for (const [w, c] of Object.entries(X.celle)) { if (!att[w] && c.segni.length) falsi++; if (c.fuori) fuori++; }
  return { segni, attSeg, giusti, settimane: Object.keys(att).length, seconde, attSec, falsi, fuori, sbagli: sbagli.slice(0, 6) }; };
const cv = conta(V), cr = conta(R);
console.log('VERDE ' + JSON.stringify({ ...cv, legenda: V.legenda, errori: V.errori }));
console.log('ROSSO ' + JSON.stringify({ ...cr, legenda: R.legenda, errori: R.errori }));
const g = [];
if (cv.giusti !== cv.settimane) g.push('verde: segni sbagliati ' + JSON.stringify(cv.sbagli));
if (cv.seconde !== cv.attSec || cv.attSec < 1) g.push('verde: seconde gare ' + cv.seconde + '/' + cv.attSec);
if (cv.falsi) g.push('verde: ' + cv.falsi + ' caselle con un segno senza gara');
if (cv.fuori) g.push('verde: ' + cv.fuori + ' caselle col testo che esce');
if (!/C coppa nazionale/.test(V.legenda || '') || !/E coppa europea/.test(V.legenda || '')) g.push('verde: legenda senza le coppe');
if (V.errori.length) g.push('verde: errori di pagina ' + V.errori.join(' | '));
if (cv.attSeg < 3) g.push('verde: il salvataggio non ha gare di coppa da misurare (cieco)');
if (!(cr.segni === 0 && cr.seconde === 0 && !R.legenda)) g.push('rosso: il difetto non si vede ' + JSON.stringify(cr));
if (g.length) { console.log('❌ calendario-647'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log(`✅ calendario-647 verde (${cv.attSeg} segni di coppa giusti su ${cv.settimane} settimane, ${cv.seconde}/${cv.attSec} seconde gare, legenda) e il rosso si vede`);
