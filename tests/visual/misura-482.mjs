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
  /* [giro 503] i corpi devono essere PRONTI prima di forzare la scena: clip caricate E un corpo dell'eroe nel testimone. Prima: 90 s di
     tetto e poi avanti alla cieca — sotto carico i corpi arrivavano dopo e la scena si giocava senza eroe GLB: 0 campioni in 70 s,
     «non giudicato» (braccio rosso, pallonetto, campagna giro 503; «punta» sul banco della madre). Il tetto (300 s) serve solo a non
     appendersi: se scade la sonda lo dice. */
  const tPronti = Date.now();
  const pronti = await page.waitForFunction(() => { if ((window.__CPM_MXCLIP | 0) <= 0) return false; const s = window.__CPM_VOLA366 && window.__CPM_VOLA366(); return !!(s && s.corpi && s.corpi.some(c => c.eroe)); }, null, { timeout: 300000, polling: 500 }).then(() => true).catch(() => false);
  if (!pronti) { await page.close(); return { gi, errore: `corpi non pronti in ${Math.round((Date.now() - tPronti) / 1000)} s`, righe: [] }; }
  const msPronti = Date.now() - tPronti;
  await page.evaluate(() => { const o = scenaSecondoTempo; window.__CH482 = null;
    scenaSecondoTempo = function (base, ...r) { let s = o(base, ...r); if (s && s.text && /saltato|Dribbling riuscito/.test(s.text) && Array.isArray(s.actions)) {
      const S = window.__S482; let a = s.actions.find(x => x.label === S || String(x.label).indexOf(S) === 0); if (!a) { const t = P6_SEGUITO.dopo_dribbling.find(x => { const l = typeof x.l === 'function' ? x.l({ ric: 'il compagno' }) : x.l; return l === S || l.indexOf(S) === 0; }); if (t) a = A(typeof t.l === 'function' ? t.l({ ric: 'il compagno' }) : t.l, t.st, t.b, t.rew, t.fail, t.n); }
      if (a) s = { ...s, actions: [a, ...s.actions.filter(x => x !== a && x.label !== a.label)] }; window.__CH482 = { text: s.text, acts: s.actions.map(x => x.label) }; } return s; }; });
  /* la scena d'apertura e' quella del motore (P6_LINEE «finta»): dribbling con premio «chance» (drb95) → secondo tempo */
  await page.evaluate(([i]) => { const t = P6_LINEE.find(x => x.k === 'finta'); const a = A(t.l, t.st, t.b, _rew95(t), t.fail, t.n); a.drb95 = true; SITUATIONS[i] = { ...SITUATIONS[i], actions: [a] }; }, [gi]);
  /* [giro 503] si risolve quando la scena E' nella scelta (evento), non dopo 1.200 ms fissi: se la scena non era ancora in hl_choose il
     gioco ignorava la risoluzione e dopo 9 s di parete il timer del difensore risolveva la giocata peggiore (reazione «miss», mai il
     pugno: catena mai partita, braccio rosso «piazzato» nella catena del giro 503, traccia D:hl_result:miss). */
  await page.evaluate(([i]) => window.__CPM_FORCE_SIT(i, true), [gi]);
  const inScelta = await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'hl_choose', null, { timeout: 120000, polling: 50 }).then(() => true).catch(() => false);
  if (!inScelta) { await page.close(); return { gi, errore: 'la scena del dribbling non e\' arrivata alla scelta in 120 s', righe: [] }; }
  const sitTxt = await page.evaluate(([i]) => { const s = SITUATIONS[i]; const k = s.actions.findIndex(a => a.drb95); return { text: s.text, k, lbl: k >= 0 ? s.actions[k].label : null }; }, [gi]);
  if (sitTxt.k < 0) { await page.close(); return { gi, errore: 'nessuna scelta da gol', sitTxt }; }
  /* ATTESA > 0: come nel gioco vero, il risultato del dribbling resta a schermo finche' il giocatore non tocca CONTINUA (la revisione
     taglierebbe a 1,1 s): la revisione si spegne mentre il risultato si apre, si aspetta, si riaccende e si tocca il tasto vero. */
  if (attesa) await page.evaluate(() => { window.__CPM_REVIEW = 0; });
  if (process.env.CPM_TRAP) await page.evaluate(() => window.__CPM_VOLA366({ trap482: 1 }));
  const nRis0 = await page.evaluate(() => { try { return (window.__CPM_TIMELINE() || []).filter(e => e && (e.type === 'ActionResolved' || e.t === 'ActionResolved' || e.ev === 'ActionResolved')).length; } catch (_e) { return 0; } });
  await page.evaluate(([kk, e]) => { window.__CPM_FORCE_OUTCOME = e; window.__CPM_RESOLVE(kk); }, [sitTxt.k, 'success']);
  { const ris = await page.waitForFunction((n0) => { try { return (window.__CPM_TIMELINE() || []).filter(e => e && (e.type === 'ActionResolved' || e.t === 'ActionResolved' || e.ev === 'ActionResolved')).length > n0; } catch (_e) { return false; } }, nRis0, { timeout: 60000, polling: 50 }).then(() => true).catch(() => false);
    const ult = await page.evaluate(() => { try { const L = (window.__CPM_TIMELINE() || []).filter(e => e && (e.type === 'ActionResolved' || e.t === 'ActionResolved' || e.ev === 'ActionResolved')); const e = L[L.length - 1]; return e ? { ok: e.ok != null ? e.ok : (e.data && e.data.ok), label: (e.data && e.data.label) || e.label || null } : null; } catch (_e) { return null; } });
    if (!ris || !ult || ult.ok === false) { await page.close(); return { gi, errore: `dribbling non risolto come chiesto (${ris ? JSON.stringify(ult) : 'nessuna risoluzione in 60 s'})`, righe: [] }; } }
  /* [giro 503] il risultato del dribbling si ASPETTA (evento), tetto 300 s dichiarato: prima 30 s di parete e poi avanti comunque — sotto
     carico la revisione si riaccendeva prima del risultato e la catena non partiva (braccio rosso, 0 campioni, «la catena non ha proposto
     la scelta»). */
  if (attesa) { const okRis = await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'hl_result', null, { timeout: 300000, polling: 200 }).then(() => true).catch(() => false);
    if (!okRis) { await page.close(); return { gi, errore: 'risultato del dribbling mai arrivato in 300 s', righe: [] }; }
    await sleep(600); await page.evaluate(() => { window.__CPM_REVIEW = 1; }); }
  const t0 = Date.now(); const righe = []; let frClic = null, ch = null, sk0 = null, fotoFatta = false, toccato = !attesa, risolto = !attesa, tocco = null;
  /* [giro 503] fine della catena = EVENTO (fine dell'azione che si giudica, vedi sotto), non 70 s di parete: sotto carico la catena
     (risultato → tocco al picco → scena del tiro → scelta → gesto) ne durava di piu'. Tetto 300 s, dichiarato se scade. */
  let vuoti = 0, finita = false, cel0 = null, visto = false;
  while (Date.now() - t0 < 300000) { await sleep(200);
    const r = await page.evaluate(() => { const s = window.__CPM_VOLA366 && window.__CPM_VOLA366(); const g = window.__CPM_GST || {}; if (!s) return null; const e = s.corpi.find(c => c.eroe); if (!e) return null;
      const st = window.__CPM_STATE && window.__CPM_STATE(); return { fase: s.fase, sk: s.sk, hp: s.hp, lsk: s.lsk, su: e.su, r1: e.r[1], py: e.py, vy: e.vy, hd: e.hd && e.hd[1], g: e.g, gw: e.gw, cl: e.cl, at: g.at, aT: g.aT, ch: !!window.__CH482, cel: window.__CPM_CELN | 0, cut: !!(window.__CPM_CUTLIVE && window.__CPM_CUTLIVE()), fr: (window.__CPM3D && window.__CPM3D.renderer) ? window.__CPM3D.renderer.info.render.frame : null, out: st && st.outcome ? (st.outcome.key || st.outcome.k || '') : '', mani: e.mani || null, hdy: e.hd && e.hd[1] }; });
    if (!r) { vuoti++; continue; } if (sk0 == null) sk0 = r.sk; r.catena = r.sk !== sk0; r.t = Date.now() - t0;
    /* [giro 503] fase e scena del testimone vengono dalle props React, quota e ossa dall'ULTIMO FOTOGRAMMA DISEGNATO: fra il commit della
       scena nuova e il primo fotogramma che la disegna (lsk, scritto dal ciclo di disegno) il campione mescola la scena nuova col corpo
       della vecchia (il pugno a 0,28 u): un fotogramma che nessuno vede. Sul runner (fotogrammi da 300+ ms, campioni ogni 200 ms) capitava
       a ogni scelta. Quel campione non e' della scena del tiro: si marca «nd» e chi giudica lo conta a parte. Stessa sorte per un campione
       preso sotto lo stacco nero vivo (__CPM_CUTLIVE, il criterio del ciclo di disegno): a schermo c'e' il nero. E un campione col contatore
       dei fotogrammi del renderer fermo a quello del clic: dopo il tocco non e' stato disegnato niente (sul runner: quota «in volo»
       identica al millesimo a quella del tocco, 0,280/0,280 · 0,298/0,298). */
    if (r.catena && r.sk != null && String(r.fase || '').indexOf('hl_') === 0 && (r.lsk != r.sk || r.cut || (frClic != null && r.fr === frClic))) { r.catena = false; r.nd = true; } righe.push(r);
    if (!toccato && (attesa === 'picco' ? (r.hp && r.hp[1] === 'fist' && r.hp[0] >= 0.75) : r.t >= attesa)) { tocco = { t: r.t, py: r.py, hp: r.hp }; toccato = true;
      /* [giro 503] campione PRESO NELLO STESSO ISTANTE DEL CLIC (stessa valutazione, nessun fotogramma in mezzo): e' la finestra del runner
         (props della scena nuova, corpo ancora del fotogramma del tocco) provocata dalla sonda a ogni scelta, cosi' il filtro lsk lavora sempre */
      const r0 = await page.evaluate(() => { const bt = document.querySelector('[data-cpm="continua-hl-v2"]'); if (bt) bt.click(); else { const e = document.querySelector('[data-cpm="esito"]'); if (e) e.click(); }
        const s = window.__CPM_VOLA366 && window.__CPM_VOLA366(); const e = s && s.corpi && s.corpi.find(c => c.eroe); return e ? { fr: (window.__CPM3D && window.__CPM3D.renderer) ? window.__CPM3D.renderer.info.render.frame : null, fase: s.fase, sk: s.sk, lsk: s.lsk, py: e.py, su: e.su, hp: s.hp, cel: window.__CPM_CELN | 0, mani: e.mani || null, hdy: e.hd && e.hd[1] } : null; });
      if (r0) { frClic = r0.fr; r0.clic = true; r0.catena = r0.sk !== sk0; r0.t = Date.now() - t0; if (r0.catena && r0.sk != null && String(r0.fase || '').indexOf('hl_') === 0 && r0.lsk != r0.sk) { r0.catena = false; r0.nd = true; } righe.push(r0); } }
    if (!risolto && r.catena && (r.fase === 'hl_choose' || r.fase === 'hl_move')) { risolto = true; await sleep(800); await page.evaluate(([e]) => { window.__CPM_FORCE_OUTCOME = e; window.__CPM_RESOLVE(0); }, [esito]); }
    if (foto && !fotoFatta && r.catena && r.fase === 'hl_choose') { fotoFatta = true; await page.evaluate(() => { window.__CPM_FROZEN = true; }); await sleep(300); const cv = await page.$('canvas'); try { await (cv || page).screenshot({ path: foto, timeout: 60000 }); } catch (_e) {} await page.evaluate(() => { window.__CPM_FROZEN = false; }); }
    if (r.catena) { if (cel0 == null) cel0 = r.cel; if (r.at) visto = true;
      /* fine dell'azione = quello che il giudizio legge: fuori dagli highlight, oppure esultanza partita, oppure gesto visto e finito */
      if ((r.fase && r.fase.indexOf('hl_') !== 0) || r.cel > cel0 || r.g === 'lift' || (visto && !r.at && !r.g)) { finita = true; await sleep(1200); break; } } }
  ch = await page.evaluate(() => window.__CH482);
  const risolte = await page.evaluate(() => { try { return (window.__CPM_TIMELINE() || []).filter(e => e && (e.type === 'ActionResolved' || e.t === 'ActionResolved' || e.ev === 'ActionResolved')).map(e => ({ label: (e.data && e.data.label) || e.label || null, variant: e.hlVariant || null, ok: e.ok, key: (e.data && e.data.key) || e.key || null })); } catch (_e) { return null; } }); if (process.env.CPM_TRAP) console.log((await page.evaluate(() => window.__TR482 || [])).join('\n'));
  await page.close();
  if (log) for (const r of righe) console.log(`${r.catena ? 'C' : 'D'} ${(r.t/1000).toFixed(1)}s ${r.fase} sk=${r.sk}/${r.lsk} hp=${r.hp} su=${r.su} mani=${r.mani} root=${r.r1} py=${r.py} vy=${r.vy} testa=${r.hd} at=${r.at}@${r.aT} g=${r.g}:${r.gw} | ${r.cl}`);
  /* [giro 503] traccia compatta per i «non giudicato»: fasi viste in ordine, con la reazione dell'eroe (tipo e tempo massimo) */
  const traccia = []; for (const r of righe) { const k = `${r.catena ? 'C' : 'D'}:${r.fase}:${(r.hp && r.hp[1]) || '-'}`; const u = traccia[traccia.length - 1];
    if (u && u.k === k) { u.n++; u.hpMax = Math.max(u.hpMax, (r.hp && r.hp[0]) || 0); } else traccia.push({ k, n: 1, hpMax: (r.hp && r.hp[0]) || 0, t: r.t }); }
  return { gi, sitTxt, ch, righe, errs, tocco, risolte, msPronti, vuoti, finita, msCatena: Date.now() - t0, traccia: traccia.map(x => `${x.k}×${x.n}${x.hpMax > 0 ? '@' + x.hpMax.toFixed(2) : ''}(${(x.t / 1000).toFixed(0)}s)`).join(' ') };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const gi = +(process.argv[2] || 0); const scelta = process.env.CPM_SCELTA || '🌀 Punta il portiere e piazzala';
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const R = await misura482(b, port, { gi, scelta, esito: process.env.CPM_ESITO || 'success', rosso: !!process.env.CPM_ROSSO, foto: process.env.CPM_FOTO || null, log: true, attesa: process.env.CPM_ATTESA === 'picco' ? 'picco' : +(process.env.CPM_ATTESA || 0) });
  console.log(JSON.stringify({ gi: R.gi, sit: R.sitTxt, catena: R.ch, risolte: R.risolte, errori: R.errs, errore: R.errore }));
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
}
