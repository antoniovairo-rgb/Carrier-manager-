#!/usr/bin/env node
/* [giro 606 · PO-780] GUARDIANO pelle-606 (npm run pelle-606): in GIOCO ogni viso con la testa COTTA (giri 470/502/507) sta vicino al
   SUO ritratto, uno per uno. pelle-240 giudica le scene in movimento per QUOTA (mediana e 75% dei visi entro 12 dalla figurina): un viso solo
   fuori soglia passa (Keith Carr 14,0 in gioco, giro 602). Questo guardiano chiede il singolo viso, col riferimento della decisione PO 02/12
   (giro 532): la testa cotta e' il ritratto, e si confronta con la STESSA ZONA del ritratto (testimone _rif532: stessa camera, stessi pixel,
   ritratto senza luci ne' compensazioni). Il riquadro della figurina usato da pelle-240 (x 40-60%, y 36-50%: naso e occhi) per Keith Carr e'
   8,2 piu' chiaro della zona del viso nel suo stesso ritratto: quella parte dei 14 punti non e' una resa sbagliata (rapporto 606).
   Misura: tre volte sei passate in gioco (corpi in movimento), per corpo la mediana delle passate; distanza CIE76 resa ↔ ritratto.
   VERDE: almeno MIN_VISI visi cotti misurati, OGNI viso entro DE_VISO.
   ROSSO (window.__CPM_NO_G606, provocato dalla sonda: il gioco non ha un ramo di prima da riaccendere): la compensazione della testa cotta
   dell'eroe (K del giro 470) scende a K_ROSSO, cioe' UN viso scuro fra visi giusti — la classe di PO-780. Il rosso deve vedersi qui, e la
   sonda stampa anche cosa ne direbbe la quota di pelle-240 sugli stessi visi (dichiarato, non giudicato).
   Soglie fissate dopo la misura dei due bracci (rapporto 606). «Non giudicato» = rosso. Uso: node pelle-606.mjs · CPM_SOLO=verde|rosso */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import { misuraScena, dE } from './misura-532.mjs';
import fs from 'node:fs';
const DE_VISO = 10, MIN_VISI = 4, K_ROSSO = 0.6, GIRI = 3, PASSATE = 6;
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const SOLO = (process.env.CPM_SOLO || 'verde,rosso').split(',');
fs.mkdirSync('out/g606', { recursive: true });
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();

