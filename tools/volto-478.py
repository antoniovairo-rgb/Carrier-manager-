#!/usr/bin/env python3
"""[giro 478 · PO-702/703] LETTURA ROBUSTA DI UN RITRATTO ESTERNO (un selfie) per la testa 3D.
La lettura del giro 467 (tools/teste-467.py) e' fatta per le figurine: mezzo busto al centro, fondo chiaro uniforme, volto di misura nota.
Su un selfie (volto grande, fondo con oggetti, luce di lato, ripresa un po' dal basso) scambiava le sopracciglia per gli occhi e il volto
3D usciva con gli occhi sulla fronte. Questo strumento, con soli numpy e Pillow e senza reti neurali:
  1) TROVA il volto dovunque sia e di qualunque misura: confronto (correlazione normalizzata) con il VOLTO MEDIO delle nostre figurine
     (tools/volto-478-media.png: media di ~990 figurine allineate sugli occhi del catalogo, dalla fronte al mento) su piu' scale e
     inclinazioni. Il confronto si fa sul contrasto LOCALE (tolta la luce larga): la luce di lato e il fondo non lo spostano, e il modello
     contiene sopracciglia, occhi, naso e bocca insieme, quindi le sopracciglia non possono passare per occhi;
  2) NORMALIZZA: ruota, scala e sposta finche' gli occhi stanno dove stanno nelle figurine (asse a 500, riga a 360, distanza 172
     millesimi), toglie la pendenza orizzontale della luce misurata sulle due guance, sostituisce il FONDO (modello a piu' colori preso dal
     bordo alto; resta solo cio' che e' collegato al volto: quadri e oggetti staccati dalla testa spariscono) con il chiaro delle figurine;
  3) OCCHI O SOPRACCIGLIA: le iridi si cercano attorno alla riga del modello (scuro rispetto alla guancia sotto quell'occhio, pesato col
     contrasto orizzontale: un sopracciglio e' una fascia uniforme, un occhio ha sclera e iride); poi `riga_occhi` guarda se SOTTO c'e'
     un'altra coppia «da occhi»: se c'e', gli occhi sono quella (era il mostro del selfie). L'inclinazione resta quella del modello;
  3b) LEGGE la riga del catalogo sull'immagine normalizzata con lo stesso codice delle figurine (teste-467.leggi), ma con asse, misura,
     riga degli occhi e pupille GIA' TROVATI (argomento `forza`); se la chioma tocca il bordo alto, rifa' tutto piu' piccolo;
  4) RIFIUTA, invece di consegnare un mostro, quando la lettura non e' affidabile (vedi MOTIVI): volto non trovato o tagliato, testa
     inclinata, luce troppo laterale, proporzioni fuori dagli intervalli misurati sulle 1.000 figurine (allargati del margine MARGINE),
     bocca sul bordo della finestra, fondo che entra nella testa.
Uso:
  python3 -B tools/volto-478.py /percorso/ritratto.jpg [--capelli "corti"] [--barba] [--png /cartella/fuori/normalizzata.png] [--b64]
      stampa una riga JSON: {ok, motivo, messaggio, riga, fiducia, punti (pixel dell'immagine data), misure, png_b64 (con --b64)}
  python3 -B tools/volto-478.py --costruisci     rifa' tools/volto-478-media.png dalle figurine (deterministico)
  CPM_NO_G478=1  → lettura del giro 474: teste-467.leggi sull'immagine cosi' com'e', nessun controllo, nessun rifiuto (braccio rosso).
Limite dichiarato: provato solo su figurine nostre e loro trasformazioni (tests/visual/volto-478-prove.py); nessun selfie vero."""
import base64, importlib.util, io, json, os, sys
import numpy as np
from PIL import Image

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUI = os.path.dirname(os.path.abspath(__file__))
MEDIA = os.path.join(QUI, 'volto-478-media.png')
CAN = dict(cx=500.0, oy=360.0, iod=172.0)          # millesimi: mediane delle 1.000 figurine (493 · 360 · 172), asse portato al centro
KAPPA = 1.137                                      # distanza fra le IRIDI / distanza «pupille» del catalogo (mediana su 205 figurine concordi; va da 1,02 a 1,28)
BOCCA = (0.98, 1.72)                               # finestra della bocca in distanze «pupille» del catalogo (teste-467 da solo: 1,13-1,47)
L = 512                                            # lato dell'immagine normalizzata (quello che legge teste-467 e che cuoce il banco)
FONDO = (236, 233, 229)                            # il chiaro mediano del fondo delle figurine (ece9e5)
T2 = 40                                            # distanza fra gli occhi (pixel) nel modello fine; quello grosso e' la meta'
RX, RY0, RY1 = 1.1, 0.75, 1.75                      # il modello copre ±1,1 distanze-pupille di lato, da 0,75 sopra a 1,75 sotto gli occhi
MARGINE = 0.10                                     # allargamento degli intervalli empirici (10 % per parte)
# intervalli misurati su 500 figurine (una si' e una no) con QUESTA lettura (python3 tools/volto-478.py --intervalli), percentili 0,5 e 99,5;
# unita': distanze «pupille» del catalogo (cima = cima→occhi diviso occhi→bocca)
INTERVALLI = {'bocca': [1.129, 1.414], 'cima': [1.044, 1.782], 'larg_occhi': [2.401, 3.239], 'larg_bocca': [1.896, 2.628], 'sagoma_alta': [0.877, 1.796]}
SOGLIE = dict(ncc=0.42, rollio=10.0, luce=0.95, luce_corr=0.70, conferma=0.36, sposta=0.19, massa=0.004, perde=0.06)
MOTIVI = {
    'volto': 'non trovo un volto di fronte: scatta piu\' frontale, a viso scoperto, con luce uniforme',
    'tagliato': 'il volto e\' troppo vicino al bordo o tagliato: allontana il telefono e lascia spazio attorno alla testa',
    'cima': 'la testa e\' tagliata in alto: lascia spazio sopra i capelli',
    'rollio': 'la testa e\' inclinata: tienila dritta e scatta di fronte',
    'luce': 'la luce viene troppo di lato (mezza faccia in ombra): mettiti di fronte alla luce',
    'occhi': 'non leggo gli occhi in modo affidabile: scatta piu\' frontale, con luce uniforme e senza occhiali scuri',
    'bocca': 'non leggo la bocca in modo affidabile: scatta piu\' frontale, all\'altezza degli occhi (non dal basso ne\' dall\'alto)',
    'proporzioni': 'le proporzioni del volto non tornano (ripresa dal basso o dall\'alto, o volto non di fronte): scatta all\'altezza degli occhi',
    'fondo': 'non separo la testa dal fondo: scatta davanti a un muro chiaro e uniforme, senza oggetti dietro la testa',
}


