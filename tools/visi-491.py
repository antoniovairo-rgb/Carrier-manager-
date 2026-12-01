#!/usr/bin/env python3
"""[giro 491 · PO-713] MISURA DELLE PROPORZIONI su TUTTE le 1.000 figurine: la testa 3D (una sola forma per tutti) contro la figurina.
Per ogni figurina, coi punti veri del volto (volti-488.json: iridi e riga fra le labbra) e la scala che usa il gioco (occhi-bocca):
  · larghezza della SAGOMA della figurina (sfondo chiaro collegato al bordo) a tre quote: zigomi (fra occhi e bocca), bocca, mascella;
  · la stessa larghezza della testa 3D (testa-lod0.glb, sagoma di fronte) alle stesse quote;
  · rapporto figurina / testa 3D (1 = stessa larghezza; < 1 la testa 3D e' piu' larga del volto: «viso stirato in larghezza»).
Scrive assets/teste470/visi-491.json (rapporti per figurina, letti dal gioco) e stampa la distribuzione.
Uso: python3 tools/visi-491.py [--stampa]"""
import json, struct, sys, os
import numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(__file__), '..')
EY, MY, CX = 1.6385, 1.5665, 0.003
QUOTE = {'zig': EY - 0.45 * (EY - MY), 'bocca': MY, 'masc': MY - 0.022}

def glb_pos(f):
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; js = json.loads(b[20:20 + n]); o = 20 + n; bl = struct.unpack('<I', b[o:o + 4])[0]; bin_ = b[o + 8:o + 8 + bl]
    a = js['accessors'][js['meshes'][0]['primitives'][0]['attributes']['POSITION']]; bv = js['bufferViews'][a['bufferView']]
    st = bv.get('byteOffset', 0) + a.get('byteOffset', 0); return np.frombuffer(bin_[st:st + a['count'] * 12], dtype='<f4').reshape(-1, 3)

def larg3d(P, y, h=0.003):
    s = P[np.abs(P[:, 1] - y) < h]; return float(s[:, 0].max() - s[:, 0].min()), float(s[:, 0].max() - CX), float(CX - s[:, 0].min())

