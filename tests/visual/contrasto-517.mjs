#!/usr/bin/env node
/* [giro 517 · PO-738 «Testo illeggibile»] GUARDIANO DEL CONTRASTO DELLA CARD DELLA FASE D'ETA' NEL RIEPILOGO DI FINE STAGIONE.
   Difetto (foto docs/collaudo-po/226-fine-stagione-testo-illeggibile.webp): card «Giovane promessa · 18 anni» con fondo verde
   CHIARO scritto a mano sotto i testi del tema scuro → citazione in corsivo (TH.text) 1,08:1, sottotitolo (TH.muted) 2,4:1.
   Metodo: salvataggio sintetico (banco G0, giocatore inventato «Grafica Probe»), telefono 412x915, per ogni eta' (18 · 24 · 28 · 32 ·
   36 → le cinque varianti di getCareerPhase) apre la fine stagione col percorso delle sonde (`apriFine302('stagione')`), e per OGNI
   nodo di testo dentro [data-cpm="fase517"] legge dal DOM il colore calcolato e il fondo effettivo (primo antenato con fondo non
   trasparente, alfa composta) → rapporto WCAG. Soglia fissa 4,5:1 (non si abbassa). Deve esserci la citazione in corsivo.
   Bracci: VERDE (nessun interruttore) → tutte le eta' >= 4,5 · ROSSO (window.__CPM_NO_G517) → almeno una eta' sotto 4,5,
   altrimenti il guardiano non vede il difetto. «Non giudicato» (card assente, citazione assente) = rosso.
   Uso: cd tests/visual && npm run contrasto-517   (CPM_FOTO=<cartella> salva le foto 412x915 della card per ogni eta'/braccio) */
import fs from 'node:fs';
import { startServer, launchBrowser, apriPagina, entraInCarriera, sleep, SAVE, ferma } from './c178-graf-lib.mjs';
const TEL = { k: 'tel', w: 412, h: 915, touch: true };
const ETA = [18, 24, 28, 32, 36];
const SOGLIA = 4.5;
const FOTO = process.env.CPM_FOTO || '';
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const errs = [];

const misura = () => {
  const card = document.querySelector('[data-cpm="fase517"]'); if (!card) return null;
  const rgba = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; };
  const fondo = el => { const st = []; for (let e = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c && c[3] > 0) { st.push(c); if (c[3] >= 1) break; } }
    let r = [13, 15, 20]; for (let i = st.length - 1; i >= 0; i--) { const c = st[i]; r = [0, 1, 2].map(k => c[k] * c[3] + r[k] * (1 - c[3])); } return r; };
  const L = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const out = []; const w = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) { const t = (n.textContent || '').trim(); if (!t || !/[A-Za-zÀ-ú0-9]/.test(t)) continue;
    const el = n.parentElement; const cs = getComputedStyle(el); const fg = rgba(cs.color); const bg = fondo(el);
    const fgc = [0, 1, 2].map(k => fg[k] * fg[3] + bg[k] * (1 - fg[3])); const a = L(fgc), c = L(bg);
    out.push({ t: t.slice(0, 40), corsivo: cs.fontStyle === 'italic', col: cs.color, fondo: 'rgb(' + bg.map(Math.round).join(',') + ')', r: Math.round(((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)) * 100) / 100 }); }
  card.scrollIntoView({ block: 'center' });
  return { testi: out, etichetta: (card.textContent || '').slice(0, 30) };
};

const braccio = async (rosso) => { const R = {};
  const { ctx, page } = await apriPagina(b, port, TEL, { save: SAVE, rossi: rosso ? ['__CPM_NO_G517'] : [] }, '?cpmtest=1', errs);
  if (!(await entraInCarriera(page, errs))) { await ctx.close(); return null; }
  for (const eta of ETA) {
    await page.evaluate(() => { try { window.__CPM_CAREER.dismiss(); window.__CPM_CAREER.goTab('dashboard'); } catch (e) {} }); await sleep(300);
    await page.evaluate(a => window.__CPM_CAREER.patch({ age: a }), eta); await sleep(500);
    const ap = await page.evaluate(() => window.__CPM_CAREER.apriFine302('stagione')); await sleep(2000); await ferma(page, 9000);
    let m = null; for (let k = 0; k < 8 && !m; k++) { m = await page.evaluate(misura); if (!m) await sleep(700); }
    if (m && FOTO) { await sleep(400); fs.mkdirSync(FOTO, { recursive: true }); await page.screenshot({ path: `${FOTO}/517-${rosso ? 'prima' : 'dopo'}-${eta}anni.png` }); }
    R[eta] = { apri: ap, ...(m || { testi: [] }) }; }
  await ctx.close(); return R; };

const A = await braccio(false);
const B = await braccio(true);
await b.close(); srv.close();

const giudica = (R) => { const out = {}; for (const eta of ETA) { const x = R && R[eta];
  if (!x || !x.testi.length || !x.testi.some(t => t.corsivo)) { out[eta] = { ok: null, min: null }; continue; }
  const min = Math.min(...x.testi.map(t => t.r)); out[eta] = { ok: min >= SOGLIA, min, peggiore: x.testi.find(t => t.r === min) }; } return out; };
const GA = giudica(A), GB = giudica(B);
const riga = G => ETA.map(e => `${e}a:${G[e].ok === true ? 'V' : G[e].ok === false ? 'R' : '?'}(${G[e].min ?? '-'})`).join(' ');
console.log('\n════ contrasto-517 · card della fase d\'eta\' (fine stagione, 412x915) ════');
for (const [nome, R] of [['VERDE', A], ['ROSSO', B]]) { console.log(`\n── braccio ${nome}`); for (const eta of ETA) { const x = R && R[eta]; console.log(`  ${eta} anni · ${x ? x.etichetta : 'assente'}`);
  for (const t of (x ? x.testi : [])) console.log(`     ${String(t.r).padStart(5)}:1 ${t.corsivo ? '(corsivo) ' : ''}${t.col} su ${t.fondo} «${t.t}»`); } }
console.log('\nVERDE', riga(GA)); console.log('ROSSO', riga(GB));
const guasti = [];
for (const e of ETA) if (GA[e].ok !== true) guasti.push(`${e} anni: verde ${GA[e].ok === null ? 'non giudicato' : 'sotto soglia (' + GA[e].min + ':1 «' + GA[e].peggiore.t + '»)'}`);
if (!ETA.some(e => GB[e].ok === false)) guasti.push('il rosso __CPM_NO_G517 non cade: il guardiano non vede il difetto');
if (ETA.some(e => GB[e].ok === null)) guasti.push('rosso non giudicato su qualche eta\'');
if (errs.length) guasti.push('errori di pagina: ' + errs.slice(0, 3).join(' | '));
fs.mkdirSync(new URL('./out/', import.meta.url).pathname, { recursive: true });
fs.writeFileSync(new URL('./out/contrasto-517.json', import.meta.url).pathname, JSON.stringify({ A, B, GA, GB, guasti }, null, 1));
if (guasti.length) { console.log('\n❌ CONTRASTO-517 ROSSO —\n  ' + guasti.join('\n  ')); process.exit(1); }
console.log(`\n✅ CONTRASTO-517 VERDE — ${ETA.length} varianti d'eta', ogni testo >= ${SOGLIA}:1 (citazione compresa); il rosso cade`);
