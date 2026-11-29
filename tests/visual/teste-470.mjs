#!/usr/bin/env node
/* [giro 470 · PO-700] FOTO della testa definitiva (sonda che scatta le prove per il PO; il guardiano e' teste-470-guardiano.mjs).
   Banco (tests/visual/teste-470.html): corpo CGTrader originale + il blocco VERO di src/16 (TESTE470-INIZIO…FINE).
   Per ogni soggetto: figurina · davanti · lato · tre quarti · dietro, PRIMA (testa di main coi capelli del pacchetto) e DOPO (__CPM_TESTE470).
   Uso: node teste-470.mjs  · CPM_SOLO=29,3 · CPM_LOD=lod0|lod1|lod2 · CPM_ORE=giorno,notte · CPM_FUORI=cartella · CPM_LATO=px · CPM_PREF=470 */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs'; import { PNG } from 'pngjs';
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const PELLE = JSON.parse(fs.readFileSync(new URL('../../tools/ritratti/pelle-225.json', import.meta.url)));
export const SOGGETTI = [[29, 'stempiato'], [3, 'lunghi-raccolti'], [5, 'ricci'], [9, 'rasato'], [12, 'barba-folta'], [15, 'baffi'], [32, 'biondo'], [6, 'grigio-tempie'], [773, 'mister-1'], [273, 'mister-2']];
const SOLO = process.env.CPM_SOLO ? process.env.CPM_SOLO.split(',').map(Number) : null, LOD = process.env.CPM_LOD || 'lod0', FUORI = process.env.CPM_FUORI || new URL('../../docs/collaudo-po', import.meta.url).pathname, L = +(process.env.CPM_LATO || 340), ORE = (process.env.CPM_ORE || 'giorno,notte').split(','), PREF = process.env.CPM_PREF || '470', SOPRA = process.env.CPM_SOPRA || '';
const VISTE = [['davanti', 0, 2], ['di lato', 90, 2], ['tre quarti', 45, 2], ['da dietro', 180, 4]];
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const ctx = await b.newContext({ viewport: { width: 700, height: 700 } }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
/* [giro 488] CPM_LABFLAG=__CPM_NO_G488: la riga bassa e' il codice del giro 478 (serve a rifare le tavole «478» con cui confrontare) */
if (process.env.CPM_LABFLAG) await p.addInitScript(k => { window[k] = 1; }, process.env.CPM_LABFLAG);
await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 }); { const e = await p.evaluate(() => window.LAB_ERR); if (e) { console.log(e); process.exit(1); } }
const png = u => PNG.sync.read(Buffer.from(u.split(',')[1], 'base64'));
const out = []; const elenco = SOLO ? SOLO.map(n => SOGGETTI.find(s => s[0] === n) || [n, 'fig' + n]) : SOGGETTI;
for (const [n, nome] of elenco) { const v = MAN.find(x => +x.id.replace(/\D/g, '') === n); const file = '../../' + v.file;
  const r = await p.evaluate(async ([n, file, pelle, lod, VISTE, L, ORE]) => { const c = await LAB.corpo(lod); LAB.mostra(lod); const R = { prima: {}, dopo: {} };
    const fig = await new Promise(res => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = cv.height = L; cv.getContext('2d').drawImage(im, 0, 0, L, L); res(cv.toDataURL('image/png')); }; im.src = file; });
    via470(c.av); await new Promise(r => setTimeout(r, 100));
    for (const ora of ORE) { LAB.luce(ora); R.prima[ora] = VISTE.map(([, az, el]) => LAB.scatta(lod, az, el, 1.05, L)); }
    const t0 = performance.now(); testa470(c.av, { n, file, p: pelle }); while (!(c.av.userData.testa470 && c.av.userData.testa470.pronta && c.av.userData.testa470.geo) && performance.now() - t0 < 20000) await new Promise(r => setTimeout(r, 30));
    R.ms = Math.round(performance.now() - t0); R.pronta = !!(c.av.userData.testa470 && c.av.userData.testa470.pronta); R.err = window.__CPM_ERR470 || null;
    for (const ora of ORE) { LAB.luce(ora); R.dopo[ora] = VISTE.map(([, az, el]) => LAB.scatta(lod, az, el, 1.05, L)); } R.info = LAB.info(); R.fig = fig;
    if (window.__LAB_TRAMA) { const U = c.av.userData.testa470; R.trama = U.rit.cotta.cv.toDataURL('image/png'); } return R; }, [n, file, PELLE[n] || null, LOD, VISTE, L, ORE]);
  if (!r.pronta || r.err) console.log('⚠️', n, 'testa non pronta', r.err);
  for (const ora of ORE) { const W = 20 + (L + 14) * 5, H = 2 * (L + 46) + 10, sh = new PNG({ width: W, height: H }); for (let i = 0; i < W * H; i++) { sh.data[i * 4] = 17; sh.data[i * 4 + 1] = 17; sh.data[i * 4 + 2] = 17; sh.data[i * 4 + 3] = 255; }
    /* [giro 474] CPM_SOPRA=470: la riga alta e' la riga bassa della tavola del giro 470 (stesso soggetto, stesse viste), quella bassa il codice di adesso */
    const sopra = SOPRA ? (() => { try { return PNG.sync.read(fs.readFileSync(`${FUORI}/${SOPRA}-${ora}-${nome}${LOD === 'lod0' ? '' : '-' + LOD}.png`)); } catch (e) { return null; } })() : null;
    ['prima', 'dopo'].forEach((br, ri) => { const y0 = 34 + ri * (L + 46); if (ri === 0 && sopra && sopra.width === W) { PNG.bitblt(sopra, sh, 0, 34 + (L + 46), W, L, 0, y0); return; } [r.fig].concat(r[br][ora]).forEach((u, ci) => { const im = png(u); PNG.bitblt(im, sh, 0, 0, Math.min(L, im.width), Math.min(L, im.height), 10 + ci * (L + 14), y0); }); });
    const dove = `${FUORI}/${PREF}-${ora}-${nome}${LOD === 'lod0' ? '' : '-' + LOD}.png`; fs.writeFileSync(dove, PNG.sync.write(sh)); out.push(dove); }
  console.log(`figurina ${n} (${v.capelli} · ${v.barba}) → ${nome} · ${r.ms} ms · triangoli ${r.info.tri} · chiamate ${r.info.calls}`); }
await b.close(); srv.close(); if (err.length) console.log('errori di pagina:', err.slice(0, 3)); console.log(out.length, 'fogli in', FUORI, '(riga alta = main, riga bassa = __CPM_TESTE470; colonne: figurina · davanti · lato · tre quarti · dietro)');
