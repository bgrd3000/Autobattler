# Die Kampagne – Autobattler

Browser-Autobattler mit Feldzug gegen KI-Heere und asynchronem Mehrspieler. Online: https://die-kampagne.up.railway.app

- `src/` – der Quellcode: `index.html`, `css/style.css`, `js/*.js` (Module, Ladereihenfolge in `src/order.json`)
- `index.html` – das ganze Spiel in einer Datei, gebaut aus `src/` mit `python3 tools/build.py` (nicht von Hand bearbeiten)
- `server.js` – Webserver ohne Abhängigkeiten (`/health`, Bestenliste unter `/api/scores`, gespeichert in `DATA_DIR`)
- `mp.js` – Mehrspieler-Server (lädt die Spiel-Engine aus `index.html`)
- `tools/golden.js` – Prüfstand für Umbauten: Zufall fest, Kampagnen und Schlachten gehasht; vorher/nachher vergleichen
- `tests/` – `npm test`: Spiellogik ohne Browser (`tests/run.js`, Dateien `t_*.js`) und Mehrspieler (`tests/mp.js`)
- `railway.json` – Start und Healthcheck für Railway

Lokal: `npm start` → http://localhost:3000
