#!/usr/bin/env node
/* [giro 489 · PO-708, decisione PO 29/11 «ok, ma l'aspetto deve essere quello delle figurine come nelle altre scene 3D»] GUARDIANO ritiro-489.
   Il racconto del ritiro ha il campo 3D acceso di default (campo vivo dietro ogni scheda + foto di squadra). Verde e rosso nello stesso comando.
   VERDE (nessuna bandiera), telefono 390x844, ora forzata (CPM_TOD, default day):
     A. figurine: sulla scheda della foto, a teste nuove PRONTE (giro 512), il testimone misuraPelle240 elenca i corpi; ogni corpo con un nome
        ha la testa della classe della sua figurina (VAR, come pelle-240) e il viso reso entro DE_PELLE (12, CIE76, la soglia del giro 225/240)
        dal RITRATTO NELLA STESSA ZONA, PIXEL PER PIXEL (giro 512, decisione PO 02/12 «Cambia riferimento»: vedi il blocco A; fino al giro 508
        era la mediana del riquadro occhi-naso x 40-60% · y 36-50%, che coincideva per costruzione con le teste vecchie tinte uniformi).
        Scena ferma: OGNI corpo. Attesi 12 corpi con figurina (portiere, nove compagni, eroe, mister).
     B. motivo della maglia: per ogni corpo di movimento la maglia ha la texture della partita (kitCG489) col motivo del club (kitPatternFor):
        sulla texture, fra i pixel della maglia, il colore del club e il secondo colore stanno ciascuno sopra QUOTA_COL (club a strisce).
     C. cartolina: «Scatta» mostra la cartolina, e dopo la scelta finale l'ultima voce del diario e' la cartolina (cartolina489), solo testo.
     D. il racconto si salta senza errori: «Vai al finale» dalla prima scheda e «Salta il racconto» dal wizard chiudono il ritiro (campDone),
        zero errori di pagina.
     E. effetti invariati: forma, morale, fatica, fiducia, chimica dopo «Testa bassa» (con la foto scattata) e dopo «Salta il racconto»
        identici al braccio rosso (racconto del giro 481, senza 3D).
   ROSSO (__CPM_NO_G489 + __CPM_RITIRO481: le bozze del giro 481, corpi dal seme e maglie a tinta unita): il guardiano deve vedere il difetto
   su A (capelli o pelle fuori), B (motivo assente) e C (nessuna cartolina). «Non giudicato» = rosso.
   ROSSO-VISO (giro 512, solo banco: il gioco non cambia): come il verde, ma il guardiano tinge ogni viso UNIFORME alla carnagione della sua
   figurina scurita di SCURO (trama 1×1 al posto del ritratto cotto). Capelli e forma restano giusti: la sola misura del viso deve cadere su
   almeno MIN_SCURI corpi, altrimenti il confronto della pelle e' cieco.
   MISURATO (giro 512, giorno): con SCURO 0,45 cade 12/12; con 0,6 cade solo 3/12 — un viso uniforme scuro del 40% il guardiano NON lo vede,
   perche' il rendering schiarisce i visi cotti di una quantita' che cambia da corpo a corpo (verde: L* +4…+17 sul ritratto). CPM_SCURO per misurare.
   Uso: node ritiro-489.mjs · CPM_SOLO=verde|rosso|rossoviso · CPM_TOD=day|dusk · CPM_NO_TESTE=1 (teste spente, solo misura)
        · CPM_RAGGIO (default 0,10, deve stare nella foto del testimone) · CPM_DIAG512=1 (immagini foto | ritratto dalla stessa camera) */
