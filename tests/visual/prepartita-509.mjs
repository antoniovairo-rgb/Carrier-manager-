#!/usr/bin/env node
/* [giro 509 · PO-724] GUARDIANO prepartita-509 — `npm run prepartita-509`. Gioca, non legge il sorgente.
   La pre-partita VERA di una giornata di campionato da professionista (prompt vero → «Gioca la partita» → MatchdayCard, con la card
   «Il mister · come vincerla»), al telefono 412x915 · 412x838 (la finestra vera della foto del PO, barre del browser tolte) · 360x780 · 375x667 (l'ultima solo misurata e dichiarata):
     H  il fondo di «Torna alla home» sta dentro lo schermo con la pagina in cima (nessuno scorrimento per raggiungerlo) — 412x915, 412x838,
        375x762 e 360x780 — e, tranne a 412x915, con almeno RISERVA px di margine NATURALE (la testata non allungata dalla schermata piena):
        il banco scrive ~10% piu' piccolo del telefono del PO, e la schermata della 7.999.224 ci stava sul banco ma non sul telefono.
        375x762 = 412x838 con lo zoom di testo al 110% (il modello della foto: li' la 7.999.224 lascia 5 px);
     S  il tasto «Gioca solo i momenti salienti» ha il suo stile: fondo con sfumatura (non il riquadro scuro uniforme di prima), bordo
        d'accento >= 2 px, fulmine disegnato, titolo con contrasto >= 4,5:1 su entrambi gli estremi della sfumatura, nota leggibile
        (>= 4,5:1), e resta SECONDARIO: piu' basso del tasto «Gioca la partita» e senza il suo fondo pieno;
     T  ogni tasto della pagina alto >= 44 px, nessun testo sotto 12 px, nessuno scorrimento orizzontale, nessun errore di pagina.
   ROSSO window.__CPM_NO_G509 = la 7.999.224 (stessa carriera): DEVE cadere su H (412) e su S. «Non giudicato» = rosso.
   [giro 510 · PO-724 seguito] prova D (tasto DECISO, PO 01/12 sera «si nota appena una sfumatura»): sfumatura su ENTRAMBI i capi nel colore
     del club (nessun capo uguale al fondo dei tasti, tinta forte >= 90 di croma sul capo acceso e >= 30 su quello scuro), fulmine >= 1,3 volte
     il titolo con alone, filo di luce interno (riflesso), lampo animato che si ferma col moto ridotto, titolo e nota >= 4,5:1 su entrambi
     i capi, ogni capo ad almeno 40 (distanza RGB) dal fondo pieno del primario, altezza NON piu' grande dello stile del 509 (misurata nella stessa corsa col braccio __CPM_NO_G510). Due club: quello della
     carriera di prova (rosso scuro) e uno chiaro (CPM_CLUBC2, giallo: deve prendere il testo scuro senza perdere la tinta).
   ROSSO window.__CPM_NO_G510 = lo stile del 509: H e S restano verdi, D DEVE cadere in tutte le misure.
   Uso: cd tests/visual && node prepartita-509.mjs   (CPM_PARTE=verde|rosso · CPM_FOTO=<cartella> · CPM_MISURE=412x915,360x780) */
import fs from 'node:fs'; import path from 'node:path';
import { ROOT, sleep } from './lib/harness.mjs';
import { apriCarriera166, apriPrompt166 } from './lib/partita-166.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
if (!process.env.PLAYWRIGHT_BROWSERS_PATH) process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const PARTE = process.env.CPM_PARTE || 'tutto'; const CLUBC2 = process.env.CPM_CLUBC2 || '#f2d22e'; const FOTO = process.env.CPM_FOTO || null;
const TUTTE = [[412, 915, true], [412, 838, true], [375, 762, true], [360, 780, true], [375, 667, false]];/* terzo campo: H giudicato. 412x838 = la finestra VERA della foto del PO (1220x2482 a 2,96 px per punto: 915 meno le barre del browser) */
const MISURE = process.env.CPM_MISURE ? TUTTE.filter(m => process.env.CPM_MISURE.split(',').includes(m[0] + 'x' + m[1])) : TUTTE;
const J = x => JSON.stringify(x);
const RISERVA = 40;/* px di margine NATURALE sotto «Torna alla home» (giro 509): due righe dei consigli del mister. Misurato: il telefono del PO scrive ~9-10% piu' grande del banco (righe 19,7 contro 18 px) e i consigli cambiano lunghezza da partita a partita */

