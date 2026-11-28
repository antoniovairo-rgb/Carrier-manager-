# [giro 461] monta le foto di tests/visual/out/g461/foto (tests/visual/foto-461.mjs) in docs/collaudo-po/461-*.png:
# per giocatore e ora PRIMA (resa del 454) sopra e DOPO sotto (figurina | davanti | di lato | tre quarti da dietro | da dietro);
# 461-{notte,giorno}-partita.png: primi piani in partita vera (dopo).
import os
from PIL import Image
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = os.path.join(REPO, 'tests/visual/out/g461/foto'); O = os.path.join(REPO, 'docs/collaudo-po')
NOMI = ['Noah_Marshall', 'Keith_Carr', 'Rupert_Hammond', 'Jackson_Burke', 'Connor_Quinn', 'Sebastian_Maxwell']
def pila(fs, out):
    fs = [f for f in fs if os.path.exists(f)]
    if not fs: return
    I = [Image.open(f).convert('RGB') for f in fs]; o = Image.new('RGB', (max(i.width for i in I), sum(i.height for i in I)), (17, 17, 17)); y = 0
    for i in I: o.paste(i, (0, y)); y += i.height
    o.save(out, optimize=True)
for tod, it in (('night', 'notte'), ('day', 'giorno')):
    for i, n in enumerate(NOMI, 1):
        pila([os.path.join(S, f'{tod}-prima-{n}-viste.png'), os.path.join(S, f'{tod}-dopo-{n}-viste.png')], os.path.join(O, f'461-{it}-{i}-{n.lower().replace("_", "-")}.png'))
    pila([os.path.join(S, f'{tod}-partita-{n}.png') for n in ('Noah_Marshall', 'Keith_Carr')], os.path.join(O, f'461-{it}-partita.png'))
print('ok')
