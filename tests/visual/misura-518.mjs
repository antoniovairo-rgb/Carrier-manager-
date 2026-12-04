#!/usr/bin/env node
/* SONDA del giro 518 (PO-739, scene 3D del ritiro + niente scorrimento) — non e' un guardiano (il guardiano e' ritiro-518.mjs).
   Apre il racconto del ritiro coi corpi accesi e percorre TUTTE le pagine del carosello; per ogni pagina stampa:
     · la firma della scena 3D (testimone window.__CPM_R518: scena, clip per attore, oggetti) e il peso della tela (chiamate, triangoli);
     · lo scorrimento: fondo dell'ultimo elemento del racconto contro l'altezza della finestra, e la scheda (scrollHeight contro clientHeight).
   CPM_VP=412x838,375x762,360x780,375x667 · CPM_FOTO=<prefisso> scrive docs/collaudo-po/<prefisso>-<n>-<scena>.png (solo alla prima misura)
   CPM_ROSSO=1 arma __CPM_NO_G518 · CPM_FORZA=corsa,coni,... forza le scene per pagina (solo banco) · CPM_TOD=day|dusk forza l'ora (default: l'ora del seme, cioe' quella che vede il giocatore). */
import { startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { apriRitiro, attendiPronta, clicca } from './misura-489.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const DOVE = '../../docs/collaudo-po/';
const VPS = (process.env.CPM_VP || '412x838').split(',').map(s => s.split('x').map(Number));
const FOTO = process.env.CPM_FOTO || null;

/* misura dello scorrimento della pagina corrente del racconto: nessun elemento visibile fuori dalla finestra, nessuna scheda che scorre */
export const misuraScroll = (page) => page.evaluate(() => {
  const ov = [...document.querySelectorAll('div')].find(d => { const s = getComputedStyle(d); return s.position === 'fixed' && +s.zIndex === 9997; });
  if (!ov) return null;
  const H = window.innerHeight, W = window.innerWidth; let top = 1e9, bot = -1e9, dx = 0;
  ov.querySelectorAll('*').forEach(e => { if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') return; const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return;
    let p = e.parentElement, nascosto = false; while (p && p !== ov) { const cs = getComputedStyle(p); if (cs.overflowY !== 'visible' && cs.overflowY !== '') { const q = p.getBoundingClientRect(); if (r.bottom > q.bottom + 1 || r.top < q.top - 1) nascosto = true; } p = p.parentElement; }
    if (nascosto) return; top = Math.min(top, r.top); bot = Math.max(bot, r.bottom); dx = Math.max(dx, r.right - W); });
  const schede = [...ov.querySelectorAll('*')].filter(e => { const cs = getComputedStyle(e); return (cs.overflowY === 'auto' || cs.overflowY === 'scroll') && e.scrollHeight > e.clientHeight + 1; })
    .map(e => ({ sh: e.scrollHeight, ch: e.clientHeight }));
  const bott = [...ov.querySelectorAll('button')].filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return { t: (b.textContent || '').trim().slice(0, 28), top: Math.round(r.top), bot: Math.round(r.bottom), h: Math.round(r.height) }; });
  const tela = ov.querySelector('[data-cpm=ritiro489]'); const tr = tela && tela.offsetParent ? tela.getBoundingClientRect() : null;
  return { H, W, top: Math.round(top), bot: Math.round(bot), margine: Math.round(H - bot), dx: Math.round(dx), schede, docScroll: document.documentElement.scrollHeight - H, bott, tela: tr ? Math.round(tr.height) : 0 };
});
export const firma = (page) => page.evaluate(() => { const s = window.__CPM_R518; const D = window.__CPM_R481_DBG; let peso = null;
  try { const i = D.renderer.info; peso = { chiamate: i.render.calls, triangoli: i.render.triangles, geo: i.memory.geometries, tex: i.memory.textures }; } catch (e) {}
  return { r518: s ? JSON.parse(JSON.stringify(s)) : null, modo: (document.querySelector('[data-cpm=ritiro489]') || {}).getAttribute ? document.querySelector('[data-cpm=ritiro489]').getAttribute('data-modo') : null, scena518: (document.querySelector('[data-cpm=ritiro489]') || {}).getAttribute ? document.querySelector('[data-cpm=ritiro489]').getAttribute('data-scena518') : null,
    titolo: ([...document.querySelectorAll('div')].find(d => { const s = getComputedStyle(d); return s.position === 'fixed' && +s.zIndex === 9997; }) || { querySelector: () => null }).querySelector('[style*="font-weight: 900"]')?.textContent || null, peso,
    heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null }; });
