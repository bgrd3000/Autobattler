/* Autobattler · Schauplätze der Hauptstory „Das Gold von Wrack“ (Florens 11.12.: Schlachtfelder passend zur Geschichte,
   neue Bausteine für die Stadt). regSchauplatz (20-schauplatz-register.js): nie in der gewöhnlichen Auswahl, die
   Geschichte setzt sie über schau (WKORT in inhalt/ereignisse/33-saga-wrack.js). Bausteine: wahrzeichen-stadt.js.
   Raster 80 × 100, Gegner oben, eigenes Heer unten. Die Marken werden in ihrer Reihenfolge gemalt und ins Gelände
   gelegt: erst Mauern und Plätze, dann Tore, Breschen und Häuser darüber. */

/* Vor dem Haupttor: Stadtmauer hinter dem Gegner, Vorstadt mit Zollhaus, davor Felder (Akt I, Eintreiber im Umland) */
regSchauplatz({
  schau: 'wrack-tor',
  n: 'Das Tor von Wrack',
  nd: 'dem Tor von Wrack',
  d: 'Vor dem Haupttor der Gildenstadt. Hinter dem Gegner steht die weiße Mauer mit ihren Türmen, davor liegen Zollhaus, Vorstadt und ein Marktplatz. Weiter unten Felder und Hecken.',
  marks: [
    ['haeuser', 11, 1, 10],
    ['haeuser', 69, 1, 10],
    ['strasse', 40, 13, 6, 90],
    ['strasse', 40, 33, 9, 90],
    ['strasse', 52, 22, 9],
    ['stadtmauer', 16.5, 6, 16.5],
    ['stadtmauer', 63.5, 6, 16.5],
    ['stadttor', 40, 6, 8],
    ['mauerturm', 4, 6.5, 2.4],
    ['mauerturm', 22, 6.5, 2.4],
    ['mauerturm', 58, 6.5, 2.4],
    ['mauerturm', 76, 6.5, 2.4],
    ['platz', 40, 22, 4.5],
    ['brunnen', 40, 22, 2.2],
    ['halle_kontor', 24, 21, 5],
    ['haeuser', 58, 16, 6],
    ['haeuser', 58, 28, 6],
    ['haeuser', 33, 34, 4, 90],
    ['haeuser', 14, 33, 5]
  ],
  fields: [
    [12, 64, 11, 8],
    [62, 66, 11, 8]
  ],
  hedges: [
    [6, 52, 30, 52],
    [50, 52, 74, 52]
  ],
  forest: [
    [6, 88, 5],
    [74, 86, 4]
  ]
});

/* Die Unterstadt: enge Häuserzeilen um einen Platz, Gassen dazwischen (Akt VII Lichtgarde, Nacht der Fälligkeit) */
regSchauplatz({
  schau: 'wrack-unterstadt',
  n: 'Die Unterstadt von Wrack',
  nd: 'der Unterstadt von Wrack',
  d: 'Fachwerkhäuser stehen dicht an dicht, dazwischen Gassen, Höfe und Gärten. In der Mitte liegt ein Platz mit Brunnen. Reiterei hat es hier schwer.',
  marks: [
    ['strasse', 40, 50, 40],
    ['strasse', 40, 50, 30, 90],
    ['platz', 40, 50, 7],
    ['brunnen', 40, 50, 2.2],
    ...mirM(
      ['haeuser', 14, 28, 9],
      ['haeuser', 14, 39, 9],
      ['haeuser', 30, 34, 4, 90],
      ['haeuser', 58, 24, 9],
      ['haeuser', 70, 38, 6],
      ['halle_kontor', 56, 38, 4]
    )
  ],
  fields: [
    [8, 86, 8, 5],
    [64, 9, 8, 5]
  ],
  forest: [
    [72, 84, 3],
    [8, 16, 3]
  ]
});

