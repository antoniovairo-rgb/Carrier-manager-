#!/usr/bin/env node
/* [giro 461 · PO-696] FOTO per il PO (non guardiano), stesso formato del 454: figurina | davanti | di lato | tre quarti da dietro | da dietro,
   PRIMA (= resa del 454, rosso window.__CPM_NO_G461) e DOPO, notte e giorno, all'ingresso in campo, GLB acceso (fotoViste del 445). Piu' un
   PRIMO PIANO IN PARTITA VERA (fase playing raggiunta coi tasti del gioco, foto414) di Noah Marshall e Keith Carr, dopo. Corpi: gli
   stempiati con figurina propria (Noah Marshall 990, Keith Carr 822; Rupert Hammond 29, Jackson Burke 37, Connor Quinn 58 dati dal banco,
   window.__CPM_FIG445, solo ?cpmtest=1) e Sebastian Maxwell («ricci corti» della sua figurina) per il bordo basso dei ricci.
   Uscita out/g461/foto; tools/foto-461.py le monta in docs/collaudo-po/461-*.png. CPM_TODS · CPM_BRACCI · CPM_NOMI */
import { startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { foto414 } from './misura-414.mjs';
import { apriEPronti } from './misura-432.mjs';
import { conFig } from './capelli-445.mjs';
import { fotoViste } from './foto-445.mjs';
import { FIG461 } from './misura-461.mjs';
import fs from 'node:fs';
export const NOMI461 = ['Noah Marshall', 'Keith Carr', 'Rupert Hammond', 'Jackson Burke', 'Connor Quinn', 'Sebastian Maxwell'];
const NOMI = process.env.CPM_NOMI ? process.env.CPM_NOMI.split(',') : NOMI461;
const D = 'out/g461/foto'; fs.mkdirSync(D, { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function giro(tod, braccio, flags) {
  const { ctx, p, ok } = await apriEPronti(conFig(b, FIG461), port, flags, tod, { width: 1000, height: 640 });
  if (!ok) { console.log('ingresso non raggiunto', tod, braccio); await ctx.close(); return; }
  const it = tod === 'night' ? 'notte' : 'giorno';
  for (const n of NOMI) { const f = FIG461[n] ? ' · capelli della figurina ' + FIG461[n] + ' (manifest) dati dal banco' : ''; const s = n.replace(/\W+/g, '_');
    await fotoViste(p, n, `${D}/${tod}-${braccio}-${s}-viste.png`, `${braccio} · ${it}${f}`); }
  if (braccio === 'dopo') { /* primo piano in partita vera */
    const clic = (re) => p.evaluate((s) => { const bs = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null); const x = bs.find(q => new RegExp(s, 'i').test(q.textContent || '')); if (x) x.click(); return !!x; }, re).catch(() => false);
    let fase = null; for (let k = 0; k < 80; k++) { fase = await p.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null); if (fase === 'playing') break; await clic('Salta|Continua|Siamo pronti'); await sleep(700); }
    await sleep(2500); fase = await p.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
    for (const n of ['Noah Marshall', 'Keith Carr']) await foto414(p, n, `${D}/${tod}-partita-${n.replace(/\W+/g, '_')}.png`, `in partita (fase ${fase}) · ${it}`);
    console.log('partita', tod, 'fase', fase); }
  await ctx.close();
}
const bracci = (process.env.CPM_BRACCI || 'prima,dopo').split(',');
for (const tod of (process.env.CPM_TODS || 'night,day').split(',')) await Promise.all(bracci.map(x => giro(tod, x, x === 'prima' ? ['__CPM_NO_G461'] : [])));
await b.close(); srv.close(); console.log('foto in', D);
