#!/usr/bin/env node
/* [giro 848 · PO-914] GUARDIANO festa-848 — `npm run festa-848`.
   Antonio 07/12: «le convocazioni in nazionale devono essere annunciate e festeggiate prima della partita, in particolare la prima o
   la convocazione per un campionato europeo / mondiale». Gioca, non legge il sorgente: apre la partita della Nazionale dalle sue porte
   vere (finestra della settimana per l'amichevole, scheda Nazione per Coppa delle Nazioni e Mondiale) e guarda lo schermo a 412 px.
   VERDE (tutte):
     1 prima chiamata (amichevole, 0 presenze): la festa compare PRIMA della partita, dice «Prima convocazione», sta nei 412 px, si
       chiude da sola (<= 4,5 s), si entra in campo, il salvataggio ricorda la festa (convocazioni848.prima);
     2 la stessa festa si salta con un tocco (chiusa entro 1,2 s dal tocco) e si entra in campo;
     3 Mondiale, prima gara della fase finale (gia' 2 presenze): festa «Convocato per il Mondiale», ricordata per l'edizione;
     4 lo stesso Mondiale gia' festeggiato: niente festa (non si ripete);
     5 Coppa delle Nazioni e 6 amichevole normale: niente festa, solo l'annuncio in alto (nessun tocco in piu').
   ROSSO window.__CPM_NO_G848 (com'era): sui casi 1 e 3 la festa non compare. Deve cadere. «Non giudicato» (campo mai raggiunto) = rosso.
   Verde e rosso stampati per ultimi.
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node festa-848.mjs   (CPM_PARTE=verde|rosso, CPM_FOTO=<cartella>) */
import { apriCarriera166, sleep } from './lib/partita-166.mjs';
import { percorri707 } from './misura-707.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const PARTE = process.env.CPM_PARTE || 'tutto'; const FOTO = process.env.CPM_FOTO || null;
const J = x => JSON.stringify(x);

const EM = (f) => ({ nationalCaps: 2, convocazioni848: f, nationsCupQueue: null, euroMondiale: { active: true, done: false, type: 'Mondiale', season: 2, phase: 'group', host: 'Germania',
  qualOpponents: ['Belgio', 'Croazia'], qualMatchIdx: 2, qualPts: 6, qualDone: true, qualQualified: true,
  groupOpponents: ['Belgio', 'Croazia', 'Scozia'], groupMatchIdx: 0, groupPts: 0, groupResults: [], groupMatches: [], koResults: [] } });
const CASI = [
  { k: 1, nome: 'prima chiamata · amichevole', porta: 'prompt', patch: { nationalCaps: 0, convocazioni848: null }, festa: /Prima convocazione/i, ricorda: p => !!(p.convocazioni848 && p.convocazioni848.prima), foto: 'prima' },
  { k: 2, nome: 'prima chiamata · saltata con un tocco', porta: 'prompt', patch: { nationalCaps: 0, convocazioni848: null }, festa: /Prima convocazione/i, salta: true },
  { k: 3, nome: 'Mondiale · prima gara della fase finale', porta: 'lobby', patch: EM({ prima: true, tornei: [] }), festa: /Convocato per il Mondiale/i, ricorda: p => !!(p.convocazioni848 && (p.convocazioni848.tornei || []).includes('Mondiale|2')), foto: 'mondiale' },
  { k: 4, nome: 'Mondiale gia\' festeggiato', porta: 'lobby', patch: EM({ prima: true, tornei: ['Mondiale|2'] }), festa: null },
  { k: 5, nome: 'Coppa delle Nazioni', porta: 'lobby', patch: { nationalCaps: 2, convocazioni848: { prima: true, tornei: [] }, euroMondiale: null, nationsCupQueue: { active: true, opponents: ['Francia', 'Portogallo', 'Olanda'], matchIdx: 0, pts: 0, matches: [], done: false } }, festa: null, avviso: true },
  { k: 6, nome: 'amichevole normale', porta: 'prompt', patch: { nationalCaps: 3, convocazioni848: { prima: true, tornei: [] } }, festa: null, avviso: true },
];

async function settimana(page, W) {
  await page.evaluate(({ w }) => { const C = window.__CPM_CAREER, p = C.snapshot(); const o = (p.calendar || []).find(m => m.week === w && !m.type);
    const md = { ...o, matchday: 996, played: false, result: null, type: 'national', opponentName: 'Francia', opponentId: 'nat_francia' };
    C.patch({ week: w, weekLived: false, nationsCupQueue: null, euroMondiale: null, calendar: [...(p.calendar || []).filter(m => m.week !== w), md] }); }, { w: W });
  for (let i = 0; i < 25; i++) { const ok = await page.evaluate((w) => { const C = window.__CPM_CAREER; return !!C.thisWeekMd() && C.snapshot().week === w; }, W).catch(() => false); if (ok) break; await sleep(200); }
}

