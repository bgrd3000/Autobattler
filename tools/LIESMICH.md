# Werkzeuge

Alle Werkzeuge laden das Spiel über `tools/lade.js` aus `src/` (Umgebung `RD=` für einen anderen Ordner) und ändern keine Spielwerte, wenn nicht anders gesagt. Genaueres steht jeweils im Kopf der Datei.

## Bauen und Liste

| Werkzeug | Wozu |
|---|---|
| `build.py` | baut `index.html` (Ein-Datei-Paket) aus `src/`; die Grundstile liegen seit 10.12. in `src/css/stil/` (Reihenfolge der Dateinamen = Kaskade, neue Blöcke als neue Datei mit nächster Nummer) |
| `liste.py` | schreibt die Skript-Tags in `src/index.html` aus `src/module.json` und prüft die Liste |
| `lade.js` | Ladehilfe für Tests und Werkzeuge (Liste, Quelltext ohne `hold`) |

## Prüfen

| Werkzeug | Wozu |
|---|---|
| `schnell.js` | `npm run schnell`: nur die Tests, die die geänderten Module benutzen, dazu Bauen, Prüfstand, Soll-Tabelle. Basis ohne Angabe: `origin/zusammen2` oder `origin/main` (der nähere; fehlt er, wird er geholt – auch in flacher Kopie). Tests, die eine geänderte Funktion nennen (◆◆), zuerst |
| `abdeckung.js` | `npm run abdeckung`: welche Tests welche Module brauchen → `tests/abdeckung.json` (Grundlage für `schnell.js`). `FEHLEND=1`: nur neue Tests (Sekunden); gelöschte Tests fliegen raus |
| `golden.js` | Prüfstand: Kampagnen und Schlachten mit festem Zufall gehasht (`tests/golden/basis.txt`) |
| `volk-export.js` | Soll-Tabelle der Einheiten je Volk; `pruef` vergleicht |
| `sprache.js` | rohe Einsetzungen hinter Präposition/Artikel und rohe Verben hinter Einheitennamen |
| `anlauf.js` | Stillstand am Schlachtanfang messen: `node tools/anlauf.js [runden] [saaten]` – je Schlacht (Spieler-Ersatz und KI gegen KI) Zeit bis zur ersten Bewegung, bis das halbe Heer läuft, und „Totzeit“ (niemand geht sichtbar, schießt oder kämpft). `VERB=1` jede Schlacht, `DBG=1` mit Befehl/Grund der Späten, `FACS=…`, `KI=0` ohne KI-Duelle, `MV` Schwelle für sichtbares Gehen |
| `karten4x.js` | Test „Karten 4×“ messen: `node tools/karten4x.js [saaten]` (`KGR=1` Schalter an) – je große Karte gemischte Aufstellung beidseits: Zeit bis zum ersten Nahkampf, Nahkämpfer ohne Kontakt, Schlachtdauer, Schlachten ohne Sieger, Rechenzeit |
| `sicht.js` | Sichtlinien messen (`claude/sichtlinien.md`): `node tools/sicht.js [saaten] [karten]` (`AUS=1` alte Kegel, `GROSS=1` Karten 4×) – Rechenzeit je Schlacht ohne/mit Bildern, Anteil gesehener Feinde, erste Sichtung, Dauer, Größe der Schlachtbilder |
| `kollision.js` | Kollision der Regimenter messen (21-kollision.js): `node tools/kollision.js [N] [a b]` – feste Paarungen (Reiter gegen Fußvolk, Piken, Gedränge, Kanone gegen Blöcke) je N Saaten, KOLL an gegen aus: Siegquote, Dauer, tiefste Überlappung, Einbrüche, Blöcke je Kugel. `TEIL=kugel,piken` nur diese Teile an |
| `fuzz.js` | Zufallsprüfung: Feldzüge mit zufälligen Klicks (Auslieferungsstand, ohne `hold`); `RT=1` Spielstand-Probe |
| `vergleich.js` | `npm run vergleich`: derselbe Messlauf auf Vergleichsstand und Arbeitsstand |
| `bild.py` | `npm run bilder`: Bildschirmfotos in festen Spielständen (auch gescrollt, `gescrollt`) |
| `stil-vergleich.py` | berechnete Stile aller Elemente in festen Spielständen ablegen und vergleichen (`aufnehmen`, `vergleichen`; `WEGLASSEN=` für bewusst entfernte Elemente) – zeigt, ob ein CSS-Umbau etwas Sichtbares ändert |
| `ui-audit.py` | Knöpfe, deren Inhalt nicht hineinpasst (gebautes Paket) → `/tmp/au/` |
| `ui-fit.py` | Platz der Schrift je Knopfart (gebautes Paket) → `/tmp/au/` |

