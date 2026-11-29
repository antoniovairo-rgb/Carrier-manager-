#!/usr/bin/env node
/* [giro 431 · PO-685, decisione PO «Stessa regola degli altri»] GUARDIANO statura-eroe-431 (e sonda: CPM_MISURA=1 stampa senza giudicare).
   L'eroe in 3D ha la statura e la corporatura della SUA figurina, con la regola che il giro 412 ha dato agli altri 21 corpi:
   statura dichiarata = cm della figurina / 100, corporatura = quella da cui la figurina calcola i kg.
   GLB acceso, ora congelata (notte), salvataggio fixtures/save-190-s12-ovr93.json. Verde + rosso (window.__CPM_NO_G431) nello stesso comando.
   Scene misurate (tutte quelle in cui l'eroe ha un corpo CGTrader acceso per default):
     · INGRESSO in campo (i ventidue in fila): statura sui VERTICI DISEGNATI (suola → cima, maglie deformate dallo scheletro, in metri di
       scena: la traversa e' 2,44), fino a 40 letture ravvicinate in walkout (almeno 12), vale la piu' alta; la suola vale la piu' bassa (giro 443);
       dal giro 486 letture e suola si leggono DENTRO la pagina dal primo fotogramma del walkout (CPM_DTREAL486=1: scena al passo del tempo reale, solo misura);
     · HIGHLIGHT (scene forzate, fasi hl_*) e PREMIAZIONE (stessi ventidue corpi): la posa cambia la statura sui vertici, quindi qui si
       giudica la SCALA del corpo per metro dichiarato (scala di mondo y / statura dichiarata), che per lo stesso modello e' la stessa
       regola; i vertici restano stampati;
     · SERATA di presentazione (corpi di corpoCG23, tutti nella stessa posa): statura sui vertici; PARATA sul pullman: scala (l'eroe
       alza la coppa e la cima dei vertici e' la sua mano).
   Giudizio del verde, per ogni scena:
     · testimone userData.alt431 dell'eroe = cm della figurina / 100 (±0,5 cm);
     · RAPPORTO statura 3D / statura della FIGURINA dell'eroe entro ±3% della mediana dei rapporti degli altri corpi della scena (la stessa
       proporzione dei 21: e' la tolleranza del giro 412);
     · corporatura: testimone dell'eroe entro 0,01 da quella della figurina (kg / 22,4·h²) in partita;
     · piedi a terra: suola dell'eroe all'ingresso entro 2 cm da quella del rosso.
   Nel rosso il difetto deve vedersi all'ingresso: rapporto dell'eroe oltre +3% della mediana E testimone diverso dalla figurina.
   «Non giudicato» = rosso. Uso: node statura-eroe-431.mjs · CPM_SOLO=verde|rosso · CPM_FOTO=1 (docs/collaudo-po/431-*.png) */
import { startServer, launchBrowser, installCdnRoutes, sleep } from './lib/harness.mjs';
import fs from 'node:fs';
fs.mkdirSync('out/g431', { recursive: true });
const SOLO = (process.env.CPM_SOLO || 'verde,rosso').split(','), MISURA = !!process.env.CPM_MISURA, FOTO = !!process.env.CPM_FOTO;
const SCENE_HL = [3, 50, 101, 133];
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/save-190-s12-ovr93.json', import.meta.url)));
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
const FOTODIR = new URL('../../docs/collaudo-po/', import.meta.url).pathname;

