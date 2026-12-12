"""Pixel-Sprites · Figuren für die Midjourney-Bildstreifen (Florens, 12.12.: „Die Figuren wirken jetzt sehr albern. Ich
brauche dann hochwertigere, oder besser animierte“). Dieselben Figuren wie in der Schlacht, fast von der Seite
(seite.py), Blick nach rechts, Bilder 0 Stehen · 1/2 Gehen · 3 Ausholen · 4 Schlagen · 5 Schießen.
Je Volk drei Rollen (ROLLEN): nah (übt den Kampf), fern (schießt), geher (geht über den Platz, hält Wache).

    python3 tools/sprites/streifen.py [volk …]     → src/inhalt/voelker/<volk>/<volk>-streifenfiguren.js

Das Modul meldet sich mit regStreifenFiguren(volk, {...}) an (kern/ui/42-streifen-bild.js)."""
import base64, io, os, sys
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
os.environ.setdefault('SKALA', '1.0')  # Elf gut 30 Pixel hoch – passt vor die Hütten im 75er-Streifen
import seite  # noqa: E402

ROLLEN = {
  'ba': {'nah': 'bAX', 'fern': 'bSH', 'geher': 'bRE'},
  'de': {'nah': 'eMY', 'fern': 'eTO', 'geher': 'eHO'},
  'gr': {'nah': 'gTS', 'fern': 'gDB', 'geher': 'gDW'},
  'he': {'nah': 'hKG', 'fern': 'hAK', 'geher': 'hPI'},
  'mb': {'nah': 'rMR', 'fern': 'rBR', 'geher': 'rKR'},
  'or': {'nah': 'oHA', 'fern': 'oBW', 'geher': 'oKR'},
  'sr': {'nah': 'sSP', 'fern': 'sDW', 'geher': 'sAS'},
  'zw': {'nah': 'zGD', 'fern': 'zRA', 'geher': 'zHB'},
}


def schreibe(volk):
    teile = []
    for rolle, k in ROLLEN[volk].items():
        st, zb, zh, fx, fy = seite.male(volk, k, (0, 1, 2, 3, 4, 5))
        buf = io.BytesIO()
        st.save(buf, 'PNG', optimize=True)
        uri = 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()
        teile.append(f"  {rolle}: {{ einheit: '{k}', b: {zb}, h: {zh}, fx: {fx}, fy: {fy}, src: '{uri}' }}")
    ziel = os.path.join(HIER, '..', '..', 'src', 'inhalt', 'voelker', volk, f'{volk}-streifenfiguren.js')
    with open(ziel, 'w', encoding='utf-8') as f:
        f.write(f"""/* Autobattler · {volk}: Figuren vor den Midjourney-Bildstreifen, Seitenansicht, Blick nach rechts
   (ERZEUGT von tools/sprites/streifen.py – nicht von Hand ändern). Bilder 0 Stehen · 1/2 Gehen · 3 Ausholen ·
   4 Schlagen · 5 Schießen; b × h je Bild, Fußpunkt fx, fy. Angemeldet über regStreifenFiguren (42-streifen-bild.js). */
regStreifenFiguren('{volk}', {{
""" + ',\n'.join(teile) + "\n});\n")
    print(volk, 'fertig')


if __name__ == '__main__':
    for v in sys.argv[1:] or list(ROLLEN):
        schreibe(v)