/* Die Mauern: die Stadtmauer quer übers Feld, ein Tor und zwei Breschen (Akt IX, die Belagerung) */
regSchauplatz({
  schau: 'wrack-mauern',
  n: 'Die Mauern von Wrack',
  nd: 'den Mauern von Wrack',
  d: 'Die Stadtmauer läuft quer über das Feld. Durch das Tor in der Mitte und zwei frische Breschen kommt man auf die andere Seite. Hinter der Mauer stehen Häuser, davor das Lager der Belagerer.',
  marks: [
    ['stadtmauer', 20, 50, 20],
    ['stadtmauer', 60, 50, 20],
    ['stadttor', 40, 50, 7],
    ['bresche', 16, 50, 3],
    ['bresche', 64, 50, 3],
    ['mauerturm', 4, 50.5, 2.6],
    ['mauerturm', 28, 50.5, 2.6],
    ['mauerturm', 52, 50.5, 2.6],
    ['mauerturm', 76, 50.5, 2.6],
    ['haeuser', 14, 38, 7],
    ['haeuser', 64, 36, 6],
    ['halle_ordinal', 40, 32, 5],
    ['haeuser', 30, 24, 5],
    ['statue', 30, 60, 1.5],
    ['statue', 50, 60, 1.5]
  ],
  rubble: [
    [14, 56, 3],
    [66, 56, 3]
  ],
  village: [[20, 80, 4]],
  fields: [[56, 74, 12, 8]],
  hedges: [[48, 66, 76, 66]],
  forest: [[8, 92, 4]]
});

/* Der Prismatische Turm im Gildenviertel: der Turm auf dem großen Platz, um ihn die Häuser der Gilden
   (Akt IV Archiv, Akt VI Krieg der Häuser, Akt X die Flamme) */
regSchauplatz({
  schau: 'wrack-turm',
  n: 'Der Prismatische Turm',
  nd: 'dem Prismatischen Turm',
  d: 'Der weiße Turm der Luminarchen steht auf dem großen Platz von Wrack. Ringsum liegen die Häuser der Gilden: Ordinalisten, Formarchen, Gläserne und das Kontor.',
  marks: [
    ['strasse', 40, 50, 40],
    ['strasse', 40, 50, 50, 90],
    ['platz', 40, 50, 12],
    ['prismaturm', 40, 50, 6.5],
    ['statue', 30, 50, 1.4],
    ['statue', 50, 50, 1.4],
    ['halle_ordinal', 20, 32, 6],
    ['halle_glas', 60, 32, 5.5],
    ['halle_formarch', 20, 68, 5.5],
    ['halle_kontor', 60, 68, 6],
    ...mirM(['haeuser', 16, 14, 9], ['haeuser', 64, 16, 9], ['haeuser', 33, 17, 4, 90])
  ],
  forest: mir([6, 42, 3])
});

/* Die Grenzmühle zwischen Wrack und Kaalth: Steppe, die Mühle auf einem flachen Hügel, Grenzsteine (Akt II) */
regSchauplatz({
  schau: 'wrack-muehle',
  n: 'Die Grenzmühle',
  nd: 'der Grenzmühle',
  bio: 'steppe',
  d: 'Die Mühle steht auf einem flachen Hügel an der Grenze zwischen Wrack und Kaalth. Eine Reihe alter Grenzsteine zieht sich quer durch die Felder.',
  hills: [[40, 50, 7, 0.7, 1.5, 10]],
  marks: [
    ['muehle', 40, 49, 5],
    ['obelisk', 12, 50, 1.4],
    ['obelisk', 26, 51, 1.4],
    ['obelisk', 56, 49, 1.4],
    ['obelisk', 70, 50, 1.4]
  ],
  fields: mir([10, 30, 12, 9], [56, 26, 10, 8]),
  village: mir([26, 22, 4]),
  hedges: mirL([4, 38, 24, 38]),
  forest: [[8, 88, 4]]
});

/* Der Splitterwald: dichter Wald zwischen den Trümmern einer älteren Stadt, Kristallsplitter im Boden
   (Akt I Karawane, Akt III Häscher des Lichts) */
regSchauplatz({
  schau: 'wrack-splitter',
  n: 'Der Splitterwald',
  nd: 'dem Splitterwald',
  bio: 'herbst',
  d: 'Ein alter Wald westlich von Wrack. Zwischen den Bäumen liegen die Trümmer einer Stadt, die älter ist als Wrack, und aus dem Boden ragen Kristallsplitter. Hier leben die Verbannten.',
  forest: mir([12, 24, 9], [44, 30, 7], [70, 16, 6], [8, 52, 5]),
  ruins: mir([30, 42, 4], [58, 40, 3.5], [20, 12, 3]),
  marks: [['tempel', 40, 50, 4, 12], ...mirM(['kristall', 26, 50, 2], ['kristall', 60, 24, 1.8], ['statue', 50, 40, 1.4])],
  rubble: mir([66, 46, 3])
});
