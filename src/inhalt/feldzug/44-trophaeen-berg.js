/* Autobattler · Trophäenberg in der Bestenliste (Florens, 10.12., 20:16: „ich hätte gerne, das jeder eintrag in der
   bestenliste aussieht wie ein Berg an trophäen, je nachdem welche man gesammelt hat. im highfi pixel stil.“)
   Doc: claude/trophaeen.md. Jeder Eintrag mit Trophäen (Feld tr, 33-trophaeen.js) bekommt ein Pixelbild: ein Hügel aus
   Goldmünzen, so groß wie die Summe der Stufen, darauf die Trophäen als kleine Sprites – Pokale, Schilde, Kronen,
   Standarten in der Farbe des besiegten Volkes, Schädel der Fürsten. Metall in Bronze, Silber oder Gold je nach Stufe.
   Das Bild wird einmal je Eintrag gezeichnet (Leinwand → Daten-URL, Zwischenspeicher BERG.cache) und als <img> gezeigt;
   ohne Leinwand (Testlauf) bleibt die Zeichen-Leiste (trLeiste).
   Neues Sprite: Eintrag in BERGSPR (Zeilen gleich lang, Zeichen aus BERGPAL oder m/d/l = Metall der Stufe, c/C = Tuch,
   g/G = Edelstein); welche Trophäe welches Sprite zeigt: BERGWAS (Kürzel → [Sprite, Farbe]). Lädt nach 44-scores.js. */

