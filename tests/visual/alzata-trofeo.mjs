#!/usr/bin/env node
/* [voce nuova, collaudo PO 08/12 «Le braccia e le mani non sono perfette all'alzata del trofeo»] GUARDIANO DELLA PRESA DEL TROFEO SULLA PARATA.
   Misura da fuori, sulle ossa e sulle maglie (non legge il testimone del gioco):
     · eroe: distanza palmo -> bordo del piatto (o -> manico della coppa), gomiti, palmo fuori dal trofeo, braccio fuori dalla testa,
       trofeo sopra il viso; cinque campioni in 3 s (la posa non deriva: clip in pausa, invariante del giro 261);
     · compagni sul tetto: braccio (spalla-gomito-polso-dita) fuori dalla propria testa, campionati in 3 s mentre esultano.
   Bracci: verde (piatto + coppa) e rosso (window.__CPM_NO_ALZATA = presa di prima), che deve uscire rosso sulla presa.
   Uso: node alzata-trofeo.mjs   (CPM_FOTO=<cartella> salva anche il primo piano) */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
process.env.CPM_CHROME ||= '/opt/pw-browsers/chromium';
const SOGLIE = { presa: 0.06, gomMin: 140, gomMax: 172, testa: 0, viso: { piatto: 0, coppa: -0.04 }, compagni: -0.01 };
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const club = { id: 'nap', n: 'FC Partenope', a: 'PAR', p: 90, c: '#2a8fd6', c2: '#ffffff', nat: '🇮🇹', lg: 'Lega A' };
async function braccio(nome, euro, rosso) {
  const p = await b.newPage({ viewport: { width: 900, height: 900 } }); await installCdnRoutes(p);
  const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(r => { window.__CPM_PARCAM192 = 1; if (r) window.__CPM_NO_ALZATA = 1; }, rosso);
  await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForFunction(() => typeof window.__CPM_PARATA198_C === 'function', null, { timeout: 120000 });
  await p.evaluate(([c, e]) => { document.body.innerHTML = '<div id="parata" style="position:fixed;inset:0"></div>';
    ReactDOM.createRoot(document.getElementById('parata')).render(React.createElement(window.__CPM_PARATA198_C, { club: c, euroWin: e, avatarId: 0, heroNum: 9 })); }, [club, euro]);
  const pronta = await p.waitForFunction(() => window.__CPM_PARATA && (window.__CPM_PARATA.cg23 || 0) >= 8 && window.__CPM_PARATA.eroe && window.__CPM_PARATA.eroe(), null, { timeout: 120000 }).then(() => true).catch(() => false);
  if (!pronta) { await p.close(); return { nome, giudicato: false, motivo: 'parata non pronta (corpi non caricati)' }; }
  await sleep(1500);
  const campioni = [];
  for (let i = 0; i < 5; i++) {
    campioni.push(await p.evaluate(() => {
      const P = window.__CPM_PARATA, e = P.eroe(), cup = P.cup, bus = P.bus, V = THREE.Vector3, up = new V(0, 1, 0);
      bus.updateMatrixWorld(true);
      const W = o => o.getWorldPosition(new V());
      const ossa = av => { const B = {}; av.traverse(o => { if (o.isBone) B[o.name] = o; }); return B; };
      const sc = new V(); e.getWorldScale(sc); const k = sc.y;
      const lato = (B, s) => ({ S: W(B['upperarm_' + s]), E: W(B['lowerarm_' + s]), H: W(B['hand_' + s]), M: W(B['middle_01_' + s]), T: B['middle_03_' + s] ? W(B['middle_03_' + s]) : null });
      const testaLib = (B, L, kk) => { const tc = W(B.head).addScaledVector(up, 0.10 * kk); let m = 1e9;
        for (const [a, c] of [[L.S, L.E], [L.E, L.H], [L.H, L.M]]) for (let j = 0; j <= 8; j++) m = Math.min(m, a.clone().lerp(c, j / 8).distanceTo(tc) - 0.12 * kk); return m / kk; };
      const B = ossa(e); let piatto = null; const man = []; let corpo = null;
      cup._spin429.traverse(m => { if (!m.isMesh) return; if (m.userData.presaAlz === 'piatto') piatto = m; else if (m.userData.presaAlz) man.push(m); if (m.userData.corpoAlz) corpo = m; });
      const out = { tipo: piatto ? 'piatto' : 'coppa' };
      // distanza di un punto dalla circonferenza (anello) di un toro, nello spazio della maglia
      const daAnello = (m, R, tubo, pt, arco) => { const inv = new THREE.Matrix4().copy(m.matrixWorld).invert(); const q = pt.clone().applyMatrix4(inv); const s2 = new V(); m.getWorldScale(s2);
        let a = Math.atan2(q.y, q.x); if (arco) a = Math.max(0, Math.min(Math.PI, a < -Math.PI / 2 ? a + 2 * Math.PI : a));
        const c = new V(R * Math.cos(a), R * Math.sin(a), 0); return (q.distanceTo(c) - tubo) * s2.x / k; };
      for (const s of ['l', 'r']) { const L = lato(B, s); const palmo = L.H.clone().lerp(L.M, 0.55);
        const gom = +(L.S.clone().sub(L.E).angleTo(L.H.clone().sub(L.E)) * 180 / Math.PI).toFixed(1);
        let presa, fuori;
        if (piatto) { presa = daAnello(piatto, 0.72, 0.06, palmo, false); // dentro il disco?
          const inv = new THREE.Matrix4().copy(piatto.matrixWorld).invert(); const q = palmo.clone().applyMatrix4(inv); fuori = Math.hypot(q.x, q.y) / 0.78; }
        else { presa = Math.min(...man.map(m => daAnello(m, 0.26, 0.055, palmo, true)));
          const c = W(corpo), s2 = new V(); corpo.getWorldScale(s2); fuori = (palmo.distanceTo(c) - 0.38 * s2.x) / k; }
        out[s] = { presa: +Math.max(0, presa).toFixed(3), gom, fuori: +fuori.toFixed(3), testa: +testaLib(B, L, k).toFixed(3) }; }
      const top = W(B.head).y + 0.16 * k; const bx = new THREE.Box3().setFromObject(cup._spin429); out.viso = +((bx.min.y - top) / k).toFixed(3);
      // compagni: braccio fuori dalla propria testa
      let cmin = 1e9, chi = null;
      bus.children.forEach(av => { if (av === e || !av._cg23) return; const C = ossa(av); if (!C.head || !C.upperarm_l) return; const s2 = new V(); av.getWorldScale(s2);
        for (const s of ['l', 'r']) { const t = testaLib(C, lato(C, s), s2.y); if (t < cmin) { cmin = t; chi = av._cg23.clip705 || '?'; } } });
      out.compagni = { min: +cmin.toFixed(3), clip: chi };
      return out; }));
    await sleep(600);
  }
  if (process.env.CPM_FOTO) await p.screenshot({ path: `${process.env.CPM_FOTO}/alzata-${nome}.png` });
  await p.close();
  return { nome, giudicato: true, campioni, err };
}
const giudica = r => { const f = [];
  if (!r.giudicato) return ['non giudicato: ' + r.motivo];
  if (r.err.length) f.push('errori pagina: ' + r.err.slice(0, 2).join(' | '));
  const c0 = r.campioni[0];
  for (const c of r.campioni) for (const s of ['l', 'r']) { const x = c[s];
    if (x.presa > SOGLIE.presa) f.push(`palmo ${s} lontano dalla presa ${x.presa}`);
    if (x.gom < SOGLIE.gomMin || x.gom > SOGLIE.gomMax) f.push(`gomito ${s} ${x.gom} fuori [${SOGLIE.gomMin},${SOGLIE.gomMax}]`);
    if (c.tipo === 'piatto' ? x.fuori < 1.0 : x.fuori < 0) f.push(`palmo ${s} dentro il trofeo (${x.fuori})`);
    if (x.testa < SOGLIE.testa) f.push(`braccio ${s} nella testa (${x.testa})`);
    if (Math.abs(x.gom - c0[s].gom) > 1.5) f.push(`la posa deriva: gomito ${s} ${c0[s].gom} -> ${x.gom}`); }
  for (const c of r.campioni) { if (c.viso < SOGLIE.viso[c.tipo]) f.push(`trofeo sul viso (${c.viso})`);
    if (c.compagni.min < SOGLIE.compagni) f.push(`compagno con il braccio nella testa (${c.compagni.min}, ${c.compagni.clip})`); }
  return [...new Set(f)]; };
