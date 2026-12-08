#!/usr/bin/env python3
"""[giro 470 · PO-700] LA TESTA RIPULITA — file DERIVATI dalla testa del pacchetto CGTrader «Soccer Player - Rigged Low-poly».
Licenza del pacchetto (verificata dal PO il 28/11/2026, foto in docs/collaudo-po/licenza-cgtrader-*.jpg): Royalty Free License (no AI):
modificare e combinare e' permesso, l'uso commerciale e' permesso; NON si rivende ne' si ripubblica il file, NON si usa per addestrare modelli.
Gli originali NON si toccano (si leggono soltanto): questo strumento scrive file nuovi in assets/teste470/.

Che cosa fa, per ciascuno dei tre livelli di dettaglio (lod0/lod1/lod2) della maglia della testa (Mesh.011):
  1. CRANIO LISCIO: i vertici del cuoio capelluto (trovati dalla differenza fra le trame «capelli neri» e «capelli biondi» del pacchetto)
     perdono il volume dei capelli scolpito: prendono il raggio di un cranio liscio, calcolato UNA volta sul lod0 (inviluppo basso del
     raggio + lisciatura sulla maglia, bordo fermo) e riusato uguale sui tre livelli.
  2. BOCCA E SOPRACCIGLIA NEUTRE: il rilievo dell'espressione accigliata si attenua (lisciatura locale), cosi' il volto della figurina
     non ha sotto un'altra espressione.
  3. CUCITURE: le normali dei vertici doppi (bordo delle isole UV: mezzeria di naso e fronte) si saldano.
  4. PESI: restano quelli del pacchetto (misurati lisci dal collo alla nuca), ripuliti e normalizzati.
  5. UV REIMPAGINATE: la testa (sopra il collo) passa da un ottavo a tre quarti della trama; la forma delle isole non cambia.
  6. COLORE DEI VERTICI: R = cuoio capelluto (0..1, sfumato al bordo) · G = orecchio · B = profondita' dentro il cuoio capelluto.
E una trama sola, assets/teste470/pelle.webp (1024x1024): la pelle della testa SENZA capelli dipinti, senza barba di fondo, coi due
lati dell'isola accordati sulla mezzeria. La zona dei capelli NON e' piu' quella del pacchetto (taglio sfumato alto): e' la linea
anatomica ATT_AZ/ATT_Y qui sotto, scritta anche in figurine.json perche' il gioco usi gli stessi numeri.

Uso:  python3 tools/teste-470.py            (rigenera tutto, deterministico)
      python3 tools/teste-470.py --controlla (rigenera in memoria e confronta coi file su disco: esce 1 se differiscono)
Dipendenze: numpy, Pillow (scipy se c'e'; senza, tools/scipy_lite776.py — giro 776). Cartella di uscita alternativa: CPM_FUORI_470.
"""
import io, json, os, struct, sys, hashlib
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scipy_lite776 import ndi, cKDTree, coo_matrix, csr_matrix, dijkstra, connected_components   # [giro 776] scipy se c'e', altrimenti il ripiego numpy

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FUORI = os.environ.get('CPM_FUORI_470') or os.path.join(BASE, 'assets', 'teste470')
SORG = {l: os.path.join(BASE, 'assets', 'cgtrader-review-%s-kit-adapter.glb' % l) for l in ('lod0', 'lod1', 'lod2')}
TRAME = {c: os.path.join(BASE, 'assets', 'hair-colors', 'source-textures', 'HEAD_hair_%s.png' % c) for c in ('black', 'blond', 'brown')}
C = np.array([0.003, 1.662, -0.004])          # centro del cranio nello spazio della maglia (metri; misurato nel giro 467)
EY, MY = 1.6385, 1.5665                        # quota degli occhi e della bocca della testa del pacchetto
Y_SCALPO = 1.55                                # sotto questa quota la «differenza fra le trame» e' pelo del petto, non capelli
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


class Glb:
    def __init__(s, f):
        b = open(f, 'rb').read(); jl = struct.unpack('<I', b[12:16])[0]; s.j = json.loads(b[20:20 + jl]); o = 20 + jl
        bl = struct.unpack('<I', b[o:o + 4])[0]; s.bin = b[o + 8:o + 8 + bl]

    def acc(s, i):
        a = s.j['accessors'][i]; bv = s.j['bufferViews'][a['bufferView']]; dt = np.dtype(CT[a['componentType']]); n = NC[a['type']]
        off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride', 0)
        if st and st != dt.itemsize * n:
            raw = np.frombuffer(s.bin, np.uint8, count=st * (a['count'] - 1) + dt.itemsize * n, offset=off)
            idx = (np.arange(a['count'])[:, None] * st + np.arange(dt.itemsize * n)[None, :]).ravel()
            arr = np.frombuffer(raw[idx].tobytes(), dt).reshape(a['count'], n)
        else:
            arr = np.frombuffer(s.bin, dt, count=a['count'] * n, offset=off).reshape(a['count'], n)
        if a.get('normalized'): arr = arr.astype(np.float32) / np.iinfo(dt).max
        return arr.copy()

    def mesh(s, name):
        for m in s.j['meshes']:
            if m.get('name') == name:
                p = m['primitives'][0]; d = {k: s.acc(v) for k, v in p['attributes'].items()}; d['idx'] = s.acc(p['indices']).reshape(-1, 3); return d


