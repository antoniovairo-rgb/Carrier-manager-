#!/usr/bin/env node
/* [giro 493 · PO-713] GUARDIANO DEI QUATTRO DIFETTI RIMASTI dopo il giro 491 (teste PO-700, interruttore window.__CPM_TESTE470, spento).
   Il PO sulle foto 491: naso uguale per tutti e ancora sporgente di profilo («tutti col nasone»); chioma riccia dove la figurina ha
   capelli corti (858, 84, 129); chiazze sulla mascella (scura/verdastra su 84, arancione sul rosso con barba 664); attaccatura alta (858).
   Banco teste-470.html, funzioni vere di src/16. Misure:
     A · SU TUTTE LE 1.000 FIGURINE (lettura del ritratto + modello della chioma, niente cottura):
         A1 classe dei capelli: figurine che il catalogo dice ricci/afro (A, C, M) ma che ai lati della sagoma hanno meno di 7 mm di chioma
            (una rasatura) e restano col riccio → devono essere 0;
         A2 attaccatura: su quelle stesse figurine, di quanto l'attaccatura al centro della fronte sta piu' in alto, in 3D, di dove la mette
            la figurina nella scala del volto (occhi-bocca), mediana (mm);
     N · NASO SU TUTTE LE 1.000 (deformazione vera _forma491 + sporgenza del 488, come in visi-491):
         N1 sporgenza dalla radice, mediana (mm);
         N2 larghezza delle ali: scala media dei vertici delle ali (quota delle narici, 12-22 mm dall'asse) contro la stessa testa deformata SENZA la larghezza della figurina,
            rapporto p90/p10 fra le figurine (1 = tutti uguali);
     C · CHIAZZE: cottura vera (testa470) su un campione di figurine SENZA barba sulla mandibola (catalogo), 84 e 664 compresi + 22 a caso
         (seme 493). Testimoni del gioco: chz493 = scarto di tinta della mascella dalla guancia alta (×1000, mediana per figurina) e
         gm493 = guadagno di luce dell'accordo sui texel della mascella col ritratto (p95 per figurina).
         C1 il peggiore scarto di tinta mediano · C2 il peggiore guadagno p95.
   Verde = codice del giro 493. Rosso = window.__CPM_NO_G493 (CPM_NO493=1, la testa del giro 491): deve uscire rosso su A, N e C.
   «Non giudicato» = rosso. Uso: node visi-493.mjs · CPM_NO493=1 · CPM_SOLO=A|N|C */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs';
const NO = process.env.CPM_NO493 === '1', SOLO = process.env.CPM_SOLO || '';
const S = JSON.parse(fs.readFileSync(new URL('./visi-493-soglie.json', import.meta.url)));
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const PELLE = JSON.parse(fs.readFileSync(new URL('../../tools/ritratti/pelle-225.json', import.meta.url)));
const FIG = JSON.parse(fs.readFileSync(new URL('../../assets/teste470/figurine.json', import.meta.url))).t;
const fileDi = n => '../../' + MAN.find(x => +x.id.replace(/\D/g, '') === +n).file;
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
let rossi = 0, nonGiud = 0; const gruppi = {}, prova = (g, nome, val, ok, nota) => { const giud = !(val === null || val === undefined || Number.isNaN(val)); if (!giud) nonGiud++; const esito = giud && ok; if (!esito) rossi++; (gruppi[g] = gruppi[g] || []).push(esito); console.log(`  ${esito ? '·' : '✗'} ${g} ${nome}: ${giud ? val : 'non giudicato'}${nota ? ' · ' + nota : ''}`); };
const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; }, pct = (a, q) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : NaN; };
async function pagina() { const ctx = await b.newContext({ viewport: { width: 400, height: 400 } }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  if (NO) await p.addInitScript(() => { window.__CPM_NO_G493 = 1; });
  await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 });
  await p.evaluate(() => new Promise(r => _prep470(r))); return { ctx, p, err }; }

