#!/usr/bin/env node
/* [giro 828 PO-1070] GUARDIANO «IL GANCIO FORZA L'ESITO, NON SOLO IL TIPO». Rosso __CPM_NO_G828.
   Con __CPM_FORCE_KIND di un tipo MANCATO (wide, saved) e l'esito riuscito (FORCE_OUTCOME='success'), il 3D leggeva hlOutcomeKind=wide ma
   hlSuccess=true: il bersaglio dell'arco andava IN RETE (post-arco in_net). Ora il gancio (src/15, handleAction, solo ?cpmtest=1) fa fallire l'azione.
   Scene gi0 e gi61 «tiro», GLB acceso, pagina nuova per tipo.
     VERDE: ok=false · riquadro outKind = tipo forzato · __CPM_DISPATCH.kind = tipo forzato · post-arco diverso da in_net.
     ROSSO (__CPM_NO_G828): almeno una scena con ok=true o post-arco in_net.
   Uso: node forza-kind-828.mjs */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
const GIS = (process.env.CPM_GI || '0,61').split(',').map(Number), TIPI = ['wide', 'saved'];
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0;
for (const nome of ['verde', 'rosso']) { const rosso = nome === 'rosso'; const dif = []; let n = 0;
  for (const gi of GIS) for (const kd of TIPI) {
    const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
    await page.addInitScript(r => { window.__CPM_GLB = true; window.__CPM_REC = true; window.__CPM_PRESENT = 1; if (r) window.__CPM_NO_G828 = 1; }, rosso);
    await openMatch(page, port, { skipLoadAll: true, name: 'Forza828' });
    await page.evaluate(() => window.__CPM_AUTOPLAY(true, { seed: 7, policy: 'seeded', tickMs: 300 }));
    await page.waitForFunction(() => window.__CPM_MOTORE_OBJ && window.__CPM_MOTORE_OBJ() && typeof window.__CPM_FORCE_SIT === 'function', null, { timeout: 90000 }).catch(() => {});
    await page.evaluate(() => window.__CPM_AUTOPLAY(false));
    await page.evaluate(g => window.__CPM_FORCE_SIT((g + 61) % SITUATIONS.length, true), gi); await sleep(1200);
    await page.evaluate(g => window.__CPM_FORCE_SIT(g, true), gi); await sleep(2000);
    await page.evaluate(k => { window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_FORCE_KIND = k; window.__CPM_DISPATCH = null; window.__CPM_RESOLVE(0); }, kd); await sleep(3500);
    const r = await page.evaluate(() => { const o = window.__CPM_OUTCOME || {}, d = window.__CPM_DISPATCH || {}; return { ok: o.ok, outKind: o.outKind || null, d3: d.kind || null, post: d.post || null, visto: !!window.__CPM_DISPATCH }; });
    console.log(`[${nome}] gi${gi} ${kd}: ok=${r.ok} outKind=${r.outKind} 3D=${r.d3} post=${r.post}`);
    if (!r.visto) dif.push(`gi${gi} ${kd}: nessun dispatch (non giudicato)`);
    else { n++; if (r.ok) dif.push(`gi${gi} ${kd}: l'azione e' riuscita`); if (r.outKind !== kd || r.d3 !== kd) dif.push(`gi${gi} ${kd}: tipo ${r.outKind}/${r.d3}`); if (r.post === 'in_net') dif.push(`gi${gi} ${kd}: l'arco va in rete`); }
    await page.close(); }
  const nd = dif.filter(x => /non giudicato/.test(x)).length; const ok = rosso ? dif.some(x => !/non giudicato/.test(x)) : dif.length === 0; if (!ok || (!rosso && nd)) esito = 1;
  console.log(rosso ? (ok ? `✓ braccio rosso: senza la correzione il banco dice ${dif.join(' · ')}` : '✗ braccio rosso: nessuna differenza (il rosso non morde)') : (dif.length ? `✗ braccio verde: ${dif.join(' · ')}` : `✓ braccio verde: ${n} scene, esito mancato, tipo coerente, arco non in rete`)); }
console.log(esito ? '\n❌ forza-kind-828 ROSSO' : '\n✅ forza-kind-828 VERDE (verde + rosso)');
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(esito), 200);
