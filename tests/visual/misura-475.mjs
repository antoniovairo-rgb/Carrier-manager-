#!/usr/bin/env node
/* [giro 475 · PO-705 «migliora i pulsanti in testata»] SONDA: misura i pulsanti delle testate.
   Per ogni pulsante: disegno (w×h), AREA DI TOCCO EFFETTIVA (punti attorno al centro in cui elementFromPoint
   restituisce proprio quel pulsante: tiene conto di ::after e dei vicini che rubano il dito), contrasto
   dell'icona sul fondo (WCAG; un'emoji ha i suoi colori e si dichiara «emoji»), centro verticale rispetto al
   minuto, stile (fondo/bordo/raggio/misura). Sovrapposizioni: il disegno di un pulsante non tocca punteggio,
   nomi delle squadre e minuto; le aree di tocco di due pulsanti non si rubano il dito.
   Telefono 390×844 (touch, isMobile) e PC 1280×800 (mouse). Partita: gioco fluido · pausa (audio spento, 2×) ·
   highlight forzato. Carriera: Home e Stagione (testata con Salva/Opzioni).
   Esporta misura475({rosso, viste, foto}) per il guardiano; da riga di comando stampa il JSON.
   CPM_FOTO=prima|dopo scrive docs/collaudo-po/475-<prima|dopo>-*.png (telefono, deviceScaleFactor 2). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer, launchBrowser, installCdnRoutes, sleep, clickByText } from './lib/harness.mjs';

const QUI = path.dirname(fileURLToPath(import.meta.url));
const DIRF = path.join(QUI, '..', '..', 'docs', 'collaudo-po');
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-c177-s5w20.json', import.meta.url)));
export const VISTE = [{ k: 'tel', w: 390, h: 844, mobile: true }, { k: 'pc', w: 1280, h: 800, mobile: false }];

/* misura nel browser: radice = selettore della testata */
function misuraDom(sel) {
  const root = document.querySelector(sel); if (!root) return { err: 'testata non trovata: ' + sel };
  const vis = el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05; };
  const rgb = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map(x => parseFloat(x)); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const mix = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
  /* fondo effettivo: risale gli antenati componendo i fondi semitrasparenti; un gradiente/immagine = fondo del primo colore pieno sotto */
  const fondo = el => { const st = []; for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c && c.a > 0) { st.push(c); if (c.a >= 1) break; } } let b = { r: 0, g: 0, b: 0, a: 1 }; for (let i = st.length - 1; i >= 0; i--) b = mix(st[i], b); return b; };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const btns = [...root.querySelectorAll('button')].filter(vis);
  const cappa = el => (el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || '').trim().slice(0, 40);
  /* allineamento: i comandi si giudicano contro il punteggio (stessa riga), altrimenti contro il minuto */
  const rif = root.querySelector('[data-cpm="risultato-v2"]') || root.querySelector('[data-cpm="minuto-v2"]');
  const mr = rif && vis(rif) ? rif.getBoundingClientRect() : null;
  const protetti = [...root.querySelectorAll('[data-cpm="risultato-v2"],[data-cpm="minuto-v2"],[data-cpm="barra-nome-182"],[data-cpm="testata-nome106"]')].filter(vis).map(e => ({ k: e.getAttribute('data-cpm'), r: e.getBoundingClientRect() }));
  const out = btns.map(b => {
    const r = b.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const mio = (x, y) => { const e = document.elementFromPoint(x, y); return !!(e && (e === b || b.contains(e))); };
    let L = 0, R = 0, U = 0, D = 0;
    for (let d = 0; d < 60; d++) { if (mio(cx - d, cy)) L = d; else break; }
    for (let d = 0; d < 60; d++) { if (mio(cx + d, cy)) R = d; else break; }
    for (let d = 0; d < 60; d++) { if (mio(cx, cy - d)) U = d; else break; }
    for (let d = 0; d < 60; d++) { if (mio(cx, cy + d)) D = d; else break; }
    const chi = (x, y) => { const e = document.elementFromPoint(x, y); if (e && window.__CPM_DIAG475) { const rr = e.getBoundingClientRect(); const ov = []; for (let q = b; q; q = q.parentElement) { const c = getComputedStyle(q); if (c.overflow !== 'visible') { const qr = q.getBoundingClientRect(); ov.push(q.tagName + (q.getAttribute('data-cpm') || '') + ':' + c.overflow + '@' + Math.round(qr.top) + '-' + Math.round(qr.bottom)); } } return e.tagName + '@' + Math.round(rr.top) + '-' + Math.round(rr.bottom) + ' clip ' + ov.join(','); } return e ? (e.tagName + (e.getAttribute('data-cpm') ? '[' + e.getAttribute('data-cpm') + ']' : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : '')) : 'fuori pagina'; };
    const confini = { su: chi(cx, cy - U - 1), giu: chi(cx, cy + D + 1), sx: chi(cx - L - 1, cy), dx: chi(cx + R + 1, cy) };
    const cs = getComputedStyle(b); const ink = rgb(cs.color); const bg = fondo(b);
    const svg = b.querySelector('svg'); const testo = (b.textContent || '').trim();
    const emoji = !svg && /\p{Extended_Pictographic}/u.test(testo);
    const tocca = protetti.filter(p => !(r.right <= p.r.left + 0.5 || r.left >= p.r.right - 0.5 || r.bottom <= p.r.top + 0.5 || r.top >= p.r.bottom - 0.5)).map(p => p.k);
    return { k: cappa(b), w: +r.width.toFixed(1), h: +r.height.toFixed(1), x: +r.left.toFixed(1), y: +r.top.toFixed(1),
      tw: L + R + 1, th: U + D + 1, confini, cont: ink ? +ratio(mix(ink, bg), bg).toFixed(2) : null, emoji, icona: svg ? 'svg' : (emoji ? 'emoji' : 'testo'),
      dy: mr ? +((cy) - (mr.top + mr.height / 2)).toFixed(1) : null, aria: b.getAttribute('aria-label') || '', pressed: b.getAttribute('aria-pressed'), spento: b.getAttribute('aria-disabled') === 'true',
      stile: [cs.backgroundColor, cs.borderTopWidth + ' ' + cs.borderTopStyle, cs.borderTopLeftRadius, Math.round(r.width) + 'x' + Math.round(r.height)].join(' | '), tocca };
  });
  /* aree di tocco che si rubano il dito: il centro di ogni pulsante deve dare quel pulsante */
  const rubati = out.filter((o, i) => { if (o.spento) return false; const b = btns[i]; const r = b.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !(e && (e === b || b.contains(e))); }).map(o => o.k);
  /* nomi delle squadre: il testo entra nella sua casella (sub-pixel, come _ecc254) */
  const nomi = [...root.querySelectorAll('[data-cpm="barra-nome-182"],[data-cpm="testata-nome106"]')].filter(vis).map(el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); const pad = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0); const rg = document.createRange(); rg.selectNodeContents(el); const t = rg.getBoundingClientRect().width; return { t: (el.textContent || '').trim(), box: +(r.width - pad).toFixed(1), testo: +t.toFixed(1), fs: parseFloat(cs.fontSize), fuori: t > r.width - pad + 0.05 }; });
  /* stile = forma e misura (bordo, raggio, lato): il fondo cambia apposta con lo stato attivo */
  return { n: out.length, btn: out, rubati, nomi, stili: [...new Set(out.map(o => o.stile.split(' | ').slice(1, 4).join(' | ')))].length, rif: mr ? { y: mr.top, h: mr.height } : null };
}

