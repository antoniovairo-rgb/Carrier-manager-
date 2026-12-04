#!/usr/bin/env node
/* [giro 489 · PO-708, decisione PO 29/11 «ok, ma l'aspetto deve essere quello delle figurine come nelle altre scene 3D»] GUARDIANO ritiro-489.
   Il racconto del ritiro ha il campo 3D acceso di default (campo vivo dietro ogni scheda + foto di squadra). Verde e rosso nello stesso comando.
   VERDE (nessuna bandiera), telefono 390x844, ora forzata (CPM_TOD, default day):
     A. figurine: sulla scheda della foto il testimone misuraPelle240 elenca i corpi; ogni corpo con un nome ha la testa della classe della sua
        figurina (VAR, come pelle-240) e il viso reso entro DE_PELLE (12, CIE76, la soglia del giro 225/240) dal viso della figurina campionato
        sull'IMMAGINE (riquadro x 40-60% · y 36-50%). Scena ferma: OGNI corpo. Attesi 12 corpi con figurina (portiere, nove compagni, eroe, mister).
     B. motivo della maglia: per ogni corpo di movimento la maglia ha la texture della partita (kitCG489) col motivo del club (kitPatternFor):
        sulla texture, fra i pixel della maglia, il colore del club e il secondo colore stanno ciascuno sopra QUOTA_COL (club a strisce).
     C. cartolina: «Scatta» mostra la cartolina, e dopo la scelta finale l'ultima voce del diario e' la cartolina (cartolina489), solo testo.
     D. il racconto si salta senza errori: «Vai al finale» dalla prima scheda e «Salta il racconto» dal wizard chiudono il ritiro (campDone),
        zero errori di pagina.
     E. effetti invariati: forma, morale, fatica, fiducia, chimica dopo «Testa bassa» (con la foto scattata) e dopo «Salta il racconto»
        identici al braccio rosso (racconto del giro 481, senza 3D).
   ROSSO (__CPM_NO_G489 + __CPM_RITIRO481: le bozze del giro 481, corpi dal seme e maglie a tinta unita): il guardiano deve vedere il difetto
   su A (capelli o pelle fuori), B (motivo assente) e C (nessuna cartolina). «Non giudicato» = rosso.
   Uso: node ritiro-489.mjs · CPM_SOLO=verde|rosso · CPM_TOD=day|dusk */
import { startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { attendiSalvataggio543 } from './lib/attese-543.mjs';/* [giro 560 · PO-749] si aspetta il salvataggio, non un tempo fisso */
import { apriRitiro, attendiPronta, vaiAllaFoto, clicca } from './misura-489.mjs';
import fs from 'node:fs';
fs.mkdirSync('out/g489', { recursive: true });
const DE_PELLE = 12, MIN_FIG = 12, QUOTA_COL = 0.15, TOD = process.env.CPM_TOD || 'day', SOLO = (process.env.CPM_SOLO || 'verde,rosso').split(',');
const VAR = { neri: 'black', castani: 'brown', biondi: 'blond', rossi: 'auburn', brizzolati: 'brown' };
const lab = ([r, g, bb]) => { const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; const R = f(r), G = f(g), B = f(bb);
  let x = (R * .4124 + G * .3576 + B * .1805) / .95047, y = R * .2126 + G * .7152 + B * .0722, z = (R * .0193 + G * .1192 + B * .9505) / 1.08883; const t = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116; x = t(x); y = t(y); z = t(z); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
const dE = (a, c) => { const A = lab(a), C = lab(c); return Math.hypot(A[0] - C[0], A[1] - C[1], A[2] - C[2]); };
const K = ['form', 'morale', 'fatigue', 'coachTrust', 'teamChemistry', 'campDone'];
const leggi = (page) => page.evaluate((K) => { try { const p = JSON.parse(localStorage.getItem('cpm-v3')).player; const o = {}; K.forEach(k => o[k] = p[k]); o.diario = (p.diary || []).slice(-2); return o; } catch (e) { return null; } }, K);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function braccio(nome, init) { const R = { nome, err: [] };
  /* 1. racconto intero: campo vivo → foto (figurine, maglie, scatto) → scelta «Testa bassa» */
  { const { ctx, page, err, ok } = await apriRitiro(b, port, { __CPM_GLB: true, __CPM_TOD: TOD, ...init }); try {
    R.aperto = ok; const s = await attendiPronta(page); R.stato = s;
    await page.waitForFunction(() => { const D = window.__CPM_R481_DBG; return D && D.uomini.length && D.uomini.every(u => { const h = u.av.userData.cpmNativeHair; return h && h.applied; }); }, null, { timeout: 60000 }).catch(() => {});
    /* il campo vivo si muove: due istantanee del gruppo a 1,5 s */
    const pos = () => page.evaluate(() => { const D = window.__CPM_R481_DBG; return D ? D.uomini.map(u => [u.av.position.x, u.av.position.z]) : []; });
    const p0 = await pos(); await sleep(1500); const p1 = await pos(); R.mossi = p0.filter((q, i) => p1[i] && Math.hypot(q[0] - p1[i][0], q[1] - p1[i][1]) > 0.3).length;
    R.foto = await vaiAllaFoto(page); await sleep(3000);
    /* A. figurine: tre passate, per ogni corpo la migliore (come pelle-240) */
    const corpi = {};
    for (let g = 0; g < 3; g++) { await page.evaluate(() => { window.__CPM_G240W = { chiedi: true, scena: 'ritiro', esiti: [], raggio: 0.18 }; });
      await page.waitForFunction(() => window.__CPM_G240W.esiti.length > 0, null, { timeout: 30000 }).catch(() => {});
      const E = await page.evaluate(async () => { const W = window.__CPM_G240W; const E = W.esiti[0]; if (!E) return null; const cache = window.__c489 || (window.__c489 = {});
        for (const c of E.corpi) { if (!c.nome) continue; const fg = window.__CPM_FIG240 ? window.__CPM_FIG240(c.nome, c.ruolo === 'mister' ? 'mister' : undefined) : null; if (!fg) continue; c.fig = { n: fg.n, h: fg.h, p: fg.p };
          if (!cache[fg.file]) cache[fg.file] = await new Promise(res => { const im = new Image(); im.onload = () => { try { const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
              const x0 = Math.floor(cv.width * .40), y0 = Math.floor(cv.height * .36), w = Math.floor(cv.width * .60) - x0, h = Math.floor(cv.height * .50) - y0, d = g.getImageData(x0, y0, w, h).data;
              const med = k => { const a = []; for (let i = k; i < d.length; i += 4) a.push(d[i]); a.sort((x, y) => x - y); return a[a.length >> 1]; }; res([med(0), med(1), med(2)]); } catch (e) { res(null); } }; im.onerror = () => res(null); im.src = fg.file; setTimeout(() => res(null), 8000); });
          c.viso = cache[fg.file]; }
        return E.corpi; });
      (E || []).forEach(c => { if (!c.nome) return; if (c.viso && c.reso) c.dE = +dE(c.viso, c.reso).toFixed(1); const o = corpi[c.nome]; if (!o || (c.dE != null && (o.dE == null || c.dE < o.dE))) corpi[c.nome] = c; });
      if (Object.values(corpi).length >= MIN_FIG && Object.values(corpi).every(c => c.dE != null && c.dE <= DE_PELLE)) break; await sleep(800); }
    R.corpi = Object.values(corpi).map(c => ({ nome: c.nome, ruolo: c.ruolo, fig: c.fig, capelli: c.capelli, viso: c.viso, reso: c.reso, dE: c.dE }));
    /* B. motivo della maglia, letto sulla texture della maglia di ogni corpo di movimento */
    R.maglie = await page.evaluate(() => { const D = window.__CPM_R481_DBG; if (!D) return null; const hex = h => { const s = String(h || '').replace('#', ''); return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)]; };
      const club = JSON.parse(localStorage.getItem('cpm-v3')).player.club; const atteso = (window.__CPM_kitPatternFor ? window.__CPM_kitPatternFor(club) : null) || 'solid';
      return D.uomini.filter(u => { const c = u.av.userData.chi240; return c && c.ruolo !== 'mister' && !(u.o && u.o.ruolo === 'gk'); }).map(u => { let map = null; u.av.traverse(m => { if (!m.isMesh || !m.material) return; for (const mt of (Array.isArray(m.material) ? m.material : [m.material])) if (mt && mt.name === 'HyperShirt' && mt.map) map = mt.map; });
        const k = u.av.userData.kit489 || null; const out = { nome: u.av.userData.chi240.nome, atteso, pattern: k && k.pattern, mappa: !!map, qA: 0, qB: 0 };
        if (map && map.image && map.image.getContext) { const A = hex(club.c), B = hex(club.c2), d = map.image.getContext('2d').getImageData(0, 0, map.image.width, map.image.height).data; let n = 0, a = 0, bb = 0;
          for (let i = 0; i < d.length; i += 16) { const da = Math.abs(d[i] - A[0]) + Math.abs(d[i + 1] - A[1]) + Math.abs(d[i + 2] - A[2]), db = Math.abs(d[i] - B[0]) + Math.abs(d[i + 1] - B[1]) + Math.abs(d[i + 2] - B[2]); n++; if (da < 60) a++; else if (db < 60) bb++; }
          out.qA = +(a / n).toFixed(3); out.qB = +(bb / n).toFixed(3); }
        return out; }); });
    /* C. cartolina: scatto, poi scelta finale */
    await clicca(page, 'Scatta'); await sleep(2500); R.cartolinaVista = await page.evaluate(() => !!document.querySelector('[data-cpm=cartolina489]'));
    for (let k = 0; k < 4; k++) { if (!(await clicca(page, '^Avanti →$'))) break; await sleep(700); }
    R.scelta = await clicca(page, 'Testa bassa'); await attendiSalvataggio543(page, { motivo: 'scelta finale salvata' }); R.dopoScelta = await leggi(page);
  } catch (e) { R.err.push('racconto: ' + String(e && e.message || e).slice(0, 160)); } R.err.push(...err.map(x => 'racconto: ' + x)); await ctx.close(); }
  /* D. salti: «Vai al finale» dalla prima scheda */
  { const { ctx, page, err } = await apriRitiro(b, port, { __CPM_GLB: true, __CPM_TOD: TOD, ...init }); try { await sleep(1500);
    R.vaiFinale = await clicca(page, '^Vai al finale$');
    await page.waitForFunction(() => [...document.querySelectorAll('button,[role=button],div,a')].some(x => /Testa bassa/i.test((x.textContent || '').trim()) && x.offsetParent !== null), null, { timeout: 15000 }).catch(() => {});
    R.sceltaFinale = await clicca(page, 'Testa bassa'); await attendiSalvataggio543(page, { motivo: 'scelta finale salvata (salto)' }); R.dopoFinale = await leggi(page);
  } catch (e) { R.err.push('vai al finale: ' + String(e && e.message || e).slice(0, 160)); } R.err.push(...err.map(x => 'vai al finale: ' + x)); await ctx.close(); }
  /* D/E. «Salta il racconto» dal wizard */
  { const ctx0 = await apriRitiroSenzaPartire(init); const { ctx, page, err } = ctx0; try {
    R.salta = await page.locator('button', { hasText: /Salta il racconto/i }).last().click({ timeout: 8000 }).then(() => true).catch(() => false); await attendiSalvataggio543(page, { motivo: 'racconto saltato e salvato' }); R.dopoSalta = await leggi(page);
  } catch (e) { R.err.push('salta: ' + String(e && e.message || e).slice(0, 160)); } R.err.push(...err.map(x => 'salta: ' + x)); await ctx.close(); }
  return R; }
