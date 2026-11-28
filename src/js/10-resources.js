/* Autobattler · Rohstoffe, Güteklassen, Elemente, Sammelboni, Füttern */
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
  /* seltene Element-Steine: im Schnitt einer je Draft am Tisch, wirken über die Alchemie (15-alchemy.js) */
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
  ESK = ['F', 'I', 'B', 'R', 'D'] /* Grundsteine: Wesen, Sammelbund */,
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
  QMAX = 9;
const stQ = st => st.q || 1,
  stName = st =>
    RES[st.k].el
      ? RES[st.k].n + '-Stein'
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
/* Stufe 3 (9 Steine) gibt zusätzlich eine besondere Wirkung (SP3) */
const SP3 = {
  e: ['Gehärteter Stahl', 'Rüstungsdurchschlag (Musketen, Kanonen) wirkt gegen dich nur halb'],
  h: ['Waldvolk', 'Wald bremst deine Einheiten nicht mehr'],
  l: ['Sturmangriff', 'der erste Nahkampfangriff jedes Regiments zählt doppelt'],
  p: ['Brandgeschosse', 'Fernkampftreffer setzen das Ziel in Brand'],
  k: ['Kristallschild', 'der erste Treffer auf jedes Regiment verpufft'],
  a: ['Zweites Auge', 'du stellst ein zweites Arkanes Auge auf'],
  s: ['Bestechung', 'das schwächste feindliche Regiment desertiert vor jeder Schlacht'],
  o: ['Schlachtrösser', 'Reiterei +2 Angriff'],
  n: ['Weitschuss', 'Fernkämpfer +10 Reichweite'],
  t: ['Bollwerk', 'deine Türme haben doppelte LP und +2 Rüstung'],
  u: ['Heilquellen', 'alle Einheiten regenerieren alle 2 s 1 LP je Stern'],
  c: ['Furchtlos', 'Mutproben deiner Regimenter +2']
};
const SETS = {
  e: ['Schmiede', '+1 Rüstung für alle'],
  h: ['Waldläufer', '+1 Initiative für alle'],
  l: ['Sattlerei', '+1 Angriff für Nahkämpfer'],
  p: ['Pulverkammer', '+1 Angriff für Fernkämpfer'],
  k: ['Kristallhort', '+8 Sichtweite für alle'],
  a: ['Arkanum', 'Arkanes Auge: macht einen Kreis auf dem Feld sichtbar (Radius 15 / 22 / 30)'],
  s: [
    'Silberschatz',
    'I Späher: du siehst das gegnerische Heer · II Söldner: ein fremdes Regiment kämpft mit · III Bestechung'
  ],
  o: ['Gestüt', '+0,5 Tempo für alle'],
  n: ['Seilerei', '+1 Initiative für Fernkämpfer'],
  t: ['Steinbruch', 'je Stufe ein Wachturm, frei in deiner Aufstellungszone'],
  u: ['Kräutergarten', '+1 Heilung für Heiler und Lager'],
  c: ['Beinhaus', '+2 LP für Nahkämpfer']
};
const TH = k => [3, 6, 9],
  lvl = (col, k) => TH(k).filter(x => (col[k] || 0) >= x).length,
  nEl = col => ESK.filter(k => col[k]).length;
function bonus(col) {
  col = col || {};
  const L = k => lvl(col, k),
    ne = nEl(col);
  return {
    hp: 0,
    ini: L('h'),
    atkM: L('l'),
    atkR: L('p'),
    arm: L('e'),
    vis: 8 * L('k'),
    eye: L('a'),
    silver: L('s'),
    towers: L('t'),
    atkW: ne >= 4 ? 1 : 0,
    hpW: ne >= 2 ? 3 : 0,
    kHp: 0,
    atk: 0,
    spd: 0.5 * L('o'),
    iniR: L('n'),
    kArm: 0,
    heal: L('u'),
    hpM: 2 * L('c'),
    sp: RK.filter(k => L(k) >= 3)
  };
}
function bonusTxt(col) {
  const r = [];
  RK.forEach(k => {
    const L = lvl(col, k);
    if (L) r.push(`${SETS[k][0]} ${'I'.repeat(L)}${L >= 3 ? ' (' + SP3[k][0] + ')' : ''}`);
  });
  const ne = nEl(col);
  if (ne >= 2) r.push(`Elementarbund ${ne >= 4 ? 'II' : 'I'}`);
  return r.join(' · ') || 'keine';
}
