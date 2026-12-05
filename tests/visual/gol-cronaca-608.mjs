#!/usr/bin/env node
/* GUARDIANO giro 608 (PO-781) — LA RIGA DEL GOL AMBIENTALE ARRIVA IN CRONACA, anche con una scheda di scelta aperta.

   DA DOVE VIENE. Giro 601: col testimone delle righe rifiutate (__CPM_RIF601) su 7 partite, «😞 Marchetti (POL) segna su assist di
   Santoro (POL): gol degli avversari.» rifiutata al 60'. La regola 7.686 (con una domanda aperta la cronaca non scrive) buttava via
   anche la riga del gol: gol in tabellone, nessuna riga. marcatore-325 non lo vede perche' legge la riga alla sorgente.

   COSA MISURA. Partite VERE a soli highlight (come marcatore-325: autoplay a seme fisso, nomi diversi = partite diverse). Per ogni
   riga di gol nostro o loro emessa dal narratore o dalla cronaca (testimone alla sorgente __CPM_GL608) si cerca la STESSA riga fra
   quelle davvero entrate nel banner (__CPM_CRO802, scritto da addCom dopo il rifiuto). Riga persa = non entrata; il motivo si dice:
   «rifiutata dalla scheda» se e' nel testimone __CPM_RIF601, altrimenti «mai arrivata» (timer cancellato).
   Sotto autoplay il cronometro non si ferma sulla scheda (giro 18): la scheda resta aperta CPM_SCMS ms in minuti di gioco, cosi'
   il difetto si provoca senza inventare un percorso. Default 35000 = il tempo del gioco.

   DUE BRACCI nello stesso giro: verde (0 righe perse) e rosso `__CPM_NO_G608` (la riga torna a perdersi: almeno una persa).
   Una partita non arrivata al fischio, meno di CPM_MIN righe di gol in un braccio, nessuna riga emessa a scheda aperta nel rosso:
   NON GIUDICATO = rosso.
   CPM_PARTITE=10 · CPM_PAR=2 pagine insieme · CPM_BRACCIO=verde|rosso · CPM_GLB=1 corpi accesi (default spenti: si giudica testo). */
import { startServer, launchBrowser, installCdnRoutes, openMatch } from './lib/harness.mjs';

const PARTITE = +(process.env.CPM_PARTITE || 10);
const PAR = Math.max(1, +(process.env.CPM_PAR || 2));
const TETTO_MS = +(process.env.CPM_TETTO || 300000);
const MIN = +(process.env.CPM_MIN || 6);
const SCMS = +(process.env.CPM_SCMS || 35000);
const GLB = process.env.CPM_GLB === '1';
const BRACCI = process.env.CPM_BRACCIO ? [process.env.CPM_BRACCIO] : ['verde', 'rosso'];

const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();

async function partita(i, rosso) {
  const t0 = Date.now();
  const page = await b.newPage({ viewport: { width: 412, height: 915 } });
  await installCdnRoutes(page);
  const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 110)));
  await page.addInitScript(([r, g, ms]) => { window.__CPM_GLB = g; window.__CPM_REC = 1; window.__CPM_SOLO166 = 1; window.__CPM_SCMS681 = ms; window.__CPM_GL608 = []; window.__CPM_RIF601 = []; if (r) { window.__CPM_NO_G608 = 1; window.__CPM_NO_G618 = 1; }/* [giro 618] la terza coda accoderebbe la riga del gol anche senza il segnale del 608: il rosso e' il comportamento di prima di entrambi */ }, [rosso, GLB, SCMS]);
  let finita = false, d = null;
  try {
    await openMatch(page, port, { skipLoadAll: true, name: 'Cronaca' + (i * 17 + 3) });
    await page.evaluate(s => window.__CPM_AUTOPLAY(true, { seed: s, policy: 'seeded', tickMs: 300 }), 6080 + i * 37);
    await page.waitForFunction(() => { const p = window.__CPM_PHASE && window.__CPM_PHASE(); return p === 'ended' || p === 'ceremony'; }, null, { timeout: TETTO_MS, polling: 400 });
    finita = true; await page.waitForTimeout(2500);/* le righe in coda escono alla chiusura della scheda, che al fischio si chiude da sola (giro 44) */
  } catch (e) { errs.push('attesa: ' + String(e.message).slice(0, 90)); }
  try {
    d = await page.evaluate(() => ({ gl: window.__CPM_GL608 || [], cro: (window.__CPM_CRO802 || []).map(r => String(r.txt)), rif: (window.__CPM_RIF601 || []).map(r => String(r.txt)),
      ev: (window.__CPM_EV ? window.__CPM_EV() : []).filter(e => e.ev === 'goal').map(e => e.src), score: window.__CPM_SCORE ? window.__CPM_SCORE() : null }));
  } catch (e) { errs.push('lettura: ' + String(e.message).slice(0, 90)); }
  await page.close().catch(() => {});
  return { i, finita, errs, sec: Math.round((Date.now() - t0) / 1000), ...(d || { gl: [], cro: [], rif: [], ev: [], score: null }) };
}

