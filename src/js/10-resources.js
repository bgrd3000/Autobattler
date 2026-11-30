/* Autobattler · Rohstoffe, Güteklassen, Elemente, Füttern */
const RES = {
  e: { n: 'Eisen', c: '#9aa0a8', w: 22, v: 1 },
  h: { n: 'Holz', c: '#5d9d5f', w: 14, v: 1 },
  l: { n: 'Leder', c: '#a0673a', w: 16, v: 1 },
  o: { n: 'Pferde', c: '#c48a52', w: 10, v: 2 },
  n: { n: 'Hanf', c: '#cdbb6a', w: 10, v: 1 },
  t: { n: 'Stein', c: '#7d776f', w: 12, v: 1 },
  p: { n: 'Pulver', c: '#45454f', w: 6, v: 2 },
  k: { n: 'Kristall', c: '#4a86d4', w: 9, v: 2 },
  a: { n: 'Arkan', c: '#9a62d1', w: 7, v: 2 },
  u: { n: 'Kräuter', c: '#7fbf5a', w: 8, v: 1 },
  c: { n: 'Knochen', c: '#efe3c0', w: 8, v: 1 },
  s: { n: 'Silber', c: '#c9ced6', w: 7, v: 2 },

  F: { n: 'Feuer', c: '#ff7a2f', v: 2, el: 'f' },
  I: { n: 'Wasser', c: '#5ab4ff', v: 2, el: 'i' },
  B: { n: 'Luft', c: '#dff3ff', v: 2, el: 'b' },
  R: { n: 'Erde', c: '#c08a4f', v: 2, el: 'r' },
  D: { n: 'Dunkelheit', c: '#8a6bb8', v: 2, el: 'd' },
  /* seltene Element-Steine: etwa einer je vier bis fünf Drafts (RAREP, 30-state.js), wirken über die Alchemie (15-alchemy.js) */
  L: { n: 'Licht', c: '#ffe27a', v: 3, el: 'l' },
  Z: { n: 'Blitz', c: '#b8a7ff', v: 3, el: 'z' },
  Y: { n: 'Leben', c: '#6fdc7a', v: 3, el: 'y' },
  X: { n: 'Tod', c: '#b9b3a6', v: 3, el: 'x' },
  G: { n: 'Geist', c: '#a6f0ef', v: 3, el: 'g' },
  T: { n: 'Tiefe', c: '#2f5f8f', v: 3, el: 't' },
  V: { n: 'Leere', c: '#4a3f5c', v: 3, el: 'v' },
  C: { n: 'Zeit', c: '#d8b07a', v: 3, el: 'c' },
  A: { n: 'Blut', c: '#c2303e', v: 3, el: 'a' }
};
const RK = ['e', 'h', 'l', 'o', 'n', 't', 'p', 'k', 'a', 'u', 'c', 's'],
  ESK = ['F', 'I', 'B', 'R', 'D'] /* Grundsteine: Wesen */,
  ESR = ['L', 'Z', 'Y', 'X', 'G', 'T', 'V', 'C', 'A'] /* seltene Steine */;
const GRN = {
    e: ['Bronze', 'Eisen', 'Stahl'],
    h: ['Kiefer', 'Eiche', 'Eibe'],
    l: ['Rohhaut', 'Leder', 'Drachenhaut'],
    o: ['Klepper', 'Pferde', 'Schlachtrösser'],
    n: ['Flachs', 'Hanf', 'Seide'],
    t: ['Feldstein', 'Granit', 'Marmor'],
    p: ['Salpeter', 'Schwarzpulver', 'Donnerpulver'],
    k: ['Quarz', 'Kristall', 'Diamant'],
    a: ['Runenstaub', 'Arkanum', 'Sternenstaub'],
    u: ['Wildkraut', 'Heilkraut', 'Alraune'],
    c: ['Knochen', 'Elfenbein', 'Drachenknochen'],
    s: ['Zinn', 'Silber', 'Feinsilber']
  },
  FAMN = {
    e: 'Erz',
    h: 'Holz',
    l: 'Leder',
    o: 'Pferde',
    n: 'Faser',
    t: 'Stein',
    p: 'Pulver',
    k: 'Kristall',
    a: 'Arkan',
    u: 'Kräuter',
    c: 'Knochen',
    s: 'Silber'
  },
  /* veredelte Element-Steine (19-refine.js): Namen für Güte 2 und 3 */
  ELQN = {
    F: ['Glutstein', 'Flammenherz'],
    I: ['Perlstein', 'Meeresherz'],
    B: ['Windstein', 'Sturmherz'],
    R: ['Felsstein', 'Bergherz'],
    D: ['Schattenstein', 'Nachtherz'],
    L: ['Strahlstein', 'Sonnenherz'],
    Z: ['Donnerstein', 'Gewitterherz'],
    Y: ['Keimstein', 'Lebensherz'],
    X: ['Gebeinstein', 'Todesherz'],
    G: ['Spukstein', 'Seelenherz'],
    T: ['Schlundstein', 'Tiefenherz'],
    V: ['Nichtstein', 'Leerenherz'],
    C: ['Stundenstein', 'Äonenherz'],
    A: ['Blutjuwel', 'Blutherz']
  };
