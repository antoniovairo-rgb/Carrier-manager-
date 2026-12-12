#!/usr/bin/env node
/* [giro 573 · PO-648, decisione PO 04/12 18:08 «Giacca in partita, tuta in ritiro»] SONDA E GUARDIANO DELL'ABITO DEL MISTER.
   Corpi accesi (GLB), notte congelata. Tre scene, i materiali LETTI vivi dai corpi (non la dichiarazione):
     · PANCHINA (partita vera dal salvataggio save-190 col prepartita, come misura-553): i quattro dello staff, testimone __CPM_MISTER553().abito;
     · PREMIAZIONE (league, stessa pagina): il mister della cerimonia;
     · RITIRO (racconto vero, scena «mister» forzata dal banco __CPM_R518_FORZA): il mister del ritiro (__CPM_R481_DBG).
   Giudizio (CPM_GIUDICA=1, uscita 1 se rosso):
     G  panchina (4) e premiazione: abito «giacca», maglia dipinta (giacca, revers, camicia, cravatta), maniche e gambe vestite
        (trame ricolorate con la maschera per la pelle), fascia della vita dei calzoncini, pelle delle mani applicata;
     T  ritiro: abito «tuta», maglia dipinta, maniche, gambe, fascia della vita;
     K  la cravatta dello staff di casa e del mister della premiazione e' quella del club dell'eroe, diversa da quella degli ospiti
        quando i due club hanno colori diversi;
     P  la pelle: sulle mani del mister la tinta della figurina c'e' (pixel di pelle tinti), sulle maniche no (maschera letta dallo shader);
   «Non giudicato» (staff, premiazione o mister del ritiro non trovati) = rosso.
   Braccio rosso: CPM_ROSSO=1 arma __CPM_NO_G573 (la tinta unita di prima): G e T devono cadere.
   Foto (CPM_FOTO=0 per non farle): out/misura-573/, corpo intero e mezzo busto. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { apriIngresso526 } from './misura-526.mjs';
import { apriRitiro, attendiPronta } from './misura-489.mjs';
if (!process.env.CPM_CHROME) process.env.CPM_CHROME = '/opt/pw-browsers/chromium';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROSSO = !!process.env.CPM_ROSSO, TAG = process.env.CPM_TAG || (ROSSO ? 'rosso' : 'verde'), FOTO = process.env.CPM_FOTO !== '0', GIUDICA = !!process.env.CPM_GIUDICA;
const SCENE = (process.env.CPM_SCENE || 'partita,ritiro').split(',');
const OUT = path.join(__dirname, 'out', 'misura-573'); fs.mkdirSync(OUT, { recursive: true });
const R581 = process.env.CPM_ROSSO === '581'; /* [giro 581 PO-766] braccio rosso del solo 581: abito del 573 (pantaloni aderenti, disegno a 512) */
/* [mister in tuta · decisione PO 09/12] il mister veste la tuta in panchina e in premiazione. CPM_GIACCA=1 arma __CPM_NO_GTUTA e giudica la
   giacca (i guardiani abito-573/581: il disegno della giacca vive ancora per il padre e la beneficenza). CPM_ROSSO=tuta arma __CPM_NO_GTUTA
   ma giudica la tuta: deve cadere su G (abito giacca) e su M (mappe del busto a 1024 calcolate). */
