#!/usr/bin/env python3
"""[giro 466 · PO-700] TESTE NOSTRE dalla mesh base MakeHuman (CC0) — prototipo dietro window.__CPM_TESTE466.

Costruisce, OFFLINE, i file di assets/teste466/:
  testa466.glb       testa+collo (mesh base MakeHuman hm08, maschio giovane caucasico) gia' nello spazio di posa del corpo
                     CGTrader (metri, stesse ossa), con i PESI copiati dalla testa CGTrader (Mesh.011, sola lettura, nessun vertice
                     copiato) e i MORPH (forma del viso, eta', origine) presi dai target CC0; + occhi e sopracciglia.
  capelli-<taglio>.glb  capigliatura MakeHuman (CC0) adattata alla testa con il suo .mhclo, stessi morph della testa.
  barba-<tipo>.glb      barba/baffi (asset CC0 del pacchetto «bodyparts05» MakeHuman), adattati allo stesso modo.
  pelle-<tono>.jpg / capelli-<taglio>.png / barba-<tipo>.png  trame ritagliate sulla sola testa (capelli e barba in grigio:
                     il colore lo dà la figurina a runtime).
Sorgenti (CC0, vedi docs/sviluppo/LICENZE-teste-466.md e assets/teste466/LICENZE.json): mesh base dal repository ufficiale MakeHuman, target dall'estensione MPFB 2.0.18,
capelli/occhi/sopracciglia/pelli da «makehuman_system_assets_cc0.zip», barbe da «bodyparts05_cc0.zip».
Uso: python3 tools/teste-466.py <cartella con data/ hair/ clothes/ eyes/ eyebrows/ skins/ estratti>
"""
import sys, os, json, gzip, struct, math
import numpy as np
from PIL import Image, ImageFilter

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'teste466')
os.makedirs(OUT, exist_ok=True)
CG = os.path.join(os.path.dirname(__file__), '..', 'assets', 'cgtrader-review-lod1-kit-adapter.glb')

# ---------------------------------------------------------------- lettura OBJ
def leggi_obj(path):
    V, VT, F, G = [], [], [], []
    cur = None
    for l in open(path, encoding='utf8', errors='ignore'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt '): VT.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('g '): cur = l.split()[1] if len(l.split()) > 1 else None
        elif l.startswith('f '):
            t = [x.split('/') for x in l.split()[1:]]
            F.append(([int(a[0]) - 1 for a in t], [int(a[1]) - 1 if len(a) > 1 and a[1] else -1 for a in t])); G.append(cur)
    return np.array(V, np.float64), np.array(VT, np.float64), F, G

def target(nome):
    p = os.path.join(SRC, 'data', 'targets', nome + '.target.gz')
    D = {}
    for l in gzip.open(p, 'rt'):
        if l.startswith('#') or not l.strip(): continue
        a = l.split(); D[int(a[0])] = [float(a[1]), float(a[2]), float(a[3])]
    return D

def applica(V, D, w):
    if not D or not w: return V
    idx = np.fromiter(D.keys(), int); d = np.array(list(D.values()))
    V = V.copy(); V[idx] += w * d; return V

def delta(nV, D):
    d = np.zeros((nV, 3))
    if D:
        idx = np.fromiter(D.keys(), int); d[idx] = np.array(list(D.values()))
    return d

BV, BVT, BF, BG = leggi_obj(os.path.join(SRC, 'data', '3dobjs', 'base.obj'))
NV = len(BV)
# maschio giovane, caucasico (0.6), con un po' delle altre due origini: la forma media. Muscoli un filo sopra la media (calciatori).
RACE = {'caucasian': 1.0}
male = BV.copy()
for r, w in RACE.items(): male = applica(male, target('macrodetails/%s-male-young' % r), w)
male = applica(male, target('macrodetails/universal-male-young-maxmuscle-averageweight'), 0.35)

# ---------------------------------------------------------------- morph (forma del viso, eta', origine): delta sulla mesh intera
MORPH = {
  'eta': [('macrodetails/caucasian-male-old', 1.0), ('macrodetails/caucasian-male-young', -1.0)],
  'africano': [('macrodetails/african-male-young', 1.0), ('macrodetails/caucasian-male-young', -1.0)],
  'asiatico': [('macrodetails/asian-male-young', 1.0), ('macrodetails/caucasian-male-young', -1.0)],
  'ovale': [('head/head-oval', 1.0)], 'tondo': [('head/head-round', 1.0)], 'quadro': [('head/head-square', 1.0)],
  'rettangolo': [('head/head-rectangular', 1.0)], 'triangolo': [('head/head-triangular', 1.0)],
  'grasso': [('head/head-fat-incr', 1.0)], 'magro': [('head/head-fat-decr', 1.0)],
  'mento': [('chin/chin-prominent-incr', 1.0)], 'mascella': [('chin/chin-width-incr', 1.0)],
  'naso_largo': [('nose/nose-scale-horiz-incr', 1.0)], 'naso_lungo': [('nose/nose-scale-vert-incr', 1.0)],
  'zigomi': [('cheek/l-cheek-bones-incr', 1.0), ('cheek/r-cheek-bones-incr', 1.0)],
}
MD = {}
for k, parts in MORPH.items():
    d = np.zeros((NV, 3))
    for n, w in parts: d += w * delta(NV, target(n))
    MD[k] = d

# ---------------------------------------------------------------- testa CGTrader (sola lettura: posizioni e pesi per allineare)
def leggi_glb(path):
    b = open(path, 'rb').read(); l = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + l]); b0 = 20 + l + 8
    def acc(i):
        a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]
        n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
        dt = {5126: np.float32, 5123: np.uint16, 5121: np.uint8, 5125: np.uint32}[a['componentType']]
        arr = np.frombuffer(b, dtype=dt, count=a['count'] * n, offset=b0 + bv.get('byteOffset', 0) + a.get('byteOffset', 0))
        return arr.reshape(-1, n) if n > 1 else arr
    return j, acc
