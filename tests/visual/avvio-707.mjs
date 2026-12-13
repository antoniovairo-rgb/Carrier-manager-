#!/usr/bin/env node
/* [giro 707 · PO-916] GUARDIANO avvio-707 — `npm run avvio-707`.
   «L'avvio della partita della nazionale richiede di andare avanti in N schermate (troppe) diversamente dalle partite di club.
   Standardizza l'esperienza utente». Gioca, non legge il sorgente (sonda misura-707: tocca il tasto «avanti» della partita intera).
   VERDE: l'amichevole della Nazionale arriva all'ingresso in campo con LO STESSO NUMERO di tocchi e la STESSA sequenza di fasi del club
          (finestra della settimana → pre-partita → formazioni → ingresso), senza la schermata di convocazione, senza errori di pagina.
   e (scelta PO 07/12 17:24 «Toglierla dalla Nazionale») la pre-partita della Nazionale non ha «Simula la partita», come quella del club.
   ROSSO window.__CPM_NO_G707 + __CPM_NO_G707B (com'era): la convocazione torna in mezzo (un tocco in piu') e il «Simula» torna. Deve cadere.
   «Non giudicato» (ingresso mai raggiunto) = rosso. Verde e rosso stampati per ultimi.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node avvio-707.mjs   (CPM_PARTE=verde|rosso) */
import { apri707, PERCORSI707 } from './misura-707.mjs';
const PARTE = process.env.CPM_PARTE || 'tutto';
const club = PERCORSI707.find(p => p.tag === 'club'), naz = PERCORSI707.find(p => p.tag === 'nazionale');
const fasi = O => (O.passi || []).map(p => p.firma.split('|')[0]).join('>');
const tocchi = O => (O.passi || []).filter(p => p.tasto).length;
const simula = O => (O.passi || []).some(p => /^matchday/.test(p.firma) && (p.tasti || []).some(t => /^Simula la partita/.test(t)));/* [giro 707 b, scelta PO 07/12 17:24] */
const convoc = O => (O.passi || []).some(p => /convocazione235|nationalCallup/.test(p.firma));
async function giro(P, init) { const { O, A } = await apri707(P, init, null); await A.b.close().catch(() => {}); A.srv.close(); return O; }

const ris = {};
const C = await giro(club, {});
if (PARTE !== 'rosso') ris.verde = await giro(naz, {});
if (PARTE !== 'verde') ris.rosso = await giro(naz, { __CPM_NO_G707: true, __CPM_NO_GSIMNAZ: true });
const riga = (n, O) => `  ${n}: ${tocchi(O)} tocchi · fasi ${fasi(O)} · arrivo ${O.arrivo || 'NON GIUDICATO'} · convocazione ${convoc(O)} · «Simula la partita» in pre-partita ${simula(O)} · errori ${JSON.stringify([O.errs, O.err || null])}`;
console.log(riga('club (riferimento)', C));
const clubOk = C.arrivo && tocchi(C) > 0 && !(C.errs || []).length && !C.err;
let verde = null, rosso = null;
if (ris.verde) { const V = ris.verde; console.log(riga('Nazionale · verde', V));
  verde = clubOk && !!V.arrivo && tocchi(V) === tocchi(C) && fasi(V) === fasi(C) && !convoc(V) && simula(V) && !simula(C) && !(V.errs || []).length && !V.err; }
if (ris.rosso) { const R = ris.rosso; console.log(riga('Nazionale · rosso __CPM_NO_G707', R));
  rosso = clubOk && !!R.arrivo && convoc(R) && !simula(R) && tocchi(R) === tocchi(C) + 1; }
if (!clubOk) console.log('  NON GIUDICATO: il percorso del club non e\' arrivato all\'ingresso');
if (verde !== null) console.log(`VERDE: ${verde ? 'PASSA (stessi tocchi e stesse fasi del club)' : 'NON PASSA'}`);
if (rosso !== null) console.log(`ROSSO: ${rosso ? 'CADE come deve (convocazione in mezzo, un tocco in piu\')' : 'NON CADE come deve — il guardiano e\' cieco'}`);
process.exit((verde === null || verde) && (rosso === null || rosso) ? 0 : 1);