def _t467():
    sp = importlib.util.spec_from_file_location('t467', os.path.join(QUI, 'teste-467.py')); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m


def sfoca(a, r):
    """sfocatura a scatola ripetuta due volte (≈ gaussiana), bordi ripetuti"""
    r = int(max(1, round(r)))
    for _ in range(2):
        for ax in (0, 1):
            p = np.concatenate([np.repeat(np.take(a, [0], axis=ax), r + 1, axis=ax), a, np.repeat(np.take(a, [-1], axis=ax), r, axis=ax)], axis=ax)
            c = np.cumsum(p, axis=ax, dtype=np.float64)
            n = a.shape[ax]
            a = ((np.take(c, range(2 * r + 1, 2 * r + 1 + n), axis=ax) - np.take(c, range(0, n), axis=ax)) / (2 * r + 1)).astype(np.float32)
    return a


def locale(lum, sig):
    """contrasto locale: tolta la luce larga, diviso per lo scarto locale (la luce di lato e l'esposizione non contano)"""
    m = sfoca(lum, sig); d = lum - m; v = np.sqrt(sfoca(d * d, sig))
    return d / (v + 6.0)


def lum_di(a):
    return a.astype(np.float32) @ np.array([0.299, 0.587, 0.114], np.float32)


def _modello():
    if not os.path.exists(MEDIA): raise SystemExit('manca tools/volto-478-media.png: python3 tools/volto-478.py --costruisci')
    t2 = np.asarray(Image.open(MEDIA).convert('L')).astype(np.float32)
    t1 = t2.reshape(t2.shape[0] // 2, 2, t2.shape[1] // 2, 2).mean(axis=(1, 3))
    out = []
    for t in (t1, t2):
        t = t - t.mean(); out.append(t / np.sqrt((t * t).sum()))
    return out


def _svelto(n):
    while True:
        m = n
        for p in (2, 3, 5):
            while m % p == 0: m //= p
        if m == 1: return n
        n += 1


def ncc(img, t):
    """correlazione normalizzata di img (gia' in contrasto locale) col modello t (media zero, norma uno). Ritorna la mappa valida."""
    H, W = img.shape; h, w = t.shape
    if H < h or W < w: return None
    S = (_svelto(H + h), _svelto(W + w)); F = np.fft.rfft2(img, s=S); G = np.fft.rfft2(t[::-1, ::-1], s=S)
    num = np.fft.irfft2(F * G, s=S)[h - 1:H, w - 1:W]
    c1 = np.pad(np.cumsum(np.cumsum(img, axis=0, dtype=np.float64), axis=1), ((1, 0), (1, 0)))
    c2 = np.pad(np.cumsum(np.cumsum(img * img, axis=0, dtype=np.float64), axis=1), ((1, 0), (1, 0)))
    box = lambda c: c[h:, w:] - c[:-h, w:] - c[h:, :-w] + c[:-h, :-w]
    s1 = box(c1); s2 = box(c2); den = np.sqrt(np.maximum(s2 - s1 * s1 / (h * w), 1e-6))
    return (num / den).astype(np.float32)


def _vista(imL, s, rot, ti):
    """l'immagine in grigio ridotta di s e ruotata di rot gradi attorno al centro, con un bordo ripetuto; ritorna (contrasto locale, funzione
    che riporta un punto della vista nei pixel dell'immagine data)"""
    W, H = imL.size; w, h = max(8, int(round(W * s))), max(8, int(round(H * s)))
    sm = imL.resize((w, h), Image.BILINEAR)
    pad = int(ti * 0.9); a = np.pad(np.asarray(sm), pad, mode='edge')
    th = np.radians(rot); c, sn = np.cos(th), np.sin(th); hh, ww = a.shape; cx, cy = (ww - 1) / 2.0, (hh - 1) / 2.0
    if abs(rot) > 1e-6:
        # uscita → ingresso: p_in = C + R(th)·(p_out − C)
        a = np.asarray(Image.fromarray(a).transform((ww, hh), Image.AFFINE, (c, -sn, cx - c * cx + sn * cy, sn, c, cy - sn * cx - c * cy), Image.BILINEAR, fillcolor=int(a.mean())))
    def indietro(x, y):
        xi = cx + c * (x - cx) - sn * (y - cy); yi = cy + sn * (x - cx) + c * (y - cy)
        return ((xi - pad) + 0.5) / s - 0.5, ((yi - pad) + 0.5) / s - 0.5
    return locale(a.astype(np.float32), ti * 0.5), indietro


def trova(im):
    """cerca il volto: ritorna dict(ncc, occhi sx, occhi dx (pixel dell'immagine), rollio) oppure None"""
    t1, t2 = _modello(); imL = im.convert('L'); W, H = imL.size; lato = min(W, H)
    best = None; ti = T2 // 2
    iod = lato * 0.075; dritte = []
    def prova(iod, rot):
        v, ind = _vista(imL, ti / iod, rot, ti); m = ncc(v, t1)
        return -1.0 if m is None else float(m.max())
    while iod <= lato * 0.60:
        dritte.append((prova(iod, 0), iod, 0)); iod *= 1.09
    dritte.sort(reverse=True); best = dritte[0]
    for sc, iod, _ in dritte[:3]:               # le inclinazioni solo sulle tre scale migliori
        for rot in (-10, -5, 5, 10):
            c = (prova(iod, rot), iod, rot)
            if c[0] > best[0]: best = c
    if best[0] < 0: return None
    # fine: attorno al migliore, modello a doppia risoluzione
    sc0, iod0, rot0 = best; fine = None
    def fino(ki, rot):
        v, ind = _vista(imL, T2 / (iod0 * ki), rot, T2); m = ncc(v, t2)
        if m is None: return None
        k = int(np.argmax(m)); y, x = divmod(k, m.shape[1]); return (float(m[y, x]), iod0 * ki, rot, x, y, ind)
    # prima l'inclinazione alla scala trovata, poi la scala all'inclinazione migliore (12 viste invece di 40)
    for dr in (-5.25, -3.75, -2.25, -0.75, 0.75, 2.25, 3.75, 5.25):   # mai 0 esatto: senza ricampionamento l'immagine e' piu' nitida del modello medio e perde (misurato: inclinazione mediana +1,5° su figurine dritte)
        c = fino(1.0, rot0 + dr)
        if c and (fine is None or c[0] > fine[0]): fine = c
    if fine is None: return None
    for ki in (0.92, 0.96, 1.04, 1.08):
        c = fino(ki, fine[2])
        if c and c[0] > fine[0]: fine = c
    if fine is None: return None
    sc, iod, rot, x, y, ind = fine
    ex, ey = x + RX * T2, y + RY0 * T2          # centro degli occhi nella vista (il modello parte RX a sinistra e RY0 sopra)
    pl = ind(ex - T2 / 2.0, ey); pr = ind(ex + T2 / 2.0, ey)
    return dict(ncc=sc, ncc_grosso=sc0, pl=pl, pr=pr, rollio=float(rot))


def normalizza(im, pl, pr, iodc=None):
    """similitudine che porta le due pupille (pixel dell'immagine data) sulla posizione delle figurine. Ritorna immagine L×L, maschera
    «dentro l'immagine data», e la funzione normalizzata → data."""
    k = L / 1000.0; iodc = iodc or CAN['iod'] * k; ecx, ecy = CAN['cx'] * k, CAN['oy'] * k
    dx, dy = pr[0] - pl[0], pr[1] - pl[1]; iod = float(np.hypot(dx, dy)); th = float(np.arctan2(dy, dx)); r = iod / iodc
    mx, my = (pl[0] + pr[0]) / 2.0, (pl[1] + pr[1]) / 2.0; c, sn = np.cos(th) * r, np.sin(th) * r
    # se il volto e' molto piu' grande dell'uscita si riduce prima (niente scalettature)
    f = 1.0; src = im
    if r > 1.6:
        f = 1.0 / (r / 1.2); src = im.resize((max(8, int(round(im.size[0] * f))), max(8, int(round(im.size[1] * f)))), Image.LANCZOS)
    co = (c * f, -sn * f, (mx + 0.5) * f - 0.5 - f * (c * ecx - sn * ecy), sn * f, c * f, (my + 0.5) * f - 0.5 - f * (sn * ecx + c * ecy))
    out = src.transform((L, L), Image.AFFINE, co, Image.BICUBIC, fillcolor=FONDO)
    val = np.asarray(Image.new('L', src.size, 255).transform((L, L), Image.AFFINE, co, Image.NEAREST, fillcolor=0)) > 0
    def indietro(x, y): return mx + c * (x - ecx) - sn * (y - ecy), my + sn * (x - ecx) + c * (y - ecy)
    return np.asarray(out).astype(np.float32), val, indietro, dict(scala=r, rollio=float(np.degrees(th)))


def luce(a, val):
    """pendenza orizzontale della luce sulle due guance (logaritmo del rapporto destra/sinistra) e immagine corretta"""
    k = L / 1000.0; iod = CAN['iod'] * k; cx, oy = CAN['cx'] * k, CAN['oy'] * k; lum = lum_di(a)
    y0, y1 = int(oy + 0.55 * iod), int(oy + 1.00 * iod)
    def guancia(xa, xb):
        z = lum[y0:y1, int(min(xa, xb)):int(max(xa, xb))]; return float(np.median(z)) + 1.0
    gl, gr = guancia(cx - 0.90 * iod, cx - 0.45 * iod), guancia(cx + 0.45 * iod, cx + 0.90 * iod)
    d = float(np.log(gr / gl))
    if abs(d) < SOGLIE['luce_corr'] or abs(d) > SOGLIE['luce']: return a, d
    xs = np.clip((np.arange(L) - cx) / (1.35 * iod), -1.2, 1.2)
    return np.clip(a * np.exp(-d * xs)[None, :, None], 0, 255), d


def iridi(a, pl, pr):
    """i due occhi sull'immagine normalizzata, a partire dai punti attesi pl, pr (pixel): baricentro dello scuro rispetto alla pelle della
    guancia SOTTO quell'occhio (la luce di lato non conta), in una finestra che si ricentra (4 passi) e che non puo' salire alle sopracciglia.
    Ritorna (pl, pr, quanto si sono spostati in distanze-pupille, massa dello scuro)"""
    lum = lum_di(a); iod = float(pr[0] - pl[0]); out = []; sposta = 0.0; massa = 9e9; peso = 9e9
    # un sopracciglio e' una fascia scura UNIFORME in orizzontale; un occhio ha sclera, iride e angoli: bordi verticali. Lo scuro si pesa
    # col contrasto orizzontale locale, cosi' il sopracciglio (che dal basso si avvicina all'occhio) non tira su il baricentro.
    gx = np.zeros_like(lum); gx[:, 1:-1] = np.abs(lum[:, 2:] - lum[:, :-2]); gx = sfoca(gx, max(1, iod * 0.035))
    for (x0, y0) in (pl, pr):
        g = lum[int(y0 + 0.55 * iod):int(y0 + 1.0 * iod), int(x0 - 0.22 * iod):int(x0 + 0.22 * iod)]; rif = float(np.median(g)) if g.size else 128.0
        x, y = float(x0), float(y0); m = 0.0
        for _ in range(4):
            xa, xb, ya, yb = int(round(x - 0.30 * iod)), int(round(x + 0.30 * iod)), int(round(y0 - 0.11 * iod)), int(round(y0 + 0.11 * iod))   # in verticale la finestra NON si ricentra: ricentrandola saliva al sopracciglio (misurato: 11 % delle figurine)
            xa, ya = max(0, xa), max(0, ya); z = np.clip(rif * 0.80 - lum[ya:yb, xa:xb], 0, None) ** 2; m = float(z.sum()); z = z * gx[ya:yb, xa:xb]; mz = float(z.sum())
            if m < 1e-3: break
            if mz < 1e-6: break
            x = float((z.sum(axis=0) * np.arange(xa, xa + z.shape[1])).sum() / mz); y = float((z.sum(axis=1) * np.arange(ya, ya + z.shape[0])).sum() / mz)
            x = min(x0 + 0.20 * iod, max(x0 - 0.20 * iod, x)); y = min(y0 + 0.14 * iod, max(y0 - 0.14 * iod, y))
        out.append((x, y)); sposta = max(sposta, abs(x - x0) / iod, abs(y - y0) / iod); massa = min(massa, m / (iod * iod) / max(rif * rif, 1.0)); peso = min(peso, mz / (iod * iod) / max(rif ** 3, 1.0))
    return out[0], out[1], sposta, massa, peso


def riga_occhi(a, pl, pr):
    """OCCHI O SOPRACCIGLIA? Profilo verticale, nelle due finestre laterali, dello scuro pesato col contrasto orizzontale, da 0,40 distanze
    sopra a 0,40 sotto i punti dati. Fra i massimi forti (almeno il 40 % del piu' alto, in TUTTE E DUE le finestre) gli occhi sono il piu'
    BASSO: sopra gli occhi ci sono le sopracciglia, sotto solo la guancia. Ritorna lo scarto verticale (pixel) del massimo scelto."""
    lum = lum_di(a); iod = float(pr[0] - pl[0]); gx = np.zeros_like(lum); gx[:, 1:-1] = np.abs(lum[:, 2:] - lum[:, :-2]); gx = sfoca(gx, max(1, iod * 0.035))
    h = int(round(0.40 * iod)); prof = None
    for (x0, y0) in (pl, pr):
        g = lum[int(y0 + 0.55 * iod):int(y0 + 1.0 * iod), int(x0 - 0.22 * iod):int(x0 + 0.22 * iod)]; rif = float(np.median(g)) if g.size else 128.0
        ya, yb, xa, xb = int(round(y0)) - h, int(round(y0)) + h + 1, int(round(x0 - 0.30 * iod)), int(round(x0 + 0.30 * iod))
        if ya < 0 or yb > lum.shape[0] or xa < 0 or xb > lum.shape[1]: return 0.0
        z = (np.clip(rif * 0.80 - lum[ya:yb, xa:xb], 0, None) ** 2 * gx[ya:yb, xa:xb]).sum(axis=1) / max(rif ** 3, 1.0)
        prof = z if prof is None else np.minimum(prof, z)
    w = max(1, int(round(0.05 * iod))); ps = np.convolve(prof, np.ones(2 * w + 1) / (2 * w + 1), mode='same'); mx = float(ps.max())
    if mx <= 0: return 0.0
    cand = [i for i in range(2, len(ps) - 2) if ps[i] >= ps[max(0, i - w):i + w + 1].max() - 1e-12 and ps[i] >= 0.40 * mx]
    return float(max(cand) - h) if cand else 0.0


def _allaga(seme, dove, giri=700):
    m = seme & dove
    for _ in range(giri):
        n = m.copy(); n[1:, :] |= m[:-1, :]; n[:-1, :] |= m[1:, :]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]; n &= dove
        if (n == m).all(): break
        m = n
    return m


