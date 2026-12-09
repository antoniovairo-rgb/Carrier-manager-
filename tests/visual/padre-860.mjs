#!/usr/bin/env node
/* [giro 860 · PO-1087 «Il figlio d'arte»: il padre in tribuna anche nel 3D] GUARDIANO padre-860 — percorso vero (salvataggio →
   partita → ingresso in campo), corpi 3D accesi (GLB), telefono 412x915, notte.
   Il salvataggio e' la fixture save-190 col padre in player.famiglia (come lo scrive il giro 850): volto da eroe n. 2 (carnagione scura,
   capelli neri), cosi' pelle e capelli del padre si distinguono da quelli di un corpo qualunque.
   VERDE (derby forzato dal banco, __CPM_TIPO206='derby' = partita importante):
     A nel palco VIP c'e' il corpo del padre (testimone __CPM_G860): figurina = il suo volto (n 2), chiave «volto-2», tipo «padre»;
     B lo stacco sul padre c'e' (>= 1,5 s di scena) e la sua testa sta nel quadro (|ndc| <= 0,8, davanti alla camera) a meno di 9 u;
     C pelle e capelli dalla figurina (testimone pelle-240 armato durante lo stacco): il corpo «padre» ha materiali tinti e la testa
       «neri»; scarto di colore del viso dalla figurina stampato (informativo: la soglia la tiene pelle-240);
     D il corpo sta fuori dal varco del tunnel (|x| > 4,77 in mondo, giro 245);
     E nessun errore di pagina.
   CONTROLLO «normale» (__CPM_TIPO206='normale'): nessun padre e nessuno stacco (il padre va in tribuna solo nelle partite importanti).
   ROSSO window.__CPM_NO_G860 sul derby → DEVE essere bocciato (niente corpo, niente stacco). Verde e rosso stampati per ultimi.
   «Non giudicato» = rosso. Foto del verde in docs/sviluppo/giro860/ (CPM_FOTO=0 senza foto).
   Uso: cd tests/visual && CPM_CHROME=/opt/pw-browsers/chromium node padre-860.mjs */
import fs from 'node:fs'; import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, sleep, ROOT } from './lib/harness.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const FOTO = process.env.CPM_FOTO !== '0'; const DIR = path.join(ROOT, 'docs', 'sviluppo', 'giro860'); if (FOTO) fs.mkdirSync(DIR, { recursive: true });
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const VOLTO = 2;
const PADRE = { nome: 'Marco Ferrante', cognome: 'Ferrante', nation: 'Italia', avatarId: 0, voltoEroe: VOLTO, gol: 431, assist: 120, presenze: 600, stagioni: 6,
  trofei: 3, ultimoClub: { id: 'zz-nessuno', n: 'Nessuno' }, vivaioId: null, legacyScore: 500, eta: 33, eta852: [[17, 3, 12], [22, 70, 180]] };
