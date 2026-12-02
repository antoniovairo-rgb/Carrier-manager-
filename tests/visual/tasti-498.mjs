#!/usr/bin/env node
/* [giro 498 · PO-717 «Campo 2D ed il salta al ... Si accavallano», foto docs/collaudo-po/221-campo2d-salta.webp] GUARDIANO dei tasti
   dell'angolo in basso a destra della partita — `npm run tasti-498`.
   Su una partita vera del provino (corpi spenti: si giudica la geometria del DOM) mette il protagonista in panchina d'attesa
   (A DISPOSIZIONE, RISCALDAMENTO) e poi sostituito, in modo «campo 2D» e in modo «salienti» («Si va al prossimo momento»), forza una
   scena (fasi hl_*) e una premiazione; in ogni stato misura i rettangoli di OGNI tasto «Salta» (data-cpm="salta") e del tasto
   Campo 2D/Salienti (data-cpm="salienti476"). Verde, per ogni vista (telefono 412x915 e 390x844, tablet 1024x768, PC 1280x800):
     A  intersezione dei due rettangoli = 0 in ogni campione in cui ci sono entrambi;
     B  elementFromPoint al centro di ciascuno restituisce lui (nessuno dei due copre l'altro, nulla li copre);
     C  entrambi dentro lo schermo e dentro il loro contenitore;
     E  il tasto dei salienti non copre la colonna delle voci (cronaca, panchina: data-cpm="voci");
     D  ogni stato di panchina ha almeno un campione coi due tasti presenti (altrimenti «non giudicato» = ROSSO).
   ROSSO window.__CPM_NO_G498 (telefono 412): torna la disposizione di prima e A deve cadere. Uscita 0 solo se verde E rosso tornano.
   CPM_FOTO=prima|dopo scrive docs/collaudo-po/498-<prima|dopo>-<vista>-<stato>.png (deviceScaleFactor 2; nome di prova «Collaudo»).
   CPM_SOLO=verde|rosso per un braccio solo. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer, launchBrowser, installCdnRoutes, sleep, clickByText } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const QUI = path.dirname(fileURLToPath(import.meta.url));
const DIRF = path.join(QUI, '..', '..', 'docs', 'collaudo-po');
const FOTO = process.env.CPM_FOTO || '';
const SOLO = process.env.CPM_SOLO || '';
const VISTE = [
  { k: 'tel412', w: 412, h: 915, mobile: true, touch: true },
  { k: 'tel390', w: 390, h: 844, mobile: true, touch: true },
  { k: 'tablet', w: 1024, h: 768, mobile: true, touch: true },
  { k: 'pc', w: 1280, h: 800, mobile: false, touch: false },
];
const log = s => console.log(s);

function misuraDom() {
  const f = window.__CPM_PHASE ? window.__CPM_PHASE() : null;
  const vis = e => { const q = e.getBoundingClientRect(); const c = getComputedStyle(e); return q.width > 0 && q.height > 0 && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05; };
  const R = e => { const q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom }; };
  /* centro: 'si' = il tasto stesso · 'altro' = l'altro dei due tasti (difetto) · 'velo' = un dialogo/velo della partita sopra entrambi
     (es. la scelta del mister «Ancora pari al 50'»): quel campione non giudica B e si conta a parte */
  const tasti = [...document.querySelectorAll('[data-cpm="salienti476"],[data-cpm="salta"]')];
  const mio = (e, q) => { const x = (q.l + q.r) / 2, y = (q.t + q.b) / 2; const h = document.elementFromPoint(x, y);
    if (h && (h === e || e.contains(h))) return 'si'; if (h && tasti.some(t => t !== e && (t === h || t.contains(h)))) return 'altro'; return 'velo'; };
  const dentro = (e, q) => { const p = e.offsetParent ? e.offsetParent.getBoundingClientRect() : null;
    const sch = q.l >= -0.5 && q.t >= -0.5 && q.r <= innerWidth + 0.5 && q.b <= innerHeight + 0.5;
    const cont = !p || (q.l >= p.left - 0.5 && q.t >= p.top - 0.5 && q.r <= p.right + 0.5 && q.b <= p.bottom + 0.5);
    return sch && cont; };
  const s = document.querySelector('[data-cpm="salienti476"]');
  const salte = [...document.querySelectorAll('[data-cpm="salta"]')].filter(vis);
  const out = { f, min: (() => { try { return window.__CPM_CLOCK() | 0; } catch (e) { return null; } })(), bm: window.__CPM_BENCH_MIN || null/* [giro 513] minuto e minuto d'ingresso: il motivo di uno stato senza tasti */, velo: !!document.querySelector('[data-cpm="solo-166-velo"]'), modo: s ? s.getAttribute('data-modo') : null, coppie: [] };
  if (s && vis(s)) { const qs = R(s); out.sal = { ...qs, centro: mio(s, qs), dentro: dentro(s, qs) }; }
  out.salte = salte.map(e => { const q = R(e); return { ...q, testo: (e.textContent || '').trim().slice(0, 30), centro: mio(e, q), dentro: dentro(e, q) }; });
  /* E: il tasto dei salienti, rialzato sopra il Salta, non finisce sopra la colonna delle voci (cronaca, panchina) */
  if (out.sal) out.voci = [...document.querySelectorAll('[data-cpm="voci"] > *')].filter(vis).map(e => { const q = R(e);
    const w = Math.max(0, Math.min(out.sal.r, q.r) - Math.max(out.sal.l, q.l)), h = Math.max(0, Math.min(out.sal.b, q.b) - Math.max(out.sal.t, q.t)); return Math.round(w * h); }).reduce((a, b) => Math.max(a, b), 0);
  if (out.sal) for (const q of out.salte) {
    const w = Math.max(0, Math.min(out.sal.r, q.r) - Math.max(out.sal.l, q.l)), h = Math.max(0, Math.min(out.sal.b, q.b) - Math.max(out.sal.t, q.t));
    out.coppie.push({ salta: q.testo, inter: Math.round(w * h) });
  }
  return out;
}

