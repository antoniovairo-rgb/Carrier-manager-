#!/usr/bin/env node
/* [giro 862 · PO-976 «L'ufficio del mister», decisione PO 07/12 22:19 «Sì, ma più piccola»] GUARDIANO: I COLLOQUI IMPORTANTI NELL'UFFICIO.
   Salvataggio S12 (fixtures/save-190-s12-ovr93.json, professionista). Corpi ACCESI (pacchetto CGTrader), vista telefono 412x915,
   window.__CPM_UFFICIO862=1 (sotto ?cpmtest=1 la scena e' spenta senza). I colloqui si aprono col gancio di collaudo misterUfficio862(tema).
   VERDE: (A) «panchina»: schermo pieno [data-cpm=ufficio862] con la tela 3D, testimone __CPM_UFF862 pronto con 1 corpo, figurina del
   mister (pelle e capelli, giro 240), abito «giacca» (giro 573), una sola clip «idle»; le tre risposte sotto la scena, dentro lo schermo;
   «Salta» visibile in alto, dentro lo schermo, alto almeno 36 px. (B) «Salta» toglie la scena e lascia la finestra normale con la stessa
   domanda e le tre risposte. (C) un colloquio non importante (senza tema) resta nella finestra normale. (D) «fiducia»: una risposta toccata
   nell'ufficio cambia la fiducia del mister come nella finestra normale e la scena si chiude. Foto: out/ufficio-862/*.png.
   ROSSO window.__CPM_NO_G862: nessuno schermo dell'ufficio (A rosso). Errori di pagina = rosso.
   [giro 869 · PO-1090] (E) SGUARDO: la clip idle guarda a terra (>15° sotto l'orizzonte); dopo la regola delle spalle il mister guarda la camera
   (|sguardo − mira| <= 3°, sguardo564). (F) CALOTTA: testimone misuraCalotta869 (metro di pelle-240 sulla chioma cotta: mediane ritratto vs resa,
   CIE76) <= 12. Terzo braccio window.__CPM_NO_G869: testa bassa (scarto > 15°) e chioma fuori soglia; foto out/ufficio-862/*-869.png. */