def fondo(a, val):
    """sostituisce il fondo. Modello del fondo: fino a 5 colori presi dalla fascia di bordo alta della parte valida; un pixel e' fondo se
    somiglia a uno di quei colori ED e' collegato al bordo passando per pixel dello stesso colore (o di colori vicini: un muro sfumato);
    del resto si tiene solo cio' che e' collegato al volto. Ritorna (immagine, maschera del primo piano, quota di volto persa nel fondo)."""
    a0, val0 = a, val; M = L // 2                 # si lavora a meta' risoluzione (4 volte piu' svelto); la maschera torna su sfumata
    a = a.reshape(M, 2, M, 2, 3).mean(axis=(1, 3)); val = val.reshape(M, 2, M, 2).all(axis=(1, 3))
    k = M / 1000.0; iod = CAN['iod'] * k; cx, oy = CAN['cx'] * k, CAN['oy'] * k
    ys, xs = np.mgrid[0:M, 0:M]
    # fascia di bordo: 4 pixel (8 a risoluzione piena) dal confine della parte valida (o dell'immagine), nella meta' alta
    er = val.copy()
    for _ in range(4):
        e = er.copy(); e[1:, :] &= er[:-1, :]; e[:-1, :] &= er[1:, :]; e[:, 1:] &= er[:, :-1]; e[:, :-1] &= er[:, 1:]
        e[0, :] = False; e[:, 0] = False; e[:, -1] = False; er = e
    volto = ((xs - cx) / (0.80 * iod)) ** 2 + ((ys - (oy + 0.55 * iod)) / (1.20 * iod)) ** 2 < 1.0
    bordo = val & ~er & (ys < oy + 0.3 * iod) & (np.abs(xs - cx) > 1.25 * iod) | (val & ~er & (ys < oy - 1.2 * iod))
    bordo &= ~volto
    if bordo.sum() < 30: return a0, val0, 0.0, 'bordo'
    camp = a[bordo]
    # k-medie deterministiche (partenza: quantili di luminanza)
    lu = camp @ np.array([0.299, 0.587, 0.114], np.float32); K = 5
    cen = np.array([camp[np.argsort(lu)[int((i + 0.5) / K * (len(lu) - 1))]] for i in range(K)], np.float32)
    for _ in range(8):
        d = ((camp[:, None, :] - cen[None]) ** 2).sum(axis=2); lab = d.argmin(axis=1)
        for i in range(K):
            if (lab == i).any(): cen[i] = camp[lab == i].mean(axis=0)
    d = np.sqrt(((a[:, :, None, :] - cen[None, None]) ** 2).sum(axis=3)); lab = d.argmin(axis=2); simile = d.min(axis=2) < 30.0
    # gruppi di colori vicini (muro sfumato): si passa dall'uno all'altro
    grp = list(range(K))
    for i in range(K):
        for j in range(i):
            if np.sqrt(((cen[i] - cen[j]) ** 2).sum()) < 42.0:
                gi, gj = grp[i], grp[j]; grp = [gj if g == gi else g for g in grp]
    bg = ~val
    for g in set(grp):
        dove = simile & np.isin(lab, [i for i in range(K) if grp[i] == g]) & val
        bg |= _allaga(bordo, dove)
    # MURO SFUMATO: dal fondo gia' trovato si prosegue finche' il colore cambia poco da un pixel al vicino (un muro in ombra o illuminato di
    # lato cambia piano; il bordo di una testa o di una spalla e' uno scalino). Misurato sul «selfie» simulato: senza, restava una striscia
    # di muro accanto all'orecchio e la larghezza della testa usciva dalle proporzioni (14 rifiuti su 64).
    perde = float((bg & volto).sum()) / float(volto.sum()); dove = val & ~volto & (d.min(axis=2) < 52.0) & (ys < oy + 2.0 * iod); TOL = 6.0   # solo sopra il mento (sotto mangiava collo e felpa: visto nella prova col banco)   # solo fra colori ancora «parenti» del muro: senza questo limite mangiava pelle e capelli (provato: restava il solo ovale del viso)
    dv = np.abs(a[1:, :] - a[:-1, :]).max(axis=2) < TOL; dh = np.abs(a[:, 1:] - a[:, :-1]).max(axis=2) < TOL
    for _ in range(400):
        n = bg.copy(); n[1:, :] |= bg[:-1, :] & dv; n[:-1, :] |= bg[1:, :] & dv; n[:, 1:] |= bg[:, :-1] & dh; n[:, :-1] |= bg[:, 1:] & dh; n &= dove | bg
        if (n == bg).all(): break
        bg = n
    fg = ~bg | volto
    fg = _allaga(volto, fg)
    # bordo morbido
    al = np.asarray(Image.fromarray((fg * 255).astype(np.uint8)).resize((L, L), Image.BILINEAR)).astype(np.float32) / 255.0
    al = np.clip((sfoca(al, 1) - 0.25) / 0.5, 0, 1)
    out = a0 * al[:, :, None] + np.array(FONDO, np.float32)[None, None] * (1 - al[:, :, None])
    return out, al > 0.5, perde, None


