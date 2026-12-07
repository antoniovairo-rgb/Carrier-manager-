import { startServer, launchBrowser } from './lib/harness.mjs';
import { partita423 } from './misura-423.mjs';
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const ii = (process.env.I || '7').split(',').map(Number);
const r = await Promise.all(ii.map(i => partita423(b, port, i, { idx: 0, forza: 1, rossi: process.env.ROSSI || '', fino: +(process.env.FINO || 45) })));
for (const p of r) console.log(JSON.stringify({ i: p.i, nome: p.nome, score: p.score, schede: p.s259 && p.s259.schede, scelte: p.s259 && p.s259.scelte, punti: p.punti, minMax: Math.max(0, ...Object.keys(p.pos || {}).map(Number)), errore: p.errore, errori: p.errori, rich: p.richieste }).slice(0, 2500));
await b.close(); srv.close();
