#!/usr/bin/env node
/* GUARDIANO giro 899 (PO-802) — ALLA CHIUSURA DELLA SCHEDA ESCONO AL PIU' DUE RIGHE INSIEME; LE ALTRE A COPPIE, UNA COPPIA PER MINUTO.
   Stessa macchina del guardiano 618 (sotto, il suo testo). In piu' legge il testimone __CPM_USC899 (ogni uscita: chiusura, goccia,
   fischio, con quante righe escono insieme) e stampa la distribuzione delle uscite alla chiusura.
   VERDE: 0 righe perse (come il 618) E nessuna chiusura/goccia con piu' di CPM_TETTO899 (2) righe insieme, e almeno una chiusura che
   ne aveva di piu' (altrimenti non giudicato: la goccia non e' stata provata). Il fischio svuota tutto e si dichiara a parte.
   ROSSO `__CPM_NO_G899` (= main, giro 618): almeno una chiusura con piu' di 2 righe insieme.

   (testo del 618)

   DA DOVE VIENE. Regola 7.686: finche' la scheda della cronaca aspetta risposta, addCom rifiuta ogni riga senza scelta. Avevano una
   coda solo le battute di piano (7.816) e le righe del gol (giri 601/608): tiri, parate, falli, rimesse, intercetti e la seconda voce
   rifiutati non entravano mai nel banner (base: 12 rifiutate su 6 partite, 12 perse).

   COSA MISURA. Partite VERE a soli highlight (autoplay a seme fisso, nomi diversi = partite diverse), con la partita FERMA sulla scheda
   come nel gioco vero (__CPM_SCFREEZE_TEST) e la scelta presa dal timer della scheda (__CPM_NO_ORD18, CPM_SCMS ms). Ogni riga rifiutata
   (testimone __CPM_RIF601, alla sorgente) si cerca fra le righe davvero entrate nel banner (__CPM_CRO802) DOPO il rifiuto. Persa = mai
   entrata. CPM_LIBERO=1: autoplay col cronometro che non si ferma sulla scheda (giro 18), molte piu' righe rifiutate.

   DUE BRACCI nello stesso giro: verde (0 perse) e rosso `__CPM_NO_G618` (almeno una persa). Partita non al fischio, errore di pagina,
   meno di CPM_MIN righe rifiutate in un braccio: NON GIUDICATO = rosso.
   CPM_PARTITE=6 · CPM_PAR=3 · CPM_BRACCIO=verde|rosso · CPM_GLB=1 corpi accesi (default spenti: si giudica testo). */
import { startServer, launchBrowser, installCdnRoutes, openMatch, apriPartita780 } from './lib/harness.mjs';

const PARTITE = +(process.env.CPM_PARTITE || 6);
const PAR = Math.max(1, +(process.env.CPM_PAR || 3));
const TETTO_MS = +(process.env.CPM_TETTO || 300000);
const MIN = +(process.env.CPM_MIN || 3);
const SCMS = +(process.env.CPM_SCMS || 6000);
const GLB = process.env.CPM_GLB === '1';
const LIBERO = process.env.CPM_LIBERO === '1';
const TETTO899 = +(process.env.CPM_TETTO899 || 2);
const BRACCI = process.env.CPM_BRACCIO ? [process.env.CPM_BRACCIO] : ['verde', 'rosso'];

const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();

async function partita(i, rosso) {
  const t0 = Date.now();
  let page = null;/* [giro 794] apertura con la ripresa del giro 780 (apriPartita780) */
  const errs = [];
  const prepara = async p => { p.on('pageerror', e => errs.push(String(e.message).slice(0, 110)));
    await p.addInitScript(([r, g, ms, lib]) => { window.__CPM_GLB = g; window.__CPM_REC = 1; window.__CPM_SOLO166 = 1; window.__CPM_SCMS681 = ms; window.__CPM_RIF601 = []; window.__CPM_CRO802 = []; window.__CPM_USC899 = [];
    if (!lib) { window.__CPM_SCFREEZE_TEST = 1; window.__CPM_NO_ORD18 = 1; } if (r) window.__CPM_NO_G899 = 1; }, [rosso, GLB, SCMS, LIBERO]); };
  let finita = false, d = null;
  try {
    page = (await apriPartita780(b, port, { skipLoadAll: true, name: 'Cronaca' + (i * 17 + 3) }, { viewport: { width: 412, height: 915 }, prepara })).page;
    await page.evaluate(s => window.__CPM_AUTOPLAY(true, { seed: s, policy: 'seeded', tickMs: 300 }), 6080 + i * 37);
    await page.waitForFunction(() => { const p = window.__CPM_PHASE && window.__CPM_PHASE(); return p === 'ended' || p === 'ceremony'; }, null, { timeout: TETTO_MS, polling: 400 });
    finita = true; await page.waitForTimeout(2500);/* al fischio la scheda si chiude da sola (giro 44) e la coda esce */
  } catch (e) { errs.push('attesa: ' + String(e.message).slice(0, 90)); }
  try {
    d = await page.evaluate(() => ({ rif: (window.__CPM_RIF601 || []).map(r => ({ t: r.t, txt: String(r.txt), ph: r.ph, vis: r.vis })),
      cro: (window.__CPM_CRO802 || []).map(r => String(r.txt).slice(0, 90)), usc: window.__CPM_USC618 | 0, u899: (window.__CPM_USC899 || []).slice() }));
  } catch (e) { errs.push('lettura: ' + String(e.message).slice(0, 90)); }
  if (page) await page.close().catch(() => {});
  return { i, finita, errs, sec: Math.round((Date.now() - t0) / 1000), ...(d || { rif: [], cro: [], usc: 0, u899: [] }) };
}

