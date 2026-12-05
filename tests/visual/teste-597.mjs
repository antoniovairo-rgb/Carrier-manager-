#!/usr/bin/env node
/* [giro 597 · PO-761] GUARDIANO di larghezza della testa e brizzolati (banco teste-470.html, corpi accesi, cottura vera, luce piatta).
   W  · larghezza della testa di fronte, camera quasi ortografica (misura-568.mjs, 18 figurine): resa/figurina, mediana a 0 · 0,5 · 0,9 u
        sopra gli occhi, tutte e tre dentro [largMin, largMax].
   G  · brizzolati letti come grigi: dei 20 brizzolati del catalogo, quanti hanno la chioma grigia (regola del 478 o del 597) >= grigiMin.
   N  · nuca dei brizzolati lisci e corti (10, nuca-568.mjs): resa − figurina, dL mediana >= nucaLisci.
   F  · falsi grigi: 40 chiome castane e nere (le piu' vicine ai brizzolati nella misura del giro) lette come grigie dal 597 <= falsiMax.
   Verde = giro 597. Rosso = window.__CPM_NO_G597 (CPM_NO597=1): devono cadere W, G e N e restare verde F («non giudicato» = rosso).
   Uso: npm run teste-597 */
import { larghezze, riassunto, CAMPIONE_568 } from './misura-568.mjs';
import { nuche, BRIZZ } from './nuca-568.mjs';
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';
import fs from 'node:fs';
const NO = process.env.CPM_NO597 === '1', SG = JSON.parse(fs.readFileSync(new URL('./teste-597-soglie.json', import.meta.url)));
const MAN = JSON.parse(fs.readFileSync(new URL('../../assets/portraits/ai/manifest.json', import.meta.url)));
const man = n => MAN.find(x => +x.id.replace(/\D/g, '') === +n);
const LISCI = [230, 416, 444, 516, 644, 844, 918, 936, 7, 659];
const CONTR = [116, 50, 316, 131, 31, 18, 216, 84, 6, 130, 114, 172, 98, 2, 36, 17, 52, 186, 9, 21, 33, 64, 203, 12, 15, 8, 83, 211, 10, 42, 11, 71, 3, 22, 41, 28, 630, 716, 113, 76];
async function letture(camp) { const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const ctx = await b.newContext({ viewport: { width: 400, height: 400 } }); await installCdnRoutes(ctx); const p = await ctx.newPage();
  await p.addInitScript(no => { if (no) window.__CPM_NO_G597 = 1; }, NO);
  await p.goto(`http://localhost:${port}/tests/visual/teste-470.html`); await p.waitForFunction(() => window.LAB_PRONTO || window.LAB_ERR, null, { timeout: 60000 });
  await p.evaluate(() => new Promise(r => _prep470(r))); const out = {};
  for (const n of camp) { const mm = man(n); if (!mm) continue;
    out[n] = await p.evaluate(async ([n, file]) => { const riga = TESTE470.dati.t[n + '']; if (!riga) return null; const R = await new Promise(res => _leggi470(n, file, riga, null, res)); return R.note474 ? { grigio: R.note474.grigio, g597: R.note474.g597 } : null; }, [n, '../../' + mm.file]); }
  await ctx.close(); await b.close(); srv.close(); return out; }
const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
let rossi = 0, nonGiud = 0; const esiti = {};
const prova = (g, nome, val, ok, nota) => { const giud = val !== null && val !== undefined && !Number.isNaN(val); if (!giud) nonGiud++; const e = giud && ok; if (!e) rossi++; esiti[g] = e; console.log(`  ${e ? '·' : '✗'} ${g} ${nome}: ${giud ? val : 'non giudicato'}${nota ? ' · ' + nota : ''}`); };
if (NO) process.env.CPM_NO597 = '1'; else delete process.env.CPM_NO597; delete process.env.CPM_K597;
const [W, N, LB, LC] = await Promise.all([larghezze(CAMPIONE_568, false), nuche(LISCI, { no597: NO }), letture(BRIZZ), letture(CONTR)]);
const R = riassunto(W), w3 = R.orto.slice(0, 3), wGiud = Object.values(W).filter(Boolean).length >= 15 && w3.every(v => v !== null);
console.log(`  larghezza resa/figurina (orto) a 0/0,5/0,9/1,3 u: ${R.orto.map(v => v === null ? '-' : v.toFixed(2)).join('/')} · camera del banco ${R.banco.map(v => v === null ? '-' : v.toFixed(2)).join('/')}`);
prova('W', 'larghezza della testa, mediane a 0/0,5/0,9 u', wGiud ? w3.map(v => v.toFixed(2)).join('/') : null, wGiud && w3.every(v => v >= SG.largMin && v <= SG.largMax), `soglia [${SG.largMin}, ${SG.largMax}]`);
const lb = Object.values(LB).filter(Boolean), ng = lb.filter(o => o.grigio).length;
prova('G', 'brizzolati letti come grigi', lb.length >= 18 ? ng : null, ng >= SG.grigiMin, `${lb.length} letti · soglia >= ${SG.grigiMin}`);
const dl = LISCI.map(n => N[n] && N[n].dL).filter(v => typeof v === 'number'); console.log(`  nuca dL brizzolati lisci: ${dl.join(' ')}`);
prova('N', 'nuca dei brizzolati lisci, dL mediana', dl.length >= 8 ? med(dl) : null, med(dl) >= SG.nucaLisci, `${dl.length} teste · soglia >= ${SG.nucaLisci}`);
const lc = Object.entries(LC).filter(([, o]) => o), fp = lc.filter(([, o]) => o.g597 && o.g597.si).map(([n]) => n);
prova('F', 'falsi grigi fra castani e neri', lc.length >= 36 ? fp.length : null, fp.length <= SG.falsiMax, `${lc.length} letti${fp.length ? ' · ' + fp.join(',') : ''} · soglia <= ${SG.falsiMax}`);
if (NO) { const ok = esiti.W === false && esiti.G === false && esiti.N === false && esiti.F && nonGiud === 0; console.log(`braccio ROSSO 597 (window.__CPM_NO_G597): ${ok ? 'cadono W, G e N, F verde → ROSSO come atteso ✅' : 'NON e\' rosso come atteso ❌'}`); process.exit(ok ? 0 : 1); }
console.log(`braccio VERDE (giro 597): prove fallite ${rossi}, non giudicate ${nonGiud} → ${rossi === 0 ? 'VERDE ✅' : 'ROSSO ❌'}`); process.exit(rossi === 0 ? 0 : 1);
