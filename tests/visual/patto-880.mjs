#!/usr/bin/env node
/* [giro 880 · PO-1005 pezzo 2] GUARDIANO «LO STRISCIONE DEL PATTO IN 3D» — non-gate, partita vera dal salvataggio S12.
 * Il pezzo 1 (giro 872) mette lo striscione nella cronaca; qui si giudica che la scena 3D lo appenda davvero al muro della curva
 * del club del patto, accanto a quello del gruppo, con la folla in ENTRAMBE le forme (giro 499: corpi 3D e sagome).
 *   P1 folla 3D, patto mantenuto: testimone __CPM_PATTO880 col lato · scritta disegnata (__CPM_SCRITTE458) · nella scena due
 *      striscioni sullo stesso muro (stessa x), larghi 24, che non si sovrappongono · forma della folla davvero '3d'.
 *   P2 folla a sagome, patto mantenuto: le stesse cose con forma 'sagome'.
 *   P3 patto tradito (sagome): striscione contro, fondo scuro e bordi rossi.
 *   T  nessuno striscione del patto nel varco del tunnel (lato panchine, x fra -4,77 e 4,77: giro 245).
 * Foto a 412 in out/patto-880/ (camera di collaudo __CPM_CAM904 puntata sulla curva).
 * Uso: node patto-880.mjs → verde. CPM_PROVA_ROSSO=1 → rifa' P1 con __CPM_NO_G880 e pretende il rosso. */
import fs from 'node:fs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const { startServer, launchBrowser, installCdnRoutes, sleep } = await import('./lib/harness.mjs');
const ROSSO = !!process.env.CPM_PROVA_ROSSO;
const OUT = new URL('./out/patto-880/', import.meta.url); fs.mkdirSync(OUT, { recursive: true });
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const CROWD = { tier: 'big', fill: 0.85, awayFill: 0.6, intensity: 0.85, passion: 75, loyalty: 70, capacity: 50000, attendance: 42500, seed: 129, meteo23: '',
  profile: { market: 70, passion: 75, history: 70, loyalty: 70, econ: 60 } };
const srv = await startServer(); const port = srv.address().port; const browser = await launchBrowser();

