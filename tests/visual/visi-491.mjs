#!/usr/bin/env node
/* [giro 491 · PO-713] GUARDIANO DEI VISI DEFORMATI (teste PO-700, interruttore window.__CPM_TESTE470).
   Il PO: «perche' hanno tutti il nasone?», «macchia sul labbro» (mister 1), «facce schiacciate in verticale o orizzontale, testa
   deforme», «alcuni visi sono deformati» (esempio 221-viso-deforme: figurine 858 e 84). Misure:
     A · SU TUTTE LE 1.000 FIGURINE (banco teste-470.html, funzione vera _forma491 di src/16 sulla testa lod0 come la costruisce il gioco):
         A1 larghezza della testa 3D contro la sagoma della figurina (assets/teste470/visi-491.json, tools/visi-491.py) a zigomi, bocca,
            mascella: scarto |figurina/3D − 1|; si giudicano mediana e quota oltre l'8 % per quota. Le letture scartate (capelli lunghi che
            scendono accanto al viso: rapporto fuori dai limiti di _forma491) sono CONTATE e stampate, non giudicate;
         A2 punta del naso: dove sta la punta della geometria, in frazione di occhi→bocca, contro la punta letta sulla figurina (mm);
         A3 solco sotto la bocca (mm): sul profilo di mezzeria, quanto la superficie sta dietro la retta mento → labbro superiore;
         A4 sporgenza del naso dalla radice (mm, dichiarata e giudicata: deve calare).
     B · IN PARTITA VERA (ingresso in campo, corpi accesi, misura-491-partita.mjs): deformazione della testa resa dalla corporatura,
         max(|larghezza/altezza − 1|, |profondita'/altezza − 1|) sui 22 corpi.
   Verde = codice del giro 491. Rosso = window.__CPM_NO_G491 (CPM_NO491=1): deve uscire rosso su A1, A2, A3, A4 e B.
   «Non giudicato» = rosso. Uso: node visi-491.mjs · CPM_NO491=1 · CPM_SOLO_A=1 (senza partita) */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import { misuraPartita } from './misura-491-partita.mjs';
