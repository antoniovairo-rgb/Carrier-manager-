// [giro 585] fotogrammi del tunnel in partita (gi98, corpi accesi, PC 1280x720): una foto per fotogramma del tratto «feint» con il
// pallone vicino al difensore, camera ravvicinata dal banco (__CPM_CINE + quadro del gioco). Uso: node foto-585.mjs <cartella> [rosso]
import fs from 'node:fs'; import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, openMatch } from './lib/harness.mjs';
import { INIT, esegui, sleep } from './lib/dribbling-226.mjs';
const OUT = path.resolve(process.argv[2] || 'out/foto-585'); fs.mkdirSync(OUT, { recursive: true }); const rosso = process.argv[3] === 'rosso';
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const page = await b.newPage({ viewport: { width: 1280, height: 720 } }); await installCdnRoutes(page);
await page.addInitScript(INIT); await page.addInitScript(r => { window.__CPM_REC585 = 1; if (r) window.__CPM_NO_G585 = 1; }, rosso);
await openMatch(page, port); await page.waitForFunction(() => window.__CPM_GLB_READY === true, null, { timeout: 60000 }).catch(() => {}); await sleep(600);
const gi = await page.evaluate(() => SITUATIONS.findIndex(s => /Tunnel in area|Dribbling stretto in area/.test(s.text)));
/* fermo-immagine: quando il testimone del tunnel arriva al punto chiesto la scena si ferma (__CPM_FROZEN), si fotografa e si riparte */
const PUNTI = (process.env.PUNTI || 'feint:0.1,feint:0.3,feint:0.45,feint:0.6,feint:0.85,raccolta:0.5').split(',').map(x => x.split(':'));
await page.evaluate(P => { window.__FT585 = P.slice(); window.__FT585ok = 0; clearInterval(window.__FTi585); window.__FTi585 = setInterval(() => { const W = window.__CPM_TUN585 || []; const f = W[W.length - 1]; const t = window.__FT585[0];
  if (!f || !t || window.__CPM_FROZEN) return; if (f.tag === t[0] && f.p >= +t[1]) { window.__CPM_FROZEN = true; window.__FT585ok = 1; } }, 5); }, PUNTI);
const foto = (async () => { let n = 0; const t0 = Date.now(); while (n < PUNTI.length && Date.now() - t0 < 90000) {
  const ok = await page.evaluate(() => window.__FT585ok === 1).catch(() => false); if (!ok) { await sleep(30); continue; }
  await sleep(400); const cv = await page.$('canvas'); const w = await page.evaluate(() => { const W = window.__CPM_TUN585 || []; return W[W.length - 1]; });
  await (cv || page).screenshot({ path: path.join(OUT, `tunnel-${String(n).padStart(2, '0')}-${PUNTI[n][0]}-${w ? w.p : 'x'}.png`) });
  n++; await page.evaluate(() => { window.__FT585.shift(); window.__FT585ok = 0; window.__CPM_FROZEN = false; }); } return n; })();
const r = await esegui(page, { gi, k: 0, out: 'success' }, { totale: 191 });
r.foto = await foto;
const W = await page.evaluate(() => window.__CPM_TUN585 || []);
fs.writeFileSync(path.join(OUT, 'testimone.json'), JSON.stringify({ gi, testo: r.testo, W }, null, 1));
console.log('foto', r.foto, 'campioni', W.length, r.testo);
await b.close(); srv.close();
