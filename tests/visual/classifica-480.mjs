#!/usr/bin/env node
/* [giro 480 · PO-707] GUARDIANO «I COLORI DELLE ZONE SONO DELLE ZONE».
   Foto del PO (docs/collaudo-po/220-classifica-rosso-eroe.png): la riga della propria squadra a meta' classifica aveva barra e cerchio
   cremisi (TH.primary #8e1f33) e fondo nel colore del club (giro 168): «sembra che e' a rischio retrocessione».
   Scheda Stagione → Classifica della propria lega (prima divisione: tutte le zone), squadra messa a meta' classifica, in retrocessione
   e in zona Europa, con tre colori di club (rosso vivo, oro/ambra, blu), su PC 1280x800 e telefono 390x844.
   ZON  in OGNI riga fuori dalle zone (data-zona480="nessuna") barra, fondo della riga (composto sulla card), fondo, bordo e colore
        del numero di posizione NON sono un colore di zona: un colore e' «di zona» se e' saturo (croma max-min >= 0,10, V >= 0,22) e la sua
        tinta dista <= 22 gradi da una delle tinte di zona (ZONE_COLORS e NUMZ110 di src/18: blu CL, arancio EL, verde Conference e
        promozione, rosso retrocessione, ambra/oro campione); in una riga IN zona (dalla 4ª in giu': le medaglie del podio sono
        un disegno a parte) nessuno di quei pezzi ha la tinta di un'ALTRA zona.
   MIA  la riga tua resta riconoscibile: c'e' la ★, il nome e' in oro (TINTE.oro), il fondo si stacca dalle due righe vicine
        (differenza di luminanza relativa >= 0,008) ed e' neutro (croma < 0,08), il numero sta in un anello neutro (bordo o ombra scritti a 2 px, misurati >= 1,5 per lo zoom della pagina;
        >= 2 px, contrasto >= 3:1 sul fondo).
   ZMI  se la squadra e' in zona la barra c'e' ed e' ESATTAMENTE il colore della zona (il segno «mia» non la toglie).
   POS  la squadra e' davvero alla posizione chiesta («non giudicato» = rosso).
   ROSSO: CPM_PROVA_ROSSO=1 arma window.__CPM_NO_G480 (barra e cerchio cremisi + velo del club) e pretende che ZON cada in OGNI caso
   a meta' classifica e in zona Europa. Foto: CPM_FOTO=prima|dopo → docs/collaudo-po/480-<foto>-<formato>-<caso>.png, scala 2. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import { SAVE, INIT } from './lib/banco-g0.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const ROSSO = !!process.env.CPM_PROVA_ROSSO, FOTO = process.env.CPM_FOTO || '';
const FORMATI = [{ k: 'pc1280', w: 1280, h: 800, touch: false }, { k: 'tel390', w: 390, h: 844, touch: true }];
const COLORI = (process.env.CPM_COLORI || '#dc2626,#f59e0b,#1d4ed8').split(',');
const DIR = new URL('../../docs/collaudo-po/', import.meta.url).pathname;

let LEGA = [], N = 0, MIO = null, CASI = [];
function classifica(pos) { /* pos 1-based: la tua squadra a quella posizione, le altre in fila; punti tutti diversi */
  const altri = LEGA.filter(t => t.id !== MIO.id), ord = [...altri.slice(0, pos - 1), MIO, ...altri.slice(pos - 1)];
  return ord.map((t, i) => { const w = N - i, l = i, g = 20, d = g - w - l > 0 ? g - w - l : 0;
    return { id: t.id, n: t.n, a: t.a, p: t.p, lg: 'Lega A', played: w + d + l, wins: w, draws: d, losses: l, gf: 20 + w, ga: 10 + l, gd: 10 + w - l, pts: w * 3 + d }; });
}

