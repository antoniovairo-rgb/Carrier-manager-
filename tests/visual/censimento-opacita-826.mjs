/* [giro 826 PO-1020] Guardiano: il censimento dei salti del pallone giudica «coperto» col NERO VERO dello stacco, non con la
   maschera di parete max(300, durata). Tre parti:
   A) statico: il varco __CPM_BJ478 in src/12 scrive `op` (getComputedStyle su data-cut758) e il censimento usa copertoDaStacco826;
   B) logica sui casi che la maschera sbagliava: salto dentro la maschera ma a nero 0 (animazione non partita) o 0,3 (salita/uscita)
      = SCOPERTO; a nero 1 = coperto; `nascosto` = coperto; varco senza `op` = ricade sulla maschera;
   C) in pagina: il varco scrive davvero `op` numerico (abbassando la soglia a 1 u, `CPM_BJMIN`) — se non scrive niente il guardiano
      e' CIECO ed esce 2.
   Rosso `CPM_NO_G826=1` = la maschera di prima: B deve uscire 1 (i casi «nero 0 dentro la maschera» tornano coperti). */
import fs from 'node:fs';
import { copertoDaStacco826 } from './lib/copertura-826.mjs';
import { startServer, launchBrowser, installCdnRoutes, openMatch, sleep } from './lib/harness.mjs';
const NO = process.env.CPM_NO_G826 === '1';
let rossi = 0; const ko = (m) => { rossi++; console.log('❌ ' + m); }; const ok = (m) => console.log('✅ ' + m);
const src = fs.readFileSync(new URL('../../src/12-three-match-view.jsx', import.meta.url), 'utf8');
if (/__CPM_BJ478[\s\S]{0,2600}op:\(\(\)=>\{try\{const _e826=document\.querySelector\('\[data-cut758\]'\)/.test(src)) ok('A: il varco scrive l\'opacita\' vera'); else ko('A: il varco non scrive `op`');
const cen = fs.readFileSync(new URL('./ball-jump-census.mjs', import.meta.url), 'utf8');
if (/copertoDaStacco826\(v, s\.fb, NO_G826\)/.test(cen) && /copertoDaStacco826\(f, 0, NO_G826\)/.test(cen)) ok('A: il censimento giudica con copertoDaStacco826'); else ko('A: il censimento non usa il nero vero');
const casi = [
  ['maschera ma nero 0 (animazione non partita)', { mask: true, op: 0 }, 16, false],
  ['maschera ma nero 0,3 (salita o uscita)', { mask: true, op: 0.3 }, 16, false],
  ['nero 1 dentro la maschera', { mask: true, op: 1 }, 16, true],
  ['nero 0,9 (soglia)', { mask: true, op: 0.9 }, 0, true],
  ['primo fotogramma dopo il campo 2D', { nascosto: true, op: 0 }, 0, true],
  ['varco senza op, maschera accesa (pagina vecchia)', { mask: true }, 0, true],
  ['nessuna copertura', { mask: false, op: 0 }, 0, false],
];
for (const [n, v, fb, atteso] of casi) { const r = copertoDaStacco826(v, fb, NO); (r === atteso ? ok : ko)(`B: ${n} → ${r ? 'coperto' : 'SCOPERTO'}${NO ? ' (braccio rosso)' : ''}`); }
if (rossi) { console.log(`\n${rossi} rosso/i`); process.exit(1); }
const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser(); const page = await b.newPage({ viewport: { width: 412, height: 915 } });
await installCdnRoutes(page);
await page.addInitScript(() => { window.__CPM_GLB = false; window.__CPM_CINE = 1; window.__CPM_PRESENT = 1; window.__CPM_REC = true; window.__CPM_BJMIN = 1; });
await openMatch(page, port, { skipLoadAll: true });
let voci = [];
for (let i = 0; i < 40 && voci.length < 3; i++) { await sleep(1500); voci = voci.concat(await page.evaluate(() => (window.__CPM_BJ478 || []).splice(0)).catch(() => [])); }
await b.close(); srv.close();
const conOp = voci.filter(v => typeof v.op === 'number');
console.log(`C: ${conOp.length}/${voci.length} voci del varco con opacita' numerica (op: ${[...new Set(voci.map(v => v.op))].slice(0, 6).join(', ')})`);
if (!voci.length) { console.log('❌ CIECO: il varco non ha scritto nulla (soglia 1 u)'); process.exit(2); }
if (conOp.length !== voci.length) { console.log('❌ C: voci senza opacita\' misurata'); process.exit(1); }
console.log('✅ guardiano 826 verde'); process.exit(0);
