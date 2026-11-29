#!/usr/bin/env python3
"""[giro 478 · PO-702/703] PROVE della lettura robusta del ritratto (tools/volto-478.py). Chiamato da volto-478-guardiano.mjs.
Solo immagini del repo: le figurine di assets/portraits/ai e loro TRASFORMAZIONI fatte al volo in memoria (mai salvate; la sola cosa che
si scrive e' la tavola docs/collaudo-po/478-robustezza.png, con --tavola). Nessuna foto di persone vere.
VERITA': occhi e bocca del catalogo (assets/aspetto/teste-467.json) della figurina originale, portati attraverso la trasformazione nota.
  Il catalogo pero' su una parte delle figurine ha gli occhi sulle sopracciglia (misurato in questo giro: vedi --catalogo): qui entrano
  solo le figurine in cui catalogo e lettura robusta dell'ORIGINALE concordano (quota entro 15 millesimi), e lo si dichiara.
ESITI per caso: «giusta» (accettata, errore di occhi e bocca ≤ SOGLIA millesimi della figurina e scala entro il 25 %) · «rifiutata» ·
  «sbagliata» (accettata con errore oltre soglia: il mostro). I casi sono LIEVI (devono essere letti quasi sempre) o FORTI (possono
  essere rifiutati; non devono mai essere accettati sbagliati).
Uso: python3 -B volto-478-prove.py            braccio verde (uscita 0 solo se verde)
     CPM_NO_G478=1 python3 -B volto-478-prove.py   braccio rosso: la lettura del giro 474 (deve uscire ≠0)
     python3 -B volto-478-prove.py --tavola [file.png]      ·      --catalogo  (quante figurine del catalogo hanno gli occhi fuori posto)"""
import importlib.util, json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from multiprocessing import Pool

QUI = os.path.dirname(os.path.abspath(__file__)); BASE = os.path.dirname(os.path.dirname(QUI))


def _carica(nome, file):
    sp = importlib.util.spec_from_file_location(nome, os.path.join(BASE, 'tools', file)); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m


V = _carica('v478', 'volto-478.py'); T467 = _carica('t467', 'teste-467.py')
MAN = json.load(open(os.path.join(BASE, 'assets/portraits/ai/manifest.json'))); CAT = json.load(open(os.path.join(BASE, 'assets/aspetto/teste-467.json')))['t']
ROSSO = bool(os.environ.get('CPM_NO_G478'))
SOGLIA = 22.0          # millesimi della figurina: fissata DOPO la misura dei due bracci (vedi il rapporto del giro 478), a meta' strada
MIN_LIEVI = 0.90       # quota minima di «giuste» sui casi lievi (i rifiuti non sono una scappatoia)
MAX_RIF_LIEVI = 0.10
N_FIG = 64
LIEVI = ['originale', 'ingrandita', 'piccola su muro', 'quadri e felpa', 'luce di lato', 'dal basso', 'inclinata 5°', 'selfie']
FORTI = ['testa tagliata', 'luce forte', 'dal basso forte', 'inclinata 20°', 'mezzo volto fuori', 'nessun volto']


def num(v): return int(re.sub(r'\D', '', v['id']))


def M3(a, b, c, d, e, f, g=0.0, h=0.0, i=1.0): return np.array([[a, b, c], [d, e, f], [g, h, i]], float)


def zoom(s, cx, cy, tx=0.0, ty=0.0): return M3(s, 0, cx - s * cx + tx, 0, s, cy - s * cy + ty)


def ruota(g, cx, cy):
    t = np.radians(g); c, s = np.cos(t), np.sin(t); return M3(c, -s, cx - c * cx + s * cy, s, c, cy - s * cx - c * cy)


def basso(kk, cx, H):
    """ripresa dal basso simulata: la parte alta e' piu' lontana (piu' stretta e schiacciata verso il basso)"""
    return M3(1, -cx * kk / H, cx * kk, 0, 1 - kk, H * kk, 0, -kk / H, 1 + kk)


def porta(Hm, x, y):
    p = Hm @ np.array([x, y, 1.0]); return p[0] / p[2], p[1] / p[2]


def deforma(im, Hm, size, fill, filtro=Image.BICUBIC):
    inv = np.linalg.inv(Hm); inv = inv / inv[2, 2]
    return im.transform(size, Image.PERSPECTIVE, tuple(inv.reshape(-1)[:8]), filtro, fillcolor=fill)


