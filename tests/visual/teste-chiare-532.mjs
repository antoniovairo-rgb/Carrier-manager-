#!/usr/bin/env node
/* [giro 532 · PO-730, decisione PO 02/12 «Rosso noto ora, correggi poi»] GUARDIANO teste-chiare-532 (npm run teste-chiare-532).
   Le teste COTTE (giri 470/502/507) devono avere la luce del RITRATTO nella stessa zona: il testimone del gioco (misuraPelle240 con rif532)
   fa il primo piano del viso con le luci della scena e, con la stessa camera e sugli stessi pixel, ridisegna la testa col solo ritratto cotto.
   Per ogni corpo: scarto di luce dL = L*(resa) − L*(ritratto), mediana di tre passate (sonda misura-532.mjs, stesse funzioni).
   VERDE (nessuna bandiera):
     R · ritiro di giorno (foto di squadra, telefono, ora forzata): almeno 12 teste cotte misurate, mediana di dL entro ±SOGLIA_R;
     P · partita di notte (800x450): almeno 4 teste cotte misurate, mediana di dL entro ±SOGLIA_P (tetto: in partita lo scarto di prima era
         piccolo, +3,0, e non separa bene i due bracci; si giudica solo il verde).
   ROSSO (window.__CPM_NO_G532: fattore 1, la resa di prima): nel ritiro la mediana di dL deve uscire sopra SOGLIA_R (le teste piu' chiare).
   Soglie fissate DOPO la misura dei due bracci (rapporto 532): ritiro verde +0,8/+1,7 · rosso +8,1 → 4,5 a meta' strada; partita verde
   −0,9/+1,9 fra due giri (6 corpi in movimento, rumore ±2) · rosso +3,0 → tetto 4, che ferma solo un ritorno grossolano. «Non giudicato» = rosso. Uso: node teste-chiare-532.mjs · CPM_SOLO=verde|rosso */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { ritiro, partita, riassunto } from './misura-532.mjs';
import fs from 'node:fs';
fs.mkdirSync('out/g532', { recursive: true });
const SOGLIA_R = 4.5, SOGLIA_P = 4, MIN_R = 12, MIN_P = 4, SOLO = (process.env.CPM_SOLO || 'verde,rosso').split(',');
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const out = {}, ko = [];
const giro = async (nome, f) => { try { return await f(); } catch (e) { return { errore: String(e && e.message || e).slice(0, 200) }; } };
if (SOLO.includes('verde')) { out.verdeR = await giro('ritiro', () => ritiro(b, port, 'day', [], 0)); out.verdeP = await giro('partita', () => partita(b, port, 'night', [], 0)); }
if (SOLO.includes('rosso')) out.rossoR = await giro('ritiro', () => ritiro(b, port, 'day', ['__CPM_NO_G532'], 0));
await b.close(); srv.close();
fs.writeFileSync('out/g532/teste-chiare-532.json', JSON.stringify(out, null, 1));
const S = {}; for (const k in out) { S[k] = out[k].errore ? null : riassunto(out[k].corpi || []); console.log(`${k}: ${out[k].errore || JSON.stringify(S[k])}${out[k].attesa ? ' · teste cotte ' + out[k].attesa.pronte + '/' + out[k].attesa.totale + ' in ' + Math.round(out[k].attesa.ms / 1000) + ' s (' + out[k].attesa.esito + ')' : ''}`); (out[k].corpi || []).forEach(c => console.log(`   ${String(c.nome).padEnd(22)} ritratto ${c.rif} · resa ${c.reso} · dL ${c.dL}`)); }
if (SOLO.includes('verde')) {
  const R = S.verdeR, P = S.verdeP;
  if (!R || R.n < MIN_R) ko.push(`verde · R non giudicato: teste cotte misurate nel ritiro ${R ? R.n : 0} < ${MIN_R}`); else if (Math.abs(R.dLmed) > SOGLIA_R) ko.push(`verde · R ritiro di giorno: mediana dL ${R.dLmed} fuori da ±${SOGLIA_R}`);
  if (!P || P.n < MIN_P) ko.push(`verde · P non giudicato: teste cotte misurate in partita ${P ? P.n : 0} < ${MIN_P}`); else if (Math.abs(P.dLmed) > SOGLIA_P) ko.push(`verde · P partita di notte: mediana dL ${P.dLmed} fuori da ±${SOGLIA_P}`);
  for (const k of ['verdeR', 'verdeP']) (out[k] && out[k].err || []).forEach(e => ko.push(`verde · errore di pagina (${k}): ${e}`)); }
if (SOLO.includes('rosso')) { const R = S.rossoR;
  if (!R || R.n < MIN_R) ko.push(`rosso · non giudicato: teste cotte misurate ${R ? R.n : 0} < ${MIN_R}`); else if (!(R.dLmed > SOGLIA_R)) ko.push(`rosso · il difetto non si vede: mediana dL ${R.dLmed} <= ${SOGLIA_R}`); }
if (ko.length) { console.log('❌ teste-chiare-532'); ko.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ teste-chiare-532 verde (e il rosso si vede)');
