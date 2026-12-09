#!/usr/bin/env node
/* [giro 910 · PO-625] GUARDIANO resto-910 — «Resto in Primavera fino a giugno» (progetto 153 §6.2, decisione PO 22/11).
   Giudica sul gioco vero (?cpmtest=1), sugli handler veri:
   A) FLUSSO alla chiusura della settimana 19 con un esordio (promozione + esterna in coda):
      - sulla promozione il tasto dice «Rifiuta»; il no apre l'esterna SENZA effetti «resto»;
      - sull'ultima offerta il tasto dice «Resto in Primavera fino a giugno»; il no da' morale -2 e fiducia +4 esatti,
        una riga di diario «Resto in Primavera fino a giugno», nessuna reazione di sempre (refuseEcho) e nessuna scena di rifiuto;
      - dopo un ricarico la decisione resta (nessuna offerta riaperta, effetti non ripetuti).
   B) GIUGNO (generateProContracts, la funzione di ProTransitionScreen): un OVR 62 rimasto a gennaio con Indice >= 75 ha il primo
      contratto del club madre (isMain, promessa910); lo stesso giocatore senza il no di gennaio no; rimasto con Indice < 75 no.
   Braccio rosso: CPM_ROSSO910=1 accende __CPM_NO_G910 (= main prima del giro) → il guardiano DEVE uscire 1.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node resto-910.mjs */
import { startServer, launchBrowser, installCdnRoutes } from './lib/harness.mjs';

const ROSSO = process.env.CPM_ROSSO910 === '1';
const fails = [], oks = [];
const ok = (c, m) => { (c ? oks : fails).push(m); console.log((c ? '  ✓ ' : '  ✗ ') + m); };

function mh(n, { rating = 6.8, goals = 0, assists = 0 } = {}) {
  return Array.from({ length: n }, (_, i) => ({ season: 1, week: i + 2, opponent: 'FC Prova ' + i, homeScore: 1, awayScore: 0, goals, assists, rating, won: true, drew: false, simulated: true }));
}
function savePlayer(over = {}) {
  const s = over.ovr || 70;
  return { name: 'Guardiano Resto', nation: 'Italia', avatarId: 0, proStatus: 'u18', season: 1, week: 19, weekLived: true, age: 17, ovr: s, tutorialDone: true, position: 'Attaccante',
    campDone: true, presidentModalSeason: 1, jerseyNumSeason: 1, drawSeen: 1, mercatoSeen: 1, presentSeason: 1,
    club: { id: 'milan', n: 'FC Rossoneri Primavera', a: 'RSN', p: 78, c: '#dc2626', c2: '#0f0f0f', nat: '🇮🇹', lg: 'Primavera 1', isU18: true },
    stats: { 'velocità': s, tecnica: s, fisico: s, 'mentalità': s, tiro: s, passaggio: s, dribbling: s, posizionamento: s },
    form: 74, morale: 72, fatigue: 10, coachTrust: 62, contract: { duration: 1, wage: 200 }, matchHistory: mh(16, { rating: 6.6 }), goals: 3, assists: 2, matches: 16, ...over };
}
const ALTO = { matchHistory: mh(16, { rating: 8.2, goals: 1, assists: 1 }), goals: 16, assists: 16, matches: 16, form: 92, coachTrust: 85, ovr: 74, ps153: { s: 1, presenze: 1 } };

const srv = await startServer(); const port = srv.address().port;
const browser = await launchBrowser();
const URL0 = `http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`;
async function pronto(page) {
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 60000 });
  try { await page.getByText('CONTINUA', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER && !!window.__CPM_CAREER.get, null, { timeout: 30000 });
}
async function apri(player) {
  const page = await browser.newPage({ viewport: { width: 412, height: 915 } });
  await installCdnRoutes(page);
  const errors = []; page.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await page.addInitScript(([pl, rosso]) => { window.__CPM_GLB = false; if (rosso) window.__CPM_NO_G910 = 1; if (!sessionStorage.getItem('g910')) { sessionStorage.setItem('g910', '1'); localStorage.setItem('cpm-v3', JSON.stringify({ phase: 'career', player: pl })); } }, [player, ROSSO]);
  await page.goto(URL0, { waitUntil: 'load', timeout: 60000 });
  await pronto(page);
  return { page, errors };
}
const offTxt = P => P.evaluate(() => { const e = document.querySelector('[data-cpm="offerta23"]'); return e ? e.innerText.replace(/\s+/g, ' ') : null; });
const tasto = P => P.evaluate(() => { const e = document.querySelector('[data-cpm="offerta23"]'); if (!e) return null; const b = [...e.querySelectorAll('button')].map(x => x.innerText.trim()); return b.find(t => /^Rifiuta$|Resto in Primavera/.test(t)) || null; });
const stato = P => P.evaluate(() => { const p = window.__CPM_CAREER.snapshot(); return { m: p.morale, t: p.coachTrust, resto: (p.diary || []).filter(d => d.headline === 'Resto in Primavera fino a giugno').length, diario: (p.diary || []).length, s: p.salto323 || null, pro: p.proStatus }; });

