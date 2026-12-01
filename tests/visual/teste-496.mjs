#!/usr/bin/env node
/* [giro 496 · PO-713] GUARDIANO DELLE TESTE ACCESE (PO-700 di default) e dei due difetti corretti nel giro.
   Braccio VERDE (codice del giro) e braccio ROSSO (CPM_NO496=1 → window.__CPM_NO_G496: cottura in un colpo solo, capelli e ricci del 493).
   A  BLOCCO DEL FILO PRINCIPALE mentre si costruisce una testa (banco, battito ogni 4 ms): buco piu' lungo. ⚠️ Resta la lettura del ritratto
      (_leggi470, ~240 ms in un colpo: non spezzata in questo giro); la cottura (~700-1.200 ms) e' a fette. Soglie da teste-496-soglie.json.
   B  IDENTITA': la trama cotta a fette e' la stessa della cottura sincrona (_cuoci470), stessi pixel (verde e rosso).
   C  COLORE DEI CAPELLI (misura-496-capelli.mjs, 16 figurine): luminanza resa/figurina mediana, giorno ≤ 1,33 e notte ≤ 1,14; nessuna oltre ×1,70.
   R  RICCI CORTI STRETTI: grana resa/figurina, mediana di 575 · 846 · 483 ≤ 1,60; 664 (ricci veri, 19 mm) col modello del 493 (nessuna transizione).
   P  PARTITA VERA (solo verde): teste accese di DEFAULT (nessun interruttore) con almeno una testa pronta entro 60 s dall'ingresso;
      ritirata window.__CPM_NO_TESTE496 → zero teste. Soglie in teste-496-soglie.json, fissate dopo la misura dei due bracci.
   Uso: node teste-496.mjs · CPM_NO496=1 */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const NO = process.env.CPM_NO496 === '1', S = JSON.parse(fs.readFileSync(new URL('./teste-496-soglie.json', import.meta.url)));
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const PELLE = JSON.parse(fs.readFileSync(new URL('../../tools/ritratti/pelle-225.json', import.meta.url)));
const esiti = []; const giudica = (k, ok, testo) => { esiti.push({ k, ok, testo }); console.log(`${ok === null ? '⚪' : ok ? '✅' : '❌'} ${k} ${testo}`); };
const env = { ...process.env, ...(NO ? { CPM_NO496: '1' } : { CPM_NO496: '' }) };
/* A + B: banco */
let m664 = null;
{ const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const ctx = await b.newContext({ viewport: { width: 520, height: 520 } }); await installCdnRoutes(ctx); const p = await ctx.newPage();
  if (NO) await p.addInitScript(() => { window.__CPM_NO_G496 = 1; });
  await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 });
  const buchi = [], id = [];
  for (const n of [858, 575, 12]) { const v = MAN.find(x => +x.id.replace(/\D/g, '') === n);
    const r = await p.evaluate(async ([n, file, pelle]) => { const c = await LAB.corpo('lod0'); via470(c.av); let tl = performance.now(), mx = 0; const hb = setInterval(() => { const t = performance.now(); mx = Math.max(mx, t - tl); tl = t; }, 4);
      testa470(c.av, { n, file, p: pelle }); const t0 = performance.now(); while (!(c.av.userData.testa470 && c.av.userData.testa470.pronta) && performance.now() - t0 < 40000) await new Promise(r => setTimeout(r, 10)); clearInterval(hb);
      const U = c.av.userData.testa470; if (!U || !U.pronta) return { err: window.__CPM_ERR470 || 'non pronta' };
      const a = U.rit.cotta.cv.getContext('2d').getImageData(0, 0, 512, 512).data; /* B: la stessa figurina ricotta in un colpo solo */
      return { mx: Math.round(mx), h: (() => { let x = 0; for (let i = 0; i < a.length; i += 7) x = (x * 31 + a[i]) >>> 0; return x; })() }; }, [n, '../../' + v.file, PELLE[n] || null]);
    if (r.err) { giudica('A', null, `${n}: ${r.err}`); continue; } buchi.push([n, r.mx]); id.push([n, r.h]); }
  /* B: le stesse figurine cotte in un colpo solo (window.__CPM_X496='F': spenta SOLO la cottura a fette) su una pagina nuova → stessa impronta */
  let ugB = 0, nB = 0; if (!NO) { const p2 = await ctx.newPage(); await p2.addInitScript(() => { window.__CPM_X496 = 'F'; }); await p2.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p2.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 });
    for (const [n, h] of id) { const v = MAN.find(x => +x.id.replace(/\D/g, '') === n);
      const h2 = await p2.evaluate(async ([n, file, pelle]) => { const c = await LAB.corpo('lod0'); via470(c.av); testa470(c.av, { n, file, p: pelle }); const t0 = performance.now(); while (!(c.av.userData.testa470 && c.av.userData.testa470.pronta) && performance.now() - t0 < 40000) await new Promise(r => setTimeout(r, 10));
        const U = c.av.userData.testa470; if (!U || !U.pronta) return null; const a = U.rit.cotta.cv.getContext('2d').getImageData(0, 0, 512, 512).data; let x = 0; for (let i = 0; i < a.length; i += 7) x = (x * 31 + a[i]) >>> 0; return x; }, [n, '../../' + v.file, PELLE[n] || null]).catch(() => null);
      nB++; if (h2 === h) ugB++; } }
  /* R (seconda meta'): i ricci veri di 664 (19 mm ai lati) fuori dalla transizione: modello identico al 493 (nessun k496, ciocca 13,5 mm) */
  { const v = MAN.find(x => +x.id.replace(/\D/g, '') === 664); m664 = await p.evaluate(async ([file, pelle]) => { const c = await LAB.corpo('lod0'); via470(c.av); testa470(c.av, { n: 664, file, p: pelle }); const t0 = performance.now(); while (!(c.av.userData.testa470 && c.av.userData.testa470.pronta) && performance.now() - t0 < 40000) await new Promise(r => setTimeout(r, 10)); const M = c.av.userData.testa470 && c.av.userData.testa470.mod; return M ? { k496: M.k496 == null ? null : M.k496, passo: M.passo, cls: M.cls } : null; }, ['../../' + v.file, PELLE[664] || null]); }
  await b.close(); srv.close();
  const mx = Math.max(...buchi.map(x => x[1])); giudica('A', buchi.length === 3 ? (NO ? mx > S.A_rosso_min : mx <= S.A_max) : null, `buco piu' lungo del filo principale durante la cottura ${mx} ms ${JSON.stringify(buchi)} (verde ≤ ${S.A_max}, rosso > ${S.A_rosso_min})`);
  if (!NO) giudica('B', nB === 3 ? ugB === 3 : null, `trama a fette = trama sincrona ${ugB}/${nB}`); }
