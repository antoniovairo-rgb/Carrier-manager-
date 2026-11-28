#!/usr/bin/env node
/* [giro 461 · PO-696] SONDA DELLE TEMPIE: altezza dell'attaccatura degli STEMPIATI, al centro e sulle tempie, in GRADI SOPRA LE
   SOPRACCIGLIA, nella figurina e nel render davanti alla stessa scala. Perche' una sonda nuova: il criterio del 454 (altezza in unita'
   occhi-bocca, tempie = colonne a 0,55-0,75 u) dava le tempie «in soglia» (Noah Marshall 3D -0,08 contro figurina -0,06) mentre la madre,
   guardando le foto, vede attaccatura piena e bassa contro fronte alta e tempie scoperte. Il cranio CGTrader e' piu' alto di quello dei
   ritratti (dubbio 3 del 454): la stessa altezza in u, sopra un cranio piu' alto, lascia meta' testa coperta di capelli.
   STESSO PROCEDIMENTO SULLE DUE IMMAGINI:
     (1) sagoma del cranio (punti non-fondale; figurina: fondale L* > 90 e croma < 8; 3D: fondale grigio del render d'identita'), per ogni
         riga sopra le sopracciglia + 0,3 u il punto piu' a sinistra e piu' a destra → cerchio ai minimi quadrati (centro xc, yc, raggio Rc);
     (2) sopracciglia = riga piu' scura (L*) fra 0,45 e 0,18 u sopra gli occhi, sopra ciascun occhio (|x - xc| fra 0,15 e 0,55 u);
     (3) elevazione di una riga y: el(y) = asin((yc - y) / Rc), in gradi (sfera vista davanti: vale a ogni colonna);
     (4) attaccatura alla colonna x = xc + s * Rc (s da -0,85 a 0,85, passo 0,05): si sale da 0,30 u sopra le sopracciglia, cinque punti di
         capelli di fila (figurina: capelli = piu' vicino al colore dei capelli hc che alla pelle della fronte e a piu' di 8 CIE76 dalla pelle,
         lo stesso del 454; 3D: render d'identita' del 454, capelli nostri con alfa >= 0,5 / chignon / dipinti visibili); il fondale chiude;
     (5) altezza = el(attaccatura) - el(sopracciglia), gradi. CENTRO = mediana di |s| <= 0,10; TEMPIA sinistra / destra = mediana di
         s in [-0,80, -0,55] / [0,55, 0,80] (l'angolo della «M» delle figurine stempiate sta a |s| 0,6-0,75: misurato sui ritratti 990 e 822
         prima di fissare la banda).
   CORREZIONI DELLO STRUMENTO dopo la prima misura (dichiarate; NESSUNA soglia cambiata):
     (1) GRADI SULLA TESTA DEL GIOCO: i gradi dal centro della sfera adattata davano il 3D «in soglia» (Noah 57,9° contro 53,6° al centro)
         mentre a occhio la fronte e' bassa: la sfera del render nasce da un cranio piu' alto, e le sopracciglia stavano a 0,43 Rc sotto il
         centro contro 0,21 Rc nella figurina. Ora i gradi sono le ELEVAZIONI VERE della rete radiale della testa 3D (el del 432) e la figurina
         entra con la sua quota della fronte (vedi sotto, sezione «GRADI VERI»); TEMPIA = vertice della «M», cioe' l'attaccatura piu' ALTA
         fra |s| 0,45 e 0,80 (la mediana di 0,55-0,80 prendeva le basette: 8° nella figurina 990); salita da 0,30 u sopra le sopracciglia
         e sopracciglia cercate fra 0,45 e 0,18 u sopra gli occhi (da 0,15 u si partiva sulla coda del sopracciglio, figurina 29);
     (2) figurina: capelli anche 25 L* piu' scuri della pelle della fronte: hc della figurina 29 (9b6b4f) e' piu' vicino alla tempia in
         ombra (cc8c66) che alla pelle in luce (f9cbb4), e la tempia sinistra in ombra si leggeva come capelli (22°). Vale per figurine con
         capelli piu' scuri della pelle: le cinque scelte lo sono (biondi stempiati: fuori dalla misura, dichiarato).
     (3) CAMERA A 20 M con l'apertura ristretta (stessa inquadratura; il 454 la tiene a 1 m): misurato sul primo DOPO, il gioco mette
         l'attaccatura dove la calcola (Noah Marshall: bersaglio proiettato 118,7 px, attaccatura misurata 119 px), ma a 1 m la prospettiva
         ingrandisce la fronte (vicina all'obiettivo) rispetto alla sommita' (lontana) e la quota letta nell'immagine saliva di ~0,07 (0,72 →
         0,80). La quota della figurina e' misurata e riportata in vista frontale senza prospettiva, la camera lontana e' la stessa vista
         (a 4 m restava un quarto dell'effetto, +2-3 gradi su tutti e cinque: misurato, da li' i 20 m).
   SOGLIE DICHIARATE PRIMA DI MISURARE (giro 461, nessuna modifica al gioco ancora fatta): |Δ centro| <= 3°, |Δ tempia| <= 4° per ciascun lato.
   Un corpo non giudicato = rosso. Uscita anche in immagini (CPM_ID=dir): figurina e render con sagoma, sopracciglia e attaccatura disegnate.
   Uso: node misura-461.mjs [nome...] · CPM_TOD=day · CPM_ROSSO=1 (__CPM_NO_G461) · CPM_RAW=dir (salva le catture) · CPM_DA=dir (analizza catture salvate) */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { apriEPronti } from './misura-432.mjs';
