#!/usr/bin/env node
/* [giro 465 · PO-699 «anche il mister ha la sua figurina!»] SONDA DI MISURA (e base del braccio di somiglianza di mister-457).
   Per ogni pagina: panchina della partita (corpi accesi, ora congelata __CPM_TOD), i QUATTRO dello staff (mister e vice di casa e
   ospiti) con la chiave forzata dal banco (__CPM_MISTER465 = {casa, ospiti}), primo piano frontale su ognuno e misure:
   - figurina: numero del volto, eta', capelli (classe, taglio), barba, viso, statura dichiarata (dal testimone __CPM_MISTER457.fig465);
   - resa: taglio/calotta/barba applicati (g432), statura misurata (sommita' della testa sopra la suola, in u = m), calzoncini visibili;
   - pixel (primo piano): colore della sommita' della testa e del mento, CIE76 contro il colore dei capelli (hc) e della barba (bn)
     misurati sulla figurina (tools/ritratti/capelli-445.py, barba-440.py).
   Uso: CPM_TAG=dopo node misura-465.mjs   (CPM_ORE=night,day · CPM_COPPIE="Nome A|Nome B;Nome C|Nome D" · CPM_ROSSO=1 arma
   __CPM_NO_G465 · CPM_PREMIAZIONE=1 anche il mister in premiazione). Esce con il JSON in out/misura-465/<tag>.json e le foto. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TAG = process.env.CPM_TAG || 'prova';
const ORE = (process.env.CPM_ORE || 'night,day').split(',');
const COPPIE = (process.env.CPM_COPPIE || 'Renato Ferrandi|Club Ospite Uno;Bruno Castellani|Club Ospite Due;Marco Valdini|Club Ospite Tre').split(';').map(x => x.split('|'));
const ROSSO = !!process.env.CPM_ROSSO;
const PREM = !!process.env.CPM_PREMIAZIONE;
const OUT = path.join(__dirname, 'out', 'misura-465'); fs.mkdirSync(OUT, { recursive: true });
const W = 412, H = 915;
let PNG = null; try { PNG = (await import('pngjs')).PNG; } catch (e) {}
const lab = (rgb) => { const f = v => { v /= 255; return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92; }; const [r, g, b] = rgb.map(f);
  const X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, Y = 0.2126 * r + 0.7152 * g + 0.0722 * b, Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
  const t = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116; return [116 * t(Y) - 16, 500 * (t(X) - t(Y)), 200 * (t(Y) - t(Z))]; };
const hex = h => { const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const de = (a, b) => { const A = lab(a), B = lab(b); return +Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]).toFixed(1); };
function media(img, ndc, r) {
  if (!ndc) return null; const cx = (ndc[0] + 1) * img.width / 2, cy = (1 - ndc[1]) * img.height / 2; let n = 0, R = 0, G = 0, B = 0;
  for (let y = Math.round(cy - r); y <= cy + r; y++) for (let x = Math.round(cx - r); x <= cx + r; x++) {
    if (x < 0 || y < 0 || x >= img.width || y >= img.height || (x - cx) ** 2 + (y - cy) ** 2 > r * r) continue; const i = (y * img.width + x) * 4; R += img.data[i]; G += img.data[i + 1]; B += img.data[i + 2]; n++; }
  return n ? [Math.round(R / n), Math.round(G / n), Math.round(B / n)] : null;
}
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const tutto = [];
for (const ora of ORE) for (const [casa, ospiti] of COPPIE) {
  const p = await b.newPage({ viewport: { width: W, height: H } }); await installCdnRoutes(p);
  const errs = []; p.on('pageerror', e => errs.push(String(e && e.message || e)));
  await p.addInitScript(([o, r, c, os, ri]) => { window.__CPM_GLB = true; window.__CPM_TOD = o; window.__CPM_CER_HOLD = 1; window.__CPM_PRESENT = 1; window.__CPM_MISTER465 = { casa: c, ospiti: os }; if (r) window.__CPM_NO_G465 = 1; if (ri != null) window.__CPM_RIENTRO465 = +ri; }, [ora, ROSSO, casa, ospiti, process.env.CPM_RIENTRO || null]);
  const rec = { ora, casa, ospiti, braccio: ROSSO ? 'rosso' : 'verde', persone: [], errori: errs };
  try {
    await openMatch(p, port, { skipLoadAll: true, name: 'Mister465' }); await sleep(1500);
    await p.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
    await p.addStyleTag({ content: '[data-cpm="voci"],button{visibility:hidden!important}' }).catch(() => {});
    await p.waitForFunction(() => window.__CPM_BENCH293 || (window.__CPM_PANCHINA904 && window.__CPM_PANCHINA904().glb > 0), null, { timeout: 90000 }).catch(() => {});
    await p.evaluate(() => { window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(false); window.__CPM_FORCE_SIT && window.__CPM_FORCE_SIT(0, true); }).catch(() => {});
    await sleep(2500);
    const m0 = await p.evaluate(() => window.__CPM_MISTER457 ? window.__CPM_MISTER457() : null).catch(() => null);
    const staff = process.env.CPM_SOLO_PREM ? [] : (Array.isArray(m0) ? m0 : []).filter(x => /panchina/.test(x.chi) && x.testa);
    for (const s of staff) {
      const t = s.testa; const cam = { x: t[0], y: t[1] + 0.02, z: t[2] + 1.15, lx: t[0], ly: t[1] - 0.02, lz: t[2] };
      await p.evaluate(c => { window.__CPM_CAM904 = c; }, cam); await sleep(2600);
      const m = await p.evaluate(() => window.__CPM_MISTER457 ? window.__CPM_MISTER457() : null).catch(() => null);
      const q = (Array.isArray(m) ? m : []).find(x => x.chi === s.chi) || s;
      const buf = await p.screenshot(); const nome = `${TAG}-${ora}-${s.chi.replace(/\W+/g, '_')}-${(q.fig465 && q.fig465.n) || 'x'}.png`; fs.writeFileSync(path.join(OUT, nome), buf);
      const pers = { chi: s.chi, fig: q.fig465 || null, g432: q.g432 || null, tuta: q.tuta ? { calzoncini465: q.tuta.calzoncini465, scarpe465: q.tuta.scarpe465 || null } : null, foto: nome, tri: q.tri };
      const geo = await p.evaluate((chi) => window.__CPM_MISTER465G ? window.__CPM_MISTER465G(chi) : null, s.chi).catch(() => null);
      pers.geo = geo;
      if (PNG && geo) { const img = PNG.sync.read(buf); pers.pxCapelli = media(img, geo.ndcCima, 5); pers.pxMento = media(img, geo.ndcMento, 4);
        const F = await p.evaluate(n => { const I = (typeof VOLTI23 !== 'undefined') ? VOLTI23.idx : null; const r = I && (I.s.find(x => x.n === n)); return r ? { hc: r.hc || null, bn: r.bn || null, p: r.p || null } : null; }, q.fig465 && q.fig465.n).catch(() => null);
        pers.figPx = F;
        if (F && F.hc && pers.pxCapelli) pers.deCapelli = de(pers.pxCapelli, hex(F.hc));
        if (F && F.bn && pers.pxMento) pers.deMento = de(pers.pxMento, hex(F.bn));
        if (F && F.p && pers.pxMento) pers.deMentoPelle = de(pers.pxMento, hex(F.p)); }
      if (/casa-6$/.test(s.chi) || process.env.CPM_INTERO) { const c2 = { x: t[0] + 1.2, y: t[1] + 0.9, z: t[2] + 3.4, lx: t[0], ly: t[1] - 0.8, lz: t[2] };
        await p.evaluate(c => { window.__CPM_CAM904 = c; }, c2); await sleep(2600); const n2 = nome.replace('.png', '-intero.png'); fs.writeFileSync(path.join(OUT, n2), await p.screenshot()); pers.fotoIntero = n2; }
      rec.persone.push(pers);
      console.log(JSON.stringify({ ora, chi: s.chi, n: pers.fig && pers.fig.n, e: pers.fig && pers.fig.e, h: pers.fig && pers.fig.h, t: pers.fig && pers.fig.t, b: pers.fig && pers.fig.b, viso: pers.fig && pers.fig.viso, cm: pers.fig && pers.fig.cm, alto: geo && geo.alto, g432: pers.g432 && [pers.g432.t, pers.g432.calotta, pers.g432.barba], calz: pers.tuta && pers.tuta.calzoncini465, dC: pers.deCapelli, dM: pers.deMento, dMP: pers.deMentoPelle }));
    }
    if (PREM) {
      await p.evaluate(() => { window.__CPM_CAM904 = null; delete window.__CPM_CAM904; window.__CPM_CERCAM192 = 'mister'; window.__CPM_FORCE_CEREMONY({ kind: 'league' }); });
      await p.waitForFunction(() => { const m = window.__CPM_MISTER457 && window.__CPM_MISTER457(); return Array.isArray(m) && m.some(x => x.chi === 'premiazione'); }, null, { timeout: 40000 }).catch(() => {});
      for (let k = 0; k < (+process.env.CPM_SEQ || 0); k++) { await sleep(1500); fs.writeFileSync(path.join(OUT, `${TAG}-${ora}-premseq-${k}.png`), await p.screenshot()); }
      await sleep(7000);
      const m = await p.evaluate(() => window.__CPM_MISTER457 ? window.__CPM_MISTER457() : null).catch(() => null);
      const q = (Array.isArray(m) ? m : []).find(x => x.chi === 'premiazione');
      const nome = `${TAG}-${ora}-premiazione-${(q && q.fig465 && q.fig465.n) || 'x'}.png`; fs.writeFileSync(path.join(OUT, nome), await p.screenshot());
      const geo = await p.evaluate(() => window.__CPM_MISTER465G ? window.__CPM_MISTER465G('premiazione') : null).catch(() => null);
      rec.premiazione = { fig: q && q.fig465, g432: q && q.g432, tuta: q && q.tuta && { calzoncini465: q.tuta.calzoncini465 }, foto: nome, geo };
      if (q && q.testa) { const t = q.testa, fr = (geo && geo.fronte) || [0, 1]; await p.evaluate(c => { window.__CPM_CAM904 = c; }, { x: t[0] + fr[0] * 1.15, y: t[1] + 0.02, z: t[2] + fr[1] * 1.15, lx: t[0], ly: t[1] - 0.02, lz: t[2] }); await sleep(2600);
        const n3 = nome.replace('.png', '-viso.png'); let buf3 = await p.screenshot();
        for (let k = 0; k < 4 && PNG; k++) { const im = PNG.sync.read(buf3); let L = 0, n = 0; for (let i = 0; i < im.data.length; i += 4 * 97) { L += im.data[i] + im.data[i + 1] + im.data[i + 2]; n++; } if (L / n / 3 > 25) break; rec.premiazione.nero = (rec.premiazione.nero | 0) + 1; await sleep(2000); buf3 = await p.screenshot(); }/* uno stacco nero di regia non e' il mister: si riscatta (dichiarato in «nero») */ fs.writeFileSync(path.join(OUT, n3), buf3); rec.premiazione.fotoViso = n3;
        const g3 = await p.evaluate(() => window.__CPM_MISTER465G ? window.__CPM_MISTER465G('premiazione') : null).catch(() => null); rec.premiazione.geoViso = g3; }
      console.log(JSON.stringify({ ora, chi: 'premiazione', n: q && q.fig465 && q.fig465.n, g432: q && q.g432 && [q.g432.t, q.g432.calotta, q.g432.barba], alto: geo && geo.alto, calz: q && q.tuta && q.tuta.calzoncini465 }));
    }
  } catch (e) { rec.err = String(e && e.message || e); console.log('ERRORE', rec.err); }
  rec.indice = await p.evaluate(() => (typeof VOLTI23 !== 'undefined') ? VOLTI23.stato : null).catch(() => null);
  tutto.push(rec); await p.close();
}
fs.writeFileSync(path.join(OUT, `${TAG}.json`), JSON.stringify(tutto, null, 1));
await b.close(); srv.close();