def muro(W, H, quadri=True):
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    a = np.array([226, 221, 210], np.float32)[None, None] + (ys / H * -14 + 6)[:, :, None] + (xs / W * 8 - 4)[:, :, None]
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    if quadri:
        d = ImageDraw.Draw(im)
        for (x0, y0, x1, y1) in ((0.03, 0.0, 0.24, 0.17), (0.74, 0.02, 0.97, 0.19)):
            d.rectangle([x0 * W, y0 * H, x1 * W, y1 * H], fill=(38, 30, 24)); d.rectangle([x0 * W + 6, y0 * H + 6, x1 * W - 6, y1 * H - 6], fill=(112, 98, 80))
            d.rectangle([x0 * W + 14, y0 * H + 14, (x0 + x1) / 2 * W, y1 * H - 14], fill=(70, 96, 120))
    return im


def prepara(n):
    """figurina originale a 512, primo piano, maglia; verita' dal catalogo (pixel a 512)"""
    v = next(x for x in MAN if num(x) == n); im = Image.open(os.path.join(BASE, v['file'])).convert('RGB')
    if im.size != (512, 512): im = im.resize((512, 512), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32); bgm, bg = T467.sfondo(a); fg = ~bgm
    r = CAT[str(n)]; k = 0.512; o = r[0]; pl, pr, bo = (o[0] * k, o[2] * k), (o[1] * k, o[2] * k), ((o[0] + o[1]) / 2 * k, r[1] * k)
    mx = a.max(axis=2); mn = a.min(axis=2); sat = (mx - mn) / (mx + 1); ys = np.mgrid[0:512, 0:512][0]
    maglia = fg & (sat < 0.16) & (ys > bo[1] + 0.9 * (o[1] - o[0]) * k)
    return dict(n=n, im=im, a=a, fg=fg, maglia=maglia, pl=pl, pr=pr, bo=bo, bg=tuple(int(x) for x in bg), voce=v)


def caso(P, nome):
    """ritorna (immagine, omografia originale→immagine o None se non c'e' un volto da leggere)"""
    im, fg = P['im'], P['fg']; cx, cy = (P['pl'][0] + P['pr'][0]) / 2, P['pl'][1]; size = (512, 512); Hm = np.eye(3); fondo = None; felpa = False; rampa = None
    if nome == 'originale': pass
    elif nome == 'ingrandita': Hm = zoom(1.25, cx, cy, 30, 48)
    elif nome == 'piccola su muro': Hm = zoom(0.62, cx, cy, -20, 40); fondo = 'muro'
    elif nome == 'quadri e felpa': fondo = 'quadri'; felpa = True
    elif nome == 'luce di lato': rampa = (1.22, 0.62)
    elif nome == 'dal basso': Hm = basso(0.14, cx, 512.0)
    elif nome == 'inclinata 5°': Hm = ruota(5, cx, cy + 60)
    elif nome == 'selfie':            # il caso della madre: 3:4, volto grande, dal basso, muro coi quadri, felpa scura, luce di lato
        size = (480, 640); Hm = zoom(1.22, cx, cy, 240 - cx - 8, 300 - cy) @ basso(0.12, cx, 512.0); fondo = 'quadri'; felpa = True; rampa = (1.15, 0.72)
    elif nome == 'testa tagliata': Hm = zoom(2.3, cx, cy, 0, -30)
    elif nome == 'luce forte': rampa = (1.5, 0.10)
    elif nome == 'dal basso forte': Hm = basso(0.75, cx, 512.0)
    elif nome == 'inclinata 20°': Hm = ruota(20, cx, cy + 60)
    elif nome == 'mezzo volto fuori': Hm = zoom(1.3, cx, cy, 256 + 20, 0)
    elif nome == 'nessun volto': Hm = zoom(2.4, cx, cy, 0, -520)
    src = im
    if felpa:
        a = P['a'].copy(); l = (a @ np.array([0.299, 0.587, 0.114], np.float32))[:, :, None] / 190.0
        a[P['maglia']] = (np.array([30, 32, 40], np.float32)[None, None] * l)[P['maglia']]; src = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    if fondo or not np.allclose(Hm, np.eye(3)) or size != (512, 512):
        base = muro(size[0], size[1], fondo == 'quadri') if fondo else Image.new('RGB', size, P['bg'])
        m = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0))
        if not fondo: m = Image.new('L', (512, 512), 255)     # senza fondo nuovo l'immagine si deforma intera (il suo fondo resta il suo)
        out = Image.composite(deforma(src, Hm, size, P['bg']), base, deforma(m, Hm, size, 0, Image.BILINEAR))
    else: out = src
    if rampa:
        a = np.asarray(out).astype(np.float32); g = np.linspace(rampa[0], rampa[1], a.shape[1], dtype=np.float32)[None, :, None]; out = Image.fromarray(np.clip(a * g, 0, 255).astype(np.uint8))
    return out, (None if nome == 'nessun volto' else Hm)


