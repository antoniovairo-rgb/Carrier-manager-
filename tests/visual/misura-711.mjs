#!/usr/bin/env node
/* [giro 711 PO-930] SONDA: salti del pallone a fine arco firmati `vincitore` (contrasto difensivo, giro 31) ed `esito:deflect`
   (post-arco dei fallimenti). Pagina nuova per caso, corpi accesi, teatro attivo. Forza la scena, risolve con l'esito chiesto e
   legge il varco __CPM_BJ478 a soglia bassa (CPM_BJMIN, default 1). Per ogni riga di quei due scrittori stampa distanza, tempo di
   scena del fotogramma, velocita' che servirebbe (d/dt) e chi scriveva il fotogramma prima.
   CPM_CASI=gi:azione:esito,... (esito s|f; default: scelti dal DB, 4 difensive x2 esiti + 4 tiri falliti)
   CPM_CPU=3 (rallentamento)  CPM_DTREAL=1 (tempo di scena reale, tetto 0,3 s)  CPM_ARMI=__CPM_NO_G711,...  CPM_JSON=<file> */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
const BJMIN = +(process.env.CPM_BJMIN || 1);
const ARMI = (process.env.CPM_ARMI || '').split(',').filter(Boolean);
const CPU = +(process.env.CPM_CPU || 3), DTREAL = process.env.CPM_DTREAL === '1';
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
let CASI;
if (process.env.CPM_CASI) CASI = process.env.CPM_CASI.split(',').map(x => x.split(':'));
else {
  const p0 = await b.newPage(); await installCdnRoutes(p0); await openMatch(p0, port, { skipLoadAll: true, name: 'Fine711' });
  const L = await p0.evaluate(() => SITUATIONS.map((s, i) => ({ i, def: s.type === 'def', t: String((s.intent && (s.intent.type || s.intent)) || ''), n: (s.actions || []).length })));
  await p0.close();
  const def = L.filter(s => s.def).filter((_, k) => k % 7 === 0).slice(0, 4), tiri = L.filter(s => !s.def && /shot/.test(s.t)).filter((_, k) => k % 5 === 0).slice(0, 4);
  CASI = [...def.flatMap(s => [[s.i, 0, 's'], [s.i, 0, 'f']]), ...tiri.map(s => [s.i, 0, 'f'])];
}
console.log('casi: ' + CASI.map(c => c.join(':')).join(' '));
const righe = [];
for (const [gs, as, es] of CASI) {
  const gi = +gs, ai = +as;
  const page = await b.newPage({ viewport: { width: 380, height: 300 } }); await installCdnRoutes(page);
  await page.addInitScript(([m, armi, dtr]) => { window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_BJMIN = m; if (dtr) window.__CPM_DTREAL = 1; for (const a of armi) window[a] = 1; }, [BJMIN, ARMI, DTREAL]);
  if (CPU > 1) { const c = await page.context().newCDPSession(page); await c.send('Emulation.setCPUThrottlingRate', { rate: CPU }); }
  try {
    await openMatch(page, port, { skipLoadAll: true, name: 'Fine711' }); await sleep(1500);
    await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, { timeout: 60000 }).catch(() => {});
    await page.evaluate(g => { window.__CPM_FORCE_SIT(g, false); window.__CPM_FROZEN = false; }, gi);
    await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'hl_choose', { timeout: 30000 }).catch(() => {});
    await sleep(800);
    await page.evaluate(() => { window.__CPM_BJ478 = []; window.__CPM_W711 = []; });
    await page.evaluate(([a, e]) => { window.__CPM_FORCE_OUTCOME = e === 's' ? 'success' : 'fail'; window.__CPM_RESOLVE(a); }, [ai, es]);
    for (let i = 0; i < 40; i++) { await sleep(500); const ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()); if (i > 8 && ph !== 'hl_result') break; }
    const W = await page.evaluate(() => ({ v: window.__CPM_BJ478 || [], w: window.__CPM_W711 || [] }));
    const sel = W.v.filter(v => /vincitore|esito:deflect/.test(v.src + ' ' + (v.tutti || '')) && !v.mask && !v.nascosto);
    console.log(`gi${gi}:${ai}:${es} · varco ${W.v.length} · vincitore/esito scoperti ${sel.length}` + (W.w.length ? ` · testimone ${JSON.stringify(W.w.slice(0, 6))}` : ''));
    for (const v of sel) { righe.push({ caso: `gi${gi}:${ai}:${es}`, ...v }); console.log(`   ${String(v.d).padStart(5)}u · dt ${v.dt} · v ${(v.d / Math.max(v.dt || 0.05, 0.001)).toFixed(0)} u/s · ${v.ph} · ${v.src}${v.tutti ? ' (' + v.tutti + ')' : ''} · prima ${v.prima ? v.prima.s + ' ar ' + v.prima.ar + ' d ' + v.prima.d : '-'}`); }
  } catch (e) { console.log(`gi${gi}:${ai}:${es} · ERRORE ${e.message}`); }
  await page.close();
}
await b.close(); srv.close();
const vmax = righe.reduce((m, r) => Math.max(m, r.d / Math.max(r.dt || 0.05, 0.001)), 0), dmax = righe.reduce((m, r) => Math.max(m, r.d), 0);
console.log(`\nRIEPILOGO ${righe.length} righe vincitore/esito scoperte >= ${BJMIN} u · distanza max ${dmax.toFixed(1)} u · velocita' max ${vmax.toFixed(0)} u/s`);
if (process.env.CPM_JSON) fs.writeFileSync(process.env.CPM_JSON, JSON.stringify(righe));
