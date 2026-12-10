"""Pixel-Sprites · Haltung je Waffe und Bild.

Bilder wie im Spiel (48-gfx-figures.js): 0 Stehen · 1/2 Gehen (Schritt links/rechts) · 3 Ausholen · 4 Zuschlagen/Stoßen
· 5 Schießen · 6 Gefallen (Haltung wie 0, die Figur wird danach hingelegt) · 7 Nachschwung bzw. Nachladen
· 8 Deckung bzw. Anlegen (Florens 10.12.: „wenn es geht, kampf animationen“).
haltung(waffe, bild) → dict:
  G, u, w  Griff der rechten Hand, Richtung zur Spitze, Richtung der Klingenfläche (Koordinaten des stehenden Menschen)
  off      Abstand der linken Hand auf dem Schaft entlang u (None: linke Hand frei)
  links    Ziel der freien linken Hand
  schritt  Beine: 0 stehen, +1/−1 Schritt, 'ausfall' Ausfallschritt
Neue Waffe: Eintrag in HALTUNG (je Bild ein Tupel G, u, w, off).
"""
VORN, SEIT, OBEN = (0, 1, 0), (1, 0, 0), (0, 0, 1)

# (G, u, w, off) je Bild 0, 3, 4, 5 – Gehen nutzt Bild 0
HALTUNG = {
    'pike': {0: ((3.0, 0.9, 12.5), (0, 0.06, 1), VORN, 4.5),
             3: ((2.2, 0.6, 14.0), (0, 1, 0.3), OBEN, 5.0),
             4: ((1.8, 3.2, 14.2), (0, 1, 0.08), OBEN, 5.0),
             7: ((2.2, 1.4, 14.0), (0, 1, 0.14), OBEN, 5.0),
             8: ((2.0, 0.4, 12.5), (0, 1, 0.2), OBEN, 5.0)},
    'hellebarde': {0: ((3.0, 1.2, 12.0), (0.15, 0.75, 1), VORN, None),  # schräg nach vorn: von oben gut zu sehen
                   3: ((2.4, -0.6, 19.5), (0, -0.55, 1), (0, 1, 0.6), -4.0),
                   4: ((1.8, 3.6, 15.0), (0, 1, -0.25), (0, 0.2, -1), -4.0),
                   7: ((1.2, 3.0, 12.0), (0, 0.7, -1), (0, 1, -0.2), -4.0),
                   8: ((2.6, 1.4, 15.0), (0, 0.5, 1), VORN, -4.0)},
    'schwert': {0: ((3.2, 1.5, 11.6), (0.1, 0.55, 1), SEIT, None),
                3: ((3.4, -0.8, 20.5), (0.25, -0.6, 1), SEIT, None),
                4: ((2.0, 4.6, 14.0), (-0.25, 1, -0.15), OBEN, None),
                7: ((-0.6, 3.2, 11.0), (-1, 0.5, -0.4), OBEN, None),
                8: ((3.0, 1.0, 15.0), (0.1, 0.3, 1), SEIT, None)},
    'zweihaender': {0: ((2.4, 1.6, 15.5), (0.3, -0.65, 1), SEIT, -2.0),
                    3: ((1.6, -0.4, 21.5), (0.1, -0.5, 1), SEIT, -2.0),
                    4: ((0.9, 4.6, 14.0), (0, 1, -0.3), SEIT, -2.0),
                    7: ((-1.2, 3.0, 10.5), (-0.8, 0.6, -0.5), SEIT, -2.0),
                    8: ((1.0, 2.5, 15.0), (0, 0.5, 1), SEIT, -2.0)},
    'degen': {0: ((3.0, 2.2, 12.6), (0.2, 1, -0.35), OBEN, None),
              3: ((3.2, -0.4, 15.2), (0, 1, 0.15), OBEN, None),
              4: ((1.6, 6.0, 15.5), (0, 1, 0.05), OBEN, None),
              7: ((2.8, 3.5, 14.0), (0, 1, 0.2), OBEN, None),
              8: ((2.6, 2.0, 16.0), (-0.3, 0.8, 0.6), OBEN, None)},
    'buechse': {0: ((2.8, 1.3, 13.4), (-0.3, 0.2, 1), SEIT, 5.0),
                3: ((2.6, 0.6, 16.5), (0, -0.4, 1), SEIT, 4.5),
                4: ((2.0, 3.4, 15.0), (0, 1, 0.1), OBEN, 5.0),
                5: ((1.7, 1.2, 18.3), (0, 1, 0.02), OBEN, 6.0),
                7: ((1.0, 2.0, 12.0), (0, 0.1, 1), SEIT, None),
                8: ((1.7, 1.2, 18.3), (0, 1, 0.02), OBEN, 6.0)},
    'stab': {0: ((3.0, 1.0, 13.0), (0, 0.05, 1), SEIT, None),
             3: ((2.6, 1.6, 19.0), (0, 0.3, 1), SEIT, None),
             4: ((2.0, 3.6, 16.0), (0, 1, 0.65), SEIT, None),
             5: ((2.0, 3.6, 16.0), (0, 1, 0.65), SEIT, None),
             7: ((2.0, 3.0, 13.0), (0, 1, 0.2), SEIT, None),
             8: ((1.5, 1.0, 20.0), (0, 0.1, 1), SEIT, -3.0)},
    'fahne': {0: ((1.4, 1.6, 13.0), (0, 0.04, 1), SEIT, 4.0),
              3: ((1.4, 1.6, 13.0), (0.12, 0.1, 1), SEIT, 4.0),
              4: ((1.4, 1.6, 13.0), (-0.12, 0.1, 1), SEIT, 4.0),
              7: ((1.4, 1.6, 13.0), (0.2, 0.15, 1), SEIT, 4.0),
              8: ((1.4, 1.6, 13.0), (-0.2, 0.15, 1), SEIT, 4.0)},
    'lanze': {0: ((2.8, 1.6, 13.0), (0, 0.12, 1), SEIT, None),
              3: ((2.6, 1.0, 14.5), (0, 1, 0.55), OBEN, None),
              4: ((2.3, 1.4, 15.0), (-0.06, 1, 0.04), OBEN, None),
              7: ((2.4, 1.2, 14.5), (0, 1, 0.25), OBEN, None)},
    'wurfspeer': {0: ((3.0, 1.2, 13.5), (0, 0.15, 1), SEIT, None),
                  3: ((2.8, -2.0, 19.5), (0, 1, 0.15), OBEN, None),
                  4: ((2.4, 4.0, 18.5), (0, 1, -0.1), OBEN, None),
                  5: ((2.4, 4.0, 18.5), (0, 1, -0.1), OBEN, None),
                  7: ((2.4, 3.0, 14.0), (0, 1, -0.6), OBEN, None)},
    'speer': {0: ((3.0, 1.2, 13.5), (0, 0.15, 1), VORN, None),
              3: ((2.8, -1.0, 19.5), (0, 1, -0.1), OBEN, None),
              4: ((2.2, 4.0, 17.5), (0, 1, -0.15), OBEN, None),
              7: ((2.6, 2.0, 15.5), (0, 1, 0.05), OBEN, None),
              8: ((2.6, 1.5, 13.0), (0, 1, 0.12), OBEN, None)},
    'bogen': {0: ((3.0, 1.0, 13.0), (0, 0.1, 1), VORN, None),
              3: ((1.2, 5.6, 18.0), (0, 0, 1), VORN, None),
              4: ((2.0, 4.0, 15.0), (0, 0.3, 1), VORN, None),
              5: ((1.2, 6.0, 18.6), (0.15, 0, 1), VORN, None),
              7: ((1.2, 5.6, 18.0), (0, 0, 1), VORN, None),
              8: ((1.2, 6.0, 18.6), (0.15, 0, 1), VORN, None)},
    'blasrohr': {0: ((3.0, 1.0, 13.0), (0, 0.05, 1), SEIT, None),
                 3: ((2.8, -2.0, 19.5), (0, 1, 0.15), OBEN, None),
                 4: ((2.4, 4.0, 18.5), (0, 1, -0.1), OBEN, None),
                 5: ((0.9, 3.5, 20.6), (0, 1, 0.02), OBEN, 3.0),
                 7: ((2.4, 3.0, 14.0), (0, 1, -0.6), OBEN, None),
                 8: ((0.9, 3.5, 20.6), (0, 1, 0.02), OBEN, 3.0)},
}
# Waffen mit der Haltung einer anderen
GLEICH = {'axt': 'schwert', 'keule': 'schwert', 'flegel': 'schwert', 'sichel': 'schwert', 'keine': 'schwert',
          'klauen': 'schwert', 'streitaxt': 'zweihaender', 'hammer': 'zweihaender', 'sense': 'hellebarde',
          'armbrust': 'buechse'}
