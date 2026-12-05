/* Autobattler · Rohstoffe als Pakete (regStein, 10-stein-register.js): je Rohstoff ein Block mit allem, was ihn ausmacht.
   n Name, c Farbe, w Gewicht (Häufigkeit in alten Tabellen), v Wert; guete = Namen der Güte 1–3, familie = Oberbegriff,
   draft = Gewicht im Draft (Anteil = Gewicht / Summe). Neuer Rohstoff: Block anhängen – die Reihenfolge hier ist die
   Reihenfolge im Spiel (RK). Rezepte der Einheiten nennen ihn mit seinem Kürzel. */
regStein('e', { n: 'Eisen', c: '#9aa0a8', w: 22, v: 1, guete: ['Bronze', 'Eisen', 'Stahl', 'Damaszener', 'Meteoreisen', 'Götterstahl'], familie: 'Erz', draft: 10 });
regStein('h', { n: 'Holz', c: '#5d9d5f', w: 14, v: 1, guete: ['Kiefer', 'Eiche', 'Eibe', 'Eisenholz', 'Mondholz', 'Weltenesche'], familie: 'Holz', draft: 10 });
regStein('l', { n: 'Leder', c: '#a0673a', w: 16, v: 1, guete: ['Rohhaut', 'Leder', 'Drachenhaut', 'Basiliskenhaut', 'Behemothhaut', 'Urwyrmhaut'], familie: 'Leder', draft: 10 });
regStein('o', { n: 'Pferde', c: '#c48a52', w: 10, v: 2, guete: ['Klepper', 'Pferde', 'Schlachtrösser', 'Elfenrösser', 'Sturmrösser', 'Himmelsrösser'], familie: 'Pferde', draft: 8 });
regStein('n', { n: 'Hanf', c: '#cdbb6a', w: 10, v: 1, guete: ['Flachs', 'Hanf', 'Seide', 'Spinnenseide', 'Mondseide', 'Sternengarn'], familie: 'Faser', draft: 8 });
regStein('t', { n: 'Stein', c: '#7d776f', w: 12, v: 1, guete: ['Feldstein', 'Granit', 'Marmor', 'Obsidian', 'Runenstein', 'Weltenstein'], familie: 'Stein', draft: 5 });
regStein('p', { n: 'Pulver', c: '#45454f', w: 6, v: 2, guete: ['Salpeter', 'Schwarzpulver', 'Donnerpulver', 'Höllenpulver', 'Sternenpulver', 'Weltenfeuer'], familie: 'Pulver', draft: 8 });
regStein('k', { n: 'Kristall', c: '#4a86d4', w: 9, v: 2, guete: ['Quarz', 'Kristall', 'Diamant', 'Sternsaphir', 'Mondopal', 'Urkristall'], familie: 'Kristall', draft: 5 });
regStein('a', { n: 'Arkan', c: '#9a62d1', w: 7, v: 2, guete: ['Runenstaub', 'Arkanum', 'Sternenstaub', 'Ätherstaub', 'Leerenfunke', 'Urarkan'], familie: 'Arkan', draft: 5 });
regStein('u', { n: 'Kräuter', c: '#7fbf5a', w: 8, v: 1, guete: ['Wildkraut', 'Heilkraut', 'Alraune', 'Mondblume', 'Drachenwurz', 'Weltenbaumblatt'], familie: 'Kräuter', draft: 5 });
regStein('c', { n: 'Knochen', c: '#efe3c0', w: 8, v: 1, guete: ['Knochen', 'Elfenbein', 'Drachenknochen', 'Titanenknochen', 'Wyrmgebein', 'Urgebein'], familie: 'Knochen', draft: 8 });
regStein('s', { n: 'Silber', c: '#c9ced6', w: 7, v: 2, guete: ['Zinn', 'Silber', 'Feinsilber', 'Mithril', 'Adamant', 'Orichalkum'], familie: 'Silber', draft: 8 });
