#!/usr/bin/env node
/* [giro 700 PO-899] SONDA: all'armo dell'arco d'esito il pallone salta di ~2 u verso il piede (voce del giro 691).
   Per ogni scena (pagina nuova, corpi accesi, teatro attivo) forza la situazione, risolve con esito riuscito e legge il varco
   __CPM_BJ478 a soglia bassa (__CPM_BJMIN, default 0,8 u): ogni fotogramma in cui il pallone si sposta di piu' della soglia,
   col tempo d'arco, lo scrittore e il passo di scena. Stampa le righe in hl_result con l'arco armato e il tempo d'arco < 0
   (caricamento) e la velocita' di scena che servirebbe (d/dt).
   CPM_CASI=gi:azione,...  CPM_BJMIN=0.8  CPM_ARMI=__CPM_NO_KICKREV,... (interruttori da accendere, per l'attribuzione)
   CPM_JSON=<file> scrive le righe grezze. */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
const CASI = (process.env.CPM_CASI || '0:0,2:0,12:0,0:1,2:1,12:1').split(',').map(x => x.split(':'));
const BJMIN = +(process.env.CPM_BJMIN || 0.8);
const ARMI = (process.env.CPM_ARMI || '').split(',').filter(Boolean);
const CPU = +(process.env.CPM_CPU || 0);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const righe = [];
for (const [gs, as] of CASI) {
  const gi = +gs, ai = +as;
  const page = await b.newPage({ viewport: { width: 380, height: 300 } }); await installCdnRoutes(page);
  await page.addInitScript(([m, armi]) => { window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_BJMIN = m; for (const a of armi) window[a] = 1; }, [BJMIN, ARMI]);
  if (CPU > 1) { const c = await page.context().newCDPSession(page); await c.send('Emulation.setCPUThrottlingRate', { rate: CPU }); }
  try {
    await openMatch(page, port, { skipLoadAll: true, name: 'Arco700' }); await sleep(1500);
    await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, { timeout: 60000 }).catch(() => {});
    await page.evaluate(g => { window.__CPM_FORCE_SIT(g, false); window.__CPM_FROZEN = false; }, gi);
    await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'hl_choose', { timeout: 30000 }).catch(() => {});
    await sleep(800);
    await page.evaluate(() => { window.__CPM_BJ478 = []; });
    await page.evaluate(a => { window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_RESOLVE(a); }, ai);
    for (let i = 0; i < 40; i++) { await sleep(500); const ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()); if (i > 6 && ph !== 'hl_result') break; }
    const W = await page.evaluate(() => ({ v: window.__CPM_BJ478 || [], k: window.__CPM_K700 || null, w: window.__CPM_W700 || null }));
    for (const v of W.v) righe.push({ caso: `gi${gi}:${ai}`, ...v });
    const pre = W.v.filter(v => v.ph === 'hl_result' && v.ar === 1 && v.aT <= 0);
    console.log(`gi${gi}:${ai} · varco ${W.v.length} · nel caricamento ${pre.length}` + (W.w ? ` · testimone ${JSON.stringify(W.w)}` : ''));
    for (const v of pre) console.log(`   ${String(v.d).padStart(5)}u · dt ${v.dt} · v ${(v.d / Math.max(v.dt || 0.05, 0.001)).toFixed(0)} u/s · aT ${v.aT} · ${v.src}${v.tutti ? ' (' + v.tutti + ')' : ''} · prima ${v.prima ? v.prima.s + ' aT ' + v.prima.aT + ' ar ' + v.prima.ar : '-'}`);
  } catch (e) { console.log(`gi${gi}:${ai} · ERRORE ${e.message}`); }
  await page.close();
}
await b.close(); srv.close();
if (process.env.CPM_JSON) fs.writeFileSync(process.env.CPM_JSON, JSON.stringify(righe));