async function apriRitiroSenzaPartire(init) {/* come apriRitiro, ma si ferma sul wizard (il tasto «Parti» non va premuto): si apre e si torna indietro non si puo', quindi si rifa' la strada */
  const { installCdnRoutes } = await import('./lib/harness.mjs'); const { SAVE489 } = await import('./misura-489.mjs');
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: 'block' }); await installCdnRoutes(ctx); const page = await ctx.newPage(); const err = [];
  page.on('pageerror', e => err.push(String(e.message).slice(0, 200)));
  await page.addInitScript(o => { localStorage.setItem('cpm-v3', JSON.stringify(o.s)); localStorage.setItem('cpm-intro-seen', '1'); Object.assign(window, o.w || {}); }, { s: SAVE489, w: { __CPM_GLB: true, ...init } });
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(2500);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 3000 }); } catch (e) {} await sleep(1500); if (await clicca(page, '^Non ora$')) await sleep(900);
  for (let k = 0; k < 6; k++) { if (await page.locator('button', { hasText: /Salta il racconto/i }).count()) break; try { await page.locator('button', { hasText: /Avvia Stagione/i }).last().click({ timeout: 8000 }); } catch (e) {} await sleep(1500); }
  return { ctx, page, err }; }
const out = {};
if (SOLO.includes('verde')) out.verde = await braccio('verde', {});
if (SOLO.includes('rosso')) out.rosso = await braccio('rosso', { __CPM_NO_G489: 1, __CPM_RITIRO481: 1 });
await b.close(); srv.close();
fs.writeFileSync('out/g489/ritiro-489.json', JSON.stringify(out, null, 1));
/* giudizi */
const giudicaA = (R) => { const ko = []; const L = (R.corpi || []).filter(c => c.fig && c.viso); if (L.length < MIN_FIG) ko.push(`corpi con figurina misurati ${L.length} < ${MIN_FIG}`);
  L.forEach(c => { if (VAR[c.fig.h] !== c.capelli) ko.push(`${c.nome}: figurina «${c.fig.h}», testa 3D «${c.capelli}»`); if (!(c.dE <= DE_PELLE)) ko.push(`${c.nome}: viso ${c.reso} contro figurina ${c.viso} → ${c.dE}`); }); return ko; };
