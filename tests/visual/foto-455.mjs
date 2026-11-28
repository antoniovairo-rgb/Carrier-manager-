#!/usr/bin/env node
/* [giro 455, PO-665] FOTO prima/dopo: striscia di fotogrammi consecutivi dei PIEDI di un corpo appena fermato (radice sotto 0,3 m/s,
   fermo da 0,05-0,6 s, dettaglio lod0), verde e rosso __CPM_NO_G455, stesse scene. GLB acceso, notte, banco, telefono 412x915 a x2.
   Il corpo si sceglie dal testimone __CPM_PIEDI.v451.ult455 (posizione proiettata della radice, stato della locomozione).
   Uscita: docs/collaudo-po/455-<braccio>-<n>.png (striscia montata) + 455-confronto.png. Sola documentazione, non giudica.      */
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep, __dirname as LIBDIR } from './lib/harness.mjs';
const DOC = path.join(LIBDIR, '..', '..', '..', 'docs', 'collaudo-po'); fs.mkdirSync(DOC, { recursive: true });
const TMP = path.join(LIBDIR, '..', 'out', 'foto-455'); fs.mkdirSync(TMP, { recursive: true });
const SCENE = (process.env.CPM_GI || '64,0,112').split(',').map(Number);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const W = 412, H = 915, N = 6;
async function braccio(nome) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, serviceWorkers: 'block' }); await installCdnRoutes(ctx);
  const page = await ctx.newPage();
  await page.addInitScript(r => { window.__CPM_GLB = true; window.__CPM_REC = true; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_TOD = 'night'; window.__CPM_PIEDI_REC = 1; window.__CPM_PIEDI451 = 1; if (r) window.__CPM_NO_G455 = 1; }, nome === 'rosso');
  await openMatch(page, port); await page.waitForFunction(() => window.__CPM_GLB_READY === true, null, { timeout: 90000 }).catch(() => {}); await sleep(600);
  const strisce = [];
  for (const gi of SCENE) {
    if (strisce.length >= 2) break;
    await page.evaluate(() => { window.__CPM_FORCE_INTRO = 1; window.__CPM_FROZEN = false; window.__CPM_PIEDI = null; });
    await page.evaluate(g => window.__CPM_FORCE_SIT(g, true), gi).catch(() => {}); await sleep(2500);
    await page.evaluate(() => { window.__CPM_FORCE_OUTCOME = 'fail'; }); await page.evaluate(() => window.__CPM_RESOLVE(0)).catch(() => {});
    const cattura = await page.evaluate(({ N, W, H }) => new Promise(res => {
      const cv = document.querySelector('canvas'); const out = []; let armato = null, k = 0; const t0 = performance.now();
      const giro = () => {
        if (performance.now() - t0 > 25000) return res({ out, armato });
        const U = window.__CPM_PIEDI && window.__CPM_PIEDI.v451 && window.__CPM_PIEDI.v451.ult455; const u = U && U[0];
        if (!armato && u && performance.now() - t0 > 1500) armato = { nx: u.nx, ny: u.ny, rw: u.rw, ts: u.ts };/* anello: si cattura sempre, si chiude a corpo fermo da 0,5 s */
        if (armato && cv) { if (true) { const r = cv.getBoundingClientRect(), dp = cv.width / r.width; const cw = 120 * dp, ch = 160 * dp;
            const G4 = window.__CPM_FRAME480 || {}; const nx = G4.px455 != null ? G4.px455 : (u ? u.nx : armato.nx), ny = G4.py455 != null ? G4.py455 : (u ? u.ny : armato.ny); const cx = (nx + 1) / 2 * cv.width, cy = (1 - ny) / 2 * cv.height; const x = Math.max(0, Math.min(cv.width - cw, cx - cw / 2)), y = Math.max(0, Math.min(cv.height - ch, cy - ch * 0.8));
            const c2 = document.createElement('canvas'); c2.width = 240; c2.height = 320; c2.getContext('2d').drawImage(cv, x, y, cw, ch, 0, 0, 240, 320);
            const G6 = window.__CPM_FRAME480 || {}; out.push({ den: Math.abs(G6.px455) < 0.8 && G6.py455 > -0.8 && G6.py455 < 0.6 && !(u && u.gw >= 0.1), img: c2.toDataURL('image/png'), st: u ? `${u.mo} ${u.st}s · corsa ${u.rw}·${u.ts}` : '—', t: +(window.__CPM_SCENET || 0).toFixed(2) }); }
          k++; if (out.length > N) out.shift(); const G5 = window.__CPM_FRAME480 || {}; if (u && u.mo === 'ferma' && u.st >= 0.5 && out.length >= N && out.every(o => o.den)) return res({ out, armato }); }/* l'eroe dentro il quadro alla chiusura */
        requestAnimationFrame(giro);
      };
      requestAnimationFrame(giro);
    }), { N: 10, W, H });
    if (!cattura.out.length) { console.log(`  ${nome} gi${gi}: l'eroe non si e' fermato in vista`); continue; }
    const shots = [], stati = [];
    cattura.out.forEach((o, k) => { const f = path.join(TMP, `${nome}-${gi}-${k}.png`); fs.writeFileSync(f, Buffer.from(o.img.split(',')[1], 'base64')); shots.push(f); stati.push(`t ${o.t}s · ${o.st}`); });
    const pres = { i: 0, cl: 'eroe', st: 0 };
    console.log(`  ${nome} gi${gi}: eroe fermo, corsa all'arresto ${cattura.armato.rw}·${cattura.armato.ts} → ${stati.join(' | ')}`);
    strisce.push({ gi, corpo: pres.i, cl: pres.cl, shots, stati });
    console.log(`  ${nome} gi${gi}: corpo ${pres.i} (${pres.cl}) fermo da ${pres.st} s · corsa peso ${pres.rw} cadenza ${pres.ts} → ${stati.join(' | ')}`);
  }
  await ctx.close(); return strisce;
}
const R = { prima: await braccio('rosso'), dopo: await braccio('verde') };
/* montaggio: una riga per striscia, fotogrammi in sequenza, didascalia sotto */
const ctx = await b.newContext({ viewport: { width: 1200, height: 900 } }); const page = await ctx.newPage();
const img = f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
const blocco = (tit, S) => S.map(s => `<div class="r"><div class="t">${tit} · scena gi${s.gi} · corpo ${s.corpo} (${s.cl})</div><div class="f">${s.shots.map((f, k) => `<figure><img src="${img(f)}"><figcaption>${s.stati[k]}</figcaption></figure>`).join('')}</div></div>`).join('');
await page.setContent(`<html><body style="margin:0;background:#11151c;color:#e8edf3;font:13px Arial"><div style="padding:12px 16px"><b>Giro 455 · piedi di un corpo appena fermato</b> — fotogrammi consecutivi fino a 0,5 s di arresto, notte, GLB acceso. Didascalia: modo della radice · fermo da · peso·cadenza della corsa.</div>${blocco('PRIMA (rosso __CPM_NO_G455)', R.prima)}${blocco('DOPO (giro 455)', R.dopo)}<style>.r{padding:6px 16px}.t{margin:4px 0;color:#9fb3c8}.f{display:flex;gap:6px}figure{margin:0}img{width:180px;height:240px;display:block;border:1px solid #2a3442}figcaption{font-size:11px;color:#c5d0db;width:180px}</style></body></html>`);
const out = path.join(DOC, '455-confronto.png'); await page.screenshot({ path: out, fullPage: true }); await ctx.close();
await b.close(); srv.close(); console.log('→ ' + path.relative(path.join(LIBDIR, '..', '..', '..'), out)); process.exit(0);
