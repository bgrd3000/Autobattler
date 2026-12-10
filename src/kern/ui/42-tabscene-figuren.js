/* Autobattler · Feine Figuren im Bildstreifen (Florens, 10.12.: „Den Vordergrund der Grafiken oben, auch detailreicher,
   also Figuren etc. Gerne auch in zwei oder drei Schichten.“)
   Im Feinraster (hoher PC-Streifen, 47-burg.js L.k ≥ 2) zeichnet tsManFolk die Figuren nicht mehr aus groben Blöcken,
   sondern auf halbe Einheiten genau: dunkler Umriss, Gesicht mit Auge, Licht links und Schatten rechts an Kleidung und
   Helm, Gürtel, Stiefel, Hände – je Gestalt (man, dwarf, orc, elf, tree, rat, lizard) eigene Teile.
   Ohne Feinraster (Handy, Saal) bleibt die alte Figur. Größe und Fußpunkt bleiben gleich (3 × 10 Einheiten).

   Schichten: tsFigurFern zeichnet eine Figur halb so groß und in die Ferne getönt (hintere Schicht, steht etwas höher);
   die vordere Schicht (Gras, Steine, Schilf … vor allem anderen) kommt aus den Kulissen (kulVorn, 42-kulissen.js).

   Welche Gestalt: F.gestalt (Teil bildstreifen des Volkes, z. B. hochelf, dunkelelf), sonst F.fig.
   Neue Gestalt: Eintrag in TS_GESTALT – Funktion (F, f, hat) → Teile [x, y, w, h, Farbe] in feinen Pixeln,
   x ab dem linken Fußpunkt, y nach oben negativ (Fuß = 0). Farben: Zeichen aus TS_FARBE oder eine Farbe.
   Teile mit Farbe 'u' bekommen keinen Umriss (Gesichtszüge, Glanzlichter).
   Lädt nach 42-tabscene-volk.js (tsManFolk, TS_FOLK, tsMap). */
/* Farbe mischen: a = Anteil von c2 (0..1) */
function tsMisch(c1, c2, a) {
  const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  if (!/^#[0-9a-f]{6}$/i.test(c1) || !/^#[0-9a-f]{6}$/i.test(c2)) return c1;
  const A = p(c1),
    B = p(c2);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * a).toString(16).padStart(2, '0')).join('');
}
const TS_UMRISS = '#14100e';
/* Farben einer Figur: Kleidung c, Helm h, Haut s – je mit Licht (groß) und Schatten (Zusatz 2) */
function tsFarben(F, c, hat) {
  const m = (typeof tsMap === 'function' && typeof S !== 'undefined' && S && S.fac && tsMap(S.fac)) || {},
    cc = m[c] || c,
    hh = (hat && (m[hat] || hat)) || null,
    sk = F.skin || '#d9a67a';
  return {
    c: cc,
    C: tsMisch(cc, '#000000', 0.35),
    L: tsMisch(cc, '#ffffff', 0.2),
    h: hh,
    H: hh && tsMisch(hh, '#ffffff', 0.35),
    h2: hh && tsMisch(hh, '#000000', 0.35),
    s: sk,
    S: tsMisch(sk, '#000000', 0.25),
    a: F.hair || F.beard || '#3a2a1c',
    A: tsMisch(F.hair || F.beard || '#3a2a1c', '#000000', 0.3),
    b: '#3a2a1c', /* Gürtel, Stiefel */
    g: '#c9a24a', /* Schnalle */
    e: '#1a1210', /* Auge */
    w: '#e8e2d0', /* Hauer, Zähne */
    y: F.eye || '#ffe08a',
    r: F.horn || '#c8b890',
    /* Elfen: Metall (Helm, Panzer), Umhang, Helmbusch */
    m: F.metal || '#c8ccd6',
    M: tsMisch(F.metal || '#c8ccd6', '#ffffff', 0.45),
    n: tsMisch(F.metal || '#c8ccd6', '#000000', 0.35),
    k: F.cloak || '#2a3f7d',
    K: tsMisch(F.cloak || '#2a3f7d', '#000000', 0.35),
    p: F.plume || '#e8e8f0',
    o: '#d9a441' /* Goldbesatz */
  };
}
/* Beine im Schritt f: zwei Beine, Stiefel unten */
const tsBeine = (x0, x1, n, f) => [
  [x0, -n, 2, f ? n - 1 : n, 'C'],
  [x1, -n, 2, f ? n : n - 1, 'C'],
  [x0, -1 - (f ? 1 : 0), 2, 1, 'b'],
  [x1, -1, 2, 1, 'b']
];
/* Kopfbedeckung: Helm mit Glanz und Nasenschutz oder Haar */
const tsKopf = (x, y, w, hat) =>
  hat
    ? [
        [x - 1, y - 1, w + 2, 3, 'h'],
        [x, y - 2, w, 1, 'h'],
        [x, y - 1, 2, 1, 'u:H'],
        [x + w - 1, y + 1, 1, 1, 'u:h2'],
        [x + w - 2, y + 2, 1, 2, 'h']
      ]
    : [
        [x, y - 1, w, 2, 'a'],
        [x - 1, y, 1, 3, 'a'],
        [x, y - 1, 2, 1, 'u:A']
      ];
