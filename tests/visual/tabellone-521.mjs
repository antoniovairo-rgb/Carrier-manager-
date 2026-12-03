#!/usr/bin/env node
/* [giro 521 PO-593 «il tabellone delle curve e' troppo grande e nasconde le coreografie; dimensioni e posizioni per tipologia di stadio»]
   GUARDIANO su TUTTE le 14 tipologie di stadio (maxischermo-458 ne giudica tre). Percorso vero (sonda-458: salvataggio -> partita ->
   ingresso da finale, notte, corpi accesi, telefono 390x844 dpr 2), testimone del gioco __CPM_COPRE458 (maschere di render con camera
   e renderer veri). Il giro 521 NON ha cambiato il gioco: ha misurato che il difetto non si riproduce sulla 7.999.228 (copertura 0,00%
   su 14 tipologie) e lascia questa misura come guardia permanente.
   VERDE, per ogni tipologia:
     - giudicata: ingresso arrivato e almeno 5 campioni con la coreografia di casa in quadro (>= 400 px); nessun errore di pagina;
     - COPERTURA: in ogni campione il pannello copre al massimo il 5% della coreografia;
     - OSTACOLI: in ogni campione col pannello in quadro (>= 200 px) al massimo il 2% dei suoi pixel e' coperto da gradinate/tifosi;
     - TAGLIA: il pannello occupa al massimo il 3,5% dello schermo (misurato 1,60-2,52%; il pannello di prima del 458 arrivava a 4,31%
       nell'arena) e la larghezza in scena cresce col livello dell'impianto (provincia/borgo/comunale 12 ... arene 15, mai oltre 15).
   ROSSO __CPM_NO_G458 (il maxischermo torna incastonato al centro della curva, comportamento di prima del 458) su provincia e arena:
     copertura > 5% in almeno un campione di ENTRAMBE (misurato 11,4% e 18,7%). «Non giudicato» = rosso.
   Uso: CPM_CHROME=/opt/pw-browsers/chromium PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers node tabellone-521.mjs
   CPM_TIPI=provincia:3000,arena:70000 per una corsa parziale (solo sviluppo: il verde vale solo a 14 tipologie). */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { misura458 } from './sonda-458.mjs';
const TUTTE = 'provincia:3000,borgo:2000,comunale:9000,catino:15000,mattoni:20000,storico_it:30000,inglese:30000,olandese:30000,moderno_it:35000,sudamericano:40000,francese:40000,tedesco:50000,spagnolo:60000,arena:70000';
const TIPI = (process.env.CPM_TIPI || TUTTE).split(',');
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const SCHERMO = 195 * 422;/* il testimone misura a meta' della risoluzione CSS */
const mx = (a, k) => a.reduce((m, x) => (x && x[k] != null && x[k] > m ? x[k] : m), 0);
async function caso(tpl, cap, rosso) {
  const o = await misura458(b, port, { tpl, cap, tod: 'night', tipo: 'finale', rosso, casa: 'liv', avv: 'wat', gioco: false, hl: false, maxCoreo: 10, foto: null });
  const C = [...o.ingresso, ...o.inno].filter(m => m && !m.errore), conCoreo = C.filter(m => m.pxCoreo >= 400), conBoard = C.filter(m => m.pxBoard >= 200 && !m.dietro);
  const J = o.jumbo || {};
  return { tpl, cap, walk: !!o.walk, errori: o.errori || [], errore: o.errore || null, n: conCoreo.length, copre: mx(conCoreo, 'copre'), coperti: mx(conBoard, 'coperti'),
    schermo: mx(C, 'pxBoard') / SCHERMO, w: J.w, lvl: J.lvl };
}
const righe = []; let ok = true;
const larg = { 0: 12, 1: 13, 2: 14, 3: 15 };
for (const t of TIPI) {
  const [tpl, cap] = t.split(':'); const r = await caso(tpl, +cap, false);
  const giud = r.walk && !r.errore && r.errori.length === 0 && r.n >= 5;
  const v = giud && r.copre <= 0.05 && r.coperti <= 0.02 && r.schermo <= 0.035 && r.w != null && r.w <= 15 && (larg[r.lvl] == null || Math.abs(r.w - larg[r.lvl]) < 0.01);
  if (!v) ok = false;
  righe.push(`${v ? 'OK   ' : 'ROSSO'} verde ${tpl}:${cap} · ${giud ? '' : 'NON GIUDICATO · '}campioni con coreografia ${r.n} · copertura max ${(r.copre * 100).toFixed(2)}% · ostacoli max ${(r.coperti * 100).toFixed(2)}% · pannello ${(r.schermo * 100).toFixed(2)}% dello schermo · larghezza ${r.w} (livello ${r.lvl})${r.errore ? ' · errore ' + r.errore : ''}${r.errori.length ? ' · pagina: ' + r.errori.join(' | ') : ''}`);
}
for (const [tpl, cap] of [['provincia', 3000], ['arena', 70000]]) {
  const r = await caso(tpl, cap, true); const giud = r.walk && !r.errore && r.n >= 5; const v = giud && r.copre > 0.05;
  if (!v) ok = false;
  righe.push(`${v ? 'OK   ' : 'ROSSO'} rosso __CPM_NO_G458 ${tpl}:${cap} · ${giud ? '' : 'NON GIUDICATO · '}copertura max ${(r.copre * 100).toFixed(2)}% (deve superare 5%) · pannello ${(r.schermo * 100).toFixed(2)}% dello schermo`);
}
await b.close(); srv.close();
if (TIPI.length < 14) { righe.push('ROSSO corsa parziale (CPM_TIPI): il verde vale solo sulle 14 tipologie'); ok = false; }
for (const r of righe) console.log(r);
console.log(ok ? 'tabellone-521: VERDE' : 'tabellone-521: ROSSO');
process.exit(ok ? 0 : 1);
