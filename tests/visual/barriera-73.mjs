#!/usr/bin/env node
/* [7.999.73 guardiano — collaudo Codex 001 su gi81 «Punizione — muro a 9 metri»: difensori distanziati, niente barriera compatta]
   La barriera nasce a 1,5u di campo fra un difensore e l'altro, ma le passate successive (marcature, coperture) e la bolla di
   repulsione da 6,5u la allargavano a y 49-60. VERDE → i quattro avversari piu' vicini al pallone (a 7-12u) occupano una fascia
   larga ≤ 6u di campo. ROSSO (__CPM_NO_MURO72) → ≥ 9u. Posizioni dalle MESH (__CPM_STATE). Uso: node barriera-73.mjs */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
/* [giro 418, riparazione treno 7.999.218] la misura si fa in DIECI momenti (6 s di lettura), non in uno: un solo campione a 3,6 s di parete
   era verde o rosso secondo la fase dell'attesa attiva (misura-418: 4,4u in ~3 campioni su 10, 13-16u negli altri). Terzo braccio
   __CPM_NO_G418 (avversari fuori barriera liberi di entrare nei 9,15 m): deve uscire rosso. Soglia invariata: <= 6u in OGNI momento. */
async function braccio(rosso, no418, prova) {
  const p = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(p);
  await p.addInitScript(r => { window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_GLB = true; if (r[0]) window.__CPM_NO_MURO72 = 1; if (r[1]) window.__CPM_NO_G418 = 1; }, [rosso, no418]);
  await openMatch(p, port, { skipLoadAll: true, name: 'Bar73' }); await sleep(1000);
  await p.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 60000 }).catch(() => {});
  await p.evaluate(() => { window.__CPM_FORCE_SIT(81, true); window.__CPM_FROZEN = false; });
  await p.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'hl_choose', null, { timeout: 30000 }).catch(() => {});
  /* [giro 534] attese in TEMPO DI SCENA (__CPM_SCENET, 7.536), non di parete: la nota del 418 dice che il difetto va a fasi di ~4,4 s di
     scena; sul treno (notti del 02/12 e del 04/12) la scena correva a una frazione del reale e 6 s di parete non arrivavano a una fase:
     il braccio 418 restava a 4,4u in 3 aperture su 3 = non giudicato. Ora 3,6 s di scena e poi dieci momenti a 0,6 s di scena (5,4 s,
     piu' di una fase), tetto di parete 180 s per attesa. Ogni momento dichiara la fase: fuori da hl_choose non conta. */
  const scena = () => p.evaluate(() => +window.__CPM_SCENET || 0);
  const attendi = async (ds) => { const s0 = await scena(); await p.waitForFunction(x => (+window.__CPM_SCENET || 0) >= x, s0 + ds, { timeout: 180000, polling: 50 }).catch(() => {}); };
  /* [giro 534] prova: il difensore libero piu' vicino al pallone (fuori dalla barriera, __CPM_MUR72) ha la base dell'attesa a ~8,6 u dal
     pallone e 10 righe di lato, dentro i 9,15 m e fuori dalla barriera (__CPM_SPOSTA534, solo banco): col 418 la regola lo porta a 10,15 u
     (la barriera resta i quattro piu' vicini), col rosso __CPM_NO_G418 resta li' e la fascia si allarga. */
  let pv = null; if (prova) { await p.waitForFunction(() => (window.__CPM_MUR72 || []).length >= 4, null, { timeout: 60000 }).catch(() => {});
    pv = await p.evaluate(() => { const s = window.__CPM_STATE(), bl = s.ball, mur = new Set((window.__CPM_MUR72 || []).map(o => o.i));
      const c = s.players.map((q, i) => ({ q, i })).filter(o => o.q.team === 'away' && !o.q.gk && !mur.has(o.i)).sort((a, c) => Math.hypot(a.q.x - bl.x, a.q.y - bl.y) - Math.hypot(c.q.x - bl.x, c.q.y - bl.y))[0];
      if (!c) return null; const dy = bl.y + 10.3 <= 95 ? 10.3 : -10.3; window.__CPM_SPOSTA534 = { i: c.i, x: bl.x + 5, y: bl.y + dy }; return window.__CPM_SPOSTA534; }); }
  await attendi(3.6); const cc = [];
  for (let k = 0; k < 10; k++) { if (k) await attendi(0.6); cc.push(await p.evaluate(() => { if (!(window.__CPM_PHASE && window.__CPM_PHASE() === 'hl_choose')) return { n: 0, largo: null, fuori: 1 }; const s = window.__CPM_STATE(); const bl = s.ball;
    const w = s.players.filter(q => q.team === 'away' && !q.gk).map(q => ({ d: Math.hypot(q.x - bl.x, (q.y - bl.y) * 0.68), y: q.y })).filter(q => q.d > 7 && q.d < 12).sort((a, c) => a.d - c.d).slice(0, 4);
    return { n: w.length, largo: w.length ? Math.max(...w.map(q => q.y)) - Math.min(...w.map(q => q.y)) : null }; })); }
  if (process.env.CPM_DUMP418) console.log(JSON.stringify(cc));
  const fatto = await p.evaluate(() => (window.__CPM_SPOSTA534 || {}).fatto | 0).catch(() => 0);
  await p.close(); const l = cc.map(c => c.largo).filter(x => x != null);
  return { pv, fatto, n: Math.min(...cc.map(c => c.n)), largo: l.length === cc.length ? Math.max(...l) : null, min: l.length ? Math.min(...l) : null, k: cc.length };
}
const v = await braccio(false, false), r = await braccio(true, false), vp = await braccio(false, false, true);
/* il braccio 418 si ripete (al massimo 3 aperture, dichiarate): la scena forzata non nasce sempre dallo stesso punto e solo in alcune un
   difensore congelato sta vicino ai 9 m. Nessuna apertura con il difetto = non giudicato = rosso. */
let z = null, prove418 = 0; while (prove418 < 3) { prove418++; z = await braccio(false, true, true); if (z.largo != null && z.largo > 6) break; }
console.log(`VERDE: ${v.n} in barriera · larga ${v.largo == null ? '—' : v.largo.toFixed(1)}u di campo (peggiore di ${v.k} momenti)`);
console.log(`ROSSO (__CPM_NO_MURO72): ${r.n} in barriera · larga ${r.largo == null ? '—' : r.largo.toFixed(1)}u`);
console.log(`VERDE PROVOCATO (difensore libero a ${vp.pv ? '8,6' : '—'}u, base spostata ${vp.fatto} fotogrammi): ${vp.n} in barriera · larga ${vp.largo == null ? '—' : vp.largo.toFixed(1)}u`);
console.log(`ROSSO (__CPM_NO_G418): larga fino a ${z.largo == null ? '—' : z.largo.toFixed(1)}u (deve superare 6u in almeno un momento) · aperture ${prove418}/3 · base spostata ${z.fatto} fotogrammi`);
const ok = v.n === 4 && v.largo != null && v.largo <= 6 && r.largo != null && r.largo >= 9 && z.largo != null && z.largo > 6 && vp.fatto > 0 && z.fatto > 0 && vp.n === 4 && vp.largo != null && vp.largo <= 6;
await b.close(); srv.close();
console.log(ok ? '✅ barriera-73 verde (e il rosso si vede)' : '❌ barriera-73 ROSSO'); process.exit(ok ? 0 : 1);