/* Elfen im Feinraster (Florens, 10.12., 20:21: „im lager der elfen sehen die elfen nicht aus wie elfen. gerne
   warhammer stil übernehmen. hohe helme, roben“): schlank und groß, Robe bis zum Boden, die im Schritt schwingt,
   Panzer über der Brust, Umhang hinten, schmales Gesicht mit spitzem Ohr. Mit Helm: hoch und spitz. */
const tsElfRobe = (f, borte) => [
  [-2, -13, 2, 12, 'k'], /* Umhang hinten */
  [-2, -13, 1, 12, 'u:K'],
  [1, -13, 4, 9, 'c'],
  [0, -5, 6, 3, 'c'],
  [-1 + (f ? 1 : 0), -2, 7, 2, 'c'], /* Saum schwingt im Schritt */
  [1, -13, 1, 11, 'u:L'],
  [5, -6, 1, 4, 'u:C'],
  [0, -1, 7, 1, 'u:C'],
  [2, -5, 2, 4, 'u:' + borte] /* Borte vorn: Gold oder die Farbe des Busches */
];
const tsElfKopf = (hat, hoch) => [
  [2, -20, 3, 6, 's'],
  [4, -20, 1, 6, 'u:S'],
  [4, -18, 1, 1, 'u:e'],
  [1, -18, 1, 1, 's'], /* spitzes Ohr nach hinten oben */
  [0, -19, 1, 1, 's'],
  ...(hat
    ? hoch
      ? [
          /* Hochelf: hoher Helm mit Wangenklappen, steilem Kamm, Goldreif und Busch */
          [1, -22, 5, 3, 'm'],
          [2, -24, 3, 2, 'm'],
          [3, -28, 1, 4, 'm'],
          [2, -22, 1, 2, 'u:M'],
          [3, -27, 1, 3, 'u:M'],
          [1, -20, 1, 3, 'm'],
          [1, -20, 5, 1, 'u:o'],
          [0, -26, 2, 1, 'p'],
          [-1, -25, 2, 1, 'p'],
          [-2, -24, 2, 2, 'p']
        ]
      : [
          /* Dunkelelf: Klingenhelm mit zwei Flossen nach hinten und Gesichtsschutz */
          [1, -22, 5, 3, 'm'],
          [2, -23, 3, 1, 'm'],
          [3, -25, 1, 2, 'm'],
          [0, -24, 1, 3, 'm'],
          [-1, -25, 1, 2, 'm'],
          [4, -20, 2, 2, 'm'],
          [2, -22, 1, 1, 'u:M'],
          [3, -21, 2, 1, 'u:p']
        ]
    : hoch
      ? [
          /* langes helles Haar mit Goldreif */
          [1, -21, 4, 2, 'a'],
          [0, -20, 2, 7, 'a'],
          [1, -21, 4, 1, 'u:o'],
          [0, -15, 1, 2, 'u:A']
        ]
      : [
          /* Kapuze, spitz nach hinten, das Gesicht im Schatten */
          [1, -21, 5, 3, 'k'],
          [0, -20, 2, 7, 'k'],
          [-1, -22, 3, 2, 'k'],
          [-2, -23, 2, 1, 'k'],
          [4, -19, 1, 2, 'u:S'],
          [1, -21, 4, 1, 'u:K']
        ])
];
const TS_GESTALT = {
  hochelf: (F, f, hat) => [
    ...tsElfRobe(f, 'o'),
    [1, -14, 4, 5, 'm'], /* Brustpanzer */
    [1, -14, 1, 4, 'u:M'],
    [4, -13, 1, 4, 'u:n'],
    [0, -14, 6, 2, 'm'], /* Schulterstücke */
    [0, -14, 6, 1, 'u:M'],
    [1, -9, 4, 1, 'u:o'],
    [-1, -13, 1, 5, 'c'],
    [6, -13, 1, 5, 'C'],
    [6, -8, 1, 1, 's'],
    ...tsElfKopf(hat, true)
  ],
  dunkelelf: (F, f, hat) => [
    ...tsElfRobe(f, 'p'),
    [1, -14, 4, 5, 'm'],
    [4, -13, 1, 4, 'u:n'],
    [0, -14, 6, 2, 'm'],
    [-1, -15, 1, 2, 'm'], /* Dornen an den Schultern */
    [6, -15, 1, 2, 'm'],
    [1, -14, 1, 1, 'u:M'],
    [2, -11, 2, 1, 'u:p'],
    [-1, -13, 1, 5, 'c'],
    [6, -13, 1, 5, 'C'],
    [6, -8, 1, 1, 's'],
    ...tsElfKopf(hat, false)
  ],
  man: (F, f, hat) => [
    ...tsBeine(0, 4, 5, f),
    [0, -12, 6, 7, 'c'],
    [0, -12, 1, 7, 'u:L'],
    [5, -12, 1, 7, 'u:C'],
    [0, -6, 6, 1, 'b'],
    [2, -6, 1, 1, 'u:g'],
    [-1, -11, 1, 5, 'c'],
    [6, -11, 1, 5, 'C'],
    [-1, -6, 1, 1, 's'],
    [6, -6, 1, 1, 'S'],
    [1, -18, 4, 6, 's'],
    [4, -18, 1, 6, 'u:S'],
    [3, -16, 1, 1, 'u:e'],
    ...tsKopf(1, -18, 4, hat)
  ],
  dwarf: (F, f, hat) => [
    ...tsBeine(0, 4, 3, f),
    [-1, -10, 8, 7, 'c'],
    [-1, -10, 1, 7, 'u:L'],
    [6, -10, 1, 7, 'u:C'],
    [-1, -4, 8, 1, 'b'],
    [-2, -9, 1, 5, 'c'],
    [7, -9, 1, 5, 'C'],
    [0, -15, 6, 5, 's'],
    [4, -13, 1, 1, 'u:e'],
    /* Bart über der Brust, geflochten */
    [0, -12, 6, 6, 'a'],
    [1, -6, 4, 2, 'a'],
    [2, -4, 2, 1, 'a'],
    [1, -11, 1, 4, 'u:A'],
    [3, -10, 1, 1, 'u:g'],
    ...tsKopf(0, -15, 6, hat)
  ],
  orc: (F, f, hat) => [
    ...tsBeine(0, 4, 4, f),
    [-1, -13, 8, 4, 'c'],
    [0, -9, 6, 5, 'c'],
    [-1, -13, 1, 4, 'u:L'],
    [6, -13, 1, 4, 'u:C'],
    [0, -5, 6, 1, 'b'],
    [-2, -12, 1, 6, 's'],
    [7, -12, 1, 6, 'S'],
    [0, -19, 6, 6, 's'],
    [5, -19, 1, 6, 'u:S'],
    [3, -17, 2, 1, 'u:e'],
    [0, -15, 6, 2, 'S'],
    [1, -15, 1, 1, 'u:w'], /* Hauer */
    [4, -15, 1, 1, 'u:w'],
    ...(hat ? tsKopf(0, -19, 6, hat) : [[0, -20, 6, 1, 'S']])
  ],
  elf: (F, f, hat) => [
    ...tsBeine(1, 4, 6, f),
    [1, -14, 4, 8, 'c'],
    [1, -14, 1, 8, 'u:L'],
    [4, -14, 1, 8, 'u:C'],
    [0, -7, 6, 2, 'c'], /* Rocksaum */
    [1, -8, 4, 1, 'b'],
    [0, -13, 1, 5, 'c'],
    [5, -13, 1, 5, 'C'],
    [1, -20, 4, 6, 's'],
    [4, -20, 1, 6, 'u:S'],
    [3, -18, 1, 1, 'u:e'],
    [5, -19, 1, 1, 's'], /* spitzes Ohr */
    ...(hat
      ? [[0, -21, 6, 3, 'h'], [1, -22, 3, 1, 'h'], [1, -21, 2, 1, 'u:H'], [2, -24, 1, 2, 'h']]
      : [[1, -21, 4, 2, 'a'], [0, -21, 1, 9, 'a'], [1, -21, 2, 1, 'u:A']])
  ],
  tree: (F, f, hat) => [
    ...tsBeine(0, 4, 5, f),
    [0, -12, 6, 7, 'c'],
    [0, -12, 1, 7, 'u:L'],
    [5, -12, 1, 7, 'u:C'],
    [-1, -11, 1, 6, 's'],
    [6, -11, 1, 6, 'S'],
    [1, -18, 4, 6, 's'],
    [1, -16, 1, 3, 'u:S'], /* Rinde */
    [3, -16, 1, 1, 'u:y'],
    /* Geweih aus Ästen */
    [0, -21, 1, 3, 'r'],
    [-1, -22, 1, 1, 'r'],
    [5, -21, 1, 3, 'r'],
    [6, -22, 1, 1, 'r'],
    [1, -19, 1, 1, 'r'],
    [4, -19, 1, 1, 'r']
  ],
  /* Moorbrut als Ratte (Florens, 10.12.: „im bildstreifen sehen die moorbrut mehr aus wie frösche, als wie ratten“):
     gebückt, Kopf vorgestreckt mit spitzer Schnauze und rosa Nase, große runde Ohren, langer nackter Schwanz,
     Lumpen mit ausgefranstem Saum, Kapuze (mit Helm: Kapuze in Helmfarbe, die Ohren stoßen hindurch) */
  rat: (F, f, hat) => [
    [-1, -6, 1, 1, '#c89088'], /* Schwanz */
    [-2, -5, 1, 1, '#c89088'],
    [-3, -4, 1, 1, '#c89088'],
    [-5, -3, 2, 1, '#c89088'],
    [-7, -2, 2, 1, '#c89088'],
    [-8, -1, 1, 1, '#c89088'],
    ...tsBeine(1, 4, 3, f),
    [0, -11, 6, 8, 'c'],
    [-1, -12, 5, 3, 'c'], /* Buckel */
    [0, -11, 1, 7, 'u:L'],
    [0, -4, 1, 1, 'u:C'], /* ausgefranster Saum */
    [2, -3, 1, 1, 'C'],
    [5, -4, 1, 1, 'u:C'],
    [0, -7, 6, 1, 'u:b'], /* Strick als Gürtel */
    [5, -9, 3, 1, 's'], /* Arm mit Klaue */
    [8, -9, 1, 1, 'u:w'],
    [3, -15, 4, 4, 's'], /* Kopf vorgestreckt */
    [7, -14, 3, 2, 's'], /* Schnauze */
    [7, -13, 3, 1, 'u:S'],
    [10, -14, 1, 1, '#e8a0a8'], /* Nase */
    [8, -12, 1, 1, 'u:w'], /* Nagezahn */
    [6, -15, 1, 1, 'u:y'],
    [2, -18, 3, 3, 's'], /* großes Ohr */
    [3, -17, 1, 2, 'u:#d8a0a8'],
    ...(hat ? [[1, -16, 4, 3, 'h'], [0, -14, 2, 4, 'h'], [1, -16, 2, 1, 'u:H']] : [[1, -16, 3, 3, 'K'], [0, -14, 2, 4, 'K']])
  ],
  lizard: (F, f, hat) => [
    [-4, -4, 4, 1, 's'], /* Schwanz */
    [-5, -3, 2, 1, 's'],
    ...tsBeine(0, 4, 5, f),
    [0, -12, 6, 7, 'c'],
    [0, -12, 1, 7, 'u:L'],
    [5, -12, 1, 7, 'u:C'],
    [0, -6, 6, 1, 'b'],
    [-1, -11, 1, 5, 's'],
    [6, -11, 1, 5, 'S'],
    [1, -18, 4, 6, 's'],
    [5, -16, 3, 3, 's'], /* Schnauze */
    [5, -14, 3, 1, 'u:S'],
    [3, -17, 1, 1, 'u:y'],
    ...(hat ? [[0, -19, 6, 2, 'h'], [0, -19, 2, 1, 'u:H'], [2, -21, 2, 2, 'h']] : [[1, -19, 1, 1, 'S'], [3, -20, 1, 2, 'S'], [5, -19, 1, 1, 'S']])
  ]
};
/* Teile zeichnen: erst der Umriss (jedes Teil um einen Pixel größer), dann die Füllung. X0, Y0 = Fußpunkt in Pixeln,
   p = Pixel je feinem Pixel, tint = Farbe, in die getönt wird (Ferne), ta = Anteil */
