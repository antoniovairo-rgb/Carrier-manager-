#!/usr/bin/env node
/* [giro 606 · PO-780] sonda: in gioco, per ogni corpo con nome, la tinta della pelle che porta (pelle225 = hex della figurina) e il colore reso. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const EXTRA = (process.env.CPM_EXTRA || '').split(',').filter(Boolean), PASSATE = +(process.env.CPM_PASSATE || 4);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const ctx = await b.newContext({ viewport: { width: 800, height: 450 }, serviceWorkers: 'block' }); await installCdnRoutes(ctx); const p = await ctx.newPage();
await p.addInitScript(([o, ex]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_TOD = 'night'; for (const k of ex) window[k] = 1; localStorage.setItem('cpm-v3', JSON.stringify(o)); localStorage.setItem('cpm-intro-seen', '1'); }, [SAVE, EXTRA]);
await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&cpmwx=partly`, { waitUntil: 'load', timeout: 120000 });
await p.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1200);
try { await p.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
await p.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 40000 }); await sleep(1200); try { await p.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
await p.evaluate(() => window.__CPM_CAREER.playMatch());
const fase = () => p.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
async function giro(tag) {
  await p.evaluate(() => { window.__CPM_G240W = { chiedi: true, scena: 'partita:', esiti: [], dettagli: true, raggio: 0.18, rif532: true }; });
  await p.waitForFunction(() => window.__CPM_G240W.esiti.length > 0 || window.__CPM_G240W.errore, null, { timeout: 30000 }).catch(() => {});
  const r = await p.evaluate(() => { const E = window.__CPM_G240W.esiti[0]; if (!E) return null; const K = {}; window.__CPM3D.scene.traverse(o => { const c = o.userData && o.userData.chi240; if (!c || !o.visible) return; o.traverse(m => { if (!m.isMesh) return; for (const mt of [].concat(m.material)) { const f = mt && TESTE470.fatti.get(mt); if (f && f.K) K[c.nome] = [f.K.x, f.K.y, f.K.z].map(v => +v.toFixed(2)); } }); });
    return E.corpi.filter(c => c.nome && !/mister/i.test(c.nome)).map(c => { const fg = window.__CPM_FIG240 && window.__CPM_FIG240(c.nome); return { n: c.nome, p: fg && fg.p, reso: c.reso, K: K[c.nome] || null, r532: c.reso532, rif: c.rif532 }; }); });
  for (const c of (r || [])) console.log(tag.padEnd(9), c.n.padEnd(20), '#' + c.p, 'reso', String(c.reso).padEnd(12), c.K ? 'COTTA' : 'pacchetto', 'reso532', String(c.r532), 'ritratto', String(c.rif), 'figurina', c.fig || ''); }
if (process.env.CPM_ING) { for (let k = 0; k < 120; k++) { const f = await fase(); if (f === 'walkout' && await p.evaluate(() => !!(window.__CPM3D && window.__CPM3D.renderer && window.__CPM_GLB_READY)).catch(() => false)) { await sleep(2500); await giro('ingresso'); break; } if (f === 'playing') break; await p.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null); const x = bs.find(z => /Vedi le formazioni|Ingresso in campo|Diplomatico|Siamo pronti|Continua/i.test(z.textContent || '')); if (x) x.click(); }).catch(() => {}); await sleep(700); } }
for (let k = 0; k < 120; k++) { if (await fase() === 'playing' && await p.evaluate(() => !!(window.__CPM3D && window.__CPM3D.renderer && window.__CPM_GLB_READY)).catch(() => false)) break;
  await p.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null); const x = bs.find(z => /Vedi le formazioni|Ingresso in campo|Diplomatico|Siamo pronti|Continua|Salta/i.test(z.textContent || '')); if (x) x.click(); }).catch(() => {}); await sleep(700); }
await sleep(2500);
if (process.env.CPM_GIRO) { for (let g = 0; g < PASSATE; g++) { await giro('gioco' + g); await sleep(1500); } await b.close(); srv.close(); process.exit(0); }
for (let g = 0; g < PASSATE; g++) {
  await p.evaluate(() => { window.__CPM_G240W = { chiedi: true, scena: 'partita:', esiti: [], dettagli: true, raggio: 0.18 }; });
  await p.waitForFunction(() => window.__CPM_G240W.esiti.length > 0 || window.__CPM_G240W.errore, null, { timeout: 30000 }).catch(() => {});
  const r = await p.evaluate(() => { const E = window.__CPM_G240W.esiti[0]; if (!E) return null; return E.corpi.filter(c => c.nome).map(c => { const fg = window.__CPM_FIG240 && window.__CPM_FIG240(c.nome); return { n: c.nome, p: fg && fg.p, k: fg && fg.k, reso: c.reso, testa: (c.mats || []).filter(m => m.b === 'Material.002').map(m => m.u + ' ' + m.mesh + ' enc' + m.enc + ' lin' + m.lin).slice(0, 2) }; }); });
  const dump = await p.evaluate((nomi) => { const out = []; const sc = window.__CPM3D && window.__CPM3D.scene; if (!sc) return 'no scene'; sc.traverse(o => { const c = o.userData && o.userData.chi240; if (!c || !nomi.includes(c.nome)) return; const r = { n: c.nome, vis: o.visible, t470: !!(o.userData.testa470), n470: o.userData.testa470 && o.userData.testa470.n, pe: o.userData.testa470 && o.userData.testa470.rit && o.userData.testa470.rit.pe, pelle225: o.userData.pelle225, mats: [] };
      o.traverse(m => { if (!m.isMesh || !m.material) return; for (const mt of [].concat(m.material)) { if (!mt || !mt.map) continue; const f = TESTE470.fatti.get(mt); if (!/Material.002/.test((mt.userData && mt.userData.base225) || mt.name) && !f) continue; r.mats.push({ mesh: m.name, vis: m.visible, nm: mt.name, K: f && f.K ? [f.K.x, f.K.y, f.K.z].map(v => +v.toFixed(3)) : null, fn: f && f.n, mapW: mt.map.image && mt.map.image.width, u: mt.userData.u225 ? [mt.userData.u225.x, mt.userData.u225.y, mt.userData.u225.z].map(v => +v.toFixed(3)) : null }); } }); out.push(r); }); return out; }, ['Keith Carr', 'Aaron Lane', 'Keith Thornton']);
  if (process.env.CPM_DUMP) console.log(JSON.stringify(dump, null, 0).slice(0, 4000));
  console.log('passata', g, await fase()); (r || []).forEach(c => console.log('  ', c.n.padEnd(22), c.k, '#' + c.p, 'reso', c.reso, JSON.stringify(c.testa)));
  if (process.env.CPM_K && g === 0) { const n = await p.evaluate((k) => { let n = 0; window.__CPM3D.scene.traverse(o => { const c = o.userData && o.userData.chi240; if (!c || c.nome !== 'Keith Carr') return; o.traverse(m => { if (!m.isMesh) return; for (const mt of [].concat(m.material)) { const f = mt && TESTE470.fatti.get(mt); if (f && f.K && !f._k606) { f.K.multiplyScalar(k); f._k606 = 1; n++; } } }); }); return n; }, +process.env.CPM_K); console.log('K di Keith Carr x', process.env.CPM_K, 'su', n, 'materiali'); }
  await sleep(1500); }
await b.close(); srv.close();
