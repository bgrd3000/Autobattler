/* Autobattler · Karten der 20 neuen besonderen Orte (Florens, 2.12., 19:50: „Die besonderen Karten kommen zu oft, dafür
   könnte es dann noch mehr geben. Es sollen wirklich Entdeckungen sein.“ Entschieden: 8 %, 20 neue Orte).
   Jeder Ort hat ein eigenes Schlachtfeld in seiner Landschaft; der Ort selbst liegt genau in der Mitte (40|50) und wird
   von 33-sites2.js gemalt, die Stimmung von 41-site-mood2.js. Die Karten sind punktsymmetrisch (fair, mir/mirM aus
   20-world.js) und kommen nie in die normale Kartenwahl (Feld site). Wie bei den ersten fünf Orten gibt es jede Karte
   auch als große Fassung (big: 1) für das letzte Drittel des Feldzugs.
   Neuer Ort: Karte hier (site = Schlüssel in HSITE), Ort in SITE2 (33-sites2.js), Stimmung in MOOD2 (41-site-mood2.js). */
const MAPS2 = [
  /* ── Blütenland ── */
  {
    n: 'Quelle der Jugend',
    site: 'quelle',
    bio: 'bluete',
    d: 'Blühende Wiesen um eine klare Quelle, gefasst in alten Marmor. Wer aus ihr trinkt, heißt es, altert nie.',
    lakes: mir([16, 40, 4, 3, 1.4]),
    forest: mir([4, 30, 5, 1.6, 60], [60, 22, 4]),
    hills: mir([66, 40, 6, 0.3, 1.6, 20])
  },
  {
    n: 'Der Feenring',
    site: 'feen',
    bio: 'bluete',
    d: 'Ein Kreis aus Pilzen und Glockenblumen auf einer Lichtung. Nachts tanzen hier Lichter – und manchmal bleibt etwas zurück.',
    forest: mir([10, 44, 7, 1.4, 80], [56, 24, 5], [30, 30, 3]),
    hills: mir([70, 60, 6, 0.3, 1.4, 0])
  },
  /* ── Grünland ── */
  {
    n: 'Der Königsstein',
    site: 'koenig',
    d: 'Auf diesem Hügel wurden die alten Könige gekrönt. Der Stein trägt noch den Abdruck ihrer Füße – und ihren Mantel.',
    hills: [[40, 50, 7, 0.7, 1.3, 0], ...mir([14, 34, 6, 0.3, 1.6, 40])],
    marks: mirM(['statue', 26, 40, 3]),
    hedges: [[8, 40, 26, 40], [72, 60, 54, 60]],
    fields: mir([62, 30, 12, 7])
  },
  {
    n: 'Die verlassene Kaserne',
    site: 'kaserne',
    d: 'Ein Grenzfort, dessen Besatzung nie abgezogen wurde. Im Keller wartet ein ganzes Regiment – vergessen, aber nicht vergangen.',
    ruins: [[40, 50, 7], ...mir([20, 36, 4])],
    rubble: mir([30, 44, 2.4], [54, 40, 2]),
    forest: mir([4, 60, 6, 1.6, 90], [70, 20, 5]),
    marks: mirM(['turm', 22, 50, 3])
  },
  {
    n: 'Feld der tausend Klingen',
    site: 'klingen',
    d: 'Hier fielen zwei Heere an einem Tag. Ihre Waffen stecken noch im Boden, und die besten davon sind kaum verrostet.',
    rubble: mir([28, 46, 2.2], [52, 44, 2.2], [34, 36, 1.8], [20, 52, 2]),
    hills: mir([10, 30, 8, 0.4, 1.8, 30]),
    marks: mirM(['friedhof', 64, 40, 4, 90])
  },
  /* ── Herbstland ── */
  {
    n: 'Die Hütte der Kräuterhexe',
    site: 'hexe',
    bio: 'herbst',
    d: 'Mitten im Herbstwald steht eine schiefe Hütte, aus deren Kessel es seit hundert Jahren dampft. Die Hexe ist fort. Ihre Vorräte nicht.',
    forest: mir([6, 40, 9, 2, 80], [26, 30, 5], [58, 16, 7, 1.6, 10], [70, 46, 4]),
    swamp: mir([28, 44, 2.6])
  },
  {
    n: 'Halle der Wilden Jagd',
    site: 'jagd',
    bio: 'herbst',
    d: 'Ein Jagdhaus aus schwarzen Stämmen, an den Wänden Geweihe von Tieren, die es nicht mehr gibt. Auf dem Ehrenplatz liegt das Horn der Jagd.',
    forest: mir([2, 34, 8, 2.4, 90], [62, 26, 6], [20, 22, 5], [34, 40, 3]),
    hills: mir([68, 50, 6, 0.4, 1.4, 0])
  },
  {
    n: 'Das Kloster der Schreiber',
    site: 'kloster',
    bio: 'herbst',
    d: 'Die Mönche sind geflohen, die Bibliothek ist geblieben. In einem Pult liegt eine Karte, die zu einem Drachenhort führt.',
    hills: [[40, 50, 6, 0.5, 1.4, 0], ...mir([64, 30, 6, 0.3, 1.8, -20])],
    fields: mir([16, 34, 12, 8]),
    marks: mirM(['schrein', 22, 54, 3]),
    forest: mir([70, 14, 5])
  },
  /* ── Heide und Moor ── */
  {
    n: 'Die Moorlaterne',
    site: 'laterne',
    bio: 'heide',
    d: 'Mitten im Moor brennt eine Laterne, die niemand angezündet hat. Wer sie trägt, findet jeden Weg – und wird nicht gesehen.',
    swamp: mir([20, 44, 5], [58, 40, 4], [10, 62, 4], [34, 32, 3]),
    forest: mir([70, 22, 4, 1.4, 30])
  },
  {
    n: 'Der Galgenhügel',
    site: 'galgen',
    bio: 'heide',
    d: 'Auf dem kahlen Hügel steht der alte Galgen. Das Beil des Henkers lehnt daran – niemand wagt, es zu berühren.',
    hills: [[40, 50, 8, 0.8, 1.2, 0]],
    marks: mirM(['obelisk', 20, 36, 2.5]),
    swamp: mir([66, 34, 4]),
    forest: mir([4, 46, 5, 1.6, 70])
  },
  /* ── Winterland ── */
  {
    n: 'Der Eisthron',
    site: 'eisthron',
    bio: 'winter',
    d: 'Auf einem gefrorenen See steht ein Thron aus blauem Eis. Die Krone darauf ist kalt genug, um Stahl zu sprengen.',
    lakes: mir([18, 38, 6, 4, 1.6], [60, 30, 4, 3, 1.4]),
    hills: mir([6, 60, 8, 0.6, 1.4, 0]),
    forest: mir([70, 50, 4])
  },
  {
    n: 'Der Mammutfriedhof',
    site: 'mammut',
    bio: 'winter',
    d: 'Hier sind die letzten Mammuts gestorben. Ihre Stoßzähne ragen aus dem Schnee wie Rippen eines Riesen.',
    hills: mir([20, 40, 7, 0.4, 1.6, 30], [64, 44, 6, 0.3, 1.4, 0]),
    rubble: mir([32, 40, 2], [48, 38, 1.8]),
    forest: mir([4, 26, 6, 1.4, 80])
  },
  {
    n: 'Die gefrorene Armee',
    site: 'eisheer',
    bio: 'winter',
    d: 'Ein ganzes Regiment, erstarrt im Eis mitten im Angriff. Man sagt, wer die Schlacht hier gewinnt, taut es auf – und es folgt ihm.',
    lakes: [[40, 50, 9, 5, 2], ...mir([12, 36, 4, 3, 1.4])],
    forest: mir([62, 20, 6, 1.6, 0], [74, 44, 4])
  },
  /* ── Steppe ── */
  {
    n: 'Der Kurgan des Khans',
    site: 'kurgan',
    bio: 'steppe',
    d: 'Ein Grabhügel in der weiten Steppe, umringt von Pferdeschädeln auf Pfählen. Im Hügel liegt der Khan – und sein Bogen.',
    hills: [[40, 50, 7, 0.9, 1.1, 0], ...mir([12, 28, 6, 0.3, 2, 40])],
    marks: mirM(['steinkreis', 62, 36, 3])
  },
  {
    n: 'Die Tränke der Wildpferde',
    site: 'pferde',
    bio: 'steppe',
    d: 'An einem Wasserloch in der Steppe sammelt sich jeden Abend eine Herde wilder Pferde. Wer hier siegt, kann sie zähmen.',
    lakes: mir([28, 42, 3, 2.4, 1.2]),
    hills: mir([66, 28, 7, 0.3, 2, 20], [8, 60, 6, 0.3, 1.6, 0])
  },
  /* ── Wüste ── */
  {
    n: 'Der versunkene Tempel',
    site: 'tempel',
    bio: 'wueste',
    d: 'Nur das Dach ragt noch aus dem Sand. Darunter schläft ein goldener Skarabäus, der Tote zurückruft.',
    marks: [['pyramide', 40, 50, 6, 0], ...mirM(['obelisk', 24, 38, 2.5])],
    rubble: mir([58, 34, 2.4], [12, 46, 2]),
    hills: mir([68, 54, 8, 0.4, 1.8, 0])
  },
  {
    n: 'Das Grab der Sandkönigin',
    site: 'koenigin',
    bio: 'wueste',
    d: 'In einer Oase liegt das Grab einer Königin, die die Zeit anhalten konnte. Ihr Stundenglas rinnt noch immer.',
    lakes: mir([22, 36, 3.6, 2.6, 1.4]),
    forest: mir([28, 30, 2.6], [16, 42, 2.4]),
    hills: mir([66, 50, 7, 0.4, 1.8, 10])
  },
  {
    n: 'Das Glasmeer',
    site: 'glas',
    bio: 'wueste',
    d: 'Ein Blitzschlag schmolz hier die Dünen zu Glas. In den Splittern stecken Steine, die man sonst nirgends findet.',
    rubble: mir([26, 42, 2.6], [54, 44, 2.2], [40, 34, 2]),
    hills: mir([10, 30, 8, 0.5, 2, 20], [70, 56, 6, 0.4, 1.4, 0])
  },
  /* ── Aschenland ── */
  {
    n: 'Die Schmiede des Feuerriesen',
    site: 'schmiede',
    bio: 'asche',
    d: 'Ein Amboss so groß wie ein Haus, daneben eine Esse, die nie erkaltet. Wer hier siegt, darf seine Waffen in ihr härten.',
    lava: mir([24, 40, 2.4], [56, 36, 2]),
    ash: mir([14, 54, 6], [60, 26, 5]),
    rubble: mir([32, 34, 2])
  },
  {
    n: 'Der Obsidianaltar',
    site: 'obsidian',
    bio: 'asche',
    d: 'Ein Altar aus schwarzem Glas auf erkalteter Lava. Darauf liegt eine Klinge, die jede Rüstung durchschneidet.',
    ash: [[40, 50, 12], ...mir([16, 30, 6])],
    lava: mir([28, 36, 1.8], [64, 56, 2.2]),
    hills: mir([8, 60, 6, 0.5, 1.4, 0])
  }
];
/* normale Fassung und große Fassung (gleiches Raster, weiter gespreizt – wie bei den ersten fünf Orten); beide wie alle
   Karten auf Schritte umrechnen (mapScale, 20-world.js) */
MAPS2.map(M => [M, { ...JSON.parse(JSON.stringify(M)), big: 1 }])
  .flat()
  .forEach(M => MAPS.push(mapScale(M) || M));
