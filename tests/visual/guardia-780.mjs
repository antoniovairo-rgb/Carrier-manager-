/* [giro 780 PO-987] Guardiano «le pagine non spariscono per memoria, e se spariscono si dice e si riprova» (npm run memoria-780).
   A · TETTO PER MEMORIA (puro, senza browser): con 5000 MB disponibili e 2600 MB gia' prenotati da un altro processo, un'apertura che ne
       chiede 2600 + 1500 di riserva deve ATTENDERE; quando la prenotazione dell'altro scade passa. Con la prenotazione che non scade mai
       e un'attesa massima di 60 ms procede lo stesso e lo DICHIARA (scaduta). Rosso (CPM_NO_G780=1): non attende affatto.
   B · PERDITA DICHIARATA E RIPRESA (browser vero): durante apriPartita780 il processo renderer della pagina viene ucciso (kill per pid,
       mai pkill); l'apertura deve dire «perdita-780» con la memoria, riaprire UNA volta su una pagina nuova e arrivare alla partita.
       Rosso: errore grezzo «Target … closed», nessuna ripresa.
   Esce 0 solo se il verde passa E il rosso fallisce. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { launchBrowser, startServer, apriPartita780, openMatch } from './lib/harness.mjs';
import { attesaMemoria780, memoriaProcessi780, pidBrowser780 } from './lib/memoria-780.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cpm-g780-'));
process.env.CPM_MEM_DIR_780 = dir;
/* le costanti di memoria-780 leggono la cartella all'import: la si imposta PRIMA, quindi questo file importa dopo l'assegnazione grazie
   all'import dinamico qui sotto per il modulo; i due import statici sopra l'hanno gia' caricato: per questo la cartella si passa anche da env
   al processo figlio. Per semplicita' il guardiano gira UN processo figlio per braccio. */
if (!process.env.G780_FIGLIO) {
  const { spawnSync } = await import('node:child_process');
  const lancia = rosso => spawnSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, G780_FIGLIO: '1', ...(rosso ? { CPM_NO_G780: '1' } : {}) }, encoding: 'utf8', timeout: 500000 });
  const v = lancia(false), r = lancia(true);
  const riga = o => (o.stdout.match(/^G780 (.*)$/m) || [])[1];
  console.log('VERDE  ', riga(v) || ('nessun esito: ' + (v.stderr || '').slice(-300)));
  console.log('ROSSO  ', riga(r) || ('nessun esito: ' + (r.stderr || '').slice(-300)));
  const jv = riga(v) ? JSON.parse(riga(v)) : { ok: false }, jr = riga(r) ? JSON.parse(riga(r)) : { ok: true };
  const ok = jv.ok === true && jr.ok === false;
  console.log(ok ? '✅ PASS memoria-780: verde passa, rosso (CPM_NO_G780=1) fallisce' : '❌ FAIL memoria-780: verde ' + jv.ok + ', rosso ' + jr.ok);
  process.exit(ok ? 0 : 1);
}

const rosso = process.env.CPM_NO_G780 === '1';
const res = {};
/* ---- A ---- */
{
  const altri = path.join(dir, '1-1.json'); /* pid 1: sempre vivo */
  fs.writeFileSync(altri, JSON.stringify({ t: Date.now(), mb: 2600 }));
  let dormite = 0;
  const r = await attesaMemoria780({ leggiDisp: () => 5000, dormi: async () => { dormite++; fs.rmSync(altri, { force: true }); } });
  res.A_attende = dormite >= 1 && !r.saltata;
  process.env.CPM_MEM_ATTESA_MS = '60';
  fs.writeFileSync(altri, JSON.stringify({ t: Date.now(), mb: 2600 }));
  const r2 = await attesaMemoria780({ leggiDisp: () => 5000, dormi: ms => new Promise(x => setTimeout(x, 20)) });
  res.A_dichiara_scadenza = r2.scaduta === true;
  delete process.env.CPM_MEM_ATTESA_MS;
  fs.rmSync(altri, { force: true });
}
/* ---- B ---- */
{
  const srv = await startServer(); const port = srv.address().port;
  const br = await launchBrowser();
  let ucciso = false; let errGrezzo = null; let messaggi = [];
  const origErr = console.error; console.error = (...a) => { messaggi.push(a.join(' ')); };
  const prepara = async page => {
    if (ucciso) return; ucciso = true;
    setTimeout(() => { try { const m = memoriaProcessi780(pidBrowser780()[0]); /* un solo renderer: la pagina */ const ps = renderers(); process.stderr.write('[g780] uccido ' + JSON.stringify(ps) + ' radice ' + pidBrowser780() + '\n'); ps.forEach(p => { try { process.kill(p, 'SIGKILL'); } catch (e) {} }); } catch (e) {} }, 1200);
  };
  function renderers() {
    const out = []; const radice = pidBrowser780()[0]; if (!radice) return out;
    for (const d of fs.readdirSync('/proc')) { if (!/^\d+$/.test(d)) continue; let c = ''; try { c = fs.readFileSync(`/proc/${d}/cmdline`, 'utf8'); } catch (e) { continue; } if (/--type=renderer/.test(c)) out.push(+d); }
    return out;
  }
  let ap = null;
  try { ap = await apriPartita780(br, port, {}, { viewport: { width: 412, height: 915 }, prepara }); }
  catch (e) { errGrezzo = String(e.message).split('\n')[0].slice(0, 160); }
  console.error = origErr;
  res.B_ripresa = !!(ap && ap.riprese === 1 && ap.total > 0);
  res.B_dichiarata = messaggi.some(m => /\[ripresa-780\]/.test(m) && /perdita-780/.test(m) && /MB/.test(m));
  res.B_errore = errGrezzo; res.B_riprese = ap ? ap.riprese : null;
  await br.close().catch(() => {}); srv.close();
}
const ok = res.A_attende && res.A_dichiara_scadenza && res.B_ripresa && res.B_dichiarata;
console.log('G780 ' + JSON.stringify({ rosso, ok, ...res }));
process.exit(0);
