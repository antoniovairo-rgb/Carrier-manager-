// [giro 582, PO-758] Misura in scena degli interventi difensivi dell'eroe, CORPI ACCESI (GLB), teatro acceso. Per ogni azione difensiva
// scelta (famiglie defGesto lunge · press · call · slide), esito ok e fallito: la clip del gesto montata (__CPM_VAR23 per gesto) e, a ogni
// 60 ms, dal testimone __CPM_SCIV381 le righe dell'EROE mentre suona una clip di contrasto (tackle/slide-tackle/mx-soccer-tackle*/x582):
// distanza piede-pallone (ossa foot/ball piu' vicine) e quota del pallone. Esporta misura582(braccio, {casi}).
import { startServer, launchBrowser, installCdnRoutes, openMatch } from './lib/harness.mjs';
import { INIT, esegui, sleep } from './lib/dribbling-226.mjs';
export async function misura582(braccio, { perFam = 2, esiti = ['success', 'fail'], piede = 'R' } = {}) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const apri = async () => { for (let i = 0; i < 3; i++) { try {
    const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
    page._errs = []; page.on('pageerror', e => page._errs.push(String(e.message).slice(0, 140)));
    await page.addInitScript(INIT); await page.addInitScript(([r, p]) => { if (r === 'rosso') window.__CPM_NO_G582 = 1; window.__CPM_FORCE_PIEDE31 = p; }, [braccio, piede]);
    await openMatch(page, port); await page.waitForFunction(() => window.__CPM_GLB_READY === true, null, { timeout: 60000 }).catch(() => {});
    page._glb = await page.evaluate(() => window.__CPM_GLB_READY === true); await sleep(600); return page; } catch (e) { await sleep(2000); } } throw new Error('pagina non aperta'); };
  let page = await apri();
  const cat = await page.evaluate(() => { const out = {}; SITUATIONS.forEach((s, gi) => { if (s.type !== 'def') return; (s.actions || []).forEach((a, k) => { const g = a.defGesto || 'press'; (out[g] = out[g] || []).push({ gi, k, lbl: a.label }); }); }); return { out, tot: SITUATIONS.length, tab: ['lunge', 'press', 'call', 'slide'].map(v => [v, (window.__CPM_GESTI && (window.__CPM_GESTI('tackle', v) || {}).clip) || null]) }; });
  const casi = []; for (const fam of ['lunge', 'press', 'call', 'slide']) { const L = cat.out[fam] || []; const passo = Math.max(1, Math.floor(L.length / perFam)); for (let i = 0; i < perFam && i * passo < L.length; i++) for (const o of esiti) casi.push({ fam, ...L[i * passo], out: o }); }
  const res = []; let usate = 0;
  for (const c of casi) {
    if (usate >= 3) { await page.close().catch(() => {}); page = await apri(); usate = 0; } usate++;
    await page.evaluate(() => { window.__CPM_VAR23 = {}; window.__CPM_S582 = []; clearInterval(window.__CPM_I582); window.__CPM_I582 = setInterval(() => { try { const r = window.__CPM_SCIV381 && window.__CPM_SCIV381(); if (r && r.corpi) r.corpi.forEach(x => { if (x.eroe) window.__CPM_S582.push({ clip: x.clip, t: x.t, w: x.w, pp: x.piedePalla, py: x.pallaY, corpo: x.corpo, fase: r.fase }); }); } catch (e) {} }, 60); });
    let r; try { r = await esegui(page, { gi: c.gi, k: c.k, out: c.out }, { totale: cat.tot, SCENA_S: 5 }); } catch (e) { r = { errore: String(e.message || e).slice(0, 120) }; }
    const w = await page.evaluate(() => { clearInterval(window.__CPM_I582); const V = window.__CPM_VAR23 || {}; const g = {}; for (const k of ['tackle', 'standTackle', 'kick', 'allungo', 'pressing', 'chiamata', 'contrasto']) if (V[k]) g[k] = V[k]; return { g, s: (window.__CPM_S582 || []).slice(), lbl: (window.__CPM_OUTCOME || {}).actionLabel || null }; }).catch(() => ({ g: {}, s: [] }));
    const sc = w.s.filter(x => x.w >= 0.5); const pp = sc.map(x => x.pp).filter(x => x != null);
    const riga = { ...c, glb: page._glb, gesti: w.g, righe: sc.length, clipSuonate: [...new Set(sc.map(x => x.clip))], ppMin: pp.length ? +Math.min(...pp).toFixed(2) : null, errs: page._errs.slice(0, 2), errore: r && r.errore || r && r.nonGiud || null };
    console.log(`  ${c.fam.padEnd(5)} gi${c.gi} k${c.k} ${c.out.padEnd(7)} «${(c.lbl || '').slice(0, 34)}» gesti=${JSON.stringify(w.g)} contrasto-eroe: ${sc.length} righe ${riga.clipSuonate.join(',')} piede-pallone min ${riga.ppMin ?? '—'}${riga.errore ? ' ERR ' + riga.errore : ''}`);
    res.push(riga);
  }
  const standTackle = await page.evaluate(() => { return window.__CPM_G582S ? window.__CPM_G582S() : null; }).catch(() => null);
  await page.close().catch(() => {}); await b.close(); srv.close();
  return { standTackle, tab: cat.tab, conteggi: Object.fromEntries(Object.entries(cat.out).map(([k, v]) => [k, v.length])), casi: res };
}
if (process.argv[1] && process.argv[1].endsWith('misura-582.mjs')) {
  const r = await misura582(process.env.CPM_BRACCIO || 'verde', { perFam: +(process.env.CPM_PERFAM || 2) });
  console.log('TABELLA ' + JSON.stringify(r.tab) + ' AZIONI ' + JSON.stringify(r.conteggi)); process.exit(0);
}
