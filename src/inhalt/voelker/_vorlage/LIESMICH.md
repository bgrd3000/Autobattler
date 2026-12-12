# Ein Volk als Paket

Stand: Umbau Stufe 4 (5.12.2026). Ein Volk steht in **einem Ordner** `src/inhalt/voelker/<kürzel>/` und meldet sich an.
Der Kern nennt kein Volk beim Namen; `tests/t_paket.js` sagt, was einem Volk fehlt.

## Zwei Wege

| | Grundvolk (Barbaren, Dunkelelfen, Zwerge, Orks, Hochelfen) | Volk mit Volksregel (Hain, Moorbrut) |
|---|---|---|
| Einheiten | `<kürzel>-einheiten.js`: `regEinheiten(kürzel, { volk, grund, stufe2, stufe3, selten })` – je Einheit eine fertige Zeile | `19-volk-<kürzel>.js`: `regVolk(kürzel, { units, rare, … })` – Kombinationen ohne eigene Werte rechnet `volkDerive` |
| Volksregel in der Schlacht | keine | `battle` (Haken, `24-volk-kampf.js`), `tasks`, `txt`, `vfx`, `abil`, `events`, `rules` |
| Charaktere, Helden | Teile `charaktere`, `helden` | Felder `chars`, `heroes` |
| Bilder (Wappen, Fahne, Lager, Motive, Figuren der seltenen) | `<kürzel>-bilder.js`, `<kürzel>-figuren.js` (siehe unten) | Felder `fsh`, `flag`, `campSym`, `camp`, `icons`, `gfx`, `cpx`, `cpxParts`, `cpxOwn` |
| Übrige Tabellen | `<kürzel>-tabellen.js`: `regVolkTeil(kürzel, { … })` | ebenso |

**Ein neues Volk nimmt den rechten Weg** (Muster: `gr/`). Es braucht dann keinen Eintrag in einer fremden Datei.

## Einheitenzeile (regEinheiten)

Vorn der Aufbau, dahinter der Wertesatz:

- `r` Rezept (zwei Rohstoff-Kürzel), `par` Eltern einer Kombination, `role` Rolle (`18-roles.js`), `fm` Formation
- `horde` Mannstärke einer Horde, `krit` `{ crit, drop }`, `waffe` Waffe der Figur, `eigen` eigene Fähigkeit (Regeltext)
- seltene Einheit: `gabe` `{ base, x | st | hpF | xs }`, `beiname`, `bild` Wappenbild
- Werte: `hp`, `atk`, `arm`, `ini`, `val`, `spd`, `cls`, `tr`, `rk`, `lpm` (`hp = tr × lpm`), `den`, `dis`, Fähigkeiten

Angelegt wird in fester Folge der Abschnitte (`UPHASE`), darin in der Folge der Anmeldung. Diese Folge ist die
Reihenfolge der Einheiten in Listen und Zufallsziehungen.

## Teile (regVolkTeil)

