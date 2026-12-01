#!/usr/bin/env node
/* [giro 482, PO-709] SONDA «l'eroe a braccia alzate vola per tutta l'azione» (secondo tempo del dribbling).
   Percorso VERO della catena: pagina nuova, corpi GLB accesi, teatro acceso (__CPM_PRESENT + __CPM_CINE), __CPM_REVIEW (la
   catena si gioca da sola: dribbling riuscito con premio gol → «chance» → handleContinue → scena dopo_dribbling costruita dal
   motore → risolta). La sonda avvolge solo scenaSecondoTempo per mettere in testa la scelta chiesta (CPM_SCELTA, etichetta),
   perche' la revisione risolve la prima scelta da gol. Legge a ogni giro __CPM_VOLA366 (suola, testa, clip) e __CPM_GST dell'eroe.
   Uso: node misura-482.mjs [gi della scena di dribbling] · CPM_SCELTA='🌀 Punta il portiere e piazzala' · CPM_ESITO=success|fail ·
        CPM_ROSSO=1 (__CPM_NO_G482) · CPM_FOTO=<file.png> (foto durante la conclusione, dSF 2) */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
export async function misura482(b, port, { gi, scelta, esito = 'success', rosso = false, foto = null, log = false, attesa = 0 }) {
  const page = await b.newPage({ viewport: { width: 1062, height: 549 }, deviceScaleFactor: foto ? 2 : 1 }); await installCdnRoutes(page);
  const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  await page.addInitScript(([r, s]) => { window.__CPM_GLB = true; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_REC = 1; window.__CPM_REVIEW = 1; if (r) window.__CPM_NO_G482 = 1; window.__S482 = s; }, [rosso, scelta]);
  await openMatch(page, port, { name: 'Vola482' });
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  await page.evaluate(() => { const o = scenaSecondoTempo; window.__CH482 = null;
    scenaSecondoTempo = function (base, ...r) { let s = o(base, ...r); if (s && s.text && /saltato|Dribbling riuscito/.test(s.text) && Array.isArray(s.actions)) {
      const S = window.__S482; let a = s.actions.find(x => x.label === S || String(x.label).indexOf(S) === 0); if (!a) { const t = P6_SEGUITO.dopo_dribbling.find(x => { const l = typeof x.l === 'function' ? x.l({ ric: 'il compagno' }) : x.l; return l === S || l.indexOf(S) === 0; }); if (t) a = A(typeof t.l === 'function' ? t.l({ ric: 'il compagno' }) : t.l, t.st, t.b, t.rew, t.fail, t.n); }
      if (a) s = { ...s, actions: [a, ...s.actions.filter(x => x !== a && x.label !== a.label)] }; window.__CH482 = { text: s.text, acts: s.actions.map(x => x.label) }; } return s; }; });
  /* la scena d'apertura e' quella del motore (P6_LINEE «finta»): dribbling con premio «chance» (drb95) → secondo tempo */
  await page.evaluate(([i]) => { const t = P6_LINEE.find(x => x.k === 'finta'); const a = A(t.l, t.st, t.b, _rew95(t), t.fail, t.n); a.drb95 = true; SITUATIONS[i] = { ...SITUATIONS[i], actions: [a] }; }, [gi]);
  await page.evaluate(([i]) => window.__CPM_FORCE_SIT(i, true), [gi]); await sleep(1200);
  const sitTxt = await page.evaluate(([i]) => { const s = SITUATIONS[i]; const k = s.actions.findIndex(a => a.drb95); return { text: s.text, k, lbl: k >= 0 ? s.actions[k].label : null }; }, [gi]);
  if (sitTxt.k < 0) { await page.close(); return { gi, errore: 'nessuna scelta da gol', sitTxt }; }
  /* ATTESA > 0: come nel gioco vero, il risultato del dribbling resta a schermo finche' il giocatore non tocca CONTINUA (la revisione
     taglierebbe a 1,1 s): la revisione si spegne mentre il risultato si apre, si aspetta, si riaccende e si tocca il tasto vero. */
  if (attesa) await page.evaluate(() => { window.__CPM_REVIEW = 0; });
  if (process.env.CPM_TRAP) await page.evaluate(() => window.__CPM_VOLA366({ trap482: 1 }));
  await page.evaluate(([kk, e]) => { window.__CPM_FORCE_OUTCOME = e; window.__CPM_RESOLVE(kk); }, [sitTxt.k, 'success']);
  if (attesa) { await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'hl_result', null, { timeout: 30000 }).catch(() => {});
    await sleep(600); await page.evaluate(() => { window.__CPM_REVIEW = 1; }); }
  const t0 = Date.now(); const righe = []; let ch = null, sk0 = null, fotoFatta = false, toccato = !attesa, risolto = !attesa, tocco = null;
  while (Date.now() - t0 < 70000) { await sleep(200);
    const r = await page.evaluate(() => { const s = window.__CPM_VOLA366 && window.__CPM_VOLA366(); const g = window.__CPM_GST || {}; if (!s) return null; const e = s.corpi.find(c => c.eroe); if (!e) return null;
      const st = window.__CPM_STATE && window.__CPM_STATE(); return { fase: s.fase, sk: s.sk, hp: s.hp, lsk: s.lsk, su: e.su, r1: e.r[1], py: e.py, vy: e.vy, hd: e.hd && e.hd[1], g: e.g, gw: e.gw, cl: e.cl, at: g.at, aT: g.aT, ch: !!window.__CH482, cel: window.__CPM_CELN | 0, out: st && st.outcome ? (st.outcome.key || st.outcome.k || '') : '', mani: e.mani || null, hdy: e.hd && e.hd[1] }; });
    if (!r) continue; if (sk0 == null) sk0 = r.sk; r.catena = r.sk !== sk0; r.t = Date.now() - t0;
    /* [giro 503] fase e scena del testimone vengono dalle props React, quota e ossa dall'ULTIMO FOTOGRAMMA DISEGNATO: fra il commit della
       scena nuova e il primo fotogramma che la disegna (lsk, scritto dal ciclo di disegno) il campione mescola la scena nuova col corpo
       della vecchia (il pugno a 0,28 u): un fotogramma che nessuno vede. Sul runner (fotogrammi da 300+ ms, campioni ogni 200 ms) capitava
       a ogni scelta. Quel campione non e' della scena del tiro: si marca «nd» e chi giudica lo conta a parte. */
    if (r.catena && r.sk != null && String(r.fase || '').indexOf('hl_') === 0 && r.lsk != r.sk) { r.catena = false; r.nd = true; } righe.push(r);
    if (!toccato && (attesa === 'picco' ? (r.hp && r.hp[1] === 'fist' && r.hp[0] >= 0.75) : r.t >= attesa)) { tocco = { t: r.t, py: r.py, hp: r.hp }; toccato = true; await page.evaluate(() => { const bt = document.querySelector('[data-cpm="continua-hl-v2"]'); if (bt) bt.click(); else { const e = document.querySelector('[data-cpm="esito"]'); if (e) e.click(); } }); }
    if (!risolto && r.catena && (r.fase === 'hl_choose' || r.fase === 'hl_move')) { risolto = true; await sleep(800); await page.evaluate(([e]) => { window.__CPM_FORCE_OUTCOME = e; window.__CPM_RESOLVE(0); }, [esito]); }
    if (foto && !fotoFatta && r.catena && r.fase === 'hl_choose') { fotoFatta = true; await page.evaluate(() => { window.__CPM_FROZEN = true; }); await sleep(300); const cv = await page.$('canvas'); try { await (cv || page).screenshot({ path: foto, timeout: 60000 }); } catch (_e) {} await page.evaluate(() => { window.__CPM_FROZEN = false; }); }
    if (r.catena && r.fase && r.fase.indexOf('hl_') !== 0) break; }
  ch = await page.evaluate(() => window.__CH482);
  const risolte = await page.evaluate(() => { try { return (window.__CPM_TIMELINE() || []).filter(e => e && (e.type === 'ActionResolved' || e.t === 'ActionResolved' || e.ev === 'ActionResolved')).map(e => ({ label: (e.data && e.data.label) || e.label || null, variant: e.hlVariant || null, ok: e.ok, key: (e.data && e.data.key) || e.key || null })); } catch (_e) { return null; } }); if (process.env.CPM_TRAP) console.log((await page.evaluate(() => window.__TR482 || [])).join('\n'));
  await page.close();
  if (log) for (const r of righe) console.log(`${r.catena ? 'C' : 'D'} ${(r.t/1000).toFixed(1)}s ${r.fase} sk=${r.sk}/${r.lsk} hp=${r.hp} su=${r.su} mani=${r.mani} root=${r.r1} py=${r.py} vy=${r.vy} testa=${r.hd} at=${r.at}@${r.aT} g=${r.g}:${r.gw} | ${r.cl}`);
  return { gi, sitTxt, ch, righe, errs, tocco, risolte };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const gi = +(process.argv[2] || 0); const scelta = process.env.CPM_SCELTA || '🌀 Punta il portiere e piazzala';
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const R = await misura482(b, port, { gi, scelta, esito: process.env.CPM_ESITO || 'success', rosso: !!process.env.CPM_ROSSO, foto: process.env.CPM_FOTO || null, log: true, attesa: process.env.CPM_ATTESA === 'picco' ? 'picco' : +(process.env.CPM_ATTESA || 0) });
  console.log(JSON.stringify({ gi: R.gi, sit: R.sitTxt, catena: R.ch, risolte: R.risolte, errori: R.errs, errore: R.errore }));
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
}
