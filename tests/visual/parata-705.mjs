#!/usr/bin/env node
/* [giro 705 · PO-909] GUARDIANO della parata del titolo, corpi accesi come sul telefono. Monta ParataCompleta198 (come la Fine Stagione)
   e misura sui corpi:
     A · l'eroe sta SUL TETTO (quota di mondo dei piedi > 5) e la coppa e' fra le sue mani sopra la testa (centro coppa > 6,5, a meno di 0,7
         dal punto medio delle mani);
     B · i compagni esultano con gesti diversi (almeno 4 clip diverse su 7) e le mani si muovono davvero (strada mediana delle mani in 2 s
         di scena, in % della statura);
     C · i tifosi sono persone: almeno 60 corpi, nessun pannello dipinto visibile;
     D · il pullman ha il parapetto del piano scoperto e l'indicatore acceso (testimone __CPM_BUS705).
   Rosso (window.__CPM_NO_G705 = prima del giro 705): eroe a quota 0 dentro la cassa, tifosi dipinti, un gesto solo per tutti (la rimessa
   laterale fatta pompare attorno all'apice: le mani si muovono PIU' di adesso, 95% contro 43%, ma tutte allo stesso modo — la strada delle
   mani non separa i due bracci e non si giudica sul rosso). Esce 1 se il verde
   non passa o se il rosso non mostra il difetto. */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
