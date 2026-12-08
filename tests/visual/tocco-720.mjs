#!/usr/bin/env node
/* [giro 720 PO-950] GUARDIANO «il tasto risponde anche mentre la partita si prepara sulle formazioni».
   Percorso del gioco vero (__CPM_COMEVERO703), corpi accesi, telefono 412x915, pagina nuova per prova. Due prove per braccio:
     PREP  nessun tocco: dall'arrivo sulle formazioni alla preparazione finita (__CPM_PRECOMP769 e __CPM_HYPER_COMPILED74, entro 45 s)
           il compito piu' lungo del filo principale (PerformanceObserver longtask) resta sotto CPM_MAXLUNGO (1800 ms);
     TOCCO clic VERO su «Ingresso in campo» a CPM_ISTANTE ms (2500) dall'arrivo, cioe' a preparazione in corso: il clic e' gestito
           entro 1000 ms dal dito (timeStamp dell'evento), l'attesa del 703 e' disegnata entro 1500 ms, la scena arriva pronta
           (walkout, compilata, attesa tolta) entro 40 s e l'ingresso finisce da solo («playing» entro 180 s).
   ROSSO (__CPM_NO_G720): preparazione in due blocchi da 4 s → il guardiano deve dire ROSSO.
   Tempi del banco (grafica software): soglie larghe, i valori del telefono non si giudicano qui. Uscita 0 solo se verde E rosso. */
/* [giro 720b] PRESTO  tocco a CPM_ISTANTE_P ms (1200) dalle formazioni: l'attesa «Si entra in campo» deve essere A SCHERMO entro CPM_DIS_P
   ms (700) dal dito (misurato col rimedio 285-415, senza 1022-1080: il primo corpo della formazione partiva prima del disegno). Braccio
   rosso B: __CPM_NO_G720B spegne solo il cedere al primo giro e deve far bocciare PRESTO. */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const MAXL = +(process.env.CPM_MAXLUNGO || 1800), IST = +(process.env.CPM_ISTANTE || 2500), IST_P = +(process.env.CPM_ISTANTE_P || 1200), DIS_P = +(process.env.CPM_DIS_P || 700);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function prova(tipo, rosso, rossoB) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const out = { tipo, errori: [] }; page.on('pageerror', e => out.errori.push(String(e.message).slice(0, 120)));
  try {
    await page.addInitScript(o => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_WALKTEST74 = 1; window.__CPM_COMEVERO703 = 1; if (o.r) window.__CPM_NO_G720 = 1; if (o.rb) window.__CPM_NO_G720B = 1;
      if (!localStorage.getItem('cpm-v3')) localStorage.setItem('cpm-v3', JSON.stringify(o.s));
      const T = window.__G720 = { L: [], ts: null, dis: null, pronto: null, pc: null, c74: null };
      try { new PerformanceObserver(l => { for (const e of l.getEntries()) T.L.push([e.startTime, e.duration]); }).observe({ entryTypes: ['longtask'] }); } catch (e) {}
      setInterval(() => { const t = performance.now(); if (T.pc == null && window.__CPM_PRECOMP769) T.pc = t; if (T.c74 == null && window.__CPM_HYPER_COMPILED74 === true) T.c74 = t; }, 50);
      addEventListener('pointerdown', e => { if (T.ts == null && /Ingresso in campo/.test((e.target && e.target.closest && e.target.closest('button') || {}).textContent || '')) { T.ts = e.timeStamp; T.gestito = performance.now();
        const mo = new MutationObserver(() => { if (T.dis == null && document.querySelector('[data-cpm="attesa703"]')) { T.dis = -1; requestAnimationFrame(() => setTimeout(() => { T.dis = performance.now(); }, 0)); } }); mo.observe(document.body, { childList: true, subtree: true });
        const iv = setInterval(() => { const f = window.__CPM_PHASE && window.__CPM_PHASE(); if (f === 'walkout' && window.__CPM_HYPER_COMPILED74 === true && !document.querySelector('[data-cpm="attesa703"]')) { T.pronto = performance.now(); clearInterval(iv); } }, 50); } }, true); }, { s: SAVE, r: rosso, rb: rossoB });
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1200);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(1500);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    await page.evaluate(() => window.__CPM_CAREER.playMatch());
    for (let k = 0; k < 40; k++) { if ((await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null)) === 'formations') break; await page.evaluate(() => { const x = [...document.querySelectorAll('button')].find(b => b.offsetParent !== null && /Vedi le formazioni|Diplomatico|Siamo pronti|Continua/i.test(b.textContent || '')); if (x) x.click(); }); await sleep(250); }
    const tF = await page.evaluate(() => performance.now()); out.formazioni = (await page.evaluate(() => window.__CPM_PHASE())) === 'formations';
    if (tipo === 'PREP') {
      const t0 = Date.now(); while (Date.now() - t0 < 45000) { await sleep(300); const T = await page.evaluate(() => window.__G720); if (T.pc != null && T.c74 != null) break; }
      const T = await page.evaluate(() => window.__G720); const fine = T.pc != null && T.c74 != null ? Math.max(T.pc, T.c74) : null;
      out.finita = fine != null ? Math.round(fine - tF) : null; const LL = T.L.filter(x => x[0] > tF - 100 && (fine == null || x[0] < fine));
      out.maxLungo = Math.round(LL.reduce((m, x) => Math.max(m, x[1]), 0)); out.lunghi = LL.filter(x => x[1] > 500).map(x => [Math.round(x[0] - tF), Math.round(x[1])]);
      out.programmi = await page.evaluate(() => window.__CPM_PRECOMP769 && window.__CPM_PRECOMP769.programs);
    } else {
      const box = await page.evaluate(() => { const x = [...document.querySelectorAll('button')].find(b => b.offsetParent !== null && (b.textContent || '').includes('Ingresso in campo')); if (!x) return null; x.scrollIntoView({ block: 'center' }); const r = x.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
      const resto = (tipo === 'PRESTO' ? IST_P : IST) - ((await page.evaluate(() => performance.now())) - tF); if (resto > 0) await sleep(resto);
      if (box) await page.mouse.click(box.x, box.y); else out.errore = 'tasto Ingresso non trovato';
      const t0 = Date.now(); while (Date.now() - t0 < 40000) { await sleep(300); const T = await page.evaluate(() => window.__G720).catch(() => null); if (T && T.pronto != null && T.dis > 0) break; }
      const T = await page.evaluate(() => window.__G720);
      out.clicMs = T.ts != null ? Math.round(T.ts - tF) : null; out.gestito = T.ts != null ? Math.round(T.gestito - T.ts) : null; out.disegnata = T.dis > 0 ? Math.round(T.dis - T.ts) : null; out.pronto = T.pronto != null ? Math.round(T.pronto - T.ts) : null;
      if (out.pronto != null && tipo !== 'PRESTO') { const t1 = Date.now(); while (Date.now() - t1 < 180000) { await sleep(500); out.fase = await page.evaluate(() => window.__CPM_PHASE()).catch(() => null); if (out.fase === 'playing') { out.playing = Math.round((Date.now() - t1) / 1000); break; } } }
    }
  } catch (e) { out.errore = String(e.message).slice(0, 160); }
  await ctx.close(); return out;
}
const giudica = X => { const m = [];
  const p = X.PREP; if (!p.formazioni) m.push('PREP formazioni non raggiunte'); if (p.finita == null) m.push('PREP preparazione non finita in 45 s'); if (!(p.maxLungo <= MAXL)) m.push('PREP compito di ' + p.maxLungo + ' ms > ' + MAXL);
  const t = X.TOCCO; if (t.gestito == null) m.push('TOCCO clic mai gestito'); else if (t.gestito > 1000) m.push('TOCCO clic gestito dopo ' + t.gestito + ' ms');
  if (t.disegnata == null || t.disegnata > 1500) m.push('TOCCO attesa disegnata ' + (t.disegnata == null ? 'mai' : 'dopo ' + t.disegnata + ' ms'));
  if (t.pronto == null) m.push('TOCCO scena mai pronta'); else if (!t.playing) m.push('TOCCO l\'ingresso non finisce');
  const q = X.PRESTO; if (q) { if (q.gestito == null) m.push('PRESTO clic mai gestito'); if (q.disegnata == null || q.disegnata > DIS_P) m.push('PRESTO attesa disegnata ' + (q.disegnata == null ? 'mai' : 'dopo ' + q.disegnata + ' ms') + ' (tocco a ' + IST_P + ' ms)'); if (q.pronto == null) m.push('PRESTO scena mai pronta'); if (q.errore) m.push('PRESTO ' + q.errore); if (q.errori.length) m.push('PRESTO errori ' + q.errori.join(' | ')); }
  for (const x of [p, t]) { if (x.errore) m.push(x.tipo + ' ' + x.errore); if (x.errori.length) m.push(x.tipo + ' errori ' + x.errori.join(' | ')); }
  return m; };
