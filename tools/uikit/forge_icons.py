"""Wählt aus dem Fundus (Zuordner-Atlanten) je Form × stärkstem Stein sechs Bilder, eins je Güte des Werkstoffs (Florens, 4.12.).
Nur Pakete mit 32x32-Pixelbildern und geklärter Lizenz, nur scharfe Bilder (kaum halbdurchsichtige Pixel)."""
import json, colorsys, sys, os
from PIL import Image, ImageDraw
D=os.environ.get('FUNDUS', '/tmp/fundus/')  # Ordner mit img.json, pool.json, feat.json, atlas0–4.png aus dem Zuordner
img=json.load(open(D+'img.json')); pool=json.load(open(D+'pool.json')); F={int(k):v for k,v in json.load(open(D+'feat.json')).items()}
BAN=set(json.load(open(os.path.join(os.path.dirname(__file__), 'forge_icons_ban.json')))) if len(sys.argv)<2 else set(json.load(open(os.path.join(os.path.dirname(__file__), 'forge_icons_ban.json'))))
A=[Image.open(D+f'atlas{i}.png').convert('RGBA') for i in range(5)]
def tile(n):
    pg,k=divmod(n,3072); r,c=divmod(k,64); return A[pg].crop((c*32,r*32,c*32+32,r*32+32))
EL={'f':'#ff7a2f','i':'#5ab4ff','b':'#dff3ff','r':'#c08a4f','d':'#8a6bb8','l':'#ffe27a','z':'#b8a7ff','y':'#6fdc7a','x':'#b9b3a6','g':'#a6f0ef','t':'#2f5f8f','v':'#4a3f5c','c':'#d8b07a','a':'#c2303e'}
hx=lambda h:tuple(int(h[i:i+2],16)/255 for i in (1,3,5))
def col(n):
    px=[p for p in tile(n).getdata() if p[3]>200]
    # Farbe: nach Sättigung gewichtet, dazu Helligkeit
    sw=0;acc=[0,0,0];L=0
    for r,g,b,a in px:
        h,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255); w=0.15+s*v
        acc[0]+=r/255*w;acc[1]+=g/255*w;acc[2]+=b/255*w;sw+=w;L+=v
    return [c/sw for c in acc], L/len(px), len(set(p[:3] for p in px))
def dist(c,t):
    h1,s1,v1=colorsys.rgb_to_hsv(*c); h2,s2,v2=colorsys.rgb_to_hsv(*t)
    dh=min(abs(h1-h2),1-abs(h1-h2))
    return (dh*4*min(s1,s2)*2)**2+((s1-s2)*1.2)**2+((v1-v2)*1.0)**2
def shape_ok(f,n):
    q=F.get(n)
    if not q: return False
    if f=='k': return q['w']>=22 and q['h']>=22 and q['fill']<0.45
    if f=='t': return q['w']>=20 and q['h']>=20 and q['sym']>0.85 and q['fill']>0.6 and q['gap']<3
    if f=='s': return q['h']>=18
    if f=='a': return q['w']>=12 and q['h']>=12
    if f=='u': return q['h']>=16
N=6  # Bilder je Form × Stein: eins je Güte des Werkstoffs 1–6
PICK={}
for f in ['k','t','s','a','u']:
    cand=[n for n in pool[f] if n not in BAN and shape_ok(f,n)]
    C={n:col(n) for n in cand}
    used=set(); PICK[f]={}
    # seltene, „schwierige“ Farben zuerst
    for e in sorted(EL,key=lambda e:-colorsys.rgb_to_hsv(*hx(EL[e]))[1]):
        sc=sorted((dist(C[n][0],hx(EL[e])),n) for n in cand if n not in used)
        top=[n for _,n in sc[:N]]; used.update(top)
        top.sort(key=lambda n:C[n][2])  # einfach → prächtig
        PICK[f][e]=top
json.dump(PICK,open(D+'pick.json','w'))
# Vorschau: Zeile je Form, je Stein drei Bilder
rows=len(PICK); W=14*N*34+14*8
out=Image.new('RGBA',(W,rows*40+4),(30,27,25,255)); d=ImageDraw.Draw(out)
for ri,f in enumerate(PICK):
    x=4
    for e in EL:
        d.rectangle((x-2,ri*40+2,x+N*34,ri*40+38),outline=EL[e])
        for n in PICK[f][e]:
            out.alpha_composite(tile(n),(x,ri*40+4)); x+=34
        x+=8
out.save(D+'preview.png')
print({f:sum(len(v) for v in PICK[f].values()) for f in PICK})

# Sammelbild für das Spiel: jedes gewählte Bild einmal, 32 × 32, 16 Spalten → src/css/ui/forge.png + das Modul 40-forgespr.js (Pfad aus src/module.json)
if len(sys.argv) > 1:
    REPO = sys.argv[1]
    order = []
    for f in PICK:
        for e in PICK[f]:
            for n in PICK[f][e]:
                if n not in order: order.append(n)
    cols = 16; rows = (len(order) + cols - 1) // cols
    sh = Image.new('RGBA', (cols * 32, rows * 32), (0, 0, 0, 0))
    for i, n in enumerate(order): sh.alpha_composite(tile(n), ((i % cols) * 32, (i // cols) * 32))
    sh.save(REPO + '/src/css/ui/forge.png', optimize=True)
    m = {f: {e: [order.index(n) for n in PICK[f][e]] for e in PICK[f]} for f in PICK}
    src = sorted({img[n][9] for n in order})
    js = ('/* Autobattler · Bilder für geschmiedete Gegenstände: Form → stärkster Stein → [Güte 1 … 6 des Werkstoffs] = Feld in css/ui/forge.png\n'
          '   (32 × 32, ' + str(cols) + ' Spalten). Aus Florens\' Fundus (Bilder-Zuordner) nach Farbe des Steins gewählt, nur 32x32-Pixelbilder.\n'
          '   Erzeugt mit tools/uikit/forge_icons.py – nicht von Hand ändern. Quellen: ' + ', '.join(src) + ' */\n'
          'const FGSPR = ' + json.dumps({'cols': cols, 'rows': rows, 'm': m}, separators=(',', ':')) + ';\n')
    open(__import__('modpfad').modpfad(REPO + '/src', '40-forgespr.js'), 'w').write(js)
    print(len(order), 'Bilder,', rows, 'Zeilen; Quellen:', src)