const srv = await startServer(); const port = srv.address().port;
const b = await launchBrowser();
const esito = {};
for (const rosso of [false, true]) {
  const page = await b.newPage({ viewport: { width: 412, height: 915 } }); await installCdnRoutes(page);
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await page.addInitScript(r => { if (r) window.__CPM_NO_G705 = 1; }, rosso);
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForFunction(() => typeof window.__CPM_PARATA198_C === 'function', null, { timeout: 60000 });
  await page.evaluate(() => {
    document.body.innerHTML = '<div id="parata" style="position:fixed;inset:0"></div>';
    const club = { id: 'mar', n: 'FC Marseille', a: 'MAR', p: 80, c: '#e6e6e6', c2: '#9fd8f0', nat: '🇫🇷', lg: 'Ligue' };
    ReactDOM.createRoot(document.getElementById('parata')).render(React.createElement(window.__CPM_PARATA198_C, { club, euroWin: false, avatarId: 0, heroNum: 10 }));
  });
  let pronta = false;
  for (let t = 0; t < 90; t++) { await sleep(1000); pronta = await page.evaluate(r => { const P = window.__CPM_PARATA; if (!P || !(P.cg23 >= 8)) return false; return r ? true : !!(P.g705 && P.g705.pronta); }, rosso); if (pronta) break; }
  await sleep(1500);
  const campiona = () => page.evaluate(() => {
    const P = window.__CPM_PARATA, T = THREE, v = new T.Vector3(); const men = P.men23 || [];
    return men.map(m => { const o = {}; m.traverse(x => { if (x.isBone && /^(hand_[lr]|head|foot_[lr])$/.test(x.name)) { x.getWorldPosition(v); o[x.name] = v.toArray(); } }); return o; });
  });
  const s0 = await campiona(); const t0 = await page.evaluate(() => performance.now());
  // 2 s di scena: il ciclo usa performance.now (dt tappato a 0,06): si campiona a passi e si somma la strada delle mani
  const strada = s0.map(() => 0); let prev = s0;
  for (let k = 0; k < 8; k++) { await sleep(250); const s = await campiona(); s.forEach((o, i) => { for (const h of ['hand_l', 'hand_r']) if (o[h] && prev[i][h]) strada[i] += Math.hypot(o[h][0] - prev[i][h][0], o[h][1] - prev[i][h][1], o[h][2] - prev[i][h][2]); }); prev = s; }
  const r = await page.evaluate(() => {
    const P = window.__CPM_PARATA, T = THREE, e = P.eroe && P.eroe(); const v = new T.Vector3(), c = new T.Vector3();
    let piedi = null, mani = null, coppa = null;
    if (e) { const f = []; const h = []; e.traverse(x => { if (x.isBone && /^foot_[lr]$/.test(x.name)) { const w = new T.Vector3(); x.getWorldPosition(w); f.push(w); } if (x.isBone && /^hand_[lr]$/.test(x.name)) { const w = new T.Vector3(); x.getWorldPosition(w); h.push(w); } });
      if (f.length) piedi = Math.min(...f.map(w => w.y)); if (h.length === 2) mani = h[0].clone().add(h[1]).multiplyScalar(0.5); }
    if (P.cup) { P.cup.getWorldPosition(c); coppa = c; }
    const sc = P.bus.parent; let tif = 0, pann = 0; sc.traverse(o => { if (o.userData && o.userData.tifoso705) tif++; });
    sc.traverse(o => { if (o.isMesh && o.geometry && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters && o.geometry.parameters.width > 300 && o.visible) pann++; });
    return { piedi: piedi == null ? null : +piedi.toFixed(2), coppaY: coppa ? +coppa.y.toFixed(2) : null, coppaMani: (coppa && mani) ? +coppa.distanceTo(mani).toFixed(2) : null,
      clip: (P.g705 && P.g705.clip) || (P.men23 || []).map(m => m._cg23 && (m._cg23.clip705 || (m._cg23.eroe ? 'mx-victory' : 'throwin'))), tifosi: tif, pannelli: pann, bus: window.__CPM_BUS705 || null, now: performance.now() };
  });
  const alt = 1.84, compagni = strada.slice(1).map(x => +(100 * x / alt).toFixed(1)).sort((a, b) => a - b);
  r.stradaMani = compagni; r.stradaMed = compagni.length ? compagni[Math.floor(compagni.length / 2)] : 0; r.clipDiverse = new Set((r.clip || []).slice(1)).size; r.errs = errs; r.pronta = pronta;
  r.scena = +((r.now - t0) / 1000).toFixed(1); delete r.now;
  esito[rosso ? 'rosso' : 'verde'] = r;
  await page.close();
}
await b.close(); srv.close();
console.log(JSON.stringify(esito));
const V = esito.verde, R = esito.rosso, g = [];
if (V.errs.length) g.push('verde: errori di pagina ' + V.errs.join(' | '));
if (!(V.piedi > 5)) g.push('verde A: piedi dell\'eroe a quota ' + V.piedi + ' (attesa > 5, sul tetto)');
if (!(V.coppaY > 6.5 && V.coppaMani != null && V.coppaMani < 0.7)) g.push('verde A: coppa a quota ' + V.coppaY + ', ' + V.coppaMani + ' dalle mani');
if (!(V.clipDiverse >= 4)) g.push('verde B: esultanze diverse ' + V.clipDiverse + ' (attese >= 4)');
if (!(V.stradaMed >= 20)) g.push('verde B: strada mediana delle mani ' + V.stradaMed + '% della statura in 2 s (attesa >= 20)');
if (!(V.tifosi >= 60 && V.pannelli === 0)) g.push('verde C: tifosi ' + V.tifosi + ', pannelli dipinti ' + V.pannelli);
if (!(V.bus && V.bus.parapetto && V.bus.indicatore)) g.push('verde D: pullman ' + JSON.stringify(V.bus));
const rossoVisto = R.piedi != null && R.piedi < 1 && R.tifosi === 0 && R.pannelli >= 2 && R.clipDiverse <= 1;
if (!rossoVisto) g.push('rosso: il difetto non si vede ' + JSON.stringify({ piedi: R.piedi, tifosi: R.tifosi, pannelli: R.pannelli, esultanze: R.clipDiverse }));
if (g.length) { console.log('❌ parata-705'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log(`✅ parata-705 verde — eroe sul tetto (piedi ${V.piedi}), coppa ${V.coppaY} a ${V.coppaMani} dalle mani, ${V.clipDiverse} esultanze, mani ${V.stradaMed}% in 2 s, ${V.tifosi} tifosi · rosso: eroe a ${R.piedi}, ${R.clipDiverse} gesto per tutti, ${R.pannelli} pannelli dipinti`);
