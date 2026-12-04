#!/usr/bin/env node
/* ============================================================================
   attese-543.mjs — GUARDIANO STATICO: NESSUNA ATTESA FISSA PRIMA DI UNA LETTURA DEL SALVATAGGIO (giro 543, PO-532)
   Scritto nel giro 395 (ramo mai arrivato su main), rifatto qui sulla base di main a28b61d: dieci controlli invece di sette
   (piu' stat-279, spogliatoio-182, salienti-229), fotografia del prima rigenerata da main.

   Regola 4 di docs/governo/PROCESSO.md («Controlli instabili»): si attende un evento, mai un tempo fisso. I controlli di carriera
   qui sotto leggevano localStorage 'cpm-v3' dopo `sleep(N)`; ora aspettano l'evento con lib/attese-543.mjs
   (salvataggio identico alla copia viva, scritto dopo l'azione, fermo da 700 ms; tetto scaduto = «non giudicato» = rosso).

   VERDE (exit 0) se tutte vere:
     A. nessuno dei controlli toccati ha un'attesa fissa prima di una lettura del salvataggio (rilevatore censisciAttese543);
     B. ognuno importa lib/attese-543.mjs e chiama attendiSalvataggio543;
     C. la lib forza il codice 1 e stampa «non giudicato» per ultimo quando un tetto scade; la quiete (700) supera il debounce
        dell'autosave letto in src/18 (setTimeout del salvataggio di CareerApp);
     D. il rilevatore non e' cieco: sulla fotografia del prima (fixtures/attese-543-prima.json) ritrova tutte e 20 le attese.
   ROSSO (prova): CPM_NO_G543=1 → A si giudica sull'ELENCO DI PRIMA (le righe della fotografia): il guardiano DEVE uscire 1.
   Lo script npm nomina anche lib/attese-543.mjs e la fotografia: cosi' il trenino (regola f di tools/trenino-317.mjs) li assegna a
   questo guardiano invece di girare la mappa intera. Gli argomenti non sono letti.
   [giro 560 · PO-749] secondo gruppo: dodici controlli della MAPPA in piu' (CONTROLLI_560, 23 attese su main 58662cf, fotografia
   fixtures/attese-560-prima.json). Due controlli nuovi:
     E. il rilevatore non attribuisce una lettura a chi non la fa: il corpo di un aiutante finisce alla definizione successiva in
        colonna 0 (prima `testoSchede`/`ok`/`dismiss` «leggevano» il salvataggio della riga dopo: 3 falsi positivi);
     F. il censimento di tests/visual (fuori dai 22 controlli) non supera TETTO_560 = 29 attese: un'attesa fissa nuova prima di una
        lettura del salvataggio fa rosso.
   ROSSO del giro 560: CPM_NO_G560=1 → il rilevatore torna alla finestra di 4 righe: E e F devono cadere (exit 1).
   Uso: node attese-543.mjs   ·   CPM_NO_G543=1 node attese-543.mjs   ·   CPM_CENSIMENTO=1 stampa anche il censimento di tests/visual.
   ============================================================================ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { censisciAttese543 } from './lib/attese-543.mjs';

const QUI = path.dirname(fileURLToPath(import.meta.url));
const RADICE = path.resolve(QUI, '../..');
const ROSSO = process.env.CPM_NO_G543 === '1';
const CONTROLLI_543 = ['infortunio-263.mjs', 'investimento-223.mjs', 'meta-conto-265.mjs', 'svincolato-264.mjs', 'simulata-272.mjs',
  'rinnovo-270.mjs', 'euro-attesa-181-test.mjs', 'stat-279.mjs', 'spogliatoio-182.mjs', 'salienti-229.mjs'];
const CONTROLLI_560 = ['calendario-nazionale-test.mjs', 'classifica-194.mjs', 'presentazione-214.mjs', 'presentazione-522.mjs', 'sequenza-483.mjs',
  'ritiro-489.mjs', 'rassegna-200.mjs', 'rassegna-224.mjs', 'anteprima-230.mjs', 'avviso3d-209.mjs', 'simula-215.mjs', 'testata-209.mjs'];
const ATTESE_PRIMA_560 = 23, TETTO_560 = 29;/* attese dei dodici su main 58662cf · censimento dopo il giro 560 (27 file, archivio e lib esclusi) */
const TUTTI = [...CONTROLLI_543, ...CONTROLLI_560];
const FOTO560 = JSON.parse(fs.readFileSync(path.join(QUI, 'fixtures/attese-560-prima.json'), 'utf8'));
const ATTESE_PRIMA = 20;/* attese fisse dei dieci controlli su main a28b61d (fixtures/attese-543-prima.json) */
const FOTO = JSON.parse(fs.readFileSync(path.join(QUI, 'fixtures/attese-543-prima.json'), 'utf8'));
const difetti = []; const righe = [];
const ok = (c, m) => { righe.push((c ? '✓ ' : '✗ ') + m); if (!c) difetti.push(m); };
const daFoto = (f) => { const v = FOTO.file[f] || FOTO560.file[f]; return Array.from({ length: v.righe_totali }, (_, i) => v.righe[i + 1] ?? '').join('\n'); };