/* fps della tela per ~2 s di parete (sul banco e' software: vale il confronto fra bracci, non il numero) */
export const fps = (page) => page.evaluate(() => new Promise(res => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else res(+(n / ((performance.now() - t0) / 1000)).toFixed(1)); }; requestAnimationFrame(f); }));

export async function percorri(b, port, vp, init, cb, attesa) {
  const { ctx, page, err, ok } = await apriRitiro(b, port, { __CPM_GLB: true, ...(process.env.CPM_TOD ? { __CPM_TOD: process.env.CPM_TOD } : {}), ...init }, { viewport: { width: vp[0], height: vp[1] }, deviceScaleFactor: 2 });
  const out = { ok, pagine: [], err };
  try {
    await attendiPronta(page);
    await page.waitForFunction(() => { const D = window.__CPM_R481_DBG; return D && D.uomini.length && D.uomini.every(u => { const h = u.av.userData.cpmNativeHair; return h && h.applied; }); }, null, { timeout: 60000 }).catch(() => {});
    for (let k = 0; k < 14; k++) {
      await sleep(attesa || 2600);
      /* [giro 534] il testimone __CPM_R518 si scrive ogni 12 fotogrammi (src/16): sul treno (pochi fotogrammi al secondo) dopo 2,6 s di parete
         poteva essere ancora quello della pagina PRIMA (notte del 04/12: arrivo·arrivo·tifosi·tifosi·…·foto·foto). Si aspetta che dica la scena
         che la pagina dichiara (data-scena518, o data-modo senza il giro 518) e poi una sua scrittura fresca, cosi' il repertorio delle clip
         ha almeno due letture. Tetto 40 s: se non arriva si misura lo stesso e il giudizio lo dice. */
      await page.waitForFunction(() => { const d = document.querySelector('[data-cpm=ritiro489]'); if (!d || d.style.display === 'none') return true;
        const att = d.getAttribute('data-scena518') || d.getAttribute('data-modo'); const s = window.__CPM_R518;
        if (!(s && s.scena === att)) { window.__CPM_R518_PRIMA534 = null; return false; }
        if (!window.__CPM_R518_PRIMA534) { window.__CPM_R518_PRIMA534 = s; return false; } return s !== window.__CPM_R518_PRIMA534; }, null, { timeout: 40000, polling: 100 }).catch(() => {});
      await page.evaluate(() => { window.__CPM_R518_PRIMA534 = null; });
      const pg = { n: k, scroll: await misuraScroll(page), firma: await firma(page) };
      if (cb) await cb(page, pg, k);
      out.pagine.push(pg);
      if (!(await clicca(page, '^Avanti →$'))) break;
      await sleep(400);
    }
  } finally { out.err = err; await ctx.close(); }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  for (const [i, vp] of VPS.entries()) {
    const R = await percorri(b, port, vp, { ...(process.env.CPM_ROSSO ? { __CPM_NO_G518: true } : {}), ...(process.env.CPM_FORZA ? { __CPM_R518_FORZA: process.env.CPM_FORZA.split(',') } : {}) }, async (page, pg, k) => {
      if (FOTO && i === 0) await page.screenshot({ path: `${DOVE}${FOTO}-${k + 1}-${(pg.firma.r518 && pg.firma.r518.scena) || pg.firma.modo || 'x'}.png` });
      if (process.env.CPM_FPS) pg.fps = await fps(page);
    });
    console.log(`== ${vp.join('x')} aperto ${R.ok} errori ${JSON.stringify(R.err)}`);
    for (const p of R.pagine) { const s = p.scroll || {}; const f = p.firma;
      console.log(`  ${p.n + 1}. ${String(f.titolo).padEnd(34)} scena ${f.r518 ? f.r518.scena + ' ' + f.r518.firma : (f.modo || '-')} · margine ${s.margine} (top ${s.top}) · schede ${JSON.stringify(s.schede)} · tela ${s.tela}${p.fps ? ' · fps ' + p.fps : ''} · peso ${JSON.stringify(f.peso)} heap ${f.heap}`); }
  }
  await b.close(); srv.close();
}
