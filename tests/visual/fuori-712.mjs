#!/usr/bin/env node
/* [giro 712 PO-935] GUARDIANO «un battito fuori ordine non arriva al motore».
   Il braccio rosso di battito-264 (`__CPM_NO_G264`, niente flushSync sul battito del minuto) con battute doppie provocate lascia
   arrivare sotto-passi del motore PRIMA che React abbia applicato il battito del minuto o l'apertura della scena. La guardia del giro
   712 (src/15, `fuori712Ref`) li fa aspettare. Si gioca la stessa partita («Collaudo Salienti», seme 7300, fino al 30') tre volte con
   la sonda `sonda-712.mjs` e si confrontano i passi del motore uno per uno (per numero di tick: scena dichiarata, estrazioni):
     RIFERIMENTO = gioco com'e' (flushSync acceso)
     VERDE       = `__CPM_NO_G264` + guardia accesa  -> deve essere IDENTICO al riferimento, e la guardia deve aver saltato >= 1 battito
     ROSSO       = `__CPM_NO_G264` + `__CPM_NO_G712` -> deve DIVERGERE (prova che lo strumento vede il difetto)
   Non giudicato (= rosso): meno di 600 passi confrontati, meno di 100 battute doppie, guardia mai entrata nel verde. */
import { spawn } from 'node:child_process';
import { readFileSync, mkdirSync } from 'node:fs';
const dir = new URL('./out/fuori-712/', import.meta.url).pathname; mkdirSync(dir, { recursive: true });
const env0 = { ...process.env, CPM_CHROME: process.env.CPM_CHROME || '/opt/pw-browsers/chromium' };
function corsa(nome, env) { return new Promise((ok) => { const json = dir + nome + '.json'; let out = '';
  const p = spawn(process.execPath, [new URL('./sonda-712.mjs', import.meta.url).pathname], { env: { ...env0, ...env, CPM_JSON: json } });
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
  p.on('close', (c) => { let P = null; try { P = JSON.parse(readFileSync(json, 'utf8')); } catch (e) {}
    const g = (out.match(/guardia 712 (.*)/) || [])[1]; const d = +((out.match(/battute doppie (\d+)/) || [])[1] || 0);
    ok({ nome, c, P, d, g: g && g !== 'null' ? JSON.parse(g) : null, out: out.slice(-400) }); }); }); }
function confronta(A, B) { const m = {}; for (const p of B) m[p.tk] = p; let n = 0, diff = 0, primo = null;
  for (const p of A) { const q = m[p.tk]; if (!q) continue; n++; if (p.sc !== q.sc || p.r !== q.r) { diff++; if (!primo) primo = { tk: p.tk, min: p.m, a: `${p.sc ? 'scena' : 'gioco'}/${p.r}`, b: `${q.sc ? 'scena' : 'gioco'}/${q.r}` }; } }
  return { n, diff, primo, fine: [A.length ? A[A.length - 1].tk : 0, B.length ? B[B.length - 1].tk : 0] }; }
const t0 = Date.now();
const [RIF, VER, ROS] = await Promise.all([corsa('riferimento', { CPM_ROSSO: '0' }), corsa('verde', { CPM_ROSSO: '1' }), corsa('rosso', { CPM_ROSSO: '1', CPM_INIT: '__CPM_NO_G712' })]);
let esito = true;
for (const k of [RIF, VER, ROS]) if (!k.P || !k.P.length) { console.log(`✗ ${k.nome}: nessun passo registrato (uscita ${k.c}) ${k.out}`); esito = false; }
if (esito) {
  const v = confronta(VER.P, RIF.P), r = confronta(ROS.P, RIF.P);
  const salt = (VER.g && VER.g.saltati) | 0;
  const vg = v.n >= 600 && VER.d >= 100 && salt >= 1, rg = r.n >= 600 && ROS.d >= 100;
  const vOk = vg && v.diff === 0 && v.fine[0] === v.fine[1], rOk = rg && (r.diff > 0 || r.fine[0] !== r.fine[1]);
  console.log(`VERDE  (__CPM_NO_G264, guardia accesa): passi confrontati ${v.n} · diversi ${v.diff} · tick finale ${v.fine.join('/')} · battute doppie ${VER.d} · battiti fatti aspettare ${salt} ${JSON.stringify(VER.g)}${vg ? '' : ' · NON GIUDICATO'}${v.primo ? ' · primo ' + JSON.stringify(v.primo) : ''}`);
  console.log(`ROSSO  (__CPM_NO_G264 + __CPM_NO_G712): passi confrontati ${r.n} · diversi ${r.diff} · tick finale ${r.fine.join('/')} · battute doppie ${ROS.d}${rg ? '' : ' · NON GIUDICATO'}${r.primo ? ' · primo ' + JSON.stringify(r.primo) : ''}`);
  console.log(`VERDE: ${vOk ? 'PASSA' : 'NON PASSA'}`); console.log(`ROSSO: ${rOk ? 'CADE (come deve)' : 'NON CADE'}`);
  esito = vOk && rOk;
}
console.log(`durata ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(esito ? 0 : 1);