import { startServer, launchBrowser, sleep } from './lib/harness.mjs';
import { apriRitiro, attendiPronta, vaiAllaFoto, clicca } from './misura-489.mjs';
import fs from 'node:fs';
fs.mkdirSync('out/g489', { recursive: true });
const RAGGIO = +(process.env.CPM_RAGGIO || 0.10), RAGGIO_VECCHIO = 0.18, DE_PELLE = 12, MIN_FIG = 12, QUOTA_COL = 0.15, SCURO = +(process.env.CPM_SCURO || 0.45), MIN_SCURI = 9, NO_TESTE = !!process.env.CPM_NO_TESTE, TOD = process.env.CPM_TOD || 'day', SOLO = (process.env.CPM_SOLO || 'verde,rosso').split(',');
const VAR = { neri: 'black', castani: 'brown', biondi: 'blond', rossi: 'auburn', brizzolati: 'brown' };
const lab = ([r, g, bb]) => { const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; const R = f(r), G = f(g), B = f(bb);
  let x = (R * .4124 + G * .3576 + B * .1805) / .95047, y = R * .2126 + G * .7152 + B * .0722, z = (R * .0193 + G * .1192 + B * .9505) / 1.08883; const t = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116; x = t(x); y = t(y); z = t(z); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
const dE = (a, c) => { const A = lab(a), C = lab(c); return Math.hypot(A[0] - C[0], A[1] - C[1], A[2] - C[2]); };
const K = ['form', 'morale', 'fatigue', 'coachTrust', 'teamChemistry', 'campDone'];
const leggi = (page) => page.evaluate((K) => { try { const p = JSON.parse(localStorage.getItem('cpm-v3')).player; const o = {}; K.forEach(k => o[k] = p[k]); o.diario = (p.diary || []).slice(-2); return o; } catch (e) { return null; } }, K);
const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
async function braccio(nome, init, opz) { opz = opz || {}; const R = { nome, err: [] }; if (NO_TESTE) init = { ...init, __CPM_NO_TESTE496: 1 }; if (process.env.CPM_DIAG512) init = { ...init, __DIAG512: 1 };/* solo misura: immagini foto | ritratto dalla stessa camera in out/g489/diag512-* */
  /* 1. racconto intero: campo vivo → foto (figurine, maglie, scatto) → scelta «Testa bassa» */
  { const { ctx, page, err, ok } = await apriRitiro(b, port, { __CPM_GLB: true, __CPM_TOD: TOD, ...init }); try {
    R.aperto = ok; const s = await attendiPronta(page); R.stato = s;
    await page.waitForFunction(() => { const D = window.__CPM_R481_DBG; return D && D.uomini.length && D.uomini.every(u => { const h = u.av.userData.cpmNativeHair; return h && h.applied; }); }, null, { timeout: 60000 }).catch(() => {});
    /* il campo vivo si muove: due istantanee del gruppo a 1,5 s */
    const pos = () => page.evaluate(() => { const D = window.__CPM_R481_DBG; return D ? D.uomini.map(u => [u.av.position.x, u.av.position.z]) : []; });
    const p0 = await pos(); await sleep(1500); const p1 = await pos(); R.mossi = p0.filter((q, i) => p1[i] && Math.hypot(q[0] - p1[i][0], q[1] - p1[i][1]) > 0.3).length;
    R.foto = await vaiAllaFoto(page); await sleep(3000);
    /* [giro 512] si giudicano le teste FINITE: si aspetta che ogni corpo con la testa nuova l'abbia cotta e indossata (a 3 s dalla foto erano
       2 su 12, e il guardiano misurava un misto di teste vecchie tinte a «p» e di teste cotte). Teste spente: nessuna attesa. */
    { const t0 = Date.now(); await page.waitForFunction(() => { const D = window.__CPM_R481_DBG; if (!D) return false; const U = D.uomini.map(u => u.av.userData.testa470).filter(Boolean); return U.every(x => x.pronta); }, null, { timeout: 120000 }).catch(() => {});
      R.teste = await page.evaluate(() => { const D = window.__CPM_R481_DBG; const U = D ? D.uomini.map(u => u.av.userData.testa470).filter(Boolean) : []; return { con: U.length, pronte: U.filter(x => x.pronta).length }; }); R.teste.ms = Date.now() - t0; await sleep(1200); }
    /* [giro 512] braccio ROSSO-VISO (solo banco, il gioco non cambia): ogni viso tinto UNIFORME alla carnagione della sua figurina scurita di
       SCURO (la trama cotta del ritratto sostituita da una trama 1×1 sullo stesso materiale; le teste vecchie, se ci sono, scurite sul loro
       vettore di tinta uPelle225). Capelli e forma restano: se il guardiano vede, vede la PELLE. */
    if (opz.scuro) R.scuriti = await page.evaluate((f) => { const D = window.__CPM_R481_DBG; let n = 0; const fatti = new Set();
      D.uomini.forEach(u => { const U = u.av.userData.testa470, hx = String((U && U.pelle) || 'c8956a').replace('#', ''), v = parseInt(hx, 16), col = [(v >> 16) & 255, (v >> 8) & 255, v & 255].map(x => Math.round(x * f));
        const tx = new THREE.DataTexture(new Uint8Array([col[0], col[1], col[2], 255]), 1, 1, THREE.RGBAFormat); tx.needsUpdate = true;
        u.av.traverse(m => { if (!m.isMesh || !m.material) return; for (const mt of (Array.isArray(m.material) ? m.material : [m.material])) { if (!mt || fatti.has(mt)) continue;
          if (typeof TESTE470 !== 'undefined' && TESTE470.fatti && TESTE470.fatti.get(mt) && mt.map) { fatti.add(mt); mt.map = tx; n++; }
          else if (mt.userData && mt.userData.u225 && mt.userData.u225.isVector3) { fatti.add(mt); mt.userData.u225.multiplyScalar(f); n++; } } }); }); return n; }, SCURO);
    /* A. figurine: tre passate, per ogni corpo la migliore (come pelle-240).
       [giro 512 · decisione PO 02/12 «Cambia riferimento»] IL RIFERIMENTO E' IL RITRATTO NELLA ZONA CHE IL TESTIMONE LEGGE, PIXEL PER PIXEL.
       Prima (giri 489-508) il viso reso si confrontava con la mediana del riquadro occhi-naso della figurina (x 40-60 % · y 36-50 %, ombre
       comprese): coincideva per costruzione con le teste vecchie, tinte uniformi a quel colore; con le teste cotte dal ritratto (7.999.223) no.
       Ora: il testimone misuraPelle240 (src/16) fa il primo piano del viso e ne fotografa il centro (W.foto). Il guardiano rifa' la STESSA
       camera (stesse ossa e stessi passi del testimone, sulla posa vera del corpo), disegna per conto suo i triangoli della testa (vertici
       con la pelle dello scheletro applicata, z-buffer) e sa cosi', per ogni pixel della foto, quale punto della testa vi si vede e da quale
       punto del ritratto e' stato dipinto (la proiezione di fronte del gioco, R.px, sul vertice prima delle deformazioni: e' la regola con
       cui il gioco ha cotto la testa). Per ogni pixel del riquadro che la regola del testimone chiama pelle (R>G>B, R>70) si prende il
       pixel del ritratto corrispondente: il riferimento e' la loro mediana per canale. Una maschera sola (quella del 3D), stessi pixel,
       stessa regola sui due lati. Il riquadro deve stare tutto nella foto del testimone (lato 360 px): raggio 0,10 (era 0,18; il giro 331
       lo aveva allargato perche' il riquadro piccolo cadeva ora sulle labbra ora sulla guancia: con una maschera sola il riferimento segue
       lo stesso punto). Corpi SENZA la testa nuova (teste spente): la testa vecchia e' tinta uniforme, non e' dipinta dal ritratto → si
       resta al riferimento di prima (occhi-naso), dichiarato nella stampa. */
    const corpi = {};
    /* nessuna testa nuova in scena (teste spente, bozze del rosso): riquadro e riferimento di prima, identici al guardiano del giro 489 */
    const RG = (R.teste && R.teste.con > 0) ? RAGGIO : RAGGIO_VECCHIO; R.raggio = RG;
    for (let g = 0; g < 3; g++) { await page.evaluate((RG) => { window.__CPM_G240W = { chiedi: true, scena: 'ritiro', esiti: [], raggio: RG, foto: [], fotoMax: 16 }; }, RG);
      await page.waitForFunction(() => window.__CPM_G240W.esiti.length > 0, null, { timeout: 30000 }).catch(() => {});
      const E = await page.evaluate(async () => { const W = window.__CPM_G240W; const E = W.esiti[0]; if (!E) return null; const cache = window.__c489 || (window.__c489 = {}), D = window.__CPM_R481_DBG, T = THREE;
        /* la camera del testimone sulla POSA VERA del corpo (stesse ossa e stessi passi di misuraPelle240: in foto di squadra c'e' chi e'
           accovacciato e chi alza la testa) e il disegno della testa da quella camera: per ogni pixel (dx a destra, dy in su dal centro, pixel
           del disegno) il punto del ritratto che vi si vede, o niente */
        const disegna512 = (nome, Rpx) => { const u = D && D.uomini.find(x => x.av.userData.chi240 && x.av.userData.chi240.nome === nome); if (!u) return { perche: 'corpo' }; const U = u.av.userData.testa470, Rt = U && U.rit; let sm = null;
          u.av.traverse(o => { if (sm || !o.isSkinnedMesh || !o.skeleton || !o.material || !o.visible || !o.userData.geo0_470) return; sm = o; });
          if (!U) return { perche: 'teste spente' }; if (!U.pronta || !Rt || !Rt.px || !sm) return { perche: 'testa non pronta' };
          const lod = TESTE470.LOD[sm.userData.geo0_470.attributes.position.count], g0 = lod && TESTE470.geo[lod], G = sm.geometry, PA = G.attributes.position, n = PA.count;
          if (!g0 || !g0.isBufferGeometry || g0.attributes.position.count !== n) return { perche: 'geometria' }; const base = (g0.userData && g0.userData.neu474) || g0.attributes.position.array;
          u.av.updateMatrixWorld(true); sm.skeleton.update(); const bs = sm.skeleton.bones, B = x => bs.find(b => b.name === x) || null, hb = B('head'), nb = B('neck_01'), ar = B('upperarm_r'), al = B('upperarm_l'), fb = B('foot_l'); if (!hb || !ar || !al) return { perche: 'ossa' };
          const Wp = o => o.getWorldPosition(new T.Vector3()), hp = Wp(hb), up = new T.Vector3(0, 1, 0), side = Wp(ar).sub(Wp(al)); side.y = 0; if (side.lengthSq() < 1e-8) return { perche: 'ossa' }; side.normalize();
          const fwd = up.clone().cross(side).normalize(); let k = 1; if (fb) { const h = hp.y - Wp(fb).y; if (h > 0.6 && h < 3) k = h / 1.5; }
          let su = up.clone(); if (nb) { su = hp.clone().sub(Wp(nb)); if (su.lengthSq() > 1e-6) { su.normalize(); fwd.addScaledVector(su, -fwd.dot(su)); if (fwd.lengthSq() > 1e-6) fwd.normalize(); } else su = up.clone(); }
          const face = hp.clone().addScaledVector(su, 0.07 * k).addScaledVector(fwd, 0.09 * k), gl = D.renderer.getContext(), Wd = gl.drawingBufferWidth, Hd = gl.drawingBufferHeight;
          const cam = new T.PerspectiveCamera(30, Wd / Math.max(1, Hd), 0.03, 80); cam.up.copy(su); cam.position.copy(face).addScaledVector(fwd, 0.48 * k); cam.lookAt(face); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
          /* vertici: pelle dello scheletro (boneTransform di three) → mondo → schermo; ritratto: R.px del vertice di base (frazioni dell'immagine) */
          const sx = new Float32Array(n), sy = new Float32Array(n), sz = new Float32Array(n), fx = new Float32Array(n), fy = new Float32Array(n), v = new T.Vector3();
          for (let i = 0; i < n; i++) { v.fromBufferAttribute(PA, i); sm.boneTransform(i, v); v.applyMatrix4(sm.matrixWorld); sz[i] = v.distanceTo(cam.position); v.project(cam); sx[i] = v.x * Wd / 2; sy[i] = v.y * Hd / 2; const p = Rt.px(base[i * 3], base[i * 3 + 1], base[i * 3 + 2]); fx[i] = p[0] / Rt.L; fy[i] = p[1] / Rt.L; }
          const N = 2 * Rpx + 1, zb = new Float32Array(N * N).fill(1e9), ox = new Float32Array(N * N).fill(-1), oy = new Float32Array(N * N), idx = G.index ? G.index.array : null, nt = idx ? idx.length / 3 : n / 3;
          for (let t = 0; t < nt; t++) { const a = idx ? idx[t * 3] : t * 3, b = idx ? idx[t * 3 + 1] : t * 3 + 1, c = idx ? idx[t * 3 + 2] : t * 3 + 2;
            const x0 = Math.max(-Rpx, Math.ceil(Math.min(sx[a], sx[b], sx[c]) - 0.5)), x1 = Math.min(Rpx, Math.floor(Math.max(sx[a], sx[b], sx[c]) - 0.5)), y0 = Math.max(-Rpx, Math.ceil(Math.min(sy[a], sy[b], sy[c]) - 0.5)), y1 = Math.min(Rpx, Math.floor(Math.max(sy[a], sy[b], sy[c]) - 0.5));
            if (x0 > x1 || y0 > y1) continue; const den = (sy[b] - sy[c]) * (sx[a] - sx[c]) + (sx[c] - sx[b]) * (sy[a] - sy[c]); if (Math.abs(den) < 1e-9) continue;
            for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) { const X = px + 0.5, Y = py + 0.5, w0 = ((sy[b] - sy[c]) * (X - sx[c]) + (sx[c] - sx[b]) * (Y - sy[c])) / den, w1 = ((sy[c] - sy[a]) * (X - sx[c]) + (sx[a] - sx[c]) * (Y - sy[c])) / den, w2 = 1 - w0 - w1;
              if (w0 < 0 || w1 < 0 || w2 < 0) continue; const z = w0 * sz[a] + w1 * sz[b] + w2 * sz[c], o = (py + Rpx) * N + px + Rpx; if (z >= zb[o]) continue; zb[o] = z; ox[o] = w0 * fx[a] + w1 * fx[b] + w2 * fx[c]; oy[o] = w0 * fy[a] + w1 * fy[b] + w2 * fy[c]; } }
          return { k: +k.toFixed(3), Hd, qui: (dx, dy) => { const px = Math.floor(dx), py = Math.floor(dy); if (px < -Rpx || py < -Rpx || px > Rpx || py > Rpx) return null; const o = (py + Rpx) * N + px + Rpx; return ox[o] < 0 ? null : [ox[o], oy[o]]; } }; };
        const decodifica = (url) => new Promise(res => { const im = new Image(); im.onload = () => { try { const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; const g = cv.getContext('2d'); g.drawImage(im, 0, 0); res({ w: cv.width, h: cv.height, d: g.getImageData(0, 0, cv.width, cv.height).data }); } catch (e) { res(null); } }; im.onerror = () => res(null); im.src = url; setTimeout(() => res(null), 8000); });
        const nominati = E.corpi.filter(c => c.nome), foto = (W.foto || []).length === nominati.length ? W.foto : null;/* il testimone fotografa i soli corpi con un nome, nell'ordine dei corpi */
        for (const c of E.corpi) { if (!c.nome) continue; const fg = window.__CPM_FIG240 ? window.__CPM_FIG240(c.nome, c.ruolo === 'mister' ? 'mister' : undefined) : null; if (!fg) continue; c.fig = { n: fg.n, h: fg.h, p: fg.p };
          if (!cache[fg.file]) cache[fg.file] = await decodifica(fg.file);
          const I = cache[fg.file]; if (!I) continue;
          /* PRIMA (giri 489-508): mediana del riquadro occhi-naso, tutti i pixel. Resta solo come confronto. */
          { const x0 = Math.floor(I.w * .40), y0 = Math.floor(I.h * .36), x1 = Math.floor(I.w * .60), y1 = Math.floor(I.h * .50), q = [[], [], []];
            for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const o = (y * I.w + x) * 4; q[0].push(I.d[o]); q[1].push(I.d[o + 1]); q[2].push(I.d[o + 2]); }
            c.visoPrima = q.map(z => { z.sort((a, b) => a - b); return z[z.length >> 1]; }); }
          /* ORA: una maschera sola, quella del 3D */
          const gl0 = D && D.renderer && D.renderer.getContext(), Rpx = gl0 ? Math.max(4, Math.round(gl0.drawingBufferHeight * W.raggio)) : 0, F = foto ? await decodifica(foto[nominati.indexOf(c)]) : null, DS = F ? disegna512(c.nome, Rpx) : null;
          c.rif512 = { foto: !!F, perche: DS ? (DS.perche || null) : 'foto' }; c.viso = null;
          if (DS && DS.perche === 'teste spente') { c.viso = c.visoPrima; c.rif512.tipo = 'occhi-naso (testa vecchia, tinta uniforme)'; continue; }
          if (!DS || DS.perche) continue; const S = F.w, h0 = S / 2; c.rif512.dentro = Rpx <= h0; c.rif512.tipo = 'ritratto, stessi pixel';
          const q = [[], [], []], q3 = [[], [], []]; let senza = 0;
          for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) { const dx = px + 0.5 - h0, dy = h0 - (py + 0.5); if (Math.abs(dx) > Rpx || Math.abs(dy) > Rpx) continue; const o = (py * S + px) * 4, r0 = F.d[o], g0 = F.d[o + 1], b0 = F.d[o + 2];
            if (!(r0 > g0 && g0 > b0 && r0 > 70)) continue; const f = DS.qui(dx, dy); if (!f) { senza++; continue; } const ix = Math.floor(f[0] * I.w), iy = Math.floor(f[1] * I.h);
            if (ix < 0 || iy < 0 || ix >= I.w || iy >= I.h) { senza++; continue; } const oi = (iy * I.w + ix) * 4; q[0].push(I.d[oi]); q[1].push(I.d[oi + 1]); q[2].push(I.d[oi + 2]); q3[0].push(r0); q3[1].push(g0); q3[2].push(b0); }
          const med = q => q.map(z => { z.sort((a, b) => a - b); return z[z.length >> 1]; });
          Object.assign(c.rif512, { n: q[0].length, senza, k: DS.k, R: Rpx, resoFoto: q3[0].length ? med(q3) : null }); if (q[0].length >= 30 && c.rif512.dentro && senza <= q[0].length * 0.25) c.viso = med(q);/* pelle 3D senza un punto della testa dietro (collo del corpo, orecchio di un'altra maglia): oltre un quarto = non giudicato */
          if (window.__DIAG512) { try { const cv = document.createElement('canvas'); cv.width = S * 2; cv.height = S; const g = cv.getContext('2d'), O = g.createImageData(S * 2, S);/* a sinistra la foto del testimone, a destra il ritratto visto dalla stessa camera; il riquadro letto e' il bordo giallo */
            for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) { const o = (py * S + px) * 4, o1 = (py * S * 2 + px) * 4, o2 = o1 + S * 4, dx = px + 0.5 - h0, dy = h0 - (py + 0.5), bordo = Math.abs(Math.max(Math.abs(dx), Math.abs(dy)) - Rpx) < 1.5;
              O.data[o1] = bordo ? 255 : F.d[o]; O.data[o1 + 1] = bordo ? 230 : F.d[o + 1]; O.data[o1 + 2] = bordo ? 0 : F.d[o + 2]; O.data[o1 + 3] = 255;
              const f = DS.qui(dx, dy), ix = f ? Math.floor(f[0] * I.w) : -1, iy = f ? Math.floor(f[1] * I.h) : -1, ok = ix >= 0 && iy >= 0 && ix < I.w && iy < I.h, oi = (iy * I.w + ix) * 4;
              O.data[o2] = bordo ? 255 : ok ? I.d[oi] : 0; O.data[o2 + 1] = bordo ? 230 : ok ? I.d[oi + 1] : 0; O.data[o2 + 2] = bordo ? 0 : ok ? I.d[oi + 2] : 0; O.data[o2 + 3] = 255; }
            g.putImageData(O, 0, 0); c.diag512 = cv.toDataURL('image/jpeg', 0.85); } catch (e) {} }
        }
        return E.corpi; });
      (E || []).forEach(c => { if (!c.nome) return; if (c.viso && c.reso) c.dE = +dE(c.viso, c.reso).toFixed(1); if (c.visoPrima && c.reso) c.dEp = +dE(c.visoPrima, c.reso).toFixed(1); const o = corpi[c.nome]; if (!o || (c.dE != null && (o.dE == null || c.dE < o.dE))) corpi[c.nome] = c; });
      if (Object.values(corpi).length >= MIN_FIG && Object.values(corpi).every(c => c.dE != null && c.dE <= DE_PELLE)) break; await sleep(800); }
    R.corpi = Object.values(corpi).map(c => ({ nome: c.nome, ruolo: c.ruolo, fig: c.fig, capelli: c.capelli, viso: c.viso, reso: c.reso, dE: c.dE, visoPrima: c.visoPrima, dEp: c.dEp, rif512: c.rif512, diag512: c.diag512 }));
    if (opz.soloA) { R.err.push(...err.map(x => 'racconto: ' + x)); await ctx.close(); return R; }
    /* B. motivo della maglia, letto sulla texture della maglia di ogni corpo di movimento */
    R.maglie = await page.evaluate(() => { const D = window.__CPM_R481_DBG; if (!D) return null; const hex = h => { const s = String(h || '').replace('#', ''); return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)]; };
      const club = JSON.parse(localStorage.getItem('cpm-v3')).player.club; const atteso = (window.__CPM_kitPatternFor ? window.__CPM_kitPatternFor(club) : null) || 'solid';
      return D.uomini.filter(u => { const c = u.av.userData.chi240; return c && c.ruolo !== 'mister' && !(u.o && u.o.ruolo === 'gk'); }).map(u => { let map = null; u.av.traverse(m => { if (!m.isMesh || !m.material) return; for (const mt of (Array.isArray(m.material) ? m.material : [m.material])) if (mt && mt.name === 'HyperShirt' && mt.map) map = mt.map; });
        const k = u.av.userData.kit489 || null; const out = { nome: u.av.userData.chi240.nome, atteso, pattern: k && k.pattern, mappa: !!map, qA: 0, qB: 0 };
        if (map && map.image && map.image.getContext) { const A = hex(club.c), B = hex(club.c2), d = map.image.getContext('2d').getImageData(0, 0, map.image.width, map.image.height).data; let n = 0, a = 0, bb = 0;
          for (let i = 0; i < d.length; i += 16) { const da = Math.abs(d[i] - A[0]) + Math.abs(d[i + 1] - A[1]) + Math.abs(d[i + 2] - A[2]), db = Math.abs(d[i] - B[0]) + Math.abs(d[i + 1] - B[1]) + Math.abs(d[i + 2] - B[2]); n++; if (da < 60) a++; else if (db < 60) bb++; }
          out.qA = +(a / n).toFixed(3); out.qB = +(bb / n).toFixed(3); }
        return out; }); });
    /* C. cartolina: scatto, poi scelta finale */
    await clicca(page, 'Scatta'); await sleep(2500); R.cartolinaVista = await page.evaluate(() => !!document.querySelector('[data-cpm=cartolina489]'));
    for (let k = 0; k < 4; k++) { if (!(await clicca(page, '^Avanti →$'))) break; await sleep(700); }
    R.scelta = await clicca(page, 'Testa bassa'); await sleep(1800); R.dopoScelta = await leggi(page);
  } catch (e) { R.err.push('racconto: ' + String(e && e.message || e).slice(0, 160)); } R.err.push(...err.map(x => 'racconto: ' + x)); await ctx.close(); }
  /* D. salti: «Vai al finale» dalla prima scheda */
  { const { ctx, page, err } = await apriRitiro(b, port, { __CPM_GLB: true, __CPM_TOD: TOD, ...init }); try { await sleep(1500);
    R.vaiFinale = await clicca(page, '^Vai al finale$'); await sleep(900); R.sceltaFinale = await clicca(page, 'Testa bassa'); await sleep(1800); R.dopoFinale = await leggi(page);
  } catch (e) { R.err.push('vai al finale: ' + String(e && e.message || e).slice(0, 160)); } R.err.push(...err.map(x => 'vai al finale: ' + x)); await ctx.close(); }
  /* D/E. «Salta il racconto» dal wizard */
  { const ctx0 = await apriRitiroSenzaPartire(init); const { ctx, page, err } = ctx0; try {
    R.salta = await page.locator('button', { hasText: /Salta il racconto/i }).last().click({ timeout: 8000 }).then(() => true).catch(() => false); await sleep(1800); R.dopoSalta = await leggi(page);
  } catch (e) { R.err.push('salta: ' + String(e && e.message || e).slice(0, 160)); } R.err.push(...err.map(x => 'salta: ' + x)); await ctx.close(); }
  return R; }
