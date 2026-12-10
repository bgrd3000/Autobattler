/* Autobattler · Werkstatt-Bild um die Fassung und das Bild beim Herstellen (Florens, 2.12.)
   Um die Plätze herum steht die Werkstatt, die zum ersten Stein passt:
     Werkstoff Kräuter  → Braustube: Kessel überm Feuer, Regal mit Flaschen, Kräuterbündel  (Knopf „Brauen“)
     anderer Werkstoff  → Schmiede: Amboss mit Hammer, Esse, Zange und Hufeisen             (Knopf „Schmieden“)
     drei gleiche       → Schleifbank: Schleifstein und funkelnder Stein                    (Knopf „Veredeln“)
     leer / nur Element → Amboss und Kessel, noch kalt
   Tippt man den Knopf, wird knapp eine halbe Sekunde lang gehämmert oder gebraut – erst dann entsteht das Stück
   (alcGo → alcCombine). Veredeln wartet gar nicht (Florens, 9.12.: „Alchemie sollte schneller gehen, vor allem beim
   veredeln“): der Stein entsteht sofort, das Bild läuft kurz darüber und sperrt nichts; liegen noch drei gleiche im
   Lager, sitzen sie gleich wieder in der Fassung – „Veredeln“ lässt sich also mehrmals hintereinander tippen.
   Je Rohstoff ein eigenes Bild (Florens, 9.12.): beim Schmieden nach dem Werkstoff (FFW), beim Veredeln nach dem
   Stein (FFR: eigene Bewegung, Farbe des Rohstoffs, eigener Satz).
   Bei „Bewegung reduzieren“ entfällt das Bild, das Stück entsteht sofort.
   Alle Bilder sind kleine Pixel-Zeichnungen als SVG (keine Bilddateien), bewegt wird nur mit CSS.
   Benutzt von forgeMountHTML (42-forge-ui.js) und enchPanel (42-panels.js); fehlt das Modul, bleibt alles wie vorher. */