// A + B
for (const f of TUTTI) {
  const testo = ROSSO ? daFoto(f) : fs.readFileSync(path.join(QUI, f), 'utf8');
  const h = censisciAttese543(testo);
  ok(!h.length, `${f}: nessuna attesa fissa prima di una lettura del salvataggio${h.length ? ' — ' + h.map(x => `r.${x.riga_attesa}→${x.riga_lettura} ${x.attesa}`).join(', ') : ''}`);
  if (!ROSSO) ok(/from '\.\/lib\/attese-543\.mjs'/.test(testo) && /attendiSalvataggio543\(/.test(testo), `${f}: importa lib/attese-543.mjs e chiama attendiSalvataggio543`);
}
// C
const lib = fs.readFileSync(path.join(QUI, 'lib/attese-543.mjs'), 'utf8');
ok(/process\.on\('exit'/.test(lib) && /process\.exitCode = 1/.test(lib) && /non giudicato/.test(lib), 'lib: tetto scaduto = «non giudicato» stampato per ultimo e codice 1');
const quiete = +((lib.match(/quiete = (\d+)/) || [])[1] || 0);
const src18 = fs.readFileSync(path.join(RADICE, 'src/18-career-app.jsx'), 'utf8');
const deb = (src18.match(/saveTimerRef\.current=setTimeout\(\(\)=>\{[\s\S]{0,1500}?\},(\d+)\);/) || [])[1];
ok(!!deb && quiete > +deb, `lib: quiete ${quiete} ms oltre il debounce dell'autosave di src/18 (${deb || 'non trovato'} ms)`);
// D
let visti = 0, attesi = 0;
for (const f of CONTROLLI_543) {
  const v = FOTO.file[f]; const h = censisciAttese543(daFoto(f)).map(x => `${x.riga_attesa}->${x.riga_lettura} ${x.attesa}`);
  attesi += v.attese.length; visti += h.filter(x => v.attese.includes(x)).length;
}
ok(attesi === ATTESE_PRIMA && visti === attesi, `rilevatore non cieco: sulla fotografia del prima ritrova ${visti}/${attesi} attese (attese ${ATTESE_PRIMA})`);
{ let v = 0, a = 0;
  for (const f of CONTROLLI_560) { const x = FOTO560.file[f]; const h = censisciAttese543(daFoto(f)).map(y => `${y.riga_attesa}->${y.riga_lettura} ${y.attesa}`); a += x.attese.length; v += h.filter(y => x.attese.includes(y)).length; }
  ok(a === ATTESE_PRIMA_560 && v === a, `giro 560: sulla fotografia di main 58662cf ritrova ${v}/${a} attese dei dodici controlli (attese ${ATTESE_PRIMA_560})`); }
// E (giro 560): una lettura del salvataggio non si attribuisce all'aiutante definito sulla riga prima
{ const finto = ["const testoSchede = (page) => page.evaluate(() => document.body.innerText);",
    "const storia = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('cpm-" + "v3')).player.matchHistory.length);",/* spezzata: il guardiano non censisce se stesso */
    "async function prova(p) {", "  await sleep(700);", "  const t = await testoSchede(p);", "  await sleep(700);", "  const n = await storia(p);", "}"].join('\n');
  const h = censisciAttese543(finto).map(x => `r.${x.riga_attesa}→${x.riga_lettura}`);
  ok(h.length === 1 && h[0] === 'r.6→7', `rilevatore: la lettura di «storia» non passa a «testoSchede» (trovate ${h.join(', ') || 'nessuna'}, attesa r.6→7)`); }
// F (giro 560): tetto del censimento fuori dai controlli riparati
const CENS = [];
for (const f of fs.readdirSync(QUI).filter(x => /\.mjs$/.test(x) && !TUTTI.includes(x)).sort()) {
  const h = censisciAttese543(fs.readFileSync(path.join(QUI, f), 'utf8')); if (h.length) CENS.push([f, h]); }
const totC = CENS.reduce((a, x) => a + x[1].length, 0);
ok(totC <= TETTO_560, `censimento tests/visual: ${totC} attese fisse prima di una lettura in ${CENS.length} file (tetto ${TETTO_560}, fuori dai ${TUTTI.length} controlli riparati)`);

if (process.env.CPM_CENSIMENTO === '1') {
  for (const [f, h] of CENS) console.log(`  ${f}: ${h.map(x => `r.${x.riga_attesa}→${x.riga_lettura} ${x.attesa}`).join(' · ')}`);
  console.log(`censimento tests/visual: ${totC} attese fisse prima di una lettura del salvataggio in ${CENS.length} file (fuori dai controlli di questo guardiano)`);
}
console.log(righe.join('\n'));
const braccio = ROSSO ? 'braccio ROSSO (CPM_NO_G543=1, elenco di prima)' : process.env.CPM_NO_G560 === '1' ? 'braccio ROSSO del giro 560 (CPM_NO_G560=1, rilevatore di prima)' : 'braccio verde';
console.log(difetti.length ? `❌ attese-543 · ${braccio}: ${difetti.length} difetti — ${difetti.slice(0, 2).join(' · ')}` : `✅ attese-543 · ${braccio}: ${TUTTI.length} controlli aspettano il salvataggio, nessuna attesa fissa prima della lettura`);
process.exit(difetti.length ? 1 : 0);
