#!/usr/bin/env node
/* [giro 817 PO-1061] GUARDIANO «IL TIPO D'ESITO FORZATO DAL BANCO FORZA ANCHE IL TIRO». Rosso __CPM_NO_G817.
   __CPM_FORCE_KIND (7.349, solo ?cpmtest=1) scriveva il tipo DOPO che riquadro, cronaca e motore avevano letto quello deciso dal gioco:
   la scena diceva una cosa e il tiro ne faceva un'altra (gi22 con kind=wide: «La difesa mura la conclusione» e tiro deviato fuori; il «parato»
   usciva in angolo). Ora il tipo forzato entra dove lo decide il gioco (src/15, handleAction, `_outKind`).
   Scena gi22 «Sprint e tiro», esito fallito, GLB acceso, due tipi forzati (wide, saved), pagina nuova per tipo.
     VERDE: per ciascun tipo outKind del riquadro = tipo forzato E il testo del riquadro non e' quello del tiro murato (/mura/) · wide: la cronaca
            dice «fuori» e non «parata»; saved: dice «parata» e non «fuori».
     ROSSO (__CPM_NO_G817): almeno uno dei due tipi ha riquadro/cronaca che NON dicono il tipo forzato (la vecchia etichetta senza il tiro).
   Uso: node forza-kind-817.mjs */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
const GI = +(process.env.CPM_GI || 22), TIPI = { wide: { dice: /fuori|largo|alto|sopra|sul fondo|non inquadra/i, no: /para|mura|blocc/i }, saved: { dice: /par[aoi]|portiere|respint/i, no: /fuori|largo|sopra|mura/i } };
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0;
for (const nome of ['verde', 'rosso']) { const rosso = nome === 'rosso'; const dif = [];
  for (const kd of Object.keys(TIPI)) {
    const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
    await page.addInitScript(r => { window.__CPM_GLB = true; window.__CPM_REC = true; window.__CPM_PRESENT = 1; if (r) window.__CPM_NO_G817 = 1; }, rosso);
    await openMatch(page, port, { skipLoadAll: true, name: 'Forza817' });
    await page.evaluate(() => window.__CPM_AUTOPLAY(true, { seed: 7, policy: 'seeded', tickMs: 300 }));
    await page.waitForFunction(() => window.__CPM_MOTORE_OBJ && window.__CPM_MOTORE_OBJ() && typeof window.__CPM_FORCE_SIT === 'function', null, { timeout: 90000 }).catch(() => {});
    await page.evaluate(() => window.__CPM_AUTOPLAY(false));
    await page.evaluate(g => window.__CPM_FORCE_SIT((g + 61) % SITUATIONS.length, true), GI); await sleep(1200);
    await page.evaluate(g => window.__CPM_FORCE_SIT(g, true), GI); await sleep(2000);
    await page.evaluate(k => { window.__CPM_FORCE_OUTCOME = 'fail'; window.__CPM_FORCE_KIND = k; window.__R817 = (window.__CPM_RES218 || []).length; window.__CPM_RESOLVE(0); }, kd); await sleep(2500);
    const r = await page.evaluate(() => { const o = window.__CPM_OUTCOME || {}; const res = (window.__CPM_RES218 || []).slice(window.__R817 || 0).slice(-1)[0] || {}; return { ok: o.ok, outKind: o.outKind || null, text: o.text || '', overlay: o.overlay || '', ovl: res.ovl || '' }; });
    const testo = `${r.text} ${r.overlay} ${r.ovl}`; console.log(`[${nome}] ${kd}: ok=${r.ok} outKind=${r.outKind} · «${(r.overlay || r.ovl || r.text).slice(0, 90)}»`);
    if (r.ok) dif.push(`${kd}: l'esito non e' fallito (scena non provocata)`);
    else { if (r.outKind !== kd) dif.push(`${kd}: outKind ${r.outKind}`); if (!TIPI[kd].dice.test(testo)) dif.push(`${kd}: il testo non lo dice`); if (TIPI[kd].no.test(testo)) dif.push(`${kd}: il testo dice altro`); }
    await page.close(); }
  const ok = rosso ? dif.length > 0 : dif.length === 0; if (!ok) esito = 1;
  console.log(rosso ? (dif.length ? `✓ braccio rosso: senza la correzione il banco dice ${dif.join(' · ')}` : '✗ braccio rosso: nessuna differenza (il rosso non morde)') : (dif.length ? `✗ braccio verde: ${dif.join(' · ')}` : '✓ braccio verde: tipo forzato, riquadro e cronaca dicono lo stesso tiro')); }
console.log(esito ? '\n❌ forza-kind-817 ROSSO' : '\n✅ forza-kind-817 VERDE (verde + rosso)');
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(esito), 200);
