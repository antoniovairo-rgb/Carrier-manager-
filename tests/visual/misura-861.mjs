#!/usr/bin/env node
/* [giro 861 · PO-1088] SONDA (non guardiano), dalla sonda 858: pelle dei visi dello spogliatoio, con foto dei primi piani del testimone (CPM_FOTO861=dir) e scambio di posti (CPM_SWAP=a,b). Prima della 858: (A) pelle dei visi dello spogliatoio a scena ferma, ripetuta, con chi e' chino;
   (B) la clip `walk` sul corpo CGTrader: durata e passo (spostamento dei piedi rispetto al bacino) per tarare la camminata al tunnel.
   Uso: node misura-858.mjs [A|B] · CPM_RIP=n ripetizioni della pelle · CPM_RESA=r,g,b (solo taratura, come spogliatoio-854) */
import fs from 'node:fs';
if (!process.env.CPM_CHROME && fs.existsSync('/opt/pw-browsers/chromium')) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const { startServer, launchBrowser, installCdnRoutes, sleep } = await import('./lib/harness.mjs');
const COSA = process.argv[2] || 'AB', RIP = +(process.env.CPM_RIP || 2), T_FERMO = +(process.env.CPM_T || 6);
const srv = await startServer(), port = srv.address().port, browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: process.env.CPM_SCATTO ? 2 : 1 })).newPage(); await installCdnRoutes(page);
page.on('pageerror', e => console.error('pageerror', e.message));
await page.addInitScript((f) => { if (f.no) for (const k of f.no.split(',')) window[k] = 1; f = f.foto; window.__F858 = f; window.__CPM_GLB = true; localStorage.setItem('cpm-intro-seen', '1'); }, { foto: !!process.env.CPM_FOTO861, no: process.env.CPM_NO || '' });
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
    await page.waitForFunction(t => window.__CPM_G854 && window.__CPM_G854.pronta && window.__CPM_G854.tScena >= t, T_FERMO, { timeout: 90000 }); await sleep(+(process.env.CPM_ATTESA || 2500)); if (process.env.CPM_K861) console.log("err470", await page.evaluate(() => window.__CPM_ERR470 || null));
    await page.evaluate(() => { window.__CPM_G240W = { chiedi: true, scena: 'spogliatoio', esiti: [], dettagli: true, foto: [], fotoMax: window.__F858 ? 10 : 0 }; });
    await page.waitForFunction(() => { const W = window.__CPM_G240W; return W && (W.esiti.length > 0 || W.errore); }, null, { timeout: 60000 });
    const L = await page.evaluate(async () => { const E = window.__CPM_G240W.esiti[0], D = window.__CPM_G854_DBG, out = [];
      const chini = new Set((D ? D.uomini : []).filter(u => u.chino).map(u => u.o.nome));
      for (const c of E.corpi) { if (!c.nome || !c.reso) continue; const fg = c.tipo ? window.__CPM_FIG240(c.nome, c.tipo, c.salto || 0) : window.__CPM_FIG240(c.nome); if (!fg) continue;
        const viso = await new Promise(res => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
          const x0 = Math.floor(cv.width * .40), y0 = Math.floor(cv.height * .36), w = Math.floor(cv.width * .60) - x0, h = Math.floor(cv.height * .50) - y0, d = g.getImageData(x0, y0, w, h).data;
          const med = k => { const a = []; for (let i = k; i < d.length; i += 4) a.push(d[i]); a.sort((x, y) => x - y); return a[a.length >> 1]; }; res([med(0), med(1), med(2)]); }; im.onerror = () => res(null); im.src = fg.file; });
        out.push({ nome: c.nome, ruolo: c.ruolo, chino: chini.has(c.nome), px: c.px, capelli: c.capelli, reso: c.reso, viso, tinti: c.tinti, mats: (c.mats||[]).filter(m=>m.u||/002|Hair|testa/i.test(m.n+m.b)).map(m=>[m.n,m.b,m.u,m.col,m.em,m.lin].join('/')).join(' ; ') }); }
      window.__CPM_FERMA854 = null; window.__FOTO858 = window.__CPM_G240W.foto; return out; });
    if (process.env.CPM_FOTO861) { const F = await page.evaluate(() => window.__FOTO858 || []); const D = process.env.CPM_FOTO861; fs.mkdirSync(D, { recursive: true }); F.forEach((f, i) => fs.writeFileSync(`${D}/${k}-${i}-${(L[i] && L[i].nome || 'x').replace(/ /g, '_')}.jpg`, Buffer.from(f.split(',')[1], 'base64'))); }
    if (process.env.CPM_K861) console.log(JSON.stringify(await page.evaluate(() => { const D = window.__CPM_G854_DBG; if (!D) return null; return D.uomini.map(u => { const U4 = u.av.userData.testa470, o = { nome: u.o.nome || (u.o.eroe ? 'eroe' : '?'), t470: !!(U4 && U4.pronta), pelle: U4 && U4.pelle, pe: U4 && U4.rit && U4.rit.pe, fg: u.av.userData.fig240 && u.av.userData.fig240.p, k: u.av.userData.fig240 && u.av.userData.fig240.k, K: [] };
      u.av.traverse(m => { if (!m.isMesh || !m.material) return; for (const mt of [].concat(m.material)) { const g = mt && TESTE470.fatti.get(mt); if (g && g.K) o.K.push([m.name, +g.K.x.toFixed(3), +g.K.y.toFixed(3), +g.K.z.toFixed(3), g.d532 ? [+g.d532.x.toFixed(2), +g.d532.y.toFixed(2), +g.d532.z.toFixed(2)] : null].join('/')); } }); return o; }); })));
    console.log(`giro ${k}: ` + L.map(c => `${c.nome}${c.chino ? '(chino)' : ''}/${c.ruolo} dE ${dE(c.viso, c.reso)} reso ${c.reso} fig ${c.viso} px ${c.px}` + (process.env.CPM_DETT ? ` tinti ${c.tinti} capelli ${c.capelli} :: ${c.mats}` : '')).join('\n   '));
  }
}

