/* Autobattler · Trophäenberg in der Bestenliste (Florens, 10.12., 20:16: „ich hätte gerne, das jeder eintrag in der
   bestenliste aussieht wie ein Berg an trophäen, je nachdem welche man gesammelt hat. im highfi pixel stil.“)
   Doc: claude/trophaeen.md. Jeder Eintrag mit Trophäen (Feld tr, 33-trophaeen.js) bekommt ein Pixelbild: ein Hügel aus
   Goldmünzen, so groß wie die Summe der Stufen, darauf die Trophäen als kleine Sprites – Pokale, Schilde, Kronen,
   Standarten in der Farbe des besiegten Volkes, Schädel der Fürsten. Metall in Bronze, Silber oder Gold je nach Stufe.
   Das Bild wird einmal je Eintrag gezeichnet (Leinwand → Daten-URL, Zwischenspeicher BERG.cache) und als <img> gezeigt;
   ohne Leinwand (Testlauf) bleibt die Zeichen-Leiste (trLeiste).
   Neues Sprite: Eintrag in BERGSPR (Zeilen gleich lang, Zeichen aus BERGPAL oder m/d/l = Metall der Stufe, c/C = Tuch,
   g/G = Edelstein); welches Bild eine Trophäe zeigt: BERGWAS (Kürzel → Ebenen aus Sprites). Lädt nach 44-scores.js. */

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
  muenzen: ['..ooo..', '.olmdo.', 'oolmdoo', 'olmdolm', 'oooooo.'],
  blitz: ['..oFo', '.oFfo', 'oFfo.', 'oFFFo', '.oFfo', '.oFo.', 'oFo..', 'Fo...', 'o....'],
  kreuz: ['oo.......oo', 'olo.....olo', '.olo...olo.', '..olo.olo..', '...olmlo...', '....omo....', '...olmlo...', '..okoooko..', '.oko...oko.', 'oKo.....oKo', 'oo.......oo'],
  schaedelberg: ['....ooooo....', '...owwwwWo...', '...oweweWo...', '.ooowwwwWooo.', 'owwwoWWWowwWo', 'oweweowowewWo', 'owwwwWoowwwWo', '.oWWWo.oWWWo.', '.owowo.owowo.', '..ooo...ooo..'],
  globus: ['...ooooo...', '..oggGggo..', '.ogGGgcggo.', 'ogGgccgggdo', 'oggccccggdo', 'ogggcccgddo', '.ogggcgddo.', '..oddddoo..', '...ooooo...', '....okmo...', '..ooommmoo.', '..odddddmo.', '..ooooooo..'],
  laterne: ['...ooo...', '..o...o..', '..ooooo..', '.ommmmmo.', '.omFfFmo.', '.omfFfmo.', '.omFfFmo.', '.omfFfmo.', '.ommmmmo.', '..odddo..', '...ooo...'],
  lorbeer: ['..oo...oo..', '.ogo...ogo.', 'ogGo...oGgo', 'oggo...oggo', 'ogGo...oGgo', '.ogo...ogo.', '.oggo.oggo.', '..oggoggo..', '...ocmco...', '...oc.co...', '...oo.oo...'],
  amboss: ['ooooooooo..', 'olllllllooo', 'ommmmmmmmmo', '.odmmmmddo.', '...odmdo...', '...odmdo...', '..odmmmdo..', '.ooooooooo.'],
  wimpel: ['ok....', 'okoo..', 'okcco.', 'okCcco', 'okcco.', 'okoo..', 'ok....', 'ok....', 'ok....', 'oK....'],
  feuerschale: ['...F.F...', '..FfFfF..', '.ofFfFfo.', '.offFffo.', 'ommmmmmmo', 'olmmmmmdo', '.oddddd..', '..okKko..', '..ok.ko..', '.okk.kko.'],
  stiefel: ['..oooo.', '..okkKo', '..okkKo', '..okkKo', '..okkKo', '..okkKo', 'oookkKo', 'okkkkKo', 'oKKKKKo', 'ooooooo']
};
/* Trophäe → Bild aus Ebenen [Sprite, dx, dy, Tuchfarbe c, Steinfarbe g] (dx/dy in Pixeln ab Mitte und Fußlinie;
   die erste Ebene liegt hinten). Jede Trophäe hat ein eigenes Bild. */