async function contesto(browser, v, { rosso, ls, foto }) {
  const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: foto && v.k === 'tel' ? 2 : 1, isMobile: !!v.mobile, hasTouch: !!v.mobile });
  const page = await ctx.newPage(); await installCdnRoutes(page);
  const err = []; page.on('pageerror', e => err.push(String(e && e.message || e).slice(0, 160)));
  await page.addInitScript(([L, r, dg]) => { window.__CPM_GLB = false; if (r) window.__CPM_NO_G475 = 1; if (dg) window.__CPM_DIAG475 = 1;
    if (sessionStorage.getItem('seme475')) return; sessionStorage.setItem('seme475', '1');
    for (const k of Object.keys(L)) { try { localStorage.setItem(k, L[k]); } catch (e) {} } }, [ls || {}, !!rosso, !!process.env.CPM_DIAG475]);
  return { ctx, page, err };
}
const scatta = async (page, foto, nome) => { if (!foto) return null; fs.mkdirSync(DIRF, { recursive: true }); const p = path.join(DIRF, `475-${foto}-${nome}.png`); await page.screenshot({ path: p }); return p; };
const tasto = (page, re) => page.evaluate(src => { const re = new RegExp(src, 'i'); const b = [...document.querySelectorAll('[data-cpm="barra"] button')].find(x => re.test((x.getAttribute('aria-label') || '') + ' ' + (x.getAttribute('title') || ''))); if (!b) return false; b.click(); return true; }, re.source);

