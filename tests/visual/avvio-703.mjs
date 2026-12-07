#!/usr/bin/env node
/* [giro 703 PO-907] GUARDIANO «avvio della partita»: dalle formazioni, premuto «Ingresso in campo».
   VERDE (percorso del gioco vero, __CPM_COMEVERO703), due caricamenti nello stesso telefono (stesso localStorage):
     A1 l'attesa con la curiosita' (data-cpm attesa703) e' DISEGNATA entro 400 ms dal clic, prima del montaggio della scena, con una riga
        non vuota; A2 si toglie quando la scena e' pronta (fase walkout, compilazione fatta);
     B1 al primo caricamento le tracce riparate si scrivono (scritte >= 2) senza la misura «dopo» (senzaDopo >= 2);
     B2 al secondo caricamento si rileggono (lette >= 2) e sono IDENTICHE bit per bit a quelle calcolate da capo (impronte uguali a
        quelle del braccio rosso, che calcola sempre);
     B3 i tentativi a vuoto sullo stesso corpo si saltano (neg >= 1).
   ROSSO (__CPM_NO_G703): nessuna attesa disegnata, nessuna lettura/scrittura → il guardiano deve dire ROSSO.
   I tempi (clic → scena pronta) si stampano e non si giudicano: sul banco la grafica e' software. Uscita 0 solo se verde E rosso. */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function carico(ctx, extra) {
  const page = await ctx.newPage(); await installCdnRoutes(page); const out = {};
  try {
    await page.addInitScript(o => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_WALKTEST74 = 1; Object.assign(window, o.x); if (!localStorage.getItem('cpm-v3')) localStorage.setItem('cpm-v3', JSON.stringify(o.s)); }, { s: SAVE, x: extra });
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1200);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(1500);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    await page.evaluate(() => window.__CPM_CAREER.playMatch());
    for (let k = 0; k < 40; k++) { if ((await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null)) === 'formations') break; await page.evaluate(() => { const x = [...document.querySelectorAll('button')].find(b => b.offsetParent !== null && /Vedi le formazioni|Diplomatico|Siamo pronti|Continua/i.test(b.textContent || '')); if (x) x.click(); }); await sleep(700); }
    await sleep(2500);
    await page.evaluate(() => { const T = window.__G703 = { t0: 0, vista: null, testo: null, via: null };
      const mo = new MutationObserver(() => { const el = document.querySelector('[data-cpm="attesa703"]'); if (el && T.vista == null) { T.vista = performance.now() - T.t0; const c = el.querySelector('[data-cpm="curiosita703"]'); T.testo = c ? c.textContent : ''; } if (!el && T.vista != null && T.via == null) T.via = performance.now() - T.t0; });
      mo.observe(document.body, { childList: true, subtree: true });
      const x = [...document.querySelectorAll('button')].find(b => b.offsetParent !== null && (b.textContent || '').includes('Ingresso in campo')); T.trovato = !!x; T.t0 = performance.now(); if (x) x.click(); });
    const t0 = Date.now(); while (Date.now() - t0 < 120000) { await sleep(500); const ok = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'walkout' && window.__CPM_HYPER_COMPILED74 === true && !document.querySelector('[data-cpm="attesa703"]')).catch(() => false); if (ok) break; }
    out.prontoMs = Date.now() - t0;
    Object.assign(out, await page.evaluate(() => ({ g: window.__G703, v: window.__CPM_ATT703V ? { dis: window.__CPM_ATT703V.disegnata - window.__G703.t0 } : null, c: window.__CPM_C703 ? Object.assign({}, window.__CPM_C703, { chiavi: undefined }) : null, fase: window.__CPM_PHASE && window.__CPM_PHASE() })));
  } catch (e) { out.errore = String(e.message).slice(0, 160); }
  await page.close(); return out;
}
const cV = await b.newContext({ viewport: { width: 412, height: 915 } });
const V1 = await carico(cV, { __CPM_COMEVERO703: 1 }); const V2 = await carico(cV, { __CPM_COMEVERO703: 1 }); await cV.close();
const cR = await b.newContext({ viewport: { width: 412, height: 915 } });
const R1 = await carico(cR, { __CPM_COMEVERO703: 1, __CPM_NO_G703: 1 }); await cR.close();
await b.close(); srv.close();
const giudica = (a, b2, rif) => { const m = [];
  const g = a.g || {}; if (!g.trovato) m.push('tasto «Ingresso in campo» non trovato');
  if (g.vista == null || g.vista > 400) m.push('A1 attesa non disegnata entro 400 ms (' + (g.vista == null ? 'mai' : Math.round(g.vista) + ' ms') + ')');
  if (!(g.testo && g.testo.length > 12)) m.push('A1 curiosita\' vuota');
  if (g.via == null) m.push('A2 l\'attesa non si e\' tolta'); if (a.fase !== 'walkout') m.push('A2 fase finale ' + a.fase);
  const c1 = a.c || {}, c2 = (b2 && b2.c) || {};
  if ((c1.scritte | 0) < 2) m.push('B1 scritte ' + (c1.scritte | 0)); if ((c1.senzaDopo | 0) < 2) m.push('B1 senzaDopo ' + (c1.senzaDopo | 0));
  if (b2) { if ((c2.lette | 0) < 2) m.push('B2 lette ' + (c2.lette | 0));
    const imp = c2.imp || {}, calc = (rif && rif.c && rif.c.calc) || {}; let conf = 0;
    for (const k in imp) { if (calc[k] == null) continue; conf++; if (calc[k] !== imp[k]) m.push('B2 traccia diversa ' + k); }
    if (!conf) m.push('B2 nessuna traccia confrontabile col calcolo da capo'); }
  if ((c1.neg | 0) < 1) m.push('B3 tentativi a vuoto non saltati');
  return m; };
const mV = giudica(V1, V2, R1), mR = giudica(R1, null, null);
const riga = (n, x) => console.log(n + ' ' + JSON.stringify({ attesaMs: x.g && x.g.vista != null ? Math.round(x.g.vista) : null, tolta: x.g && x.g.via != null ? Math.round(x.g.via) : null, prontoMs: x.prontoMs, testo: x.g && x.g.testo, c: x.c && { lette: x.c.lette, scritte: x.c.scritte, senzaDopo: x.c.senzaDopo, neg: x.c.neg }, errore: x.errore }));
riga('VERDE-1', V1); riga('VERDE-2', V2); riga('ROSSO', R1);
const verde = mV.length === 0, rosso = mR.length > 0;
console.log('braccio verde: ' + (verde ? 'VERDE' : 'ROSSO · ' + mV.join(' · ')));
console.log('braccio rosso (__CPM_NO_G703): ' + (rosso ? 'ROSSO come atteso · ' + mR.slice(0, 3).join(' · ') : 'VERDE: il guardiano non distingue'));
console.log('AVVIO-703 ' + (verde && rosso ? 'VERDE' : 'ROSSO'));
process.exit(verde && rosso ? 0 : 1);
