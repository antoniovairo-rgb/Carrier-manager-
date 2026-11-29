#!/usr/bin/env node
/* [giro 485 PO-712, foto PO 7.999.220 «All'ingresso dal tunnel, le bandiere e sciarpe entrano nel tunnel»] SONDA e GUARDIANO sul percorso
   vero (salvataggio → partita → ingresso in campo), corpi 3D accesi, di notte a ora congelata. Una pagina nuova per scenario.
   Scenario = tipologia di stadio (forzata) × tipo d'ingresso (normale · big · derby · europea · nazionale · finale, forzato) × prestigio del
   club di casa (50 · 62 · 80 · 96: la quota della scenografia di tribuna dipendeva dal prestigio, non dalla tribuna vera).
   In TRE momenti dell'ingresso (1 · 3 · 8 s di tempo di SCENA, testimone 245) legge la SCENA dal banco (Object3D.add) e misura:
   · VOLUME: ogni pezzo del tifo (bandiere, sciarpe, striscioni, teli — etichetta userData.tifo485 — e coreografie/fumogeni del giro
     206/244 se accesi) la cui scatola in coordinate mondo entra nel volume del tunnel: x bocca ± 3,35 (la fascia esterna del tunnel, ±3,3, + 5 cm) · y 0..3,9 ·
     z dal fondo del corridoio (g411) alla linea laterale (-33,4).
   · BORDO CAMPO: pezzi del tifo la cui scatola entra in un oggetto fermo etichettato ost245 (cartelloni, panchine, pareti e pilastri del
     tunnel) — con un margine di 5 cm.
   · DALLA CAMERA: una griglia di punti sulla faccia della bocca (x ± meta' larghezza, y 0,2..3,4, z bocca + 0,3); per ogni punto un raggio
     dalla camera dell'ingresso: conta i punti in cui il primo oggetto colpito e' un pezzo del tifo (il tifo che copre la bocca).
   VERDE: zero pezzi nel volume, zero contatti a bordo campo, zero punti di bocca coperti dal tifo, in ogni scenario.
   «Non giudicato» = ROSSO: ingresso non visto · scena non catturata · bocca non dichiarata · meno di tre momenti · nessun pezzo del tifo
   censito nella scena (cieco) · griglia della bocca con meno di 40 punti.
   ROSSO (CPM_PROVA_ROSSO=1 → window.__CPM_NO_G485, il codice di prima): deve vedere pezzi del tifo nel volume del tunnel in almeno meta'
   degli scenari; esce 0 solo se li vede.
   CPM_SCENARI=tpl:tipo:prestigio,... · CPM_FOTO=0 · CPM_FOTO_DIR · CPM_TAG · CPM_SOLO_MISURA=1 · CPM_GLB=0.
   Uso: CPM_CHROME=/opt/pw-browsers/chromium PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers node misura-485.mjs */
import fs from 'node:fs'; import path from 'node:path';
import { startServer, launchBrowser, installCdnRoutes, clickByText, sleep, ROOT } from './lib/harness.mjs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const ROSSO = !!process.env.CPM_PROVA_ROSSO, GLB = process.env.CPM_GLB !== '0', TOD = process.env.CPM_TOD || 'night', TAG = process.env.CPM_TAG || (ROSSO ? 'rosso' : 'dopo');
const DIR = process.env.CPM_FOTO_DIR || path.join(ROOT, 'tests', 'visual', 'out', 'giro485'); fs.mkdirSync(DIR, { recursive: true });
const TPL = { provincia: 6000, comunale: 15000, storico_it: 40000, moderno_it: 45000, inglese: 35000, tedesco: 60000, spagnolo: 70000, francese: 30000, olandese: 25000, sudamericano: 50000, borgo: 3000, catino: 25000, mattoni: 28000, arena: 60000 };
const DEF = 'comunale:normale:62,inglese:big:49,borgo:derby:62,arena:finale:96,tedesco:europea:80,catino:nazionale:49,mattoni:big:96,provincia:normale:80,storico_it:derby:96,spagnolo:finale:62';
const PIANO = (process.env.CPM_SCENARI || DEF).split(',').map(s => { const [tpl, tipo, p] = s.split(':'); return { tpl, tipo, p: +p, nome: `${tpl}-${tipo}-p${p}` }; });
const srv = await startServer(process.env.CPM_ROOT || ROOT); const port = srv.address().port; const b = await launchBrowser();
function salvataggio(sc) { const sv = JSON.parse(JSON.stringify(SAVE)); const pl = sv.player; const w = pl.week | 0; const CL = { 49: ['spe', 'FC Spezzino', 'SPE', '#f5f5f5', '#0f0f0f', '🇮🇹', 'Lega B'], 62: ['ala', 'FC Alanya', 'ALA', '#f97316', '#15803d', '🇹🇷', 'Liga Anatolica'], 80: ['vill', 'FC Submarino', 'SUB', '#f59e0b', '#1d4ed8', '🇪🇸', 'Liga Ibérica'] }[sc.p];
  if (CL) pl.club = Object.assign({}, pl.club, { id: CL[0], n: CL[1], a: CL[2], p: sc.p, c: CL[3], c2: CL[4], nat: CL[5], lg: CL[6] });/* il club di casa vero (prestigio 49 · 62 · 80; 96 = quello del salvataggio) */
  const fin = sc.tipo === 'finale';
  pl.cup = Object.assign({}, pl.cup || {}, { active: true, eliminated: false, champion: false, results: [], round: fin ? 4 : 2 });
  pl.calendar = [{ matchday: 1300 + w, week: w, opponentName: 'FC Tyneside', opponentId: 'new', isHome: true, played: false, type: 'cup', cupRound: fin ? 4 : 2, cupRoundName: fin ? 'Finale' : 'Quarti di Finale' }].concat(pl.calendar);
  return sv; }
