#!/usr/bin/env node
/* [giro 833 · PO-533 «Le sagome dei tifosi sono terribili e non standard come quelli della partita o presentazione»] GUARDIANO della folla
   della parata, corpi accesi come sul telefono (412x915). Monta ParataCompleta198 (come la Fine Stagione) e misura:
     A · ai lati del viale c'e' la FOLLA DELLA PARTITA: mesh «folla129» (buildFolla129) dentro il gruppo che scorre con la via, almeno
         1.500 tifosi, nella forma che sceglie formaFolla499 (la stessa della partita), nessun pannello dipinto visibile;
     B · la folla si VEDE: in 8 s di scena, il massimo dei tifosi dentro il quadro della camera (proiettati, a piu' di 5,5 u
         dall'obiettivo) e' almeno 150;
     C · nessun tifoso attaccato all'obiettivo: la camera ricavata dalla viewMatrix e lo shader del giro 833 (rimpicciolimento sotto 5,5 u)
         sono montati sul materiale (chiave di programma «-833»);
     D · i 72 corpi CGTrader del giro 705 restano (la folla si aggiunge, non li sostituisce).
   Rosso (window.__CPM_NO_G833 = la via di prima): nessuna mesh folla129, 0 tifosi nel quadro. Esce 1 se il verde non passa o se il rosso
   non mostra il difetto. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
const esito = {};
for (const rosso of [false, true]) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await page.addInitScript(r => { if (r) window.__CPM_NO_G833 = 1; }, rosso);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForFunction(() => typeof window.__CPM_PARATA198_C === 'function', null, { timeout: 90000 });
  await page.evaluate(() => {
    document.body.innerHTML = '<div id="parata" style="position:fixed;inset:0"></div>';
    const club = { id: 'mer', n: 'FC Merseyside', a: 'MER', p: 80, c: '#dc2626', c2: '#ffffff', nat: '', lg: 'x' };
    ReactDOM.createRoot(document.getElementById('parata')).render(React.createElement(window.__CPM_PARATA198_C, { club, euroWin: false, avatarId: 0, heroNum: 10 }));
  });
  let pronta = false;
  for (let t = 0; t < 120; t++) { await sleep(1000); pronta = await page.evaluate(() => { const P = window.__CPM_PARATA; return !!(P && P.cg23 >= 8 && P.g705 && P.g705.pronta); }); if (pronta) break; }
  await sleep(1500);
  const quadro = () => page.evaluate(() => {
    const P = window.__CPM_PARATA, T = THREE, cam = P.cam, sc = P.bus.parent; const m4 = new T.Matrix4(), v = new T.Vector3(), c = new T.Vector3();
    cam.updateMatrixWorld(true); c.setFromMatrixPosition(cam.matrixWorld); let dentro = 0;
    sc.traverse(o => { if (o.name !== 'folla129' || !o.visible) return; o.updateMatrixWorld(true);
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); v.setFromMatrixPosition(m4).applyMatrix4(o.matrixWorld); v.y += 0.9; if (v.distanceTo(c) < 5.5) continue;
        v.project(cam); if (v.z < 1 && Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1) dentro++; } });
    let z = null; sc.traverse(o => { if (z == null && o.name === 'folla129') { let p = o; while (p.parent && p.parent !== sc) p = p.parent; if (p !== o) z = p.position.z; } });
    return { dentro, z }; });
  const viste = [], zs = []; for (let k = 0; k < 16; k++) { const q = await quadro(); viste.push(q.dentro); zs.push(q.z); await sleep(500); }
  const r = await page.evaluate(() => {
    const P = window.__CPM_PARATA, sc = P.bus.parent; let mesh = 0, inScorre = 0, n = 0, chiave = [], pann = 0, tif705 = 0;
    sc.traverse(o => { if (o.name === 'folla129') { mesh++; n += o.count; if (o.parent && o.parent !== sc) inScorre++; try { chiave.push(o.material.customProgramCacheKey()); } catch (_e) {} }
      if (o.isMesh && o.geometry && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters && o.geometry.parameters.width > 300 && o.visible) pann++;
      if (o.userData && o.userData.tifoso705) tif705++; });
    return { mesh, inScorre, n, chiavi: [...new Set(chiave)], pann, tif705, g833: P.g833 || null, forma499: (typeof formaFolla499 === 'function') ? formaFolla499().forma : null, err: window.__CPM_F833_ERR || null };
  });
  r.vistaMax = Math.max(...viste); r.scorre = zs.filter(z => z != null).length > 1 && new Set(zs.map(z => z.toFixed(2))).size > 2; r.viste = viste; r.errs = errs; r.pronta = pronta;
  esito[rosso ? 'rosso' : 'verde'] = r;
  await page.close();
}
await b.close(); srv.close();
console.log(JSON.stringify(esito));
const V = esito.verde, R = esito.rosso, g = [];
if (V.errs.length || V.err) g.push('verde: errori ' + V.errs.join(' | ') + ' ' + (V.err || ''));
if (!(V.mesh >= 1 && V.inScorre === V.mesh && V.scorre && V.n >= 1500 && V.pann === 0)) g.push(`verde A: mesh ${V.mesh} (${V.inScorre} dentro un gruppo, scorre con la via: ${V.scorre}), tifosi ${V.n}, pannelli dipinti ${V.pann}`);
if (!(V.g833 && V.g833.forma === V.forma499)) g.push(`verde A: forma ${V.g833 && V.g833.forma} contro ${V.forma499} della partita`);
if (!(V.vistaMax >= 150)) g.push('verde B: tifosi nel quadro al massimo ' + V.vistaMax + ' (attesi >= 150) ' + V.viste.join(','));
if (!(V.chiavi.length && V.chiavi.every(k => /-833$/.test(k)))) g.push('verde C: shader del giro 833 non montato ' + V.chiavi.join(','));
if (!(V.tif705 >= 60)) g.push('verde D: corpi CGTrader ' + V.tif705);
const rossoVisto = R.mesh === 0 && R.vistaMax === 0;
if (!rossoVisto) g.push('rosso: il difetto non si vede ' + JSON.stringify({ mesh: R.mesh, vista: R.vistaMax }));
if (g.length) { console.log('❌ parata-833'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log(`✅ parata-833 verde — ${V.n} tifosi della partita (forma ${V.g833.forma}) ai lati del viale, fino a ${V.vistaMax} nel quadro, ${V.tif705} corpi CGTrader davanti · rosso: ${R.mesh} mesh, ${R.vistaMax} nel quadro`);
