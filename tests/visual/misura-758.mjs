/* [giro 758 PO-931] SONDA: lo scatto di scena del pallone (scrittore `scena`) nell'apertura degli highlight, partite vere.
   Per ogni fotogramma di `hl_intro` registra (testimone `__CPM_SC758`, solo sonde): chi ha scritto il pallone, di quanto,
   da quanti ms e' partito lo stacco nero, chiave di scena. Variabili: CPM_SCENES (6), CPM_DT758=1 (tempo di scena reale,
   `__CPM_DTREAL`), CPM_CPU (3), CPM_BUDGET_MS (420000), CPM_JSON (file), CPM_NO_G758=1 (braccio rosso). */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep, matchPhase } from './lib/harness.mjs';
import fs from 'node:fs';
const TARGET = +(process.env.CPM_SCENES || 6), BUDGET = +(process.env.CPM_BUDGET_MS || 420000);
const DT = process.env.CPM_DT758 === '1', CPU = +(process.env.CPM_CPU || 3), NO = process.env.CPM_NO_G758 === '1';
const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
const page = await b.newPage({ viewport: { width: 412, height: 915 } });
await installCdnRoutes(page);
const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
if (CPU > 1) { const cdp = await page.context().newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU }); }
await page.addInitScript(([dt, no]) => { window.__CPM_GLB = true; window.__CPM_CINE = 1; window.__CPM_PRESENT = 1; window.__CPM_REC = true; window.__CPM_SC758 = []; window.__CPM_BJMIN = 2; if (dt) window.__CPM_DTREAL = 1; if (no) window.__CPM_NO_G758 = 1; try { localStorage.setItem('cpm-devtools', '1'); localStorage.setItem('cpm-match-speed', '2'); } catch (e) {} }, [DT, NO]);
let righe = [], partita = 1, attese = [];
const raccogli = async () => { try { const r = await page.evaluate(() => ({ a: (window.__CPM_SC758 || []).splice(0), b: (window.__CPM_P758 || []).splice(0) })); righe = righe.concat(r.a.map(x => ({ ...x, p: partita }))); attese = attese.concat(r.b); } catch (e) {} };
await openMatch(page, port, { skipLoadAll: true }); await sleep(700);
let scene = 0; const t0 = Date.now();
while (scene < TARGET && Date.now() - t0 < BUDGET) {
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
  await page.evaluate(() => window.__CPM_RESOLVE && window.__CPM_RESOLVE(0)).catch(() => {});
  await page.waitForFunction(() => { try { return !window.__CPM_PHASE || window.__CPM_PHASE() !== 'hl_result'; } catch (e) { return true; } }, { timeout: 25000 }).catch(() => {});
  scene++; await sleep(250); await raccogli();
}
await raccogli(); await b.close(); srv.close();
/* Il giudice e' l'OPACITA' VERA del nero a fine fotogramma (getComputedStyle sullo stacco `blackCut`), non la finestra
   `max(300, durata)` del censimento, che conta come coperta anche la dissolvenza d'uscita (opaco solo fra 18% e 52%).
   Si giudicano: il fotogramma del ri-taglio dei corpi (`rs`) e quello dello scatto del pallone (`scena`, >= 2 u),
   tranne la prima immagine della scena (`ap`: il fotogramma prima non era a schermo). Coperto = opacita' >= 0,9. */
const sc = righe.filter(r => !r.ap && (r.rs || (/(^|\+)scena(\+|$)/.test(r.src) && r.d >= 2)));
let scop = 0;
for (const r of sc) { const v = r.op != null && r.op >= 0.9; if (!v) scop++; console.log(`  p${r.p} sk ${r.pk} · ${r.rs ? 'ri-taglio corpi' : 'scatto pallone '} · ${String(r.d).padStart(5)} u · nero ${r.op} · stacco da ${String(r.cut).padStart(6)} ms (dur ${r.cd}) · ${v ? 'coperto' : 'SCOPERTO'} · dt ${r.dt}`); }
if (attese.length) console.log(`attese del ri-taglio: ${attese.length} · ${attese.map(a => a.att + ' ms/' + a.r + (a.pieno ? '' : ' FORZATO')).join(' · ')}`);
const nRs = sc.filter(r => r.rs).length, nBall = sc.length - nRs;
console.log(`\nri-tagli dei corpi ${nRs} · scatti del pallone ${nBall} · SCOPERTI ${scop} · fotogrammi d'apertura ${righe.length} · scene ${scene} · partite ${partita}${NO ? ' · BRACCIO ROSSO' : ''}${DT ? ' · tempo di scena reale' : ''} · errori ${errs.length}`);
if (process.env.CPM_JSON) fs.writeFileSync(process.env.CPM_JSON, JSON.stringify(righe));
process.exit(nRs < 2 ? 2 : (scop ? 1 : 0));
