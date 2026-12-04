#!/usr/bin/env node
/* [giro 534 · PO-734] SONDA (copia di misura-502 col profilo della CPU nelle schermate d'attesa: strisce di lavoro >= 60 ms e le funzioni che le riempiono). Dal giro 502: LE TESTE SONO PRONTE ALL'INGRESSO IN CAMPO? Partita VERA, corpi accesi (GLB-ON), 412x915, notte, stesso
   salvataggio e stesso seme. Il giocatore resta CPM_ATTESA secondi nelle schermate prima del fischio (meta' nella scheda del prepartita, meta'
   nelle formazioni), poi entra in campo. Per braccio misura:
     · teste pronte (corpi con la testa PO-700 indossata, 22 giocatori x 3 livelli = 66) a 0 s e a 5 s dall'ingresso in campo, e quando lo sono tutte;
     · scatti nelle schermate di attesa: buco piu' lungo di un battito a 16 ms + compiti lunghi (>50 ms), e lo stesso nei primi 20 s di ingresso;
     · testimoni del gioco: __CPM_PRE502 (pre-cottura), __CPM_LETTURA502 (fette di lettura), __CPM_COTTURA496, __CPM_DISCO502S (disco).
   Bracci: CPM_BRACCI=verde,rosso (rosso = window.__CPM_NO_G502, cioe' il giro 496). CPM_DISCO=1 → il braccio verde abilita il disco
   (__CPM_DISCO502=1, sul banco e' spento) e gioca DUE volte nello stesso contesto (il secondo caricamento della pagina e' «la sessione dopo»).
   CPM_CPU=4 → CPU rallentata 4x (CDP), per avvicinare un telefono medio. ⚠️ banco headless, disegno software: valgono i confronti fra bracci.
   Uso: CPM_ATTESA=20 node misura-502.mjs */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const CPU = +(process.env.CPM_CPU || 1), ATT = +(process.env.CPM_ATTESA ?? 20), BR = (process.env.CPM_BRACCI || 'verde,rosso').split(','), DISCO = process.env.CPM_DISCO === '1', DUR = +(process.env.CPM_DUR || 20);

function strisce534(profile) { const byId = {}; for (const nd of profile.nodes) byId[nd.id] = nd; const par = {}; for (const nd of profile.nodes) for (const c of (nd.children || [])) par[c] = nd.id;
  const idle = n => ['(idle)', '(program)', '(garbage collector)'].includes(n.callFrame.functionName) && n.callFrame.functionName !== '(garbage collector)';
  const out = []; let cur = null, t = profile.startTime;
  for (let i = 0; i < profile.samples.length; i++) { t += profile.timeDeltas[i]; const nd = byId[profile.samples[i]]; const dt = (profile.timeDeltas[i + 1] || 0) / 1000;
    if (idle(nd)) { if (cur && cur.ms >= 60) out.push(cur); cur = null; continue; }
    if (!cur) cur = { t0: Math.round(t / 1000), ms: 0, f: {} }; cur.ms += dt;
    const ch = []; let q = nd.id; for (let k = 0; k < 40 && q; k++) { const z = byId[q]; const fn = z.callFrame.functionName; if (fn && !fn.startsWith('(')) ch.push(fn + '@' + z.callFrame.lineNumber); q = par[q]; }
    const key = ch.slice(0, 3).join('<') + ' ⇐ ' + ch.slice(-3).join('<'); cur.f[key] = (cur.f[key] || 0) + dt; }
  return out.sort((a, b) => b.ms - a.ms).slice(0, 8).map(x => ({ ms: Math.round(x.ms), t0: x.t0, top: Object.entries(x.f).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => [k, Math.round(v)]) })); }