def scrivi_glb(dove, m):
    """un GLB con la sola maglia (nessuna immagine, nessuno scheletro): posizioni, normali, UV, ossa, pesi, colore dei vertici."""
    parti = [('POSITION', m['POSITION'].astype('<f4'), 5126, 'VEC3', False), ('NORMAL', m['NORMAL'].astype('<f4'), 5126, 'VEC3', False),
             ('TEXCOORD_0', m['TEXCOORD_0'].astype('<f4'), 5126, 'VEC2', False), ('JOINTS_0', m['JOINTS_0'].astype(np.uint8), 5121, 'VEC4', False),
             ('WEIGHTS_0', m['WEIGHTS_0'].astype('<f4'), 5126, 'VEC4', False), ('COLOR_0', m['COLOR_0'].astype(np.uint8), 5121, 'VEC4', True)]
    if 'TEXCOORD_1' in m: parti.append(('TEXCOORD_1', m['TEXCOORD_1'].astype('<f4'), 5126, 'VEC2', False))   # [giro 488] seconda impaginazione
    idx = m['idx'].astype('<u2' if len(m['POSITION']) < 65536 else '<u4').ravel()
    buf = bytearray(); views = []; accs = []; attr = {}
    for nome, a, ct, tp, norm in parti:
        while len(buf) % 4: buf.append(0)
        views.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': a.nbytes, 'target': 34962}); buf += a.tobytes()
        ac = {'bufferView': len(views) - 1, 'componentType': ct, 'count': len(a), 'type': tp}
        if norm: ac['normalized'] = True
        if nome == 'POSITION': ac['min'] = [float(x) for x in a.min(0)]; ac['max'] = [float(x) for x in a.max(0)]
        accs.append(ac); attr[nome] = len(accs) - 1
    while len(buf) % 4: buf.append(0)
    views.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': idx.nbytes, 'target': 34963}); buf += idx.tobytes()
    accs.append({'bufferView': len(views) - 1, 'componentType': 5123 if idx.dtype.itemsize == 2 else 5125, 'count': len(idx), 'type': 'SCALAR'})
    while len(buf) % 4: buf.append(0)
    j = {'asset': {'version': '2.0', 'generator': 'korward tools/teste-470.py',
                   'extras': {'derivato_da': 'CGTrader «Soccer Player - Rigged Low-poly 3D model», maglia Mesh.011', 'licenza': 'Royalty Free License (no AI): opera derivata usata dentro il gioco; non ridistribuire il file, non usare per addestrare modelli'}},
         'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'name': 'testa470', 'mesh': 0}],
         'meshes': [{'name': 'testa470', 'primitives': [{'attributes': attr, 'indices': len(accs) - 1}]}],
         'buffers': [{'byteLength': len(buf)}], 'bufferViews': views, 'accessors': accs}
    js = json.dumps(j, separators=(',', ':')).encode()
    while len(js) % 4: js += b' '
    out = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(buf)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(buf)) + b'BIN\x00' + bytes(buf)
    return out


# ───────────────────────── maschera dei capelli nella trama ─────────────────────────
def maschera_capelli():
    """la zona dei capelli del pacchetto in spazio UV (2048²): dove le trame «neri» e «biondi» differiscono, in zone compatte."""
    A = np.asarray(Image.open(TRAME['black']).convert('RGB')).astype(np.int16); B = np.asarray(Image.open(TRAME['blond']).convert('RGB')).astype(np.int16)
    D = np.abs(A - B).sum(2) > 10
    Z = ndi.uniform_filter(D.astype(np.float32), 81) > 0.6
    H = ndi.binary_dilation(Z, iterations=20) & D
    H = ndi.binary_closing(H, iterations=6)
    H = ndi.binary_fill_holes(H)
    return H


def salda(P):
    """vertici doppi (stessa posizione, UV diverse) → indice del rappresentante."""
    t = cKDTree(P); rep = np.arange(len(P))
    for a, b in sorted(t.query_pairs(1e-5)):
        ra, rb = rep[a], rep[b]
        while rep[ra] != ra: ra = rep[ra]
        while rep[rb] != rb: rb = rep[rb]
        if ra != rb: rep[max(ra, rb)] = min(ra, rb)
    for i in range(len(rep)):
        r = i
        while rep[r] != r: r = rep[r]
        rep[i] = r
    return rep


def cuci_mezzeria(m):
    """LOD1/LOD2: la decimazione del pacchetto ha lasciato i due mezzi volti con bordi NON coincidenti sulla mezzeria (fessure, e ombre
    diverse sui due lati). Chiusura «a cerniera», stagna:
      1) coppie reciprocamente piu' vicine entro 1,5 mm → nel punto medio;
      2) ogni altro vertice di bordo va sul punto piu' vicino del bordo dell'altra meta' (entro 5 mm), e quello spigolo si SPEZZA li'
         con un vertice nuovo (UV e pesi interpolati): nessuna giunzione a «T», nessuna fessura.
    Lavora sul dizionario della maglia (aggiunge vertici e triangoli). Ritorna (quanti cuciti, spostamento massimo in metri)."""
    P = m['POSITION'].astype(np.float64); F = [list(map(int, t)) for t in m['idx']]; UV = m['TEXCOORD_0'].astype(np.float64)
    nj = int(m['JOINTS_0'].max()) + 1; Wd = np.zeros((len(P), nj)); np.add.at(Wd, (np.repeat(np.arange(len(P)), 4), m['JOINTS_0'].astype(int).ravel()), m['WEIGHTS_0'].astype(np.float64).ravel())
    P = [p for p in P]; UV = [u for u in UV]; Wd = [w for w in Wd]
    Fa = np.array(F); e = np.concatenate([Fa[:, [0, 1]], Fa[:, [1, 2]], Fa[:, [2, 0]]]); es = np.sort(e, axis=1); u, c = np.unique(es, axis=0, return_counts=True)
    par = np.arange(len(P))
    def f(i):
        while par[i] != i: par[i] = par[par[i]]; i = par[i]
        return i
    for a_, b_ in u: par[f(a_)] = f(b_)
    isl = np.array([f(i) for i in range(len(P))]); grandi = np.argsort(-np.bincount(isl, minlength=len(P)))[:2]
    Pa = np.array(P)
    def di_mezzeria(v): return abs(Pa[v, 0] - C[0]) < 0.02 and Pa[v, 1] > 1.372
    bordo = {}   # lato → lista di spigoli di bordo [a, b, indice del triangolo]
    spig = {}
    for fi, t in enumerate(F):
        for k in range(3):
            a_, b_ = t[k], t[(k + 1) % 3]; spig.setdefault((min(a_, b_), max(a_, b_)), []).append((fi, a_, b_))
    for (a_, b_), L in spig.items():
        if len(L) == 1 and di_mezzeria(a_) and di_mezzeria(b_):
            k = int(isl[a_]);
            if k in grandi: bordo.setdefault(k, []).append([L[0][1], L[0][2], L[0][0]])
    if len(bordo) < 2: return 0, 0.0
    ka, kb = list(bordo.keys())[:2]; fatti = 0; mx = 0.0; fermo = set()
    va = sorted({v for s in bordo[ka] for v in s[:2]}); vb = sorted({v for s in bordo[kb] for v in s[:2]})
    ta, tb = cKDTree(Pa[va]), cKDTree(Pa[vb]); da, ia = tb.query(Pa[va]); db, ib = ta.query(Pa[vb])
    for i in range(len(va)):
        j = ia[i]
        if ib[j] == i and da[i] < 0.0015:
            mid = (P[va[i]] + P[vb[j]]) / 2; P[va[i]] = mid; P[vb[j]] = mid.copy(); fermo.add(va[i]); fermo.add(vb[j]); fatti += 1; mx = max(mx, da[i])
    def vicino(v, segs):
        best = None
        for si, (a_, b_, fi) in enumerate(segs):
            d = P[b_] - P[a_]; L2 = float(d @ d); t = 0.0 if L2 < 1e-14 else float(np.clip((P[v] - P[a_]) @ d / L2, 0, 1)); q = P[a_] + d * t; dd = float(np.linalg.norm(q - P[v]))
            if best is None or dd < best[0]: best = (dd, si, t, q)
        return best
    for lato, altro in ((ka, kb), (kb, ka)):
        for v in sorted({x for s in bordo[lato] for x in s[:2]}):
            if v in fermo: continue
            r = vicino(v, bordo[altro])
            if r is None or r[0] > 0.005: continue
            dd, si, t, q = r; a_, b_, fi = bordo[altro][si]; mx = max(mx, dd); fatti += 1
            if t < 0.02 or t > 0.98:      # cade su un vertice dell'altra meta': ci si salda
                w = a_ if t < 0.5 else b_; P[v] = P[w].copy(); fermo.add(v); fermo.add(w); continue
            n = len(P); P.append(q.copy()); UV.append(UV[a_] * (1 - t) + UV[b_] * t); Wd.append(Wd[a_] * (1 - t) + Wd[b_] * t); P[v] = q.copy(); fermo.add(v); fermo.add(n)
            tri = F[fi]; k = [i for i in range(3) if tri[i] == a_ and tri[(i + 1) % 3] == b_][0]; c_ = tri[(k + 2) % 3]
            F[fi] = [a_, n, c_]; F.append([n, b_, c_]); bordo[altro][si] = [a_, n, fi]; bordo[altro].append([n, b_, len(F) - 1])
    Wd = np.array(Wd); J = np.argsort(-Wd, axis=1)[:, :4]; W = np.take_along_axis(Wd, J, 1); W /= W.sum(1, keepdims=True); J[W == 0] = 0
    m['POSITION'] = np.array(P); m['TEXCOORD_0'] = np.array(UV); m['JOINTS_0'] = J; m['WEIGHTS_0'] = W; m['idx'] = np.array(F)
    return fatti, mx


