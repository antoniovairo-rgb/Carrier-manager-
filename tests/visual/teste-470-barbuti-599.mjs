#!/usr/bin/env node
/* [giro 599 · PO-686] PROVA DELLA RITARATURA DI teste-470 SUI BARBUTI (npm run barba-589, in coda).
   Le quattro figurine barbute di teste-470 (12, 32, 6, 773), basetta accesa:
     verde = finestre del giro 599 (pelle sullo zigomo davanti alla basetta, bordo della barba davanti alla basetta): tutte verdi;
     rosso = CPM_G470_VECCHIO=1 (le finestre del 470, che stanno SULLA basetta): devono cadere «pelle di lato», «barba di lato» o D4.
   Idem su teste-488-volti (858, 12, 773): verde con le fasce 34-66°, rosso con le sette fasce 34-90° (cade E2).
   Senza il rosso la ritaratura non dimostrerebbe niente: e' lei che ha fatto cadere il giro 589 il 4/12. «Non giudicato» = rosso. */
import { spawnSync } from 'node:child_process';
const corsa = vecchio => spawnSync(process.execPath, ['teste-470-guardiano.mjs'], { cwd: new URL('.', import.meta.url).pathname, encoding: 'utf8', env: { ...process.env, CPM_SOLO: '12,32,6,773', CPM_ROSSO: '', CPM_G470_VECCHIO: vecchio ? '1' : '' } });
const v = corsa(false), r = corsa(true), riga = o => (o.stdout.match(/braccio VERDE[^\n]*/) || ['(nessun esito)'])[0];
const cadute = (r.stdout.match(/✗ [^\n]*/g) || []).filter(x => /pelle di lato|barba di lato|D4/.test(x));
console.log(`teste-470 sui barbuti · finestre 599: ${riga(v)}`);
console.log(`teste-470 sui barbuti · finestre del 470 (CPM_G470_VECCHIO=1): ${riga(r)} · prove della guancia cadute ${cadute.length}`);
for (const x of cadute.slice(0, 6)) console.log('   ' + x);
/* la stessa ritaratura su teste-488-volti, prova E2 (cucitura guancia-orecchio), barbuti 858, 12, 773 */
const corsa488 = vecchio => spawnSync(process.execPath, ['teste-488-volti.mjs'], { cwd: new URL('.', import.meta.url).pathname, encoding: 'utf8', env: { ...process.env, CPM_SOLO: '858,12,773', CPM_NO488: '', CPM_G470_VECCHIO: vecchio ? '1' : '' } });
const v8 = corsa488(false), r8 = corsa488(true), e2 = (r8.stdout.match(/✗ E2[^\n]*/g) || []);
console.log(`teste-488-volti sui barbuti · fasce 599: ${(v8.stdout.match(/braccio VERDE[^\n]*/) || ['(nessun esito)'])[0]}`);
console.log(`teste-488-volti sui barbuti · sette fasce (CPM_G470_VECCHIO=1): E2 cadute ${e2.length}`); for (const x of e2) console.log('   ' + x);
const ok = v.status === 0 && r.status !== 0 && cadute.length > 0 && v8.status === 0 && r8.status !== 0 && e2.length > 0;
console.log(ok ? 'VERDE (ritaratura verde, finestre vecchie rosse come atteso)' : 'ROSSO');
process.exit(ok ? 0 : 1);
