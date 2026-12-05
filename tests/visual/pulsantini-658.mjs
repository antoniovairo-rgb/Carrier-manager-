#!/usr/bin/env node
/* [giro 658 · PO-847 «I pulsantini sopra non sono allineati al centro»] GUARDIANO pulsantini-658.
   Telefono 412×915 (touch). Partita vera dal provino, in gioco fluido, in due modi: «solo salienti» (__CPM_SOLO166, la velocita'
   sparisce: e' il caso dello screenshot del PO) e partita intera (pausa + velocita' a sinistra). Misura sul DOM della barra:
     H  centro orizzontale del punteggio, della riga del minuto e dell'etichetta di competizione contro l'asse della colonna centrale,
        e del gruppo dei tasti visibili quando sono tanti a sinistra quanti a destra (pausa · punteggio · audio): |dx| <= 1 px;
     V  centro verticale di ogni tasto contro il punteggio: |dy| <= 1 px.
   «Non giudicato» (barra o tasti non trovati, errore di pagina) = ROSSO.
   Rosso: window.__CPM_NO_G658 (gruppi di larghezza diversa): in «solo salienti» H deve tornare rosso (~22 px).
   Uscita 0 solo se verde E rosso tornano. CPM_SOLO=verde|rosso per un braccio solo. CPM_FOTO=prima|dopo scrive le foto (dsf 2)
   in /mnt/project-files/giro658/ (o CPM_FOTO_DIR). */
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, sleep, clickByText } from './lib/harness.mjs';

const SOLO = process.env.CPM_SOLO || '';
const FOTO = process.env.CPM_FOTO || '';
const DIRF = process.env.CPM_FOTO_DIR || '/mnt/project-files/giro658';
const log = s => console.log(s);

function misuraDom() {
  const root = document.querySelector('[data-cpm="barra"]'); if (!root) return { err: 'barra non trovata' };
  const vis = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  const ris = root.querySelector('[data-cpm="risultato-v2"]'), min = root.querySelector('[data-cpm="minuto-v2"]');
  if (!ris || !min) return { err: 'punteggio o minuto non trovati' };
  const rr = ris.getBoundingClientRect();
  const riga = min.parentElement.getBoundingClientRect();
  const comp = min.parentElement.nextElementSibling; const cr = comp ? comp.firstElementChild.getBoundingClientRect() : null;
  const centro = root.querySelector('[data-cpm="centro495"]').getBoundingClientRect();
  const btn = [...root.querySelectorAll('[data-cpm="comandi475"] button')].filter(vis);
  if (!btn.length) return { err: 'nessun tasto accanto al punteggio' };
  const tutti = [rr, ...btn.map(b => b.getBoundingClientRect())];
  const sx = Math.min(...tutti.map(r => r.left)), dx = Math.max(...tutti.map(r => r.right));
  const cx = r => r.left + r.width / 2, cy = r => r.top + r.height / 2;
  const asse = cx(centro);
  return {
    tasti: btn.map(b => ({ k: (b.getAttribute('aria-label') || '').slice(0, 22), x: +b.getBoundingClientRect().left.toFixed(1), dy: +(cy(b.getBoundingClientRect()) - cy(rr)).toFixed(1) })),
    asse: +asse.toFixed(1), schermo: innerWidth / 2,
    /* il gruppo dei tasti visibili si giudica solo se ha tanti tasti a sinistra quanti a destra del punteggio (in partita intera la
       velocita' sta a sinistra e la nota e' spenta: li' fa fede il punteggio al centro) */
    simmetrico: btn.filter(b => cx(b.getBoundingClientRect()) < cx(rr)).length === btn.filter(b => cx(b.getBoundingClientRect()) > cx(rr)).length,
    dPunteggio: +(cx(rr) - asse).toFixed(1), dGruppo: +((sx + dx) / 2 - asse).toFixed(1),
    dMinuto: +(cx(riga) - asse).toFixed(1), dComp: cr ? +(cx(cr) - asse).toFixed(1) : null,
  };
}