async function apriRitiroSenzaPartire(init) {/* come apriRitiro, ma si ferma sul wizard (il tasto «Parti» non va premuto): si apre e si torna indietro non si puo', quindi si rifa' la strada */
  const { installCdnRoutes } = await import('./lib/harness.mjs'); const { SAVE489 } = await import('./misura-489.mjs');
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: 'block' }); await installCdnRoutes(ctx); const page = await ctx.newPage(); const err = [];
  page.on('pageerror', e => err.push(String(e.message).slice(0, 200)));
  await page.addInitScript(o => { localStorage.setItem('cpm-v3', JSON.stringify(o.s)); localStorage.setItem('cpm-intro-seen', '1'); Object.assign(window, o.w || {}); }, { s: SAVE489, w: { __CPM_GLB: true, ...init } });
  await page.goto(`http://localhost:${port}/CARRIER-MANAGER-AV.html?cpmtest=1`, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => { const r = document.getElementById('root'); return r && r.children.length > 0; }, null, { timeout: 90000 }); await sleep(2500);
  try { await page.getByText('Continua', { exact: false }).first().click({ timeout: 3000 }); } catch (e) {} await sleep(1500); if (await clicca(page, '^Non ora$')) await sleep(900);
  for (let k = 0; k < 6; k++) { if (await page.locator('button', { hasText: /Salta il racconto/i }).count()) break; try { await page.locator('button', { hasText: /Avvia Stagione/i }).last().click({ timeout: 8000 }); } catch (e) {} await sleep(1500); }
  return { ctx, page, err }; }
