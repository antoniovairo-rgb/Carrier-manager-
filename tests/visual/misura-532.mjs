#!/usr/bin/env node
/* SONDA del giro 532 (PO-730, teste cotte piu' chiare del ritratto) — non e' un guardiano (il guardiano e' teste-chiare-532.mjs).
   Per ogni corpo con figurina e testa COTTA (giri 470/502/507) il testimone del gioco (misuraPelle240 con rif532) fa il primo piano del viso
   con le luci della scena e, con la stessa camera e sugli STESSI pixel, ridisegna la sola testa col ritratto cotto com'e' (niente luci,
   niente compensazioni): «stessa zona del ritratto» (decisione PO 02/12). Stampa resa e ritratto (mediane), lo scarto di luce L* e CIE76.
   Scene: ritiro (foto di squadra, telefono) e partita (ingresso in campo, 800x450). Ore da CPM_ORE (default night,day).
   Uso: node misura-532.mjs · CPM_SCENE=ritiro,partita · CPM_ORE=night,day,dusk · CPM_FLAG=__CPM_NO_G532 · CPM_FOTO=prefisso (ritagli del viso)
        CPM_JSON=file (esito completo) · CPM_D532='{"ritiro-day":[r,g,b]}' (solo taratura). Esporta anche le funzioni per il guardiano. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import { apriRitiro, attendiPronta, vaiAllaFoto } from './misura-489.mjs';
import fs from 'node:fs';
export const lab = ([r, g, bb]) => { const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; const R = f(r), G = f(g), B = f(bb);
  let x = (R * .4124 + G * .3576 + B * .1805) / .95047, y = R * .2126 + G * .7152 + B * .0722, z = (R * .0193 + G * .1192 + B * .9505) / 1.08883; const t = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116; x = t(x); y = t(y); z = t(z); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
export const dE = (a, c) => { const A = lab(a), C = lab(c); return Math.hypot(A[0] - C[0], A[1] - C[1], A[2] - C[2]); };
export const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; };
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));

/* arma il testimone (una passata) e restituisce i corpi con testa cotta e misura completa */
export async function passata(page, scena, fotoMax) {
  await page.evaluate(([s, fm]) => { window.__CPM_G240W = { chiedi: true, scena: s, esiti: [], raggio: 0.18, rif532: true, foto532: fm ? [] : null, fotoMax532: fm || 0 }; }, [scena, fotoMax || 0]);
  await page.waitForFunction(() => { const W = window.__CPM_G240W; return W && (W.esiti.length > 0 || W.errore); }, null, { timeout: 30000 }).catch(() => {});
  return page.evaluate(() => { const W = window.__CPM_G240W; const E = W && W.esiti[0]; if (!E) return { errore: (W && W.errore) || 'il testimone non ha risposto' };
    const fk = n => { try { const f = window.__CPM_FIG240 ? window.__CPM_FIG240(n) : null; return f ? f.k : null; } catch (e) { return null; } };
    return { corpi: E.corpi.filter(c => c.nome).map(c => ({ nome: c.nome, ruolo: c.ruolo, k: fk(c.nome), cotta: !!c.cotta532, rif: c.rif532 || null, reso: c.reso532 || null, px: c.px532 || 0, err: c.err532 || null })), foto: W.foto532 || null }; });
}
/* piu' passate (i corpi si muovono, le luci cambiano poco): per corpo la mediana delle passate */
export async function misuraScena(page, scena, passate, fotoMax) { const per = {}; let foto = null;
  for (let g = 0; g < passate; g++) { const resto = fotoMax ? fotoMax - (foto ? foto.length : 0) : 0; const r = await passata(page, scena, resto > 0 ? resto : 0); if (r.errore) { await sleep(700); continue; }
    if (fotoMax && r.foto) { foto = foto || []; for (const f of r.foto) if (foto.length < fotoMax && !foto.some(x => x.nome === f.nome)) foto.push(f); }/* [giro 556] foto raccolte su tutte le passate, un volto una volta (in partita una passata ne fotografa uno o due) */
    for (const c of r.corpi) { if (!c.cotta || !c.rif) continue; const o = per[c.nome] || (per[c.nome] = { nome: c.nome, ruolo: c.ruolo, k: c.k, v: [] }); o.v.push(c); } await sleep(700); }
  const corpi = Object.values(per).map(o => { const rif = [0, 1, 2].map(i => med(o.v.map(c => c.rif[i]))), reso = [0, 1, 2].map(i => med(o.v.map(c => c.reso[i])));
    return { nome: o.nome, ruolo: o.ruolo, k: o.k, n: o.v.length, rif, reso, dL: +(lab(reso)[0] - lab(rif)[0]).toFixed(1), dE: +dE(reso, rif).toFixed(1) }; });
  return { corpi, foto }; }
