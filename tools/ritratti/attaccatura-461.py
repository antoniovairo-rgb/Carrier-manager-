# [giro 461 · PO-696] QUOTA DELLA FRONTE MISURATA SULLA FIGURINA (stempiati). Stesso procedimento della sonda tests/visual/misura-461.mjs:
# occhi = riga di massimo contrasto, bocca = riga piu' rossa (u = occhi-bocca), pelle della fronte = mediana sopra il naso;
# sopracciglia = riga piu' scura fra 0,45 e 0,18 u sopra gli occhi sopra ciascun occhio; sagoma del cranio sopra sopracciglia + 0,3 u →
# cerchio ai minimi quadrati (xc, yc, Rc); per ogni colonna x = xc + s * Rc (s = -0,85..0,85, passo 0,05) si sale da 0,30 u sopra le
# sopracciglia: capelli = piu' vicino a hc che alla pelle, a piu' di 8 CIE76 dalla pelle e 25 L* piu' scuro; cinque di fila; il fondale chiude.
# Quota f = (sopracciglia - attaccatura) / (sopracciglia - sommita' della colonna). Il gioco la riporta sulla SUA testa (src/12, _fronte461):
# cosi' il cranio piu' alto della testa CGTrader non abbassa la fronte (dubbio 3 del 454).
# Uscita: tools/ritratti/attaccatura-461.json {n: [35 interi, f x 100]} → indice.json campo hq (tools/ritratti/indice-volti.mjs).
# Figurine escluse (dichiarato): capelli non piu' scuri di 25 L* della pelle (biondi), meno di 25 colonne misurate o centro mancante.
import json, os
import numpy as np
from PIL import Image
from numpy.lib.stride_tricks import sliding_window_view as sw
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
M = json.load(open(os.path.join(REPO, 'assets/portraits/ai/manifest.json')))
HC = json.load(open(os.path.join(REPO, 'tools/ritratti/capelli-445.json')))
def lab(rgb):
    c = np.asarray(rgb, dtype=float) / 255.0; c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    X = (c[..., 0] * 0.4124 + c[..., 1] * 0.3576 + c[..., 2] * 0.1805) / 0.95047; Y = c[..., 0] * 0.2126 + c[..., 1] * 0.7152 + c[..., 2] * 0.0722; Z = (c[..., 0] * 0.0193 + c[..., 1] * 0.1192 + c[..., 2] * 0.9505) / 1.08883
    f = lambda t: np.where(t > 0.008856, np.cbrt(t), 7.787 * t + 16 / 116)
    return np.stack([116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))], -1)
def cerchio(P):
    P = np.asarray(P, float); x, y = P[:, 0], P[:, 1]; A = np.stack([x, y, np.ones_like(x)], 1); b = -(x * x + y * y)
    D, E, F = np.linalg.solve(A.T @ A, A.T @ b); xc, yc = -D / 2, -E / 2; return xc, yc, np.sqrt(xc * xc + yc * yc - F)
def misura(path, hc):
    im = np.asarray(Image.open(path).convert('RGB').resize((512, 512)), dtype=float)
    Lb = np.pad(im, ((1, 1), (1, 1), (0, 0)), mode='edge'); Lm = lab(sw(Lb, (3, 3), axis=(0, 1)).mean(axis=(-1, -2)))
    yO = max(range(170, 236), key=lambda y: Lm[y, 180:237, 0].std() + Lm[y, 276:333, 0].std())
    yB = max(range(288, 327), key=lambda y: Lm[y, 236:277, 1].mean()); u = yB - yO
    pel = Lm[int(round(yO - 0.5 * u)):int(round(yO - 0.38 * u)) + 1, int(round(256 - 0.12 * u)):int(round(256 + 0.12 * u)) + 1].reshape(-1, 3); pF = np.median(pel, 0)
    hcL = lab(np.array([int(hc[i:i + 2], 16) for i in (0, 2, 4)], float)) if hc else None
    if hcL is None or hcL[0] > pF[0] - 25: return None, 'capelli non piu\' scuri della pelle'
    V = Lm; fondo = (V[..., 0] > 90) & (np.hypot(V[..., 1], V[..., 2]) < 8); dp = np.linalg.norm(V - pF, axis=-1); dh = np.linalg.norm(V - hcL, axis=-1)
    cap = (~fondo) & (dh < dp) & (dp > 8) & (V[..., 0] < pF[0] - 25)
    cl = lambda x, y: 'fondo' if not (0 <= x < 512 and 0 <= y < 512) or fondo[y, x] else ('capelli' if cap[y, x] else 'pelle')
    best, yS = 1e9, None
    for y in range(int(round(yO - 0.45 * u)), int(round(yO - 0.18 * u)) + 1):
        xs = list(range(int(round(256 - 0.55 * u)), int(round(256 - 0.15 * u)) + 1)) + list(range(int(round(256 + 0.15 * u)), int(round(256 + 0.55 * u)) + 1))
        t = V[y, xs, 0].mean()
        if t < best: best, yS = t, y
    nf = ~fondo; P = []
    for y in range(0, int(yS - 0.3 * u) + 1):
        row = nf[y]; x0 = next((x for x in range(2, 510) if row[x] and row[x + 1] and row[x + 2]), None); x1 = next((x for x in range(509, 1, -1) if row[x] and row[x - 1] and row[x - 2]), None)
        if x0 is not None and x1 is not None and x1 - x0 > 0.2 * u: P += [(x0, y), (x1, y)]
    if len(P) < 20: return None, 'sagoma'
    xc, yc, R = cerchio(P); fr = []
    for i in range(35):
        s = -0.85 + 0.05 * i; x = int(round(xc + s * R))
        yt = next((y for y in range(0, yS) if 0 <= x < 512 and nf[y, x] and nf[y + 1, x] and nf[y + 2, x]), None)
        run, yy = 0, None
        for y in range(int(round(yS - 0.30 * u)), -1, -1):
            c = cl(x, y)
            if c == 'capelli':
                run += 1
                if run >= 5: yy = y + 4; break
            elif c == 'fondo': yy = y; break
            else: run = 0
        fr.append((yS - yy) / (yS - yt) if (yy is not None and yt is not None and yS - yt > 0) else None)
    if sum(f is not None for f in fr) < 25 or any(fr[i] is None for i in (16, 17, 18)): return None, 'colonne'
    return fr, None
out, scarti = {}, {}
for x in M:
    if x['categoria'] != 'giocatore' or 'stempiati' not in str(x.get('capelli', '')): continue
    n = int(''.join(c for c in x['id'] if c.isdigit())); fr, perche = misura(os.path.join(REPO, x['file']), HC.get(str(n)))
    if fr is None: scarti[perche] = scarti.get(perche, 0) + 1; continue
    # buchi riempiti dal vicino, poi mediana su 3 colonne (rumore della misura); la forma della «M» resta (ampiezza 0,1 Rc)
    for i in range(35):
        if fr[i] is None: fr[i] = next(fr[j] for j in sorted(range(35), key=lambda j: abs(j - i)) if fr[j] is not None)
    q = [float(np.median(fr[max(0, i - 1):i + 2])) for i in range(35)]
    out[n] = [int(round(v * 100)) for v in q]
json.dump(out, open(os.path.join(REPO, 'tools/ritratti/attaccatura-461.json'), 'w'), separators=(',', ':'))
print(len(out), 'figurine stempiate con la quota della fronte; escluse:', scarti)
for k in (990, 822, 29, 37, 58):
    if k in out: print(k, out[k])
