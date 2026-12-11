# Pixel-Sprites (Entwurf, claude/pixel-sprites.md)

Erzeugt Pixel-Sprites der Einheiten Pixel für Pixel aus einfachen 3D-Formen: schräg von oben (65°),
8 Blickrichtungen × 9 Bilder (0 Stehen, 1/2 Gehen, 3 Ausholen, 4 Schlagen, 5 Schießen, 6 Gefallen, 7 Nachschwung,
8 Deckung), je Seite eigene Farben.

    python3 tools/sprites/bau.py he --uebersicht /tmp/he.png     # Blätter nach tools/sprites/aus/he/ (nicht im Repo)
    python3 tools/sprites/bau.py zw --atlas                      # Atlas src/css/ui-sprites/zw-*.png + zw-sprites.js

| Datei | Aufgabe |
|---|---|
| `raster.py` | Formen (Ellipsoid, Kapsel, Kasten, Zylinder) als Abstandsfelder, Kamera, Strahlen je Pixel (`SKALA` Pixel je Einheit) |
| `farben.py` | Stoffe und Farbstufen (Schatten ins Blau, Licht ins Warme), Seitenfarben wie `GF_SIDE` |
| `bild.py` | Stufen, Glätten, Innenlinien, Außenkontur, Bodenschatten → RGBA je Seite |
| `koerper.py` | Zweibeiner mit Rüstung, Robe, Schild, Extras; Reiter über `sitz` |
| `gestalt.py` | Körperbau je Wesen (Elf, Mensch, Zwerg, Ork, Echse, Ratte, Baum, Golem …): Maße, Köpfe, Bärte, Schwänze |
| `helme.py` | alle Helme und Kopfbedeckungen (`helm` in der Einheit) |
| `tiere.py`, `wesen.py` | Vierbeiner-Tabelle, Kröte, Raptor, Schlange, Drache, Greif, Schwarm, Kentaur; Geister, Wirbel, Wolken |
| `waffen.py`, `haltung.py` | Waffen in Lebensgröße; Haltung je Waffe und Bild |
| `reittiere.py`, `geraet.py` | Pferd, Adler, Phönix; Geschütze und Geräte (`GERAETE`: Kanone, Katapult, Balliste, Mörser …) |
| `figur.py` | Arten `fuss`, `reiter`, `flieger`, `geraet`, `tier`, `riese`, `kentaur`, `wesen`, `schwebend`; `BEZUG` je Art; Gefallene hinlegen |
| `atlas.py` | Atlas (Palettenbild) und `<k>-sprites.js`; `ne` → inhalt/neutrale, `we` → inhalt/wesen; dazu Maskenseiten `<k>-m<n>.png` (rot Waffe, grün Metall, blau Körper) für den Zauberschein (`48-gfx-zauberschein.js`). `--masken`: nur die Maskenseiten zum bestehenden Atlas, Bildseiten bleiben unberührt |
| `voelker/<kürzel>.py` | Farben des Volkes und eine Beschreibung je Einheit |
| `uebersicht.py`, `feld.py` | Bilder zum Ansehen (Übersicht, Regimenter in Feldgröße) |

Neues Volk: `voelker/<kürzel>.py` mit `FARBEN` und `EINHEITEN` anlegen.

Helden (Charaktere, `CHR`): `HELDEN` in `voelker/<kürzel>.py` (Wanderer und freie Charaktere: `voelker/wa.py`), Bau als Gruppe `held-<kürzel>`:
`python3 tools/sprites/bau.py held-he --atlas` → `src/css/ui-sprites/held-he-0.png` + `held-he-sprites.js` (`regPixelHelden`). Neuer Charakter: Eintrag in `HELDEN`, Gruppe neu bauen; `tests/t_helden_pixel.js` prüft, dass jeder Charakter eine Figur hat. Neue Waffe: `waffen.py` + `haltung.py`.
Braucht `numpy` und `Pillow`. Ein Volk mit ≈ 22 Einheiten braucht 1–2,5 Minuten (4 Prozesse).

Zauberschein (verzauberte Waffen und Rüstungen, claude/zauberschein-pixel.md): Formen einer Waffe tragen `teil = 'waffe'`
(`waffen.waffe`), `bild.maske` macht daraus je Bild eine Maske, `bau.py` schreibt sie als `<kürzel>-m.png`. Nach einer
neuen Waffe oder neuen Einheit genügt `bau.py <volk> --atlas` (Bild- und Maskenseiten zusammen).
