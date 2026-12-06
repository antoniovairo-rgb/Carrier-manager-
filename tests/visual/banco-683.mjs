#!/usr/bin/env node
/* [giro 683 — PO-880] GUARDIANO «IL BANCO FORZATO NON DIPENDE DAL CARICO». Rosso __CPM_NO_G683 (src/15: col banco `banco683=1`, messo da
   openMatch quando carica tutte le scene, il motore del possesso non nasce prima di __CPM_LOAD_ALL).
   Perche': misurato con misura-683 (14 pagine, 7 processi insieme) 4 pagine su 14 facevano nascere il motore nel provino, prima delle
   scene forzate; nelle scene offensive i ventidue li muoveva allora `scenaMuovi` dalle posizioni ereditate (x media avversari ~80,
   1-4 u a scena: «difensori lontani», 4 deviazioni invece di 7-8 nel giro 675) invece dello scrittore di scena (x ~88, 10-12 u).
   La pagina lenta si provoca, non si aspetta: `attesaProvino` (4 s in `playing` prima di LOAD_ALL) fa nascere il motore ogni volta.
     VERDE (pagina lenta, e pagina normale): alla prima forzatura il motore NON c'e'; nella pagina lenta almeno una nascita bloccata;
            spostamento medio per scena >= 8 u e x media avversari >= 84.
     ROSSO (pagina lenta + __CPM_NO_G683): il motore c'e' alla prima forzatura e le posizioni restano ferme (spostamento < 6 u).
   Corpi spenti (la posizione logica non dipende dai corpi; misurato anche coi corpi accesi, rapporto del giro 683).
   Uso: node banco-683.mjs · CPM_SOLO=verde|normale|rosso · CPM_SCENE=2,22,62 */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { pagina683 } from './misura-683.mjs';
const SOLO = process.env.CPM_SOLO || '';
const SCENE = (process.env.CPM_SCENE || '2,22,62').split(',').map(Number);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0; const righe = [];
const BRACCI = [{ nome: 'verde', attesa: 4000, flags: '' }, { nome: 'normale', attesa: 0, flags: '' }, { nome: 'rosso', attesa: 4000, flags: '__CPM_NO_G683' }];
for (const B of BRACCI) { if (SOLO && SOLO !== B.nome) continue; const motivi = [];
  const R = await pagina683(b, port, { scene: SCENE, flags: B.flags, glb: false, nome: 'Banco683', attesaProvino: B.attesa });
  const ax = R.righe.reduce((a, r) => a + r.ax, 0) / Math.max(1, R.righe.length), mv = R.righe.slice(1).reduce((a, r) => a + r.mv, 0) / Math.max(1, R.righe.length - 1);
  console.log(`[${B.nome}] attesa nel provino ${B.attesa} ms · motore alla prima forzatura ${R.prima.mot} · nascite bloccate ${R.prima.b683} · x media avversari ${ax.toFixed(1)} · spostamento per scena ${mv.toFixed(1)} u · errori ${R.errori.length}`);
  console.log(`[${B.nome}]   ` + R.righe.map(r => `${r.k}:x${r.ax}/${r.mv}u`).join(' '));
  if (R.errori.length) motivi.push('errori di pagina: ' + R.errori[0]);
  if (R.righe.length < 4) motivi.push(`non giudicato: ${R.righe.length} scene`);
  else if (B.nome !== 'rosso') {
    if (R.prima.mot) motivi.push('il motore e\' gia\' nato alla prima forzatura');
    if (B.attesa && !R.prima.b683) motivi.push('nessuna nascita bloccata nella pagina lenta: il caso non e\' stato provocato');
    if (mv < 8) motivi.push(`posizioni ferme: ${mv.toFixed(1)} u a scena (< 8)`); if (ax < 84) motivi.push(`difensori indietro: x media ${ax.toFixed(1)} (< 84)`);
  } else {
    if (!R.prima.mot) motivi.push('non giudicato: col rosso il motore non e\' nato nel provino');
    else if (mv >= 6) motivi.push(`il rosso non riproduce: ${mv.toFixed(1)} u a scena (atteso < 6)`);
  }
  righe.push(motivi.length ? `✗ braccio ${B.nome}: ${motivi.join(' · ')}` : `✓ braccio ${B.nome}: ${B.nome === 'rosso' ? 'senza la riparazione la pagina lenta parte col motore nato e le posizioni ferme' : 'il motore nasce solo dopo LOAD_ALL e le posizioni seguono le scene'}`);
  if (motivi.length) esito = 1; }
console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ banco-683 ROSSO' : '\n✅ banco-683 VERDE (verde + normale + rosso)');
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(esito), 200);
