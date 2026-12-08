#!/usr/bin/env node
/* [giro 804 · PO-1050] FOTO prima/dopo: CPM_NOME (default «Aldo Conti», deviazione del motore al 70', provocata con __CPM_DEV804_LARGO=3), corpi accesi,
   banco come il gioco (__CPM_PRESENT + __CPM_CINE). Durante il tiro dell'eroe nella scena del 20' fotografa a raffica e tiene il fotogramma
   col pallone piu' vicino al difensore scelto dal motore. Braccio «prima» = __CPM_NO_G804. Uscita: out/foto-804/{prima,dopo}.png */
import fs from 'node:fs';
import { apriCarriera166, apriPrompt166, gioca166 } from './lib/partita-166.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
fs.mkdirSync('out/foto-804', { recursive: true });
const NOME = process.env.CPM_NOME || 'Aldo Conti', FERMA = +(process.env.CPM_FERMA || 72);
async function braccio(rosso) {
  const init = { __CPM_PRESENT: 1, __CPM_CINE: 1, __CPM_DEV804_LARGO: 3, __CPM_VIS804: [], __CPM_REC: 1 };
  if (rosso) init.__CPM_NO_G804 = true;
  const A = await apriCarriera166({ init, nome: NOME, vel: '2', glb: true, reseed: 1000, vp: { width: 412, height: 915 } });
  await apriPrompt166(A.page);
  let best = null, vivo = true; const nome = rosso ? 'prima' : 'dopo';
  (async () => { while (vivo) { try {
    const s = await A.page.evaluate(() => { const v = (window.__CPM_VIS804 || []).slice(-1)[0]; if (!v || !window.__CPM_PLPOS || !window.__CPM_WS) return null;
      const p = window.__CPM_PLPOS(v.ii), w = window.__CPM_WS(); return p && w ? { d: Math.hypot(p.mx - w.rx, (p.my - w.ry) * 0.68), vista: v.vista, ph: window.__CPM_PHASE && window.__CPM_PHASE() } : null; });
    if (s && s.ph === 'hl_result' && (!best || s.d < best.d) && !(best && best.vista)) { const buf = await A.page.screenshot(); best = { d: s.d, vista: s.vista, buf }; }
  } catch (e) {} await new Promise(r => setTimeout(r, 60)); } })();
  await gioca166(A.page, 'intera', { seme: 7300, tetto: 600000, fermaAlMinuto: FERMA }); vivo = false; await new Promise(r => setTimeout(r, 300));
  const vis = await A.page.evaluate(() => window.__CPM_VIS804 || []);
  if (best) fs.writeFileSync(`out/foto-804/${nome}.png`, best.buf);
  await A.b.close(); A.srv.close();
  console.log(nome, 'distanza pallone-difensore nella foto', best ? best.d.toFixed(2) : '-', 'testimone', JSON.stringify(vis));
}
await Promise.all([braccio(true), braccio(false)]);
