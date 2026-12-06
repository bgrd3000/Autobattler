# Die Kampagne – Autobattler

Browser-Autobattler mit Feldzug gegen KI-Heere und asynchronem Mehrspieler. Online: https://die-kampagne.up.railway.app

- `src/` – der Quellcode: `index.html`, `css/`, die Module unter `kern/` (Gerüst: `basis`, `regeln`, `schlacht`, `ui`, `gfx`, `mp`) und `inhalt/` (Völker, neutrale Heere, Steine, Gegenstände, Strategien, Biome, Orte, Ereignisse, Feldzug-Bausteine)
- `src/module.json` – Ladeliste in Ladereihenfolge. Neues Modul: Datei anlegen, Pfad eintragen, `python3 tools/liste.py` (schreibt die Skript-Tags in `src/index.html` und prüft die Liste). Tests und Werkzeuge lesen sie über `tools/lade.js`
- `index.html` – das ganze Spiel in einer Datei, gebaut aus `src/` mit `python3 tools/build.py` (nicht von Hand bearbeiten)
- `hold` in `src/module.json` – Module, die im Paket, in Tests und Werkzeugen noch fehlen sollen (derzeit `33-rekruten.js`). Zum Einbauen den Eintrag streichen und neu bauen; die Bilder unter `src/css/ui/` liefert `server.js` aus.
- `src/css/theme.css` und `src/css/ui/` – Oberfläche im Pixel-Stil; `src/css/skin-*.css` sind Vergleichs-Oberflächen nur für den Test-Build und kommen nicht ins Paket
- `server.js` – Webserver ohne Abhängigkeiten (`/health`, Bestenliste unter `/api/scores`, gespeichert in `DATA_DIR`)
- `mp.js` – Mehrspieler-Server (lädt die Spiel-Engine aus `index.html`)
- `feedback.js` – Feedback der Spieler (`/api/feedback`): jede Nachricht mit Zusammenfassung und Spielstand als eine Zeile in `DATA_DIR/feedback.jsonl`. Herunterladen mit `GET /api/feedback?key=…`, nur wenn die Umgebungsvariable `FEEDBACK_KEY` gesetzt ist
- `baukasten.js` – Charakter-Baukasten (`/baukasten`): Vorschläge für Porträts als Zeilen in `DATA_DIR/baukasten.jsonl`; Schlüssel `BAUKASTEN_KEY` (fehlt er, gilt `FEEDBACK_KEY`)
- `src/kern/basis/02-sprache.js` und `tools/sprache.js` – Namen im richtigen Fall und Verben in der richtigen Zahl; das Werkzeug findet rohe Einsetzungen
- `tools/golden.js` – Prüfstand für Umbauten: Zufall fest, Kampagnen und Schlachten gehasht; vorher/nachher vergleichen
- `tests/` – `npm test`: Spiellogik ohne Browser (`tests/run.js`, Dateien `t_*.js`) und Mehrspieler (`tests/mp.js`)
- `railway.json` – Start und Healthcheck für Railway

Lokal: `npm start` → http://localhost:3000
