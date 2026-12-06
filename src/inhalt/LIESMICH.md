# Inhalte einfügen

Stand: Umbau Stufe 5 (5.12.2026). `src/kern/` ist das Gerüst, `src/inhalt/` sind die Pakete. Jedes Paket meldet sich
an einem Register an; ein Test sagt, was ihm fehlt. Danach immer:

1. Datei in `src/module.json` eintragen (Platz steht unten),
2. `python3 tools/liste.py` (schreibt die Skript-Tags, prüft die Liste),
3. den genannten Test laufen lassen: `node tests/run.js tests/<test>.js`,
4. `node tools/golden.js > tests/golden/basis.txt` (bei neuen Einheiten vorher `node tools/volk-export.js`),
5. `python3 tools/build.py`.

Dateinamen müssen im ganzen Projekt eindeutig sein.

| Was | Wohin | Anmeldung | Platz in `module.json` | Test |
|---|---|---|---|---|
| **Volk** | `voelker/<kürzel>/` | `regVolk` + `regVolkTeil` (Anleitung: `voelker/_vorlage/LIESMICH.md`) | Tabellen vor `11-units.js`, Volk hinter `19-volk-mb.js` | `t_paket` |
| **Neutrales Heer** | `neutrale/<kürzel>/<kürzel>-heer.js` | `regVolkTeil` + `regNeutral` | hinter den anderen Heeren | `t_paket` |
| **Landschaft** | `biome/biom-<name>.js` | `regBiom` | bei den anderen Landschaften | `t_biom` |
| **Karte** | `biome/karten-<landschaft>.js` | `regKarte({ … })` – Block anhängen | Datei steht schon in der Liste | `t_karten_paket` |
| **Besonderer Ort** | `orte/ort-<schlüssel>.js` | `regOrt` | bei den anderen Orten | `t_orte` |
| **Rohstoff, Element-Stein** | `steine/steine-rohstoffe.js`, `steine-elemente.js` | `regStein` – Block anhängen | Datei steht schon in der Liste | `t_stein` |
| **Gegenstandsgruppe** | `gegenstaende/gruppen.js` | `regGruppe` – Block anhängen | Datei steht schon in der Liste | `t_gruppen` |
| **Ereignis-Karten** | `ereignisse/<gruppe>.js` | `Object.assign(EVT, { … })` | bei den anderen Ereignissen | `t_events` |
| **Allgemeine Strategie** | `strategien/13-tactics.js` | Eintrag in der Liste | – | `t_strat_volk` |
| **Einzelner Gegenstand** | `gegenstaende/`: Funde `33-ev-fund.js`, Geheimrezepte `17-secret.js`, Kräuter `17-kraeuter.js` | Eintrag in der jeweiligen Liste | – | `t_gear`, `t_secret`, `t_kraeuter` |

## Reihenfolge und Kürzel

- **Spielstände müssen nicht halten** (Florens, 5.12.). Karten haben keine feste Nummer mehr: Ihr Platz in `MAPS` folgt
  der Anmeldung. Wer eine Karte mitten in eine Datei setzt oder eine Datei umstellt, macht laufende Feldzüge ungültig –
  das ist erlaubt, sollte aber mit einem Release zusammenfallen.
- **Kürzel** von Einheiten, Charakteren, Helden, Gegenständen und Steinen sind Schlüssel in vielen Tabellen. Umbenennen
  heißt: überall umbenennen (Suche über `src/` und `tests/`).

## Was noch nicht als Paket geht

- **Fähigkeiten** (`burn`, `rhalf`, `crit` …): Wirkung in `kern/schlacht/21-treffer.js` und `21-handeln.js`, Text in `gegenstaende/17-gear.js`.
  Eine neue Fähigkeit braucht beide Stellen (Umbau Stufe 6: Haken).
- **Figuren der Regimenter und Helden-Bilder der fünf Grundvölker**: Die Zeichner (`48-gfx-folk.js`,
  `48-gfx-figures.js`, `40-chrpix.js`) unterscheiden die Völker in ihrem Code. Neue Völker liefern eigene Zeichner als
  Felder von `regVolk` (`gfx`, `cpxParts`).
- **Bilder im Sammelbild** (`forge.png`, Gegenstands-Icons) entstehen mit `tools/uikit/`; eine neue Gegenstandsgruppe
  braucht dort eigene Felder.
