#!/usr/bin/env node
/* [giro 707 · PO-916] SONDA misura-707 — conta le schermate e i tocchi dall'ingresso di una partita al calcio d'inizio.
   «L'avvio della partita della nazionale richiede di andare avanti in N schermate (troppe) diversamente dalle partite di club».
   Gioca, non legge il sorgente. Telefono 412x915, corpi 3D spenti (si contano schermate, non si misura la resa).
   Percorsi: club (finestra della settimana), Nazionale amichevole (finestra della settimana), Coppa delle Nazioni (lobby), Mondiale (lobby).
   A ogni passo legge la schermata (fase della partita + segni data-cpm + tasti) e preme il tasto «avanti» della partita intera
   (mai «salta»): conta i tocchi fino a `playing` o, se la scena 3D non si accende sul banco, fino alla fase d'ingresso.
   Uso: CPM_CHROME=/opt/pw-browsers/chromium node misura-707.mjs   (CPM_SOLO=<tag>, CPM_FOTO=<cartella>, CPM_INIT='{"__CPM_NO_G707":true}') */
import { apriCarriera166, sleep } from './lib/partita-166.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const SOLO = process.env.CPM_SOLO || null; const FOTO = process.env.CPM_FOTO || null;
const INIT = process.env.CPM_INIT ? JSON.parse(process.env.CPM_INIT) : {};
const J = x => JSON.stringify(x); const VP = { width: 412, height: 915 };