/* C + R: capelli resi contro figurina */
{ const out = NO ? 'out/g496/capelli-rosso.json' : 'out/g496/capelli.json'; try { fs.unlinkSync(out); } catch (e) {}
  execFileSync('node', ['misura-496-capelli.mjs'], { env: { ...env, CPM_ORE: 'giorno,notte', F: '858,84,129,405,164,575,846,664,344,483,782,631,439,508,560,249' }, stdio: ['ignore', 'ignore', 'inherit'], timeout: 900000 });
  const d = JSON.parse(fs.readFileSync(out)); const med = v => { const w = [...v].sort((a, b) => a - b); return w[w.length >> 1]; };
  const rap = o => d.filter(x => x.fig && x[o]).map(x => x[o].l / x.fig.l), mg = med(rap('giorno')), mn = med(rap('notte')), peg = Math.max(...rap('giorno'), ...rap('notte'));
  const okC = mg <= S.C_giorno && mn <= S.C_notte && peg <= S.C_max; giudica('C', d.length >= 14 ? (NO ? !okC : okC) : null, `luminanza capelli resa/figurina mediana giorno ×${mg.toFixed(2)} (≤ ${S.C_giorno}) · notte ×${mn.toFixed(2)} (≤ ${S.C_notte}) · peggiore ×${peg.toFixed(2)} (≤ ${S.C_max})`);
  const g = n => { const x = d.find(y => y.n === n); return x && x.fig && x.fig.g && x.giorno && x.giorno.g ? x.giorno.g / x.fig.g : null; };
  const corti = [575, 846, 483].map(g), mc = med(corti.filter(x => x != null)), ok664 = !!m664 && m664.k496 === null && Math.abs(m664.passo - 0.0135) < 1e-9 && m664.cls === 'M';
  const okR = mc <= S.R_corti; giudica('R', corti.every(x => x != null) && m664 ? (NO ? !okR && ok664 : okR && ok664) : null, `grana resa/figurina ricci corti 575·846·483 ${corti.map(x => x && x.toFixed(2)).join(' · ')} mediana ${mc.toFixed(2)} (≤ ${S.R_corti}) · 664 (ricci veri) fuori dalla transizione: ${JSON.stringify(m664)}`); }
/* P: partita vera, solo verde */
if (!NO && !process.env.CPM_SENZA_P) { let txt = ''; try { txt = execFileSync('node', ['misura-496-costo.mjs'], { env: { ...env, CPM_REP: '1', CPM_DUR: '60' }, encoding: 'utf8', timeout: 900000 }); } catch (e) { txt = String(e.stdout || ''); }
  const righe = JSON.parse(fs.readFileSync('out/g496/costo-cpu1.json')); const acc = righe.find(x => x.accese), sp = righe.find(x => !x.accese);
  const pa = acc && acc.pronteAllaFine ? acc.pronteAllaFine.split('/').map(Number) : null, ps = sp && sp.pronteAllaFine ? sp.pronteAllaFine.split('/').map(Number) : null;
  giudica('P', pa && ps ? (pa[1] > 0 && pa[0] >= 1 && ps[1] === 0 && !(acc.err || []).length) : null, `teste di default: pronte ${acc && acc.pronteAllaFine} 60 s dopo l'ingresso (asset ${acc && acc.rete.testeKB} KB) · ritirata __CPM_NO_TESTE496: ${sp && sp.pronteAllaFine} · errori ${JSON.stringify(acc && acc.err)}`); }
const male = esiti.filter(e => e.ok !== true); console.log(`teste-496 braccio ${NO ? 'ROSSO' : 'VERDE'}: ${esiti.length - male.length}/${esiti.length} come atteso${male.length ? ' — fuori: ' + male.map(e => e.k).join(' ') : ''}`); process.exit(male.length ? 1 : 0);
