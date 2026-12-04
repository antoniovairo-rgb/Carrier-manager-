#!/usr/bin/env node
/* [giro 557 PO-748] SONDA (non guardiano): la stessa partita di esito-280 / schede-259 (salvataggio save-194-primavera-w38, autoplay
   seedato, __CPM_SCMS681=1500, __CPM_INT226_IDX) giocata con cpm-match-speed '4' (= 1× vero) e '2' (= 2×) in parallelo, sulla stessa pagina
   di banco. Campiona fase e minuto ogni 10 s fino al fischio o al tetto (CPM_TETTO_MS, default 420000 come i due controlli).
   Serve a dire se a 2× una partita arriva al fischio PRIMA o DOPO che a 1× (cioe' se il 2× cambia l'esito «partita non finita»).
   Uso: node misura-557.mjs  (CPM_SEME=2800, CPM_VEL=4,2) */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const TETTO = +(process.env.CPM_TETTO_MS || 420000), SEME = +(process.env.CPM_SEME || 2800), VEL = (process.env.CPM_VEL || '4,2').split(',');
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-194-primavera-w38.json', import.meta.url)));
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const gioca = async (vel) => {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
  const save = JSON.parse(JSON.stringify(SAVE)); save.player.name = 'Prova Rossi 280';
  await page.addInitScript((o) => { window.__CPM_GLB = false; window.__CPM_PRESENT = 1; window.__CPM_SCMS681 = 1500; window.__CPM_INT226_IDX = 0; localStorage.setItem('cpm-match-speed', o.vel); localStorage.setItem('cpm-v3', JSON.stringify(o.save)); }, { save, vel });
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 });
  await sleep(1200); try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }).catch(() => {});
  await sleep(2500); try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await page.evaluate(() => window.__CPM_CAREER.playMatch());
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 90000 }).catch(() => {});
  const letta = await page.evaluate(() => localStorage.getItem('cpm-match-speed'));
  await page.evaluate(s => window.__CPM_AUTOPLAY(true, { seed: s, policy: 'seeded', tickMs: 300 }), SEME);
  const t1 = Date.now(); const tr = []; let fine = null;
  while (Date.now() - t1 < TETTO) { await sleep(10000);
    const d = await page.evaluate(() => { let m = null; try { m = typeof window.__CPM_CLOCK === 'function' ? window.__CPM_CLOCK() : window.__CPM_CLOCK; } catch (e) {} return { ph: window.__CPM_PHASE ? window.__CPM_PHASE() : null, m: typeof m === 'object' ? JSON.stringify(m) : m }; });
    tr.push(`${Math.round((Date.now() - t1) / 1000)}s ${d.ph} ${d.m}`);
    if (d.ph === 'ended' || d.ph === 'ceremony') { fine = Math.round((Date.now() - t1) / 1000); break; } }
  await page.close(); return { vel, letta, fine, tr };
};
const R = await Promise.all(VEL.map(gioca));
await b.close(); srv.close();
for (const r of R) { console.log(`velocita' scritta '${r.vel}' (letta in playing: ${r.letta}) → ${r.fine != null ? 'fischio a ' + r.fine + ' s' : 'NON FINITA entro ' + TETTO / 1000 + ' s'}`); console.log('   ' + r.tr.join(' | ')); }
