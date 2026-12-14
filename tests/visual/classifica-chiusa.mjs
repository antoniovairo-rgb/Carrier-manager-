#!/usr/bin/env node
/* [giro classifica-chiusa · Antonio 10/12 e 14/12 «Era l'ultima partita!»] GUARDIANO: all'ultima giornata di campionato, o a titolo gia'
   vinto, ne' la domanda del dopo-partita ne' il rilancio parlano di classifica / prossima partita. A meta' stagione con il titolo
   aperto il rilancio «E la classifica?» resta possibile (non si e' tolto per tutti). Rosso: CPM_ROSSO_CLC=1 → __CPM_NO_GCLC → DEVE uscire 1. */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const ROSSO = process.env.CPM_ROSSO_CLC === '1';
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();
let out = null;
try {
  const page = await browser.newPage({ viewport: { width: 412, height: 915 } });
  await installCdnRoutes(page);
  await page.addInitScript(r => { window.__CPM_GLB = false; if (r) window.__CPM_NO_GCLC = 1; }, ROSSO);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => typeof esitoTurno211 === 'function' && typeof rilancio24 === 'function' && typeof classificaChiusa8 === 'function', null, { timeout: 60000 });
  out = await page.evaluate(() => {
    const club = { id: 'k1', n: 'Mio' };
    const mk = (ids, pts) => ids.map((id, i) => ({ id, n: id, pts: pts[i] }));
    const cal = (n, wk) => Array.from({ length: n }, (_, i) => ({ week: i + 1, type: 'league', played: i + 1 < wk }));
    const casi = {
      ultima: { season: 1, week: 38, club, calendar: cal(38, 38), standings: mk(['k1', 'a', 'b'], [60, 59, 50]) },
      titolo: { season: 1, week: 30, club, calendar: cal(38, 30), standings: mk(['k1', 'a', 'b', 'c'], [90, 40, 30, 20]) },
      aperto: { season: 1, week: 20, club, calendar: cal(38, 20), standings: mk(['k1', 'a', 'b', 'c'], [40, 39, 38, 20]) }
    };
    const r = { context: 'career', won: true, drew: false, homeScore: 1, awayScore: 0, opponent: 'X' };
    const res = {};
    for (const k in casi) {
      const es = esitoTurno211(casi[k], r); let cl = 0, tot = 0, dom = 0;
      for (const tone of ['diretto', 'diplomatico', 'umile']) for (let s = 0; s < 300; s++) { const x = rilancio24(tone, 'q' + s, es); tot++; if (/classifica|prossima partita/i.test(x.q)) cl++; }
      if (typeof poolPost183 === 'function') { try { const P = poolPost183(casi[k], { ...r, isHome: true }, {}); (P.pool || []).forEach(q => { dom++; }); } catch (e) {} }
      res[k] = { chiusa: !!(es && es.chiusa), cl, tot };
    }
    return res;
  });
} finally { await browser.close(); srv.close(); }
console.log(JSON.stringify(out));
const f = [];
for (const k of ['ultima', 'titolo']) { if (!out[k].chiusa) f.push(k + ': non chiusa'); if (out[k].cl) f.push(k + ': ' + out[k].cl + ' rilanci di classifica'); }
if (out.aperto.chiusa) f.push('aperto: segnato chiuso');
if (!out.aperto.cl) f.push('aperto: il rilancio di classifica non esce piu\' mai');
console.log(f.length ? '✗ ' + f.join(' · ') : '✓ classifica-chiusa verde');
process.exit(f.length ? 1 : 0);
