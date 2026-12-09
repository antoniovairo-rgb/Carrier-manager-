#!/usr/bin/env node
/* [giro 843 · PO-1077 «le bandiere sui pali della parata sono a tinta unita e sembrano cartelli vuoti»] GUARDIANO delle bandiere della
   parata, corpi CGTrader accesi come sul telefono (412x820). Monta ParataCompleta198 (come la Fine Stagione) e misura:
     A · tela: ogni bandiera sui pali (oggetti con `_tela`) ha una texture a DUE colori, ciascuno >= 15% dei pixel, e sono i colori
         del club (coppia843); almeno 3 disegni diversi lungo la via;
     B · schermo: nei fotogrammi in cui una bandiera e' grande almeno 28 px nel quadro, dentro la sua sagoma proiettata (60% interno)
         almeno il 18% dei pixel sta lontano (> 70 in RGB) dal colore mediano della sagoma: si vedono due colori, non un cartello;
     C · club coi due colori quasi uguali: coppia843 ne fa un secondo leggibile (scarto di luminanza >= 0,22).
   Rosso (window.__CPM_NO_G843 = tinta unita di prima): A e B devono cadere. Esce 1 se il verde non passa o il rosso non mostra il
   difetto; «non giudicato» (nessuna bandiera grande nel quadro) = rosso.
   Uso: node parata-843.mjs   (CPM_FOTO=<cartella> salva la foto della bandiera piu' grande per braccio) */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';
