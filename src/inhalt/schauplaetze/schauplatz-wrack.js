/* Autobattler · Schauplätze der Hauptstory „Das Gold von Wrack“ (Florens 11.12.: Schlachtfelder passend zur Geschichte,
   neue Bausteine für die Stadt). regSchauplatz (20-schauplatz-register.js): nie in der gewöhnlichen Auswahl, die
   Geschichte setzt sie über schau (WKORT in inhalt/ereignisse/33-saga-wrack.js). Bausteine: wahrzeichen-stadt.js.
   Raster 80 × 100, Gegner oben, eigenes Heer unten. Die Marken werden in ihrer Reihenfolge gemalt und ins Gelände
   gelegt: erst Mauern und Plätze, dann Tore, Breschen und Häuser darüber. */

/* Vor dem Haupttor: Stadtmauer hinter dem Gegner, dahinter die Dächer der Stadt; davor die Vorstadt mit Zollhaus und
   Markt an der Torstraße, weiter unten Felder (Akt VII Nacht der Fälligkeit). Viertel: wahrzeichen-viertel.js */
regSchauplatz({
  schau: 'wrack-tor',
  n: 'Das Tor von Wrack',
  nd: 'dem Tor von Wrack',
  d: 'Vor dem Haupttor der Gildenstadt. Hinter dem Gegner steht die weiße Mauer mit ihren Türmen, dahinter die Dächer der Stadt. Davor liegt die Vorstadt mit Zollhaus und Markt an der Torstraße, weiter unten Felder und Hecken.',
  marks: [
    /* Grund: Pflaster in der Stadt, Lehm und Flickpflaster in der Vorstadt, die Torstraße gepflastert */
    ['pflaster_buerger', 40, 3, 40, 0, 3],
    ['pflaster_arm', 40, 21.5, 27, 0, 14.5],
    ['pflaster_buerger', 40, 22, 4, 0, 16],
    ['pflaster_buerger', 40, 22, 8, 0, 5.5],
    /* hinter der Mauer: Dächer der Stadt */
    ['block_reich', 9, 2, 9, 0, 3],
    ['block_reich', 27, 2, 7, 0, 3],
    ['block_reich', 53, 2, 7, 0, 3],
    ['block_reich', 71, 2, 9, 0, 3],
    ['stadtmauer', 16.5, 6, 16.5],
    ['stadtmauer', 63.5, 6, 16.5],
    ['stadttor', 40, 6, 8],
    ['mauerturm', 4, 6.5, 2.4],
    ['mauerturm', 22, 6.5, 2.4],
    ['mauerturm', 58, 6.5, 2.4],
    ['mauerturm', 76, 6.5, 2.4],
    /* Vorstadt: Häuserblöcke an der Torstraße, Zollhaus, Markt mit Brunnen */
    ['block_arm', 21, 13.5, 7, 0, 4.5],
    ['block_arm', 59, 13.5, 7, 0, 4.5],
    ['block_arm', 21.5, 30.5, 7.5, 0, 5],
    ['block_arm', 58.5, 30.5, 7.5, 0, 5],
    ['block_arm', 61, 22, 5, 0, 2.6],
    ['halle_kontor', 22, 22, 4],
    ['markt', 40, 19.5, 6.5, 0, 2.4],
    ['brunnen', 40, 25, 1.8],
    ['karren', 33, 27, 1],
    ['stadtbaum', 30.5, 22, 1.2],
    ['stadtbaum', 49.5, 22, 1.2]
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

/* Die Unterstadt: das ganze Feld ist Stadt. Enge Blöcke mit Höfen, Gassen dazwischen, zwei gepflasterte Straßen kreuzen
   sich auf dem Marktplatz (Akt VI Krieg der Häuser, Akt VIII Lichtgarde) */
regSchauplatz({
  schau: 'wrack-unterstadt',
  n: 'Die Unterstadt von Wrack',
  nd: 'der Unterstadt von Wrack',
  d: 'Hier stehen die Häuser dicht an dicht, dahinter Höfe mit Schuppen und Wäscheleinen. Zwei breite Straßen kreuzen sich auf dem Marktplatz, dazu gibt es zwei kleine Plätze und viele Gassen. Reiterei hat es hier schwer.',
  marks: [
    ['pflaster_arm', 40, 50, 40, 0, 50],
    ['pflaster_buerger', 40, 50, 7, 0, 50],
    ['pflaster_buerger', 40, 50, 40, 0, 5],
    ['pflaster_buerger', 40, 50, 12, 0, 10],
    ['brunnen', 40, 50, 2.2],
    ...mirM(
      /* zweiter, kleinerer Platz mit Markt und Brunnen zwischen den Gassen */
      ['pflaster_buerger', 25.5, 26, 7, 0, 7],
      ['markt', 25.5, 24.5, 5, 0, 3.5],
      ['brunnen', 25.5, 30.5, 1.6],
      ['block_arm', 8, 6.5, 7, 0, 5.5],
      ['block_arm', 25.5, 6.5, 6.5, 0, 5.5],
      ['block_arm', 8, 24.5, 7, 0, 5.5],
      ['block_arm', 11.5, 39.5, 10.5, 0, 4.5],
      ['block_arm', 54.5, 7, 6.5, 0, 6],
      ['block_arm', 72, 6, 7, 0, 5],
      ['block_arm', 72, 22, 7, 0, 6],
      ['block_arm', 54, 24, 6, 0, 6],
      ['block_arm', 65.5, 39.5, 13.5, 0, 4.5],
      ['markt', 31, 43.5, 4, 0, 2.2],
      ['karren', 17, 15.5, 1],
      ['stadtbaum', 17, 19.5, 1]
    )
  ]
});

/* Die Mauern: die Stadtmauer quer übers Feld, ein Tor und zwei Breschen. Hinter der Mauer die Stadt mit Platz und
   Ordinalistenhaus, davor das Lager der Belagerer (Akt IX, die Belagerung) */
regSchauplatz({
  schau: 'wrack-mauern',
  n: 'Die Mauern von Wrack',
  nd: 'den Mauern von Wrack',
  d: 'Die Stadtmauer läuft quer über das Feld. Durch das Tor in der Mitte und zwei frische Breschen kommt man auf die andere Seite. Hinter der Mauer liegt die Stadt mit Gassen und einem Platz, davor das Lager der Belagerer.',
  marks: [
    ['pflaster_buerger', 40, 24.5, 40, 0, 24.5],
    ['pflaster_platz', 40, 28, 9, 0, 5],
    ['block_buerger', 9.5, 7.5, 8.5, 0, 6.5],
    ['block_buerger', 28.5, 7.5, 6.5, 0, 6.5],
    ['block_buerger', 51.5, 7.5, 6.5, 0, 6.5],
    ['block_buerger', 70.5, 7.5, 8.5, 0, 6.5],
    ['halle_ordinal', 40, 8, 4.5],
    ['block_buerger', 7.5, 26, 6.5, 0, 7],
    ['block_buerger', 24.5, 26, 6.5, 0, 7],
    ['block_buerger', 55.5, 26, 6.5, 0, 7],
    ['block_buerger', 72.5, 26, 6.5, 0, 7],
    ['block_buerger', 6, 41.5, 5, 0, 4.5],
    ['block_buerger', 27.5, 41.5, 5.5, 0, 4.5],
    ['block_buerger', 52.5, 41.5, 5.5, 0, 4.5],
    ['block_buerger', 74, 41.5, 5, 0, 4.5],
    ['markt', 40, 27, 7, 0, 3],
    ['stadtbaum', 33, 33.5, 1.1],
    ['stadtbaum', 47, 33.5, 1.1],
    ['stadtmauer', 20, 50, 20],
    ['stadtmauer', 60, 50, 20],
    ['stadttor', 40, 50, 7],
    ['bresche', 16, 50, 3],
    ['bresche', 64, 50, 3],
    ['mauerturm', 4, 50.5, 2.6],
    ['mauerturm', 28, 50.5, 2.6],
    ['mauerturm', 52, 50.5, 2.6],
    ['mauerturm', 76, 50.5, 2.6],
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

/* Der Prismatische Turm im Gildenviertel: der Turm auf dem großen Platz, um ihn die Häuser der Gilden, dahinter
   vornehme Blöcke mit Ziergärten, Alleen zum Platz (Akt V Archiv, Akt X die Flamme) */
regSchauplatz({
  schau: 'wrack-turm',
  n: 'Der Prismatische Turm',
  nd: 'dem Prismatischen Turm',
  d: 'Der weiße Turm der Luminarchen steht auf dem großen Platz von Wrack. Ringsum liegen die Häuser der Gilden: Ordinalisten, Formarchen, Gläserne und das Kontor. Breite Alleen führen auf den Platz.',
  marks: [
    ['pflaster_buerger', 40, 50, 40, 0, 50],
    ['pflaster_platz', 40, 50, 5, 0, 50],
    ['pflaster_platz', 40, 50, 40, 0, 4],
    ['pflaster_platz', 40, 50, 14, 0, 12],
    ['prismaturm', 40, 50, 8],
    ['statue', 30, 50, 1.4],
    ['statue', 50, 50, 1.4],
    ['halle_ordinal', 20, 32, 6],
    ['halle_glas', 60, 32, 5.5],
    ['halle_formarch', 20, 68, 5.5],
    ['halle_kontor', 60, 68, 6],
    ...mirM(
      ['block_reich', 8.5, 7.5, 7.5, 0, 6.5],
      ['block_reich', 26, 6.5, 7, 0, 5.5],
      ['block_reich', 6, 26, 5, 0, 8],
      ['block_reich', 12.5, 42, 11.5, 0, 3],
      ['block_reich', 54.5, 7.5, 7.5, 0, 6.5],
      ['block_reich', 72, 10.5, 7, 0, 9.5],
      ['block_reich', 72.5, 30, 6.5, 0, 6],
      ['block_reich', 67.5, 42, 11.5, 0, 3],
      ['markt', 30.5, 41.5, 3.5, 0, 2.5],
      ['stadtbaum', 36.5, 6, 1.3],
      ['stadtbaum', 43.5, 6, 1.3],
      ['stadtbaum', 36.5, 16, 1.3],
      ['stadtbaum', 43.5, 16, 1.3],
      ['stadtbaum', 36.5, 26, 1.3],
      ['stadtbaum', 43.5, 26, 1.3]
    )
  ]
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