if (COSA.includes('I')) {/* iterazioni: con TUTTE le teste definitive pronte (in partita le prepara preparaTeste502 nelle formazioni), corregge il fattore della testa cotta (d532) faccia per faccia finche' il reso va sul viso della figurina */
  const CLUB = { id: 'parm', n: 'FC Parmense', a: 'PAR', p: 62, c: '#1d4ed8', c2: '#f8fafc', nat: '🇮🇹', lg: 'Lega A' };
  const COMP = (process.env.CPM_COMP ? process.env.CPM_COMP.split(',').map((n, i) => [n, i + 1]) : [['Luca Ferri', 1], ['Marco Bassi', 2], ['Davide Conti', 4], ['Paolo Greco', 5], ['Andrea Riva', 3], ['Simone Leone', 8], ['Matteo Sala', 6], ['Nicola Testa', 7], ['Fabio Neri', 11], ['Enrico Villa', 10]]).map(([name, num]) => ({ name, num }));
  const PROPS = { club: CLUB, avatarId: +(process.env.CPM_AVATAR || 2), heroNum: 9, heroName: 'Giro Prova', compagni: COMP, mister: { name: process.env.CPM_MISTER || 'Mister Valli', style: 'Pressing' }, tipo: 'derby' };
  await page.evaluate(([p, t]) => { window.__CPM_APRI854(p); window.__CPM_FERMA854 = t; }, [PROPS, T_FERMO]);
  await page.waitForFunction(t => window.__CPM_G854 && window.__CPM_G854.pronta && window.__CPM_G854.tScena >= t, T_FERMO, { timeout: 90000 });
  const t0 = Date.now(); await page.waitForFunction(() => { const D = window.__CPM_G854_DBG; return D && D.uomini.every(u => u.av.userData.testa470 && u.av.userData.testa470.pronta); }, null, { timeout: 240000, polling: 1000 }); console.log(`teste definitive pronte in ${((Date.now() - t0) / 1000).toFixed(0)} s`); await sleep(2000);
  const fL = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  for (let it = 0; it <= +(process.env.CPM_ITER || 4); it++) {
    await page.evaluate(f => { window.__CPM_G240W = { chiedi: true, scena: 'spogliatoio', esiti: [], raggio: +f.r, rif532: true, foto: [], fotoMax: f.f ? 10 : 0 }; }, { f: !!process.env.CPM_FOTOI, r: process.env.CPM_RAGGIO || 0.18 });/* il metodo di pelle-240: riquadro 0,18 (giro 331) e, per le teste cotte, il ritratto ridisegnato sugli stessi pixel (giro 630) */
    await page.waitForFunction(() => { const W = window.__CPM_G240W; return W && (W.esiti.length > 0 || W.errore); }, null, { timeout: 60000 });
    const L = await page.evaluate(async () => { const E = window.__CPM_G240W.esiti[0], D = window.__CPM_G854_DBG, out = []; window.__V861 = window.__V861 || {};
      for (const c of E.corpi) { if (!c.nome || !c.reso) continue; const fg = c.tipo ? window.__CPM_FIG240(c.nome, c.tipo, c.salto || 0) : window.__CPM_FIG240(c.nome); if (!fg) continue;
        const viso = window.__V861[c.nome] || (window.__V861[c.nome] = await new Promise(res => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
          const x0 = Math.floor(cv.width * .40), y0 = Math.floor(cv.height * .36), w = Math.floor(cv.width * .60) - x0, h = Math.floor(cv.height * .50) - y0, d = g.getImageData(x0, y0, w, h).data;
          const med = k => { const a = []; for (let i = k; i < d.length; i += 4) a.push(d[i]); a.sort((x, y) => x - y); return a[a.length >> 1]; }; res([med(0), med(1), med(2)]); }; im.onerror = () => res(null); im.src = fg.file; }));
        const u = D.uomini.find(x => (x.o.nome || null) === c.nome || (x.o.eroe && c.ruolo === 'eroe')); let d = null; if (u) u.av.traverse(m => { if (!m.isMesh || !m.material) return; for (const mt of [].concat(m.material)) { const g = mt && TESTE470.fatti.get(mt); if (g && g.d532) d = [g.d532.x, g.d532.y, g.d532.z]; } });
        const r630 = (c.cotta532 && c.rif532 && c.reso532) ? 1 : 0; out.push({ nome: c.nome, ruolo: c.ruolo, reso: r630 ? c.reso532 : c.reso, viso: r630 ? c.rif532 : viso, rif: r630 ? 'ritratto' : 'figurina', d, p: u && u.av.userData.fig240 && u.av.userData.fig240.p }); }
      return out; });
    if (process.env.CPM_FOTOI) { const F = await page.evaluate(() => window.__CPM_G240W.foto || []); fs.mkdirSync(process.env.CPM_FOTOI, { recursive: true }); F.forEach((f, i) => fs.writeFileSync(`${process.env.CPM_FOTOI}/${it}-${i}-${(L[i] && L[i].nome || 'x').replace(/ /g, '_')}.jpg`, Buffer.from(f.split(',')[1], 'base64'))); const R = await page.evaluate(async L => { const o = []; for (const c of L) { const fg = window.__CPM_FIG240(c.nome); o.push(fg && fg.file); } return o; }, L.filter(c => c.ruolo !== 'mister')); fs.writeFileSync(`${process.env.CPM_FOTOI}/ritratti.json`, JSON.stringify(R)); }
    console.log(`iter ${it}: ` + L.map(c => `${c.nome}/${c.ruolo} dE ${dE(c.viso, c.reso)} (${c.rif}) reso ${c.reso} fig ${c.viso} d532 ${c.d && c.d.map(v => v.toFixed(3))} p ${c.p}`).join('\n   '));
    const corr = L.map(c => ({ nome: c.nome, ruolo: c.ruolo, f: [0, 1, 2].map(k => Math.max(0.5, Math.min(2, Math.pow(fL(c.viso[k]) / Math.max(1e-3, fL(c.reso[k])), 0.8)))) }));
    await page.evaluate(C => { const D = window.__CPM_G854_DBG; for (const c of C) { const u = D.uomini.find(x => (x.o.nome || null) === c.nome || (x.o.eroe && c.ruolo === 'eroe')); if (!u) continue; u.av.traverse(m => { if (!m.isMesh || !m.material) return; for (const mt of [].concat(m.material)) { const g = mt && TESTE470.fatti.get(mt); if (g && g.d532 && !g.d532._f861) { g.d532._f861 = 1; g.d532.x *= c.f[0]; g.d532.y *= c.f[1]; g.d532.z *= c.f[2]; } } }); u.av.traverse(m => { if (!m.isMesh || !m.material) return; for (const mt of [].concat(m.material)) { const g = mt && TESTE470.fatti.get(mt); if (g && g.d532) delete g.d532._f861; } }); } }, corr);
    await sleep(1500); }
}