const giudicaB = (R) => { const ko = []; const M = R.maglie || []; if (M.length < 9) ko.push(`maglie lette ${M.length} < 9`);
  M.forEach(m => { if (m.atteso === 'solid') ko.push(`${m.nome}: il club di prova non ha motivo (atteso «${m.atteso}»): prova non valida`); else if (!m.mappa || m.pattern !== m.atteso || !(m.qA >= QUOTA_COL && m.qB >= QUOTA_COL)) ko.push(`${m.nome}: motivo «${m.pattern}» (atteso «${m.atteso}») · mappa ${m.mappa} · colori ${m.qA}/${m.qB}`); }); return ko; };
const giudicaC = (R) => { const ko = []; const d = (R.dopoScelta && R.dopoScelta.diario) || []; const c = d.find(x => x && x.cartolina489); if (!R.cartolinaVista) ko.push('cartolina non mostrata dopo «Scatta»'); if (!c) ko.push('nessuna cartolina nel diario'); else if (/data:|base64|<img/i.test(JSON.stringify(c))) ko.push('la cartolina del diario contiene un\'immagine'); return ko; };
const g = []; const stampa = (n, R) => { if (!R) return; console.log(`${n.toUpperCase()} (ora ${TOD}): aperto ${R.aperto} · corpi ${R.stato && R.stato.corpi} · figurine ${R.stato && R.stato.figurine} · in moto ${R.mossi} · foto ${R.foto} · cartolina ${R.cartolinaVista}`);
  (R.corpi || []).forEach(c => console.log(`   ${String(c.nome).padEnd(20)} ${String(c.ruolo).padEnd(9)} figurina ${c.fig ? c.fig.h : '-'} / testa ${c.capelli} · viso ${c.viso} reso ${c.reso} → dE ${c.dE}`));
  (R.maglie || []).slice(0, 3).forEach(m => console.log(`   maglia ${m.nome}: ${m.pattern} (atteso ${m.atteso}) colori ${m.qA}/${m.qB}`));
  console.log(`   effetti: racconto ${JSON.stringify(R.dopoScelta && K.map(k => R.dopoScelta[k]))} · finale ${JSON.stringify(R.dopoFinale && K.map(k => R.dopoFinale[k]))} · salta ${JSON.stringify(R.dopoSalta && K.map(k => R.dopoSalta[k]))}`); };
stampa('verde', out.verde); stampa('rosso', out.rosso);
if (out.verde) { const V = out.verde, add = x => g.push('verde · ' + x);
  if (!V.aperto || !V.stato || !V.stato.pronta) add('non giudicato — campo del ritiro mai pronto'); if (!(V.mossi >= 6)) add(`campo vivo: solo ${V.mossi} corpi in moto in 1,5 s`); if (!V.foto) add('scheda della foto non raggiunta');
  giudicaA(V).forEach(x => add('A ' + x)); giudicaB(V).forEach(x => add('B ' + x)); giudicaC(V).forEach(x => add('C ' + x));
  if (!(V.dopoScelta && V.dopoScelta.campDone)) add('D racconto intero: ritiro non chiuso'); if (!(V.vaiFinale && V.dopoFinale && V.dopoFinale.campDone)) add('D «Vai al finale»: ritiro non chiuso'); if (!(V.salta && V.dopoSalta && V.dopoSalta.campDone)) add('D «Salta il racconto»: ritiro non chiuso');
  V.err.forEach(x => add('D errore di pagina: ' + x)); }
if (out.verde && out.rosso) { const V = out.verde, Ro = out.rosso;
  for (const [k, nm] of [['dopoScelta', 'racconto + «Testa bassa»'], ['dopoFinale', '«Vai al finale» + «Testa bassa»'], ['dopoSalta', '«Salta il racconto»']]) { const a = V[k], c = Ro[k]; if (!a || !c) { g.push(`E ${nm}: non giudicato`); continue; } K.forEach(f => { if (a[f] !== c[f]) g.push(`E ${nm}: ${f} verde ${a[f]} · rosso ${c[f]}`); }); } }
if (out.rosso) { const Ro = out.rosso, add = x => g.push('rosso · ' + x);
  if (!giudicaA(Ro).length) add('A il difetto non si vede (figurine giuste anche nel rosso)'); if (!giudicaB(Ro).length) add('B il difetto non si vede (motivo presente anche nel rosso)'); if (!giudicaC(Ro).length) add('C il difetto non si vede (cartolina presente anche nel rosso)'); }
if (g.length) { console.log('❌ ritiro-489'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ ritiro-489 verde (e il rosso si vede)');
