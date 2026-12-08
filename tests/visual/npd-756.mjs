#!/usr/bin/env node
/* [giro 756 PO-928] `npd` resta nel confronto dei libri mastri, e non dipende dalla velocita'.
   `npd` (riga di cronaca, 7.624) = distanza dal pallone del piu' vicino uomo del lato in possesso. Giro 699: letto dalle posizioni
   CONFERMATE (`_mpC699`), uguale fra due pagine alla stessa velocita'. Giro 756: tolta l'esclusione di `npd` dai confronti
   (161/166/175/187/264/476/294 + seq166), riproduci-175 (1x/1,5x/2x) ha misurato che le confermate cambiano ancora con la velocita'
   sulla prima riga dopo una ripartenza (1-2 righe per partita, tutto il resto identico): portavano le posizioni lasciate dagli
   scrittori a tempo reale della scena. Ora `npd` si legge dalle posizioni del MOTORE (stato del tick, `_npdM756` in src/15).
   STATICO (~1 s):
     A · seq166 (lib/partita-166.mjs) toglie SOLO ts/t: applicata a una voce di cronaca, `npd` sopravvive;
     B · nessun guardiano che confronta il libro mastro esclude `npd` nel codice;
     C · src/15 legge npd da `_npdM756` (motore) prima delle confermate del 699.
   PARTITE (~2 min): «Ettore Malvasi» (riproduci-175 l'ha visto diverso al 14') a 1x e a 2x in parallelo, fino al 20' (CPM_MIN756).
     VERDE: stessa cronaca, `npd` identico riga per riga fra le due velocita' e sempre uguale al valore del motore (npdM, sotto
            __CPM_NPD699); almeno 10 righe, se no «non giudicato» = rosso.
     ROSSO (`__CPM_NO_G756`, le confermate del 699): almeno una riga con `npd` diverso dal valore del motore.
   Rosso dello statico: `CPM_NO_G756=1` giudica il testo di PRIMA (seq166 e ingresso-294 con l'esclusione).
   Uso: node npd-756.mjs   (CPM_SOLO756=statico salta le partite) */
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const D = path.dirname(new URL(import.meta.url).pathname); const ROSSO = process.env.CPM_NO_G756 === '1';
const GUARDIANI = ['audio-161', 'solo-highlight-166', 'riproduci-175', 'riproduci-187', 'battito-264', 'passaggio-476', 'salienti-229', 'ingresso-294'];
const PRIMA_SEQ = "export function seq166(ev) { return ev.filter(e => e && e.ev !== 'corpi232').map(e => { const o = {}; for (const k of Object.keys(e).sort()) if (k !== 'ts' && k !== 't' && k !== 'npd') o[k] = e[k]; return o; }); }";
const PRIMA_294 = "const CAMPI_TESTIMONE_694 = ['npd'];";
const leggi = f => fs.readFileSync(path.join(D, f), 'utf8');
/* il codice senza i commenti: le note storiche possono nominare `npd`, il filtro no */
const codice = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
const esiti = [];
// A · seq166 eseguita davvero
let seqSrc = leggi('lib/partita-166.mjs');
if (ROSSO) seqSrc = seqSrc.replace(/export function seq166\(ev\) \{[^\n]*\n?/, PRIMA_SEQ + '\n');
const m = seqSrc.match(/export function seq166\(ev\) \{[^\n]*/);
let seqA = null;
if (m) { try { seqA = new Function('return ' + m[0].replace(/^export /, '').replace(/^function seq166/, 'function'))(); } catch (e) { seqA = null; } }
const voce = { ev: 'chronicle', min: 5, ts: 123, t: 4, npd: 2.0, bax: 50 };
const outA = seqA ? seqA([voce, { ev: 'corpi232', attesaMs: 990 }]) : null;
esiti.push({ nome: 'A seq166 toglie solo ts/t (npd resta)', ok: !!outA && outA.length === 1 && outA[0].npd === 2.0 && !('ts' in outA[0]) && !('t' in outA[0]),
  info: outA ? JSON.stringify(outA) : 'seq166 non trovata' });
// B · nessuna esclusione di npd nel codice dei guardiani
const colpe = [];
for (const g of GUARDIANI) {
  let s = leggi(g + '.mjs'); if (ROSSO && g === 'ingresso-294') s = s.replace(/const CAMPI_TESTIMONE_694 = \[[^\]]*\];/, PRIMA_294);
  const c = codice(s);
  if (/!==\s*['"]npd['"]/.test(c) || /CAMPI_TESTIMONE_694\s*=\s*\[[^\]]*['"]npd['"]/.test(c) || /delete\s+\w+\.npd\b/.test(c)) colpe.push(g);
}
const sq = codice(seqSrc); if (/!==\s*['"]npd['"]/.test(sq)) colpe.push('lib/partita-166');
esiti.push({ nome: 'B nessun guardiano esclude npd dal confronto', ok: colpe.length === 0, info: colpe.length ? 'escludono: ' + colpe.join(', ') : `${GUARDIANI.length} guardiani + seq166 puliti` });
// C · npd letto dalle posizioni confermate
const src15 = fs.readFileSync(path.join(D, '../../src/15-live-match.jsx'), 'utf8');
esiti.push({ nome: 'C src/15 legge npd dal motore (_npdM756)', ok: /npd:\(function\(\)\{[\s\S]{0,900}const _gm756=_npdM756\(\);/.test(src15) && /const _npdM756=\(forza\)=>/.test(src15), info: 'giro 756' });
const statico = esiti.every(e => e.ok);
for (const e of esiti) console.log(`${e.ok ? '✅' : '❌'} ${e.nome} — ${e.info}`);
if (ROSSO || process.env.CPM_SOLO756 === 'statico') {
  console.log(`${ROSSO ? 'STATICO, BRACCIO ROSSO (CPM_NO_G756=1, testo di prima)' : 'STATICO'} → ${statico ? 'VERDE' : 'ROSSO'}`); process.exit(statico ? 0 : 1);
}
/* ---------------- partite ---------------- */
const { apriCarriera166, apriPrompt166, gioca166 } = await import(pathToFileURL(path.join(D, 'lib/partita-166.mjs')).href);
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const MIN = +(process.env.CPM_MIN756 || 20), NOME = process.env.CPM_NOME756 || 'Ettore Malvasi';
async function pagina(rosso, vel) {
  const init = rosso ? { __CPM_NPD699: 1, __CPM_NO_G756: 1 } : { __CPM_NPD699: 1 };
  const o = await apriCarriera166({ init, nome: NOME, vel });
  try { await apriPrompt166(o.page, null, 'starter'); const g = await gioca166(o.page, 'intera', { fermaAlMinuto: MIN, tetto: 300000 });
    return { righe: g.ev.filter(e => e && e.ev === 'chronicle').map(e => ({ min: e.min, txt: String(e.txt || '').slice(0, 40), npd: e.npd, npdM: e.npdM })), minMax: g.minMax, errs: o.errs.length };
  } finally { await o.b.close().catch(() => {}); o.srv.close(); }
}
async function braccio(rosso) {
  const [a, b] = await Promise.all([pagina(rosso, '1'), pagina(rosso, '2')]);
  const n = Math.min(a.righe.length, b.righe.length); let cronaca = a.righe.length > 0, div = [], fuori = [];
  for (let k = 0; k < n; k++) { const x = a.righe[k], y = b.righe[k];
    if (x.min !== y.min || x.txt !== y.txt) { cronaca = false; break; }
    if (x.npd !== y.npd) div.push(`${x.min}' ${x.npd}≠${y.npd}`); }
  for (const [lab, P] of [['1x', a], ['2x', b]]) for (const r of P.righe) if (r.npd !== r.npdM) fuori.push(`${lab} ${r.min}' ${r.npd}≠${r.npdM}`);
  return { righe: n, min: [a.minMax, b.minMax], cronacaUguale: cronaca, campo: a.righe.some(r => r.npdM !== undefined && r.npdM !== null), npdDiversi: div, fuoriDalMotore: fuori, errori: a.errs + b.errs };
}
const t0 = Date.now(); const colpeP = []; if (!statico) colpeP.push('statico rosso');
const V = await braccio(false); console.log('VERDE ' + JSON.stringify(V));
if (!V.campo || V.righe < 10 || !V.cronacaUguale) colpeP.push(`verde non giudicato (righe ${V.righe}, cronaca uguale ${V.cronacaUguale}, campo ${V.campo})`);
else { if (V.npdDiversi.length) colpeP.push('verde: npd diverso fra 1x e 2x: ' + V.npdDiversi.join(' · ')); if (V.fuoriDalMotore.length) colpeP.push('verde: npd diverso dal motore: ' + V.fuoriDalMotore.join(' · ')); }
if (V.errori) colpeP.push('verde: ' + V.errori + ' errori di pagina');
const R = await braccio(true); console.log('ROSSO ' + JSON.stringify(R));
if (!R.campo || R.righe < 10) colpeP.push('rosso non giudicato (righe ' + R.righe + ')');
else if (!R.fuoriDalMotore.length) colpeP.push('rosso: con le confermate del 699 nessuna riga diversa dal motore — il guardiano e\' cieco');
const s0 = ((Date.now() - t0) / 1000) | 0;
console.log(`MISURA — verde: ${V.righe} righe, npd diversi fra velocita' ${V.npdDiversi.length}, fuori dal motore ${V.fuoriDalMotore.length} · rosso: fuori dal motore ${R.fuoriDalMotore.length} (${R.fuoriDalMotore.slice(0, 4).join(' · ')}), diversi fra velocita' ${R.npdDiversi.length} · ${s0} s`);
if (colpeP.length) { console.log('❌ npd-756 ROSSO\n  - ' + colpeP.join('\n  - ')); process.exit(1); }
console.log('✅ npd-756 VERDE — statico 3/3 · npd uguale a 1x e 2x e uguale al motore · il rosso (confermate del 699) cade');