const out = {};
if (SOLO.includes('verde')) out.verde = await braccio('verde', {});
if (SOLO.includes('rosso')) out.rosso = await braccio('rosso', { __CPM_NO_G489: 1, __CPM_RITIRO481: 1 });
if (SOLO.includes('rosso') || SOLO.includes('rossoviso')) out.rossoViso = await braccio('rosso-viso', {}, { scuro: true, soloA: true });
await b.close(); srv.close();
for (const k in out) (out[k].corpi || []).forEach((c, i) => { if (c.diag512) { fs.writeFileSync(`out/g489/diag512-${k}-${i}-${String(c.nome).replace(/ /g, '_')}.jpg`, Buffer.from(c.diag512.split(',')[1], 'base64')); delete c.diag512; } });
fs.writeFileSync(NO_TESTE ? 'out/g489/ritiro-489-teste-spente.json' : 'out/g489/ritiro-489.json', JSON.stringify(out, null, 1));
/* giudizi */
const giudicaA = (R) => { const ko = []; const L = (R.corpi || []).filter(c => c.fig && c.viso); if (L.length < MIN_FIG) ko.push(`corpi con figurina misurati ${L.length} < ${MIN_FIG}`);
  L.forEach(c => { if (VAR[c.fig.h] !== c.capelli) ko.push(`${c.nome}: figurina «${c.fig.h}», testa 3D «${c.capelli}»`); if (!(c.dE <= DE_PELLE)) ko.push(`${c.nome}: viso ${c.reso} contro figurina ${c.viso} → ${c.dE}`); }); return ko; };