J, acc = leggi_glb(CG)
sk = J['skins'][0]; JN = [J['nodes'][k]['name'] for k in sk['joints']]
IBM = acc(sk['inverseBindMatrices']).reshape(-1, 4, 4)
def osso(n): return np.linalg.inv(IBM[JN.index(n)].T)[:3, 3]
hm = [m for m in J['meshes'] if m['name'] == 'Mesh.011'][0]['primitives'][0]
CP = acc(hm['attributes']['POSITION']).astype(np.float64); CJ = acc(hm['attributes']['JOINTS_0']); CW = acc(hm['attributes']['WEIGHTS_0']).astype(np.float64)
if CW.dtype != np.float64: CW = CW.astype(np.float64)
h_cg, n_cg = osso('head'), osso('neck_01')
top_cg = CP[:, 1].max()
sopra = CP[CP[:, 1] > h_cg[1]]
# ---------------------------------------------------------------- allineamento MakeHuman -> CGTrader
def centro_gruppo(nome):
    s = set()
    for (vi, _), g in zip(BF, BG):
        if g == nome: s.update(vi)
    return male[list(s)].mean(0)
h_mh = centro_gruppo('joint-head')
corpo = set()
for (vi, _), g in zip(BF, BG):
    if g == 'body': corpo.update(vi)
corpo = np.array(sorted(corpo))
top_mh = male[corpo, 1].max()
S = (top_cg - h_cg[1]) / (top_mh - h_mh[1])          # stessa altezza della calotta sopra l'osso della testa
sopra_mh = male[corpo][male[corpo, 1] > h_mh[1]]
off = np.array([h_cg[0] - S * h_mh[0], h_cg[1] - S * h_mh[1], 0.0])
off[2] = 0.5 * (sopra[:, 2].max() + sopra[:, 2].min()) - S * 0.5 * (sopra_mh[:, 2].max() + sopra_mh[:, 2].min())
def a_cg(P): return P * S + off
print('scala %.4f  offset %s' % (S, off.round(4)))

# ---------------------------------------------------------------- selezione della testa (+ collo fino sotto il colletto)
TAGLIO_Y = (centro_gruppo('joint-neck')[1] - 0.95 * (h_mh[1] - centro_gruppo('joint-neck')[1]))
fsel = [i for i, ((vi, ti), g) in enumerate(zip(BF, BG)) if g == 'body' and all(male[v, 1] > TAGLIO_Y for v in vi)]
vsel = sorted({v for i in fsel for v in BF[i][0]})
print('facce testa', len(fsel), 'vertici', len(vsel))

