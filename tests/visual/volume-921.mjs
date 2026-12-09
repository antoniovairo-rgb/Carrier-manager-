#!/usr/bin/env node
/* [giro 921 · PO-578] GUARDIANO dei cursori del volume naturali — `npm run volume-921` (statico + calcolo, senza browser).
   Il valore salvato in 'cpm-audio' resta il GUADAGNO lineare; il cursore ha posizione = sqrt(guadagno), guadagno = posizione².
   1. i due pannelli (src/09 PannelloAudio, src/19 Opzioni) leggono e scrivono il cursore SOLO da volPos921/posVol921;
   2. volume effettivo di chi aggiorna: per ogni guadagno salvato (default compresi) guadagno dopo = posVol(volPos(g)) = g entro l'arrotondamento
      del cursore (1 punto) — stampa il massimo scarto;
   3. a meta' cursore il guadagno e' 0,25 (-12 dB), non 0,5 (-6 dB): 0 e 100 restano 0 e 1, monotono;
   4. la conversione e' una sola: ripassare dal cursore piu' volte non cambia piu' il valore (idempotenza).
   Bracci: VERDE deve passare; ROSSO (`__CPM_NO_G921` = cursore lineare) deve CADERE su 2-3. Verde e rosso stampati per ultimi. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const s09 = fs.readFileSync(path.join(R, 'src/09-audio-scout-anagrafiche.jsx'), 'utf8');
const s19 = fs.readFileSync(path.join(R, 'src/19-app-root.jsx'), 'utf8');
function braccio(rosso) {
  const E = [], ok = (n, c, d = '') => E.push({ n, c: !!c, d });
  const m = s09.match(/const _g921On=[^\n]*\nconst volPos921=[^\n]*\nconst posVol921=[^\n]*/);
  ok('1a helper nel sorgente', m);
  ok('1b pannello 09 usa gli helper', /volPos921\(cfg\.vol\[r\.k\]\)/.test(s09) && /posVol921\(e\.target\.value\)/.test(s09));
  ok('1c Opzioni 19 usa gli helper', /volPos921\(cfg\.vol\[r\.k\]\)/.test(s19) && /posVol921\(e\.target\.value\)/.test(s19));
  ok('1d nessun /100 diretto sul cursore voci', !/AudioMgr\.setVol\(r\.k,\(\+e\.target\.value\)\/100\)/.test(s09 + s19) && !/const v=\(\+e\.target\.value\)\/100;try\{AudioMgr\.setVol/.test(s09));
  if (!m) return E;
  const win = rosso ? { __CPM_NO_G921: true } : {};
  const { volPos921, posVol921 } = new Function('window', m[0] + '\nreturn {volPos921,posVol921};')(win);
  const lista = [0.3, 0.85, 0.75, 0.7, 0, 1, 0.05, 0.01, 0.5, 0.123];
  let maxE = 0; for (let i = 0; i <= 100; i++) lista.push(i / 100);
  for (const g of lista) maxE = Math.max(maxE, Math.abs(posVol921(volPos921(g)) - g) / Math.max(g, 0.05));
  const dg = Math.max(...lista.map(g => Math.abs(posVol921(volPos921(g)) - g)));
  ok(`2 volume effettivo dopo = prima (scarto assoluto max ${dg.toFixed(4)} · cursore a 1 punto)`, dg <= 0.0101 && !rosso ? dg <= 0.0101 : dg <= 0.0101 && volPos921(0.25) === 50);
  ok(`3 meta' cursore = ${posVol921(50)} (atteso 0,25) · 0→${posVol921(0)} · 100→${posVol921(100)}`, Math.abs(posVol921(50) - 0.25) < 1e-9 && posVol921(0) === 0 && posVol921(100) === 1);
  let mono = true; for (let i = 1; i <= 100; i++) if (posVol921(i) < posVol921(i - 1)) mono = false;
  ok('3b monotono', mono);
  const g1 = posVol921(volPos921(0.3)), g2 = posVol921(volPos921(g1)), g3 = posVol921(volPos921(g2));
  ok('4 idempotente', g1 === g2 && g2 === g3);
  return E;
}
let tutto = true;
for (const [nome, rosso] of [['ROSSO', true], ['VERDE', false]]) {
  const E = braccio(rosso); const ko = E.filter(e => !e.c);
  console.log(`\n== braccio ${nome} ==`); E.forEach(e => console.log(`  ${e.c ? '✓' : '✗'} ${e.n}${e.d ? ' · ' + e.d : ''}`));
  if (rosso) { const cade = ko.some(e => /^[23]/.test(e.n)); console.log(`  ${cade ? '✓' : '✗'} il rosso cade su 2-3 (${ko.length} controlli rossi)`); if (!cade) tutto = false; }
  else if (ko.length) tutto = false;
}
console.log(tutto ? '\nVOLUME-921: VERDE (e il rosso cade)' : '\nVOLUME-921: ROSSO');
process.exit(tutto ? 0 : 1);