# freie linke Hand je Waffe und Bild, wo sie etwas Eigenes tut (Sehne ziehen, Armbrust spannen)
LINKS_WAFFE = {'bogen': {3: (0.4, 1.2, 19.0), 8: (1.0, -0.8, 18.8), 5: (-0.5, -1.6, 19.5), 7: (0.4, 1.2, 19.0)},
               'armbrust': {7: (-0.6, 1.0, 12.5)}}
# freie linke Hand je Bild (z. B. mit Schild vor dem Körper)
LINKS_FREI = {0: (-3.1, 0.8, 11.2), 3: (-3.0, 1.6, 13.0), 4: (-2.8, -0.6, 12.0), 5: (-3.1, 0.8, 11.2), 7: (-3.0, -1.0, 12.5),
              8: (-3.0, 1.8, 13.5)}
LINKS_SCHILD = {0: (-3.0, 2.2, 13.4), 3: (-2.8, 2.6, 14.0), 4: (-2.4, 3.2, 14.6), 5: (-3.0, 2.2, 13.4), 7: (-2.8, 2.4, 13.0),
                8: (-2.0, 3.2, 16.0)}


def haltung(waffe, bild, schild=False):
    T = HALTUNG.get(waffe) or HALTUNG.get(GLEICH.get(waffe)) or HALTUNG['schwert']
    b = 0 if bild in (1, 2, 6) else bild
    G, u, w, off = T.get(b) or T[0]
    links = (LINKS_SCHILD if schild else LINKS_FREI).get(b, LINKS_FREI[0])
    schritt = 1 if bild == 1 else -1 if bild == 2 else 0
    if waffe == 'degen' and bild == 4:
        schritt = 'ausfall'
    if waffe == 'buechse' and bild == 7:  # Nachladen: linke Hand stößt den Ladestock oben in den Lauf
        links = (0.9, 2.3, 23.0)
    if b in LINKS_WAFFE.get(waffe, {}):
        links = LINKS_WAFFE[waffe][b]
    if not schild and off is None and bild in (1, 2):  # freier Arm schwingt beim Gehen
        links = (-3.1, -1.6 * schritt, 11.4)
    return dict(G=G, u=u, w=w, off=off, links=links, schritt=schritt)