def pesi_da_cg(P):
    """per ogni punto (spazio CGTrader) i pesi del vertice CGTrader piu' vicino; i vertici della faccia restano sulla testa"""
    out_j = np.zeros((len(P), 4), np.uint8); out_w = np.zeros((len(P), 4), np.float32)
    for i, p in enumerate(P):
        d = ((CP - p) ** 2).sum(1); k = np.argsort(d)[:4]; wk = 1.0 / (np.sqrt(d[k]) + 1e-4)
        acc_w = {}
        for kk, ww in zip(k, wk):
            for jj, w2 in zip(CJ[kk], CW[kk]):
                if w2 > 0: acc_w[int(jj)] = acc_w.get(int(jj), 0) + ww * w2
        best = sorted(acc_w.items(), key=lambda x: -x[1])[:4]; tot = sum(w for _, w in best)
        for q, (jj, w) in enumerate(best): out_j[i, q] = jj; out_w[i, q] = w / tot
    return out_j, out_w

def normali(P, T):
    N = np.zeros_like(P)
    a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]
    n = np.cross(b - a, c - a)
    for q in range(3): np.add.at(N, T[:, q], n)
    N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12
    return N

# ---------------------------------------------------------------- scrittura GLB (mesh senza skin: i pesi viaggiano come JOINTS_0/WEIGHTS_0)
class GLB:
    def __init__(s): s.bin = bytearray(); s.j = {'asset': {'version': '2.0', 'generator': 'tools/teste-466.py (CC0 MakeHuman)'}, 'scene': 0, 'scenes': [{'nodes': []}], 'nodes': [], 'meshes': [], 'accessors': [], 'bufferViews': []}
    def _acc(s, arr, comp, typ, target=None, minmax=False):
        arr = np.ascontiguousarray(arr)
        while len(s.bin) % 4: s.bin.append(0)
        bv = {'buffer': 0, 'byteOffset': len(s.bin), 'byteLength': arr.nbytes}
        if target: bv['target'] = target
        s.bin += arr.tobytes(); s.j['bufferViews'].append(bv)
        a = {'bufferView': len(s.j['bufferViews']) - 1, 'componentType': comp, 'count': len(arr), 'type': typ}
        if minmax: a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
        s.j['accessors'].append(a); return len(s.j['accessors']) - 1
    def mesh(s, nome, P, N, UV, T, JJ, WW, morph):
        at = {'POSITION': s._acc(P.astype(np.float32), 5126, 'VEC3', 34962, True), 'NORMAL': s._acc(N.astype(np.float32), 5126, 'VEC3', 34962),
              'TEXCOORD_0': s._acc(np.stack([UV[:, 0], 1.0 - UV[:, 1]], 1).astype(np.float32), 5126, 'VEC2', 34962),  # OBJ (v in su) -> glTF (v in giu')
 'JOINTS_0': s._acc(JJ.astype(np.uint8), 5121, 'VEC4', 34962),
              'WEIGHTS_0': s._acc(WW.astype(np.float32), 5126, 'VEC4', 34962)}
        ix = s._acc(T.astype(np.uint32).reshape(-1), 5125, 'SCALAR', 34963)
        prim = {'attributes': at, 'indices': ix, 'mode': 4}
        if morph:
            prim['targets'] = [{'POSITION': s._acc(d.astype(np.float32), 5126, 'VEC3', None, True)} for d in morph.values()]
        s.j['meshes'].append({'name': nome, 'primitives': [prim], 'extras': {'targetNames': list(morph.keys())} if morph else {}})
        s.j['nodes'].append({'name': nome, 'mesh': len(s.j['meshes']) - 1}); s.j['scenes'][0]['nodes'].append(len(s.j['nodes']) - 1)
    def scrivi(s, path):
        while len(s.bin) % 4: s.bin.append(0)
        s.j['buffers'] = [{'byteLength': len(s.bin)}]
        js = json.dumps(s.j, separators=(',', ':')).encode()
        while len(js) % 4: js += b' '
        out = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(s.bin)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(s.bin), 0x004E4942) + bytes(s.bin)
        open(path, 'wb').write(out); return len(out)

