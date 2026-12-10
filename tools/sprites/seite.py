"""Pixel-Sprites · Seitenansicht für die Bildstreifen beim Rüsten (Florens, 10.12.: „beim lager der hochelfen
marschieren hinten hochelfen entlang. pikeniermodelle in seitenansicht nutzen“).

Dieselben Figuren wie im Atlas (voelker/<kürzel>.py), aber fast von der Seite (Kamera HOEHE_SEITE Grad), Blick nach
rechts, ohne Bodenschatten, klein (SKALA_SEITE). Bilder: 0 Stehen, 1/2 Gehen. Schreibt ein Spielmodul mit dem Bild
als data-URI (kein Nachladen, auch im gebündelten Spiel):

    python3 tools/sprites/seite.py he hPI          → src/inhalt/voelker/he/he-rotte.js

Das Modul meldet sich mit regRotte(volk, {...}) an (kern/ui/42-tabscene-figuren.js).
"""
import base64, io, math, os, sys, importlib
import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import raster  # noqa: E402

HOEHE_SEITE = float(os.environ.get('HOEHE', 20.0))  # Grad: fast von der Seite, ein wenig von oben, damit Helm und Schultern Form haben
SKALA_SEITE = float(os.environ.get('SKALA', 0.8))  # Pixel je Einheit: Elf (≈ 25 Einheiten) gut 19 Pixel hoch – hintere Schicht im PC-Streifen


def kamera(grad):
    e = math.radians(grad)
    raster.HOEHE = grad
    raster.BLICK = np.array([0.0, math.cos(e), -math.sin(e)])
    raster.OBEN = np.array([0.0, math.sin(e), math.cos(e)])
    h = raster.LICHT - raster.BLICK
    raster.GLANZ_H = h / np.linalg.norm(h)


def male(volk, k, bilder=(0, 1, 2)):
    kamera(HOEHE_SEITE)
    import bild
    import farben
    from figur import figur
    bild.OBEN = raster.OBEN
    V = importlib.import_module('voelker.' + volk)
    spec = V.EINHEITEN[k]
    raster.setze_skala(SKALA_SEITE)
    P = [farben.palette(V.FARBEN, 0)]
    B, H, ax, ay = 200, 200, 100, 150
    from PIL import Image
    roh = []
    for b in bilder:
        F0, _ = figur(spec, b)
        F = raster.bewege(F0, raster.dreh_z(-math.pi / 2))  # Blick nach rechts
        roh.append(bild.zeichne(F, P, B, H, ax, ay, (0.01, 0.01))[0])
    box = None
    for i, im in enumerate(roh):
        a = np.array(im)
        a[a[:, :, 3] < 200] = 0  # Reste des (abgeschalteten) Bodenschattens weg
        roh[i] = im = Image.fromarray(a, 'RGBA')
        bb = im.getbbox()
        box = bb if box is None else (min(box[0], bb[0]), min(box[1], bb[1]), max(box[2], bb[2]), max(box[3], bb[3]))
    x0, y0, x1, y1 = box
    zb, zh = x1 - x0, y1 - y0
    st = Image.new('RGBA', (zb * len(roh), zh))
    for i, im in enumerate(roh):
        st.paste(im.crop(box), (i * zb, 0))
    return st, zb, zh, ax - x0, ay - y0


def schreibe(volk, k):
    st, zb, zh, fx, fy = male(volk, k)
    buf = io.BytesIO()
    st.save(buf, 'PNG', optimize=True)
    uri = 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()
    ziel = os.path.join(HIER, '..', '..', 'src', 'inhalt', 'voelker', volk, f'{volk}-rotte.js')
    with open(ziel, 'w', encoding='utf-8') as f:
        f.write(f"""/* Autobattler · {volk}: marschierende Rotte im Bildstreifen „Armeelager“, Seitenansicht ({k})
   (ERZEUGT von tools/sprites/seite.py – nicht von Hand ändern). Bilder 0 Stehen, 1/2 Gehen; b × h je Bild,
   Fußpunkt fx, fy; Blick nach rechts. Angemeldet über regRotte (kern/ui/42-tabscene-figuren.js). */
regRotte('{volk}', {{ einheit: '{k}', b: {zb}, h: {zh}, fx: {fx}, fy: {fy}, n: {st.width // zb}, src: '{uri}' }});
""")
    st.resize((st.width * 4, st.height * 4), Image.NEAREST).save(os.path.join('/tmp', f'{volk}-rotte-vorschau.png'))
    print(f'{volk}-rotte.js: {k} {zb}×{zh}, Fußpunkt {fx},{fy}, {len(buf.getvalue())} Byte')


if __name__ == '__main__':
    from PIL import Image  # noqa: F401
    schreibe(sys.argv[1], sys.argv[2])
