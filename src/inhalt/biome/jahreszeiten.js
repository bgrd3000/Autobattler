/* Autobattler · Jahreszeiten (Florens 5.12., Ideenliste Prio 12 – MC: je 4 Schlachten eine Jahreszeit; Aussehen und
   Wetter; „Auch die Winter und Lava Karten haben Jahreszeiten!“; alle Landschaften werden getönt).
   Frühling (Schlacht 1–4) → Sommer (5–8) → Herbst (9–12) → Winter (13–16) → wieder Frühling …
   Aussehen: die Farbwelt jeder Landschaft (BIO, Baumfarben aus den Paketen) wird zur Jahreszeit hin gemischt – Boden,
   Waldboden, Gras, Kronen, Blüten, im Winter auch das Wasser. Helle Landschaften (Winter) tauen im Frühling und Sommer
   sichtbar an, dunkle (Aschland) bekommen im Winter Schnee. Nur Bild – die Schlacht rechnet wie bisher.
   Wetter: die Gewichte der Landschaft (BIOWX) werden je Jahreszeit verstärkt oder gedämpft; im Winter kommt Frost dazu.
   Alles in JZ; jzAus = 1 schaltet ab. */
const JZ = [
  { n: 'Frühling', ic: '❀', boden: [118, 168, 88], k: 0.12, baum: [120, 176, 96], kb: 0.2, blume: ['#f4b0d0', '#fff2f6'], wx: { regen: 1.3, nebel: 1.2, sturm: 0.9 } },
  { n: 'Sommer', ic: '☀', boden: [176, 160, 78], k: 0.12, baum: [86, 128, 48], kb: 0.1, wx: { klar: 1.4, sturm: 1.4, nebel: 0.6, frost: 0 } },
  { n: 'Herbst', ic: '🍂', boden: [168, 118, 58], k: 0.22, baum: [204, 112, 40], kb: 0.45, blume: ['#d8903a'], wx: { regen: 1.6, nebel: 1.4, sturm: 1.2, klar: 0.8 } },
  { n: 'Winter', ic: '❄', boden: [226, 230, 236], k: 0.32, baum: [214, 220, 226], kb: 0.35, wasser: [176, 198, 214], wk: 0.3, blume: ['#f4f6fa'], wx: { frost: 3, regen: 0.4, klar: 0.8 }, frost: 8 }
];
let jzAus = 0;
/* Regeltext (bioRules, 20-biome.js) – als Funktion ohne Zugriff auf JZ, weil die Regeln schon beim Laden einmal gebaut werden */
function jzRegel() {
  return '<b>Jahreszeiten:</b> Der Feldzug beginnt im Frühling; alle vier Schlachten wechselt die Jahreszeit (Frühling, Sommer, Herbst, Winter). Jede Landschaft ändert dabei ihre Farben, und das Wetter verschiebt sich: im Frühling und Herbst mehr Regen und Nebel, im Sommer klares Wetter und Sturm, im Winter oft Frost. Die Jahreszeit steht in der Kopfzeile neben der Schlacht.';
}
/* Jahreszeit einer Schlacht r (0 = Frühling) */
const jzOf = r => Math.floor(Math.max(0, (r | 0) - 1) / 4) % 4,
  jzNow = () => (jzAus || typeof S === 'undefined' || !S ? 0 : jzOf(S.round || 1)),
  /* Kopfzeile: „ · ❄ Winter“ (roundTxt, 30-state.js) */
  jzTag = () => (jzAus ? '' : ` · ${JZ[jzNow()].ic} ${JZ[jzNow()].n}`);

/* ── Farben mischen ── */
const jzMix = (c, z, k) => c.map((v, i) => Math.round(v + (z[i] - v) * k)),
  jzHex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
  jzToHex = c => '#' + c.map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
