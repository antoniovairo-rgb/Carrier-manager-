#!/usr/bin/env node
/* [giro 876 · PO-1007 «Il mister a bordo campo prima del big match», pezzo 1] GUARDIANO: SCENA E COMPITO.
   Salvataggio S12 (fixtures/save-190-s12-ovr93.json): settimana 38, prima in classifica, trasferta dalla terza → peso della gara 8 (big match).
   Corpi ACCESI, telefono 412x915, window.__CPM_BC876=1 (sotto ?cpmtest=1 la funzione e' spenta senza).
   VERDE: (A) all'arrivo il compito e' assegnato DA SOLO (player.compito876 della settimana) e la scena si apre: schermo pieno
   [data-cpm=bordocampo876] con la tela 3D, testimone __CPM_BC876W pronto con 1 corpo, figurina del mister, abito «tuta», clip «idle», campo e
   panchina; dopo ~7 s di regia la camera si ferma (fine). Compito e «Ricevuto, mister» dentro lo schermo; «Salta» in alto, alto >= 36 px.
   (P) pelle del mister col metro di pelle-240 sulle luci del ritiro di giorno (stessa compensazione 'ritiro-day') <= 12.
   (E) sguardo verso il giocatore: |sguardo − mira| <= 3°. (B) «Salta» lascia la scheda nella finestra normale con lo stesso compito.
   (C) «Ricevuto, mister» chiude e segna il compito come letto (visto) nel salvataggio; (D) lo stesso seme da' lo stesso compito.
   ROSSO window.__CPM_NO_G876: nessun compito e nessuna scena. ROSSO 2 window.__CPM_NO_G684 (peso sempre 1): nessun compito (la soglia del big match
   decide davvero). Errori di pagina = rosso. Foto: out/bordocampo-876/*.png. */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const OUT = new URL('./out/bordocampo-876/', import.meta.url); fs.mkdirSync(OUT, { recursive: true });
