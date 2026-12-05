#!/usr/bin/env node
/* [giro 644 — PO-828] GUARDIANO «IL GOL SUBITO NON PASSA DENTRO L'EROE».
   Rosso __CPM_NO_G644 (src/12, blocco «giro 644»: sul gol subito senza consegna in volo, se la corda del tiro passa a meno di 1,5 u dalla
   radice dell'eroe il volo prende una pancia laterale dal lato opposto; partenza e bersaglio in porta non cambiano).
   Misura (sonda misura-605, corpi GLB accesi, teatro acceso, esito forzato 'fail'): le scene difensive col gesto «allungo» il cui
   fallito e' un gol subito SENZA consegna in volo (inbound null). Per ogni scena: distanza minima in pianta pallone-radice dell'eroe
   mentre suona l'allungo, minimo 3D piede-pallone, e che la scena resti un gol subito (descrittore goal_against).
   Una scena e' BUONA se il pallone passa ad almeno 1,0 u dalla radice (prima: 0,19-0,33 u, cioe' fra le gambe) e non e' toccato
   (minimo 3D >= 0,30 u, decisione 7.248).
     VERDE: tutte le scene giudicate buone (almeno 1 giudicata), nessuna toccata.
     ROSSO: almeno una scena col tiro dentro l'eroe (gi133 nasce gia' a 1,4 u dalla corda e resta buona in entrambi i bracci).
     Nessuna scena giudicata: NON GIUDICATO = rosso.
   Uso: node tiro-eroe-644.mjs · CPM_SOLO=verde|rosso · CPM_SCENE=33,133 */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { scene605 } from './misura-605.mjs';
import { passaggi629 } from './allungo-629.mjs';
const SOLO = process.env.CPM_SOLO || '';
const SCENE = (process.env.CPM_SCENE || '33,44,45,132,133,157').split(',').map(Number);
const f = (x, n = 2) => x == null ? '—' : (+x).toFixed(n);
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); let esito = 0; const righe = [];
  for (const nome of ['verde', 'rosso']) { if (SOLO && SOLO !== nome) continue; const rosso = nome === 'rosso'; const motivi = [];
    const A = await scene605(b, port, { flags: rosso ? '__CPM_NO_G644' : '', scene: SCENE, esiti: ['fail'], nome: 'TiroEroe644' + nome });
    const senzaInb = new Set(A.righe.filter(r => r.og && r.inb == null).map(r => r.g));
    const g644 = new Map(); for (const r of A.righe) if (r.g644) g644.set(r.g, r.g644);
    const I = passaggi629(A.righe).filter(x => x.og && x.n >= 5 && x.dk === 'goal_against' && senzaInb.has(x.g));
    const buone = I.filter(x => x.radice >= 1.0 && !x.toccata).length, tocc = I.filter(x => x.toccata);
    console.log(`\n[${nome}] corpi accesi ${A.glb} · errori ${A.errori.length} · gol subiti senza consegna: ${[...senzaInb].join(' ') || 'nessuno'}`);
    for (const x of I) console.log(`[${nome}]   ${x.g.padEnd(12)} pallone-radice minimo ${f(x.radice)} u · al passaggio u ${f(x.u)} · angolo ${x.ang}° · piede fuori ${f(x.fuori)} · minimo 3D piede-pallone ${f(x.min)} · pancia ${g644.get(x.g) || '—'} ${x.toccata ? 'TOCCATA' : x.radice >= 1.0 ? 'buona' : 'DENTRO'}`);
    console.log(`[${nome}] giudicate ${I.length}: buone ${buone} · toccate ${tocc.length}`);
    if (!A.glb) motivi.push('corpi GLB non accesi: non giudicato');
    if (A.errori.length) motivi.push('errori di pagina: ' + A.errori[0]);
    if (A.err) motivi.push('testimone: ' + A.err);
    if (!I.length) motivi.push('non giudicato: nessun gol subito senza consegna');
    else if (!rosso) { if (buone < I.length) motivi.push(`buone solo ${buone}/${I.length}`); if (tocc.length) motivi.push(`gol subito toccato: ${tocc.map(x => x.g).join(' ')}`); }
    else if (buone === I.length) motivi.push(`il rosso non riproduce: nessun tiro dentro l'eroe (${buone}/${I.length} buone)`);
    righe.push(motivi.length ? `✗ braccio ${nome}: ${motivi.join(' · ')}` : `✓ braccio ${nome}: ${rosso ? "senza la riparazione il tiro passa dentro l'eroe" : "il gol subito passa di fianco all'eroe"}`);
    if (motivi.length) esito = 1; }
  console.log('\n' + righe.join('\n')); console.log(esito ? '\n❌ tiro-eroe-644 ROSSO' : '\n✅ tiro-eroe-644 VERDE (verde + rosso)');
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close(); setTimeout(() => process.exit(esito), 200);
}
