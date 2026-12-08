#!/usr/bin/env node
/* [giro 745 · PO-896] GUARDIANO — lo stato salvato dopo una partita non dipende dalla sessione.
   misura-229 confrontava due sessioni identiche e trovava 6-12 differenze (fatica dal flusso di prova consumato dai fotogrammi,
   giornalista dell'intervista e indiscrezione di mercato da Math.random nudo). Il gioco, solo sul banco e su richiesta
   (__CPM_SEMINA745), risemina il flusso al fischio finale e quei sorteggi lo usano.
   Due bracci in parallelo, ognuno = misura-229 coppa, intera contro intera, con la seconda sessione PERTURBATA (flusso riseminato
   a partita finita, prima del dopo-partita):
   - VERDE: libro mastro identico, seme applicato in entrambe, 0 differenze nello stato salvato.
   - ROSSO (__CPM_NO_G745 nel gioco): le differenze devono comparire (almeno 1).
   Uso: npm run sessioni-745   ·   CPM_NO_G745=1 rovescia l'attesa del verde (prova che il guardiano morde). */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const braccio = (nome, extra) => new Promise((res) => {
  const f = `out/sessioni-745-${nome}.json`; fs.mkdirSync('out', { recursive: true }); try { fs.unlinkSync(f); } catch (e) {}
  const env = { ...process.env, CPM_M229_CONTROLLO: '1', CPM_M229_PERTURBA: '91745', CPM_M229_JSON: f, ...extra };
  const c = spawn(process.execPath, ['misura-229.mjs', 'cup'], { env, stdio: ['ignore', 'pipe', 'pipe'] }); let log = '';
  c.stdout.on('data', d => log += d); c.stderr.on('data', d => log += d);
  c.on('close', (code) => { let r = null; try { r = JSON.parse(fs.readFileSync(f, 'utf8'))[0]; } catch (e) {} res({ nome, code, r, log }); });
});
const rossoGioco = process.env.CPM_NO_G745 === '1';
const [V, R] = await Promise.all([braccio('verde', rossoGioco ? { CPM_M229_ROSSO: '1' } : {}), braccio('rosso', { CPM_M229_ROSSO: '1' })]);
const desc = (b) => { const r = b.r; if (!r) return `${b.nome}: nessun esito (uscita ${b.code})\n${b.log.slice(-800)}`;
  return `${b.nome}: finite ${r.finite} · libro mastro ${r.ledger.n} prima differenza ${r.ledger.primaDiff} · seme ${r.semina745} · differenze ${r.diffStato.length}` +
    r.diffStato.slice(0, 6).map(x => `\n    ${x.k}: ${x.intera} · ${x.solo}`).join(''); };
const ok = (b) => b.r && b.r.finite.every(Boolean) && b.r.ledger.primaDiff === -1 && !b.r.err.some(Boolean);
const verde = ok(V) && V.r.diffStato.length === 0 && V.r.semina745.every(n => n >= 1);
const rosso = ok(R) && R.r.diffStato.length >= 1 && R.r.semina745.every(n => n === 0);
console.log(desc(V)); console.log(desc(R));
console.log(`braccio verde: ${verde ? 'VERDE' : 'ROSSO'} (atteso: 0 differenze col seme del dopo-partita)`);
console.log(`braccio rosso: ${rosso ? 'MORDE' : 'NON MORDE'} (atteso: differenze senza seme)`);
const pass = verde && rosso;
console.log(pass ? '✅ PASS sessioni-745' : '❌ FAIL sessioni-745');
process.exit(pass ? 0 : 1);
