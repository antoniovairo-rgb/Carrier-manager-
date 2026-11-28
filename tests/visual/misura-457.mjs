#!/usr/bin/env node
/* [giro 457 PO-648 «il mister e' vestito da vecchio» · «nelle scene 3D sembra uno zombie»] SONDA DI MISURA (non guardiano).
   Per ogni scena dove compare il mister (PANCHINA in partita · PREMIAZIONE/festa in campo) e per ogni ora (day/night, __CPM_TOD
   congelata): primo piano sul mister con camera di prova, foto, e misure dal testimone __CPM_MISTER457 (testa a schermo,
   postura, materiali, triangoli, clip) + dai pixel del viso (luminosita', saturazione, tinta media nella zona della testa).
   Uso: CPM_TAG=prima node misura-457.mjs   (CPM_ORE=day,night · CPM_SCENE=panchina,premiazione · CPM_ROSSO=1 arma __CPM_NO_G457)
   Foto in out/misura-457/<tag>-<scena>-<ora>.png e, con CPM_FOTO_DIR, anche li'. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TAG = process.env.CPM_TAG || 'prova';
const ORE = (process.env.CPM_ORE || 'day,night').split(',');
const SCENE = (process.env.CPM_SCENE || 'panchina,premiazione').split(',');
const ROSSO = !!process.env.CPM_ROSSO;
const OUT = path.join(__dirname, 'out', 'misura-457'); fs.mkdirSync(OUT, { recursive: true });
const FOTO = process.env.CPM_FOTO_DIR || null; if (FOTO) fs.mkdirSync(FOTO, { recursive: true });
const W = 412, H = 915;
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
let PNG = null; try { PNG = (await import('pngjs')).PNG; } catch (e) {}
function pixel(buf, ndc, ndcAlto) {
  if (!PNG || !ndc) return null;
  const img = PNG.sync.read(buf); const sx = img.width / 2, sy = img.height / 2;
  const cx = (ndc[0] + 1) * sx, cy = (1 - ndc[1]) * sy, cyA = (1 - ndcAlto[1]) * sy; const r = Math.max(3, Math.abs(cy - cyA) * 0.9);
  let n = 0, L = 0, S = 0, R = 0, G = 0, B = 0;
  for (let y = Math.round(cy - r); y <= cy + r; y++) for (let x = Math.round(cx - r); x <= cx + r; x++) {
    if (x < 0 || y < 0 || x >= img.width || y >= img.height) continue; if ((x - cx) ** 2 + (y - cy) ** 2 > r * r) continue;
    const i = (y * img.width + x) * 4, rr = img.data[i], gg = img.data[i + 1], bb = img.data[i + 2];
    const mx = Math.max(rr, gg, bb), mn = Math.min(rr, gg, bb); n++; L += (0.2126 * rr + 0.7152 * gg + 0.0722 * bb); S += mx ? (mx - mn) / mx : 0; R += rr; G += gg; B += bb;
  }
  if (!n) return null;
  return { px: n, raggio: +r.toFixed(1), luce: +(L / n).toFixed(1), sat: +(S / n).toFixed(3), rgb: [Math.round(R / n), Math.round(G / n), Math.round(B / n)] };
}
const tutto = [];
for (const ora of ORE) for (const scena of SCENE) {
  const p = await b.newPage({ viewport: { width: W, height: H } }); await installCdnRoutes(p);
  const errs = []; p.on('pageerror', e => errs.push(String(e && e.message || e)));
  const reti = []; p.on('request', q => { const u = q.url(); if (/actor-presenter|korward-regular-player|hyper-casual/.test(u)) reti.push(u.split('/').pop()); });
  await p.addInitScript(([o, r, ab]) => { window.__CPM_GLB = true; window.__CPM_TOD = o; window.__CPM_CER_HOLD = 1; window.__CPM_PRESENT = 1; if (r) window.__CPM_NO_G457 = 1; if (ab) window.__CPM_ABITO457 = ab; }, [ora, ROSSO, process.env.CPM_ABITO || null]);
  const rec = { scena, ora, braccio: ROSSO ? 'rosso' : 'verde', misure: null, pixel: null, foto: null, errori: errs };
  try {
    await openMatch(p, port, { skipLoadAll: true, name: 'Mister457' }); await sleep(1500);
    await p.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
    await p.addStyleTag({ content: '[data-cpm="voci"],button{visibility:hidden!important}' }).catch(() => {});
    if (scena === 'panchina') {
      await p.waitForFunction(() => window.__CPM_BENCH293 || (window.__CPM_PANCHINA904 && window.__CPM_PANCHINA904().glb > 0), null, { timeout: 90000 }).catch(() => {});
      await p.evaluate(() => { window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(false); window.__CPM_FORCE_SIT && window.__CPM_FORCE_SIT(0, true); }).catch(() => {}); await sleep(1500);
      /* mister di casa: posto bx+5 = -9, z -36 (src/12 mkFig) — primo piano frontale dal campo, all'altezza del viso */
      await p.evaluate(c => { window.__CPM_CAM904 = c; }, JSON.parse(process.env.CPM_CAM || '{"x":-9.0,"y":2.6,"z":-31.0,"lx":-9.0,"ly":1.1,"lz":-36.0}'));
      await sleep(5000);
    } else {
      await p.evaluate(() => { window.__CPM_CERCAM192 = 'mister'; window.__CPM_FORCE_CEREMONY({ kind: 'league' }); });
      await p.waitForFunction(() => { const m = window.__CPM_MISTER457 && window.__CPM_MISTER457(); return Array.isArray(m) && m.some(x => x.chi === 'premiazione'); }, null, { timeout: 40000 }).catch(() => {});
      await sleep(7000);
    }
    const m = await p.evaluate(() => window.__CPM_MISTER457 ? window.__CPM_MISTER457() : null).catch(() => null);
    await sleep(900);
    const m2 = await p.evaluate(() => window.__CPM_MISTER457 ? window.__CPM_MISTER457() : null).catch(() => null);
    const buf = await p.screenshot();
    const f = path.join(OUT, `${TAG}-${scena}-${ora}.png`); fs.writeFileSync(f, buf); rec.foto = f; if (FOTO) fs.writeFileSync(path.join(FOTO, `457-${TAG}-${scena}-${ora}.png`), buf);
    const sel = Array.isArray(m) ? (scena === 'panchina' ? m.find(x => x.chi.includes('casa')) : m.find(x => x.chi === 'premiazione')) : null;
    const sel2 = Array.isArray(m2) ? m2.find(x => sel && x.chi === sel.chi) : null;
    rec.misure = sel; rec.tutti = m;
    if (sel && sel2 && sel.clip && sel2.clip) rec.clipAvanza = sel2.clip.t !== sel.clip.t;
    rec.pixel = sel ? pixel(buf, sel.ndc, sel.ndcAlto) : null;
    rec.peso = await p.evaluate(() => ({ trameTuta: (window.__CPM_TUTA457 || []).length, dettaglio: window.__CPM_TUTA457 || [] })).catch(() => null); rec.reti = reti; rec.appoggio = [];for (let k = 0; k < 5; k++) { const h = await p.evaluate(() => window.__CPM_PANCHINA904 ? window.__CPM_PANCHINA904() : null).catch(() => null); if (h && h.appoggio) rec.appoggio.push(h.appoggio.filter(a => a.coach).map(a => a.piedi)); await sleep(700); }
  } catch (e) { rec.err = String(e && e.message || e); }
  tutto.push(rec); await p.close();
  console.log(JSON.stringify({ scena, ora, chi: rec.misure && rec.misure.chi, tri: rec.misure && rec.misure.tri, testaGiu: rec.misure && rec.misure.testaGiu, busto: rec.misure && rec.misure.busto, clip: rec.misure && rec.misure.clip, avanza: rec.clipAvanza, pixel: rec.pixel, err: rec.err, errori: errs.length, peso: rec.peso && rec.peso.trameTuta, appoggio: rec.appoggio, reti: [...new Set(reti)] }));
}
fs.writeFileSync(path.join(OUT, `${TAG}.json`), JSON.stringify(tutto, null, 1));
await b.close(); srv.close();