async function partita(browser, port, v, o) {
  const { ctx, page, err } = await contesto(browser, v, { ...o, ls: { 'cpm-devtools': '0', 'cpm-match-speed': '1', 'cpm-intro-seen': '1' } });
  const R = { err: null };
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
    await page.waitForFunction(() => { const m = document.querySelector('[data-cpm="minuto-v2"]'); return m && /\d+'/.test(m.textContent || '') && window.__CPM_PHASE && window.__CPM_PHASE() === 'playing'; }, null, { timeout: 120000 });
    await sleep(800);
    R.fluido = await page.evaluate(misuraDom, '[data-cpm="barra"]');
    R.fotoFluido = await scatta(page, o.foto && v.k === 'tel' ? o.foto : null, 'partita');
    /* pausa + audio spento + 2×: la velocita' si cambia PRIMA della pausa (pausa-417 la spegne in pausa) */
    for (let i = 0; i < 3; i++) { const s = await page.evaluate(() => localStorage.getItem('cpm-match-speed')); if (s === '2') break; await tasto(page, /Velocit/); await sleep(250); }
    await page.evaluate(() => { try { if (!AudioMgr.getCfg().mute) AudioMgr.toggleMute(); } catch (e) {} });
    await tasto(page, /Pausa|Riprendi/); await sleep(900);
    R.muto = await page.evaluate(() => { try { return !!AudioMgr.getCfg().mute; } catch (e) { return null; } });
    R.velocita = await page.evaluate(() => localStorage.getItem('cpm-match-speed'));
    R.pausa = await page.evaluate(misuraDom, '[data-cpm="barra"]');
    R.fotoPausa = await scatta(page, o.foto && v.k === 'tel' ? o.foto : null, 'pausa');
    await tasto(page, /Pausa|Riprendi/); await sleep(500);
    /* highlight: una scena forzata, la testata resta quella della partita */
    const ok = await page.evaluate(() => { try { window.__CPM_FORCE_SIT(3); return true; } catch (e) { return false; } });
    if (ok) { await page.waitForFunction(() => /^hl_/.test(window.__CPM_PHASE && window.__CPM_PHASE() || ''), null, { timeout: 20000 }).catch(() => {}); await sleep(900); }
    R.fase = await page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE());
    R.hl = /^hl_/.test(R.fase || '') ? await page.evaluate(misuraDom, '[data-cpm="barra"]') : { err: 'highlight non raggiunto (' + R.fase + ')' };
    R.fotoHl = /^hl_/.test(R.fase || '') ? await scatta(page, o.foto && v.k === 'tel' ? o.foto : null, 'highlight') : null;
  } catch (e) { R.err = String(e && e.message || e).slice(0, 200); }
  R.errs = err; await ctx.close(); return R;
}

async function carriera(browser, port, v, o) {
  const LSc = { ...save, 'cpm-intro-seen': '1' }; delete LSc['cpm-match-resume'];
  const { ctx, page, err } = await contesto(browser, v, { ...o, ls: LSc });
  const R = { err: null };
  try {
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html`, { waitUntil: 'load', timeout: 90000 });
    await page.waitForFunction(() => !!document.querySelector('[data-cpm="testata-v2"]'), null, { timeout: 90000 }); await sleep(1500);
    for (let i = 0; i < 8; i++) { const c = await page.evaluate(() => { const p = [...document.querySelectorAll('[data-cpm="pop224"]')].find(e => e.getBoundingClientRect().height > 0); if (!p) return false; const b = [...p.querySelectorAll('button')].filter(x => x.getBoundingClientRect().height > 0); if (!b.length) return false; b[b.length - 1].click(); return true; }); if (!c) break; await sleep(900); }
    R.home = await page.evaluate(misuraDom, '[data-cpm="testata-v2"]');
    R.fotoHome = await scatta(page, o.foto && v.k === 'tel' ? o.foto : null, 'home');
    const st = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /Stagione/.test(x.textContent || '') && x.getBoundingClientRect().height > 0); if (!b) return false; b.click(); return true; });
    await sleep(1200);
    R.stagione = st ? await page.evaluate(misuraDom, '[data-cpm="testata-v2"]') : { err: 'scheda Stagione non trovata' };
  } catch (e) { R.err = String(e && e.message || e).slice(0, 200); }
  R.errs = err; await ctx.close(); return R;
}

export async function misura475({ rosso = false, viste = VISTE, foto = '', log = () => {} } = {}) {
  const server = await startServer(); const port = server.address().port;
  const browser = await launchBrowser(); const out = {};
  try {
    for (const v of viste) {
      log(`${v.k} ${v.w}x${v.h}: partita`); out[v.k] = { partita: await partita(browser, port, v, { rosso, foto }) };
      log(`${v.k}: carriera`); out[v.k].carriera = await carriera(browser, port, v, { rosso, foto });
    }
  } finally { await browser.close(); server.close(); }
  return out;
}

if (process.argv[1] && process.argv[1].endsWith('misura-475.mjs')) {
  const r = await misura475({ rosso: process.env.CPM_ROSSO === '1', foto: process.env.CPM_FOTO || '', log: s => console.error('· ' + s) });
  console.log(JSON.stringify(r, null, 1));
}
