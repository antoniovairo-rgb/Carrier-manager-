#!/usr/bin/env python3
"""[giro 467 · PO-700] LETTURA DEL RITRATTO per la testa 3D «dalla figurina».
Per ogni figurina (assets/portraits/ai/manifest.json, immagini nostre) misura sull'immagine, senza reti neurali (numpy + PIL):
  · sfondo (colore, maschera per riempimento dai bordi);
  · asse del viso, riga degli occhi, pupille, riga della bocca;
  · cima della testa e SAGOMA della testa (raggio dal centro del cranio, ogni 10 gradi, da -110 a +110: 0 = in alto);
  · colore dei capelli (mediana della chioma) e, se la chioma manca (rasati a zero), il segnale «calvo».
Scrive assets/aspetto/teste-467.json: una riga corta per figurina, coordinate in millesimi del lato dell'immagine.
Uso: python3 tools/teste-467.py            (tutte)   ·   python3 tools/teste-467.py 29 3 5   (solo queste, stampa e foglio di controllo)
     TESTE467_FOGLIO=percorso.png  salva il foglio coi punti disegnati sopra i ritratti (controllo a vista, obbligatorio prima di fidarsi).
"""
import json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAN = json.load(open(os.path.join(BASE, 'assets/portraits/ai/manifest.json')))
PELLE = json.load(open(os.path.join(BASE, 'tools/ritratti/pelle-225.json'))) if os.path.exists(os.path.join(BASE, 'tools/ritratti/pelle-225.json')) else {}
ANG = list(range(-110, 111, 10))