const stQ = st => st.q || 1,
  /* selten = seltener Element-Stein oder edler Rohstoff (Güte 4+) – einheitlich markiert (Draft, Lager, Alchemie) */
  isRare = st => !!(st && RES[st.k] && (ESR.includes(st.k) || (!RES[st.k].el && stQ(st) > 3))),
  stName = st =>
    RES[st.k].el
      ? stQ(st) > 1 && ELQN[st.k]
        ? ELQN[st.k][Math.min(stQ(st), 3) - 2]
        : RES[st.k].n + '-Stein'
      : stQ(st) <= GRN[st.k].length
        ? GRN[st.k][stQ(st) - 1]
        : FAMN[st.k] + ' ' + stQ(st);
const EL = {
    f: { n: 'Feuer', c: '#ff7a2f' },
    i: { n: 'Wasser', c: '#5ab4ff' },
    b: { n: 'Luft', c: '#dff3ff' },
    r: { n: 'Erde', c: '#c08a4f' },
    d: { n: 'Dunkelheit', c: '#8a6bb8' }
  },
  EK = Object.keys(EL);
/* seltene Elemente: nur für die Alchemie, nicht für Mischwesen (EK bleibt bei den fünf Grundelementen) */
['L', 'Z', 'Y', 'X', 'G', 'T', 'V', 'C', 'A'].forEach(k => (EL[RES[k].el] = { n: RES[k].n, c: RES[k].c }));
const MXD = {
    fi: 'Dampf',
    fb: 'Glutwind',
    fr: 'Magma',
    fd: 'Höllenglut',
    ib: 'Sturm',
    ir: 'Schlamm',
    id: 'Moor',
    br: 'Staub',
    bd: 'Nachtwind',
    rd: 'Gruft'
  },
  MK = Object.keys(MXD);
MK.forEach(k => (EL[k] = { n: MXD[k], c: EL[k[0]].c, c2: EL[k[1]].c }));
const mix = (a, b) => {
  if (!a) return b || '';
  if (!b || a === b || a.includes(b)) return a;
  if (a.length > 1) return a;
  if (b.length > 1) return b;
  return [a, b].sort((x, y) => EK.indexOf(x) - EK.indexOf(y)).join('');
};
const FEED = {
    e: { hp: 4 },
    h: { ini: 1 },
    l: { hp: 2, ini: 1 },
    o: { ini: 2 },
    n: { ini: 1, hp: 1 },
    t: { arm: 1, hp: 2 },
    u: { hp: 5 },
    c: { atk: 1, hp: 1 },
    p: { atk: 1, ini: 1 },
    k: { arm: 1 },
    a: { atk: 1 },
    s: { hp: 3, arm: 1 },
    F: { atk: 3 },
    I: { arm: 2, hp: 3 },
    B: { ini: 3 },
    R: { hp: 10 },
    D: { atk: 1, dark: 1 },
    L: { hp: 3, ini: 1 },
    Z: { ini: 2 },
    Y: { hp: 8 },
    X: { atk: 2 },
    G: { ini: 1, hp: 2 },
    T: { arm: 1, hp: 3 },
    V: { arm: 1 },
    C: { ini: 2 },
    A: { atk: 1, hp: 4 }
  },
  FN = { hp: 'LP', atk: 'Angriff', arm: 'Rüstung', ini: 'Initiative', dark: 'Dunkel (Furcht und Tarnung)' };
