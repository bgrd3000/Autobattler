# Pixel-Sprites (Entwurf, claude/pixel-sprites.md)

Erzeugt Pixel-Sprites der Einheiten Pixel für Pixel aus einfachen 3D-Formen: schräg von oben (3/4-Sicht, 38°),
8 Blickrichtungen × 7 Bilder (0 Stehen, 1/2 Gehen, 3 Ausholen, 4 Schlagen, 5 Schießen, 6 Gefallen), je Seite eigene Farben.

    python3 tools/sprites/bau.py he --uebersicht /tmp/he.png     # Blätter nach tools/sprites/aus/he/ (nicht im Repo)

| Datei | Aufgabe |
|---|---|
| `raster.py` | Formen (Ellipsoid, Kapsel, Kasten, Zylinder) als Abstandsfelder, Kamera, Strahlen je Pixel (`SKALA` Pixel je Einheit) |
| `farben.py` | Stoffe und Farbstufen (Schatten ins Blau, Licht ins Warme), Seitenfarben wie `GF_SIDE` |
| `bild.py` | Stufen, Glätten, Innenlinien, Außenkontur, Bodenschatten → RGBA je Seite |
| `koerper.py` | Menschengestalt mit Rüstung, Helm, Extras; Reiter über `sitz` |
| `waffen.py`, `haltung.py` | Waffen in Lebensgröße; Haltung je Waffe und Bild |
| `reittiere.py`, `geraet.py` | Pferd (Decke, Rossstirn, Schwingen), Adler, Phönix; Bolzenorgel |
| `figur.py` | Arten `fuss`, `reiter`, `flieger`, `geraet`; Gefallene hinlegen |
| `voelker/<kürzel>.py` | Farben des Volkes und eine Beschreibung je Einheit |
| `uebersicht.py`, `feld.py` | Bilder zum Ansehen (Übersicht, Regimenter in Feldgröße) |

Neues Volk: `voelker/<kürzel>.py` mit `FARBEN` und `EINHEITEN` anlegen. Neue Waffe: `waffen.py` + `haltung.py`.
Braucht `numpy` und `Pillow`. Hochelfen: 22 Einheiten in ≈ 45 s (4 Prozesse).