def grafo(P, F, rep):
    """adiacenza (saldata) come matrice sparsa di pesi 1 e come matrice delle lunghezze."""
    e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); e = rep[e]; e = e[e[:, 0] != e[:, 1]]
    e = np.unique(np.sort(e, axis=1), axis=0); n = len(P)
    L = np.linalg.norm(P[e[:, 0]] - P[e[:, 1]], axis=1)
    A = coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(n, n)).tocsr()
    G = coo_matrix((np.r_[L, L], (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(n, n)).tocsr()
    return A, G


def liscia(A, v, fermi, giri, forza=1.0):
    """lisciatura di Laplace di un campo sui vertici (rappresentanti), coi «fermi» inchiodati."""
    deg = np.asarray(A.sum(1)).ravel(); deg[deg == 0] = 1; v = v.copy()
    for _ in range(giri):
        m = (A @ v) / (deg[:, None] if v.ndim == 2 else deg)
        w = forza if np.isscalar(forza) else forza
        nv = v + (m - v) * (w[:, None] if (v.ndim == 2 and not np.isscalar(w)) else w)
        nv[fermi] = v[fermi]; v = nv
    return v


def normali(P, F, rep):
    n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); N = np.zeros_like(P, dtype=np.float64)
    for k in range(3): np.add.at(N, rep[F[:, k]], n)
    N = N[rep]; l = np.linalg.norm(N, axis=1); l[l == 0] = 1
    return (N / l[:, None]).astype(np.float32)


# ───────────────────────── il cranio liscio (campo calcolato sul lod0) ─────────────────────────
class Cranio:
    """raggio del cranio liscio in funzione della direzione dal centro C. Costruito sul lod0, interrogato dagli altri livelli."""

    def __init__(s, P, F, scalpo, rep):
        A, G = grafo(P, F, rep)
        d = P - C; r = np.linalg.norm(d, axis=1); u = d / r[:, None]
        sc = scalpo.copy(); sc[rep] |= False
        # profondita' dentro il cuoio capelluto: distanza lungo la maglia dal bordo (metri)
        fuori = np.where(~scalpo & (rep == np.arange(len(P))))[0]
        dist = dijkstra(G, indices=fuori, min_only=True)
        prof = np.where(scalpo[rep], dist[rep], 0.0)
        # inviluppo basso: il 15° percentile del raggio dei vicini entro 2,2 cm (toglie i ciuffi, tiene la forma)
        t = cKDTree(P); env = r.copy()
        for i in np.where(scalpo)[0]:
            v = t.query_ball_point(P[i], 0.022); env[i] = np.percentile(r[v], 15)
        # bersaglio dentro: l'inviluppo meno lo spessore dei capelli corti del pacchetto (2,5 mm). Vicino al bordo NESSUN bersaglio:
        # li' il cranio e' la continuazione liscia della pelle (fronte, tempie, nuca) verso l'interno, senza il gradino dell'attaccatura.
        bers = np.where(scalpo, env - 0.0025, r)
        lam = np.clip((prof - 0.018) / 0.027, 0, 1); lam = 0.2 * lam * lam * (3 - 2 * lam)
        deg = np.asarray(A.sum(1)).ravel(); deg[deg == 0] = 1
        rr_rep = np.array([bers[i] for i in rep]); br = rr_rep.copy(); lr = np.array([lam[i] for i in rep]); fr = np.array([not scalpo[i] for i in rep])
        r0 = np.array([r[i] for i in rep])
        for _ in range(400):
            nv = (A @ rr_rep) / deg; nv = nv + lr * (br - nv); nv[fr] = r0[fr]; rr_rep = nv
        # il bordo: una fascia di 1,2 cm FUORI dallo scalpo si lascia accordare (poco), cosi' la pendenza non ha uno spigolo
        dist_in = dijkstra(G, indices=np.where(scalpo & (rep == np.arange(len(P))))[0], min_only=True)
        fascia = np.clip(1 - dist_in / 0.012, 0, 1) * (~scalpo[rep] if False else np.array([not scalpo[i] for i in rep]))
        fascia[np.array([P[i, 1] < 1.60 or abs(P[i, 0] - C[0]) > 0.069 for i in rep])] *= 0.0   # mai orecchie e collo
        wl = np.where(fr, fascia * 0.5, 1.0)
        for _ in range(12):
            nv = (A @ rr_rep) / deg; rr_rep = rr_rep + (nv - rr_rep) * wl * 0.6
        s.r = rr_rep[rep]; s.prof = prof; s.u = u; s.scalpo = scalpo
        s.albero = cKDTree(u[scalpo]); s.rs = s.r[scalpo]; s.ps = prof[scalpo]

    def raggio(s, u, k=6):
        d, i = s.albero.query(u, k=k); w = 1.0 / (d * d + 1e-8)
        return (s.rs[i] * w).sum(1) / w.sum(1), (s.ps[i] * w).sum(1) / w.sum(1)


# ATTACCATURA ANATOMICA di lati e nuca. Il taglio del pacchetto e' «sfumato alto» (capelli solo sopra le tempie): non vale per tutti.
# La zona dei capelli che il gioco usa fuori dal volto e' quella di una testa qualunque: basetta davanti all'orecchio, giro sopra
# l'orecchio, discesa dietro fino alla nuca. Quota minima dei capelli (metri) in funzione dell'angolo attorno alla testa (0 = davanti, 180 = dietro).
# (l'orecchio di questa testa sta fra 87 e 111 gradi, da quota 1,588 a 1,645-1,650: misurato sulla maglia)
ATT_AZ = [0, 30, 50, 62, 74, 84, 91, 100, 110, 119, 135, 155, 180]
ATT_Y = [1.722, 1.722, 1.716, 1.676, 1.640, 1.618, 1.650, 1.655, 1.652, 1.616, 1.592, 1.580, 1.576]


def attaccatura(x, y, z):
    """margine (metri, positivo = dentro i capelli) rispetto alla linea anatomica. Davanti (sotto i 50 gradi) la linea e' una fronte
    media: li' nel gioco decide il ritratto, la linea serve solo dove il ritratto non arriva."""
    az = np.degrees(np.arctan2(np.abs(x - C[0]), z - C[2])); yh = np.interp(az, ATT_AZ, ATT_Y)
    return y - yh


Y_TAGLIO = 1.485      # sotto: collo e petto (pelle liscia, in gran parte sotto la maglia) → poca trama; sopra: la testa → quasi tutta la trama


def isole(F, n):
    par = np.arange(n)
    def f(i):
        while par[i] != i: par[i] = par[par[i]]; i = par[i]
        return i
    for a_, b_, c_ in F: par[f(a_)] = f(b_); par[f(b_)] = f(c_)
    return np.array([f(i) for i in range(n)])


def impagina(out, pagina):
    """NUOVA IMPAGINAZIONE DELLE UV. Nel pacchetto la testa occupa circa un ottavo della trama (il resto e' collo e petto): un volto
    dipinto li' resta piccolo e sfocato. Qui le due mezze teste (sopra Y_TAGLIO) si staccano dal collo, si ruotano per stare strette
    e si ingrandiscono fino a riempire i tre quarti alti della trama; collo, petto e isole minori vanno, rimpiccioliti, nella striscia
    bassa. La forma delle isole (lo sviluppo fatto a mano del pacchetto, orecchie comprese) non cambia: e' una rotazione piu' scala.
    La trasformazione si calcola sul lod0 e si riusa identica sugli altri livelli (stessa trama per tutti)."""
    P = out['POSITION'].astype(np.float64); F = out['idx'].copy(); UV = out['TEXCOORD_0'].astype(np.float64); n = len(P)
    isl = isole(F, n); grandi = np.argsort(-np.bincount(isl, minlength=n))[:2]
    lato = {int(k): ('dx' if P[isl == k, 0].mean() > C[0] else 'sx') for k in grandi}
    cen = P[F].mean(1); testa_tri = np.isin(isl[F[:, 0]], grandi) & (cen[:, 1] > Y_TAGLIO)
    # i vertici usati sia da triangoli di testa sia di corpo si sdoppiano (la copia va al corpo)
    usa_t = np.zeros(n, bool); usa_c = np.zeros(n, bool); usa_t[F[testa_tri].ravel()] = True; usa_c[F[~testa_tri].ravel()] = True
    doppi = np.where(usa_t & usa_c)[0]; nuovo = {int(v): n + i for i, v in enumerate(doppi)}
    for k in ('POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0', 'COLOR_0', 'UV0'):
        if k in out: out[k] = np.concatenate([out[k], out[k][doppi]])
    for fi in np.where(~testa_tri)[0]:
        F[fi] = [nuovo.get(int(v), int(v)) for v in F[fi]]
    out['idx'] = F; UV = out['TEXCOORD_0'].astype(np.float64).copy(); n2 = len(UV)
    in_testa = np.zeros(n2, bool); in_testa[F[testa_tri].ravel()] = True
    mezza = np.array([lato.get(int(isl[i]) if i < n else int(isl[doppi[i - n]]), '') for i in range(n2)])
    # LENTE SUL VOLTO: dentro ogni mezza testa le UV si allargano attorno al centro del mezzo volto (pendenza 1,7 al centro, 0,5 al
    # bordo): al volto — dove sta il ritratto — vanno molti piu' texel che alla nuca. Mappa radiale monotona: nessun triangolo si ribalta.
    BETA = 1.2
    def lente(q, c, rmax):
        d = q - c; r = np.linalg.norm(d, axis=1); rn = np.clip(r / rmax, 0, 1); r2 = rmax * (1 - np.exp(-BETA * rn)) / (1 - np.exp(-BETA))
        return c + d * (r2 / np.maximum(r, 1e-9))[:, None]
    Pn2 = out['POSITION'].astype(np.float64)
    if 'trasf' not in pagina:
        pagina['trasf'] = {}
        celle = {'sx': (0.0, 0.0, 0.5, 0.745), 'dx': (0.5, 0.0, 0.5, 0.745)}
        for nome in ('sx', 'dx'):
            k = in_testa & (mezza == nome); q = UV[k]
            bers = np.array([C[0] + (0.027 if nome == 'dx' else -0.027), (EY + MY) / 2 + 0.004, 0.085]); iv = np.where(k)[0][np.argmin(((Pn2[k] - bers) ** 2).sum(1))]
            cen_uv = UV[iv].copy(); rmax = float(np.linalg.norm(q - cen_uv, axis=1).max()) * 1.02; q = lente(q, cen_uv, rmax); best = None
            for g in range(0, 180):
                t = np.radians(g); R = np.array([[np.cos(t), -np.sin(t)], [np.sin(t), np.cos(t)]]); r = q @ R.T; lo, hi = r.min(0), r.max(0); wh = hi - lo
                x0, y0, cw, ch = celle[nome]; sc = min((cw - 0.03) / wh[0], (ch - 0.03) / wh[1])
                if best is None or sc > best[0]: best = (sc, g, lo, wh)
            sc, g, lo, wh = best; x0, y0, cw, ch = celle[nome]
            pagina['trasf'][nome] = {'centro': [float(cen_uv[0]), float(cen_uv[1])], 'raggio': rmax, 'beta': BETA, 'gradi': int(g), 'scala': float(sc), 'da': [float(lo[0]), float(lo[1])], 'a': [float(x0 + (cw - wh[0] * sc) / 2), float(y0 + (ch - wh[1] * sc) / 2)]}
    for nome in ('sx', 'dx'):
        tr = pagina['trasf'][nome]; t = np.radians(tr['gradi']); R = np.array([[np.cos(t), -np.sin(t)], [np.sin(t), np.cos(t)]])
        k = in_testa & (mezza == nome); UV[k] = ((lente(UV[k], np.array(tr['centro']), tr['raggio']) @ R.T) - np.array(tr['da'])) * tr['scala'] + np.array(tr['a'])
    UV[~in_testa] = UV[~in_testa] * 0.235 + np.array([0.005, 0.76])
    # isole minuscole (pochi vertici accanto alle orecchie): prendono le UV del vertice di testa piu' vicino (un solo colore di pelle)
    cnt = np.bincount(isl, minlength=n); mini = np.array([cnt[isl[i] if i < n else isl[doppi[i - n]]] < 12 for i in range(n2)])
    if mini.any():
        buoni = np.where(in_testa & ~mini)[0]; _, ii = cKDTree(Pn2[buoni]).query(Pn2[mini]); UV[mini] = UV[buoni[ii]]
    out['TEXCOORD_0'] = np.clip(UV, 0.002, 0.998).astype(np.float32)
    out['_in_testa'] = in_testa; out['_mezza'] = mezza; out['_mini'] = mini
    impagina488(out, pagina)
    return int(len(doppi))


def impagina488(out, pagina):
    """[giro 488] SECONDA IMPAGINAZIONE (attributo TEXCOORD_1; la prima resta identica per i bracci rossi dei giri prima).
    Misurato nel 488: con la prima il volto ha ~1,0 mm per texel a 512², mentre la figurina ne porta 0,63 (512 pixel, 3,1 millesimi per
    millimetro): la cottura buttava via un terzo abbondante della nitidezza, e mento e sottomento (sul bordo della lente radiale) stavano
    a 2-3 mm per texel (striature). Qui: (1) le due mezze teste usano TUTTA l'altezza della trama (collo e petto, che sono pelle a tinta
    unita, vanno in un angolo libero); (2) la lente non e' piu' un cono attorno a un punto ma un PIANORO ellittico che copre tutto il
    mezzo volto (dal sottomento all'attaccatura, dalla mezzeria a ~55° di lato) a densita' piena, e scende dolcemente a DENS_FUORI
    verso orecchio, nuca e sommita'. Mappa radiale monotona nello spazio dell'ellisse: nessun triangolo si ribalta."""
    P = out['POSITION'].astype(np.float64); F = out['idx']; U0 = out['UV0'].astype(np.float64); in_testa = out['_in_testa']; mezza = out['_mezza']; n2 = len(P)
    RX, RY, RHO2, DENS_FUORI = 0.058, 0.108, 1.8, 0.33
    ALLUNGO = 1.45
    def profilo(rho):
        # raggio trasformato: pendenza 1 fino a 1, poi scende (coseno) a DENS_FUORI entro RHO2, poi costante
        t = np.clip((rho - 1) / (RHO2 - 1), 0, 1); w = RHO2 - 1
        dentro = np.minimum(rho, 1.0)
        mezzo = w * (t - (1 - DENS_FUORI) * (t / 2 - np.sin(np.pi * t) / (2 * np.pi)))
        fuori = np.maximum(rho - RHO2, 0) * DENS_FUORI
        return dentro + np.where(rho > 1, mezzo, 0) + fuori
    def lente(q, c, M):
        e = (q - c) @ M.T; rho = np.linalg.norm(e, axis=1); r2 = profilo(rho); e2 = e * (r2 / np.maximum(rho, 1e-9))[:, None]
        return c + e2 @ np.linalg.inv(M).T
    if 'trasf488' not in pagina:
        pagina['trasf488'] = {}
        for nome in ('sx', 'dx'):
            k = in_testa & (mezza == nome); sg = 1 if nome == 'dx' else -1
            # sviluppo locale del mezzo volto: UV ≈ c0 + J·[x, y] sui vertici davanti (minimi quadrati)
            az = np.degrees(np.arctan2(np.abs(P[:, 0] - C[0]), P[:, 2] - C[2])); fr = k & (az < 40) & (P[:, 1] > MY - 0.03) & (P[:, 1] < EY + 0.04)
            A = np.c_[np.ones(fr.sum()), P[fr, 0], P[fr, 1]]; sol, *_ = np.linalg.lstsq(A, U0[fr], rcond=None); J = sol[1:].T   # d(uv)/d(x,y)
            bers = np.array([C[0] + sg * 0.030, (EY + MY) / 2 + 0.008, 0.085]); iv = np.where(k)[0][np.argmin(((P[k] - bers) ** 2).sum(1))]; cen = U0[iv].copy()
            M = np.diag([1 / RX, 1 / RY]) @ np.linalg.inv(J)
            q = lente(U0[k], cen, M); best = None
            for g in range(0, 180):
                t = np.radians(g); R = np.array([[np.cos(t), -np.sin(t)], [np.sin(t), np.cos(t)]]); r = q @ R.T; lo, hi = r.min(0), r.max(0); wh = hi - lo
                # la cella (mezza trama, tutta l'altezza) si riempie nei DUE versi: scala diversa in larghezza e in altezza (texel non
                # quadrati sulla testa, al piu' ALLUNGO volte); fra le rotazioni vince quella che da' piu' texel in tutto
                sx_, sy_ = (0.5 - 0.016) / wh[0], (1.0 - 0.016) / wh[1]; sx_, sy_ = min(sx_, sy_ * ALLUNGO), min(sy_, sx_ * ALLUNGO)
                if best is None or sx_ * sy_ > best[0]: best = (sx_ * sy_, g, lo, wh, sx_, sy_)
            _, g, lo, wh, sx_, sy_ = best; x0 = 0.5 if nome == 'dx' else 0.0
            pagina['trasf488'][nome] = {'centro': [float(cen[0]), float(cen[1])], 'M': [[float(v) for v in r] for r in M], 'gradi': int(g), 'scala': [float(sx_), float(sy_)], 'da': [float(lo[0]), float(lo[1])], 'wh': [float(wh[0]), float(wh[1])], 'x0': x0}
        # stessa scala per le due meta' (la piu' piccola per verso): stessa densita' a destra e a sinistra della mezzeria
        scm = [min(pagina['trasf488'][nm]['scala'][i] for nm in ('sx', 'dx')) for i in (0, 1)]
        for nm in ('sx', 'dx'):
            tr = pagina['trasf488'][nm]; tr['scala'] = scm; tr['a'] = [float(tr['x0'] + (0.5 - tr['wh'][0] * scm[0]) / 2), float((1.0 - tr['wh'][1] * scm[1]) / 2)]
    UV = np.zeros((n2, 2))
    for nome in ('sx', 'dx'):
        tr = pagina['trasf488'][nome]; t = np.radians(tr['gradi']); R = np.array([[np.cos(t), -np.sin(t)], [np.sin(t), np.cos(t)]]); k = in_testa & (mezza == nome)
        UV[k] = ((lente(U0[k], np.array(tr['centro']), np.array(tr['M'])) @ R.T) - np.array(tr['da'])) * tr['scala'] + np.array(tr['a'])
    # collo e petto: nell'angolo libero piu' grande (cercato sul lod0 su una griglia 128², riusato sugli altri livelli)
    if 'angolo488' not in pagina:
        G = 128; occ = np.zeros((G, G), bool)
        for tri in F:
            if not in_testa[tri].all(): continue
            p = UV[tri] * G; lo = np.floor(p.min(0)).astype(int) - 1; hi = np.ceil(p.max(0)).astype(int) + 1
            occ[max(0, lo[1]):min(G, hi[1] + 1), max(0, lo[0]):min(G, hi[0] + 1)] = True   # riquadro del triangolo: prudente
        best = (0, 0, 0)
        for cy in (0, 1):
            for cx in (0, 1):
                L_ = 1
                while L_ < G // 2:
                    ys = slice(0, L_ + 1) if cy == 0 else slice(G - L_ - 1, G); xs = slice(0, L_ + 1) if cx == 0 else slice(G - L_ - 1, G)
                    if occ[ys, xs].any(): break
                    L_ += 1
                if L_ > best[0]: best = (L_, cx, cy)
        L_, cx, cy = best; lato = (L_ - 2) / G; pagina['angolo488'] = [float(0.004 if cx == 0 else 1 - lato - 0.004), float(0.004 if cy == 0 else 1 - lato - 0.004), float(lato)]
    ax, ay, al = pagina['angolo488']; fuori = ~in_testa
    if fuori.any():
        if 'corpo488' not in pagina: lo = U0[fuori].min(0); hi = U0[fuori].max(0); pagina['corpo488'] = [float(lo[0]), float(lo[1]), float(max(hi - lo))]
        b0, b1, bw = pagina['corpo488']; UV[fuori] = (U0[fuori] - np.array([b0, b1])) / bw * al + np.array([ax, ay])
    mini = out['_mini']
    if mini.any():
        buoni = np.where(in_testa & ~mini)[0]; _, ii = cKDTree(P[buoni]).query(P[mini]); UV[mini] = UV[buoni[ii]]
    # [giro 488] LA TRAMA SI CUOCE SUL LOD0: ogni texel e' un punto della superficie del lod0. I livelli bassi hanno uno sviluppo UV loro
    # (decimati a parte): lo stesso punto della testa cadeva su un altro texel, e il volto dipinto scivolava di qualche millimetro rispetto
    # alla geometria (labbra gonfie sul lod2). Qui ogni vertice dei livelli bassi prende la UV del punto del lod0 PIU' VICINO sulla
    # superficie della stessa mezza testa (entro 6 mm; oltre resta la sua): stesso punto, stesso texel, su tutti e tre i livelli.
    if 'lod0_488' not in pagina:
        tt = np.array([t for t in F if in_testa[t].all() and mezza[t[0]] in ('sx', 'dx')]); pagina['lod0_488'] = {'P': P.copy(), 'UV': UV.copy(), 'T': tt, 'mz': np.array([mezza[t[0]] for t in tt])}
    else:
        L0 = pagina['lod0_488']; spost = []
        for nome in ('sx', 'dx'):
            T0 = L0['T'][L0['mz'] == nome]; A0, B0, C0 = L0['P'][T0[:, 0]], L0['P'][T0[:, 1]], L0['P'][T0[:, 2]]; albero = cKDTree((A0 + B0 + C0) / 3)
            for v in np.where(in_testa & (mezza == nome) & ~mini)[0]:
                p = P[v]; _, cand = albero.query(p, k=min(24, len(T0))); best = None
                for ti in np.atleast_1d(cand):
                    a, b, c = A0[ti], B0[ti], C0[ti]; ab, ac, ap = b - a, c - a, p - a
                    d1, d2 = ab @ ap, ac @ ap; d00, d01, d11 = ab @ ab, ab @ ac, ac @ ac; den = d00 * d11 - d01 * d01
                    if abs(den) < 1e-18: continue
                    vv, ww = (d11 * d1 - d01 * d2) / den, (d00 * d2 - d01 * d1) / den
                    # punto piu' vicino SUL triangolo: se la proiezione cade fuori, si riporta sul bordo
                    if vv < 0 or ww < 0 or vv + ww > 1:
                        opz = []
                        for (q0, q1, i0, i1) in ((a, b, 0, 1), (a, c, 0, 2), (b, c, 1, 2)):
                            e = q1 - q0; t = np.clip(((p - q0) @ e) / max(e @ e, 1e-18), 0, 1); w3 = [0.0, 0.0, 0.0]; w3[i0] = 1 - t; w3[i1] = t; opz.append((np.linalg.norm(q0 + e * t - p), w3))
                        dist, w3 = min(opz, key=lambda o: o[0])
                    else:
                        w3 = [1 - vv - ww, vv, ww]; dist = np.linalg.norm(a + ab * vv + ac * ww - p)
                    if best is None or dist < best[0]: best = (dist, ti, w3)
                if best is not None and best[0] < 0.006:
                    tri = T0[best[1]]; nuova = sum(wk * L0['UV'][tri[k]] for k, wk in enumerate(best[2])); spost.append(float(np.linalg.norm(nuova - UV[v]) * 512)); UV[v] = nuova
        pagina.setdefault('riporto488', []).append({'vertici': len(spost), 'spostamento_mediano_texel': round(float(np.median(spost)), 2) if spost else None, 'spostamento_p90_texel': round(float(np.quantile(spost, 0.9)), 2) if spost else None})
        print('   UV riportate dal lod0:', pagina['riporto488'][-1])
    out['TEXCOORD_1'] = np.clip(UV, 0.002, 0.998).astype(np.float32)


def deriva(lod, H, cranio=None, pagina=None):
    g = Glb(SORG[lod]); m = g.mesh('Mesh.011')
    cuciti, cuc_mx = cuci_mezzeria(m)
    P = m['POSITION'].astype(np.float64); UV = m['TEXCOORD_0']; F = m['idx'].astype(np.int64)
    rep = salda(P); A, G = grafo(P, F, rep)
    px = np.clip((UV * H.shape[0]).astype(int), 0, H.shape[0] - 1)
    scalpo = H[px[:, 1], px[:, 0]] & (P[:, 1] > Y_SCALPO)
    # un vertice doppio e' scalpo se lo e' una delle sue copie; via i vertici isolati (un vicino solo nello scalpo)
    sc_rep = np.zeros(len(P), bool); np.logical_or.at(sc_rep, rep, scalpo); scalpo = sc_rep[rep]
    vic = (A @ scalpo[rep].astype(float))[rep] if False else (A @ sc_rep.astype(float))
    deg = np.asarray(A.sum(1)).ravel(); scalpo = scalpo & ((vic[rep] / np.maximum(deg[rep], 1)) > 0.34)
    d = P - C; r = np.linalg.norm(d, axis=1); u = d / r[:, None]
    if cranio is None:
        cranio = Cranio(P, F, scalpo, rep); rn = cranio.r; prof = cranio.prof
    else:
        rn = r.copy(); prof = np.zeros(len(P))
        q, pq = cranio.raggio(u[scalpo]); rn[scalpo] = q; prof[scalpo] = pq
        # accordo col bordo di QUESTO livello: lisciatura breve col bordo fermo
        rr = liscia(A, np.array([rn[i] for i in rep]), ~sc_rep, 6); rn = np.where(scalpo, rr[rep], r)
    Pn = C + u * rn[:, None]
    # ── la fronte all'attaccatura: sotto il ciuffo il pacchetto ha una piega a «V»; fascia di 2 cm a cavallo del bordo, lisciata ──
    din = dijkstra(G, indices=np.where(sc_rep & (rep == np.arange(len(P))))[0], min_only=True)
    dout = dijkstra(G, indices=np.where(~sc_rep & (rep == np.arange(len(P))))[0], min_only=True)
    banda = np.clip(1 - np.maximum(din, dout) / 0.02, 0, 1) * (Pn[rep][:, 2] > 0.035) * (Pn[rep][:, 1] > EY + 0.035)
    Pr = np.array([Pn[i] for i in rep]); Pl = liscia(A, Pr, banda <= 0, {'lod0': 10, 'lod1': 4, 'lod2': 2}[lod], banda * 0.8); Pn = Pl[rep]
    # ── bocca e sopracciglia neutre: lisciatura locale delle posizioni (peso a campana attorno alla bocca e all'arcata) ──
    def campana(c, rx, ry, zmin):
        q = ((Pn[:, 0] - c[0]) / rx) ** 2 + ((Pn[:, 1] - c[1]) / ry) ** 2
        return np.clip(1 - q, 0, 1) ** 1.5 * (Pn[:, 2] > zmin)
    wb = campana((C[0], MY, 0), 0.034, 0.017, 0.05) * 0.85
    ws = campana((C[0], EY + 0.021, 0), 0.050, 0.012, 0.06) * 0.55
    w = np.maximum(wb, ws)
    Pr = np.array([Pn[i] for i in rep]); wr = np.array([w[i] for i in rep])
    Pl = liscia(A, Pr, wr <= 0, {'lod0': 14, 'lod1': 5, 'lod2': 2}[lod], wr)   # i livelli bassi hanno maglie piu' larghe: meno giri per lo stesso effetto
    Pn = Pl[rep]
    N = normali(Pn, F, rep)
    # ── pesi: quelli del pacchetto, ripuliti (sotto l'1% via) e normalizzati ──
    J = m['JOINTS_0'].astype(np.int64); W = m['WEIGHTS_0'].astype(np.float64); W[W < 0.01] = 0; J[W == 0] = 0
    W /= W.sum(1, keepdims=True)
    # ── colore dei vertici ──
    sfum = liscia(A, np.array([float(scalpo[i]) for i in rep]), np.zeros(len(P), bool), 2)[rep]
    anat = np.clip(0.5 + attaccatura(Pn[:, 0], Pn[:, 1], Pn[:, 2]) / 0.012, 0, 1)      # lati e nuca: la zona anatomica (sfumata su ±6 mm)
    # orecchio: cio' che SPORGE dal fianco della testa. Il fianco senza orecchio e' una superficie liscia |x| = f(y, z) (quadrica),
    # adattata ai vertici del fianco scartando a ogni giro chi sporge (3 giri): il padiglione e' chi resta fuori di oltre 3 mm.
    # Non una scatola ne' un ellissoide fisso: prendevano anche la pelle davanti all'orecchio (la basetta) e la tempia sopra.
    # Si decide sul lod0 (maglia fitta); gli altri livelli lo leggono dal vertice lod0 piu' vicino.
    if lod == 'lod0':
        ax = np.abs(P[:, 0] - C[0]); fianco = (ax > 0.045) & (P[:, 1] > 1.555) & (P[:, 1] < 1.705) & (P[:, 2] - C[2] > -0.075) & (P[:, 2] - C[2] < 0.055)
        yy = P[:, 1] - 1.63; zz = P[:, 2] - C[2]; Bq = np.stack([np.ones(len(P)), yy, zz, yy * yy, zz * zz, yy * zz], 1); buoni = fianco.copy()
        for _ in range(4):
            coef, *_ = np.linalg.lstsq(Bq[buoni], ax[buoni], rcond=None); res = ax - Bq @ coef; buoni = fianco & (res < 0.0012)
        cand = fianco & (res > 0.0045) & (P[:, 1] > 1.57) & (P[:, 1] < 1.692) & (zz > -0.055) & (zz < 0.030)
        # solo il pezzo grande per lato (il padiglione): i vertici isolati che sporgono di poco sono cranio, non orecchio
        orecchio = np.zeros(len(P))
        for segno in (-1, 1):
            cr = np.zeros(len(P), bool); np.logical_or.at(cr, rep, cand & (np.sign(P[:, 0] - C[0]) == segno)); idx = np.where(cr)[0]
            if not len(idx): continue
            sub = A[idx][:, idx]
            nc, lab = connected_components(sub, directed=False); grande = np.argmax(np.bincount(lab)); ok = np.zeros(len(P), bool); ok[idx[lab == grande]] = True
            orecchio[ok[rep] & (np.sign(P[:, 0] - C[0]) == segno)] = 1.0
        print('   orecchio lod0: candidati', int(cand.sum()), '→ tenuti', int(orecchio.sum()), '· quota massima', round(float(P[orecchio > 0, 1].max()), 4))
        pagina['orecchio0'] = (cKDTree(P), orecchio.copy())
    else:
        dd, ii = pagina['orecchio0'][0].query(P); orecchio = np.where(dd < 0.008, pagina['orecchio0'][1][ii], 0.0)
    col = np.zeros((len(P), 4), np.uint8); col[:, 0] = np.round(np.clip(anat * (1 - orecchio), 0, 1) * 255); col[:, 1] = np.round(orecchio * 255)
    col[:, 2] = np.round(np.clip(prof / 0.06, 0, 1) * 255); col[:, 3] = 255
    # isole minuscole (pezzetti accanto alle orecchie): contano come orecchio (mai volto proiettato)
    isl = isole(F, len(P)); col[np.bincount(isl, minlength=len(P))[isl] < 12, 1] = 255
    out = {'POSITION': Pn.astype(np.float32), 'NORMAL': N, 'TEXCOORD_0': UV.astype(np.float32), 'UV0': UV.astype(np.float32).copy(), 'JOINTS_0': J.astype(np.uint8), 'WEIGHTS_0': W.astype(np.float32), 'COLOR_0': col, 'idx': F}
    sdoppiati = impagina(out, pagina)
    info = {'vertici': int(len(out['POSITION'])), 'triangoli': int(len(F)), 'scalpo': int(scalpo.sum()), 'saldati': int((rep != np.arange(len(P))).sum()), 'cuciti_mezzeria': int(cuciti), 'cucitura_max_mm': round(float(cuc_mx * 1000), 2),
            'sdoppiati_al_collo': sdoppiati, 'spostamento_max_mm': round(float(np.abs(rn - r).max() * 1000), 1), 'cima_prima': round(float(P[:, 1].max()), 4), 'cima_dopo': round(float(Pn[:, 1].max()), 4)}
    return out, cranio, info


def main():
    os.makedirs(FUORI, exist_ok=True); controlla = '--controlla' in sys.argv
    H = maschera_capelli(); cranio = None; diversi = 0; rapporto = {}; pagina = {}; maglie = {}
    for lod in ('lod0', 'lod1', 'lod2'):
        m, cranio, info = deriva(lod, H, cranio, pagina); maglie[lod] = m; b = scrivi_glb(None, m); dove = os.path.join(FUORI, 'testa-%s.glb' % lod)
        info['byte'] = len(b); info['sha256'] = hashlib.sha256(b).hexdigest()[:16]; rapporto[lod] = info
        if controlla: diversi += (not os.path.exists(dove)) or open(dove, 'rb').read() != b
        else: open(dove, 'wb').write(b)
        print(lod, info)
    if '--solo-maglia' not in sys.argv:
        import importlib.util
        sp = importlib.util.spec_from_file_location('pelle470', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'teste-470-pelle.py'))
        if os.path.exists(sp.origin):
            md = importlib.util.module_from_spec(sp); sp.loader.exec_module(md); diversi += md.fai(sys.modules[__name__], H, controlla, rapporto, maglie['lod0'])
    rapporto['impaginazione'] = pagina.get('trasf'); rapporto['impaginazione488'] = {'trasf': pagina.get('trasf488'), 'angolo': pagina.get('angolo488'), 'riporto_dal_lod0': pagina.get('riporto488')}
    if not controlla: json.dump(rapporto, open(os.path.join(FUORI, 'derivazione.json'), 'w'), indent=1)
    if controlla:
        print('file diversi da quelli su disco:', diversi); sys.exit(1 if diversi else 0)


if __name__ == '__main__':
    main()