const esiti = {};
for (const br of BRACCI) {
  const rosso = br === 'rosso';
  console.log(`\n=== GOL IN CRONACA 608 · braccio ${br.toUpperCase()}${rosso ? ' (__CPM_NO_G608)' : ''} · ${PARTITE} partite · scheda ${SCMS} ms ===`);
  const T = { righe: 0, pend: 0, perse: 0, rif: 0, mai: 0, valide: 0, nong: [] };
  const giocate = new Array(PARTITE);
  for (let k = 0; k < PARTITE; k += PAR) await Promise.all([...Array(Math.min(PAR, PARTITE - k)).keys()].map(j => partita(k + j, rosso).then(g => { giocate[k + j] = g; })));
  for (const g of giocate) {
    if (g.finita) T.valide++; else T.nong.push(`partita ${g.i + 1} non arrivata al fischio`);
    if (g.errs.length) T.nong.push(`partita ${g.i + 1}: ${g.errs[0]}`);
    const usate = new Set(); const perse = [];
    for (const x of g.gl) {
      T.righe++; if (x.pend) T.pend++;
      const k = g.cro.findIndex((t, j) => !usate.has(j) && t === x.txt);
      if (k >= 0) { usate.add(k); continue; }
      const motivo = g.rif.includes(x.txt) ? 'rifiutata dalla scheda' : 'mai arrivata';
      T.perse++; if (motivo[0] === 'r') T.rif++; else T.mai++;
      perse.push(`${x.min}' ${x.ef === 'team_goal' ? 'noi' : 'loro'} (${motivo}${x.pend ? ', scheda gia\' aperta' : ''}): «${x.txt.slice(0, 80)}»`);
    }
    const amb = g.ev.filter(s => s === 'microsim' || s === 'cronaca').length;
    console.log(`  partita ${g.i + 1} ${g.score ? (g.score.home | 0) + '-' + (g.score.away | 0) : '—'} · gol ambientali ${amb} · righe di gol ${g.gl.length} · perse ${perse.length} · ${g.sec} s${g.finita ? '' : ' · NON AL FISCHIO'}`);
    for (const p of perse) console.log('     ✗ ' + p);
  }
  console.log(`  totale: ${T.righe} righe di gol (${T.pend} emesse a scheda aperta) · PERSE ${T.perse} (rifiutate ${T.rif}, mai arrivate ${T.mai}) · al fischio ${T.valide}/${PARTITE}`);
  esiti[br] = T;
}
await b.close(); srv.close();

let codice = 0; const motivi = [];
for (const br of BRACCI) {
  const T = esiti[br];
  if (T.nong.length) { codice = 2; motivi.push(`${br}: NON GIUDICATO (${T.nong.slice(0, 2).join(' | ')})`); continue; }
  if (T.righe < MIN) { codice = 2; motivi.push(`${br}: copertura insufficiente (${T.righe} righe di gol, servono ${MIN})`); continue; }
  if (br === 'verde') { if (T.perse) { codice = 2; motivi.push(`verde: ${T.perse} righe di gol perse su ${T.righe} (attese 0)`); } else motivi.push(`verde: 0 righe perse su ${T.righe} (${T.pend} a scheda aperta)`); }
  if (br === 'rosso') {
    if (!T.pend && !T.rif) { codice = 2; motivi.push(`rosso: NON GIUDICATO, nessuna riga di gol a scheda aperta su ${T.righe}`); }
    else if (!T.perse) { codice = 2; motivi.push(`rosso: 0 righe perse su ${T.righe} — __CPM_NO_G608 non fa ricomparire il difetto`); }
    else motivi.push(`rosso: ${T.perse} righe perse su ${T.righe}, come atteso`);
  }
}
console.log(`\n${codice ? '❌' : '✅'} gol-cronaca-608 [${BRACCI.join('+')}] — ${motivi.join(' · ')}`);
process.exit(codice);