const BERG = { w: 168, max: 30 /* Sprites je Bild */, kopf: 17 /* Platz über dem Gipfel für die Sprites */, cache: new Map() };
/* Größe des Hügels nach Gewicht (Summe der Stufen); das Bild ist so hoch wie nötig */
const bergMass = gew => ({ hoch: Math.round(6 + 26 * Math.min(1, gew / 70)), halb: Math.round(Math.min(BERG.w / 2 - 3, 22 + gew * 1.25)) });
/* Metall je Stufe: dunkel, mittel, hell */
const BERGMET = {
  1: ['#5a3416', '#a8642c', '#e6a866'],
  2: ['#4a5262', '#9eaabb', '#f0f4fa'],
  3: ['#6e4c0e', '#dba83a', '#fff2a8']
};
const BERGPAL = { o: '#160f0c', w: '#eadfc4', W: '#a8987a', k: '#6a4424', K: '#3c2614', f: '#ffa23a', F: '#fff0a0', e: '#120808', r: '#9a1c1c', R: '#d8484a' };
/* Standarten der Völker */
const BERGVOLK = { ba: '#9a3a22', de: '#4e2c72', zw: '#2f5486', or: '#4c7a2a', he: '#dfe6f2', gr: '#6e7c34', mb: '#2f5e52', sr: '#d99a26' };
const BERGSPR = {
  pokal: ['ooooooooo', 'ollmmmmdo', 'olmmmmmdo', '.olmmmdo.', '.olmmmdo.', '..olmdo..', '...omo...', '...odo...', '..olmdo..', '.olmmmdo.', '.ooooooo.'],
  schild: ['.ooooooo.', 'ollmmmmdo', 'olmmcmmdo', 'olmcccmdo', 'olmmcmmdo', 'olmmcmmdo', '.olmmmdo.', '.olmmmdo.', '..olmdo..', '...odo...', '....o....'],
  helm: ['...ccc...', '..ooooo..', '.ollmmmo.', 'olmmmmmdo', 'olmmmmmdo', 'olooooodo', 'omo.o.odo', 'omo.o.odo', 'odo...odo', 'ooo...ooo'],
  krone: ['o....o....o', 'oo..olo..oo', 'olo.olo.omo', 'olmolmmomdo', 'olgmmGmmgdo', 'ommmmmmmmdo', 'ooooooooooo'],
  schwert: ['..ooo..', '..olo..', '..oko..', '..oko..', 'ooooooo', 'olmmmdo', 'ooolooo', '..olo..', '..olo..', '..olo..', '..omo..', '..omo..', '..odo..'],
  axt: ['.oo..oo..', 'olmo.okoo', 'olmmookmo', 'olmmmkmdo', 'olmmookmo', 'olmo.okoo', '.oo..oko.', '.....oko.', '.....oko.', '.....oko.', '.....oko.', '.....oKo.'],
  banner: ['ok.......', 'okoooooo.', 'okcccccco', 'okcCcCcco', 'okccmccco', 'okcCcCcco', 'okcccccco', 'okcc.ccco', 'okco..co.', 'oko...o..', 'ok.......', 'ok.......', 'oK.......'],
  standarte: ['..ooo...', '..olo...', 'oooooooo', 'okcccco.', 'okcmmcco', 'okcmmcco', 'okcccco.', 'okccccco', 'okcc.cc.', 'okc...c.', 'ok......', 'ok......', 'ok......', 'oK......'],
  schaedel: ['.ooooo.', 'owwwwWo', 'oweweWo', 'owwwwWo', '.oWWWo.', '.owowo.', '..ooo..'],
  pfahl: ['.ooooo.', 'owwwwWo', 'oweweWo', 'owwwwWo', '.oWkWo.', '.owkwo.', '..oko..', '..oko..', '..oko..', '..oko..', '..oKo..'],
  bestie: ['o.........o', 'wo.......ow', 'Wwo.....owW', '.Wwooooowo.', '..owwwwwWo.', '.owewwwewWo', '.owwwwwwwWo', '..owwrwwWo.', '..owowowo..', '...ooooo...'],
  truhe: ['.ooooooooo.', 'okkkkkkkkKo', 'okmmmmmmmKo', 'ooooolooooo', 'okkkkmkkkKo', 'okkkkkkkkKo', 'okmkkkkkmKo', 'ooooooooooo'],
  horn: ['.........oo', '.......oolo', '.....oolmdo', '...oolmmdo.', '.oolmmmdo..', 'olmmwwdo...', 'odwwWWo....', '.ooooo.....'],
  rolle: ['.ooooooo.', 'olmwwwwmo', 'oowwWwwoo', '.owWwwWo.', '.owwWwwo.', '.owWwwWo.', 'oowwwwwoo', 'olmwwwwmo', '.ooooooo.'],
  stein: ['..ooo..', '.oGgGo.', 'oGggggo', 'oggGggo', '.oggdo.', '..ogo..', '...o...'],
  fackel: ['..F..', '.fFf.', 'ofFfo', '.ofo.', 'ommmo', '.oko.', '.oko.', '.oko.', '.oko.', '.oKo.'],
  orden: ['.oc.co.', '.oc.co.', '..occo.', '..ooo..', '.olllo.', 'olmmmdo', 'olmGmdo', 'olmmmdo', '.odddo.', '..ooo..'],
  statue: ['..ooo..', '.olmdo.', '.olmdo.', 'oolmmoo', 'olmmmdo', '.olmdo.', '.olmdo.', '.om.do.', '.om.do.', 'ooooooo', 'oWwwwWo', 'ooooooo'],
  hammer: ['ooooooo', 'olmmmdo', 'olmmmdo', 'ooookoo', '...oko.', '...oko.', '...oko.', '...oko.', '...oKo.'],
  maske: ['.ooooo.', 'ommmmmo', 'oeemeeo', 'ommmmmo', 'omeeemo', '.ommmo.', '..ooo..'],
  muenzen: ['..ooo..', '.olmdo.', 'oolmdoo', 'olmdolm', 'oooooo.']
};
/* Trophäe → Sprite und Tuch-/Steinfarbe */
const BERGWAS = {
  vern: ['banner', '#a01c20'],
  ueber: ['schild', '#7a1c1c'],
  ohne: ['helm', '#d8d0c0'],
  blitz: ['schwert'],
  lager: ['fackel'],
  brk: ['axt'],
  knapp: ['schwert'],
  letzte: ['banner', '#3a3036'],
  kl: ['axt'],
  leichen: ['schaedel'],
  serie: ['pokal'],
  unb: ['schild', '#2c4c86'],
  auf: ['horn'],
  fahrt: ['rolle'],
  gen: ['helm', '#b02020'],
  erz: ['pfahl'],
  fac: ['banner', '#6a5a2a'],
  neu: ['horn'],
  bio: ['rolle'],
  wx: ['stein', '#4a8ad8'],
  orte: ['stein', '#8a4ad8'],
  bezw: ['krone', '#c02030'],
  ehre: ['orden', '#e8d070'],
  furcht: ['maske'],
  ruhm: ['orden', '#a02020'],
  alt: ['helm', '#4a6a3a'],
  helden: ['statue'],
  selten: ['stein', '#30b8a0'],
  guete: ['hammer'],
  schatz: ['truhe'],
  fremd: ['banner', '#2a6a6a'],
  schau: ['banner', '#c8a040'],
  hort: ['truhe'],
  herr: ['krone', '#30307a'],
  beute: ['muenzen']
};
const bergWas = k =>
  BERGWAS[k] || (/^fuerst/.test(k) ? ['bestie'] : /^std/.test(k) ? ['standarte', BERGVOLK[k.slice(3)] || '#777'] : ['muenzen']);
