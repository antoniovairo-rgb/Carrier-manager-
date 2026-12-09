#!/usr/bin/env node
/* SONDA giro 928 (PO-1124) — SOLA MISURA, il gioco non e' toccato.
   Domanda: la scena DIFENSIVA che il giocatore lascia aperta in hl_choose si chiude da sola dopo ~16 s. Quando scatta (in tempo di
   PARETE e in tempo di SCENA), chi la decide, quale esito assegna, e se rispetta la precedenza della scena (cineBusyRef, invariante 7.461).
   Metodo (riuso della sonda del giro 221): pagina NUOVA per ogni scena; setTimeout avvolto (3..20 s) per identificare il timer che
   produce ActionTimeout; orologio di scena = somma dei dt tappati a 0,05 (come `ck`, giro 663); a ogni giro di campionamento si
   registra la fase, il testimone del 3D occupato (__CPM_CB754: on/tl/arc/pa/ck) e si tiene l'ULTIMO campione prima dell'uscita da
   hl_choose. Distanza del marcatore forzata (__CPM_DD221) a 85 = livello «lontano» (16 s). Controllo: una scena d'attacco, stesso modo.
   Non giudica: stampa e scrive out/misura-928.json. Uso: CPM_CHROME=/opt/pw-browsers/chromium node misura-928.mjs
   CPM_GLB=0|1 (default 1: corpi accesi, come il gioco) · CPM_SCENE=i,j,k · CPM_DD=85 · CPM_CTRL=1 (aggiunge la scena d'attacco) */
import fs from 'node:fs'; import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep, __dirname as LIBDIR } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const GLB = process.env.CPM_GLB !== '0'; const DD = +(process.env.CPM_DD || 85); const TETTO_S = +(process.env.CPM_TETTO || 40);

const SONDA = () => {
  window.__T928 = [];
  const _st = window.setTimeout.bind(window);
  window.setTimeout = function (fn, d, ...a) {
    if (typeof fn !== 'function' || !(d >= 3000 && d <= 20000)) return _st(fn, d, ...a);
    const rec = { d, tArm: performance.now(), s: window.__CPM_SC663 ? window.__CPM_SC663.s : null, tFire: null, sFire: null, timeout: false, busyFire: null, ckFire: null, fase: null };
    window.__T928.push(rec); if (window.__T928.length > 400) window.__T928.shift();
    return _st(function () {
      rec.tFire = performance.now(); rec.sFire = window.__CPM_SC663 ? window.__CPM_SC663.s : null;
      try { rec.busyFire = window.__CPM_CB754 ? window.__CPM_CB754() : null; rec.fase = window.__CPM_PHASE ? window.__CPM_PHASE() : null; } catch (e) {}
      const conta = () => { try { return (window.__CPM_TIMELINE ? window.__CPM_TIMELINE() : []).filter(e => e && (e.type === 'ActionTimeout' || e.t === 'ActionTimeout' || e.ev === 'ActionTimeout' || e.name === 'ActionTimeout')).length; } catch (e) { return 0; } };
      const n0 = conta(); try { return fn.apply(this, a); } finally { if (conta() > n0) { rec.timeout = true; rec.evento = (window.__CPM_TIMELINE() || []).filter(e => e && JSON.stringify(e).includes('ActionTimeout')).pop() || null; } }
    }, d);
  };
};

