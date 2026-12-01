#!/usr/bin/env node
/* [giro 478 · PO-702/703] GUARDIANO della LETTURA ROBUSTA DEL RITRATTO (tools/volto-478.py) — statico: niente browser, solo python3 + numpy + Pillow.
   Le prove stanno in volto-478-prove.py: 64 figurine nostre (quelle in cui il catalogo e la lettura dell'originale concordano), ognuna in
   8 trasformazioni LIEVI (spostata e ingrandita · rimpicciolita su un muro · muro coi quadri e felpa scura · luce di lato · presa dal basso ·
   inclinata · «selfie» = tutto insieme, 3:4) e 6 FORTI (testa tagliata · luce forte · dal basso forte · inclinata 20° · mezzo volto fuori ·
   nessun volto). Esito ammesso: letta giusta oppure rifiutata. Il difetto e' «accettata sbagliata» (il mostro con gli occhi sulla fronte).
   Due bracci, tutti e due obbligati:
     VERDE  lettura robusta          → 0 accettate sbagliate, giuste sui lievi ≥ 90 %, rifiuti sui lievi ≤ 10 %
     ROSSO  CPM_NO_G478=1 (lettura del giro 474, nessun controllo) → deve uscire rosso
   Uso: node volto-478-guardiano.mjs   (≈ 8 minuti su 4 processori) · CPM_ROSSO=1 solo il braccio rosso · CPM_VERDE=1 solo il verde */
import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const QUI = path.dirname(fileURLToPath(import.meta.url));
function braccio(rosso) {
  const env = { ...process.env }; if (rosso) env.CPM_NO_G478 = '1'; else delete env.CPM_NO_G478;
  const r = spawnSync('python3', ['-B', path.join(QUI, 'volto-478-prove.py')], { encoding: 'utf8', env, maxBuffer: 32 * 1024 * 1024 });
  process.stdout.write(r.stdout || ''); if (r.status === null || /Traceback/.test(r.stderr || '')) process.stderr.write((r.stderr || '').split('\n').slice(-12).join('\n') + '\n');
  const riga = (r.stdout || '').trim().split('\n').pop() || '', giudicato = /^(VERDE|ROSSO) · braccio/.test(riga);
  return { uscita: r.status, riga, giudicato };
}
const soloRosso = !!process.env.CPM_ROSSO, soloVerde = !!process.env.CPM_VERDE; const esiti = []; let ok = true;
if (!soloRosso) { const v = braccio(false); const bene = v.giudicato && v.uscita === 0; esiti.push('braccio VERDE: ' + (bene ? 'verde' : v.giudicato ? 'ROSSO (' + v.riga + ')' : 'NON GIUDICATO = rosso (uscita ' + v.uscita + ')')); ok = ok && bene; }
if (!soloVerde) { const r = braccio(true); const bene = r.giudicato && r.uscita !== 0 && /accettate sbagliate/.test(r.riga); esiti.push('braccio ROSSO (CPM_NO_G478): ' + (bene ? 'rosso come deve' : r.giudicato ? 'NON e\' uscito rosso: il guardiano non guarda' : 'NON GIUDICATO = rosso (uscita ' + r.uscita + ')')); ok = ok && bene; }
console.log('\n' + esiti.join('\n')); console.log((ok ? '✅ volto-478 VERDE' : '❌ volto-478 ROSSO') + ' — ' + esiti.join(' · ')); process.exit(ok ? 0 : 1);