async function pagina(flags, vp) {
  const ctx = await b.newContext({ viewport: vp || { width: 800, height: 450 }, serviceWorkers: 'block' }); await installCdnRoutes(ctx); const p = await ctx.newPage(); const err = [];
  p.on('pageerror', e => err.push(String(e.message).slice(0, 160)));
  if (+process.env.CPM_CPU442 > 1) { const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: +process.env.CPM_CPU442 }); }/* [giro 479] sonda: processore rallentato via CDP (CPM_CPU442=4, il runner lento), solo misura */
  await p.addInitScript(([o, f, dtr]) => { window.__CPM_GLB = true; window.__CPM_PRESENT = 1; window.__CPM_TOD = 'night'; if (dtr) window.__CPM_DTREAL = 1;/* [giro 486] CPM_DTREAL486=1, solo misura: scena al passo del tempo reale (la macchina del treno, 12-18 fps) */ for (const k of f) window[k] = 1; localStorage.setItem('cpm-v3', JSON.stringify(o)); localStorage.setItem('cpm-intro-seen', '1'); }, [SAVE, flags, !!process.env.CPM_DTREAL486]);
  await p.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1&cpmwx=partly`, { waitUntil: 'load', timeout: 120000 });
  await p.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(1200);
  try { await p.getByText('Continua', { exact: false }).first().click({ timeout: 5000 }); } catch (e) {}
  await p.waitForFunction(() => !!window.__CPM_CAREER, null, { timeout: 40000 }); await sleep(1200);
  try { await p.evaluate(() => window.__CPM_CAREER.dismiss()); } catch (e) {}
  return { ctx, p, err };
}
/* lettura nel gioco: un record per corpo con testimone alt431 (sorgente: scena intera della partita, o la lista dei corpi della cerimonia) */
const leggi = (p, sorg) => p.evaluate((sorg) => { const T = THREE, v = new T.Vector3(), out = [];
  let corpi = [];
  if (sorg === 'partita') { const S = window.__CPM3D && window.__CPM3D.scene; if (!S) return null; S.updateMatrixWorld(true); S.traverseVisible(o => { if (o.userData && o.userData.alt431) corpi.push(o); }); }
  else { const L = sorg === 'serata' ? (window.__CPM_PRES142 && window.__CPM_PRES142.men) : (window.__CPM_PARATA && window.__CPM_PARATA.men23); if (!L) return null; corpi = L.filter(o => o && o.userData && o.userData.alt431); corpi.forEach(o => o.updateMatrixWorld(true)); }
  for (const o of corpi) { let sole = Infinity, alto = -Infinity;
    o.traverseVisible(m => { if (!m.isSkinnedMesh || !m.geometry || !m.geometry.attributes.position) return; const pa = m.geometry.attributes.position, st = Math.max(1, Math.floor(pa.count / 3000)); for (let i = 0; i < pa.count; i += st) { v.fromBufferAttribute(pa, i); m.boneTransform ? m.boneTransform(i, v) : 0; v.applyMatrix4(m.matrixWorld); if (v.y < sole) sole = v.y; if (v.y > alto) alto = v.y; } });
    if (!isFinite(sole)) continue; const ws = new T.Vector3(); o.getWorldScale(ws); const c = o.userData.chi240 || {}; const A = o.userData.alt431;
    out.push({ nome: c.nome || null, eroe: c.ruolo === 'eroe' || !!A.eroe, h: A.h, girth: A.girth != null ? A.girth : null, alt3d: +(alto - sole).toFixed(3), suola: +sole.toFixed(3), sy: ws.y, corp: +(ws.x / ws.y).toFixed(3) }); }
  let fig = null; try { fig = datiFigurina23('giocatore', 'eroe', null); } catch (e) {}
  return { corpi: out, fig: fig ? { cm: fig.cm, kg: fig.kg } : null, ph: window.__CPM_PHASE ? window.__CPM_PHASE() : null }; }, sorg).catch(e => ({ errore: String(e.message).slice(0, 160) }));
const clic = (p, re) => p.evaluate((s) => { const bs = [...document.querySelectorAll('button')].filter(x => x.offsetParent !== null); const x = bs.find(q => new RegExp(s, 'i').test(q.textContent || '')); if (x) x.click(); return !!x; }, re).catch(() => false);
/* [giro 486] campionatore della suola dell'eroe (giro 479) armato al PRIMO fotogramma del walkout, non dopo l'attesa dei capelli + 2,5 s.
   MISURATO: sul treno il gioco gira a 12-18 fps reali (log della parte 04, gk-dive-sync), sul banco a 3,6-7; col dt tappato a 0,05 il
   walkout sul treno dura meno in tempo reale e il campionatore armato tardi ne vedeva solo la coda (treno 221, corsa 46209635380: 12 e 11
   fotogrammi). Riprodotto sul banco con __CPM_DTREAL (scena al passo del tempo reale): walkout finito 9,5 s dopo il rilevamento, 23
   fotogrammi. Ora il campionatore copre tutto il walkout: cerca l'eroe a ogni fotogramma finche' non lo trova e si ferma al cambio di fase. */
const armaSuola = p => p.evaluate(() => { if (window.__S479) return; const st = window.__S479 = { n: 0, min: Infinity, max: -Infinity, eroe: false, t0: performance.now() }; let E = null, v = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
  const f = () => { if (st.stop) return; if (window.__CPM_PHASE && window.__CPM_PHASE() !== 'walkout') { st.fine = 1; st.dur = +((performance.now() - st.t0) / 1000).toFixed(1); return; }
    try { const S = window.__CPM3D && window.__CPM3D.scene; if (!v && typeof THREE !== 'undefined') v = new THREE.Vector3(); if (!E && S && typeof THREE !== 'undefined') { S.traverseVisible(o => { if (!E && o.userData && o.userData.alt431 && ((o.userData.chi240 || {}).ruolo === 'eroe' || o.userData.alt431.eroe)) E = o; }); if (E) { st.eroe = true; st.tE = +((performance.now() - st.t0) / 1000).toFixed(1); if (!v) v = new THREE.Vector3(); } }
      if (E) { E.updateMatrixWorld(true); let sole = Infinity; E.traverseVisible(m => { if (!m.isSkinnedMesh || !m.geometry || !m.geometry.attributes.position) return; const pa = m.geometry.attributes.position, sp = Math.max(1, Math.floor(pa.count / 3000)); for (let i = 0; i < pa.count; i += sp) { v.fromBufferAttribute(pa, i); if (m.boneTransform) m.boneTransform(i, v); v.applyMatrix4(m.matrixWorld); if (v.y < sole) sole = v.y; } });
        if (isFinite(sole)) { st.n++; if (sole < st.min) st.min = sole; if (sole > st.max) st.max = sole; } }
      /* [giro 486] le letture dei ventidue (statura sui vertici, suola) si fanno qui, un fotogramma si' e uno no, appena tutti hanno i capelli
         applicati e fino a 40: col dt tappato a 0,05 sono ~10 letture per secondo di scena su ogni macchina (da fuori erano ~11 sul banco e ~4
         sul treno, e partivano dopo l'attesa dei capelli + 2,5 s). Stessi vertici e stessi campi di leggi(). */
      if (S && !st.B && (st.q = (st.q || 0) + 1) % 5 === 1) { const B = []; let pr = 0; S.traverseVisible(o => { if (o.userData && o.userData.chi240 && o.userData.chi240.nome) { const h = o.userData.cpmNativeHair; if (h && h.applied) pr++; if (o.userData.alt431) B.push(o); } }); let nn = 0; S.traverseVisible(o => { if (o.userData && o.userData.chi240 && o.userData.chi240.nome) nn++; }); if (nn >= 22 && pr === nn) { st.B = true; st.c = {}; st.nl = 0; st.tCap = +((performance.now() - st.t0) / 1000).toFixed(1); } }
      if (st.B && st.nl < 40 && (st.k = (st.k || 0) + 1) % 2 === 0) { st.nl++; const B = []; S.traverseVisible(o => { if (o.userData && o.userData.alt431) B.push(o); }); for (let j = 0; j < B.length; j++) { const o = B[j]; o.updateMatrixWorld(true); let so = Infinity, al = -Infinity; o.traverseVisible(m => { if (!m.isSkinnedMesh || !m.geometry || !m.geometry.attributes.position) return; const pa = m.geometry.attributes.position, sp = Math.max(1, Math.floor(pa.count / 3000)); for (let i = 0; i < pa.count; i += sp) { v.fromBufferAttribute(pa, i); if (m.boneTransform) m.boneTransform(i, v); v.applyMatrix4(m.matrixWorld); if (v.y < so) so = v.y; if (v.y > al) al = v.y; } }); if (!isFinite(so)) continue;
          const c0 = o.userData.chi240 || {}, kk = (c0.nome || '?') + '|' + (c0.ruolo === 'eroe' || !!o.userData.alt431.eroe); let r = st.c[kk]; if (!r) { const ws = new THREE.Vector3(); o.getWorldScale(ws); const c = o.userData.chi240 || {}, A = o.userData.alt431; r = st.c[kk] = { nome: c.nome || null, eroe: c.ruolo === 'eroe' || !!A.eroe, h: A.h, girth: A.girth != null ? A.girth : null, alt3d: -Infinity, suola: Infinity, sy: ws.y, corp: +(ws.x / ws.y).toFixed(3) }; }
          if (al - so > r.alt3d) r.alt3d = al - so; if (so < r.suola) r.suola = so; } }
    } catch (e) { st.err = String(e.message || e).slice(0, 80); }
    requestAnimationFrame(f); };
  requestAnimationFrame(f); }).catch(() => {});
const fase = p => p.evaluate(() => window.__CPM_PHASE && window.__CPM_PHASE()).catch(() => null);
const pronto = p => p.evaluate(() => !!(window.__CPM3D && window.__CPM3D.renderer && window.__CPM_GLB_READY)).catch(() => false);
const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
/* sintesi di una lettura: eroe + mediana dei rapporti degli altri; modo 'vertici' (statura sui vertici) o 'scala' (scala per metro dichiarato) */
function sintesi(L, modo) { if (!L || L.errore || !L.corpi) return { errore: (L && L.errore) || 'nessuna lettura' };
  const E = L.corpi.find(c => c.eroe), A = L.corpi.filter(c => !c.eroe); if (!E) return { errore: 'eroe non trovato fra i corpi con testimone', n: L.corpi.length };
  /* il riferimento dell'eroe e' la SUA FIGURINA (cm/100), quello degli altri la statura con cui sono dichiarati (in partita = la loro figurina, giro 412) */
  const r = (c, ref) => (modo === 'scala' ? c.sy : c.alt3d) / (ref || c.h); const mA = med(A.map(c => r(c))); const out = { n: L.corpi.length, altri: A.length, fig: L.fig, eroe: { h: E.h, girth: E.girth, alt3d: E.alt3d, suola: E.suola, corp: E.corp }, rapEroe: L.fig && L.fig.cm ? +(r(E, L.fig.cm / 100) / mA).toFixed(4) : null };
  out.altMax = Math.max(...A.map(c => c.alt3d)); out.altMin = Math.min(...A.map(c => c.alt3d)); out.piuAlto = E.alt3d >= out.altMax;
  if (L.fig) { out.cm = L.fig.cm; out.kg = L.fig.kg; out.girthFig = +(L.fig.kg / (22.4 * (L.fig.cm / 100) ** 2)).toFixed(3); }
  return out; }
async function braccio(nome, flags) {
  const R = { nome, scene: {}, err: [] }; const tag = nome === 'verde' ? 'dopo' : 'prima';
  /* PARTITA: ingresso → highlight forzati → premiazione */
  { const { ctx, p, err } = await pagina(flags); try {
      await p.evaluate(() => window.__CPM_CAREER.playMatch()); let ok = false;
      for (let k = 0; k < 140; k++) { const f = await fase(p); if (f === 'walkout') await armaSuola(p); if (f === 'walkout' && await pronto(p)) { ok = true; break; } if (f === 'playing') break; await clic(p, 'Vedi le formazioni|Ingresso in campo|Diplomatico|Siamo pronti|Continua'); await sleep(700); }
      if (ok) { await p.waitForFunction(() => { const S = window.__CPM3D && window.__CPM3D.scene; if (!S) return false; let n = 0, pr = 0; S.traverseVisible(o => { if (o.userData && o.userData.chi240 && o.userData.chi240.nome) { n++; const h = o.userData.cpmNativeHair; if (h && h.applied) pr++; } }); return n >= 22 && pr === n; }, null, { timeout: 60000 }).catch(() => {}); await sleep(2500);
        /* [giro 443] la suola dell'eroe oscilla col passo dell'ingresso (MISURATO, sonda misura-443.mjs, 24 letture in 15 s: da -0,086 a
           +0,107, uguale nei due bracci). Una sola lettura per braccio confrontava due istanti del passo (in CI verde 0,101 contro rosso
           -0,015). Ora fino a 40 letture ravvicinate per tutto il walkout (almeno 12: 16 letture, circa 5 s, davano ancora -0,090 contro -0,068
           sul banco, pochi appoggi del passo): vale la suola PIU' BASSA (il piede in appoggio), la statura piu' alta. */
        /* [giro 479] la suola dell'eroe si legge a OGNI FOTOGRAMMA del walkout, dentro la pagina (solo l'eroe, stessi vertici di leggi()).
           MISURATO: le 12-40 letture da fuori (22 corpi a lettura, ~0,15 s + il tempo della lettura fra l'una e l'altra) colgono l'appoggio
           del piede solo a volte: treno 221, stesso codice, verde -0,091 nella prima corsa e -0,054 nella seconda (rosso -0,094/-0,095);
           sul banco con un altro processo accanto -0,077 contro -0,098. Ogni fotogramma disegnato e' un campione: la suola piu' bassa e'
           il piede in appoggio, quale che sia la velocita' della macchina. Servono almeno 40 fotogrammi (altrimenti non giudicato). */
        await armaSuola(p);/* [giro 486] gia' armato al primo fotogramma del walkout (sopra); qui solo se il ciclo l'avesse mancato */
        /* [giro 486] le letture le fa la pagina (armaSuola): qui si aspetta che ne abbia 40 o che il walkout finisca, poi si raccolgono */
        for (let k = 0; k < 400; k++) { const q = await p.evaluate(() => { const st = window.__S479 || {}; return { nl: st.nl || 0, fine: !!st.fine }; }).catch(() => ({ nl: 0, fine: true })); if (q.nl >= 40 || q.fine) break; await sleep(150); }
        let L = await p.evaluate(() => { const st = window.__S479 || {}; let fig = null; try { fig = datiFigurina23('giocatore', 'eroe', null); } catch (e) {} const corpi = Object.values(st.c || {}).map(r => ({ ...r, alt3d: +r.alt3d.toFixed(3), suola: +r.suola.toFixed(3) }));
          return { corpi: corpi.length ? corpi : null, fig: fig ? { cm: fig.cm, kg: fig.kg } : null, ph: window.__CPM_PHASE ? window.__CPM_PHASE() : null, nl: st.nl || 0, tCap: st.tCap != null ? st.tCap : null }; }).catch(e => ({ errore: String(e.message).slice(0, 160) })), nIng = L && L.nl || 0;
        if (L) L.nIng = nIng;
        const F479 = await p.evaluate(() => { const st = window.__S479 || {}; st.stop = 1; return { n: st.n || 0, min: isFinite(st.min) ? +st.min.toFixed(3) : null, max: isFinite(st.max) ? +st.max.toFixed(3) : null, eroe: !!st.eroe, err: st.err || null, fine: !!st.fine, tE: st.tE != null ? st.tE : null, tCap: st.tCap != null ? st.tCap : null, s: st.dur != null ? st.dur : +((performance.now() - (st.t0 || 0)) / 1000).toFixed(1) }; }).catch(() => ({ n: 0 }));
        if (L && L.corpi) { const e = L.corpi.find(c => c.eroe); L.f479 = F479; if (e && F479.min != null && F479.min < e.suola) e.suola = F479.min; }
        R.scene.ingresso = sintesi(L, 'vertici'); if (R.scene.ingresso && !R.scene.ingresso.errore) { R.scene.ingresso.letture = L.nIng; R.scene.ingresso.fotogrammi = L.f479; } if (R.scene.ingresso && !R.scene.ingresso.errore && !(L.f479 && L.f479.n >= 40)) R.scene.ingresso = { errore: `ingresso: suola dell'eroe letta su ${L.f479 ? L.f479.n : 0} fotogrammi (servono 40; walkout ${L.f479 && L.f479.fine ? 'finito' : 'in corso'} dopo ${L.f479 ? L.f479.s : '?'} s, capelli a ${L.tCap} s, letture ${L.nIng})` }; if (R.scene.ingresso && !R.scene.ingresso.errore && !(L.nIng >= 12)) R.scene.ingresso = { errore: `ingresso: solo ${L.nIng} letture in walkout (servono 12; capelli a ${L.tCap} s, walkout ${L.f479 && L.f479.fine ? 'finito' : 'in corso'} dopo ${L.f479 ? L.f479.s : '?'} s)` }; R.tabIngresso = L && L.corpi ? L.corpi.map(c => `${c.eroe ? '*' : ' '}${(c.nome || '?').padEnd(20)} h ${c.h} 3D ${Math.round(c.alt3d * 100)} cm`) : null;
        if (FOTO) { await p.screenshot({ path: `${FOTODIR}431-${tag}-ingresso.png` });
          /* primo piano di confronto: l'eroe fra i due compagni a lui piu' vicini, CLONATI nella posa del momento (SkeletonUtils) in una scena
             a parte, affiancati alla stessa distanza dalla camera, suola sul pavimento; righe a 1,8 · 1,9 · 2,0 m; sotto ogni corpo nome,
             cm della figurina e cm misurati sui vertici (del corpo vero, nel gioco) */
          const u = await p.evaluate(() => { const T = THREE, D = window.__CPM3D, S = D.scene, R = D.renderer; const L = []; S.updateMatrixWorld(true); S.traverseVisible(o => { if (o.userData && o.userData.alt431) L.push(o); });
            const E = L.find(o => o.userData.chi240 && o.userData.chi240.ruolo === 'eroe'); if (!E) return null; const pe = E.getWorldPosition(new T.Vector3());
            const vic = L.filter(o => o !== E && o.userData.chi240 && o.userData.chi240.ruolo === 'home').map(o => [o, o.getWorldPosition(new T.Vector3()).distanceTo(pe)]).sort((a, c) => a[1] - c[1]).slice(0, 2).map(x => x[0]);
            const tre = [vic[0], E, vic[1]].filter(Boolean); const v = new T.Vector3();
            const alt = o => { let lo = Infinity, hi = -Infinity; o.traverseVisible(m => { if (!m.isSkinnedMesh) return; const pa = m.geometry.attributes.position, st = Math.max(1, Math.floor(pa.count / 3000)); for (let i = 0; i < pa.count; i += st) { v.fromBufferAttribute(pa, i); m.boneTransform(i, v); v.applyMatrix4(m.matrixWorld); lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); } }); return [lo, hi]; };
            const SC = new T.Scene(); SC.background = new T.Color(0xdfe3ea); SC.add(new T.HemisphereLight(0xffffff, 0x667788, 0.9)); const dl = new T.DirectionalLight(0xffffff, 0.8); dl.position.set(2, 5, 6); SC.add(dl);
            const fl = new T.Mesh(new T.PlaneGeometry(12, 4), new T.MeshBasicMaterial({ color: 0x9aa6b4 })); fl.rotation.x = -Math.PI / 2; SC.add(fl);
            for (const y of [1.8, 1.9, 2.0]) { const ln = new T.Mesh(new T.PlaneGeometry(5.4, 0.006), new T.MeshBasicMaterial({ color: 0x334155 })); ln.position.set(0, y, 0); SC.add(ln); }
            const etich = []; tre.forEach((o, k) => { const ws = new T.Vector3(), wq = new T.Quaternion(); o.matrixWorld.decompose(new T.Vector3(), wq, ws); const cl = T.SkeletonUtils.clone(o); cl.position.set(0, 0, 0); cl.quaternion.identity(); cl.scale.copy(ws);
              const g = new T.Group(); g.add(cl); g.position.set((k - (tre.length - 1) / 2) * 1.6, 0, 0); SC.add(g); g.updateMatrixWorld(true); const [lo] = alt(cl); g.position.y -= lo; g.updateMatrixWorld(true);
              const [l2, h2] = alt(o); const eroe = o === E; let cm = null; try { cm = datiFigurina23('giocatore', eroe ? 'eroe' : o.userData.chi240.nome, eroe ? null : o.userData.chi240.nome).cm; } catch (e) {}
              etich.push({ k, nome: o.userData.chi240.nome, eroe, cm, m3: Math.round((h2 - l2) * 100) }); });
            const cam = new T.PerspectiveCamera(22, 1.5, 0.1, 100); cam.position.set(0, 1.0, 9.5); cam.lookAt(0, 1.0, 0);
            etich.forEach(e => { const q = new T.Vector3((e.k - (tre.length - 1) / 2) * 1.6, 0, 0).project(cam); e.x = (q.x + 1) / 2 * 900; });
            const ry = [1.8, 1.9, 2.0].map(y => ({ y, py: (1 - (new T.Vector3(2.7, y, 0).project(cam).y + 1) / 2) * 600 }));
            const sz = R.getSize(new T.Vector2()); R.setSize(900, 600, false); R.render(SC, cam); const img = R.domElement.toDataURL('image/png'); R.setSize(sz.x, sz.y, false);
            return { img, etich, ry }; }).catch(e => { console.log('foto431', e.message); return null; });
          const uu = u && await p.evaluate(({ img, etich, ry }) => new Promise(res => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = 900; cv.height = 690; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 900, 690); g.drawImage(im, 0, 0);
              g.textAlign = 'left'; g.fillStyle = '#334155'; g.font = '13px sans-serif'; for (const r of ry) g.fillText(r.y.toFixed(1).replace('.', ',') + ' m', 812, r.py - 4); g.textAlign = 'center'; for (const e of etich) { g.fillStyle = e.eroe ? '#b91c1c' : '#111'; g.font = 'bold 17px sans-serif'; g.fillText(e.nome + (e.eroe ? ' (eroe)' : ''), e.x, 628); g.font = '15px sans-serif'; g.fillText(`figurina ${e.cm} cm · 3D ${e.m3} cm`, e.x, 652); } res(cv.toDataURL('image/png')); }; im.src = img; }), u);
          const u2 = uu || null;
          if (u2) fs.writeFileSync(`${FOTODIR}431-${tag}-ingresso-vicini.png`, Buffer.from(u2.split(',')[1], 'base64')); } }
      else R.scene.ingresso = { errore: 'ingresso in campo mai raggiunto coi corpi pronti' };
      for (let k = 0; k < 80; k++) { if (await fase(p) === 'playing' && await pronto(p)) break; await clic(p, 'Salta|Continua|Siamo pronti|Vedi le formazioni|Ingresso in campo|Diplomatico'); await sleep(700); }
      const forz = await p.evaluate(() => typeof window.__CPM_FORCE_SIT === 'function' && typeof window.__CPM_LOAD_ALL === 'function').catch(() => false);
      if (!forz) R.scene.highlight = { errore: 'forzatura delle scene non disponibile' };
      else { await p.evaluate(() => window.__CPM_LOAD_ALL()); await sleep(500); const rap = [], dett = [];
        for (const gi of SCENE_HL) { await p.evaluate(i => window.__CPM_FORCE_SIT(i, false), gi); await sleep(1500);
          for (let s = 0; s < 2; s++) { const L = await leggi(p, 'partita'); if (L && /^hl_/.test(L.ph || '')) { const S = sintesi(L, 'scala'); if (!S.errore && S.altri >= 3) { rap.push(S.rapEroe); dett.push(`gi${gi}: rapporto ${S.rapEroe} · eroe ${Math.round(S.eroe.alt3d * 100)} cm sui vertici (posa) · altri ${S.altri}`); R.scene.highlight = Object.assign(S, { rapTutti: rap, dett }); } } await sleep(500); }
          if (FOTO && gi === SCENE_HL[0]) await p.screenshot({ path: `${FOTODIR}431-${tag}-highlight.png` }); }
        if (!rap.length) R.scene.highlight = { errore: 'nessun campione in hl_* con l\'eroe e almeno 3 altri corpi' };
        else { R.scene.highlight.rapEroe = rap.reduce((m, x) => Math.abs(x - 1) > Math.abs(m - 1) ? x : m, 1); R.scene.highlight.campioni = rap.length; } }
      await p.evaluate(() => window.__CPM_FORCE_CEREMONY && window.__CPM_FORCE_CEREMONY({ name: 'COPPA NAZIONALE', kind: 'cup' })).catch(() => {}); await sleep(5000);
      { const L = await leggi(p, 'partita'); R.scene.premiazione = sintesi(L, 'scala'); if (FOTO) await p.screenshot({ path: `${FOTODIR}431-${tag}-premiazione.png` }); }
    } catch (e) { R.err.push('partita: ' + String(e && e.message || e).slice(0, 200)); } R.err.push(...err.slice(0, 3)); await ctx.close(); }
  /* SERATA di presentazione */
  { const { ctx, p, err } = await pagina(flags, { width: 412, height: 915 }); try { await p.evaluate(() => window.__CPM_CAREER.apriPresentazione(1));
      await p.waitForFunction(() => window.__CPM_PRES142 && window.__CPM_PRES142.men && window.__CPM_PRES142.men.length >= 2, null, { timeout: 90000 });
      await p.waitForFunction(() => window.__CPM_PRES142.men.every(m => { const h = m.userData && m.userData.cpmNativeHair; return h && h.applied; }), null, { timeout: 60000 }).catch(() => {}); await sleep(2500);
      R.scene.serata = sintesi(await leggi(p, 'serata'), 'vertici'); if (FOTO) await p.screenshot({ path: `${FOTODIR}431-${tag}-serata.png` });
    } catch (e) { R.scene.serata = { errore: String(e && e.message || e).slice(0, 200) }; } R.err.push(...err.slice(0, 3)); await ctx.close(); }
  /* PARATA sul pullman */
  { const { ctx, p, err } = await pagina(flags, { width: 412, height: 915 }); try {
      await p.waitForFunction(() => typeof window.__CPM_PARATA198_C === 'function', null, { timeout: 60000 });
      await p.evaluate(() => { const s0 = JSON.parse(localStorage.getItem('cpm-v3')), pl = s0.player || s0; const el = document.createElement('div'); el.id = 'parata431'; el.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000'; document.body.appendChild(el);
        ReactDOM.createRoot(el).render(React.createElement(window.__CPM_PARATA198_C, { club: pl.club, euroWin: true, avatarId: pl.avatarId || 0, heroNum: pl.jerseyNum || 9 })); });
      await p.waitForFunction(() => window.__CPM_PARATA && (window.__CPM_PARATA.men23 || []).length >= 8, null, { timeout: 90000 }); await sleep(3000);
      R.scene.parata = sintesi(await leggi(p, 'parata'), 'scala');/* sul pullman l'eroe alza la coppa: la cima dei vertici e' la mano (misurato +2,9% sui vertici), si giudica la scala */ if (FOTO) await p.screenshot({ path: `${FOTODIR}431-${tag}-parata.png` });
    } catch (e) { R.scene.parata = { errore: String(e && e.message || e).slice(0, 200) }; } R.err.push(...err.slice(0, 3)); await ctx.close(); }
  return R;
}
const out = {};
for (const [nome, flags] of [['verde', []], ['rosso', ['__CPM_NO_G431']]]) if (SOLO.includes(nome)) out[nome] = await braccio(nome, flags);
await b.close(); srv.close();
fs.writeFileSync('out/g431/statura-eroe-431.json', JSON.stringify(out, null, 1));
const SC = ['ingresso', 'highlight', 'premiazione', 'serata', 'parata'];
for (const nome of ['verde', 'rosso']) { const R = out[nome]; if (!R) continue; console.log(nome.toUpperCase());
  for (const s of SC) { const S = R.scene[s]; if (!S || S.errore) { console.log(`  ${s.padEnd(12)} NON GIUDICATO: ${S ? S.errore : 'assente'}`); continue; }
    console.log(`  ${s.padEnd(12)} figurina ${S.cm} cm/${S.kg} kg (corp ${S.girthFig}) · eroe dichiarato ${S.eroe.h} corp ${S.eroe.girth} · 3D vertici ${Math.round(S.eroe.alt3d * 100)} cm (altri ${Math.round(S.altMin * 100)}-${Math.round(S.altMax * 100)}, ${S.altri}) · rapporto eroe/mediana ${S.rapEroe}${S.piuAlto ? ' · IL PIU\' ALTO' : ''} · suola ${S.eroe.suola}${S.campioni ? ' · campioni ' + S.campioni : ''}${S.fotogrammi ? ' · letture ' + S.letture + ' · fotogrammi ' + S.fotogrammi.n + ' (suola ' + S.fotogrammi.min + '..' + S.fotogrammi.max + '; eroe a ' + S.fotogrammi.tE + ' s, capelli a ' + S.fotogrammi.tCap + ' s, walkout ' + (S.fotogrammi.fine ? 'finito' : 'in corso') + ' a ' + S.fotogrammi.s + ' s)' : ''}`); }
  if (MISURA && R.tabIngresso) R.tabIngresso.forEach(x => console.log('     ' + x)); if (R.err.length) console.log('  errori: ' + JSON.stringify(R.err)); }