def _misure(r, fg):
    """proporzioni in distanze-pupille, sull'immagine normalizzata (riga in millesimi)"""
    k = L / 1000.0; o = r['o']; iod = float(o[1] - o[0]); cxo = (o[0] + o[1]) / 2.0; oy = float(o[2])
    def larg(ym):
        y = int(round(ym * k)); x = int(round(cxo * k))
        if y < 0 or y >= L or not fg[y, x]: return 0.0
        a = x
        while a > 0 and fg[y, a - 1]: a -= 1
        b = x
        while b < L - 1 and fg[y, b + 1]: b += 1
        return (b - a) / k / iod
    s = np.array(r['s'], float) / iod
    return dict(bocca=(r['b'] - oy) / iod, cima=(oy - r['c']) / (r['b'] - oy), larg_occhi=larg(oy), larg_bocca=larg(r['b']), sagoma_alta=float(np.median(s[8:15])),
                sagoma_asim=float(np.abs(s[5:11] - s[17:11:-1]).mean()))


def conferma(a):
    """il modello rifatto sull'immagine normalizzata (scala ormai giusta: la distanza fra le iridi): ritorna (punteggio sul punto delle
    figurine, punteggio migliore nei dintorni, suo scarto verticale e orizzontale in distanze «pupille», massimo ovunque)"""
    k = L / 1000.0; t2 = _modello()[1]; s = T2 / (CAN['iod'] * k); ls = int(round(L * s))
    vs = locale(np.asarray(Image.fromarray(np.clip(lum_di(a), 0, 255).astype(np.uint8)).resize((ls, ls), Image.BILINEAR)).astype(np.float32), T2 * 0.5)
    x0, y0 = int(round(CAN['cx'] * k * s - RX * T2)), int(round(CAN['oy'] * k * s - RY0 * T2)); mm = ncc(vs, t2)
    if mm is None or not (0 <= y0 < mm.shape[0] and 0 <= x0 < mm.shape[1]): return -1.0, -1.0, 0.0, 0.0, -1.0
    sc = float(mm[max(0, y0 - 1):y0 + 2, max(0, x0 - 1):x0 + 2].max())
    ya, xa = max(0, y0 - int(0.35 * T2)), max(0, x0 - int(0.15 * T2)); z = mm[ya:y0 + int(0.35 * T2) + 1, xa:x0 + int(0.15 * T2) + 1]
    j = int(np.argmax(z)); yy, xx = divmod(j, z.shape[1])
    best = float(z[yy, xx]); m2 = mm.copy(); m2[ya:y0 + int(0.35 * T2) + 1, xa:x0 + int(0.15 * T2) + 1] = -1   # «altrove» = fuori dai dintorni (li' decide riga_occhi)
    return sc, best, (ya + yy - y0) / T2, (xa + xx - x0) / T2, float(m2.max())


