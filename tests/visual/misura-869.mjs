#!/usr/bin/env node
/* [giro 869 · PO-1090] SONDA: sguardo del mister e colore della CALOTTA nell'ufficio (metro di pelle-240 sulla chioma).
   Stampa sguardo della clip (prima della correzione) e dopo, e per la calotta ritratto vs resa (mediane) con la distanza CIE76.
   CPM_ROSSO=1 arma __CPM_NO_G869. CPM_TEMA=panchina|fiducia|rinnovo. CPM_FOTO=1 salva i primi piani in out/misura-869/. */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
export const lab = ([r, g, bb]) => { const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; const R = f(r), G = f(g), B = f(bb);
  let x = (R * .4124 + G * .3576 + B * .1805) / .95047, y = R * .2126 + G * .7152 + B * .0722, z = (R * .0193 + G * .1192 + B * .9505) / 1.08883; const t = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116; x = t(x); y = t(y); z = t(z); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
export const dE = (a, c) => { const A = lab(a), C = lab(c); return Math.hypot(A[0] - C[0], A[1] - C[1], A[2] - C[2]); };
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const OUT = new URL('./out/misura-869/', import.meta.url); fs.mkdirSync(OUT, { recursive: true });
const ROSSO = process.env.CPM_ROSSO === '1', TEMA = process.env.CPM_TEMA || 'panchina', FOTO = process.env.CPM_FOTO === '1';
const srv = await startServer(); const b = await launchBrowser();
const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
const pe = []; page.on('pageerror', e => pe.push(String(e.message).slice(0, 160)));
await page.addInitScript(([s, r, c]) => { window.__CPM_UFFICIO862 = 1; if (r) window.__CPM_NO_G869 = 1; if (c) window.__CPM_C869 = c; localStorage.setItem('cpm-v3', JSON.stringify(s)); }, [save, ROSSO, process.env.CPM_C869 ? process.env.CPM_C869.split(',').map(Number) : null]);
await page.goto(`http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 90000 }); await sleep(1200);
try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 60000 }); await sleep(1500);
await page.evaluate(() => window.__CPM_CAREER.dismiss()); await sleep(600);
await page.evaluate(t => window.__CPM_CAREER.misterUfficio862(t), TEMA);
await page.waitForFunction(() => window.__CPM_UFF862 && window.__CPM_UFF862.pronta, null, { timeout: 90000 });
await page.waitForFunction(() => { const s = document.querySelector('[data-cpm="ufficio862"] canvas'); return !!s; }, null, { timeout: 30000 });
/* la testa cotta arriva dopo il corpo: si aspetta la calotta misurabile (evento), non un tempo */
let C = null; const t0 = Date.now();
while (Date.now() - t0 < 90000) { await page.evaluate(f => { window.__CPM_G869W = { chiedi: true, esiti: [], foto: f }; }, FOTO);
  await page.waitForFunction(() => { const W = window.__CPM_G869W; return W && (W.esiti.length || W.errore); }, null, { timeout: 20000 }).catch(() => {});
  C = await page.evaluate(() => { const W = window.__CPM_G869W; return W.errore ? { errore: W.errore } : W.esiti[0]; });
  if (C && C.rif) break; await sleep(1500); }
await sleep(4000);
const st = await page.evaluate(() => JSON.parse(JSON.stringify(window.__CPM_UFF862)));
if (FOTO && C && C.foto) for (const k of Object.keys(C.foto)) fs.writeFileSync(new URL(`${ROSSO ? 'rosso' : 'verde'}-${k}.png`, OUT), Buffer.from(C.foto[k].split(',')[1], 'base64'));
if (FOTO) await page.screenshot({ path: new URL(`${ROSSO ? 'rosso' : 'verde'}-scena.png`, OUT).pathname, clip: { x: 0, y: 0, width: 412, height: 385 } });
const d = C && C.rif && C.reso ? +dE(C.rif, C.reso).toFixed(1) : null;
const L = C && C.rif ? [lab(C.rif)[0].toFixed(1), lab(C.reso)[0].toFixed(1)] : null;
console.log(JSON.stringify({ rosso: ROSSO, tema: TEMA, sguardoClip: st.sguardo0, sguardo: st.sguardo, mira: st.mira869, calotta: C ? { px: C.px, rif: C.rif, reso: C.reso, dE: d, L, errore: C.errore || null, pronta: C.pronta, maschera: C.maschera } : null, pageerror: pe }));
await ctx.close(); await b.close(); srv.close();