async function caso(C, init) {
  const A = await apriCarriera166({ init, nome: 'Collaudo Festa 848', reseed: 4848, vp: { width: 412, height: 915 }, dsf: FOTO ? 2 : 1 });
  const O = { k: C.k, nome: C.nome };
  try {
    if (!A.W) throw new Error('nessuna settimana con giornata di lega');
    if (C.porta === 'prompt') { await settimana(A.page, A.W); await A.page.evaluate(p => window.__CPM_CAREER.patch(p), C.patch); await sleep(500); }
    else { await A.page.evaluate(({ w, p }) => window.__CPM_CAREER.patch({ week: w, weekLived: true, ...p }), { w: A.W, p: C.patch }); await sleep(600); }
    /* il testimone: quando compare la festa, cosa dice, se sta nei 412 px, quando sparisce (orologio della pagina) */
    await A.page.evaluate(() => { const V = window.__V848 = { vista: null, chiusa: null, testo: '', larga: 0, vw: innerWidth, sc: [] };
      setInterval(() => { const el = document.querySelector('[data-cpm="convocazione848"]'); const t = performance.now();
        if (el && V.vista == null) { V.vista = t; V.testo = ((el.querySelector('[data-cpm="festa942"]') || el).innerText || '').replace(/\s+/g, ' ').slice(0, 160);
          let m = 0; el.querySelectorAll('*').forEach(x => { const r = x.getBoundingClientRect(); if (r.width > 0 && r.height > 0 && r.right > m && x.tagName !== 'SPAN') m = r.right; }); V.larga = Math.round(m); }
        if (!el && V.vista != null && V.chiusa == null) V.chiusa = t;
        try { const s = window.__CPM_CAREER.screen(); if (V.sc[V.sc.length - 1] !== s) V.sc.push(s); } catch (e) {} }, 40); });
    if (C.porta === 'prompt') await A.page.evaluate(() => window.__CPM_CAREER.apriPartita('starter', 'national'));
    else await A.page.evaluate(() => { try { window.__CPM_CAREER.dismiss(); } catch (e) {} window.__CPM_CAREER.goTab('nazionale'); });
    await sleep(700);
    let tocco = null, foto = false;
    const guarda = (async () => { for (let i = 0; i < 200; i++) { const v = await A.page.evaluate(() => window.__V848).catch(() => null);
      if (v && v.vista != null && v.chiusa == null) {
        if (FOTO && C.foto && !foto) { foto = true; await sleep(450); try { await A.page.screenshot({ path: `${FOTO}/848-${C.foto}-412.png` }); } catch (e) {} }
        if (C.salta && tocco == null) { tocco = await A.page.evaluate(() => performance.now()); await A.page.click('[data-cpm="festa942"]').catch(() => {}); } }
      if (v && v.chiusa != null) return; await sleep(80); } })();
    Object.assign(O, await percorri707(A.page, 'f848', null));
    await Promise.race([guarda, sleep(1500)]);
    const r = await A.page.evaluate(() => ({ V: window.__V848, ult: window.__CPM_ULT848 || null, conv: window.__CPM_CAREER.snapshot().convocazioni848 || null, p: window.__CPM_CAREER.snapshot() }));
    O.V = r.V; O.ult = r.ult; O.conv = r.conv; O.ricorda = C.ricorda ? C.ricorda(r.p) : null; O.tocco = tocco;
  } catch (e) { O.err = String(e.message).slice(0, 160); }
  O.errs = A.errs ? A.errs.slice(0, 3) : [];
  await A.b.close().catch(() => {}); A.srv.close();
  return O;
}

const giudica = (C, O) => {
  const V = O.V || {}, vista = V.vista != null, durata = vista && V.chiusa != null ? Math.round(V.chiusa - V.vista) : null;
  const base = !!O.arrivo && !O.err && !(O.errs || []).length;
  if (!C.festa) return base && !vista && (!C.avviso || (O.ult && O.ult.r === 'avviso'));
  if (!(base && vista && C.festa.test(V.testo) && V.larga <= V.vw)) return false;
  if (C.salta) return O.tocco != null && V.chiusa != null && V.chiusa - O.tocco <= 1200;
  return durata != null && durata <= 4500 && (C.ricorda ? O.ricorda === true : true);
};
const riga = (n, O) => { const V = O.V || {}; return `  ${n} · ${O.nome}: festa ${V.vista != null ? 'SI' : 'no'}${V.vista != null ? ` («${(V.testo || '').slice(0, 70)}» · larga ${V.larga}/${V.vw} px · aperta ${V.chiusa != null ? Math.round(V.chiusa - V.vista) + ' ms' : '—'}${O.tocco != null && V.chiusa != null ? ' · chiusa ' + Math.round(V.chiusa - O.tocco) + ' ms dopo il tocco' : ''})` : ''} · annuncio ${O.ult ? O.ult.r : '—'} · ricordata ${O.ricorda} · schermate ${J(V.sc || [])} · arrivo ${O.arrivo || 'NON GIUDICATO'} · errori ${J([O.errs, O.err || null])}`; };

let verde = null, rosso = null;
if (PARTE !== 'rosso') { verde = true;
  for (const C of CASI) { const O = await caso(C, {}); const ok = giudica(C, O); console.log(riga('verde ' + C.k, O) + ` → ${ok ? 'ok' : 'NO'}`); verde = verde && ok; } }
if (PARTE !== 'verde') { rosso = true;
  for (const C of CASI.filter(c => c.k === 1 || c.k === 3)) { const O = await caso(C, { __CPM_NO_G848: true }); const cade = !!O.arrivo && !(O.V && O.V.vista != null);
    console.log(riga('rosso ' + C.k, O) + ` → ${cade ? 'festa assente (cade)' : 'NON cade'}`); rosso = rosso && cade; } }
if (verde !== null) console.log(`VERDE: ${verde ? 'PASSA (festa su prima chiamata e Mondiale, saltabile, ricordata, non ripetuta; annuncio sulle altre)' : 'NON PASSA'}`);
if (rosso !== null) console.log(`ROSSO: ${rosso ? 'CADE come deve (__CPM_NO_G848: nessuna festa prima della partita)' : 'NON CADE come deve — il guardiano e\' cieco'}`);
process.exit((verde === null || verde) && (rosso === null || rosso) ? 0 : 1);