const RAGGIO = 0.18, DE_PELLE = 12;
const RESA = process.env.CPM_RESA ? process.env.CPM_RESA.split(',').map(Number) : null;/* solo taratura */
const lab = ([r, g, bb]) => { const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; const R = f(r), G = f(g), B = f(bb);
  let x = (R * .4124 + G * .3576 + B * .1805) / .95047, y = R * .2126 + G * .7152 + B * .0722, z = (R * .0193 + G * .1192 + B * .9505) / 1.08883; const t = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116; x = t(x); y = t(y); z = t(z); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
const dE = (a, c) => { const A = lab(a), C = lab(c); return Math.hypot(A[0] - C[0], A[1] - C[1], A[2] - C[2]); };
async function misura(p) {
  await p.evaluate((rg) => { window.__CPM_G240W = { chiedi: true, scena: 'bordocampo876', esiti: [], foto: null, fotoMax: 0, raggio: rg, rif532: true }; }, RAGGIO);
  await p.waitForFunction(() => { const W = window.__CPM_G240W; return W && (W.esiti.length > 0 || W.errore); }, null, { timeout: 60000 }).catch(() => {});
  return p.evaluate(async () => { const W = window.__CPM_G240W; if (!W || !W.esiti.length) return { errore: (W && W.errore) || 'il testimone non ha risposto' }; const E = W.esiti[0];
    for (const c of E.corpi) { if (!c.nome) continue; const fg = window.__CPM_FIG240 ? (c.tipo ? window.__CPM_FIG240(c.nome, c.tipo, c.salto || 0) : window.__CPM_FIG240(c.nome)) : null; if (!fg) continue;
      c.viso = await new Promise(res => { const im = new Image(); im.onload = () => { try { const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
          const x0 = Math.floor(cv.width * .40), y0 = Math.floor(cv.height * .36), w = Math.floor(cv.width * .60) - x0, h = Math.floor(cv.height * .50) - y0, d = g.getImageData(x0, y0, w, h).data;
          const med = k => { const a = []; for (let i = k; i < d.length; i += 4) a.push(d[i]); a.sort((x, y) => x - y); return a[a.length >> 1]; }; res([med(0), med(1), med(2)]); } catch (e) { res(null); } }; im.onerror = () => res(null); im.src = fg.file; setTimeout(() => res(null), 8000); }); }
    return { corpi: E.corpi }; });
}
const srv = await startServer(); const url = `http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`; const b = await launchBrowser();
async function braccio(nome, flag) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const pe = []; page.on('pageerror', e => pe.push(String(e.message).slice(0, 160)));
  await page.addInitScript(([s, f, rs]) => { window.__CPM_BC876 = 1; if (f) window[f] = 1; if (rs) window.__CPM_RESA240 = rs; localStorage.setItem('cpm-v3', JSON.stringify(s)); }, [save, flag || null, RESA]);
  await page.goto(url, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 90000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 60000 }); await sleep(2500);
  await page.evaluate(() => window.__CPM_CAREER.dismiss()); await sleep(800);
  const R = { nome };
  const vista = () => page.evaluate(() => { const u = document.querySelector('[data-cpm="bordocampo876"]'), s = document.querySelector('[data-cpm="bordocampo876-salta"]'), m = document.querySelector('[data-cpm="bordocampo876-modale"]');
    const ok = [...document.querySelectorAll('button')].find(x => /Ricevuto, mister/.test(x.textContent || '')), cp = document.querySelector('[data-cpm="bordocampo876-compito"]');
    const vis = el => { if (!el) return null; const r = el.getBoundingClientRect(); return { y: Math.round(r.y), h: Math.round(r.height), dentro: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth }; };
    return { scena: !!u, tela: !!(u && u.querySelector('canvas')), modale: !!m, salta: vis(s), ok: vis(ok), compito: cp ? cp.innerText.replace(/\s+/g, ' ').trim() : null, w: window.__CPM_BC876W ? JSON.parse(JSON.stringify(window.__CPM_BC876W)) : null }; });
  R.c0 = await page.evaluate(() => window.__CPM_CAREER.compito876());
  if (flag) { await sleep(1500); R.A = await vista(); R.pageerror = pe; await ctx.close(); return R; }
  try { await page.waitForFunction(() => window.__CPM_BC876W && window.__CPM_BC876W.pronta, null, { timeout: 90000 }); } catch (e) {}
  try { await page.waitForFunction(() => window.__CPM_BC876W && window.__CPM_BC876W.fine, null, { timeout: 120000 }); } catch (e) {}
  await sleep(800);
  R.A = await vista();
  await page.screenshot({ path: new URL('verde-scena.png', OUT).pathname });
  const M = await misura(page); const c = (M.corpi || []).find(x => x.tipo === 'mister' || x.ruolo === 'mister');
  if (c) { const F = (c.cotta532 && c.rif532 && c.reso532) ? { rif: c.rif532, reso: c.reso532, tipo: 'ritratto' } : { rif: c.viso, reso: c.reso, tipo: 'figurina' }; R.pelle = { tipo: F.tipo, rif: F.rif, reso: F.reso, dE: (F.rif && F.reso) ? +dE(F.rif, F.reso).toFixed(1) : null }; }
  else R.pelle = { errore: M.errore || 'mister non misurato', corpi: (M.corpi || []).length };
  await sleep(1500); R.sg = await page.evaluate(() => { const u = window.__CPM_BC876W || {}; return { clip: u.sguardo0, dopo: u.sguardo, mira: u.mira }; });
  /* B · Salta */
  if (R.A.scena) { await page.click('[data-cpm="bordocampo876-salta"]'); await sleep(900); }
  R.B = await vista();
  await page.screenshot({ path: new URL('verde-salta.png', OUT).pathname });
  /* C · Ricevuto */
  await page.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /Ricevuto, mister/.test(q.textContent || '')); if (x) x.click(); }); await sleep(1200);
  R.C = await vista(); R.c1 = await page.evaluate(() => window.__CPM_CAREER.compito876());
  /* D · stesso seme, stesso compito */
  R.d1 = await page.evaluate(() => window.__CPM_CAREER.bordoCampo876(true)); await sleep(400); R.d2 = await page.evaluate(() => window.__CPM_CAREER.bordoCampo876(true));
  await page.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /Ricevuto, mister/.test(q.textContent || '')); if (x) x.click(); }); await sleep(600);
  R.pageerror = pe; await ctx.close(); return R; }