if (COSA.includes('N')) {/* carnagioni dei nomi di prova: per scegliere visi scuri fuori dalla rosa su cui si e' tarato */
  const nomi = (process.env.CPM_NOMI || '').split(',').filter(Boolean);
  await page.evaluate(() => voltiPronti225(15000)); console.log(JSON.stringify(await page.evaluate(N => N.map(n => { const f = window.__CPM_FIG240(n); return [n, f && f.k, f && f.p]; }), nomi)));
}

if (COSA.includes('F')) {/* foto della stanza con le teste definitive pronte, scena ferma a CPM_T secondi (CPM_SCATTO=file.jpg) */
  const CLUB = { id: 'parm', n: 'FC Parmense', a: 'PAR', p: 62, c: '#1d4ed8', c2: '#f8fafc', nat: '🇮🇹', lg: 'Lega A' };
  const COMP = (process.env.CPM_COMP ? process.env.CPM_COMP.split(',') : ['Luca Ferri', 'Marco Bassi', 'Jean Kouame', 'Ousmane Ba', 'Luis Moreno', 'Malik Johnson', 'Rafael Costa', 'Nicola Testa']).map((name, i) => ({ name, num: i + 1 }));
  await page.evaluate(([p, t]) => { window.__CPM_APRI854(p); window.__CPM_FERMA854 = t; }, [{ club: CLUB, avatarId: 2, heroNum: 9, heroName: 'Giro Prova', compagni: COMP, mister: { name: 'Mister Valli', style: 'Pressing' }, tipo: 'derby' }, T_FERMO]);
  await page.waitForFunction(t => window.__CPM_G854 && window.__CPM_G854.pronta && window.__CPM_G854.tScena >= t, T_FERMO, { timeout: 90000 });
  await page.waitForFunction(() => { const D = window.__CPM_G854_DBG; return D && D.uomini.every(u => u.av.userData.testa470 && u.av.userData.testa470.pronta); }, null, { timeout: 240000, polling: 1000 }); await sleep(3000);
  await page.screenshot({ path: process.env.CPM_SCATTO || '/tmp/scatto861.jpg', type: 'jpeg', quality: 85 }); console.log('foto', process.env.CPM_SCATTO);
}
await browser.close(); srv.close();
