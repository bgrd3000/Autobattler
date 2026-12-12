/* Autobattler · Eigene Klassen der besonderen Charaktere (Florens, 9.12.: „Die besonderen Charaktere haben ihre eigene
   Klasse“; Auswahl: je Held eine eigene Klasse). Doc: claude/klassen.md
   Je Held (HERO: Wanderer, Volkshelden, Gefährten) ein Klassenname und fünf Merkmale nach Rang (zwei ab I, je eines
   ab II, III, IV) – aus seiner Geschichte. Beim Aufstieg wählt er nur aus diesen (33-klassen.js, klRoll).
   Neuer Held: Eintrag in HKL (Name der Klasse, Merkmale [Name, Wirkung, ab Rang]). */

const HKL = {
  wKA: ['Wanderklinge', [['Graue Klinge', { atk: 1 }, 1], ['Erster Schnitt', { ini: 1 }, 1], ['Tödliche Ruhe', { tr: { crit: 0.1 } }, 2], ['Klingenecho', { tr: { echo: 0.15 } }, 3], ['Namenloser Zorn', { tr: { pierceM: 1 } }, 4]]],
  wMI: ['Söldnerkapitänin', [['Alte Kompanie', { ld: 1 }, 1], ['Banner hoch', { tr: { banner: 1 } }, 1], ['Söldnerdrill', { arm: 1 }, 2], ['Sturmfeder', { ald: 1 }, 3], ['Das Banner fällt nie', { tr: { unbr: 1 } }, 4]]],
  wAN: ['Pestarzt', [['Schnabelmaske', { tr: { imm: 1 } }, 1], ['Aderlass', { heal: 1 }, 1], ['Pestkräuter', { hpP: 10 }, 2], ['Dreimal überlebt', { tr: { rg: 0.2 } }, 3], ['Der letzte Atemzug', { tr: { revive: 1 } }, 4]]],
  wNA: ['Spiegelseherin', [['Blick in den Spiegel', { vis: 1 }, 1], ['Splitterblitz', { bolt: 1 }, 1], ['Die letzte Schlacht', { tr: { fear: 1 } }, 2], ['Gesichtslos', { tr: { mist: 1 } }, 3], ['Spiegelseele', { tr: { soul: 1 } }, 4]]],
  hBA1: ['Unbeugsamer', [['Siebte Narbe', { hpP: 10 }, 1], ['Blutaxt', { atk: 1 }, 1], ['Fehdeschwur', { tr: { hunt: 1 } }, 2], ['Kein Schritt zurück', { tr: { unbr: 1 } }, 3], ['Axtsturm', { tr: { echo: 0.2 } }, 4]]],
  hBA2: ['Ahnenstimme', [['Ahnenflüstern', { heal: 1 }, 1], ['Aschensegen', { ald: 1 }, 1], ['Geisterwacht', { tr: { guard: 0.1 } }, 2], ['Quell der Ahnen', { tr: { mend: 0.3 } }, 3], ['Totenruf', { tr: { soul: 1 } }, 4]]],
  hBA3: ['Stammeskönig', [['Zwölf Stämme', { aura: 1 }, 1], ['Sturmhorn', { tr: { banner: 1 } }, 1], ['Bebende Steppe', { ini: 1 }, 2], ['Königsruf', { ald: 1 }, 3], ['Sturmbringer', { tr: { dread: 1 } }, 4]]],
  hDE1: ['Schattenwächterin', [['Lautlos', { ini: 1 }, 1], ['Schattenklinge', { atk: 1 }, 1], ['Nachtdorn', { th: 1 }, 2], ['Ungesehen', { tr: { dodge: 0.15 } }, 3], ['Tödlicher Schatten', { tr: { crit: 0.15 } }, 4]]],
  hDE2: ['Eishexe', [['Winterherz', { bolt: 1 }, 1], ['Eishauch', { tr: { root: 1 } }, 1], ['Kalte Haut', { arm: 1 }, 2], ['Frostkette', { tr: { chain: 0.3 } }, 3], ['Ewiger Winter', { tr: { gravity: 1 } }, 4]]],
  hDE3: ['Mordpriesterin', [['Roter Mond', { aura: 1 }, 1], ['Opfermesser', { tr: { hunt: 1 } }, 1], ['Blutweihe', { tr: { ls: 1 } }, 2], ['Mondkult', { tr: { sap: 1 } }, 3], ['Blutmond', { tr: { dread: 1 } }, 4]]],
  hZW1: ['Torhüter', [['Torwacht', { arm: 1 }, 1], ['Steinbart', { hpP: 10 }, 1], ['Wall aus Schilden', { tr: { ward: 1 } }, 2], ['Das Tor fiel nie', { tr: { unbr: 1 } }, 3], ['Berggleich', { tr: { guard: 0.15 } }, 4]]],
  hZW2: ['Donnerrohrmeister', [['Doppelte Ladung', { atk: 1 }, 1], ['Brennender Bart', { tr: { burn: 1 } }, 1], ['Schnelles Laden', { tr: { haste: 0.15 } }, 2], ['Eisenhagel', { tr: { jump: 0.3 } }, 3], ['Großer Donner', { tr: { stun: 1 } }, 4]]],
  hZW3: ['Hochkönig', [['Krone unter dem Berg', { aura: 1 }, 1], ['Grollbuch', { tr: { hunt: 1 } }, 1], ['Ahnenwacht', { rward: 1 }, 2], ['Königsstandarte', { tr: { banner: 1 } }, 3], ['Unvergessen', { tr: { revive: 1 } }, 4]]],
  hOR1: ['Schinder', [['Eisenkiefer', { arm: 1 }, 1], ['Grubenpeitsche', { ld: 1 }, 1], ['Schinderblick', { tr: { fear: 1 } }, 2], ['Trollbiss', { tr: { ls: 1 } }, 3], ['Herr der Gruben', { tr: { steady: 1 } }, 4]]],
  hOR2: ['Schwarzer Ritter', [['Lanzengang', { atk: 1 }, 1], ['Schwarze Rüstung', { arm: 1 }, 1], ['Ohne Gnade', { tr: { hunt: 1 } }, 2], ['Niederreiten', { tr: { push: 1, impact: 1 } }, 3], ['Lachender Tod', { tr: { dread: 1 } }, 4]]],
  hOR3: ['Keilerkönig', [['Keilerhatz', { spd: 0.5 }, 1], ['Hauerkrone', { aura: 1 }, 1], ['Verbrannte Weide', { tr: { crush: 1 } }, 2], ['Rudel der Hauer', { atk: 1, ini: 1 }, 3], ['Stampede', { tr: { impact: 1 } }, 4]]],
  hHE1: ['Sonnentorhüterin', [['Erstes Licht', { ini: 1 }, 1], ['Sonnenspeer', { atk: 1 }, 1], ['Torwacht', { arm: 1 }, 2], ['Morgenglanz', { tr: { holy: 1 } }, 3], ['Das Sonnentor', { tr: { ward: 1 } }, 4]]],
  hHE2: ['Erzmagierin', [['Lichtweben', { bolt: 1 }, 1], ['Mittagsglanz', { tr: { glare: 1 } }, 1], ['Sonnenkette', { tr: { chain: 0.3 } }, 2], ['Lichtschild', { tr: { guard: 0.15 } }, 3], ['Mittag in der Nacht', { tr: { storm: 0.5 } }, 4]]],
  hHE3: ['Prinz', [['Weiße Flamme', { aura: 1 }, 1], ['Prinzenwacht', { rward: 1 }, 1], ['Hofstaat', { ald: 1 }, 2], ['Totgesagt', { hpP: 10 }, 3], ['Dritte Wiederkehr', { tr: { revive: 1 } }, 4]]],
  hGR1: ['Galgenbaum', [['Tiefe Wurzeln', { tr: { steady: 1 } }, 1], ['Rinde', { arm: 1 }, 1], ['Der Strick', { tr: { root: 1 } }, 2], ['Gedächtnis', { tr: { hunt: 1 } }, 3], ['Galgenfrucht', { tr: { dread: 1 } }, 4]]],
  hGR2: ['Verwelkte', [['Welkende Hand', { bolt: 1 }, 1], ['Sporenwolke', { tr: { splash: 1 } }, 1], ['Totes Laub', { tr: { mist: 1 } }, 2], ['Fäulnis', { tr: { drain: 1 } }, 3], ['Sterbender Hain', { tr: { gravity: 1 } }, 4]]],
  hGR3: ['Krähenherrin', [['Tausend Augen', { vis: 1 }, 1], ['Krähenschwarm', { aura: 1 }, 1], ['Aasfresser', { tr: { sap: 1 } }, 2], ['Schwarze Wolke', { tr: { fear: 1 } }, 3], ['Rabenmutter', { tr: { soul: 1 } }, 4]]],
  hMB1: ['Schilfkapitän', [['Nasse Füße', { tr: { tread: 1 } }, 1], ['Langfinger', { ini: 1 }, 1], ['Schilfboot', { spd: 0.5 }, 2], ['Überall zugleich', { tr: { dodge: 0.15 } }, 3], ['Beutezug', { tr: { hunt: 1 } }, 4]]],
  hMB2: ['Blutsaugerin', [['Egelkur', { heal: 1 }, 1], ['Fauler Saft', { tr: { plague: 1 } }, 1], ['Saugmund', { hpP: 10 }, 2], ['Faulseequell', { tr: { mend: 0.3 } }, 3], ['Der Preis', { tr: { drain: 1 } }, 4]]],
  hMB3: ['Rattenhirte', [['Die Glocke', { tr: { banner: 1 } }, 1], ['Rattenflut', { aura: 1 }, 1], ['Seuchenpredigt', { tr: { plague: 1 } }, 2], ['Moorweihe', { ald: 1 }, 3], ['Pestsegen', { tr: { sap: 1 } }, 4]]],
  /* Sonnenreich (feature/echsen, Hauptthread 10.12. beim Zusammenführen ergänzt) */
  hSR1: ['Gliedführer', [['Narbenschild', { arm: 1 }, 1], ['Gleichschritt', { ld: 1 }, 1], ['Glied um Glied', { tr: { steady: 1 } }, 2], ['Schildkröte', { tr: { guard: 0.1 } }, 3], ['Die Erste Schuppe', { tr: { unbr: 1 } }, 4]]],
  hSR2: ['Glutpriesterin', [['Glutschale', { heal: 1 }, 1], ['Warme Hände', { hpP: 10 }, 1], ['Sonnensegen', { ald: 1 }, 2], ['Häutung', { tr: { mend: 0.3 } }, 3], ['Ewige Glut', { tr: { revive: 1 } }, 4]]],
  hSR3: ['Sonnenfeldherr', [['Goldschuppe', { aura: 1 }, 1], ['Sonnenstandarte', { tr: { banner: 1 } }, 1], ['Mittagsglut', { ini: 1 }, 2], ['Thronruf', { ald: 1 }, 3], ['Blick der Sonne', { tr: { dread: 1 } }, 4]]],
  wMT: ['Vorreiter', [['Erster an der Furt', { ini: 1 }, 1], ['Wegbereiter', { tr: { tread: 1 } }, 1], ['Vorstoß', { spd: 0.5 }, 2], ['Bahnbrecher', { tr: { push: 1 } }, 3], ['Immer schon da', { tr: { blink: 1 } }, 4]]],
  wRE: ['Spieler', [['Glückswurf', { tr: { crit: 0.1 } }, 1], ['Doppelt oder nichts', { atk: 1 }, 1], ['Gezinkte Würfel', { tr: { dodge: 0.1 } }, 2], ['Hoher Einsatz', { tr: { echo: 0.15 } }, 3], ['Alles auf eine Karte', { tr: { bloodP: 1 } }, 4]]],
  wMH: ['Herausforderer', [['Fehdehandschuh', { atk: 1 }, 1], ['Komm nur her', { tr: { pull: 1 } }, 1], ['Ungeschlagen', { ld: 1 }, 2], ['Gegen alle', { tr: { echo: 0.15 } }, 3], ['Riesentöter', { tr: { pierceM: 1 } }, 4]]],
  wPH: ['Denker', [['Drei Züge voraus', { ini: 1 }, 1], ['Gedankenschild', { arm: 1 }, 1], ['Berechnet', { aura: 1 }, 2], ['Die Schwachstelle', { tr: { crush: 1 } }, 3], ['Dreißig Züge', { tr: { rewind: 3 } }, 4]]],
  wKV: ['Regelfuchser', [['Paragraf eins', { arm: 1 }, 1], ['Einspruch', { tr: { dispel: 1 } }, 1], ['Formfehler', { tr: { glare: 1 } }, 2], ['Regelwerk', { rward: 1 }, 3], ['Letzte Instanz', { tr: { guard: 0.15 } }, 4]]],
  wSI: ['Künstlerin', [['Nachtpinsel', { ini: 1 }, 1], ['Schattenstrich', { tr: { dodge: 0.1 } }, 1], ['Prächtiges Bild', { ald: 1 }, 2], ['Düsteres Meisterwerk', { tr: { dread: 1 } }, 3], ['Lebendes Gemälde', { tr: { mist: 1 } }, 4]]],
  wMC: ['Experte', [['Kennerblick', { vis: 1 }, 1], ['Schwachstelle', { tr: { crush: 1 } }, 1], ['Die richtige Klinge', { atk: 1 }, 2], ['Er wankt gleich', { tr: { hunt: 1 } }, 3], ['Gutachten', { aura: 1 }, 4]]],
  wFR: ['Unermüdlicher', [['Ohne Rast', { spd: 0.5 }, 1], ['Träger', { heal: 1 }, 1], ['Zweiter Atem', { tr: { rg: 0.2 } }, 2], ['Weiter, immer weiter', { tr: { haste: 0.15 } }, 3], ['Niemand bleibt liegen', { tr: { revive: 1 } }, 4]]],
  wFL: ['Weltenbauer', [['Neue Regel', { arm: 1 }, 1], ['Fluss verlegt', { tr: { tread: 1 } }, 1], ['Weltenbau', { rward: 1 }, 2], ['Nachtrag', { tr: { rewind: 3 } }, 3], ['Neue Version', { tr: { revive: 1 } }, 4]]],
  wQU: ['Hansdampf', [['Ein bisschen Fechten', { atk: 1 }, 1], ['Ein bisschen Flicken', { heal: 1 }, 1], ['Ein bisschen Zaubern', { bolt: 1 }, 2], ['Ein bisschen Kochen', { hpP: 10 }, 3], ['Von allem etwas', { ald: 1, rward: 1 }, 4]]],
  wBE: ['Hexenmeister', [['Schwarzes Wort', { bolt: 1 }, 1], ['Schuldbuch', { tr: { drain: 1 } }, 1], ['Später zahlen', { tr: { ls: 1 } }, 2], ['Fluchbann', { tr: { dread: 1 } }, 3], ['Seitenende', { tr: { soul: 1 } }, 4]]],
  wNI: ['Vielbeschäftigter', [['Keine Zeit', { ini: 1 }, 1], ['Drei Dinge zugleich', { tr: { haste: 0.15 } }, 1], ['Unterwegs', { spd: 0.5 }, 2], ['Überall', { tr: { blink: 1 } }, 3], ['Schon erledigt', { tr: { echo: 0.2 } }, 4]]],
  wGE: ['Chronist', [['Tinte und Feder', { ld: 1 }, 1], ['Steht in der Chronik', { ald: 1 }, 1], ['Kein Wort gebrochen', { tr: { banner: 1 } }, 2], ['Ewiges Andenken', { tr: { sap: 1 } }, 3], ['Letztes Kapitel', { tr: { revive: 1 } }, 4]]],
  wPL: ['Duellist', [['Halb so groß', { tr: { dodge: 0.1 } }, 1], ['Doppelt so schnell', { ini: 1 }, 1], ['Riposte', { tr: { echo: 0.15 } }, 2], ['Lach nur', { tr: { hunt: 1 } }, 3], ['Le Grand', { tr: { crit: 0.15 } }, 4]]],
  wLR: ['Dämonenbanner', [['Lichtwort', { bolt: 1 }, 1], ['Bannkreis', { tr: { dispel: 1 } }, 1], ['Man sagt viel', { ld: 1 }, 2], ['Dämonenbann', { tr: { guard: 0.15 } }, 3], ['Der große Bann', { tr: { storm: 0.5 } }, 4]]],
  wRS: ['Helmspalter', [['Spalthieb', { atk: 1 }, 1], ['Berufsehre', { tr: { hunt: 1 } }, 1], ['Durch Helm und Schädel', { tr: { pierceM: 1 } }, 2], ['Zweiter Spalt', { tr: { echo: 0.15 } }, 3], ['Meisterspalter', { tr: { stun: 1 } }, 4]]],
  wGU: ['Wirrkopf', [['Bessere Idee', { bolt: 1 }, 1], ['Pilzrausch', { ini: 1 }, 1], ['Funkensprung', { tr: { jump: 0.3 } }, 2], ['Abkürzung', { tr: { blink: 1 } }, 3], ['Geniestreich', { tr: { chain: 0.4 } }, 4]]],
  wOC: ['Panzer', [['Eisenhaut', { arm: 1 }, 1], ['Rammstoß', { atk: 1 }, 1], ['Bollwerk', { tr: { guard: 0.15 } }, 2], ['Niemand hält sie', { hpP: 10 }, 3], ['Der Panzer', { tr: { gravity: 1 } }, 4]]],
  wIL: ['Ranger', [['Fährte', { vis: 1 }, 1], ['Hinter dem Feind', { tr: { shade: 1 } }, 1], ['Jägerpfeil', { atk: 1 }, 2], ['Wie vom Erdboden', { tr: { dodge: 0.15 } }, 3], ['Iltisbiss', { tr: { crit: 0.15 } }, 4]]],
  wOT: ['Wunderkind', [['Schnelle Auffassung', { ini: 1 }, 1], ['Funkenflug', { bolt: 1 }, 1], ['Gut zugesehen', { vis: 1 }, 2], ['Frühreif', { tr: { chain: 0.3 } }, 3], ['Meister vor der Zeit', { tr: { storm: 0.5 } }, 4]]]
};
for (const c in HKL) {
  if (!HERO[c]) continue;
  const [n, L] = HKL[c];
  KLASSE[c] = { n, d: `eigene Klasse ${prName('von', HERO[c].n)}`, held: 1 };
  klAdd(c, L.map(([m, fx, ab], i) => [`m${i}`, m, fx, ab]));
}