async function vista(browser, port, v, o) {
  const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: o.foto ? 2 : 1, isMobile: !!v.mobile, hasTouch: !!v.touch });
  const page = await ctx.newPage(); await installCdnRoutes(page);
  const errs = []; page.on('pageerror', e => errs.push(String(e && e.message || e).slice(0, 160)));
  await page.addInitScript(([r]) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G498 = 1; window.__CPM_BENCH_MIN = 99;
    /* [giro 513] nei salienti col protagonista fuori la cronaca veloce corre al fischio a velocita' di CPU (runner: partita finita prima
       degli stati di riscaldamento e sostituzione, D «non giudicato»): si giudica la geometria, quindi il minuto sta fermo (src/15) */
    window.__CPM_LOTTO513 = 0;
    for (const [k, x] of Object.entries({ 'cpm-devtools': '0', 'cpm-match-speed': '1', 'cpm-intro-seen': '1' })) { try { localStorage.setItem(k, x); } catch (e) {} } }, [!!o.rosso]);
  const S = { err: null, stati: {} };
  const campiona = async (nome, ms = 2200) => {
    const L = S.stati[nome] = S.stati[nome] || []; const t0 = Date.now(); let fatto = false;
    /* finestra minima ms; se nessun campione ha i due centri liberi (dialogo della partita aperto) si allunga fino a 9 s e il dialogo
       si chiude con la sua ultima scelta, come farebbe il giocatore */
    const pulito = m => m.sal && m.salte.length && m.sal.centro === 'si' && m.salte.every(q => q.centro === 'si');
    while (Date.now() - t0 < ms || (Date.now() - t0 < 9000 && L.length && !L.some(pulito) && L[L.length - 1].sal && L[L.length - 1].sal.centro === 'velo')) { const m = await page.evaluate(misuraDom); L.push(m);
      if (m.sal && m.sal.centro === 'velo' && Date.now() - t0 > 1200) await page.evaluate(() => { const b = [...document.querySelectorAll('button')].filter(x => /Premio:/.test(x.textContent || '')).pop(); if (b) b.click(); });
      const buona = q => q.sal && q.salte.length && q.sal.centro !== 'velo';
      if (o.foto && !fatto && buona(m)) { const buf = await page.screenshot(); const m2 = await page.evaluate(misuraDom);
        /* la foto vale solo se la misura prima e dopo lo scatto e' la stessa scena: i salienti possono saltare alla vista 3D in mezzo */
        if (buona(m2)) { fatto = true; fs.mkdirSync(DIRF, { recursive: true }); fs.writeFileSync(path.join(DIRF, `498-${o.foto}-${v.k}-${nome}.png`), buf); } }
      await sleep(250); }
  };
  const modo = () => page.evaluate(() => { const b = document.querySelector('[data-cpm="salienti476"]'); return b ? b.getAttribute('data-modo') : null; });
  const metti = async (m) => { for (let i = 0; i < 3 && (await modo()) !== m; i++) { await page.evaluate(() => { const b = document.querySelector('[data-cpm="salienti476"]'); if (b) b.click(); }); await sleep(400); } };
  const aspettaGioco = () => page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 60000 }).catch(() => {});
  try {
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
    await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
    if (!await clickByText(page, 'Nuova carriera')) throw new Error('«Nuova carriera» non trovato');
    await sleep(700);
    await page.evaluate(() => { const i = document.querySelector('input[type="text"],input:not([type])'); if (i) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(i, 'Collaudo'); i.dispatchEvent(new Event('input', { bubbles: true })); } });
    await sleep(300);
    if (!await clickByText(page, 'INIZIA I PROVINI')) throw new Error('«INIZIA I PROVINI» non trovato');
    await sleep(500);
    if (!await clickByText(page, 'Inizia il provino')) throw new Error('«Inizia il provino» non trovato');
    await sleep(1500);
    for (const t of ['Salta formazioni e ingresso', 'GIOCA LA PARTITA']) { const l = page.getByText(t, { exact: false }).first(); if (await l.isVisible().catch(() => false)) { await l.click(); break; } }
    await sleep(1500);
    for (let i = 0; i < 4; i++) { const l = page.getByText(/^Salta/).first(); if (await l.isVisible().catch(() => false)) { await l.click().catch(() => {}); await sleep(1200); } }
    await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing' && document.querySelector('[data-cpm="campo2d"]'), null, { timeout: 120000 });
    await sleep(1000);
    /* 1) panchina d'attesa, campo 2D e salienti */
    await page.evaluate(() => window.__CPM_FORCE_BENCH(false)); await sleep(700);
    await metti('2d'); await aspettaGioco(); await campiona('panchina-2d');
    await metti('salienti'); await aspettaGioco(); await campiona('panchina-salienti');
    /* 2) riscaldamento */
    await page.evaluate(() => window.__CPM_FORCE_BENCH(true)); await sleep(500); await aspettaGioco(); await campiona('riscaldamento-salienti');
    await metti('2d'); await aspettaGioco(); await campiona('riscaldamento-2d');
    /* 3) sostituito */
    await page.evaluate(() => window.__CPM_FORCE_SUBOFF()); await sleep(700); await aspettaGioco(); await campiona('sostituito-2d');
    await metti('salienti'); await aspettaGioco(); await campiona('sostituito-salienti');
    /* 4) una scena (hl_*) mentre si e' fuori: il Salta della panchina non c'e', il tasto dei salienti sta in alto */
    await page.evaluate(() => { try { window.__CPM_FORCE_SIT(3); } catch (e) {} });
    await page.waitForFunction(() => /^hl_/.test(window.__CPM_PHASE && window.__CPM_PHASE() || ''), null, { timeout: 20000 }).catch(() => {});
    await sleep(800); await campiona('scena', 1500);
    /* 5) premiazione: il suo Salta da solo */
    await page.evaluate(() => { try { window.__CPM_FORCE_CEREMONY({}); } catch (e) {} }); await sleep(1500); await campiona('premiazione', 1200);
  } catch (e) { S.err = String(e && e.message || e).slice(0, 200); }
  S.errs = errs; await ctx.close(); return S;
}