function tsTeile(g, teile, P, X0, Y0, p, tint, ta) {
  const farbe = k => {
    const c = P[k] || k;
    return tint ? tsMisch(c, tint, ta) : c;
  };
  g.fillStyle = tint ? tsMisch(TS_UMRISS, tint, ta * 0.6) : TS_UMRISS;
  /* auf ganze Pixel: auch die halb so großen Figuren der Ferne bleiben scharf */
  const R = (x, y, w, h) => {
    const x0 = Math.round(X0 + x * p),
      y0 = Math.round(Y0 + y * p);
    g.fillRect(x0, y0, Math.max(1, Math.round(X0 + (x + w) * p) - x0), Math.max(1, Math.round(Y0 + (y + h) * p) - y0));
  };
  for (const [x, y, w, h, k] of teile) if (k.slice(0, 2) !== 'u:') R(x - 1, y - 1, w + 2, h + 2);
  for (const [x, y, w, h, k] of teile) {
    const c = farbe(k.slice(0, 2) === 'u:' ? k.slice(2) : k);
    if (!c) continue;
    g.fillStyle = c;
    R(x, y, w, h);
  }
}
/* feine Figur; (x, y) = Fußpunkt links in Einheiten der Ebene, k = Pixel je Einheit */
function tsFigurFein(g, F, x, y, c, f, hat, k) {
  const G = TS_GESTALT[F.gestalt] || TS_GESTALT[F.fig] || TS_GESTALT.man;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  tsTeile(g, G(F, f, hat), tsFarben(F, c, hat), Math.round(x * k), Math.round(y * k), k / 2);
  g.restore();
}
/* hintere Schicht: Figur halb so groß, in die Farbe der Ferne getönt; steht hy Einheiten über dem Boden */
function tsFigurFern(g, F, x, y, c, f, hat, tint) {
  const k = (g.getTransform && g.getTransform().a) || 1;
  if (k < 2) return;
  const G = TS_GESTALT[F.gestalt] || TS_GESTALT[F.fig] || TS_GESTALT.man;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  tsTeile(g, G(F, f, hat), tsFarben(F, c, hat), Math.round(x * k), Math.round(y * k), k / 4, tint || '#202434', 0.45);
  g.restore();
}
if (typeof tsManFolk === 'function' && typeof huelle === 'function')
  tsManFolk = huelle('tsManFolk', tsManFolk, function (weiter, g, px, F, x, y, c, f, hat) {
    const k = (g && g.getTransform && g.getTransform().a) || 1;
    if (k < 2) return weiter(g, px, F, x, y, c, f, hat);
    tsFigurFein(g, F, x, y, c, f, hat, k);
  });