async function prova({ forma, stato, rosso, foto }) {
  const o = [];
  const s = JSON.parse(JSON.stringify(save)); const p = s.player; const tm = p.totalMatches | 0; p.name = 'Luca Prova';
  p.patto872 = { s: p.season, w: 3, k: 'curva', cid: p.club.id, cn: p.club.n, capo: 'Tamburo', stato, r: stato === 'mantenuto' ? 'si' : 'no', ve: { s: p.season, w: 30, tm, d: 'prova' } };
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true, deviceScaleFactor: 2 }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const err = []; page.on('pageerror', e => err.push(String(e.message).slice(0, 140)));
  await page.addInitScript(({ s, rosso, crowd }) => { window.__CPM_GLB = false; window.__CPM_TOD = 'night'; window.__CPM_STADIUM_TPL_FORCE = 'moderno_it'; window.__CPM_STADIUM_CAP_FORCE = crowd.capacity;
    window.__CPM_CROWD_OVERRIDE = crowd; if (rosso) window.__CPM_NO_G880 = true; localStorage.setItem('cpm-v3', JSON.stringify(s)); }, { s, rosso, crowd: CROWD });
  const url = `http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&folla=${forma}`;
  try {
    for (let t = 0; t < 3; t++) { try { await page.goto(url, { waitUntil: 'load', timeout: 120000 });
      await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); break; } catch (e) { if (t === 2) throw e; } }
    await sleep(1200);
    try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 25000 }); await sleep(900);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    await page.evaluate(() => window.__CPM_CAREER.playMatch());
    const t0 = Date.now(); const visti = [];
    while (Date.now() - t0 < 150000) { const ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()); if (visti[visti.length - 1] !== ph) visti.push(ph);
      if (ph === 'playing' || /^hl_/.test(String(ph))) break;
      await page.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(b => b.offsetParent && /Salta e gioca|Calcio d'inizio|Inizia la partita|Entra in campo|Gioca|Salta/i.test(b.textContent || ''));
        if (bs.length) bs[bs.length - 1].click(); }); await sleep(1500); }
    await page.waitForFunction(() => !!window.__CPM_PATTO880, null, { timeout: 30000 }).catch(() => {});
    try { await page.evaluate(() => window.__CPM_FORCE_SIT && window.__CPM_FORCE_SIT(13, true)); } catch (e) {}
    await sleep(3000);
    const r = await page.evaluate(() => {
      const t = window.__CPM_PATTO880 || null; const f = window.__CPM_FOLLA129 || {}; const R = window.__CPM_FOLLA499_RES; let scena = null;
      try { scena = R && R.mesh; while (scena && scena.parent) scena = scena.parent; } catch (e) {}
      const str = []; if (scena) scena.traverse(m => { if (m.isMesh && m.userData && m.userData.tifo485 === 'striscione') { const w = m.geometry && m.geometry.parameters ? m.geometry.parameters.width : null;
        str.push({ x: +m.position.x.toFixed(2), y: +m.position.y.toFixed(2), z: +m.position.z.toFixed(2), w }); } });
      return { t, forma: f.forma, str, scritte: (window.__CPM_SCRITTE458 || []).slice(), cr: (window.__CPM_COR872 || []).filter(x => x.k === 'cronaca').map(x => x.t) };
    });
    console.log(`  [${forma}/${stato}${rosso ? '/rosso' : ''}] fasi ${visti.join(' → ')} · testimone ${JSON.stringify(r.t)} · forma ${r.forma} · striscioni ${JSON.stringify(r.str)}`);
    const t = r.t;
    if (!t || !t.lato) o.push(`${forma}/${stato}: nessuno striscione del patto in scena (${JSON.stringify(t)})`);
    else {
      if (r.forma !== forma) o.push(`${forma}: la folla e' in forma ${r.forma}`);
      if (!r.scritte.includes(t.testo)) o.push(`${forma}: la scritta «${t.testo}» non e' stata disegnata`);
      const muro = r.str.filter(m => Math.abs(m.x - t.x) < 0.5);
      const pt = muro.find(m => Math.abs(m.z - t.z) < 0.1 && m.w === 24), ul = muro.find(m => Math.abs(m.z - t.ultras.z) < 0.1 && m.w === 24);
      if (!pt) o.push(`${forma}: lo striscione del patto non e' sul muro della curva (x ${t.x}, z ${t.z})`);
      if (!ul) o.push(`${forma}: lo striscione del gruppo non si e' spostato accanto (z ${t.ultras.z})`);
      if (pt && ul && Math.abs(pt.z - ul.z) < 24) o.push(`${forma}: i due striscioni si sovrappongono (${pt.z} e ${ul.z})`);
      if (Math.abs(t.x) < 30) o.push(`${forma}: lo striscione non sta in una curva (x ${t.x})`);
      if (stato === 'tradito' && (t.tipo !== 'contro' || t.colori[0] !== '#141414' || t.colori[1] !== '#d32f2f')) o.push(`tradito: striscione non «contro» ${JSON.stringify(t)}`);
      if (stato === 'mantenuto' && t.tipo !== 'pro') o.push(`mantenuto: striscione non «per te» ${JSON.stringify(t)}`);
      if (r.cr.length && !r.cr.some(c => c.includes(t.testo))) o.push(`${forma}: la cronaca dice un altro striscione (${r.cr[0]})`);
      /* T: niente nel varco del tunnel (lato panchine z<0, x fra -4,77 e 4,77) */
      if (Math.abs(t.x) <= 4.77 && t.z < 0) o.push('T: striscione del patto nel varco del tunnel');
      if (foto && t.x) { const sx = Math.sign(t.x);
        await page.evaluate(({ x, sx }) => { window.__CPM_CAM904 = { x: x - sx * 44, y: 7, z: 0, lx: x, ly: 3.2, lz: 0 }; }, { x: t.x, sx });
        await sleep(2500); await page.screenshot({ path: new URL(`curva-${forma}-${stato}-412.png`, OUT).pathname });
        await page.evaluate(({ x, sx, z }) => { window.__CPM_CAM904 = { x: x - sx * 30, y: 5, z: z, lx: x, ly: 2.6, lz: z }; }, { x: t.x, sx, z: t.z });
        await sleep(2500); await page.screenshot({ path: new URL(`vicino-${forma}-${stato}-412.png`, OUT).pathname }); }
    }
  } catch (e) { o.push(`${forma}/${stato}: ${String(e.message).slice(0, 140)}`); }
  if (err.length) o.push(`${forma}/${stato}: errori di pagina ${err.slice(0, 2).join(' | ')}`);
  await ctx.close(); return o;
}
let ok = true;
const v = [...await prova({ forma: '3d', stato: 'mantenuto', foto: true }), ...await prova({ forma: 'sagome', stato: 'mantenuto', foto: true }), ...await prova({ forma: 'sagome', stato: 'tradito', foto: true })];
v.forEach(x => console.log('  ✗ ' + x));
console.log(v.length ? 'VERDE FALLITO' : 'VERDE OK: lo striscione del patto e\' appeso al muro della curva, con la folla 3D e con le sagome'); if (v.length) ok = false;
if (ROSSO) { const rr = await prova({ forma: '3d', stato: 'mantenuto', rosso: true }); rr.slice(0, 3).forEach(x => console.log('  (rosso) ' + x));
  const rok = rr.length > 0; console.log(rok ? 'ROSSO ATTESO OK: con __CPM_NO_G880 niente striscione del patto in 3D' : 'ROSSO NON RIUSCITO'); if (!rok) ok = false; }
await browser.close(); srv.close(); process.exit(ok ? 0 : 1);
