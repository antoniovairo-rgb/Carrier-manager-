#!/usr/bin/env python3
"""[giro 470 · PO-700] LA PELLE DELLA TESTA SENZA CAPELLI DIPINTI — seconda meta' di tools/teste-470.py (che lo carica: non si lancia da solo).
Dalla trama HEAD del pacchetto CGTrader (2048², letta dal GLB lod0: l'originale non si tocca) scrive assets/teste470/pelle.webp (1024², solo colore):
  · VIA I CAPELLI DIPINTI: la zona dei capelli (differenza fra le trame «neri» e «biondi») e il pelo del petto diventano pelle, con la
    luminosita' continuata dalla pelle attorno (media pesata a piu' scale: nessun bordo) e la grana fine della pelle vera;
  · VIA BARBA DI FONDO, SOPRACCIGLIA, MACCHIE E LUCE DI STUDIO: la pelle prende UN colore (la mediana della pelle del pacchetto) e una
    luminosita' piatta; resta la grana fine (pori, pieghe del collo, il disegno dell'orecchio). E' la base NEUTRA su cui il gioco stende la
    carnagione e il volto della figurina;
  · CUCITURA: lungo la mezzeria le due mezze isole si accordano (la differenza di luminosita' misurata sul bordo si divide a meta' e
    sfuma dentro ciascuna isola);
  · MARGINE: il colore si allarga fuori dalle isole (niente bordi neri con le mipmap).
"""
import io, os, hashlib
import numpy as np
from PIL import Image, ImageDraw
from scipy_lite776 import ndi, cKDTree   # [giro 776] scipy se c'e', altrimenti il ripiego numpy (tools/scipy_lite776.py)

L0 = 2048


def raster(UV, F, val, lato):
    """interpola un valore per vertice dentro i triangoli in spazio UV → immagine (nan fuori)."""
    out = np.full((lato, lato), np.nan, np.float32); p = UV * lato
    for t in F:
        a, b, c = p[t[0]], p[t[1]], p[t[2]]
        x0 = int(max(0, np.floor(min(a[0], b[0], c[0])))); x1 = int(min(lato - 1, np.ceil(max(a[0], b[0], c[0]))))
        y0 = int(max(0, np.floor(min(a[1], b[1], c[1])))); y1 = int(min(lato - 1, np.ceil(max(a[1], b[1], c[1]))))
        if x1 < x0 or y1 < y0: continue
        den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(den) < 1e-9: continue
        xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        w0 = ((b[1] - c[1]) * (xs - c[0]) + (c[0] - b[0]) * (ys - c[1])) / den; w1 = ((c[1] - a[1]) * (xs - c[0]) + (a[0] - c[0]) * (ys - c[1])) / den; w2 = 1 - w0 - w1
        ok = (w0 >= -0.02) & (w1 >= -0.02) & (w2 >= -0.02)
        v = w0 * val[t[0]] + w1 * val[t[1]] + w2 * val[t[2]]
        sub = out[y0:y1 + 1, x0:x1 + 1]; sub[ok] = v[ok]
    return out


def sfoca_mascherata(img, peso, sigma):
    """media gaussiana dei soli pixel con peso>0 (riempie anche i buchi)."""
    n = ndi.gaussian_filter(img * peso, sigma); d = ndi.gaussian_filter(peso, sigma)
    return n / np.maximum(d, 1e-6), d


