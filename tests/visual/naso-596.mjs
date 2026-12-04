#!/usr/bin/env node
/* [giro 596 · PO-760] GUARDIANO naso-596 (npm run naso-596): al tramonto le ali del naso delle teste cotte non sono una macchia scura.
   Causa (sonda-596.mjs): le facce delle ali guardano in basso, al tramonto la luce e' quasi tutta direzionale e le prendeva solo il terreno
   dell'emisfero; il ritratto cotto ha gia' l'ombra dipinta. Correzione: _naso596 (src/16) piega le normali del naso verso l'orizzontale.
   Misura: primo piano del testimone 532 (resa con le luci e, sugli STESSI pixel, il ritratto cotto senza luci). Per ogni pixel della testa
   lo scarto di luce L* resa-ritratto, meno la mediana del viso; «pixel scuro» = oltre 25 L* sotto. Si contano nella finestra del naso del
   ritaglio (colonne 30-80 %, righe dal 35 % in giu': naso e labbro; le orbite stanno sopra e restano fuori, vedi rapporto 596).
   VERDE: ritiro al tramonto (telefono), almeno 3 volti, in ognuno al massimo SOGLIA_V % di pixel scuri nella finestra.
   ROSSO (window.__CPM_NO_G596: normali di prima): almeno 2 volti sopra SOGLIA_R %.
   Soglie fissate dopo la misura dei due bracci (rapporto 596): verde 0 % su quattro volti · rosso 1,8-6,2 %.
   «Non giudicato» = rosso. Uso: node naso-596.mjs · CPM_SOLO=verde|rosso · CPM_FOTO=cartella (salva i ritagli). */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { ritiro, lab } from './misura-532.mjs';
import { PNG } from 'pngjs';
import fs from 'node:fs';
const SOGLIA_V = 0.5, SOGLIA_R = 1.0, MIN_F = 3, SOLO = (process.env.CPM_SOLO || 'verde,rosso').split(','), FOTO = process.env.CPM_FOTO || '';
export function scuriNaso(resa, rit) { const A = PNG.sync.read(Buffer.from(resa.split(',')[1], 'base64')), B = PNG.sync.read(Buffer.from(rit.split(',')[1], 'base64'));
  const W = B.width, H = B.height, d = [], fin = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, r = [B.data[i], B.data[i + 1], B.data[i + 2]]; if (r[1] > 200 && r[0] < 60 && r[2] < 60) continue; /* fuori dalla testa: verde puro */
    d.push(lab([A.data[i], A.data[i + 1], A.data[i + 2]])[0] - lab(r)[0]); fin.push(y >= H * 0.35 && x >= W * 0.3 && x < W * 0.8); }
  if (!d.length) return null; const s = d.slice().sort((a, b) => a - b), m0 = s[s.length >> 1]; let n = 0, k = 0;
  for (let j = 0; j < d.length; j++) if (fin[j]) { n++; if (d[j] - m0 < -25) k++; }
  return n ? +(100 * k / n).toFixed(2) : null; }
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const out = {}, ko = [];
const giro = async (f) => { try { return await f(); } catch (e) { return { errore: String(e && e.message || e).slice(0, 200) }; } };
const valuta = (k, R) => { if (!R || R.errore) return { errore: R ? R.errore : 'nessun esito', v: [] };
  const v = (R.foto || []).map((f, i) => { if (FOTO) { fs.mkdirSync(FOTO, { recursive: true }); for (const t of ['resa', 'ritratto']) fs.writeFileSync(`${FOTO}/${k}-${i}-${t}.png`, Buffer.from(f[t].split(',')[1], 'base64')); } return scuriNaso(f.resa, f.ritratto); }).filter(x => x != null);
  return { v, err: R.err || [] }; };
if (SOLO.includes('verde')) out.verde = valuta('verde', await giro(() => ritiro(b, port, 'dusk', [], 4)));
if (SOLO.includes('rosso')) out.rosso = valuta('rosso', await giro(() => ritiro(b, port, 'dusk', ['__CPM_NO_G596'], 4)));
await b.close(); srv.close();
fs.mkdirSync('out/g596', { recursive: true }); fs.writeFileSync('out/g596/naso-596.json', JSON.stringify(out, null, 1));
for (const k in out) console.log(`${k}: ${out[k].errore || 'pixel scuri nella finestra del naso % per volto ' + JSON.stringify(out[k].v)}`);
if (out.verde) { const o = out.verde;
  if (o.errore || o.v.length < MIN_F) ko.push(`verde · non giudicato: volti fotografati ${o.v.length} < ${MIN_F}${o.errore ? ' (' + o.errore + ')' : ''}`);
  else { const mx = Math.max(...o.v); if (mx > SOGLIA_V) ko.push(`verde · un volto ha ${mx} % di pixel scuri sul naso (> ${SOGLIA_V})`); }
  (o.err || []).forEach(e => ko.push(`verde · errore di pagina: ${e}`)); }
if (out.rosso) { const o = out.rosso;
  if (o.errore || o.v.length < MIN_F) ko.push(`rosso · non giudicato: volti fotografati ${o.v.length} < ${MIN_F}`);
  else if (o.v.filter(x => x > SOGLIA_R).length < 2) ko.push(`rosso · le ali scure non si vedono: ${JSON.stringify(o.v)} (servono 2 volti sopra ${SOGLIA_R} %)`); }
if (ko.length) { console.log('❌ naso-596'); ko.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ naso-596 verde (e il rosso si vede)');
