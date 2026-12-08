#!/usr/bin/env python3
"""[giro 776 · PO-971] Il ripiego di scipy per tools/teste-470.py e tools/teste-470-pelle.py.

Le due macchine che rigenerano le teste (maglie lod0/1/2 e pelle.webp) usavano scipy, assente nelle sessioni cloud: nessuno poteva
rifare il lavoro, ne' controllarlo (`teste-470.py --controlla`). Questo modulo offre le SOLE funzioni che servono, scritte in numpy:

  ndi.uniform_filter · gaussian_filter · binary_dilation · binary_closing · binary_fill_holes · distance_transform_edt (con indici)
  · map_coordinates (ordine 1) · zoom (ordine 1) · cKDTree (query, query_ball_point, query_pairs) · coo_matrix/csr_matrix (prodotto
  con un vettore, somma di riga, selezione) · dijkstra (min_only) · connected_components.

Regola di scrittura: stesso ORDINE delle operazioni in virgola mobile di scipy (somme simmetriche del filtro gaussiano, somma corrente
del filtro uniforme, accumulo per riga del prodotto sparso, trasformata di Maurer con la stessa pila e gli stessi pareggi), perche' il
controllo del giro 470 confronta i byte dei file. Le prove sono in tests/visual/senza-scipy-776.mjs (confronto con scipy vero quando c'e').

Uso:  from scipy_lite776 import ndi, cKDTree, coo_matrix, csr_matrix, dijkstra, connected_components, HA_SCIPY
Con scipy installato si usa scipy (stessi nomi). `CPM_SENZA_SCIPY=1` obbliga il ripiego (prove e ritirata).
"""
import os, heapq
import numpy as np

HA_SCIPY = False
if not os.environ.get('CPM_SENZA_SCIPY'):
    try:
        from scipy import ndimage as ndi
        from scipy.spatial import cKDTree
        from scipy.sparse import coo_matrix, csr_matrix
        from scipy.sparse.csgraph import dijkstra, connected_components
        HA_SCIPY = True
    except ImportError:
        HA_SCIPY = False

