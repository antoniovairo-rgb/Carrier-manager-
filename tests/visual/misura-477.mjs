#!/usr/bin/env node
/* [giro 477 · PO-706 «nella partita 2D metti un pulsante per passare ai momenti salienti e viceversa!»] SONDA del pulsante
   data-cpm="salienti476" al telefono (390x844, dito) e al PC (1280x800, mouse), su una partita vera del provino (corpi spenti: si
   giudicano geometria e passaggio, la scena 3D la giudica passaggio-476).
   Per ogni vista: in gioco fluido 2D e in una scena (forzata) misura disegno, AREA DI TOCCO effettiva (elementFromPoint attorno al
   centro), contrasto, forma (raggio, fondo, carattere) confrontata col pulsante di pausa della testata (giro 475), sovrapposizioni
   del disegno con testata, punteggio, linguette Statistiche/Pagelle, colonna delle voci, pannello della giocata; poi TOCCA davvero
   (dito: touchscreen.tap · mouse: mouse.click al centro) 2D -> salienti -> 2D, e registra minuto e punteggio prima/dopo, velo e
   campo 2D. Esporta misura477({rosso, viste, foto}); da riga di comando stampa il JSON.
   CPM_FOTO=1 scrive docs/collaudo-po/477-<vista>-<stato>.png (telefono deviceScaleFactor 2). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer, launchBrowser, installCdnRoutes, sleep, clickByText } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const QUI = path.dirname(fileURLToPath(import.meta.url));
const DIRF = path.join(QUI, '..', '..', 'docs', 'collaudo-po');
export const VISTE = [{ k: 'tel', w: 390, h: 844, mobile: true }, { k: 'pc', w: 1280, h: 800, mobile: false }];

function misuraDom() {
  const b = document.querySelector('[data-cpm="salienti476"]');
  const rgb = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map(x => parseFloat(x)); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, c) => { const l1 = lum(a), l2 = lum(c); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const f = window.__CPM_PHASE ? window.__CPM_PHASE() : null;
  const clk = window.__CPM_CLOCK ? window.__CPM_CLOCK() : null; const s = window.__CPM_SCORE ? window.__CPM_SCORE() : null;
  const base = { f, min: clk, score: s ? [s.home | 0, s.away | 0] : null, velo: !!document.querySelector('[data-cpm="solo-166-velo"]'), campo: !!document.querySelector('[data-cpm="campo2d"]') };
  if (!b) return { ...base, assente: true };
  const r = b.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const mio = (x, y) => { const e = document.elementFromPoint(x, y); return !!(e && (e === b || b.contains(e))); };
  let L = 0, R = 0, U = 0, D = 0;
  for (let d = 0; d < 70; d++) { if (mio(cx - d, cy)) L = d; else break; }
  for (let d = 0; d < 70; d++) { if (mio(cx + d, cy)) R = d; else break; }
  for (let d = 0; d < 70; d++) { if (mio(cx, cy - d)) U = d; else break; }
  for (let d = 0; d < 70; d++) { if (mio(cx, cy + d)) D = d; else break; }
  const cs = getComputedStyle(b); const ink = rgb(cs.color), bg = rgb(cs.backgroundColor);
  const pz = document.querySelector('[data-cpm="pausa475"]'); const pcs = pz ? getComputedStyle(pz) : null;
  const vis = e => { const q = e.getBoundingClientRect(); const c = getComputedStyle(e); return q.width > 0 && q.height > 0 && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05; };
  /* cose che il disegno del pulsante non deve coprire */
  const prot = [];
  const add = (k, e) => { if (e && vis(e)) prot.push({ k, r: e.getBoundingClientRect() }); };
  add('barra', document.querySelector('[data-cpm="barra"]'));
  document.querySelectorAll('[data-cpm="voci"] > *').forEach(e => add('voci', e));
  /* linguette e pannello Statistiche/Pagelle del 2D, pannello della giocata nelle scene: si cercano per testo dei pulsanti */
  [...document.querySelectorAll('button')].filter(x => x !== b && !b.contains(x) && vis(x) && !x.closest('[data-cpm="barra"]')).forEach(x => add('tasto «' + (x.getAttribute('aria-label') || x.textContent || '').trim().slice(0, 22) + '»', x));
  const tocca = prot.filter(p => !(r.right <= p.r.left + 0.5 || r.left >= p.r.right - 0.5 || r.bottom <= p.r.top + 0.5 || r.top >= p.r.bottom - 0.5)).map(p => p.k);
  return { ...base, w: +r.width.toFixed(1), h: +r.height.toFixed(1), x: +r.left.toFixed(1), y: +r.top.toFixed(1), vw: innerWidth, vh: innerHeight,
    tw: L + R + 1, th: U + D + 1, cont: ink && bg ? +ratio(ink, bg).toFixed(2) : null, modo: b.getAttribute('data-modo'), pressed: b.getAttribute('aria-pressed'),
    aria: b.getAttribute('aria-label') || '', testo: (b.textContent || '').trim(), svg: !!b.querySelector('svg'),
    forma: { raggio: cs.borderTopLeftRadius, font: cs.fontFamily, fondo: cs.backgroundColor, bordo: cs.borderTopWidth + ' ' + cs.borderTopStyle, classe: b.className || '' },
    pausa: pcs ? { raggio: pcs.borderTopLeftRadius, font: pcs.fontFamily, fondo: pcs.backgroundColor, bordo: pcs.borderTopWidth + ' ' + pcs.borderTopStyle, classe: pz.className || '' } : null,
    tocca, g490: (() => { /* [giro 490] ingombro nella scena: area, fondo trasparente, bordo/puntino oro, contrasto nel caso peggiore, centro della scena */
      const c = b.offsetParent ? b.offsetParent.getBoundingClientRect() : null;
      const cen = c ? { left: c.left + c.width * 0.25, right: c.left + c.width * 0.75, top: c.top + c.height * 0.25, bottom: c.top + c.height * 0.75 } : null;
      const sopraCentro = cen ? !(r.right <= cen.left || r.left >= cen.right || r.bottom <= cen.top || r.top >= cen.bottom) : null;
      const comp = (f, sotto) => ({ r: f.r * f.a + sotto * (1 - f.a), g: f.g * f.a + sotto * (1 - f.a), b: f.b * f.a + sotto * (1 - f.a) });
      const contPeggio = ink && bg ? +Math.min(ratio(ink, comp(bg, 255)), ratio(ink, comp(bg, 0))).toFixed(2) : null;
      return { discreto: b.getAttribute('data-discreto490') === '1', area: Math.round(r.width * r.height), fondoA: bg ? bg.a : null, fondo: cs.backgroundColor,
        bordo: cs.borderTopWidth + ' ' + cs.borderTopStyle + ' ' + cs.borderTopColor, puntino: !!b.querySelector('[data-cpm="puntino490"]'),
        contPeggio, sopraCentro, contenitore: c ? [Math.round(c.width), Math.round(c.height)] : null };
    })() };
}

