#!/usr/bin/env node
/* [giro 726 PO-968] GUARDIANO «il tiro del compagno fuori / sul palo / murato si vede in 3D». Dopo il passaggio arrivato dell'eroe, se il
   motore (giocaScena) decide che il tiro del compagno esce, prende il palo o viene murato, la scena lo deve mostrare cosi', non come una
   parata. Gira misura-726 con gli esiti PROVOCATI a rotazione (CPM_ESITO=giro: fuori, palo, murato), partite vere S12, semi 1234 e 99,
   pagina nuova per partita; braccio verde (gioco) e rosso (__CPM_NO_G726: l'esito non arriva alla scena, come prima del giro) in parallelo.
     verde: almeno 5 sprechi in scena e almeno uno per esito · tutti con l'esito arrivato alla scena · mostrati come deciso >= 85%;
     rosso: nessun esito arrivato alla scena e nessuno spreco mostrato come deciso (il difetto deve vedersi).
   [giro 741 PO-981] verde: anche TUTTI i pali sul legno (fotogramma del contatto) · rosso741 (__CPM_NO_G741, solo pali): nessun palo sul legno.
   Misurato (giro 726): vedi docs/sviluppo/RAPPORTO-giro726.md.   Uso: node tiri-726.mjs [CPM_ARMI=verde,rosso] */
import { spawn } from 'node:child_process';
const ARMI = (process.env.CPM_ARMI || 'verde,rosso,rosso741').split(',');
const corri = (arm) => new Promise((res) => {
  const env = { ...process.env, CPM_ESITO: arm === 'rosso741' ? 'post' : 'giro', CPM_SEMI: process.env.CPM_SEMI || '1234,99', CPM_FLAG: arm === 'rosso' ? '__CPM_NO_G726' : arm === 'rosso741' ? '__CPM_NO_G741' : '' };
  const p = spawn(process.execPath, [new URL('./misura-726.mjs', import.meta.url).pathname], { env }); let out = '', err = '';
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => err += d); p.on('close', (c) => res({ arm, c, out, err }));
});
const g = [];
for (const r of await Promise.all(ARMI.map(corri))) {
  const riga = r.out.split('\n').find(l => l.startsWith('RIEPILOGO '));
  if (!riga) { g.push(r.arm + ': sonda senza riepilogo (uscita ' + r.c + ') ' + r.err.slice(-300)); continue; }
  const R = JSON.parse(riga.slice(10)); const pe = R.perEsito;
  console.log(r.arm + ': provocati ' + R.provocati + ' · tiri del compagno in scena ' + R.tiriInScena + ' · senza esito ' + R.nessunEsito + ' · sprechi con esito ' + R.sprechiInScena + ' · mostrati come deciso ' + R.sprechiVisti + ' · per esito ' + JSON.stringify(pe) + ' · scena ' + JSON.stringify(R.scena));
  if (r.arm === 'verde') {
    if (R.sprechiInScena < 5 || ['wide', 'post', 'blocked'].some(e => pe[e].n < 1)) g.push('verde: copertura insufficiente (' + R.sprechiInScena + ' sprechi, servono 5 e uno per esito): non giudicato');
    else {
      if (R.nessunEsito > 0) g.push('verde: ' + R.nessunEsito + ' tiri del compagno senza esito in scena');
      if (R.sprechiVisti / R.sprechiInScena < 0.85) g.push('verde: mostrati come deciso ' + R.sprechiVisti + ' su ' + R.sprechiInScena + ' (pavimento 85%)');
      if (pe.post.visti < pe.post.n) g.push('verde: pali sul legno ' + pe.post.visti + ' su ' + pe.post.n + ' (giro 741: tutti)');
    }
  } else if (r.arm === 'rosso741') {/* [giro 741] col pallone che si avvicina col freno di prima il rimbalzo parte davanti alla linea: nessun palo sul legno */
    if (pe.post.n < 3) g.push('rosso741: solo ' + pe.post.n + ' pali in scena: non giudicato');
    else if (pe.post.visti > 0) g.push('rosso741: il difetto non si vede (' + pe.post.visti + ' pali sul legno su ' + pe.post.n + ')');
  } else {
    if (R.tiriInScena < 3) g.push('rosso: solo ' + R.tiriInScena + ' tiri del compagno in scena: non giudicato');
    else if (R.sprechiVisti > 0 || R.nessunEsito < R.tiriInScena) g.push('rosso: il difetto non si vede (esiti arrivati ' + (R.tiriInScena - R.nessunEsito) + ', mostrati ' + R.sprechiVisti + ')');
  }
}
if (g.length) { console.log('❌ tiri-726'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ tiri-726 (' + ARMI.join(' + ') + ')');