/* tasti «avanti» della partita intera, in ordine di preferenza (mai le scorciatoie «salta» / «solo salienti» / «simula») */
const AVANTI = [/^Gioca la partita/i, /^⚽\s*Gioca/i, /^Vedi le formazioni/i, /Ingresso in campo/i, /^Continua/i, /^Avanti/i, /^Vai in campo/i, /^Entra in campo/i, /^In campo/i];
export const leggi707 = page => page.evaluate((AV) => {
  const vis = e => { if (!e || e.offsetParent === null) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const top = document.querySelector('[data-cpm="partita23"]') || document;
  const tasti = [...top.querySelectorAll('button')].filter(b => vis(b) && !b.disabled).map(b => (b.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 44));
  const segni = [...document.querySelectorAll('[data-cpm]')].filter(vis).map(x => x.getAttribute('data-cpm')).filter(x => /^(partita23|convocazione235|prepartita23|lobby|nc-|em-|torneo)/.test(x));
  let sc = null; try { sc = window.__CPM_CAREER && window.__CPM_CAREER.screen ? window.__CPM_CAREER.screen() : null; } catch (e) {}
  const f = typeof window.__CPM_PHASE === 'function' ? window.__CPM_PHASE() : null;
  const av = tasti.find(t => AV.some(r => new RegExp(r[0], r[1]).test(t))) || null;
  return { f, sc, segni: [...new Set(segni)], tasti: tasti.slice(0, 8), av };
}, AVANTI.map(r => [r.source, r.flags])).catch(e => ({ err: String(e.message).slice(0, 100) }));
const firma = s => [s.f || '-', s.sc || '-', (s.segni || []).join('+')].join('|');

async function premi(page, testo) {
  return page.evaluate((t) => { const vis = e => e && e.offsetParent !== null;
    const top = document.querySelector('[data-cpm="partita23"]') || document;
    const b = [...top.querySelectorAll('button')].filter(x => vis(x) && !x.disabled).find(x => (x.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 44) === t);
    if (!b) return false; b.click(); return true; }, testo).catch(() => false);
}

/* dal tocco d'ingresso al calcio d'inizio: ogni schermata nuova si annota, si fotografa, si preme «avanti» */
export async function percorri707(page, tag, foto) {
  const passi = []; let ultima = null, fermo = 0;
  for (let i = 0; i < 90; i++) {
    const s = await leggi707(page);
    if (s.err) { await sleep(400); continue; }
    if (s.f === 'playing' || s.f === 'walkout') { passi.push({ firma: firma(s), arrivo: s.f }); return { passi, arrivo: s.f }; }
    const fi = firma(s) + '|' + (s.av || '');
    if (fi !== ultima) {
      if (s.av) { passi.push({ firma: firma(s), tasto: s.av, tasti: s.tasti });
        if (foto) try { await page.screenshot({ path: `${foto}/${tag}-${passi.length}.png` }); } catch (e) {}
        ultima = fi; await premi(page, s.av); fermo = 0; await sleep(900); continue; }
    }
    if (++fermo > 12 && s.av) { ultima = null; fermo = 0; }/* stessa schermata dopo il tocco: si ritenta */
    await sleep(400);
  }
  return { passi, arrivo: null };
}

async function settimana(page, W, tipo) {
  await page.evaluate(({ w, t }) => { const C = window.__CPM_CAREER, p = C.snapshot(); const o = (p.calendar || []).find(m => m.week === w && !m.type);
    const md = { ...o, matchday: 996, played: false, result: null };
    if (t === 'national') { md.type = 'national'; md.opponentName = 'Francia'; md.opponentId = 'nat_francia'; }
    C.patch({ week: w, weekLived: false, nationsCupQueue: null, euroMondiale: null, calendar: [...(p.calendar || []).filter(m => m.week !== w), md] }); }, { w: W, t: tipo || null });
  for (let i = 0; i < 25; i++) { const ok = await page.evaluate((w) => { const C = window.__CPM_CAREER; return !!C.thisWeekMd() && C.snapshot().week === w; }, W).catch(() => false); if (ok) break; await sleep(200); }
}
const EM = () => ({ euroMondiale: { active: true, done: false, type: 'Mondiale', season: 2, phase: 'group', host: 'Germania', qualOpponents: ['Belgio', 'Croazia', 'Scozia'], qualMatchIdx: 0, qualPts: 0, qualDone: false,
  groupOpponents: ['Belgio', 'Croazia', 'Scozia'], groupMatchIdx: 0, groupPts: 0, groupResults: [], groupMatches: [], koResults: [] }, nationsCupQueue: null });
const NC = s => ({ nationalCaps: Math.max(2, s.nationalCaps | 0), nationsCupQueue: { active: true, opponents: ['Francia', 'Portogallo', 'Olanda'], matchIdx: 0, pts: 0, matches: [], done: false }, euroMondiale: null });
export const PERCORSI707 = [
  { tag: 'club', nome: 'club · finestra della settimana', tipo: 'prompt' },
  { tag: 'nazionale', nome: 'Nazionale amichevole · finestra della settimana', tipo: 'prompt', md: 'national' },
  { tag: 'coppa-nazioni', nome: 'Coppa delle Nazioni · lobby', tipo: 'lobby', patch: NC },
  { tag: 'mondiale', nome: 'Mondiale · lobby', tipo: 'lobby', patch: EM },
];

export async function apri707(P, init, foto) {
  const A = await apriCarriera166({ init, nome: 'Collaudo Avvio 707', reseed: 4707, vp: VP, dsf: foto ? 2 : 1 });
  const O = { tag: P.tag, nome: P.nome };
  try {
    if (!A.W) throw new Error('nessuna settimana con giornata di lega');
    const s0 = await A.page.evaluate(() => window.__CPM_CAREER.snapshot());
    if (P.tipo === 'prompt') {
      await settimana(A.page, A.W, P.md); await sleep(300);
      await A.page.evaluate(({ t }) => window.__CPM_CAREER.apriPartita('starter', t || undefined), { t: P.md || null }); await sleep(900);
    } else {
      await A.page.evaluate(({ w, p }) => window.__CPM_CAREER.patch({ week: w, weekLived: true, ...p }), { w: A.W, p: P.patch(s0) }); await sleep(600);
      await A.page.evaluate(() => { try { window.__CPM_CAREER.dismiss(); } catch (e) {} window.__CPM_CAREER.goTab('nazionale'); }); await sleep(1500);
    }
    Object.assign(O, await percorri707(A.page, P.tag, foto));
  } catch (e) { O.err = String(e.message).slice(0, 160); }
  O.errs = A.errs ? A.errs.slice(0, 3) : [];
  return { O, A };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const P of PERCORSI707) { if (SOLO && P.tag !== SOLO) continue;
    const { O, A } = await apri707(P, INIT, FOTO);
    await A.b.close().catch(() => {}); A.srv.close();
    const tocchi = (O.passi || []).filter(p => p.tasto).length;
    console.log(`${P.nome}: ${tocchi} tocchi fino a ${O.arrivo || 'NON ARRIVATO'}${O.err ? ' · ERRORE ' + O.err : ''}`);
    for (const p of O.passi || []) console.log(`   ${p.tasto ? '→ «' + p.tasto + '»' : '■ ' + p.arrivo}  [${p.firma}]${p.tasti ? ' tasti ' + J(p.tasti) : ''}`);
  }
}