def triangola(facce):
    T = []
    for f in facce:
        for q in range(1, len(f) - 1): T.append([f[0], f[q], f[q + 1]])
    return np.array(T, np.int64)

def solo_testa(d):  # i morph del corpo (eta', origine) toccano tutto: si tiene solo la parte della testa/collo
    return d

# ---------------------------------------------------------------- testa: vertici per coppia (vertice, uv) per avere uv uniche
def costruisci_testa():
    chiavi = {}; P, UV, T = [], [], []
    for i in fsel:
        vi, ti = BF[i]; f = []
        for v, t in zip(vi, ti):
            k = (v, t)
            if k not in chiavi: chiavi[k] = len(P); P.append(v); UV.append(BVT[t])
            f.append(chiavi[k])
        T.append(f)
    src = np.array(P); UV = np.array(UV); T = triangola(T)
    Pm = a_cg(male[src])
    # ritaglio UV della testa (trama della pelle a 1024 sulla sola testa)
    u0, v0 = UV.min(0); u1, v1 = UV.max(0)
    return src, Pm, UV, T, (u0, v0, u1, v1)

src, Pm, UV, T, box = costruisci_testa()
# isole UV della testa (viso a destra dell'atlante, collo e petto nell'isola del busto): si impacchettano in un atlante 1024 solo-testa
par = list(range(len(UV)))
def radice(a):
    while par[a] != a: par[a] = par[par[a]]; a = par[a]
    return a
for t in T:
    for q in (1, 2):
        ra, rb = radice(t[0]), radice(t[q])
        if ra != rb: par[ra] = rb
isola = np.array([radice(i) for i in range(len(UV))]); ISOLE = []
for r in sorted(set(isola), key=lambda r: -(isola == r).sum()):
    m = isola == r; a = UV[m].min(0) - 0.004; b = UV[m].max(0) + 0.004; ISOLE.append((m, a, b))
# scaffali: scala comune che fa stare tutte le isole in 1x1
def impacchetta(sc):
    x = y = h = 0.0; pos = []
    for m, a, b in ISOLE:
        w, hh = (b - a) * sc
        if w > 1: return None
        if x + w > 1: x = 0; y += h; h = 0
        pos.append((x, y)); x += w; h = max(h, hh)
    return pos if y + h <= 1 else None
sc = 4.0
while impacchetta(sc) is None: sc *= 0.97
POS = impacchetta(sc)
UVc = np.zeros_like(UV)
for (m, a, b), (x, y) in zip(ISOLE, POS): UVc[m] = (UV[m] - a) * sc + [x, y]
print('isole UV', len(ISOLE), 'scala atlante %.2f' % sc)
JJ, WW = pesi_da_cg(Pm)
morph_testa = {k: d[src] * S for k, d in MD.items()}
# il collo sotto il mento non deve cambiare con l'eta'/origine (si attacca al corpo): attenuazione sotto l'osso del collo
yy = Pm[:, 1]; att = np.clip((yy - (n_cg[1] - 0.02)) / 0.05, 0, 1)[:, None]
morph_testa = {k: d * att for k, d in morph_testa.items()}
g = GLB()
g.mesh('testa466', Pm, normali(Pm, T), UVc, T, JJ, WW, morph_testa)

# occhi (low-poly) e sopracciglia: adattati con il loro mhclo
def leggi_mhclo(path):
    righe = open(path, encoding='utf8', errors='ignore').read().splitlines(); scale = {}; ref = []; obj = None; in_v = False; dele = []
    for l in righe:
        a = l.split()
        if not a or a[0].startswith('#'): continue
        if a[0] == 'obj_file': obj = a[1]
        elif a[0] in ('x_scale', 'y_scale', 'z_scale'): scale[a[0][0]] = (int(a[1]), int(a[2]), float(a[3]))
        elif a[0] == 'verts': in_v = True; continue
        elif a[0] in ('weights', 'delete_verts'): in_v = False
        if a[0] in ('material', 'name', 'uuid', 'tag', 'z_depth', 'basemesh'): continue
        if in_v and a[0] not in ('verts',):
            try:
                if len(a) == 9: ref.append(([int(x) for x in a[:3]], [float(x) for x in a[3:6]], [float(x) for x in a[6:9]]))
                elif len(a) == 1: ref.append(([int(a[0])] * 3, [1.0, 0, 0], [0, 0, 0]))
            except ValueError: in_v = False
    return os.path.join(os.path.dirname(path), obj), ref, scale

