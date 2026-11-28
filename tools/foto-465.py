# [giro 465] foto per il PO: figurina del mister | PRIMA (457) | DOPO (465), dai fotogrammi di tests/visual/misura-465.mjs (tag prima/dopo)
# foto per il PO: per ogni ora e scena, figurina del mister | PRIMA (457) | DOPO (465)
import json,os,sys
from PIL import Image,ImageDraw,ImageFont
D='tests/visual/out/misura-465';OUTD='docs/collaudo-po'
I=json.load(open('assets/portraits/ai/indice.json'));F={r['n']:r['f'] for r in I['s']+I['g']}
pr=json.load(open(D+'/prima.json'));do=json.load(open(D+'/dopo.json'))
try: font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
except: font=ImageFont.load_default()
def crop(p,geo,full=False):
    im=Image.open(os.path.join(D,p)).convert('RGB')
    if full: return im.crop((0,70,412,915)).resize((300,616))
    import numpy as np
    a=np.asarray(im).astype(int);r,g,b=a[...,0],a[...,1],a[...,2]
    m=(r>95)&(r>g+12)&(g>b+5)&(r-b>35)&(r<250);m[:110]=False;m[-260:]=False
    # il volto = la finestra 120x120 con piu' pixel di pelle (la folla ha pixel sparsi, il viso un blocco pieno)
    ii=m.astype(np.int32).cumsum(0).cumsum(1);H0,W0=m.shape;B=120;best=(-1,0,0)
    for y in range(0,H0-B,8):
        for x in range(0,W0-B,8):
            v=ii[y+B,x+B]-ii[y,x+B]-ii[y+B,x]+ii[y,x]
            if v>best[0]:best=(v,y,x)
    if best[0]>1500:
        _,y,x=best;cx=x+B/2;cy=y+B/2-15;L=250
        return im.crop((int(cx-L/2),int(cy-L/2),int(cx+L/2),int(cy+L/2))).resize((300,300))
    if False:
        cx=(geo['ndcCima'][0]+geo['ndcMento'][0])/2*206+206; y1=(1-geo['ndcCima'][1])*457.5; y2=(1-geo['ndcMento'][1])*457.5
        cy=(y1+y2)/2+0.12*(y2-y1); L=max(120,2.4*abs(y2-y1))
        return im.crop((int(cx-L/2),int(cy-L/2),int(cx+L/2),int(cy+L/2))).resize((300,300))
    return im.crop((56,230,356,530)).resize((300,300))
def lab(im,t):
    d=ImageDraw.Draw(im);d.rectangle((0,0,im.width,30),fill=(20,20,20));d.text((8,3),t,fill=(255,255,255),font=font);return im
def fig(n,h):
    im=Image.open('assets/portraits/ai/'+F[n]).convert('RGB').resize((h,h));return im
def riga(celle):
    W=sum(c.width for c in celle);H=max(c.height for c in celle);r=Image.new('RGB',(W,H),'white');x=0
    for c in celle:r.paste(c,(x,0));x+=c.width
    return r
for k,ora in enumerate(['night','day']):
    P=[r for r in pr if r['ora']==ora][0];Q=[r for r in do if r['ora']==ora][0]
    # panchina: i 4 dello staff, primo piano
    righe=[]
    for a,b in zip(P['persone'],Q['persone']):
        n=b['fig']['n'];f=fig(n,300)
        righe.append(riga([lab(f,'FIGURINA mister n.%d'%n),lab(crop(a['foto'],a.get('geo')),'PRIMA 457'),lab(crop(b['foto'],b.get('geo')),'DOPO 465')]))
    tav=Image.new('RGB',(900,300*len(righe)),'white')
    for i,r in enumerate(righe):tav.paste(r,(0,i*300))
    tav.save(f'{OUTD}/465-panchina-{"notte" if ora=="night" else "giorno"}.png')
    # premiazione: figurina | prima intero | dopo intero | prima viso | dopo viso
    n=Q['premiazione']['fig']['n'];f=fig(n,300)
    cel=[lab(f,'FIGURINA n.%d'%n),lab(crop(P['premiazione']['foto'],None,True),'PRIMA 457'),lab(crop(Q['premiazione']['foto'],None,True),'DOPO 465')]
    r1=riga(cel)
    r2=riga([Image.new('RGB',(300,300),'white'),lab(crop(P['premiazione']['fotoViso'],P['premiazione'].get('geoViso')),'PRIMA viso'),lab(crop(Q['premiazione']['fotoViso'],Q['premiazione'].get('geoViso')),'DOPO viso')])
    tav=Image.new('RGB',(900,616+300),'white');tav.paste(r1,(0,0));tav.paste(r2,(0,616));tav.save(f'{OUTD}/465-premiazione-{"notte" if ora=="night" else "giorno"}.png')
print('ok')