const OBBLIGATORI = ['panchina-2d', 'panchina-salienti', 'riscaldamento-2d', 'riscaldamento-salienti', 'sostituito-2d', 'sostituito-salienti'];
function giudica(r, o_rosso = false) {
  const ko = { A: [], B: [], C: [], D: [], E: [], NG: [] }; let interMax = 0; const righe = [];
  for (const [v, S] of Object.entries(r)) {
    if (S.err) ko.NG.push(`${v}: ${S.err}`);
    if (S.errs && S.errs.length) ko.NG.push(`${v} errori di pagina: ${S.errs.join(' | ')}`);
    for (const [st, L] of Object.entries(S.stati)) {
      const entrambi = L.filter(m => m.sal && m.salte.length);
      const im = Math.max(0, ...L.flatMap(m => m.coppie.map(c => c.inter))); interMax = Math.max(interMax, im);
      righe.push(`  [${v}] ${st}: ${L.length} campioni, ${entrambi.length} coi due tasti, fasi ${[...new Set(L.map(m => m.f))].join('/')}, minuti ${L.length ? Math.min(...L.map(m => m.min)) + '-' + Math.max(...L.map(m => m.min)) : '-'} (ingresso ${[...new Set(L.map(m => m.bm))].join('/')}), intersezione max ${im} px²`);
      if (im > 0) ko.A.push(`${v} ${st}: intersezione ${im} px²`);
      const iv = Math.max(0, ...L.map(m => m.voci || 0)); if (iv > 0 && !o_rosso) ko.E.push(`${v} ${st}: tasto salienti sopra la colonna delle voci (${iv} px²)`);
      for (const m of L) {
        if (m.sal && m.sal.centro === 'altro') { ko.B.push(`${v} ${st} (${m.f}): centro del tasto salienti coperto dal Salta`); break; }
      }
      for (const m of L) { const bad = m.salte.find(q => q.centro === 'altro'); if (bad) { ko.B.push(`${v} ${st} (${m.f}): centro di «${bad.testo}» coperto dal tasto salienti`); break; } }
      const puliti = entrambi.filter(m => m.sal.centro === 'si' && m.salte.every(q => q.centro === 'si'));
      const cen = m => [m.sal.centro, ...m.salte.map(q => q.centro)];
      if (entrambi.length) righe[righe.length - 1] += `, ${puliti.length} coi due centri liberi, ${entrambi.filter(m => cen(m).includes('altro')).length} con un centro coperto dall'altro tasto, ${entrambi.filter(m => !cen(m).includes('altro') && cen(m).includes('velo')).length} sotto un dialogo`;
      for (const m of L) { if ((m.sal && !m.sal.dentro) || m.salte.some(q => !q.dentro)) { ko.C.push(`${v} ${st} (${m.f}): tasto fuori schermo/contenitore`); break; } }
      if (OBBLIGATORI.includes(st) && !entrambi.length) ko.D.push(`${v} ${st}: mai i due tasti insieme (non giudicato)`);
      else if (OBBLIGATORI.includes(st) && !puliti.length && !o_rosso) ko.D.push(`${v} ${st}: mai i due centri liberi (sempre sotto un dialogo: non giudicato)`);
    }
    for (const st of OBBLIGATORI) if (!S.stati[st]) ko.D.push(`${v} ${st}: stato non raggiunto`);
  }
  return { ko, interMax, righe };
}
const conta = ko => Object.values(ko).reduce((s, a) => s + a.length, 0);

