#!/usr/bin/env node
/* [giro 531 · PO-728, foto PO 01/12 docs/collaudo-po/225-confronto-procuratore.webp «Contorno della figurina non si vede bene, evita Scroll»]
   GUARDIANO confronto-531 — `npm run confronto-531`. Apre davvero le due finestre-dialogo del procuratore (salvataggio S12, procuratore
   creato con agentHirePatch, come procuratore-253): «Il confronto» (4 risposte) e «Il primo incontro» (scelte + «Ci penso ancora»), al
   telefono 412x838 (finestra vera della foto) · 375x762 (= 412x838 col testo al 110%) · 360x780, come il giro 509.
     F  la finestra non scorre e, con la pagina ferma, il pannello lascia almeno RISERVA px sotto il suo tetto (90vh): il banco scrive
        ~10% piu' piccolo del telefono del PO (giro 509), e la 7.999.225 ci stava sul banco con 1 px a 375x762 ma scorreva sul telefono;
     T  ogni tasto della finestra alto >= 44 px, nessuno scorrimento orizzontale, lo STESSO testo del braccio rosso (si toglie aria, non parole);
     C  la figurina del procuratore: il filo fra cornice e ritratto stacca sia dalla cornice sia dal fondo bianco del ritratto (>= 3:1 con
        entrambi) ed e' largo almeno 1,5 px.
   ROSSO window.__CPM_NO_G531 = la 7.999.231: DEVE cadere su F (375x762 e 360x780) e su C. «Non giudicato» = rosso.
   Uso: node confronto-531.mjs   (CPM_PARTE=verde|rosso · CPM_FOTO=<prefisso>) */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const MISURE = [[412, 838], [375, 762], [360, 780]];
const RISERVA = 40;
const BRACCI = process.env.CPM_PARTE ? [process.env.CPM_PARTE] : ['verde', 'rosso'];
const SEL = { confronto: '[data-cpm="confronto23"]', incontro: '[data-cpm="procuratore23"]' };
const srv = await startServer(); const b = await launchBrowser();

