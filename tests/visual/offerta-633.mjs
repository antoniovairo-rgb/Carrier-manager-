#!/usr/bin/env node
/* [giro 633 · PO-806, PO 05/12 «Qualcuno mente!»] GUARDIANO: nell'offerta di un club di un'ALTRA lega il riquadro «La situazione del club»
   dice la stessa posizione, gli stessi punti e le stesse giocate della Classifica di quella lega, e la classifica che trovi dopo la
   firma e' quella. Salvataggio S12 portato alla settimana 22 (meta' stagione, come la foto del PO). Sonda: misura-offerta-vera.mjs.
   VERDE: riquadro = classifica della lega = dopo la firma, e le giocate della classifica = quelle del calendario (19 alla settimana 22).
   ROSSO (__CPM_NO_G633: la lega rigiocata da capo e il mondo a una giornata per settimana): riquadro diverso dalla classifica.
   Uso: node offerta-633.mjs */
import { execFileSync } from 'node:child_process';
const giro = (rosso) => JSON.parse(execFileSync(process.execPath, [new URL('./misura-offerta-vera.mjs', import.meta.url).pathname],
  { env: { ...process.env, CPM_SETT: '22', ...(rosso ? { CPM_ROSSO: '1' } : {}) }, encoding: 'utf8', timeout: 280000 }));
const V = giro(false), R = giro(true), g = [];
const riga = (e) => `riquadro ${e.riquadro && e.riquadro.pos}ª/${e.riquadro && e.riquadro.pts}pt/${e.riquadro && e.riquadro.giocate}g · classifica ${e.classificaLega.pos}ª/${e.classificaLega.pts}pt/${e.classificaLega.giocate}g · dopo la firma ${e.dopoFirma.pos}ª/${e.dopoFirma.pts}pt`;
console.log('verde ' + riga(V)); console.log('rosso ' + riga(R));
const uguale = (e) => e.riquadro && e.riquadro.pos === e.classificaLega.pos && e.riquadro.pts === e.classificaLega.pts && e.riquadro.giocate === e.classificaLega.giocate;
if (!V.riquadro) g.push('verde: testimone __CPM_ANTE212 assente (il riquadro non si e\' disegnato)');
if (!uguale(V)) g.push('verde: il riquadro non dice la classifica della lega');
if (!(V.dopoFirma.pos === V.classificaLega.pos && V.dopoFirma.pts === V.classificaLega.pts)) g.push('verde: dopo la firma la classifica e\' un\'altra');
if (V.classificaLega.giocate !== 19) g.push(`verde: alla settimana 22 la classifica della lega dice ${V.classificaLega.giocate} giocate, il calendario 19`);
if (!R.riquadro || uguale(R)) g.push('rosso: il difetto non si vede');
if (g.length) { console.log('❌ offerta-633'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ offerta-633 verde (e il rosso si vede)');