const FFX = { on: '', tm: 0, ms: 950, dauer: { schmiede: 450, brau: 450, schleif: 320 }, st: null };
/* Schmieden/Brauen: Bild und Satz je Werkstoff (erster Stein der Fassung) */
const FFW = {
  k: ['amboss', 'Der Kristall klingt …'],
  t: ['block', 'Der Stein wird behauen …'],
  s: ['tiegel', 'Das Silber fließt in die Form …'],
  a: ['runen', 'Die Runen glühen auf …'],
  u: ['kessel', 'Der Trank zieht …']
};
/* Veredeln: Bewegung und Satz je Rohstoff (CSS: .fmfx.schleif.m-<Bewegung>, Farbe über --sc) */
const FFR = {
  e: ['funken', 'Funken sprühen …'],
  h: ['saege', 'Späne fliegen …'],
  l: ['walken', 'Das Leder wird gewalkt …'],
  o: ['trab', 'Die Pferde werden zugeritten …'],
  n: ['zwirn', 'Der Hanf wird gezwirnt …'],
  p: ['puff', 'Das Pulver wird gesiebt …'],
  c: ['klappern', 'Die Knochen werden gebleicht …'],
  s: ['glanz', 'Das Silber wird poliert …'],
  t: ['beben', 'Der Stein wird behauen …'],
  k: ['funkeln', 'Der Kristall wird geschliffen …'],
  a: ['kreis', 'Das Arkane verdichtet sich …'],
  u: ['wiegen', 'Die Kräuter werden getrocknet …'],
  F: ['flackern', 'Die Glut wird angefacht …'],
  I: ['welle', 'Das Wasser wird geläutert …'],
  B: ['wirbel', 'Der Wind wird gebündelt …'],
  R: ['stampf', 'Die Erde wird gepresst …'],
  D: ['schatten', 'Die Schatten sammeln sich …'],
  L: ['strahl', 'Das Licht bricht sich …'],
  Z: ['zucken', 'Der Blitz wird gefangen …'],
  Y: ['wachsen', 'Das Leben sprießt …'],
  X: ['welken', 'Der Tod wird gebannt …'],
  G: ['schweben', 'Der Geist wird gerufen …'],
  T: ['sinken', 'Die Tiefe gibt nach …'],
  V: ['sog', 'Die Leere zieht sich zusammen …'],
  C: ['ticken', 'Die Zeit wird gedehnt …'],
  A: ['pochen', 'Das Blut gerinnt …']
};
/* Pixel-Zeichnung: Liste aus [x, y, b, h, Farbe, Klasse?] */
const ffxSvg = (w, h, px, cls) =>
  `<svg class="ffp ${cls || ''}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" shape-rendering="crispEdges" aria-hidden="true">${px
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
  block: [
    [2, 2, 12, 7, '#8a867f'], [2, 2, 12, 1, '#b4b0a9'], [2, 3, 1, 6, '#a39f98'], [13, 3, 1, 6, '#6a665f'], [6, 4, 3, 1, '#6a665f'],
    [9, 6, 2, 1, '#6a665f'], [4, 7, 2, 1, '#b4b0a9'], [1, 9, 14, 2, '#5a3d22'], [1, 9, 14, 1, '#7a5632']
  ],
  tiegel: [
    [3, 3, 9, 1, '#f1f4f8'], [2, 4, 11, 5, '#3a3634'], [3, 9, 9, 1, '#3a3634'], [2, 4, 1, 4, '#5a5552'], [4, 3, 3, 1, '#ffffff'],
    [13, 5, 3, 1, '#8a5a2e'], [5, 10, 5, 1, '#b3401c'], [6, 11, 1, 1, '#ff8a2c', 'fl a'], [8, 11, 1, 1, '#ffb347', 'fl b']
  ],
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
/* das große Bild, solange hergestellt wird */
function forgeFxHTML() {
  const k = FFX.on,
    st = FFX.st;
  if (!k) return '';
  const rk = st && RES[st.k] ? st.k : '',
    col = (rk && RES[rk].c) || '#ffd27a',
    teil = n => Array.from({ length: n }, (_, i) => `<i class="ffq q${i + 1}"></i>`).join('');
  /* Veredeln: der Stein selbst, groß, mit der Bewegung seines Rohstoffs */
  if (k === 'schleif') {
    const r = FFR[rk] || ['funkeln', 'Der Stein wird geschliffen …'];
    return `<div class="fmfx schleif frei m-${r[0]}" style="--sc:${col}"><div class="fmfxp"><span class="ffg">${st ? gemSVG(st) : ffxP('stein')}</span>${teil(4)}</div><b>${r[1]}</b></div>`;
  }
  /* Schmieden und Brauen: Bild nach dem Werkstoff */
  const w = k === 'brau' ? FFW.u : (rk !== 'u' && FFW[rk]) || ['amboss', 'Das Eisen singt …'],
    funken = '<i class="spk s1"></i><i class="spk s2"></i><i class="spk s3"></i><i class="spk s4"></i>',
    pic =
      w[0] === 'kessel'
        ? ffxP('kessel') + '<i class="stm s1"></i><i class="stm s2"></i><i class="stm s3"></i>'
        : w[0] === 'tiegel'
          ? `<span class="fmtg">${ffxP('tiegel')}</span><i class="fftr"></i>`
          : w[0] === 'runen'
            ? `<span class="ffrn"><i class="ffring"></i><span class="ffg">${st ? gemSVG(st) : ''}</span></span>${teil(4)}`
            : `<span class="fmanv">${ffxP(w[0])}${ffxP('hammer')}${funken}</span>`;
  return `<div class="fmfx ${k === 'brau' ? 'brau' : 'schmiede'} w-${w[0]}" style="--sc:${col}"><div class="fmfxp">${pic}</div><b>${w[1]}</b></div>`;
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
/* Knopf. Schmieden/Brauen: erst das Bild, dann das Stück – der Auslöser (50-main.js) zeichnet nach dem Aufruf neu,
   dann steht das Bild da. Veredeln: Stein sofort, Bild läuft darüber, ohne zu sperren. */
function alcGo() {
  if (S.phase !== 'build') return;
  const sel = (S.alc || []).map(i => S.stash[i]).filter(Boolean),
    ref = canRefine3(sel);
  if (FFX.on && !(ref && FFX.on === 'schleif')) return;
  const make = () => (ref ? alcRefine() : alcCombine()),
    ruhig = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches,
    erster = sel[0] ? { type: sel[0].type, k: sel[0].k, q: sel[0].q } : null;
  if (ref) {
    make();
    alcNachlegen(erster);
    if (ruhig) return;
    FFX.on = 'schleif';
    FFX.st = erster;
    document.body.classList.add('ffx-neu');
    clearTimeout(FFX.tm);
    FFX.tm = setTimeout(() => {
      FFX.on = '';
      document.body.classList.remove('ffx-neu');
      /* nur das Bild wegnehmen – kein Neuzeichnen, damit ein Tipp mitten in der Bewegung nicht verloren geht */
      const el = document.querySelector && document.querySelector('.fmfx');
      if (el && el.remove) el.remove();
    }, FFX.dauer.schleif);
    return;
  }
  if (ruhig) return make();
  FFX.on = alcKind(sel) || 'schmiede';
  FFX.st = erster;
  document.body.classList.add('ffx');
  clearTimeout(FFX.tm);
  FFX.tm = setTimeout(() => {
    FFX.on = '';
    document.body.classList.remove('ffx');
    document.body.classList.add('ffx-neu');
    setTimeout(() => document.body.classList.remove('ffx-neu'), 500);
    make();
    render();
  }, FFX.dauer[FFX.on] || FFX.dauer.schmiede);
}
regAct({ alcGo });
