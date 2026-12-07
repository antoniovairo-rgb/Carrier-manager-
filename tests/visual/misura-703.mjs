#!/usr/bin/env node
/* [giro 703 PO-907] SONDA: dalle formazioni, premuto «Ingresso in campo» (braccio ING) o «Salta l'ingresso» (braccio SALTA),
   quanto si aspetta prima di vedere la partita. Tempi letti DENTRO la pagina (performance.now, campionati ogni 50 ms da un
   setInterval della pagina, non dalla sonda). Corpi GLB accesi, attesa vera (__CPM_WALKTEST74). Tempi del BANCO (grafica software):
   valgono i confronti fra bracci, non i valori assoluti del telefono.
   Uscita: una riga M703 per giro con: fasi (ms dal clic), pronti GLB, compilato, fine velo, primo minuto. */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const BRACCI = (process.env.CPM_BRACCI || 'ING,SALTA').split(',');
const GIRI = +(process.env.CPM_GIRI || 2);
const EXTRA = process.env.CPM_EXTRA ? JSON.parse(process.env.CPM_EXTRA) : {};
const W = +(process.env.CPM_W || 412), H = +(process.env.CPM_H || 915);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const ris = [];
const CARICHI = +(process.env.CPM_CARICHI || 1);/* carichi della pagina nello STESSO contesto (stesso localStorage): il secondo misura la memoria del giro 703 */
for (let g = 0; g < GIRI; g++) for (const br of BRACCI) { const ctx = await b.newContext({ viewport: { width: W, height: H } }); for (let ca = 0; ca < CARICHI; ca++) {
  const page = await ctx.newPage(); await installCdnRoutes(page); const out = { braccio: br, giro: g, carico: ca };
  const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  try {
    await page.addInitScript(o => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_WALKTEST74 = 1; Object.assign(window, o.x); if (!localStorage.getItem('cpm-v3')) localStorage.setItem('cpm-v3', JSON.stringify(o.s)); }, { s: SAVE, x: EXTRA });
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1200);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(2000);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    await page.evaluate(() => window.__CPM_CAREER.playMatch());
    const ph = () => page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
    const tM = Date.now();
    for (let k = 0; k < 40; k++) { if ((await ph()) === 'formations') break; await page.evaluate(() => { const x = [...document.querySelectorAll('button')].find(b => b.offsetParent !== null && /Vedi le formazioni|Diplomatico|Siamo pronti|Continua/i.test(b.textContent || '')); if (x) x.click(); }); await sleep(700); }
    const SOSTA = +(process.env.CPM_SOSTA || 4000); await sleep(SOSTA); out.sostaPrepartitaMs = Date.now() - tM;
    out.glbPrimaDelClic = await page.evaluate(() => ({ ready: window.__CPM_GLB_READY, comp: window.__CPM_HYPER_COMPILED74 }));
    let cdp = null; if (process.env.CPM_PROF) { cdp = await page.context().newCDPSession(page); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 1000 }); await cdp.send('Profiler.start'); }
    const re = br === 'ING' ? 'Ingresso in campo' : "Salta l'ingresso";
    await page.evaluate((re) => {
      const T = window.__T703 = { ev: [], t0: performance.now(), ult: {} };
      const nota = (k, v) => { if (T.ult[k] !== v) { T.ult[k] = v; T.ev.push([Math.round(performance.now() - T.t0), k, v]); } };
      T.iv = setInterval(() => { try {
        nota('fase', window.__CPM_PHASE && window.__CPM_PHASE());
        nota('glb', window.__CPM_GLB_READY === true);
        nota('comp', window.__CPM_HYPER_COMPILED74 === true);
        nota('velo74', !!document.querySelector('[data-cpm="walkhold74"]'));
        const tx = document.body.innerText || '';
        nota('attesa', /Verso il fischio d'inizio|Si accendono i riflettori|Caricamento|Preparazione/i.test(tx));
        nota('avviso', !!document.querySelector('[data-cpm="avviso3d209"]'));
        nota('att703', !!document.querySelector('[data-cpm="attesa703"]'));
        nota('min', (typeof window.__CPM_CLOCK === 'function' ? window.__CPM_CLOCK() : window.__CPM_CLOCK) | 0);
      } catch (e) {} }, 50);
      const x = [...document.querySelectorAll('button')].find(b => b.offsetParent !== null && (b.textContent || '').includes(re)); T.trovato = !!x;
      T.t0 = performance.now(); if (x) x.click();
      T.lungo = []; try { new PerformanceObserver(l => { for (const e of l.getEntries()) T.lungo.push([Math.round(e.startTime - T.t0), Math.round(e.duration)]); }).observe({ entryTypes: ['longtask'] }); } catch (e) {}
    }, re);
    const t0 = Date.now(); let fine = null;
    while (Date.now() - t0 < 90000) { await sleep(400);
      const T = await page.evaluate(() => ({ ev: window.__T703.ev, ok: window.__T703.trovato })).catch(() => null); if (!T) continue;
      const ult = {}; for (const [, k, v] of T.ev) ult[k] = v;
      if (br === 'ING' && ult.fase === 'walkout' && ult.comp === true && ult.velo74 === false && ult.att703 === false) { fine = 'pronto'; }
      if (ult.fase === 'playing' && ult.min >= 1) { fine = fine || 'primo-minuto'; }
      if (br === 'ING' && fine === 'pronto') break; if (fine === 'primo-minuto') break; }
    const T = await page.evaluate(() => { clearInterval(window.__T703.iv); return window.__T703; });
    if (cdp) { const { profile } = await cdp.send('Profiler.stop'); const self = new Map(); const byId = new Map(profile.nodes.map(n => [n.id, n])); const dt = profile.timeDeltas; const cnt = new Map();
      profile.samples.forEach((id, i) => cnt.set(id, (cnt.get(id) || 0) + (dt[i] || 0)));
      // tempo totale (inclusivo) per funzione: risalita dai figli
      const par = new Map(); for (const n of profile.nodes) for (const c of (n.children || [])) par.set(c, n.id);
      const incl = new Map(); for (const [id, us] of cnt) { const seen = new Set(); let x = id; while (x != null) { const n = byId.get(x); const cf = n.callFrame; const k = (cf.functionName || '(anon)') + ':' + (cf.url || '').split('/').pop().slice(0, 30) + ':' + cf.lineNumber; if (!seen.has(k)) { seen.add(k); incl.set(k, (incl.get(k) || 0) + us); } x = par.get(x); } const n = byId.get(id); const cf = n.callFrame; const k = (cf.functionName || '(anon)') + ':' + cf.lineNumber; self.set(k, (self.get(k) || 0) + us); }
      if (process.env.CPM_PROFRAW) fs.writeFileSync(process.env.CPM_PROFRAW, JSON.stringify(profile));
      out.profSelf = [...self].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => [k, Math.round(v / 1000)]);
      out.profIncl = [...incl].sort((a, b) => b[1] - a[1]).slice(0, 60).map(([k, v]) => [k, Math.round(v / 1000)]); }
    out.trovato = T.trovato; out.v703 = await page.evaluate(() => { const v = window.__CPM_ATT703V; const t0 = window.__T703.t0; return { c: window.__CPM_C703 || null, att: v ? { disegnata: v.disegnata != null ? Math.round(v.disegnata - t0) : null, tolta: v.tolta != null ? Math.round(v.tolta - t0) : null } : null }; }).catch(() => null); out.fine = fine; out.ev = T.ev;
    const primo = (k, v) => { const e = T.ev.find(e => e[1] === k && e[2] === v); return e ? e[0] : null; };
    const ultimo = (k, v) => { const e = T.ev.filter(e => e[1] === k && e[2] === v).slice(-1)[0]; return e ? e[0] : null; };
    out.glbPronto = primo('glb', true); out.compilato = primo('comp', true); out.veloTolto = ultimo('velo74', false); out.attesaFine = ultimo('attesa', false); out.primoMinuto = primo('min', 1); out.primaFaseNuova = (T.ev.find(e => e[1] === 'fase' && e[2] !== 'formations') || [null])[0];
    out.lunghi = T.lungo.filter(x => x[0] >= 0 && x[0] < 60000).sort((a, b) => b[1] - a[1]).slice(0, 6); out.lunghiTot = T.lungo.reduce((a, x) => a + (x[0] >= 0 ? x[1] : 0), 0);
  } catch (e) { out.errore = String(e.message).slice(0, 160); }
  out.errori = errs.slice(0, 3);
  console.log('M703 ' + JSON.stringify(Object.assign({}, out, { ev: undefined }))); ris.push(out); await page.close();
} await ctx.close(); }
await b.close(); srv.close();
if (process.env.CPM_OUT) fs.writeFileSync(process.env.CPM_OUT, JSON.stringify(ris, null, 1));
