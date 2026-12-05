#!/usr/bin/env node
/* [giro 637 PO-820 — ESULTANZE PIU' LUNGHE E CORALI NEI GOL DECISIVI E NELLE PARTITE IMPORTANTI] Guardiano, CORPI 3D ACCESI.
   Questionario PO 05/12: gol decisivo ~7 s · compagni: abbraccio dei 3-4 piu' vicini, gli altri applaudono · partite importanti = la
   scala dell'ingresso in campo (tipoIngresso206).
   A. PESO (puro, goalContext): in un derby il vantaggio al 30' pesa 2 (in campionato normale 1), il gol decisivo all'88' pesa 3; la goleada
      non sale (pesa come fuori dal derby); l'autorete 0. Rosso __CPM_NO_G637: il peso della partita non conta.
   B. PARTITA (gol forzati, intensita' imposta): gol decisivo con corsa sotto la curva e gol decisivo sul posto → piano di 7 s, esultanza
      corale, almeno 2 compagni arrivati accanto al marcatore (entro 3,4 u), l'eroe chiude nell'abbraccio, tempo di scena attivo >= 6 s;
      gol normale (intensita' 0) → 2,2 s, nessun coro. Rosso: piano di 4,2 s, nessun coro, nessun abbraccio dell'eroe.
   «Non giudicato» = rosso. Braccio e motivo stampati per ultimi.
   Uso: node esultanze-637.mjs  ·  CPM_BRACCI=verde|rosso (corsa parziale) */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
const BR = (process.env.CPM_BRACCI || 'verde,rosso').split(',');
const why = []; const ok = (c, m) => { console.log((c ? 'ok   ' : 'NO   ') + m); if (!c) why.push(m); return c; };
const CASI = [{ pick: 'run_to_crowd', heat: 3 }, { pick: 'badge_tap', heat: 3 }, { pick: 'contained', heat: 0 }];

const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function braccio(rosso) {
  const page = await b.newPage({ viewport: { width: 380, height: 300 } }); await installCdnRoutes(page);
  await page.addInitScript(r => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_G577W = {}; window.__CPM_G637W = {}; if (r) window.__CPM_NO_G637 = 1; }, rosso);
  const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 140)));
  await openMatch(page, port, { name: rosso ? 'Esulta637r' : 'Esulta637' }); await sleep(1400);
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 60000 }).catch(() => {});
  const peso = await page.evaluate(() => { const g = window.goalContext; const h = (o) => g(o).heat;
    return { derby30: h({ by: 'hero', minute: 30, usBefore: 0, themBefore: 0, peso: 'derby' }), norm30: h({ by: 'hero', minute: 30, usBefore: 0, themBefore: 0 }),
      derby88: h({ by: 'hero', minute: 88, usBefore: 1, themBefore: 1, peso: 'derby' }), finale75: h({ by: 'hero', minute: 75, usBefore: 0, themBefore: 0, peso: 'finale' }),
      norm75: h({ by: 'hero', minute: 75, usBefore: 0, themBefore: 0 }), goleada: h({ by: 'hero', minute: 88, usBefore: 3, themBefore: 0, peso: 'derby' }), goleadaN: h({ by: 'hero', minute: 88, usBefore: 3, themBefore: 0 }),
      auto: h({ by: 'own', minute: 88, usBefore: 1, themBefore: 1, peso: 'finale' }) }; });
  const gis = await page.evaluate(L => { const o = [], S = window.__CPM_SITS || []; for (let i = 0; i < S.length && o.length < L; i++) { const s = S[i]; if (s && s.actions && s.actions[0] && s.actions[0].rew === 'goal' && !s.def) o.push(i); } return o; }, CASI.length);
  await page.evaluate(() => { const g = window.goalContext; window.goalContext = function (c) { const r = g(c); const h = window.__G637_HEAT; return r && r.tier !== 'OWN_GOAL' && h != null ? { ...r, heat: h, tier: h >= 3 ? 'MATCH_WINNER' : 'NORMAL' } : r; }; });
  await page.evaluate(() => { const o = window.pickCelebration; window.pickCelebration = function (c, opt) { const id = window.__G637_PICK; const x = id && (window.CELEBRATIONS || []).find(y => y.id === id); return x || o(c, opt); }; });
  const ris = [];
  for (let k = 0; k < CASI.length && k < gis.length; k++) {
    const C = CASI[k];
    await page.evaluate(([g, c]) => { window.__CPM_G577W = {}; window.__CPM_G637W = {}; window.__G637_PICK = c.pick; window.__G637_HEAT = c.heat; window.__CPM_CELEB = null; window.__CPM_CELDONE84 = 0; window.__CPM_FORCED_MODE = true; window.__CPM_FORCE_SIT(g, true); }, [gis[k], C]);
    await sleep(700);
    await page.evaluate(() => { window.__CPM_FORCE_OUTCOME = 'success'; try { window.__CPM_RESOLVE(0); } catch (e) {} });
    await page.waitForFunction(() => window.__CPM_CELDONE84 === 1, null, { timeout: 200000 }).catch(() => {});
    const W = await page.evaluate(() => ({ c: window.__CPM_CELEB, e: window.__CPM_G637W && window.__CPM_G637W.e, g: window.__CPM_G577W, fine: window.__CPM_CELDONE84 === 1 }));
    const r = { ...C, gi: gis[k], fine: W.fine, dur: W.c && W.c.dur, coro: !!(W.c && W.c.coro), gesto: W.c && W.c.gesto, arr: W.e ? W.e.arr : null, dmin: W.e ? +W.e.dmin.toFixed(2) : null, t: W.e ? +W.e.t.toFixed(2) : null,
      abbEroe: (W.g && W.g['eroe:abbraccio577']) | 0, gestoEroe: W.c && W.c.gesto ? ((W.g && W.g['eroe:' + W.c.gesto]) | 0) : 0, w637: W.e, comp: Object.entries(W.g || {}).filter(([k]) => /^comp:/.test(k)).reduce((s, [, v]) => s + v, 0) };
    ris.push(r); console.log(`  ${rosso ? 'rosso' : 'verde'} ${JSON.stringify(r)}`);
  }
  await page.close();
  return { peso, ris, errors };
}