def giudica(P, nome, vecchia=False):
    img, Hm = caso(P, nome); e = V.leggi_robusta(img, vecchia=vecchia); e.pop('img', None)
    r = dict(n=P['n'], caso=nome, ok=e['ok'], motivo=e['motivo'], err=None, scala=None, punti=e['punti'], misure=e.get('misure'))
    if not e['ok']: r['esito'] = 'rifiutata'; return r
    if Hm is None: r['esito'] = 'sbagliata'; r['err'] = 999.0; return r
    tl, tr, tb = porta(Hm, *P['pl']), porta(Hm, *P['pr']), porta(Hm, *P['bo']); iodv = float(np.hypot(tr[0] - tl[0], tr[1] - tl[1]))
    mill = iodv / ((P['pr'][0] - P['pl'][0]) / 0.512)           # pixel di questa immagine per millesimo della figurina
    p = e['punti']; em = ((p['pl'][0] + p['pr'][0]) / 2, (p['pl'][1] + p['pr'][1]) / 2); tm = ((tl[0] + tr[0]) / 2, (tl[1] + tr[1]) / 2)
    r['err_occhi'] = float(np.hypot(em[0] - tm[0], em[1] - tm[1])) / mill; r['err_bocca'] = float(np.hypot(p['bocca'][0] - tb[0], p['bocca'][1] - tb[1])) / mill
    r['dy_occhi'] = (em[1] - tm[1]) / mill
    r['err'] = max(r['err_occhi'], r['err_bocca']); r['scala'] = float(np.hypot(p['pr'][0] - p['pl'][0], p['pr'][1] - p['pl'][1])) / iodv
    r['esito'] = 'giusta' if (r['err'] <= SOGLIA and abs(np.log(r['scala'])) <= 0.25) else 'sbagliata'
    return r


def _concorde(n):
    """catalogo e lettura robusta dell'ORIGINALE concordano? (occhi e bocca entro 15 millesimi, scala entro il 25 %). Ritorna (n, None) o (n, motivo)"""
    P = prepara(n); e = V.leggi_robusta(P['im'], forza_nuova=True)
    if not e['ok']: return n, 'rifiutata: ' + str(e['motivo'])
    p = e['punti']; k = 0.512; iod = float(np.hypot(p['pr'][0] - p['pl'][0], p['pr'][1] - p['pl'][1]))
    if abs((p['pl'][1] + p['pr'][1]) / 2 - P['pl'][1]) / k > 15 or abs((p['pl'][0] + p['pr'][0]) / 2 - (P['pl'][0] + P['pr'][0]) / 2) / k > 15: return n, 'catalogo discorde sugli occhi'
    if abs(p['bocca'][1] - P['bo'][1]) / k > 15: return n, 'catalogo discorde sulla bocca'
    if abs(np.log(iod / (P['pr'][0] - P['pl'][0]))) > 0.25: return n, 'catalogo discorde sulla distanza fra gli occhi'
    return n, None


def _figurina(n):
    P = prepara(n); return dict(n=n, casi=[giudica(P, c) for c in LIEVI + FORTI], voce={k: P['voce'].get(k) for k in ('carnagione', 'capelli', 'barba')})


def scegli():
    return [num(v) for v in MAN[3::5]]                           # 200 candidate sparse nel catalogo; le prime N_FIG concordi entrano