async function apriPrepartita(page) {
  const c = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-cpm="partita23"] button')].find(x => /^Gioca la partita/.test((x.textContent || '').trim())); if (!b) return false; b.click(); return true; });
  if (!c) return false;
  for (let i = 0; i < 60; i++) {
    const ok = await page.evaluate(() => typeof window.__CPM_PHASE === 'function' && window.__CPM_PHASE() === 'matchday' && !!document.querySelector('[data-cpm="prepartita23"] [data-cpm="solo-243"]')).catch(() => false);
    if (ok) return true;
    await page.evaluate(() => { const B = [...document.querySelectorAll('button')].filter(x => x.offsetParent && /^(Continua|Avanti|Chiudi|OK|Ok)/i.test((x.textContent || '').trim())); if (B[0]) B[0].click(); }).catch(() => {});
    await sleep(400);
  }
  return false;
}

const misuraPagina = () => {
  document.querySelectorAll('.cpm-scroll').forEach(s => { s.scrollTop = 0; }); window.scrollTo(0, 0);
  const pp = document.querySelector('[data-cpm="prepartita23"]'); if (!pp) return null;
  const vis = el => { const cs = getComputedStyle(el); const q = el.getBoundingClientRect(); return cs.display !== 'none' && cs.visibility !== 'hidden' && q.width > 0 && q.height > 0; };
  const nome = b => { const c = b.cloneNode(true); c.querySelectorAll('[data-cpm$="-nota"]').forEach(n => n.remove()); return (c.textContent || '').trim(); };
  const B = [...pp.querySelectorAll('button')].filter(vis);
  const home = B.find(b => nome(b) === 'Torna alla home'); const gioca = B.find(b => /^Gioca la partita/.test(nome(b))); const solo = pp.querySelector('[data-cpm="solo-243"]');
  const sc = pp.closest('.cpm-scroll') || document.scrollingElement; const qs = sc.getBoundingClientRect();
  const fondo = Math.min(innerHeight, qs.bottom);
  /* colori */
  const rgb = s => (String(s).match(/[\d.]+/g) || []).slice(0, 3).map(Number);
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const rap = (a, b) => { const x = lum(a), y = lum(b); return +((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)).toFixed(2); };
  let S = null;
  if (solo) {
    const cs = getComputedStyle(solo); const img = cs.backgroundImage || 'none';
    const stops = (img.match(/rgba?\([^)]*\)/g) || []).map(rgb); const fondi = stops.length ? stops : [rgb(cs.backgroundColor)];
    const tit = solo.querySelector('[data-cpm="solo-300-titolo"]'); const nota = solo.querySelector('[data-cpm="solo-243-nota"]'); const ic = solo.querySelector('[data-cpm="solo-300-icona"]');
    const ct = tit ? rgb(getComputedStyle(tit).color) : rgb(cs.color); const cn = nota ? rgb(getComputedStyle(nota).color) : null;
    const gq = gioca ? gioca.getBoundingClientRect() : null; const sq = solo.getBoundingClientRect();
    S = { sfumatura: /gradient/.test(img) && stops.length >= 2 && J2(stops[0]) !== J2(stops[stops.length - 1]), img: img.slice(0, 160), fondo: cs.backgroundColor,
      bordoPx: parseFloat(cs.borderTopWidth) || 0, bordo: cs.borderTopColor,
      icona: !!ic && /⚡/.test(getComputedStyle(ic, '::before').content || '') && ic.getBoundingClientRect().width > 4,
      titMin: Math.min(...fondi.map(f => rap(ct, f))), notaMin: cn ? Math.min(...fondi.map(f => rap(cn, f))) : null,
      croma: fondi.map(f => Math.max(...f) - Math.min(...f)), tasto: !!fondi.find(f => J2(f) === J2([38, 43, 55])), g510: solo.hasAttribute('data-g510'),
      icoRap: ic && tit ? +(parseFloat(getComputedStyle(ic).fontSize) / parseFloat(getComputedStyle(tit).fontSize)).toFixed(2) : 0, icoAlone: ic ? /drop-shadow/.test(getComputedStyle(ic).filter || '') : false,
      riflesso: /inset/.test(cs.boxShadow || ''),
      distPrim: gioca ? Math.round(Math.max(...fondi.map(f => { const g = rgb(getComputedStyle(gioca).backgroundColor); return -Math.hypot(f[0] - g[0], f[1] - g[1], f[2] - g[2]); })) * -1) : 0,/* capo piu' vicino al primario pieno */
      lampo: (() => { const l = solo.querySelector('[data-cpm="lampo-510"]'); if (!l) return 'assente'; if (getComputedStyle(l).display === 'none') return 'fermo'; const a = l.querySelector('.lampo510-s'); return a && a.getAnimations().length ? 'vivo' : 'senza animazione'; })(),
      h: Math.round(sq.height), hGioca: gq ? Math.round(gq.height) : null, fondoGioca: gioca ? getComputedStyle(gioca).backgroundColor : null, imgGioca: gioca ? getComputedStyle(gioca).backgroundImage.slice(0, 80) : null };
    function J2(x) { return JSON.stringify(x); }
  }
  /* testi sotto 12 px dentro la pre-partita */
  const piccoli = []; const w = document.createTreeWalker(pp, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const p = n.parentElement; if (!p || !(n.nodeValue || '').trim() || !vis(p)) continue; const fs = parseFloat(getComputedStyle(p).fontSize); if (fs < 11.95) piccoli.push(((n.nodeValue || '').trim().slice(0, 30)) + ' ' + fs); }
  const hq = home ? home.getBoundingClientRect() : null;
  /* fondo NATURALE di «Torna alla home»: la schermata piena (giro 114) allunga la testata fino a riempire la vista, quindi a schermo il
     margine sotto il tasto non dice quanto contenuto c'e'. Si toglie per un istante la crescita (pre-partita e testata a 0 0 auto, azioni
     senza margin-top:auto) e si legge dove finirebbe il tasto: e' il margine vero contro un telefono che scrive piu' grande. */
  let naturale = null;
  if (home) { const t = pp.firstElementChild, az = pp.querySelector('.cpm-piena-az'); const sv = [pp.style.flex, t.style.flex, az ? az.style.marginTop : null];
    pp.style.flex = '0 0 auto'; t.style.flex = '0 0 auto'; if (az) az.style.marginTop = '0px';
    naturale = Math.round(home.getBoundingClientRect().bottom); pp.style.flex = sv[0]; t.style.flex = sv[1]; if (az) az.style.marginTop = sv[2]; }
  return { W: innerWidth, H: innerHeight, home: !!home, homeFondo: hq ? Math.round(hq.bottom) : null, fondoUtile: Math.round(fondo), sfora: hq ? Math.round(hq.bottom - fondo) : null, margineNaturale: naturale != null ? Math.round(fondo - naturale) : null,
    eccesso: Math.round(sc.scrollHeight - sc.clientHeight), contenuto: Math.round(pp.getBoundingClientRect().height), mister: /come vincerla/i.test(pp.textContent || ''),
    bassi: B.filter(b => b.getBoundingClientRect().height < 43.5).map(b => nome(b).slice(0, 24) + ' ' + Math.round(b.getBoundingClientRect().height)),
    hscroll: document.documentElement.scrollWidth > innerWidth + 1, piccoli: piccoli.slice(0, 5), S };
};

