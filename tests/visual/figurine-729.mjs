#!/usr/bin/env node
/* [giro 729 · PO-870] LA TABELLA DELLE FIGURINE SI RIGENERA SENZA SCIPY — guardiano statico (niente browser, ~1 s).
   assets/teste470/figurine.json la scrive tools/teste-470-figurine.py. Fino al giro 729 lo strumento caricava tools/teste-470.py come
   modulo solo per due liste di numeri (ATT_AZ/ATT_Y, la linea dell'attaccatura), e quel modulo importa scipy (serve alle maglie): nelle
   sessioni cloud scipy non c'e' e la tabella non si rigenerava (RAPPORTO-giro667). Ora i due numeri si leggono dal testo (ast).
   Il guardiano fa girare lo strumento con scipy RESO INTROVABILE (una cartella in testa a PYTHONPATH con un «scipy» che alza ImportError),
   cosi' vale anche su una macchina che scipy ce l'ha:
     verde: `teste-470-figurine.py --controlla` esce 0 = rigenerata in memoria, IDENTICA byte per byte al file in git;
     rosso (CPM_NO_G729=1): lo stesso controllo col caricamento di prima (modulo teste-470.py) deve cadere su scipy → il guardiano esce rosso.
   Uso: npm run figurine-729 (verde, poi rosso atteso). */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), ROSSO = process.env.CPM_NO_G729 === '1';
const finto = fs.mkdtempSync(path.join(os.tmpdir(), 'senza-scipy-729-')); fs.mkdirSync(path.join(finto, 'scipy'));
fs.writeFileSync(path.join(finto, 'scipy', '__init__.py'), "raise ImportError('scipy reso introvabile dal guardiano figurine-729')\n");
const env = { ...process.env, PYTHONPATH: finto + (process.env.PYTHONPATH ? path.delimiter + process.env.PYTHONPATH : '') };
/* il braccio rosso carica tools/teste-470.py come faceva lo strumento prima del giro 729, poi chiama lo stesso main --controlla */
const PY_ROSSO = `
import sys, os, importlib.util
base = sys.argv[1]; sys.argv = ['teste-470-figurine.py', '--controlla']
sp = importlib.util.spec_from_file_location('fig', os.path.join(base, 'tools', 'teste-470-figurine.py')); fig = importlib.util.module_from_spec(sp); sp.loader.exec_module(fig)
sp = importlib.util.spec_from_file_location('t470', os.path.join(base, 'tools', 'teste-470.py')); t470 = importlib.util.module_from_spec(sp); sp.loader.exec_module(t470)
fig.attaccatura = lambda: (t470.ATT_AZ, t470.ATT_Y)
fig.main()
`;
const r = ROSSO ? spawnSync('python3', ['-B', '-c', PY_ROSSO, ROOT], { env, encoding: 'utf8' })
  : spawnSync('python3', ['-B', path.join(ROOT, 'tools', 'teste-470-figurine.py'), '--controlla'], { env, encoding: 'utf8' });
fs.rmSync(finto, { recursive: true, force: true });
const uscita = ((r.stdout || '') + (r.stderr || '')).trim().split('\n').slice(-2).join(' | ');
const sorgente = fs.readFileSync(path.join(ROOT, 'tools', 'teste-470-figurine.py'), 'utf8');
const dif = [];
if (r.status !== 0) dif.push(`rigenerazione senza scipy fallita (uscita ${r.status}): ${uscita}`);
if (!ROSSO && /exec_module|import scipy|from scipy/.test(sorgente)) dif.push('teste-470-figurine.py carica ancora un modulo o scipy');
console.log(`figurine-729 · braccio ${ROSSO ? 'ROSSO (CPM_NO_G729=1: caricamento di prima)' : 'verde'} · ${uscita}`);
if (dif.length) { console.log('ROSSO · ' + dif.join(' · ')); process.exit(1); }
console.log('VERDE · la tabella delle figurine si rigenera senza scipy ed e\' identica a quella in git'); process.exit(0);
