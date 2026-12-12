/* Autobattler · Eigene Namen der Sprüche (Florens, 12.12., 14:30: „Die sprüche brauchen eigene Namen: perlender
   bkendstoß ist nicht toll“; Karte 14:31: „Jeder Spruch einzeln“). Doc claude/spruch-namen.md.

   Ein Spruch aus dem Magie-Reiter (18-magie.js) besteht aus Kern (häufigster Stein), Beistein (zweithäufigster) und
   Größe (Zahl der Steine, 1–5). Bis 12.12. setzte mgName den Namen aus dem Beiwort des Beisteins und einem Grundnamen
   des Kerns zusammen („Perlender Blendstoß“). Jetzt hat jeder Spruch einen eigenen Namen:
   · MSPRUCH[kern][beistein] = [2 Steine, 3 Steine, 4 Steine, 5 Steine].
     null = diese Größe gibt es mit diesem Paar nicht (bei zwei verschiedenen Steinen wird der seltenere Kern,
     bei gleich seltenen der in ELS frühere – das andere Paar kommt nur mit 3 und mehr Steinen vor).
   · Sprüche ohne Beistein (ein Stein, oder alle Steine gleich) heißen wie bisher nach MKERN[kern].namen.
   · Gegensätze (MAGIE.gegen) fehlen hier – sie scheitern. Meistersprüche (MEISTER) gehen vor; ihre Paare stehen
     an ihrer Stelle steht null (z. B. f/d mit 3 Steinen = ffd Höllenfeuer).
   Neues Element: Block MSPRUCH[e] und in jedem anderen Block eine Zeile e. t_spruch_namen meldet Lücken und Doppelte.

   Bild der Größen: 2 Steine = kleiner Stoß, 3 = Kreis, 4 = Sturm, 5 = ganze Feldhälfte. */