const censimento = () => { const S = window.__SC485, T = window.THREE; if (!S) return { err: 'scena non catturata' };
  const tun = (window.__CPM_STADI246 || {}).tunnel || null; if (!tun) return { err: 'bocca non dichiarata' };
  const W3 = window.__CPM3D; const cam = W3 && W3.camera;
  const g = tun.g411; const half = 3.0, tx = tun.x; const zBack = Math.min(tun.z0, g ? g.zEnd : tun.z0) - 0.3;
  const V = new T.Box3(new T.Vector3(tx - 3.35, 0, zBack), new T.Vector3(tx + 3.35, 3.9, -33.4));/* fascia esterna del tunnel (±3,3) + 5 cm */
  const vis = o => { for (let p = o; p; p = p.parent) if (p.visible === false) return false; return true; };
  const corpo = o => { for (let p = o; p; p = p.parent) if (p.isSkinnedMesh || p.isBone) return true; return false; };
  const tifo = o => { for (let p = o; p; p = p.parent) { const u = p.userData || {}; if (u.tifo485) return u.tifo485; if (u.coreo206) return 'coreografia'; if (u.fumo206) return 'fumogeno'; } return null; };
  const acceso = o => { const m = Array.isArray(o.material) ? o.material[0] : o.material; return !(m && m.transparent && m.opacity < 0.02); };
  S.updateMatrixWorld(true); const bb = new T.Box3(); const ost = [], tif = [], nel = []; let nTifo = 0;
  S.traverse(o => { if (!(o.isMesh || o.isSprite) || !vis(o) || corpo(o)) return; const k = o.userData && o.userData.ost245;
    if (k) { bb.setFromObject(o); ost.push({ k, b: bb.clone() }); return; }
    const t = tifo(o); if (!t || !acceso(o)) return; nTifo++; bb.setFromObject(o); if (bb.isEmpty()) return;
    const r = { t, x: [+bb.min.x.toFixed(2), +bb.max.x.toFixed(2)], y: [+bb.min.y.toFixed(2), +bb.max.y.toFixed(2)], z: [+bb.min.z.toFixed(2), +bb.max.z.toFixed(2)], o };
    tif.push(r); if (bb.intersectsBox(V)) nel.push(r); });
  const tocchi = []; for (const r of tif) { const B = new T.Box3(new T.Vector3(r.x[0], r.y[0], r.z[0]), new T.Vector3(r.x[1], r.y[1], r.z[1])); for (const q of ost) { const Q = q.b.clone().expandByScalar(-0.05); if (!Q.isEmpty() && B.intersectsBox(Q)) tocchi.push({ t: r.t, k: q.k, x: r.x, y: r.y, z: r.z }); } }
  /* dalla camera: punti sulla faccia della bocca */
  let punti = 0, coperti = 0; const chi = {};
  if (cam) { const cand = []; S.traverse(o => { if ((o.isMesh) && vis(o) && !corpo(o) && acceso(o)) cand.push(o); }); const rc = new T.Raycaster(), P = new T.Vector3(), D = new T.Vector3(); cam.updateMatrixWorld(true);
    const zf = tun.z1 + 0.3; for (let x = tx - half + 0.2; x <= tx + half - 0.2 + 1e-6; x += 0.4) for (let y = 0.2; y <= 3.41; y += 0.4) { P.set(x, y, zf); P.clone().project(cam); const n = P.clone().project(cam); if (Math.abs(n.x) > 1 || Math.abs(n.y) > 1 || n.z > 1) continue; punti++;
      D.subVectors(P, cam.position); const d = D.length(); rc.set(cam.position, D.normalize()); rc.far = d - 0.15; const H = rc.intersectObjects(cand, false); if (H.length) { const t = tifo(H[0].object); if (t) { coperti++; chi[t] = (chi[t] | 0) + 1; } } } }
  const W = window.__CPM_G245W || [];
  return { tun: { x: tx, z0: tun.z0, z1: tun.z1, stile: tun.stile, zBack: +zBack.toFixed(2) }, t: W.length ? W[W.length - 1].t : null, nTifo, nel: nel.map(r => ({ t: r.t, x: r.x, y: r.y, z: r.z })), tocchi, punti, coperti, chi,
    cam: cam ? [+cam.position.x.toFixed(1), +cam.position.y.toFixed(1), +cam.position.z.toFixed(1)] : null }; };