/* kleiner Zufall mit Saat (gleiches Bild für denselben Eintrag) */
const bergZuf = s => {
  let h = 2166136261;
  for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0), (h & 0xffff) / 65536);
};
const bergDunkel = (c, f) => {
  const n = parseInt(c.slice(1), 16),
    k = v => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${k(n >> 16)},${k((n >> 8) & 255)},${k(n & 255)})`;
};
/* Sprite zeichnen: x Mitte, by Fußlinie */
function bergSpr(g, name, x, by, s, farbe) {
  const R = BERGSPR[name];
  if (!R) return;
  const M = BERGMET[s] || BERGMET[1],
    c = farbe || '#8a2020',
    P = { ...BERGPAL, d: M[0], m: M[1], l: M[2], c, C: bergDunkel(c, 0.6), g: c, G: bergDunkel(c, 1.6) },
    x0 = Math.round(x - R[0].length / 2),
    y0 = Math.round(by - R.length);
  R.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const p = P[row[i]];
      if (!p) continue;
      g.fillStyle = p;
      g.fillRect(x0 + i, y0 + j, 1, 1);
    }
  });
}
/* Hügel aus Münzen: Höhe je nach Gewicht (Summe der Stufen), gibt die Oberfläche y(x) zurück */
function bergHuegel(g, gew, z, reich) {
  const W = BERG.w,
    H = g.canvas.height,
    cx = W / 2,
    { hoch, halb } = bergMass(gew),
    boden = H - 3,
    ober = x => {
      const d = Math.abs(x - cx) / halb;
      return d >= 1 ? boden + 1 : Math.round(boden - hoch * Math.pow(1 - d * d, 0.75));
    },
    M = reich ? BERGMET[3] : ['#5e4214', '#c08a2c', '#f2d878'];
  /* Schatten */
  g.fillStyle = '#0000004d';
  for (let x = Math.round(cx - halb - 4); x < cx + halb + 4; x++) g.fillRect(x, boden, 1, 2);
  for (let x = Math.round(cx - halb); x <= cx + halb; x++) {
    const top = ober(x);
    if (top > boden) continue;
    /* Umriss, dann Körper mit Licht von links */
    g.fillStyle = BERGPAL.o;
    g.fillRect(x, top - 1, 1, 1);
    for (let y = top; y <= boden; y++) {
      const licht = (cx - x) / halb - (y - top) / (hoch + 4);
      g.fillStyle = licht > 0.35 ? M[2] : licht > -0.35 ? M[1] : M[0];
      g.fillRect(x, y, 1, 1);
    }
  }
  /* Münzen: helle Kanten und dunkle Fugen, ein paar Funkeln */
  const n = Math.round(halb * hoch * 0.22);
  for (let i = 0; i < n; i++) {
    const x = Math.round(cx - halb + z() * 2 * halb),
      t = ober(x);
    if (t > boden - 1) continue;
    const y = Math.round(t + 1 + z() * (boden - t - 1));
    g.fillStyle = M[2];
    g.fillRect(x, y, 2, 1);
    g.fillStyle = M[0];
    g.fillRect(x, y + 1, 2, 1);
  }
  for (let i = 0; i < 2 + gew / 12; i++) {
    const x = Math.round(cx - halb * 0.7 + z() * halb * 1.4),
      y = ober(x) + 1 + Math.round(z() * 4);
    g.fillStyle = '#fffbe8';
    g.fillRect(x, y, 1, 1);
    if (z() < 0.5) {
      g.fillRect(x - 1, y, 3, 1);
      g.fillRect(x, y - 1, 1, 3);
    }
  }
  return { ober, cx, halb, boden };
}
/* Plätze für die Sprites: der wertvollste oben, dann abwechselnd links und rechts den Hang hinab, eine zweite Reihe davor */
function bergPlaetze(n, B) {
  const P = [],
    schritt = 10,
    reihe1 = Math.max(1, Math.floor((2 * B.halb) / schritt));
  for (let i = 0; i < n; i++) {
    const vorn = i >= reihe1,
      j = vorn ? i - reihe1 : i,
      seite = j % 2 ? 1 : -1,
      off = Math.ceil(j / 2) * schritt * seite + (vorn ? schritt / 2 : 0),
      x = Math.round(B.cx + off);
    if (Math.abs(off) > B.halb + (vorn ? 6 : 2)) continue;
    /* vordere Reihe liegt am Hang, nicht auf einer Linie */
    P.push({ x, by: vorn ? Math.min(B.boden + 1, B.ober(x) + 9) : B.ober(x) + 3 });
  }
  return P;
}
/* das Bild (Daten-URL) für einen Trophäen-Code; null ohne Leinwand */
function bergBild(code, saat) {
  const key = code + '|' + saat;
  if (BERG.cache.has(key)) return BERG.cache.get(key);
  const cv = typeof document !== 'undefined' && document.createElement ? document.createElement('canvas') : null,
    g = cv && cv.getContext && cv.getContext('2d');
  if (!g || !cv.toDataURL) return null;
  const H = trLies(code),
    L = trListe(H),
    gew = L.reduce((a, k) => a + H[k].s, 0);
  cv.width = BERG.w;
  cv.height = bergMass(gew).hoch + BERG.kopf + 3;
  const z = bergZuf(saat),
    B = bergHuegel(g, gew, z, !!H.hort),
    P = bergPlaetze(Math.min(L.length, BERG.max), B);
  /* hinten (oben am Hang) zuerst, die vordere Reihe zuletzt */
  P.map((p, i) => ({ ...p, k: L[i] }))
    .filter(p => p.k)
    .sort((a, b) => a.by - b.by)
    .forEach(p => {
      const [s, f] = bergWas(p.k);
      bergSpr(g, s, p.x, p.by, H[p.k].s, f);
    });
  const u = cv.toDataURL('image/png');
  if (BERG.cache.size > 80) BERG.cache.clear();
  BERG.cache.set(key, u);
  return u;
}
/* HTML für einen Eintrag der Bestenliste: Bild, sonst die Zeichen-Leiste */
function trBerg(code, saat) {
  const H = trLies(code),
    L = trListe(H);
  if (!L.length) return '';
  const u = bergBild(code, saat || '');
  if (!u) return trLeiste(code);
  const t = L.map(k => `${TROPH[k].n} (${TRS[H[k].s]})`).join(', '),
    h = bergMass(L.reduce((a, k) => a + H[k].s, 0)).hoch + BERG.kopf + 3;
  return `<img class="tphb" src="${u}" width="${BERG.w}" height="${h}" alt="Trophäen: ${t}" title="${t}">`;
}
