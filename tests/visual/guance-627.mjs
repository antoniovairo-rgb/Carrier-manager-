#!/usr/bin/env node
/* [giro 627 · PO-783] GUARDIANO guance-627 (npm run guance-627): al tramonto le guance delle teste cotte non hanno chiazze scure a poligoni.
   Causa (sonda-627.mjs): la guancia lontana dal sole basso la prendeva solo il pannello del fotografo per la parte di normale che guarda
   avanti, e sui triangoli grandi della testa cotta ne usciva una macchia bruna col bordo dei poligoni. Correzione: _guance627 (src/16).
   Misura: primo piano del testimone 532 (resa con le luci e, sugli STESSI pixel, il ritratto cotto senza luci). Per ogni pixel della testa
   lo scarto di luce L* resa-ritratto, meno la mediana del viso; «pixel scuro» = oltre 12 L* sotto (la soglia 25 di naso-596/orbite-604 non
   vedeva queste chiazze). Si contano nelle guance (colonne <30 % e >70 %, righe 25-95 % del ritaglio), sui volti con almeno 300 pixel di guancia.
   VERDE: ritiro al tramonto, almeno 3 volti, in ognuno al massimo SOGLIA_V % · ROSSO (window.__CPM_NO_G627): almeno 2 volti sopra SOGLIA_R %.
   Soglie fissate dopo la misura dei due bracci (rapporto giro 627). «Non giudicato» = rosso.
   Uso: node guance-627.mjs · CPM_SOLO=verde|rosso · CPM_FOTO=cartella (salva i ritagli). */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { ritiro } from './misura-532.mjs';
import { guance } from './sonda-627.mjs';
import fs from 'node:fs';
const SOGLIA_V = +(process.env.CPM_SV || 5), SOGLIA_R = +(process.env.CPM_SR || 8), MIN_F = 3, SOLO = (process.env.CPM_SOLO || 'verde,rosso').split(','), FOTO = process.env.CPM_FOTO || '';
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const out = {}, ko = [];
const giro = async (f) => { try { return await f(); } catch (e) { return { errore: String(e && e.message || e).slice(0, 200) }; } };
const valuta = (k, R) => { if (!R || R.errore) return { errore: R ? R.errore : 'nessun esito', v: [] };
  const v = (R.foto || []).map((f, i) => { if (FOTO) { fs.mkdirSync(FOTO, { recursive: true }); for (const t of ['resa', 'ritratto']) fs.writeFileSync(`${FOTO}/${k}-${i}-${t}.png`, Buffer.from(f[t].split(',')[1], 'base64')); } const m = guance(f.resa, f.ritratto, 12); return m ? m.guance : null; }).filter(x => x != null);
  return { v, err: R.err || [] }; };
if (SOLO.includes('verde')) out.verde = valuta('verde', await giro(() => ritiro(b, port, 'dusk', [], 6)));
if (SOLO.includes('rosso')) out.rosso = valuta('rosso', await giro(() => ritiro(b, port, 'dusk', ['__CPM_NO_G627'], 6)));
await b.close(); srv.close();
fs.mkdirSync('out/g627', { recursive: true }); fs.writeFileSync('out/g627/guance-627.json', JSON.stringify(out, null, 1));
for (const k in out) console.log(`${k}: ${out[k].errore || 'pixel scuri nelle guance % per volto ' + JSON.stringify(out[k].v)}`);
if (out.verde) { const o = out.verde;
  if (o.errore || o.v.length < MIN_F) ko.push(`verde · non giudicato: volti misurati ${o.v.length} < ${MIN_F}${o.errore ? ' (' + o.errore + ')' : ''}`);
  else { const mx = Math.max(...o.v); if (mx > SOGLIA_V) ko.push(`verde · un volto ha ${mx} % di pixel scuri nelle guance (> ${SOGLIA_V})`); }
  (o.err || []).forEach(e => ko.push(`verde · errore di pagina: ${e}`)); }
if (out.rosso) { const o = out.rosso;
  if (o.errore || o.v.length < MIN_F) ko.push(`rosso · non giudicato: volti misurati ${o.v.length} < ${MIN_F}`);
  else if (o.v.filter(x => x > SOGLIA_R).length < 2) ko.push(`rosso · le chiazze non si vedono: ${JSON.stringify(o.v)} (servono 2 volti sopra ${SOGLIA_R} %)`); }
if (ko.length) { console.log('❌ guance-627'); ko.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ guance-627 verde (e il rosso si vede)');