async function braccio(rosso) {
  const ctx = await b.newContext({ viewport: { width: 800, height: 450 }, serviceWorkers: 'block' }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(String(e.message).slice(0, 160)));
  await p.addInitScript(([o]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_TOD = 'night'; localStorage.setItem('cpm-v3', JSON.stringify(o)); localStorage.setItem('cpm-intro-seen', '1'); }, [SAVE]);
  try {
    await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&cpmwx=partly`, { waitUntil: 'load', timeout: 120000 });
    await p.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1200);
    try { await p.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
    await p.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 40000 }); await sleep(1200); try { await p.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    await p.evaluate(() => window.__CPM_CAREER.playMatch());
    const fase = () => p.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
    for (let k = 0; k < 120; k++) { if (await fase() === 'playing' && await p.evaluate(() => !!(window.__CPM3D && window.__CPM3D.renderer && window.__CPM_GLB_READY)).catch(() => false)) break;
      await p.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null); const x = bs.find(z => /Vedi le formazioni|Ingresso in campo|Diplomatico|Siamo pronti|Continua|Salta/i.test(z.textContent || '')); if (x) x.click(); }).catch(() => {}); await sleep(700); }
    /* le teste cotte arrivano a fette: si aspetta l'EVENTO (ogni corpo con nome ha la sua), non un tempo */
    await p.waitForFunction(() => { let n = 0, ok = 0; const s = window.__CPM3D && window.__CPM3D.scene; if (!s) return false; s.traverse(o => { const u = o.userData; if (u && u.chi240 && u.chi240.nome && u.chi240.ruolo !== 'arbitro') { n++; if (u.testa470 && u.testa470.pronta) ok++; } }); return n >= 20 && ok >= n - 1; }, null, { timeout: 120000 }).catch(() => {});
    await sleep(1500);
    let provocato = null;
    if (rosso) provocato = await p.evaluate((k) => { window.__CPM_NO_G606 = 1; let nome = null, n = 0; const s = window.__CPM3D.scene; s.traverse(o => { const c = o.userData && o.userData.chi240; if (!c || c.ruolo !== 'eroe') return; nome = c.nome; o.traverse(m => { if (!m.isMesh) return; for (const mt of [].concat(m.material)) { const f = mt && TESTE470.fatti.get(mt); if (f && f.K && !f._g606) { f.K.multiplyScalar(k); f._g606 = 1; n++; } } }); }); return { nome, materiali: n }; }, K_ROSSO);
    const tutti = {};
    for (let g = 0; g < GIRI; g++) { const r = await misuraScena(p, 'partita:', PASSATE, 0); for (const c of r.corpi) { if (/mister/i.test(c.nome)) continue; (tutti[c.nome] = tutti[c.nome] || []).push(c); } if (await fase() !== 'playing' && !/^hl_/.test(String(await fase()))) break; }
    /* la figurina (riquadro di pelle-240) per la riga dichiarata della quota */
    const fig = await p.evaluate(async (nomi) => { const o = {}; for (const n of nomi) { const fg = window.__CPM_FIG240 && window.__CPM_FIG240(n); if (!fg) continue; o[n] = await new Promise(res => { const im = new Image(); im.onload = () => { try { const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
          const x0 = Math.floor(cv.width * .40), y0 = Math.floor(cv.height * .36), w = Math.floor(cv.width * .60) - x0, h = Math.floor(cv.height * .50) - y0, d = g.getImageData(x0, y0, w, h).data; const med = k => { const a = []; for (let i = k; i < d.length; i += 4) a.push(d[i]); a.sort((x, y) => x - y); return a[a.length >> 1]; }; res([med(0), med(1), med(2)]); } catch (e) { res(null); } }; im.onerror = () => res(null); im.src = fg.file; setTimeout(() => res(null), 8000); }); } return o; }, Object.keys(tutti));
    const visi = Object.entries(tutti).map(([nome, L]) => { const md = a => { const s = a.slice().sort((x, y) => x - y); return s[s.length >> 1]; }; const rif = [0, 1, 2].map(i => md(L.map(c => c.rif[i]))), reso = [0, 1, 2].map(i => md(L.map(c => c.reso[i])));
      return { nome, n: L.reduce((s, c) => s + c.n, 0), rif, reso, dE: +dE(reso, rif).toFixed(1), fig: fig[nome] || null, dEfig: fig[nome] ? +dE(reso, fig[nome]).toFixed(1) : null }; });
    return { visi, provocato, err: err.slice(0, 3) };
  } catch (e) { return { errore: String(e && e.message || e).slice(0, 200), err: err.slice(0, 3) }; } finally { await ctx.close(); }
}
const out = {}, g = [];
for (const [nome, rosso] of [['verde', false], ['rosso', true]]) { if (!SOLO.includes(nome)) continue; const R = out[nome] = await braccio(rosso);
  console.log(`${nome.toUpperCase()}${R.provocato ? ` (provocato: K×${K_ROSSO} su ${R.provocato.nome}, ${R.provocato.materiali} materiali)` : ''}`);
  if (R.errore) { console.log('  errore: ' + R.errore); continue; }
  for (const v of R.visi.sort((a, c) => c.dE - a.dE)) console.log(`  ${v.nome.padEnd(20)} passate ${String(v.n).padStart(2)} · reso ${v.reso} · ritratto ${v.rif} → ${v.dE}${v.dE > DE_VISO ? ' ✗' : ''}   (figurina ${v.fig || '-'} → ${v.dEfig ?? '-'})`);
  const f = R.visi.filter(v => v.dEfig != null).map(v => v.dEfig).sort((a, c) => a - c); if (f.length) console.log(`  [dichiarato] metro di pelle-240 sugli stessi visi: mediana ${f[f.length >> 1]} · entro 12: ${f.filter(x => x <= 12).length}/${f.length} → la quota direbbe ${f[f.length >> 1] <= 12 && f.filter(x => x <= 12).length / f.length >= 0.75 ? 'verde' : 'rosso'}`); }
await b.close(); srv.close();
fs.writeFileSync('out/g606/pelle-606.json', JSON.stringify(out, null, 1));
if (out.verde) { const R = out.verde; if (R.errore) g.push('verde: non giudicato — ' + R.errore); else { if (R.visi.length < MIN_VISI) g.push(`verde: non giudicato — visi cotti misurati ${R.visi.length} < ${MIN_VISI}`); R.visi.filter(v => !(v.dE <= DE_VISO)).forEach(v => g.push(`verde: ${v.nome} reso ${v.reso} contro il suo ritratto ${v.rif} → ${v.dE} > ${DE_VISO}`)); } if ((R.err || []).length) g.push('verde: errori di pagina ' + JSON.stringify(R.err)); }
if (out.rosso) { const R = out.rosso; if (R.errore) g.push('rosso: non giudicato — ' + R.errore); else if (!R.provocato || !R.provocato.materiali) g.push('rosso: non giudicato — provocazione non applicata'); else { const v = R.visi.find(x => x.nome === R.provocato.nome); if (!v) g.push(`rosso: non giudicato — ${R.provocato.nome} mai misurato`); else if (!(v.dE > DE_VISO)) g.push(`rosso: il difetto non si vede (${v.nome} → ${v.dE} <= ${DE_VISO})`); else console.log(`  (rosso: ${v.nome} → ${v.dE} > ${DE_VISO}: il rosso si vede)`); } }
if (g.length) { console.log('❌ pelle-606'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ pelle-606 verde (e il rosso si vede)');