if (MISURA) process.exit(0);
const g = [];
if (out.verde) { const V = out.verde;
  for (const s of SC) { const S = V.scene[s], add = x => g.push(`verde · ${s}: ${x}`); if (!S || S.errore) { add('non giudicato — ' + (S ? S.errore : 'assente')); continue; }
    if (!S.cm) { add('non giudicato — figurina dell\'eroe senza cm'); continue; }
    if (!(Math.abs(S.eroe.h - S.cm / 100) <= 0.005)) add(`statura dichiarata ${S.eroe.h} contro figurina ${S.cm / 100}`);
    if (!(Math.abs(S.rapEroe - 1) <= 0.03)) add(`rapporto statura 3D / figurina dell'eroe ${S.rapEroe} della mediana degli altri (tolleranza ±3%)`);
    if (['ingresso', 'highlight', 'premiazione'].includes(s) && !(S.eroe.girth != null && Math.abs(S.eroe.girth - S.girthFig) <= 0.01)) add(`corporatura dell'eroe ${S.eroe.girth} contro figurina ${S.girthFig}`); }
  const Vi = V.scene.ingresso, Ri = out.rosso && out.rosso.scene.ingresso;
  if (Vi && !Vi.errore && Ri && !Ri.errore && !(Math.abs(Vi.eroe.suola - Ri.eroe.suola) <= 0.02)) g.push(`verde · ingresso: suola dell'eroe ${Vi.eroe.suola} contro rosso ${Ri.eroe.suola} (tolleranza 2 cm)`);
  if (V.err.length) g.push('verde · errori di pagina: ' + JSON.stringify(V.err)); }
if (out.rosso) { const S = out.rosso.scene.ingresso; if (!S || S.errore) g.push('rosso · ingresso: non giudicato — ' + (S ? S.errore : 'assente'));
  else if (!(S.rapEroe > 1.03 && S.cm && Math.abs(S.eroe.h - S.cm / 100) > 0.005)) g.push(`rosso · ingresso: il difetto non si vede (rapporto ${S.rapEroe}, dichiarata ${S.eroe.h}, figurina ${S.cm})`); }
if (g.length) { console.log('❌ statura-eroe-431'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ statura-eroe-431 verde (e il rosso si vede)');