const GIACCA = !!process.env.CPM_GIACCA, RT = process.env.CPM_ROSSO === 'tuta', RM = process.env.CPM_ROSSO === 'mani' /* [mani nude 12/12] arma __CPM_NO_GMANI: deve cadere su H */, ATT = GIACCA ? 'giacca' : 'tuta';
const FLAG = [...(R581 ? ['__CPM_NO_G581'] : RM ? ['__CPM_NO_GMANI'] : RT ? ['__CPM_NO_GTUTA'] : ROSSO ? ['__CPM_NO_G573'] : []), ...(GIACCA && !RT ? ['__CPM_NO_GTUTA'] : [])];
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const rossi = [], rec = { braccio: TAG, panchina: [], premiazione: null, ritiro: null, errori: [] };
const testim = p => p.evaluate(() => window.__CPM_MISTER553 ? window.__CPM_MISTER553() : null).catch(() => null);
const scatta = async (p, t, dx, dy, dz, ly, nome) => { await p.evaluate(c => { window.__CPM_CAM904 = c; }, { x: t[0] + dx, y: t[1] + dy, z: t[2] + dz, lx: t[0], ly: t[1] + ly, lz: t[2] }); await sleep(2600); fs.writeFileSync(path.join(OUT, nome), await p.screenshot()); return nome; };
if (SCENE.includes('partita')) {
  const { ctx, p, err } = await apriIngresso526(b, port, FLAG, 'night');
  try {
    await p.waitForFunction(() => window.__CPM_BENCH293 && typeof window.__CPM_MISTER553 === 'function', null, { timeout: 120000 }).catch(() => {});
    const t0 = Date.now(); let m = null;
    while (Date.now() - t0 < 240000) { m = await testim(p); const pb = Array.isArray(m) ? m.filter(x => x.tipo === 'panchina') : []; if (pb.length >= 4 && pb.every(x => x.testa && x.testa.pronta)) break; await sleep(3000); }
    await p.addStyleTag({ content: '[data-cpm="voci"],button{visibility:hidden!important}' }).catch(() => {});
    await p.evaluate(() => { window.__CPM_AUTOPLAY && window.__CPM_AUTOPLAY(false); window.__CPM_FORCE_SIT && window.__CPM_FORCE_SIT(0, true); }).catch(() => {});
    await sleep(2500); m = await testim(p);
    for (const s of (Array.isArray(m) ? m : []).filter(x => x.tipo === 'panchina')) {
      const q = { chi: s.chi, abito: s.abito, m553: s.m553 && s.m553.n };
      /* la panchina guarda +z; davanti, a 1,1 u, c'e' il pannello del dugout: il busto si fotografa da 0,95 u, il corpo intero di tre quarti lungo la fila */
      if (FOTO && s.pos) { const lato = s.pos[0] < 0 ? 1 : -1; q.foto = [await scatta(p, s.pos, lato * 1.6, 0.2, 0.9, -0.75, `${TAG}-panchina-${s.chi}-intero.png`), await scatta(p, s.pos, 0, -0.2, 0.95, -0.32, `${TAG}-panchina-${s.chi}-busto.png`)];
        if (process.env.CPM_PROVE && /casa-mister/.test(s.chi)) for (const [i, v] of [[2.3, -0.45, 0.85], [-2.3, -0.45, 0.85], [1.6, 0.2, 0.9], [-1.6, 0.2, 0.9]].entries()) await scatta(p, s.pos, v[0], v[1], v[2], -0.75, `${TAG}-prova${i}.png`); }
      rec.panchina.push(q); console.log(JSON.stringify({ scena: 'panchina', ...q }));
    }
    await p.evaluate(() => { try { delete window.__CPM_CAM904; } catch (e) { window.__CPM_CAM904 = null; } window.__CPM_CER_HOLD = 1; window.__CPM_CERCAM192 = 'mister'; window.__CPM_FORCE_CEREMONY && window.__CPM_FORCE_CEREMONY({ kind: 'league' }); }).catch(() => {});
    const t1 = Date.now(); let pr = null;
    while (Date.now() - t1 < 90000) { const mm = await testim(p); pr = (Array.isArray(mm) ? mm : []).find(x => x.chi === 'premiazione') || null; if (pr && (pr.tipo === 'attore' || (pr.testa && pr.testa.pronta))) break; await sleep(2000); }
    if (pr) { await sleep(3000); const mm = await testim(p); pr = (Array.isArray(mm) ? mm : []).find(x => x.chi === 'premiazione') || pr;
      const insegui = async (fx, fz, fy, ly, nome) => { for (let k = 0; k < 12; k++) { await p.evaluate(([fx, fz, fy, ly]) => { const m = window.__CPM_MISTER553 && window.__CPM_MISTER553(); const q = Array.isArray(m) && m.find(x => x.chi === 'premiazione'); if (!q || !q.pos) return; const t = q.pos;
          window.__CPM_CAM904 = { x: t[0] + fx, y: t[1] + fy, z: t[2] + fz, lx: t[0], ly: t[1] + ly, lz: t[2] }; }, [fx, fz, fy, ly]); await sleep(200); } fs.writeFileSync(path.join(OUT, nome), await p.screenshot()); return nome; };
      if (FOTO && pr.pos) { await insegui(2.0, 2.0, -0.6, -0.75, `${TAG}-premiazione-intero.png`); await insegui(0.85, 0.85, -0.2, -0.3, `${TAG}-premiazione-busto.png`); }
      rec.premiazione = { chi: 'premiazione', tipo: pr.tipo, abito: pr.abito, m553: pr.m553 && pr.m553.n }; console.log(JSON.stringify({ scena: 'premiazione', ...rec.premiazione }));
    }
    rec.mappe1024 = await p.evaluate(() => window.__CPM_MAPPE1024 | 0).catch(() => null); console.log(JSON.stringify({ mappe1024: rec.mappe1024 }));
  } catch (e) { rec.errori.push('partita: ' + String(e && e.message || e).slice(0, 160)); }
  rec.errori.push(...err.map(x => 'partita: ' + x)); await ctx.close();
}
if (SCENE.includes('ritiro')) {
  const init = { __CPM_TOD: 'day', __CPM_R518_FORZA: ['mister'] }; FLAG.forEach(k => { init[k] = 1; });
  const { ctx, page, err } = await apriRitiro(b, port, { __CPM_GLB: true, ...init }, { viewport: { width: 412, height: 838 }, deviceScaleFactor: 1 });
  try {
    await attendiPronta(page);
    await page.waitForFunction(() => { const D = window.__CPM_R481_DBG; return D && D.uomini.length && D.uomini.every(u => { const h = u.av.userData.cpmNativeHair; return h && h.applied; }); }, null, { timeout: 60000 }).catch(() => {});
    await sleep(3000);
    const leggi = () => page.evaluate(() => { const D = window.__CPM_R481_DBG; if (!D) return null; const u = D.uomini.find(x => x.o && x.o.ruolo === 'mister'); if (!u) return { trovato: false, ruoli: D.uomini.map(x => x.o && x.o.ruolo) };
      const vis = u.av, U = vis.userData || {}; const A = { abito: U.abito573 ? U.abito573.abito : null, giacca: U.abito573 ? U.abito573.giacca : null, maglia: 0, maniche: 0, gambe: 0, vita: 0, pelleMani: 0, maschera: 0 };
      vis.traverse(o => { if (!o.isMesh || !o.material) return; (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (!m) return; const n = m.name || '', ud = (m.map && m.map.userData) || {};
        if (n === 'HyperShirt' && ud.disegnati573 > 0) A.maglia++; else if (n === 'Material.001' && ud.vestiti573 > 0) { A.maniche++; if (m.userData && m.userData.pelle225) A.pelleMani++; } else if (/^HyperLeg/.test(n) && ud.vestiti573 > 0) { A.gambe++; const G = o.geometry, P = G && G.attributes.position; if (G && G.userData && G.userData.pantaloni581 > 0) A.larghi = (A.larghi || 0) + 1;
          if (P) { let sx = 0, sz = 0, k = 0; const ii = []; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y > 0.12 && y < 0.20) { sx += P.getX(i); sz += P.getZ(i); k++; ii.push(i); } } if (k) { sx /= k; sz /= k; let rr = 0; ii.forEach(i => { rr += Math.hypot(P.getX(i) - sx, P.getZ(i) - sz); }); A.caviglia = Math.max(A.caviglia || 0, +(rr / k).toFixed(3)); } } }
        if (n === 'HyperShirt' && ud.disegnati573 > 0) A.campioni = ud.campioni581 || 1;
        else if (n === 'HyperShorts' && m.customProgramCacheKey && /^vita573/.test(m.customProgramCacheKey())) A.vita++; if (m.map && typeof _MASC573 !== 'undefined' && _MASC573 && _MASC573.get(m.map)) A.maschera++; }); });
      vis.updateMatrixWorld(true); const p = new THREE.Vector3(); vis.getWorldPosition(p); return { trovato: true, abito: A, pos: [p.x, p.y, p.z], ry: vis.rotation.y, fig: U.chi240 || null }; });
    let r = await leggi();
    if (FOTO && r && r.trovato) {
      /* camera nostra, un fotogramma disegnato e letto nello stesso compito (la regia del ritiro riscrive la sua ad ogni fotogramma) */
      const foto = async (dist, alt, ly, fov, nome) => { const d = await page.evaluate(([dist, alt, ly, fov]) => { const D = window.__CPM_R481_DBG; const u = D.uomini.find(x => x.o && x.o.ruolo === 'mister'); const v = u.av; const P = new THREE.Vector3(); v.getWorldPosition(P);
        const f = new THREE.Vector3(Math.sin(v.rotation.y), 0, Math.cos(v.rotation.y)); const cam = D.cam.clone(); cam.fov = fov; cam.position.set(P.x + f.x * dist, P.y + alt, P.z + f.z * dist); cam.lookAt(P.x, P.y + ly, P.z); cam.updateProjectionMatrix();
        D.renderer.render(D.scene, cam); return D.renderer.domElement.toDataURL('image/png'); }, [dist, alt, ly, fov]).catch(() => null);
        if (d) fs.writeFileSync(path.join(OUT, nome), Buffer.from(d.split(',')[1], 'base64')); return d ? nome : null; };
      r.foto = [await foto(3.4, 1.05, 0.95, 40, `${TAG}-ritiro-intero.png`), await foto(1.4, 1.45, 1.35, 40, `${TAG}-ritiro-busto.png`)];
    }
    rec.ritiro = r; console.log(JSON.stringify({ scena: 'ritiro', ...r }));
  } catch (e) { rec.errori.push('ritiro: ' + String(e && e.message || e).slice(0, 160)); }
  rec.errori.push(...err.map(x => 'ritiro: ' + x)); await ctx.close();
}
/* giudizio */
const vestito = (A, abito) => { const r = []; if (!A) return ['nessuna lettura dei materiali'];
  if (A.abito !== abito) r.push(`abito ${A.abito} invece di ${abito}`); if (!(A.maglia >= 1)) r.push('maglia non dipinta'); if (!(A.maniche >= 1)) r.push('maniche corte (braccia non vestite)');
  if (!(A.gambe >= 1)) r.push('gambe non vestite (calzoncini e calzettoni)'); if (!(A.vita >= 1)) r.push('calzoncini interi sopra i pantaloni'); if (!(A.maschera >= 2)) r.push(`maschera della pelle su ${A.maschera} materiali`);
  /* [giro 581 PO-766] L pantaloni da abito (raggio alla caviglia >= 0,055 contro 0,039 della gamba nuda, due gambe allargate) · S disegno della giacca a 4 campioni per texel */
  if (!(A.larghi >= 2) || !(A.caviglia >= 0.055)) r.push(`L pantaloni aderenti: gambe allargate ${A.larghi || 0}, caviglia ${A.caviglia}`); if (abito === 'giacca' && !(A.campioni >= 4)) r.push(`S disegno della giacca a ${A.campioni || 0} campioni per texel`);
  /* [giro 581 PO-766] D camicia, cravatta e giacca coi dettagli: nodo e righe della cravatta, colletto a punte, tacca e asola dei revers, pochette */
  if (abito === 'giacca') { const D = A.dettagli || {}; const manca = ['cravatta', 'righe', 'colletto', 'revers', 'pochette'].filter(k => !(D[k] > 0)); if (manca.length) r.push(`D dettagli assenti: ${manca.join(', ')}`); } return r; };
