#!/usr/bin/env node
/* [giro 625 PO-800] SONDA (non guardiano): la parte B di allargati-423 giudica UNA partita (nome i=3) con la soglia «eroe dal centro
   >= 20 nei 10' dopo la scelta». Il treno grande del 5/12 ha misurato 14,8 → 17,1 (prima 2,5 → 24,5). Qui la stessa partita B (verde,
   __CPM_FORZA423 al 25', «Seguo le indicazioni») su piu' nomi, per sapere se la soglia sulla singola partita e' una moneta.
   Non giudica e non sceglie un nome: stampa. Uso: CPM_I=3,4,5,6,7,8 CPM_PAR=2 node misura-625-allargati.mjs */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { partita423, largo423 } from './misura-423.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const IS = (process.env.CPM_I || '3,4,5,6,7,8').split(',').map(Number), PAR = +(process.env.CPM_PAR || 2);
const srv = await startServer(); const port = srv.address().port;
const bs = []; for (let i = 0; i < PAR; i++) bs.push(await launchBrowser());
let next = 0; const ris = [];
await Promise.all(bs.map(async (b) => { while (next < IS.length) { const i = IS[next++];
  const p = await partita423(b, port, i, { idx: 0, forza: 1, rossi: '', fino: 45 });
  const sc = ((p.s259 && p.s259.scelte) || []).find(s => s.fatto === 'eroe_marcato');
  const r = { i, nome: p.nome, scheda: sc ? sc.min : null, prima: sc ? largo423(p, sc.min - 10, sc.min - 1) : null, dopo: sc ? largo423(p, sc.min + 1, sc.min + 10) : null, rich: p.w423 && p.w423.richiesta ? p.w423.richiesta.tipo : null, err: p.errore || null };
  ris.push(r); console.log(`i${i} ${r.nome}: scheda ${r.scheda}' · eroe dal centro ${r.prima == null ? '?' : r.prima.toFixed(1)} → ${r.dopo == null ? '?' : r.dopo.toFixed(1)} · richiesta dopo ${r.rich}${r.err ? ' ERR ' + r.err : ''}`); } }));
for (const b of bs) await b.close(); srv.close();
const v = ris.filter(r => r.dopo != null);
console.log(`SINTESI: ${v.length}/${ris.length} partite con la scheda · dopo >= 20 in ${v.filter(r => r.dopo >= 20).length} · media prima ${(v.reduce((a, r) => a + r.prima, 0) / Math.max(1, v.length)).toFixed(1)} · media dopo ${(v.reduce((a, r) => a + r.dopo, 0) / Math.max(1, v.length)).toFixed(1)}`);
process.exit(0);
