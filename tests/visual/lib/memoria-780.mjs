/* [giro 780 PO-987] Lettura della memoria dei processi del browser del banco e della macchina, da /proc (Linux). Nessuna dipendenza.
   Serve alla sonda misura-780 e al tetto di pagine aperte (attesaMemoria780 in harness). */
import fs from 'node:fs';

const leggi = f => { try { return fs.readFileSync(f, 'utf8'); } catch (e) { return ''; } };

/* MemAvailable in MB (0 se non leggibile: chi la usa tratta 0 come «non so» e non blocca nessuno). */
export function memDisponibileMB780() {
  const m = /MemAvailable:\s+(\d+) kB/.exec(leggi('/proc/meminfo'));
  return m ? Math.round(+m[1] / 1024) : 0;
}

/* RSS (MB) dei discendenti di `pidRadice`: renderer, gpu, browser. */
export function memoriaProcessi780(pidRadice) {
  const out = { totaleMB: 0, renderer: [], gpuMB: 0, browserMB: 0, altriMB: 0 };
  if (!pidRadice) return out;
  const figli = new Map(); const info = new Map();
  for (const d of fs.existsSync('/proc') ? fs.readdirSync('/proc') : []) {
    if (!/^\d+$/.test(d)) continue;
    const st = leggi(`/proc/${d}/stat`); if (!st) continue;
    const dopo = st.slice(st.lastIndexOf(')') + 2).split(' ');
    const ppid = +dopo[1]; info.set(+d, ppid);
    if (!figli.has(ppid)) figli.set(ppid, []);
    figli.get(ppid).push(+d);
  }
  const pila = [pidRadice]; const visti = new Set();
  while (pila.length) {
    const p = pila.pop(); if (visti.has(p)) continue; visti.add(p);
    const rss = /VmRSS:\s+(\d+) kB/.exec(leggi(`/proc/${p}/status`));
    const mb = rss ? Math.round(+rss[1] / 1024) : 0;
    const cmd = leggi(`/proc/${p}/cmdline`);
    const tipo = (/--type=(\w[\w-]*)/.exec(cmd) || [])[1] || 'browser';
    out.totaleMB += mb;
    if (tipo === 'renderer') out.renderer.push(mb); else if (tipo === 'gpu-process') out.gpuMB += mb; else if (tipo === 'browser') out.browserMB += mb; else out.altriMB += mb;
    for (const f of figli.get(p) || []) pila.push(f);
  }
  return out;
}

/* Pid dei processi «browser» di chromium figli di questo processo node (Playwright non espone br.process()). */
export function pidBrowser780() {
  const r = [];
  for (const d of fs.readdirSync('/proc')) {
    if (!/^\d+$/.test(d)) continue;
    const st = leggi(`/proc/${d}/stat`); if (!st) continue;
    const ppid = +st.slice(st.lastIndexOf(')') + 2).split(' ')[1];
    if (ppid !== process.pid) continue;
    const cmd = leggi(`/proc/${d}/cmdline`);
    if (/chrom/i.test(cmd) && !/--type=/.test(cmd)) r.push(+d);
  }
  return r;
}

/* ---- Tetto per memoria: prenotazioni condivise fra i processi della macchina ------------------------------------------------
   Misura (giro 780, misura-780.mjs): una partita aperta nel banco pesa ~1,0 GB di renderer (cresce: 0,6 → 0,95 GB in 20 s) + il
   processo grafico software del suo browser (0,5-1,1 GB, condiviso fra le pagine dello stesso browser) + ~0,2 GB del browser: ~1,9 GB
   per la prima pagina, ~1,2 GB per ogni pagina in piu'. Sette processi con tre partite ciascuno sono ~30 GB su una macchina da 16:
   il kernel (senza swap) uccide un processo e la pagina «sparisce». Qui ogni apertura PRENOTA la sua parte prima di nascere;
   MemAvailable non la conta ancora (la memoria arriva nei 60-90 s dopo), quindi si sottraggono le prenotazioni vive degli altri. */
const dir780 = () => process.env.CPM_MEM_DIR_780 || '/tmp/cpm-mem-780';
const spento780 = () => process.env.CPM_NO_G780 === '1' || process.env.__CPM_NO_G780 === '1';
export const MB_PAGINA_780 = () => +process.env.CPM_MEM_PAGINA_MB || 2600;     /* prenotazione per apertura (prima pagina ~1,9 GB + crescita) */
export const MB_RISERVA_780 = () => +process.env.CPM_MEM_RISERVA_MB || 1500;   /* lasciata al sistema e al resto della catena */
export const SCADENZA_PRENOTAZIONE_780 = () => +process.env.CPM_MEM_SCADENZA_MS || 90000;
export const ATTESA_MAX_780 = () => +process.env.CPM_MEM_ATTESA_MS || 600000;