import fs from 'node:fs';
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const OUT = new URL('./out/ufficio-862/', import.meta.url); fs.mkdirSync(OUT, { recursive: true });
const RAGGIO = 0.18, DE_PELLE = 12;/* stesso metro e stessa soglia di pelle-240 (lab, dE e misura copiati da li') */
const RESA = process.env.CPM_RESA ? process.env.CPM_RESA.split(',').map(Number) : null;/* solo taratura */
const lab = ([r, g, bb]) => { const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; const R = f(r), G = f(g), B = f(bb);
  let x = (R * .4124 + G * .3576 + B * .1805) / .95047, y = R * .2126 + G * .7152 + B * .0722, z = (R * .0193 + G * .1192 + B * .9505) / 1.08883; const t = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116; x = t(x); y = t(y); z = t(z); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
const dE = (a, c) => { const A = lab(a), C = lab(c); return Math.hypot(A[0] - C[0], A[1] - C[1], A[2] - C[2]); };
/* arma il testimone e aspetta l'esito; poi completa ogni corpo con la figurina (indice + immagine) */
async function misura(p, scena, fotoMax, attesa) {
  await p.evaluate(([s, fm, rg]) => { window.__CPM_G240W = { chiedi: true, scena: s || '', esiti: [], foto: fm ? [] : null, fotoMax: fm || 0, raggio: rg, rif532: true }; }, [scena || '', fotoMax || 0, RAGGIO]);
  await p.waitForFunction(() => { const W = window.__CPM_G240W; return W && (W.esiti.length > 0 || W.errore); }, null, { timeout: attesa || 60000 }).catch(() => {});
  return p.evaluate(async () => { const W = window.__CPM_G240W; if (!W || !W.esiti.length) return { errore: (W && W.errore) || 'il testimone non ha risposto' }; const E = W.esiti[0]; const cache = window.__c240 || (window.__c240 = {});
    for (const c of E.corpi) { if (!c.nome) continue; const fg = window.__CPM_FIG240 ? (c.tipo ? window.__CPM_FIG240(c.nome, c.tipo, c.salto || 0) : window.__CPM_FIG240(c.nome)) : null;/* [giro 553] lo staff ha la figurina «mister» */ if (!fg) continue; c.fig = { n: fg.n, k: fg.k, h: fg.h, p: fg.p };
      if (!cache[fg.file]) { cache[fg.file] = await new Promise(res => { const im = new Image(); im.onload = () => { try { const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
            const x0 = Math.floor(cv.width * .40), y0 = Math.floor(cv.height * .36), w = Math.floor(cv.width * .60) - x0, h = Math.floor(cv.height * .50) - y0, d = g.getImageData(x0, y0, w, h).data;
            const med = k => { const a = []; for (let i = k; i < d.length; i += 4) a.push(d[i]); a.sort((x, y) => x - y); return a[a.length >> 1]; }; res([med(0), med(1), med(2)]); } catch (e) { res(null); } }; im.onerror = () => res(null); im.src = fg.file; setTimeout(() => res(null), 8000); }); }
      c.viso = cache[fg.file]; }
    return { scena: E.scena, corpi: E.corpi, altri: E.altri, maschera: E.maschera || null, foto: W.foto || null }; });
}
const srv = await startServer(); const url = `http://localhost:${srv.address().port}/CARRIER-MANAGER-AV.html?cpmtest=1`; const b = await launchBrowser();
async function braccio(rosso, r869) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 } }); const page = await ctx.newPage(); await installCdnRoutes(page);
  const pe = []; page.on('pageerror', e => pe.push(String(e.message).slice(0, 160)));
  await page.addInitScript(([s, r, rs, r9]) => { window.__CPM_UFFICIO862 = 1; if (rs) window.__CPM_RESA240 = rs; if (r) window.__CPM_NO_G862 = 1; if (r9) window.__CPM_NO_G869 = 1; const sv = JSON.parse(JSON.stringify(s)); (sv.player || sv).coachTrust = 60; localStorage.setItem('cpm-v3', JSON.stringify(sv)); localStorage.removeItem('cpm-errlog'); }, [save, rosso, RESA, !!r869]);
  await page.goto(url, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => !!document.getElementById('root').children.length, null, { timeout: 90000 }); await sleep(1200);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 60000 }); await sleep(1500);
  await page.evaluate(() => window.__CPM_CAREER.dismiss()); await sleep(600);
  const R = { rosso, r869: !!r869 };
  const vista = () => page.evaluate(() => { const u = document.querySelector('[data-cpm="ufficio862"]'); const s = document.querySelector('[data-cpm="ufficio862-salta"]');
    const vis = el => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), dentro: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth }; };
    const risp = u ? [...u.querySelectorAll('button')].filter(x => x !== s && /^[^A-Za-z]*\S/.test(x.textContent || '') && x.textContent.length > 8 && !/Annulla|Rimanda/.test(x.textContent)) : [];
    return { ufficio: !!u, tema: u ? u.getAttribute('data-tema') : null, tela: !!(u && u.querySelector('canvas')), salta: vis(s), risposte: risp.length, risposteDentro: risp.every(x => vis(x).dentro), uff: window.__CPM_UFF862 ? JSON.parse(JSON.stringify(window.__CPM_UFF862)) : null,
      testo: (document.body.innerText.match(/«[^»]{8,90}»/) || [])[0] || null }; });
  /* A · panchina */
  R.qA = await page.evaluate(() => window.__CPM_CAREER.misterUfficio862('panchina'));
  try { await page.waitForFunction(() => window.__CPM_UFF862 && window.__CPM_UFF862.pronta, null, { timeout: rosso ? 6000 : 90000 }); } catch (e) {}
  await sleep(rosso ? 500 : 6500);
  R.A = await vista();
  if (!rosso) { const M = await misura(page, 'ufficio', 0, 30000); const c = (M.corpi || []).find(x => x.tipo === 'mister' || x.ruolo === 'mister');
    if (c) { const F = (c.cotta532 && c.rif532 && c.reso532) ? { rif: c.rif532, reso: c.reso532, tipo: 'ritratto' } : { rif: c.viso, reso: c.reso, tipo: 'figurina' }; R.pelle = { nome: c.nome, tipo: F.tipo, rif: F.rif, reso: F.reso, px: c.px, dE: (F.rif && F.reso) ? +dE(F.rif, F.reso).toFixed(1) : null, capelli: c.capelli }; } else R.pelle = { errore: M.errore || 'mister non trovato' }; }
  if (!rosso) { /* [giro 869] sguardo e calotta: si aspetta la chioma cotta misurabile (evento), poi lo sguardo dopo qualche secondo di clip */
    let C = null; const t0 = Date.now(); while (Date.now() - t0 < 60000) { await page.evaluate(() => { window.__CPM_G869W = { chiedi: true, esiti: [] }; });
      await page.waitForFunction(() => { const W = window.__CPM_G869W; return W && (W.esiti.length || W.errore); }, null, { timeout: 15000 }).catch(() => {});
      C = await page.evaluate(() => { const W = window.__CPM_G869W; return W.errore ? { errore: W.errore } : (W.esiti[0] || null); }); if (C && C.rif) break; await sleep(1500); }
    R.calotta = C ? { px: C.px, rif: C.rif, reso: C.reso, dE: (C.rif && C.reso) ? +dE(C.rif, C.reso).toFixed(1) : null, errore: C.errore || null } : { errore: 'il testimone non ha risposto' };
    R.sguardo = await page.evaluate(() => { const u = window.__CPM_UFF862 || {}; return { clip: u.sguardo0, dopo: u.sguardo, mira: u.mira869 }; });
    await page.screenshot({ path: new URL(`${r869 ? 'rosso' : 'verde'}-869.png`, OUT).pathname, clip: { x: 0, y: 0, width: 412, height: 385 } }); }
  if (r869) { R.pageerror = pe; await ctx.close(); return R; }
  await page.screenshot({ path: new URL(`${rosso ? 'rosso' : 'verde'}-panchina.png`, OUT).pathname });
  /* B · Salta */
  if (R.A.ufficio) { await page.click('[data-cpm="ufficio862-salta"]'); await sleep(900); }
  R.B = await vista();
  R.B.dialog = await page.evaluate(() => { const d = document.querySelector('[role="dialog"]'); return d ? { domanda: /mi aspettavo di più/.test(d.innerText), risposte: [...d.querySelectorAll('button')].filter(x => (x.textContent || '').length > 8 && !/Annulla/.test(x.textContent)).length } : null; });
  await page.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /^Annulla$/.test((q.textContent || '').trim())); if (x) x.click(); }); await sleep(700);
  /* C · colloquio senza tema */
  R.qC = await page.evaluate(() => window.__CPM_CAREER.misterUfficio862(null)); await sleep(1500);
  R.C = await vista();
  await page.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /^Annulla$/.test((q.textContent || '').trim())); if (x) x.click(); }); await sleep(700);
  /* D · fiducia, si risponde nell'ufficio */
  R.trust0 = await page.evaluate(() => window.__CPM_CAREER.get().coachTrust);
  R.qD = await page.evaluate(() => window.__CPM_CAREER.misterUfficio862('fiducia'));
  try { await page.waitForFunction(() => window.__CPM_UFF862 && window.__CPM_UFF862.pronta, null, { timeout: rosso ? 6000 : 90000 }); } catch (e) {}
  await sleep(rosso ? 500 : 6500);
  R.D = await vista();
  await page.screenshot({ path: new URL(`${rosso ? 'rosso' : 'verde'}-fiducia.png`, OUT).pathname });
  if (R.D.ufficio) { await page.evaluate(() => { const u = document.querySelector('[data-cpm="ufficio862"]'); const x = [...u.querySelectorAll('button')].find(q => /Grazie, mister/.test(q.textContent || '')); if (x) x.click(); }); await sleep(2600); }
  R.trust1 = await page.evaluate(() => window.__CPM_CAREER.get().coachTrust);
  R.Ddopo = await vista();
  R.pageerror = pe;
  await ctx.close(); return R; }
