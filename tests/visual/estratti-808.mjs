#!/usr/bin/env node
/* GUARDIANO giro 808 (PO-1045) — «un blocco estratto dal sorgente non usa nomi che nel sandbox non esistono».
   Il modello analitico (tests/situations-3d-validation.js) ESTRAE blocchi di codice dal gioco e li valuta con eval
   in uno scope che non e' quello del gioco. Se il gioco comincia a leggere un nome che vive solo in cima al sorgente,
   il blocco lancia «X is not defined» solo quando quel ramo gira: due volte e' costato un rosso a valle, scoperto tardi
   (gestoDi, 7.554: 218 combinazioni su 573; _CPM_TEST, giro 799: gi5 e gi58, rosso nel quick-gate e nel gate completo).
   Qui lo si vede SUBITO e per nome, senza far girare nessun ramo: il modello scrive il testo degli estratti
   (CPM_DUMP_ESTRATTI), un parser ne legge i riferimenti e si elencano i nomi liberi che non sono globali di node.
   Statico, ~2 s, senza browser.
   Rosso: CPM_NO_G808=1 rimette il sandbox del giro 799 (CPM_NO_G799=1, senza _CPM_TEST) e in aggiunta prova
   l'analizzatore su un frammento con un nome inventato: il guardiano deve vedere entrambi. */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { createRequire } from 'node:module'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ROSSO = process.env.CPM_NO_G808 === '1';
const B = require('@babel/standalone').packages;
const GLOBALI = new Set(Object.getOwnPropertyNames(globalThis)); // il sandbox gira nello stesso globale di node

/** Nomi LETTI e mai dichiarati nel testo. Non contano: i nomi che il testo interroga con `typeof X` (la guardia che il gioco stesso
 *  mette per i sandbox: `ball`, `sr`, `_G582`, `window`; le letture accanto sono protette da `&&`/`||`) e i nomi che il testo SCRIVE con un assegnamento (in modo sloppy creano
 *  il globale: `ballArcProf`, `passTargetMesh`). Limite dichiarato: una lettura PRIMA della prima scrittura non si vede. */
export function nomiLiberi(codice) {
  const ast = B.parser.parse(codice, { sourceType: 'script', errorRecovery: false });
  const letti = new Set(), scritti = new Set(), guardati = new Set();
  B.traverse.default(ast, {
    AssignmentExpression(p) { const l = p.node.left; if (l.type === 'Identifier' && !p.scope.hasBinding(l.name, true)) scritti.add(l.name); },
    ReferencedIdentifier(p) {
      const n = p.node.name; if (p.scope.hasBinding(n, true)) return;
      const g = p.parent; if (g.type === 'UnaryExpression' && g.operator === 'typeof' && g.argument === p.node) { guardati.add(n); return; }
      letti.add(n);
    },
  });
  return [...letti].filter(n => !GLOBALI.has(n) && !scritti.has(n) && !guardati.has(n)).sort();
}

function estratti() {
  const f = path.join(os.tmpdir(), `estratti-808-${process.pid}.json`);
  const env = { ...process.env, CPM_DUMP_ESTRATTI: f };
  if (ROSSO) env.CPM_NO_G799 = '1';
  const r = spawnSync(process.execPath, [path.join(R, 'tests', 'situations-3d-validation.js')], { env, encoding: 'utf8' });
  if (r.status !== 0 || !fs.existsSync(f)) { console.error('FATAL: il modello non ha scritto gli estratti\n' + (r.stderr || r.stdout)); process.exit(2); }
  const o = JSON.parse(fs.readFileSync(f, 'utf8')); fs.unlinkSync(f); return o;
}

const blocchi = estratti();
const NOMI = { combo: 'S/A/SITUATIONS/deriveIntent/hlBallState/deriveHL', arc: 'blocco-arco + GESTI/gestoDi' };
let trovati = [];
for (const [k, testo] of Object.entries(blocchi)) {
  if (typeof testo !== 'string' || testo.length < 1000) { console.error(`FATAL: estratto «${k}» vuoto o troppo corto (${(testo || '').length} caratteri)`); process.exit(2); }
  for (const n of nomiLiberi(testo)) trovati.push(`${NOMI[k] || k}: «${n}» non definito nel sandbox`);
}
// l'analizzatore guarda davvero: un nome inventato dentro una funzione mai chiamata deve uscire
const prova = nomiLiberi('(function(a){ var b=a+1; function f(){ return nomeInventato808 + b + Math.max(1,2); } })');
const analizzatoreVede = prova.length === 1 && prova[0] === 'nomeInventato808';
console.log(`\n=== ESTRATTI: NOMI LIBERI${ROSSO ? ' · BRACCIO ROSSO (CPM_NO_G808)' : ''} ===`);
console.log(`  blocchi guardati: ${Object.entries(blocchi).map(([k, t]) => `${k} (${t.length} car.)`).join(' · ')}`);
console.log(trovati.length ? trovati.map(x => '  ' + x).join('\n') : '  nessun nome libero oltre ai globali di node');
console.log(`  analizzatore su frammento con nome inventato: ${analizzatoreVede ? 'lo vede' : 'NON lo vede'}`);
if (!analizzatoreVede) { console.log('❌ ROSSO: l\'analizzatore e\' cieco'); process.exit(1); }
const verde = trovati.length === 0;
if (ROSSO) { console.log(verde ? '❌ ROSSO NON VISTO: il guardiano non guarda' : '✅ rosso visto (atteso)'); process.exit(verde ? 1 : 0); }
console.log(verde ? '✅ VERDE' : '❌ ROSSO'); process.exit(verde ? 0 : 1);
