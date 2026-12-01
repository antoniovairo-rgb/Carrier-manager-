#!/usr/bin/env python3
"""[giro 493 · PO-713] LA LARGHEZZA DELLE ALI DEL NASO su TUTTE le 1.000 figurine.
Coi punti veri del volto (volti-488.json: iridi e riga fra le labbra) e la punta/base del naso del giro 491 (visi-491.json), alla quota
delle narici (fra punta e base) si legge il profilo orizzontale della luce, lisciato: ai due lati dell'asse la NARICE e' la valle piu'
scura fra 0,08 e 0,34 distanze fra le iridi. Larghezza del naso = distanza fra le due narici / distanza fra le iridi.
Perche' le narici e non il solco ala-guancia: provato prima il solco (finestra 0,17-0,45): la valle piu' scura era sempre la narice e
880 letture su 1.000 uscivano asimmetriche (foglio di controllo guardato). La distanza fra le narici segue la larghezza delle ali; NON e'
la larghezza delle ali misurata. Lettura scartata (dichiarata) se i due lati sono troppo diversi (|sx-dx|/(sx+dx) > 0,2: chi guarda appena di lato ha una narice piu' vicina all'asse, la somma resta) o se la valle non e' netta.
Scrive assets/teste470/visi-493.json e stampa la distribuzione.  Uso: python3 tools/visi-493.py [--stampa]"""
import json, os, sys
import numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(__file__), '..')


def main():
    man = json.load(open(os.path.join(R, 'assets/portraits/ai/manifest.json'))); V = json.load(open(os.path.join(R, 'assets/teste470/volti-488.json')))['t']
    N = json.load(open(os.path.join(R, 'assets/teste470/visi-491.json')))['t']
    out = {}; scart = 0; L = 500; k = L / 1000
    for m in man:
        n = str(int(''.join(c for c in m['id'] if c.isdigit()))); p = V.get(n); v = N.get(n)
        if not p or not v: continue
        lum = np.asarray(Image.open(os.path.join(R, m['file'])).convert('RGB').resize((L, L), Image.BILINEAR)).astype(np.float32) @ np.array([0.3, 0.59, 0.11], np.float32)
        ox, oy, my = (p[0] + p[2]) / 2 * k, (p[1] + p[3]) / 2 * k, p[4] * k; iod = (p[2] - p[0]) * k; h = my - oy
        f0 = v[3] + 0.02; f1 = max(f0 + 0.03, min(v[4], v[3] + 0.16))
        y0, y1 = int(round(oy + f0 * h)), int(round(oy + f1 * h)) + 1
        prof = lum[y0:y1, :].mean(0); prof = np.convolve(prof, np.ones(5) / 5, 'same')
        lati = []
        for s in (-1, 1):
            xs = np.array([int(round(ox + s * t * iod)) for t in np.arange(0.08, 0.341, 0.005)])
            xs = xs[(xs > 2) & (xs < L - 3)]
            if len(xs) < 10: lati.append(None); continue
            i = int(np.argmin(prof[xs])); bordi = max(prof[xs[:max(1, i)]].max(), prof[xs[i:]].max())
            lati.append(abs(xs[i] - ox) / iod if (bordi - prof[xs[i]] > 4 and 0 < i < len(xs) - 1) else None)
        if None in lati or abs(lati[0] - lati[1]) / (lati[0] + lati[1]) > 0.2: out[n] = None; scart += 1; continue
        out[n] = round(lati[0] + lati[1], 3)
    vv = np.array([x for x in out.values() if x])
    js = {'v': 1, 'nota': 'distanza fra le narici / distanza fra le iridi, per figurina (null = lettura scartata) · giro 493, tools/visi-493.py',
          'mediana': round(float(np.median(vv)), 3), 't': out}
    json.dump(js, open(os.path.join(R, 'assets/teste470/visi-493.json'), 'w'), separators=(',', ':'))
    print(f"narici/iridi: {len(vv)} lette, {scart} scartate · mediana {np.median(vv):.3f} · p10 {np.percentile(vv,10):.3f} · p90 {np.percentile(vv,90):.3f} · min {vv.min():.3f} max {vv.max():.3f}")
    if '--stampa' in sys.argv:
        for n in ('858', '84', '129', '773', '664', '164', '405', '575', '782', '560'): print(n, out.get(n))


if __name__ == '__main__':
    main()