import fs from 'node:fs';
const NO = process.env.CPM_NO491 === '1', SOLO_A = process.env.CPM_SOLO_A === '1';
const S = JSON.parse(fs.readFileSync(new URL('./visi-491-soglie.json', import.meta.url)));
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const ctx = await b.newContext({ viewport: { width: 400, height: 400 } }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
if (NO) await p.addInitScript(() => { window.__CPM_NO_G491 = 1; });
await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 });
const A = await p.evaluate(async () => { const S0 = TESTE470, _ss470 = (a, c, x) => { const t = Math.min(1, Math.max(0, (x - a) / (c - a))); return t * t * (3 - 2 * t); }; await new Promise(r => _prep470(r)); if (!S0.visi && !window.__CPM_NO_G491) return { errore: 'visi-491.json non caricato' };
  const visi = S0.visi || await fetch(_base470() + 'assets/teste470/visi-491.json').then(r => r.json()).then(j => j.t);
  const geo = S0.geo.lod0, P0 = (typeof _neutro474 === 'function') ? _neutro474(geo) : geo.attributes.position.array, n = P0.length / 3, Y = { zig: S0.EY - 0.45 * (S0.EY - S0.MY), bocca: S0.MY, masc: S0.MY - 0.022 }, LIM = { zig: [0.80, 1.35], bocca: [0.80, 1.35], masc: [0.85, 1.40] };
  const larg = (P, y) => { let a = 9, c = -9; for (let i = 0; i < n; i++) { if (Math.abs(P[i * 3 + 1] - y) > 0.003) continue; const x = P[i * 3]; if (x < a) a = x; if (x > c) c = x; } return c - a; };
  const W0 = {}; for (const q in Y) W0[q] = larg(P0, Y[q]);
  const prof = P => { const o = []; for (let y = 1.530; y <= 1.6501; y += 0.0025) { let z = -9; for (let i = 0; i < n; i++) if (Math.abs(P[i * 3] - S0.CX) < 0.004 && Math.abs(P[i * 3 + 1] - y) < 0.00125) z = Math.max(z, P[i * 3 + 2]); o.push([y, z]); } return o; };
  const misura = P => { const pr = prof(P).filter(v => v[1] > 0); let mento = [0, -9], tip = [0, -9]; for (const [y, z] of pr) { if (y < 1.548 && z > mento[1]) mento = [y, z]; if (y > 1.585 && y < 1.64 && z > tip[1]) tip = [y, z]; }
    const lab = pr.find(v => Math.abs(v[0] - 1.5825) < 0.0013) || [1.5825, 0]; let solco = 0; for (const [y, z] of pr) { if (y <= mento[0] || y >= lab[0]) continue; const t = (y - mento[0]) / (lab[0] - mento[0]), l = mento[1] + (lab[1] - mento[1]) * t; solco = Math.max(solco, l - z); }
    const rad = pr.find(v => Math.abs(v[0] - 1.6475) < 0.0013) || [1.6475, 0]; return { tipY: tip[0], tipZ: tip[1], solco: solco * 1000, sporg: (tip[1] - rad[1]) * 1000 }; };
  const base = misura(P0), out = { righe: {}, base }, P = new Float32Array(P0.length), v491 = _v491();
  for (const k of Object.keys(visi)) { const V = visi[k]; let m = base, W = W0;
    if (v491) { const d = _forma491(V).d; for (let i = 0; i < n; i++) { const e = d(P0[i * 3], P0[i * 3 + 1], P0[i * 3 + 2]); P[i * 3] = P0[i * 3] + e[0]; P[i * 3 + 1] = P0[i * 3 + 1] + e[1]; P[i * 3 + 2] = P0[i * 3 + 2] + e[2]; }
      /* il naso del giro 488 (sporgenza −18 %) e' applicato dopo, in _chioma470: qui si riproduce perche' A4 misuri la testa come la vede il gioco */
      for (let i = 0; i < n; i++) { const y = P[i * 3 + 1], z = P[i * 3 + 2]; if (z <= 0.098 || y < 1.583 || y > 1.648) continue; const kk = (1 - _ss470(0.014, 0.024, Math.abs(P[i * 3] - S0.CX))) * _ss470(1.583, 1.590, y) * (1 - _ss470(1.635, 1.648, y)); P[i * 3 + 2] = 0.098 + (z - 0.098) * (1 - 0.18 * kk); }
      m = misura(P); W = {}; for (const q in Y) W[q] = larg(P, Y[q]); }
    else { for (let i = 0; i < P0.length; i++) P[i] = P0[i]; for (let i = 0; i < n; i++) { const y = P[i * 3 + 1], z = P[i * 3 + 2]; if (z <= 0.098 || y < 1.583 || y > 1.648) continue; const kk = (1 - _ss470(0.014, 0.024, Math.abs(P[i * 3] - S0.CX))) * _ss470(1.583, 1.590, y) * (1 - _ss470(1.635, 1.648, y)); P[i * 3 + 2] = 0.098 + (z - 0.098) * (1 - 0.18 * kk); } m = misura(P); }
    const r = { l: {} }; ['zig', 'bocca', 'masc'].forEach((q, j) => { const v = V[j]; r.l[q] = (typeof v === 'number' && v > LIM[q][0] && v < LIM[q][1]) ? +Math.abs(v * W0[q] / W[q] - 1).toFixed(4) : null; });
    r.naso = (typeof V[3] === 'number' && V[3] > 0.38 && V[3] < 0.70) ? +(Math.abs((S0.EY - m.tipY) / (S0.EY - S0.MY) - V[3]) * (S0.EY - S0.MY) * 1000).toFixed(2) : null; r.solco = +m.solco.toFixed(2); r.sporg = +m.sporg.toFixed(2); out.righe[k] = r; }
  return out; });
