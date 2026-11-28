#!/usr/bin/env node
/* [giro 454 · PO-693] FOTO per il PO (non guardiano): figurina | davanti | di lato | tre quarti da dietro | da dietro, PRIMA (= resa del 445,
   rosso window.__CPM_NO_G454) e DOPO, notte e giorno, all'ingresso in campo, GLB acceso (fotoViste del 445). Piu' un PRIMO PIANO IN PARTITA
   VERA (fase playing raggiunta coi tasti del gioco, foto414) di Noah Marshall e Keith Carr, dopo. Nessun taglio forzato: ogni corpo ha il
   taglio della SUA figurina (Declan Russell compreso: «corti lisci», nel 445 gli era stato dato lo chignon dal banco), tranne Gary Howard,
   Oscar Hayes e Rupert Hammond che ricevono taglio, colore e attaccatura delle figurine 200, 704 e 29 del manifest (window.__CPM_FIG445,
   solo ?cpmtest=1) perche' nel salvataggio non ci sono lunghi raccolti e c'e' un solo stempiato senza baffi.
   Uscita out/g454/foto; tools/foto-454.py le monta in docs/collaudo-po/454-*.png. CPM_TODS · CPM_BRACCI · CPM_NOMI */
import { startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { foto414 } from './misura-414.mjs';
import { apriEPronti } from './misura-432.mjs';
import { conFig } from './capelli-445.mjs';
import { fotoViste } from './foto-445.mjs';
import { FIG454G } from './somiglianza-454.mjs';
import fs from 'node:fs';
export const NOMI454 = ['Noah Marshall', 'Keith Carr', 'Rupert Hammond', 'Gary Howard', 'Oscar Hayes', 'Declan Russell', 'Sebastian Maxwell', 'Keith Thornton'];
const NOMI = process.env.CPM_NOMI ? process.env.CPM_NOMI.split(',') : NOMI454;
const D = 'out/g454/foto'; fs.mkdirSync(D, { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function giro(tod, braccio, flags) {
  const { ctx, p, ok } = await apriEPronti(conFig(b, FIG454G), port, flags, tod, { width: 1000, height: 640 });
  if (!ok) { console.log('ingresso non raggiunto', tod, braccio); await ctx.close(); return; }
  const it = tod === 'night' ? 'notte' : 'giorno';
  for (const n of NOMI) { const f = FIG454G[n] ? ' · capelli della figurina ' + FIG454G[n] + ' (manifest) dati dal banco' : ''; const s = n.replace(/\W+/g, '_');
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
for (const tod of (process.env.CPM_TODS || 'night,day').split(',')) await Promise.all(bracci.map(x => giro(tod, x, x === 'prima' ? ['__CPM_NO_G454'] : [])));
await b.close(); srv.close(); console.log('foto in', D);