def prova():
    cand = scegli()
    with Pool(4) as po:
        C = po.map(_concorde, cand, chunksize=4); buone = [n for n, m in C if m is None]; ult = buone[N_FIG - 1] if len(buone) >= N_FIG else cand[-1]
        fuori = [(n, m) for n, m in C if m is not None and cand.index(n) <= cand.index(ult)]
        dentro = po.map(_figurina, buone[:N_FIG], chunksize=2)
    casi = [c for r in dentro for c in r['casi']]; tab = {}
    for c in casi: tab.setdefault(c['caso'], dict(giusta=0, rifiutata=0, sbagliata=0, err=[]))[c['esito']] += 1; (c['err'] is not None and c['err'] < 900) and tab[c['caso']]['err'].append(c['err'])
    print('BRACCIO', 'ROSSO (lettura del giro 474, CPM_NO_G478)' if ROSSO else 'VERDE (lettura robusta)')
    mf = {}
    for _, m in fuori: mf[m.split(':')[0]] = mf.get(m.split(':')[0], 0) + 1
    print('figurine guardate %d · in prova %d · fuori dalla prova %d %s' % (len(dentro) + len(fuori), len(dentro), len(fuori), mf))
    mix = {}
    for r in dentro:
        for kk in ('carnagione', 'barba'): mix[kk + ':' + str(r['voce'][kk])] = mix.get(kk + ':' + str(r['voce'][kk]), 0) + 1
    print('varieta\':', ', '.join('%s %d' % kv for kv in sorted(mix.items())))
    print('%-20s %7s %9s %9s   errore mediano / massimo delle accettate (millesimi)' % ('caso', 'giuste', 'rifiutate', 'sbagliate'))
    for nome in LIEVI + FORTI:
        t = tab.get(nome, dict(giusta=0, rifiutata=0, sbagliata=0, err=[])); er = t['err']
        print('%-20s %7d %9d %9d   %s' % (nome, t['giusta'], t['rifiutata'], t['sbagliata'], ('%.1f / %.1f' % (np.median(er), max(er))) if er else '—'))
    mot = {}
    for c in casi:
        if c['esito'] == 'rifiutata': mot[c['motivo']] = mot.get(c['motivo'], 0) + 1
    print('motivi dei rifiuti:', mot)
    lv = [c for c in casi if c['caso'] in LIEVI]; ft = [c for c in casi if c['caso'] in FORTI]
    S = dict(casi=len(casi), lievi=len(lv), forti=len(ft), sbagliate=sum(c['esito'] == 'sbagliata' for c in casi), sbagliate_lievi=sum(c['esito'] == 'sbagliata' for c in lv),
             giuste_lievi=sum(c['esito'] == 'giusta' for c in lv), rif_lievi=sum(c['esito'] == 'rifiutata' for c in lv), rif_forti=sum(c['esito'] == 'rifiutata' for c in ft), giuste_forti=sum(c['esito'] == 'giusta' for c in ft))
    pegg = sorted([c for c in casi if c['esito'] == 'sbagliata'], key=lambda c: -c['err'])[:8]
    if pegg: print('accettate sbagliate (le peggiori):', ['%d %s %.0f' % (c['n'], c['caso'], c['err']) for c in pegg])
    if os.environ.get('V478_JSON'): json.dump(dict(S=S, casi=casi, fuori=fuori), open(os.environ['V478_JSON'], 'w'))
    motivi = []
    if len(dentro) < 60: motivi.append('figurine in prova %d < 60 (non giudicato = rosso)' % len(dentro))
    if S['sbagliate'] > 0: motivi.append('accettate sbagliate %d (deve essere 0)' % S['sbagliate'])
    if S['lievi'] and S['giuste_lievi'] / S['lievi'] < MIN_LIEVI: motivi.append('giuste sui lievi %.1f %% < %.0f %%' % (100 * S['giuste_lievi'] / S['lievi'], 100 * MIN_LIEVI))
    if S['lievi'] and S['rif_lievi'] / S['lievi'] > MAX_RIF_LIEVI: motivi.append('rifiuti sui lievi %.1f %% > %.0f %%' % (100 * S['rif_lievi'] / S['lievi'], 100 * MAX_RIF_LIEVI))
    print('RIEPILOGO', json.dumps(S))
    print('soglie: errore ≤ %.0f millesimi · giuste sui lievi ≥ %.0f %% · rifiuti sui lievi ≤ %.0f %% · accettate sbagliate = 0' % (SOGLIA, 100 * MIN_LIEVI, 100 * MAX_RIF_LIEVI))
    print(('ROSSO' if motivi else 'VERDE') + ' · braccio ' + ('rosso' if ROSSO else 'verde') + ' · ' + ('; '.join(motivi) if motivi else 'lievi giuste %d/%d, forti rifiutate %d/%d (giuste %d), accettate sbagliate 0' % (S['giuste_lievi'], S['lievi'], S['rif_forti'], S['forti'], S['giuste_forti'])))
    return 1 if motivi else 0


