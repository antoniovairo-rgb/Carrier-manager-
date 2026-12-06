#!/usr/bin/env node
/* [giro 668 — PO-833] GUARDIANO «SUL GOL SUBITO L'EROE A RIDOSSO DEL TIRATORE NON VIENE ATTRAVERSATO».
   Rosso __CPM_NO_G668 (src/12, blocco giro 644/668: con l'eroe a f <= 0,08 della corda la pancia laterale ha il massimo sull'eroe).
   Misura (sonda misura-668, corpi GLB accesi, esito 'fail' = gol subito senza consegna): gi33 e gi133, naturali e PROVOCATI con
   l'eroe a f 0,05 e 0,07 della corda (window.__CPM_ADDOSSO668, sposta la partenza dell'arco). Per prova: distanza minima in pianta
   pallone-radice dell'eroe durante il volo e passo massimo del pallone fra due fotogrammi.
     VERDE: ogni prova con minimo >= 1,0 u, e il passo massimo delle provocate non oltre 1,3 volte quello naturale della scena.
     ROSSO: almeno una provocata col tiro dentro l'eroe (< 1,0 u).
     Testimone vuoto o corpi spenti: NON GIUDICATO = rosso.
   Uso: node addosso-668.mjs · CPM_SOLO=verde|rosso */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { misura668 } from './misura-668.mjs';
const SOLO = process.env.CPM_SOLO || '';
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0; const fine = [];
  for (const nome of ['verde', 'rosso']) { if (SOLO && SOLO !== nome) continue; const rosso = nome === 'rosso'; const motivi = [];
    const R = await misura668(b, port, { flags: rosso ? '__CPM_NO_G668' : '', scene: [33, 133], prove: ['n', '0.05', '0.07'], nome: 'Addosso668' + nome });
    console.log(`\n[${nome}] corpi accesi ${R.glb} · errori ${R.errori.length}`);
    const nat = new Map(R.righe.filter(r => r.prova === 'n' && !r.vuoto).map(r => [r.g, r.salto]));
    for (const r of R.righe) console.log(`[${nome}]   ${r.g.padEnd(6)} prova ${r.prova.padEnd(5)} f ${r.f} d0 ${r.d0} B ${r.B} · pallone-radice minimo ${r.min} · passo max ${r.salto}${r.vuoto ? ' (testimone vuoto)' : r.min >= 1 ? ' buona' : ' DENTRO'}`);
    const vuote = R.righe.filter(r => r.vuoto || r.min == null), prov = R.righe.filter(r => r.prova !== 'n' && !r.vuoto);
    if (!R.glb) motivi.push('corpi GLB non accesi: non giudicato');
    if (R.errori.length) motivi.push('errori di pagina: ' + R.errori[0]);
    if (vuote.length || prov.length < 4) motivi.push(`non giudicato: ${vuote.map(r => r.g + '/' + r.prova).join(' ') || 'prove mancanti'}`);
    else if (!rosso) { const dentro = R.righe.filter(r => r.min < 1.0); if (dentro.length) motivi.push('tiro dentro l\'eroe: ' + dentro.map(r => `${r.g}/${r.prova} ${r.min}`).join(' '));
      const strappi = prov.filter(r => nat.has(r.g) && r.salto > 1.3 * nat.get(r.g)); if (strappi.length) motivi.push('pallone che strappa: ' + strappi.map(r => `${r.g}/${r.prova} ${r.salto}`).join(' ')); }
    else if (!prov.some(r => r.min < 1.0)) motivi.push('il rosso non riproduce: nessuna provocata dentro l\'eroe');
    fine.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? "senza la riparazione il tiro passa dentro l'eroe a ridosso del tiratore" : "il tiro gira attorno all'eroe a ridosso del tiratore"}`);
    if (motivi.length) esito = 1; }
  console.log('\n' + fine.join('\n')); console.log(esito ? '\n❌ addosso-668 ROSSO' : '\n✅ addosso-668 VERDE (verde + rosso)');
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(esito), 200);
}
