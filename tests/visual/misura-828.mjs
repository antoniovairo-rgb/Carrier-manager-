#!/usr/bin/env node
/* [giro 828 PO-1070] MISURA (non guardiano): con __CPM_FORCE_KIND il tipo (hlOutcomeKind del 3D, outKind del riquadro) coincide col bersaglio dell'arco?
   Per ogni scena di tiro forzata (esito fallito, GLB acceso) e tipo forzato legge: riquadro outKind · __CPM_DISPATCH.kind (il 3D) · __CPM_DISPATCH.tgt (bersaglio dell'arco).
   Uso: node misura-828.mjs [da] [a]  (CPM_KINDS=wide,saved,post,blocked · CPM_FAM=tiro,testa) */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
const A = process.argv.slice(2), DA = +(A[0] || 0), AA = +(A[1] || 6), KINDS = (process.env.CPM_KINDS || 'wide,saved,post').split(','), ROSSO = !!process.env.CPM_ROSSO;
const FAM = (process.env.CPM_FAM || 'shot,header').split(',');
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function pagina() { const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
  await page.addInitScript(r => { window.__CPM_GLB = true; window.__CPM_REC = true; window.__CPM_PRESENT = 1; if (r) window.__CPM_NO_G817 = 1; }, ROSSO);
  await openMatch(page, port, { skipLoadAll: true, name: 'Misura828' });
  await page.evaluate(() => window.__CPM_AUTOPLAY(true, { seed: 7, policy: 'seeded', tickMs: 300 }));
  await page.waitForFunction(() => window.__CPM_MOTORE_OBJ && window.__CPM_MOTORE_OBJ() && typeof window.__CPM_FORCE_SIT === 'function', null, { timeout: 90000 }).catch(() => {});
  await page.evaluate(() => window.__CPM_AUTOPLAY(false)); await sleep(500); return page; }
let page = await pagina();
const cat = await page.evaluate(() => SITUATIONS.map((s, gi) => ({ gi, type: s.type, acts: (s.actions || []).map((a, k) => { let h = {}; try { h = deriveHL(s, a) || {}; } catch (e) {} return { k, t: h.type || null, l: a.label }; }) })));
const cand = []; for (const s of cat) if (s.type !== 'def') for (const a of s.acts) if (FAM.includes(a.t)) { cand.push({ gi: s.gi, k: a.k, t: a.t, l: a.l }); break; }
console.log(`candidate ${cand.length} (famiglie ${FAM}) · misuro [${DA},${AA}) ${ROSSO ? 'ROSSO' : 'verde'}`);
const righe = [];
for (const c of cand.filter((_, i) => i % (+process.env.CPM_PASSO || 1) === 0).slice(DA, AA)) for (const kd of KINDS) {
  await page.close(); page = await pagina();
  const r = await (async () => { try {
    await page.evaluate(g => window.__CPM_FORCE_SIT((g + 61) % SITUATIONS.length, true), c.gi); await sleep(1200);
    await page.evaluate(g => window.__CPM_FORCE_SIT(g, true), c.gi); await sleep(2000);
    await page.evaluate(([k, kd, o]) => { window.__CPM_FORCE_OUTCOME = o; window.__CPM_FORCE_KIND = kd; window.__CPM_DISPATCH = null; window.__CPM_RESOLVE(k); }, [c.k, kd, process.env.CPM_ESITO || 'fail']); await sleep(3500);
    return await page.evaluate(() => { const o = window.__CPM_OUTCOME || {}, d = window.__CPM_DISPATCH || {}; return { ok: o.ok, outKind: o.outKind || null, d3: d.kind || null, tgt: d.tgt || null, src: d.src || null, post: d.post || null }; });
  } catch (e) { return { errore: String(e.message).slice(0, 100) }; } })();
  righe.push({ ...c, kd, ...r }); console.log(`gi${c.gi}/${c.k} ${c.t} forzato=${kd} → riquadro=${r.outKind} 3D=${r.d3} tgt=${JSON.stringify(r.tgt)} post=${r.post} ${r.errore || ''}`); }
const sbagl = righe.filter(r => !r.errore && (r.outKind !== r.kd || (r.d3 && r.d3 !== r.kd)));
console.log(`\nscene×tipo ${righe.length} · con tipo diverso dal forzato ${sbagl.length}`); sbagl.forEach(r => console.log(`  gi${r.gi}/${r.k} ${r.kd}: riquadro ${r.outKind} 3D ${r.d3}`));
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