export async function misura928(b, port, gi, { glb = GLB, dd = DD } = {}) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const page = await ctx.newPage(); await installCdnRoutes(page);
  const errori = []; page.on('pageerror', e => errori.push(String(e.message).slice(0, 160)));
  await page.addInitScript((g) => { window.__CPM_GLB = !!g; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_REC = true; }, glb);
  await page.addInitScript(SONDA);
  await openMatch(page, port, { name: 'Misura928' });
  if (glb) await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  await sleep(600);
  await page.evaluate(() => { const C = window.__CPM_SC663 = { s: 0, fr: 0, w0: performance.now() }; let last = performance.now(); const L = (now) => { const raw = (now - last) / 1000; last = now; if (!window.__CPM_FROZEN) { C.s += Math.min(Math.max(raw, 0), 0.05); C.fr++; } requestAnimationFrame(L); }; requestAnimationFrame(L); });
  const info = await page.evaluate((i) => { const s = SITUATIONS[i]; return s ? { id: s.id ?? null, type: s.type, intent: s.intent || null, lock: !!s.lockMovement, titolo: String(s.title || s.name || s.text || '').slice(0, 60), acts: (s.actions || []).length } : null; }, gi);
  await page.evaluate((v) => { window.__T928.length = 0; window.__CPM_DD221(v); }, dd);
  await page.evaluate((g) => { window.__CPM_FROZEN = false; window.__CPM_FORCE_SIT(g, true); }, gi);
  const w0 = Date.now(); let inizio = null; const camp = []; let ultimoChoose = null; let uscita = null;
  while (Date.now() - w0 < 120000) {
    await sleep(100);
    const q = await page.evaluate(() => ({ ph: window.__CPM_PHASE && window.__CPM_PHASE(), s: window.__CPM_SC663.s, t: performance.now(), cb: window.__CPM_CB754 ? window.__CPM_CB754() : null, dd: window.__CPM_DEFDIST && window.__CPM_DEFDIST() }));
    if (q.ph === 'hl_choose') { if (!inizio) inizio = { s: q.s, t: q.t, w: Date.now() }; ultimoChoose = q; camp.push({ d: +(q.s - inizio.s).toFixed(2), busy: !!(q.cb && q.cb.on && (q.cb.tl || q.cb.arc || q.cb.pa)), ck: q.cb ? q.cb.ck : null }); }
    else if (inizio && q.ph !== 'hl_choose') { uscita = { ph: q.ph, s: q.s, t: q.t, cb: q.cb }; break; }
    if (inizio && (q.s - inizio.s) > TETTO_S) break;
  }
  const T = await page.evaluate(() => window.__T928.filter(x => x.timeout).pop() || window.__T928.slice(-3));
  const fps = await page.evaluate(() => window.__CPM_SC663.fr / ((performance.now() - window.__CPM_SC663.w0) / 1000));
  const res = await page.evaluate(() => { const o = window.__CPM_OUTCOME; return o ? { text: o.text, ok: o.ok, outKey: o.outKey, outKind: o.outKind, timeout: o.timeout, actionLabel: o.actionLabel } : null; });
  const r = {
    gi, info, glb, dd, fps: +fps.toFixed(1), errori,
    scattato: !!uscita, fase_dopo: uscita && uscita.ph,
    scena_s: uscita && inizio ? +(uscita.s - inizio.s).toFixed(2) : null,
    parete_s: uscita && inizio ? +((uscita.t - inizio.t) / 1000).toFixed(2) : null,
    timer: Array.isArray(T) ? { nonTrovato: true, ultimi: T.map(x => x.d) } : { d: T.d, armoScena: T.s != null && inizio ? +(T.s - inizio.s).toFixed(2) : null, scattoParete_s: +((T.tFire - T.tArm) / 1000).toFixed(2), scattoScena_s: T.sFire != null && T.s != null ? +(T.sFire - T.s).toFixed(2) : null, evento: T.evento },
    busyAlloScatto: Array.isArray(T) ? null : T.busyFire,
    ultimoCampione: ultimoChoose && ultimoChoose.cb, campioniHlChoose: camp.length,
    campioniOccupati: camp.filter(c => c.busy).length, ultimoOccupato: (camp.filter(c => c.busy).pop() || {}).d ?? null,
    esito: res,
  };
  await ctx.close(); return r;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const probe = await b.newPage(); await installCdnRoutes(probe); await openMatch(probe, port, { name: 'Elenco928' });
  const el = await probe.evaluate(() => { const D = [], A = []; for (let i = 0; i < SITUATIONS.length; i++) { const s = SITUATIONS[i]; if (s.lockMovement) continue; (s.type === 'def' ? D : A).push(i); } return { D, A, tot: SITUATIONS.length }; });
  await probe.close();
  console.log(`situazioni ${el.tot} · difensive (non da fermo) ${el.D.length} · altre ${el.A.length}`);
  const scene = process.env.CPM_SCENE ? process.env.CPM_SCENE.split(',').map(Number) : [el.D[0], el.D[Math.floor(el.D.length / 2)], el.D[el.D.length - 1]];
  if (process.env.CPM_CTRL === '1') scene.push(el.A[0]);
  const out = [];
  for (const gi of scene) { const r = await misura928(b, port, gi); out.push(r); console.log(JSON.stringify(r)); }
  const dir = path.join(LIBDIR, '..', 'out'); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `misura-928-glb${GLB ? 1 : 0}.json`), JSON.stringify({ el: { D: el.D.length, A: el.A.length }, out }, null, 1) + '\n');
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
}