async function partita(ctx, port, rosso, giro) {
  const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(String(e.message).slice(0, 160)));
  const cdp = await ctx.newCDPSession(p); if (CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&cpmwx=partly`, { waitUntil: 'load', timeout: 240000 });
  await p.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 240000 }); await sleep(1200);
  try { await p.getByText('Continua', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await p.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 120000 }); await sleep(1200); try { await p.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  /* battito a 16 ms e compiti lunghi, con la fase in cui cadono */
  await p.evaluate(() => { window.__BT502 = []; let tl = performance.now(); setInterval(() => { const t = performance.now(), d = t - tl; tl = t; if (d > 40) window.__BT502.push([Math.round(t), Math.round(d), window.__CPM_PHASE ? window.__CPM_PHASE() : null]); }, 16);
    window.__CPM_T502 = []; window.__LT502 = []; try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__LT502.push([Math.round(e.startTime), Math.round(e.duration), window.__CPM_PHASE ? window.__CPM_PHASE() : null]); }).observe({ entryTypes: ['longtask'] }); } catch (e) {} });
  const ph = () => p.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
  const clic = re => p.evaluate(s => { const x = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null).find(q => new RegExp(s, 'i').test(q.textContent || '')); if (x) x.click(); return !!x; }, re).catch(() => false);
  const pronte = () => p.evaluate(() => { let N = 0, P = 0; try { window.__CPM3D.scene.traverse(o => { const u = o.userData && o.userData.testa470; if (u) { N++; if (u.pronta && u.geo) P++; } }); } catch (e) {} return [P, N]; }).catch(() => [0, 0]);
  const t0 = await p.evaluate(() => performance.now()); await p.evaluate(() => window.__CPM_CAREER.playMatch());
  /* attesa nel prepartita: meta' sulla scheda, meta' nelle formazioni (si rispondono solo le domande che bloccano) */
  for (let k = 0; k < 120; k++) { const f = await ph(); if (f === 'matchday') break; await clic('Diplomatico|Siamo pronti|Continua'); await sleep(300); }
  const tM = await p.evaluate(() => { window.__MC534 = []; const avvolgi = () => { try { if (typeof _MC496 !== 'undefined' && _MC496 && !_MC496.port1.__534) { const o = _MC496.port1.onmessage; _MC496.port1.onmessage = e => { const a = performance.now(); try { o(e); } finally { const d = performance.now() - a; if (d > 4) window.__MC534.push([Math.round(a), +d.toFixed(1)]); } }; _MC496.port1.__534 = 1; return true; } } catch (e) {} return false; };
    if (!avvolgi()) { const iv = setInterval(() => { if (avvolgi()) clearInterval(iv); }, 5); } return performance.now(); }); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start'); await sleep(ATT * 500);
  for (let k = 0; k < 60; k++) { const f = await ph(); if (f !== 'matchday') break; await clic('Vedi le formazioni|Ingresso in campo'); await sleep(400); }
  await sleep(ATT * 500); const { profile: PRF } = await cdp.send('Profiler.stop');
  let ok = false; for (let k = 0; k < 200; k++) { const f = await ph(); if (f === 'walkout' && await p.evaluate(() => !!(window.__CPM3D && window.__CPM3D.renderer)).catch(() => false)) { ok = true; break; } if (f === 'playing') break; await clic('Ingresso in campo|Vedi le formazioni|Diplomatico|Siamo pronti|Continua'); await sleep(250); }
  if (!ok) { await p.close(); return { errore: 'ingresso in campo mai raggiunto', err }; }
  const tW = await p.evaluate(() => performance.now()); const preW = await p.evaluate(() => window.__CPM_PRE502 || null);
  let prof = null; if (process.env.CPM_PROF && giro === +process.env.CPM_PROF) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 1000 }); await cdp.send('Profiler.start'); }
  const a0 = await pronte(); await sleep(5000); const a5 = await pronte();
  if (prof === null && process.env.CPM_PROF && giro === +process.env.CPM_PROF) { const { profile } = await cdp.send('Profiler.stop'); const self = {}; const dt = {}; const ids = profile.samples; const tds = profile.timeDeltas; const byId = {}; for (const nd of profile.nodes) byId[nd.id] = nd;
    for (let i = 0; i < ids.length; i++) { const nd = byId[ids[i]]; const k = nd.callFrame.functionName + '@' + nd.callFrame.lineNumber; self[k] = (self[k] || 0) + (tds[i] || 0) / 1000; }
    const par = {}; for (const nd of profile.nodes) for (const c of (nd.children || [])) par[c] = nd.id; const cat = {};
    for (let i = 0; i < ids.length; i++) { let nd = byId[ids[i]]; if (nd.callFrame.functionName !== 'copy') continue; const ch = []; let q = par[nd.id]; for (let k = 0; k < 6 && q; k++) { const z = byId[q]; ch.push(z.callFrame.functionName + '@' + z.callFrame.lineNumber + ':' + z.callFrame.columnNumber); q = par[q]; } const key = ch.join(' < '); cat[key] = (cat[key] || 0) + (tds[i] || 0) / 1000; }
    prof = Object.entries(self).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => [k, Math.round(v)]).concat(Object.entries(cat).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => ['CATENA ' + k, Math.round(v)])); } let tutte = a5[1] && a5[0] === a5[1] ? 5 : null;
  for (let s = 6; s <= DUR && tutte == null; s++) { await sleep(1000); const a = await pronte(); if (a[1] && a[0] === a[1]) tutte = Math.round((await p.evaluate(() => performance.now()) - tW) / 1000); }
  const r = await p.evaluate(([tM, tW]) => { const att = x => x[0] >= tM && x[0] < tW && (x[2] === 'matchday' || x[2] === 'formations'), ing = x => x[0] >= tW && x[0] < tW + 20000; const mx = (v, f) => Math.max(0, ...v.filter(f).map(x => x[1]));
    const att534 = window.__BT502.filter(att).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t, d, f]) => { const dentro = window.__MC534.filter(([a, m]) => a + m > t - d && a < t); return { t: t - tM, d, f, teste: Math.round(dentro.reduce((s, x) => s + x[1], 0)), n: dentro.length, max: Math.max(0, ...dentro.map(x => x[1])) }; });
    const mc = window.__MC534.filter(([a]) => a >= tM && a < tW); const R534 = (window.__CPM_RESP534 || []); let cat = [], c0 = null, cf = 0, cs = 0;
    for (const [a, d] of mc) { if (c0 != null && a - cf <= 2 && !R534.some(r => r > cf - 1 && r <= a + 1.5)) { cf = a + d; cs += d; } else { if (c0 != null) cat.push([Math.round(cf - c0), Math.round(cs)]); c0 = a; cf = a + d; cs = d; } } if (c0 != null) cat.push([Math.round(cf - c0), Math.round(cs)]);
    const cl = cat.map(x => x[0]).sort((a, b) => a - b), q = f => cl.length ? cl[Math.min(cl.length - 1, Math.floor(f * cl.length))] : null;
    const catene534 = { n: cl.length, max: q(1), p95: q(0.95), p50: q(0.5), msTeste: Math.round(mc.reduce((s, x) => s + x[1], 0)), oltre250: +(cat.filter(x => x[0] > 250).reduce((s, x) => s + x[1], 0) / Math.max(1, mc.reduce((s, x) => s + x[1], 0))).toFixed(3) };
    return { catene534, res534: window.__CPM_RES534 || null, att534, mcMaxAttesa: Math.max(0, ...window.__MC534.filter(([a]) => a >= tM && a < tW).map(x => x[1])), battitoAttesa: mx(window.__BT502, att), battitoIngresso: mx(window.__BT502, ing), lungoAttesa: mx(window.__LT502, att), lungoIngresso: mx(window.__LT502, ing), nLunghiAttesa: window.__LT502.filter(att).length,
      peggioriAttesa: window.__BT502.filter(att).sort((a, b) => b[1] - a[1]).slice(0, 4), peggioriIngresso: window.__BT502.filter(ing).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => [x[0] - Math.round(tW), x[1]]), lunghiIngresso: window.__LT502.filter(ing).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => [x[0] - Math.round(tW), x[1]]), pre: window.__CPM_PRE502 || null, lettura: window.__CPM_LETTURA502 || null, cottura: window.__CPM_COTTURA496 || null, disco: window.__CPM_DISCO502S || null, errDisco: window.__CPM_ERR502 || null, err470: window.__CPM_ERR470 || null, t502: (window.__CPM_T502 || []).slice(0, 90), tW }; }, [tM, tW]);
  await p.close();
  return { strisce: strisce534(PRF), prof, tM: Math.round(tM), tGioca: Math.round(t0), braccio: rosso ? 'rosso' : 'verde', giro, cpu: CPU, attesaS: ATT, sPrepartita: Math.round((tW - tM) / 1000), pronte0: a0.join('/'), pronte5: a5.join('/'), sTutte: tutte, preAllIngresso: preW, ...r, err };
}
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const out = [];
for (const br of BR) { const rosso = br === 'rosso'; const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, serviceWorkers: 'block' }); await installCdnRoutes(ctx);
  await ctx.addInitScript(([o, rosso, disco, nopre, no534, k534]) => { window.__CPM_GLB = true; window.__CPM_RESP534 = []; window.__CPM_PRESENT = 1; window.__CPM_TOD = 'night'; if (rosso) window.__CPM_NO_G502 = 1; if (nopre) window.__CPM_NO_PRE502 = 1; if (no534) window.__CPM_NO_G534 = 1; if (k534) window.__CPM_K534 = k534; if (disco) window.__CPM_DISCO502 = 1; localStorage.setItem('cpm-v3', JSON.stringify(o)); localStorage.setItem('cpm-intro-seen', '1'); }, [SAVE, rosso, DISCO && !rosso, process.env.CPM_NOPRE === '1', process.env.CPM_NO534 === '1', process.env.CPM_K534 ? JSON.parse(process.env.CPM_K534) : null]);
  for (let g = 1; g <= (+process.env.CPM_GIRI || (DISCO && !rosso ? 2 : 1)); g++) { const x = await partita(ctx, port, rosso, g); out.push(x); console.log(JSON.stringify(x)); }
  await ctx.close(); }
await b.close(); srv.close();
fs.mkdirSync('out/g534', { recursive: true }); fs.writeFileSync(`out/g534/misura-cpu${CPU}-att${ATT}${DISCO ? '-disco' : ''}${process.env.CPM_NOPRE === '1' ? '-nopre' : ''}${process.env.CPM_NO534 === '1' ? '-no534' : ''}${process.env.CPM_TAG || ''}.json`, JSON.stringify(out, null, 1));
for (const x of out) console.log(`${x.braccio} giro ${x.giro} cpu x${CPU} attesa ${x.attesaS}s (prepartita reale ${x.sPrepartita}s): pronte a 0 s ${x.pronte0} · a 5 s ${x.pronte5} · tutte a ${x.sTutte ?? '>' + DUR} s · battito max attesa ${x.battitoAttesa} ms ingresso ${x.battitoIngresso} ms · compito lungo max attesa ${x.lungoAttesa} ms ingresso ${x.lungoIngresso} ms · pre ${JSON.stringify(x.pre)} · lettura ${JSON.stringify(x.lettura)} · disco ${JSON.stringify(x.disco)}${x.errDisco ? ' ERR ' + x.errDisco.slice(0, 200) : ''}${x.err470 ? ' ERR470 ' + String(x.err470).slice(0, 200) : ''}${x.err && x.err.length ? ' pageerror ' + x.err.join(' | ') : ''}`);
