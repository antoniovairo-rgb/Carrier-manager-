#!/usr/bin/env node
/* [giro 838 PO-655 «Sul pullman non c'e' il trofeo, l'eroe ed il saluto dei giocatori ai tifosi non e' naturale»] GUARDIANO DELLA PARATA.
   Misura da fuori, sulle ossa proiettate con la camera della regia (corpi CGTrader accesi), un ciclo intero di regia (4 x 7,5 s; 3 nel rosso):
     A · eroe: altezza apparente nel quadro (frazione dell'altezza dell'immagine, piedi -> sommita' della testa), quota del ciclo in cui
         e' in primo piano (>= 0,22 e dentro il quadro) e il piu' grande sul tetto; il corpo si volta verso i due lati della via;
     B · saluti dei compagni: clip diverse, rivolti ai due lati, mani che si muovono, NON sincroni (correlazione media delle quote
         delle mani fra coppie di compagni);
     C · la scritta della fiancata: nessuna maglia davanti al pannello della scritta (il «segno sopra la I»).
   Bracci: verde · rosso (window.__CPM_NO_G838: regia, eroe e saluti di prima; deve uscire rosso su A e su B) · rosso C dello
   strumento (un segno finto davanti alla I messo dalla sonda: il guardiano lo deve vedere; su main la scritta e' gia' pulita).
   Uso: node parata-838.mjs   (CPM_FOTO=<cartella> salva le foto della regia; CPM_SOLO=verde|rosso|rossoC) */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
