#!/usr/bin/env node
/* [giro 645 PO-821] SONDA (neutra, nessuno script npm la nomina): partite vere dal salvataggio S12 (autoplay, seme fisso) su un vivaio
   di nomi; per ognuna legge dal registro (__CPM_EV) l'evento «fine» e dice da QUALE PORTA e' arrivato il fischio:
   - «cronometro»: ramo del clock (src/15, testimone __CPM_FINE202 = minuto vero);
   - «highlight»: fine dell'ultimo highlight in handleContinue (_fine500), FINE202 resta 0.
   Uso: node sonda-645.mjs [N nomi, default 12]  ·  CPM_NO_G645=1 rimette il difetto  ·  CPM_PAR=3 partite in parallelo. */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const N = +(process.argv[2] || 12); const PAR = +(process.env.CPM_PAR || 3);
const NOMI = process.env.CPM_NOMI645 ? process.env.CPM_NOMI645.split(',') : Array.from({ length: N }, (_, i) => ' S645-' + (i + 1));
const srv = await startServer(); const b = await launchBrowser();
async function gioca(suff) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript(s => { window.__CPM_GLB = false; window.__CPM_REC = true; if (s.r) window.__CPM_NO_G645 = 1; localStorage.setItem('cpm-match-speed', '2'); const c = { ...s }; delete c.r; localStorage.setItem('cpm-v3', JSON.stringify(c)); }, { ...save, player: { ...save.player, name: save.player.name + suff }, r: !!process.env.CPM_NO_G645 });
  await page.goto(`http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(1500);
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await page.evaluate(() => window.__CPM_CAREER.playMatch());
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 60000 }).catch(() => {});
  await page.evaluate(() => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: 2021, policy: 'seeded', tickMs: 150 }));
  const t0 = Date.now(); let ph = '';
  while (Date.now() - t0 < 480000) { ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()); if (ph === 'ended' || ph === 'ceremony') break; await sleep(1000); }
  const r = await page.evaluate(() => { const f = (window.__CPM_EV ? window.__CPM_EV() : []).filter(e => e.ev === 'fine').pop() || null; return { f, fine202: window.__CPM_FINE202 | 0, w645: window.__CPM_FINE645 || null, deb: window.__CPM_DEB202 | 0 }; });
  const porta = r.fine202 ? 'cronometro' : (r.f ? 'highlight' : '?');
  const min = r.fine202 || (r.f && (r.f.minVero || r.f.min)) || 0;
  const e = { nome: suff, fase: ph, porta, min, debito: r.deb, s: Math.round((Date.now() - t0) / 1000), w645: r.w645 };
  console.log(JSON.stringify(e)); await ctx.close(); return e;
}
const out = []; let i = 0;
await Promise.all(Array.from({ length: PAR }, async () => { while (i < NOMI.length) { const n = NOMI[i++]; try { out.push(await gioca(n)); } catch (err) { out.push({ nome: n, errore: String(err).slice(0, 120) }); console.log('errore ' + n + ' ' + String(err).slice(0, 120)); } } }));
await b.close(); srv.close();
const hl = out.filter(e => e.porta === 'highlight'), corti = out.filter(e => e.min && e.min < 93);
console.log(`RIEPILOGO ${process.env.CPM_NO_G645 ? 'rosso' : 'verde'}: ${out.length} partite · porta highlight ${hl.length} · fischio prima del 93' ${corti.length} (${corti.map(e => e.nome.trim() + '@' + e.min).join(', ')})`);
