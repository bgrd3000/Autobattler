/* Autobattler · Werkstatt-Bild um die Fassung und das Bild beim Herstellen (Florens, 2.12.)
   Um die Plätze herum steht die Werkstatt, die zum ersten Stein passt:
     Werkstoff Kräuter  → Braustube: Kessel überm Feuer, Regal mit Flaschen, Kräuterbündel  (Knopf „Brauen“)
     anderer Werkstoff  → Schmiede: Amboss mit Hammer, Esse, Zange und Hufeisen             (Knopf „Schmieden“)
     drei gleiche       → Schleifbank: Schleifstein und funkelnder Stein                    (Knopf „Veredeln“)
     leer / nur Element → Amboss und Kessel, noch kalt
   Herstellen (alcGo): das Stück entsteht beim Tippen sofort. Kein Bild mehr darüber (Florens, 10.12.: „im Alchemie
   menü sollte es keine animation sein wie aktuell, aber einfach eine leuchtende umrandung und etwas glitzern beim
   verbinden“) – die Fassung bekommt für einen Moment einen leuchtenden Rand in der Farbe des ersten Steins, und
   ein paar Funken glitzern (forgeFxHTML, CSS .fmglz). Nichts wird gesperrt. Nach dem Veredeln liegen drei gleiche
   Steine gleich wieder in der Fassung, wenn noch welche da sind (alcNachlegen, Florens 9.12.).
   Bei „Bewegung reduzieren“ entfällt auch das Glitzern.
   Alle Bilder sind kleine Pixel-Zeichnungen als SVG (keine Bilddateien), bewegt wird nur mit CSS.
   Benutzt von forgeMountHTML (42-forge-ui.js) und enchPanel (42-panels.js); fehlt das Modul, bleibt alles wie vorher. */
const FFX = { on: '', tm: 0, dauer: 700, c: '' }; /* on: glitzert gerade · c: Farbe des ersten Steins */
/* Feinraster (Florens, 10.12.: „Einige der Grafiken dazwischen sind noch im alten lowfi Pixelstil“, claude/pixel-menues.md):
   die Zeichnungen werden auf halbe Pixel verfeinert – jeder Pixel wird 2 × 2, die Form bekommt einen dunklen Umriss,
   oben/links Licht und unten/rechts Schatten in halben Pixeln. Bewegte Teile (Klasse fl/bu) bleiben ohne Umriss und Schattierung.
   Ergebnis je Zeichnung gemerkt (FFX_FEIN). */
const FFX_FEIN = new Map();
const ffxTon = (c, f) => {
  const n = parseInt(c.slice(1), 16),
    t = v => Math.max(0, Math.min(255, Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f))));
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => t(v).toString(16).padStart(2, '0')).join('');
};
function ffxFein(w, h, px) {
  const key = JSON.stringify(px);
  if (FFX_FEIN.has(key)) return FFX_FEIN.get(key);
  const W = 2 * w + 2,
    H = 2 * h + 2,
    g = Array.from({ length: H }, () => Array(W).fill(null));
  for (const [x, y, b, hh, c, k] of px)
    for (let j = 0; j < 2 * hh; j++) for (let i = 0; i < 2 * b; i++) g[1 + 2 * y + j][1 + 2 * x + i] = { c, k: k || '' };
  const voll = (x, y) => y >= 0 && y < H && x >= 0 && x < W && g[y][x] && !g[y][x].k;
  const neu = g.map(r => r.slice());
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const z = g[y][x];
      if (z && !z.k) {
        if (!voll(x, y - 1) || !voll(x - 1, y)) neu[y][x] = { c: ffxTon(z.c, 0.28), k: '' };
        else if (!voll(x, y + 1) || !voll(x + 1, y)) neu[y][x] = { c: ffxTon(z.c, -0.3), k: '' };
      } else if (!z && (voll(x - 1, y) || voll(x + 1, y) || voll(x, y - 1) || voll(x, y + 1))) neu[y][x] = { c: '#0f1416', k: '' };
    }
  const r = [];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; ) {
      const z = neu[y][x];
      if (!z) {
        x++;
        continue;
      }
      let e = x + 1;
      while (e < W && neu[y][e] && neu[y][e].c === z.c && neu[y][e].k === z.k) e++;
      r.push([x, y, e - x, 1, z.c, z.k]);
      x = e;
    }
  FFX_FEIN.set(key, r);
  return r;
}
const ffxSvg = (w, h, px, cls) =>
  `<svg class="ffp ${cls || ''}" viewBox="0 0 ${2 * w + 2} ${2 * h + 2}" width="${w + 1}" height="${h + 1}" shape-rendering="crispEdges" aria-hidden="true">${ffxFein(w, h, px)
    .map(p => `<rect x="${p[0]}" y="${p[1]}" width="${p[2]}" height="${p[3]}" fill="${p[4]}"${p[5] ? ` class="${p[5]}"` : ''}/>`)
    .join('')}</svg>`;
