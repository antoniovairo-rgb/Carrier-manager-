# [giro 454 · PO-693] FORMA DELL'ATTACCATURA MISURATA SULLA FIGURINA (stempiati e lunghi raccolti).
# Stessa misura della sonda tests/visual/misura-454.mjs (correzione 5): unita' u = distanza occhi-bocca, occhi = riga di massimo contrasto orizzontale (pupille), bocca = riga piu' rossa
# (labbra; la piu' scura prendeva i baffi) nelle loro bande del ritratto 512x512; colonne X = -0,8..0,8 u (passo 0,1) dal centro; si sale da 0,40 u sopra gli occhi; un punto e'
# «capelli» se e' piu' vicino al colore dei capelli (hc, capelli-445.json) che alla pelle della fronte E a piu' di 8 CIE76 dalla pelle;
# cinque punti di fila; ai lati un valore sotto 0,6 u che salta di piu' di 0,3 u dal vicino interno prende il vicino; il fondale (sommita' calva) chiude la colonna. Profilo filtrato (mediana su 3 colonne), in centesimi di u.
# Uscita: tools/ritratti/attaccatura-454.json {n: [17 interi]} → indice.json campo ha (tools/ritratti/indice-volti.mjs).
import json, os
import numpy as np
from PIL import Image
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
M = json.load(open(os.path.join(REPO, 'assets/portraits/ai/manifest.json')))
HC = json.load(open(os.path.join(REPO, 'tools/ritratti/capelli-445.json')))
def lab(rgb):
    c = np.asarray(rgb, dtype=float) / 255.0; c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    X = (c[..., 0] * 0.4124 + c[..., 1] * 0.3576 + c[..., 2] * 0.1805) / 0.95047; Y = c[..., 0] * 0.2126 + c[..., 1] * 0.7152 + c[..., 2] * 0.0722; Z = (c[..., 0] * 0.0193 + c[..., 1] * 0.1192 + c[..., 2] * 0.9505) / 1.08883
    f = lambda t: np.where(t > 0.008856, np.cbrt(t), 7.787 * t + 16 / 116)
    return np.stack([116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))], -1)
TAGLI = ('stempiati e corti', 'lunghi raccolti')
out = {}
for x in M:
    if x['categoria'] not in ('giocatore', 'staff') or not any(t in str(x.get('capelli', '')) for t in TAGLI): continue
    n = int(''.join(c for c in x['id'] if c.isdigit())); hc = HC.get(str(n))
    im = np.asarray(Image.open(os.path.join(REPO, x['file'])).convert('RGB').resize((512, 512)), dtype=float)
    k = np.ones((3, 3)) / 9; L = lab(im)
    from numpy.lib.stride_tricks import sliding_window_view as sw
    Lb = np.pad(L, ((1, 1), (1, 1), (0, 0)), mode='edge'); Lm = sw(Lb, (3, 3), axis=(0, 1)).mean(axis=(-1, -2))
    riga = lambda y0, y1, xs: min(range(y0, y1 + 1), key=lambda y: np.mean(np.concatenate([Lm[y, a:b + 1, 0] for a, b in xs])))
    yO = max(range(170, 236), key=lambda y: Lm[y, 180:237, 0].std() + Lm[y, 276:333, 0].std());  # occhi = riga di massimo CONTRASTO (bianco/iride): la piu' scura prendeva il sopracciglio (704: 172 invece di 198)
    yB = max(range(288, 327), key=lambda y: Lm[y, 236:277, 1].mean()); u = yB - yO  # bocca = riga piu' ROSSA (labbra): la piu' scura prendeva i baffi (990: 282 invece di 312)
    pel = Lm[int(round(yO - 0.5 * u)):int(round(yO - 0.38 * u)) + 1, int(round(256 - 0.12 * u)):int(round(256 + 0.12 * u)) + 1].reshape(-1, 3); pF = np.median(pel, 0)
    hcL = lab([int(hc[i:i + 2], 16) for i in (0, 2, 4)]) if hc else None
    def cl(xx, yy):
        xx, yy = int(round(xx)), int(round(yy))
        if not (0 <= xx < 512 and 0 <= yy < 512): return 'fondo'
        v = Lm[yy, xx]
        if v[0] > 90 and np.hypot(v[1], v[2]) < 8: return 'fondo'
        dp = np.linalg.norm(v - pF)
        if hcL is None: return 'capelli' if dp > 14 else 'pelle'
        return 'capelli' if (np.linalg.norm(v - hcL) < dp and dp > 8) else 'pelle'
    prof = []
    for X in np.arange(-0.8, 0.801, 0.1):
        run, h = 0, None
        for t in np.arange(0.40, 1.9, 0.01):
            c = cl(256 + X * u, yO - t * u)
            if c == 'capelli':
                run += 1
                if run >= 5: h = t - 0.04; break
            elif c == 'fondo': h = t; break
            else: run = 0
        prof.append(h if h is not None else 1.9)
    p = np.array(prof); c0 = len(p) // 2
    for i in list(range(c0 + 1, len(p))) + list(range(c0 - 1, -1, -1)):
        j = i - 1 if i > c0 else i + 1
        if p[i] < 0.6 and p[j] - p[i] > 0.3: p[i] = p[j]   # salto verso il basso ai lati: ombra della fronte o sopracciglio, non capelli
    q = p.copy()
    for i in range(1, len(p) - 1): q[i] = np.median(p[i - 1:i + 2])
    out[n] = [int(round(v * 100)) for v in q]
    if os.environ.get('CPM_PROVA') and n in (822, 990, 200, 29, 704, 162):
        from PIL import ImageDraw
        o = Image.fromarray(im.astype(np.uint8)); dr = ImageDraw.Draw(o)
        for i, X in enumerate(np.arange(-0.8, 0.801, 0.1)): xx, yy = 256 + X * u, yO - q[i] * u; dr.ellipse([xx - 4, yy - 4, xx + 4, yy + 4], fill=(255, 0, 255))
        dr.line([0, yO, 511, yO], fill=(0, 255, 0)); dr.line([0, yB, 511, yB], fill=(0, 255, 0)); o.save(os.path.join(os.environ['CPM_PROVA'], f'att454-{n}.png'))
json.dump(out, open(os.path.join(REPO, 'tools/ritratti/attaccatura-454.json'), 'w'), separators=(',', ':'))
print(len(out), 'figurine con la forma dell\'attaccatura')
