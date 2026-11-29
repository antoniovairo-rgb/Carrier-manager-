#!/usr/bin/env python3
"""[giro 488 · PO-700] I PUNTI DEL VOLTO delle 1.000 figurine, letti con la lettura robusta del giro 478 (tools/volto-478.py).
Perche': il catalogo del giro 467 (assets/aspetto/teste-467.json) mette la riga degli occhi sulle SOPRACCIGLIA e le «pupille» piu' strette
delle iridi vere, e a volte la bocca sui baffi (misurato nel 488 su 1.000 figurine: vedi docs/sviluppo/RAPPORTO-giro488.md). La testa 3D
allineava il ritratto su quei punti: occhi dipinti sotto le orbite, bocca sul mento, volto «incollato».
Scrive assets/teste470/volti-488.json: {"v":1,"t":{n:[xs,ys,xd,yd,bocca,fonte]}} in millesimi dell'immagine (iride sinistra e destra
nell'immagine, riga fra le labbra). fonte: 1 = lettura robusta accettata · 2 = rifiutata dai controlli pensati per i selfie e riletta coi margini larghi (guardate tutte
sul foglio) · 3 = punti presi a mano (4 figurine) · 0 = stima dal catalogo (oggi nessuna).
Uso: python3 -B tools/volti-488.py            (riscrive il file; deterministico)
     python3 -B tools/volti-488.py --controlla (confronta col file su disco: esce 1 se differisce)"""
import importlib.util, json, os, sys
from multiprocessing import Pool
from PIL import Image
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FUORI = os.path.join(BASE, 'assets', 'teste470', 'volti-488.json')
# le figurine che la lettura rifiuta anche coi margini larghi: punti presi A MANO su un ingrandimento (giro 488, dichiarato). fonte 3.
A_MANO = {30: [395, 394, 595, 394, 611], 123: [395, 391, 603, 391, 615], 617: [393, 376, 590, 376, 582], 699: [378, 361, 603, 361, 586]}
_v = None
def _mod():
    global _v
    if _v is None:
        sp = importlib.util.spec_from_file_location('v478', os.path.join(BASE, 'tools', 'volto-478.py')); _v = importlib.util.module_from_spec(sp); sp.loader.exec_module(_v)
    return _v
def una(m):
    v = _mod(); n = int(m['id'][3:])
    try:
        im = Image.open(os.path.join(BASE, m['file'])).convert('RGB'); r = v.leggi_robusta(im, capelli=m['capelli'], barba=('barba' in m['barba']), forza_nuova=True)
        if r['ok']:
            k = 1000.0 / im.size[0]; (a, b) = r['punti']['iridi']; return n, [round(a[0] * k), round(a[1] * k), round(b[0] * k), round(b[1] * k), round(r['punti']['bocca'][1] * k), 1], None
        # [rifiutate] i controlli della lettura robusta sono tarati per NON consegnare un selfie dubbio; sulle figurine nostre un rifiuto
        # per «proporzioni» o «fondo» (chiome lunghe, volti femminili dello staff) si rilegge coi margini larghi: i punti si guardano poi
        # sul foglio di controllo (docs/collaudo-po/488-punti-rifiutate.png). fonte 2 = riletta coi margini larghi.
        m0, v.MARGINE = v.MARGINE, 50.0
        try: r2 = v.leggi_robusta(im, capelli=m['capelli'], barba=('barba' in m['barba']), forza_nuova=True)
        finally: v.MARGINE = m0
        if r2['ok']:
            k = 1000.0 / im.size[0]; (a, b) = r2['punti']['iridi']; return n, [round(a[0] * k), round(a[1] * k), round(b[0] * k), round(b[1] * k), round(r2['punti']['bocca'][1] * k), 2], None
        return n, None, r['motivo'] + '→' + str(r2['motivo'])
    except Exception as e:
        return n, None, 'errore: ' + str(e)[:80]
def main():
    man = json.load(open(os.path.join(BASE, 'assets', 'portraits', 'ai', 'manifest.json'))); cat = json.load(open(os.path.join(BASE, 'assets', 'aspetto', 'teste-467.json')))['t']
    with Pool(max(1, min(8, os.cpu_count() or 1))) as p: R = p.map(una, man, chunksize=8)
    t = {}; rif = {}; sc = []
    for n, riga, mot in R:
        if riga:
            t[str(n)] = riga; c = cat.get(str(n))
            if c and riga[5] == 1: iod = riga[2] - riga[0]; sc.append(((riga[1] + riga[3]) / 2 - c[0][2], iod / max(1, c[0][1] - c[0][0]), riga[4] - c[1], (riga[0] + riga[2]) / 2 - (c[0][0] + c[0][1]) / 2))
        else: rif[n] = mot
    med = lambda L: sorted(L)[len(L) // 2]
    dy, kx, db, dc = [med([s[i] for s in sc]) for i in range(4)]
    for n, mot in rif.items():
        c = cat.get(str(n))
        if n in A_MANO: t[str(n)] = A_MANO[n] + [3]; continue
        if not c: continue
        cx = (c[0][0] + c[0][1]) / 2 + dc; h = (c[0][1] - c[0][0]) * kx / 2; y = round(c[0][2] + dy); t[str(n)] = [round(cx - h), y, round(cx + h), y, round(c[1] + db), 0]
    out = json.dumps({'v': 1, 'nota': 'iride sinistra x,y · iride destra x,y · riga fra le labbra (millesimi) · fonte 1 lettura robusta, 2 riletta coi margini larghi, 3 a mano', 't': {k: t[k] for k in sorted(t, key=int)}}, separators=(',', ':'))
    print(f'figurine {len(man)} · lette {len(sc)} · rifiutate {len(rif)} (stimate) · scarto mediano dal catalogo: occhi {dy:+.0f} millesimi in basso, distanza x{kx:.3f}, bocca {db:+.0f}')
    mot = {}
    for m in rif.values(): mot[m] = mot.get(m, 0) + 1
    print('motivi dei rifiuti:', mot)
    import statistics as st
    print('scarto riga occhi: quantili', [round(sorted(s[0] for s in sc)[int(len(sc) * q)]) for q in (0.05, 0.25, 0.5, 0.75, 0.95)], '· bocca', [round(sorted(s[2] for s in sc)[int(len(sc) * q)]) for q in (0.05, 0.25, 0.5, 0.75, 0.95)], '· distanza', [round(sorted(s[1] for s in sc)[int(len(sc) * q)], 3) for q in (0.05, 0.25, 0.5, 0.75, 0.95)])
    if '--controlla' in sys.argv:
        ok = os.path.exists(FUORI) and open(FUORI).read() == out; print('controllo:', 'identico' if ok else 'DIVERSO'); sys.exit(0 if ok else 1)
    open(FUORI, 'w').write(out); print('scritto', FUORI, len(out), 'byte')
if __name__ == '__main__': main()
