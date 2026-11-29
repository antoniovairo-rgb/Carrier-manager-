#!/usr/bin/env node
/* [giro 471 · PO-701, foto docs/collaudo-po/220-strumenti-collaudo.jpg: «Togli gli strumenti di collaudo in produzione»]
   GUARDIANO collaudo-471. Gira la pagina COME LA VEDE UN GIOCATORE: senza `?cpmtest=1`, telefono 390x844.
     A  carriera (salvataggio del PO, auto-ripresa): Home senza strumenti di collaudo · Opzioni senza la card 🐞;
     B  partita (provino, testata dal vivo): nessun tasto ⚠️ del taccuino;
     C  indirizzi di servizio: `?sit=1` non monta il banco delle situazioni, `?dev=1` non mostra «Revisione azioni»;
     D  gesto del PO: 7 tocchi su «Versione» in Opzioni → conferma → «Attiva»: la card 🐞 torna, e in partita torna il ⚠️;
        «Nascondi» li richiude.
   «Non giudicato» = rosso (ogni giudizio dichiara cosa ha guardato).
   Rosso: CPM_ROSSO=1 → window.__CPM_NO_G471 (tutto visibile come prima): A, B e C devono diventare rossi.
   CPM_FOTO=prima|dopo → foto in docs/collaudo-po/471-<prima|dopo>-*.png (deviceScaleFactor 2). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';

const ROSSO = process.env.CPM_ROSSO === '1';
const FOTO = process.env.CPM_FOTO || '';
const QUI = path.dirname(fileURLToPath(import.meta.url));
const DIRF = path.join(QUI, '..', '..', 'docs', 'collaudo-po');
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));
const W = 390, H = 844;
/* cio' che un giocatore non deve mai vedere: testo o titolo degli elementi visibili */
const SPIA = [
  { k: 'tasto ⚠️ del taccuino', sel: '[title^="Segna un\'azione sbagliata"]' },
  { k: 'card «Strumenti di collaudo»', re: /Strumenti di collaudo/ },
  { k: 'card «Appunti di collaudo»', re: /Appunti di collaudo/ },
  { k: '«Revisione azioni (sviluppo)»', re: /Revisione azioni \(sviluppo\)/ },
  { k: 'banco delle situazioni', re: /Situation Test|SIT TEST/i },
];
async function spie(page) {
  return page.evaluate(S => {
    const vis = el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05; };
    const out = [];
    for (const s of S) {
      if (s.sel) { if ([...document.querySelectorAll(s.sel)].some(vis)) out.push(s.k); continue; }
      const re = new RegExp(s.re.src, s.re.fl);
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n, hit = false;
      while ((n = w.nextNode())) if (re.test(n.nodeValue) && n.parentElement && vis(n.parentElement)) { hit = true; break; }
      if (hit) out.push(s.k);
    }
    return out;
  }, SPIA.map(s => s.re ? { k: s.k, re: { src: s.re.source, fl: s.re.flags } } : s));
}
async function contesto(browser, extraLS, rosso) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: FOTO ? 2 : 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(); await installCdnRoutes(page);
  const err = []; page.on('pageerror', e => err.push(String(e && e.message || e).slice(0, 160)));
  await page.addInitScript(([L, r]) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G471 = 1;
    if (sessionStorage.getItem('seme471')) return; sessionStorage.setItem('seme471', '1');
    for (const k of Object.keys(L)) { try { localStorage.setItem(k, L[k]); } catch (e) {} } }, [extraLS, rosso]);
  return { ctx, page, err };
}
const vai = async (page, port, q = '') => { await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html${q}`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1500); };
const foto = async (page, nome) => { if (!FOTO) return; fs.mkdirSync(DIRF, { recursive: true }); await page.screenshot({ path: path.join(DIRF, `471-${FOTO}-${nome}.png`) }); };
/* le finestre della carriera (patto col mister, eventi) si chiudono con la loro ultima scelta: il guardiano non giudica loro */
async function chiudiFinestre(page) {
  for (let i = 0; i < 8; i++) {
    const c = await page.evaluate(() => { const p = [...document.querySelectorAll('[data-cpm="pop224"]')].find(e => e.getBoundingClientRect().height > 0); if (!p) return false;
      const b = [...p.querySelectorAll('button')].filter(x => x.getBoundingClientRect().height > 0); if (!b.length) return false; b[b.length - 1].click(); return true; });
    if (!c) return; await sleep(900);
  }
}
async function apriOpzioni(page) {
  await chiudiFinestre(page);
  const b = page.locator('button[aria-label="Opzioni"]').first(); await b.waitFor({ state: 'visible', timeout: 30000 }); await b.click(); await sleep(900);
  return page.locator('text=⚙️ Opzioni').first().isVisible().catch(() => false);
}
async function inPartita(page, port) {
  await vai(page, port);
  const clickT = async (t) => { const l = page.getByText(t, { exact: false }).last(); await l.waitFor({ state: 'visible', timeout: 30000 }); await l.click(); await sleep(800); };
  await clickT('Nuova carriera');
  await page.evaluate(() => { const i = document.querySelector('input[type="text"],input:not([type])'); if (i) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(i, 'Collaudo'); i.dispatchEvent(new Event('input', { bubbles: true })); } });
  await clickT('INIZIA I PROVINI'); await clickT('Inizia il provino');
  /* scheda della giornata: si salta l'ingresso (se c'e'), altrimenti si gioca */
  await sleep(1500);
  for (const t of ['Salta formazioni e ingresso', 'GIOCA LA PARTITA']) { const l = page.getByText(t, { exact: false }).first(); if (await l.isVisible().catch(() => false)) { await l.click(); break; } }
  await sleep(1500);
  for (let i = 0; i < 4; i++) { const l = page.getByText(/^Salta/).first(); if (await l.isVisible().catch(() => false)) { await l.click().catch(() => {}); await sleep(1200); } }
  /* la testata e' dal vivo quando c'e' il minuto */
  await page.waitForFunction(() => { const m = document.querySelector('[data-cpm="minuto-v2"]'); return m && /\d+'/.test(m.textContent || ''); }, null, { timeout: 120000 });
  await sleep(1200);
}

const server = await startServer(); const port = server.address().port;
const browser = await launchBrowser();
const R = []; const giudica = (k, ok, det) => { R.push({ k, ok, det }); console.log(`${ok ? '✓' : '✗'} ${k} — ${det}`); };
const LSc = { ...save, 'cpm-intro-seen': '1' }; delete LSc['cpm-match-resume'];
try {
  /* A — carriera: Home e Opzioni */
  { const { ctx, page, err } = await contesto(browser, LSc, ROSSO);
    await vai(page, port);
    await chiudiFinestre(page);
    const home = await page.locator('button[aria-label="Opzioni"]').first().isVisible().catch(() => false);
    await foto(page, 'home');
    const sH = await spie(page);
    giudica('A1 Home', home && sH.length === 0, home ? (sH.length ? 'visibili: ' + sH.join(', ') : 'nessuno strumento') : 'NON GIUDICATO: carriera non aperta');
    const op = await apriOpzioni(page);
    await page.evaluate(() => { const e = document.querySelector('[data-cpm="strumenti23"]') || document.querySelector('[data-cpm="versione234"]'); if (e) e.scrollIntoView({ block: 'start' }); }); await sleep(500);
    await foto(page, 'impostazioni');
    const sO = await spie(page);
    giudica('A2 Opzioni', op && sO.length === 0, op ? (sO.length ? 'visibili: ' + sO.join(', ') : 'nessuno strumento') : 'NON GIUDICATO: Opzioni non aperte');
    if (err.length) giudica('A errori', false, err.join(' | '));
    /* D — gesto (solo nel verde: col rosso tutto e' gia' visibile) */
    if (!ROSSO && op) {
      const v = page.locator('[data-cpm="versione234"]'); await v.scrollIntoViewIfNeeded();
      for (let i = 0; i < 6; i++) { await v.click(); await sleep(120); }
      const presto = await page.locator('[data-cpm="collaudo471-chiedi"]').isVisible().catch(() => false);
      await v.click(); await sleep(600);
      const chiede = await page.locator('[data-cpm="collaudo471-chiedi"]').isVisible().catch(() => false);
      await foto(page, 'gesto-conferma');
      giudica('D1 conferma dopo 7 tocchi (non prima)', chiede && !presto, `6 tocchi → ${presto ? 'conferma' : 'niente'} · 7 tocchi → ${chiede ? 'conferma' : 'niente'}`);
      if (chiede) { await page.getByRole('button', { name: 'Attiva' }).click(); await sleep(900); }
      await page.evaluate(() => { const e = document.querySelector('[data-cpm="strumenti23"]'); if (e) e.scrollIntoView({ block: 'start' }); }); await sleep(500);
      const sD = await spie(page); const on = await page.locator('[data-cpm="collaudo471-on"]').isVisible().catch(() => false);
      await foto(page, 'gesto-sbloccati');
      giudica('D2 card 🐞 tornata', sD.includes('card «Strumenti di collaudo»') && on, `visibili: ${sD.join(', ') || 'niente'} · riga «sbloccati» ${on ? 'si' : 'no'}`);
      const ls = await page.evaluate(() => localStorage.getItem('cpm-collaudo471'));
      giudica('D3 preferenza sul dispositivo', ls === '1', `cpm-collaudo471=${ls}`);
      /* «Nascondi» li richiude */
      await vai(page, port); await apriOpzioni(page);
      const n = page.getByRole('button', { name: 'Nascondi' }); const hasN = await n.isVisible().catch(() => false);
      if (hasN) { await n.click(); await sleep(700); }
      const sN = await spie(page); const ls2 = await page.evaluate(() => localStorage.getItem('cpm-collaudo471'));
      giudica('D5 «Nascondi» li richiude', hasN && sN.length === 0 && ls2 === '0', `tasto ${hasN ? 'si' : 'no'} · visibili dopo: ${sN.join(', ') || 'niente'} · preferenza ${ls2}`);
    }
    await ctx.close(); }
  /* B — partita dal vivo (pagina pulita, niente salvataggi) */
  { const { ctx, page, err } = await contesto(browser, { 'cpm-intro-seen': '1' }, ROSSO);
    let ok = true; try { await inPartita(page, port); } catch (e) { ok = false; }
    await foto(page, 'partita');
    const s = await spie(page);
    giudica('B testata della partita', ok && s.length === 0, ok ? (s.length ? 'visibili: ' + s.join(', ') : 'nessuno strumento') : 'NON GIUDICATO: partita non aperta');
    if (err.length) giudica('B errori', false, err.join(' | '));
    await ctx.close(); }
  /* D4 — partita con la preferenza lasciata dal gesto (D3): il ⚠️ torna */
  if (!ROSSO) { const { ctx, page } = await contesto(browser, { 'cpm-intro-seen': '1', 'cpm-collaudo471': '1' }, false);
    let ok = true; try { await inPartita(page, port); } catch (e) { ok = false; }
    const sP = await spie(page); await foto(page, 'gesto-partita');
    giudica('D4 ⚠️ in partita dopo il gesto', ok && sP.includes('tasto ⚠️ del taccuino'), ok ? `visibili: ${sP.join(', ') || 'niente'}` : 'NON GIUDICATO: partita non aperta');
    await ctx.close(); }
  /* C — indirizzi di servizio */
  { const { ctx, page } = await contesto(browser, { 'cpm-intro-seen': '1' }, ROSSO);
    await vai(page, port, '?sit=1'); await sleep(1500);
    const sit = await page.evaluate(() => typeof window.__CPM_FORCE_SIT === 'function' || !!document.querySelector('[data-cpm="minuto-v2"]'));
    const home = await page.getByText('Nuova carriera', { exact: false }).first().isVisible().catch(() => false);
    giudica('C1 ?sit=1', !sit && home, `banco ${sit ? 'MONTATO' : 'non montato'} · menu ${home ? 'si' : 'no'}`);
    await vai(page, port, '?dev=1');
    const s = await spie(page); const home2 = await page.getByText('Nuova carriera', { exact: false }).first().isVisible().catch(() => false);
    giudica('C2 ?dev=1', home2 && s.length === 0, home2 ? (s.length ? 'visibili: ' + s.join(', ') : 'nessuno strumento') : 'NON GIUDICATO: menu non aperto');
    await ctx.close(); }
} finally { await browser.close(); server.close(); }

const rossi = R.filter(r => !r.ok);
console.log(`\ncollaudo-471 ${ROSSO ? '[ROSSO __CPM_NO_G471]' : '[verde]'}: ${R.length - rossi.length}/${R.length} giudizi verdi`);
if (ROSSO) {
  const attesi = ['A2 Opzioni', 'B testata della partita', 'C1 ?sit=1', 'C2 ?dev=1'];
  const manca = attesi.filter(k => !rossi.some(r => r.k === k && !/NON GIUDICATO/.test(r.det)));/* il rosso deve VEDERE gli strumenti, non fallire per cieco */
  console.log(manca.length ? `✗ il rosso NON riproduce: ${manca.join(', ')}` : '✓ il rosso riproduce tutto (Opzioni, testata, ?sit, ?dev)');
  process.exit(manca.length ? 1 : 0);
}
process.exit(rossi.length ? 1 : 0);
