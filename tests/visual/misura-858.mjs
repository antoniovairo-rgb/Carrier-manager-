#!/usr/bin/env node
/* [giro 858 · PO-975 pezzo 2] SONDA (non guardiano): (A) pelle dei visi dello spogliatoio a scena ferma, ripetuta, con chi e' chino;
   (B) la clip `walk` sul corpo CGTrader: durata e passo (spostamento dei piedi rispetto al bacino) per tarare la camminata al tunnel.
   Uso: node misura-858.mjs [A|B] · CPM_RIP=n ripetizioni della pelle · CPM_RESA=r,g,b (solo taratura, come spogliatoio-854) */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes, sleep } = await import('./lib/harness.mjs');
const COSA = process.argv[2] || 'AB', RIP = +(process.env.CPM_RIP || 2), T_FERMO = +(process.env.CPM_T || 6);
const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: 412, height: 915 } })).newPage(); await installCdnRoutes(page);
page.on('pageerror', e => console.error('pageerror', e.message));
await page.addInitScript((f) => { window.__F858 = f; window.__CPM_GLB = true; localStorage.setItem('cpm-intro-seen', '1'); }, !!process.env.CPM_FOTO858);
await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => typeof window.__CPM_APRI854 === 'function', null, { timeout: 90000 });
const lab = ([r, g, bb]) => { const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; const R = f(r), G = f(g), B = f(bb);
  let x = (R * .4124 + G * .3576 + B * .1805) / .95047, y = R * .2126 + G * .7152 + B * .0722, z = (R * .0193 + G * .1192 + B * .9505) / 1.08883; const t = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116; x = t(x); y = t(y); z = t(z); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
const dE = (a, c) => { const A = lab(a), C = lab(c); return +Math.hypot(A[0] - C[0], A[1] - C[1], A[2] - C[2]).toFixed(1); };
if (COSA.includes('A')) {
  const CLUB = { id: 'parm', n: 'FC Parmense', a: 'PAR', p: 62, c: '#1d4ed8', c2: '#f8fafc', nat: '🇮🇹', lg: 'Lega A' };
  const COMP = [['Luca Ferri', 1], ['Marco Bassi', 2], ['Davide Conti', 4], ['Paolo Greco', 5], ['Andrea Riva', 3], ['Simone Leone', 8], ['Matteo Sala', 6], ['Nicola Testa', 7], ['Fabio Neri', 11], ['Enrico Villa', 10]].map(([name, num]) => ({ name, num }));
  if (process.env.CPM_SWAP) { const [a, b] = process.env.CPM_SWAP.split(',').map(Number); const x = COMP[a]; COMP[a] = COMP[b]; COMP[b] = x; }/* solo prova: scambia due posti */
  const PROPS = { club: CLUB, avatarId: 2, heroNum: 9, heroName: 'Giro Prova', compagni: COMP, mister: { name: 'Mister Valli', style: 'Pressing' }, tipo: 'derby' };
  if (process.env.CPM_RESA) await page.evaluate(r => { window.__CPM_RESA240 = r; }, process.env.CPM_RESA.split(',').map(Number));
  for (let k = 0; k < RIP; k++) {
    await page.evaluate(([p, t]) => { window.__CPM_APRI854(p); window.__CPM_FERMA854 = t; }, [PROPS, T_FERMO]);
    await page.waitForFunction(t => window.__CPM_G854 && window.__CPM_G854.pronta && window.__CPM_G854.tScena >= t, T_FERMO, { timeout: 90000 }); await sleep(2500);
    await page.evaluate(() => { window.__CPM_G240W = { chiedi: true, scena: 'spogliatoio', esiti: [], rif532: !!window.__F858, dettagli: true, foto532: [], fotoMax532: 8 }; });
    await page.waitForFunction(() => { const W = window.__CPM_G240W; return W && (W.esiti.length > 0 || W.errore); }, null, { timeout: 60000 });
    const L = await page.evaluate(async () => { const E = window.__CPM_G240W.esiti[0], D = window.__CPM_G854_DBG, out = [];
      const chini = new Set((D ? D.uomini : []).filter(u => u.chino).map(u => u.o.nome));
      for (const c of E.corpi) { if (!c.nome || !c.reso) continue; const fg = c.tipo ? window.__CPM_FIG240(c.nome, c.tipo, c.salto || 0) : window.__CPM_FIG240(c.nome); if (!fg) continue;
        const viso = await new Promise(res => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
          const x0 = Math.floor(cv.width * .40), y0 = Math.floor(cv.height * .36), w = Math.floor(cv.width * .60) - x0, h = Math.floor(cv.height * .50) - y0, d = g.getImageData(x0, y0, w, h).data;
          const med = k => { const a = []; for (let i = k; i < d.length; i += 4) a.push(d[i]); a.sort((x, y) => x - y); return a[a.length >> 1]; }; res([med(0), med(1), med(2)]); }; im.onerror = () => res(null); im.src = fg.file; });
        out.push({ nome: c.nome, ruolo: c.ruolo, chino: chini.has(c.nome), px: c.px, capelli: c.capelli, reso: c.reso, viso, tinti: c.tinti, mats: (c.mats||[]).filter(m=>m.u||/002|Hair|testa/i.test(m.n+m.b)).map(m=>[m.n,m.b,m.u,m.col,m.em,m.lin].join('/')).join(' ; ') }); }
      window.__CPM_FERMA854 = null; window.__FOTO858 = window.__CPM_G240W.foto532; return out; });
    if (process.env.CPM_FOTO858) { const F = await page.evaluate(() => window.__FOTO858 || []); fs.mkdirSync('/tmp/s858', { recursive: true }); F.forEach((f, i) => fs.writeFileSync(`/tmp/s858/${k}-${i}-${(f.nome||'x').replace(/ /g,'_')}.png`, Buffer.from(f.resa.split(',')[1], 'base64'))); }
    console.log(`giro ${k}: ` + L.map(c => `${c.nome}${c.chino ? '(chino)' : ''}/${c.ruolo} dE ${dE(c.viso, c.reso)} reso ${c.reso} fig ${c.viso} px ${c.px}` + (process.env.CPM_DETT ? ` tinti ${c.tinti} capelli ${c.capelli} :: ${c.mats}` : '')).join('\n   '));
  }
}
if (COSA.includes('B')) {
  const r = await page.evaluate(async () => {
    const T = THREE, pkg = await loadGLB('./assets/cgtrader-review-lod1-kit-adapter.glb');
    const av = corpoCG23(pkg, { shirt: '#c00', shorts: '#fff', socks: '#c00', altezza: 1.8 }); const sc = new T.Scene(); sc.add(av);
    const B = {}; av.traverse(o => { if (o.isBone) B[o.name] = o; }); const mx = new T.AnimationMixer(av), v = new T.Vector3();
    const out = { clip: {} };
    for (const nome of ['walk', 'idle', 'jog']) { const c = (pkg.animations || []).find(x => x.name === nome); if (!c) continue; const a = mx.clipAction(c); mx.stopAllAction(); a.reset(); a.play();
      const S = []; for (let i = 0; i <= 48; i++) { a.time = c.duration * i / 48; mx.update(0); av.updateMatrixWorld(true); const p = B.pelvis.getWorldPosition(new T.Vector3()), l = B.foot_l.getWorldPosition(new T.Vector3()), rr = B.foot_r.getWorldPosition(new T.Vector3());
        S.push({ t: +a.time.toFixed(3), pz: +p.z.toFixed(3), px: +p.x.toFixed(3), lz: +(l.z - p.z).toFixed(3), rz: +(rr.z - p.z).toFixed(3), ly: +l.y.toFixed(3), ry: +rr.y.toFixed(3) }); }
      /* passo: il piede d'appoggio (il piu' basso) scorre all'indietro rispetto al bacino: velocita' = media di -d(z rel)/dt sul piede basso */
      let sp = 0, n = 0; for (let i = 1; i < S.length; i++) { const a0 = S[i - 1], a1 = S[i]; const basso = a1.ly < a1.ry ? 'lz' : 'rz'; const d = -(a1[basso] - a0[basso]) / (a1.t - a0.t); if (isFinite(d)) { sp += d; n++; } }
      out.clip[nome] = { dur: +c.duration.toFixed(3), velPiede: +(sp / n).toFixed(3), escursioneZ: +(Math.max(...S.map(s => s.lz)) - Math.min(...S.map(s => s.lz))).toFixed(3), bacinoDz: +(S[S.length - 1].pz - S[0].pz).toFixed(3) }; }
    return out; });
  console.log(JSON.stringify(r));
}
await browser.close(); srv.close();