const FFP = {
  amboss: [
    [0, 3, 2, 1, '#8d9198'], [1, 2, 13, 3, '#8d9198'], [1, 2, 13, 1, '#c9cdd2'], [13, 3, 2, 1, '#6a6e75'],
    [5, 5, 6, 3, '#6a6e75'], [3, 8, 10, 2, '#55585e'], [3, 8, 10, 1, '#7a7e85'], [2, 10, 12, 2, '#5a3d22'], [2, 10, 12, 1, '#7a5632']
  ],
  hammer: [[4, 3, 1, 7, '#8a5a2e'], [1, 0, 7, 3, '#9aa0a8'], [1, 0, 7, 1, '#d6dade'], [1, 2, 7, 1, '#6a6e75']],
  esse: [
    [0, 7, 16, 5, '#4b4643'], [0, 7, 16, 1, '#6a6460'], [5, 9, 1, 3, '#33302e'], [11, 8, 1, 2, '#33302e'], [0, 10, 16, 1, '#3a3634'],
    [2, 6, 12, 1, '#b3401c'], [4, 6, 3, 1, '#ffb347'], [9, 6, 2, 1, '#ffd27a'],
    [4, 3, 2, 3, '#ff8a2c', 'fl a'], [5, 2, 1, 1, '#ffd27a', 'fl a'], [7, 2, 3, 4, '#ff6a1c', 'fl b'], [8, 1, 1, 2, '#ffd27a', 'fl b'],
    [10, 4, 2, 2, '#ff8a2c', 'fl a'], [6, 4, 2, 2, '#ffd27a', 'fl b']
  ],
  kessel: [
    [1, 4, 14, 1, '#6b6f77'], [2, 5, 12, 5, '#33363b'], [3, 10, 10, 1, '#33363b'], [2, 5, 1, 4, '#4d5158'], [3, 4, 10, 1, '#6fd08a'],
    [5, 4, 2, 1, '#b6f2c4'], [3, 11, 1, 2, '#33363b'], [12, 11, 1, 2, '#33363b'],
    [5, 12, 6, 1, '#b3401c'], [6, 11, 1, 1, '#ff8a2c', 'fl a'], [8, 11, 2, 1, '#ffb347', 'fl b'],
    [5, 2, 1, 1, '#b6f2c4', 'bu a'], [9, 1, 1, 1, '#b6f2c4', 'bu b'], [7, 2, 1, 1, '#e4ffe9', 'bu c']
  ],
  regal: [
    [0, 9, 16, 1, '#7a5632'], [0, 10, 16, 1, '#5a3d22'], [1, 10, 1, 2, '#5a3d22'], [14, 10, 1, 2, '#5a3d22'],
    [2, 5, 3, 4, '#c05a5a'], [3, 3, 1, 2, '#d9d2c0'], [2, 5, 1, 3, '#e08a8a'],
    [7, 6, 3, 3, '#5a8fc0'], [8, 4, 1, 2, '#d9d2c0'], [7, 6, 1, 2, '#8ab6e0'],
    [12, 4, 2, 5, '#6fd08a'], [12, 2, 2, 2, '#d9d2c0'], [12, 4, 1, 3, '#b6f2c4']
  ],
  stein: [
    [5, 1, 6, 1, '#9a968f'], [4, 2, 8, 1, '#aaa69f'], [3, 3, 10, 5, '#9a968f'], [4, 8, 8, 1, '#8a867f'], [5, 9, 6, 1, '#7a766f'],
    [4, 3, 2, 2, '#c4c0b9'], [7, 5, 2, 2, '#5a3d22'], [2, 10, 12, 1, '#7a5632'], [3, 11, 1, 2, '#5a3d22'], [12, 11, 1, 2, '#5a3d22'],
    [12, 4, 1, 1, '#ffd27a', 'fl a'], [13, 3, 1, 1, '#fff3c4', 'fl b'], [13, 6, 1, 1, '#ffb347', 'fl b']
  ],
  juwel: [
    [3, 3, 6, 1, '#8fd8ff'], [2, 4, 8, 2, '#5ab4e8'], [3, 6, 6, 1, '#3d8bc0'], [4, 7, 4, 1, '#2f6c98'], [5, 8, 2, 1, '#24557a'],
    [3, 4, 2, 1, '#e4f6ff'], [10, 1, 1, 3, '#fff3c4', 'fl a'], [9, 2, 3, 1, '#fff3c4', 'fl a'], [1, 8, 1, 1, '#fff3c4', 'fl b']
  ],
  zange: [[2, 0, 1, 6, '#6a6e75'], [4, 0, 1, 6, '#6a6e75'], [3, 5, 1, 2, '#8d9198'], [2, 7, 1, 3, '#8d9198'], [4, 7, 1, 3, '#8d9198'], [3, 0, 1, 1, '#3a3634']],
  hufeisen: [[1, 1, 5, 1, '#8d9198'], [0, 2, 2, 5, '#8d9198'], [5, 2, 2, 5, '#8d9198'], [0, 2, 1, 4, '#c9cdd2'], [3, 0, 1, 1, '#3a3634']],
  kraut: [
    [3, 0, 1, 2, '#7a5632'], [2, 2, 3, 2, '#4f9a5c'], [1, 4, 5, 3, '#3f7f4b'], [2, 7, 3, 2, '#4f9a5c'], [3, 9, 1, 1, '#3f7f4b'],
    [2, 4, 1, 2, '#8fd89a'], [4, 6, 1, 1, '#c05a8a']
  ]
};
const ffxP = (k, cls) => {
  const p = FFP[k],
    w = Math.max(...p.map(r => r[0] + r[2])),
    h = Math.max(...p.map(r => r[1] + r[3]));
  return ffxSvg(w, h, p, `ffp-${k} ${cls || ''}`);
};
/* Was wird aus den eingesetzten Steinen? '' = nichts Bestimmtes, sonst 'brau' | 'schmiede' | 'schleif' */
function alcKind(sel) {
  if (!sel.length) return '';
  if (canRefine3(sel) || (sel.length > 1 && alcSame(sel) && refinable(sel[0])) || alcMode(sel) === 'roh') return 'schleif';
  if (alcMode(sel) !== 'schmiede') return '';
  return sel[0].k === 'u' && !sel.slice(1).some(isGearRes) ? 'brau' : 'schmiede';
}
/* Beschriftung des Knopfs */
const alcVerb = sel => {
  const k = alcKind(sel);
  return k === 'brau' ? 'Brauen' : k === 'schmiede' ? 'Schmieden' : 'Kombinieren';
};
/* Werkstatt um die Plätze: zwei hängende Stücke oben in den Ecken, eine Werkbank-Zeile unten */
function forgeDeco(sel) {
  const k = alcKind(sel),
    top = (a, b) => `<i class="fmtop l">${ffxP(a)}</i><i class="fmtop r">${ffxP(b)}</i>`,
    bank = (a, b) => `<div class="fmbank"><span>${a}</span><span>${b}</span></div>`;
  if (k === 'brau') return top('kraut', 'kraut') + bank(ffxP('kessel'), ffxP('regal'));
  if (k === 'schmiede') return top('zange', 'hufeisen') + bank(`<span class="fmanv">${ffxP('amboss')}${ffxP('hammer')}</span>`, ffxP('esse'));
  if (k === 'schleif') return bank(ffxP('stein'), ffxP('juwel'));
  return top('zange', 'kraut') + bank(ffxP('amboss', 'kalt'), ffxP('kessel', 'kalt'));
}
/* Glitzern über der Fassung, solange FFX.on gesetzt ist: zehn Funken, Ort und Takt fest verteilt (kein Zufall,
   damit ein Neuzeichnen mitten im Glitzern nichts springen lässt). Der leuchtende Rand kommt aus dem Stil (.busy). */
