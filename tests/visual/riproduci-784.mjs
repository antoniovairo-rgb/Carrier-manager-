#!/usr/bin/env node
/* [giro 784 · PO-1000] GUARDIANO «la scena del gioco vero nasce dal pallone del motore» — `npm run riproduci-784` (~3 min).
   MISURATO (sonda-784): «Tobia Ferrante» (seme 7300) diverge a 1× sul treno dell'8/12 e in locale sotto carico (2 giri su ~64)
   alla voce 105 (30'): la scena del 29' faceva nascere l'eroe dal bersaglio del pallone del gioco fluido, che all'apertura vale
   65,052/41,829 o 65,145/41,834 secondo il tempo reale (il motore dice 65,25/43,69 in tutti i giri). Quella posizione entra nel
   motore (xgPunto, probEroe, riprendi) e da li' 3-2 invece di 0-3.
   A. STATICO: src/15 calcola il punto dallo stato del motore (`_mot784`) prima del vecchio bersaglio, con interruttore e
      gancio di collaudo.
   B. PARTITE (carriera vera, ?cpmtest, pilota seedato, fino al 40'): «Tobia Ferrante» a 1× senza nulla e a 2× con il gancio
      `__CPM_SPOSTA784=0,3` (il bersaglio trovato dalla messa in scena spostato di 0,3, cioe' la differenza misurata provocata
      apposta). VERDE: libro mastro identico fino al 37' (seq166) e il testimone dice che la scena del 29' nasce sul pallone del
      motore. ROSSO (`__CPM_NO_G784`): le due partite si separano.
   «Non giudicato» (pagina che non monta, partita non arrivata al 40', meno di 2 scene, nessun testimone nel verde) = rosso.
   Uso: CPM_CHROME=/opt/pw-browsers/chromium node riproduci-784.mjs   ·  CPM_NO_G784=1 legge il testo di prima (A cade). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { apriCarriera166, apriPrompt166, gioca166, seq166 } from './lib/partita-166.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const QUI = path.dirname(fileURLToPath(import.meta.url)); const ROOT = path.resolve(QUI, '../..');
const NOME = 'Tobia Ferrante', FERMA = 40, CONFR = 37, SPOSTA = 0.3;

/* ---------------- A. statico ---------------- */
let s15 = fs.readFileSync(path.join(ROOT, 'src/15-live-match.jsx'), 'utf8');
if (process.env.CPM_NO_G784 === '1') s15 = s15.replace(/const _pv=_mot784\|\|\(/, 'const _pv=(');
const st = [];
const ok = (n, c, i) => st.push({ n, ok: !!c, i: i || '' });
ok('A1 il punto di nascita prende prima il pallone del motore', /const _pv=_mot784\|\|\(\(_g175&&_isChain&&settle175Ref\.current\)/.test(s15));
const blk = (s15.match(/const _mot784=\(\(\)=>\{[\s\S]*?\}\)\(\);/) || [''])[0];
ok('A2 lo stato del motore con la regola dello specchio (arco, volo, pallone), esclusi incatenate, forzate e interruttore', blk.length > 300 && /_M784\.stato\(\)/.test(blk) && /_s784\.arco&&_s784\.arco\.to/.test(blk) && /_s784\.poss\.stato==="volo"/.test(blk) && /_isChain\|\|\(_forceSeqRef\.current\|0\)>0/.test(blk) && /__CPM_NO_G784/.test(blk), `blocco ${blk.length} car.`);
ok('A3 il gancio di collaudo vive solo sotto ?cpmtest', /if\(_CPM_TEST&&typeof window!=='undefined'&&\+window\.__CPM_SPOSTA784&&!_isChain/.test(s15));

/* ---------------- B. partite ---------------- */
async function partita(init, vel, k) {
  const A = await apriCarriera166({ init, nome: NOME, vel, reseed: 1000 + 77 * k });
  let r = { ev: [] };
  try {
    if (!A.W) throw new Error('nessuna settimana con giornata di lega');
    await apriPrompt166(A.page);
    r = await gioca166(A.page, 'intera', { seme: 7300, tetto: 420000, fermaAlMinuto: FERMA });
    r.w = await A.page.evaluate(() => window.__CPM_W784 || []).catch(() => []);
  } catch (e) { r.note = ['flusso: ' + String(e.message).slice(0, 140)]; }
  const errs = A.errs.slice(0, 3); await A.b.close(); A.srv.close();
  return { vel, minMax: r.minMax || 0, scene: r.scene || 0, seq: seq166(r.ev || []), w: r.w || [], errs, note: r.note || [] };
}
const fino = x => { const j = x.findIndex(e => (e.min | 0) > CONFR); return j < 0 ? x : x.slice(0, j); };
const diff = (a, b) => { const A = fino(a), B = fino(b); for (let i = 0; i < Math.max(A.length, B.length); i++) if (JSON.stringify(A[i]) !== JSON.stringify(B[i])) return { i, a: A[i] || null, b: B[i] || null }; return null; };
async function braccio(rosso) {
  const base = rosso ? { __CPM_NO_G784: true } : {};
  const P = await Promise.all([partita(base, '1', 0), partita({ ...base, __CPM_SPOSTA784: SPOSTA }, '2', 1)]);
  const giud = P.every(p => p.minMax >= FERMA && p.scene >= 2 && p.seq.length >= 60 && p.errs.length === 0);
  const nasce = P[0].w.find(x => x.hl === 1) || null;
  return { P, giud, d: diff(P[0].seq, P[1].seq), nasce };
}
const SOLO = process.env.CPM_G784_SOLO || '';
const [V, R] = await Promise.all([SOLO === 'rosso' ? null : braccio(false), SOLO === 'verde' ? null : braccio(true)]);
const riga = b => b.P.map(p => `${p.vel}× ${p.seq.length}v ${p.minMax}' ${p.scene}sc${p.errs.length ? ' errori ' + p.errs.join(' ') : ''}${p.note.length ? ' ' + p.note.join(' ') : ''}`).join(' · ') +
  (b.d ? ` · prima differenza alla voce ${b.d.i}: ${JSON.stringify(b.d.a).slice(0, 100)} ≠ ${JSON.stringify(b.d.b).slice(0, 100)}` : ' · identiche');
console.log('A. STATICO'); for (const x of st) console.log(`  ${x.ok ? '✓' : '✗'} ${x.n}${x.i ? ' — ' + x.i : ''}`);
if (V) console.log(`B. VERDE — 1× senza nulla · 2× col bersaglio spostato di ${SPOSTA} (fino al ${CONFR}')\n  ${riga(V)}\n  testimone scena del 29': ${JSON.stringify(V.nasce)}`);
if (R) console.log(`B. ROSSO (__CPM_NO_G784) — stesse due partite\n  ${riga(R)}`);
const statico = st.every(x => x.ok);
const passaVerde = !!V && statico && V.giud && !V.d && !!V.nasce && Math.abs(V.nasce.x - 65.25) < 0.01 && Math.abs(V.nasce.y - 43.69) < 0.01;
const cadeRosso = !!R && R.giud && !!R.d;
console.log(`MISURA — verde: ${V ? (V.giud ? (V.d ? 'si separano' : 'identiche') : 'NON GIUDICATO') : '—'} · rosso: ${R ? (R.giud ? (R.d ? 'si separano alla voce ' + R.d.i : 'identiche') : 'NON GIUDICATO') : '—'}`);
console.log(`VERDE: ${passaVerde ? 'PASSA' : 'NON PASSA'}`);
console.log(`ROSSO: ${cadeRosso ? 'CADE (come deve): senza il giro 784 il punto di nascita segue il tempo reale' : 'NON CADE come deve — il guardiano e\' cieco'}`);
process.exit(passaVerde && cadeRosso ? 0 : 1);