const out = {};
for (const br of BR) { const rosso = br === 'rosso'; console.log(`\n── ${rosso ? 'ROSSO __CPM_NO_G637' : 'VERDE'} ──`); out[br] = await braccio(rosso); console.log('  peso ' + JSON.stringify(out[br].peso)); }
await Promise.race([b.close(), sleep(5000)]); srv.close();
console.log('');
if (out.verde) { const v = out.verde, p = v.peso;
  ok(p.derby30 === 2 && p.norm30 === 1 && p.derby88 === 3 && p.finale75 === 3 && p.norm75 === 2 && p.goleada === p.goleadaN && p.auto === 0, `VERDE peso: derby 30' ${p.derby30} (normale ${p.norm30}) · derby 88' ${p.derby88} · finale 75' ${p.finale75} (normale ${p.norm75}) · goleada nel derby ${p.goleada} = fuori dal derby ${p.goleadaN} · autorete ${p.auto}`);
  const dec = v.ris.filter(r => r.heat === 3), nor = v.ris.find(r => r.heat === 0);
  ok(dec.length === 2 && dec.every(r => r.fine && r.dur === 7 && r.coro && r.t >= 6), `VERDE gol decisivo: ${dec.map(r => `${r.pick} piano ${r.dur}s coro ${r.coro} scena ${r.t}s`).join(' · ')}`);
  ok(dec.length === 2 && dec.every(r => r.arr >= 2), `VERDE coro: compagni arrivati accanto ${dec.map(r => r.arr).join(', ')} (>= 2)`);
  ok(dec.length === 2 && dec.every(r => r.abbEroe > 0), `VERDE l'eroe chiude nell'abbraccio: fotogrammi ${dec.map(r => r.abbEroe).join(', ')}`);
  ok(dec.length === 2 && dec.every(r => r.gestoEroe > 0), `VERDE l'eroe fa il suo gesto (anche in fondo alla corsa): ${dec.map(r => r.gesto + ' ' + r.gestoEroe).join(', ')}`);
  ok(nor && nor.fine && nor.dur === 2.2 && !nor.coro, `VERDE gol normale resta breve: piano ${nor && nor.dur}s coro ${nor && nor.coro}`);
  ok(!v.errors.length, `VERDE pageerror ${v.errors.length}${v.errors.length ? ': ' + v.errors[0] : ''}`); }
if (out.rosso) { const r = out.rosso, p = r.peso; const dec = r.ris.filter(x => x.heat === 3);
  ok(dec.length === 2 && dec.every(x => x.fine && x.dur === 4.2 && !x.coro && x.abbEroe === 0) && p.derby30 === p.norm30, `ROSSO cade: piano ${dec.map(x => x.dur).join('/')}s · coro ${dec.map(x => x.coro).join('/')} · abbraccio eroe ${dec.map(x => x.abbEroe).join('/')} · derby 30' ${p.derby30} = normale ${p.norm30}`); }
const tutti = BR.includes('verde') && BR.includes('rosso');
console.log(why.length ? '\n❌ ESULTANZE-637: FALLITO' : '\n✅ ESULTANZE-637: verde e rosso come attesi');
console.log(`BRACCI ${BR.join('+')} · MOTIVO ${why.length ? why.join(' · ') : 'nessuno'}${tutti ? '' : ' · corsa PARZIALE: non vale come verdetto'}`);
process.exit(tutti && !why.length ? 0 : 1);
