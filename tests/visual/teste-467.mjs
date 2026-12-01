#!/usr/bin/env node
/* [giro 467 · PO-700] FOTO DEL PROTOTIPO «testa dalla figurina» (non e' un guardiano: e' la sonda che scatta le prove per il PO).
   Banco (tests/visual/teste-467.html): corpo CGTrader non modificato + il blocco VERO di src/16 (TESTE467-INIZIO…FINE).
   Per ogni soggetto: figurina · davanti · di lato · tre quarti da dietro · da dietro, di giorno e di notte, PRIMA (testa di main coi
   capelli del pacchetto) e DOPO (window.__CPM_TESTE467). Uso: node teste-467.mjs   · CPM_SOLO=29,3  · CPM_LOD=lod0|lod1|lod2
   CPM_FUORI=cartella (default ../../docs/collaudo-po) · CPM_LATO=px */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs'; import { PNG } from 'pngjs';
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const PELLE = JSON.parse(fs.readFileSync(new URL('../../tools/ritratti/pelle-225.json', import.meta.url)));
export const SOGGETTI = [[29, 'stempiato'], [3, 'lunghi-raccolti-baffi'], [5, 'ricci'], [9, 'rasato'], [12, 'barba-folta'], [15, 'baffi'], [773, 'mister-1'], [273, 'mister-2']];
const SOLO = process.env.CPM_SOLO ? process.env.CPM_SOLO.split(',').map(Number) : null, LOD = process.env.CPM_LOD || 'lod0', FUORI = process.env.CPM_FUORI || new URL('../../docs/collaudo-po', import.meta.url).pathname, L = +(process.env.CPM_LATO || 340);
const VISTE = [['davanti', 0, 2], ['di lato', 90, 2], ['tre quarti da dietro', 140, 8], ['da dietro', 180, 4]];
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const ctx = await b.newContext({ viewport: { width: 700, height: 700 } }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
await p.goto(`http://localhost:${port}/tests/visual/teste-467.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 });
const png = u => PNG.sync.read(Buffer.from(u.split(',')[1], 'base64'));
const out = [];
for (const [n, nome] of SOGGETTI) { if (SOLO && !SOLO.includes(n)) continue; const v = MAN.find(x => +x.id.replace(/\D/g, '') === n); const file = '../../' + v.file;
  const r = await p.evaluate(async ([n, file, pelle, lod, VISTE, L]) => { const c = await LAB.corpo(lod); LAB.mostra(lod); window.__CPM_BASE467 = '../../'; const R = { prima: {}, dopo: {} };
    const fig = await new Promise(res => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = cv.height = L; cv.getContext('2d').drawImage(im, 0, 0, L, L); res(cv.toDataURL('image/png')); }; im.src = file; });
    via467(c.av); await new Promise(r => setTimeout(r, 150));
    for (const ora of ['giorno', 'notte']) { LAB.luce(ora); R.prima[ora] = VISTE.map(([, az, el]) => LAB.scatta(lod, az, el, 1.05, L)); }
    testa467(c.av, { n, file, p: pelle }); const t0 = performance.now(); while (!(c.av.userData.testa467 && c.av.userData.testa467.pronta) && performance.now() - t0 < 15000) await new Promise(r => setTimeout(r, 50));
    R.pronta = !!(c.av.userData.testa467 && c.av.userData.testa467.pronta); R.err = window.__CPM_ERR467 || null; R.info = null;
    for (const ora of ['giorno', 'notte']) { LAB.luce(ora); R.dopo[ora] = VISTE.map(([, az, el]) => LAB.scatta(lod, az, el, 1.05, L)); } R.info = LAB.info(); R.fig = fig; return R; }, [n, file, PELLE[n] || null, LOD, VISTE, L]);
  if (!r.pronta) console.log('⚠️', n, 'testa non pronta', r.err);
  for (const ora of ['giorno', 'notte']) { const W = 20 + (L + 14) * 5, H = 2 * (L + 46) + 10, sh = new PNG({ width: W, height: H }); for (let i = 0; i < W * H; i++) { sh.data[i * 4] = 17; sh.data[i * 4 + 1] = 17; sh.data[i * 4 + 2] = 17; sh.data[i * 4 + 3] = 255; }
    ['prima', 'dopo'].forEach((br, ri) => { const y0 = 34 + ri * (L + 46); [r.fig].concat(r[br][ora]).forEach((u, ci) => { const im = png(u); PNG.bitblt(im, sh, 0, 0, Math.min(L, im.width), Math.min(L, im.height), 10 + ci * (L + 14), y0); }); });
    const dove = `${FUORI}/467-${ora}-${nome}${LOD === 'lod0' ? '' : '-' + LOD}.png`; fs.writeFileSync(dove, PNG.sync.write(sh)); out.push(dove); }
  console.log(`figurina ${n} (${v.capelli} · ${v.barba}) → ${nome} · triangoli ${r.info.tri} · chiamate ${r.info.calls}`); }
await b.close(); srv.close(); if (err.length) console.log('errori di pagina:', err.slice(0, 3)); console.log(out.length, 'fogli in', FUORI, '(riga alta = main, riga bassa = __CPM_TESTE467; colonne: figurina · davanti · lato · tre quarti da dietro · dietro)');