/* [giro 687 · PO-735] la scena si GIOCA come la gioca una persona, non si aspetta a orologio. MISURATO (treno 47459424024 e banco):
   la scena raggiunta col primo tocco e' un piazzato (niente barra di pressione) e in hl_move resta ferma finche' qualcuno non preme
   «Pronto»: l'attesa di 60 s finiva sempre in hl_move e C cadeva in ENTRAMBI i bracci (rosso deterministico, non instabile).
   Qui: hl_move -> tocco vero su «Scegli» (telefono) o «Pronto» (PC); hl_choose -> la prima giocata (__CPM_RESOLVE, lo stesso binario del tasto); poi si
   aspetta l'EVENTO «fase playing», con un tetto largo (120 s) pensato per il runner. Restituisce i passi fatti (diagnosi). */
/* [giro 687] dopo un tocco si aspetta l'EVENTO (data-modo cambiato e tasto rilasciato dallo strato tocco213), mai 250-300 ms fissi:
   sotto carico il tocco puo' arrivare dopo, e misurato col tasto ancora premuto (scale .96) l'area di tocco esce 43x44. */
const aspettaModo = (page, m) => page.waitForFunction(x => { const b = document.querySelector('[data-cpm="salienti476"]'); return !!b && b.getAttribute('data-modo') === x && !b.hasAttribute('data-premuto213'); }, m, { timeout: 15000 }).catch(() => {});
async function giocaScena(page) {
  const passi = []; const t0 = Date.now();
  while (Date.now() - t0 < 120000) {
    const f = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
    if (f === 'playing') { passi.push('playing'); break; }
    if (f === 'hl_move') { /* il tasto che una persona preme per passare alla scelta: «Scegli» (telefono, data-cpm="scegli") o «Pronto» (pannello PC) */
      const sc = page.locator('[data-cpm="scegli"]').first(); const pr = page.getByRole('button', { name: /Pronto/ }).first();
      if (await sc.isVisible().catch(() => false)) { await sc.click().catch(() => {}); passi.push('scegli'); }
      else if (await pr.isVisible().catch(() => false)) { await pr.click().catch(() => {}); passi.push('pronto'); } }
    else if (f === 'hl_choose') { const ok = await page.evaluate(() => { try { return !!(window.__CPM_RESOLVE && window.__CPM_RESOLVE(0)); } catch (e) { return false; } }).catch(() => false); if (ok) passi.push('giocata'); }
    await page.waitForFunction(f0 => (window.__CPM_PHASE && window.__CPM_PHASE()) !== f0, f, { timeout: 4000 }).catch(() => {});
  }
  return { passi: passi.slice(0, 12), ms: Date.now() - t0 };
}

