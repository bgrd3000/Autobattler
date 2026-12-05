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
| **Karte** | `biome/karten-<landschaft>.js` | `regKarte(Nummer, { … })` – nächste freie Nummer | Datei steht schon in der Liste | `t_karten_paket` |
| **Besonderer Ort** | `orte/ort-<schlüssel>.js` | `regOrt` mit `nr: [normal, groß]` – nächste freie Nummern | bei den anderen Orten | `t_orte` |
| **Rohstoff, Element-Stein** | `steine/steine-rohstoffe.js`, `steine-elemente.js` | `regStein` – Block anhängen | Datei steht schon in der Liste | `t_stein` |
| **Gegenstandsgruppe** | `gegenstaende/gruppen.js` | `regGruppe` – Block anhängen | Datei steht schon in der Liste | `t_gruppen` |
| **Ereignis-Karten** | `ereignisse/<gruppe>.js` | `Object.assign(EVT, { … })` | bei den anderen Ereignissen | `t_events` |
| **Allgemeine Strategie** | `strategien/13-tactics.js` | Eintrag in der Liste | – | `t_strat_volk` |
| **Einzelner Gegenstand** | `gegenstaende/`: Funde `33-ev-fund.js`, Geheimrezepte `17-secret.js`, Kräuter `17-kraeuter.js` | Eintrag in der jeweiligen Liste | – | `t_gear`, `t_secret`, `t_kraeuter` |

## Feste Nummern und Kürzel

- **Kartennummern** stehen in Spielständen. Eine Karte behält ihre Nummer für immer; neue bekommen die nächste freie
  (der Test `t_karten_paket` nennt sie). Die Plätze müssen lückenlos sein.
- **Kürzel** von Einheiten, Charakteren, Helden, Gegenständen und Steinen stehen ebenfalls in Spielständen – nie umbenennen.
  Gestrichene Einheiten-Kürzel stehen in `UCUT` (`11-units.js`) und bleiben frei.

## Was noch nicht als Paket geht

- **Fähigkeiten** (`burn`, `rhalf`, `crit` …): Wirkung in `kern/schlacht/21-combat.js`, Text in `gegenstaende/17-gear.js`.
  Eine neue Fähigkeit braucht beide Stellen (Umbau Stufe 6: Haken).
- **Gezeichnete Teile der fünf Grundvölker** (Wappen, Fahnen, Lager, Figuren) stehen in Kern-Tabellen. Neue Völker
  liefern sie als Felder von `regVolk`.
- **Bilder im Sammelbild** (`forge.png`, Gegenstands-Icons) entstehen mit `tools/uikit/`; eine neue Gegenstandsgruppe
  braucht dort eigene Felder.
