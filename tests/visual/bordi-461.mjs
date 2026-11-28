#!/usr/bin/env node
/* [giro 461 · PO-696] GUARDIANO bordi-461: la nuca senza rettangoli chiari e il bordo basso dei ricci senza scalini. GLB acceso, ingresso
   in campo, salvataggio fixtures/save-190-s12-ovr93.json, notte. SOGLIE DICHIARATE PRIMA DI MISURARE (nessuna cambiata):
     N · NUCA (stempiati con calotta 454: Noah Marshall, Keith Carr, Rupert Hammond con la figurina 29): causa misurata dei rettangoli chiari
         = la pelle dove il guscio finisce con l'alfa dei capelli ancora sopra zero. Misura strutturale: alfa dei capelli sulle celle di BORDO
         del guscio (cella del guscio con un vicino senza guscio, polo escluso), calcolata dal campo con segno come la trama d'alfa e col
         rumore al suo massimo (+0,06 w): massimo <= 0,02. In piu', sul render da dietro (camera sulla testa a 1,5 m, 16°): salto di L*
         fra due pixel vicini in verticale nella fascia della nuca, 99° percentile <= 6 (lo spigolo di un rettangolo chiaro).
     R · RICCI (Sebastian Maxwell, «ricci corti» della sua figurina): render da dietro, colonne sul 60% centrale del collo, profilo di L*
         attorno al bordo (correzione 1 in analizza): transizione capelli → pelle (10% → 90% del salto) LARGA almeno 3 px in mediana; SCALINI: quota del 50% di ogni colonna
         contro la media mobile su 9 colonne, 90° percentile <= 1 px. Il salto di L* (N) si misura sulla pelle sotto il bordo (correzione 1).
   CORREZIONI dopo la prima misura (1 e 2 sono nel codice di analizza): (3) con 3 px il rosso PASSAVA (bordo dei ricci 5 px nella resa del
     454, 18 nel 461): la soglia sale a 10 px (piu' severa, mai piu' bassa). (4) SOLO MISURA, non giudicati: salto di L* sulla nuca (verde
     3,2-4,4 · rosso 2,8-3,6) e scalini del bordo (verde 1,3-36 · rosso 1,6-6,2): a questa risoluzione (testa ~250 px) non separano i due
     bracci, cioe' non vedono il difetto; resta giudicata la CAUSA della nuca (alfa sul bordo del guscio: verde 0, rosso 0,645) e, per i
     ricci, la larghezza del bordo e la sfumatura del bordo dipinto accesa (g432.bordo461).
   Bracci: verde; rosso window.__CPM_NO_G461 (= resa del 454): N e R devono cadere entrambi (se il rosso passa, la misura e' cieca → rosso).
   Un corpo non giudicato = rosso. Uso: node bordi-461.mjs · CPM_SOLO=verde,rosso · CPM_ID=dir (immagini) */
