#!/usr/bin/env node
/* SONDA giro 652 (PO-839) — IL FALLO CERCATO NEGLI ULTIMI MINUTI. Non giudica: stampa.
   Partita vera dal provino; il cronometro si porta al minuto chiesto (__CPM_SALTA297), si forza la scena 150 «Guadagna una punizione!»
   riuscita con l'eroe nel punto scelto, si toglie la forzatura e si tocca «Continua». Poi si registra fino al fischio finale (o 40 s):
   cosa esce dal motore (fallo/rigore della scena, battuta), il fallo ancora in sospeso (S.pend389), il minuto e la causa del fischio.
   Uso: CPM_CHROME=… node misura-652.mjs   (CPM_MIN=88,90,92,94 · CPM_PUNTI=75:50 · CPM_ROSSO=1 → __CPM_NO_G652) */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
const ROSSO = !!process.env.CPM_ROSSO;
const MINUTI = (process.env.CPM_MIN || '88,90,92,94').split(',').map(Number);
const PUNTI = (process.env.CPM_PUNTI || '75:50').split(',').map(s => s.split(':').map(Number));
export async function falloFinale(b, port, min, x, y, rosso, attesa = 40000) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
  await page.addInitScript(r => { window.__CPM_REC = true; if (r) window.__CPM_NO_G652 = 1; }, rosso);
  await openMatch(page, port, { skipLoadAll: true, name: 'Finale652' });
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing' && window.__CPM_MOTORE_OBJ && window.__CPM_MOTORE_OBJ(), null, { timeout: 60000 }).catch(() => {});
  await sleep(1200);
  await page.evaluate(m => { window.__CPM_SALTA297(m); }, min);
  await sleep(300);
  await page.evaluate(([x, y]) => { window.__CPM_FORCE_SIT(150, true, { x, y }); }, [x, y]);
  await page.waitForFunction(() => window.__CPM_PHASE() === 'hl_choose', null, { timeout: 30000 }).catch(() => {});
  await sleep(800);
  await page.evaluate(() => { const M = window.__CPM_MOTORE_OBJ(); const W = window.__W652 = [];
    const sem = e => ({ t: e.t, min: e.min, x: e.x, y: e.y, per: e.per, scena: !!e.scena, f389: !!e.f389, k: e.kind || e.tipo || null, ph: window.__CPM_PHASE() });
    const RX = /^(rigore|fallo|battuta|tiro|gol|punizione)$/;
    const T = M.tick; M.tick = function () { const r = T.apply(this, arguments); try { for (const e of (Array.isArray(r) ? r : [])) if (e && RX.test(e.t)) W.push(sem(e)); } catch (_e) {} return r; };
    const R = M.risolviEroe.eventi; M.risolviEroe.eventi = function () { const r = R.apply(this, arguments); try { W.push({ t: 'SCENA', key: arguments[0], min: M._S.min | 0 }); for (const e of r || []) if (e && RX.test(e.t)) W.push(sem(e)); } catch (_e) {} return r; };
    const F = window.__F652 = []; let last = ''; window.__F652T = setInterval(() => { try { const S = M._S, f = S.fermo; const k = window.__CPM_PHASE() + '|' + (f ? f.kind + ':' + f.t + '/' + f.tot : '-') + '|' + (S.pend389 ? 'pend' : '') + '|' + (S.poss && S.poss.stato);
      if (k !== last) { F.push({ clock: window.__CPM_CLOCK(), smin: S.min | 0, k }); last = k; } } catch (e) {} }, 100); });
  await page.evaluate(() => { window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_RESOLVE(0); });
  await page.waitForFunction(() => window.__CPM_PHASE() === 'hl_result', null, { timeout: 20000 }).catch(() => {});
  await sleep(1500);
  const dec = await page.evaluate(() => (window.__CPM_F389 || []).filter(q => q.fase === 'deciso').slice(-1)[0] || null);
  await page.evaluate(() => { window.__CPM_FORCED_MODE = false; window.__CPM_FORCE_OUTCOME = null; });
  for (let i = 0; i < 6; i++) { const ok = await page.evaluate(() => { const bt = [...document.querySelectorAll('button')].find(b => /continua|avanti|prosegui/i.test(b.textContent || '')); if (bt) { bt.click(); return true; } return false; }); if (ok) break; await sleep(500); }
  const t0 = Date.now();
  while (Date.now() - t0 < attesa) { const ph = await page.evaluate(() => window.__CPM_PHASE()).catch(() => 'x'); if (ph === 'ended' || ph === 'ceremony' || ph === 'x') break; await sleep(400); }
  const out = await page.evaluate(() => { clearInterval(window.__F652T); const M = window.__CPM_MOTORE_OBJ && window.__CPM_MOTORE_OBJ(); const E = window.__CPM_EV ? window.__CPM_EV() : [];
    return { W: window.__W652 || [], F: window.__F652 || [], fine: E.filter(e => e && e.ev === 'fine').map(e => ({ min: e.min, minVero: e.minVero, causa: e.causa })), pend: !!(M && M._S && M._S.pend389), f389: (window.__CPM_F389 || []).slice(-3), g652: window.__CPM_G652 || null, ph: window.__CPM_PHASE(), clock: window.__CPM_CLOCK() }; }).catch(e => ({ errore: String(e) }));
  await page.close();
  const sc = (out.W || []).findIndex(e => e.t === 'SCENA');
  const dopo = sc >= 0 ? out.W.slice(sc + 1) : [];
  const fischio = dopo.find(e => (e.t === 'fallo' || e.t === 'rigore') && e.f389 && e.per === 'home') || null;
  return { min, x, y, dec: dec ? dec.kind : null, scena: sc >= 0 ? out.W[sc].key : null, fischio, battuta: dopo.find(e => e.t === 'battuta' || e.t === 'tiro') || null, pendAllaFine: out.pend, fine: out.fine, ph: out.ph, clock: out.clock, g652: out.g652, W: out.W, F: out.F };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  for (const m of MINUTI) for (const [x, y] of PUNTI) { const r = await falloFinale(b, port, m, x, y, ROSSO);
    console.log(JSON.stringify({ min: r.min, punto: r.x + '/' + r.y, dec: r.dec, scena: r.scena, fischio: r.fischio, battuta: r.battuta, pend: r.pendAllaFine, fine: r.fine, ph: r.ph, g652: r.g652 }));
    if (process.env.CPM_DUMP) console.log('  W ' + JSON.stringify(r.W) + '\n  F ' + JSON.stringify(r.F)); }
  await b.close(); srv.close(); process.exit(0);
}
