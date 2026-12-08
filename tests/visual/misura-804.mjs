#!/usr/bin/env node
/* [giro 804 · PO-1050] SONDA: quando il motore decide la deviazione del tiro (giro 796), dove sta nel 3D il difensore che la deve mostrare?
   Partite vere di carriera (corpi accesi, 2x, pilota seedato), fino a CPM_FERMA (20'). Stampa per ogni tiro deviato dal motore:
   decisione (__CPM_DEV796), cosa sa il 3D all'armo (__CPM_ARM796: eroe, bersaglio, corpo del difensore, posizione logica), esito del 3D
   (__CPM_DEV628) e il testimone __CPM_VIS804 (distanza difensore-pallone quando il pallone passa sul punto della deviazione).
   Uso: CPM_NOMI="Collaudo Salienti,Tobia Ferrante" CPM_FERMA=20 node misura-804.mjs · CPM_ROSSO=1 arma __CPM_NO_G804. */
import { apriCarriera166, apriPrompt166, gioca166 } from './lib/partita-166.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const NOMI = (process.env.CPM_NOMI || 'Collaudo Salienti').split(',');
const FERMA = +(process.env.CPM_FERMA || 20);
async function una(nome, k) {
  const init = { __CPM_ARM796: [], __CPM_DEV628: [], __CPM_VIS804: [], __CPM_MOT804: [], __CPM_REC: 1 };
  if (process.env.CPM_ROSSO === '1') init.__CPM_NO_G804 = true;
  if (process.env.CPM_PRESENT === '1') { init.__CPM_PRESENT = 1; init.__CPM_CINE = 1; }/* come nel gioco vero: teatro d'apertura e precedenza della scena (7.461) */
  if (process.env.CPM_LARGO) init.__CPM_DEV804_LARGO = +process.env.CPM_LARGO;
  const A = await apriCarriera166({ init, nome, vel: '2', glb: true, reseed: 1000 + 77 * k });
  let o = { nome };
  try {
    await apriPrompt166(A.page);
    const camp = []; let vivo = true; const ii = +(process.env.CPM_II || 12);
    (async () => { while (vivo) { const x = await A.page.evaluate((ii) => { try { const c = window.__CPM_PHASE ? window.__CPM_PHASE() : null; if (!c || c === 'playing') return null; return { ph: c, p: window.__CPM_PLPOS ? window.__CPM_PLPOS(ii) : null, h: window.__CPM_PLPOS ? null : null }; } catch (e) { return null; } }, ii).catch(() => null); if (x) camp.push(x); await new Promise(r => setTimeout(r, 200)); } })();
    const r = await gioca166(A.page, 'intera', { seme: 7300, tetto: 900000, fermaAlMinuto: FERMA });
    vivo = false; o.camp = camp.map(c => c.ph + ' L' + (c.p ? c.p.lx + '/' + c.p.ly + ' M' + c.p.mx + '/' + c.p.my + ' T' + c.p.tx + '/' + c.p.ty : '-'));
    o.minMax = r.minMax; o.scene = r.scene;
    o.dev = await A.page.evaluate(() => (window.__CPM_DEV796 || []).filter(x => x.dev));
    o.tiri = await A.page.evaluate(() => (window.__CPM_DEV796 || []).filter(x => !x.ignorata3d).length);
    o.arm = await A.page.evaluate(() => (window.__CPM_ARM796 || []).filter(x => x.ii != null));
    o.v628 = await A.page.evaluate(() => (window.__CPM_DEV628 || []).filter(x => x.t === 'shot' || x.mot796 != null).slice(0, 20));
    o.mot = await A.page.evaluate(() => window.__CPM_MOT804 || []);
    o.vis = await A.page.evaluate(() => window.__CPM_VIS804 || []);
  } catch (e) { o.err = String(e.message).slice(0, 200); }
  o.errs = A.errs.slice(0, 3); await A.b.close(); A.srv.close(); return o;
}
const R = await Promise.all(NOMI.map((n, k) => una(n.trim(), k)));
for (const o of R) { if (!process.env.CPM_CAMP) delete o.camp; console.log(JSON.stringify(o, null, 0)); }
