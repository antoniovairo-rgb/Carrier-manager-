#!/usr/bin/env node
/* [giro 502 · PO-713] GUARDIANO: LE TESTE PRONTE PRIMA DEL FISCHIO e i CAPELLI LISCI «A CASCO».
   Braccio VERDE (codice del giro) e braccio ROSSO (CPM_NO502=1 → window.__CPM_NO_G502: niente pre-cottura, lettura in un colpo, niente disco,
   clone del corpo vestito che fallisce, capelli del 496). Soglie in teste-502-soglie.json, fissate dopo la misura dei due bracci.
   P  PARTITA VERA (misura-502.mjs, banco, CPU x1, ~29 s nelle schermate prima del fischio): teste pronte (22 corpi x 3 livelli = 66) a 0 s e
      a 5 s dall'ingresso in campo; nelle schermate d'attesa il battito non si ferma oltre la soglia.
   D  DISCO (solo verde: secondo caricamento della pagina nello stesso contesto, window.__CPM_DISCO502=1): le 21 teste arrivano dal disco e
      sono tutte pronte a 0 s dall'ingresso.
   I  IDENTITA' (banco delle teste): lettura a fette = lettura in un colpo (window.__CPM_X502='F'), stessa trama; testa ripresa dal disco =
      testa cotta, stessa trama e stesse posizioni della chioma sui tre livelli.
   J  CLONE: un corpo con la testa indossata si serializza (userData) — senza, SkeletonUtils.clone fallisce a ogni fotogramma (src/12).
   C  CAPELLI LISCI (misura-496-capelli.mjs): grana resa/figurina di 249·439·560·631, mediana giorno e notte; controlli 575 (riccio) e 9
      (rasato) con la grana del rosso (la correzione non li tocca).
   Uso: node teste-502.mjs · CPM_NO502=1 node teste-502.mjs · CPM_SENZA_P=1 salta la partita */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const NO = process.env.CPM_NO502 === '1', S = JSON.parse(fs.readFileSync(new URL('./teste-502-soglie.json', import.meta.url)));
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const PELLE = JSON.parse(fs.readFileSync(new URL('../../tools/ritratti/pelle-225.json', import.meta.url)));
const esiti = []; const giudica = (k, ok, testo) => { esiti.push({ k, ok, testo }); console.log(`${ok === null ? '⚪' : ok ? '✅' : '❌'} ${k} ${testo}`); };
const file = n => '../../' + MAN.find(x => +x.id.replace(/\D/g, '') === n).file;
const med = v => { const w = v.filter(x => x != null).sort((a, b) => a - b); return w.length ? w[(w.length - 1) >> 1] : null; };
/* I + J: banco delle teste */
{ const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const lab = async (ctx, init) => { const p = await ctx.newPage(); await p.addInitScript(init || (() => {})); await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 90000 }); return p; };
  const cuoci = (p, n) => p.evaluate(async ([n, file, pelle]) => { const c = await LAB.corpo('lod0'); via470(c.av); testa470(c.av, { n, file, p: pelle }); const t0 = performance.now();
    while (!(c.av.userData.testa470 && c.av.userData.testa470.pronta) && performance.now() - t0 < 60000) await new Promise(r => setTimeout(r, 15)); const U = c.av.userData.testa470; if (!U || !U.pronta) return null;
    await new Promise(r => setTimeout(r, 1500)); /* salvataggio su disco (compiti suoi) */
    const a = U.tex.image.getContext('2d').getImageData(0, 0, 512, 512).data; let h = 0; for (let i = 0; i < a.length; i += 3) h = (h * 31 + a[i]) >>> 0;
    const P = U.mod.pos502 || {}; let hp = 0, np = 0; for (const l of ['lod0', 'lod1', 'lod2']) { const q = P[l]; if (!q) continue; np++; for (let i = 0; i < q.pos.length; i += 5) hp = (hp * 31 + Math.round(q.pos[i] * 1e6)) >>> 0; }
    let js = true; try { JSON.stringify(c.av.userData); } catch (e) { js = false; }
    return { h, hp, np, disco: !!U.rit.disco502, js }; }, [n, file(n), PELLE[n] || null]);
  const FIG = [773, 575, 439]; /* grigio (analisi del grigio nella lettura), riccio, liscio */
  if (!NO) { const c1 = await b.newContext({ viewport: { width: 520, height: 520 } }); await installCdnRoutes(c1);
    const pA = await lab(c1, () => { window.__CPM_DISCO502 = 1; }), A = {}; for (const n of FIG) A[n] = await cuoci(pA, n); await pA.close();
    const pB = await lab(c1, () => { window.__CPM_DISCO502 = 1; }), B = {}; for (const n of FIG) B[n] = await cuoci(pB, n); await pB.close(); await c1.close();
    const c2 = await b.newContext({ viewport: { width: 520, height: 520 } }); await installCdnRoutes(c2); const pF = await lab(c2, () => { window.__CPM_X502 = 'F'; }), F = {}; for (const n of FIG) F[n] = await cuoci(pF, n); await c2.close();
    const fette = FIG.filter(n => A[n] && F[n] && A[n].h === F[n].h).length, disco = FIG.filter(n => A[n] && B[n] && B[n].disco && A[n].h === B[n].h && A[n].hp === B[n].hp && B[n].np === 3).length;
    giudica('I', fette === FIG.length && disco === FIG.length, `lettura a fette = in un colpo ${fette}/${FIG.length} · testa dal disco = testa cotta (trama + chioma sui 3 livelli) ${disco}/${FIG.length} ${JSON.stringify({ A, B })}`);
    giudica('J', FIG.every(n => A[n] && A[n].js), `corpo vestito serializzabile (clone di three.js) ${FIG.filter(n => A[n] && A[n].js).length}/${FIG.length}`); }
  else { const c3 = await b.newContext({ viewport: { width: 520, height: 520 } }); await installCdnRoutes(c3); const p = await lab(c3, () => { window.__CPM_NO_G502 = 1; window.__CPM_DISCO502 = 1; window.__CPM_NO_G508C = 1; });/* [giro 511] sul ramo unito il giro 508 (C1) difende dalla stessa causa (testa470 non enumerabile): il rosso di J spegne le due difese, come prima di entrambi */
    const r = await cuoci(p, 439); await c3.close(); giudica('J', r ? r.js === false && !r.disco : null, `rosso: corpo vestito NON serializzabile (${r && r.js}) e nessun disco (${r && r.disco})`); }
  await b.close(); srv.close(); }