if (!SOLO || SOLO === 'A') { const { ctx, p, err } = await pagina(); const tutte = Object.keys(FIG), R = {};
  for (let i = 0; i < tutte.length; i += 25) { const blk = tutte.slice(i, i + 25).map(n => [+n, fileDi(n)]);
    Object.assign(R, await p.evaluate(async blk => { const o = {}; for (const [n, file] of blk) { const S0 = TESTE470, riga = S0.dati.t[n + '']; if (!riga) continue;
      const Rr = await new Promise(res => _leggi470(n, file, riga, null, res)); const M = _modello470(Rr), T = M.tRaw, ts = [T[3], T[4], T[18], T[19]].sort((a, c) => a - c);
      o[n] = { cat: riga[8], cls: M.cls, lati: +((M.tLati !== undefined ? M.tLati : (ts[1] + ts[2]) / 2) * 1000).toFixed(2)/* misura sulla classe del catalogo, come la decide il gioco */, att: +((Rr.inv(Rr.cxo, riga[3])[1] - (S0.EY + (Rr.oy - riga[3]) / Rr.sy)) * 1000).toFixed(2) }; delete S0.rit[n + '']; } return o; }, blk)); }
  await ctx.close(); if (err.length) { console.log('errori di pagina A:', err.slice(0, 3)); rossi++; }
  const v = Object.values(R), corti = v.filter(r => 'ACM'.includes(r.cat) && r.lati < 7), ricci = corti.filter(r => 'ACM'.includes(r.cls));
  console.log(`A · ${v.length} figurine lette · catalogo ricci/afro con lati sotto 7 mm: ${corti.length}`);
  prova('A1', 'figurine corte ai lati che restano ricce/afro', v.length >= 990 ? ricci.length : null, ricci.length <= S.ricci, `su ${corti.length}`);
  prova('A2', 'attaccatura sopra la figurina, mediana sulle stesse (mm)', corti.length ? +med(corti.map(r => r.att)).toFixed(2) : null, med(corti.map(r => r.att)) <= S.att, `p90 ${pct(corti.map(r => r.att), 0.9).toFixed(1)} mm`); }

if (!SOLO || SOLO === 'N') { const { ctx, p, err } = await pagina();
  const N = await p.evaluate(async () => { const S0 = TESTE470, ss = (a, c, x) => { const t = Math.min(1, Math.max(0, (x - a) / (c - a))); return t * t * (3 - 2 * t); };
    const visi = S0.visi || await fetch(_base470() + 'assets/teste470/visi-491.json').then(r => r.json()).then(j => j.t), W = S0.visi493 || null;
    const geo = S0.geo.lod0, P0 = _neutro474(geo), n = P0.length / 3, P = new Float32Array(P0.length), out = [];
    /* le ALI: vertici della testa di partenza alla quota delle narici, fra 12 e 22 mm dall'asse, davanti */ const ali = []; for (let i = 0; i < n; i++) { const x = Math.abs(P0[i * 3] - S0.CX), y = P0[i * 3 + 1], z = P0[i * 3 + 2]; if (y > 1.588 && y < 1.602 && x > 0.012 && x < 0.022 && z > 0.095) ali.push(i); }
    for (const k of Object.keys(visi)) { const d = _forma491(visi[k], W ? (W[k] === undefined ? null : W[k]) : undefined).d;
      for (let i = 0; i < n; i++) { const e = d(P0[i * 3], P0[i * 3 + 1], P0[i * 3 + 2]); P[i * 3] = P0[i * 3] + e[0]; P[i * 3 + 1] = P0[i * 3 + 1] + e[1]; P[i * 3 + 2] = P0[i * 3 + 2] + e[2]; }
      for (let i = 0; i < n; i++) { const y = P[i * 3 + 1], z = P[i * 3 + 2]; if (z <= 0.098 || y < 1.583 || y > 1.648) continue; const kk = (1 - ss(0.014, 0.024, Math.abs(P[i * 3] - S0.CX))) * ss(1.583, 1.590, y) * (1 - ss(1.635, 1.648, y)); P[i * 3 + 2] = 0.098 + (z - 0.098) * (1 - 0.18 * kk); }
      let tip = -9, rad = -9, lw = 0; for (let i = 0; i < n; i++) { const x = P[i * 3] - S0.CX, y = P[i * 3 + 1], z = P[i * 3 + 2];
        if (Math.abs(x) < 0.004 && y > 1.585 && y < 1.64) tip = Math.max(tip, z); if (Math.abs(x) < 0.004 && Math.abs(y - 1.6475) < 0.00125) rad = Math.max(rad, z);
      }
      /* la sola LARGHEZZA: le stesse ali deformate senza la riga della figurina in visi-493 (W assente) — nel rosso le due coincidono */
      const d0 = _forma491(visi[k]).d; for (const i of ali) { const e = d0(P0[i * 3], P0[i * 3 + 1], P0[i * 3 + 2]); lw += Math.abs(P[i * 3] - S0.CX) / Math.abs(P0[i * 3] + e[0] - S0.CX); } lw /= Math.max(1, ali.length);
      out.push([(tip - rad) * 1000, lw]); } return out; });
  await ctx.close(); if (err.length) { console.log('errori di pagina N:', err.slice(0, 3)); rossi++; }
  const sp = N.map(r => r[0]), lw = N.map(r => r[1]); console.log(`N · ${N.length} figurine`);
  prova('N1', 'sporgenza del naso dalla radice, mediana (mm)', N.length >= 990 ? +med(sp).toFixed(2) : null, med(sp) <= S.sporg, `p10 ${pct(sp, 0.1).toFixed(1)} · p90 ${pct(sp, 0.9).toFixed(1)}`);
  const rr = pct(lw, 0.9) / pct(lw, 0.1); prova('N2', 'larghezza delle ali dovuta alla figurina (scala dei vertici delle ali), p90/p10', N.length >= 990 ? +rr.toFixed(3) : null, rr >= S.largh, `mediana ${med(lw).toFixed(3)} · p10 ${pct(lw, 0.1).toFixed(3)} · p90 ${pct(lw, 0.9).toFixed(3)}`); }

