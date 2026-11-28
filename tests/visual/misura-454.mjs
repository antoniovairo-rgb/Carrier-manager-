#!/usr/bin/env node
/* [giro 454 · PO-693] SONDA DELLA SOMIGLIANZA ALLA FIGURINA (barba e capelli), figurina contro render DAVANTI alla stessa scala.
   Scala comune = la mappa azimut/elevazione → pixel del ritratto del giro 440 (MAPPA_FIG440, tarata su occhi/narici/bocca) e, nel 3D, la
   rete radiale della testa del giro 432 (stessi az/el attorno al centro della testa): un punto (az, el) e' lo stesso punto del viso nelle
   due immagini. Camera frontale rispetto alla TESTA, 1 m, mirata a (0, +8).
   SOGLIE DICHIARATE PRIMA DI MISURARE (giro 454, prima di ogni modifica al gioco):
     A · ATTACCATURA (forma e altezza): per ogni colonna |az| <= 40 (passo 4) l'elevazione dove, salendo da +8, comincia il capello
         (figurina: punto a piu' di 14 CIE76 dalla pelle della fronte bassa e non fondale; 3D: capelli nostri con alfa >= 0,5, chignon o
         capelli dipinti visibili, dal render a colori d'identita'). Scarto |el3D - elFig|: mediana <= 4°, 90° percentile <= 8°.
         Forma: arretramento delle tempie (el a |az| 28-36 meno el a |az| <= 4) 3D contro figurina, |Δ| <= 5°.
     B · BARBA, copertura: quota dei punti scuriti (L* della pelle delle guance alte meno L* del punto >= 8, nella figurina e nel
         render; vedi correzione 3) in tre zone: guance (|az| 22-50, el -46..-24),
         mento (|az| <= 18, el -64..-47), baffi (|az| <= 14, el -34..-28). |cov3D - covFig| <= 0,25 per zona. Densita' (scurimento medio
         nei punti coperti) 3D / figurina fra 0,5 e 1,6.
     C · COLORE: (capelli - pelle) del render contro (hc - p) della figurina, CIE76 <= 15 (criterio del 445, qui DAVANTI); barba: nucleo del
         440 (contributo) <= 15 (criterio del 440, non rimisurato qui).
     D · SAGOMA davanti: in unita' «occhi-bocca» (distanza verticale fra el -3 e el -39 al centro), altezza della sommita' sopra gli occhi
         |Δ| <= 0,15 e larghezza della testa alla quota el +20 |Δ|/fig <= 12%.
     E · ATTACCATURA PULITA (i difetti di davanti visti dalla madre del giro): nella fascia di pelle scoperta sopra le sopracciglia e alle
         tempie (punti 3D pelle, el +8..+45, |az| <= 50), (1) CHIAZZE: quota di punti di pelle discontinui (correzione 4) <= 5%; (2) TEMPIE: |L*(tempie |az| 28-46) - L*(fronte)| <= 5; (3) GRADINI: residuo del profilo
         dell'attaccatura 3D (colonne passo 1°) dalla sua media mobile (correzione 7: su 5°), 90° percentile <= 1,2°.
   CORREZIONI DELLO STRUMENTO dopo la prima misura (dichiarate; NESSUNA soglia cambiata):
     (1) attaccatura della figurina: si sale da +12 (|az| <= 12) o +16 (ai lati), tre punti di capelli di fila: da +8 ai lati si leggevano
         le SOPRACCIGLIA (profilo «8» su 14 colonne su 21);
     (2) corpi con __CPM_FIG445: figurina, hc e p della figurina data dal banco, non di quella del nome (Gary Howard confrontato col 271);
     (3) barba SIMMETRICA: anche nel 3D lo scurimento si misura dalla pelle delle guance alte dello stesso render, soglia 8 L* come la
         figurina (la differenza con/senza barba toglieva l'ombra della mascella che la figurina invece contiene);
     (4) chiazze = DISCONTINUITA' LOCALE (punto a piu' di 6 CIE76 dalla mediana dei suoi 5x5 vicini di pelle): «a piu' di 8 dalla fronte»
         contava l'ombreggiatura naturale della cupola (10% anche sulle teste del corpo, senza strati), che non e' una chiazza.
     (5) ATTACCATURA in spazio immagine: la mappa del 440 e' tarata sotto gli occhi; sulla fronte e' troppo stretta (le tempie arretrate
         delle figurine cadevano oltre az 90) e «a piu' di 14 dalla pelle» leggeva come capelli l'ombreggiatura alta della fronte (verificato
         disegnando i profili sui ritratti). Ora: stessa scala = unita' u «occhi-bocca» (figurina: riga piu' scura degli occhi e della bocca
         cercata sul ritratto; 3D: el -3 e -39 della rete), colonne |X| <= 0,8 u passo 0,05, si sale da 0,40 u sopra gli occhi; figurina:
         capelli = piu' vicino a hc che alla pelle della fronte; 3D: render d'identita'. Soglie in gradi convertite con la stessa sfera a
         el ~40 (1 u ~ 0,58 r): mediana 4° → 0,09 u, p90 8° → 0,18 u, tempie 5° → 0,11 u.
     (6) figurina: cinque punti di fila (non tre) e, ai lati, un valore sotto 0,6 u che salta di piu' di 0,3 u dal vicino interno prende il
         vicino (ombra laterale della fronte e coda del sopracciglio lette come capelli, verificato sui ritratti 822 e 200).
     (7) GRADINI: media mobile su 5° (poco piu' di una cella della rete, 3,75°) invece di 9°: con 9° il residuo di Noah Marshall (1,44°)
         stava all'angolo della tempia destra e nella gobba a destra del centro, che sono nel profilo del suo ritratto (990), cioe' forma
         della figurina e non quadretti. Prova che vede ancora i gradini: il rosso (resa del 445) deve restare sopra soglia.
     (8) BOCCA DELLA FIGURINA = riga piu' ROSSA (labbra) fra 288 e 326: la riga piu' scura prendeva i BAFFI (Noah Marshall, ritratto 990:
         282 invece di 312) e accorciava l'unita' occhi-bocca, gonfiando l'attaccatura misurata; lo stesso errore stava nello strumento del
         gioco (tools/ritratti/attaccatura-454.py), corretto insieme. Una prova di rendere simmetrico anche il 3D (riga piu' scura del render)
         e' stata scartata: nel 3D la riga piu' scura e' la barba (scarto 0,14 u su 4 corpi su 5); il 3D resta sulla convenzione -3/-39.
     (10) SAGOMA della figurina con occhi e bocca RILEVATI sul ritratto (come l'attaccatura, correzione 8) e non con la mappa fissa del 440
         (unita' 107 px per tutti): sui ritratti con il viso piu' lungo (Declan Russell 140 px, figurina 704 136 px) la larghezza della
         figurina risultava gonfiata del 25-30%.
     (11) GRADINI NELL'IMMAGINE: profilo dell'attaccatura del render d'identita' a colonne di 0,01 u (passo verticale 0,0025 u, 8 punti di
         capelli di fila), residuo dalla media mobile su 9 colonne (0,09 u, circa una cella della rete vista davanti), 90° percentile;
         soglia 1,2° convertita come le altre (4° → 0,09 u): 0,027 u. Prima il profilo era in gradi di elevazione proiettando la PELLE: sotto
         il gradino del volume dei capelli dipinti il guscio sta 1-1,4 cm piu' in fuori e la stessa attaccatura saltava fra 39 e 45 gradi per
         parallasse (misurato su Noah Marshall); a 1 grado intero il 90° percentile cadeva su multipli di 0,2.
     (12) COLORE davanti sui capelli ad almeno 3 gradi dal loro bordo (sopra, sotto e ai lati): i pixel del bordo sfumato mescolano la
         pelle e il valore di Gary Howard oscillava fra 14,2 e 15,3 da una corsa all'altra.
     (13) OCCHI DELLA FIGURINA = riga di massimo CONTRASTO orizzontale nelle bande degli occhi (bianco contro iride): la riga piu' scura
         prendeva il sopracciglio su 4 ritratti su 8 controllati (figurina 704: 172 invece di 198); corretto insieme nello strumento del gioco.
   Un corpo non giudicato = rosso. Uso: node misura-454.mjs [nome...] · CPM_TOD=day · CPM_ROSSO=1 (__CPM_NO_G454) · CPM_ID=dir */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { apriEPronti } from './misura-432.mjs';
