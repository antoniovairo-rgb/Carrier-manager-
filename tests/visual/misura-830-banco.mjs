#!/usr/bin/env node
/* [giro 830 PO-1060] sonda banco: apre il provino come il gate (openMatch), forza una Situation ogni CPM_PASSO830 (default 5),
   la risolve, e legge il testimone __CPM_MP813 (chiamate con motore presente = n-senza). CPM_BANCO683=1 apre con banco683. */
import fs from 'node:fs'; import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const PASSO = +(process.env.CPM_PASSO830 || 5), OFF = +(process.env.CPM_OFF830 || 0);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const page = await b.newPage({ viewport: { width: 900, height: 900 } }); await installCdnRoutes(page);
const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
try {
  await page.addInitScript(() => { window.__CPM_GLB = false; window.__CPM_MP813ON = 1; });
  const { total } = await openMatch(page, port);
  let k = 0;
  for (let gi = OFF; gi < total; gi += PASSO) { try { await forceSituation(page, gi, { settle: 500, choose: true }); await page.evaluate(() => window.__CPM_RESOLVE(0)); await sleep(500); k++; } catch (e) { errs.push('gi' + gi + ' ' + String(e.message).slice(0, 80)); } }
  const W = await page.evaluate(() => window.__CPM_MP813 || null);
  const out = { scene: k, errori: errs.length, siti: W && Object.fromEntries(Object.entries(W.siti).map(([s, v]) => [s, { n: v.n, senza: v.senza }])) };
  console.log(JSON.stringify(out)); fs.mkdirSync('out', { recursive: true }); fs.writeFileSync(`out/misura-830-banco-${OFF}.json`, JSON.stringify(out));
} finally { await b.close().catch(() => {}); srv.close(); }