async function tocca(page, v) {
  const r = await page.evaluate(() => { const b = document.querySelector('[data-cpm="salienti476"]'); if (!b) return null; const q = b.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; });
  if (!r) return false;
  if (v.mobile) await page.touchscreen.tap(r.x, r.y); else await page.mouse.click(r.x, r.y);
  return true;
}
const PREF = process.env.CPM_FOTO_PREFISSO || '477'; const FSOLO = process.env.CPM_FOTO_SOLO ? new RegExp(process.env.CPM_FOTO_SOLO) : null;
const scatta = async (page, foto, nome) => { if (!foto || (FSOLO && !FSOLO.test(nome))) return null; fs.mkdirSync(DIRF, { recursive: true }); const p = path.join(DIRF, `${PREF}-${nome}.png`); await page.screenshot({ path: p }); return p; };

async function vista(browser, port, v, o) {
  const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: o.foto ? 2 : 1, isMobile: !!v.mobile, hasTouch: !!v.mobile });
  const page = await ctx.newPage(); await installCdnRoutes(page);
  const errs = []; page.on('pageerror', e => errs.push(String(e && e.message || e).slice(0, 160)));
  await page.addInitScript(([r, n, q]) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G476 = 1; if (n) window.__CPM_NO_G477 = 1; if (q) window.__CPM_NO_G490 = 1;
    if (sessionStorage.getItem('seme477')) return; sessionStorage.setItem('seme477', '1');
    for (const [k, x] of Object.entries({ 'cpm-devtools': '0', 'cpm-match-speed': '1', 'cpm-intro-seen': '1' })) { try { localStorage.setItem(k, x); } catch (e) {} } }, [!!o.rosso476, !!o.rosso, !!o.rosso490]);
  const R = { err: null, passi: [] };
  const M = async (nome) => { const m = await page.evaluate(misuraDom); m.nome = nome; R.passi.push(m); if (o.foto && o.foto !== 'no') await scatta(page, true, `${v.k}-${nome}`); return m; };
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
    await sleep(1500);
    const a = await M('2d');
    if (!(await tocca(page, v))) { R.err = 'pulsante assente in gioco fluido'; }
    else {
      /* campionatore dentro la pagina per 2,5 s: il velo in gioco fluido o una scena raggiunta a lotti */
      await page.evaluate(() => { const S = window.__S477 = { veloPlaying: 0, playing: 0, hl: 0, minMax: -1 }; const t0 = performance.now();
        const iv = setInterval(() => { const f = window.__CPM_PHASE && window.__CPM_PHASE(); const m = window.__CPM_CLOCK ? window.__CPM_CLOCK() : -1; if (m > S.minMax) S.minMax = m;
          if (f === 'playing') { S.playing++; if (document.querySelector('[data-cpm="solo-166-velo"]')) S.veloPlaying++; } else if (/^hl_/.test(f || '')) S.hl++;
          if (performance.now() - t0 > 2500) clearInterval(iv); }, 20); });
      await aspettaModo(page, 'salienti'); const b = await M('salienti'); b.primaDelTocco = { min: a.min, score: a.score };
      await sleep(2400); R.dopoTocco = await page.evaluate(() => window.__S477);
      /* i salienti corrono a lotti: aspetta che il minuto vada avanti di qualche passo, restando nel gioco fluido o arrivando a una scena */
      await page.waitForFunction(m0 => (window.__CPM_CLOCK && window.__CPM_CLOCK() >= m0 + 4) || /^hl_/.test(window.__CPM_PHASE && window.__CPM_PHASE() || ''), a.min | 0, { timeout: 30000 }).catch(() => {});
      const fase = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE());
      if (fase === 'playing') { const c = await M('salienti-corre'); }
      else { await sleep(600); await M('salienti-scena'); }
      /* ritorno al 2D: dal gioco fluido; se si e' in scena, il tocco vale dopo la scena */
      if (await tocca(page, v)) {
        await aspettaModo(page, '2d'); const d = await M('ritorno');
        if (d.f !== 'playing') { if (process.env.CPM_NO_G687 === '1') { /* rosso del giro 687: la sonda di prima, attesa a orologio */ await page.waitForFunction(() => window.__CPM_PHASE && window.__CPM_PHASE() === 'playing', null, { timeout: 60000 }).catch(() => {}); } else R.giocata = await giocaScena(page); await sleep(900); await M('ritorno-dopo-scena'); }
        else { await sleep(2500); await M('ritorno-corre'); }
      } else R.err = 'pulsante assente per il ritorno';
      /* una scena forzata: il pulsante nelle scene */
      const ok = await page.evaluate(() => { try { window.__CPM_FORCE_SIT(3); return true; } catch (e) { return false; } });
      if (ok) { await page.waitForFunction(() => /^hl_/.test(window.__CPM_PHASE && window.__CPM_PHASE() || ''), null, { timeout: 20000 }).catch(() => {}); await sleep(1200); await M('scena');
        /* [giro 490] lo stato acceso dentro una scena: un tocco e si misura di nuovo */
        if (await tocca(page, v)) { await aspettaModo(page, 'salienti'); await M('scena-accesa'); } }
    }
    /* tastiera (solo PC): H due volte, il modo cambia e torna */
    if (!v.mobile) { const modo = () => page.evaluate(() => { const b = document.querySelector('[data-cpm="salienti476"]'); return b ? b.getAttribute('data-modo') : null; });
      const k0 = await modo(); await page.keyboard.press('h'); await sleep(300); const k1 = await modo(); await page.keyboard.press('h'); await sleep(300); const k2 = await modo();
      R.tastiera = { k0, k1, k2 }; }
    /* fuoco da tastiera: l'ultima interazione e' un tasto, poi il fuoco va al pulsante e si legge il contorno */
    await page.keyboard.press('Shift').catch(() => {});
    R.fuoco = await page.evaluate(() => { const b = document.querySelector('[data-cpm="salienti476"]'); if (!b) return null; b.focus(); const c = getComputedStyle(b); return { outline: c.outlineStyle + ' ' + c.outlineWidth + ' ' + c.outlineColor, focusVisible: b.matches(':focus-visible') }; }).catch(() => null);
  } catch (e) { R.err = String(e && e.message || e).slice(0, 200); }
  R.errs = errs; await ctx.close(); return R;
}

export async function misura477({ rosso = false, rosso476 = false, rosso490 = false, viste = VISTE, foto = '', log = () => {} } = {}) {
  const server = await startServer(); const port = server.address().port;
  const browser = await launchBrowser(); const out = {};
  try { for (const v of viste) { log(`${v.k} ${v.w}x${v.h}`); out[v.k] = await vista(browser, port, v, { rosso, rosso476, rosso490, foto }); } }
  finally { await browser.close(); server.close(); }
  return out;
}
if (process.argv[1] && process.argv[1].endsWith('misura-477.mjs')) {
  const r = await misura477({ rosso: process.env.CPM_ROSSO === '1', rosso490: process.env.CPM_ROSSO490 === '1', foto: process.env.CPM_FOTO || '', log: s => console.error('· ' + s) });
  console.log(JSON.stringify(r, null, 1));
}