def adatta(mhclo, base, k_off=1.0):
    objp, ref, sc = leggi_mhclo(mhclo)
    V, VT, F, _ = leggi_obj(objp)
    s = np.ones(3)
    for q, ax in enumerate('xyz'):
        if ax in sc: a, b, den = sc[ax]; s[q] = abs(base[a, q] - base[b, q]) / den
    I = np.array([r[0] for r in ref]); W = np.array([r[1] for r in ref]); O = np.array([r[2] for r in ref])
    P = (base[I] * W[:, :, None]).sum(1) + O * s * k_off
    return P, I, W, VT, F

def mesh_proxy(nome, mhclo, chiusa=False, filtro=None, k_off=1.0):
    P, I, W, VT, F = adatta(mhclo, male, k_off)
    if filtro is not None:
        keep = filtro(a_cg(P)); F = [f for f in F if all(keep[v] for v in f[0])]
    chiavi = {}; Q, U, TT = [], [], []
    for vi, ti in F:
        f = []
        for v, t in zip(vi, ti):
            k = (v, t)
            if k not in chiavi: chiavi[k] = len(Q); Q.append(v); U.append(VT[t] if t >= 0 and len(VT) else [0, 0])
            f.append(chiavi[k])
        TT.append(f)
    Q = np.array(Q); U = np.array(U); TT = triangola(TT)
    Pc = a_cg(P[Q])
    mo = {k: (d[I[Q]] * W[Q][:, :, None]).sum(1) * S for k, d in MD.items()}
    yy = Pc[:, 1]; att = np.clip((yy - (n_cg[1] - 0.02)) / 0.05, 0, 1)[:, None]
    mo = {k: v * att for k, v in mo.items()}
    jj, ww = pesi_da_cg(Pc)
    return Pc, normali(Pc, TT), U, TT, jj, ww, mo

for nome, path in [('occhi466', 'eyes/low-poly/low-poly.mhclo'), ('sopracciglia466', 'eyebrows/eyebrow001/eyebrow001.mhclo')]:  # ciglia provate e tolte: raggiere scure nel primo piano (rapporto 466)
    r = mesh_proxy(nome, os.path.join(SRC, path)); g.mesh(nome, *r)
n = g.scrivi(os.path.join(OUT, 'testa466.glb')); print('testa466.glb', n)

# ---------------------------------------------------------------- capelli e barbe
def stempia(P):
    """stempiato: via le ciocche sopra le tempie e sulla fronte (angolo dal centro della testa, davanti), resta la corona"""
    c = h_cg + np.array([0, 0.03, 0]); d = P - c
    az = np.degrees(np.arctan2(d[:, 0], d[:, 2])); el = np.degrees(np.arctan2(d[:, 1], np.hypot(d[:, 0], d[:, 2])))
    davanti = np.abs(az) < 70
    soglia = 48 + 10 * np.cos(np.radians(az * 2.2))   # piu' alta alle tempie (la «M») che al centro
    return ~(davanti & (el < soglia) & (d[:, 2] > -0.01))

def solo_baffi(P):
    c = h_cg; d = P - c
    return (d[:, 1] > -0.072) & (d[:, 2] > 0.05)

def corta(P):  # barba folta accorciata sotto il mento (calciatore, non vichingo)
    return P[:, 1] > h_cg[1] - 0.145