const viva = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
function conLucchetto(f) {
  fs.mkdirSync(dir780(), { recursive: true });
  const L = dir780() + '/lock'; const fine = Date.now() + 4000;
  for (;;) {
    try { fs.mkdirSync(L); break; }
    catch (e) {
      try { if (Date.now() - fs.statSync(L).mtimeMs > 5000) fs.rmdirSync(L); } catch (e2) {}
      if (Date.now() > fine) break; /* lucchetto che non si libera: si va avanti, meglio un conteggio imperfetto che un banco fermo */
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25);
    }
  }
  try { return f(); } finally { try { fs.rmdirSync(L); } catch (e) {} }
}
/* Somma delle prenotazioni vive di ALTRI processi (pid vivo e non scadute); pulisce quelle morte. */
export function riservatoAltri780(adesso = Date.now()) {
  let tot = 0;
  for (const f of fs.existsSync(dir780()) ? fs.readdirSync(dir780()) : []) {
    const m = /^(\d+)-(\d+)\.json$/.exec(f); if (!m) continue;
    let r; try { r = JSON.parse(fs.readFileSync(dir780() + '/' + f, 'utf8')); } catch (e) { continue; }
    if (!viva(+m[1]) || adesso - r.t > SCADENZA_PRENOTAZIONE_780()) { try { fs.unlinkSync(dir780() + '/' + f); } catch (e) {} continue; }
    if (+m[1] !== process.pid) tot += r.mb;
  }
  return tot;
}
let _n780 = 0;
export const attese780 = [];   /* ogni attesa che e' durata: {ms, dispMB, riservatoMB, scaduta} — la legge il rapporto della sonda */
/* Attende finche' disponibile - prenotato_da_altri >= prenotazione + riserva, poi PRENOTA e ritorna. Dopo ATTESA_MAX procede lo stesso
   e lo DICHIARA (scaduta:true): un banco fermo per sempre sarebbe peggio di una pagina in piu'. Con CPM_NO_G780=1 non fa nulla. */
export async function attesaMemoria780({ leggiDisp = memDisponibileMB780, dormi = ms => new Promise(r => setTimeout(r, ms)), etichetta = '' } = {}) {
  if (spento780()) return { saltata: true };
  const t0 = Date.now(); let ultima = null; let scaduta = false;
  for (;;) {
    const esito = conLucchetto(() => {
      const disp = leggiDisp(); const altri = riservatoAltri780();
      ultima = { disp, altri };
      if (disp === 0 || disp - altri >= MB_PAGINA_780() + MB_RISERVA_780()) { /* disp 0 = non leggibile: non si blocca nessuno */
        fs.writeFileSync(`${dir780()}/${process.pid}-${++_n780}.json`, JSON.stringify({ t: Date.now(), mb: MB_PAGINA_780() })); return true;
      }
      return false;
    });
    if (esito) break;
    if (Date.now() - t0 > ATTESA_MAX_780()) { scaduta = true; conLucchetto(() => fs.writeFileSync(`${dir780()}/${process.pid}-${++_n780}.json`, JSON.stringify({ t: Date.now(), mb: MB_PAGINA_780() }))); break; }
    await dormi(1500 + Math.floor(Math.random() * 1000));
  }
  const ms = Date.now() - t0;
  const r = { ms, dispMB: ultima && ultima.disp, riservatoMB: ultima && ultima.altri, scaduta };
  if (ms > 1500 || scaduta) { attese780.push(r); console.error(`[memoria-780] ${etichetta}attesa ${Math.round(ms / 1000)} s per la memoria (disponibili ${r.dispMB} MB, prenotati da altri ${r.riservatoMB} MB)${scaduta ? ' — SCADUTA, procedo lo stesso' : ''}`); }
  return r;
}

/* Perche' una pagina e' sparita: ultimi numeri di memoria + se il browser e' ancora vivo. Entra nel messaggio dell'errore. */
export function causaPerdita780(page) {
  const disp = memDisponibileMB780();
  let browserVivo = null; try { browserVivo = page.context().browser().isConnected(); } catch (e) {}
  return { dispMB: disp, browserVivo, paginaChiusa: (() => { try { return page.isClosed(); } catch (e) { return null; } })() };
}
export const isPerdita780 = e => /Target (page, context or browser has been )?closed|Target crashed|Page crashed|has been closed|browser has been closed/i.test(String((e && e.message) || e));
