#!/usr/bin/env node
/* [giro 838 PO-655] sonda della parata: foto alle tre inquadrature della regia (corpi accesi) e misure di eroe e saluti */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
process.env.CPM_CHROME ||= '/opt/pw-browsers/chromium';
const OUT = process.env.CPM_FOTO || '/tmp/s838'; const rosso = !!process.env.CPM_ROSSO;
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const club = { id: 'mer', n: 'FC Merseyside', a: 'MER', p: 90, c: '#d0121b', c2: '#ffffff', nat: '🏴', lg: 'Lega A' };
const p = await b.newPage({ viewport: { width: 412, height: 820 }, deviceScaleFactor: 1 }); await installCdnRoutes(p);
const err = []; p.on('pageerror', e => err.push(e.message));
await p.addInitScript(r => { if (r) window.__CPM_NO_G838 = 1; }, rosso);
await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForFunction(() => typeof window.__CPM_PARATA198_C === 'function', null, { timeout: 120000 });
await p.evaluate(c => { document.body.innerHTML = '<div id="parata" style="position:fixed;inset:0"></div>';
  ReactDOM.createRoot(document.getElementById('parata')).render(React.createElement(window.__CPM_PARATA198_C, { club: c, euroWin: false, avatarId: 0, heroNum: 9 })); }, club);
await p.waitForFunction(() => window.__CPM_PARATA && (window.__CPM_PARATA.cg23 || 0) >= 8 && window.__CPM_PARATA.eroe && window.__CPM_PARATA.eroe(), null, { timeout: 180000 });
const t0 = Date.now();
for (const [nome, t] of [['a-tvfront', 4000], ['b-marciapiede', 11500], ['c-tetto', 19000]]) {
  const w = t - (Date.now() - t0); if (w > 0) await sleep(w);
  await p.screenshot({ path: `${OUT}/${nome}${rosso ? '-rosso' : ''}.png` });
}
console.log(JSON.stringify({ err: err.slice(0, 3), P: await p.evaluate(() => { const P = window.__CPM_PARATA; return { men: P.men, cg23: P.cg23, clip: P.g705 && P.g705.clip }; }) }));
await b.close(); srv.close();