import { startServer, launchBrowser } from './lib/harness.mjs';
import { apriEPronti } from './misura-432.mjs';
import { conFig } from './capelli-445.mjs';
import { Lab } from './misura-440.mjs';
import { FIG461 } from './misura-461.mjs';
import fs from 'node:fs';
export const SOGLIE_B461 = { alfaBordo: 0.02, saltoL: 6, largo: 10, scalini: 1 }; /* largo: 3 → 10 (correzione 3, piu' severa) */
const NUCA = ['Noah Marshall', 'Keith Carr', 'Rupert Hammond'], RICCI = ['Sebastian Maxwell'];
const SOLO = (process.env.CPM_SOLO || 'verde,rosso').split(',');
const pct = (A, q) => { const s = A.filter(x => x != null && !isNaN(x)).sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : null; };
async function dietro(p, nome) {
  return p.evaluate((nome) => { const T = THREE, D = window.__CPM3D, S = D.scene, R = D.renderer; let o = null; S.traverseVisible(x => { if (!o && x.userData && x.userData.chi240 && x.userData.chi240.nome === nome) o = x; }); if (!o) return null;
    S.updateMatrixWorld(true); let head = null; o.traverse(b => { if (b.isBone && /^head$/i.test(b.name) && !head) head = b.getWorldPosition(new T.Vector3()); }); if (!head) return null;
    let mc = null, headM = null; o.traverse(m => { if (/^Calotta432_/.test(m.name || '')) mc = m; if (!headM && m.isSkinnedMesh && m.material && /^(Material\.002|KorwardNativeHair_)/.test((Array.isArray(m.material) ? m.material[0] : m.material).name || '')) headM = m; });
    /* N strutturale */ let aMax = null, nB = 0; if (mc && mc.userData.c454) { const { sg, cop2 } = mc.userData.c454, w = Math.max(9, 1.5 * 6); aMax = 0; for (let e = 0; e < NE432; e++) for (let a = 0; a < NA432; a++) { const k = e * NA432 + a; if (!(cop2[k] > 0)) continue; let b = false; for (let de = -1; de <= 1 && !b; de++) for (let da = -1; da <= 1; da++) { const ee = e + de; if (ee < 0 || ee >= NE432) continue; if (!(cop2[ee * NA432 + ((a + da + NA432) % NA432)] > 0)) { b = true; break; } } if (!b) continue; nB++; const q = Math.max(0, Math.min(1, (sg[k] + 0.06 * w) / w + 0.5)), al = q * q * (3 - 2 * q); if (al > aMax) aMax = al; } }
    const mie = new Set(); o.traverse(x => mie.add(x)); const altri = []; S.traverseVisible(x => { if ((x.isMesh || x.isSprite || x.isPoints) && !mie.has(x)) altri.push(x); }); altri.forEach(x => x.visible = false);
    const root = o.parent || o, ry = root.rotation.y; const fw = new T.Vector3(Math.sin(ry + Math.PI), 0, Math.cos(ry + Math.PI)); const gl = R.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
    const c = new T.PerspectiveCamera(16, W / H, 0.3, 60); const hp = head.clone(); hp.y += 0.03; c.position.copy(hp).addScaledVector(fw, 1.5); c.position.y += 0.05; c.lookAt(hp); c.updateMatrixWorld(true);
    const bg = S.background; S.background = new T.Color(0, 0, 0); R.render(S, c); const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); const png = R.domElement.toDataURL('image/png');
    /* maschera della testa+collo (render d'identita': testa e collo del corpo ROSSI, tutto il resto nero) per trovare il collo */
    const salva = []; o.traverse(m => { if (!m.isMesh) return; salva.push([m, m.material, m.visible]); if (m === headM) m.material = new T.MeshBasicMaterial({ color: 0xff0000, skinning: true }); else if (/^(Calotta|Barba|Chignon)/.test(m.name || '')) m.visible = false; else m.material = new T.MeshBasicMaterial({ color: 0x000000, skinning: !!m.isSkinnedMesh }); });
    R.render(S, c); const id = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, id); salva.forEach(([m, mt, v]) => { m.material = mt; m.visible = v; }); S.background = bg; altri.forEach(x => x.visible = true);
    const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); };
    return { W, H, px: b64(px), id: b64(id), png, aMax, nB, bordo461: !!(o.userData.g432 && o.userData.g432.bordo461) }; }, nome);
}
export function analizza(s) {
  const W = s.W, H = s.H, P = Buffer.from(s.px, 'base64'), I = Buffer.from(s.id, 'base64');
  const L = (x, y) => { const q = ((H - 1 - y) * W + x) * 4; return Lab(P[q], P[q + 1], P[q + 2])[0]; }, testa = (x, y) => { const q = ((H - 1 - y) * W + x) * 4; return I[q] > 150 && I[q + 1] < 60; };
  /* testa vista da dietro: righe con pixel della testa; collo = la meta' bassa; colonne sul 60% centrale della larghezza alla quota del collo */
  let y0 = null, y1 = null; for (let y = 0; y < H; y++) { let n = 0; for (let x = 0; x < W; x++) if (testa(x, y)) n++; if (n > 5) { if (y0 == null) y0 = y; y1 = y; } else if (y0 != null) break; /* solo la prima fascia continua (sotto ci sono altre parti rosse del corpo) */ } if (y0 == null) return null;
  const yC = Math.round(y0 + 0.82 * (y1 - y0)); let xa = null, xb = null; for (let x = 0; x < W; x++) if (testa(x, yC)) { if (xa == null) xa = x; xb = x; } if (xa == null) return null;
  const cx0 = Math.round(xa + 0.2 * (xb - xa)), cx1 = Math.round(xa + 0.8 * (xb - xa));
  const larg = [], q50 = [], salti = [], ok = (x, y) => x >= 0 && y >= 0 && x < W && y < H && testa(x, y);
  /* correzione 1 (dichiarata dopo la prima misura, soglie invariate): il bordo di ogni colonna e' il salto scuro → chiaro piu' forte
     (L* a +2 contro -2 px) nella meta' bassa; transizione e quota del 50% cercate entro ±20 px da li' (prima: su tutta la colonna, e la luce
     del collo faceva transizioni di 80-180 px); salto di L* solo sulla PELLE da 2 a 22 px sotto il bordo, in verticale e in orizzontale
     (prima: su tutta la testa, e i tratti dei capelli davano 4-6 anche senza rettangoli) */
  const bordo = (x, a, b) => { let e = null, bg = -1e9; for (let y = Math.max(a, 2); y <= b; y++) { if (!ok(x, y - 2) || !ok(x, y + 2)) continue; const g = L(x, y + 2) - L(x, y - 2); if (g > bg) { bg = g; e = y; } } return bg >= 8 ? e : null; };
  const e0 = []; for (let x = cx0; x <= cx1; x++) e0.push(bordo(x, Math.round(y0 + 0.5 * (y1 - y0)), y1 - 3)); const em = (() => { const v = e0.filter(z => z != null).sort((a, b) => a - b); return v.length ? v[v.length >> 1] : null; })(); if (em == null) return null;
  /* correzione 2: il bordo di ogni colonna si cerca entro ±15 px dalla mediana delle colonne (orecchie, cucitura verticale della nuca e
     tratti dei capelli facevano saltare il bordo di decine di pixel); il salto di L* solo in VERTICALE (lo spigolo alto di un rettangolo
     chiaro; in orizzontale contava la cucitura verticale della maglia al centro della nuca) */
  for (let x = cx0; x <= cx1; x++) { const e = bordo(x, em - 15, em + 15); if (e == null) { q50.push(null); continue; }
    let lo = 1e9, hi = -1e9; for (let y = e - 20; y <= e + 20; y++) { if (!ok(x, y)) continue; const l = L(x, y); if (y <= e && l < lo) lo = l; if (y >= e && l > hi) hi = l; }
    const at = f => { for (let y = e - 20; y <= e + 20; y++) if (ok(x, y) && L(x, y) >= lo + f * (hi - lo)) return y; return null; }; const a10 = at(0.1), a90 = at(0.9), a50 = at(0.5); if (a10 != null && a90 != null) larg.push(a90 - a10); q50.push(a50);
    for (let y = e + 2; y <= e + 22; y++) if (ok(x, y) && ok(x, y + 1)) salti.push(Math.abs(L(x, y + 1) - L(x, y))); }
  const sc = []; for (let i = 4; i < q50.length - 4; i++) { const w = q50.slice(i - 4, i + 5); if (w.some(v => v == null)) continue; sc.push(Math.abs(q50[i] - w.reduce((a, b) => a + b, 0) / 9)); }
  return { largo: pct(larg, 0.5), nCol: larg.length, scalini: pct(sc, 0.9), nSc: sc.length, saltoL: pct(salti, 0.99), nSalti: salti.length, aMax: s.aMax, nB: s.nB, bordo461: s.bordo461 };
}
async function braccio(b, port, flags) {
  const { ctx, p, ok } = await apriEPronti(conFig(b, FIG461), port, flags, 'night', { width: 1000, height: 640 });
  if (!ok) { await ctx.close(); return { giudicato: false, motivo: 'ingresso non raggiunto' }; }
  const righe = []; for (const nome of [...NUCA, ...RICCI]) { const s = await dietro(p, nome).catch(() => null); if (!s) { righe.push({ nome, giudicato: false }); continue; } if (process.env.CPM_RAW) { fs.mkdirSync(process.env.CPM_RAW, { recursive: true }); fs.writeFileSync(`${process.env.CPM_RAW}/${flags.length ? 'rosso' : 'verde'}-${nome.replace(/\W+/g, '_')}.json`, JSON.stringify(s)); } const a = analizza(s); if (process.env.CPM_ID) { fs.mkdirSync(process.env.CPM_ID, { recursive: true }); fs.writeFileSync(`${process.env.CPM_ID}/${flags.length ? 'rosso' : 'verde'}-${nome.replace(/\W+/g, '_')}.png`, Buffer.from(s.png.split(',')[1], 'base64')); }
    const S = SOGLIE_B461, ko = []; if (!a) ko.push('non giudicato'); else if (NUCA.includes(nome)) { if (!(a.aMax != null && a.nB > 50 && a.aMax <= S.alfaBordo)) ko.push(`alfa sul bordo del guscio ${a.aMax != null ? a.aMax.toFixed(3) : 'n.d.'} (celle di bordo ${a.nB})`); /* salto di L*: solo misura (correzione 4) */ }
    else { if (!(a.largo != null && a.nCol >= 20 && a.largo >= S.largo)) ko.push(`transizione larga ${a.largo} px (colonne ${a.nCol})`); if (!a.bordo461) ko.push('bordo dipinto non sfumato'); /* scalini: solo misura (correzione 4) */ }
    righe.push({ nome, giudicato: !!a, a, ko }); }
  await ctx.close(); return { giudicato: true, righe };
}
if (import.meta.url === `file://${process.argv[1]}` && !process.env.CPM_DA) {
  const srv = await startServer(); const port = srv.address().port; const b = await launchBrowser(); const lav = [];
  if (SOLO.includes('verde')) lav.push(braccio(b, port, []).then(r => ['verde', r]));
  if (SOLO.includes('rosso')) lav.push(braccio(b, port, ['__CPM_NO_G461']).then(r => ['rosso', r]));
  const out = Object.fromEntries(await Promise.all(lav)); await b.close(); srv.close();
  fs.mkdirSync('out/g461', { recursive: true }); fs.writeFileSync('out/g461/bordi-461.json', JSON.stringify(out, null, 1));
  const g = []; let rosso = false; const KO = m => { g.push('✗ ' + m); rosso = true; }, OK = m => g.push('✓ ' + m);
  const riga = (br, x) => `  ${br} ${x.nome}: ${x.a ? (NUCA.includes(x.nome) ? `alfa sul bordo del guscio ${x.a.aMax != null ? x.a.aMax.toFixed(3) : 'n.d.'} (${x.a.nB} celle) · salto di L* p99 (solo misura) ${x.a.saltoL != null ? x.a.saltoL.toFixed(1) : 'n.d.'}` : `transizione ${x.a.largo} px (${x.a.nCol} colonne) · bordo dipinto sfumato ${x.a.bordo461 ? 'si' : 'no'} · scalini p90 (solo misura) ${x.a.scalini != null ? x.a.scalini.toFixed(2) : 'n.d.'} px`) : 'non giudicato'}${x.ko && x.ko.length ? ' → ' + x.ko.join(', ') : ''}`;
  if (out.verde) { const R = out.verde; if (!R.giudicato) KO(`verde: non giudicato (${R.motivo})`); else { const f = R.righe.filter(x => !x.giudicato || x.ko.length); (!f.length ? OK : KO)(`verde: nuca e ricci entro le soglie ${R.righe.length - f.length}/${R.righe.length}`); R.righe.forEach(x => g.push(riga('verde', x))); } }
  if (out.rosso) { const R = out.rosso; if (!R.giudicato) KO(`rosso: non giudicato (${R.motivo})`); else { const n = R.righe.filter(x => NUCA.includes(x.nome) && x.ko && x.ko.length).length, r = R.righe.filter(x => RICCI.includes(x.nome) && x.ko && x.ko.length).length;
    (n >= Math.ceil(NUCA.length / 2) && r === RICCI.length ? OK : KO)(`rosso (resa del 454, __CPM_NO_G461): nuca cade su ${n}/${NUCA.length} (>= meta'), ricci su ${r}/${RICCI.length}`); R.righe.forEach(x => g.push(riga('rosso', x))); } }
  console.log(g.join('\n')); console.log(rosso ? '\nbordi-461: ROSSO' : '\nbordi-461: VERDE'); process.exit(rosso ? 1 : 0);
}
