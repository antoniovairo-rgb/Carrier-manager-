#!/usr/bin/env node
/* [giro 926 PO-1034] PARTITE VERE (strumento e braccio B del guardiano punizione-926): partite di carriera dal salvataggio
   fixtures/save-190-s12-ovr93.json SENZA premio «piaz» (la punizione dal limite la batte il punizionista della Rosa, un compagno),
   autoplay seedato, corpi spenti, __CPM_REC. Registra per partita: le punizioni dirette del compagno viste dal live (__CPM_PUN926M,
   aperta si/no e perche'), i racconti della scena in pagina (data-cpm=visione204) e il testimone 3D __CPM_PUN926 (pallone e corpi).
   Uso: CPM_NOMI=a,b (oppure a:seme,b:seme) [CPM_PAR=2] [CPM_ROSSO=1] [CPM_SPEED=2] [CPM_OUT=file.json] node partite-926.mjs. Esce sempre 0. */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const NOMI = (process.env.CPM_NOMI || 'p926-0,p926-1').split(','), PAR = Math.max(1, +(process.env.CPM_PAR || 2));
const ROSSO = !!process.env.CPM_ROSSO, SPEED = process.env.CPM_SPEED || '2', CAP = +(process.env.CPM_CAP || 480000);
export async function partite926(nomi = NOMI, { rosso = ROSSO, par = PAR } = {}) {
  const srv = await startServer(); const url = `http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`; const b = await launchBrowser();
  async function partita(voce, idx) {
    const [nome, semeS] = String(voce).split(':'); const seme = semeS ? +semeS : idx + 1;/* «nome:seme»: la stessa partita anche fuori dall'elenco completo */
    const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
    const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
    const sv = JSON.parse(JSON.stringify(save)); const pl = sv.player || sv; pl.name = pl.name + ' ' + nome;
    if (pl.premiPatto227) { delete pl.premiPatto227.piaz; }
    await page.addInitScript(([s, sp, r]) => { window.__CPM_GLB = false; window.__CPM_REC = true; window.__CPM_PRESENT = 1; if (r) window.__CPM_NO_G926 = 1;
      localStorage.setItem('cpm-match-speed', sp); localStorage.setItem('cpm-v3', JSON.stringify(s)); }, [sv, SPEED, rosso]);
    const t0 = Date.now();
    try {
      await page.goto(url, { waitUntil: 'load', timeout: 90000 });
      await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
      try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
      await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 30000 }); await sleep(1500);
      try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
      await page.evaluate(() => window.__CPM_CAREER.playMatch());
      await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 60000 }).catch(() => {});
      await page.evaluate((s) => window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(true, { seed: s, policy: 'seeded', tickMs: 150 }), seme);
    } catch (e) { await ctx.close(); return { nome, err: 'apertura: ' + String(e.message).slice(0, 120) }; }
    let ph = ''; const vis = []; const visti = new Set();
    while (Date.now() - t0 < CAP) {
      const s = await page.evaluate(() => { const V = document.querySelector('[data-cpm="visione204"]'); return { ph: window.__CPM_PHASE && window.__CPM_PHASE(), vis: V ? V.innerText.replace(/\s+/g, ' ') : null }; }).catch(() => ({}));
      ph = s.ph || ph; if (s.vis) { const k = s.vis; if (!visti.has(k)) { visti.add(k); vis.push({ txt: k, ph: s.ph }); } }
      if (ph === 'ended' || ph === 'ceremony') break; await sleep(300);
    }
    const R = await page.evaluate(() => ({ m: window.__CPM_PUN926M || [], w: (window.__CPM_PUN926 || []).map(w => ({ key: w.key, esito: w.esito, u: w.u, fd: w.fd, spot: w.spot, ball: w.ball, muro: (w.muro || []).filter(Boolean).map(q => [q.x, q.z]), km: w.km ? [w.km.x, w.km.z] : null })),
      pun: (() => { try { return window.__CPM_MOTORE_OBJ()._cfg.eroe.pun || null; } catch (e) { return null; } })() })).catch(e => ({ err: String(e.message) }));
    await ctx.close();
    return { nome, fine: ph, s: Math.round((Date.now() - t0) / 1000), errs: errs.length, errTxt: errs.slice(0, 3), vis, ...R };
  }
  const res = []; let next = 0;
  async function lav() { while (next < nomi.length) { const i = next++; const r = await partita(nomi[i], i); res.push(r);
    console.log(`[${res.length}/${nomi.length}] ${r.nome} fine=${r.fine} ${r.s}s errs=${r.errs} punizionista=${JSON.stringify(r.pun)} punizioni del compagno=${(r.m || []).map(q => `${q.min}' ${q.nome} ${q.esito} ${q.aperta ? 'aperta' : 'NO(' + q.perche + ')'}`).join(', ') || '-'} racconti=${(r.vis || []).map(v => v.txt).join(' | ') || '-'}`); } }
  await Promise.all(Array.from({ length: par }, lav));
  await b.close(); srv.close();
  return res;
}
if (process.argv[1] && process.argv[1].endsWith('partite-926.mjs')) { const res = await partite926(); if (process.env.CPM_OUT) fs.writeFileSync(process.env.CPM_OUT, JSON.stringify(res, null, 1)); }