await ctx.close();
let rossi = 0, nonGiud = 0; const gruppi = {}, prova = (g, nome, val, ok, nota) => { const giud = !(val === null || val === undefined || Number.isNaN(val)); if (!giud) nonGiud++; const esito = giud && ok; if (!esito) rossi++; (gruppi[g] = gruppi[g] || []).push(esito); console.log(`  ${esito ? '·' : '✗'} ${g} ${nome}: ${giud ? val : 'non giudicato'}${nota ? ' · ' + nota : ''}`); };
const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; }, pct = (a, q) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : NaN; };
if (A.errore) { console.log('A non giudicato:', A.errore); prova('A1', 'lettura', null, false); } else {
  const R = Object.values(A.righe); console.log(`A · ${R.length} figurine (testa di partenza: solco ${A.base.solco.toFixed(1)} mm, sporgenza del naso ${A.base.sporg.toFixed(1)} mm)`);
  for (const q of ['zig', 'bocca', 'masc']) { const v = R.map(r => r.l[q]).filter(x => x !== null), scart = R.length - v.length, oltre = v.filter(x => x > 0.08).length;
    prova('A1', `${q}: scarto mediano |figurina/3D − 1| (%)`, +(med(v) * 100).toFixed(2), med(v) * 100 <= S.mediana, `p95 ${(pct(v, 0.95) * 100).toFixed(1)}% · letture scartate (dichiarate) ${scart}`);
    prova('A1', `${q}: figurine oltre l'8 %`, oltre, oltre <= S.oltre8, `su ${v.length}`); }
  const vn = R.map(r => r.naso).filter(x => x !== null); prova('A2', 'punta del naso: scarto mediano (mm)', +med(vn).toFixed(2), med(vn) <= S.naso, `p95 ${pct(vn, 0.95).toFixed(2)} mm · figurine giudicate ${vn.length}`);
  const vs = R.map(r => r.solco); prova('A3', 'solco sotto la bocca, il peggiore (mm)', +Math.max(...vs).toFixed(2), Math.max(...vs) <= S.solco);
  const vp = R.map(r => r.sporg); prova('A4', 'sporgenza del naso dalla radice, mediana (mm)', +med(vp).toFixed(2), med(vp) <= S.sporg, `min ${Math.min(...vp).toFixed(1)} · max ${Math.max(...vp).toFixed(1)}`); }
if (err.length) { console.log('errori di pagina:', err.slice(0, 3)); rossi++; }
if (!SOLO_A) { const r = await misuraPartita(b, port, NO); if (r.errore) { console.log('B non giudicato:', r.errore); prova('B', 'partita', null, false); } else {
  const d = r.corpi.map(c => c.def); console.log(`B · partita vera, ${d.length} corpi con la testa 470`); prova('B', 'deformazione della testa dalla corporatura, la peggiore (%)', +(Math.max(...d) * 100).toFixed(2), Math.max(...d) * 100 <= S.corpo, `mediana ${(med(d) * 100).toFixed(2)}%`); prova('B', 'corpi misurati', d.length, d.length >= 16); } }
await b.close(); srv.close();
/* VERDE ULTIMO: braccio e motivo */
if (NO) { const attesi = SOLO_A ? ['A1', 'A2', 'A3', 'A4'] : ['A1', 'A2', 'A3', 'A4', 'B'], caduti = attesi.filter(g => (gruppi[g] || []).some(ok => !ok)), ok = caduti.length === attesi.length && nonGiud === 0;
  console.log(`braccio ROSSO 491 (window.__CPM_NO_G491: la testa del giro 488): gruppi rossi ${caduti.join(' ') || 'nessuno'} su ${attesi.join(' ')} · non giudicate ${nonGiud} → ${ok ? 'ROSSO su tutti, come atteso ✅' : 'NON e\' diventato rosso come atteso ❌'}`); process.exit(ok ? 0 : 1); }
console.log(`braccio VERDE (visi del giro 491): prove fallite ${rossi}, non giudicate ${nonGiud} → ${rossi === 0 ? 'VERDE ✅' : 'ROSSO ❌'}`); process.exit(rossi === 0 ? 0 : 1);