/* C: capelli lisci e controlli */
{ const out = `out/g502/capelli${NO ? '-rosso' : ''}.json`; fs.mkdirSync('out/g502', { recursive: true })/* [giro 507] su un clone nuovo la cartella non c'era: la creava solo la prova P, che gira dopo */; try { fs.unlinkSync(out); } catch (e) {}
  execFileSync('node', ['misura-496-capelli.mjs'], { env: { ...process.env, CPM_NO496: '', CPM_OUT: out, CPM_ORE: 'giorno,notte', F: '249,439,560,631,575,9', CPM_X507: 'AF'/* [giro 507] la prova C giudica i fili del 502 com'erano: il 507 li indebolisce di proposito (punte del ciuffo, nota PO 01/12) e abbassa l'attaccatura, che sposta la fascia misurata; li giudica volti-507 */, ...(NO ? { CPM_X502: 'C' } : {}) }, stdio: ['ignore', 'ignore', 'inherit'], timeout: 900000 });
  const d = JSON.parse(fs.readFileSync(out)); const g = (n, o) => { const x = d.find(y => y.n === n); return x && x.fig && x.fig.g && x[o] && x[o].g ? x[o].g / x.fig.g : null; };
  const L4 = [249, 439, 560, 631], mg = med(L4.map(n => g(n, 'giorno'))), mn = med(L4.map(n => g(n, 'notte')));
  const ok = mg >= S.C_lisci && mn >= S.C_lisci, ctl = [575, 9].map(n => [n, g(n, 'giorno')]), okCtl = ctl.every(([n, v]) => v != null && Math.abs(v - S.C_controlli[n]) <= S.C_tolleranza);
  giudica('C', mg != null && mn != null ? (NO ? (!ok && okCtl) : (ok && okCtl)) : null, `grana resa/figurina lisci 249·439·560·631 giorno ${L4.map(n => g(n, 'giorno')?.toFixed(2)).join('·')} mediana ${mg?.toFixed(2)} · notte mediana ${mn?.toFixed(2)} (verde ≥ ${S.C_lisci}) · controlli ${JSON.stringify(ctl.map(([n, v]) => [n, v && +v.toFixed(2)]))} (attesi ${JSON.stringify(S.C_controlli)} ± ${S.C_tolleranza})`); }
