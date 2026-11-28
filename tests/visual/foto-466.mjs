#!/usr/bin/env node
/* [giro 466 · PO-700] FOTO per il PO (non guardiano): teste nostre (MakeHuman CC0, window.__CPM_TESTE466) contro la resa di main.
   Formato dei giri 445/454/461: figurina | davanti | di lato | tre quarti da dietro | da dietro, all'ingresso in campo, GLB acceso, ora
   congelata (notte e giorno), stesso salvataggio dei giri precedenti (misura-412). Piu' un primo piano in partita (fase playing) e i due
   mister in panchina (corpo della panchina con la testa nostra data dal banco: window.__CPM_TESTE466_APPLICA, solo prototipo).
   Bracci: «main» (interruttore spento = gioco di oggi) e «466» (interruttore acceso).
   CPM_TODS=night,day · CPM_BRACCI=main,466 · CPM_SOLO=elenco (stampa solo le schede dei 22) · uscita out/g466/foto */
import { startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { apriIngresso } from './misura-412.mjs';
import fs from 'node:fs';
/* sei giocatori, uno per tipo chiesto dal PO; a chi non ha nel salvataggio la figurina del tipo, la figurina la da' il banco
   (stesso meccanismo dei giri 445/454/461: il numero e' quello del manifest delle figurine) */
export const NOMI466 = JSON.parse(process.env.CPM_NOMI466 || 'null') || {};
export const MISTER466 = (process.env.CPM_MISTER466 || '87,7').split(',').map(Number);
export const VISTE = [['davanti', 0], ['di lato', Math.PI / 2], ['tre quarti da dietro', Math.PI * 0.8], ['da dietro', Math.PI]];
const D = process.env.CPM_OUT466 || 'out/g466/foto'; fs.mkdirSync(D, { recursive: true });

export async function apri466(b, port, braccio, tod, vp) {
  const mappa = Object.keys(NOMI466).length ? NOMI466 : true;
  const bb = { newContext: async o => { const c = await b.newContext(o); await c.addInitScript(([m, d, on]) => { window.__CPM_TESTE466 = on ? m : false; if (!on) window.__CPM_COACH_SPIA466 = 1; if (d) window.__CPM_DBG466 = 1; }, [mappa, !!process.env.CPM_DBG466, braccio === '466']); return c; } };
  process.env.CPM_TOD = tod; const r = await apriIngresso(bb, port, [], vp || { width: 1000, height: 640 });
  if (r.ok && braccio === '466') await r.p.waitForFunction(() => (window.__CPM_T466 || []).length >= 20, null, { timeout: 60000 }).catch(() => {});
  await sleep(1500); return r;
}
/* uno scatto per vista di un corpo (cercato per nome o passato come oggetto), con gli altri corpi nascosti */
export async function viste(p, chi, file, titolo, figN) {
  const url = await p.evaluate(async ([chi, titolo, V, figN]) => { const T = THREE, D = window.__CPM3D, S = D.scene, R = D.renderer; let o = null;
    if (typeof chi === 'string') S.traverseVisible(x => { if (!o && x.userData && x.userData.chi240 && x.userData.chi240.nome === chi) o = x; }); else o = window.__CPM_OGG466 && window.__CPM_OGG466[chi.i];
    if (!o) return null; S.updateMatrixWorld(true); let head = null; o.traverse(b => { if (b.isBone && /^head$/i.test(b.name) && !head) head = b.getWorldPosition(new T.Vector3()); }); if (!head) return null;
    const mie = new Set(); o.traverse(x => mie.add(x)); const altri = []; S.traverseVisible(x => { if ((x.isSkinnedMesh || (x.isMesh && x.material && !Array.isArray(x.material) && x.material.depthTest === false)) && !mie.has(x)) altri.push(x); }); altri.forEach(x => x.visible = false);
    let ry = 0; { let r = o; const q = new T.Quaternion(); r.getWorldQuaternion(q); const f = new T.Vector3(0, 0, 1).applyQuaternion(q); ry = Math.atan2(f.x, f.z); }
    const gl = R.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight; const shots = [];
    for (const [, a] of V) { const fw = new T.Vector3(Math.sin(ry + a), 0, Math.cos(ry + a)); const c = new T.PerspectiveCamera(20, W / H, 0.3, 60); const hp = head.clone(); hp.y += 0.07; c.position.copy(hp).addScaledVector(fw, 1.25); c.position.y += (typeof chi === 'string' ? 0.1 : -0.3); c.lookAt(hp); c.updateMatrixWorld(true); R.render(S, c); shots.push(R.domElement.toDataURL('image/png')); }
    altri.forEach(x => x.visible = true);
    const ld = (u) => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = u; });
    let fu = null; try { if (figN) { const r = VOLTI23.idx.g.find(x => x.n === figN) || VOLTI23.idx.s.find(x => x.n === figN); if (r) fu = VOLTI23.idx.base + r.f; } else { const fg = aspettoFigurina225(chi); fu = fg && fg.file; } } catch (e) {}
    const fim = fu ? await ld(fu) : null;
    const cv = document.createElement('canvas'); cv.width = 20 + (V.length + 1) * 340; cv.height = 410; const g = cv.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, cv.width, cv.height);
    for (let i = 0; i < V.length; i++) { const c = await ld(shots[i]); const s = Math.min(c.width, c.height) * 0.72; g.drawImage(c, (c.width - s) / 2, (c.height - s) / 2, s, s, 360 + i * 340, 40, 320, 320); g.fillStyle = '#fff'; g.font = '16px sans-serif'; g.fillText(V[i][0], 360 + i * 340, 390); }
    if (fim) { g.drawImage(fim, 20, 40, 320, 320); g.fillStyle = '#fff'; g.font = '16px sans-serif'; g.fillText('figurina' + (figN ? ' ' + figN : ''), 20, 390); }
    g.fillStyle = '#fff'; g.font = 'bold 20px sans-serif'; g.fillText((typeof chi === 'string' ? chi : 'mister ' + (chi.i + 1)) + ' · ' + titolo, 20, 28);
    return cv.toDataURL('image/png'); }, [chi, titolo || '', VISTE, figN || null]);
  if (url) fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
  return !!url;
}
export async function schede(p) { return p.evaluate(() => { const o = []; window.__CPM3D.scene.traverseVisible(x => { const c = x.userData && x.userData.chi240; if (!c || !c.nome) return; const s = x.userData.scheda466; let fg = null; try { fg = aspettoFigurina225(c.nome); } catch (e) {} o.push({ nome: c.nome, ruolo: c.ruolo, fig: fg && fg.n, taglio: s && s.taglio, barba: s && s.barba, capelli: s && s.capelli, barbaFile: s && s.barbaFile, e: s && s.e }); }); return o; }); }
/* i due mister: i corpi della panchina (primi due SkinnedMesh senza nome, piu' vicini alla linea laterale) ricevono la testa nostra dal banco */
export async function mister(p, braccio) {
  return p.evaluate(async ([figs, braccio]) => { const radici = (window.__CPM_COACH466 || []).slice();
    window.__CPM_OGG466 = radici.slice(0, 2); const out = [];
    for (let i = 0; i < Math.min(2, radici.length); i++) { out.push(braccio === '466' && window.__CPM_TESTE466_APPLICA ? await window.__CPM_TESTE466_APPLICA(radici[i], figs[i], 'mister') : false); }
    return { trovati: radici.length, applicati: out }; }, [MISTER466, braccio]);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  for (const tod of (process.env.CPM_TODS || 'night,day').split(',')) for (const braccio of (process.env.CPM_BRACCI || 'main,466').split(',')) {
    const { ctx, p, ok, err } = await apri466(b, port, braccio, tod);
    if (!ok) { console.log('ingresso non raggiunto', tod, braccio, err); await ctx.close(); continue; }
    const it = tod === 'night' ? 'notte' : 'giorno';
    if (process.env.CPM_SOLO === 'elenco') { console.log(JSON.stringify(await schede(p), null, 0)); console.log('err466', await p.evaluate(() => window.__CPM_ERR466 || null)); await ctx.close(); continue; }
    const nomi = Object.keys(NOMI466);
    for (const n of nomi) await viste(p, n, `${D}/${tod}-${braccio}-${n.replace(/\W+/g, '_')}.png`, `${braccio === '466' ? 'teste nostre (prototipo 466)' : 'main 7.999.220'} · ${it}`, NOMI466[n]);
    const m = await mister(p, braccio); console.log('mister', tod, braccio, JSON.stringify(m));
    await sleep(2500);
    for (let i = 0; i < (m.trovati >= 2 ? 2 : m.trovati); i++) await viste(p, { i }, `${D}/${tod}-${braccio}-mister${i + 1}.png`, `${braccio === '466' ? 'teste nostre (prototipo 466)' : 'main 7.999.220'} · ${it}`, braccio === '466' ? MISTER466[i] : null);
    console.log('fatto', tod, braccio, 'errori pagina', err.length, await p.evaluate(() => window.__CPM_ERR466 || null));
    await ctx.close();
  }
  await b.close(); srv.close(); console.log('foto in', D);
}
