#!/usr/bin/env node
/* [tuta del mister a bordo campo, PO 14/12 «si vedono le mutande e si muove mentre parla»] SONDA FOTOGRAFICA + MISURA DELL'ONDEGGIAMENTO.
   Guardiano (npm run tuta-876, CPM_GIUDICA=1): braccio VERDE = fascia della vita nel colore dei pantaloni e mani/testa ferme (<= 1,5 cm in 3 s);
   braccio ROSSO (CPM_FLAG=__CPM_NO_G876V,__CPM_NO_G876F) = fascia diversa dai pantaloni e mani che si muovono (> 5 cm): il guardiano lo vede.
   Apre la scena del mister a bordo campo (salvataggio S12, corpi accesi, 412x915), aspetta la fine della regia e: (1) fotografa la tela
   in out/foto-tuta-876/<braccio>.png; (2) legge dal testimone __CPM_BC876W.mov l'escursione della testa e del bacino in 3 s (cm del corpo).
   Braccio da env CPM_FLAG (es. __CPM_NO_GTUTA876). */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const OUT = new URL('./out/foto-tuta-876/', import.meta.url); fs.mkdirSync(OUT, { recursive: true });
const nome = process.env.CPM_NOME || 'dopo', flag = process.env.CPM_FLAG || null;
const srv = await startServer(); const url = `http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`; const b = await launchBrowser();
const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 }); const page = await ctx.newPage(); await installCdnRoutes(page);
const pe = []; page.on('pageerror', e => pe.push(String(e.message).slice(0, 160)));
await page.addInitScript(([s, f]) => { window.__CPM_BC876 = 1; if (f) for (const k of f.split(',')) { const [a, v] = k.split('='); window[a] = v ? +v : 1; } localStorage.setItem('cpm-v3', JSON.stringify(s)); }, [save, flag]);
await page.goto(url, { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 90000 }); await sleep(1200);
try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 60000 }); await sleep(2500);
await page.evaluate(() => window.__CPM_CAREER.dismiss()); await sleep(800);
if (!(await page.evaluate(() => !!window.__CPM_BC876W))) { await page.evaluate(() => window.__CPM_CAREER.bordoCampo876(true)); await sleep(800); }
await page.waitForFunction(() => window.__CPM_BC876W && window.__CPM_BC876W.pronta, null, { timeout: 90000 }).catch(async e => { console.log("NON PRONTA", JSON.stringify(await page.evaluate(() => ({ w: window.__CPM_BC876W, c: window.__CPM_CAREER.compito876(), s: !!document.querySelector("[data-cpm=bordocampo876]") }))), pe); throw e; });
await page.waitForFunction(() => window.__CPM_BC876W && window.__CPM_BC876W.fine, null, { timeout: 180000 });
await page.evaluate(() => { const w = window.__CPM_BC876W; w.mov = { chiedi: true }; });
const t0 = await page.evaluate(() => window.__CPM_BC876W.t);
await page.waitForFunction((t) => window.__CPM_BC876W.t >= t + 3, t0, { timeout: 240000 });
const st = await page.evaluate(() => JSON.parse(JSON.stringify(window.__CPM_BC876W)));
const el = await page.$('[data-cpm="bordocampo876"]'); const bb = await el.boundingBox();
await page.screenshot({ path: new URL(nome + '.png', OUT).pathname, clip: { x: bb.x, y: bb.y, width: bb.width, height: Math.min(bb.height, 430) } });
console.log(nome, JSON.stringify({ abito: st.abito, clip: st.clip, vita: st.vita, mov: st.mov, pe }));
let esito = 0;
if (process.env.CPM_GIUDICA) { const v = st.vita || {}, m = st.mov || {}, mx = Math.max(m.hand_l || 0, m.hand_r || 0, m.head || 0), rosso = !!flag;
  const vitaOk = v.cintura && v.cintura === v.pantaloni && v.chiusa, fermo = mx <= 1.5, mosso = mx > 5, ok = pe.length === 0 && (rosso ? (!vitaOk && mosso) : (vitaOk && fermo));
  console.log(`${ok ? '✅' : '❌'} braccio ${rosso ? 'ROSSO' : 'VERDE'}: fascia ${v.cintura} pantaloni ${v.pantaloni} vita chiusa ${v.chiusa} · escursione max ${mx} cm in 3 s · errori ${pe.length}`); esito = ok ? 0 : 1; }
await b.close(); srv.close(); process.exit(esito);
