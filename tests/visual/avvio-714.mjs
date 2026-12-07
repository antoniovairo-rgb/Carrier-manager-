#!/usr/bin/env node
/* [giro 714 PO-936 + PO-937] GUARDIANO «la partita si prepara sulle formazioni».
   Percorso del gioco vero (__CPM_COMEVERO703), corpi accesi, telefono 412x915. Quattro prove per braccio, ognuna su pagina nuova:
     ING   sosta di CPM_SOSTA ms (12 s) sulle formazioni, poi «Ingresso in campo»:
           P1 prima del clic la scena e' GIA' montata e compilata (__CPM_HYPER_COMPILED74, canvas presente) e la schermata
              delle formazioni resta quella a vista (la scena e' fuori schermo);
           P2 clic → scena pronta (walkout, compilata, attesa tolta) in meno della meta' del tempo del braccio rosso;
           P3 l'ingresso si gioca davvero: la fase passa da sola a «playing» (fine naturale dell'ingresso) entro 90 s;
     SALTA stessa sosta, «Salta l'ingresso»: si arriva a «playing» col cronometro che corre (minuto >= 1), nessun errore;
     BACK  stessa sosta, «Indietro» (pre-partita) con la scena preparata: la scena si smonta (nessuna tela), nessun errore; si torna
           sulle formazioni, si aspetta di nuovo e «Ingresso in campo» porta all'ingresso pronto;
     INVIO stessa sosta, tasto Invio sulle formazioni (PC, PO-937): l'attesa del giro 703 e' DISEGNATA entro 400 ms (fotogramma
           dopo l'inserimento: un'attesa inserita nello stesso compito del montaggio della scena e' nel DOM ma non a schermo)
           e la partita arriva all'ingresso.
   ROSSO (__CPM_NO_G714): scena montata solo al clic e Invio senza attesa → il guardiano deve dire ROSSO.
   Tempi del banco (grafica software): si confrontano i due bracci, i valori assoluti del telefono non si giudicano qui.
   Uscita 0 solo se verde E rosso. CPM_PROVE=ING,SALTA,INVIO per scegliere le prove. */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const SOSTA = +(process.env.CPM_SOSTA || 12000);