def leggi_robusta(im, capelli='corti', barba=False, vecchia=False, forza_nuova=False):
    iod0 = CAN['iod']
    try: return _leggi_robusta(im, capelli, barba, vecchia, forza_nuova)
    finally: CAN['iod'] = iod0


def _leggi_robusta(im, capelli='corti', barba=False, vecchia=False, forza_nuova=False):
    """ritorna dict(ok, motivo, messaggio, riga, fiducia, punti, misure, img). img = immagine normalizzata (PIL) quando ok."""
    t467 = _t467(); im = im.convert('RGB'); W, H = im.size; voce = {'id': '0', 'file': '', 'capelli': capelli, 'barba': '1' if barba else '0'}
    def esito(ok, motivo=None, **kw):
        d = dict(ok=ok, motivo=motivo, messaggio=(None if ok else 'lettura non affidabile: ' + MOTIVI.get(motivo, motivo or '')), riga=None, fiducia=0.0, punti=None, misure={}, img=None); d.update(kw); return d
    if vecchia or (os.environ.get('CPM_NO_G478') and not forza_nuova):
        # [braccio rosso] la lettura del giro 474: l'immagine cosi' com'e', letta come quadrata, nessun controllo
        try: r = t467.leggi(voce, im=im)
        except Exception as e: return esito(False, 'volto', dettaglio=str(e))
        o = r['o']; sx, sy = W / 1000.0, H / 1000.0
        return esito(True, riga=_riga(r), fiducia=1.0, punti=dict(pl=[o[0] * sx, o[2] * sy], pr=[o[1] * sx, o[2] * sy], bocca=[(o[0] + o[1]) / 2 * sx, r['b'] * sy], cima=r['c'] * sy), img=im.resize((L, L), Image.LANCZOS))
    f = trova(im)
    if f is None or f['ncc'] < SOGLIE['ncc']: return esito(False, 'volto', misure=dict(ncc=(f or {}).get('ncc', 0)))
    if abs(f['rollio']) > SOGLIE['rollio'] + 2: return esito(False, 'rollio', misure=dict(ncc=f['ncc'], rollio=f['rollio']))
    pl, pr = f['pl'], f['pr']; iodp = float(np.hypot(pr[0] - pl[0], pr[1] - pl[1])); mx, my = (pl[0] + pr[0]) / 2, (pl[1] + pr[1]) / 2
    # il volto (dalle sopracciglia al mento, guance comprese) deve stare dentro l'immagine
    if mx - 1.05 * iodp < 0 or mx + 1.05 * iodp > W - 1 or my - 0.8 * iodp < 0 or my + 1.75 * iodp > H - 1: return esito(False, 'tagliato', misure=dict(ncc=f['ncc']))
    k = L / 1000.0; r = None; mis = dict(ncc=round(f['ncc'], 3)); mezza = CAN['iod'] * KAPPA / 2.0 * k
    ipl, ipr = ((CAN['cx'] * k - mezza, CAN['oy'] * k), (CAN['cx'] * k + mezza, CAN['oy'] * k))     # dove vanno le iridi
    # le IRIDI: il modello da' il punto a ±1 pixel del modello; qui si affina sull'occhio vero, due volte (la seconda sull'immagine gia' raddrizzata)
    # L'inclinazione resta quella del modello: lasciando salire o scendere un occhio per conto suo, su 1 figurina dritta su 50 un occhio
    # finiva sul sopracciglio e la testa usciva ruotata di 10 gradi (misurato). Le iridi decidono la distanza e, INSIEME, la quota.
    pl0, pr0 = pl, pr; sy = 0.0
    for giro in range(5):
        a, val, ind, tr = normalizza(im, pl, pr, mezza * 2 if giro else CAN['iod'] * k)
        q = iridi(a, ipl, ipr); ym = (q[0][1] + q[1][1]) / 2.0; passo = max(abs(q[0][0] - ipl[0]), abs(q[1][0] - ipr[0]), abs(ym - ipl[1]) if not giro else 0) / (mezza * 2)
        if giro == 0: mis['sposta'] = round(passo, 3); sy = (ym - ipl[1]) / (mezza * 2)
        if giro: ym = ipl[1]                      # la quota si decide una volta sola, attorno alla riga del modello
        mis['massa'] = round(q[3], 4); pl, pr = ind(q[0][0], ym), ind(q[1][0], ym)
        if giro and passo < 0.012: break
    mis['resto'] = round(passo, 3); mis['deriva'] = round(sy, 3)
    # occhi o sopracciglia? (il mostro del selfie): se sotto il punto trovato c'e' un'altra coppia «da occhi», gli occhi sono quella
    a, val, ind, tr = normalizza(im, pl, pr, mezza * 2); dr = riga_occhi(a, ipl, ipr); mis['sotto'] = round(dr / (mezza * 2), 3)
    if abs(dr) > 0.07 * mezza * 2:
        q = iridi(a, (ipl[0], ipl[1] + dr), (ipr[0], ipr[1] + dr)); ym = (q[0][1] + q[1][1]) / 2.0; pl, pr = ind(q[0][0], ym), ind(q[1][0], ym); mis['massa'] = round(q[3], 4)
        a, val, ind, tr = normalizza(im, pl, pr, mezza * 2); dr2 = riga_occhi(a, ipl, ipr); mis['sotto2'] = round(dr2 / (mezza * 2), 3)
        if abs(dr2) > 0.07 * mezza * 2: return esito(False, 'occhi', misure=mis)
    if mis['sposta'] > SOGLIE['sposta'] or mis['resto'] > 0.03 or abs(sy) > 0.10 or mis['massa'] < SOGLIE['massa']: return esito(False, 'occhi', misure=mis)
    # SECONDA PASSATA DEL MODELLO, alla scala data dalle iridi: in una ripresa dal basso la prima (scala stimata sul volto schiacciato) puo'
    # mettere la riga degli occhi troppo in alto, fuori dalla finestra delle iridi (misurato: 2 figurine su 30, occhi 35 millesimi sopra)
    a, val, ind, tr = normalizza(im, pl, pr, mezza * 2); cf = conferma(a); mis['riga2'] = round(cf[2], 3)
    if abs(cf[2]) > 0.15 and cf[1] > cf[0] + 0.02:
        # il modello vede gli occhi piu' su o piu' giu': decide l'OCCHIO. Si confronta, nelle due righe, lo scuro pesato col contrasto
        # orizzontale (occhio = sclera e iride; sopracciglio o guancia = quasi niente). Se nessuna delle due vince netta, si rifiuta.
        dyp = cf[2] * CAN['iod'] * k; q1 = iridi(a, ipl, ipr); q2 = iridi(a, (ipl[0], ipl[1] + dyp), (ipr[0], ipr[1] + dyp)); mis['pesi'] = [round(q1[4] * 1e4, 2), round(q2[4] * 1e4, 2)]
        if q2[4] > 1.3 * q1[4]:
            ym = (q2[0][1] + q2[1][1]) / 2.0; pl, pr = ind(q2[0][0], ym), ind(q2[1][0], ym); mis['massa'] = round(q2[3], 4); a, val, ind, tr = normalizza(im, pl, pr, mezza * 2)
        elif not q1[4] > 1.3 * q2[4]: return esito(False, 'occhi', misure=mis)
    mis['rollio'] = round(tr['rollio'], 2); mis['scala'] = round(tr['scala'], 3)
    if abs(tr['rollio']) > SOGLIE['rollio']: return esito(False, 'rollio', misure=mis)
    for rid in range(3):
        if rid:   # la chioma tocca il bordo alto dell'immagine normalizzata: si rifa' piu' piccola (0,88 per volta) perche' la sagoma ci stia tutta
            CAN['iod'] *= 0.88; a, val, ind, tr = normalizza(im, pl, pr, CAN['iod'] * KAPPA * k); mis['ridotta'] = round(CAN['iod'] / 172.0, 3)
        a, dl = luce(a, val); mis['luce'] = round(dl, 3)
        if abs(dl) > SOGLIE['luce']: return esito(False, 'luce', misure=mis)
        a, fg, perde, err = fondo(a, val); mis['perde'] = round(perde, 3)
        if err or perde > SOGLIE['perde']: return esito(False, 'fondo', misure=mis)
        img = Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8))
        cpl, cpr = ((CAN['cx'] - CAN['iod'] / 2) * k, CAN['oy'] * k), ((CAN['cx'] + CAN['iod'] / 2) * k, CAN['oy'] * k)   # i punti «pupille» nella convenzione del catalogo
        try: r = t467.leggi(voce, im=img, forza=dict(cx=CAN['cx'] * k, iod0=CAN['iod'] * k, occhi=CAN['oy'] * k, pupille=(cpl, cpr), bocca=BOCCA))
        except Exception as e: return esito(False, 'fondo', misure=mis, dettaglio=str(e))
        if r['c'] > 8: break
    # il modello, rifatto sull'immagine FINALE, deve confermare: e' ancora un volto, con gli occhi li' e non piu' su o piu' giu'
    cf = conferma(np.asarray(img).astype(np.float32)); sc = cf[0]; mis['conferma'] = round(cf[0], 3); mis['altrove'] = round(cf[4], 3); mis['riga_fin'] = round(cf[2], 3)
    if sc < SOGLIE['conferma'] or cf[4] > sc + 0.08: return esito(False, 'occhi', misure=mis)
    # la testa non dev'essere tagliata in alto dal bordo dell'immagine data
    ys, xs = np.mgrid[0:L, 0:L]; iod = CAN['iod'] * k
    sopra = fg & (np.abs(xs - CAN['cx'] * k) < 1.0 * iod) & (ys < CAN['oy'] * k)
    tocca = sopra.copy(); tocca[1:, :] &= ~val[:-1, :]; tocca[0, :] = False
    if int(tocca.sum()) > 6: return esito(False, 'cima', misure=mis)
    m = _misure(r, fg); mis.update({kk: round(vv, 3) for kk, vv in m.items()})
    # bocca sul bordo della finestra di ricerca (1,13-1,47): non e' una lettura, e' un tetto
    if m['bocca'] < BOCCA[0] + 0.012 or m['bocca'] > BOCCA[1] - 0.012: return esito(False, 'bocca', misure=mis)
    for nome, (lo, hi) in INTERVALLI.items():
        amp = (hi - lo) * MARGINE
        if not (lo - amp <= m[nome] <= hi + amp): return esito(False, 'fondo' if nome.startswith('sagoma') else 'proporzioni', misure=dict(mis, fuori=nome))
    if m['sagoma_asim'] > 0.45: return esito(False, 'fondo', misure=dict(mis, fuori='sagoma_asim'))
    # asimmetria: le due pupille alla stessa quota (dopo il rollio) e a cavallo dell'asse della testa
    o = r['o']; px = lambda x, y: ind(x * k, y * k)
    pm = ((pl[0] + pr[0]) / 2.0, (pl[1] + pr[1]) / 2.0); p1, p2 = [(pm[0] + (q[0] - pm[0]) / KAPPA, pm[1] + (q[1] - pm[1]) / KAPPA) for q in (pl, pr)]   # «pupille» nella convenzione del catalogo
    pb = px((o[0] + o[1]) / 2.0, r['b']); pc = px((o[0] + o[1]) / 2.0, r['c'])
    fid = max(0.0, min(1.0, (sc - SOGLIE['ncc']) / 0.3))
    return esito(True, riga=_riga(r), fiducia=round(fid, 2), punti=dict(pl=list(p1), pr=list(p2), bocca=list(pb), cima=pc[1], iridi=[list(pl), list(pr)]), misure=mis, img=img)


