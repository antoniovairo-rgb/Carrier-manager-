# [giro 454] monta le foto di tests/visual/out/g454/foto (tests/visual/foto-454.mjs) in docs/collaudo-po/454-*.png:
# per giocatore e ora PRIMA (resa del 445) sopra e DOPO sotto (figurina | davanti | di lato | tre quarti da dietro | da dietro);
# 454-{notte,giorno}-partita.png: primi piani in partita vera (dopo).
import os
from PIL import Image
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = os.path.join(REPO, 'tests/visual/out/g454/foto'); O = os.path.join(REPO, 'docs/collaudo-po')
NOMI = ['Noah_Marshall', 'Keith_Carr', 'Rupert_Hammond', 'Gary_Howard', 'Oscar_Hayes', 'Declan_Russell', 'Sebastian_Maxwell', 'Keith_Thornton']
def pila(fs, out):
    fs = [f for f in fs if os.path.exists(f)]
    if not fs: return
    I = [Image.open(f).convert('RGB') for f in fs]; o = Image.new('RGB', (max(i.width for i in I), sum(i.height for i in I)), (17, 17, 17)); y = 0
    for i in I: o.paste(i, (0, y)); y += i.height
    o.save(out, optimize=True)
for tod, it in (('night', 'notte'), ('day', 'giorno')):
    for i, n in enumerate(NOMI, 1):
        pila([os.path.join(S, f'{tod}-prima-{n}-viste.png'), os.path.join(S, f'{tod}-dopo-{n}-viste.png')], os.path.join(O, f'454-{it}-{i}-{n.lower().replace("_", "-")}.png'))
    pila([os.path.join(S, f'{tod}-partita-{n}.png') for n in ('Noah_Marshall', 'Keith_Carr')], os.path.join(O, f'454-{it}-partita.png'))
print('ok')
