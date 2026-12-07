#!/usr/bin/env node
/* SONDA giro 715 (PO-942): incornata del compagno da cross che finisce in gol — dov'e' e come sta il portiere avversario
   durante il volo del cross e al contatto (pallone sul suo piano). Scena forzata a gol, corpi GLB accesi, teatro armato.
     CPM_CHROME=… node misura-715.mjs [gi:ai,...]   (CPM_FLAG=__CPM_NO_G715 per il rosso · CPM_ELENCO=1 elenca le scene di cross · CPM_FOTO=<cartella> fotografa al contatto, congelando) */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
const flag = process.env.CPM_FLAG || '';
const srv = await startServer(); const b = await launchBrowser(); const port = srv.address().port;
let SCENE = process.argv[2] ? process.argv[2].split(',').map(x => { const [gi, ai] = x.split(':').map(Number); return { gi, ai }; }) : null;
if (!SCENE || process.env.CPM_ELENCO) {
  const page = await b.newPage(); await installCdnRoutes(page);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => typeof SITUATIONS !== 'undefined' && typeof deriveHL === 'function', null, { timeout: 60000 });
  const L = await page.evaluate(() => { const o = []; SITUATIONS.forEach((s, gi) => { if (s.type === 'def') return; (s.actions || []).forEach((a, ai) => { try { const c = deriveHL(s, a) || {}; if ((c.type || c.hlType) === 'cross' && a.rew === 'assist') o.push({ gi, ai, v: c.variant || c.hlVariant, l: a.label }); } catch (e) {} }); }); return o; });
  await page.close();
  if (process.env.CPM_ELENCO) { console.log(JSON.stringify(L)); await b.close(); srv.close(); process.exit(0); }
  SCENE = L;
}
const out = [];
for (const sc of SCENE) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
  await page.addInitScript(([fl, fd]) => { if (fd) window.__CPM_FOTO715DIR = 1; window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_REC = true; window.__CPM_CINE = 1; (fl || '').split(',').forEach(k => { if (k) window[k] = 1; });
    window.__T715 = []; const f = () => { try { const R = window.__CPM_GKTL; if (R && R.length) { for (const q of R) if (q.gx > 20 && window.__ON715) { window.__T715.push(q); if (window.__FOTO715 === 1 && q.bx >= q.gx - 0.3) { window.__CPM_FROZEN = true; window.__FOTO715 = 2; } } window.__CPM_GKTL = []; } } catch (e) {} requestAnimationFrame(f); }; requestAnimationFrame(f); }, [flag, process.env.CPM_FOTO || '']);
  try {
    await openMatch(page, port); await sleep(800);
    if (!await page.evaluate(g => window.__CPM_FORCE_SIT(g, true), sc.gi)) { console.log(`gi${sc.gi}: force fallito`); await page.close(); continue; }
    await sleep(300);
    await page.evaluate(() => { window.__CPM_GKTL = []; window.__T715 = []; window.__CPM_G715 = []; window.__CPM_GK799 = []; window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_FORCE_KIND = undefined; window.__ON715 = 1; if (window.__CPM_FOTO715DIR) window.__FOTO715 = 1; });
    await sleep(400); await page.evaluate(a => window.__CPM_RESOLVE(a), sc.ai);
    const t0 = Date.now();
    while (Date.now() - t0 < 120000) { await sleep(600); if (process.env.CPM_FOTO && await page.evaluate(() => window.__FOTO715 === 2)) { await sleep(700); fs.mkdirSync(process.env.CPM_FOTO, { recursive: true }); await page.screenshot({ path: `${process.env.CPM_FOTO}/gi${sc.gi}${flag ? '-prima' : '-dopo'}.png` }); await page.evaluate(() => { window.__FOTO715 = 3; window.__CPM_FROZEN = false; }); } const d = await page.evaluate(() => { const T = window.__T715; return T.some(q => q.bx >= q.gx - 0.3) || (window.__CPM_PHASE && window.__CPM_PHASE() !== 'hl_result' && T.length > 20); }); if (d) { await sleep(1500); break; } }
    const [T, G] = await page.evaluate(() => [window.__T715, [(window.__CPM_GK799 || []).map(g => g.tag + "@" + g.t), window.__CPM_G715 || []]]);
    // inizio cross = primo campione; contatto = primo campione col pallone sul piano del portiere (entro 0,3 u)
    const ic = T.findIndex(q => q.bx >= q.gx - 0.3);
    const ih = T.findIndex(q => q.opp === 'gk_dive' && q.isOpp);
    if (!T.length || ic < 0) { console.log(`gi${sc.gi}:${sc.ai} nessun contatto (campioni ${T.length})`); out.push({ gi: sc.gi, nc: 1 }); await page.close(); continue; }
    const qh = ih >= 0 ? T[ih] : null, qc = T[ic];
    // inizio del volo del cross = primo campione (prima del tuffo) col pallone sopra quota 0,6
    const ix = T.findIndex((q, i) => (ih < 0 || i < ih) && q.by > 0.6); const qx = ix >= 0 ? T[ix] : T[0];
    const qa = qh || qc; const gap0 = +Math.abs(qa.bz - qx.pz).toFixed(2), gap1 = +Math.abs(qa.bz - qa.pz).toFixed(2);
    const vis = (qc.vz != null && qc.vy != null) ? +Math.hypot(qc.bz - qc.vz, qc.by - qc.vy).toFixed(2) : null;
    const dt = qh ? +((qc.t - qh.t) / 1000).toFixed(2) : null;
    const ragg = +Math.abs(Math.max(-2.5, Math.min(2.5, qa.bz * 0.55)) - qx.pz).toFixed(2);
    const r = { gi: sc.gi, ai: sc.ai, pzCross: qx.pz, ragg, pzTesta: qa.pz, bzTesta: qa.bz, guadagno: +(gap0 - gap1).toFixed(2), gap0, opp: qc.opp, ct: qc.ct, vy: qc.vy, bz: qc.bz, by: qc.by, vz: qc.vz, vis, dtParete: dt, G };
    out.push(r); console.log(`gi${sc.gi}:${sc.ai} ` + JSON.stringify(r));
    if (process.env.CPM_TRACCIA) console.log(JSON.stringify(T.map(q => [q.t, q.opp, q.oppT, q.pz, q.bx, q.bz, q.by, q.gx, q.cur, q.ct, q.vy])));
    if (process.env.CPM_FOTO) { /* rigioca non serve: foto al contatto richiede congelamento; vedi foto-715 */ }
  } catch (e) { console.log(`gi${sc.gi}: ${e.message.slice(0, 200)}`); }
  await page.close();
}
console.log('JSON715 ' + JSON.stringify(out));
await b.close(); srv.close(); process.exit(0);