async function braccio(o, viste) {
  const server = await startServer(); const port = server.address().port; const browser = await launchBrowser(); const out = {};
  try { for (const v of viste) { console.error(`· ${o.rosso ? 'rosso' : 'verde'} ${v.k} ${v.w}x${v.h}`); out[v.k] = await vista(browser, port, v, o); } }
  finally { await browser.close(); server.close(); }
  return out;
}

let esito = 0;
if (SOLO !== 'rosso') {
  log('VERDE — quattro viste');
  const r = await braccio({ foto: FOTO }, VISTE); const g = giudica(r);
  g.righe.forEach(x => log(x));
  for (const [k, a] of Object.entries(g.ko)) for (const x of a) log(`  ✗ ${k}: ${x}`);
  const n = conta(g.ko); log(n ? `VERDE: ✗ ${n} difetti` : 'VERDE: ✓ nessuna sovrapposizione, centri cliccabili, tutti gli stati giudicati'); if (n) esito = 1;
}
if (SOLO !== 'verde') {
  log('ROSSO __CPM_NO_G498 — telefono 412');
  const r = await braccio({ rosso: true, foto: FOTO === 'prima' ? 'prima' : '' }, VISTE.filter(v => v.k === 'tel412' || FOTO === 'prima')); const g = giudica(r, true);
  g.righe.forEach(x => log(x));
  const cade = g.ko.A.length > 0 && g.interMax > 0;
  log(cade ? `ROSSO: ✓ cade come atteso (intersezione max ${g.interMax} px², ${g.ko.A.length} stati)` : `ROSSO: ✗ non cade (intersezione max ${g.interMax})`);
  if (!cade) esito = 1;
}
log(esito ? 'tasti-498: ✗ ROSSO' : 'tasti-498: ✓ VERDE (verde e rosso tornano)');
process.exit(esito);