const giudicaB = (R) => { const ko = []; const M = R.maglie || []; if (M.length < 9) ko.push(`maglie lette ${M.length} < 9`);
  M.forEach(m => { if (m.atteso === 'solid') ko.push(`${m.nome}: il club di prova non ha motivo (atteso «${m.atteso}»): prova non valida`); else if (!m.mappa || m.pattern !== m.atteso || !(m.qA >= QUOTA_COL && m.qB >= QUOTA_COL)) ko.push(`${m.nome}: motivo «${m.pattern}» (atteso «${m.atteso}») · mappa ${m.mappa} · colori ${m.qA}/${m.qB}`); }); return ko; };
const giudicaC = (R) => { const ko = []; const d = (R.dopoScelta && R.dopoScelta.diario) || []; const c = d.find(x => x && x.cartolina489); if (!R.cartolinaVista) ko.push('cartolina non mostrata dopo «Scatta»'); if (!c) ko.push('nessuna cartolina nel diario'); else if (/data:|base64|<img/i.test(JSON.stringify(c))) ko.push('la cartolina del diario contiene un\'immagine'); return ko; };
const g = []; const stampa = (n, R) => { if (!R) return; console.log(`${n.toUpperCase()} (ora ${TOD}): aperto ${R.aperto} · corpi ${R.stato && R.stato.corpi} · figurine ${R.stato && R.stato.figurine} · in moto ${R.mossi} · foto ${R.foto} · cartolina ${R.cartolinaVista}`);
  if (R.teste) console.log(`   teste nuove: ${R.teste.pronte}/${R.teste.con} pronte (attesa ${R.teste.ms} ms) · riquadro ${R.raggio}${R.scuriti != null ? ` · visi tinti uniformi a «p» ×${SCURO}: ${R.scuriti} materiali` : ''}${NO_TESTE ? ' · TESTE SPENTE (__CPM_NO_TESTE496)' : ''}`);
  (R.corpi || []).forEach(c => { const q = c.rif512 || {}; console.log(`   ${String(c.nome).padEnd(20)} ${String(c.ruolo).padEnd(9)} figurina ${c.fig ? c.fig.h : '-'} / testa ${c.capelli} · reso ${c.reso} · ritratto stessa zona ${c.viso} → dE ${c.dE} (${q.tipo || q.perche}, pelle ${q.n}${q.senza ? `, senza testa dietro ${q.senza}` : ''}, k ${q.k}, reso dalla foto ${q.resoFoto}${q.dentro === false ? ', RIQUADRO FUORI DALLA FOTO' : ''}) · prima: occhi-naso ${c.visoPrima} → ${c.dEp}`); });
  (R.maglie || []).slice(0, 3).forEach(m => console.log(`   maglia ${m.nome}: ${m.pattern} (atteso ${m.atteso}) colori ${m.qA}/${m.qB}`));
  console.log(`   effetti: racconto ${JSON.stringify(R.dopoScelta && K.map(k => R.dopoScelta[k]))} · finale ${JSON.stringify(R.dopoFinale && K.map(k => R.dopoFinale[k]))} · salta ${JSON.stringify(R.dopoSalta && K.map(k => R.dopoSalta[k]))}`); };