function salvataggio() { const sv = JSON.parse(JSON.stringify(SAVE)); const pl = sv.player || sv; pl.famiglia = { generazione: 2, padre: PADRE, avi: [] }; return sv; }
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function braccio({ nome, tipo, rosso = false, foto = false }) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, serviceWorkers: 'block' }); await installCdnRoutes(ctx);
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  await page.addInitScript(o => { window.__CPM_PRESENT = 1; window.__CPM_WALKTEST74 = 1; window.__CPM_GLB = true; window.__CPM_TOD = 'night'; window.__CPM_TIPO206 = o.tipo; window.__CPM_G860 = {};
    if (o.rosso) window.__CPM_NO_G860 = 1;
    if (!sessionStorage.getItem('g860')) { sessionStorage.setItem('g860', '1'); localStorage.setItem('cpm-v3', JSON.stringify(o.sv)); } }, { tipo, rosso, sv: salvataggio() });
  const out = { nome, rosso };
  try {
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&cpmwx=clear`, { waitUntil: 'load', timeout: 180000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 120000 }); await sleep(1200);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 60000 }); await sleep(1500);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    out.famiglia = await page.evaluate(() => { const p = window.__CPM_CAREER.snapshot(); return !!(p.famiglia && p.famiglia.padre && p.famiglia.padre.nome); });
    await page.evaluate(() => window.__CPM_CAREER.playMatch());
    const ph = () => page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
    for (let k = 0; k < 70; k++) { const p = await ph(); if (p === 'walkout') break;
      await page.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(b => b.offsetParent !== null); const x = bs.find(b => /Vedi le formazioni|Ingresso in campo|Diplomatico|Siamo pronti|Continua/i.test(b.textContent || '') && !/Salta/i.test(b.textContent || '')); if (x) x.click(); }).catch(() => {});
      await sleep(700); }
    out.walk = (await ph()) === 'walkout';
    const t0 = Date.now(); let visto = false, pelle = false, fatta = false;
    while (Date.now() - t0 < +(process.env.CPM_TMAX || 900000)) {
      const p = await ph(); if (p === 'walkout') visto = true; else if (visto) break;
      const W = await page.evaluate(() => window.__CPM_G860 ? JSON.parse(JSON.stringify(window.__CPM_G860)) : null).catch(() => null);
      if (W && W.stacco >= 0.9 && !pelle) { pelle = true; await page.evaluate(() => { window.__CPM_G240W = { chiedi: true, scena: 'partita' }; }); }
      if (W && W.stacco >= 1.3 && !fatta && foto && FOTO) { fatta = true; await page.screenshot({ path: path.join(DIR, `${nome}-padre-412.png`) }).catch(() => {}); }
      if (W && W.stacco > 2.9 && pelle) break;
      await sleep(250);
    }
    if (foto && FOTO && !fatta) await page.screenshot({ path: path.join(DIR, `${nome}-padre-412.png`) }).catch(() => {});
    await sleep(1500);
    const D = await page.evaluate(() => {
      const W = window.__CPM_G860 ? JSON.parse(JSON.stringify(window.__CPM_G860)) : null;
      const P = window.__CPM_G240W || null; const es = (P && P.esiti) || []; let corpo = null;
      for (const e of es) for (const c of (e.corpi || [])) if (c.ruolo === 'padre') corpo = c;
      let fig = null; try { fig = window.__CPM_FIG240 ? window.__CPM_FIG240(W && W.chiave, W && W.tipo) : null; } catch (e) {}
      let xw = null; try { const T = window.__CPM3D; if (T && T.scene) T.scene.traverse(o => { if (o.userData && o.userData.g860 && xw == null) { const v = new T.camera.position.constructor(); o.getWorldPosition(v); xw = [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)]; } }); } catch (e) {}
      return { W, corpo, fig, esiti: es.length, xw, vis: window.__CPM_VIS852 || null };
    });
    Object.assign(out, D);
  } catch (e) { out.errore = String(e.message).slice(0, 200); }
  out.errori = errs.slice(0, 3); await ctx.close(); return out;
}
const lab = (h) => { const n = parseInt(h, 16); const f = (c) => { c /= 255; c = c > 0.04045 ? Math.pow((c + 0.055) / 1.055, 2.4) : c / 12.92; return c; };
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b2 = f(n & 255); const X = (r * 0.4124 + g * 0.3576 + b2 * 0.1805) / 0.95047, Y = r * 0.2126 + g * 0.7152 + b2 * 0.0722, Z = (r * 0.0193 + g * 0.1192 + b2 * 0.9505) / 1.08883;
  const q = (t) => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; return [116 * q(Y) - 16, 500 * (q(X) - q(Y)), 200 * (q(Y) - q(Z))]; };
const hex = (a) => a.map(v => (v | 0).toString(16).padStart(2, '0')).join('');
function giudica(X, verde) {
  const g = [];
  if (!X || X.errore) { g.push('errore ' + (X && X.errore)); return g; }
  if (!X.famiglia) g.push('salvataggio senza padre (non giudicato)');
  if (!X.walk) g.push('ingresso in campo non raggiunto (non giudicato)');
  if (X.errori.length) g.push('errori di pagina ' + X.errori.join(' | '));
  if (!verde) return g;
  const W = X.W || {};
  if (!W.corpo) g.push('A: nessun corpo del padre nel palco VIP');
  else { if (W.n !== VOLTO) g.push(`A: figurina ${W.n}, attesa ${VOLTO}`); if (W.chiave !== 'volto-' + VOLTO || W.tipo !== 'padre') g.push(`A: chiave ${W.chiave} tipo ${W.tipo}`); }
  if (!(W.stacco >= 1.5)) g.push(`B: stacco sul padre ${W.stacco || 0} s (minimo 1,5)`);
  else { const q = W.ndc || []; if (!(Math.abs(q[0]) <= 0.8 && Math.abs(q[1]) <= 0.8 && q[2] < 1)) g.push(`B: testa fuori quadro ndc ${JSON.stringify(q)}`); if (!(W.dist < 9)) g.push(`B: camera a ${W.dist} u dal padre (tetto 9)`); }
  const C = X.corpo; if (!C) g.push(`C: il testimone pelle-240 non ha visto il padre (esiti ${X.esiti})`);
  else { if (!(C.tinti > 0)) g.push('C: pelle del padre non tinta dalla figurina'); if (C.capelli !== 'black' && !/ner|black/.test(String(C.capelli))) g.push(`C: capelli «${C.capelli}», attesi neri`);
    if (C.reso && X.fig && X.fig.p) { const a = lab(hex(C.reso)), z = lab(X.fig.p); X.dE = +Math.hypot(a[0] - z[0], a[1] - z[1], a[2] - z[2]).toFixed(1); } }
  if (!X.xw) g.push('D: posizione del corpo non letta'); else if (Math.abs(X.xw[0]) <= 4.77) g.push(`D: il padre sta nel varco del tunnel (x ${X.xw[0]})`);
  return g;
}
const V = await braccio({ nome: 'verde', tipo: 'derby', foto: true });
if (process.env.CPM_SOLO === 'verde') { await b.close(); srv.close(); console.log(JSON.stringify(V).slice(0, 3000)); console.log(giudica(V, true)); process.exit(0); }
const N = await braccio({ nome: 'normale', tipo: 'normale' });
const R = await braccio({ nome: 'rosso', tipo: 'derby', rosso: true });/* niente foto: senza stacco si fotograferebbe il campo 2D, che porta il nome del giocatore */
await b.close(); srv.close();
const gV = giudica(V, true), gN = giudica(N, false), gR = giudica(R, false);
if (N.W && (N.W.corpo || N.W.stacco)) gN.push(`normale: padre in tribuna in una partita normale (corpo ${!!N.W.corpo}, stacco ${N.W.stacco || 0})`);
const rossoBocciato = gR.length === 0 && !(R.W && R.W.corpo) && !(R.W && R.W.stacco) ? true : (gR.some(x => /non giudicato|errore/.test(x)) ? null : true);
const r2 = giudica(R, true); const rossoOk = rossoBocciato === true && r2.length > 0;
console.log('normale: ' + JSON.stringify({ W: N.W, vis: N.vis }) + (gN.length ? ' → ' + gN.join(' · ') : ' → ok'));
console.log(`rosso (__CPM_NO_G860): bocciato ${rossoOk} · ${r2.join(' · ')}`);
console.log(`verde: ${JSON.stringify({ W: V.W, pelle: V.corpo ? { capelli: V.corpo.capelli, tinti: V.corpo.tinti, reso: V.corpo.reso, px: V.corpo.px } : null, fig: V.fig && V.fig.p, dE: V.dE, xw: V.xw, vis: V.vis })}${gV.length ? ' → ' + gV.join(' · ') : ''}`);
const ok = !gV.length && !gN.length && rossoOk;
console.log(ok ? '✅ PASS padre-860 (verde verde, normale senza padre, rosso bocciato)' : '❌ FAIL padre-860');
process.exit(ok ? 0 : 1);
