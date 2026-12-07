#!/usr/bin/env node
/* [giro 696 PO-862] GUARDIANO STATICO DEI NOMI DEGLI SCRITTORI DEL PALLONE. Niente browser: legge src/.
   Ogni fotogramma il gioco scrive in sr.current._ws524 il codice di chi ha mosso il pallone (src/12); la bozza del taccuino
   (src/10, _WS524) traduce il codice in un nome. Un codice senza nome finiva nella nota come numero nudo («scrittore: 33»).
   A. ogni assegnazione `._ws524=<numero>` in src/*.jsx ha il suo nome nella bozza (lista + Object.assign del giro 696);
   B. nessuna assegnazione di _ws524 con un valore non letterale (non si potrebbe giudicare);
   C. nessun nome vuoto o doppio.
   Verde col verde, rosso col rosso: con CPM_NO_G696=1 src/ si legge dalla base del giro (5b8061b8, prima del giro 696) e il
   guardiano DEVE uscire rosso.   npm run nomi-scrittori-696   (< 1 s) */
import fs from 'node:fs'; import path from 'node:path';
import { execFileSync } from 'node:child_process';
const QUI = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(QUI, '../..');
const NO = process.env.CPM_NO_G696 === '1', BASE = process.env.CPM_G696_BASE || '5b8061b8';
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] });
const FILE = NO ? git('ls-tree', '--name-only', BASE, 'src/').split('\n').filter(f => /\.jsx$/.test(f))
  : fs.readdirSync(path.join(ROOT, 'src')).filter(f => /\.jsx$/.test(f)).map(f => 'src/' + f);
const leggi = rel => NO ? git('show', `${BASE}:${rel}`) : fs.readFileSync(path.join(ROOT, rel), 'utf8');
let fall = 0; const ok = (c, m) => { console.log(`${c ? '✅' : '❌'} ${m}`); if (!c) fall++; };
if (NO) console.log(`(CPM_NO_G696=1: src letta da ${BASE}, prima del giro 696 — il guardiano deve uscire rosso)`);

const codici = new Map(), strani = [];
let testo10 = null;
for (const f of FILE) {
  const s = leggi(f);
  if (/const _WS524=/.test(s)) testo10 = s;
  for (const m of s.matchAll(/\._ws524\s*=(?!=)\s*([^;,)&|]*)/g)) {
    const v = m[1].trim(), riga = s.slice(0, m.index).split('\n').length;
    if (/^\d+$/.test(v)) { const n = +v; if (!codici.has(n)) codici.set(n, []); codici.get(n).push(`${f}:${riga}`); }
    else strani.push(`${f}:${riga} «${v.slice(0, 40)}»`);
  }
}
ok(!!testo10, 'la bozza del taccuino (const _WS524) esiste in src/');
const nomi = {};
if (testo10) {
  const lista = testo10.match(/const _WS524=\[([^\]]*)\];/);
  ok(!!lista, 'lista _WS524 leggibile');
  if (lista) [...lista[1].matchAll(/"([^"]*)"/g)].forEach((m, i) => { nomi[i] = m[1]; });
  const agg = testo10.match(/Object\.assign\(_WS524,\{([^}]*)\}\)/);
  if (agg) for (const m of agg[1].matchAll(/(\d+)\s*:\s*"([^"]*)"/g)) nomi[+m[1]] = m[2];
}
console.log(`\ncodici scritti in src: ${[...codici.keys()].sort((a, b) => a - b).join(' ')}`);
console.log('\n== A. ogni codice ha il suo nome ==');
for (const n of [...codici.keys()].sort((a, b) => a - b)) {
  if (n === 0) continue;/* 0 = nessuno scrittore (azzeramento per fotogramma) */
  const nm = nomi[n];
  ok(typeof nm === 'string' && nm.length > 0 && nm !== '—', `codice ${n} → ${nm ? '«' + nm + '»' : 'SENZA NOME'} (${codici.get(n)[0]})`);
}
console.log('\n== B. nessun valore non letterale ==');
ok(strani.length === 0, strani.length ? `assegnazioni non giudicabili: ${strani.join(' · ')}` : 'tutte le assegnazioni di _ws524 sono numeri letterali');
console.log('\n== C. nomi unici ==');
const vals = Object.entries(nomi).filter(([k]) => +k > 0).map(([, v]) => v);
const dop = vals.filter((v, i) => vals.indexOf(v) !== i);
ok(dop.length === 0, dop.length ? `nomi doppi: ${dop.join(', ')}` : `${vals.length} nomi, nessun doppione`);
console.log(`\n${fall ? '❌ ROSSO' : '✅ VERDE'} — nomi-scrittori-696${NO ? ' (braccio rosso CPM_NO_G696)' : ''}: ${fall} controlli falliti`);
process.exit(fall ? 1 : 0);
