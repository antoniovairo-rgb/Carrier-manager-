#!/usr/bin/env node
/* SONDA/FOTO giro 702 (PO-906): scena di tiro forzata a GOL, corpi accesi, teatro armato; il fotogramma si congela quando il pallone
   arriva a 1 u dal piano del portiere e si fotografa. Stampa la decisione del gioco (__CPM_G702: libero/accorciato/spiazzato).
     CPM_CHROME=… node foto-702.mjs <cartella> [scene gi:ai,...]   (CPM_FLAG=__CPM_NO_G702 per il «prima») */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
const OUT = process.argv[2] || '/tmp/foto702'; fs.mkdirSync(OUT, { recursive: true });
const SCENE = (process.argv[3] || '165:0,90:0,9:0,11:0,10:0,7:0,4:0').split(',').map(x => { const [gi, ai] = x.split(':').map(Number); return { gi, ai }; });
const flag = process.env.CPM_FLAG || '';
const srv = await startServer(); const b = await launchBrowser(); const port = srv.address().port;
for (const sc of SCENE) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
  await page.addInitScript(([fl]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_REC = true; window.__CPM_CINE = 1; (fl || '').split(',').forEach(k => { if (k) window[k] = 1; });
    const f = () => { try { const R = window.__CPM_GKTL; if (R && R.length) { for (const q of R) { if (q.gx > 20 && q.arcT > 0.01) (window.__T702 = window.__T702 || []).push([+q.arcT.toFixed(2), q.bx, q.bz, q.by, q.gx, q.gz, q.vz]); if (window.__F702 === 1 && q.gx > 20 && q.arcT > 0.01 && q.bx >= q.gx - 1.0) { window.__CPM_FROZEN = true; window.__F702 = 2; window.__Q702 = q; } } window.__CPM_GKTL = []; } } catch (e) {} requestAnimationFrame(f); }; requestAnimationFrame(f); }, [flag]);
  try {
    await openMatch(page, port); await sleep(800);
    if (!await page.evaluate(g => window.__CPM_FORCE_SIT(g, true), sc.gi)) { console.log(`gi${sc.gi}: force fallito`); await page.close(); continue; }
    await sleep(300);
    await page.evaluate(() => { window.__CPM_FROZEN = false; window.__CPM_GKTL = []; window.__CPM_G702 = []; window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_FORCE_KIND = undefined; window.__F702 = 1; });
    await sleep(400); await page.evaluate(a => window.__CPM_RESOLVE(a), sc.ai);
    const t0 = Date.now(); let foto = null;
    while (Date.now() - t0 < 180000) { await sleep(500); if (await page.evaluate(() => window.__F702 === 2)) { await sleep(700); foto = `${OUT}/gi${sc.gi}${flag ? '-prima' : '-dopo'}.png`; await page.screenshot({ path: foto }); break; } }
    const [g, q, T] = await page.evaluate(() => [window.__CPM_G702 || [], window.__Q702 || null, window.__T702 || []]); if (process.env.CPM_TRACCIA) console.log(JSON.stringify(T));
    console.log(`gi${sc.gi}:${sc.ai} ${foto || 'nessun contatto'} · G702 ${JSON.stringify(g)} · al congelamento pallone z ${q && q.bz} bacino visibile z ${q && q.vz} (quota ${q && q.vy}, pallone ${q && q.by})`);
  } catch (e) { console.log(`gi${sc.gi}: ${e.message.slice(0, 200)}`); }
  await page.close();
}
await b.close(); srv.close(); process.exit(0);
