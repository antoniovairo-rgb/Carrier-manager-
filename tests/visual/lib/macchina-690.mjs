/* [giro 690 PO-801] QUANTO E' LENTA QUESTA MACCHINA, rispetto al banco su cui sono state fissate le soglie.
   Un lavoro di JavaScript fisso (deterministico, nessun disegno) gira in una pagina vuota del browser della sonda: mediana di 5 prove
   dopo 2 di riscaldamento. Il rapporto con la mediana del banco (RIF_MS, misurata nella sessione cloud del giro 690) dice di quanto
   il filo principale di questa macchina e' piu' lento. Serve ai guardiani che rallentano la CPU per «fare il telefono»
   (respiro-534: CPU x4): sul treno la macchina e' gia' 2-4 volte piu' lenta e il x4 si sommava, quindi il telefono simulato era
   un telefono da x8-x16. Con `cpuPerTelefono` il rallentamento chiesto alla CDP e' quello che porta QUESTA macchina al telefono
   del banco (mai sotto 1: una macchina piu' lenta del telefono non si puo' accelerare, e lo si dichiara).
   Uso: const m = await lentezzaMacchina(browser) → { ms, rif, fattore } ; cpuPerTelefono(4, m.fattore) */
export const RIF_MS = 25;/* mediana del lavoro sul banco (sessione cloud del giro 690, 4 CPU): 25,5 · 23,1 · 25,9 ms; con la CPU rallentata dalla CDP x2 52,4 e x4 112,8 (il lavoro scala col rallentamento, quindi misura la stessa cosa) */
const LAVORO = () => { let s = 0x9e3779b9 >>> 0; const a = new Float64Array(120000);
  for (let i = 0; i < a.length; i++) { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; a[i] = s / 4294967296; }
  a.sort(); let h = 0; for (let k = 0; k < 40; k++) { const o = {}; for (let i = 0; i < 2000; i++) o['k' + ((i * 7919 + k) % 1543)] = i; h += Object.keys(o).length; }
  let str = ''; for (let i = 0; i < 20000; i++) str += String.fromCharCode(65 + (i % 26)); return a[60000] + h + str.length; };
export async function lentezzaMacchina(browser) {
  const ctx = await browser.newContext(); const p = await ctx.newPage();
  try { await p.goto('about:blank');
    const ms = await p.evaluate((src) => { const f = new Function('return (' + src + ')')(); const t = []; for (let i = 0; i < 7; i++) { const a = performance.now(); f(); t.push(performance.now() - a); }
      const b = t.slice(2).sort((x, y) => x - y); return b[2]; }, LAVORO.toString());
    return { ms: +ms.toFixed(1), rif: RIF_MS, fattore: +(ms / RIF_MS).toFixed(2) };
  } finally { await ctx.close(); }
}
/* rallentamento CDP che porta questa macchina al «telefono» del banco (banco x obiettivo) */
export const cpuPerTelefono = (obiettivo, fattore) => Math.max(1, +(obiettivo / Math.max(0.25, fattore || 1)).toFixed(2));