def _riga(r):
    return [r['o'], r['b'], r['c'], r['a'], r['q'], r['s'], r['h'], r['f'], None, r['j']]


def costruisci():
    """il volto medio delle figurine nel riquadro del modello, in contrasto locale (media di tutte le figurine con riga plausibile)"""
    t = json.load(open(os.path.join(BASE, 'assets/aspetto/teste-467.json')))['t']; man = json.load(open(os.path.join(BASE, 'assets/portraits/ai/manifest.json')))
    import re
    w, h = int(round(2 * RX * T2)), int(round((RY0 + RY1) * T2)); acc = np.zeros((h, w), np.float64); n = 0
    for v in man:
        r = t.get(str(int(re.sub(r'\D', '', v['id']))));
        if not r: continue
        o = r[0]; iod = o[1] - o[0]
        if not (150 <= iod <= 195 and 300 <= o[2] <= 400): continue
        im = Image.open(os.path.join(BASE, v['file'])).convert('L'); W = im.size[0]; iodp = iod / 1000.0 * W; s = T2 / iodp
        sm = im.resize((int(round(W * s)), int(round(im.size[1] * s))), Image.BILINEAR); a = locale(np.asarray(sm).astype(np.float32), T2 * 0.5)
        ex, ey = (o[0] + o[1]) / 2000.0 * W * s, o[2] / 1000.0 * im.size[1] * s; x0, y0 = int(round(ex - RX * T2)), int(round(ey - RY0 * T2))
        if x0 < 0 or y0 < 0 or x0 + w > a.shape[1] or y0 + h > a.shape[0]: continue
        acc += a[y0:y0 + h, x0:x0 + w]; n += 1
    m = acc / n; m = (m - m.min()) / (m.max() - m.min()) * 255
    Image.fromarray(m.astype(np.uint8)).save(MEDIA, optimize=True); print('volto medio di', n, 'figurine →', MEDIA, os.path.getsize(MEDIA), 'byte')


