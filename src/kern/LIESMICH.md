# Der Kern

Stand: Umbau Stufe 6 (5.12.2026). `src/kern/` ist das Gerüst: Regeln, Schlacht, Oberfläche, Grafik, Mehrspieler.
Inhalte stehen in `src/inhalt/` und melden sich an (siehe `src/inhalt/LIESMICH.md`).

## Ordner

| Ordner | Inhalt |
|---|---|
| `basis/` | Hilfen, Haken, Hüllen, Aktionsregister (`01-util.js`), Version, Oberflächen-Schema |
| `regeln/` | Register, Einheiten-Regeln, Karten und Gelände, Spielzustand, Aktionen, KI, Feldzug-Ablauf, Spielstand |
| `schlacht/` | Kampf: `21-marsch` (Bewegung, Formation), `21-moral` (Sicht, Boni, Moral, Schaden), `21-treffer`, `21-handeln` (ein Zug), `21-simulation`; Befehle, Linien, Flug, Lager, Volksregeln |
| `ui/` | Symbole, Spielfeld (`41-board-*`), Tafeln (`42-*`), Regeln, Start, Tutorial, Eingabe |
| `gfx/` | Grafik-Engine: Kamera, Effekte, Bühne, Wetter, Figuren |
| `mp/` | Mehrspieler-Kern (läuft auch auf dem Server), Bestenliste |

Die Ladereihenfolge steht allein in `src/module.json`. Alle Module teilen einen Namensraum; Funktionen aus späteren
Modulen nur zur Laufzeit rufen, nicht beim Laden. Kein Code auf oberster Ebene, der den Browser braucht – Server und
Tests laden alles ohne DOM.

## Drei Wege, den Kern zu erweitern

1. **Register** – ein Inhalt meldet sich an, der Kern liest Sichten:

   | Register | Datei | Sicht |
   |---|---|---|
   | `regEinheiten`, `regVolkTeil` | `regeln/11-einheiten-register.js` | `U`, `ROLE` …; `volkTeil`, `volkTeilFlach` |
   | `regVolk`, `regNeutral` | `regeln/19-volk.js`, `inhalt/neutrale/19-neutral.js` | `VOLK`, `NEUF` |
   | `regStein` | `regeln/10-stein-register.js` | `STEINE`, `steinTeil` |
   | `regGruppe` | `regeln/12-gruppen-register.js` | `GRUPPEN`, `grpTeil` |
   | `regBiom` | `regeln/20-biom-register.js` | `BIOME`, `bioTeil` |
   | `regKarte` | `regeln/20-world.js` | `KARTEN`, `MAPS` |
   | `regOrt` | `regeln/20-ort-register.js` | `ORTE`, `ortTeil` |
   | `regAct` | `basis/01-util.js` | Aktionen der Oberfläche (`data-a`) |

2. **Haken** – der Kern meldet ein Ereignis, Module hören zu: `hookOn('battle', fn)`, ausgelöst mit `hookEmit`.
   Ereignisse: `render`, `menu`, `battle`, `newRun`, `round`, `paint`, `alc`, `gfxReady`, `fx`, `duel` (KI-Duell
   gerechnet), `evtPick` (Wahl in einem Ereignis), `gesAdd` (eine Gesinnung hat sich bewegt).

3. **Hüllen** – ein Modul legt eine Schicht um eine Funktion des Kerns:

   ```js
   next = huelle('next', next, function (weiter) {
     /* davor */
     const r = weiter(); /* was darunter liegt: nächste Schicht, zuletzt die ursprüngliche Funktion */
     /* danach */
     return r;
   });
   ```

   - Die Schicht bekommt `weiter` als erstes Argument, danach die Argumente des Aufrufs.
   - Reihenfolge: kleiner Rang liegt innen (viertes Argument, Standard 0); bei gleichem Rang liegt außen, wer später lädt.
   - `HUELLEN` zeigt, wer was umhüllt: `HUELLEN.next.L` ist die Liste der Schichten.
   - **Nie mehr von Hand ersetzen** (`const alt = f; f = function …`). Wer nur zuhören will, nimmt einen Haken.
   - Kosten: je Schicht ein Funktionsaufruf mehr. In der Kampfschleife (`actGoal`, `hurt`, `morTest`, `spFT` …) sparsam.

## Prüfen

**Standard-Testumgebung (Ideenliste Punkt 18, `claude/testumgebung.md`):**

| Befehl | Wofür | Dauer (2 Kerne) |
|---|---|---|
| `npm run schnell` (`node tools/schnell.js [basis]`) | nach jeder Änderung: nur betroffene Tests + Bauen + Prüfstand + Soll-Tabelle | 1–3 min |
| `npm test` | vor „fertig“, wenn der Kern (Regeln/Schlacht) betroffen ist; vor dem Release | 25–30 min |
| `npm run bilder` (`python3 tools/bild.py [szene …]`) | Bildschirmfotos fester Spielstände (390 px) und Figuren-Galerie nach `/tmp/bilder` | ~1 min |
| `npm run vergleich` (`node tools/vergleich.js [basis]`) | Messung mit/ohne Bauteil: Zufallsprüfung, Endlos-Feldzug, Heer-Zusammenhalt | 2–4 min (klein) |
| `npm run abdeckung` (`node tools/abdeckung.js`) | Karte „welcher Test braucht welches Modul“ neu erzeugen (`tests/abdeckung.json`) – nach Umbauten | 25–30 min |

- **Zufall im Testlauf ist fest gesät** (`tests/lauf.js`): derselbe Lauf ergibt immer dasselbe. `SAAT=7 node tests/run.js …`
  prüft mit einer anderen Folge, `SAAT=zufall` wie früher. Neue Tests müssen mit der Standard-Saat grün sein; ein
  Test, der nur mit Glück besteht, ist ein Fehler im Test.
- `node tools/golden.js | diff - tests/golden/basis.txt` – Tabellen je Eintrag, Regeltext, 23 Schlachten Bild für Bild.
- `node tests/run.js tests/t_<name>.js`, `npm test` (alles, rund zehn Minuten), `node tools/fuzz.js 15 40` (Zufalls-Feldzüge).
- Nach einer gewollten Änderung an Werten oder Tabellen: Vergleichsdatei und Soll-Tabelle neu schreiben
  (`node tools/volk-export.js`, `node tools/golden.js > tests/golden/basis.txt`) und mit ablegen.
