#!/usr/bin/env node
/* [giro 526 · PO-678] GUARDIANO dell'ATTACCATURA sulle TESTE NUOVE (giri 470/502/507): nei primi piani nessuna fascia chiara fra capelli e fronte.
   Il guardiano del giro 414 (attaccatura-414) resta e copre la testa del pacchetto (composizione della maschera del giro 240), ma fotografa
   quando 1 testa nuova su 22 e' pronta: le teste nuove non le vedeva. Questo gira la sonda misura-526: prepartita finche' la cottura e'
   finita, ingresso in campo con 22/22 teste nuove, poi la serata di presentazione (6 corpi, scena e renderer propri); di NOTTE e di GIORNO,
   braccio verde e braccio rosso (window.__CPM_NO_G526: la sonda dipinge sulla trama cotta la fascia del giro 412), due pagine alla volta.
   ECCESSO per scatto = quota di pixel chiari nel confine pelle/capelli MENO quella nell'anello di pelle subito dopo (vedi analizza526).
   SOGLIE (dichiarate prima di scrivere il guardiano, dopo aver visto i due bracci, lo dico): verde = nessuno scatto oltre 5 punti (la soglia
   del giro 414); ogni scena con tutte le teste nuove indossate (ingresso 22/22, serata >= 2) e ogni scatto giudicato salvo le teste senza
   capelli (uno non giudicato per altro motivo = rosso). Rosso = almeno uno scatto oltre 5 punti per scena e per ora, altrimenti la misura e'
   cieca e il guardiano esce rosso. Uso: npm run capelli-526 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const SOGLIA = 0.05, SCENE = ['ingresso', 'serata'], MIN_TESTE = { ingresso: 22, serata: 2 };
fs.mkdirSync('out/g526', { recursive: true });
const corsa = (tod, rosso) => new Promise(res => { const J = `out/g526/guardiano-${tod}-${rosso ? 'rosso' : 'verde'}.json`; try { fs.unlinkSync(J); } catch (e) {}
  const c = spawn(process.execPath, ['misura-526.mjs', ...(rosso ? ['--rosso'] : [])], { env: { ...process.env, CPM_TOD: tod, CPM_JSON: J, CPM_SCENE: SCENE.join(','), CPM_FOTO: '' }, stdio: ['ignore', 'pipe', 'pipe'] }); let out = '';
  c.stdout.on('data', d => out += d); c.stderr.on('data', d => out += d);
  c.on('close', code => { let r = null; try { r = JSON.parse(fs.readFileSync(J, 'utf8')); } catch (e) {} res({ tod, rosso, code, r, out }); }); });
const esiti = [...await Promise.all([corsa('night', false), corsa('night', true)]), ...await Promise.all([corsa('day', false), corsa('day', true)])];
let ok = true; const righe = [];
for (const e of esiti) for (const sc of SCENE) {
  const nome = `${e.tod} ${e.rosso ? 'ROSSO' : 'verde'} ${sc}`;
  if (!e.r || !e.r.righe) { ok = false; righe.push(`${nome}: NON GIUDICATO (sonda uscita ${e.code})\n${e.out.slice(-600)}`); continue; }
  const T = (e.r.teste || {})[sc] || {}, R = e.r.righe.filter(x => x.scena === sc), G = R.filter(x => x.giudicato), calvi = R.filter(x => !x.giudicato && x.nCap < 200 && x.nInt >= 200).length, altri = R.length - G.length - calvi;
  const fuori = G.filter(x => x.eccesso > SOGLIA), mx = G.reduce((m, x) => x.eccesso > m.eccesso ? x : m, { eccesso: -1 });
  const msg = `${nome}: teste nuove ${T.nuove}/${T.n} · scatti giudicati ${G.length}/${R.length} (senza capelli ${calvi}) · eccesso massimo ${(mx.eccesso * 100).toFixed(1)} punti (${mx.nome} ${mx.ang}) · oltre ${SOGLIA * 100} punti: ${fuori.length}`;
  if (!(T.n >= MIN_TESTE[sc] && T.nuove === T.n) || !G.length || altri > 0) { ok = false; righe.push(msg + ' — NON GIUDICATO: teste nuove mancanti o scatti non giudicati'); continue; }
  if (!e.rosso && fuori.length) { ok = false; righe.push(msg + ' — ROSSO: fascia chiara all\'attaccatura ' + fuori.map(x => `${x.nome} ${x.ang} ${(x.eccesso * 100).toFixed(1)}`).join(' · ')); continue; }
  if (e.rosso && !fuori.length) { ok = false; righe.push(msg + ' — il braccio rosso non mostra la fascia: misura CIECA'); continue; }
  righe.push(msg + (e.rosso ? ' — il rosso vede la fascia' : ' — verde'));
}
righe.forEach(r => console.log(r));
console.log(ok ? '✅ capelli-526 VERDE (teste nuove pulite all\'attaccatura, il rosso vede la fascia)' : '❌ capelli-526 ROSSO');
process.exit(ok ? 0 : 1);