export const riassunto = (corpi) => { if (!corpi.length) return null; const dl = corpi.map(c => c.dL), de = corpi.map(c => c.dE);
  return { n: corpi.length, dLmed: +med(dl).toFixed(1), dLmax: +Math.max(...dl).toFixed(1), dLmin: +Math.min(...dl).toFixed(1), dEmed: +med(de).toFixed(1), dEmax: +Math.max(...de).toFixed(1), piuChiari: dl.filter(x => x > 0).length }; };

export async function ritiro(b, port, tod, flags, fotoMax) { const w = { __CPM_GLB: true, __CPM_TOD: tod }; for (const f of flags) w[f] = 1; if (process.env.CPM_D532) w.__CPM_D532 = JSON.parse(process.env.CPM_D532);
  const { ctx, page, err } = await apriRitiro(b, port, w); try { await attendiPronta(page);
    await page.waitForFunction(() => { const D = window.__CPM_R481_DBG; return D && D.uomini.length && D.uomini.every(u => { const h = u.av.userData.cpmNativeHair; return h && h.applied; }); }, null, { timeout: 60000 }).catch(() => {});
    await vaiAllaFoto(page); await sleep(3000);
    const attesa = await attendiTeste(page);
    const r = await misuraScena(page, 'ritiro', 3, fotoMax); r.err = err.slice(0, 3); r.attesa = attesa; return r; } finally { await ctx.close(); } }

/* [giro 681 · PO-809] le teste cotte del ritiro arrivano una alla volta: misurato 71 s (verde) e 84-86 s (rosso, o banco carico) dopo la foto,
   contro un'attesa FISSA di 90 s → sotto carico l'ultima testa restava cruda e il braccio usciva «non giudicato» (11 < 12). Ora si aspetta
   l'EVENTO: finche' ogni corpo con nome ha la sua testa, con un tetto solo se il conto delle teste pronte non cresce per 90 s (cottura ferma)
   e uno assoluto di 360 s. Restituisce {pronte, totale, ms, esito}. CPM_NO_G681=1 = l'attesa fissa di prima (90 s, braccio di confronto). */
export async function attendiTeste(page) { const t0 = Date.now();
  const conta = () => page.evaluate(() => { const D = window.__CPM_R481_DBG; if (!D) return null; let n = 0, ok = 0; for (const u of D.uomini) { const d = u.av.userData; if (!d.chi240 || !d.chi240.nome) continue; n++; if (d.testa470 && d.testa470.pronta) ok++; } return { n, ok }; }).catch(() => null);
  if (process.env.CPM_NO_G681 === '1') { await page.waitForFunction(() => { const D = window.__CPM_R481_DBG; return D && D.uomini.every(u => { const U = u.av.userData.testa470; return !u.av.userData.chi240 || !u.av.userData.chi240.nome || (U && U.pronta); }); }, null, { timeout: 90000 }).catch(() => {});
    const c = await conta() || { n: 0, ok: 0 }; return { pronte: c.ok, totale: c.n, ms: Date.now() - t0, esito: 'attesa fissa 90 s (CPM_NO_G681)' }; }
  let ult = -1, tUlt = Date.now(), c = null;
  for (;;) { c = await conta(); const ora = Date.now();
    if (c && c.n > 0 && c.ok >= c.n) return { pronte: c.ok, totale: c.n, ms: ora - t0, esito: 'tutte' };
    const ok = c ? c.ok : -1; if (ok > ult) { ult = ok; tUlt = ora; }
    if (ora - tUlt > 90000) return { pronte: c ? c.ok : 0, totale: c ? c.n : 0, ms: ora - t0, esito: 'cottura ferma da 90 s' };
    if (ora - t0 > 360000) return { pronte: c ? c.ok : 0, totale: c ? c.n : 0, ms: ora - t0, esito: 'tetto 360 s' };
    await sleep(1000); } }