PROXY = {   # solo i tagli con VOLUME; rasati, stempiati e tutte le barbe sono DIPINTI sulla nostra pelle (maschere piu' sotto)
  'capelli-corti': ('hair/short02/short02.mhclo', None, 'hair/short02/short02_diffuse.png'),
  'capelli-ricci': ('hair/afro01/afro01.mhclo', None, 'hair/afro01/afro_diffuse.png', 0.45),  # afro accorciato: lo scostamento dal cranio al 45%
  'capelli-lunghi': ('hair/ponytail01/ponytail01.mhclo', None, 'hair/ponytail01/ponytail01_diffuse.png'),
}
peso = {}
for nome, (mh, filtro, tex, *ko) in PROXY.items():
    r = mesh_proxy(nome, os.path.join(SRC, mh), filtro=filtro, k_off=ko[0] if ko else 1.0)
    gg = GLB(); gg.mesh(nome, *r); n = gg.scrivi(os.path.join(OUT, nome + '.glb')); peso[nome] = (n, len(r[3]))
    im = Image.open(os.path.join(SRC, tex)).convert('RGBA')
    L = im.convert('L'); A = im.getchannel('A')
    # grigio chiaro con il contrasto dei fili: il colore viene dalla figurina (material.color)
    arr = np.asarray(L, np.float32); m = arr[np.asarray(A) > 40].mean() if (np.asarray(A) > 40).any() else arr.mean()
    arr = np.clip(arr / max(m, 1) * 0.72 * 255, 0, 255).astype(np.uint8)
    out = Image.merge('RGBA', [Image.fromarray(arr)] * 3 + [A]).resize((512, 512), Image.LANCZOS)
    out.save(os.path.join(OUT, nome + '.png'), optimize=True)
    print(nome, n, 'byte', len(r[3]), 'triangoli')

# ---------------------------------------------------------------- pelli: ritaglio della sola testa
for tono, f in [('chiara', 'skins/young_caucasian_male/young_lightskinned_male_diffuse.png'), ('scura', 'skins/young_african_male/young_darkskinned_male_diffuse.png'), ('olivastra', 'skins/young_asian_male/young_lightskinned_male_diffuse3.png')]:
    p = os.path.join(SRC, f)
    if not os.path.exists(p):
        import glob; p = glob.glob(os.path.join(SRC, os.path.dirname(f), '*.png'))[0]
    im = Image.open(p).convert('RGB'); Wd, Hd = im.size; N = 1024
    crop = Image.new('RGB', (N, N), tuple(int(c) for c in np.asarray(im).reshape(-1, 3).mean(0)))
    for (m, a, b), (x, y) in zip(ISOLE, POS):
        reg = im.crop((int(a[0] * Wd), int((1 - b[1]) * Hd), int(b[0] * Wd), int((1 - a[1]) * Hd)))
        w, hh = int(round((b[0] - a[0]) * sc * N)), int(round((b[1] - a[1]) * sc * N))
        crop.paste(reg.resize((max(w, 1), max(hh, 1)), Image.LANCZOS), (int(x * N), N - int(y * N) - hh))
    crop.save(os.path.join(OUT, 'pelle-%s.jpg' % tono), quality=86)
    print('pelle', tono, crop.size, os.path.getsize(os.path.join(OUT, 'pelle-%s.jpg' % tono)))
json.dump({'scala': S, 'offset': off.tolist(), 'morph': list(MD.keys()), 'peso': peso}, open(os.path.join(OUT, 'teste466.json'), 'w'), indent=1)
# occhi e sopracciglia: trame piccole
Image.open(os.path.join(SRC, 'eyes/materials/brown_eye.png')).convert('RGB').resize((256, 256), Image.LANCZOS).save(os.path.join(OUT, 'occhi466.jpg'), quality=88)
Image.open(os.path.join(SRC, 'eyebrows/eyebrow001/eyebrow001.png')).convert('RGBA').resize((256, 256), Image.LANCZOS).save(os.path.join(OUT, 'sopracciglia466.png'), optimize=True)
# colore medio della pelle (mediana dei pixel di pelle, senza fondo e senza le isole rosse di bocca/interno): serve a tingere dalla figurina
J = json.load(open(os.path.join(OUT, 'teste466.json'))); J['pelle_media'] = {}
for t in ['chiara', 'scura', 'olivastra']:
    a = np.asarray(Image.open(os.path.join(OUT, 'pelle-%s.jpg' % t)), np.float32).reshape(-1, 3); bg = a[1024 * 500 + 900]
    m = a[(np.abs(a - bg).sum(1) > 6) & ((a[:, 0] - a[:, 1]) < 70) & (a.sum(1) > 40)]
    J['pelle_media'][t] = [round(float(x)) for x in np.median(m, 0)]
json.dump(J, open(os.path.join(OUT, 'teste466.json'), 'w'), indent=1)