def riempi(img, peso):
    """campo liscio definito ovunque: media mascherata a scale crescenti (i buchi grandi prendono la scala che li raggiunge).
    Calcolato a un quarto del lato (e' un campo lento) e riportato alla misura piena."""
    k = 4; h, w = img.shape; ps = peso.reshape(h // k, k, w // k, k).mean((1, 3)); ims = (img * peso).reshape(h // k, k, w // k, k).mean((1, 3)) / np.maximum(ps, 1e-6)
    out = np.zeros_like(ims); fatto = np.zeros(ims.shape, bool)
    for s in (1.5, 3.5, 7.5, 15, 30, 65):
        v, d = sfoca_mascherata(ims, ps, s); nuovo = (~fatto) & (d > 0.25)
        out[nuovo] = v[nuovo]; fatto |= nuovo
    v, d = sfoca_mascherata(ims, ps, 125); out[~fatto] = v[~fatto]
    return ndi.zoom(ndi.gaussian_filter(out, 0.8), k, order=1)


def fai(T, H, controlla, rapporto, nuova):
    g = T.Glb(T.SORG['lod0']); m = g.mesh('Mesh.011')
    for im in g.j['images']:
        if im.get('name') == 'HEAD':
            bv = g.j['bufferViews'][im['bufferView']]; raw = g.bin[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
    O = np.asarray(Image.open(io.BytesIO(raw)).convert('RGB')).astype(np.float32) / 255.0
    UV = m['TEXCOORD_0'].astype(np.float64); F = m['idx'].astype(np.int64); P = m['POSITION'].astype(np.float64)
    # copertura delle isole
    cov = Image.new('L', (L0, L0), 0); dr = ImageDraw.Draw(cov)
    for t in F: dr.polygon([tuple(UV[i] * L0) for i in t], fill=255)
    cov = np.asarray(cov) > 0
    quota = raster(UV, F, P[:, 1], L0); davanti = raster(UV, F, P[:, 2], L0); lato_x = raster(UV, F, np.abs(P[:, 0] - T.C[0]), L0)
    quota = np.where(np.isnan(quota), 0, quota)
    scalpo = H & (quota > T.Y_SCALPO)
    A = np.asarray(Image.open(T.TRAME['black']).convert('RGB')).astype(np.int16); B = np.asarray(Image.open(T.TRAME['blond']).convert('RGB')).astype(np.int16)
    pelo = ndi.binary_dilation((np.abs(A - B).sum(2) > 10), iterations=5)                 # ogni pixel che cambia fra le trame: capelli, petto, sopracciglia
    lum = O @ np.array([0.299, 0.587, 0.114], np.float32)
    orecchio = (lato_x > 0.0705) & (quota > 1.578) & (quota < 1.676) & (np.abs(np.where(np.isnan(davanti), 9, davanti) - T.C[2] + 0.004) < 0.045)
    orecchio = ndi.binary_dilation(orecchio, iterations=6) & cov
    orecchio &= ~ndi.binary_dilation(scalpo | pelo, iterations=8)        # mai i capelli dietro l'orecchio: li' la pelle si ricostruisce
    pulita = cov & ~ndi.binary_dilation(scalpo, iterations=16) & ~pelo
    # 1) luminosita' larga della sola pelle pulita; chi sta sotto l'82% del suo intorno e' pelo/ombra dura (fuori dall'orecchio) e non conta
    Ll = riempi(lum, pulita.astype(np.float32))
    scuro = (lum < 0.82 * Ll) & ~orecchio
    pulita2 = pulita & ~ndi.binary_dilation(scuro, iterations=3)
    Ll = riempi(lum, pulita2.astype(np.float32))
    Lvl = ndi.gaussian_filter(riempi(lum, (pulita2 & ~orecchio).astype(np.float32)), 40)   # la luce larga, senza chiazze medie
    Lm, _ = sfoca_mascherata(lum, pulita2.astype(np.float32), 5)
    grana = np.clip(lum / np.maximum(Lm, 1e-3), 0.80, 1.22)
    # dove la pelle non c'era (capelli, pelo, sopracciglia) la grana e' quella di un pezzo di fronte, ripetuta a specchio
    rng = np.random.default_rng(470); rum = rng.normal(0, 1, (L0, L0)).astype(np.float32)
    rum = ndi.gaussian_filter(rum, 1.1) - ndi.gaussian_filter(rum, 3.5); rum = rum / rum.std() * float(np.std(np.log(grana[pulita2 & ~orecchio]))) * 0.55   # un po' sotto la grana vera: la pelle ricostruita non deve farsi notare
    sint = ndi.gaussian_filter((~pulita2).astype(np.float32), 2.5)
    grana = np.exp(np.log(grana) * (1 - sint) + rum * sint)
    # l'orecchio tiene il suo disegno (ombre della conca): li' vale la luminosita' vera rispetto alla luce larga
    forma = np.clip(lum / np.maximum(Lvl, 1e-3), 0.25, 1.3)
    ko = ndi.gaussian_filter(orecchio.astype(np.float32), 5)
    # la luce larga del pacchetto (guance e collo piu' chiari, nuca piu' scura) NON resta nella base: la luce la mette il gioco.
    # Fuori dall'orecchio la base e' piatta (solo grana); nell'orecchio resta il disegno delle sue ombre.
    Lpiatta = float(np.median(Lvl[pulita2 & ~orecchio & (quota > 1.45)]))
    Lout = Lpiatta * (grana * (1 - ko) + forma * ko)
    # 2) cucitura della mezzeria: differenza di luminosita' fra i due lati, meta' per parte, sfumata dentro l'isola
    e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); es = np.sort(e, axis=1); u, c = np.unique(es, axis=0, return_counts=True); be = u[c == 1]
    bv_ = np.unique(be); tr = cKDTree(P[bv_]); num = np.zeros((L0, L0), np.float32); den = np.zeros((L0, L0), np.float32); scarti = []
    def camp(img, uv):
        x = np.clip(uv[:, 0] * L0 - 0.5, 0, L0 - 1.001); y = np.clip(uv[:, 1] * L0 - 0.5, 0, L0 - 1.001); return ndi.map_coordinates(img, [y, x], order=1)
    coppie = {}
    for a_, b_ in tr.query_pairs(1e-5):
        coppie[bv_[a_]] = bv_[b_]; coppie[bv_[b_]] = bv_[a_]
    Lsm = ndi.gaussian_filter(Lout, 2)
    for a_, b_ in be:
        if a_ in coppie and b_ in coppie and abs(P[a_, 0] - T.C[0]) < 0.02 and P[a_, 1] > 1.372:
            n = max(2, int(np.linalg.norm((UV[a_] - UV[b_]) * L0) * 1.5)); t = np.linspace(0, 1, n)[:, None]
            mio = UV[a_] * (1 - t) + UV[b_] * t; suo = UV[coppie[a_]] * (1 - t) + UV[coppie[b_]] * t
            # un passo dentro l'isola (il bordo esatto cade sul margine): verso il baricentro del triangolo non serve, basta la sfocatura
            d = 0.5 * (np.log(np.maximum(camp(Lsm, suo), 1e-3)) - np.log(np.maximum(camp(Lsm, mio), 1e-3))); scarti += list(np.abs(d) * 2)
            xi = np.clip((mio[:, 0] * L0).astype(int), 0, L0 - 1); yi = np.clip((mio[:, 1] * L0).astype(int), 0, L0 - 1)
            np.add.at(num, (yi, xi), d.astype(np.float32)); np.add.at(den, (yi, xi), 1.0)
    cuc = den > 0
    if cuc.any():
        dist = ndi.distance_transform_edt(~cuc); corr = ndi.gaussian_filter(num, 24) / np.maximum(ndi.gaussian_filter(den, 24), 1e-6)
        corr = np.where(ndi.gaussian_filter(den, 24) > 1e-5, corr, 0) * np.exp(-dist / 110.0)
        Lout = Lout * np.exp(corr)
    # 3) colore: UNA tinta di pelle (mediana della pelle pulita del viso e del collo) per la luminosita' ripulita
    rif = np.median(O[pulita2 & ~orecchio & (quota > 1.45)], axis=0); rifL = float(rif @ np.array([0.299, 0.587, 0.114]))
    rgb = np.clip(rif[None, None, :] * (Lout / rifL)[:, :, None], 0, 1)
    # 4) margine: fuori dalle isole il colore del pixel coperto piu' vicino
    _, (iy, ix) = ndi.distance_transform_edt(~cov, return_indices=True); rgb = rgb[iy, ix]
    # 6) dalla pagina del pacchetto alla NUOVA impaginazione (tools/teste-470.py, impagina): ogni texel nuovo legge il suo punto nella pagina vecchia
    LN = 2048; nuv = nuova['TEXCOORD_0'].astype(np.float64); nf = nuova['idx']; u0 = nuova['UV0'].astype(np.float64)
    U0 = raster(nuv, nf, u0[:, 0], LN); V0 = raster(nuv, nf, u0[:, 1], LN); covn = ~np.isnan(U0)
    xs = np.where(covn, U0, 0) * L0 - 0.5; ys = np.where(covn, V0, 0) * L0 - 0.5
    rgbn = np.dstack([ndi.map_coordinates(rgb[:, :, k], [ys, xs], order=1, mode='nearest') for k in range(3)])
    _, (jy, jx) = ndi.distance_transform_edt(~covn, return_indices=True); rgb = rgbn[jy, jx]
    im = Image.fromarray(np.round(rgb * 255).astype(np.uint8), 'RGB').resize((1024, 1024), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=90, method=6); b = b.getvalue(); dove = os.path.join(T.FUORI, 'pelle.webp')
    rapporto['pelle'] = {'lato': 1024, 'byte': len(b), 'sha256': hashlib.sha256(b).hexdigest()[:16], 'pelle_di_riferimento_rgb': [int(round(x * 255)) for x in rif],
                         'scarto_cucitura_prima_pct': round(float(np.median(scarti)) * 100, 2) if scarti else None, 'capelli_dipinti_tolti_pct': round(float(scalpo.sum()) / float(cov.sum()) * 100, 1)}
    print('pelle', rapporto['pelle'])
    if controlla: return int((not os.path.exists(dove)) or open(dove, 'rb').read() != b)
    open(dove, 'wb').write(b); return 0
