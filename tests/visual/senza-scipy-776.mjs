#!/usr/bin/env node
/* [giro 776 · PO-971] LE TESTE (teste-470.py + teste-470-pelle.py) SI RIGENERANO SENZA SCIPY — guardiano senza browser (~1 min).
   Prima: le due macchine che scrivono maglie e pelle delle teste importavano scipy (assente nelle sessioni cloud): nessuno poteva
   rifarle ne' fare `--controlla`. Ora usano tools/scipy_lite776.py (numpy) quando scipy non c'e'.
   Il guardiano rende scipy INTROVABILE (cartella finta in testa a PYTHONPATH, come figurine-729), rigenera tutto in una cartella
   temporanea (CPM_FUORI_470) e giudica:
     1 · le tre maglie testa-lod0/1/2.glb escono IDENTICHE byte per byte a quelle in assets/teste470 (lod0 e' quello che pretende
         l'ordine dei pareggi del kd-tree di scipy: due vertici doppi con UV diverse);
     2 · pelle.webp ha lato 1024 e distanza media dal file in git <= 2,0/255 (misurato 1,2: il file in git e' stato scritto con un'altra
         versione di scipy e di Pillow; senza scipy non si puo' pretendere di piu'). Se scipy vero c'e' sulla macchina, in piu' il
         ripiego e la run con scipy devono dare pelle.webp e derivazione.json IDENTICI e senza-scipy-776-prove.py (ogni funzione)
         esce 0; altrimenti lo dice («confronto con scipy: assente»);
     3 · nei due script non resta nessun `import scipy` / `from scipy`.
   Rosso (CPM_NO_G776=1): il ripiego decide i pareggi del kd-tree all'indice piu' basso (come faceva la prima stesura): lod0 esce
   con due UV diverse e il guardiano esce rosso. Uso: npm run senza-scipy-776 (verde, poi rosso atteso). */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), ROSSO = process.env.CPM_NO_G776 === '1';
const finto = fs.mkdtempSync(path.join(os.tmpdir(), 'senza-scipy-776-')); fs.mkdirSync(path.join(finto, 'scipy'));
fs.writeFileSync(path.join(finto, 'scipy', '__init__.py'), "raise ImportError('scipy reso introvabile dal guardiano senza-scipy-776')\n");
const fuori = fs.mkdtempSync(path.join(os.tmpdir(), 'teste-776-'));
const env = { ...process.env, PYTHONPATH: finto + (process.env.PYTHONPATH ? path.delimiter + process.env.PYTHONPATH : ''), CPM_FUORI_470: fuori }; delete env.CPM_SENZA_SCIPY;
const r = spawnSync('python3', ['-B', path.join(ROOT, 'tools', 'teste-470.py')], { env, encoding: 'utf8', maxBuffer: 1 << 26 });
fs.rmSync(finto, { recursive: true, force: true });
const dif = [], note = [];
if (r.status !== 0) dif.push(`rigenerazione senza scipy fallita (uscita ${r.status}): ${((r.stdout || '') + (r.stderr || '')).trim().split('\n').slice(-2).join(' | ')}`);
else {
  for (const l of ['lod0', 'lod1', 'lod2']) {
    const a = fs.readFileSync(path.join(fuori, `testa-${l}.glb`)), b = fs.readFileSync(path.join(ROOT, 'assets', 'teste470', `testa-${l}.glb`));
    if (!a.equals(b)) { let n = 0; for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) n++; dif.push(`testa-${l}.glb diverso da quello in git (${a.length} contro ${b.length} byte, ${n} byte diversi)`); }
    else note.push(`${l} identica`);
  }
  const pel = spawnSync('python3', ['-B', '-I', '-c', `
import sys; from PIL import Image; import numpy as np
a = Image.open(sys.argv[1]).convert('RGB'); b = Image.open(sys.argv[2]).convert('RGB')
print(a.size[0], round(float(np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).mean()), 3))`, path.join(fuori, 'pelle.webp'), path.join(ROOT, 'assets', 'teste470', 'pelle.webp')], { encoding: 'utf8' });
  const [lato, medio] = (pel.stdout || '').trim().split(' ').map(Number);
  if (lato !== 1024) dif.push(`pelle.webp di lato ${lato}, attesi 1024`); else if (!(medio <= 2.0)) dif.push(`pelle.webp lontana da quella in git: distanza media ${medio}/255 > 2,0`); else note.push(`pelle a ${medio}/255 da quella in git`);
  /* confronto con scipy vero, se la macchina lo ha */
  const haScipy = spawnSync('python3', ['-B', '-I', '-c', 'import scipy'], { encoding: 'utf8' }).status === 0;
  if (haScipy) {
    const f2 = fs.mkdtempSync(path.join(os.tmpdir(), 'teste-776s-'));
    const rs = spawnSync('python3', ['-B', path.join(ROOT, 'tools', 'teste-470.py')], { env: { ...process.env, CPM_FUORI_470: f2 }, encoding: 'utf8', maxBuffer: 1 << 26 });
    if (rs.status !== 0) dif.push('run con scipy fallita'); else for (const n of ['pelle.webp', 'derivazione.json', 'testa-lod0.glb'])
      if (!fs.readFileSync(path.join(fuori, n)).equals(fs.readFileSync(path.join(f2, n)))) dif.push(`${n}: il ripiego differisce da scipy`);
    fs.rmSync(f2, { recursive: true, force: true });
    const pv = spawnSync('python3', ['-B', path.join(ROOT, 'tests', 'visual', 'senza-scipy-776-prove.py')], { encoding: 'utf8' });
    if (pv.status !== 0) dif.push('funzioni diverse da scipy: ' + (pv.stdout || '').trim().split('\n').slice(-1)[0]); else note.push('confronto con scipy: ogni funzione identica');
  } else note.push('confronto con scipy: assente (resta il confronto coi file in git)');
}
fs.rmSync(fuori, { recursive: true, force: true });
for (const f of ['teste-470.py', 'teste-470-pelle.py']) if (/^\s*(from|import)\s+scipy(\.|\s|$)/m.test(fs.readFileSync(path.join(ROOT, 'tools', f), 'utf8'))) dif.push(`${f} importa ancora scipy`);
console.log(`senza-scipy-776 · braccio ${ROSSO ? 'ROSSO (CPM_NO_G776=1: pareggi del kd-tree all\'indice piu\' basso)' : 'verde'} · ${note.join(' · ')}`);
if (dif.length) { console.log('ROSSO · ' + dif.join(' · ')); process.exit(1); }
console.log('VERDE · le teste si rigenerano senza scipy e escono identiche a quelle in git'); process.exit(0);
