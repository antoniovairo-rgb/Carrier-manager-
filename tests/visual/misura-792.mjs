/* [giro 792 PO-1021] SONDA-GUARDIANO: lo scatto della camera che ASPETTA lo stacco nero (7.471), scene forzate (CPM_VERE=1: partite vere), corpi spenti (CPM_GLB=1 li accende), CPU 4x.
   Il testimone `__CPM_CAM792` (solo sonde) registra ogni scatto che segue un'attesa: opacita' VERA dello stacco (getComputedStyle su
   `data-cut758`) nel fotogramma dello scatto, tempo dell'animazione, attesa in ms di parete, richieste ripetute, scatto forzato.
   Verde = ogni scatto dopo attesa a nero >= 0,9, con almeno CPM_MIN (4) scatti giudicati (sotto = cieco, esce 2).
   Variabili: CPM_SCENES (22), CPM_CPU (4), CPM_BUDGET_MS (480000), CPM_JSON (file), CPM_NO_G792=1 (braccio rosso: 120 ms di parete). */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep, matchPhase, forceSituation } from './lib/harness.mjs';
import fs from 'node:fs';
const TARGET = +(process.env.CPM_SCENES || 22), BUDGET = +(process.env.CPM_BUDGET_MS || 480000);
const CPU = +(process.env.CPM_CPU || 4), NO = process.env.CPM_NO_G792 === '1', MIN = +(process.env.CPM_MIN || 4);
const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
const page = await b.newPage({ viewport: { width: 412, height: 915 } });
await installCdnRoutes(page);
const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
if (CPU > 1) { const cdp = await page.context().newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU }); }
await page.addInitScript(([no, glb]) => { window.__CPM_GLB = glb; window.__CPM_CINE = 1; window.__CPM_PRESENT = 1; window.__CPM_CAM792 = []; if (no) window.__CPM_NO_G792 = 1; try { localStorage.setItem('cpm-devtools', '1'); localStorage.setItem('cpm-match-speed', '2'); } catch (e) {} }, [NO, process.env.CPM_GLB === '1']);
let righe = [], partita = 1;
const raccogli = async () => { try { const r = await page.evaluate(() => (window.__CPM_CAM792 || []).splice(0)); righe = righe.concat(r.map(x => ({ ...x, p: partita, gi: FORZA ? GIS[(scene - 1 + GIS.length) % GIS.length] : null }))); } catch (e) {} };
await openMatch(page, port, { skipLoadAll: true }); await sleep(700);
let scene = 0; const t0 = Date.now();
/* Di default scene FORZATE (CPM_GI, esito CPM_ESITO): tiri sbagliati, parati o murati, che armano lo stacco d'esito (misurato:
   11 scene su 40 con esito fallito, tutte con attesa). CPM_VERE=1: partite vere (1 stacco d'esito ogni 3-4 scene). */
const FORZA = process.env.CPM_VERE !== '1', GIS = (process.env.CPM_GI || '2,5,6,7,9,11,12,13,14,15,23').split(',').map(Number), ESITI = (process.env.CPM_ESITO || 'fail').split(',');
if (FORZA) for (let n = 0; scene < TARGET && Date.now() - t0 < BUDGET; n++) {
  const gi = GIS[n % GIS.length], es = ESITI[Math.floor(n / GIS.length) % ESITI.length];
  await page.evaluate(e => { window.__CPM_FORCE_OUTCOME = e; }, es).catch(() => {});
  await forceSituation(page, gi, { settle: 300, choose: true }).catch(() => {});
  /* si aspetta l'EVENTO (scelta aperta), non un tempo fisso: con corpi accesi e CPU 3x 900 ms non bastano */
  await page.waitForFunction(() => { try { return window.__CPM_PHASE && window.__CPM_PHASE() === 'hl_choose'; } catch (e) { return false; } }, { timeout: 20000 }).catch(() => {});
  await sleep(500);
  await page.evaluate(() => window.__CPM_RESOLVE && window.__CPM_RESOLVE(0)).catch(() => {});
  await page.waitForFunction(() => { try { return (window.__CPM_CAM792 || []).length > 0; } catch (e) { return false; } }, { timeout: 9000 }).catch(() => {});
  await sleep(400); scene++; await raccogli();
}
while (!FORZA && scene < TARGET && Date.now() - t0 < BUDGET) {
  const ph = await matchPhase(page);
  if (ph === 'ended' || ph === 'ceremony' || ph === 'shootout' || ph == null) { await raccogli(); partita++; await openMatch(page, port, { skipLoadAll: true }); await sleep(700); continue; }
  if (ph === 'playing') await page.evaluate(() => { window.__CPM_QUEUE_REACTIVE && window.__CPM_QUEUE_REACTIVE(); });
  let ok = false, tMove = 0; const tW = Date.now();
  while (Date.now() - tW < 30000) {
    const f = await matchPhase(page);
    if (f === 'hl_choose') { ok = true; break; }
    if (f === 'ended' || f === 'ceremony' || f === 'shootout' || f == null) break;
    if (f === 'hl_move') { if (!tMove) tMove = Date.now(); else if (Date.now() - tMove > 9000) { await page.keyboard.press('0').catch(() => {}); tMove = 0; } } else tMove = 0;
    await sleep(250);
  }
  if (!ok) { await sleep(600); continue; }
  /* nelle partite vere l'esito si forza riuscito (CPM_ESITO_VERO, default success): gol e parate sono gli esiti che armano lo stacco d'esito */
  if (process.env.CPM_ESITO_VERO !== 'naturale') await page.evaluate(e => { window.__CPM_FORCE_OUTCOME = e; }, process.env.CPM_ESITO_VERO || 'success').catch(() => {});
  await page.evaluate(() => window.__CPM_RESOLVE && window.__CPM_RESOLVE(0)).catch(() => {});
  await page.waitForFunction(() => { try { return !window.__CPM_PHASE || window.__CPM_PHASE() !== 'hl_result'; } catch (e) { return true; } }, { timeout: 25000 }).catch(() => {});
  scene++; await sleep(250); await raccogli();
}
await raccogli(); await b.close(); srv.close();
/* Il giudice e' l'OPACITA' VERA del nero nel fotogramma in cui la camera scatta dopo l'attesa: coperto = >= 0,9. */
let scop = 0;
for (const r of righe) { const v = r.op != null && r.op >= 0.9; if (!v) scop++; console.log(`  ${r.gi != null ? 'gi' + r.gi : 'p' + r.p} sk ${r.k} · ${r.ph} · ${r.src} · salto ${String(r.d).padStart(5)} u · nero ${r.op} · animazione ${r.ag}/${r.dur} ms · attesa ${r.att} ms · richieste ${r.r + 1}${r.forz ? ' FORZATO' : ''} · fotogramma ${r.fd} ms · ${v ? 'coperto' : 'SCOPERTO'}`); }
console.log(`\nscatti dopo attesa ${righe.length} · SCOPERTI ${scop} · scene ${scene} · partite ${partita}${NO ? ' · BRACCIO ROSSO (120 ms di parete)' : ''} · errori ${errs.length}${errs.length ? ' · ' + errs.slice(0, 3).join(' | ') : ''}`);
if (process.env.CPM_JSON) fs.writeFileSync(process.env.CPM_JSON, JSON.stringify(righe));
process.exit(righe.length < MIN ? 2 : (scop ? 1 : 0));
