#!/usr/bin/env node
/* SONDA giro 905 (PO-594 punto 3): dove si FERMA il pallone di un tiro fallito che la barriera 301 ha fermato.
   Braccio provocato (__CPM_RETE301: bersaglio dell'arco dentro la porta) + braccio naturale (gioco com'e').
   Stampa per scena: fotogrammi della barriera e posizione finale del pallone. CPM_ROSSO=__CPM_NO_G905 per il comportamento di prima. */
import { parseCasi, corri } from './misura-301.mjs';
const PO = ':83.8:36', ROSSO = process.env.CPM_ROSSO || '';
const B = parseCasi(['P:Piazzato:wide' + PO, 'P:Piazzato:saved' + PO, 'P:Piazzato:nat' + PO, '1:0:wide', '9:0:saved', '11:0:wide', '3:0:saved', '90:0:wide'].join(',')).map(c => ({ ...c, prov: 1, id: c.id + ' [prov]' }));
const N = process.env.CPM_NAT ? parseCasi(['P:Piazzato:nat' + PO, 'P1:Piazzato:nat' + PO, 'P:Piazzato:wide' + PO, 'P:Piazzato:post' + PO, '1:0:wide', '62:1:wide', '86:0:wide', '90:0:wide', '88:0:wide', '9:0:wide', '3:0:wide', '11:0:wide', '1:0:post', '62:1:post', '86:0:post', '9:0:post', '3:0:nat', '11:0:nat', '88:0:nat', '165:0:nat'].join(',')) : [];
const R = await corri([...(process.env.CPM_SOLO_NAT ? [] : B), ...N], ROSSO, +(process.env.CPM_PAR || 3), true, false);
let fermaLinea = 0, fuoriLato = 0, barr = 0, dentro = 0;
for (const o of R) { if (o.err) { console.log('?? ' + o.id + ' ' + o.err); continue; }
  const f = o.A.fine, g = o.g301 || []; if (g.length) barr++; if (o.A.inRete) dentro++;
  const linea = f && Math.abs(f.x - 48.55) < 0.1 && Math.abs(f.z) < 3.66, lato = f && Math.abs(f.z) > 3.66 && f.x > 47.5;
  if (g.length && linea) fermaLinea++; if (g.length && lato) fuoriLato++;
  if (g.length) console.log('   barriera: ' + g.map(q => `x ${q.x} z ${q.z} y ${q.y}${q.arc ? ' arco' : ''}${q.pt ? ' ' + q.pt : ''}`).join(' | '));
  console.log(`${String(o.id).padEnd(24)} esito ${String(o.out && o.out.key).padEnd(8)} barriera ${String(g.length).padStart(3)} fot. · dentro ${o.A.dentroN} fot. · fine x ${f ? f.x : '-'} z ${f ? f.z : '-'} y ${f ? f.y : '-'}${linea ? ' · FERMO SULLA LINEA fra i pali' : ''}${lato ? ' · fuori di lato' : ''}`); }
console.log(`\nRIEPILOGO: scene ${R.length} · barriera intervenuta ${barr} · fermo sulla linea fra i pali ${fermaLinea} · uscito di lato ${fuoriLato} · con fotogrammi in rete ${dentro}`);