if (SCENE.includes('partita')) {
  if (rec.panchina.length < 4) rossi.push(`G panchina: ${rec.panchina.length} staff su 4 (non giudicato)`);
  rec.panchina.forEach(x => vestito(x.abito, ATT).forEach(m => rossi.push(`G panchina ${x.chi}: ${m}`)));
  rec.panchina.forEach(x => { if (x.abito && !(x.abito.pelleMani >= 1) && !ROSSO) rossi.push(`P panchina ${x.chi}: pelle delle mani non applicata`); });
  if (!rec.premiazione) rossi.push('G premiazione: mister non trovato (non giudicato)'); else vestito(rec.premiazione.abito, ATT).forEach(m => rossi.push(`G premiazione: ${m}`));
  /* [mani nude 12/12, «Perché ha i guanti?»] H: le due maniche lasciano pelle anche il dorso della mano (zona presa dalle ossa della mano) */
  [...rec.panchina, ...(rec.premiazione ? [rec.premiazione] : [])].forEach(x => { if (x.abito && !(x.abito.mani >= 2)) rossi.push(`H ${x.chi}: dorso della mano vestito (maniche con la mano: ${x.abito.mani || 0})`); });
  if (!GIACCA && rec.mappe1024 !== 0) rossi.push(`M mappe del busto a 1024 calcolate in partita: ${rec.mappe1024}`);
  const casa = rec.panchina.find(x => /^casa-/.test(x.chi)), osp = rec.panchina.find(x => /^ospiti-/.test(x.chi));
  if (!ROSSO && casa && osp && casa.abito && osp.abito) { if (!casa.abito.cravatta || casa.abito.cravatta === osp.abito.cravatta) rossi.push(`K cravatte uguali o assenti: casa ${casa.abito.cravatta} ospiti ${osp.abito.cravatta}`);
    if (rec.premiazione && rec.premiazione.abito && rec.premiazione.abito.cravatta !== casa.abito.cravatta) rossi.push(`K premiazione: cravatta ${rec.premiazione.abito.cravatta} diversa da quella di casa ${casa.abito.cravatta}`); }
}
if (SCENE.includes('ritiro')) { const r = rec.ritiro; if (!r || !r.trovato) rossi.push(`T ritiro: mister non trovato (non giudicato) ${JSON.stringify(r && r.ruoli || null)}`); else vestito(r.abito, 'tuta').forEach(m => rossi.push(`T ritiro: ${m}`)); }
if (rec.errori.length) rossi.push(`errori di pagina: ${rec.errori.slice(0, 2).join(' | ')}`);
rec.rossi = rossi; fs.writeFileSync(path.join(OUT, `${TAG}.json`), JSON.stringify(rec, null, 1));
await b.close(); srv.close();
console.log(`\nmisura-573 braccio ${ROSSO ? 'ROSSO' : 'VERDE'}: ${rossi.length ? rossi.length + ' rossi' : 'nessun rosso'}`); rossi.forEach(x => console.log('  ✗ ' + x));
if (GIUDICA) {
  if (!ROSSO && rossi.length) { console.log('ESITO: ROSSO (il verde deve passare)'); process.exit(1); }
  if (R581) { const L = rossi.filter(x => /: L pantaloni/.test(x)).length, S = rossi.filter(x => /: S disegno/.test(x)).length, Dd = rossi.filter(x => /: D dettagli/.test(x)).length, altri = rossi.filter(x => !/: [LSD] /.test(x));
    console.log(`braccio 581: L ${L} · S ${S} · D ${Dd} · altri ${altri.length}`); if (!(L >= 6 && S >= 5 && Dd >= 5) || altri.length) { console.log('ESITO: ROSSO (il braccio 581 doveva cadere su L e S di ogni corpo, e solo li\')'); process.exit(1); } console.log('ESITO: VERDE'); process.exit(0); }
  if (RM) { const H = rossi.filter(x => /^H /.test(x)).length, altri = rossi.filter(x => !/^H /.test(x)); console.log(`braccio mani: H ${H} · altri ${altri.length}`);
    if (!(H >= 5) || altri.length) { console.log('ESITO: ROSSO (il braccio mani doveva cadere su H per i cinque, e solo li\')'); process.exit(1); } console.log('ESITO: VERDE'); process.exit(0); }
  if (RT) { const G = rossi.filter(x => /^G .*abito giacca invece di tuta/.test(x)).length, M = rossi.filter(x => /^M /.test(x)).length; console.log(`braccio tuta: G ${G} · M ${M}`);
    if (!(G >= 5 && M >= 1)) { console.log('ESITO: ROSSO (il braccio tuta doveva cadere su G per panchina e premiazione e su M)'); process.exit(1); } console.log('ESITO: VERDE'); process.exit(0); }
  if (ROSSO && !(rossi.some(x => /^G /.test(x)) && (!SCENE.includes('ritiro') || rossi.some(x => /^T /.test(x))))) { console.log('ESITO: ROSSO (il braccio rosso doveva cadere su G e T: lo strumento non vede)'); process.exit(1); }
  if (ROSSO && rossi.some(x => /non giudicato/.test(x))) { console.log('ESITO: ROSSO (il braccio rosso non e\' stato giudicato)'); process.exit(1); }
  console.log('ESITO: VERDE');
}