/* P + D: partita vera */
if (!process.env.CPM_SENZA_P) { const fo = 'out/g502/misura-cpu1-att20' + (NO ? '' : '-disco') + '.json'; try { fs.unlinkSync(fo); } catch (e) {}
  try { execFileSync('node', ['misura-502.mjs'], { env: { ...process.env, CPM_CPU: '1', CPM_ATTESA: '20', CPM_BRACCI: NO ? 'rosso' : 'verde', CPM_DISCO: NO ? '' : '1' }, stdio: ['ignore', 'ignore', 'inherit'], timeout: 1500000 }); } catch (e) {}
  let righe = []; try { righe = JSON.parse(fs.readFileSync(fo)); } catch (e) {}
  const g1 = righe.find(x => x.giro === 1), g2 = righe.find(x => x.giro === 2), num = s => s ? +String(s).split('/')[0] : null;
  if (!g1 || g1.errore) giudica('P', null, `partita non giocata ${JSON.stringify(g1 && g1.errore)}`);
  else { const p0 = num(g1.pronte0), p5 = num(g1.pronte5), okV = p0 >= S.P_pronte0_min && p5 >= S.P_pronte5_min && g1.battitoAttesa <= S.P_battito_attesa_max, okR = p5 <= S.P_rosso_pronte5_max;
    giudica('P', NO ? okR : okV, `pronte a 0 s ${g1.pronte0} · a 5 s ${g1.pronte5} (verde ≥ ${S.P_pronte0_min} e ≥ ${S.P_pronte5_min}; rosso a 5 s ≤ ${S.P_rosso_pronte5_max}) · prepartita ${g1.sPrepartita} s · battito max nelle schermate d'attesa ${g1.battitoAttesa} ms (verde ≤ ${S.P_battito_attesa_max}) · pre ${JSON.stringify(g1.pre)} · errori ${JSON.stringify(g1.err)}`); }
  if (!NO) giudica('D', g2 && !g2.errore ? (g2.pre && g2.pre.disco >= S.D_disco_min && num(g2.pronte0) >= S.D_pronte0_min && !(g2.err || []).length) : null, `seconda sessione: dal disco ${g2 && g2.pre && g2.pre.disco}/${g2 && g2.pre && g2.pre.chiesti} in ${g2 && g2.pre && g2.pre.msTutte} ms · pronte a 0 s ${g2 && g2.pronte0} (≥ ${S.D_pronte0_min}) · disco ${JSON.stringify(g2 && g2.disco)}`); }
const male = esiti.filter(e => e.ok !== true); console.log(`teste-502 braccio ${NO ? 'ROSSO' : 'VERDE'}: ${esiti.length - male.length}/${esiti.length} come atteso${male.length ? ' — fuori: ' + male.map(e => e.k).join(' ') : ''}`); process.exit(male.length ? 1 : 0);