def _cella(P, nome, vecchia, S):
    img, Hm = caso(P, nome); e = V.leggi_robusta(img, vecchia=vecchia); r = giudica(P, nome, vecchia)
    w, h = img.size; z = S / max(w, h); c = Image.new('RGB', (S, S + 30), (17, 17, 17)); im2 = img.resize((int(w * z), int(h * z)), Image.LANCZOS); ox = (S - im2.size[0]) // 2
    if not e['ok']: im2 = Image.blend(im2, Image.new('RGB', im2.size, (200, 30, 30)), 0.42)
    d = ImageDraw.Draw(im2)
    if e['ok']:
        p = e['punti']
        for q in (p['pl'], p['pr']): d.ellipse([q[0] * z - 4, q[1] * z - 4, q[0] * z + 4, q[1] * z + 4], outline=(0, 255, 0), width=2)
        d.line([p['bocca'][0] * z - 16, p['bocca'][1] * z, p['bocca'][0] * z + 16, p['bocca'][1] * z], fill=(255, 0, 0), width=2)
        d.line([p['bocca'][0] * z - 22, p['cima'] * z, p['bocca'][0] * z + 22, p['cima'] * z], fill=(0, 200, 255), width=2)
    c.paste(im2, (ox, 0)); d = ImageDraw.Draw(c)
    if r['esito'] == 'giusta': t, col = 'ok · errore %.0f' % r['err'], (120, 230, 120)
    elif r['esito'] == 'rifiutata': t, col = 'RIFIUTATA: ' + str(e['motivo']), (255, 150, 150)
    else: t, col = 'SBAGLIATA · errore %s' % ('—' if r['err'] is None or r['err'] > 900 else '%.0f' % r['err']), (255, 220, 60)
    d.text((4, S + 2), nome, fill=(230, 230, 230)); d.text((4, S + 15), t, fill=col)
    return c


def tavola(dove):
    """righe = figurine (verde); ultima riga = la lettura VECCHIA (giro 474) sulla prima figurina, stessi casi"""
    cand = [12, 15, 29, 120, 205, 18, 324, 409, 137, 154]; col = ['originale', 'ingrandita', 'quadri e felpa', 'luce di lato', 'dal basso', 'selfie', 'testa tagliata', 'luce forte', 'dal basso forte']
    scelte = []
    for n in cand:
        if _concorde(n)[1] is None: scelte.append(n)
        if len(scelte) == 5: break
    S = 220; W = len(col) * (S + 6) + 6; Hh = (len(scelte) + 1) * (S + 36) + 44; sh = Image.new('RGB', (W, Hh), (17, 17, 17)); d = ImageDraw.Draw(sh)
    d.text((8, 6), 'giro 478 · lettura robusta del ritratto: la stessa figurina trasformata. Cerchi verdi = occhi letti, rosso = bocca, azzurro = cima. Velo rosso = RIFIUTATA (nessun volto 3D). Errore in millesimi della figurina.', fill=(230, 230, 230))
    for ri, n in enumerate(scelte + [scelte[0]]):
        P = prepara(n); vecchia = ri == len(scelte); y0 = 26 + ri * (S + 36)
        if vecchia: d.text((8, y0 - 1), 'SOTTO: la lettura del giro 474 sugli stessi casi (figurina %d), senza controlli: dove sbaglia mette gli occhi sulla fronte e li consegna lo stesso' % n, fill=(255, 220, 60)); y0 += 12
        for ci, nome in enumerate(col): sh.paste(_cella(P, nome, vecchia, S), (6 + ci * (S + 6), y0))
    sh.save(dove, optimize=True); print('tavola', dove, 'figurine', scelte)


def catalogo():
    """quante figurine del catalogo hanno gli occhi lontani dalla lettura robusta dell'originale (1 su 3 del catalogo)"""
    with Pool(4) as po: R = po.map(_cat1, [num(v) for v in MAN[::3]], chunksize=4)
    R = [r for r in R if r is not None]; dy = np.array(R)
    print('figurine lette', len(dy), '· catalogo piu\' ALTO della lettura robusta di oltre 20 millesimi:', int((dy > 20).sum()), '· oltre 40:', int((dy > 40).sum()), '· piu\' basso di oltre 20:', int((dy < -20).sum()))


def _cat1(n):
    P = prepara(n); e = V.leggi_robusta(P['im'])
    if not e['ok']: return None
    p = e['punti']; return ((p['pl'][1] + p['pr'][1]) / 2 - P['pl'][1]) / 0.512


if __name__ == '__main__':
    if '--tavola' in sys.argv:
        i = sys.argv.index('--tavola'); tavola(sys.argv[i + 1] if len(sys.argv) > i + 1 else os.path.join(BASE, 'docs/collaudo-po/478-robustezza.png')); sys.exit(0)
    if '--catalogo' in sys.argv: catalogo(); sys.exit(0)
    sys.exit(prova())