const misura = sel => {
  const a = document.querySelector(sel); if (!a) return null;
  const fr = a.closest('.cpm-rise'); if (!fr) return null;
  const rgb = s => (String(s).match(/[\d.]+/g) || []).slice(0, 3).map(Number);
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const rap = (x, y) => { const p = lum(x), q = lum(y); return +((Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05)).toFixed(2); };
  const q = fr.getBoundingClientRect(); const tetto = parseFloat(getComputedStyle(fr).maxHeight) || innerHeight * 0.9;
  const tasti = [...fr.querySelectorAll('button')].filter(x => x.offsetParent && x.textContent.trim() !== '×').map(x => ({ t: x.textContent.trim(), h: Math.round(x.getBoundingClientRect().height) }));
  let C = null; const fig = a.querySelector('[data-cpm-volto="1"]');
  /* [giro 616 · PO-674] il ritratto senza testo ha una cornice sola (data-cpm-cornice408): niente fondo grigio attorno alla foto, il filo
     e' lo strato data-cpm-filo408 sopra la foto. La «cornice» da cui il bordo deve staccare e' allora cio' che sta attorno al ritratto:
     il fondo del pannello (primo antenato con un colore di fondo). Stesse soglie. */
  if (fig) { const img = fig.querySelector('img'); const uno = fig.getAttribute('data-cpm-cornice408') === '1';
    const ri = uno ? fig.querySelector('[data-cpm-filo408]') : (img && img.parentElement);
    const cs = ri ? getComputedStyle(ri).boxShadow : ''; const m = cs.match(/rgba?\([^)]*\)/); const lw = (cs.match(/0px 0px 0px ([\d.]+)px/) || [])[1];
    let fondoP = 'rgb(0,0,0)'; if (uno) { let a = fig.parentElement; while (a) { const bc = getComputedStyle(a).backgroundColor; if (bc && !/rgba\([^)]*,\s*0\)$|transparent/.test(bc)) { fondoP = bc; break; } a = a.parentElement; } }
    const cornice = uno ? rgb(fondoP) : rgb((getComputedStyle(fig).backgroundImage.match(/rgba?\([^)]*\)/) || ['rgb(0,0,0)'])[0]);
    if (m) { const filo = rgb(m[0]); const alfa = (m[0].match(/rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)/) || [])[1]; C = { filo: m[0], larg: +lw || 0, alfa: alfa != null ? +alfa : 1, vsCornice: uno ? rap([255, 255, 255], cornice) /* cornice sola: il bordo che si legge e' il ritratto bianco, chiuso dal filo, contro il pannello */ : rap(filo, cornice), uno, vsBianco: rap(filo, [255, 255, 255]) }; } }
  const righe = [...fr.querySelectorAll('*')].filter(e => !e.children.length).map(e => e.textContent.trim()).filter(x => x && x !== '×').sort();
  /* le finestre della home stanno dentro .cpm-scroll (zoom 1,12, giro 160): tetto e altezza naturale si portano in px di SCHERMO */
  const z = fr.offsetHeight ? q.height / fr.offsetHeight : 1; const naturale = fr.scrollHeight * z, tettoS = tetto * z;
  return { alto: Math.round(naturale), tetto: Math.round(tettoS), zoom: +z.toFixed(3), margine: Math.round(tettoS - naturale), scorre: fr.scrollHeight - fr.clientHeight,
    fondoFuori: Math.round(q.bottom - innerHeight), scrollX: document.documentElement.scrollWidth > innerWidth + 1 || fr.scrollWidth > fr.clientWidth + 1, tasti, C, righe };
};
async function apri(W, H, braccio, caso) {
  const ctx = await b.newContext({ viewport: { width: W, height: H } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const err = []; page.on('pageerror', e => err.push(String(e)));
  await page.addInitScript(s => { window.__CPM_GLB = false; if (s.r === 'rosso') window.__CPM_NO_G531 = 1; try { localStorage.setItem('cpm-v3', JSON.stringify(s.save)); } catch (e) {} }, { r: braccio, save });
  await page.goto(`http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 60000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 20000 }); await sleep(1500);
  try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  await page.evaluate(caso => { const C = window.__CPM_CAREER; const p = C.get();
    const ag = window.agentHirePatch({ ...p, bankBalance: 1e7 }, 0, null);
    const base = { hasAgent: true, agent: ag.agent, agentInit: { open: false }, agentHint: null, coachPact: null, coachPactSeason: p.season || 1 };
    if (caso === 'confronto') { C.patch({ ...base, agentCheckin: { due: true, s: p.season || 1, w: p.week || 1 } }); C.goTab && C.goTab('dashboard'); return; }
    C.patch({ ...base, hasAgent: false, agent: null, agentCheckin: { due: false }, bankBalance: 1e7 }); C.apriIntro253(); }, caso);
  try { await page.waitForFunction(s => { const a = document.querySelector(s); const i = a && a.querySelector('[data-cpm-volto] img'); return !!a && (!i || i.complete); }, SEL[caso], { timeout: 15000 }); } catch (e) {}
  await sleep(1200);
  return { ctx, page, err };
}
const esito = {}; const g = [];
for (const [W, H] of MISURE) for (const braccio of BRACCI) for (const caso of ['confronto', 'incontro']) {
  const { ctx, page, err } = await apri(W, H, braccio, caso);
  const m = await page.evaluate(misura, SEL[caso]);
  if (process.env.CPM_FOTO) await page.screenshot({ path: `${process.env.CPM_FOTO}-${W}x${H}-${caso}-${braccio}.png` });
  esito[`${W}x${H}:${braccio}:${caso}`] = { m, err }; await ctx.close();
}
await b.close(); srv.close();
for (const [W, H] of MISURE) for (const caso of ['confronto', 'incontro']) {
  const k = `${W}x${H}`; const v = esito[`${k}:verde:${caso}`], r = esito[`${k}:rosso:${caso}`];
  for (const [br, e] of [['verde', v], ['rosso', r]]) if (e && e.m) console.log(`[${k} ${caso} ${br}] alto ${e.m.alto}/${e.m.tetto} margine ${e.m.margine} scorre ${e.m.scorre} · tasti ${e.m.tasti.map(t => t.h).join('/')} · filo ${e.m.C ? `${e.m.C.filo} ${e.m.C.larg}px cornice ${e.m.C.vsCornice}:1 bianco ${e.m.C.vsBianco}:1` : '—'}`);
  if (v) { const t = `${k} verde ${caso}`; const m = v.m;
    if (!m) g.push(`${t}: la finestra non si apre (non giudicato)`);
    else {
      if (m.scorre > 0) g.push(`${t}: la finestra scorre di ${m.scorre} px`);
      if (m.fondoFuori > 0) g.push(`${t}: il fondo esce dallo schermo di ${m.fondoFuori} px`);
      if (m.margine < RISERVA) g.push(`${t}: margine sotto il tetto ${m.margine} px < ${RISERVA}`);
      m.tasti.filter(x => x.h < 44).forEach(x => g.push(`${t}: tasto «${x.t}» alto ${x.h} px < 44`));
      if (!m.tasti.length) g.push(`${t}: nessun tasto (non giudicato)`);
      if (m.scrollX) g.push(`${t}: scorrimento orizzontale`);
      if (!m.C) g.push(`${t}: figurina o filo del ritratto non trovati (non giudicato)`);
      else { if (m.C.vsCornice < 3) g.push(`${t}: filo/cornice ${m.C.vsCornice}:1 < 3`); if (m.C.vsBianco < 3) g.push(`${t}: filo/ritratto bianco ${m.C.vsBianco}:1 < 3`); if (m.C.larg < 1.5) g.push(`${t}: filo largo ${m.C.larg} px < 1,5`); if (m.C.alfa < 0.95) g.push(`${t}: filo trasparente (alfa ${m.C.alfa})`); }
    }
    if (v.err.length) g.push(`${t}: errori di pagina ${v.err.slice(0, 2).join(' | ')}`);
  }
  if (v && r && v.m && r.m && JSON.stringify(v.m.righe) !== JSON.stringify(r.m.righe)) g.push(`${k} ${caso}: il testo cambia fra verde e rosso\n      verde ${JSON.stringify(v.m.righe)}\n      rosso ${JSON.stringify(r.m.righe)}`);
  if (r && BRACCI.includes('rosso')) { const m = r.m; const t = `${k} rosso ${caso}`;
    if (!m) g.push(`${t}: la finestra non si apre (non giudicato)`);
    else {
      const cadeC = !m.C || m.C.vsCornice < 3 || m.C.vsBianco < 3 || m.C.alfa < 0.95;
      if (!cadeC) g.push(`${t}: con __CPM_NO_G531 il filo del ritratto stacca lo stesso (${JSON.stringify(m.C)})`);
      if (caso === 'confronto' && W < 412 && !(m.margine < RISERVA || m.scorre > 0)) g.push(`${t}: con __CPM_NO_G531 il confronto sta comodo lo stesso (margine ${m.margine})`);
    }
  }
}
if (g.length) { console.log('❌ confronto-531'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log(`✅ confronto-531 ${BRACCI.join('+')}: «Il confronto» e «Il primo incontro» in una schermata a ${MISURE.map(m => m.join('x')).join(' · ')} con >= ${RISERVA} px di riserva, tasti >= 44 px, stesso testo; filo del ritratto >= 3:1 su cornice e bianco${BRACCI.includes('rosso') ? '; il rosso __CPM_NO_G531 cade su riserva e filo' : ''}`);