const V = await braccio(false), Rr = await braccio(true), R9 = await braccio(false, true);
await b.close(); srv.close();
console.log('verde ' + JSON.stringify(V)); console.log('rosso ' + JSON.stringify(Rr)); console.log('rosso869 ' + JSON.stringify(R9));
const es = []; let ok = true; const s = (p, t) => { es.push(`${p ? '✅' : '❌'} ${t}`); ok = ok && p; };
{ const a = V.A, u = a.uff || {};
  s(a.ufficio && a.tema === 'panchina' && a.tela && u.pronta && u.corpi === 1 && u.figurina && u.abito === 'tuta'/* [mister in tuta 09/12] */ && u.clip === 'idle' && u.stanza,
    `A verde: ufficio ${a.ufficio} · tema ${a.tema} · tela ${a.tela} · pronta ${u.pronta} · corpi ${u.corpi} · figurina ${u.figurina} · abito ${u.abito} · posa ${u.clip}`);
  s(a.risposte === 3 && a.risposteDentro && a.salta && a.salta.dentro && a.salta.h >= 36 && a.salta.y < 120, `A verde: tre risposte sotto la scena (${a.risposte}, dentro ${a.risposteDentro}) · «Salta» ${JSON.stringify(a.salta)}`); }
s(!V.B.ufficio && V.B.dialog && V.B.dialog.domanda && V.B.dialog.risposte === 3, `B verde: dopo «Salta» finestra normale ${JSON.stringify(V.B.dialog)} · ufficio ${V.B.ufficio}`);
s(!!V.qC && !V.C.ufficio, `C verde: colloquio senza tema fuori dall'ufficio (ufficio ${V.C.ufficio})`);
s(V.D.ufficio && V.D.tema === 'fiducia' && V.trust1 > V.trust0 && !V.Ddopo.ufficio, `D verde: risposta nell'ufficio → fiducia ${V.trust0} → ${V.trust1}, scena chiusa ${!V.Ddopo.ufficio}`);
s(V.pelle && V.pelle.dE != null && V.pelle.dE <= DE_PELLE, `pelle verde (metro di pelle-240): viso del mister contro ${V.pelle && V.pelle.tipo} → distanza ${V.pelle && V.pelle.dE} (soglia ${DE_PELLE}) ${JSON.stringify(V.pelle)}`);
{ const g = V.sguardo || {}, c = V.calotta || {};
  s(g.clip != null && g.clip > 15 && g.dopo != null && g.mira != null && Math.abs(g.dopo - g.mira) <= 3, `E verde (giro 869): sguardo della clip ${g.clip}° → dopo ${g.dopo}° (mira ${g.mira}°, scarto ammesso 3°)`);
  s(c.dE != null && c.dE <= DE_PELLE && c.px >= 1000, `F verde (giro 869): calotta ritratto ${JSON.stringify(c.rif)} → resa ${JSON.stringify(c.reso)} · distanza ${c.dE} (soglia ${DE_PELLE}) · ${c.px} px`); }
{ const g = R9.sguardo || {}, c = R9.calotta || {};
  s(g.dopo != null && g.mira != null && Math.abs(g.dopo - g.mira) > 15 && c.dE != null && c.dE > DE_PELLE, `rosso __CPM_NO_G869: testa bassa ${g.dopo}° (mira ${g.mira}°) e calotta a distanza ${c.dE} → il guardiano lo vede`);
  s(R9.pageerror.length === 0, `rosso869: errori di pagina ${R9.pageerror.length}`); }
s(V.pageerror.length === 0, `verde: errori di pagina ${V.pageerror.length} ${JSON.stringify(V.pageerror)}`);
s(!Rr.A.ufficio && !Rr.D.ufficio && !!Rr.qA, `rosso __CPM_NO_G862: nessun ufficio (A ${Rr.A.ufficio} · D ${Rr.D.ufficio}) → il guardiano lo vede`);
console.log(es.join('\n')); console.log(ok ? 'ESITO ufficio-862: VERDE' : 'ESITO ufficio-862: ROSSO'); process.exit(ok ? 0 : 1);
