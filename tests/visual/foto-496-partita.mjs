#!/usr/bin/env node
/* [giro 496 · PO-713] SONDA FOTOGRAFICA: fotogrammi del gioco vero (412x915, corpi accesi, teste accese di default) all'ingresso in campo
   (+5 s e +40 s) e in un highlight a teste pronte; per ognuno quante teste sono pronte. Uso: node foto-496-partita.mjs · CPM_TOD=night|day */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const TOD = process.env.CPM_TOD || 'night', FUORI = process.env.CPM_FUORI || 'out/g496/p';
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, serviceWorkers: 'block' }); await installCdnRoutes(ctx); const p = await ctx.newPage();
await p.addInitScript(([o, tod]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_TOD = tod; localStorage.setItem('cpm-v3', JSON.stringify(o)); localStorage.setItem('cpm-intro-seen', '1'); }, [SAVE, TOD]);
await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&cpmwx=partly`, { waitUntil: 'load', timeout: 180000 });
await p.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 180000 }); await sleep(1200);
try { await p.getByText('Continua', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
await p.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 90000 }); await sleep(1200); try { await p.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
await p.evaluate(() => window.__CPM_CAREER.playMatch());
const ph = () => p.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null), pronto = () => p.evaluate(() => !!(window.__CPM3D && window.__CPM3D.renderer && window.__CPM_GLB_READY)).catch(() => false);
const clic = re => p.evaluate(s => { const x = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(q => new RegExp(s, 'i').test(q.textContent || '')); if (x) x.click(); return !!x; }, re).catch(() => false);
const teste = () => p.evaluate(() => { let n = 0, pr = 0; try { window.__CPM3D.scene.traverse(o => { const u = o.userData && o.userData.testa470; if (u) { n++; if (u.pronta && u.geo) pr++; } }); } catch (e) {} return pr + '/' + n; });
for (let k = 0; k < 400; k++) { const f = await ph(); if (f === 'walkout' && await pronto()) break; await clic('Vedi le formazioni|Ingresso in campo|Diplomatico|Siamo pronti|Continua'); await sleep(500); }
const log = []; const foto = async nome => { const f = `${FUORI}/496-gioco-${TOD}-${nome}.png`; await p.screenshot({ path: f }); log.push(`${nome}: fase ${await ph()} · teste pronte ${await teste()}`); };
await sleep(5000); await foto('ingresso-5s'); await sleep(35000); if ((await ph()) === 'walkout') await foto('ingresso-40s');
/* highlight a teste pronte: si gioca fino a che tutte le teste sono pronte e si e' in hl_choose */
let fatto = false; for (let k = 0; k < 400 && !fatto; k++) { const f = await ph(); const t = (await teste()).split('/').map(Number); if (f === 'hl_choose' && t[0] === t[1] && t[1] > 0) { await sleep(400); await foto('highlight'); fatto = true; break; } if (f !== 'walkout' && f !== 'hl_choose') await clic('Salta|Continua|Inizia|Calcio d.inizio|Avanti'); await sleep(500); }
console.log(log.join('\n')); await b.close(); srv.close();
