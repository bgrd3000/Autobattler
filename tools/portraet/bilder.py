"""Porträts aus fertigen Bildern (Midjourney) statt aus dem Generator – Florens, 12.12.: „Mir gefallen die Porträts
nicht. Ich hätte sie gerne von Grund auf neu gebaut.“

Liest jedes Bild <Kürzel>.png/.jpg aus dem Eingabeordner (Kürzel = Schlüssel in CHR, z. B. hZW1 für Borin), schneidet
es quadratisch zu, verkleinert es auf N × N (Mittelwert je Zielpixel), bildet es auf wenige Farben ab (ohne Dithering)
und legt alle in ein Sammelbild. Ausgabe:
  src/css/ui/portraets.png                         Sammelbild (N × N je Feld, 16 Spalten)
  src/inhalt/portraets/40-portraet-bilder.js       PBILD { cols, rows, px, m: { Kürzel: Feld } }  (ERZEUGT)
Im Spiel zeigt chPix (40-chrpix.js) dann das Feld statt des gezeichneten Porträts; ohne Bild bleibt der Generator.

Ausschnitt je Bild (optional) in tools/portraet/bilder-ausschnitt.json: { "hZW1": [x, y, breite] } in Anteilen
des Bildes (0–1), z. B. [0.15, 0.05, 0.7] = Quadrat ab 15 % / 5 % mit 70 % der Bildbreite.

Aufruf:  python3 tools/portraet/bilder.py [EINGABEORDNER] [--groesse 48] [--farben 32] [--kontrast 1.25] [--hell 1.12] [--vorschau bild.png]
Braucht Pillow."""
import argparse, json, os, re
from PIL import Image, ImageDraw, ImageEnhance

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PNG = os.path.join(ROOT, 'src', 'css', 'ui', 'portraets.png')
JS = os.path.join(ROOT, 'src', 'inhalt', 'portraets', '40-portraet-bilder.js')
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bilder-ausschnitt.json')
SPALTEN = 16
KUERZEL = re.compile(r'^[a-zA-Z][a-zA-Z0-9]{1,5}$')


def quadrat(img, aus):
    W, H = img.size
    if aus:
        x, y, b = aus
        s = round(b * W)
        return img.crop((round(x * W), round(y * H), round(x * W) + s, round(y * H) + s))
    s = min(W, H)
    return img.crop(((W - s) // 2, (H - s) // 2, (W - s) // 2 + s, (H - s) // 2 + s))


def pixeln(img, n, farben, kontrast=1.0, hell=1.0):
    k = img.convert('RGB').resize((n, n), Image.BOX)
    # Midjourney-Bilder sind dunkel; nach dem Mitteln wirken sie neben dem Spiel flau (Florens' Zwerge, 12.12.)
    k = ImageEnhance.Brightness(ImageEnhance.Contrast(k).enhance(kontrast)).enhance(hell)
    return k.quantize(colors=farben, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')


def main():
    a = argparse.ArgumentParser()
    a.add_argument('ein', nargs='?', default='/mnt/project-files/midjourney/bilder')
    a.add_argument('--groesse', type=int, default=96)
    a.add_argument('--farben', type=int, default=32)
    a.add_argument('--kontrast', type=float, default=1.25)
    a.add_argument('--hell', type=float, default=1.12)
    a.add_argument('--vorschau', default='')
    a.add_argument('--ohne', default='', help='Kürzel mit Komma, die (noch) nicht im Spiel sind')
    o = a.parse_args()
    aus = json.load(open(AUS, encoding='utf-8')) if os.path.exists(AUS) else {}
    bilder = {}
    for f in sorted(os.listdir(o.ein)):
        k, e = os.path.splitext(f)
        if e.lower() in ('.png', '.jpg', '.jpeg', '.webp') and KUERZEL.match(k) and k not in o.ohne.split(','):
            bilder[k] = pixeln(quadrat(Image.open(os.path.join(o.ein, f)), aus.get(k)), o.groesse, o.farben, o.kontrast, o.hell)
    n, N = len(bilder), o.groesse
    zeilen = max(1, (n + SPALTEN - 1) // SPALTEN)
    blatt = Image.new('RGBA', (SPALTEN * N, zeilen * N), (0, 0, 0, 0))
    m = {}
    for i, (k, b) in enumerate(bilder.items()):
        blatt.paste(b, ((i % SPALTEN) * N, (i // SPALTEN) * N))
        m[k] = i
    os.makedirs(os.path.dirname(JS), exist_ok=True)
    blatt.save(PNG, optimize=True)
    with open(JS, 'w', encoding='utf-8') as d:
        d.write('/* Autobattler · Porträts aus fertigen Bildern (Midjourney): Feld im Sammelbild css/ui/portraets.png.\n'
                '   ERZEUGT von tools/portraet/bilder.py – nicht von Hand ändern. chPix (40-chrpix.js) zeigt diese Felder\n'
                '   statt des gezeichneten Porträts; Charaktere ohne Feld behalten den Generator. */\n')
        d.write(f'const PBILD = {{ cols: {SPALTEN}, rows: {zeilen}, px: {N}, m: {json.dumps(m)} }};\n')
    if o.vorschau:
        S = max(1, 192 // N)
        v = Image.new('RGB', (min(n, 8) * (N * S + 8) or 8, ((n + 7) // 8) * (N * S + 22) or 8), '#1b1f24')
        dr = ImageDraw.Draw(v)
        for i, (k, b) in enumerate(bilder.items()):
            x, y = (i % 8) * (N * S + 8) + 4, (i // 8) * (N * S + 22) + 4
            v.paste(b.resize((N * S, N * S), Image.NEAREST), (x, y))
            dr.text((x, y + N * S + 3), k, fill='#e8c46a')
        v.save(o.vorschau)
    print(f'{n} Porträts, {N} × {N}, {o.farben} Farben → {os.path.relpath(PNG, ROOT)}, {os.path.relpath(JS, ROOT)}')


if __name__ == '__main__':
    main()