process.env.CPM_CHROME ||= '/opt/pw-browsers/chromium';
const S = { primo: 0.22, quotaPrimo: 0.12, yaw: 0.5, corr: 0.6, clip: 5, mosse: 0.05, sopra: 0 };
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const club = { id: 'mer', n: 'FC Merseyside', a: 'MER', p: 90, c: '#d0121b', c2: '#ffffff', nat: '🏴', lg: 'Lega A' };
async function braccio(nome, flags, segno) {
  const p = await b.newPage({ viewport: { width: 412, height: 820 }, deviceScaleFactor: 1 }); await installCdnRoutes(p);
  const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(f => { for (const k of f) window[k] = 1; }, flags);
  await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForFunction(() => typeof window.__CPM_PARATA198_C === 'function', null, { timeout: 120000 });
  await p.evaluate(c => { document.body.innerHTML = '<div id="parata" style="position:fixed;inset:0"></div>';
    ReactDOM.createRoot(document.getElementById('parata')).render(React.createElement(window.__CPM_PARATA198_C, { club: c, euroWin: false, avatarId: 0, heroNum: 9 })); }, club);
  const pronta = await p.waitForFunction(() => window.__CPM_PARATA && (window.__CPM_PARATA.cg23 || 0) >= 8 && window.__CPM_PARATA.eroe && window.__CPM_PARATA.eroe(), null, { timeout: 180000 }).then(() => true).catch(() => false);
  if (!pronta) { await p.close(); return { nome, giudicato: false, motivo: 'parata non pronta (corpi non caricati)' }; }
  if (segno) await p.evaluate(() => { const bus = window.__CPM_PARATA.bus; const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.08), new THREE.MeshBasicMaterial({ color: 0x111111 })); m.position.set(3.30, 2.55, -0.35); bus.add(m); });
  // C: maglie davanti al pannello della scritta (spazio del pullman)
  const C = await p.evaluate(() => { const bus = window.__CPM_PARATA.bus; bus.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(bus.matrixWorld).invert();
    let strip = null; bus.traverse(o => { if (o.isMesh && o.geometry && o.geometry.type === 'PlaneGeometry' && o.material && o.material.map && Math.abs(o.position.x - 3.24) < 0.01 && Math.abs(o.position.y - 2.0) < 0.01) strip = o; });
    if (!strip) return { ok: false, motivo: 'pannello della scritta non trovato' };
    const T = new THREE.Box3(new THREE.Vector3(3.245, 1.55, -4.3), new THREE.Vector3(4.5, 2.5, 4.3)); const dav = [];
    bus.traverse(o => { if (!o.isMesh || o === strip || o.isSkinnedMesh || !o.visible) return; const bb = new THREE.Box3(), pos = o.geometry.attributes.position, v = new THREE.Vector3(); o.updateMatrixWorld(true); for (let i = 0; i < pos.count; i++) bb.expandByPoint(v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld).applyMatrix4(inv)); if (bb.intersectsBox(T)) dav.push(o.geometry.type + '@' + bb.min.toArray().map(v => v.toFixed(2)).join(',')); });
    return { ok: true, davanti: dav }; });
  // A + B: un ciclo intero di regia, un campione ogni 250 ms
  const campioni = []; const t0 = Date.now(); let foto = 0; braccio.best = 0;
  while (Date.now() - t0 < 31000) {
    campioni.push(await p.evaluate(() => { const P = window.__CPM_PARATA, cam = P.cam, bus = P.bus, e = P.eroe(), V = THREE.Vector3;
      const ossa = av => { if (!av.userData.o838) { const B = {}; av.traverse(o => { if (o.isBone) B[o.name] = o; }); av.userData.o838 = B; } return av.userData.o838; };
      const W = o => o.getWorldPosition(new V());
      const alt = av => { const B = ossa(av); const sc = new V(); av.getWorldScale(sc); const t = W(B.head).addScaledVector(new V(0, 1, 0), 0.12 * sc.y); const fs = ['foot_l', 'foot_r'].filter(n => B[n]).map(n => W(B[n]));
        const f = fs.length ? fs.reduce((a, c) => a.y < c.y ? a : c) : W(av); const pt = t.clone().project(cam), pf = f.clone().project(cam);
        const dentro = Math.abs(pt.x) < 1 && Math.abs(pf.x) < 1 && pt.y < 1 && pt.z < 1 && pf.z < 1; return { h: (pt.y - pf.y) / 2, dentro }; };
      const men = bus.children.filter(av => av._cg23); const he = alt(e); let mx = 0; for (const m of men) if (m !== e) { const a = alt(m); if (a.dentro) mx = Math.max(mx, a.h); }
      const fw = new V(0, 0, 1).transformDirection(e.matrixWorld); const yaw = Math.atan2(fw.x, fw.z);
      const mani = men.filter(m => m !== e).map(m => { const B = ossa(m); const sc = new V(); m.getWorldScale(sc); const f = new V(0, 0, 1).transformDirection(m.matrixWorld);
        return { clip: m._cg23.clip705 || 'throwin', lato: Math.sign(f.x), hr: (W(B.hand_r).y - W(B.head).y) / sc.y, hl: (W(B.hand_l).y - W(B.head).y) / sc.y, v: [...W(B.hand_r).sub(W(B.head)).divideScalar(sc.y).toArray(), ...W(B.hand_l).sub(W(B.head)).divideScalar(sc.y).toArray()] }; });
      return { t: performance.now(), h: +he.h.toFixed(3), dentro: he.dentro, piu: he.h > mx, yaw: +yaw.toFixed(3), mani }; }));
    { const u = campioni[campioni.length - 1]; if (process.env.CPM_FOTO && u.dentro && u.h > (braccio.best || 0)) { braccio.best = u.h; await p.screenshot({ path: `${process.env.CPM_FOTO}/parata838-${nome}-eroe.png` }); } }
    if (process.env.CPM_FOTO && foto < 4 && Date.now() - t0 > [4000, 11500, 19000, 26500][foto]) { await p.screenshot({ path: `${process.env.CPM_FOTO}/parata838-${nome}-${foto}.png` }); foto++; }
    await sleep(250);
  }
  await p.close();
  return { nome, giudicato: true, C, campioni, err };
}
const pearson = (a, b) => { const n = a.length, ma = a.reduce((s, x) => s + x, 0) / n, mb = b.reduce((s, x) => s + x, 0) / n; let s = 0, sa = 0, sb = 0;
  for (let i = 0; i < n; i++) { s += (a[i] - ma) * (b[i] - mb); sa += (a[i] - ma) ** 2; sb += (b[i] - mb) ** 2; } return (sa < 1e-9 || sb < 1e-9) ? 1 : s / Math.sqrt(sa * sb); };
