#!/usr/bin/env node
/* [giro 504 · PO-715 seguito, decisione PO 01/12 «Si', alzala»] SONDA: quota della testata delle torri «perimetrali» sopra il colmo di
   cio' che le sta davanti verso il campo, in metri di scena e in frazione del quadro, in tre camere:
     gioco : la camera disegnata dal gioco (partita vera, gioco fluido, nessuna forzatura)
     tv    : la camera TV di misura del giro 497 (CAM497, dalla tribuna opposta)
     bassa : una camera bassa da bordo campo che guarda il lato lungo lontano (CAM504B), dove una torre bassa sparisce dietro il tetto
   Partita vera (openMatch), GLB acceso, ora congelata (__CPM_TOD), stadio forzato (__CPM_STADIUM_TPL_FORCE).
   Uso: node misura-504.mjs [tpl=comunale] [tod=night] [vista=tel|pc] · CPM_NO=__CPM_NO_G504 · CPM_FOTO=<prefisso senza estensione> */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } = await import('./lib/harness.mjs');
const { VISTE497, CAM497 } = await import('./misura-497.mjs');
export const CAM504B = { x: 0, y: 9, z: 30, lx: 0, ly: 12, lz: -60 };

export async function misura504(browser, port, { tpl = 'comunale', tod = 'night', vista = 'tel', NO = [], foto = null, cap = 15000 } = {}) {
  const ctx = await browser.newContext({ viewport: VISTE497[vista], deviceScaleFactor: foto ? 2 : 1 }), page = await ctx.newPage();
  await installCdnRoutes(page);
  await page.addInitScript(o => { window.__CPM_GLB = true; window.__CPM_TOD = o.tod; window.__CPM_STADIUM_TPL_FORCE = o.tpl; window.__CPM_STADIUM_CAP_FORCE = o.cap;
    for (const k of o.NO) window[k] = 1; }, { tpl, tod, cap, NO });
  const out = {};
  try {
    await openMatch(page, port, { skipLoadAll: true, name: 'Torri504' }); await sleep(800);
    await page.waitForFunction(() => !!window.__CPM_PALI69 && !!window.__CPM_FARI206 && !!window.__CPM_TORRI504, null, { timeout: 40000 });
    await sleep(2500);
    out.gioco = await page.evaluate(() => ({ ...window.__CPM_TORRI504(), fase: window.__CPM_PHASE && window.__CPM_PHASE() }));
    if (foto) await page.screenshot({ path: `${foto}-gioco.png` });
    out.tv = await page.evaluate(c => window.__CPM_TORRI504(c), CAM497);
    out.bassa = await page.evaluate(c => window.__CPM_TORRI504(c), CAM504B);
    out.luci = await page.evaluate(() => window.__CPM_LUCI504 || null);
    out.extra = await page.evaluate(c => { const t = window.__CPM_TORRI497 && window.__CPM_TORRI497(c); 
      return { costo: t && t.costo, pali: window.__CPM_PALI69 && window.__CPM_PALI69.pos, tipo: window.__CPM_PALI69 && window.__CPM_PALI69.tipo, aloni: t && t.aloni, moderne: t && t.moderne }; }, CAM497);
    if (foto) {
      await page.evaluate(c => { window.__CPM_FORCE_SIT(13, true); window.__CPM_CAM904 = c; }, CAM497); await sleep(3500);
      await page.screenshot({ path: `${foto}-tv.png` });
    }
  } catch (e) { out.errore = String(e.message || e).slice(0, 240); }
  await ctx.close();
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = Object.fromEntries(process.argv.slice(2).map(s => s.split('=')));
  const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();
  const r = await misura504(browser, port, { tpl: a.tpl || 'comunale', tod: a.tod || 'night', vista: a.vista || 'tel', NO: process.env.CPM_NO ? process.env.CPM_NO.split(',') : [], foto: process.env.CPM_FOTO || null });
  await browser.close(); srv.close();
  const breve = v => v && v.lista ? { ...v, lista: v.lista.map(q => `${q.centrale ? 'C' : 'A'}(${q.x},${q.z}) fondo ${q.fondo} colmo ${q.colmo} quota ${q.quotaM}m ${q.inQuadro ? 'Q ' + q.quotaQ : 'fuori'}`) } : v;
  console.log(JSON.stringify({ ...r, gioco: breve(r.gioco), tv: breve(r.tv), bassa: breve(r.bassa) }, null, 1));
}