async function scenario(sc, vista) {
  const vp = vista === 'pc' ? { width: 1280, height: 720 } : { width: 412, height: 915 };
  const ctx = await b.newContext({ viewport: vp, serviceWorkers: 'block' }); await installCdnRoutes(ctx); const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 140)));
  await page.addInitScript(o => { window.__CPM_GLB = !!o.glb; window.__CPM_TOD = o.tod; window.__CPM_PRESENT = 1; window.__CPM_WALKTEST74 = 1; window.__CPM_G245W = []; window.__CPM_TIPO206 = o.tipo;
    if (o.tpl) { window.__CPM_STADIUM_TPL_FORCE = o.tpl; window.__CPM_STADIUM_CAP_FORCE = o.cap; } if (o.rosso) window.__CPM_NO_G485 = true;
    localStorage.setItem('cpm-v3', JSON.stringify(o.s));
    const iv = setInterval(() => { const T = window.THREE; if (!T) return; clearInterval(iv); if (T.__p485) return; T.__p485 = 1; const add = T.Object3D.prototype.add; T.Object3D.prototype.add = function () { if (this.isScene) window.__SC485 = this; return add.apply(this, arguments); }; }, 5);
  }, { s: salvataggio(sc), tpl: TPL[sc.tpl] ? sc.tpl : null, cap: TPL[sc.tpl] || 0, tod: TOD, glb: GLB, rosso: ROSSO, tipo: sc.tipo });
  const out = { nome: sc.nome, vista, foto: [], mis: [] };
  try {
    await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&cpmwx=partly`, { waitUntil: 'load', timeout: 180000 });
    await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 120000 }); await sleep(1200);
    try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 8000 }); } catch (e) {}
    await page.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 60000 }); await sleep(2000);
    try { await page.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
    await page.evaluate(() => window.__CPM_CAREER.playMatch());
    const ph = () => page.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
    for (let k = 0; k < 70; k++) { const p = await ph(); if (p === 'walkout') break;
      await page.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(b => b.offsetParent !== null); const x = bs.find(b => /Vedi le formazioni|Ingresso in campo|Diplomatico|Siamo pronti|Continua/i.test(b.textContent || '') && !/Salta/i.test(b.textContent || '')); if (x) x.click(); }).catch(() => {}); await sleep(900); }
    out.walk = (await ph()) === 'walkout';
    const tS = () => page.evaluate(() => { const W = window.__CPM_G245W || []; return W.length ? W[W.length - 1].t : 0; }).catch(() => 0);
    const fino = async t => { const t0 = Date.now(); while (Date.now() - t0 < 300000) { if ((await ph()) !== 'walkout') return false; if (await tS() >= t) return true; await sleep(150); } return false; };
    if (out.walk) out.tifo = await page.evaluate(() => window.__CPM_TIFO && window.__CPM_TIFO()).catch(() => null);
    for (const t of [1.0, 3.0, 8.0]) { if (out.walk && await fino(t)) out.mis.push(await page.evaluate(censimento));
      if (t === 1.0 && out.walk && process.env.CPM_FOTO !== '0') { const f = `${TAG}-${sc.nome}-${vista}-ingresso.png`; await page.screenshot({ path: path.join(DIR, f) }).catch(() => {}); out.foto.push(f); } }
    if (out.mis.length && !out.mis[0].err && process.env.CPM_FOTO !== '0') { const tx = out.mis[0].tun.x;
      /* l'inquadratura della foto del PO: camera bassa sul prato, di tre quarti verso la tribuna del tunnel */
      for (const [suf, cam] of [['po', { x: tx + 13, y: 1.4, z: -22, lx: tx - 3, ly: 3.2, lz: -37 }], ['fronte', { x: tx, y: 3, z: -22, lx: tx, ly: 3, lz: -38 }]]) {
        await page.evaluate(c => { window.__CPM_CAM904 = c; }, cam); await sleep(GLB ? 2500 : 1000);
        const st = await page.addStyleTag({ content: 'body *{visibility:hidden!important} canvas{visibility:visible!important}' }); const f = `${TAG}-${sc.nome}-${vista}-${suf}.png`; await page.screenshot({ path: path.join(DIR, f) }).catch(() => {}); out.foto.push(f);
        await st.evaluate(n => n.remove()).catch(() => {}); } }
  } catch (e) { out.errore = String(e.message).slice(0, 200); }
  out.errori = errs.slice(0, 3); await ctx.close(); return out; }
const R = []; const guasti = []; let nVisti = 0;
const VISTE = (process.env.CPM_VISTE || 'tel').split(',');
for (const sc of PIANO) for (const vista of VISTE) { const o = await scenario(sc, vista); R.push(o); const g = [];
  if (o.errore) g.push('errore: ' + o.errore); if ((o.errori || []).length) g.push('errori di pagina: ' + o.errori[0]);
  if (!o.walk) g.push('non giudicato: ingresso non visto');
  const M = o.mis.filter(m => !m.err); if (M.length < 3) g.push(`non giudicato: ${M.length} momenti misurati su 3` + (o.mis.find(m => m.err) ? ' (' + o.mis.find(m => m.err).err + ')' : ''));
  let nel = 0, tocchi = 0, coperti = 0, punti = 0, nT = 0;
  for (const m of M) { nel += m.nel.length; tocchi += m.tocchi.length; coperti += m.coperti; punti = Math.max(punti, m.punti); nT = Math.max(nT, m.nTifo); }
  if (M.length) { if (!nT) g.push('non giudicato: nessun pezzo del tifo censito (cieco)'); if (punti < 40) g.push(`non giudicato: ${punti} punti della bocca in quadro (minimo 40)`); }
  const pezzi = {}; for (const m of M) for (const r of m.nel) pezzi[`${r.t} x ${r.x} y ${r.y} z ${r.z}`] = 1;
  const tc = {}; for (const m of M) for (const r of m.tocchi) tc[`${r.t}↔${r.k} x ${r.x} y ${r.y} z ${r.z}`] = 1;
  Object.keys(pezzi).forEach(k => g.push('tifo nel volume del tunnel: ' + k)); Object.keys(tc).forEach(k => g.push('tifo dentro un oggetto a bordo campo: ' + k));
  if (coperti) g.push(`${coperti} punti della bocca coperti dal tifo (su ${punti}×${M.length})`);
  o.nel = nel; o.tocchi = tocchi; o.coperti = coperti; if (nel > 0) nVisti++;
  const m0 = M[0]; console.log(`${g.length ? '✗' : '✓'} ${o.nome.padEnd(26)} ${vista} · bocca ${m0 ? 'x ' + m0.tun.x + ' z ' + m0.tun.z0 + '..' + m0.tun.z1 + ' ' + m0.tun.stile : '?'} · tifo censito ${nT} · nel volume ${nel} · bordo campo ${tocchi} · bocca coperta ${coperti}/${punti} · tifo ${JSON.stringify(o.tifo && { s: o.tifo.sciarpe, b: o.tifo.bandiere, t: o.tifo.tier })}`);
  g.slice(0, 12).forEach(x => { console.log('    ' + x); }); g.forEach(x => guasti.push(o.nome + ': ' + x)); o.guasti = g; }
await b.close(); srv.close();
fs.writeFileSync(path.join(DIR, `misura-485-${TAG}.json`), JSON.stringify(R, null, 1));
if (process.env.CPM_SOLO_MISURA) { console.log(`MISURA (${TAG}) — ${R.length} scenari, ${guasti.length} voci, ${nVisti} con tifo nel volume`); process.exit(0); }
if (ROSSO) { const ng = R.filter(o => (o.guasti || []).some(x => /non giudicato|errore/.test(x))).length; const ok = R.length >= 2 && nVisti * 2 >= R.length && !ng;
  console.log(`\nBRACCIO ROSSO (__CPM_NO_G485) — tifo nel volume del tunnel in ${nVisti}/${R.length} scenari · non giudicati ${ng}`);
  console.log(ok ? 'ROSSO VISTO: il guardiano riconosce il tifo dentro il tunnel.' : 'ROSSO NON VISTO: guardiano cieco.'); process.exit(ok ? 0 : 1); }
console.log(`\nBRACCIO VERDE — ${R.length} scenari · ${guasti.length} guasti`);
const ok = R.length >= 3 && !guasti.length; console.log(ok ? 'VERDE: nessun pezzo del tifo sopra, dentro o davanti al tunnel, ne' + "'" + ' dentro gli oggetti a bordo campo.' : 'ROSSO: ' + (guasti[0] || 'meno di 3 scenari')); process.exit(ok ? 0 : 1);