/* ── Lager im Feinraster: Zelte mit Spannseilen und Heringen, Schatten am Boden; Feuer mit Steinring ── */
if (typeof tsTent === 'function' && typeof huelle === 'function')
  tsTent = huelle('tsTent', tsTent, function (weiter, g, F, x, gy, s, t) {
    if (typeof tsFein !== 'function' || !tsFein(g)) return weiter(g, F, x, gy, s, t);
    const w = s ? 8 : 6;
    bfein(g, x - w - 1, gy - 0.5, w * 2 + 2, 0.5, '#00000050'); /* Schatten */
    weiter(g, F, x, gy, s, t);
    const [a, b, d] = F.tc;
    if (['hut', 'root', 'reed'].includes(F.tent)) {
      bfein(g, x - w, gy - 6, 0.5, 6, tsMisch(a, '#ffffff', 0.25));
      return;
    }
    /* Spannseile von der Schulter des Zeltes zu Heringen im Boden */
    const top = F.tent === 'pav' ? gy - 7 : gy - Math.round(w * 0.6);
    for (const sg of [-1, 1])
      for (let i = 0; i < 8; i++) bfein(g, x + sg * (w - 1 + i * 0.5), top + i * ((gy - top) / 8), 0.5, 0.5, '#8a7a5a');
    bfein(g, x - w - 3, gy - 1, 0.5, 1, '#6b5433');
    bfein(g, x + w + 2.5, gy - 1, 0.5, 1, '#6b5433');
    /* Licht links, Schatten rechts, warmer Schein im Eingang */
    bfein(g, x - w + 0.5, gy - 3, 0.5, 2.5, tsMisch(a, '#ffffff', 0.25));
    bfein(g, x + w - 1, gy - 4, 0.5, 4, tsMisch(a, '#000000', 0.35));
    bfein(g, x - 0.5, gy - 2, 1, 1, tsMisch(d, '#e8742c', 0.35));
  });
