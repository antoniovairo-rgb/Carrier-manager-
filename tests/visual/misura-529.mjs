#!/usr/bin/env node
/* [giro 529 PO-722 b «all'ingresso dal tunnel ... si vede il nero come sfondo» + precisazione PO 01/12 «era uno sfondo nero nel tunnel molto
   invadente»] SONDA: percorso vero (salvataggio -> partita -> ingresso in campo), corpi accesi, notte congelata, telefono 412x915.
   A 2 s di scena fotografa e interroga la scena (testimone __CPM_T529) su una griglia di punti del quadro: per ogni punto il primo oggetto
   opaco (corpi esclusi) e il colore della foto. Conta la QUOTA DEL QUADRO 3D coperta da pixel quasi neri (luminanza < 0,06) che la scena
   attribuisce a oggetti di stadio diversi dal corridoio del tunnel (il buio voluto della bocca, giro 411) e dal cielo.
   CPM_SCENARI (default sudamericano,catino,comunale,moderno_it) · CPM_FOTO_DIR · CPM_TAG.
   Uso: CPM_CHROME=/opt/pw-browsers/chromium PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers node misura-529.mjs */
import fs from 'node:fs'; import path from 'node:path'; import { PNG } from 'pngjs';
import { startServer, launchBrowser, installCdnRoutes, sleep, ROOT } from './lib/harness.mjs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const TPL = { sudamericano: 40000, catino: 25000, comunale: 15000, moderno_it: 45000, borgo: 3000, arena: 60000, storico_it: 30000, mattoni: 30000, provincia: 8000, inglese: 35000, tedesco: 60000, spagnolo: 50000, francese: 40000, olandese: 30000 };
export const SCEN_DEF = 'sudamericano,catino,comunale,moderno_it';
const DIR = process.env.CPM_FOTO_DIR || path.join(ROOT, 'tests', 'visual', 'out', 'giro529'); fs.mkdirSync(DIR, { recursive: true });
const TAG = process.env.CPM_TAG || 'verde';
export async function misura(b, port, nome, init = {}) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block' }); await installCdnRoutes(ctx); const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 140)));
  await page.addInitScript(o => { window.__CPM_GLB = true; window.__CPM_TOD = 'night'; window.__CPM_PRESENT = 1; window.__CPM_WALKTEST74 = 1; window.__CPM_TIPO206 = 'normale';
    window.__CPM_STADIUM_TPL_FORCE = o.tpl; window.__CPM_STADIUM_CAP_FORCE = o.cap; for (const k of Object.keys(o.init)) window[k] = o.init[k]; localStorage.setItem('cpm-v3', JSON.stringify(o.s)); },
  { s: SAVE, tpl: nome, cap: TPL[nome] || 30000, init });
  const out = { nome };
  try {
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&cpmwx=partly`, { waitUntil: 'load', timeout: 180000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 120000 }); await sleep(1200);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 60000 }); await sleep(2000);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    await page.evaluate(() => window.__CPM_CAREER.playMatch());
    const ph = () => page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
    for (let k = 0; k < 70; k++) { if ((await ph()) === 'walkout') break;
      await page.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(b => b.offsetParent !== null); const x = bs.find(b => /Vedi le formazioni|Ingresso in campo|Diplomatico|Siamo pronti|Continua/i.test(b.textContent || '') && !/Salta/i.test(b.textContent || '')); if (x) x.click(); }).catch(() => {}); await sleep(700); }
    out.walk = (await ph()) === 'walkout';
    if (out.walk) {
      const t0 = Date.now(); while (Date.now() - t0 < 300000) { const s = await page.evaluate(() => window.__CPM_T411 && window.__CPM_T411()).catch(() => null); if (s && s.t >= 2.0) { out.t = s.t; out.tun = s.tun; break; } if ((await ph()) !== 'walkout') break; await sleep(80); }
      const buf = await page.screenshot({ type: 'png' }); fs.writeFileSync(path.join(DIR, `${TAG}-${nome}.png`), buf); const png = PNG.sync.read(buf);
      const RC = await page.evaluate(() => { let best = null; for (const c of document.querySelectorAll('canvas')) { const r = c.getBoundingClientRect(); if (!best || r.width * r.height > best.w * best.h) best = { x: r.left, y: r.top, w: r.width, h: r.height }; } return best; });
      const N = 24, punti = []; for (let i = 0; i < N; i++) for (let j = 0; j < N * 2; j++) punti.push([-1 + (i + 0.5) * 2 / N, 1 - (j + 0.5) * 2 / (N * 2)]);
      const hits = await page.evaluate(P => P.map(([x, y]) => { const r = window.__CPM_T529 ? window.__CPM_T529(x, y) : null; return r && r.length ? r[r.length - 1] : null; }), punti);
      const ombre = {}; let nero = 0, neroStadio = 0, tot = 0;
      punti.forEach(([nx, ny], i) => { const px = Math.round(RC.x + (nx + 1) / 2 * RC.w), py = Math.round(RC.y + (1 - ny) / 2 * RC.h); if (px < 0 || py < 0 || px >= png.width || py >= png.height) return;
        let s = 0, n = 0; for (let y = py - 2; y <= py + 2; y++) for (let x = px - 2; x <= px + 2; x++) { const k = (y * png.width + x) * 4; s += (0.2126 * png.data[k] + 0.7152 * png.data[k + 1] + 0.0722 * png.data[k + 2]) / 255; n++; }
        const L = s / n; tot++; if (L >= 0.06) return; nero++; const h = hits[i]; if (!h) return; /* cielo */
        const tunnel = h.k && /tunnel|bocca/.test(h.k) || (out.tun && Math.abs(h.p[0] - out.tun.x) < 3.3 && h.p[1] < 3.05 && h.p[2] < out.tun.z1 + 0.6);
        if (tunnel) return; neroStadio++; const key = `${h.g} ${h.gp} col ${h.col} map ${h.map} k ${h.k}`; (ombre[key] = ombre[key] || { n: 0, es: h }).n++; });
      out.quota = +(neroStadio / tot).toFixed(3); out.quotaNero = +(nero / tot).toFixed(3); out.chi = Object.entries(ombre).sort((a, b) => b[1].n - a[1].n).slice(0, 6).map(([k, v]) => ({ n: v.n, k, es: v.es }));
    }
  } catch (e) { out.errore = String(e.message).slice(0, 200); }
  out.errori = errs.slice(0, 3); await ctx.close(); return out; }
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(process.env.CPM_ROOT || ROOT); const port = srv.address().port; const b = await launchBrowser(); const tutti = [];
  const init = process.env.CPM_PROVA_ROSSO ? { __CPM_NO_G529: true } : {};
  for (const n of (process.env.CPM_SCENARI || SCEN_DEF).split(',')) { const o = await misura(b, port, n, init); tutti.push(o);
    console.log(`${n}: t ${o.t} · nero di stadio ${o.quota} (nero totale ${o.quotaNero}) ${o.errore || ''} ${(o.errori || []).join(' | ')}`); for (const c of (o.chi || [])) console.log(`   ${c.n} · ${c.k} · bb ${JSON.stringify(c.es.bb)} p ${JSON.stringify(c.es.p)}`); }
  fs.writeFileSync(path.join(DIR, `misura-529-${TAG}.json`), JSON.stringify(tutti, null, 1)); await b.close(); srv.close(); process.exit(0); }
