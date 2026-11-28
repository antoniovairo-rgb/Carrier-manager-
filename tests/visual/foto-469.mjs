#!/usr/bin/env node
/* [giro 469, PO-697] FOTO prima/dopo: strisce di fotogrammi CONSECUTIVI dei piedi di (a) un corpo LONTANO (lod2) appena fermato e
   (b) del PORTIERE fermo che ruota, rosso window.__CPM_NO_G469 e verde, stesse scene. GLB acceso, notte, banco, telefono 412x915 a x2.
   Il corpo si sceglie dal testimone __CPM_PIEDI.v451.ult455 (radice proiettata, modo, dettaglio). Ritaglio attorno ai piedi,
   ingrandito. Uscita: docs/collaudo-po/469-lontano.png e 469-portiere.png. Sola documentazione, non giudica.
   USO: node foto-469.mjs   (CPM_GI_L=scene per il corpo lontano, CPM_GI_P=scene per il portiere)                                 */
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep, __dirname as LIBDIR } from './lib/harness.mjs';
const DOC = path.join(LIBDIR, '..', '..', '..', 'docs', 'collaudo-po'); fs.mkdirSync(DOC, { recursive: true });
const GI_L = (process.env.CPM_GI_L || '0,89,51').split(',').map(Number), GI_P = (process.env.CPM_GI_P || '5,51,0').split(',').map(Number);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function striscia(rosso, modo, scene) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, serviceWorkers: 'block' }); await installCdnRoutes(ctx);
  const page = await ctx.newPage();
  await page.addInitScript(r => { window.__CPM_GLB = true; window.__CPM_REC = true; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_TOD = 'night'; window.__CPM_PIEDI_REC = 1; window.__CPM_PIEDI451 = 1; if (r) window.__CPM_NO_G469 = 1; }, rosso);
  await openMatch(page, port); await page.waitForFunction(() => window.__CPM_GLB_READY === true, null, { timeout: 90000 }).catch(() => {}); await sleep(600);
  for (const gi of scene) {
    await page.evaluate(() => { window.__CPM_FORCE_INTRO = 1; window.__CPM_FROZEN = false; window.__CPM_PIEDI = null; });
    await page.evaluate(g => window.__CPM_FORCE_SIT(g, true), gi).catch(() => {}); await sleep(1500);
    await page.evaluate(() => { window.__CPM_FORCE_OUTCOME = 'fail'; }); await page.evaluate(() => window.__CPM_RESOLVE(0)).catch(() => {});
    const r = await page.evaluate(({ modo }) => new Promise(res => {
      const cv = document.querySelector('canvas'); const out = []; let ai = null, y0 = null; const t0 = performance.now();
      const giro = () => {
        if (performance.now() - t0 > 30000) return res({ out: [], ai });
        const U = window.__CPM_PIEDI && window.__CPM_PIEDI.v451 && window.__CPM_PIEDI.v451.ult455; const u0f = true;
        if (u0f && U && ai != null && U[ai] && U[ai].mo !== 'ferma') { out.length = 0; ai = null; }/* resta fermo per tutta la striscia */
        if (U && ai == null) for (const [k, u] of Object.entries(U)) {
          if (modo === 'portiere' && u.cl === 'portiere' && u.mo === 'ferma' && Math.abs(u.nx) < 0.7 && u.ny > -0.7 && u.ny < 0.5 && u.gw < 0.05) { ai = k; break; }
          if (modo === 'lontano' && u.lod === 'lod2' && (u.cl === 'avversario' || u.cl === 'compagno') && u.mo === 'ferma' && u.st < 0.12 && Math.abs(u.nx) < 0.7 && u.ny > -0.7 && u.ny < 0.5 && u.gw < 0.05) { ai = k; break; }
        }
        let u = ai != null && U ? U[ai] : null;
        /* il corpo deve restare in quadro e la camera ferma: se il testimone non lo aggiorna piu' (fuori quadro) o la sua posizione salta (stacco), si ricomincia */
        if (u && out.length && (u.f === out[out.length - 1].f || Math.hypot(u.nx - out[out.length - 1].nx, u.ny - out[out.length - 1].ny) > 0.08)) { out.length = 0; ai = null; u = null; }
        if (u && cv) { const R = cv.getBoundingClientRect(), dp = cv.width / R.width, cw = (modo === 'portiere' ? 90 : 60) * dp, ch = cw * 4 / 3;
          const cx = (u.nx + 1) / 2 * cv.width, cy = (1 - u.ny) / 2 * cv.height; const x = Math.max(0, Math.min(cv.width - cw, cx - cw / 2)), y = Math.max(0, Math.min(cv.height - ch, cy - ch * 0.78));
          const c2 = document.createElement('canvas'); c2.width = 240; c2.height = 320; c2.getContext('2d').drawImage(cv, x, y, cw, ch, 0, 0, 240, 320);
          out.push({ img: c2.toDataURL('image/png'), st: `${u.mo} ${u.st}s · ${u.lod}`, t: +(window.__CPM_SCENET || 0).toFixed(2), f: u.f, nx: u.nx, ny: u.ny });
          if (out.length >= 10) return res({ out, ai, cl: u.cl }); }
        requestAnimationFrame(giro);
      };
      requestAnimationFrame(giro);
    }), { modo });
    if (r.out.length) { await ctx.close(); return { gi, ...r }; }
    console.log(`  ${modo} ${rosso ? 'prima' : 'dopo'} gi${gi}: nessun corpo adatto`);
  }
  await ctx.close(); return null;
}
const ctx2 = await b.newContext({ viewport: { width: 1400, height: 900 } }); const pg = await ctx2.newPage();
for (const modo of ['lontano', 'portiere']) {
  const sc = modo === 'lontano' ? GI_L : GI_P;
  const P = await striscia(true, modo, sc), D = await striscia(false, modo, sc);
  const riga = (tit, S) => !S ? `<div class="t">${tit}: nessuna cattura</div>` : `<div class="t">${tit} · scena gi${S.gi} · corpo ${S.ai} (${S.cl})</div><div class="f">${S.out.map(o => `<figure><img src="${o.img}"><figcaption>t ${o.t}s · ${o.st}</figcaption></figure>`).join('')}</div>`;
  await pg.setContent(`<html><body style="margin:0;background:#11151c;color:#e8edf3;font:13px Arial"><div style="padding:12px 16px"><b>Giro 469 · ${modo === 'lontano' ? 'piedi di un corpo lontano appena fermato' : 'piedi del portiere fermo'}</b> — 10 fotogrammi consecutivi, notte, GLB acceso, ritaglio ingrandito attorno ai piedi.</div>${riga('PRIMA (rosso __CPM_NO_G469)', P)}${riga('DOPO (verde: piedi piantati e passi)', D)}<style>.t{padding:8px 16px 4px;font-weight:bold}.f{display:flex;gap:4px;padding:0 16px 10px}figure{margin:0}img{width:128px;height:171px;display:block;border:1px solid #2a3340}figcaption{font-size:10px;width:128px}</style></body></html>`);
  const out = path.join(DOC, `469-${modo}.png`); await pg.screenshot({ path: out, fullPage: true });
  console.log(`→ ${modo}: prima ${P ? 'gi' + P.gi + ' corpo ' + P.ai : '—'} · dopo ${D ? 'gi' + D.gi + ' corpo ' + D.ai : '—'} → ${out}`);
}
await b.close(); srv.close(); process.exit(0);
