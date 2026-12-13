/* [giro 939] «RIDISEGNARE IL CAMPO 2D MENO SPESSO» — guardiano + misura prima/dopo.
   Due bracci: VERDE (il gioco com'e': tetto ~30 disegni/s) e ROSSO (`__CPM_NO_G939`: un disegno a ogni fotogramma del browser).
   Il testimone inerte `__CPM_R939` conta i passaggi del browser (`tick`), i disegni fatti (`n`) e il tempo CPU speso (`ms`).
   Si giudica il RAPPORTO n/tick (adimensionale: headless e telefono dicono lo stesso) e il tempo CPU per secondo di parete.
   Verde: n/tick <= 0,70 · rosso: n/tick >= 0,95 · il campo si vede (tela non vuota) · zero errori di pagina.
   Uso: CPM_CHROME=/opt/pw-browsers/chromium PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers node campo2d-939.mjs */
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
const server = await startServer(); const port = server.address().port;
const ris = {};
for (const braccio of ['verde', 'rosso']) {
  const browser = await launchBrowser();
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1 });
  await installCdnRoutes(ctx);
  const page = await ctx.newPage();
  let errori = 0; page.on('pageerror', () => { errori++; });
  await page.addInitScript((rosso) => { window.__CPM_R939 = { tick: 0, n: 0, ms: 0 }; if (rosso) window.__CPM_NO_G939 = true; }, braccio === 'rosso');
  await openMatch(page, port, { skipLoadAll: true, name: 'Vairo' });
  await page.evaluate(() => { if (window.__CPM_AUTOPLAY) window.__CPM_AUTOPLAY(true, { seed: 4242, policy: 'seeded', tickMs: 300 }); }).catch(() => {});
  let fase = null;
  for (let i = 0; i < 60; i++) {
    fase = await page.evaluate(() => { try { return window.__CPM_PHASE ? window.__CPM_PHASE() : null; } catch (_e) { return null; } });
    if (fase === 'playing') break; await sleep(500);
  }
  await sleep(1500);
  const leggi = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__CPM_R939)));
  const px = await page.evaluate(() => { const c = document.querySelector('[data-cpm="campo2d"]'); if (!c) return null; const g = c.getContext('2d'); const d = g.getImageData(0, 0, c.width, c.height).data; let v = 0; for (let i = 0; i < d.length; i += 400) if (d[i] || d[i + 1] || d[i + 2]) v++; return { w: c.width, h: c.height, vivi: v }; });
  const a = await leggi(); const t0 = Date.now(); await sleep(8000); const b = await leggi(); const sec = (Date.now() - t0) / 1000;
  const tick = b.tick - a.tick, n = b.n - a.n, ms = b.ms - a.ms;
  ris[braccio] = { fase, sec, tick, n, rapporto: tick ? n / tick : null, dispS: n / sec, msS: ms / sec, msDisegno: n ? ms / n : null, px, errori };
  await browser.close();
}
await new Promise(r => server.close(r));
for (const k of ['verde', 'rosso']) { const r = ris[k]; console.log(`${k.toUpperCase()} fase ${r.fase} · ${r.sec.toFixed(1)}s · passaggi browser ${r.tick} · disegni ${r.n} (rapporto ${r.rapporto && r.rapporto.toFixed(2)}, ${r.dispS.toFixed(1)}/s) · CPU ${r.msS.toFixed(1)} ms/s (${r.msDisegno && r.msDisegno.toFixed(2)} ms a disegno) · tela vivi ${r.px && r.px.vivi} · errori ${r.errori}`); }
const V = ris.verde, R = ris.rosso; const ko = [];
if (V.fase !== 'playing' || R.fase !== 'playing') ko.push('non siamo arrivati in gioco fluido (non giudicato)');
if (!(V.tick > 60 && R.tick > 60)) ko.push('troppo pochi fotogrammi per giudicare');
if (!(V.rapporto <= 0.70)) ko.push(`verde: rapporto ${V.rapporto} > 0,70`);
if (!(R.rapporto >= 0.95)) ko.push(`rosso: rapporto ${R.rapporto} < 0,95 (la prova del rosso non morde)`);
if (!(V.px && V.px.vivi > 50)) ko.push('verde: tela vuota'); if (V.errori || R.errori) ko.push('errori di pagina');
if (ko.length) { console.log('ROSSO: ' + ko.join(' · ')); process.exit(1); }
console.log(`OK · CPU ${R.msS.toFixed(1)} → ${V.msS.toFixed(1)} ms/s (${(100 * (1 - V.msS / R.msS)).toFixed(0)}% in meno)`);
