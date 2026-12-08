/* [giro 699 · PO-903] sonda: due pagine nuove, stessa partita, confronto del campo npd e delle impronte delle posizioni alla riga. */
import { apriCarriera166, apriPrompt166, gioca166 } from './lib/partita-166.mjs';
import fs from 'fs';
const MIN = +(process.env.MIN || 25), N = +(process.env.N || 2), INIT = JSON.parse(process.env.INIT || '{"__CPM_NPD699":1}');
const giri = [];
for (let i = 0; i < N; i++) {
  const o = await apriCarriera166({ init: INIT });
  await apriPrompt166(o.page, null, 'starter');
  /* [giro 766] provocazione: P ms fra due doppi tocchi sulla pausa (vedi npd-699.mjs). */
  if (process.env.P) await o.page.evaluate((P) => { setInterval(() => { const b = document.querySelector('[data-cpm=pausa475]'); if (b) { b.click(); b.click(); } }, P); }, +process.env.P);
  const g = await gioca166(o.page, 'intera', { fermaAlMinuto: MIN, tetto: 300000 });
  const ch = g.ev.filter(e => e.ev === 'chronicle' || e.type === 'chronicle' || ('npd' in e));
  giri.push(ch.map(e => ({ min: e.min, txt: (e.txt || '').slice(0, 30), npd: e.npd, npdC: e.npdC, same: e.same, hR: e.hR, hC: e.hC })));
  console.log(`pagina ${i}: righe ${ch.length} minMax ${g.minMax} err ${o.errs.length}`);
  await o.b.close(); o.srv.close();
}
fs.writeFileSync('/tmp/g699/' + (process.env.TAG || 'npd') + '.json', JSON.stringify(giri));
const [a, b] = giri; let dR = 0, dC = 0, dH = 0, dHC = 0, nsame = [0, 0]; const n = Math.min(a.length, b.length);
for (let k = 0; k < n; k++) { if (a[k].txt !== b[k].txt || a[k].min !== b[k].min) { console.log('cronaca diversa a', k); break; }
  if (a[k].npd !== b[k].npd) { dR++; console.log(`  riga ${k} ${a[k].min}' npd ${a[k].npd}≠${b[k].npd} npdC ${a[k].npdC}/${b[k].npdC} same ${a[k].same}/${b[k].same} hR ${a[k].hR===b[k].hR?'=':'≠'} hC ${a[k].hC===b[k].hC?'=':'≠'}`); }
  if (a[k].npdC !== b[k].npdC) dC++; if (a[k].hR !== b[k].hR) dH++; if (a[k].hC !== b[k].hC) dHC++; nsame[0] += a[k].same | 0; nsame[1] += b[k].same | 0; }
console.log(JSON.stringify({ righe: n, npdDiversi: dR, npdCommitDiversi: dC, posRefDiverse: dH, posCommitDiverse: dHC, refUgualeCommit: nsame }));