/* Steinring und gekreuzte Scheite unter einem Lagerfeuer (fx = Mitte, gy = Boden) */
function tsFeuerFein(g, fx, gy, t) {
  if (typeof tsFein !== 'function' || !tsFein(g)) return;
  for (let i = -4; i <= 4; i += 1.5) bfein(g, fx + i - 0.5, gy - 1 + (Math.abs(i) > 3 ? 0.5 : 0), 1, 1, i % 3 ? '#4a4640' : '#5c5852');
  for (let i = 0; i < 6; i++) {
    bfein(g, fx - 3 + i, gy - 1 - i * 0.25, 0.5, 0.5, '#4a2a16');
    bfein(g, fx + 3 - i, gy - 1 - i * 0.25, 0.5, 0.5, '#3a2010');
  }
  for (let i = 0; i < 4; i++) {
    const p = (t * 0.9 + i / 4) % 1;
    g.globalAlpha = 1 - p;
    bfein(g, fx - 1 + Math.sin(p * 7 + i) * 2, gy - 4 - p * 9, 0.5, 0.5, p < 0.5 ? '#ffe08a' : '#ff9a3c');
    g.globalAlpha = 1;
  }
}

/* ── Marschierende Rotte aus Sprites in Seitenansicht (Florens, 10.12.: „beim lager der hochelfen marschieren hinten
   hochelfen entlang. pikeniermodelle in seitenansicht nutzen“) ──
   Ein Volk meldet seine Rotte mit regRotte(volk, { einheit, b, h, fx, fy, n, src }) an (erzeugt von
   tools/sprites/seite.py, z. B. inhalt/voelker/he/he-rotte.js). Gezeichnet wird nur im Feinraster: eine Reihe zieht
   langsam von links nach rechts über die hintere Linie, Bild für Bild im Gehen, leicht in die Nacht getönt.
   Ohne Rotte bleiben die kleinen gemalten Gestalten (tsFigurFern). */