def liscia(v, k):
    k = max(1, int(k)); ker = np.ones(k) / k
    return np.convolve(np.pad(v, (k // 2, k - 1 - k // 2), mode='edge'), ker, mode='valid')


def sfondo(a):
    """maschera dello sfondo: vicino al colore dei bordi alti E collegato al bordo (riempimento a strati con numpy)."""
    h, w, _ = a.shape
    bordo = np.concatenate([a[:6, :, :].reshape(-1, 3), a[:h // 3, :6, :].reshape(-1, 3), a[:h // 3, -6:, :].reshape(-1, 3)])
    bg = np.median(bordo, axis=0)
    d = np.sqrt(((a - bg) ** 2).sum(axis=2))
    simile = d < 34.0
    m = np.zeros((h, w), bool); m[0, :] = simile[0, :]; m[:, 0] = simile[:, 0]; m[:, -1] = simile[:, -1]
    for _ in range(600):
        n = m.copy()
        n[1:, :] |= m[:-1, :]; n[:-1, :] |= m[1:, :]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]
        n &= simile
        if (n == m).all(): break
        m = n
    return m, bg


def leggi(voce, im=None, forza=None):
    """[giro 478] im = immagine gia' aperta (ritratto esterno normalizzato da tools/volto-478.py) al posto del file; forza = {'cx','iod0','occhi','pupille','bocca'} in pixel
    a 512: asse, distanza attesa fra le pupille e riga degli occhi gia' trovati altrove (la ricerca degli occhi qui sotto scambia le sopracciglia
    per gli occhi su un selfie). Senza i due argomenti il risultato e' quello di prima, bit per bit."""
    n = int(re.sub(r'\D', '', voce['id']))
    im = (im if im is not None else Image.open(os.path.join(BASE, voce['file']))).convert('RGB')
    if im.size != (512, 512): im = im.resize((512, 512), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32); H, W, _ = a.shape
    bgm, bg = sfondo(a); fg = ~bgm
    lum = a @ np.array([0.299, 0.587, 0.114], np.float32)
    # cima e asse: righe con testa, bordi sinistro/destro
    righe = np.where(fg[:, W // 4:3 * W // 4].sum(axis=1) > 8)[0]
    cima = int(righe[0])
    sx = np.array([np.argmax(fg[y]) if fg[y].any() else W // 2 for y in range(H)])
    dx = np.array([W - 1 - np.argmax(fg[y][::-1]) if fg[y].any() else W // 2 for y in range(H)])
    larg = (dx - sx).astype(float)
    # la testa: dalle righe sotto la cima fino al collo (minimo della larghezza prima delle spalle)
    tratto = larg[cima + 40:cima + 330]
    collo = cima + 40 + int(np.argmin(liscia(tratto[120:], 9))) + 120
    cx = float(np.median((sx + dx)[cima + 30:collo - 20] / 2.0))
    # pelle: colore misurato (giro 225) o mediana del centro del viso
    hexp = PELLE.get(str(n)) or PELLE.get(n)
    alt = collo - cima
    if hexp: sk = np.array([int(hexp[i:i + 2], 16) for i in (0, 2, 4)], np.float32)
    else: sk = np.median(a[cima + int(alt * .50):cima + int(alt * .62), int(cx) - 30:int(cx) + 30].reshape(-1, 3), axis=0)
    skl = float(sk @ np.array([0.299, 0.587, 0.114]))
    # OCCHI: nella fascia attesa, energia = scarto di luminanza orizzontale (sclera/iride) nelle due finestre laterali, meno la finestra centrale (radice del naso)
    y0, y1 = cima + int(alt * .30), cima + int(alt * .56)
    gx = np.abs(np.diff(lum, axis=1))
    scuro = np.clip(skl * 0.92 - lum, 0, None)
    def finestra(arr, y, xa, xb): return arr[y, int(max(0, xa)):int(min(W - 1, xb))]
    if forza: cx = float(forza.get('cx', cx))
    iod0 = alt * 0.235  # distanza attesa fra le pupille (misurata a vista sui primi ritratti; poi si affina)
    if forza and forza.get('iod0'): iod0 = float(forza['iod0'])
    en = np.zeros(H)
    for y in range(y0, y1):
        l = finestra(gx, y, cx - iod0 * .85, cx - iod0 * .22); r = finestra(gx, y, cx + iod0 * .22, cx + iod0 * .85)
        ls = finestra(scuro, y, cx - iod0 * .85, cx - iod0 * .22); rs = finestra(scuro, y, cx + iod0 * .22, cx + iod0 * .85)
        en[y] = min(l.mean(), r.mean()) * 1.0 + min(ls.mean(), rs.mean()) * 0.35
    ens = liscia(en, 7)
    # due massimi vicini = sopracciglia (sopra) e occhi (sotto): fra i candidati forti si prende il piu' basso che abbia sclera (variazione) alta
    cand = [y for y in range(y0 + 3, y1 - 3) if ens[y] >= ens[y - 3:y + 4].max() - 1e-6 and ens[y] > 0.55 * ens[y0:y1].max()]
    var = lambda y: liscia(np.array([min(finestra(gx, yy, cx - iod0 * .85, cx - iod0 * .22).mean(), finestra(gx, yy, cx + iod0 * .22, cx + iod0 * .85).mean()) for yy in range(y - 4, y + 5)]), 3).max()
    occhi = max(cand, key=lambda y: var(y) + 0.02 * (y - y0)) if cand else int((y0 + y1) / 2)
    if forza and forza.get('occhi') is not None: occhi = int(round(forza['occhi']))
    # pupille: baricentro dello scuro nelle due finestre, attorno alla riga degli occhi
    def pupilla(xa, xb):
        z = scuro[occhi - 5:occhi + 6, int(xa):int(xb)] ** 2; s = z.sum()
        if s < 1e-3: return (xa + xb) / 2.0, float(occhi)
        xs = np.arange(int(xa), int(xb)); ys = np.arange(occhi - 5, occhi + 6)
        return float((z.sum(axis=0) * xs).sum() / s), float((z.sum(axis=1) * ys).sum() / s)
    pl = pupilla(cx - iod0 * .80, cx - iod0 * .25); pr = pupilla(cx + iod0 * .25, cx + iod0 * .80)
    if forza and forza.get('pupille'): pl, pr = [tuple(float(v) for v in p) for p in forza['pupille']]
    iod = pr[0] - pl[0]; oy = (pl[1] + pr[1]) / 2.0; cxo = (pl[0] + pr[0]) / 2.0
    # BOCCA: la linea fra le labbra = minimo di luminanza (rispetto alle righe vicine) nella finestra centrale, fra 1,13 e 1,47 distanze-pupille (misurato sui primi 16: 1,20-1,34; la base del naso sta a 1,0) sotto gli occhi
    m0, m1 = int(oy + iod * 1.13), int(oy + iod * 1.47)
    if forza and forza.get('bocca'): m0, m1 = int(oy + iod * forza['bocca'][0]), int(oy + iod * forza['bocca'][1])
    cen = np.array([lum[y, int(cxo - iod * .28):int(cxo + iod * .28)].mean() for y in range(H)])
    ros = np.array([(a[y, int(cxo - iod * .22):int(cxo + iod * .22), 0] - a[y, int(cxo - iod * .22):int(cxo + iod * .22), 1]).mean() for y in range(H)])
    loc = liscia(cen, 21) - liscia(cen, 3)      # quanto la riga e' piu' scura dell'intorno
    pun = loc + 0.6 * (liscia(ros, 3) - liscia(ros, 31))
    att = oy + iod * 1.29                         # attesa (proporzione media): pesa contro i falsi (baffi, mento)
    pun_r = [pun[y] - 0.045 * abs(y - att) * max(1.0, abs(pun[m0:m1]).max() / 12.0) for y in range(m0, m1)]
    bocca = float(m0 + int(np.argmax(pun_r)))
    # centro del cranio per la sagoma: sull'asse, 0,35 distanze-pupille sopra gli occhi
    cy = oy - iod * 0.42
    sag = []
    for g in ANG:
        t = np.radians(g); ux, uy = np.sin(t), -np.cos(t); r = 0.0; ult = 0.0; buchi = 0
        for k in range(1, 260):
            x, y = cxo + ux * k, cy + uy * k
            if x < 1 or x > W - 2 or y < 1 or y > H - 2: break
            if fg[int(y), int(x)]: ult = k; buchi = 0
            else:
                buchi += 1
                if buchi > 6: break
        sag.append(ult)
    # capelli: pixel della testa sopra gli occhi, lontani dal colore della pelle; mediana = colore; quota = quanta chioma c'e'
    ys, xs = np.mgrid[0:H, 0:W]
    zona = fg & (ys < oy - iod * 0.55) & (np.abs(xs - cxo) < iod * 1.6)
    dsk = np.sqrt((((a - sk) * np.array([1.0, 1.2, 1.2])) ** 2).sum(axis=2))
    cap = zona & ((dsk > 62) | (lum < skl * 0.62))
    quota = float(cap.sum()) / max(1.0, float(zona.sum()))
    hc = np.median(a[cap], axis=0) if cap.sum() > 150 else sk * 0.55
    # attaccatura al centro: dalla riga delle sopracciglia in su, prima riga in cui la colonna centrale diventa capelli (stabile per 4 righe)
    att_y = float(cima)
    col = cap[:, int(cxo) - 6:int(cxo) + 7].mean(axis=1)
    for y in range(int(oy - iod * 0.45), cima, -1):
        if col[y - 3:y + 1].min() > 0.6: att_y = float(y); break
    # mezza larghezza della mandibola alla riga della bocca (tratto di testa continuo attorno all'asse)
    yb = int(bocca); l = int(cxo)
    while l > 0 and fg[yb, l - 1]: l -= 1
    rr = int(cxo)
    while rr < W - 1 and fg[yb, rr + 1]: rr += 1
    mand = (rr - l) / 2.0
    m = lambda v: int(round(v / 512.0 * 1000))
    return {'n': n, 'o': [m(pl[0]), m(pr[0]), m(oy)], 'b': m(bocca), 'c': m(cima), 'a': m(att_y), 'q': int(round(quota * 100)),
            's': [m(v) for v in sag], 'h': '%02x%02x%02x' % tuple(int(v) for v in hc), 'f': '%02x%02x%02x' % tuple(int(v) for v in bg), 'r': 1 if 'raccolti' in str(voce.get('capelli')) else 0, 'j': m(mand),
            '_dbg': dict(cx=cxo, cy=cy, collo=collo, file=voce['file'], cap=voce.get('capelli'), barba=voce.get('barba'))}


def foglio(R, dove):
    n = len(R); col = min(8, n); rig = (n + col - 1) // col; S = 256
    sh = Image.new('RGB', (col * S, rig * S), (20, 20, 20))
    for i, r in enumerate(R):
        im = Image.open(os.path.join(BASE, r['_dbg']['file'])).convert('RGB').resize((S, S)); d = ImageDraw.Draw(im); k = S / 1000.0
        ex1, ex2, ey = r['o']; cxo = (ex1 + ex2) / 2
        for ex in (ex1, ex2): d.ellipse([ex * k - 3, ey * k - 3, ex * k + 3, ey * k + 3], outline=(0, 255, 0))
        d.line([cxo * k - 14, r['b'] * k, cxo * k + 14, r['b'] * k], fill=(255, 0, 0), width=1)
        d.line([cxo * k - 20, r['a'] * k, cxo * k + 20, r['a'] * k], fill=(0, 200, 255), width=1)
        cy = r['_dbg']['cy'] / 512 * 1000
        pts = [(cxo * k + np.sin(np.radians(g)) * s * k, cy * k - np.cos(np.radians(g)) * s * k) for g, s in zip(ANG, r['s'])]
        d.line(pts, fill=(255, 255, 0), width=1)
        d.text((4, 4), '%d q%d %s' % (r['n'], r['q'], r['h']), fill=(255, 0, 255))
        sh.paste(im, ((i % col) * S, (i // col) * S))
    sh.save(dove)


if __name__ == '__main__':
    solo = [int(x) for x in sys.argv[1:]]
    voci = [v for v in MAN if not solo or int(re.sub(r'\D', '', v['id'])) in solo]
    if solo: voci.sort(key=lambda v: solo.index(int(re.sub(r'\D', '', v['id']))))
    R = []
    for v in voci:
        try: R.append(leggi(v))
        except Exception as e: print('NON LETTA', v['id'], e)
    if os.environ.get('TESTE467_FOGLIO'): foglio(R, os.environ['TESTE467_FOGLIO'])
    if solo:
        for r in R: print({k: v for k, v in r.items() if k != '_dbg'}, r['_dbg']['cap'], '|', r['_dbg']['barba'])
    else:
        out = {'v': 1, 'ang': ANG, 't': {str(r['n']): [r['o'], r['b'], r['c'], r['a'], r['q'], r['s'], r['h'], r['f'], r['r'], r['j']] for r in R}}
        p = os.path.join(BASE, 'assets/aspetto/teste-467.json'); json.dump(out, open(p, 'w'), separators=(',', ':'))
        print('figurine lette', len(R), 'su', len(voci), '·', os.path.getsize(p), 'byte')
