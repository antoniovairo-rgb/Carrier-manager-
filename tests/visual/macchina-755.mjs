#!/usr/bin/env node
/* [giro 755 · PO-925] GUARDIANO: LA LENTEZZA DELLA MACCHINA SI MISURA COL MINIMO, E NON BALLA COL DISTURBO.
   lib/macchina-690.mjs dice di quanto questa macchina e' piu' lenta del banco (respiro-534 ne ricava il rallentamento della CPU).
   Col metodo del giro 690 (mediana di 5 prove) lo stesso banco dava 22,8-30,2 ms fra lanci: il fattore cambiava del 30% e con lui il
   «telefono» simulato. Il disturbo puo' solo allungare una prova: il minimo di 10 e' la stima senza disturbo.
   Prova: 8 processi di disturbo a scatti (lib/disturbo-755.js: 0-120 ms di calcolo, 0-80 ms di pausa) per tutta la misura, poi LANCI
   lanci del browser (ognuno con lentezzaMacchina). Si giudica l'escursione max/min-1 del valore usato (ms).
   Braccio VERDE (metodo del giro): escursione ≤ VERDE_MAX. Braccio ROSSO (CPM_NO_G755=1 = mediana di 5 contro 25): escursione ≥ ROSSO_MIN.
   Misurato sul banco (RAPPORTO-giro755.md): verde 7,0% · rosso 19,9% e 44,7% (un disturbo piu' leggero, 4 processi 0-40 ms, non separava: rosso 3,6-8,4%). I processi di disturbo si fermano per pid.
   Uso: node macchina-755.mjs (entrambi i bracci) */
import { spawn, execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const QUI = path.dirname(fileURLToPath(import.meta.url)), LANCI = 6, VERDE_MAX = 10, ROSSO_MIN = 12;
const braccio = no => { const dist = [0, 1, 2, 3, 4, 5, 6, 7].map(() => spawn(process.execPath, [path.join(QUI, 'lib/disturbo-755.js')], { stdio: 'ignore' }));
  try { const out = execFileSync(process.execPath, [path.join(QUI, 'sonda-755.mjs'), String(LANCI)], { cwd: QUI, env: { ...process.env, CPM_NO_G755: no ? '1' : '' }, encoding: 'utf8', timeout: 600000 });
    const v = out.split('\n').filter(r => r.startsWith('{')).map(r => JSON.parse(r).ms);
    return v.length === LANCI ? { v, esc: +(100 * (Math.max(...v) / Math.min(...v) - 1)).toFixed(1) } : null;
  } catch (e) { return null; } finally { for (const d of dist) try { process.kill(d.pid); } catch (e) {} } };
const esiti = [], giudica = (k, ok, t) => { esiti.push({ k, ok }); console.log(`${ok === null ? '⚪' : ok ? '✅' : '❌'} ${k} ${t}`); };
const V = braccio(false); giudica('V', V ? V.esc <= VERDE_MAX : null, `verde (minimo di 10): ${V ? V.v.join(' ') + ' ms · escursione ' + V.esc + '% (≤ ' + VERDE_MAX + ')' : 'non giudicato'}`);
const R = braccio(true); giudica('R', R ? R.esc >= ROSSO_MIN : null, `rosso CPM_NO_G755 (mediana di 5): ${R ? R.v.join(' ') + ' ms · escursione ' + R.esc + '% (≥ ' + ROSSO_MIN + ')' : 'non giudicato'}`);
const male = esiti.filter(e => e.ok !== true); console.log(`macchina-755: ${esiti.length - male.length}/${esiti.length} come atteso${male.length ? ' — fuori: ' + male.map(e => e.k).join(' ') : ''}`); process.exit(male.length ? 1 : 0);