const TS_ROTTE = {};
function regRotte(volk, d) {
  TS_ROTTE[volk] = d;
}
/* Bild laden und einmal getönt ablegen (tint = Farbe, a = Anteil) */
function tsRotteBild(d, tint, a) {
  const key = tint + a;
  if (d.fertig && d.fertig.key === key) return d.fertig.c;
  if (typeof Image === 'undefined' || typeof document === 'undefined' || !document.createElement) return null;
  if (!d.img) {
    d.img = new Image();
    d.img.src = d.src;
  }
  if (!d.img.complete || !d.img.naturalWidth) return null;
  const c = document.createElement('canvas');
  c.width = d.img.naturalWidth;
  c.height = d.img.naturalHeight;
  const g = c.getContext && c.getContext('2d');
  if (!g) return null;
  g.drawImage(d.img, 0, 0);
  if (tint) {
    g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = a;
    g.fillStyle = tint;
    g.fillRect(0, 0, c.width, c.height);
  }
  d.fertig = { key, c };
  return c;
}
/* Rotte zeichnen: y = Bodenlinie der hinteren Reihe (Einheiten), n Mann; true = gezeichnet */
function tsRotte(g, volk, W, y, t, n, tint) {
  const d = TS_ROTTE[volk],
    k = (g && g.getTransform && g.getTransform().a) || 1;
  if (!d || k < 2) return false;
  const bild = tsRotteBild(d, tint || '#0c0e1c', 0.3);
  if (!bild) return false;
  const ab = d.b + 3, /* Abstand von Mann zu Mann in Pixeln */
    Wp = W * k,
    span = Wp + ab * n + 40,
    x0 = ((t * 7) % span) - ab * n - 20,
    Y = Math.round(y * k);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < n; i++) {
    const x = Math.round(x0 + i * ab),
      schritt = Math.floor(t * 4 + i * 0.5) % 4,
      b = schritt === 1 ? 1 : schritt === 3 ? 2 : 0;
    if (x < -d.b || x > Wp) continue;
    g.drawImage(bild, b * d.b, 0, d.b, d.h, x - d.fx, Y - d.fy - (schritt % 2 ? 1 : 0), d.b, d.h);
  }
  g.restore();
  return true;
}