const BERGWAS = {
  vern: [['banner', -1, 0, '#a01c20'], ['schaedel', 4, 0]],
  ueber: [['schwert', -3, -1], ['schild', 1, 0, '#7a1c1c']],
  ohne: [['helm', 0, 0, '#e8e0d0']],
  blitz: [['schwert', -1, 0], ['blitz', 3, -5]],
  lager: [['feuerschale', 0, 0]],
  brk: [['axt', -2, 0], ['schaedel', 3, 0]],
  knapp: [['kreuz', 0, 0]],
  letzte: [['banner', -2, 0, '#3a3036'], ['helm', 3, 0, '#3a3036']],
  kl: [['axt', 0, 0], ['blitz', -3, -2]],
  leichen: [['schaedelberg', 0, 0]],
  serie: [['pokal', 0, 0]],
  unb: [['schild', 0, -1, '#2c4c86'], ['lorbeer', 0, 0, '#2c4c86', '#3e7a2a']],
  auf: [['horn', 0, 0]],
  fahrt: [['rolle', -3, 0], ['stiefel', 3, 0]],
  gen: [['schwert', 4, 0], ['helm', -1, 0, '#b02020']],
  erz: [['pfahl', 0, 0]],
  fac: [['wimpel', -4, 0, '#9a3a22'], ['wimpel', 0, -2, '#2f5486'], ['wimpel', 4, 0, '#4c7a2a']],
  neu: [['horn', -2, 0], ['schaedel', 3, 0]],
  bio: [['globus', 0, 0, '#5a8a34', '#2a64b0']],
  wx: [['laterne', 0, 0]],
  orte: [['stein', -2, 0, '#8a4ad8'], ['stein', 3, 0, '#4a8ad8']],
  bezw: [['krone', 0, 0, '#c02030', '#c02030']],
  ehre: [['orden', 0, 0, '#e8d070', '#e8d070']],
  furcht: [['maske', 0, 0]],
  ruhm: [['lorbeer', 0, 0, '#a02020', '#3e7a2a']],
  alt: [['orden', 4, 0, '#4a6a3a', '#4a6a3a'], ['helm', -2, 0, '#4a6a3a']],
  helden: [['statue', 0, 0]],
  selten: [['stein', 0, 0, '#30b8a0', '#30b8a0']],
  guete: [['hammer', -1, -7], ['amboss', 0, 0]],
  schatz: [['truhe', 0, 0], ['muenzen', 5, 0]],
  fremd: [['wimpel', -2, 0, '#2a6a6a'], ['wimpel', 2, -1, '#d99a26']],
  schau: [['banner', -3, 0, '#c8a040'], ['banner', 3, 0, '#6a1c1c']],
  hort: [['muenzen', -5, 0], ['truhe', 0, 0], ['muenzen', 5, 0]],
  herr: [['schwert', 4, 0], ['krone', -1, 0, '#30307a', '#30307a']],
  beute: [['muenzen', -3, 0], ['stein', 2, 0, '#d84a4a', '#d84a4a']]
};
const bergWas = k =>
  BERGWAS[k] || (/^fuerst/.test(k) ? [['bestie', 0, 0]] : /^std/.test(k) ? [['standarte', 0, 0, BERGVOLK[k.slice(3)] || '#777']] : [['muenzen', 0, 0]]);