try {
  /* ---------- A) flusso ---------- */
  console.log('A) flusso: settimana 19 con esordio, due no');
  /* un seme che salta (la regola e' seedata sul nome): lo cerco sul banco */
  const { page: P0 } = await apri(savePlayer(ALTO));
  const nome = await P0.evaluate(alto => { const C = window.__CPM_CAREER, b = C.snapshot();
    for (let i = 0; i < 40; i++) { const n = 'Resto ' + i, d = C.salto323({ ...b, ...alto, name: n }, 19); if (d && d.esito === 'promozione' && d.offerte.length === 2) return n; } return null; }, ALTO);
  await P0.close();
  ok(!!nome, `un seme con promozione + esterna alla W19 (${nome})`);
  if (nome) {
    const { page: P, errors: E } = await apri(savePlayer({ ...ALTO, name: nome }));
    const s0 = await P.evaluate(() => window.__CPM_CAREER.get().week);
    await P.evaluate(() => window.__CPM_CAREER.step());
    await P.waitForFunction(w => window.__CPM_CAREER.get().week !== w, s0, { timeout: 20000 }).catch(() => {});
    const a1 = await P.waitForFunction(() => !!document.querySelector('[data-cpm="offerta23"]'), null, { timeout: 15000 }).then(() => true).catch(() => false);
    ok(a1, `l'offerta di gennaio si apre — ${(await offTxt(P) || '').slice(0, 90)}`);
    if (a1) {
      const t1 = await tasto(P), x1 = await stato(P);
      ok(t1 === 'Rifiuta' && x1.s && (x1.s.coda || []).length === 1, `promozione (esterna in coda): il tasto dice «${t1}»`);
      await P.evaluate(() => window.__CPM_CAREER.declineOffer());
      const a2 = await P.waitForFunction(() => { const p = window.__CPM_CAREER.snapshot(); return p.salto323 && (p.salto323.rifiutate || []).length === 1 && !!document.querySelector('[data-cpm="offerta23"]'); }, null, { timeout: 10000 }).then(() => true).catch(() => false);
      const x2 = await stato(P), t2 = await tasto(P);
      ok(a2 && x2.resto === 0 && x2.m === x1.m && x2.t === x1.t, `no alla promozione: si apre l'esterna, nessun effetto «resto» (morale ${x1.m}→${x2.m}, fiducia ${x1.t}→${x2.t}, righe ${x2.resto})`);
      ok(t2 === 'Resto in Primavera fino a giugno', `ultima offerta: il tasto dice «${t2}»`);
      await P.evaluate(() => window.__CPM_CAREER.declineOffer());
      await P.waitForFunction(() => { const p = window.__CPM_CAREER.snapshot(); return p.salto323 && (p.salto323.rifiutate || []).length === 2; }, null, { timeout: 10000 }).catch(() => {});
      await P.waitForFunction(() => (window.__CPM_CAREER.snapshot().diary || []).some(d => /Resto in Primavera/.test(d.headline || '')), null, { timeout: 5000 }).catch(() => {});
      const x3 = await stato(P);
      const scena = await P.evaluate(() => !!document.querySelector('[data-cpm="offerta23"]'));
      ok(x3.m === x2.m - 2 && x3.t === Math.min(100, x2.t + 4), `resto: morale ${x2.m}→${x3.m} (atteso -2), fiducia ${x2.t}→${x3.t} (atteso +4)`);
      ok(x3.resto === 1 && x3.diario === x2.diario + 1, `una riga di diario «Resto in Primavera fino a giugno» e nient'altro (${x3.resto}, diario ${x2.diario}→${x3.diario})`);
      ok(!scena && x3.pro === 'u18' && x3.s && !x3.s.aperta && !(x3.s.coda || []).length, 'resti in Primavera, nessuna offerta aperta');
      const q = await P.evaluate(() => { const C = window.__CPM_CAREER, p = C.snapshot(); const g = C.proContracts(p); return { ip: (C.ip153(p) || {}).valore, main: g.offers && g.offers[0] && !!g.offers[0].isMain, prom: g.offers && g.offers[0] && !!g.offers[0].promessa910 }; });
      ok(q.ip >= 75 && q.main && q.prom, `a giugno (Indice ${q.ip}): primo contratto del club madre, promessa mantenuta (${q.main}/${q.prom})`);
      /* ricarico: niente si ripete, niente si riapre */
      await P.waitForFunction(() => { try { const p = JSON.parse(localStorage.getItem('cpm-v3')).player; return (p.salto323.rifiutate || []).length === 2; } catch (e) { return false; } }, null, { timeout: 10000 }).catch(() => {});
      await P.reload({ waitUntil: 'load' }); await pronto(P);
      await P.waitForFunction(() => !!window.__CPM_CAREER.snapshot().name, null, { timeout: 10000 }).catch(() => {});
      const riap = await P.waitForFunction(() => !!document.querySelector('[data-cpm="offerta23"]'), null, { timeout: 4000 }).then(() => true).catch(() => false);
      const x4 = await stato(P);
      ok(!riap && x4.resto === 1 && x4.m === x3.m && x4.t === x3.t, `dopo un ricarico: nessuna offerta riaperta (${riap}), effetti non ripetuti (righe ${x4.resto}, morale ${x4.m}, fiducia ${x4.t})`);
    }
    ok(E.length === 0, `nessun errore di pagina${E.length ? ' — ' + E[0] : ''}`);
    await P.close();
  }

  /* ---------- B) giugno: la garanzia, sulla funzione della schermata ---------- */
  console.log('B) giugno: offerta garantita con Indice >= 75');
  {
    const { page: P, errors: E } = await apri(savePlayer(ALTO));
    const B = await P.evaluate(() => {
      const C = window.__CPM_CAREER, b = C.snapshot();
      const rimasto = { s: 1, w: 19, esito: 'esterna', rifiutate: ['esterna'], aperta: null, coda: [] };
      const ovr62 = { ...b, ovr: 62, goals: 3, matches: 16, ps153: null };/* sotto la soglia di sempre (OVR 64) · [giro 912] senza esordio: con una presenza in prima squadra il contratto da OVR 62 lo da' la regola D13 (esordio-912), non la promessa di gennaio */
      const conIP = (q, ip) => { const r = C.ip153(q); return r && r.valore; };
      const medio = { ...ovr62, matchHistory: ovr62.matchHistory.map(m => ({ ...m, rating: 7.0, goals: 0, assists: 0 })), form: 70, coachTrust: 60 };
      const f = q => { const g = C.proContracts(q), o = g.offers && g.offers[0]; return { main: !!(o && o.isMain), prom: !!(o && o.promessa910), tipo: o && o.contractType }; };
      return { ipHi: conIP({ ...ovr62, salto323: rimasto }), ipMed: conIP({ ...medio, salto323: rimasto }),
        rimasto: f({ ...ovr62, salto323: rimasto }), senza: f(ovr62), accettato: f({ ...ovr62, salto323: { ...rimasto, accettato: true } }),
        altraStagione: f({ ...ovr62, salto323: { ...rimasto, s: 0 } }), medio: f({ ...medio, salto323: rimasto }), puro: JSON.stringify(C.snapshot()) === JSON.stringify(b) };
    });
    ok(B.ipHi >= 75 && B.rimasto.main && B.rimasto.prom, `OVR 62 rimasto a gennaio, Indice ${B.ipHi}: primo contratto garantito (${B.rimasto.tipo})`);
    ok(!B.senza.main && !B.senza.prom, `lo stesso senza il no di gennaio: nessuna garanzia (${B.senza.tipo})`);
    ok(!B.altraStagione.prom && !B.accettato.prom, 'un no di un\'altra stagione o un\'offerta accettata non garantiscono nulla');
    ok(B.ipMed < 75 && !B.medio.prom && !B.medio.main, `rimasto ma Indice ${B.ipMed} (< 75): nessuna garanzia (${B.medio.tipo})`);
    ok(B.puro, 'il calcolo non modifica il salvataggio');
    ok(E.length === 0, `nessun errore di pagina${E.length ? ' — ' + E[0] : ''}`);
    await P.close();
  }
} catch (e) { ok(false, 'eccezione: ' + (e && e.message)); }
await browser.close(); srv.close();
console.log(`\n${fails.length ? '❌ ROSSO' : '✅ VERDE'} resto-910${ROSSO ? ' (braccio rosso __CPM_NO_G910)' : ''}: ${oks.length} ok · ${fails.length} ko`);
if (fails.length) { console.log('  falliti: ' + fails.join(' | ')); process.exit(1); }
process.exit(0);