# ================================================================ MASCHERE dipinte sulla NOSTRA pelle (capelli rasati/stempiati, barbe)
# Con la testa CGTrader dipingere la sua trama era vietato: qui la trama e' nostra (CC0). Ogni texel dell'atlante della testa si riporta
# al suo punto 3D (rasterizzazione dei triangoli in UV) e le zone si definiscono sulla testa: attaccatura per azimut, barba sotto la linea
# degli zigomi, labbra escluse. Due PNG RGBA a 512: maschere466a = (capelli, stempiato, rasato, barba piena) ·
# maschere466b = (barba corta, pizzetto, baffi, sopracciglio-ombra). Piu' una trama di «fili» (rumore nostro, seme fisso).
N = 512
Pmh = male[src]                                   # punti della testa nello spazio MakeHuman (dm)
UVg = np.stack([UVc[:, 0], 1.0 - UVc[:, 1]], 1)   # come nel GLB
def rasterizza():
    pos = np.zeros((N, N, 3)); ok = np.zeros((N, N), bool)
    for t in T:
        a, b, c = UVg[t] * N; pa, pb, pc = Pmh[t]
        x0, x1 = int(max(0, np.floor(min(a[0], b[0], c[0])))), int(min(N - 1, np.ceil(max(a[0], b[0], c[0]))))
        y0, y1 = int(max(0, np.floor(min(a[1], b[1], c[1])))), int(min(N - 1, np.ceil(max(a[1], b[1], c[1]))))
        if x1 < x0 or y1 < y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(d) < 1e-12: continue
        l1 = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / d
        l2 = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / d
        l3 = 1 - l1 - l2; m = (l1 >= -0.02) & (l2 >= -0.02) & (l3 >= -0.02)
        if not m.any(): continue
        P = l1[..., None] * pa + l2[..., None] * pb + l3[..., None] * pc
        ys, xs = Y[m].astype(int), X[m].astype(int); pos[ys, xs] = P[m]; ok[ys, xs] = True
    return pos, ok