const esiti = {};
for (const br of BRACCI) {
  const rosso = br === 'rosso';
  console.log(`\n=== RIGHE DI CRONACA 899 · braccio ${br.toUpperCase()}${rosso ? ' (__CPM_NO_G899)' : ''} · ${PARTITE} partite · ${LIBERO ? 'cronometro libero' : 'partita ferma sulla scheda'} · scheda ${SCMS} ms ===`);
  const T = { rif: 0, perse: 0, valide: 0, nong: [], chiu: [], gocce: [], fischio: [], sopra: 0, lunghe: 0 };
  const giocate = new Array(PARTITE);
  for (let k = 0; k < PARTITE; k += PAR) await Promise.all([...Array(Math.min(PAR, PARTITE - k)).keys()].map(j => partita(k + j, rosso).then(g => { giocate[k + j] = g; })));
  for (const g of giocate) {
    if (g.finita) T.valide++; else T.nong.push(`partita ${g.i + 1} non arrivata al fischio`);
    if (g.errs.length) T.nong.push(`partita ${g.i + 1}: ${g.errs[0]}`);
    const usate = new Set(); const perse = [];
    for (const x of g.rif) {
      T.rif++;
      const k = g.cro.findIndex((t, j) => !usate.has(j) && t === x.txt);
      if (k >= 0) { usate.add(k); continue; }
      T.perse++; perse.push(`${x.t}' [${x.ph}${x.vis ? '' : ', scheda non ancora a schermo'}] «${x.txt.slice(0, 80)}»`);
    }
    for (const u of g.u899 || []) {
      if (u.k === 'chiusura') { T.chiu.push(u.tot); if (u.tot > TETTO899) T.lunghe++; if (u.n > TETTO899) T.sopra++; }
      else if (u.k === 'goccia') { T.gocce.push(u.n); if (u.n > TETTO899) T.sopra++; }
      else if (u.k === 'fischio') T.fischio.push(u.n);
    }
    console.log(`  partita ${g.i + 1} · uscite 899: ${(g.u899 || []).map(u => u.k[0] + u.min + ':' + u.n + (u.k === 'chiusura' ? '/' + u.tot : '')).join(' ') || '—'}`);
    console.log(`  partita ${g.i + 1} · rifiutate ${g.rif.length} · perse ${perse.length} · uscite dalla coda ${g.usc} · ${g.sec} s${g.finita ? '' : ' · NON AL FISCHIO'}`);
    for (const p of perse.slice(0, 8)) console.log('     ✗ ' + p);
  }
  console.log(`  totale: ${T.rif} righe rifiutate dalla scheda · PERSE ${T.perse} · al fischio ${T.valide}/${PARTITE}`);
  const dist = {}; for (const n of T.chiu) dist[n] = (dist[n] | 0) + 1;
  console.log(`  chiusure ${T.chiu.length} · righe accodate per chiusura ${JSON.stringify(dist)} · chiusure con piu' di ${TETTO899}: ${T.lunghe} · gocce ${T.gocce.length} · uscite oltre il tetto ${T.sopra} · svuotate al fischio ${JSON.stringify(T.fischio)}`);
  esiti[br] = T;
}
await b.close(); srv.close();

let codice = 0; const motivi = [];
for (const br of BRACCI) {
  const T = esiti[br];
  if (T.nong.length) { codice = 2; motivi.push(`${br}: NON GIUDICATO (${T.nong.slice(0, 2).join(' | ')})`); continue; }
  if (T.rif < MIN) { codice = 2; motivi.push(`${br}: NON GIUDICATO, ${T.rif} righe rifiutate (servono ${MIN})`); continue; }
  if (br === 'verde') { if (T.perse) { codice = 2; motivi.push(`verde: ${T.perse} righe perse su ${T.rif} (attese 0)`); }
    else if (T.sopra) { codice = 2; motivi.push(`verde: ${T.sopra} uscite con piu' di ${TETTO899} righe insieme`); }
    else if (!T.lunghe) { codice = 2; motivi.push(`verde: NON GIUDICATO, nessuna chiusura con piu' di ${TETTO899} righe accodate`); }
    else motivi.push(`verde: 0 perse su ${T.rif}, ${T.lunghe} chiusure lunghe tutte a gocce di ${TETTO899} al piu'`); }
  if (br === 'rosso') { if (!T.sopra) { codice = 2; motivi.push(`rosso: nessuna uscita oltre ${TETTO899} — __CPM_NO_G899 non fa ricomparire le righe tutte insieme`); } else motivi.push(`rosso: ${T.sopra} chiusure con piu' di ${TETTO899} righe insieme, come atteso`); }
}
console.log(`\n${codice ? '❌' : '✅'} righe-899 [${BRACCI.join('+')}] — ${motivi.join(' · ')}`);
process.exit(codice);