if not HA_SCIPY:

    # ───────────────────────── filtri lineari ─────────────────────────
    def _riflessa(a, r, asse):
        """estensione «reflect» di scipy (d c b a | a b c d | d c b a): np.pad 'symmetric'."""
        w = [(0, 0)] * a.ndim; w[asse] = (r, r)
        return np.pad(a, w, mode='symmetric')

    def _gauss1d(a, sigma, asse):
        r = int(4.0 * float(sigma) + 0.5)                      # truncate = 4.0
        x = np.arange(-r, r + 1); s2 = float(sigma) * float(sigma)
        k = np.exp(-0.5 / s2 * x ** 2); k = k / k.sum()
        ap = _riflessa(a.astype(np.float64), r, asse); n = a.shape[asse]
        def fetta(o):
            sl = [slice(None)] * a.ndim; sl[asse] = slice(o, o + n); return ap[tuple(sl)]
        tmp = fetta(r) * k[r]                                  # kernel simmetrico: centro, poi (−j + +j) · peso, per j crescente
        for j in range(1, r + 1):
            tmp += (fetta(r - j) + fetta(r + j)) * k[r + j]
        return tmp.astype(a.dtype)

    def _gaussian_filter(a, sigma, **kw):
        a = np.asarray(a); sig = [sigma] * a.ndim if np.isscalar(sigma) else list(sigma)
        for asse in range(a.ndim):
            if sig[asse] > 1e-15: a = _gauss1d(a, sig[asse], asse)
        return a

    def _uniform1d(a, size, asse):
        s1 = size // 2; s2 = size - s1 - 1
        ap = _riflessa(a.astype(np.float64), s1 + 1, asse); n = a.shape[asse]
        def fetta(o, m):
            sl = [slice(None)] * a.ndim; sl[asse] = slice(o, o + m); return ap[tuple(sl)]
        # ap[k] corrisponde all'indice k - (s1 + 1) dell'originale. Finestra del primo punto: indici -s1 .. s2
        t0 = np.zeros(fetta(0, 1).shape, np.float64)
        for j in range(size): t0 = t0 + fetta(1 + j, 1)
        if n > 1:
            # scipy 1.18: somma corrente SENZA dividere (tmp += x[ll+s2] - x[ll-s1-1]), poi tmp / size ad ogni punto
            d = fetta(1 + size, n - 1) - fetta(1, n - 1)
            out = np.cumsum(np.concatenate([t0, d], axis=asse), axis=asse) / size
        else: out = t0 / size
        return out.astype(a.dtype)

    def _uniform_filter(a, size=3, **kw):
        a = np.asarray(a); sz = [size] * a.ndim if np.isscalar(size) else list(size)
        for asse in range(a.ndim):
            if sz[asse] > 1: a = _uniform1d(a, int(sz[asse]), asse)
        return a

    # ───────────────────────── morfologia binaria (croce, bordo 0) ─────────────────────────
    def _dil1(m):
        o = m.copy(); o[1:] |= m[:-1]; o[:-1] |= m[1:]; o[:, 1:] |= m[:, :-1]; o[:, :-1] |= m[:, 1:]; return o

    def _ero1(m):
        o = m.copy(); o[0] &= False; o[-1] &= False; o[:, 0] &= False; o[:, -1] &= False
        o[1:] &= m[:-1]; o[:-1] &= m[1:]; o[:, 1:] &= m[:, :-1]; o[:, :-1] &= m[:, 1:]
        # il bordo conta come 0: chi sta sul margine non sopravvive
        return o

    def _binary_dilation(a, iterations=1, **kw):
        m = np.asarray(a).astype(bool)
        for _ in range(int(iterations)): m = _dil1(m)
        return m

    def _binary_erosion(a, iterations=1, **kw):
        m = np.asarray(a).astype(bool)
        for _ in range(int(iterations)): m = _ero1(m)
        return m

    def _binary_closing(a, iterations=1, **kw):
        return _binary_erosion(_binary_dilation(a, iterations), iterations)

    class _Uf:
        def __init__(s, n): s.p = np.arange(n)
        def trova(s, x):
            p = s.p
            while p[x] != x: p[x] = p[p[x]]; x = p[x]
            return x
        def unisci(s, a, b):
            ra, rb = s.trova(a), s.trova(b)
            if ra != rb: s.p[max(ra, rb)] = min(ra, rb)

    def _etichetta(m):
        """componenti 4-connesse di una maschera: matrice di etichette (0 = sfondo) e numero. Per righe di pixel (run) + unione."""
        H, W = m.shape; lab = np.zeros(m.shape, np.int64)
        pad = np.zeros((H, W + 2), np.int8); pad[:, 1:-1] = m; d = np.diff(pad, axis=1)
        ry, rs = np.nonzero(d == 1); ry2, re = np.nonzero(d == -1)       # inizio e fine (esclusa) per riga, in ordine di riga
        n = len(ry); uf = _Uf(n)
        if n:
            prima = np.searchsorted(ry, np.arange(H + 1), side='left')    # indici dei run di ogni riga
            for y in range(1, H):
                a0, a1 = prima[y - 1], prima[y]; b0, b1 = prima[y], prima[y + 1]
                if a0 == a1 or b0 == b1: continue
                for j in range(b0, b1):                                    # run della riga y che toccano run della riga y-1
                    lo = np.searchsorted(re[a0:a1], rs[j], side='right') + a0   # primo run sopra con fine > inizio
                    k = lo
                    while k < a1 and rs[k] < re[j]: uf.unisci(j, k); k += 1
            radici = np.array([uf.trova(i) for i in range(n)]); _, nuovo = np.unique(radici, return_inverse=True); nuovo += 1
            for i in range(n): lab[ry[i], rs[i]:re[i]] = nuovo[i]
            return lab, int(nuovo.max())
        return lab, 0

    def _binary_fill_holes(a, **kw):
        m = np.asarray(a).astype(bool); fondo = ~m
        lab, n = _etichetta(fondo)
        if n == 0: return m.copy()
        bordo = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); bordo = bordo[bordo > 0]
        esterno = np.isin(lab, bordo) & fondo
        return ~esterno

    # ───────────────────────── trasformata delle distanze (Maurer, come scipy) ─────────────────────────
    def _edt_indici(a):
        """indici (iy, ix) del pixel NULLO piu' vicino per ogni pixel (a != 0 = da riempire). Stessa pila e stessi pareggi di
        scipy.ndimage.distance_transform_edt (ni_morphology.c, _VoronoiFT), eseguita su tutte le righe insieme."""
        m = np.asarray(a) != 0; H, W = m.shape
        zero = ~m
        # fase 1: per colonna, il pixel nullo piu' vicino; a pari distanza vince quello con indice piu' basso (sopra)
        riga = np.arange(H)[:, None]
        sopra = np.where(zero, riga, -1); sopra = np.maximum.accumulate(sopra, axis=0)
        sotto = np.where(zero, riga, H + H); sotto = np.minimum.accumulate(sotto[::-1], axis=0)[::-1]
        ds = np.where(sopra >= 0, riga - sopra, np.iinfo(np.int64).max // 4); db = np.where(sotto < H, sotto - riga, np.iinfo(np.int64).max // 4)
        fr = np.where(ds <= db, sopra, sotto); colvalida = zero.any(axis=0)
        cols = np.nonzero(colvalida)[0]
        if len(cols) == 0: raise ValueError('nessun pixel nullo')
        Yr = np.arange(H); fr = fr.astype(np.int64)
        # fase 2: per riga, sulle colonne valide, pila della trasformata di Maurer
        G = np.zeros((H, len(cols)), np.int64); L = np.full(H, -1, np.int64)
        for ii in cols:
            fd = float(ii); wR = (fr[:, ii] - Yr).astype(np.float64) ** 2
            while True:
                att = np.nonzero(L >= 1)[0]
                if len(att) == 0: break
                idx1 = G[att, L[att]]; idx2 = G[att, L[att] - 1]
                f1 = idx1.astype(np.float64); a_ = f1 - idx2.astype(np.float64); b_ = fd - f1; c_ = a_ + b_
                uR = (fr[att, idx2] - att).astype(np.float64) ** 2; vR = (fr[att, idx1] - att).astype(np.float64) ** 2
                esci = (c_ * vR - b_ * uR - a_ * wR[att] - a_ * b_ * c_) <= 0.0
                togli = att[~esci]
                if len(togli) == 0: break
                L[togli] -= 1
            L += 1; G[Yr, L] = ii
        maxl = L.copy()  # dopo l'ultimo ++l, L e' l'indice dell'ultimo; (maxl = l)
        l = np.zeros(H, np.int64); iy = np.zeros((H, W), np.int64); ix = np.zeros((H, W), np.int64)
        for ii in range(W):
            def delta(ll):
                col = G[Yr, ll]; return (fr[Yr, col] - Yr).astype(np.float64) ** 2 + (col - ii).astype(np.float64) ** 2
            d1 = delta(l)
            while True:
                pu = np.nonzero(l < maxl)[0]
                if len(pu) == 0: break
                d2 = np.zeros(H); d2[pu] = delta(np.minimum(l + 1, maxl))[pu]
                avanza = np.zeros(H, bool); avanza[pu] = d1[pu] > d2[pu]
                if not avanza.any(): break
                d1 = np.where(avanza, d2, d1); l = l + avanza
            col = G[Yr, l]; iy[:, ii] = fr[Yr, col]; ix[:, ii] = col
        return iy.astype(np.int32), ix.astype(np.int32)

    def _distance_transform_edt(a, return_distances=True, return_indices=False, **kw):
        iy, ix = _edt_indici(a); H, W = iy.shape
        y, x = np.mgrid[0:H, 0:W]
        dist = np.sqrt(((iy - y).astype(np.float64)) ** 2 + ((ix - x).astype(np.float64)) ** 2)
        if return_distances and return_indices: return dist, np.stack([iy, ix])
        if return_indices: return np.stack([iy, ix])
        return dist

    # ───────────────────────── interpolazione lineare ─────────────────────────
    def _lineare(img, ys, xs, nearest):
        H, W = img.shape
        if nearest: ys = np.clip(ys, 0, H - 1); xs = np.clip(xs, 0, W - 1)
        y0 = np.floor(ys).astype(np.int64); x0 = np.floor(xs).astype(np.int64)
        fy = ys - y0; fx = xs - x0
        y1 = np.minimum(y0 + 1, H - 1); x1 = np.minimum(x0 + 1, W - 1)
        wy0 = 1.0 - fy; wy1 = fy; wx0 = 1.0 - fx; wx1 = fx
        v = img.astype(np.float64)
        t = (v[y0, x0] * wy0) * wx0
        t = t + (v[y0, x1] * wy0) * wx1
        t = t + (v[y1, x0] * wy1) * wx0
        t = t + (v[y1, x1] * wy1) * wx1
        return t.astype(img.dtype)

    def _map_coordinates(img, coords, order=1, mode='constant', **kw):
        assert order == 1
        ys = np.asarray(coords[0], np.float64); xs = np.asarray(coords[1], np.float64)
        forma = ys.shape
        return _lineare(np.asarray(img), ys.ravel(), xs.ravel(), mode == 'nearest').reshape(forma)

    def _zoom(img, zoom, order=1, **kw):
        assert order == 1
        a = np.asarray(img); H, W = a.shape
        z = (zoom, zoom) if np.isscalar(zoom) else tuple(zoom)
        oh, ow = int(round(H * z[0])), int(round(W * z[1]))
        zy = (H - 1) / (oh - 1) if oh > 1 else 0.0; zx = (W - 1) / (ow - 1) if ow > 1 else 0.0
        ys = np.arange(oh) * zy; xs = np.arange(ow) * zx
        # a tratti (separabile come in scipy): un asse alla volta
        v = a.astype(np.float64)
        y0 = np.floor(ys).astype(np.int64); fy = ys - y0; y1 = np.minimum(y0 + 1, H - 1)
        x0 = np.floor(xs).astype(np.int64); fx = xs - x0; x1 = np.minimum(x0 + 1, W - 1)
        t = (v[np.ix_(y0, x0)] * (1.0 - fy)[:, None]) * (1.0 - fx)[None, :]
        t = t + (v[np.ix_(y0, x1)] * (1.0 - fy)[:, None]) * fx[None, :]
        t = t + (v[np.ix_(y1, x0)] * fy[:, None]) * (1.0 - fx)[None, :]
        t = t + (v[np.ix_(y1, x1)] * fy[:, None]) * fx[None, :]
        return t.astype(a.dtype)

    class ndi:                                                  # stesso nome dello spazio di scipy.ndimage
        uniform_filter = staticmethod(_uniform_filter)
        gaussian_filter = staticmethod(_gaussian_filter)
        binary_dilation = staticmethod(_binary_dilation)
        binary_erosion = staticmethod(_binary_erosion)
        binary_closing = staticmethod(_binary_closing)
        binary_fill_holes = staticmethod(_binary_fill_holes)
        distance_transform_edt = staticmethod(_distance_transform_edt)
        map_coordinates = staticmethod(_map_coordinates)
        zoom = staticmethod(_zoom)

    # ───────────────────────── kd-tree (forza bruta a blocchi + ordine delle foglie di scipy) ─────────────────────────
    def _ordine_foglie(dati, foglia=16):
        """la permutazione `indices` che cKDTree(dati) (leafsize 16, balanced_tree, compact_nodes: i default) costruisce, con lo stesso
        std::nth_element (introselect di libstdc++) e lo stesso std::partition. Serve SOLO a decidere i pareggi: due punti identici
        stanno nella stessa foglia e, a distanza uguale, scipy tiene il primo che incontra scorrendola (confronto stretto «d < limite»)."""
        n, m = dati.shape; ind = list(range(n)); col = [dati[:, d].tolist() for d in range(m)]

        def nth_element(first, nth, last, k):
            def comp(a, b): return k[a] < k[b]
            def lg(x): return x.bit_length() - 1
            depth = lg(last - first) * 2
            while last - first > 3:
                if depth == 0: raise NotImplementedError('introselect: ricaduta sull\'heap (mai vista su queste teste)')
                depth -= 1
                # __unguarded_partition_pivot: mediana di tre portata in testa, poi partizione senza guardie
                mid = first + (last - first) // 2; a, b, c = first + 1, mid, last - 1
                if comp(ind[a], ind[b]):
                    if comp(ind[b], ind[c]): r = b
                    elif comp(ind[a], ind[c]): r = c
                    else: r = a
                elif comp(ind[a], ind[c]): r = a
                elif comp(ind[b], ind[c]): r = c
                else: r = b
                ind[first], ind[r] = ind[r], ind[first]
                i, j = first + 1, last; piv = ind[first]
                while True:
                    while comp(ind[i], piv): i += 1
                    j -= 1
                    while comp(piv, ind[j]): j -= 1
                    if not i < j: break
                    ind[i], ind[j] = ind[j], ind[i]; i += 1
                cut = i
                if cut <= nth: first = cut
                else: last = cut
            # __insertion_sort
            for i in range(first + 1, last):
                v = ind[i]
                if comp(v, ind[first]):
                    ind[first + 1:i + 1] = ind[first:i]; ind[first] = v
                else:
                    j = i - 1
                    while comp(v, ind[j]): ind[j + 1] = ind[j]; j -= 1
                    ind[j + 1] = v

        def partizione(first, last, d, pivot):                    # std::partition(!(x >= pivot)) per iteratori bidirezionali
            k = col[d]
            while True:
                while True:
                    if first == last: return first
                    if not (k[ind[first]] >= pivot): first += 1
                    else: break
                last -= 1
                while True:
                    if first == last: return first
                    if k[ind[last]] >= pivot: last -= 1
                    else: break
                ind[first], ind[last] = ind[last], ind[first]; first += 1

        def costruisci(start, end):
            if end - start <= foglia: return
            sub = dati[ind[start:end]]; maxes = sub.max(0); mins = sub.min(0)
            d = 0; size = 0.0
            for i in range(m):
                if maxes[i] - mins[i] > size: d = i; size = maxes[i] - mins[i]
            if maxes[d] == mins[d]: return
            k = col[d]; np_ = end - start; mid = start + np_ // 2
            nth_element(start, mid, end, k)
            split = k[ind[mid]]; p = partizione(start, mid, d, split)
            if p == start:
                mi = min(range(start, end), key=lambda q: (k[ind[q]], q)); split = float(np.nextafter(k[ind[mi]], np.inf)); p = partizione(start, end, d, split)
            elif p == end:
                ma = max(range(start, end), key=lambda q: (k[ind[q]], -q)); split = k[ind[ma]]; p = partizione(start, end, d, split)
            if p == start or p == end: raise NotImplementedError('kd-tree: nodo con coordinate uguali')
            costruisci(start, p); costruisci(p, end)

        costruisci(0, n)
        return np.array(ind, np.int64)

    class cKDTree:
        def __init__(s, dati):
            s.dati = np.ascontiguousarray(dati, dtype=np.float64); s.n = len(s.dati)
            s.pos = None                                          # posizione di ogni punto nell'array delle foglie (calcolata solo se serve a un pareggio)

        def _posizioni(s):
            if s.pos is None:
                o = _ordine_foglie(s.dati) if s.n > 16 else np.arange(s.n)
                s.pos = np.empty(s.n, np.int64); s.pos[o] = np.arange(s.n)
            return s.pos

        def _d2(s, q):
            q = np.asarray(q, np.float64)
            return ((q[:, None, :] - s.dati[None, :, :]) ** 2).sum(2)

        def query(s, x, k=1):
            x = np.asarray(x, np.float64); sola = x.ndim == 1
            q = x[None, :] if sola else x
            kk = min(k, s.n); D = []; I = []
            for a in range(0, len(q), 256):
                d2 = s._d2(q[a:a + 256])
                ordine = np.argsort(d2, axis=1, kind='stable')[:, :kk]               # a pari distanza: indice piu' basso...
                dk = np.take_along_axis(d2, ordine, 1)
                # ...salvo i pareggi veri (stessa distanza fra i primi k e il resto, o fra i primi k): li decide l'ordine delle foglie di scipy
                if kk < s.n: ambigui = (dk[:, -1] == np.partition(d2, kk, axis=1)[:, kk]) | (np.diff(dk, axis=1) == 0).any(1) if kk > 1 else (np.diff(np.sort(d2, axis=1)[:, :2], axis=1)[:, 0] == 0)
                else: ambigui = (np.diff(dk, axis=1) == 0).any(1) if kk > 1 else np.zeros(len(dk), bool)
                if os.environ.get('CPM_NO_G776'): ambigui = np.zeros(len(ambigui), bool)      # braccio rosso del guardiano senza-scipy-776: pareggi all'indice piu' basso
                for r in np.nonzero(ambigui)[0]:
                    pos = s._posizioni(); ordine[r] = np.lexsort((pos, d2[r]))[:kk]; dk[r] = d2[r][ordine[r]]
                D.append(dk); I.append(ordine)
            d = np.sqrt(np.concatenate(D)); i = np.concatenate(I)
            if k == 1: d, i = d[:, 0], i[:, 0]
            elif kk < k:
                d = np.concatenate([d, np.full((len(d), k - kk), np.inf)], 1); i = np.concatenate([i, np.full((len(i), k - kk), s.n)], 1)
            return (d[0], i[0]) if sola else (d, i)

        def query_ball_point(s, x, r):
            d2 = s._d2(np.asarray(x, np.float64)[None, :])[0]
            return list(np.nonzero(d2 <= r * r)[0])

        def query_pairs(s, r):
            coppie = set(); r2 = r * r
            for a in range(0, s.n, 256):
                d2 = s._d2(s.dati[a:a + 256]); ii, jj = np.nonzero(d2 <= r2)
                for i, j in zip(ii + a, jj):
                    if i < j: coppie.add((int(i), int(j)))
            return coppie

    # ───────────────────────── matrici sparse ─────────────────────────
    class csr_matrix:
        """solo il necessario: prodotto con un vettore/matrice, somma di riga, selezione di righe e colonne.
        Dati ordinati per (riga, colonna) e duplicati sommati, come dopo coo_matrix(...).tocsr() di scipy: il prodotto somma
        in quell'ordine, quindi i risultati sono gli stessi fino all'ultimo bit."""
        def __init__(s, r, c, v, shape):
            s.shape = shape; o = np.lexsort((c, r)); r, c, v = r[o], c[o], v[o]
            if len(r) > 1:
                nuovo = np.r_[True, (r[1:] != r[:-1]) | (c[1:] != c[:-1])]
                if not nuovo.all():
                    g = np.cumsum(nuovo) - 1; vv = np.zeros(nuovo.sum()); np.add.at(vv, g, v); r, c, v = r[nuovo], c[nuovo], vv
            s.r, s.c, s.v = r, c, v.astype(np.float64)

        def __matmul__(s, x):
            x = np.asarray(x, np.float64)
            if x.ndim == 1: return np.bincount(s.r, weights=s.v * x[s.c], minlength=s.shape[0])
            return np.stack([np.bincount(s.r, weights=s.v * x[s.c, k], minlength=s.shape[0]) for k in range(x.shape[1])], axis=1)

        def sum(s, asse):
            assert asse == 1
            return np.bincount(s.r, weights=s.v, minlength=s.shape[0])[:, None]

        def __getitem__(s, k):
            if isinstance(k, tuple):                             # A[:, idx]
                idx = np.asarray(k[1]); pos = -np.ones(s.shape[1], np.int64); pos[idx] = np.arange(len(idx)); nc = pos[s.c]; ok = nc >= 0
                return csr_matrix(s.r[ok], nc[ok], s.v[ok], (s.shape[0], len(idx)))
            idx = np.asarray(k); pos = -np.ones(s.shape[0], np.int64); pos[idx] = np.arange(len(idx)); nr = pos[s.r]; ok = nr >= 0
            return csr_matrix(nr[ok], s.c[ok], s.v[ok], (len(idx), s.shape[1]))

    class coo_matrix:
        def __init__(s, arg, shape):
            s.v, (s.r, s.c) = arg; s.shape = shape
            s.v = np.asarray(s.v, np.float64); s.r = np.asarray(s.r, np.int64); s.c = np.asarray(s.c, np.int64)

        def tocsr(s): return csr_matrix(s.r, s.c, s.v, s.shape)

    def dijkstra(G, indices=None, min_only=False, **kw):
        assert min_only
        n = G.shape[0]; ptr = np.zeros(n + 1, np.int64); np.add.at(ptr, G.r + 1, 1); ptr = np.cumsum(ptr)
        col = G.c.tolist(); val = G.v.tolist(); pt = ptr.tolist()
        dist = [float('inf')] * n; h = []
        for i in np.atleast_1d(indices).tolist(): dist[i] = 0.0; h.append((0.0, i))
        heapq.heapify(h)
        while h:
            d, u = heapq.heappop(h)
            if d > dist[u]: continue
            for e in range(pt[u], pt[u + 1]):
                v = col[e]; nd = d + val[e]
                if nd < dist[v]: dist[v] = nd; heapq.heappush(h, (nd, v))
        return np.array(dist)

    def connected_components(A, directed=False, **kw):
        n = A.shape[0]; uf = _Uf(n)
        for a, b in zip(A.r.tolist(), A.c.tolist()): uf.unisci(a, b)
        radici = np.array([uf.trova(i) for i in range(n)])
        _, prima = np.unique(radici, return_index=True)                   # etichette nell'ordine del primo nodo (come scipy)
        ordine = np.argsort(prima); rango = np.empty(len(prima), np.int64); rango[ordine] = np.arange(len(prima))
        _, inv = np.unique(radici, return_inverse=True)
        return len(prima), rango[inv].astype(np.int32)