function forgeFxHTML() {
  if (!FFX.on) return '';
  const fk = [
    [8, 18], [22, 62], [36, 12], [50, 40], [64, 20], [78, 58], [92, 26], [15, 84], [58, 82], [86, 86]
  ];
  return `<div class="fmglz" style="--sc:${FFX.c || '#ffd27a'}">${fk.map(([x, y], i) => `<i style="left:${x}%;top:${y}%;animation-delay:${(i % 5) * 0.07}s"></i>`).join('')}</div>`;
}
/* nach dem Veredeln: liegen noch drei gleiche Steine im Lager, kommen sie gleich wieder in die Fassung */
function alcNachlegen(st) {
  if (!st || (S.alc || []).length) return;
  const idx = [];
  S.stash.forEach((x, i) => {
    if (idx.length < 3 && x && x.type !== 'rel' && x.k === st.k && stQ(x) === stQ(st)) idx.push(i);
  });
  if (idx.length === 3 && canRefine3(idx.map(i => S.stash[i]))) S.alc = idx;
}
/* Knopf: herstellen, dann Rand und Glitzern – der Auslöser (50-main.js) zeichnet nach dem Aufruf neu, dann stehen
   sie da. Das Ende nimmt nur das Glitzern weg (kein Neuzeichnen: ein Tipp mittendrin geht nicht verloren). */
function alcGo() {
  if (S.phase !== 'build') return;
  const sel = (S.alc || []).map(i => S.stash[i]).filter(Boolean),
    ref = canRefine3(sel),
    erster = sel[0] ? { type: sel[0].type, k: sel[0].k, q: sel[0].q } : null;
  if (ref) {
    alcRefine();
    alcNachlegen(erster);
  } else alcCombine();
  if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  FFX.on = 'glanz';
  FFX.c = (erster && RES[erster.k] && RES[erster.k].c) || '';
  document.body.classList.add('ffx-neu');
  clearTimeout(FFX.tm);
  FFX.tm = setTimeout(() => {
    FFX.on = '';
    document.body.classList.remove('ffx-neu');
    const q = s => document.querySelector && document.querySelector(s),
      gl = q('.fmglz'),
      fm = q('.fmount.busy');
    if (gl && gl.remove) gl.remove();
    if (fm) fm.classList.remove('busy');
  }, FFX.dauer);
}
regAct({ alcGo });
