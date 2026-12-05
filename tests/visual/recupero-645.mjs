#!/usr/bin/env node
/* [giro 645 PO-821] GUARDIANO «il fischio arriva sempre dal cronometro». Il fischio aveva due porte: il cronometro (src/15, 93' col
   recupero 202) e la fine dell'ultimo highlight in handleContinue (_fine500), che fischiava gia' dal 90'. Il giro 636 l'ha fatta
   aspettare il DEBITO delle scene; senza debito fischiava ancora fra il 90' e il 92' e la partita perdeva il recupero.
   Il caso non nasce da solo nelle partite del banco (sonda-645: 0 su 36 partite vere), quindi si PROVOCA: partita vera dal salvataggio
   S12 (autoplay, seme fisso), debito spento in entrambi i bracci (__CPM_NO_TEMPO138: il caso «senza debito»); dentro il primo
   highlight (cronometro fermo) il minuto passa al 90' (__CPM_SALTA297) e quell'highlight diventa l'ultimo (__CPM_SET_NUMHL(1)).
   VERDE: l'highlight si gioca dopo il 90', il fischio arriva dal cronometro (__CPM_FINE202) a 93 o oltre, la porta dell'highlight
   non fischia mai (__CPM_FINE645 vuoto). ROSSO (__CPM_NO_G645): fischio dalla porta dell'highlight prima del 93'. */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const srv = await startServer(); const b = await launchBrowser(); const esito = {};
async function gioca(rosso) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript(s => { window.__CPM_GLB = false; window.__CPM_REC = true; window.__CPM_NO_TEMPO138 = 1; if (s.r) window.__CPM_NO_G645 = 1; localStorage.setItem('cpm-match-speed', '2'); const c = { ...s }; delete c.r; localStorage.setItem('cpm-v3', JSON.stringify(c)); }, { ...save, r: rosso });
  await page.goto(`http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(1500);
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await page.evaluate(() => window.__CPM_CAREER.playMatch());
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 60000 }).catch(() => {});
  await page.evaluate(() => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: 2021, policy: 'seeded', tickMs: 150 }));
  /* si aspetta il PRIMO highlight; dentro la scena (cronometro fermo) si porta il minuto al 90' e lo si dichiara l'ultimo */
  await page.waitForFunction(() => /^hl_/.test(window.__CPM_PHASE()), null, { timeout: 200000 }).catch(() => {});
  await page.evaluate(() => { window.__CPM_SALTA297(90); window.__CPM_SET_NUMHL(1); });
  const t0 = Date.now(); let ph = '', hlDopo90 = 0, fasi = [];
  while (Date.now() - t0 < 300000) {
    const s = await page.evaluate(() => ({ f: window.__CPM_PHASE(), c: window.__CPM_CLOCK() | 0 }));
    ph = s.f; if (/^hl_/.test(s.f) && s.c >= 90) hlDopo90 = Math.max(hlDopo90, s.c);
    const k = s.f + '@' + s.c; if (fasi[fasi.length - 1] !== k) fasi.push(k);
    if (ph === 'ended' || ph === 'ceremony') break; await sleep(300);
  }
  const r = await page.evaluate(() => ({ fine202: window.__CPM_FINE202 | 0, fine645: window.__CPM_FINE645 || null, clock: window.__CPM_CLOCK() | 0 }));
  const e = { braccio: rosso ? 'rosso' : 'verde', fase: ph, hlDopo90, ...r, fasi: fasi.slice(-14).join(' ') };
  console.log(JSON.stringify(e)); await ctx.close(); return e;
}
for (const rosso of [false, true]) { for (let t = 0; t < 2; t++) { const e = await gioca(rosso); esito[rosso ? 'rosso' : 'verde'] = e; if (e.hlDopo90) break; } }
await b.close(); srv.close();
const V = esito.verde, R = esito.rosso, g = [];
const fine = (e) => e.fase === 'ended' || e.fase === 'ceremony';
if (!(fine(V) && V.hlDopo90 >= 90 && V.fine202 >= 93 && !V.fine645)) g.push('verde: ' + JSON.stringify(V));
if (!(fine(R) && R.hlDopo90 >= 90 && R.fine645 && R.fine645.min < 93 && !R.fine202)) g.push('rosso (il difetto non si vede): ' + JSON.stringify(R));
if (g.length) { console.log('❌ recupero-645'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log(`✅ recupero-645 verde: highlight al ${V.hlDopo90}', fischio dal cronometro al ${V.fine202}' (rosso: fischio dall'highlight al ${R.fine645.min}')`);
