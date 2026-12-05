#!/usr/bin/env node
/* SONDA giro 642 (PO-825/826) — IL TIRO DEVIATO: CHE RIPRESA E CHE CRONACA. Non giudica: stampa (la usa il guardiano angolo-642).
   Scene di tiro forzate (come misura-598), corpi GLB accesi, teatro acceso, esito chiesto. Per ogni scena: il testimone della deviazione
   (__CPM_DEV628, giro 628), le righe di cronaca entrate nel banner da quando la scena si apre (__CPM_CRO802) e, uscita la scena, il
   fermo del motore (corner / rinvio / nessuno) e chi riparte.
   Uso: node misura-642.mjs · CPM_SCENE=2,22 · CPM_ESITO=fail · CPM_FLAG=__CPM_NO_G642 */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from './lib/harness.mjs';
export async function scene642(b, port, { flags = '', scene, esiti = ['fail'], nome = 'Dev642', ripeti = 1, foto = null, basta = null, continua = '', viewport = { width: 1062, height: 549 } } = {}) {
  const ctx = await b.newContext({ viewport }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const errori = []; page.on('pageerror', e => errori.push(String(e.message).slice(0, 160)));
  await page.addInitScript((fl) => { window.__CPM_GLB = true; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_REC = true; window.__CPM_DEV628 = []; window.__CPM_DEV642_LARGO = 1; /* il tocco si provoca: in partita la deviazione e' rara */
    (fl || '').split(',').filter(Boolean).forEach(f => { window[f] = 1; }); }, flags);
  /* la partita vera parte (calcio d'inizio consumato, minuto >= 3), poi si forza la scena: la ripresa dopo la scena e' quella del gioco */
  await openMatch(page, port, { name: nome, skipLoadAll: true });
  await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing' && ((window.__CPM_STATE && window.__CPM_STATE().minute) | 0) >= 3, null, { timeout: 120000 }).catch(() => {});
  await page.evaluate(() => window.__CPM_LOAD_ALL());
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  const glb = await page.evaluate(() => !!window.__CPM_GLB && (window.__CPM_MXCLIP | 0) > 0);
  const out = [];
  fuori: for (let rr = 0; rr < ripeti; rr++) for (const gi of scene) for (const es of esiti) {
    if (basta && basta(out)) break fuori; /* il guardiano si ferma quando ha i casi che gli servono */
    await page.evaluate(() => { window.__CPM_CRO802 = []; window.__CPM_DEV628 = []; window.__CPM_FROZEN = false; window.__CPM_APRI653 = 0; });
    await forceSituation(page, gi, { settle: 900, choose: true }); await sleep(1500);
    await page.evaluate((e) => { window.__CPM_FORCE_OUTCOME = e; window.__CPM_RESOLVE(0); }, es);
    /* la scena forzata non si chiude da sola: si aspetta che il pallone abbia finito (testimone 628 «fine», o 6 s di scena) e si tocca «Continua» */
    { const t1 = Date.now(); while (Date.now() - t1 < 8000) { await sleep(200); const ok = await page.evaluate(() => { const d = (window.__CPM_DEV628 || []).find(x => !x.no); return !!(d && d.fine != null) || ((window.__CPM_DEV628 || []).length > 0 && !(window.__CPM_DEV628 || []).some(x => !x.no)); }); if (ok && Date.now() - t1 > 2500) break; } }
    await sleep(600);
    if (foto) await foto(page, gi, 'esito');
    await page.evaluate((cf) => { if ((window.__CPM_D642 || []).some(x => x.ang)) (cf || '').split(',').filter(Boolean).forEach(f => { window[f] = 1; }); /* [giro 653] ganci armati sul tocco di «Continua», solo dopo un tiro deviato e uscito (le altre scene restano come nel giro 642) */ window.__CPM_A642 = []; window.__CPM_A653 = []; window.__CPM_FORCED_MODE = false; /* la scena forzata e' un campione statico (6.78): qui la si lascia chiudere come in partita */ const b = document.querySelector('[data-cpm="continua-hl-v2"]') || document.querySelector('[data-cpm="esito"]'); if (b) b.click(); }, continua);
    const fasi = []; let ferm = [], ph = '';
    const t0 = Date.now(); while (Date.now() - t0 < 20000) { await sleep(150);
      const s = await page.evaluate(() => { const st = window.__CPM_MOTORE && window.__CPM_MOTORE(); return { ph: window.__CPM_PHASE && window.__CPM_PHASE(), f: st && st.fermo ? st.fermo.kind + ':' + st.fermo.lato : null, p: st && st.poss ? st.poss.stato + ':' + st.poss.lato : null, sc: st ? !!st.scena : null }; });
      ph = s.ph; if (fasi[fasi.length - 1] !== ph) fasi.push(ph);
      if (ph === 'playing') { const k = (s.f || '-') + '|' + s.p; if (ferm[ferm.length - 1] !== k) ferm.push(k); }
      const na = await page.evaluate(() => (window.__CPM_A642 || []).length); /* la ripresa di QUESTA scena e' scritta */
      if (ph === 'playing' && na > 0 && ferm.length >= 2) break; }
    if (foto) { await sleep(900); await foto(page, gi, 'ripresa'); }
    const R = await page.evaluate(() => ({ dev: window.__CPM_DEV628 || [], cro: (window.__CPM_CRO802 || []).map(r => r.txt), d642: window.__CPM_D642 || [], a642: window.__CPM_A642 || [], a653: window.__CPM_A653 || [] }));
    await page.evaluate(() => { window.__CPM_D642 = []; window.__CPM_A642 = []; });
    await page.evaluate(() => { window.__CPM_FROZEN = true; });
    out.push({ gi, es, fasi, ferm, ...R });
  }
  await ctx.close(); return { glb, errori, out };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const R = await scene642(b, port, { flags: process.env.CPM_FLAG || '', scene: (process.env.CPM_SCENE || '2,22,62,72,145').split(',').map(Number), esiti: (process.env.CPM_ESITO || 'fail').split(','), ripeti: +(process.env.CPM_RIP || 1) });
  console.log('corpi', R.glb, 'errori', R.errori.slice(0, 3));
  for (const o of R.out) { const d = (o.dev || []).find(x => !x.no); console.log(`gi${o.gi}/${o.es} fasi ${o.fasi.join('>')} · dev ${d ? `${d.kind} tocco ${d.fd != null}` : (o.dev[0] ? 'no:' + o.dev[0].no : '—')} · motore ${o.ferm.join(' ; ')}`); console.log('     ripresa', JSON.stringify(o.a642)); for (const t of o.cro) console.log('     ' + t.slice(0, 140)); }
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
}
