#!/usr/bin/env node
/* SONDA FOTO giro 763 (PO-876, copia di foto-670): sul fallo il sorteggio VERO della scivolata (nessuna clip imposta).
   Origine: giro 670 (PO-838): scena 150 RIUSCITA (fallo cercato, win_freekick), corpi accesi, teatro acceso, clip della scivolata
   imposta (CPM_CLIP, default mx-soccer-tackle-3), nei due bracci (prima = rosso __CPM_NO_G670 · dopo = verde), tempo di scena 1/60 (__CPM_DT60). Fotografa la pagina a
   ogni fotogramma della scivolata del fallo, dall'aggancio della clip fino a 0,3 s di caduta dell'eroe, e scrive per ogni foto il tempo
   della clip, la quota dei due piedi del difensore (testimone fyL/fyR) e la distanza piede-gambe. Il foglio dei provini (montage) va in
   CPM_OUT. Nessun nome vero in scena: nome di prova «Foto670». */
import { startServer, launchBrowser, installCdnRoutes, openMatch, forceSituation, sleep } from './lib/harness.mjs';
import fs from 'fs';
import { execFileSync } from 'child_process';
const DIST = +(process.env.CPM_DIST || 5) /* gancio di banco __CPM_D670: difensore a 5 u all'armo, come in tocco-670 */, CLIP = process.env.CPM_CLIP || 'mx-soccer-tackle-3', OUT = process.env.CPM_OUT || '/tmp/foto763';
fs.mkdirSync(OUT, { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
for (const braccio of ['rosso', 'verde']) {
  const ctx = await b.newContext({ viewport: { width: 1062, height: 549 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  await page.addInitScript(([r, c, d]) => { window.__CPM_GLB = true; window.__CPM_TOD = 'day'; window.__CPM_PRESENT = 1; window.__CPM_CINE = 1; window.__CPM_G631 = []; if (r) window.__CPM_NO_G763 = 1; }, [braccio === 'rosso', CLIP, DIST]);
  await openMatch(page, port, { name: 'Fallo763a' });
  await page.waitForFunction(() => (window.__CPM_MXCLIP | 0) > 0, null, { timeout: 90000 }).catch(() => {});
  await forceSituation(page, 150, { settle: 900, choose: true }); await sleep(1500);
  const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: +(process.env.CPM_LENTO || 1) }); /* rallentatore: piu' fotogrammi fotografati per tempo di scena (ogni fotogramma resta tappato a 0,05 s di scena) */
  await page.evaluate(() => { window.__CPM_DT60 = 1; window.__CPM_FORCE_OUTCOME = 'success'; window.__CPM_RESOLVE(0); }); /* __CPM_DT60: 1/60 s di scena per fotogramma (al posto di 0,05): piu' fotogrammi da fotografare */
  const foto = []; const t0 = Date.now(); let fine = false;
  while (Date.now() - t0 < 60000 && !fine && foto.length < 40) {
    const s = await page.evaluate(() => { try { const s = window.__CPM_SCIV381(); const c = (s.corpi || []).find(c => !c.eroe && !c.gk && c.src === 'fallo' && c.w >= 0.5); return c ? { clip: c.clip, cad: s.cad8, t: c.t, pg: c.piedeGambe, L: c.fyL, R: c.fyR, tocco: (window.__CPM_G631 || []).filter(x => !x.caduta).map(x => x.t)[0], fy: (window.__CPM_G631 || []).filter(x => !x.caduta).map(x => x.fy)[0] } : null; } catch (e) { return null; } });
    if (s && s.pg != null) { const f = `${OUT}/${braccio}-${String(foto.length).padStart(2, '0')}.png`; fs.writeFileSync(f, await page.screenshot({ clip: { x: 170, y: 170, width: 420, height: 300 } })); foto.push({ f, ...s }); if (s.cad > 0.3) fine = true; }
    await sleep(10);
  }
  for (const x of foto) console.log(braccio, `${x.clip} ${x.t} · piedi ${x.L}/${x.R} u · piede-gambe ${x.pg} · caduta ${x.cad} · tocco ${x.tocco ?? '—'}`);
  if (foto.length) { const args = []; for (const x of foto) args.push('-label', `clip ${(+x.t).toFixed(2)} piedi ${x.L}/${x.R} gambe ${(+x.pg).toFixed(2)}${x.cad > 0 ? ' CADE' : ''}${x.tocco != null ? ' T' : ''}`, x.f);
    execFileSync('montage', [...args, '-tile', '5x', '-geometry', '420x300+3+3', '-pointsize', '13', '-title', `${braccio === 'rosso' ? 'PRIMA (rosso __CPM_NO_G763)' : 'DOPO'} · fallo gi150 · clip ${(foto[0] || {}).clip} · tocco ${(foto.find(x => x.tocco != null) || {}).tocco ?? '—'} s col piede a ${(foto.find(x => x.fy != null) || {}).fy ?? '—'} u da terra (T = tocco avvenuto)`, `${OUT}/${braccio === 'rosso' ? 'prima' : 'dopo'}.jpg`]); }
  await ctx.close();
}
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(0), 200);
