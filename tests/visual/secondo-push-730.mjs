#!/usr/bin/env node
/* [giro 730, PO-874] GUARDIANO «UNA CORSA PER COMMIT, NON PER RAMO» del trenino del giro (statico, niente rete, ≈ 1 s).
   Misurato il 07/12 su rami di prova sviluppo/prova730-*: lo stesso commit spinto su un secondo ramo NON apre una corsa perche'
   GitHub, per un ramo nuovo, calcola i file cambiati dai commit spinti (nessuno: il commit c'era gia') e con un filtro dei percorsi
   una lista vuota vuol dire «non partire». Con paths-ignore: a → corsa, b (stesso sha) → nessuna; senza: c → corsa, d → corsa.
   Comportamento VOLUTO: l'esito sono gli stati DEL COMMIT, che il secondo ramo ha gia'. Questo guardiano tiene insieme le quattro
   cose che lo rendono giusto e non un buco:
     1. filtro dei percorsi solo su docs/** e **\/*.md (un rapporto non riparte e non annulla la corsa del codice);
     2. concorrenza PER RAMO (due rami non si annullano: non e' la concorrenza unica del treno a fermare la seconda corsa);
     3. esito scritto sugli stati del commit (sha), non sul ramo: il secondo ramo li eredita;
     4. workflow_dispatch presente + comando di rilancio scritto nel workflow (se il commit non ha stati, si rilancia a mano).
   Rosso: CPM_NO_G730=1 legge un workflow alterato (concorrenza unica, niente avvio a mano, niente nota) → deve uscire ≠0.
     npm run secondo-push-730 */
import fs from 'node:fs'; import path from 'node:path';
const QUI = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(QUI, '../..');
const NO = process.env.CPM_NO_G730 === '1';
let fall = 0; const ok = (c, m) => { console.log(`${c ? '✅' : '❌'} ${m}`); if (!c) fall++; };
let W = fs.readFileSync(path.join(ROOT, '.github/workflows/trenino-giro-671.yml'), 'utf8');
if (NO) {
  console.log('(CPM_NO_G730=1: workflow alterato dal banco — il guardiano deve uscire ROSSO)');
  W = W.replace(/group:\s*trenino-giro-\$\{\{ github\.ref \}\}/, 'group: treno-guardiani').replace(/\n  workflow_dispatch:\s*\n/, '\n').replace(/#.*giro 730.*\n/g, '');
}
const testa = W.split('\njobs:')[0];
const pi = ((testa.match(/paths-ignore:\s*\[([^\]]*)\]/) || [])[1] || '').split(',').map(x => x.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
ok(JSON.stringify(pi) === JSON.stringify(['docs/**', '**/*.md']), `filtro dei percorsi solo sui documenti: ${JSON.stringify(pi)}`);
ok(/group:\s*trenino-giro-\$\{\{ github\.ref \}\}/.test(testa), 'concorrenza per ramo (trenino-giro-<ref>): due rami non si annullano');
ok(!/group:\s*treno-guardiani/.test(testa), 'non usa la concorrenza unica del treno (treno-guardiani)');
ok(/giro-671\.mjs stati[^\n]*--sha "\$GITHUB_SHA"/.test(W) && /statuses:\s*write/.test(W), 'esito sugli stati del commit (sha), non sul ramo');
ok(/\n  workflow_dispatch:/.test(testa), 'avvio a mano presente (rilancio sul secondo ramo)');
ok(/giro 730/.test(testa) && /trenino-giro-671\.yml\/dispatches -f ref=/.test(testa), 'nota del giro 730 col comando di rilancio scritta nel workflow');
/* [giro 777, PO-972] STESSO FILTRO SUL TRENO DI lavoro/**: voluto anche li' (un lavoro/<n> nato sulla punta di main non ha niente da giudicare;
   le unioni sono commit nuovi e partono). Si tiene fermo: filtro solo sui documenti, rami lavoro/prova, avvio a mano, concorrenza unica
   senza annullare (una corsa del treno alla volta), nota del giro 777 nel workflow. */
let T = fs.readFileSync(path.join(ROOT, '.github/workflows/verifica-guardiani.yml'), 'utf8');
if (NO) T = T.replace(/paths-ignore:[^\n]*\n/, '').replace(/\n  workflow_dispatch:\s*\n/, '\n').replace(/#.*giro 777.*\n/g, '');
const tt = T.split('\njobs:')[0];
const pl = ((tt.match(/push:[\s\S]*?paths-ignore:\s*\[([^\]]*)\]/) || [])[1] || '').split(',').map(x => x.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
ok(JSON.stringify(pl) === JSON.stringify(['docs/**', '**/*.md']), `treno su lavoro/: filtro dei percorsi solo sui documenti: ${JSON.stringify(pl)}`);
ok(/branches:\s*\['lavoro\/\*\*', 'prova\/\*\*'\]/.test(tt), 'treno su lavoro/: parte solo su lavoro/** e prova/** (i rami dei giri hanno il trenino del giro)');
ok(/\n  workflow_dispatch:/.test(tt), 'treno su lavoro/: avvio a mano presente (corsa su un commit gia\' spinto)');
ok(/group:\s*treno-guardiani\s*\n\s*cancel-in-progress:\s*false/.test(tt), 'treno su lavoro/: una corsa alla volta, senza annullare');
ok(/giro 777/.test(tt), 'treno su lavoro/: nota del giro 777 (comportamento voluto) scritta nel workflow');
console.log(`\n${fall ? `❌ ROSSO: ${fall} controlli caduti` : '✅ VERDE'}${NO ? ' (braccio rosso)' : ''}`);
process.exit(fall ? 1 : 0);