| Teil | gelesen von | Inhalt |
|---|---|---|
| `charaktere` | `14-chars.js` (`CHR`) | Unteroffizier, Spezialisten, General (nur Grundvölker) |
| `helden` | `33-heroes.js` (`HERO`) | drei Helden mit Artefakt (nur Grundvölker) |
| `heldenartefakte` | `33-held-art.js` (`HART`) | Fähigkeit je Helden-Artefakt |
| `merkmale` | `33-merkmale.js` (`MERK`) | Merkmale nur für Charaktere dieses Volkes |
| `strategien`, `strategiebilder` | `22-strat-volk.js` (`STRATV`, `SBILDV`) | Volksstrategie und ihr Schaubild |
| `kimix` | `32-ai.js` (`AIMIX`) | Mischung des KI-Heers (nur Grundvölker; sonst Feld `ai`) |
| `hilfe` | `19-volk-hilfe.js` (`VHELP`) | Hilfe zur Volksregel |
| `erzfeindnamen` | `33-glory.js` (`NEMN`) | Namen des Erzfeinds (nur Grundvölker; sonst Feld `nem`) |
| `erzfeindstimmen`, `erzfeindspott` | `33-foe-stimmen.js` (`FOEX`, `FOEVS`) | Stimme des gegnerischen Generals; Spott über dieses Volk |
| `erzfeindrede` | `33-foe-rede.js` (`FOEV`) | Rede des Erzfeinds |
| `boss` | `33-boss.js` (`BOSSH`) | Endgegner: Namen, Artefakt |
| `stimmen` | `42-stimmen.js` (`BARK.volk`) | Rufe der eigenen Truppen |
| `zeichen` | `48-gfx-rare.js` (`RMARK`) | Erkennungszeichen der seltenen Einheiten |
| `heldfarben` | `40-chrpix.js` (`CPX_FAC`) | Farben der Helden-Bilder (nur Grundvölker; sonst Feld `cpx`) |
| `figurfarben`, `figurmass` | `48-gfx-figures.js`, `48-gfx-folk.js` | Farben und Gestalt der Figuren (nur Grundvölker; sonst Feld `gfx`) |
| `neufarben` | `48-gfx-volk-neu.js` (`VNF`) | Farben eigener Figurenteile (Hain, Moorbrut) |
| `bildstreifen` | `42-tabscene-volk.js` (`TS_FOLK`) | Bildstreifen unter den Reitern, Heerlager |
| `werkfarbe`, `werkstuecke`, `werkszene` | `42-forge-volk.js` | Werkstatt des Volkes |
| `stufe3stein`, `einzigartig` | `19-stufe3.js` (`S3EL`, `UNIK`) | Element-Stein je Stufe-3-Einheit; die einzigartige Einheit des Volkes |
| `startheer` | `30-state.js` (`startHeer`) | zwei Grundeinheiten zu Beginn (sonst die aus Eisen + Leder und Holz + Hanf) |
| `armeebild` | `42-armeebild.js` (`armeeBildHTML`) | `{ y }`: Bild `src/css/ui-armee/<kürzel>.png` (480 × 270, `tools/armeebild/pixeln.py`), y = Streifen in der Volkswahl in % (Anmeldung der acht Völker: `inhalt/voelker/alle/armeebilder.js`) |
| `heerregel` | `19-volk.js` (`heerSperre`, `standZahl`) | Regel für die Zusammensetzung des Heeres: `{ n, d, mass(units), grund(units) }`; Bauen und Kombinieren sind gesperrt, wenn sie den Verstoß vergrößern (Beispiel: Ritterstand der Orks; Einheiten tragen dazu `stand: 'ritter'`/`'knappe'`) |

`volkTeil('name')` liefert `{ volk: wert }`, `volkTeilFlach('name')` die Einträge aller Völker in einer Tabelle.

## Gezeichnete Teile

- `<kürzel>-bilder.js` (lädt nach `40-icons-werkzeug.js`): Teile `plakette`, `fahne`, `wappenmotive`, `feldlager`.
- `<kürzel>-figuren.js` (lädt nach `48-gfx-rare.js`): je seltener Einheit ein Zeichner `RF(Kürzel, …)`.
- Völker mit Volksregel liefern Plakette, Fahne, Lager und Motive als Felder von `regVolk` (`fsh`, `flag`, `camp`, `icons`).
- **Im Kern bleibt:** Die Zeichner der gewöhnlichen Figuren und der Helden-Bilder (`48-gfx-folk.js`, `48-gfx-figures.js`,
  `40-chrpix.js`) unterscheiden die fünf Grundvölker in ihrem Code (rund 40 Abfragen). Ein neues Volk berührt sie nicht –
  es bringt eigene Zeichner mit (`gfx`, `cpxParts`).

## Schritte für ein neues Volk

1. Ordner `gr/` kopieren, Kürzel und Inhalte ändern. Einheiten-Kürzel: ein Kleinbuchstabe für das Volk, zwei Großbuchstaben.
2. Dateien in `src/module.json` eintragen: `<kürzel>-tabellen.js` bei den anderen Tabellen (vor `11-units.js`),
   `19-volk-<kürzel>.js` hinter `19-volk-mb.js`, eigene Oberfläche (wie `42-hain.js`) an ihrem Platz.
3. `python3 tools/liste.py`, `node tests/run.js tests/t_paket.js` – der Test nennt, was fehlt.
4. `node tools/volk-export.js` und `node tools/golden.js > tests/golden/basis.txt` (neue Einheiten kommen in die Soll-Tabelle).
5. `python3 tools/build.py`.

## Neutrales Heer

Ein Ordner `src/inhalt/neutrale/<kürzel>/` mit einer Datei `<kürzel>-heer.js`: Bilder und Stimme als Teile, dann
`regNeutral(kürzel, { n, d, names, w, units, fsh, gfx, nem })`. Muster: `nb/`. In `module.json` hinter die anderen
Heere eintragen; in den Landschaften (`inhalt/biome/`) sein Gewicht unter `neutrale` nennen, sonst taucht es nicht auf.
