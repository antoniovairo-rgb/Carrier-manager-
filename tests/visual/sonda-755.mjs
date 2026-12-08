/* [giro 755 PO-925] sonda: variabilita' del lavoro di riferimento fra lanci del browser. Stampa per ogni lancio le prove grezze,
   la mediana delle 5 dopo 2 di riscaldamento (metodo 690) e il minimo (metodo 755). Uso: node sonda-755.mjs [lanci] */
import { launchBrowser } from './lib/harness.mjs'; import { lentezzaMacchina } from './lib/macchina-690.mjs';
const N = +(process.argv[2] || 8); const righe = [];
for (let i = 0; i < N; i++) { const b = await launchBrowser(); try { const m = await lentezzaMacchina(b); righe.push(m); console.log(JSON.stringify(m)); } finally { await b.close(); } }
const sp = k => { const v = righe.map(r => r[k]).filter(x => x != null); return v.length ? `${Math.min(...v)}–${Math.max(...v)} (escursione ${(100 * (Math.max(...v) / Math.min(...v) - 1)).toFixed(1)}%)` : '-'; };
console.log(`mediana690: ${sp('med')} · minimo755: ${sp('ms')}`);
