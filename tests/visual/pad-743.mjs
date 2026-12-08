#!/usr/bin/env node
/* [giro 743 · PO-989] GUARDIANO pad-743 — la prova d'area della sonda del tocco (lib/tocco-213.mjs) non deve premere davvero il tasto.
   MISURATO su main 7.999.269: il pad del movimento agisce su onPointerDown; il pointerdown finto della prova d'area consumava l'ultima
   mossa, il pad si smontava 14 ms dopo l'armo (fase hl_move → hl_choose) e il tocco vero cadeva sulle righe delle scelte: la riga
   «tel pad (freccia)» di tocco-213 usciva con tutti i valori nulli (pointerdown mai arrivato sul tasto, giu 0).
   Giudica la riga del pad della sonda misura-213 (telefono 375x667, gruppo «partita»):
     VERDE  pad con almeno 2 mosse, prova d'area che NON risale a React, tocco vero sul pad (giu >= 1) e nel primo fotogramma c'e' il riscontro o l'effetto dell'azione;
     ROSSO  CPM_NO_G743=1 (prova d'area di prima, senza fermare la risalita verso React): il pointerdown finto RISALE a React (con due mosse il tocco vero arriva comunque: giu non basta piu').
   «Non giudicato» (pad non comparso, nessun risultato) = rosso. Verde e rosso stampati per ultimi.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node pad-743.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const DIR = path.dirname(new URL(import.meta.url).pathname);
const TMP = fs.mkdtempSync('/tmp/pad743-');
function corsa(nome, env = {}) {
  const out = path.join(TMP, nome + '.json');
  console.log(`\n▶ ${nome}`);
  const r = spawnSync('node', ['misura-213.mjs'], { cwd: DIR, encoding: 'utf8', env: { ...process.env, CPM_DOVE: 'tel', CPM_GRUPPI: 'partita', CPM_OUT: out, ...env }, timeout: 900000 });
  const riga = (r.stdout || '').split('\n').find(l => /^\s+tel pad \(freccia\)/.test(l)); console.log(riga ? riga : '  ! riga del pad assente');
  try { return (JSON.parse(fs.readFileSync(out, 'utf8')) || []).find(x => x.nome === 'pad (freccia)') || null; } catch (e) { return null; }
}
const desc = r => r ? `mosse ${r.mosse} · prova d'area risale a React ${r.areaSint && r.areaSint.risale} · giu ${r.giu} · riscontro ${r.riscontro} (fotogramma ${r.fotRisc}) · effetto ${r.effetto} (fotogramma ${r.fotEff})` : 'nessuna riga';
const v = corsa('verde');
const vOk = !!v && !v.assente && v.mosse >= 2 && v.areaSint && v.areaSint.risale === false && v.giu >= 1 && ((v.riscontro != null && v.fotRisc != null && v.fotRisc <= 1) || (v.effetto != null && v.fotEff != null && v.fotEff <= 1));
const r = corsa('rosso', { CPM_NO_G743: '1' });
const rGiud = !!r && !r.assente;
/* [giro 785] con due mosse il tocco vero arriva anche col rosso: il difetto si vede dalla prova d'area che RISALE a React (consuma una mossa) */
const rOk = rGiud && !!r.areaSint && r.areaSint.risale === true;
console.log(`\nVERDE: ${vOk ? '✓ il tocco arriva sul pad' : '✗ bocciato'} — ${desc(v)}`);
console.log(`ROSSO CPM_NO_G743: ${rOk ? '✓ la prova d’area consuma una mossa come deve' : rGiud ? '✗ NON bocciato' : '✗ non giudicato'} — ${desc(r)}`);
console.log(vOk && rOk ? '✓ pad-743 VERDE' : '✗ pad-743 ROSSO');
process.exit(vOk && rOk ? 0 : 1);