POS3, OK3 = rasterizza()
# punti di riferimento sulla testa MakeHuman (dm): centro del cranio, bocca, occhi
def gm(nome): return male[sorted({v for (vi, _), g in zip(BF, BG) if g == nome for v in vi})].mean(0)
_m, _e = gm('helper-upper-teeth'), gm('helper-l-eye'); _k = (_e[1] - _m[1]) / (7.284 - 6.74)
# riporta i punti della testa maschile alle quote della mesh base (dove sono scritte le soglie): bocca allineata, scala occhi-bocca
POS3 = np.where(OK3[..., None], (POS3 - _m) / _k + np.array([0.0, 6.74, 1.247]), 0)
C0 = np.array([0.0, 7.05, 0.30])
d = POS3 - C0; az = np.degrees(np.arctan2(d[..., 0], d[..., 2])); A = np.abs(az); Y = POS3[..., 1]; X = POS3[..., 0]; Z = POS3[..., 2]
def ss(e0, e1, x): t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)
def interp(Aa, pts): return np.interp(Aa, [p[0] for p in pts], [p[1] for p in pts])
orecchio = (np.abs(X) > 0.70) & (Y > 6.85) & (Y < 7.45) & (Z < 0.45) & (Z > -0.30)   # solo il padiglione (sporge oltre 0,70)
# attaccatura normale: fronte 7,93 · tempia 7,80 · sopra l'orecchio 7,40 · basetta davanti all'orecchio 7,02 · dietro 6,38 (nuca)
H_norm = interp(A, [(0, 7.98), (28, 7.95), (48, 7.82), (66, 7.55), (78, 7.05), (92, 7.40), (120, 7.20), (150, 6.55), (180, 6.38)])
H_stem = interp(A, [(0, 7.99), (12, 8.01), (30, 8.11), (46, 8.06), (62, 7.70), (78, 7.10), (92, 7.40), (120, 7.20), (150, 6.55), (180, 6.38)])   # «M» leggera: tempie +0,14 sopra il centro (figurine stempiate, giro 461)
capelli = ss(H_norm - 0.02, H_norm + 0.10, Y) * ~orecchio
stemp = ss(H_stem - 0.03, H_stem + 0.14, Y) * ~orecchio
rasato = ss(H_norm - 0.03, H_norm + 0.06, Y) * ~orecchio
# barba: sotto la linea zigomo/basetta, davanti al collo; labbra escluse
bocca = ((X / 0.31) ** 2 + ((Y - 6.70) / 0.10) ** 2) < 1.0   # labbra (misurate sul profilo: naso 6,95 · bocca 6,60-6,80 · mento 6,10)
L_alta = interp(A, [(0, 6.80), (25, 6.80), (40, 6.83), (60, 6.90), (75, 7.00), (82, 7.02), (95, 6.5)])
fronte = (Z > -0.10) & (A < 92) & ((Y > 6.25) | (Z > 0.55))   # sul collo solo sotto il mento
sotto_mento = ss(5.98, 6.12, Y) * (1 - ss(0.25, 0.55, -Z + 0.35))  # sotto il mento fino all'inizio del collo
piena = (ss(L_alta + 0.03, L_alta - 0.06, Y) * fronte * ss(5.95, 6.10, Y)) * ~bocca
corta = piena * ss(5.95, 6.15, Y) * (0.55 + 0.45 * ss(6.4, 6.6, Y))
baffi = ss(0.36, 0.26, np.abs(X)) * ss(6.79, 6.83, Y) * ss(6.93, 6.88, Y) * (Z > 1.2)
pizz = (ss(0.30, 0.20, np.abs(X)) * ss(6.08, 6.18, Y) * ss(6.62, 6.56, Y) * (Z > 1.0)) * ~bocca
pizz = np.maximum(pizz, baffi)
piena = np.maximum(piena, baffi); corta = np.maximum(corta, baffi * 0.9)
def png(ch, nome):
    a = np.stack([np.clip(c * OK3, 0, 1) for c in ch], -1)
    # dilatazione fuori dalle isole UV (12 passi): il filtro bilineare e la sfocatura non tirano dentro il «vuoto» (era la riga sulla nuca)
    ok = OK3.copy()
    for _ in range(12):
        sh = [(np.roll(a, k, ax), np.roll(ok, k, ax)) for ax in (0, 1) for k in (1, -1)]
        som = sum(x * o[..., None] for x, o in sh); n = sum(o.astype(float) for _, o in sh)
        nuovo = (~ok) & (n > 0); a[nuovo] = (som[nuovo] / n[nuovo][:, None]); ok = ok | nuovo
    im = Image.fromarray((a * 255).astype(np.uint8), 'RGB').filter(ImageFilter.GaussianBlur(2.6))  # SOLO RGB: un canale alfa a 0 azzera l'RGB nel browser
    im.save(os.path.join(OUT, nome), optimize=True); return os.path.getsize(os.path.join(OUT, nome))
for f in ('maschere466a.png', 'maschere466b.png'):
    if os.path.exists(os.path.join(OUT, f)): os.remove(os.path.join(OUT, f))
print('maschere466-capelli', png([capelli, stemp, rasato], 'maschere466-capelli.png'))
print('maschere466-barba', png([piena, corta, pizz], 'maschere466-barba.png'))
print('maschere466-baffi', png([baffi, np.zeros_like(Y), np.zeros_like(Y)], 'maschere466-baffi.png'))
# fili: rumore nostro, allungato in verticale (seme fisso), piastrellabile
rng = np.random.default_rng(466); NF = 512
from PIL import ImageDraw
fi = Image.new('L', (NF, NF), 110); dr = ImageDraw.Draw(fi)
for _ in range(26000):   # tratti corti quasi verticali, luminosita' casuale: i «fili» (piastrellabile: si disegna anche spostato di NF)
    x, y = rng.random() * NF, rng.random() * NF; L = 4 + rng.random() * 10; an = np.radians(90 + rng.normal(0, 14)); v = int(40 + rng.random() * 200)
    for ox in (0, -NF, NF):
        for oy in (0, -NF, NF):
            dr.line([(x + ox, y + oy), (x + ox + L * np.cos(an), y + oy + L * np.sin(an))], fill=v, width=1)
fi.filter(ImageFilter.GaussianBlur(0.35)).save(os.path.join(OUT, 'fili466.png'), optimize=True)
print('fili466.png ok')
