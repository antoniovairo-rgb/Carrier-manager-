#!/usr/bin/env node
/* [giro 652 PO-839 guardiano — «il fallo cercato negli ultimi minuti deve dare sempre la punizione prima del fischio»] Misurato prima
   (misura-652): scena 150 riuscita col cronometro al 90', 92', 94', 96' → la partita finiva dal ramo «highlight esauriti, cronometro >= 90»
   col fallo ancora in sospeso nel motore (S.pend389): 4 su 4 senza punizione. Bracci (ogni «non giudicato» = rosso):
   A · fuori area (75/50) al 92': il motore fischia la punizione per noi dal punto, la punizione si batte, POI il fischio finale.
   B · in area (88/50) al 94': rigore per noi sul dischetto, il rigore si calcia (battuta o tiro), POI il fischio finale.
   Rosso: CPM_RED=1 → window.__CPM_NO_G652 → FALLISCE. */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { falloFinale } from './misura-652.mjs';
const RED = process.env.CPM_RED === '1';
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const err = []; const ok = (c, m) => { if (!c) err.push(m); console.log((c ? 'ok   ' : 'NO   ') + m); };
for (const [br, min, x, y, att] of [['A', 92, 75, 50, 'foul'], ['B', 94, 88, 50, 'pen']]) {
  const r = await falloFinale(b, port, min, x, y, RED, 45000);
  ok(r.scena === 'win_freekick' && r.dec === att, `${br}: scena 150 al ${min}' giudicata riuscita (${r.scena || 'nessuna'} · ${r.dec || 'nessuna decisione'})`);
  const fis = (r.W || []).find(e => e.t === (att === 'pen' ? 'rigore' : 'fallo') && e.f389 && e.per === 'home');
  ok(!!fis, `${br}: ${att === 'pen' ? 'rigore' : 'punizione'} per noi fischiato prima della fine (${fis ? fis.min + "' a " + fis.x + '/' + fis.y : 'niente: ' + (r.pendAllaFine ? 'fallo ancora in sospeso' : 'nessun fischio')})`);
  if (att === 'foul') ok(!!fis && fis.x === x && fis.y === y, `${br}: punizione dal punto del fallo (${fis ? fis.x + '/' + fis.y : '—'})`);
  else ok(!!fis && fis.x === 89 && fis.y === 50, `${br}: rigore sul dischetto (${fis ? fis.x + '/' + fis.y : '—'})`);
  const iF = fis ? r.W.indexOf(fis) : -1;
  const bat = iF >= 0 ? r.W.slice(iF + 1).find(e => (e.t === 'battuta' && e.k === (att === 'pen' ? 'pen' : 'foul')) || (att === 'pen' && e.t === 'tiro')) : null;
  ok(!!bat, `${br}: il piazzato si batte (${bat ? bat.t + ' ' + (bat.k || '') + " al " + bat.min + "'" : 'mai battuto'})`);
  ok(r.fine.length === 1 && r.ph === 'ended', `${br}: la partita finisce (${r.fine.length ? 'fischio al ' + (r.fine[0].minVero || r.fine[0].min) + "'" : 'nessun fischio, fase ' + r.ph})`);
  ok(!r.pendAllaFine, `${br}: nessun fallo cercato in sospeso al fischio finale`);
}
await b.close(); srv.close();
if (err.length) { console.log('\nFALLO 652: FALLITO (' + err.length + ')' + (RED ? ' — atteso col rosso' : '')); process.exit(1); }
console.log('\nFALLO 652: PASS'); process.exit(0);
