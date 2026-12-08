/* [giro 780 PO-987] Sonda: memoria per pagina del banco e chi cade quando le pagine spariscono («Target closed»).
   Apre N partite (openMatch vero) nello stesso browser, le TIENE aperte e ogni 2 s campiona da /proc: RSS di ogni processo del
   browser (renderer / gpu / browser) e MemAvailable; registra gli eventi `crash`/`close` di ogni pagina e `disconnected` del browser.
   Uso: CPM_CHROME=/opt/pw-browsers/chromium node misura-780.mjs [pagine=3] [secondi_di_tenuta=20]
   Riga finale: «M780 {json}». */
import fs from 'node:fs';
import { launchBrowser, startServer, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
import { memoriaProcessi780, memDisponibileMB780, pidBrowser780 } from './lib/memoria-780.mjs';

const N = +process.argv[2] || 3;
const TIENI = (+process.argv[3] || 20) * 1000;
const srv = await startServer(); const port = srv.address().port;
const br = await launchBrowser();
const eventi = []; const t0 = Date.now(); const ms = () => Date.now() - t0;
br.on('disconnected', () => eventi.push({ t: ms(), ev: 'browser-disconnected' }));
const pidBrowser = pidBrowser780()[0];
const campioni = [];
let fermo = false;
const ciclo = (async () => { while (!fermo) { const m = memoriaProcessi780(pidBrowser); campioni.push({ t: ms(), disp: memDisponibileMB780(), ...m }); await sleep(2000); } })();
const pagine = []; const aperture = [];
for (let i = 0; i < N; i++) {
  const page = await br.newPage({ viewport: { width: 412, height: 915 } });
  page.on('crash', () => eventi.push({ t: ms(), ev: 'crash', pagina: i }));
  page.on('close', () => eventi.push({ t: ms(), ev: 'close', pagina: i }));
  await installCdnRoutes(page);
  const ta = ms();
  try { await openMatch(page, port, {}); aperture.push({ i, ok: true, ms: ms() - ta }); pagine.push(page); }
  catch (e) { aperture.push({ i, ok: false, ms: ms() - ta, err: String(e.message).split('\n')[0].slice(0, 140) }); }
}
await sleep(TIENI);
fermo = true; await ciclo;
const picco = campioni.reduce((a, c) => (c.totaleMB > a.totaleMB ? c : a), { totaleMB: 0 });
const out = { N, aperture, eventi, campioni: campioni.length, picco: { t: picco.t, totaleMB: picco.totaleMB, renderer: picco.renderer, gpuMB: picco.gpuMB, browserMB: picco.browserMB, disp: picco.disp }, dispMin: Math.min(...campioni.map(c => c.disp)) };
if (process.env.M780_TUTTI) out.serie = campioni;
console.log('M780 ' + JSON.stringify(out));
await br.close().catch(() => {}); srv.close();
process.exit(0);
