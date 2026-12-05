#!/usr/bin/env node
/* [giro 651 PO-824 — INQUADRATURA PIU' STRETTA SULL'EROE E SULL'ABBRACCIO NELLE ESULTANZE DEI GOL DECISIVI] Guardiano, CORPI 3D ACCESI,
   vista telefono (412x600). Seguito del giro 637 (esultanza corale). Due gol decisivi forzati (intensita' 3: corsa sotto la curva e
   stemma sul posto), testimone __CPM_G651W sulla camera DISEGNATA (dopo la correzione del fotogramma del giro 96a).
   Misure per esultanza: altezza apparente dell'eroe (mediana sulla seconda meta' dell'esultanza, quando l'abbraccio c'e'), eroe intero
   nel quadro, compagni dell'abbraccio (coro entro 3,4 u) interi nel quadro.
   VERDE: mediana >= 0,24 · eroe intero dentro >= 90% · compagni dell'abbraccio interi nel quadro >= 65% (a quadro stretto quello al
   bordo puo' restare tagliato) · compagno sulla linea camera-eroe (0,6 u di lato, in pianta, contato dopo 1,2 s di esultanza) <= 30%
   dei fotogrammi · nessun errore di pagina.
   ROSSO __CPM_NO_G651 (regia di prima): su entrambe mediana < 0,22 oppure compagno davanti > 50%. Misurato (giro 651, piu' corse):
   rosso mediana 0,13-0,21 e compagno davanti 78-100%; verde mediana 0,25-0,27, compagno davanti 0-23%, abbraccio dentro 0,71-1.
   «Non giudicato» = rosso. Braccio e motivo stampati per ultimi.
   Uso: node esultanza-651.mjs · CPM_BRACCI=verde|rosso · CPM_FOTO=1 (un fotogramma al secondo di scena in out/foto-651/) */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
