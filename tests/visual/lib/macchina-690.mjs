/* [giro 690 PO-801] QUANTO E' LENTA QUESTA MACCHINA, rispetto al banco su cui sono state fissate le soglie.
   Un lavoro di JavaScript fisso (deterministico, nessun disegno) gira in una pagina vuota del browser della sonda: mediana di 5 prove
   dopo 2 di riscaldamento. Il rapporto con la mediana del banco (RIF_MS, misurata nella sessione cloud del giro 690) dice di quanto
   il filo principale di questa macchina e' piu' lento. Serve ai guardiani che rallentano la CPU per «fare il telefono»
   (respiro-534: CPU x4): sul treno la macchina e' gia' 2-4 volte piu' lenta e il x4 si sommava, quindi il telefono simulato era
   un telefono da x8-x16. Con `cpuPerTelefono` il rallentamento chiesto alla CDP e' quello che porta QUESTA macchina al telefono
   del banco (mai sotto 1: una macchina piu' lenta del telefono non si puo' accelerare, e lo si dichiara).
   Uso: const m = await lentezzaMacchina(browser) → { ms, rif, fattore } ; cpuPerTelefono(4, m.fattore) */
export const PROVE755 = 10;/* [giro 755] prove misurate dopo 2 di riscaldamento */
export const RIF_MS = 22.4;/* [giro 755 PO-925] MINIMO di 10 prove sul banco (sessione cloud del giro 755, 4 CPU), mediana dei minimi di 10 lanci: 22,0-22,6 ms; con disturbo a scatti su 4 processi 22,3-23,0. Sostituisce la mediana di 5 (RIF_MS_690), che sullo stesso banco andava da 22,8 a 30,2 */
export const RIF_MS_690 = 25;/* mediana del lavoro sul banco (sessione cloud del giro 690, 4 CPU): 25,5 · 23,1 · 25,9 ms; con la CPU rallentata dalla CDP x2 52,4 e x4 112,8 (il lavoro scala col rallentamento, quindi misura la stessa cosa) */
const LAVORO = () => { let s = 0x9e3779b9 >>> 0; const a = new Float64Array(120000);
  for (let i = 0; i < a.length; i++) { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; a[i] = s / 4294967296; }
  a.sort(); let h = 0; for (let k = 0; k < 40; k++) { const o = {}; for (let i = 0; i < 2000; i++) o['k' + ((i * 7919 + k) % 1543)] = i; h += Object.keys(o).length; }
  let str = ''; for (let i = 0; i < 20000; i++) str += String.fromCharCode(65 + (i % 26)); return a[60000] + h + str.length; };
export async function lentezzaMacchina(browser) {
  const ctx = await browser.newContext(); const p = await ctx.newPage();
  try { await p.goto('about:blank');
    const t = await p.evaluate(([src, n]) => { const f = new Function('return (' + src + ')')(); const t = []; for (let i = 0; i < n; i++) { const a = performance.now(); f(); t.push(performance.now() - a); } return t; }, [LAVORO.toString(), PROVE755 + 2]);
    const b = t.slice(2), ord = b.slice().sort((x, y) => x - y), med = ord[Math.floor(ord.length / 2)];
    /* [giro 755 PO-925] il disturbo (altri processi, GC, frequenza della CPU) puo' solo ALLUNGARE una prova, mai accorciarla: il minimo
       e' la stima del lavoro senza disturbo, la mediana di 5 ballava 22,8-30,2 ms fra lanci sullo stesso banco. CPM_NO_G755=1 = mediana
       delle prime 5 contro il riferimento di prima (25). */
    const no755 = !!process.env.CPM_NO_G755, ms = no755 ? b.slice(0, 5).sort((x, y) => x - y)[2] : ord[0], rif = no755 ? RIF_MS_690 : RIF_MS;
    return { ms: +ms.toFixed(1), rif, fattore: +(ms / rif).toFixed(2), med: +med.toFixed(1), prove: b.map(x => +x.toFixed(1)), metodo: no755 ? 'mediana690' : 'minimo755' };
  } finally { await ctx.close(); }
}
/* rallentamento CDP che porta questa macchina al «telefono» del banco (banco x obiettivo) */
export const cpuPerTelefono = (obiettivo, fattore) => Math.max(1, +(obiettivo / Math.max(0.25, fattore || 1)).toFixed(2));