import { Lab } from './misura-440.mjs';
import { conFig } from './capelli-445.mjs';
import { scatta454 } from './misura-454.mjs';
import { PNG } from 'pngjs';
import fs from 'node:fs';
export const SOGLIE461 = { centro: 3, tempia: 4 };
export const DIST461 = 20; /* correzione 3: camera a 20 m (stessa inquadratura) */
/* stempiati con figurina propria: due veri del salvataggio, tre corpi che ricevono taglio, colore e attaccatura di figurine stempiate del
   manifest (29 del 454, 37 e 58 scelte guardando dieci ritratti stempiati: stempiatura netta, capelli scuri e chiari) */
export const FIG461 = { 'Rupert Hammond': 29, 'Jackson Burke': 37, 'Connor Quinn': 58 };
export const STEMP461 = ['Noah Marshall', 'Keith Carr', 'Rupert Hammond', 'Jackson Burke', 'Connor Quinn'];
const dec = s => Buffer.from(s, 'base64');
const med = A => { const s = A.filter(x => x != null && !isNaN(x)).sort((a, b) => a - b); return s.length ? s[s.length >> 1] : null; };
const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function cerchio(P) { /* Kasa: x^2+y^2 + D x + E y + F = 0 */
  let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, sxz = 0, syz = 0, sz = 0; const n = P.length;
  for (const [x, y] of P) { const z = x * x + y * y; sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y; sxz += x * z; syz += y * z; sz += z; }
  const A = [[sxx, sxy, sx], [sxy, syy, sy], [sx, sy, n]], b = [-sxz, -syz, -sz];
  const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const d = det(A); const sol = [0, 1, 2].map(c => det(A.map((r, i) => r.map((v, j) => j === c ? b[i] : v))) / d);
  const xc = -sol[0] / 2, yc = -sol[1] / 2; return { xc, yc, R: Math.sqrt(xc * xc + yc * yc - sol[2]) };
}
/* immagine generica, y verso il basso: L(x,y) -> Lab medio 3x3, cl(x,y) -> 'capelli'|'pelle'|'fondo' */
export function profilo461({ W, H, lab, cl, xO, yO, u }) {
  const nf = (x, y) => cl(x, y) !== 'fondo';
  /* sopracciglia */
  let yS = null, bv = 1e9; for (let y = Math.round(yO - 0.45 * u); y <= Math.round(yO - 0.18 * u); y++) { let t = 0, n = 0; for (const sg of [-1, 1]) for (let x = Math.round(xO + sg * 0.15 * u); sg * (x - (xO + sg * 0.55 * u)) <= 0; x += sg) { t += lab(x, y)[0]; n++; } if (t / n < bv) { bv = t / n; yS = y; } }
  /* sagoma sopra le sopracciglia + 0,3 u */
  const P = []; for (let y = 0; y <= yS - 0.3 * u; y++) { let x0 = null, x1 = null; for (let x = 2; x < W - 2; x++) if (nf(x, y) && nf(x + 1, y) && nf(x + 2, y)) { x0 = x; break; } for (let x = W - 3; x >= 2; x--) if (nf(x, y) && nf(x - 1, y) && nf(x - 2, y)) { x1 = x; break; } if (x0 != null && x1 != null && x1 - x0 > 0.2 * u) { P.push([x0, y]); P.push([x1, y]); } }
  if (P.length < 20) return null;
  const C = cerchio(P); const el = y => Math.asin(Math.max(-1, Math.min(1, (C.yc - y) / C.R))) * 180 / Math.PI; const elS = el(yS);
  const cols = [], h = [], hy = [], top = [], fr = []; for (let s = -0.85; s <= 0.8501; s += 0.05) { const ss = +s.toFixed(2), x = C.xc + ss * C.R; let yt = null; for (let y = 0; y < yS; y++) if (nf(Math.round(x), y) && nf(Math.round(x), y + 1) && nf(Math.round(x), y + 2)) { yt = y; break; } top.push(yt); let run = 0, yy = null; for (let y = Math.round(yS - 0.30 * u); y >= 0; y--) { const c = cl(Math.round(x), y); if (c === 'capelli') { run++; if (run >= 5) { yy = y + 4; break; } } else if (c === 'fondo') { yy = y; break; } else run = 0; } cols.push(ss); hy.push(yy); h.push(yy == null ? null : +(el(yy) - elS).toFixed(1)); fr.push(yy != null && yt != null && yS - yt > 0 ? +((yS - yy) / (yS - yt)).toFixed(3) : null); }
  const band = (a, b) => med(cols.map((s, i) => s >= a && s <= b ? h[i] : null)), vert = (a, b) => { const v = cols.map((s, i) => s >= a && s <= b ? h[i] : null).filter(x => x != null); return v.length ? Math.max(...v) : null; };
  return { C, yS, elS: +elS.toFixed(1), cols, h, hy, top, fr, centro: band(-0.1, 0.1), tSx: vert(-0.8, -0.45), tDx: vert(0.45, 0.8), P };
}
export function analizza461(s) {
  const W = s.W, H = s.H, V = dec(s.viso), I = dec(s.id), F = s.fig ? dec(s.fig) : null; if (!F) return null;
  /* figurina 512, y giu' */
  const LF = (x, y) => { let r = 0, g = 0, b = 0, n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = Math.round(x) + dx, yy = Math.round(y) + dy; if (xx < 0 || yy < 0 || xx > 511 || yy > 511) continue; const q = (yy * 512 + xx) * 4; r += F[q]; g += F[q + 1]; b += F[q + 2]; n++; } return Lab(r / n, g / n, b / n); };
  const sd = (y, a, b) => { let m = 0, q = 0; for (let x = a; x <= b; x++) { const l = LF(x, y)[0]; m += l; q += l * l; } const n = b - a + 1; m /= n; return Math.sqrt(Math.max(0, q / n - m * m)); };
  let yO = 170, bO = -1; for (let y = 170; y <= 235; y++) { const v = sd(y, 180, 236) + sd(y, 276, 332); if (v > bO) { bO = v; yO = y; } }
  let yB = 288, bA = -1e9; for (let y = 288; y <= 326; y++) { let t = 0; for (let x = 236; x <= 276; x++) t += LF(x, y)[1]; if (t > bA) { bA = t; yB = y; } } const u = yB - yO;
  const pel = []; for (let y = Math.round(yO - 0.5 * u); y <= Math.round(yO - 0.38 * u); y++) for (let x = Math.round(256 - 0.12 * u); x <= Math.round(256 + 0.12 * u); x++) pel.push(LF(x, y)); const pF = [0, 1, 2].map(c => med(pel.map(x => x[c])));
  const hx = h => h ? [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)) : null; const hcL = s.hc ? Lab(...hx(s.hc)) : null;
  const clF = (x, y) => { const L = LF(x, y); if (L[0] > 90 && Math.hypot(L[1], L[2]) < 8) return 'fondo'; if (!hcL) return dE(L, pF) > 14 ? 'capelli' : 'pelle'; return (dE(L, hcL) < dE(L, pF) && dE(L, pF) > 8 && L[0] < pF[0] - 25) ? 'capelli' : 'pelle'; }; /* correzione 2: e 25 L* piu' scuro della fronte */
  const fig = profilo461({ W: 512, H: 512, lab: LF, cl: clF, xO: 256, yO, u });
  /* render: buffer dal basso → y giu' = H-1-y */
  const px = (B, x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return null; const q = ((H - 1 - y) * W + x) * 4; return [B[q], B[q + 1], B[q + 2]]; };
  const L3 = (x, y) => { let r = 0, g = 0, b = 0, n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const c = px(V, x + dx, y + dy); if (!c) continue; r += c[0]; g += c[1]; b += c[2]; n++; } return n ? Lab(r / n, g / n, b / n) : [100, 0, 0]; };
  const cl3 = (x, y) => { const c = px(I, x, y); if (!c) return 'fondo'; const [r, g, b] = c, mx = Math.max(r, g, b); if (Math.abs(r - 51) < 6 && Math.abs(g - 51) < 6 && Math.abs(b - 51) < 6) return 'fondo'; if (mx < 30) return 'capelli'; if (r > 200 && g > 200 && b < 80) return 'capelli'; if (b > 2 * r && b > 2 * g && b > 60) return 'capelli'; if ((r > 2 * g && r > 2 * b) || (g > 2 * r && g > 2 * b)) return 'pelle'; return 'altro'; };
  const xO3 = s.occhi[0], yO3 = H - 1 - s.occhi[1], u3 = s.occhi[1] - s.bocca[1];
  const r3 = profilo461({ W, H, lab: L3, cl: (x, y) => { const c = cl3(x, y); return c === 'altro' ? 'fondo' : c; }, xO: xO3, yO: yO3, u: u3 });
  /* GRADI VERI DELLA TESTA 3D: per ogni colonna, elevazione della rete radiale (el del 432, centro della testa) in funzione della riga
     dell'immagine (punti della rete con el >= 0 proiettati entro 1,5 px dalla colonna); la figurina entra con la QUOTA DELLA FRONTE
     f = (sopracciglia - attaccatura) / (sopracciglia - sommita') della sua colonna, riportata sulla stessa colonna del render: cosi' il
     cranio piu' alto della testa CGTrader (dubbio 3 del 454) non conta, e i gradi sono gradi sopra le sopracciglia sulla testa del gioco. */
  if (r3 && fig) { const G = []; for (let el = -70; el <= 84; el++) for (let az = -60; az <= 60; az++) G.push([az, el]);
    const elDi = (x, y) => { const P = []; for (let i = 0; i < G.length; i++) { if (G[i][1] < 0) continue; const px0 = s.proj[i * 2], py0 = H - 1 - s.proj[i * 2 + 1]; if (s.proj[i * 2] < 0) continue; if (Math.abs(px0 - x) < 1.5) P.push([py0, G[i][1]]); } if (P.length < 4) return null; P.sort((a, b) => a[0] - b[0]);
      /* mediana dell'elevazione per riga (piu' azimut sulla stessa colonna), poi interpolazione */ const rows = new Map(); for (const [py0, e] of P) { const k = Math.round(py0); if (!rows.has(k)) rows.set(k, []); rows.get(k).push(e); } const Q = [...rows.entries()].map(([k, v]) => [k, med(v)]).sort((a, b) => a[0] - b[0]);
      if (y <= Q[0][0]) return Q[0][1] + (Q[0][0] - y) * 0 /* sopra l'ultima riga della rete (el 84): non estrapolato */; if (y >= Q[Q.length - 1][0]) return Q[Q.length - 1][1]; for (let i = 1; i < Q.length; i++) if (Q[i][0] >= y) { const t = (y - Q[i - 1][0]) / (Q[i][0] - Q[i - 1][0]); return Q[i - 1][1] * (1 - t) + Q[i][1] * t; } return null; };
    const g3 = [], gF = []; r3.cols.forEach((sv, i) => { const x = r3.C.xc + sv * r3.C.R, eS = elDi(x, r3.yS); if (eS == null) { g3.push(null); gF.push(null); return; }
      const e3 = r3.hy[i] != null ? elDi(x, r3.hy[i]) : null; g3.push(e3 != null ? +(e3 - eS).toFixed(1) : null);
      const j = fig.cols.indexOf(sv), f = j >= 0 ? fig.fr[j] : null, yt = r3.top[i]; if (f == null || yt == null) { gF.push(null); return; } const ey = elDi(x, r3.yS - f * (r3.yS - yt)); gF.push(ey != null ? +(ey - eS).toFixed(1) : null); });
    const bandM = (A, a, b) => med(r3.cols.map((sv, i) => sv >= a && sv <= b ? A[i] : null)), vertM = (A, a, b) => { const v = r3.cols.map((sv, i) => sv >= a && sv <= b ? A[i] : null).filter(x => x != null); return v.length ? Math.max(...v) : null; };
    var gradi = { g3, gF, c3: bandM(g3, -0.1, 0.1), cF: bandM(gF, -0.1, 0.1), s3: vertM(g3, -0.8, -0.45), sF: vertM(gF, -0.8, -0.45), d3: vertM(g3, 0.45, 0.8), dF: vertM(gF, 0.45, 0.8) }; }
  const d = (a, b) => a != null && b != null ? +Math.abs(a - b).toFixed(1) : null;
  if (gradi) { gradi.dC = d(gradi.c3, gradi.cF); gradi.dS = d(gradi.s3, gradi.sF); gradi.dD = d(gradi.d3, gradi.dF); }
  return { gradi, fig, r3, u, u3, dCentro: d(r3 && r3.centro, fig && fig.centro), dSx: d(r3 && r3.tSx, fig && fig.tSx), dDx: d(r3 && r3.tDx, fig && fig.tDx) };
}
export function giudica461(a) {
  const S = SOGLIE461, ko = []; if (!a || !a.fig || !a.r3) return ['non giudicato'];
  const g = a.gradi; if (!g) return ['non giudicato (gradi)'];
  if (!(g.dC != null && g.dC <= S.centro)) ko.push(`centro ${g.c3}° contro ${g.cF}°`);
  if (!(g.dS != null && g.dS <= S.tempia)) ko.push(`tempia sinistra ${g.s3}° contro ${g.sF}°`);
  if (!(g.dD != null && g.dD <= S.tempia)) ko.push(`tempia destra ${g.d3}° contro ${g.dF}°`);
  return ko;
}
/* disegno di controllo: figurina e render affiancati, cerchio (ciano), sopracciglia (verde), attaccatura (magenta) */
export function disegna461(s, a, file) {
  const W = s.W, H = s.H, V = dec(s.viso), F = dec(s.fig), out = new PNG({ width: 512 + W, height: Math.max(512, H) });
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) { const q = (y * 512 + x) * 4, o = (y * (512 + W) + x) * 4; out.data[o] = F[q]; out.data[o + 1] = F[q + 1]; out.data[o + 2] = F[q + 2]; out.data[o + 3] = 255; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = ((H - 1 - y) * W + x) * 4, o = (y * (512 + W) + 512 + x) * 4; out.data[o] = V[q]; out.data[o + 1] = V[q + 1]; out.data[o + 2] = V[q + 2]; out.data[o + 3] = 255; }
  const put = (x0, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || y >= out.height) return; const o = (y * (512 + W) + x0 + x) * 4; out.data[o] = c[0]; out.data[o + 1] = c[1]; out.data[o + 2] = c[2]; };
  for (const [x0, p] of [[0, a.fig], [512, a.r3]]) { if (!p) continue; for (let t = 0; t < 720; t++) { const th = t / 720 * 2 * Math.PI; put(x0, p.C.xc + p.C.R * Math.cos(th), p.C.yc + p.C.R * Math.sin(th), [0, 220, 255]); }
    for (let x = p.C.xc - p.C.R; x <= p.C.xc + p.C.R; x++) put(x0, x, p.yS, [0, 255, 0]);
    p.cols.forEach((sv, i) => { if (p.hy[i] == null) return; const x = p.C.xc + sv * p.C.R; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) put(x0, x + dx, p.hy[i] + dy, Math.abs(sv) >= 0.55 && Math.abs(sv) <= 0.8 ? [255, 255, 0] : [255, 0, 255]); }); }
  fs.writeFileSync(file, PNG.sync.write(out));
}
export const riga461 = (n, a) => !a || !a.fig || !a.r3 || !a.gradi ? `${n}: non giudicato` : `${n}: GRADI SULLA TESTA centro ${a.gradi.c3}° contro ${a.gradi.cF}° · tempie ${a.gradi.s3}°/${a.gradi.d3}° contro ${a.gradi.sF}°/${a.gradi.dF}° · quota fronte centro ${med(a.r3.cols.map((s, i) => Math.abs(s) <= 0.1 ? a.r3.fr[i] : null))} contro ${med(a.fig.cols.map((s, i) => Math.abs(s) <= 0.1 ? a.fig.fr[i] : null))} | sfera: centro ${a.r3.centro}° contro ${a.fig.centro}° · tempie ${a.r3.tSx}°/${a.r3.tDx}° contro ${a.fig.tSx}°/${a.fig.tDx}° (sopra le sopracciglia; sfera ${a.r3.C.R.toFixed(0)} px/${(a.r3.C.R / a.u3).toFixed(2)} u contro ${(a.fig.C.R / a.u).toFixed(2)} u)`;
if (import.meta.url === `file://${process.argv[1]}`) {
  const nomi = process.argv.slice(2).length ? process.argv.slice(2) : STEMP461; const dir = process.env.CPM_ID; if (dir) fs.mkdirSync(dir, { recursive: true });
  const tod = process.env.CPM_TOD || 'night'; let cat = {};
  if (process.env.CPM_DA) { for (const n of nomi) { const f = `${process.env.CPM_DA}/${n.replace(/\W+/g, '_')}.json`; if (fs.existsSync(f)) cat[n] = JSON.parse(fs.readFileSync(f, 'utf8')); } }
  else { const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser();
    const { ctx, p, ok } = await apriEPronti(conFig(b, FIG461), port, process.env.CPM_ROSSO ? ['__CPM_NO_G461'] : [], tod);
    if (!ok) { console.log('ingresso non raggiunto'); process.exit(1); }
    for (const n of nomi) { const s = await scatta454(p, n, DIST461).catch(e => { console.log(n, String(e).slice(0, 200)); return null; }); if (s) { cat[n] = s; if (process.env.CPM_RAW) { fs.mkdirSync(process.env.CPM_RAW, { recursive: true }); fs.writeFileSync(`${process.env.CPM_RAW}/${n.replace(/\W+/g, '_')}.json`, JSON.stringify(s)); } } }
    await ctx.close(); await b.close(); srv.close(); }
  let rosso = false;
  for (const n of nomi) { const s = cat[n]; if (!s) { console.log(n, 'non giudicato'); rosso = true; continue; } const a = analizza461(s); if (dir) disegna461(s, a, `${dir}/${n.replace(/\W+/g, '_')}.png`);
    const ko = giudica461(a); if (ko.length) rosso = true; console.log(riga461(n, a)); console.log('   →', ko.join(' · ') || 'entro le soglie'); }
  process.exit(rosso ? 1 : 0);
}