const PROVE = (process.env.CPM_PROVE || 'ING,SALTA,INVIO,BACK').split(',');
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function prova(tipo, extra) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } });
  const page = await ctx.newPage(); await installCdnRoutes(page); const out = { tipo };
  const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  try {
    await page.addInitScript(o => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_WALKTEST74 = 1; Object.assign(window, o.x, o.e); if (!localStorage.getItem('cpm-v3')) localStorage.setItem('cpm-v3', JSON.stringify(o.s)); }, { s: SAVE, x: extra, e: process.env.CPM_EXTRA ? JSON.parse(process.env.CPM_EXTRA) : {} });/* CPM_EXTRA: solo sonda (es. __CPM_PRE714MS enorme = Invio senza scena preparata) */
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1200);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(1500);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    await page.evaluate(() => window.__CPM_CAREER.playMatch());
    const fase = () => page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
    for (let k = 0; k < 40; k++) { if ((await fase()) === 'formations') break; await page.evaluate(() => { const x = [...document.querySelectorAll('button')].find(b => b.offsetParent !== null && /Vedi le formazioni|Diplomatico|Siamo pronti|Continua/i.test(b.textContent || '')); if (x) x.click(); }); await sleep(700); }
    out.formazioni = (await fase()) === 'formations';
    await sleep(SOSTA);
    out.prima = await page.evaluate(() => { const c = document.querySelector('canvas'); const r = c ? c.getBoundingClientRect() : null;
      const btn = [...document.querySelectorAll('button')].find(b => b.offsetParent !== null && (b.textContent || '').includes('Ingresso in campo'));
      return { comp: window.__CPM_HYPER_COMPILED74 === true, canvas: !!c, canvasVisibile: !!(r && r.right > 0 && r.left < innerWidth && getComputedStyle(c).visibility !== 'hidden'), tastoVisibile: !!btn, fase: window.__CPM_PHASE && window.__CPM_PHASE() }; });
    if (tipo === 'BACK') {
      await page.evaluate(() => { const x = document.querySelector('[data-cpm="indietro294"]'); if (x) x.click(); }); await sleep(3000);
      out.dopoIndietro = await page.evaluate(() => ({ fase: window.__CPM_PHASE && window.__CPM_PHASE(), canvas: !!document.querySelector('canvas') }));
      for (let k = 0; k < 20; k++) { if ((await fase()) === 'formations') break; await page.evaluate(() => { const x = [...document.querySelectorAll('button')].find(b => b.offsetParent !== null && /Vedi le formazioni|Diplomatico|Siamo pronti|Continua/i.test(b.textContent || '')); if (x) x.click(); }); await sleep(500); }
      await sleep(SOSTA); }
    await page.evaluate((tipo) => { const T = window.__G714 = { t0: 0, vista: null };
      const mo = new MutationObserver(() => { if (T.vista == null && document.querySelector('[data-cpm="attesa703"]')) { T.vista = -1; requestAnimationFrame(() => setTimeout(() => { T.vista = performance.now() - T.t0; }, 0)); } });/* nel DOM non basta: conta il fotogramma DISEGNATO (rAF + compito dopo), che un montaggio sincrono ritarda */
      mo.observe(document.body, { childList: true, subtree: true });
      T.t0 = performance.now();
      if (tipo === 'INVIO') { T.trovato = true; return; }/* il tasto vero lo preme la sonda (page.keyboard), subito dopo */
      const re = tipo === 'SALTA' ? "Salta l'ingresso" : 'Ingresso in campo';
      const x = [...document.querySelectorAll('button')].find(b => b.offsetParent !== null && (b.textContent || '').includes(re)); T.trovato = !!x; if (x) x.click(); }, tipo);
    if (tipo === 'INVIO') { try { await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); window.__G714.t0 = performance.now(); }); await page.keyboard.press('Enter'); } catch (e) {} }
    const t0 = Date.now(); out.prontoMs = null; out.playingMs = null; out.min = 0;
    while (Date.now() - t0 < (tipo === 'ING' ? 110000 : 60000)) { await sleep(300);
      const s = await page.evaluate(() => ({ f: window.__CPM_PHASE && window.__CPM_PHASE(), c: window.__CPM_HYPER_COMPILED74 === true, a: !!document.querySelector('[data-cpm="attesa703"]'), m: (typeof window.__CPM_CLOCK === 'function' ? window.__CPM_CLOCK() : window.__CPM_CLOCK) | 0 })).catch(() => null);
      if (!s) continue;
      if (out.prontoMs == null && (s.f === 'walkout' || s.f === 'playing') && s.c && !s.a) out.prontoMs = Date.now() - t0;
      if (out.playingMs == null && s.f === 'playing') out.playingMs = Date.now() - t0;
      out.min = s.m; out.fase = s.f;
      if (tipo === 'ING' && out.playingMs != null) break;
      if (tipo === 'SALTA' && s.f === 'playing' && s.m >= 1) break;
      if ((tipo === 'INVIO' || tipo === 'BACK') && out.prontoMs != null) break; }
    out.g = await page.evaluate(() => ({ trovato: window.__G714.trovato, vista: window.__G714.vista == null ? null : Math.round(window.__G714.vista) }));
  } catch (e) { out.errore = String(e.message).slice(0, 160); }
  out.errori = errs.slice(0, 3); await ctx.close(); return out;
}
const V = {}, R = {};
for (const p of PROVE) { V[p] = await prova(p, { __CPM_COMEVERO703: 1 }); R[p] = await prova(p, { __CPM_COMEVERO703: 1, __CPM_NO_G714: 1 }); }
await b.close(); srv.close();
const giudica = (X, rif) => { const m = [];
  for (const p of PROVE) { const x = X[p]; if (!x) continue; if (x.errore) m.push(p + ' errore ' + x.errore); if (x.errori && x.errori.length) m.push(p + ' errori di pagina ' + x.errori[0]);
    if (!x.formazioni) m.push(p + ' formazioni non raggiunte'); if (!(x.g && x.g.trovato)) m.push(p + ' tasto non trovato'); }
  const i = X.ING; if (i) {
    if (!(i.prima && i.prima.comp && i.prima.canvas)) m.push('P1 scena non preparata prima del clic');
    if (i.prima && (i.prima.canvasVisibile || !i.prima.tastoVisibile)) m.push('P1 la scena preparata si vede sopra le formazioni');
    if (i.prontoMs == null) m.push('P2 scena mai pronta'); else if (rif && rif.ING && rif.ING.prontoMs != null && !(i.prontoMs < rif.ING.prontoMs / 2)) m.push('P2 ' + i.prontoMs + ' ms, non meno della meta\' di ' + rif.ING.prontoMs);
    if (i.playingMs == null) m.push('P3 l\'ingresso non finisce (fase ' + i.fase + ')'); }
  const s = X.SALTA; if (s && !(s.fase === 'playing' && s.min >= 1)) m.push('SALTA non arriva al gioco (fase ' + s.fase + ', minuto ' + s.min + ')');
  const k = X.BACK; if (k) { if (!(k.dopoIndietro && k.dopoIndietro.fase === 'matchday' && !k.dopoIndietro.canvas)) m.push('BACK dopo Indietro ' + JSON.stringify(k.dopoIndietro)); if (k.prontoMs == null) m.push('BACK non si entra in campo dopo il ritorno'); if (!(k.prima && k.prima.comp)) m.push('BACK scena non ripreparata al ritorno'); }
  const n = X.INVIO; if (n) { if (n.g.vista == null || n.g.vista > 400) m.push('INVIO attesa non disegnata entro 400 ms (' + (n.g.vista == null ? 'mai' : n.g.vista + ' ms') + ')'); if (n.prontoMs == null) m.push('INVIO non si entra in campo'); }
  return m; };
const mV = giudica(V, R), mR = giudica(R, null);
for (const p of PROVE) { const f = x => JSON.stringify({ dopoIndietro: x.dopoIndietro, prima: x.prima, attesaMs: x.g && x.g.vista, prontoMs: x.prontoMs, playingMs: x.playingMs, fase: x.fase, min: x.min, err: x.errori, e: x.errore }); console.log('VERDE ' + p + ' ' + f(V[p])); console.log('ROSSO ' + p + ' ' + f(R[p])); }
const verde = mV.length === 0, rosso = mR.length > 0;
console.log('braccio verde: ' + (verde ? 'VERDE' : 'ROSSO · ' + mV.join(' · ')));
console.log('braccio rosso (__CPM_NO_G714): ' + (rosso ? 'ROSSO come atteso · ' + mR.slice(0, 3).join(' · ') : 'VERDE: il guardiano non distingue'));
console.log('AVVIO-714 ' + (verde && rosso ? 'VERDE' : 'ROSSO'));
process.exit(verde && rosso ? 0 : 1);
