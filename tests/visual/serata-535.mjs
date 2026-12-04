#!/usr/bin/env node
/* [giro 535 · PO-740] GUARDIANO: nella serata di presentazione nessun giocatore della fila viene saltato.
   Percorso vero (apriPresentazione, corpi CGTrader accesi), quattro salvataggi (U18 S1, pro S2, pro S3, fixture S12).
   VERDE: corpi in fila = annunci (giocatori + eroe), ogni corpo chiamato da un beat, chiamate in ordine contiguo 0,1,2,…,eroe.
   ROSSO (__CPM_NO_G535 = la fila di prima, un corpo in piu'): deve comparire un corpo mai chiamato e un salto (misurato prima: «4→6»).
   «Non giudicato» = rosso. Uso: npm run serata-535 */
import fs from 'node:fs';
import { startServer, launchBrowser } from './lib/harness.mjs';
import { CASI, misuraCaso } from './misura-535.mjs';
const srv = await startServer(); const browser = await launchBrowser(); const esito = { verde: [], rosso: [] }; const g = [];
for (const rosso of [false, true]) {
  const casi = rosso ? CASI.slice(0, 2) : CASI;
  for (const c of casi) {
    const r = await misuraCaso(browser, srv, c, rosso); esito[rosso ? 'rosso' : 'verde'].push(r);
    const tag = `${rosso ? 'rosso' : 'verde'} ${c.nome}`;
    if (r.errore || !(r.beats >= 4) || !(r.corpi >= 2)) { g.push(`${tag}: non giudicato (${r.errore || 'beat ' + r.beats + ' corpi ' + r.corpi})`); continue; }
    const annunci = r.beats - 2;
    if (!rosso) {
      if (r.corpi !== annunci) g.push(`${tag}: corpi ${r.corpi} ≠ annunci ${annunci}`);
      if (r.saltati.length) g.push(`${tag}: corpi mai chiamati ${r.saltati.join(',')}`);
      if (r.salti.length) g.push(`${tag}: salti ${r.salti.join(' ')}`);
      if (r.pallini != null && r.pallini !== r.beats) g.push(`${tag}: pallini ${r.pallini} ≠ beat ${r.beats}`);
    } else if (!(r.saltati.length && r.salti.length)) g.push(`${tag}: il rosso non mostra il salto (saltati ${r.saltati} salti ${r.salti})`);
  }
}
fs.mkdirSync('out/g535', { recursive: true }); fs.writeFileSync('out/g535/esito.json', JSON.stringify(esito, null, 1));
for (const k of ['verde', 'rosso']) for (const r of esito[k]) console.log(`${k} ${r.caso}: beat ${r.beats} · pallini ${r.pallini} · corpi ${r.corpi} · chiamati ${r.chiamati ? r.chiamati.filter(x => x.beat >= 2).map(x => x.pi).join(',') : '-'} · saltati [${r.saltati || ''}] · salti [${r.salti || ''}]`);
await browser.close(); srv.close();
if (g.length) { console.log('❌ serata-535 ROSSO\n  ' + g.join('\n  ')); process.exit(1); }
console.log('✅ serata-535 VERDE (verde: nessun corpo saltato su 4 salvataggi · rosso __CPM_NO_G535: salto ricomparso)'); process.exit(0);