export async function partita(b, port, tod, flags, fotoMax) {
  const ctx = await b.newContext({ viewport: { width: 800, height: 450 }, serviceWorkers: 'block' }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(String(e.message).slice(0, 160)));
  await p.addInitScript(([o, f, tod, d532]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_TOD = tod; for (const k of f) window[k] = 1; if (d532) window.__CPM_D532 = d532; localStorage.setItem('cpm-v3', JSON.stringify(o)); localStorage.setItem('cpm-intro-seen', '1'); }, [SAVE, flags, tod, process.env.CPM_D532 ? JSON.parse(process.env.CPM_D532) : null]);
  try { await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&cpmwx=partly`, { waitUntil: 'load', timeout: 120000 });
    await p.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1200);
    try { await p.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
    await p.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 40000 }); await sleep(1200); try { await p.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    await p.evaluate(() => window.__CPM_CAREER.playMatch());
    const ph = () => p.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null); const pronto = () => p.evaluate(() => !!(window.__CPM3D && window.__CPM3D.renderer && window.__CPM_GLB_READY)).catch(() => false);
    const clic = (re) => p.evaluate((s) => { const bs = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null); const x = bs.find(q => new RegExp(s, 'i').test(q.textContent || '')); if (x) x.click(); return !!x; }, re).catch(() => false);
    for (let k = 0; k < 120; k++) { const f = await ph(); if (f === 'walkout' && await pronto()) break; if (f === 'playing') break; await clic('Vedi le formazioni|Ingresso in campo|Diplomatico|Siamo pronti|Continua'); await sleep(700); }
    await sleep(2500);
    /* le teste cotte arrivano a fette: si aspetta che ogni corpo con nome in scena abbia la sua (evento, non tempo) */
    await p.waitForFunction(() => { let n = 0, ok = 0; const s = window.__CPM3D && window.__CPM3D.scene; if (!s) return false; s.traverse(o => { const u = o.userData; if (u && u.chi240 && u.chi240.nome) { n++; if (u.testa470 && u.testa470.pronta) ok++; } }); return n >= 20 && ok >= n - 1; }, null, { timeout: 120000 }).catch(() => {});
    const r = await misuraScena(p, 'partita:', 3, fotoMax); r.fase = await ph(); r.err = err.slice(0, 3); return r; } finally { await ctx.close(); } }

if (import.meta.url === `file://${process.argv[1]}`) {
  const SCENE = (process.env.CPM_SCENE || 'ritiro,partita').split(','), ORE = (process.env.CPM_ORE || 'night,day').split(','), FLAGS = (process.env.CPM_FLAG || '').split(',').filter(Boolean), FOTO = process.env.CPM_FOTO || '';
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const out = {};
  for (const sc of SCENE) for (const tod of ORE) { const k = `${sc}-${tod}`; try { out[k] = await (sc === 'ritiro' ? ritiro : partita)(b, port, tod, FLAGS, FOTO ? 4 : 0); } catch (e) { out[k] = { errore: String(e && e.message || e).slice(0, 200) }; }
    const R = out[k]; console.log(`\n${k}${FLAGS.length ? ' [' + FLAGS.join(',') + ']' : ''}: ${R.errore || JSON.stringify(riassunto(R.corpi || []))}`);
    (R.corpi || []).forEach(c => console.log(`   ${String(c.nome).padEnd(22)} k ${c.k} · ritratto ${c.rif} · resa ${c.reso} · dL ${c.dL} · dE ${c.dE} (${c.n})`));
    if (FOTO && R.foto) R.foto.forEach((f, i) => { for (const t of ['resa', 'ritratto']) fs.writeFileSync(`${FOTO}-${k}-${i}-${t}.png`, Buffer.from(f[t].split(',')[1], 'base64')); });
    if (R.foto) delete R.foto; }
  if (process.env.CPM_JSON) fs.writeFileSync(process.env.CPM_JSON, JSON.stringify(out, null, 1));
  await b.close(); srv.close(); }