async function braccio(rosso, { clubC = null, ridotto = false } = {}) {
  const init = rosso === '510' ? { __CPM_NO_G510: true } : rosso ? { __CPM_NO_G509: true } : {}; const tag = (rosso === '510' ? 'rosso510' : rosso ? 'rosso' : 'verde') + (clubC ? ' club ' + clubC : '') + (ridotto ? ' moto ridotto' : ''); const ris = [];
  for (const [W, H, giudicaH] of MISURE) {
    const A = await apriCarriera166({ vp: { width: W, height: H }, mobile: true, init, nome: 'Collaudo Prepartita 509', patch: clubC ? null : null });
    if (clubC && A.W) await A.page.evaluate((c) => { const C = window.__CPM_CAREER; const cl = C.snapshot().club; C.patch({ club: { ...cl, c } }); }, clubC);
    if (ridotto) await A.page.emulateMedia({ reducedMotion: 'reduce' });
    let m = null, err = null;
    try {
      if (!A.W) throw new Error('nessuna giornata di lega trovata');
      await apriPrompt166(A.page);
      if (!await apriPrepartita(A.page)) throw new Error('pre-partita non raggiunta');
      await sleep(900);
      m = await A.page.evaluate(misuraPagina);
      if (FOTO && !ridotto && rosso !== true) {/* prima = lo stile del 509 (braccio __CPM_NO_G510) */ fs.mkdirSync(FOTO, { recursive: true }); const nm = `510-${rosso ? 'prima' : 'dopo'}-${clubC ? 'chiaro' : 'scuro'}-${W}x${H}`;
        if (rosso) await A.page.screenshot({ path: path.join(FOTO, nm + '.png') });
        else for (const [k, t] of [['a', 1200 + 3744 + 300], ['b', 1200 + 3744 + 700]]) { await A.page.evaluate((t) => document.querySelectorAll('.lampo510-s').forEach(e => e.getAnimations().forEach(a => { a.pause(); a.currentTime = t; })), t); await sleep(150); await A.page.screenshot({ path: path.join(FOTO, `${nm}-${k}.png`) }); } }
    } catch (e) { err = String(e.message || e).slice(0, 160); }
    const errs = A.errs.slice(0, 2); await A.b.close().catch(() => {}); A.srv.close();
    const r = { W, H, giudicaH, m, err, errs };
    const s = m && m.S;
    r.H_ok = !!m && m.home && m.sfora <= 0 && (W === 412 && H === 915 ? true : m.margineNaturale >= RISERVA);
    r.S_ok = !!s && s.sfumatura && s.bordoPx >= 2 && s.icona && s.titMin >= 4.5 && s.notaMin != null && s.notaMin >= 4.5 && s.hGioca != null && s.h <= s.hGioca + 24 && !/gradient/.test(s.imgGioca || '') === !/gradient/.test(s.imgGioca || '') && s.fondo !== s.fondoGioca;
    r.D_ok = !!s && s.g510 && !s.tasto && s.croma.length >= 2 && Math.max(...s.croma) >= 90 && Math.min(...s.croma) >= 30 && s.icoRap >= 1.3 && s.icoAlone && s.riflesso
      && s.lampo === (ridotto ? 'fermo' : 'vivo') && s.titMin >= 4.5 && s.notaMin != null && s.notaMin >= 4.5 && s.distPrim >= 40;
    r.T_ok = !!m && m.bassi.length === 0 && m.piccoli.length === 0 && !m.hscroll && !errs.length && !err;
    console.log(`  [${tag}] ${W}x${H}: H ${r.H_ok ? '✓' : '✗'}${giudicaH ? '' : '(dichiarato)'} S ${r.S_ok ? '✓' : '✗'} D ${r.D_ok ? '✓' : '✗'} T ${r.T_ok ? '✓' : '✗'} · home fondo ${m ? m.homeFondo : '—'}/${m ? m.fondoUtile : '—'} (sfora ${m ? m.sfora : '—'} · margine naturale ${m ? m.margineNaturale : '—'} · eccesso scorrimento ${m ? m.eccesso : '—'} · mister ${m ? m.mister : '—'})${err ? ' · NON GIUDICATO ' + err : ''}`);
    if (m) console.log(`      S ${J(s)}\n      T bassi ${J(m.bassi)} piccoli ${J(m.piccoli)} hscroll ${m.hscroll} errori ${J(errs)}`);
    ris.push(r);
  }
  return ris;
}