const V = await braccio('verde'), R1 = await braccio('rosso876', '__CPM_NO_G876'), R2 = await braccio('rosso684', '__CPM_NO_G684');
await b.close(); srv.close();
for (const x of [V, R1, R2]) console.log(x.nome + ' ' + JSON.stringify(x));
const es = []; let ok = true; const s = (p, t) => { es.push(`${p ? '✅' : '❌'} ${t}`); ok = ok && p; };
{ const a = V.A, w = a.w || {}, c = V.c0 || {};
  s(!!c.id && !!c.breve && c.s && c.w && c.visto === false, `A verde: compito assegnato da solo all'arrivo → ${c.id} «${c.breve}» (S.${c.s} W.${c.w}, contro ${c.opp})`);
  s(a.scena && a.tela && w.pronta && w.corpi === 1 && w.figurina && w.abito === 'tuta' && w.clip === 'idle' && w.campo && w.panchina && w.fine && w.t >= 6.9,
    `A verde: scena ${a.scena} · tela ${a.tela} · pronta ${w.pronta} · corpi ${w.corpi} · figurina ${w.figurina} · abito ${w.abito} · posa ${w.clip} · campo ${w.campo} · panchina ${w.panchina} · regia ferma a ${w.t} s`);
  s(a.compito && a.compito.includes(c.breve) && a.ok && a.ok.dentro && a.salta && a.salta.dentro && a.salta.h >= 36 && a.salta.y < 120, `A verde: compito a schermo «${a.compito}» · «Ricevuto» ${JSON.stringify(a.ok)} · «Salta» ${JSON.stringify(a.salta)}`); }
s(V.pelle && V.pelle.dE != null && V.pelle.dE <= DE_PELLE, `P verde: pelle del mister (metro di pelle-240, luci del ritiro di giorno) → ${JSON.stringify(V.pelle)} (soglia ${DE_PELLE})`);
s(V.sg && V.sg.dopo != null && V.sg.mira != null && Math.abs(V.sg.dopo - V.sg.mira) <= 3, `E verde: sguardo della clip ${V.sg && V.sg.clip}° → dopo ${V.sg && V.sg.dopo}° (mira ${V.sg && V.sg.mira}°)`);
s(!V.B.scena && V.B.modale && V.B.compito && V.B.compito.includes((V.c0 || {}).breve || '§'), `B verde: dopo «Salta» la scheda nella finestra normale (${V.B.compito})`);
s(!V.C.scena && !V.C.modale && V.c1 && V.c1.visto === true && V.c1.id === (V.c0 || {}).id, `C verde: «Ricevuto» chiude e il compito resta nel salvataggio come letto (${V.c1 && V.c1.id}, visto ${V.c1 && V.c1.visto})`);
s(V.d1 && V.d2 && V.d1.id === V.d2.id && V.d1.id === (V.c0 || {}).id, `D verde: stesso seme, stesso compito (${V.d1 && V.d1.id} · ${V.d2 && V.d2.id})`);
s(V.pageerror.length === 0, `verde: errori di pagina ${V.pageerror.length} ${JSON.stringify(V.pageerror)}`);
s(!R1.c0 && !R1.A.scena && !R1.A.modale && R1.pageerror.length === 0, `rosso __CPM_NO_G876: nessun compito (${JSON.stringify(R1.c0)}) e nessuna scena → il guardiano lo vede`);
s(!R2.c0 && !R2.A.scena && !R2.A.modale && R2.pageerror.length === 0, `rosso __CPM_NO_G684 (peso 1): nessun compito (${JSON.stringify(R2.c0)}) → la soglia del big match decide`);
console.log(es.join('\n')); console.log(ok ? 'ESITO bordocampo-876: VERDE' : 'ESITO bordocampo-876: ROSSO'); process.exit(ok ? 0 : 1);