const R = [await braccio('piatto', false, false), await braccio('coppa', true, false), await braccio('rosso-piatto', false, true)];
await b.close(); srv.close();
let ok = true;
for (const r of R) { const f = giudica(r); const c = r.campioni && r.campioni[0];
  console.log(`\n[${r.nome}] ` + (c ? `presa L ${c.l.presa} R ${c.r.presa} · gomiti ${c.l.gom}/${c.r.gom} · fuori ${c.l.fuori}/${c.r.fuori} · testa ${c.l.testa}/${c.r.testa} · viso ${c.viso} · compagni min ${Math.min(...r.campioni.map(x => x.compagni.min))}` : ''));
  if (r.nome.startsWith('rosso')) { const presaRossa = f.some(x => /palmo . lontano dalla presa/.test(x));
    console.log(presaRossa ? '  rosso: ROSSO come deve (' + f.length + ' difetti)' : '  rosso: NON rosso — il guardiano non vede la presa di prima'); if (!presaRossa || !r.giudicato) ok = false; }
  else { console.log(f.length ? '  ROSSO:\n   - ' + f.join('\n   - ') : '  verde'); if (f.length) ok = false; } }
console.log('\nalzata-trofeo: ' + (ok ? 'VERDE' : 'ROSSO'));
process.exit(ok ? 0 : 1);