function misure(r) {
  const c = r.campioni, n = c.length; const primo = c.filter(x => x.dentro && x.h >= S.primo && x.piu).length / n;
  const hMax = Math.max(...c.filter(x => x.dentro).map(x => x.h), 0), ys = c.map(x => x.yaw), yawR = Math.max(...ys) - Math.min(...ys);
  const nm = c[0].mani.length; const clip = new Set(c[0].mani.map(m => m.clip)).size; const lati = new Set(c[0].mani.map(m => m.lato)).size;
  const serie = []; for (let k = 0; k < nm; k++) serie.push(c.map(x => x.mani[k].hr + x.mani[k].hl));
  let cs = 0, cn = 0; for (let i = 0; i < nm; i++) for (let j = i + 1; j < nm; j++) { cs += Math.abs(pearson(serie[i], serie[j])); cn++; }
  const sd = a => { const m = a.reduce((s, x) => s + x, 0) / a.length; return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length); };
  let fermi = 0, bassi = 0; for (let k = 0; k < nm; k++) { let v = 0; for (let d = 0; d < 6; d++) v += sd(c.map(x => x.mani[k].v[d])) ** 2; if (Math.sqrt(v) < S.mosse) fermi++; if (Math.max(...c.map(x => Math.max(x.mani[k].hr, x.mani[k].hl))) < S.sopra) bassi++; if (process.env.CPM_DEBUG) console.log('  mosse', c[0].mani[k].clip, Math.sqrt(v).toFixed(3)); }
  return { n, primo: +primo.toFixed(3), hMax: +hMax.toFixed(3), yawR: +yawR.toFixed(3), clip, lati, corr: +(cs / cn).toFixed(3), fermi, bassi };
}
function giudica(r) { if (!r.giudicato) return { A: ['non giudicato'], B: ['non giudicato'], C: ['non giudicato'] };
  const m = misure(r); const A = [], B = [], C = [];
  if (m.primo < S.quotaPrimo) A.push(`eroe in primo piano solo ${m.primo} del ciclo (< ${S.quotaPrimo}), altezza massima ${m.hMax}`);
  if (m.yawR < S.yaw) A.push(`l'eroe non si volta verso i lati (escursione ${m.yawR} rad < ${S.yaw})`);
  if (m.clip < S.clip) B.push(`solo ${m.clip} saluti diversi`); if (m.lati < 2) B.push('compagni rivolti a un lato solo');
  if (m.corr > S.corr) B.push(`saluti sincroni (correlazione media ${m.corr} > ${S.corr})`); if (m.fermi) B.push(`${m.fermi} compagni con le mani ferme`); if (m.bassi) B.push(`${m.bassi} compagni che non alzano mai una mano sopra la testa`);
  if (!r.C.ok) C.push(r.C.motivo); else if (r.C.davanti.length) C.push('maglie davanti alla scritta: ' + r.C.davanti.join(' · '));
  if (r.err.length) A.push('errori pagina: ' + r.err.slice(0, 2).join(' | '));
  return { A, B, C, m }; }
const BR = { verde: [[], false], rosso: [['__CPM_NO_G838'], false], rossoC: [[], true] };
const solo = process.env.CPM_SOLO; let ok = true;
for (const [nome, [fl, sg]] of Object.entries(BR)) { if (solo && solo !== nome) continue;
  const r = await braccio(nome, fl, sg); const g = giudica(r);
  console.log(`\n[${nome}] ` + (g.m ? JSON.stringify(g.m) : '') + (r.C && r.C.ok ? ` · davanti alla scritta: ${r.C.davanti.length}` : ''));
  if (nome === 'verde') { const f = [...g.A, ...g.B, ...g.C]; console.log(f.length ? '  ROSSO:\n   - ' + f.join('\n   - ') : '  verde'); if (f.length) ok = false; }
  else if (nome === 'rosso') { for (const k of ['A', 'B']) { const f = g[k]; console.log(f.length && r.giudicato ? `  rosso ${k}: ROSSO come deve (${f.join(' | ')})` : `  rosso ${k}: NON rosso — il guardiano non vede il difetto`); if (!f.length || !r.giudicato) ok = false; } }
  else { const k = nome.slice(-1); const f = g[k]; console.log(f.length && r.giudicato ? `  rosso ${k}: ROSSO come deve (${f.join(' | ')})` : `  rosso ${k}: NON rosso — il guardiano non vede il difetto`); if (!f.length || !r.giudicato) ok = false; } }
await b.close(); srv.close();
console.log('\nparata-838: ' + (ok ? 'VERDE' : 'ROSSO')); process.exit(ok ? 0 : 1);
