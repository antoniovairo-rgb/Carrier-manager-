#!/usr/bin/env node
/* [giro 843 · PO-1077] FOTO prima/dopo delle bandiere della parata (corpi accesi): una camera della sonda davanti a quattro bandiere
   della via, una riga per braccio (sopra: tinta unita di prima, __CPM_NO_G843; sotto: i due colori del club). Uso: node foto-parata-843.mjs <file.png> */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';
process.env.CPM_CHROME ||= '/opt/pw-browsers/chromium';
const out = process.argv[2] || 'out/foto-parata-843.png';
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const club = { id: 'mer', n: 'FC Merseyside', a: 'MER', p: 90, c: '#d0121b', c2: '#ffffff', nat: '', lg: 'Lega A' };
const righe = [];
for (const rosso of [true, false]) {
  const p = await b.newPage({ viewport: { width: 412, height: 820 } }); await installCdnRoutes(p);
  await p.addInitScript(r => { if (r) window.__CPM_NO_G843 = 1; }, rosso);
  await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForFunction(() => typeof window.__CPM_PARATA198_C === 'function', null, { timeout: 120000 });
  await p.evaluate(c => { document.body.innerHTML = '<div id="parata" style="position:fixed;inset:0"></div>';
    ReactDOM.createRoot(document.getElementById('parata')).render(React.createElement(window.__CPM_PARATA198_C, { club: c, euroWin: false, avatarId: 0, heroNum: 9 })); }, club);
  await p.waitForFunction(() => window.__CPM_PARATA && (window.__CPM_PARATA.cg23 || 0) >= 8, null, { timeout: 180000 });
  await sleep(1500);
  righe.push(await p.evaluate(() => {
    const sc = window.__CPM_PARATA.bus.parent, r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(220, 150, false);
    const fg = []; sc.traverse(o => { if (o._tela) fg.push(o); }); const v = new THREE.Vector3(), cam = new THREE.PerspectiveCamera(40, 220 / 150, 0.1, 200);
    const cv = document.createElement('canvas'); cv.width = 880; cv.height = 150; const x = cv.getContext('2d'); sc.updateMatrixWorld(true);
    for (let i = 0; i < 4; i++) { const f = fg[i * 2 + 1], t = f._tela; t.getWorldPosition(v); const s = f.position.x > 0 ? -1 : 1;
      cam.position.set(v.x + s * 3.2, v.y - 0.3, v.z + 0.9); cam.lookAt(v); r.render(sc, cam); x.drawImage(r.domElement, i * 220, 0); }
    return cv.toDataURL('image/png'); }));
  await p.close();
}
await b.close(); srv.close();
const html = `<body style="margin:0;background:#000"><img id=a src="${righe[0]}"><br><img src="${righe[1]}"></body>`;
const b2 = await launchBrowser(); const p2 = await b2.newPage({ viewport: { width: 880, height: 300 } }); await p2.setContent(html); await sleep(300);
fs.writeFileSync(out, await p2.screenshot()); await b2.close(); console.log('foto: ' + out);
