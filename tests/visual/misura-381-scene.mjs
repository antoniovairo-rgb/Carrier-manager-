#!/usr/bin/env node
/* SONDA giro 381 (PO-663) — stampa. Scene forzate col pilota del banco, corpi GLB accesi, teatro acceso. A ogni fotogramma delle fasi
   hl_* il testimone __CPM_SCIV381 (src/12) da' per chi suona `tackle`/`slide-tackle`: punto piu' basso del CORPO INTERO sul prato,
   suola, distanza piede-pallone. Uso: node misura-381-scene.mjs  CPM_FLAG=__CPM_NO_G381A  CPM_SCENE=...  CPM_ESITO=fail|success */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from './lib/harness.mjs';
/* [giro 690] finestre in tempo di scena (secondi del gioco) e tetti di parete (solo per non appendersi) */
const PARETE690 = !!process.env.CPM_PARETE690, PRE_S = +(process.env.CPM_PRE_S || 0.9), POST_S = +(process.env.CPM_POST_S || 3.0), TETTO_PRE = 30000, TETTO_POST = 90000;
export async function scene381(b, port, { flags = '', scene = null, esiti = ['success', 'fail'], nome = 'Scivola381', tetto = 0, piano = null } = {}) {
  /* [giro 682 PO-879] `piano` = [[scena, esito, clip], ...]: ogni giro impone all'intervento `tackle` l'esecuzione `clip` (hook di sonda
     __CPM_VAR23_FORZA, src/12 _scegliGesto23), cosi' l'eroe scivola con ognuna delle sue clip; clip null = sorteggio del gioco. */
  /* [giro 679 PO-794] il gioco legge l'esito forzato solo come `=== 'success'` (src/15): 'ok' valeva FALLITO, quindi le scene «ok»
     erano esiti falliti ripetuti. 'ok' resta accettato e tradotto (come misura-598, giro 619). */
  esiti = esiti.map(e => e === 'ok' ? 'success' : e);
  const ctx = await b.newContext({ viewport: { width: 1062, height: 549 } }); const page = await ctx.newPage(); await installCdnRoutes(page); if (+process.env.CPM_CPU > 1) { const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: +process.env.CPM_CPU }); }/* [giro 690] solo collaudo: macchina lenta simulata (come misura-381-fila, giro 612) */
  const errori = []; page.on('pageerror', e => errori.push(String(e.message).slice(0, 160)));
  await page.addInitScript((fl) => { window.__CPM_GLB = true; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; (fl || '').split(',').filter(Boolean).forEach(f => { window[f] = 1; }); }, flags);
  await openMatch(page, port, { name: nome });
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  const glb = await page.evaluate(() => !!window.__CPM_GLB && (window.__CPM_MXCLIP | 0) > 0);
  /* scene: difensive (l'eroe scivola) + d'attacco (scivola l'avversario sull'esito fallito) */
  const cand = scene || await page.evaluate(() => { const out = { def: [], att: [] }; try { SITUATIONS.forEach((s, i) => { if (s && s.type === 'def') out.def.push(i); else if (s && /dribbl|conduz|slalom/i.test(String(s.text || s.title || ''))) out.att.push(i); }); } catch (e) {} return out.def.slice(0, 8).concat(out.att.slice(0, 4)); });
  await page.evaluate(() => { const R = window.__CPM_R381 = { fr: 0, righe: [] }; const L = () => { try { const s = window.__CPM_SCIV381 && window.__CPM_SCIV381();
      if (s && s.corpi && !window.__CPM_FROZEN && String(s.fase || '').indexOf('hl_') === 0) { R.fr++; for (const c of s.corpi) if (R.righe.length < 40000) R.righe.push([s.sk, c.i, c.eroe ? 1 : 0, c.clip, c.t, c.w, c.corpo, c.suola, c.piedePalla, c.pallaY, c.ry]); }
    } catch (e) { R.err = String(e); } if (window.__CPM_R381 === R) requestAnimationFrame(L); }; requestAnimationFrame(L); });
  const giri = [], diag = [];
  const giri0 = piano || cand.flatMap(gi => esiti.map(es => [gi, es, null]));
  for (const [gi, es0, clip] of giri0) { const es = es0 === 'ok' ? 'success' : es0;
    await page.evaluate((c) => { window.__CPM_VAR23_FORZA = c ? { tackle: c } : null; }, clip || null);
    const n0 = await page.evaluate(() => window.__CPM_R381.righe.length);
    await page.evaluate(() => { window.__CPM_FROZEN = false; });
    /* [giro 690 PO-801] ATTESE IN TEMPO DI SCENA (regole 3 e 4 dei «Controlli instabili»). Prima: 0,9 + 1,5 s di parete prima della
       scelta e 9 s di parete dopo. Misurato (diag, sul banco): in quelle finestre la scena vive 0,7-0,95 s prima e 2,7-3,15 s dopo; con la
       CPU rallentata x4 (macchina del treno simulata) solo 0,55-0,6 e 1,75-2,1 s: le scivolate partite tardi non arrivavano a meta' clip e
       sul treno la parte S contava 1-4 righe (servono 12). Ora si aspetta che la scena viva PRE_S e POST_S secondi (__CPM_SCENET, contatore
       del tempo di scena del gioco, solo collaudo), con un tetto di parete che serve solo a non appendersi: se scade, il giro lo dice
       («tetto») e chi giudica conta le righe che ci sono. CPM_PARETE690=1 = attese di parete di prima. */
    const sc = () => page.evaluate(() => +(window.__CPM_SCENET || 0)); const s0 = await sc(); const w0 = Date.now(); let uscita = 'tetto';
    if (PARETE690) { await forceSituation(page, gi, { settle: 900, choose: true }); await sleep(1500); }
    else { await forceSituation(page, gi, { settle: 300, choose: true }); while (Date.now() - w0 < TETTO_PRE && (await sc()) - s0 < PRE_S) await sleep(150); }
    const s1 = await sc(); const w1 = Date.now();
    await page.evaluate((e) => { window.__CPM_FORCE_OUTCOME = e; window.__CPM_RESOLVE(0); }, es);
    const t0 = Date.now(); while (Date.now() - t0 < (PARETE690 ? 9000 : TETTO_POST)) { await sleep(300); const ph = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()); const ds = (await sc()) - s1;
      if (ph !== 'hl_result' && (PARETE690 ? Date.now() - t0 > 1500 : ds > 0.5)) { uscita = ph; break; } if (!PARETE690 && ds >= POST_S) { uscita = 'scena'; break; } }
    const s2 = await sc(); diag.push({ gi, es, clip, preScena: +(s1 - s0).toFixed(2), preParete: w1 - w0, postScena: +(s2 - s1).toFixed(2), postParete: Date.now() - t0, uscita });
    const n1 = await page.evaluate(() => window.__CPM_R381.righe.length); giri.push(`gi${gi}/${es}${clip ? '/' + clip : ''}:${n1 - n0}${!PARETE690 && diag[diag.length - 1].uscita === 'tetto' ? '(tetto di parete)' : ''}`);
    if (tetto && n1 >= tetto) break;
  }
  const R = await page.evaluate(() => ({ fr: window.__CPM_R381.fr, righe: window.__CPM_R381.righe, err: window.__CPM_R381.err || null, t381: window.__CPM_T381 || null }));
  await ctx.close(); return { glb, errori, giri, cand, diag, ...R };
}
const med = a => { const s = [...a].sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : null; };
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : null; };
export function riassumi381(R) {
  const mid = R.righe.filter(r => (r[3] === 'tackle' || r[3] === 'slide-tackle') && r[4] >= 0.3 && r[4] <= 0.7 && r[5] >= 0.8 && r[6] != null);/* meta' clip, peso pieno: il corpo e' steso */
  const per = {}; for (const r of R.righe) { if (r[3] !== 'tackle' && r[3] !== 'slide-tackle') continue; const k = r[0] + ':' + r[1]; const p = per[k] || (per[k] = { pp: [], eroe: r[2], clip: r[3] }); if (r[8] != null && r[5] >= 0.5) p.pp.push(r[8]); }
  const contatti = Object.values(per).filter(p => p.pp.length).map(p => Math.min(...p.pp));
  return { righe: R.righe.length, mid: mid.length, corpi: Object.keys(per).length, corpoMed: med(mid.map(r => r[6])), corpoP90: pct(mid.map(r => r[6]), 0.9), corpoMax: mid.length ? Math.max(...mid.map(r => r[6])) : null,
    suolaMed: med(mid.map(r => r[7])), contattoMed: med(contatti), contattoMin: contatti.length ? Math.min(...contatti) : null, contatti: contatti.length, eroe: mid.filter(r => r[2]).length, altri: mid.filter(r => !r[2]).length };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const sc = process.env.CPM_SCENE ? process.env.CPM_SCENE.split(',').map(Number) : null;
  const R = await scene381(b, port, { flags: process.env.CPM_FLAG || '', scene: sc, esiti: (process.env.CPM_ESITO || 'success,fail').split(',') });
  console.log('primo errore', R.errori[0] || '-');
  console.log('candidate', JSON.stringify(R.cand), '\ngiri', R.giri.join(' '), '\nerrori', R.errori.length, R.err || '', 'glb', R.glb);
  console.log(JSON.stringify(riassumi381(R)));
  const pc = {}; for (const r of R.righe) pc[r[3] + (r[2] ? '(eroe)' : '')] = (pc[r[3] + (r[2] ? '(eroe)' : '')] || 0) + 1; console.log('per clip', JSON.stringify(pc));
  console.log('T381', JSON.stringify(R.t381));
  for (const d of R.diag) console.log('diag', JSON.stringify(d));
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
}
