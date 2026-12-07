#!/usr/bin/env python3
"""[giro 470 · PO-700] DATI PER FIGURINA della testa 3D: assets/teste470/figurine.json.
Unisce le misure del ritratto del giro 467 (assets/aspetto/teste-467.json: occhi, bocca, cima, attaccatura, sagoma, colore dei capelli,
sfondo, mandibola — rigenerabili con tools/teste-467.py) con la CLASSE DI VOLUME dei capelli letta dal catalogo dei ritratti
(assets/portraits/ai/manifest.json, campo «capelli»). La classe decide SOLO quanto volume puo' avere la chioma e se ha un nodo dietro:
attaccatura, stempiatura, barba, baffi e colori si leggono dal ritratto, non da una tabella.
  R rasati · S stempiati e corti · D corti lisci · W corti mossi · C ricci corti · M ricci medi · A afro · L lunghi raccolti · F lunghi sciolti / caschetto
E una seconda voce dal catalogo (campo «barba»): se la barba copre la MANDIBOLA (barba corta, barba piena) oppure no (rasato, baffi,
pizzetto). Serve solo per i lati della testa, che il ritratto non mostra: quanta barba, fin dove e di che colore lo dice il ritratto.
(Provato a leggerlo dal ritratto: una barba bionda corta e l'ombra sotto la mandibola di un rasato danno lo stesso numero.)
Riga: [occhi[sx,dx,y], bocca, cima, attaccatura, quota chioma %, sagoma[23], capelli hex, sfondo hex, classe, mandibola, barba sulla mandibola 0/1, pizzetto 0/1 (giro 667)]  (millesimi del lato)
Uso: python3 tools/teste-470-figurine.py   (deterministico; dipendenze: nessuna oltre la libreria standard — giro 729)
     python3 tools/teste-470-figurine.py --controlla   (rigenera in memoria e confronta col file su disco: esce 1 se differiscono)"""
import json, os, re, sys
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def classe(c):
    c = c or ''
    if 'rasat' in c: return 'R'
    if 'stempiat' in c: return 'S'
    if 'afro' in c: return 'A'
    if 'raccolt' in c: return 'L'
    if 'caschetto' in c or 'lunghi' in c: return 'F'
    if 'ricci medi' in c: return 'M'
    if 'ricc' in c: return 'C'
    if 'mossi' in c or 'ondulat' in c: return 'W'
    return 'D'


def attaccatura():
    """[giro 729 · PO-870] ATT_AZ/ATT_Y letti dal TESTO di tools/teste-470.py (ast, senza eseguirlo): importarlo come modulo tirava
    dentro scipy (che serve solo alle maglie), e nelle sessioni cloud scipy non c'e'. Stessi numeri, una sola sorgente."""
    import ast
    src = open(os.path.join(BASE, 'tools', 'teste-470.py'), encoding='utf-8').read(); v = {}
    for nodo in ast.parse(src).body:
        if isinstance(nodo, ast.Assign) and len(nodo.targets) == 1 and isinstance(nodo.targets[0], ast.Name) and nodo.targets[0].id in ('ATT_AZ', 'ATT_Y'):
            v[nodo.targets[0].id] = ast.literal_eval(nodo.value)
    assert set(v) == {'ATT_AZ', 'ATT_Y'} and len(v['ATT_AZ']) == len(v['ATT_Y']), 'ATT_AZ/ATT_Y non trovati in tools/teste-470.py'
    return v['ATT_AZ'], v['ATT_Y']


def main():
    man = json.load(open(os.path.join(BASE, 'assets/portraits/ai/manifest.json'))); t467 = json.load(open(os.path.join(BASE, 'assets/aspetto/teste-467.json')))
    az, ay = attaccatura()
    out = {'v': 1, 'ang': t467['ang'], 'att': [az, ay], 't': {}}   # 'att': la linea anatomica dell'attaccatura (stessi numeri dello strumento della maglia)
    for v in man:
        n = str(int(re.sub(r'\D', '', v['id']))); r = t467['t'].get(n)
        if not r: continue
        bb = v.get('barba') or ''; mand = 1 if (re.search('barba|piena|corta', bb) and not re.search('rasato|senza|nessuna', bb)) else 0
        pz = 1 if (not mand and re.search('pizzetto', bb)) else 0   # [giro 667 · PO-774] pizzetto: il fondo va sul contorno del mento 3D (_leggi470)
        out['t'][n] = [r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], classe(v.get('capelli')), r[9], mand, pz]
    p = os.path.join(BASE, 'assets/teste470/figurine.json'); testo = json.dumps(out, separators=(',', ':'))
    if '--controlla' in sys.argv:   # [giro 729] rigenera in memoria e confronta col file su disco, byte per byte: esce 1 se differiscono
        su_disco = open(p, encoding='utf-8').read(); ok = su_disco == testo
        print('figurine', len(out['t']), '·', 'IDENTICA al file su disco' if ok else 'DIVERSA dal file su disco', '(%d contro %d byte)' % (len(testo.encode()), len(su_disco.encode())))
        sys.exit(0 if ok else 1)
    open(p, 'w').write(testo)
    print('figurine', len(out['t']), '·', os.path.getsize(p), 'byte')


if __name__ == '__main__':
    main()