import { MAPPA_FIG440, Lab } from './misura-440.mjs';
import { conFig } from './capelli-445.mjs';
import fs from 'node:fs';
export const SOGLIE454 = { gradiniU: 0.027, atMedU: 0.09, atP90U: 0.18, tempieU: 0.11, atMed: 4, atP90: 8, tempie: 5, cov: 0.25, dens: [0.5, 1.6], dE: 15, top: 0.15, larg: 0.12, chiazze: 0.05, Ltempie: 5, gradini: 1.2 };
export const GRI454 = (() => { const g = []; for (let el = -70; el <= 84; el += 1) for (let az = -60; az <= 60; az += 1) g.push([az, el]); return g; })();
const IX = (az, el) => (el + 70) * 121 + (az + 60);
export async function scatta454(p, nome, dist = 1) {
  /* [giro 461] dist: distanza della camera in metri, con l'apertura ristretta per tenere la stessa inquadratura (1 = misura del 454) */
  return p.evaluate(async ([nome, G, dist]) => {
    const T = THREE, D = window.__CPM3D, S = D.scene, R = D.renderer; let o = null;
    S.traverseVisible(x => { if (!o && x.userData && x.userData.chi240 && x.userData.chi240.nome === nome) o = x; }); if (!o) return null;
    let mesh = null; o.traverse(m => { if (!mesh && m.isSkinnedMesh && m.material && /^(Material\.002|KorwardNativeHair_)/.test((Array.isArray(m.material) ? m.material[0] : m.material).name || '')) mesh = m; }); if (!mesh) return null;
    const RT = _rete432(mesh); if (!RT) return null; S.updateMatrixWorld(true);
    const bone = mesh.skeleton.bones[RT.hb]; const M = new T.Matrix4().multiplyMatrices(mesh.skeleton.boneInverses[RT.hb], mesh.bindMatrix); const BW = bone.matrixWorld.clone().multiply(M);
    const rDi = (azd, eld) => { const a = Math.min(NA432 - 1, Math.max(0, Math.floor((azd / 360 + 0.5) * NA432))), e = Math.min(NE432 - 1, Math.max(0, Math.floor((eld / 180 + 0.5) * NE432))); return RT.r[e * NA432 + a]; };
    const pW = (azd, eld, f) => { const az = azd * Math.PI / 180, el = eld * Math.PI / 180; return new T.Vector3(RT.C[0] + Math.sin(az) * Math.cos(el) * f, RT.C[1] + Math.sin(el) * f, RT.C[2] + Math.cos(az) * Math.cos(el) * f).applyMatrix4(BW); };
    const cen = pW(0, 0, 0), fw = pW(0, 0, 1).sub(cen).normalize(), hp = pW(0, 8, rDi(0, 8) * 0.5);
    const gl = R.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
    const cam = new T.PerspectiveCamera(2 * Math.atan(Math.tan(11 * Math.PI / 180) / dist) * 180 / Math.PI, W / H, 0.3, 60); cam.position.copy(hp).addScaledVector(fw, dist); { const up = pW(0, 90, 1).sub(cen).normalize(); cam.up.copy(up); } cam.lookAt(hp); cam.updateMatrixWorld(true);
    const v = new T.Vector3(), proj = new Float32Array(G.length * 2);
    for (let i = 0; i < G.length; i++) { const r = rDi(G[i][0], G[i][1]); if (!(r > 0)) { proj[i * 2] = -1; proj[i * 2 + 1] = -1; continue; } v.copy(pW(G[i][0], G[i][1], r)).project(cam); proj[i * 2] = (v.x + 1) / 2 * W; proj[i * 2 + 1] = (v.y + 1) / 2 * H; }
    const pP = (az, el, f) => { v.copy(pW(az, el, f)).project(cam); return [(v.x + 1) / 2 * W, (v.y + 1) / 2 * H]; };
    const occhi = pP(0, -3, rDi(0, -3)), bocca = pP(0, -39, rDi(0, -39));
    const mie = new Set(); o.traverse(x => mie.add(x)); const nascosti = []; S.traverseVisible(x => { if ((x.isMesh || x.isSprite || x.isPoints || x.isLine) && !mie.has(x)) nascosti.push(x); }); nascosti.forEach(x => x.visible = false);
    const bg = S.background, fog = S.fog; S.background = new T.Color(0, 1, 0);
    const leggi = () => { R.render(S, cam); const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
    const viso = leggi(); const png = R.domElement.toDataURL('image/png');
    const barbe = []; o.traverse(m => { if (/^Barba432/.test(m.name || '') && m.visible) barbe.push(m); }); barbe.forEach(m => m.visible = false); const viso0 = leggi(); barbe.forEach(m => m.visible = true);
    /* identita': testa ROSSA (capelli dipinti NERI salvo testa ridipinta dal 454), capelli nostri BLU (alfa >= 0,5), chignon GIALLO, fondo VERDE, resto GRIGIO */
    S.background = new T.Color(0.2, 0.2, 0.2); S.fog = null; const mask = window.__CPM_MASK445 || (_MASC240.u && _MASC240.u.value); const salva = [];
    const bas = o2 => new T.MeshBasicMaterial(Object.assign({ fog: false, toneMapped: false }, o2));
    o.traverse(m => { if (!m.isMesh) return; salva.push([m, m.material, m.visible]); const n = m.name || '', mt = Array.isArray(m.material) ? m.material[0] : m.material;
      if (/^Chignon4/.test(n)) m.material = bas({ color: 0xffff00 });
      else if (/^Fondo432_/.test(n)) m.material = m.isSkinnedMesh ? bas({ color: 0x00ff00, skinning: true, vertexColors: !!m.geometry.attributes.color, alphaTest: 0.5 }) : bas({ color: 0x00ff00 });
      else if (/^Calotta432_/.test(n)) m.material = bas({ color: 0x0000ff, map: mt.map, alphaMap: mt.alphaMap || null, alphaTest: 0.5, skinning: !!m.isSkinnedMesh, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
      else if (/^Barba432_/.test(n)) m.visible = false;
      else if (m.isSkinnedMesh && /^(Material\.002|KorwardNativeHair_)/.test((mt && mt.name) || '')) m.material = (mt.userData && mt.userData.rip454) ? bas({ color: 0xff0000, skinning: true }) : bas({ color: 0xff0000, map: mask, skinning: true });
      else m.material = bas({ color: 0x808080, skinning: !!m.isSkinnedMesh }); });
    const enc = R.outputEncoding, tm = R.toneMapping; R.outputEncoding = T.LinearEncoding; R.toneMapping = T.NoToneMapping; const id = leggi(); const pngId = R.domElement.toDataURL('image/png');
    R.outputEncoding = enc; R.toneMapping = tm; salva.forEach(([m, mt, vv]) => { m.material = mt; m.visible = vv; }); S.background = bg; S.fog = fog; nascosti.forEach(x => x.visible = true);
    let fg = aspettoFigurina225(nome); try { const fn = window.__CPM_FIG445 && window.__CPM_FIG445[nome], I = VOLTI23.idx, r = fn && I && I.g.find(x => x.n === fn); if (r) fg = Object.assign({}, fg, { file: I.base + r.f, hc: r.hc, p: r.p, t: (I.dt && r.t != null) ? I.dt[r.t] : fg.t, fig445: fn }); } catch (e) {} let fig = null;
    if (fg && fg.file) fig = await new Promise(res => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g2 = c.getContext('2d'); g2.drawImage(im, 0, 0, 512, 512); res(g2.getImageData(0, 0, 512, 512).data); }; im.onerror = () => res(null); im.src = fg.file; });
    const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); };
    let bers = null; try { let mc = null; o.traverse(m => { if (!mc && /^Calotta432_/.test(m.name || '') && m.userData.al445) mc = m; }); if (mc) { const al = mc.userData.al445; bers = []; for (let azd = -40; azd <= 40; azd += 4) { const a = Math.min(NA432 - 1, Math.floor((azd / 360 + 0.5) * NA432)); let elh = null; for (let e = Math.floor(NE432 * 0.5); e < NE432; e++) if (al[e * NA432 + a] >= 0.5) { elh = ((e + 0.5) / NE432 - 0.5) * 180; break; } if (elh == null) { bers.push(null); continue; } const pp = pP(azd, elh, rDi(azd, elh)); bers.push([+(((pp[0] - occhi[0]) / (occhi[1] - bocca[1])).toFixed(2)), +(((pp[1] - occhi[1]) / (occhi[1] - bocca[1])).toFixed(2))]); } } } catch (e) {}
    const g = o.userData.g432 || {}; let tri = 0; o.traverse(m => { if (m.userData && m.userData.g432 && m.geometry && m.geometry.index && m.visible) tri += m.geometry.index.count / 3; });
    return { bers, W, H, viso: b64(viso), viso0: b64(viso0), id: b64(id), png, pngId, proj: Array.from(proj), occhi, bocca, fig: fig ? b64(new Uint8Array(fig.buffer)) : null, figFile: fg && fg.file, t: fg && fg.t, b: fg && fg.b, hc: fg && fg.hc, p: fg && fg.p, cal: g.calotta || null, bar: g.barba || null, tri: Math.round(tri) };
  }, [nome, GRI454, dist]);
}
const dec = s => Buffer.from(s, 'base64');
const med = A => { const s = A.filter(x => x != null && !isNaN(x)).sort((a, b) => a - b); return s.length ? s[s.length >> 1] : null; };
const pct = (A, q) => { const s = A.filter(x => x != null && !isNaN(x)).sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : null; };
const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export function analizza454(s) {
  const G = GRI454, W = s.W, H = s.H, V = dec(s.viso), V0 = dec(s.viso0), I = dec(s.id), F = s.fig ? dec(s.fig) : null, K = MAPPA_FIG440;
  const at3 = (buf, i) => { const x = s.proj[i * 2], y = s.proj[i * 2 + 1]; if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return null; let r = 0, g = 0, b = 0, n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const q = ((Math.round(y) + dy) * W + Math.round(x) + dx) * 4; r += buf[q]; g += buf[q + 1]; b += buf[q + 2]; n++; } return [r / n, g / n, b / n]; };
  const idDi = i => { const x = s.proj[i * 2], y = s.proj[i * 2 + 1]; if (x < 0 || y < 0 || x >= W || y >= H) return null; const q = (Math.round(y) * W + Math.round(x)) * 4, r = I[q], g = I[q + 1], b = I[q + 2], mx = Math.max(r, g, b);
    if (mx < 30) return 'dipinti'; if (r > 200 && g > 200 && b < 80) return 'chignon'; if (b > 2 * r && b > 2 * g && b > 60) return 'capelli'; if (r > 2 * g && r > 2 * b && r > 60) return 'pelle'; if (g > 2 * r && g > 2 * b && g > 60) return 'pelle'; return 'altro'; };
  const fxy = (az, el) => [256 + K.KX * Math.sin(az * Math.PI / 180) * Math.cos(el * Math.PI / 180) * 512, (K.Y0 - K.KY * el) * 512];
  const atF = (az, el) => { if (!F) return null; const [x, y] = fxy(az, el); if (x < 1 || y < 1 || x >= 511 || y >= 511) return null; let r = 0, g = 0, b = 0, n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const q = ((Math.round(y) + dy) * 512 + Math.round(x) + dx) * 4; r += F[q]; g += F[q + 1]; b += F[q + 2]; n++; } return [r / n, g / n, b / n]; };
  const out = { cal: s.cal, bar: s.bar, t: s.t, b: s.b, tri: s.tri, bers: s.bers };
  /* A · attaccatura */
  const fronteF = [], fronte3 = []; for (let el = 8; el <= 14; el++) for (let az = -10; az <= 10; az++) { const f = atF(az, el); if (f) fronteF.push(Lab(...f)); const i = IX(az, el); if (idDi(i) === 'pelle') { const c = at3(V, i); if (c) fronte3.push(Lab(...c)); } }
  const mL = L => L.length ? [0, 1, 2].map(c => med(L.map(x => x[c]))) : null; const pF = mL(fronteF), p3 = mL(fronte3);
  const fondoF = c => { const L = Lab(...c); return L[0] > 90 && Math.hypot(L[1], L[2]) < 8; };
  const capF = (az, el) => { const c = atF(az, el); if (!c || !pF) return null; if (fondoF(c)) return 'fondo'; return dE(Lab(...c), pF) > 14 ? 'capelli' : 'pelle'; };
  const cap3 = (az, el) => { const k = idDi(IX(az, el)); return k == null ? null : (k === 'capelli' || k === 'chignon' || k === 'dipinti') ? 'capelli' : k === 'pelle' ? 'pelle' : 'fondo'; };
  const profilo = (fn, az) => { let run = 0; for (let el = Math.abs(az) <= 12 ? 12 : 16; el <= 84; el++) { const c = fn(az, el); if (c === 'capelli') { run++; if (run >= 3) return el - 2; } else if (c === 'fondo') return el; /* sommita' calva: il fondale prima del capello */ else run = 0; } return null; };
  const colA = []; for (let az = -40; az <= 40; az += 4) colA.push(az);
  const prF = colA.map(az => profilo(capF, az)), pr3 = colA.map(az => profilo(cap3, az));
  const sc = colA.map((az, i) => (prF[i] != null && pr3[i] != null) ? Math.abs(pr3[i] - prF[i]) : null);
  out.at = { fig: prF, d3: pr3, med: med(sc), p90: pct(sc, 0.9), nCol: sc.filter(x => x != null).length };
  const tem = pr => { const t = colA.map((az, i) => Math.abs(az) >= 28 && Math.abs(az) <= 36 ? pr[i] : null).filter(x => x != null), c = colA.map((az, i) => Math.abs(az) <= 4 ? pr[i] : null).filter(x => x != null); return t.length && c.length ? med(t) - med(c) : null; };
  out.at.tempF = tem(prF); out.at.temp3 = tem(pr3); out.at.dTemp = (out.at.tempF != null && out.at.temp3 != null) ? Math.abs(out.at.temp3 - out.at.tempF) : null;
  /* A (definitiva, correzione 5) · ATTACCATURA IN SPAZIO IMMAGINE alla stessa scala: unita' u = occhi-bocca; figurina: occhi e bocca
     cercati sul ritratto (riga piu' scura), capelli = punto piu' vicino a hc che alla pelle della fronte; 3D: render d'identita' */
  if (F) { const LF = (x, y) => { let r = 0, g = 0, b = 0, n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = Math.round(x) + dx, yy = Math.round(y) + dy; if (xx < 0 || yy < 0 || xx > 511 || yy > 511) continue; const q = (yy * 512 + xx) * 4; r += F[q]; g += F[q + 1]; b += F[q + 2]; n++; } return Lab(r / n, g / n, b / n); };
    const riga = (y0, y1, xs) => { let best = null, bv = 1e9; for (let y = y0; y <= y1; y++) { let t = 0, n = 0; for (const [a, b] of xs) for (let x = a; x <= b; x++) { t += LF(x, y)[0]; n++; } if (t / n < bv) { bv = t / n; best = y; } } return best; };
    const sd = (y, a, b) => { let m = 0, q = 0; for (let x = a; x <= b; x++) { const l = LF(x, y)[0]; m += l; q += l * l; } const n = b - a + 1; m /= n; return Math.sqrt(Math.max(0, q / n - m * m)); }; let yO = 170, bO = -1; for (let y = 170; y <= 235; y++) { const v = sd(y, 180, 236) + sd(y, 276, 332); if (v > bO) { bO = v; yO = y; } } /* correzione 13: occhi = riga di massimo contrasto */ let yB = 288, bA = -1e9; for (let y = 288; y <= 326; y++) { let t = 0; for (let x = 236; x <= 276; x++) t += LF(x, y)[1]; if (t > bA) { bA = t; yB = y; } } const u = yB - yO; /* correzione 8: bocca = riga piu' ROSSA */ out.lm = { yO, yB, mappa: [200.9, 307.8] };
    const pel = []; for (let y = Math.round(yO - 0.5 * u); y <= Math.round(yO - 0.38 * u); y++) for (let x = Math.round(256 - 0.12 * u); x <= Math.round(256 + 0.12 * u); x++) pel.push(LF(x, y)); const pF2 = mL(pel);
    const hx = h => h ? [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)) : null; const hcL = s.hc ? Lab(...hx(s.hc)) : null;
    const clF = (x, y) => { const L = LF(x, y); if (L[0] > 90 && Math.hypot(L[1], L[2]) < 8) return 'fondo'; if (!hcL) return dE(L, pF2) > 14 ? 'capelli' : 'pelle'; return (dE(L, hcL) < dE(L, pF2) && dE(L, pF2) > 8) ? 'capelli' : 'pelle'; }; /* e a piu' di 8 dalla pelle: i biondi hanno hc vicino alla pelle in ombra */
    const u3 = s.occhi[1] - s.bocca[1]; const cl3 = (x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return 'fondo'; const q = (y * W + x) * 4, r = I[q], g = I[q + 1], b = I[q + 2], mx = Math.max(r, g, b); if (Math.abs(r - 51) < 6 && Math.abs(g - 51) < 6 && Math.abs(b - 51) < 6) return 'fondo'; if (mx < 30) return 'capelli'; if (r > 200 && g > 200 && b < 80) return 'capelli'; if (b > 2 * r && b > 2 * g && b > 60) return 'capelli'; if ((r > 2 * g && r > 2 * b) || (g > 2 * r && g > 2 * b)) return 'pelle'; return 'fondo'; };
    const sale = (cl, X, x0, y0, uu, su) => { let run = 0; for (let t = 0.40; t <= 1.9; t += 0.01) { const c = cl(x0 + X * uu, y0 + su * t * uu); if (c === 'capelli') { run++; if (run >= 5) return +(t - 0.04).toFixed(2); } else if (c === 'fondo') return +t.toFixed(2); else run = 0; } return null; };
    const cols = []; for (let X = -0.8; X <= 0.801; X += 0.05) cols.push(+X.toFixed(2));
    const hF = cols.map(X => sale(clF, X, 256, yO, u, -1)), h3 = cols.map(X => sale(cl3, X, s.occhi[0], s.occhi[1], u3, 1));
    const salti = h => { const c0 = h.length >> 1; for (const i of [...Array(h.length).keys()].filter(i => i > c0).concat([...Array(c0).keys()].reverse())) { const j = i > c0 ? i - 1 : i + 1; if (h[i] != null && h[j] != null && h[i] < 0.6 && h[j] - h[i] > 0.3) h[i] = h[j]; } return h; }; salti(hF); /* correzione 6: lo stesso filtro dello strumento del gioco, sulla sola figurina */
    const sc2 = cols.map((X, i) => hF[i] != null && h3[i] != null ? Math.abs(h3[i] - hF[i]) : null);
    const tm = h => { const t = cols.map((X, i) => Math.abs(X) >= 0.55 && Math.abs(X) <= 0.75 ? h[i] : null).filter(x => x != null), c = cols.map((X, i) => Math.abs(X) <= 0.1 ? h[i] : null).filter(x => x != null); return t.length && c.length ? +(med(t) - med(c)).toFixed(2) : null; };
    { const g3 = []; for (let X = -0.8; X <= 0.8001; X += 0.01) { let run = 0, h = null; for (let t = 0.40; t <= 1.9; t += 0.0025) { const c = cl3(s.occhi[0] + X * u3, s.occhi[1] + t * u3); if (c === 'capelli') { run++; if (run >= 8) { h = t - 7 * 0.0025; break; } } else if (c === 'fondo') { h = t; break; } else run = 0; } g3.push(h); }
      const rs = []; for (let i = 4; i < g3.length - 4; i++) { const w = g3.slice(i - 4, i + 5); if (w.some(x => x == null)) continue; rs.push(Math.abs(g3[i] - w.reduce((a, b) => a + b, 0) / 9)); } out.gradiniU = pct(rs, 0.9); out.nGrU = rs.length; } /* correzione 11 */
    out.atU = { cols, fig: hF, d3: h3, med: med(sc2), p90: pct(sc2, 0.9), n: sc2.filter(x => x != null).length, tempF: tm(hF), temp3: tm(h3) }; out.atU.dTemp = (out.atU.tempF != null && out.atU.temp3 != null) ? +Math.abs(out.atU.temp3 - out.atU.tempF).toFixed(2) : null; }
  /* E · attaccatura pulita: chiazze, tempie, gradini */
  if (p3) { let n = 0, f = 0; const Lt = [], LL = new Map(); for (let el = 6; el <= 47; el++) for (let az = -52; az <= 52; az++) { const i = IX(az, el); if (idDi(i) !== 'pelle') continue; const c = at3(V, i); if (c) LL.set(i, Lab(...c)); }
    for (let el = 8; el <= 45; el++) for (let az = -50; az <= 50; az++) { const i = IX(az, el), L = LL.get(i); if (!L) continue; const vic = []; for (let de = -2; de <= 2; de++) for (let da = -2; da <= 2; da++) { const q = LL.get(IX(az + da, el + de)); if (q) vic.push(q); } if (vic.length < 9) continue; const mv = [0, 1, 2].map(c => med(vic.map(x => x[c]))); n++; if (dE(L, mv) > 6) f++; if (Math.abs(az) >= 28 && Math.abs(az) <= 46) Lt.push(L[0]); }
    out.pulita = { n, chiazze: n ? +(f / n).toFixed(3) : null, dLtempie: Lt.length ? +Math.abs(med(Lt) - p3[0]).toFixed(1) : null }; }
  { const pr1 = []; for (let az = -45; az <= 45; az++) pr1.push(profilo(cap3, az)); const res = []; for (let i = 2; i < pr1.length - 2; i++) { const w = pr1.slice(i - 2, i + 3); if (w.some(x => x == null) || pr1[i] == null) continue; res.push(Math.abs(pr1[i] - w.reduce((a, b) => a + b, 0) / 5)); } out.pulita = Object.assign(out.pulita || {}, { gradini: pct(res, 0.9), nGr: res.length, pr1 }); }
  /* B · barba */
  const ZB = { guance: ([az, el]) => Math.abs(az) >= 22 && Math.abs(az) <= 50 && el >= -46 && el <= -24, mento: ([az, el]) => Math.abs(az) <= 18 && el >= -64 && el <= -47, baffi: ([az, el]) => Math.abs(az) <= 14 && el >= -34 && el <= -28 };
  const pelleG = [], pelle3 = []; for (let el = -14; el <= -8; el++) for (let az of [-38, -34, -30, -26, 26, 30, 34, 38]) { const c = atF(az, el); if (c) pelleG.push(Lab(...c)[0]); const i = IX(az, el); if (idDi(i) === 'pelle') { const a = at3(V0, i); if (a) pelle3.push(Lab(...a)[0]); } } const LpF = med(pelleG), Lp3 = med(pelle3);
  out.barba = {}; for (const [z, fz] of Object.entries(ZB)) { let nF = 0, cF = 0, sF = 0, n3 = 0, c3 = 0, s3 = 0; for (let i = 0; i < G.length; i++) { if (!fz(G[i])) continue; const f = atF(...G[i]); if (f && LpF != null) { const d = LpF - Lab(...f)[0]; nF++; if (d >= 8) { cF++; sF += d; } }
      const a = at3(V, i); if (a && Lp3 != null) { const d = Lp3 - Lab(...a)[0]; n3++; if (d >= 8) { c3++; s3 += d; } } }
    out.barba[z] = { fig: nF ? +(cF / nF).toFixed(2) : null, d3: n3 ? +(c3 / n3).toFixed(2) : null, densF: cF ? +(sF / cF).toFixed(1) : null, dens3: c3 ? +(s3 / c3).toFixed(1) : null }; }
  /* C · colore dei capelli davanti (capelli nostri o dipinti visibili, sopra +20) */
  { const cc = [], hk = (az, el) => { const k = idDi(IX(az, el)); return k === 'capelli' || k === 'dipinti'; }; for (let el = 20; el <= 70; el++) for (let az = -40; az <= 40; az++) { const i = IX(az, el); if (hk(az, el) && hk(az + 3, el) && hk(az - 3, el) && hk(az, el + 3) && hk(az, el - 3)) { const c = at3(V, i); if (c) cc.push(Lab(...c)); } } const c3 = mL(cc); /* correzione 12: capelli ad almeno 3 gradi dal bordo */
    const hx = h => h ? [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)) : null; const hc = hx(s.hc), pp = hx(s.p);
    out.colore = (c3 && p3 && hc && pp) ? +dE(c3.map((x, i) => x - p3[i]), Lab(...hc).map((x, i) => x - Lab(...pp)[i])).toFixed(1) : null; out.nCap = cc.length; }
  /* D · sagoma davanti: sommita' e larghezza a el +20 in unita' occhi-bocca */
  { const yO = out.lm ? out.lm.yO : fxy(0, -3)[1], yB = out.lm ? out.lm.yB : fxy(0, -39)[1], uF = yB - yO; let topF = null; /* correzione 10: occhi e bocca RILEVATI sul ritratto, come l'attaccatura */ for (let y = 0; y < 512 && F; y++) { let n = 0; for (let x = 200; x <= 312; x++) { const q = (y * 512 + x) * 4; const L = Lab(F[q], F[q + 1], F[q + 2]); if (!(L[0] > 90 && Math.hypot(L[1], L[2]) < 8)) n++; } if (n > 20) { topF = (yO - y) / uF; break; } }
    const y20 = yO - (fxy(0, -3)[1] - fxy(0, 20)[1]) * uF / (fxy(0, -39)[1] - fxy(0, -3)[1]); let lF = null; if (F) { const row = Math.round(y20); let x0 = null, x1 = null; for (let x = 0; x < 512; x++) { const q = (row * 512 + x) * 4; const L = Lab(F[q], F[q + 1], F[q + 2]); if (!(L[0] > 90 && Math.hypot(L[1], L[2]) < 8)) { if (x0 == null) x0 = x; x1 = x; } } if (x0 != null) lF = (x1 - x0) / uF; }
    const u3 = s.occhi[1] - s.bocca[1]; let top3 = null; const bgId = (x, y) => { const q = (y * W + x) * 4; return Math.abs(I[q] - 51) < 6 && Math.abs(I[q + 1] - 51) < 6 && Math.abs(I[q + 2] - 51) < 6; };
    const cx = Math.round(s.occhi[0]); for (let y = H - 1; y >= 0; y--) { let n = 0; for (let x = cx - Math.round(u3 * 0.6); x <= cx + Math.round(u3 * 0.6); x++) if (x >= 0 && x < W && !bgId(x, y)) n++; if (n > 6) { top3 = (y - s.occhi[1]) / u3; break; } }
    const r20 = Math.round(s.occhi[1] + 23 * (u3 / 36) * 1.0); let l3 = null; { const i0 = IX(0, 20); const yy = Math.round(s.proj[i0 * 2 + 1]); let x0 = null, x1 = null; for (let x = 0; x < W; x++) if (!bgId(x, yy)) { if (x0 == null) x0 = x; x1 = x; } if (x0 != null) l3 = (x1 - x0) / u3; }
    out.sagoma = { topF: topF != null ? +topF.toFixed(2) : null, top3: top3 != null ? +top3.toFixed(2) : null, lF: lF != null ? +lF.toFixed(2) : null, l3: l3 != null ? +l3.toFixed(2) : null, r20 }; }
  return out;
}
export function giudica454(x, cosa) {
  const S = SOGLIE454, ko = [];
  const r2 = v => v == null ? v : Math.round(v * 100) / 100; /* i profili hanno passo 0,01: si confronta al centesimo (0,09000000000000008 non e' «oltre 0,09») */
  if (cosa.includes('A')) { const a = x.atU ? Object.assign({}, x.atU, { med: r2(x.atU.med), p90: r2(x.atU.p90), dTemp: r2(x.atU.dTemp) }) : null; if (!a || !(a.n >= 20)) ko.push(`attaccatura non giudicata`); else { if (!(a.med <= S.atMedU)) ko.push(`attaccatura mediana ${a.med}u`); if (!(a.p90 <= S.atP90U)) ko.push(`attaccatura p90 ${a.p90}u`); if (!(a.dTemp != null && a.dTemp <= S.tempieU)) ko.push(`tempie ${a.temp3} contro ${a.tempF}`); } }
  if (cosa.includes('B')) for (const [z, v] of Object.entries(x.barba)) { if (v.fig == null || v.d3 == null) { ko.push(`barba ${z} non giudicata`); continue; } if (Math.abs(v.d3 - v.fig) > S.cov) ko.push(`barba ${z} copertura ${v.d3} contro ${v.fig}`); if (v.fig >= 0.3 && v.densF && !(v.dens3 && v.dens3 / v.densF >= S.dens[0] && v.dens3 / v.densF <= S.dens[1])) ko.push(`barba ${z} densita' ${v.dens3} contro ${v.densF}`); }
  if (cosa.includes('C')) if (!(x.colore != null && x.colore <= S.dE)) ko.push(`colore capelli ${x.colore}`);
  if (cosa.includes('D')) { const s = x.sagoma; if (s.topF == null || s.top3 == null || s.lF == null || s.l3 == null) ko.push('sagoma non giudicata'); else { if (Math.abs(s.top3 - s.topF) > S.top) ko.push(`sommita' ${s.top3} contro ${s.topF}`); if (Math.abs(s.l3 - s.lF) / s.lF > S.larg) ko.push(`larghezza ${s.l3} contro ${s.lF}`); } }
  if (cosa.includes('E')) { const q = x.pulita || {}; if (!(q.chiazze != null && q.chiazze <= S.chiazze)) ko.push(`chiazze ${q.chiazze}`); if (!(q.dLtempie != null && q.dLtempie <= S.Ltempie)) ko.push(`tempie L* ${q.dLtempie}`); if (!(x.gradiniU != null && x.nGrU >= 100 && Math.round(x.gradiniU * 1000) / 1000 <= S.gradiniU)) ko.push(`gradini ${x.gradiniU != null ? x.gradiniU.toFixed(3) : null} u`); }
  return ko;
}
/* corpi: giocatori veri del salvataggio (taglio e barba della LORO figurina) + un lungo raccolto e uno stempiato veri del manifest */
export const CORPI454 = ['Noah Marshall', 'Keith Carr', 'Samuelito Vairo', 'Sebastian Maxwell', 'Declan Russell', 'Keith Thornton', 'Norman Bailey', 'Trevor Smith', 'Jackson Burke', 'Connor Quinn', 'Gary Howard'];
export const FIG454 = { 'Gary Howard': 200 };
if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
  const nomi = process.argv.slice(2).length ? process.argv.slice(2) : CORPI454; const dir = process.env.CPM_ID; if (dir) fs.mkdirSync(dir, { recursive: true });
  const { ctx, p, ok } = await apriEPronti(conFig(b, FIG454), port, process.env.CPM_ROSSO ? ['__CPM_NO_G454'] : [], process.env.CPM_TOD || 'night');
  if (!ok) { console.log('ingresso non raggiunto'); process.exit(1); }
  const tutti = {};
  for (const n of nomi) { const s = await scatta454(p, n).catch(e => { console.log(n, String(e).slice(0, 200)); return null; }); if (!s) { console.log(n, 'non giudicato'); continue; }
    if (dir) { fs.writeFileSync(`${dir}/${n.replace(/\W+/g, '_')}.png`, Buffer.from(s.png.split(',')[1], 'base64')); fs.writeFileSync(`${dir}/${n.replace(/\W+/g, '_')}-id.png`, Buffer.from(s.pngId.split(',')[1], 'base64')); }
    const a = analizza454(s); tutti[n] = a; console.log(n, JSON.stringify(a)); console.log('   →', giudica454(a, 'ABCDE').join(' · ') || 'entro le soglie'); }
  fs.mkdirSync('out/g454', { recursive: true }); fs.writeFileSync(`out/g454/misura-454-${process.env.CPM_TOD || 'night'}${process.env.CPM_ROSSO ? '-rosso' : ''}.json`, JSON.stringify(tutti, null, 1));
  await ctx.close(); await b.close(); srv.close();
}
