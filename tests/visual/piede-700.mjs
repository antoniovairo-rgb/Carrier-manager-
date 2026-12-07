#!/usr/bin/env node
/* [giro 700 PO-899] GUARDIANO «il pallone rotola al piede, non salta».
   All'armo di un tiro/passaggio dell'eroe (corpi accesi) l'aggancio al piede (src/12, `_cgKickContact`) portava il pallone sul
   punto d'attesa davanti all'eroe con guadagno min(aDt*24,1): sotto i 24 fps un passo intero, cioe' 2-2,4 u in un fotogramma
   (misurato in partita vera dal censimento del giro 691). La scena forzata arma col pallone gia' al piede, quindi qui si provoca:
   `__CPM_SPOSTA700`=2,4 sposta il pallone di 2,4 u di lato al primo fotogramma del caricamento. Testimone `__CPM_K700` per scena:
   passo massimo fuori dalla finestra del contatto (`max`, con aDt), residuo dal punto d'attesa all'ultimo fotogramma (`res`).
   VERDE: provocazione vista, velocita' di scena del pallone fuori dal contatto <= 20 u/s (un pallone che rotola; il passo intero di prima
   dava 40-80 u/s) e residuo <= 0,7 u (il piede arriva comunque al pallone).
   ROSSO: CPM_NO_G700=1 (→ __CPM_NO_G700, guadagno di prima) deve FALLIRE sul passo.
   CPM_CASI=gi:azione,...  (default tre tiri e un passaggio). */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
const CASI = (process.env.CPM_CASI || '0:0,2:0,12:0,0:1').split(',').map(x => x.split(':'));
const ROSSO = process.env.CPM_NO_G700 === '1';
const SPOSTA = +(process.env.CPM_SPOSTA700 || 2.4);
const CPU = +(process.env.CPM_CPU700 || 3);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const out = [];
for (const [gs, as] of CASI) {
  const gi = +gs, ai = +as;
  const page = await b.newPage({ viewport: { width: 380, height: 300 } }); await installCdnRoutes(page);
  const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  /* il difetto vive sotto i 24 fps (aDt >= 0,042): la CPU della pagina si rallenta (CPM_CPU700, default 3x) per stare li' anche sul banco veloce */
  if (CPU > 1) { try { const c = await page.context().newCDPSession(page); await c.send('Emulation.setCPUThrottlingRate', { rate: CPU }); } catch (e) { errs.push('cpu: ' + e.message); } }
  await page.addInitScript(([r, q]) => { window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_SPOSTA700 = q; if (r) window.__CPM_NO_G700 = 1; }, [ROSSO, SPOSTA]);
  let W = null;
  try {
    await openMatch(page, port, { skipLoadAll: true, name: 'Piede700' }); await sleep(1500);
    await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, { timeout: 60000 }).catch(() => {});
    await page.evaluate(g => { window.__CPM_K700 = {}; window.__CPM_FORCE_SIT(g, false); window.__CPM_FROZEN = false; }, gi);
    await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'hl_choose', { timeout: 30000 }).catch(() => {});
    await sleep(800);
    await page.evaluate(a => { window.__CPM_K700 = {}; window.__CPM_SPOSTA700F = 0; window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_RESOLVE(a); }, ai);
    for (let i = 0; i < 40; i++) { await sleep(500); const ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()); if (i > 6 && ph !== 'hl_result') break; }
    W = await page.evaluate(() => ({ k: window.__CPM_K700 || {}, f: window.__CPM_SPOSTA700F | 0 }));
  } catch (e) { errs.push('sonda: ' + e.message); }
  await page.close();
  const sc = W && Object.values(W.k).filter(w => w.n >= 3).sort((a, b) => b.n - a.n)[0];
  const r = { tag: `gi${gi}:${ai}`, prova: W ? W.f : 0, n: sc ? sc.n : 0, d0: sc ? sc.d0 : null, passo: sc ? sc.max : null, v: sc ? sc.v : null, dt: sc ? sc.dt : null, aT: sc ? sc.aT : null, contatto: sc ? sc.maxU : null, residuo: sc ? sc.res : null, errori: errs.length };
  out.push(r); console.log(JSON.stringify(r));
}
await b.close(); srv.close();
const err = []; const ok = (c, m) => { if (!c) err.push(m); console.log((c ? 'ok   ' : 'NO   ') + m); };
const buone = out.filter(r => r.prova > 0 && r.n >= 3);
ok(buone.length >= 3, `scene con l'aggancio al piede e la provocazione vista: ${buone.length}/${out.length}`);
for (const r of out) ok(!r.errori, `${r.tag}: nessun errore di pagina (${r.errori})`);
for (const r of buone) {
  ok(r.v != null && r.v <= 20, `${r.tag}: il pallone rotola al piede (velocita' di scena massima ${r.v} u/s; passo massimo ${r.passo} u con aDt ${r.dt}, aT ${r.aT}, partenza a ${r.d0} u)`);
  ok(r.residuo != null && r.residuo <= 0.7, `${r.tag}: al contatto il pallone e' al piede (residuo ${r.residuo} u)`);
}
console.log(ROSSO ? '\nBRACCIO ROSSO CPM_NO_G700 (guadagno di prima)' : '');
if (err.length) { console.log(`PIEDE 700: FALLITO (${err.length})${ROSSO ? ' — atteso col rosso' : ''}`); process.exit(1); }
console.log('PIEDE 700: PASS'); process.exit(0);