/* alle Ebenen einer Trophäe zeichnen; mal = bergSpr (Berg) oder bergFein (Saal, doppelt so fein: Versatz ×2) */
const bergEbenen = (g, k, x, by, s, mal, f = 1) => bergWas(k).forEach(([n, dx, dy, c, gc]) => mal(g, n, x + dx * f, by + dy * f, s, c, gc));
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
function bergSpr(g, name, x, by, s, farbe, stein) {
  const R = BERGSPR[name];
  if (!R) return;
  const M = BERGMET[s] || BERGMET[1],
    c = farbe || '#8a2020',
    gs = stein || c,
    P = { ...BERGPAL, d: M[0], m: M[1], l: M[2], c, C: bergDunkel(c, 0.6), g: gs, G: bergDunkel(gs, 1.6) },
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
      bergEbenen(g, p.k, p.x, p.by, H[p.k].s, bergSpr);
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

/* ---------- Einzelbild im Trophäensaal ----------
   Die Trophäe doppelt so fein wie auf dem Berg: jeder Pixel wird 2×2, dazu Licht oben links und Schatten unten rechts
   an jeder Kante (bergFein), Glanzpunkte auf Metall; sie steht auf einem Sockel aus Schiefer, Gold mit Schein. */
const BILDQ = { w: 40, h: 40, sockel: 5 };
const bergHell = (c, f) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(c) || null,
    r = m ? parseInt(m[1], 16) : 0x808080,
    k = v => Math.max(0, Math.min(255, Math.round(v + (f > 1 ? (255 - v) * (f - 1) : v * (f - 1)))));
  return `rgb(${k(r >> 16)},${k((r >> 8) & 255)},${k(r & 255)})`;
};
function bergFein(g, name, x, by, s, farbe, stein) {
  const R = BERGSPR[name];
  if (!R) return;
  const M = BERGMET[s] || BERGMET[1],
    c = farbe || '#8a2020',
    gs = stein || c,
    P = { ...BERGPAL, d: M[0], m: M[1], l: M[2], c, C: bergDunkel(c, 0.6), g: gs, G: bergDunkel(gs, 1.6) },
    w = R[0].length,
    x0 = Math.round(x - w),
    y0 = Math.round(by - 2 * R.length),
    at = (i, j) => (j >= 0 && j < R.length && i >= 0 && i < w ? R[j][i] : '.'),
    leer = ch => ch === '.' || ch === 'o';
  R.forEach((row, j) => {
    for (let i = 0; i < w; i++) {
      const ch = row[i],
        col = P[ch];
      if (!col) continue;
      for (let dy = 0; dy < 2; dy++)
        for (let dx = 0; dx < 2; dx++) {
          let f = col;
          if (ch !== 'o' && col[0] === '#') {
            /* Kante oben links hell, unten rechts dunkel – nur am äußeren Viertel des Pixels */
            if ((dx === 0 && leer(at(i - 1, j))) || (dy === 0 && leer(at(i, j - 1)))) f = bergHell(col, 1.25);
            else if ((dx === 1 && leer(at(i + 1, j))) || (dy === 1 && leer(at(i, j + 1)))) f = bergHell(col, 0.72);
          }
          g.fillStyle = f;
          g.fillRect(x0 + 2 * i + dx, y0 + 2 * j + dy, 1, 1);
        }
    }
  });
  /* Glanzpunkte auf hellem Metall */
  R.forEach((row, j) => {
    const i = row.indexOf('l');
    if (i >= 0 && j % 3 === 1) {
      g.fillStyle = '#ffffffd0';
      g.fillRect(x0 + 2 * i, y0 + 2 * j, 1, 1);
    }
  });
}
function trBildEinzel(k, s) {
  const key = 'e|' + k + s;
  if (BERG.cache.has(key)) return BERG.cache.get(key);
  const cv = typeof document !== 'undefined' && document.createElement ? document.createElement('canvas') : null,
    g = cv && cv.getContext && cv.getContext('2d');
  if (!g || !cv.toDataURL) return null;
  cv.width = BILDQ.w;
  cv.height = BILDQ.h;
  const W = BILDQ.w,
    H = BILDQ.h,
    q = BILDQ.sockel,
    M = BERGMET[s] || BERGMET[1];
  /* Schein hinter Gold */
  if (s === 3) {
    const r = g.createRadialGradient(W / 2, H / 2 - 3, 1, W / 2, H / 2 - 3, W / 2);
    r.addColorStop(0, '#ffd85a55');
    r.addColorStop(1, '#ffd85a00');
    g.fillStyle = r;
    g.fillRect(0, 0, W, H);
  }
  /* Sockel: Schiefer, Kante in der Farbe der Stufe */
  g.fillStyle = BERGPAL.o;
  g.fillRect(4, H - q - 1, W - 8, q + 1);
  g.fillStyle = '#4a4e56';
  g.fillRect(5, H - q, W - 10, q - 1);
  g.fillStyle = '#6a707a';
  g.fillRect(5, H - q, W - 10, 1);
  g.fillStyle = '#2c2f35';
  g.fillRect(5, H - 2, W - 10, 1);
  g.fillStyle = M[1];
  g.fillRect(7, H - q + 2, W - 14, 1);
  bergEbenen(g, k, W / 2, H - q, s, bergFein, 2);
  const u = cv.toDataURL('image/png');
  BERG.cache.set(key, u);
  return u;
}
trIcon = huelle('trIcon', trIcon, function (weiter, k, s) {
  const u = trBildEinzel(k, s);
  return u ? `<img class="tphe" src="${u}" width="${BILDQ.w}" height="${BILDQ.h}" alt="">` : weiter(k, s);
});