process.env.CPM_CHROME ||= '/opt/pw-browsers/chromium';
const S = { quota: 0.15, disegni: 3, px: 28, lontani: 0.18, dist: 70 };
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const club = { id: 'mer', n: 'FC Merseyside', a: 'MER', p: 90, c: '#d0121b', c2: '#ffffff', nat: '', lg: 'Lega A' };
async function braccio(nome, rosso) {
  const p = await b.newPage({ viewport: { width: 412, height: 820 }, deviceScaleFactor: 1 }); await installCdnRoutes(p);
  const err = []; p.on('pageerror', e => err.push(e.message.slice(0, 160)));
  await p.addInitScript(r => { if (r) window.__CPM_NO_G843 = 1; }, rosso);
  await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForFunction(() => typeof window.__CPM_PARATA198_C === 'function', null, { timeout: 120000 });
  await p.evaluate(c => { document.body.innerHTML = '<div id="parata" style="position:fixed;inset:0"></div>';
    ReactDOM.createRoot(document.getElementById('parata')).render(React.createElement(window.__CPM_PARATA198_C, { club: c, euroWin: false, avatarId: 0, heroNum: 9 })); }, club);
  const pronta = await p.waitForFunction(() => window.__CPM_PARATA && (window.__CPM_PARATA.cg23 || 0) >= 8, null, { timeout: 180000 }).then(() => true).catch(() => false);
  if (!pronta) { await p.close(); return { nome, giudicato: false, motivo: 'parata non pronta' }; }
  await sleep(1500);
  // A · tele
  const A = await p.evaluate(() => {
    const sc = window.__CPM_PARATA.bus.parent; const tele = []; sc.traverse(o => { if (o._tela) tele.push(o._tela); });
    const out = []; const dis = new Set();
    for (const t of tele) { const m = t.material.map; if (!m || !m.image) { out.push({ colori: 1, quote: [1] }); continue; }
      const cv = m.image, x = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, cnt = {};
      for (let i = 0; i < x.length; i += 4) { const k = x[i] + ',' + x[i + 1] + ',' + x[i + 2]; cnt[k] = (cnt[k] || 0) + 1; }
      const tot = x.length / 4, q = Object.values(cnt).map(v => v / tot).sort((a, b) => b - a);
      if (t.userData.d843 != null) dis.add(t.userData.d843);
      out.push({ colori: q.filter(v => v >= 0.15).length, quote: q.slice(0, 3).map(v => +v.toFixed(2)), coppia: m.userData && m.userData.c843 }); }
    return { n: tele.length, tele: out, disegni: dis.size };
  });
  // B · schermo: la scena si ridisegna DALLA SONDA con la camera della regia (stesse impostazioni del renderer della parata:
  //     quelle predefinite) e si leggono i pixel nello stesso istante della proiezione (la via scorre: una foto a parte non coincide).
  const scatta = () => p.evaluate(({ px, dist }) => {
    const P = window.__CPM_PARATA, cam = P.cam, sc = P.bus.parent, W = innerWidth, H = innerHeight, v = new THREE.Vector3();
    if (!window.__R843) { window.__R843 = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); window.__R843.setPixelRatio(1); }
    const r = window.__R843; r.setSize(W, H, false); sc.updateMatrixWorld(true); cam.updateMatrixWorld(true); r.render(sc, cam);
    let best = null; sc.traverse(o => { if (!o._tela || !o.visible) return; const t = o._tela; const pts = [];
      for (const [a, c] of [[-0.95, -0.55], [0.95, -0.55], [0.95, 0.55], [-0.95, 0.55]]) { v.set(a * 0.6, c * 0.6, 0).applyMatrix4(t.matrixWorld).project(cam); if (v.z >= 1 || v.z <= -1) return; pts.push([(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]); }
      const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]); const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
      if (Math.min(...xs) < 0 || Math.max(...xs) > W || Math.min(...ys) < 0 || Math.max(...ys) > H) return;
      if (Math.max(w, h) / 0.6 < px) return; if (!best || w * h > best.w * best.h) best = { pts, w, h }; });
    if (!best) return null;
    const gl = r.getContext(), buf = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    const pts = best.pts, dentro = (x, y) => { let s = 0; for (let i = 0; i < 4; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % 4]; s += ((x2 - x1) * (y - y1) - (y2 - y1) * (x - x1)) > 0 ? 1 : -1; } return Math.abs(s) === 4; };
    const xs = pts.map(a => a[0]), ys = pts.map(a => a[1]), pix = [];
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
      if (!dentro(x + 0.5, y + 0.5)) continue; const i = ((H - 1 - y) * W + x) * 4; pix.push([buf[i], buf[i + 1], buf[i + 2]]); }
    if (pix.length < 30) return null;
    const med = [0, 1, 2].map(c => pix.map(a => a[c]).sort((a, b) => a - b)[pix.length >> 1]);
    const lont = pix.filter(a => Math.hypot(a[0] - med[0], a[1] - med[1], a[2] - med[2]) > dist).length / pix.length;
    return { lont: +lont.toFixed(3), n: pix.length, lato: Math.round(Math.max(best.w, best.h) / 0.6), box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(Math.round), url: r.domElement.toDataURL('image/png') };
  }, { px: S.px, dist: S.dist });
  const misure = []; let foto = null;
  for (let k = 0; k < 60 && misure.length < 6; k++) {
    const q = await scatta(); if (!q) { await sleep(400); continue; }
    const { url, ...m } = q; misure.push(m); if (!foto || m.n > foto.n) foto = { n: m.n, url, box: m.box };
    await sleep(700);
  }
  if (process.env.CPM_FOTO && foto) { fs.mkdirSync(process.env.CPM_FOTO, { recursive: true }); fs.writeFileSync(`${process.env.CPM_FOTO}/parata-843-${nome}.png`, Buffer.from(foto.url.split(',')[1], 'base64')); }
  const C = await p.evaluate(() => { const L = h => { const c = new THREE.Color(h); return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; };
    if (typeof coppia843 !== 'function') return null; const [a, b2] = coppia843('#1d4ed8', '#1e40af'); return +Math.abs(L(a) - L(b2)).toFixed(3); });
  await p.close();
  return { nome, giudicato: misure.length > 0, A, misure, C, errori: err, foto: foto && foto.box.map(Math.round) };
}
const V = await braccio('verde', false), R = await braccio('rosso', true);
await b.close(); srv.close();
console.log(JSON.stringify({ verde: V, rosso: R }).slice(0, 3000));
const med = a => { const s = a.map(m => m.lont).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
const g = [];
if (V.errori && V.errori.length) g.push('verde: errori ' + V.errori.join(' | '));
if (!V.giudicato) g.push('verde: non giudicato (' + (V.motivo || 'nessuna bandiera grande nel quadro') + ')');
else {
  const due = V.A.tele.filter(t => t.colori >= 2).length;
  if (!(V.A.n >= 8 && due === V.A.n)) g.push(`verde A: tele a due colori ${due}/${V.A.n}`);
  if (!(V.A.disegni >= S.disegni)) g.push(`verde A: disegni ${V.A.disegni} (attesi >= ${S.disegni})`);
  if (!V.A.tele.every(t => t.coppia && t.coppia[0] === club.c && t.coppia[1] === club.c2)) g.push('verde A: colori non del club');
  if (!(med(V.misure) >= S.lontani)) g.push(`verde B: pixel del secondo colore a schermo mediana ${med(V.misure)} (attesi >= ${S.lontani})`);
  if (!(V.C != null && V.C >= 0.22)) g.push('verde C: coppia di colori vicini non separata ' + V.C);
}
if (!R.giudicato) g.push('rosso: non giudicato');
else { const due = R.A.tele.filter(t => t.colori >= 2).length; if (!(due === 0 && med(R.misure) < S.lontani)) g.push(`rosso: il difetto non si vede (tele a due colori ${due}, schermo ${med(R.misure)})`); }
if (g.length) { console.log('❌ parata-843'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log(`✅ parata-843 verde — ${V.A.n} bandiere a due colori del club, ${V.A.disegni} disegni, a schermo secondo colore mediana ${med(V.misure)} su ${V.misure.length} fotogrammi, coppia vicina separata ${V.C} · rosso: tinta unita, schermo ${med(R.misure)}`);