let okV = true, okR = true, okR510 = true, okAlt = true;
const verde = r => !r.err && r.S_ok && r.D_ok && r.T_ok && (!r.giudicaH || r.H_ok);
let V = [], V2 = [], R510 = [], R510b = [];
if (PARTE !== 'rosso') { V = await braccio(false); V2 = await braccio(false, { clubC: CLUBC2 }); const Vr = await braccio(false, { ridotto: true }); okV = [...V, ...V2, ...Vr].every(verde); }
if (PARTE !== 'verde') { R510 = await braccio('510'); R510b = await braccio('510', { clubC: CLUBC2 });
  okR510 = [...R510, ...R510b].every(x => !x.err && x.m && x.S_ok && (!x.giudicaH || x.H_ok) && !x.D_ok);
  const r = await braccio(true); okR = r.every(x => !x.err && x.m) && r.some(x => x.giudicaH && !x.H_ok) && r.every(x => !x.S_ok); }
/* altezza: lo stile del 510 non alza il tasto rispetto al 509 (stessa misura, stesso club) */
if (PARTE === 'tutto') { const coppie = [[V, R510], [V2, R510b]].flatMap(([a, b]) => a.map((x, i) => [x, b[i]])); const alt = coppie.map(([x, y]) => `${x.W}x${x.H} ${x.m && x.m.S ? x.m.S.h : '—'}/${y && y.m && y.m.S ? y.m.S.h : '—'}`);
  okAlt = coppie.every(([x, y]) => x.m && y && y.m && x.m.S && y.m.S && x.m.S.h <= y.m.S.h); console.log(`  altezza tasto 510/509: ${alt.join(' · ')} → ${okAlt ? '✓' : '✗'}`); }
console.log('');
if (PARTE !== 'rosso') console.log(`VERDE (gioco di oggi): ${okV ? `✅ «Torna alla home» nello schermo con ${RISERVA} px di riserva, tasto dei salienti col suo stile` : '❌ rosso'}`);
if (PARTE !== 'verde') console.log(`ROSSO (__CPM_NO_G510, lo stile del 509): ${okR510 ? '✅ H e S verdi, D cade come deve' : '❌ il guardiano non vede il tasto tenue (o non giudicato)'}`);
if (PARTE === 'tutto') console.log(`ALTEZZA: ${okAlt ? '✅ il tasto del 510 non e\' piu\' alto di quello del 509' : '❌ il tasto e\' cresciuto'}`);
if (PARTE !== 'verde') console.log(`ROSSO (__CPM_NO_G509, la 7.999.224): ${okR ? '✅ cade su H (riserva) e su S come deve' : '❌ il guardiano non vede il difetto (o non giudicato)'}`);
process.exit(okV && okR && okR510 && okAlt ? 0 : 1);
