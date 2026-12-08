#!/usr/bin/env node
/* [giro 747 PO-897] GUARDIANO STATICO — LE SONDE CERCANO TASTI CHE ESISTONO ANCORA (niente browser, < 1 s).
   Nato dal giro 693: retire-announce era rossa su main col gioco sano, perche' cercava testi di tasti superati («Salta il gala»
   senza accento, «Vivi la Settimana» a W.1 dove il tasto si chiama «Avvia Stagione», nessun passo «Vai al bilancio»). Il censimento
   del giro 747 ha trovato la stessa classe in parata-test e parata-legibility-test (fuori dalla MAPPA: nessuno le girava piu').
   Due controlli:
     1. ogni testo che le sonde riparate (retire-announce, parata, parata-legibility) usano per attraversare gala → premi → bilancio
        esiste ancora nel gioco (src/), col testo esatto del tasto;
     2. censimento: ogni getByText('...') con un testo letterale, in tutte le sonde di tests/visual (e lib/), trova quel testo in src/
        (senza distinzione di maiuscole, come fa Playwright con exact:false; esatto se exact:true).
   Limite dichiarato: un testo che esiste ancora ma su UN'ALTRA schermata (il caso «Vivi la Settimana» a W.1, o «Salta il gala» senza
   accento che vive dentro il gala e non sul tasto d'uscita) qui non si vede: lo vede solo la sonda che gira davvero.
   Braccio rosso: CPM_NO_G747=1 aggiunge al controllo 1 i testi vecchi delle sonde prima del giro («Continua alla Fine Stagione») e
   deve fallire.
   Uso: node tasti-747.mjs   (esce 0 solo se il verde passa E il rosso fallisce; CPM_NO_G747=1 giudica solo il braccio rosso) */
import fs from 'node:fs'; import path from 'node:path';
const QUI = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(QUI, '../..');
const SRC = fs.readdirSync(path.join(ROOT, 'src')).map(f => fs.readFileSync(path.join(ROOT, 'src', f), 'utf8')).join('\n');
const SRCL = SRC.toLowerCase();
/* testo del tasto → sonde che lo usano */
const TASTI = {
  'Salta il galà': ['retire-announce-test.mjs', 'parata-test.mjs', 'parata-legibility-test.mjs'],
  'Vai al bilancio della stagione': ['retire-announce-test.mjs', 'parata-test.mjs', 'parata-legibility-test.mjs'],
  'Il prossimo premio': ['retire-announce-test.mjs', 'parata-test.mjs', 'parata-legibility-test.mjs'],
  'Avvia Stagione': ['retire-announce-test.mjs'],
  'Vivi la Settimana': ['retire-announce-test.mjs', 'assist-nome-98.mjs', 'c178-graf-schermate2.mjs'],
  'Inizia Stagione': ['parata-test.mjs'],
  'LA PARATA': ['parata-test.mjs', 'parata-legibility-test.mjs'],
};
const VECCHI = { 'Continua alla Fine Stagione': ['parata-test.mjs (prima del giro 747)', 'parata-legibility-test.mjs (prima del giro 747)'] };

function giudica(rosso) {
  const dif = [];
  const elenco = rosso ? { ...TASTI, ...VECCHI } : TASTI;
  for (const [t, sonde] of Object.entries(elenco)) if (!SRC.includes(t)) dif.push(`«${t}» non esiste piu' nel gioco (lo cercano: ${sonde.join(', ')})`);
  let visti = 0;
  const file = [...fs.readdirSync(QUI).filter(f => f.endsWith('.mjs')), ...fs.readdirSync(path.join(QUI, 'lib')).filter(f => f.endsWith('.mjs')).map(f => 'lib/' + f)];
  for (const f of file) {
    const t = fs.readFileSync(path.join(QUI, f), 'utf8');
    for (const m of t.matchAll(/getByText\('((?:[^'\\]|\\.){4,80})'(?:,\s*\{\s*exact:\s*(true|false)\s*\})?/g)) {
      const s = m[1].replace(/\\(.)/g, '$1'); visti++;
      const ok = m[2] === 'true' ? SRC.includes(s) : SRCL.includes(s.toLowerCase());
      if (!ok) dif.push(`${f}: getByText('${s}') — testo assente in src/`);
    }
  }
  if (visti < 50) dif.push(`censimento cieco: solo ${visti} getByText letterali trovati (attesi decine)`);
  return { dif, visti };
}

const soloRosso = process.env.CPM_NO_G747 === '1';
const v = soloRosso ? null : giudica(false), r = giudica(true);
if (v) { console.log(`VERDE · ${Object.keys(TASTI).length} tasti delle traversate · ${v.visti} getByText letterali censiti`); v.dif.forEach(d => console.log('  ✗ ' + d)); }
console.log(`ROSSO (CPM_NO_G747: testi vecchi) · ${r.dif.length} guasti`); r.dif.forEach(d => console.log('  · ' + d));
if (soloRosso) process.exit(r.dif.length ? 2 : 0);
if (v.dif.length) { console.log('\n❌ FAIL — una sonda cerca un tasto che il gioco non ha piu\''); process.exit(2); }
if (!r.dif.length) { console.log('\n❌ FAIL — il braccio rosso non vede i testi vecchi: guardiano cieco'); process.exit(2); }
console.log('\n✅ PASS — le sonde cercano tasti che esistono (e il rosso vede i testi vecchi)');