function MISURA() {
  const P = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; };
  const lum = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const sopra = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3]));
  const fondo = e => { const st = []; for (let x = e; x; x = x.parentElement) { const c = P(getComputedStyle(x).backgroundColor); if (c && c[3] > 0) { st.push(c); if (c[3] >= 1) break; } }
    let b = [13, 15, 20]; for (let i = st.length - 1; i >= 0; i--) b = st[i][3] >= 1 ? st[i].slice(0, 3) : sopra(st[i], b); return b; };
  const righe = [...document.querySelectorAll('tr[data-zona480]')]; const mia = document.querySelector('[data-cpm="riga-mia-v2"]');
  if (!righe.length || !mia) return null;
  mia.scrollIntoView({ block: 'center' });
  const out = righe.map((r, i) => {
    const bar = r.querySelector('[data-cpm="barra480"]'), pos = r.querySelector('[data-cpm="pos480"]');
    const bg = fondo(r.cells[2] || r), cs = pos ? getComputedStyle(pos) : null, bc = bar ? P(getComputedStyle(bar).backgroundColor) : null;
    const nome = r.cells[2], nc = nome ? P(getComputedStyle(nome).color) : null;
    const sh = cs && cs.boxShadow && cs.boxShadow !== 'none' ? cs.boxShadow : '';
    return { i, zona: r.dataset.zona480, mia: r === mia, bg, bar: bc, bord: cs ? P(cs.borderTopColor) : null, bordW: cs ? parseFloat(cs.borderTopWidth) || 0 : 0,
      posBg: cs ? P(cs.backgroundColor) : null, posCol: cs ? P(cs.color) : null, ombra: sh ? P(sh) : null, ombraPx: sh ? (+(sh.match(/(\d+(?:\.\d+)?)px\s*(?:inset)?\s*$/) || sh.match(/0px 0px 0px (\d+(?:\.\d+)?)px/) || [0, 0])[1]) : 0,
      testo: nome ? nome.textContent : '', nomeCol: nc, lumBg: lum(bg) };
  });
  return { righe: out, lumCard: 0 };
}
/* tinte di zona (src/18 ZONE_COLORS + NUMZ110) */
const ZONE = ['#3b82f6', '#f97316', '#22c55e', '#ef4444', '#f59e0b', '#60a5fa', '#fbbf24', '#4ade80', '#f87171', '#e8b44a'];
const hex = h => { h = h.slice(1); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
const hsv = c => { const [r, g, b] = c.map(x => x / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; let h = 0;
  if (d) h = M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; return { h, s: M ? d / M : 0, v: M }; };
const TZ = ZONE.map(z => hsv(hex(z)).h);
const croma = c => (Math.max(...c.slice(0, 3)) - Math.min(...c.slice(0, 3))) / 255;
const diZona = c => { if (!c) return false; if (c.length > 3 && c[3] < 0.05) return false; const x = hsv(c.slice(0, 3)); if (croma(c) < 0.10 || x.v < 0.22) return false; return TZ.some(t => Math.min(Math.abs(x.h - t), 360 - Math.abs(x.h - t)) <= 22); };
const lumN = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const rap = (a, b) => { const x = lumN(a), y = lumN(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/* le tinte di ciascuna zona (barra ZONE_COLORS + numero NUMZ110): una riga in zona puo' usare solo le sue */
const TINTE_ZONA = { cl: ['#3b82f6', '#60a5fa'], el: ['#f97316', '#fbbf24'], conf: ['#22c55e', '#4ade80'], rel: ['#ef4444', '#f87171'], champ: ['#f59e0b', '#e8b44a'], promo: ['#22c55e', '#4ade80'] };
const ZCOL = { cl: '#3b82f6', el: '#f97316', conf: '#22c55e', rel: '#ef4444', champ: '#f59e0b', promo: '#22c55e' };

const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
{ /* le squadre della Lega A dal database del gioco (CLUBS), lette da una pagina vera */
  const pg = await (await b.newContext()).newPage(); await installCdnRoutes(pg);
  await pg.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
  await pg.waitForFunction(() => typeof CLUBS !== 'undefined' && CLUBS.length > 0, null, { timeout: 90000 });
  LEGA = await pg.evaluate(() => CLUBS.filter(c => c.lg === 'Lega A').map(c => ({ id: c.id, n: c.n, a: c.a, p: c.p, c: c.c, c2: c.c2, nat: c.nat, lg: 'Lega A' })));
  await pg.context().close(); N = LEGA.length; MIO = LEGA.find(t => t.id === 'bol') || LEGA[Math.floor(N / 2)];
  CASI = [{ k: 'meta', pos: Math.min(14, N - 4), zona: 'nessuna' }, { k: 'retro', pos: N - 1, zona: 'rel' }, { k: 'europa', pos: 5, zona: 'el' }];
  console.log(`Lega A: ${N} squadre, la tua ${MIO.n} (${MIO.id})`); }
const errs = [], fail = { ZON: [], MIA: [], ZMI: [], POS: [] }, visti = { ZON: 0, MIA: 0, ZMI: 0, POS: 0 }; const KO = (k, m) => fail[k].push(m);
let zonCadute = 0, zonAttese = 0;
for (const f of FORMATI) for (const colore of COLORI) for (const caso of CASI) {
  if (FOTO && colore !== COLORI[0]) continue;
  const opt = { viewport: { width: f.w, height: f.h }, deviceScaleFactor: FOTO ? 2 : 1 }; if (f.touch) { opt.isMobile = true; opt.hasTouch = true; }
  const ctx = await b.newContext(opt); const page = await ctx.newPage(); await installCdnRoutes(page);
  page.on('pageerror', e => errs.push(`${f.k} · ${String(e.message).slice(0, 120)}`));
  const save = JSON.parse(JSON.stringify(SAVE)); save.player.club = { ...MIO, c: colore }; save.player.standings = classifica(caso.pos);
  await page.addInitScript(INIT, { seme: 4242, tema: 'chiaro', rossi: ROSSO ? ['__CPM_NO_G480'] : [], save });
  await page.addInitScript(() => { const s = document.createElement('style'); s.textContent = '*,*::before,*::after{transition:none!important;animation:none!important}'; document.addEventListener('DOMContentLoaded', () => document.head.appendChild(s)); });
  const id = `${f.k} ${colore} ${caso.k}`;
  try {
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(800);
    await page.evaluate(([idc, c]) => { CLUBS.filter(x => x.id === idc).forEach(x => { x.c = c; }); }, [MIO.id, colore]);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 40000 });
    await sleep(900); try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {} await sleep(300);
    await page.evaluate(() => window.__CPM_CAREER.goTab('standings')); await sleep(1100);
    const m = await page.evaluate(MISURA);
    if (!m) { KO('POS', id + ': classifica o riga tua mancante (non giudicato)'); await ctx.close(); continue; }
    const mia = m.righe.find(r => r.mia); visti.POS++;
    if (mia.i + 1 !== caso.pos || mia.zona !== caso.zona) { KO('POS', `${id}: riga tua ${mia.i + 1}ª zona ${mia.zona}, attesa ${caso.pos}ª zona ${caso.zona} (non giudicato)`); await ctx.close(); continue; }
    /* ZON */
    let cadute = 0;
    for (const r of m.righe) { if (r.zona !== 'nessuna' && r.i < 3) continue;/* le medaglie del podio sono un disegno a parte (dubbio nel rapporto) */ visti.ZON++;
      const pezzi = { barra: r.bar, fondo: r.bg, numero: r.posCol, 'fondo numero': r.posBg, 'bordo numero': r.bordW > 0 ? r.bord : null, 'anello numero': r.ombra };
      const proprie = r.zona === 'nessuna' ? [] : TINTE_ZONA[r.zona].map(z => hsv(hex(z)).h);
      for (const [k, c] of Object.entries(pezzi)) if (diZona(c) && !proprie.some(t => { const h = hsv(c.slice(0, 3)).h; return Math.min(Math.abs(h - t), 360 - Math.abs(h - t)) <= 22; })) {
        cadute++; KO('ZON', `${id}: riga ${r.i + 1} (${r.zona})${r.mia ? ' (tua)' : ''} ${k} rgb(${c.slice(0, 3).join(',')}) e' il colore di un'altra zona`); } }
    if (caso.zona === 'nessuna' || caso.k === 'europa') { zonAttese++; if (cadute) zonCadute++; }
    /* MIA */
    visti.MIA++; const vic = [m.righe[mia.i - 1], m.righe[mia.i + 1]].filter(Boolean);
    const okMia = [];
    if (!/★/.test(mia.testo)) okMia.push('manca la ★');
    if (!mia.nomeCol || mia.nomeCol.slice(0, 3).join(',') !== hex('#e8b44a').join(',')) okMia.push(`nome rgb(${mia.nomeCol && mia.nomeCol.slice(0, 3)}) non in oro`);
    if (croma(mia.bg) >= 0.08) okMia.push(`fondo rgb(${mia.bg.map(Math.round)}) non neutro (croma ${croma(mia.bg).toFixed(2)})`);
    for (const v of vic) if (Math.abs(v.lumBg - mia.lumBg) < 0.008) okMia.push(`fondo uguale alla riga ${v.i + 1} (Δlum ${Math.abs(v.lumBg - mia.lumBg).toFixed(4)})`);
    const anello = mia.bordW >= 1.5 ? mia.bord : (mia.ombraPx >= 1.5 ? mia.ombra : null);/* 2 px scritti, 1,79 misurati: la pagina ha lo zoom del giro 234 */
    if (!anello) okMia.push(`numero senza anello (bordo ${mia.bordW}px, ombra ${mia.ombraPx}px)`); else { if (croma(anello) >= 0.08) okMia.push('anello non neutro'); if (rap(anello, mia.bg) < 3) okMia.push(`anello ${rap(anello, mia.bg).toFixed(2)}:1 sul fondo`); }
    okMia.forEach(x => KO('MIA', `${id}: ${x}`));
    /* ZMI */
    if (caso.zona !== 'nessuna') { visti.ZMI++; const z = hex(ZCOL[caso.zona]); if (!mia.bar || mia.bar[3] < 0.99 || mia.bar.slice(0, 3).join(',') !== z.join(',')) KO('ZMI', `${id}: barra della tua riga rgb(${mia.bar && mia.bar.slice(0, 3)}) e non ${ZCOL[caso.zona]}`); }
    console.log(`  ${id.padEnd(24)} tua ${mia.i + 1}ª · fondo rgb(${mia.bg.map(Math.round)}) · barra ${mia.bar ? 'rgba(' + mia.bar.join(',') + ')' : '—'} · ZON cadute ${cadute} · MIA ${okMia.length ? okMia.join('; ') : 'ok'}`);
    if (FOTO) await page.screenshot({ path: `${DIR}480-${FOTO}-${f.k}-${caso.k}.png` });
  } catch (e) { KO('POS', `${id}: non raggiunta (${String(e.message).slice(0, 80)})`); }
  await ctx.close();
}
await b.close(); srv.close();
if (errs.length) console.log('errori di pagina: ' + errs.slice(0, 4).join(' | '));
let esito;
if (ROSSO) { for (const k of ['POS']) fail[k].forEach(x => console.log(`  ✗ ${k} ${x}`));
  esito = zonAttese > 0 && zonCadute === zonAttese && !fail.POS.length && !errs.length;
  console.log(esito ? `ROSSO ATTESO OK: con __CPM_NO_G480 ZON cade in ${zonCadute}/${zonAttese} casi (meta' classifica e zona Europa)` : `ROSSO NON RIUSCITO: ZON cade in ${zonCadute}/${zonAttese}, POS ${fail.POS.length}, errori ${errs.length}`); }
else { for (const [k, v] of Object.entries(fail)) v.forEach(x => console.log(`  ✗ ${k} ${x}`));
  const ciechi = Object.entries(visti).filter(([, n]) => n === 0).map(([k]) => k);
  esito = !ciechi.length && !Object.values(fail).some(v => v.length) && !errs.length;
  console.log(esito ? `VERDE: ${visti.POS} casi, ${visti.ZON} righe fuori zona senza colori di zona, riga tua riconoscibile ${visti.MIA}/${visti.MIA}, barra di zona tenuta ${visti.ZMI}/${visti.ZMI}`
    : `ROSSO: ${Object.entries(fail).map(([k, v]) => k + ' ' + v.length).join(' · ')}${ciechi.length ? ' · non giudicati ' + ciechi.join(',') : ''}`); }
process.exit(esito ? 0 : 1);
