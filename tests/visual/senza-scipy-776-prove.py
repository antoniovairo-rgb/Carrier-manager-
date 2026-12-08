#!/usr/bin/env python3
"""[giro 776 · PO-971] Confronto funzione per funzione fra tools/scipy_lite776.py (ripiego) e scipy vero, su dati casuali con seme fisso.
Esce 0 solo se TUTTE le funzioni usate da teste-470 danno lo stesso risultato bit per bit (i due casi in virgola mobile a 64 bit si
confrontano a 1e-15: scipy somma con l'ordine della sua libreria nativa; i casi a 32 bit, gli unici che le teste usano, sono identici).
Esce 77 se scipy non c'e' (nessun giudizio possibile: lo dice il guardiano)."""
import os, sys
os.environ['CPM_SENZA_SCIPY'] = '1'
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools'))
import numpy as np
import scipy_lite776 as L
try:
    from scipy import ndimage as ndi
    from scipy.spatial import cKDTree as K
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import dijkstra, connected_components
except ImportError:
    print('scipy assente: confronto non possibile'); sys.exit(77)
assert not L.HA_SCIPY
rng = np.random.default_rng(1); male = []
def eq(nome, a, b, tol=0.0):
    a = np.asarray(a); b = np.asarray(b)
    ok = a.shape == b.shape and (np.array_equal(a, b) if tol == 0 else np.abs(a.astype(float) - b.astype(float)).max() <= tol)
    if not ok: male.append(nome)
    print(('ok    ' if ok else 'DIVERSO ') + nome)
D = rng.random((300, 260)) > 0.55; x = D.astype(np.float32); y = rng.random((300, 260)).astype(np.float32); z = rng.random((200, 220))
eq('uniform_filter 81 f32', ndi.uniform_filter(x, 81), L.ndi.uniform_filter(x, 81)); eq('uniform_filter 7 f32', ndi.uniform_filter(x, 7), L.ndi.uniform_filter(x, 7))
for sg in (0.8, 1.1, 2, 2.5, 3.5, 24, 40): eq('gaussian_filter %s f32' % sg, ndi.gaussian_filter(y, sg), L.ndi.gaussian_filter(y, sg))
eq('gaussian_filter 5 f64 (tol 1e-15)', ndi.gaussian_filter(z, 5), L.ndi.gaussian_filter(z, 5), 1e-15)
for it in (5, 20): eq('binary_dilation %d' % it, ndi.binary_dilation(D, iterations=it), L.ndi.binary_dilation(D, iterations=it))
B = ndi.uniform_filter(x, 9) > 0.5
eq('binary_closing 6', ndi.binary_closing(B, iterations=6), L.ndi.binary_closing(B, iterations=6)); eq('binary_fill_holes', ndi.binary_fill_holes(B), L.ndi.binary_fill_holes(B))
for nome, M in (('sparsi', rng.random((200, 200)) > 0.97), ('isole', ndi.uniform_filter(x, 15) > 0.47)):
    d0, i0 = ndi.distance_transform_edt(~M, return_indices=True); d1, i1 = L.ndi.distance_transform_edt(~M, return_indices=True)
    eq('distance_transform_edt distanze ' + nome, d0, d1); eq('distance_transform_edt indici ' + nome, i0, i1)
ys = rng.random(5000) * 299; xs = rng.random(5000) * 259
eq('map_coordinates f32', ndi.map_coordinates(y, [ys, xs], order=1), L.ndi.map_coordinates(y, [ys, xs], order=1))
ys = rng.random((50, 60)) * 192 - 6; xs = rng.random((50, 60)) * 210 - 6
eq('map_coordinates nearest f64 (tol 1e-15)', ndi.map_coordinates(z, [ys, xs], order=1, mode='nearest'), L.ndi.map_coordinates(z, [ys, xs], order=1, mode='nearest'), 1e-15)
eq('zoom 4 f32', ndi.zoom(y[:64, :64], 4, order=1), L.ndi.zoom(y[:64, :64], 4, order=1)); eq('zoom 4 f64', ndi.zoom(z[:64, :64], 4, order=1), L.ndi.zoom(z[:64, :64], 4, order=1))
P = rng.random((2000, 3)); P[100] = P[7]; P[500] = P[7]; Q = rng.random((300, 3)); Q[:5] = P[[7, 100, 500, 3, 9]]
t0 = K(P); t1 = L.cKDTree(P)
a = t0.query(Q); b = t1.query(Q); eq('cKDTree.query k=1 distanze', a[0], b[0]); eq('cKDTree.query k=1 indici (compresi i punti doppi)', a[1], b[1])
a = t0.query(Q, k=6); b = t1.query(Q, k=6); eq('cKDTree.query k=6 distanze', a[0], b[0]); eq('cKDTree.query k=6 indici (query senza punti doppi)', a[1][5:], b[1][5:]); eq('cKDTree.query k=6 indici (punti doppi: stesso insieme; l\'ordine fra pari non e\' definito)', np.sort(a[1][:5], 1), np.sort(b[1][:5], 1))
eq('cKDTree.query_pairs', sorted(t0.query_pairs(1e-5)), sorted(t1.query_pairs(1e-5))); eq('cKDTree.query_ball_point', sorted(t0.query_ball_point(P[3], 0.2)), sorted(t1.query_ball_point(P[3], 0.2)))
n = 3000; e = rng.integers(0, n, (9000, 2)); e = e[e[:, 0] != e[:, 1]]; e = np.unique(np.sort(e, axis=1), axis=0); w = rng.random(len(e)) + 0.1
r_ = np.r_[e[:, 0], e[:, 1]]; c_ = np.r_[e[:, 1], e[:, 0]]
A0 = coo_matrix((np.ones(len(e) * 2), (r_, c_)), shape=(n, n)).tocsr(); A1 = L.coo_matrix((np.ones(len(e) * 2), (r_, c_)), shape=(n, n)).tocsr()
G0 = coo_matrix((np.r_[w, w], (r_, c_)), shape=(n, n)).tocsr(); G1 = L.coo_matrix((np.r_[w, w], (r_, c_)), shape=(n, n)).tocsr()
v = rng.random(n); V = rng.random((n, 3))
eq('csr @ vettore', A0 @ v, A1 @ v); eq('csr @ matrice', A0 @ V, A1 @ V); eq('csr.sum(1)', np.asarray(A0.sum(1)).ravel(), np.asarray(A1.sum(1)).ravel())
src = rng.integers(0, n, 50); eq('dijkstra min_only', dijkstra(G0, indices=src, min_only=True), L.dijkstra(G1, indices=src, min_only=True))
idx = np.unique(rng.integers(0, n, 800)); n0, l0 = connected_components(A0[idx][:, idx], directed=False); n1, l1 = L.connected_components(A1[idx][:, idx], directed=False)
eq('connected_components numero', n0, n1); eq('connected_components etichette', l0, l1)
print('RISULTATO: %d funzioni diverse%s' % (len(male), (' · ' + ', '.join(male)) if male else '')); sys.exit(1 if male else 0)
