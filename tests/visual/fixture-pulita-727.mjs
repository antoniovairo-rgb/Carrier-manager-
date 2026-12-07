#!/usr/bin/env node
/* [giro 727, PO-864] I SALVATAGGI DI PROVA NON PORTANO RESIDUI CHE UNA CARRIERA VERA NON PRODUCE.
   Il salvataggio S.12 W.38 (save-190) aveva gli ottavi europei della W.23 «passati e mai giocati» con la Coppa ferma a r16
   (residuo del salto 21->28 del 7.999.103, giro 669): oltre la W.37 la rete 7.999.107 per scelta non li rinvia, quindi il
   residuo restava per sempre e i controlli che usano il salvataggio misuravano una situazione impossibile.
   Statico (solo node, ~0 s), su TUTTI i fixtures/save-*.json:
   A · nessuna gara di coppa/europea (cup, euro, euro_group) di una settimana PASSATA con played:false;
   B · Coppa Europea in un turno KO (r16/quarti/sf/final), attiva, non eliminata e non campione => esiste la sua gara del turno
       ancora da giocare, alla settimana corrente o dopo;
   C · ogni gara di coppa/europea giocata con risultato ha la sua giornata nel registro playedMd della stagione.
   Rosso: CPM_NO_G727=1 rimette in memoria il residuo del giro 669 su una copia di save-190: il guardiano DEVE dirlo. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures');
const ROSSO = process.env.CPM_NO_G727 === '1';
const COPPE = new Set(['cup', 'euro', 'euro_group']);
const KO = new Set(['r16', 'quarti', 'sf', 'final']);

function difetti(p) {
  const out = [], w = p.week || 1, cal = p.calendar || [];
  for (const m of cal) if (m && COPPE.has(m.type) && !m.played && (m.week || 0) < w)
    out.push(`A: ${m.type} md ${m.matchday} W.${m.week} vs ${m.opponentName} non giocata (settimana corrente ${w})`);
  const e = p.euro;
  if (e && e.active && KO.has(e.phase) && !e.eliminated && !e.champion &&
      !cal.some(m => m && m.type === 'euro' && !m.played && m.euroPhase === e.phase && (m.week || 0) >= w))
    out.push(`B: Coppa Europea ferma a ${e.phase} senza la sua gara da giocare (W.${w})`);
  const reg = p.playedMd && p.playedMd.s === p.season ? new Set(p.playedMd.md || []) : null;
  if (reg) for (const m of cal) if (m && COPPE.has(m.type) && m.played && m.result && !reg.has(m.matchday))
    out.push(`C: ${m.type} md ${m.matchday} W.${m.week} giocata ma assente da playedMd`);
  return out;
}

const file = fs.readdirSync(DIR).filter(f => /^save-.*\.json$/.test(f)).sort();
let giudicati = 0; const rossi = [];
for (const f of file) {
  const s = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')); const p = s.player || s;
  if (!p || !Array.isArray(p.calendar)) { console.log(`  ${f}: senza calendario, non giudicato`); continue; }
  giudicati++;
  if (ROSSO && f === 'save-190-s12-ovr93.json') {
    const m = p.calendar.find(x => x.matchday === 995); if (m) { m.played = false; m.result = null; delete m.simulated; }
    p.euro = { ...p.euro, phase: 'r16', eliminated: false, koResults: [], koRound: 0 };
    if (p.playedMd) p.playedMd.md = p.playedMd.md.filter(x => x !== 995);
  }
  const d = difetti(p);
  console.log(`  ${f}: S.${p.season} W.${p.week} · ${d.length ? 'ROSSO ' + d.join(' | ') : 'pulito'}`);
  if (d.length) rossi.push(f);
}
if (giudicati < 1) { console.log('FIXTURE-727 ROSSO: nessun salvataggio giudicato (guardiano cieco)'); process.exit(1); }
console.log(`braccio ${ROSSO ? 'ROSSO (residuo del giro 669 rimesso in memoria)' : 'VERDE'} · giudicati ${giudicati}/${file.length}`);
if (rossi.length) { console.log(`FIXTURE-727 ROSSO: ${rossi.join(', ')}`); process.exit(1); }
console.log('FIXTURE-727 VERDE'); process.exit(0);
