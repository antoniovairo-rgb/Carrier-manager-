#!/usr/bin/env node
/* [giro 564 · PO-648 «il mister quando compare nelle scene 3D sembra uno zombie»] SONDA E GUARDIANO DELLO SGUARDO DELLO STAFF.
   Corpi accesi (GLB), notte congelata, partita vera dal salvataggio save-190 col prepartita (apriIngresso526, come misura-553).
   Con la camera sul dugout di ciascun lato (la clip dello staff gira solo in quadro) legge per 8 istanti, dal testimone
   __CPM_MISTER553, lo SGUARDO (sguardo564: gradi sotto l'orizzonte della testa, rispetto alla sua posa di legame) di mister e vice
   di casa e ospiti, e dal testimone __CPM_PANCA564 la quota delle punte (metro di panchina-293) e della SUOLA disegnata di ogni corpo.
   Foto 3/4 di ogni membro dello staff in out/misura-564/.
   Giudizio (CPM_GIUDICA=1, uscita 1 se rosso):
     A  4 membri dello staff letti, almeno 3 istanti ciascuno (altrimenti «non giudicato» = rosso);
     B  verde: ogni istante con sguardo fra -6° e 10° (testa alta, non all'insu');
   Braccio rosso: CPM_ROSSO=1 arma __CPM_NO_G564 (comportamento di prima): deve vedere uno sguardo oltre 15°.
   Uso: node misura-564.mjs  (CPM_ROSSO=1 · CPM_FOTO=0 · CPM_GIUDICA=1) */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { apriIngresso526 } from './misura-526.mjs';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROSSO = !!process.env.CPM_ROSSO, GIUDICA = !!process.env.CPM_GIUDICA, FOTO = process.env.CPM_FOTO !== '0';
const TAG = process.env.CPM_TAG || (ROSSO ? 'rosso' : 'verde');
const OUT = path.join(__dirname, 'out', 'misura-564'); fs.mkdirSync(OUT, { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const rec = { braccio: TAG, staff: {}, panca: [], foto: [] }; const rossi = [];
const { ctx, p, err: errs, ok } = await apriIngresso526(b, port, ROSSO ? ['__CPM_NO_G564'] : [], 'night');
rec.ingresso = ok;
try {
  await p.waitForFunction(() => window.__CPM_BENCH293 && typeof window.__CPM_MISTER553 === 'function' && typeof window.__CPM_PANCA564 === 'function', null, { timeout: 180000 });
  await p.addStyleTag({ content: '[data-cpm="voci"],button{visibility:hidden!important}' }).catch(() => {});
  await p.evaluate(() => { window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(false); window.__CPM_FORCE_SIT && window.__CPM_FORCE_SIT(0, true); }).catch(() => {});
  await sleep(2500);
  for (const lato of ['casa', 'ospiti']) {
    const bx = await p.evaluate(l => { const m = window.__CPM_MISTER553(); const q = Array.isArray(m) && m.find(x => x.tipo === 'panchina' && x.chi && x.chi.startsWith(l)); return q && q.pos ? q.pos[0] : null; }, lato);
    if (bx == null) continue;
    await p.evaluate(x => { window.__CPM_CAM904 = { x, y: 6.5, z: -29.5, lx: x, ly: 0.8, lz: -37 }; }, bx); await sleep(4000);
    for (let i = 0; i < 8; i++) {
      const m = await p.evaluate(() => window.__CPM_MISTER553()).catch(() => null);
      (Array.isArray(m) ? m : []).filter(x => x.tipo === 'panchina' && x.chi.startsWith(lato)).forEach(x => { (rec.staff[x.chi] = rec.staff[x.chi] || { pos: x.pos, sg: [] }).sg.push(x.sguardo564); rec.staff[x.chi].pos = x.pos; });
      if (i % 2 === 1) { const pc = await p.evaluate(() => window.__CPM_PANCA564()).catch(() => null); if (Array.isArray(pc)) pc.filter(x => x.casa === (lato === 'casa')).forEach(x => rec.panca.push(x)); }
      await sleep(900);
    }
    if (FOTO) for (const [chi, s] of Object.entries(rec.staff)) { if (!chi.startsWith(lato) || !s.pos) continue; const t = s.pos;
      await p.evaluate(t => { window.__CPM_CAM904 = { x: t[0] - Math.sign(t[0]) * 0.85, y: t[1] - 0.05, z: t[2] + 1.15, lx: t[0], ly: t[1] - 0.15, lz: t[2] }; }, t); await sleep(3000);
      const n = `${TAG}-${chi.replace(/\W+/g, '_')}.png`; fs.writeFileSync(path.join(OUT, n), await p.screenshot()); rec.foto.push(n);  }
  }
} catch (e) { rec.err = String(e && e.message || e); console.log('ERRORE', rec.err); }
rec.errori = errs.slice(0, 3);
await ctx.close(); await b.close(); srv.close();
fs.writeFileSync(path.join(OUT, `${TAG}.json`), JSON.stringify(rec, null, 1));
const S = Object.entries(rec.staff);
for (const [chi, s] of S) { const v = s.sg.filter(x => x != null); console.log(`${chi.padEnd(16)} sguardo ${v.map(x => x.toFixed(1)).join(' ')}  (min ${Math.min(...v).toFixed(1)} · max ${Math.max(...v).toFixed(1)})`); }
console.log('piedi della panchina (punte = metro di panchina-293 · suola = vertice piu\' basso disegnato):');
for (const x of rec.panca) { const pm = x.punte.length ? x.punte.reduce((a, c) => a + c, 0) / x.punte.length : null; console.log(`  #${x.i} ${x.casa ? 'casa' : 'osp '} ${x.staff ? 'staff ' : x.seduto ? 'seduto' : 'in piedi'}  punte ${pm == null ? '-' : pm.toFixed(3)}  suola ${x.suola}`); }
if (S.length < 4) rossi.push(`A staff letti ${S.length}/4 (non giudicato)`);
S.forEach(([chi, s]) => { const v = s.sg.filter(x => x != null); if (v.length < 3) rossi.push(`A ${chi}: ${v.length} istanti`); else if (v.some(x => x > 10 || x < -6)) rossi.push(`B ${chi}: sguardo ${Math.min(...v).toFixed(1)}..${Math.max(...v).toFixed(1)}° fuori da [-6, 10]`); });
if (rec.errori.length) rossi.push('errori di pagina ' + rec.errori.join(' | '));
console.log(`\nmisura-564 braccio ${ROSSO ? 'ROSSO' : 'VERDE'}: ${rossi.length ? rossi.length + ' rossi' : 'nessun rosso'}`); rossi.forEach(x => console.log('  ✗ ' + x));
if (GIUDICA) {
  if (!ROSSO && rossi.length) { console.log('ESITO: ROSSO (il verde deve passare)'); process.exit(1); }
  if (ROSSO) { const max = Math.max(...S.flatMap(([, s]) => s.sg.filter(x => x != null)));
    if (!(S.length >= 4 && max > 15)) { console.log(`ESITO: ROSSO (il braccio rosso doveva vedere lo sguardo a terra > 15°: max ${max})`); process.exit(1); } }
  console.log('ESITO: VERDE');
}
