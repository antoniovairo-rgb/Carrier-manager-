#!/usr/bin/env node
/* [giro 557 PO-748 «controlli lunghi a 2×, secondo gruppo»: seguito del giro 541] GUARDIANO STATICO (~1 s, niente browser).
   Stessa misura del giro 541: il gioco accetta solo MATCH_SPEEDS = [1, 1.5, 2] (src/15, readMatchSpeed) e riscrive a 1 una preferenza
   fuori lista, quindi un controllo che scrive `cpm-match-speed = '4'` gioca a 1×. Il giro 557 ha passato a '2' i controlli di ELENCO_557
   (i piu' lunghi secondo DURATE-GUARDIANI.json, ciascuno rigiocato verde+rosso a 2× sul banco: docs/sviluppo/RAPPORTO-giro557.md).
   VERDE: (1) premessa sul readMatchSpeed VERO ('4' → 1, '2' → 2); (2) ogni controllo di ELENCO_557 scrive SOLO velocita' che il gioco tiene
   e almeno una volta '2'. Censimento informativo degli script che scrivono ancora '4' (esclusi i dichiarati FUORI_557, col motivo).
   ROSSO (CPM_NO_G557=1, o __CPM_NO_G557=1): legge i controlli di ELENCO_557 da main prima del giro (0554b4e, che scrivono '4') e deve
   uscire rosso. Il guardiano fa da se' la prova del rosso a ogni esecuzione.
   Uso: node controlli-lunghi-557.mjs  (npm run controlli-lunghi-557) */
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { spawnSync } from 'node:child_process';
const QUI = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(QUI, '../..');
const BASE = '0554b4e', ROSSO = process.env.CPM_NO_G557 === '1' || process.env.__CPM_NO_G557 === '1';
export const ELENCO_557 = ['esiti-218', 'chiusura-99', 'scene-221', 'colori-286', 'schede-234', 'patto-238', 'tempo-138', 'schede-259', 'intercetto-291', 'recupero-202', 'piedi-203', 'gesti-scena-p1b', 'ripresa-202', 'esito-280', 'testata-209', 'tabellino-216', 'post-210', 'catalogo-022'];
/* lasciati a '4' di proposito in questo giro (dichiarati, col motivo: vedi il rapporto) */
export const FUORI_557 = { 'gol-eroe-154': 'il giro 392 (D2) lo ha lasciato a 1×: k7 non valido sul banco anche a 1×; rosso noto del runner', 'difesa-220-misura': 'lo stesso file serve difesa-220-scena, rosso noto sul banco: a 2× non si puo\' dire «stesso esito»', 'schede-260': 'rosso noto sul banco (ROSSI-DICHIARATI): il 2× non si puo\' provare contro un verde', 'pagella-75': 'rosso noto sul banco (ROSSI-DICHIARATI)', 'giornale-244': 'rosso noto sul banco (ROSSI-DICHIARATI)', 'possesso-209': 'rosso noto sul banco (ROSSI-DICHIARATI)' };
const ELENCO_392 = ['assist-nome-98', 'nomi-219', 'difesa-220', 'assist-298'];/* gia' passati dal giro 541 (copia: importare quel file lo eseguirebbe) */
const g = [];
/* (1) la premessa, sul codice vero */
const src = fs.readFileSync(path.join(ROOT, 'src/15-live-match.jsx'), 'utf8');
const a = src.indexOf('const MATCH_SPEEDS='), z = src.indexOf('return 1;}catch(_e){return 1;}}', a);
let tiene = null;
if (a < 0 || z < 0) g.push('src/15: MATCH_SPEEDS/readMatchSpeed non trovati (premessa non giudicata)');
else {
  const store = {}; const ctx = { localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } } }; vm.createContext(ctx);
  vm.runInContext(src.slice(a, z + 'return 1;}catch(_e){return 1;}}'.length).replace('const MATCH_SPEEDS', 'var MATCH_SPEEDS') + ';var _rd=readMatchSpeed;', ctx);
  tiene = v => { store['cpm-match-speed'] = String(v); return ctx._rd(); };
  const q = tiene('4'), d = tiene('2');
  if (q !== 1) g.push(`premessa: readMatchSpeed('4') = ${q}, non 1 (il gioco accetta 4: la leva va rimisurata)`);
  if (d !== 2) g.push(`premessa: readMatchSpeed('2') = ${d}, non 2`);
  console.log(`premessa: MATCH_SPEEDS = ${JSON.stringify(ctx.MATCH_SPEEDS)} · '4' → ${q} · '2' → ${d}`);
}
/* le velocita' scritte da un controllo: localStorage.setItem('cpm-match-speed', 'X') e localStorage['cpm-match-speed'] = 'X' */
const RE = /cpm-match-speed['"]\s*(?:,\s*|\]\s*=\s*)(?:String\()?['"]?([0-9.]+)/g;
const velDi = t => [...t.matchAll(RE)].map(m => m[1]);
const script = JSON.parse(fs.readFileSync(path.join(QUI, 'package.json'), 'utf8')).scripts;
const fileDi = n => { const m = (script[n] || '').match(/node ([\w.-]+\.mjs)/); return m ? m[1] : null; };
const testo = f => ROSSO ? spawnSync('git', ['show', `${BASE}:tests/visual/${f}`], { cwd: ROOT, encoding: 'utf8' }).stdout : fs.readFileSync(path.join(QUI, f), 'utf8');
/* (2) i controlli passati dalla leva */
for (const n of ELENCO_557) {
  const f = fileDi(n); if (!f) { g.push(`${n}: nessuno script npm (non giudicato)`); continue; }
  const t = testo(f); if (!t) { g.push(`${n}: ${f} non leggibile${ROSSO ? ' alla base ' + BASE : ''} (non giudicato)`); continue; }
  const v = velDi(t); if (!v.length) { g.push(`${n}: ${f} non scrive cpm-match-speed (non giudicato)`); continue; }
  const riscritte = tiene ? v.filter(x => tiene(x) !== +x) : [];
  if (riscritte.length) g.push(`${n}: scrive cpm-match-speed = ${[...new Set(riscritte)].join(', ')}, che il gioco riscrive a 1 (gioca a 1×, non piu' veloce)`);
  if (!v.includes('2')) g.push(`${n}: nessuna velocita' '2' (scritte: ${v.join(', ')})`);
  console.log(`${n} (${f}): velocita' scritte ${v.join(', ')}`);
}
/* censimento informativo */
const altri = [];
for (const f of fs.readdirSync(QUI).filter(f => f.endsWith('.mjs') && !/^controlli-lunghi-/.test(f))) {
  const v = velDi(fs.readFileSync(path.join(QUI, f), 'utf8')); const r = tiene ? [...new Set(v.filter(x => tiene(x) !== +x))] : [];
  if (r.length && !ELENCO_557.some(n => fileDi(n) === f) && !ELENCO_392.some(n => fileDi(n) === f)) altri.push(f + '(' + r.join('/') + ')' + (FUORI_557[f.replace(/\.mjs$/, '')] ? ' [fuori: ' + FUORI_557[f.replace(/\.mjs$/, '')] + ']' : '')); }
console.log(`informativo: ${altri.length} altri script scrivono ancora una velocita' che il gioco riscrive a 1 (non passati: ognuno va provato verde+rosso a 2× prima): ${altri.join(', ')}`);
if (g.length) { console.log(`❌ controlli-lunghi-557${ROSSO ? ' (rosso CPM_NO_G557: controlli della base ' + BASE + ')' : ''}`); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log(`✅ controlli-lunghi-557 verde: ${ELENCO_557.length} controlli giocano davvero a 2× (premessa sul readMatchSpeed vero)`);
/* prova del rosso nello stesso giro: lo stesso guardiano sui controlli della base deve uscire rosso, e per il motivo giusto */
if (!process.env.CPM_557_FIGLIO) {
  const r = spawnSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, CPM_NO_G557: '1', CPM_557_FIGLIO: '1' }, encoding: 'utf8' });
  const out = (r.stdout || '') + (r.stderr || ''); const visto = ELENCO_557.filter(n => out.includes(`${n}: scrive cpm-match-speed = 4`));
  if (r.status !== 1 || visto.length !== ELENCO_557.length) { console.log(`❌ controlli-lunghi-557: il rosso (CPM_NO_G557=1) non si vede (uscita ${r.status}, velocita' fuori lista viste in ${visto.length}/${ELENCO_557.length})`); console.log(out.slice(-800)); process.exit(1); }
  console.log(`✅ e il rosso si vede: con CPM_NO_G557=1 (controlli della base ${BASE}) ${visto.length}/${ELENCO_557.length} scrivono '4' e giocano a 1×`);
}