const MSPRUCH = {
  /* Feuer: Brand */
  f: {
    b: ['Funkenschauer', 'Flammenwirbel', 'Feuerwind', 'Glutorkan'],
    r: ['Glutspalt', 'Schlackenring', 'Schmelzofen', 'Brennende Erde'],
    d: ['Schwarzflamme', null, 'Rußsturm', 'Nacht der Feuer'],
    l: [null, 'Weißglut', 'Sonnenfeuer', 'Brennender Mittag'],
    z: [null, 'Zündschlag', 'Feuergewitter', 'Himmelsbrand'],
    y: [null, 'Glut des Herdes', 'Phönixfeuer', 'Feuer der Erneuerung'],
    x: [null, 'Leichenbrand', 'Scheiterhaufen', 'Totenfeuer'],
    g: [null, 'Irrflamme', 'Geisterfeuer', 'Fackelzug der Toten'],
    t: [null, 'Glutschlund', 'Höllenschlund', 'Brennender Abgrund'],
    v: [null, 'Bannfeuer', 'Kalte Flamme', 'Brand des Nichts'],
    c: [null, 'Stichflamme', 'Lauffeuer', 'Flächenbrand'],
    a: [null, 'Brandmal', 'Blutfeuer', 'Rote Lohe']
  },
  /* Wasser: Erstarren */
  i: {
    b: ['Raureif', 'Schneegestöber', 'Eiswind', 'Weißer Tod'],
    r: ['Eiszapfen', 'Frostboden', 'Gletscherbruch', 'Ewiger Gletscher'],
    d: ['Schwarzeis', 'Winternacht', 'Mittwinternacht', 'Lange Nacht'],
    l: [null, 'Eisglanz', 'Spiegeleis', 'Nordlicht'],
    z: [null, 'Graupel', 'Hagelschlag', 'Eisgewitter'],
    y: [null, 'Morgentau', 'Frühjahrsschnee', 'Schmelzwasser'],
    x: [null, 'Leichenkälte', 'Grabfrost', 'Todeswinter'],
    g: [null, 'Nebelhauch', 'Spukwinter', 'Winterjagd'],
    t: [null, null, 'Packeis', 'Eismeer'],
    v: [null, 'Bannfrost', 'Stummer Schnee', 'Kalte Stille'],
    c: [null, 'Frostsprung', 'Eisgang', 'Eiszeit'],
    a: [null, 'Blutfrost', 'Roter Schnee', 'Winter der Wölfe']
  },
  /* Luft: trägt weiter */
  b: {
    f: [null, 'Glutwind', 'Wüstenwind', 'Samum'],
    i: [null, 'Graupelböe', 'Nordwind', 'Schneesturm'],
    r: ['Sandstrahl', 'Staubteufel', 'Sandsturm', 'Gelber Himmel'],
    d: ['Schattenwind', 'Rabenwind', 'Nachtsturm', 'Sturm der Krähen'],
    l: [null, 'Blendböe', 'Sonnenwind', 'Himmelsglanz'],
    z: [null, 'Gewitterböe', 'Unwetter', 'Donnerorkan'],
    y: [null, 'Lauer Wind', 'Lebensatem', 'Atem der Welt'],
    x: [null, 'Pesthauch', 'Seuchenwind', 'Schwarzer Wind'],
    g: [null, 'Wispernder Wind', 'Heulsturm', 'Sturm der Seelen'],
    t: [null, 'Fallwind', 'Wirbelschlot', 'Trichtersturm'],
    v: [null, 'Atemraub', 'Würgender Wind', 'Erstickende Stille'],
    c: [null, 'Rückenwind', 'Jagdwind', 'Zeitenwind'],
    a: [null, 'Blutnebel', 'Roter Wind', 'Schlachtensturm']
  },
  /* Erde: Fesseln */
  r: {
    f: [null, null, 'Ascheregen', 'Feuerberg'],
    i: [null, 'Schlammgrube', 'Morast', 'Sumpfland'],
    b: [null, null, 'Geröllsturm', 'Steinregen'],
    d: ['Grabgriff', 'Schwarzerde', 'Höhlennacht', 'Unterwelt'],
    l: [null, 'Quarzsplitter', 'Kristallbruch', 'Kristallwüste'],
    z: [null, 'Eisenstaub', 'Erzgewitter', 'Donnernder Berg'],
    y: [null, null, 'Dornenwall', 'Urwald'],
    x: [null, 'Grabhügel', 'Gräberfeld', 'Totenacker'],
    g: [null, 'Menhir', 'Steinkreis', 'Hügel der Ahnen'],
    t: [null, 'Treibsand', 'Erdspalte', 'Bodenloser Grund'],
    v: [null, 'Stummer Fels', 'Ödnis', 'Totes Land'],
    c: [null, 'Steinpfad', 'Erdrutsch', 'Lawine'],
    a: [null, 'Blutlehm', 'Rote Erde', 'Feld der Gefallenen']
  },
  /* Dunkelheit: Furcht */
  d: {
    f: [null, null, 'Rauchnacht', 'Brennende Nacht'],
    i: [null, 'Nachtfrost', 'Schwarznebel', 'Mondloser Winter'],
    b: [null, 'Fledermäuse', 'Krähenflug', 'Schwarze Schwingen'],
    r: [null, 'Kellerdunkel', 'Gruftnacht', 'Unterreich'],
    z: [null, 'Schwarzer Blitz', 'Nachtgewitter', 'Gewitternacht'],
    y: [null, 'Schlummer', 'Schutz der Nacht', 'Mantel der Nacht'],
    x: [null, 'Leichentuch', 'Totenschatten', 'Reich der Toten'],
    g: [null, 'Albdruck', 'Albtraum', 'Geisterstunde'],
    t: [null, 'Brunnenschacht', 'Schwarze Tiefe', 'Bodenlose Nacht'],
    v: [null, 'Blinde Nacht', 'Mondfinsternis', 'Sternenlose Nacht'],
    c: [null, 'Dämmerung', 'Lange Schatten', 'Nacht ohne Ende'],
    a: [null, 'Rote Augen', 'Wolfsnacht', 'Nacht der Messer']
  },
  /* Licht: Blenden */
  l: {
    f: ['Brennglas', 'Sonnenglut', 'Lichtbrand', 'Zorn der Sonne'],
    i: ['Schneeblende', 'Glitzerfrost', 'Spiegelsee', 'Weißer Himmel'],
    b: ['Flirren', 'Hitzeflimmern', 'Sonnenwirbel', 'Himmelsfeuer'],
    r: ['Glimmer', 'Edelsteinglanz', 'Goldstaub', 'Goldene Ebene'],
    z: ['Grelles Licht', 'Wetterleuchten', 'Elmsfeuer', 'Lichtgewitter'],
    y: ['Morgenlicht', 'Lichtsegen', 'Morgenröte', 'Neuer Tag'],
    x: ['Grablicht', 'Fahles Licht', 'Bleiche Sonne', 'Abendrot'],
    g: ['Seelenschein', 'Geisterlicht', 'Heiliger Schein', 'Lichtgestalten'],
    t: ['Grubenlicht', 'Lichtschacht', 'Lichtschlund', 'Sonnenschlund'],
    v: ['Blendwerk', 'Lichtbann', 'Weißes Nichts', 'Gleißende Leere'],
    c: ['Sonnenstrahl', 'Mittagssonne', 'Langer Tag', 'Tag ohne Nacht'],
    a: ['Roter Schein', 'Blutlicht', 'Rote Sonne', 'Sonne der Schlacht']
  },
  /* Blitz: springt über */
  z: {
    f: ['Zündfunke', 'Funkenregen', 'Brandblitze', 'Flammengewitter'],
    i: ['Hagelkorn', 'Eisblitz', 'Hagelwetter', 'Wintergewitter'],
    b: ['Wetterstrahl', 'Sturmblitz', 'Sturmgewitter', 'Orkan der Blitze'],
    r: ['Erdblitz', 'Kugelblitz', 'Felsspalter', 'Bergdonner'],
    d: ['Schwarzer Funke', 'Nachtblitz', 'Gewitterwand', 'Schwarzes Wetter'],
    l: [null, 'Grellblitz', 'Gleißender Schlag', 'Tausend Blitze'],
    y: ['Lebensfunke', 'Herzschlag', 'Frühlingsgewitter', 'Gewitterregen'],
    x: ['Todesfunke', 'Totenzucken', 'Leichenblitze', 'Himmel der Toten'],
    g: ['Geisterfunke', 'Spukblitz', 'Geistergewitter', 'Donner der Ahnen'],
    t: ['Fangblitz', 'Blitzstrudel', 'Mahlender Donner', 'Donnerschlund'],
    v: ['Stummer Blitz', 'Bannblitz', 'Lautloses Gewitter', 'Donner aus dem Nichts'],
    c: ['Geistesblitz', 'Sturmlauf', 'Gewitterfront', 'Zeitgewitter'],
    a: ['Blutfunke', 'Roter Blitz', 'Blutgewitter', 'Roter Himmel']
  },
  /* Leben: Heilen (eigene) */
  y: {
    f: ['Herdwärme', 'Lagerfeuer', 'Hochsommer', 'Sonnwendfeuer'],
    i: ['Quellwasser', 'Heilquelle', 'Landregen', 'Brunnen des Lebens'],
    b: ['Atemzug', 'Frühlingsluft', 'Frühlingswind', 'Wind über den Feldern'],
    r: ['Moosbett', 'Heilerde', 'Ackerkrume', 'Mutter Erde'],
    d: ['Nachtruhe', 'Heilschlaf', 'Tiefer Schlaf', 'Schlaf der Bäume'],
    l: [null, 'Sonnensegen', 'Lichtquell', 'Gnade des Himmels'],
    z: [null, 'Weckruf', 'Neuer Mut', 'Funke des Lebens'],
    g: ['Seelentrost', 'Ahnensegen', 'Geist der Wälder', 'Seelenheil'],
    t: ['Wurzeltrunk', 'Tiefe Wurzeln', 'Grundwasser', 'Weltenwurzel'],
    v: ['Reinigung', 'Läuterung', 'Klarer Geist', 'Erlösung'],
    c: ['Zweiter Atem', 'Neue Kraft', 'Jungbrunnen', 'Ewiger Frühling'],
    a: ['Wundschluss', 'Blutsbande', 'Starkes Herz', 'Herzblut']
  },
  /* Tod: Fluch */
  x: {
    f: ['Aschehauch', 'Pestfeuer', 'Brandseuche', 'Asche und Staub'],
    i: ['Kalter Hauch', 'Fieberfrost', 'Schüttelfrost', 'Großer Frost'],
    b: ['Miasma', 'Fauler Atem', 'Fliegenschwarm', 'Schwarzer Tod'],
    r: ['Grabstaub', 'Moderboden', 'Leichenfeld', 'Verdorrtes Land'],
    d: ['Böser Blick', 'Schwarzer Fluch', 'Unheil', 'Fluch der Väter'],
    l: [null, 'Letztes Licht', 'Sterbende Sonne', 'Dunkler Mittag'],
    z: [null, 'Stilles Herz', 'Totenblitz', 'Letztes Gewitter'],
    g: ['Seelenfraß', 'Totenklage', 'Gespensterzug', 'Heer der Toten'],
    t: ['Fäulnis', 'Sumpffieber', 'Pestgrube', 'Massengrab'],
    v: ['Auszehrung', 'Verfall', 'Verwesung', 'Staub zu Staub'],
    c: ['Welke', 'Altern', 'Zahn der Zeit', 'Ende aller Tage'],
    a: ['Blutfluch', 'Blutsiechtum', 'Ausbluten', 'Rote Pest']
  },
  /* Geist: Spuk, erschwerte Mutprobe */
  g: {
    f: ['Spukfeuer', 'Feuergeister', 'Brennende Seelen', 'Hexenfeuer'],
    i: ['Kalter Finger', 'Eisgeist', 'Weiße Frau', 'Winterspuk'],
    b: ['Flüstern', 'Heulende Stimmen', 'Totenheulen', 'Wilder Spuk'],
    r: ['Klopfen', 'Poltergeist', 'Hügelgeister', 'Ahnenheer'],
    d: ['Schattenhand', 'Nachtgespenst', 'Dunkle Gestalten', 'Schattenreich'],
    l: [null, 'Engelsschein', 'Heilige Erscheinung', 'Chor der Seligen'],
    z: [null, 'Gespensterlicht', 'Geisterblitz', 'Donnernde Ahnen'],
    y: [null, 'Ahnenruf', 'Hüter des Hains', 'Erwachte Wälder'],
    x: [null, 'Totenruf', 'Wiedergänger', 'Nacht der Wiedergänger'],
    t: ['Wasserleiche', 'Moorlicht', 'Ertrunkene', 'Die Versunkenen'],
    v: [null, 'Leere Augen', 'Seelenlos', 'Großes Vergessen'],
    c: ['Vorahnung', 'Zweites Gesicht', 'Prophezeiung', 'Weissagung'],
    a: ['Rachegeist', 'Blutschuld', 'Blutrache', 'Rache der Erschlagenen']
  },
  /* Tiefe: Sog */
  t: {
    f: ['Glutgrube', 'Feuerschlund', 'Vulkanschlot', 'Feuer der Tiefe'],
    i: ['Tiefes Wasser', 'Wasserstrudel', 'Sturmflut', 'Meeresgrund'],
    b: ['Sogloch', 'Sogwind', 'Windschlund', 'Himmelsschlund'],
    r: ['Fallgrube', 'Erdtrichter', 'Einsturz', 'Verschlungenes Land'],
    d: ['Brackwasser', 'Dunkler Grund', 'Schwarzer Schlund', 'Lichtloses Meer'],
    l: [null, 'Leuchtende Tiefe', 'Perlengrund', 'Versunkene Sonne'],
    z: [null, 'Tiefendonner', 'Wetterschlund', 'Grollende Tiefe'],
    y: [null, 'Wurzelgrund', 'Lebendiger Sumpf', 'Urschlamm'],
    x: [null, 'Moorleiche', 'Totes Wasser', 'Gräber der Tiefe'],
    g: [null, 'Brunnengeist', 'Rufende Tiefe', 'Sirenengesang'],
    v: ['Hohlraum', 'Leerer Brunnen', 'Grundlos', 'Loch in der Welt'],
    c: ['Strömung', 'Gezeiten', 'Springflut', 'Ebbe und Flut'],
    a: ['Blutsog', 'Aderlass', 'Blutstrudel', 'Blutsee']
  },
  /* Leere: Bann */
  v: {
    f: ['Löschwort', 'Aschebann', 'Kalte Asche', 'Verbrannte Welt'],
    i: ['Eisstille', 'Stilles Wasser', 'Toter See', 'Ewige Stille'],
    b: ['Windstille', 'Atemnot', 'Flaute', 'Stiller Himmel'],
    r: ['Staubwort', 'Zerfall', 'Wüste', 'Leeres Land'],
    d: ['Schattenwort', 'Verdunkelung', 'Sternenfraß', 'Leere Nacht'],
    l: [null, 'Blasses Licht', 'Verblassen', 'Weißes Schweigen'],
    z: [null, 'Gebannter Blitz', 'Toter Himmel', 'Schweigender Donner'],
    y: [null, 'Kahlschlag', 'Verdorren', 'Welkes Land'],
    x: [null, 'Totenstille', 'Grabesruhe', 'Ewige Ruhe'],
    g: [null, 'Seelenbann', 'Geisterbann', 'Austreibung'],
    t: [null, 'Ausgeschöpft', 'Trockener Brunnen', 'Leerer Abgrund'],
    a: ['Blutbann', 'Blutleere', 'Bleiche Adern', 'Blutlos']
  },
  /* Zeit: Eile (eigene) */
  c: {
    f: ['Zündschnur', 'Feuereifer', 'Fieberlauf', 'Kometenlauf'],
    i: ['Bachlauf', 'Wildwasser', 'Stromschnelle', 'Fluss der Zeit'],
    b: ['Windeseile', 'Federleicht', 'Sturmschritt', 'Flug der Jahre'],
    r: ['Fester Schritt', 'Eilmarsch', 'Gewaltmarsch', 'Lauf der Zeitalter'],
    d: ['Nachtmarsch', 'Schattensprung', 'Dämmerlauf', 'Mitternacht'],
    l: [null, 'Morgengrauen', 'Erster Hahnenschrei', 'Tagesanbruch'],
    z: [null, 'Blitzesschnelle', 'Donnerhall', 'Wettlauf mit dem Sturm'],
    y: [null, 'Frische Beine', 'Jugendkraft', 'Zweite Jugend'],
    x: [null, 'Galgenfrist', 'Letzte Stunde', 'Totentanz der Stunden'],
    g: [null, 'Ahnenschritt', 'Geisterschritt', 'Lauf der Ahnen'],
    t: [null, 'Sanduhr', 'Rinnender Sand', 'Ewiger Strom'],
    a: ['Herzrasen', 'Pulsschlag', 'Berserkergang', 'Rote Stunde']
  },
  /* Blut: Rausch (eigene) */
  a: {
    f: ['Heißes Blut', 'Feuertaufe', 'Kampfesglut', 'Brennende Herzen'],
    i: ['Kaltblut', 'Eiserner Wille', 'Stille Wut', 'Kalte Rache'],
    b: ['Schlachtruf', 'Kriegshorn', 'Kriegsgeschrei', 'Sturmangriff'],
    r: ['Standhaft', 'Eisenblut', 'Steinherz', 'Blut der Berge'],
    d: ['Nachtblut', 'Wolfsblut', 'Mondsucht', 'Tier im Blut'],
    l: [null, 'Heiliger Zorn', 'Glaubenseifer', 'Zorn der Gerechten'],
    z: [null, 'Kampfesrausch', 'Donnerherz', 'Sturm im Blut'],
    y: [null, null, 'Lebenssaft', 'Heiliges Blut'],
    x: [null, 'Todesmut', 'Todesverachtung', 'Letztes Gefecht'],
    g: [null, 'Ruf der Väter', 'Ahnenzorn', 'Kriegsgeister'],
    t: [null, 'Blutgier', 'Tiefer Hass', 'Bodenlose Wut'],
    v: [null, 'Kalte Wut', 'Leerer Blick', 'Taub vor Zorn'],
    c: [null, 'Kampfeseile', 'Sturmlauf der Klingen', 'Blutige Stunde']
  }
};

/* Name zu Kern, Beistein, Größe (2–5) oder null */
const mgSpruchN = (kern, bei, gr) => (MSPRUCH[kern] && MSPRUCH[kern][bei] && MSPRUCH[kern][bei][Math.min(5, gr) - 2]) || null;