def _una(f):
    INTERVALLI.update({k: [-9, 99] for k in INTERVALLI}); SOGLIE.update(luce=9, sposta=9, massa=0, perde=1, rollio=30); e = leggi_robusta(Image.open(f)); e.pop('img'); return e


def intervalli():
    """rilegge le figurine con la lettura robusta e stampa i percentili delle proporzioni (per aggiornare INTERVALLI a mano)"""
    man = json.load(open(os.path.join(BASE, 'assets/portraits/ai/manifest.json'))); R = []; rif = {}
    INTERVALLI.update({k: [-9, 99] for k in INTERVALLI})
    from multiprocessing import Pool
    with Pool(3) as po: E = po.map(_una, [os.path.join(BASE, v['file']) for v in man[::2]])
    for e in E:
        if e['ok']: R.append(e['misure'])
        else: rif[e['motivo'] + ':' + str(e['misure'].get('fuori', ''))] = rif.get(e['motivo'] + ':' + str(e['misure'].get('fuori', '')), 0) + 1
    print('lette', len(R), 'rifiutate', rif)
    for kk in ('bocca', 'cima', 'larg_occhi', 'larg_bocca', 'sagoma_alta', 'sagoma_asim', 'ncc', 'conferma', 'luce', 'perde', 'sposta', 'massa', 'resto', 'rollio', 'scala'):
        print(kk, np.percentile([m[kk] for m in R], [0, 0.5, 2, 50, 98, 99.5, 100]).round(3).tolist())