stampa('verde', out.verde); stampa('rosso', out.rosso); stampa('rosso-viso', out.rossoViso);
if (out.verde) { const V = out.verde, add = x => g.push('verde · ' + x);
  if (!V.aperto || !V.stato || !V.stato.pronta) add('non giudicato — campo del ritiro mai pronto'); if (!(V.mossi >= 6)) add(`campo vivo: solo ${V.mossi} corpi in moto in 1,5 s`); if (!V.foto) add('scheda della foto non raggiunta');
  giudicaA(V).forEach(x => add('A ' + x)); giudicaB(V).forEach(x => add('B ' + x)); giudicaC(V).forEach(x => add('C ' + x));
  if (!(V.dopoScelta && V.dopoScelta.campDone)) add('D racconto intero: ritiro non chiuso'); if (!(V.vaiFinale && V.dopoFinale && V.dopoFinale.campDone)) add('D «Vai al finale»: ritiro non chiuso'); if (!(V.salta && V.dopoSalta && V.dopoSalta.campDone)) add('D «Salta il racconto»: ritiro non chiuso');
  V.err.forEach(x => add('D errore di pagina: ' + x)); }
if (out.verde && out.rosso) { const V = out.verde, Ro = out.rosso;
  for (const [k, nm] of [['dopoScelta', 'racconto + «Testa bassa»'], ['dopoFinale', '«Vai al finale» + «Testa bassa»'], ['dopoSalta', '«Salta il racconto»']]) { const a = V[k], c = Ro[k]; if (!a || !c) { g.push(`E ${nm}: non giudicato`); continue; } K.forEach(f => { if (a[f] !== c[f]) g.push(`E ${nm}: ${f} verde ${a[f]} · rosso ${c[f]}`); }); } }
