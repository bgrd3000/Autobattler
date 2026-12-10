# Browser-Prüfungen (Chrome über Playwright, PixiJS durch `pixmock.js` ersetzt)

Beide Skripte kopieren einen `src/`-Ordner nach /tmp und laden ihn als Datei.

- `tutorial.py BREITE HÖHE` mit `KSRC=<pfad zu src>`: spielt das Tutorial durch. Erwartet: `done {"done":1} ERR []` (Rückgabewert 0; sonst 1 und „HAKT bei …“). Wartet auf Spielzustände statt feste Zeiten; `ZEIT=60` verlängert die Wartezeit, `BILDER=1` macht Bilder je Karte.
  Beispiel: `rm -rf /tmp/pkg; cp -r src /tmp/pkg; KSRC=/tmp/pkg python3 tools/browser/tutorial.py 390 844`
- `messen.py <pfad zu src>`: Bilder/s, Hauptthread-Last (busy %), Dauer von `render()` und Zahl der DOM-Elemente
  in Start, Draft, Bauen, Aufstellen, Schlacht. Vergleich zweier Stände: `git archive <commit> src | tar -x -C /tmp/v/x`.
  Die Bilder/s in der Schlacht schwanken zwischen Läufen stark (11–24); die DOM-Zahl ist verlässlich (~5 000–6 000 normal).

Chrome liegt unter `/usr/bin/google-chrome`. Ohne echtes PixiJS: Figuren und Karte werden nicht gezeichnet.

- `leistung.py <pfad zu src> <name>`: Leistung mit **echtem PixiJS** (Leistung, Runde 3, `claude/leistung.md`): Bildzeiten, Abschnitte (PSEC), Rechenzeit je Datei, CPU-Profil nach `/tmp/prof_<name>.json`; Schalter im Kopf der Datei (SEED, THR, PHASE, MOB, BIG, STARTM, TRACE, GLC, PROBE). Auswerten mit `profil-summe.py`.