/* eine Farbe in jeder Schreibweise der Pakete: [r,g,b], '#rrggbb', 'rgba(r,g,b,a)' */
function jzFarbe(c, z, k) {
  if (Array.isArray(c) && c.length === 3 && c.every(v => typeof v === 'number')) return jzMix(c, z, k);
  if (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)) return jzToHex(jzMix(jzHex(c), z, k));
  if (typeof c === 'string' && c.startsWith('rgba(')) {
    const p = c.slice(5, -1).split(',').map(Number);
    const m = jzMix(p.slice(0, 3), z, k);
    return `rgba(${m.join(',')},${p[3]})`;
  }
  if (Array.isArray(c)) return c.map(x => jzFarbe(x, z, k));
  return c;
}
const jzHell = P => {
  const g = Array.isArray(P.g && P.g[0]) ? P.g[0] : P.g || [0, 0, 0];
  return (g[0] + g[1] + g[2]) / 3;
};
/* Farbwelt einer Landschaft für Jahreszeit s */
function jzPalette(P0, s) {
  const J = JZ[s],
    hell = jzHell(P0) > 190,
    /* helle Landschaften tauen im Frühling/Sommer sichtbar an */
    k = J.k * (hell && s < 2 ? 2.5 : 1),
    P = JSON.parse(JSON.stringify(P0));
  for (const f of ['g', 'h', 'f', 'tu']) if (P[f]) P[f] = jzFarbe(P[f], J.boden, k);
  if (P.tr) P.tr = [P.tr[0], jzFarbe(P.tr[1], J.baum, J.kb), P.tr[2]];
  if (P.fl) P.fl = J.blume ? [...new Set([...jzFarbe(P.fl, J.boden, k), ...J.blume])] : P.fl;
  if (P.w && J.wasser) P.w = jzFarbe(P.w, J.wasser, J.wk);
  return P;
}
/* ── auf die Tabellen der Landschaften anwenden (BIO, Baumfarben) ── */
const JZ0 = { bio: JSON.parse(JSON.stringify(BIO)), baum: {} };
for (const k in BIOME) if (BIOME[k].baeume) JZ0.baum[k] = BIOME[k].baeume.map(b => b.c.slice());
let jzIst = -1;
function jzApply() {
  const s = jzNow();
  if (s === jzIst) return;
  jzIst = s;
  for (const k in JZ0.bio) BIO[k] = jzAus ? JZ0.bio[k] : jzPalette(JZ0.bio[k], s);
  /* Baumfarben in den Paketen an Ort und Stelle ändern – die Malerei (41-terrain-art.js) hält dieselben Felder */
  for (const k in JZ0.baum)
    BIOME[k].baeume.forEach((b, i) => {
      const c0 = JZ0.baum[k][i],
        c = jzAus ? c0 : b.k === 'tot' ? jzFarbe(c0, JZ[s].boden, JZ[s].k * 0.5) : jzFarbe(c0, JZ[s].baum, JZ[s].kb);
      b.c.splice(0, b.c.length, ...c);
    });
}
{
  /* vor jedem Malen die Jahreszeit setzen; sie gehört zum Bild-Schlüssel, damit nichts Altes wiederverwendet wird */
  paint = huelle('paint', paint, function (weiter, R, key) {
    jzApply();
    return weiter(R, key == null ? key : key + '|j' + jzIst);
  });
  /* Wetter: Gewichte der Landschaft je Jahreszeit */
  rollWx = huelle('rollWx', rollWx, function (weiter) {
    const m = typeof S !== 'undefined' && S && S.map;
    if (jzAus || !m || !MAPS[m.i]) return weiter();
    const J = JZ[jzNow()],
      W0 = BIOWX[bioOf(m.i)] || BIOWX[''] || Object.fromEntries(Object.keys(WX).map(x => [x, WX[x].w])),
      W = {};
    for (const x of Object.keys(WX)) W[x] = (W0[x] || 0) * (J.wx[x] == null ? 1 : J.wx[x]) + (x === 'frost' && J.frost ? J.frost : 0);
    const ks = Object.keys(W).filter(x => W[x] > 0),
      t = ks.reduce((a, x) => a + W[x], 0);
    let r = Math.random() * t;
    for (const x of ks) if ((r -= W[x]) < 0) return x;
    return 'klar';
  });
}