if (out.rosso) { const Ro = out.rosso, add = x => g.push('rosso · ' + x);
  if (!giudicaA(Ro).length) add('A il difetto non si vede (figurine giuste anche nel rosso)'); if (!giudicaB(Ro).length) add('B il difetto non si vede (motivo presente anche nel rosso)'); if (!giudicaC(Ro).length) add('C il difetto non si vede (cartolina presente anche nel rosso)'); }
if (out.rossoViso) { const Rv = out.rossoViso, L = (Rv.corpi || []).filter(c => c.fig && c.viso), ko = L.filter(c => !(c.dE <= DE_PELLE)).length;
  /* [giro 512] la prova della pelle: capelli giusti, visi scuriti → la sola misura del viso deve cadere su almeno MIN_SCURI corpi */
  if (!(Rv.scuriti > 0)) g.push('rosso-viso · non giudicato: nessun viso ritinto'); else if (L.length < MIN_FIG) g.push(`rosso-viso · non giudicato: corpi misurati ${L.length} < ${MIN_FIG}`); else if (ko < MIN_SCURI) g.push(`rosso-viso · A il difetto della pelle non si vede: visi fuori ${ko} < ${MIN_SCURI}`);
  console.log(`ROSSO-VISO: visi fuori soglia ${ko}/${L.length} (servono ${MIN_SCURI})`); }
if (g.length) { console.log('❌ ritiro-489'); g.forEach(x => console.log('  · ' + x)); process.exit(1); }
console.log('✅ ritiro-489 verde (e il rosso si vede)');