def sagoma(im):
    a = np.asarray(im.convert('RGB')).astype(np.int32); L = a.shape[0]
    lum = (a[..., 0] * 299 + a[..., 1] * 587 + a[..., 2] * 114) / 1000; sat = a.max(2) - a.min(2)
    fo = np.median(np.concatenate([a[0, :], a[:, 0], a[:, -1]]), axis=0); flum = (fo[0] * 299 + fo[1] * 587 + fo[2] * 114) / 1000
    sim = ((np.abs(a - fo).sum(2) < 45) | ((lum > flum - 30) & (sat < 26)))
    from collections import deque
    bg = np.zeros_like(sim); q = deque()
    # semi su una cornice di 6 pixel (alcune figurine hanno un filo scuro sul bordo dell'immagine: dal solo bordo l'allagamento non partiva)
    for x in range(L):
        for y in list(range(6)) + list(range(L - 6, L)):
            if sim[y, x] and not bg[y, x]: bg[y, x] = True; q.append((y, x))
    for y in range(L):
        for x in list(range(6)) + list(range(L - 6, L)):
            if sim[y, x] and not bg[y, x]: bg[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            yy, xx = y + dy, x + dx
            if 0 <= yy < L and 0 <= xx < L and sim[yy, xx] and not bg[yy, xx]: bg[yy, xx] = True; q.append((yy, xx))
    return bg

def main():
    P = glb_pos(os.path.join(R, 'assets/teste470/testa-lod0.glb'))
    D3 = {k: larg3d(P, y) for k, y in QUOTE.items()}
    man = json.load(open(os.path.join(R, 'assets/portraits/ai/manifest.json'))); V = json.load(open(os.path.join(R, 'assets/teste470/volti-488.json')))['t']
    out = {}; L = 500
    for m in man:
        n = int(''.join(c for c in m['id'] if c.isdigit())); p = V.get(str(n))
        if not p: continue
        im = Image.open(os.path.join(R, m['file'])).resize((L, L), Image.BILINEAR); bg = sagoma(im); k = L / 1000
        ox, oy, my = (p[0] + p[2]) / 2 * k, (p[1] + p[3]) / 2 * k, p[4] * k; s = (my - oy) / (EY - MY)  # pixel per metro
        r = {}
        for q, y in QUOTE.items():
            py = int(round(oy + (EY - y) * s)); row = ~bg[py]
            xs = np.where(row)[0]
            if len(xs) < 10: r[q] = None; continue
            # la sagoma che contiene il centro del volto (non i pezzi staccati)
            c = int(round(ox)); a = c; b = c
            while a > 0 and row[a - 1]: a -= 1
            while b < L - 1 and row[b + 1]: b += 1
            w = (b - a + 1) / s; r[q] = [round(w / D3[q][0], 4), round((c - a) / s / D3[q][2], 4), round((b - c) / s / D3[q][1], 4)]
        # il NASO della figurina: punta (il piu' chiaro fra 0,40 e 0,68 della distanza occhi-bocca, in una striscia larga ±0,12 iod
        # attorno all'asse) e base (il piu' scuro dopo la punta, fino a 0,77: oltre c'e' il baffo). Frazioni di occhi→bocca.
        lum = np.asarray(im.convert('RGB')).astype(np.float32) @ np.array([0.3, 0.59, 0.11], np.float32); iod = (p[2] - p[0]) * k; h = my - oy
        xs = slice(int(ox - 0.12 * iod), int(ox + 0.12 * iod) + 1); fr = np.arange(0.30, 0.97, 0.01)
        prof = np.convolve(np.array([lum[min(L - 1, int(oy + f * h)), xs].mean() for f in fr]), np.ones(3) / 3, 'same')
        i0 = int(np.argmax(np.where((fr > 0.40) & (fr < 0.68), prof, -1))); j = np.where((fr > fr[i0] + 0.04) & (fr < 0.77))[0]; j0 = int(j[np.argmin(prof[j])])
        r['naso'] = [round(float(fr[i0]), 2), round(float(fr[j0]), 2)]
        out[str(n)] = r
    # forma compatta letta dal gioco: [zigomi, bocca, mascella, punta del naso, base del naso] (larghezze: figurina / testa 3D, sagoma intera)
    tt = {n: [(o[q][0] if o.get(q) else None) for q in QUOTE] + o['naso'] for n, o in out.items()}
    js = {'v': 1, 'naso3d': [round((EY - 1.600) / (EY - MY), 3), round((EY - 1.587) / (EY - MY), 3)], 'nota': 'per figurina: [larghezza della sagoma della figurina / larghezza della testa 3D (lod0) a zigomi, bocca, mascella · punta e base del naso in frazione di occhi-bocca] · giro 491, tools/visi-491.py', 'quote': QUOTE, 'testa3d_mm': {k: round(v[0] * 1000, 1) for k, v in D3.items()}, 't': tt}
    json.dump(js, open(os.path.join(R, 'assets/teste470/visi-491.json'), 'w'), separators=(',', ':'))
    for q in QUOTE:
        v = np.array([o[q][0] for o in out.values() if o.get(q)])
        print(f"{q:6s} testa3d {D3[q][0]*1000:6.1f} mm · figurina/3D: mediana {np.median(v):.3f} · p2 {np.percentile(v,2):.3f} · p98 {np.percentile(v,98):.3f} · min {v.min():.3f} max {v.max():.3f} · fuori ±8%: {int(((v<0.92)|(v>1.08)).sum())} su {len(v)}")
    for i, nm in ((0, 'punta'), (1, 'base')):
        v = np.array([o['naso'][i] for o in out.values()]); print(f"naso {nm}: figurina mediana {np.median(v):.3f} · p10 {np.percentile(v,10):.3f} · p90 {np.percentile(v,90):.3f} · testa 3D {js['naso3d'][i]:.3f} (frazione di occhi→bocca)")
    if '--stampa' in sys.argv:
        for n in ('858', '84', '129', '773', '12', '15'): print(n, out.get(n))
main()