if __name__ == '__main__':
    arg = sys.argv[1:]
    if arg and arg[0] == '--costruisci': costruisci(); sys.exit(0)
    if arg and arg[0] == '--intervalli': intervalli(); sys.exit(0)
    opz = dict(capelli='corti', barba=False, png=None, b64=False, vecchia=False); f = None; i = 0
    while i < len(arg):
        x = arg[i]
        if x == '--barba': opz['barba'] = True
        elif x == '--b64': opz['b64'] = True
        elif x == '--vecchia': opz['vecchia'] = True
        elif x in ('--capelli', '--png'): i += 1; opz[x[2:]] = arg[i]
        elif f is None: f = x
        i += 1
    if not f: print(__doc__); sys.exit(2)
    e = leggi_robusta(Image.open(f), opz['capelli'], opz['barba'], opz['vecchia']); img = e.pop('img')
    if img is not None and opz['png']:
        if not os.path.relpath(os.path.abspath(opz['png']), BASE).startswith('..'): raise SystemExit('--png deve stare FUORI dal repo')
        img.save(opz['png'])
    if img is not None and opz['b64']:
        b = io.BytesIO(); img.save(b, 'PNG'); e['png_b64'] = base64.b64encode(b.getvalue()).decode()
    print(json.dumps(e)); sys.exit(0 if e['ok'] else 3)