## Messen

| Werkzeug | Wozu |
|---|---|
| `browser/leistung.py`, `browser/profil-summe.py` | Bildzeit und Rechenzeit im Browser mit echtem PixiJS, auch gedrosselt wie ein Handy (Leistung, Runde 3) |
| `browser/kollision_bild.py` | Bilder der Kollision: `python3 tools/browser/kollision_bild.py src aus.png reiter|piken|misch|kugel [aus]` – feste Schlacht mit echtem PixiJS (ohne Server, page.route), drei Kampfbilder um die Stelle, Kamera dreifach; `aus` = alle Teile von KOLL aus |
| `balance.js` | Völker-Balance: KI gegen KI über ganze Feldzüge; jeder Feldzug frisch geladen (`JOBS=k/n` gleich wie ein Prozess) |
| `duel.js` | Rolle gegen Rolle, Einheit gegen Einheit (`unit`, `pair`); `SINGLE=1` nimmt Einzelfiguren mit |
| `armee.js`, `armee_bild.py` | Wie geschlossen bleiben die Heere? Bilder je Nebel-Modus |
| `bewegung.js` | Drehen, Wasser, Reiterei |
| `endlos.js` | Wird der Endlos-Feldzug zu leicht? |
| `moral.js` | Wie oft entscheidet Moral eine Schlacht? |
| `strategie.js` | Dieselbe Schlacht je Strategie |
| `feldherr.js` | Kluger General (23-feldherr.js, `GKI`) gegen den alten: dieselbe Schlacht alt/alt, klug/alt, alt/klug; `SET=paar=0,…` für Versuche, `report` fasst Teilergebnisse zusammen |
| `selten.js` | Welche Ereignisse und Mechaniken selten vorkommen |
| `gear-army.js`, `gear-army-report.py`, `gear-tune.js`, `gear-fit.js` | Stärke von Gegenständen messen und Werte suchen |

## Inhalt erzeugen

| Werkzeug | Wozu |
|---|---|
| `armeebild/pixeln.py` | Midjourney-Armeebilder je Volk → `src/css/ui-armee/<volk>.png` (480 × 270, 48 Farben, Ausschnitt je Volk) |
| `streifen/pixeln.py` | Midjourney-Bildstreifen (`midjourney/bilder/streifen/<volk>-<ort>.png`, `start.png`) → `src/css/ui-streifen/` (Höhe 75 bzw. Draft 60, 48 Farben) + Liste `inhalt/voelker/alle/streifen-bilder.js`; fehlt ein Bild, bleibt die Zeichnung |
| `baukasten.js` | angenommene Charaktere aus dem Baukasten übernehmen |
| `karten.py` | alle Karten als Bilder (Review) |
| `karten_neu.py` | neue Karten für Landschaften erzeugen (schreibt `src/inhalt/biome/`) |
| `uikit/` | Bilder und Sammelbilder (Schmiede, Kräuter, Zuordner) |
| `uikit-cc/` | Hilfsdateien für Bilder der Canvas-Coven-Sammlung |
| `portraet/bilder.py` | Charakter-Porträts aus fertigen Bildern (Midjourney, `<Kürzel>.png`) pixeln → `src/css/ui/portraets.png` + `inhalt/portraets/40-portraet-bilder.js`; Charaktere ohne Bild behalten den Generator (`portraet/*.py` übrige) |
| `sprites/` | Pixel-Sprites der Einheiten erzeugen (Entwurf, Hochelfen; `sprites/LIESMICH.md`) |

Fehlerrunde 10.12.: diese Liste neu; `e2e.py` gibt es im Repo nicht mehr – das Tutorial prüft `bild.py` bzw. das Skript der Hauptthread-Sitzung.
