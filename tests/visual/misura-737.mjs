/* [giro 737 PO-885] Sonda: il clic su «Inizia il provino» di openMatch sotto carico.
   Ripete i passi di openMatch fino al montaggio della partita, misurando ogni passo, e quando il clic non riesce fotografa lo stato:
   bottoni presenti, schermata (data-cpm), coperture (elementFromPoint), fase.
   Uso: CPM_CHROME=/opt/pw-browsers/chromium node misura-737.mjs [pagine=3]  (lanciarne N insieme per il carico)
   Riga finale: «M737 {json}». */
import { launchBrowser, startServer, installCdnRoutes, clickByText, openMatch, sleep, apriPartita780 } from './lib/harness.mjs';

const N = +process.argv[2] || 3;
const TIENI = process.env.M737_TIENI === '1'; /* tiene aperte le pagine montate (partite che girano = carico come nei guardiani) */
/* copia di clickByText (harness) con la traccia di ogni passo: quale strada, quanto dura */
async function clickTracciato(page, src, strada, t0, timeout = 9000) {
  const end = Date.now() + timeout; const ms = () => Date.now() - t0;
  while (Date.now() < end) {
    const h = await page.evaluateHandle(s => { const rx = new RegExp(s, 'i'); return [...document.querySelectorAll('button')].find(b => rx.test((b.textContent || '').trim())) || null; }, src);
    const el = h.asElement();
    if (el) {
      strada.push('trovato@' + ms());
      try { await el.click({ timeout: 3000 }); strada.push('click-ok@' + ms()); return true; }
      catch (e) {
        strada.push('click-ko@' + ms() + ':' + String(e.message).split('\n')[0].slice(0, 70));
        try { const r = await el.evaluate(b => ({ att: b.isConnected })); strada.push('rido@' + ms() + ':connesso=' + r.att); await el.evaluate(b => b.click()); return true; }
        catch (e2) { strada.push('rido-ko@' + ms() + ':' + String(e2.message).split('\n')[0].slice(0, 70)); if (Date.now() >= end) throw e; }
      }
    }
    await sleep(200);
  }
  return false;
}
const srv = await startServer(); const port = srv.address().port;
const br = await launchBrowser();
const out = [];
const stato = async page => page.evaluate(() => {
  const bs = [...document.querySelectorAll('button')].map(b => (b.textContent || '').trim().slice(0, 40));
  const scr = [...document.querySelectorAll('[data-cpm]')].map(e => e.getAttribute('data-cpm')).slice(0, 12);
  const b = [...document.querySelectorAll('button')].find(x => /Inizia il provino/i.test((x.textContent || '').trim()));
  let cop = null;
  if (b) { const r = b.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); cop = { r: [r.left, r.top, r.width, r.height].map(Math.round), vh: innerHeight, sopra: e ? (e === b || b.contains(e) ? 'bottone' : (e.tagName + '.' + (e.getAttribute('data-cpm') || e.className || '').toString().slice(0, 40))) : null }; }
  return { bs, scr, cop };
}).catch(e => ({ err: String(e.message).slice(0, 120) }));
/* M737_VERA=1: apre con l'openMatch VERO dell'harness (con CPM_NO_G737=1 = harness di prima) e conta i clic ricevuti dal tasto */
if (process.env.M737_VERA === '1') {
  for (let i = 0; i < N; i++) {
    /* [giro 794] apertura con la ripresa del giro 780 (apriPartita780): la pagina nasce li', il contatore dei clic si arma sulla pagina nuova */
    let page = null; const t0 = Date.now(); let r;
    let crash = 0; const prepara = async p => { p.on('crash', () => { crash = Date.now() - t0; });
      await p.addInitScript(() => { window.__c737 = 0; document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('button'); if (b && /Inizia il provino/i.test(b.textContent || '')) window.__c737++; }, true); }); };
    try { const o = await apriPartita780(br, port, {}, { viewport: { width: 412, height: 915 }, prepara }); page = o.page; r = { esito: 'ok', sit: o.total, clic: await page.evaluate(() => window.__c737), ms: Date.now() - t0, riprese: o.riprese }; }
    catch (e) { r = { esito: 'errore:' + String(e.message).split('\n')[0].slice(0, 200), ms: Date.now() - t0, crash }; }
    out.push(r); console.log(JSON.stringify(r));
    if (!TIENI && page) await page.close().catch(() => {});
  }
  await br.close(); srv.close();
  console.log('M737 ' + JSON.stringify({ n: out.length, ko: out.filter(o => o.esito !== 'ok').length, doppi: out.filter(o => o.clic > 1).length }));
  process.exit(0);
}
for (let i = 0; i < N; i++) {
  const page = await br.newPage({ viewport: { width: 412, height: 915 } });
  await installCdnRoutes(page);
  const t = {}; const t0 = Date.now(); let esito = 'ok', diag = null;
  try {
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&banco683=1`, { waitUntil: 'load', timeout: 90000 });
    t.load = Date.now() - t0;
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 40000 });
    t.root = Date.now() - t0;
    if (!await clickByText(page, 'Nuova carriera')) throw new Error('nuova');
    t.nuova = Date.now() - t0;
    await sleep(700);
    await page.evaluate(n => { const i = document.querySelector('input[type="text"],input:not([type])'); if (i) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(i, n); i.dispatchEvent(new Event('input', { bubbles: true })); } }, 'Validator');
    if (!await clickByText(page, 'INIZIA I PROVINI')) throw new Error('provini');
    t.provini = Date.now() - t0;
    await sleep(400);
    /* il bottone: quando compare? */
    const tc = Date.now();
    await page.waitForFunction(() => [...document.querySelectorAll('button')].some(x => /Inizia il provino/i.test((x.textContent || '').trim())), null, { timeout: 60000, polling: 100 }).catch(() => {});
    t.compare = Date.now() - tc;
    diag = await stato(page);
    const tk = Date.now();
    let ok;
    const strada = [];
    page.on('crash', () => strada.push('crash@' + (Date.now() - tk)));
    page.on('pageerror', e => strada.push('pageerror:' + String(e.message).slice(0, 60)));
    try { ok = await clickTracciato(page, 'Inizia il provino', strada, tk); } catch (e) { ok = false; esito = 'eccezione:' + String(e.message).split('\n')[0].slice(0, 100); }
    t.strada = strada.join(' | ');
    t.click = Date.now() - tk;
    if (!ok && esito === 'ok') esito = 'non-trovato';
    if (ok) {
      await page.waitForFunction(() => typeof window.__CPM_FORCE_SIT === 'function', null, { timeout: 120000 });
      t.monta = Date.now() - t0;
    } else diag.dopo = await stato(page);
  } catch (e) { esito = 'errore:' + String(e.message).split('\n')[0].slice(0, 100); diag = diag || await stato(page); }
  out.push({ i, esito, t, diag: esito === 'ok' ? { cop: diag && diag.cop } : diag });
  console.log(JSON.stringify(out[out.length - 1]));
  if (!TIENI) await page.close().catch(() => {});
}
await br.close(); srv.close();
console.log('M737 ' + JSON.stringify({ n: out.length, ko: out.filter(o => o.esito !== 'ok').length }));