async function giro(browser, port, { rosso, solo }) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: FOTO ? 2 : 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(); await installCdnRoutes(page);
  const err = []; page.on('pageerror', e => err.push(String(e && e.message || e).slice(0, 160)));
  await page.addInitScript(([r, s]) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G658 = 1; if (s) window.__CPM_SOLO166 = 1;
    if (sessionStorage.getItem('seme658')) return; sessionStorage.setItem('seme658', '1');
    for (const [k, v] of [['cpm-devtools', '0'], ['cpm-match-speed', '1'], ['cpm-intro-seen', '1']]) { try { localStorage.setItem(k, v); } catch (e) {} } }, [!!rosso, !!solo]);
  const R = {};
  try {
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
    await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
    if (!await clickByText(page, 'Nuova carriera')) throw new Error('«Nuova carriera» non trovato');
    await sleep(700);
    await page.evaluate(() => { const i = document.querySelector('input[type="text"],input:not([type])'); if (i) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(i, 'Collaudo'); i.dispatchEvent(new Event('input', { bubbles: true })); } });
    if (!await clickByText(page, 'INIZIA I PROVINI')) throw new Error('«INIZIA I PROVINI» non trovato');
    await sleep(500);
    if (!await clickByText(page, 'Inizia il provino')) throw new Error('«Inizia il provino» non trovato');
    await sleep(1500);
    for (const t of ['Salta formazioni e ingresso', 'GIOCA LA PARTITA']) { const l = page.getByText(t, { exact: false }).first(); if (await l.isVisible().catch(() => false)) { await l.click(); break; } }
    await sleep(1500);
    for (let i = 0; i < 4; i++) { const l = page.getByText(/^Salta/).first(); if (await l.isVisible().catch(() => false)) { await l.click().catch(() => {}); await sleep(1200); } }
    await page.waitForFunction(() => { const m = document.querySelector('[data-cpm="minuto-v2"]'); return m && /\d+'/.test(m.textContent || '') && window.__CPM_PHASE && /^(playing|hl_)/.test(window.__CPM_PHASE()); }, null, { timeout: 120000 });
    await sleep(800);
    Object.assign(R, await page.evaluate(misuraDom));
    if (FOTO) { fs.mkdirSync(DIRF, { recursive: true }); const p = path.join(DIRF, `658-${FOTO}-${solo ? 'salienti' : 'intera'}.png`); await page.screenshot({ path: p, clip: { x: 0, y: 0, width: 412, height: 110 } }); R.foto = p; }
  } catch (e) { R.err = String(e && e.message || e).slice(0, 200); }
  R.errs = err; await ctx.close(); return R;
}

const fuori = R => {
  const ko = [];
  if (R.err) return ['non giudicato: ' + R.err];
  if (R.errs.length) ko.push('errori di pagina: ' + R.errs.join(' | '));
  for (const [k, v] of [['punteggio', R.dPunteggio], ...(R.simmetrico ? [['gruppo dei tasti', R.dGruppo]] : []), ['minuto', R.dMinuto], ['competizione', R.dComp]]) if (!(Math.abs(v) <= 1)) ko.push(`H ${k} a ${v} px dall'asse`);
  for (const t of R.tasti) if (!(Math.abs(t.dy) <= 1)) ko.push(`V «${t.k}» fuori riga di ${t.dy} px`);
  return ko;
};

const server = await startServer(); const port = server.address().port;
const browser = await launchBrowser();
let esito = true;
try {
  if (SOLO !== 'rosso') {
    for (const solo of [true, false]) {
      const R = await giro(browser, port, { rosso: false, solo });
      const ko = fuori(R); const tag = solo ? 'salienti' : 'intera';
      log(`[verde ${tag}] punteggio ${R.dPunteggio} · gruppo ${R.dGruppo} · minuto ${R.dMinuto} · comp ${R.dComp} · tasti ${(R.tasti || []).map(t => t.k.split(' ')[0] + ' dy' + t.dy).join(', ')}${R.foto ? ' · foto ' + R.foto : ''}`);
      for (const x of ko) log(`  ✗ verde ${tag}: ${x}`);
      esito = esito && !ko.length;
    }
  }
  if (SOLO !== 'verde') {
    const R = await giro(browser, port, { rosso: true, solo: true });
    const ko = fuori(R);
    log(`[rosso salienti] punteggio ${R.dPunteggio} · gruppo ${R.dGruppo} · minuto ${R.dMinuto}${R.foto ? ' · foto ' + R.foto : ''}`);
    const ng = ko.filter(x => /^non giudicato|errori/.test(x));
    const ok = !ng.length && ko.some(x => /^H (punteggio|gruppo)/.test(x));
    log(`${ok ? '✓' : '✗'} rosso (__CPM_NO_G658): ${ok ? 'riproduce lo scarto orizzontale' : 'NON riproduce il difetto ' + ko.join(' | ')}`);
    esito = esito && ok;
  }
} finally { await browser.close(); server.close(); }
log(esito ? 'PULSANTINI-658 VERDE' : 'PULSANTINI-658 ROSSO');
process.exit(esito ? 0 : 1);
