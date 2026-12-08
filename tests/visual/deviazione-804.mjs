#!/usr/bin/env node
/* [giro 804 · PO-1050] GUARDIANO «la deviazione decisa dal motore si vede in campo» — `npm run deviazione-804`.
   MISURATO (misura-804, partite vere col banco messo come il gioco: __CPM_PRESENT + __CPM_CINE, corpi accesi, 2x): dopo il giro 796 il
   motore decide la deviazione dalle sue posizioni con l'eroe sul punto della scena; nel 3D la costruzione dell'azione porta l'eroe avanti di
   7-10 u e il difensore che il motore metteva appena davanti a lui (s 0,08-0,30) finisce alle spalle di chi tira: «deviato» in cronaca,
   tiro pulito in campo (3 su 8). Ora (src/12 `_g804`) da hl_result al tiro il difensore del motore corre sul punto della linea
   eroe -> porta, misurata da dove l'eroe tirera' (fine del copione), e il tiro corto (2,5-5 u) si puo' deviare quando decide il motore.
   A. STATICO: la corsa del giro 804 c'e', usa il canale del giro 42 e il punto di fine copione; rosso __CPM_NO_G804.
   B. PARTITE (carriera vera, pilota seedato 7300, 2x, corpi accesi, deviazioni del motore provocate con __CPM_DEV804_LARGO, solo collaudo):
      «Paolo Riva» (fascia 3 m, deviazione al 20'), «Aldo Conti» (3 m, 70'), «Collaudo Salienti» (6 m, 16' e 54'): i casi che erano invisibili
      e uno che si vedeva gia'. Testimone __CPM_VIS804: per ogni deviazione del motore, tocco del 3D (vista) e piede-pallone al tocco (fd).
      VERDE: ogni deviazione del motore (>= 4) mostrata col piede entro 0,6 u dal pallone. ROSSO (__CPM_NO_G804): almeno una non mostrata.
   «Non giudicato» (meno di 4 deviazioni del motore, partita non arrivata al minuto, errori di pagina) = rosso.
   Uso: CPM_CHROME=/opt/pw-browsers/chromium node deviazione-804.mjs · CPM_G804_SOLO=verde|rosso (esce 1: non e' un esito)
        CPM_NO_G804=1 legge il testo senza la regola (A cade). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { apriCarriera166, apriPrompt166, gioca166 } from './lib/partita-166.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const QUI = path.dirname(fileURLToPath(import.meta.url)); const ROOT = path.resolve(QUI, '../..');

/* ---------------- A. statico ---------------- */
let s12 = fs.readFileSync(path.join(ROOT, 'src', '12-three-match-view.jsx'), 'utf8');
if (process.env.CPM_NO_G804 === '1') s12 = s12.replace('((_g804&&_g804.m===pp.mesh)?_g804:null)', 'null');
const st = []; const ok = (n, c) => st.push({ n, ok: !!c });
ok('A1 da hl_result al tiro il difensore del motore ha un punto sulla linea del tiro (fine del copione, frazione del motore 0,45-0,6)',
  /const _g804=\(function\(\)\{try\{if\(!isResult\|\|P\.hlDef\|\|!P\.hlDev796\|\|P\.hlDev796\.ii==null/.test(s12) && /if\(ballArcActive&&ballArcT>0\)return null;/.test(s12)
  && /tlSeg\[j\]\.after\.HERO/.test(s12) && /f=clamp\(\+P\.hlDev796\.s\|\|0\.5,0\.45,0\.6\)/.test(s12));
ok('A2 ci corre col canale del giro 42 (animOne, niente teletrasporto)', /\?pp\.mesh\._rea42:\(\(_g804&&_g804\.m===pp\.mesh\)\?_g804:null\);/.test(s12));
ok('A3 col motore che ha deciso, il tiro corto si puo\' deviare e il punto si cerca lungo la corda dove il suo uomo arriva', /for\(let u=0\.12;u<=0\.701;u\+=0\.04\)\{const v=valuta\(m,u\);if\(v\.ok\)/.test(s12) && /if\(L<\(\(mot796!=null&&!\(typeof window!=='undefined'&&window\.__CPM_NO_G804\)\)\?2\.5:5\)/.test(s12));

/* ---------------- B. partite ---------------- */
const CASI = [{ nome: 'Paolo Riva', largo: 3, ferma: 23 }, { nome: 'Aldo Conti', largo: 3, ferma: 72 }, { nome: 'Collaudo Salienti', largo: 6, ferma: 56 }];
async function partita(c, rosso, k) {
  const init = { __CPM_PRESENT: 1, __CPM_CINE: 1, __CPM_DEV804_LARGO: c.largo, __CPM_VIS804: [], __CPM_REC: 1 };
  if (rosso) init.__CPM_NO_G804 = true;
  const A = await apriCarriera166({ init, nome: c.nome, vel: '2', glb: true, reseed: 1000 + 77 * k });
  let o = { nome: c.nome, vis: [], dev: [], minMax: 0, note: [] };
  try {
    if (!A.W) throw new Error('nessuna settimana con giornata di lega');
    await apriPrompt166(A.page);
    const r = await gioca166(A.page, 'intera', { seme: 7300, tetto: 900000, fermaAlMinuto: c.ferma });
    o.minMax = r.minMax || 0;
    o.dev = await A.page.evaluate(() => (window.__CPM_DEV796 || []).filter(x => x.dev).map(x => x.min));
    o.vis = await A.page.evaluate(() => (window.__CPM_VIS804 || []).map(x => ({ min: x.min, vista: x.vista, fd: x.fd, dmin: x.dmin, chi: x.chi, dArm: x.dArm == null ? null : x.dArm })));
  } catch (e) { o.note.push(String(e.message).slice(0, 140)); }
  o.errs = A.errs.slice(0, 3); await A.b.close(); A.srv.close(); return o;
}
async function braccio(rosso) {
  const P = [];
  for (let i = 0; i < CASI.length; i += 2) P.push(...await Promise.all(CASI.slice(i, i + 2).map((c, j) => partita(c, rosso, i + j))));
  const dev = P.flatMap(p => p.dev.map(m => ({ nome: p.nome, min: m, v: p.vis.find(x => x.min === m) || null })));
  const giud = P.every((p, i) => p.minMax >= CASI[i].ferma && p.errs.length === 0 && !p.note.length) && dev.length >= 4;
  const viste = dev.filter(d => d.v && d.v.vista === 1 && d.v.fd != null && d.v.fd <= 0.6).length;
  return { P, dev, giud, viste };
}
const SOLO = process.env.CPM_G804_SOLO || '';
const V = SOLO === 'rosso' ? null : await braccio(false);
const R = SOLO === 'verde' ? null : await braccio(true);
console.log('A. STATICO'); for (const x of st) console.log(`  ${x.ok ? '✓' : '✗'} ${x.n}`);
const riga = (n, b) => { console.log(`B. ${n}`); for (const p of b.P) console.log(`  ${p.nome}: fino al ${p.minMax}' · deviazioni del motore ${JSON.stringify(p.dev)} · 3D ${JSON.stringify(p.vis)}${p.errs.length ? ' · errori ' + p.errs.join(' ') : ''}${p.note.length ? ' · ' + p.note.join(' ') : ''}`);
  console.log(`  mostrate col piede <= 0,6 u: ${b.viste} su ${b.dev.length}${b.giud ? '' : ' (NON GIUDICATO)'}`); };
if (V) riga('VERDE', V); if (R) riga('ROSSO (__CPM_NO_G804)', R);
const statico = st.every(x => x.ok);
const passaVerde = !!V && statico && V.giud && V.viste === V.dev.length;
const cadeRosso = !!R && R.giud && R.viste < R.dev.length;
console.log(`VERDE: ${passaVerde ? 'PASSA' : 'NON PASSA'}`);
console.log(`ROSSO: ${cadeRosso ? 'CADE (come deve): senza la corsa sulla linea almeno una deviazione del motore non si vede' : 'NON CADE come deve — il guardiano e\' cieco'}`);
process.exit(passaVerde && cadeRosso ? 0 : 1);