const V = { PREP: await prova('PREP', false), TOCCO: await prova('TOCCO', false), PRESTO: await prova('PRESTO', false) };
const R = { PREP: await prova('PREP', true), TOCCO: await prova('TOCCO', true) };
const RB = { PREP: V.PREP, TOCCO: V.TOCCO, PRESTO: await prova('PRESTO', false, true) };/* [720b] solo il cedere al primo giro spento */
for (const [n, X] of [['VERDE', V], ['ROSSO', R]]) for (const k of ['PREP', 'TOCCO', 'PRESTO']) if (X[k]) console.log(n + ' ' + k + ' ' + JSON.stringify(X[k]));
console.log('ROSSO-B PRESTO ' + JSON.stringify(RB.PRESTO));
const mV = giudica(V), mR = giudica(R), mB = giudica(RB);
const verde = mV.length === 0, rosso = mR.length > 0 && mB.length > 0;
console.log('braccio verde: ' + (verde ? 'VERDE' : 'ROSSO · ' + mV.join(' · ')));
console.log('braccio rosso (__CPM_NO_G720): ' + (rosso ? 'ROSSO come atteso · ' + mR.slice(0, 3).join(' · ') : 'VERDE: il guardiano non distingue'));
await b.close(); srv.close();
console.log('braccio rosso B (__CPM_NO_G720B): ' + (mB.length ? 'ROSSO come atteso · ' + mB.join(' · ') : 'VERDE: il guardiano non vede il tocco presto'));
console.log('TOCCO-720 ' + (verde && rosso ? 'VERDE' : 'ROSSO'));
process.exit(verde && rosso ? 0 : 1);