import fs from 'node:fs';
const BR = (process.env.CPM_BRACCI || 'verde,rosso').split(','); const FOTO = !!process.env.CPM_FOTO;
const why = []; const ok = (c, m) => { console.log((c ? 'ok   ' : 'NO   ') + m); if (!c) why.push(m); return c; };
const CASI = (process.env.CPM_PICKS || 'run_to_crowd,badge_tap').split(',');
if (FOTO) fs.mkdirSync('out/foto-651', { recursive: true });
const med = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function braccio(rosso) {
  const page = await b.newPage({ viewport: { width: 412, height: 600 } }); await installCdnRoutes(page);
  await page.addInitScript(([r, dbg]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_TOD = 'day'; window.__CPM_G637W = {}; window.__CPM_G651W = {}; if (dbg) window.__CPM_DBG651 = 1; if (r) window.__CPM_NO_G651 = 1; }, [rosso, !!process.env.CPM_DBG]);
  const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 140)));
  await openMatch(page, port, { name: rosso ? 'Esulta651r' : 'Esulta651' }); await sleep(1400);
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 60000 }).catch(() => {});
  const gi = await page.evaluate(() => { const S = window.__CPM_SITS || []; for (let i = 0; i < S.length; i++) { const s = S[i]; if (s && s.actions && s.actions[0] && s.actions[0].rew === 'goal' && !s.def) return i; } return -1; });
  await page.evaluate(() => { const g = window.goalContext; window.goalContext = c => { const r = g(c); return r && r.tier !== 'OWN_GOAL' ? { ...r, heat: 3, tier: 'MATCH_WINNER' } : r; };
    const o = window.pickCelebration; window.pickCelebration = (c, opt) => { const id = window.__G651_PICK; return (id && (window.CELEBRATIONS || []).find(y => y.id === id)) || o(c, opt); }; });
  const ris = [];
  for (const pick of CASI) {
    if (gi < 0) break;
    await page.evaluate(([g, p]) => { window.__CPM_G637W = {}; window.__CPM_G651W = {}; window.__G651_PICK = p; window.__CPM_CELEB = null; window.__CPM_CELDONE84 = 0; window.__CPM_FORCED_MODE = true; window.__CPM_FORCE_SIT(g, true); }, [gi, pick]);
    await sleep(700);
    await page.evaluate(() => { window.__CPM_FORCE_OUTCOME = 'success'; try { window.__CPM_RESOLVE(0); } catch (e) {} });
    let i = 0; const t0 = Date.now();
    while (Date.now() - t0 < 200000) {
      const st = await page.evaluate(() => ({ t: window.__CPM_G651W && window.__CPM_G651W.e ? window.__CPM_G651W.e.t : -1, fine: window.__CPM_CELDONE84 === 1 }));
      if (FOTO && st.t >= i + 0.5) { await page.screenshot({ path: `out/foto-651/${rosso ? "rosso" : "verde"}-${pick}-${i}.png` }); if (process.env.CPM_DBG) console.log("pf", i, JSON.stringify(await page.evaluate(() => window.__CPM_G651W.e && [window.__CPM_G651W.e.pf, window.__CPM_G651W.e.gv]))); i++; }
      if (st.fine) break; await sleep(60);
    }
    if (process.env.CPM_DBG) console.log(JSON.stringify(await page.evaluate(() => (window.__CPM_G651W.e || {}).dbg && window.__CPM_G651W.e.dbg.filter((x, i) => i % 6 === 0))));
    const W = await page.evaluate(() => ({ e: window.__CPM_G651W.e || null, c: window.__CPM_CELEB, fine: window.__CPM_CELDONE84 === 1 }));
    const e = W.e; const h2 = e ? e.h.slice(Math.floor(e.h.length / 2)) : [];
    const r = { pick, fine: W.fine, dur: W.c && W.c.dur, coro: !!(W.c && W.c.coro), n: e ? e.n : 0, t: e ? e.t : null, med2: med(h2), medTutto: e ? med(e.h) : null,
      dentro: e && e.n ? +(e.dentro / e.n).toFixed(3) : null, acc: e ? e.acc : 0, accIn: e && e.acc ? +(e.accIn / e.acc).toFixed(3) : null, on: e ? e.on : 0, fov: e ? med(e.fov) : null, occ: e && e.n2 ? +((e.occ | 0) / e.n2).toFixed(3) : null, fr: e && e.n ? +((e.fr | 0) / e.n).toFixed(3) : null };
    ris.push(r); console.log(`  ${rosso ? 'rosso' : 'verde'} ${JSON.stringify(r)}`);
  }
  await page.close();
  return { ris, errors };
}
const out = {};
for (const br of BR) { const rosso = br === 'rosso'; console.log(`\n── ${rosso ? 'ROSSO __CPM_NO_G651' : 'VERDE'} ──`); out[br] = await braccio(rosso); }
await Promise.race([b.close(), sleep(5000)]); srv.close();
console.log('');
if (out.verde) { const v = out.verde.ris;
  ok(v.length === CASI.length && v.every(r => r.fine && r.coro && r.n >= 20), `VERDE giudicato: ${v.map(r => `${r.pick} fine ${r.fine} coro ${r.coro} fotogrammi ${r.n}`).join(' · ')}`);
  ok(v.length && v.every(r => r.med2 >= 0.24), `VERDE eroe stretto: mediana 2a meta' ${v.map(r => r.med2).join(', ')} (>= 0,24)`);
  ok(v.length && v.every(r => r.dentro >= 0.90), `VERDE eroe intero nel quadro: ${v.map(r => r.dentro).join(', ')} (>= 0,90)`);
  ok(v.length && v.every(r => r.acc > 0 && r.accIn >= 0.65), `VERDE abbraccio nel quadro: ${v.map(r => `${r.accIn} su ${r.acc}`).join(', ')} (>= 0,65)`);
  ok(v.length && v.every(r => r.occ != null && r.occ <= 0.30), `VERDE compagno davanti all'eroe (dopo 1,2 s): quota di fotogrammi ${v.map(r => r.occ).join(', ')} (<= 0,30)`);
  ok(!out.verde.errors.length, `VERDE pageerror ${out.verde.errors.length}${out.verde.errors.length ? ': ' + out.verde.errors[0] : ''}`); }
if (out.rosso) { const r = out.rosso.ris;
  ok(r.length === CASI.length && r.every(x => x.fine && x.coro && x.n >= 20 && x.med2 != null && (x.med2 < 0.22 || x.occ > 0.50)), `ROSSO cade: mediana 2a meta' ${r.map(x => x.med2).join(', ')} (< 0,22) o compagno davanti ${r.map(x => x.occ).join(', ')} (> 0,50)`); }
const tutti = BR.includes('verde') && BR.includes('rosso');
console.log(why.length ? '\n❌ ESULTANZA-651: FALLITO' : '\n✅ ESULTANZA-651: verde e rosso come attesi');
console.log(`BRACCI ${BR.join('+')} · MOTIVO ${why.length ? why.join(' · ') : 'nessuno'}${tutti ? '' : ' · corsa PARZIALE: non vale come verdetto'}`);
process.exit(tutti && !why.length ? 0 : 1);