if (!SOLO || SOLO === 'C') { const senza = Object.keys(FIG).filter(n => !FIG[n][10]); let x = 493; const rnd = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
  const camp = ['84', '664']; while (camp.length < 24) { const n = senza[Math.floor(rnd() * senza.length)]; if (!camp.includes(n)) camp.push(n); }
  const { ctx, p, err } = await pagina(); const C = {};
  for (const n of camp) C[n] = await p.evaluate(async ([n, file, pelle]) => { const c = await LAB.corpo('lod0'); via470(c.av); testa470(c.av, { n, file, p: pelle }); const t0 = performance.now();
    while (!(c.av.userData.testa470 && c.av.userData.testa470.pronta) && performance.now() - t0 < 30000) await new Promise(r => setTimeout(r, 30)); const R = c.av.userData.testa470 && c.av.userData.testa470.rit; return R ? { chz: R.chz493, gm: R.gm493 } : null; }, [+n, fileDi(n), PELLE[n] || null]);
  await ctx.close(); if (err.length) { console.log('errori di pagina C:', err.slice(0, 3)); rossi++; }
  const ok = camp.filter(n => C[n] && C[n].chz && C[n].gm && C[n].chz.n > 1000 && C[n].gm.n > 1000), ch = ok.map(n => C[n].chz.p50), gm = ok.map(n => C[n].gm.p95);
  console.log(`C · ${ok.length}/${camp.length} figurine cotte (senza barba sulla mandibola): ${camp.join(' ')}`);
  console.log(`    84: tinta ${C['84'] && C['84'].chz && C['84'].chz.p50} · luce p95 ${C['84'] && C['84'].gm && C['84'].gm.p95} · 664: tinta ${C['664'] && C['664'].chz && C['664'].chz.p50} · luce p95 ${C['664'] && C['664'].gm && C['664'].gm.p95}`);
  const wc = ok.reduce((a, n) => C[n].chz.p50 > C[a].chz.p50 ? n : a, ok[0]), wg = ok.reduce((a, n) => C[n].gm.p95 > C[a].gm.p95 ? n : a, ok[0]);
  prova('C1', 'scarto di tinta della mascella, il peggiore (mediana ×1000)', ok.length >= 22 ? Math.max(...ch) : null, Math.max(...ch) <= S.tinta, `figurina ${wc} · mediana del campione ${med(ch)}`);
  prova('C2', 'guadagno di luce sulla mascella, il peggiore (p95)', ok.length >= 22 ? Math.max(...gm) : null, Math.max(...gm) <= S.luce, `figurina ${wg} · mediana del campione ${med(gm)}`); }

await b.close(); srv.close();
/* VERDE ULTIMO: braccio e motivo */
const attesi = SOLO ? Object.keys(gruppi) : ['A1', 'A2', 'N1', 'N2', 'C1', 'C2'];
if (NO) { const caduti = attesi.filter(g => (gruppi[g] || []).some(ok => !ok)), ok = caduti.length === attesi.length && nonGiud === 0;
  console.log(`braccio ROSSO 493 (window.__CPM_NO_G493: la testa del giro 491): gruppi rossi ${caduti.join(' ') || 'nessuno'} su ${attesi.join(' ')} · non giudicate ${nonGiud} → ${ok ? 'ROSSO su tutti, come atteso ✅' : 'NON e\' diventato rosso come atteso ❌'}`); process.exit(ok ? 0 : 1); }
console.log(`braccio VERDE (giro 493): prove fallite ${rossi}, non giudicate ${nonGiud} → ${rossi === 0 ? 'VERDE ✅' : 'ROSSO ❌'}`); process.exit(rossi === 0 ? 0 : 1);
